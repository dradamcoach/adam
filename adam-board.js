// لوحة الملاعب: المدرب يختار الملعب من صورته المجسمة، ثم يشرح على رسمه من فوق:
// لاعبين وأقماع ومحطات تمارين وأسهم وخط حر، مع وضع شرح بملء الشاشة وحفظ وتصدير صورة.
// كل شيء على الجهاز؛ اللوحات المحفوظة في حالة ADAM+ (plus.boards) مثل باقي الأدوات.
const ART = 'assets/courts/';

export function createBoard(k) {
  const L = k.L, esc = k.esc, c = k.c;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  // ar/en: الاسم، w×h: أبعاد صورة الملعب من فوق (طولي)
  const COURTS = [
    { id: 'football', ar: 'ملعب كرة القدم', en: 'Football pitch', card: 'football-3d', w: 988, h: 1500, ball: true, gk: true },
    { id: 'basketball', ar: 'ملعب كرة السلة', en: 'Basketball court', card: 'basketball-3d', w: 869, h: 1500, ball: true },
    { id: 'handball', ar: 'ملعب كرة اليد', en: 'Handball court', card: 'handball-3d', w: 800, h: 1500, ball: true, gk: true },
    { id: 'volleyball', ar: 'ملعب الكرة الطائرة', en: 'Volleyball court', card: 'volleyball-3d', w: 819, h: 1500, ball: true },
    { id: 'padel', ar: 'ملعب البادل', en: 'Padel court', card: 'padel-3d', w: 850, h: 1500, ball: true },
    { id: 'tennis', ar: 'ملعب التنس', en: 'Tennis court', card: 'tennis-3d', w: 767, h: 1500, ball: true },
    { id: 'badminton', ar: 'ملعب الريشة الطائرة', en: 'Badminton court', card: 'badminton-3d', w: 759, h: 1500, ball: true, ballAr: 'ريشة', ballEn: 'Shuttle' },
    { id: 'squash', ar: 'ملعب الإسكواش', en: 'Squash court', card: 'squash-3d', w: 1032, h: 1500, ball: true },
    { id: 'boxing', ar: 'حلبة الملاكمة', en: 'Boxing ring', card: 'boxing-3d', w: 1500, h: 1500, who: ['ملاكم', 'Boxer'] },
    { id: 'pool', ar: 'حمام السباحة', en: 'Swimming pool', card: 'pool-3d', w: 819, h: 1500, who: ['سباح', 'Swimmer'] },
    { id: 'track', ar: 'مضمار الجري', en: 'Running track', card: 'track-3d', w: 800, h: 1500, who: ['عدّاء', 'Runner'] },
    { id: 'training', ar: 'مساحة تدريب', en: 'Training area', card: 'training-3d', w: 1000, h: 1300, ball: true, plain: true }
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
  const TCOL = { a: '#3b82f6', b: '#e5484d', gk: '#f5c542', cone: '#ff8a3d', ball: '#ffffff', drill: '#d9fe4e' };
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
      if (it.t === 'cone') { g.beginPath(); g.moveTo(x, y - R0 * .85); g.lineTo(x + R0 * .8, y + R0 * .7); g.lineTo(x - R0 * .8, y + R0 * .7); g.closePath(); g.fill(); g.stroke(); }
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
        if (it.n != null) { g.fillStyle = it.t === 'gk' ? '#1a1a1a' : '#fff'; g.font = '700 ' + Math.round(R0 * .95) + 'px system-ui,Arial'; g.fillText(String(it.n), x, y + 1); }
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

  function viewPicker(body) {
    const p = k.P();
    let h = k.back() + '<div class="ap-sec"><b>' + esc(L('لوحة الملاعب', 'Court board')) + '</b></div><div class="ap-note">' + esc(L('اختر الملعب، ثم وزّع اللاعبين والأقماع والتمارين وارسم الحركة.', 'Pick a court, then place players, cones and drills and draw the movement.')) + '</div>';
    h += '<div class="abd-grid">' + COURTS.map((x) => '<button type="button" class="abd-court" data-court="' + x.id + '"><img class="' + (/-top$/.test(x.card) ? 'flat' : '') + '" src="' + ART + x.card + '.webp" alt="" loading="lazy"><b>' + esc(nameOf(x)) + '</b></button>').join('') + '</div>';
    if (p.boards.length) h += '<div class="ap-sec"><b>' + esc(L('لوحاتك المحفوظة', 'Saved boards')) + '</b></div><div class="ap-card">' + p.boards.map((b, i) => '<div class="ap-food"><span>' + esc(b.name) + ' <small class="mu">' + esc(nameOf(byId(courtOf(b)) || COURTS[0])) + ' · ' + esc(b.d) + '</small></span><button type="button" class="ap-btn small ghost" data-bld="' + i + '">' + esc(L('افتح', 'Open')) + '</button><button type="button" class="ap-x" data-bdel="' + i + '" aria-label="' + esc(L('احذف', 'Delete')) + '"></button></div>').join('') + '</div>';
    body.innerHTML = h; k.wireBack(body);
    $$('[data-court]', body).forEach((b) => b.addEventListener('click', () => { if (B.court !== b.dataset.court) { B.court = b.dataset.court; B.items = []; B.arrows = []; B.hist = []; B.name = ''; } B.tool = 'move'; c.draw(); }));
    $$('[data-bld]', body).forEach((b) => b.addEventListener('click', () => { const s = p.boards[Number(b.dataset.bld)]; if (!s) return; B.court = courtOf(s); B.items = JSON.parse(JSON.stringify(s.items || [])); B.arrows = JSON.parse(JSON.stringify(s.arrows || [])); B.name = s.name; B.hist = []; B.tool = 'move'; c.draw(); }));
    $$('[data-bdel]', body).forEach((b) => b.addEventListener('click', () => { p.boards.splice(Number(b.dataset.bdel), 1); c.persist(); c.draw(); }));
  }

  function view(body) {
    css(); const p = k.P(); p.boards = Array.isArray(p.boards) ? p.boards : [];
    B.full = false; home = null; restore(); listen();
    const court = byId(B.court);
    if (!court) { B.cv = null; return viewPicker(body); }
    const who = court.who || ['لاعب', 'Player'];
    const tools = [['move', L('تحريك', 'Move')], ['a', L(who[0] + ' أزرق', 'Blue ' + who[1].toLowerCase())], ['b', L(who[0] + ' أحمر', 'Red ' + who[1].toLowerCase())]];
    if (court.gk) tools.push(['gk', L('حارس', 'Goalkeeper')]);
    tools.push(['cone', L('قمع', 'Cone')]);
    if (court.ball) tools.push(['ball', L(court.ballAr || 'كرة', court.ballEn || 'Ball')]);
    tools.push(['drill', L('محطة تمرين', 'Drill station')], ['arrow', L('حركة', 'Run')], ['dash', L('تمريرة', 'Pass')], ['free', L('خط حر', 'Free line')], ['erase', L('مسح', 'Erase')]);
    if (!tools.some((t) => t[0] === B.tool)) B.tool = 'move';
    const chips = (list) => list.map((t) => '<button type="button" class="' + (B.tool === t[0] ? 'on' : '') + '" data-bl="' + t[0] + '">' + esc(t[1]) + '</button>').join('');

    let h = '<button type="button" class="ap-btn small ghost" id="abd-back">' + esc(L('رجوع للملاعب', 'Back to courts')) + '</button>';
    h += '<div class="ap-sec"><b>' + esc(nameOf(court)) + '</b></div>';
    h += '<div class="ap-chips">' + chips(tools) + '</div>';
    h += '<div class="ap-card" id="abd-drillbox"' + (B.tool === 'drill' ? '' : ' hidden') + '><label>' + esc(L('اسم التمرين للمحطة', 'Drill for this station')) + '<input id="abd-drill" type="text" maxlength="40" value="' + esc(B.drill) + '" placeholder="' + esc(L('مثلًا: مراوغة بين الأقماع', 'e.g. dribbling through cones')) + '"></label><p class="ap-note">' + esc(L('اكتب التمرين ثم المس مكان المحطة على الملعب.', 'Type the drill, then tap where the station goes.')) + '</p></div>';
    h += '<div class="abd-stage"><canvas id="abd-cv" role="img" aria-label="' + esc(nameOf(court)) + '"></canvas><div class="abd-bar">' + chips([['move', L('تحريك', 'Move')], ['arrow', L('حركة', 'Run')], ['dash', L('تمريرة', 'Pass')], ['free', L('خط حر', 'Free line')], ['erase', L('مسح', 'Erase')]]) + '<button type="button" id="abd-fundo">' + esc(L('تراجع', 'Undo')) + '</button><button type="button" id="abd-exit">' + esc(L('إنهاء الشرح', 'Close')) + '</button></div></div>';
    h += '<div class="ap-actions"><button type="button" class="ap-btn" id="abd-full">' + esc(L('وضع الشرح (ملء الشاشة)', 'Explain (full screen)')) + '</button></div>';
    h += '<div class="ap-chips">' + (court.id === 'football' ? Object.keys(FORM).map((f) => '<button type="button" data-bf="' + f + '"><bdi dir="ltr">' + f + '</bdi></button>').join('') : '') + '<button type="button" id="abd-undo">' + esc(L('تراجع', 'Undo')) + '</button><button type="button" id="abd-clr">' + esc(L('امسح الكل', 'Clear all')) + '</button></div>';
    h += '<div id="abd-stations"></div>';
    h += '<div class="ap-card"><label>' + esc(L('اسم التمرين أو الخطة', 'Drill or play name')) + '<input id="abd-bn" type="text" maxlength="40" value="' + esc(B.name) + '"></label><div class="ap-actions"><button type="button" class="ap-btn" id="abd-bs">' + esc(L('احفظ', 'Save')) + '</button><button type="button" class="ap-btn ghost" id="abd-be">' + esc(L('صدّر صورة', 'Export image')) + '</button></div></div>';
    body.innerHTML = h;

    $('#abd-back', body).addEventListener('click', () => { B.court = ''; B.items = []; B.arrows = []; B.hist = []; B.name = ''; c.draw(); });
    const cv = $('#abd-cv', body); B.cv = cv; wireCanvas(cv);
    requestAnimationFrame(fit); try { new ResizeObserver(() => { if (!B.full) fit(); }).observe(cv.parentElement); } catch (e) { /* ignore */ }
    stationList();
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
      p.boards.unshift({ id: 'b' + Date.now(), name: name, d: c.stamp(), court: B.court, items: JSON.parse(JSON.stringify(B.items)), arrows: JSON.parse(JSON.stringify(B.arrows)) });
      if (JSON.stringify(p.boards).length > 150000 || p.boards.length > 20) {
        if (p.boards.length > 20) p.boards.pop(); else { p.boards.shift(); c.toast(L('امتلأت المساحة، احذف لوحات قديمة', 'Storage is full, delete older boards')); return; }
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
