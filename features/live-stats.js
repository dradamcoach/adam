/*
 * حساب النبض والسعرات لكل تمرين وللحصة كلها. دوال بلا شاشة ولا Firebase، ليسهل اختبارها.
 * الملخص: { avgHr, maxHr, kcal, sec, n, ex: [{ key, name, avgHr, maxHr, kcal, sec, n }] }
 */
export function newStats() {
  return { sum: 0, n: 0, max: 0, kcal: 0, sec: 0 };
}

/* نبضة واحدة: dt = الثواني منذ النبضة السابقة، kcalPerMin من معادلة السعرات */
export function addBeat(s, hr, dt, kcalPerMin) {
  s.sum += hr;
  s.n += 1;
  s.max = Math.max(s.max, hr);
  s.sec += dt;
  s.kcal += kcalPerMin * dt / 60;
}

export function summarise(s) {
  return { avgHr: s.n ? Math.round(s.sum / s.n) : 0, maxHr: s.max, kcal: Math.round(s.kcal * 10) / 10, sec: Math.round(s.sec), n: s.n };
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
