/*
 * حساب النبض والسعرات لكل تمرين وللحصة كلها. دوال بلا شاشة ولا Firebase، ليسهل اختبارها.
 * الملخص: { avgHr, maxHr, kcal, sec, n, ex: [{ key, name, avgHr, maxHr, kcal, sec, n }] }
 */
export function newStats() {
  return { sum: 0, n: 0, max: 0, kcal: 0, sec: 0, z: [0, 0, 0, 0, 0] };
}

/* نبضة واحدة: dt = الثواني منذ النبضة السابقة، kcalPerMin من معادلة السعرات */
export function addBeat(s, hr, dt, kcalPerMin, zone) {
  s.sum += hr;
  s.n += 1;
  s.max = Math.max(s.max, hr);
  s.sec += dt;
  if (zone) s.z[zone - 1] += dt;
  s.kcal += kcalPerMin * dt / 60;
}

export function summarise(s) {
  return { avgHr: s.n ? Math.round(s.sum / s.n) : 0, maxHr: s.max, kcal: Math.round(s.kcal * 10) / 10, sec: Math.round(s.sec), n: s.n, z: s.z.map(Math.round) };
}

/* جمع ملخصين: متوسط النبض موزون بعدد النبضات */
export function mergeSummary(a, b) {
  if (!a) return b;
  if (!b) return a;
  const an = a.n || (a.avgHr ? Math.max(1, a.sec || 1) : 0);
  const bn = b.n || (b.avgHr ? Math.max(1, b.sec || 1) : 0);
  const out = {
    avgHr: an + bn ? Math.round(((a.avgHr || 0) * an + (b.avgHr || 0) * bn) / (an + bn)) : 0,
    maxHr: Math.max(a.maxHr || 0, b.maxHr || 0),
    kcal: Math.round(((a.kcal || 0) + (b.kcal || 0)) * 10) / 10,
    sec: (a.sec || 0) + (b.sec || 0),
    n: an + bn
  };
  if (a.z || b.z) out.z = addZones(a.z, b.z);
  if (a.ex || b.ex) out.ex = mergeExercises(a.ex, b.ex);
  return out;
}

export function mergeExercises(a, b) {
  const list = (a || []).map(function (x) { return Object.assign({}, x); });
  (b || []).forEach(function (x) {
    const i = list.findIndex(function (y) { return y.key === x.key; });
    if (i < 0) list.push(Object.assign({}, x));
    else list[i] = Object.assign({ key: x.key, name: x.name }, mergeSummary(list[i], x));
  });
  return list.slice(0, 40);
}

/* مناطق النبض: نسبة من أقصى نبض تقديري (220 ناقص العمر) */
export function zoneOf(hr, max) {
  const p = hr / max;
  return p < 0.6 ? 1 : p < 0.7 ? 2 : p < 0.8 ? 3 : p < 0.9 ? 4 : 5;
}

export function zoneFrom(max) {
  return [0, 0.6, 0.7, 0.8, 0.9].map(function (p) { return Math.ceil(max * p); });
}

export function addZones(a, b) {
  return [0, 1, 2, 3, 4].map(function (i) { return ((a || [])[i] || 0) + ((b || [])[i] || 0); });
}

/* نقاط الحصة: المنطقة 2 نقطة، 3 نقطتان، 4 وأعلى ثلاث نقاط لكل دقيقة */
export function zonePoints(z) {
  return z ? Math.floor((z[1] + z[2] * 2 + (z[3] + z[4]) * 3) / 60) : 0;
}

/* هدف الراحة: نعتبر القلب جاهزًا حين يهبط تحت 65% من أقصى نبض (اقتراح يراجعه المدرب) */
export function restTarget(max) {
  return Math.round(max * 0.65);
}
