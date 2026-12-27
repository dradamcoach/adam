/*
 * حِمل التدريب — الواجهة. الحساب في load-math.js.
 * التخزين: progress/{email}.loadLog = { id: {d, rpe, min, title, at} }
 * خريطة (مش مصفوفة) عشان merge يضيف الحصة من غير ما يقرا المستند الأول،
 * فتشتغل بدون إنترنت ومابتمسحش حصة اتسجلت من جهاز تاني.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من initLoad().
 */
import { logList, loadStats, followUp, sessionLoad, stamp } from './load-math.js?v=1';
import { offlineBox } from './offline.js?v=5';
import { recoveryCard } from './recovery.js?v=1';
import { stateScreen } from './state-screens.js?v=1';

let ctx; /* { getLang, save(email, patch), removeKey(), ownEmail() } */
let view = { email: '', data: {} };

export function initLoad(c) { ctx = c; }
export { followUp };

function L(ar, en) { return ctx.getLang() === 'en' ? en : ar; }
function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}
function fmt(n) { return Math.round(n).toLocaleString('en-US'); }

const RPE_WORDS = [
  ['راحة', 'Rest'], ['سهل جدًا جدًا', 'Very, very easy'], ['سهل', 'Easy'], ['متوسط', 'Moderate'], ['صعب قليلًا', 'Somewhat hard'],
  ['صعب', 'Hard'], ['صعب', 'Hard'], ['صعب جدًا', 'Very hard'], ['صعب جدًا', 'Very hard'], ['شبه أقصى', 'Near maximal'], ['أقصى جهد', 'Maximal']
];

/* نموذج «الشدة + المدة» — بيستخدم بعد التمرين وفي تبويب الحِمل */
function logForm(initial, onSave) {
  const box = el('div', 'ld-form');
  let rpe = null;
  box.appendChild(el('p', 'ld-q', L('ما مدى صعوبة الحصة كلها؟ (0 إلى 10)', 'How hard was the whole session? (0 to 10)')));
  const scale = el('div', 'ld-scale');
  scale.setAttribute('role', 'group');
  const word = el('p', 'ld-word', L('الأفضل أن تقيّمها بعد نحو 30 دقيقة من انتهائها.', 'Best rated about 30 minutes after you finish.'));
  for (let i = 0; i <= 10; i++) {
    const b = el('button', 'ld-rpe', String(i));
    b.type = 'button';
    b.setAttribute('aria-pressed', 'false');
    b.setAttribute('aria-label', i + ' — ' + L(RPE_WORDS[i][0], RPE_WORDS[i][1]));
    b.addEventListener('click', function () {
      rpe = i;
      scale.querySelectorAll('.ld-rpe').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      word.textContent = i + ' — ' + L(RPE_WORDS[i][0], RPE_WORDS[i][1]);
      msg.textContent = '';
    });
    scale.appendChild(b);
  }
  const min = el('input');
  min.type = 'number'; min.min = '1'; min.max = '600'; min.inputMode = 'numeric';
  min.value = initial.min || '';
  const minLab = el('label', 'ld-field', L('المدة بالدقائق', 'Duration in minutes'));
  minLab.appendChild(min);
  const save = el('button', 'ld-save', L('حفظ الحِمل', 'Save load'));
  save.type = 'button';
  const msg = el('p', 'message');
  msg.setAttribute('role', 'status');
  save.addEventListener('click', function () {
    const m = Math.round(Number(min.value));
    if (rpe === null || !(m >= 1 && m <= 600)) {
      msg.textContent = L('اختر درجة الشدة واكتب المدة (من 1 إلى 600 دقيقة).', 'Pick an intensity and enter the duration (1 to 600 minutes).');
      return;
    }
    onSave(rpe, m);
    msg.textContent = (navigator.onLine === false)
      ? L('حُفظ على هذا الجهاز، ويُرفع عند عودة الإنترنت. لا تغلق التطبيق قبلها ما لم تكن قد فعّلت الحفظ بدون إنترنت.', 'Saved on this device and uploads when you are back online. Keep the app open unless offline saving is on.')
      : L('تم الحفظ. حِمل الحصة: ', 'Saved. Session load: ') + fmt(sessionLoad(rpe, m));
  });
  box.append(scale, word, minLab, save, msg);
  return box;
}

function writeEntry(email, id, entry) {
  const patch = { loadLog: {} };
  patch.loadLog[id] = entry;
  ctx.save(email, patch);
  if (view.email === email) {
    view.data = Object.assign({}, view.data, { loadLog: Object.assign({}, view.data.loadLog || {}) });
    view.data.loadLog[id] = entry;
  }
}

/* بعد «أنهيت تمرينك» */
export function loadAskBox(email, session) {
  const id = session.id;
  return logForm({ min: Math.max(1, Math.round((Number(session.dur) || 0) / 60)) }, function (rpe, min) {
    writeEntry(email, id, { d: session.date, rpe: rpe, min: min, title: String(session.title || '').slice(0, 80), at: new Date().toISOString() });
  });
}

/* سجل حصة الفريق بيتنسخ لحِمل اللاعب نفسه (لو هو اللي سجّل) */
const mirrored = {};
export function mirrorSquadLog(email, squadId, log) {
  if (!email || log.email !== email) return;
  const id = 'sq_' + log.date + '_' + squadId;
  if (!sessionLoad(log.rpe, log.minutes)) {
    /* اللاعب مسح الشدة أو المدة بعد ما اتنسخت */
    if (mirrored[id]) { writeEntry(email, id, ctx.removeKey()); delete mirrored[id]; }
    return;
  }
  mirrored[id] = true;
  writeEntry(email, id, { d: log.date, rpe: Number(log.rpe), min: Math.round(Number(log.minutes)), title: L('حصة الفريق', 'Team session'), at: String(log.updatedAt || '') });
}

const FLAGS = {
  spike: ['ارتفاع كبير في الحِمل', 'Large jump in load', 'bad'],
  rise: ['ارتفاع ملحوظ في الحِمل', 'Noticeable rise in load', 'warn'],
  return: ['عودة للتدريب بعد توقف', 'Back after a break', 'warn'],
  drop: ['أقل من المعتاد', 'Below usual', 'info'],
  steady: ['في المعتاد', 'Within usual range', 'good'],
  building: ['ما زلنا نجمع البيانات', 'Still collecting data', 'info'],
  quiet: ['لا تسجيل في الأسبوعين الأخيرين', 'Nothing logged in the last two weeks', 'info'],
  none: ['لا توجد حصص مسجلة بعد', 'No sessions logged yet', 'info']
};

function dm(s) { return Number(s.slice(8)) + '/' + Number(s.slice(5, 7)); }

export function showLoad(email, data) {
  view = { email: email, data: data || {} };
  render();
}

/* صورة النشاط من وصف الحصة */
function sportPic(title) {
  const t = String(title || '').toLowerCase();
  if (/سباح|swim/.test(t)) return 'swim';
  if (/جري|كارديو|دراج|مشي|run|bike|cardio|walk/.test(t)) return 'run';
  if (/ملعب|كرة|سلة|يد|طائرة|تنس|مضمار|pitch|court|football|field|track/.test(t)) return 'court';
  return 'gym';
}
const SPORTS_PICK = [['gym', 'جيم', 'Gym'], ['run', 'جري', 'Running'], ['swim', 'سباحة', 'Swimming'], ['court', 'ملعب', 'Court']];
const WD = [['أحد', 'Sun'], ['اثنين', 'Mon'], ['ثلاثاء', 'Tue'], ['أربعاء', 'Wed'], ['خميس', 'Thu'], ['جمعة', 'Fri'], ['سبت', 'Sat']];
const dayName = function (d) { const w = WD[new Date(d + 'T12:00:00').getDay()]; return L(w[0], w[1]); };

/* كارت «حمل آخر 7 أيام» مع مؤشر خفيف/مناسب/ثقيل */
function topCard(st) {
  const card = el('div', 'ld-top');
  const left = el('div', 'ld-num');
  left.append(el('span', '', L('حمل آخر 7 أيام', 'Load, last 7 days')), el('b', '', fmt(st.acute)));
  const bar = el('div', 'ld-zone');
  const on = st.flag === 'drop' ? 0 : st.flag === 'steady' ? 1 : (st.flag === 'spike' || st.flag === 'rise') ? 2 : -1;
  [['خفيف', 'Light'], ['مناسب', 'Right'], ['ثقيل', 'Heavy']].forEach(function (z, i) {
    const d = el('div', i === on ? 'on' : '');
    d.append(el('i'), el('span', '', L(z[0], z[1])));
    bar.appendChild(d);
  });
  card.append(left, bar);
  return card;
}

/* شاشة «سجّل الكلاس» (77) */
function openLog(st, today) {
  const date = el('input');
  date.type = 'date'; date.value = today; date.max = today;
  const min = el('input');
  min.type = 'number'; min.min = '1'; min.max = '600'; min.inputMode = 'numeric'; min.placeholder = '60';
  const title = el('input');
  title.maxLength = 80; title.placeholder = L('كلاس كروس فت', 'CrossFit class');
  const field = function (label, input, cls) { const l = el('label', 'st-field ' + (cls || ''), label); l.appendChild(input); return l; };
  const row = el('div', 'ld-two');
  row.append(field(L('التاريخ', 'Date'), date), field(L('المدة بالدقائق', 'Minutes'), min));
  let sport = 'gym';
  const pics = el('div', 'ld-pics');
  SPORTS_PICK.forEach(function (x) {
    const p = el('button', x[0] === sport ? 'on' : '');
    p.type = 'button';
    const im = el('img'); im.src = 'assets/c/load-' + x[0] + '.webp'; im.alt = '';
    p.append(im, el('span', '', L(x[1], x[2])));
    p.addEventListener('click', function () { sport = x[0]; pics.querySelectorAll('button').forEach(function (o) { o.classList.toggle('on', o === p); }); });
    pics.appendChild(p);
  });
  let rpe = null;
  const q = el('b', 'st-lead', L('ما مدى صعوبته؟ (0 إلى 10)', 'How hard was it? (0 to 10)'));
  const scale = el('div', 'ld-scale st-chips');
  scale.setAttribute('role', 'group');
  for (let i = 0; i <= 10; i++) {
    const b = el('button', 'ld-rpe', String(i));
    b.type = 'button';
    b.setAttribute('aria-pressed', 'false');
    b.setAttribute('aria-label', i + ' — ' + L(RPE_WORDS[i][0], RPE_WORDS[i][1]));
    b.addEventListener('click', function () {
      rpe = i;
      scale.querySelectorAll('.ld-rpe').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
      s.msg.textContent = i + ' — ' + L(RPE_WORDS[i][0], RPE_WORDS[i][1]);
    });
    scale.appendChild(b);
  }
  const s = stateScreen({
    id: 'load-log', title: L('سجّل الكلاس', 'Log the class'), sub: L('لأي تدريب: ملعب أو سباحة أو من خارج البرنامج.', 'For any training: court, pool or outside your program.'),
    body: [topCard(st), row, field(L('وصف قصير (اختياري)', 'Short description (optional)'), title), pics, q, scale],
    buttons: [{ id: 'ld-log-save', label: L('احفظ الحمل', 'Save load'), onClick: function () {
      const m = Math.round(Number(min.value));
      if (rpe === null || !(m >= 1 && m <= 600)) { s.msg.textContent = L('اختر درجة الشدة واكتب المدة (من 1 إلى 600 دقيقة).', 'Pick an intensity and enter the duration (1 to 600 minutes).'); return; }
      const d = /^\d{4}-\d\d-\d\d$/.test(date.value) && date.value <= today ? date.value : today;
      const name = SPORTS_PICK.find(function (x) { return x[0] === sport; });
      writeEntry(view.email, 'm_' + Date.now(), { d: d, rpe: rpe, min: m, title: title.value.trim() || L(name[1], name[2]), at: new Date().toISOString() });
      s.close(); render();
    } }]
  });
}

function entryRow(e, own) {
  const row = el('div', 'ld-row');
  const im = el('img'); im.src = 'assets/c/load-' + sportPic(e.title) + '.webp'; im.alt = '';
  const mid = el('span');
  mid.append(el('b', '', (e.title || L('تمرين', 'Workout')) + ' · ' + dayName(e.d) + ' ' + dm(e.d)), el('small', '', L('صعوبة ', 'Effort ') + e.rpe + ' × ' + e.min + L(' دقيقة', ' min')));
  row.append(im, mid, el('i', '', fmt(e.load)));
  if (own) {
    const del = el('button', 'ld-x', '×');
    del.type = 'button';
    del.setAttribute('aria-label', L('حذف', 'Delete'));
    del.addEventListener('click', function () {
      if (!confirm(L('حذف هذه الحصة من الحِمل؟', 'Delete this session from your load?'))) return;
      const patch = { loadLog: {} };
      patch.loadLog[e.id] = ctx.removeKey();
      ctx.save(view.email, patch);
      delete view.data.loadLog[e.id];
      render();
    });
    row.appendChild(del);
  }
  return row;
}

function render() {
  const box = document.getElementById('progress-load');
  if (!box) return;
  box.innerHTML = '';
  const own = view.email === ctx.ownEmail();
  const today = stamp(new Date());
  const entries = logList(view.data.loadLog);
  const st = loadStats(entries, today);

  const head = el('div', 'ld-screen');
  head.append(el('h3', 'ld-h', L('حمل التدريب', 'Training load')), el('p', 'ld-sub', L('الحمل = صعوبة التمرين × مدته بالدقائق.', 'Load = how hard it was × minutes.')), topCard(st));

  const stats = el('div', 'ld-stats');
  [[st.change === null ? '—' : (st.change > 0 ? '+' : '') + st.change + '%', L('عن الأسبوع الماضي', 'vs last week'), 'hi'],
    [fmt(st.last), L('الأسبوع الماضي', 'Last week'), ''],
    [L(st.activeDays + ' من 7', st.activeDays + ' of 7'), L('أيام مسجلة', 'days logged'), '']].forEach(function (x) {
    const d = el('div');
    const b = el('b', x[2], x[0]);
    d.append(b, el('span', '', x[1]));
    stats.appendChild(d);
  });
  head.appendChild(stats);

  const days = [];
  for (let i = 6; i >= 0; i--) { const t = new Date(); t.setDate(t.getDate() - i); const d = stamp(t); days.push({ d: d, v: entries.filter(function (e) { return e.d === d; }).reduce(function (n, e) { return n + e.load; }, 0) }); }
  const peak = days.reduce(function (m, x) { return Math.max(m, x.v); }, 0);
  const chart = el('div', 'ld-days');
  chart.setAttribute('role', 'img');
  chart.setAttribute('aria-label', days.map(function (x) { return dayName(x.d) + ': ' + x.v; }).join(', '));
  days.forEach(function (x, i) {
    const col = el('div', i === 6 ? 'today' : '');
    const bar = el('i');
    bar.style.height = (x.v && peak ? Math.max(12, Math.round(x.v / peak * 100)) : 4) + '%';
    col.append(bar, el('span', '', dayName(x.d)));
    chart.appendChild(col);
  });
  head.appendChild(chart);
  entries.slice(0, 4).forEach(function (e) { head.appendChild(entryRow(e, own)); });
  if (!entries.length) head.appendChild(el('p', 'ld-sub', L('لا توجد حصص مسجلة بعد.', 'No sessions logged yet.')));
  if (own) {
    const go = el('button', 'ld-add', L('+ سجّل كلاس أو تمرين', '+ Log a class or workout'));
    go.type = 'button';
    go.addEventListener('click', function () { openLog(st, today); });
    head.appendChild(go);
  }
  box.appendChild(head);

  /* التفاصيل: التنبيهات والمقارنة والرسم الأسبوعي وباقي الحصص */
  const more = el('details', 'ld-more add-box');
  more.appendChild(el('summary', '', L('تفاصيل أكثر', 'More details')));
  const flag = FLAGS[st.flag];
  more.appendChild(el('p', 'ld-flag ' + flag[2], L(flag[0], flag[1])));
  if (st.ratio !== null) more.appendChild(el('p', 'hint-text', L('مقارنة بمتوسطك السابق: ', 'Compared with your earlier average: ') + st.ratio.toFixed(2)));
  if (st.flag === 'building') more.appendChild(el('p', 'hint-text', L('تظهر المقارنة بعد نحو 4 أسابيع من أول حصة مسجلة.', 'The comparison appears about 4 weeks after the first logged session.')));
  if (st.high_monotony) more.appendChild(el('p', 'ld-flag warn', L('التدريب متقارب كل يوم (رتابة ', 'Days look very alike (monotony ') + st.monotony.toFixed(1) + L('): راجع توزيع أيام الشدة والراحة.', '): check the mix of hard and easy days.')));
  const unrated = (view.data.history || []).filter(function (d) {
    return d > stamp(new Date(Date.now() - 7 * 86400000)) && !entries.some(function (e) { return e.d === d; });
  }).length;
  if (unrated) more.appendChild(el('p', 'ld-flag info', L('أيام تمرين بلا تقييم شدة في آخر 7 أيام: ', 'Training days with no intensity rating in the last 7 days: ') + unrated + L('. الأرقام أقل من الواقع.', '. The figures are lower than reality.')));
  const max = st.weeks.reduce(function (m, w) { return Math.max(m, w.load); }, 0);
  if (max) {
    const wk = el('div', 'pg-sum-chart');
    wk.setAttribute('role', 'img');
    wk.setAttribute('aria-label', st.weeks.map(function (w) { return dm(w.from) + ': ' + w.load; }).join(', '));
    st.weeks.forEach(function (w) {
      const col = el('div', 'pg-bar' + (w.load ? '' : ' zero'));
      const i = el('i');
      i.style.height = Math.max(w.load ? 6 : 2, Math.round(w.load / max * 100)) + '%';
      i.title = fmt(w.load);
      col.append(i, el('span', '', dm(w.from)));
      wk.appendChild(col);
    });
    more.append(wk, el('p', 'pg-sum-cap', L('حِمل كل 7 أيام (الشدة × الدقائق)، بتاريخ أول يوم', 'Load per 7 days (intensity × minutes), by first day')));
  }
  entries.slice(4, 14).forEach(function (e) { more.appendChild(entryRow(e, own)); });
  more.appendChild(el('p', 'hint-text ld-note', L(
    'مؤشر للمتابعة وليس تشخيصًا ولا توقعًا للإصابة. الأدلة العلمية على نسبة الحِمل الحالي إلى السابق محدودة، فاقرأها مع النوم والألم والإرهاق ورأي المدرب. اليوم غير المسجل يُحسب راحة.',
    'A follow-up indicator, not a diagnosis or an injury prediction. Evidence for comparing current with past load is limited, so read it with sleep, pain, fatigue and the coach’s judgement. An unlogged day counts as rest.')));
  box.appendChild(more);
  if (ctx.exercise) {
    const rc = recoveryCard(view.data.sessions, { lookup: ctx.exercise, muscleName: ctx.muscleName, sex: ctx.sex(view.email), lang: ctx.getLang() });
    if (rc) box.appendChild(rc);
  }

  if (own) box.appendChild(offlineBox());
}

/* أسباب المتابعة على كارت العميل في لوحة الالتزام */
export function followUpEl(reasons) {
  const box = el('ul', 'ld-reasons');
  (reasons || []).forEach(function (r) {
    let text;
    if (r.kind === 'missed') text = L('أيام تمرين مقررة بلا تسجيل: ' + r.n + ' من ' + r.of + ' (آخر 7 أيام)', 'Planned training days not logged: ' + r.n + ' of ' + r.of + ' (last 7 days)');
    else if (r.kind === 'food') text = L('أيام منذ آخر تسجيل للطعام: ' + r.n, 'Days since food was last logged: ' + r.n);
    else if (r.kind === 'checkin') text = L('أيام منذ آخر تقرير متابعة: ' + r.n, 'Days since the last check-in report: ' + r.n);
    else if (r.kind === 'monotony') text = L('تدريب متقارب كل يوم (رتابة ' + r.m.toFixed(1) + ')', 'Days look very alike (monotony ' + r.m.toFixed(1) + ')');
    else text = L(FLAGS[r.kind][0], FLAGS[r.kind][1]) + (r.ratio ? ' (' + r.ratio.toFixed(2) + ')' : '');
    box.appendChild(el('li', r.kind === 'spike' ? 'bad' : '', text));
  });
  return box;
}
