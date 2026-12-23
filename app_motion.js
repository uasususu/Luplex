'use strict';
/* Luplex motion: tab pill glide, skeleton cards, liquid heart, hold-to-confirm, shake.
   Only transform/opacity are animated, and everything is off for reduced-motion users. */
(function () {
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var css = [
    'nav button{position:relative;z-index:1}',
    'nav button[data-nav].on{background:transparent!important}',
    '.navpill{position:absolute;left:0;z-index:0;border-radius:24px;background:var(--accent2-soft);pointer-events:none;will-change:transform}',
    '.skelcard{margin:18px 0 22px}',
    '.skel{position:relative;overflow:hidden;background:var(--card2);border-radius:8px}',
    '.skel::after{content:"";position:absolute;inset:0;transform:translateX(-100%);background:linear-gradient(90deg,transparent,rgba(255,255,255,.07),transparent);animation:lxsh 1.25s linear infinite}',
    '.skimg{height:268px;border-radius:20px}',
    '.skl{height:14px;margin-top:12px}',
    '@keyframes lxsh{to{transform:translateX(100%)}}',
    'button.heart.liquid svg{animation:lxliq .62s cubic-bezier(.3,1.3,.5,1)}',
    '@keyframes lxliq{0%{transform:scale(.55)}28%{transform:scale(1.3,.78)}52%{transform:scale(.88,1.22)}78%{transform:scale(1.07,.95)}100%{transform:scale(1)}}',
    'button.heart.liquid::after{content:"";position:absolute;inset:0;border-radius:50%;border:2px solid #ff5a6a;opacity:0;pointer-events:none;animation:lxring .6s ease-out}',
    '@keyframes lxring{0%{transform:scale(.6);opacity:.8}100%{transform:scale(1.9);opacity:0}}',
    '.lxdrop{position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px;border-radius:50%;background:#ff5a6a;pointer-events:none;animation:lxdrop .55s ease-out forwards}',
    '@keyframes lxdrop{to{transform:translate(var(--dx),var(--dy)) scale(.2);opacity:0}}',
    '.holdbtn{position:relative;overflow:hidden}',
    '.holdfill{position:absolute;inset:0;background:currentColor;opacity:.2;transform:scaleX(0);transform-origin:left;pointer-events:none}',
    '[dir=rtl] .holdfill{transform-origin:right}',
    '.holding .holdfill{transform:scaleX(1);transition:transform .9s linear}',
    '.lxshake{animation:lxshake .42s cubic-bezier(.36,.07,.19,.97);border-color:#e5484d!important}',
    '@keyframes lxshake{10%,90%{transform:translateX(-2px)}20%,80%{transform:translateX(4px)}30%,50%,70%{transform:translateX(-7px)}40%,60%{transform:translateX(7px)}}',
    '@media (prefers-reduced-motion:reduce){.skel::after,.lxshake,button.heart.liquid svg,button.heart.liquid::after,.lxdrop{animation:none}.holding .holdfill{transition:none}}'
  ].join('\n');
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  var lastX = null;
  window.lxNavGlide = function () {
    var nav = document.querySelector('nav');
    var on = nav && nav.querySelector('button.on');
    if (!on) { lastX = null; return; }
    var pill = document.createElement('i');
    pill.className = 'navpill';
    pill.style.width = on.offsetWidth + 'px';
    pill.style.height = on.offsetHeight + 'px';
    pill.style.top = on.offsetTop + 'px';
    var x = on.offsetLeft;
    pill.style.transform = 'translateX(' + (lastX === null || calm ? x : lastX) + 'px)';
    nav.insertBefore(pill, nav.firstChild);
    if (lastX !== null && lastX !== x && !calm) {
      pill.getBoundingClientRect();
      pill.style.transition = 'transform .34s cubic-bezier(.3,1.25,.4,1)';
      pill.style.transform = 'translateX(' + x + 'px)';
    }
    lastX = x;
  };

  window.skeletonHtml = function (n) {
    var one = '<div class="skelcard" aria-hidden="true"><div class="skel skimg"></div><div class="skel skl" style="width:55%"></div><div class="skel skl" style="width:80%"></div><div class="skel skl" style="width:40%"></div></div>';
    var out = '';
    for (var i = 0; i < (n || 2); i++) { out += one; }
    return out;
  };

  window.lxHeartBurst = function (btn) {
    if (calm) { return; }
    btn.classList.remove('liquid');
    void btn.offsetWidth;
    btn.classList.add('liquid');
    for (var i = 0; i < 7; i++) {
      var a = (Math.PI * 2 * i) / 7 + 0.4, d = 20 + (i % 2) * 8;
      var drop = document.createElement('i');
      drop.className = 'lxdrop';
      drop.style.setProperty('--dx', Math.round(Math.cos(a) * d) + 'px');
      drop.style.setProperty('--dy', Math.round(Math.sin(a) * d) + 'px');
      btn.appendChild(drop);
    }
    setTimeout(function () {
      btn.classList.remove('liquid');
      Array.prototype.slice.call(btn.querySelectorAll('.lxdrop')).forEach(function (d) { d.remove(); });
    }, 700);
    if (navigator.vibrate) { try { navigator.vibrate(15); } catch (e) { /* no haptics */ } }
  };

  window.lxHold = function (btn, done, ms) {
    if (!btn || btn.getAttribute('data-hold')) { return; }
    btn.setAttribute('data-hold', '1');
    btn.classList.add('holdbtn');
    var fill = document.createElement('i');
    fill.className = 'holdfill';
    btn.appendChild(fill);
    var timer = null;
    function start() {
      if (timer || btn.disabled) { return; }
      btn.classList.add('holding');
      timer = setTimeout(function () {
        timer = null;
        btn.classList.remove('holding');
        if (navigator.vibrate) { try { navigator.vibrate(30); } catch (e) { /* no haptics */ } }
        done();
      }, ms || 900);
    }
    function stop() {
      if (!timer) { return; }
      clearTimeout(timer);
      timer = null;
      btn.classList.remove('holding');
      if (typeof toast === 'function') { toast(document.documentElement.dir === 'rtl' ? 'اضغط مطولاً للتأكيد' : 'Press and hold to confirm'); }
    }
    btn.addEventListener('pointerdown', start);
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { btn.addEventListener(n, stop); });
    btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  };

  window.lxShake = function (sels) {
    var first = null;
    [].concat(sels).forEach(function (s) {
      var el = typeof s === 'string' ? document.querySelector(s) : s;
      if (!el) { return; }
      if (!first) { first = el; }
      el.classList.remove('lxshake');
      void el.offsetWidth;
      el.classList.add('lxshake');
      setTimeout(function () { el.classList.remove('lxshake'); }, 800);
    });
    if (first && first.scrollIntoView) { first.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); }
    if (navigator.vibrate) { try { navigator.vibrate(40); } catch (e) { /* no haptics */ } }
  };
}());
/* ---------- Bounce at the top and bottom of Explore ---------- */
(function () {
  'use strict';
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }
  var css = document.createElement('style');
  css.textContent = 'html:has(#list),html:has(#list) body{overscroll-behavior-y:none}';
  document.head.appendChild(css);
  var el = null, x0 = 0, y0 = 0, start = null, pull = 0;
  function atTop() { return window.scrollY <= 0; }
  function atBottom() { return window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 1; }
  function release() {
    if (el && pull) {
      el.style.transition = 'transform .5s cubic-bezier(.25,1.6,.4,1)';
      el.style.transform = '';
    }
    el = null; start = null; pull = 0;
  }
  document.addEventListener('touchstart', function (e) {
    var list = document.getElementById('list');
    if (!list || e.touches.length !== 1 || !list.contains(e.target)) { el = null; return; }
    el = list; start = null; pull = 0;
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
  }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    if (!el) { return; }
    var x = e.touches[0].clientX, y = e.touches[0].clientY;
    if (start === null) {
      var dy = y - y0;
      if (Math.abs(x - x0) > Math.abs(dy)) { if (Math.abs(x - x0) > 8) { el = null; } return; }
      if (!((dy > 0 && atTop()) || (dy < 0 && atBottom()))) { y0 = y; x0 = x; return; }
      start = y0; el.style.transition = 'none';
    }
    var d = y - start;
    pull = d * 0.35;
    if (pull > 90) { pull = 90; }
    if (pull < -90) { pull = -90; }
    if (e.cancelable) { e.preventDefault(); }
    el.style.transform = 'translateY(' + pull + 'px)';
  }, { passive: false });
  document.addEventListener('touchend', release, { passive: true });
  document.addEventListener('touchcancel', release, { passive: true });
}());
// end of bounce part 1of1 for app_motion.js
