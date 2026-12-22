/* تشغيل: node --test labs/squat/counter.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createSquatCounter } from './counter.js';

/* هيكل جانبي صناعي: الساق 0.2 والفخذ 0.2، وزاوية الركبة معطاة */
function pose(knee, vis = 1, aspect = 1, lift = false, shoulders = 0.02) {
  const pts = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, visibility: vis }));
  pts[11] = { x: 0.5 - shoulders / 2 / aspect, y: 0.25, visibility: vis };
  pts[12] = { x: 0.5 + shoulders / 2 / aspect, y: 0.25, visibility: vis };
  const bend = (180 - knee) * Math.PI / 180;
  const A = { x: 0.5, y: 0.9 };
  const K = { x: 0.5 + 0.2 * Math.sin(bend / 2) / aspect, y: 0.9 - 0.2 * Math.cos(bend / 2) };
  const H = { x: 0.5, y: 0.9 - 0.4 * Math.cos(bend / 2) };
  if (lift) { /* ثني الركبة فقط: الورك ثابت والقدم ترتفع */
    const hip = { x: 0.5, y: 0.5 }, k = { x: 0.5, y: 0.7 };
    const an = { x: 0.5 + 0.2 * Math.sin(bend) / aspect, y: 0.7 + 0.2 * Math.cos(bend) };
    for (const [i, p] of [[23, hip], [25, k], [27, an], [24, hip], [26, k], [28, an]]) Object.assign(pts[i], p);
    return pts;
  }
  for (const [i, p] of [[23, H], [25, K], [27, A], [24, H], [26, K], [28, A]]) Object.assign(pts[i], p);
  return pts;
}

function run(counter, depths, { repSec = 2, fps = 30, vis = 1, aspect = 1, lift = false, noise = 0, shoulders } = {}) {
  let t = 0, out, seed = 1;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 2;
  const step = knee => { out = counter.update(pose(knee + noise * rnd(), vis, aspect, lift, shoulders), t, aspect); t += 1 / fps; };
  for (let i = 0; i < fps; i++) step(175);
  for (const d of depths) {
    const n = Math.round(repSec * fps);
    for (let i = 0; i <= n; i++) step(175 - (175 - d) * Math.sin(Math.PI * i / n));
    for (let i = 0; i < fps / 2; i++) step(175);
  }
  return out;
}

test('five full squats count as five', () => {
  const r = run(createSquatCounter(), [80, 85, 90, 75, 95]);
  assert.equal(r.reps, 5); assert.equal(r.shallow, 0);
});
test('a shallow squat is reported separately', () => {
  const r = run(createSquatCounter(), [85, 125, 85]);
  assert.equal(r.reps, 2); assert.equal(r.shallow, 1);
});
test('jitter while standing counts nothing', () => {
  const r = run(createSquatCounter(), [172, 165], { noise: 8 });
  assert.equal(r.reps + r.shallow, 0);
});
test('noisy signal does not double count', () => {
  assert.equal(run(createSquatCounter(), [80, 80, 80], { noise: 6 }).reps, 3);
});
test('a portrait frame gives the same count', () => {
  assert.equal(run(createSquatCounter(), [80, 80], { aspect: 9 / 16 }).reps, 2);
});
test('hidden legs count nothing', () => {
  const r = run(createSquatCounter(), [80], { vis: 0.2 });
  assert.equal(r.reps + r.shallow, 0); assert.equal(r.tracking, false);
});
test('bending one knee with a still hip is not a squat', () => {
  const r = run(createSquatCounter(), [70, 70], { lift: true });
  assert.equal(r.reps + r.shallow, 0);
});
test('a bounce faster than a real rep is ignored', () => {
  assert.equal(run(createSquatCounter(), [80], { repSec: 0.4 }).reps, 0);
});
test('reset clears the count', () => {
  const c = createSquatCounter(); run(c, [80]); c.reset();
  assert.equal(c.update(null, 100, 1).reps, 0);
});
test('a front view is refused instead of miscounted', () => {
  const r = run(createSquatCounter(), [80, 80], { shoulders: 0.2 });
  assert.equal(r.reps + r.shallow, 0); assert.equal(r.frontal, true);
});
