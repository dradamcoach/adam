// اختبار عدّاد السكوات من الأمام: node labs/squat/front.test.mjs
import assert from 'node:assert/strict';
import { createFrontSquat } from './front.js';

/* وضع أمامي: الحوض ينزل بنسبة drop، والركبتان تتحركان للداخل بنسبة cave من عرض الحوض */
function pose(drop, cave) {
  const p = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, visibility: 1 }));
  const hipY = 0.5 + 0.4 * drop, kneeY = hipY + (0.9 - hipY) / 2, w = 0.12;
  p[11] = { x: 0.40, y: hipY - 0.25, visibility: 1 }; p[12] = { x: 0.60, y: hipY - 0.25, visibility: 1 };
  p[23] = { x: 0.5 - w / 2, y: hipY, visibility: 1 }; p[24] = { x: 0.5 + w / 2, y: hipY, visibility: 1 };
  p[25] = { x: 0.5 - w / 2 + cave * w, y: kneeY, visibility: 1 }; p[26] = { x: 0.5 + w / 2 - cave * w, y: kneeY, visibility: 1 };
  p[27] = { x: 0.5 - w / 2, y: 0.9, visibility: 1 }; p[28] = { x: 0.5 + w / 2, y: 0.9, visibility: 1 };
  return p;
}
function run(c, reps, cave) {
  let t = c.t || 0, last;
  const step = (d, cv) => { t += 0.1; last = c.update(pose(d, cv), t, 1); };
  for (let i = 0; i < 10; i++) step(0, 0);
  for (let r = 0; r < reps; r++) {
    for (let i = 1; i <= 8; i++) step(0.6 * i / 8, cave * i / 8);
    for (let i = 7; i >= 0; i--) step(0.6 * i / 8, cave * i / 8);
    for (let i = 0; i < 4; i++) step(0, 0);
  }
  c.t = t; return last;
}

let c = createFrontSquat();
let s = run(c, 3, 0);
assert.equal(s.reps, 3); assert.equal(s.caved, 0);
s = run(c, 2, 0.45);
assert.equal(s.reps, 5); assert.equal(s.caved, 2); assert.equal(s.history.at(-1).cave, true);
// الجسم خارج الإطار
assert.equal(createFrontSquat().update(null, 0, 1).tracking, false);
const hidden = pose(0, 0); hidden[27].visibility = 0.1;
assert.equal(createFrontSquat().update(hidden, 0, 1).tracking, false);
console.log('front squat: ok');
