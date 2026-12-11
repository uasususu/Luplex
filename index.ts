// Supabase Edge Function: send-push
// Triggered by a Database Webhook on INSERT into public.notifications.
// Secrets needed (supabase secrets set ...): FCM_SERVICE_ACCOUNT (the whole JSON), WEBHOOK_SECRET.
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided automatically.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';

const SA = JSON.parse(Deno.env.get('FCM_SERVICE_ACCOUNT') ?? '{}');
const WEBHOOK_SECRET = Deno.env.get('WEBHOOK_SECRET') ?? '';
const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false },
});

const b64url = (buf: ArrayBuffer | string) => {
  const bytes = typeof buf === 'string' ? new TextEncoder().encode(buf) : new Uint8Array(buf);
  let s = '';
  bytes.forEach((b) => (s += String.fromCharCode(b)));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

let cached: { token: string; exp: number } | null = null;
async function accessToken(): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  if (cached && cached.exp - 60 > now) return cached.token;
  const pem = String(SA.private_key).replace(/-----[A-Z ]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const head = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = b64url(JSON.stringify({
    iss: SA.client_email,
    scope: 'https://www.googleapis.com/auth/firebase.messaging',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  }));
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(`${head}.${claim}`));
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${head}.${claim}.${b64url(sig)}`,
    }),
  });
  const json = await res.json();
  if (!json.access_token) throw new Error('google auth failed');
  cached = { token: json.access_token, exp: now + (json.expires_in ?? 3600) };
  return cached.token;
}

Deno.serve(async (req) => {
  if (!WEBHOOK_SECRET || req.headers.get('x-webhook-secret') !== WEBHOOK_SECRET) {
    return new Response('forbidden', { status: 403 });
  }
  let payload: any;
  try { payload = await req.json(); } catch { return new Response('bad json', { status: 400 }); }
  const n = payload?.record;
  if (payload?.type !== 'INSERT' || !n?.user_id) return new Response('ignored', { status: 200 });

  const { data: tokens, error } = await admin
    .from('device_tokens').select('token, lang').eq('user_id', n.user_id);
  if (error) return new Response('db error', { status: 500 });
  if (!tokens?.length) return new Response('no devices', { status: 200 });

  const access = await accessToken();
  const url = `https://fcm.googleapis.com/v1/projects/${SA.project_id}/messages:send`;
  let sent = 0;
  const dead: string[] = [];

  await Promise.all(tokens.map(async (t) => {
    const ar = t.lang === 'ar';
    const title = (ar && n.title_ar) || n.title;
    const body = (ar && n.body_ar) || n.body || '';
    const res = await fetch(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${access}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: {
          token: t.token,
          // data-only so the service worker controls the single popup
          data: {
            title: String(title ?? 'Luplex'),
            body: String(body),
            url: String(n.data?.url ?? './'),
            kind: String(n.kind ?? ''),
            nid: String(n.id ?? ''),
          },
          webpush: { headers: { Urgency: 'high', TTL: '86400' } },
        },
      }),
    });
    if (res.ok) { sent++; return; }
    const txt = await res.text();
    if (res.status === 404 || /UNREGISTERED|INVALID_ARGUMENT/.test(txt)) dead.push(t.token);
  }));

  if (dead.length) await admin.from('device_tokens').delete().in('token', dead);
  return new Response(JSON.stringify({ sent, removed: dead.length }), { status: 200 });
});
