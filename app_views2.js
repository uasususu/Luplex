'use strict';

  /* ---------- No page zoom (only the full-screen photo viewer zooms, with its own code) ---------- */
  (function () {
    var m = document.querySelector('meta[name="viewport"]');
    if (m) { m.setAttribute('content', 'width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover'); }
    var st = document.createElement('style');
    st.id = 'nozoomStyles';
    st.textContent = 'html,body{touch-action:pan-x pan-y}';
    document.head.appendChild(st);
    ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (n) {
      document.addEventListener(n, function (e) { e.preventDefault(); }, { passive: false });
    });
  }());

  /* ---------- Wallet ---------- */
  async function viewWallet() {
    page('wallet', t('nav.wallet'), spinnerHtml());
    var bal = await guard(function () { return rpc('get_wallet'); });
    if (bal === null) { return; }
    var tx = await state.sb.from('wallet_transactions').select('amount_cents,kind,created_at').order('created_at', { ascending: false }).limit(50);
    var rows = tx.data || [];
    var tcOn = true;
    try { tcOn = (await rpc('test_credits_enabled')) !== false; } catch (e) { tcOn = true; }
    page('wallet', t('nav.wallet'),
      '<div class="card"><div class="muted">' + esc(t('w.balance')) + '</div><h1>' + esc(money(bal)) + '</h1><p class="muted">' + esc(t('w.beta')) + '</p>' + (tcOn ? '<div class="sp"></div><button class="btn" id="addf">' + esc(t('w.add')) + '</button>' : '') + '</div>' +
      '<div class="card chartcard" id="wchart"></div>' +
      '<h2>' + esc(t('w.history')) + '</h2>' + (rows.length ? rows.map(historyRowHtml).join('') : '<p class="muted">' + esc(t('w.none')) + '</p>'));
    mountChart('wchart', tf('w.chart', 'Balance Over Time', 'الرصيد عبر الزمن'), walletView(bal, rows),
      money, function (v) { return shortNum(v / 100); }, false);
    var af = $('#addf');
    if (af) af.addEventListener('click', async function () {
      var v = window.prompt(t('w.addPrompt'));
      if (v === null) { return; }
      var cents = Math.round(parseFloat(v) * 100);
      if (!(cents > 0)) { toast(t('err.INVALID_AMOUNT')); return; }
      var ok = await guard(function () { return rpc('add_funds', { p_amount_cents: cents }); });
      if (ok !== null) { viewWallet(); }
    });
  }

  /* ---------- Profile ---------- */
  var pfTab = 'grid';

  function ensureProfileStyles() {
    if (document.getElementById('profileStyles')) { return; }
    var st = document.createElement('style');
    st.id = 'profileStyles';
    st.textContent = [
      '.pfhead{display:flex;align-items:center;gap:18px;margin:4px 2px 12px}',
      '.pfav{position:relative;cursor:pointer;flex:0 0 auto;width:88px;height:88px;border-radius:50%;padding:3px;background:linear-gradient(135deg,var(--accent2),#d4a24b)}',
      '.pfav img{display:block;width:100%;height:100%;border-radius:50%;border:3px solid var(--bg);object-fit:cover;background:var(--card2);pointer-events:none}',
      '.pfcam{position:absolute;bottom:-2px;inset-inline-end:-2px;width:28px;height:28px;border-radius:50%;background:var(--accent2);color:var(--on-accent2);border:2px solid var(--bg);display:flex;align-items:center;justify-content:center}',
      '.pfcam svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}',
      '.pfav span{display:flex;width:100%;height:100%;border-radius:50%;border:3px solid var(--bg);background:var(--card2);align-items:center;justify-content:center;font-size:34px;font-weight:800;color:var(--text)}',
      '.pfstats{flex:1;display:flex;justify-content:space-around;text-align:center}',
      '.pfstats b{display:block;font-size:19px}',
      '.pfstats span{font-size:12px;color:var(--muted)}',
      '.pfname{display:flex;align-items:center;gap:6px;font-size:17px;font-weight:700;margin:0 2px}',
    '.vpill{display:inline-flex;align-items:center;gap:6px;margin:8px 2px 0;padding-block:5px;padding-inline:8px 11px;border-radius:999px;background:var(--accent2-soft);color:var(--accent2);font-size:13px;font-weight:600}',
        '.vpill.bad{display:flex;width:fit-content;background:rgba(220,38,38,.12);color:var(--danger)}',
          '.vpill svg{width:15px;height:15px;flex:none}',
      '.pfsub{margin:2px 2px 0}',
      '.pfwallet{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:12px 0 8px}',
      '.pfwallet b{display:block;font-size:20px;margin-top:2px}',
      '.pfbeta{font-size:11px;color:var(--muted);margin-top:2px}',
      '.pftabs{display:flex;border-bottom:1px solid var(--border);margin:14px 0 10px}',
      '.pftab{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;background:none;border:0;border-bottom:2px solid transparent;color:var(--muted);padding:10px 4px;font-size:14px;font-weight:700;cursor:pointer;margin-bottom:-1px}',
      '.pftab svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}',
      '.pftab.on{color:var(--text);border-bottom-color:var(--accent2)}',
      '.pfpane{display:none}',
      '.pfpane.on{display:block}',
      '.pfgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}',
      '.pfcell{position:relative;aspect-ratio:1/1;border-radius:8px;overflow:hidden;background:var(--card2);cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:28px;font-weight:800;color:var(--muted)}',
      '.pfcell img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}',
      '.pfprice{position:absolute;bottom:5px;inset-inline-start:5px;max-width:calc(100% - 10px);background:rgba(28,26,23,.75);color:#fff;font-size:11px;font-weight:700;padding:2px 7px;border-radius:999px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.pfoff{position:absolute;top:5px;inset-inline-end:5px;background:rgba(28,26,23,.75);color:#fff;font-size:10px;font-weight:700;padding:2px 7px;border-radius:999px}',
      '.shead{font-size:13px;font-weight:600;color:var(--muted);margin:22px 6px 8px}',
      '.shead:first-child{margin-top:6px}',
      '.sgroup{background:var(--card);border:1px solid var(--border);border-radius:16px;overflow:hidden}',
      '.srow{display:flex;align-items:center;gap:14px;width:100%;box-sizing:border-box;min-height:54px;padding:14px 16px;background:none;border:0;border-radius:0;color:var(--text);font:inherit;font-size:16px;text-align:start;text-decoration:none}',
      'button.srow,a.srow{cursor:pointer}',
      '.srow + .srow{border-top:1px solid var(--border)}',
      'button.srow:active,a.srow:active{background:var(--card2)}',
      '.sico{flex:0 0 auto;width:22px;height:22px;color:var(--muted);fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}',
      '.slab{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}',
      '.sval{flex:0 0 auto;color:var(--muted);font-size:15px}',
      '.slab.sval{flex:1;font-size:16px}',
      '.schev{flex:0 0 auto;width:18px;height:18px;color:var(--muted);fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;opacity:.7}',
      '.srow.red,.srow.red .sico{color:var(--danger)}'
          ].join('');
    document.head.appendChild(st);
  }

  function pfImg(l) {
    var im = l.images || (state.cache[l.id] && state.cache[l.id].images);
    if (typeof im === 'string') { try { im = JSON.parse(im); } catch (e) { im = [im]; } }
    if (Array.isArray(im) && im.length) {
      var f = im[0];
      return typeof f === 'string' ? f : ((f && (f.url || f.src)) || null);
    }
    return null;
  }

  /* Profile photo: centre-crop to a square, max 300px, JPEG at 0.6 quality. Runs on the phone, before anything is uploaded. */
  var AVATAR_MAX = 300, AVATAR_QUALITY = 0.6;
  function compressAvatar(file) {
    return new Promise(function (resolve) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        URL.revokeObjectURL(url);
        var w = img.naturalWidth, h = img.naturalHeight;
        if (!w || !h) { resolve(null); return; }
        var side = Math.min(w, h);
        var out = Math.min(AVATAR_MAX, side);
        var c = document.createElement('canvas');
                                                  c.width = out; c.height = out;
        var ctx = c.getContext('2d');
        if (!ctx) { resolve(null); return; }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, out, out);
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, (w - side) / 2, (h - side) / 2, side, side, 0, 0, out, out);
        c.toBlob(function (b) { resolve(b); }, 'image/jpeg', AVATAR_QUALITY);
      };
      img.onerror = function () { URL.revokeObjectURL(url); resolve(null); };
      img.src = url;
    });
  }

  function avatarPathFromUrl(u) {
    var m = String(u || '').match(/\/listing-photos\/([^?]+)/);
    return m ? decodeURIComponent(m[1]) : null;
  }

  /* ---------- Settings rows: grouped list with icons, values and chevrons ---------- */
  var STG_ICONS = {
    globe: '<path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9S14.5 18.3 12 21c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    shield: '<path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3Z"/><path d="M9 12l2 2 4-4"/>',
    receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 8h6M9 12h6"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 5.2a3.2 3.2 0 0 1 0 5.6M18 14.4c1.8.8 3 2.6 3 5.6"/>',
    ban: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
    admin: '<path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3Z"/><path d="M12 8v4M12 15h.01"/>',
    out: '<path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4"/><path d="M16 8l4 4-4 4M20 12H9"/>',
    bell: '<path d="M6 9a6 6 0 1 1 12 0c0 5 2 6.5 2 6.5H4S6 14 6 9Z"/><path d="M10 19a2 2 0 0 0 4 0"/>',
        trash: '<path d="M4 7h16M10 11v6M14 11v6"/><path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>'
  };
  var STG_CHEV = '<svg class="schev flip" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  function stgIcon(name) { return '<svg class="sico" viewBox="0 0 24 24" aria-hidden="true">' + STG_ICONS[name] + '</svg>'; }
  function stgRow(o) {
    var inner = stgIcon(o.icon) + '<span class="slab">' + esc(o.label) + '</span>' +
      (o.value ? '<span class="sval">' + esc(o.value) + '</span>' : '') + (o.chev === false ? '' : STG_CHEV);
    var cls = 'srow' + (o.red ? ' red' : '');
    if (o.href) { return '<a class="' + cls + '" href="' + esc(o.href) + '" target="_blank" rel="noopener">' + inner + '</a>'; }
    return '<button type="button" class="' + cls + '"' + (o.id ? ' id="' + o.id + '"' : '') + '>' + inner + '</button>';
  }
  function stgLegal(file, key, icon) {
    return stgRow({ href: lang === 'ar' ? file.replace('.html', '-ar.html') : file, icon: icon, label: t(key) });
  }

  async function viewProfile() {
    ensureProfileStyles();
    page('profile', t('nav.profile'), spinnerHtml());
    var mine = await state.sb.from('listings').select('id,title,city,price_cents,period,status,created_at,images').eq('host_id', state.user.id).neq('status', 'REMOVED').order('created_at', { ascending: false });
    if (mine.error) {
      mine = await state.sb.from('listings').select('id,title,city,price_cents,period,status,created_at').eq('host_id', state.user.id).neq('status', 'REMOVED').order('created_at', { ascending: false });
    }
    var blocked = [];
    try { blocked = await rpc('my_blocked_users'); } catch (e) { blocked = []; }
    var strikes = null;
    try { strikes = await rpc('get_my_strikes'); } catch (e) { strikes = null; }
    var pr = state.profile || {};
    var vprice = 12000;
    try { vprice = Number(await rpc('verified_2m_price')) || 12000; } catch (e) { vprice = 12000; }
    var walletBal = 0, tcOn = true;
    try { walletBal = Number(await rpc('get_wallet')) || 0; } catch (e) { walletBal = 0; }
    try { tcOn = (await rpc('test_credits_enabled')) !== false; } catch (e) { tcOn = true; }
    var isVer = !!(pr.verified_until && new Date(pr.verified_until) > new Date());
    var listings = (mine.data || []);
    var availN = listings.filter(function (l) { return l.status === 'AVAILABLE'; }).length;
    var nm = String(pr.full_name || '');
    var initial = (Array.from(nm.trim())[0] || '?').toUpperCase();
    var um = (state.user && state.user.user_metadata) || {};
        var avatar = pr.avatar_url || um.avatar_url || um.picture || '';

        var gridHtml = listings.length ? '<div class="pfgrid">' + listings.map(function (l) {
// end of part 1of4forappviews2
      var img = pfImg(l);
      return '<div class="pfcell" data-ml="' + esc(l.id) + '" role="button" aria-label="' + esc(l.title) + '">' +
        (img ? '<img loading="lazy" alt="" src="' + esc(img) + '">' : esc(String(l.title || '?').charAt(0).toUpperCase())) +
        '<span class="pfprice">' + esc(money(l.price_cents)) + '</span>' +
        (l.status === 'AVAILABLE' ? '' : '<span class="pfoff">' + esc(tf('p.rented', 'Rented', 'مؤجر')) + '</span>') + '</div>';
        }).join('') + '</div>' : '<div class="empty-col"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 11L12 4l8.5 7"/><path d="M5.5 10v10h13V10"/><path d="M10 20v-5h4v5"/></svg><h3>' + esc(tf('p.noListings', 'No listings yet', 'لا توجد إعلانات بعد')) + '</h3>' +
      '<p class="muted">' + esc(t('p.none')) + '</p>' +
      '<button class="btn small" data-go="create">' + esc(tf('top.add', 'List a place', 'إضافة إعلان')) + '</button></div>';

    var blockedHtml = (blocked && blocked.length) ? '<div class="sgroup">' + blocked.map(function (u) {
      return '<div class="srow">' + stgIcon('ban') + '<span class="slab">' + esc(u.full_name) + '</span><button type="button" class="btn small ghost" data-ub="' + esc(u.user_id) + '">' + esc(t('p.unblock')) + '</button></div>';
    }).join('') + '</div>' : '<div class="empty-col" style="margin:0"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v5.5c0 4.4-3 7.6-7 9.5-4-1.9-7-5.1-7-9.5V6z"/><path d="M8.7 12.2l2.2 2.2 4.4-4.6"/></svg><h3>' + esc(tf('p.noBlocked', 'No blocked users', 'لا يوجد مستخدمون محظورون')) + '</h3><p class="muted">' + esc(tf('p.noBlockedSub', 'People you block will appear here.', 'سيظهر هنا الأشخاص الذين تحظرهم.')) + '</p></div>';
          var isDark = document.documentElement.getAttribute('data-theme') !== 'light';

    var gridIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>';
    var setIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h8M18 6h2M4 12h2M12 12h8M4 18h10M20 18h0"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/></svg>';

    page('profile', t('nav.profile'),
      '<div class="pfhead"><div class="pfav" id="pfav" role="button" aria-label="' + esc(tf('p.changePhoto', 'Change profile photo', 'تغيير الصورة الشخصية')) + '">' +
      (avatar ? '<img alt="" src="' + esc(avatar) + '">' : '<span>' + esc(initial) + '</span>') +
      '<i class="pfcam"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></i></div>' +
      '<input type="file" id="pfile" accept="image/*" hidden>' +
      '<div class="pfstats">' +
      '<div><b>' + listings.length + '</b><span>' + esc(tf('p.listings', 'Listings', 'الإعلانات')) + '</span></div>' +
      '<div><b>' + availN + '</b><span>' + esc(tf('p.available', 'Available', 'متاح')) + '</span></div>' +
      '<div><b>' + (listings.length - availN) + '</b><span>' + esc(tf('p.rented', 'Rented', 'مؤجر')) + '</span></div>' +
      '</div></div>' +
      '<div class="pfname"><span id="pfn">' + esc(nm) + '</span>' + (isVer ? verifiedBadge() : '') + '<button type="button" id="rn" aria-label="Edit name" style="background:none;border:0;color:var(--muted);padding:6px;display:flex"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg></button></div>' +
                        (isVer ? '<div class="vpill"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4M4 10h16"/></svg>' + esc(tf('p.verUntil', 'Pro host until', 'مضيف محترف حتى')) + ' ' + esc(fmtDate(pr.verified_until)) + '</div>' : '') +
            (strikes ? '<div class="vpill bad"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l9.5 16.5h-19z"/><path d="M12 10v4M12 17h.01"/></svg>' + esc(t('p.strikes', { n: strikes })) + '</div>' : '') +
      '<div class="card pfwallet"><div><div class="muted">' + esc(t('w.balance')) + '</div><b>' + esc(money(walletBal)) + '</b><div class="pfbeta">' + esc(t('w.beta')) + '</div></div>' +
          (tcOn ? '<button class="btn small" id="addf">' + esc(t('w.add')) + '</button>' : '') + '</div>' +
      '<button class="btn ghost" id="buyver" style="width:100%">' + esc(t('l.verified')) + ' · ' + esc(money(vprice)) + ' / ' + esc(t('tab.MONTH')) + '</button>' +
      '<div class="pftabs">' +
      '<button class="pftab' + (pfTab === 'grid' ? ' on' : '') + '" data-pftab="grid">' + gridIcon + '<span>' + esc(tf('p.listings', 'Listings', 'الإعلانات')) + '</span></button>' +
      '<button class="pftab' + (pfTab === 'set' ? ' on' : '') + '" data-pftab="set">' + setIcon + '<span>' + esc(tf('p.settings', 'Settings', 'الإعدادات')) + '</span></button>' +
      '</div>' +
      '<div class="pfpane' + (pfTab === 'grid' ? ' on' : '') + '" data-pfpane="grid">' + gridHtml + '</div>' +
      '<div class="pfpane' + (pfTab === 'set' ? ' on' : '') + '" data-pfpane="set">' +
      '<div class="shead">' + esc(tf('p.prefs', 'Preferences', 'التفضيلات')) + '</div>' +
      '<div class="sgroup">' +
      stgRow({ id: 'lang', icon: 'globe', label: t('p.language'), value: lang === 'ar' ? 'العربية' : 'English' }) +
      stgRow({ id: 'themeBtn', icon: 'sun', label: t('p.theme'), value: isDark ? tf('p.dark', 'Dark', 'داكن') : tf('p.light', 'Light', 'فاتح') }) +
      ((window.Push && Push.available()) ? stgRow({ id: 'pushBtn', icon: 'bell', label: tf('p.notif', 'Notifications', 'الإشعارات'), value: Push.label() }) : '') +
      '</div>' +
      '<div class="shead">' + esc(t('p.legal')) + '</div>' +
      '<div class="sgroup">' +
      stgLegal('terms.html', 'auth.terms', 'doc') + stgLegal('privacy.html', 'auth.privacy', 'shield') +
      stgLegal('refund.html', 'auth.refund', 'receipt') + stgLegal('guidelines.html', 'auth.guidelines', 'users') +
      '</div>' +
      '<div class="shead">' + esc(t('p.blocked')) + '</div>' + blockedHtml +
      '<div class="shead">' + esc(tf('p.account', 'Account', 'الحساب')) + '</div>' +
      '<div class="sgroup">' +
      (state.isAdmin ? stgRow({ id: 'adm', icon: 'admin', label: t('p.admin') }) : '') +
      stgRow({ id: 'out', icon: 'out', label: t('p.logout'), chev: false }) +
      stgRow({ id: 'del', icon: 'trash', label: t('p.delete'), red: true, chev: false }) +
      '</div></div>');

    $$('[data-pftab]').forEach(function (b) {
      b.addEventListener('click', function () {
        pfTab = b.getAttribute('data-pftab');
        $$('[data-pftab]').forEach(function (x) { x.classList.toggle('on', x === b); });
        $$('[data-pfpane]').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-pfpane') === pfTab); });
      });
    });
    $('#pfav').addEventListener('click', function () { $('#pfile').click(); });
    $('#pfile').addEventListener('change', async function () {
      var inp = $('#pfile');
      var f = inp.files && inp.files[0];
      inp.value = '';
      if (!f) { return; }
      toast(tf('p.photoUp', 'Uploading photo…', 'جارٍ رفع الصورة…'));
      try {
        var blob = await compressAvatar(f);
        if (!blob) { toast(t('c.badPhoto')); return; }
        var store = state.sb.storage.from('listing-photos');
                var oldPath = avatarPathFromUrl((state.profile || {}).avatar_url || (state.user.user_metadata || {}).avatar_url);
        /* Same file name every time, so a new photo replaces the old one and storage never grows. */
        var path = state.user.id + '/avatar.jpg';
        var up = await store.upload(path, blob, { contentType: 'image/jpeg', upsert: true, cacheControl: '3600' });
        if (up.error) {
          /* This bucket does not allow overwriting: use a fresh name and delete the old one afterwards. */
          path = state.user.id + '/avatar_' + Date.now() + '.jpg';
                  up = await store.upload(path, blob, { contentType: 'image/jpeg', upsert: false });
          if (up.error) { throw up.error; }
        }
        var url = store.getPublicUrl(path).data.publicUrl + '?v=' + Date.now();
        var r = await state.sb.auth.updateUser({ data: { avatar_url: url } });
        if (r.error) { throw r.error; }
        state.user.user_metadata = Object.assign({}, state.user.user_metadata || {}, { avatar_url: url });
        if (oldPath && oldPath !== path && oldPath.indexOf(state.user.id + '/avatar') === 0) {
          try { await store.remove([oldPath]); } catch (e2) { /* the old photo stays, harmless */ }
        }
                try { await rpcVoid('set_my_avatar', { p_url: url }); state.profile = Object.assign({}, state.profile || {}, { avatar_url: url }); } catch (e3) { /* the photo still works from sign-in data */ }
        toast(tf('p.photoDone', 'Profile photo updated', 'تم تحديث الصورة'));
        viewProfile();
      } catch (error) {
        toast(errMsg(error));
      }
    });
    $('#rn').addEventListener('click', function () {
      var box = $('#pfn').parentNode;
      box.innerHTML = '<input id="nin" maxlength="60" value="' + esc(nm) + '" style="flex:1;min-width:0"><button class="btn small" id="nsv" type="button">' + esc(tf('p.save', 'Save', 'حفظ')) + '</button>';
      var inp = $('#nin');
      inp.focus();
      $('#nsv').addEventListener('click', async function () {
        var v = inp.value.trim().replace(/\s+/g, ' ');
        if (v.length < 2 || v.length > 60) { lxShake('#nin'); toast(t('auth.invalid')); return; }
        if (v === nm) { viewProfile(); return; }
        var ok = await guard(function () { return rpcVoid('update_my_name', { p_name: v }); });
        if (!ok) { return; }
        try { await state.sb.auth.updateUser({ data: { full_name: v } }); } catch (e) { /* profile is already updated */ }
        state.profile = Object.assign({}, state.profile || {}, { full_name: v });
        state.cache = {};
        toast(tf('p.nameDone', 'Name updated', 'تم تحديث الاسم'));
        viewProfile();
      });
    });
    $('#lang').addEventListener('click', function () { setLang(lang === 'ar' ? 'en' : 'ar'); viewProfile(); });
    $('#themeBtn').addEventListener('click', function () { toggleTheme(); viewProfile(); });
    var pb = $('#pushBtn');
    if (pb) {
      if (Push.warm) { Push.warm(); }
      pb.addEventListener('click', async function () {
        if (pb.classList.contains('busy')) { return; }
        pb.classList.add('busy');
        var sv = pb.querySelector('.sval');
        if (!sv) { sv = document.createElement('span'); sv.className = 'sval'; pb.insertBefore(sv, pb.querySelector('svg:last-child')); }
        sv.innerHTML = '<span class="mj" role="status"><i></i><i></i><i></i></span>';
        try { await Push.toggle(); } catch (e) { /* toast already shown */ }
        viewProfile();
      });
    }
    var af = $('#addf');
    if (af) {
      af.addEventListener('click', async function () {
        var v = window.prompt(t('w.addPrompt'));
        if (v === null) { return; }
                var cents = Math.round(parseFloat(v) * 100);
        if (!(cents > 0)) { toast(t('err.INVALID_AMOUNT')); return; }
        var ok = await guard(function () { return rpc('add_funds', { p_amount_cents: cents }); });
        if (ok !== null) { viewProfile(); }
      });
    }
    $('#buyver').addEventListener('click', async function () {
      if (!window.confirm(t('l.verified') + ' — ' + money(vprice) + '?')) { return; }
      var until = await guard(function () { return rpc('buy_verified_badge'); });
      if (until) { state.profile.verified_until = until; state.cache = {}; toast(t('l.verified')); viewProfile(); }
    });
    $$('[data-ml]').forEach(function (c) {
      c.addEventListener('click', async function () {
        try {
          var all = await fetchListings({ city: '', period: '', min: null, max: null });
          all.forEach(function (r) { state.cache[r.id] = r; });
        } catch (e) { toast(errMsg(e)); }
        go('listing', { id: c.getAttribute('data-ml') });
      });
    });
    $$('[data-ub]').forEach(function (b) {
      b.addEventListener('click', async function () {
        var ok = await guard(function () { return rpcVoid('unblock_user', { p_user_id: b.getAttribute('data-ub') }); });
        if (ok !== null) { viewProfile(); }
      });
    });
    var adm = $('#adm');
    if (adm) { adm.addEventListener('click', function () { go('admin', { tab: 'disputes' }); }); }
// end of part 2of4forappviews2
        lxHold($('#del'), async function () {
      var ok = await guard(function () { return rpcVoid('delete_my_account'); });
      if (ok === null) { return; }
      try { var st = state.sb.storage.from('listing-photos'); var ls = await st.list(state.user.id, { limit: 1000 }); var names = (ls.data || []).filter(function (f) { return f.id; }).map(function (f) { return state.user.id + '/' + f.name; }); if (names.length) { await st.remove(names); } } catch (e4) { /* leftover photos are harmless */ }
      try { if (window.Push) { await Push.unregister(); } } catch (e5) { /* ignore */ }
      try { await state.sb.auth.signOut(); } catch (e6) { /* the account is already closed */ }
      state.user = null; state.profile = null; state.isAdmin = false; state.cache = {};
      toast(t('p.deleted'));
      viewAuth('login');
    });
    $('#out').addEventListener('click', async function () {
      try { if (window.Push) { await Push.unregister(); } } catch (e) { /* signing out must not fail */ }
      await state.sb.auth.signOut();
      state.user = null; state.profile = null; state.isAdmin = false; state.cache = {};
      viewAuth('login');
    });
  }

  /* ---------- Admin ---------- */
  async function viewAdmin(p) {
    var tab = p.tab || 'disputes';
    var tabs = [['disputes', 'a.disputes'], ['reports', 'a.reports'], ['deletions', 'a.deletions'], ['tools', 'a.tools']];
              var head = '<div class="chips">' + tabs.map(function (x) {
      return '<button class="chip ' + (tab === x[0] ? 'on' : '') + '" data-t="' + x[0] + '">' + esc(t(x[1])) + '</button>';
    }).join('') + '</div>';
    page('profile', t('p.admin'), head + '<div id="ab">' + spinnerHtml() + '</div>', true);
    $$('[data-t]').forEach(function (b) { b.addEventListener('click', function () { go('admin', { tab: b.getAttribute('data-t') }, true); }); });
    var box = $('#ab');
    var none = '<p class="muted">' + esc(t('a.none')) + '</p>';

                         
    if (tab === 'disputes') {
      var d = await guard(function () { return rpc('admin_list_disputes'); });
      if (!d) { return; }
      box.innerHTML = d.length ? d.map(function (x) {
        return '<div class="card"><b>' + esc(x.listing_title) + '</b> <span class="badge ' + (x.dispute_status === 'OPEN' ? '' : 'off') + '">' + esc(x.dispute_status) + '</span>' +
          '<div class="muted">' + esc(x.renter_name) + ' → ' + esc(x.host_name) + ' · ' + esc(x.opened_by_name) + '</div><p class="pre">' + esc(x.reason) + '</p>' +
          '<div class="muted">' + esc(t('a.escrow')) + ': ' + esc(money(x.escrow_cents)) + ' ' + esc(t('a.of')) + ' ' + esc(money(x.total_cents)) + '</div>' +
          '<div class="row" style="margin-top:8px"><button class="btn small ghost" data-chat="' + esc(x.booking_id) + '">' + esc(t('a.showChat')) + '</button></div><div id="c' + esc(x.booking_id) + '"></div>' +
          (x.dispute_status === 'OPEN' ? '<label>' + esc(t('a.hostGets')) + '</label><input type="number" step="0.01" min="0" id="h' + esc(x.booking_id) + '" value="' + (x.escrow_cents / 100) + '"><label>' + esc(t('a.note')) + '</label><input id="n' + esc(x.booking_id) + '"><div class="sp"></div><button class="btn small" data-res="' + esc(x.booking_id) + '">' + esc(t('a.resolve')) + '</button>' : '') + '</div>';
      }).join('') : none;
      $$('[data-chat]').forEach(function (b) {
        b.addEventListener('click', async function () {
          var id = b.getAttribute('data-chat');
          var m = await guard(function () { return rpc('admin_dispute_messages', { p_booking_id: id }); });
          if (m) { $('#c' + id).innerHTML = m.map(function (r) { return '<div class="msg"><b>' + esc(r.sender_name) + '</b>: ' + esc(r.body) + '</div>'; }).join('') || none; }
        });
      });
      $$('[data-res]').forEach(function (b) {
        b.addEventListener('click', async function () {
          var id = b.getAttribute('data-res');
          var cents = Math.round(parseFloat($('#h' + id).value) * 100);
          var ok = await guard(function () { return rpcVoid('admin_resolve_dispute', { p_booking_id: id, p_host_cents: cents, p_note: $('#n' + id).value }); });
          if (ok !== null) { viewAdmin(p); }
        });
      });
    } else if (tab === 'reports') {
      var r = await guard(function () { return rpc('admin_list_reports'); });
      if (!r) { return; }
      box.innerHTML = r.length ? r.map(function (x) {
        return '<div class="card"><b>' + esc(x.target_type) + '</b> <span class="badge ' + (x.status === 'OPEN' ? '' : 'off') + '">' + esc(x.status) + '</span><div class="muted">' + esc(x.reporter_name) + ' · ' + esc(fmtDateTime(x.created_at)) + '</div><p class="pre">' + esc(x.reason) + '</p>' +
          (x.status === 'OPEN' ? '<div class="row"><button class="btn small" data-rs="' + esc(x.id) + '">' + esc(t('a.resolve')) + '</button>' +
          (x.target_type === 'LISTING' ? '<button class="btn small danger" data-rm="' + esc(x.target_id) + '">' + esc(t('a.removeListing')) + '</button>' : '') + '</div>' : '') + '</div>';
      }).join('') : none;
      $$('[data-rs]').forEach(function (b) {
        b.addEventListener('click', async function () {
          var ok = await guard(function () { return rpcVoid('admin_resolve_report', { p_report_id: b.getAttribute('data-rs'), p_note: null }); });
          if (ok !== null) { viewAdmin(p); }
        });
      });
      $$('[data-rm]').forEach(function (b) {
        b.addEventListener('click', async function () {
          var ok = await guard(function () { return rpcVoid('admin_remove_listing', { p_listing_id: b.getAttribute('data-rm') }); });
          if (ok !== null) { toast('OK'); }
        });
      });
    } else if (tab === 'deletions') {
      var dl = await guard(function () { return rpc('admin_list_deletion_requests'); });
      if (!dl) { return; }
      box.innerHTML = dl.length ? dl.map(function (x) {
        return '<div class="card"><b>' + esc(x.full_name) + '</b> <span class="badge ' + (x.status === 'PENDING' ? '' : 'off') + '">' + esc(x.status) + '</span><div class="muted">' + esc(x.email) + ' · ' + esc(x.phone) + '</div>' +
                      (x.status === 'PENDING' ? '<button class="btn small" data-dn="' + esc(x.id) + '">' + esc(t('a.done')) + '</button>' : '') + '</div>';
      }).join('') : none;
      $$('[data-dn]').forEach(function (b) {
        b.addEventListener('click', async function () {
          var ok = await guard(function () { return rpcVoid('admin_mark_deletion_done', { p_request_id: b.getAttribute('data-dn') }); });
          if (ok !== null) { viewAdmin(p); }
        });
      });
    } else {
      var rev = await guard(function () { return rpc('admin_revenue'); });
      var rv = rev && rev[0];
      box.innerHTML = '<div class="card"><b>' + esc(t('a.revenue')) + '</b>' + (rv ? '<p>' + esc(money(rv.commission_cents)) + ' (commission)</p><p>' + esc(money(rv.listing_fee_cents)) + ' (listing fees)</p><p class="muted">' + esc(fmtDateTime(rv.app_time)) + '</p>' : '') + '</div>' +
            '<div class="card"><b>' + esc(t('a.adv')) + '</b><div class="row" style="margin-top:8px"><button class="btn small" data-adv="1 hour">+1 hour</button><button class="btn small" data-adv="1 day">+1 day</button><button class="btn small" data-adv="3 days">+3 days</button><button class="btn small" data-adv="1 month">+1 month</button></div></div>';
      $$('[data-adv]').forEach(function (b) {
        b.addEventListener('click', async function () {
          var ok = await guard(function () { return rpc('admin_advance_clock', { p_interval: b.getAttribute('data-adv') }); });
          if (ok) { toast(fmtDateTime(ok)); viewAdmin(p); }
        });
      });
    }
  }

  /* ---------- Router ---------- */
  function renderView() {
    clearInterval(state.timer);
    if (!state.user) { viewAuth('login'); return; }
    var v = state.view;
    if (Date.now() - (state.pendingAt || 0) > 15000) { refreshRequestBadge(); refreshActivityDot(); }
    if (v.name === 'listing') { viewListing(v.params); }
    else if (v.name === 'host') { viewHost(v.params); }
    else if (v.name === 'create') { viewCreate(); }
    else if (v.name === 'bookings') { viewBookings(); }
    else if (v.name === 'chat') { viewChat(v.params); }
    else if (v.name === 'review') { viewReview(v.params); }
    else if (v.name === 'requests') { viewRequests(); }
    else if (v.name === 'activity') { viewActivity(); }
    else if (v.name === 'wallet') { viewWallet(); }
    else if (v.name === 'profile') { viewProfile(); }
    else if (v.name === 'admin') { viewAdmin(v.params); }
                  else { viewExplore(); }
  }

  /* ---------- Offline overlay ---------- */
  function syncOffline() { document.getElementById('offline').hidden = navigator.onLine; }
  window.addEventListener('online', function () { syncOffline(); if (navigator.onLine && state.user) { renderView(); } });
  window.addEventListener('offline', syncOffline);
  document.getElementById('offRetry').addEventListener('click', function () {
    syncOffline();
    if (navigator.onLine && state.user) { renderView(); }
  });

  /* ---------- Boot ---------- */
  async function boot() {
    applyLang();
    if (window.MutationObserver) {
      new MutationObserver(function () { decorate(); }).observe(app, { childList: true, subtree: true });
                                                                                         }
    syncOffline();
    if (!cfg.SUPABASE_URL || cfg.SUPABASE_URL.indexOf('PASTE') === 0 || !cfg.SUPABASE_ANON_KEY || cfg.SUPABASE_ANON_KEY.indexOf('PASTE') === 0) {
      app.innerHTML = '<div class="card"><h2>' + esc(cfg.APP_NAME || 'Luplex') + '</h2><p>' + esc(t('setup')) + '</p></div>';
      return;
    }
    if (!window.supabase) {
            app.innerHTML = '<div class="chat-empty">' + window.OFFLINE_ART + '<h3>' + esc(t('off.title')) + '</h3><p class="muted">' + esc(t('off.msg')) + '</p><button class="btn" id="offReload">' + esc(t('retry')) + '</button></div>';
      $('#offReload').addEventListener('click', function () { location.reload(); });
      return;
    }
    state.sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
    var s = await state.sb.auth.getSession();
    if (s.data && s.data.session) { await afterLogin(); } else { viewAuth('login'); }
  }

  boot();
// END OF FILE app_views2.js

/* Luplex polish: fonts, photo-first cards, sticky booking bar, motion.
   Load AFTER app_views2.js. Safe to remove: the app works without it. */
(function () {
  'use strict';


  var css = [
    /* typography */
    'html,body{font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans Arabic",sans-serif}',
    'html[dir=rtl] body,[dir=rtl] input,[dir=rtl] button,[dir=rtl] select,[dir=rtl] textarea{font-family:Cairo,system-ui,"Noto Sans Arabic",sans-serif}',
    'h1,h2{font-family:"Newsreader",Georgia,"Times New Roman",serif;font-weight:600;letter-spacing:-.01em}',
    'h1{font-size:30px;line-height:1.15}',
    'h2{font-size:22px}',
    '[dir=rtl] h1,[dir=rtl] h2{font-family:Cairo,system-ui,sans-serif;letter-spacing:0}',
    '.price{font-family:"Newsreader",Georgia,serif;font-weight:700}',
    '[dir=rtl] .price{font-family:Cairo,system-ui,sans-serif}',

    /* photo-first listing cards */
    '.card.click:has(.imgwrap){background:none;border:0;padding:0;margin:18px 0 22px}',
    '.card.click:has(.imgwrap) .slides{border-radius:20px}',
    '.card.click:has(.imgwrap) .slides img{height:268px}',
    '.card.featured:has(.imgwrap){border:0;box-shadow:none}',
    '.card.featured:has(.imgwrap) .slides{box-shadow:0 0 0 2px #e0b64a,0 8px 24px #e0b64a33}',
    '.pricepill{position:absolute;inset-inline-start:12px;bottom:12px;z-index:2;display:inline-flex;align-items:baseline;gap:5px;height:36px;padding:0 14px;border-radius:999px;background:rgba(22,20,18,.8);color:#f3eee4;line-height:36px;pointer-events:none;direction:ltr}',
    '.pricepill .price{color:#f3eee4;font-size:19px}',
    '.pricepill small{font-size:12px;color:#d9d1c4;font-weight:400}',
    '.imgwrap .heart{width:44px;height:44px}',

    /* bigger hero photo on the listing page */
    '.imgwrap.tall .slides{border-radius:20px}',
    '.imgwrap.tall .slides img{height:340px}',

    /* sticky booking bar */
    '.stickybook{position:fixed;left:0;right:0;z-index:4;box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;background:var(--card);border-top:1px solid var(--border);transform:translateY(0);transition:transform .3s cubic-bezier(.2,.9,.2,1),opacity .2s}',
        '.stickybook.hide{transform:translateY(120%);opacity:0;pointer-events:none}',
    '.stickybook .sbp{font-family:"Newsreader",Georgia,serif;font-weight:700;font-size:22px;line-height:1.1;direction:ltr}',
    '.stickybook .sbp small{display:block;font:400 12px Inter,system-ui,sans-serif;color:var(--muted);margin-top:2px}',
    '[dir=rtl] .stickybook .sbp,[dir=rtl] .stickybook .sbp small{font-family:Cairo,system-ui,sans-serif}',
// end of part 3of4forappviews2
    '.stickybook button{border:0;border-radius:16px;background:var(--accent2);color:var(--on-accent2);font:700 16px/1 inherit;font-family:inherit;height:52px;padding:0 24px;cursor:pointer}',
    'body.hasSticky #app{padding-bottom:84px}',


    /* buttons use the app font (some phones default buttons to a serif system font) */
    'button,input,select,textarea{font-family:inherit}',
    /* no browser pull-to-refresh / overscroll glow */
    'html,body{overscroll-behavior-y:none}',

    /* icon-only bottom bar, Instagram style */
    'nav{padding:6px 8px calc(6px + env(safe-area-inset-bottom));background:var(--bg);border-top:1px solid var(--border)}',
    'nav button[data-nav]{width:64px;height:48px;padding:0;gap:0;justify-content:center;border-radius:24px;color:var(--text)}',
    'nav button[data-nav] span:not(.navbadge){position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}',
    'nav button[data-nav] .ic,nav button[data-nav] svg{width:28px;height:28px}',
    'nav button[data-nav] svg{stroke-width:1.8;transition:transform .2s cubic-bezier(.3,1.6,.5,1)}',
    'nav button[data-nav].on{color:var(--accent2)}',
    'nav button[data-nav].on svg{stroke-width:2.2;fill:currentColor;fill-opacity:.28;transform:scale(1.06)}',
    'nav button[data-nav] .navbadge{top:4px;left:calc(50% + 4px)}',

    /* motion */
    '.btn,.chip,nav button,.heart,.topbtn,.stickybook button{transition:transform .15s ease,background-color .2s,border-color .2s,color .2s}',
    '.btn:active,.chip:active,.stickybook button:active,.topbtn:active{transform:scale(.96)}',
    'nav button:active{transform:scale(.92)}',
    '.card.click{transition:transform .2s ease}',
    '.card.click:active{transform:scale(.985)}',
    '.heart:active{transform:scale(.88)}',
    '.heart.on svg{animation:lxpop .35s cubic-bezier(.3,1.6,.5,1)}',
    '@keyframes lxpop{0%{transform:scale(.7)}60%{transform:scale(1.25)}100%{transform:scale(1)}}',
    '.slides.lxs{position:relative;background:var(--card2)}',
    '.slides.lxs:not(.ld)::after{content:"";position:absolute;inset:0;transform:translateX(-100%);background:linear-gradient(90deg,transparent,rgba(255,255,255,.35),transparent);animation:lxshim 1.25s linear infinite;pointer-events:none}',
    'html:not([data-theme="light"]) .slides.lxs:not(.ld)::after{background:linear-gradient(90deg,transparent,rgba(255,255,255,.10),transparent)}',
    '@keyframes lxshim{to{transform:translateX(100%)}}',
    '.slides img.lxi{opacity:0;transition:opacity .3s ease;animation:lxreveal .01s linear 4s forwards}',
    '.slides img.lxi.ok{opacity:1;animation:none}',
    '@keyframes lxreveal{to{opacity:1}}',
    '@media (prefers-reduced-motion:reduce){.slides.lxs:not(.ld)::after{animation:none}.slides img.lxi{transition:none}}',
    '@keyframes lxfade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}',
    '.card.click:has(.imgwrap){animation:lxfade .35s ease both}',
    /* custom checkbox */
    '.switch input[type=checkbox]{-webkit-appearance:none;appearance:none;box-sizing:border-box;width:24px;height:24px;border-radius:8px;border:2px solid var(--border);background:var(--card2);padding:0;margin:0;position:relative;flex:0 0 auto;cursor:pointer;transition:background-color .18s,border-color .18s,transform .12s}',
    '.switch input[type=checkbox]:active{transform:scale(.9)}',
    '.switch input[type=checkbox]:checked{background:var(--accent2);border-color:var(--accent2)}',
    '.switch input[type=checkbox]::after{content:"";position:absolute;left:6px;top:1.5px;width:6px;height:11px;border:solid var(--on-accent2);border-width:0 2.5px 2.5px 0;border-radius:1px;transform:rotate(45deg) scale(0);transition:transform .18s cubic-bezier(.3,1.6,.5,1)}',
    '.switch input[type=checkbox]:checked::after{transform:rotate(45deg) scale(1)}',
    '.switch input[type=checkbox]:focus-visible{outline:2px solid var(--accent2);outline-offset:2px}',
    /* tiny loader inside a settings row */
    '.srow.busy{pointer-events:none}',
        '.sval .mj{display:inline-block;position:relative;width:34px;height:22px;vertical-align:middle}',
    '.mj i{position:absolute;bottom:2px;left:0;width:7px;height:7px;border-radius:50%;background:var(--accent2);animation:lxmj 1.2s ease-in-out infinite}',
    '.mj i:nth-child(2){background:var(--text);animation-delay:-.4s}',
        '.mj i:nth-child(3){background:#d4a24b;animation-delay:-.8s}',
    '@keyframes lxmj{0%,100%{transform:translate(0,0)}25%{transform:translate(13px,-14px)}50%{transform:translate(26px,0)}75%{transform:translate(13px,-7px)}}',
    '[dir=rtl] input[type=date]{direction:ltr;text-align:right;unicode-bidi:isolate}',
  ].join('\n');
  var st = document.createElement('style'); st.id = 'polishStyles'; st.textContent = css;
  document.head.appendChild(st);

  /* ---------- helpers ---------- */
  function tr(key, en, ar) {
    try { if (typeof t === 'function') { var v = t(key); if (v && v !== key) { return v; } } } catch (e) { /* ignore */ }
        return (document.documentElement.getAttribute('lang') === 'ar') ? ar : en;
  }

  /* price pill on listing cards */
  function enhanceCards(root) {
    var cards = root.querySelectorAll('.card.click');
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      if (c.getAttribute('data-pp')) { continue; }
      var wrap = c.querySelector('.imgwrap');
      var price = c.querySelector('.price');
      if (!wrap || !price || wrap.contains(price)) { continue; }
      c.setAttribute('data-pp', '1');
      var raw = (price.textContent || '').trim();
      var m = raw.match(/^(.*?)\s*\/\s*(.+)$/);
      var pill = document.createElement('div');
      pill.className = 'pricepill';
      var main = document.createElement('span'); main.className = 'price';
      main.textContent = (m ? m[1] : raw).replace(/\.00(?=\s|$)/, '');
      pill.appendChild(main);
      if (m) { var per = document.createElement('small'); per.textContent = '/ ' + m[2]; pill.appendChild(per); }
      if (getComputedStyle(wrap).position === 'static') { wrap.style.position = 'relative'; }
      wrap.appendChild(pill);
      price.style.display = 'none';
    }
  }

  /* sticky booking bar */
  var bar = null, io = null;
  function removeBar() {
    if (io) { io.disconnect(); io = null; }
    if (bar && bar.parentNode) { bar.parentNode.removeChild(bar); }
    bar = null;
    document.body.classList.remove('hasSticky');
  }
  function syncBar() {
    var go = document.getElementById('bgo');
    if (!go) { if (bar) { removeBar(); } return; }
    if (bar) { return; }
    var priceEl = document.querySelector('#app .imgwrap.tall + .spread .price');
    if (!priceEl) { return; }
    var raw = priceEl.textContent.trim();
    var m = raw.match(/^(.*?)\s*\/\s*(.+)$/);
    bar = document.createElement('div');
    bar.className = 'stickybook hide';
    var left = document.createElement('div'); left.className = 'sbp';
    left.appendChild(document.createTextNode((m ? m[1] : raw).replace(/\.00(?=\s|$)/, '')));
    if (m) { var s = document.createElement('small'); s.textContent = '/ ' + m[2]; left.appendChild(s); }
    var btn = document.createElement('button'); btn.type = 'button';
    btn.textContent = tr('l.book', 'Request to book', 'اطلب الحجز');
    btn.addEventListener('click', function () {
      var target = go.closest('.card') || go;
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    bar.appendChild(left); bar.appendChild(btn);
    var nav = document.querySelector('nav');
    bar.style.bottom = (nav ? nav.offsetHeight : 0) + 'px';
    document.body.appendChild(bar);
    document.body.classList.add('hasSticky');
    // show the bar only while the real booking card is off screen
    var card = go.closest('.card') || go;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (entries) {
        var visible = entries[0] && entries[0].isIntersecting;
        if (bar) { bar.classList.toggle('hide', !!visible); }
      }, { threshold: 0.2 });
      io.observe(card);
    } else { bar.classList.remove('hide'); }
  }

  var pending = false;
  function run() {
    pending = false;
    try {
      var app = document.getElementById('app');
      if (!app) { return; }
      enhanceCards(app);
      syncBar();
    } catch (e) { /* never break the app */ }
  }
  function schedule() { if (!pending) { pending = true; (window.requestAnimationFrame || setTimeout)(run); } }

  function start() {
    var app = document.getElementById('app');
    if (!app) { return setTimeout(start, 200); }
    new MutationObserver(schedule).observe(app, { childList: true, subtree: true });
    schedule();
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', start); } else { start(); }
})();
        

/* ---------- Pull down anywhere to refresh (Instagram style) ---------- */
(function () {
  'use strict';
  var st = document.createElement('style');
  st.id = 'ptrStyles';
  st.textContent = [
    '.ptr{position:fixed;top:0;left:50%;margin-left:-19px;width:38px;height:38px;border-radius:50%;background:var(--card);border:1px solid var(--border);color:var(--accent2);display:flex;align-items:center;justify-content:center;z-index:40;pointer-events:none;opacity:0;transform:translate3d(0,-60px,0);will-change:transform,opacity;box-shadow:0 4px 14px rgba(0,0,0,.35)}',
    '.ptr svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}',
    '.ptr.spin svg{animation:ptrspin .7s linear infinite}',
    '@keyframes ptrspin{to{transform:rotate(360deg)}}'
  ].join('');
  document.head.appendChild(st);

  var ind = null, sx = 0, sy = 0, dist = 0, pulling = false, armed = false, busy = false, raf = 0;
  var MAX = 90, TRIGGER = 64;

  function ensure() {
    if (ind) { return ind; }
    ind = document.createElement('div');
    ind.className = 'ptr';
    ind.setAttribute('aria-hidden', 'true');
    ind.innerHTML = '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.5-5.8M20 4v5h-5"/></svg>';
    document.body.appendChild(ind);
    return ind;
  }
  function atTop() { var el = document.scrollingElement || document.documentElement; return el.scrollTop <= 0; }
  function blocked(target) {
    if (busy || !window.state || !state.user) { return true; }
    if (state.view && state.view.name === 'chat') { return true; }
    if (target.closest && target.closest('.fsheet.open,#lb,input[type=range],textarea,.chartsvg,.slides,.lbstrip')) { return true; }
    return false;
  }
  function paint() {
    raf = 0;
    if (!ind) { return; }
    var y = Math.min(MAX, dist * 0.55);
    ind.style.opacity = String(Math.min(1, y / 40));
    ind.style.transform = 'translate3d(0,' + (y - 46 + 8) + 'px,0) rotate(' + (y * 4) + 'deg)';
  }
  function hide() {
    if (!ind) { return; }
    ind.style.transition = 'transform .25s ease, opacity .2s';
    ind.style.opacity = '0';
    ind.style.transform = 'translate3d(0,-60px,0)';
    ind.classList.remove('spin');
    setTimeout(function () { if (ind) { ind.style.transition = ''; } }, 260);
  }

  document.addEventListener('touchstart', function (e) {
    pulling = false; armed = false; dist = 0;
    if (e.touches.length !== 1 || blocked(e.target) || !atTop()) { return; }
    sx = e.touches[0].clientX; sy = e.touches[0].clientY;
    pulling = true;
  }, { passive: true });

  document.addEventListener('touchmove', function (e) {
    if (!pulling) { return; }
    var d = e.touches[0].clientY - sy;
    if (d <= 0 || !atTop()) { if (armed) { dist = 0; paint(); } pulling = d > 0 ? pulling : false; if (d <= 0) { armed = false; } return; }
    if (!armed) {
      if (Math.abs(e.touches[0].clientX - sx) > d) { pulling = false; return; }
      if (d < 8) { return; }
      armed = true; ensure(); ind.style.transition = 'none';
    }
    dist = d;
    if (!raf) { raf = requestAnimationFrame(paint); }
  }, { passive: true });

  function end() {
    if (!pulling || !armed) { pulling = false; return; }
    pulling = false; armed = false;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    if (dist * 0.55 >= TRIGGER) {
      busy = true;
      ind.style.transition = 'transform .2s ease';
      ind.style.opacity = '1';
      ind.style.transform = 'translate3d(0,' + (TRIGGER - 38) + 'px,0)';
      ind.classList.add('spin');
      try {
        state.cache = {};
        if (typeof window.resetExploreCache === 'function') { window.resetExploreCache(); }
        state.pendingAt = 0;
        renderView();
      } catch (e) { /* the page will still hide the spinner */ }
      setTimeout(function () { busy = false; hide(); }, 700);
    } else {
      hide();
    }
    dist = 0;
  }
  document.addEventListener('touchend', end, { passive: true });
  document.addEventListener('touchcancel', end, { passive: true });
})();

    


