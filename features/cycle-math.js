/* حساب الدورة الشهرية — دوال بس من غير واجهة. التواريخ نص 'YYYY-MM-DD'. */

const MS = 86400000;
const toUtc = (d) => { const p = String(d).split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); };
const fromUtc = (t) => new Date(t).toISOString().slice(0, 10);

export const addDays = (d, n) => fromUtc(toUtc(d) + n * MS);
export const diffDays = (a, b) => Math.round((toUtc(a) - toUtc(b)) / MS);

const sorted = (data) => (data && data.periods ? data.periods.slice() : []).filter((p) => p && p.s).sort((a, b) => (a.s < b.s ? -1 : 1));
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const avg = (list) => Math.round(list.reduce((x, y) => x + y, 0) / list.length);

/* متوسط طول الدورة من آخر 6 دورات منطقية، وإلا الطول المكتوب */
export function cycleLength(data) {
  const p = sorted(data);
  const gaps = [];
  for (let i = 1; i < p.length; i++) {
    const g = diffDays(p[i].s, p[i - 1].s);
    if (g >= 21 && g <= 45) gaps.push(g);
  }
  if (gaps.length) return avg(gaps.slice(-6));
  return clamp(Number(data && data.length) || 28, 21, 45);
}

export function periodLength(data) {
  const lens = sorted(data).filter((p) => p.e).map((p) => diffDays(p.e, p.s) + 1).filter((n) => n >= 1 && n <= 10);
  return lens.length ? avg(lens.slice(-6)) : clamp(Number(data && data.plen) || 5, 2, 8);
}

/* آخر يوم في فترة: المكتوب، أو المعتاد من بدايتها (ومش بعد النهاردة) */
function endOf(p, plen, today) {
  if (p.e) return p.e;
  const usual = addDays(p.s, plen - 1);
  return today && usual > today && p.s <= today ? today : usual;
}

const ovulationDay = (len) => len - 13;

export function summary(data, today) {
  const past = sorted(data).filter((p) => p.s <= today);
  if (!past.length) return null;
  const last = past[past.length - 1];
  const length = cycleLength(data);
  const periodLen = periodLength(data);
  const day = diffDays(today, last.s) + 1;
  const next = addDays(last.s, length);
  const ov = ovulationDay(length);
  let phase = 'luteal';
  if (day > length) phase = 'late';
  else if (today <= (last.e || addDays(last.s, periodLen - 1))) phase = 'period';
  else if (day < ov - 1) phase = 'follicular';
  else if (day <= ov + 1) phase = 'ovulation';
  return { day, length, periodLen, last: last.s, open: !last.e && day <= 10, next, until: diffDays(next, today), phase };
}

/* علامة يوم في التقويم: period | next (متوقعة) | ovu (تبويض متوقع) | '' */
export function markOf(data, date, today) {
  const p = sorted(data);
  if (!p.length) return '';
  const plen = periodLength(data);
  for (let i = 0; i < p.length; i++) {
    if (date >= p[i].s && date <= endOf(p[i], plen, today)) return 'period';
  }
  const last = p[p.length - 1];
  const len = cycleLength(data);
  const gone = diffDays(date, last.s);
  if (gone <= 0) return '';
  const k = Math.floor(gone / len);
  const inCycle = gone - k * len;
  if (k >= 1 && k <= 6 && inCycle < plen && date > today) return 'next';
  if (k <= 6 && inCycle + 1 === ovulationDay(len) && date >= today) return 'ovu';
  return '';
}

export function startPeriod(data, date) {
  const p = sorted(data);
  /* لو في بداية قريبة جدًا (نفس الدورة) مابنضيفش تانية */
  if (p.some((x) => Math.abs(diffDays(date, x.s)) < 10)) return Object.assign({}, data, { periods: p });
  p.push({ s: date, e: '' });
  return Object.assign({}, data, { periods: sorted({ periods: p }) });
}

export function endPeriod(data, date) {
  const p = sorted(data).map((x) => Object.assign({}, x));
  for (let i = p.length - 1; i >= 0; i--) {
    const gone = diffDays(date, p[i].s);
    if (gone >= 0 && gone <= 14) { p[i].e = date; break; }
  }
  return Object.assign({}, data, { periods: p });
}

export function removeStart(data, date) {
  return Object.assign({}, data, { periods: sorted(data).filter((x) => x.s !== date) });
}

export function history(data) {
  const p = sorted(data);
  const plen = periodLength(data);
  const out = p.map((x, i) => ({ s: x.s, days: x.e ? diffDays(x.e, x.s) + 1 : plen, length: i + 1 < p.length ? diffDays(p[i + 1].s, x.s) : 0 }));
  return out.reverse();
}
