/* Luplex push notifications (Firebase Cloud Messaging). Loaded after app_views2.js.
   Does nothing until FIREBASE and VAPID_KEY are filled in config.js. */
(function () {
  'use strict';
  var cfg = window.APP_CONFIG || {};
  var FLAG = 'lx_push';
  var FB_VER = '10.14.1';
  var messaging = null, loading = null;

  function configured() { return !!(cfg.FIREBASE && cfg.FIREBASE.apiKey && cfg.FIREBASE.messagingSenderId && cfg.VAPID_KEY); }
  function supported() { return configured() && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }
  function flagOn() { try { return localStorage.getItem(FLAG) === '1'; } catch (e) { return false; } }
  function setFlag(v) { try { localStorage.setItem(FLAG, v ? '1' : '0'); } catch (e) { /* storage may be blocked */ } }
  function ar() { return typeof lang !== 'undefined' && lang === 'ar'; }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src; s.onload = resolve; s.onerror = function () { reject(new Error('push sdk')); };
      document.head.appendChild(s);
    });
  }
  function sdk() {
    if (messaging) { return Promise.resolve(messaging); }
    if (loading) { return loading; }
    loading = (async function () {
      var base = 'https://www.gstatic.com/firebasejs/' + FB_VER + '/';
      await loadScript(base + 'firebase-app-compat.js');
      await loadScript(base + 'firebase-messaging-compat.js');
      if (!window.firebase.apps.length) { window.firebase.initializeApp(cfg.FIREBASE); }
      messaging = window.firebase.messaging();
      messaging.onMessage(function (payload) {
        var d = (payload && payload.data) || {};
        try { if (typeof toast === 'function') { toast((d.title ? d.title + ': ' : '') + (d.body || '')); } } catch (e) { /* ignore */ }
        try { if (typeof refreshRequestBadge === 'function') { refreshRequestBadge(); } } catch (e2) { /* ignore */ }
      });
      return messaging;
    })();
    loading.catch(function () { loading = null; });
    return loading;
  }

  var swReg = null;
  function worker() {
    if (swReg) { return swReg; }
    swReg = navigator.serviceWorker.register('firebase-messaging-sw.js').then(function (reg) {
      return navigator.serviceWorker.ready.then(function () { return reg; });
    });
    swReg.catch(function () { swReg = null; });
    return swReg;
  }

  async function getToken() {
    var both = await Promise.all([sdk(), worker()]);
    return both[0].getToken({ vapidKey: cfg.VAPID_KEY, serviceWorkerRegistration: both[1] });
  }

  async function save(token) {
    if (!token || !state || !state.user) { return false; }
    await state.sb.rpc('register_device_token', { p_token: token, p_platform: 'web', p_lang: ar() ? 'ar' : 'en' });
    try { localStorage.setItem('lx_push_tok', token); } catch (e) { /* ignore */ }
    return true;
  }

  var Push = {
    available: function () { return supported(); },
    isOn: function () { return supported() && Notification.permission === 'granted' && flagOn(); },
    label: function () {
      if (supported() && Notification.permission === 'denied') { return ar() ? 'محظورة في المتصفح' : 'Blocked in browser'; }
      return Push.isOn() ? (ar() ? 'مفعّلة' : 'On') : (ar() ? 'متوقفة' : 'Off');
    },
    enable: async function () {
      if (!supported()) { return false; }
      Push.warm();
      var perm = await Notification.requestPermission();
      if (perm !== 'granted') { setFlag(false); if (typeof toast === 'function') { toast(ar() ? 'لم يتم السماح بالإشعارات' : 'Notifications were not allowed'); } return false; }
      try {
        var tok = await getToken();
        await save(tok);
        setFlag(true);
        if (typeof toast === 'function') { toast(ar() ? 'تم تفعيل الإشعارات' : 'Notifications turned on'); }
        return true;
      } catch (e) {
        setFlag(false);
        if (typeof toast === 'function') { toast(ar() ? 'تعذر تفعيل الإشعارات' : 'Could not turn on notifications'); }
        return false;
      }
    },
    disable: async function () {
      setFlag(false);
      try { await Push.unregister(); } catch (e) { /* ignore */ }
      try { var m = await sdk(); await m.deleteToken(); } catch (e2) { /* ignore */ }
      if (typeof toast === 'function') { toast(ar() ? 'تم إيقاف الإشعارات' : 'Notifications turned off'); }
    },
    /* load Firebase and the service worker ahead of time so turning on is fast */
    warm: function () {
      if (!supported()) { return; }
      try { sdk().catch(function () {}); worker().catch(function () {}); } catch (e) { /* ignore */ }
    },
    toggle: async function () { if (Push.isOn()) { await Push.disable(); } else { await Push.enable(); } },
    /* remove this device from the signed-in account (called on sign out) */
    unregister: async function () {
      var tok = null;
      try { tok = localStorage.getItem('lx_push_tok'); } catch (e) { /* ignore */ }
      if (tok && state && state.user) { await state.sb.rpc('unregister_device_token', { p_token: tok }); }
      try { localStorage.removeItem('lx_push_tok'); } catch (e2) { /* ignore */ }
    },
    /* tokens rotate: refresh the saved one whenever the app opens signed in */
    sync: async function () {
      if (!Push.isOn()) { return; }
      try { await save(await getToken()); } catch (e) { /* try again next launch */ }
    }
  };
  window.Push = Push;

  /* tapping a notification while the app is already open */
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', function (e) {
      if (!e.data || e.data.type !== 'push-open') { return; }
      try {
        var u = new URL(e.data.url, location.href), v = u.searchParams.get('v');
        if (v && typeof go === 'function') { var id1 = u.searchParams.get('id'); go(v, id1 ? { id: id1 } : {}); }
      } catch (err) { /* ignore */ }
    });
  }

  /* run sync once after sign-in is ready */
  var tries = 0, timer = setInterval(function () {
    tries++;
    if (window.state && state.user) {
      clearInterval(timer); Push.sync();
      try {
        var qp = new URLSearchParams(location.search), v = qp.get('v'), id2 = qp.get('id');
        if (v && typeof go === 'function') { history.replaceState(null, '', location.pathname); go(v, id2 ? { id: id2 } : {}, true); }
      } catch (e) { /* ignore */ }
    }
    else if (tries > 30) { clearInterval(timer); }
  }, 1000);
})();
       
