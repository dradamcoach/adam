// ADAM+ — ready rehab programmes (approved screens 185, 190-193).
// Data: the app's own rehab protocols (rehab-templates.js + library/rehab-extra.js). Progress lives in plus.rehabProg / plus.rehabLog.
import { REHAB_TEMPLATES } from './rehab-templates.js';
import { REHAB_TEMPLATES_EXTRA } from './library/rehab-extra.js';
import { heavyPhase } from './rehab-templates.js';

const ALL = REHAB_TEMPLATES.concat(REHAB_TEMPLATES_EXTRA);
const PHOTOS = new Set(['ankle_chronic_instability', 'ankle_lateral_sprain', 'ankle_post_fracture_return', 'calf_strain', 'elbow_medial_epicondylalgia', 'groin_adductor_strain', 'hamstring_proximal_tendinopathy', 'hamstring_strain', 'hip_fai_conservative', 'knee_acl_postop', 'knee_itb_syndrome', 'knee_meniscus_nonop', 'knee_oa', 'knee_patellofemoral', 'low_back_nonspecific', 'low_back_radicular_conservative', 'neck_cervicogenic_headache_conservative', 'plantar_fasciitis', 'quad_strain', 'shin_splints', 'shoulder_ac_joint_sprain', 'shoulder_instability_nonop', 'shoulder_subacromial_pain', 'si_joint_dysfunction', 'thoracic_stiffness_posture', 'wrist_carpal_tunnel_conservative', 'wrist_de_quervain']);
const AREA = { shoulder: ['الكتف', 'Shoulder'], elbow: ['الكوع', 'Elbow'], wrist: ['الرسغ', 'Wrist'], hip: ['الحوض', 'Hip'], knee: ['الركبة', 'Knee'], ankle: ['الكاحل', 'Ankle'], lower_back: ['أسفل الظهر', 'Lower back'], back: ['أعلى الظهر', 'Upper back'], neck: ['الرقبة', 'Neck'], foot: ['القدم', 'Foot'], other: ['العضلات', 'Muscle'] };
const AREA_PIC = { shoulder: 'shoulder', elbow: 'elbow', hip: 'hip', knee: 'knee', ankle: 'ankle', foot: 'foot', neck: 'neck', lower_back: 'low_back', back: 'low_back' };
const TILES = [['shoulder', 'shoulder'], ['elbow', 'elbow'], ['wrist', 'wrist'], ['hip', 'hip'], ['knee', 'knee'], ['ankle', 'ankle']];
const MUSCLES = [['shoulder', 'الكتف', 'Shoulder', (p) => p.bodyPart === 'shoulder'], ['lowback', 'أسفل الظهر', 'Lower back', (p) => p.bodyPart === 'lower_back'], ['hamstring', 'الفخذ الخلفي', 'Hamstrings', (p) => p.id.indexOf('hamstring') === 0], ['calf', 'السمانة', 'Calves', (p) => p.id === 'calf_strain' || p.id === 'achilles_tendinopathy'],
  ['neck', 'الرقبة', 'Neck', (p) => p.bodyPart === 'neck'], ['quad', 'الفخذ الأمامي', 'Quads', (p) => p.id === 'quad_strain' || p.id === 'knee_patellar_tendinopathy'], ['glute', 'المقعدة', 'Glutes', (p) => p.id === 'hip_gluteal_tendinopathy' || p.id === 'si_joint_dysfunction'], ['forearm', 'الساعد', 'Forearm', (p) => p.bodyPart === 'elbow' || p.bodyPart === 'wrist']];
const PAIN_AREA = { shoulder: 'shoulder', neck: 'neck', elbow: 'elbow', hip: 'hip', knee: 'knee', ankle: 'ankle', foot: 'foot', lower_back: 'low_back' };

export function createRehab(c) {
  const L = c.L, esc = c.esc;
  const UI = { view: 'areas', filter: null, filterName: '', sel: '', id: '', phase: 0, ex: 0, pain: -1, msg: '' };
  const tx = (o) => (o ? L(o.ar, o.en) : '');
  const byId = (id) => ALL.find((p) => p.id === id);
  const prog = () => c.plus().rehabProg || null;
  const pic = (p) => (PHOTOS.has(p.id) ? 'media-rehab/' + p.id + '.jpg' : AREA_PIC[p.bodyPart] ? 'media-rehab/area-' + AREA_PIC[p.bodyPart] + '.jpg' : 'assets/c/rp-a-wrist.webp');
  const areaName = (p) => L((AREA[p.bodyPart] || AREA.other)[0], (AREA[p.bodyPart] || AREA.other)[1]);
  const exCount = (p) => p.phases.reduce((n, ph) => n + ph.exercises.length, 0);
  const head = (title, sub) => '<div class="ap-guide"><h2>' + esc(title) + '</h2><p>' + esc(sub) + '</p>';
  const back = '<button type="button" data-bc-back hidden></button></div>';
  const thumb = (ex) => { const src = c.exPic(ex.name) || 'assets/c/hb-stretch.webp'; return '<span class="ap-th"><img src="' + esc(src) + '" alt="" loading="lazy"></span>'; };
  const dose = (ex) => L(ex.sets + ' × ' + ex.reps, ex.sets + ' × ' + ex.reps);
  const exRows = (ph, cur) => '<div class="ap-rows">' + ph.exercises.map((ex, i) => '<div class="ap-frow' + (i === cur ? ' on' : '') + '">' + thumb(ex) + '<b>' + esc(tx(ex.name)) + '<small><bdi>' + esc(dose(ex)) + '</bdi></small></b><em>' + (cur >= 0 ? i + 1 : '') + '</em></div>').join('') + '</div>';
  const painRow = () => '<div class="ap-serv"><b>' + esc(L('الألم الآن', 'Pain now')) + '</b></div><div class="ap-scale">' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => '<button type="button" data-rpain="' + n + '" class="' + (UI.pain === n ? 'on' : '') + '">' + n + '</button>').join('') + '</div>';
  const caution = () => '<p class="ap-note">' + esc(L('برنامج إرشادي عام وليس تشخيصًا. إذا كان الألم شديدًا أو مفاجئًا، أو فيه تورم أو تنميل، فكلّم الطبيب قبل البدء.', 'General guidance, not a diagnosis. With severe or sudden pain, swelling or numbness, see a doctor first.')) + '</p>';
  const go = (view) => { UI.view = view; UI.msg = ''; c.draw(); };

  function view(body) {
    const p = byId(UI.id);
    if (UI.view === 'list') list(body);
    else if (UI.view === 'detail' && p) detail(body, p);
    else if (UI.view === 'session' && p) session(body, p);
    else if (UI.view === 'close' && p) closePhase(body, p);
    else areas(body);
    const ov = body.closest('#adam-plus'); if (ov) ov.classList.add('ap-focus', 'ap-scr');
  }

  function areas(body) {
    let h = head(L('برامج التأهيل', 'Rehab programmes'), L('اختر مكان المشكلة.', 'Pick where the problem is.')) +
      '<div class="ap-rtiles">' + TILES.map((t) => '<button type="button" data-rarea="' + t[0] + '"><img src="assets/c/rp-a-' + t[1] + '.webp" alt=""><span>' + esc(L(AREA[t[0]][0], AREA[t[0]][1])) + '</span></button>').join('') + '</div>' +
      '<div class="ap-serv"><b>' + esc(L('أو اختر العضلة', 'Or pick the muscle')) + '</b></div><div class="ap-rtiles four">' + MUSCLES.map((m) => '<button type="button" data-rmus="' + m[0] + '"><img src="assets/c/rp-m-' + m[0] + '.webp" alt=""><span>' + esc(L(m[1], m[2])) + '</span></button>').join('') + '</div>' +
      '<div style="text-align:center"><button type="button" class="ap-link" id="ap-rall">' + esc(L('كل البرامج (' + ALL.length + ')', 'All programmes (' + ALL.length + ')')) + '</button></div>' + back +
      '<div class="ap-bottom ap-rbtns"><button type="button" class="ap-btn ghost" id="ap-rmed">' + esc(L('المكتبة الطبية (غير الإصابات)', 'Medical library')) + '</button><button type="button" class="ap-btn outline" id="ap-rreport">' + esc(L('بلّغ عن إصابة', 'Report an injury')) + '</button></div>';
    body.innerHTML = h;
    const open = (filter, name) => { UI.filter = filter; UI.filterName = name; UI.sel = ''; go('list'); };
    body.querySelectorAll('[data-rarea]').forEach((b) => b.addEventListener('click', () => open(b.dataset.rarea, '')));
    body.querySelectorAll('[data-rmus]').forEach((b) => b.addEventListener('click', () => { const m = MUSCLES.find((x) => x[0] === b.dataset.rmus); open('m:' + m[0], L(m[1], m[2])); }));
    body.querySelector('#ap-rall').addEventListener('click', () => open(null, ''));
    body.querySelector('[data-bc-back]').addEventListener('click', () => c.leave());
    body.querySelector('#ap-rmed').addEventListener('click', () => c.mainApp('open-medlib-btn'));
    body.querySelector('#ap-rreport').addEventListener('click', () => c.mainApp('report-injury-btn'));
  }

  function filtered() {
    const f = UI.filter;
    if (!f) return ALL;
    if (f.indexOf('m:') === 0) { const m = MUSCLES.find((x) => x[0] === f.slice(2)); return ALL.filter(m[3]); }
    return ALL.filter((p) => p.bodyPart === f);
  }

  function list(body) {
    const items = filtered();
    const parts = new Set(ALL.map((p) => p.bodyPart)).size;
    const sub = UI.filter ? (UI.filterName || L((AREA[UI.filter] || AREA.other)[0], (AREA[UI.filter] || AREA.other)[1])) + ' · ' + (items.length === 1 ? L('برنامج واحد', '1 programme') : items.length === 2 ? L('برنامجان', '2 programmes') : items.length + L(items.length <= 10 ? ' برامج' : ' برنامجًا', ' programmes')) : L(ALL.length + ' برنامجًا في ' + parts + ' مناطق.', ALL.length + ' programmes in ' + parts + ' areas.');
    if (!items.some((p) => p.id === UI.sel)) UI.sel = items.length ? items[0].id : '';
    let h = head(L('برامج تأهيل جاهزة', 'Ready rehab programmes'), sub) +
      '<div class="ap-rstrip">' + ['wrist', 'elbow', 'ankle', 'shoulder', 'lower_back', 'knee'].slice().reverse().map((a) => '<button type="button" data-rf="' + a + '" class="' + (UI.filter === a ? 'on' : '') + '"><img src="' + (a === 'wrist' ? 'assets/c/rp-a-wrist.webp' : 'media-rehab/area-' + AREA_PIC[a] + '.jpg') + '" alt=""><span>' + esc(a === 'lower_back' ? L('الظهر', 'Back') : L(AREA[a][0], AREA[a][1])) + '</span></button>').join('') + '</div>' +
      '<div class="ap-rcards">' + items.map((p) => '<button type="button" data-rsel="' + p.id + '" class="' + (p.id === UI.sel ? 'on' : '') + '"><img src="' + pic(p) + '" alt="" loading="lazy"><span>' + esc(tx(p.name)) + '</span></button>').join('') + '</div>' + back +
      '<div class="ap-bottom"><button type="button" class="ap-btn" id="ap-rpick">' + esc(L('اختيار البرنامج', 'Choose this programme')) + '</button></div>';
    body.innerHTML = h;
    body.querySelectorAll('[data-rf]').forEach((b) => b.addEventListener('click', () => { UI.filter = UI.filter === b.dataset.rf ? null : b.dataset.rf; UI.filterName = ''; UI.sel = ''; c.draw(); }));
    body.querySelectorAll('[data-rsel]').forEach((b) => b.addEventListener('click', () => { if (UI.sel === b.dataset.rsel) { UI.id = UI.sel; go('detail'); return; } UI.sel = b.dataset.rsel; body.querySelectorAll('[data-rsel]').forEach((x) => x.classList.toggle('on', x === b)); }));
    body.querySelector('#ap-rpick').addEventListener('click', () => { if (!UI.sel) return; UI.id = UI.sel; go('detail'); });
    body.querySelector('[data-bc-back]').addEventListener('click', () => go('areas'));
  }

  const curPhase = (p) => { const s = prog(); return s && s.id === p.id ? Math.min(s.phase || 0, p.phases.length - 1) : 0; };
  const ORD = [['الأولى', 'first'], ['الثانية', 'second'], ['الثالثة', 'third'], ['الرابعة', 'fourth'], ['الخامسة', 'fifth']];

  function detail(body, p) {
    const cur = curPhase(p);
    let h = head(tx(p.name), areaName(p) + ' · ' + p.phases.length + L(' مراحل · ', ' phases · ') + exCount(p) + L(' تمرينًا', ' exercises')) +
      '<img class="ap-tphoto wide ap-rhero" src="' + pic(p) + '" alt=""><p class="ap-about">' + esc(tx(p.about)) + '</p><div class="ap-rows">' +
      p.phases.map((ph, i) => '<button type="button" class="ap-frow' + (i === cur ? ' on' : '') + '" data-rph="' + i + '">' + thumb(ph.exercises[0]) + '<b>' + esc(tx(ph.name)) + '<small>' + esc(i === cur ? L('المرحلة الحالية', 'Current phase') : tx(ph.goal)) + '</small></b><em>' + (i + 1) + '</em></button>').join('') + '</div>' +
      caution() + '<div style="text-align:center"><button type="button" class="ap-link" id="ap-rask">' + esc(L('تحدّث مع متخصص التأهيل (مجانًا)', 'Talk to a rehab specialist (free)')) + '</button></div>' + back +
      '<div class="ap-bottom two"><button type="button" class="ap-btn" id="ap-rstart">' + esc(L('ابدأ المرحلة ' + (ORD[cur] || ORD[0])[0], 'Start the ' + (ORD[cur] || ORD[0])[1] + ' phase')) + '</button><button type="button" class="ap-btn ghost" id="ap-rexs">' + esc(L('التمارين', 'Exercises')) + '</button></div>';
    body.innerHTML = h;
    const toSession = (i) => { UI.phase = i; UI.ex = 0; UI.pain = -1; go('session'); };
    body.querySelectorAll('[data-rph]').forEach((b) => b.addEventListener('click', () => toSession(Number(b.dataset.rph))));
    body.querySelector('#ap-rstart').addEventListener('click', () => { c.plus().rehabProg = { id: p.id, phase: cur, since: c.stamp() }; c.persist(); toSession(cur); });
    body.querySelector('#ap-rexs').addEventListener('click', () => toSession(cur));
    body.querySelector('#ap-rask').addEventListener('click', () => c.consult(tx(p.name)));
    body.querySelector('[data-bc-back]').addEventListener('click', () => go('list'));
  }

  function steps(ph, from) {
    const out = [];
    ph.exercises.slice(from).forEach((ex, k) => {
      const sets = Math.max(1, Number(ex.sets) || 1);
      const img = c.exPic(ex.name) || '';
      for (let r = 1; r <= sets; r++) {
        out.push({ kind: 'work', manual: true, reps: String(ex.reps), name: tx(ex.name), label: L('المجموعة ' + r + ' من ' + sets, 'Set ' + r + '/' + sets), cue: tx(ex.goal), img: img });
        const last = r === sets && from + k === ph.exercises.length - 1;
        if (!last) out.push({ kind: 'rest', dur: heavyPhase(ph) ? 150 : 30, name: tx(r === sets ? ph.exercises[from + k + 1].name : ex.name), label: L('راحة، التالي:', 'Rest, next:'), cue: '', img: img });
      }
    });
    return out;
  }

  function session(body, p) {
    const ph = p.phases[UI.phase] || p.phases[0];
    let h = head(L('جلسة اليوم', 'Today\u2019s session'), tx(ph.name) + ' · ' + L('التمرين 1 من ' + ph.exercises.length, 'exercise 1 of ' + ph.exercises.length)) +
      exRows(ph, UI.ex) + painRow() + '<p class="ap-note">' + esc(L('المنطقة الآمنة في هذه المرحلة: 0 إلى ' + (p.safe || 3) + '.', 'The safe zone in this phase: 0 to ' + (p.safe || 3) + '.')) + '</p>' +
      (UI.msg ? '<p class="ap-note ap-warnline" role="status">' + esc(UI.msg) + '</p>' : '') + back +
      '<div class="ap-bottom two"><button type="button" class="ap-btn" id="ap-rplay">' + esc(L('ابدأ التمرين الأول', 'Start the first exercise')) + '</button><button type="button" class="ap-btn ghost" id="ap-rend">' + esc(L('أنهِ الجلسة', 'End session')) + '</button></div>';
    body.innerHTML = h;
    body.querySelectorAll('[data-rpain]').forEach((b) => b.addEventListener('click', () => {
      UI.pain = Number(b.dataset.rpain);
      UI.msg = UI.pain > (p.safe || 3) ? L('الألم أعلى من المنطقة الآمنة. خفّف المدى أو أوقف الجلسة، وكلّم المتخصص إذا استمر.', 'Pain is above the safe zone. Reduce the range or stop, and ask a specialist if it persists.') : '';
      const t = body.scrollTop; c.draw(); body.scrollTop = t;
    }));
    body.querySelector('#ap-rplay').addEventListener('click', () => {
      c.plus().rehabProg = { id: p.id, phase: UI.phase, since: (prog() && prog().since) || c.stamp() }; c.persist();
      c.play(steps(ph, 0), tx(p.name) + ' · ' + tx(ph.name));
    });
    body.querySelector('#ap-rend').addEventListener('click', () => go('close'));
    body.querySelector('[data-bc-back]').addEventListener('click', () => go('detail'));
  }

  function closePhase(body, p) {
    const ph = p.phases[UI.phase] || p.phases[0];
    const last = UI.phase >= p.phases.length - 1;
    let h = head(L('إغلاق المرحلة', 'Close the phase'), L('المرحلة ' + (UI.phase + 1) + ' من ' + p.phases.length, 'Phase ' + (UI.phase + 1) + ' of ' + p.phases.length)) +
      '<div class="ap-rcrit"><img src="' + pic(p) + '" alt=""><div><b>' + esc(L('معيار الانتقال', 'Criteria to move on')) + '</b><span>' + esc(tx(ph.criteria)) + '</span></div></div>' +
      painRow() + '<div class="ap-serv"><b>' + esc(L('تمارين المرحلة', 'Phase exercises')) + '</b></div>' + exRows(ph, -1) +
      (UI.msg ? '<p class="ap-note ap-warnline" role="status">' + esc(UI.msg) + '</p>' : '') + back +
      '<div class="ap-bottom two"><button type="button" class="ap-btn" id="ap-rlog">' + esc(L('سجّل النتيجة', 'Save the result')) + '</button><button type="button" class="ap-btn ghost" id="ap-rstay">' + esc(L('ابقَ في المرحلة', 'Stay in phase')) + '</button></div>';
    body.innerHTML = h;
    const record = (move) => {
      const s = c.plus();
      s.rehabLog = (s.rehabLog || []).concat([{ d: c.stamp(), id: p.id, phase: UI.phase, pain: UI.pain }]).slice(-120);
      if (PAIN_AREA[p.bodyPart]) s.pain = (s.pain || []).concat([{ d: c.stamp(), area: PAIN_AREA[p.bodyPart], level: UI.pain, since: 'week', flags: [] }]).slice(-60);
      s.rehabProg = { id: p.id, phase: move ? Math.min(UI.phase + 1, p.phases.length - 1) : UI.phase, since: (prog() && prog().since) || c.stamp() };
      c.persist();
    };
    body.querySelectorAll('[data-rpain]').forEach((b) => b.addEventListener('click', () => { UI.pain = Number(b.dataset.rpain); UI.msg = ''; const t = body.scrollTop; c.draw(); body.scrollTop = t; }));
    body.querySelector('#ap-rlog').addEventListener('click', () => {
      if (UI.pain < 0) { c.toast(L('اختر مقدار الألم الآن', 'Pick your pain level')); return; }
      const move = UI.pain < 3 && !last;
      record(move);
      if (UI.pain >= 3) { UI.msg = L('سُجّلت النتيجة. الألم ما زال 3 أو أكثر، فابقَ في هذه المرحلة.', 'Saved. Pain is still 3 or more, so stay in this phase.'); c.draw(); return; }
      c.toast(move ? L('انتقلت إلى المرحلة التالية', 'Moved to the next phase') : L('أتممت آخر مرحلة', 'Last phase complete'));
      UI.pain = -1; go('detail');
    });
    body.querySelector('#ap-rstay').addEventListener('click', () => { if (UI.pain >= 0) record(false); UI.pain = -1; go('detail'); });
    body.querySelector('[data-bc-back]').addEventListener('click', () => go('session'));
  }

  return {
    view: view,
    openAreas: () => { UI.view = 'areas'; UI.msg = ''; },
    openCurrent: () => { const s = prog(); if (s && byId(s.id)) { UI.id = s.id; UI.view = 'detail'; } else UI.view = 'areas'; },
    currentName: () => { const s = prog(); const p = s && byId(s.id); return p ? tx(p.name) + ' · ' + L('المرحلة ', 'phase ') + (curPhase(p) + 1) : ''; }
  };
}
