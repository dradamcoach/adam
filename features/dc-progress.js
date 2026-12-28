/*
 * رسوم «تقدّمي» على التصميم المعتمد (شاشة 194): منحنى الوزن، الأرقام، وأعمدة العضلات.
 * app.js بيناديه من renderInbodyList. من غير قياسات مابيظهرش حاجة.
 */
const NS = 'http://www.w3.org/2000/svg';
const num = (v) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : null; };

export function inbodyChart(anchor, entries, lang) {
  if (!anchor || !anchor.parentElement) return;
  let box = document.getElementById('ib-chart');
  if (!box) { box = document.createElement('div'); box.id = 'ib-chart'; anchor.parentElement.insertBefore(box, anchor.parentElement.firstChild); }
  box.textContent = '';
  const L = (ar, en) => (lang === 'en' ? en : ar);
  const sorted = (entries || []).slice().sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const pts = sorted.filter((e) => num(e.weight)).slice(-6);
  if (!pts.length) return;
  const first = num(pts[0].weight), last = num(pts[pts.length - 1].weight);

  const card = document.createElement('div'); card.className = 'ibc-card';
  const title = document.createElement('small');
  title.textContent = pts.length > 1 ? L((last < first ? 'الوزن ينزل: من ' : last > first ? 'الوزن يزيد: من ' : 'الوزن ثابت: من ') + first + ' إلى ' + last + ' كجم', 'Weight from ' + first + ' to ' + last + ' kg') : L('أول قياس: ' + last + ' كجم', 'First measurement: ' + last + ' kg');
  card.appendChild(title);
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 320 110'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', title.textContent);
  const min = Math.min.apply(null, pts.map((p) => num(p.weight))), max = Math.max.apply(null, pts.map((p) => num(p.weight)));
  const x = (i) => { const k = pts.length > 1 ? i / (pts.length - 1) : 0.5; return lang === 'en' ? 18 + k * 284 : 302 - k * 284; };
  const y = (v) => (max === min ? 55 : 80 - ((v - min) / (max - min)) * 55);
  const line = document.createElementNS(NS, 'polyline'); line.setAttribute('points', pts.map((p, i) => x(i) + ',' + y(num(p.weight))).join(' ')); line.setAttribute('class', 'ibc-line'); svg.appendChild(line);
  pts.forEach((p, i) => {
    const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', x(i)); c.setAttribute('cy', y(num(p.weight))); c.setAttribute('r', 4); svg.appendChild(c);
    const tv = document.createElementNS(NS, 'text'); tv.setAttribute('x', x(i)); tv.setAttribute('y', y(num(p.weight)) - 9); tv.textContent = String(num(p.weight)); svg.appendChild(tv);
    const td = document.createElementNS(NS, 'text'); td.setAttribute('x', x(i)); td.setAttribute('y', 104); td.setAttribute('class', 'd'); td.textContent = String(p.date || '').slice(5).split('-').reverse().join('/'); svg.appendChild(td);
  });
  card.appendChild(svg); box.appendChild(card);

  const latest = sorted[sorted.length - 1];
  const stats = document.createElement('div'); stats.className = 'ibc-stats';
  [[num(latest.weight), L('الوزن', 'Weight'), ''], [num(latest.bodyFat), L('الدهون', 'Fat'), '%'], [num(latest.muscle), L('العضلات', 'Muscle'), '']].forEach((s, i) => {
    const d = document.createElement('div'); if (!i) d.className = 'hi';
    const b = document.createElement('b'); b.textContent = s[0] == null ? '—' : s[0] + s[2];
    const t = document.createElement('small'); t.textContent = s[1];
    d.append(b, t); stats.appendChild(d);
  });
  box.appendChild(stats);

  const mus = sorted.filter((e) => num(e.muscle)).slice(-6);
  if (mus.length > 1) {
    const bars = document.createElement('div'); bars.className = 'ibc-bars'; bars.setAttribute('aria-label', L('العضلات عبر القياسات', 'Muscle over time'));
    const top = Math.max.apply(null, mus.map((e) => num(e.muscle))), low = Math.min.apply(null, mus.map((e) => num(e.muscle)));
    mus.forEach((e, i) => { const s = document.createElement('i'); s.style.height = (top === low ? 60 : 30 + ((num(e.muscle) - low) / (top - low)) * 60) + '%'; if (i === mus.length - 1) s.className = 'on'; s.title = e.date + ': ' + num(e.muscle); bars.appendChild(s); });
    box.appendChild(bars);
  }
}

/* صور التقدم (شاشتا 268 و269): أزرار أمام/جانب/خلف فوق المقارنة، والمقارنة تظهر لوحدها */
export function photoCompare(photos, lang, rerender) {
  const boxEl = document.getElementById('pp-compare-box');
  if (!boxEl) return 'front';
  const L = (ar, en) => (lang === 'en' ? en : ar);
  let chips = document.getElementById('pp-pose-chips');
  if (!chips) { chips = document.createElement('div'); chips.id = 'pp-pose-chips'; chips.className = 'store-pchips'; const panel = boxEl.parentElement; panel.insertBefore(boxEl, panel.firstChild); panel.insertBefore(chips, boxEl); }
  const cur = chips.dataset.pose || 'front';
  chips.textContent = '';
  [['front', 'أمام', 'Front'], ['side', 'جانب', 'Side'], ['back', 'خلف', 'Back']].forEach((p) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = L(p[1], p[2]); if (p[0] === cur) b.className = 'on';
    b.addEventListener('click', () => { chips.dataset.pose = p[0]; rerender(); });
    chips.appendChild(b);
  });
  chips.classList.toggle('hidden', !photos.length);
  let add = document.getElementById('pp-add-today');
  if (!add) {
    add = document.createElement('button'); add.type = 'button'; add.id = 'pp-add-today'; add.className = 'pp-add';
    add.addEventListener('click', () => { const s = document.getElementById('pp-pose'); if (s) s.value = chips.dataset.pose || 'front'; const f = document.getElementById('pp-file'); if (f) f.click(); });
    boxEl.parentElement.appendChild(add);
  }
  add.textContent = L('أضف صورة اليوم', 'Add today’s photo');
  return cur;
}
