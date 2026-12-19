/*
 * ADAM — عامل الإشعارات (Service Worker)
 * --------------------------------------
 * الملف ده بيفضل صاحي في الموبايل حتى والبرنامج مقفول، وأول ما
 * جوجل توصّل إشعار بيظهره. ولما العميل يدوس عليه بيفتح البرنامج.
 *
 * الصفحات تتخزن بنمط الشبكة أولًا: أونلاين ياخد آخر نسخة،
 * وأوفلاين يرجع آخر نسخة اتفتحَت. مش بنحبس نسخة قديمة والأونلاين شغال.
 */

var SHELL = ['./', './index.html', './style.css', './manifest.webmanifest', './icon-192.png'];

self.addEventListener('install', function (event) {
  event.waitUntil(caches.open('adam-shell-v1').then(function (cache) {
    return cache.addAll(SHELL).catch(function () {});
  }));
  self.skipWaiting();
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(fetch(req).then(function (res) {
    var copy = res.clone();
    caches.open('adam-shell-v1').then(function (cache) { cache.put(req, copy); }).catch(function () {});
    return res;
  }).catch(function () {
    return caches.match(req).then(function (hit) { return hit || caches.match('./index.html'); });
  }));
});

self.addEventListener('activate', function (event) {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', function (event) {
  var payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch (error) {
    payload = { data: { body: event.data ? event.data.text() : '' } };
  }

  // جوجل ممكن تبعت البيانات جوه data أو notification — بنقبل الاتنين
  var data = payload.data || {};
  var shown = payload.notification || {};
  var title = data.title || shown.title || payload.title || 'ADAM';
  var body = data.body || shown.body || payload.body || '';

  event.waitUntil(self.registration.showNotification(title, {
    body: body,
    icon: 'icon-192.png',
    badge: 'icon-badge.png',
    tag: data.tag || undefined,
    renotify: !!data.tag,
    dir: data.lang === 'en' ? 'ltr' : 'rtl',
    lang: data.lang || 'ar',
    data: { link: data.link || './' }
  }));
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  var link = new URL((event.notification.data && event.notification.data.link) || './', self.registration.scope).href;

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
      // البرنامج مفتوح أصلًا؟ نقدّمه بدل ما نفتح نسخة تانية
      for (var i = 0; i < list.length; i++) {
        if (list[i].url.indexOf(self.registration.scope) === 0 && 'focus' in list[i]) {
          return list[i].focus();
        }
      }
      return self.clients.openWindow ? self.clients.openWindow(link) : null;
    })
  );
});
