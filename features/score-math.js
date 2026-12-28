/*
 * حساب نقاط الفريق (بدون DOM ولا Firebase، عشان يتاختبر لوحده).
 * الدرجة من 100 = الحضور + الالتزام بالخطة + التحسّن في الاختبارات (بالنسبة لمستوى اللاعب نفسه)
 * + نقاط المدرب (بحد أقصى ±20 في الفترة).
 * لا يدخل فيها الوزن ولا أي بيانات صحية ولا استبيان الجاهزية ولا حالة التوفّر.
 */
export const SCORE_DEFAULT = { att: 40, plan: 30, imp: 30 };
const GAIN_FULL = 0.05;   /* تحسّن 5% فأكثر = الدرجة الكاملة للتحسّن */
const IMP_DAYS = 28;
const AWARD_CAP = 20;
const EXCUSED = ['permission', 'sick', 'injury', 'leave', 'travel'];
const HEALTH = /وزن\s*الجسم|^\s*(ال)?وزن\s*$|دهون|محيط|كتلة|نبض|ضغط|سكر|body\s*(weight|mass|fat)|^\s*weight\s*$|\bfat\b|\bbmi\b|in\s?body|heart|pressure|glucose|girth|waist/i;

export function addDays(stamp, n) {
  const d = new Date(stamp + 'T12:00:00');
  d.setDate(d.getDate() + n);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
/* الأسبوع يبدأ السبت */
export function weekStart(stamp) {
  return addDays(stamp, -((new Date(stamp + 'T12:00:00').getDay() + 1) % 7));
}
export function periodRange(key, today, seasonStart) {
  const ws = weekStart(today);
  if (key === 'last') return { from: addDays(ws, -7), to: addDays(ws, -1) };
  if (key === '28') return { from: addDays(today, -27), to: today };
  if (key === 'season') return { from: seasonStart || '0000-01-01', to: today };
  return { from: ws, to: today };
}
export function scoreSettings(sq) {
  const s = (sq && sq.score) || {};
  const w = s.w || {};
  const num = function (k) { const v = Number(w[k]); return isFinite(v) && v >= 0 && w[k] !== undefined ? v : SCORE_DEFAULT[k]; };
  return {
    w: { att: num('att'), plan: num('plan'), imp: num('imp') },
    selfLog: s.selfLog !== false,
    excluded: Array.isArray(s.excluded) ? s.excluded : [],
    awards: Array.isArray(s.awards) ? s.awards : []
  };
}
export function isHealthTest(tt) {
  const names = [];
  [tt.name, tt.unit].forEach(function (n) {
    if (n && typeof n === 'object') names.push(n.ar || '', n.en || ''); else names.push(String(n || ''));
  });
  return names.some(function (n) { return HEALTH.test(n); });
}
export function countedTests(sq) {
  const ex = scoreSettings(sq).excluded;
  return (Array.isArray(sq.tests) ? sq.tests : []).filter(function (tt) { return ex.indexOf(tt.id) === -1 && !isHealthTest(tt); });
}

function status(l, selfLog) {
  if (!l) return 'none';
  if (l.attendance === 'absent' || l.attendance === 'late' || l.attendance === 'present') return l.attendance;
  if (selfLog && ((Number(l.doneCount) || 0) > 0 || l.startedAt)) return 'present';
  return 'none';
}

/* أيام التمرين في الفترة: أي يوم اتمرّن فيه حد من الفريق (الجلسة الملغاة ماتتحسبش على حد) */
function sessionDates(ctx, from, to) {
  const set = {};
  ctx.logs.forEach(function (l) {
    if (l.date >= from && l.date <= to && !l.testOnly && status(l, true) !== 'none') set[l.date] = true;
  });
  return Object.keys(set).sort();
}

function testSeries(ctx, testId, email) {
  return ctx.logs.filter(function (l) { return l.email === email && l.tests && l.tests[testId] !== '' && l.tests[testId] !== null && l.tests[testId] !== undefined && isFinite(Number(l.tests[testId])); })
    .map(function (l) { return { date: l.date, v: Number(l.tests[testId]) }; })
    .sort(function (a, b) { return a.date.localeCompare(b.date); });
}

/* تحسّن اللاعب عن نفسه في الفترة (آخر 28 يومًا على الأقل) */
function improvement(ctx, email, from, to) {
  const start = from < addDays(to, -(IMP_DAYS - 1)) ? from : addDays(to, -(IMP_DAYS - 1));
  const gains = [];
  let pb = false;
  countedTests(ctx.sq).forEach(function (tt) {
    const all = testSeries(ctx, tt.id, email).filter(function (x) { return x.date <= to; });
    const inside = all.filter(function (x) { return x.date >= start; });
    if (!inside.length) return;
    const before = all.filter(function (x) { return x.date < start; });
    if (!before.length && inside.length < 2) return;
    const low = tt.better === 'low';
    const best = function (list) { return list.reduce(function (b, x) { return (low ? x.v < b : x.v > b) ? x.v : b; }, list[0].v); };
    const base = before.length ? best(before) : inside[0].v;
    const last = inside[inside.length - 1];
    if (!base) return;
    const g = (low ? base - last.v : last.v - base) / Math.abs(base);
    gains.push(g);
    const prior = all.slice(0, -1);
    if (prior.length && last.date >= from && (low ? last.v < best(prior) : last.v > best(prior))) pb = true;
  });
  if (!gains.length) return { score: null, gain: null, pb: pb };
  const score = gains.reduce(function (s, g) { return s + Math.max(0, Math.min(1, g / GAIN_FULL)); }, 0) / gains.length;
  return { score: score, gain: gains.reduce(function (s, g) { return s + g; }, 0) / gains.length, pb: pb };
}

function attendancePart(ctx, email, dates, set) {
  const byDate = {};
  ctx.logs.forEach(function (l) { if (l.email === email) byDate[l.date] = l; });
  let n = 0, att = 0, pn = 0, plan = 0;
  dates.forEach(function (d) {
    const l = byDate[d];
    const st = status(l, set.selfLog);
    if (st === 'absent' && (l.excused === true || EXCUSED.indexOf(l.absenceReason) !== -1)) return;
    /* جلسة النهارده لسه ماخلصتش: ماتتحسبش غياب */
    if (d === ctx.today && st === 'none') return;
    n++;
    if (st === 'present') att += 1; else if (st === 'late') att += 0.5;
    const total = Number(l && l.total) || 0;
    if (st === 'none' || st === 'absent') pn++;
    else if (total > 0 && !(l.coachOnly && !(Number(l.doneCount) > 0))) { pn++; plan += Math.min(1, (Number(l.doneCount) || 0) / total); }
  });
  return { n: n, att: n ? att / n : null, plan: pn ? plan / pn : null };
}

export function awardsIn(sq, email, from, to) {
  return scoreSettings(sq).awards.filter(function (a) { return a.email === email && a.date >= from && a.date <= to; });
}

/* ctx = { sq, logs, today } */
export function scoreBoard(ctx, from, to) {
  const set = scoreSettings(ctx.sq);
  const dates = sessionDates(ctx, from, to);
  const rows = (ctx.sq.members || []).map(function (email) {
    const a = attendancePart(ctx, email, dates, set);
    const imp = improvement(ctx, email, from, to);
    return { email: email, sessions: a.n, att: a.att, plan: a.plan, imp: imp.score, gain: imp.gain, pb: imp.pb };
  });
  /* لو مفيش حد في الفريق له نتيجتين يتقارنوا، وزن التحسّن مايتحسبش على حد */
  const anyImp = rows.some(function (r) { return r.imp !== null; });
  rows.forEach(function (r) {
    let sum = 0, w = 0;
    if (r.att !== null) { sum += set.w.att * r.att; w += set.w.att; sum += set.w.plan * (r.plan || 0); w += set.w.plan; }
    if (anyImp) { sum += set.w.imp * (r.imp || 0); w += set.w.imp; }
    const raw = awardsIn(ctx.sq, r.email, from, to).reduce(function (s, x) { return s + (Number(x.points) || 0); }, 0);
    r.bonus = Math.max(-AWARD_CAP, Math.min(AWARD_CAP, raw));
    const counted = r.att !== null || r.imp !== null || raw !== 0;
    r.score = counted ? Math.max(0, Math.round((w ? sum / w * 100 : 0) + r.bonus)) : null;
  });
  rows.sort(function (a, b) { return (b.score === null ? -1 : b.score) - (a.score === null ? -1 : a.score); });
  rows.forEach(function (r, i) { r.rank = r.score === null ? null : (i && rows[i - 1].score === r.score ? rows[i - 1].rank : i + 1); });
  return rows;
}

export function badgesFor(ctx, row, rows) {
  const out = [];
  if (row.att === 1 && row.sessions >= 2) out.push('full');
  if (row.plan !== null && row.plan >= 0.9 && row.sessions >= 2) out.push('plan');
  if (row.pb) out.push('pb');
  const bestGain = Math.max.apply(null, rows.map(function (r) { return r.gain === null ? 0 : r.gain; }).concat([0]));
  if (bestGain > 0 && row.gain === bestGain) out.push('rise');
  const ws = weekStart(ctx.today);
  let streak = true;
  for (let w = 1; w <= 3 && streak; w++) {
    const from = addDays(ws, -7 * w);
    const a = attendancePart(ctx, row.email, sessionDates(ctx, from, addDays(from, 6)), scoreSettings(ctx.sq));
    if (!(a.att >= 0.8 && a.n >= 2)) streak = false;
  }
  if (streak) out.push('streak');
  if (row.bonus > 0) out.push('coach');
  return out;
}

/* تحدي بين مجموعتين أو أكثر: متوسط اللاعب في المجموعة */
export function challengeBoard(ctx, ch) {
  const to = ch.to < ctx.today ? ch.to : ctx.today;
  const rows = ch.from > ctx.today ? [] : scoreBoard(ctx, ch.from, to);
  const by = {};
  rows.forEach(function (r) { by[r.email] = r; });
  const metric = function (r) {
    if (ch.metric === 'attendance') return r.att === null ? null : r.att * 100;
    if (ch.metric === 'plan') return r.plan === null ? null : r.plan * 100;
    if (ch.metric === 'improvement') return r.imp === null ? null : r.imp * 100;
    return r.score;
  };
  return (ctx.sq.groups || []).filter(function (g) { return (ch.groups || []).indexOf(g.id) !== -1; }).map(function (g) {
    const vals = (g.members || []).map(function (e) { return by[e] ? metric(by[e]) : null; }).filter(function (v) { return v !== null; });
    return { group: g, value: vals.length ? Math.round(vals.reduce(function (s, v) { return s + v; }, 0) / vals.length) : 0, n: (g.members || []).length };
  }).sort(function (a, b) { return b.value - a.value; });
}
