/*
 * معلومة اليوم ومكتبة التمارين وشيت التمرين والمستشار.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من bindExerciseSheets() (الدوال get*() بترجّع القيمة الحالية من app.js).
 */
import { doc } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getDoc } from './db-read.js?v=1';
import { HEALTH_CONDITIONS, PREGNANCY } from '../health-conditions.js?v=4';
import { EXERCISE_LEVELS } from '../library/exercise-levels.js';
import { MODALITY_VALUES_EN } from '../library/modalities-en.js';
import { EXERCISE_WEBP } from '../library/exercise-webp.js?v=4';
import { fushaAlt } from '../library/ar-fusha.js';
import { MUSCLES, EQUIPMENT } from '../i18n/body-terms.js?v=2';
import { todayStamp, SECTION_KEYS, MEAL_KEYS, makeExercise, normaliseName, blankHealth } from './shapes.js?v=3';
import { CATEGORY_ICON_PATHS } from './art.js?v=4';

let setDoc, EXERCISE_LIBRARY, REHAB_TEMPLATES, SUPPLEMENT_LIBRARY, auth, db, IMAGE_BASE, TEXT, t, fill, setStatusMessage, equipName, exerciseLibName, musclesListText, todayIndex, sportName, sportGroupName, CATEGORY_KEYS, categoryName, SECTION_DEFAULT_CATEGORY, coachScreen, problemText, showScreen, exerciseDisplayName, readRehabFields, addToTarget, libraryImageFor, resetLibPage, renderLibrary, foodDisplayName, readTargets, allFoods, addExerciseToCurrentClass, activeHealthItems, isFullAdminAccount, fetchWelcomeSettings, notifMe, withLang, notifFill, pushIsOnHere, pushConfigured, getPushToken, savePushToken, ensureExtraLibrary, buildTrDict, advisorLoadInjuries, foodPrefName, cleanFoodPrefs, planAddLibItem, readLang, readCurrentProviderEmail, readCoachNutrition, getAccountPauseEmail, readCoachWeek, readCoachRehab, readCurrentClient, getCurrentClientSport, readCoachMode, getTargetSection, getTargetPhase, getLibraryData, getLibraryContext, getUnifiedById, readClientEmail, getClientRecord, getCoachHealth, getCoachBasicsData, getWelcomeSettings, getREMIND_KINDS, getExtraLib, getExtraLocalMedia, getTrDict;

export function bindExerciseSheets(deps) {
  ({ setDoc, EXERCISE_LIBRARY, REHAB_TEMPLATES, SUPPLEMENT_LIBRARY, auth, db, IMAGE_BASE, TEXT, t, fill, setStatusMessage, equipName, exerciseLibName, musclesListText, todayIndex, sportName, sportGroupName, CATEGORY_KEYS, categoryName, SECTION_DEFAULT_CATEGORY, coachScreen, problemText, showScreen, exerciseDisplayName, readRehabFields, addToTarget, libraryImageFor, resetLibPage, renderLibrary, foodDisplayName, readTargets, allFoods, addExerciseToCurrentClass, activeHealthItems, isFullAdminAccount, fetchWelcomeSettings, notifMe, withLang, notifFill, pushIsOnHere, pushConfigured, getPushToken, savePushToken, ensureExtraLibrary, buildTrDict, advisorLoadInjuries, foodPrefName, cleanFoodPrefs, planAddLibItem, readLang, readCurrentProviderEmail, readCoachNutrition, getAccountPauseEmail, readCoachWeek, readCoachRehab, readCurrentClient, getCurrentClientSport, readCoachMode, getTargetSection, getTargetPhase, getLibraryData, getLibraryContext, getUnifiedById, readClientEmail, getClientRecord, getCoachHealth, getCoachBasicsData, getWelcomeSettings, getREMIND_KINDS, getExtraLib, getExtraLocalMedia, getTrDict } = deps);
}

/* ============================================================
   معلومة اليوم — مكتبة tips.json (نفس الملف اللي Apps Script
   بيبعت منه الإشعار). كل يوم معلومة واحدة لكل العملاء بنفس الترتيب،
   وزرار «معلومة كمان» بيجيب معلومة تانية عشوائية.
   ============================================================ */

let tipsLib = null;        /* المكتبة كاملة بعد تعديلات لوحة التحكم */

let tipShown = null;

/* المكتبة الفعلية = ملف tips.json + تعديلات «مكتبة المعلومات» (settings/tips) */
function tipsMerge(base, ov) {
  ov = ov || {};
  var removed = Array.isArray(ov.removed) ? ov.removed : [];
  var edits = ov.edits || {};
  var out = [];
  function take(t) {
    if (!t || !t.id || removed.indexOf(t.id) !== -1) return;
    out.push(Object.assign({}, t, edits[t.id] || {}));
  }
  (base || []).forEach(take);
  (Array.isArray(ov.added) ? ov.added : []).forEach(take);
  return out;
}

/* اختيار «معلومة اليوم» لكل عميل — نفس الدالة بالحرف في app.js وفي reminders.gs
   علشان الإشعار والكارت يعرضوا نفس المعلومة. */
var TIP_SPORT_GROUP = { gym: 'strength', running: 'endurance', trail_running: 'endurance', marathon: 'endurance', cycling: 'endurance', triathlon: 'endurance', rowing: 'endurance', walking: 'endurance', swimming: 'water', water_polo: 'water', diving: 'water', surfing: 'water', kitesurf: 'water', freediving: 'water', football: 'team', basketball: 'team', handball: 'team', volleyball: 'team', rugby: 'team', baseball: 'team', hockey: 'team', futsal: 'team', beach_volley: 'team', cricket: 'team', tennis: 'racket', table_tennis: 'racket', squash: 'racket', badminton: 'racket', padel: 'racket', boxing: 'combat', kickboxing: 'combat', mma: 'combat', judo: 'combat', karate: 'combat', taekwondo: 'combat', wrestling: 'combat', fencing: 'combat', kungfu: 'combat', muaythai: 'combat', bjj: 'combat', wushu: 'combat', bodybuilding: 'strength', powerlifting: 'strength', weightlifting: 'strength', crossfit: 'strength', hyrox: 'strength', strongman: 'strength', calisthenics: 'strength', sprint: 'athletics', middle_dist: 'athletics', long_jump: 'athletics', high_jump: 'athletics', shot_put: 'athletics', javelin: 'athletics', hurdles: 'athletics', gymnastics: 'gymnastic', yoga: 'gymnastic', pilates: 'gymnastic', dance: 'gymnastic', cheerleading: 'gymnastic', skiing: 'winter', ice_skating: 'winter' };

function tipHash(s) {
  var h = 2166136261;
  for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

function tipClientInfo(c, dayIndex) {
  c = c || {};
  var rows = Array.isArray(c.sportSchedule) ? c.sportSchedule : [];
  var sports = [];
  (Array.isArray(c.sports) ? c.sports : (c.sport ? [c.sport] : [])).concat(rows.map(function (r) { return r && r.sport; }))
    .forEach(function (k) { if (k && sports.indexOf(k) === -1) sports.push(k); });
  var groups = sports.map(function (k) { return TIP_SPORT_GROUP[k]; }).filter(Boolean);
  var goals = Array.isArray(c.goals) && c.goals.length ? c.goals.slice() : (c.goal ? [c.goal] : []);
  var trainToday = rows.length ? rows.some(function (r) { return r && Number(r.day) === dayIndex; }) : null;
  return { sports: sports, groups: groups, goals: goals, trainToday: trainToday };
}

function tipInSeason(t, stamp) {
  if (!t.from || !t.to) return true;
  if (t.from.length === 5) {
    var md = stamp.slice(5);
    return t.from <= t.to ? (md >= t.from && md <= t.to) : (md >= t.from || md <= t.to);
  }
  return stamp >= t.from && stamp <= t.to;
}

function tipFits(t, info) {
  if (t.s && t.s.length && !t.s.some(function (k) {
    return k.indexOf('g:') === 0 ? info.groups.indexOf(k.slice(2)) !== -1 : info.sports.indexOf(k) !== -1;
  })) return false;
  if (t.g && t.g.length && !t.g.some(function (k) { return info.goals.indexOf(k) !== -1; })) return false;
  if (t.day) {
    if (info.trainToday === null) return false;
    if ((t.day === 'train') !== info.trainToday) return false;
  }
  return true;
}

function tipShowable(t) { return !!(t && t.ar && !t.off && !t.rv); }

/* ترتيب ثابت لكل عميل: إضافة معلومة جديدة مابتلخبطش ترتيب الباقي */
function tipOrder(list, seed) {
  return list.slice().sort(function (a, b) { return tipHash(seed + '|' + a.ar) - tipHash(seed + '|' + b.ar); });
}

function tipCandidates(tips, info, stamp) {
  var pool = (tips || []).filter(tipShowable);
  return {
    season: pool.filter(function (t) { return t.from && tipInSeason(t, stamp) && tipFits(t, info); }),
    mine: pool.filter(function (t) { return !t.from && (t.s || t.g || t.day) && tipFits(t, info); }),
    general: pool.filter(function (t) { return !t.from && !t.s && !t.g && !t.day; })
  };
}

/* المعلومة دي: كل يومين في موسم (رمضان، الصيف…) معلومة الموسم، وباقي الأيام
   يومين من كل 3 معلومة على مقاس رياضته وهدفه ويوم تمرينه، واليوم التالت معلومة عامة. */
function tipPick(tips, client, stamp, dayIndex, email) {
  var info = tipClientInfo(client, dayIndex);
  var day = Math.floor(Date.parse(stamp + 'T12:00:00Z') / 86400000);
  var seed = String(email || '').toLowerCase();
  var c = tipCandidates(tips, info, stamp);
  if (c.season.length && day % 2 === 0) return tipOrder(c.season, seed)[Math.floor(day / 2) % c.season.length];
  if (c.mine.length && day % 3 !== 0) return tipOrder(c.mine, seed)[day % c.mine.length];
  if (c.general.length) return tipOrder(c.general, seed)[day % c.general.length];
  var any = c.mine.length ? c.mine : c.season;
  return any.length ? any[day % any.length] : null;
}

async function loadTipsBase() {
  const res = await fetch('tips.json?v=5', { cache: 'no-cache' });
  const body = await res.json();
  return (body && Array.isArray(body.tips)) ? body.tips : [];
}

async function loadTipsOverlay() {
  try {
    const snap = await getDoc(doc(db, 'settings', 'tips'));
    return snap.exists() ? (snap.data() || {}) : {};
  } catch (e) { return {}; }
}

async function loadTips() {
  if (tipsLib) return tipsLib;
  const both = await Promise.all([loadTipsBase(), loadTipsOverlay()]);
  tipsLib = tipsMerge(both[0], both[1]);
  return tipsLib;
}

function showTip(tip, extra) {
  if (!tip) return;
  tipShown = tip;
  document.getElementById('tip-text').textContent = (readLang() === 'en' && tip.en) ? tip.en : tip.ar;
  document.getElementById('tip-title').textContent = t(extra ? 'tip_extra' : 'tip_title');
}

export async function renderTipCard() {
  const card = document.getElementById('tip-card');
  if (!card) return;
  if (!readClientEmail() || readCurrentProviderEmail()) { card.classList.add('hidden'); return; }
  try { await loadTips(); } catch (e) { tipsLib = []; }
  const today = tipPick(tipsLib, getClientRecord(), todayStamp, todayIndex, readClientEmail());
  if (!today) { card.classList.add('hidden'); return; }
  card.classList.remove('hidden');
  showTip(tipShown || today, !!tipShown && tipShown !== today);
}

export function runExerciseSheets1() {
document.getElementById('tip-more').addEventListener('click', function () {
  if (!tipsLib) return;
  /* معلومة إضافية: الأولوية لما يناسبه (رياضته وهدفه والموسم)، وبعدها العامة */
  const c = tipCandidates(tipsLib, tipClientInfo(getClientRecord(), todayIndex), todayStamp);
  let pool = c.season.concat(c.mine);
  if (pool.length < 5 || Math.random() < 0.4) pool = pool.concat(c.general);
  pool = pool.filter(function (x) { return x !== tipShown; });
  if (!pool.length) return;
  showTip(pool[Math.floor(Math.random() * pool.length)], true);
});
document.getElementById('tips-save-btn').addEventListener('click', function () {
  if (!tipsBase) return;
  const ar = document.getElementById('tips-ar').value.trim();
  const en = document.getElementById('tips-en').value.trim();
  const c = document.getElementById('tips-cat').value || 'life';
  if (!ar) { document.getElementById('tips-message').textContent = t('tips_need_ar'); return; }
  if (tipsAdminEdit) setTipField(tipsAdminEdit, { c: c, ar: ar, en: en });
  else {
    tipsOv.added.unshift({ id: 'a' + Date.now(), c: c, ar: ar, en: en });
    saveTipsAdmin();
  }
  resetTipForm();
});
document.getElementById('tips-cancel-btn').addEventListener('click', resetTipForm);
document.getElementById('tips-filter').addEventListener('change', renderTipsAdmin);
document.getElementById('tips-search').addEventListener('input', renderTipsAdmin);
document.querySelectorAll('#notif-remind input[data-remind]').forEach(function (input) {
  input.addEventListener('change', async function () {
    if (!readClientEmail() || readCurrentProviderEmail()) return;
    const prefs = remindPrefs();
    prefs[input.dataset.remind] = input.checked;
    if (getClientRecord()) getClientRecord().remind = Object.assign({}, getClientRecord().remind, prefs);
    renderRemindBox();
    const missBox = document.getElementById('notif-remind-missing');
    try {
      await setDoc(doc(db, 'clients', readClientEmail()), { remind: prefs }, { merge: true });
      if (missBox && missBox.classList.contains('hidden')) {
        missBox.textContent = t('remind_saved');
        missBox.classList.remove('hidden');
        setTimeout(renderRemindBox, 2500);
      }
    } catch (error) {
      input.checked = !input.checked;
      prefs[input.dataset.remind] = input.checked;
      if (getClientRecord()) getClientRecord().remind = Object.assign({}, getClientRecord().remind, prefs);
      if (missBox) { missBox.textContent = problemText(error); missBox.classList.remove('hidden'); }
    }
  });
});
['remind-work-from', 'remind-work-to'].forEach(function (id) {
  const el = document.getElementById(id);
  if (el) el.addEventListener('change', function () { if (el.value) saveWork(id === 'remind-work-from' ? { workFrom: el.value } : { workTo: el.value }); });
});
// لغة إشعارات الموبايل بتمشي مع لغة البرنامج
document.getElementById('lang-btn').addEventListener('click', function () {
  if (readClientEmail() && !readCurrentProviderEmail()) saveClientLang(readClientEmail());
  const me = notifMe();
  if (!me || !pushIsOnHere()) return;
  setDoc(doc(db, 'pushTokens', me), { lang: readLang() }, { merge: true }).catch(function () {});
});
}

/* ---------- لوحة صاحب المنصة: مكتبة المعلومات ---------- */

const TIP_CATS = ['train', 'food', 'water', 'sleep', 'rehab', 'mind', 'life', 'know'];

let tipsBase = null;       /* ملف tips.json */

let tipsOv = null;         /* التعديلات: { edits, added, removed } */

let tipsAdminEdit = null;  /* id المعلومة اللي بتتعدّل */

function tipsAdminList() { return tipsMerge(tipsBase, tipsOv); }

export async function loadTipsAdmin() {
  if (!isFullAdminAccount()) return;
  fillTipsCatSelects();
  const msg = document.getElementById('tips-message');
  if (tipsBase === null) {
    msg.textContent = t('loading');
    try {
      tipsBase = await loadTipsBase();
      const snap = await getDoc(doc(db, 'settings', 'tips'));
      const data = snap.exists() ? (snap.data() || {}) : {};
      tipsOv = { edits: data.edits || {}, added: Array.isArray(data.added) ? data.added : [], removed: Array.isArray(data.removed) ? data.removed : [] };
      msg.textContent = '';
    } catch (error) {
      tipsBase = null;
      msg.textContent = problemText(error);
      return;
    }
  }
  renderTipsAdmin();
}

function fillTipsCatSelects() {
  const cat = document.getElementById('tips-cat');
  const filter = document.getElementById('tips-filter');
  const keepCat = cat.value, keepFilter = filter.value;
  cat.innerHTML = ''; filter.innerHTML = '';
  [['', 'tips_cat_all'], ['review', 'tips_filter_review'], ['hidden', 'tips_filter_hidden'], ['season', 'tips_filter_season'], ['sport', 'tips_filter_sport']].forEach(function (x) {
    const o = document.createElement('option'); o.value = x[0]; o.textContent = t(x[1]); filter.appendChild(o);
  });
  TIP_CATS.forEach(function (c) {
    [cat, filter].forEach(function (sel) {
      const o = document.createElement('option'); o.value = c; o.textContent = t('tips_cat_' + c); sel.appendChild(o);
    });
  });
  if (keepCat) cat.value = keepCat;
  filter.value = keepFilter || '';
}

function tipChip(list, text, cls) {
  const b = document.createElement('span');
  b.className = 'tips-chip' + (cls ? ' ' + cls : '');
  b.textContent = text;
  list.appendChild(b);
}

function tipMatchesFilter(tip, filter) {
  if (!filter) return true;
  if (filter === 'review') return !!tip.rv;
  if (filter === 'hidden') return !!tip.off;
  if (filter === 'season') return !!tip.from;
  if (filter === 'sport') return !!(tip.s && tip.s.length);
  return tip.c === filter;
}

function renderTipsAdmin() {
  const list = document.getElementById('tips-list');
  if (!list || !tipsBase) return;
  const all = tipsAdminList();
  const filter = document.getElementById('tips-filter').value;
  const search = document.getElementById('tips-search').value.trim().toLowerCase();
  document.getElementById('tips-count').textContent = notifFill('tips_count', {
    n: all.length,
    h: all.filter(function (x) { return x.off; }).length,
    r: all.filter(function (x) { return x.rv; }).length
  });
  list.innerHTML = '';
  let shown = 0;
  all.forEach(function (tip) {
    if (!tipMatchesFilter(tip, filter)) return;
    if (search && (String(tip.ar) + ' ' + String(tip.en || '')).toLowerCase().indexOf(search) === -1) return;
    if (++shown > 150) return;
    const li = document.createElement('li');
    li.className = 'tips-item' + (tip.off ? ' off' : '') + (tip.rv ? ' review' : '');
    const head = document.createElement('div');
    head.className = 'tips-item-head';
    tipChip(head, t('tips_cat_' + (TIP_CATS.indexOf(tip.c) === -1 ? 'life' : tip.c)));
    if (tip.rv) tipChip(head, t('tips_review_badge'), 'warn');
    if (tip.off) tipChip(head, t('tips_hidden_badge'), 'muted');
    (tip.s || []).forEach(function (k) {
      tipChip(head, k.indexOf('g:') === 0 ? sportGroupName(k.slice(2)) : sportName(k));
    });
    (tip.g || []).forEach(function (k) { tipChip(head, t('goal_' + k)); });
    if (tip.day) tipChip(head, t(tip.day === 'train' ? 'tips_day_train' : 'tips_day_rest'));
    if (tip.from) tipChip(head, (tip.occ ? t('tips_occ_' + tip.occ) + ' ' : '') + tip.from + ' ← ' + tip.to, 'season');
    li.appendChild(head);
    const ar = document.createElement('p'); ar.className = 'tips-ar'; ar.textContent = tip.ar; li.appendChild(ar);
    if (tip.en) { const en = document.createElement('p'); en.className = 'tips-en'; en.dir = 'ltr'; en.textContent = tip.en; li.appendChild(en); }
    const actions = document.createElement('div');
    actions.className = 'tips-actions';
    const btns = [['tips_edit', function () { startTipEdit(tip); }]];
    if (tip.rv) btns.push(['tips_approve', function () { setTipField(tip.id, { rv: false }); }]);
    btns.push([tip.off ? 'tips_show' : 'tips_hide', function () { setTipField(tip.id, { off: !tip.off }); }]);
    btns.push(['tips_delete', function () { if (confirm(t('tips_confirm_delete'))) removeTip(tip.id); }]);
    btns.forEach(function (a) {
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'link'; btn.textContent = t(a[0]);
      btn.addEventListener('click', a[1]);
      actions.appendChild(btn);
    });
    li.appendChild(actions);
    list.appendChild(li);
  });
  if (shown > 150) {
    const more = document.createElement('li');
    more.className = 'hint-text';
    more.textContent = notifFill('tips_more_results', { n: shown - 150 });
    list.appendChild(more);
  }
}

function setTipField(id, fields) {
  const added = tipsOv.added.find(function (x) { return x.id === id; });
  if (added) Object.assign(added, fields);
  else tipsOv.edits[id] = Object.assign({}, tipsOv.edits[id] || {}, fields);
  saveTipsAdmin();
}

function removeTip(id) {
  const before = tipsOv.added.length;
  tipsOv.added = tipsOv.added.filter(function (x) { return x.id !== id; });
  if (tipsOv.added.length === before && tipsOv.removed.indexOf(id) === -1) tipsOv.removed.push(id);
  delete tipsOv.edits[id];
  if (tipsAdminEdit === id) resetTipForm();
  saveTipsAdmin();
}

function startTipEdit(tip) {
  tipsAdminEdit = tip.id;
  document.getElementById('tips-cat').value = TIP_CATS.indexOf(tip.c) === -1 ? 'life' : tip.c;
  document.getElementById('tips-ar').value = tip.ar || '';
  document.getElementById('tips-en').value = tip.en || '';
  document.getElementById('tips-save-btn').textContent = t('tips_save_edit');
  document.getElementById('tips-cancel-btn').classList.remove('hidden');
  document.getElementById('tips-ar').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function resetTipForm() {
  tipsAdminEdit = null;
  document.getElementById('tips-ar').value = '';
  document.getElementById('tips-en').value = '';
  document.getElementById('tips-save-btn').textContent = t('tips_add');
  document.getElementById('tips-cancel-btn').classList.add('hidden');
}

async function saveTipsAdmin() {
  const msg = document.getElementById('tips-message');
  msg.textContent = t('saving');
  try {
    await setDoc(doc(db, 'settings', 'tips'), {
      edits: tipsOv.edits,
      added: tipsOv.added,
      removed: tipsOv.removed,
      updatedAt: new Date().toISOString(),
      updatedBy: readCurrentProviderEmail() || ''
    });
    tipsLib = null;
    setStatusMessage(msg, t('tips_saved'), 'success');
  } catch (error) {
    msg.textContent = problemText(error);
  }
  renderTipsAdmin();
}

function remindPrefs() {
  const saved = (getClientRecord() && getClientRecord().remind) || {};
  const out = {};
  getREMIND_KINDS().forEach(function (k) { out[k] = saved[k] !== false; });
  return out;
}

/* مواعيد العمل لتذكير الحركة: السبت = 0 ... الجمعة = 6، والافتراضي الأحد إلى الخميس 9 إلى 5 */
const WORK_DAYS_DEFAULT = [1, 2, 3, 4, 5];

async function saveWork(patch) {
  if (!readClientEmail() || readCurrentProviderEmail()) return;
  const rec = getClientRecord();
  if (rec) rec.remind = Object.assign({}, rec.remind, patch);
  const box = document.getElementById('notif-remind-missing');
  try {
    await setDoc(doc(db, 'clients', readClientEmail()), { remind: patch }, { merge: true });
    if (box) { box.textContent = t('remind_saved'); box.classList.remove('hidden'); setTimeout(renderRemindBox, 2500); }
  } catch (error) {
    if (box) { box.textContent = problemText(error); box.classList.remove('hidden'); }
  }
}

function renderWork(on) {
  const wrap = document.getElementById('notif-work');
  if (!wrap) return;
  wrap.classList.toggle('hidden', !on);
  const saved = (getClientRecord() && getClientRecord().remind) || {};
  document.getElementById('remind-work-from').value = saved.workFrom || '09:00';
  document.getElementById('remind-work-to').value = saved.workTo || '17:00';
  const chosen = Array.isArray(saved.workDays) ? saved.workDays : WORK_DAYS_DEFAULT;
  const names = readLang() === 'en' ? ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'] : ['السبت', 'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
  const box = document.getElementById('remind-work-days');
  box.textContent = '';
  names.forEach(function (name, i) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = name; b.setAttribute('aria-pressed', String(chosen.indexOf(i) !== -1));
    b.addEventListener('click', function () {
      saveWork({ workDays: chosen.indexOf(i) !== -1 ? chosen.filter(function (x) { return x !== i; }) : chosen.concat(i).sort() });
      renderWork(true);
    });
    box.appendChild(b);
  });
}

function remindMissing(prefs) {
  const c = getClientRecord() || {};
  const miss = [];
  const rows = Array.isArray(c.sportSchedule) ? c.sportSchedule : [];
  if (prefs.train && !rows.some(function (r) { return r && r.time; })) miss.push(t('remind_miss_train'));
  if (prefs.meals && !c.firstMealTime) miss.push(t('remind_miss_meals'));
  if (prefs.sleep && !c.sleepTime) miss.push(t('remind_miss_sleep'));
  if (prefs.wake && !c.wakeTime) miss.push(t('remind_miss_wake'));
  return miss;
}

export function renderRemindBox() {
  const box = document.getElementById('notif-remind');
  if (!box) return;
  // للعملاء بس — المتخصص مالوش جدول أكل ونوم
  if (!readClientEmail() || readCurrentProviderEmail()) { box.classList.add('hidden'); return; }
  box.classList.remove('hidden');
  const prefs = remindPrefs();
  box.querySelectorAll('input[data-remind]').forEach(function (input) {
    input.checked = prefs[input.dataset.remind];
  });
  renderWork(prefs.move);
  const missBox = document.getElementById('notif-remind-missing');
  const miss = remindMissing(prefs);
  missBox.classList.toggle('hidden', !miss.length);
  if (miss.length) missBox.textContent = notifFill('remind_missing', { list: miss.join(readLang() === 'en' ? ', ' : '، ') });
}

/*
 * كل دخول: لو الجهاز ده مفعّل الإشعارات، بنجدد العنوان بتاعه في
 * السكوت — جوجل بتغيّره كل فترة، ولو ما جددناهوش الإشعارات بتقف
 * من غير ما حد يعرف ليه
 */
export function refreshPushSilently() {
  const user = auth.currentUser;
  setTimeout(async function () {
    try {
      if (!user || auth.currentUser !== user || getAccountPauseEmail() || !pushIsOnHere()) return;
      if (!getWelcomeSettings()) await fetchWelcomeSettings();
      if (!pushConfigured()) return;
      const token = await getPushToken(getWelcomeSettings().vapidKey);
      if (token && auth.currentUser === user && !getAccountPauseEmail()) await savePushToken(token);
    } catch (error) { /* المرة الجاية */ }
  }, 4000);
}

export async function sendPush(id) {
  try {
    if (!getWelcomeSettings()) await fetchWelcomeSettings();
    if (!pushConfigured()) return;
    const user = auth.currentUser;
    if (!user) return;
    const idToken = await user.getIdToken();
    await fetch(getWelcomeSettings().url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'push', idToken: idToken, id: id })
    });
  } catch (error) { /* الإشعار موجود في الجرس في كل الأحوال */ }
}

export function saveClientLang(email) {
  if (!email) return;
  setDoc(doc(db, 'clients', email), { lang: readLang() }, { merge: true }).catch(function () {});
}

var extraDetails = null;

var extraDetailsPromise = null;

var rehabLibCache = null;

export var LIB_GROUP_ORDER = ['strength', 'functional', 'conditioning', 'mobility', 'warmup', 'core', 'plyometrics', 'speed', 'tactical', 'athletic', 'testing', 'rehab'];

var LEGACY_GROUP = {
  cardio: 'conditioning', stretching: 'mobility', crossfit: 'conditioning', hyrox: 'conditioning',
  agility: 'speed', track: 'speed', powerlifting: 'strength', 'olympic weightlifting': 'athletic', strongman: 'functional'
};

var MUSCLE_TO_SUB = {
  chest: 'chest', lats: 'back', 'middle back': 'back', 'lower back': 'back', traps: 'back',
  shoulders: 'shoulders', biceps: 'biceps', triceps: 'triceps', quadriceps: 'quads',
  hamstrings: 'hamstrings', glutes: 'glutes', adductors: 'glutes', abductors: 'glutes',
  calves: 'calves', forearms: 'forearms', neck: 'neck'
};

export var SUBCATS = {
  strength: { chest: ['صدر', 'Chest'], back: ['ضهر', 'Back'], shoulders: ['كتف', 'Shoulders'], biceps: ['باي', 'Biceps'], triceps: ['تراي', 'Triceps'], quads: ['فخذ أمامي', 'Quads'], hamstrings: ['خلفية', 'Hamstrings'], glutes: ['مؤخرة', 'Glutes'], calves: ['سمانة', 'Calves'], forearms: ['ساعد', 'Forearms'], neck: ['رقبة', 'Neck'] },
  functional: { push: ['دفع', 'Push'], pull: ['سحب', 'Pull'], squat: ['سكوات', 'Squat'], hinge: ['هينج', 'Hinge'], lunge: ['لانج', 'Lunge'], carry: ['حمل ومشي', 'Carry'], rotation: ['لف', 'Rotation'] },
  conditioning: { running: ['جري', 'Running'], rowing: ['تجديف', 'Rowing'], skierg: ['SkiErg', 'SkiErg'], bike: ['عجلة', 'Bike'], sled: ['سلِد', 'Sled'], carries: ['حمل', 'Carries'], ropes: ['حبال', 'Ropes'], jump_rope: ['قفز الحبل', 'Jump rope'], circuit: ['دواير', 'Circuits'], swim: ['سباحة', 'Swim'], walk: ['مشي', 'Walk'], crossfit: ['كروس فيت', 'CrossFit'], hyrox: ['هايروكس', 'HYROX'] },
  mobility: { neck: ['رقبة', 'Neck'], thoracic: ['ضهر علوي', 'Thoracic'], shoulder: ['كتف', 'Shoulder'], hip: ['حوض', 'Hip'], ankle: ['كاحل', 'Ankle'], spine: ['عمود فقري', 'Spine'], stretching: ['إطالة', 'Stretching'] },
  warmup: { general: ['عام', 'General'], activation: ['تنشيط', 'Activation'], dynamic: ['ديناميكي', 'Dynamic'] },
  core: { anti_extension: ['ضد الانحناء لورا', 'Anti-extension'], anti_rotation: ['ضد اللف', 'Anti-rotation'], anti_lateral: ['ضد الميل', 'Anti-lateral'], flexion: ['ثني', 'Flexion'], rotation: ['لف', 'Rotation'], stability: ['ثبات', 'Stability'] },
  plyometrics: { jumps: ['نط', 'Jumps'], bounds: ['وثبات', 'Bounds'], hops: ['حجلات', 'Hops'], throws: ['رمي', 'Throws'], upper_body: ['جزء علوي', 'Upper body'] },
  speed: { acceleration: ['تسارع', 'Acceleration'], max_speed: ['سرعة قصوى', 'Max speed'], change_of_direction: ['تغيير اتجاه', 'Change of direction'], ladder: ['سلم رشاقة', 'Ladder'], reaction: ['رد فعل', 'Reaction'] },
  tactical: { load_carriage: ['حمل وزن', 'Load carriage'], obstacle: ['موانع', 'Obstacles'], drag: ['سحب', 'Drags'], crawl: ['زحف', 'Crawls'], test_prep: ['تجهيز اختبارات', 'Test prep'] },
  athletic: { power: ['قدرة', 'Power'], olympic: ['أولمبي', 'Olympic'], contrast: ['تباين', 'Contrast'], sport_specific: ['خاص بالرياضة', 'Sport-specific'] },
  testing: { strength: ['قوة', 'Strength'], endurance: ['تحمّل', 'Endurance'], speed: ['سرعة', 'Speed'], power: ['قدرة', 'Power'], mobility: ['مرونة', 'Mobility'], balance: ['اتزان', 'Balance'], body_composition: ['تكوين الجسم', 'Body composition'] },
  rehab: { shoulder: ['كتف', 'Shoulder'], elbow: ['كوع', 'Elbow'], wrist: ['رسغ', 'Wrist'], neck: ['رقبة', 'Neck'], spine: ['ضهر', 'Spine'], hip: ['حوض', 'Hip'], knee: ['ركبة', 'Knee'], ankle: ['كاحل', 'Ankle'], achilles: ['أخيلس', 'Achilles'], foot: ['قدم', 'Foot'], balance: ['اتزان', 'Balance'], general: ['عام', 'General'] }
};

var REHAB_PART_TO_SUB = { shoulder: 'shoulder', neck: 'neck', back: 'spine', lower_back: 'spine', elbow: 'elbow', wrist: 'wrist', hip: 'hip', knee: 'knee', ankle: 'ankle', foot: 'foot', other: 'general' };

export function runExerciseSheets2() {
// أدوات جديدة — بنضيفها على نفس الخريطة عشان equipName تشتغل زي ما هي.
// اللي ليه اسم قبل كده (زي أدوات الدريلات) بيفضل باسمه القديم
addMissingKeys(EQUIPMENT, {
  'bench': { ar: 'بنش', en: 'Bench' }, 'pullup bar': { ar: 'عقلة', en: 'Pull-up bar' },
  'smith machine': { ar: 'سميث', en: 'Smith machine' }, 'box': { ar: 'بوكس', en: 'Box' },
  'sled': { ar: 'سلِد', en: 'Sled' }, 'rower': { ar: 'جهاز تجديف', en: 'Rower' },
  'bike': { ar: 'عجلة', en: 'Bike' }, 'skierg': { ar: 'SkiErg', en: 'SkiErg' },
  'treadmill': { ar: 'مشاية', en: 'Treadmill' }, 'jump rope': { ar: 'حبل نط', en: 'Jump rope' },
  'battle rope': { ar: 'حبال باتل', en: 'Battle rope' }, 'sandbag': { ar: 'ساند باج', en: 'Sandbag' },
  'suspension': { ar: 'TRX', en: 'Suspension trainer' }, 'plate': { ar: 'طارة', en: 'Plate' },
  'mini band': { ar: 'أستك صغير', en: 'Mini band' }, 'cones': { ar: 'أقماع', en: 'Cones' },
  'ladder': { ar: 'سلم رشاقة', en: 'Agility ladder' }, 'hurdles': { ar: 'حواجز', en: 'Hurdles' },
  'weight vest': { ar: 'سترة أوزان', en: 'Weight vest' }, 'landmine': { ar: 'لاند ماين', en: 'Landmine' },
  'wall': { ar: 'حيطة', en: 'Wall' }, 'step': { ar: 'استيب', en: 'Step' },
  'bosu': { ar: 'بوسو', en: 'BOSU' }, 'balance board': { ar: 'لوح اتزان', en: 'Balance board' }
});
Object.assign(CATEGORY_KEYS, {
  functional: 'cat_functional', mobility: 'cat_mobility', warmup: 'cat_warmup', core: 'cat_core',
  speed: 'cat_speed', tactical: 'cat_tactical', athletic: 'cat_athletic', testing: 'cat_testing', rehab: 'cat_rehab'
});
Object.assign(CATEGORY_ICON_PATHS, {
  functional: '<circle cx="12" cy="4.5" r="2"></circle><path d="M6 21l3-7 3 2 3-2 3 7"></path><path d="M7 10l5-2 5 2"></path>',
  conditioning: '<path d="M3 12h4l2-5 4 10 2-5h6"></path>',
  mobility: '<circle cx="12" cy="4.5" r="2"></circle><line x1="12" y1="6.5" x2="12" y2="13"></line><line x1="12" y1="8.5" x2="6" y2="6"></line><line x1="12" y1="8.5" x2="18" y2="6"></line><line x1="12" y1="13" x2="7" y2="20"></line><line x1="12" y1="13" x2="17" y2="20"></line>',
  warmup: '<path d="M12 3c2 3 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.3 1.7 1.2 2.7 2.3 3C11 8 11.2 5.3 12 3z"></path>',
  core: '<rect x="7" y="4" width="10" height="16" rx="3"></rect><line x1="12" y1="4" x2="12" y2="20"></line><line x1="7" y1="10" x2="17" y2="10"></line><line x1="7" y1="15" x2="17" y2="15"></line>',
  speed: '<path d="M4 16h7"></path><path d="M2 12h7"></path><path d="M5 8h6"></path><path d="M13 6l7 6-7 6"></path>',
  tactical: '<path d="M12 3l8 3v5c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z"></path><path d="M9 12l2 2 4-4"></path>',
  athletic: '<circle cx="12" cy="9" r="5"></circle><path d="M9 13.5 7.5 21 12 18.5 16.5 21 15 13.5"></path>',
  testing: '<rect x="5" y="3.5" width="14" height="17" rx="2"></rect><line x1="9" y1="8" x2="15" y2="8"></line><line x1="9" y1="12" x2="15" y2="12"></line><polyline points="9 16 10.5 17.5 13.5 14.5"></polyline>',
  rehab: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"></path><line x1="12" y1="10" x2="12" y2="15"></line><line x1="9.5" y1="12.5" x2="14.5" y2="12.5"></line>'
});
// المكتبة من قسم في البرنامج بتفتح على النوع اللي يناسبه
Object.assign(SECTION_DEFAULT_CATEGORY, { warmup: 'warmup', cardio: 'conditioning', mobility: 'mobility', flexibility: 'mobility' });
document.getElementById('ex-sheet-close').addEventListener('click', closeExSheet);
(function () {
  const openBtn = document.getElementById('lib-biomech-btn');
  const closeBtn = document.getElementById('bio-close');
  if (openBtn) openBtn.addEventListener('click', function () { openBiomechViewer(); });
  window.addEventListener('message', function (e) {
    if (e.origin !== location.origin) return;
    const d = e.data;
    if (d && d.type === 'adam-open-biomech') openBiomechViewer(d.target);
  });
  if (closeBtn) closeBtn.addEventListener('click', closeBiomechViewer);
})();
}

function addMissingKeys(target, extra) {
  Object.keys(extra).forEach(function (key) { if (!target[key]) target[key] = extra[key]; });
}

export function subName(group, sub) {
  const row = SUBCATS[group] && SUBCATS[group][sub];
  return row ? (readLang() === 'ar' ? row[0] : row[1]) : '';
}

function cautionName(key) {
  if (key === 'pregnancy') return PREGNANCY[readLang()] || PREGNANCY.ar || key;
  const c = HEALTH_CONDITIONS[key];
  return c ? (c[readLang()] || c.ar || key) : key;
}

/* ---------- البحث العربي ---------- */

// الهمزات والتاء المربوطة والتشكيل — عشان "ركبة" تلاقي "ركبه" و"اطالة" تلاقي "إطالة"
export function normAr(text) {
  return String(text || '').toLowerCase()
    .replace(/[ً-ٰٟـ]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .replace(/[-_/(),.]/g, ' ').replace(/\s+/g, ' ').trim();
}

// الكلام اللي المدربين بيقولوه فعلًا — أي كلمة منهم بتلاقي الباقي
var LIB_SYNONYMS = [
  ['بنش', 'ضغط صدر', 'bench', 'chest press'], ['سكوات', 'قرفصاء', 'سكوت', 'squat'],
  ['ديدلفت', 'رفعه ميته', 'ديد لفت', 'deadlift'], ['عقله', 'pull up', 'pullup', 'chin up', 'شد لفوق'],
  ['ضغط', 'بوش اب', 'push up', 'pushup'], ['بطن', 'كرانش', 'crunch', 'abs', 'core'],
  ['كتف', 'shoulder', 'دلتا', 'ديلت'], ['باي', 'بايسبس', 'biceps', 'curl', 'كيرل'],
  ['تراي', 'ترايسبس', 'triceps'], ['رجل', 'legs', 'فخد', 'quad'], ['سمانه', 'calf', 'calves'],
  ['مؤخره', 'الويه', 'glute', 'hip thrust', 'هيب ثرست'], ['ضهر', 'ظهر', 'back', 'row'],
  ['بلانك', 'plank'], ['جري', 'run', 'running', 'sprint'], ['تجديف', 'rowing', 'rower'],
  ['عجله', 'دراجه', 'bike', 'cycling'], ['اطاله', 'stretch', 'استرتش'], ['احماء', 'warm up', 'warmup'],
  ['ركبه', 'knee'], ['كاحل', 'ankle'], ['رقبه', 'neck'], ['اخيلس', 'achilles'], ['حوض', 'hip'],
  ['لانج', 'طعن', 'lunge'], ['دمبل', 'dumbbell'], ['بار', 'barbell'], ['كيتل', 'kettlebell'],
  ['اختبار', 'تست', 'test'], ['نط', 'قفز', 'jump'], ['حبل', 'rope']
];

export function libQueryTokens(term) {
  return normAr(term).split(' ').filter(Boolean).map(function (token) {
    const group = LIB_SYNONYMS.filter(function (g) {
      return g.some(function (w) { const n = normAr(w); return n === token || (token.length >= 3 && n.indexOf(token) === 0); });
    })[0];
    const alts = group ? [token].concat(group.map(normAr)) : [token];
    // الكلمة العامية القديمة (نايم، الأستك...) تلاقي الاسم الجديد بالفصحى
    const fa = fushaAlt(token); if (fa) alts.push(normAr(fa));
    return alts;
  });
}

/* ---------- تجهيز كل تمرين (مرة واحدة) ---------- */

export function libMediaUrl(ex) {
  if (!ex) return '';
  if (ex._media !== undefined) return ex._media;
  /* الصور والرسوم مسجّلة بالـid القديم في مصادر قديمة — بنجرّب الـaliases */
  const aliasIds = (ex && ex._aliasIds) || [];
  let webp = EXERCISE_WEBP[ex.id];
  let localMedia = getExtraLocalMedia()[ex.id];
  for (let i = 0; i < aliasIds.length && (!webp || !localMedia); i++) {
    if (!webp) webp = EXERCISE_WEBP[aliasIds[i]];
    if (!localMedia) localMedia = getExtraLocalMedia()[aliasIds[i]];
  }
  // صورة التمرين المتحركة (WebP) أولًا لو موجودة، والرسمة للي لسه ملوش صورة
  if (webp) { ex._frames = 0; ex._webp = true; ex._media = webp; return ex._media; }
  let path = ex.m || '';
  if (!path && localMedia) path = localMedia[0];
  ex._frames = ex.f || (localMedia ? localMedia[1] : 0);
  ex._media = path ? ('media/' + path + '.svg') : '';
  return ex._media;
}

// البرامج المحفوظة قبل كده فيها مسار الرسمة — نعرض الصورة المتحركة مكانها لو موجودة
export function exMediaUpgrade(url) {
  const m = /^media\/(?:[^/]+\/)*([^/.]+)\.svg$/.exec(url || '');
  if (!m) return url;
  if (EXERCISE_WEBP[m[1]]) return EXERCISE_WEBP[m[1]];
  /* المسار المحفوظ ممكن يكون بالـid القديم — نشوف التمرين الأساسي */
  if (getUnifiedById() && getUnifiedById().has(m[1])) {
    const primary = getUnifiedById().get(m[1]);
    if (primary && EXERCISE_WEBP[primary.id]) return EXERCISE_WEBP[primary.id];
  }
  return url;
}

export function prepLibEntry(ex) {
  if (!ex || ex._prepped) return ex;
  // المستوى من library/exercise-levels.js — بس للتمرين اللي لسه مالوش مستوى
  if (!ex.level && EXERCISE_LEVELS[ex.id]) ex.level = EXERCISE_LEVELS[ex.id];
  const cat = ex.category || '';
  let group = LIB_GROUP_ORDER.indexOf(cat) !== -1 ? cat : (LEGACY_GROUP[cat] || cat || 'strength');
  const primary = ex.primaryMuscles || [];
  let sub = ex.subcategory || '';
  if (!ex.subcategory) {
    if (group === 'strength' && primary.indexOf('abdominals') !== -1) { group = 'core'; sub = 'stability'; }
    else if (group === 'strength') sub = MUSCLE_TO_SUB[primary[0]] || '';
    else if (cat === 'crossfit' || cat === 'hyrox') sub = cat;
    else if (group === 'mobility') sub = 'stretching';
    else if (cat === 'agility') sub = 'change_of_direction';
    else if (cat === 'olympic weightlifting') sub = 'olympic';
    else if (cat === 'strongman') sub = 'carry';
  }
  ex._g = group;
  ex._s = sub;
  if (!ex.type) {
    const en = String((ex.name && (ex.name.en || ex.name)) || '').toLowerCase();
    ex._type = group === 'conditioning' && cat !== 'crossfit' ? 'distance_time'
      : (group === 'mobility' || /plank|hold|wall sit|hang/.test(en)) ? 'time'
      : (ex.equipment === 'body only' ? 'reps' : 'weight_reps');
  } else {
    ex._type = ex.type;
  }
  libMediaUrl(ex);
  const nm = (typeof ex.name === 'object') ? ex.name : { ar: '', en: ex.name || '' };
  ex._nameN = normAr((nm.ar || '') + ' ' + (nm.en || ''));
  const words = [nm.ar, nm.en, ex.equipment, (EQUIPMENT[ex.equipment] || {}).ar, (EQUIPMENT[ex.equipment] || {}).en]
    .concat(primary.map(function (m) { return (MUSCLES[m] || {}).ar + ' ' + m; }))
    .concat((ex.secondaryMuscles || []).map(function (m) { return (MUSCLES[m] || {}).ar + ' ' + m; }))
    .concat(SUBCATS[group] && SUBCATS[group][sub] ? SUBCATS[group][sub] : [])
    .concat(ex.tags || []);
  ex._search = normAr(words.join(' '));
  ex._prepped = true;
  return ex;
}

/* الفهرس الموسّع: من الشكل المختصر للشكل اللي باقي الكود بيفهمه */
export function expandIndexRow(r) {
  return {
    id: r.id, name: r.n, category: r.c, subcategory: r.s,
    primaryMuscles: r.pm || [], secondaryMuscles: r.sm || [], equipment: r.e,
    level: r.l, type: r.t, pattern: r.p, cautions: r.ca || [], tags: r.tg || [],
    src: r.src, m: r.m || '', f: r.f || 0
  };
}

/* تمارين برامج التأهيل — كل اسم مرة واحدة، والتفاصيل من البرنامج نفسه */
export function rehabLibEntries() {
  if (rehabLibCache) return rehabLibCache;
  const seen = {};
  const out = [];
  REHAB_TEMPLATES.forEach(function (tpl) {
    (tpl.phases || []).forEach(function (phase) {
      (phase.exercises || []).forEach(function (item) {
        const en = item.name && item.name.en;
        if (!en) return;
        const key = normaliseName(en);
        if (seen[key]) return;
        seen[key] = true;
        const reps = String(item.reps || '');
        out.push({
          id: 'rt_' + key.replace(/ /g, '_'),
          name: { ar: item.name.ar || en, en: en },
          category: 'rehab',
          subcategory: REHAB_PART_TO_SUB[tpl.bodyPart] || 'general',
          primaryMuscles: [], secondaryMuscles: [], equipment: 'other',
          type: /ثاني|sec|\bs\b|دقيق|min/i.test(reps) ? 'time' : 'reps',
          cautions: [], tags: [], src: 'rehab',
          _rehab: { goal: item.goal, benefit: item.injuryBenefit, muscles: item.primaryMuscles, sets: item.sets, reps: item.reps, template: tpl }
        });
      });
    });
  });
  rehabLibCache = out;
  return out;
}

export function baseLibrary() {
  return EXERCISE_LIBRARY.concat(getExtraLib() || [], rehabLibEntries());
}

export function ensureExerciseDetails() {
  if (extraDetails) return Promise.resolve(extraDetails);
  if (extraDetailsPromise) return extraDetailsPromise;
  extraDetailsPromise = import('../library/exercises-details.js?v=f13').then(function (mod) {
    extraDetails = mod.EXERCISE_DETAILS || {};
    return extraDetails;
  }).catch(function () {
    extraDetailsPromise = null;
    return {};
  });
  return extraDetailsPromise;
}

/* الخطوات والنصايح والأخطاء بلغة الواجهة — من أي طبقة جه التمرين */
function libDetailsOf(ex) {
  const pick = function (v) { return (v && typeof v === 'object') ? (v[readLang()] || v.ar || v.en || '') : (v || ''); };
  /* التفاصيل مسجّلة بالـid القديم في حالات كتير (٣٧ صف) — بنجرّب
     الـaliases قبل ما نرجع لتفاصيل التمرين نفسه. */
  let d = extraDetails && extraDetails[ex.id];
  if (!d && extraDetails && ex && ex._aliasIds) {
    for (let i = 0; i < ex._aliasIds.length && !d; i++) d = extraDetails[ex._aliasIds[i]];
  }
  if (d) {
    const ar = readLang() === 'ar';
    return { howTo: ar ? d[0] : d[1], cues: (ar ? d[2] : d[3]) || [], mistakes: (ar ? d[4] : d[5]) || [], benefit: '' };
  }
  if (ex._rehab) return { howTo: pick(ex._rehab.goal), cues: [], mistakes: [], benefit: pick(ex._rehab.benefit) };
  return { howTo: pick(ex.howTo), cues: [], mistakes: [], benefit: '' };
}

/* ---------- الوصفة حسب نوع التمرين ---------- */

var PRESCRIPTION_DEFAULTS = {
  weight_reps: { sets: 3, reps: '10', rest: '90s' },
  reps: { sets: 3, reps: '12', rest: '60s' },
  time: { sets: 3, duration: '30s', rest: '30s' },
  distance: { sets: 3, distance: '20m', rest: '90s' },
  distance_time: { sets: 1, duration: '20min', distance: '' }
};

var PRESCRIPTION_FIELDS = {
  weight_reps: ['sets', 'reps', 'load', 'rest', 'tempo', 'intensity'],
  reps: ['sets', 'reps', 'rest', 'tempo'],
  time: ['sets', 'duration', 'rest'],
  distance: ['sets', 'distance', 'load', 'rest'],
  distance_time: ['sets', 'distance', 'duration', 'zone', 'rest']
};

export function buildLibExercise(ex, values) {
  const det = libDetailsOf(ex);
  // نسخة باللغتين — عشان العميل اللي بيقلب اللغة يشوف كل حاجة بلغته
  const i18n = {};
  ['ar', 'en'].forEach(function (L) {
    i18n[L] = withLang(L, function () {
      const d = libDetailsOf(ex);
      return {
        name: exerciseLibName(ex),
        howTo: d.howTo,
        cues: d.cues.join('\n'),
        benefit: d.benefit,
        primaryMuscles: ex._rehab ? ((ex._rehab.muscles || {})[L] || '') : musclesListText(ex.primaryMuscles),
        secondaryMuscles: musclesListText(ex.secondaryMuscles)
      };
    });
  });
  const libPhoto = libraryImageFor('exercise_' + ex.id);
  const type = ex._type || ex.type || 'weight_reps';
  const v = Object.assign({}, PRESCRIPTION_DEFAULTS[type] || PRESCRIPTION_DEFAULTS.weight_reps, values || {});
  if (ex._rehab && !values) { v.sets = ex._rehab.sets || v.sets; if (ex._rehab.reps) { if (type === 'time') v.duration = String(ex._rehab.reps); else v.reps = String(ex._rehab.reps); } }
  const isTimeLike = type === 'time' || type === 'distance' || type === 'distance_time';
  return makeExercise({
    libId: ex.id,
    name: exerciseLibName(ex),
    sets: Number(v.sets) || 1,
    // الأنواع اللي مالهاش عدات بنكتب فيها المدة/المسافة — عشان أي شاشة قديمة تعرضها صح
    reps: isTimeLike ? String(v.duration || v.distance || '') : String(v.reps || ''),
    rest: v.rest || '', load: v.load || '', tempo: v.tempo || '',
    rpe: v.intensityKind === 'rir' ? '' : (v.intensity || ''),
    rir: v.intensityKind === 'rir' ? (v.intensity || '') : '',
    duration: v.duration || '', distance: v.distance || '', zone: v.zone || '',
    cues: (v.cues !== undefined ? v.cues : det.cues.join('\n')),
    exType: type,
    primaryMuscles: ex._rehab ? (readLang() === 'ar' ? (ex._rehab.muscles || {}).ar : (ex._rehab.muscles || {}).en) || '' : musclesListText(ex.primaryMuscles),
    secondaryMuscles: musclesListText(ex.secondaryMuscles),
    howTo: det.howTo,
    injuryBenefit: det.benefit,
    image: (!libPhoto && !libMediaUrl(ex) && ex.images && ex.images.length) ? ex.images[0] : '',
    imageUrl: libPhoto || libMediaUrl(ex) || '',
    i18n: i18n
  });
}

function deliverLibExercise(built) {
  closeExSheet();
  if (typeof closeAnatomyViewer === 'function') closeAnatomyViewer();
  if (getLibraryContext() === 'plan') {
    planAddLibItem(built);
    return;
  }
  if (getLibraryContext() === 'class') {
    addExerciseToCurrentClass(built);
    return;
  }
  showScreen(coachScreen);
  addToTarget(built);
}

export async function quickAddLibExercise(ex) {
  await ensureExerciseDetails();
  deliverLibExercise(buildLibExercise(ex));
}

/* ---------- الشيت: تفاصيل التمرين ---------- */

function exSheetEls() {
  return { wrap: document.getElementById('ex-sheet'), body: document.getElementById('ex-sheet-body') };
}

function closeExSheet() {
  const els = exSheetEls();
  if (els.wrap) els.wrap.classList.add('hidden');
  document.body.classList.remove('sheet-open');
}

function openExSheetShell() {
  const els = exSheetEls();
  els.body.innerHTML = '';
  els.wrap.classList.remove('hidden', 'exs-page');
  document.body.classList.add('sheet-open');
  els.wrap.querySelector('.ex-sheet').scrollTop = 0;
  return els.body;
}

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

export function clientCautionKeys() {
  if (getLibraryContext() !== 'coach' || !readCurrentClient() || !getCoachHealth()) return [];
  try { return activeHealthItems(getCoachHealth()).map(function (item) { return item.key; }); } catch (e) { return []; }
}

function libAlternatives(ex) {
  const muscles = ex.primaryMuscles || [];
  return (getLibraryData() || []).filter(function (other) {
    if (other === ex || other.id === ex.id || other._g !== ex._g) return false;
    if (ex._s && other._s !== ex._s) return false;
    if (!muscles.length) return true;
    return (other.primaryMuscles || []).some(function (m) { return muscles.indexOf(m) !== -1; });
  }).sort(function (a, b) { return (b._media ? 1 : 0) - (a._media ? 1 : 0); }).slice(0, 6);
}

export function libLevelText(level) {
  return level ? t('level_' + level) : '';
}

/* بيوميكانيك التمرين (library/biomech-exercise.js) — بيتحمّل أول مرة يتفتح فيها شيت تمرين */
let bioExPromise = null;

function loadBioEx() {
  if (!bioExPromise) {
    bioExPromise = Promise.all([
      import('../library/biomech-exercise.js?v=f5'),
      // نمط الحركة وحركة المفاصل ونوع الانقباض لكل تمرين (نصوص عربية)
      import('../library/exercise-biomech.js?v=b2').catch(function () { return null; })
    ]).then(function (mods) {
      return Object.assign({}, mods[0], { EXERCISE_BIOMECH: mods[1] && mods[1].EXERCISE_BIOMECH, BIOMECH_PATTERNS: mods[1] && mods[1].BIOMECH_PATTERNS });
    }).catch(function () { bioExPromise = null; return null; });
  }
  return bioExPromise;
}

/* بيانات exercise-biomech.js للتمرين: [نمط، مفاصل، مستوى، سلسلة، انقباض] + مركّب/عزل */
function exBiomechRow(ex, mod) {
  if (!mod || !mod.EXERCISE_BIOMECH || !mod.BIOMECH_PATTERNS || !ex) return null;
  const v = mod.EXERCISE_BIOMECH[ex.id];
  if (!v) return null;
  const k = String(v).split('|');
  const row = mod.BIOMECH_PATTERNS[k[0]];
  return row ? { row: row, kind: k[1] || '' } : null;
}

function renderExBiomech(body, ex, mod) {
  let b = null;
  try { b = mod && mod.exerciseBiomech ? mod.exerciseBiomech(ex) : null; } catch (e) { b = null; }
  // النصوص الجديدة عربية فقط، فتظهر في الواجهة العربية
  const nb = readLang() === 'ar' ? exBiomechRow(ex, mod) : null;
  if (!b && !nb) return;
  const P = function (pair) { return pair ? (readLang() === 'en' ? pair[1] : pair[0]) : ''; };
  const box = el('div', 'exs-bio');
  box.appendChild(el('h4', 'exs-h', t('exs_biomech')));
  const chips = el('div', 'exs-chips');
  const chipList = nb
    ? [nb.row[0], nb.kind === 'c' ? t('exs_bio_compound') : (nb.kind === 'i' ? t('exs_bio_isolation') : '')]
    : [P(b.patternName), b.chain && mod.CHAIN_NAMES ? P(mod.CHAIN_NAMES[b.chain]) : '', P(b.plane)];
  chipList.filter(Boolean).forEach(function (txt) { chips.appendChild(el('span', 'exs-chip', txt)); });
  box.appendChild(chips);
  function line(key, text) {
    if (!text || text === '—') return;
    const p = el('p', 'exs-line');
    p.appendChild(el('strong', '', t(key) + ': '));
    p.appendChild(document.createTextNode(text));
    box.appendChild(p);
  }
  if (nb) {
    line('exs_bio_action', nb.row[1]);
    line('exs_bio_plane', nb.row[2]);
    line('exs_bio_chain', nb.row[3]);
    line('exs_bio_contraction', nb.row[4]);
  } else {
    line('exs_bio_action', P(b.action));
  }
  if (!b) { body.appendChild(box); return; }
  line('exs_bio_resist', P(b.resist));
  line('exs_bio_hard', P(b.hard));
  (b.loads || []).forEach(function (l) { line(l.how === 'long' ? 'exs_bio_long' : 'exs_bio_short', P(l.t)); });
  const row = el('div', 'exs-bio-actions');
  if (b.topic) {
    const mv = el('button', 'exs-alt', t('exs_bio_open_move'));
    mv.type = 'button';
    mv.addEventListener('click', function () { closeExSheet(); openBiomechViewer(b.topic); });
    row.appendChild(mv);
  }
  if (b.muscle && b.muscleName) {
    const mu = el('button', 'exs-alt', fill('exs_bio_open_muscle', { m: P(b.muscleName) }));
    mu.type = 'button';
    mu.addEventListener('click', function () { closeExSheet(); openBiomechViewer('m-' + b.muscle); });
    row.appendChild(mu);
  }
  if (row.childNodes.length) box.appendChild(row);
  body.appendChild(box);
}

/* قيم الجرعة المبدئية: نفسها التي يملؤها نموذج الإضافة */
function prescriptionDefaults(ex) {
  const type = ex._type || 'weight_reps';
  const d = Object.assign({}, PRESCRIPTION_DEFAULTS[type] || PRESCRIPTION_DEFAULTS.weight_reps);
  if (ex._rehab) {
    d.sets = ex._rehab.sets || d.sets;
    if (type === 'time') d.duration = String(ex._rehab.reps || d.duration); else d.reps = String(ex._rehab.reps || d.reps || '');
  }
  return d;
}

const MUSCLE_PICS = { chest: 'chest', shoulders: 'shoulders', 'middle back': 'back', lats: 'back', biceps: 'biceps', triceps: 'triceps' };

/* شاشة 70: صورة لكل عضلة لها صورة، والباقي بالاسم. الأساسية بإطار. */
function renderExMuscles(body, ex) {
  const rehabText = ex._rehab ? ((ex._rehab.muscles || {})[readLang()] || '') : '';
  const primary = ex._rehab ? [] : (ex.primaryMuscles || []);
  const secondary = ex._rehab ? [] : (ex.secondaryMuscles || []);
  if (!rehabText && !primary.length) return;
  body.appendChild(el('h4', 'exs-h', t('exs_muscles')));
  const all = primary.concat(secondary);
  const withPic = all.filter(function (m, i) { return MUSCLE_PICS[m] && all.map(function (x) { return MUSCLE_PICS[x]; }).indexOf(MUSCLE_PICS[m]) === i; });
  if (withPic.length) {
    const row = el('div', 'exs-mtiles');
    withPic.forEach(function (m) {
      const cell = el('figure', primary.indexOf(m) !== -1 ? 'on' : '');
      const img = el('img');
      img.src = 'assets/c/lib-m-' + MUSCLE_PICS[m] + '.webp';
      img.alt = '';
      cell.append(img, el('figcaption', '', musclesListText([m])));
      row.appendChild(cell);
    });
    body.appendChild(row);
  }
  /* لو فيه عضلة من غير صورة نكتب القائمة كاملة عشان مفيش حاجة تضيع */
  if (rehabText || all.some(function (m) { return !MUSCLE_PICS[m]; })) {
    const p = el('p', 'exs-line');
    p.appendChild(el('strong', '', t('exs_primary') + ': '));
    p.appendChild(document.createTextNode(rehabText || musclesListText(primary)));
    if (secondary.length) p.appendChild(el('span', 'exs-muted', ' · ' + t('exs_secondary') + ': ' + musclesListText(secondary)));
    body.appendChild(p);
  }
}

/* view: للمتدرب وهو بيتمرن — شرح بس، من غير أزرار الإضافة للبرنامج */
export async function openExerciseSheet(ex, opts) {
  const view = !!(opts && opts.view);
  prepLibEntry(ex);
  const body = openExSheetShell();
  body.appendChild(el('p', 'hint-text', t('exs_loading')));
  const bioMod = (await Promise.all([ensureExerciseDetails(), loadBioEx()]))[1];
  const det = libDetailsOf(ex);
  body.innerHTML = '';
  body.setAttribute('data-id', ex.id);
  exSheetEls().wrap.classList.add('exs-page');

  body.appendChild(el('h3', 'exs-title', exerciseLibName(ex)));
  body.appendChild(el('p', 'exs-subtitle', [categoryName(ex._g), ex.equipment ? equipName(ex.equipment) : '', libLevelText(ex.level)].filter(Boolean).join(' · ')));

  const media = libraryImageFor('exercise_' + ex.id) || libMediaUrl(ex) || ((ex.images && ex.images.length) ? IMAGE_BASE + ex.images[0] : '');
  if (media) {
    const box = el('div', 'exs-media' + (/\.svg(\?|$)/.test(media) ? '' : ' exs-photo'));
    const img = el('img');
    img.src = media;
    img.alt = exerciseLibName(ex);
    box.appendChild(img);
    if (ex._frames === 2) box.appendChild(el('span', 'exs-media-hint', t('exs_animated')));
    body.appendChild(box);
  }

  /* الجرعة التي ستُملأ تلقائيًا عند الإضافة */
  const dose = prescriptionDefaults(ex);
  const tiles = el('div', 'sq-tiles exs-dose');
  [['sets', 'ex_sets'], ['reps', 'ex_reps'], ['duration', 'ex_duration'], ['distance', 'ex_distance'], ['rest', 'ex_rest']].forEach(function (f) {
    if (!dose[f[0]]) return;
    const cell = el('div');
    cell.append(el('b', '', String(dose[f[0]]).replace(/(\d)s$/, '$1 ' + t('exs_sec')).replace(/(\d)min$/, '$1 ' + t('exs_min')).replace(/(\d)m$/, '$1 ' + t('exs_meter'))), el('span', '', t(f[1])));
    tiles.appendChild(cell);
  });
  if (!view) body.appendChild(tiles);

  // الاحتياطات قبل الخطوات، زي أجهزة العلاج الطبيعي
  const cautions = ex.cautions || [];
  const clientKeys = clientCautionKeys();
  const hits = cautions.filter(function (k) { return clientKeys.indexOf(k) !== -1; });
  if (hits.length) {
    body.appendChild(el('div', 'exs-caution danger', fill('exs_caution_client', { list: hits.map(cautionName).join(readLang() === 'ar' ? '، ' : ', ') })));
  } else if (cautions.length) {
    body.appendChild(el('div', 'exs-caution', fill('exs_caution_general', { list: cautions.map(cautionName).join(readLang() === 'ar' ? '، ' : ', ') })));
  }

  renderExMuscles(body, ex);

  if (det.howTo && det.howTo.length) {
    body.appendChild(el('h4', 'exs-h', t('exs_howto')));
    /* النص الواحد يتقسم جملًا، جملة لكل خطوة */
    const steps = Array.isArray(det.howTo) ? det.howTo : String(det.howTo).split(/(?<=[.!؟])\s+/).filter(Boolean);
    const ol = el('ol', 'exs-steps');
    steps.forEach(function (line) { ol.appendChild(el('li', '', line)); });
    body.appendChild(ol);
  }
  if (det.mistakes && det.mistakes.length) {
    const p = el('p', 'exs-mistakes');
    p.appendChild(el('strong', '', t('exs_mistakes') + ': '));
    p.appendChild(document.createTextNode(Array.isArray(det.mistakes) ? det.mistakes.join(readLang() === 'ar' ? '، ' : ', ') : det.mistakes));
    body.appendChild(p);
  }

  /* باقي المعلومات والأدوات تحت */
  const chips = el('div', 'exs-chips');
  [ex._s && subName(ex._g, ex._s) ? subName(ex._g, ex._s) : '', t('type_' + ex._type)]
    .filter(Boolean).forEach(function (txt) { chips.appendChild(el('span', 'exs-chip', txt)); });
  const other = (typeof ex.name === 'object' && readLang() === 'ar') ? ex.name.en : '';
  if (other) chips.appendChild(el('span', 'exs-chip', other));
  body.appendChild(chips);
  if (typeof window.adamBio === 'function') {
    const bioBtn = el('button', 'link exs-bio-btn', t('biomech_btn'));
    bioBtn.type = 'button';
    bioBtn.addEventListener('click', function () { const id = ex.id; closeExSheet(); window.adamBio(id); });
    body.appendChild(bioBtn);
  }
  /* تصوير الأداء وتحليله من نفس صفحة التمرين (التحليل على الجهاز، والفيديو مابيترفعش) */
  if (!ex._rehab && /squat|سكوات/i.test([ex.name, ex.name_en, exerciseLibName(ex)].join(' '))) {
    const formBtn = el('button', 'link exs-bio-btn', readLang() === 'ar' ? 'صحّح حركتك بالكاميرا' : 'Check your form with the camera');
    formBtn.type = 'button';
    formBtn.addEventListener('click', function () {
      import('./form-check.js?v=1').then(function (m) { closeExSheet(); m.openFormCheck({ female: ((getClientRecord() || {}).gender === 'female' || (getClientRecord() || {}).gender === 'f'), onSend: m.formCheckSend }); });
    });
    body.appendChild(formBtn);
  }
  if (!ex._rehab) {
    const videoBtn = el('button', 'link exs-bio-btn exs-video-btn', t('exs_video_analysis'));
    videoBtn.type = 'button';
    videoBtn.addEventListener('click', function () {
      const open = function () { closeExSheet(); window.ADAM_ANALYSIS.open(); };
      if (window.ADAM_ANALYSIS) { open(); return; }
      videoBtn.disabled = true;
      import('../adam-analysis.js?v=27').then(open).catch(function () { videoBtn.disabled = false; });
    });
    body.appendChild(videoBtn);
  }
  /* رمز QR يُلصق على الجهاز: مسحه يفتح التمرين ويسجّل المجموعة */
  if (!view && readCurrentProviderEmail() && window.ADAM_SCAN && window.ADAM_SCAN.printLabels) {
    const qrBtn = el('button', 'link exs-bio-btn', readLang() === 'ar' ? 'رمز QR للجهاز' : 'QR code for the machine');
    qrBtn.type = 'button';
    qrBtn.addEventListener('click', function () { window.ADAM_SCAN.printLabels([{ kind: 'x', id: ex.id, name: exerciseLibName(ex) }]); });
    body.appendChild(qrBtn);
  }

  function section(titleKey, content) {
    if (!content || (Array.isArray(content) && !content.length)) return;
    body.appendChild(el('h4', 'exs-h', t(titleKey)));
    if (Array.isArray(content)) {
      const ul = el('ul', 'exs-list');
      content.forEach(function (line) { ul.appendChild(el('li', '', line)); });
      body.appendChild(ul);
    } else {
      body.appendChild(el('p', 'exs-text', content));
    }
  }
  section('exs_cues', det.cues);
  section('anatomy_injury_benefit', det.benefit);
  renderExBiomech(body, ex, bioMod);

  const alts = libAlternatives(ex);
  if (alts.length) {
    body.appendChild(el('h4', 'exs-h', t('exs_alternatives')));
    const row = el('div', 'exs-alts');
    alts.forEach(function (alt) {
      const b = el('button', 'exs-alt', exerciseLibName(alt));
      b.type = 'button';
      b.addEventListener('click', function () { openExerciseSheet(alt, opts); });
      row.appendChild(b);
    });
    body.appendChild(row);
  }

  if (ex.src === 'ek' || ex.src === 'wg' || (libMediaUrl(ex) && !ex._webp && !ex.src)) {
    const credit = el('button', 'link exs-credit', t('exs_media_credit'));
    credit.type = 'button';
    credit.addEventListener('click', openMediaCredits);
    body.appendChild(credit);
  }

  const actions = el('div', 'exs-actions');
  const addBtn = el('button', '', t('exs_add_c'));
  addBtn.type = 'button';
  addBtn.id = 'exs-add-btn';
  addBtn.addEventListener('click', function () {
    if (getLibraryContext() === 'class' || getLibraryContext() === 'plan') { deliverLibExercise(buildLibExercise(ex)); return; }
    openPrescription(ex);
  });
  actions.appendChild(addBtn);
  if (!view) body.appendChild(actions);
}

/* ---------- الشيت: الوصفة ---------- */

function openPrescription(ex) {
  const body = openExSheetShell();
  const type = ex._type || 'weight_reps';
  const defaults = Object.assign({}, PRESCRIPTION_DEFAULTS[type]);
  if (ex._rehab) { defaults.sets = ex._rehab.sets || defaults.sets; if (type === 'time') defaults.duration = String(ex._rehab.reps || defaults.duration); else defaults.reps = String(ex._rehab.reps || defaults.reps); }
  const det = libDetailsOf(ex);

  body.appendChild(el('h3', 'exs-title', exerciseLibName(ex)));
  body.appendChild(el('p', 'exs-subtitle', t('exs_prescribe') + ' · ' + t('type_' + type)));

  const inputs = {};
  const grid = el('div', 'exs-form');
  const labels = { sets: 'ex_sets', reps: 'ex_reps', load: 'ex_load', rest: 'ex_rest', tempo: 'ex_tempo', duration: 'ex_duration', distance: 'ex_distance', zone: 'ex_zone' };
  (PRESCRIPTION_FIELDS[type] || PRESCRIPTION_FIELDS.weight_reps).forEach(function (key) {
    const wrap = el('label', 'exs-field');
    if (key === 'intensity') {
      wrap.appendChild(el('span', '', t('ex_intensity')));
      const row = el('div', 'exs-intensity');
      const kind = el('select');
      kind.id = 'exs-f-intensity-kind';
      [['rpe', 'RPE'], ['rir', 'RIR']].forEach(function (o) { const op = el('option', '', o[1]); op.value = o[0]; kind.appendChild(op); });
      const val = el('input');
      val.id = 'exs-f-intensity';
      val.inputMode = 'decimal';
      row.appendChild(kind);
      row.appendChild(val);
      wrap.appendChild(row);
      inputs.intensityKind = kind;
      inputs.intensity = val;
    } else {
      wrap.appendChild(el('span', '', t(labels[key])));
      const input = el('input');
      input.id = 'exs-f-' + key;
      input.value = defaults[key] !== undefined ? defaults[key] : '';
      if (key === 'sets') { input.type = 'number'; input.min = '1'; }
      wrap.appendChild(input);
      inputs[key] = input;
    }
    grid.appendChild(wrap);
  });
  body.appendChild(grid);

  const cuesWrap = el('label', 'exs-field wide');
  cuesWrap.appendChild(el('span', '', t('exs_cues_for_client')));
  const cues = el('textarea');
  cues.id = 'exs-f-cues';
  cues.rows = 3;
  cues.value = det.cues.join('\n');
  cuesWrap.appendChild(cues);
  body.appendChild(cuesWrap);

  const where = (readCoachMode() === 'rehab')
    ? ((getTargetPhase() && getTargetPhase().selectedOptions[0]) ? getTargetPhase().selectedOptions[0].textContent : '')
    : ((getTargetSection() && getTargetSection().selectedOptions[0]) ? getTargetSection().selectedOptions[0].textContent : '');
  if (where) body.appendChild(el('p', 'hint-text', fill('exs_add_to', { target: where })));

  const actions = el('div', 'exs-actions');
  const back = el('button', 'secondary', t('back_generic'));
  back.type = 'button';
  back.addEventListener('click', function () { openExerciseSheet(ex); });
  const ok = el('button', '', t('exs_add'));
  ok.type = 'button';
  ok.id = 'exs-confirm-btn';
  ok.addEventListener('click', function () {
    const values = {};
    Object.keys(inputs).forEach(function (k) { values[k] = inputs[k].value; });
    values.cues = cues.value.trim();
    deliverLibExercise(buildLibExercise(ex, values));
  });
  actions.appendChild(back);
  actions.appendChild(ok);
  body.appendChild(actions);
}

/* ---------- حقوق الصور ---------- */

async function openMediaCredits() {
  const body = openExSheetShell();
  body.appendChild(el('p', 'hint-text', t('exs_loading')));
  let mod;
  try { mod = await import('../library/credits.js?v=f5'); } catch (e) { body.innerHTML = ''; body.appendChild(el('p', 'message', t('problem'))); return; }
  body.innerHTML = '';
  body.appendChild(el('h3', 'exs-title', t('credits_title')));
  body.appendChild(el('p', 'exs-text', t('credits_intro')));
  Object.keys(mod.MEDIA_SOURCES).forEach(function (key) {
    const s = mod.MEDIA_SOURCES[key];
    const items = mod.MEDIA_CREDITS.filter(function (c) { return c.src === key; });
    const card = el('div', 'credit-card');
    card.appendChild(el('h4', 'exs-h', s.name + ' — ' + fill('credits_count', { n: items.length })));
    const who = el('p', 'exs-line');
    who.appendChild(el('strong', '', t('credits_by') + ': '));
    who.appendChild(document.createTextNode(s.by));
    card.appendChild(who);
    const lic = el('p', 'exs-line');
    lic.appendChild(el('strong', '', t('credits_license') + ': '));
    const a = el('a', '', s.license);
    a.href = s.licenseUrl; a.target = '_blank'; a.rel = 'noopener';
    lic.appendChild(a);
    lic.appendChild(document.createTextNode(' · '));
    const src = el('a', '', t('credits_source'));
    src.href = s.url; src.target = '_blank'; src.rel = 'noopener';
    lic.appendChild(src);
    card.appendChild(lic);
    const ch = el('p', 'exs-line');
    ch.appendChild(el('strong', '', t('credits_changes') + ': '));
    ch.appendChild(document.createTextNode(s.changes[readLang()] || s.changes.ar));
    card.appendChild(ch);
    const det = el('details', 'credit-list');
    det.appendChild(el('summary', '', t('credits_show_list')));
    const ul = el('ul', 'exs-list');
    items.forEach(function (c) {
      const li = el('li');
      const link = el('a', '', c.title);
      link.href = c.url; link.target = '_blank'; link.rel = 'noopener';
      li.appendChild(link);
      ul.appendChild(li);
    });
    det.appendChild(ul);
    card.appendChild(det);
    body.appendChild(card);
  });
}

/* ---------- التشريح ثلاثي الأبعاد: فتح التمرين من العضلة ---------- */
/* مكتبة البيوميكانيك: صفحة منفصلة (biomech/) جوه شاشة كاملة زي التشريح.
   تمارينها بتفتح شيت التمرين هنا عن طريق رسالة adam-open-ex (نفس رسالة التشريح). */
function openBiomechViewer(target) {
  const ov = document.getElementById('bio-overlay');
  const fr = document.getElementById('bio-frame');
  if (!ov || !fr) return;
  /* target = صفحة معينة جوه المكتبة (زي m-hamstrings أو squat) */
  const clean = (typeof target === 'string' && /^[a-z0-9_-]{1,40}$/.test(target)) ? target : '';
  if (clean) fr.setAttribute('src', 'biomech/?v=2#' + clean);
  else if (!fr.getAttribute('src')) fr.setAttribute('src', 'biomech/?v=2');
  ov.classList.remove('hidden');
  ov.style.display = 'flex';
  ensureExtraLibrary();
}

function closeBiomechViewer() {
  const ov = document.getElementById('bio-overlay');
  if (ov) { ov.classList.add('hidden'); ov.style.display = ''; }
}

export function closeAnatomyViewer() {
  const ov = document.getElementById('anat-overlay');
  if (ov) { ov.classList.add('hidden'); ov.style.display = ''; }
}

export function openAnatomyViewer() {
  const ov = document.getElementById('anat-overlay');
  const fr = document.getElementById('anat-frame');
  if (!ov || !fr) return;
  if (!fr.getAttribute('src')) fr.setAttribute('src', 'anatomy/?v=3');
  ov.classList.remove('hidden');
  ov.style.display = 'flex';
  ensureExtraLibrary();
}

export function runExerciseSheets3() {
document.getElementById('ex-sheet').addEventListener('click', function (event) {
  if (event.target.id === 'ex-sheet') closeExSheet();
});
document.getElementById('lib-credits-btn').addEventListener('click', openMediaCredits);
document.getElementById('lib-level').addEventListener('change', function () { resetLibPage(); renderLibrary(); });
}

/* أرقام البرنامج → خانات الوصفة: "30s" مدة، "400m" مسافة، "20min" مدة… */
export function templateValues(source, type) {
  const reps = String(source.reps || '');
  const v = { sets: source.sets, rest: source.rest || '', load: source.load || '', tempo: source.tempo || '', intensity: source.rpe || '' };
  const isDistance = /\d\s*(m|km|م|كم)\b/i.test(reps) && !/min/i.test(reps);
  if (type === 'time') v.duration = reps;
  else if (type === 'distance') v.distance = reps;
  else if (type === 'distance_time') { if (isDistance) v.distance = reps; else v.duration = reps; }
  else v.reps = reps;
  return v;
}

export function trKey(text) {
  return String(text).trim().replace(/\s+/g, ' ');
}

export function tr(text) {
  if (!text || typeof text !== 'string') return text;
  if (!getTrDict()) buildTrDict();
  const key = trKey(text);
  if (readLang() === 'en') return getTrDict().ar[key] || text;
  return getTrDict().en[key] || text;
}

/* ===== عرض محتوى المدرب بلغة العميل =====
   أي نص في شاشات العميل مطابق لنص من المكتبات (تمارين، أكل، برامج، تأهيل)
   بيتبدّل لنسخة لغة العميل الحالية، حتى لو المدرب حفظه بلغة تانية */
const TR_SKIP = { INPUT: 1, TEXTAREA: 1, SCRIPT: 1, STYLE: 1, SELECT: 1, OPTION: 1 };

let trBusy = false;

function trSmart(text) {
  const raw = String(text);
  const core = raw.trim();
  if (core.length < 2 || core.length > 160) return raw;
  let out = tr(core);
  if (out === core) {
    const parts = core.split(/(\s[—–\-·•|]\s|،\s|,\s)/);
    if (parts.length > 1) out = parts.map(function (x, i) { return i % 2 ? x : tr(x.trim()) || x; }).join('');
  }
  if (out === core) return raw;
  return raw.replace(core, out);
}

function trDomPass(root) {
  if (!root || trBusy) return;
  trBusy = true;
  try {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        const p = n.parentNode;
        if (!p || TR_SKIP[p.nodeName] || (p.closest && p.closest('[data-notr]'))) return NodeFilter.FILTER_REJECT;
        return /[A-Za-z\u0600-\u06FF]/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (n) {
      const v = trSmart(n.nodeValue);
      if (v !== n.nodeValue) n.nodeValue = v;
    });
  } catch (e) { /* مش مشكلة */ }
  trBusy = false;
}

export function runExerciseSheets4() {
(function initTrObserver() {
  let timer = 0;
  const roots = ['client-screen', 'adam-plus', 'adam-v2'];
  const run = function () {
    timer = 0;
    roots.forEach(function (id) { const el = document.getElementById(id); if (el) trDomPass(el); });
  };
  const queue = function () { if (!timer) timer = setTimeout(run, 60); };
  const mo = new MutationObserver(function () { if (!trBusy) queue(); });
  const start = function () {
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    queue();
  };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
}

export function modalityValueText(value) {
  if (readLang() !== 'en' || !value) return value;
  return MODALITY_VALUES_EN[value] || MODALITY_VALUES_EN[trKey(value)] || value;
}

/* نص من تفاصيل التمرين (الشرح، النصايح، الفايدة…) بلغة الواجهة */
export function exerciseText(exercise, key, value) {
  if (!value) return value;
  const map = { anatomy_howto: 'howTo', exs_cues: 'cues', anatomy_injury_benefit: 'benefit', anatomy_primary: 'primaryMuscles', anatomy_secondary: 'secondaryMuscles' };
  const field = map[key];
  const i18n = exercise && exercise.i18n;
  if (field && i18n && i18n[readLang()] && i18n[readLang()][field] !== undefined) {
    // لو المدرب عدّل النص بإيده، بنعرض كلامه هو
    const other = readLang() === 'ar' ? 'en' : 'ar';
    if (value === (i18n[other] || {})[field] || value === i18n[readLang()][field]) return i18n[readLang()][field];
  }
  return tr(value);
}

/* ============================================================
   مستشار البرامج — في كل أجزاء البرنامج
   ------------------------------------------------------------
   صندوق واحد بيتنقل لأول التبويب المفتوح في صفحة العميل:
     تمرين → برنامج أسبوع · تأهيل → مراحل · تغذية → احتياج وأكل ومكملات
     استشارة/إصابات → ملخص الحالة ونقط الخطر (للطبيب)
   للمدرب، ولأي متخصص المدرب فتحله الميزة من لوحة التحكم (aiAdvisor).
   • بنبعت بيانات العميل من غير اسم ولا إيميل ولا تليفون ولا صورة ولا
     تاريخ ميلاد (السن بس).
   • تمارين المكتبة اللي احتياطاتها تتعارض مع حالته مابتتبعتش.
   • الأولوية للمكتبة؛ واللي من برّه بيتعلّم ويتضاف لمكتبتك بدوسة.
   • الرد بيتحط في المحرر كمسودة لما المتخصص يدوس — مفيش حفظ للعميل
     غير بزرار الحفظ العادي. وفيه زرار يرجّع اللي كان.
   ============================================================ */

export const ADV_MODE_DOMAIN = { training: 'training', rehab: 'rehab', nutrition: 'nutrition', consult: 'case', injuries: 'case' };

export const ADV_QUICK = {
  training: ['adv_q_week', 'adv_q_review', 'adv_q_easier'],
  rehab: ['adv_q_rehab_new', 'adv_q_rehab_review', 'adv_q_rehab_next'],
  nutrition: ['adv_q_nut_new', 'adv_q_nut_review', 'adv_q_nut_supp'],
  case: ['adv_q_case_sum', 'adv_q_case_flags', 'adv_q_case_conflict']
};

export const ADV_PANEL = { training: 'training-panel', rehab: 'rehab-panel', nutrition: 'nutrition-panel', consult: 'consult-panel', injuries: 'injuries-panel' };

export let advisorAllowed = null;          /* null = لسه ماسألناش السيرفر */

let advisorAccessPromise = null;

export function advEl(id) { return document.getElementById(id); }

export async function advisorCall(action, extra) {
  if (!getWelcomeSettings()) await fetchWelcomeSettings();
  if (!getWelcomeSettings() || !getWelcomeSettings().url) throw new Error('Apps Script');
  const user = auth.currentUser;
  if (!user) throw new Error('auth');
  const idToken = await user.getIdToken();
  const res = await fetch(getWelcomeSettings().url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(Object.assign({ action: action, idToken: idToken }, extra || {}))
  });
  return res.json();
}

export function advisorCheckAccess() {
  if (advisorAccessPromise) return advisorAccessPromise;
  advisorAccessPromise = advisorCall('adv_access').then(function (data) {
    /* سكريبت قديم (قبل المستشار) مابيعرفش الطلب — بنعتبره مقفول */
    advisorAllowed = !!(data && data.advApi && data.allowed);
    return advisorAllowed;
  }).catch(function () {
    advisorAccessPromise = null;   /* النت فصل — نسأل تاني المرة الجاية */
    advisorAllowed = false;
    return false;
  });
  return advisorAccessPromise;
}

/* ---------- اللي بيتبعت ---------- */

export function advisorConditionKeys() {
  const h = getCoachHealth() || blankHealth();
  const keys = (h.conditions || []).slice();
  if ((h.pregnancy && h.pregnancy.active) || h.postpartum) keys.push('pregnancy');
  return keys;
}

function advisorProfile() {
  const b = getCoachBasicsData() || {};
  const h = getCoachHealth() || blankHealth();
  const num = function (v) { const n = Number(v); return isFinite(n) && n > 0 ? n : undefined; };
  const profile = {
    gender: b.gender || undefined,
    age: num(b.age),
    weightKg: num(b.weight),
    heightCm: num(b.height),
    activity: b.activity || undefined,
    sports: [].concat(Array.isArray(b.sports) ? b.sports : [], b.sport || [], getCurrentClientSport() || [])
      .filter(function (x, i, all) { return x && all.indexOf(x) === i; }),
    goals: Array.isArray(b.goals) && b.goals.length ? b.goals : (b.goal ? [b.goal] : []),
    focus: Array.isArray(b.focus) ? b.focus : [],
    workNature: b.workNature || undefined,
    trainingDaysPerWeek: b.trainingDaysPref || undefined,
    trainingPlace: b.trainingPlace || undefined,
    equipment: b.equipment ? String(b.equipment).slice(0, 160) : undefined,
    experienceLevel: b.fitnessLevel || undefined,
    sportSchedule: Array.isArray(b.sportSchedule) ? b.sportSchedule.map(function (r) { return { day: r.day, sport: r.sport, time: r.time }; }) : [],
    mealsPerDay: b.mealsPerDay || undefined,
    firstMealTime: b.firstMealTime || undefined,
    lastMealTime: b.lastMealTime || undefined,
    foodLikes: cleanFoodPrefs(b.foodLikes).map(foodPrefName).filter(Boolean),
    foodDislikes: cleanFoodPrefs(b.foodDislikes).map(foodPrefName).filter(Boolean),
    sleepHours: b.sleepHours || undefined,
    sleepQuality: b.sleepQuality || undefined,
    pain: b.painFlag ? (String(b.painNote || '').slice(0, 300) || 'yes') : undefined,
    conditions: (h.conditions || []).map(function (key) {
      const c = HEALTH_CONDITIONS[key] || {};
      return { key: key, name: c.en || key, needsClearance: !!c.clearance, care: (c.care && c.care.en) || [], stop: (c.stop && c.stop.en) || [] };
    }),
    pregnancyWeek: h.pregnancy && h.pregnancy.active ? (h.pregnancy.week || 'yes') : undefined,
    postpartum: h.postpartum || undefined,
    clearance: h.clearance ? h.clearance.status : 'none',
    doctorNote: (h.clearance && h.clearance.note) ? String(h.clearance.note).slice(0, 300) : undefined
  };
  Object.keys(profile).forEach(function (k) { if (profile[k] === undefined) delete profile[k]; });
  return profile;
}

export function advisorEntryAllowed(ex, bad, domain) {
  if (!ex || !ex.id) return false;
  if (ex._rehab && domain !== 'rehab') return false;
  if (domain === 'rehab' && !ex._rehab && Number(ex.level) > 2) return false;
  const cautions = Array.isArray(ex.cautions) ? ex.cautions : [];
  return !cautions.some(function (c) { return bad.indexOf(c) !== -1; });
}

function advEnName(x) {
  if (!x) return '';
  if (x.name && typeof x.name === 'object') return x.name.en || x.name.ar || '';
  return x.en || x.name || x.ar || '';
}

function advisorExerciseCatalog(domain) {
  const bad = advisorConditionKeys();
  const seen = {};
  const lines = [];
  (getLibraryData() || EXERCISE_LIBRARY).forEach(function (ex) {
    if (!advisorEntryAllowed(ex, bad, domain) || seen[ex.id]) return;
    seen[ex.id] = true;
    lines.push([ex.id, advEnName(ex), ex._rehab ? 'rehab' : (ex.category || ''), (ex.primaryMuscles || []).join(','), ex.equipment || '', ex.level || '', ex.type || ex._type || ''].join(' | '));
  });
  /* تمارين التأهيل الأول عشان تبان للنموذج قبل الباقي */
  if (domain === 'rehab') lines.sort(function (a, b) { return (b.indexOf('rt_') === 0) - (a.indexOf('rt_') === 0); });
  return lines;
}

function advisorFoodCatalog() {
  return allFoods().map(function (f) {
    return [f.id, f.en || f.ar || f.name || '', f.cat || '', [f.c, f.p, f.cb, f.f].map(function (n) { return Number(n) || 0; }).join('/')].join(' | ');
  });
}

function advisorSupplementCatalog() {
  return SUPPLEMENT_LIBRARY.map(function (sp) {
    return [sp.id, sp.en || sp.ar, sp.grade || '', (sp.dose && sp.dose.en) || '', (sp.care && sp.care.en) || ''].join(' | ');
  });
}

function advisorTrainingSummary() {
  return readCoachWeek().map(function (day, index) {
    const items = [];
    SECTION_KEYS.forEach(function (key) {
      (day.sections[key] || []).forEach(function (ex) {
        items.push({ section: key, id: ex.libId || '', name: withLang('en', function () { return exerciseDisplayName(ex); }), sets: ex.sets, reps: ex.reps });
      });
    });
    return { day: index, rest: !!day.rest, title: day.title || '', items: items };
  }).filter(function (d) { return d.rest || d.items.length; });
}

function advisorRehabSummary() {
  if (!readCoachRehab()) return null;
  return {
    bodyPart: readCoachRehab().bodyPart || '', injury: tr(readCoachRehab().injury || ''), about: String(tr(readCoachRehab().about || '')).slice(0, 500),
    currentPhase: readCoachRehab().currentPhase || 0,
    phases: (readCoachRehab().phases || []).map(function (ph) {
      return { name: tr(ph.name), goal: tr(ph.goal), criteria: tr(ph.criteria), items: (ph.exercises || []).map(function (ex) {
        return { id: ex.libId || '', name: withLang('en', function () { return exerciseDisplayName(ex); }), sets: ex.sets, reps: ex.reps };
      }) };
    })
  };
}

function advisorNutritionSummary() {
  if (!readCoachNutrition()) return null;
  return {
    targets: readCoachNutrition().targets,
    days: readCoachNutrition().week.map(function (day, index) {
      const meals = {};
      MEAL_KEYS.forEach(function (key) {
        const list = (day.meals[key] || []).map(function (it) { return { id: it.foodId || '', name: withLang('en', function () { return foodDisplayName(it); }), grams: it.grams }; });
        if (list.length) meals[key] = list;
      });
      return { day: index, meals: meals };
    }).filter(function (d) { return Object.keys(d.meals).length; }),
    supplements: (readCoachNutrition().supplements || []).map(function (sp) { return { id: sp.supId || '', name: sp.name, dose: sp.dose, when: sp.when }; })
  };
}

export async function advisorPayload(domain) {
  if (domain === 'training' || domain === 'rehab') await ensureExtraLibrary();
  if (domain === 'rehab') readRehabFields();
  if (domain === 'nutrition') readTargets();
  const injuries = await advisorLoadInjuries();
  const out = { domain: domain, lang: readLang(), days: TEXT.en.days, profile: advisorProfile() };
  if (domain === 'training') {
    out.current = advisorTrainingSummary();
    out.catalog = advisorExerciseCatalog('training');
    if (injuries.length) out.extra = { injuries: injuries };
  } else if (domain === 'rehab') {
    out.current = advisorRehabSummary();
    out.catalog = advisorExerciseCatalog('rehab');
    out.extra = { injuries: injuries };
  } else if (domain === 'nutrition') {
    out.current = advisorNutritionSummary();
    out.catalog = advisorFoodCatalog();
    out.supplements = advisorSupplementCatalog();
  } else {
    out.current = [];
    out.extra = { injuries: injuries, training: advisorTrainingSummary(), rehab: advisorRehabSummary(), nutrition: advisorNutritionSummary() };
  }
  return out;
}
