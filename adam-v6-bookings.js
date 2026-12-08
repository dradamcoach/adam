/* ============================================================
   ADAM v6 — شاشة «الحجوزات» (دور المدرب/المتخصص)
   ------------------------------------------------------------
   بتحل مكان bookings-screen القديمة. كل حقل موجود:
   رجوع · عنوان «الحجوزات» · رسالة · كارت الحجز (نوع الجلسة — اسم العميل،
   التاريخ، ملاحظة العميل، الحالة) · تغيير الحالة (طلب جديد/مؤكد/تمت/ملغي)
   وكل تغيير بيبعت إشعار للعميل. البيانات عيّنة معلَّمة «بيانات تجريبية».
   الأرقام لاتينية زي باقي التطبيق، والرجوع سهم واحد في هيدر الشاشة.
   ============================================================ */
(function () {
  'use strict';
  var R = window.ADAMV6_SCREENS || (window.ADAMV6_SCREENS = {});

  var CHEV = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 5 16.5 12l-7 7"/></svg>';

  var STATUS = {
    requested: { ar: 'طلب جديد', cls: 'p' },
    confirmed: { ar: 'مؤكد', cls: 'ok' },
    done: { ar: 'تمت', cls: 'mute' },
    cancelled: { ar: 'ملغي', cls: 'bad' }
  };
  var ORDER = ['requested', 'confirmed', 'done', 'cancelled'];

  var ROWS = [
    { id: 'b1', type: 'استشارة تغذية', name: 'محمد سيد', date: 'الخميس 10 ديسمبر · 6:00 م',
      note: 'عايز مراجعة خطة الأكل قبل رمضان.', status: 'requested' },
    { id: 'b2', type: 'جلسة تدريب', name: 'سارة عبد الله', date: 'السبت 12 ديسمبر · 9:00 ص',
      note: '', status: 'confirmed' },
    { id: 'b3', type: 'تقييم حركة', name: 'كريم منصور', date: 'الأحد 6 ديسمبر · 5:30 م',
      note: 'ألم في الركبة اليمين.', status: 'done' }
  ];

  var S = { filter: 'all', rows: ROWS.map(function (r) { return Object.assign({}, r); }), msg: '' };

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function shown() {
    return S.rows.filter(function (r) { return S.filter === 'all' || r.status === S.filter; });
  }

  function card(r) {
    var st = STATUS[r.status] || STATUS.requested;
    var picks = ORDER.map(function (k) {
      return '<button type="button" class="bk-pick' + (r.status === k ? ' on ' + STATUS[k].cls : '') +
        '" data-bk-set="' + k + '" data-bk-id="' + r.id + '">' + STATUS[k].ar + '</button>';
    }).join('');
    return '<li class="bk-card">' +
      '<div class="bk-head"><b>' + esc(r.type) + ' — ' + esc(r.name) + '</b>' +
      '<span class="bk-pill ' + st.cls + '">' + st.ar + '</span></div>' +
      '<p class="bk-date">' + esc(r.date) + '</p>' +
      (r.note ? '<p class="bk-note">' + esc(r.note) + '</p>' : '') +
      '<div class="bk-picks">' + picks + '</div>' +
    '</li>';
  }

  function view() {
    var rows = shown();
    var chips = [['all', 'الكل']].concat(ORDER.map(function (k) { return [k, STATUS[k].ar]; })).map(function (f) {
      return '<button type="button" class="bk-chip' + (S.filter === f[0] ? ' on' : '') + '" data-bk-filter="' + f[0] + '">' + f[1] + '</button>';
    }).join('');
    var list = rows.length ? rows.map(card).join('') : '<li class="bk-empty">مفيش حجوزات في التصنيف ده.</li>';
    return '<div class="v6-body bk">' +
      '<div class="bk-top">' +
        '<div class="bk-toprow">' +
          '<button type="button" class="bk-back" data-bk="back" aria-label="رجوع">' + CHEV + '</button>' +
          '<h1>الحجوزات</h1>' +
        '</div>' +
        '<p>طلبات العملاء وحالتها · <span class="bk-sample">بيانات تجريبية</span></p>' +
      '</div>' +
      '<div class="bk-filters">' + chips + '</div>' +
      '<div class="bk-count"><b>' + rows.length + '</b><span>حجز</span></div>' +
      '<ul class="bk-list">' + list + '</ul>' +
      '<p class="bk-msg">' + esc(S.msg) + '</p></div>';
  }

  function go(k) {
    try { if (window.AdamV6Router && window.AdamV6Router.open(k)) return; } catch (e) {}
    try { if (window.AdamV6 && window.AdamV6.go) window.AdamV6.go(k); } catch (e2) {}
  }

  function wire(root) {
    function repaint() { root.innerHTML = view(); wire(root); }
    Array.prototype.forEach.call(root.querySelectorAll('[data-bk-filter]'), function (b) {
      b.addEventListener('click', function () { S.filter = b.getAttribute('data-bk-filter'); S.msg = ''; repaint(); });
    });
    var back = root.querySelector('[data-bk="back"]');
    if (back) back.addEventListener('click', function () { go('clients'); });
    Array.prototype.forEach.call(root.querySelectorAll('[data-bk-set]'), function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-bk-id'), want = b.getAttribute('data-bk-set');
        S.rows.forEach(function (r) { if (r.id === id) r.status = want; });
        S.msg = 'اتغيرت الحالة لـ«' + STATUS[want].ar + '» واتعمل إشعار للعميل (عيّنة — مش محفوظ).';
        repaint();
      });
    });
  }

  function css() {
    var old = document.getElementById('bk-css');
    if (old) old.remove();
    var st = document.createElement('style');
    st.id = 'bk-css';
    st.textContent = [
      '.bk{direction:rtl;padding:0 0 28px}',
      '.bk-top{padding:18px 18px 8px}',
      '.bk-toprow{display:flex;align-items:center;gap:10px}',
      '.bk-toprow h1{margin:0;font-size:24px;font-weight:800;letter-spacing:-.4px;flex:1 1 auto;text-align:start}',
      '.bk-top p{margin:6px 0 0;font-size:12px;opacity:.62}',
      '.bk-sample{display:inline-block;padding:1px 7px;border-radius:999px;border:1px solid rgba(255,255,255,.18);font-size:10.5px;opacity:.8}',
      '.bk-back{appearance:none;background:none;border:0;color:inherit;padding:2px;margin-inline-start:-4px;cursor:pointer;opacity:.72;display:inline-flex;align-items:center;flex:0 0 auto}',
      '.bk-filters{display:flex;gap:8px;flex-wrap:wrap;padding:2px 18px 10px}',
      '.bk-chip{appearance:none;padding:8px 13px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:transparent;color:inherit;font:inherit;font-size:12px;cursor:pointer}',
      '.bk-chip.on{background:rgba(60,232,132,.16);border-color:rgba(60,232,132,.5);color:#8df0b6}',
      '.bk-count{display:flex;align-items:baseline;gap:8px;padding:0 18px 10px}',
      '.bk-count b{font-size:34px;font-weight:800;letter-spacing:-1px;color:#3ce884}',
      '.bk-count span{font-size:12px;opacity:.6}',
      '.bk-list{list-style:none;margin:0;padding:0}',
      '.bk-card{padding:16px 18px;border-top:1px solid rgba(255,255,255,.07)}',
      '.bk-head{display:flex;align-items:center;justify-content:space-between;gap:10px}',
      '.bk-head b{font-size:15px;font-weight:700}',
      '.bk-pill{font-size:10.5px;padding:4px 10px;border-radius:999px;border:1px solid rgba(255,255,255,.16);white-space:nowrap}',
      '.bk-pill.p{background:rgba(255,255,255,.06)}',
      '.bk-pill.ok{background:rgba(60,232,132,.16);border-color:rgba(60,232,132,.45);color:#8df0b6}',
      '.bk-pill.mute{opacity:.55}',
      '.bk-pill.bad{background:rgba(255,96,110,.14);border-color:rgba(255,96,110,.4);color:#ffb3ba}',
      '.bk-date{margin:8px 0 0;font-size:12.5px;opacity:.7}',
      '.bk-note{margin:6px 0 0;font-size:12px;line-height:1.7;opacity:.55}',
      '.bk-picks{display:flex;gap:6px;margin-top:12px;flex-wrap:wrap}',
      '.bk-pick{appearance:none;padding:7px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.13);background:transparent;color:inherit;font:inherit;font-size:11.5px;cursor:pointer}',
      '.bk-pick.on{font-weight:700}',
      '.bk-pick.on.p{background:rgba(255,255,255,.12)}',
      '.bk-pick.on.ok{background:rgba(60,232,132,.18);border-color:rgba(60,232,132,.5);color:#8df0b6}',
      '.bk-pick.on.mute{background:rgba(255,255,255,.08);opacity:.7}',
      '.bk-pick.on.bad{background:rgba(255,96,110,.14);border-color:rgba(255,96,110,.4);color:#ffb3ba}',
      '.bk-empty{padding:26px 18px;text-align:center;font-size:13px;opacity:.6;border-top:1px solid rgba(255,255,255,.07)}',
      '.bk-msg{margin:14px 18px 0;font-size:12px;opacity:.75;min-height:16px}'
    ].join('');
    (document.head || document.documentElement).appendChild(st);
  }

  R['bookings-coach'] = {
    nav: '', ar: 'الحجوزات', en: 'Bookings', cta: false,
    render: function () { css(); return view(); },
    onMount: function (root) { css(); wire(root); }
  };
  window.AdamV6Bookings = { open: function () { go('bookings-coach'); } };
})();
