/* زجاج ليموني لكل الأزرار + سهم رجوع جديد في البرنامج كله (ملاحظات المراجعة 29 ديسمبر).
   يصنّف كل زر من لونه الأصلي: ليموني = أساسي، غامق = ثانوي، وألوان المعنى (أحمر…) تبقى كما هي. */
(function () {
  if (window.__adamGlass || !window.MutationObserver) return;
  window.__adamGlass = 1;
  var BTN = 'button, [role="button"], input[type="submit"], input[type="button"], summary';
  var SKIP = '#client-appbar, .appbar, .tabbar, [data-noglass]';
  var CHEV = '<path d="M14.5 5 7.5 12l7 7"></path>';
  var SVG = '<svg class="g-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + CHEV + '</svg>';

  function colors(s) {
    var out = [], re = /rgba?\(([^)]+)\)/g, m;
    while ((m = re.exec(s || ''))) {
      var p = m[1].split(/[,\s/]+/).filter(Boolean).map(Number);
      out.push({ r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 });
    }
    return out;
  }
  function isLime(c) { return c.g > 165 && c.g > c.b + 60 && c.g >= c.r - 10; }

  function kind(el) {
    if (el.closest(SKIP)) return '';
    var h = el.offsetHeight, w = el.offsetWidth;
    if (h > 110 || (h && w < 28 && h < 28)) return ''; /* بطاقة أو نقطة */
    var img = el.querySelector('img, video, picture, canvas');
    if (img && img.offsetWidth * img.offsetHeight > w * h * 0.35) return ''; /* بطاقة بصورة */
    var s = getComputedStyle(el), bgi = s.backgroundImage;
    if (bgi.indexOf('url(') > -1) return '';
    var fills = colors(bgi).concat(colors(s.backgroundColor));
    var main = fills.filter(function (c) { return c.a > 0.5; })[0];
    if (main && isLime(main)) return 'g-pri';
    if (main && Math.max(main.r, main.g, main.b) - Math.min(main.r, main.g, main.b) > 90) return ''; /* لون له معنى */
    var border = parseFloat(s.borderTopWidth) >= 1 && (colors(s.borderTopColor)[0] || { a: 0 }).a > 0.05;
    if (bgi !== 'none' || border || fills.some(function (c) { return c.a > 0.02; })) return 'g-sec';
    return ''; /* رابط نصي */
  }

  var ARROW = /[←→‹›]/g;
  function isBack(el) {
    var key = el.id + ' ' + (el.getAttribute('class') || '');
    return el.id === 'ax-close' || /(^|[-_ ])back($|[-_ ])/i.test(key) || /^(رجوع|back)$/i.test(el.getAttribute('aria-label') || '');
  }
  function fixBack(el) {
    var before = getComputedStyle(el, '::before');
    if ((before.webkitMaskImage || before.maskImage || 'none') !== 'none') { el.classList.add('g-back-mask'); return; } /* سهم مرسوم بالتنسيق */
    var svg = el.querySelector('svg');
    if (svg) {
      svg.classList.add('g-chev');
      if (svg.innerHTML !== CHEV) {
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'none'); svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', '2.6'); svg.setAttribute('stroke-linecap', 'round'); svg.setAttribute('stroke-linejoin', 'round');
        svg.innerHTML = CHEV;
      }
    } else {
      var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [], n, had = false;
      while ((n = walker.nextNode())) nodes.push(n);
      nodes.forEach(function (t) {
        if (ARROW.test(t.nodeValue)) { had = true; t.nodeValue = t.nodeValue.replace(ARROW, '').replace(/^\s+/, ''); }
        ARROW.lastIndex = 0;
      });
      if (had) el.insertAdjacentHTML('afterbegin', SVG);
    }
    var iconOnly = el.querySelector('.g-chev') && !el.textContent.trim();
    el.classList.toggle('g-back', !!iconOnly);
    el.classList.toggle('g-back-text', !iconOnly && !!el.querySelector('.g-chev'));
  }

  var waiting = new Set(); /* أزرار مخفية وقت إضافتها */
  function sweep() {
    waiting.forEach(function (el) {
      if (!el.isConnected) { waiting.delete(el); return; }
      if (el.getClientRects().length) { waiting.delete(el); paint(el); }
    });
  }
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); waiting.delete(e.target); paint(e.target); mo.takeRecords(); } });
  }, { rootMargin: '600px' }) : null;

  function paint(el) {
    if (isBack(el)) fixBack(el);
    if (!el.getClientRects().length) { waiting.add(el); if (io) io.observe(el); return; } /* مخفي الآن: يُصنَّف حين يظهر */
    el.classList.add('g-read');
    el.classList.remove('g-glass', 'g-pri', 'g-sec');
    var k = kind(el);
    if (k) el.classList.add('g-glass', k);
    void el.offsetWidth;
    el.classList.remove('g-read');
  }

  function collect(node, set, deep) {
    if (node.matches(BTN) || node.tagName === 'A') { if (node.tagName !== 'A' || isBack(node)) set.add(node); }
    var up = node.closest(BTN); if (up) set.add(up);
    if (deep) node.querySelectorAll(BTN + ', a[class*="back"]').forEach(function (b) { set.add(b); });
  }
  var mo = new MutationObserver(function (list) {
    var set = new Set();
    list.forEach(function (m) {
      if (m.type === 'childList') {
        m.addedNodes.forEach(function (n) { if (n.nodeType === 1) collect(n, set, true); });
        if (m.target.nodeType === 1) collect(m.target, set, false);
      } else if (m.target.nodeType === 1) {
        collect(m.target, set, m.attributeName !== 'style');
      }
    });
    set.forEach(paint);
    sweep();
    mo.takeRecords(); /* تعديلاتنا لا تعيد تشغيلنا */
  });
  function start() {
    mo.observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'style', 'hidden', 'aria-pressed', 'aria-selected', 'aria-checked', 'disabled', 'open', 'dir', 'data-theme'] });
    var set = new Set(); collect(document.body, set, true); set.forEach(paint);
    mo.takeRecords();
    /* ظهور بدون أي تعديل في الصفحة (CSS متأخر، حركة…) */
    var tick = function () { sweep(); mo.takeRecords(); };
    window.addEventListener('load', tick);
    /* ملف تنسيق أو صورة وصلت متأخرة تغيّر شكل الزر: نعيد تصنيفه */
    document.addEventListener('load', function (e) {
      var t = e.target;
      if (!t || !t.tagName) return;
      if (t.tagName === 'LINK') { var all = new Set(); collect(document.body, all, true); all.forEach(paint); }
      else if (t.tagName === 'IMG') { var b = t.closest(BTN); if (b) paint(b); else return; }
      mo.takeRecords();
    }, true);
    document.addEventListener('transitionend', tick, true);
    document.addEventListener('animationend', tick, true);
    setInterval(function () { if (waiting.size) tick(); }, 700);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
