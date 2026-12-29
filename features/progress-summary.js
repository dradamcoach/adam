/*
 * ملخص «تقدّمي» فوق شاشة المتابعة.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من initProgressSummary().
 */
import { weekVolume as sessWeekVolume, exerciseVolume as sessExVolume, topWeight as sessTopWeight, appMuscleKey as sessAppMuscleKey } from '../adam-progress.js?v=2';
import { MUSCLES } from '../i18n/body-terms.js?v=2';
import { dateStamp, todayStamp } from './shapes.js?v=3';

let adamEmptyArt, libraryEntryById, sqL, getLang, getProgressTargetEmail, getClientEmail, getProgressSessions;

export function initProgressSummary(deps) {
  ({ adamEmptyArt, libraryEntryById, sqL, getLang, getProgressTargetEmail, getClientEmail, getProgressSessions } = deps);
}

/* ============================================================
   ملخص «تقدّمي» فوق شاشة المتابعة (من تصميم v6 · progress2)
   أسبوع / شهر / 3 شهور: عدد الجلسات، حجم الشغل، أحسن رفعة،
   رسم حجم الشغل، وتوزيع الحمل على العضلات. بيقرا progressSessions بس.
   ============================================================ */
let progressSpan = 7;

function pgSessionsIn(list, days) {
  const from = new Date();
  from.setDate(from.getDate() - (days - 1));
  const fromStamp = dateStamp(from);
  return (Array.isArray(list) ? list : []).filter(function (r) { return r && r.date >= fromStamp && r.date <= todayStamp; });
}

function pgExName(ex) {
  const entry = ex && ex.lib ? libraryEntryById(ex.lib) : null;
  if (entry && entry.name) {
    if (typeof entry.name === 'object') return entry.name[getLang()] || entry.name.ar || entry.name.en || ex.n || '';
    return entry.name;
  }
  return (ex && ex.n) || '';
}

function pgMuscleName(key) {
  const k = MUSCLES[key] ? key : sessAppMuscleKey(key);
  const m = MUSCLES[k];
  return m ? (getLang() === 'en' ? m.en : m.ar) : '';
}

export function pgFmtKg(n) {
  const v = Math.round(n);
  if (v >= 100000) return sqL(Math.round(v / 1000) + ' ألف كجم', Math.round(v / 1000) + 'k kg');
  return v.toLocaleString('en-US') + ' ' + sqL('كجم', 'kg');
}

export function renderProgressSummary() {
  const box = document.getElementById('progress-summary');
  if (!box) return;
  box.innerHTML = '';
  const head = document.createElement('div');
  head.className = 'pg-sum-head';
  const h = document.createElement('h3');
  h.textContent = (getClientEmail() && getProgressTargetEmail() === getClientEmail()) ? sqL('تقدّمي', 'My progress') : sqL('تقدّم العميل', 'Client progress');
  const chips = document.createElement('div');
  chips.className = 'pg-sum-chips';
  [[7, sqL('أسبوع', 'Week')], [28, sqL('شهر', 'Month')], [84, sqL('3 أشهر', '3 months')]].forEach(function (c) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pg-chip' + (progressSpan === c[0] ? ' on' : '');
    b.textContent = c[1];
    b.addEventListener('click', function () { progressSpan = c[0]; renderProgressSummary(); });
    chips.appendChild(b);
  });
  head.append(h, chips);
  box.appendChild(head);

  const rows = pgSessionsIn(getProgressSessions(), progressSpan);
  if (!rows.length) {
    const empty = document.createElement('p');
    empty.className = 'hint-text';
    empty.textContent = getProgressSessions().length
      ? sqL('لا توجد جلسات في هذه الفترة. اختر فترة أطول أو أنهِ تمرينًا جديدًا.', 'No sessions in this period. Pick a longer one or finish a new workout.')
      : sqL('أنهِ أول تمرين من التطبيق ليظهر تقدّمك هنا.', 'Finish your first workout in the app to see your progress here.');
    adamEmptyArt(empty, 'progress-cutout');
    box.appendChild(empty);
    return;
  }

  /* الأرقام الأساسية */
  let vol = 0, sets = 0, best = null;
  rows.forEach(function (r) {
    vol += Number(r.vol) || 0;
    sets += Number(r.sets) || 0;
    (Array.isArray(r.ex) ? r.ex : []).forEach(function (ex) {
      const w = sessTopWeight(ex.s || []);
      if (w > 0 && (!best || w > best.w)) best = { w: w, ex: ex };
    });
  });
  const stats = document.createElement('div');
  stats.className = 'pg-sum-stats';
  [[rows.length, sqL('جلسة', 'sessions')], [pgFmtKg(vol), sqL('حجم التمرين', 'total volume')], [sets, sqL('مجموعة', 'sets')]].forEach(function (x) {
    const d = document.createElement('div');
    const b = document.createElement('b'); b.textContent = String(x[0]);
    const sp = document.createElement('span'); sp.textContent = x[1];
    d.append(b, sp);
    stats.appendChild(d);
  });
  box.appendChild(stats);

  /* رسم حجم الشغل: يومي للأسبوع، أسبوعي للشهر و3 شهور */
  const daily = sessWeekVolume(getProgressSessions(), todayStamp, progressSpan);
  let bars = [];
  if (progressSpan === 7) {
    const dn = getLang() === 'en' ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'];
    bars = daily.map(function (d) { return { v: d.vol, l: dn[new Date(d.date + 'T12:00:00').getDay()] }; });
  } else {
    for (let i = 0; i < daily.length; i += 7) {
      const wk = daily.slice(i, i + 7).reduce(function (a, d) { return a + d.vol; }, 0);
      const d0 = new Date(daily[i].date + 'T12:00:00');
      bars.push({ v: wk, l: d0.getDate() + '/' + (d0.getMonth() + 1) });
    }
  }
  const max = bars.reduce(function (m, b) { return Math.max(m, b.v); }, 0) || 1;
  const chart = document.createElement('div');
  chart.className = 'pg-sum-chart';
  chart.setAttribute('role', 'img');
  chart.setAttribute('aria-label', sqL('حجم التمرين', 'Training volume'));
  bars.forEach(function (b) {
    const col = document.createElement('div');
    col.className = 'pg-bar' + (b.v ? '' : ' zero');
    const fill = document.createElement('i');
    fill.style.height = Math.max(b.v ? 6 : 2, Math.round(b.v / max * 100)) + '%';
    fill.title = pgFmtKg(b.v);
    const lab = document.createElement('span');
    lab.textContent = b.l;
    col.append(fill, lab);
    chart.appendChild(col);
  });
  const cap = document.createElement('p');
  cap.className = 'pg-sum-cap';
  cap.textContent = progressSpan === 7 ? sqL('حجم التمرين لكل يوم (كجم)', 'Volume per day (kg)') : sqL('حجم التمرين لكل أسبوع (كجم)، بتاريخ بداية الأسبوع', 'Volume per week (kg), by week start date');
  box.append(chart, cap);

  /* أحسن رفعة */
  if (best) {
    const top = document.createElement('div');
    top.className = 'pg-sum-best';
    const im = document.createElement('img');
    im.alt = ''; im.loading = 'lazy'; im.src = 'adam-icons/trophy.webp';
    im.onerror = function () { im.remove(); };
    const tx = document.createElement('div');
    const s1 = document.createElement('span'); s1.textContent = sqL('أثقل وزن رفعته', 'Heaviest lift');
    const s2 = document.createElement('b'); s2.textContent = pgFmtKg(best.w) + (pgExName(best.ex) ? ' · ' + pgExName(best.ex) : '');
    tx.append(s1, s2);
    top.append(im, tx);
    box.appendChild(top);
  }

  /* توزيع الحمل على العضلات (من العضلة الأساسية لكل تمرين) */
  const split = {};
  let splitTotal = 0;
  rows.forEach(function (r) {
    (Array.isArray(r.ex) ? r.ex : []).forEach(function (ex) {
      const entry = ex.lib ? libraryEntryById(ex.lib) : null;
      const pm = entry && (Array.isArray(entry.primaryMuscles) ? entry.primaryMuscles[0] : entry.primaryMuscles);
      const name = pm ? pgMuscleName(String(pm).split(',')[0].trim()) : '';
      if (!name) return;
      const v = sessExVolume(ex.s || []) || (ex.s || []).length;
      split[name] = (split[name] || 0) + v;
      splitTotal += v;
    });
  });
  const top5 = Object.keys(split).sort(function (a, b) { return split[b] - split[a]; }).slice(0, 5);
  if (top5.length && splitTotal) {
    const t2 = document.createElement('p');
    t2.className = 'pg-sum-sub';
    t2.textContent = sqL('أين ذهب مجهودك', 'Where your effort went');
    box.appendChild(t2);
    top5.forEach(function (name) {
      const pct = Math.round(split[name] / splitTotal * 100);
      const row = document.createElement('div');
      row.className = 'pg-mu';
      const lab = document.createElement('span'); lab.textContent = name;
      const track = document.createElement('div'); track.className = 'pg-mu-track';
      const fill = document.createElement('i'); fill.style.width = Math.max(4, pct) + '%';
      track.appendChild(fill);
      const val = document.createElement('b'); val.textContent = pct + '%';
      row.append(lab, track, val);
      box.appendChild(row);
    });
  }
}
