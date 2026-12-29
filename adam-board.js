// لوحة الملاعب: المدرب يختار الملعب من صورته المجسمة، ثم يشرح على رسمه من فوق:
// لاعبين وأقماع ومحطات تمارين وأسهم وخط حر، مع وضع شرح بملء الشاشة وحفظ وتصدير صورة.
// كل شيء على الجهاز؛ اللوحات المحفوظة في حالة ADAM+ (plus.boards) مثل باقي الأدوات.
import { TEAM_DRILLS, DRILL_CATS } from './features/team-drills.js?v=1';
import { GEAR, drawCustom } from './features/board-gear.js?v=1';

const ART = 'assets/courts/';

export function createBoard(k) {
  const L = k.L, esc = k.esc, c = k.c;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  // ar/en: الاسم، w×h: أبعاد صورة الملعب من فوق (طولي)
  const COURTS = [
    { id: 'football', ar: 'ملعب كرة القدم', en: 'Football pitch', card: 'football-3d', w: 700, h: 600, head: true, ball: true, gk: true },
    { id: 'basketball', ar: 'ملعب كرة السلة', en: 'Basketball court', card: 'basketball-3d', w: 700, h: 504, head: true, ball: true },
    { id: 'handball', ar: 'ملعب كرة اليد', en: 'Handball court', card: 'handball-3d', w: 700, h: 744, ball: true, gk: true },
    { id: 'volleyball', ar: 'ملعب الكرة الطائرة', en: 'Volleyball court', card: 'volleyball-3d', w: 700, h: 744, ball: true },
    { id: 'padel', ar: 'ملعب البادل', en: 'Padel court', card: 'padel-3d', w: 700, h: 744, ball: true },
    { id: 'tennis', ar: 'ملعب التنس', en: 'Tennis court', card: 'tennis-3d', w: 700, h: 744, ball: true },
    { id: 'badminton', ar: 'ملعب الريشة الطائرة', en: 'Badminton court', card: 'badminton-3d', w: 759, h: 1500, ball: true, ballAr: 'ريشة', ballEn: 'Shuttle' },
    { id: 'squash', ar: 'ملعب الإسكواش', en: 'Squash court', card: 'squash-3d', w: 1032, h: 1500, ball: true },
    { id: 'boxing', ar: 'حلبة الملاكمة', en: 'Boxing ring', card: 'boxing-3d', w: 1500, h: 1500, who: ['ملاكم', 'Boxer'] },
    { id: 'pool', ar: 'حمام السباحة', en: 'Swimming pool', card: 'pool-3d', w: 700, h: 744, who: ['سباح', 'Swimmer'] },
    { id: 'track', ar: 'مضمار الجري', en: 'Running track', card: 'track-3d', w: 700, h: 504, head: true, who: ['عدّاء', 'Runner'] },
    { id: 'training', ar: 'مساحة تدريب', en: 'Training area', card: 'training-3d', w: 1000, h: 1300, ball: true, plain: true },
    { id: 'futsal', ar: 'ملعب الصالات', en: 'Futsal court', card: 'football-3d', w: 700, h: 744, ball: true, gk: true }
  ];
  const byId = (id) => COURTS.find((x) => x.id === id);
  /* اللوحات المحفوظة قبل كده كان نوعها pitch أو plain */
  const courtOf = (b) => b.court || (b.type === 'plain' ? 'training' : 'football');

  const B = { court: '', items: [], arrows: [], tool: 'move', drag: null, draft: null, hist: [], name: '', drill: '', cv: null, full: false };
  const FORM = {
    '4-4-2': [[.5, .93, 'gk'], [.15, .78], [.38, .78], [.62, .78], [.85, .78], [.15, .58], [.38, .58], [.62, .58], [.85, .58], [.38, .38], [.62, .38]],
    '4-3-3': [[.5, .93, 'gk'], [.15, .78], [.38, .78], [.62, .78], [.85, .78], [.27, .58], [.5, .58], [.73, .58], [.2, .36], [.5, .34], [.8, .36]],
    '3-5-2': [[.5, .93, 'gk'], [.25, .78], [.5, .78], [.75, .78], [.1, .58], [.3, .58], [.5, .58], [.7, .58], [.9, .58], [.38, .38], [.62, .38]]
  };
  const TCOL = { a: '#d9fe4e', b: '#e5484d', gk: '#f5c542', cone: '#ff8a3d', ball: '#ffffff', drill: '#d9fe4e' };
  const FREE = '#d9fe4e';

  const IMG = {};
  function art(name) {
    let im = IMG[name];
    if (!im) { im = IMG[name] = new Image(); im.onload = () => draw(); im.src = ART + name + '.webp'; }
    return im;
  }

  function css() {
    if (document.getElementById('abd-css')) return;
    const st = document.createElement('style'); st.id = 'abd-css';
    st.textContent = '.abd-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}@media(min-width:640px){.abd-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}' +
      '.abd-court{padding:0;border:1px solid rgba(255,255,255,.1);border-radius:14px;overflow:hidden;background:#13221a;color:inherit;font:inherit;cursor:pointer;text-align:center}' +
      '.abd-court img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover}.abd-court img.flat{object-fit:contain;padding:6px 0;box-sizing:border-box}.abd-court b{display:block;padding:8px 6px;font-size:14px}' +
      '.abd-stage{margin:8px 0}.abd-stage canvas{display:block;width:100%;border-radius:12px;background:#13221a;touch-action:none;margin:0 auto}' +
      '.abd-bar{display:none}.abd-stage.abd-full{position:fixed;inset:0;z-index:100010;margin:0;background:#0b1210;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:8px}' +
      '.abd-stage.abd-full canvas{margin:0;border-radius:8px}.abd-stage.abd-full .abd-bar{display:flex;flex-wrap:wrap;justify-content:center;gap:6px}' +
      '.abd-bar button{min-height:40px;padding:0 12px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:#13221a;color:#fff;font:inherit;font-size:13px;cursor:pointer}.abd-bar button.on{background:#d9fe4e;color:#0b1214;border-color:#d9fe4e;font-weight:700}';
    st.textContent += '.abd-pick{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}.abd-pick button{display:flex;flex-direction:column;align-items:center;gap:6px;width:100%;min-height:0;margin:0;padding:0;background:transparent;border:0;box-shadow:none;color:#f3f5f4;font-family:inherit}' +
      '.abd-pick img{width:100%;aspect-ratio:224/262;object-fit:cover;border-radius:13px;border:2px solid transparent}.abd-pick button.on img{border-color:#d9fe4e}.abd-pick button.on b{color:#d9fe4e}.abd-pick b{font-size:12px}' +
      '.abd-go{width:100%;min-height:52px}.abd-chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}.abd-chips button{width:auto;min-height:0;margin:0;padding:8px 14px;border-radius:999px;border:1px solid #202527;background:#0f1213;color:#f3f5f4;font:700 12.5px/1.3 inherit;font-family:inherit;box-shadow:none}' +
      '.abd-chips button.on{background:#d9fe4e;border-color:#d9fe4e;color:#0b0e0f}.abd-others{margin-top:10px}.abd-headpic{display:block;width:100%;border-radius:14px;margin-bottom:8px}' +
      '#adam-plus .abd-stage{margin:0 0 8px}#adam-plus .abd-stage canvas{border-radius:13px;box-shadow:0 0 0 2px rgba(232,240,228,.85) inset;outline:2px solid rgba(232,240,228,.85);outline-offset:-2px}' +
      '.abd-acts{justify-content:flex-start}.abd-save{display:flex;gap:8px;margin-top:14px}.abd-save .ap-btn:first-child{flex:2;min-height:52px}.abd-save .ap-btn:last-child{flex:1}' +
      '.abd-tools{margin-top:12px}.abd-tools summary{cursor:pointer;color:#d9fe4e;font-weight:800;font-size:13px;padding:8px 0}' +
      '#adam-plus.ap-focus #abd-back,#adam-plus.ap-focus #apt-back{display:none}';
    document.head.appendChild(st);
  }

  const snap = () => { B.hist.push(JSON.stringify({ i: B.items, a: B.arrows })); if (B.hist.length > 40) B.hist.shift(); };
  const undo = () => { const s = B.hist.pop(); if (s) { const o = JSON.parse(s); B.items = o.i; B.arrows = o.a; draw(); stationList(); } };

  /* في وضع الشرح على شاشة بالعرض يُلف الملعب: أعلاه يبقى على اليسار. الإحداثيات المحفوظة لا تتغير. */
  const turned = () => { const court = byId(B.court); return !!court && B.full && window.innerWidth > window.innerHeight * 1.1 && court.h > court.w; };
  const toScreen = (x, y, w, h) => (turned() ? [y * w, (1 - x) * h] : [x * w, y * h]);
  const toCourt = (px, py, w, h) => (turned() ? [1 - py / h, px / w] : [px / w, py / h]);

  function arrowHead(g, x1, y1, x2, y2, s) {
    const d = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / d, uy = (y2 - y1) / d;
    g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - ux * s - uy * s * .5, y2 - uy * s + ux * s * .5); g.lineTo(x2 - ux * s + uy * s * .5, y2 - uy * s - ux * s * .5); g.closePath(); g.fill();
  }

  /* الملاعب المسطحة كما في التصميم المعتمد (313 إلى 320) */
  const SHORT = { football: ['كرة القدم', 'Football'], futsal: ['صالات', 'Futsal'], basketball: ['سلة', 'Basketball'], volleyball: ['طائرة', 'Volleyball'], handball: ['يد', 'Handball'], tennis: ['تنس', 'Tennis'],
    padel: ['بادل', 'Padel'], pool: ['سباحة', 'Swimming'], track: ['جري', 'Track'], badminton: ['ريشة', 'Badminton'], squash: ['إسكواش', 'Squash'], boxing: ['ملاكمة', 'Boxing'], training: ['تدريب', 'Training'] };
  const MAIN = ['football', 'futsal', 'basketball', 'volleyball', 'handball', 'tennis'];
  const GRID = ['football', 'futsal', 'basketball', 'volleyball', 'handball', 'tennis', 'padel', 'pool', 'track'];
  const PICK_AR = { football: ['كرة القدم', 'Football'], futsal: ['صالات', 'Futsal'], basketball: ['كرة السلة', 'Basketball'], volleyball: ['الكرة الطائرة', 'Volleyball'], handball: ['كرة اليد', 'Handball'], tennis: ['التنس', 'Tennis'], padel: ['البادل', 'Padel'], pool: ['حمام السباحة', 'Pool'], track: ['مضمار الجري', 'Track'] };
  const FILL = { football: '#1f6b43', futsal: '#16455f', basketball: '#7a4d25', volleyball: '#965c2d', handball: '#1c5277', tennis: '#1c5f48', padel: '#17488a', pool: '#0d5680', track: '#803326' };
  const LINEUP = {
    futsal: [[.5, .93], [.22, .72], [.78, .72], [.5, .6], [.5, .3]],
    basketball: [[.5, .42], [.2, .3], [.8, .3], [.3, .14], [.68, .14]],
    volleyball: [[.25, .6], [.5, .6], [.75, .6], [.25, .8], [.5, .8], [.75, .8]],
    handball: [[.5, .94], [.15, .72], [.33, .62], [.5, .58], [.67, .62], [.85, .72], [.5, .42]],
    tennis: [[.62, .86], [.38, .14]],
    padel: [[.3, .82], [.7, .62], [.3, .38], [.7, .18]],
    pool: [[.19, .7], [.44, .55], [.69, .4]],
    track: [[.13, .62], [.19, .5], [.25, .38]]
  };
  const lineup = (id) => (id === 'football' ? FORM['4-4-2'] : (LINEUP[id] || [])).map((q, i) => ({ t: 'a', x: q[0], y: q[1], n: i + 1 }));

  function flat(g, id, W, H) {
    const X = (v) => v * W, Y = (v) => v * H;
    const line = (x1, y1, x2, y2) => { g.beginPath(); g.moveTo(X(x1), Y(y1)); g.lineTo(X(x2), Y(y2)); g.stroke(); };
    const rect = (x1, y1, x2, y2) => g.strokeRect(X(x1), Y(y1), X(x2 - x1), Y(y2 - y1));
    const arc = (x, y, r, from, to) => { g.beginPath(); g.arc(X(x), Y(y), X(r), from, to); g.stroke(); };
    g.fillStyle = FILL[id]; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(232,240,228,.85)'; g.lineWidth = Math.max(1.2, W * .004); g.setLineDash([]);
    if (id === 'football' || id === 'futsal') {
      if (id === 'football') { rect(.04, .03, .96, .97); rect(.22, .03, .78, .18); rect(.36, .03, .64, .085); rect(.22, .82, .78, .97); rect(.36, .915, .64, .97); } else { rect(.22, 0, .78, .155); rect(.22, .845, .78, 1); }
      line(0, .5, 1, .5); arc(.5, .5, .15, 0, Math.PI * 2);
    } else if (id === 'volleyball') { rect(.09, .077, .91, .923); [.36, .5, .64].forEach((y) => line(.09, y, .91, y)); }
    else if (id === 'handball') {
      line(0, .5, 1, .5); arc(.5, 0, .335, 0, Math.PI); arc(.5, 1, .335, Math.PI, Math.PI * 2);
      g.setLineDash([X(.04), X(.03)]); arc(.5, 0, .47, 0, Math.PI); arc(.5, 1, .47, Math.PI, Math.PI * 2); g.setLineDash([]);
    } else if (id === 'tennis') { rect(.13, .058, .86, .937); line(.24, .058, .24, .937); line(.76, .058, .76, .937); line(.13, .5, .86, .5); line(.24, .277, .76, .277); line(.24, .73, .76, .73); line(.5, .277, .5, .73); }
    else if (id === 'padel') { rect(.134, .058, .862, .934); [.28, .5, .72].forEach((y) => line(.134, y, .862, y)); line(.5, .28, .5, .72); }
    else if (id === 'pool') { g.lineWidth = Math.max(3, W * .011); for (let i = 1; i < 8; i++) line(i * .125, .03, i * .125, .97); }
    else if (id === 'basketball') {
      line(0, .5, 1, .5); arc(.5, .5, .14, 0, Math.PI * 2);
      rect(.33, 0, .67, .215); rect(.33, .785, .67, 1);
      arc(.5, .215, .17, 0, Math.PI); arc(.5, .785, .17, Math.PI, Math.PI * 2);
      arc(.5, 0, .44, 0, Math.PI); arc(.5, 1, .44, Math.PI, Math.PI * 2);
    } else if (id === 'track') {
      [[.08, .045, .92, .95], [.14, .088, .86, .91], [.2, .13, .8, .87], [.26, .175, .74, .825]].forEach((r) => {
        const x = X(r[0]), y = Y(r[1]), w = X(r[2] - r[0]), h = Y(r[3] - r[1]), rad = Math.min(w, h) / 2;
        g.beginPath(); g.moveTo(x + rad, y); g.arcTo(x + w, y, x + w, y + h, rad); g.arcTo(x + w, y + h, x, y + h, rad); g.arcTo(x, y + h, x, y, rad); g.arcTo(x, y, x + w, y, rad); g.closePath(); g.stroke();
      });
    }
  }

  function draw() {
    const cv = B.cv; if (!cv || !cv.isConnected) return; const court = byId(B.court); if (!court) return;
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    const dpr = window.devicePixelRatio || 1;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = '#13221a'; g.fillRect(0, 0, w, h);
    const at = (x, y) => toScreen(x, y, w, h);
    g.save();
    const bw = turned() ? h : w, bh = turned() ? w : h;
    if (turned()) { g.translate(0, h); g.rotate(-Math.PI / 2); }
    if (court.plain) {
      for (let i = 1; i < 10; i += 2) { g.fillStyle = 'rgba(255,255,255,.03)'; g.fillRect(i * bw / 10, 0, bw / 10, bh); }
      g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1;
      for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(0, i * bh / 8); g.lineTo(bw, i * bh / 8); g.stroke(); }
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2; g.strokeRect(bw * .04, bh * .03, bw * .92, bh * .94);
    } else if (FILL[court.id]) {
      flat(g, court.id, bw, bh);
    } else {
      const im = art(court.id + '-top');
      if (im.complete && im.naturalWidth) g.drawImage(im, 0, 0, bw, bh);
    }
    g.restore();
    const R0 = Math.max(10, Math.min(w, h) * 0.035);
    const list = B.draft ? B.arrows.concat([B.draft]) : B.arrows;
    g.lineCap = 'round'; g.lineJoin = 'round';
    list.forEach((a) => {
      if (a.k === 'free') {
        if (a.pts.length < 2) return;
        g.strokeStyle = FREE; g.fillStyle = FREE; g.lineWidth = 3; g.setLineDash([]);
        const pts = a.pts.map((p) => at(p[0], p[1]));
        g.beginPath(); pts.forEach((p, i) => { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.stroke();
        const n = pts.length, end = pts[n - 1]; let j = n - 2;
        while (j > 0 && Math.hypot(end[0] - pts[j][0], end[1] - pts[j][1]) < 10) j--;
        arrowHead(g, pts[j][0], pts[j][1], end[0], end[1], 13);
        return;
      }
      const [x1, y1] = at(a.x1, a.y1), [x2, y2] = at(a.x2, a.y2); const len = Math.hypot(x2 - x1, y2 - y1); if (len < 3) return;
      g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 3; g.setLineDash(a.dash ? [8, 7] : []);
      g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2 - (x2 - x1) / len * 8, y2 - (y2 - y1) / len * 8); g.stroke(); g.setLineDash([]);
      arrowHead(g, x1, y1, x2, y2, 14);
    });
    g.textAlign = 'center'; g.textBaseline = 'middle';
    B.items.forEach((it) => {
      const [x, y] = at(it.x, it.y); g.fillStyle = TCOL[it.t] || '#fff'; g.strokeStyle = '#06100c'; g.lineWidth = 2;
      if (GEAR[it.t]) { GEAR[it.t].draw(g, x, y, R0); }
      else if (it.t === 'eq') { drawCustom(g, x, y, R0, it.s); }
      else if (it.t === 'cone') { g.beginPath(); g.moveTo(x, y - R0 * .85); g.lineTo(x + R0 * .8, y + R0 * .7); g.lineTo(x - R0 * .8, y + R0 * .7); g.closePath(); g.fill(); g.stroke(); }
      else if (it.t === 'ball') { g.beginPath(); g.arc(x, y, R0 * .55, 0, Math.PI * 2); g.fill(); g.stroke(); }
      else if (it.t === 'drill') {
        g.fillRect(x - R0, y - R0, R0 * 2, R0 * 2); g.strokeRect(x - R0, y - R0, R0 * 2, R0 * 2);
        g.fillStyle = '#0b1214'; g.font = '800 ' + Math.round(R0) + 'px system-ui,Arial'; g.fillText(String(it.n), x, y + 1);
        if (it.s) {
          const label = it.s.length > 18 ? it.s.slice(0, 17) + '…' : it.s;
          g.font = '700 ' + Math.max(11, Math.round(R0 * .85)) + 'px system-ui,Arial';
          const tw = g.measureText(label).width + 10, th = Math.max(16, R0 * 1.2);
          const lx = Math.min(w - tw / 2 - 2, Math.max(tw / 2 + 2, x)), ly = y + R0 + th / 2 + 3 > h ? y - R0 - th / 2 - 3 : y + R0 + th / 2 + 3;
          g.fillStyle = 'rgba(6,16,12,.85)'; g.fillRect(lx - tw / 2, ly - th / 2, tw, th); g.fillStyle = '#fff'; g.fillText(label, lx, ly + 1);
        }
      } else {
        g.beginPath(); g.arc(x, y, R0, 0, Math.PI * 2); g.fill(); g.stroke();
        const short = it.l && it.l.length <= 3 ? it.l : '';
        if (short || it.n != null) { g.fillStyle = it.t === 'gk' || it.t === 'a' ? '#10140a' : '#fff'; g.font = '700 ' + Math.round(R0 * .95) + 'px system-ui,Arial'; g.fillText(short || String(it.n), x, y + 1); }
        if (it.l && !short) {
          g.font = '700 ' + Math.max(11, Math.round(R0 * .85)) + 'px system-ui,Arial';
          const tw = g.measureText(it.l).width + 10, th = Math.max(16, R0 * 1.2);
          const lx = Math.min(w - tw / 2 - 2, Math.max(tw / 2 + 2, x)), ly = y + R0 + th / 2 + 3 > h ? y - R0 - th / 2 - 3 : y + R0 + th / 2 + 3;
          g.fillStyle = 'rgba(6,16,12,.85)'; g.fillRect(lx - tw / 2, ly - th / 2, tw, th); g.fillStyle = '#fff'; g.fillText(it.l, lx, ly + 1);
        }
      }
    });
  }

  /* حجم اللوحة: عرض الصفحة، ولا يزيد طولها على 75% من الشاشة؛ وفي وضع الشرح تملأ الشاشة */
  function fit() {
    const cv = B.cv; const court = byId(B.court); if (!cv || !court || !cv.isConnected) return;
    const ar = turned() ? court.h / court.w : court.w / court.h; const stage = cv.parentElement;
    let w, h;
    if (B.full) {
      const bar = stage.querySelector('.abd-bar'); h = window.innerHeight - (bar ? bar.offsetHeight : 48) - 24; w = window.innerWidth - 16;
    } else {
      w = stage.clientWidth || 320; h = window.innerHeight * .75;
    }
    w = Math.floor(Math.min(w, h * ar));
    cv.style.width = w + 'px'; cv.style.height = Math.floor(w / ar) + 'px';
    draw();
  }

  /* في وضع الشرح تنتقل اللوحة إلى body حتى تغطي شريط التطبيق السفلي، ثم ترجع مكانها */
  let home = null;
  function restore() {
    const stage = document.querySelector('.abd-stage.abd-full'); if (!stage) return;
    stage.classList.remove('abd-full');
    if (home && home.isConnected) home.replaceWith(stage); else stage.remove();
    home = null;
  }
  function setFull(on) {
    B.full = on; const stage = B.cv && B.cv.parentElement; if (!stage) return;
    if (on) {
      home = document.createElement('div'); stage.before(home);
      stage.setAttribute('dir', document.documentElement.dir || 'rtl');
      stage.classList.add('abd-full'); document.body.appendChild(stage);
    } else restore();
    if (on && (B.tool === 'a' || B.tool === 'b' || B.tool === 'gk' || B.tool === 'cone' || B.tool === 'ball' || B.tool === 'drill')) B.tool = 'move';
    markTools(); fit();
  }
  const markTools = () => $$('[data-bl]').forEach((b) => b.classList.toggle('on', b.dataset.bl === B.tool));
  const keyClose = (e) => { if (e.key === 'Escape' && B.full) setFull(false); };
  let listening = false;
  function listen() {
    if (listening) return; listening = true;
    window.addEventListener('resize', fit); document.addEventListener('keydown', keyClose);
  }

  const distToSeg = (px, py, x1, y1, x2, y2) => { const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1e-9; let t = ((px - x1) * dx + (py - y1) * dy) / l2; t = Math.max(0, Math.min(1, t)); return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy)); };

  function wireCanvas(cv) {
    const clamp = (v) => Math.max(0, Math.min(1, v));
    const pos = (e) => { const r = cv.getBoundingClientRect(); const q = toCourt(e.clientX - r.left, e.clientY - r.top, r.width, r.height); return [clamp(q[0]), clamp(q[1]), r]; };
    const px = (x, y, r) => toScreen(x, y, r.width, r.height);
    const gap = (a, b, r) => { const p = px(a[0], a[1], r), q = px(b[0], b[1], r); return Math.hypot(p[0] - q[0], p[1] - q[1]); };
    const hit = (x, y, r) => { const rad = Math.max(16, Math.min(r.width, r.height) * .05); for (let i = B.items.length - 1; i >= 0; i--) { if (gap([B.items[i].x, B.items[i].y], [x, y], r) <= rad) return i; } return -1; };
    const hitLine = (x, y, r) => B.arrows.findIndex((a) => {
      const pts = (a.k === 'free' ? a.pts : [[a.x1, a.y1], [a.x2, a.y2]]).map((p) => px(p[0], p[1], r)), me = px(x, y, r);
      for (let i = 1; i < pts.length; i++) if (distToSeg(me[0], me[1], pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]) < 14) return true;
      return false;
    });
    cv.addEventListener('pointerdown', (e) => {
      e.preventDefault(); const q = pos(e), r = q[2], x = q[0], y = q[1]; try { cv.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ }
      if (B.tool === 'move') { const i = hit(x, y, r); if (i >= 0) { snap(); B.drag = i; } }
      else if (B.tool === 'label') { const i = hit(x, y, r); const it = B.items[i]; if (it && (it.t === 'a' || it.t === 'b' || it.t === 'gk')) { snap(); it.l = B.label || ''; if (!it.l) delete it.l; } }
      else if (B.tool === 'arrow' || B.tool === 'dash') B.draft = { k: 'arrow', x1: x, y1: y, x2: x, y2: y, dash: B.tool === 'dash' };
      else if (B.tool === 'free') B.draft = { k: 'free', pts: [[x, y]] };
      else if (B.tool === 'erase') {
        const i = hit(x, y, r);
        if (i >= 0) { snap(); B.items.splice(i, 1); }
        else { const j = hitLine(x, y, r); if (j >= 0) { snap(); B.arrows.splice(j, 1); } }
        stationList();
      } else {
        snap(); const t = B.tool; const it = { t: t, x: x, y: y };
        if (t === 'a' || t === 'b' || t === 'gk' || t === 'drill') it.n = B.items.reduce((m, z) => (z.t === t ? Math.max(m, z.n || 0) : m), 0) + 1;
        if (t === 'drill') it.s = B.drill.trim().slice(0, 40);
        if (t.indexOf('eq:') === 0) { it.t = 'eq'; it.s = t.slice(3); }
        B.items.push(it); if (t === 'drill') stationList();
      }
      draw();
    });
    cv.addEventListener('pointermove', (e) => {
      const q = pos(e);
      if (B.drag != null && B.items[B.drag]) { B.items[B.drag].x = q[0]; B.items[B.drag].y = q[1]; draw(); }
      else if (B.draft && B.draft.k === 'free') {
        const last = B.draft.pts[B.draft.pts.length - 1];
        if (gap(last, q, q[2]) > 4 && B.draft.pts.length < 300) { B.draft.pts.push([Math.round(q[0] * 1000) / 1000, Math.round(q[1] * 1000) / 1000]); draw(); }
      } else if (B.draft) { B.draft.x2 = q[0]; B.draft.y2 = q[1]; draw(); }
    });
    const up = () => {
      const d = B.draft;
      if (d) {
        const long = d.k === 'free' ? d.pts.length > 2 : Math.hypot(d.x2 - d.x1, d.y2 - d.y1) > 0.02;
        if (long) { snap(); B.arrows.push(d); }
        B.draft = null;
      }
      B.drag = null; draw();
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  }

  function stationList() {
    const box = document.getElementById('abd-stations'); if (!box) return;
    const st = B.items.filter((z) => z.t === 'drill').sort((a, b) => a.n - b.n);
    box.innerHTML = st.length ? '<div class="ap-sec"><b>' + esc(L('توزيع التمارين', 'Drill stations')) + '</b></div><div class="ap-card">' + st.map((z) => '<div class="ap-food"><span><b>' + z.n + '.</b> ' + esc(z.s || L('محطة', 'Station')) + '</span></div>').join('') + '</div>' : '';
  }

  const nameOf = (x) => L(x.ar, x.en);
  const short = (id) => L(SHORT[id][0], SHORT[id][1]);
  const clone = (v) => JSON.parse(JSON.stringify(v));
  const memo = {};
  const focus = (body) => { const ov = body.closest('#adam-plus'); if (ov) ov.classList.add('ap-focus'); };

  /* فتح ملعب: آخر ترتيب له في هذه الجلسة، وإلا الترتيب الأساسي */
  function openCourt(id) {
    if (B.court) memo[B.court] = { items: B.items, arrows: B.arrows, name: B.name };
    const m = memo[id];
    B.court = id; B.info = ''; B.note = ''; B.items = m ? m.items : lineup(id); B.arrows = m ? m.arrows : []; B.name = m ? m.name : ''; B.hist = []; B.tool = 'move'; B.more = false;
  }

  function viewPicker(body) {
    const p = k.P();
    const pick = B.pick || 'football';
    let h = k.back() + '<div class="ap-guide abd-head"><h2>' + esc(L('اختر الملعب', 'Pick a court')) + '</h2><p>' + esc(L('كل رياضة بملعبها، وترسم عليه خطتك.', 'Every sport has its court; draw your plan on it.')) + '</p></div>';
    h += '<div class="abd-pick">' + GRID.map((id) => '<button type="button" data-court="' + id + '" class="' + (id === pick ? 'on' : '') + '" aria-pressed="' + (id === pick) + '"><img src="assets/c/court-' + id + '.webp" alt="" aria-hidden="true"><b>' + esc(L(PICK_AR[id][0], PICK_AR[id][1])) + '</b></button>').join('') + '</div>';
    h += '<div class="ap-actions"><button type="button" class="ap-btn abd-go" id="abd-open">' + esc(L('افتح الملعب', 'Open the court')) + '</button></div>';
    h += '<div class="abd-chips abd-others">' + ['badminton', 'squash', 'boxing', 'training'].map((id) => '<button type="button" data-now="' + id + '">' + esc(nameOf(byId(id))) + '</button>').join('') + '</div>';
    if (p.boards.length) h += '<div class="ap-sec"><b>' + esc(L('لوحاتك المحفوظة', 'Saved boards')) + '</b></div><div class="ap-card">' + p.boards.map((b, i) => '<div class="ap-food"><span>' + esc(b.name) + ' <small class="mu">' + esc(nameOf(byId(courtOf(b)) || COURTS[0])) + ' · ' + esc(b.d) + '</small></span><button type="button" class="ap-btn small ghost" data-bld="' + i + '">' + esc(L('افتح', 'Open')) + '</button><button type="button" class="ap-x" data-bdel="' + i + '" aria-label="' + esc(L('احذف', 'Delete')) + '"></button></div>').join('') + '</div>';
    body.innerHTML = h; k.wireBack(body); focus(body);
    $$('[data-court]', body).forEach((b) => b.addEventListener('click', () => { B.pick = b.dataset.court; $$('[data-court]', body).forEach((x) => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); }); }));
    $('#abd-open', body).addEventListener('click', () => { openCourt(B.pick || 'football'); c.draw(); body.scrollTop = 0; });
    $$('[data-now]', body).forEach((b) => b.addEventListener('click', () => { openCourt(b.dataset.now); c.draw(); body.scrollTop = 0; }));
    $$('[data-bld]', body).forEach((b) => b.addEventListener('click', () => { const s = p.boards[Number(b.dataset.bld)]; if (!s) return; B.court = courtOf(s); B.items = clone(s.items || []); B.arrows = clone(s.arrows || []); B.name = s.name; B.hist = []; B.tool = 'move'; c.draw(); }));
    $$('[data-bdel]', body).forEach((b) => b.addEventListener('click', () => { p.boards.splice(Number(b.dataset.bdel), 1); c.persist(); c.draw(); }));
  }

  /* دريل جاهز من برامج الفرق: اللاعبين والأقماع والأسهم على الملعب */
  function loadDrill(id) {
    const d = TEAM_DRILLS[id]; if (!d) return;
    if (B.court !== d.court) openCourt(d.court);
    B.hist = []; B.items = clone(d.items); B.arrows = clone(d.arrows); B.name = L(d.ar, d.en).slice(0, 40); B.info = id; B.tool = 'move';
  }

  function view(body) {
    css(); const p = k.P(); p.boards = Array.isArray(p.boards) ? p.boards : [];
    if (window.adamBoardPreset) { loadDrill(window.adamBoardPreset); window.adamBoardPreset = null; }
    B.full = false; home = null; restore(); listen();
    const court = byId(B.court);
    if (!court) { B.cv = null; return viewPicker(body); }
    const who = court.who || ['لاعب', 'Player'];
    const tools = [['move', L('تحريك', 'Move')], ['a', L(who[0], who[1])], ['b', L('منافس', 'Opponent')]];
    if (court.gk) tools.push(['gk', L('حارس', 'Goalkeeper')]);
    tools.push(['cone', L('قمع', 'Cone')]);
    if (court.ball) tools.push(['ball', L(court.ballAr || 'كرة', court.ballEn || 'Ball')]);
    tools.push(['drill', L('محطة تمرين', 'Drill station')], ['arrow', L('حركة', 'Run')], ['dash', L('تمريرة', 'Pass')], ['free', L('خط حر', 'Free line')], ['erase', L('مسح', 'Erase')]);
    const gear = Object.keys(GEAR).map((id) => [id, L(GEAR[id].ar, GEAR[id].en)]).concat((p.gear || []).map((n) => ['eq:' + n, n]));
    if (!tools.concat(gear).some((t) => t[0] === B.tool)) B.tool = 'move';
    const chips = (list) => list.map((t) => '<button type="button" class="' + (B.tool === t[0] ? 'on' : '') + '" data-bl="' + t[0] + '">' + esc(t[1]) + '</button>').join('');

    const extra = MAIN.indexOf(court.id) < 0;
    const sport = (id) => '<button type="button" class="' + (court.id === id ? 'on' : '') + '" data-sport="' + id + '">' + esc(short(id)) + '</button>';
    let h = '<button type="button" class="ap-btn small ghost" id="abd-back">' + esc(L('رجوع للملاعب', 'Back to courts')) + '</button>';
    h += '<div class="ap-guide abd-head"><h2>' + esc(L('لوحة التكتيك', 'Tactics board')) + '</h2></div>';
    h += '<div class="abd-chips">' + MAIN.map(sport).join('') + '<button type="button" id="abd-more" class="' + (extra ? 'on' : '') + '">' + esc(L('المزيد', 'More')) + '</button>' +
      (B.more ? ['padel', 'pool', 'track', 'badminton', 'squash', 'boxing', 'training'].map(sport).join('') : '') + '</div>';
    if (court.head) h += '<img class="abd-headpic" src="assets/c/court-' + court.id + '-head.webp" alt="" aria-hidden="true">';
    h += '<div class="abd-stage"><canvas id="abd-cv" role="img" aria-label="' + esc(nameOf(court)) + '"></canvas><div class="abd-bar">' + chips([['move', L('تحريك', 'Move')], ['arrow', L('حركة', 'Run')], ['dash', L('تمريرة', 'Pass')], ['free', L('خط حر', 'Free line')], ['erase', L('مسح', 'Erase')]]) + '<button type="button" id="abd-fundo">' + esc(L('تراجع', 'Undo')) + '</button><button type="button" id="abd-exit">' + esc(L('إنهاء الشرح', 'Close')) + '</button></div></div>';
    const ready = Object.keys(TEAM_DRILLS).filter((id) => TEAM_DRILLS[id].court === court.id);
    const mine = p.boards.map((b2, i) => ({ b: b2, i: i })).filter((x) => x.b.cat && courtOf(x.b) === court.id);
    const info = TEAM_DRILLS[B.info];
    if (info && info.court === court.id) h += '<div class="ap-card"><b>' + esc(L(info.ar, info.en)) + '</b><p class="ap-note">' + esc(L(info.how.ar, info.how.en)) + '</p></div>';
    else if (B.note) h += '<div class="ap-card"><b>' + esc(B.name) + '</b><p class="ap-note">' + esc(B.note) + '</p></div>';
    h += '<div class="ap-sec"><b>' + esc(L('الأدوات على الملعب', 'Equipment')) + '</b></div><div class="abd-chips">' + chips([['move', L('تحريك', 'Move')], ['cone', L('قمع', 'Cone')]].concat(court.ball ? [['ball', L(court.ballAr || 'كرة', court.ballEn || 'Ball')]] : [], gear, [['erase', L('مسح', 'Erase')]])) + '</div>';
    h += '<div class="ap-actions"><input id="abd-gn" type="text" maxlength="14" placeholder="' + esc(L('أداة جديدة، مثل: كرة سويسرية', 'New equipment, e.g. swiss ball')) + '"><button type="button" class="ap-btn small ghost" id="abd-gadd">' + esc(L('أضف أداة', 'Add equipment')) + '</button></div>';
    if (ready.length || mine.length) {
      const cats = DRILL_CATS.filter((x) => ready.some((id) => TEAM_DRILLS[id].cat === x[0]) || mine.some((m) => m.b.cat === x[0]));
      if (!cats.some((x) => x[0] === B.dcat)) B.dcat = cats.length ? cats[0][0] : '';
      h += '<div class="ap-sec"><b>' + esc(L('مكتبة الدريلات', 'Drill library')) + '</b></div><div class="abd-chips">' + cats.map((x) => '<button type="button" data-dcat="' + x[0] + '" class="' + (B.dcat === x[0] ? 'on' : '') + '">' + esc(L(x[1], x[2])) + '</button>').join('') + '</div>';
      h += '<div class="ap-card">' + ready.filter((id) => TEAM_DRILLS[id].cat === B.dcat).map((id) => '<div class="ap-food"><span>' + esc(L(TEAM_DRILLS[id].ar, TEAM_DRILLS[id].en)) + '</span><button type="button" class="ap-btn small ghost" data-tdrill="' + id + '">' + esc(L('ارسمه', 'Draw')) + '</button></div>').join('') +
        mine.filter((m) => m.b.cat === B.dcat).map((m) => '<div class="ap-food"><span>' + esc(m.b.name) + ' <small class="mu">' + esc(L('من إضافتك', 'yours')) + '</small></span><button type="button" class="ap-btn small ghost" data-mdrill="' + m.i + '">' + esc(L('ارسمه', 'Draw')) + '</button></div>').join('') + '</div>';
    }
    h += '<div class="abd-chips abd-acts"><button type="button" id="abd-addp">+ ' + esc(L(who[0], who[1])) + '</button><button type="button" id="abd-addb">+ ' + esc(L('منافس', 'Opponent')) + '</button><button type="button" id="abd-addc">+ ' + esc(L('قمع', 'Cone')) + '</button><button type="button" data-bl="arrow" class="' + (B.tool === 'arrow' ? 'on' : '') + '">+ ' + esc(L('سهم', 'Arrow')) + '</button><button type="button" id="abd-undo">' + esc(L('تراجع', 'Undo')) + '</button></div>';
    h += '<div class="ap-actions abd-save"><button type="button" class="ap-btn" id="abd-bs">' + esc(L('احفظ', 'Save')) + '</button><button type="button" class="ap-btn ghost" id="abd-be">' + esc(L('صدّر صورة', 'Export image')) + '</button></div>';
    h += '<details class="abd-tools"' + (B.toolsOpen ? ' open' : '') + '><summary>' + esc(L('أدوات الشرح والتمارين', 'Coaching tools')) + '</summary>';
    h += '<div class="ap-chips">' + chips(tools) + '</div>';
    h += '<div class="ap-card abd-labelbox"><label>' + esc(L('اسم أو رقم أو رمز للاعب', 'Name, number or symbol for a player')) + '<input id="abd-label" type="text" maxlength="12" value="' + esc(B.label || '') + '" placeholder="' + esc(L('اكتب ثم المس اللاعب', 'Type, then tap a player')) + '"></label></div>';
    h += '<div class="ap-card" id="abd-drillbox"' + (B.tool === 'drill' ? '' : ' hidden') + '><label>' + esc(L('اسم التمرين للمحطة', 'Drill for this station')) + '<input id="abd-drill" type="text" maxlength="40" value="' + esc(B.drill) + '" placeholder="' + esc(L('مثلًا: مراوغة بين الأقماع', 'e.g. dribbling through cones')) + '"></label><p class="ap-note">' + esc(L('اكتب التمرين ثم المس مكان المحطة على الملعب.', 'Type the drill, then tap where the station goes.')) + '</p></div>';
    h += '<div class="ap-actions"><button type="button" class="ap-btn ghost" id="abd-full">' + esc(L('وضع الشرح (ملء الشاشة)', 'Explain (full screen)')) + '</button></div>';
    h += '<div class="ap-chips">' + (court.id === 'football' ? Object.keys(FORM).map((f) => '<button type="button" data-bf="' + f + '"><bdi dir="ltr">' + f + '</bdi></button>').join('') : '') + '<button type="button" id="abd-clr">' + esc(L('امسح الكل', 'Clear all')) + '</button></div>';
    h += '<div class="ap-card"><label>' + esc(L('اسم التمرين أو الخطة', 'Drill or play name')) + '<input id="abd-bn" type="text" maxlength="40" value="' + esc(B.name) + '"></label><label>' + esc(L('أضفه إلى مكتبتك تحت', 'Add to your library under')) + '<select id="abd-cat"><option value="">' + esc(L('لوحة محفوظة فقط', 'Saved board only')) + '</option>' + DRILL_CATS.map((x) => '<option value="' + x[0] + '">' + esc(L(x[1], x[2])) + '</option>').join('') + '</select></label><label>' + esc(L('طريقة الأداء', 'How to run it')) + '<textarea id="abd-note" maxlength="200" rows="2"></textarea></label></div></details>';
    h += '<div id="abd-stations"></div>';
    body.innerHTML = h; focus(body);

    $('#abd-back', body).addEventListener('click', () => { memo[B.court] = { items: B.items, arrows: B.arrows, name: B.name }; B.pick = GRID.indexOf(B.court) < 0 ? 'football' : B.court; B.court = ''; B.items = []; B.arrows = []; B.hist = []; B.name = ''; c.draw(); });
    $$('[data-sport]', body).forEach((b) => b.addEventListener('click', () => { if (b.dataset.sport !== B.court) { openCourt(b.dataset.sport); c.draw(); } }));
    $('#abd-more', body).addEventListener('click', () => { B.more = !B.more; c.draw(); });
    $('.abd-tools', body).addEventListener('toggle', (e) => { B.toolsOpen = e.target.open; });
    const add = (t) => { snap(); const it = { t: t, x: t === 'a' ? .5 : .4, y: t === 'b' ? .4 : .5 }; if (t === 'a' || t === 'b') it.n = B.items.reduce((m, z) => (z.t === t ? Math.max(m, z.n || 0) : m), 0) + 1; while (B.items.some((z) => Math.abs(z.x - it.x) < .06 && Math.abs(z.y - it.y) < .06)) it.x = it.x > .92 ? .08 : it.x + .08; B.items.push(it); B.tool = 'move'; markTools(); draw(); };
    $('#abd-addp', body).addEventListener('click', () => add('a'));
    $('#abd-addc', body).addEventListener('click', () => add('cone'));
    $('#abd-addb', body).addEventListener('click', () => add('b'));
    $('#abd-label', body).addEventListener('input', (e) => { B.label = e.target.value.trim().slice(0, 12); B.tool = 'label'; markTools(); });
    const cv = $('#abd-cv', body); B.cv = cv; wireCanvas(cv);
    requestAnimationFrame(fit); try { new ResizeObserver(() => { if (!B.full) fit(); }).observe(cv.parentElement); } catch (e) { /* ignore */ }
    stationList();
    $$('[data-tdrill]', body).forEach((b) => b.addEventListener('click', () => { loadDrill(b.dataset.tdrill); c.draw(); }));
    $$('[data-mdrill]', body).forEach((b) => b.addEventListener('click', () => { const s2 = p.boards[Number(b.dataset.mdrill)]; if (!s2) return; B.items = clone(s2.items || []); B.arrows = clone(s2.arrows || []); B.name = s2.name; B.note = s2.note || ''; B.info = ''; B.hist = []; B.tool = 'move'; c.draw(); }));
    $$('[data-dcat]', body).forEach((b) => b.addEventListener('click', () => { B.dcat = b.dataset.dcat; c.draw(); }));
    $('#abd-gadd', body).addEventListener('click', () => { const n = $('#abd-gn', body).value.trim().slice(0, 14); if (!n) return; p.gear = p.gear || []; if (p.gear.indexOf(n) < 0 && p.gear.length < 20) { p.gear.push(n); c.persist(); } B.tool = 'eq:' + n; c.draw(); });
    $$('[data-bl]', body).forEach((b) => b.addEventListener('click', () => { B.tool = b.dataset.bl; markTools(); const d = $('#abd-drillbox', body); if (d) d.hidden = B.tool !== 'drill'; }));
    $('#abd-drill', body).addEventListener('input', (e) => { B.drill = e.target.value; });
    $('#abd-full', body).addEventListener('click', () => setFull(true));
    $('#abd-exit', body).addEventListener('click', () => setFull(false));
    $('#abd-fundo', body).addEventListener('click', undo);
    $('#abd-undo', body).addEventListener('click', undo);
    $('#abd-clr', body).addEventListener('click', () => { snap(); B.items = []; B.arrows = []; draw(); stationList(); });
    $$('[data-bf]', body).forEach((b) => b.addEventListener('click', () => {
      snap(); B.items = B.items.filter((z) => z.t !== 'a' && z.t !== 'gk');
      FORM[b.dataset.bf].forEach((q, i) => B.items.push(q[2] === 'gk' ? { t: 'gk', x: q[0], y: q[1], n: 1 } : { t: 'a', x: q[0], y: q[1], n: i + 1 })); draw();
    }));
    $('#abd-bn', body).addEventListener('input', (e) => { B.name = e.target.value; });
    $('#abd-bs', body).addEventListener('click', () => {
      const name = ($('#abd-bn', body).value || '').trim().slice(0, 40) || nameOf(court);
      p.boards.unshift({ id: 'b' + Date.now(), cat: $('#abd-cat', body).value, note: $('#abd-note', body).value.trim().slice(0, 200), name: name, d: c.stamp(), court: B.court, items: JSON.parse(JSON.stringify(B.items)), arrows: JSON.parse(JSON.stringify(B.arrows)) });
      if (JSON.stringify(p.boards).length > 150000 || p.boards.length > 40) {
        if (p.boards.length > 40) p.boards.pop(); else { p.boards.shift(); c.toast(L('امتلأت المساحة، احذف لوحات قديمة', 'Storage is full, delete older boards')); return; }
      }
      c.persist(); c.toast(L('تم الحفظ', 'Saved'));
    });
    $('#abd-be', body).addEventListener('click', () => {
      draw(); cv.toBlob(async (blob) => {
        if (!blob) return; const file = new File([blob], 'adam-board.png', { type: 'image/png' });
        try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'ADAM' }); return; } } catch (e) { return; }
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'adam-board.png'; document.body.appendChild(a); a.click(); a.remove();
      }, 'image/png');
    });
  }

  /* مغادرة الأداة: اخرج من وضع ملء الشاشة */
  function leave() { B.full = false; restore(); }
  return { view: view, leave: leave };
}
