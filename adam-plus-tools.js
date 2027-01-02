import { greenHex } from './features/green.js?v=1';
import { SPORTS, SPORT_GROUPS } from './sports.js';
import { detectEnabled, setDetect } from './features/activity-detect.js?v=53';
import { createBoard } from './adam-board.js?v=8';
// ADAM+ — Tools tab: plate calculator, lift log with PR alerts / progression hints / weekly sets per muscle,
// GPS run tracker with splits + pace/race calculators, video analysis (slow motion, frame step, lines, angles, side by side)
// and a tactics board. Everything runs on the device; data lives in the ADAM+ state (plus.*) like the rest of ADAM+.
// Numbers are estimates from common formulas (Epley, Riegel) and general training guidance, not medical advice.
export function createTools(c) {
  const L = c.L, esc = c.esc;
  const P = () => c.plus();
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const S = { sec: 'menu', lift: { ex: '', mu: 'chest' }, vid: null };
  const num = (v) => { const n = Number(String(v == null ? '' : v).replace(',', '.')); return isFinite(n) ? n : NaN; };
  const r1 = (n) => Math.round(n * 10) / 10;
  const mmss = (sec) => { sec = Math.max(0, Math.round(sec)); const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60; return (h ? h + ':' + String(m).padStart(2, '0') : String(m)) + ':' + String(s).padStart(2, '0'); };

  function css() {
    if (document.getElementById('apt-css')) return;
    const st = document.createElement('style'); st.id = 'apt-css';
    st.textContent = '.apt-hero{display:block;width:100%;border-radius:16px;margin:0 0 4px}.apt-chips{margin:10px 0 0}.apt-fields{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin:10px 0 0}.apt-fields.two{grid-template-columns:1fr 1fr}.apt-field{display:block;margin:0;background:#0f1213;border:1px solid #202527;border-radius:14px;padding:8px 12px;font-size:11.5px;color:#8b9496;text-align:start;min-width:0}.apt-field.wide{grid-column:1/-1}.apt-field span{display:flex;align-items:baseline;gap:4px}#adam-plus .apt-field input{width:100%;min-width:0;min-height:0;margin:0;padding:2px 0;border:0;background:transparent;color:#f3f5f4;font:800 16px Cairo,system-ui,sans-serif;box-shadow:none;text-align:start}.apt-field em{font-style:normal;color:#f3f5f4;font-weight:800;font-size:13px}.apt-field b{display:block;color:#f3f5f4;font-size:16px;padding:2px 0}.apt-plates{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:8px}.apt-plates div{background:#0f1213;border:1px solid #202527;border-radius:14px;padding:10px;text-align:center}.apt-plates b{display:block;font-size:21px}.apt-plates .hi b{color:#d9fe4e}.apt-plates span{font-size:11.5px;color:#8b9496}.apt-pace{margin-top:8px}.apt-races{margin-top:8px}.apt-races .ap-chrow img{width:38px;height:38px}.apt-murows .ap-chrow img{width:38px;height:38px}.apt-hint{font-size:11.5px;color:#8b9496;margin:12px 0 0;text-align:start}.apt-pane{margin:0}.apt-minor{margin-top:8px;justify-content:center}.apt-minor button{color:#8b9496}.apt-field:focus-within{border-color:#d9fe4e}#adam-plus .apt-field input:focus{outline:none}.apt-menu{gap:8px}.apt-menu .ap-chrow{padding:8px 10px}.apt-menu .ap-chrow img{width:70px;height:70px}.apt-more{margin-top:12px}.apt-more summary{cursor:pointer;color:#d9fe4e;font-weight:800;font-size:13px;padding:8px 0}.apt-cv{width:100%;display:block;border-radius:12px;background:#0d1411;touch-action:none}.apt-vp{position:relative;margin:8px 0;border-radius:12px;overflow:hidden;background:#000}.apt-vp video{width:100%;height:auto;display:block}.apt-vp canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}.apt-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:6px 0}.apt-row>*{flex:0 0 auto}.apt-bar{height:14px;border-radius:7px;background:rgba(255,255,255,.08);overflow:hidden}.apt-bar i{display:block;height:100%;border-radius:7px}.apt-mu{display:grid;grid-template-columns:90px 1fr 34px;gap:8px;align-items:center;margin:7px 0;font-size:13px}.apt-pl{display:inline-block;margin:0 2px;border-radius:4px;vertical-align:bottom;background:var(--adam-green);width:14px}.apt-kpi{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:8px 0}.apt-kpi div{background:rgba(255,255,255,.05);border-radius:12px;padding:10px 6px;text-align:center}.apt-kpi b{display:block;font-size:20px;font-weight:600}.apt-kpi small{color:#7d8995;font-size:11px}';
    document.head.appendChild(st);
  }

  /* ---------------- shared bits ---------------- */
  const back = () => '<button type="button" class="ap-btn small ghost" id="apt-back">' + esc(L('رجوع للأدوات', 'Back to tools')) + '</button>';
  const wireBack = (body) => { const b = $('#apt-back', body); if (b) b.addEventListener('click', () => { S.sec = 'menu'; c.draw(); }); };
  const lock = { w: null, on() { try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then((w) => { lock.w = w; }).catch(() => {}); } catch (e) { /* ignore */ } }, off() { try { if (lock.w) lock.w.release(); } catch (e) { /* ignore */ } lock.w = null; } };

  /* رأس الشاشة المعتمد (عنوان وسطر وصورة) وإخفاء التبويبات */
  const head = (title, subline, pic) => '<div class="ap-guide"><h2>' + esc(title) + '</h2>' + (subline ? '<p>' + esc(subline) + '</p>' : '') + (pic ? '<img class="apt-hero" src="assets/c/tool-' + pic + '.webp" alt="" aria-hidden="true">' : '') + '</div>';
  const focus = (body) => { const ov = body.closest('#adam-plus'); if (ov) ov.classList.add('ap-focus'); };
  const row = (attr, img, name, sub, side) => '<button type="button" class="ap-chrow" ' + attr + '><img src="assets/c/' + img + '.webp" alt="" aria-hidden="true" loading="lazy"><span><b>' + esc(name) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span>' + (side ? '<i>' + esc(side) + '</i>' : '') + '</button>';

  /* ================================================================ menu */
  const TOOLS = [
    ['plate', L('حاسبة الأوزان', 'Plate calculator'), L('كم وزنًا على كل جانب', 'how much on each side')],
    ['lift', L('سجل الأوزان', 'Lift log'), L('رقمك القياسي واقتراح الوزن', 'your record and the next weight')],
    ['run', L('تتبّع الجري', 'Run tracking'), L('المسافة والسرعة لكل كيلو', 'distance and pace per km')],
    ['video', L('تحليل الفيديو', 'Video analysis'), L('عرض بطيء وخطوط وزوايا', 'slow motion, lines and angles')],
    ['board', L('لوحة التكتيك', 'Tactics board'), L('ارسم خطة على أي ملعب', 'draw a plan on any court')],
    ['tests', L('اختبارات اللياقة', 'Fitness tests'), L('قِس مستواك وقارن نتائجك', 'measure your level and compare')]
  ];
  function viewMenu(body) {
    let h = head(L('أدوات المدرب واللاعب', 'Coach and athlete tools'));
    h += '<div class="ap-chrows apt-menu">' + TOOLS.map((t) => row('data-apt="' + t[0] + '"', 'tool-t-' + t[0], t[1], t[2])).join('') + '</div>';
    h += '<div class="ap-note">' + esc(L('كل الأدوات تعمل على جهازك، ولا يُرسل الفيديو إلى أي مكان.', 'All tools run on your device. Videos are never uploaded.')) + '</div>';
    body.innerHTML = h; focus(body);
    $$('[data-apt]', body).forEach((b) => b.addEventListener('click', () => { if (b.dataset.apt === 'tests') { if (window.ADAM_PLUS) window.ADAM_PLUS.open('tests'); return; } S.sec = b.dataset.apt; c.draw(); }));
  }

  /* ================================================================ plate calculator */
  const PLATES = { kg: [25, 20, 15, 10, 5, 2.5, 1.25], lb: [45, 35, 25, 10, 5, 2.5] };
  const BARS = { kg: [20, 15, 10], lb: [45, 35] };
  const PCOL = { 25: '#e5484d', 20: '#3b82f6', 15: '#f5c542', 10: 'var(--adam-green)', 5: '#e8edf2', 2.5: '#9aa7b3', 1.25: '#6b7a88', 45: '#e5484d', 35: '#f5c542' };
  function plateCalc(target, bar, unit) {
    const side = (target - bar) / 2; if (!(side >= 0)) return null;
    let left = Math.round(side * 1000) / 1000; const out = [];
    PLATES[unit].forEach((p) => { let n = 0; while (left + 1e-9 >= p) { left = Math.round((left - p) * 1000) / 1000; n++; } if (n) out.push([p, n]); });
    return { side: side, plates: out, left: Math.round(left * 1000) / 1000 };
  }
  const PNAME = { 25: ['أحمر', 'red'], 20: ['أزرق', 'blue'], 15: ['أصفر', 'yellow'], 10: ['أخضر', 'green'], 5: ['أبيض', 'white'], 2.5: ['رمادي', 'grey'], 1.25: ['رمادي غامق', 'dark grey'], 45: ['أحمر', 'red'], 35: ['أصفر', 'yellow'] };
  function viewPlate(body) {
    css();
    const st = S.plate = S.plate || { unit: 'kg', bar: 20, target: '' };
    const u = st.unit === 'kg' ? L('كجم', 'kg') : 'lb';
    let h = back() + head(L('حاسبة الأوزان', 'Plate calculator'), L('أدخل الوزن المطلوب ووزن البار فقط.', 'Just enter the target weight and the bar.'));
    h += '<div class="abd-chips apt-chips apt-minor apt-unit"><button type="button" data-pu="' + (st.unit === 'kg' ? 'lb' : 'kg') + '">' + esc(st.unit === 'kg' ? L('الحساب بالرطل (lb)', 'Use pounds (lb)') : L('الحساب بالكيلو', 'Use kilograms')) + '</button></div>';
    h += '<div class="apt-phero"><img src="assets/c/tool-plate-squat.webp" alt="" aria-hidden="true"><b id="apt-side">—</b><small id="apt-sidet">' + esc(L('على كل جانب', 'Each side')) + '</small></div>';
    h += '<div class="apt-fields two"><label class="apt-field">' + esc(L('الوزن المطلوب', 'Target weight')) + '<span><input id="apt-pt" type="number" inputmode="decimal" min="0" step="0.5" placeholder="140" value="' + esc(st.target) + '"><em>' + esc(u) + '</em></span></label>' +
      '<label class="apt-field">' + esc(L('البار', 'Bar')) + '<span><select id="apt-bar">' + BARS[st.unit].map((b) => '<option value="' + b + '"' + (st.bar === b ? ' selected' : '') + '>' + b + ' ' + esc(u) + '</option>').join('') + '</select></span></label></div><div id="apt-pr"></div>';
    body.innerHTML = h; wireBack(body); focus(body);
    $$('[data-pu]', body).forEach((b) => b.addEventListener('click', () => { st.unit = b.dataset.pu; st.bar = BARS[st.unit][0]; c.draw(); }));
    const inp = $('#apt-pt', body);
    const paint = () => {
      st.target = inp.value; const t = num(inp.value); const o = $('#apt-pr', body), side = $('#apt-side', body), sidet = $('#apt-sidet', body);
      side.textContent = '—'; sidet.textContent = L('على كل جانب', 'Each side');
      if (!(t > 0)) { o.innerHTML = ''; return; }
      if (t < st.bar) { o.innerHTML = '<div class="ap-note">' + esc(L('الوزن أقل من وزن البار.', 'Target is lighter than the bar.')) + '</div>'; return; }
      const r = plateCalc(t, st.bar, st.unit);
      side.textContent = r.side + ' ' + u;
      /* الأقراص قرصًا قرصًا كما في التصميم: 25 + 25 + 10 */
      const each = []; r.plates.forEach((pn) => { for (let i = 0; i < pn[1]; i++) each.push(pn[0]); });
      if (each.length) sidet.textContent = L('على كل جانب · ', 'Each side · ') + each.join(' + ');
      let x = '<div class="apt-plates">' + r.plates.map((pn, i) => '<div' + (i ? '' : ' class="hi"') + '><b>' + pn[1] + ' × ' + pn[0] + '</b><span>' + esc(L(PNAME[pn[0]][0], PNAME[pn[0]][1])) + '</span></div>').join('') + '</div>';
      if (r.left > 0.001) x += '<div class="ap-note">' + esc(L('لا يمكن الوصول إلى الوزن بالضبط بهذه الأقراص، والفرق ', 'Not exactly possible with these plates; short by ') + r1(r.left * 2) + ' ' + u) + '</div>';
      o.innerHTML = x;
    };
    inp.addEventListener('input', paint); $('#apt-bar', body).addEventListener('change', (e) => { st.bar = Number(e.target.value); paint(); }); paint();
  }

  /* ================================================================ lift log */
  const MUSCLES = [['chest', 'صدر', 'Chest'], ['back', 'ظهر', 'Back'], ['shoulders', 'كتف', 'Shoulders'], ['biceps', 'باي', 'Biceps'], ['triceps', 'تراي', 'Triceps'], ['quads', 'أمامي فخذ', 'Quads'], ['hams', 'خلفي فخذ', 'Hamstrings'], ['glutes', 'أرداف', 'Glutes'], ['calves', 'سمانة', 'Calves'], ['core', 'بطن', 'Core']];
  const RANGES = [[6, 10], [8, 12], [12, 15]];
  const lifts = () => { const p = P(); p.lifts = Array.isArray(p.lifts) ? p.lifts : []; return p.lifts; };
  const e1rm = (w, r) => (r <= 1 ? w : w * (1 + Math.min(r, 12) / 30));
  function liftAdvice(ex, rng, inc) {
    const rows = lifts().filter((x) => x.ex === ex);
    if (!rows.length) return null;
    const a = rows[0], b = rows[1];
    if (a.r >= rng[1]) return { k: 'up', w: r1(a.w + inc), txt: L('طلّعت الحد الأعلى. جرّب ' + r1(a.w + inc) + ' كجم وابدأ من ' + rng[0] + ' تكرار.', 'You hit the top of the range. Try ' + r1(a.w + inc) + ' kg and start from ' + rng[0] + ' reps.') };
    if (a.r < rng[0]) {
      if (b && b.r < rng[0] && b.w >= a.w) { const w = r1(Math.round(a.w * 0.9 / 2.5) * 2.5); return { k: 'down', w: w, txt: L('تحت الحد الأدنى مرتين متتاليتين. خفّف إلى ' + w + ' كجم وارجع تبني.', 'Below range twice in a row. Drop to ' + w + ' kg and build back.') }; }
      return { k: 'same', w: a.w, txt: L('تحت الحد الأدنى. ثبّت ' + a.w + ' كجم واستهدف ' + rng[0] + ' تكرار.', 'Below the range. Hold ' + a.w + ' kg and aim for ' + rng[0] + ' reps.') };
    }
    return { k: 'same', w: a.w, txt: L('داخل النطاق. ثبّت ' + a.w + ' كجم وحاول تزوّد تكرار في كل مجموعة.', 'Inside the range. Hold ' + a.w + ' kg and add a rep per set.') };
  }
  function weeklySets() {
    const out = {}; MUSCLES.forEach((m) => { out[m[0]] = 0; });
    const lim = c.addDays(c.stamp(), -6);
    lifts().forEach((x) => { if (x.d >= lim && out[x.mu] != null) out[x.mu] += Number(x.s) || 0; });
    return out;
  }
  function viewLift(body) {
    const st = S.lift, p = P();
    p.lrange = p.lrange || {};
    const exs = Array.from(new Set(lifts().map((x) => x.ex)));
    const rng = (p.lrange[st.ex] && p.lrange[st.ex].r) || [8, 12], inc = (p.lrange[st.ex] && p.lrange[st.ex].inc) || 2.5;
    css();
    const MUPIC = { chest: 'chest', shoulders: 'chest', triceps: 'chest', biceps: 'back', back: 'back', core: 'back', quads: 'quads', hams: 'quads', glutes: 'quads', calves: 'quads' };
    if (!st.ex && lifts()[0]) { st.ex = lifts()[0].ex; st.mu = lifts()[0].mu; }
    let h = back() + head(L('سجل الأوزان', 'Lift log'), L('رقمك القياسي واقتراح الوزن القادم.', 'Your record and the next weight.'), 'lift');
    const MAINMU = ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'quads'];
    const muChip = (m) => '<button type="button" class="' + (st.mu === m[0] ? 'on' : '') + '" data-lm="' + m[0] + '">' + esc(m[0] === 'quads' ? L('أرجل', 'Legs') : L(m[1], m[2])) + '</button>';
    h += '<div class="abd-chips apt-chips">' + MUSCLES.filter((m) => MAINMU.indexOf(m[0]) > -1 || st.mu === m[0]).map(muChip).join('') + '</div>';
    h += '<div class="apt-fields"><label class="apt-field">' + esc(L('الوزن كجم', 'Weight kg')) + '<span><input id="apt-lw" type="number" inputmode="decimal" min="0" step="0.5"></span></label><label class="apt-field">' + esc(L('المجموعات', 'Sets')) + '<span><input id="apt-ls" type="number" inputmode="numeric" min="1" max="20" value="3"></span></label><label class="apt-field">' + esc(L('التكرارات', 'Reps')) + '<span><input id="apt-lr" type="number" inputmode="numeric" min="1" max="100"></span></label>';
    h += '<label class="apt-field wide">' + esc(L('اسم التمرين', 'Exercise')) + '<span><input id="apt-lx" type="text" maxlength="40" list="apt-lxl" placeholder="' + esc(L('مثلًا: بنش برس', 'e.g. bench press')) + '" value="' + esc(st.ex) + '"></span></label><datalist id="apt-lxl">' + exs.map((x) => '<option value="' + esc(x) + '">').join('') + '</datalist></div><div id="apt-lmsg"></div>';
    if (st.ex) {
      const adv = liftAdvice(st.ex, rng, inc);
      if (adv) h += '<div class="ap-note"><b>' + esc(L('اقتراح الجلسة القادمة: ', 'Next session: ')) + '</b>' + esc(adv.txt) + '</div>';
      const best = lifts().filter((x) => x.ex === st.ex).reduce((m, x) => Math.max(m, e1rm(x.w, x.r)), 0);
      if (best) h += '<p class="ap-p mu">' + esc(L('أفضل 1RM تقديري: ', 'Best estimated 1RM: ') + r1(best) + ' kg') + '</p>';
    }
    const ws = weeklySets();
    const done = MUSCLES.filter((m) => ws[m[0]] > 0);
    h += '<b class="bc-h">' + esc(L('مجموعات آخر 7 أيام', 'Sets in the last 7 days')) + '</b>';
    h += done.length ? '<div class="ap-chrows apt-murows">' + done.map((m) => row('data-lm="' + m[0] + '"', 'tool-mu-' + MUPIC[m[0]], L(m[1], m[2]), '', String(ws[m[0]]))).join('') + '</div>' : '<p class="ap-p mu">' + esc(L('لا توجد مجموعات مسجلة بعد.', 'Nothing logged yet.')) + '</p>';
    h += '<div class="ap-actions ap-chgo"><button type="button" class="ap-btn" id="apt-ladd">' + esc(L('سجّل', 'Log')) + '</button></div>';
    h += '<details class="apt-more"><summary>' + esc(L('عضلات أخرى ونطاق التكرارات', 'More muscles and rep range')) + '</summary>';
    h += '<div class="abd-chips apt-chips">' + MUSCLES.filter((m) => MAINMU.indexOf(m[0]) < 0).map(muChip).join('') + '</div>';
    h += '<div class="ap-chips">' + RANGES.map((r) => '<button type="button" class="' + (r[0] === rng[0] ? 'on' : '') + '" data-lrg="' + r[0] + '">' + r[0] + '-' + r[1] + '</button>').join('') + '<span class="mu" style="align-self:center">' + esc(L('نطاق التكرارات', 'rep range')) + '</span></div>';
    h += '<div class="ap-chips">' + [1.25, 2.5, 5].map((v) => '<button type="button" class="' + (v === inc ? 'on' : '') + '" data-linc="' + v + '">+' + v + '</button>').join('') + '<span class="mu" style="align-self:center">' + esc(L('زيادة الوزن (كجم)', 'weight step (kg)')) + '</span></div><div class="ap-card">';
    MUSCLES.forEach((m) => { const n = ws[m[0]]; const col = n === 0 ? 'rgba(255,255,255,.18)' : n < 10 ? '#f5c542' : n <= 20 ? 'var(--adam-green)' : '#e5484d'; h += '<div class="apt-mu"><span>' + esc(L(m[1], m[2])) + '</span><div class="apt-bar"><i style="width:' + Math.min(100, n / 20 * 100) + '%;background:' + col + '"></i></div><b>' + n + '</b></div>'; });
    h += '<div class="ap-note">' + esc(L('الأخضر = من 10 إلى 20 مجموعة في الأسبوع، وهو النطاق الشائع للتضخم. هذه ليست قاعدة ثابتة، والمهم أن تناسب مستواك وتعافيك.', 'Green = 10-20 sets a week, the common hypertrophy range. Not a fixed rule; match it to your level and recovery.')) + '</div></div></details>';
    const rec = lifts().slice(0, 6);
    if (rec.length) h += '<div class="ap-sec"><b>' + esc(L('آخر التسجيلات', 'Recent entries')) + '</b></div><div class="ap-card">' + rec.map((x, i) => '<div class="ap-food"><span>' + esc(x.ex) + ' <small class="mu">' + esc(x.d) + '</small></span><em>' + x.w + ' kg × ' + x.s + ' × ' + x.r + '</em><button type="button" class="ap-x" data-ldel="' + i + '" aria-label="' + esc(L('امسح', 'Delete')) + '"></button></div>').join('') + '</div>';
    body.innerHTML = h; wireBack(body); focus(body);
    const inp = $('#apt-lx', body);
    inp.addEventListener('change', () => { st.ex = inp.value.trim().slice(0, 40); const last = lifts().find((x) => x.ex === st.ex); if (last) st.mu = last.mu; c.draw(); });
    $$('[data-lm]', body).forEach((b) => b.addEventListener('click', () => { st.ex = inp.value.trim().slice(0, 40); st.mu = b.dataset.lm; c.draw(); }));
    const setP = (k, v) => { const ex = inp.value.trim().slice(0, 40); if (!ex) { c.toast(L('اكتب اسم التمرين الأول', 'Enter the exercise first')); return; } st.ex = ex; p.lrange[ex] = Object.assign({ r: rng, inc: inc }, p.lrange[ex] || {}); p.lrange[ex][k] = v; c.persist(); c.draw(); };
    $$('[data-lrg]', body).forEach((b) => b.addEventListener('click', () => { const lo = Number(b.dataset.lrg); setP('r', RANGES.find((r) => r[0] === lo)); }));
    $$('[data-linc]', body).forEach((b) => b.addEventListener('click', () => setP('inc', Number(b.dataset.linc))));
    $$('[data-ldel]', body).forEach((b) => b.addEventListener('click', () => { lifts().splice(Number(b.dataset.ldel), 1); c.persist(); c.draw(); }));
    $('#apt-ladd', body).addEventListener('click', () => {
      const ex = inp.value.trim().slice(0, 40), w = num($('#apt-lw', body).value), s = Math.round(num($('#apt-ls', body).value)), r = Math.round(num($('#apt-lr', body).value));
      if (!ex || !(w >= 0) || !(s >= 1 && s <= 20) || !(r >= 1 && r <= 100)) { c.toast(L('أكمل التمرين والوزن والمجموعات والتكرارات', 'Fill exercise, weight, sets and reps')); return; }
      const prev = lifts().filter((x) => x.ex === ex);
      const bestE = prev.reduce((m, x) => Math.max(m, e1rm(x.w, x.r)), 0), bestW = prev.reduce((m, x) => Math.max(m, x.w), 0);
      const nowE = e1rm(w, r); const isPR = prev.length > 0 && (nowE > bestE + 0.01 || w > bestW);
      lifts().unshift({ d: c.stamp(), ex: ex, mu: st.mu, w: w, s: s, r: r });
      p.lifts = lifts().slice(0, 300);
      c.persist(); st.ex = ex; c.draw();
      if (isPR) { c.toast(L('رقم قياسي جديد! ', 'New personal record! ') + ex); try { c.buzz([60, 40, 60]); } catch (e) { /* ignore */ } }
      else c.toast(L('اتسجلت', 'Logged'));
    });
  }

  /* ================================================================ GPS run tracker */
  const R = { st: 'idle', t0: 0, acc: 0, pts: [], dist: 0, splits: [], lastSplitAt: 0, nextKm: 1, watch: null, tick: null, err: '', recent: [], rounds: 0, find: '', kind: 'run', hr: null, splitHr: { sum: 0, n: 0 }, sph: [], done: null };
  /* أنواع النشاط الخارجي. max = أقصى سرعة معقولة (م/ث) لتجاهل قفزات GPS */
  const ACTS = {
    run: { gps: true, ar: 'الجري', en: 'Run', subAr: 'وتيرة · مسافة · مسار · تقسيمات · نبض', subEn: 'pace · distance · route · splits · heart rate', img: 'ad-sp-marathon.jpg', max: 12 },
    walk: { gps: true, ar: 'المشي', en: 'Walk', subAr: 'مسافة · زمن · مسار · نبض', subEn: 'distance · time · route · heart rate', img: 'ad-sp-walking.jpg', max: 12 },
    bike: { gps: true, ar: 'ركوب الدراجة', en: 'Cycling', subAr: 'سرعة · مسافة · مسار · نبض', subEn: 'speed · distance · route · heart rate', img: 'ad-act-cycling.jpg', max: 25 }
  };
  /* كل رياضة في الكتالوج: التي تُمارس في الخارج بالمسافة تأخذ GPS، والباقي زمن ونبض */
  const GPS_AS = { running: 'run', trail_running: 'run', marathon: 'run', walking: 'walk', cycling: 'bike' };
  const sportOf = (k) => SPORTS.find((x) => x.id === k);
  const actOf = (k) => {
    if (ACTS[k]) return ACTS[k];
    const sp = sportOf(k);
    return sp ? { ar: sp.ar, en: sp.en, gps: false, rounds: sp.metric === 'rounds' } : ACTS.run;
  };
  const kindOf = (id) => GPS_AS[id] || id;
  const watch = () => window.adamWatch;
  const newHr = () => ({ sum: 0, n: 0, max: 0, kcal: 0, z: [0, 0, 0, 0, 0] });
  const setOutdoor = () => { if (watch()) watch().outdoor = R.st !== 'idle'; };
  window.addEventListener('adam:hr', (e) => {
    if (R.st !== 'run' || !R.hr) return;
    const d = e.detail;
    R.hr.sum += d.hr; R.hr.n += 1; R.hr.max = Math.max(R.hr.max, d.hr); R.hr.kcal += d.kcalPerMin * d.dt / 60; R.hr.z[d.zone - 1] += d.dt;
    R.splitHr.sum += d.hr; R.splitHr.n += 1;
  });
  const hav = (a, b) => {
    const R0 = 6371000, rad = Math.PI / 180, dLa = (b.lat - a.lat) * rad, dLo = (b.lon - a.lon) * rad;
    const x = Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLo / 2) * Math.sin(dLo / 2);
    return 2 * R0 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
  };
  const runSec = () => (R.acc + (R.st === 'run' ? Date.now() - R.t0 : 0)) / 1000;
  const paceOf = (sec, km) => (km > 0.01 ? sec / km : 0);
  const pstr = (p) => (p > 0 && p < 3600 ? mmss(p) : '--:--');
  function onPos(pos) {
    if (R.st !== 'run') return;
    const q = pos.coords; if (q.accuracy > 30) return;
    const pt = { lat: q.latitude, lon: q.longitude, t: pos.timestamp };
    const last = R.pts[R.pts.length - 1];
    if (last) {
      const d = hav(last, pt), dt = (pt.t - last.t) / 1000;
      if (d < 4) return;
      if (dt > 0 && d / dt > actOf(R.kind).max) return;
      R.dist += d;
    }
    R.pts.push(pt);
    while (R.dist / 1000 >= R.nextKm) {
      const now = runSec(); const sp = now - R.lastSplitAt; R.lastSplitAt = now;
      R.splits.push(sp);
      R.sph.push(R.splitHr.n ? Math.round(R.splitHr.sum / R.splitHr.n) : 0);
      R.splitHr = { sum: 0, n: 0 };
      try { c.speak(L('الكيلومتر ' + R.nextKm + '، الوتيرة ' + mmss(sp), 'Kilometre ' + R.nextKm + ', pace ' + mmss(sp))); } catch (e) { /* ignore */ }
      R.nextKm++;
    }
  }
  function onErr(e) { R.err = e && e.code === 1 ? L('يجب السماح بالموقع من إعدادات المتصفح.', 'Please allow location access in the browser settings.') : L('تعذّرت قراءة موقعك. انتقل إلى مكان مفتوح وحاول مرة أخرى.', 'Cannot read the location. Go outdoors and try again.'); R.st = 'idle'; setOutdoor(); stopWatch(); lock.off(); c.draw(); }
  function stopWatch() { if (R.watch != null && navigator.geolocation) { try { navigator.geolocation.clearWatch(R.watch); } catch (e) { /* ignore */ } } R.watch = null; clearInterval(R.tick); R.tick = null; }
  function runStart() {
    const gps = actOf(R.kind).gps;
    if (gps && !navigator.geolocation) { R.err = L('هذا المتصفح لا يدعم تحديد الموقع.', 'This browser has no location support.'); c.draw(); return; }
    R.err = ''; R.st = 'run'; R.t0 = Date.now(); R.acc = 0; R.pts = []; R.dist = 0; R.splits = []; R.lastSplitAt = 0; R.nextKm = 1; R.hr = newHr(); R.splitHr = { sum: 0, n: 0 }; R.sph = []; R.done = null; R.rounds = 0;
    setOutdoor();
    if (gps) R.watch = navigator.geolocation.watchPosition(onPos, onErr, { enableHighAccuracy: true, maximumAge: 1000, timeout: 20000 });
    lock.on(); R.tick = setInterval(runPaint, 1000); c.draw();
  }
  function runPause() { if (R.st === 'run') { R.acc += Date.now() - R.t0; R.st = 'pause'; } else if (R.st === 'pause') { R.t0 = Date.now(); R.st = 'run'; } c.draw(); }
  function runFinish() {
    const sec = runSec(), km = R.dist / 1000; const pts = R.pts, hr = R.hr;
    stopWatch(); lock.off(); R.st = 'idle'; setOutdoor();
    /* بلا مسافة لا نحفظ إلا إذا وُجد نبض لدقيقة على الأقل (جري في المكان مثلًا) */
    if (km >= 0.05 || (sec >= 60 && (!actOf(R.kind).gps || (hr && hr.n)))) {
      const step = Math.max(1, Math.ceil(pts.length / 120)); const route = [];
      for (let i = 0; i < pts.length; i += step) route.push([Math.round(pts[i].lat * 1e5) / 1e5, Math.round(pts[i].lon * 1e5) / 1e5]);
      const item = { d: c.stamp(), k: R.kind, km: Math.round(km * 100) / 100, sec: Math.round(sec), sp: R.splits.map((x) => Math.round(x)), rt: route };
      if (hr && hr.n) { item.hr = { avg: Math.round(hr.sum / hr.n), max: hr.max, kcal: Math.round(hr.kcal), z: hr.z.map(Math.round) }; item.sph = R.sph.slice(); }
      const p = P(); p.runs = Array.isArray(p.runs) ? p.runs : [];
      p.runs.unshift(item);
      p.runs = p.runs.slice(0, 30); p.runs.forEach((x, i) => { if (i >= 10) delete x.rt; });
      if (actOf(R.kind).rounds && R.rounds) item.rounds = R.rounds;
      R.done = item;
      c.persist(); c.toast(L('حُفظ النشاط', 'Activity saved'));
    } else c.toast(L('النشاط قصير جدًا، لم يُحفظ', 'Too short, not saved'));
    c.draw(); toTop();
  }
  /* الشاشة الجديدة تبدأ من أعلاها */
  const toTop = () => { const e = $('#adam-plus .ap-sec'); if (e) e.scrollIntoView({ block: 'center' }); };
  const kpi = (list) => '<div class="apt-kpi">' + list.map((x) => '<div><b>' + x[0] + '</b><small>' + esc(x[1]) + '</small></div>').join('') + '</div>';
  const speedOf = (sec, km) => (sec > 0 ? (km / (sec / 3600)).toFixed(1) : '0.0');
  const avgKpi = (k, sec, km) => (k === 'bike' ? [speedOf(sec, km), L('متوسط السرعة', 'Avg speed')] : [pstr(paceOf(sec, km)), L('متوسط الوتيرة', 'Avg pace')]);
  /* ملخص النشاط: المسار ثم الأرقام ثم تقسيمات الكيلومترات والمناطق */
  function summaryHtml(x) {
    const k = x.k || 'run', a = actOf(k);
    let h = '<div class="ap-sec"><b>' + esc(L('ملخص ' + a.ar, a.en + ' summary')) + '</b><span class="mu">' + esc(x.d) + '</span></div>';
    if (x.rt && x.rt.length > 1) h += routeSvg(x.rt, 320, 180) + '<p class="ap-p mu" style="text-align:center">' + esc(L('رسم المسار من نقاط GPS، بلا خريطة شوارع', 'Route drawn from GPS points, no street map')) + '</p>';
    if (a.gps) h += kpi([[x.km.toFixed(2), L('كم', 'km')], avgKpi(k, x.sec, x.km), [mmss(x.sec), L('الزمن', 'Time')]]);
    else h += kpi([[mmss(x.sec), L('الزمن', 'Time')]].concat(x.rounds ? [[x.rounds, L('الجولات', 'Rounds')]] : []));
    if (x.hr) h += kpi([[x.hr.avg, L('متوسط النبض', 'Avg HR')], [x.hr.max, L('أعلى نبض', 'Max HR')], [x.hr.kcal, L('سعرة تقديرية', 'Est. kcal')]]);
    if (x.sp && x.sp.length) {
      const best = Math.min.apply(null, x.sp);
      h += '<div class="ap-card"><b>' + esc(L('تقسيمات الكيلومترات', 'Kilometre splits')) + '</b><table class="wr-splits"><tr><th>' + esc(L('كم', 'km')) + '</th><th>' + esc(k === 'bike' ? L('الزمن', 'Time') : L('الوتيرة', 'Pace')) + '</th><th></th><th>' + esc(L('النبض', 'HR')) + '</th></tr>' +
        x.sp.map((v, i) => '<tr><td>' + (i + 1) + '</td><td>' + mmss(v) + '</td><td><div class="ws-bar"><i style="width:' + Math.round(100 * best / Math.max(1, v)) + '%"></i></div></td><td>' + ((x.sph || [])[i] || '--') + '</td></tr>').join('') + '</table></div>';
    }
    if (x.hr && watch()) h += '<div class="ap-card"><b>' + esc(L('الوقت في المناطق', 'Time in zones')) + '</b>' + watch().zonesHtml(x.hr.z, 0, watch().maxHr()) + '</div>';
    return h;
  }
  /* صف النبض في الشاشة الحية: يفتح المناطق، أو يوصّل الساعة */
  function hrRow() {
    const w = watch();
    if (!w || !navigator.bluetooth) return '';
    const bpm = w.bpm();
    if (!w.connected()) return '<button type="button" class="wr-hr" data-wcon><span><b>--</b><small>' + esc(L('الساعة غير متصلة', 'Watch not connected')) + '</small></span><span>' + esc(L('وصّل الساعة', 'Connect watch')) + '</span></button>';
    const z = bpm ? w.zoneOf(bpm) : 0;
    return '<button type="button" class="wr-hr z' + z + '" data-wzones><span><b>' + (bpm || '--') + '</b><small>' + esc(L('نبضة/دقيقة', 'BPM')) + '</small></span><span>' + (z ? esc(L('المنطقة ', 'Zone ') + z) : '') + '<small>' + esc(L('اضغط لعرض المناطق', 'Tap for zones')) + '</small></span></button>';
  }
  function wireHr(root) {
    const con = $('[data-wcon]', root); if (con) con.addEventListener('click', () => { Promise.resolve(watch().connect()).then(() => c.draw()); });
    const zs = $('[data-wzones]', root); if (zs) zs.addEventListener('click', () => watch().openZones(R.hr ? R.hr.z : null));
  }
  function routeSvg(route, w, h) {
    if (!route || route.length < 2) return '';
    route = route.map((p) => (Array.isArray(p) ? p : [p.a, p.o])); /* saved runs keep {a, o} points */
    const la = route.map((x) => x[0]), lo = route.map((x) => x[1]);
    const mnA = Math.min.apply(null, la), mxA = Math.max.apply(null, la), mnO = Math.min.apply(null, lo), mxO = Math.max.apply(null, lo);
    const k = Math.cos(((mnA + mxA) / 2) * Math.PI / 180);
    const sx = (mxO - mnO) * k || 1e-6, sy = (mxA - mnA) || 1e-6, sc = Math.min((w - 20) / sx, (h - 20) / sy);
    const ox = (w - sx * sc) / 2, oy = (h - sy * sc) / 2;
    const pt = route.map((x) => (ox + (x[1] - mnO) * k * sc).toFixed(1) + ',' + (oy + (mxA - x[0]) * sc).toFixed(1));
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;height:auto;background:#0d1411;border-radius:12px;direction:ltr"><polyline points="' + pt.join(' ') + '" fill="none" stroke="var(--adam-green)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><circle cx="' + pt[0].split(',')[0] + '" cy="' + pt[0].split(',')[1] + '" r="5" fill="#fff"/><circle cx="' + pt[pt.length - 1].split(',')[0] + '" cy="' + pt[pt.length - 1].split(',')[1] + '" r="5" fill="#e5484d"/></svg>';
  }
  function runPaint() {
    const o = $('#apt-live'); if (!o) return;
    const sec = runSec(), km = R.dist / 1000;
    let cur = 0; const n = R.pts.length;
    if (n > 3) { let j = n - 1; while (j > 0 && (R.pts[n - 1].t - R.pts[j].t) < 30000) j--; const dd = hav(R.pts[j], R.pts[n - 1]), tt = (R.pts[n - 1].t - R.pts[j].t) / 1000; if (dd > 10 && tt > 5) cur = tt / (dd / 1000); }
    if (!actOf(R.kind).gps) {
      o.innerHTML = '<div class="wr-big"><small>' + esc(L('الزمن', 'Time')) + '</small><b>' + mmss(sec) + '</b></div>' + hrRow() +
        (R.hr && R.hr.n ? kpi([[Math.round(R.hr.sum / R.hr.n), L('متوسط النبض', 'Avg HR')], [R.hr.max, L('أعلى نبض', 'Max HR')], [Math.round(R.hr.kcal), L('سعرة تقديرية', 'Est. kcal')]]) : '') +
        (actOf(R.kind).rounds ? '<div class="ap-actions"><button type="button" class="ap-btn ghost" data-round>' + esc(L('جولة جديدة', 'New round') + ' · ' + R.rounds) + '</button></div>' : '');
      const rb = $('[data-round]', o); if (rb) rb.addEventListener('click', () => { R.rounds += 1; runPaint(); });
      wireHr(o);
      return;
    }
    const bike = R.kind === 'bike';
    const big = bike ? (cur ? (3600 / cur).toFixed(1) : '0.0') : (cur ? pstr(cur) : '--:--');
    const last = R.splits.length - 1;
    o.innerHTML = '<div class="wr-big"><small>' + esc(bike ? L('السرعة الآن (كم/س)', 'Speed now (km/h)') : L('الوتيرة الآن (دقيقة/كم)', 'Pace now (min/km)')) + '</small><b>' + big + '</b></div>' +
      kpi([[km.toFixed(2), L('كم', 'km')], avgKpi(R.kind, sec, km), [mmss(sec), L('الزمن', 'Time')]]) + hrRow() +
      (R.pts.length > 1 ? routeSvg(R.pts.map((q) => [q.lat, q.lon]), 320, 160) : '<p class="ap-p mu" style="text-align:center">' + esc(L('في انتظار إشارة GPS…', 'Waiting for GPS…')) + '</p>') +
      (last >= 0 ? '<div class="ap-card"><div class="ap-food"><span>' + esc(L('الكيلومتر ', 'Km ') + (last + 1)) + '</span><em>' + mmss(R.splits[last]) + (R.sph[last] ? ' · ' + R.sph[last] + esc(L(' نبضة', ' bpm')) : '') + '</em></div></div>' : '');
    wireHr(o);
  }
  /* race predictor (Riegel: T2 = T1 x (D2/D1)^1.06) and pace table */
  const RACES = [[1, '1K'], [3, '3K'], [5, '5K'], [10, '10K'], [21.0975, 'Half'], [42.195, 'Marathon']];
  function viewRun(body) {
    const p = P(); p.runs = Array.isArray(p.runs) ? p.runs : [];
    css();
    if (R.done && R.st === 'idle') {
      body.innerHTML = summaryHtml(R.done) + '<div class="ap-actions"><button type="button" class="ap-btn" id="apt-done">' + esc(L('تم', 'Done')) + '</button></div>';
      $('#apt-done', body).addEventListener('click', () => { R.done = null; c.draw(); });
      return;
    }
    let h = back();
    if (R.st === 'idle') h += head(L('تتبّع الجري GPS', 'GPS run tracking'), L('اترك الصفحة مفتوحة أثناء الجري.', 'Keep this page open while you run.'), 'run');
    if (R.err) h += '<div class="ap-note" style="color:#e5484d">' + esc(R.err) + '</div>';
    const calc = '<div class="apt-fields"><label class="apt-field">' + esc(L('المسافة كم', 'Distance km')) + '<span><input id="apt-pd" type="number" inputmode="decimal" step="0.01" min="0" value="5"></span></label><label class="apt-field">' + esc(L('الدقائق', 'Minutes')) + '<span><input id="apt-pm" type="number" inputmode="numeric" min="0" value="25"></span></label><label class="apt-field">' + esc(L('الثواني', 'Seconds')) + '<span><input id="apt-ps" type="number" inputmode="numeric" min="0" max="59" value="0"></span></label></div><div id="apt-po"></div>';
    if (R.st === 'idle') {
      const w = watch();
      const card = (attr, img, name, sub) => '<button type="button" class="wr-act" ' + attr + '><img src="adam-images/' + img + '" alt="" loading="lazy"><span><b>' + esc(name) + '</b><small>' + esc(sub) + '</small></span></button>';
      const sb = document.getElementById('start-session-btn');
      h += calc;
      h += '<div class="ap-actions ap-chgo"><button type="button" class="ap-btn" data-act="run">' + esc(L('ابدأ الجري', 'Start running')) + '</button></div><div id="apt-all"></div>';
      h += '<b class="bc-h">' + esc(L('أنشطة أخرى', 'Other activities')) + '</b><div class="wr-acts">';
      if (sb && !sb.classList.contains('hidden')) h += card('data-strength', 'ad-sp-powerlifting.jpg', L('تمرين القوة', 'Strength'), L('نبض · مناطق · راحة حسب القلب · نقاط', 'heart rate · zones · heart-led rest · points'));
      Object.keys(ACTS).filter((k) => k !== 'run').forEach((k) => { const a = ACTS[k]; h += card('data-act="' + k + '"', a.img, L(a.ar, a.en), L(a.subAr, a.subEn)); });
      h += '</div>';
      h += '<div class="ap-sec"><b>' + esc(L('كل الرياضات', 'All sports')) + '</b></div><div class="ap-card wr-all"><input type="search" class="wr-find" id="apt-find" placeholder="' + esc(L('ابحث عن رياضتك', 'Search your sport')) + '" value="' + esc(R.find) + '">';
      const chip = (x) => '<button type="button" data-act="' + kindOf(x.id) + '" data-name="' + esc((x.ar + ' ' + x.en).toLowerCase()) + '">' + esc(L(x.ar, x.en)) + '</button>';
      const recent = [...new Set(p.runs.map((x) => x.k).filter((k) => k && !ACTS[k]))].slice(0, 4).map(sportOf).filter(Boolean);
      if (recent.length) h += '<div data-group><h4>' + esc(L('الأخيرة', 'Recent')) + '</h4><div class="wr-chips">' + recent.map(chip).join('') + '</div></div>';
      Object.keys(SPORT_GROUPS).forEach((g) => {
        const list = SPORTS.filter((x) => x.group === g && !['running', 'walking', 'cycling'].includes(x.id));
        if (list.length) h += '<div data-group><h4>' + esc(L(SPORT_GROUPS[g].ar, SPORT_GROUPS[g].en)) + '</h4><div class="wr-chips">' + list.map(chip).join('') + '</div></div>';
      });
      h += '</div>';
      h += '<label class="wr-detect"><input type="checkbox" id="apt-detect"' + (detectEnabled() ? ' checked' : '') + '><span>' + esc(L('اسألني إذا بدأت ولم أسجّل', 'Ask me if I start without recording')) + '<small>' + esc(L('والتطبيق مفتوح: يلاحظ المشي والجري من حركة الهاتف، ويلاحظ ارتفاع النبض من الساعة ثم يسأل عن الرياضة.', 'While the app is open: notices walking and running from phone motion, and a raised heart rate from the watch, then asks which sport.')) + '</small></span></label>';
      if (w && navigator.bluetooth) h += w.connected() ? '<div class="ap-note">' + esc(L('الساعة متصلة، والنبض يظهر في كل الأنشطة.', 'Watch connected: heart rate shows in every activity.')) + '</div>' : '<div class="ap-actions"><button type="button" class="ap-btn ghost" data-wcon>' + esc(L('وصّل الساعة', 'Connect watch')) + '</button></div>';
      h += '<p class="ap-p mu">' + esc(L('من الساعة: النبض والمناطق، والسعرات تقديرية. من GPS الهاتف: المسافة والوتيرة والمسار للأنشطة الخارجية. باقي الرياضات: الزمن والنبض. يجب أن تبقى الشاشة مضاءة أثناء التسجيل.', 'From the watch: heart rate and zones; calories are estimates. From phone GPS: distance, pace and route. Keep the screen on while recording.')) + '</p>';
    } else {
      const a = actOf(R.kind);
      h += '<div class="ap-sec"><b>' + esc(L(a.ar, a.en)) + '</b></div><div id="apt-live"></div><div class="ap-actions"><button type="button" class="ap-btn ghost" id="apt-rp">' + esc(R.st === 'run' ? L('إيقاف مؤقت', 'Pause') : L('استئناف', 'Resume')) + '</button><button type="button" class="ap-btn" id="apt-rf">' + esc(L('إنهاء وحفظ', 'Finish and save')) + '</button></div>';
      h += '<div class="ap-sec"><b>' + esc(L('حاسبة الوتيرة والسباق', 'Pace and race calculator')) + '</b></div>' + calc;
    }
    if (p.runs.length) {
      h += '<div class="ap-sec"><b>' + esc(L('أنشطتي', 'My activities')) + '</b></div>';
      p.runs.slice(0, 8).forEach((x, i) => { h += '<div class="ap-card"><div class="ap-row"><b>' + esc(L(actOf(x.k).ar, actOf(x.k).en) + ' · ' + x.d) + '</b><span class="mu">' + (actOf(x.k || 'run').gps ? x.km + ' km · ' : '') + mmss(x.sec) + '</span><button type="button" class="ap-btn small ghost" data-rsum="' + i + '">' + esc(L('الملخص', 'Summary')) + '</button><button type="button" class="ap-x" data-rdel="' + i + '" aria-label="' + esc(L('امسح', 'Delete')) + '"></button></div>' + (x.rt ? routeSvg(x.rt, 320, 160) : '') + '</div>'; });
    }
    body.innerHTML = h; wireBack(body); if (R.st === 'idle') focus(body);
    $$('[data-act]', body).forEach((b) => b.addEventListener('click', () => { R.kind = b.dataset.act; runStart(); toTop(); }));
    $$('[data-rsum]', body).forEach((b) => b.addEventListener('click', () => { R.done = p.runs[Number(b.dataset.rsum)]; c.draw(); }));
    const st = $('[data-strength]', body); if (st) st.addEventListener('click', () => { const ov = document.getElementById('adam-plus'); if (ov) ov.classList.add('hidden'); document.body.classList.remove('ap-lock'); document.getElementById('start-session-btn').click(); });
    wireHr(body);
    const find = $('#apt-find', body); if (find) { const run = () => { R.find = find.value; const q = find.value.trim().toLowerCase(); $$('[data-group]', body).forEach((g) => { let n = 0; $$('[data-name]', g).forEach((b) => { const on = !q || b.dataset.name.includes(q); b.hidden = !on; if (on) n++; }); g.hidden = !n; }); }; find.addEventListener('input', run); run(); }
    const det = $('#apt-detect', body); if (det) det.addEventListener('change', () => { const want = det.checked; setDetect(want).then((on) => { det.checked = on; if (want && !on) c.toast(L('لم يُسمح بقراءة حساس الحركة', 'Motion sensor access was not allowed')); }); });
    const rp = $('#apt-rp', body); if (rp) rp.addEventListener('click', runPause);
    const rf = $('#apt-rf', body); if (rf) rf.addEventListener('click', runFinish);
    $$('[data-rdel]', body).forEach((b) => b.addEventListener('click', () => { p.runs.splice(Number(b.dataset.rdel), 1); c.persist(); c.draw(); }));
    const pc = () => {
      const d = num($('#apt-pd', body).value), t = num($('#apt-pm', body).value) * 60 + (num($('#apt-ps', body).value) || 0), o = $('#apt-po', body);
      if (!(d > 0 && t > 0)) { o.innerHTML = ''; return; }
      let x = '<div class="ap-gstats apt-pace"><div><b class="hi">' + pstr(t / d) + '</b><span>' + esc(L('سرعة الكيلو', 'per km')) + '</span></div><div><b>' + (d / (t / 3600)).toFixed(1) + '</b><span>' + esc(L('كم/س', 'km/h')) + '</span></div><div><b>' + mmss(t) + '</b><span>' + esc(L('الزمن', 'Time')) + '</span></div></div>';
      const raceTime = (km) => t * Math.pow(km / d, 1.06);
      x += '<div class="ap-chrows apt-races">' + [[10, L('10 كم', '10K')], [21.0975, L('نصف ماراثون', 'Half marathon')]].map((rc) => '<div class="ap-chrow"><img src="assets/c/tool-race.webp" alt="" aria-hidden="true"><span><b>' + esc(rc[1]) + '</b></span><i><bdi dir="ltr">' + mmss(raceTime(rc[0])) + '</bdi></i></div>').join('') + '</div>';
      const all = '<details class="apt-more"><summary>' + esc(L('كل التوقعات', 'All predictions')) + '</summary><div class="ap-card" style="margin:0">' + RACES.map((rc) => '<div class="ap-food"><span>' + rc[1] + '</span><em>' + mmss(raceTime(rc[0])) + '</em></div>').join('') + '<div class="ap-food"><span>' + esc(L('وتيرة /ميل', 'pace /mile')) + '</span><em>' + pstr(t / d * 1.609344) + '</em></div></div><div class="ap-note">' + esc(L('التوقعات تقدير بمعادلة Riegel، وتفترض تدريبًا كافيًا للمسافة. وكلما زادت المسافة عن التي ركضتها قلّت الدقة.', 'Predictions use the Riegel formula and assume enough training for the distance. Accuracy drops the further the target distance is from your input.')) + '</div></details>';
      o.innerHTML = x; const more = $('#apt-all', body); if (more) more.innerHTML = all; else o.insertAdjacentHTML('beforeend', all);
    };
    ['#apt-pd', '#apt-pm', '#apt-ps'].forEach((s) => $(s, body).addEventListener('input', pc)); pc();
    if (R.st !== 'idle') runPaint();
  }

  /* ================================================================ video analysis */
  const V = { panes: [], fps: 30, pin: false, tool: 'none', listeners: [] };
  function vidClean() { V.panes.forEach((pn) => { try { if (pn.url) URL.revokeObjectURL(pn.url); } catch (e) { /* ignore */ } }); V.panes = []; }
  const ang = (a, b, c2) => {
    const v1 = [a[0] - b[0], a[1] - b[1]], v2 = [c2[0] - b[0], c2[1] - b[1]];
    const m = Math.hypot(v1[0], v1[1]) * Math.hypot(v2[0], v2[1]); if (!m) return 0;
    return Math.round(Math.acos(Math.max(-1, Math.min(1, (v1[0] * v2[0] + v1[1] * v2[1]) / m))) * 180 / Math.PI * 10) / 10;
  };
  function paneDraw(pn) {
    const cv = pn.cv, v = pn.v; if (!cv || !v) return;
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    const dpr = window.devicePixelRatio || 1;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    const t = v.currentTime; const P2 = (q) => [q[0] * w, q[1] * h];
    const shown = pn.shapes.filter((s) => !s.pin || Math.abs(s.t - t) < 0.04);
    const cur = pn.draft ? shown.concat([pn.draft]) : shown;
    g.lineWidth = 2.5; g.font = '600 15px system-ui,Arial'; g.lineCap = 'round';
    cur.forEach((s) => {
      g.strokeStyle = greenHex(); g.fillStyle = greenHex();
      if (s.k === 'line' && s.p.length >= 2) { const a = P2(s.p[0]), b = P2(s.p[1]); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.fillRect(a[0] - 3, a[1] - 3, 6, 6); g.fillRect(b[0] - 3, b[1] - 3, 6, 6); g.fillStyle = '#fff'; const dg = Math.abs(Math.round(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI)); g.fillText((dg > 90 ? 180 - dg : dg) + '° ' + L('عن الأفقي', 'from horizontal'), (a[0] + b[0]) / 2 + 6, (a[1] + b[1]) / 2 - 6); }
      if (s.k === 'angle') {
        const pts = s.p.map(P2); g.beginPath(); pts.forEach((q, i) => { if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }); g.stroke();
        pts.forEach((q) => g.fillRect(q[0] - 3, q[1] - 3, 6, 6));
        if (pts.length === 3) { const a = ang(pts[0], pts[1], pts[2]); g.fillStyle = '#fff'; g.fillText(a + '°', pts[1][0] + 10, pts[1][1] - 10); }
      }
    });
  }
  function paneStep(pn, dir) { if (!pn.v || !pn.v.duration) return; pn.v.pause(); pn.v.currentTime = Math.max(0, Math.min(pn.v.duration, pn.v.currentTime + dir / V.fps)); }
  function viewVideo(body) {
    css();
    if (!V.panes.length) V.panes = [{ id: 0, shapes: [] }];
    const loadedAny = V.panes.some((pn) => pn.url);
    const chip = (on, attr, label) => '<button type="button" class="' + (on ? 'on' : '') + '" ' + attr + '>' + label + '</button>';
    let h = back() + head(L('تحليل الفيديو', 'Video analysis'), L('الفيديو يبقى على جهازك ولا يُرفع.', 'The video stays on your device and is never uploaded.'));
    h += '<div id="apt-vpanes"></div>';
    h += '<div class="abd-chips apt-chips">' + [['none', L('تشغيل', 'Play')], ['line', L('خط', 'Line')], ['angle', L('زاوية', 'Angle')]].map((t) => chip(V.tool === t[0], 'data-vt="' + t[0] + '"', esc(t[1]))).join('') + '</div>';
    h += '<p class="apt-hint">' + esc(L('سرعة التصوير: كلما زاد عدد الصور في الثانية (fps) ظهرت الحركة السريعة أوضح.', 'Filming speed: the more frames per second (fps), the clearer fast movement is.')) + '</p>';
    h += '<div class="abd-chips apt-chips">' + [24, 30, 60].map((f) => chip(V.fps === f, 'data-vf="' + f + '"', '<bdi dir="ltr">' + f + ' fps</bdi>')).join('') + '</div>';
    h += '<p class="apt-hint">' + esc(L('سرعة العرض: 0.25× بطيء جدًا، و1× السرعة العادية.', 'Playback speed: 0.25× very slow, 1× normal.')) + '</p>';
    h += '<div class="abd-chips apt-chips">' + [0.25, 0.5, 1].map((v) => chip((V.rate || 1) === v, 'data-vs="' + v + '"', '<bdi dir="ltr">' + v + '×</bdi>')).join('') + '</div>';
    h += '<div class="ap-card"' + (loadedAny ? '' : ' hidden') + '><div class="apt-row"><button type="button" class="ap-btn small" id="apt-vplay">' + esc(L('شغّل/أوقف الكل', 'Play/pause all')) + '</button><button type="button" class="ap-btn small ghost" id="apt-vb">−' + esc(L(' إطار', ' frame')) + '</button><button type="button" class="ap-btn small ghost" id="apt-vf">+' + esc(L(' إطار', ' frame')) + '</button></div><input type="range" id="apt-vr" min="0" max="1000" value="0" aria-label="seek"></div>';
    h += '<div class="ap-actions ap-chgo"><button type="button" class="ap-btn" id="apt-vsnap">' + esc(L('حفظ لقطة', 'Save snapshot')) + '</button><button type="button" class="ap-btn ghost" id="apt-vpick">' + esc(L('اختر فيديو', 'Choose video')) + '</button></div>';
    h += '<div class="abd-chips apt-chips apt-minor"><button type="button" id="apt-vpin" class="' + (V.pin ? 'on' : '') + '">' + esc(L('الرسم على هذه اللقطة فقط', 'Draw on this frame only')) + '</button><button type="button" id="apt-vadd">' + esc(V.panes.length < 2 ? L('+ فيديو آخر للمقارنة', '+ Add second video to compare') : L('احذف الفيديو الثاني', 'Remove second video')) + '</button><button type="button" id="apt-vclr">' + esc(L('امسح الرسم', 'Clear drawings')) + '</button></div>';
    body.innerHTML = h; wireBack(body); focus(body);
    const box = $('#apt-vpanes', body);
    V.panes.forEach((pn, idx) => {
      const wrap = document.createElement('div');
      const two = V.panes.length > 1;
      wrap.innerHTML = '<div class="apt-pane">' + (two ? '<div class="ap-row"><b>' + (idx ? 'B' : 'A') + '</b><label class="ap-btn small ghost" style="margin:0">' + esc(L('اختر فيديو', 'Choose video')) + '<input type="file" accept="video/*" hidden></label></div>' : '<input type="file" accept="video/*" hidden>') + (pn.url ? '<div class="apt-vp"></div>' : '<img class="apt-hero apt-vpic" src="assets/c/tool-video.webp" alt="" aria-hidden="true"><div class="apt-vp" hidden></div>') + '</div>';
      box.appendChild(wrap);
      const vp = $('.apt-vp', wrap), fi = $('input', wrap);
      if (pn.url) {
        const v = document.createElement('video'); v.src = pn.url; v.playsInline = true; v.muted = true; v.preload = 'auto'; v.setAttribute('playsinline', '');
        const cv = document.createElement('canvas'); vp.appendChild(v); vp.appendChild(cv); pn.v = v; pn.cv = cv; v.playbackRate = V.rate || 1;
        if (pn.time) v.addEventListener('loadedmetadata', () => { v.currentTime = pn.time; }, { once: true });
        ['timeupdate', 'seeked', 'loadedmetadata', 'play', 'pause'].forEach((ev) => v.addEventListener(ev, () => { pn.time = v.currentTime; paneDraw(pn); const r = $('#apt-vr'); if (r && idx === 0 && v.duration) r.value = Math.round(v.currentTime / v.duration * 1000); }));
        try { new ResizeObserver(() => paneDraw(pn)).observe(vp); } catch (e) { /* ignore */ }
        cv.style.pointerEvents = V.tool === 'none' ? 'none' : 'auto';
        const pos = (e) => { const r = cv.getBoundingClientRect(); return [Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))]; };
        cv.addEventListener('pointerdown', (e) => {
          if (V.tool === 'none') return; e.preventDefault(); v.pause(); const q = pos(e);
          if (V.tool === 'line') { pn.draft = { k: 'line', p: [q, q], t: v.currentTime, pin: V.pin }; try { cv.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ } }
          else { if (!pn.draft || pn.draft.k !== 'angle') pn.draft = { k: 'angle', p: [], t: v.currentTime, pin: V.pin }; pn.draft.p.push(q); if (pn.draft.p.length === 3) { pn.shapes.push(pn.draft); pn.draft = null; } }
          paneDraw(pn);
        });
        cv.addEventListener('pointermove', (e) => { if (pn.draft && pn.draft.k === 'line' && e.buttons) { pn.draft.p[1] = pos(e); paneDraw(pn); } });
        cv.addEventListener('pointerup', () => { if (pn.draft && pn.draft.k === 'line') { const d = pn.draft.p; if (Math.hypot(d[1][0] - d[0][0], d[1][1] - d[0][1]) > 0.01) pn.shapes.push(pn.draft); pn.draft = null; paneDraw(pn); } });
      }
      fi.addEventListener('change', () => { const f = fi.files && fi.files[0]; if (!f) return; if (pn.url) { try { URL.revokeObjectURL(pn.url); } catch (e) { /* ignore */ } } pn.url = URL.createObjectURL(f); pn.shapes = []; pn.draft = null; pn.time = 0; c.draw(); });
    });
    const all = (fn) => V.panes.forEach((pn) => { if (pn.v) fn(pn); });
    $$('[data-vt]', body).forEach((b) => b.addEventListener('click', () => { V.tool = b.dataset.vt; V.panes.forEach((pn) => { pn.draft = null; }); c.draw(); }));
    $$('[data-vf]', body).forEach((b) => b.addEventListener('click', () => { V.fps = Number(b.dataset.vf); c.draw(); }));
    $('#apt-vpin', body).addEventListener('click', () => { V.pin = !V.pin; c.draw(); });
    $('#apt-vplay', body).addEventListener('click', () => { const anyPlaying = V.panes.some((pn) => pn.v && !pn.v.paused); all((pn) => { if (anyPlaying) pn.v.pause(); else pn.v.play().catch(() => {}); }); });
    $('#apt-vb', body).addEventListener('click', () => all((pn) => paneStep(pn, -1)));
    $('#apt-vf', body).addEventListener('click', () => all((pn) => paneStep(pn, 1)));
    $$('[data-vs]', body).forEach((b) => b.addEventListener('click', () => { V.rate = Number(b.dataset.vs); $$('[data-vs]', body).forEach((x) => x.classList.toggle('on', x === b)); all((pn) => { pn.v.playbackRate = V.rate; }); }));
    $('#apt-vpick', body).addEventListener('click', () => { const fi = $('#apt-vpanes input[type=file]', body); if (fi) fi.click(); });
    $('#apt-vr', body).addEventListener('input', (e) => all((pn) => { if (pn.v.duration) { pn.v.pause(); pn.v.currentTime = Number(e.target.value) / 1000 * pn.v.duration; } }));
    $('#apt-vadd', body).addEventListener('click', () => { if (V.panes.length < 2) V.panes.push({ id: 1, shapes: [] }); else { const x = V.panes.pop(); if (x.url) { try { URL.revokeObjectURL(x.url); } catch (e) { /* ignore */ } } } c.draw(); });
    $('#apt-vclr', body).addEventListener('click', () => { V.panes.forEach((pn) => { pn.shapes = []; pn.draft = null; paneDraw(pn); }); });
    $('#apt-vsnap', body).addEventListener('click', () => {
      const loaded = V.panes.filter((pn) => pn.v && pn.v.videoWidth); if (!loaded.length) { c.toast(L('افتح فيديو الأول', 'Open a video first')); return; }
      const W = loaded[0].v.videoWidth, H = loaded[0].v.videoHeight; const out = document.createElement('canvas'); out.width = W * loaded.length; out.height = H; const g = out.getContext('2d');
      loaded.forEach((pn, i) => {
        g.drawImage(pn.v, i * W, 0, W, H);
        const cv = pn.cv; if (cv && cv.width) g.drawImage(cv, 0, 0, cv.width, cv.height, i * W, 0, W, H);
      });
      out.toBlob((blob) => { if (!blob) return; const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'adam-frame.png'; document.body.appendChild(a); a.click(); a.remove(); }, 'image/png');
    });
  }

  /* ================================================================ court board (adam-board.js) */
  const BOARD = createBoard({ c: c, L: L, esc: esc, P: P, back: back, wireBack: wireBack });

  /* ================================================================ router */
  function viewTools(body) {
    css();
    const want = window.adamPendingActivity;
    if (want) {
      window.adamPendingActivity = null;
      S.sec = 'run';
      if (want !== 'pick' && R.st === 'idle') { R.kind = kindOf(want); R.done = null; setTimeout(runStart, 0); }
    }
    if (S.sec === 'plate') return viewPlate(body);
    if (S.sec === 'lift') return viewLift(body);
    if (S.sec === 'run') return viewRun(body);
    if (S.sec === 'video') return viewVideo(body);
    if (S.sec === 'board') return BOARD.view(body);
    return viewMenu(body);
  }
  /* leaving the tab: free video memory; a running GPS run keeps going (it is shown again when you come back) */
  function stopTools() { vidClean(); BOARD.leave(); }
  function resetSection() { S.sec = 'menu'; }
  function openSection(k) { S.sec = k; }
  return { goSec: (x) => { S.sec = x; },  viewTools: viewTools, stopTools: stopTools, resetSection: resetSection, openSection: openSection };
}
