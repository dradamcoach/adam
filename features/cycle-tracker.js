/* متابعة الدورة الشهرية يومًا بيوم. البيانات محفوظة على الجهاز فقط (localStorage)، لا تُرسل لأحد. */
import { addDays, diffDays, summary, markOf, startPeriod, endPeriod, removeStart, history } from './cycle-math.js?v=1';
import { CYCLE_PHASES, CYCLE_RED_FLAGS } from '../health-conditions.js?v=4';

const KEY = 'adam.cycle.v1.';
const info = () => { try { return (window.__adamPreg && window.__adamPreg()) || {}; } catch (e) { return {}; } };
const healthCycle = () => { try { return (window.__adamCycle && window.__adamCycle()) || null; } catch (e) { return null; } };

export const today = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };

export function load() {
  let data = null;
  try { data = JSON.parse(localStorage.getItem(KEY + (info().key || '')) || 'null'); } catch (e) { /* تجاهل */ }
  if (data && data.periods) return data;
  /* أول مرة: نبدأ من تاريخ آخر دورة المكتوب في البيانات الصحية */
  const h = healthCycle();
  data = { periods: [], logs: {}, length: (h && Number(h.length)) || 28 };
  if (h && h.lastPeriod && /^\d{4}-\d\d-\d\d$/.test(h.lastPeriod)) data.periods.push({ s: h.lastPeriod, e: '' });
  return data;
}

function save(data) {
  try { localStorage.setItem(KEY + (info().key || ''), JSON.stringify(data)); return true; } catch (e) { return false; }
}

const PHASE_NAME = {
  period: ['أيام الدورة', 'Period'], follicular: ['ما بعد الدورة', 'Follicular'], ovulation: ['فترة التبويض', 'Ovulation'],
  luteal: ['ما قبل الدورة', 'Before your period'], late: ['الدورة متأخرة', 'Period is late']
};
const FLOW = [['', 'لا يوجد', 'None'], ['1', 'خفيف', 'Light'], ['2', 'متوسط', 'Medium'], ['3', 'غزير', 'Heavy']];
const PAIN = [['0', 'لا يوجد', 'None'], ['1', 'خفيف', 'Mild'], ['2', 'متوسط', 'Moderate'], ['3', 'شديد', 'Severe']];
const MOOD = [['good', 'جيد', 'Good'], ['calm', 'هادئة', 'Calm'], ['low', 'حزين', 'Low'], ['angry', 'متوترة', 'Irritable'], ['anx', 'قلقة', 'Anxious']];
const SYM = [['cramps', 'مغص', 'Cramps'], ['head', 'صداع', 'Headache'], ['back', 'ألم الظهر', 'Back pain'], ['bloat', 'انتفاخ', 'Bloating'],
  ['tired', 'إرهاق', 'Fatigue'], ['breast', 'ألم الثدي', 'Breast tenderness'], ['acne', 'حبوب', 'Acne'], ['crave', 'شهية زائدة', 'Cravings'],
  ['sleep', 'أرق', 'Trouble sleeping'], ['nausea', 'غثيان', 'Nausea']];

export function dateLabel(d, en, withYear) {
  const o = { day: 'numeric', month: 'long' };
  if (withYear) o.year = 'numeric';
  return new Date(d + 'T12:00:00').toLocaleDateString(en ? 'en-GB' : 'ar-EG-u-nu-latn', o);
}

/* جملة قصيرة للرئيسية: اليوم والموعد القادم */
export function cycleLine(en) {
  const s = summary(load(), today());
  if (!s) return en ? 'Log your period day by day' : 'سجّلي دورتك يومًا بيوم';
  if (s.phase === 'late') return en ? 'Expected ' + (-s.until) + ' days ago' : 'كان موعدها منذ ' + (-s.until) + ' أيام';
  if (s.phase === 'period') return en ? 'Period, day ' + s.day : 'أيام الدورة، اليوم ' + s.day;
  return en ? 'Next period in ' + s.until + ' days' : 'الدورة القادمة بعد ' + s.until + ' يومًا';
}

export function viewCycle(body, ctx) {
  const { L, esc, sub, draw } = ctx;
  const en = L('ع', 'e') === 'e';
  const data = load();
  const now = today();
  const s = summary(data, now);
  const day = sub.cday || now;
  const log = (data.logs && data.logs[day]) || {};
  const name = (k) => L(PHASE_NAME[k][0], PHASE_NAME[k][1]);
  const chipRow = (list, attr, on) => '<div class="cyc-chips">' + list.map((i) => '<button type="button" data-' + attr + '="' + i[0] + '" class="' + (on(i[0]) ? 'on' : '') + '" aria-pressed="' + on(i[0]) + '">' + esc(L(i[1], i[2])) + '</button>').join('') + '</div>';

  let h = '<div class="cyc">';
  /* بطاقة اليوم */
  if (s) {
    const phase = CYCLE_PHASES[s.phase === 'late' ? 'luteal' : s.phase];
    h += '<section class="cyc-card cyc-now"><div class="cyc-ring cyc-' + s.phase + '"><small>' + esc(L('اليوم', 'Day')) + '</small><b>' + s.day + '</b></div><div><b class="cyc-phase">' + esc(name(s.phase)) + '</b>' +
      '<p>' + esc(s.phase === 'late' ? L('كان موعدها المتوقع ' + dateLabel(s.next, en), 'It was expected on ' + dateLabel(s.next, en)) : L('الدورة القادمة المتوقعة ' + dateLabel(s.next, en), 'Next period expected ' + dateLabel(s.next, en))) + '</p>' +
      '<p class="cyc-muted">' + esc(L('متوسط الدورة ' + s.length + ' يومًا، ومدتها ' + s.periodLen + ' أيام', 'Cycle ' + s.length + ' days, period ' + s.periodLen + ' days')) + '</p></div></section>';
    if (s.phase !== 'late' && phase) {
      const tips = phase.train[en ? 'en' : 'ar'] || phase.train.ar;
      h += '<section class="cyc-card"><h3>' + esc(L('تمرينك في هذه الفترة', 'Your training now')) + '</h3><p>' + esc(phase.note[en ? 'en' : 'ar']) + '</p><ul>' + tips.map((t) => '<li>' + esc(t) + '</li>').join('') + '</ul></section>';
    }
  } else {
    h += '<section class="cyc-card"><h3>' + esc(L('متابعة الدورة', 'Cycle tracking')) + '</h3><p>' + esc(L('اختاري أول يوم لآخر دورة من التقويم، ثم اضغطي «بدأت الدورة».', 'Pick the first day of your last period on the calendar, then tap “Period started”.')) + '</p></section>';
  }

  /* التقويم */
  const month = sub.cmonth || day.slice(0, 7);
  const first = month + '-01';
  const startCol = (new Date(first + 'T12:00:00').getDay() + 1) % 7; /* الأسبوع يبدأ السبت */
  const days = new Date(+month.slice(0, 4), +month.slice(5, 7), 0).getDate();
  const heads = en ? ['Sa', 'Su', 'Mo', 'Tu', 'We', 'Th', 'Fr'] : ['سبت', 'أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة'];
  h += '<section class="cyc-card"><div class="cyc-mh"><button type="button" data-cm="-1" aria-label="' + esc(L('الشهر السابق', 'Previous month')) + '">' + (en ? '‹' : '›') + '</button><b>' +
    esc(new Date(first + 'T12:00:00').toLocaleDateString(en ? 'en-GB' : 'ar-EG-u-nu-latn', { month: 'long', year: 'numeric' })) +
    '</b><button type="button" data-cm="1" aria-label="' + esc(L('الشهر التالي', 'Next month')) + '">' + (en ? '›' : '‹') + '</button></div><div class="cyc-grid">' +
    heads.map((x) => '<small>' + x + '</small>').join('') + '<i></i>'.repeat(startCol);
  for (let n = 1; n <= days; n++) {
    const d = month + '-' + String(n).padStart(2, '0');
    const m = markOf(data, d, now);
    const has = data.logs && data.logs[d];
    h += '<button type="button" data-cd="' + d + '" class="cyc-d ' + (m ? 'm-' + m : '') + (d === now ? ' today' : '') + (d === day ? ' sel' : '') + (has ? ' has' : '') + '" aria-label="' + esc(dateLabel(d, en)) + '">' + n + '</button>';
  }
  h += '</div><div class="cyc-legend"><span class="m-period">' + esc(L('الدورة', 'Period')) + '</span><span class="m-next">' + esc(L('المتوقعة', 'Expected')) + '</span><span class="m-ovu">' + esc(L('التبويض المتوقع', 'Est. ovulation')) + '</span></div></section>';

  /* تسجيل اليوم المختار */
  const starts = data.periods.some((p) => p.s === day);
  h += '<section class="cyc-card"><h3>' + esc(day === now ? L('سجّلي اليوم', 'Log today') : L('سجّلي يوم ' + dateLabel(day, en), 'Log ' + dateLabel(day, en))) + '</h3>';
  if (day <= now) {
    h += '<div class="cyc-btns">' + (starts
      ? '<button type="button" class="cyc-2" id="cyc-undo">' + esc(L('إلغاء بداية هذا اليوم', 'Undo start on this day')) + '</button>'
      : '<button type="button" class="cyc-1" id="cyc-start">' + esc(L('بدأت الدورة', 'Period started')) + '</button>') +
      (data.periods.length ? '<button type="button" class="cyc-2" id="cyc-end">' + esc(L('انتهت الدورة', 'Period ended')) + '</button>' : '') + '</div>' +
      '<label>' + esc(L('النزيف', 'Flow')) + '</label>' + chipRow(FLOW, 'flow', (v) => (log.flow || '') === v) +
      '<label>' + esc(L('الألم', 'Pain')) + '</label>' + chipRow(PAIN, 'pain', (v) => String(log.pain || 0) === v) +
      '<label>' + esc(L('المزاج', 'Mood')) + '</label>' + chipRow(MOOD, 'mood', (v) => log.mood === v) +
      '<label>' + esc(L('الأعراض', 'Symptoms')) + '</label>' + chipRow(SYM, 'sym', (v) => (log.sym || []).indexOf(v) !== -1) +
      '<label for="cyc-note">' + esc(L('ملاحظة', 'Note')) + '</label><textarea id="cyc-note" rows="2" maxlength="300">' + esc(log.note || '') + '</textarea>';
  } else h += '<p class="cyc-muted">' + esc(L('لا يمكن التسجيل ليوم لم يأتِ بعد.', 'You can’t log a day that hasn’t come yet.')) + '</p>';
  h += '</section>';

  /* السجل */
  const hist = history(data).slice(0, 6);
  if (hist.length) {
    h += '<section class="cyc-card"><h3>' + esc(L('دوراتك السابقة', 'Your cycles')) + '</h3><ul class="cyc-hist">' + hist.map((c) => '<li><b>' + esc(dateLabel(c.s, en, true)) + '</b><span>' +
      esc(L('المدة ' + c.days + ' أيام', c.days + ' days') + (c.length ? ' · ' + L('الدورة ' + c.length + ' يومًا', c.length + '-day cycle') : '')) + '</span></li>').join('') + '</ul></section>';
  }
  h += '<section class="cyc-card"><h3>' + esc(L('راجعي الطبيب إذا', 'See a doctor if')) + '</h3><ul>' + CYCLE_RED_FLAGS[en ? 'en' : 'ar'].map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul></section>' +
    '<p class="cyc-muted cyc-foot">' + esc(L('المواعيد تقديرية ولا تصلح وسيلة لمنع الحمل. ما تسجلينه هنا محفوظ على هذا الجهاز فقط.', 'Dates are estimates and not a form of contraception. What you log here stays on this device only.')) + '</p></div>';
  body.innerHTML = h;

  const again = () => { const top = body.scrollTop; draw(); body.scrollTop = top; };
  const put = (patch) => {
    const d = load();
    d.logs = d.logs || {};
    const cur = Object.assign({}, d.logs[day] || {}, patch);
    d.logs[day] = cur;
    if (!save(d)) return;
    again();
  };
  const on = (sel, fn) => body.querySelectorAll(sel).forEach((b) => b.addEventListener('click', () => fn(b)));
  on('[data-cm]', (b) => { const x = new Date(+month.slice(0, 4), +month.slice(5, 7) - 1 + +b.dataset.cm, 15); sub.cmonth = x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0'); again(); });
  on('[data-cd]', (b) => { sub.cday = b.dataset.cd; sub.cmonth = b.dataset.cd.slice(0, 7); again(); });
  on('#cyc-start', () => { save(startPeriod(load(), day)); again(); });
  on('#cyc-end', () => { save(endPeriod(load(), day)); again(); });
  on('#cyc-undo', () => { save(removeStart(load(), day)); again(); });
  on('[data-flow]', (b) => put({ flow: b.dataset.flow }));
  on('[data-pain]', (b) => put({ pain: Number(b.dataset.pain) }));
  on('[data-mood]', (b) => put({ mood: log.mood === b.dataset.mood ? '' : b.dataset.mood }));
  on('[data-sym]', (b) => { const list = (log.sym || []).slice(); const i = list.indexOf(b.dataset.sym); if (i === -1) list.push(b.dataset.sym); else list.splice(i, 1); put({ sym: list }); });
  const note = body.querySelector('#cyc-note');
  if (note) note.addEventListener('change', () => { const d = load(); d.logs = d.logs || {}; d.logs[day] = Object.assign({}, d.logs[day] || {}, { note: note.value.slice(0, 300) }); save(d); });
}
