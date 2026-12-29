/*
 * ADAM — عامل الإشعارات (Service Worker)
 * --------------------------------------
 * الملف ده بيفضل صاحي في الموبايل حتى والبرنامج مقفول، وأول ما
 * جوجل توصّل إشعار بيظهره. ولما العميل يدوس عليه بيفتح البرنامج.
 *
 * وكمان بيحفظ نسخة من البرنامج على الجهاز عشان يفتح من غير إنترنت:
 *   - الصفحة والملفات اللي من غير رقم إصدار: من الشبكة الأول (التحديث يوصل فورًا)،
 *     ولو الشبكة مقطوعة أو بطيئة جدًا من النسخة المحفوظة.
 *   - الملفات اللي ليها ?v= والصور: من النسخة المحفوظة فورًا، وتتحدّث في الخلفية.
 *   - مكتبات Firebase والخطوط (عنوانها ثابت لكل إصدار): من النسخة المحفوظة.
 * بيانات الحسابات (Firestore وApps Script) مابتعدّيش من هنا خالص.
 */

var CACHE = 'adam-app-v1';
var MEDIA = 'adam-media-v1';
var MEDIA_RE = /\.(webp|png|jpe?g|gif|svg|mp4|webm)$/i;
var SLOW_MS = 3500;

function cacheKind(url) {
  if (url.origin === self.location.origin) {
    if (MEDIA_RE.test(url.pathname)) return 'media';
    return url.searchParams.has('v') || /\.woff2?$/.test(url.pathname) ? 'stale' : 'fresh';
  }
  if (url.hostname === 'www.gstatic.com' && url.pathname.indexOf('/firebasejs/') === 0) return 'fixed';
  if (url.hostname === 'fonts.gstatic.com') return 'fixed';
  if (url.hostname === 'fonts.googleapis.com') return 'stale';
  if (url.hostname === 'raw.githubusercontent.com') return MEDIA_RE.test(url.pathname) ? 'media' : 'stale';
  return '';
}

function keep(cacheName, key, response) {
  if (!response || !response.ok || response.status === 206) return Promise.resolve();
  var copy = response.clone();
  return caches.open(cacheName).then(function (c) { return c.put(key, copy); }).catch(function () { /* مفيش مساحة */ });
}

/* raw.githubusercontent وخطوط جوجل بيسمحوا بـ CORS: من غيرها الرد مابيتحفظش */
function network(request) {
  var url = new URL(request.url);
  if (url.hostname === 'raw.githubusercontent.com' || url.hostname === 'fonts.googleapis.com') return fetch(request.url, { mode: 'cors', credentials: 'omit' });
  return fetch(request);
}

function fromCache(request) {
  var opts = request.mode === 'navigate' ? { ignoreSearch: true } : {};
  return caches.match(request, opts);
}

function cacheFirst(event, cacheName, update) {
  var request = event.request;
  event.respondWith(fromCache(request).then(function (hit) {
    if (hit && !update) return hit;
    var live = network(request).then(function (response) {
      event.waitUntil(keep(cacheName, request.url, response));
      return response;
    });
    if (!hit) {
      /* من غير نت ونفس الملف محفوظ برقم إصدار تاني: أحسن من ولا حاجة */
      return live.catch(function (error) {
        return caches.match(request, { ignoreSearch: true }).then(function (other) { if (other) return other; throw error; });
      });
    }
    event.waitUntil(live.catch(function () { }));
    return hit;
  }));
}

function networkFirst(event) {
  var request = event.request;
  var live = network(request).then(function (response) {
    event.waitUntil(keep(CACHE, request.url, response));
    return response;
  });
  event.respondWith(new Promise(function (resolve, reject) {
    var done = false;
    var finish = function (r) { if (!done && r) { done = true; resolve(r); } };
    var timer = setTimeout(function () { fromCache(request).then(finish); }, SLOW_MS);
    live.then(function (r) { clearTimeout(timer); finish(r); }, function (error) {
      clearTimeout(timer);
      caches.match(request, { ignoreSearch: true }).then(function (hit) { if (hit) finish(hit); else if (!done) reject(error); });
    });
  }));
  event.waitUntil(live.catch(function () { }));
}

self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET' || request.headers.has('range')) return;
  var url = new URL(request.url);
  var kind = request.mode === 'navigate' && url.origin === self.location.origin ? 'fresh' : cacheKind(url);
  if (kind === 'fresh') networkFirst(event);
  else if (kind === 'media') cacheFirst(event, MEDIA, true);
  else if (kind === 'stale') cacheFirst(event, CACHE, true);
  else if (kind === 'fixed') cacheFirst(event, CACHE, false);
});

/*
 * طلبات الصفحة:
 *   warm     — احفظ الملفات اللي اتحمّلت فعلًا (أول زيارة قبل ما العامل يشتغل)
 *   download — نزّل قايمة (صور المكتبة) وابعت التقدّم
 */
self.addEventListener('message', function (event) {
  var data = event.data || {};
  if ((data.type !== 'warm' && data.type !== 'download') || !Array.isArray(data.urls)) return;
  var cacheName = data.type === 'download' ? MEDIA : CACHE;
  var port = event.ports && event.ports[0];
  var total = data.urls.length, done = 0, failed = 0, index = 0;
  function next() {
    if (index >= total) return Promise.resolve();
    var url = new URL(data.urls[index++], self.registration.scope);
    var request = new Request(url.href);
    var target = cacheKind(url) === 'media' ? MEDIA : cacheName;
    if (!cacheKind(url)) { done++; return next(); }
    return caches.match(url.href).then(function (hit) {
      if (hit) return null;
      return network(request).then(function (r) {
        if (!r.ok) { failed++; return null; }
        return keep(target, url.href, r);
      }, function () { failed++; });
    }).then(function () {
      done++;
      if (port && (done % 10 === 0 || done === total)) port.postMessage({ done: done, total: total, failed: failed });
      return next();
    });
  }
  var workers = [];
  for (var i = 0; i < 6; i++) workers.push(next());
  event.waitUntil(Promise.all(workers).then(function () { if (port) port.postMessage({ done: done, total: total, failed: failed, finished: true }); }));
});

self.addEventListener('install', function () {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(caches.keys().then(function (names) {
    return Promise.all(names.filter(function (n) { return n.indexOf('adam-app-') === 0 && n !== CACHE || n.indexOf('adam-media-') === 0 && n !== MEDIA; })
      .map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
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
  var n = event.notification;
  n.close();
  var url = new URL((n.data && n.data.link) || './', self.registration.scope);
  /* نفس الرسالة اللي وصلت: البرنامج يعرضها بصورة ADAM (بعد # يعني مابتروحش للسيرفر) */
  var info = { t: n.title || '', b: n.body || '', tag: n.tag || '', lang: n.lang || 'ar' };
  url.hash = 'adam-rem=' + encodeURIComponent(JSON.stringify(info));

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
      // البرنامج مفتوح أصلًا؟ نقدّمه ونبعتله الرسالة بدل ما نفتح نسخة تانية
      for (var i = 0; i < list.length; i++) {
        if (list[i].url.indexOf(self.registration.scope) === 0 && 'focus' in list[i]) {
          var page = list[i];
          page.postMessage({ type: 'adam-reminder', info: info });
          return page.focus();
        }
      }
      return self.clients.openWindow ? self.clients.openWindow(url.href) : null;
    })
  );
});
