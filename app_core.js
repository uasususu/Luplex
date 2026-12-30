'use strict';

if (typeof window.icon !== 'function') { window.icon = function () { return ''; }; }
if (typeof window.decorate !== 'function') { window.decorate = function () {}; }
if (typeof window.skeletonHtml !== 'function') { window.skeletonHtml = function () { return ''; }; }
if (typeof window.lxShake !== 'function') { window.lxShake = function () {}; }
if (typeof window.lxHeartBurst !== 'function') { window.lxHeartBurst = function () {}; }
if (typeof window.lxHold !== 'function') { window.lxHold = function (btn, done) { if (btn) { btn.addEventListener('click', done); } }; }
  var cfg = window.APP_CONFIG || {};
  var app = document.getElementById('app');

  var CITIES = [
    ['Cairo', 'القاهرة'], ['Giza', 'الجيزة'], ['Alexandria', 'الإسكندرية'], ['New Cairo', 'القاهرة الجديدة'],
    ['6th of October', 'السادس من أكتوبر'], ['Sheikh Zayed', 'الشيخ زايد'], ['North Coast', 'الساحل الشمالي'],
    ['Ain Sokhna', 'العين السخنة'], ['Hurghada', 'الغردقة'], ['Sharm El Sheikh', 'شرم الشيخ'], ['Dahab', 'دهب'],
    ['Marsa Alam', 'مرسى علم'], ['Luxor', 'الأقصر'], ['Aswan', 'أسوان'], ['Port Said', 'بورسعيد'],
    ['Mansoura', 'المنصورة'], ['Tanta', 'طنطا'], ['Other', 'أخرى']
  ];


  var lang = 'en';
  try {
    var saved = localStorage.getItem('lang');
    lang = saved || ((navigator.language || 'en').toLowerCase().indexOf('ar') === 0 ? 'ar' : 'en');
  } catch (e) {
    lang = (navigator.language || 'en').toLowerCase().indexOf('ar') === 0 ? 'ar' : 'en';
  }

  function t(key, vars) {
    var s = (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
    if (vars) {
      Object.keys(vars).forEach(function (k) { s = s.split('{' + k + '}').join(vars[k]); });
    }
    return s;
  }

  function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = cfg.APP_NAME || 'Luplex';
    document.getElementById('offTitle').textContent = t('off.title');
    document.getElementById('offMsg').textContent = t('off.msg');
    document.getElementById('offRetry').textContent = t('retry');
        var offArt = document.getElementById('offArt');
    if (offArt && window.OFFLINE_ART) { offArt.innerHTML = window.OFFLINE_ART; } 
  }

  function esc(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function money(cents) {
    var n = Number(cents || 0) / 100;
    return n.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ' + t('currency');
  }

  function fmtDate(v) {
    if (!v) { return ''; }
    var d = new Date(v);
    return d.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  function fmtDateTime(v) {
    var d = new Date(v);
    return d.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' });
  }

  function cityLabel(c) {
    for (var i = 0; i < CITIES.length; i++) {
      if (CITIES[i][0].toLowerCase() === String(c).toLowerCase()) { return lang === 'ar' ? CITIES[i][1] : CITIES[i][0]; }
    }
    return c;
  }

  function cairoToday() {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date());
  }

  var toastTimer = null;
  function toast(msg) {
    var el = document.getElementById('toast');
    el.textContent = msg;
    el.style.display = 'block';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.style.display = 'none'; }, 4000);
  }

  function errMsg(error) {
    var m = error && error.message ? String(error.message) : '';
    var key = 'err.' + m.trim();
    if (I18N.en[key]) { return t(key); }
    return t('err.generic');
  }

  var state = {
    sb: null, user: null, profile: null, isAdmin: false, view: { name: 'explore', params: {} },
    filters: { city: '', period: '', min: null, max: null, search: '', liked: false }, cache: {}, timer: null
  };

  async function rpc(name, args) {
    var res = await state.sb.rpc(name, args || {});
    if (res.error) { throw res.error; }
    return res.data;
  }

  async function rpcVoid(name, args) {
    var res = await state.sb.rpc(name, args || {});
    if (res.error) { throw res.error; }
    return true;
  }

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function go(name, params, replace) {
    state.view = { name: name, params: params || {} };
    var st = { name: name, params: params || {} };
    if (replace) { history.replaceState(st, ''); } else { history.pushState(st, ''); }
    renderView();
  }

  window.addEventListener('popstate', function (e) {
    if (e.state && e.state.name) { state.view = e.state; renderView(); }
  });

  function globalSearchHtml() {
    return '<div class="searchbar" style="margin-bottom:10px"><input id="gq" type="search" placeholder="' + esc(t('explore.search')) + '"><button class="btn small" id="gqgo">' + esc(t('explore.go')) + '</button></div>';
  }

  function bindGlobalSearch() {
    var inp = $('#gq'), btn = $('#gqgo');
    if (!inp || !btn) { return; }
    function run() {
      var q = inp.value.trim();
      if (!q) { return; }
      state.filters = { city: '', period: '', min: null, max: null, search: q, liked: false };
      go('explore');
    }
    btn.addEventListener('click', run);
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { run(); } });
  }

  var INBOX_SVG = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></svg>';

  (function () {
    var st = document.createElement('style');
    st.textContent = [
      'nav button[data-nav]{position:relative}',
      '.navbadge{position:absolute;top:2px;left:calc(50% + 6px);min-width:16px;height:16px;padding:0 4px;box-sizing:border-box;border-radius:8px;background:#dc2626;color:#ffffff;font-size:10px;font-style:normal;font-weight:700;line-height:16px;text-align:center}',
      'nav button[data-nav]{border-radius:999px;transition:background .2s ease,transform .1s ease}',
      'nav button[data-nav].on{background:rgba(255,107,53,.16);box-shadow:0 4px 12px rgba(255,107,53,.18)}',
      'nav button[data-nav]:active{transform:scale(0.94)}'
    ].join('');
    document.head.appendChild(st);
  })();

  function setRequestBadge(n) {
    state.pendingReq = n;
    var btn = $('[data-nav="requests"]');
    if (!btn) { return; }
    var old = btn.querySelector('.navbadge');
    if (old) { old.parentNode.removeChild(old); }
    if (n > 0) { btn.insertAdjacentHTML('beforeend', '<i class="navbadge">' + n + '</i>'); }
  }

  async function refreshRequestBadge() {
    state.pendingAt = Date.now();
    try { setRequestBadge(Number(await rpc('pending_request_count')) || 0); } catch (e) { /* the badge is optional */ }
  }

  function navHtml(active) {
    var items = [['explore', 'nav.explore', 'pin'], ['bookings', 'nav.bookings', 'calendar'], ['requests', 'nav.requests', 'inbox'], ['profile', 'nav.profile', 'user']];
    var photo = (state.profile || {}).avatar_url || ((state.user || {}).user_metadata || {}).avatar_url || ((state.user || {}).user_metadata || {}).picture || '';
    return '<nav>' + items.map(function (it) {
      return '<button data-nav="' + it[0] + '" class="' + (active === it[0] ? 'on' : '') + '">' + (it[2] === 'inbox' ? INBOX_SVG : (it[2] === 'user' && photo ? '<img class="navpic" width="26" height="26" alt="" src="' + esc(photo) + '">' : icon(it[2]))) + '<span>' + esc(t(it[1])) + '</span>' +
        (it[0] === 'requests' && state.pendingReq > 0 ? '<i class="navbadge">' + state.pendingReq + '</i>' : '') + '</button>';
    }).join('') + '</nav>';
  }

  function page(active, title, body, showBack) {
        document.body.classList.remove('chatmode');
    app.style.height = '';
    app.innerHTML =
      '<div class="top"><div class="row">' +
      (showBack ? '<button class="btn small ghost" id="backBtn">←</button>' : '') +
      '<h1>' + esc(title) + '</h1>' + (!showBack && state.user ? topActionsHtml() : '') + '</div></div>' +
            '' +
      body + (state.user ? navHtml(active) : '');
    bindGlobalSearch();
    var pic = $('.navpic');
    if (pic) { pic.addEventListener('error', function () { pic.outerHTML = icon('user'); }); }
    $$('[data-nav]').forEach(function (b) {
      b.addEventListener('click', function () { go(b.getAttribute('data-nav')); });
    });
    if (window.lxNavGlide) { lxNavGlide(); }
    var back = $('#backBtn');
    if (back) { back.addEventListener('click', function () { history.back(); }); }
  }

  async function guard(fn) {
    try { return await fn(); } catch (error) { toast(errMsg(error)); return null; }
  }

  function compressImage(file) {
    return new Promise(function (resolve) {
      (async function () {
        var bitmap;
        try {
          try { bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
          catch (e) { bitmap = await createImageBitmap(file); }
        } catch (e2) { resolve(null); return; }
                var MAX = 200 * 1024, TARGET = 180 * 1024, side = 1000;
        while (side >= 640) {
          var scale = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
          var w = Math.max(1, Math.round(bitmap.width * scale));
          var h = Math.max(1, Math.round(bitmap.height * scale));
          var canvas = document.createElement('canvas');
          canvas.width = w; canvas.height = h;
          var ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(bitmap, 0, 0, w, h);
          var q = 0.70, blob = null;
          while (q >= 0.40) {
            blob = await new Promise(function (r) { canvas.toBlob(r, 'image/jpeg', q); });
            if (!blob) { break; }
            if (blob.size <= TARGET) { if (bitmap.close) { bitmap.close(); } resolve(blob); return; }
            q -= 0.07;
          }
          if (blob && blob.size <= MAX) { if (bitmap.close) { bitmap.close(); } resolve(blob); return; }
          side = Math.round(side * 0.85);
        }
        if (bitmap.close) { bitmap.close(); }
        resolve(null);
      })().catch(function () { resolve(null); });
    });
  }

  function countWords(s) {
    var x = String(s).trim();
        return x === '' ? 0 : x.split(/\s+/).length;
  }

// ---- END OF PART 1 of 2 (paste part 2 right below this line) ----
    /* ---------- Auth ---------- */
  function viewAuth(mode) {
    var signup = mode === 'signup';
    app.innerHTML =
      '<div class="top"><h1>' + esc(cfg.APP_NAME || 'Luplex') + '</h1><div class="row">' + themeButtonHtml('themeA') + '<button class="btn small ghost" id="langBtn">' + (lang === 'ar' ? 'EN' : 'عربي') + '</button></div></div>' +
      '<p class="muted">' + esc(t('auth.tagline')) + '</p>' +
      '<div class="card"><h2>' + esc(signup ? t('auth.signup') : t('auth.login')) + '</h2>' +
      (signup ? '<label>' + esc(t('auth.name')) + '</label><input id="name" autocomplete="name">' : '') +
      '<label>' + esc(t('auth.email')) + '</label><input id="email" type="email" autocomplete="email">' +
      (signup ? '<label>' + esc(t('auth.phone')) + '</label><input id="phone" type="tel" autocomplete="tel" placeholder="+20…">' : '') +
      '<label>' + esc(t('auth.password')) + '</label><input id="pass" type="password" autocomplete="' + (signup ? 'new-password' : 'current-password') + '">' +
      (signup ? legalAgreeHtml() : '') +
      '<div class="sp"></div><button class="btn" id="go" style="width:100%">' + esc(signup ? t('auth.signup') : t('auth.login')) + '</button>' +
      '<div class="sp"></div><button class="btn ghost" id="swap" style="width:100%">' + esc(signup ? t('auth.haveAccount') : t('auth.noAccount')) + '</button>' +
            (cfg.GOOGLE_LOGIN === true ? '<div class="sp"></div><button class="btn" id="gbtn" style="width:100%;background:#ffffff;color:#1f1f1f;border:1px solid #747775;gap:12px"><svg style="width:20px;height:20px;flex:0 0 auto" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.7 12.3c0-.8-.1-1.6-.2-2.4H12v4.5h6.6c-.3 1.5-1.1 2.8-2.4 3.6v3h3.9c2.3-2.1 3.6-5.2 3.6-8.7z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-3l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.2 0-5.8-2.1-6.8-5H1.2v3.1C3.2 21.3 7.3 24 12 24z"/><path fill="#FBBC05" d="M5.2 14.2c-.2-.7-.4-1.4-.4-2.2s.2-1.5.4-2.2V6.7H1.2C.4 8.3 0 10.1 0 12s.4 3.7 1.2 5.3l4-3.1z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C17.9 1.2 15.2 0 12 0 7.3 0 3.2 2.7 1.2 6.7l4 3.1c1-2.9 3.6-5 6.8-5z"/></svg><span>' + esc(t('auth.google')) + '</span></button>' : '') + '</div>';
    $('#langBtn').addEventListener('click', function () { setLang(lang === 'ar' ? 'en' : 'ar'); viewAuth(mode); });
    $('#themeA').addEventListener('click', function () { toggleTheme(); viewAuth(mode); });
    $('#swap').addEventListener('click', function () { viewAuth(signup ? 'login' : 'signup'); });
    if (signup) {
      var agree = $('#agree');
      var syncAgree = function () { $('#go').disabled = !agree.checked; var g = $('#gbtn'); if (g) { g.disabled = !agree.checked; } };
      agree.addEventListener('change', syncAgree);
      syncAgree();
    }
    var gb = $('#gbtn');
    if (gb) {
      gb.addEventListener('click', async function () {
        var g = await state.sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin + window.location.pathname } });
        if (g.error) { toast(g.error.message); }
      });
    }
    $('#go').addEventListener('click', async function () {
      var btn = $('#go');
      var email = $('#email').value.trim().toLowerCase();
      var pass = $('#pass').value;
      btn.disabled = true;
      try {
        if (signup) {
          var name = $('#name').value.trim();
          var phone = $('#phone').value.replace(/[\s()-]/g, '');
          var bad = [];
          if (name.length < 2 || name.length > 60) { bad.push('#name'); }
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { bad.push('#email'); }
          if (!/^\+?[0-9]{7,15}$/.test(phone)) { bad.push('#phone'); }
          if (pass.length < 8) { bad.push('#pass'); }
          if (bad.length) { lxShake(bad); toast(t('auth.invalid')); btn.disabled = false; return; }
          var free = await rpc('check_phone_available', { p_phone: phone });
          if (!free) { toast(t('auth.phoneTaken')); btn.disabled = false; return; }
          var su = await state.sb.auth.signUp({ email: email, password: pass, options: { data: { full_name: name, phone: phone } } });
                    if (su.error) { toast(su.error.message); btn.disabled = false; return; }
          if (!su.data.session) { toast(t('auth.checkEmail')); viewAuth('login'); return; }
        } else {
          var li = await state.sb.auth.signInWithPassword({ email: email, password: pass });
          if (li.error) { lxShake(['#email', '#pass']); toast(li.error.message); btn.disabled = false; return; }
        }
        await afterLogin();
      } catch (error) {
        toast(errMsg(error));
        btn.disabled = false;
      }
    });
  }

  function setLang(l) {
    lang = l;
    try { localStorage.setItem('lang', l); } catch (e) { /* storage unavailable */ }
    applyLang();
  }

  async function afterLogin() {
    var s = await state.sb.auth.getSession();
    if (!s.data.session) { viewAuth('login'); return; }
    state.user = s.data.session.user;
            var p = await state.sb.from('profiles').select('full_name,email,phone,verified_until,created_at').eq('id', state.user.id).single();
    state.profile = p.data || { full_name: '', email: state.user.email };
        state.profile = p.data || { full_name: '', email: state.user.email };
    try { var av = await rpc('get_my_avatar'); if (av) { state.profile.avatar_url = av; } } catch (e) { /* optional */ }
    try { state.isAdmin = (await rpc('is_admin')) === true; } catch (e) { state.isAdmin = false; }
    try { state.isAdmin = (await rpc('is_admin')) === true; } catch (e) { state.isAdmin = false; }
    try { state.sb.functions.invoke('purge-photos').catch(function () { return null; }); } catch (e) { /* optional cleanup */ }
    go('explore', {}, true);
  }

  /* ---------- Explore ---------- */
    /* Fair ranking: featured first (they are labelled), then a mix of freshness, rating and a little luck. */
  var RANK_SEED = Math.floor(Math.random() * 1000000);
  function rankNoise(id) {
    var h = RANK_SEED, s = String(id);
    for (var i = 0; i < s.length; i++) { h = (h * 31 + s.charCodeAt(i)) % 1000003; }
    return h / 1000003;
  }
  function isFeat(l) { return !!l.featured_until && !l.featured_hidden && l.status !== 'RENTED'; }
  function rankScore(l) {
    var age = Math.max(0, (Date.now() - new Date(l.created_at).getTime()) / 86400000);
    var fresh = Math.exp(-age / 14);
    var cnt = Number(l.review_count) || 0, avg = Number(l.avg_rating) || 0;
    var rate = cnt > 0 ? ((avg * cnt + 12) / (cnt + 3)) / 5 : 0.7;
    var s = 0.45 * fresh + 0.35 * rate + (l.host_verified ? 0.08 : 0) + 0.25 * rankNoise(l.id);
    if (l.status === 'RENTED') { s -= 10; }
    if (isFeat(l)) { s += 0.4; }
    return s;
  }
  function rankListings(rows) {
    var feat = rows.filter(isFeat).sort(function (a, b) { return rankNoise(b.id) - rankNoise(a.id); });
    var top = feat.slice(0, 3);
    var rest = rows.filter(function (r) { return top.indexOf(r) < 0; })
      .map(function (r) { return { r: r, s: rankScore(r) }; })
      .sort(function (a, b) { return b.s - a.s; })
      .map(function (x) { return x.r; });
    return top.concat(rest);
  }
var PAGE = 20, lxPg = { key: '', limit: PAGE };
  function pageLimit(f) {
    var key = JSON.stringify([f.city, f.period, f.min, f.max, f.search, f.liked]);
    if (key !== lxPg.key) { lxPg = { key: key, limit: PAGE }; }
    return lxPg.limit;
  }
async function fetchListings(f) {
    var attempts = [
      { p_city: f.city || null, p_period: f.period || null, p_min_cents: f.min, p_max_cents: f.max, p_search: f.search || null, p_only_liked: f.liked === true },
      { p_city: f.city || f.search || null, p_period: f.period || null, p_min_cents: f.min, p_max_cents: f.max },
      { p_city: f.city || f.search || null }
                            ];
    var res = null;
    for (var i = 0; i < attempts.length; i++) {
      var query = state.sb.rpc('list_listings', attempts[i]);
      if (query.range) { query = query.range(0, pageLimit(f) - 1); }
      res = await query;
      var missing = res.error && (res.error.code === 'PGRST202' || /Could not find the function/i.test(res.error.message || ''));
      if (!missing) { break; }
    }
    if (res.error) { throw res.error; }
    var rows = res.data || [];
    rows.forEach(function (r) { state.cache[r.id] = r; });
        return rankListings(rows);
  }

  function cardHtml(l) {
    var img = slidesHtml(l.images, false);
    var isFeat = !!l.featured_until && !l.featured_hidden;
    var feat = isFeat ? '<span class="feat">' + icon('star') + esc(t('l.featured')) + '</span>' : '';
    var heart = (typeof l.liked === 'boolean') ? '<button class="heart ' + (l.liked ? 'on' : '') + '" data-like="' + esc(l.id) + '" aria-label="like">' + icon('heart') + '</button>' : '';
    var rating = l.avg_rating ? '★ ' + Number(l.avg_rating).toFixed(1) + ' (' + l.review_count + ')' : t('l.noRating');
    return '<div class="card click listing' + (isFeat ? ' featured' : '') + '" data-id="' + esc(l.id) + '"><div class="imgwrap">' + img + feat + heart + '</div>' +
      '<div class="spread"><b>' + esc(l.title) + '</b><span class="price">' + esc(money(l.price_cents)) + ' / ' + esc(t('per.' + l.period)) + '</span></div>' +
      '<div class="muted">' + esc(cityLabel(l.city)) + ' · ' + esc(rating) + (l.status === 'RENTED' ? ' · ' + esc(t('l.rented')) : '') + '</div>' +
            '<div class="spread"><span class="muted">' + esc(t('l.host')) + ': ' + esc(l.host_name) + (l.host_verified ? verifiedBadge() : '') + '</span>' +
      (postedDate(l.created_at) ? '<span class="muted dt">' + icon('calendar') + postedDate(l.created_at) + '</span>' : '') + '</div></div>';
  }

  /* ---------- Filter sheet (Explore) ---------- */
  function ensureFilterStyles() {
    if (document.getElementById('filterStyles')) { return; }
    var st = document.createElement('style');
    st.id = 'filterStyles';
    st.textContent = [
      '.fbtn{position:relative;flex:0 0 auto;width:48px;height:48px;border-radius:12px;border:0;background:var(--accent);color:var(--on-accent);display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer}',
      '.fbtn svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}',
      '.fbadge{position:absolute;top:-6px;inset-inline-end:-6px;min-width:20px;height:20px;border-radius:10px;background:var(--accent2);color:var(--on-accent2);font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;padding:0 5px}',
      '.fsheet{position:fixed;inset:0;z-index:30;pointer-events:none}',
      '.fsheet.open{pointer-events:auto}',
      '.fscrim{position:absolute;inset:0;background:#000;opacity:0;transition:opacity .25s}',
      '.fsheet.open .fscrim{opacity:.55}',
      '.fpanel{overscroll-behavior:contain;will-change:transform;position:absolute;left:0;right:0;bottom:0;max-height:82vh;overflow-y:auto;box-sizing:border-box;background:var(--card);border-top:1px solid var(--border);border-radius:28px 28px 0 0;padding:12px 20px calc(20px + env(safe-area-inset-bottom));transform:translateY(105%);transition:transform .35s cubic-bezier(.2,.9,.2,1);box-shadow:0 -12px 40px rgba(0,0,0,.4)}',
      '.fsheet.open .fpanel{transform:translateY(0)}',
      '.fgrab{width:40px;height:4px;border-radius:2px;background:var(--border);margin:0 auto 14px}',
      '.fhead{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}',
      '.fhead b{font-size:20px}',
      '.flink{background:none;border:0;color:var(--accent2);font-weight:700;font-size:15px;padding:8px;cursor:pointer;font-family:inherit}',
      '.flabel{margin-top:14px;font-size:13px;color:var(--muted)}',
      '.fpanel .chips{flex-wrap:wrap;overflow:visible}',
      '.fpanel .card{margin:8px 0}',
            '.fdone{width:100%;margin-top:18px;height:52px;border-radius:16px;font-size:16px}',
      '@media (prefers-reduced-motion:reduce){.fpanel,.fscrim{transition:none}}'
    ].join('');
    document.head.appendChild(st);
  }
  var FILTER_OPEN = false;
  var EXP = { cities: null, at: 0, ranges: {} };
  function resetExploreCache() { EXP.cities = null; EXP.ranges = {}; }
  window.resetExploreCache = resetExploreCache;
  var FILTER_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg>';
  function filterCount(f) { return (f.city ? 1 : 0) + (f.period ? 1 : 0) + (f.min != null || f.max != null ? 1 : 0) + (f.liked ? 1 : 0); }
  async function viewExplore() {
    var f = state.filters;
    ensureFilterStyles();
    var fAr = (typeof lang !== 'undefined' && lang === 'ar');
    var fCount = filterCount(f);
    page('explore', t('nav.explore'),
      '<div class="searchbar"><input id="q" type="search" placeholder="' + esc(t('explore.search')) + '" value="' + esc(f.search) + '"><button class="btn small" id="qgo">' + esc(t('explore.go')) + '</button>' +
      '<button class="fbtn" id="fbtn" type="button" aria-label="' + esc(fAr ? 'تصفية' : 'Filters') + '">' + FILTER_ICON + (fCount ? '<span class="fbadge">' + fCount + '</span>' : '') + '</button></div>' +
                                             '<div id="wnote"></div>' +
      '<div id="anote"></div>' +
               '<div id="list">' + skeletonHtml(2) + '</div>' +
      '<div class="fsheet' + (FILTER_OPEN ? ' open' : '') + '" id="fsheet"><div class="fscrim" id="fscrim"></div><div class="fpanel"><div class="fgrab"></div>' +
      '<div class="fhead"><b>' + esc(fAr ? 'تصفية' : 'Filters') + '</b><button class="flink" id="fclear" type="button">' + esc(fAr ? 'مسح' : 'Clear') + '</button></div>' +
      '<div class="flabel">' + esc(fAr ? 'المدينة' : 'City') + '</div><div class="chips" id="chips"></div>' +
      '<div class="flabel">' + esc(fAr ? 'مدة الإيجار' : 'Rent period') + '</div><div class="chips" id="periods"></div><div id="range"></div>' +
      '<button class="btn fdone" id="fdone" type="button">' + esc(fAr ? 'عرض النتائج' : 'Show results') + '</button></div></div>' +
      '');

    var sheet = $('#fsheet'), panel = $('#fsheet .fpanel'), scrim = $('#fscrim');
    function setSheet(open) {
      FILTER_OPEN = open;
      if (sheet) { sheet.classList.toggle('open', open); }
    }
    function updateBadge() {
      var btn = $('#fbtn');
      if (!btn) { return; }
      var n = filterCount(f), old = btn.querySelector('.fbadge');
      if (old) { old.parentNode.removeChild(old); }
      if (n) { btn.insertAdjacentHTML('beforeend', '<span class="fbadge">' + n + '</span>'); }
    }
    $('#fbtn').addEventListener('click', function () { setSheet(true); });
    scrim.addEventListener('click', function () { setSheet(false); });
    $('#fdone').addEventListener('click', function () { setSheet(false); });

    /* Drag the sheet down from anywhere (like Instagram): it follows the finger, then slides away or springs back. */
    (function () {
      var sx = 0, sy = 0, dy = 0, drag = false, active = false, lastY = 0, lastT = 0, vel = 0, raf = 0;
      function paint() {
        raf = 0;
        panel.style.transform = 'translate3d(0,' + dy + 'px,0)';
        scrim.style.opacity = String(0.55 * Math.max(0, 1 - dy / Math.max(1, panel.offsetHeight)));
      }
      panel.addEventListener('touchstart', function (e) {
        if (e.touches.length !== 1 || e.target.closest('input[type=range]')) { active = false; return; }
        active = true; drag = false; dy = 0; vel = 0;
        sx = e.touches[0].clientX; sy = lastY = e.touches[0].clientY; lastT = e.timeStamp;
      }, { passive: true });
      panel.addEventListener('touchmove', function (e) {
        if (!active) { return; }
        var x = e.touches[0].clientX, y = e.touches[0].clientY, d = y - sy;
        if (!drag) {
          if (Math.abs(d) < 6 && Math.abs(x - sx) < 6) { return; }
                    if (d > 0 && panel.scrollTop <= 0 && Math.abs(d) > Math.abs(x - sx)) { drag = true; panel.style.transition = 'none'; scrim.style.transition = 'none'; }
          else { active = false; return; }
        }
        var dt = e.timeStamp - lastT;
        if (dt > 0) { vel = (y - lastY) / dt; }
        lastY = y; lastT = e.timeStamp;
        dy = Math.max(0, d);
        if (!raf) { raf = requestAnimationFrame(paint); }
        e.preventDefault();
      }, { passive: false });
      function finish() {
        if (!active || !drag) { active = false; return; }
        active = false; drag = false;
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
        var close = dy > 110 || vel > 0.5;
        panel.style.transition = 'transform .22s cubic-bezier(.2,.8,.2,1)';
        scrim.style.transition = 'opacity .22s';
        if (close) {
          panel.style.transform = 'translate3d(0,100%,0)';
          scrim.style.opacity = '0';
          setTimeout(function () {
            panel.style.transition = 'none'; scrim.style.transition = 'none';
            setSheet(false);
            panel.style.transform = ''; scrim.style.opacity = '';
            panel.getBoundingClientRect();
            panel.style.transition = ''; scrim.style.transition = '';
          }, 230);
        } else {
          panel.style.transform = 'translate3d(0,0,0)';
          scrim.style.opacity = '';
          setTimeout(function () { panel.style.transition = ''; scrim.style.transition = ''; panel.style.transform = ''; }, 240);
        }
      }
      panel.addEventListener('touchend', finish);
      panel.addEventListener('touchcancel', finish);
    })();

    /* ---- filters update in place: no page rebuild, cached lookups, old results stay visible while loading ---- */
    var seq = 0;
    function paintPeriods() {
      var periods = [['', t('explore.all')], ['NIGHT', t('tab.NIGHT')], ['MONTH', t('tab.MONTH')], ['YEAR', t('tab.YEAR')]];
      $('#periods').innerHTML = periods.map(function (p) {
        return '<button class="chip ' + (f.period === p[0] ? 'on' : '') + '" data-p="' + p[0] + '">' + esc(p[1]) + '</button>';
      }).join('') + '<button class="chip ' + (f.liked ? 'on' : '') + '" id="savedChip">' + icon('heart') + esc(t('explore.saved')) + '</button>';
    }
    function paintCities(cities) {
      $('#chips').innerHTML = '<button class="chip ' + (f.city === '' ? 'on' : '') + '" data-c="">' + esc(t('explore.all')) + '</button>' +
        (cities || []).map(function (c) {
          return '<button class="chip ' + (f.city.toLowerCase() === c.city.toLowerCase() ? 'on' : '') + '" data-c="' + esc(c.city) + '">' + esc(cityLabel(c.city)) + ' (' + c.listing_count + ')</button>';
        }).join('');
    }
    async function getCities() {
      if (EXP.cities && Date.now() - EXP.at < 60000) { return EXP.cities; }
      var c = await rpc('list_cities');
      EXP.cities = c || []; EXP.at = Date.now();
      return EXP.cities;
    }
    async function getRange(period) {
      var k = period || '', hit = EXP.ranges[k];
      if (hit && Date.now() - hit.at < 60000) { return hit.v; }
      var pr = await rpc('price_range', { p_period: period || null });
      var v = (pr && pr[0]) || null;
      EXP.ranges[k] = { v: v, at: Date.now() };
      return v;
    }
    async function paintRange() {
      var box = $('#range');
      if (!box) { return; }
      try {
        var r = await getRange(f.period);
        if (!$('#range')) { return; }
        if (!(r && r.min_cents !== null && r.max_cents !== null && r.max_cents > r.min_cents)) { box.innerHTML = ''; return; }
        var lo = Math.floor(r.min_cents / 100), hi = Math.ceil(r.max_cents / 100);
        var curMin = f.min === null ? lo : Math.max(lo, Math.floor(f.min / 100));
        var curMax = f.max === null ? hi : Math.min(hi, Math.ceil(f.max / 100));
        var step = Math.max(1, Math.round((hi - lo) / 100));
        box.innerHTML = '<div class="card"><div class="spread"><b>' + esc(t('explore.price')) + '</b><span class="muted" id="rl"></span></div>' +
          '<div class="range2"><input type="range" id="rmin" min="' + lo + '" max="' + hi + '" step="' + step + '" value="' + curMin + '"><input type="range" id="rmax" min="' + lo + '" max="' + hi + '" step="' + step + '" value="' + curMax + '"></div></div>';
        var label = function () {
          var a = Number($('#rmin').value), b = Number($('#rmax').value);
          $('#rl').textContent = Math.min(a, b) + ' – ' + Math.max(a, b) + ' ' + t('currency');
        };
        label();
        $('#rmin').addEventListener('input', label);
        $('#rmax').addEventListener('input', label);
        var apply = function () {
          var a = Number($('#rmin').value), b = Number($('#rmax').value);
          f.min = Math.min(a, b) * 100; f.max = Math.max(a, b) * 100;
          updateBadge(); loadList();
        };
        $('#rmin').addEventListener('change', apply);
        $('#rmax').addEventListener('change', apply);
      } catch (e) { box.innerHTML = ''; }
    }

    sheet.addEventListener('click', function (e) {
      var c = e.target.closest ? e.target.closest('[data-c],[data-p],#savedChip,#fclear') : null;
      if (!c) { return; }
      if (c.id === 'fclear') {
        f.city = ''; f.period = ''; f.min = null; f.max = null; f.liked = false;
        paintPeriods(); paintCities(EXP.cities); paintRange();
      } else if (c.id === 'savedChip') {
        f.liked = !f.liked; paintPeriods();
      } else if (c.hasAttribute('data-p')) {
        f.period = c.getAttribute('data-p'); f.min = null; f.max = null;
        paintPeriods(); paintRange();
      } else {
        f.city = c.getAttribute('data-c'); paintCities(EXP.cities);
      }
      updateBadge();
      loadList();
    });

    function runSearch() { f.search = $('#q').value.trim(); loadList(); }
    $('#qgo').addEventListener('click', runSearch);
        $('#q').addEventListener('keydown', function (e) { if (e.key === 'Enter') { runSearch(); } });
    function alertLabel(a) {
      var bits = [];
      if (a.q) { bits.push('"' + a.q + '"'); }
      if (a.city) { bits.push(cityLabel(a.city)); }
      if (a.period) { bits.push(t('tab.' + a.period)); }
      if (a.min_cents != null || a.max_cents != null) { bits.push((a.min_cents != null ? money(a.min_cents) : '0') + ' - ' + (a.max_cents != null ? money(a.max_cents) : '\u221e')); }
      return bits.join(' \u00b7 ');
    }
    async function paintAlerts() {
      var box = $('#alist');
      if (!box) { return; }
      var rows = [];
      try { rows = await rpc('my_searches'); } catch (e) { rows = []; }
      box.innerHTML = rows.length ? rows.map(function (a) {
        return '<div class="spread" style="padding:8px 0;border-bottom:1px solid var(--border)"><span>' + esc(alertLabel(a)) + '</span><button class="flink" data-adel="' + esc(a.id) + '" type="button">' + esc(fAr ? 'حذف' : 'Delete') + '</button></div>';
      }).join('') : '<p class="muted">' + esc(fAr ? 'لا توجد تنبيهات بعد.' : 'No alerts yet.') + '</p>';
      $$('[data-adel]', box).forEach(function (b) {
        b.addEventListener('click', async function () {
          await guard(function () { return rpcVoid('delete_search', { p_id: b.getAttribute('data-adel') }); });
          paintAlerts();
        });
      });
    }
    function paintAlertNote(filtered) {
      var note = $('#anote');
      if (!note) { return; }
      note.innerHTML = filtered ? '<div style="display:flex;align-items:center;gap:10px;margin:0 0 10px;padding:10px 12px;border:1px solid var(--accent2);border-radius:14px;background:var(--card)"><span style="flex:1;font-size:14px">' + esc(fAr ? 'نبهني عند ظهور إعلان جديد يطابق بحثك' : 'Get a notification when a new listing matches this search') + '</span><button class="btn small" id="abtn" type="button">' + esc(fAr ? 'نبهني' : 'Notify me') + '</button></div>' : '';
      var ab = $('#abtn');
      if (ab) {
        ab.addEventListener('click', async function () {
          var ok = await guard(function () { return rpc('save_search', { p_city: f.city || null, p_period: f.period || null, p_min_cents: f.min, p_max_cents: f.max, p_q: f.search || null }); });
          if (ok) { toast(fAr ? 'تم حفظ التنبيه' : 'Alert saved'); ab.disabled = true; }
        });
      }
    }
    paintPeriods();
    if (EXP.cities) { paintCities(EXP.cities); }
    guard(async function () {
      var listP = loadList();
      try { paintCities(await getCities()); } catch (e) { $('#chips').innerHTML = ''; }
      paintRange();
      await listP;
    });
    function paintWelcome(filtered) {
      var box = $('#wnote');
      if (!box) { return; }
      var KEY = 'luplex_welcome_hidden', hidden = false;
      try { hidden = localStorage.getItem(KEY) === '1'; } catch (e) {}
      if (filtered || hidden || !state.user) { box.innerHTML = ''; return; }
      state.sb.from('listings').select('id', { count: 'exact', head: true }).eq('host_id', state.user.id).neq('status', 'REMOVED').then(function (r) {
        var b = $('#wnote');
        if (!b || r.error || (r.count || 0) > 0) { if (b) { b.innerHTML = ''; } return; }
                b.innerHTML = '<div style="position:relative;margin:16px 0 12px;padding:16px;border:1px solid var(--border);border-radius:20px;background:var(--card)">' +
          '<button id="wx" type="button" aria-label="' + esc(fAr ? 'إغلاق' : 'Dismiss') + '" style="position:absolute;top:8px;inset-inline-end:8px;width:36px;height:36px;background:none;border:0;color:var(--text);display:flex;align-items:center;justify-content:center"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
          '<div style="display:flex;gap:12px;align-items:center;padding-inline-end:30px"><div style="width:44px;height:44px;border-radius:14px;background:var(--accent2);color:var(--on-accent2);display:flex;align-items:center;justify-content:center;flex:none"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11l8-7 8 7v9H4z"/><path d="M12 12v5M9.5 14.5h5"/></svg></div>' +
          '<b style="font-family:Newsreader,serif;font-size:20px;line-height:1.25">' + esc(fAr ? 'عندك مكان للإيجار؟ أضفه في دقيقتين' : 'Have a place to rent? List it in 2 minutes') + '</b></div>' +
          '<div class="muted" style="margin-top:12px;font-size:14px;line-height:1.7">' + esc(fAr ? '١ · أضف الصور والسعر' : '1 · Add photos and a price') + '<br>' + esc(fAr ? '٢ · اختر المدينة ومدة الإيجار' : '2 · Pick the city and period') + '<br>' + esc(fAr ? '٣ · استقبل طلبات الحجز على هاتفك' : '3 · Get booking requests on your phone') + '</div>' +
          '<div style="display:flex;gap:10px;margin-top:14px"><button class="btn small" type="button" data-go="create">' + esc(fAr ? 'إضافة إعلان' : 'List a place') + '</button>' +
                    '<button class="btn small" id="wlater" type="button" style="background:transparent;color:var(--text);border:1.5px solid var(--muted)">' + esc(fAr ? 'لاحقًا' : 'Maybe later') + '</button></div></div>';
        function hideIt() { try { localStorage.setItem(KEY, '1'); } catch (e) {} b.innerHTML = ''; }
        $('#wx').addEventListener('click', hideIt);
        $('#wlater').addEventListener('click', hideIt);
      });
    }
    async function loadList() {
      var my = ++seq;
      var el0 = $('#list');
      if (el0 && el0.children.length && !el0.querySelector('.spin-wrap,.skelcard')) { el0.style.opacity = '.45'; el0.style.transition = 'opacity .15s'; }
      var rows;
      try { rows = await fetchListings(f); }
      catch (error) { if (my === seq) { toast(errMsg(error)); var e1 = $('#list'); if (e1) { e1.style.opacity = ''; } } return; }
      if (my !== seq) { return; }
      var el = $('#list');
      if (!el) { return; }
      el.className = ''; el.style.opacity = '';
      var filtered = !!(f.search || f.city || f.period || f.min != null || f.max != null || f.liked);
            paintAlertNote(filtered && !f.liked);
            paintWelcome(filtered);
      el.innerHTML = rows.length ? rows.map(cardHtml).join('') : emptyHtml(filtered);
      if (rows.length >= pageLimit(f)) {
        el.insertAdjacentHTML('beforeend', '<button type="button" class="btn ghost" id="more" style="width:100%;margin-top:12px">' + esc(fAr ? 'عرض المزيد' : 'Load more') + '</button>');
        $('#more').addEventListener('click', function () { this.disabled = true; lxPg.limit += PAGE; loadList(); });
      }
      var fd = $('#fdone');
      if (fd) { fd.textContent = rows.length === 1 ? (fAr ? 'عرض إعلان واحد' : 'Show 1 place') : (fAr ? 'عرض ' + rows.length + ' إعلانات' : 'Show ' + rows.length + ' places'); }
      var cf = $('#clearf');
      if (cf) { cf.addEventListener('click', function () { f.city = ''; f.period = ''; f.min = null; f.max = null; f.liked = false; f.search = ''; var q = $('#q'); if (q) { q.value = ''; } paintPeriods(); paintCities(EXP.cities); paintRange(); updateBadge(); loadList(); }); }
      bindHearts(el);
      bindSlides(el);
      $$('.listing', el).forEach(function (c) {
        c.addEventListener('click', function () { go('listing', { id: c.getAttribute('data-id') }); });
      });
    }
  }
// END OF FILE app_core.js




                  
