/* عدّاد تكرارات السكوات — منطق صافي بدون واجهة، عشان يتختبر لوحده.
   المدخل: نقاط MediaPipe Pose (33 نقطة، إحداثيات من 0 إلى 1) ونسبة أبعاد الفيديو.
   التصوير المطلوب من الجانب: من الأمام لا تظهر زاوية الركبة الحقيقية. */

export const DEFAULTS = {
  standAngle: 160,     // زاوية الركبة التي نعدّها وقوفًا
  startAngle: 140,     // أقل منها: بدأ النزول
  depthAngle: 100,     // تكرار صحيح فقط إذا وصلت الركبة إلى هذه الزاوية أو أقل
  minHipDrop: 0.08,    // الورك لازم ينزل في الصورة بهذه النسبة من طول الرجل (يمنع عدّ ثني الركبة وحده)
                       // الكاميرا لازم تكون ثابتة
  minRepSec: 0.8,
  minVisibility: 0.6,
  lostResetSec: 1.0,
  smoothSec: 0.1,
  maxShoulderRatio: 0.45 // عرض الكتفين ÷ طول الجذع في الصورة؛ أكبر من ذلك يعني أنه ليس من الجانب
};

const SIDES = { left: [23, 25, 27], right: [24, 26, 28] };

export function angleDeg(a, b, c) {
  const d = Math.abs(Math.atan2(a.y - b.y, a.x - b.x) - Math.atan2(c.y - b.y, c.x - b.x)) * 180 / Math.PI;
  return d > 180 ? 360 - d : d;
}

export function createSquatCounter(options) {
  const o = Object.assign({}, DEFAULTS, options);
  let reps, shallow, history, side, angle, width, lastT, standH, standHipY, rep, ready;

  function reset() {
    reps = 0; shallow = 0; history = [];
    lose();
  }
  function lose() { side = null; angle = null; width = null; lastT = null; standH = null; standHipY = null; rep = null; ready = false; }

  const visibility = (pts, s) => Math.min(...SIDES[s].map(i => pts[i].visibility ?? 1));

  function update(landmarks, t, aspect) {
    let event = null;
    let pick = null;
    if (landmarks) {
      /* نثبت على نفس الجانب أثناء التكرار */
      if (rep && visibility(landmarks, side) >= o.minVisibility) pick = side;
      else {
        const best = visibility(landmarks, 'left') >= visibility(landmarks, 'right') ? 'left' : 'right';
        if (visibility(landmarks, best) >= o.minVisibility) pick = best;
      }
    }
    if (!pick) {
      if (lastT != null && t - lastT > o.lostResetSec) lose();
      return state(false, null, false);
    }
    if (lastT != null && (t - lastT > o.lostResetSec || t < lastT)) lose();

    const [hip, knee, ankle] = SIDES[pick].map(i => ({ x: landmarks[i].x * aspect, y: landmarks[i].y }));
    const raw = angleDeg(hip, knee, ankle);
    const dt = lastT == null ? 0 : t - lastT;
    angle = angle == null ? raw : angle + (raw - angle) * (dt / (o.smoothSec + dt));
    side = pick;
    const p = i => ({ x: landmarks[i].x * aspect, y: landmarks[i].y });
    const torso = Math.hypot((p(11).x + p(12).x - p(23).x - p(24).x) / 2, (p(11).y + p(12).y - p(23).y - p(24).y) / 2);
    if (torso > 0) {
      const ratio = Math.hypot(p(11).x - p(12).x, p(11).y - p(12).y) / torso;
      width = width == null ? ratio : width + (ratio - width) * (dt / (0.4 + dt));
    }
    const frontal = width != null && width > o.maxShoulderRatio;
    lastT = t;
    const height = ankle.y - hip.y;

    if (frontal && !rep) {
      ready = false;
    } else if (angle >= o.standAngle) {
      if (rep) {
        const sec = t - rep.start;
        const dropped = rep.drop >= o.minHipDrop;
        if (sec >= o.minRepSec && dropped) {
          const deep = rep.minAngle <= o.depthAngle;
          if (deep) reps++; else shallow++;
          event = { counted: deep, minAngle: Math.round(rep.minAngle), sec: Math.round(sec * 10) / 10 };
          history.push(event);
        }
        rep = null;
      }
      ready = true;
      standH = height;
      standHipY = hip.y;
    } else if (ready && !rep && angle < o.startAngle) {
      rep = { start: t, minAngle: angle, drop: 0 };
    }
    if (rep) {
      rep.minAngle = Math.min(rep.minAngle, angle);
      if (standH > 0) rep.drop = Math.max(rep.drop, (hip.y - standHipY) / standH);
    }
    return state(true, event, frontal);
  }

  function state(tracking, event, frontal) {
    return {
      reps, shallow, event, tracking, side, frontal,
      angle: angle == null ? null : Math.round(angle),
      phase: !ready ? 'wait' : rep ? 'down' : 'up',
      history: history.slice()
    };
  }

  reset();
  return { update, reset };
}
