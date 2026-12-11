/* Luplex push service worker. Lives at the site root so it can show notifications while the app is closed.
   Paste the SAME Firebase web config you put in config.js (it is public by design). */
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: 'AIzaSyA_Fyjw1UgVyLJ4FTriaCOEW6ex0KT961U',
  authDomain: 'luplexegyptb.firebaseapp.com',
  projectId: 'luplexegyptb',
  storageBucket: 'luplexegyptb.firebasestorage.app',
  messagingSenderId: '808824448090',
  appId: '1:808824448090:web:23d437bd03f666906e6463'
});

var messaging = firebase.messaging();

/* We send data-only messages, so we are the ones who show the notification (one popup, our text). */
messaging.onBackgroundMessage(function (payload) {
  var d = payload.data || {};
  var title = d.title || 'Luplex';
  return self.registration.showNotification(title, {
    body: d.body || '',
    icon: 'notif-icon.png',
    badge: 'notif-icon.png',
    tag: d.tag || d.nid || undefined,
    data: { url: d.url || './' }
  });
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  var target = new URL((event.notification.data && event.notification.data.url) || './', self.registration.scope).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        if (list[i].url.indexOf(self.registration.scope) === 0 && 'focus' in list[i]) {
          list[i].postMessage({ type: 'push-open', url: target });
          return list[i].focus();
        }
      }
      return self.clients.openWindow(target);
    })
  );
});
