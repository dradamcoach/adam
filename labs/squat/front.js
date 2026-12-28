/* سكوات من الأمام: يعدّ التكرارات من نزول الحوض، وينبّه إن مالت الركبة للداخل.
   المدخل: نقاط MediaPipe Pose ونسبة أبعاد الفيديو. عمق النزول يُقاس بدقة من الجانب (counter.js). */
export const FRONT = { down: 0.82, up: 0.93, cave: 0.25, minRepSec: 0.8, minVisibility: 0.5 };
const NEEDED = [11, 12, 23, 24, 25, 26, 27, 28];

export function createFrontSquat(options) {
  const o = Object.assign({}, FRONT, options);
  let reps = 0, caved = 0, base = 0, rep = null, side = '';
  const history = [];

  function update(landmarks, t, aspect) {
    const seen = landmarks && NEEDED.every((i) => (landmarks[i].visibility ?? 1) >= o.minVisibility);
    if (!seen) return state(false, false, null);
    const p = (i) => ({ x: landmarks[i].x * aspect, y: landmarks[i].y });
    const height = (p(27).y + p(28).y - p(23).y - p(24).y) / 2;
    const mid = (p(23).x + p(24).x) / 2, width = Math.abs(p(23).x - p(24).x) || 0.001;
    /* مقدار دخول كل ركبة عن خط الحوض ← الكاحل، منسوبًا لعرض الحوض */
    const inward = (h, k, a) => {
      const hip = p(h), knee = p(k), ankle = p(a);
      const at = hip.x + (ankle.x - hip.x) * Math.min(1, Math.max(0, (knee.y - hip.y) / ((ankle.y - hip.y) || 0.001)));
      return Math.sign(mid - at) * (knee.x - at) / width;
    };
    const left = inward(23, 25, 27), right = inward(24, 26, 28);
    let event = null, warn = false;
    if (!rep) base = height > base ? height : base * 0.995 + height * 0.005;
    const ratio = base > 0 ? height / base : 1;
    if (!rep && ratio < o.down) rep = { start: t, low: ratio, cave: 0, leg: '' };
    if (rep) {
      rep.low = Math.min(rep.low, ratio);
      const worst = Math.max(left, right);
      if (worst > rep.cave) { rep.cave = worst; rep.leg = left >= right ? 'left' : 'right'; }
      warn = worst > o.cave;
      if (warn) side = left >= right ? 'left' : 'right';
      if (ratio > o.up) {
        if (t - rep.start >= o.minRepSec) {
          const bad = rep.cave > o.cave;
          reps++; if (bad) caved++;
          event = { cave: bad, leg: bad ? rep.leg : '', low: Math.round(rep.low * 100) };
          history.push(event);
        }
        rep = null;
      }
    }
    return state(true, warn, event);
  }
  const state = (tracking, warn, event) => ({ tracking, reps, caved, warn, side, event, history: history.slice(), phase: rep ? 'down' : 'up' });
  return { update };
}
