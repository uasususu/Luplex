'use strict';

if (typeof window.icon !== 'function') { window.icon = function () { return ''; }; }
if (typeof window.decorate !== 'function') { window.decorate = function () {}; }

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
    return '<nav>' + items.map(function (it) {
      return '<button data-nav="' + it[0] + '" class="' + (active === it[0] ? 'on' : '') + '">' + (it[2] === 'inbox' ? INBOX_SVG : icon(it[2])) + '<span>' + esc(t(it[1])) + '</span>' +
        (it[0] === 'requests' && state.pendingReq > 0 ? '<i class="navbadge">' + state.pendingReq + '</i>' : '') + '</button>';
    }).join('') + '</nav>';
  }

  function page(active, title, body, showBack) {
    app.innerHTML =
      '<div class="top"><div class="row">' +
      (showBack ? '<button class="btn small ghost" id="backBtn">←</button>' : '') +
      '<h1>' + esc(title) + '</h1>' + (!showBack && state.user ? topActionsHtml() : '') + '</div></div>' +
      ((!showBack && state.user && (active === 'bookings' || active === 'requests' || active === 'profile')) ? globalSearchHtml() : '') +
      body + (state.user ? navHtml(active) : '');
    bindGlobalSearch();
    $$('[data-nav]').forEach(function (b) {
      b.addEventListener('click', function () { go(b.getAttribute('data-nav')); });
    });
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
        var MAX = 300 * 1024, TARGET = 280 * 1024, side = 1200;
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
          if (name.length < 2 || name.length > 60 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^\+?[0-9]{7,15}$/.test(phone) || pass.length < 6) {
            toast(t('auth.invalid')); btn.disabled = false; return;
          }
          var free = await rpc('check_phone_available', { p_phone: phone });
          if (!free) { toast(t('auth.phoneTaken')); btn.disabled = false; return; }
          var su = await state.sb.auth.signUp({ email: email, password: pass, options: { data: { full_name: name, phone: phone } } });
                    if (su.error) { toast(su.error.message); btn.disabled = false; return; }
          if (!su.data.session) { toast(t('auth.checkEmail')); viewAuth('login'); return; }
        } else {
          var li = await state.sb.auth.signInWithPassword({ email: email, password: pass });
          if (li.error) { toast(li.error.message); btn.disabled = false; return; }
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
    try { state.isAdmin = (await rpc('is_admin')) === true; } catch (e) { state.isAdmin = false; }
    try { state.sb.functions.invoke('purge-photos').catch(function () { return null; }); } catch (e) { /* optional cleanup */ }
    go('explore', {}, true);
  }

  /* ---------- Explore ---------- */
  async function fetchListings(f) {
    var attempts = [
      { p_city: f.city || null, p_period: f.period || null, p_min_cents: f.min, p_max_cents: f.max, p_search: f.search || null, p_only_liked: f.liked === true },
      { p_city: f.city || f.search || null, p_period: f.period || null, p_min_cents: f.min, p_max_cents: f.max },
      { p_city: f.city || f.search || null }
    ];
    var res = null;
    for (var i = 0; i < attempts.length; i++) {
      res = await state.sb.rpc('list_listings', attempts[i]);
      var missing = res.error && (res.error.code === 'PGRST202' || /Could not find the function/i.test(res.error.message || ''));
      if (!missing) { break; }
    }
    if (res.error) { throw res.error; }
    var rows = res.data || [];
    rows.forEach(function (r) { state.cache[r.id] = r; });
    return rows;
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
      '.fpanel{overscroll-behavior:contain;position:absolute;left:0;right:0;bottom:0;max-height:82vh;overflow-y:auto;box-sizing:border-box;background:var(--card);border-top:1px solid var(--border);border-radius:28px 28px 0 0;padding:12px 20px calc(20px + env(safe-area-inset-bottom));transform:translateY(105%);transition:transform .35s cubic-bezier(.2,.9,.2,1);box-shadow:0 -12px 40px rgba(0,0,0,.4)}',
      '.fsheet.open .fpanel{transform:translateY(0)}',
      '.fgrab,.fhead{touch-action:none}',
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
               '<div id="list">' + spinnerHtml() + '</div>' +
      '<div class="fsheet' + (FILTER_OPEN ? ' open' : '') + '" id="fsheet"><div class="fscrim" id="fscrim"></div><div class="fpanel"><div class="fgrab"></div>' +
      '<div class="fhead"><b>' + esc(fAr ? 'تصفية' : 'Filters') + '</b><button class="flink" id="fclear" type="button">' + esc(fAr ? 'مسح' : 'Clear') + '</button></div>' +
      '<div class="flabel">' + esc(fAr ? 'المدينة' : 'City') + '</div><div class="chips" id="chips"></div>' +
      '<div class="flabel">' + esc(fAr ? 'مدة الإيجار' : 'Rent period') + '</div><div class="chips" id="periods"></div><div id="range"></div>' +
      '<button class="btn fdone" id="fdone" type="button">' + esc(fAr ? 'عرض النتائج' : 'Show results') + '</button></div></div>' +
      '');

    function setSheet(open) {
      FILTER_OPEN = open;
      var sh = $('#fsheet');
      if (sh) { sh.classList.toggle('open', open); }
    }
    $('#fbtn').addEventListener('click', function () { setSheet(true); });
    (function () {
      var panel = $('#fsheet .fpanel'), startY = null, dy = 0;
      if (!panel) { return; }
      [$('#fsheet .fgrab'), $('#fsheet .fhead')].forEach(function (h) {
        if (!h) { return; }
        h.addEventListener('touchstart', function (e) { startY = e.touches[0].clientY; dy = 0; panel.style.transition = 'none'; }, { passive: true });
        h.addEventListener('touchmove', function (e) {
          if (startY === null) { return; }
          dy = Math.max(0, e.touches[0].clientY - startY);
          panel.style.transform = 'translateY(' + dy + 'px)';
          e.preventDefault();
        }, { passive: false });
        var end = function () {
          if (startY === null) { return; }
          startY = null; panel.style.transition = ''; panel.style.transform = '';
          if (dy > 90) { setSheet(false); }
        };
        h.addEventListener('touchend', end);
        h.addEventListener('touchcancel', end);
      });
    })();
    $('#fscrim').addEventListener('click', function () { setSheet(false); });
    $('#fdone').addEventListener('click', function () { setSheet(false); });
    $('#fclear').addEventListener('click', function () {
      state.filters = { city: '', period: '', min: null, max: null, search: f.search, liked: false };
      viewExplore();
    });

    function runSearch() { f.search = $('#q').value.trim(); viewExplore(); }
    $('#qgo').addEventListener('click', runSearch);
    $('#q').addEventListener('keydown', function (e) { if (e.key === 'Enter') { runSearch(); } });

    var periods = [['', t('explore.all')], ['NIGHT', t('tab.NIGHT')], ['MONTH', t('tab.MONTH')], ['YEAR', t('tab.YEAR')]];
    $('#periods').innerHTML = periods.map(function (p) {
      return '<button class="chip ' + (f.period === p[0] ? 'on' : '') + '" data-p="' + p[0] + '">' + esc(p[1]) + '</button>';
    }).join('');
    $$('[data-p]').forEach(function (b) {
      b.addEventListener('click', function () { f.period = b.getAttribute('data-p'); f.min = null; f.max = null; viewExplore(); });
    });

    $('#periods').insertAdjacentHTML('beforeend', '<button class="chip ' + (f.liked ? 'on' : '') + '" id="savedChip">' + icon('heart') + esc(t('explore.saved')) + '</button>');
    $('#savedChip').addEventListener('click', function () { f.liked = !f.liked; viewExplore(); });

    guard(async function () {
      try {
        var cities = await rpc('list_cities');
        $('#chips').innerHTML = '<button class="chip ' + (f.city === '' ? 'on' : '') + '" data-c="">' + esc(t('explore.all')) + '</button>' +
          (cities || []).map(function (c) {
            return '<button class="chip ' + (f.city.toLowerCase() === c.city.toLowerCase() ? 'on' : '') + '" data-c="' + esc(c.city) + '">' + esc(cityLabel(c.city)) + ' (' + c.listing_count + ')</button>';
          }).join('');
        $$('[data-c]').forEach(function (b) {
          b.addEventListener('click', function () { f.city = b.getAttribute('data-c'); viewExplore(); });
        });
      } catch (e) { $('#chips').innerHTML = ''; }

      try {
        var pr = await rpc('price_range', { p_period: f.period || null });
        var r = pr && pr[0];
        if (r && r.min_cents !== null && r.max_cents !== null && r.max_cents > r.min_cents) {
          var lo = Math.floor(r.min_cents / 100), hi = Math.ceil(r.max_cents / 100);
          var curMin = f.min === null ? lo : Math.max(lo, Math.floor(f.min / 100));
          var curMax = f.max === null ? hi : Math.min(hi, Math.ceil(f.max / 100));
          var step = Math.max(1, Math.round((hi - lo) / 100));
          $('#range').innerHTML = '<div class="card"><div class="spread"><b>' + esc(t('explore.price')) + '</b><span class="muted" id="rl"></span></div>' +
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
            loadList();
          };
          $('#rmin').addEventListener('change', apply);
          $('#rmax').addEventListener('change', apply);
        }
      } catch (e) { $('#range').innerHTML = ''; }

      await loadList();
    });

    async function loadList() {
      await guard(async function () {
        var rows = await fetchListings(f);
        var el = $('#list');
        if (!el) { return; }
        el.className = '';
        var filtered = !!(f.search || f.city || f.period || f.min != null || f.max != null || f.liked);
        el.innerHTML = rows.length ? rows.map(cardHtml).join('') : emptyHtml(filtered);
        var fd = $('#fdone');
        if (fd) { fd.textContent = rows.length === 1 ? (fAr ? 'عرض إعلان واحد' : 'Show 1 place') : (fAr ? 'عرض ' + rows.length + ' إعلانات' : 'Show ' + rows.length + ' places'); }
        var cf = $('#clearf');
        if (cf) { cf.addEventListener('click', function () { state.filters = { city: '', period: '', min: null, max: null, search: '', liked: false }; viewExplore(); }); }
        bindHearts(el);
        bindSlides(el);
        $$('.listing', el).forEach(function (c) {
          c.addEventListener('click', function () { go('listing', { id: c.getAttribute('data-id') }); });
        });
      });
    }
  }
// END OF FILE app_core.js


      
