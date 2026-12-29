/* منحنيات نقاط الفريق: آخر 8 أسابيع (أنا ومتوسط الفريق)، ونتائج الفترة، ومنحنى صغير لكل لاعب للمدرب. */
import { addDays, weekStart, scoreBoard } from './score-math.js?v=1';

const mean = (list) => (list.length ? Math.round(list.reduce((a, b) => a + b, 0) / list.length) : null);

export function weeklySeries(ctx, email, weeks) {
  const n = weeks || 8;
  const start = weekStart(ctx.today);
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const from = addDays(start, -7 * i);
    const to = i ? addDays(from, 6) : ctx.today;
    const rows = scoreBoard(ctx, from, to);
    const mine = rows.filter((r) => r.email === email)[0];
    out.push({ from, me: mine ? mine.score : null, team: mean(rows.map((r) => r.score).filter((x) => x !== null)), all: rows });
  }
  return out;
}

const NS = 'http://www.w3.org/2000/svg';
const node = (tag, attrs) => { const e = document.createElementNS(NS, tag); Object.keys(attrs).forEach((k) => e.setAttribute(k, attrs[k])); return e; };

/* خط المنحنى: القيم الفاضية بتتقطع. الاتجاه من اليمين في العربي */
function path(values, w, h, max, rtl) {
  const step = values.length > 1 ? w / (values.length - 1) : 0;
  let d = '', pen = false;
  values.forEach((v, i) => {
    if (v === null || v === undefined) { pen = false; return; }
    const x = rtl ? w - i * step : i * step;
    const y = h - (Math.min(v, max) / max) * h;
    d += (pen ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
    pen = true;
  });
  return d;
}
function dots(svg, values, w, h, max, rtl, color) {
  const step = values.length > 1 ? w / (values.length - 1) : 0;
  values.forEach((v, i) => {
    if (v === null || v === undefined) return;
    svg.appendChild(node('circle', { cx: (rtl ? w - i * step : i * step).toFixed(1), cy: (h - (Math.min(v, max) / max) * h).toFixed(1), r: i === values.length - 1 ? 4 : 2.5, fill: color }));
  });
}

export function lineChart(lines, opts) {
  const w = opts.w || 300, h = opts.h || 110, pad = 6, rtl = !!opts.rtl;
  const max = Math.max(100, ...lines.flatMap((l) => l.values.map((v) => v || 0)));
  const svg = node('svg', { viewBox: -pad + ' ' + -pad + ' ' + (w + pad * 2) + ' ' + (h + pad * 2), role: 'img', 'aria-label': opts.label || '' });
  svg.setAttribute('class', 'ts-chart' + (opts.small ? ' small' : ''));
  if (!opts.small) [0, 0.5, 1].forEach((f) => svg.appendChild(node('line', { x1: 0, x2: w, y1: h * f, y2: h * f, stroke: '#202527', 'stroke-width': 1 })));
  lines.forEach((l) => {
    svg.appendChild(node('path', { d: path(l.values, w, h, max, rtl), fill: 'none', stroke: l.color, 'stroke-width': l.width || 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': l.dash || 'none' }));
    if (!l.dash) dots(svg, l.values, w, h, max, rtl, l.color);
  });
  return svg;
}

function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }

/* قسم المنحنيات. o = { ctx, me, lead, rows, L, rtl, name, face } */
export function scoreCharts(o) {
  const { ctx, me, lead, rows, L, rtl } = o;
  const series = weeklySeries(ctx, me, 8);
  const box = el('div', 'ts-charts');
  if (!series.some((s) => s.team !== null)) return box;
  const inTeam = rows.some((r) => r.email === me);

  const card = el('section', 'ts-sec');
  card.appendChild(el('h3', 'ts-h', L('آخر 8 أسابيع', 'Last 8 weeks')));
  const lines = [{ values: series.map((s) => s.team), color: inTeam ? '#8b9496' : '#d9fe4e', dash: inTeam ? '5 5' : '' }];
  if (inTeam) lines.push({ values: series.map((s) => s.me), color: '#d9fe4e' });
  card.appendChild(lineChart(lines, { rtl, label: L('منحنى النقاط الأسبوعية', 'Weekly points chart') }));
  const legend = el('div', 'ts-legend');
  if (inTeam) legend.appendChild(el('span', 'me', L('نقاطك', 'You')));
  legend.appendChild(el('span', inTeam ? 'team' : 'me', L('متوسط الفريق', 'Team average')));
  card.appendChild(legend);

  const mine = rows.filter((r) => r.email === me)[0];
  const known = series.map((s) => (inTeam ? s.me : s.team)).filter((v) => v !== null);
  const stats = el('div', 'ts-stats');
  const stat = (v, t) => { const d = el('div'); d.append(el('b', '', v), el('small', '', t)); stats.appendChild(d); };
  stat(String(mine ? mine.sessions : (rows[0] ? rows[0].sessions : 0)), L('جلسات الفترة', 'Sessions'));
  stat(known.length ? String(Math.max(...known)) : '—', L('أعلى أسبوع', 'Best week'));
  stat(mine ? (mine.pb ? L('نعم', 'Yes') : '—') : String(rows.filter((r) => r.pb).length), mine ? L('رقم قياسي جديد', 'New personal best') : L('لاعبون برقم جديد', 'Players with a new best'));
  card.appendChild(stats);
  box.appendChild(card);

  if (lead && rows.length) {
    const c = el('section', 'ts-sec');
    c.appendChild(el('h3', 'ts-h', L('اتجاه كل لاعب', 'Each player’s trend')));
    rows.forEach((r) => {
      const vals = series.map((s) => { const x = s.all.filter((y) => y.email === r.email)[0]; return x ? x.score : null; });
      const seen = vals.slice(0, -1).filter((v) => v !== null); /* الأسبوع الحالي لسه ماخلصش */
      const diff = seen.length > 1 ? seen[seen.length - 1] - seen[seen.length - 2] : 0;
      const row = el('div', 'ts-trend');
      row.append(o.face(r.email), el('b', '', o.name(r.email)), lineChart([{ values: vals, color: diff < 0 ? '#ff8a8a' : '#d9fe4e', width: 3 }], { w: 90, h: 30, small: true, rtl, label: o.name(r.email) }),
        el('em', diff > 0 ? 'up' : diff < 0 ? 'down' : '', diff ? (diff > 0 ? '▲' : '▼') + Math.abs(diff) : '—'));
      c.appendChild(row);
    });
    box.appendChild(c);
  }
  return box;
}
