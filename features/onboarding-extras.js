/* إضافات التسجيل من ملاحظات المراجعة (29 ديسمبر): إظهار كلمة المرور، قياسات اختيارية،
   مكان الإصابة، عناصر اللياقة، شرح المستويات، الوقت بلغة الشاشة، «نفس الميعاد لكل الأيام». */
(function () {
  var en = function () { return document.documentElement.lang === 'en'; };
  var L = function (a, e) { return en() ? e : a; };
  var $ = function (id) { return document.getElementById(id); };
  var el = function (tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

  /* ---------- إظهار كلمة المرور ---------- */
  ['password', 'signup-password', 'signup-password2'].forEach(function (id) {
    var input = $(id);
    if (!input) return;
    var b = el('button', 'pw-eye');
    b.type = 'button';
    b.dataset.pwToggle = id;
    var paint = function () { var shown = input.type === 'text'; b.textContent = shown ? L('إخفاء', 'Hide') : L('إظهار', 'Show'); b.setAttribute('aria-pressed', shown ? 'true' : 'false'); };
    b.addEventListener('click', function (e) { e.preventDefault(); input.type = input.type === 'password' ? 'text' : 'password'; paint(); });
    paint();
    input.insertAdjacentElement('afterend', b);
    new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  });

  var screen = $('onboarding-screen');
  if (!screen) return;

  /* ---------- قياسات اختيارية ---------- */
  var MEASURES = [['waist', 'محيط الخصر', 'Waist'], ['hips', 'محيط الأرداف', 'Hips'], ['chest', 'محيط الصدر', 'Chest']];
  var bodySec = screen.querySelector('[data-ob-step="2"]');
  var mbox = el('div', 'ob-measures'); mbox.id = 'ob-measures';
  MEASURES.forEach(function (m) {
    var lab = el('label', 'obc-field');
    var cap = el('span', '', ''); cap.dataset.ar = m[1] + ' (سم)'; cap.dataset.en = m[2] + ' (cm)';
    var inp = el('input'); inp.type = 'number'; inp.inputMode = 'decimal'; inp.min = '20'; inp.max = '250'; inp.dataset.m = m[0]; inp.placeholder = '—';
    lab.append(cap, inp); mbox.appendChild(lab);
  });
  var mhead = el('p', 'obc-hint'); mhead.dataset.ar = 'قياسات إضافية (اختيارية)'; mhead.dataset.en = 'Extra measurements (optional)';
  if (bodySec) { var anchor = bodySec.querySelector('.obc-two'); if (anchor) { anchor.after(mhead, mbox); } }

  /* ---------- مكان الإصابة (نفس شاشة الهدف) ---------- */
  var AREAS = [['neck', 'الرقبة', 'Neck'], ['shoulder', 'الكتف', 'Shoulder'], ['elbow', 'الكوع', 'Elbow'], ['wrist', 'الرسغ', 'Wrist'], ['back', 'أسفل الظهر', 'Lower back'], ['hip', 'الحوض', 'Hip'], ['knee', 'الركبة', 'Knee'], ['ankle', 'الكاحل', 'Ankle']];
  var goalSec = screen.querySelector('[data-ob-step="9"]');
  var area = el('div', 'ob-injury-area hidden'); area.id = 'ob-injury-area';
  var areaQ = el('label', 'obc-q'); areaQ.dataset.ar = 'أين الإصابة؟'; areaQ.dataset.en = 'Where is the injury?';
  var areaRow = el('div', 'obc-chips');
  var areaNote = el('p', 'obc-hint hidden'); areaNote.dataset.ar = 'لن نحفظ مكان الإصابة لأنك لم توافق على حفظ بيانات الصحة.'; areaNote.dataset.en = 'We will not save the injury place because you did not agree to store health data.';
  var picked = [];
  var PREFIX = 'مكان الإصابة: ';
  var writeInjury = function () {
    var flag = $('ob-pain-flag'), note = $('ob-pain-note');
    if (!flag || !note) return;
    var rest = note.value.split('\n').filter(function (l) { return l.indexOf(PREFIX) !== 0; });
    if (picked.length) {
      flag.checked = true;
      rest.unshift(PREFIX + picked.map(function (k) { return AREAS.filter(function (a) { return a[0] === k; })[0][1]; }).join('، '));
    }
    note.value = rest.join('\n').trim();
  };
  AREAS.forEach(function (a) {
    var c = el('button', 'obc-chip'); c.type = 'button'; c.dataset.area = a[0]; c.dataset.ar = a[1]; c.dataset.en = a[2]; c.setAttribute('aria-pressed', 'false');
    c.addEventListener('click', function () {
      var i = picked.indexOf(a[0]);
      if (i === -1) picked.push(a[0]); else picked.splice(i, 1);
      c.setAttribute('aria-pressed', i === -1 ? 'true' : 'false'); c.classList.toggle('active', i === -1);
      writeInjury();
    });
    areaRow.appendChild(c);
  });
  area.append(areaQ, areaRow, areaNote);
  var ring = $('goal-ring');
  if (goalSec && ring) {
    var chosen = $('ob-chosen-goals') || ring;
    chosen.after(area);
    var injurySync = function () {
      var on = !!ring.querySelector('[data-key="rehab_recovery"][aria-pressed="true"]');
      area.classList.toggle('hidden', !on);
      var consent = $('ob-health-consent');
      var ok = !consent || consent.checked || screen.dataset.edit === '1';
      areaRow.classList.toggle('hidden', !ok);
      areaNote.classList.toggle('hidden', ok);
    };
    new MutationObserver(injurySync).observe(ring, { childList: true, subtree: true, attributes: true });
  }

  /* ---------- عناصر اللياقة البدنية ---------- */
  var FIT = [['endurance', 'التحمّل الدوري التنفسي', 'Cardio endurance'], ['strength', 'القوة العضلية', 'Muscular strength'], ['muscular_endurance', 'التحمّل العضلي', 'Muscular endurance'], ['speed', 'السرعة', 'Speed'], ['power', 'القدرة (قوة وسرعة)', 'Power'], ['flexibility', 'المرونة', 'Flexibility'], ['agility', 'الرشاقة', 'Agility'], ['reaction', 'سرعة رد الفعل', 'Reaction time']];
  var fit = el('div', 'ob-fitness');
  var fitQ = el('label', 'obc-q'); fitQ.dataset.ar = 'عناصر لياقة تريد تحسينها (اختياري)'; fitQ.dataset.en = 'Fitness qualities to improve (optional)';
  var fitRow = el('div', 'obc-chips'); fitRow.id = 'ob-fitness-goals';
  FIT.forEach(function (g) {
    var c = el('button', 'obc-chip'); c.type = 'button'; c.dataset.fit = g[0]; c.dataset.ar = g[1]; c.dataset.en = g[2]; c.setAttribute('aria-pressed', 'false');
    c.addEventListener('click', function () { var on = c.getAttribute('aria-pressed') !== 'true'; c.setAttribute('aria-pressed', on ? 'true' : 'false'); c.classList.toggle('active', on); });
    fitRow.appendChild(c);
  });
  fit.append(fitQ, fitRow);
  if (goalSec) goalSec.appendChild(fit);

  /* ---------- سطر تحت كل مستوى ---------- */
  var CAPS = { beginner: ['أقل من 6 أشهر', 'Under 6 months'], intermediate: ['من 6 أشهر إلى 3 سنوات', '6 months to 3 years'], advanced: ['أكثر من 3 سنوات', 'More than 3 years'] };
  var levelRows = $('ob-level-rows');
  if (levelRows) {
    var caps = function () {
      var tiles = levelRows.querySelectorAll(':scope > *');
      var keys = ['beginner', 'intermediate', 'advanced'];
      tiles.forEach(function (t, i) {
        if (!keys[i]) return;
        var txt = CAPS[keys[i]][en() ? 1 : 0], cap = t.querySelector('.onb-cap');
        if (!cap) { cap = el('small', 'onb-cap'); t.appendChild(cap); }
        if (cap.textContent !== txt) cap.textContent = txt;
      });
    };
    new MutationObserver(caps).observe(levelRows, { childList: true });
    caps();
  }

  /* ---------- الوقت مكتوبًا بلغة الشاشة ---------- */
  var fmt = function (v) {
    var p = String(v || '').split(':');
    if (p.length < 2) return '';
    var h = Number(p[0]), m = p[1];
    return ((h % 12) || 12) + ':' + m + ' ' + (h >= 12 ? L('م', 'PM') : L('ص', 'AM'));
  };
  var TIMES = ['ob-sleep-time', 'ob-wake-time', 'ob-first-meal-time', 'ob-last-meal-time'];
  var paintTimes = function () {
    TIMES.forEach(function (id) {
      var inp = $(id);
      if (!inp) return;
      var s = screen.querySelector('[data-time-for="' + id + '"]');
      if (!s) { s = el('small', 'ob-time-text'); s.dataset.timeFor = id; inp.after(s); }
      var txt = fmt(inp.value);
      if (s.textContent !== txt) s.textContent = txt;
    });
  };
  TIMES.forEach(function (id) { var i = $(id); if (i) { i.addEventListener('input', paintTimes); i.addEventListener('change', paintTimes); } });

  /* ---------- نفس الميعاد لكل الأيام ---------- */
  var sched = $('ob-sched-block');
  if (sched) {
    var same = el('button', 'obc-chip ob-same-time'); same.type = 'button'; same.id = 'ob-same-time';
    same.dataset.ar = 'نفس الميعاد لكل الأيام'; same.dataset.en = 'Same time every day';
    same.addEventListener('click', function () {
      var list = Array.prototype.slice.call(sched.querySelectorAll('.sched-time'));
      var first = list.filter(function (x) { return !x.disabled && x.value; })[0];
      if (!first) { var f = list.filter(function (x) { return !x.disabled; })[0]; if (f) f.focus(); return; }
      list.forEach(function (x) { if (!x.disabled) { x.value = first.value; x.dispatchEvent(new Event('change')); } });
    });
    sched.prepend(same);
  }

  /* ---------- النصوص بلغة الشاشة، وزر «أكملها لاحقًا» ---------- */
  var later = $('ob-later');
  var words = function () {
    screen.querySelectorAll('[data-ar][data-en]').forEach(function (n) { var t = en() ? n.dataset.en : n.dataset.ar; if (n.textContent !== t) n.textContent = t; });
  };
  var sync = function () {
    words();
    paintTimes();
    if (later) {
      var cur = Array.prototype.slice.call(screen.querySelectorAll('[data-ob-step]')).filter(function (s) { return s.offsetParent; })[0];
      later.classList.toggle('hidden', screen.dataset.edit === '1' || !cur || Number(cur.dataset.obStep) < 3);
    }
  };
  var pending = false;
  new MutationObserver(function () {
    if (pending) return;
    pending = true;
    setTimeout(function () { pending = false; sync(); }, 30);
  }).observe(screen, { subtree: true, attributes: true, attributeFilter: ['class', 'style', 'data-edit'] });
  new MutationObserver(function () { sync(); caps && caps(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  sync();

  /* تقرأه app.js وقت الحفظ */
  window.__adamObExtra = function () {
    var out = {}, measures = {};
    mbox.querySelectorAll('input[data-m]').forEach(function (i) { var v = Number(i.value); if (v > 0) measures[i.dataset.m] = v; });
    if (Object.keys(measures).length) out.measures = measures;
    out.fitnessGoals = Array.prototype.map.call(fitRow.querySelectorAll('[aria-pressed="true"]'), function (c) { return c.dataset.fit; });
    return out;
  };
  window.__adamObPrefill = function (data) {
    var m = (data && data.measures) || {};
    mbox.querySelectorAll('input[data-m]').forEach(function (i) { i.value = m[i.dataset.m] || ''; });
    var goals = (data && data.fitnessGoals) || [];
    fitRow.querySelectorAll('[data-fit]').forEach(function (c) { var on = goals.indexOf(c.dataset.fit) !== -1; c.setAttribute('aria-pressed', on ? 'true' : 'false'); c.classList.toggle('active', on); });
    setTimeout(sync, 0);
  };
})();
