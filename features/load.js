/*
 * حِمل التدريب — الواجهة. الحساب في load-math.js.
 * التخزين: progress/{email}.loadLog = { id: {d, rpe, min, title, at} }
 * خريطة (مش مصفوفة) عشان merge يضيف الحصة من غير ما يقرا المستند الأول،
 * فتشتغل بدون إنترنت ومابتمسحش حصة اتسجلت من جهاز تاني.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من initLoad().
 */
import { logList, loadStats, followUp, sessionLoad, stamp } from './load-math.js?v=1';
import { offlineEnabled, setOffline } from './offline.js?v=1';
import { recoveryCard } from './recovery.js?v=1';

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

function render() {
  const box = document.getElementById('progress-load');
  if (!box) return;
  box.innerHTML = '';
  const own = view.email === ctx.ownEmail();
  const today = stamp(new Date());
  const entries = logList(view.data.loadLog);
  const st = loadStats(entries, today);

  const head = el('div', 'add-box');
  head.appendChild(el('h3', '', L('حِمل التدريب', 'Training load')));
  const flag = FLAGS[st.flag];
  head.appendChild(el('p', 'ld-flag ' + flag[2], L(flag[0], flag[1])));
  const stats = el('div', 'pg-sum-stats');
  [[fmt(st.acute), L('حِمل آخر 7 أيام', 'Last 7 days')],
    [st.change === null ? '—' : (st.change > 0 ? '+' : '') + st.change + '%', L('عن الأيام السبعة قبلها', 'vs the 7 days before')],
    [st.ratio === null ? '—' : st.ratio.toFixed(2), L('مقارنة بمتوسطك السابق', 'vs your earlier average')],
    [st.activeDays + '/7', L('أيام بها تسجيل', 'days logged')]].forEach(function (x) {
    const d = el('div');
    const b = el('b', '', x[0]);
    b.dir = 'ltr';
    d.append(b, el('span', '', x[1]));
    stats.appendChild(d);
  });
  head.appendChild(stats);
  if (st.flag === 'building') head.appendChild(el('p', 'hint-text', L('تظهر المقارنة بعد نحو 4 أسابيع من أول حصة مسجلة.', 'The comparison appears about 4 weeks after the first logged session.')));
  if (st.high_monotony) head.appendChild(el('p', 'ld-flag warn', L('التدريب متقارب كل يوم (رتابة ', 'Days look very alike (monotony ') + st.monotony.toFixed(1) + L('): راجع توزيع أيام الشدة والراحة.', '): check the mix of hard and easy days.')));
  const unrated = (view.data.history || []).filter(function (d) {
    return d > stamp(new Date(Date.now() - 7 * 86400000)) && !entries.some(function (e) { return e.d === d; });
  }).length;
  if (unrated) head.appendChild(el('p', 'ld-flag info', L('أيام تمرين بلا تقييم شدة في آخر 7 أيام: ', 'Training days with no intensity rating in the last 7 days: ') + unrated + L('. الأرقام أقل من الواقع.', '. The figures are lower than reality.')));

  const max = st.weeks.reduce(function (m, w) { return Math.max(m, w.load); }, 0);
  if (max) {
    const chart = el('div', 'pg-sum-chart');
    chart.setAttribute('role', 'img');
    chart.setAttribute('aria-label', st.weeks.map(function (w) { return dm(w.from) + ': ' + w.load; }).join(', '));
    st.weeks.forEach(function (w) {
      const col = el('div', 'pg-bar' + (w.load ? '' : ' zero'));
      const i = el('i');
      i.style.height = Math.max(w.load ? 6 : 2, Math.round(w.load / max * 100)) + '%';
      i.title = fmt(w.load);
      col.append(i, el('span', '', dm(w.from)));
      chart.appendChild(col);
    });
    head.append(chart, el('p', 'pg-sum-cap', L('حِمل كل 7 أيام (الشدة × الدقائق)، بتاريخ أول يوم', 'Load per 7 days (intensity × minutes), by first day')));
  }
  head.appendChild(el('p', 'hint-text ld-note', L(
    'مؤشر للمتابعة وليس تشخيصًا ولا توقعًا للإصابة. الأدلة العلمية على نسبة الحِمل الحالي إلى السابق محدودة، فاقرأها مع النوم والألم والإرهاق ورأي المدرب. اليوم غير المسجل يُحسب راحة.',
    'A follow-up indicator, not a diagnosis or an injury prediction. Evidence for comparing current with past load is limited, so read it with sleep, pain, fatigue and the coach’s judgement. An unlogged day counts as rest.')));
  box.appendChild(head);
  if (ctx.exercise) {
    const rc = recoveryCard(view.data.sessions, { lookup: ctx.exercise, muscleName: ctx.muscleName, sex: ctx.sex(view.email), lang: ctx.getLang() });
    if (rc) box.appendChild(rc);
  }

  if (own) {
    const add = el('div', 'add-box');
    add.appendChild(el('h3', '', L('سجّل حصة', 'Log a session')));
    add.appendChild(el('p', 'hint-text', L('لأي تدريب: مضمار، ملعب، سباحة، أو تمرين خارج البرنامج.', 'For any training: track, field, pool, or anything outside your program.')));
    const date = el('input');
    date.type = 'date'; date.value = today; date.max = today;
    const dateLab = el('label', 'ld-field', L('التاريخ', 'Date'));
    dateLab.appendChild(date);
    const title = el('input');
    title.maxLength = 80;
    const titleLab = el('label', 'ld-field', L('وصف قصير (اختياري)', 'Short description (optional)'));
    titleLab.appendChild(title);
    const form = logForm({}, function (rpe, min) {
      const d = /^\d{4}-\d\d-\d\d$/.test(date.value) && date.value <= today ? date.value : today;
      writeEntry(view.email, 'm_' + Date.now(), { d: d, rpe: rpe, min: min, title: title.value.trim(), at: new Date().toISOString() });
      setTimeout(render, 1200);
    });
    add.append(dateLab, titleLab, form);
    box.appendChild(add);
  }

  if (entries.length) {
    const list = el('div', 'add-box');
    list.appendChild(el('h3', '', L('آخر الحصص المسجلة', 'Recent logged sessions')));
    entries.slice(0, 14).forEach(function (e) {
      const row = el('div', 'ld-row');
      row.appendChild(el('span', '', e.d + (e.title ? ' — ' + e.title : '') + ' · RPE ' + e.rpe + ' × ' + e.min + L(' د', ' min') + ' = ' + fmt(e.load)));
      if (own) {
        const del = el('button', 'link', L('حذف', 'Delete'));
        del.type = 'button';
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
      list.appendChild(row);
    });
    box.appendChild(list);
  }

  if (own) {
    const off = el('div', 'add-box');
    off.appendChild(el('h3', '', L('التسجيل بدون إنترنت', 'Logging without internet')));
    off.appendChild(el('p', 'hint-text', L(
      'يحفظ على هذا الجهاز نسخة من بياناتك (ومنها بيانات صحية) فيظل تسجيلك محفوظًا عند انقطاع الإنترنت، ويُرفع عند عودته. تُمسح النسخة عند تسجيل الخروج، وما لم يُرفع قبل الخروج يضيع. لا تفعّله على جهاز يستخدمه غيرك. فتح التطبيق من البداية ما زال يحتاج إنترنت.',
      'Keeps a copy of your data (including health data) on this device, so what you log without internet is kept and uploads later. The copy is erased when you sign out, and anything not yet uploaded is lost. Do not turn it on for a shared device. Opening the app from scratch still needs internet.')));
    const btn = el('button', 'secondary', offlineEnabled() ? L('إيقافه ومسح النسخة', 'Turn off and erase the copy') : L('تفعيله على جهازي', 'Turn on for my device'));
    btn.type = 'button';
    btn.addEventListener('click', function () {
      if (navigator.onLine === false) { alert(L('اتصل بالإنترنت أولًا.', 'Connect to the internet first.')); return; }
      setOffline(!offlineEnabled());
    });
    off.appendChild(btn);
    box.appendChild(off);
  }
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
