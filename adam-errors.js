/* تنبيهات أخطاء الموقع (GlitchTip) — متوقّف ما دام DSN فارغًا: لا يسجّل ولا يرسل شيئًا.
   لا يُرسل: البريد، الأسماء، أرقام الهاتف، محتوى الصفحة، معاملات الرابط، ولا هوية المستخدم. */
(function () {
  'use strict';
  var DSN = ''; // من GlitchTip: Project Settings ← Client Keys (DSN)
  var m = /^https:\/\/([0-9a-f-]+)@(app\.glitchtip\.com)\/(\d+)$/i.exec(DSN);
  if (!m) return;
  var endpoint = 'https://' + m[2] + '/api/' + m[3] + '/store/?sentry_version=7&sentry_client=adam-errors/1&sentry_key=' + m[1];
  var sent = 0, seen = {};

  function clean(s) {
    return String(s == null ? '' : s)
      .replace(/https?:\/\/[^\s)'"]+/g, function (u) { return u.split(/[?#]/)[0]; })
      .replace(/[^\s\/'"()]+(@|%40)[^\s\/'"():]+/g, '[email]')
      .replace(/(["'`«“])[\s\S]*?(["'`»”])/g, '$1[…]$2')
      .replace(/[^\x20-\x7E]+/g, '[…]')          // النص العربي قد يحمل اسم عميل
      .replace(/\+?\d[\d \-]{5,}\d/g, '[number]')
      .replace(/[A-Za-z0-9_\-]{24,}/g, '[id]')
      .slice(0, 200);
  }
  // الملف ورقم السطر فقط، من ملفات الموقع
  function frames(stack) {
    var out = [], re = /\/([\w.\-]+\.js)(?:\?[^:\s)]*)?:(\d+):(\d+)/g, f;
    while ((f = re.exec(String(stack || ''))) && out.length < 8) out.unshift({ filename: f[1], lineno: +f[2], colno: +f[3] });
    return out;
  }
  function send(type, message, stack) {
    try {
      var value = clean(message), key = type + value;
      if (sent >= 5 || seen[key]) return;
      seen[key] = 1; sent++;
      var app = document.querySelector('script[src^="app.js?v="]');
      var ua = /(Edg|SamsungBrowser|CriOS|Chrome|Firefox|Safari)/.exec(navigator.userAgent);
      var body = {
        platform: 'javascript', level: 'error',
        release: app ? 'app.js-' + app.getAttribute('src').split('v=')[1] : undefined,
        tags: { browser: ua ? ua[1] : 'other', page: location.pathname.split('/').pop() || 'index' },
        exception: { values: [{ type: clean(type), value: value, stacktrace: { frames: frames(stack) } }] }
      };
      fetch(endpoint, { method: 'POST', body: JSON.stringify(body), credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true }).catch(function () {});
    } catch (e) { /* التنبيه لا يعطّل الموقع */ }
  }
  addEventListener('error', function (e) {
    if (!e || !e.message) return; // أخطاء تحميل الصور لا تُرسل
    var err = e.error || {};
    send(err.name || 'Error', err.message || e.message, err.stack || (e.filename + ':' + e.lineno + ':' + e.colno));
  });
  addEventListener('unhandledrejection', function (e) {
    var r = (e && e.reason) || {};
    send(r.name || 'UnhandledRejection', r.code || r.message || (typeof r === 'string' ? r : 'rejection'), r.stack);
  });
})();
