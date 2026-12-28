/*
 * أدوات التدريب على لوحة الملعب. لإضافة أداة: أضف سطرًا هنا (اسم ورسمة).
 * المدرب يضيف أدواته الخاصة من اللوحة نفسها (تظهر كمربع باسمها).
 */
const line = (g, pts) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); };
const circle = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); };
const pen = (g, color, w) => { g.strokeStyle = color; g.fillStyle = color; g.lineWidth = w; };

export const GEAR = {
  mark: { ar: 'علامة أرضية', en: 'Flat marker', draw: (g, x, y, r) => { pen(g, '#ff8a3d', 3); circle(g, x, y, r * .55); g.stroke(); circle(g, x, y, r * .18); g.fill(); } },
  ladder: { ar: 'سلم الرشاقة', en: 'Agility ladder', draw: (g, x, y, r) => { pen(g, '#f5c542', 2); line(g, [[x - r * .6, y - r * 1.7], [x - r * .6, y + r * 1.7]]); line(g, [[x + r * .6, y - r * 1.7], [x + r * .6, y + r * 1.7]]); for (let i = -2; i <= 2; i++) line(g, [[x - r * .6, y + i * r * .75], [x + r * .6, y + i * r * .75]]); } },
  hurdle: { ar: 'حاجز', en: 'Hurdle', draw: (g, x, y, r) => { pen(g, '#ffffff', 3); line(g, [[x - r, y + r * .6], [x - r, y - r * .4], [x + r, y - r * .4], [x + r, y + r * .6]]); } },
  ring: { ar: 'حلقة', en: 'Ring', draw: (g, x, y, r) => { pen(g, '#4fc3f7', 3); circle(g, x, y, r * .85); g.stroke(); } },
  pole: { ar: 'قائم', en: 'Pole', draw: (g, x, y, r) => { pen(g, '#e5484d', 3); line(g, [[x, y + r * .7], [x, y - r * 1.2]]); circle(g, x, y + r * .7, r * .35); g.fill(); } },
  goal: { ar: 'مرمى صغير', en: 'Mini goal', draw: (g, x, y, r) => { pen(g, '#ffffff', 3); line(g, [[x - r * 1.3, y + r * .5], [x - r * 1.3, y - r * .5], [x + r * 1.3, y - r * .5], [x + r * 1.3, y + r * .5]]); g.lineWidth = 1; for (let i = -2; i <= 2; i++) line(g, [[x + i * r * .45, y - r * .5], [x + i * r * .45, y + r * .2]]); } },
  mann: { ar: 'دمية دفاع', en: 'Mannequin', draw: (g, x, y, r) => { pen(g, '#ffd54f', 2); circle(g, x, y - r * .7, r * .35); g.fill(); g.fillRect(x - r * .55, y - r * .3, r * 1.1, r); line(g, [[x - r * .35, y + r * .7], [x - r * .35, y + r * 1.1]]); line(g, [[x + r * .35, y + r * .7], [x + r * .35, y + r * 1.1]]); } },
  band: { ar: 'حبل مقاومة', en: 'Resistance band', draw: (g, x, y, r) => { pen(g, '#ba68c8', 3); g.beginPath(); g.ellipse(x, y, r * 1.2, r * .5, 0, 0, Math.PI * 2); g.stroke(); } },
  med: { ar: 'كرة طبية', en: 'Medicine ball', draw: (g, x, y, r) => { pen(g, '#8d6e63', 2); circle(g, x, y, r * .75); g.fill(); pen(g, '#ffffff', 2); line(g, [[x - r * .7, y], [x + r * .7, y]]); } },
  box: { ar: 'صندوق قفز', en: 'Jump box', draw: (g, x, y, r) => { pen(g, '#bcaaa4', 3); g.strokeRect(x - r * .8, y - r * .8, r * 1.6, r * 1.6); line(g, [[x - r * .8, y - r * .8], [x + r * .8, y + r * .8]]); } },
  rebound: { ar: 'شبكة ارتداد', en: 'Rebounder', draw: (g, x, y, r) => { pen(g, '#80cbc4', 3); line(g, [[x - r, y - r * .5], [x + r, y - r * .5]]); g.lineWidth = 1; for (let i = -3; i <= 3; i++) line(g, [[x + i * r * .3, y - r * .5], [x + i * r * .3, y + r * .1]]); line(g, [[x - r, y + r * .1], [x + r, y + r * .1]]); } }
};

/* أداة أضافها المدرب بنفسه: مربع واسمها تحته */
export function drawCustom(g, x, y, r, name) {
  pen(g, '#ffffff', 2); g.strokeRect(x - r * .6, y - r * .6, r * 1.2, r * 1.2);
  const label = String(name || '').slice(0, 14);
  g.font = '700 ' + Math.max(11, Math.round(r * .8)) + 'px system-ui,Arial';
  const w = g.measureText(label).width + 8;
  g.fillStyle = 'rgba(6,16,12,.85)'; g.fillRect(x - w / 2, y + r * .75, w, r * 1.15);
  g.fillStyle = '#fff'; g.fillText(label, x, y + r * 1.35);
}
