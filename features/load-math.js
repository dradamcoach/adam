/*
 * حساب حِمل التدريب — دوال نقية من غير DOM ولا Firebase (تتختبر بـ node).
 *
 * الحمل = شدة الحصة (RPE من 0 إلى 10) × مدتها بالدقيقة — طريقة session-RPE
 * (Foster وآخرون 2001). الرتابة = متوسط الحمل اليومي ÷ انحرافه المعياري (Foster 1998).
 * مقارنة الأسبوع بالأسابيع السابقة «مؤشر متابعة» فقط: الأدلة على ACWR في توقع
 * الإصابة ضعيفة ومنتقدة (Impellizzeri وآخرون 2020)، فمفيش هنا أي حكم طبي.
 * الأسابيع السابقة مابتشملش الأسبوع الحالي (uncoupled) عشان ما يتقارنش بنفسه.
 */

export const SPIKE = 1.5, RISE = 1.3, DROP = 0.8, MONOTONY = 2;
export const MIN_BASE_WEEKS = 3;

export function stamp(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
export function addDays(s, n) {
  const d = new Date(s + 'T12:00:00');
  d.setDate(d.getDate() + n);
  return stamp(d);
}
function daysBetween(a, b) {
  return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 86400000);
}

export function sessionLoad(rpe, min) {
  const r = Number(rpe), m = Number(min);
  if (!(r >= 0 && r <= 10) || !(m > 0 && m <= 600)) return 0;
  return Math.round(r * m);
}

/* progress.loadLog خريطة {id: {d, rpe, min, title}} — بترجع قايمة مرتبة من الأحدث */
export function logList(loadLog) {
  return Object.keys(loadLog || {}).map(function (id) {
    const x = loadLog[id] || {};
    return { id: id, d: String(x.d || ''), rpe: Number(x.rpe), min: Number(x.min) || 0, title: String(x.title || ''), at: String(x.at || ''), load: sessionLoad(x.rpe, x.min) };
  }).filter(function (x) { return /^\d{4}-\d\d-\d\d$/.test(x.d) && x.min > 0; })
    .sort(function (a, b) { return (b.d + b.at).localeCompare(a.d + a.at); });
}

export function loadStats(entries, today) {
  const daily = {};
  let first = '';
  (entries || []).forEach(function (e) {
    if (e.d > today) return;
    daily[e.d] = (daily[e.d] || 0) + e.load;
    if (!first || e.d < first) first = e.d;
  });
  const windowDays = function (i) {
    const out = [];
    for (let k = 6; k >= 0; k--) out.push(addDays(today, -7 * i - k));
    return out;
  };
  const sum = function (days) { return days.reduce(function (n, d) { return n + (daily[d] || 0); }, 0); };
  const weeks = [];
  for (let i = 7; i >= 0; i--) { const w = windowDays(i); weeks.push({ from: w[0], to: w[6], load: sum(w) }); }

  const acute = weeks[7].load;
  const last = weeks[6].load;
  /* أسبوع سابق يدخل في المقارنة بس لو التسجيل كان بدأ قبل أوله */
  const base = [1, 2, 3, 4].filter(function (i) { return first && first <= windowDays(i)[0]; }).map(function (i) { return weeks[7 - i].load; });
  const baseline = base.length >= MIN_BASE_WEEKS ? base.reduce(function (a, b) { return a + b; }, 0) / base.length : null;
  const ratio = baseline ? acute / baseline : null;

  const days = windowDays(0).map(function (d) { return daily[d] || 0; });
  const active = days.filter(function (v) { return v > 0; }).length;
  const mean = acute / 7;
  const sd = Math.sqrt(days.reduce(function (n, v) { return n + (v - mean) * (v - mean); }, 0) / 7);
  const monotony = active >= 4 && sd > 0 ? mean / sd : null;

  let flag = 'building';
  if (!acute && !last && !baseline) flag = first ? 'quiet' : 'none';
  if (baseline === 0 && acute > 0) flag = 'return';
  else if (ratio !== null) flag = ratio >= SPIKE ? 'spike' : ratio >= RISE ? 'rise' : ratio < DROP ? 'drop' : 'steady';

  return {
    acute: acute, last: last, change: last ? Math.round((acute - last) / last * 100) : null,
    baseline: baseline === null ? null : Math.round(baseline), ratio: ratio,
    monotony: monotony, high_monotony: monotony !== null && monotony > MONOTONY,
    activeDays: active, weeks: weeks, flag: flag
  };
}

function plannedDay(day) {
  if (!day || day.rest) return false;
  const has = function (s) { return !!s && Object.keys(s).some(function (k) { return Array.isArray(s[k]) && s[k].length; }); };
  return has(day.sections) || (Array.isArray(day.exercises) && day.exercises.length > 0) ||
    (Array.isArray(day.extraSessions) && day.extraSessions.some(function (x) { return has(x && x.sections); }));
}

/*
 * أسباب «يحتاج متابعة». كل سبب مبني على «مفيش تسجيل في التطبيق»، مش على إن
 * العميل ما عملش الحاجة فعلًا. مين ما استخدمش الميزة أبدًا مابيتحسبش عليه.
 */
export function followUp(input) {
  const d = input || {};
  const today = d.today;
  const out = [];
  const trained = {};
  (d.history || []).forEach(function (x) { trained[x] = 1; });
  const entries = logList(d.loadLog);
  entries.forEach(function (e) { trained[e.d] = 1; });

  const from = [d.planFrom, d.createdAt].map(function (x) { return String(x || '').slice(0, 10); }).sort().pop();
  let planned = 0, missed = 0;
  for (let i = 1; i <= 7; i++) {
    const day = addDays(today, -i);
    if (from && day <= from) continue;
    const idx = (new Date(day + 'T12:00:00').getDay() + 1) % 7; /* السبت = 0 */
    if (!plannedDay((d.week || [])[idx])) continue;
    planned++;
    if (!trained[day]) missed++;
  }
  if (missed >= 2) out.push({ kind: 'missed', n: missed, of: planned });

  const lastOf = function (list) { return list.filter(function (x) { return x && x <= today; }).sort().pop() || ''; };
  const food = d.foodDays || {};
  const lastFood = lastOf(Object.keys(food).filter(function (k) {
    const e = food[k];
    return e && ((e.eaten && e.eaten.length) || (e.extra && e.extra.length));
  }));
  if (lastFood && daysBetween(lastFood, today) >= 3) out.push({ kind: 'food', n: daysBetween(lastFood, today) });

  const lastReport = lastOf((d.checkinDates || []).slice());
  if (lastReport && daysBetween(lastReport, today) >= 8) out.push({ kind: 'checkin', n: daysBetween(lastReport, today) });

  const st = loadStats(entries, today);
  if (st.flag === 'spike' || st.flag === 'rise' || st.flag === 'return') out.push({ kind: st.flag, ratio: st.ratio });
  if (st.high_monotony) out.push({ kind: 'monotony', m: st.monotony });
  return out;
}
