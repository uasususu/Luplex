 'use strict';

var ICONS = {
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M8 14h2M12 14h2M16 14h.01M8 18h2M12 18h2"/>',
  wallet: '<path d="M3 8a2 2 0 0 1 2-2h12v3"/><rect x="3" y="8" width="18" height="12" rx="2"/><circle cx="16.5" cy="14" r="1.2"/>',
  user: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/><path d="M6.5 18.5c1.5-2.5 3.5-3.5 5.5-3.5s4 1 5.5 3.5"/>',
  heart: '<path d="M12 20.5s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9.5c0 6-8 11-8 11z"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  refresh: '<path d="M20 12a8 8 0 1 1-2.5-5.8M20 4v5h-5"/>',
  ban: '<circle cx="12" cy="12" r="9"/><path d="M6 6l12 12"/>',
  trash: '<path d="M4 7h16M10 3h4M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
  logout: '<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  send: '<path d="M4 12l16-8-6 16-3-6z"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'
};

function icon(name, cls) {
  var p = ICONS[name];
  if (!p) { return ''; }
  return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>';
}

var ICON_MAP = [
  ['#qgo', 'search'], ['#gqgo', 'search'], ['#newl', 'plus'], ['#bgo', 'check'], ['#rep', 'flag'], ['#blk', 'ban'],
  ['#relist', 'refresh'], ['#dellist', 'trash'], ['#cpub', 'check'], ['#addf', 'plus'], ['#lang', 'globe'],
  ['#out', 'logout'], ['#del', 'trash'], ['#adm', 'shield'], ['#msend', 'send'], ['#rsend', 'send'],
  ['[data-a="confirm"]', 'check'], ['[data-a="dispute"]', 'flag'], ['[data-a="chat"]', 'chat'],
  ['[data-a="review"]', 'star'], ['[data-a="relist"]', 'refresh'], ['[data-rr]', 'flag'], ['[data-rs]', 'check'],
  ['[data-rm]', 'trash'], ['[data-dn]', 'check'], ['[data-res]', 'check'], ['[data-chat]', 'chat'],
  ['[data-del]', 'trash'], ['[data-ub]', 'refresh']
];

var EMPTY_SVG = '<svg class="empty-art" viewBox="0 0 300 232" aria-hidden="true"><rect x="26" y="52" width="248" height="124" rx="42" style="fill:var(--card2)"/><path d="M72 62a14 14 0 0 1 14-14h72l28 28v36M72 62v90a14 14 0 0 0 14 14h40" fill="none" stroke="#ff8a3d" stroke-width="3" stroke-dasharray="9 7" stroke-linecap="round" stroke-linejoin="round"/><path d="M44 30h24M58 12l12 12M76 6v22" fill="none" stroke="#ff8a3d" stroke-width="3" stroke-linecap="round"/><circle cx="152" cy="112" r="50" style="fill:var(--card)" stroke="#ff8a3d" stroke-width="12"/><path d="M190 150l44 44" stroke="#ff8a3d" stroke-width="16" stroke-linecap="round"/><rect x="124" y="98" width="58" height="42" fill="#4fc4a4"/><rect x="153" y="98" width="29" height="42" fill="#8fe8cf"/><rect x="138" y="86" width="22" height="12" fill="#4fc4a4"/><rect x="141" y="89" width="14" height="6" fill="#0a9d83"/><g fill="#0a9d83"><rect x="130" y="106" width="8" height="8"/><rect x="141" y="106" width="8" height="8"/><rect x="159" y="106" width="8" height="8"/><rect x="170" y="106" width="8" height="8"/><rect x="130" y="124" width="8" height="16"/><rect x="168" y="124" width="10" height="16"/></g></svg>';

function postedDate(v) {
  if (!v) { return ''; }
  var d = new Date(v);
  if (isNaN(d.getTime())) { return ''; }
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d).replace(/-/g, '/');
}

function spinnerHtml() {
  return '<div class="spin-wrap"><div class="juggle" role="status" aria-label="loading"><span></span><span></span><span></span></div></div>';
}

function emptyHtml(filtered) {
  return '<div class="empty">' + EMPTY_SVG +
    '<h2>' + esc(t(filtered ? 'empty.title' : 'empty.none')) + '</h2>' +
    '<p class="muted">' + esc(t(filtered ? 'empty.sub' : 'empty.noneSub')) + '</p>' +
    (filtered ? '<button class="btn" id="clearf">' + esc(t('empty.clear')) + '</button>' : '') + '</div>';
}

function slidesHtml(images, withCount) {
  var imgs = (images || []).filter(Boolean);
  if (!imgs.length) { return ''; }
  /* Cards: the first photo loads now, the others when a finger touches the card. The listing page loads all of them. */
  var html = '<div class="slides lxs">' + imgs.map(function (u, i) {
    var later = !withCount && i > 0;
    return '<img class="lxi" ' + (later ? 'data-src="' : 'loading="lazy" src="') + esc(u) + '" alt="" onload="this.classList.add(\'ok\');this.parentNode.classList.add(\'ld\')" onerror="this.style.display=\'none\'">';
  }).join('') + '</div>';
  if (imgs.length > 1) {
    html += '<div class="dots">' + imgs.map(function (u, i) { return '<span class="' + (i === 0 ? 'on' : '') + '"></span>'; }).join('') + '</div>';
  }
  if (withCount) { html += '<div class="count">1/' + imgs.length + '</div>'; }
  return html;
}

function bindSlides(root) {
  $$('.slides', root).forEach(function (s) {
    if (s.getAttribute('data-sb')) { return; }
    s.setAttribute('data-sb', '1');
    var wrap = s.parentNode;
    $$('img.lxi', s).forEach(function (im) {
      if (im.complete && im.naturalWidth) { im.classList.add('ok'); s.classList.add('ld'); }
    });
    var loadRest = function () {
      $$('img[data-src]', s).forEach(function (im) {
        im.src = im.getAttribute('data-src');
        im.removeAttribute('data-src');
      });
    };
    ['touchstart', 'pointerdown', 'mouseenter', 'scroll'].forEach(function (ev) {
      s.addEventListener(ev, loadRest, { once: true, passive: true });
    });
    s.addEventListener('scroll', function () {
      var i = Math.round(Math.abs(s.scrollLeft) / Math.max(1, s.clientWidth));
      $$('.dots span', wrap).forEach(function (d, k) { d.className = k === i ? 'on' : ''; });
      var c = $('.count', wrap);
      if (c) { c.textContent = (i + 1) + '/' + s.children.length; }
    });
  });
}

function bindHearts(root) {
  $$('[data-like]', root).forEach(function (b) {
    if (b.getAttribute('data-bound')) { return; }
    b.setAttribute('data-bound', '1');
    b.addEventListener('click', async function (e) {
      e.stopPropagation();
      e.preventDefault();
      var id = b.getAttribute('data-like');
           var res = await guard(function () { return rpc('toggle_like', { p_listing_id: id }); });
      if (res === null) { return; }
      b.classList.toggle('on', res === true);
      if (res === true && window.lxHeartBurst) { lxHeartBurst(b); }
      if (state.cache[id]) { state.cache[id].liked = res === true; }
      if (!res && state.filters.liked) {
        var card = b.closest('.listing');
        if (card) { card.remove(); }
      }
    });
  });
}

function currentTheme() {
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}

function applyTheme(mode) {
  document.documentElement.setAttribute('data-theme', mode);
  var m = document.querySelector('meta[name="theme-color"]');
  if (m) { m.setAttribute('content', mode === 'light' ? '#f4f6fb' : '#0b1220'); }
}

function toggleTheme() {
  var next = currentTheme() === 'light' ? 'dark' : 'light';
  try { localStorage.setItem('theme', next); } catch (e) { /* storage unavailable */ }
  applyTheme(next);
}

function themeButtonHtml(id) {
  var toLight = currentTheme() === 'dark';
  return '<button class="btn small ghost" id="' + id + '">' + icon(toLight ? 'sun' : 'moon') + esc(t(toLight ? 'p.light' : 'p.dark')) + '</button>';
}

function tagLabel(on) {
  if (on) { return t('f.showTag'); }
  var s = t('f.hideTag');
  return s !== 'f.hideTag' ? s : (lang === 'ar' ? 'عدم إظهار شارة «مميّز» للآخرين' : 'Don\'t show the "Featured" tag to others');
}

function featureHtml(l, price) {
  if (price === null || price === undefined) { return ''; }
  var active = !!l.featured_until;
  var until = active ? '<p class="good dt">' + icon('star') + esc(t('f.until', { d: fmtDate(l.featured_until) })) + '</p>' : '';
  var toggle = active ? '<label class="switch"><input type="checkbox" id="fvis"' + (l.featured_hidden ? '' : ' checked') + '><span id="fvislab">' + esc(tagLabel(!l.featured_hidden)) + '</span></label>' : '';
  if (l.status !== 'AVAILABLE') { return (until || toggle) ? '<div class="card">' + until + toggle + '</div>' : ''; }
  var opts = [1, 2, 3, 4].map(function (n) { return '<option value="' + n + '">' + n + '</option>'; }).join('');
  return '<div class="card"><b>' + esc(t('f.title')) + '</b>' + until + toggle +
    '<p class="muted">' + esc(t('f.desc', { p: money(price) })) + '</p>' +
    '<label>' + esc(t('f.weeks')) + '</label><select id="fweeks">' + opts + '</select>' +
    '<p class="muted" id="ftotal">' + esc(t('f.total', { t: money(price) })) + '</p>' +
    '<button class="btn warn" id="fgo" style="width:100%">' + icon('star') + esc(t('f.go')) + '</button></div>';
}

function bindFeature(l, p, price) {
  var vis = $('#fvis');
  if (vis) {
    vis.addEventListener('change', async function () {
      var ok = await guard(function () { return rpcVoid('set_featured_visibility', { p_listing_id: l.id, p_visible: vis.checked }); });
      if (ok) {
        toast(t(vis.checked ? 'f.tagOn' : 'f.tagOff'));
        var vl = $('#fvislab'); if (vl) { vl.textContent = tagLabel(vis.checked); }
        if (state.cache[l.id]) { state.cache[l.id].featured_hidden = !vis.checked; }
      } else { vis.checked = !vis.checked; }
    });
  }
  var sel = $('#fweeks'), go = $('#fgo');
  if (!sel || !go) { return; }
  sel.addEventListener('change', function () {
    $('#ftotal').textContent = t('f.total', { t: money(price * parseInt(sel.value, 10)) });
  });
  go.addEventListener('click', async function () {
    var n = parseInt(sel.value, 10);
    if (!window.confirm(t('f.ask', { t: money(price * n), n: n }))) { return; }
    var until = await guard(function () { return rpc('feature_listing', { p_listing_id: l.id, p_weeks: n }); });
    if (until) { toast(t('f.done')); delete state.cache[l.id]; viewListing(p); }
  });
}

function viewPhone() {
  app.innerHTML = '<div class="top"><h1>' + esc(cfg.APP_NAME || 'Luplex') + '</h1></div><div class="card"><h2>' + esc(t('ph.title')) + '</h2>' +
       '<p class="muted">' + esc(t('ph.desc')) + '</p><label>' + esc(t('auth.phone')) + '</label><input id="phn" type="tel" placeholder="+20…">' +
    '<div class="sp"></div><button class="btn" id="phsave" style="width:100%">' + esc(t('ph.save')) + '</button></div>';
  $('#phsave').addEventListener('click', async function () {
    var phone = $('#phn').value.replace(/[\s()-]/g, '');
    if (!/^\+?[0-9]{7,15}$/.test(phone)) { toast(t('err.INVALID_PHONE')); return; }
    var ok = await guard(function () { return rpcVoid('set_my_phone', { p_phone: phone }); });
    if (ok) { state.profile.phone = phone; go('explore', {}, true); }
  });
}

function decorate() {
  ICON_MAP.forEach(function (m) {
    $$(m[0]).forEach(function (el) {
      if (el.getAttribute('data-ic') || el.querySelector('.sico') || el.classList.contains('thumbx')) { return; }
      el.setAttribute('data-ic', '1');
      el.insertAdjacentHTML('afterbegin', icon(m[1]));
    });
  });
  var back = $('#backBtn');
  if (back && !back.getAttribute('data-ic')) {
    back.setAttribute('data-ic', '1');
    back.innerHTML = icon('back', 'flip');
  }
}
var OFFLINE_ART = '<svg viewBox="0 0 200 160" width="190" role="img" aria-hidden="true"><circle cx="100" cy="82" r="64" style="fill:var(--accent2-soft)"/><path d="M62 108h74a22 22 0 0 0 3-43.8A32 32 0 0 0 77 58a26 26 0 0 0-15 50z" stroke-width="5" stroke-linejoin="round" style="fill:var(--card);stroke:var(--accent2)"/><path d="M54 38l92 90" stroke-width="13" stroke-linecap="round" style="stroke:var(--bg)"/><path d="M54 38l92 90" stroke-width="5" stroke-linecap="round" style="stroke:var(--accent2)"/><circle cx="150" cy="36" r="4" style="fill:var(--accent2)"/><circle cx="46" cy="122" r="3" style="fill:var(--accent2)"/></svg>';
function verifiedBadge() {
  return '<svg viewBox="0 0 24 24" role="img" aria-label="Pro host" style="width:17px;height:17px;vertical-align:-3px;margin-inline-start:5px;flex:0 0 auto"><path style="fill:var(--accent2)" d="M10.80 2.21 Q12.00 1.40 13.20 2.21 Q14.41 3.02 15.85 2.92 Q17.30 2.82 17.94 4.12 Q18.58 5.42 19.88 6.06 Q21.18 6.70 21.08 8.15 Q20.98 9.59 21.79 10.80 Q22.60 12.00 21.79 13.20 Q20.98 14.41 21.08 15.85 Q21.18 17.30 19.88 17.94 Q18.58 18.58 17.94 19.88 Q17.30 21.18 15.85 21.08 Q14.41 20.98 13.20 21.79 Q12.00 22.60 10.80 21.79 Q9.59 20.98 8.15 21.08 Q6.70 21.18 6.06 19.88 Q5.42 18.58 4.12 17.94 Q2.82 17.30 2.92 15.85 Q3.02 14.41 2.21 13.20 Q1.40 12.00 2.21 10.80 Q3.02 9.59 2.92 8.15 Q2.82 6.70 4.12 6.06 Q5.42 5.42 6.06 4.12 Q6.70 2.82 8.15 2.92 Q9.59 3.02 10.80 2.21Z"/><path style="fill:var(--on-accent2);stroke:var(--on-accent2);stroke-width:.8;stroke-linejoin:round" d="M12.00 7.40L13.35 10.54L16.76 10.85L14.19 13.11L14.94 16.45L12.00 14.70L9.06 16.45L9.81 13.11L7.24 10.85L10.65 10.54Z"/></svg>';
}

// END OF FILE app_icons.js





