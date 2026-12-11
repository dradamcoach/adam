/*
 * ADAM — بيوميكانيك أي تمرين في المكتبة (يُحسب من بيانات التمرين نفسه)
 * exerciseBiomech(ex) => { pattern, topic, muscle, chain, action, plane, resist, hard, loads }
 * كل نص [عربي, إنجليزي]. القواعد متحفظة: إذا لم نكن متأكدين من شيء فلا نكتبه.
 * ex = عنصر من مكتبة التمارين (الأساسية أو exercises-index بعد expandIndexRow).
 */
import { BIOMECH } from './biomech.js';
import { BIOMECH_MUSCLES } from './biomech-muscles.js';

const TOPIC_BY_PATTERN = {
  squat: 'squat', hinge: 'hinge', lunge: 'lunge', horizontal_push: 'hpush', vertical_push: 'vpush',
  horizontal_pull: 'hpull', vertical_pull: 'vpull', jump: 'jump', sprint: 'run', locomotion: 'run', gait: 'run',
  throw: 'throw', rotation: 'throw', anti_extension: 'core', anti_rotation: 'core', anti_lateral: 'core', flexion: 'core', carry: 'core', crawl: 'core'
};

export const PATTERN_NAMES = {
  squat: ['سكوات', 'Squat'], hinge: ['ثني من الحوض', 'Hip hinge'], lunge: ['لانچ / ساق واحدة', 'Lunge / single leg'],
  horizontal_push: ['دفع للأمام', 'Horizontal push'], vertical_push: ['دفع للأعلى', 'Vertical push'],
  horizontal_pull: ['سحب نحو الجسم', 'Horizontal pull'], vertical_pull: ['سحب من الأعلى', 'Vertical pull'],
  jump: ['قفز', 'Jump'], sprint: ['جري سريع', 'Sprint'], locomotion: ['حركة وتنقّل', 'Locomotion'], gait: ['مشي وجري', 'Gait'],
  throw: ['رمي', 'Throw'], rotation: ['دوران', 'Rotation'], anti_extension: ['ضد التقوّس', 'Anti-extension'],
  anti_rotation: ['ضد الدوران', 'Anti-rotation'], anti_lateral: ['ضد الميل الجانبي', 'Anti-lateral flexion'], flexion: ['ثني الجذع', 'Trunk flexion'],
  carry: ['حمل ومشي', 'Carry'], crawl: ['زحف', 'Crawl'], isolation: ['عزل عضلة', 'Isolation'], balance: ['اتزان', 'Balance'],
  mobility: ['مرونة وحركة', 'Mobility'], stretch: ['إطالة', 'Stretch']
};

const MUSCLE_BY_KEY = {
  chest: 'pec_major', shoulders: 'deltoid', lats: 'lats', 'middle back': 'rhomboid', traps: 'trapezius', biceps: 'biceps',
  triceps: 'triceps', forearms: 'forearm_flex', abdominals: 'rectus_abd', 'lower back': 'erectors', glutes: 'glute_max',
  abductors: 'glute_med', adductors: 'adductors', quadriceps: 'vasti', hamstrings: 'hamstrings', calves: 'gastroc', neck: 'neck'
};

const ACTION_BY_PATTERN = {
  squat: [['الكاحل والركبة والحوض تنثني وتمتد معًا.', 'The ankles, knees and hips bend and straighten together.'], 's'],
  hinge: [['الحوض ينثني ويمتد والظهر ثابت، والركبة شبه ثابتة.', 'The hips bend and straighten with a braced back and nearly fixed knees.'], 's'],
  lunge: [['الحوض والركبة والكاحل في الساق الأمامية أساسًا، مع متطلبات اتزان.', 'Mainly the hip, knee and ankle of the front leg, with balance demand.'], 's'],
  horizontal_push: [['الكتف يقرّب الذراع للأمام والكوع يمتد.', 'The shoulder brings the arm forward and the elbow straightens.'], 't'],
  vertical_push: [['الكتف يرفع الذراع للأعلى، ولوح الكتف يدور للأعلى، والكوع يمتد.', 'The arm lifts overhead, the shoulder blade rotates up and the elbow straightens.'], 's'],
  horizontal_pull: [['لوح الكتف يرجع للخلف، والكتف يعيد الذراع للخلف، والكوع ينثني.', 'The shoulder blade pulls back, the arm moves back and the elbow bends.'], 's'],
  vertical_pull: [['الذراع ينزل من الأعلى إلى جانب الجسم، ولوح الكتف ينزل، والكوع ينثني.', 'The arm drives down from overhead, the shoulder blade lowers and the elbow bends.'], 'f'],
  jump: [['يمتد الحوض والركبة والكاحل بسرعة معًا، ثم تنثني عند الهبوط لامتصاص الصدمة.', 'The hips, knees and ankles extend fast together, then bend to absorb the landing.'], 's'],
  sprint: [['حركة متكررة للحوض والركبة والكاحل، والذراعان تحفظان التوازن.', 'Repeated hip, knee and ankle action, with the arms balancing.'], 's'],
  locomotion: [['حركة متكررة للحوض والركبة والكاحل.', 'Repeated hip, knee and ankle action.'], 's'],
  gait: [['حركة متكررة للحوض والركبة والكاحل.', 'Repeated hip, knee and ankle action.'], 's'],
  throw: [['دوران متسلسل: الحوض، ثم الجذع، ثم الذراع.', 'Sequential rotation: hips, then trunk, then arm.'], 't'],
  rotation: [['دوران الجذع من الحوض وأعلى الظهر.', 'Trunk rotation from the hips and upper back.'], 't'],
  anti_extension: [['الجذع يقاوم تقوّس الظهر، دون حركة.', 'The trunk resists arching, without moving.'], 'i'],
  anti_rotation: [['الجذع يقاوم الدوران، دون حركة.', 'The trunk resists twisting, without moving.'], 'i'],
  anti_lateral: [['الجذع يقاوم الميل الجانبي، دون حركة.', 'The trunk resists bending sideways, without moving.'], 'i'],
  flexion: [['ثني الجذع أو الحوض للأمام.', 'Bending the trunk or hips forward.'], 's'],
  carry: [['يقاوم الجذع والقبضة الحمل أثناء المشي.', 'The trunk and grip resist the load while you walk.'], 'f'],
  crawl: [['يحمل الكتفان والحوض الجسم، والجذع ثابت.', 'The shoulders and hips carry the body while the trunk stays steady.'], 's']
};

const PLANES = {
  s: ['المستوى الأمامي الخلفي', 'Sagittal plane'], f: ['المستوى الجانبي', 'Frontal plane'],
  t: ['مستوى الدوران', 'Transverse plane'], i: ['ثبات دون حركة', 'Stability without movement']
};

function nameEn(ex) {
  const n = ex && ex.name;
  return String((n && typeof n === 'object' ? n.en : n) || '').toLowerCase();
}

export function inferPattern(ex) {
  if (ex && ex.pattern) return ex.pattern;
  const n = nameEn(ex);
  const cat = (ex && ex.category) || '';
  if (/stretch/.test(n) || cat === 'stretching') return 'stretch';
  if (/hip thrust|glute bridge/.test(n)) return 'hinge';
  if (/deadlift|\brdl\b|good morning|swing|back extension|hyperextension/.test(n)) return 'hinge';
  if (/lunge|split squat|step-?up/.test(n)) return 'lunge';
  if (/squat|leg press|hack/.test(n)) return 'squat';
  if (/overhead press|military|shoulder press|push press|arnold/.test(n)) return 'vertical_push';
  if (/bench press|push-?up|chest press|floor press/.test(n)) return 'horizontal_push';
  if (/pull-?up|chin-?up|pulldown/.test(n)) return 'vertical_pull';
  if (/\brow\b|rows\b/.test(n)) return 'horizontal_pull';
  if (/jump|hop|bound/.test(n)) return 'jump';
  if (/sprint|run|jog/.test(n)) return 'sprint';
  if (/throw|slam|toss/.test(n)) return 'throw';
  if (/plank|dead bug|bird dog|rollout/.test(n)) return 'anti_extension';
  if (/pallof/.test(n)) return 'anti_rotation';
  if (/crunch|sit-?up|leg raise|knee raise/.test(n)) return 'flexion';
  if (/carry|farmer/.test(n)) return 'carry';
  if (cat === 'cardio') return 'locomotion';
  if (cat === 'strength') return 'isolation';
  return '';
}

/* حركة المفصل في تمارين العزل: من العضلة الأساسية واسم التمرين */
function isolationAction(ex) {
  const n = nameEn(ex);
  const m = ((ex && ex.primaryMuscles) || [])[0] || '';
  if (m === 'biceps' || (/curl/.test(n) && m === 'forearms' && !/wrist/.test(n))) return [['الكوع ينثني.', 'The elbow bends.'], 's'];
  if (m === 'triceps') return [['الكوع يمتد.', 'The elbow straightens.'], 's'];
  if (m === 'shoulders') {
    if (/lateral|side raise/.test(n)) return [['الذراع يُرفع للجانب.', 'The arm lifts out to the side.'], 'f'];
    if (/front/.test(n)) return [['الذراع يُرفع للأمام.', 'The arm lifts forward.'], 's'];
    if (/rear|reverse fly|face pull|pull apart/.test(n)) return [['الذراع يرجع للخلف في مستوى الكتف.', 'The arm moves back at shoulder height.'], 't'];
    if (/rotation/.test(n)) return [['الذراع يدور للخارج أو للداخل.', 'The arm rotates outward or inward.'], 't'];
    if (/shrug/.test(n)) return [['الكتف يُرفع للأعلى.', 'The shoulder lifts upward.'], 'f'];
    return null;
  }
  if (m === 'chest' && /fly|flye|crossover|pec deck|butterfly/.test(n)) return [['الذراع يقترب نحو الصدر والكوع ثابت.', 'The arm moves across towards the chest with a fixed elbow.'], 't'];
  if (m === 'lats' && /pullover|straight-arm|straight arm/.test(n)) return [['الذراع ينزل من الأعلى والكوع شبه ممدود.', 'The arm moves down from overhead with a nearly straight elbow.'], 's'];
  if (m === 'quadriceps' && /extension|sissy/.test(n)) return [['الركبة تمتد.', 'The knee straightens.'], 's'];
  if (m === 'hamstrings' && /curl/.test(n)) return [['الركبة تنثني.', 'The knee bends.'], 's'];
  if (m === 'calves') return /tibialis|toe raise/.test(n) ? [['مشط القدم يُرفع للأعلى.', 'The front of the foot lifts.'], 's'] : [['الكعب يُرفع والكاحل يمتد.', 'The heel lifts as the ankle points.'], 's'];
  if (m === 'glutes' || m === 'abductors') {
    if (/abduct|clam|monster|lateral walk|side-lying leg raise|side lying/.test(n)) return [['الفخذ يتباعد للجانب.', 'The thigh moves out to the side.'], 'f'];
    if (/kickback|bridge|thrust/.test(n)) return [['الحوض يمتد (الفخذ يرجع للخلف).', 'The hip extends (the thigh moves back).'], 's'];
    return m === 'abductors' ? [['الفخذ يتباعد للجانب.', 'The thigh moves out to the side.'], 'f'] : null;
  }
  if (m === 'adductors') return [['الفخذ يقترب نحو الجسم.', 'The thigh moves in towards the body.'], 'f'];
  if (m === 'forearms') return /reverse|extension/.test(n) ? [['الرسغ يمتد للخلف.', 'The wrist bends back.'], 's'] : [['الرسغ ينثني.', 'The wrist bends.'], 's'];
  if (m === 'traps' && /shrug/.test(n)) return [['الكتف يُرفع للأعلى.', 'The shoulder lifts upward.'], 'f'];
  if (m === 'abdominals') return [['الجذع ينثني للأمام.', 'The trunk bends forward.'], 's'];
  if (m === 'neck') return [['الرقبة تعمل في اتجاه واحد أو ثابتة.', 'The neck works in one direction or holds still.'], 's'];
  return null;
}

const FREE = ['barbell', 'dumbbell', 'kettlebells', 'plate', 'e-z curl bar', 'medicine ball', 'sandbag', 'weight vest'];

function resistance(ex, pattern) {
  const e = (ex && ex.equipment) || '';
  if (FREE.indexOf(e) !== -1) return ['الوزن يشد للأسفل دائمًا، فتزيد الصعوبة كلما ابتعد الوزن أفقيًا عن المفصل.', 'The weight always pulls straight down, so it gets harder the further it is horizontally from the joint.'];
  if (e === 'cable') return ['الكابل يشد في اتجاهه هو، وأصعب نقطة عندما يكون الكابل عموديًا على الجزء المتحرك. غيّر ارتفاع البكرة لتختار موضع الصعوبة.', 'The cable pulls along its own line, and it is hardest when the cable is perpendicular to the moving limb. Change the pulley height to choose where it is hardest.'];
  if (e === 'bands' || e === 'mini band') return ['الشريط المطاطي يزداد ثقلًا كلما تمدّد، فتصبح الحركة أصعب في آخرها.', 'The band gets heavier as it stretches, so the movement is hardest at the end.'];
  if (e === 'machine' || e === 'smith machine') return ['الجهاز يحدد مسار الحركة، فتحتاج إلى اتزان أقل وتستطيع التركيز على العضلة. منحنى الصعوبة يعتمد على تصميم الجهاز.', 'The machine sets the path, so you need less balance and can focus on the muscle. The resistance curve depends on the machine design.'];
  if (e === 'body only' || e === 'pullup bar' || e === 'wall' || e === 'bench' || e === 'box' || e === 'step') {
    if (pattern === 'jump' || pattern === 'sprint') return ['وزن جسمك هو المقاومة، والصعوبة تأتي من السرعة وقوة الصدمة.', 'Your body weight is the resistance; the challenge comes from speed and impact.'];
    return ['وزن جسمك هو المقاومة. صعّبها بتغيير زاوية الجسم، أو استخدام ساق/يد واحدة، أو نزول أبطأ.', 'Your body weight is the resistance. Make it harder by changing body angle, using one limb, or lowering more slowly.'];
  }
  return null;
}

function hardPoint(ex, pattern) {
  const n0 = nameEn(ex);
  const e0 = (ex && ex.equipment) || '';
  if (/hip thrust|glute bridge/.test(n0)) return ['في الأعلى، عندما يمتد الحوض بالكامل.', 'At the top, with the hips fully extended.'];
  if (/back extension|hyperextension/.test(n0)) return ['في الأعلى، عندما يكون الجذع موازيًا للأرض.', 'At the top, when the trunk is parallel to the floor.'];
  if (/step-?up|leg press|hack|swing|good morning|sissy/.test(n0) || e0 === 'machine' || e0 === 'smith machine') {
    if (pattern !== 'isolation') return null;
  }
  const topic = TOPIC_BY_PATTERN[pattern];
  if (topic && pattern !== 'isolation') {
    const t = BIOMECH.topics.find((x) => x.id === topic);
    if (t && t.hard && ['squat', 'hinge', 'lunge', 'hpush', 'vpush', 'hpull', 'vpull'].indexOf(topic) !== -1) return t.hard;
  }
  if (pattern !== 'isolation') return null;
  const e = (ex && ex.equipment) || '';
  const n = nameEn(ex);
  const pm = ((ex && ex.primaryMuscles) || [])[0] || '';
  if (/shrug|calf|raise.*toe|tibialis/.test(n) || ['calves', 'abdominals', 'neck', 'traps', 'lower back'].indexOf(pm) !== -1) return null;
  if (FREE.indexOf(e) !== -1 || e === 'body only') {
    if (/hip thrust|glute bridge/.test(n)) return ['في الأعلى، عندما يمتد الحوض بالكامل.', 'At the top, with the hips fully extended.'];
    if (/preacher/.test(n)) return ['في الأسفل، قرب امتداد الكوع (العضلة مشدودة).', 'Near the bottom, as the elbow straightens (muscle stretched).'];
    if (/fly|flye/.test(n)) return ['في الأسفل، والذراعان مفتوحتان بالكامل.', 'At the bottom, with the arms wide.'];
    return ['عندما يكون الجزء المتحرك (الذراع أو الساعد أو الساق) موازيًا للأرض، لأن الوزن هنا في أبعد مسافة أفقية عن المفصل.', 'When the moving limb (arm, forearm or leg) is parallel to the floor, because the weight is then furthest horizontally from the joint.'];
  }
  if (e === 'cable') return ['عندما يكون الكابل عموديًا على الجزء المتحرك.', 'When the cable is perpendicular to the moving limb.'];
  if (e === 'bands' || e === 'mini band') return ['في آخر الحركة، عندما يتمدّد الشريط المطاطي إلى أقصاه.', 'At the end, when the band is most stretched.'];
  return null;
}

function chain(ex, pattern) {
  const n = nameEn(ex);
  if (/push-?up|pull-?up|chin-?up|\bdips?\b|plank|inverted row|leg press|crawl/.test(n)) return 'closed';
  if (['squat', 'hinge', 'lunge', 'jump', 'sprint', 'locomotion', 'gait', 'crawl', 'carry', 'anti_extension', 'anti_lateral'].indexOf(pattern) !== -1) return 'closed';
  if (pattern === 'isolation' || pattern === 'horizontal_pull' || pattern === 'vertical_push' || pattern === 'horizontal_push') return 'open';
  return '';
}

export const CHAIN_NAMES = { open: ['سلسلة مفتوحة', 'Open chain'], closed: ['سلسلة مغلقة', 'Closed chain'] };

export function exerciseBiomech(ex) {
  if (!ex || ex._rehab) return null;
  const pattern = inferPattern(ex);
  if (!pattern || pattern === 'stretch' || pattern === 'mobility') return null;
  const act = ACTION_BY_PATTERN[pattern] || (pattern === 'isolation' ? isolationAction(ex) : null);
  const key = ((ex.primaryMuscles || [])[0]) || '';
  let muscle = MUSCLE_BY_KEY[key] || '';
  if (key === 'calves' && /seated|bent-knee|soleus/.test(nameEn(ex))) muscle = 'soleus';
  if (key === 'calves' && /tibialis|toe raise/.test(nameEn(ex))) muscle = 'tib_ant';
  const loads = [];
  BIOMECH_MUSCLES.forEach((m) => {
    if ((m.exL || []).indexOf(ex.id) !== -1) loads.push({ muscle: m.id, t: m.t, how: 'long' });
    if ((m.exS || []).indexOf(ex.id) !== -1) loads.push({ muscle: m.id, t: m.t, how: 'short' });
  });
  let plane = act ? PLANES[act[1]] : null;
  if (pattern === 'vertical_pull' && /chin|underhand|neutral|close|pulldown.*v-bar/.test(nameEn(ex))) plane = PLANES.s;
  const out = {
    pattern,
    patternName: PATTERN_NAMES[pattern] || null,
    topic: TOPIC_BY_PATTERN[pattern] || '',
    muscle,
    muscleName: (BIOMECH_MUSCLES.find((m) => m.id === muscle) || {}).t || null,
    chain: chain(ex, pattern),
    action: act ? act[0] : null,
    plane,
    resist: resistance(ex, pattern),
    hard: hardPoint(ex, pattern),
    loads
  };
  if (!out.action && !out.resist && !out.hard && !out.topic && !out.muscle) return null;
  return out;
}

/* صفحة الحركة في مكتبة البيوميكانيك تعرض كل التمارين التي تنتمي إلى هذا النمط */
export function topicOf(ex) {
  return TOPIC_BY_PATTERN[inferPattern(ex)] || '';
}
