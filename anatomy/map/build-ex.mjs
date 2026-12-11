// يبني بيانات تمارين خريطة الجسم: ملف صغير لكل عضلة فيه التمارين وشرحها كاملًا.
// التشغيل من جذر المستودع: node anatomy/map/build-ex.mjs ثم python3 anatomy/map/build-thumbs.py
// أعد التشغيل بعد أي تعديل في مكتبة التمارين حتى تتطابق الشروح.
import fs from 'fs';
import path from 'path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..') + '/';
const regions = JSON.parse(fs.readFileSync(root + 'muscle-map/exercise-regions.json'));
const IDX = await import(root + 'library/exercises-index.js');
const LIB = await import(root + 'exercise-library.js');
const W = (await import(root + 'library/exercise-webp.js')).EXERCISE_WEBP;
const MX = (await import(root + 'library/media-extra.js')).MEDIA_EXTRA || {};
const D = (await import(root + 'library/exercises-details.js')).EXERCISE_DETAILS;
const BM = (await import(root + 'library/exercise-biomech.js')).EXERCISE_BIOMECH;
const LM = Object.assign({}, MX, IDX.LOCAL_MEDIA || {});
const rows = {}, lib = {};
IDX.EXERCISE_INDEX.forEach(r => rows[r.id] = r);
LIB.EXERCISE_LIBRARY.forEach(r => lib[r.id] = r);
const CATS = { strength: 0, lib: 0, core: 1, rehab: 2, mobility: 3, plyometrics: 4, conditioning: 5, athletic: 6, speed: 7, functional: 8, warmup: 9 };
const by = {}, thumbs = {};
for (const x of regions) {
  const r = rows[x.id], l = lib[x.id];
  if (!r && !l) continue;
  const c = r ? r.c : 'lib';
  if (!(c in CATS)) continue;
  let img = '', svg = 0;
  if (W[x.id]) img = W[x.id];
  else if (r && r.m) { img = 'media/' + r.m + '.svg'; svg = 1; }
  else if (LM[x.id]) { img = 'media/' + LM[x.id][0] + '.svg'; svg = 1; }
  if (!img || !fs.existsSync(root + img)) continue;
  const d = D[x.id];
  const e = { id: x.id, ar: (r ? r.n.ar : l.name.ar) || x.name_ar || x.name_en, en: (r ? r.n.en : l.name.en) || x.name_en,
    p: x.primary || [], s: x.secondary || [], img, sv: svg, src: r ? r.src : '',
    how: d ? d[0] : (l && l.howTo ? l.howTo.ar : ''), cues: d ? d[2] : [], err: d ? d[4] : [], bm: BM[x.id] || '' };
  if (!svg) thumbs[x.id] = img;
  e.k = CATS[c] * 10 + (r ? (r.l || 2) : 2);
  for (const m of e.p) (by[m] = by[m] || []).push(e);
}
let total = 0;
for (const m of Object.keys(by)) {
  const list = by[m].sort((a, b) => a.k - b.k || a.ar.localeCompare(b.ar, 'ar')).map(({ k, ...e }) => e);
  fs.writeFileSync(root + 'anatomy/map/ex/' + m + '.json', JSON.stringify(list));
  total += list.length;
}
fs.writeFileSync('/tmp/thumbs.json', JSON.stringify(thumbs));
console.log('muscles', Object.keys(by).length, 'entries', total, 'thumbs', Object.keys(thumbs).length);
