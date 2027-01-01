'use strict';

  /* ---------- New texts (requests instead of escrow) ---------- */
  var NEW_I18N = {
    en: {
      'nav.requests': 'Requests',
      'rq.waiting': 'Waiting for your answer',
      'rq.mine': 'Your requests',
      'rq.none': 'No requests yet.',
      'rq.accept': 'Accept',
      'rq.decline': 'Decline',
      'rq.acceptAsk': 'Accept this request? The listing will be marked as rented and other waiting requests will be declined.',
      'rq.declineAsk': 'Decline this request?',
      'rq.accepted': 'Request accepted.',
      'rq.declined': 'Request declined.',
      'rq.from': 'From',
      'rq.to': 'To',
      'rq.respondBy': 'Respond by {d}',
      'b.status.REQUESTED': 'Waiting',
      'b.status.ACCEPTED': 'Accepted',
      'b.status.DECLINED': 'Declined',
      'b.status.EXPIRED': 'Expired',
      'b.newListing': 'Create new listing',
      'l.book': 'Request to book',
      'l.confirmBook': 'Send request',
      'l.booked': 'Request sent. The host will answer soon.',
      'l.contactHidden': 'The host contact details appear after your request is accepted.',
      'l.noPayNote': 'No payment happens in Luplex. You and the host agree on payment directly. Never pay before you have seen the place.',
      'ch.closed': 'This chat is closed.',
      'err.REQUEST_ALREADY_SENT': 'You already have a waiting request for this listing.',
      'err.TOO_MANY_REQUESTS': 'You have too many waiting requests. Wait for an answer first.',
      'err.REQUEST_NOT_PENDING': 'This request is no longer waiting.',
      'err.STAY_NOT_FINISHED': 'You can write a review after the stay ends.'
    },
    ar: {
      'nav.requests': 'الطلبات',
      'rq.waiting': 'بانتظار ردك',
      'rq.mine': 'طلباتك',
      'rq.none': 'لا توجد طلبات بعد.',
      'rq.accept': 'قبول',
      'rq.decline': 'رفض',
      'rq.acceptAsk': 'هل تريد قبول هذا الطلب؟ سيتم وضع علامة "مؤجر" على الإعلان ورفض باقي الطلبات المنتظرة.',
      'rq.declineAsk': 'هل تريد رفض هذا الطلب؟',
      'rq.accepted': 'تم قبول الطلب.',
      'rq.declined': 'تم رفض الطلب.',
      'rq.from': 'من',
      'rq.to': 'إلى',
      'rq.respondBy': 'الرد قبل {d}',
      'b.status.REQUESTED': 'قيد الانتظار',
      'b.status.ACCEPTED': 'مقبول',
      'b.status.DECLINED': 'مرفوض',
      'b.status.EXPIRED': 'منتهي',
      'b.newListing': 'إنشاء إعلان جديد',
      'l.book': 'اطلب الحجز',
      'l.confirmBook': 'إرسال الطلب',
      'l.booked': 'تم إرسال الطلب. سيرد عليك المضيف قريبًا.',
      'l.contactHidden': 'تظهر بيانات التواصل مع المضيف بعد قبول طلبك.',
      'l.noPayNote': 'لا يتم أي دفع داخل Luplex. تتفق مع المضيف على الدفع مباشرة. لا تدفع قبل أن تعاين المكان.',
      'ch.closed': 'هذه المحادثة مغلقة.',
      'err.REQUEST_ALREADY_SENT': 'لديك طلب منتظر بالفعل لهذا الإعلان.',
      'err.TOO_MANY_REQUESTS': 'لديك طلبات منتظرة كثيرة. انتظر الرد عليها أولاً.',
      'err.REQUEST_NOT_PENDING': 'هذا الطلب لم يعد منتظرًا.',
      'err.STAY_NOT_FINISHED': 'يمكنك كتابة تقييم بعد انتهاء الإقامة.'
    }
  };

  function addNewI18n() {
    if (typeof I18N === 'undefined') { return false; }
    Object.keys(NEW_I18N).forEach(function (l) {
      I18N[l] = I18N[l] || {};
      Object.keys(NEW_I18N[l]).forEach(function (k) { I18N[l][k] = NEW_I18N[l][k]; });
    });
    return true;
  }
  if (!addNewI18n()) {
    window.addEventListener('DOMContentLoaded', addNewI18n);
    window.addEventListener('load', addNewI18n);
  }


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
            '.lrow .badge{flex:0 0 auto;font-size:11px;font-weight:700;padding:3px 9px;white-space:nowrap;background:var(--accent2-soft);border-color:transparent}',
      '.bk .card.lrow{display:grid;grid-template-columns:34px 1fr auto;grid-template-areas:"th lt lr" "th ld bd";column-gap:10px;row-gap:3px;align-items:center}',
      '.bk .lrow .lth{grid-area:th}',
      '.bk .lrow .lm{display:contents}',
      '.bk .lrow .lt{grid-area:lt;font-size:15px;font-weight:600;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;white-space:normal;word-break:break-word}',
      '.bk .lrow .ld{grid-area:ld;font-size:12px}',
      '.bk .lrow .lr{grid-area:lr;justify-self:end;font-size:14px}',
      '.bk .lrow .badge{grid-area:bd;justify-self:end}',
      '.lth{flex:0 0 34px;width:34px;height:34px;border-radius:8px;object-fit:cover;background:rgba(128,128,128,.2);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14px}',
      '.wm{font-size:11px;opacity:.55;text-align:center;font-style:italic;margin:8px 0 0}',
      '.card.expired,.bk.exp .bkmore{border-color:#dc2626 !important}',
      '.badge.exp{border-color:#dc2626 !important;color:#dc2626 !important}',
      '.lth.xx{background:rgba(239,68,68,.15);color:#dc2626;font-size:18px}',
      '.bkmore.expired{position:static;overflow:visible}',
      '.wmx{font-size:11px;opacity:.55;text-align:center;font-style:italic;margin:8px 0 0;color:inherit;transform:none;position:static}',
      '.chat-empty{display:flex;flex-direction:column;align-items:center;text-align:center;padding:28px 8px}',
      '.chat-empty svg{width:78%;max-width:320px;height:auto}',
      '.chat-empty h3{margin:14px 0 4px}',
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
      return { points: pts, value: total, delta: delta, badge: badge, last: ts.length ? Math.max.apply(null, ts) : 0 };
    };
  }

  /* Stock-style chart: pills on top, line + filled area, grid, touch/hover readout. */
  function mountChart(id, title, getView, fmt, axisFmt, zeroBase) {
    ensureChartStyles();
    var box = document.getElementById(id);
    if (!box) { return; }
    var range = '1D';
    if (zeroBase) {
      ['1D', '7D', '1M', 'ALL'].some(function (r) { if (getView(r).value > 0) { range = r; return true; } return false; });
    }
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
// end of part 1of7forappviews1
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
      var note = (zeroBase && v.value === 0 && v.last) ? '<p class="muted csub" style="margin-top:6px">' + esc(tf('ch.quiet', 'No activity in this period.', 'لا يوجد نشاط في هذه الفترة.')) + ' ' + esc(tf('ch.last', 'Last activity:', 'آخر نشاط:')) + ' ' + esc(fmtDate(v.last)) + '</p>' : '';
      box.innerHTML =
        '<div class="chead"><div><div class="muted">' + esc(title) + '</div><div class="cval" id="' + id + '_v">' + esc(fmt(v.value)) + '</div>' +
        '<div class="muted csub" id="' + id + '_s">' + esc(subDefault) + '</div></div>' + badge + '</div>' +
        '<div class="cpills" dir="ltr">' + pills + '</div><div dir="ltr">' + svg + '</div>' + note;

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

                                                                    var CHAT_CLOSED_ART = '<svg viewBox="130 240 1470 1260" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true"><path d="M882 276C870 277 857 277 844 279C831 280 819 282 806 283C794 285 781 287 768 289C756 291 743 293 731 295C718 297 705 298 693 300C680 302 667 303 655 304C642 306 629 307 617 309C604 310 591 310 578 311C566 313 553 314 540 315C528 316 515 317 502 318C490 320 477 322 464 324C452 326 439 327 427 329C414 331 401 334 389 337C377 340 365 345 353 349C341 353 328 356 317 361C305 366 294 373 283 380C272 386 261 392 251 400C240 407 231 416 222 425C213 434 206 445 198 455C191 465 183 476 178 487C172 498 169 511 166 523C162 536 158 548 157 560C155 573 156 586 156 598C156 611 157 624 159 637C161 649 164 662 168 674C172 686 177 698 184 709C190 719 198 730 207 739C216 747 227 755 238 761C249 767 261 770 273 776C285 781 295 788 307 793C319 799 331 802 343 807C355 811 372 813 378 821C384 829 385 845 379 854C374 862 357 865 345 871C334 877 322 882 312 890C302 897 291 906 284 916C278 927 273 939 271 951C269 963 272 977 272 989C273 1002 274 1015 275 1027C276 1040 276 1053 278 1066C279 1078 281 1091 284 1103C286 1116 287 1129 290 1141C293 1153 298 1165 303 1177C307 1189 311 1201 317 1213C323 1224 330 1234 338 1245C345 1255 353 1265 361 1275C370 1284 379 1293 388 1302C398 1310 408 1318 419 1325C429 1333 439 1341 450 1347C461 1353 473 1358 484 1364C496 1369 506 1376 518 1381C530 1386 542 1389 554 1394C566 1398 578 1404 590 1408C602 1413 614 1415 626 1419C638 1423 650 1427 663 1431C675 1434 687 1438 700 1441C712 1444 725 1446 737 1448C749 1451 762 1455 774 1457C787 1459 799 1460 812 1462C825 1464 837 1466 850 1467C863 1468 876 1468 888 1468C901 1468 914 1468 927 1467C939 1466 952 1464 964 1462C977 1460 989 1456 1002 1453C1014 1449 1026 1446 1038 1441C1050 1436 1060 1429 1071 1423C1083 1417 1094 1412 1105 1404C1115 1397 1124 1387 1133 1379C1143 1370 1153 1362 1161 1353C1170 1343 1177 1333 1184 1322C1192 1312 1199 1301 1206 1291C1212 1280 1219 1269 1225 1258C1231 1246 1236 1235 1242 1224C1248 1212 1253 1201 1259 1189C1265 1178 1272 1167 1278 1156C1285 1146 1291 1134 1299 1124C1306 1114 1316 1106 1325 1096C1334 1087 1342 1077 1351 1069C1361 1060 1372 1054 1382 1045C1391 1037 1400 1028 1410 1020C1420 1012 1431 1005 1441 997C1450 989 1460 980 1467 970C1475 960 1486 948 1486 937C1487 926 1479 913 1472 903C1464 893 1452 887 1442 879C1432 871 1417 864 1413 855C1408 845 1408 829 1414 820C1420 812 1437 808 1448 803C1459 797 1471 792 1482 786C1494 780 1505 774 1516 767C1526 760 1536 751 1544 742C1553 732 1563 722 1566 711C1569 700 1566 686 1564 674C1561 662 1556 649 1550 638C1544 627 1536 617 1528 607C1520 597 1511 587 1503 578C1494 569 1486 559 1476 550C1467 542 1456 535 1445 528C1435 521 1424 513 1412 509C1401 505 1387 504 1375 503C1362 503 1350 507 1337 508C1324 509 1310 512 1299 509C1287 506 1273 502 1268 493C1263 484 1269 467 1268 455C1268 442 1271 428 1266 417C1261 407 1248 399 1239 391C1229 383 1218 376 1207 369C1197 363 1185 358 1173 352C1162 345 1152 337 1141 332C1129 326 1117 322 1105 317C1094 312 1082 306 1071 302C1059 297 1046 295 1034 292C1021 288 1009 285 997 282C984 280 971 279 959 277C946 276 933 275 920 275C908 275 895 275 882 276Z" fill="#1e5e5e" stroke="#c9a24e" stroke-width="7" stroke-dasharray="26 22" stroke-linecap="round"/><path d="M893 317C880 318 868 319 855 320C842 321 830 322 817 324C804 325 792 327 779 329C767 331 754 333 742 335C729 337 716 339 704 340C691 342 679 343 666 345C653 346 641 347 628 348C615 350 603 350 590 352C577 353 565 354 552 355C539 356 527 357 514 359C501 360 489 362 476 364C464 367 451 369 439 372C427 375 414 378 402 383C390 387 378 391 367 396C355 402 344 407 333 414C322 421 312 428 302 436C292 444 283 453 275 463C266 472 259 483 253 494C246 505 241 516 236 528C232 540 229 553 227 565C225 578 225 591 225 603C225 616 226 629 228 641C230 654 233 666 237 678C241 690 246 702 253 712C260 723 270 732 279 740C289 748 300 754 312 760C323 767 335 771 346 776C358 781 370 786 382 790C394 795 411 796 418 803C424 811 428 827 423 835C419 843 401 847 390 853C379 860 367 865 357 873C348 881 338 891 333 902C328 913 329 927 328 939C328 952 330 965 331 977C332 990 333 1003 334 1015C335 1028 336 1041 338 1053C340 1066 342 1078 345 1091C349 1103 352 1115 357 1127C361 1139 367 1150 373 1162C379 1173 386 1183 394 1193C401 1204 410 1213 419 1222C427 1231 437 1240 447 1248C457 1256 467 1263 478 1270C489 1277 500 1283 511 1289C522 1295 534 1300 546 1305C557 1310 569 1315 581 1320C593 1324 605 1328 617 1332C629 1336 641 1340 653 1344C665 1348 678 1351 690 1354C702 1358 714 1361 727 1364C739 1367 752 1370 764 1372C777 1374 789 1377 802 1379C814 1380 827 1382 839 1383C852 1384 865 1385 878 1385C890 1385 903 1385 916 1384C928 1383 941 1381 954 1379C966 1377 978 1374 991 1370C1003 1367 1015 1362 1026 1357C1038 1352 1049 1346 1060 1339C1071 1333 1081 1325 1091 1317C1101 1309 1110 1300 1119 1291C1128 1282 1136 1272 1144 1262C1152 1252 1159 1242 1166 1231C1172 1220 1179 1209 1185 1198C1191 1187 1196 1175 1202 1164C1208 1153 1214 1141 1220 1130C1226 1119 1232 1108 1239 1097C1246 1087 1254 1076 1262 1067C1270 1057 1279 1048 1288 1039C1297 1030 1307 1022 1317 1014C1327 1006 1337 998 1347 990C1356 982 1367 974 1376 966C1386 958 1396 950 1404 940C1411 930 1420 917 1420 906C1419 895 1410 883 1402 873C1394 864 1380 859 1371 850C1363 841 1350 829 1352 820C1353 811 1367 801 1377 794C1387 787 1400 783 1412 777C1423 772 1435 766 1445 759C1456 752 1467 745 1475 735C1483 726 1490 714 1492 702C1494 690 1491 677 1487 665C1483 653 1476 642 1469 631C1462 620 1454 610 1446 601C1438 591 1429 582 1420 573C1411 564 1401 555 1391 548C1381 541 1370 533 1358 529C1347 524 1333 522 1321 522C1308 521 1296 523 1283 524C1270 525 1255 531 1245 527C1235 523 1226 512 1223 502C1220 491 1229 476 1226 464C1224 452 1218 440 1210 431C1202 421 1190 415 1179 408C1169 401 1158 395 1147 389C1136 382 1124 376 1113 370C1102 365 1090 359 1079 354C1067 349 1055 344 1043 340C1031 336 1019 333 1006 330C994 327 982 324 969 322C956 320 944 319 931 318C918 318 906 317 893 317Z" fill="#236b6a"/><path d="M357 265V335M322 300H392" stroke="#d4a24b" stroke-width="7" stroke-linecap="round" fill="none"/><polygon points="835,520 556,1110 1113,1110" fill="#1a8a8b" stroke="#ffffff" stroke-width="9" stroke-linejoin="miter"/><path d="M835 540V738M767 705H902M671 907H998M627 1003H1043M680 1003V1108M989 1003V1108" stroke="#ffffff" stroke-width="7" stroke-linecap="round" fill="none"/><ellipse cx="835" cy="850" rx="155" ry="78" fill="#ffffff" stroke="#f18e4d" stroke-width="7"/><circle cx="835" cy="850" r="58" fill="#1a1a1a"/><circle cx="851" cy="834" r="11" fill="#ffffff"/></svg>';
    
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
  async function viewHost(p) {
    if (typeof ensureProfileStyles === 'function') { ensureProfileStyles(); }
    page('explore', '', spinnerHtml(), true);
    var ar = (typeof lang !== 'undefined' && lang === 'ar');
    var rows = await guard(function () { return fetchListings({ city: '', period: '', min: null, max: null }); });
    var mine = (rows || []).filter(function (x) { return x.host_id === p.id; });
    mine.sort(function (a, b) { return (a.status === 'RENTED' ? 1 : 0) - (b.status === 'RENTED' ? 1 : 0); });
    var name = p.name || (mine[0] && mine[0].host_name) || '?';
    var pro = mine.length ? !!mine[0].host_verified : false;
    var res = await Promise.all([
      rpc('host_avatar', { p_host: p.id }).catch(function () { return null; }),
      rpc('host_stats', { p_host: p.id }).catch(function () { return null; }),
      rpc('host_joined', { p_host: p.id }).catch(function () { return null; })
    ]);
    var av = res[0], hs = res[1], joined = res[2];
    var bits = [];
    if (pro) { bits.push(ar ? 'مضيف محترف (حالة مدفوعة، وليست فحصاً للهوية)' : 'Pro host (a paid status, not an ID check)'); }
    if (hs) {
      if (hs.reply_hours != null) { bits.push(hs.reply_hours < 1 ? (ar ? 'يرد عادةً خلال ساعة' : 'Usually replies within an hour') : (ar ? 'يرد عادةً خلال ' + hs.reply_hours + ' ساعات' : 'Usually replies within ' + hs.reply_hours + ' h')); }
      if (hs.handled >= 1) { bits.push(ar ? 'قبل ' + hs.accepted + ' من ' + hs.handled + ' طلبات' : 'Accepted ' + hs.accepted + ' of ' + hs.handled + ' requests'); }
      if (hs.last_active) {
        var days = (Date.now() - new Date(hs.last_active).getTime()) / 86400000;
        if (days < 1) { bits.push(ar ? 'نشط اليوم' : 'Active today'); } else if (days < 7) { bits.push(ar ? 'نشط هذا الأسبوع' : 'Active this week'); }
      }
    }
    if (joined) { bits.push((ar ? 'انضم في ' : 'Joined ') + new Date(joined).toLocaleDateString(ar ? 'ar-EG' : 'en-US', { month: 'long', year: 'numeric' })); }
    var self = p.id === state.user.id;
    var availN = mine.filter(function (x) { return x.status !== 'RENTED'; }).length;
    var cells = mine.map(function (l) {
      var img = (l.images && l.images[0]) || '';
      return '<div class="pfcell" data-ml="' + esc(l.id) + '" role="button" aria-label="' + esc(l.title) + '">' +
        (img ? '<img loading="lazy" alt="" src="' + esc(img) + '">' : esc(String(l.title || '?').charAt(0).toUpperCase())) +
        '<span class="pfprice">' + esc(money(l.price_cents)) + '</span>' +
        (l.status === 'RENTED' ? '<span class="pfoff">' + esc(ar ? 'مؤجر' : 'Rented') + '</span>' : '') + '</div>';
    }).join('');
    var gridIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>';
// end of part 2of7forappviews1
    page('explore', '',
      '<div class="pfhead"><div class="pfav" style="cursor:default">' +
      (av ? '<img alt="" src="' + esc(av) + '">' : '<span>' + esc(String(name).charAt(0).toUpperCase()) + '</span>') + '</div>' +
      '<div class="pfstats">' +
      '<div><b>' + mine.length + '</b><span>' + esc(ar ? 'الإعلانات' : 'Listings') + '</span></div>' +
      '<div><b>' + availN + '</b><span>' + esc(ar ? 'متاح' : 'Available') + '</span></div>' +
      '<div><b>' + (mine.length - availN) + '</b><span>' + esc(ar ? 'مؤجر' : 'Rented') + '</span></div>' +
      '</div></div>' +
      '<div class="pfname"><span>' + esc(name) + '</span>' + (pro ? verifiedBadge() : '') + '</div>' +
      (pro ? '<div class="vpill">' + esc(bits[0]) + '</div>' : '') +
      (bits.length - (pro ? 1 : 0) > 0 ? '<div class="muted" style="margin:10px 2px 0;font-size:14px;line-height:1.7">' + esc(bits.slice(pro ? 1 : 0).join('  \u00b7  ')) + '</div>' : '') +
      (self ? '' : '<div class="row" style="margin-top:12px"><button class="btn small danger" id="hblk">' + esc(t('l.block')) + '</button></div>') +
      '<div class="pftabs"><button class="pftab on" style="cursor:default">' + gridIcon + '<span>' + esc(ar ? 'الإعلانات' : 'Listings') + '</span></button></div>' +
      (mine.length ? '<div class="pfgrid">' + cells + '</div>' : '<div class="card muted">' + esc(ar ? 'لا توجد إعلانات حالياً.' : 'No listings right now.') + '</div>'), true);
    $$('[data-ml]', app).forEach(function (c) {
      c.addEventListener('click', function () { go('listing', { id: c.getAttribute('data-ml') }); });
    });
    var hb = $('#hblk');
    if (hb) {
      hb.addEventListener('click', async function () {
        if (!window.confirm(t('l.blockAsk'))) { return; }
        var ok = await guard(function () { return rpcVoid('block_user', { p_user_id: p.id }); });
        if (ok !== null) { history.back(); }
      });
    }
  }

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

    var allowOffers = true;
    try { var ao = await state.sb.from('listings').select('allow_offers').eq('id', l.id).single(); if (ao.data && ao.data.allow_offers === false) { allowOffers = false; } } catch (e) { /* keep the default */ }
    var offerMin = Math.ceil(Number(l.price_cents) * 7 / 1000), offerMax = Math.floor(Number(l.price_cents) / 100);
    var offerHtml = allowOffers ? '<label>' + esc(t('of.label') + ' (' + t('per.' + l.period) + ')') + '</label>' +
      '<div class="row ofpick"><button type="button" class="btn small" id="ofsame" aria-pressed="true">' + esc(t('of.same')) + '</button><button type="button" class="btn small ghost" id="ofmine" aria-pressed="false">' + esc(t('of.mine')) + '</button></div>' +
      '<div id="ofbox" style="display:none"><input type="number" id="ofval" inputmode="numeric" min="' + offerMin + '" max="' + offerMax + '" aria-label="' + esc(t('of.mine')) + '">' +
      '<div class="muted" style="font-size:12px;margin-top:4px">' + esc(t('of.range', { p: money(l.price_cents), a: money(offerMin * 100), b: money(offerMax * 100) })) + '</div></div>' : '';

    var bookHtml = '';
    if (mine) {
      bookHtml = '<div class="card muted">' + esc(t('l.own')) + '</div>' + featureHtml(l, fprice) +
        '<label class="card ofallow switch"><input type="checkbox" id="ofallow"' + (allowOffers ? ' checked' : '') + '><span><b>' + esc(t('of.allow')) + '</b><br><span class="muted">' + esc(t('of.allowNote')) + '</span></span></label>' +
        '<div class="sp"></div><button class="btn danger" id="dellist">' + esc(t('l.delete')) + '</button>';
    } else if (l.status === 'AVAILABLE') {
      var maxUnits = { NIGHT: 365, MONTH: 36, YEAR: 10 }[l.period];
      bookHtml = '<div class="card"><h3>' + esc(t('l.book')) + '</h3>' +
        '<label>' + esc(t('l.start')) + '</label><input type="date" id="bstart" dir="ltr" lang="en" min="' + cairoToday() + '" value="' + cairoToday() + '">' +
        '<label>' + esc(t('l.units')) + ' (' + esc(t('per.' + l.period)) + ', 1-' + maxUnits + ')</label><input type="number" id="bunits" min="1" max="' + maxUnits + '" value="1">' + offerHtml +
        '<div id="quote" class="muted" style="margin-top:10px"></div>' +
        '<p class="muted" style="margin-top:8px">' + esc(t('l.noPayNote')) + '</p>' +
        '<div class="sp"></div><button class="btn" id="bgo" style="width:100%">' + esc(t('l.confirmBook')) + '</button></div>';
    } else {
      bookHtml = '<div class="card muted">' + esc(t('l.rented')) + '</div>';
    }

    var detailHeart = (typeof l.liked === 'boolean') ? '<button class="heart ' + (l.liked ? 'on' : '') + '" data-like="' + esc(l.id) + '">' + icon('heart') + '</button>' : '';
        var shareBtn = '<button class="heart" id="shr" style="inset-inline-end:60px" aria-label="' + esc(t('l.share')) + '"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V4M8 8l4-4 4 4M5 13v6h14v-6"/></svg></button>';
    page('explore', l.title,
            '<div class="imgwrap tall">' + slidesHtml(l.images, true) + detailHeart + shareBtn + '</div>' +
      '<div class="spread" style="margin-top:10px"><span class="price">' + esc(money(l.price_cents)) + ' / ' + esc(t('per.' + l.period)) + '</span><span class="muted">' + esc(cityLabel(l.city)) + '</span></div>' +
      (mine ? '<p class="muted">' + esc(t('l.host')) + ': ' + esc(l.host_name) + (l.host_verified ? verifiedBadge() : '') + '</p>' : '') +
               '<div id="hstat"></div>' +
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
    if (!mine) {
      var ar0 = (typeof lang !== 'undefined' && lang === 'ar');
      var dotRow = function (txt) { return '<div style="display:flex;gap:10px;align-items:flex-start;margin:7px 0"><i style="width:8px;height:8px;border-radius:50%;background:var(--accent2);flex:none;margin-top:8px"></i><span>' + esc(txt) + '</span></div>'; };
      var hostInit = String(l.host_name || '?').charAt(0).toUpperCase();
      var avatarUrl = '';
      var lastBits = [];
      var joinedTxt = '';
      var avatarHtml = function () {
        var base = 'width:48px;height:48px;border-radius:50%;flex:none;';
        return avatarUrl
          ? '<img alt="" src="' + esc(avatarUrl) + '" style="' + base + 'object-fit:cover;background:var(--card2)">'
          : '<span style="' + base + 'display:flex;align-items:center;justify-content:center;background:var(--accent2-soft);color:var(--accent2);font-weight:700;font-size:20px">' + esc(hostInit) + '</span>';
      };
      var drawSafety = function (bits) {
        var box = $('#hstat');
        if (!box) { return; }
        lastBits = bits;
        bits = bits.concat(joinedTxt ? [joinedTxt] : []);
        var tips = ar0
          ? ['لا تدفع أي مبلغ قبل أن ترى المكان.', 'الأسماء والحسابات غير موثّقة بالهوية. إذا بدا أحدهم منتحلاً شخصية غيره، فأبلغ عنه.', 'اتفق على كل شيء كتابةً.']
          : ['Never pay before you have seen the place.', 'Names and profiles are not ID-checked. If someone seems to be pretending to be someone else, report them.', 'Keep what you agree in writing.'];
        box.innerHTML = '<div style="display:flex;flex-direction:column;gap:16px;margin:16px 0">' +
          '<div class="card"><div data-host="1" style="display:flex;gap:12px;align-items:center;cursor:pointer">' + avatarHtml() +
          '<div><b>' + esc(l.host_name) + '</b>' + (l.host_verified ? verifiedBadge() : '') + '<div class="muted" style="font-size:13px">' + esc(ar0 ? 'المالك' : 'Host') + '</div></div>' +
          '<span class="muted" style="margin-inline-start:auto;font-size:26px;line-height:1">' + (ar0 ? '\u2039' : '\u203a') + '</span></div>' +
          (bits.length ? '<div style="margin-top:8px">' + bits.map(dotRow).join('') + '</div>' : '') + '</div>' +
          '<div class="card"><b>' + esc(ar0 ? 'نصائح الأمان' : 'Safety tips') + '</b><div class="muted" style="margin-top:6px;font-size:14px">' + tips.map(dotRow).join('') + '</div></div></div>';
        var hl = box.querySelector('[data-host]');
        if (hl) { hl.addEventListener('click', function () { go('host', { id: l.host_id, name: l.host_name }); }); }
      };
      var proBit = ar0 ? 'مضيف محترف (حالة مدفوعة، وليست فحصاً للهوية)' : 'Pro host (a paid status, not an ID check)';
      drawSafety(l.host_verified ? [proBit] : []);
      rpc('host_avatar', { p_host: l.host_id }).then(function (u) {
        if (u) { avatarUrl = u; drawSafety(lastBits); }
      }).catch(function () { /* optional */ });
      rpc('host_joined', { p_host: l.host_id }).then(function (d) {
        if (!d) { return; }
        joinedTxt = (ar0 ? 'انضم في ' : 'Joined ') + new Date(d).toLocaleDateString(ar0 ? 'ar-EG' : 'en-US', { month: 'long', year: 'numeric' });
        drawSafety(lastBits);
      }).catch(function () { /* optional */ });
      rpc('host_stats', { p_host: l.host_id }).then(function (hs) {
        var bits = [];
        if (!hs) { return; }
        if (l.host_verified) { bits.push(proBit); }
        if (hs.reply_hours != null) { bits.push(hs.reply_hours < 1 ? (ar0 ? 'يرد عادةً خلال ساعة' : 'Usually replies within an hour') : (ar0 ? 'يرد عادةً خلال ' + hs.reply_hours + ' ساعة' : 'Usually replies within ' + hs.reply_hours + ' h')); }
        if (hs.handled >= 1) { bits.push(ar0 ? 'قبل ' + hs.accepted + ' من ' + hs.handled + ' طلبات' : 'Accepted ' + hs.accepted + ' of ' + hs.handled + ' requests'); }
        if (hs.last_active) {
          var days = (Date.now() - new Date(hs.last_active).getTime()) / 86400000;
          if (days < 1) { bits.push(ar0 ? 'نشط اليوم' : 'Active today'); } else if (days < 7) { bits.push(ar0 ? 'نشط هذا الأسبوع' : 'Active this week'); }
        }
        drawSafety(bits);
      }).catch(function () { /* optional */ });
    }
    
    var shr = $('#shr');
    if (shr) {
      shr.addEventListener('click', async function (e) {
        e.stopPropagation();
        var url = location.origin + location.pathname + '?v=listing&id=' + l.id;
        try {
          if (navigator.share) { await navigator.share({ title: l.title, text: l.title + ' - ' + money(l.price_cents) + ' / ' + t('per.' + l.period), url: url }); }
          else { await navigator.clipboard.writeText(url); toast(t('l.linkCopied')); }
        } catch (err) { /* cancelled */ }
      });
    }
    var dl = $('#dellist');
    if (dl) {
      lxHold(dl, async function () {
        var ok = await guard(function () { return rpcVoid('delete_my_listing', { p_listing_id: l.id }); });
        if (ok) { toast(t('l.deleted')); state.cache = {}; history.back(); }
      });
    }
    var ofa = $('#ofallow');
    if (ofa) {
      ofa.addEventListener('change', async function () {
        var done = await guard(function () { return rpcVoid('set_allow_offers', { p_listing_id: l.id, p_allow: ofa.checked }); });
        if (done === null) { ofa.checked = !ofa.checked; } else { toast(t('of.saved')); }
      });
    }
    var bgo = $('#bgo');
    if (bgo) {
      var offering = false;
      var offerValue = function () { var x = Number(($('#ofval') || {}).value); return x >= offerMin && x <= offerMax ? Math.round(x * 100) : null; };
      var showTotal = function () {
        var units = parseInt($('#bunits').value, 10);
        var unit = offering && offerValue() !== null ? offerValue() : Number(l.price_cents);
        $('#quote').innerHTML = units > 0 ? '<div class="spread"><span>' + esc(t('l.total')) + '</span><b>' + esc(money(unit * units)) + '</b></div>' : '';
      };
      $('#bunits').addEventListener('input', showTotal);
      $('#bunits').addEventListener('change', showTotal);
      if ($('#ofmine')) {
        var pick = function (mineSel) {
          offering = mineSel;
          $('#ofmine').classList.toggle('ghost', !mineSel);
          $('#ofsame').classList.toggle('ghost', mineSel);
          $('#ofmine').setAttribute('aria-pressed', String(mineSel));
          $('#ofsame').setAttribute('aria-pressed', String(!mineSel));
          $('#ofbox').style.display = mineSel ? 'block' : 'none';
          bgo.textContent = t(mineSel ? 'of.send' : 'l.confirmBook');
          showTotal();
        };
        $('#ofsame').addEventListener('click', function () { pick(false); });
        $('#ofmine').addEventListener('click', function () { pick(true); });
        $('#ofval').addEventListener('input', showTotal);
      }
      showTotal();
      bgo.addEventListener('click', async function () {
        var args = { p_listing_id: l.id, p_units: parseInt($('#bunits').value, 10), p_starts_on: $('#bstart').value };
        if (offering) {
          args.p_offer_cents = offerValue();
          if (args.p_offer_cents === null) { toast(t('err.OFFER_OUT_OF_RANGE')); return; }
        }
        bgo.disabled = true;
        var id = await guard(function () {
          return rpc('request_booking', args);
        });
        if (id) { toast(t('l.booked')); go('requests', {}, true); } else { bgo.disabled = false; }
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
  function ensureThumbStyles() {
    if (document.getElementById('thumbStyles')) { return; }
    var st = document.createElement('style');
    st.id = 'thumbStyles';
    st.textContent = [
      '#cphotos{color:transparent}',
      '#cphotos::file-selector-button{background:var(--accent);color:var(--on-accent);border:0;border-radius:10px;padding:8px 14px;font-weight:700;font-size:14px;font-family:inherit;margin-inline-end:12px;cursor:pointer}',
      '.thumbs{padding-top:8px;gap:10px}',
      '.thumbs .thumb{position:relative;width:64px;height:64px}',
      '.thumbs .thumb img{display:block}',
// end of part 3of7forappviews1
      '.thumbx{position:absolute;top:-8px;inset-inline-end:-8px;width:26px;height:26px;border-radius:50%;border:2px solid var(--card);background:var(--text);color:var(--bg);display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer;z-index:2}',
      '.thumbx svg{width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round}'
    ].join('');
    document.head.appendChild(st);
  }

  function viewCreate() {
    if (!hasPhone()) { viewPhone(); return; }
    ensureChartStyles();
    ensureThumbStyles();
    var selected = [];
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

    function renderThumbs() {
      var removeLabel = lang === 'ar' ? 'إزالة الصورة' : 'Remove photo';
      $('#thumbs').innerHTML = selected.map(function (s, i) {
        return '<div class="thumb"><img src="' + s.url + '" alt="">' +
          '<button type="button" class="thumbx" data-rm="' + i + '" aria-label="' + esc(removeLabel) + '">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>';
      }).join('');
    }

    $('#cphotos').addEventListener('change', function () {
      var input = $('#cphotos');
      var picked = Array.prototype.slice.call(input.files);
      input.value = '';
      var room = 11 - selected.length;
            if (picked.length > room) { toast(t('c.maxPhotos')); picked = picked.slice(0, Math.max(0, room)); }
      picked.forEach(function (f) { selected.push({ file: f, url: URL.createObjectURL(f) }); });
      renderThumbs();
    });

    $('#thumbs').addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-rm]') : null;
      if (!b) { return; }
      var i = parseInt(b.getAttribute('data-rm'), 10);
      if (selected[i]) {
        URL.revokeObjectURL(selected[i].url);
        selected.splice(i, 1);
        renderThumbs();
      }
    });

    $('#cpub').addEventListener('click', async function () {
      var btn = $('#cpub'), stat = $('#cstat');
      var title = $('#ctitle').value.trim(), desc = $('#cdesc').value.trim();
      var price = Math.round(parseFloat($('#cprice').value) * 100);
      var files = selected.map(function (s) { return s.file; });
      var bad = [];
      if (title.length < 3) { bad.push('#ctitle'); }
      if (desc === '') { bad.push('#cdesc'); }
      if (!(price > 0)) { bad.push('#cprice'); }
      if (bad.length) { lxShake(bad); toast(t('c.fill')); return; }
      if (countWords(desc) > 399) { lxShake('#cdesc'); toast(t('err.DESCRIPTION_TOO_LONG')); return; }
      if (files.length < 1) { lxShake('#cphotos'); toast(t('c.noPhoto')); return; }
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
                    var up = await state.sb.storage.from('listing-photos').upload(path, blob, { contentType: 'image/jpeg', upsert: false, cacheControl: '31536000' });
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

  /* ---------- Swipe to dismiss expired bookings (stored on this device only) ---------- */
          var memDismissed = [];
  var undoTimer = null;

  function dismissedKey() { return 'luplex_dismissed_' + (state.user ? state.user.id : ''); }

  function dismissedList() {
    var list = [];
    try { list = JSON.parse(localStorage.getItem(dismissedKey()) || '[]'); } catch (e) { list = []; }
    if (!Array.isArray(list)) { list = []; }
    memDismissed.forEach(function (id) { if (list.indexOf(id) < 0) { list.push(id); } });
    return list;
  }

  function saveDismissed(list) {
    try { localStorage.setItem(dismissedKey(), JSON.stringify(list)); } catch (e) { /* storage unavailable, memory copy still applies */ }
  }

  function ensureSwipeStyles() {
    if (document.getElementById('swipeStyles')) { return; }
    var st = document.createElement('style');
    st.id = 'swipeStyles';
    st.textContent = [
      '.bk.exp .lrow{touch-action:pan-y;user-select:none;-webkit-user-select:none}',
      '.declinebtn{border-color:#dc2626 !important;color:#dc2626 !important}',
      '.undobar{position:fixed;left:12px;right:12px;bottom:92px;z-index:50;display:flex;align-items:center;justify-content:space-between;gap:12px;background:#1f2937;color:#ffffff;padding:10px 14px;border-radius:12px;font-size:14px;box-shadow:0 4px 16px rgba(0,0,0,.3)}',
      '.undobar button{background:none;border:0;color:#4ade80;font-weight:700;font-size:14px;cursor:pointer;padding:4px 8px}'
    ].join('');
    document.head.appendChild(st);
  }

  function showUndoBar(id) {
    var old = document.getElementById('undobar');
    if (old) { old.parentNode.removeChild(old); }
    clearTimeout(undoTimer);
    var bar = document.createElement('div');
    bar.id = 'undobar';
    bar.className = 'undobar';
    bar.innerHTML = '<span>' + esc(tf('b.dismissed', 'Removed from your list', 'تمت الإزالة من القائمة')) + '</span><button type="button">' + esc(tf('b.undo', 'Undo', 'تراجع')) + '</button>';
    document.body.appendChild(bar);
    bar.querySelector('button').addEventListener('click', function () {
      memDismissed = memDismissed.filter(function (x) { return x !== id; });
      saveDismissed(dismissedList().filter(function (x) { return x !== id; }));
      clearTimeout(undoTimer);
      if (bar.parentNode) { bar.parentNode.removeChild(bar); }
           if (state.view && state.view.name === 'bookings') { viewBookings(); } else if (state.view && state.view.name === 'requests') { viewRequests(); }
    });
    undoTimer = setTimeout(function () { if (bar.parentNode) { bar.parentNode.removeChild(bar); } }, 5000);
  }

  var bookingsChartRefresh = null;
  function dismissBooking(id, bk) {
    var list = dismissedList();
    if (list.indexOf(id) < 0) { list.push(id); }
    memDismissed.push(id);
    saveDismissed(list);
    bk.style.transition = 'transform .2s ease, opacity .2s ease';
    bk.style.transform = 'translateX(' + (document.documentElement.dir === 'rtl' ? '100%' : '-100%') + ')';
    bk.style.opacity = '0';
    setTimeout(function () { if (bk.parentNode) { bk.parentNode.removeChild(bk); } if (bookingsChartRefresh) { bookingsChartRefresh(); } }, 220);
    showUndoBar(id);
  }

  function bindSwipe(row, bk, onDismiss) {
    var sx = 0, dx = 0, down = false, moved = false;
    var dir = document.documentElement.dir === 'rtl' ? 1 : -1;
    row.addEventListener('pointerdown', function (e) {
      down = true; moved = false; sx = e.clientX; dx = 0;
      try { row.setPointerCapture(e.pointerId); } catch (err) { /* not supported */ }
    });
    row.addEventListener('pointermove', function (e) {
      if (!down) { return; }
      dx = e.clientX - sx;
      if (!moved && Math.abs(dx) > 8) { moved = true; }
      if (moved) {
        bk.style.transition = 'none';
        bk.style.transform = 'translateX(' + dx + 'px)';
        bk.style.opacity = String(Math.max(0.35, 1 - Math.abs(dx) / 320));
      }
    });
    function end(commit) {
      if (!down) { return; }
      down = false;
      if (!moved) { return; }
      row._sw = true;
      setTimeout(function () { row._sw = false; }, 150);
      if (commit && dx * dir > 90) { onDismiss(); return; }
      bk.style.transition = 'transform .2s ease, opacity .2s ease';
      bk.style.transform = '';
      bk.style.opacity = '';
    }
    row.addEventListener('pointerup', function () { end(true); });
    row.addEventListener('pointercancel', function () { end(false); });
  }

  /* ---------- Bookings (accepted and finished stays) ---------- */
  var REQUEST_STATUSES = ['REQUESTED', 'DECLINED', 'EXPIRED'];

  async function loadMyBookings() {
    var all = await guard(function () { return rpc('my_bookings_v2'); });
    if (all === null) { return null; }
    if (all.some(function (b) { return !state.cache[b.listing_id]; })) {
      try { await fetchListings({ city: '', period: '', min: null, max: null }); } catch (e) { /* thumbnails are optional */ }
    }
    return all;
  }

  async function viewBookings() {
    ensureSwipeStyles();
    page('bookings', t('nav.bookings'), spinnerHtml());
    var all = await loadMyBookings();
    if (all === null) { return; }
    var rows = all.filter(function (b) { return REQUEST_STATUSES.indexOf(b.status) < 0; });
    var expired = {};
    var hostIds = [];
    rows.forEach(function (b) { if (b.my_role !== 'RENTER' && hostIds.indexOf(b.listing_id) < 0) { hostIds.push(b.listing_id); } });
    if (hostIds.length) {
      try {
        var lr = await state.sb.from('listings').select('id,status,first_rented_at').in('id', hostIds);
        (lr.data || []).forEach(function (l) { if (l.status === 'REMOVED' && l.first_rented_at) { expired[l.id] = true; } });
      } catch (e) { /* expiry styling is optional */ }
    }
    var dismissed = dismissedList();
    function visibleNow() {
      var d = dismissedList();
      return rows.filter(function (b) { return !(b.my_role !== 'RENTER' && expired[b.listing_id] && d.indexOf(b.id) >= 0); });
    }
    var visible = visibleNow();
    var html = visible.length ? visible.map(function (b) {
      var isRenter = b.my_role === 'RENTER';
      var exp = !isRenter && !!expired[b.listing_id];
      var done = b.status === 'COMPLETED' || b.status === 'RESOLVED';
      var actions = '';
      if (exp) {
        actions += '<button class="btn small" data-a="newlisting" data-id="' + esc(b.id) + '">' + esc(t('b.newListing')) + '</button>';
        actions += '<button class="btn small ghost" data-a="dismiss" data-id="' + esc(b.id) + '">' + esc(tf('b.dismiss', 'Dismiss', 'إخفاء')) + '</button>';
      }
      actions += '<button class="btn small ghost" data-a="chat" data-id="' + esc(b.id) + '">' + esc(t('b.chat')) + '</button>';
      if (isRenter && done) { actions += '<button class="btn small ghost" data-a="review" data-id="' + esc(b.id) + '">' + esc(t('b.review')) + '</button>'; }
      return '<div class="bk' + (exp ? ' exp' : '') + '"' + (exp ? ' data-bid="' + esc(b.id) + '"' : '') + '><div class="card lrow click' + (exp ? ' expired' : '') + '" data-tog="1">' + (exp ? '<span class="lth xx">✕</span>' : listingThumb(b.listing_id, b.listing_title)) +
        '<div class="lm"><span class="lt">' + esc(b.listing_title) + '</span><span class="ld">' + esc(shortDate(b.starts_on)) + '</span></div>' +
        '<span class="badge ' + (exp ? 'exp' : (b.status === 'ACCEPTED' ? '' : 'off')) + '">' + esc(exp ? tf('b.expired', 'Expired', 'منتهي') : t('b.status.' + b.status)) + '</span>' +
        '<b class="lr">' + esc(money(b.total_cents)) + '</b></div>' +
        '<div class="card bkmore' + (exp ? ' expired' : '') + '">' + (exp ? '<div class="wmx">' + esc(tf('b.expiredNote', 'Your listing has expired. Please make a new one.', 'انتهت صلاحية إعلانك. يرجى إنشاء إعلان جديد.')) + '</div>' : '') +
// end of part 4of7forappviews1
        '<div class="muted">' + esc(t('b.role.' + b.my_role)) + ' · ' + esc(b.other_party_name) + '</div>' +
        '<div class="muted">' + esc(t('b.dates', { a: fmtDate(b.starts_on), b: fmtDate(b.ends_on) })) + ' · ' + esc(b.units + ' ' + t('per.' + b.period)) + '</div>' +
        '<div>' + esc(t('l.total')) + ': <b>' + esc(money(b.total_cents)) + '</b></div>' +
        '<div class="row" style="margin-top:8px">' + actions + '</div></div></div>';
    }).join('') : emptyStateHtml('bookings');
        page('bookings', t('nav.bookings'), '<div class="card chartcard" id="bchart"></div>' + html + '<h2 style="margin-top:22px">' + esc(tf('a.title', 'Alerts', 'التنبيهات')) + '</h2><div id="alertsbox"></div>');
    paintAlerts();
    function drawBookingsChart() {
      mountChart('bchart', tf('b.chart', 'Bookings Over Time', 'الحجوزات عبر الزمن'), bookingsView(visibleNow()),
        function (v) { return countLabel(v, 'b'); },
        function (v) { return String(Math.round(v * 10) / 10); }, true);
    }
    drawBookingsChart();
    bookingsChartRefresh = drawBookingsChart;
        function alertLabel(a) {
      var bits = [];
      if (a.q) { bits.push('"' + a.q + '"'); }
      if (a.city) { bits.push(cityLabel(a.city)); }
      if (a.period) { bits.push(t('tab.' + a.period)); }
      if (a.min_cents != null || a.max_cents != null) { bits.push((a.min_cents != null ? money(a.min_cents) : '0') + ' - ' + (a.max_cents != null ? money(a.max_cents) : '\u221e')); }
      return bits.join(' \u00b7 ');
    }
    async function paintAlerts() {
      var rows2 = [];
      try { rows2 = await rpc('my_searches'); } catch (e) { rows2 = []; }
      var box = $('#alertsbox');
      if (!box) { return; }
      box.innerHTML = rows2.length ? rows2.map(function (a) {
        return '<div class="card spread"><span>' + esc(alertLabel(a)) + '</span><button class="btn small ghost" data-adel="' + esc(a.id) + '" type="button">' + esc(tf('a.del', 'Delete', 'حذف')) + '</button></div>';
      }).join('') : '<div class="empty-col">' + BELL_SVG + '<h3>' + esc(tf('a.none', 'No alerts yet', 'لا توجد تنبيهات بعد')) + '</h3><p class="muted">' + esc(tf('a.noneText', 'Search for something on Explore and tap Notify me. We will tell you when a new listing matches.', 'ابحث عن شيء في الاستكشاف واضغط نبهني. سنخبرك عند ظهور إعلان جديد يطابق بحثك.')) + '</p><button class="btn small" data-go="explore">' + esc(t('empty.explore')) + '</button></div>';
      $$('[data-adel]', box).forEach(function (b) {
        b.addEventListener('click', async function () {
          await guard(function () { return rpcVoid('delete_search', { p_id: b.getAttribute('data-adel') }); });
          paintAlerts();
        });
      });
    }
    $$('[data-tog]').forEach(function (r) {
      r.addEventListener('click', function () { if (r._sw) { r._sw = false; return; } r.parentNode.classList.toggle('open'); });
    });
    $$('.bk.exp').forEach(function (bk) {
      var row = bk.querySelector('[data-tog]');
      var bid = bk.getAttribute('data-bid');
      if (row && bid) { bindSwipe(row, bk, function () { dismissBooking(bid, bk); }); }
    });
    var byId = {};
    rows.forEach(function (b) { byId[b.id] = b; });
    $$('[data-a]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var a = btn.getAttribute('data-a'), id = btn.getAttribute('data-id'), b = byId[id];
                                                     if (a === 'dismiss') {
          dismissBooking(id, btn.closest('.bk'));
        } else if (a === 'newlisting') {
          go('create');
        } else if (a === 'chat') {
          go('chat', { id: id, title: b.listing_title, open: b.status === 'ACCEPTED' || b.status === 'ESCROW_HELD' || b.status === 'DISPUTED' });
        } else if (a === 'review') {
          go('review', { id: id, title: b.listing_title });
        }
      });
    });
  }

  /* ---------- Requests (waiting, declined and expired) ---------- */
  async function viewRequests() {
    ensureSwipeStyles();
    page('requests', t('nav.requests'), spinnerHtml());
    var all = await loadMyBookings();
    if (all === null) { return; }
    var rows = all.filter(function (b) { return REQUEST_STATUSES.indexOf(b.status) >= 0; });
    var offers = {};
    try { (await rpc('my_offers') || []).forEach(function (o) { offers[o.booking_id] = o; }); } catch (e) { /* totals are still correct */ }
    var waiting = rows.filter(function (b) { return b.my_role === 'HOST' && b.status === 'REQUESTED'; });
        function isDis(b) { return b.status === 'DECLINED' || b.status === 'EXPIRED'; }
    function visibleRows() { var d = dismissedList(); return rows.filter(function (b) { return !(isDis(b) && d.indexOf(b.id) >= 0); }); }
    var rest = visibleRows().filter(function (b) { return waiting.indexOf(b) < 0; });
    setRequestBadge(waiting.length);

            function rowHtml(b, open) {
      var host = b.my_role === 'HOST';
      var pending = b.status === 'REQUESTED';
      var declined = b.status === 'DECLINED';
                    var dis = isDis(b);
      var actions = '';
      var of = offers[b.id];
      var ofBox = of ? '<div class="ofnote"><div class="spread"><b>' + esc(t(host ? 'of.theirs' : 'of.yours')) + '</b><b>' + esc(money(of.offer_cents) + ' / ' + t('per.' + of.period)) + '</b></div>' +
        '<div class="muted">' + esc(t('of.listed', { p: money(of.listed_cents) + ' / ' + t('per.' + of.period), n: Math.round((1 - of.offer_cents / of.listed_cents) * 100) })) + '</div></div>' : '';
      if (host && pending) {
        actions += '<button class="btn small" data-rq="accept" data-id="' + esc(b.id) + '">' + icon('check') + esc(t(of ? 'of.accept' : 'rq.accept')) + '</button>' +
          '<button class="btn small ghost declinebtn" data-rq="decline" data-id="' + esc(b.id) + '">' + icon('ban') + esc(t('rq.decline')) + '</button>';
      }
      if (pending) { actions += '<button class="btn small ghost" data-rq="chat" data-id="' + esc(b.id) + '">' + esc(t('b.chat')) + '</button>'; }
                    if (dis) { actions += '<button class="btn small ghost" data-rq="dismiss" data-id="' + esc(b.id) + '">' + esc(tf('b.dismiss', 'Dismiss', 'إخفاء')) + '</button>'; }
            return '<div class="bk' + (open ? ' open' : '') + (dis ? ' exp' : '') + '"' + (dis ? ' data-bid="' + esc(b.id) + '"' : '') + '><div class="card lrow click' + (declined ? ' expired' : '') + '" data-tog="1">' + listingThumb(b.listing_id, b.listing_title) +
        '<div class="lm"><span class="lt">' + esc(b.listing_title) + '</span><span class="ld">' + esc(shortDate(b.starts_on)) + '</span></div>' +
        '<span class="badge ' + (pending ? '' : (declined ? 'exp' : 'off')) + '">' + esc(t('b.status.' + b.status)) + '</span>' +
        '<b class="lr">' + esc(money(b.total_cents)) + '</b></div>' +
        '<div class="card bkmore' + (declined ? ' expired' : '') + '">' +
        '<div class="muted">' + esc(t(host ? 'rq.from' : 'rq.to')) + ': ' + esc(b.other_party_name) + '</div>' +
        '<div class="muted">' + esc(t('b.dates', { a: fmtDate(b.starts_on), b: fmtDate(b.ends_on) })) + ' · ' + esc(b.units + ' ' + t('per.' + b.period)) + '</div>' +
        '<div>' + esc(t('l.total')) + ': <b>' + esc(money(b.total_cents)) + '</b></div>' + ofBox +
        (pending && b.expires_at ? '<div class="muted">' + esc(t('rq.respondBy', { d: fmtDateTime(b.expires_at) })) + '</div>' : '') +
        (actions ? '<div class="row" style="margin-top:8px">' + actions + '</div>' : '') + '</div></div>';
    }

    var html = '';
    if (waiting.length) { html += '<h2>' + esc(t('rq.waiting')) + '</h2>' + waiting.map(function (b) { return rowHtml(b, true); }).join(''); }
    if (!waiting.length && !rest.length) { html = emptyStateHtml('requests'); } else html += '<h2>' + esc(t('rq.mine')) + '</h2>' + (rest.length ? rest.map(function (b) { return rowHtml(b, false); }).join('') : '<p class="muted">' + esc(t('rq.none')) + '</p>');
    page('requests', t('nav.requests'), '<div class="card chartcard" id="qchart"></div>' + html);
        function drawReqChart() {
      mountChart('qchart', tf('rq.chart', 'Requests Over Time', 'الطلبات عبر الزمن'), bookingsView(visibleRows()),
        function (v) { return countLabel(v, 'rq'); },
        function (v) { return String(Math.round(v * 10) / 10); }, true);
    }
    drawReqChart();
    bookingsChartRefresh = drawReqChart;
    $$('[data-tog]').forEach(function (r) {
      r.addEventListener('click', function () { if (r._sw) { r._sw = false; return; } r.parentNode.classList.toggle('open'); });
    });
    $$('.bk.exp').forEach(function (bk) {
      var row = bk.querySelector('[data-tog]');
      var bid = bk.getAttribute('data-bid');
      if (row && bid) { bindSwipe(row, bk, function () { dismissBooking(bid, bk); }); }
    });
    var byId = {};
    rows.forEach(function (b) { byId[b.id] = b; });
    $$('[data-rq]').forEach(function (btn) {
      btn.addEventListener('click', async function () {
        var act = btn.getAttribute('data-rq'), id = btn.getAttribute('data-id'), b = byId[id];
        if (act === 'accept') {
          if (!window.confirm(t('rq.acceptAsk'))) { return; }
          var ok = await guard(function () { return rpcVoid('accept_request', { p_booking_id: id }); });
          if (ok !== null) { toast(t('rq.accepted')); state.cache = {}; viewRequests(); }
        } else if (act === 'decline') {
          if (!window.confirm(t('rq.declineAsk'))) { return; }
          var ok2 = await guard(function () { return rpcVoid('decline_request', { p_booking_id: id }); });
          if (ok2 !== null) { toast(t('rq.declined')); viewRequests(); }
                } else if (act === 'dismiss') {
          dismissBooking(id, btn.closest('.bk'));
        } else if (act === 'chat') {
          go('chat', { id: id, title: b.listing_title, open: true });
          
        }
      });
    });
  }

  /* ---------- Legal links, sign-up agreement, empty states, count labels ---------- */
  var MORE_I18N = {
    en: {
             'auth.agreeText': 'I have read and agree to the {terms}, the {privacy} and the {refund}, and I confirm that I am 18 or older.',
      'auth.terms': 'Terms of Service',
      'auth.privacy': 'Privacy Policy',
      'auth.refund': 'Refund Policy',
      'auth.guidelines': 'Community Guidelines',
      'p.legal': 'Legal',
      'rq.emptyTitle': 'No requests yet',
      'rq.emptyText': 'When someone asks to book your listing, or you ask to book one, it shows up here.',
      'b.emptyTitle': 'No bookings yet',
      'b.emptyText': 'Accepted and finished stays show up here.',
      'empty.explore': 'Explore listings'
    },
    ar: {
      'auth.agreeText': 'أقر بأنني قرأت ووافقت على {terms} و{privacy} و{refund}، وأؤكد أن عمري 18 عامًا أو أكثر.',
      'auth.terms': 'شروط الخدمة',
      'auth.privacy': 'سياسة الخصوصية',
      'auth.refund': 'سياسة الاسترداد',
      'auth.guidelines': 'إرشادات المجتمع',
      'p.legal': 'قانوني',
      'rq.emptyTitle': 'لا توجد طلبات بعد',
      'rq.emptyText': 'عندما يطلب أحد حجز إعلانك، أو تطلب أنت حجز إعلان، سيظهر هنا.',
      'b.emptyTitle': 'لا توجد حجوزات بعد',
      'b.emptyText': 'تظهر هنا الإقامات المقبولة والمنتهية.',
      'empty.explore': 'تصفح الإعلانات'
    }
  };

  function addMoreI18n() {
    if (typeof I18N === 'undefined') { return false; }
    Object.keys(MORE_I18N).forEach(function (l) {
      I18N[l] = I18N[l] || {};
      Object.keys(MORE_I18N[l]).forEach(function (k) { I18N[l][k] = MORE_I18N[l][k]; });
    });
    return true;
  }
  if (!addMoreI18n()) {
    window.addEventListener('DOMContentLoaded', addMoreI18n);
    window.addEventListener('load', addMoreI18n);
  }

  function ensureLegalStyles() {
    if (document.getElementById('legalStyles')) { return; }
    var st = document.createElement('style');
    st.id = 'legalStyles';
    st.textContent = [
      'input[type=date]{direction:ltr;text-align:left}',
      '.agree{display:flex;align-items:flex-start;gap:10px;margin:14px 0 4px;padding:10px 12px;border:1px solid rgba(128,128,128,.35);border-radius:12px;font-size:13px;line-height:1.5;cursor:pointer}',
      '.agree input{flex:0 0 20px;width:20px;min-width:20px;height:20px;margin:2px 0 0;padding:0;accent-color:#14b8a6}',
      '.agree a{color:#14b8a6;font-weight:600;text-decoration:underline}',
      '.btn:disabled{opacity:.5;cursor:not-allowed}',
      '.empty-col{display:flex;flex-direction:column;align-items:center;text-align:center;padding:34px 16px;margin:12px 6px;border:2px dashed rgba(128,128,128,.35);border-radius:16px}',
      '.empty-col svg{width:56px;height:56px;opacity:.55;margin-bottom:10px}',
      '.empty-col h3{margin:0 0 4px}',
      '.empty-col .btn{margin-top:14px}',
      '.legal-links{display:flex;flex-wrap:wrap;gap:8px 18px}',
      '.legal-links a{color:inherit;text-decoration:underline;font-size:14px}'
    ].join('');
    document.head.appendChild(st);
  }
  ensureLegalStyles();

  function legalLink(file, key) {
    return '<a href="' + (lang === 'ar' ? file.replace('.html', '-ar.html') : file) + '" target="_blank" rel="noopener">' + esc(t(key)) + '</a>';
  }

  function legalAgreeHtml() {
    return '<label class="agree"><input type="checkbox" id="agree"><span>' +
      t('auth.agreeText', { terms: legalLink('terms.html', 'auth.terms'), privacy: legalLink('privacy.html', 'auth.privacy'), refund: legalLink('refund.html', 'auth.refund') }) +
      '</span></label>';
  }

  function legalLinksHtml() {
    return '<div class="card"><b>' + esc(t('p.legal')) + '</b><div class="legal-links" style="margin-top:8px">' +
      legalLink('terms.html', 'auth.terms') + legalLink('privacy.html', 'auth.privacy') +
      legalLink('refund.html', 'auth.refund') + legalLink('guidelines.html', 'auth.guidelines') + '</div></div>';
  }

  function countLabel(v, kind) {
    var one = kind === 'rq' ? tf('rq.unit1', 'request', 'طلب') : tf('b.unit1', 'booking', 'حجز');
    var many = kind === 'rq' ? tf('rq.unit', 'requests', 'طلبات') : tf('b.unit', 'bookings', 'حجوزات');
    return v + ' ' + (v === 1 ? one : many);
  }

  var BELL_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>';
  var CAL_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>';
// end of part 5of7forappviews1
      
  function emptyStateHtml(kind) {
    var req = kind === 'requests';
    var art = req ? INBOX_SVG.replace(' width="26" height="26"', '') : CAL_SVG;
    return '<div class="empty-col">' + art + '<h3>' + esc(t(req ? 'rq.emptyTitle' : 'b.emptyTitle')) + '</h3>' +
      '<p class="muted">' + esc(t(req ? 'rq.emptyText' : 'b.emptyText')) + '</p>' +
      '<button class="btn small" data-go="explore">' + esc(t('empty.explore')) + '</button></div>';
  }

  app.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-go]') : null;
    if (b) { go(b.getAttribute('data-go')); }
  });

          /* ---------- Top bar actions, activity dot, sign-up screen and phone texts ---------- */
  var NEW2_I18N = {
    en: {
      'auth.welcome': 'Welcome to Luplex',
      'auth.tagline': 'Find and list places to rent across Egypt.',
      'auth.or': 'or',
      'phone.title': 'Add your phone number',
      'phone.text': 'To list a place you need a phone number on your account. Renters see it only after you accept their request.',
      'phone.label': 'Phone number',
      'phone.save': 'Save and continue',
      'phone.saved': 'Phone number saved.',
      'err.PHONE_REQUIRED': 'Add your phone number to list a place.',
      'err.INVALID_PHONE': 'Enter a valid phone number with the country code.',
      'err.PHONE_TAKEN': 'This phone number is already used by another account.',
      'act.title': 'Activity',
      'act.none': 'No activity yet',
      'act.noneText': 'When someone saves your listing, you will see it here.',
      'act.save1': '1 save',
      'act.saveN': '{n} saves',
      'act.new': '{n} new',
      'top.add': 'List a place',
      'top.activity': 'Activity'
    },
    ar: {
      'auth.welcome': 'مرحبًا بك في Luplex',
      'auth.tagline': 'ابحث عن أماكن للإيجار في مصر أو اعرض مكانك.',
      'auth.or': 'أو',
      'phone.title': 'أضف رقم هاتفك',
      'phone.text': 'لعرض مكان تحتاج إلى رقم هاتف في حسابك. لا يراه المستأجرون إلا بعد قبولك لطلبهم.',
      'phone.label': 'رقم الهاتف',
      'phone.save': 'حفظ ومتابعة',
      'phone.saved': 'تم حفظ رقم الهاتف.',
      'err.PHONE_REQUIRED': 'أضف رقم هاتفك لعرض مكان.',
      'err.INVALID_PHONE': 'أدخل رقم هاتف صحيحًا مع كود الدولة.',
      'err.PHONE_TAKEN': 'رقم الهاتف هذا مستخدم في حساب آخر.',
      'act.title': 'النشاط',
      'act.none': 'لا يوجد نشاط بعد',
      'act.noneText': 'عندما يحفظ أحد إعلانك، سيظهر هنا.',
      'act.save1': 'حفظ واحد',
      'act.saveN': '{n} حفظ',
      'act.new': '{n} جديد',
      'top.add': 'إضافة إعلان',
      'top.activity': 'النشاط'
    }
  };

  function addNew2I18n() {
    if (typeof I18N === 'undefined') { return false; }
    Object.keys(NEW2_I18N).forEach(function (l) {
      I18N[l] = I18N[l] || {};
      Object.keys(NEW2_I18N[l]).forEach(function (k) { I18N[l][k] = NEW2_I18N[l][k]; });
    });
    return true;
  }
  if (!addNew2I18n()) {
    window.addEventListener('DOMContentLoaded', addNew2I18n);
    window.addEventListener('load', addNew2I18n);
  }

  function ensureAuthStyles() {
    if (document.getElementById('authStyles')) { return; }
    var st = document.createElement('style');
    st.id = 'authStyles';
    st.textContent = [
      '.top .row{display:flex;align-items:center;gap:8px;width:100%}',
      '.authwrap a{color:var(--accent2)}',
      '.top .row h1{flex:1;min-width:0}',
      '.topactions{display:flex;align-items:center;gap:14px;margin-inline-start:auto}',
      '.topbtn{position:relative;background:none;border:0;padding:6px;color:inherit;cursor:pointer;line-height:0;-webkit-tap-highlight-color:transparent}',
      '.topbtn svg{width:27px;height:27px}',
      '.topbtn:active{opacity:.55}',
      '.actdot{position:absolute;top:2px;inset-inline-end:2px;width:11px;height:11px;border-radius:50%;background:#FF3040}',
      '.lrow .li.hot{background:rgba(255,48,64,.14);color:#FF3040}',
      '.newpill{flex:0 0 auto;background:#FF3040;color:#ffffff;font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;white-space:nowrap}',
      '.authwrap{max-width:420px;margin:0 auto;padding:6px 4px 30px}',
      '.authtop{display:flex;justify-content:flex-end;align-items:center;gap:8px}',
      '.authhero{display:flex;justify-content:center;margin:4px 0 6px}',
      '.authhero svg{width:78%;max-width:250px;height:auto}',
      '.authwrap h1{text-align:center;margin:6px 0 4px}',
      '.authsub{text-align:center;margin:0 0 18px}',
      '.author{display:flex;align-items:center;gap:12px;margin:16px 0 4px;font-size:13px;opacity:.7}',
      '.author:before,.author:after{content:"";flex:1;height:1px;background:rgba(128,128,128,.4)}',
      '#phone{direction:ltr;text-align:left}'
    ].join('');
              document.head.appendChild(st);
  }
  ensureAuthStyles();

  var LUPLEX_ART = '<svg viewBox="0 0 260 210" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true"><ellipse cx="130" cy="190" rx="84" ry="9" fill="#128" opacity=".10"/><circle cx="130" cy="106" r="88" fill="#14b8a6" opacity=".10"/><circle cx="130" cy="106" r="62" fill="#14b8a6" opacity=".12"/><rect x="156" y="52" width="14" height="26" rx="3" fill="#0f766e"/><rect x="76" y="98" width="108" height="76" rx="12" fill="#14b8a6"/><path d="M64 106 L130 52 L196 106" fill="none" stroke="#0f766e" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><rect x="114" y="124" width="32" height="50" rx="9" fill="#0f766e"/><circle cx="138" cy="150" r="3" fill="#f18e4d"/><rect x="86" y="113" width="22" height="20" rx="6" fill="#fff" opacity=".93"/><rect x="152" y="113" width="22" height="20" rx="6" fill="#fff" opacity=".93"/><path d="M60 24c-11 0-19 8-19 18 0 13 19 28 19 28s19-15 19-28c0-10-8-18-19-18z" fill="#f18e4d"/><circle cx="60" cy="42" r="7" fill="#fff"/><g transform="translate(206 156) rotate(-35)"><circle cx="0" cy="0" r="13" fill="none" stroke="#f18e4d" stroke-width="7"/><path d="M13 0H46M36 0v11M44 0v8" fill="none" stroke="#f18e4d" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g><path d="M214 40v14M207 47h14" stroke="#d4a24b" stroke-width="4" stroke-linecap="round"/><circle cx="34" cy="120" r="4" fill="#d4a24b"/><circle cx="226" cy="100" r="3" fill="#14b8a6" opacity=".7"/></svg>';
  var PLUS_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 8v8M8 12h8"/></svg>';
  var HEART_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>';
  var HEART_FILL = '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M12 21l-7-7c-1.5-1.45-3-3.2-3-5.5A5.5 5.5 0 0 1 7.5 3c1.76 0 3 .5 4.5 2 1.5-1.5 2.74-2 4.5-2A5.5 5.5 0 0 1 22 8.5c0 2.3-1.5 4.05-3 5.5z"/></svg>';
  var GOOGLE_BTN_HTML = '<button class="btn" id="gbtn" style="width:100%;background:#ffffff;color:#1f1f1f;border:1px solid #747775;gap:12px"><svg style="width:20px;height:20px;flex:0 0 auto" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.7 12.3c0-.8-.1-1.6-.2-2.4H12v4.5h6.6c-.3 1.5-1.1 2.8-2.4 3.6v3h3.9c2.3-2.1 3.6-5.2 3.6-8.7z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-3l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.2 0-5.8-2.1-6.8-5H1.2v3.1C3.2 21.3 7.3 24 12 24z"/><path fill="#FBBC05" d="M5.2 14.2c-.2-.7-.4-1.4-.4-2.2s.2-1.5.4-2.2V6.7H1.2C.4 8.3 0 10.1 0 12s.4 3.7 1.2 5.3l4-3.1z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C17.9 1.2 15.2 0 12 0 7.3 0 3.2 2.7 1.2 6.7l4 3.1c1-2.9 3.6-5 6.8-5z"/></svg><span>' + '%GOOGLE%' + '</span></button>';

  function topActionsHtml() {
    return '<div class="topactions">' +
      '<button class="topbtn" data-go="create" aria-label="' + esc(t('top.add')) + '">' + PLUS_SVG + '</button>' +
      '<button class="topbtn" data-go="activity" aria-label="' + esc(t('top.activity')) + '">' + HEART_SVG + (state.newSaves > 0 ? '<i class="actdot"></i>' : '') + '</button>' +
      '</div>';
  }

  function seenKey() { return 'luplex_activity_seen_' + (state.user ? state.user.id : ''); }
  function getSeen() { try { return localStorage.getItem(seenKey()) || null; } catch (e) { return null; } }
  function setSeen(v) { try { localStorage.setItem(seenKey(), v); } catch (e) { /* storage unavailable */ } }

  function setActivityDot(n) {
    state.newSaves = n;
    var b = $('[data-go="activity"]');
    if (!b) { return; }
    var old = b.querySelector('.actdot');
    if (old) { old.parentNode.removeChild(old); }
    if (n > 0) { b.insertAdjacentHTML('beforeend', '<i class="actdot"></i>'); }
  }

  async function refreshActivityDot() {
    try {
      var since = getSeen();
      if (!since) { since = new Date().toISOString(); setSeen(since); }
      setActivityDot(Number(await rpc('new_saves_count', { p_since: since })) || 0);
        } catch (e) { /* the dot is optional */ }
  }

  function hasPhone() {
    return !!(state.profile && state.profile.phone && String(state.profile.phone).trim() !== '');
  }

  /* ---------- New sign-up / log-in screen, phone screen and activity page ---------- */
  function googleButtonHtml() {
    return GOOGLE_BTN_HTML.replace('%GOOGLE%', esc(t('auth.google')));
  }

  function viewAuth() {
    ensureAuthStyles();
    var ar = lang === 'ar';
    app.innerHTML =
      '<div class="authwrap" style="min-height:calc(100vh - 40px);display:flex;flex-direction:column">' +
      '<div class="authtop">' + themeButtonHtml('themeA') + '<button class="btn small ghost" id="langBtn">' + (ar ? 'EN' : 'عربي') + '</button></div>' +
      '<div style="flex:1;display:flex;flex-direction:column;justify-content:center">' +
      '<div class="authhero">' + LUPLEX_ART + '</div>' +
      '<h1 style="text-align:center">' + esc(t('auth.welcome')) + '</h1>' +
      '<p class="muted authsub" style="text-align:center">' + esc(ar ? 'اعثر على مكانك القادم في مصر.' : 'Find your next place in Egypt.') + '</p></div>' +
      googleButtonHtml().replace('style="', 'style="min-height:54px;border-radius:999px;') +
      '<p class="muted" style="text-align:center;font-size:12px;line-height:1.7;margin:14px 8px 8px">' +
      (ar ? 'بالمتابعة فإنك توافق على ' : 'By continuing you agree to the ') + legalLink('terms.html', 'auth.terms') + (ar ? ' و' : ', ') + legalLink('privacy.html', 'auth.privacy') + (ar ? ' و' : ' and ') + legalLink('refund.html', 'auth.refund') + '.</p></div>';
    $('#langBtn').addEventListener('click', function () { setLang(ar ? 'en' : 'ar'); viewAuth(); });
    $('#themeA').addEventListener('click', function () { toggleTheme(); viewAuth(); });
    $('#gbtn').addEventListener('click', async function () {
      var g = await state.sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin + window.location.pathname } });
      if (g.error) { toast(g.error.message); }
    });
  }

// end of part 6of7forappviews1


  function viewPhone() {
    ensureAuthStyles();
    page('explore', t('phone.title'),
      '<div class="authwrap"><div class="authhero">' + LUPLEX_ART + '</div>' +
      '<p class="muted authsub">' + esc(t('phone.text')) + '</p>' +
      '<label>' + esc(t('phone.label')) + '</label><input id="phone" type="tel" autocomplete="tel" placeholder="+20…">' +
      '<div class="sp"></div><button class="btn" id="phsave" style="width:100%">' + esc(t('phone.save')) + '</button></div>', true);
    $('#phsave').addEventListener('click', async function () {
      var raw = $('#phone').value.replace(/[\s()-]/g, '');
      if (!/^\+?[0-9]{7,15}$/.test(raw)) { lxShake('#phone'); toast(t('err.INVALID_PHONE')); return; }
      var btn = $('#phsave');
      btn.disabled = true;
      var ok = await guard(function () { return rpcVoid('set_my_phone', { p_phone: raw }); });
      if (ok === null) { btn.disabled = false; return; }
      state.profile.phone = raw;
      toast(t('phone.saved'));
      viewCreate();
    });
  }

  async function viewActivity() {
    ensureChartStyles();
    ensureAuthStyles();
    page('activity', t('act.title'), spinnerHtml(), true);
    var since = getSeen() || new Date().toISOString();
    var rows = await guard(function () { return rpc('activity_summary', { p_since: since }); });
    if (rows === null) { return; }
    setSeen(rows.length && rows[0].as_of ? rows[0].as_of : new Date().toISOString());
    setActivityDot(0);
    var html = rows.length ? rows.map(function (r) {
      var isNew = Number(r.new_saves) > 0;
      return '<div class="card lrow click" data-act="' + esc(r.listing_id) + '"><span class="li' + (isNew ? ' hot' : '') + '">' + HEART_FILL + '</span>' +
        '<div class="lm"><span class="lt">' + esc(r.listing_title) + '</span><span class="ld">' + esc(Number(r.total_saves) === 1 ? t('act.save1') : t('act.saveN', { n: r.total_saves })) + '</span></div>' +
        (isNew ? '<span class="newpill">' + esc(t('act.new', { n: r.new_saves })) + '</span>' : '') + '</div>';
    }).join('') : '<div class="empty-col">' + HEART_SVG + '<h3>' + esc(t('act.none')) + '</h3><p class="muted">' + esc(t('act.noneText')) + '</p></div>';
    page('activity', t('act.title'), html, true);
    $$('[data-act]').forEach(function (c) {
      c.addEventListener('click', async function () {
        try { await fetchListings({ city: '', period: '', min: null, max: null }); } catch (e) { toast(errMsg(e)); }
        go('listing', { id: c.getAttribute('data-act') });
      });
    });
  }

  /* ---------- Chat ---------- */
  function ensureChatStyles() {
    if (document.getElementById('lx-chat-css')) { return; }
    var st = document.createElement('style');
    st.id = 'lx-chat-css';
    st.textContent = [
      '#msgs.wa{display:flex;flex-direction:column;padding:14px 10px 18px;margin:6px -4px 0;border-radius:18px;min-height:46vh;background-color:var(--bg);background-color:color-mix(in srgb,var(--accent2) 8%,var(--bg));background-image:radial-gradient(color-mix(in srgb,var(--text) 9%,transparent) 1.3px,transparent 1.5px);background-size:22px 22px}',
      '.wab{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:flex-end;column-gap:10px;max-width:80%;padding:7px 11px 6px;border-radius:16px;font-size:15px;line-height:1.4;overflow-wrap:anywhere;box-shadow:0 1px 1px rgba(0,0,0,.1);margin-top:2px}',
      '.wab.in{align-self:flex-start;background:var(--card);color:var(--text);border:1px solid var(--border)}',
      '.wab.out{align-self:flex-end;background:var(--accent2);color:var(--on-accent2)}',
      '.wab.first{margin-top:9px}',
      '.wab.in.first{border-start-start-radius:5px}',
      '.wab.out.first{border-start-end-radius:5px}',
      '.wam{flex:0 1 auto;max-width:100%;white-space:pre-wrap;unicode-bidi:plaintext}',
      '.wat{flex:0 0 auto;font-size:11px;opacity:.7;line-height:1;margin-top:4px}',
      '.wad{align-self:center;margin:12px 0 6px;padding:4px 12px;border-radius:12px;font-size:12px;background:var(--card);border:1px solid var(--border);color:var(--muted)}',
      '#composer{position:sticky;bottom:calc(74px + env(safe-area-inset-bottom));padding:8px 0 4px;background:linear-gradient(to top,var(--bg) 70%,transparent)}',
      '.wacomp{display:flex;gap:8px;align-items:center}',
      '.wacomp input{flex:1;min-width:0;border-radius:24px;padding:12px 16px;background:var(--card);border:1px solid var(--border);color:var(--text);font-size:16px}',
      '.wasend{flex:none;width:46px;height:46px;border-radius:50%;border:0;background:var(--accent2);color:var(--on-accent2);display:flex;align-items:center;justify-content:center;cursor:pointer}',
      '.wasend svg{width:22px;height:22px}',
      '[dir=rtl] .wasend svg{transform:scaleX(-1)}',
      'body.chatmode{overflow:hidden}',
      'body.chatmode nav{display:none}',
      'body.chatmode #app{display:flex;flex-direction:column;height:100dvh;padding:10px 14px 0;box-sizing:border-box;overflow:hidden}',
      'body.chatmode .top{flex:0 0 auto}',
      'body.chatmode #backBtn + h1{font-size:19px;-webkit-line-clamp:1}',
      'body.chatmode #msgs{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;margin-bottom:0}',
      'body.chatmode #msgs.wa{min-height:0}',
      'body.chatmode #composer{flex:0 0 auto;position:static;background:none;padding:8px 0 calc(10px + env(safe-area-inset-bottom))}',
      '.chat-none{display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;gap:10px;color:var(--muted);text-align:center;padding:24px}',
      'body.chatmode::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20width%3D%22300%22%20height%3D%22300%22%20fill%3D%22none%22%20stroke%3D%22%238a5a44%22%20stroke-width%3D%221.25%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cg%20transform%3D%22translate%2821%2020%29%20rotate%28-25%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2821%20-280%29%20rotate%28-25%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2821%20320%29%20rotate%28-25%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-279%2020%29%20rotate%28-25%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-279%20-280%29%20rotate%28-25%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-279%20320%29%20rotate%28-25%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Ccircle%20cx%3D%2246%22%20cy%3D%2243%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%2878%2020%29%20rotate%28-22%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M2%204v16M2%208h18a2%202%200%200%201%202%202v10M2%2017h20M6%208v9%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2878%20-280%29%20rotate%28-22%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M2%204v16M2%208h18a2%202%200%200%201%202%202v10M2%2017h20M6%208v9%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2878%20320%29%20rotate%28-22%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M2%204v16M2%208h18a2%202%200%200%201%202%202v10M2%2017h20M6%208v9%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-222%2020%29%20rotate%28-22%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M2%204v16M2%208h18a2%202%200%200%201%202%202v10M2%2017h20M6%208v9%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-222%20-280%29%20rotate%28-22%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M2%204v16M2%208h18a2%202%200%200%201%202%202v10M2%2017h20M6%208v9%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-222%20320%29%20rotate%28-22%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M2%204v16M2%208h18a2%202%200%200%201%202%202v10M2%2017h20M6%208v9%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22103%22%20cy%3D%2243%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28126%2020%29%20rotate%28-19%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M10%202v2M14%202v2M6%202v2M16%208a1%201%200%200%201%201%201v8a4%204%200%200%201-4%204H7a4%204%200%200%201-4-4V9a1%201%200%200%201%201-1h14a4%204%200%201%201%200%208h-1%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28126%20-280%29%20rotate%28-19%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M10%202v2M14%202v2M6%202v2M16%208a1%201%200%200%201%201%201v8a4%204%200%200%201-4%204H7a4%204%200%200%201-4-4V9a1%201%200%200%201%201-1h14a4%204%200%201%201%200%208h-1%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28126%20320%29%20rotate%28-19%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M10%202v2M14%202v2M6%202v2M16%208a1%201%200%200%201%201%201v8a4%204%200%200%201-4%204H7a4%204%200%200%201-4-4V9a1%201%200%200%201%201-1h14a4%204%200%201%201%200%208h-1%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-174%2020%29%20rotate%28-19%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M10%202v2M14%202v2M6%202v2M16%208a1%201%200%200%201%201%201v8a4%204%200%200%201-4%204H7a4%204%200%200%201-4-4V9a1%201%200%200%201%201-1h14a4%204%200%201%201%200%208h-1%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-174%20-280%29%20rotate%28-19%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M10%202v2M14%202v2M6%202v2M16%208a1%201%200%200%201%201%201v8a4%204%200%200%201-4%204H7a4%204%200%200%201-4-4V9a1%201%200%200%201%201-1h14a4%204%200%201%201%200%208h-1%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-174%20320%29%20rotate%28-19%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M10%202v2M14%202v2M6%202v2M16%208a1%201%200%200%201%201%201v8a4%204%200%200%201-4%204H7a4%204%200%200%201-4-4V9a1%201%200%200%201%201-1h14a4%204%200%201%201%200%208h-1%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22151%22%20cy%3D%2243%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28174%2020%29%20rotate%28-16%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M12%202v2M12%2020v2M4.900%204.900l1.400%201.400M17.700%2017.700l1.400%201.400M2%2012h2M20%2012h2M6.300%2017.700l-1.400%201.400M19.100%204.900l-1.400%201.400%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28174%20-280%29%20rotate%28-16%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M12%202v2M12%2020v2M4.900%204.900l1.400%201.400M17.700%2017.700l1.400%201.400M2%2012h2M20%2012h2M6.300%2017.700l-1.400%201.400M19.100%204.900l-1.400%201.400%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28174%20320%29%20rotate%28-16%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M12%202v2M12%2020v2M4.900%204.900l1.400%201.400M17.700%2017.700l1.400%201.400M2%2012h2M20%2012h2M6.300%2017.700l-1.400%201.400M19.100%204.900l-1.400%201.400%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-126%2020%29%20rotate%28-16%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M12%202v2M12%2020v2M4.900%204.900l1.400%201.400M17.700%2017.700l1.400%201.400M2%2012h2M20%2012h2M6.300%2017.700l-1.400%201.400M19.100%204.900l-1.400%201.400%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-126%20-280%29%20rotate%28-16%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M12%202v2M12%2020v2M4.900%204.900l1.400%201.400M17.700%2017.700l1.400%201.400M2%2012h2M20%2012h2M6.300%2017.700l-1.400%201.400M19.100%204.900l-1.400%201.400%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-126%20320%29%20rotate%28-16%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M12%202v2M12%2020v2M4.900%204.900l1.400%201.400M17.700%2017.700l1.400%201.400M2%2012h2M20%2012h2M6.300%2017.700l-1.400%201.400M19.100%204.900l-1.400%201.400%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22199%22%20cy%3D%2243%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28222%2020%29%20rotate%28-13%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28222%20-280%29%20rotate%28-13%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28222%20320%29%20rotate%28-13%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-78%2020%29%20rotate%28-13%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-78%20-280%29%20rotate%28-13%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-78%20320%29%20rotate%28-13%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22247%22%20cy%3D%2243%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28279%2020%29%20rotate%28-10%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M2%204v16M2%208h18a2%202%200%200%201%202%202v10M2%2017h20M6%208v9%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28279%20-280%29%20rotate%28-10%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M2%204v16M2%208h18a2%202%200%200%201%202%202v10M2%2017h20M6%208v9%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28279%20320%29%20rotate%28-10%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M2%204v16M2%208h18a2%202%200%200%201%202%202v10M2%2017h20M6%208v9%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-21%2020%29%20rotate%28-10%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M2%204v16M2%208h18a2%202%200%200%201%202%202v10M2%2017h20M6%208v9%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-21%20-280%29%20rotate%28-10%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M2%204v16M2%208h18a2%202%200%200%201%202%202v10M2%2017h20M6%208v9%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-21%20320%29%20rotate%28-10%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M2%204v16M2%208h18a2%202%200%200%201%202%202v10M2%2017h20M6%208v9%22/%3E%3C/g%3E%3Ccircle%20cx%3D%224%22%20cy%3D%2243%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%2850%2075%29%20rotate%2812%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M8%202h8l4%2010H4zM12%2012v6M8%2022v-1a3%203%200%200%201%203-3h2a3%203%200%200%201%203%203v1z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2850%20-225%29%20rotate%2812%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M8%202h8l4%2010H4zM12%2012v6M8%2022v-1a3%203%200%200%201%203-3h2a3%203%200%200%201%203%203v1z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2850%20375%29%20rotate%2812%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M8%202h8l4%2010H4zM12%2012v6M8%2022v-1a3%203%200%200%201%203-3h2a3%203%200%200%201%203%203v1z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-250%2075%29%20rotate%2812%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M8%202h8l4%2010H4zM12%2012v6M8%2022v-1a3%203%200%200%201%203-3h2a3%203%200%200%201%203%203v1z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-250%20-225%29%20rotate%2812%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M8%202h8l4%2010H4zM12%2012v6M8%2022v-1a3%203%200%200%201%203-3h2a3%203%200%200%201%203%203v1z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-250%20375%29%20rotate%2812%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M8%202h8l4%2010H4zM12%2012v6M8%2022v-1a3%203%200%200%201%203-3h2a3%203%200%200%201%203%203v1z%22/%3E%3C/g%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2298%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%2898%2075%29%20rotate%2815%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%202v4M16%202v4M3%2010h18%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2898%20-225%29%20rotate%2815%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%202v4M16%202v4M3%2010h18%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2898%20375%29%20rotate%2815%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%202v4M16%202v4M3%2010h18%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-202%2075%29%20rotate%2815%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%202v4M16%202v4M3%2010h18%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-202%20-225%29%20rotate%2815%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%202v4M16%202v4M3%2010h18%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-202%20375%29%20rotate%2815%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%202v4M16%202v4M3%2010h18%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22123%22%20cy%3D%2298%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28146%2075%29%20rotate%2818%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%203l2.800%205.700%206.200.900-4.500%204.400%201.100%206.200L12%2017.300l-5.600%202.900%201.100-6.200L3%209.600l6.200-.900z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28146%20-225%29%20rotate%2818%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%203l2.800%205.700%206.200.900-4.500%204.400%201.100%206.200L12%2017.300l-5.600%202.900%201.100-6.200L3%209.600l6.200-.900z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28146%20375%29%20rotate%2818%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%203l2.800%205.700%206.200.900-4.500%204.400%201.100%206.200L12%2017.300l-5.600%202.900%201.100-6.200L3%209.600l6.200-.900z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-154%2075%29%20rotate%2818%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%203l2.800%205.700%206.200.900-4.500%204.400%201.100%206.200L12%2017.300l-5.600%202.900%201.100-6.200L3%209.600l6.200-.900z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-154%20-225%29%20rotate%2818%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%203l2.800%205.700%206.200.900-4.500%204.400%201.100%206.200L12%2017.300l-5.600%202.900%201.100-6.200L3%209.600l6.200-.900z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-154%20375%29%20rotate%2818%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%203l2.800%205.700%206.200.900-4.500%204.400%201.100%206.200L12%2017.300l-5.600%202.900%201.100-6.200L3%209.600l6.200-.900z%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22171%22%20cy%3D%2298%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28203%2075%29%20rotate%2821%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%227.500%22%20cy%3D%2215.500%22%20r%3D%224.500%22/%3E%3Cpath%20d%3D%22M10.700%2012.300L20%203M16%207l3%203M13.500%209.500l2%202%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28203%20-225%29%20rotate%2821%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%227.500%22%20cy%3D%2215.500%22%20r%3D%224.500%22/%3E%3Cpath%20d%3D%22M10.700%2012.300L20%203M16%207l3%203M13.500%209.500l2%202%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28203%20375%29%20rotate%2821%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%227.500%22%20cy%3D%2215.500%22%20r%3D%224.500%22/%3E%3Cpath%20d%3D%22M10.700%2012.300L20%203M16%207l3%203M13.500%209.500l2%202%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-97%2075%29%20rotate%2821%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%227.500%22%20cy%3D%2215.500%22%20r%3D%224.500%22/%3E%3Cpath%20d%3D%22M10.700%2012.300L20%203M16%207l3%203M13.500%209.500l2%202%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-97%20-225%29%20rotate%2821%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%227.500%22%20cy%3D%2215.500%22%20r%3D%224.500%22/%3E%3Cpath%20d%3D%22M10.700%2012.300L20%203M16%207l3%203M13.500%209.500l2%202%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-97%20375%29%20rotate%2821%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%227.500%22%20cy%3D%2215.500%22%20r%3D%224.500%22/%3E%3Cpath%20d%3D%22M10.700%2012.300L20%203M16%207l3%203M13.500%209.500l2%202%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22228%22%20cy%3D%2298%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28251%2075%29%20rotate%2824%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M8%202h8l4%2010H4zM12%2012v6M8%2022v-1a3%203%200%200%201%203-3h2a3%203%200%200%201%203%203v1z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28251%20-225%29%20rotate%2824%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M8%202h8l4%2010H4zM12%2012v6M8%2022v-1a3%203%200%200%201%203-3h2a3%203%200%200%201%203%203v1z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28251%20375%29%20rotate%2824%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M8%202h8l4%2010H4zM12%2012v6M8%2022v-1a3%203%200%200%201%203-3h2a3%203%200%200%201%203%203v1z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-49%2075%29%20rotate%2824%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M8%202h8l4%2010H4zM12%2012v6M8%2022v-1a3%203%200%200%201%203-3h2a3%203%200%200%201%203%203v1z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-49%20-225%29%20rotate%2824%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M8%202h8l4%2010H4zM12%2012v6M8%2022v-1a3%203%200%200%201%203-3h2a3%203%200%200%201%203%203v1z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-49%20375%29%20rotate%2824%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M8%202h8l4%2010H4zM12%2012v6M8%2022v-1a3%203%200%200%201%203-3h2a3%203%200%200%201%203%203v1z%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22276%22%20cy%3D%2298%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28299%2075%29%20rotate%28-23%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%202v4M16%202v4M3%2010h18%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28299%20-225%29%20rotate%28-23%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%202v4M16%202v4M3%2010h18%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28299%20375%29%20rotate%28-23%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%202v4M16%202v4M3%2010h18%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-1%2075%29%20rotate%28-23%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%202v4M16%202v4M3%2010h18%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-1%20-225%29%20rotate%28-23%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%202v4M16%202v4M3%2010h18%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-1%20375%29%20rotate%28-23%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%202v4M16%202v4M3%2010h18%22/%3E%3C/g%3E%3Ccircle%20cx%3D%2224%22%20cy%3D%2298%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%2829%20130%29%20rotate%28-1%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M12%202v2M12%2020v2M4.900%204.900l1.400%201.400M17.700%2017.700l1.400%201.400M2%2012h2M20%2012h2M6.300%2017.700l-1.400%201.400M19.100%204.900l-1.400%201.400%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2829%20-170%29%20rotate%28-1%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M12%202v2M12%2020v2M4.900%204.900l1.400%201.400M17.700%2017.700l1.400%201.400M2%2012h2M20%2012h2M6.300%2017.700l-1.400%201.400M19.100%204.900l-1.400%201.400%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2829%20430%29%20rotate%28-1%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M12%202v2M12%2020v2M4.900%204.900l1.400%201.400M17.700%2017.700l1.400%201.400M2%2012h2M20%2012h2M6.300%2017.700l-1.400%201.400M19.100%204.900l-1.400%201.400%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-271%20130%29%20rotate%28-1%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M12%202v2M12%2020v2M4.900%204.900l1.400%201.400M17.700%2017.700l1.400%201.400M2%2012h2M20%2012h2M6.300%2017.700l-1.400%201.400M19.100%204.900l-1.400%201.400%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-271%20-170%29%20rotate%28-1%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M12%202v2M12%2020v2M4.900%204.900l1.400%201.400M17.700%2017.700l1.400%201.400M2%2012h2M20%2012h2M6.300%2017.700l-1.400%201.400M19.100%204.900l-1.400%201.400%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-271%20430%29%20rotate%28-1%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M12%202v2M12%2020v2M4.900%204.900l1.400%201.400M17.700%2017.700l1.400%201.400M2%2012h2M20%2012h2M6.300%2017.700l-1.400%201.400M19.100%204.900l-1.400%201.400%22/%3E%3C/g%3E%3Ccircle%20cx%3D%2254%22%20cy%3D%22153%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%2877%20130%29%20rotate%282%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M19%2017h2c.6%200%201-.4%201-1v-3c0-.9-.7-1.7-1.5-1.9L16%2010l-2.700-3.400A2%202%200%200%200%2011.800%206H5a2%202%200%200%200-1.800%201.1L2%2010v6c0%20.6.4%201%201%201h2M9%2017h6%22/%3E%3Ccircle%20cx%3D%227%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2877%20-170%29%20rotate%282%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M19%2017h2c.6%200%201-.4%201-1v-3c0-.9-.7-1.7-1.5-1.9L16%2010l-2.700-3.400A2%202%200%200%200%2011.800%206H5a2%202%200%200%200-1.800%201.1L2%2010v6c0%20.6.4%201%201%201h2M9%2017h6%22/%3E%3Ccircle%20cx%3D%227%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2877%20430%29%20rotate%282%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M19%2017h2c.6%200%201-.4%201-1v-3c0-.9-.7-1.7-1.5-1.9L16%2010l-2.700-3.400A2%202%200%200%200%2011.800%206H5a2%202%200%200%200-1.800%201.1L2%2010v6c0%20.6.4%201%201%201h2M9%2017h6%22/%3E%3Ccircle%20cx%3D%227%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-223%20130%29%20rotate%282%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M19%2017h2c.6%200%201-.4%201-1v-3c0-.9-.7-1.7-1.5-1.9L16%2010l-2.700-3.400A2%202%200%200%200%2011.800%206H5a2%202%200%200%200-1.800%201.1L2%2010v6c0%20.6.4%201%201%201h2M9%2017h6%22/%3E%3Ccircle%20cx%3D%227%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-223%20-170%29%20rotate%282%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M19%2017h2c.6%200%201-.4%201-1v-3c0-.9-.7-1.7-1.5-1.9L16%2010l-2.700-3.400A2%202%200%200%200%2011.800%206H5a2%202%200%200%200-1.800%201.1L2%2010v6c0%20.6.4%201%201%201h2M9%2017h6%22/%3E%3Ccircle%20cx%3D%227%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-223%20430%29%20rotate%282%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M19%2017h2c.6%200%201-.4%201-1v-3c0-.9-.7-1.7-1.5-1.9L16%2010l-2.700-3.400A2%202%200%200%200%2011.800%206H5a2%202%200%200%200-1.800%201.1L2%2010v6c0%20.6.4%201%201%201h2M9%2017h6%22/%3E%3Ccircle%20cx%3D%227%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22102%22%20cy%3D%22153%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28125%20130%29%20rotate%285%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M2%204v16M2%208h18a2%202%200%200%201%202%202v10M2%2017h20M6%208v9%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28125%20-170%29%20rotate%285%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M2%204v16M2%208h18a2%202%200%200%201%202%202v10M2%2017h20M6%208v9%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28125%20430%29%20rotate%285%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M2%204v16M2%208h18a2%202%200%200%201%202%202v10M2%2017h20M6%208v9%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-175%20130%29%20rotate%285%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M2%204v16M2%208h18a2%202%200%200%201%202%202v10M2%2017h20M6%208v9%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-175%20-170%29%20rotate%285%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M2%204v16M2%208h18a2%202%200%200%201%202%202v10M2%2017h20M6%208v9%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-175%20430%29%20rotate%285%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M2%204v16M2%208h18a2%202%200%200%201%202%202v10M2%2017h20M6%208v9%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22150%22%20cy%3D%22153%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28173%20130%29%20rotate%288%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M13%204h3a2%202%200%200%201%202%202v14M2%2020h3M13%2020h9M10%2012v.01M13%204.500v16.200a1%201%200%200%201-1.200%201L5%2020V5.500a2%202%200%200%201%201.500-1.900l4-1A2%202%200%200%201%2013%204.500z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28173%20-170%29%20rotate%288%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M13%204h3a2%202%200%200%201%202%202v14M2%2020h3M13%2020h9M10%2012v.01M13%204.500v16.200a1%201%200%200%201-1.200%201L5%2020V5.500a2%202%200%200%201%201.500-1.900l4-1A2%202%200%200%201%2013%204.500z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28173%20430%29%20rotate%288%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M13%204h3a2%202%200%200%201%202%202v14M2%2020h3M13%2020h9M10%2012v.01M13%204.500v16.200a1%201%200%200%201-1.200%201L5%2020V5.500a2%202%200%200%201%201.500-1.900l4-1A2%202%200%200%201%2013%204.500z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-127%20130%29%20rotate%288%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M13%204h3a2%202%200%200%201%202%202v14M2%2020h3M13%2020h9M10%2012v.01M13%204.500v16.200a1%201%200%200%201-1.200%201L5%2020V5.500a2%202%200%200%201%201.500-1.900l4-1A2%202%200%200%201%2013%204.500z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-127%20-170%29%20rotate%288%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M13%204h3a2%202%200%200%201%202%202v14M2%2020h3M13%2020h9M10%2012v.01M13%204.500v16.200a1%201%200%200%201-1.200%201L5%2020V5.500a2%202%200%200%201%201.500-1.900l4-1A2%202%200%200%201%2013%204.500z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-127%20430%29%20rotate%288%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M13%204h3a2%202%200%200%201%202%202v14M2%2020h3M13%2020h9M10%2012v.01M13%204.500v16.200a1%201%200%200%201-1.200%201L5%2020V5.500a2%202%200%200%201%201.500-1.900l4-1A2%202%200%200%201%2013%204.500z%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22198%22%20cy%3D%22153%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28221%20130%29%20rotate%2811%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M12%202v2M12%2020v2M4.900%204.900l1.400%201.400M17.700%2017.700l1.400%201.400M2%2012h2M20%2012h2M6.300%2017.700l-1.400%201.400M19.100%204.900l-1.400%201.400%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28221%20-170%29%20rotate%2811%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M12%202v2M12%2020v2M4.900%204.900l1.400%201.400M17.700%2017.700l1.400%201.400M2%2012h2M20%2012h2M6.300%2017.700l-1.400%201.400M19.100%204.900l-1.400%201.400%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28221%20430%29%20rotate%2811%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M12%202v2M12%2020v2M4.900%204.900l1.400%201.400M17.700%2017.700l1.400%201.400M2%2012h2M20%2012h2M6.300%2017.700l-1.400%201.400M19.100%204.900l-1.400%201.400%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-79%20130%29%20rotate%2811%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M12%202v2M12%2020v2M4.900%204.900l1.400%201.400M17.700%2017.700l1.400%201.400M2%2012h2M20%2012h2M6.300%2017.700l-1.400%201.400M19.100%204.900l-1.400%201.400%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-79%20-170%29%20rotate%2811%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M12%202v2M12%2020v2M4.900%204.900l1.400%201.400M17.700%2017.700l1.400%201.400M2%2012h2M20%2012h2M6.300%2017.700l-1.400%201.400M19.100%204.900l-1.400%201.400%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-79%20430%29%20rotate%2811%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M12%202v2M12%2020v2M4.900%204.900l1.400%201.400M17.700%2017.700l1.400%201.400M2%2012h2M20%2012h2M6.300%2017.700l-1.400%201.400M19.100%204.900l-1.400%201.400%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22246%22%20cy%3D%22153%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28278%20130%29%20rotate%2814%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M19%2017h2c.6%200%201-.4%201-1v-3c0-.9-.7-1.7-1.5-1.9L16%2010l-2.700-3.400A2%202%200%200%200%2011.800%206H5a2%202%200%200%200-1.800%201.1L2%2010v6c0%20.6.4%201%201%201h2M9%2017h6%22/%3E%3Ccircle%20cx%3D%227%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28278%20-170%29%20rotate%2814%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M19%2017h2c.6%200%201-.4%201-1v-3c0-.9-.7-1.7-1.5-1.9L16%2010l-2.700-3.400A2%202%200%200%200%2011.800%206H5a2%202%200%200%200-1.800%201.1L2%2010v6c0%20.6.4%201%201%201h2M9%2017h6%22/%3E%3Ccircle%20cx%3D%227%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28278%20430%29%20rotate%2814%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M19%2017h2c.6%200%201-.4%201-1v-3c0-.9-.7-1.7-1.5-1.9L16%2010l-2.700-3.400A2%202%200%200%200%2011.800%206H5a2%202%200%200%200-1.800%201.1L2%2010v6c0%20.6.4%201%201%201h2M9%2017h6%22/%3E%3Ccircle%20cx%3D%227%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-22%20130%29%20rotate%2814%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M19%2017h2c.6%200%201-.4%201-1v-3c0-.9-.7-1.7-1.5-1.9L16%2010l-2.700-3.400A2%202%200%200%200%2011.800%206H5a2%202%200%200%200-1.800%201.1L2%2010v6c0%20.6.4%201%201%201h2M9%2017h6%22/%3E%3Ccircle%20cx%3D%227%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-22%20-170%29%20rotate%2814%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M19%2017h2c.6%200%201-.4%201-1v-3c0-.9-.7-1.7-1.5-1.9L16%2010l-2.700-3.400A2%202%200%200%200%2011.800%206H5a2%202%200%200%200-1.800%201.1L2%2010v6c0%20.6.4%201%201%201h2M9%2017h6%22/%3E%3Ccircle%20cx%3D%227%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-22%20430%29%20rotate%2814%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M19%2017h2c.6%200%201-.4%201-1v-3c0-.9-.7-1.7-1.5-1.9L16%2010l-2.700-3.400A2%202%200%200%200%2011.800%206H5a2%202%200%200%200-1.800%201.1L2%2010v6c0%20.6.4%201%201%201h2M9%2017h6%22/%3E%3Ccircle%20cx%3D%227%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3C/g%3E%3Ccircle%20cx%3D%223%22%20cy%3D%22153%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%2849%20174%29%20rotate%28-14%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%227.500%22%20cy%3D%2215.500%22%20r%3D%224.500%22/%3E%3Cpath%20d%3D%22M10.700%2012.300L20%203M16%207l3%203M13.500%209.500l2%202%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2849%20-126%29%20rotate%28-14%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%227.500%22%20cy%3D%2215.500%22%20r%3D%224.500%22/%3E%3Cpath%20d%3D%22M10.700%2012.300L20%203M16%207l3%203M13.500%209.500l2%202%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2849%20474%29%20rotate%28-14%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%227.500%22%20cy%3D%2215.500%22%20r%3D%224.500%22/%3E%3Cpath%20d%3D%22M10.700%2012.300L20%203M16%207l3%203M13.500%209.500l2%202%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-251%20174%29%20rotate%28-14%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%227.500%22%20cy%3D%2215.500%22%20r%3D%224.500%22/%3E%3Cpath%20d%3D%22M10.700%2012.300L20%203M16%207l3%203M13.500%209.500l2%202%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-251%20-126%29%20rotate%28-14%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%227.500%22%20cy%3D%2215.500%22%20r%3D%224.500%22/%3E%3Cpath%20d%3D%22M10.700%2012.300L20%203M16%207l3%203M13.500%209.500l2%202%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-251%20474%29%20rotate%28-14%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%227.500%22%20cy%3D%2215.500%22%20r%3D%224.500%22/%3E%3Cpath%20d%3D%22M10.700%2012.300L20%203M16%207l3%203M13.500%209.500l2%202%22/%3E%3C/g%3E%3Ccircle%20cx%3D%2274%22%20cy%3D%22197%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%2897%20174%29%20rotate%28-11%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%209V6a2%202%200%200%200-2-2H6a2%202%200%200%200-2%202v3M2%2011v5a2%202%200%200%200%202%202h16a2%202%200%200%200%202-2v-5a2%202%200%200%200-4%200v2H6v-2a2%202%200%200%200-4%200zM4%2018v2M20%2018v2%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2897%20-126%29%20rotate%28-11%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%209V6a2%202%200%200%200-2-2H6a2%202%200%200%200-2%202v3M2%2011v5a2%202%200%200%200%202%202h16a2%202%200%200%200%202-2v-5a2%202%200%200%200-4%200v2H6v-2a2%202%200%200%200-4%200zM4%2018v2M20%2018v2%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2897%20474%29%20rotate%28-11%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%209V6a2%202%200%200%200-2-2H6a2%202%200%200%200-2%202v3M2%2011v5a2%202%200%200%200%202%202h16a2%202%200%200%200%202-2v-5a2%202%200%200%200-4%200v2H6v-2a2%202%200%200%200-4%200zM4%2018v2M20%2018v2%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-203%20174%29%20rotate%28-11%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%209V6a2%202%200%200%200-2-2H6a2%202%200%200%200-2%202v3M2%2011v5a2%202%200%200%200%202%202h16a2%202%200%200%200%202-2v-5a2%202%200%200%200-4%200v2H6v-2a2%202%200%200%200-4%200zM4%2018v2M20%2018v2%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-203%20-126%29%20rotate%28-11%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%209V6a2%202%200%200%200-2-2H6a2%202%200%200%200-2%202v3M2%2011v5a2%202%200%200%200%202%202h16a2%202%200%200%200%202-2v-5a2%202%200%200%200-4%200v2H6v-2a2%202%200%200%200-4%200zM4%2018v2M20%2018v2%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-203%20474%29%20rotate%28-11%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%209V6a2%202%200%200%200-2-2H6a2%202%200%200%200-2%202v3M2%2011v5a2%202%200%200%200%202%202h16a2%202%200%200%200%202-2v-5a2%202%200%200%200-4%200v2H6v-2a2%202%200%200%200-4%200zM4%2018v2M20%2018v2%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22122%22%20cy%3D%22197%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28154%20174%29%20rotate%28-8%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%202v4M16%202v4M3%2010h18%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28154%20-126%29%20rotate%28-8%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%202v4M16%202v4M3%2010h18%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28154%20474%29%20rotate%28-8%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%202v4M16%202v4M3%2010h18%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-146%20174%29%20rotate%28-8%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%202v4M16%202v4M3%2010h18%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-146%20-126%29%20rotate%28-8%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%202v4M16%202v4M3%2010h18%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-146%20474%29%20rotate%28-8%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%202v4M16%202v4M3%2010h18%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22179%22%20cy%3D%22197%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28202%20174%29%20rotate%28-5%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%2020h.01M2%208.800a15%2015%200%200%201%2020%200M5%2012.900a10%2010%200%200%201%2014%200M8.500%2016.400a5%205%200%200%201%207%200%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28202%20-126%29%20rotate%28-5%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%2020h.01M2%208.800a15%2015%200%200%201%2020%200M5%2012.900a10%2010%200%200%201%2014%200M8.500%2016.400a5%205%200%200%201%207%200%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28202%20474%29%20rotate%28-5%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%2020h.01M2%208.800a15%2015%200%200%201%2020%200M5%2012.900a10%2010%200%200%201%2014%200M8.500%2016.400a5%205%200%200%201%207%200%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-98%20174%29%20rotate%28-5%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%2020h.01M2%208.800a15%2015%200%200%201%2020%200M5%2012.900a10%2010%200%200%201%2014%200M8.500%2016.400a5%205%200%200%201%207%200%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-98%20-126%29%20rotate%28-5%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%2020h.01M2%208.800a15%2015%200%200%201%2020%200M5%2012.900a10%2010%200%200%201%2014%200M8.500%2016.400a5%205%200%200%201%207%200%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-98%20474%29%20rotate%28-5%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%2020h.01M2%208.800a15%2015%200%200%201%2020%200M5%2012.900a10%2010%200%200%201%2014%200M8.500%2016.400a5%205%200%200%201%207%200%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22227%22%20cy%3D%22197%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28250%20174%29%20rotate%28-2%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%227.500%22%20cy%3D%2215.500%22%20r%3D%224.500%22/%3E%3Cpath%20d%3D%22M10.700%2012.300L20%203M16%207l3%203M13.500%209.500l2%202%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28250%20-126%29%20rotate%28-2%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%227.500%22%20cy%3D%2215.500%22%20r%3D%224.500%22/%3E%3Cpath%20d%3D%22M10.700%2012.300L20%203M16%207l3%203M13.500%209.500l2%202%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28250%20474%29%20rotate%28-2%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%227.500%22%20cy%3D%2215.500%22%20r%3D%224.500%22/%3E%3Cpath%20d%3D%22M10.700%2012.300L20%203M16%207l3%203M13.500%209.500l2%202%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-50%20174%29%20rotate%28-2%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%227.500%22%20cy%3D%2215.500%22%20r%3D%224.500%22/%3E%3Cpath%20d%3D%22M10.700%2012.300L20%203M16%207l3%203M13.500%209.500l2%202%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-50%20-126%29%20rotate%28-2%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%227.500%22%20cy%3D%2215.500%22%20r%3D%224.500%22/%3E%3Cpath%20d%3D%22M10.700%2012.300L20%203M16%207l3%203M13.500%209.500l2%202%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-50%20474%29%20rotate%28-2%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%227.500%22%20cy%3D%2215.500%22%20r%3D%224.500%22/%3E%3Cpath%20d%3D%22M10.700%2012.300L20%203M16%207l3%203M13.500%209.500l2%202%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22275%22%20cy%3D%22197%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28298%20174%29%20rotate%281%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%209V6a2%202%200%200%200-2-2H6a2%202%200%200%200-2%202v3M2%2011v5a2%202%200%200%200%202%202h16a2%202%200%200%200%202-2v-5a2%202%200%200%200-4%200v2H6v-2a2%202%200%200%200-4%200zM4%2018v2M20%2018v2%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28298%20-126%29%20rotate%281%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%209V6a2%202%200%200%200-2-2H6a2%202%200%200%200-2%202v3M2%2011v5a2%202%200%200%200%202%202h16a2%202%200%200%200%202-2v-5a2%202%200%200%200-4%200v2H6v-2a2%202%200%200%200-4%200zM4%2018v2M20%2018v2%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28298%20474%29%20rotate%281%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%209V6a2%202%200%200%200-2-2H6a2%202%200%200%200-2%202v3M2%2011v5a2%202%200%200%200%202%202h16a2%202%200%200%200%202-2v-5a2%202%200%200%200-4%200v2H6v-2a2%202%200%200%200-4%200zM4%2018v2M20%2018v2%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-2%20174%29%20rotate%281%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%209V6a2%202%200%200%200-2-2H6a2%202%200%200%200-2%202v3M2%2011v5a2%202%200%200%200%202%202h16a2%202%200%200%200%202-2v-5a2%202%200%200%200-4%200v2H6v-2a2%202%200%200%200-4%200zM4%2018v2M20%2018v2%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-2%20-126%29%20rotate%281%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%209V6a2%202%200%200%200-2-2H6a2%202%200%200%200-2%202v3M2%2011v5a2%202%200%200%200%202%202h16a2%202%200%200%200%202-2v-5a2%202%200%200%200-4%200v2H6v-2a2%202%200%200%200-4%200zM4%2018v2M20%2018v2%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-2%20474%29%20rotate%281%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%209V6a2%202%200%200%200-2-2H6a2%202%200%200%200-2%202v3M2%2011v5a2%202%200%200%200%202%202h16a2%202%200%200%200%202-2v-5a2%202%200%200%200-4%200v2H6v-2a2%202%200%200%200-4%200zM4%2018v2M20%2018v2%22/%3E%3C/g%3E%3Ccircle%20cx%3D%2223%22%20cy%3D%22197%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%2828%20229%29%20rotate%2823%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M13%204h3a2%202%200%200%201%202%202v14M2%2020h3M13%2020h9M10%2012v.01M13%204.500v16.200a1%201%200%200%201-1.200%201L5%2020V5.500a2%202%200%200%201%201.500-1.900l4-1A2%202%200%200%201%2013%204.500z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2828%20-71%29%20rotate%2823%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M13%204h3a2%202%200%200%201%202%202v14M2%2020h3M13%2020h9M10%2012v.01M13%204.500v16.200a1%201%200%200%201-1.200%201L5%2020V5.500a2%202%200%200%201%201.500-1.900l4-1A2%202%200%200%201%2013%204.500z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2828%20529%29%20rotate%2823%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M13%204h3a2%202%200%200%201%202%202v14M2%2020h3M13%2020h9M10%2012v.01M13%204.500v16.200a1%201%200%200%201-1.200%201L5%2020V5.500a2%202%200%200%201%201.500-1.900l4-1A2%202%200%200%201%2013%204.500z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-272%20229%29%20rotate%2823%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M13%204h3a2%202%200%200%201%202%202v14M2%2020h3M13%2020h9M10%2012v.01M13%204.500v16.200a1%201%200%200%201-1.200%201L5%2020V5.500a2%202%200%200%201%201.500-1.900l4-1A2%202%200%200%201%2013%204.500z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-272%20-71%29%20rotate%2823%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M13%204h3a2%202%200%200%201%202%202v14M2%2020h3M13%2020h9M10%2012v.01M13%204.500v16.200a1%201%200%200%201-1.200%201L5%2020V5.500a2%202%200%200%201%201.500-1.900l4-1A2%202%200%200%201%2013%204.500z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-272%20529%29%20rotate%2823%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M13%204h3a2%202%200%200%201%202%202v14M2%2020h3M13%2020h9M10%2012v.01M13%204.500v16.200a1%201%200%200%201-1.200%201L5%2020V5.500a2%202%200%200%201%201.500-1.900l4-1A2%202%200%200%201%2013%204.500z%22/%3E%3C/g%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%22252%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%2876%20229%29%20rotate%28-24%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M7.900%2020A9%209%200%201%200%204%2016.100L2%2022z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2876%20-71%29%20rotate%28-24%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M7.900%2020A9%209%200%201%200%204%2016.100L2%2022z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2876%20529%29%20rotate%28-24%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M7.900%2020A9%209%200%201%200%204%2016.100L2%2022z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-224%20229%29%20rotate%28-24%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M7.900%2020A9%209%200%201%200%204%2016.100L2%2022z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-224%20-71%29%20rotate%28-24%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M7.900%2020A9%209%200%201%200%204%2016.100L2%2022z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-224%20529%29%20rotate%28-24%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M7.900%2020A9%209%200%201%200%204%2016.100L2%2022z%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22101%22%20cy%3D%22252%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28124%20229%29%20rotate%28-21%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M19%2017h2c.6%200%201-.4%201-1v-3c0-.9-.7-1.7-1.5-1.9L16%2010l-2.700-3.400A2%202%200%200%200%2011.800%206H5a2%202%200%200%200-1.800%201.1L2%2010v6c0%20.6.4%201%201%201h2M9%2017h6%22/%3E%3Ccircle%20cx%3D%227%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28124%20-71%29%20rotate%28-21%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M19%2017h2c.6%200%201-.4%201-1v-3c0-.9-.7-1.7-1.5-1.9L16%2010l-2.700-3.400A2%202%200%200%200%2011.800%206H5a2%202%200%200%200-1.800%201.1L2%2010v6c0%20.6.4%201%201%201h2M9%2017h6%22/%3E%3Ccircle%20cx%3D%227%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28124%20529%29%20rotate%28-21%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M19%2017h2c.6%200%201-.4%201-1v-3c0-.9-.7-1.7-1.5-1.9L16%2010l-2.700-3.400A2%202%200%200%200%2011.800%206H5a2%202%200%200%200-1.800%201.1L2%2010v6c0%20.6.4%201%201%201h2M9%2017h6%22/%3E%3Ccircle%20cx%3D%227%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-176%20229%29%20rotate%28-21%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M19%2017h2c.6%200%201-.4%201-1v-3c0-.9-.7-1.7-1.5-1.9L16%2010l-2.700-3.400A2%202%200%200%200%2011.800%206H5a2%202%200%200%200-1.800%201.1L2%2010v6c0%20.6.4%201%201%201h2M9%2017h6%22/%3E%3Ccircle%20cx%3D%227%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-176%20-71%29%20rotate%28-21%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M19%2017h2c.6%200%201-.4%201-1v-3c0-.9-.7-1.7-1.5-1.9L16%2010l-2.700-3.400A2%202%200%200%200%2011.800%206H5a2%202%200%200%200-1.800%201.1L2%2010v6c0%20.6.4%201%201%201h2M9%2017h6%22/%3E%3Ccircle%20cx%3D%227%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-176%20529%29%20rotate%28-21%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M19%2017h2c.6%200%201-.4%201-1v-3c0-.9-.7-1.7-1.5-1.9L16%2010l-2.700-3.400A2%202%200%200%200%2011.800%206H5a2%202%200%200%200-1.800%201.1L2%2010v6c0%20.6.4%201%201%201h2M9%2017h6%22/%3E%3Ccircle%20cx%3D%227%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22149%22%20cy%3D%22252%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28172%20229%29%20rotate%28-18%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%2010c0%205-8%2012-8%2012s-8-7-8-12a8%208%200%200%201%2016%200z%22/%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2210%22%20r%3D%223%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28172%20-71%29%20rotate%28-18%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%2010c0%205-8%2012-8%2012s-8-7-8-12a8%208%200%200%201%2016%200z%22/%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2210%22%20r%3D%223%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28172%20529%29%20rotate%28-18%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%2010c0%205-8%2012-8%2012s-8-7-8-12a8%208%200%200%201%2016%200z%22/%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2210%22%20r%3D%223%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-128%20229%29%20rotate%28-18%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%2010c0%205-8%2012-8%2012s-8-7-8-12a8%208%200%200%201%2016%200z%22/%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2210%22%20r%3D%223%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-128%20-71%29%20rotate%28-18%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%2010c0%205-8%2012-8%2012s-8-7-8-12a8%208%200%200%201%2016%200z%22/%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2210%22%20r%3D%223%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-128%20529%29%20rotate%28-18%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%2010c0%205-8%2012-8%2012s-8-7-8-12a8%208%200%200%201%2016%200z%22/%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2210%22%20r%3D%223%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22197%22%20cy%3D%22252%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28229%20229%29%20rotate%28-15%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M13%204h3a2%202%200%200%201%202%202v14M2%2020h3M13%2020h9M10%2012v.01M13%204.500v16.200a1%201%200%200%201-1.200%201L5%2020V5.500a2%202%200%200%201%201.500-1.900l4-1A2%202%200%200%201%2013%204.500z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28229%20-71%29%20rotate%28-15%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M13%204h3a2%202%200%200%201%202%202v14M2%2020h3M13%2020h9M10%2012v.01M13%204.500v16.200a1%201%200%200%201-1.200%201L5%2020V5.500a2%202%200%200%201%201.500-1.900l4-1A2%202%200%200%201%2013%204.500z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28229%20529%29%20rotate%28-15%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M13%204h3a2%202%200%200%201%202%202v14M2%2020h3M13%2020h9M10%2012v.01M13%204.500v16.200a1%201%200%200%201-1.200%201L5%2020V5.500a2%202%200%200%201%201.500-1.900l4-1A2%202%200%200%201%2013%204.500z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-71%20229%29%20rotate%28-15%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M13%204h3a2%202%200%200%201%202%202v14M2%2020h3M13%2020h9M10%2012v.01M13%204.500v16.200a1%201%200%200%201-1.200%201L5%2020V5.500a2%202%200%200%201%201.500-1.900l4-1A2%202%200%200%201%2013%204.500z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-71%20-71%29%20rotate%28-15%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M13%204h3a2%202%200%200%201%202%202v14M2%2020h3M13%2020h9M10%2012v.01M13%204.500v16.200a1%201%200%200%201-1.200%201L5%2020V5.500a2%202%200%200%201%201.500-1.900l4-1A2%202%200%200%201%2013%204.500z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-71%20529%29%20rotate%28-15%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M13%204h3a2%202%200%200%201%202%202v14M2%2020h3M13%2020h9M10%2012v.01M13%204.500v16.200a1%201%200%200%201-1.200%201L5%2020V5.500a2%202%200%200%201%201.500-1.900l4-1A2%202%200%200%201%2013%204.500z%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22254%22%20cy%3D%22252%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28277%20229%29%20rotate%28-12%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M7.900%2020A9%209%200%201%200%204%2016.100L2%2022z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28277%20-71%29%20rotate%28-12%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M7.900%2020A9%209%200%201%200%204%2016.100L2%2022z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28277%20529%29%20rotate%28-12%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M7.900%2020A9%209%200%201%200%204%2016.100L2%2022z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-23%20229%29%20rotate%28-12%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M7.900%2020A9%209%200%201%200%204%2016.100L2%2022z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-23%20-71%29%20rotate%28-12%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M7.900%2020A9%209%200%201%200%204%2016.100L2%2022z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-23%20529%29%20rotate%28-12%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M7.900%2020A9%209%200%201%200%204%2016.100L2%2022z%22/%3E%3C/g%3E%3Ccircle%20cx%3D%222%22%20cy%3D%22252%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%2848%20273%29%20rotate%2810%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%2020h.01M2%208.800a15%2015%200%200%201%2020%200M5%2012.900a10%2010%200%200%201%2014%200M8.500%2016.400a5%205%200%200%201%207%200%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2848%20-27%29%20rotate%2810%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%2020h.01M2%208.800a15%2015%200%200%201%2020%200M5%2012.900a10%2010%200%200%201%2014%200M8.500%2016.400a5%205%200%200%201%207%200%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2848%20573%29%20rotate%2810%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%2020h.01M2%208.800a15%2015%200%200%201%2020%200M5%2012.900a10%2010%200%200%201%2014%200M8.500%2016.400a5%205%200%200%201%207%200%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-252%20273%29%20rotate%2810%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%2020h.01M2%208.800a15%2015%200%200%201%2020%200M5%2012.900a10%2010%200%200%201%2014%200M8.500%2016.400a5%205%200%200%201%207%200%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-252%20-27%29%20rotate%2810%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%2020h.01M2%208.800a15%2015%200%200%201%2020%200M5%2012.900a10%2010%200%200%201%2014%200M8.500%2016.400a5%205%200%200%201%207%200%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-252%20573%29%20rotate%2810%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%2020h.01M2%208.800a15%2015%200%200%201%2020%200M5%2012.900a10%2010%200%200%201%2014%200M8.500%2016.400a5%205%200%200%201%207%200%22/%3E%3C/g%3E%3Ccircle%20cx%3D%2273%22%20cy%3D%22296%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%2896%20273%29%20rotate%2813%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2896%20-27%29%20rotate%2813%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2896%20573%29%20rotate%2813%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-204%20273%29%20rotate%2813%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-204%20-27%29%20rotate%2813%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-204%20573%29%20rotate%2813%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22121%22%20cy%3D%22296%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28153%20273%29%20rotate%2816%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%209V6a2%202%200%200%200-2-2H6a2%202%200%200%200-2%202v3M2%2011v5a2%202%200%200%200%202%202h16a2%202%200%200%200%202-2v-5a2%202%200%200%200-4%200v2H6v-2a2%202%200%200%200-4%200zM4%2018v2M20%2018v2%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28153%20-27%29%20rotate%2816%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%209V6a2%202%200%200%200-2-2H6a2%202%200%200%200-2%202v3M2%2011v5a2%202%200%200%200%202%202h16a2%202%200%200%200%202-2v-5a2%202%200%200%200-4%200v2H6v-2a2%202%200%200%200-4%200zM4%2018v2M20%2018v2%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28153%20573%29%20rotate%2816%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%209V6a2%202%200%200%200-2-2H6a2%202%200%200%200-2%202v3M2%2011v5a2%202%200%200%200%202%202h16a2%202%200%200%200%202-2v-5a2%202%200%200%200-4%200v2H6v-2a2%202%200%200%200-4%200zM4%2018v2M20%2018v2%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-147%20273%29%20rotate%2816%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%209V6a2%202%200%200%200-2-2H6a2%202%200%200%200-2%202v3M2%2011v5a2%202%200%200%200%202%202h16a2%202%200%200%200%202-2v-5a2%202%200%200%200-4%200v2H6v-2a2%202%200%200%200-4%200zM4%2018v2M20%2018v2%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-147%20-27%29%20rotate%2816%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%209V6a2%202%200%200%200-2-2H6a2%202%200%200%200-2%202v3M2%2011v5a2%202%200%200%200%202%202h16a2%202%200%200%200%202-2v-5a2%202%200%200%200-4%200v2H6v-2a2%202%200%200%200-4%200zM4%2018v2M20%2018v2%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-147%20573%29%20rotate%2816%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%209V6a2%202%200%200%200-2-2H6a2%202%200%200%200-2%202v3M2%2011v5a2%202%200%200%200%202%202h16a2%202%200%200%200%202-2v-5a2%202%200%200%200-4%200v2H6v-2a2%202%200%200%200-4%200zM4%2018v2M20%2018v2%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22178%22%20cy%3D%22296%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28201%20273%29%20rotate%2819%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M10%202v2M14%202v2M6%202v2M16%208a1%201%200%200%201%201%201v8a4%204%200%200%201-4%204H7a4%204%200%200%201-4-4V9a1%201%200%200%201%201-1h14a4%204%200%201%201%200%208h-1%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28201%20-27%29%20rotate%2819%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M10%202v2M14%202v2M6%202v2M16%208a1%201%200%200%201%201%201v8a4%204%200%200%201-4%204H7a4%204%200%200%201-4-4V9a1%201%200%200%201%201-1h14a4%204%200%201%201%200%208h-1%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28201%20573%29%20rotate%2819%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M10%202v2M14%202v2M6%202v2M16%208a1%201%200%200%201%201%201v8a4%204%200%200%201-4%204H7a4%204%200%200%201-4-4V9a1%201%200%200%201%201-1h14a4%204%200%201%201%200%208h-1%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-99%20273%29%20rotate%2819%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M10%202v2M14%202v2M6%202v2M16%208a1%201%200%200%201%201%201v8a4%204%200%200%201-4%204H7a4%204%200%200%201-4-4V9a1%201%200%200%201%201-1h14a4%204%200%201%201%200%208h-1%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-99%20-27%29%20rotate%2819%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M10%202v2M14%202v2M6%202v2M16%208a1%201%200%200%201%201%201v8a4%204%200%200%201-4%204H7a4%204%200%200%201-4-4V9a1%201%200%200%201%201-1h14a4%204%200%201%201%200%208h-1%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-99%20573%29%20rotate%2819%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M10%202v2M14%202v2M6%202v2M16%208a1%201%200%200%201%201%201v8a4%204%200%200%201-4%204H7a4%204%200%200%201-4-4V9a1%201%200%200%201%201-1h14a4%204%200%201%201%200%208h-1%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22226%22%20cy%3D%22296%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28249%20273%29%20rotate%2822%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%2020h.01M2%208.800a15%2015%200%200%201%2020%200M5%2012.900a10%2010%200%200%201%2014%200M8.500%2016.400a5%205%200%200%201%207%200%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28249%20-27%29%20rotate%2822%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%2020h.01M2%208.800a15%2015%200%200%201%2020%200M5%2012.900a10%2010%200%200%201%2014%200M8.500%2016.400a5%205%200%200%201%207%200%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28249%20573%29%20rotate%2822%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%2020h.01M2%208.800a15%2015%200%200%201%2020%200M5%2012.900a10%2010%200%200%201%2014%200M8.500%2016.400a5%205%200%200%201%207%200%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-51%20273%29%20rotate%2822%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%2020h.01M2%208.800a15%2015%200%200%201%2020%200M5%2012.900a10%2010%200%200%201%2014%200M8.500%2016.400a5%205%200%200%201%207%200%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-51%20-27%29%20rotate%2822%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%2020h.01M2%208.800a15%2015%200%200%201%2020%200M5%2012.900a10%2010%200%200%201%2014%200M8.500%2016.400a5%205%200%200%201%207%200%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-51%20573%29%20rotate%2822%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%2020h.01M2%208.800a15%2015%200%200%201%2020%200M5%2012.900a10%2010%200%200%201%2014%200M8.500%2016.400a5%205%200%200%201%207%200%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22274%22%20cy%3D%22296%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28297%20273%29%20rotate%28-25%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28297%20-27%29%20rotate%28-25%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28297%20573%29%20rotate%28-25%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-3%20273%29%20rotate%28-25%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-3%20-27%29%20rotate%28-25%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-3%20573%29%20rotate%28-25%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Ccircle%20cx%3D%2222%22%20cy%3D%22296%22%20r%3D%221.3%22/%3E%3C/svg%3E");opacity:.17}',
      'html[data-theme="dark"] body.chatmode::before{background-image:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20width%3D%22300%22%20height%3D%22300%22%20fill%3D%22none%22%20stroke%3D%22%23f3d9cc%22%20stroke-width%3D%221.25%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cg%20transform%3D%22translate%2821%2020%29%20rotate%28-25%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2821%20-280%29%20rotate%28-25%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2821%20320%29%20rotate%28-25%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-279%2020%29%20rotate%28-25%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-279%20-280%29%20rotate%28-25%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-279%20320%29%20rotate%28-25%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Ccircle%20cx%3D%2246%22%20cy%3D%2243%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%2878%2020%29%20rotate%28-22%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M2%204v16M2%208h18a2%202%200%200%201%202%202v10M2%2017h20M6%208v9%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2878%20-280%29%20rotate%28-22%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M2%204v16M2%208h18a2%202%200%200%201%202%202v10M2%2017h20M6%208v9%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2878%20320%29%20rotate%28-22%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M2%204v16M2%208h18a2%202%200%200%201%202%202v10M2%2017h20M6%208v9%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-222%2020%29%20rotate%28-22%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M2%204v16M2%208h18a2%202%200%200%201%202%202v10M2%2017h20M6%208v9%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-222%20-280%29%20rotate%28-22%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M2%204v16M2%208h18a2%202%200%200%201%202%202v10M2%2017h20M6%208v9%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-222%20320%29%20rotate%28-22%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M2%204v16M2%208h18a2%202%200%200%201%202%202v10M2%2017h20M6%208v9%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22103%22%20cy%3D%2243%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28126%2020%29%20rotate%28-19%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M10%202v2M14%202v2M6%202v2M16%208a1%201%200%200%201%201%201v8a4%204%200%200%201-4%204H7a4%204%200%200%201-4-4V9a1%201%200%200%201%201-1h14a4%204%200%201%201%200%208h-1%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28126%20-280%29%20rotate%28-19%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M10%202v2M14%202v2M6%202v2M16%208a1%201%200%200%201%201%201v8a4%204%200%200%201-4%204H7a4%204%200%200%201-4-4V9a1%201%200%200%201%201-1h14a4%204%200%201%201%200%208h-1%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28126%20320%29%20rotate%28-19%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M10%202v2M14%202v2M6%202v2M16%208a1%201%200%200%201%201%201v8a4%204%200%200%201-4%204H7a4%204%200%200%201-4-4V9a1%201%200%200%201%201-1h14a4%204%200%201%201%200%208h-1%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-174%2020%29%20rotate%28-19%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M10%202v2M14%202v2M6%202v2M16%208a1%201%200%200%201%201%201v8a4%204%200%200%201-4%204H7a4%204%200%200%201-4-4V9a1%201%200%200%201%201-1h14a4%204%200%201%201%200%208h-1%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-174%20-280%29%20rotate%28-19%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M10%202v2M14%202v2M6%202v2M16%208a1%201%200%200%201%201%201v8a4%204%200%200%201-4%204H7a4%204%200%200%201-4-4V9a1%201%200%200%201%201-1h14a4%204%200%201%201%200%208h-1%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-174%20320%29%20rotate%28-19%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M10%202v2M14%202v2M6%202v2M16%208a1%201%200%200%201%201%201v8a4%204%200%200%201-4%204H7a4%204%200%200%201-4-4V9a1%201%200%200%201%201-1h14a4%204%200%201%201%200%208h-1%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22151%22%20cy%3D%2243%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28174%2020%29%20rotate%28-16%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M12%202v2M12%2020v2M4.900%204.900l1.400%201.400M17.700%2017.700l1.400%201.400M2%2012h2M20%2012h2M6.300%2017.700l-1.400%201.400M19.100%204.900l-1.400%201.400%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28174%20-280%29%20rotate%28-16%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M12%202v2M12%2020v2M4.900%204.900l1.400%201.400M17.700%2017.700l1.400%201.400M2%2012h2M20%2012h2M6.300%2017.700l-1.400%201.400M19.100%204.900l-1.400%201.400%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28174%20320%29%20rotate%28-16%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M12%202v2M12%2020v2M4.900%204.900l1.400%201.400M17.700%2017.700l1.400%201.400M2%2012h2M20%2012h2M6.300%2017.700l-1.400%201.400M19.100%204.900l-1.400%201.400%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-126%2020%29%20rotate%28-16%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M12%202v2M12%2020v2M4.900%204.900l1.400%201.400M17.700%2017.700l1.400%201.400M2%2012h2M20%2012h2M6.300%2017.700l-1.400%201.400M19.100%204.900l-1.400%201.400%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-126%20-280%29%20rotate%28-16%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M12%202v2M12%2020v2M4.900%204.900l1.400%201.400M17.700%2017.700l1.400%201.400M2%2012h2M20%2012h2M6.300%2017.700l-1.400%201.400M19.100%204.900l-1.400%201.400%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-126%20320%29%20rotate%28-16%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M12%202v2M12%2020v2M4.900%204.900l1.400%201.400M17.700%2017.700l1.400%201.400M2%2012h2M20%2012h2M6.300%2017.700l-1.400%201.400M19.100%204.900l-1.400%201.400%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22199%22%20cy%3D%2243%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28222%2020%29%20rotate%28-13%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28222%20-280%29%20rotate%28-13%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28222%20320%29%20rotate%28-13%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-78%2020%29%20rotate%28-13%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-78%20-280%29%20rotate%28-13%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-78%20320%29%20rotate%28-13%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22247%22%20cy%3D%2243%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28279%2020%29%20rotate%28-10%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M2%204v16M2%208h18a2%202%200%200%201%202%202v10M2%2017h20M6%208v9%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28279%20-280%29%20rotate%28-10%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M2%204v16M2%208h18a2%202%200%200%201%202%202v10M2%2017h20M6%208v9%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28279%20320%29%20rotate%28-10%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M2%204v16M2%208h18a2%202%200%200%201%202%202v10M2%2017h20M6%208v9%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-21%2020%29%20rotate%28-10%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M2%204v16M2%208h18a2%202%200%200%201%202%202v10M2%2017h20M6%208v9%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-21%20-280%29%20rotate%28-10%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M2%204v16M2%208h18a2%202%200%200%201%202%202v10M2%2017h20M6%208v9%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-21%20320%29%20rotate%28-10%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M2%204v16M2%208h18a2%202%200%200%201%202%202v10M2%2017h20M6%208v9%22/%3E%3C/g%3E%3Ccircle%20cx%3D%224%22%20cy%3D%2243%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%2850%2075%29%20rotate%2812%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M8%202h8l4%2010H4zM12%2012v6M8%2022v-1a3%203%200%200%201%203-3h2a3%203%200%200%201%203%203v1z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2850%20-225%29%20rotate%2812%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M8%202h8l4%2010H4zM12%2012v6M8%2022v-1a3%203%200%200%201%203-3h2a3%203%200%200%201%203%203v1z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2850%20375%29%20rotate%2812%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M8%202h8l4%2010H4zM12%2012v6M8%2022v-1a3%203%200%200%201%203-3h2a3%203%200%200%201%203%203v1z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-250%2075%29%20rotate%2812%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M8%202h8l4%2010H4zM12%2012v6M8%2022v-1a3%203%200%200%201%203-3h2a3%203%200%200%201%203%203v1z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-250%20-225%29%20rotate%2812%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M8%202h8l4%2010H4zM12%2012v6M8%2022v-1a3%203%200%200%201%203-3h2a3%203%200%200%201%203%203v1z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-250%20375%29%20rotate%2812%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M8%202h8l4%2010H4zM12%2012v6M8%2022v-1a3%203%200%200%201%203-3h2a3%203%200%200%201%203%203v1z%22/%3E%3C/g%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2298%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%2898%2075%29%20rotate%2815%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%202v4M16%202v4M3%2010h18%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2898%20-225%29%20rotate%2815%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%202v4M16%202v4M3%2010h18%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2898%20375%29%20rotate%2815%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%202v4M16%202v4M3%2010h18%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-202%2075%29%20rotate%2815%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%202v4M16%202v4M3%2010h18%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-202%20-225%29%20rotate%2815%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%202v4M16%202v4M3%2010h18%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-202%20375%29%20rotate%2815%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%202v4M16%202v4M3%2010h18%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22123%22%20cy%3D%2298%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28146%2075%29%20rotate%2818%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%203l2.800%205.700%206.200.900-4.500%204.400%201.100%206.200L12%2017.300l-5.600%202.900%201.100-6.200L3%209.600l6.200-.900z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28146%20-225%29%20rotate%2818%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%203l2.800%205.700%206.200.900-4.500%204.400%201.100%206.200L12%2017.300l-5.600%202.900%201.100-6.200L3%209.600l6.200-.900z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28146%20375%29%20rotate%2818%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%203l2.800%205.700%206.200.900-4.500%204.400%201.100%206.200L12%2017.300l-5.600%202.900%201.100-6.200L3%209.600l6.200-.900z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-154%2075%29%20rotate%2818%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%203l2.800%205.700%206.200.900-4.500%204.400%201.100%206.200L12%2017.300l-5.600%202.900%201.100-6.200L3%209.600l6.200-.900z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-154%20-225%29%20rotate%2818%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%203l2.800%205.700%206.200.900-4.500%204.400%201.100%206.200L12%2017.300l-5.600%202.900%201.100-6.200L3%209.600l6.200-.900z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-154%20375%29%20rotate%2818%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%203l2.800%205.700%206.200.900-4.500%204.400%201.100%206.200L12%2017.300l-5.600%202.900%201.100-6.200L3%209.600l6.200-.900z%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22171%22%20cy%3D%2298%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28203%2075%29%20rotate%2821%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%227.500%22%20cy%3D%2215.500%22%20r%3D%224.500%22/%3E%3Cpath%20d%3D%22M10.700%2012.300L20%203M16%207l3%203M13.500%209.500l2%202%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28203%20-225%29%20rotate%2821%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%227.500%22%20cy%3D%2215.500%22%20r%3D%224.500%22/%3E%3Cpath%20d%3D%22M10.700%2012.300L20%203M16%207l3%203M13.500%209.500l2%202%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28203%20375%29%20rotate%2821%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%227.500%22%20cy%3D%2215.500%22%20r%3D%224.500%22/%3E%3Cpath%20d%3D%22M10.700%2012.300L20%203M16%207l3%203M13.500%209.500l2%202%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-97%2075%29%20rotate%2821%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%227.500%22%20cy%3D%2215.500%22%20r%3D%224.500%22/%3E%3Cpath%20d%3D%22M10.700%2012.300L20%203M16%207l3%203M13.500%209.500l2%202%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-97%20-225%29%20rotate%2821%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%227.500%22%20cy%3D%2215.500%22%20r%3D%224.500%22/%3E%3Cpath%20d%3D%22M10.700%2012.300L20%203M16%207l3%203M13.500%209.500l2%202%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-97%20375%29%20rotate%2821%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%227.500%22%20cy%3D%2215.500%22%20r%3D%224.500%22/%3E%3Cpath%20d%3D%22M10.700%2012.300L20%203M16%207l3%203M13.500%209.500l2%202%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22228%22%20cy%3D%2298%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28251%2075%29%20rotate%2824%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M8%202h8l4%2010H4zM12%2012v6M8%2022v-1a3%203%200%200%201%203-3h2a3%203%200%200%201%203%203v1z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28251%20-225%29%20rotate%2824%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M8%202h8l4%2010H4zM12%2012v6M8%2022v-1a3%203%200%200%201%203-3h2a3%203%200%200%201%203%203v1z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28251%20375%29%20rotate%2824%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M8%202h8l4%2010H4zM12%2012v6M8%2022v-1a3%203%200%200%201%203-3h2a3%203%200%200%201%203%203v1z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-49%2075%29%20rotate%2824%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M8%202h8l4%2010H4zM12%2012v6M8%2022v-1a3%203%200%200%201%203-3h2a3%203%200%200%201%203%203v1z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-49%20-225%29%20rotate%2824%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M8%202h8l4%2010H4zM12%2012v6M8%2022v-1a3%203%200%200%201%203-3h2a3%203%200%200%201%203%203v1z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-49%20375%29%20rotate%2824%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M8%202h8l4%2010H4zM12%2012v6M8%2022v-1a3%203%200%200%201%203-3h2a3%203%200%200%201%203%203v1z%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22276%22%20cy%3D%2298%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28299%2075%29%20rotate%28-23%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%202v4M16%202v4M3%2010h18%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28299%20-225%29%20rotate%28-23%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%202v4M16%202v4M3%2010h18%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28299%20375%29%20rotate%28-23%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%202v4M16%202v4M3%2010h18%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-1%2075%29%20rotate%28-23%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%202v4M16%202v4M3%2010h18%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-1%20-225%29%20rotate%28-23%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%202v4M16%202v4M3%2010h18%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-1%20375%29%20rotate%28-23%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%202v4M16%202v4M3%2010h18%22/%3E%3C/g%3E%3Ccircle%20cx%3D%2224%22%20cy%3D%2298%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%2829%20130%29%20rotate%28-1%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M12%202v2M12%2020v2M4.900%204.900l1.400%201.400M17.700%2017.700l1.400%201.400M2%2012h2M20%2012h2M6.300%2017.700l-1.400%201.400M19.100%204.900l-1.400%201.400%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2829%20-170%29%20rotate%28-1%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M12%202v2M12%2020v2M4.900%204.900l1.400%201.400M17.700%2017.700l1.400%201.400M2%2012h2M20%2012h2M6.300%2017.700l-1.400%201.400M19.100%204.900l-1.400%201.400%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2829%20430%29%20rotate%28-1%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M12%202v2M12%2020v2M4.900%204.900l1.400%201.400M17.700%2017.700l1.400%201.400M2%2012h2M20%2012h2M6.300%2017.700l-1.400%201.400M19.100%204.900l-1.400%201.400%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-271%20130%29%20rotate%28-1%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M12%202v2M12%2020v2M4.900%204.900l1.400%201.400M17.700%2017.700l1.400%201.400M2%2012h2M20%2012h2M6.300%2017.700l-1.400%201.400M19.100%204.900l-1.400%201.400%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-271%20-170%29%20rotate%28-1%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M12%202v2M12%2020v2M4.900%204.900l1.400%201.400M17.700%2017.700l1.400%201.400M2%2012h2M20%2012h2M6.300%2017.700l-1.400%201.400M19.100%204.900l-1.400%201.400%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-271%20430%29%20rotate%28-1%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M12%202v2M12%2020v2M4.900%204.900l1.400%201.400M17.700%2017.700l1.400%201.400M2%2012h2M20%2012h2M6.300%2017.700l-1.400%201.400M19.100%204.900l-1.400%201.400%22/%3E%3C/g%3E%3Ccircle%20cx%3D%2254%22%20cy%3D%22153%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%2877%20130%29%20rotate%282%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M19%2017h2c.6%200%201-.4%201-1v-3c0-.9-.7-1.7-1.5-1.9L16%2010l-2.700-3.400A2%202%200%200%200%2011.800%206H5a2%202%200%200%200-1.800%201.1L2%2010v6c0%20.6.4%201%201%201h2M9%2017h6%22/%3E%3Ccircle%20cx%3D%227%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2877%20-170%29%20rotate%282%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M19%2017h2c.6%200%201-.4%201-1v-3c0-.9-.7-1.7-1.5-1.9L16%2010l-2.700-3.400A2%202%200%200%200%2011.800%206H5a2%202%200%200%200-1.800%201.1L2%2010v6c0%20.6.4%201%201%201h2M9%2017h6%22/%3E%3Ccircle%20cx%3D%227%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2877%20430%29%20rotate%282%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M19%2017h2c.6%200%201-.4%201-1v-3c0-.9-.7-1.7-1.5-1.9L16%2010l-2.700-3.400A2%202%200%200%200%2011.800%206H5a2%202%200%200%200-1.800%201.1L2%2010v6c0%20.6.4%201%201%201h2M9%2017h6%22/%3E%3Ccircle%20cx%3D%227%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-223%20130%29%20rotate%282%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M19%2017h2c.6%200%201-.4%201-1v-3c0-.9-.7-1.7-1.5-1.9L16%2010l-2.700-3.400A2%202%200%200%200%2011.800%206H5a2%202%200%200%200-1.800%201.1L2%2010v6c0%20.6.4%201%201%201h2M9%2017h6%22/%3E%3Ccircle%20cx%3D%227%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-223%20-170%29%20rotate%282%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M19%2017h2c.6%200%201-.4%201-1v-3c0-.9-.7-1.7-1.5-1.9L16%2010l-2.700-3.400A2%202%200%200%200%2011.800%206H5a2%202%200%200%200-1.800%201.1L2%2010v6c0%20.6.4%201%201%201h2M9%2017h6%22/%3E%3Ccircle%20cx%3D%227%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-223%20430%29%20rotate%282%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M19%2017h2c.6%200%201-.4%201-1v-3c0-.9-.7-1.7-1.5-1.9L16%2010l-2.700-3.400A2%202%200%200%200%2011.800%206H5a2%202%200%200%200-1.800%201.1L2%2010v6c0%20.6.4%201%201%201h2M9%2017h6%22/%3E%3Ccircle%20cx%3D%227%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22102%22%20cy%3D%22153%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28125%20130%29%20rotate%285%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M2%204v16M2%208h18a2%202%200%200%201%202%202v10M2%2017h20M6%208v9%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28125%20-170%29%20rotate%285%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M2%204v16M2%208h18a2%202%200%200%201%202%202v10M2%2017h20M6%208v9%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28125%20430%29%20rotate%285%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M2%204v16M2%208h18a2%202%200%200%201%202%202v10M2%2017h20M6%208v9%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-175%20130%29%20rotate%285%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M2%204v16M2%208h18a2%202%200%200%201%202%202v10M2%2017h20M6%208v9%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-175%20-170%29%20rotate%285%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M2%204v16M2%208h18a2%202%200%200%201%202%202v10M2%2017h20M6%208v9%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-175%20430%29%20rotate%285%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M2%204v16M2%208h18a2%202%200%200%201%202%202v10M2%2017h20M6%208v9%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22150%22%20cy%3D%22153%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28173%20130%29%20rotate%288%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M13%204h3a2%202%200%200%201%202%202v14M2%2020h3M13%2020h9M10%2012v.01M13%204.500v16.200a1%201%200%200%201-1.200%201L5%2020V5.500a2%202%200%200%201%201.500-1.900l4-1A2%202%200%200%201%2013%204.500z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28173%20-170%29%20rotate%288%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M13%204h3a2%202%200%200%201%202%202v14M2%2020h3M13%2020h9M10%2012v.01M13%204.500v16.200a1%201%200%200%201-1.200%201L5%2020V5.500a2%202%200%200%201%201.500-1.900l4-1A2%202%200%200%201%2013%204.500z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28173%20430%29%20rotate%288%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M13%204h3a2%202%200%200%201%202%202v14M2%2020h3M13%2020h9M10%2012v.01M13%204.500v16.200a1%201%200%200%201-1.200%201L5%2020V5.500a2%202%200%200%201%201.500-1.900l4-1A2%202%200%200%201%2013%204.500z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-127%20130%29%20rotate%288%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M13%204h3a2%202%200%200%201%202%202v14M2%2020h3M13%2020h9M10%2012v.01M13%204.500v16.200a1%201%200%200%201-1.200%201L5%2020V5.500a2%202%200%200%201%201.500-1.900l4-1A2%202%200%200%201%2013%204.500z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-127%20-170%29%20rotate%288%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M13%204h3a2%202%200%200%201%202%202v14M2%2020h3M13%2020h9M10%2012v.01M13%204.500v16.200a1%201%200%200%201-1.200%201L5%2020V5.500a2%202%200%200%201%201.500-1.900l4-1A2%202%200%200%201%2013%204.500z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-127%20430%29%20rotate%288%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M13%204h3a2%202%200%200%201%202%202v14M2%2020h3M13%2020h9M10%2012v.01M13%204.500v16.200a1%201%200%200%201-1.200%201L5%2020V5.500a2%202%200%200%201%201.500-1.900l4-1A2%202%200%200%201%2013%204.500z%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22198%22%20cy%3D%22153%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28221%20130%29%20rotate%2811%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M12%202v2M12%2020v2M4.900%204.900l1.400%201.400M17.700%2017.700l1.400%201.400M2%2012h2M20%2012h2M6.300%2017.700l-1.400%201.400M19.100%204.900l-1.400%201.400%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28221%20-170%29%20rotate%2811%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M12%202v2M12%2020v2M4.900%204.900l1.400%201.400M17.700%2017.700l1.400%201.400M2%2012h2M20%2012h2M6.300%2017.700l-1.400%201.400M19.100%204.900l-1.400%201.400%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28221%20430%29%20rotate%2811%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M12%202v2M12%2020v2M4.900%204.900l1.400%201.400M17.700%2017.700l1.400%201.400M2%2012h2M20%2012h2M6.300%2017.700l-1.400%201.400M19.100%204.900l-1.400%201.400%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-79%20130%29%20rotate%2811%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M12%202v2M12%2020v2M4.900%204.900l1.400%201.400M17.700%2017.700l1.400%201.400M2%2012h2M20%2012h2M6.300%2017.700l-1.400%201.400M19.100%204.900l-1.400%201.400%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-79%20-170%29%20rotate%2811%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M12%202v2M12%2020v2M4.900%204.900l1.400%201.400M17.700%2017.700l1.400%201.400M2%2012h2M20%2012h2M6.300%2017.700l-1.400%201.400M19.100%204.900l-1.400%201.400%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-79%20430%29%20rotate%2811%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M12%202v2M12%2020v2M4.900%204.900l1.400%201.400M17.700%2017.700l1.400%201.400M2%2012h2M20%2012h2M6.300%2017.700l-1.400%201.400M19.100%204.900l-1.400%201.400%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22246%22%20cy%3D%22153%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28278%20130%29%20rotate%2814%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M19%2017h2c.6%200%201-.4%201-1v-3c0-.9-.7-1.7-1.5-1.9L16%2010l-2.700-3.400A2%202%200%200%200%2011.800%206H5a2%202%200%200%200-1.800%201.1L2%2010v6c0%20.6.4%201%201%201h2M9%2017h6%22/%3E%3Ccircle%20cx%3D%227%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28278%20-170%29%20rotate%2814%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M19%2017h2c.6%200%201-.4%201-1v-3c0-.9-.7-1.7-1.5-1.9L16%2010l-2.700-3.400A2%202%200%200%200%2011.800%206H5a2%202%200%200%200-1.800%201.1L2%2010v6c0%20.6.4%201%201%201h2M9%2017h6%22/%3E%3Ccircle%20cx%3D%227%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28278%20430%29%20rotate%2814%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M19%2017h2c.6%200%201-.4%201-1v-3c0-.9-.7-1.7-1.5-1.9L16%2010l-2.700-3.400A2%202%200%200%200%2011.800%206H5a2%202%200%200%200-1.800%201.1L2%2010v6c0%20.6.4%201%201%201h2M9%2017h6%22/%3E%3Ccircle%20cx%3D%227%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-22%20130%29%20rotate%2814%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M19%2017h2c.6%200%201-.4%201-1v-3c0-.9-.7-1.7-1.5-1.9L16%2010l-2.700-3.400A2%202%200%200%200%2011.800%206H5a2%202%200%200%200-1.800%201.1L2%2010v6c0%20.6.4%201%201%201h2M9%2017h6%22/%3E%3Ccircle%20cx%3D%227%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-22%20-170%29%20rotate%2814%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M19%2017h2c.6%200%201-.4%201-1v-3c0-.9-.7-1.7-1.5-1.9L16%2010l-2.700-3.400A2%202%200%200%200%2011.800%206H5a2%202%200%200%200-1.800%201.1L2%2010v6c0%20.6.4%201%201%201h2M9%2017h6%22/%3E%3Ccircle%20cx%3D%227%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-22%20430%29%20rotate%2814%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M19%2017h2c.6%200%201-.4%201-1v-3c0-.9-.7-1.7-1.5-1.9L16%2010l-2.700-3.400A2%202%200%200%200%2011.800%206H5a2%202%200%200%200-1.800%201.1L2%2010v6c0%20.6.4%201%201%201h2M9%2017h6%22/%3E%3Ccircle%20cx%3D%227%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3C/g%3E%3Ccircle%20cx%3D%223%22%20cy%3D%22153%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%2849%20174%29%20rotate%28-14%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%227.500%22%20cy%3D%2215.500%22%20r%3D%224.500%22/%3E%3Cpath%20d%3D%22M10.700%2012.300L20%203M16%207l3%203M13.500%209.500l2%202%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2849%20-126%29%20rotate%28-14%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%227.500%22%20cy%3D%2215.500%22%20r%3D%224.500%22/%3E%3Cpath%20d%3D%22M10.700%2012.300L20%203M16%207l3%203M13.500%209.500l2%202%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2849%20474%29%20rotate%28-14%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%227.500%22%20cy%3D%2215.500%22%20r%3D%224.500%22/%3E%3Cpath%20d%3D%22M10.700%2012.300L20%203M16%207l3%203M13.500%209.500l2%202%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-251%20174%29%20rotate%28-14%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%227.500%22%20cy%3D%2215.500%22%20r%3D%224.500%22/%3E%3Cpath%20d%3D%22M10.700%2012.300L20%203M16%207l3%203M13.500%209.500l2%202%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-251%20-126%29%20rotate%28-14%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%227.500%22%20cy%3D%2215.500%22%20r%3D%224.500%22/%3E%3Cpath%20d%3D%22M10.700%2012.300L20%203M16%207l3%203M13.500%209.500l2%202%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-251%20474%29%20rotate%28-14%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%227.500%22%20cy%3D%2215.500%22%20r%3D%224.500%22/%3E%3Cpath%20d%3D%22M10.700%2012.300L20%203M16%207l3%203M13.500%209.500l2%202%22/%3E%3C/g%3E%3Ccircle%20cx%3D%2274%22%20cy%3D%22197%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%2897%20174%29%20rotate%28-11%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%209V6a2%202%200%200%200-2-2H6a2%202%200%200%200-2%202v3M2%2011v5a2%202%200%200%200%202%202h16a2%202%200%200%200%202-2v-5a2%202%200%200%200-4%200v2H6v-2a2%202%200%200%200-4%200zM4%2018v2M20%2018v2%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2897%20-126%29%20rotate%28-11%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%209V6a2%202%200%200%200-2-2H6a2%202%200%200%200-2%202v3M2%2011v5a2%202%200%200%200%202%202h16a2%202%200%200%200%202-2v-5a2%202%200%200%200-4%200v2H6v-2a2%202%200%200%200-4%200zM4%2018v2M20%2018v2%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2897%20474%29%20rotate%28-11%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%209V6a2%202%200%200%200-2-2H6a2%202%200%200%200-2%202v3M2%2011v5a2%202%200%200%200%202%202h16a2%202%200%200%200%202-2v-5a2%202%200%200%200-4%200v2H6v-2a2%202%200%200%200-4%200zM4%2018v2M20%2018v2%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-203%20174%29%20rotate%28-11%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%209V6a2%202%200%200%200-2-2H6a2%202%200%200%200-2%202v3M2%2011v5a2%202%200%200%200%202%202h16a2%202%200%200%200%202-2v-5a2%202%200%200%200-4%200v2H6v-2a2%202%200%200%200-4%200zM4%2018v2M20%2018v2%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-203%20-126%29%20rotate%28-11%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%209V6a2%202%200%200%200-2-2H6a2%202%200%200%200-2%202v3M2%2011v5a2%202%200%200%200%202%202h16a2%202%200%200%200%202-2v-5a2%202%200%200%200-4%200v2H6v-2a2%202%200%200%200-4%200zM4%2018v2M20%2018v2%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-203%20474%29%20rotate%28-11%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%209V6a2%202%200%200%200-2-2H6a2%202%200%200%200-2%202v3M2%2011v5a2%202%200%200%200%202%202h16a2%202%200%200%200%202-2v-5a2%202%200%200%200-4%200v2H6v-2a2%202%200%200%200-4%200zM4%2018v2M20%2018v2%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22122%22%20cy%3D%22197%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28154%20174%29%20rotate%28-8%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%202v4M16%202v4M3%2010h18%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28154%20-126%29%20rotate%28-8%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%202v4M16%202v4M3%2010h18%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28154%20474%29%20rotate%28-8%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%202v4M16%202v4M3%2010h18%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-146%20174%29%20rotate%28-8%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%202v4M16%202v4M3%2010h18%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-146%20-126%29%20rotate%28-8%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%202v4M16%202v4M3%2010h18%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-146%20474%29%20rotate%28-8%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%202v4M16%202v4M3%2010h18%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22179%22%20cy%3D%22197%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28202%20174%29%20rotate%28-5%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%2020h.01M2%208.800a15%2015%200%200%201%2020%200M5%2012.900a10%2010%200%200%201%2014%200M8.500%2016.400a5%205%200%200%201%207%200%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28202%20-126%29%20rotate%28-5%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%2020h.01M2%208.800a15%2015%200%200%201%2020%200M5%2012.900a10%2010%200%200%201%2014%200M8.500%2016.400a5%205%200%200%201%207%200%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28202%20474%29%20rotate%28-5%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%2020h.01M2%208.800a15%2015%200%200%201%2020%200M5%2012.900a10%2010%200%200%201%2014%200M8.500%2016.400a5%205%200%200%201%207%200%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-98%20174%29%20rotate%28-5%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%2020h.01M2%208.800a15%2015%200%200%201%2020%200M5%2012.900a10%2010%200%200%201%2014%200M8.500%2016.400a5%205%200%200%201%207%200%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-98%20-126%29%20rotate%28-5%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%2020h.01M2%208.800a15%2015%200%200%201%2020%200M5%2012.900a10%2010%200%200%201%2014%200M8.500%2016.400a5%205%200%200%201%207%200%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-98%20474%29%20rotate%28-5%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%2020h.01M2%208.800a15%2015%200%200%201%2020%200M5%2012.900a10%2010%200%200%201%2014%200M8.500%2016.400a5%205%200%200%201%207%200%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22227%22%20cy%3D%22197%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28250%20174%29%20rotate%28-2%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%227.500%22%20cy%3D%2215.500%22%20r%3D%224.500%22/%3E%3Cpath%20d%3D%22M10.700%2012.300L20%203M16%207l3%203M13.500%209.500l2%202%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28250%20-126%29%20rotate%28-2%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%227.500%22%20cy%3D%2215.500%22%20r%3D%224.500%22/%3E%3Cpath%20d%3D%22M10.700%2012.300L20%203M16%207l3%203M13.500%209.500l2%202%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28250%20474%29%20rotate%28-2%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%227.500%22%20cy%3D%2215.500%22%20r%3D%224.500%22/%3E%3Cpath%20d%3D%22M10.700%2012.300L20%203M16%207l3%203M13.500%209.500l2%202%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-50%20174%29%20rotate%28-2%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%227.500%22%20cy%3D%2215.500%22%20r%3D%224.500%22/%3E%3Cpath%20d%3D%22M10.700%2012.300L20%203M16%207l3%203M13.500%209.500l2%202%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-50%20-126%29%20rotate%28-2%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%227.500%22%20cy%3D%2215.500%22%20r%3D%224.500%22/%3E%3Cpath%20d%3D%22M10.700%2012.300L20%203M16%207l3%203M13.500%209.500l2%202%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-50%20474%29%20rotate%28-2%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Ccircle%20cx%3D%227.500%22%20cy%3D%2215.500%22%20r%3D%224.500%22/%3E%3Cpath%20d%3D%22M10.700%2012.300L20%203M16%207l3%203M13.500%209.500l2%202%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22275%22%20cy%3D%22197%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28298%20174%29%20rotate%281%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%209V6a2%202%200%200%200-2-2H6a2%202%200%200%200-2%202v3M2%2011v5a2%202%200%200%200%202%202h16a2%202%200%200%200%202-2v-5a2%202%200%200%200-4%200v2H6v-2a2%202%200%200%200-4%200zM4%2018v2M20%2018v2%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28298%20-126%29%20rotate%281%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%209V6a2%202%200%200%200-2-2H6a2%202%200%200%200-2%202v3M2%2011v5a2%202%200%200%200%202%202h16a2%202%200%200%200%202-2v-5a2%202%200%200%200-4%200v2H6v-2a2%202%200%200%200-4%200zM4%2018v2M20%2018v2%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28298%20474%29%20rotate%281%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%209V6a2%202%200%200%200-2-2H6a2%202%200%200%200-2%202v3M2%2011v5a2%202%200%200%200%202%202h16a2%202%200%200%200%202-2v-5a2%202%200%200%200-4%200v2H6v-2a2%202%200%200%200-4%200zM4%2018v2M20%2018v2%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-2%20174%29%20rotate%281%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%209V6a2%202%200%200%200-2-2H6a2%202%200%200%200-2%202v3M2%2011v5a2%202%200%200%200%202%202h16a2%202%200%200%200%202-2v-5a2%202%200%200%200-4%200v2H6v-2a2%202%200%200%200-4%200zM4%2018v2M20%2018v2%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-2%20-126%29%20rotate%281%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%209V6a2%202%200%200%200-2-2H6a2%202%200%200%200-2%202v3M2%2011v5a2%202%200%200%200%202%202h16a2%202%200%200%200%202-2v-5a2%202%200%200%200-4%200v2H6v-2a2%202%200%200%200-4%200zM4%2018v2M20%2018v2%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-2%20474%29%20rotate%281%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%209V6a2%202%200%200%200-2-2H6a2%202%200%200%200-2%202v3M2%2011v5a2%202%200%200%200%202%202h16a2%202%200%200%200%202-2v-5a2%202%200%200%200-4%200v2H6v-2a2%202%200%200%200-4%200zM4%2018v2M20%2018v2%22/%3E%3C/g%3E%3Ccircle%20cx%3D%2223%22%20cy%3D%22197%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%2828%20229%29%20rotate%2823%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M13%204h3a2%202%200%200%201%202%202v14M2%2020h3M13%2020h9M10%2012v.01M13%204.500v16.200a1%201%200%200%201-1.200%201L5%2020V5.500a2%202%200%200%201%201.500-1.900l4-1A2%202%200%200%201%2013%204.500z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2828%20-71%29%20rotate%2823%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M13%204h3a2%202%200%200%201%202%202v14M2%2020h3M13%2020h9M10%2012v.01M13%204.500v16.200a1%201%200%200%201-1.200%201L5%2020V5.500a2%202%200%200%201%201.500-1.900l4-1A2%202%200%200%201%2013%204.500z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2828%20529%29%20rotate%2823%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M13%204h3a2%202%200%200%201%202%202v14M2%2020h3M13%2020h9M10%2012v.01M13%204.500v16.200a1%201%200%200%201-1.200%201L5%2020V5.500a2%202%200%200%201%201.500-1.900l4-1A2%202%200%200%201%2013%204.500z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-272%20229%29%20rotate%2823%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M13%204h3a2%202%200%200%201%202%202v14M2%2020h3M13%2020h9M10%2012v.01M13%204.500v16.200a1%201%200%200%201-1.200%201L5%2020V5.500a2%202%200%200%201%201.500-1.900l4-1A2%202%200%200%201%2013%204.500z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-272%20-71%29%20rotate%2823%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M13%204h3a2%202%200%200%201%202%202v14M2%2020h3M13%2020h9M10%2012v.01M13%204.500v16.200a1%201%200%200%201-1.200%201L5%2020V5.500a2%202%200%200%201%201.500-1.900l4-1A2%202%200%200%201%2013%204.500z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-272%20529%29%20rotate%2823%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M13%204h3a2%202%200%200%201%202%202v14M2%2020h3M13%2020h9M10%2012v.01M13%204.500v16.200a1%201%200%200%201-1.200%201L5%2020V5.500a2%202%200%200%201%201.500-1.900l4-1A2%202%200%200%201%2013%204.500z%22/%3E%3C/g%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%22252%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%2876%20229%29%20rotate%28-24%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M7.900%2020A9%209%200%201%200%204%2016.100L2%2022z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2876%20-71%29%20rotate%28-24%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M7.900%2020A9%209%200%201%200%204%2016.100L2%2022z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2876%20529%29%20rotate%28-24%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M7.900%2020A9%209%200%201%200%204%2016.100L2%2022z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-224%20229%29%20rotate%28-24%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M7.900%2020A9%209%200%201%200%204%2016.100L2%2022z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-224%20-71%29%20rotate%28-24%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M7.900%2020A9%209%200%201%200%204%2016.100L2%2022z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-224%20529%29%20rotate%28-24%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M7.900%2020A9%209%200%201%200%204%2016.100L2%2022z%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22101%22%20cy%3D%22252%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28124%20229%29%20rotate%28-21%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M19%2017h2c.6%200%201-.4%201-1v-3c0-.9-.7-1.7-1.5-1.9L16%2010l-2.700-3.400A2%202%200%200%200%2011.800%206H5a2%202%200%200%200-1.800%201.1L2%2010v6c0%20.6.4%201%201%201h2M9%2017h6%22/%3E%3Ccircle%20cx%3D%227%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28124%20-71%29%20rotate%28-21%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M19%2017h2c.6%200%201-.4%201-1v-3c0-.9-.7-1.7-1.5-1.9L16%2010l-2.700-3.400A2%202%200%200%200%2011.800%206H5a2%202%200%200%200-1.800%201.1L2%2010v6c0%20.6.4%201%201%201h2M9%2017h6%22/%3E%3Ccircle%20cx%3D%227%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28124%20529%29%20rotate%28-21%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M19%2017h2c.6%200%201-.4%201-1v-3c0-.9-.7-1.7-1.5-1.9L16%2010l-2.700-3.400A2%202%200%200%200%2011.800%206H5a2%202%200%200%200-1.800%201.1L2%2010v6c0%20.6.4%201%201%201h2M9%2017h6%22/%3E%3Ccircle%20cx%3D%227%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-176%20229%29%20rotate%28-21%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M19%2017h2c.6%200%201-.4%201-1v-3c0-.9-.7-1.7-1.5-1.9L16%2010l-2.700-3.400A2%202%200%200%200%2011.800%206H5a2%202%200%200%200-1.800%201.1L2%2010v6c0%20.6.4%201%201%201h2M9%2017h6%22/%3E%3Ccircle%20cx%3D%227%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-176%20-71%29%20rotate%28-21%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M19%2017h2c.6%200%201-.4%201-1v-3c0-.9-.7-1.7-1.5-1.9L16%2010l-2.700-3.400A2%202%200%200%200%2011.800%206H5a2%202%200%200%200-1.800%201.1L2%2010v6c0%20.6.4%201%201%201h2M9%2017h6%22/%3E%3Ccircle%20cx%3D%227%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-176%20529%29%20rotate%28-21%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M19%2017h2c.6%200%201-.4%201-1v-3c0-.9-.7-1.7-1.5-1.9L16%2010l-2.700-3.400A2%202%200%200%200%2011.800%206H5a2%202%200%200%200-1.800%201.1L2%2010v6c0%20.6.4%201%201%201h2M9%2017h6%22/%3E%3Ccircle%20cx%3D%227%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2217%22%20r%3D%222%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22149%22%20cy%3D%22252%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28172%20229%29%20rotate%28-18%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%2010c0%205-8%2012-8%2012s-8-7-8-12a8%208%200%200%201%2016%200z%22/%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2210%22%20r%3D%223%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28172%20-71%29%20rotate%28-18%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%2010c0%205-8%2012-8%2012s-8-7-8-12a8%208%200%200%201%2016%200z%22/%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2210%22%20r%3D%223%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28172%20529%29%20rotate%28-18%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%2010c0%205-8%2012-8%2012s-8-7-8-12a8%208%200%200%201%2016%200z%22/%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2210%22%20r%3D%223%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-128%20229%29%20rotate%28-18%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%2010c0%205-8%2012-8%2012s-8-7-8-12a8%208%200%200%201%2016%200z%22/%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2210%22%20r%3D%223%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-128%20-71%29%20rotate%28-18%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%2010c0%205-8%2012-8%2012s-8-7-8-12a8%208%200%200%201%2016%200z%22/%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2210%22%20r%3D%223%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-128%20529%29%20rotate%28-18%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%2010c0%205-8%2012-8%2012s-8-7-8-12a8%208%200%200%201%2016%200z%22/%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2210%22%20r%3D%223%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22197%22%20cy%3D%22252%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28229%20229%29%20rotate%28-15%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M13%204h3a2%202%200%200%201%202%202v14M2%2020h3M13%2020h9M10%2012v.01M13%204.500v16.200a1%201%200%200%201-1.200%201L5%2020V5.500a2%202%200%200%201%201.500-1.900l4-1A2%202%200%200%201%2013%204.500z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28229%20-71%29%20rotate%28-15%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M13%204h3a2%202%200%200%201%202%202v14M2%2020h3M13%2020h9M10%2012v.01M13%204.500v16.200a1%201%200%200%201-1.200%201L5%2020V5.500a2%202%200%200%201%201.500-1.900l4-1A2%202%200%200%201%2013%204.500z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28229%20529%29%20rotate%28-15%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M13%204h3a2%202%200%200%201%202%202v14M2%2020h3M13%2020h9M10%2012v.01M13%204.500v16.200a1%201%200%200%201-1.200%201L5%2020V5.500a2%202%200%200%201%201.500-1.900l4-1A2%202%200%200%201%2013%204.500z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-71%20229%29%20rotate%28-15%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M13%204h3a2%202%200%200%201%202%202v14M2%2020h3M13%2020h9M10%2012v.01M13%204.500v16.200a1%201%200%200%201-1.200%201L5%2020V5.500a2%202%200%200%201%201.500-1.900l4-1A2%202%200%200%201%2013%204.500z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-71%20-71%29%20rotate%28-15%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M13%204h3a2%202%200%200%201%202%202v14M2%2020h3M13%2020h9M10%2012v.01M13%204.500v16.200a1%201%200%200%201-1.200%201L5%2020V5.500a2%202%200%200%201%201.500-1.900l4-1A2%202%200%200%201%2013%204.500z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-71%20529%29%20rotate%28-15%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M13%204h3a2%202%200%200%201%202%202v14M2%2020h3M13%2020h9M10%2012v.01M13%204.500v16.200a1%201%200%200%201-1.200%201L5%2020V5.500a2%202%200%200%201%201.500-1.900l4-1A2%202%200%200%201%2013%204.500z%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22254%22%20cy%3D%22252%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28277%20229%29%20rotate%28-12%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M7.900%2020A9%209%200%201%200%204%2016.100L2%2022z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28277%20-71%29%20rotate%28-12%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M7.900%2020A9%209%200%201%200%204%2016.100L2%2022z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28277%20529%29%20rotate%28-12%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M7.900%2020A9%209%200%201%200%204%2016.100L2%2022z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-23%20229%29%20rotate%28-12%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M7.900%2020A9%209%200%201%200%204%2016.100L2%2022z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-23%20-71%29%20rotate%28-12%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M7.900%2020A9%209%200%201%200%204%2016.100L2%2022z%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-23%20529%29%20rotate%28-12%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M7.900%2020A9%209%200%201%200%204%2016.100L2%2022z%22/%3E%3C/g%3E%3Ccircle%20cx%3D%222%22%20cy%3D%22252%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%2848%20273%29%20rotate%2810%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%2020h.01M2%208.800a15%2015%200%200%201%2020%200M5%2012.900a10%2010%200%200%201%2014%200M8.500%2016.400a5%205%200%200%201%207%200%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2848%20-27%29%20rotate%2810%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%2020h.01M2%208.800a15%2015%200%200%201%2020%200M5%2012.900a10%2010%200%200%201%2014%200M8.500%2016.400a5%205%200%200%201%207%200%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2848%20573%29%20rotate%2810%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%2020h.01M2%208.800a15%2015%200%200%201%2020%200M5%2012.900a10%2010%200%200%201%2014%200M8.500%2016.400a5%205%200%200%201%207%200%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-252%20273%29%20rotate%2810%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%2020h.01M2%208.800a15%2015%200%200%201%2020%200M5%2012.900a10%2010%200%200%201%2014%200M8.500%2016.400a5%205%200%200%201%207%200%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-252%20-27%29%20rotate%2810%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%2020h.01M2%208.800a15%2015%200%200%201%2020%200M5%2012.900a10%2010%200%200%201%2014%200M8.500%2016.400a5%205%200%200%201%207%200%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-252%20573%29%20rotate%2810%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%2020h.01M2%208.800a15%2015%200%200%201%2020%200M5%2012.900a10%2010%200%200%201%2014%200M8.500%2016.400a5%205%200%200%201%207%200%22/%3E%3C/g%3E%3Ccircle%20cx%3D%2273%22%20cy%3D%22296%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%2896%20273%29%20rotate%2813%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2896%20-27%29%20rotate%2813%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%2896%20573%29%20rotate%2813%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-204%20273%29%20rotate%2813%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-204%20-27%29%20rotate%2813%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-204%20573%29%20rotate%2813%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22121%22%20cy%3D%22296%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28153%20273%29%20rotate%2816%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%209V6a2%202%200%200%200-2-2H6a2%202%200%200%200-2%202v3M2%2011v5a2%202%200%200%200%202%202h16a2%202%200%200%200%202-2v-5a2%202%200%200%200-4%200v2H6v-2a2%202%200%200%200-4%200zM4%2018v2M20%2018v2%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28153%20-27%29%20rotate%2816%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%209V6a2%202%200%200%200-2-2H6a2%202%200%200%200-2%202v3M2%2011v5a2%202%200%200%200%202%202h16a2%202%200%200%200%202-2v-5a2%202%200%200%200-4%200v2H6v-2a2%202%200%200%200-4%200zM4%2018v2M20%2018v2%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28153%20573%29%20rotate%2816%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%209V6a2%202%200%200%200-2-2H6a2%202%200%200%200-2%202v3M2%2011v5a2%202%200%200%200%202%202h16a2%202%200%200%200%202-2v-5a2%202%200%200%200-4%200v2H6v-2a2%202%200%200%200-4%200zM4%2018v2M20%2018v2%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-147%20273%29%20rotate%2816%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%209V6a2%202%200%200%200-2-2H6a2%202%200%200%200-2%202v3M2%2011v5a2%202%200%200%200%202%202h16a2%202%200%200%200%202-2v-5a2%202%200%200%200-4%200v2H6v-2a2%202%200%200%200-4%200zM4%2018v2M20%2018v2%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-147%20-27%29%20rotate%2816%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%209V6a2%202%200%200%200-2-2H6a2%202%200%200%200-2%202v3M2%2011v5a2%202%200%200%200%202%202h16a2%202%200%200%200%202-2v-5a2%202%200%200%200-4%200v2H6v-2a2%202%200%200%200-4%200zM4%2018v2M20%2018v2%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-147%20573%29%20rotate%2816%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M20%209V6a2%202%200%200%200-2-2H6a2%202%200%200%200-2%202v3M2%2011v5a2%202%200%200%200%202%202h16a2%202%200%200%200%202-2v-5a2%202%200%200%200-4%200v2H6v-2a2%202%200%200%200-4%200zM4%2018v2M20%2018v2%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22178%22%20cy%3D%22296%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28201%20273%29%20rotate%2819%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M10%202v2M14%202v2M6%202v2M16%208a1%201%200%200%201%201%201v8a4%204%200%200%201-4%204H7a4%204%200%200%201-4-4V9a1%201%200%200%201%201-1h14a4%204%200%201%201%200%208h-1%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28201%20-27%29%20rotate%2819%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M10%202v2M14%202v2M6%202v2M16%208a1%201%200%200%201%201%201v8a4%204%200%200%201-4%204H7a4%204%200%200%201-4-4V9a1%201%200%200%201%201-1h14a4%204%200%201%201%200%208h-1%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28201%20573%29%20rotate%2819%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M10%202v2M14%202v2M6%202v2M16%208a1%201%200%200%201%201%201v8a4%204%200%200%201-4%204H7a4%204%200%200%201-4-4V9a1%201%200%200%201%201-1h14a4%204%200%201%201%200%208h-1%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-99%20273%29%20rotate%2819%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M10%202v2M14%202v2M6%202v2M16%208a1%201%200%200%201%201%201v8a4%204%200%200%201-4%204H7a4%204%200%200%201-4-4V9a1%201%200%200%201%201-1h14a4%204%200%201%201%200%208h-1%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-99%20-27%29%20rotate%2819%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M10%202v2M14%202v2M6%202v2M16%208a1%201%200%200%201%201%201v8a4%204%200%200%201-4%204H7a4%204%200%200%201-4-4V9a1%201%200%200%201%201-1h14a4%204%200%201%201%200%208h-1%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-99%20573%29%20rotate%2819%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M10%202v2M14%202v2M6%202v2M16%208a1%201%200%200%201%201%201v8a4%204%200%200%201-4%204H7a4%204%200%200%201-4-4V9a1%201%200%200%201%201-1h14a4%204%200%201%201%200%208h-1%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22226%22%20cy%3D%22296%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28249%20273%29%20rotate%2822%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%2020h.01M2%208.800a15%2015%200%200%201%2020%200M5%2012.900a10%2010%200%200%201%2014%200M8.500%2016.400a5%205%200%200%201%207%200%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28249%20-27%29%20rotate%2822%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%2020h.01M2%208.800a15%2015%200%200%201%2020%200M5%2012.900a10%2010%200%200%201%2014%200M8.500%2016.400a5%205%200%200%201%207%200%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28249%20573%29%20rotate%2822%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%2020h.01M2%208.800a15%2015%200%200%201%2020%200M5%2012.900a10%2010%200%200%201%2014%200M8.500%2016.400a5%205%200%200%201%207%200%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-51%20273%29%20rotate%2822%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%2020h.01M2%208.800a15%2015%200%200%201%2020%200M5%2012.900a10%2010%200%200%201%2014%200M8.500%2016.400a5%205%200%200%201%207%200%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-51%20-27%29%20rotate%2822%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%2020h.01M2%208.800a15%2015%200%200%201%2020%200M5%2012.900a10%2010%200%200%201%2014%200M8.500%2016.400a5%205%200%200%201%207%200%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-51%20573%29%20rotate%2822%29%20scale%280.78%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M12%2020h.01M2%208.800a15%2015%200%200%201%2020%200M5%2012.900a10%2010%200%200%201%2014%200M8.500%2016.400a5%205%200%200%201%207%200%22/%3E%3C/g%3E%3Ccircle%20cx%3D%22274%22%20cy%3D%22296%22%20r%3D%221.3%22/%3E%3Cg%20transform%3D%22translate%28297%20273%29%20rotate%28-25%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28297%20-27%29%20rotate%28-25%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28297%20573%29%20rotate%28-25%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-3%20273%29%20rotate%28-25%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-3%20-27%29%20rotate%28-25%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Cg%20transform%3D%22translate%28-3%20573%29%20rotate%28-25%29%20scale%280.92%29%20translate%28-12%20-12%29%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208M5%209.500V21h14V9.500M10%2021v-6h4v6%22/%3E%3C/g%3E%3Ccircle%20cx%3D%2222%22%20cy%3D%22296%22%20r%3D%221.3%22/%3E%3C/svg%3E");opacity:.075}',
      'body.chatmode::after{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(90% 55% at 100% 8%,rgba(224,133,96,.22),transparent 70%),radial-gradient(90% 55% at 0% 92%,rgba(212,162,75,.18),transparent 70%)}',
      'body.chatmode{background:transparent}',
      'body.chatmode #app{padding-top:0}',
      'body.chatmode .top{position:static;margin:0 -14px;padding:10px 12px;background:var(--card);box-shadow:0 1px 8px rgba(0,0,0,.12)}',
      'body.chatmode #msgs.wa{background:none;margin:0 -6px;padding:8px 6px 10px;border-radius:0}',
      'body.chatmode #msgs.wa>:first-child{margin-top:auto}',
      'body.chatmode #msgs.wa>*{flex-shrink:0}',
      '.wab{position:relative;margin-inline:7px;border-radius:14px;box-shadow:0 1px 2px rgba(0,0,0,.18)}',
      '.wab.in{border:0}',
      '.wab.first::before{content:"";position:absolute;top:0;width:8px;height:12px;background:var(--card)}',
      '.wab.in.first{border-start-start-radius:0}.wab.out.first{border-start-end-radius:0}',
      '.wab.in.first::before{left:-7px;clip-path:polygon(0 0,100% 0,100% 100%)}',
      '.wab.out.first::before{right:-7px;background:var(--accent2);clip-path:polygon(0 0,100% 0,0 100%)}',
      '[dir=rtl] .wab.in.first::before{left:auto;right:-7px;clip-path:polygon(0 0,100% 0,0 100%)}',
      '[dir=rtl] .wab.out.first::before{right:auto;left:-7px;clip-path:polygon(0 0,100% 0,100% 100%)}',
      '.wad{border:0;border-radius:8px;box-shadow:0 1px 3px rgba(0,0,0,.12);font-weight:600}',
      'body.chatmode #composer{padding:6px 0 calc(8px + env(safe-area-inset-bottom))}',
      '.wacomp input{min-height:48px;margin:0;border:0;box-shadow:0 1px 4px rgba(0,0,0,.2)}',
      '.wasend{width:48px;height:48px}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function chatDayLabel(d) {
    var now = new Date();
    var a = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    var b = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    var diff = Math.round((b - a) / 86400000);
    if (diff === 0) { return tf('ch.today', 'Today', 'اليوم'); }
    if (diff === 1) { return tf('ch.yesterday', 'Yesterday', 'أمس'); }
    return d.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { dateStyle: 'medium' });
  }

  function fitChat() {
    if (!document.body.classList.contains('chatmode')) { return; }
    var h = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    app.style.height = h + 'px';
    window.scrollTo(0, 0);
    var m = $('#msgs');
    if (m && document.activeElement && document.activeElement.id === 'mtext') { m.scrollTop = m.scrollHeight; }
  }
  var chatFitBound = false;
  function enterChatMode() {
    document.body.classList.add('chatmode');
    fitChat();
    if (!chatFitBound) {
      chatFitBound = true;
      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', fitChat);
        window.visualViewport.addEventListener('scroll', fitChat);
      }
      window.addEventListener('resize', fitChat);
    }
  }

  function viewChat(p) {
    ensureChartStyles();
    ensureChatStyles();
    page('bookings', p.title, '<div id="msgs">' + spinnerHtml() + '</div>' +
         '<div id="composer"></div>', true);
    enterChatMode();
    var open = p.open;
    var sig = '';
    async function load() {
      var rows;
      try { rows = await rpc('list_messages', { p_booking_id: p.id }); } catch (error) { return; }
      var box = $('#msgs');
      if (!box) { return; }
      if (rows.length) { open = rows[0].chat_open; }
      var closedEmpty = !open && !rows.length;
      var nowSig = rows.length + '|' + (rows.length ? rows[rows.length - 1].created_at + rows[rows.length - 1].body : '') + '|' + open;
      if (nowSig !== sig) {
        var nearBottom = !sig || (box.scrollHeight - box.scrollTop - box.clientHeight) < 120;
        sig = nowSig;
        var prevMine = null, prevDay = '';
        box.className = rows.length ? 'wa' : '';
        box.innerHTML = closedEmpty ? '<div class="chat-empty">' + CHAT_CLOSED_ART + '<h3>' + esc(tf('ch.closedTitle', 'Chat closed', 'المحادثة مغلقة')) + '</h3><p class="muted">' + esc(t('ch.closed')) + '</p></div>' : rows.length ? rows.map(function (m) {
          var d = new Date(m.created_at);
          var day = d.toDateString();
          var html = '';
          if (day !== prevDay) { html += '<div class="wad">' + esc(chatDayLabel(d)) + '</div>'; }
          var first = day !== prevDay || prevMine !== !!m.is_mine;
          prevDay = day;
          prevMine = !!m.is_mine;
          return html + '<div class="wab ' + (m.is_mine ? 'out' : 'in') + (first ? ' first' : '') + '"><span class="wam">' + esc(m.body) + '</span><span class="wat">' + esc(d.toLocaleTimeString(lang === 'ar' ? 'ar-EG' : 'en-GB', { hour: '2-digit', minute: '2-digit' })) + '</span></div>';
        }).join('') : '<div class="chat-none"><svg viewBox="0 0 64 64" width="84" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="stroke:var(--accent2)"><path d="M10 14h30a5 5 0 0 1 5 5v14a5 5 0 0 1-5 5H24l-9 8v-8h-5a5 5 0 0 1-5-5V19a5 5 0 0 1 5-5z"/><path d="M47 26h7a5 5 0 0 1 5 5v12a5 5 0 0 1-5 5h-3v7l-8-7h-9" style="stroke:var(--muted)"/></svg><p class="muted">' + esc(t('ch.none')) + '</p></div>';
        if (nearBottom && rows.length) { box.scrollTop = box.scrollHeight; }
      }
      var comp = $('#composer');
      if (open) {
        if (!comp.firstChild) {
          comp.innerHTML = '<div class="wacomp"><input id="mtext" maxlength="500" placeholder="' + esc(t('ch.placeholder')) + '"><button class="wasend" id="msend" data-ic="1" type="button" aria-label="' + esc(t('ch.send')) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg></button></div>';
          var send = async function () {
            var txt = $('#mtext').value.trim();
            if (!txt) { return; }
            var ok = await guard(function () { return rpc('send_message', { p_booking_id: p.id, p_body: txt }); });
            if (ok) { $('#mtext').value = ''; sig = ''; load(); }
          };
          $('#msend').addEventListener('click', send);
          $('#mtext').addEventListener('keydown', function (e) { if (e.key === 'Enter') { send(); } });
        }
      } else {
        comp.innerHTML = closedEmpty ? '' : '<p class="muted" style="margin-top:10px">' + esc(t('ch.closed')) + '</p>';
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

