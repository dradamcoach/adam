/*
 * ADAM+ — الرحلات · الطلعات · سؤال اليوم · خطتي · أكلي · تأهيلي
 * ملف منفصل عن app.js (بيتحمّل عند أول فتح). كل الشاشات عربي/إنجليزي.
 * البيانات الشخصية بتتخزن على الجهاز، وبتتزامن مع مستند checkins/{email}
 * (حقل plus) لو الحساب مسموح له. الطلعات بتحتاج قواعد events في Firestore.
 */
import { JOURNEYS, GOVERNORATES, EVENT_TYPES, INJURY_AREAS, DIETS, GOALS, GOAL_KEYWORDS } from './adam-plus-data.js';
import { SPORTS, SPORT_GROUPS, SPORT_TEMPLATES } from './sports.js';
import { EXERCISE_LIBRARY } from './exercise-library.js';
import { UNIFIED_EXERCISES } from './library/exercises-unified.js?v=3';
import { EXERCISE_WEBP } from './library/exercise-webp.js?v=4';
import { FOOD_LIBRARY, FOOD_SERVINGS, FOOD_CATEGORIES } from './food-library.js';
import { NUTRITION_PROGRAMS } from './nutrition-programs.js';
import { CHALLENGES, WEEKLY, TENMIN, STRETCH_MOVES, STRETCH_ROUTINES, RECIPES } from './adam-plus-data2.js?v=7';
import { TIMER_GUIDE } from './adam-plus-guide.js';
import { RECIPES_EXTRA } from './adam-plus-recipes2.js?v=5';
import { RECIPES_SOUPS } from './adam-plus-soups.js?v=3';
import { RECIPES_ARAB } from './library/recipes-arab.js?v=1';
import { viewCycle } from './features/cycle-tracker.js?v=1';
import { viewPreg, pregAllowed, pregFlags, pregnantNow } from './features/pregnancy.js?v=12';
import { CIRC_EXTRA } from './adam-plus-circuits2.js';
import { MUSIC_LISTS, MUSIC_MOODS } from './adam-plus-music2.js';
import { bioCards, bioCardsWire } from './features/bio-cards.js?v=3';
import { createTests } from './adam-plus-tests.js';
import { createTools } from './adam-plus-tools.js?v=office3';
import { STRETCH_MOVES_EXTRA, STRETCH_ROUTINES_EXTRA } from './adam-plus-stretch2.js';
import { createDcViews } from './features/dc-views.js?v=2';
import { OFFICE_MOVES, OFFICE_ROUTINES, OFFICE_IDS } from './features/office.js?v=1';
import { TEAM_DRILLS } from './features/team-drills.js?v=1';
const ALL_MOVES = Object.assign({}, STRETCH_MOVES, STRETCH_MOVES_EXTRA, OFFICE_MOVES);
const ALL_ROUTINES = STRETCH_ROUTINES.concat(STRETCH_ROUTINES_EXTRA, OFFICE_ROUTINES);
const ALL_RECIPES = RECIPES.concat(RECIPES_EXTRA, RECIPES_SOUPS, RECIPES_ARAB);
import { foodArt, foodPhoto } from './food-art.js?v=3';
import { MU, JOINTS, PATTERNS, GAIT, POSTURE, INJURIES, PRINCIPLES, PLANES, derive, bioIndex, norm, jointById, patternById } from './adam-biomech.js?v=5';
import { arHit, fushaQuery } from './library/ar-fusha.js';
import { greenHex } from './features/green.js?v=1';

const FB_APP = 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
const FB_FS = 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
const FB_AUTH = 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';

/* ---------------------------------------------------------------- أدوات */
const lang = () => (document.documentElement.lang === 'en' ? 'en' : 'ar');
const L = (ar, en) => (lang() === 'en' ? en : ar);
const pick = (o) => (o && (o[lang()] || o.ar || o.en)) || '';
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (sel, root) => (root || document).querySelector(sel);
const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
const stamp = (d) => { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const addDays = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return stamp(d); };
const daysBetween = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 86400000);
const nameOf = (o) => (lang() === 'en' ? (o.en || o.ar) : (o.ar || o.en)) || '';
const SPORT_BY_ID = {}; SPORTS.forEach((s) => { SPORT_BY_ID[s.id] = s; });
const GOV_BY_ID = {}; GOVERNORATES.forEach((g) => { GOV_BY_ID[g[0]] = g; });
const FOOD_BY_ID = {}; let foodsAll = FOOD_LIBRARY.slice(); foodsAll.forEach((f) => { FOOD_BY_ID[f.id] = f; });
/* نفس الكتالوج الموحّد اللي المكتبة والبحث والبرامج بيقروا منه — باني الخطة
   محتاج category/equipment/primaryMuscles/secondaryMuscles بنفس الأسماء،
   فبنحوّل الحقول مرة واحدة هنا بدل ما كل مكان يعمل تحويله. */
const EX_BY_ID = {};
let exAll = UNIFIED_EXERCISES.map((e) => ({
  id: e.id,
  name: { ar: e.ar || e.en || '', en: e.en || e.ar || '' },
  category: e.cat || 'strength',
  equipment: e.eq || '',
  primaryMuscles: e.pm || [],
  secondaryMuscles: e.sm || []
}));
/* الكتالوج نفسه شايل aliases في e.ids (١٤١٤ مفتاح لـ١٣٥٧ عنصر) — بنبني منهم
   كل المفاتيح، فالخطط المحفوظة بالـid القديم بتفضل تلاقي تمرينها. */
exAll.forEach((e) => { EX_BY_ID[e.id] = e; (e.ids || []).forEach((alt) => { if (alt && !EX_BY_ID[alt]) EX_BY_ID[alt] = e; }); });

/* ٨ تمارين كانت في فهرس المكتبة القديم (اللي الخطط المحفوظة ممكن تكون شايلاها)
   ومش موجودة في الكتالوج الموحّد. alias صريح — lookup بس، مش عرض. */
const EX_ALIAS = {
  ad_a_skip: 'dr_trk_a_skip',
  ad_b_skip: 'dr_trk_b_skip',
  ad_strides: 'dr_trk_stride',
  ad_butt_kicks: 'dr_trk_butt_kicks',
  ad_hill_sprint: 'dr_trk_hill_sprint',
  ad_wicket_run: 'dr_trk_wicket_run',
  wg_high_knees: 'dr_trk_high_knees',
  ek_tate_press_with_dumbbell: 'ek_tate_press'
};
Object.keys(EX_ALIAS).forEach((oldId) => { const t = EX_BY_ID[EX_ALIAS[oldId]]; if (t && !EX_BY_ID[oldId]) EX_BY_ID[oldId] = t; });
let programsAll = NUTRITION_PROGRAMS.slice();
const WEEKDAYS = [['السبت', 'Saturday'], ['الأحد', 'Sunday'], ['الاثنين', 'Monday'], ['الثلاثاء', 'Tuesday'], ['الأربعاء', 'Wednesday'], ['الخميس', 'Thursday'], ['الجمعة', 'Friday']];
const SHORT_AR = ['سبت', 'أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة'];
const dayIdx = (d) => (d.getDay() + 1) % 7; /* السبت = 0 */
/* أول يوم في أسبوع العميل (0 سبت، 1 أحد، 2 اثنين): ترتيب العرض بس، ومفاتيح الأيام زي ما هي */
const wStart = () => Number(plus.set && plus.set.wstart) || 0;
const wOrder = () => [0, 1, 2, 3, 4, 5, 6].map((n) => (n + wStart()) % 7);
const weekOffset = (d) => (dayIdx(d) - wStart() + 7) % 7;

async function loadExtras() {
  try { const m = await import('./library/food-extra.js?v=f8'); (m.FOOD_LIBRARY_EXTRA || []).forEach((f) => { if (!FOOD_BY_ID[f.id]) { FOOD_BY_ID[f.id] = f; foodsAll.push(f); } }); } catch (e) { /* عادي */ }
  try { const m = await import('./library/programs-extra.js?v=f6'); (m.NUTRITION_PROGRAMS_EXTRA || []).forEach((p) => { if (!programsAll.some((x) => x.id === p.id)) programsAll.push(p); }); } catch (e) { /* عادي */ }
  try { const m = await import('./library/programs-sports.js?v=f6'); (m.NUTRITION_PROGRAMS_SPORTS || []).forEach((p) => { if (!programsAll.some((x) => x.id === p.id)) programsAll.push(p); }); } catch (e) { /* عادي */ }
}

/* ---------------------------------------------------------------- فايربيس */
const real = {
  async db() {
    if (this._db) return this._db;
    const A = await import(FB_APP); const F = await import(FB_FS);
    this._F = F; this._db = F.getFirestore(A.getApp()); return this._db;
  },
  async email() {
    try { const A = await import(FB_APP); const U = await import(FB_AUTH); const u = U.getAuth(A.getApp()).currentUser; return u && u.email ? u.email.toLowerCase() : ''; } catch (e) { return ''; }
  },
  async loadPlus(email) { const db = await this.db(); const F = this._F; const s = await F.getDoc(F.doc(db, 'checkins', email)); return (s.exists() && s.data().plus) || null; },
  async loadProgress(email) { const db = await this.db(); const F = this._F; const s = await F.getDoc(F.doc(db, 'progress', email)); return s.exists() ? s.data() : null; },
  async savePlus(email, plus) { const db = await this.db(); const F = this._F; await F.setDoc(F.doc(db, 'checkins', email), { plus: plus }, { merge: true }); },
  async providers() { const db = await this.db(); const F = this._F; const s = await F.getDocs(F.collection(db, 'providerPublic')); return s.docs.map((d) => Object.assign({ email: d.id }, d.data())).filter((p) => p.name); },
  async listEvents() {
    const db = await this.db(); const F = this._F;
    const s = await F.getDocs(F.collection(db, 'events'));
    const list = s.docs.map((d) => Object.assign({ id: d.id }, d.data()));
    /* العدد الأكبر بين الأماكن (من غير أسماء) وقايمة المشتركين: الفعاليات القديمة لسه من غير أماكن */
    const count = async (id, sub) => { try { const c = await F.getCountFromServer(F.collection(db, 'events', id, sub)); return c.data().count; } catch (e) { return 0; } };
    await Promise.all(list.slice(0, 60).map(async (ev) => { ev.joinCount = Math.max(await count(ev.id, 'seats'), await count(ev.id, 'joins')); }));
    return list;
  },
  async uid() { try { const A = await import(FB_APP); const U = await import(FB_AUTH); const u = U.getAuth(A.getApp()).currentUser; return (u && u.uid) || ''; } catch (e) { return ''; } },
  async createEvent(ev) {
    const db = await this.db(); const F = this._F; const uid = await this.uid();
    if (uid) {
      const open = Object.assign({}, ev, { organizerUid: uid }); delete open.organizerEmail;
      try { return (await F.addDoc(F.collection(db, 'events'), open)).id; } catch (e) { if (!e || e.code !== 'permission-denied') throw e; }
    }
    return (await F.addDoc(F.collection(db, 'events'), ev)).id;
  },
  async deleteEvent(id) { const db = await this.db(); const F = this._F; await F.deleteDoc(F.doc(db, 'events', id)); },
  /* الاشتراك = joins/{بريدي} + seats/{معرّفي} في كتابة واحدة، ولو القاعدة لسه ماتنشرتش joins لوحدها */
  async join(id, email, name) {
    const db = await this.db(); const F = this._F; const uid = await this.uid();
    const ref = F.doc(db, 'events', id, 'joins', email); const data = { email: email, name: name || '', at: new Date().toISOString() };
    if (uid) {
      try { const b = F.writeBatch(db); b.set(ref, data); b.set(F.doc(db, 'events', id, 'seats', uid), { at: data.at }); await b.commit(); return; }
      catch (e) { if (!e || e.code !== 'permission-denied') throw e; }
    }
    await F.setDoc(ref, data);
  },
  async leave(id, email) {
    const db = await this.db(); const F = this._F; const uid = await this.uid();
    const ref = F.doc(db, 'events', id, 'joins', email);
    if (uid) {
      try { const b = F.writeBatch(db); b.delete(ref); b.delete(F.doc(db, 'events', id, 'seats', uid)); await b.commit(); return; }
      catch (e) { if (!e || e.code !== 'permission-denied') throw e; }
    }
    await F.deleteDoc(ref);
  },
  /* القايمة كاملة للمنظّم والإدارة، وغيرهم يعرف اشتراكه هو بس */
  async joins(id, me) {
    const db = await this.db(); const F = this._F;
    try { const s = await F.getDocs(F.collection(db, 'events', id, 'joins')); return s.docs.map((d) => d.id); }
    catch (e) { if (!me) throw e; const s = await F.getDoc(F.doc(db, 'events', id, 'joins', me)); return s.exists() ? [me] : []; }
  }
};
const fb = () => window.__ADAM_FB_MOCK || real;

/* ---------------------------------------------------------------- حالة */
let EMAIL = '';
let plus = { v: 1, ts: 0, checkins: {}, journey: null, train: null, nutri: null, pain: [], foodq: {}, fast: null, ramadan: false, travel: false, goal: '', chals: {}, profile: null, set: null, sessions: [], skipProfile: false, weekly: null, weeksDone: 0, chalDone: 0, fav: {}, rswap: {}, cart: {}, stretch: { days: {} }, circ: { list: [] } };
let saveTimer = null;
const lsKey = () => 'adamplus:' + (EMAIL || 'guest');

/* Firestore rejects an array inside an array, and one such value makes the whole ADAM+ save fail:
 * GPS route points are stored as {a, o}. Also repairs runs already kept on this device. */
function fixRoutes() {
  (Array.isArray(plus.runs) ? plus.runs : []).forEach((x) => {
    if (x && Array.isArray(x.rt)) x.rt = x.rt.map((p) => (Array.isArray(p) ? { a: p[0], o: p[1] } : p));
  });
}
function persist() {
  fixRoutes();
  plus.ts = Date.now();
  try { localStorage.setItem(lsKey(), JSON.stringify(plus)); } catch (e) { /* مفيش تخزين */ }
  if (!EMAIL) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => { try { await fb().savePlus(EMAIL, plus); } catch (e) {
      console.warn('ADAM+ save failed', e);
      toast(L('تعذّر الحفظ في حسابك. بقيت البيانات على هذا الجهاز فقط.', 'Could not save to your account. The data is kept on this device only.'));
    } }, 1500);
}
async function loadState() {
  EMAIL = (await fb().email()) || '';
  try { const raw = localStorage.getItem(lsKey()); if (raw) plus = Object.assign(plus, JSON.parse(raw)); } catch (e) { /* تجاهل */ }
  if (EMAIL) { try { const r = await fb().loadPlus(EMAIL); if (r && (r.ts || 0) > (plus.ts || 0)) plus = Object.assign(plus, r); } catch (e) { /* تجاهل */ } }
  if (EMAIL) {
    try {
      const g = localStorage.getItem('adamplus:guest');
      if (g) { const gp = JSON.parse(g); if (!plus.ts || plus.ts < 1) plus = Object.assign(plus, gp); else if (!plus.profile && gp.profile) plus.profile = gp.profile; localStorage.removeItem('adamplus:guest'); plus.ts = Date.now(); }
    } catch (e) { /* تجاهل */ }
  }
  plus.sessions = plus.sessions || []; plus.checkins = plus.checkins || {}; plus.pain = plus.pain || []; plus.foodq = plus.foodq || {}; plus.chals = plus.chals || {}; plus.fav = plus.fav || {}; plus.rswap = plus.rswap || {}; plus.cart = plus.cart || {}; plus.stretch = plus.stretch || { days: {} }; plus.stretch.days = plus.stretch.days || {}; plus.circ = plus.circ || { list: [] }; plus.circ.list = plus.circ.list || [];
  /* حماية: لو خطة التمرين المحفوظة ناقصة أو قديمة، نصلحها بدل ما الشاشة تقع */
  try {
    const t = plus.train;
    if (t && typeof t === 'object') {
      if (!t.params || typeof t.params !== 'object') t.params = { goal: 'fitness', days: 0, equip: 'gym' };
      if (!Array.isArray(t.days)) t.days = [];
      t.days = t.days.filter((d) => d && typeof d === 'object' && isFinite(d.wd) && d.wd >= 0 && d.wd <= 6).map((d) => { if (!Array.isArray(d.items)) d.items = []; if (!SPLIT_NAME[d.kind]) d.kind = 'custom'; return d; });
    } else if (t) plus.train = null;
  } catch (e) { plus.train = null; }
}

/* ---------------------------------------------------------------- الإطار */
const TABS = [
  ['me', 'ملفي', 'My profile'], ['journeys', 'الرحلات', 'Journeys'], ['events', 'الفعاليات', 'Events'], ['today', 'سؤال اليوم', 'Daily check-in'],
  ['chal', 'تحديات', 'Challenges'], ['plan', 'خطتي', 'My plan'], ['lib', 'المكتبة', 'Library'], ['food', 'طعامي', 'My food'],
  ['recipes', 'وصفات', 'Recipes'], ['stretch', 'إطالة', 'Stretch'], ['circ', 'المحطات والمجموعات', 'Circuits and group'], ['tests', 'اختبارات', 'Tests'], ['tools', 'أدوات', 'Tools'], ['music', 'موسيقى', 'Music'], ['rehab', 'تأهيلي', 'My rehab'], ['preg', 'الحمل', 'Pregnancy'], ['cycle', 'الدورة', 'Cycle'],
  ['biomech', 'ميكانيكا', 'Mechanics'], ['search', 'بحث', 'Search']
];
/* صورة لكل قسم في الشريط (ملاحظة المراجعة 85 و103) */
const TAB_PICS = { me: 'me-avatar', journeys: 'jr-r5k', events: 'ev-marathon', today: 'me-progress', chal: 'chal-plank', plan: 'plan-hero', lib: 'lib-s-ex', food: 'meal-2', recipes: 'meal-4', stretch: 'st-full10', circ: 'circ-hero', tests: 'tst-g-vjump', tools: 'tool-lift', music: 'me-sound', rehab: 'focus-rehab', preg: 'women-pregnant', cycle: 'women-cycle', biomech: 'bio-squat', search: 'lib-s-tpl' };
let curTab = 'journeys';
let sub = {};

function ensureOverlay() {
  let ov = document.getElementById('adam-plus');
  if (ov) return ov;
  ov = document.createElement('div'); ov.id = 'adam-plus'; ov.className = 'ap hidden';
  ov.innerHTML = '<div class="ap-head"><button type="button" class="ap-x" id="ap-close" aria-label="' + L('إغلاق', 'Close') + '"></button><b id="ap-title"></b><span class="ap-spacer"></span></div><div class="ap-tabs" id="ap-tabs"></div><div class="ap-body" id="ap-body"></div><div class="ap-toast" id="ap-toast"></div>';
  document.body.appendChild(ov);
  /* في شاشة تفاصيل (تصميم معتمد) السهم يرجع للقايمة بدل ما يقفل ADAM+ */
  $('#ap-close', ov).addEventListener('click', () => { const back = ov.classList.contains('ap-focus') && ov.querySelector('#ap-body [data-bc-back], #ap-body #tt-back, #ap-body #ap-back, #ap-body #ap-tback, #ap-body #abd-back, #ap-body #apt-back'); if (back) back.click(); else close(); });
  return ov;
}
window.__adamPlusClose = () => close();
function toast(msg) { const t = $('#ap-toast'); if (!t) return; t.textContent = msg; t.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('on'), 2600); }

export async function open(tab, arg) {
  const ov = ensureOverlay();
  ov.setAttribute('dir', lang() === 'ar' ? 'rtl' : 'ltr');
  ov.classList.remove('hidden');
  document.body.classList.add('ap-lock');
  $('#ap-body').innerHTML = '<div class="ap-load">' + esc(L('جاري التحميل...', 'Loading...')) + '</div>';
  await Promise.all([loadState(), loadExtras()]);
  if (tab === 'board') { go('tools'); TOOLS_UI.openSection('board'); draw(); return; }
  if (tab === 'watch') { go('me'); sub.mev = 'watch'; draw(); return; }
  if (tab === 'guest') { go(plus.profile || plus.skipProfile ? 'journeys' : 'me'); if (curTab === 'me') { sub.first = true; draw(); } return; }
  if (tab === 'bio') tab = 'biomech';
  if (tab === 'office') { await loadLib(); go('office'); return; }
  if (tab === 'biolib') { go('biomech'); openBioLib(); return; }
  if (tab === 'circ' || tab === 'circuit' || tab === 'group') { go('circ'); const g = takeGrp(); if (g) { sub.join = g; draw(); } return; }
  const al = { tpl: ['lib', 'lt', 'tpl'], libex: ['lib', 'lt', 'ex'], progs: ['lib', 'lt', 'prog', 'pgrid'], fast: ['food', 'ftab', 'fast'], nutri: ['plan', 'planTab', 'nutri'], challenges: ['chal'], chal: ['chal'], weekly: ['chal'] }[tab];
  if (al) { go(al[0]); if (al[1]) { sub[al[1]] = al[2]; if (al[3]) sub[al[3]] = true; draw(); } } else go(tab || curTab);
}
export async function openOwn() {
  await open('plan');
  if (!plus.train) plus.train = { params: { goal: 'fitness', days: 0, equip: 'gym' }, days: [], seed: 0, created: stamp(), custom: true };
  sub.planTab = 'train'; sub.editTrain = false; sub.manual = { wd: dayIdx(new Date()) }; draw();
}
export function close() { TESTS_UI.stopTests(); TOOLS_UI.stopTools(); DC.stop(); if (PL && !PL.min) { if (PL.finished) { stopPlayer(); } else PL.min = true; } dockRender(); const ov = document.getElementById('adam-plus'); if (ov) ov.classList.add('hidden'); document.body.classList.remove('ap-lock'); }

function go(tab) {
  if (PL && !PL.min) { if (PL.finished) { stopPlayer(); } else { PL.min = true; dockRender(); } }
  if (tab !== 'tests') TESTS_UI.stopTests();
  if (tab !== 'tools') TOOLS_UI.stopTools();
  if (tab !== 'music') DC.stop();
  curTab = tab; sub = {}; lastDrawTab = '';
  const ov = ensureOverlay();
  ov.classList.remove('ap-focus');
  ov.setAttribute('dir', lang() === 'ar' ? 'rtl' : 'ltr');
  $('#ap-title').textContent = 'ADAM+'; $('#ap-title').style.direction = 'ltr';
  $('#ap-tabs').innerHTML = TABS.filter((t) => (t[0] !== 'preg' || pregAllowed()) && (t[0] !== 'cycle' || cycleAllowed())).map((t) => '<button type="button" data-tab="' + t[0] + '" class="ap-ptab' + (t[0] === tab ? ' on' : '') + '"><img src="assets/c/' + TAB_PICS[t[0]] + '.webp" alt="" aria-hidden="true"><span>' + esc(L(t[1], t[2])) + '</span></button>').join('');
  $$('#ap-tabs button').forEach((b) => b.addEventListener('click', () => go(b.dataset.tab)));
  try { const tb = $('#ap-tabs'), on = $('#ap-tabs button.on'); if (tb && on) { const r1 = tb.getBoundingClientRect(), r2 = on.getBoundingClientRect(); tb.scrollLeft += (r2.left + r2.width / 2) - (r1.left + r1.width / 2); } } catch (e) { /* تجاهل */ }
  draw();
}
/* شاشات بنفضل فيها في نفس مكان التمرير لما نختار حاجة (سؤال اليوم والملف الشخصي) بدل ما نرجع لأول الصفحة */
let lastDrawTab = '';
const KEEP_SCROLL = { today: 1, me: 1, tools: 1 };
/* رسمات الشاشات (ADAM art): أي عنصر فيه data-art بيتملي برسمة، من ملف بيتحمّل أول مرة بس */
function watchArt(root) {
  if (!root || root.__watch) return; root.__watch = 1;
  const scan = () => root.querySelectorAll('[data-art]:not(img):not([data-on])').forEach((el) => { el.setAttribute('data-on', '1'); import('./adam-art.js').then((m) => { if (el.isConnected) m.art(el.dataset.art, el); }).catch(() => { /* من غير رسمة */ }); });
  new MutationObserver(scan).observe(root, { childList: true, subtree: true }); scan();
}
function draw() {
  const body = $('#ap-body'); if (!body) return;
  watchArt(body);
  const keepTop = (KEEP_SCROLL[curTab] && lastDrawTab === curTab && !(PL && !PL.min)) ? body.scrollTop : 0;
  const fn = Object.assign({ 'music-lists': viewMusic, me: viewMe, journeys: viewJourneys, events: viewEvents, today: viewToday, chal: viewChal, plan: viewPlan, lib: viewLib, food: viewFood, recipes: viewRecipes, stretch: viewStretch, circ: viewCirc, tests: (b) => TESTS_UI.viewTests(b), tools: (b) => TOOLS_UI.viewTools(b), rehab: viewRehab, biomech: viewBio, search: viewSearch, preg: viewPregTab, cycle: viewCycleTab }, DC.views)[curTab];
  try { if (PL && !PL.min) viewPlayer(body); else { fn(body); if (curTab !== 'me') { const gb = guestBanner(); if (gb && body.firstElementChild) { body.insertAdjacentHTML('afterbegin', gb); wireGuest(body); } } } } catch (e) { body.innerHTML = '<div class="ap-empty">' + esc(L('حدثت مشكلة في عرض الشاشة', 'Something went wrong showing this screen')) + '</div>'; if (window.console) console.error(e); }
  const scr = body.closest('#adam-plus');
  if (scr) scr.classList.toggle('ap-scr', !!body.querySelector('.bc-card, .ap-guide, .exs-title'));
  if (scr && (((curTab === 'chal' || curTab === 'journeys') && !sub.openC && !sub.openJ) || ((curTab === 'tools' || curTab === 'circ' || curTab === 'stretch' || curTab === 'lib' || curTab === 'recipes' || curTab === 'food' || curTab === 'events' || curTab === 'today' || curTab === 'me' || curTab === 'rehab' || curTab === 'search' || (curTab === 'preg' && !sub.pgx)) && !body.querySelector('.ap-guide')))) scr.classList.remove('ap-focus');
  body.scrollTop = keepTop; lastDrawTab = (PL && !PL.min) ? '' : curTab;
}
/* متابعة الدورة: للعميلة فقط، وأثناء الحمل يحل قسم الحمل محلها */
function cycleAllowed() { const p = (window.__adamPreg && window.__adamPreg()) || {}; return !!(window.__adamFem && window.__adamFem()) && !p.active; }
function viewCycleTab(body) {
  if (!cycleAllowed()) { go('me'); return; }
  viewCycle(body, { L: L, esc: esc, sub: sub, draw: draw });
}
function viewPregTab(body) {
  if (!pregAllowed()) { go('recipes'); return; }
  viewPreg(body, { L: L, esc: esc, sub: sub, draw: draw, nameOf: nameOf, recipeById: (id) => R_BY_ID[id], recipeArt: (r) => rArt(r), openRecipe: (id) => { go('recipes'); sub.openRc = id; sub.srv = 0; draw(); } });
  const ov = body.closest('#adam-plus'); if (ov) ov.classList.add('ap-focus');
}
function chips(items, cur, attr) {
  return '<div class="ap-chips">' + items.map((i) => '<button type="button" class="' + (String(i[0]) === String(cur) ? 'on' : '') + '" data-' + attr + '="' + esc(i[0]) + '">' + esc(i[1]) + '</button>').join('') + '</div>';
}
function consult(topic) {
  close();
  try { window.postMessage({ type: 'adam-open-consult', topic: topic || '' }, location.origin); } catch (e) { /* تجاهل */ }
}
function openExercise(id) { try { window.postMessage({ type: 'adam-open-ex', id: id }, location.origin); } catch (e) { /* تجاهل */ } }

/* ================================================================ الرحلات */
const organiserName = (ev) => { const n = String(ev.organizerName || '').trim(); return n && n !== String(ev.organizerEmail || '').split('@')[0] ? n : L('مستخدم', 'User'); };
const jById = (id) => JOURNEYS.find((j) => j.id === id);
/* التأهيل والإصابات والعلاج الطبيعي للمتخصص فقط: العميل يبلّغ عن إصابته والمختص يختار له */
const scopes = () => (window.__adamScopes ? window.__adamScopes() : []);
const rehabStaff = () => scopes().indexOf('rehab') !== -1;
const physioStaff = () => scopes().some((x) => x === 'physio' || x === 'physio_view');
const clientSafe = (list) => (rehabStaff() ? list : list.filter((e) => e.category !== 'rehab'));
const jShown = () => (rehabStaff() ? JOURNEYS : JOURNEYS.filter((j) => j.goal !== 'rehab'));
const myJourney = () => { const j = plus.journey && jById(plus.journey.id); return j && jShown().indexOf(j) > -1 ? j : null; };
const bioIdx = () => bioIndex().filter((it) => rehabStaff() || it.t !== 'injury');
const goalLabel = (g) => { const x = GOALS.find((a) => a[0] === g); return x ? L(x[1], x[2]) : ''; };
function jMatches(j) {
  const f = sub.facet || 'all', v = sub.val || '';
  if (f === 'all' || !v) return true;
  if (f === 'goal') return j.goal === v;
  if (f === 'sport') return j.sport === v;
  if (f === 'injury') return j.injury === v;
  if (f === 'diet') return j.diet === v;
  return true;
}
function curWeek(jn) { return Math.max(1, Math.floor(daysBetween(jn.start, stamp()) / 7) + 1); }
function curStepIdx(j, w) { let k = 0; j.steps.forEach((s, i) => { if (s.w <= w) k = i; }); return k; }
function jProgress(jn) {
  const j = jById(jn.id); if (!j) return 0;
  const total = j.steps.reduce((n, s) => n + s.tasks.length, 0) || 1;
  return Math.min(100, Math.round(Object.keys(jn.done || {}).length / total * 100));
}
/* صورة ADAM خلف بطاقة الرحلة أو التحدي (تصميم C) */
const JPIC = { r5k: 'ad-sp-marathon', r10k: 'ad-sp-trail_running', r21k: 'ad-sp-triathlon', sprint6: 'ad-sp-sprint', build8: 'ad-sp-bodybuilding', strength4: 'ad-cat-strength', home6: 'ad-eq-bodyonly', pullup8: 'ad-eq-pullupbar', fatloss8: 'ad-cat-conditioning', football6: 'ad-sp-futsal', swim1k: 'ad-sp-water_polo', cycle50: 'ad-act-cycling', boxing6: 'ad-sp-kickboxing', cf6: 'ad-sp-crossfit', yoga30: 'ad-sp-yoga', rehab_knee: 'ad-cat-rehab', rehab_shoulder: 'ad-eq-bands', rehab_back: 'ad-cat-core', rehab_ankle: 'ad-eq-balanceboard', rehab_neck: 'ad-sec-mobility', diet_cut: 'ad-cat-warmup', diet_bulk: 'ad-sec-main', diet_fasting: 'ad-sec-cardio', diet_veg: 'ad-sec-flexibility', diet_ramadan: 'ad-sp-walking' };
const CHPIC = { plank: 'ad-cat-core', pushup: 'ad-eq-bodyonly', squat: 'ad-eq-barbell', situp: 'ad-cat-core', burpee: 'ad-cat-conditioning', rope: 'ad-eq-jumprope', pullup: 'ad-eq-pullupbar', walk: 'ad-sp-walking', tenmin: 'ad-cat-functional', stretch30: 'ad-sec-flexibility' };
const shade = (color, pic) => pic ? 'linear-gradient(180deg,rgba(5,10,12,.05) 0%,rgba(5,10,12,.55) 55%,rgba(5,10,12,.95) 100%),url(adam-images/' + pic + '.jpg) center 20%/cover no-repeat' : 'linear-gradient(150deg,' + color + ',#0a1013 82%)';
const JSCR = { r5k: ['اجرِ أول 5 كم', 'First 5K'], r10k: ['اجرِ 10 كم', 'Run 10K'], r21k: ['نصف ماراثون', 'Half marathon'], sprint6: ['سرعة العدو', 'Sprint speed'], build8: ['ابنِ جسمك', 'Build muscle'], home6: ['ابدأ لياقتك', 'Start fitness'] };
function jCard(j, tag) {
  return '<button type="button" class="ap-jc' + (JPIC[j.id] ? ' pic' : '') + '" data-j="' + j.id + '" style="background:' + shade(j.color, JPIC[j.id]) + '"><span class="ap-big">' + esc(j.big) + '</span><b>' + esc(pick(j.title)) + '</b><small>' + esc(pick(j.sub)) + '</small><span class="ap-meta"><i>' + esc(j.weeks + ' ' + L('أسبوع', 'weeks')) + '</i><i>' + esc(goalLabel(j.goal)) + '</i>' + (tag ? '<i class="hot">' + esc(tag) + '</i>' : '') + '</span></button>';
}
function viewJourneys(body) {
  if (sub.openJ) return viewJourneyDetail(body, jShown().find((j) => j.id === sub.openJ));
  const active = myJourney();
  if (!rehabStaff() && sub.facet === 'injury') { sub.facet = 'all'; sub.val = ''; }
  const facets = [['all', L('الكل', 'All')], ['goal', L('هدف', 'Goal')], ['sport', L('رياضة', 'Sport')], ['injury', L('إصابة', 'Injury')], ['diet', L('نظام أكل', 'Diet')]].filter((x) => x[0] !== 'injury' || rehabStaff());
  let h = '';
  h = '<div class="ap-guide"><h2>' + esc(L('الرحلات', 'Journeys')) + '</h2><p>' + esc(jShown().length + L(' رحلة جاهزة.', ' ready journeys.')) + '</p></div>';
  if (active) h += activeJourneyBlock(plus.journey, active);
  h += '<div class="ap-goalbox"><input id="ap-goal" type="text" maxlength="80" placeholder="' + esc(L('اكتب هدفك: اجرِ 10 كم، ابنِ عضلات، عُد بعد إصابة...', 'Type your goal: run 10K, build muscle, return after injury...')) + '" value="' + esc(plus.goal || '') + '"><button type="button" id="ap-goal-go">' + esc(L('اقترح', 'Suggest')) + '</button></div><div id="ap-goal-res"></div>';
  h += chips(facets, sub.facet || 'all', 'facet');
  const f = sub.facet || 'all';
  if (f === 'goal') h += chips(GOALS.map((g) => [g[0], L(g[1], g[2])]), sub.val, 'val');
  if (f === 'injury') h += chips(INJURY_AREAS.map((g) => [g[0], L(g[1], g[2])]), sub.val, 'val');
  if (f === 'diet') h += chips(DIETS.map((g) => [g[0], L(g[1], g[2])]), sub.val, 'val');
  if (f === 'sport') {
    h += '<select id="ap-sport" class="ap-select"><option value="">' + esc(L('كل الرياضات', 'All sports')) + '</option>' +
      Object.keys(SPORT_GROUPS).map((g) => '<optgroup label="' + esc(nameOf(SPORT_GROUPS[g])) + '">' + SPORTS.filter((s) => s.group === g).map((s) => '<option value="' + s.id + '"' + (sub.val === s.id ? ' selected' : '') + '>' + esc(nameOf(s)) + '</option>').join('') + '</optgroup>').join('') + '</select>';
  }
  const list = jShown().filter(jMatches);
  /* شبكة الصور (168): الرحلات الست المعتمدة أولًا */
  const first = Object.keys(JSCR);
  const rank = (j) => (first.indexOf(j.id) + 1) || 99;
  if (list.length) h += '<div class="ap-jgrid">' + list.slice().sort((a, b) => rank(a) - rank(b)).map((j) => '<button type="button" data-j="' + j.id + '"><img src="' + (JSCR[j.id] ? 'assets/c/jr-' + j.id + '.webp' : 'adam-images/' + (JPIC[j.id] || 'ad-cat-conditioning') + '.jpg') + '" alt="" aria-hidden="true" loading="lazy" decoding="async"><span>' + esc(JSCR[j.id] ? L(JSCR[j.id][0], JSCR[j.id][1]) : pick(j.title)) + '</span></button>').join('') + '</div>';
  else h += '<div class="ap-empty"><p>' + esc(L('لا توجد رحلات جاهزة لهذا الاختيار بعد. ستُضاف مع متخصصين لكل رياضة.', 'No ready journeys for this choice yet. They will be added with a specialist for each sport.')) + '</p><button type="button" class="ap-btn" id="ap-to-plan">' + esc(L('أنشئ خطتك بنفسك', 'Build your own plan')) + '</button> <button type="button" class="ap-btn ghost" id="ap-ask">' + esc(L('اطلب رحلة من متخصص', 'Ask a specialist')) + '</button></div>';
  body.innerHTML = h;
  $$('[data-facet]', body).forEach((b) => b.addEventListener('click', () => { sub.facet = b.dataset.facet; sub.val = ''; draw(); }));
  $$('[data-val]', body).forEach((b) => b.addEventListener('click', () => { sub.val = b.dataset.val; draw(); }));
  const sp = $('#ap-sport', body); if (sp) sp.addEventListener('change', () => { sub.val = sp.value; draw(); });
  $$('[data-j]', body).forEach((b) => b.addEventListener('click', () => { sub.openJ = b.dataset.j; draw(); }));
  const tp = $('#ap-to-plan', body); if (tp) tp.addEventListener('click', () => go('plan'));
  const ak = $('#ap-ask', body); if (ak) ak.addEventListener('click', () => consult(L('رحلة في رياضة', 'a journey for my sport')));
  $('#ap-goal-go', body).addEventListener('click', () => {
    const v = ($('#ap-goal', body).value || '').trim(); plus.goal = v; persist();
    const hit = GOAL_KEYWORDS.find((k) => k[0].test(v)); const j = hit && jShown().find((x) => x.id === hit[1]);
    $('#ap-goal-res', body).innerHTML = j ? '<div class="ap-sug">' + esc(L('الأنسب لك:', 'Best match:')) + '</div>' + jCard(j, L('اقتراح', 'Suggested')) : (v ? '<div class="ap-empty small">' + esc(L('لم أجد رحلة مطابقة، جرّب كلمة أخرى أو اختر من الفلاتر.', 'No matching journey. Try another word or use the filters.')) + '</div>' : '');
    $$('#ap-goal-res [data-j]', body).forEach((b) => b.addEventListener('click', () => { sub.openJ = b.dataset.j; draw(); }));
  });
  $$('[data-act="open-active"]', body).forEach((b) => b.addEventListener('click', () => { sub.openJ = plus.journey.id; draw(); }));
}
function activeJourneyBlock(jn, j) {
  const w = Math.min(curWeek(jn), j.weeks);
  return '<button type="button" class="ap-active" data-act="open-active"><span class="lbl">' + esc(L('رحلتك الآن', 'Your journey now')) + '</span><b>' + esc(pick(j.title)) + '</b><small>' + esc(L('الأسبوع ', 'Week ') + w + L(' من ', ' of ') + j.weeks + (jn.coachName ? ' · ' + jn.coachName : '')) + '</small><span class="ap-bar"><i style="width:' + jProgress(jn) + '%"></i></span></button>';
}
const jPic = (id) => (id === 'r5k' ? 'assets/c/j-r5k.webp' : JPIC[id] ? 'adam-images/' + JPIC[id] + '.jpg' : '');
function viewJourneyDetail(body, j) {
  if (!j) { sub.openJ = ''; return viewJourneys(body); }
  const mine = plus.journey && plus.journey.id === j.id ? plus.journey : null;
  const w = mine ? curWeek(mine) : 0;
  const cs = mine ? curStepIdx(j, Math.min(w, j.weeks)) : -1;
  /* شاشة 169: صورة، ثم أسبوع لكل صف، والمهام تظهر عند فتح الأسبوع */
  const ov = body.closest('#adam-plus'); if (ov) ov.classList.add('ap-scr', 'ap-focus');
  let h = '<button type="button" class="ap-back" id="ap-back">' + esc(L('رجوع', 'Back')) + '</button>';
  h += '<div class="ap-guide"><h2>' + esc(pick(j.title)) + '</h2><p>' + esc(pick(j.sub)) + '</p></div>';
  const pic = jPic(j.id);
  h += pic ? '<div class="apj-hero"><img src="' + esc(pic) + '" alt="" aria-hidden="true"></div>' : '<div class="ap-hero" style="background:' + shade(j.color) + '"><span class="ap-big">' + esc(j.big) + '</span></div>';
  if (j.note) h += '<div class="ap-warn">' + esc(pick(j.note)) + '</div>';
  if (mine) {
    h += '<div class="ap-card"><div class="ap-row"><b>' + esc(L('تقدمك', 'Your progress')) + '</b><span>' + jProgress(mine) + '%</span></div><div class="ap-bar"><i style="width:' + jProgress(mine) + '%"></i></div><small class="mu">' + esc(L('الأسبوع ', 'Week ') + Math.min(w, j.weeks) + L(' من ', ' of ') + j.weeks + (mine.coachName ? ' · ' + L('الكابتن ', 'Coach ') + mine.coachName : '')) + '</small></div>';
  }
  j.steps.forEach((s, i) => {
    const now = mine && i === cs;
    const past = mine && (i < cs || s.tasks.every((tk, k) => mine.done && mine.done[s.w + '_' + k]));
    h += '<details class="apj-row' + (now ? ' now' : '') + '"' + (sub.jw === s.w || (now && sub.jw == null) ? ' open' : '') + ' data-jw="' + s.w + '"><summary>' +
      (pic ? '<img src="' + esc(pic) + '" alt="" aria-hidden="true">' : '') +
      '<span><b>' + esc(pick(s.t)) + '</b><small>' + esc(L('الأسبوع ', 'Week ') + s.w) + '</small></span>' +
      '<em>' + esc(now ? L('الآن', 'Now') : past ? L('اكتمل', 'Done') : '') + '</em></summary><div class="apj-tasks">';
    s.tasks.forEach((tk, k) => {
      const key = s.w + '_' + k; const done = mine && mine.done && mine.done[key];
      h += mine ? '<label class="ap-task"><input type="checkbox" data-task="' + key + '"' + (done ? ' checked' : '') + '><span>' + esc(pick(tk)) + '</span></label>' : '<div class="ap-task plain"><span>' + esc(pick(tk)) + '</span></div>';
    });
    h += '</div></details>';
  });
  h += '<div class="apj-links">';
  if (j.plan) h += '<button type="button" class="ap-link" id="ap-jplan">' + esc(L('جدول تمرين للرحلة', 'Training schedule for it')) + '</button>';
  if (j.program) h += '<button type="button" class="ap-link" id="ap-jprog">' + esc(L('خطة الأكل', 'Meal plan')) + '</button>';
  if (mine) h += '<button type="button" class="ap-link danger" id="ap-quit">' + esc(L('اترك الرحلة', 'Leave journey')) + '</button>';
  h += '</div><div class="ap-bottom apj-acts">';
  if (!mine) h += '<button type="button" class="ap-btn" id="ap-start">' + esc(L('ابدأ الرحلة', 'Start journey')) + '</button>';
  h += '<button type="button" class="ap-btn ghost" id="ap-jask">' + esc(L('اسأل المختص', 'Ask the specialist')) + '</button></div>';
  body.innerHTML = h;
  $('#ap-back', body).addEventListener('click', () => { sub.openJ = ''; sub.jw = null; draw(); });
  $$('[data-jw]', body).forEach((d) => d.querySelector('summary').addEventListener('click', () => { sub.jw = d.open ? 0 : Number(d.dataset.jw); }));
  $$('[data-task]', body).forEach((c) => c.addEventListener('change', () => { plus.journey.done = plus.journey.done || {}; if (c.checked) plus.journey.done[c.dataset.task] = 1; else delete plus.journey.done[c.dataset.task]; persist(); $$('.ap-bar i', body).forEach((x, n) => { if (n === 0) x.style.width = jProgress(plus.journey) + '%'; }); const sp = $('.ap-card .ap-row span', body); if (sp) sp.textContent = jProgress(plus.journey) + '%'; }));
  const st = $('#ap-start', body); if (st) st.addEventListener('click', () => startJourney(j));
  const qu = $('#ap-quit', body); if (qu) qu.addEventListener('click', () => { if (window.confirm(L('هل تترك هذه الرحلة؟', 'Leave this journey?'))) { plus.journey = null; persist(); sub.openJ = ''; draw(); } });
  const jp = $('#ap-jplan', body); if (jp) jp.addEventListener('click', () => { sub.planTab = 'train'; sub.trainPre = j.plan; goPlan(); });
  const jg = $('#ap-jprog', body); if (jg) jg.addEventListener('click', () => { goPlan('nutri', j.program); });
  $('#ap-jask', body).addEventListener('click', () => consult(pick(j.title)));
}
function goPlan(which, programId) { curTab = 'plan'; const keep = sub.trainPre; sub = { planTab: which || 'train', trainPre: keep, progPre: programId }; $$('#ap-tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === 'plan')); draw(); }
async function startJourney(j) {
  let provs = [];
  try { provs = await fb().providers(); } catch (e) { provs = []; }
  const want = j.spec === 'rehab' ? ['rehab', 'physio', 'doctor'] : j.spec === 'nutritionist' ? ['nutritionist'] : ['coach'];
  let cands = provs.filter((p) => (p.specialties || [p.specialty]).some((s) => want.indexOf(s) !== -1));
  if (!cands.length) cands = provs.slice(0, 6);
  const body = $('#ap-body');
  let h = '<button type="button" class="ap-back" id="ap-back2">' + esc(L('رجوع', 'Back')) + '</button><div class="ap-sec"><b>' + esc(L('اختر مدربك', 'Choose your coach')) + '</b><span>' + esc(L('يمكنك تغييره في أي وقت', 'You can change it any time')) + '</span></div><div class="ap-coaches">';
  cands.slice(0, 8).forEach((p, i) => { h += '<button type="button" class="ap-coach" data-c="' + i + '">' + (p.photo ? '<img src="' + esc(p.photo) + '" alt="">' : '<i>' + esc(String(p.name).charAt(0)) + '</i>') + '<b>' + esc(p.name) + '</b></button>'; });
  h += '<button type="button" class="ap-coach" data-c="-1"><i>+</i><b>' + esc(L('بدون كابتن الآن', 'No coach for now')) + '</b></button></div>';
  body.innerHTML = h;
  $('#ap-back2', body).addEventListener('click', () => draw());
  $$('.ap-coach', body).forEach((b) => b.addEventListener('click', () => {
    const p = cands[Number(b.dataset.c)];
    plus.journey = { id: j.id, start: stamp(), coach: p ? p.email : '', coachName: p ? p.name : '', done: {} };
    persist(); toast(L('بدأت الرحلة. بالتوفيق!', 'Journey started. Good luck!')); sub.openJ = j.id; draw();
  }));
}

/* ================================================================ الطلعات */
let evCache = null;
let evCacheFor = '';
const typeName = (id) => { const x = EVENT_TYPES.find((t) => t[0] === id); return x ? L(x[1], x[2]) : id; };
const govName = (id) => { const g = GOV_BY_ID[id]; return g ? L(g[1], g[2]) : ''; };
const sportOptions = (cur, withAll) => '<option value="">' + esc(withAll ? L('كل الرياضات', 'All sports') : L('اختر الرياضة', 'Choose sport')) + '</option>' + Object.keys(SPORT_GROUPS).map((g) => '<optgroup label="' + esc(nameOf(SPORT_GROUPS[g])) + '">' + SPORTS.filter((s) => s.group === g).map((s) => '<option value="' + s.id + '"' + (cur === s.id ? ' selected' : '') + '>' + esc(nameOf(s)) + '</option>').join('') + '</optgroup>').join('');
const govOptions = (cur, withAll) => '<option value="">' + esc(withAll ? L('كل المحافظات', 'All governorates') : L('اختر المحافظة', 'Choose governorate')) + '</option>' + GOVERNORATES.map((g) => '<option value="' + g[0] + '"' + (cur === g[0] ? ' selected' : '') + '>' + esc(L(g[1], g[2])) + '</option>').join('');
const EV_COL = { marathon: '#1d5a8a', group_run: '#17614a', workout: '#6b4527', class: '#553a76', match: '#7a3340', hike: '#2c5f5a', other: '#3b4a5c' };

function fmtDate(d) {
  if (!d) return '';
  const dt = new Date(d + 'T12:00:00');
  try { return dt.toLocaleDateString(lang() === 'en' ? 'en-GB' : 'ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) { return d; }
}
/* صور الفعاليات (التصميم المعتمد 201-205) */
const evSex = () => (window.__adamFem ? '-f' : '');
const EV_PIC = ['marathon', 'group_run', 'workout', 'class', 'hike'];
const evThumb = (t) => (t === 'match' ? 'assets/c/ev-hike-f.webp' : 'assets/c/ev-' + (EV_PIC.indexOf(t) !== -1 ? t : 'workout') + evSex() + '.webp');
const evHeroPic = (t) => (t === 'group_run' ? 'assets/c/ev-organize.webp' : 'assets/c/ev-empty' + evSex() + '.webp');
const evHead = (title, sub2) => '<div class="ap-guide"><h2>' + esc(title) + '</h2><p>' + esc(sub2) + '</p></div>';
const evHero = (pic, title, small) => '<div class="ap-evhero"><img src="' + pic + '" alt=""><div><b>' + esc(title) + '</b>' + (small ? '<small>' + esc(small) + '</small>' : '') + '</div></div>';
const evFocus = (body) => { const ov = body.closest('#adam-plus'); if (ov) ov.classList.add('ap-focus', 'ap-scr'); };
const evRow = (pic, label, value) => '<div class="ap-frow"><span class="ap-th"><img src="' + pic + '" alt=""></span><b>' + esc(label) + '<small>' + esc(value) + '</small></b></div>';

function evCard(ev) {
  return '<button type="button" class="ap-frow" data-ev="' + esc(ev.id) + '"><span class="ap-th"><img src="' + evThumb(ev.type) + '" alt="" loading="lazy"></span><b>' + esc(ev.title) + '<small>' + esc(fmtDate(ev.date) + (ev.time ? ' · ' + ev.time : '') + (ev.place ? ' · ' + ev.place : '') + (govName(ev.gov) ? ' · ' + govName(ev.gov) : '')) + '</small></b><em>' + esc((ev.joinCount || 0) + ' ' + L('مشترك', 'joined')) + '</em></button>';
}
async function viewEvents(body) {
  if (sub.evPreview) return viewEventPreview(body);
  if (sub.evForm) return viewEventForm(body);
  if (sub.evOpen) return viewEventDetail(body);
  body.innerHTML = '<div class="ap-load">' + esc(L('جارٍ تحميل الفعاليات...', 'Loading events...')) + '</div>';
  let err = false;
  /* القائمة تُحفظ لنفس الحساب فقط، والخطأ لا يُحفظ: كان الخطأ يبقى بعد تسجيل الدخول فلا تظهر الطلعات أبدًا */
  if (evCache && evCacheFor !== EMAIL) evCache = null;
  let evList = evCache;
  if (!evList) { try { evList = await fb().listEvents(); evCache = evList; evCacheFor = EMAIL; } catch (e) { err = true; evList = []; } }
  if (curTab !== 'events' || sub.evForm || sub.evOpen || sub.evPreview) return;
  const today = stamp();
  const f = sub.evf || { type: '', gov: '', sport: '' };
  const list = evList.filter((e) => e.date && e.date >= today && (!f.type || e.type === f.type) && (!f.gov || e.gov === f.gov) && (!f.sport || e.sport === f.sport)).sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
  let h = evHead(L('الفعاليات', 'Events'), L('شارك الناس نشاطك.', 'Join others in what you do.'));
  const shortName = { marathon: ['ماراثون وسباق', 'Marathon'], group_run: ['جري جماعي', 'Group run'], workout: ['تمرين جماعي', 'Workout'], class: ['كلاس', 'Class'], hike: ['رحلة', 'Trip'], match: ['ماتش', 'Match'], other: ['أخرى', 'Other'] };
  const EV_ORDER = ['marathon', 'group_run', 'workout', 'class', 'hike', 'match', 'other'];
  h += '<div class="ap-evtypes">' + EVENT_TYPES.slice().sort((a, b) => EV_ORDER.indexOf(a[0]) - EV_ORDER.indexOf(b[0])).map((t) => '<button type="button" data-evtype="' + t[0] + '" class="' + (f.type === t[0] ? 'on' : '') + '" aria-pressed="' + (f.type === t[0]) + '"><img src="' + evThumb(t[0]) + '" alt=""><span>' + esc(shortName[t[0]] ? L(shortName[t[0]][0], shortName[t[0]][1]) : L(t[1], t[2])) + '</span></button>').join('') + '</div>';
  h += '<div class="ap-evsel"><label><small>' + esc(L('المحافظة', 'Governorate')) + '</small><select id="ap-evgov">' + govOptions(f.gov, true) + '</select></label><label><small>' + esc(L('الرياضة', 'Sport')) + '</small><select id="ap-evsport">' + sportOptions(f.sport, true) + '</select></label></div>';
  if (err && !EMAIL) h += '<div class="ap-warn">' + esc(L('سجّل حسابك مجانًا لتشاهد الفعاليات القريبة منك وتنضم إليها.', 'Sign up for free to see events near you and join them.')) + '</div>';
  else if (err) h += '<div class="ap-warn">' + esc(L('تعذّر تحميل الفعاليات الآن. تأكد من اتصالك بالإنترنت ثم حاول مرة أخرى.', 'Could not load events right now. Check your connection and try again.')) + ' <button type="button" class="ap-btn small" id="ap-evretry">' + esc(L('حاول مرة أخرى', 'Try again')) + '</button></div>';
  h += list.length ? '<div class="ap-rows">' + list.map(evCard).join('') + '</div>' : evHero('assets/c/ev-empty' + evSex() + '.webp', L('لا توجد فعاليات قادمة', 'No upcoming events'), L('كن أول من ينظّم فعالية', 'Be the first to organise one')).replace('ap-evhero', 'ap-evhero tall');
  h += '<div class="ap-bottom"><button type="button" class="ap-btn" id="ap-newev">' + esc(L('+ نظّم فعالية', '+ Organise an event')) + '</button></div>';
  body.innerHTML = h;
  evFocus(body);
  $('#ap-newev', body).addEventListener('click', () => { sub.evForm = true; draw(); });
  const evRetry = $('#ap-evretry', body);
  if (evRetry) evRetry.addEventListener('click', () => { evCache = null; draw(); });
  $$('[data-evtype]', body).forEach((b) => b.addEventListener('click', () => { sub.evf = Object.assign({}, f, { type: f.type === b.dataset.evtype ? '' : b.dataset.evtype }); draw(); }));
  $('#ap-evgov', body).addEventListener('change', (e) => { sub.evf = Object.assign({}, f, { gov: e.target.value }); draw(); });
  $('#ap-evsport', body).addEventListener('change', (e) => { sub.evf = Object.assign({}, f, { sport: e.target.value }); draw(); });
  $$('[data-ev]', body).forEach((b) => b.addEventListener('click', () => { sub.evOpen = b.dataset.ev; draw(); }));
}
function viewEventForm(body) {
  const d = sub.evDraft || {};
  const field = (label, inner) => '<label class="ap-field"><small>' + esc(label) + '</small>' + inner + '</label>';
  let h = '<button type="button" class="hidden" id="ap-back"></button>' + evHead(L('نظّم فعالية', 'Organise an event'), L('املأ البيانات ثم راجعها قبل النشر.', 'Fill in the details, then check them before publishing.'));
  h += '<div class="ap-fhero"><img src="assets/c/ev-organize.webp" alt=""></div><div class="ap-fields">';
  h += field(L('العنوان', 'Title'), '<input id="ef-title" maxlength="80" value="' + esc(d.title || '') + '">');
  h += field(L('النوع', 'Type'), '<select id="ef-type">' + EVENT_TYPES.map((t) => '<option value="' + t[0] + '"' + (d.type === t[0] ? ' selected' : '') + '>' + esc(L(t[1], t[2])) + '</option>').join('') + '</select>');
  h += field(L('الرياضة', 'Sport'), '<select id="ef-sport">' + sportOptions(d.sport, false) + '</select>');
  h += field(L('المحافظة', 'Governorate'), '<select id="ef-gov">' + govOptions(d.gov, false) + '</select>');
  h += field(L('المكان', 'Place'), '<input id="ef-place" maxlength="100" value="' + esc(d.place || '') + '">');
  h += field(L('التاريخ', 'Date'), '<input id="ef-date" type="date" min="' + stamp() + '" value="' + esc(d.date || '') + '">');
  h += field(L('الساعة', 'Time'), '<input id="ef-time" type="time" value="' + esc(d.time || '') + '">');
  h += field(L('عدد المشاركين (اختياري)', 'Places (optional)'), '<input id="ef-cap" type="number" inputmode="numeric" min="2" max="100000" value="' + esc(d.cap || '') + '">');
  h += field(L('رسوم الاشتراك (إن وجدت)', 'Entry fee (if any)'), '<input id="ef-fee" maxlength="40" placeholder="' + esc(L('مجانًا', 'Free')) + '" value="' + esc(d.fee || '') + '">');
  h += field(L('تفاصيل (اختياري)', 'Details (optional)'), '<textarea id="ef-desc" rows="2" maxlength="400">' + esc(d.desc || '') + '</textarea>');
  h += '</div><p class="ap-note">' + esc(L('تظهر الفعالية لكل مستخدمي ADAM. لا تكتب بيانات شخصية حساسة.', 'The event is visible to all ADAM users. Do not post sensitive personal data.')) + '</p><div class="ap-bottom"><button type="button" class="ap-btn" id="ef-save">' + esc(L('معاينة الفعالية', 'Preview the event')) + '</button></div>';
  body.innerHTML = h;
  evFocus(body);
  const read = () => ({ title: $('#ef-title', body).value.trim(), type: $('#ef-type', body).value, sport: $('#ef-sport', body).value, gov: $('#ef-gov', body).value, place: $('#ef-place', body).value.trim(), date: $('#ef-date', body).value, time: $('#ef-time', body).value, desc: $('#ef-desc', body).value.trim(), cap: Math.max(0, Math.floor(Number($('#ef-cap', body).value) || 0)), fee: $('#ef-fee', body).value.trim() });
  $('#ap-back', body).addEventListener('click', () => { sub.evDraft = read(); sub.evForm = false; draw(); });
  $('#ef-save', body).addEventListener('click', () => {
    const ev = read();
    sub.evDraft = ev;
    if (!ev.title || !ev.date || !ev.gov) { toast(L('اكتب العنوان والتاريخ واختر المحافظة', 'Enter a title, date and governorate')); return; }
    sub.evPreview = true; draw();
  });
}
function viewEventPreview(body) {
  const ev = sub.evDraft || {};
  const box = (label, value) => '<div class="ap-field"><small>' + esc(label) + '</small><b>' + esc(value || '—') + '</b></div>';
  let h = '<button type="button" class="hidden" id="ap-back"></button>' + evHead(L('معاينة الفعالية', 'Event preview'), L('هكذا سيراها الناس.', 'This is how people will see it.'));
  h += evHero(evHeroPic(ev.type), ev.title, fmtDate(ev.date) + (ev.time ? ' ' + ev.time : '') + (ev.place ? ' · ' + ev.place : ''));
  h += '<div class="ap-fields">' + box(L('النوع', 'Type'), typeName(ev.type)) + box(L('الرياضة', 'Sport'), ev.sport && SPORT_BY_ID[ev.sport] ? nameOf(SPORT_BY_ID[ev.sport]) : L('كل الرياضات', 'All sports')) + box(L('المحافظة', 'Governorate'), govName(ev.gov)) + box(L('عدد المشاركين', 'Places'), ev.cap ? String(ev.cap) : L('مفتوح', 'Open')) + box(L('الرسوم', 'Fee'), ev.fee || L('مجانًا', 'Free')) + box(L('المنظّم', 'Organiser'), plus.name || L('أنت', 'You')) + '</div>';
  if (ev.desc) h += '<p class="ap-p">' + esc(ev.desc) + '</p>';
  h += '<p class="ap-note">' + esc(L('لا يظهر رقم هاتفك ولا أي بيانات خاصة.', 'Your phone number and private data are not shown.')) + '</p><div class="ap-bottom two"><button type="button" class="ap-btn" id="ef-publish">' + esc(L('انشر الفعالية', 'Publish')) + '</button><button type="button" class="ap-btn ghost" id="ef-edit">' + esc(L('تعديل', 'Edit')) + '</button></div>';
  body.innerHTML = h;
  evFocus(body);
  const back = () => { sub.evPreview = false; sub.evForm = true; draw(); };
  $('#ap-back', body).addEventListener('click', back);
  $('#ef-edit', body).addEventListener('click', back);
  $('#ef-publish', body).addEventListener('click', async () => {
    if (!EMAIL) { toast(L('سجّل دخول الأول', 'Please sign in first')); return; }
    const out = Object.assign({}, sub.evDraft, { organizerEmail: EMAIL, organizerName: plus.name || '', createdAt: new Date().toISOString() });
    const btn = $('#ef-publish', body); btn.disabled = true;
    try { out.id = await fb().createEvent(out); try { await fb().join(out.id, EMAIL, out.organizerName); out.joinCount = 1; } catch (e) { out.joinCount = 0; } evCache = (evCache || []).concat([out]); evCacheFor = EMAIL; sub.evDraft = null; sub.evForm = false; sub.evPreview = false; toast(L('نُشرت الفعالية', 'Event published')); draw(); }
    catch (e) { btn.disabled = false; toast(L('تعذّر نشر الفعالية الآن. حاول مرة أخرى بعد قليل.', 'Could not publish right now. Try again later.')); }
  });
}
async function viewEventDetail(body) {
  const ev = (evCache || []).find((e) => e.id === sub.evOpen);
  if (!ev) { sub.evOpen = ''; return draw(); }
  let joined = []; try { joined = await fb().joins(ev.id, EMAIL); } catch (e) { joined = []; }
  const myUid = await fb().uid();
  if (curTab !== 'events' || sub.evOpen !== ev.id) return;
  const me = joined.indexOf(EMAIL) !== -1;
  ev.joinCount = Math.max(joined.length, ev.joinCount || 0, me ? 1 : 0);
  const mine = !!((myUid && ev.organizerUid === myUid) || (ev.organizerEmail && ev.organizerEmail === EMAIL));
  let h = '<button type="button" class="hidden" id="ap-back"></button>' + evHead(L('تفاصيل الفعالية', 'Event details'), govName(ev.gov) || typeName(ev.type));
  h += evHero(evHeroPic(ev.type), ev.title, typeName(ev.type) + (ev.sport && SPORT_BY_ID[ev.sport] ? ' · ' + nameOf(SPORT_BY_ID[ev.sport]) : ''));
  h += '<div class="ap-rows">' + evRow(evThumb('group_run'), L('الموعد', 'When'), fmtDate(ev.date) + (ev.time ? ' · ' + ev.time : '')) + evRow(evThumb('marathon'), L('المكان', 'Where'), [ev.place, govName(ev.gov)].filter(Boolean).join(' · ')) + evRow('assets/c/ev-organize.webp', L('المنظّم', 'Organiser'), organiserName(ev)) + '</div>';
  if (ev.desc) h += '<p class="ap-p">' + esc(ev.desc) + '</p>';
  h += '<div class="ap-4box three"><div><b class="k">' + joined.length + '</b><small>' + esc(L('مشترك', 'Joined')) + '</small></div><div><b>' + esc(ev.cap ? String(ev.cap) : L('مفتوحة', 'Open')) + '</b><small>' + esc(L('السعة', 'Capacity')) + '</small></div><div><b>' + esc(me ? L('منضم', 'Joined') : L('متاح', 'Available')) + '</b><small>' + esc(L('الحالة', 'Status')) + '</small></div></div>';
  h += '<div class="ap-serv"><button type="button" class="ap-link" id="ap-share">' + esc(L('شارك الفعالية', 'Share the event')) + '</button>' + (mine ? '<button type="button" class="ap-link danger" id="ap-del">' + esc(L('احذف الفعالية', 'Delete')) + '</button>' : '') + '</div>';
  const full = !me && ev.cap > 0 && joined.length >= ev.cap;
  if (ev.fee) h += '<p class="ap-note">' + esc(L('رسوم الاشتراك: ', 'Entry fee: ') + ev.fee) + '</p>';
  h += '<div class="ap-bottom"><button type="button" class="ap-btn" id="ap-join"' + (full ? ' disabled' : '') + '>' + esc(full ? L('اكتمل العدد', 'Full') : me ? L('الغي الانضمام', 'Leave') : L('انضم للفعالية', 'Join the event')) + '</button></div>';
  body.innerHTML = h;
  evFocus(body);
  $('#ap-back', body).addEventListener('click', () => { sub.evOpen = ''; draw(); });
  $('#ap-join', body).addEventListener('click', async () => {
    if (!EMAIL) { toast(L('سجّل دخول الأول', 'Please sign in first')); return; }
    try { if (me) await fb().leave(ev.id, EMAIL); else await fb().join(ev.id, EMAIL, plus.name || EMAIL.split('@')[0]); toast(me ? L('اتلغى الانضمام', 'Left the event') : L('تم الانضمام', 'You joined')); draw(); }
    catch (e) { toast(L('تعذّر التنفيذ. الصلاحيات غير مفعّلة بعد.', 'Could not complete. Permissions are not enabled yet.')); }
  });
  $('#ap-share', body).addEventListener('click', async () => {
    const text = ev.title + ' — ' + fmtDate(ev.date) + (ev.time ? ' ' + ev.time : '') + (ev.place ? ' — ' + ev.place : '') + ' (ADAM)';
    try { if (navigator.share) await navigator.share({ title: ev.title, text: text, url: location.origin }); else { await navigator.clipboard.writeText(text + ' ' + location.origin); toast(L('اتنسخ الرابط', 'Copied')); } } catch (e) { /* ألغى */ }
  });
  const del = $('#ap-del', body); if (del) del.addEventListener('click', async () => { if (!window.confirm(L('هل تحذف هذه الفعالية؟', 'Delete this event?'))) return; try { await fb().deleteEvent(ev.id); evCache = (evCache || []).filter((x) => x.id !== ev.id); sub.evOpen = ''; draw(); } catch (e) { toast(L('تعذّر الحذف', 'Could not delete')); } });
}

/* ================================================================ سؤال اليوم */
const CHECK_Q = [
  { k: 'sleep', q: ['كم ساعة نمت؟', 'How many hours did you sleep?'], o: [['أقل من 5', 'Under 5', 25], ['5 إلى 6', '5 to 6', 55], ['7 إلى 8', '7 to 8', 100], ['أكثر من 8', 'Over 8', 90]], w: 0.16 },
  { k: 'sleepq', q: ['كيف كانت جودة نومك؟', 'How was your sleep quality?'], o: [['سيئ', 'Poor', 30], ['متقطّع', 'Broken', 55], ['جيد', 'Good', 85], ['عميق ومريح', 'Deep and restful', 100]], w: 0.1 },
  { k: 'sore', q: ['مستوى الألم في عضلاتك؟', 'Muscle soreness?'], o: [['لا يوجد', 'None', 100], ['خفيف', 'Mild', 80], ['متوسط', 'Moderate', 55], ['شديد', 'Severe', 30]], w: 0.12 },
  { k: 'joint', q: ['هل لديك ألم في مفاصلك؟', 'Any joint pain?'], o: [['لا يوجد', 'None', 100], ['خفيف', 'Mild', 75], ['متوسط', 'Moderate', 45], ['شديد', 'Severe', 20]], w: 0.1 },
  { k: 'water', q: ['هل شربت ماءً كافيًا أمس؟', 'Did you drink enough water yesterday?'], o: [['لا', 'No', 40], ['قليلًا', 'A bit', 70], ['نعم', 'Yes', 100]], w: 0.08 },
  { k: 'food', q: ['كيف كان طعامك أمس؟', 'How was your eating yesterday?'], o: [['غير منتظم', 'Irregular', 40], ['عادي', 'Okay', 70], ['جيد ومتوازن', 'Good and balanced', 100]], w: 0.08 },
  { k: 'energy', q: ['طاقتك اليوم؟', 'Your energy today?'], o: [['ضعيفة', 'Low', 35], ['عادية', 'Normal', 70], ['عالية', 'High', 100]], w: 0.12 },
  { k: 'stress', q: ['مستوى التوتر؟', 'Stress level?'], o: [['عالي', 'High', 35], ['متوسط', 'Moderate', 65], ['هادئ', 'Low', 100]], w: 0.07 },
  { k: 'mood', q: ['مزاجك اليوم؟', 'Your mood today?'], o: [['سيئ', 'Low', 35], ['عادي', 'Okay', 70], ['جيد', 'Good', 100]], w: 0.07 },
  { k: 'drive', q: ['هل ترغب في التمرين اليوم؟', 'Do you feel like training today?'], o: [['لا إطلاقًا', 'Not at all', 35], ['ليس كثيرًا', 'Not really', 60], ['نعم', 'Yes', 85], ['جدًا', 'Very much', 100]], w: 0.1 }
];
function readiness(c) {
  let s = 0, w = 0;
  CHECK_Q.forEach((q) => { if (c[q.k] != null && q.o[c[q.k]]) { s += q.o[c[q.k]][2] * q.w; w += q.w; } });
  return w ? Math.round(s / w) : null;
}
function advice(score, c) {
  const ram = plus.ramadan;
  let a;
  if (score >= 80) a = [L('جسمك جاهز. تمرّن كالمعتاد، ويمكنك زيادة الشدة قليلًا.', 'You are ready. Train as planned, and you can push a little harder.')];
  else if (score >= 60) a = [L('جاهزية جيدة. تمرّن كالمعتاد دون زيادة في الحمل.', 'Good readiness. Train as planned without adding load.')];
  else if (score >= 40) a = [L('خفّف اليوم: مشي أو تمرين خفيف ومرونة.', 'Go lighter today: a walk, light training and mobility.')];
  else a = [L('استرح اليوم أو أدِّ إطالات خفيفة، وركّز على النوم والماء.', 'Rest today or do gentle stretching, and focus on sleep and water.')];
  if (c && (c.sore === 3 || c.joint >= 2)) a.push(L('إن كان الألم في مفصل أو يزداد، فتحدّث مع متخصص قبل التمرين.', 'If the pain is in a joint or getting worse, talk to a specialist before training.'));
  if (ram) a.push(L('في رمضان: تمرين خفيف قبل الإفطار أو بعده بساعة، والماء والسحور مهمّان.', 'In Ramadan: train lightly before iftar or an hour after, and keep water and suhoor in check.'));
  if (plus.travel) a.push(L('وضع السفر: 20 دقيقة وزن جسم تكفي (سكوات، ضغط، بلانك)، واشرب مياه كثير وامشي قدر ما تستطيع.', 'Travel mode: 20 minutes of bodyweight is enough (squats, push-ups, plank). Drink plenty of water and walk when you can.'));
  return a;
}
/* ---------------------------------------------------------------- عاداتي اليومية
   عادات صغيرة بيختارها العميل (لحد ٥) وبيعلّم عليها كل يوم. بتتحفظ في نفس
   حالة ADAM+ (على الجهاز + مستند checkins لو الحساب مسموح له). آخر ٦٠ يوم بس. */
const HABITS = [
  ['sleep7', 'نوم 7 ساعات أو أكثر', 'Sleep 7+ hours'],
  ['steps', '٨٠٠٠ خطوة', '8,000 steps'],
  ['stretch', 'إطالة 10 دقائق', '10 minutes of stretching'],
  ['veg', 'خضار في وجبتين', 'Vegetables in two meals'],
  ['nosugar', 'دون سكريات ولا مشروبات غازية', 'No sweets or soft drinks'],
  ['outside', 'مشي في الهواء الطلق ١٥ دقيقة', '15-minute walk outside'],
  ['screens', 'دون هاتف قبل النوم بنصف ساعة', 'No phone 30 minutes before bed'],
  ['protein', 'بروتين في كل وجبة', 'Protein at every meal']
];
const HABIT_MAX = 5;
const habitById = (id) => HABITS.find((x) => x[0] === id);
function habitState() {
  if (!plus.habits || typeof plus.habits !== 'object') plus.habits = { on: ['sleep7', 'steps', 'stretch'], log: {} };
  if (!Array.isArray(plus.habits.on)) plus.habits.on = [];
  if (!plus.habits.log || typeof plus.habits.log !== 'object') plus.habits.log = {};
  return plus.habits;
}
function habitStreak(id, today) {
  const st = habitState(); let n = 0; let d = today;
  if (!(st.log[d] || []).includes(id)) d = addDays(d, -1); /* النهارده لسه ممكن يتعلّم */
  while ((st.log[d] || []).includes(id)) { n++; d = addDays(d, -1); }
  return n;
}
function checkStreak() {
  let n = 0, d = stamp();
  if (!plus.checkins[d]) d = addDays(d, -1);
  while (plus.checkins[d]) { n++; d = addDays(d, -1); }
  return n;
}
/* سؤال اليوم (التصميم المعتمد 196): العادات بالصور، سؤال الألم، ومنحنى الأسبوع.
   باقي أسئلة الجاهزية موجودة في «باقي الأسئلة». */
const HABIT_PIC = { sleep7: 'assets/c/hb-sleep', steps: 'assets/c/hb-steps', stretch: 'assets/c/hb-stretch' };
const habitPic = (id) => (HABIT_PIC[id] ? HABIT_PIC[id] + (window.__adamFem ? '-f' : '') + '.webp' : 'assets/c/' + ({ veg: 'np-maintain', nosugar: 'np-fasting', outside: 'ev-hike' + (window.__adamFem ? '-f' : ''), screens: 'hb-sleep', protein: 'np-cut_light' }[id] || 'hb-steps') + '.webp');
function saveCheck(today, k, v) {
  const cc = plus.checkins[today] || {}; cc[k] = v;
  const sc = readiness(cc); if (sc != null) cc.score = sc; cc.d = today; plus.checkins[today] = cc;
  const keys = Object.keys(plus.checkins).sort(); while (keys.length > 120) delete plus.checkins[keys.shift()];
  persist(); draw();
}
function weekChart(today) {
  const pts = []; for (let i = 6; i >= 0; i--) { const d = addDays(today, -i); const c = plus.checkins[d]; pts.push({ d: d, v: c && c.score != null ? Math.round(c.score / 10) : null }); }
  const rtl = lang() === 'ar';
  const x = (i) => (rtl ? 300 - (20 + i * 43) : 20 + i * 43);
  const y = (v) => 92 - v * 7;
  const has = pts.map((p, i) => [p, i]).filter((q) => q[0].v != null);
  let h = '<div class="ap-chart"><small>' + esc(L('من 10', 'Out of 10')) + '</small><svg viewBox="0 0 300 120" role="img" aria-label="' + esc(L('جاهزيتك آخر 7 أيام', 'Your readiness over 7 days')) + '">';
  if (has.length > 1) h += '<polyline points="' + has.map((q) => x(q[1]) + ',' + y(q[0].v)).join(' ') + '"></polyline>';
  has.forEach((q) => { h += '<circle cx="' + x(q[1]) + '" cy="' + y(q[0].v) + '" r="3.5"></circle><text class="v" x="' + x(q[1]) + '" y="' + (y(q[0].v) - 8) + '">' + q[0].v + '</text>'; });
  pts.forEach((p, i) => { const wd = dayIdx(new Date(p.d + 'T12:00:00')); h += '<text x="' + x(i) + '" y="114">' + esc(rtl ? SHORT_AR[wd] : WEEKDAYS[wd][1].slice(0, 3)) + '</text>'; });
  h += '</svg>' + (has.length ? '' : '<p>' + esc(L('أجب عن أسئلة اليوم لتبدأ المنحنى.', 'Answer today to start the chart.')) + '</p>') + '</div>';
  return h;
}
function viewToday(body) {
  const today = stamp(); const c = plus.checkins[today] || {};
  const score = c.score != null ? c.score : null;
  const st = habitState(); const done = st.log[today] || []; const active = st.on.filter(habitById);
  const opts = (q) => q.o.map((o, i) => '<button type="button" data-q="' + q.k + '" data-i="' + i + '" class="' + (c[q.k] === i ? 'on' : '') + '">' + esc(q.k === 'joint' && i === 0 ? L('لا', 'No') : L(o[0], o[1])) + '</button>').join('');
  let h = '<div class="ap-guide"><h2>' + esc(L('سؤال اليوم', 'Daily check-in')) + '</h2><p>' + esc(L('دقيقة وتعرف جاهزيتك.', 'One minute to know your readiness.')) + '</p></div>';
  h += '<div class="ap-serv"><b>' + esc(L('عاداتي اليومية', 'My daily habits')) + '</b><span>' + esc(L(done.filter((x) => active.includes(x)).length + ' من ' + active.length, done.filter((x) => active.includes(x)).length + ' of ' + active.length)) + '</span></div>';
  if (sub.hedit) {
    h += '<p class="ap-hint">' + esc(L('اختر حتى ' + HABIT_MAX + ' عادات صغيرة تلتزم بها كل يوم.', 'Pick up to ' + HABIT_MAX + ' small habits to keep every day.')) + '</p><div class="abd-chips">' + HABITS.map((x) => '<button type="button" data-hpick="' + x[0] + '" class="' + (st.on.includes(x[0]) ? 'on' : '') + '">' + esc(L(x[1], x[2])) + '</button>').join('') + '</div><button type="button" class="ap-link" data-hedit="0">' + esc(L('تم', 'Done')) + '</button>';
  } else {
    h += active.length ? '<div class="ap-habits">' + active.map((id) => { const x = habitById(id); const on = done.includes(id); const sk = habitStreak(id, today); return '<button type="button" data-habit="' + id + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '"><img src="' + habitPic(id) + '" alt=""><span>' + esc(L(x[1], x[2])) + (sk > 1 ? '<small>' + esc(L(sk + ' يوم متتالية', sk + ' days in a row')) + '</small>' : '') + '</span></button>'; }).join('') + '</div>' : '';
    h += '<button type="button" class="ap-link" data-hedit="1">' + esc(active.length ? L('عدّل عاداتي', 'Edit my habits') : L('اختر عاداتك', 'Pick your habits')) + '</button>';
  }
  const pain = CHECK_Q.find((q) => q.k === 'joint');
  h += '<b class="bc-h">' + esc(L('هل تشعر بألم اليوم؟', 'Any pain today?')) + '</b><div class="abd-chips">' + opts(pain) + '</div>';
  if (score != null) h += '<div class="ap-ready"><b style="color:' + (score >= 70 ? '#d9fe4e' : score >= 45 ? '#ffab5c' : '#ff6b78') + '">' + score + '</b><div>' + advice(score, c).map((t) => '<p>' + esc(t) + '</p>').join('') + '</div></div>';
  h += '<b class="bc-h">' + esc(L('جاهزيتك هذا الأسبوع', 'Your readiness this week')) + ' <small>' + esc(L('سلسلة ', 'Streak ') + checkStreak()) + '</small></b>' + weekChart(today);
  const rest = CHECK_Q.filter((q) => q.k !== 'joint');
  const answered = rest.filter((q) => c[q.k] != null).length;
  h += '<details class="ap-fold" id="ap-qmore"' + (sub.qmore ? ' open' : '') + '><summary>' + esc(L('باقي الأسئلة (', 'More questions (') + answered + '/' + rest.length + ')') + '</summary><div id="ap-q">' + rest.map((q) => '<div class="ap-q"><b>' + esc(L(q.q[0], q.q[1])) + '</b><div class="ap-opts">' + opts(q) + '</div></div>').join('') + '</div><div class="abd-chips"><button type="button" class="' + (plus.ramadan ? 'on' : '') + '" id="ap-ram">' + esc(L('وضع رمضان', 'Ramadan mode')) + '</button><button type="button" class="' + (plus.travel ? 'on' : '') + '" id="ap-trv">' + esc(L('وضع السفر', 'Travel mode')) + '</button></div></details>';
  h += '<div class="ap-bottom"><button type="button" class="ap-btn" id="ap-story">' + esc(L('أنشئ قصة الأسبوع', 'Make my weekly story')) + '</button></div><canvas id="ap-canvas" width="1080" height="1350" class="hidden"></canvas>';
  body.innerHTML = h;
  const ov = body.closest('#adam-plus'); if (ov) ov.classList.add('ap-focus');
  const more = $('#ap-qmore', body); if (more) more.addEventListener('toggle', () => { sub.qmore = more.open; });
  $$('[data-q]', body).forEach((b) => b.addEventListener('click', () => saveCheck(today, b.dataset.q, Number(b.dataset.i))));
  $('#ap-ram', body).addEventListener('click', () => { plus.ramadan = !plus.ramadan; persist(); draw(); });
  $('#ap-trv', body).addEventListener('click', () => { plus.travel = !plus.travel; persist(); draw(); });
  $('#ap-story', body).addEventListener('click', () => makeStory(body));
  $$('[data-habit]', body).forEach((el) => el.addEventListener('click', () => {
    const list = (st.log[today] || []).filter((x) => x !== el.dataset.habit);
    if (!el.classList.contains('on')) list.push(el.dataset.habit);
    st.log[today] = list;
    const keys = Object.keys(st.log).sort(); while (keys.length > 60) delete st.log[keys.shift()];
    persist(); draw();
  }));
  $$('[data-hedit]', body).forEach((el) => el.addEventListener('click', () => { sub.hedit = el.dataset.hedit === '1'; draw(); }));
  $$('[data-hpick]', body).forEach((el) => el.addEventListener('click', () => {
    const id = el.dataset.hpick;
    if (st.on.includes(id)) st.on = st.on.filter((x) => x !== id);
    else if (st.on.length < HABIT_MAX) st.on.push(id);
    persist(); draw();
  }));
}
function makeStory(body) {
  const cv = $('#ap-canvas', body); const x = cv.getContext('2d'); const W = 1080, H = 1350;
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0f3d33'); g.addColorStop(1, '#07090b'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const rtl = lang() === 'ar'; x.direction = rtl ? 'rtl' : 'ltr'; x.textAlign = 'center';
  x.fillStyle = greenHex(); x.beginPath(); x.arc(W / 2, 170, 70, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#032016'; x.font = '800 78px system-ui,Arial'; x.fillText('A', W / 2, 198);
  x.fillStyle = '#fff'; x.font = '700 64px system-ui,Arial'; x.fillText(L('أسبوعي مع ADAM', 'My week with ADAM'), W / 2, 330);
  const last = []; for (let i = 6; i >= 0; i--) { const c = plus.checkins[addDays(stamp(), -i)]; if (c && c.score != null) last.push(c.score); }
  const avg = last.length ? Math.round(last.reduce((a, b) => a + b, 0) / last.length) : 0;
  const act = myJourney();
  const rows = [[L('أيام المتابعة', 'Days tracked'), String(last.length) + '/7'], [L('متوسط الجاهزية', 'Avg readiness'), String(avg)], [L('السلسلة', 'Streak'), String(checkStreak())]];
  if (act) rows.push([L('الرحلة', 'Journey'), pick(act.title)]);
  rows.forEach((r, i) => { const y = 520 + i * 190; x.fillStyle = 'rgba(255,255,255,.07)'; x.fillRect(120, y - 80, W - 240, 150); x.fillStyle = '#9fb3c1'; x.font = '500 38px system-ui,Arial'; x.fillText(r[0], W / 2, y - 20); x.fillStyle = '#fff'; x.font = '700 58px system-ui,Arial'; x.fillText(r[1], W / 2, y + 40); });
  x.fillStyle = '#6b7a88'; x.font = '500 34px system-ui,Arial'; x.fillText('adamxfit.com', W / 2, H - 90);
  cv.toBlob(async (blob) => {
    if (!blob) return;
    const file = new File([blob], 'adam-week.png', { type: 'image/png' });
    try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'ADAM' }); return; } } catch (e) { return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'adam-week.png'; document.body.appendChild(a); a.click(); a.remove();
  }, 'image/png');
}

/* ================================================================ خطتي */
const EQUIP_SETS = {
  gym: null,
  home: ['body only', 'dumbbell', 'bands', 'kettlebells'],
  bodyweight: ['body only', 'bands']
};
const SLOTS = {
  push: ['chest', 'chest', 'shoulders', 'triceps'], pull: ['lats', 'middle back', 'biceps', 'lower back'],
  legs: ['quadriceps', 'hamstrings', 'glutes', 'calves', 'abdominals'],
  upper: ['chest', 'lats', 'shoulders', 'middle back', 'biceps', 'triceps'], lower: ['quadriceps', 'hamstrings', 'glutes', 'calves', 'abdominals'],
  full: ['chest', 'lats', 'quadriceps', 'hamstrings', 'shoulders', 'abdominals']
};
const SPLITS = { 2: ['full', 'full'], 3: ['full', 'full', 'full'], 4: ['upper', 'lower', 'upper', 'lower'], 5: ['push', 'pull', 'legs', 'upper', 'lower'], 6: ['push', 'pull', 'legs', 'push', 'pull', 'legs'] };
const SPLIT_NAME = { push: ['دفع', 'Push'], pull: ['سحب', 'Pull'], legs: ['رجلين', 'Legs'], upper: ['جزء علوي', 'Upper body'], lower: ['جزء سفلي', 'Lower body'], full: ['جسم كامل', 'Full body'], custom: ['تمريني أنا', 'My workout'] };
const WD_SETS = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 3, 4, 5], 6: [0, 1, 2, 3, 4, 5] };
const SR = { muscle: [4, '8-12'], strength: [5, '4-6'], fat: [3, '12-15'], fitness: [3, '10-12'] };

function genTrain(p, seed) {
  const allowed = EQUIP_SETS[p.equip || 'gym'];
  const pool = exAll.filter((e) => (e.category === 'strength') && (!allowed || allowed.indexOf(e.equipment) !== -1));
  const used = {};
  const days = SPLITS[p.days || 3].map((kind, di) => {
    const items = [];
    SLOTS[kind].forEach((m, si) => {
      let c = pool.filter((e) => (e.primaryMuscles || []).indexOf(m) !== -1 && !used[e.id + '_' + di]);
      c.sort((a, b) => (b.secondaryMuscles || []).length - (a.secondaryMuscles || []).length || a.id.localeCompare(b.id));
      if (!c.length) return;
      const off = (di + si + (seed || 0)) % Math.min(c.length, 4);
      const ex = c[off];
      if (items.some((x) => x.id === ex.id)) return;
      items.push({ id: ex.id, sets: SR[p.goal || 'fitness'][0] - (m === 'abdominals' || m === 'calves' ? 1 : 0), reps: SR[p.goal || 'fitness'][1] });
    });
    return { kind: kind, wd: WD_SETS[p.days || 3][di], items: items };
  });
  return days;
}
function viewPlan(body) {
  const tab = sub.planTab || 'train';
  let h = chips([['train', L('تمرين', 'Training')], ['nutri', L('أكل', 'Nutrition')]], tab, 'ptab');
  body.innerHTML = h + '<div id="ap-plan-in"></div>';
  $$('[data-ptab]', body).forEach((b) => b.addEventListener('click', () => { sub.planTab = b.dataset.ptab; draw(); }));
  const inner = $('#ap-plan-in', body);
  if (tab === 'train') planTrain(inner); else planNutri(inner);
}
/* شاشات جدول التمرين من التصميم المعتمد: خطتك (55)، تمرين اليوم (54)، أسبوعك (63) */
const planDay = (wd) => plus.train.days.find((x) => x.wd === wd && x.items.length);
const planName = () => { const k = plus.train.days.filter((d) => d.items.length).map((d) => d.kind); if (!k.length) return L('تمريني', 'My workout'); if (k.every((x) => x === 'full')) return L('جسم كامل', 'Full body'); if (k.every((x) => x === 'upper' || x === 'lower')) return L('تقسيم علوي وسفلي', 'Upper / lower split'); if (k.every((x) => x === 'custom')) return L('تمريني أنا', 'My workout'); return L('دفع وسحب وأرجل', 'Push, pull, legs'); };
const exItems = (day) => (day ? day.items.filter((it) => !it.blk && EX_BY_ID[it.id]) : []);
function planTotals(days) {
  let ex = 0, sets = 0, min = 0;
  days.forEach((d) => { if (!d) return; exItems(d).forEach((it) => { ex++; sets += Number(it.sets) || 3; }); min += d.items.filter((it) => it.blk).length * 6; });
  return { ex: ex, sets: sets, min: Math.round(sets * ((cfg().rest || 60) + 60) / 60) + min };
}
const planStats = (t) => '<div class="ap-tstats"><div><b class="hi">' + t.ex + '</b><span>' + esc(L('تمارين', 'exercises')) + '</span></div><div><b>' + t.sets + '</b><span>' + esc(L('مجموعة', 'sets')) + '</span></div><div><b>' + t.min + '</b><span>' + esc(L('دقيقة', 'min')) + '</span></div></div>';
const planThumb = (id) => '<span class="ap-th"><img src="' + esc((EX_BY_ID[id] && exPic(EX_BY_ID[id])) || 'assets/c/me-avatar.webp') + '" alt="" loading="lazy"></span>';
const lastWeight = (name) => { const got = (plus.sets || []).find((x) => x.en && x.en === name.en); if (got && got.kg) return got.kg + L(' كجم', ' kg'); const n = [String(name.ar || ''), String(name.en || '')].filter(Boolean); const x = (plus.lifts || []).find((l) => n.indexOf(l.ex) >= 0); return x && x.w ? x.w + L(' كجم', ' kg') : ''; };
function planSchedule(el) {
  if (sub.pv === 'sched') { planWeekly(el); return; }
  const today = dayIdx(new Date());
  if (sub.wd == null) sub.wd = today;
  const wdName = (w) => L(WEEKDAYS[w][0], WEEKDAYS[w][1]);
  const day = planDay(sub.wd);
  const tabs = el.parentElement.querySelector('.ap-chips'); if (tabs) tabs.remove();
  const ov = el.closest('#adam-plus'); if (ov) ov.classList.add('ap-scr');
  const start = async (d) => { await loadLib(); startDay(d.items, L(SPLIT_NAME[d.kind][0], SPLIT_NAME[d.kind][1]) + ' · ' + wdName(d.wd), { warm: cfg().warm && !d.tpl && !d.items.some((x) => x.blk === 'warm') }); };
  if (sub.pv === 'week') {
    const trainDays = plus.train.days.filter((d) => exItems(d).length);
    let h = '<div class="ap-guide"><h2>' + esc(sub.spread ? L('أسبوعك بعد التوزيع', 'Your week after spreading') : L('أسبوعك', 'Your week')) + '</h2><p>' + esc(sub.spread ? (trainDays.length === 1 ? L('يوم تدريب واحد · ', '1 training day · ') : trainDays.length === 2 ? L('يومان تدريب · ', '2 training days · ') : trainDays.length + L(' أيام تدريب · ', ' training days · ')) + trainDays.reduce((n, d) => n + exItems(d).length, 0) + L(' تمرينًا', ' exercises') : planName() + L(' · جلسة على 7 أيام.', ' · across 7 days.')) + '</p>' + (sub.spread ? '' : planStats(planTotals(plus.train.days))) + '<div class="ap-rows">';
    wOrder().forEach((i) => {
      const d = planDay(i); const its = exItems(d);
      h += '<button type="button" class="ap-frow' + (i === sub.wd ? ' on' : '') + (d ? '' : ' ap-rest') + '" data-wday="' + i + '">' + (its.length ? planThumb(its[0].id) : '<span class="ap-th"><img src="assets/c/me-avatar.webp" alt=""></span>') +
        '<b>' + esc(wdName(i)) + '<small>' + esc(d ? (d.tpl && tplAll.find((x) => x.id === d.tpl) ? nameOf(tplAll.find((x) => x.id === d.tpl)) : L(SPLIT_NAME[d.kind][0], SPLIT_NAME[d.kind][1])) : L('راحة', 'Rest')) + '</small></b><em>' + esc(d ? (sub.spread ? its.length + L(' تمارين', ' exercises') : planTotals([d]).sets + L(' مجموعة', ' sets')) : L('+ أضف', '+ Add')) + '</em></button>';
    });
    h += '</div><div style="text-align:center"><button type="button" class="ap-link" id="ap-wsched">' + esc(L('جدولك بالتمارين', 'Schedule with exercises')) + '</button></div><button type="button" data-bc-back hidden></button></div><div class="ap-bottom"><button type="button" class="ap-btn" id="ap-wsave">' + esc(L('احفظ الأسبوع', 'Save the week')) + '</button></div>';
    el.innerHTML = h;
    $('[data-bc-back]', el).addEventListener('click', () => { sub.pv = null; draw(); });
    $('#ap-wsched', el).addEventListener('click', () => { sub.pv = 'sched'; draw(); });
    $('#ap-wsave', el).addEventListener('click', () => { persist(); toast(L('حُفظ أسبوعك', 'Week saved')); sub.pv = null; draw(); });
    $$('[data-wday]', el).forEach((x) => x.addEventListener('click', () => { const w = Number(x.dataset.wday); sub.wd = w; if (planDay(w)) sub.pv = 'day'; else sub.manual = { wd: w, add: true }; draw(); }));
  } else if (sub.pv === 'day' && day) {
    let h = '<div class="ap-guide"><h2>' + esc(L('تمرين ', 'Workout: ') + wdName(sub.wd)) + '</h2><p>' + esc(L(SPLIT_NAME[day.kind][0], SPLIT_NAME[day.kind][1])) + '</p>' + planStats(planTotals([day]));
    const rows = (list) => '<div class="ap-rows">' + list + '</div>';
    const serv = (t, x) => '<div class="ap-serv"><b>' + esc(t) + '</b><span>' + esc(x || '') + '</span></div>';
    let main = '';
    const flush = () => { if (main) { h += serv(L('التمرين الأساسي', 'Main work')) + rows(main); main = ''; } };
    const blockView = (blk) => {
      const steps = (blk === 'warm' ? warmSteps() : coolSteps()).filter((x) => x.kind === 'work');
      h += serv(blk === 'warm' ? L('إحماء', 'Warm-up') : L('إطالة ختام', 'Cool-down'), Math.round(steps.reduce((n, x) => n + (x.dur || 0), 0) / 60) + L(' دقائق', ' min')) +
        rows(steps.slice(0, 2).map((x) => '<div class="ap-frow"><span class="ap-th"><img src="' + esc(x.img || 'assets/c/hb-stretch.webp') + '" alt="" loading="lazy"></span><b>' + esc(x.name) + '<small>' + x.dur + L(' ثانية', ' s') + '</small></b></div>').join('')) +
        (steps.length > 2 ? '<p class="ap-note">' + esc(L('و', 'and ') + (steps.length - 2) + L(' حركات أخرى بعدها', ' more moves')) + '</p>' : '');
    };
    if (cfg().warm && !day.tpl && !day.items.some((x) => x.blk === 'warm')) blockView('warm');
    day.items.forEach((it, i) => {
      if (it.blk) {
        flush(); blockView(it.blk);
        return;
      }
      const ex = EX_BY_ID[it.id]; if (!ex) return;
      const ss = it.ss && i > 0 && !day.items[i - 1].blk;
      main += '<button type="button" class="ap-frow" data-ex="' + esc(it.id) + '">' + planThumb(it.id) + '<b>' + esc(nameOf(ex.name)) + '<small>' + (ss ? esc(L('سوبر سيت · ', 'Superset · ')) : '') + '<bdi dir="ltr">' + esc(it.sets + ' × ' + it.reps) + '</bdi>' + esc(L(' · راحة ', ' · rest ') + (cfg().rest || 60) + L(' ث', ' s')) + '</small></b><em>' + esc(lastWeight(ex.name)) + '</em></button>';
    });
    flush();
    if (plus.train.params.goal === 'fat') h += '<p class="ap-note">' + esc(L('أضف 15 إلى 20 دقيقة كارديو خفيف بعد كل تمرين.', 'Add 15 to 20 minutes of easy cardio after each session.')) + '</p>';
    h += '<p class="ap-note">' + esc(L('ابدأ بأوزان تتحكم فيها، وزِد تدريجيًا. إن كانت لديك إصابة أو حالة صحية، فاستشر متخصصًا أولًا.', 'Start with weights you control and build up gradually. With an injury or condition, ask a professional first.')) + '</p>';
    h += '<div style="text-align:center"><button type="button" class="ap-link" data-edit="' + sub.wd + '">' + esc(L('عدّل هذا اليوم', 'Edit this day')) + '</button></div><button type="button" data-bc-back hidden></button></div><div class="ap-bottom"><button type="button" class="ap-btn" data-run="' + sub.wd + '">' + esc(L('ابدأ التمرين', 'Start workout')) + '</button></div>';
    el.innerHTML = h;
    $('[data-bc-back]', el).addEventListener('click', () => { sub.pv = null; draw(); });
    $$('[data-ex]', el).forEach((x) => x.addEventListener('click', () => openExercise(x.dataset.ex)));
    $('[data-edit]', el).addEventListener('click', () => { sub.manual = { wd: sub.wd }; draw(); });
    $('[data-run]', el).addEventListener('click', () => start(day));
  } else {
    let h = '<div class="ap-guide"><h2>' + esc(L('خطتك', 'Your plan')) + '</h2><p>' + esc(L('صمّم تمرينك أو اتّبع برنامج مدربك.', 'Build your own or follow your coach.')) + '</p><div class="ap-wstrip">' +
      WEEKDAYS.map((w, i) => '<button type="button" class="' + (i === sub.wd ? 'on' : '') + (planDay(i) ? ' has' : '') + '" data-wd="' + i + '"><span>' + esc(wdName(i)) + '</span><i></i></button>').join('') + '</div>' +
      '<div class="ap-phero"><img src="assets/c/plan-hero.webp" alt=""><div><b>' + esc(day ? planName() : L('يوم راحة', 'Rest day')) + '</b><span>' + esc(day ? L(SPLIT_NAME[day.kind][0], SPLIT_NAME[day.kind][1]) : wdName(sub.wd)) + '</span></div></div>' +
      (day ? planStats(planTotals([day])) : '') +
      '<div style="text-align:center"><button type="button" class="ap-link" id="ap-manual">' + esc(L('أو صمّم تمرينك بنفسك', 'Or build your own workout')) + '</button></div>' +
      '<div class="ap-links"><button type="button" class="ap-link" id="ap-ready">' + esc(L('برامج جاهزة', 'Ready programs')) + '</button><button type="button" class="ap-link" id="ap-week">' + esc(L('أسبوعك', 'Your week')) + '</button><button type="button" class="ap-link" id="ap-retrain">' + esc(L('غيّر البرنامج', 'Change programme')) + '</button></div></div>' +
      '<div class="ap-bottom"><button type="button" class="ap-btn" id="ap-pgo">' + esc(day ? L('تمرّن هذا التمرين اليوم', 'Train this workout today') : L('أضف تمرينًا لهذا اليوم', 'Add a workout for this day')) + '</button></div>';
    el.innerHTML = h;
    $$('[data-wd]', el).forEach((x) => x.addEventListener('click', () => { sub.wd = Number(x.dataset.wd); draw(); }));
    $('#ap-pgo', el).addEventListener('click', () => { if (day) sub.pv = 'day'; else sub.manual = { wd: sub.wd, add: true }; draw(); });
    $('#ap-manual', el).addEventListener('click', () => { sub.manual = { wd: sub.wd }; draw(); });
    $('#ap-week', el).addEventListener('click', () => { sub.pv = 'week'; sub.spread = false; draw(); });
    $('#ap-ready', el).addEventListener('click', () => { sub.pv = 'ready'; sub.ready = {}; draw(); });
    if ($('#ap-pnutri', el)) $('#ap-pnutri', el).addEventListener('click', () => { sub.planTab = 'nutri'; draw(); });
    $('#ap-retrain', el).addEventListener('click', () => { sub.editTrain = true; draw(); });
  }
  if (ov) ov.classList.add('ap-focus');
}
/* ---------- برامج جاهزة (التصميم المعتمد 58 و60 و61 و62 و64) ---------- */
const PRG_CATS = [['all', 'الكل', 'All', null], ['strength', 'قوة', 'Strength', ['strength', 'gymnastic']], ['endurance', 'تحمّل', 'Endurance', ['endurance', 'water', 'athletics']], ['team', 'جماعية', 'Team', ['team']], ['racket', 'مضرب', 'Racket', ['racket']], ['combat', 'قتالية', 'Combat', ['combat']]];
function prgSex() { return document.body.dataset.adamSex === 'f' ? 'f' : 'm'; }
function prgPic(t, i) {
  const f = prgSex() === 'f';
  const own = (n) => 'assets/c/prg-' + n + '-' + (f ? 'f' : 'm') + '.webp';
  const lib = (n) => 'assets/c/lib-g-' + n + '.webp';
  const POOL = f
    ? { strength: [own('max')], gymnastic: [own('yoga')], team: [own('team')], water: [own('water')], endurance: [own('speed'), 'assets/c/prg-c-endurance-f.webp'], athletics: [own('speed')], winter: [own('speed')], racket: ['assets/c/prg-c-racket-f.webp'], combat: ['assets/c/prg-c-combat-f.webp'], other: [own('push'), own('split'), own('cross')] }
    : { strength: [own('max'), own('split')], gymnastic: [own('split')], team: [lib('team')], water: [lib('water')], endurance: [lib('endurance')], athletics: [own('speed')], winter: [own('speed')], racket: [own('racket')], combat: [lib('combat')], other: [own('push'), own('cross')] };
  const list = POOL[t.group] || POOL.other;
  return list[(i || 0) % list.length];
}
/* بنبدّل بين المجموعات عشان البطاقات المتجاورة ما تتكررش صورها */
function prgOrder(list) {
  const order = ['strength', 'other', 'endurance', 'team', 'racket', 'combat', 'athletics', 'water', 'gymnastic', 'winter', 'none'];
  const by = {}; list.forEach((t) => { (by[t.group] = by[t.group] || []).push(t); });
  const keys = order.filter((k) => by[k]).concat(Object.keys(by).filter((k) => order.indexOf(k) < 0));
  const out = [];
  for (let i = 0; out.length < list.length; i++) keys.forEach((k) => { if (by[k][i]) out.push(by[k][i]); });
  return out;
}
const prgItems = (t) => Object.keys(t.sections || {}).reduce((a, k) => a.concat((t.sections[k] || []).map((it) => Object.assign({ part: k === 'warmup' ? 'warm' : (k === 'mobility' || k === 'flexibility' || k === 'cooldown' || k === 'stretch') ? 'cool' : 'main' }, it))), []);
function prgEx(it) {
  if (it.libId && EX_BY_ID[it.libId]) return EX_BY_ID[it.libId];
  const e = exByEn(it.en); return e && EX_BY_ID[e.id] ? EX_BY_ID[e.id] : null;
}
function prgRow(it) {
  if (it.drill && TEAM_DRILLS[it.drill]) {
    const d = TEAM_DRILLS[it.drill];
    return '<button type="button" class="ap-frow" data-drill="' + esc(it.drill) + '"><span class="ap-th"><img src="assets/c/court-' + (d.court === 'futsal' ? 'football' : d.court) + '.webp" alt=""></span><b>' + esc(L(d.ar, d.en)) + '<small>' + esc(L(d.how.ar, d.how.en)) + '</small><small>' + esc((it.sets ? it.sets + ' × ' : '') + L(it.repsAr || '', it.reps || '') + ' · ' + L('افتحه على الملعب', 'Open on the board')) + '</small></b></button>';
  }
  const e = prgEx(it);
  const nm = e ? nameOf(e.name) : (it.en || '');
  const meta = '<bdi dir="' + (it.repsAr && lang() === 'ar' ? 'rtl' : 'ltr') + '">' + esc((it.sets ? it.sets + ' × ' : '') + ((lang() === 'ar' && it.repsAr) || it.reps || '')) + '</bdi>' + (it.rest ? esc(L(' · راحة ', ' · rest ') + (lang() === 'ar' ? it.rest.replace(/s$/, ' ث') : it.rest)) : '');
  return e ? '<button type="button" class="ap-frow" data-ex="' + esc(e.id) + '">' + planThumb(e.id) + '<b>' + esc(nm) + '<small>' + meta + '</small></b></button>'
    : '<div class="ap-frow"><span class="ap-th"><img src="assets/c/plan-hero.webp" alt=""></span><b>' + esc(nm) + '<small>' + meta + '</small></b></div>';
}
/* شاشة 197: جدولك الأسبوعي، يومًا يومًا بتمارينه */
function planWeekly(el) {
  const ov = el.closest('#adam-plus'); if (ov) ov.classList.add('ap-scr', 'ap-focus');
  const tabs = el.parentElement.querySelector('.ap-chips'); if (tabs && !el.contains(tabs)) tabs.remove();
  const p = plus.train.params || {};
  const goal = { muscle: ['زيادة عضل', 'Build muscle'], fat: ['حرق دهون', 'Fat loss'], strength: ['قوة', 'Strength'], fitness: ['لياقة عامة', 'Fitness'] }[p.goal];
  const where = { gym: ['جيم', 'Gym'], home: ['المنزل', 'Home'], bodyweight: ['وزن الجسم', 'Bodyweight'] }[p.equip];
  const days = wOrder().map((i) => ({ i: i, d: planDay(i) })).filter((x) => x.d && exItems(x.d).length);
  const n = days.length;
  const wdName = (w) => L(WEEKDAYS[w][0], WEEKDAYS[w][1]);
  const stat = (v, label, hi) => '<div><b' + (hi ? ' class="hi"' : '') + '>' + esc(v) + '</b><span>' + esc(label) + '</span></div>';
  let h = '<div class="ap-guide"><h2>' + esc(L('خطتي', 'My plan')) + '</h2><p>' + esc(L('جدولك الأسبوعي.', 'Your weekly schedule.')) + '</p>' +
    '<div class="abd-chips apw-tabs"><button type="button" class="on">' + esc(L('تمرين', 'Training')) + '</button><button type="button" id="apw-food">' + esc(L('أكل', 'Food')) + '</button></div>' +
    '<div class="ap-tstats">' + stat(goal ? L(goal[0], goal[1]) : '-', L('الهدف', 'Goal'), true) + stat(n + L(n === 1 || n > 10 ? ' يوم' : ' أيام', n === 1 ? ' day' : ' days'), L('في الأسبوع', 'a week')) + stat(where ? L(where[0], where[1]) : '-', L('المكان', 'Place')) + '</div>';
  if (p.equip === 'gym') h += '<div class="apw-eq">' + [['barbell', 'بار', 'Barbell'], ['dumbbell', 'دمبل', 'Dumbbell'], ['machine', 'أجهزة', 'Machines'], ['cable', 'كابل', 'Cable']].map((q) => '<figure><img src="assets/c/lib-e-' + q[0] + '.webp" alt="" aria-hidden="true"><figcaption>' + esc(L(q[1], q[2])) + '</figcaption></figure>').join('') + '</div>';
  days.forEach((x) => {
    const tpl = x.d.tpl && tplAll.find((t) => t.id === x.d.tpl);
    h += '<b class="apw-day">' + esc(wdName(x.i) + ' · ' + (tpl ? nameOf(tpl) : L(SPLIT_NAME[x.d.kind][0], SPLIT_NAME[x.d.kind][1]))) + '</b><div class="ap-rows">' +
      exItems(x.d).map((it) => { const ex = EX_BY_ID[it.id]; return ex ? '<button type="button" class="ap-frow" data-ex="' + esc(it.id) + '">' + planThumb(it.id) + '<b>' + esc(nameOf(ex.name)) + '<small><bdi dir="ltr">' + esc(it.sets + ' × ' + it.reps) + '</bdi></small></b></button>' : ''; }).join('') + '</div>';
  });
  if (!n) h += '<p class="ap-note">' + esc(L('لا توجد أيام تمرين بعد.', 'No training days yet.')) + '</p>';
  h += '<button type="button" data-bc-back hidden></button></div><div class="ap-bottom"><button type="button" class="ap-btn" id="apw-edit">' + esc(L('عدّل الجدول بنفسك', 'Edit the schedule yourself')) + '</button></div>';
  el.innerHTML = h;
  $('[data-bc-back]', el).addEventListener('click', () => { sub.pv = null; draw(); });
  $('#apw-edit', el).addEventListener('click', () => { sub.pv = 'week'; draw(); $('#ap-body').scrollTop = 0; });
  $('#apw-food', el).addEventListener('click', () => { sub.pv = null; sub.planTab = 'nutri'; draw(); });
  $$('[data-ex]', el).forEach((b) => b.addEventListener('click', () => openExercise(b.dataset.ex)));
}
/* برامج بأكثر من يوم (التصميم المعتمد 57 و59): أيام جنب بعض وتغيير أي تمرين */
const PRG_MULTI = [
  { id: 'multi:ppl', ar: 'دفع وسحب وأرجل', en: 'Push, pull, legs', arF: 'لياقة وصالة', enF: 'Gym fitness', pic: { m: 'c/prg-push-m.webp', f: 'c/prg-push-f.webp' }, days: ['tpl_x_ppl_push_advanced', 'tpl_x_ppl_pull_advanced', 'tpl_x_ppl_legs_advanced'], tabs: [['يوم الدفع', 'Push day'], ['يوم السحب', 'Pull day'], ['يوم الأرجل', 'Leg day']] },
  { id: 'multi:full', ar: 'جسم كامل للمبتدئ', en: 'Beginner full body', pic: { m: 'c/prg-cross-m.webp', f: 'c/prg-cross-f.webp' }, days: ['tpl_x_fullbody_beginner_a', 'tpl_x_fullbody_beginner_b'], tabs: [['اليوم أ', 'Day A'], ['اليوم ب', 'Day B']] },
];
/* في العربية: الاسم القصير تحت الصورة، بلا إنجليزي */
const prgShort = (x) => {
  const n = nameOf(x); if (lang() === 'en') return n;
  const s = n.replace(/\s*\([^)]*[A-Za-z][^)]*\)/g, '').trim();
  const cut = s.indexOf(' — '); return cut > 0 && s.indexOf('رياضات') === 0 ? s.slice(cut + 3) : s;
};
const prgMultiName = (m) => (prgSex() === 'f' && m.arF ? L(m.arF, m.enF) : L(m.ar, m.en));
function prgAlts(exId) {
  const e = EX_BY_ID[exId]; if (!e) return [];
  const pm = (e.primaryMuscles || [])[0];
  return exAll.filter((x) => x.id !== e.id && x.category === e.category && (x.primaryMuscles || [])[0] === pm && x.equipment !== 'cones')
    .sort((a, b) => (a.equipment === e.equipment ? 1 : 0) - (b.equipment === e.equipment ? 1 : 0)).slice(0, 5);
}
function planMulti(el, m) {
  const R = sub.ready; const di = Math.min(R.day || 0, m.days.length - 1);
  const dayItems = (i) => prgItems(tplAll.find((x) => x.id === m.days[i])).filter((x) => x.part === 'main');
  const swaps = plus.prgswap || (plus.prgswap = {});
  const exOf = (i, k, it) => { const sw = swaps[m.id + ':' + i + ':' + k]; return sw && EX_BY_ID[sw] ? EX_BY_ID[sw] : prgEx(it); };
  const total = m.days.reduce((a, _, i) => a + dayItems(i).length, 0);
  const rows = dayItems(di).map((it, k) => {
    const e = exOf(di, k, it); if (!e) return '';
    const meta = (it.sets ? it.sets + ' × ' : '') + ((lang() === 'ar' && it.repsAr) || it.reps || '') + (it.rest ? L(' · راحة ', ' · rest ') + String(it.rest).replace(/s$/, lang() === 'ar' ? ' ث' : 's') : '');
    return '<div class="ap-mrow"><button type="button" class="ap-frow" data-ex="' + esc(e.id) + '">' + planThumb(e.id) + '<b>' + esc(nameOf(e.name)) + '<small><bdi dir="' + (lang() === 'ar' ? 'rtl' : 'ltr') + '">' + esc(meta) + '</bdi></small></b></button><button type="button" class="ap-link" data-swap="' + k + '">' + esc(L('تغيير', 'Change')) + '</button></div>' +
      (R.swapping === k ? '<div class="ap-mswap">' + prgAlts(e.id).map((x) => '<button type="button" data-pick="' + esc(x.id) + '">' + planThumb(x.id) + '<span>' + esc(nameOf(x.name)) + '</span></button>').join('') + '</div>' : '');
  }).join('');
  el.innerHTML = '<div class="ap-guide"><h2>' + esc(prgMultiName(m)) + '</h2><p>' + esc(m.days.length + L(' أيام · ', ' days · ') + total + L(' تمرينًا', ' exercises')) + '</p>' +
    '<div class="ap-prghero"><img src="assets/' + m.pic[prgSex()] + '" alt=""></div><div class="abd-chips apm-tabs">' + m.tabs.map((d, i) => '<button type="button" class="' + (i === di ? 'on' : '') + '" data-mday="' + i + '">' + esc(L(d[0], d[1])) + '</button>').join('') + '</div>' +
    '<div class="ap-rows">' + rows + '</div><p class="ap-note">' + esc(L('برنامج إرشادي. ابدأ بأوزان تتحكم فيها، وإن كانت لديك إصابة فاسأل متخصصًا أولًا.', 'A guideline program. Start with weights you control; if you are injured, ask a specialist first.')) + '</p>' +
    '<button type="button" data-bc-back hidden></button></div><div class="ap-bottom"><button type="button" class="ap-btn" id="apm-add">' + esc(L('أضف البرنامج إلى أسبوعك', 'Add to my week')) + '</button></div>';
  $$('[data-ex]', el).forEach((x) => x.addEventListener('click', () => openExercise(x.dataset.ex)));
  $$('[data-mday]', el).forEach((b) => b.addEventListener('click', () => { R.day = Number(b.dataset.mday); R.swapping = null; planReady(el); }));
  $$('[data-swap]', el).forEach((b) => b.addEventListener('click', () => { const k = Number(b.dataset.swap); R.swapping = R.swapping === k ? null : k; planReady(el); }));
  $$('[data-pick]', el).forEach((b) => b.addEventListener('click', () => { swaps[m.id + ':' + di + ':' + R.swapping] = b.dataset.pick; R.swapping = null; persist(); planReady(el); }));
  const back = $('[data-bc-back]', el); if (back) back.addEventListener('click', () => { R.open = null; R.day = 0; R.swapping = null; draw(); });
  $('#apm-add', el).addEventListener('click', () => {
    if (!plus.train) plus.train = { params: { goal: 'fitness', days: 0, equip: 'gym' }, days: [], seed: 0, created: stamp(), custom: true };
    const wds = m.days.length === 3 ? [0, 2, 4] : [0, 3];
    const busy = wds.filter((w) => { const d = plus.train.days.find((x) => x.wd === w); return d && d.items.length; });
    if (busy.length && !window.confirm(L('بعض الأيام فيها تمارين بالفعل. تستبدلها بهذا البرنامج؟', 'Some of those days already have a workout. Replace them with this program?'))) return;
    wds.forEach((w, i) => {
      const add = dayItems(i).map((it, k) => { const e = exOf(i, k, it); return e ? { id: e.id, sets: Number(it.sets) || 3, reps: String(it.reps || '10') } : null; }).filter(Boolean);
      let day = plus.train.days.find((x) => x.wd === w);
      if (!day) { day = { kind: 'custom', wd: w, items: [] }; plus.train.days.push(day); }
      day.items = add; day.tpl = m.days[i];
    });
    plus.train.days.sort((a, b) => a.wd - b.wd); persist();
    toast(L('أُضيف البرنامج إلى أسبوعك', 'Added to your week'));
    sub.wd = wds[0]; sub.pv = 'week'; sub.spread = true; sub.ready = null; sub.editTrain = false; draw(); $('#ap-body').scrollTop = 0;
  });
}
function planReady(el) {
  const R = sub.ready || (sub.ready = {});
  const tabs = el.parentElement.querySelector('.ap-chips'); if (tabs && !el.contains(tabs)) tabs.remove();
  const ov = el.closest('#adam-plus'); if (ov) ov.classList.add('ap-scr', 'ap-focus');
  if (!R.loaded) {
    el.innerHTML = '<div class="ap-guide"><h2>' + esc(L('برامج جاهزة', 'Ready programs')) + '</h2></div>';
    Promise.all([loadLib(), loadTpl()]).then(() => { R.loaded = true; if (sub.pv === 'ready' && el.isConnected) draw(); });
    return;
  }
  const t = R.open ? tplAll.find((x) => x.id === R.open) || PRG_MULTI.find((m) => m.id === R.open) : null;
  const back = (fn) => { const b = $('[data-bc-back]', el); if (b) b.addEventListener('click', fn); };
  const exClick = () => {
    $$('[data-ex]', el).forEach((x) => x.addEventListener('click', () => openExercise(x.dataset.ex)));
    $$('[data-drill]', el).forEach((x) => x.addEventListener('click', () => { window.adamBoardPreset = x.dataset.drill; open('board'); }));
  };
  if (!t) {
    const cat = R.cat || 'all';
    const groups = (PRG_CATS.find((c) => c[0] === cat) || PRG_CATS[0])[3];
    const list = prgOrder(tplAll.filter((x) => !groups || groups.indexOf(x.group) >= 0)).sort((a, b) => (cat === 'team' ? (b.session ? 1 : 0) - (a.session ? 1 : 0) : 0));
    const n = R.n || 12;
    const seen = {};
    let h = '<div class="ap-guide"><h2>' + esc(L('برامج جاهزة', 'Ready programs')) + '</h2><p>' + esc(L('اختر التصنيف أو الرياضة.', 'Pick a category or a sport.')) + '</p><div class="ap-prgcats">' +
      PRG_CATS.map((c) => tile('data-pc="' + c[0] + '"', (c[0] === 'all' ? 'assets/c/prg-split-' + prgSex() + '.webp' : 'assets/c/prg-c-' + c[0] + '-' + prgSex() + '.webp'), L(c[1], c[2]), cat === c[0])).join('') + '</div><div class="ap-prggrid">' +
      (cat === 'all' || cat === 'strength' ? PRG_MULTI.filter((m) => m.days.every((id) => tplAll.some((x) => x.id === id))).map((m) => tile('data-prg="' + m.id + '"', 'assets/' + m.pic[prgSex()], prgMultiName(m), false, (m.days.length === 2 ? L('يومان', '2 days') : m.days.length + L(' أيام', ' days')) + (m.id === 'multi:full' ? L(' · مبتدئ', ' · beginner') : ''))).join('') : '') +
      list.slice(0, n).map((x) => { const i = seen[x.group] = (seen[x.group] == null ? 0 : seen[x.group] + 1); return tile('data-prg="' + esc(x.id) + '"', prgPic(x, i), prgShort(x), false, L('يوم واحد · ', 'One day · ') + prgItems(x).length + L(' تمارين', ' exercises')); }).join('') + '</div>' +
      (list.length > n ? '<div style="text-align:center"><button type="button" class="ap-link" id="ap-prgmore">' + esc(L('المزيد', 'More')) + '</button></div>' : '') +
      '<button type="button" data-bc-back hidden></button></div>';
    el.innerHTML = h;
    $$('[data-pc]', el).forEach((b) => b.addEventListener('click', () => { R.cat = b.dataset.pc; R.n = 12; planReady(el); }));
    $$('[data-prg]', el).forEach((b) => b.addEventListener('click', () => { R.open = b.dataset.prg; R.pic = $('img', b).getAttribute('src'); R.pick = false; draw(); $('#ap-body').scrollTop = 0; }));
    const more = $('#ap-prgmore', el); if (more) more.addEventListener('click', () => { R.n = n + 24; planReady(el); });
    back(() => { sub.pv = null; sub.ready = null; draw(); });
    return;
  }
  const multi = R.open ? PRG_MULTI.find((m) => m.id === R.open) : null;
  if (multi) { planMulti(el, multi); return; }
  const items = prgItems(t);
  const main = items.filter((x) => x.part === 'main');
  if (!R.pick) {
    const sets = items.reduce((a, x) => a + (Number(x.sets) || 1), 0);
    const nums = []; main.forEach((x) => String(x.reps || '').split(/[-–]/).forEach((v) => { if (/^\d+$/.test(v.trim())) nums.push(Number(v)); }));
    const reps = nums.length ? (Math.min.apply(null, nums) === Math.max.apply(null, nums) ? String(nums[0]) : Math.min.apply(null, nums) + L(' إلى ', ' to ') + Math.max.apply(null, nums)) : '-';
    const rest = String((main.find((x) => x.rest) || {}).rest || (cfg().rest || 60) + L(' ث', ' s')).replace(/s$/, lang() === 'ar' ? ' ث' : ' s');
    const grp = SPORT_GROUPS[t.group] ? nameOf(SPORT_GROUPS[t.group]) : '';
    const stat = (v, label, hi) => '<div><b' + (hi ? ' class="hi"' : '') + '>' + esc(v) + '</b><span>' + esc(label) + '</span></div>';
    const part = (k, label) => { const l = items.filter((x) => x.part === k); return l.length ? '<div class="ap-serv"><b>' + esc(label) + '</b></div><div class="ap-rows">' + l.map(prgRow).join('') + '</div>' : ''; };
    let h = '<div class="ap-guide"><h2>' + esc(nameOf(t)) + '</h2><p>' + esc((grp ? grp + ' · ' : '') + L('يوم واحد · ', 'one day · ') + items.length + L(' تمارين', ' exercises')) + '</p>' +
      '<div class="ap-prghero"><img src="' + esc(R.pic || prgPic(t)) + '" alt=""></div><div class="ap-tstats">' + stat(sets, L('مجموعة', 'sets'), true) + stat(reps, L('العدات', 'reps')) + stat(rest, L('الراحة', 'rest')) + '</div>' +
      (t.note ? '<p class="ap-note">' + esc(pick(t.note)) + '</p>' : '') +
      (t.session ? [['warmup', L('الإحماء', 'Warm-up')], ['skills', L('دريلات المهارة', 'Skill drills')], ['fitness', L('اللياقة', 'Fitness')], ['prevention', L('الوقاية من الإصابات', 'Injury prevention')]].map((s) => '<div class="ap-serv"><b>' + esc(s[1]) + '</b></div><div class="ap-rows">' + (t.sections[s[0]] || []).map(prgRow).join('') + '</div>').join('') : part('main', L('الأساسي', 'Main work')) + part('warm', L('الإحماء', 'Warm-up')) + part('cool', L('الإطالة', 'Stretching'))) +
      '<p class="ap-note">' + esc(L('برنامج إرشادي جاهز. عدّل الأوزان والتكرارات حسب مستواك، وإن كانت لديك إصابة فاسأل متخصصًا قبل البدء.', 'A ready guideline program. Adjust loads and reps to your level; if you have an injury, ask a specialist first.')) + '</p>' +
      '<button type="button" data-bc-back hidden></button></div><div class="ap-bottom"><button type="button" class="ap-btn" id="ap-prgday">' + esc(L('حدّد يومه في أسبوعك', 'Choose its day')) + '</button></div>';
    el.innerHTML = h;
    exClick();
    $('#ap-prgday', el).addEventListener('click', () => { R.pick = true; R.wd = dayIdx(new Date()); R.part = 'main'; draw(); $('#ap-body').scrollTop = 0; });
    back(() => { R.open = null; draw(); });
    return;
  }
  const wdName = (w) => L(WEEKDAYS[w][0], WEEKDAYS[w][1]);
  const days = [0, 1, 2, 3, 4, 5, 6].map((n) => { const d = new Date(); d.setDate(d.getDate() - weekOffset(d) + n); return d; });
  const fmt = (d) => d.toLocaleDateString(lang() === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'long' });
  const counts = { warm: items.filter((x) => x.part === 'warm').length, main: main.length, cool: items.filter((x) => x.part === 'cool').length };
  const PARTS = [['warm', 'إحماء', 'Warm-up', 'assets/c/lib-g-athletics.webp'], ['main', 'أساسي', 'Main', R.pic || prgPic(t)], ['cool', 'إطالة', 'Stretch', 'assets/c/hb-stretch.webp']].filter((p) => counts[p[0]]);
  if (!counts[R.part]) R.part = PARTS.length ? PARTS[0][0] : 'main';
  let h = '<div class="ap-guide"><h2>' + esc(L('حدّد يومه', 'Choose its day')) + '</h2><p>' + esc(L('اختر اليوم، ثم راجع أجزاءه.', 'Pick the day, then check its parts.')) + '</p><div class="ap-prgdays">' +
    days.map((d) => { const w = dayIdx(d); return '<button type="button" class="' + (R.wd === w ? 'on' : '') + '" data-pday="' + w + '"><b>' + esc(wdName(w)) + '</b><small>' + esc(fmt(d)) + '</small></button>'; }).join('') + '</div>' +
    '<div class="ap-rows"><div class="ap-frow"><span class="ap-th"><img src="' + esc(R.pic || prgPic(t)) + '" alt=""></span><b>' + esc(nameOf(t)) + '<small>' + esc(L('يوم ', '') + wdName(R.wd) + ' · ' + items.length + L(' تمارين', ' exercises')) + '</small></b></div></div>' +
    '<div class="ap-serv"><b>' + esc(L('أجزاء اليوم', "The day's parts")) + '</b></div><div class="ap-prgparts">' + PARTS.map((p) => tile('data-part="' + p[0] + '"', p[3], L(p[1], p[2]) + ' · ' + counts[p[0]], R.part === p[0])).join('') + '</div>' +
    '<div class="ap-rows">' + items.filter((x) => x.part === R.part).map(prgRow).join('') + '</div>' +
    '<button type="button" data-bc-back hidden></button></div><div class="ap-bottom"><button type="button" class="ap-btn" id="ap-prgspread">' + esc(L('وزّع على الأسبوع', 'Add to my week')) + '</button></div>';
  el.innerHTML = h;
  exClick();
  $$('[data-pday]', el).forEach((b) => b.addEventListener('click', () => { R.wd = Number(b.dataset.pday); planReady(el); }));
  $$('[data-part]', el).forEach((b) => b.addEventListener('click', () => { R.part = b.dataset.part; planReady(el); }));
  $('#ap-prgspread', el).addEventListener('click', () => {
    if (!plus.train) plus.train = { params: { goal: 'fitness', days: 0, equip: 'gym' }, days: [], seed: 0, created: stamp(), custom: true };
    let day = plus.train.days.find((x) => x.wd === R.wd);
    if (day && day.items.length && !window.confirm(L('يوم ' + wdName(R.wd) + ' فيه تمرين. تضيف البرنامج بعده؟', wdName(R.wd) + ' already has a workout. Add this program after it?'))) return;
    const add = items.map((x) => { const e = prgEx(x); return e ? { id: e.id, sets: Number(x.sets) || 3, reps: String(x.reps || '10') } : null; }).filter(Boolean);
    if (!day) { day = { kind: 'custom', wd: R.wd, items: [] }; plus.train.days.push(day); plus.train.days.sort((a, b) => a.wd - b.wd); }
    day.items = day.items.concat(add); day.tpl = t.id; persist();
    toast(L('أُضيف البرنامج إلى أسبوعك', 'Added to your week'));
    sub.wd = R.wd; sub.pv = 'week'; sub.spread = true; sub.ready = null; sub.editTrain = false; draw(); $('#ap-body').scrollTop = 0;
  });
  back(() => { R.pick = false; draw(); });
}
function planTrain(el) {
  const pre = sub.trainPre; if (pre) { plus.trainDraft = Object.assign({ goal: 'muscle', days: 3, equip: 'gym' }, pre); sub.trainPre = null; }
  if (sub.manual) { planManual(el); return; }
  if (sub.pv === 'ready') { planReady(el); return; }
  const d = plus.trainDraft || (plus.train && plus.train.params) || { goal: 'muscle', days: 3, equip: 'gym' };
  let h = '';
  if (plus.train && plus.train.days.length && !sub.editTrain) { planSchedule(el); return; }
  h += '<div class="ap-sec"><b>' + esc(L('أنشئ جدول تمرينك في 3 خطوات', 'Build your training in 3 steps')) + '</b></div><div class="ap-card ap-form">';
  h += '<div class="ap-q"><b>' + esc(L('1. هدفك', '1. Your goal')) + '</b>' + chips([['muscle', L('زيادة عضل', 'Build muscle')], ['fat', L('حرق دهون', 'Fat loss')], ['strength', L('قوة', 'Strength')], ['fitness', L('لياقة عامة', 'General fitness')]], d.goal, 'tg') + '</div>';
  h += '<div class="ap-q"><b>' + esc(L('2. عدد أيام التمرين', '2. Days per week')) + '</b>' + chips([2, 3, 4, 5, 6].map((n) => [n, String(n)]), d.days, 'td') + '</div>';
  h += '<div class="ap-q"><b>' + esc(L('3. المعدات', '3. Equipment')) + '</b>' + chips([['gym', L('جيم', 'Gym')], ['home', L('المنزل (دمبل وأحزمة مطاطية)', 'Home (dumbbells, bands)')], ['bodyweight', L('وزن الجسم', 'Bodyweight')]], d.equip, 'te') + '</div>';
  h += '<button type="button" class="ap-btn" id="ap-gen">' + esc(L('جهّز لي الجدول', 'Create my schedule')) + '</button></div>';
  h += '<div style="text-align:center"><button type="button" class="ap-link" id="ap-ready">' + esc(L('أو اختر من البرامج الجاهزة', 'Or pick a ready program')) + '</button></div>';
  h += '<div class="ap-sec"><b>' + esc(L('أو أنشئ تمرينك بنفسك', 'Or build your own workout')) + '</b></div><div class="ap-card"><div class="ap-note" style="margin:0 0 10px">' + esc(L('اختر الأيام وأضف التمارين التي تحبها من المكتبة، وحدّد المجموعات والتكرارات.', 'Pick your days, add exercises from the library, and set sets and reps.')) + '</div><button type="button" class="ap-btn ghost" id="ap-own">' + esc(L('ابنِ جدولي بنفسي', 'Build my own schedule')) + '</button></div>';
  el.innerHTML = h;
  const set = (attr, key, num) => $$('[data-' + attr + ']', el).forEach((b) => b.addEventListener('click', () => { const dd = Object.assign({}, plus.trainDraft || d); dd[key] = num ? Number(b.dataset[attr]) : b.dataset[attr]; plus.trainDraft = dd; planTrain(el); }));
  set('tg', 'goal'); set('td', 'days', true); set('te', 'equip');
  $('#ap-ready', el).addEventListener('click', () => { sub.pv = 'ready'; sub.ready = {}; sub.editTrain = false; draw(); });
  $('#ap-own', el).addEventListener('click', () => { if (!plus.train) plus.train = { params: { goal: 'fitness', days: 0, equip: 'gym' }, days: [], seed: 0, created: stamp(), custom: true }; sub.editTrain = false; sub.manual = { wd: dayIdx(new Date()) }; draw(); });
  $('#ap-gen', el).addEventListener('click', () => {
    const p = Object.assign({ goal: 'muscle', days: 3, equip: 'gym' }, plus.trainDraft || d);
    const days = genTrain(p, (plus.train && plus.train.seed || 0) + 1);
    plus.train = { params: p, days: days, seed: (plus.train && plus.train.seed || 0) + 1, created: stamp() }; plus.trainDraft = null; sub.editTrain = false; persist(); toast(L('الجدول جاهز', 'Schedule ready')); draw();
  });
}

/* ---------- بناء التمرين بنفسك ---------- */
function planManual(el) {
  if (!plus.train) plus.train = { params: { goal: 'fitness', days: 0, equip: 'gym' }, days: [], seed: 0, created: stamp(), custom: true };
  const wd = sub.manual.wd;
  const dayOf = (w) => plus.train.days.find((x) => x.wd === w);
  const cur = dayOf(wd);
  const tabs = el.parentElement.querySelector('.ap-chips'); if (tabs && tabs.querySelector('[data-ptab]')) tabs.remove();
  const ov = el.closest('#adam-plus'); if (ov) ov.classList.add('ap-scr', 'ap-focus');
  let h = '<div class="ap-guide"><h2>' + esc(L('تمرين اليوم', 'Today\'s workout')) + '</h2><p>' + esc(L(WEEKDAYS[wd][0], WEEKDAYS[wd][1]) + L(' · عدّل المجموعات والعدات.', ' · edit sets and reps.')) + '</p>';
  h += '<div class="ap-daychips">' + chips(WEEKDAYS.map((w, i) => [i, (dayOf(i) && dayOf(i).items.length ? '• ' : '') + L(w[0], w[1])]), wd, 'mwd') + '</div>';
  h += '<div class="ap-rows" id="ap-mday">';
  const items = cur ? cur.items : [];
  if (!items.length) h += '<div class="ap-note" style="margin:0">' + esc(L('هذا اليوم فارغ بعد. أضف أول تمرين من الأسفل.', 'This day is empty. Add your first exercise below.')) + '</div>';
  const gsz = items.map(() => 1); { let st = 0; items.forEach((it, i) => { if (i > 0 && it.ss && !it.blk && !items[i - 1].blk) { gsz[st]++; } else st = i; }); }
  let gstart = -1;
  items.forEach((it, i) => {
    const ex = it.blk ? null : EX_BY_ID[it.id]; if (!it.blk && !ex) return;
    const linked = !!(it.ss && i > 0 && !it.blk && !items[i - 1].blk);
    if (!linked) gstart = i;
    const nm = it.blk ? (it.blk === 'warm' ? L('إحماء 5 دقائق', 'Warm-up (5 min)') : L('إطالة ختام', 'Cool-down stretch')) : nameOf(ex.name);
    if (!linked && gsz[i] > 1) h += '<div class="ap-ssh">' + esc(gsz[i] === 2 ? L('سوبر سيت', 'Superset') : L('جاينت سيت', 'Giant set')) + ' · ' + esc(L('الجولات من أول تمرين', 'rounds follow the first exercise')) + '</div>';
    const inG = linked || gsz[i] > 1;
    const open = sub.manual.open === i;
    h += '<button type="button" class="ap-frow' + (inG ? ' ap-ssl' : '') + '" data-mopen="' + i + '" aria-expanded="' + open + '">' + (ex ? planThumb(it.id) : '<span class="ap-th"><img src="assets/c/hb-stretch.webp" alt=""></span>') +
      '<b>' + esc(nm) + (it.blk ? '' : '<small>' + esc((linked || gsz[i] > 1 ? L('سوبر سيت · ', 'Superset · ') : '') + it.sets + L(' مجموعات × ', ' sets × ') + '\u2066' + it.reps + '\u2069' + L(' عدّة · راحة ', ' reps · rest ') + (cfg().rest || 60) + L(' ث', ' s')) + '</small>') + '</b><em>' + esc(open ? L('إغلاق', 'Close') : L('تعديل', 'Edit')) + '</em></button>';
    if (open) h += '<div class="ap-exrow ap-mrow ap-medit"><span class="ap-mord"><button type="button" data-mup="' + i + '" aria-label="up"' + (i === 0 ? ' disabled' : '') + '>&#8593;</button><button type="button" data-mdn="' + i + '" aria-label="down"' + (i === items.length - 1 ? ' disabled' : '') + '>&#8595;</button></span>' +
      '<span class="ap-exn" style="flex:1;min-width:0">' + (!it.blk && i > 0 && !items[i - 1].blk ? '<button type="button" class="ap-lnk' + (linked ? ' on' : '') + '" data-mss="' + i + '">' + esc(linked ? L('مربوط بالسابق · فكّ', 'Linked · unlink') : L('اربطه بالسابق (سوبر سيت)', 'Link to previous (superset)')) + '</button>' : '') + '</span>' +
      (it.blk ? '' : (linked ? '' : '<input type="number" min="1" max="10" value="' + it.sets + '" data-ms="' + i + '" style="width:54px;margin:0;padding:8px" aria-label="sets"><span class="mu">×</span>') + '<input type="text" value="' + esc(it.reps) + '" data-mr="' + i + '" style="width:70px;margin:0;padding:8px" aria-label="reps">') +
      '<button type="button" class="ap-btn small danger" data-mdel="' + i + '" aria-label="delete">×</button></div>';
  });
  h += '</div>';
  if (sub.manual.add) {
    h += '<div class="ap-sec"><b>' + esc(L('أضف تمرينًا', 'Add an exercise')) + '</b></div>';
    h += '<label class="ap-q"><b>' + esc(L('مكان الإضافة', 'Insert position')) + '</b><select id="ap-mpos" class="ap-select"><option value="end">' + esc(L('في آخر اليوم', 'At the end')) + '</option><option value="start"' + (sub.mpos === 'start' ? ' selected' : '') + '>' + esc(L('في أول اليوم', 'At the start')) + '</option>' + items.map((it, i) => { const nm = it.blk ? (it.blk === 'warm' ? L('الإحماء', 'the warm-up') : L('الإطالة', 'the cool-down')) : (EX_BY_ID[it.id] ? nameOf(EX_BY_ID[it.id].name) : ''); return nm ? '<option value="b' + i + '"' + (sub.mpos === 'b' + i ? ' selected' : '') + '>' + esc(L('قبل: ', 'Before: ') + nm) + '</option>' : ''; }).join('') + '</select></label>';
    h += '<div class="ap-chips"><button type="button" id="ap-mwarm">+ ' + esc(L('إحماء', 'Warm-up')) + '</button><button type="button" id="ap-mcool">+ ' + esc(L('إطالة ختام', 'Cool-down')) + '</button></div>';
    h += '<input type="text" id="ap-msearch" placeholder="' + esc(L('ابحث عن تمرين...', 'Search exercises...')) + '"><div id="ap-mres"></div>';
  }
  h += '<div style="text-align:center">' + (items.length ? '<button type="button" class="ap-link danger" id="ap-mclear">' + esc(L('احذف هذا اليوم', 'Clear this day')) + '</button>' : '') + '</div>';
  h += '<button type="button" id="ap-mdone" data-bc-back hidden></button></div><div class="ap-bottom two"><button type="button" class="ap-btn" id="ap-mrun">' + esc(L('ابدأ التمرين', 'Start workout')) + '</button><button type="button" class="ap-btn ghost" id="ap-maddopen">' + esc(sub.manual.add ? L('تم', 'Done adding') : L('+ أضف', '+ Add')) + '</button></div>';
  el.innerHTML = h;
  const save = () => { plus.train.days = plus.train.days.filter((x) => x.items.length); persist(); };
  $('#ap-mdone', el).addEventListener('click', () => { sub.manual = null; save(); draw(); });
  $$('[data-mwd]', el).forEach((b) => b.addEventListener('click', () => { sub.manual.wd = Number(b.dataset.mwd); sub.manual.open = null; planManual(el); }));
  $$('[data-mopen]', el).forEach((b) => b.addEventListener('click', () => { const k = Number(b.dataset.mopen); sub.manual.open = sub.manual.open === k ? null : k; planManual(el); }));
  $('#ap-maddopen', el).addEventListener('click', () => { sub.manual.add = !sub.manual.add; planManual(el); if (sub.manual.add) { const q0 = $('#ap-msearch', el); if (q0) q0.scrollIntoView({ block: 'center' }); } });
  $$('[data-ms]', el).forEach((i) => i.addEventListener('change', () => { cur.items[Number(i.dataset.ms)].sets = Math.max(1, Math.min(10, Number(i.value) || 3)); persist(); }));
  $$('[data-mr]', el).forEach((i) => i.addEventListener('change', () => { cur.items[Number(i.dataset.mr)].reps = i.value || '10'; persist(); }));
  $$('[data-mdel]', el).forEach((b) => b.addEventListener('click', () => { const di = Number(b.dataset.mdel); sub.manual.open = null; cur.items.splice(di, 1); if (cur.items[di]) cur.items[di].ss = false; if (cur.items[0]) cur.items[0].ss = false; save(); planManual(el); }));
  $$('[data-mss]', el).forEach((b) => b.addEventListener('click', () => { const i = Number(b.dataset.mss); const it = cur.items[i]; if (!it || it.blk || !cur.items[i - 1] || cur.items[i - 1].blk) return; it.ss = !it.ss; persist(); planManual(el); }));
  const clr = $('#ap-mclear', el); if (clr) clr.addEventListener('click', () => { if (cur && cur.items.length) { if (!window.confirm(L('هل تحذف كل تمارين هذا اليوم؟', 'Delete every exercise on this day?'))) return; cur.items = []; save(); } sub.manual.open = null; planManual(el); });
  const posSel = $('#ap-mpos', el); if (posSel) posSel.addEventListener('change', () => { sub.mpos = posSel.value; });
  const insertAt = (item) => {
    let dd = dayOf(wd); if (!dd) { dd = { kind: 'custom', wd: wd, items: [] }; plus.train.days.push(dd); plus.train.days.sort((a, b2) => a.wd - b2.wd); }
    const pv = (posSel && posSel.value) || 'end'; let at = dd.items.length;
    if (pv === 'start') at = 0; else if (pv.charAt(0) === 'b') at = Math.min(dd.items.length, Number(pv.slice(1)));
    dd.items.splice(at, 0, item); if (dd.items[at + 1]) dd.items[at + 1].ss = false; if (dd.items[0]) dd.items[0].ss = false; sub.mpos = 'end'; persist(); planManual(el);
  };
  $$('[data-mup]', el).forEach((b) => b.addEventListener('click', () => { const i = Number(b.dataset.mup); if (i > 0) { const t = cur.items[i]; cur.items[i] = cur.items[i - 1]; cur.items[i - 1] = t; sub.manual.open = i - 1; [i - 1, i, i + 1].forEach((k) => { if (cur.items[k]) cur.items[k].ss = false; }); persist(); planManual(el); } }));
  $$('[data-mdn]', el).forEach((b) => b.addEventListener('click', () => { const i = Number(b.dataset.mdn); if (i < cur.items.length - 1) { const t = cur.items[i]; cur.items[i] = cur.items[i + 1]; cur.items[i + 1] = t; sub.manual.open = i + 1; [i, i + 1, i + 2].forEach((k) => { if (cur.items[k]) cur.items[k].ss = false; }); persist(); planManual(el); } }));
  $$('#ap-mwarm', el).forEach((b) => b.addEventListener('click', () => insertAt({ blk: 'warm' })));
  $$('#ap-mcool', el).forEach((b) => b.addEventListener('click', () => insertAt({ blk: 'cool' })));
  $('#ap-mrun', el).addEventListener('click', async () => { if (!cur || !cur.items.length) { toast(L('هذا اليوم فارغ', 'This day is empty')); return; } await loadLib(); startDay(cur.items, L(WEEKDAYS[wd][0], WEEKDAYS[wd][1]), { warm: cfg().warm }); });
  const res = $('#ap-mres', el), q = $('#ap-msearch', el);
  if (!q) return;
  const paint = () => {
    const k = q.value.trim().toLowerCase();
    let list = exAll.filter((e) => e.category === 'strength' || !e.category);
    if (k) list = exAll.filter((e) => arHit(String(e.name && e.name.ar || '') + ' ' + String(e.name && e.name.en || ''), k));
    list = list.slice(0, 30);
    res.innerHTML = list.map((e) => '<button type="button" class="ap-ex" data-madd="' + esc(e.id) + '"><span>' + esc(nameOf(e.name)) + '</span><em>+ ' + esc(L('أضف', 'Add')) + '</em></button>').join('') || '<div class="ap-note">' + esc(L('لا توجد نتيجة', 'No results')) + '</div>';
    $$('[data-madd]', res).forEach((b) => b.addEventListener('click', () => {
      const dd = dayOf(wd);
      if (dd && dd.items.some((x) => x.id === b.dataset.madd)) { toast(L('هذا التمرين موجود في اليوم', 'Already in this day')); return; }
      insertAt({ id: b.dataset.madd, sets: 3, reps: '10' });
    }));
  };
  q.addEventListener('input', paint); paint();
}

/* ---------- تغذية ---------- */
const ACT = [[1.2, 'قليل الحركة', 'Sedentary'], [1.375, 'نشاط خفيف', 'Light'], [1.55, 'نشاط متوسط', 'Moderate'], [1.725, 'نشاط عالي', 'High']];
const NGOAL = { lose: 'lose_weight', maintain: 'fitness', gain: 'muscle_gain' };
function foodNutr(id, g) { const f = FOOD_BY_ID[id]; if (!f) return { kcal: 0, p: 0, c: 0, f: 0 }; const k = g / 100; return { kcal: f.c * k, p: f.p * k, c: f.cb * k, f: f.f * k }; }
function dayTotals(day, factor) {
  const t = { kcal: 0, p: 0, c: 0, f: 0 };
  Object.keys(day).forEach((m) => (day[m] || []).forEach((it) => { const n = foodNutr(it.id, it.g * factor); t.kcal += n.kcal; t.p += n.p; t.c += n.c; t.f += n.f; }));
  return t;
}
function progKcal(p) { return p.targets && p.targets.kcal ? p.targets.kcal : Math.round(p.days.reduce((a, d) => a + dayTotals(d, 1).kcal, 0) / p.days.length); }
function calcTarget(n) {
  const bmr = 10 * n.weight + 6.25 * n.height - 5 * n.age + (n.sex === 'f' ? -161 : 5);
  const tdee = bmr * (n.act || 1.375);
  return Math.round(tdee * (n.goal === 'lose' ? 0.82 : n.goal === 'gain' ? 1.12 : 1) / 10) * 10;
}
function choose(n) {
  const goal = NGOAL[n.goal || 'maintain'];
  let c = programsAll.filter((p) => p.goal === goal);
  if (n.pref) { const pf = programsAll.filter((p) => String(p.id).indexOf(n.pref) !== -1); if (pf.length) c = pf; }
  if (!c.length) c = programsAll;
  const tk = n.target;
  c.sort((a, b) => Math.abs(progKcal(a) - tk) - Math.abs(progKcal(b) - tk));
  return c[0];
}
function planNutri(el) {
  const n = plus.nutri;
  const preId = sub.progPre; if (preId && programsAll.some((p) => p.id === preId)) { const pr = programsAll.find((p) => p.id === preId); plus.nutri = Object.assign({}, n || {}, { prog: pr.id, factor: 1, target: progKcal(pr), params: (n && n.params) || null }); sub.progPre = null; persist(); return planNutri(el); }
  if (n && n.prog && !sub.editNutri) return showNutri(el);
  const pf = plus.profile; const d = sub.nd || (n && n.params) || (pf ? { sex: pf.sex, age: pf.age, weight: pf.weight, height: pf.height, act: pf.act, goal: pf.goal, pref: '' } : { sex: 'm', age: 28, weight: 80, height: 175, act: 1.375, goal: 'lose', pref: '' });
  let h = '<div class="ap-art" data-art="scale"></div><div class="ap-sec"><b>' + esc(L('خطة أكل تناسبك', 'A meal plan for you')) + '</b></div><div class="ap-card ap-form">';
  h += '<div class="ap-q"><b>' + esc(L('الجنس', 'Sex')) + '</b>' + chips([['m', L('ذكر', 'Male')], ['f', L('أنثى', 'Female')]], d.sex, 'ns') + '</div>';
  h += '<div class="ap-three"><label>' + esc(L('السن', 'Age')) + '<input id="n-age" type="number" min="14" max="80" value="' + d.age + '"></label><label>' + esc(L('الوزن (كجم)', 'Weight (kg)')) + '<input id="n-w" type="number" min="35" max="250" value="' + d.weight + '"></label><label>' + esc(L('الطول (سم)', 'Height (cm)')) + '<input id="n-h" type="number" min="120" max="230" value="' + d.height + '"></label></div>';
  h += '<div class="ap-q"><b>' + esc(L('مستوى النشاط', 'Activity level')) + '</b>' + chips(ACT.map((a) => [a[0], L(a[1], a[2])]), d.act, 'na') + '</div>';
  h += '<div class="ap-q"><b>' + esc(L('هدفك', 'Goal')) + '</b>' + chips([['lose', L('تنزيل وزن', 'Lose weight')], ['maintain', L('تثبيت', 'Maintain')], ['gain', L('زيادة عضل', 'Gain muscle')]], d.goal, 'ng') + '</div>';
  h += '<div class="ap-q"><b>' + esc(L('تفضيل (اختياري)', 'Preference (optional)')) + '</b>' + chips([['', L('بدون', 'None')], ['vegetarian', L('نباتي', 'Vegetarian')], ['fasting', L('صيام متقطع', 'Fasting')], ['ramadan', L('رمضان', 'Ramadan')], ['budget', L('اقتصادي', 'Budget')]], d.pref || '', 'np') + '</div>';
  h += '<button type="button" class="ap-btn" id="ap-ngen">' + esc(L('جهّز خطتي', 'Create my plan')) + '</button><p class="ap-note">' + esc(L('الأرقام تقديرية للّياقة العامة، وليست بديلًا عن أخصائي تغذية، خصوصًا إن كانت لديك حالة صحية.', 'Numbers are estimates for general fitness and not a substitute for a dietitian, especially with a health condition.')) + '</p></div>';
  el.innerHTML = h;
  const re = () => planNutri(el);
  const set = (attr, key, num) => $$('[data-' + attr + ']', el).forEach((b) => b.addEventListener('click', () => { sub.nd = Object.assign({}, d, readNums(el, d)); sub.nd[key] = num ? Number(b.dataset[attr]) : b.dataset[attr]; re(); }));
  set('ns', 'sex'); set('na', 'act', true); set('ng', 'goal'); set('np', 'pref');
  $('#ap-ngen', el).addEventListener('click', () => {
    const p = Object.assign({}, d, readNums(el, d));
    if (!(p.age >= 14 && p.weight >= 35 && p.height >= 120)) { toast(L('راجع السن والوزن والطول', 'Check age, weight and height')); return; }
    p.target = calcTarget(p);
    const pr = choose(p);
    plus.nutri = { params: p, prog: pr.id, factor: Math.min(1.4, Math.max(0.7, p.target / progKcal(pr))), target: p.target };
    sub.nd = null; sub.editNutri = false; persist(); draw();
  });
}
function readNums(el, d) { const g = (id, k) => { const e = $(id, el); return e ? Number(e.value) || d[k] : d[k]; }; return { age: g('#n-age', 'age'), weight: g('#n-w', 'weight'), height: g('#n-h', 'height') }; }
const MEAL_NAME = { breakfast: ['فطور', 'Breakfast'], lunch: ['غداء', 'Lunch'], dinner: ['عشاء', 'Dinner'], snack: ['وجبة خفيفة', 'Snack'] };
const r5 = (g) => Math.max(5, Math.round(g / 5) * 5);
function showNutri(el) {
  const n = plus.nutri; const pr = programsAll.find((p) => p.id === n.prog);
  if (!pr) { plus.nutri = null; return planNutri(el); }
  const di = Math.min(sub.nday || 0, pr.days.length - 1); const day = pr.days[di]; const f = n.factor || 1;
  const t = dayTotals(day, f);
  let h = '<div class="ap-row"><b>' + esc(nameOf(pr)) + '</b><button type="button" class="ap-btn small ghost" id="ap-renutri">' + esc(L('غيّر', 'Change')) + '</button></div>';
  if (pr.desc) h += '<p class="ap-p mu">' + esc(pick(pr.desc)) + '</p>';
  h += '<div class="ap-card"><div class="ap-macros"><div><b>' + Math.round(t.kcal) + '</b><small>' + esc(L('سعرة', 'kcal')) + '</small></div><div><b>' + Math.round(t.p) + '</b><small>' + esc(L('بروتين', 'Protein')) + '</small></div><div><b>' + Math.round(t.c) + '</b><small>' + esc(L('كارب', 'Carbs')) + '</small></div><div><b>' + Math.round(t.f) + '</b><small>' + esc(L('دهون', 'Fat')) + '</small></div></div>' + (n.target ? '<small class="mu">' + esc(L('هدفك التقريبي: ', 'Your estimated target: ') + n.target + L(' سعرة', ' kcal')) + '</small>' : '') + '</div>';
  h += chips(pr.days.map((_, i) => [i, L('يوم ', 'Day ') + (i + 1)]), di, 'nd');
  const mc = n.meals || 0;
  h += '<div class="ap-q"><b>' + esc(L('عدد الوجبات في اليوم', 'Meals per day')) + '</b>' + chips([[0, L('كما في الخطة', 'As planned')], [3, '3'], [2, '2'], [1, '1']], mc, 'nm') + (mc === 2 ? '<div class="ap-note">' + esc(L('وجبتان في اليوم تناسبان نظام الصيام المتقطع (نافذة أكل نحو 8 ساعات). وتكون السعرات كما هي.', 'Two meals a day suit intermittent fasting (an eating window of about 8 hours). Total calories stay the same.')) + ' <button type="button" class="ap-btn small ghost" id="ap-tofast">' + esc(L('مؤقّت الصيام', 'Fasting timer')) + '</button></div>' : '') + (mc === 1 ? '<div class="ap-warn">' + esc(L('وجبة واحدة في اليوم صعبة على كثيرين وقد تقلل البروتين والطاقة. استشر أخصائي تغذية إن كانت لديك حالة صحية أو كنت تتمرن بكثافة.', 'One meal a day is hard for many people and can lower protein and energy. Consult a dietitian if you have a health condition or train hard.')) + '</div>' : '') + '</div>';
  mealGroups(day, mc).forEach((g) => {
    const items = g.items || []; if (!items.length) return;
    const mt = dayTotals({ x: items }, f);
    h += '<div class="ap-card"><div class="ap-row"><b>' + esc(g.name) + '</b><span class="mu">' + Math.round(mt.kcal) + ' ' + esc(L('سعرة', 'kcal')) + '</span></div>' + items.map((it) => { const fd = FOOD_BY_ID[it.id]; return '<div class="ap-food"><span>' + esc(fd ? nameOf(fd) : it.id) + '</span><em>' + r5(it.g * f) + ' ' + esc(L('جم', 'g')) + '</em></div>'; }).join('') + '</div>';
  });
  h += '<div class="ap-actions"><button type="button" class="ap-btn" id="ap-grocery">' + esc(L('قائمة المشتريات', 'Grocery list')) + '</button></div>';
  h += '<div class="ap-note">' + esc(L('خطة إرشادية للّياقة العامة. إن كانت لديك حالة صحية أو حساسية، فاستشر أخصائي تغذية.', 'A guideline plan for general fitness. If you have a health condition or allergy, consult a dietitian.')) + '</div>';
  el.innerHTML = h;
  $('#ap-renutri', el).addEventListener('click', () => { sub.editNutri = true; draw(); });
  $$('[data-nd]', el).forEach((b) => b.addEventListener('click', () => { sub.nday = Number(b.dataset.nd); showNutri(el); }));
  $$('[data-nm]', el).forEach((b) => b.addEventListener('click', () => { plus.nutri.meals = Number(b.dataset.nm); persist(); showNutri(el); }));
  const tf = $('#ap-tofast', el); if (tf) tf.addEventListener('click', () => { go('food'); sub.ftab = 'fast'; draw(); });
  $('#ap-grocery', el).addEventListener('click', () => showGrocery(el, pr, f));
}
function groceryList(pr, f) {
  const sum = {};
  for (let i = 0; i < 7; i++) { const day = pr.days[i % pr.days.length]; Object.keys(day).forEach((m) => (day[m] || []).forEach((it) => { sum[it.id] = (sum[it.id] || 0) + it.g * f; })); }
  const CATS = ['protein', 'dairy', 'carb', 'veg', 'fruit', 'fat', 'dish', 'drink', 'supplement'];
  const rows = Object.keys(sum).map((id) => ({ id: id, g: sum[id], cat: (FOOD_BY_ID[id] && FOOD_BY_ID[id].cat) || 'dish' }));
  rows.sort((a, b) => CATS.indexOf(a.cat) - CATS.indexOf(b.cat) || b.g - a.g);
  return rows;
}
/* قائمة المشتريات الموحّدة (adam-shopping.js): أقسام السوبر ماركت ووزن قبل الطبخ */
function openPlusShop(pr, f) {
  const days = [];
  for (let i = 0; i < 7; i++) {
    const day = pr.days[i % pr.days.length] || {};
    const rows = [];
    Object.keys(day).forEach((m) => (day[m] || []).forEach((it) => rows.push({ id: it.id, name: FOOD_BY_ID[it.id] ? nameOf(FOOD_BY_ID[it.id]) : it.id, grams: (Number(it.g) || 0) * f })));
    days.push({ label: L('اليوم ', 'Day ') + (i + 1), rows: rows });
  }
  window.ADAM_SHOP.open({
    lang: lang(),
    sub: L('من خطة أكلك · ', 'From your meal plan · ') + nameOf(pr),
    days: days,
    today: -1,
    lookup: (id) => { const fd = FOOD_BY_ID[id]; return fd ? { ar: fd.ar, en: fd.en, cat: fd.cat, serv: FOOD_SERVINGS[id] || null } : null; },
    storeKey: 'adam-shop:plus:' + pr.id
  });
}
function showGrocery(el, pr, f) {
  if (window.ADAM_SHOP) { openPlusShop(pr, f); return; }
  const rows = groceryList(pr, f); plus.grocery = plus.grocery || {};
  const fmt = (g) => (g >= 1000 ? (Math.round(g / 100) / 10) + ' ' + L('كجم', 'kg') : r5(g) + ' ' + L('جم', 'g'));
  let h = '<button type="button" class="ap-back" id="ap-gback">' + esc(L('رجوع', 'Back')) + '</button><div class="ap-sec"><b>' + esc(L('مشتريات الأسبوع', 'This week\'s groceries')) + '</b></div><div class="ap-card">';
  rows.forEach((r) => { const fd = FOOD_BY_ID[r.id]; h += '<label class="ap-task"><input type="checkbox" data-g="' + esc(r.id) + '"' + (plus.grocery[r.id] ? ' checked' : '') + '><span>' + esc(fd ? nameOf(fd) : r.id) + ' — ' + esc(fmt(r.g)) + '</span></label>'; });
  h += '</div><div class="ap-actions"><button type="button" class="ap-btn ghost" id="ap-gshare">' + esc(L('شارك القائمة', 'Share list')) + '</button></div>';
  el.innerHTML = h;
  $('#ap-gback', el).addEventListener('click', () => showNutri(el));
  $$('[data-g]', el).forEach((c) => c.addEventListener('change', () => { if (c.checked) plus.grocery[c.dataset.g] = 1; else delete plus.grocery[c.dataset.g]; persist(); }));
  $('#ap-gshare', el).addEventListener('click', async () => {
    const text = rows.map((r) => '- ' + (FOOD_BY_ID[r.id] ? nameOf(FOOD_BY_ID[r.id]) : r.id) + ': ' + fmt(r.g)).join('\n');
    try { if (navigator.share) await navigator.share({ title: L('مشتريات الأسبوع', 'Weekly groceries'), text: text }); else { await navigator.clipboard.writeText(text); toast(L('نُسخت القائمة', 'Copied')); } } catch (e) { /* ألغى */ }
  });
}

/* ================================================================ أكلي */
const normAr = (s) => String(s || '').toLowerCase().replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[^ء-يa-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
/* مرادفات: اللي يكتب كلمة منهم يلاقي الباقي (دجاج = فراخ ...) */
const FOOD_SYN = [
  ['دجاج', 'فراخ', 'فرخه', 'chicken'], ['لحم', 'لحمه', 'بقري', 'كندوز', 'beef', 'meat'], ['ضاني', 'خروف', 'lamb'],
  ['رز', 'ارز', 'rice'], ['عيش', 'خبز', 'رغيف', 'bread'], ['بيض', 'بيضه', 'egg'], ['سمك', 'fish'], ['جمبري', 'جمبري', 'روبيان', 'shrimp'],
  ['لبن', 'حليب', 'milk'], ['زبادي', 'روب', 'yogurt'], ['جبنه', 'جبن', 'cheese'], ['بطاطس', 'بطاطا', 'potato'], ['مكرونه', 'باستا', 'معكرونه', 'pasta'],
  ['شوفان', 'oats'], ['فول', 'fava'], ['عدس', 'lentil'], ['تونه', 'tuna'], ['زيت', 'oil'], ['سمن', 'زبده', 'butter'], ['عسل', 'honey'], ['سكر', 'sugar'],
  ['موز', 'banana'], ['تفاح', 'apple'], ['برتقال', 'orange'], ['طماطم', 'قوطه', 'tomato'], ['خيار', 'cucumber'], ['كبده', 'liver'], ['فول سوداني', 'سوداني', 'peanut']
].map((g) => g.map(normAr));
function matchFoods(q, limit) {
  const nq = normAr(q); if (!nq) return [];
  const words = nq.split(' ').filter((w) => w.length >= 2 && !/^\d+$/.test(w));
  const extra = [];
  words.forEach((w) => FOOD_SYN.forEach((g) => { if (g.some((x) => x === w || (w.length >= 3 && x.indexOf(w) === 0))) g.forEach((x) => { if (x !== w && extra.indexOf(x) === -1) extra.push(x); }); }));
  const res = [];
  foodsAll.forEach((f) => {
    const names = [normAr(f.ar), normAr(f.en)];
    let sc = 0;
    names.forEach((nm) => {
      const parts = nm.split(' ');
      if (nm.indexOf(nq) !== -1) sc += 6;
      words.forEach((w) => { if (w.length >= 3 && parts.some((x) => x === w || (w.length >= 4 && x.indexOf(w) === 0))) sc += 2; });
      extra.forEach((w) => { if (w.length >= 3 && parts.some((x) => x === w || (w.length >= 4 && x.indexOf(w) === 0))) sc += 1; });
    });
    if (sc > 0) res.push([sc, f]);
  });
  res.sort((a, b) => b[0] - a[0]);
  return res.slice(0, limit || 30).map((x) => x[1]);
}
function guessGrams(q, f) {
  const sv = FOOD_SERVINGS[f.id] || [];
  const m = String(q).match(/(\d+(?:\.\d+)?)\s*(جرام|جم|غرام|g|gram|grams)/i); if (m) return Math.round(Number(m[1]));
  const n = (String(q).match(/(\d+)/) || [])[1];
  if (n && sv.length && /(حبه|حبة|حبات|قطعه|قطعة|piece|pieces)/i.test(q)) { const p = sv.find((s) => s[0] === 'piece') || sv[0]; return Math.round(p[1] * Number(n)); }
  if (n && sv.length && /(كوب|كوباي|cup)/i.test(q)) { const p = sv.find((s) => s[0] === 'cup') || sv[0]; return Math.round(p[1] * Number(n)); }
  return sv.length ? sv[0][1] : 100;
}
const foodToday = () => (plus.foodq[stamp()] = plus.foodq[stamp()] || []);
function viewFood(body) {
  const tab = sub.ftab || 'log';
  const day = tab === 'fast' ? (plus.fast && plus.fast.start ? L('الصيام المتقطع', 'Intermittent fasting') : L('اختر نظام الصيام.', 'Choose a fasting plan.')) : new Date().toLocaleDateString(lang() === 'en' ? 'en-GB' : 'ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' });
  const picking = tab === 'fast' && !(plus.fast && plus.fast.start);
  body.innerHTML = '<div class="ap-guide"><h2>' + esc(L('التغذية', 'Nutrition')) + '</h2><p>' + esc(day) + '</p></div>' + (picking ? '<button type="button" class="hidden" data-bc-back></button>' : '<div class="abd-chips">' + [['log', L('سجل طعامي', 'Food log')], ['fast', L('الصيام', 'Fasting')]].map((t) => '<button type="button" class="' + (t[0] === tab ? 'on' : '') + '" data-ftab="' + t[0] + '">' + esc(t[1]) + '</button>').join('') + '</div>') + '<div id="ap-food-in"></div>';
  const ov = body.closest('#adam-plus'); if (ov) ov.classList.add('ap-focus');
  $$('[data-ftab]', body).forEach((b) => b.addEventListener('click', () => { sub.ftab = b.dataset.ftab; draw(); }));
  const bk = $('[data-bc-back]', body); if (bk) bk.addEventListener('click', () => { sub.ftab = 'log'; draw(); });
  const el = $('#ap-food-in', body);
  if (tab === 'fast') fastView(el); else logView(el);
}
/* صورة الصنف أو الوصفة في صف القايمة */
const foodThumb = (id) => { if (String(id).indexOf('recipe:') === 0) { const r = R_BY_ID[String(id).slice(7)]; return r ? rArt(r) : ''; } const f = FOOD_BY_ID[id]; return f ? foodArt(f) : ''; };
function addToToday(f, g) { const n = foodNutr(f.id, g); foodToday().push({ id: f.id, name: nameOf(f), g: g, kcal: n.kcal, p: n.p }); persist(); toast(L('سُجّل في طعامي', 'Logged in My food')); }
function openFoodSheet(f, g, after) { if (window.__adamFoodDetail) window.__adamFoodDetail(f, g, (food, gm) => { addToToday(food, gm); if (after) after(); }); }
/* أكثر ما سجّلته من قبل، مع آخر كمية */
function loggedOften() {
  const n = {}; const last = {};
  Object.keys(plus.foodq || {}).sort().forEach((d) => (plus.foodq[d] || []).forEach((x) => { if (!FOOD_BY_ID[x.id]) return; n[x.id] = (n[x.id] || 0) + 1; last[x.id] = x.g; }));
  return Object.keys(n).sort((a, b) => n[b] - n[a]).slice(0, 6).map((id) => Object.assign({}, FOOD_BY_ID[id], { last: last[id] }));
}
function logView(el) {
  const list = foodToday();
  const tot = list.reduce((a, x) => { a.kcal += x.kcal; a.p += x.p; return a; }, { kcal: 0, p: 0 });
  const target = plus.nutri && plus.nutri.target;
  const SR_API = window.SpeechRecognition || window.webkitSpeechRecognition;
  let h = '<div class="ap-2box"><div><b class="k">' + Math.round(tot.kcal) + esc(L(' سعرة', ' kcal')) + '</b><small>' + esc(L('المسجّل اليوم', 'Logged today')) + '</small></div><div><b>' + Math.round(tot.p) + esc(L(' جم', ' g')) + '</b><small>' + esc(L('بروتين', 'Protein')) + '</small></div></div>';
  if (target) h += '<p class="ap-note">' + esc(L('باقي ', 'Left ') + Math.max(0, target - Math.round(tot.kcal)) + L(' سعرة من هدفك ', ' of your ') + target) + '</p>';
  const mineFoods = loggedOften();
  if (mineFoods.length) h += '<b class="bc-h">' + esc(L('من سجلك', 'From your log')) + '</b><div class="abd-chips ap-mine">' + mineFoods.map((f, i) => '<button type="button" data-mine="' + i + '">' + esc(nameOf(f)) + '</button>').join('') + '</div>';
  h += '<div class="ap-search"><small>' + esc(L('ابحث في القائمة', 'Search the list')) + '</small><input id="ap-fq" type="text" placeholder="' + esc(L('دجاج، أرز، تفاح', 'chicken, rice, apple')) + '" autocomplete="off">' + (SR_API ? '<button type="button" id="ap-mic" class="ap-mic" aria-label="' + esc(L('ابحث بالصوت', 'Search by voice')) + '"></button>' : '') + '</div>';
  h += '<details class="ap-fold"' + (sub.fcat && sub.fcat !== 'all' ? ' open' : '') + '><summary>' + esc(L('التصنيف', 'Category')) + '</summary>' + chips([['all', L('الكل', 'All')]].concat(Object.keys(FOOD_CATEGORIES).map((k) => [k, nameOf(FOOD_CATEGORIES[k])])), sub.fcat || 'all', 'fcat') + '</details><div id="ap-fres"></div>';
  h += '<b class="bc-h">' + esc(L('ما أكلته اليوم', 'Eaten today')) + '</b>';
  h += list.length ? '<div class="ap-rows">' + list.map((x, i) => '<div class="ap-frow"><span class="ap-th">' + foodThumb(x.id) + '</span><b>' + esc(x.name) + '<small>' + x.g + esc(L(' جم', ' g')) + '</small></b><em>' + Math.round(x.kcal) + '</em><button type="button" class="ap-del" data-fd="' + i + '" aria-label="delete"></button></div>').join('') + '</div>' : '<div class="ap-empty small">' + esc(L('لم تسجّل شيئًا اليوم بعد.', 'Nothing logged today yet.')) + '</div>';
  h += '<div class="ap-note">' + esc(L('هذا سجل سريع لك وحدك ولا يراه مدربك. لتسجيل وجباتك في خطتك مع المدرب استخدم «التغذية» من صفحتك الرئيسية.', 'This is a quick log just for you, and your coach does not see it. To log meals in your plan with your coach, use Nutrition on your home page.')) + '</div>';
  h = '<div class="abd-chips dc-chips">' + [['logfood', L('امسح الباركود', 'Scan barcode')], ['voice', L('سجّل بصوتك', 'Say it')], ['byname', L('ابحث بالاسم', 'Search by name')]].map((x) => '<button type="button" data-how="' + x[0] + '">' + esc(x[1]) + '</button>').join('') + '</div>' + h;
  el.innerHTML = h;
  $$('[data-how]', el).forEach((b) => b.addEventListener('click', () => go(b.dataset.how)));
  $$('[data-mine]', el).forEach((b) => b.addEventListener('click', () => { const f = mineFoods[Number(b.dataset.mine)]; if (f) openFoodSheet(f, f.last, () => draw()); }));
  const run = () => {
    const q = $('#ap-fq', el).value; const cat = sub.fcat || 'all';
    let found = q.trim() ? matchFoods(q, 60) : foodsAll.slice();
    if (cat !== 'all') found = found.filter((f) => f.cat === cat);
    const size = sub.fshow || (q.trim() || cat !== 'all' ? 20 : 3);
    const more = found.length > size;
    found = found.slice(0, size);
    const out = $('#ap-fres', el);
    if (!found.length) { out.innerHTML = '<div class="ap-empty small">' + esc(L('لم أجد نتيجة. جرّب اسمًا آخر أو اختر "الكل".', 'Not found. Try another name or pick "All".')) + '</div>'; return; }
    out.innerHTML = '<div class="ap-rows">' + found.map((f, i) => '<div class="ap-frow"><button type="button" class="ap-fopen" data-open="' + i + '"><span class="ap-th">' + foodArt(f) + '</span><b>' + esc(nameOf(f)) + '<small>' + esc(Math.round(f.p) + L(' جم بروتين', ' g protein')) + '</small></b></button><button type="button" class="ap-plus" data-add="' + i + '" aria-label="' + esc(L('سجّل ', 'Log ') + nameOf(f)) + '">+</button></div>').join('') + '</div>' + (more ? '<button type="button" class="ap-link" id="ap-fmore">' + esc(L('عرض المزيد', 'Show more')) + '</button>' : '');
    const fm = $('#ap-fmore', out); if (fm) fm.addEventListener('click', () => { sub.fshow = size < 20 ? 20 : size + 20; run(); });
    $$('[data-open]', out).forEach((b) => b.addEventListener('click', () => { const f = found[Number(b.dataset.open)]; openFoodSheet(f, guessGrams(q, f), () => logView(el)); }));
    $$('[data-add]', out).forEach((b) => b.addEventListener('click', () => { const f = found[Number(b.dataset.add)]; addToToday(f, guessGrams(q, f)); logView(el); }));
  };
  $$('[data-fcat]', el).forEach((b) => b.addEventListener('click', () => { sub.fcat = b.dataset.fcat; sub.fshow = 0; $$('[data-fcat]', el).forEach((x) => x.classList.toggle('on', x === b)); run(); }));
  $('#ap-fq', el).addEventListener('input', () => { sub.fshow = 0; run(); });
  run();
  /* صور الأصناف تصل بعد أول رسم: أعِد رسم القائمة مرة واحدة عند وصولها */
  window.addEventListener('adam-food-photos', function () { if (el.isConnected && $('#ap-fres', el)) run(); }, { once: true });
  $$('[data-fd]', el).forEach((b) => b.addEventListener('click', () => { foodToday().splice(Number(b.dataset.fd), 1); persist(); logView(el); }));
  const mic = $('#ap-mic', el);
  if (mic) mic.addEventListener('click', () => {
    try { const r = new SR_API(); r.lang = lang() === 'en' ? 'en-US' : 'ar-EG'; r.interimResults = false; mic.classList.add('on'); r.onresult = (ev) => { $('#ap-fq', el).value = ev.results[0][0].transcript; run(); }; r.onend = () => mic.classList.remove('on'); r.onerror = () => { mic.classList.remove('on'); toast(L('لم أتمكن من السماع. حاول مرة أخرى.', 'Could not hear you. Try again.')); }; r.start(); }
    catch (e) { toast(L('الميكروفون غير متاح', 'Microphone not available')); }
  });
}
const FAST = [['12:12', 12], ['14:10', 14], ['16:8', 16], ['18:6', 18], ['20:4', 20]];
let fastTimer = null;
function fastView(el) {
  clearInterval(fastTimer);
  const fs = plus.fast;
  let h = '';
  if (plus.ramadan) h += '<div class="ap-warn">' + esc(L('وضع رمضان مفعّل: الصيام من الفجر إلى المغرب، والإفطار أول وجبة. مؤقت الصيام المتقطع هنا للأيام العادية.', 'Ramadan mode is on: fasting runs from dawn to sunset. The timer here is for regular days.')) + '</div>';
  const done = '<div class="ap-frow"><span class="ap-th"><img src="assets/c/np-fasting.webp" alt=""></span><b>' + esc(L('صيامات أتممتها', 'Fasts completed')) + '</b><em>' + (plus.fastDone || 0) + '</em></div>';
  if (fs && fs.start) {
    h += '<div class="ap-fastring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" class="t"/><circle cx="50" cy="50" r="45" class="v" id="ap-fv" stroke-dasharray="283" stroke-dashoffset="283"/></svg><div class="ap-fc"><b id="ap-fe">0:00</b><small>' + esc(L('من ', 'of ') + fs.hours + L(' ساعة صيام', ' h fast')) + '</small></div></div><p class="ap-p" id="ap-fmsg"></p>' + done + '<div class="ap-bottom"><button type="button" class="ap-btn" id="ap-fend">' + esc(L('أفطر الآن', 'Break fast')) + '</button></div>';
  } else if (window.__adamFastingRisk && window.__adamFastingRisk()) {
    /* حمل أو ما بعد الولادة أو سكري مسجَّل في ملف الصحة: لا نعرض بدء الصيام */
    h += '<div class="ap-warn">' + esc(L('الصيام المتقطع لا يناسب حالتك المسجلة في ملفك الصحي (الحمل أو ما بعد الولادة أو السكري). استشر طبيبك أو أخصائي التغذية قبل أي صيام.', 'Intermittent fasting does not suit the condition in your health profile (pregnancy, after birth, or diabetes). Ask your doctor or dietitian before any fasting.')) + '</div>' + done;
  } else {
    const sel = sub.fp || '16:8';
    h += '<div class="ap-fhero"><img src="assets/c/fast-hero.webp" alt=""></div><div class="ap-protos">' + FAST.map((f) => '<button type="button" class="' + (f[0] === sel ? 'on' : '') + '" data-fp="' + f[0] + '"><b dir="ltr">' + f[0] + '</b><small>' + esc(f[1] + L(' ساعة صيام', ' h fast')) + (f[0] === '16:8' ? ' · ' + esc(L('للمبتدئين', 'Beginners')) : '') + '</small></button>').join('') + '</div><p class="ap-note">' + esc(L('الصيام المتقطع لا يناسب الجميع (الحمل، السكري، الأدوية، تاريخ اضطرابات الأكل). استشر متخصصًا إن كانت لديك أي حالة.', 'Intermittent fasting is not for everyone (pregnancy, diabetes, medication, eating disorder history). Ask a specialist if any applies.')) + '</p>' + (plus.fastDone ? '<p class="ap-note">' + esc(L('صيامات أتممتها: ', 'Fasts completed: ') + plus.fastDone) + '</p>' : '') + '<div class="ap-bottom"><button type="button" class="ap-btn" id="ap-fstart">' + esc(L('ابدأ الصيام الآن', 'Start fasting now')) + '</button></div>';
  }
  el.innerHTML = h;
  $$('[data-fp]', el).forEach((b) => b.addEventListener('click', () => { sub.fp = b.dataset.fp; fastView(el); }));
  const st = $('#ap-fstart', el); if (st) st.addEventListener('click', () => { const f = FAST.find((x) => x[0] === (sub.fp || '16:8')); plus.fast = { proto: f[0], hours: f[1], start: Date.now() }; persist(); draw(); });
  const en = $('#ap-fend', el); if (en) en.addEventListener('click', () => { const ok = (Date.now() - plus.fast.start) / 3600000 >= plus.fast.hours; if (ok) plus.fastDone = (plus.fastDone || 0) + 1; plus.fast = null; persist(); toast(ok ? L('أحسنت! أتممت الصيام.', 'Well done! Fast completed.') : L('اتقفل الصيام.', 'Fast ended.')); draw(); });
  if (fs && fs.start) {
    const tick = () => {
      const e = $('#ap-fe', el); if (!e || !e.isConnected) { clearInterval(fastTimer); return; }
      const hrs = (Date.now() - fs.start) / 3600000; const hh = Math.floor(hrs), mm = Math.floor((hrs - hh) * 60);
      e.textContent = hh + ':' + String(mm).padStart(2, '0');
      $('#ap-fv', el).setAttribute('stroke-dashoffset', String(283 - 283 * Math.min(1, hrs / fs.hours)));
      $('#ap-fmsg', el).textContent = hrs >= fs.hours ? L('وصلت إلى هدفك. يمكنك أن تفطر.', 'You reached your goal. You can break your fast.') : L('باقي ', 'Remaining ') + (Math.ceil((fs.hours - hrs) * 10) / 10) + L(' ساعة. اشرب ماءً.', ' h. Drink water.');
    };
    tick(); fastTimer = setInterval(tick, 30000);
  }
}


/* ================================================================ تحديات الـ30 يوم */
const CH_BY_ID = {}; CHALLENGES.forEach((c) => { CH_BY_ID[c.id] = c; });
const UNIT_L = { sec: ['ثانية', 'sec'], reps: ['تكرار', 'reps'], jumps: ['نطة', 'jumps'], steps: ['خطوة', 'steps'] };
const noRestOf = (c) => !!(c.noRest || c.stretch);
const isRestDay = (c, d) => !noRestOf(c) && d % 7 === 0 && d < 30;
function chTarget(c, d) {
  if (c.routine || isRestDay(c, d)) return 0;
  const raw = c.from + (c.to - c.from) * (d - 1) / 29;
  return Math.min(c.to, Math.max(c.from, Math.round(raw / c.step) * c.step));
}
function chFmt(c, n) {
  if (c.unit === 'sec') return n >= 60 ? Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0') + ' ' + L('دقيقة', 'min') : n + ' ' + L('ثانية', 'sec');
  const u = UNIT_L[c.unit]; return Number(n).toLocaleString(lang() === 'en' ? 'en-US' : 'en-US') + ' ' + (u ? L(u[0], u[1]) : '');
}
function tenRoutine(c, d) {
  const idx = Math.max(0, d - 1 - Math.floor((d - 1) / 7));
  return TENMIN[idx % TENMIN.length];
}
function chDay(st) { return Math.max(1, daysBetween(st.start, stamp()) + 1); }
function chStats(c, st) {
  const day = chDay(st); const last = Math.min(30, day);
  let active = 0, done = 0, streak = 0, broke = false;
  for (let d = 1; d <= 30; d++) { if (isRestDay(c, d)) continue; active++; if (st.done && st.done[d]) done++; }
  for (let d = last; d >= 1; d--) {
    if (isRestDay(c, d)) continue;
    if (st.done && st.done[d]) { if (!broke) streak++; } else if (d === day) { /* النهاردة لسه */ } else broke = true;
  }
  return { day: day, active: active, done: done, pct: Math.round(done / active * 100), streak: streak, over: day > 30, complete: done >= active };
}
function weekStart() { const d = new Date(); return addDays(stamp(), -weekOffset(d)); }
function ensureWeek() {
  const key = weekStart();
  if (plus.weekly && plus.weekly.key === key) return plus.weekly;
  if (plus.weekly) { const pw = WEEKLY.find((w) => w.id === plus.weekly.id); if (pw && plus.weekly.val >= pw.goal) plus.weeksDone = (plus.weeksDone || 0) + 1; }
  const idx = Math.floor(daysBetween('2024-01-06', key) / 7);
  const w = WEEKLY[((idx % WEEKLY.length) + WEEKLY.length) % WEEKLY.length];
  plus.weekly = { key: key, id: w.id, val: 0, days: {}, log: [] };
  persist(); return plus.weekly;
}
function weeklyCard() {
  const wk = ensureWeek(); const w = WEEKLY.find((x) => x.id === wk.id);
  const val = w.kind === 'days' ? Object.keys(wk.days || {}).length : wk.val;
  const pct = Math.min(100, Math.round(val / w.goal * 100));
  const done = val >= w.goal;
  let h = '<div class="ap-card ap-week"><div class="ap-row"><b>' + esc(L('تحدي الأسبوع', 'This week\'s challenge')) + '</b>' + (done ? '<span class="ap-ok">' + esc(L('تم', 'Done')) + '</span>' : '<span class="mu">' + esc(L('يتجدد كل سبت', 'Renews every Saturday')) + '</span>') + '</div>';
  h += '<div class="ap-wtitle">' + esc(L(w.ar, w.en)) + '</div><div class="ap-bar"><i style="width:' + pct + '%"></i></div><small class="mu">' + Number(val).toLocaleString('en-US') + ' / ' + Number(w.goal).toLocaleString('en-US') + ' ' + esc(L(w.unit.ar, w.unit.en)) + '</small>';
  if (w.kind === 'sum') h += '<div class="ap-chips">' + w.quick.map((q) => '<button type="button" data-wadd="' + q + '">+' + q.toLocaleString('en-US') + '</button>').join('') + '<button type="button" data-wundo="1" class="ghost">' + esc(L('تراجع', 'Undo')) + '</button></div>';
  else h += '<div class="ap-chips"><button type="button" data-wday="1" class="' + (wk.days[stamp()] ? 'on' : '') + '">' + esc(wk.days[stamp()] ? L('تم اليوم', 'Done today') : L('سجّل اليوم', 'Log today')) + '</button></div>';
  if (plus.weeksDone) h += '<small class="mu">' + esc(L('أسابيع أتممتها: ', 'Weeks completed: ') + plus.weeksDone) + '</small>';
  return h + '</div>';
}
function chShare(c) {
  const text = L('تعالى نعمل ' + c.ar + ' 30 يومًا معًا على تطبيق ADAM: adamxfit.com', 'Join me for the ' + c.en + ' (30 days) on ADAM: adamxfit.com');
  try { if (navigator.share) navigator.share({ title: 'ADAM', text: text }).catch(() => {}); else if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => toast(L('اتنسخت الدعوة', 'Invite copied'))).catch(() => toast(text)); } catch (e) { /* ألغى */ }
}
function chCard(c, st) {
  const s = st ? chStats(c, st) : null;
  return '<button type="button" class="ap-jc' + (CHPIC[c.id] ? ' pic' : '') + '" data-c="' + c.id + '" style="background:' + shade(c.color, CHPIC[c.id]) + '"><span class="ap-big">' + esc(c.big) + '</span><b>' + esc(L(c.ar, c.en)) + '</b><small>' + esc(pick(c.sub)) + '</small><span class="ap-meta"><i>' + esc(L('30 يوم', '30 days')) + '</i>' + (s ? '<i class="hot">' + esc(s.complete ? L('اكتمل', 'Completed') : L('اليوم ', 'Day ') + Math.min(30, s.day)) + '</i>' : '') + '</span>' + (s ? '<span class="ap-bar" style="margin-top:10px"><i style="width:' + s.pct + '%"></i></span>' : '') + '</button>';
}
/* صور التحديات المعتمدة (166 و167) */
const CHSCR = { rope: 'chal-rope', pullup: 'chal-pullup', walk: 'chal-walk', tenmin: 'chal-tenmin', stretch30: 'chal-stretch30', plank: 'chal-plank' };
const chPicUrl = (id) => CHSCR[id] ? 'assets/c/' + CHSCR[id] + '.webp' : 'adam-images/' + (CHPIC[id] || 'ad-cat-conditioning') + '.jpg';
function chRow(c, st) {
  const s = st ? chStats(c, st) : null;
  const side = s ? (s.complete ? L('اكتمل', 'Completed') : L('اليوم ', 'Day ') + Math.min(30, s.day)) : L('30 يوم', '30 days');
  return '<button type="button" class="ap-chrow" data-c="' + c.id + '"><img src="' + chPicUrl(c.id) + '" alt="" aria-hidden="true" loading="lazy" decoding="async"><span><b>' + esc(L(c.ar, c.en)) + '</b><small>' + esc(pick(c.sub)) + '</small></span><i>' + esc(side) + '</i></button>';
}
function viewChal(body) {
  if (sub.openC) return viewChalDetail(body, CH_BY_ID[sub.openC]);
  let h = '<div class="ap-guide"><h2>' + esc(L('تحديات', 'Challenges')) + '</h2><p>' + esc(L('تحديات 30 يومًا.', '30-day challenges.')) + '</p></div>';
  const mine = CHALLENGES.filter((c) => plus.chals[c.id]);
  if (mine.length) h += '<div class="ap-sec"><b>' + esc(L('تحدياتي', 'My challenges')) + '</b></div><div class="ap-chrows">' + mine.map((c) => chRow(c, plus.chals[c.id])).join('') + '</div>';
  const order = Object.keys(CHSCR);
  const open = CHALLENGES.filter((c) => !plus.chals[c.id]).sort((x, y) => ((order.indexOf(x.id) + 1) || 99) - ((order.indexOf(y.id) + 1) || 99));
  h += '<div class="ap-chrows">' + open.map((c) => chRow(c, null)).join('') + '</div>';
  h += weeklyCard();
  h += '<div class="ap-note">' + esc(L('الأرقام إرشادية للّياقة العامة. استمع إلى جسمك، وإن شعرت بألم فتوقف. يمكنك إرسال دعوة لأصدقائك من داخل كل تحدٍّ.', 'Targets are guidelines for general fitness. Listen to your body and stop if you feel pain. You can send an invite to friends from inside each challenge.')) + '</div>';
  body.innerHTML = h;
  $$('[data-c]', body).forEach((b) => b.addEventListener('click', () => { sub.openC = b.dataset.c; draw(); }));
  $$('[data-wadd]', body).forEach((b) => b.addEventListener('click', () => { const wk = ensureWeek(); const n = Number(b.dataset.wadd); wk.val += n; wk.log = wk.log || []; wk.log.push(n); persist(); draw(); }));
  $$('[data-wundo]', body).forEach((b) => b.addEventListener('click', () => { const wk = ensureWeek(); const n = (wk.log || []).pop(); if (n) { wk.val = Math.max(0, wk.val - n); persist(); draw(); } }));
  $$('[data-wday]', body).forEach((b) => b.addEventListener('click', () => { const wk = ensureWeek(); if (wk.days[stamp()]) delete wk.days[stamp()]; else wk.days[stamp()] = 1; persist(); draw(); }));
}
function markChalDay(id, d, on) {
  const st = plus.chals[id]; if (!st) return;
  st.done = st.done || {};
  if (on === false) delete st.done[d]; else st.done[d] = 1;
  const c = CH_BY_ID[id]; const s = chStats(c, st);
  if (s.complete && !st.completed) { st.completed = stamp(); plus.chalDone = (plus.chalDone || 0) + 1; toast(L('مبروك! أتممت التحدي كله.', 'Congratulations! You finished the whole challenge.')); }
  persist();
}
function viewChalDetail(body, c) {
  if (!c) { sub.openC = ''; return viewChal(body); }
  const st = plus.chals[c.id]; const nm = L(c.ar, c.en);
  let h = '<button type="button" class="ap-back" id="ap-back">' + esc(L('رجوع', 'Back')) + '</button>';
  h += '<div class="ap-hero' + (CHPIC[c.id] ? ' pic' : '') + '" style="background:' + shade(c.color, CHPIC[c.id]) + '"><span class="ap-big">' + esc(c.big) + '</span><h2>' + esc(nm) + '</h2><p>' + esc(pick(c.sub)) + '</p></div>';
  if (!st) {
    /* شاشة 167 */
    h = '<div class="ap-guide"><h2>' + esc(nm) + '</h2><p>' + esc(pick(c.sub)) + '</p><div class="ap-chhero"><img src="' + (c.id === 'plank' ? 'assets/c/chal-plank-hero.webp' : chPicUrl(c.id)) + '" alt="" aria-hidden="true"></div></div><p class="ap-p ap-chtip">' + esc(pick(c.tip)) + '</p><button type="button" class="ap-back" id="ap-back">' + esc(L('رجوع', 'Back')) + '</button>';
    if (!c.routine) {
      h += '<b class="bc-h">' + esc(L('الهدف اليومي', 'Daily target')) + '</b><div class="ap-gstats ap-chdays">' + [1, 8, 15, 30].map((d) => '<div><b' + (d === 1 ? ' class="hi"' : '') + '>' + esc(c.unit === 'sec' ? chTarget(c, d) + L(' ث', ' s') : chFmt(c, chTarget(c, d))) + '</b><span>' + esc(L('يوم ', 'Day ') + d) + '</span></div>').join('') + '</div>';
    } else h += '<div class="ap-card"><p class="ap-p">' + esc(c.stretch ? L('كل يوم روتين إطالة بمؤقت يرشدك حركة بحركة.', 'Each day a guided stretching routine with a timer.') : L('كل يوم تمرين 10 دقائق مختلف (جسم كامل، بطن، رجلان، جزء علوي، كارديو، مرونة).', 'Each day a different 10-minute workout (full body, abs, legs, upper body, cardio, mobility).')) + '</p></div>';
    h += '<div class="ap-note">' + esc(L('هناك يوم راحة كل أسبوع. إن فاتك يوم يمكنك تسجيله لاحقًا.', 'There is a rest day every week. If you miss a day you can log it later.')) + '</div>';
    h += '<div class="ap-actions ap-chgo"><button type="button" class="ap-btn" id="ap-cstart">' + esc(L('ابدأ التحدي', 'Start challenge')) + '</button><button type="button" class="ap-btn ghost" id="ap-cshare">' + esc(L('ادعُ صديقًا', 'Invite a friend')) + '</button></div>';
    body.innerHTML = h;
    const ovc = body.closest('#adam-plus'); if (ovc) ovc.classList.add('ap-focus');
    $('#ap-back', body).addEventListener('click', () => { sub.openC = ''; draw(); });
    $('#ap-cstart', body).addEventListener('click', () => { plus.chals[c.id] = { start: stamp(), done: {} }; persist(); draw(); });
    $('#ap-cshare', body).addEventListener('click', () => chShare(c));
    return;
  }
  const s = chStats(c, st); const d = Math.min(30, s.day);
  const rest = isRestDay(c, d); const doneToday = !!(st.done && st.done[d]);
  if (s.over && !s.complete) h += '<div class="ap-warn">' + esc(L('انتهت الـ30 يومًا. سجّلت ' + s.done + ' من ' + s.active + ' يوم. يمكنك أن تبدأ من جديد.', 'The 30 days are over. You logged ' + s.done + ' of ' + s.active + ' days. You can start again.')) + '</div>';
  if (s.complete) h += '<div class="ap-card ap-win"><b>' + esc(L('اكتمل التحدي', 'Challenge completed')) + '</b><small class="mu">' + esc(L('أحسنت. هذا إنجاز يستحق أن تفخر به.', 'Well done. That is something to be proud of.')) + '</small></div>';
  h += '<div class="ap-card ap-today"><div class="ap-row"><b>' + esc(L('اليوم ', 'Day ') + d + L(' من 30', ' of 30')) + '</b><span class="mu">' + esc(L('سلسلتك: ', 'Streak: ') + s.streak) + '</span></div>';
  if (rest) h += '<div class="ap-bigt">' + esc(L('يوم راحة', 'Rest day')) + '</div><small class="mu">' + esc(L('العضلات تُبنى وأنت مرتاح. تحرّك بخفة إن أردت.', 'Muscles grow while you rest. Light movement is fine.')) + '</small>';
  else if (c.routine) {
    const rt = c.stretch ? ALL_ROUTINES[0] : tenRoutine(c, d);
    h += '<div class="ap-bigt">' + esc(c.stretch ? L(rt.ar, rt.en) : nameOf(rt)) + '</div><small class="mu">' + esc(c.stretch ? pick(rt.sub) : L('10 دقائق · 5 حركات · جولتان', '10 minutes · 5 moves · 2 rounds')) + '</small>';
    if (!c.stretch) h += '<div class="ap-mv">' + rt.moves.map((m, i) => '<span>' + (i + 1) + '. ' + esc(nameOf(m)) + '</span>').join('') + '</div>';
    h += '<div class="ap-actions"><button type="button" class="ap-btn" id="ap-cplay">' + esc(L('ابدأ بالمؤقّت', 'Start with timer')) + '</button></div>';
  } else h += '<div class="ap-bigt">' + esc(chFmt(c, chTarget(c, d))) + '</div><small class="mu">' + esc(pick(c.tip)) + '</small>';
  if (!rest) h += '<div class="ap-actions"><button type="button" class="ap-btn' + (doneToday ? ' ghost' : '') + '" id="ap-cdone">' + esc(doneToday ? L('تم اليوم (إلغاء)', 'Done today (undo)') : L('أنهيت اليوم', 'Mark today done')) + '</button></div>';
  h += '</div>';
  h += '<div class="ap-card"><div class="ap-row"><b>' + esc(L('تقدمك', 'Your progress')) + '</b><span>' + s.pct + '%</span></div><div class="ap-bar"><i style="width:' + s.pct + '%"></i></div><div class="ap-cgrid">';
  for (let k = 1; k <= 30; k++) {
    const r = isRestDay(c, k), dn = !!(st.done && st.done[k]); const cls = (dn ? 'dn ' : '') + (r ? 'rs ' : '') + (k === s.day ? 'td ' : '') + (k > s.day ? 'fu' : '');
    h += '<button type="button" class="' + cls + '" data-cd="' + k + '"' + (r || k > s.day ? ' disabled' : '') + '>' + k + '</button>';
  }
  h += '</div><small class="mu">' + esc(L('اضغط على أي يوم فات لتسجيله أو إلغائه.', 'Tap a past day to log or undo it.')) + '</small></div>';
  h += '<div class="ap-card"><p class="ap-p">' + esc(pick(c.tip)) + '</p></div>';
  h += '<div class="ap-actions"><button type="button" class="ap-btn ghost" id="ap-cshare">' + esc(L('أرسل دعوة لصديقك', 'Invite a friend')) + '</button>' + (s.over ? '<button type="button" class="ap-btn" id="ap-crestart">' + esc(L('ابدأ من جديد', 'Start again')) + '</button>' : '') + '<button type="button" class="ap-btn danger" id="ap-cquit">' + esc(L('اترك التحدي', 'Leave challenge')) + '</button></div>';
  body.innerHTML = h;
  $('#ap-back', body).addEventListener('click', () => { sub.openC = ''; draw(); });
  const dn = $('#ap-cdone', body); if (dn) dn.addEventListener('click', () => { markChalDay(c.id, d, !doneToday); draw(); });
  $$('[data-cd]', body).forEach((b) => b.addEventListener('click', () => { const k = Number(b.dataset.cd); markChalDay(c.id, k, !(st.done && st.done[k])); draw(); }));
  const pl = $('#ap-cplay', body);
  if (pl) pl.addEventListener('click', async () => {
    await loadLib();
    if (c.stretch) startPlayer(stretchSteps(ALL_ROUTINES[0]), { title: L(ALL_ROUTINES[0].ar, ALL_ROUTINES[0].en), done: () => { markStretchDone(); } });
    else { const rt = tenRoutine(c, d); startPlayer(tenSteps(rt), { title: nameOf(rt), done: () => markChalDay(c.id, d, true) }); }
  });
  $('#ap-cshare', body).addEventListener('click', () => chShare(c));
  const rs = $('#ap-crestart', body); if (rs) rs.addEventListener('click', () => { plus.chals[c.id] = { start: stamp(), done: {} }; persist(); draw(); });
  $('#ap-cquit', body).addEventListener('click', () => { if (window.confirm(L('هل تترك هذا التحدي؟', 'Leave this challenge?'))) { delete plus.chals[c.id]; persist(); sub.openC = ''; draw(); } });
}

/* ================================================================ مشغّل التايمر (إطالة + 10 دقايق) */
let playT = null, wakeLock = null, actx = null;
// صورة التمرين المتحركة (WebP) لو موجودة، وإلا الرسمة
function exPic(e) { return !e ? '' : (EXERCISE_WEBP[e.id] || e.p || (e.m ? 'media/' + e.m + '.svg' : '')); }
function libThumb(id) { if (!id || !libEx) return ''; return exPic(libEx.find((x) => x.id === id)); }
function stretchSteps(rt) {
  const out = []; const hold = rt.hold || 40;
  rt.moves.forEach((k, i) => {
    const m = ALL_MOVES[k]; const nm = nameOf(m); const img = m.img || libThumb(m.lib);
    out.push({ kind: 'rest', dur: i === 0 ? 10 : 5, name: nm, label: L('استعد', 'Get ready'), cue: pick(m.cue), img: img });
    if (m.sides) {
      out.push({ kind: 'work', dur: Math.round(hold / 2), name: nm, label: L('الجانب الأيمن', 'Right side'), cue: pick(m.cue), img: img });
      out.push({ kind: 'rest', dur: 3, name: nm, label: L('بدّل الجانب', 'Switch sides'), cue: '', img: img });
      out.push({ kind: 'work', dur: Math.round(hold / 2), name: nm, label: L('الجانب الأيسر', 'Left side'), cue: pick(m.cue), img: img });
    } else out.push({ kind: 'work', dur: hold, name: nm, label: pick(m.area), cue: pick(m.cue), img: img });
  });
  return out;
}
function tenSteps(rt) {
  const out = [{ kind: 'rest', dur: 10, name: nameOf(rt.moves[0]), label: L('استعد', 'Get ready'), cue: pick(rt.moves[0].cue) }];
  for (let r = 0; r < 2; r++) rt.moves.forEach((m, i) => {
    out.push({ kind: 'work', dur: 40, name: nameOf(m), label: L('الجولة ', 'Round ') + (r + 1), cue: pick(m.cue) });
    const last = r === 1 && i === rt.moves.length - 1;
    if (!last) { const nx = rt.moves[(i + 1) % rt.moves.length]; out.push({ kind: 'rest', dur: 20, name: nameOf(nx), label: L('راحة، التالي:', 'Rest, next:'), cue: '' }); }
  });
  return out;
}
function markStretchDone() {
  plus.stretch = plus.stretch || { days: {} }; plus.stretch.days[stamp()] = 1;
  const st = plus.chals['stretch30']; if (st) { const d = chDay(st); if (d <= 30) markChalDay('stretch30', d, true); }
  const wk = ensureWeek(); if (wk.id === 'w_stretch') wk.days[stamp()] = 1;
  persist();
}
/* ---------- صوت + اهتزاز + صوت التشجيع ---------- */
const SET_DEF = { snd: 'chime', vib: true, rest: 60, warm: true, vol: 0.7 };
const cfg = () => Object.assign({}, SET_DEF, plus.set || {});
function tone(f, ms, when) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = actx.currentTime + (when || 0); const o = actx.createOscillator(), g = actx.createGain();
    o.frequency.value = f; g.gain.value = 0.08 * (cfg().vol / 0.7); o.connect(g); g.connect(actx.destination); o.start(t0); o.stop(t0 + ms / 1000);
  } catch (e) { /* مفيش صوت */ }
}
function speak(text) {
  try {
    if (!window.speechSynthesis || !text) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text); u.lang = lang() === 'en' ? 'en-US' : 'ar-EG'; u.rate = 1.05; window.speechSynthesis.speak(u);
  } catch (e) { /* تجاهل */ }
}
function buzz(p) { try { if (cfg().vib && navigator.vibrate) navigator.vibrate(p); } catch (e) { /* تجاهل */ } }
function cue(kind) {
  const s = cfg();
  if (s.snd !== 'off') {
    if (kind === 'tick') tone(660, 90);
    else if (kind === 'work') { tone(880, 160); if (s.snd === 'voice') speak(L('ابدأ', 'Go')); }
    else if (kind === 'rest') { tone(520, 160); if (s.snd === 'voice') speak(L('راحة', 'Rest')); }
    else if (kind === 'set') tone(740, 120);
    else if (kind === 'done') { tone(660, 140); tone(880, 140, 0.16); tone(1100, 260, 0.32); if (s.snd === 'voice') setTimeout(() => speak(L('أحسنت', 'Nice work')), 650); }
  }
  if (kind === 'done') buzz([200, 100, 200, 100, 300]); else if (kind !== 'tick') buzz(60);
}

/* اختبارات اللياقة (بيب تست، كوبر، ...) في ملف لوحده */
const TESTS_UI = createTests({ L: L, esc: esc, plus: () => plus, persist: persist, tone: tone, speak: speak, buzz: buzz, toast: toast, stamp: stamp, draw: () => draw() });
const DC = createDcViews({
  L: L, esc: esc, lang: lang, plus: () => plus, persist: persist, draw: () => draw(), go: (t) => go(t), open: (t) => open(t), sub: () => sub, stamp: stamp, addDays: addDays, toast: toast,
  close: () => close(), fem: () => !!(window.__adamFem && window.__adamFem()), exercises: () => clientSafe(exAll), exById: (id) => EX_BY_ID[id] || null, thumb: (id) => libThumb(id), nameOf: (n) => nameOf(n),
  startDay: (items, title) => { loadLib().then(() => startDay(items, title)); }, areas: () => INJURY_AREAS, addWeekly: (e) => (window.__adamAddWeekly ? window.__adamAddWeekly(e) : Promise.reject(new Error('no-account'))),
  myExercises: () => (window.__adamMyExercises ? window.__adamMyExercises() : []), partName: (p) => (window.__adamPartName ? window.__adamPartName(p) : p), openExercise: (id) => openExercise(id),
  routines: () => ALL_ROUTINES, routineThumb: (r) => (OFFICE_IDS.indexOf(r.id) > -1 ? 'assets/office/' + r.id + '.webp' : 'assets/c/st-' + r.id + (window.__adamFem && window.__adamFem() ? '-f' : '') + '.webp'),
  libReady: () => !!libEx, loadLib: () => loadLib(),
  matchFoods: (q, n) => (q && q.trim() ? matchFoods(q, n) : foodsAll.slice(0, n)), guessGrams: (q, f) => guessGrams(q, f), addFood: (f, g) => addToToday(f, g), foodArt: (id) => foodThumb(id), foodNutr: (id, g) => foodNutr(id, g), foodById: (id) => FOOD_BY_ID[id] || null, foodToday: () => foodToday(),
  playRoutine: (r) => { if (r) loadLib().then(() => startPlayer(stretchSteps(r), { title: L(r.ar, r.en), done: markStretchDone })); },
  appSessions: async () => { if (!EMAIL || !fb().loadProgress) return []; const p = await fb().loadProgress(EMAIL); return (p && p.sessions) || []; },
  dayInfo: async () => (window.__adamDayInfo ? window.__adamDayInfo() : {}),
  hasDoctor: () => !!(window.__adamHasDoctor && window.__adamHasDoctor()),
});
const TOOLS_UI = createTools({ L: L, esc: esc, plus: () => plus, persist: persist, speak: speak, buzz: buzz, toast: toast, stamp: stamp, addDays: addDays, draw: () => draw() });

/* ---------- ساعة / حزام نبض بالبلوتوث (Web Bluetooth) ---------- */
const hr = { on: false, name: '', bpm: 0, max: 0, sum: 0, n: 0, dev: null };
const hrOk = () => !!(navigator.bluetooth && navigator.bluetooth.requestDevice);
async function connectHR() {
  if (!hrOk()) { toast(L('هذا المتصفح لا يدعم البلوتوث. استخدم Chrome على أندرويد أو الكمبيوتر.', 'This browser does not support Bluetooth. Use Chrome on Android or desktop.')); return false; }
  try {
    const dev = await navigator.bluetooth.requestDevice({ filters: [{ services: ['heart_rate'] }] });
    const srv = await dev.gatt.connect();
    const svc = await srv.getPrimaryService('heart_rate');
    const ch = await svc.getCharacteristic('heart_rate_measurement');
    await ch.startNotifications();
    ch.addEventListener('characteristicvaluechanged', (e) => {
      const v = e.target.value; const bpm = (v.getUint8(0) & 1) ? v.getUint16(1, true) : v.getUint8(1);
      if (!bpm) return;
      hr.bpm = bpm; hr.max = Math.max(hr.max, bpm); hr.sum += bpm; hr.n++;
      const el = document.getElementById('ap-php'); if (el) el.innerHTML = hrHtml();
      const el2 = document.getElementById('ap-hrnow'); if (el2) el2.textContent = bpm;
    });
    dev.addEventListener('gattserverdisconnected', () => { hr.on = false; hr.bpm = 0; const el = document.getElementById('ap-php'); if (el) el.innerHTML = hrHtml(); toast(L('الساعة اتفصلت', 'Watch disconnected')); });
    hr.dev = dev; hr.on = true; hr.name = dev.name || ''; hr.max = 0; hr.sum = 0; hr.n = 0;
    toast(L('اتوصّلت: ', 'Connected: ') + (dev.name || ''));
    return true;
  } catch (e) {
    if (!e || e.name !== 'NotFoundError') toast(L('تعذّر الاتصال. تأكد من أن الساعة تبث النبض.', 'Could not connect. Make sure the watch is broadcasting heart rate.'));
    return false;
  }
}
function disconnectHR() { try { if (hr.dev && hr.dev.gatt.connected) hr.dev.gatt.disconnect(); } catch (e) { /* تجاهل */ } hr.on = false; hr.bpm = 0; }
function hrMaxEst() { const a = (plus.profile && Number(plus.profile.age)) || (plus.nutri && plus.nutri.params && Number(plus.nutri.params.age)) || 30; return 220 - a; }
function hrZone(b) { const p = b / hrMaxEst(); return p < 0.6 ? [L('خفيف', 'Light'), '#6ec1ff'] : p < 0.7 ? [L('حرق دهون', 'Fat burn'), 'var(--adam-green)'] : p < 0.8 ? [L('لياقة', 'Aerobic'), '#ffd166'] : p < 0.9 ? [L('شدة عالية', 'Hard'), '#ffab5c'] : [L('أقصى', 'Max'), '#ff6b78']; }
function hrHtml() {
  if (!hr.on) return '<button type="button" class="ap-chip" id="ap-phr">' + esc(L('وصّل الساعة', 'Connect watch')) + '</button>';
  const z = hrZone(hr.bpm || 0);
  return '<span class="ap-hrb"><i style="background:' + z[1] + '"></i><b>' + (hr.bpm || '--') + '</b><small>' + esc(L('نبضة/د', 'bpm')) + (hr.bpm ? ' · ' + esc(z[0]) : '') + '</small></span>';
}

/* ---------- تحضير جلسة تمرين من يوم في الجدول ---------- */
function warmSteps() {
  const rt = TENMIN.find((r) => r.id === 'flow') || TENMIN[0];
  const out = [{ kind: 'rest', dur: 5, name: nameOf(rt.moves[0]), label: L('إحماء', 'Warm-up'), cue: pick(rt.moves[0].cue) }];
  rt.moves.forEach((m, i) => out.push({ kind: 'work', dur: 35, name: nameOf(m), label: L('إحماء', 'Warm-up') + ' ' + (i + 1) + '/' + rt.moves.length, cue: pick(m.cue) }));
  return out;
}
function coolSteps() { const rt = Object.assign({}, ALL_ROUTINES[2] || ALL_ROUTINES[0], { hold: 30 }); rt.moves = rt.moves.slice(0, 5); return stretchSteps(rt); }
function daySteps(items, opt) {
  opt = opt || {}; const rest = cfg().rest || 60; const out = [];
  if (opt.warm) warmSteps().forEach((s) => out.push(s));
  const list = items.filter((it) => it.blk || EX_BY_ID[it.id]);
  const groups = [];
  list.forEach((it) => {
    if (it.blk) { groups.push({ blk: it.blk }); return; }
    const g = groups[groups.length - 1];
    if (it.ss && g && g.items) g.items.push(it); else groups.push({ items: [it] });
  });
  let lastG = -1; groups.forEach((g, gi) => { if (g.items) lastG = gi; });
  const nm = (it) => nameOf(EX_BY_ID[it.id].name);
  groups.forEach((g, gi) => {
    if (g.blk === 'warm') { warmSteps().forEach((s) => out.push(s)); return; }
    if (g.blk === 'cool') { coolSteps().forEach((s) => out.push(s)); return; }
    const its = g.items; const n = its.length; const rounds = Math.max(1, Number(its[0].sets) || 3);
    const gname = n === 2 ? L('سوبر سيت', 'Superset') : L('جاينت سيت', 'Giant set');
    const img0 = libThumb(its[0].id);
    const nextG = groups.slice(gi + 1).find((x) => x.items);
    for (let r = 1; r <= rounds; r++) {
      its.forEach((it, k) => {
        const reps = String(it.reps || '10');
        const label = n > 1 ? gname + ' · ' + L('جولة ', 'Round ') + r + '/' + rounds + ' · ' + (k + 1) + '/' + n : L('المجموعة ' + r + ' من ' + rounds, 'Set ' + r + '/' + rounds);
        const cue = L('عدد التكرارات: ', 'Target reps: ') + reps + (k < n - 1 ? ' · ' + L('بعدها مباشرة: ', 'Then straight to: ') + nm(its[k + 1]) : '');
        out.push({ kind: 'work', manual: true, ex: it.id, set: r, sets: rounds, reps: reps, name: nm(it), label: label, cue: cue, img: libThumb(it.id) });
      });
      if (!(gi === lastG && r === rounds)) {
        const nxt = r < rounds ? its.map(nm).join(' + ') : (nextG ? nextG.items.map(nm).join(' + ') : '');
        out.push({ kind: 'rest', dur: rest, ex: its[0].id, name: nxt || nm(its[0]), label: L('راحة، التالي:', 'Rest, next:'), cue: '', img: img0 });
      }
    }
  });
  if (opt.cool) coolSteps().forEach((s) => out.push(s));
  return out;
}
function startDay(items, title, opt) {
  const steps = daySteps(items, opt);
  if (!steps.length) { toast(L('هذا اليوم فارغ', 'This day is empty')); return; }
  startPlayer(steps, { title: title, done: () => { /* السجل بيتسجل تلقائي */ } });
}

/* ---------- المشغّل (بيفضل شغال لو صغّرته) ---------- */
let PL = null;
const sndLbl = () => ({ chime: L('نغمة', 'Chime'), voice: L('نغمة وصوت', 'Voice'), off: L('صامت', 'Muted') }[cfg().snd]);
function startPlayer(steps, opt) {
  PL = { sid: Date.now(), log: {}, steps: steps, i: 0, left: steps[0].dur || 0, paused: false, opt: opt || {}, finished: false, last: Date.now(), active: 0, min: false, sact: 0, cnt: 0, big: !!(opt && opt.big) };
  if (opt && opt.seek > 0) { let acc = 0; for (let k = 0; k < steps.length; k++) { const st = steps[k]; if (st.manual) { PL.i = k; PL.left = 0; break; } const d = st.dur || 0; if (acc + d > opt.seek) { PL.i = k; PL.left = d - (opt.seek - acc); break; } acc += d; } }
  hr.max = 0; hr.sum = 0; hr.n = 0;
  try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then((w) => { wakeLock = w; }).catch(() => {}); } catch (e) { /* تجاهل */ }
  cue(steps[PL.i].kind === 'work' ? 'work' : 'rest');
  clearInterval(playT); playT = setInterval(plTick, 200);
  dockRender(); draw();
}
function stopPlayer() {
  clearInterval(playT); playT = null; try { if (wakeLock) wakeLock.release(); } catch (e) { /* تجاهل */ } wakeLock = null;
  PL = null; dockRender();
}
function finishSession(P) {
  const avg = hr.n ? Math.round(hr.sum / hr.n) : 0;
  P.sum = { sec: Math.round(P.active), avg: avg, max: hr.max, cnt: P.cnt || 0 };
  plus.sessions = plus.sessions || [];
  const done = Object.keys(P.log || {}).map((k) => P.log[k]);
  const vol = Math.round(done.reduce((a, x) => a + x.kg * x.reps, 0));
  const sx = {}; done.forEach((x) => { if (x.ex) sx[x.ex] = (sx[x.ex] || 0) + 1; });
  plus.sessions.unshift({ d: stamp(), t: P.opt.title || '', s: P.sum.sec, avg: avg, max: hr.max, r: P.cnt || 0, vol: vol, sets: done.length, ex: new Set(done.map((x) => x.ex)).size, sx: sx });
  plus.sessions = plus.sessions.slice(0, 150);
  persist();
}
function plNext() {
  const P = PL; if (!P || P.finished) return;
  P.i++;
  if (P.i >= P.steps.length) {
    P.finished = true; clearInterval(playT); try { if (wakeLock) wakeLock.release(); } catch (e) { /* تجاهل */ } wakeLock = null;
    finishSession(P); try { if (P.opt.done) P.opt.done(); } catch (e) { /* تجاهل */ } cue('done');
    if (!P.min) draw(); dockRender(); return;
  }
  const s = P.steps[P.i]; P.left = s.dur || 0; P.sact = 0; cue(s.kind === 'work' ? 'work' : 'rest');
  paintPlayer(); updPlayer(); dockRender();
}
function plTick() {
  const P = PL; if (!P || P.finished) { clearInterval(playT); return; }
  const now = Date.now(); const dt = (now - P.last) / 1000; P.last = now;
  if (P.paused) return;
  P.active += dt; P.sact = (P.sact || 0) + dt;
  const s = P.steps[P.i]; if (s.manual) { if (s.up && s.cap && P.sact >= s.cap) { plNext(); return; } if (s.up) updPlayer(); dockUpdate(); return; }
  const before = Math.ceil(P.left);
  P.left -= dt;
  const after = Math.ceil(P.left);
  if (after !== before && after >= 1 && after <= 3) cue('tick');
  if (P.left <= 0) { P.left = 0; plNext(); } else { updPlayer(); dockUpdate(); }
}
function plPause() { if (!PL || PL.finished) return; PL.paused = !PL.paused; PL.last = Date.now(); paintPlayer(); dockRender(); }
function minimizePlayer() { if (!PL) return; PL.min = true; const ov = document.getElementById('adam-plus'); if (ov) ov.classList.add('hidden'); document.body.classList.remove('ap-lock'); dockRender(); }
function expandPlayer() {
  if (!PL) return; PL.min = false;
  const ov = ensureOverlay(); ov.setAttribute('dir', lang() === 'ar' ? 'rtl' : 'ltr'); ov.classList.remove('hidden'); document.body.classList.add('ap-lock');
  dockRender(); draw();
}
/* ---------- تسجيل المجموعات (التصميم المعتمد 65) ---------- */
function logTarget(P) {
  if (P.ring) return null;
  const s = P.steps[P.i];
  if (s.manual && s.ex) return s;
  if (s.kind === 'rest' && s.ex) { const nx = P.steps.slice(P.i + 1).find((x) => x.kind === 'work'); return nx && nx.ex ? nx : null; }
  return null;
}
const logKey = (s) => s.ex + '#' + s.set;
function prevSet(exId, n) {
  const past = (plus.sets || []).filter((x) => x.ex === exId && x.sid !== (PL && PL.sid));
  if (!past.length) return null;
  const last = past.filter((x) => x.sid === past[0].sid);
  return last.find((x) => x.n === n) || null;
}
const kgTxt = (v) => String(Math.round(v * 100) / 100);
function readNum(v) {
  const t = String(v || '').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٫,]/g, '.').trim();
  return /^\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
}
function paintLog() {
  const P = PL; const s = logTarget(P); if (!s) return;
  const order = []; P.steps.forEach((x) => { if (x.manual && x.ex && order.indexOf(x.ex) < 0) order.push(x.ex); });
  const e = EX_BY_ID[s.ex] || {}; const mus = (e.primaryMuscles || [])[0];
  $('#ap-lsub').textContent = L('التمرين ', 'Exercise ') + (order.indexOf(s.ex) + 1) + L(' من ', ' of ') + order.length + (mus ? ' · ' + tl(MUS, mus) : '');
  $('#ap-lname').textContent = s.name;
  $('#ap-pimg').innerHTML = s.img ? '<img alt="" src="' + esc(s.img) + '" onerror="this.style.display=\'none\'">' : '';
  let h = '<div class="ap-lhead"><span>' + esc(L('المجموعة', 'Set')) + '</span><span>' + esc(L('السابق', 'Last')) + '</span><span>' + esc(L('الوزن كجم', 'Weight kg')) + '</span><span>' + esc(L('العدات', 'Reps')) + '</span><span></span></div>';
  const before = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].slice(0, Math.max(s.sets, s.set));
  before.forEach((n) => {
    const done = P.log[s.ex + '#' + n]; const cur = n === s.set; const prev = prevSet(s.ex, n);
    const lastNow = P.log[s.ex + '#' + (n - 1)];
    const kg = done ? kgTxt(done.kg) : cur ? (lastNow ? kgTxt(lastNow.kg) : prev ? kgTxt(prev.kg) : '') : '';
    const target = /^\d+$/.test(String(s.reps)) ? String(s.reps) : prev ? String(prev.reps) : '';
    const reps = done ? String(done.reps) : cur ? target : '';
    h += '<div class="ap-lrow' + (done ? ' done' : '') + (cur ? ' cur' : '') + '"><b>' + n + '</b><span dir="ltr">' + (prev ? kgTxt(prev.kg) + ' × ' + prev.reps : '—') + '</span>' +
      (cur && !done ? '<input id="ap-lkg" inputmode="decimal" maxlength="6" value="' + esc(kg) + '" placeholder="0" aria-label="' + esc(L('الوزن بالكيلو', 'Weight in kg')) + '"><input id="ap-lreps" inputmode="numeric" maxlength="4" value="' + esc(reps) + '" aria-label="' + esc(L('العدات', 'Reps')) + '">' : '<em>' + esc(kg || '—') + '</em><em>' + esc(reps || '—') + '</em>') +
      '<i>' + (done ? '✓' : '') + '</i></div>';
  });
  $('#ap-lgrid').innerHTML = h;
  const resting = P.steps[P.i].kind === 'rest';
  $('#ap-lrest').hidden = !resting;
  $('#ap-pdone').textContent = L('سجّل المجموعة', 'Log set');
  $('#ap-psnd').textContent = sndLbl(); $('#ap-psnd').classList.toggle('on', cfg().snd !== 'off');
  $('#ap-pvib').textContent = L('اهتزاز', 'Vibrate'); $('#ap-pvib').classList.toggle('on', cfg().vib !== false);
  $('#ap-pmus').classList.toggle('on', musicState() !== 'none');
  const ph = $('#ap-php'); if (ph) { ph.innerHTML = hr.on ? hrHtml() : ''; }
}
function logSet() {
  const P = PL; if (!P) return; const s = logTarget(P); if (!s) return;
  const kgIn = $('#ap-lkg'); const repsIn = $('#ap-lreps'); if (!kgIn || !repsIn) return;
  const kg = kgIn.value.trim() ? readNum(kgIn.value) : 0; const reps = repsIn.value.trim() ? readNum(repsIn.value) : (parseInt(String(s.reps || ''), 10) || 0);
  if (!(kg >= 0 && kg <= 1000)) { toast(L('اكتب الوزن بالكيلو، و0 لوزن الجسم', 'Enter the weight in kg, 0 for bodyweight')); kgIn.focus(); return; }
  if (!(reps >= 0 && reps <= 1000 && (reps >= 1 || !repsIn.value.trim()))) { toast(L('اكتب عدد العدات', 'Enter the reps')); repsIn.focus(); return; }
  const e = EX_BY_ID[s.ex] || {};
  const row = { d: stamp(), sid: P.sid, ex: s.ex, en: (e.name && e.name.en) || '', n: s.set, kg: kg, reps: Math.round(reps) };
  P.log[logKey(s)] = row;
  plus.sets = [row].concat((plus.sets || []).filter((x) => !(x.sid === P.sid && x.ex === s.ex && x.n === s.set))).slice(0, 600);
  persist(); cue('set');
  /* لو اتسجلت أثناء الراحة يبقى المجموعة خلصت: ننط عليها وتبدأ راحتها */
  const at = P.steps.indexOf(s); if (at > P.i) P.i = at;
  plNext();
}
function logBody() {
  const link = musicLinkNow();
  return '<div class="ap-guide ap-player ap-pl2 ap-logger"><h2>' + esc(PL.opt.title || L('تمرين اليوم', "Today's workout")) + '</h2>' +
    '<div class="ap-prow"><p id="ap-lsub"></p><button type="button" class="ap-pill" id="ap-pvideo">' + esc(L('صوّر وحلّل التمرين', 'Film and analyse')) + '</button></div>' +
    '<div class="ap-pimg" id="ap-pimg"></div><h3 id="ap-lname"></h3><div class="ap-lgrid" id="ap-lgrid"></div>' +
    '<p class="ap-lneed">' + esc(L('سجّل الوزن والعدات لتتابع تقدّمك (اختياري)', 'Log weight and reps to track progress (optional)')) + '</p>' +
    '<div class="ap-lrest" id="ap-lrest" hidden><div><small>' + esc(L('وقت الراحة', 'Rest time')) + '</small><b id="ap-psec" dir="ltr">0</b></div><button type="button" data-radj="-15">' + esc(L('-15 ث', '-15 s')) + '</button><button type="button" data-radj="15">' + esc(L('+15 ث', '+15 s')) + '</button><button type="button" id="ap-pskip">' + esc(L('تخطَّ', 'Skip')) + '</button></div>' +
    '<button type="button" class="ap-lmusic" id="ap-pmus"><span>♫</span><b>' + esc(L('الأغاني', 'Music')) + '</b><small>' + esc(link ? L('قائمتك جاهزة', 'Your playlist is ready') : L('اختر قائمتك', 'Pick your playlist')) + '</small></button>' +
    '<div id="ap-php" class="ap-php"></div><div class="ap-bar"><i id="ap-ptot" style="width:0%"></i></div>' +
    '<div class="ap-pbtns ap-pmore"><button type="button" class="ap-chip" id="ap-pmin">' + esc(L('تصغير', 'Minimize')) + '</button><button type="button" class="ap-chip" id="ap-pview">' + esc(L('العداد', 'Timer view')) + '</button><button type="button" class="ap-chip" id="ap-psnd"></button><button type="button" class="ap-chip" id="ap-pvib"></button></div>' +
    '<div class="ap-bottom two"><button type="button" class="ap-btn" id="ap-pdone"></button><button type="button" class="ap-btn ghost" id="ap-pclose">' + esc(L('إنهاء', 'End')) + '</button></div></div>';
}
function bindLog(body) {
  $('#ap-pvideo', body).addEventListener('click', () => { if (PL) PL.min = true; dockRender(); TOOLS_UI.goSec('video'); open('tools'); });
  $('#ap-pmin', body).addEventListener('click', minimizePlayer);
  $('#ap-pclose', body).addEventListener('click', () => { if (window.confirm(L('تنهي التمرين؟', 'End the session?'))) endEarly(); });
  $('#ap-pmus', body).addEventListener('click', () => { musicToggle(); paintPlayer(); });
  $('#ap-psnd', body).addEventListener('click', () => { const o = ['chime', 'voice', 'off']; const c = cfg().snd; plus.set = Object.assign({}, plus.set || {}, { snd: o[(o.indexOf(c) + 1) % 3] }); persist(); paintPlayer(); });
  $('#ap-pvib', body).addEventListener('click', () => { plus.set = Object.assign({}, plus.set || {}, { vib: cfg().vib === false }); persist(); buzz(80); paintPlayer(); });
  $('#ap-pskip', body).addEventListener('click', plNext);
  $$('[data-radj]', body).forEach((b) => b.addEventListener('click', () => { if (!PL) return; PL.left = Math.max(1, PL.left + Number(b.dataset.radj)); updPlayer(); }));
  $('#ap-pdone', body).addEventListener('click', logSet);
}
/* إنهاء بعد تسجيل مجموعات: الجلسة بتتحفظ بدل ما تضيع */
function endEarly() {
  if (PL && Object.keys(PL.log || {}).length) { PL.i = PL.steps.length - 1; plNext(); return; }
  stopPlayer(); draw();
}
function paintPlayer() {
  const P = PL; if (!P || P.finished) return;
  const inLog = !!document.getElementById('ap-lgrid'); const std = !!document.getElementById('ap-pname');
  if (!inLog && !std) return;
  if (inLog !== !!logTarget(P)) { draw(); return; }
  if (inLog) { paintLog(); return; }
  const s = P.steps[P.i]; const nx = P.steps.slice(P.i + 1).find((x) => x.kind === 'work');
  $('#ap-pcount').textContent = (P.i + 1) + ' / ' + P.steps.length;
  const resting = s.kind === 'rest';
  $('#ap-pname').textContent = resting ? L('راحة', 'Rest') : s.name;
  $('#ap-plabel').textContent = resting ? L('التالي: ', 'Next: ') + s.name : (s.label || ''); $('#ap-plabel').className = 'ap-plabel ' + s.kind;
  $('#ap-pcue').textContent = s.manual && !s.up && String(s.cue || '').indexOf('·') < 0 ? '' : (s.cue || '');
  $('#ap-punit').textContent = s.up ? '' : (s.manual ? L('تكرار', 'reps') : L('ثانية', 'seconds'));
  const nxEl = $('#ap-pnext');
  nxEl.style.display = nx ? '' : 'none';
  nxEl.innerHTML = nx ? '<span class="ap-th"><img alt="" src="' + esc(nx.img || 'assets/c/me-avatar.webp') + '"></span><b><small>' + esc(L('التمرين التالي', 'Next')) + '</small>' + esc(nx.name) + '</b><em>' + (nx.manual && !nx.up ? '<bdi dir="ltr">' + esc(nx.reps) + '</bdi> ' + esc(L('تكرار', 'reps')) : '') + '</em>' : '';
  const src = s.img || (resting && nx && nx.img) || '';
  $('#ap-pimg').innerHTML = src ? '<img alt="" src="' + esc(src) + '" onerror="this.style.display=\'none\'">' : '';
  $('#ap-ppause').textContent = P.paused ? L('استئناف', 'Resume') : L('إيقاف مؤقت', 'Pause');
  $('#ap-ppause').style.display = s.manual ? 'none' : '';
  $('#ap-pdone').style.display = s.manual ? '' : 'none'; $('#ap-pdone').textContent = s.up ? L('انتهيت', 'Finished') : L('أنهيت المجموعة', 'Set done');
  const pc = $('#ap-pcnt'); if (pc) { pc.style.display = s.count ? '' : 'none'; pc.textContent = L('+1 جولة', '+1 round') + ' (' + (P.cnt || 0) + ')'; }
  const pg = $('#ap-pbig'); if (pg) { pg.textContent = L('شاشة كبيرة', 'Big screen'); pg.classList.toggle('on', !!P.big); }
  const pl = document.querySelector('.ap-player'); if (pl) pl.classList.toggle('ap-xl', !!P.big);
  $('#ap-psnd').textContent = sndLbl(); $('#ap-psnd').classList.toggle('on', cfg().snd !== 'off');
  $('#ap-pvib').textContent = L('اهتزاز', 'Vibrate'); $('#ap-pvib').classList.toggle('on', cfg().vib !== false);
  $('#ap-pmus').classList.toggle('on', musicState() !== 'none');
  const ph = $('#ap-php'); if (ph) { ph.innerHTML = hrHtml(); const b = $('#ap-phr', ph); if (b) b.addEventListener('click', async () => { await connectHR(); const el = $('#ap-php'); if (el) el.innerHTML = hrHtml(); }); }
}
function updPlayer() {
  const P = PL; if (!P || P.finished || !document.getElementById('ap-psec')) return;
  const s = P.steps[P.i]; const n = P.steps.length;
  if (document.getElementById('ap-lgrid')) {
    if (s.kind === 'rest') $('#ap-psec').textContent = fmtT(Math.max(0, Math.ceil(P.left)));
    $('#ap-ptot').style.width = Math.min(100, (P.i / n) * 100) + '%';
    return;
  }
  if (s.up) { $('#ap-psec').textContent = fmtT(P.sact || 0); $('#ap-pv').setAttribute('stroke-dashoffset', s.cap ? String(276 * (1 - Math.min(1, (P.sact || 0) / s.cap))) : '0'); $('#ap-psec').className = ''; }
  else if (s.manual) { $('#ap-psec').textContent = s.reps; $('#ap-pv').setAttribute('stroke-dashoffset', '0'); $('#ap-psec').className = 'reps'; }
  else { $('#ap-psec').textContent = Math.max(0, Math.ceil(P.left)); $('#ap-psec').className = ''; $('#ap-pv').setAttribute('stroke-dashoffset', String(276 * (1 - Math.max(0, Math.min(1, P.left / (s.dur || 1)))))); }
  $('#ap-ptot').style.width = Math.min(100, ((P.i + (s.manual ? 0 : 1 - Math.max(0, P.left) / (s.dur || 1))) / n) * 100) + '%';
}
/* شاشة «أحسنت! أتممت» (التصميم المعتمد 67) */
function viewDone(body, P) {
  const sm = P.sum || {}; const mins = Math.max(1, Math.round((sm.sec || 0) / 60));
  const work = P.steps.filter((x) => x.kind === 'work');
  const names = []; const pics = [];
  work.forEach((x) => { if (names.indexOf(x.name) < 0) { names.push(x.name); if (x.img && pics.length < 4) pics.push([x.img, x.name]); } });
  const sets = work.filter((x) => x.manual).length;
  const last = (plus.sessions || [])[0];
  const stat = (v, label, hi) => '<div><b' + (hi ? ' class="hi"' : '') + '>' + v + '</b><span>' + esc(label) + '</span></div>';
  const RPE = [[3, 'سهل', 'Easy'], [5, 'مناسب', 'Right'], [7, 'صعب', 'Hard'], [9, 'صعب جدًا', 'Very hard']];
  body.innerHTML = '<div class="ap-guide ap-done"><h2>' + esc(L('أحسنت! أتممت', 'Nice work! Finished')) + '</h2><p>' + esc(L(WEEKDAYS[dayIdx(new Date())][0], WEEKDAYS[dayIdx(new Date())][1]) + (P.opt.title ? ' · ' + P.opt.title : '')) + '</p>' +
    '<img class="ap-tphoto" src="assets/c/plan-hero.webp" alt="">' +
    '<div class="ap-tstats">' + stat(mins, L('دقيقة', 'min'), true) + stat(sets || P.cnt || work.length, sets ? L('مجموعة', 'sets') : P.cnt ? L('جولة', 'rounds') : L('خطوة', 'steps')) + stat(names.length, L('تمارين', 'exercises')) + '</div>' +
    (sm.avg ? '<p class="ap-note">' + esc(L('متوسط النبض ', 'Average heart rate ')) + sm.avg + ' · ' + esc(L('أعلى نبض ', 'Max ')) + sm.max + '</p>' : '') +
    (sm.cnt && sets ? '<p class="ap-note">' + esc(L('عدد الجولات ', 'Rounds completed ')) + sm.cnt + '</p>' : '') +
    '<div class="ap-serv"><b>' + esc(L('كم كان التمرين صعبًا؟', 'How hard was it?')) + '</b></div><div class="ap-daychips">' + chips(RPE.map((r) => [r[0], L(r[1], r[2])]), last && last.rpe ? last.rpe : '', 'rpe') + '</div>' +
    (pics.length ? '<div class="ap-dpics">' + pics.map((x) => '<figure><img src="' + esc(x[0]) + '" alt=""><figcaption>' + esc(x[1]) + '</figcaption></figure>').join('') + '</div>' : '') +
    '</div><div class="ap-bottom two"><button type="button" class="ap-btn" id="ap-pend">' + esc(L('رجوع للتمرين', 'Back to training')) + '</button><button type="button" class="ap-btn ghost" id="ap-phome">' + esc(L('الرئيسية', 'Home')) + '</button></div>';
  $$('[data-rpe]', body).forEach((b) => b.addEventListener('click', () => {
    const x = (plus.sessions || [])[0]; if (!x) return;
    x.rpe = Number(b.dataset.rpe); x.m = Math.max(1, Math.round((x.s || 0) / 60)); x.ld = x.m * x.rpe; persist();
    $$('[data-rpe]', body).forEach((o) => o.classList.toggle('on', o === b)); toast(L('سُجّل في حمل التدريب', 'Added to your training load'));
  }));
  $('#ap-pend', body).addEventListener('click', () => { stopPlayer(); if (curTab === 'tools') open('plan'); else draw(); });
  $('#ap-phome', body).addEventListener('click', () => { stopPlayer(); close(); });
}
function bindView(body) { const b = $('#ap-pview', body); if (b) b.addEventListener('click', () => { PL.ring = !PL.ring; draw(); }); }
function viewPlayer(body) {
  const P = PL;
  const ov0 = body.closest('#adam-plus'); if (ov0) ov0.classList.add('ap-scr', 'ap-focus');
  if (P.finished) { viewDone(body, P); return; }
  if (logTarget(P)) { body.innerHTML = logBody(); bindLog(body); paintLog(); updPlayer(); bindView(body); return; }
  body.innerHTML = '<div class="ap-guide ap-player ap-pl2"><h2 class="ap-pname" id="ap-pname"></h2><p class="ap-plabel" id="ap-plabel"></p>' +
    '<div class="ap-prow"><button type="button" class="ap-pill" id="ap-pvideo">' + esc(L('صوّر وحلّل التمرين', 'Film and analyse')) + '</button><span class="mu" id="ap-pcount" dir="ltr"></span></div>' +
    '<div class="ap-pimg" id="ap-pimg"></div><div id="ap-php" class="ap-php"></div>' +
    '<div class="ap-pring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" class="t"/><circle cx="50" cy="50" r="44" class="v" id="ap-pv" stroke-dasharray="276" stroke-dashoffset="0"/></svg><b id="ap-psec">0</b><span id="ap-punit"></span></div>' +
    '<p class="ap-pcue" id="ap-pcue"></p><div class="ap-bar"><i id="ap-ptot" style="width:0%"></i></div><div class="ap-frow ap-pnx" id="ap-pnext"></div>' +
    '<div class="ap-pbtns ap-pmore"><button type="button" class="ap-chip" id="ap-pmin">' + esc(L('تصغير', 'Minimize')) + '</button><button type="button" class="ap-chip" id="ap-pclose">' + esc(L('إنهاء', 'End')) + '</button>' + (logTarget(Object.assign({}, P, { ring: false })) ? '<button type="button" class="ap-chip" id="ap-pview">' + esc(L('الجدول', 'Table view')) + '</button>' : '') + '<button type="button" class="ap-chip" id="ap-pbig"></button><button type="button" class="ap-chip" id="ap-pmus">' + esc(L('موسيقى', 'Music')) + '</button><button type="button" class="ap-chip" id="ap-psnd"></button><button type="button" class="ap-chip" id="ap-pvib"></button></div></div>' +
    '<div class="ap-bottom two"><button type="button" class="ap-btn" id="ap-pcnt" style="display:none"></button><button type="button" class="ap-btn" id="ap-pdone" style="display:none">' + esc(L('أنهيت المجموعة', 'Set done')) + '</button><button type="button" class="ap-btn" id="ap-ppause"></button><button type="button" class="ap-btn ghost" id="ap-pskip">' + esc(L('تخطَّ', 'Skip')) + '</button></div>';
  $('#ap-pvideo', body).addEventListener('click', () => { if (PL) PL.min = true; dockRender(); TOOLS_UI.goSec('video'); open('tools'); });
  paintPlayer(); updPlayer(); bindView(body);
  $('#ap-pmin', body).addEventListener('click', minimizePlayer);
  $('#ap-pclose', body).addEventListener('click', () => { if (window.confirm(L('تنهي التمرين؟', 'End the session?'))) { stopPlayer(); draw(); } });
  $('#ap-ppause', body).addEventListener('click', plPause);
  $('#ap-pmus', body).addEventListener('click', () => { musicToggle(); paintPlayer(); });
  $('#ap-psnd', body).addEventListener('click', () => { const o = ['chime', 'voice', 'off']; const c = cfg().snd; plus.set = Object.assign({}, plus.set || {}, { snd: o[(o.indexOf(c) + 1) % 3] }); persist(); if (plus.set.snd !== 'off') cue('set'); paintPlayer(); });
  $('#ap-pvib', body).addEventListener('click', () => { plus.set = Object.assign({}, plus.set || {}, { vib: cfg().vib === false }); persist(); buzz(80); paintPlayer(); });
  $('#ap-pskip', body).addEventListener('click', plNext);
  $('#ap-pcnt', body).addEventListener('click', () => { PL.cnt = (PL.cnt || 0) + 1; cue('set'); paintPlayer(); });
  $('#ap-pbig', body).addEventListener('click', () => { PL.big = !PL.big; try { const ov = document.getElementById('adam-plus'); if (PL.big) { if (ov && ov.requestFullscreen && !document.fullscreenElement) ov.requestFullscreen().catch(() => {}); } else if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {}); } catch (e) { /* تجاهل */ } paintPlayer(); });
  $('#ap-pdone', body).addEventListener('click', () => { cue('set'); plNext(); });
}

/* ================================================================ الشريط العايم (تمرين مصغّر + أغاني) */
const PLAYLIST_HOSTS = /^(open\.spotify\.com|spotify\.link|(www\.|m\.|music\.)?youtube\.com|youtu\.be|(play\.)?anghami\.com|(on\.)?soundcloud\.com|music\.apple\.com)$/i;
function plClean(url) { try { const u = new URL(String(url || '').trim()); if (u.protocol !== 'https:' || !PLAYLIST_HOSTS.test(u.hostname)) return ''; return u.href; } catch (e) { return ''; } }
function plEmbed(url) {
  try {
    const u = new URL(url); const h = u.hostname.replace(/^www\./, '');
    if (h === 'open.spotify.com') { const m = u.pathname.match(/\/(playlist|album|track|artist|show|episode)\/([A-Za-z0-9]+)/); if (m) return { src: 'https://open.spotify.com/embed/' + m[1] + '/' + m[2], h: 152 }; }
    if (/(^|\.)youtube\.com$/.test(h) || h === 'youtu.be') {
      const list = u.searchParams.get('list');
      if (list) return { src: 'https://www.youtube.com/embed/videoseries?list=' + encodeURIComponent(list), h: 200 };
      const id = h === 'youtu.be' ? u.pathname.slice(1) : u.searchParams.get('v');
      if (id) return { src: 'https://www.youtube.com/embed/' + encodeURIComponent(id), h: 200 };
    }
    if (/soundcloud\.com$/.test(h)) return { src: 'https://w.soundcloud.com/player/?url=' + encodeURIComponent(url), h: 166 };
  } catch (e) { /* تجاهل */ }
  return null;
}
function coachLink() { const a = document.getElementById('client-playlist'); return a && !a.classList.contains('hidden') ? (a.getAttribute('href') || '') : ''; }
const musicLinkNow = () => plClean((plus.music && plus.music.link) || '') || plClean(coachLink());
let musicOn = 'none'; /* none | open | min */
const musicState = () => musicOn;
function musicToggle() { musicOn = musicOn === 'open' ? 'min' : 'open'; if (musicOn === 'open' && !document.getElementById('apd-frame-wrap')) musicRebuild(); dockRender(); }

function dockEl() {
  let d = document.getElementById('ap-dock'); if (d) return d;
  d = document.createElement('div'); d.id = 'ap-dock'; d.className = 'ap-dock hidden';
  d.innerHTML = '<div class="apd-pill hidden" id="apd-pill"><div class="apd-grip" id="apd-grip"><b id="apd-name"></b><span id="apd-time"></span></div><div class="apd-btns"><button type="button" id="apd-pp"></button><button type="button" id="apd-done"></button><button type="button" id="apd-mus"></button><button type="button" id="apd-open"></button><button type="button" id="apd-x" aria-label="end">&times;</button></div></div><div class="apd-music hidden" id="apd-music"></div>';
  document.body.appendChild(d);
  try { const p = JSON.parse(localStorage.getItem('adamdock') || 'null'); if (p && isFinite(p.x) && isFinite(p.y)) { d.style.left = Math.max(0, Math.min(window.innerWidth - 120, p.x)) + 'px'; d.style.top = Math.max(0, Math.min(window.innerHeight - 60, p.y)) + 'px'; d.style.right = 'auto'; d.style.bottom = 'auto'; } } catch (e) { /* تجاهل */ }
  let drag = null;
  d.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, input, iframe, a')) return;
    const r = d.getBoundingClientRect(); drag = { dx: e.clientX - r.left, dy: e.clientY - r.top, id: e.pointerId };
    try { d.setPointerCapture(e.pointerId); } catch (er) { /* تجاهل */ }
    d.classList.add('drag');
  });
  d.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const w = d.offsetWidth, h = d.offsetHeight;
    const x = Math.max(4, Math.min(window.innerWidth - w - 4, e.clientX - drag.dx)); const y = Math.max(4, Math.min(window.innerHeight - 56, e.clientY - drag.dy));
    d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.right = 'auto'; d.style.bottom = 'auto';
  });
  const end = () => { if (!drag) return; drag = null; d.classList.remove('drag'); try { const r = d.getBoundingClientRect(); localStorage.setItem('adamdock', JSON.stringify({ x: r.left, y: r.top })); } catch (e) { /* تجاهل */ } };
  d.addEventListener('pointerup', end); d.addEventListener('pointercancel', end);
  $('#apd-pp', d).addEventListener('click', plPause);
  $('#apd-done', d).addEventListener('click', () => { cue('set'); plNext(); });
  $('#apd-mus', d).addEventListener('click', musicToggle);
  $('#apd-open', d).addEventListener('click', expandPlayer);
  $('#apd-x', d).addEventListener('click', () => { if (PL && PL.finished) { stopPlayer(); return; } if (window.confirm(L('تنهي التمرين؟', 'End the session?'))) stopPlayer(); });
  return d;
}
function musicRebuild() {
  const box = document.getElementById('apd-music'); if (!box) return;
  const link = musicLinkNow(); const emb = link ? plEmbed(link) : null;
  const wrap = document.getElementById('apd-frame-wrap');
  const prev = wrap ? wrap.getAttribute('data-src') || '' : '';
  if (box.firstChild && prev === ((emb && emb.src) || '') && document.getElementById('apd-link')) return;
  box.innerHTML = '<div class="apd-mh"><b>' + esc(L('أغاني التمرين', 'Workout music')) + '</b><span><button type="button" id="apd-mmin">' + esc(L('تصغير', 'Hide')) + '</button><button type="button" id="apd-mx" aria-label="close">&times;</button></span></div>' +
    '<div id="apd-frame-wrap" data-src="' + esc((emb && emb.src) || '') + '">' + (emb ? '<iframe class="apd-iframe" height="' + emb.h + '" src="' + esc(emb.src) + '" allow="autoplay; encrypted-media; clipboard-write; fullscreen" loading="lazy"></iframe>' : (link ? '<a class="ap-btn small" target="_blank" rel="noopener" href="' + esc(link) + '">' + esc(L('افتح القائمة', 'Open the playlist')) + '</a>' : '<div class="apd-empty">' + esc(L('الصق رابط قائمة من Spotify أو يوتيوب أو أنغامي أو SoundCloud.', 'Paste a playlist link from Spotify, YouTube, Anghami or SoundCloud.')) + '</div>')) + '</div>' +
    '<div class="apd-in"><input id="apd-link" type="url" inputmode="url" placeholder="https://" value="' + esc(link) + '"><button type="button" id="apd-save">' + esc(L('شغّل', 'Play')) + '</button></div>';
  $('#apd-mmin', box).addEventListener('click', () => { musicOn = 'min'; dockRender(); });
  $('#apd-mx', box).addEventListener('click', () => { musicOn = 'none'; box.innerHTML = ''; dockRender(); const tab = document.getElementById('ap-body'); if (tab && curTab === 'music') draw(); });
  $('#apd-save', box).addEventListener('click', () => {
    const v = ($('#apd-link', box).value || '').trim(); const c = plClean(v);
    if (!c) { toast(L('هذا الرابط غير مدعوم. استخدم Spotify أو يوتيوب أو أنغامي أو SoundCloud.', 'Unsupported link. Use Spotify, YouTube, Anghami or SoundCloud.')); return; }
    plus.music = { link: c }; persist(); box.innerHTML = ''; musicRebuild(); dockRender();
  });
}
function dockRender() {
  const d = dockEl(); const pill = $('#apd-pill', d); const mus = $('#apd-music', d);
  const showPill = !!(PL && PL.min);
  pill.classList.toggle('hidden', !showPill);
  mus.classList.toggle('hidden', musicOn === 'none');
  mus.classList.toggle('collapsed', musicOn === 'min');
  const chip = musicOn === 'min' && !showPill;
  d.classList.toggle('hidden', !showPill && musicOn === 'none');
  d.classList.toggle('chip', chip);
  let ch = $('#apd-chip', d);
  if (chip) { if (!ch) { ch = document.createElement('button'); ch.type = 'button'; ch.id = 'apd-chip'; ch.className = 'apd-chip'; ch.addEventListener('click', () => { musicOn = 'open'; dockRender(); }); d.insertBefore(ch, d.firstChild); } ch.textContent = L('الأغاني شغّالة · افتح', 'Music is on · open'); }
  else if (ch) ch.remove();
  if (showPill) {
    $('#apd-pp', d).textContent = PL.paused ? L('استئناف', 'Resume') : L('إيقاف', 'Pause');
    $('#apd-mus', d).textContent = L('موسيقى', 'Music'); $('#apd-mus', d).classList.toggle('on', musicOn !== 'none');
    $('#apd-open', d).textContent = L('فتح', 'Open');
    const fin = PL.finished; const man = !fin && PL.steps[PL.i].manual;
    $('#apd-pp', d).style.display = (fin || man) ? 'none' : ''; $('#apd-done', d).style.display = man ? '' : 'none'; $('#apd-done', d).textContent = PL.steps[PL.i] && PL.steps[PL.i].up ? L('انتهيت', 'Finished') : L('أنهيت المجموعة', 'Set done');
    dockUpdate();
  }
}
function dockUpdate() {
  const d = document.getElementById('ap-dock'); if (!d || !PL || !PL.min) return;
  const n = $('#apd-name', d), t = $('#apd-time', d); if (!n || !t) return;
  if (PL.finished) { n.textContent = L('أحسنت! أتممت التمرين', 'Nice work! Workout finished'); t.textContent = ''; return; }
  const s = PL.steps[PL.i];
  n.textContent = s.name + (s.label ? ' · ' + s.label : '');
  t.textContent = s.up ? fmtT(PL.sact || 0) : s.manual ? s.reps + ' ' + L('تكرار', 'reps') : String(Math.max(0, Math.ceil(PL.left))) + L(' ث', 's');
}

/* ================================================================ الأغاني */
function viewMusic(body) {
  const link = musicLinkNow(); const coach = plClean(coachLink());
  /* شريط الزائر تضيفه دالة العرض العامة فوق كل تبويب، فلا نكرره هنا */
  let h = '';
  h += '<div class="ap-sec"><b>' + esc(L('أغاني التمرين', 'Workout music')) + '</b></div><div class="ap-card"><p class="ap-p">' + esc(L('الصق رابط قائمة أغانٍ من Spotify أو يوتيوب أو أنغامي أو SoundCloud، وستعمل في مشغّل صغير يمكنك تحريكه في الشاشة وتركه يعمل أثناء التنقل أو التمرين.', 'Paste a playlist link from Spotify, YouTube, Anghami or SoundCloud. It plays in a small player you can drag around and leave running while you browse or train.')) + '</p>';
  h += '<div class="apd-in" style="margin:10px 0"><input id="mu-link" type="url" inputmode="url" placeholder="https://" value="' + esc((plus.music && plus.music.link) || '') + '"><button type="button" id="mu-save">' + esc(L('احفظ وشغّل', 'Save and play')) + '</button></div>';
  h += '<div class="ap-actions">' + (link ? '<button type="button" class="ap-btn" id="mu-play">' + esc(L('شغّل المشغّل', 'Open player')) + '</button>' : '') + (coach && coach !== link ? '<button type="button" class="ap-btn ghost" id="mu-coach">' + esc(L('استخدم قائمة مدربك', 'Use my coach playlist')) + '</button>' : '') + (plus.music && plus.music.link ? '<button type="button" class="ap-btn ghost danger" id="mu-clear">' + esc(L('احذف الرابط', 'Remove link')) + '</button>' : '') + '</div></div>';
  const mood = sub.mmood || 'all';
  h += '<div class="ap-sec"><b>' + esc(L('قوائم جاهزة', 'Ready playlists')) + '</b><span>' + esc(L('اضغط على قائمة لتعمل فورًا', 'tap one to play')) + '</span></div><div class="ap-card">' + chips(MUSIC_MOODS.map((m) => [m[0], L(m[1], m[2])]), mood, 'mmood');
  h += MUSIC_LISTS.filter((x) => mood === 'all' || x.mood === mood).map((x) => '<div class="ap-row" style="margin-top:8px"><b>' + esc(L(x.ar, x.en)) + '</b><span class="mu">' + esc(x.url.indexOf('youtube') !== -1 ? 'YouTube' : 'Spotify') + '</span><button type="button" class="ap-btn small' + (link === x.url ? '' : ' ghost') + '" data-mplay="' + esc(x.id) + '">' + esc(link === x.url ? L('قيد التشغيل', 'Playing') : L('شغّل', 'Play')) + '</button></div>').join('');
  h += '<div class="ap-note">' + esc(L('هذه القوائم عامة من أصحابها، وقد يحذفها صاحبها أو يغيرها. إن لم تعمل قائمة فجرّب غيرها أو الصق رابطك. سبوتيفاي دون تسجيل دخول يشغّل مقاطع قصيرة.', 'These are public playlists owned by others and may change or disappear. If one does not play, try another or paste your own link. Spotify without sign-in plays short previews.')) + '</div></div>';
  h += '<div class="ap-sec"><b>' + esc(L('أحضر رابط قائمة', 'Get a playlist link')) + '</b></div><div class="ap-card"><div class="ap-chips"><a class="ap-chip" target="_blank" rel="noopener" href="https://open.spotify.com/">Spotify</a><a class="ap-chip" target="_blank" rel="noopener" href="https://music.youtube.com/">YouTube Music</a><a class="ap-chip" target="_blank" rel="noopener" href="https://play.anghami.com/">Anghami</a><a class="ap-chip" target="_blank" rel="noopener" href="https://soundcloud.com/">SoundCloud</a></div>';
  h += '<div class="ap-step"><div class="ap-wk">1</div><div class="ap-st"><span class="ap-p">' + esc(L('افتح التطبيق واختر قائمة تمرين.', 'Open the app and pick a workout playlist.')) + '</span></div></div>';
  h += '<div class="ap-step"><div class="ap-wk">2</div><div class="ap-st"><span class="ap-p">' + esc(L('اضغط مشاركة ثم نسخ الرابط.', 'Tap Share, then Copy link.')) + '</span></div></div>';
  h += '<div class="ap-step"><div class="ap-wk">3</div><div class="ap-st"><span class="ap-p">' + esc(L('الصقه في الأعلى واضغط "احفظ وشغّل".', 'Paste it above and tap "Save and play".')) + '</span></div></div>';
  h += '<div class="ap-note">' + esc(L('تُشغَّل الأغاني من خدمتها نفسها (يلزم حسابك فيها). أحيانًا يوقفها الهاتف عند قفل الشاشة. ADAM لا يخزّن أي أغانٍ.', 'Songs play from their own service (you need your account there). Phones sometimes pause them when the screen locks. ADAM does not store any songs.')) + '</div></div>';
  body.innerHTML = h;
  wireGuest(body);
  const save = (v) => { const c = plClean(v); if (!c) { toast(L('هذا الرابط غير مدعوم. استخدم Spotify أو يوتيوب أو أنغامي أو SoundCloud.', 'Unsupported link. Use Spotify, YouTube, Anghami or SoundCloud.')); return; } plus.music = { link: c }; persist(); const box = document.getElementById('apd-music'); if (box) box.innerHTML = ''; musicOn = 'open'; musicRebuild(); dockRender(); draw(); };
  $$('[data-mmood]', body).forEach((x) => x.addEventListener('click', () => { sub.mmood = x.dataset.mmood; draw(); }));
  $$('[data-mplay]', body).forEach((x) => x.addEventListener('click', () => { const it = MUSIC_LISTS.find((m) => m.id === x.dataset.mplay); if (it) save(it.url); }));
  $('#mu-save', body).addEventListener('click', () => save($('#mu-link', body).value));
  const pl = $('#mu-play', body); if (pl) pl.addEventListener('click', () => { musicOn = 'open'; musicRebuild(); dockRender(); });
  const co = $('#mu-coach', body); if (co) co.addEventListener('click', () => save(coach));
  const cl = $('#mu-clear', body); if (cl) cl.addEventListener('click', () => { plus.music = null; persist(); const box = document.getElementById('apd-music'); if (box) box.innerHTML = ''; musicOn = 'none'; dockRender(); draw(); });
}

/* ================================================================ الإطالة */
function stretchStreak() {
  const days = (plus.stretch && plus.stretch.days) || {}; let n = 0, d = stamp();
  if (!days[d]) d = addDays(d, -1);
  while (days[d]) { n++; d = addDays(d, -1); }
  return n;
}
function viewStretch(body) {
  const days = (plus.stretch && plus.stretch.days) || {};
  const ws = weekStart();
  if (sub.openR) return viewStretchDetail(body, ALL_ROUTINES.find((r) => r.id === sub.openR));
  /* شبكة صور الروتينات (75) */
  const fem = !!(window.__adamFem && window.__adamFem());
  const SHOT = { off_unwind: ['فك القعدة', 'Desk unwind'], off_break: ['إطالة البريك', 'Break stretch'], off_chair: ['قوة على الكرسي', 'Chair strength'], off_eyes: ['العين والرسغ', 'Eyes and wrists'], full10: ['الجسم كله', 'Full body'], desk5: ['المكتب', 'Desk'], legs6: ['الرجلين', 'Legs'], chest5: ['الصدر', 'Chest'], back6: ['أسفل الظهر', 'Lower back'], neck4: ['الرقبة', 'Neck'], hips8: ['الوركين', 'Hips'], shoulder6: ['الكتف', 'Shoulders'] };
  const OTHER = { morning5: 'ad-sec-warmup', upper7: 'ad-cat-warmup', lower8: 'ad-cat-mobility', yoga8: 'ad-sp-yoga', bed6: 'ad-cat-rehab' };
  const CHIPS = [['all', 'الكل', 'All', null], ['full', 'الجسم كله', 'Full body', ['full10', 'yoga8', 'morning5']], ['desk', 'المكتب', 'Desk', OFFICE_IDS.concat(['desk5', 'neck4', 'shoulder6'])], ['run', 'بعد الجري', 'After a run', ['legs6', 'lower8', 'hips8']], ['bed', 'قبل النوم', 'Before bed', ['bed6', 'back6']]];
  const f = sub.sf || 'all';
  const keep = CHIPS.find((c) => c[0] === f)[3];
  const order = Object.keys(SHOT);
  const rank = (r) => (order.indexOf(r.id) + 1) || 99;
  const list = ALL_ROUTINES.filter((r) => !keep || keep.indexOf(r.id) > -1).slice().sort((a, b) => rank(a) - rank(b));
  const src = (r) => OFFICE_IDS.indexOf(r.id) > -1 ? 'assets/office/' + r.id + '.webp' : SHOT[r.id] ? 'assets/c/st-' + r.id + (fem ? '-f' : '') + '.webp' : 'adam-images/' + (OTHER[r.id] || 'ad-sec-flexibility') + '.jpg';
  let h = '<div class="ap-guide"><h2>' + esc(L('الإطالة', 'Stretching')) + '</h2><p>' + esc(fem ? L('اختاري روتينًا.', 'Choose a routine.') : L('اختر روتينًا.', 'Choose a routine.')) + '</p></div>';
  h += '<div class="abd-chips">' + CHIPS.map((c) => '<button type="button" class="' + (f === c[0] ? 'on' : '') + '" data-sf="' + c[0] + '">' + esc(L(c[1], c[2])) + '</button>').join('') + '</div>';
  h += '<div class="ap-stgrid">' + list.map((r) => '<button type="button" data-ropen="' + r.id + '"><img src="' + src(r) + '" alt="" aria-hidden="true" loading="lazy" decoding="async"><span>' + esc(SHOT[r.id] ? L(SHOT[r.id][0], SHOT[r.id][1]) : L(r.ar, r.en)) + ' · ' + r.min + ' ' + esc(L('د', 'min')) + '</span></button>').join('') + '</div>';
  h += '<div class="ap-card"><div class="ap-row"><b>' + esc(L('أسبوعك', 'Your week')) + '</b><span class="mu">' + esc(L('سلسلة: ', 'Streak: ') + stretchStreak()) + '</span></div><div class="ap-wdots">';
  for (let i = 0; i < 7; i++) { const dt = addDays(ws, i); h += '<div class="' + (days[dt] ? 'on' : '') + (dt === stamp() ? ' td' : '') + '"><i></i><small>' + esc(L(SHORT_AR[i], WEEKDAYS[i][1].slice(0, 3))) + '</small></div>'; }
  h += '</div></div>';
  h += '<div class="ap-note">' + esc(L('تمدّد حتى تشعر بشد خفيف لا بألم، ولا تقفز في الحركة. إن كانت لديك إصابة أو ألم مستمر، فاستشر أخصائي تأهيل أولًا.', 'Stretch to a mild pull, never pain, and do not bounce. If you have an injury or ongoing pain, check with a rehab specialist first.')) + '</div><div class="ap-actions"><button type="button" class="ap-btn ghost" id="ap-sask">' + esc(L('اسأل أخصائي', 'Ask a specialist')) + '</button></div>';
  body.innerHTML = h;
  const ovs = body.closest('#adam-plus'); if (ovs) ovs.classList.add('ap-focus');
  $$('[data-sf]', body).forEach((b) => b.addEventListener('click', () => { sub.sf = b.dataset.sf; draw(); }));
  $$('[data-ropen]', body).forEach((b) => b.addEventListener('click', () => { sub.openR = b.dataset.ropen; draw(); }));
  $('#ap-sask', body).addEventListener('click', () => consult(L('إطالة ومرونة', 'stretching and flexibility')));
  loadLib();
}
async function viewStretchDetail(body, r) {
  if (!r) { sub.openR = ''; return viewStretch(body); }
  await loadLib();
  let h = '<button type="button" class="ap-back" id="ap-back">' + esc(L('رجوع', 'Back')) + '</button><div class="ap-sec"><b>' + esc(L(r.ar, r.en)) + '</b><span>' + esc(pick(r.sub)) + '</span></div><div class="ap-card">';
  r.moves.forEach((k, i) => { const m = ALL_MOVES[k]; const img = m.img || libThumb(m.lib); h += '<div class="ap-ex ap-exrow">' + (img ? '<img class="ap-th" alt="" loading="lazy" src="' + esc(img) + '">' : '<span class="ap-th ap-num">' + (i + 1) + '</span>') + '<span class="ap-exn"><b>' + esc(nameOf(m)) + (m.sides ? ' <small>(' + esc(L('الجانبين', 'both sides')) + ')</small>' : '') + '</b><small>' + esc(pick(m.cue)) + '</small></span></div>'; });
  h += '</div><div class="ap-actions"><button type="button" class="ap-btn" id="ap-rgo">' + esc(L('ابدأ بالمؤقّت', 'Start with timer')) + '</button></div>';
  body.innerHTML = h;
  $('#ap-back', body).addEventListener('click', () => { sub.openR = ''; draw(); });
  $('#ap-rgo', body).addEventListener('click', () => startPlayer(stretchSteps(r), { title: L(r.ar, r.en), done: markStretchDone }));
}

/* ================================================================ محطات + جروب + جلسة جماعية بلينك */
const CIRC_PRE = [
  { id: 'p_full', pre: true, name: { ar: 'محطات جسم كامل (وزن الجسم)', en: 'Full-body stations (bodyweight)' }, work: 40, rest: 20, rounds: 3, rrest: 60,
    st: [{ n: { ar: 'سكوات', en: 'Squats' } }, { n: { ar: 'ضغط', en: 'Push-ups' } }, { n: { ar: 'قفز جاك', en: 'Jumping jacks' } }, { n: { ar: 'اندفاع بالتبادل', en: 'Alternating lunges' } }, { n: { ar: 'بلانك', en: 'Plank' } }, { n: { ar: 'تسلّق الجبل', en: 'Mountain climbers' } }, { n: { ar: 'جسر الأرداف', en: 'Glute bridge' } }, { n: { ar: 'بيربي', en: 'Burpees' } }] },
  { id: 'p_cardio', pre: true, name: { ar: 'كارديو جماعي', en: 'Group cardio' }, work: 45, rest: 15, rounds: 4, rrest: 60,
    st: [{ n: { ar: 'ركبة عالية', en: 'High knees' } }, { n: { ar: 'ركل الأرداف', en: 'Butt kicks' } }, { n: { ar: 'قفز جانبي (سكيتر)', en: 'Skater jumps' } }, { n: { ar: 'ملاكمة في الهواء', en: 'Shadow boxing' } }, { n: { ar: 'قفز الحبل', en: 'Jump rope' } }, { n: { ar: 'خطوات سريعة', en: 'Fast feet' } }] },
  { id: 'p_gym', pre: true, name: { ar: 'محطات جيم', en: 'Gym stations' }, work: 45, rest: 15, rounds: 3, rrest: 90,
    st: [{ n: { ar: 'ضغط دمبل', en: 'Dumbbell press' } }, { n: { ar: 'سحب كابل', en: 'Cable row' } }, { n: { ar: 'سكوات جوبلت', en: 'Goblet squat' } }, { n: { ar: 'رفرفة جانبي', en: 'Lateral raise' } }, { n: { ar: 'رومانيان ديدلفت', en: 'Romanian deadlift' } }, { n: { ar: 'تجديف ماكينة', en: 'Rowing machine' } }] }
];
CIRC_PRE.push(...CIRC_EXTRA);
const stName = (st) => (st && typeof st.n === 'object' ? nameOf(st.n) : (st && st.n) || '');
const fmtT = (sec) => { sec = Math.max(0, Math.round(sec)); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); };
const totSec = (steps) => steps.reduce((a, x) => a + (x.dur || 0), 0);
function circSteps(c) {
  const out = []; const n = c.st.length; const work = Math.max(5, Number(c.work) || 40), rest = Math.max(0, Number(c.rest) || 0), rounds = Math.max(1, Number(c.rounds) || 1), rrest = Math.max(0, Number(c.rrest) || 0);
  for (let r = 1; r <= rounds; r++) {
    c.st.forEach((st, k) => {
      const nx = k < n - 1 ? stName(c.st[k + 1]) : (r < rounds ? stName(c.st[0]) : '');
      out.push({ kind: 'work', dur: work, name: stName(st), label: L('جولة ', 'Round ') + r + '/' + rounds + ' · ' + L('محطة ', 'Station ') + (k + 1) + '/' + n, cue: nx ? L('بعدها: ', 'Next: ') + nx : L('آخر محطة', 'Last station'), img: st.id ? libThumb(st.id) : '' });
      const lastSt = k === n - 1;
      if (!lastSt && rest > 0) out.push({ kind: 'rest', dur: rest, name: stName(c.st[k + 1]), label: L('راحة، المحطة التالية:', 'Rest, next station:'), cue: '', img: '' });
      if (lastSt && r < rounds && rrest > 0) out.push({ kind: 'rest', dur: rrest, name: stName(c.st[0]), label: L('راحة بين الجولات، وبعدها:', 'Round break, then:'), cue: '', img: '' });
    });
  }
  return out;
}
function tmSteps(t) {
  const out = []; const txt = String(t.text || '').trim();
  if (t.kind === 'tabata' || t.kind === 'intervals') {
    const rounds = Math.max(1, Number(t.rounds) || 8), work = Math.max(5, Number(t.work) || 20), rest = Math.max(0, Number(t.rest) || 10);
    for (let r = 1; r <= rounds; r++) {
      out.push({ kind: 'work', dur: work, name: txt || (t.kind === 'tabata' ? 'Tabata' : L('عمل', 'Work')), label: L('جولة ', 'Round ') + r + '/' + rounds, cue: '' });
      if (rest > 0 && r < rounds) out.push({ kind: 'rest', dur: rest, name: txt || (t.kind === 'tabata' ? 'Tabata' : L('عمل', 'Work')), label: L('راحة', 'Rest'), cue: '' });
    }
  } else if (t.kind === 'emom') {
    const mins = Math.max(1, Number(t.mins) || 10);
    for (let m = 1; m <= mins; m++) out.push({ kind: 'work', dur: 60, name: 'EMOM', label: L('الدقيقة ', 'Minute ') + m + '/' + mins, cue: txt });
  } else if (t.kind === 'amrap') {
    const mins = Math.max(1, Number(t.mins) || 12);
    out.push({ kind: 'work', dur: mins * 60, count: true, name: 'AMRAP', label: L('أكبر عدد جولات في ', 'As many rounds as possible in ') + mins + L(' دقيقة', ' min'), cue: txt });
  } else if (t.kind === 'fortime') {
    const cap = Math.max(0, Number(t.mins) || 0) * 60;
    out.push({ kind: 'work', manual: true, up: true, cap: cap, reps: '', name: 'For Time', label: cap ? L('الحد الأقصى ', 'Time cap ') + fmtT(cap) : L('أسرع وقت', 'Fastest time'), cue: txt });
  }
  return out;
}
function grpEncode(title, steps, t0) {
  const o = { v: 1, n: String(title || '').slice(0, 60), t: t0, s: steps.filter((x) => !x.manual).map((x) => [x.kind === 'work' ? 1 : 0, Math.round(x.dur || 1), String(x.name || '').slice(0, 50), String(x.label || '').slice(0, 70), String(x.cue || '').slice(0, 200), x.count ? 1 : 0]) };
  const bytes = new TextEncoder().encode(JSON.stringify(o)); let bin = ''; bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function grpDecode(q) {
  try {
    const b64 = String(q || '').replace(/-/g, '+').replace(/_/g, '/'); const bin = atob(b64);
    const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
    if (!o || o.v !== 1 || !Array.isArray(o.s) || !o.s.length || o.s.length > 300) return null;
    const steps = o.s.map((r) => ({ kind: r[0] ? 'work' : 'rest', dur: Math.max(1, Math.min(7200, Number(r[1]) || 1)), name: String(r[2] || '').slice(0, 50), label: String(r[3] || '').slice(0, 70), cue: String(r[4] || '').slice(0, 200), count: !!r[5] }));
    return { title: String(o.n || '').slice(0, 60), steps: steps, t0: Number(o.t) || 0 };
  } catch (e) { return null; }
}
function takeGrp() {
  let q = ''; try { q = window.__adamgrp || sessionStorage.getItem('adamgrp') || ''; sessionStorage.removeItem('adamgrp'); } catch (e) { q = window.__adamgrp || ''; }
  window.__adamgrp = '';
  return q ? grpDecode(q) : null;
}
function circMy() { plus.circ = plus.circ || { list: [] }; return plus.circ.list; }
function circInfo(c) { const st = circSteps(c); return c.st.length + L(' محطة · ', ' stations · ') + c.work + L('ث عمل / ', 's work / ') + c.rest + L('ث راحة · ', 's rest · ') + c.rounds + L(' جولات · حوالي ', ' rounds · about ') + Math.max(1, Math.round(totSec(st) / 60)) + L(' د', ' min'); }
async function startSteps(steps, title, opt) { await loadLib(); try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.resume) actx.resume(); } catch (e) { /* تجاهل */ } startPlayer(steps, Object.assign({ title: title }, opt || {})); }

/* صور ADAM لمحطات الجاهزة وتايمرات المجموعات */
const CPIC = ['ad-cat-functional', 'ad-cat-conditioning', 'ad-sec-main', 'ad-cat-crossfit', 'ad-eq-battlerope', 'ad-eq-kettlebells', 'ad-cat-athletic', 'ad-eq-sled'];
const TMPIC = { tabata: 'ad-cat-conditioning', emom: 'ad-eq-kettlebells', amrap: 'ad-eq-wallball', fortime: 'ad-eq-rower', intervals: 'ad-eq-assaultbike' };
function viewCirc(body) {
  if (sub.join) return viewJoin(body);
  if (sub.share) return viewShare(body);
  if (sub.cedit) return viewCircEdit(body);
  if (sub.tm) return viewTimerCfg(body);
  const mine = circMy();
  const card = (c) => '<div class="ap-card"><div class="ap-row"><b>' + esc(typeof c.name === 'object' ? nameOf(c.name) : c.name) + '</b></div><small class="mu">' + esc(circInfo(c)) + '</small><div class="ap-actions"><button type="button" class="ap-btn small" data-crun="' + esc(c.id) + '">' + esc(L('ابدأ', 'Start')) + '</button><button type="button" class="ap-btn small ghost" data-cedit="' + esc(c.id) + '">' + esc(c.pre ? L('انسخ وعدّل', 'Copy and edit') : L('عدّل', 'Edit')) + '</button><button type="button" class="ap-btn small ghost" data-cshare="' + esc(c.id) + '">' + esc(L('أرسل إلى المجموعة', 'Send to group')) + '</button></div></div>';
  /* شاشة 74: المحطات الأولى على الصورة، ثم المؤقّتات، ثم زر الإنشاء */
  const top = CIRC_PRE[0];
  const chip = (attr, label, on) => '<button type="button"' + (on ? ' class="on"' : '') + ' ' + attr + '>' + esc(label) + '</button>';
  const trow = (attr, img, name, subline) => '<button type="button" class="ap-chrow" ' + attr + '><img src="' + img + '" alt="" aria-hidden="true" loading="lazy"><span><b>' + esc(name) + '</b><small>' + esc(subline) + '</small></span></button>';
  let h = '<div class="ap-guide"><h2>' + esc(L('المحطات والمجموعات', 'Stations and sets')) + '</h2><p>' + esc(L('كل محطة بوقت شغل وراحة.', 'Each station has work and rest time.')) + '</p></div>';
  h += '<div class="ap-circhero"><img src="assets/c/circ-hero.webp" alt="" aria-hidden="true"><div><b>' + esc(L('محطات الجسم كله', 'Full-body stations')) + '</b><small>' + esc(top.st.length + L(' محطات · ', ' stations · ') + top.work + L(' ثانية شغل', 's work')) + '</small></div></div>';
  h += '<div class="abd-chips">' + chip('data-crun="' + top.id + '"', L('ابدأ', 'Start'), true) + chip('data-cedit="' + top.id + '"', L('انسخ', 'Copy')) + chip('data-cshare="' + top.id + '"', L('أرسل للمجموعة', 'Send to group')) + '</div>';
  h += '<div class="ap-chrows">' + [['tabata', 'Tabata', L('20 ثانية شغل و10 راحة، 8 مرات', '20 s work, 10 s rest, 8 times')], ['emom', 'EMOM', L('مجموعة مع بداية كل دقيقة', 'a set at the start of every minute')], ['amrap', 'AMRAP', L('أكبر عدد جولات في وقت محدد', 'most rounds in a set time')], ['fortime', 'For Time', L('أنهِ العدد كله بأسرع وقت', 'finish all reps as fast as you can')]].map((t) => trow('data-tm="' + t[0] + '"', 'assets/c/circ-' + t[0] + '.webp', t[1], t[2])).join('') + trow('data-tm="intervals"', 'adam-images/' + TMPIC.intervals + '.jpg', L('فترات مخصصة', 'Custom intervals'), L('عمل وراحة وجولات', 'work, rest, rounds')) + '</div>';
  h += '<div class="ap-actions ap-chgo"><button type="button" class="ap-btn" id="ap-cnew">' + esc(L('+ أنشئ محطات جديدة', '+ Build new stations')) + '</button></div>';
  if (mine.length) h += '<b class="bc-h">' + esc(L('محطاتي', 'My stations')) + '</b>' + mine.map(card).join('');
  h += '<b class="bc-h">' + esc(L('محطات جاهزة', 'Ready-made stations')) + '</b>' + CIRC_PRE.slice(1).map((c, i) => card(c).replace('<div class="ap-card">', '<div class="ap-card"><img class="ap-rart" src="adam-images/' + CPIC[(i + 1) % CPIC.length] + '.jpg" alt="" aria-hidden="true" loading="lazy" decoding="async">')).join('');
  h += '<div class="ap-sec"><b>' + esc(L('دليل المصطلحات للمبتدئين', 'Beginner glossary')) + '</b><span>' + esc(L('اضغط على أي مصطلح لا تعرفه لترى شرحه', 'tap any term to read it')) + '</span></div>';
  ['circuit', 'tabata', 'emom', 'amrap', 'fortime', 'chipper', 'hyrox', 'intervals', 'group'].forEach((gk) => { h += guideHtml(gk, false); });
  h += '<div class="ap-actions"><button type="button" class="ap-btn ghost" id="ap-cjoin">' + esc(L('لدي رابط جلسة جماعية', 'I have a group session link')) + '</button></div>';
  h += '<div class="ap-note">' + esc(L('الجلسة الجماعية: ينشئ المدرب رابطًا بوقت بداية، ويفتحه كل شخص على هاتفه فيعمل المؤقت عند الجميع في اللحظة نفسها. لا يُخزَّن شيء على أي خادم.', 'Group session: the coach makes a link with a start time; everyone opens it and the timer runs in sync on every phone. Nothing is stored on a server.')) + '</div>';
  body.innerHTML = h;
  const ovc = body.closest('#adam-plus'); if (ovc) ovc.classList.add('ap-focus');
  const find = (id) => circMy().find((x) => x.id === id) || CIRC_PRE.find((x) => x.id === id);
  $$('[data-crun]', body).forEach((b) => b.addEventListener('click', async () => { const c = find(b.dataset.crun); await loadLib(); startSteps(circSteps(c), typeof c.name === 'object' ? nameOf(c.name) : c.name, {}); }));
  $$('[data-cedit]', body).forEach((b) => b.addEventListener('click', () => { const c = find(b.dataset.cedit); sub.cedit = JSON.parse(JSON.stringify(c)); if (c.pre) { sub.cedit.id = 'c' + Date.now(); sub.cedit.pre = false; sub.cedit.name = nameOf(c.name); sub.cedit.isNew = true; } draw(); }));
  $$('[data-cshare]', body).forEach((b) => b.addEventListener('click', async () => { const c = find(b.dataset.cshare); await loadLib(); sub.share = { steps: circSteps(c), title: typeof c.name === 'object' ? nameOf(c.name) : c.name, mins: 2 }; draw(); }));
  $('#ap-cnew', body).addEventListener('click', () => { sub.cedit = { id: 'c' + Date.now(), name: '', work: 40, rest: 20, rounds: 3, rrest: 60, st: [], isNew: true }; draw(); });
  $$('[data-tm]', body).forEach((b) => b.addEventListener('click', () => { const k = b.dataset.tm; sub.tm = { kind: k, work: k === 'tabata' ? 20 : 40, rest: k === 'tabata' ? 10 : 20, rounds: k === 'tabata' ? 8 : 5, mins: k === 'emom' ? 10 : k === 'amrap' ? 12 : 0, text: '', big: true }; draw(); }));
  $('#ap-cjoin', body).addEventListener('click', () => { const v = window.prompt(L('الصق رابط الجلسة', 'Paste the session link'), ''); if (!v) return; let q = ''; try { q = new URL(v.trim()).searchParams.get('grp') || ''; } catch (e) { q = v.trim(); } const g = grpDecode(q); if (!g) { toast(L('الرابط غير صحيح', 'Invalid link')); return; } sub.join = g; draw(); });
  loadLib();
}
function viewCircEdit(body) {
  const c = sub.cedit; const n = c.st.length;
  let h = '<button type="button" class="ap-back" id="ap-back">' + esc(L('رجوع', 'Back')) + '</button><div class="ap-card ap-form">';
  h += '<label>' + esc(L('اسم التمرين', 'Workout name')) + '<input id="ce-name" type="text" maxlength="50" value="' + esc(c.name) + '"></label>';
  h += '<div class="ap-three"><label>' + esc(L('عمل (ث)', 'Work (s)')) + '<input id="ce-work" type="number" min="5" max="600" value="' + c.work + '"></label><label>' + esc(L('راحة (ث)', 'Rest (s)')) + '<input id="ce-rest" type="number" min="0" max="300" value="' + c.rest + '"></label><label>' + esc(L('جولات', 'Rounds')) + '<input id="ce-rounds" type="number" min="1" max="20" value="' + c.rounds + '"></label></div>';
  h += '<label>' + esc(L('راحة بين الجولات (ث)', 'Rest between rounds (s)')) + '<input id="ce-rrest" type="number" min="0" max="600" value="' + c.rrest + '"></label></div>';
  h += '<div class="ap-sec"><b>' + esc(L('المحطات', 'Stations')) + '</b><span>' + n + '</span></div><div class="ap-card">';
  if (!n) h += '<div class="ap-note" style="margin:0">' + esc(L('أضف أول محطة من الأسفل.', 'Add your first station below.')) + '</div>';
  c.st.forEach((st, i) => { h += '<div class="ap-exrow ap-mrow"><span class="ap-mord"><button type="button" data-cup="' + i + '"' + (i === 0 ? ' disabled' : '') + '>&#8593;</button><button type="button" data-cdn="' + i + '"' + (i === n - 1 ? ' disabled' : '') + '>&#8595;</button></span><span class="ap-exn" style="flex:1;min-width:0">' + (i + 1) + '. ' + esc(stName(st)) + '</span><button type="button" class="ap-btn small danger" data-cdel="' + i + '">×</button></div>'; });
  h += '</div><div class="ap-sec"><b>' + esc(L('أضف محطة', 'Add a station')) + '</b></div>';
  h += '<div class="ap-row" style="gap:8px"><input type="text" id="ce-free" maxlength="40" placeholder="' + esc(L('اكتب اسم المحطة (مثال: تجديف)', 'Type a station name (e.g. Rowing)')) + '" style="flex:1;margin:0"><button type="button" class="ap-btn small" id="ce-addfree">' + esc(L('أضف', 'Add')) + '</button></div>';
  h += '<input type="text" id="ce-search" placeholder="' + esc(L('أو ابحث في مكتبة التمارين...', 'Or search the exercise library...')) + '"><div id="ce-res"></div>';
  h += '<div class="ap-actions" style="margin-top:12px"><button type="button" class="ap-btn" id="ce-save">' + esc(L('احفظ', 'Save')) + '</button><button type="button" class="ap-btn ghost" id="ce-run">' + esc(L('احفظ وابدأ', 'Save and start')) + '</button></div>';
  if (!c.isNew) h += '<div class="ap-row" style="margin-top:12px"><button type="button" class="ap-btn small danger" id="ce-del">' + esc(L('احذف المحطات هذه', 'Delete these stations')) + '</button></div>';
  body.innerHTML = h;
  const rd = () => { c.name = ($('#ce-name', body).value || '').trim().slice(0, 50); c.work = Math.max(5, Math.min(600, Number($('#ce-work', body).value) || 40)); c.rest = Math.max(0, Math.min(300, Number($('#ce-rest', body).value) || 0)); c.rounds = Math.max(1, Math.min(20, Number($('#ce-rounds', body).value) || 1)); c.rrest = Math.max(0, Math.min(600, Number($('#ce-rrest', body).value) || 0)); };
  const rr = () => { rd(); draw(); };
  $('#ap-back', body).addEventListener('click', () => { sub.cedit = null; draw(); });
  $$('[data-cup]', body).forEach((b) => b.addEventListener('click', () => { rd(); const i = Number(b.dataset.cup); const t = c.st[i]; c.st[i] = c.st[i - 1]; c.st[i - 1] = t; draw(); }));
  $$('[data-cdn]', body).forEach((b) => b.addEventListener('click', () => { rd(); const i = Number(b.dataset.cdn); const t = c.st[i]; c.st[i] = c.st[i + 1]; c.st[i + 1] = t; draw(); }));
  $$('[data-cdel]', body).forEach((b) => b.addEventListener('click', () => { rd(); c.st.splice(Number(b.dataset.cdel), 1); draw(); }));
  const addSt = (st) => { if (c.st.length >= 30) { toast(L('أقصى عدد 30 محطة', 'Max 30 stations')); return; } rd(); c.st.push(st); draw(); };
  $('#ce-addfree', body).addEventListener('click', () => { const v = ($('#ce-free', body).value || '').trim().slice(0, 40); if (v) addSt({ n: v }); });
  const q = $('#ce-search', body), res = $('#ce-res', body);
  const paint = () => {
    const k = q.value.trim().toLowerCase(); const pool = clientSafe(libEx || exAll);
    let list = k ? pool.filter((e) => arHit(String(e.name && e.name.ar || '') + ' ' + String(e.name && e.name.en || ''), k)) : [];
    list = list.slice(0, 20);
    res.innerHTML = list.map((e, i) => '<button type="button" class="ap-ex" data-cadd="' + i + '"><span>' + esc(nameOf(e.name)) + '</span><em>+ ' + esc(L('أضف', 'Add')) + '</em></button>').join('');
    $$('[data-cadd]', res).forEach((b) => b.addEventListener('click', () => { const e = list[Number(b.dataset.cadd)]; addSt({ id: e.id, n: { ar: (e.name && e.name.ar) || '', en: (e.name && e.name.en) || '' } }); }));
  };
  q.addEventListener('input', paint); loadLib().then(paint);
  const save = () => { rd(); if (!c.name) c.name = L('محطاتي', 'My stations'); if (!c.st.length) { toast(L('أضف محطة واحدة على الأقل', 'Add at least one station')); return false; } const l = circMy(); const i = l.findIndex((x) => x.id === c.id); const copy = JSON.parse(JSON.stringify(c)); delete copy.isNew; if (i >= 0) l[i] = copy; else l.unshift(copy); c.isNew = false; persist(); toast(L('حُفظت', 'Saved')); return true; };
  $('#ce-save', body).addEventListener('click', () => { if (save()) { sub.cedit = null; draw(); } });
  $('#ce-run', body).addEventListener('click', async () => { if (save()) { const t = JSON.parse(JSON.stringify(c)); sub.cedit = null; await loadLib(); startSteps(circSteps(t), t.name, {}); } });
  const dl = $('#ce-del', body); if (dl) dl.addEventListener('click', () => { if (!window.confirm(L('تحذف؟', 'Delete?'))) return; plus.circ.list = circMy().filter((x) => x.id !== c.id); persist(); sub.cedit = null; draw(); });
}
/* شرح مبسّط لأي تايمر أو صيغة تمرين — للمبتدئين */
function guideHtml(key, open) {
  const g = TIMER_GUIDE[key]; if (!g) return '';
  const x = lang() === 'en' ? g.en : g.ar;
  return '<details class="ap-guide" style="background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.2);border-radius:12px;padding:10px 12px;margin:8px 0"' + (open ? ' open' : '') + '><summary><b>' + esc(L('ما هذا؟ ', 'What is this? ') + x.name) + '</b></summary>'
    + '<p class="ap-p">' + esc(x.what) + '</p>'
    + '<p class="ap-p"><b>' + esc(L('كيف يعمل: ', 'How it works: ')) + '</b>' + esc(x.how) + '</p>'
    + '<p class="ap-p"><b>' + esc(L('مثال: ', 'Example: ')) + '</b>' + esc(x.example) + '</p>'
    + '<p class="ap-note">' + esc(x.tip) + '</p></details>';
}
function viewTimerCfg(body) {
  const t = sub.tm; const k = t.kind;
  const nm = { tabata: 'Tabata', emom: 'EMOM', amrap: 'AMRAP', fortime: 'For Time', intervals: L('فترات مخصصة', 'Custom intervals') }[k];
  let h = '<button type="button" class="ap-back" id="ap-back">' + esc(L('رجوع', 'Back')) + '</button><div class="ap-sec"><b>' + esc(nm) + '</b></div>' + guideHtml(k, !sub.tmSeen) + '<div class="ap-card ap-form">';
  sub.tmSeen = true;
  if (k === 'tabata' || k === 'intervals') h += '<div class="ap-three"><label>' + esc(L('عمل (ث)', 'Work (s)')) + '<input id="tm-work" type="number" min="5" max="600" value="' + t.work + '"></label><label>' + esc(L('راحة (ث)', 'Rest (s)')) + '<input id="tm-rest" type="number" min="0" max="300" value="' + t.rest + '"></label><label>' + esc(L('جولات', 'Rounds')) + '<input id="tm-rounds" type="number" min="1" max="60" value="' + t.rounds + '"></label></div>';
  if (k === 'emom' || k === 'amrap') h += '<label>' + esc(L('المدة (دقيقة)', 'Duration (min)')) + '<input id="tm-mins" type="number" min="1" max="90" value="' + t.mins + '"></label>';
  if (k === 'fortime') h += '<label>' + esc(L('الحد الأقصى بالدقائق (0 = بدون)', 'Time cap in minutes (0 = none)')) + '<input id="tm-mins" type="number" min="0" max="90" value="' + t.mins + '"></label>';
  h += '<label>' + esc(k === 'tabata' || k === 'intervals' ? L('اسم التمرين (اختياري)', 'Movement name (optional)') : L('التمرين / الـ WOD (اختياري)', 'Workout / WOD (optional)')) + '<textarea id="tm-text" rows="3" maxlength="200">' + esc(t.text) + '</textarea></label>';
  h += '<div class="ap-q"><b>' + esc(L('العرض', 'Display')) + '</b>' + chips([['1', L('شاشة كبيرة', 'Big screen')], ['0', L('عادي', 'Normal')]], t.big ? '1' : '0', 'tmb') + '</div></div>';
  const tot = totSec(tmSteps(t));
  h += '<div class="ap-note">' + esc(k === 'fortime' ? L('المؤقت يعدّ تصاعديًا حتى تضغط "أنهيت".', 'The clock counts up until you tap "Finished".') : L('المدة الكلية حوالي ', 'Total about ') + fmtT(tot)) + '</div>';
  h += '<div class="ap-actions"><button type="button" class="ap-btn" id="tm-go">' + esc(L('ابدأ', 'Start')) + '</button>' + (k === 'fortime' ? '' : '<button type="button" class="ap-btn ghost" id="tm-share">' + esc(L('أرسل إلى المجموعة', 'Send to group')) + '</button>') + '</div>';
  if (k === 'fortime') h += '<div class="ap-note">' + esc(L('For Time لا يتزامن برابط لأن كل شخص ينهي في وقته.', 'For Time cannot be synced by link because everyone finishes at their own time.')) + '</div>';
  body.innerHTML = h;
  const rd = () => { const g = (id, d, lo, hi) => { const e = $('#' + id, body); return e ? Math.max(lo, Math.min(hi, Number(e.value) || d)) : d; }; t.work = g('tm-work', t.work, 5, 600); t.rest = g('tm-rest', t.rest, 0, 300); t.rounds = g('tm-rounds', t.rounds, 1, 60); if (k === 'fortime') { const e = $('#tm-mins', body); t.mins = e ? Math.max(0, Math.min(90, Number(e.value) || 0)) : 0; } else t.mins = g('tm-mins', t.mins, 1, 90); t.text = ($('#tm-text', body).value || '').trim().slice(0, 200); };
  $('#ap-back', body).addEventListener('click', () => { sub.tm = null; draw(); });
  $$('[data-tmb]', body).forEach((b) => b.addEventListener('click', () => { rd(); t.big = b.dataset.tmb === '1'; draw(); }));
  $('#tm-go', body).addEventListener('click', () => { rd(); startSteps(tmSteps(t), nm, { big: t.big }); });
  const sh = $('#tm-share', body); if (sh) sh.addEventListener('click', () => { rd(); sub.share = { steps: tmSteps(t), title: nm, mins: 2, big: t.big }; draw(); });
}
function viewShare(body) {
  const S = sub.share; const total = totSec(S.steps);
  let h = '<button type="button" class="ap-back" id="ap-back">' + esc(L('رجوع', 'Back')) + '</button><div class="ap-sec"><b>' + esc(L('جلسة جماعية', 'Group session')) + '</b><span>' + esc(S.title) + '</span></div><div class="ap-card"><p class="ap-p">' + esc(L('المدة الكلية حوالي ', 'Total about ') + fmtT(total) + L(' دقيقة', ' min')) + '</p>';
  h += '<div class="ap-q"><b>' + esc(L('تبدأ بعد', 'Starts in')) + '</b>' + chips([1, 2, 5, 10, 15].map((n) => [n, n + L(' د', ' min')]), S.mins, 'shm') + '</div>';
  if (!S.link) h += '<div class="ap-actions"><button type="button" class="ap-btn" id="sh-make">' + esc(L('أنشئ الرابط', 'Create the link')) + '</button></div>';
  else {
    h += '<label class="ap-q"><b>' + esc(L('الرابط (أرسله على واتساب)', 'Link (send it on WhatsApp)')) + '</b><input type="text" id="sh-link" readonly value="' + esc(S.link) + '"></label>';
    h += '<p class="ap-p">' + esc(L('يبدأ الساعة ', 'Starts at ') + new Date(S.t0).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })) + '</p>';
    h += '<div class="ap-actions"><button type="button" class="ap-btn" id="sh-share">' + esc(L('شارك', 'Share')) + '</button><button type="button" class="ap-btn ghost" id="sh-copy">' + esc(L('انسخ', 'Copy')) + '</button><button type="button" class="ap-btn ghost" id="sh-join">' + esc(L('ابدأ العد معاهم', 'Count down with them')) + '</button></div>';
  }
  h += '</div><div class="ap-note">' + esc(L('يجب أن يفتح الجميع الرابط قبل وقت البداية، وساعة الهاتف مضبوطة تلقائيًا. من يفتحه متأخرًا ينضم من حيث وصل الآخرون.', 'Everyone should open the link before the start time, with their phone clock set automatically. Late joiners jump in where the group is.')) + '</div>';
  body.innerHTML = h;
  $('#ap-back', body).addEventListener('click', () => { sub.share = null; draw(); });
  $$('[data-shm]', body).forEach((b) => b.addEventListener('click', () => { S.mins = Number(b.dataset.shm); S.link = ''; draw(); }));
  const mk = $('#sh-make', body);
  if (mk) mk.addEventListener('click', () => { S.t0 = Date.now() + S.mins * 60000; const base = location.origin + location.pathname; S.link = base + '?grp=' + grpEncode(S.title, S.steps, S.t0); if (S.link.length > 7000) toast(L('الرابط طويل قليلًا، قلّل الجولات إن قطعه واتساب', 'The link is long; reduce rounds if WhatsApp cuts it')); draw(); });
  const cp = $('#sh-copy', body); if (cp) cp.addEventListener('click', async () => { try { await navigator.clipboard.writeText(S.link); toast(L('اتنسخ', 'Copied')); } catch (e) { const i = $('#sh-link', body); if (i) { i.select(); toast(L('اضغط نسخ يدوي', 'Copy manually')); } } });
  const sr = $('#sh-share', body); if (sr) sr.addEventListener('click', async () => { try { if (navigator.share) await navigator.share({ title: 'ADAM', text: L('انضم لتمرين جماعي: ', 'Join the group workout: ') + S.title, url: S.link }); else { await navigator.clipboard.writeText(S.link); toast(L('اتنسخ', 'Copied')); } } catch (e) { /* ألغى */ } });
  const jn = $('#sh-join', body); if (jn) jn.addEventListener('click', () => { sub.join = { title: S.title, steps: S.steps, t0: S.t0, big: S.big }; sub.share = null; draw(); });
}
function viewJoin(body) {
  const J = sub.join; const total = totSec(J.steps);
  clearInterval(viewJoin._t);
  const stateOf = () => { const now = Date.now(); const el = (now - J.t0) / 1000; return el < 0 ? 'wait' : el < total ? 'run' : 'over'; };
  const paint = () => {
    const now = Date.now(); const el = (now - J.t0) / 1000; const st = stateOf();
    let m = '';
    if (st === 'wait') m = '<div class="ap-bigcd" id="ap-gcd">' + esc(fmtT(-el)) + '</div><p class="ap-p">' + esc(L('سيبدأ المؤقت تلقائيًا عند هذا الوقت', 'The timer starts automatically at that time')) + '</p>';
    else if (st === 'run') m = '<div class="ap-bigcd" id="ap-gcd">' + esc(fmtT(el)) + '</div><p class="ap-p">' + esc(L('الجلسة جارية. انضم من حيث وصل الآخرون.', 'The session is running. Join where the group is.')) + '</p>';
    else m = '<p class="ap-p" id="ap-gcd">' + esc(L('انتهت هذه الجلسة.', 'This session has ended.')) + '</p>';
    const box = $('#ap-jbox', body); if (box) box.innerHTML = m;
    const b = $('#jn-go', body); if (b) { b.style.display = st === 'over' ? 'none' : ''; b.textContent = st === 'wait' ? L('جهّز نفسك وانتظر', 'Get ready and wait') : L('انضم الآن', 'Join now'); }
    return st;
  };
  body.innerHTML = '<button type="button" class="ap-back" id="ap-back">' + esc(L('رجوع', 'Back')) + '</button><div class="ap-card ap-win" style="text-align:center"><b style="font-size:18px">' + esc(J.title || L('تمرين جماعي', 'Group workout')) + '</b><p class="ap-p">' + esc(L('المدة الكلية ', 'Total ') + fmtT(total) + ' · ' + L('يبدأ ', 'starts ') + new Date(J.t0).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })) + '</p><div id="ap-jbox"></div><div class="ap-actions"><button type="button" class="ap-btn" id="jn-go"></button><button type="button" class="ap-btn ghost" id="jn-solo">' + esc(L('ابدأ وحدي من البداية', 'Start alone from the beginning')) + '</button></div></div>';
  let armed = false;
  const go2 = (seek) => { clearInterval(viewJoin._t); const steps = J.steps; sub.join = null; startSteps(steps, J.title, { big: true, seek: seek }); };
  paint();
  viewJoin._t = setInterval(() => {
    if (!document.getElementById('ap-jbox')) { clearInterval(viewJoin._t); return; }
    const st = paint();
    if (armed && st !== 'wait') go2(Math.max(0, (Date.now() - J.t0) / 1000));
  }, 500);
  $('#ap-back', body).addEventListener('click', () => { clearInterval(viewJoin._t); sub.join = null; draw(); });
  $('#jn-go', body).addEventListener('click', () => {
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.resume) actx.resume(); } catch (e) { /* تجاهل */ }
    const st = stateOf(); if (st === 'run') go2(Math.max(0, (Date.now() - J.t0) / 1000)); else { armed = true; toast(L('حسنًا، سيبدأ تلقائيًا عند الموعد. اترك الشاشة مفتوحة.', 'Ready. It will start by itself; keep the screen on.')); }
  });
  $('#jn-solo', body).addEventListener('click', () => { clearInterval(viewJoin._t); const steps = J.steps; sub.join = null; startSteps(steps, J.title, { big: true }); });
}

/* ================================================================ ميكانيكا الحركة */
const MU2LIB = { quads: 'quadriceps', vastus: 'quadriceps', rect_fem: 'quadriceps', hams: 'hamstrings', glute_max: 'glutes', glute_med: 'glutes', glute_min: 'glutes', gastroc: 'calves', soleus: 'calves', biceps_b: 'biceps', brachialis: 'biceps', brachiorad: 'forearms', triceps_b: 'triceps', pec_maj: 'chest', pec_clav: 'chest', pec_min: 'chest', lat: 'lats', teres_maj: 'lats', delt_a: 'shoulders', delt_l: 'shoulders', delt_p: 'shoulders', supra: 'shoulders', infra: 'shoulders', teres_min: 'shoulders', subscap: 'shoulders', trap_u: 'traps', trap_m: 'middle back', trap_l: 'middle back', rhomb: 'middle back', erector: 'lower back', multifidus: 'lower back', quad_lumb: 'lower back', rect_ab: 'abdominals', obliques: 'abdominals', tva: 'abdominals', adductors: 'adductors', wrist_flex: 'forearms', wrist_ext: 'forearms', neck_ext: 'neck', scm: 'neck' };
const muN = (k) => (MU[k] ? L(MU[k][0], MU[k][1]) : k);
const muChip = (k) => '<button type="button" class="ap-chip bio-mu" data-bmu="' + k + '">' + esc(muN(k)) + '</button>';
const planeL = (p) => (PLANES[p] ? L(PLANES[p][0], PLANES[p][1]) : '');
const romBar = (deg) => '<span class="bio-rom"><i style="width:' + Math.max(4, Math.min(100, deg / 180 * 100)) + '%"></i></span><b>0 – ' + deg + '°</b>';
const bio = () => { sub.bio = sub.bio || { tab: 'joints', h: [] }; return sub.bio; };
const bioL = (a) => esc(L(a[0], a[1]));
const bioUl = (arr) => '<ul class="bio-ul">' + arr.map((a) => '<li>' + bioL(a) + '</li>').join('') + '</ul>';
const bioSec = (ar, en) => '<div class="ap-sec"><b>' + esc(L(ar, en)) + '</b></div>';
function openAnat() { close(); try { if (window.__adamOpenAnatomy) window.__adamOpenAnatomy(); } catch (e) { /* تجاهل */ } }
function bioNav(d) { const b = bio(); if (b.d) b.h.push(b.d); b.d = d; b.q = ''; draw(); }
function bioBack() { const b = bio(); b.d = b.h.pop() || null; draw(); }
function bioGo(it) {
  const b = bio();
  if (it.t === 'joint') bioNav({ k: 'joint', id: it.id });
  else if (it.t === 'move') bioNav({ k: 'joint', id: it.id, mv: it.mv });
  else if (it.t === 'muscle') bioNav({ k: 'muscle', id: it.id });
  else if (it.t === 'pattern') bioNav({ k: 'pattern', id: it.id });
  else { b.tab = { gait: 'gait', posture: 'posture', injury: 'injury', principle: 'principles' }[it.t] || 'joints'; b.open = it.id; b.q = ''; draw(); }
}
function bioWire(body) {
  $$('[data-biolib]', body).forEach((x) => x.addEventListener('click', () => openBioLib(x.dataset.biolib === '1' ? '' : x.dataset.biolib)));
  $$('[data-bj]', body).forEach((x) => x.addEventListener('click', () => bioNav({ k: 'joint', id: x.dataset.bj })));
  $$('[data-bp]', body).forEach((x) => x.addEventListener('click', () => bioNav({ k: 'pattern', id: x.dataset.bp })));
  $$('[data-bmu]', body).forEach((x) => x.addEventListener('click', () => bioNav({ k: 'muscle', id: x.dataset.bmu })));
  $$('[data-bex]', body).forEach((x) => x.addEventListener('click', () => bioNav({ k: 'ex', id: x.dataset.bex })));
  $$('[data-bopenex]', body).forEach((x) => x.addEventListener('click', () => openExercise(x.dataset.bopenex)));
  $$('[data-banat]', body).forEach((x) => x.addEventListener('click', openAnat));
  $$('[data-binj]', body).forEach((x) => x.addEventListener('click', () => { const a = x.dataset.binj; go('rehab'); sub.rd = { area: a, level: 3, since: 'week', flags: {} }; draw(); }));
  $$('[data-bask]', body).forEach((x) => x.addEventListener('click', () => consult(x.dataset.bask)));
  const bk = $('#ap-back', body); if (bk) bk.addEventListener('click', bioBack);
}
const exRow = (e) => '<button type="button" class="ap-ex" data-bex="' + esc(e.id) + '"><span>' + esc(nameOf(e.name)) + '</span><em>' + esc(tl(CATL, e.category)) + '</em></button>';
function viewBio(body) {
  const b = bio();
  if (b.d) return bioDetail(body, b.d);
  const opts = { L: L, esc: esc, state: b, female: !!(window.__adamHomeApi && window.__adamHomeApi.ctx && window.__adamHomeApi.ctx().female), draw: () => draw(),
    search: (q) => { go('search'); sub.gs = { q: q, all: {} }; draw(); } };
  const cards = bioCards(opts);
  const ov = body.closest('#adam-plus');
  if (ov) ov.classList.toggle('ap-focus', cards.detail);
  if (cards.detail) { body.innerHTML = cards.html; bioCardsWire(body, opts); body.scrollTop = 0; return; }
  const tabs = [['joints', L('المفاصل', 'Joints')], ['patterns', L('أنماط الحركة', 'Movement patterns')], ['ex', L('ميكانيكا تمرين', 'An exercise')], ['gait', L('جري ومشي وسبرنت', 'Run, walk, sprint')], ['posture', L('الوضعية', 'Posture')], ['injury', L('آليات الإصابة', 'Injury mechanisms')], ['principles', L('مبادئ', 'Principles')]];
  if (!rehabStaff()) { tabs.splice(tabs.findIndex((x) => x[0] === 'injury'), 1); if (b.tab === 'injury') b.tab = 'joints'; }
  let h = cards.html + '<div class="ap-sec"><b>' + esc(L('المزيد من ميكانيكا الحركة', 'More movement mechanics')) + '</b></div>' + '<button type="button" class="ap-card ap-tmb bio-libcard" data-biolib="1"><b>' + esc(L('مكتبة البيوميكانيك: رسومات ومنحنيات', 'Biomechanics library: drawings and curves')) + '</b><small class="mu">' + esc(L('رسومات أصلية للسكوات والديدلفت والروافع وذراع العزم ومنحنيات القوة والسرعة والاتزان والعضلات.', 'Original drawings: squat, hinge, levers, moment arms, force-velocity curves, balance and muscles.')) + '</small></button>';
  h += '<div class="ap-note" style="margin-top:0">' + esc(L('كيف يتحرك الجسم: المفاصل والعضلات وميكانيكا كل تمرين، مرتبطة بالمكتبة والتشريح والتأهيل.', 'How the body moves: joints, muscles and the mechanics of each exercise, linked to the library, anatomy and rehab.')) + '</div>';
  h += '<input type="text" id="bio-q" maxlength="60" placeholder="' + esc(L('ابحث: ركبة، سكوات، هامسترينج، سبرنت...', 'Search: knee, squat, hamstrings, sprint...')) + '" value="' + esc(b.q || '') + '">';
  const q = norm(b.q || '').trim();
  if (q.length >= 2) {
    const toks = q.split(/\s+/); const idx = bioIdx();
    const hits = idx.filter((it) => { const hay = norm(it.ar + ' ' + it.en + ' ' + it.kw); return toks.every((t) => hay.indexOf(t) !== -1); }).slice(0, 40);
    const TL = { joint: L('مفصل', 'Joint'), move: L('حركة', 'Movement'), muscle: L('عضلة', 'Muscle'), pattern: L('نمط', 'Pattern'), gait: L('جري ومشي', 'Gait'), posture: L('وضعية', 'Posture'), injury: L('إصابة', 'Injury'), principle: L('مبدأ', 'Principle') };
    h += hits.length ? '<div class="ap-card">' + hits.map((it, i) => '<button type="button" class="ap-ex" data-bres="' + i + '"><span>' + esc(L(it.ar, it.en)) + '</span><em>' + esc(TL[it.t]) + '</em></button>').join('') + '</div>' : '<div class="ap-note">' + esc(L('لا توجد نتيجة', 'No results')) + '</div>';
    body.innerHTML = h;
    bioCardsWire(body, opts);
    $$('[data-bres]', body).forEach((x) => x.addEventListener('click', () => bioGo(hits[Number(x.dataset.bres)])));
  } else {
    h += chips(tabs, b.tab, 'btab');
    if (b.tab === 'joints') h += JOINTS.map((j) => '<button type="button" class="ap-card ap-tmb" data-bj="' + j.id + '"><b>' + esc(L(j.ar, j.en)) + '</b><small class="mu">' + esc(j.mv.length + L(' حركات', ' movements') + ' · ' + j.mv.slice(0, 3).map((m) => L(m[1], m[2])).join(L('، ', ', '))) + '</small></button>').join('');
    else if (b.tab === 'patterns') h += PATTERNS.map((p) => '<button type="button" class="ap-card ap-tmb" data-bp="' + p.id + '"><b>' + esc(L(p.ar, p.en)) + '</b><small class="mu">' + esc(p.joints.map((j) => nameOf({ ar: jointById(j[0]) ? jointById(j[0]).ar : j[0], en: jointById(j[0]) ? jointById(j[0]).en : j[0] })).join(' · ')) + '</small></button>').join('');
    else if (b.tab === 'ex') h += '<input type="text" id="bio-exq" maxlength="60" placeholder="' + esc(L('اكتب اسم تمرين: سكوات، بنش، ديدلفت...', 'Type an exercise: squat, bench, deadlift...')) + '"><div id="bio-exres"></div>';
    else if (b.tab === 'gait') h += GAIT.map((g) => '<details class="ap-det"' + (b.open === g.id || (!b.open && g.hot) ? ' open' : '') + '><summary>' + esc(L(g.ar, g.en)) + (g.hot ? ' <em class="bio-hot">' + esc(L('للجري والـ400م', 'for running and 400 m')) + '</em>' : '') + '</summary>' + bioUl(g.body) + '</details>').join('');
    else if (b.tab === 'posture') h += POSTURE.map((p) => '<details class="ap-det"' + (b.open === p.id ? ' open' : '') + '><summary>' + esc(L(p.ar, p.en)) + '</summary><p class="ap-p">' + bioL(p.desc) + '</p>' + (p.tight.length ? '<small class="mu">' + esc(L('مشدودة غالبًا:', 'Often tight:')) + '</small><div class="ap-chips">' + p.tight.map(muChip).join('') + '</div>' : '') + (p.weak.length ? '<small class="mu">' + esc(L('ضعيفة غالبًا:', 'Often weak:')) + '</small><div class="ap-chips">' + p.weak.map(muChip).join('') + '</div>' : '') + bioUl(p.fix) + '<div class="ap-actions"><button type="button" class="ap-btn small ghost" data-bask="' + esc(L(p.ar, p.en)) + '">' + esc(L('اسأل أخصائي', 'Ask a specialist')) + '</button></div></details>').join('');
    else if (b.tab === 'injury') h += INJURIES.map((x) => '<details class="ap-det"' + (b.open === x.id ? ' open' : '') + '><summary>' + esc(L(x.ar, x.en)) + '</summary><small class="mu">' + esc(L('آلية الحدوث', 'Mechanism')) + '</small><p class="ap-p">' + bioL(x.mech) + '</p><small class="mu">' + esc(L('عوامل الخطر', 'Risk factors')) + '</small><p class="ap-p">' + bioL(x.risk) + '</p><small class="mu">' + esc(L('الوقاية', 'Prevention')) + '</small><p class="ap-p">' + bioL(x.prevent) + '</p><div class="ap-actions"><button type="button" class="ap-btn small" data-binj="' + x.area + '">' + esc(L('افتح التأهيل', 'Open rehab')) + '</button></div></details>').join('');
    else if (b.tab === 'principles') h += PRINCIPLES.map((x) => '<details class="ap-det"' + (b.open === x.id ? ' open' : '') + '><summary>' + esc(L(x.ar, x.en)) + '</summary>' + bioUl(x.body) + '</details>').join('');
    h += '<div class="ap-actions"><button type="button" class="ap-btn ghost" data-banat="1">' + esc(L('اعرض في التشريح 3D', 'See it in 3D anatomy')) + '</button></div>';
    h += '<div class="ap-note">' + esc(L('محتوى تعليمي عام ويحتاج إلى مراجعة متخصص قبل الاعتماد النهائي. القيم المرجعية لشخص سليم والأفراد يختلفون. إن كان لديك ألم أو إصابة فاسأل أخصائيًا.', 'General educational content, pending specialist review. Reference values are for a healthy person and vary between individuals. If you have pain or an injury, ask a specialist.')) + '</div>';
    body.innerHTML = h;
    bioCardsWire(body, opts);
    $$('[data-btab]', body).forEach((x) => x.addEventListener('click', () => { b.tab = x.dataset.btab; b.open = ''; draw(); }));
    if (b.tab === 'ex') bioExSearch(body);
  }
  const qi = $('#bio-q', body);
  if (qi) qi.addEventListener('input', (e) => { b.q = e.target.value; const pos = e.target.selectionStart; draw(); const n = $('#bio-q'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) { /* تجاهل */ } } });
  bioWire(body);
}
function bioExSearch(body) {
  const q = $('#bio-exq', body), res = $('#bio-exres', body);
  const paint = () => {
    const k = norm(q.value).trim(); const pool = clientSafe(libEx || exAll);
    const list = k ? pool.filter((e) => arHit((e.name && e.name.ar || '') + ' ' + (e.name && e.name.en || ''), k)).slice(0, 30) : pool.filter((e) => e.category === 'strength').slice(0, 14);
    res.innerHTML = '<div class="ap-card">' + (list.map(exRow).join('') || '<div class="ap-note">' + esc(L('لا توجد نتيجة', 'No results')) + '</div>') + '</div>';
    $$('[data-bex]', res).forEach((x) => x.addEventListener('click', () => bioNav({ k: 'ex', id: x.dataset.bex })));
  };
  q.addEventListener('input', paint); paint(); loadLib().then(paint);
}
function bioExList(fn, title) {
  return '<div class="ap-sec"><b>' + esc(title) + '</b></div><div class="ap-card" id="bio-exl"><div class="ap-load">' + esc(L('جاري التحميل...', 'Loading...')) + '</div></div>';
}
function bioExFill(body, fn) {
  loadLib().then(() => {
    const el = $('#bio-exl', body); if (!el) return;
    const list = clientSafe(libEx || []).filter(fn).slice(0, 40);
    el.innerHTML = list.map(exRow).join('') || '<div class="ap-note">' + esc(L('لا توجد تمارين مرتبطة', 'No linked exercises')) + '</div>';
    $$('[data-bex]', el).forEach((x) => x.addEventListener('click', () => bioNav({ k: 'ex', id: x.dataset.bex })));
  });
}
function bioDetail(body, d) {
  const back = '<button type="button" class="ap-back" id="ap-back">' + esc(L('رجوع', 'Back')) + '</button>';
  const anat = '<div class="ap-actions"><button type="button" class="ap-btn ghost" data-banat="1">' + esc(L('اعرض في التشريح 3D', 'See it in 3D anatomy')) + '</button></div>';
  if (d.k === 'joint') {
    const j = jointById(d.id); if (!j) { bio().d = null; return viewBio(body); }
    let h = back + '<div class="ap-sec"><b>' + esc(L(j.ar, j.en)) + '</b></div>' + bioFigBox(JOINT2LIB[j.id], JOINT2LIB[j.id]) + '<div class="ap-card"><p class="ap-p">' + bioL(j.type) + '</p></div>';
    h += bioSec('الحركات والمدى والعضلات', 'Movements, range and muscles');
    j.mv.forEach((m) => { h += '<div class="ap-card' + (d.mv === m[0] ? ' ap-win' : '') + '"><div class="ap-row"><b>' + esc(L(m[1], m[2])) + '</b><span class="mu">' + esc(planeL(m[4])) + '</span></div><div class="bio-romrow">' + romBar(m[3]) + '</div><div class="ap-chips">' + m[5].map(muChip).join('') + '</div></div>'; });
    h += bioSec('نقاط مهمة', 'Key points') + '<div class="ap-card">' + bioUl(j.key) + '</div>';
    h += bioSec('أخطاء شائعة في التمرين', 'Common training errors') + '<div class="ap-card">' + bioUl(j.err) + '</div>';
    h += bioSec('إصابات شائعة', 'Common injuries') + j.inj.map((i) => '<div class="ap-card"><b>' + esc(L(i[0], i[1])) + '</b><p class="ap-p">' + esc(L(i[2], i[3])) + '</p></div>').join('');
    h += '<div class="ap-actions"><button type="button" class="ap-btn" data-binj="' + j.area + '">' + esc(L('افتح التأهيل', 'Open rehab')) + '</button><button type="button" class="ap-btn ghost" data-bask="' + esc(L(j.ar, j.en)) + '">' + esc(L('اسأل أخصائي', 'Ask a specialist')) + '</button></div>' + anat;
    h += bioExList(null, L('تمارين تُشغّل هذا المفصل', 'Exercises that load this joint'));
    body.innerHTML = h; bioWire(body); bioFigSlot(body, JOINT2LIB[j.id]);
    bioExFill(body, (e) => derive(e).joints.some((x) => x[0] === j.id));
    return;
  }
  if (d.k === 'muscle') {
    const m = MU[d.id]; if (!m) { bio().d = null; return viewBio(body); }
    let h = back + '<div class="ap-sec"><b>' + esc(L(m[0], m[1])) + '</b></div>';
    const moves = []; JOINTS.forEach((j) => j.mv.forEach((mv) => { if (mv[5].indexOf(d.id) !== -1) moves.push([j, mv]); }));
    h += bioSec('ماذا يحرّك', 'What it moves') + '<div class="ap-card">' + (moves.map((x) => '<button type="button" class="ap-ex" data-bj="' + x[0].id + '"><span>' + esc(L(x[1][1], x[1][2])) + '</span><em>' + esc(L(x[0].ar, x[0].en)) + '</em></button>').join('') || '<div class="ap-note">' + esc(L('عضلة ثبات', 'Stabiliser')) + '</div>') + '</div>';
    h += anat;
    if (MU2LIB[d.id]) { h += bioExList(null, L('تمارين لها', 'Exercises for it')); }
    body.innerHTML = h; bioWire(body);
    if (MU2LIB[d.id]) bioExFill(body, (e) => (e.primaryMuscles || []).indexOf(MU2LIB[d.id]) !== -1);
    return;
  }
  if (d.k === 'pattern') {
    const p = patternById(d.id); if (!p) { bio().d = null; return viewBio(body); }
    let h = back + '<div class="ap-sec"><b>' + esc(L(p.ar, p.en)) + '</b></div>' + bioFigBox(PAT2LIB[p.id], PAT2LIB[p.id]);
    h += bioSec('المفاصل المشاركة', 'Joints involved') + '<div class="ap-card">' + p.joints.map((x) => { const j = jointById(x[0]); return '<button type="button" class="ap-ex" data-bj="' + x[0] + '"><span>' + esc(j ? L(j.ar, j.en) : x[0]) + '</span><em>' + esc(L(x[1], x[2])) + '</em></button>'; }).join('') + '</div>';
    h += bioSec('العضلات الأساسية', 'Prime movers') + '<div class="ap-chips">' + p.mus.map(muChip).join('') + '</div>';
    h += bioSec('أين يكون الحمل أكبر؟', 'Where is the load highest?') + '<div class="ap-card"><p class="ap-p">' + bioL(p.load) + '</p></div>';
    h += bioSec('نقاط تكنيك', 'Technique cues') + '<div class="ap-card">' + bioUl(p.cues) + '</div>';
    h += bioSec('أخطاء شائعة', 'Common errors') + '<div class="ap-card">' + bioUl(p.err) + '</div>' + anat;
    h += bioExList(null, L('تمارين من النمط هذا', 'Exercises in this pattern'));
    body.innerHTML = h; bioWire(body); bioFigSlot(body, PAT2LIB[p.id]);
    bioExFill(body, (e) => { const v = derive(e); return v.pat && v.pat.id === p.id; });
    return;
  }
  if (d.k === 'ex') {
    loadingBox(body);
    loadLib().then(() => {
      if (!(bio().d && bio().d.k === 'ex' && bio().d.id === d.id)) return;
      const e = (libEx || []).find((x) => x.id === d.id) || EX_BY_ID[d.id];
      if (!e) { body.innerHTML = back + '<div class="ap-empty">' + esc(L('التمرين غير موجود', 'Exercise not found')) + '</div>'; bioWire(body); return; }
      const v = derive(e); const p = v.pat;
      let h = back + '<div class="ap-sec"><b>' + esc(nameOf(e.name)) + '</b><span>' + esc(tl(CATL, e.category) + (e.equipment ? ' · ' + tl(EQL, e.equipment) : '')) + '</span></div>';
      if (p) h += '<div class="ap-card"><div class="ap-row"><b>' + esc(L('النمط: ', 'Pattern: ') + L(p.ar, p.en)) + '</b><button type="button" class="ap-btn small ghost" data-bp="' + p.id + '">' + esc(L('التفاصيل', 'Details')) + '</button></div></div>';
      h += bioSec('المفاصل المشاركة', 'Joints involved');
      h += v.joints.length ? '<div class="ap-card">' + v.joints.map((x) => { const j = jointById(x[0]); return '<button type="button" class="ap-ex" data-bj="' + x[0] + '"><span>' + esc(j ? L(j.ar, j.en) : x[0]) + '</span><em>' + esc(L(x[1], x[2])) + '</em></button>'; }).join('') + '</div>' : '<div class="ap-note">' + esc(L('لا يوجد تحليل تلقائي لهذا التمرين.', 'No automatic analysis for this exercise.')) + '</div>';
      const mk = []; (e.primaryMuscles || []).forEach((m) => { const ar = MUS[m]; if (ar) mk.push('<span class="ap-chip bio-mu">' + esc(L(ar[0], ar[1])) + '</span>'); });
      if (p) p.mus.forEach((k) => { mk.push(muChip(k)); });
      if (mk.length) h += bioSec('العضلات', 'Muscles') + '<div class="ap-chips">' + mk.join('') + '</div>';
      if (p) {
        h += bioSec('أين يكون الحمل أكبر؟', 'Where is the load highest?') + '<div class="ap-card"><p class="ap-p">' + bioL(p.load) + '</p></div>';
        h += bioSec('نقاط تكنيك', 'Technique cues') + '<div class="ap-card">' + bioUl(p.cues) + '</div>';
        h += bioSec('أخطاء شائعة', 'Common errors') + '<div class="ap-card">' + bioUl(p.err) + '</div>';
      }
      if (v.equip) h += '<div class="ap-card"><b>' + esc(L('عن الأداة', 'About the equipment')) + '</b><p class="ap-p">' + bioL(v.equip) + '</p></div>';
      h += '<div class="ap-actions"><button type="button" class="ap-btn" data-bopenex="' + esc(e.id) + '">' + esc(L('افتح التمرين', 'Open the exercise')) + '</button><button type="button" class="ap-btn ghost" data-banat="1">' + esc(L('التشريح 3D', '3D anatomy')) + '</button></div>';
      h += '<div class="ap-note">' + esc(L('يُولَّد التحليل تلقائيًا من اسم التمرين وعضلاته، وقد يختلف في بعض الأداءات.', 'This analysis is generated automatically from the exercise name and muscles and may differ for some variations.')) + '</div>';
      body.innerHTML = h; bioWire(body);
    });
    return;
  }
  bio().d = null; viewBio(body);
}


const JOINT2LIB = { knee: 'j_knee', hip: 'j_hip', lumbar: 'j_back', thoracic: 'j_back', cervical: 'j_back', shoulder: 'j_shoulder', scapula: 'rhythm', ankle: 'j_ankle', foot: 'j_ankle', elbow: 'j_elbow', forearm: 'j_elbow', wrist: 'j_elbow' };
const PAT2LIB = { squat: 'squat', lunge: 'lunge', hinge: 'hinge', hpush: 'hpush', vpush: 'vpush', hpull: 'hpull', vpull: 'vpull', run: 'run', plyo: 'jump', coreAnti: 'core', coreFlex: 'core', rotation: 'throw', curl: 'curve', triext: 'curve', sraise: 'resist', legiso: 'chains' };
let figsP = null;
function loadFigs() {
  if (window.BIOFIG) return Promise.resolve(window.BIOFIG);
  if (!figsP) figsP = new Promise((res) => { const s = document.createElement('script'); s.src = 'biomech/figs.js'; s.onload = () => res(window.BIOFIG || null); s.onerror = () => { figsP = null; res(null); }; document.head.appendChild(s); });
  return figsP;
}
function bioFigSlot(body, id) {
  if (!id) return;
  loadFigs().then((F) => { const el = $('#bio-fig', body); if (el && F && F.has(id)) el.innerHTML = F.draw(id, lang()); });
}
function bioFigBox(id, libId) {
  return '<div class="bio-fig-wrap"><div class="bio-fig" id="bio-fig"></div>' + (libId ? '<button type="button" class="ap-btn ghost" data-biolib="' + libId + '">' + esc(L('اشرح بالرسم والمنحنيات', 'Explain with drawings and curves')) + '</button>' : '') + '</div>';
}
/* مكتبة البيوميكانيك (رسومات ومنحنيات): بتتفتح في نافذة المكتبة بتاعة app.js */
export function openBioLib(topic) {
  const t = String(topic || '').replace(/[^a-z0-9_-]/gi, '').slice(0, 40);
  try { window.postMessage({ type: 'adam-open-biomech', target: t }, location.origin); } catch (e) { /* تجاهل */ }
}
export async function openBioTarget(kind, id) {
  await open('biomech');
  bioNav({ k: kind === 'joint' ? 'joint' : 'pattern', id: String(id) });
}
export async function openBio(exId) {
  await open('biomech');
  if (exId) { const b = bio(); b.h = []; b.d = { k: 'ex', id: exId }; draw(); }
}

/* ================================================================ بحث شامل */
const GS_SEC = [
  ['journeys', 'الرحلات', 'Journeys', 'رحلة هدف خطة journey plan'], ['events', 'الفعاليات', 'Events', 'طلعة الطلعات فعالية ماراثون سباق event race'], ['today', 'سؤال اليوم', 'Daily check-in', 'جاهزية نوم checkin readiness'],
  ['chal', 'التحديات', 'Challenges', 'تحدي 30 يوم challenge'], ['plates', 'حاسبة الأوزان', 'Plate calculator', 'أقراص البار وزن plates barbell calculator'], ['plan', 'خطتي (تمرين وتغذية)', 'My plan', 'جدول تمرين برنامج plan workout'], ['lib', 'المكتبة (تمارين وبرامج وأكل)', 'Library', 'تمارين مكتبة برامج library exercises templates'],
  ['food', 'طعامي', 'My food', 'اكل اكلي طعام سعرات تسجيل food calories log'], ['recipes', 'الوصفات', 'Recipes', 'وصفات اكل صحي recipe'], ['stretch', 'الإطالة', 'Stretch', 'اطاله مرونه stretching flexibility'],
  ['circ', 'المحطات والمجموعات', 'Circuits and group', 'محطات جروب مجموعات كروس فيت تاباتا tabata emom amrap circuit group class'], ['music', 'الموسيقى', 'Music', 'موسيقى اغاني music playlist spotify'],
  ['rehab', 'تأهيلي', 'My rehab', 'تاهيل الم ألم اصابه rehab pain injury'], ['biomech', 'ميكانيكا الحركة', 'Movement mechanics', 'بيوميكانيكس بيوميكانيك biomechanics مفاصل حركة'], ['me', 'ملفي وبياناتي', 'My profile', 'بيانات وزن طول ساعه بلوتوث صوت profile watch bluetooth'],
  ['anat', 'التشريح ثلاثي الأبعاد', '3D anatomy', 'عضلات عظام اربطه تشريح anatomy muscles bones'], ['medlib', 'المكتبة الطبية', 'Medical library', 'مقالات طبيه صحه medical articles'],
  ['fast', 'الصيام المتقطع', 'Fasting', 'صيام fasting intermittent'], ['nutri', 'برامج التغذية', 'Nutrition programs', 'تغذيه دايت nutrition diet'], ['tpl', 'برامج التمرين', 'Workout templates', 'برامج تمرين templates'],
  ['settings', 'الإعدادات', 'Settings', 'اعدادات لغة صوت اشعارات settings'], ['myday', 'هيا نكمل يومك', 'Your day', 'يومي النهاردة today'], ['readiness', 'جاهزيتك اليوم', 'Readiness', 'جاهزية readiness'], ['recovery', 'عضلاتك', 'Your muscles', 'تعافي عضلات recovery'], ['map', 'خريطة العضلات', 'Muscle map', 'خريطة عضلات muscle map'], ['build', 'صمّم تمرينك', 'Build a workout', 'صمم تمرين build workout'], ['mylib', 'مكتبتي', 'My library', 'مكتبتي library'], ['office', 'تمارين المكتب', 'Office exercises', 'مكتب شغل office desk'], ['myweek', 'كيف كان أسبوعك', 'Your week', 'اسبوع تقرير week check-in'], ['paintrend', 'ألمك مع الوقت', 'Pain over time', 'الم pain'], ['parq', 'استمارة الأمان الطبي', 'Medical safety form', 'امان قلب ضغط parq safety'], ['story', 'الستوري', 'Story', 'ستوري قصة story'], ['logfood', 'سجّل أكلك', 'Log food', 'باركود صوت اكل barcode voice food'],
  ['daysum', 'الملخص اليومي', 'Daily summary', 'ملخص يومي summary'], ['consult', 'استشارة متخصص', 'Ask a specialist', 'دكتور مدرب استشاره متخصص consult doctor coach']
];
let gsMed = null;
function gsSection(k) {
  if (k === 'anat') { openAnat(); return; }
  if (k === 'medlib') { close(); try { if (window.__adamMed) window.__adamMed.open(''); } catch (e) { /* تجاهل */ } return; }
  if (k === 'consult') { consult(''); return; }
  if (k === 'daysum') { close(); try { if (window.adamDaySummary) window.adamDaySummary(); } catch (e) { /* تجاهل */ } return; }
  if (['fast', 'nutri', 'tpl'].indexOf(k) !== -1) { open(k); return; }
  if (['settings', 'myday', 'readiness', 'recovery', 'map', 'build', 'mylib', 'office', 'myweek', 'paintrend', 'parq', 'story', 'logfood', 'plates'].indexOf(k) !== -1) { open(k); return; }
  go(k);
}
function gsBuild() {
  const g = [];
  const add = (grp, ar, en, kw, act, subt, pic) => g.push({ g: grp, ar: ar, en: en, kw: kw || '', act: act, sub: subt || '', pic: pic || '' });
  if (cycleAllowed()) add('sec', 'متابعة الدورة الشهرية', 'Cycle tracking', 'دورة الدورة الشهرية تبويض period cycle', () => go('cycle'));
  if (pregAllowed()) add('sec', 'الحمل: تمارين وأكل', 'Pregnancy: exercise and food', 'حامل حمل ولادة pregnancy pregnant', () => go('preg'));
  GS_SEC.forEach((s) => add('sec', s[1], s[2], s[3], () => gsSection(s[0])));
  add('bio', 'مكتبة البيوميكانيك رسومات ومنحنيات', 'Biomechanics library drawings and curves', 'بيوميكانيكس منحنى قوة سرعة روافع ذراع العزم اتزان رسم biomechanics curve lever moment arm force velocity', () => { go('biomech'); openBioLib(); });
  bioIdx().forEach((it) => add('bio', it.ar, it.en, it.kw, () => { go('biomech'); bioGo(it); }));
  jShown().forEach((j) => add('jou', pick(j.title), L(j.title.ar, j.title.en), pick(j.sub) + ' ' + j.title.ar + ' ' + j.title.en, () => { go('journeys'); sub.openJ = j.id; draw(); }, pick(j.sub), JSCR[j.id] ? 'assets/c/jr-' + j.id + '.webp' : ''));
  CHALLENGES.forEach((c) => add('cha', c.ar, c.en, pick(c.sub), () => { go('chal'); sub.openC = c.id; draw(); }, pick(c.sub), chPicUrl(c.id)));
  ALL_RECIPES.forEach((r) => add('rec', nameOf(r), nameOf(r), '', () => { go('recipes'); sub.openRc = r.id; sub.srv = 0; draw(); }, '', rPhoto(r)));
  ALL_ROUTINES.forEach((r) => add('str', r.ar, r.en, pick(r.sub), () => { go('stretch'); sub.openR = r.id; draw(); }, pick(r.sub)));
  SPORTS.forEach((s) => add('spo', nameOf(s), nameOf(s), (s.ar || '') + ' ' + (s.en || ''), () => { go('journeys'); sub.facet = 'sport'; sub.val = s.id; draw(); }));
  INJURY_AREAS.forEach((a) => add('inj', 'تأهيل ' + a[1], 'Rehab: ' + a[2], a[1] + ' ' + a[2] + ' ألم الم pain', () => { go('rehab'); sub.rd = { area: a[0], level: 3, since: 'week', flags: {} }; draw(); }, L('تأهيل', 'Rehab'), 'media-rehab/area-' + a[0] + '.jpg'));
  foodsAll.forEach((f) => add('foo', nameOf(f), nameOf(f), (f.ar || '') + ' ' + (f.en || ''), () => { go('lib'); sub.lt = 'food'; sub.q = nameOf(f); draw(); }, f.c + L(' سعرة · بروتين ', ' kcal · protein ') + f.p, 'media-food/' + f.id + '.webp'));
  return g;
}
const GS_NAMES = { sec: ['أقسام التطبيق', 'App sections'], ex: ['تمارين', 'Exercises'], bio: ['ميكانيكا الحركة', 'Movement mechanics'], foo: ['أكل', 'Foods'], rec: ['وصفات', 'Recipes'], jou: ['رحلات', 'Journeys'], cha: ['تحديات', 'Challenges'], str: ['إطالة', 'Stretching'], spo: ['رياضات', 'Sports'], inj: ['تأهيل وإصابات', 'Rehab and injuries'], med: ['المكتبة الطبية', 'Medical library'] };
const GS_ORDER = ['sec', 'ex', 'bio', 'foo', 'rec', 'jou', 'cha', 'str', 'spo', 'inj', 'med'];
let gsIdx = null;
function viewSearch(body) {
  if (!gsIdx) gsIdx = gsBuild();
  const st = sub.gs = sub.gs || { q: '', all: {} };
  body.innerHTML = '<div class="ap-guide"><h2>' + esc(L('بحث', 'Search')) + '</h2></div><div class="ap-search"><small>' + esc(L('كلمة البحث', 'Search for')) + '</small><input type="text" id="gs-q" maxlength="60" autocomplete="off" placeholder="' + esc(L('تمرين، أكلة، مفصل، رحلة...', 'exercise, food, joint, journey...')) + '" value="' + esc(st.q) + '"></div><div id="gs-res"></div>';
  const ov = body.closest('#adam-plus'); if (ov) ov.classList.add('ap-focus', 'ap-scr');
  const GS_PIC = { sec: 'assets/c/me-avatar.webp', ex: 'assets/c/lib-s-ex.webp', bio: 'assets/c/me-progress.webp', str: 'assets/c/hb-stretch.webp', spo: 'assets/c/ev-marathon.webp', med: 'assets/c/me-coach.webp', foo: 'assets/c/lib-s-food.webp', rec: 'assets/c/np-maintain.webp', jou: 'assets/c/ev-organize.webp', cha: 'assets/c/chal-plank.webp', inj: 'assets/c/me-load.webp' };
  const gsPic = (it) => it.pic || (it.g === 'ex' && libThumb(it.id)) || GS_PIC[it.g] || GS_PIC.sec;
  const inp = $('#gs-q', body), res = $('#gs-res', body);
  let exList = [];
  const paint = () => {
    const q = norm(st.q).trim();
    if (q.length < 2) { res.innerHTML = '<div class="ap-note">' + esc(L('اكتب حرفين على الأقل. ستجد التمارين والطعام والوصفات والرحلات والتحديات والمفاصل والإصابات والمقالات الطبية وأقسام التطبيق.', 'Type at least two letters. You will find exercises, foods, recipes, journeys, challenges, joints, injuries, medical articles and app sections.')) + '</div>'; return; }
    const toks = q.split(/\s+/);
    /* الكلمات العامية القديمة في أسماء التمارين (نايم، الأستك...) تلاقي الاسم الجديد بالفصحى */
    const ftoks = norm(fushaQuery(st.q)).trim().split(/\s+/).filter(Boolean);
    const match = (hay) => { const h = norm(hay); if (toks.every((t) => h.indexOf(t) !== -1)) return h.indexOf(toks[0]); return ftoks.length && ftoks.every((t) => h.indexOf(t) !== -1) ? h.indexOf(ftoks[0]) : -1; };
    const groups = {};
    gsIdx.forEach((it) => { const s = match(it.ar + ' ' + it.en + ' ' + it.kw); if (s >= 0) (groups[it.g] = groups[it.g] || []).push({ s: s, it: it }); });
    const exs = clientSafe(libEx || []).map((e) => { const s = match((e.name && e.name.ar || '') + ' ' + (e.name && e.name.en || '') + ' ' + (e.primaryMuscles || []).map((m) => tl(MUS, m)).join(' ') + ' ' + (e.equipment ? tl(EQL, e.equipment) : '')); return s >= 0 ? { s: s, it: { g: 'ex', ar: nameOf(e.name), en: nameOf(e.name), sub: tl(CATL, e.category), act: () => openExercise(e.id), id: e.id } } : null; }).filter(Boolean);
    if (exs.length) groups.ex = exs;
    (gsMed || []).forEach((a) => { const s = match(a.title + ' ' + (a.cat || '') + ' ' + (a.body || '').slice(0, 400)); if (s >= 0) (groups.med = groups.med || []).push({ s: s, it: { g: 'med', ar: a.title, en: a.title, sub: a.cat || '', act: () => { close(); try { window.__adamMed.open(a.id); } catch (e) { /* تجاهل */ } } } }); });
    let h = '', n = 0; exList = [];
    GS_ORDER.forEach((k) => {
      const arr = groups[k]; if (!arr || !arr.length) return;
      arr.sort((a, b) => a.s - b.s);
      const lim = st.all[k] ? 60 : 5; const shown = arr.slice(0, lim);
      h += '<div class="ap-serv"><b>' + esc(L(GS_NAMES[k][0], GS_NAMES[k][1])) + '</b><span>' + arr.length + '</span></div><div class="ap-rows">';
      shown.forEach((x) => { exList.push(x.it); h += '<button type="button" class="ap-frow" data-gs="' + (exList.length - 1) + '"><span class="ap-th"><img src="' + esc(gsPic(x.it)) + '" alt="" loading="lazy" onerror="this.src=\'assets/c/me-avatar.webp\';this.onerror=null"></span><b>' + esc(L(x.it.ar, x.it.en)) + (x.it.sub ? '<small>' + esc(x.it.sub) + '</small>' : '') + '</b></button>'; n++; });
      if (arr.length > lim) h += '<button type="button" class="ap-link" data-gsall="' + k + '">' + esc(L('عرض الكل (' + arr.length + ')', 'Show all (' + arr.length + ')')) + '</button>';
      h += '</div>';
    });
    res.innerHTML = n ? h : '<div class="ap-note">' + esc(L('لا توجد نتيجة. جرّب كلمة أخرى.', 'No results. Try another word.')) + '</div>';
    $$('[data-gs]', res).forEach((x) => x.addEventListener('click', () => exList[Number(x.dataset.gs)].act()));
    $$('[data-gsall]', res).forEach((x) => x.addEventListener('click', () => { st.all[x.dataset.gsall] = true; paint(); }));
  };
  inp.addEventListener('input', () => { st.q = inp.value; st.all = {}; paint(); });
  paint();
  loadLib().then(() => { if ($('#gs-q')) paint(); });
  if (gsMed === null) { gsMed = []; try { if (window.__adamMed) window.__adamMed.items().then((l) => { gsMed = l || []; if ($('#gs-q')) paint(); }).catch(() => {}); } catch (e) { /* تجاهل */ } }
  setTimeout(() => { try { inp.focus(); } catch (e) { /* تجاهل */ } }, 80);
}

/* ================================================================ الوصفات */
const R_BY_ID = {}; ALL_RECIPES.forEach((r) => { R_BY_ID[r.id] = r; });
const R_MEALS = [['all', 'الكل', 'All'], ['breakfast', 'فطور', 'Breakfast'], ['lunch', 'غداء', 'Lunch'], ['dinner', 'عشاء', 'Dinner'], ['snack', 'وجبة خفيفة', 'Snack'], ['drink', 'مشروبات', 'Drinks'], ['soup', 'شوربات', 'Soups'], ['fav', 'المفضلة', 'Favorites'], ['cart', 'المشتريات', 'Shopping']];
const R_TAGS = [['protein', 'بروتين عالي', 'High protein'], ['lowcarb', 'قليل كارب', 'Low carb'], ['veg', 'نباتي', 'Vegetarian'], ['budget', 'اقتصادي', 'Budget'], ['quick', 'سريع', 'Quick'], ['airfry', 'إيرفراير', 'Air fryer'], ['detox', 'ديتوكس', 'Detox'], ['light', 'قليل السعرات', 'Low calorie'], ['cream', 'كريمية', 'Creamy'], ['spicy', 'حار', 'Spicy']];
const rIng = (r) => { const sw = (plus.rswap && plus.rswap[r.id]) || {}; return r.ing.map((it, i) => (sw[i] ? { id: sw[i].id, g: sw[i].g, swapped: true } : { id: it[0], g: it[1] })); };
function rTotals(r) {
  const t = { kcal: 0, p: 0, c: 0, f: 0, g: 0 };
  rIng(r).forEach((it) => { const n = foodNutr(it.id, it.g); t.kcal += n.kcal; t.p += n.p; t.c += n.c; t.f += n.f; t.g += it.g; });
  const s = r.serv || 1; return { kcal: t.kcal / s, p: t.p / s, c: t.c / s, f: t.f / s, g: t.g / s };
}
/* صور الوصفات الحقيقية (media-recipes)، والباقي يفضل برسمة أول مكوّن */
const RECIPE_PHOTOS = new Set(['r_af_chicken_breast','r_af_chickpeas','r_af_eggplant','r_af_falafel','r_af_fish','r_af_halloumi','r_af_kofta','r_af_nuggets','r_af_shrimp','r_af_sweetpotato','r_af_veg','r_af_wedges','r_af_wings','r_avocado_toast','r_banana_pb','r_chicken_brown_rice','r_chicken_caesar','r_chicken_kofta_oven','r_chicken_potato_tray','r_chicken_shawarma_wrap','r_cod_spinach','r_cottage_veg','r_cucumber_yogurt','r_dates_pb','r_dr_ayran','r_dr_banana_oats','r_dr_chia_lemon','r_dr_coconut_lemon','r_dr_dates_milk','r_dr_green_avocado','r_dr_mango_lassi','r_dr_pomegranate','r_dr_protein_strawberry','r_dr_yansoon_ginger','r_dt_beet','r_dt_cucumber','r_dt_ginger_lemon','r_dt_green','r_dt_karkade','r_dt_orange','r_dt_strawberry','r_dt_watermelon','r_egg_almonds','r_egg_qarish_sandwich','r_energy_balls','r_fish_veg','r_foul_light','r_greek_bowl','r_hummus_plate','r_hummus_veg','r_koshari_light','r_lemon_chicken_veg','r_lentil_salad','r_lentil_stew','r_molokhia_chicken','r_mushroom_omelet','r_oat_pancakes','r_oats_banana','r_okra_meat','r_protein_smoothie','r_shakshouka_light','r_shrimp_quinoa','r_spinach_eggah','r_sweet_potato_tuna','r_tuna_bean_salad','r_tuna_pasta','r_veg_chicken_soup']);
function rPhoto(r) { if (r && r.pic) return r.pic; return r && (RECIPE_PHOTOS.has(r.id) || r.meal === 'soup') ? 'media-recipes/' + r.id + '.jpg' : ''; }
function rArt(r) { const ph = rPhoto(r); if (ph) return '<img class="ap-rphoto" src="' + ph + '" alt="" loading="lazy">'; try { const f = FOOD_BY_ID[r.ing[0][0]]; return f ? foodArt(f) : ''; } catch (e) { return ''; } }
function viewRecipes(body) {
  if (sub.openRc) return viewRecipeDetail(body, R_BY_ID[sub.openRc]);
  const meal = sub.rmeal || 'all';
  if (meal === 'cart') return viewCart(body);
  const kit = sub.rk || '';
  const tag = sub.rtag || ''; const q = normAr(sub.rq || '');
  let list = ALL_RECIPES.filter((r) => (meal === 'all' || (meal === 'fav' ? plus.fav[r.id] : r.meal === meal)) && (!tag || r.tags.indexOf(tag) !== -1) && (!(meal === 'soup' && sub.rs) || r.sub === sub.rs) && (!kit || r.kitchen === kit));
  const qf = q ? normAr(fushaQuery(sub.rq)) : ''; /* «فراخ» تجد «دجاج» */
  if (q) list = list.filter((r) => { const hay = normAr(r.ar) + ' ' + normAr(r.en) + ' ' + r.ing.map((i) => (FOOD_BY_ID[i[0]] ? normAr(FOOD_BY_ID[i[0]].ar) + ' ' + normAr(FOOD_BY_ID[i[0]].en) : '')).join(' '); return hay.indexOf(q) !== -1 || (qf && hay.indexOf(qf) !== -1); });
  const main = ['all', 'breakfast', 'lunch', 'dinner', 'snack', 'drink'];
  const chipRow = (items, cur, attr) => items.map((i) => '<button type="button" class="' + (String(i[0]) === String(cur) ? 'on' : '') + '" data-' + attr + '="' + esc(i[0]) + '">' + esc(i[1]) + '</button>').join('');
  let h = '<div class="ap-guide"><h2>' + esc(L('وصفات', 'Recipes')) + '</h2><p>' + esc(list.length + L(' وصفة محسوبة.', ' counted recipes.')) + '</p></div>';
  h += '<div class="ap-search"><small>' + esc(L('بحث', 'Search')) + '</small><input id="ap-rq" type="text" maxlength="60" placeholder="' + esc(L('دجاج، عدس، شوفان...', 'chicken, lentils, oats...')) + '" value="' + esc(sub.rq || '') + '"></div>';
  h += '<div class="abd-chips">' + chipRow(R_MEALS.filter((m) => main.indexOf(m[0]) !== -1).map((m) => [m[0], m[0] === 'snack' ? L('خفيفة', 'Light') : L(m[1], m[2])]), meal, 'rm') + '</div>';
  h += '<div class="abd-chips">' + chipRow([['', L('كل المطابخ', 'All cuisines')], ['east', L('شرقي', 'Egyptian')], ['arab', L('عربي', 'Arab')]], kit, 'rk') + '</div>';
  const extra = tag || main.indexOf(meal) === -1;
  h += '<details class="ap-fold"' + (extra ? ' open' : '') + '><summary>' + esc(L('المزيد', 'More')) + '</summary><div class="abd-chips">' + chipRow(R_MEALS.filter((m) => main.indexOf(m[0]) === -1).map((m) => [m[0], L(m[1], m[2]) + (m[0] === 'cart' ? ' (' + Object.keys(plus.cart || {}).length + ')' : '')]), meal, 'rm') + '</div><div class="abd-chips">' + chipRow([['', L('كل الأنواع', 'All types')]].concat(R_TAGS.map((t) => [t[0], L(t[1], t[2])])), tag, 'rt') + '</div></details>';
  if (meal === 'soup') h += '<div class="abd-chips">' + chipRow([['', L('كل الأقسام', 'All sections')], ['egyptian', L('مصرية وعربية', 'Egyptian & Arabic')], ['chicken_meat', L('دجاج ولحوم', 'Chicken & Meat')], ['seafood', L('أسماك', 'Seafood')], ['vegetable', L('خضار', 'Vegetables')], ['international', L('عالمية', 'International')]], sub.rs || '', 'rs') + '</div>';
  if (meal === 'drink' || tag === 'detox') h += '<div class="ap-note">' + esc(L('مشروبات الديتوكس ماء منكّه وعصائر طبيعية تساعدك على شرب سوائل أكثر. لا يوجد مشروب يطرد السموم من الجسم، فهذا عمل الكبد والكلى. وإن كان لديك سكري أو ضغط أو حمل أو أمراض كلى فاستشر طبيبًا قبل أي نظام غذائي.', 'Detox drinks are flavored water and natural juices that help you drink more fluids. No drink flushes toxins; that is the job of your liver and kidneys. If you have diabetes, high blood pressure, pregnancy or kidney disease, ask your doctor before changing your diet.')) + '</div>';
  if (tag === 'airfry') h += '<div class="ap-note">' + esc(L('أزمنة الإيرفراير وحرارته تقريبية وتختلف من جهاز لآخر. تأكد من أن الدجاج واللحم نضجا من الداخل.', 'Air fryer times and temperatures are approximate and vary by model. Make sure chicken and meat are cooked through.')) + '</div>';
  h += list.length ? '<div class="ap-rgrid">' + list.map((r) => '<button type="button" data-rc="' + r.id + '"><span class="ap-th">' + rArt(r) + '</span><b>' + esc(nameOf(r)) + '</b></button>').join('') + '</div>' : '<div class="ap-empty small">' + esc(meal === 'fav' ? L('لا توجد وصفات في المفضلة بعد.', 'No favorites yet.') : L('لا توجد وصفة مطابقة.', 'No matching recipes.')) + '</div>';
  h += '<div class="ap-note">' + esc(L('الأرقام الغذائية محسوبة من مكتبة ADAM وتقديرية. إن كانت لديك حساسية أو حالة صحية فاستشر أخصائي تغذية.', 'Nutrition numbers are calculated from the ADAM food library and are estimates. If you have an allergy or health condition, consult a dietitian.')) + '</div>';
  body.innerHTML = h;
  const ov = body.closest('#adam-plus'); if (ov) ov.classList.add('ap-focus');
  const qi = $('#ap-rq', body); if (qi) qi.addEventListener('change', () => { sub.rq = qi.value; draw(); });
  $$('[data-rm]', body).forEach((b) => b.addEventListener('click', () => { sub.rmeal = b.dataset.rm; draw(); }));
  $$('[data-rt]', body).forEach((b) => b.addEventListener('click', () => { sub.rtag = b.dataset.rt; draw(); }));
  $$('[data-rk]', body).forEach((b) => b.addEventListener('click', () => { sub.rk = b.dataset.rk; draw(); }));
  $$('[data-rs]', body).forEach((b) => b.addEventListener('click', () => { sub.rs = b.dataset.rs; draw(); }));
  $$('[data-rc]', body).forEach((b) => b.addEventListener('click', () => { sub.openRc = b.dataset.rc; sub.srv = 0; draw(); }));
}
function swapOptions(r, i) {
  const it = rIng(r)[i]; const f = FOOD_BY_ID[it.id]; if (!f) return [];
  const byProt = f.cat === 'protein' && f.p > 5; const key = byProt ? 'p' : 'c';
  const base = f[key] || 0; if (!base) return [];
  return foodsAll.filter((x) => x.cat === f.cat && x.id !== f.id && x[key] > 0 && x.cat !== 'dish').map((x) => {
    const g = Math.min(it.g * 2.5, Math.max(it.g * 0.4, it.g * base / x[key]));
    return { id: x.id, g: Math.max(5, Math.round(g / 5) * 5), d: Math.abs(x[key] - base) / base };
  }).sort((a, b) => a.d - b.d).slice(0, 8);
}
function viewRecipeDetail(body, r) {
  if (!r) { sub.openRc = ''; return viewRecipes(body); }
  const sel = sub.srv || r.serv; const k = sel / r.serv; const t = rTotals(r);
  const mealTx = tl({ breakfast: ['فطور', 'Breakfast'], lunch: ['غداء', 'Lunch'], dinner: ['عشاء', 'Dinner'], snack: ['وجبة خفيفة', 'Snack'], drink: ['مشروبات', 'Drinks'], soup: ['شوربة', 'Soup'] }, r.meal);
  const tags = r.tags.map((g) => (R_TAGS.find((x) => x[0] === g) || ['', g, g])[lang() === 'en' ? 2 : 1]);
  let h = '<button type="button" class="hidden" id="ap-back"></button><div class="ap-guide"><h2>' + esc(nameOf(r)) + '</h2><p>' + esc([mealTx].concat(tags.slice(0, 2)).concat([r.min + L(' دقيقة', ' min')]).join(' · ')) + '</p></div>';
  h += '<div class="ap-fhero tall">' + (rPhoto(r) ? '<img src="' + rPhoto(r) + '" alt="">' : rArt(r)) + '</div>';
  if (pregAllowed()) {
    const fl = pregFlags(r).filter((f) => pregnantNow() || f.l === 'avoid' || r.meal === 'drink');
    if (fl.length) h += '<div class="ap-warn"><b>' + esc(L('للحامل', 'In pregnancy')) + '</b><br>' + fl.map((f) => esc(L(f.ar, f.en))).join('<br>') + '</div>';
  }
  h += '<div class="ap-4box"><div><b class="k">' + Math.round(t.kcal) + '</b><small>' + esc(L('سعرة', 'kcal')) + '</small></div><div><b>' + Math.round(t.p) + '</b><small>' + esc(L('بروتين', 'Protein')) + '</small></div><div><b>' + Math.round(t.c) + '</b><small>' + esc(L('كارب', 'Carbs')) + '</small></div><div><b>' + Math.round(t.f) + '</b><small>' + esc(L('دهون', 'Fat')) + '</small></div></div>';
  h += '<div class="ap-serv"><b>' + esc(L('المكونات', 'Ingredients')) + '</b><span>' + esc(L('الحصص', 'Servings')) + ' <button type="button" id="ap-sminus" aria-label="-">-</button><b>' + sel + '</b><button type="button" id="ap-splus" aria-label="+">+</button></span></div><div class="ap-rows">';
  rIng(r).forEach((it, i) => { const f = FOOD_BY_ID[it.id]; h += '<div class="ap-frow"><span class="ap-th">' + (f ? foodArt(f) : '') + '</span><b>' + esc(f ? nameOf(f) : it.id) + (it.swapped ? '<small>' + esc(L('بديل', 'swap')) + '</small>' : '') + '</b><em>' + r5(it.g * k) + ' ' + esc(L('جم', 'g')) + '</em><button type="button" class="ap-link" data-sw="' + i + '">' + esc(L('بدّل', 'Swap')) + '</button></div>'; });
  const xs = (r.x && r.x[lang()]) || []; if (xs.length) h += '<p class="ap-note">' + esc(xs.join(lang() === 'en' ? ', ' : '، ')) + '</p>';
  h += '</div><div id="ap-swbox"></div>';
  h += '<div class="ap-sec"><b>' + esc(L('الطريقة', 'Method')) + '</b></div><div class="ap-card">' + r.st[lang()].map((s, i) => '<div class="ap-step"><div class="ap-wk">' + (i + 1) + '</div><div class="ap-st"><span class="ap-p">' + esc(s) + '</span></div></div>').join('') + '</div>';
  if (r.allergens || r.prep_min || r.storage) {
    h += '<div class="ap-sec"><b>' + esc(L('تفاصيل إضافية', 'More details')) + '</b></div><div class="ap-card">';
    if (r.allergens && r.allergens.length) h += '<div class="ap-food"><span>' + esc(L('مسببات الحساسية', 'Allergens')) + '</span><em>' + esc(r.allergens.map((a) => ({ dairy: L('ألبان','Dairy'), gluten: L('قمح/جلوتين','Wheat/gluten'), gluten_traces: L('شوفان (آثار قمح)','Oats (wheat traces)'), egg: L('بيض','Egg'), soy: L('صويا','Soy'), fish: L('أسماك','Fish'), shellfish: L('قشريات','Crustaceans'), molluscs: L('رخويات','Molluscs'), celery: L('كرفس','Celery'), sesame: L('سمسم','Sesame') }[a] || a)).join(L('، ', ', '))) + '</em></div>';
    if (r.prep_min) h += '<div class="ap-food"><span>' + esc(L('وقت التحضير / الطهي', 'Prep / cook')) + '</span><em>' + r.prep_min + ' / ' + r.cook_min + esc(L(' دقيقة', ' min')) + '</em></div>';
    if (r.weight_basis === 'raw') h += '<div class="ap-food"><span>' + esc(L('الأوزان', 'Weights')) + '</span><em>' + esc(L('نيئة', 'Raw')) + '</em></div>';
    if (r.storage) h += '<div class="ap-food"><span>' + esc(L('التخزين', 'Storage')) + '</span><em>' + esc(r.storage[lang()] || r.storage.ar) + '</em></div>';
    h += '</div>';
  }
  h += '<div class="ap-bottom two"><button type="button" class="ap-btn" id="ap-rlog">' + esc(L('سجّلها في طعامي', 'Log in my food')) + '</button><button type="button" class="ap-btn ghost" id="ap-rcart">' + esc(L('للمشتريات', 'To shopping')) + '</button></div><div class="ap-actions"><button type="button" class="ap-btn ghost" id="ap-rfav">' + esc(plus.fav[r.id] ? L('احذفها من المفضلة', 'Remove favorite') : L('أضفها إلى المفضلة', 'Add to favorites')) + '</button><button type="button" class="ap-btn ghost" id="ap-rshare">' + esc(L('شارك', 'Share')) + '</button></div>';
  body.innerHTML = h;
  const ov = body.closest('#adam-plus'); if (ov) ov.classList.add('ap-focus');
  $('#ap-back', body).addEventListener('click', () => { sub.openRc = ''; draw(); });
  $('#ap-sminus', body).addEventListener('click', () => { sub.srv = Math.max(1, sel - 1); draw(); });
  $('#ap-splus', body).addEventListener('click', () => { sub.srv = Math.min(8, sel + 1); draw(); });
  $$('[data-sw]', body).forEach((b) => b.addEventListener('click', () => {
    const i = Number(b.dataset.sw); const opts = swapOptions(r, i); const box = $('#ap-swbox', body);
    box.innerHTML = opts.length ? '<div class="ap-card"><div class="ap-row"><b>' + esc(L('بدّل بـ', 'Swap with')) + '</b><button type="button" class="ap-btn small ghost" id="ap-swx">' + esc(L('إلغاء', 'Cancel')) + '</button></div>' + opts.map((o, n) => { const f = FOOD_BY_ID[o.id]; return '<button type="button" class="ap-ex" data-so="' + n + '"><span class="ap-exn"><b>' + esc(nameOf(f)) + '</b></span><em>' + r5(o.g * k) + ' ' + esc(L('جم', 'g')) + '</em></button>'; }).join('') + '<div class="ap-note">' + esc(L('الكمية مضبوطة تقريبًا على القيمة الغذائية نفسها.', 'The amount is adjusted to roughly match the nutrition.')) + '</div></div>' : '<div class="ap-empty small">' + esc(L('لا توجد بدائل مناسبة لهذا المكوّن.', 'No suitable swaps for this ingredient.')) + '</div>';
    try { box.scrollIntoView({ block: 'nearest' }); } catch (e) { /* تجاهل */ }
    const x = $('#ap-swx', box); if (x) x.addEventListener('click', () => { box.innerHTML = ''; });
    $$('[data-so]', box).forEach((s) => s.addEventListener('click', () => { const o = opts[Number(s.dataset.so)]; plus.rswap = plus.rswap || {}; plus.rswap[r.id] = plus.rswap[r.id] || {}; plus.rswap[r.id][i] = { id: o.id, g: o.g }; persist(); draw(); }));
  }));
  $('#ap-rlog', body).addEventListener('click', () => { foodToday().push({ id: 'recipe:' + r.id, name: nameOf(r), g: Math.round(t.g), kcal: t.kcal, p: t.p }); persist(); toast(L('سُجّلت في طعامي', 'Logged in My food')); });
  $('#ap-rcart', body).addEventListener('click', () => { plus.cart = plus.cart || {}; rIng(r).forEach((it) => { const c = plus.cart[it.id] || { g: 0, done: 0 }; c.g += it.g * k; c.done = 0; plus.cart[it.id] = c; }); persist(); toast(L('اتضافت للمشتريات', 'Added to the shopping list')); });
  $('#ap-rfav', body).addEventListener('click', () => { if (plus.fav[r.id]) delete plus.fav[r.id]; else plus.fav[r.id] = 1; persist(); draw(); });
  $('#ap-rshare', body).addEventListener('click', async () => {
    const text = nameOf(r) + '\n' + rIng(r).map((it) => '- ' + (FOOD_BY_ID[it.id] ? nameOf(FOOD_BY_ID[it.id]) : it.id) + ': ' + r5(it.g * k) + L(' جم', ' g')).join('\n') + '\n\n' + r.st[lang()].map((s, i) => (i + 1) + '. ' + s).join('\n') + '\n\nADAM - adamxfit.com';
    try { if (navigator.share) await navigator.share({ title: nameOf(r), text: text }); else if (navigator.clipboard) { await navigator.clipboard.writeText(text); toast(L('اتنسخت الوصفة', 'Recipe copied')); } } catch (e) { /* ألغى */ }
  });
}
function viewCart(body) {
  plus.cart = plus.cart || {};
  const ids = Object.keys(plus.cart);
  const fmt = (g) => (g >= 1000 ? (Math.round(g / 100) / 10) + ' ' + L('كجم', 'kg') : r5(g) + ' ' + L('جم', 'g'));
  let h = '<button type="button" class="hidden" data-bc-back></button><div class="ap-guide"><h2>' + esc(L('قائمة المشتريات', 'Shopping list')) + '</h2><p>' + esc(L('مكوّنات الوصفات التي أضفتها.', 'Ingredients of the recipes you added.')) + '</p></div>';
  if (!ids.length) h += '<div class="ap-empty small">' + esc(L('القائمة فارغة. افتح أي وصفة واضغط "للمشتريات".', 'The list is empty. Open a recipe and tap "To shopping".')) + '</div>';
  else {
    const CATS = ['protein', 'dairy', 'carb', 'veg', 'fruit', 'fat', 'dish', 'drink', 'supplement'];
    ids.sort((a, b) => CATS.indexOf((FOOD_BY_ID[a] || {}).cat) - CATS.indexOf((FOOD_BY_ID[b] || {}).cat));
    h += '<div class="ap-rows">' + ids.map((id) => '<button type="button" class="ap-frow' + (plus.cart[id].done ? ' done' : '') + '" data-cg="' + esc(id) + '" aria-pressed="' + (plus.cart[id].done ? 'true' : 'false') + '"><span class="ap-th">' + foodThumb(id) + '</span><b>' + esc(FOOD_BY_ID[id] ? nameOf(FOOD_BY_ID[id]) : id) + '<small>' + esc(fmt(plus.cart[id].g)) + '</small></b></button>').join('') + '</div><p class="ap-note">' + esc(L('اضغط على الصنف لتعلّم أنك اشتريته.', 'Tap an item to mark it as bought.')) + '</p><div class="ap-serv"><button type="button" class="ap-link" id="ap-cclean">' + esc(L('احذف ما اشتريته', 'Remove bought items')) + '</button><button type="button" class="ap-link" id="ap-cclear">' + esc(L('احذف الكل', 'Clear all')) + '</button></div><div class="ap-bottom"><button type="button" class="ap-btn" id="ap-cshare2">' + esc(L('شارك القائمة', 'Share list')) + '</button></div>';
  }
  body.innerHTML = h;
  const ov = body.closest('#adam-plus'); if (ov) ov.classList.add('ap-focus');
  $('[data-bc-back]', body).addEventListener('click', () => { sub.rmeal = 'all'; draw(); });
  $$('[data-cg]', body).forEach((c) => c.addEventListener('click', () => { const it = plus.cart[c.dataset.cg]; it.done = it.done ? 0 : 1; persist(); c.classList.toggle('done', !!it.done); c.setAttribute('aria-pressed', it.done ? 'true' : 'false'); }));
  const sh = $('#ap-cshare2', body); if (sh) sh.addEventListener('click', async () => { const text = ids.map((id) => '- ' + (FOOD_BY_ID[id] ? nameOf(FOOD_BY_ID[id]) : id) + ': ' + fmt(plus.cart[id].g)).join('\n'); try { if (navigator.share) await navigator.share({ title: L('قائمة المشتريات', 'Shopping list'), text: text }); else if (navigator.clipboard) { await navigator.clipboard.writeText(text); toast(L('نُسخت القائمة', 'Copied')); } } catch (e) { /* ألغى */ } });
  const cl = $('#ap-cclean', body); if (cl) cl.addEventListener('click', () => { ids.forEach((id) => { if (plus.cart[id].done) delete plus.cart[id]; }); persist(); draw(); });
  const ca = $('#ap-cclear', body); if (ca) ca.addEventListener('click', () => { if (window.confirm(L('هل تحذف القائمة كلها؟', 'Clear the whole list?'))) { plus.cart = {}; persist(); draw(); } });
}

/* ================================================================ عدد الوجبات */
function mealGroups(day, n) {
  const keys = Object.keys(day).filter((k) => (day[k] || []).length);
  const mk = (list) => { const m = {}; list.forEach((it) => { m[it.id] = (m[it.id] || 0) + it.g; }); return Object.keys(m).map((id) => ({ id: id, g: m[id] })); };
  const nm = (k) => (MEAL_NAME[k] ? L(MEAL_NAME[k][0], MEAL_NAME[k][1]) : k);
  if (!n || n >= keys.length) return keys.map((k) => ({ name: nm(k), items: day[k] }));
  const kc = keys.map((k) => dayTotals({ x: day[k] }, 1).kcal);
  let best = null;
  const cuts = [];
  const rec = (start, left) => {
    if (left === 0) { const b = [0].concat(cuts, [keys.length]); let mx = 0; for (let i = 0; i < b.length - 1; i++) { const s = kc.slice(b[i], b[i + 1]).reduce((a, x) => a + x, 0); if (s > mx) mx = s; } if (!best || mx < best.mx) best = { mx: mx, b: b.slice() }; return; }
    for (let i = start; i <= keys.length - left; i++) { cuts.push(i); rec(i + 1, left - 1); cuts.pop(); }
  };
  rec(1, n - 1);
  const names = n === 3 ? [nm('breakfast'), nm('lunch'), nm('dinner')] : n === 2 ? [L('الوجبة الأولى', 'First meal'), L('الوجبة الثانية', 'Second meal')] : [L('وجبة واحدة', 'One meal')];
  const out = [];
  for (let i = 0; i < best.b.length - 1; i++) { const items = []; keys.slice(best.b[i], best.b[i + 1]).forEach((k) => items.push.apply(items, day[k])); out.push({ name: names[i], items: mk(items) }); }
  return out;
}

/* ================================================================ ملفي (بيانات + صوت + ساعة) */
function guestBanner() {
  if (EMAIL || sub.noGuestBar) return '';
  return '<div class="ap-guest"><span>' + esc(L('أنت داخل كزائر: بياناتك محفوظة على جهازك فقط.', 'You are a guest: your data is saved on this device only.')) + '</span><button type="button" class="ap-btn small" id="ap-gsign">' + esc(L('سجّل لتُحفظ', 'Sign up to keep it')) + '</button></div>';
}
function wireGuest(body) {
  const b = $('#ap-gsign', body); if (!b) return;
  b.addEventListener('click', () => { close(); const s = document.getElementById('welcome-start-btn'); if (s) s.click(); });
}
/* ===== حمل التدريب: RPE × دقايق (ADAM+) ===== */
function ldDayMap() {
  const m = {};
  (plus.sessions || []).forEach((x) => { const v = Number(x.ld) || 0; if (x.d && v > 0) m[x.d] = (m[x.d] || 0) + v; });
  return m;
}
function ldStats() {
  const m = ldDayMap(); const today = stamp();
  const sum = (from, to) => { let t = 0; for (let i = from; i <= to; i++) t += m[addDays(today, -i)] || 0; return t; };
  const daily = []; for (let i = 6; i >= 0; i--) daily.push(m[addDays(today, -i)] || 0);
  const acute = sum(0, 6), prev = sum(7, 13), chronic = sum(0, 27) / 4;
  const mean = daily.reduce((a, b) => a + b, 0) / 7;
  const sd = Math.sqrt(daily.reduce((a, b) => a + (b - mean) * (b - mean), 0) / 6);
  const mono = sd > 0 && daily.filter((x) => x > 0).length >= 3 ? mean / sd : null;
  const days = Object.keys(m).sort(); const first = days[0];
  const span = first ? Math.round((new Date(today + 'T12:00:00') - new Date(first + 'T12:00:00')) / 864e5) : 0;
  const acwr = chronic > 0 && span >= 21 ? acute / chronic : null;
  return { acute: Math.round(acute), prev: Math.round(prev), chronic: Math.round(chronic), acwr: acwr, mono: mono, strain: mono != null ? Math.round(acute * mono) : null, daily: daily, span: span, any: days.length > 0 };
}
function ldAdvice(st) {
  if (!st.any) return [L('سجّل جلساتك بضعة أسابيع لنحسب لك حملك.', 'Log your sessions for a few weeks so we can work out your load.'), ''];
  if (st.acwr == null) return [L('نحتاج إلى 3 أسابيع من التسجيل لنحسب النسبة بين حمل الأسبوع وحملك المعتاد.', 'We need 3 weeks of logging to compare this week with your usual load.'), ''];
  if (st.acwr > 1.5) return [L('قفز حملك هذا الأسبوع فوق المعتاد. خفّف قليلًا وزِد النوم والتعافي حتى يستقر.', 'This week jumped well above your usual load. Ease off and prioritise sleep and recovery.'), 'bad'];
  if (st.acwr < 0.8) return [L('حملك أقل من المعتاد. إن كان ذلك مقصودًا (راحة) فلا بأس، وإن لم يكن فارجع تدريجيًا.', 'Your load is below your usual. Fine if planned rest; otherwise build back gradually.'), 'warn'];
  if (st.mono != null && st.mono > 2) return [L('تدريبك متشابه كل يوم. غيّر الشدة بين الأيام واجعل فيها يومًا خفيفًا.', 'Your days look too similar. Vary intensity and include an easy day.'), 'warn'];
  return [L('حملك في المنطقة الآمنة مقارنة بالمعتاد.', 'Your load is in the safe zone compared with your usual.'), 'ok'];
}
function loadHtml() {
  const st = ldStats(); const adv = ldAdvice(st);
  const cell = (v, lb) => '<div class="ap-card" style="flex:1;flex:1 1 42%;min-width:92px;margin:0;text-align:center"><div class="ap-bigt" style="font-size:22px;margin:0">' + esc(v) + '</div><small class="mu">' + esc(lb) + '</small></div>';
  let h = '<div class="ap-sec"><b>' + esc(L('حمل التدريب', 'Training load')) + '</b></div><div class="ap-card" id="ap-ld">';
  h += '<p class="ap-p">' + esc(L('حمل الجلسة = المجهود (1 إلى 10) × الدقائق. يساعدك على معرفة ما إذا كنت تزيد الحمل بسرعة.', 'Session load = effort (1-10) x minutes. It shows whether you are ramping up too fast.')) + '</p>';
  h += '<div style="display:flex;gap:8px;flex-wrap:wrap">' + cell(st.acute, L('حمل آخر ٧ أيام', '7-day load')) + cell(st.acwr == null ? '—' : st.acwr.toFixed(2), 'ACWR') + cell(st.mono == null ? '—' : st.mono.toFixed(1), L('التكرار', 'Monotony')) + cell(st.strain == null ? '—' : st.strain, L('الإجهاد', 'Strain')) + '</div>';
  h += '<div class="ap-note" style="margin-top:10px">' + esc(adv[0]) + '</div>';
  if (st.prev > 0 && st.acute > 0) { const ch = Math.round((st.acute - st.prev) / st.prev * 100); h += '<p class="ap-p mu">' + esc(L('مقارنة بالأسبوع السابق: ', 'Versus last week: ') + (ch > 0 ? '+' : '') + ch + '%') + '</p>'; }
  h += '<div class="ap-three"><label>' + esc(L('الدقائق', 'Minutes')) + '<input id="ld-m" type="number" min="1" max="600" inputmode="numeric" placeholder="45"></label><label>' + esc(L('المجهود (١-١٠)', 'Effort (1-10)')) + '<input id="ld-r" type="number" min="1" max="10" inputmode="numeric" placeholder="7"></label><label>' + esc(L('التاريخ', 'Date')) + '<input id="ld-d" type="date" value="' + stamp() + '" max="' + stamp() + '"></label></div>';
  h += '<input id="ld-t" type="text" maxlength="40" placeholder="' + esc(L('اسم الجلسة (اختياري)', 'Session name (optional)')) + '">';
  h += '<div class="ap-actions"><button type="button" class="ap-btn" id="ld-add">' + esc(L('سجّل الجلسة', 'Log session')) + '</button></div>';
  const mine = (plus.sessions || []).map((x, i) => [x, i]).filter((a) => a[0].ld > 0).slice(0, 5);
  if (mine.length) h += mine.map((a) => '<div class="ap-food"><span>' + esc(a[0].t || L('تمرين', 'Workout')) + ' <small class="mu">' + esc(a[0].d) + '</small></span><em>' + a[0].m + esc(L(' د', ' min')) + ' × ' + a[0].rpe + ' = ' + a[0].ld + '</em><button type="button" class="ap-x" data-lddel="' + a[1] + '" aria-label="' + esc(L('احذف', 'Delete')) + '"></button></div>').join('');
  return h + '</div>';
}
function wireLoad(body, re) {
  const add = $('#ld-add', body); if (!add) return;
  add.addEventListener('click', () => {
    const m = Math.round(Number($('#ld-m', body).value)), r = Math.round(Number($('#ld-r', body).value));
    let d = $('#ld-d', body).value || stamp(); if (d > stamp()) d = stamp();
    if (!(m >= 1 && m <= 600) || !(r >= 1 && r <= 10)) { toast(L('اكتب الدقائق من 1 إلى 600 والمجهود من 1 إلى 10', 'Enter minutes 1-600 and effort 1-10')); return; }
    plus.sessions = plus.sessions || [];
    plus.sessions.push({ d: d, t: ($('#ld-t', body).value || '').trim().slice(0, 40), s: m * 60, m: m, rpe: r, ld: m * r, man: 1 });
    plus.sessions.sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0));
    plus.sessions = plus.sessions.slice(0, 150);
    persist(); toast(L('اتسجلت', 'Logged')); re();
  });
  $$('[data-lddel]', body).forEach((b) => b.addEventListener('click', () => { const i = Number(b.dataset.lddel); if (plus.sessions && plus.sessions[i]) { plus.sessions.splice(i, 1); persist(); re(); } }));
}

/* «ملفي» (التصميم المعتمد 212-214): البيانات، ثم قائمة الصوت والساعة وحمل التدريب */
const meHead = (title, sub2) => '<div class="ap-guide"><h2>' + esc(title) + '</h2><p>' + esc(sub2) + '</p></div>';
const meFocus = (body) => { const ov = body.closest('#adam-plus'); if (ov) ov.classList.add('ap-focus', 'ap-scr'); };
const meGo = (v) => { sub.mev = v; draw(); const b = $('#ap-body'); if (b) b.scrollTop = 0; };
function meSubHead(body, html, back) {
  body.innerHTML = '<button type="button" class="hidden" data-bc-back></button>' + html;
  meFocus(body);
  $('[data-bc-back]', body).addEventListener('click', () => meGo(back));
}
function meMenu(body) {
  const row = (id, pic, label) => '<button type="button" class="ap-frow ap-menurow" data-mego="' + id + '"><span class="ap-th"><img src="' + pic + '" alt=""></span><b>' + esc(label) + '</b><em>' + (lang() === 'ar' ? '‹' : '›') + '</em></button>';
  meSubHead(body, meHead(L('ملفي', 'My profile'), L('الصوت والساعة وحمل التدريب.', 'Sound, watch and training load.')) + '<button type="button" class="ap-rolebar" id="me-role">' + esc(L('دورك الحالي: متدرب', 'Current role: trainee')) + (document.querySelector('#adam-role-pill.arp-on') ? esc(L(' · بدّل الدور', ' · Switch role')) : '') + '</button><div class="ap-rows">' + row('sound', 'assets/c/me-coach.webp', L('الصوت والاهتزاز', 'Sound and vibration')) + row('watch', 'assets/c/me-watch.webp', L('ربط الساعة بالبلوتوث', 'Connect a watch')) + row('load', 'assets/c/me-load.webp', L('حمل التدريب', 'Training load')) + row('log', 'assets/c/plan-hero.webp', L('سجل الجلسات', 'Session log')) + row('progress', 'assets/c/me-progress.webp', L('تقدّمي', 'My progress')) + row('store', 'media-adam/store/clothing.webp', L('المتجر', 'Store')) + row('alerts', 'assets/c/me-avatar.webp', L('الإشعارات', 'Alerts')) + row('support', 'assets/c/sup-0.webp', L('الدعم', 'Support')) + row('privacy', 'assets/c/prv-3.webp', L('سياسة الخصوصية', 'Privacy policy')) + row('terms', 'assets/c/trm-0.webp', L('شروط الاستخدام', 'Terms of use')) + '</div>', '');
  $('#me-role', body).addEventListener('click', () => { const p = document.querySelector('#adam-role-pill.arp-on'); if (p) { close(); p.click(); } });
  $$('[data-mego]', body).forEach((b) => b.addEventListener('click', () => {
    const to = { progress: 'ctab-progress', store: 'ctab-store', alerts: 'notif-bell' }[b.dataset.mego];
    if (!to) return meGo(b.dataset.mego);
    close(); const tab = document.getElementById(to); if (tab) tab.click();
  }));
}
function meSound(body) {
  const c = cfg();
  const group = (title, items, cur, attr) => '<b class="bc-h">' + esc(title) + '</b><div class="abd-chips">' + items.map((i) => '<button type="button" class="' + (String(i[0]) === String(cur) ? 'on' : '') + '" data-' + attr + '="' + esc(i[0]) + '">' + esc(i[1]) + '</button>').join('') + '</div>';
  let h = meHead(L('الصوت والاهتزاز', 'Sound and vibration'), L('أثناء التمرين والراحة.', 'During workouts and rests.'));
  h += '<div class="ap-fhero tall"><img src="assets/c/me-sound.webp" alt=""></div>';
  h += group(L('أثناء التمرين', 'During workouts'), [['chime', L('نغمة', 'Chime')], ['voice', L('نغمة وصوت', 'Chime and voice')], ['off', L('صامت', 'Muted')]], c.snd, 'mesn');
  h += group(L('الاهتزاز', 'Vibration'), [['1', L('مفعّل', 'On')], ['0', L('متوقف', 'Off')]], c.vib === false ? '0' : '1', 'mevb');
  h += group(L('الراحة بين المجموعات', 'Rest between sets'), [30, 45, 60, 90, 120].map((n) => [n, n + L(' ث', 's')]), c.rest, 'mers');
  h += group(L('إحماء قبل كل تمرين', 'Warm-up before every workout'), [['1', L('نعم', 'Yes')], ['0', L('لا', 'No')]], c.warm ? '1' : '0', 'mewm');
  h += group(L('أسبوعك يبدأ يوم', 'Your week starts on'), [0, 1, 2].map((n) => [String(n), L(WEEKDAYS[n][0], WEEKDAYS[n][1])]), String(wStart()), 'mews');
  h += '<p class="ap-note">' + esc(L('الاهتزاز يعمل على أندرويد، ويمنعه المتصفح على آيفون.', 'Vibration works on Android. iPhone browsers block it.')) + '</p><div class="ap-bottom"><button type="button" class="ap-btn" id="me-test">' + esc(L('جرّب الصوت', 'Test sound')) + '</button></div>';
  meSubHead(body, h, 'menu');
  const upd = (o) => { plus.set = Object.assign({}, plus.set || {}, o); persist(); const top = $('#ap-body').scrollTop; meSound(body); $('#ap-body').scrollTop = top; };
  $$('[data-mesn]', body).forEach((b) => b.addEventListener('click', () => { upd({ snd: b.dataset.mesn }); cue('set'); }));
  $$('[data-mevb]', body).forEach((b) => b.addEventListener('click', () => { upd({ vib: b.dataset.mevb === '1' }); buzz(120); }));
  $$('[data-mers]', body).forEach((b) => b.addEventListener('click', () => upd({ rest: Number(b.dataset.mers) })));
  $$('[data-mewm]', body).forEach((b) => b.addEventListener('click', () => upd({ warm: b.dataset.mewm === '1' })));
  $$('[data-mews]', body).forEach((b) => b.addEventListener('click', () => upd({ wstart: Number(b.dataset.mews) })));
  $('#me-test', body).addEventListener('click', () => { cue('done'); });
}
function meWatch(body) {
  const step = (n, pic, t1, t2) => '<div class="ap-frow"><span class="ap-th"><img src="' + pic + '" alt=""></span><b>' + esc(t1) + '<small>' + esc(t2) + '</small></b><em>' + n + '</em></div>';
  let h = meHead(L('ربط الساعة بالبلوتوث', 'Connect a watch'), L('نبضك مباشرةً أثناء التمرين.', 'Your heart rate live while you train.'));
  h += '<div class="ap-watchbox"><div class="ap-watch"><small>' + esc(L('نبض القلب', 'Heart rate')) + '</small><img src="assets/c/ev-marathon.webp" alt=""><b id="ap-hrnow">' + (hr.on && hr.bpm ? hr.bpm : '--') + '</b><span>' + esc(L('نبضة في الدقيقة', 'beats a minute')) + '</span>' +
    (hr.on ? '<button type="button" class="ap-pill" id="ap-hroff">' + esc(L('إيقاف', 'Stop')) + '</button>' : '') + '</div></div>';
  h += '<div class="ap-rows">' + step(1, 'assets/c/me-avatar.webp', L('على الساعة', 'On the watch'), L('فعّل بث النبض', 'Turn on heart-rate broadcast')) +
    step(2, 'assets/c/me-coach.webp', L('افتح ADAM', 'Open ADAM'), L('Chrome على أندرويد أو الكمبيوتر', 'Chrome on Android or a computer')) +
    step(3, 'assets/c/me-watch.webp', L('آيفون', 'iPhone'), L('يحتاج إلى تطبيق بث آخر', 'Needs a separate broadcasting app')) + '</div>';
  h += '<p class="ap-note">' + esc(L('بعد الربط يظهر النبض أثناء التمرين ومنطقة المجهود، ومتوسط النبض بعد الجلسة.', 'Once connected you see your heart rate and effort zone while training, and the average afterwards.')) + '</p>';
  h += '<details class="ap-fold"><summary>' + esc(L('تفعيل البث حسب نوع ساعتك', 'Turning on broadcast by brand')) + '</summary><p class="ap-note">' + esc(L('Garmin: Broadcast Heart Rate. Amazfit/Zepp: مشاركة النبض. Huawei: مشاركة بيانات النبض. Polar/Wahoo وأحزمة الصدر تعمل مباشرةً. آيفون وSafari لا يدعمان بلوتوث الويب، وساعة Apple لا تبث النبض بنفسها.', 'Garmin: Broadcast Heart Rate. Amazfit/Zepp: heart-rate sharing. Huawei: share heart-rate data. Polar/Wahoo and chest straps work directly. iPhone and Safari do not support web Bluetooth, and Apple Watch does not broadcast on its own.')) + '</p></details>';
  h += '<p class="ap-note">' + esc(hrOk() ? L('هذا المتصفح يدعم البلوتوث.', 'This browser supports Bluetooth.') : L('هذا المتصفح لا يدعم البلوتوث.', 'This browser does not support Bluetooth.')) + '</p>';
  h += '<div class="ap-bottom"><button type="button" class="ap-btn" id="ap-phr">' + esc(hr.on ? L('الساعة متصلة', 'Watch connected') : L('وصّل الساعة', 'Connect watch')) + '</button></div>';
  meSubHead(body, h, 'menu');
  $('#ap-phr', body).addEventListener('click', async () => { if (hr.on) return; if (await connectHR()) meWatch(body); });
  const off = $('#ap-hroff', body); if (off) off.addEventListener('click', () => { try { hr.dev.gatt.disconnect(); } catch (e) { /* مفصولة */ } hr.on = false; hr.bpm = 0; meWatch(body); });
}
function meLoad(body) {
  let h = meHead(L('حمل التدريب', 'Training load'), L('جلساتك ومجهودك.', 'Your sessions and effort.')) + loadHtml();
  const ss = plus.sessions || [];
  if (ss.length) h += '<div class="ap-sec"><b>' + esc(L('آخر جلساتي', 'My recent sessions')) + '</b></div><div class="ap-card">' + ss.slice(0, 8).map((x) => '<div class="ap-food"><span>' + esc(x.t || L('تمرين', 'Workout')) + ' <small class="mu">' + esc(x.d) + '</small></span><em>' + Math.max(1, Math.round(x.s / 60)) + esc(L(' د', ' min')) + (x.avg ? ' · ' + x.avg + ' bpm' : '') + '</em></div>').join('') + '</div>';
  meSubHead(body, h, 'menu');
  wireLoad(body, () => meLoad(body));
}
/* سجل الجلسات (التصميم المعتمد 259) */
function meLog(body) {
  const ss = plus.sessions || [];
  const hasVol = ss.some((x) => x.vol > 0);
  const day = (d) => { const p = String(d || '').split('-').map(Number); return new Date(p[0], (p[1] || 1) - 1, p[2] || 1); };
  const age = (d) => Math.round((day(stamp()) - day(d)) / 864e5);
  const total = ss.reduce((a, x) => a + (Number(x.vol) || 0), 0);
  const mins = (x) => Math.max(1, Math.round((x.s || 0) / 60));
  const recent = ss.filter((x) => age(x.d) < 28);
  const span = recent.length ? Math.max(1, Math.ceil((Math.max.apply(null, recent.map((x) => age(x.d))) + 1) / 7)) : 1;
  const perWeek = Math.round(new Set(recent.map((x) => x.d)).size / span);
  const weeks = [5, 4, 3, 2, 1, 0].map((w) => ss.filter((x) => { const a = age(x.d); return a >= w * 7 && a < (w + 1) * 7; }).reduce((a, x) => a + (hasVol ? Number(x.vol) || 0 : mins(x)), 0));
  const top = Math.max.apply(null, weeks) || 1;
  const short = (v) => (v >= 1000 ? (Math.round(v / 100) / 10) + '' : String(v));
  const big = total >= 10000 ? Math.round(total / 1000) + L(' ألف', 'k') : String(total);
  const stat = (v, label, hi) => '<div><b' + (hi ? ' class="hi"' : '') + '>' + v + '</b><span>' + esc(label) + '</span></div>';
  let h = meHead(L('سجل الجلسات', 'Session log'), hasVol ? L('مجموع الوزن × التكرارات في كل جلسة.', 'Weight × reps for every session.') : L('جلساتك ومدتها.', 'Your sessions and how long they took.'));
  h += '<div class="ap-tstats">' + stat(ss.length, L('جلسة', 'sessions'), true) + (hasVol ? stat(esc(big), L('كجم', 'kg')) : stat(ss.reduce((a, x) => a + mins(x), 0), L('دقيقة', 'min'))) + stat(perWeek, L('أيام في الأسبوع', 'days a week')) + '</div>';
  if (!ss.length) h += '<div class="ap-note">' + esc(L('لا توجد جلسات بعد. ابدأ تمرينًا من خطتك وسيُسجَّل هنا.', 'No sessions yet. Start a workout from your plan and it shows up here.')) + '</div>';
  else {
    const x = (i) => 20 + i * 62; const y = (v) => 78 - (v / top) * 54;
    h += '<div class="ap-card ap-logchart"><small>' + esc(hasVol ? L('حجم التمرين (ألف كجم) آخر 6 أسابيع', 'Training volume (tonnes), last 6 weeks') : L('دقائق التمرين آخر 6 أسابيع', 'Training minutes, last 6 weeks')) + '</small><svg viewBox="0 0 350 100" dir="ltr" role="img" aria-label="' + esc(L('رسم الأسابيع', 'Weekly chart')) + '"><polyline points="' + weeks.map((v, i) => x(i) + ',' + y(v)).join(' ') + '"></polyline>' +
      weeks.map((v, i) => '<circle cx="' + x(i) + '" cy="' + y(v) + '" r="3.5"></circle><text class="v" x="' + x(i) + '" y="' + (y(v) - 8) + '">' + (v ? (hasVol ? short(v) : v) : 0) + '</text><text x="' + x(i) + '" y="96">' + (6 - i) + '</text>').join('') + '</svg></div>';
    h += '<div class="ap-rows">' + ss.slice(0, 30).map((s) => { const wd = WEEKDAYS[dayIdx(day(s.d))]; const meta = (s.ex ? s.ex + L(' تمارين · ', ' exercises · ') : '') + mins(s) + L(' دقيقة', ' min'); return '<div class="ap-frow"><span class="ap-th"><img src="assets/c/plan-hero.webp" alt=""></span><b>' + esc((s.t ? String(s.t).split(' · ')[0] + ' · ' : '') + L(wd[0], wd[1])) + '<small>' + esc(meta + ' · ' + s.d) + '</small></b><em>' + (s.vol > 0 ? s.vol + L(' كجم', ' kg') : '') + '</em></div>'; }).join('') + '</div>';
  }
  if (ss.length) h += '<div class="ap-bottom"><button type="button" class="ap-btn" id="me-logshare">' + esc(L('شارك السجل', 'Share the log')) + '</button></div>';
  meSubHead(body, h, 'menu');
  const sh = $('#me-logshare', body); if (sh) sh.addEventListener('click', async () => {
    const text = L('سجل تمريني في ADAM: ', 'My ADAM training log: ') + ss.length + L(' جلسة', ' sessions') + (total ? ' · ' + total + L(' كجم', ' kg') : '') + ' · ' + perWeek + L(' أيام في الأسبوع', ' days a week');
    try { if (navigator.share) await navigator.share({ title: 'ADAM', text: text }); else { await navigator.clipboard.writeText(text); toast(L('نُسخ الملخص', 'Summary copied')); } } catch (e) { /* أُلغيت المشاركة */ }
  });
}
/* الدعم والخصوصية والشروط (التصميم المعتمد 305-307) */
function meInfo(body, kind) {
  const row = (pic, title, text) => '<div class="ap-frow ap-inforow"><span class="ap-th"><img src="assets/c/' + pic + '.webp" alt=""></span><b>' + esc(title) + '<small>' + esc(text) + '</small></b></div>';
  const page = kind === 'privacy' ? 'privacy.html' : 'terms.html';
  let h;
  if (kind === 'support') {
    const faq = (q, a) => '<details class="ap-faq"><summary>' + esc(q) + '</summary><p>' + esc(a) + '</p></details>';
    h = meHead(L('الدعم', 'Support'), L('نحن هنا.', 'We are here.')) + '<img class="ap-infohero" src="assets/c/sup-hero.webp" alt=""><div class="ap-rows">' +
      row('sup-0', L('كيف تتواصل معنا', 'How to reach us'), L('من داخل التطبيق أو بالإيميل', 'From the app or by email')) +
      row('sup-1', L('متى نرد', 'When we reply'), L('خلال يومي عمل', 'Within two working days')) +
      row('sup-2', L('أمر طبي أو إصابة', 'Medical issue or injury'), L('تواصل مع طبيب، وفي الطوارئ 123', 'See a doctor; in an emergency call 123')) + '</div>' +
      '<div class="ap-serv"><b>' + esc(L('أسئلة شائعة', 'Common questions')) + '</b></div>' +
      faq(L('كيف ألغي الاشتراك؟', 'How do I cancel my subscription?'), L('الدفع بالتحويل اليدوي ولا يتجدد تلقائيًا. إن لم تحوّل مرة أخرى ينتهي اشتراكك في موعده.', 'You pay by manual transfer and nothing renews by itself. If you do not pay again, the subscription ends on its date.')) +
      faq(L('كيف أحذف حسابي؟', 'How do I delete my account?'), L('من إعدادات الحساب، ثم «حذف الحساب».', 'Open account settings, then "Delete account".')) +
      '<p class="ap-note"><a href="mailto:support@adamxfit.com" dir="ltr">support@adamxfit.com</a></p>' +
      '<div class="ap-bottom"><button type="button" class="ap-btn" id="me-msg">' + esc(L('أرسل رسالة', 'Send a message')) + '</button></div>';
  } else {
    const prv = kind === 'privacy';
    h = meHead(prv ? L('سياسة الخصوصية', 'Privacy policy') : L('شروط الاستخدام', 'Terms of use'), L('ملخص، والنص الكامل في الموقع.', 'A summary; the full text is on the website.')) +
      '<img class="ap-infohero" src="assets/c/' + (prv ? 'prv' : 'trm') + '-hero.webp" alt=""><div class="ap-rows">' + (prv ?
        row('prv-0', L('ما الذي نجمعه', 'What we collect'), L('بيانات حسابك وصحتك وتمرينك', 'Your account, health and training data')) +
        row('prv-1', L('أذونات الجهاز', 'Device permissions'), L('الكاميرا والإشعارات بإذنك', 'Camera and notifications, only if you allow')) +
        row('prv-2', L('بيانات الساعة', 'Watch data'), L('تُقرأ بإذنك فقط', 'Read only with your permission')) +
        row('prv-3', L('حذف بياناتك', 'Delete your data'), L('من ملفك في أي وقت', 'From your profile, any time'))
        :
        row('trm-0', L('ADAM لا يغني عن الطبيب', 'ADAM does not replace a doctor'), L('الإرشاد للتمرين والتغذية', 'Guidance for training and food')) +
        row('trm-1', L('الحد الأدنى للعمر', 'Minimum age'), L('حسب الشروط الكاملة', 'As set in the full terms')) +
        row('trm-2', L('حسابك مسؤوليتك', 'Your account is your responsibility'), L('لا تشارك كلمة المرور', 'Do not share your password'))) + '</div>' +
      (prv ? '' : '<p class="ap-note">' + esc(L('النص المعتمد هو المنشور على الموقع.', 'The text published on the website is the one that applies.')) + '</p>') +
      '<div class="ap-bottom' + (prv ? ' two' : '') + '"><a class="ap-btn" href="' + page + '" target="_blank" rel="noopener">' + esc(L('اقرأ النص الكامل', 'Read the full text')) + '</a>' +
      (prv ? '<button type="button" class="ap-btn ghost" id="me-iback">' + esc(L('رجوع', 'Back')) + '</button>' : '') + '</div>';
  }
  meSubHead(body, h, 'menu');
  const msg = $('#me-msg', body); if (msg) msg.addEventListener('click', () => { close(); const b = document.getElementById('open-complaints-btn'); if (b) b.click(); });
  const back = $('#me-iback', body); if (back) back.addEventListener('click', () => meGo('menu'));
}
function viewMe(body) {
  if (sub.mev === 'menu') return meMenu(body);
  if (sub.mev === 'sound') return meSound(body);
  if (sub.mev === 'watch') return meWatch(body);
  if (sub.mev === 'load') return meLoad(body);
  if (sub.mev === 'log') return meLog(body);
  if (sub.mev === 'support' || sub.mev === 'privacy' || sub.mev === 'terms') return meInfo(body, sub.mev);
  const pr = plus.profile || {}; const d = Object.assign({ name: '', sex: 'm', age: 28, weight: 80, height: 175, act: 1.375, goal: 'maintain' }, pr, sub.me || {});
  const field = (label, inner) => '<label class="ap-field"><small>' + esc(label) + '</small>' + inner + '</label>';
  const pickSel = (id, cur, items) => '<select id="' + id + '"><option value="">' + esc(L('اختر', 'Choose')) + '</option>' + items.map((i) => '<option value="' + i[0] + '"' + (String(cur) === String(i[0]) ? ' selected' : '') + '>' + esc(i[1]) + '</option>').join('') + '</select>';
  const chipRow = (items, cur, attr) => '<div class="abd-chips">' + items.map((i) => '<button type="button" class="' + (String(i[0]) === String(cur) ? 'on' : '') + '" data-' + attr + '="' + esc(i[0]) + '">' + esc(i[1]) + '</button>').join('') + '</div>';
  let h = guestBanner() + meHead(L('ملفي', 'My profile'), L('بياناتك تضبط لك الأرقام.', 'Your details tune your numbers.'));
  if (sub.first && !plus.profile) h += '<div class="ap-card ap-win"><b>' + esc(L('أهلًا بك في ADAM', 'Welcome to ADAM')) + '</b><small class="mu">' + esc(L('عرّفنا بنفسك لنضبط لك الأرقام، أو تخطَّ وجرّب أولًا.', 'Tell us about you to tune the numbers, or skip and look around first.')) + '</small></div>';
  h += '<div class="ap-frow ap-photo"><span class="ap-th"><img src="' + (d.photo ? esc(d.photo) : 'assets/c/me-avatar.webp') + '" alt=""></span><b>' + esc(L('صورتك', 'Your photo')) + '<small>' + esc(L('محفوظة لحسابك فقط', 'Kept on your account only')) + '</small></b>' + (d.photo ? '<button type="button" class="ap-link danger" id="me-photo-x">' + esc(L('احذف', 'Remove')) + '</button>' : '') + '<button type="button" class="ap-link" id="me-photo-b">' + esc(d.photo ? L('تغيير', 'Change') : L('أضف', 'Add')) + '</button><input type="file" id="me-photo" accept="image/*" class="hidden"></div>';
  h += '<div class="ap-fields">' + field(L('الاسم', 'Name'), '<input id="me-name" type="text" maxlength="40" value="' + esc(d.name) + '">') + field(L('الهاتف (اختياري)', 'Phone (optional)'), '<input id="me-phone" type="tel" inputmode="tel" dir="ltr" maxlength="20" placeholder="01xxxxxxxxx" value="' + esc(d.phone || '') + '">') + '</div>';
  h += '<div class="ap-fields three">' + field(L('السن', 'Age'), '<input id="me-age" type="number" min="10" max="90" value="' + d.age + '">') + field(L('الوزن', 'Weight'), '<input id="me-w" type="number" min="30" max="250" value="' + d.weight + '">') + field(L('الطول', 'Height'), '<input id="me-h" type="number" min="100" max="230" value="' + d.height + '">') + '</div>';
  h += '<div class="ap-fields">' + field(L('الرياضة', 'Sport'), '<select id="me-sport">' + sportOptions(d.sport, false) + '</select>') + field(L('المكان', 'Place'), pickSel('me-place', d.place, [['gym', L('جيم', 'Gym')], ['home', L('المنزل', 'Home')], ['out', L('الهواء الطلق', 'Outdoors')]])) + field(L('النوم', 'Sleep'), pickSel('me-sleep', d.sleep, [5, 6, 7, 8, 9].map((n) => [n, n + L(' ساعات', ' hours')]))) + field(L('الوجبات', 'Meals'), pickSel('me-meals', d.meals, [2, 3, 4, 5].map((n) => [n, n + L(' في اليوم', ' a day')]))) + '</div>';
  h += '<b class="bc-h">' + esc(L('مستوى النشاط', 'Activity level')) + '</b>' + chipRow([[1.2, L('قليل الحركة', 'Sedentary')], [1.375, L('خفيف', 'Light')], [1.55, L('متوسط', 'Moderate')], [1.725, L('عالٍ', 'High')]], d.act, 'mea');
  h += '<b class="bc-h">' + esc(L('هدفك', 'Goal')) + '</b>' + chipRow([['lose', L('تنزيل وزن', 'Lose weight')], ['maintain', L('تثبيت', 'Maintain')], ['gain', L('زيادة عضل', 'Gain muscle')]], d.goal, 'meg');
  h += '<b class="bc-h">' + esc(L('الجنس', 'Sex')) + '</b>' + chipRow([['m', L('ذكر', 'Male')], ['f', L('أنثى', 'Female')]], d.sex, 'mes');
  if (plus.profile) {
    const bmi = d.weight / Math.pow(d.height / 100, 2);
    h += '<div class="ap-4box three"><div><b class="k">' + bmi.toFixed(1) + '</b><small>' + esc(L('مؤشر الكتلة', 'BMI')) + '</small></div><div><b>' + calcTarget(Object.assign({}, d, { weight: Number(d.weight), height: Number(d.height), age: Number(d.age) })) + '</b><small>' + esc(L('سعرة مقترحة', 'kcal target')) + '</small></div><div><b>' + (220 - Number(d.age)) + '</b><small>' + esc(L('أقصى نبض', 'Max HR')) + '</small></div></div><p class="ap-note">' + esc(L('أرقام تقديرية للياقة العامة.', 'Estimates for general fitness.')) + '</p>';
  }
  h += '<div class="ap-rows"><button type="button" class="ap-frow ap-menurow" id="me-menu"><span class="ap-th"><img src="assets/c/me-watch.webp" alt=""></span><b>' + esc(L('الصوت والساعة وحمل التدريب', 'Sound, watch and training load')) + '</b><em>' + (lang() === 'ar' ? '‹' : '›') + '</em></button></div>';
  h += '<div class="ap-bottom"><button type="button" class="ap-btn" id="me-save">' + esc(L('احفظ', 'Save')) + '</button>' + (sub.first && !plus.profile ? '<button type="button" class="ap-btn ghost" id="me-skip">' + esc(L('تخطَّ', 'Skip')) + '</button>' : '') + '</div>';
  body.innerHTML = h;
  meFocus(body);
  wireGuest(body);
  const re = () => { const top = body.scrollTop; viewMe(body); body.scrollTop = top; };
  const val = (i) => ($(i, body) || {}).value || '';
  const rd = () => ({ name: val('#me-name'), phone: val('#me-phone').replace(/[^0-9+ ]/g, '').trim(), age: Number(val('#me-age')) || d.age, weight: Number(val('#me-w')) || d.weight, height: Number(val('#me-h')) || d.height, sport: val('#me-sport'), place: val('#me-place'), sleep: val('#me-sleep'), meals: val('#me-meals') });
  const set = (attr, key, num) => $$('[data-' + attr + ']', body).forEach((b) => b.addEventListener('click', () => { sub.me = Object.assign({}, d, rd()); sub.me[key] = num ? Number(b.dataset[attr]) : b.dataset[attr]; re(); }));
  set('mes', 'sex'); set('mea', 'act', true); set('meg', 'goal');
  $('#me-menu', body).addEventListener('click', () => { sub.me = Object.assign({}, d, rd()); meGo('menu'); });
  const pb = $('#me-photo-b', body), pf2 = $('#me-photo', body), px = $('#me-photo-x', body);
  if (pb) pb.addEventListener('click', () => pf2.click());
  if (px) px.addEventListener('click', () => { sub.me = Object.assign({}, d, rd(), { photo: '' }); re(); });
  if (pf2) pf2.addEventListener('change', () => {
    const file = pf2.files && pf2.files[0]; if (!file) return;
    const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => {
      try {
        const S = 240, k = Math.min(img.width, img.height), cv = document.createElement('canvas'); cv.width = cv.height = S;
        cv.getContext('2d').drawImage(img, (img.width - k) / 2, (img.height - k) / 2, k, k, 0, 0, S, S);
        sub.me = Object.assign({}, d, rd(), { photo: cv.toDataURL('image/jpeg', 0.78) }); URL.revokeObjectURL(url); re();
      } catch (e) { toast(L('الصورة غير متاحة', 'Could not use this photo')); }
    };
    img.onerror = () => toast(L('الصورة غير متاحة', 'Could not use this photo'));
    img.src = url;
  });
  $('#me-save', body).addEventListener('click', () => {
    const v = Object.assign({}, d, rd());
    if (!(v.age >= 10 && v.weight >= 30 && v.height >= 100)) { toast(L('راجع السن والوزن والطول', 'Check age, weight and height')); return; }
    plus.profile = { name: v.name.trim().slice(0, 40), sex: v.sex, age: v.age, weight: v.weight, height: v.height, act: v.act, goal: v.goal, phone: v.phone || '', photo: v.photo || '', sport: v.sport || '', place: v.place || '', sleep: v.sleep || '', meals: v.meals || '' };
    sub.me = null; sub.first = false; persist(); toast(L('حُفظت بياناتك', 'Saved')); re();
  });
  const sk = $('#me-skip', body); if (sk) sk.addEventListener('click', () => { plus.skipProfile = true; persist(); go('journeys'); });
}

/* ================================================================ تأهيلي */
const REHAB_FLAGS = [
  ['night', 'ألم يوقظني ليلًا أو يزداد وأنا مرتاح', 'Pain that wakes me at night or worsens at rest'],
  ['numb', 'تنميل أو حرقان أو ضعف في الذراع أو الرجل', 'Numbness, tingling or weakness in an arm or leg'],
  ['giveway', 'المفصل يخذلني أو متيبّس ولا يتحرك', 'The joint gives way or is locked'],
  ['swell', 'تورم واضح أو تشوه أو سخونة', 'Obvious swelling, deformity or heat'],
  ['unwell', 'حرارة أو تعب عام مع الألم', 'Fever or feeling generally unwell with the pain'],
  ['trauma', 'بدأ الألم بعد حادث أو سقطة قوية', 'Pain started after a significant fall or accident']
];
// صورة توضيحية لمكان الألم (كروت ADAM من الدرايف)
const REHAB_AREA_PHOTOS = new Set(['knee', 'low_back', 'ankle', 'hamstring', 'foot', 'elbow', 'shoulder', 'neck', 'hip']);
/* تطور الألم لكل مكان له تسجيلان أو أكثر، من نفس سجل الألم المحفوظ */
function painCharts(list) {
  const byArea = {};
  list.forEach((x) => { if (x && x.area) (byArea[x.area] = byArea[x.area] || []).push(x); });
  return Object.keys(byArea).filter((k) => byArea[k].length > 1).map((k) => {
    const all = byArea[k], last = all.slice(-10), first = Number(all[0].level) || 0, now = Number(all[all.length - 1].level) || 0;
    const a = INJURY_AREAS.find((i) => i[0] === k);
    const trend = now < first ? [L('الألم يقل', 'Pain is going down'), 'var(--adam-green)'] : now > first ? [L('الألم يزيد، تحدّث مع متخصص', 'Pain is going up, talk to a specialist'), '#ff6b78'] : [L('الألم كما هو', 'Pain is unchanged'), '#fbbf24'];
    const bars = last.map((x) => { const v = Math.max(0, Math.min(10, Number(x.level) || 0)); const d = String(x.d || '').slice(5).split('-').reverse().join('/'); return '<div style="flex:1;min-width:0;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:4px"><small>' + v + '</small><i style="display:block;width:100%;max-width:22px;height:' + (4 + v * 8) + 'px;border-radius:6px;background:' + trend[1] + '"></i><small class="mu" style="margin:0;font-size:10px">' + esc(d) + '</small></div>'; }).join('');
    return '<div class="ap-sec"><b>' + esc(L('تطور الألم: ', 'Pain over time: ') + (a ? L(a[1], a[2]) : '')) + '</b></div><div class="ap-card"><div style="display:flex;align-items:flex-end;gap:6px;min-height:120px" dir="ltr">' + bars + '</div><p style="margin:10px 0 0;font-weight:700;color:' + trend[1] + '">' + esc(trend[0]) + '</p><p class="mu" style="margin:4px 0 0">' + esc(L('البداية ', 'Start ') + first + '/10 · ' + L('الآن ', 'Now ') + now + '/10') + '</p></div>';
  }).join('');
}
/* برامج التأهيل الجاهزة (185، 190-193) تُحمَّل عند أول فتح */
let RP = null;
const rpCtx = () => ({ L: L, esc: esc, plus: () => plus, persist: persist, toast: toast, stamp: stamp, draw: () => draw(), consult: consult,
  leave: () => { sub.rp = false; draw(); },
  mainApp: (id) => { close(); const b = document.getElementById(id); if (b) b.click(); },
  play: (steps, title) => { startPlayer(steps, { title: title }); },
  exPic: (name) => { const n = String((name && name.en) || '').toLowerCase(); if (!n || !libEx) return ''; const e = libEx.find((x) => String((x.name && x.name.en) || x.name || '').toLowerCase() === n); return e ? exPic(e) : ''; } });
async function loadRP() { if (!RP) { const m = await import('./adam-plus-rehab.js'); RP = m.createRehab(rpCtx()); } try { await loadLib(); } catch (e) { /* الصور فقط */ } return RP; }
function openRehabPrograms(current) { loadRP().then((r) => { if (current) r.openCurrent(); else r.openAreas(); sub.rp = true; draw(); }).catch(() => toast(L('تعذّر فتح البرامج، حاول مرة أخرى', 'Could not open the programmes, try again'))); }
/* أجهزة العلاج الطبيعي (التصميم المعتمد 266 و267) */
let DEVS = null;
async function loadDevices() {
  if (!DEVS) { const a = await import('./modalities-library.js'); const b = await import('./library/modalities-extra.js').catch(() => ({})); DEVS = a.MODALITIES.concat(b.MODALITIES_EXTRA || []); }
  return DEVS;
}
function viewDevices(body) {
  const f = document.body.dataset.adamSex === 'f' ? 'f' : 'm';
  const cur = DEVS.find((x) => x.id === sub.dev);
  const list = (o) => (o && (o[lang()] || o.ar)) || [];
  let h = '<div class="ap-guide ap-devices"><h2>' + esc(L('أجهزة العلاج الطبيعي', 'Physiotherapy devices')) + '</h2><p>' + esc(f === 'f' ? L('دكتورة العلاج الطبيعي تحدد المناسب لحالتك.', 'Your physiotherapist decides what suits your case.') : L('دكتور العلاج الطبيعي يحدد المناسب لحالتك.', 'Your physiotherapist decides what suits your case.')) + '</p>' +
    '<img class="ap-devhero" src="assets/c/dev-hero-' + f + '.webp" alt=""><div class="ap-serv"><b>' + esc(L('الأجهزة', 'Devices')) + '</b></div><div class="ap-devchips">' +
    DEVS.map((d) => '<button type="button" class="' + (d.id === sub.dev ? 'on' : '') + '" data-dev="' + esc(d.id) + '" aria-pressed="' + (d.id === sub.dev) + '">' + esc(nameOf(d)) + '</button>').join('') + '</div>';
  if (cur) h += '<div class="ap-card"><b>' + esc(nameOf(cur)) + '</b><p class="ap-note" style="margin:6px 0">' + esc(pick(cur.what)) + '</p>' + (list(cur.contraindications).length ? '<b>' + esc(L('لا يُستخدم مع', 'Not used with')) + '</b><ul class="ap-devno">' + list(cur.contraindications).map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '') + '</div>';
  h += '<p class="ap-note">' + esc(L('لكل جهاز موانع استعمال، وليست هذه تعليمات علاج ذاتي.', 'Every device has contraindications; this is not self-treatment advice.')) + '</p><button type="button" class="hidden" data-bc-back></button></div>' +
    '<div class="ap-bottom"><button type="button" class="ap-btn" id="ap-devbook">' + esc(f === 'f' ? L('احجزي مع دكتورة علاج طبيعي', 'Book a physiotherapist') : L('احجز مع دكتور علاج طبيعي', 'Book a physiotherapist')) + '</button></div>';
  body.innerHTML = h;
  const ov = body.closest('#adam-plus'); if (ov) ov.classList.add('ap-focus', 'ap-scr');
  $$('[data-dev]', body).forEach((b) => b.addEventListener('click', () => { const top = body.scrollTop; sub.dev = sub.dev === b.dataset.dev ? '' : b.dataset.dev; viewDevices(body); body.scrollTop = top; }));
  $('[data-bc-back]', body).addEventListener('click', () => { sub.devs = false; draw(); });
  $('#ap-devbook', body).addEventListener('click', () => rpCtx().mainApp('view-team-btn'));
}
/* البلاغ يذهب للمختص، وهو من يختار برنامج التأهيل */
function sendToSpecialist(note) { window.__adamInjNote = note; rpCtx().mainApp('report-injury-btn'); }
function viewRehab(body) {
  if (sub.rp && RP && rehabStaff()) { RP.view(body); return; }
  if (sub.devs && DEVS && physioStaff()) { viewDevices(body); return; }
  const staff = rehabStaff() || physioStaff();
  const mineRehab = !!(window.__adamHasRehab && window.__adamHasRehab());
  const d = sub.rd || { area: '', level: 3, since: 'week', flags: {} };
  let h = '<div class="ap-guide"><h2>' + esc(L('تأهيلي', 'My rehab')) + '</h2><p>' + esc(staff ? L('تقييم سريع للألم.', 'A quick pain check.') : L('أبلغ المختص عن إصابتك، وهو يرد عليك ويختار لك برنامج التأهيل.', 'Report your injury. Your specialist replies and chooses your rehab programme.')) + '</p></div>';
  if (staff) h += '<div class="ap-rhead"><button type="button" class="ap-link" id="ap-rprogs">' + esc(L('برامج التأهيل الجاهزة', 'Ready rehab programmes')) + '</button><button type="button" class="ap-link" id="ap-rdevs">' + esc(L('أجهزة العلاج الطبيعي', 'Physio devices')) + '</button>' + (plus.rehabProg ? '<button type="button" class="ap-link" id="ap-rcur">' + esc(L('تابِع برنامجك', 'Continue your programme')) + '</button>' : '') + '</div>';
  else h += '<div class="ap-actions ap-rsendbar"><button type="button" class="ap-btn" id="ap-rreport">' + esc(L('أبلغ عن إصابة', 'Report an injury')) + '</button>' + (mineRehab ? '<button type="button" class="ap-btn ghost" id="ap-rmine">' + esc(L('برنامجك من المختص', 'Your programme from the specialist')) + '</button>' : '') + '</div>';
  h += '<div class="ap-areas" role="group" aria-label="' + esc(L('أين الألم؟', 'Where does it hurt?')) + '">' + INJURY_AREAS.map((a) => '<button type="button" data-ra="' + a[0] + '" class="' + (d.area === a[0] ? 'on' : '') + '" aria-pressed="' + (d.area === a[0]) + '"><img src="media-rehab/area-' + a[0] + '.jpg" alt="" loading="lazy"><span>' + esc(L(a[1], a[2])) + '</span></button>').join('') + '</div>';
  h += '<b class="bc-h">' + esc(L('شدة الألم الآن (0 إلى 10)', 'Pain level now (0 to 10)')) + '</b><div class="ap-scale">' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => '<button type="button" data-lv="' + n + '" class="' + (d.level === n ? 'on' : '') + '" aria-pressed="' + (d.level === n) + '">' + n + '</button>').join('') + '</div>';
  h += '<b class="bc-h">' + esc(L('بدأ منذ', 'Since')) + '</b><div class="abd-chips">' + [['days', L('أيام', 'Days')], ['week', L('أسابيع', 'Weeks')], ['month', L('شهور', 'Months')]].map((i) => '<button type="button" data-rs="' + i[0] + '" class="' + (d.since === i[0] ? 'on' : '') + '">' + esc(i[1]) + '</button>').join('') + '</div>';
  h += '<b class="bc-h">' + esc(L('هل يحدث شيء من هذه؟', 'Any of these?')) + '</b><div class="ap-flags">' + REHAB_FLAGS.map((f) => '<label class="ap-task"><input type="checkbox" data-flag="' + f[0] + '"' + (d.flags[f[0]] ? ' checked' : '') + '><span>' + esc(L(f[1], f[2])) + '</span></label>').join('') + '</div>';
  h += '<div class="ap-bottom"><button type="button" class="ap-btn" id="ap-rsave">' + esc(L('سجّل واعرض التوصية', 'Save and see advice')) + '</button></div>';
  if (sub.rres) h += sub.rres;
  h += painCharts(plus.pain || []);
  const hist = (plus.pain || []).slice(-8);
  if (hist.length) h += '<div class="ap-sec"><b>' + esc(L('سجل الألم', 'Pain history')) + '</b></div><div class="ap-card">' + hist.slice().reverse().map((x) => { const a = INJURY_AREAS.find((i) => i[0] === x.area); return '<div class="ap-food"><span>' + esc(x.d + ' · ' + (a ? L(a[1], a[2]) : '')) + '</span><em>' + x.level + '/10</em></div>'; }).join('') + '</div>';
  h += '<div class="ap-actions"><button type="button" class="ap-btn ghost" id="ap-rconsult">' + esc(L('تحدّث مع متخصص التأهيل (مجانًا)', 'Talk to a rehab specialist (free)')) + '</button></div><div class="ap-note">' + esc(pick(JOURNEYS.find((j) => j.id === 'rehab_knee').note)) + '</div>';
  body.innerHTML = h;
  const ov = body.closest('#adam-plus'); if (ov) ov.classList.add('ap-focus', 'ap-scr');
  const re = () => { const top = body.scrollTop; viewRehab(body); body.scrollTop = top; };
  const rp = $('#ap-rprogs', body); if (rp) rp.addEventListener('click', () => openRehabPrograms(false));
  const rr = $('#ap-rreport', body); if (rr) rr.addEventListener('click', () => sendToSpecialist(''));
  const rm = $('#ap-rmine', body); if (rm) rm.addEventListener('click', () => { close(); if (window.__adamHomeApi) window.__adamHomeApi.mode('rehab'); });
  const rd = $('#ap-rdevs', body); if (rd) rd.addEventListener('click', () => loadDevices().then(() => { sub.devs = true; sub.dev = ''; draw(); $('#ap-body').scrollTop = 0; }).catch(() => toast(L('تعذّر فتح الأجهزة، حاول مجددًا', 'Could not open devices, try again'))));
  const rcur = $('#ap-rcur', body); if (rcur) rcur.addEventListener('click', () => openRehabPrograms(true));
  $$('[data-lv]', body).forEach((b) => b.addEventListener('click', () => { sub.rd = Object.assign({}, d, gather(body, d), { level: Number(b.dataset.lv) }); sub.rres = ''; re(); }));
  $$('[data-ra]', body).forEach((b) => b.addEventListener('click', () => { sub.rd = Object.assign({}, d, gather(body, d), { area: b.dataset.ra }); sub.rres = ''; re(); }));
  $$('[data-rs]', body).forEach((b) => b.addEventListener('click', () => { sub.rd = Object.assign({}, d, gather(body, d), { since: b.dataset.rs }); sub.rres = ''; re(); }));
  $('#ap-rconsult', body).addEventListener('click', () => consult(L('ألم في ', 'pain in ') + ((INJURY_AREAS.find((a) => a[0] === d.area) || [0, '', ''])[lang() === 'en' ? 2 : 1] || '')));
  $('#ap-rsave', body).addEventListener('click', () => {
    const cur = Object.assign({}, d, gather(body, d));
    if (!cur.area) { toast(L('اختر مكان الألم', 'Choose the pain location')); return; }
    plus.pain = (plus.pain || []).concat([{ d: stamp(), area: cur.area, level: cur.level, since: cur.since, flags: Object.keys(cur.flags).filter((k) => cur.flags[k]) }]).slice(-60); persist();
    const flagged = Object.keys(cur.flags).some((k) => cur.flags[k]) || cur.level >= 8;
    const j = rehabStaff() && JOURNEYS.find((x) => x.injury === cur.area);
    let r = '<div class="ap-card ' + (flagged ? 'ap-alert' : '') + '"><b>' + esc(flagged ? L('الأفضل تكشف عند طبيب أو متخصص في أقرب وقت', 'It is best to see a doctor or specialist soon') : L('التوصية', 'Advice')) + '</b><p class="ap-p">' + esc(flagged ? L('العلامات التي اخترتها تحتاج إلى تقييم شخصي قبل أي تمرين. لا تكمل تمارين مجهدة حتى تتأكد.', 'The signs you selected need an in-person assessment before any exercise. Avoid strenuous exercise until checked.') : L('حرّك المنطقة بخفة دون ألم، وتجنّب الحركات التي تزيده، وراقب الألم كل بضعة أيام. إن زاد أو لم يتحسن خلال أسبوعين، فتحدّث مع متخصص.', 'Move the area gently without pain, avoid what aggravates it and track it every few days. If it worsens or does not improve in two weeks, talk to a specialist.')) + '</p>' + (!flagged && j ? '<button type="button" class="ap-btn small" data-rj="' + j.id + '">' + esc(L('اعرض رحلة: ', 'See journey: ') + pick(j.title)) + '</button> ' : '') + '<button type="button" class="ap-btn small ghost" data-rc="1">' + esc(L('تحدّث مع متخصص', 'Talk to a specialist')) + '</button></div>';
    if (!staff) r = r.replace(/<\/div>\s*$/, '<div class="ap-actions"><button type="button" class="ap-btn small" id="ap-rsend">' + esc(L('أرسل للمختص', 'Send to my specialist')) + '</button></div></div>');
    sub.rres = r; sub.rd = Object.assign({}, cur); re();
    const rs = $('#ap-rsend', body); if (rs) rs.addEventListener('click', () => {
      const a = INJURY_AREAS.find((x) => x[0] === cur.area);
      const fl = REHAB_FLAGS.filter((f) => cur.flags[f[0]]).map((f) => L(f[1], f[2]));
      sendToSpecialist(L('من تقييم الألم: ', 'From my pain check: ') + (a ? L(a[1], a[2]) : '') + L('، الشدة ', ', level ') + cur.level + L(' من 10', '/10') + (fl.length ? L('. علامات: ', '. Signs: ') + fl.join(L('، ', ', ')) : ''));
    });
    $$('[data-rj]', body).forEach((b) => b.addEventListener('click', () => { curTab = 'journeys'; sub = { openJ: b.dataset.rj }; $$('#ap-tabs button').forEach((x) => x.classList.toggle('on', x.dataset.tab === 'journeys')); draw(); }));
    $$('[data-rc]', body).forEach((b) => b.addEventListener('click', () => consult(L('ألم في ', 'pain in ') + ((INJURY_AREAS.find((a) => a[0] === cur.area) || [0, '', ''])[lang() === 'en' ? 2 : 1] || ''))));
  });
}
function gather(body, d) { const fl = {}; $$('[data-flag]', body).forEach((c) => { fl[c.dataset.flag] = c.checked; }); return { level: d.level, flags: fl }; }


/* ================================================================ المكتبة */
const MUS = { chest: ['صدر', 'Chest'], shoulders: ['كتف', 'Shoulders'], biceps: ['باي', 'Biceps'], triceps: ['ترايسبس', 'Triceps'], forearms: ['ساعد', 'Forearms'], abdominals: ['بطن', 'Abs'], quadriceps: ['فخذ أمامي', 'Quads'], hamstrings: ['فخذ خلفي', 'Hamstrings'], glutes: ['مؤخرة', 'Glutes'], calves: ['سمانة', 'Calves'], lats: ['ظهر عريض', 'Lats'], 'middle back': ['منتصف الظهر', 'Mid back'], 'lower back': ['أسفل الظهر', 'Lower back'], traps: ['تراباس', 'Traps'], neck: ['رقبة', 'Neck'], adductors: ['باطن الفخذ', 'Adductors'], abductors: ['خارج الفخذ', 'Abductors'] };
const CATL = { agility: ['رشاقة', 'Agility'], track: ['جري ومضمار', 'Track'], crossfit: ['كروس فيت', 'CrossFit'], hyrox: ['هايروكس', 'HYROX'], strength: ['قوة', 'Strength'], core: ['بطن وكور', 'Core'], warmup: ['إحماء', 'Warm-up'], mobility: ['مرونة', 'Mobility'], rehab: ['تأهيل', 'Rehab'], athletic: ['أداء رياضي', 'Athletic'], functional: ['وظيفي', 'Functional'], stretching: ['إطالة', 'Stretching'], cardio: ['كارديو', 'Cardio'], plyometrics: ['بلايومترك', 'Plyometrics'], conditioning: ['تكييف', 'Conditioning'], testing: ['اختبارات', 'Testing'], tactical: ['تكتيك', 'Tactical'], speed: ['سرعة', 'Speed'] };
const EQL = {
  'body only': ['وزن الجسم', 'Bodyweight'], dumbbell: ['دمبل', 'Dumbbell'], barbell: ['بار', 'Barbell'],
  cable: ['كابل', 'Cable'], machine: ['جهاز', 'Machine'], bands: ['شريط مقاومة', 'Bands'],
  kettlebells: ['كيتل بيل', 'Kettlebell'], 'smith machine': ['سميث', 'Smith machine'], bench: ['بنش', 'Bench'],
  'pullup bar': ['عقلة', 'Pull-up bar'], 'exercise ball': ['كرة', 'Exercise ball'],
  'medicine ball': ['ميديسن بول', 'Medicine ball'], 'mini band': ['ميني باند', 'Mini band'],
  'foam roll': ['فوم رولر', 'Foam roller'], other: ['أخرى', 'Other'],
  /* قيم كانت بتطلع بالإنجليزي في واجهة عربية (tl بترجّع المفتاح الخام لو مش موجود) */
  cones: ['مخاريط', 'Cones'], wall: ['حيطة', 'Wall'], sled: ['مزلقة', 'Sled'], box: ['بوكس', 'Box'],
  plate: ['طارة وزن', 'Weight plate'], ladder: ['سلم رشاقة', 'Agility ladder'], hurdles: ['حواجز', 'Hurdles'],
  suspension: ['حبال معلقة', 'Suspension'], landmine: ['لاندماين', 'Landmine'], bike: ['دراجة', 'Bike'],
  'jump rope': ['حبل نط', 'Jump rope'], rower: ['جهاز تجديف', 'Rower'], 'e-z curl bar': ['بار متعرج', 'EZ curl bar'],
  sandbag: ['ساندباج', 'Sandbag'], step: ['ستيب', 'Step'], 'battle rope': ['حبال مقاومة', 'Battle ropes'],
  skierg: ['سكي إرج', 'SkiErg'], 'wall ball': ['وول بول', 'Wall ball'], rings: ['حلقات', 'Rings'],
  bosu: ['بوسو', 'BOSU'], 'weight vest': ['سترة وزن', 'Weight vest'], parachute: ['باراشوت', 'Parachute'],
  treadmill: ['مشاية', 'Treadmill'], 'balance board': ['لوح توازن', 'Balance board']
};
/* قيم مختلفة لنفس المعدة — بتتوحّد وقت التحميل، وبيانات الكتالوج مابتتلمسش */
const EQ_ALIAS = { 'pull-up bar': 'pullup bar', 'ski erg': 'skierg', 'assault bike': 'bike', discs: 'plate' };
function eqKey(v) { const k = String(v || '').trim().toLowerCase(); return EQ_ALIAS[k] || k; }
const FCAT = { protein: ['بروتين', 'Protein'], dairy: ['ألبان', 'Dairy'], carb: ['نشويات', 'Carbs'], veg: ['خضار', 'Vegetables'], fruit: ['فاكهة', 'Fruit'], fat: ['دهون', 'Fats'], dish: ['أطباق', 'Dishes'], drink: ['مشروبات', 'Drinks'], supplement: ['مكملات', 'Supplements'] };
const PGOAL = { lose_weight: ['تخسيس', 'Fat loss'], maintain: ['تثبيت', 'Maintain'], fitness: ['تثبيت ولياقة', 'Fitness'], muscle_gain: ['زيادة عضل', 'Muscle gain'], gain_muscle: ['زيادة عضل', 'Muscle gain'], performance: ['أداء رياضي', 'Performance'], gain: ['زيادة وزن', 'Weight gain'] };
const SECL = { warmup: ['إحماء', 'Warm-up'], main: ['الأساسي', 'Main'], cardio: ['كارديو', 'Cardio'], mobility: ['مرونة', 'Mobility'], flexibility: ['إطالة', 'Stretching'] };
const PHASEL = { off: ['خارج الموسم', 'Off-season'], pre: ['قبل الموسم', 'Pre-season'], in: ['أثناء الموسم', 'In-season'] };
const tl = (m, k) => (m[k] ? L(m[k][0], m[k][1]) : k);
let libEx = null, libMedia = {}, libPromise = null, tplAll = SPORT_TEMPLATES.slice(), tplPromise = null, libByEn = null;
function loadLib() {
  if (libEx) return Promise.resolve();
  if (libPromise) return libPromise;
  /* مصدر واحد للمكتبة: نفس الكتالوج الموحّد اللي شاشة المكتبة في app.js بتقراه.
     الفهرس القديم بقى للميديا بس. */
  libPromise = Promise.all([
    import('./library/exercises-unified.js?v=3'),
    import('./library/exercises-index.js?v=f10').catch(() => ({}))
  ]).then(([u, m]) => {
    libMedia = (m && m.LOCAL_MEDIA) || {};
    /* الفهرس فيه m لكل صف (مسار SVG جوه media/)، وLOCAL_MEDIA فيه ٧٩ بس.
       فبناخد الـm من الفهرس كمان، مش من LOCAL_MEDIA لوحدها. */
    const idxM = {};
    ((m && m.EXERCISE_INDEX) || []).forEach((r) => { if (r && r.id && r.m) idxM[r.id] = r.m; });
    libEx = ((u && u.UNIFIED_EXERCISES) || []).map((e) => ({
      id: e.id,
      name: { ar: e.ar || e.en || '', en: e.en || e.ar || '' },
      category: e.cat || 'strength',
      primaryMuscles: e.pm || [],
      equipment: eqKey(e.eq || ''),
      /* m = اسم ملف SVG القديم (exPic بيبني منه media/<m>.svg). الصور الحديثة
         بتيجي من EXERCISE_WEBP بالـid، فمش بنحط 'svg' هنا. */
      m: libMedia[e.id] ? libMedia[e.id][0] : (idxM[e.id] || ''),
      p: e.imgPath || ''
    }));
    if (!libEx.length) throw new Error('empty unified');
  }).catch(() => {
    libEx = EXERCISE_LIBRARY.map((e) => ({ id: e.id, name: e.name, category: e.category, primaryMuscles: e.primaryMuscles || [], equipment: e.equipment, m: '' }));
  });
  return libPromise;
}
function loadTpl() {
  if (tplPromise) return tplPromise;
  tplPromise = Promise.all(['../features/team-drills', 'templates-extra', 'templates-sports-a', 'templates-sports-b'].map((n) => import('./library/' + n + '.js').catch(() => ({})))).then(async (mods) => {
    try { const mr = await import('./library/med-rd.js'); if (mr && mr.TEMPLATES_MED_RD) mods.push({ TEMPLATES_MED_RD: mr.TEMPLATES_MED_RD }); } catch (e) { /* اختياري */ }
    mods.forEach((m) => { Object.keys(m).forEach((k) => { if (Array.isArray(m[k])) m[k].forEach((t) => { if (t && t.id && !tplAll.some((x) => x.id === t.id)) tplAll.push(t); }); }); });
  });
  return tplPromise;
}
function exByEn(en) {
  if (!libEx) return null;
  if (!libByEn) { libByEn = {}; libEx.forEach((e) => { const k = String((e.name && e.name.en) || '').toLowerCase(); if (k && !libByEn[k]) libByEn[k] = e; }); }
  return libByEn[String(en || '').toLowerCase()] || null;
}
/* المكتبة (72): رأس وقسم بالصور ثم المحتوى */
const LIB_TABS = [['ex', 'التمارين', 'Exercises'], ['tpl', 'البرامج', 'Programs'], ['food', 'التغذية', 'Foods'], ['prog', 'برامج التغذية', 'Meal programs']];
const tile = (attr, pic, label, on, sub) => '<button type="button" class="ap-tile' + (on ? ' on' : '') + '" ' + attr + '><img src="' + pic + '" alt="" aria-hidden="true" loading="lazy" decoding="async"><span>' + esc(label) + '</span>' + (sub ? '<small class="ap-tsub">' + esc(sub) + '</small>' : '') + '</button>';
function viewLib(body) {
  const lt = sub.lt || 'ex';
  const title = lt === 'tpl' ? L('البرامج', 'Programs') : lt === 'ex' && sub.lf ? L('مكتبة التمارين', 'Exercise library') : L('المكتبة', 'Library');
  let h = '<div class="ap-guide"><h2>' + esc(title) + '</h2><p id="ap-libn"></p></div>';
  if (lt === 'ex' && !sub.lf) h += '<b class="bc-h">' + esc(L('القسم', 'Section')) + '</b><div class="ap-tiles">' + LIB_TABS.map((t) => tile('data-lt="' + t[0] + '"', 'assets/c/lib-s-' + t[0] + '.webp', L(t[1], t[2]), t[0] === lt)).join('') + '</div>';
  else if (lt !== 'food') h += '<div class="abd-chips">' + LIB_TABS.map((t) => '<button type="button" class="' + (t[0] === lt ? 'on' : '') + '" data-lt="' + t[0] + '">' + esc(L(t[1], t[2])) + '</button>').join('') + '</div>';
  h += '<div id="ap-lib-in"></div>';
  body.innerHTML = h;
  const ov = body.closest('#adam-plus'); if (ov) ov.classList.add('ap-focus');
  $$('[data-lt]', body).forEach((b) => b.addEventListener('click', () => { sub.lt = b.dataset.lt; sub.lf = false; sub.openT = null; sub.openP = null; sub.lgrid = null; sub.grp = ''; sub.n = 0; draw(); }));
  const el = $('#ap-lib-in', body);
  if (lt === 'ex') libExView(el); else if (lt === 'tpl') libTplView(el); else if (lt === 'food') libFoodView(el); else libProgView(el);
}
const libCount = (txt) => { const n = document.getElementById('ap-libn'); if (n) n.textContent = txt; };
function loadingBox(el) { el.innerHTML = '<div class="ap-load">' + esc(L('جاري التحميل...', 'Loading...')) + '</div>'; }
function moreBtn(total, shown) {
  return total > shown ? '<div class="ap-actions"><button type="button" class="ap-btn ghost" id="ap-more">' + esc(L('المزيد (' + (total - shown) + ')', 'More (' + (total - shown) + ')')) + '</button></div>' : '';
}
async function libExView(el) {
  loadingBox(el); await loadLib();
  if (!el.isConnected) return;
  libCount(clientSafe(libEx).length + L(' تمرينًا', ' exercises'));
  if (sub.lf) { await loadSportEx(); if (!el.isConnected) return; }
  const mine = clientSafe(libEx);
  if (sub.cat === 'rehab' && !rehabStaff()) sub.cat = '';
  const cats = Array.from(new Set(mine.map((e) => e.category))).filter(Boolean);
  const eqs = Array.from(new Set(mine.map((e) => e.equipment))).filter(Boolean);
  const search = sub.lf;
  let h = '';
  if (!search) {
    const CPICS = ['agility', 'athletic', 'cardio', 'strength'];
    h += '<b class="bc-h">' + esc(L('النوع', 'Type')) + '</b><div class="ap-tiles">' + CPICS.map((c) => tile('data-lcat="' + c + '"', 'assets/c/lib-c-' + c + '.webp', tl(CATL, c), sub.cat === c)).join('') + '</div>';
    const openCats = sub.lmore || (sub.cat && CPICS.indexOf(sub.cat) < 0);
    h += '<div class="abd-chips ap-morecats"><button type="button" id="ap-lsearch">' + esc(L('بحث وفلترة', 'Search and filter')) + '</button><button type="button" id="ap-lcats" aria-expanded="' + (openCats ? 'true' : 'false') + '"' + (openCats ? ' class="on"' : '') + '>' + esc(L('كل الأنواع', 'All types')) + '</button>' + (openCats ? cats.filter((c) => CPICS.indexOf(c) < 0).map((c) => '<button type="button" class="' + (sub.cat === c ? 'on' : '') + '" data-lcat="' + c + '">' + esc(tl(CATL, c)) + '</button>').join('') : '') + '</div>';
  } else {
    h += '<div class="ap-goalbox"><input id="ap-lq" type="text" maxlength="60" placeholder="' + esc(L('ابحث عن تمرين', 'Search an exercise')) + '" value="' + esc(sub.q || '') + '"></div>';
    h += '<b class="bc-h">' + esc(L('العضلة', 'Muscle')) + '</b><div class="ap-tiles">' + [['chest', 'chest', 'الصدر', 'Chest'], ['shoulders', 'shoulders', 'الكتف', 'Shoulders'], ['middle back', 'back', 'الظهر', 'Back'], ['biceps', 'biceps', 'البايسبس', 'Biceps']].map((m) => tile('data-lmus="' + m[0] + '"', 'assets/c/lib-m-' + m[1] + '.webp', L(m[2], m[3]), sub.mus === m[0])).join('') + '</div>';
    h += '<b class="bc-h">' + esc(L('الأداة', 'Equipment')) + '</b><div class="ap-tiles">' + ['barbell', 'dumbbell', 'cable', 'machine'].map((q) => tile('data-leq="' + q + '"', 'assets/c/lib-e-' + q + '.webp', tl(EQL, q), sub.eqp === q)).join('') + '</div>';
    /* شاشة 71: الرياضة. التمارين هي المستخدمة في برامج الرياضة نفسها */
    h += '<b class="bc-h">' + esc(L('الرياضة', 'Sport')) + '</b><div class="ap-tiles">' + [['weightlifting', 'رفع أثقال', 'Weightlifting'], ['running', 'جري', 'Running'], ['boxing', 'ملاكمة', 'Boxing'], ['basketball', 'كرة سلة', 'Basketball']].map((p) => tile('data-lsport="' + p[0] + '"', 'assets/c/lib-p-' + p[0] + '.webp', L(p[1], p[2]), sub.sport === p[0])).join('') + '</div>';
    h += '<details class="apt-more ap-lmorebox"' + (sub.lbox ? ' open' : '') + '><summary>' + esc(L('فلاتر أكثر', 'More filters')) + '</summary><div class="ap-two"><select id="ap-lmus" class="ap-select"><option value="">' + esc(L('كل العضلات', 'All muscles')) + '</option>' + Object.keys(MUS).map((m) => '<option value="' + esc(m) + '"' + (sub.mus === m ? ' selected' : '') + '>' + esc(tl(MUS, m)) + '</option>').join('') + '</select><select id="ap-leq" class="ap-select"><option value="">' + esc(L('كل المعدات', 'All equipment')) + '</option>' + eqs.map((m) => '<option value="' + esc(m) + '"' + (sub.eqp === m ? ' selected' : '') + '>' + esc(tl(EQL, m)) + '</option>').join('') + '</select></div>';
    h += '<select id="ap-lsportsel" class="ap-select">' + sportOptions(sub.sport, true) + '</select>';
    h += '<div class="abd-chips ap-morecats">' + [''].concat(cats).map((c) => '<button type="button" class="' + ((sub.cat || '') === c ? 'on' : '') + '" data-lcat="' + c + '">' + esc(c ? tl(CATL, c) : L('كل الأنواع', 'All types')) + '</button>').join('') + '</div>';
    h += '</details>';
  }
  h += '<div class="ap-note" id="ap-lcount"></div><div class="ap-exgrid" id="ap-llist"></div><div id="ap-lmore"></div>';
  el.innerHTML = h;
  $$('[data-lcat]', el).forEach((b) => b.addEventListener('click', () => { sub.cat = sub.cat === b.dataset.lcat ? '' : b.dataset.lcat; sub.n = 0; libExView(el); }));
  $$('[data-lmus]', el).forEach((b) => b.addEventListener('click', () => { sub.mus = sub.mus === b.dataset.lmus ? '' : b.dataset.lmus; sub.n = 0; libExView(el); }));
  $$('[data-leq]', el).forEach((b) => b.addEventListener('click', () => { sub.eqp = sub.eqp === b.dataset.leq ? '' : b.dataset.leq; sub.n = 0; libExView(el); }));
  $$('[data-lsport]', el).forEach((b) => b.addEventListener('click', () => { sub.sport = sub.sport === b.dataset.lsport ? '' : b.dataset.lsport; sub.n = 0; libExView(el); }));
  const sp = $('#ap-lsportsel', el); if (sp) sp.addEventListener('change', (e) => { sub.sport = e.target.value; sub.n = 0; libExView(el); });
  const box = $('.ap-lmorebox', el); if (box) box.addEventListener('toggle', () => { sub.lbox = box.open; });
  const cb = $('#ap-lcats', el); if (cb) cb.addEventListener('click', () => { sub.lmore = !(sub.lmore || (sub.cat && ['agility', 'athletic', 'cardio', 'strength'].indexOf(sub.cat) < 0)); if (!sub.lmore) sub.cat = ''; libExView(el); });
  const go = $('#ap-lsearch', el); if (go) go.addEventListener('click', () => { sub.lf = true; sub.n = 0; draw(); });
  const sm = $('#ap-lmus', el); if (sm) sm.addEventListener('change', (e) => { sub.mus = e.target.value; sub.n = 0; libExView(el); });
  const se = $('#ap-leq', el); if (se) se.addEventListener('change', (e) => { sub.eqp = e.target.value; sub.n = 0; libExView(el); });
  const q = $('#ap-lq', el); if (q) q.addEventListener('input', (e) => { sub.q = e.target.value; sub.n = 0; paintEx(el); });
  paintEx(el);
}
let sportEx = {};
async function loadSportEx() {
  await loadTpl();
  if (Object.keys(sportEx).length) return;
  tplAll.forEach((t) => {
    if (!t.sport || !t.sections) return;
    const set = sportEx[t.sport] || (sportEx[t.sport] = new Set());
    Object.keys(t.sections).forEach((k) => (t.sections[k] || []).forEach((x) => { if (x.libId) set.add(x.libId); }));
  });
  /* رفع الأثقال يشمل رفعات القوة أيضًا */
  if (sportEx.powerlifting) sportEx.weightlifting = new Set([...(sportEx.weightlifting || []), ...sportEx.powerlifting]);
}
function paintEx(el) {
  const q = sub.lf ? (sub.q || '').trim().toLowerCase() : '';
  const list = clientSafe(libEx).filter((e) => {
    if (sub.cat && e.category !== sub.cat) return false;
    if (sub.lf && sub.mus && (e.primaryMuscles || []).indexOf(sub.mus) === -1) return false;
    if (sub.lf && sub.eqp && e.equipment !== sub.eqp) return false;
    if (sub.lf && sub.sport && !(sportEx[sub.sport] && sportEx[sub.sport].has(e.id))) return false;
    if (q) { const nm = ((e.name && e.name.ar) || '') + ' ' + ((e.name && e.name.en) || '') + ' ' + (e.primaryMuscles || []).map((m) => tl(MUS, m)).join(' ') + ' ' + (e.primaryMuscles || []).join(' '); if (!arHit(nm, q)) return false; }
    return true;
  });
  const n = sub.n || 12;
  $('#ap-lcount', el).textContent = (sub.cat || (sub.lf && (q || sub.mus || sub.eqp || sub.sport))) ? list.length + L(' تمرين', ' exercises') : '';
  $('#ap-llist', el).innerHTML = list.length ? list.slice(0, n).map((e) => '<button type="button" data-ex="' + esc(e.id) + '">' + (exPic(e) ? '<img loading="lazy" alt="" src="' + esc(exPic(e)) + '">' : '<span class="ap-noimg"></span>') + '<span>' + esc(nameOf(e.name || {})) + '</span></button>').join('') : '<div class="ap-empty small">' + esc(L('لا يوجد تمرين مطابق.', 'No matching exercise.')) + '</div>';
  $('#ap-lmore', el).innerHTML = moreBtn(list.length, Math.min(n, list.length));
  $$('[data-ex]', el).forEach((b) => b.addEventListener('click', () => openExercise(b.dataset.ex)));
  const mb = $('#ap-more', el); if (mb) mb.addEventListener('click', () => { sub.n = n + 30; paintEx(el); });
}
async function libTplView(el) {
  loadingBox(el); await Promise.all([loadLib(), loadTpl()]);
  libCount(tplAll.length + L(' برنامجًا', ' programs'));
  if (sub.openT) return tplDetail(el, tplAll.find((t) => t.id === sub.openT));
  const groups = Array.from(new Set(tplAll.map((t) => t.group))).filter(Boolean);
  const GPIC = { endurance: 'endurance', strength: 'strength', athletics: 'athletics', team: 'team', racket: 'racket', combat: 'combat', water: 'water', other: 'other' };
  const gOrder = ['endurance', 'strength', 'athletics', 'team', 'racket', 'combat', 'other', 'water'];
  if (!sub.lgrid) {
    const rank = (g) => (gOrder.indexOf(g) + 1) || 99;
    el.innerHTML = '<div class="ap-grid2 ap-groups">' + groups.slice().sort((a, b) => rank(a) - rank(b)).map((g) => tile('data-grp="' + g + '"', GPIC[g] ? 'assets/c/lib-g-' + GPIC[g] + '.webp' : 'adam-images/ad-cat-conditioning.jpg', SPORT_GROUPS[g] ? nameOf(SPORT_GROUPS[g]) : g, false)).join('') + '</div><div class="abd-chips ap-morecats"><button type="button" data-grp="">' + esc(L('كل البرامج والبحث', 'All programs and search')) + '</button></div>';
    $$('[data-grp]', el).forEach((b) => b.addEventListener('click', () => { sub.grp = b.dataset.grp; sub.lgrid = true; sub.n = 30; libTplView(el); }));
    return;
  }
  let h = '<div class="ap-goalbox"><input id="ap-lq" type="text" maxlength="60" placeholder="' + esc(L('دوّر: مبتدئ، كرة قدم، ظهر...', 'Search: beginner, football, back...')) + '" value="' + esc(sub.q || '') + '"></div>';
  h += chips([['', L('الكل', 'All')]].concat(groups.map((g) => [g, SPORT_GROUPS[g] ? nameOf(SPORT_GROUPS[g]) : g])), sub.grp || '', 'lgrp');
  h += '<div class="ap-note" id="ap-lcount"></div><div class="ap-card" id="ap-llist"></div><div id="ap-lmore"></div>';
  el.innerHTML = h;
  el.insertAdjacentHTML('afterbegin', '<button type="button" class="ap-back" id="ap-back">' + esc(L('رجوع', 'Back')) + '</button>');
  $('#ap-back', el).addEventListener('click', () => { sub.lgrid = null; sub.grp = ''; libTplView(el); });
  $$('[data-lgrp]', el).forEach((b) => b.addEventListener('click', () => { sub.grp = b.dataset.lgrp; sub.n = 30; libTplView(el); }));
  $('#ap-lq', el).addEventListener('input', (e) => { sub.q = e.target.value; sub.n = 30; paintTpl(el); });
  paintTpl(el);
}
function paintTpl(el) {
  const q = (sub.q || '').trim().toLowerCase();
  const list = tplAll.filter((t) => (!sub.grp || t.group === sub.grp) && (!q || (String(t.ar || '') + ' ' + String(t.en || '')).toLowerCase().indexOf(q) !== -1));
  const n = sub.n || 30;
  $('#ap-lcount', el).textContent = list.length + L(' برنامج', ' programs');
  $('#ap-llist', el).innerHTML = list.length ? list.slice(0, n).map((t) => '<button type="button" class="ap-ex" data-tp="' + esc(t.id) + '"><span class="ap-exn"><b>' + esc(nameOf(t)) + '</b><small>' + esc((SPORT_GROUPS[t.group] ? nameOf(SPORT_GROUPS[t.group]) : '') + (t.phase && PHASEL[t.phase] ? ' · ' + tl(PHASEL, t.phase) : '')) + '</small></span><em>›</em></button>').join('') : '<div class="ap-empty small">' + esc(L('لا يوجد برنامج مطابق.', 'No matching program.')) + '</div>';
  $('#ap-lmore', el).innerHTML = moreBtn(list.length, Math.min(n, list.length));
  $$('[data-tp]', el).forEach((b) => b.addEventListener('click', () => { sub.openT = b.dataset.tp; libTplView(el); }));
  const mb = $('#ap-more', el); if (mb) mb.addEventListener('click', () => { sub.n = n + 30; paintTpl(el); });
}
function tplDetail(el, t) {
  if (!t) { sub.openT = null; return libTplView(el); }
  let h = '<button type="button" class="ap-back" id="ap-tback">' + esc(L('رجوع', 'Back')) + '</button><div class="ap-sec"><b>' + esc(nameOf(t)) + '</b></div>';
  if (t.note) h += '<p class="ap-p mu">' + esc(pick(t.note)) + '</p>';
  const keys = Object.keys(SECL).filter((k) => t.sections && t.sections[k] && t.sections[k].length).concat(Object.keys(t.sections || {}).filter((k) => !SECL[k] && t.sections[k] && t.sections[k].length));
  keys.forEach((k) => {
    h += '<div class="ap-card"><div class="ap-row"><b>' + esc(tl(SECL, k)) + '</b></div>';
    t.sections[k].forEach((it) => {
      const ex = (it.libId && libEx.find((e) => e.id === it.libId)) || exByEn(it.en);
      const nm = ex ? nameOf(ex.name || {}) : (it.en || '');
      const meta = (it.sets ? it.sets + ' × ' : '') + (it.reps || '') + (it.rest ? ' · ' + it.rest : '');
      h += ex ? '<button type="button" class="ap-ex" data-ex="' + esc(ex.id) + '"><span class="ap-exn"><b>' + esc(nm) + '</b></span><em>' + esc(meta) + '</em></button>' : '<div class="ap-food"><span>' + esc(nm) + '</span><em>' + esc(meta) + '</em></div>';
    });
    h += '</div>';
  });
  h += '<div class="ap-note">' + esc(L('برنامج إرشادي جاهز. عدّل الأوزان والتكرارات حسب مستواك، وإن كانت لديك إصابة فاسأل متخصصًا قبل البدء.', 'A ready guideline program. Adjust loads and reps to your level, and ask a specialist first if you have an injury.')) + '</div><div class="ap-actions"><button type="button" class="ap-btn ghost" id="ap-task">' + esc(L('اسأل متخصص', 'Ask a specialist')) + '</button></div>';
  el.innerHTML = h;
  $('#ap-tback', el).addEventListener('click', () => { sub.openT = null; libTplView(el); });
  $$('[data-ex]', el).forEach((b) => b.addEventListener('click', () => openExercise(b.dataset.ex)));
  $('#ap-task', el).addEventListener('click', () => consult(nameOf(t)));
}
const FCAT_PIC = { protein: 'chicken_breast', carb: 'rice_white', dairy: 'milk_full', fruit: 'banana', veg: 'cucumber', fat: 'almonds', drink: 'orange_juice', dish: 'koshari', supplement: 'whey' };
const FCAT_ORDER = ['protein', 'carb', 'dairy', 'fruit', 'veg', 'fat', 'drink', 'dish', 'supplement'];
const catTile = (c, on) => tile('data-lfc="' + c + '"', foodPhoto(FOOD_BY_ID[FCAT_PIC[c]] || { id: FCAT_PIC[c] }) || 'media-food/' + FCAT_PIC[c] + '.webp', tl(FCAT, c), on);
function libFoodView(el) {
  const back = () => { const b = $('[data-bc-back]', el); if (b) b.addEventListener('click', () => { if (sub.fpick) { sub.fpick = false; libFoodView(el); } else { sub.lt = 'ex'; sub.fcat = ''; sub.q = ''; draw(); } }); };
  const title = $('#ap-body .ap-guide h2');
  if (sub.fpick) {
    if (title) title.textContent = L('اختر النوع', 'Choose a type');
    libCount(L('صورة لكل نوع.', 'A picture for each type.'));
    el.innerHTML = '<button type="button" class="hidden" data-bc-back></button><div class="ap-tiles ap-cats3">' + FCAT_ORDER.map((c) => catTile(c, sub.fcat === c)).join('') + '</div>';
    $$('[data-lfc]', el).forEach((b) => b.addEventListener('click', () => { sub.fcat = b.dataset.lfc; sub.fpick = false; sub.n = 40; libFoodView(el); }));
    back(); return;
  }
  if (title) title.textContent = L('مكتبة الأغذية', 'Food library');
  libCount(foodsAll.length + L(' صنفًا. ابحث أو اختر تصنيفًا.', ' foods. Search or pick a category.'));
  const four = FCAT_ORDER.slice(0, 4);
  if (sub.fcat && four.indexOf(sub.fcat) === -1) four[3] = sub.fcat;
  let h = '<button type="button" class="hidden" data-bc-back></button><div class="ap-search"><small>' + esc(L('بحث', 'Search')) + '</small><input id="ap-lq" type="text" maxlength="60" placeholder="' + esc(L('دجاج، أرز، فول...', 'chicken, rice, beans...')) + '" value="' + esc(sub.q || '') + '"></div>';
  h += '<div class="ap-tiles">' + four.map((c) => catTile(c, sub.fcat === c)).join('') + '</div>';
  h += '<div class="ap-serv"><button type="button" class="ap-link" id="ap-fall">' + esc(L('كل الأنواع ›', 'All types ›')) + '</button>' + (sub.fcat ? '<button type="button" class="ap-link" id="ap-fclear">' + esc(L('إلغاء التصنيف', 'Clear category')) + '</button>' : '') + '</div>';
  h += '<div class="ap-rows" id="ap-llist"></div><div id="ap-lmore"></div><div class="ap-note">' + esc(L('القيم لكل 100 جرام تقريبًا.', 'Values are approximate per 100 g.')) + '</div>';
  el.innerHTML = h;
  $$('[data-lfc]', el).forEach((b) => b.addEventListener('click', () => { sub.fcat = sub.fcat === b.dataset.lfc ? '' : b.dataset.lfc; sub.n = 40; libFoodView(el); }));
  $('#ap-fall', el).addEventListener('click', () => { sub.fpick = true; libFoodView(el); });
  const cl = $('#ap-fclear', el); if (cl) cl.addEventListener('click', () => { sub.fcat = ''; libFoodView(el); });
  $('#ap-lq', el).addEventListener('input', (e) => { sub.q = e.target.value; sub.n = 40; paintFood(el); });
  back();
  paintFood(el);
  window.addEventListener('adam-food-photos', function () { if (el.isConnected && $('#ap-llist', el)) paintFood(el); }, { once: true });
}
const PROG_TAG = { cut_light: ['أكل مصري', 'Egyptian food'], cut_strict: ['بروتين أعلى', 'Higher protein'], maintain: ['متوازن', 'Balanced'], bulk: ['سعرات أعلى', 'More calories'], fasting_2meals: ['وجبتان', 'Two meals'], vegetarian: ['بقوليات وألبان', 'Legumes and dairy'], ramadan: ['إفطار وسحور', 'Iftar and suhoor'] };
const PROG_GLOBAL = /^(fasting_2meals|dash_|low_gi|vegetarian$|vegetarian_lacto)/;
const PROG_FEATURED = ['cut_light', 'cut_strict', 'maintain', 'bulk', 'fasting_2meals', 'vegetarian'];
function progPic(p) {
  if (/fasting/.test(p.id)) return 'assets/c/np-fasting.webp';
  if (/vegetarian/.test(p.id)) return 'assets/c/np-vegetarian.webp';
  if (p.id === 'cut_strict') return 'assets/c/np-cut_strict.webp';
  if (p.goal === 'lose_weight') return 'assets/c/np-cut_light.webp';
  if (p.goal === 'muscle_gain' || p.goal === 'performance') return 'assets/c/np-bulk.webp';
  return 'assets/c/np-maintain.webp';
}
function libProgView(el) {
  if (sub.openP) return progDetail(el, programsAll.find((p) => p.id === sub.openP));
  const open = () => $$('[data-pp]', el).forEach((b) => b.addEventListener('click', () => { sub.openP = b.dataset.pp; sub.nday = 0; libProgView(el); }));
  const title = $('#ap-body .ap-guide h2'); const tabs = $('#ap-body .ap-guide ~ .abd-chips');
  if (tabs) tabs.classList.toggle('hidden', !!sub.pgrid);
  if (sub.pgrid) {
    if (title) title.textContent = L('برامج تغذية جاهزة', 'Ready meal programs');
    libCount(programsAll.length + L(' برنامجًا · أسبوع كامل محسوب.', ' programs · full counted week.'));
    const f = sub.pf || '';
    const list = f ? programsAll.filter((p) => (f === 'global') === PROG_GLOBAL.test(p.id)) : PROG_FEATURED.map((id) => programsAll.find((p) => p.id === id)).filter(Boolean);
    el.innerHTML = '<div class="abd-chips">' + [['', L('الكل', 'All')], ['eg', L('أكل مصري', 'Egyptian food')], ['global', L('أنظمة عالمية', 'World diets')]].map((c) => '<button type="button" class="' + (c[0] === f ? 'on' : '') + '" data-pf="' + c[0] + '">' + esc(c[1]) + '</button>').join('') + '</div><div class="ap-grid2 ap-pgrid">' + list.map((p) => tile('data-pp="' + esc(p.id) + '"', progPic(p), nameOf(p), false)).join('') + '</div><button type="button" class="ap-link" id="ap-pall">' + esc(L('كل البرامج (', 'All programs (') + programsAll.length + ') ›') + '</button>';
    $$('[data-pf]', el).forEach((b) => b.addEventListener('click', () => { sub.pf = b.dataset.pf; libProgView(el); }));
    $('#ap-pall', el).addEventListener('click', () => { sub.pgrid = false; sub.pg = ''; libProgView(el); });
    open(); return;
  }
  if (title) title.textContent = L('المكتبة', 'Library');
  const goals = Array.from(new Set(programsAll.map((p) => p.goal))).filter(Boolean);
  const list = programsAll.filter((p) => !sub.pg || p.goal === sub.pg);
  libCount(list.length + L(' برنامجًا', ' programs'));
  let h = '<div class="ap-rows">' + list.map((p) => '<button type="button" class="ap-frow" data-pp="' + esc(p.id) + '"><span class="ap-th"><img src="' + progPic(p) + '" alt="" loading="lazy"></span><b>' + esc(nameOf(p)) + '<small>' + esc(tl(PROG_TAG[p.id] ? PROG_TAG : PGOAL, PROG_TAG[p.id] ? p.id : p.goal)) + '</small></b><em>' + progKcal(p) + esc(L(' سعرة', ' kcal')) + '</em></button>').join('') + '</div>';
  h += '<details class="ap-fold"' + (sub.pg ? ' open' : '') + '><summary>' + esc(L('تصفية حسب الهدف', 'Filter by goal')) + '</summary>' + chips([['', L('الكل', 'All')]].concat(goals.map((g) => [g, tl(PGOAL, g)])), sub.pg || '', 'lpg') + '</details>';
  el.innerHTML = h;
  $$('[data-lpg]', el).forEach((b) => b.addEventListener('click', () => { sub.pg = b.dataset.lpg; libProgView(el); }));
  open();
}
function paintFood(el) {
  const q = (sub.q || '').trim().toLowerCase();
  const list = foodsAll.filter((f) => (!sub.fcat || f.cat === sub.fcat) && (!q || (String(f.ar || '') + ' ' + String(f.en || '')).toLowerCase().indexOf(q) !== -1));
  const n = sub.n || 40;
  const shown = list.slice(0, n);
  $('#ap-llist', el).innerHTML = list.length ? shown.map((f, i) => '<button type="button" class="ap-frow" data-fo="' + i + '"><span class="ap-th">' + foodArt(f) + '</span><b>' + esc(nameOf(f)) + '<small>' + esc(f.p >= f.cb ? Math.round(f.p) + L(' جم بروتين', ' g protein') : Math.round(f.cb) + L(' جم كارب', ' g carbs')) + '</small></b><em>' + f.c + '</em></button>').join('') : '<div class="ap-empty small">' + esc(L('لا يوجد صنف مطابق.', 'No matching food.')) + '</div>';
  $$('[data-fo]', el).forEach((b) => b.addEventListener('click', () => openFoodSheet(shown[Number(b.dataset.fo)])));
  $('#ap-lmore', el).innerHTML = moreBtn(list.length, Math.min(n, list.length));
  const mb = $('#ap-more', el); if (mb) mb.addEventListener('click', () => { sub.n = n + 40; paintFood(el); });
}
function progDetail(el, pr) {
  if (!pr) { sub.openP = null; return libProgView(el); }
  const di = Math.min(sub.nday || 0, pr.days.length - 1), day = pr.days[di], t = dayTotals(day, 1);
  let h = '<button type="button" class="ap-back" id="ap-pback">' + esc(L('رجوع', 'Back')) + '</button><div class="ap-sec"><b>' + esc(nameOf(pr)) + '</b></div>';
  if (pr.desc) h += '<p class="ap-p mu">' + esc(pick(pr.desc)) + '</p>';
  h += '<div class="ap-card"><div class="ap-macros"><div><b>' + Math.round(t.kcal) + '</b><small>' + esc(L('سعرة', 'kcal')) + '</small></div><div><b>' + Math.round(t.p) + '</b><small>' + esc(L('بروتين', 'Protein')) + '</small></div><div><b>' + Math.round(t.c) + '</b><small>' + esc(L('كارب', 'Carbs')) + '</small></div><div><b>' + Math.round(t.f) + '</b><small>' + esc(L('دهون', 'Fat')) + '</small></div></div></div>';
  h += chips(pr.days.map((_, i) => [i, L('يوم ', 'Day ') + (i + 1)]), di, 'pd');
  Object.keys(day).forEach((m) => {
    const items = day[m] || []; if (!items.length) return;
    h += '<div class="ap-card"><div class="ap-row"><b>' + esc(MEAL_NAME[m] ? L(MEAL_NAME[m][0], MEAL_NAME[m][1]) : m) + '</b></div>' + items.map((it) => { const fd = FOOD_BY_ID[it.id]; return '<div class="ap-food"><span>' + esc(fd ? nameOf(fd) : it.id) + '</span><em>' + r5(it.g) + ' ' + esc(L('جم', 'g')) + '</em></div>'; }).join('') + '</div>';
  });
  h += '<div class="ap-actions"><button type="button" class="ap-btn" id="ap-padopt">' + esc(L('اعتمده كخطة طعامي', 'Use as my nutrition plan')) + '</button></div><div class="ap-note">' + esc(L('خطة إرشادية للّياقة العامة. إن كانت لديك حالة صحية أو حساسية، فاستشر أخصائي تغذية.', 'A guideline plan for general fitness. If you have a health condition or allergy, consult a dietitian.')) + '</div>';
  el.innerHTML = h;
  $('#ap-pback', el).addEventListener('click', () => { sub.openP = null; libProgView(el); });
  $$('[data-pd]', el).forEach((b) => b.addEventListener('click', () => { sub.nday = Number(b.dataset.pd); progDetail(el, pr); }));
  $('#ap-padopt', el).addEventListener('click', () => {
    plus.nutri = Object.assign({}, plus.nutri || {}, { prog: pr.id, factor: 1, target: progKcal(pr), params: (plus.nutri && plus.nutri.params) || null }); persist();
    go('plan'); sub.planTab = 'nutri'; draw(); toast(L('حُفظ في خطتي', 'Saved to My plan'));
  });
}

/* ================================================================ سؤال اليوم (نافذة أول الدخول) */
export async function quickCheck() {
  if (document.getElementById('ap-qc')) return;
  try { if (sessionStorage.getItem('adam-qc-dismissed') === stamp()) return; } catch (e) { /* تجاهل */ }
  await loadState();
  if (!EMAIL) return;
  const today = stamp(); const c0 = plus.checkins[today];
  if (c0 && c0.score != null) return;
  /* ما تطلعش فوق شاشة تانية (زي تعديل البيانات) */
  const home = document.getElementById('client-screen');
  if (home && home.classList.contains('hidden')) return;
  /* لو العميل فاتح أداة أو شباك، مانغطيش عليه: نأجّل للمرة الجاية */
  if (document.body.classList.contains('ap-lock')) return;
  const hit = document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2);
  if (home && hit && hit !== document.body && hit !== document.documentElement && !home.contains(hit) && !hit.contains(home)) return;
  const m = document.createElement('div'); m.id = 'ap-qc'; m.className = 'ap-qc'; m.setAttribute('dir', lang() === 'ar' ? 'rtl' : 'ltr');
  document.body.appendChild(m);
  /* نثبّت الصفحة اللي ورا النافذة عشان السحب يحرّك الأسئلة بس من أول لحظة */
  document.body.classList.add('ap-qc-lock');
  const shut = () => { m.remove(); document.body.classList.remove('ap-qc-lock'); };
  const dismiss = () => { try { sessionStorage.setItem('adam-qc-dismissed', today); } catch (e) { /* تجاهل */ } shut(); };
  const draw2 = () => {
    const c = plus.checkins[today] || {}; const done = CHECK_Q.every((q) => c[q.k] != null);
    let h = '<div class="ap-qc-box"><button type="button" class="ap-x" id="ap-qc-x" aria-label="' + L('إغلاق', 'Close') + '"></button><b class="ap-qc-t">' + esc(L('سؤال اليوم', 'Daily check-in')) + '</b><p class="ap-qc-s">' + esc(L('دقيقة لتعرف جاهزيتك اليوم', 'One minute to know your readiness today')) + '</p>';
    if (!done) {
      CHECK_Q.forEach((q) => { h += '<div class="ap-q"><b>' + esc(L(q.q[0], q.q[1])) + '</b><div class="ap-opts">' + q.o.map((o, i) => '<button type="button" data-q="' + q.k + '" data-i="' + i + '" class="' + (c[q.k] === i ? 'on' : '') + '">' + esc(L(o[0], o[1])) + '</button>').join('') + '</div></div>'; });
    } else {
      const sc = c.score;
      h += '<div class="ap-score"><div class="ap-big2" style="color:' + (sc >= 70 ? 'var(--adam-green)' : sc >= 45 ? '#ffab5c' : '#ff6b78') + '">' + sc + '</div>' + advice(sc, c).map((t) => '<p class="ap-p">' + esc(t) + '</p>').join('') + '</div><div class="ap-actions"><button type="button" class="ap-btn" id="ap-qc-more">' + esc(L('التفاصيل', 'Details')) + '</button><button type="button" class="ap-btn ghost" id="ap-qc-ok">' + esc(L('تم', 'Done')) + '</button></div>';
    }
    m.innerHTML = h + '</div>';
    $('#ap-qc-x', m).addEventListener('click', dismiss);
    $$('[data-q]', m).forEach((b) => b.addEventListener('click', () => {
      const cc = plus.checkins[today] || {}; cc[b.dataset.q] = Number(b.dataset.i);
      const sc = readiness(cc); if (sc != null) cc.score = sc; cc.d = today; plus.checkins[today] = cc;
      const keys = Object.keys(plus.checkins).sort(); while (keys.length > 120) delete plus.checkins[keys.shift()];
      persist();
      /* لو لسه في أسئلة، نعلّم الاختيار في مكانه من غير ما نرسم النافذة من الأول، فالتمرير يفضل زي ما هو */
      if (!CHECK_Q.every((q) => cc[q.k] != null)) {
        $$('[data-q="' + b.dataset.q + '"]', m).forEach((x) => x.classList.toggle('on', x === b));
        return;
      }
      draw2(); const bx = $('.ap-qc-box', m); if (bx) bx.scrollTop = 0;
    }));
    const ok = $('#ap-qc-ok', m); if (ok) ok.addEventListener('click', shut);
    const more = $('#ap-qc-more', m); if (more) more.addEventListener('click', () => { shut(); open('today'); });
  };
  draw2();
}

export async function summary() {
  await loadState();
  const td = stamp(); let ready = null;
  for (let i = 0; i < 2 && ready == null; i++) { const c = plus.checkins[addDays(td, -i)]; if (c && c.score != null) ready = c.score; }
  const todayDone = !!(plus.checkins[td] && plus.checkins[td].score != null);
  const foods = (plus.foodq && plus.foodq[td]) || [];
  return { ready: ready, todayDone: todayDone, foodCount: foods.length };
}
export async function todayOwn() {
  await Promise.all([loadState(), loadExtras()]);
  const wd = dayIdx(new Date());
  const day = plus.train && plus.train.days.find((x) => x.wd === wd);
  if (!day) return { has: !!(plus.train && plus.train.days.length), items: [] };
  return { has: true, kind: day.kind, items: day.items.map((it) => { const ex = EX_BY_ID[it.id]; return ex ? { id: it.id, name: nameOf(ex.name), sets: it.sets, reps: it.reps } : null; }).filter(Boolean) };
}
window.ADAM_PLUS = { todayOwn: todayOwn, openOwn: openOwn, open: open, close: close, quickCheck: quickCheck, summary: summary };

/* ================================================================ لمسح QR (adam-scan.js) */
export function recipeInfo(id) {
  const r = R_BY_ID[id];
  if (!r) return null;
  const t = rTotals(r);
  return { id: r.id, ar: r.ar || r.en || '', en: r.en || r.ar || '', meal: r.meal || '', serv: r.serv || 1, photo: rPhoto(r), kcal: t.kcal, p: t.p, c: t.c, f: t.f, g: t.g };
}
export function recipeList() {
  return ALL_RECIPES.map((r) => ({ id: r.id, ar: r.ar || r.en || '', en: r.en || r.ar || '', meal: r.meal || '' }));
}
export async function openRecipe(id) {
  await open('recipes');
  if (R_BY_ID[id]) { sub.openRc = id; sub.srv = 0; draw(); }
}

