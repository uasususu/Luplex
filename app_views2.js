'use strict';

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
      '.pfoff{position:absolute;top:5px;inset-inline-end:5px;background:rgba(28,26,23,.75);color:#fff;font-size:10px;font-weight:700;padding:2px 7px;border-radius:999px}'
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
    var vprice = 40000;
    try { vprice = Number(await rpc('verified_2m_price')) || 40000; } catch (e) { vprice = 40000; }
    var walletBal = 0, tcOn = true;
    try { walletBal = Number(await rpc('get_wallet')) || 0; } catch (e) { walletBal = 0; }
    try { tcOn = (await rpc('test_credits_enabled')) !== false; } catch (e) { tcOn = true; }
    var isVer = !!(pr.verified_until && new Date(pr.verified_until) > new Date());
    var listings = (mine.data || []);
    var availN = listings.filter(function (l) { return l.status === 'AVAILABLE'; }).length;
    var nm = String(pr.full_name || '');
    var initial = (Array.from(nm.trim())[0] || '?').toUpperCase();
    var um = (state.user && state.user.user_metadata) || {};
    var avatar = um.avatar_url || um.picture || pr.avatar_url || '';

    var gridHtml = listings.length ? '<div class="pfgrid">' + listings.map(function (l) {
      var img = pfImg(l);
      return '<div class="pfcell" data-ml="' + esc(l.id) + '" role="button" aria-label="' + esc(l.title) + '">' +
        (img ? '<img loading="lazy" alt="" src="' + esc(img) + '">' : esc(String(l.title || '?').charAt(0).toUpperCase())) +
        '<span class="pfprice">' + esc(money(l.price_cents)) + '</span>' +
        (l.status === 'AVAILABLE' ? '' : '<span class="pfoff">' + esc(tf('p.rented', 'Rented', 'مؤجر')) + '</span>') + '</div>';
    }).join('') + '</div>' : '<div class="empty-col"><h3>' + esc(tf('p.noListings', 'No listings yet', 'لا توجد إعلانات بعد')) + '</h3>' +
      '<p class="muted">' + esc(t('p.none')) + '</p>' +
      '<button class="btn small" data-go="create">' + esc(tf('top.add', 'List a place', 'إضافة إعلان')) + '</button></div>';

    var blockedHtml = (blocked && blocked.length) ? blocked.map(function (u) {
      return '<div class="card spread"><span>' + esc(u.full_name) + '</span><button class="btn small ghost" data-ub="' + esc(u.user_id) + '">' + esc(t('p.unblock')) + '</button></div>';
    }).join('') : '<p class="muted">' + esc(t('p.none')) + '</p>';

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
      '<div class="pfname"><span>' + esc(nm) + '</span>' + (isVer ? verifiedBadge() : '') + '</div>' +
      (isVer ? '<p class="good pfsub">' + esc(fmtDate(pr.verified_until)) + '</p>' : '') +
      (strikes ? '<p class="bad pfsub">' + esc(t('p.strikes', { n: strikes })) + '</p>' : '') +
      '<div class="card pfwallet"><div><div class="muted">' + esc(t('w.balance')) + '</div><b>' + esc(money(walletBal)) + '</b><div class="pfbeta">' + esc(t('w.beta')) + '</div></div>' +
      (tcOn ? '<button class="btn small" id="addf">' + esc(t('w.add')) + '</button>' : '') + '</div>' +
      '<button class="btn ghost" id="buyver" style="width:100%">' + esc(t('l.verified')) + ' · ' + esc(money(vprice)) + ' / 2 ' + esc(t('tab.MONTH')) + '</button>' +
      '<div class="pftabs">' +
      '<button class="pftab' + (pfTab === 'grid' ? ' on' : '') + '" data-pftab="grid">' + gridIcon + '<span>' + esc(tf('p.listings', 'Listings', 'الإعلانات')) + '</span></button>' +
      '<button class="pftab' + (pfTab === 'set' ? ' on' : '') + '" data-pftab="set">' + setIcon + '<span>' + esc(tf('p.settings', 'Settings', 'الإعدادات')) + '</span></button>' +
      '</div>' +
      '<div class="pfpane' + (pfTab === 'grid' ? ' on' : '') + '" data-pfpane="grid">' + gridHtml + '</div>' +
      '<div class="pfpane' + (pfTab === 'set' ? ' on' : '') + '" data-pfpane="set">' +
      '<div class="card spread"><span>' + esc(t('p.language')) + '</span><button class="btn small ghost" id="lang">' + (lang === 'ar' ? 'English' : 'العربية') + '</button></div>' +
      '<div class="card spread"><span>' + esc(t('p.theme')) + '</span>' + themeButtonHtml('themeBtn') + '</div>' +
      legalLinksHtml() +
      '<h2>' + esc(t('p.blocked')) + '</h2>' + blockedHtml +
      '<div class="sp"></div>' + (state.isAdmin ? '<button class="btn warn" id="adm" style="width:100%">' + esc(t('p.admin')) + '</button><div class="sp"></div>' : '') +
      '<button class="btn danger" id="del" style="width:100%">' + esc(t('p.delete')) + '</button><div class="sp"></div>' +
      '<button class="btn ghost" id="out" style="width:100%">' + esc(t('p.logout')) + '</button></div>');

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
        var oldPath = avatarPathFromUrl((state.user.user_metadata || {}).avatar_url);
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
        toast(tf('p.photoDone', 'Profile photo updated', 'تم تحديث الصورة'));
        viewProfile();
      } catch (error) {
        toast(errMsg(error));
      }
    });
    $('#lang').addEventListener('click', function () { setLang(lang === 'ar' ? 'en' : 'ar'); viewProfile(); });
    $('#themeBtn').addEventListener('click', function () { toggleTheme(); viewProfile(); });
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
    $('#del').addEventListener('click', async function () {
      if (!window.confirm(t('p.deleteAsk'))) { return; }
      var ok = await guard(function () { return rpc('request_account_deletion', { p_reason: null }); });
      if (ok) { toast(t('p.deleted')); }
    });
    $('#out').addEventListener('click', async function () {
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
      app.innerHTML = '<div class="card"><p>' + esc(t('off.msg')) + '</p></div>';
      return;
    }
    state.sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
    var s = await state.sb.auth.getSession();
    if (s.data && s.data.session) { await afterLogin(); } else { viewAuth('login'); }
  }

  boot();
// END OF FILE app_views2.js
                                                                     
