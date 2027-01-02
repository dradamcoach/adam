/* صور البرامج الجاهزة بالمجموعة (التصميم المعتمد 56) — مشتركة بين شاشة ADAM+ وقائمة المدرب. */
export const PRG_CATS = [['all', 'الكل', 'All', null], ['strength', 'قوة', 'Strength', ['strength', 'gymnastic']], ['endurance', 'تحمّل', 'Endurance', ['endurance', 'water', 'athletics']], ['team', 'جماعية', 'Team', ['team']], ['racket', 'مضرب', 'Racket', ['racket']], ['combat', 'قتالية', 'Combat', ['combat']]];

export function programPic(group, i, female) {
  const own = (n) => 'assets/c/prg-' + n + '-' + (female ? 'f' : 'm') + '.webp';
  const lib = (n) => 'assets/c/lib-g-' + n + '.webp';
  const POOL = female
    ? { strength: [own('max')], gymnastic: [own('yoga')], team: [own('team')], water: [own('water')], endurance: [own('speed'), 'assets/c/prg-c-endurance-f.webp'], athletics: [own('speed')], winter: [own('speed')], racket: ['assets/c/prg-c-racket-f.webp'], combat: ['assets/c/prg-c-combat-f.webp'], other: [own('push'), own('split'), own('cross')] }
    : { strength: [own('max'), own('split')], gymnastic: [own('split')], team: [lib('team')], water: [lib('water')], endurance: [lib('endurance')], athletics: [own('speed')], winter: [own('speed')], racket: [own('racket')], combat: [lib('combat')], other: [own('push'), own('cross')] };
  const list = POOL[group] || POOL.other;
  return list[(i || 0) % list.length];
}

/* صور أجزاء الجسم لبرامج التأهيل */
const PART_PIC = { ankle: 'rp-a-ankle', elbow: 'rp-a-elbow', hip: 'rp-a-hip', knee: 'rp-a-knee', shoulder: 'rp-a-shoulder', wrist: 'rp-a-wrist', back: 'rp-m-lowback', lower_back: 'rp-m-lowback', neck: 'rp-m-neck' };
export const partPic = (part) => 'assets/c/' + (PART_PIC[part] || 'focus-rehab') + '.webp';
