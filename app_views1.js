'use strict';

  /* ---------- Chart + compact row helpers (frontend only) ---------- */
  function tf(key, en, ar) {
    var s = t(key);
    return s === key ? (lang === 'ar' ? ar : en) : s;
  }

  var chartRanges = [['1D', 864e5], ['7D', 7 * 864e5], ['1M', 30 * 864e5], ['ALL', 0]];
  function rangeMs(k) {
    for (var i = 0; i < chartRanges.length; i++) { if (chartRanges[i][0] === k) { return chartRanges[i][1]; } }
    return 0;
  }

  function ensureChartStyles() {
    if (document.getElementById('chartStyles')) { return; }
    var st = document.createElement('style');
    st.id = 'chartStyles';
    st.textContent = [
      '.chartcard{margin-bottom:12px}',
      '.chead{display:flex;justify-content:space-between;align-items:flex-start;gap:8px}',
      '.cval{font-size:26px;font-weight:700;line-height:1.2}',
      '.csub{font-size:11px}',
      '.cbadge{font-size:12px;font-weight:700;padding:3px 9px;border-radius:999px;white-space:nowrap}',
      '.cbadge.up{background:rgba(34,197,94,.16);color:#16a34a}',
      '.cbadge.down{background:rgba(239,68,68,.16);color:#dc2626}',
      '.cpills{display:flex;gap:6px;margin:10px 0 4px}',
      '.cpill{border:1px solid rgba(128,128,128,.35);background:transparent;color:inherit;border-radius:999px;padding:4px 12px;font-size:12px;cursor:pointer}',
      '.cpill.on{background:#22c55e;border-color:#22c55e;color:#fff}',
      '.chartsvg{width:100%;height:auto;display:block;touch-action:pan-y;user-select:none;-webkit-user-select:none}',
      '.card.lrow{display:flex;align-items:center;gap:10px;padding:8px 10px;margin:6px 0;width:100%;box-sizing:border-box}',
      '.lrow .li{flex:0 0 26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;background:rgba(128,128,128,.15)}',
      '.lrow .li.good{background:rgba(34,197,94,.16)}',
      '.lrow .li.bad{background:rgba(239,68,68,.16)}',
      '.lrow .lm{flex:1;min-width:0;display:flex;align-items:baseline;gap:6px;white-space:nowrap;overflow:hidden}',
      '.lrow .lt{overflow:hidden;text-overflow:ellipsis;font-size:14px}',
      '.lrow .ld{flex:0 0 auto;font-size:11px;opacity:.65}',
      '.lrow .lr{flex:0 0 auto;font-size:13px;font-weight:600}',
      '.lrow .badge{flex:0 0 auto;font-size:10px;padding:2px 7px;white-space:nowrap}',
      '.lth{flex:0 0 34px;width:34px;height:34px;border-radius:8px;object-fit:cover;background:rgba(128,128,128,.2);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14px}',
      '.wm{font-size:11px;opacity:.55;text-align:center;font-style:italic;margin:8px 0 0}',
      '.card.expired,.bk.exp .bkmore{border-color:#dc2626 !important}',
      '.badge.exp{border-color:#dc2626 !important;color:#dc2626 !important}',
      '.lth.xx{background:rgba(239,68,68,.15);color:#dc2626;font-size:18px}',
      '.bkmore.expired{position:relative;overflow:hidden}',
      '.wmx{position:absolute;top:0;right:0;bottom:0;left:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:0 16px;font-size:20px;font-weight:700;color:#dc2626;opacity:.2;transform:rotate(-8deg);pointer-events:none}',
      '.bk .bkmore{display:none;margin:-2px 0 8px}',
      '.bk.open .bkmore{display:block}'
    ].join('');
    document.head.appendChild(st);
  }

  function parseTs(v) {
    if (v === null || v === undefined || v === '') { return NaN; }
    if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) {
      var p = v.split('-');
      return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2])).getTime();
    }
    return new Date(v).getTime();
  }

  function shortDate(v) {
    var d = new Date(typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? parseTs(v) : v);
    return d.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short' });
  }

  function shortDT(v) {
    return new Date(v).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  }

  function shortNum(x) {
    var a = Math.abs(x);
    if (a >= 1e6) { return (x / 1e6).toFixed(1) + 'M'; }
    if (a >= 1e3) { return (x / 1e3).toFixed(1) + 'k'; }
    return String(Math.round(x));
  }

  /* Wallet: rebuild balance history backwards from the current balance. */
  function walletView(bal, rows) {
    var cur = Number(bal) || 0;
    var txs = (rows || []).map(function (r) {
      return { t: parseTs(r.created_at), a: Number(r.amount_cents) || 0 };
    }).filter(function (x) { return !isNaN(x.t); });
    txs.sort(function (a, b) { return b.t - a.t; });
    var after = cur, pts = [];
    txs.forEach(function (x) { pts.push({ t: x.t, v: after }); after -= x.a; });
    pts.reverse();
    if (pts.length) { pts.unshift({ t: pts[0].t - 1, v: after }); }
    var anchor = Math.max(Date.now(), pts.length ? pts[pts.length - 1].t : 0);
    if (!pts.length || anchor > pts[pts.length - 1].t) { pts.push({ t: anchor, v: cur }); }
    return function (range) {
      var len = rangeMs(range);
      var start = len ? anchor - len : pts[0].t;
      var startV = pts[0].v;
      pts.forEach(function (p) { if (p.t <= start) { startV = p.v; } });
      var view = [{ t: start, v: startV }].concat(pts.filter(function (p) { return p.t > start; }));
      var delta = cur - startV, sign = delta >= 0 ? '+' : '-';
      var badge = startV !== 0 ? sign + Math.abs(delta / startV * 100).toFixed(2) + '%' : (delta ? sign + money(Math.abs(delta)) : '0.00%');
      return { points: view, value: cur, delta: delta, badge: badge };
    };
  }

  /* Bookings: count bookings per day (per hour on 1D). */
  function bookingsView(rows) {
    var ts = [];
    (rows || []).forEach(function (b) {
      var x = parseTs(b.created_at || b.starts_on);
      if (!isNaN(x)) { ts.push(x); }
    });
    var anchor = Math.max(Date.now(), ts.length ? Math.max.apply(null, ts) : 0);
    var minT = ts.length ? Math.min.apply(null, ts) : anchor;
    return function (range) {
      var len = rangeMs(range);
      var start = len ? anchor - len : minT;
      var step = range === '1D' ? 36e5 : 864e5;
      var s0 = new Date(start);
      if (range === '1D') { s0.setMinutes(0, 0, 0); } else { s0.setHours(0, 0, 0, 0); }
      var base = s0.getTime();
      if ((anchor - base) / step > 400) { step *= 7; }
      var n = Math.floor((anchor - base) / step) + 1;
      var counts = [], i;
      for (i = 0; i < n; i++) { counts.push(0); }
      var total = 0, prev = 0;
      ts.forEach(function (x) {
        if (x >= start && x <= anchor) {
          total++;
          var k = Math.floor((x - base) / step);
          if (k >= 0 && k < n) { counts[k]++; }
        } else if (len && x >= start - len && x < start) { prev++; }
      });
      var pts = counts.map(function (c, j) { return { t: base + j * step, v: c }; });
      var delta = len ? total - prev : 0;
      var badge = '';
      if (len) {
        badge = prev ? (delta >= 0 ? '+' : '-') + Math.abs(delta / prev * 100).toFixed(1) + '%' : (total ? '+' + total : '0');
      }
      return { points: pts, value: total, delta: delta, badge: badge };
    };
  }

  /* Stock-style chart: pills on top, line + filled area, grid, touch/hover readout. */
  function mountChart(id, title, getView, fmt, axisFmt, zeroBase) {
    ensureChartStyles();
    var box = document.getElementById(id);
    if (!box) { return; }
    var range = '1M';
    var W = 320, H = 150, PL = 6, PR = 44, PT = 10, PB = 20;
    var gid = 'cg_' + id;
    function lab(ts) { return range === '1D' ? shortDT(ts) : fmtDate(ts); }

    function draw() {
      var v = getView(range);
      var pts = v.points.slice();
      if (pts.length === 1) { pts.unshift({ t: pts[0].t - 864e5, v: pts[0].v }); }
      var t0 = pts[0].t, tN = pts[pts.length - 1].t, t1 = tN === t0 ? t0 + 1 : tN;
      var lo = Infinity, hi = -Infinity;
      pts.forEach(function (p) { if (p.v < lo) { lo = p.v; } if (p.v > hi) { hi = p.v; } });
      if (zeroBase) { lo = 0; hi = Math.ceil(Math.max(hi, 1) * 1.1); }
      else { var pad = (hi - lo) * 0.08 || Math.abs(hi) * 0.05 || 1; lo -= pad; hi += pad; }
      var X = function (ts) { return PL + (ts - t0) / (t1 - t0) * (W - PL - PR); };
      var Y = function (val) { return PT + (hi - val) / (hi - lo) * (H - PT - PB); };
      var base = H - PB, grid = '', i;
      for (i = 0; i <= 4; i++) {
        var gy = PT + i / 4 * (H - PT - PB), gx = PL + i / 4 * (W - PL - PR);
        grid += '<line x1="' + PL + '" x2="' + (W - PR) + '" y1="' + gy.toFixed(1) + '" y2="' + gy.toFixed(1) + '" stroke="currentColor" stroke-opacity=".12"/>' +
          '<line x1="' + gx.toFixed(1) + '" x2="' + gx.toFixed(1) + '" y1="' + PT + '" y2="' + base + '" stroke="currentColor" stroke-opacity=".08"/>' +
          '<text x="' + (W - PR + 4) + '" y="' + (gy + 3).toFixed(1) + '" font-size="9" fill="currentColor" fill-opacity=".6">' + esc(axisFmt(hi - i / 4 * (hi - lo))) + '</text>';
      }
      var line = pts.map(function (p, j) { return (j ? 'L' : 'M') + X(p.t).toFixed(1) + ' ' + Y(p.v).toFixed(1); }).join(' ');
      var area = line + ' L' + X(tN).toFixed(1) + ' ' + base + ' L' + X(t0).toFixed(1) + ' ' + base + ' Z';
      var last = pts[pts.length - 1];
      var subDefault = lab(t0) + ' – ' + lab(tN);
      var svg = '<svg class="chartsvg" viewBox="0 0 ' + W + ' ' + H + '" role="img">' +
        '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22c55e" stop-opacity=".35"/><stop offset="1" stop-color="#22c55e" stop-opacity="0"/></linearGradient></defs>' + grid +
        '<path d="' + area + '" fill="url(#' + gid + ')"/>' +
        '<path d="' + line + '" fill="none" stroke="#22c55e" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>' +
        '<text x="' + PL + '" y="' + (H - 5) + '" font-size="9" fill="currentColor" fill-opacity=".6">' + esc(lab(t0)) + '</text>' +
        '<text x="' + (W - PR) + '" y="' + (H - 5) + '" font-size="9" text-anchor="end" fill="currentColor" fill-opacity=".6">' + esc(lab(tN)) + '</text>' +
        '<line class="cx" y1="' + PT + '" y2="' + base + '" stroke="currentColor" stroke-opacity=".4" stroke-dasharray="3 3" style="display:none"/>' +
        '<circle class="cd" r="4" fill="#22c55e" stroke="#ffffff" stroke-width="1.5" style="display:none"/>' +
        '<circle cx="' + X(last.t).toFixed(1) + '" cy="' + Y(last.v).toFixed(1) + '" r="3.5" fill="#22c55e"/></svg>';
      var pills = chartRanges.map(function (r) {
        return '<button class="cpill' + (r[0] === range ? ' on' : '') + '" data-r="' + r[0] + '">' + esc(r[0] === 'ALL' ? t('explore.all') : r[0]) + '</button>';
      }).join('');
      var badge = v.badge ? '<span class="cbadge ' + (v.delta >= 0 ? 'up' : 'down') + '">' + esc(v.badge) + '</span>' : '';
      box.innerHTML =
        '<div class="chead"><div><div class="muted">' + esc(title) + '</div><div class="cval" id="' + id + '_v">' + esc(fmt(v.value)) + '</div>' +
        '<div class="muted csub" id="' + id + '_s">' + esc(subDefault) + '</div></div>' + badge + '</div>' +
        '<div class="cpills" dir="ltr">' + pills + '</div><div dir="ltr">' + svg + '</div>';

      $$('[data-r]', box).forEach(function (b) {
        b.addEventListener('click', function () { range = b.getAttribute('data-r'); draw(); });
      });
      var el = box.querySelector('svg'), cx = el.querySelector('.cx'), cd = el.querySelector('.cd');
      var valEl = document.getElementById(id + '_v'), subEl = document.getElementById(id + '_s');
      function show(e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width * W, best = 0, bd = Infinity;
        pts.forEach(function (p, j) { var d = Math.abs(X(p.t) - px); if (d < bd) { bd = d; best = j; } });
        var p = pts[best];
        cx.setAttribute('x1', X(p.t)); cx.setAttribute('x2', X(p.t)); cx.style.display = '';
        cd.setAttribute('cx', X(p.t)); cd.setAttribute('cy', Y(p.v)); cd.style.display = '';
        valEl.textContent = fmt(p.v);
        subEl.textContent = lab(p.t);
      }
      function reset() {
        cx.style.display = 'none'; cd.style.display = 'none';
        valEl.textContent = fmt(v.value);
        subEl.textContent = subDefault;
      }
      el.addEventListener('pointerdown', show);
      el.addEventListener('pointermove', show);
      el.addEventListener('pointerup', reset);
      el.addEventListener('pointerleave', reset);
      el.addEventListener('pointercancel', reset);
    }
    draw();
  }

  function listingThumb(id, title) {
    var l = state.cache[id], img = null;
    if (l && l.images) {
      var im = l.images;
      if (typeof im === 'string') { try { im = JSON.parse(im); } catch (e) { im = [im]; } }
      if (Array.isArray(im) && im.length) { img = typeof im[0] === 'string' ? im[0] : ((im[0] && (im[0].url || im[0].src)) || null); }
    }
    return img ? '<img class="lth" loading="lazy" alt="" src="' + esc(img) + '">' : '<span class="lth">' + esc(String(title || '?').charAt(0).toUpperCase()) + '</span>';
  }

  function historyRowHtml(r) {
    var credit = (Number(r.amount_cents) || 0) >= 0;
    return '<div class="card lrow"><span class="li ' + (credit ? 'good' : 'bad') + '">' + (credit ? '↓' : '↑') + '</span>' +
      '<div class="lm"><span class="lt">' + esc(t('kind.' + r.kind)) + '</span><span class="ld">' + esc(shortDT(r.created_at)) + '</span></div>' +
      '<b class="lr ' + (credit ? 'good' : 'bad') + '">' + esc(money(r.amount_cents)) + '</b></div>';
  }


  /* ---------- Listing detail ---------- */
  async function viewListing(p) {
    page('explore', '', spinnerHtml(), true);
    var l = state.cache[p.id];
    if (!l) {
      var rows = await guard(function () { return fetchListings({ city: '', period: '', min: null, max: null }); });
      l = (rows || []).filter(function (x) { return x.id === p.id; })[0];
    }
    if (!l) { page('explore', t('err.LISTING_NOT_FOUND'), '', true); return; }
    var mine = l.host_id === state.user.id;
    var contact = [];
    var reviews = [];
    try { contact = await rpc('host_contact', { p_listing_id: l.id }); } catch (e) { contact = []; }
    try { reviews = await rpc('list_reviews', { p_listing_id: l.id }); } catch (e) { reviews = []; }
    var fprice = null;
    if (mine) { try { fprice = await rpc('featured_week_price'); } catch (e) { fprice = null; } }
    var contactHtml = contact && contact.length
      ? '<div class="card"><b>' + esc(t('l.contact')) + '</b><p>' + esc(contact[0].full_name) + '</p><p>' + esc(contact[0].email) + '</p><p dir="ltr">' + esc(contact[0].phone) + '</p></div>'
      : '<div class="card muted"><b>' + esc(t('l.contact')) + '</b><br>' + esc(t('l.contactHidden')) + '</div>';
    var revHtml = reviews && reviews.length ? reviews.map(function (r) {
      return '<div class="card"><div class="spread"><b>' + esc(r.author_name) + '</b><span>' + '★'.repeat(r.rating) + '</span></div><p class="pre">' + esc(r.body) + '</p>' +
        (r.status === 'PENDING_HOLD' ? '<p class="muted">' + esc(t('r.pending')) + '</p>' : '') +
        (!r.is_mine ? '<button class="btn small ghost" data-rr="' + esc(r.id) + '">' + esc(t('l.report')) + '</button>' : '') + '</div>';
    }).join('') : '<p class="muted">' + esc(t('l.noReviews')) + '</p>';

    var bookHtml = '';
    if (mine) {
      bookHtml = '<div class="card muted">' + esc(t('l.own')) + '</div>' + featureHtml(l, fprice) +
        (l.status === 'RENTED' ? '<button class="btn warn" id="relist">' + esc(t('l.relist')) + '</button>' : '') +
        '<div class="sp"></div><button class="btn danger" id="dellist">' + esc(t('l.delete')) + '</button>';
    } else if (l.status === 'AVAILABLE') {
      var maxUnits = { NIGHT: 365, MONTH: 36, YEAR: 10 }[l.period];
      bookHtml = '<div class="card"><h3>' + esc(t('l.book')) + '</h3>' +
        '<label>' + esc(t('l.start')) + '</label><input type="date" id="bstart" min="' + cairoToday() + '" value="' + cairoToday() + '">' +
        '<label>' + esc(t('l.units')) + ' (' + esc(t('per.' + l.period)) + ', 1-' + maxUnits + ')</label><input type="number" id="bunits" min="1" max="' + maxUnits + '" value="1">' +
        '<div id="quote" class="muted" style="margin-top:10px"></div>' +
        '<p class="muted" style="margin-top:8px">' + esc(t('l.escrowNote')) + '</p>' +
        '<div class="sp"></div><button class="btn" id="bgo" style="width:100%" disabled>' + esc(t('l.confirmBook')) + '</button></div>';
    } else {
      bookHtml = '<div class="card muted">' + esc(t('l.rented')) + '</div>';
    }

    var detailHeart = (typeof l.liked === 'boolean') ? '<button class="heart ' + (l.liked ? 'on' : '') + '" data-like="' + esc(l.id) + '">' + icon('heart') + '</button>' : '';
    page('explore', l.title,
      '<div class="imgwrap tall">' + slidesHtml(l.images, true) + detailHeart + '</div>' +
      '<div class="spread" style="margin-top:10px"><span class="price">' + esc(money(l.price_cents)) + ' / ' + esc(t('per.' + l.period)) + '</span><span class="muted">' + esc(cityLabel(l.city)) + '</span></div>' +
      '<p class="muted">' + esc(t('l.host')) + ': ' + esc(l.host_name) + (l.host_verified ? verifiedBadge() : '') + '</p>' +
      (postedDate(l.created_at) ? '<p class="muted dt">' + icon('calendar') + esc(t('l.posted', { d: postedDate(l.created_at) })) + '</p>' : '') +
      '<p class="pre" style="margin:12px 0">' + esc(l.description) + '</p>' + contactHtml + bookHtml +
      (!mine ? '<div class="row" style="margin-top:8px"><button class="btn small ghost" id="rep">' + esc(t('l.report')) + '</button><button class="btn small danger" id="blk">' + esc(t('l.block')) + '</button></div>' : '') +
      '<h2>' + esc(t('l.reviews')) + '</h2>' + revHtml, true);
    $$('[data-rr]').forEach(function (b) {
      b.addEventListener('click', function () { doReport('REVIEW', b.getAttribute('data-rr')); });
    });
    var rep = $('#rep');
    if (rep) { rep.addEventListener('click', function () { doReport('LISTING', l.id); }); }
    var blk = $('#blk');
    if (blk) {
      blk.addEventListener('click', async function () {
        if (!window.confirm(t('l.blockAsk'))) { return; }
        var ok = await guard(function () { return rpcVoid('block_user', { p_user_id: l.host_id }); });
        if (ok !== null) { history.back(); }
      });
    }
    bindHearts(app);
    bindSlides(app);
    bindFeature(l, p, fprice);
    var dl = $('#dellist');
    if (dl) {
      dl.addEventListener('click', async function () {
        if (!window.confirm(t('l.deleteAsk'))) { return; }
        var ok = await guard(function () { return rpcVoid('delete_my_listing', { p_listing_id: l.id }); });
        if (ok) { toast(t('l.deleted')); state.cache = {}; history.back(); }
      });
    }
    var rel = $('#relist');
    if (rel) {
      rel.addEventListener('click', async function () {
        var ok = await guard(function () { return rpcVoid('relist_listing', { p_listing_id: l.id }); });
        if (ok !== null) { toast(t('b.relisted')); delete state.cache[l.id]; viewListing(p); }
      });
    }

    var bgo = $('#bgo');
    if (bgo) {
      var lastQuote = null;
      var refreshQuote = async function () {
        bgo.disabled = true;
        var units = parseInt($('#bunits').value, 10);
        var start = $('#bstart').value;
        var q = await guard(function () { return rpc('quote_booking', { p_listing_id: l.id, p_units: units, p_starts_on: start }); });
        var box = $('#quote');
        if (!q || !q[0]) { box.textContent = ''; return; }
        lastQuote = q[0];
        box.innerHTML = '<div class="spread"><span>' + esc(t('l.total')) + '</span><b>' + esc(money(lastQuote.total_cents)) + '</b></div>' +
          '<div class="spread"><span>' + esc(t('l.fee')) + ' (' + lastQuote.fee_percent + '%)</span><span>' + esc(money(lastQuote.fee_cents)) + '</span></div>' +
          '<div class="spread"><span>' + esc(t('l.escrow')) + '</span><span>' + esc(money(lastQuote.escrow_cents)) + '</span></div>' +
          '<div class="spread"><span>' + esc(t('b.dates', { a: fmtDate(lastQuote.starts_on), b: fmtDate(lastQuote.ends_on) })) + '</span></div>' +
          '<div class="spread"><span>' + esc(t('l.wallet')) + '</span><span class="' + (lastQuote.can_afford ? 'good' : 'bad') + '">' + esc(money(lastQuote.wallet_cents)) + '</span></div>' +
          (lastQuote.can_afford ? '' : '<p class="bad">' + esc(t('l.cantAfford')) + '</p>');
        bgo.disabled = !lastQuote.can_afford;
      };
      $('#bunits').addEventListener('change', refreshQuote);
      $('#bstart').addEventListener('change', refreshQuote);
      refreshQuote();
      bgo.addEventListener('click', async function () {
        bgo.disabled = true;
        var id = await guard(function () {
          return rpc('book_listing', { p_listing_id: l.id, p_units: parseInt($('#bunits').value, 10), p_starts_on: $('#bstart').value });
        });
        if (id) { toast(t('l.booked')); delete state.cache[l.id]; go('bookings', {}, true); } else { bgo.disabled = false; refreshQuote(); }
      });
    }
  }

  async function doReport(type, id) {
    var reason = window.prompt(t('l.reasonPrompt'));
    if (reason === null) { return; }
    var ok = await guard(function () { return rpc('report_content', { p_target_type: type, p_target_id: id, p_reason: reason }); });
    if (ok) { toast(t('l.reported')); }
  }

  /* ---------- Create listing ---------- */
  function viewCreate() {
    ensureChartStyles();
    var cityOptions = CITIES.map(function (c) { return '<option value="' + esc(c[0]) + '">' + esc(lang === 'ar' ? c[1] : c[0]) + '</option>'; }).join('');
    page('explore', t('explore.list'),
      '<div class="card"><div id="feeinfo" class="muted" style="margin-bottom:6px"></div><label>' + esc(t('c.title')) + '</label><input id="ctitle" maxlength="80">' +
      '<label>' + esc(t('c.city')) + '</label><select id="ccity">' + cityOptions + '</select>' +
      '<label>' + esc(t('c.desc')) + ' — <span id="wc">0</span> ' + esc(t('c.words')) + '</label><textarea id="cdesc"></textarea>' +
      '<label>' + esc(t('c.period')) + '</label><select id="cper"><option value="NIGHT">' + esc(t('tab.NIGHT')) + '</option><option value="MONTH">' + esc(t('tab.MONTH')) + '</option><option value="YEAR">' + esc(t('tab.YEAR')) + '</option></select>' +
      '<label>' + esc(t('c.price')) + '</label><input id="cprice" type="number" min="1" step="0.01" inputmode="decimal">' +
      '<label>' + esc(t('c.photos')) + '</label><input id="cphotos" type="file" accept="image/*" multiple><div class="thumbs" id="thumbs"></div>' +
      '<div class="sp"></div><button class="btn" id="cpub" style="width:100%">' + esc(t('c.publish')) + '</button><p class="muted" id="cstat"></p>' +
      '<p class="wm">' + esc(tf('c.expiryNote', 'Listings expire 7 days after they are first rented. (Featured listings stay up for as long as they are featured.)', 'تنتهي صلاحية الإعلان بعد 7 أيام من أول إيجار له. (تبقى الإعلانات المميزة ما دامت مميزة.)')) + '</p></div>', true);

    var createFee = 0;
    rpc('my_listing_fee').then(function (cents) {
      createFee = Number(cents) || 0;
      var box = $('#feeinfo');
      if (box) { box.innerHTML = createFee > 0 ? '<b class="bad">' + esc(t('c.feePaid', { f: money(createFee) })) + '</b>' : '<b class="good">' + esc(t('c.feeFree')) + '</b>'; }
    }).catch(function () { return null; });

    $('#cdesc').addEventListener('input', function () {
      var n = countWords($('#cdesc').value);
      var el = $('#wc'); el.textContent = n; el.className = n > 399 ? 'bad' : '';
    });
    $('#cphotos').addEventListener('change', function () {
      var files = Array.prototype.slice.call($('#cphotos').files);
      if (files.length > 11) { toast(t('c.maxPhotos')); $('#cphotos').value = ''; $('#thumbs').innerHTML = ''; return; }
      $('#thumbs').innerHTML = files.map(function (f) { return '<img src="' + URL.createObjectURL(f) + '">'; }).join('');
    });
    $('#cpub').addEventListener('click', async function () {
      var btn = $('#cpub'), stat = $('#cstat');
      var title = $('#ctitle').value.trim(), desc = $('#cdesc').value.trim();
      var price = Math.round(parseFloat($('#cprice').value) * 100);
      var files = Array.prototype.slice.call($('#cphotos').files);
      if (title.length < 3 || desc === '' || !(price > 0)) { toast(t('c.fill')); return; }
      if (countWords(desc) > 399) { toast(t('err.DESCRIPTION_TOO_LONG')); return; }
      if (files.length < 1) { toast(t('c.noPhoto')); return; }
      if (files.length > 11) { toast(t('c.maxPhotos')); return; }
      if (createFee > 0 && !window.confirm(t('c.feeAsk', { f: money(createFee) }))) { return; }
      btn.disabled = true;
      try {
        var urls = [];
        for (var i = 0; i < files.length; i++) {
          stat.textContent = t('c.uploading', { n: i + 1, t: files.length });
          var blob = await compressImage(files[i]);
          if (!blob) { toast(t('c.badPhoto')); btn.disabled = false; stat.textContent = ''; return; }
          var path = state.user.id + '/' + Date.now() + '_' + i + '.jpg';
          var up = await state.sb.storage.from('listing-photos').upload(path, blob, { contentType: 'image/jpeg', upsert: false });
          if (up.error) {
            if (/size|large|maximum/i.test(up.error.message || '')) { up.error.message = 'PHOTO_TOO_LARGE'; }
            throw up.error;
          }
          urls.push(state.sb.storage.from('listing-photos').getPublicUrl(path).data.publicUrl);
        }
        stat.textContent = '';
        await rpc('create_listing', {
          p_title: title, p_city: $('#ccity').value, p_description: desc,
          p_period: $('#cper').value, p_price_cents: price, p_images: urls
        });
        toast(t('c.done'));
        state.cache = {};
        go('explore', {}, true);
      } catch (error) {
        toast(errMsg(error));
        btn.disabled = false;
        stat.textContent = '';
      }
    });
  }

  /* ---------- Bookings ---------- */
  async function viewBookings() {
    page('bookings', t('nav.bookings'), spinnerHtml());
    var rows = await guard(function () { return rpc('my_bookings'); });
    if (rows === null) { return; }
    if (rows.some(function (b) { return !state.cache[b.listing_id]; })) {
      try { await fetchListings({ city: '', period: '', min: null, max: null }); } catch (e) { /* thumbnails are optional */ }
    }
    var expired = {};
    var hostIds = [];
    rows.forEach(function (b) { if (b.my_role !== 'RENTER' && hostIds.indexOf(b.listing_id) < 0) { hostIds.push(b.listing_id); } });
    if (hostIds.length) {
      try {
        var lr = await state.sb.from('listings').select('id,status,first_rented_at').in('id', hostIds);
        (lr.data || []).forEach(function (l) { if (l.status === 'REMOVED' && l.first_rented_at) { expired[l.id] = true; } });
      } catch (e) { /* expiry styling is optional */ }
    }
    var html = rows.length ? rows.map(function (b) {
      var isRenter = b.my_role === 'RENTER';
      var held = b.status === 'ESCROW_HELD';
      var exp = !isRenter && !!expired[b.listing_id];
      var actions = '';
      if (isRenter && held) { actions += '<button class="btn small" data-a="confirm" data-id="' + esc(b.id) + '">' + esc(t('b.confirm')) + '</button>'; }
      if (held) { actions += '<button class="btn small warn" data-a="dispute" data-id="' + esc(b.id) + '">' + esc(t('b.dispute')) + '</button>'; }
      actions += '<button class="btn small ghost" data-a="chat" data-id="' + esc(b.id) + '">' + esc(t('b.chat')) + '</button>';
      if (isRenter) { actions += '<button class="btn small ghost" data-a="review" data-id="' + esc(b.id) + '">' + esc(t('b.review')) + '</button>'; }
      if (!isRenter && !exp && (b.status === 'COMPLETED' || b.status === 'RESOLVED')) { actions += '<button class="btn small ghost" data-a="relist" data-lid="' + esc(b.listing_id) + '">' + esc(t('b.relist')) + '</button>'; }
      return '<div class="bk' + (exp ? ' exp' : '') + '"><div class="card lrow click' + (exp ? ' expired' : '') + '" data-tog="1">' + (exp ? '<span class="lth xx">✕</span>' : listingThumb(b.listing_id, b.listing_title)) +
        '<div class="lm"><span class="lt">' + esc(b.listing_title) + '</span><span class="ld">' + esc(shortDate(b.starts_on)) + '</span></div>' +
        '<span class="badge ' + (exp ? 'exp' : (held ? '' : 'off')) + '">' + esc(exp ? tf('b.expired', 'Expired', 'منتهي') : t('b.status.' + b.status)) + '</span>' +
        '<b class="lr">' + esc(money(b.total_cents)) + '</b></div>' +
        '<div class="card bkmore' + (exp ? ' expired' : '') + '">' + (exp ? '<div class="wmx">' + esc(tf('b.expiredNote', 'Your listing has expired. Please make a new one.', 'انتهت صلاحية إعلانك. يرجى إنشاء إعلان جديد.')) + '</div>' : '') +
        '<div class="muted">' + esc(t('b.role.' + b.my_role)) + ' · ' + esc(b.other_party_name) + '</div>' +
        '<div class="muted">' + esc(t('b.dates', { a: fmtDate(b.starts_on), b: fmtDate(b.ends_on) })) + ' · ' + esc(b.units + ' ' + t('per.' + b.period)) + '</div>' +
        '<div class="spread"><span>' + esc(t('l.total')) + ': <b>' + esc(money(b.total_cents)) + '</b></span><span class="muted">' + esc(t('l.escrow')) + ': ' + esc(money(b.escrow_cents)) + '</span></div>' +
        (held ? '<div class="muted">' + esc(t('b.autoRelease', { d: fmtDate(b.release_at) })) + '</div>' : '') +
        '<div class="row" style="margin-top:8px">' + actions + '</div></div></div>';
    }).join('') : '<p class="muted">' + esc(t('b.none')) + '</p>';
    page('bookings', t('nav.bookings'), '<div class="card chartcard" id="bchart"></div>' + html);
    mountChart('bchart', tf('b.chart', 'Bookings Over Time', 'الحجوزات عبر الزمن'), bookingsView(rows),
      function (v) { return v + ' ' + tf('b.unit', 'bookings', 'حجوزات'); },
      function (v) { return String(Math.round(v * 10) / 10); }, true);
    $$('[data-tog]').forEach(function (r) {
      r.addEventListener('click', function () { r.parentNode.classList.toggle('open'); });
    });
    var byId = {};
    rows.forEach(function (b) { byId[b.id] = b; });
    $$('[data-a]').forEach(function (btn) {
      btn.addEventListener('click', async function () {
        var a = btn.getAttribute('data-a'), id = btn.getAttribute('data-id'), b = byId[id];
        if (a === 'confirm') {
          if (!window.confirm(t('b.confirmAsk'))) { return; }
          var ok = await guard(function () { return rpcVoid('confirm_stay', { p_booking_id: id }); });
          if (ok !== null) { toast(t('b.released')); viewBookings(); }
        } else if (a === 'dispute') {
          var reason = window.prompt(t('b.disputePrompt'));
          if (reason === null) { return; }
          var ok2 = await guard(function () { return rpc('open_dispute', { p_booking_id: id, p_reason: reason }); });
          if (ok2) { toast(t('b.disputed')); viewBookings(); }
        } else if (a === 'chat') {
          go('chat', { id: id, title: b.listing_title, open: b.status === 'ESCROW_HELD' || b.status === 'DISPUTED' });
        } else if (a === 'review') {
          go('review', { id: id, title: b.listing_title });
        } else if (a === 'relist') {
          var ok3 = await guard(function () { return rpcVoid('relist_listing', { p_listing_id: btn.getAttribute('data-lid') }); });
          if (ok3 !== null) { toast(t('b.relisted')); state.cache = {}; viewBookings(); }
        }
      });
    });
  }

  /* ---------- Chat ---------- */
  function viewChat(p) {
    page('bookings', p.title, '<div id="msgs">' + spinnerHtml() + '</div>' +
      '<div id="composer"></div>', true);
    var open = p.open;
    async function load() {
      var rows;
      try { rows = await rpc('list_messages', { p_booking_id: p.id }); } catch (error) { return; }
      var box = $('#msgs');
      if (!box) { return; }
      if (rows.length) { open = rows[0].chat_open; }
      box.innerHTML = rows.length ? rows.map(function (m) {
        return '<div class="msg ' + (m.is_mine ? 'me' : '') + '"><div class="muted" style="color:inherit;opacity:.7;font-size:12px">' + esc(m.sender_name) + ' · ' + esc(fmtDateTime(m.created_at)) + '</div>' + esc(m.body) + '</div>';
      }).join('') : '<p class="muted">' + esc(t('ch.none')) + '</p>';
      var comp = $('#composer');
      if (open) {
        if (!comp.firstChild) {
          comp.innerHTML = '<div class="searchbar" style="margin-top:10px"><input id="mtext" maxlength="500" placeholder="' + esc(t('ch.placeholder')) + '"><button class="btn small" id="msend">' + esc(t('ch.send')) + '</button></div>';
          var send = async function () {
            var txt = $('#mtext').value.trim();
            if (!txt) { return; }
            var ok = await guard(function () { return rpc('send_message', { p_booking_id: p.id, p_body: txt }); });
            if (ok) { $('#mtext').value = ''; load(); }
          };
          $('#msend').addEventListener('click', send);
          $('#mtext').addEventListener('keydown', function (e) { if (e.key === 'Enter') { send(); } });
        }
      } else {
        comp.innerHTML = '<p class="muted" style="margin-top:10px">' + esc(t('ch.closed')) + '</p>';
      }
    }
    load();
    state.timer = setInterval(load, 5000);
  }

  /* ---------- Review ---------- */
  function viewReview(p) {
    page('bookings', t('b.review') + ' — ' + p.title,
      '<div class="card"><label>' + esc(t('r.rating')) + '</label><select id="rt"><option>5</option><option>4</option><option>3</option><option>2</option><option>1</option></select>' +
      '<label>' + esc(t('r.text')) + '</label><textarea id="rtext" maxlength="500"></textarea><div class="sp"></div>' +
      '<button class="btn" id="rsend" style="width:100%">' + esc(t('r.submit')) + '</button></div>', true);
    $('#rsend').addEventListener('click', async function () {
      var res = await guard(function () { return rpc('submit_review', { p_booking_id: p.id, p_rating: parseInt($('#rt').value, 10), p_body: $('#rtext').value }); });
      if (res) {
        var msg = t('r.sent');
        if (res.masked) { msg += ' ' + t('r.masked'); }
        if (res.strikes) { msg += ' ' + t('r.strike', { n: res.strikes }); }
        toast(msg);
        history.back();
      }
    });
  }
// END OF FILE app_views1.js
          
