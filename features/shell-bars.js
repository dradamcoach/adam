/*
 * البراند والشرايط السفلية وملخّص اليوم.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من bindShellBars() (الدوال get*() بترجّع القيمة الحالية من app.js).
 */
import { doc, deleteField } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getDoc } from './db-read.js?v=1';
import { COACH_EMAIL } from '../firebase-config.js';
import { APPBAR_ITEMS } from './lists.js?v=5';
import { UI_ICONS, ONB_ART, FEMALE_ART, SOURCE_ICONS } from './art.js?v=4';
import { SCR_ART } from './scr-art.js?v=2';
import { closeAdamPlusPanel } from './nav.js?v=1';
import { SECTION_KEYS } from './shapes.js?v=3';
import { daySessions } from './auth-account.js?v=12';
import { exerciseDisplayName } from './media-preview.js?v=5';

let renderClientTiles, runModeLoader, getDocsCached, setDoc, db, t, fill, todayIndex, fillSportSelect, clientsScreen, libraryScreen, clientScreen, adminPanelScreen, progressScreen, ctabNutrition, classesScreen, providerSpecialties, showScreen, rehabHasContent, loadClients, renderAdminTabs, loadLibrary, setClientMode, renderSquadHome, renderFirst4, renderPushCompatHome, daySetCount, dayMinutes, renderWeekStreak, openBuildWorkout, logDay, saveFoodLog, eatenTotals, waterGoal, renderWaterCard, resetClassForm, loadClasses, isFullAdminAccount, openChatInbox, notify, renderTipCard, advisorCall, heatCheck, renderEngCard, renderSocBar, renderChalRow, physioHomeCard, showClientPhysio, readLang, getProgressReturnScreen, readCurrentProviderEmail, getCurrentProviderData, getClientNutrition, getClientWeek, getClientRehab, readClientEmail, getClientRecord, readClientName, getSetsDoneToday, getClientMode, getCtabTraining, getCtabRehab, getHomeHello, getHomeCards, getClientAppbar, getClSport;

export function bindShellBars(deps) {
  ({ renderClientTiles, runModeLoader, getDocsCached, setDoc, db, t, fill, todayIndex, fillSportSelect, clientsScreen, libraryScreen, clientScreen, adminPanelScreen, progressScreen, ctabNutrition, classesScreen, providerSpecialties, showScreen, rehabHasContent, loadClients, renderAdminTabs, loadLibrary, setClientMode, renderSquadHome, renderFirst4, renderPushCompatHome, daySetCount, dayMinutes, renderWeekStreak, openBuildWorkout, logDay, saveFoodLog, eatenTotals, waterGoal, renderWaterCard, resetClassForm, loadClasses, isFullAdminAccount, openChatInbox, notify, renderTipCard, advisorCall, heatCheck, renderEngCard, renderSocBar, renderChalRow, physioHomeCard, showClientPhysio, readLang, getProgressReturnScreen, readCurrentProviderEmail, getCurrentProviderData, getClientNutrition, getClientWeek, getClientRehab, readClientEmail, getClientRecord, readClientName, getSetsDoneToday, getClientMode, getCtabTraining, getCtabRehab, getHomeHello, getHomeCards, getClientAppbar, getClSport } = deps);
}

let ADMIN_APPBAR_ITEMS;
export function runShellBars1() {
/* ---------- البراند (adam-brand.js) ---------- */
window.__adamFb = {
  getBrand: async function (email) {
    const d = await getDoc(doc(db, 'providers', String(email).toLowerCase()));
    if (!d.exists()) return null;
    const v = d.data();
    return { brand: v.brand || null, admin: v.brandAdmin || null };
  },
  setBrand: async function (email, brand, admin) {
    const payload = { email: String(email).toLowerCase() };
    payload.brand = brand ? brand : deleteField();
    if (admin) payload.brandAdmin = admin;
    await setDoc(doc(db, 'providers', String(email).toLowerCase()), payload, { merge: true });
  },
  listCoaches: async function () {
    const snap = await getDocsCached('providers');
    const out = [];
    snap.docs.forEach(function (d) {
      const v = d.data() || {};
      const specs = (typeof providerSpecialties === 'function') ? providerSpecialties(v) : [];
      if (!specs.length) return;
      out.push({ email: d.id, name: v.name || '', brandName: (v.brand && (v.brand.name_ar || v.brand.name_en)) || '' });
    });
    return out;
  },
  /* موظف التصميم الذكي: بيشتغل من Apps Script (action: brand_ai). لو لسه مش متضاف بيرجع خطأ والواجهة بتتعامل معاه */
  aiBrand: function (payload) { return advisorCall('brand_ai', payload); },
  askTeam: async function (text, name) {
    const made = await notify(COACH_EMAIL, 'brand_help', { target: 'brand_help', params: function () { return { name: name || readCurrentProviderEmail() || '', text: String(text).slice(0, 110) }; } });
    if (!made) throw new Error('send');
  }
};
window.addEventListener('resize', function () {
  clearTimeout(onbResizeTimer);
  onbResizeTimer = setTimeout(function () {
    Array.prototype.forEach.call(document.querySelectorAll('.onb-grid'), function (el) {
      applyOnbGrid(el, el.children.length);
    });
  }, 150);
});
ADMIN_APPBAR_ITEMS = PROVIDER_APPBAR_ITEMS.concat([
  { key: 'admin', icon: 'gear', labelKey: 'admin_panel_title', screenId: 'admin-panel-screen',
    go: function () { showScreen(adminPanelScreen); renderAdminTabs(); } }
]);
}

let brandModP = null;

export function brandCall(fn) {
  const args = Array.prototype.slice.call(arguments, 1);
  if (!brandModP) brandModP = import('../adam-brand.js?v=4');
  return brandModP.then(function (m) { return m[fn].apply(null, args); }).catch(function () { /* البراند اختياري */ });
}

/* صور الأيقونات الجديدة (icons/*.webp) للمربعات والكروت بس. الأيقونات الصغيرة
   جوه الزراير والشريط السفلي بتفضل مرسومة عشان بتاخد لون الحالة */
const UI_ICON_PHOTO = {home:'home-nav',training:'training-nav',nutrition:'nutrition-nav',rehab:'rehab-nav',store:'store-nav',profile:'profile-nav',consult:'consult-nav',activity:'activity-nav',classes:'clients',chat:'chat',injury:'injury',team:'team',medlib:'medical-library',card:'payment-card',calc:'calculator',progress:'progress',water:'water',clients:'clients',shield:'shield-safety',gear:'settings-gear',mail:'mail',chart:'chart',price:'price-tag',box:'package-orders',star:'star',lock:'lock',instagram:'instagram',facebook:'facebook',tiktok:'tiktok',whatsapp:'whatsapp',youtube:'youtube',google:'google',search:'search',friend:'clients',sparkle:'sparkle-advisor',sleep_solid:'sleep-solid-night',sleep_broken:'sleep-broken',sleep_short:'sleep-short',sleep_shifts:'sleep-shifts',drop:'water',glucose:'glucose',pulse:'pulse',heart:'heart',lungs:'lungs',ovary:'ovary',thyroid:'thyroid',kidney:'kidney',liver:'liver',spine:'spine',joint:'joint',bone:'bone',stomach:'stomach',toe:'toe',bolt:'energy-bolt',pregnant:'pregnant',baby:'baby',seedling:'seedling-growth',star:'star',moon:'sleep-solid-night',warning:'warning',pill:'pill-supplements',check:'check',trash:'delete',save:'save',gift:'gift',graduate:'graduate-education',refresh:'sleep-shifts',down:'arrow-down',sunrise:'sunrise',plate:'plate',cup:'cup',flame:'flame',run:'run',yoga:'yoga',meat:'meat-protein',bowl:'bowl',milk:'milk',apple:'nutrition-nav',salad:'salad',nut:'nut',target:'target',trophy:'trophy',phone:'phone',close:'remove-image',ban:'ban-not-allowed',doctor_kit:'doctor-kit',brain:'brain'};

function piImg(name, cls) {
  const img = document.createElement('img');
  img.className = (cls || 'ui-icon') + ' pi-img';
  img.src = (window.__PI_BASE || '') + 'icons-t/' + name + '.webp';
  img.alt = ''; img.decoding = 'async';
  img.setAttribute('aria-hidden', 'true');
  return img;
}

export function piTag(name, cls) {
  return '<img class="' + (cls || 'ui-icon') + ' pi-img" src="' + (window.__PI_BASE || '') + 'icons-t/' + name + '.webp" alt="" aria-hidden="true" decoding="async">';
}

/* ============================================================
   صور آدم في الـonboarding — كل مربع صورة آدم مش أيقونة رمزية
   الملفات في adam-onb/ ومحدش بيلمس icons-t/ (المكتبة الطبية بتستخدمها)
   ============================================================ */

/* صورة آدم الصغيرة جنب حقل مش اختيارات (مواعيد الأكل، الأطعمة) */
export function mountFieldArt() {
  document.querySelectorAll('[data-onb-field]').forEach(function (slot) {
    if (slot.dataset.onbDone === '1') return;
    var key = slot.getAttribute('data-onb-field');
    var name = ONB_ART.field && ONB_ART.field[key];
    if (!name) return;
    slot.dataset.onbDone = '1';
    var img = new Image();
    img.className = 'field-art';
    img.setAttribute('data-art', name);
    img.alt = '';
    img.setAttribute('aria-hidden', 'true');
    img.loading = 'lazy';
    img.decoding = 'async';
    img.onload = function () { slot.classList.add('has-art'); };
    img.onerror = function () { slot.remove(); };
    img.src = onbArtUrl(name);
    slot.appendChild(img);
  });
}

/*
 * صور آدم بتمشي على نوع العميل: لو بنت بنعرض نسخة "-f". كل صورة عليها data-art،
 * فالحدث adam-art-gender بيبدّل اللي ظاهر، والمراقب بيبدّل أي صورة بتتضاف بعد كده.
 */
var artFemale = false;

export function onbArtUrl(name) {
  /* صور التصميم المعتمد (assets/c) لها الأولوية */
  if (artFemale && SCR_ART.has(name + '-f')) return (window.__PI_BASE || '') + 'assets/c/' + name + '-f.webp';
  if (SCR_ART.has(name)) return (window.__PI_BASE || '') + 'assets/c/' + name + '.webp';
  var file = artFemale && FEMALE_ART.has(name) ? name + '-f' : name;
  return (window.__PI_BASE || '') + 'adam-onb/' + file + '.webp';
}

export function onbTag(name) {
  return '<img class="onb-art" data-art="' + name + '" src="' + onbArtUrl(name) + '" alt="" aria-hidden="true" loading="lazy" decoding="async">';
}

function paintArt(img) {
  var url = onbArtUrl(img.getAttribute('data-art'));
  if (img.getAttribute('src') !== url) img.setAttribute('src', url);
}

/*
 * صور المسارات المباشرة (assets/c/...): للعميلة بنبدّل صورة الولد بنسخة البنت.
 * اللي مالوش نسخة "-f" بنفس الاسم ليه بديل من نفس الموضوع هنا. صور المدرب
 * والمتخصص وخطوات شرح التمرين مش بتتبدّل.
 */
var FEM_ALT = {
  'today-hero': 'cf-hero-f', 'me-avatar': 'act-moderate-f', 'me-progress': 'cf-hero-f', 'me-load': 'sp-running-f',
  'me-sound': 'sp-yoga-f', 'me-watch': 'tst-g-vjump-f', 'av-1': 'act-moderate-f', 'trial-m': 'trial-f', 'fast-hero': 'focus-nutrition-f',
  'plan-hero': 'train-crossfit-f', 'np-bulk': 'meal-4-f', 'np-cut_light': 'meal-2-f', 'np-cut_strict': 'meal-1-f',
  'np-maintain': 'meal-3-f', 'np-vegetarian': 'meal-5-f', 'chal-plank': 'bio-core-f', 'chal-plank-hero': 'bio-core-f',
  'chal-rope': 'bio-jump-f', 'chal-stretch30': 'hb-stretch-f', 'chal-tenmin': 'bio-pushh-f', 'chal-pullup': 'act-very_active-f',
  'circ-amrap': 'train-crossfit-f', 'circ-emom': 'train-bodybuilding-f', 'circ-fortime': 'train-running-f',
  'circ-hero': 'train-crossfit-f', 'circ-tabata': 'act-active-f', 'load-court': 'sp-football-f', 'load-gym': 'level-advanced-f',
  'load-run': 'sp-running-f', 'load-swim': 'sp-swimming-f', 'jr-build8': 'level-intermediate-f', 'jr-home6': 'place-home-f',
  'jr-r5k': 'sp-running-f', 'jr-r10k': 'sp-running-f', 'jr-r21k': 'sp-running-f', 'jr-sprint6': 'spg-athletics-f', 'j-r5k': 'sp-running-f',
  'tool-lift': 'level-advanced-f', 'tool-t-lift': 'level-advanced-f', 'tool-plate-squat': 'level-advanced-f',
  'tool-plate': 'level-intermediate-f', 'tool-t-plate': 'level-intermediate-f', 'plates': 'level-intermediate-f',
  'tool-run': 'sp-running-f', 'tool-t-run': 'sp-running-f', 'tool-race': 'sp-running-f', 'tool-t-tests': 'bio-throw-f',
  'tool-video': 'tst-g-vjump-f', 'tool-t-video': 'tst-g-vjump-f', 'pts-r-train': 'act-active-f',
  'lib-g-athletics': 'spg-athletics-f', 'lib-g-combat': 'spg-combat-f', 'lib-g-endurance': 'spg-endurance-f',
  'lib-g-racket': 'spg-racket-f', 'lib-g-team': 'spg-team-f', 'lib-g-water': 'spg-water-f', 'lib-g-strength': 'sp-powerlifting-f',
  'lib-c-agility': 'act-active-f', 'lib-c-athletic': 'spg-athletics-f', 'lib-c-cardio': 'sp-running-f', 'lib-c-strength': 'sp-bodybuilding-f',
  'lib-p-basketball': 'spg-team-f', 'lib-p-boxing': 'spg-combat-f', 'lib-p-running': 'sp-running-f', 'lib-p-weightlifting': 'sp-powerlifting-f',
  'lib-s-ex': 'train-crossfit-f', 'lib-s-tpl': 'level-advanced-f', 'lib-s-food': 'focus-nutrition-f', 'lib-g-other': 'sp-fitness-f'
};
/* كل الصور اللي ليها نسخة بنت في assets/c */
var FEM_TWINS = new Set(('acc-delacc acc-forgot acc-loaderr acc-mailsent acc-offline acc-pause acc-verify act-active act-light act-moderate act-sedentary act-very_active bio-ankle bio-balance bio-chain-closed bio-chain-open bio-contraction bio-core bio-elbow bio-g-ankle bio-g-balance bio-g-chain bio-g-contraction bio-g-core bio-g-elbow bio-g-hinge bio-g-hip bio-g-jump bio-g-knee bio-g-levers bio-g-load bio-g-lunge bio-g-planes bio-g-pullh bio-g-pullv bio-g-pushh bio-g-pushv bio-g-run bio-g-scapula bio-g-shoulder bio-g-spine bio-g-squat bio-g-throw bio-g-torque bio-g-valgus bio-hinge bio-hip bio-jump bio-knee bio-levers bio-load bio-lunge bio-planes bio-pullh bio-pullv bio-pushh bio-pushv bio-run bio-scapula bio-shoulder bio-spine bio-squat bio-throw bio-torque bio-valgus blocks-1 blocks-2 blocks-3plus body-ecto body-endo body-meso cf-hero cond-anemia cond-arthritis cond-asthma cond-chest_pain cond-diabetes_t1 cond-diabetes_t2 cond-disc cond-eating cond-epilepsy cond-faint_dizzy cond-gout cond-heart cond-hypertension cond-ibs cond-kidney cond-liver cond-obesity cond-osteoporosis cond-pcos cond-thyroid contact-app contact-call contact-whatsapp dev-hero ev-class ev-empty ev-group_run ev-hike ev-marathon ev-workout focus-medical focus-nutrition focus-rehab focus-training food-dislike food-like gender goal-build_muscle goal-general_fitness goal-lose_weight goal-performance goal-rehab_recovery hb-sleep hb-steps hb-stretch hours-5_6 hours-6_7 hours-7_8 hours-8_9 hours-gt9 hours-lt5 level-advanced level-beginner level-intermediate meal-1 meal-2 meal-3 meal-4 meal-5 meal-6 mealtime med-back med-bp med-knee med-stop-blur med-stop-chest med-stop-dizzy med-stop-headache med-sugar med-walk place-gym place-home place-multi place-office place-outdoor prg-c-all prg-c-combat prg-c-endurance prg-c-racket prg-c-strength prg-c-team prg-cross prg-max prg-push prg-speed prg-split prg-team prg-water prg-yoga pts-hero sleep-broken sleep-shifts sleep-short sleep-solid sp-beginner sp-bodybuilding sp-fitness sp-football sp-powerlifting sp-running sp-swimming sp-yoga spec-coach spec-doctor spec-nutritionist spec-psychologist spec-rehab spg-athletics spg-combat spg-endurance spg-racket spg-team spg-water st-back6 st-chest5 st-desk5 st-full10 st-hips8 st-legs6 st-neck4 st-shoulder6 step-2 step-4 train-bodybuilding train-calisthenics train-crossfit train-nutrition train-rehab train-running trial tst-g-beep tst-g-mil tst-g-plank tst-g-pushups tst-g-shuttle tst-g-sitreach tst-g-situps tst-g-vjump tst-g-yoyo1 work-desk work-other work-physical work-shift work-student').split(' '));
var FEM_KEEP = /^(gender|spec|role|team|sup|trm|prv|coach|me-coach|ex-|hero-coach|consent-doctor|gym-|comp-|acct-|cosub-|co-|dash-|rp-|court-|src-)/;

export function femaleName(name) {
  if (FEM_KEEP.test(name)) return '';
  if (FEM_ALT[name]) return FEM_ALT[name];
  var base = name.replace(/-m$/, '');
  return FEM_TWINS.has(base) ? base + '-f' : '';
}

function swapSex(img) {
  if (img.hasAttribute('data-art')) return;
  var male = img.getAttribute('data-msrc');
  var src = img.getAttribute('src') || '';
  if (!artFemale) {
    if (male) { img.removeAttribute('data-msrc'); img.setAttribute('src', male); }
    return;
  }
  var m = src.match(/assets\/c\/([a-z0-9_+-]+)\.webp/i);
  if (!m || /-f$/.test(m[1])) return;
  var to = femaleName(m[1]);
  if (!to) return;
  img.setAttribute('data-msrc', src);
  img.setAttribute('src', src.replace(m[0], 'assets/c/' + to + '.webp'));
}

function paintArtIn(node) {
  if (node.matches && node.matches('img[data-art]')) paintArt(node);
  if (node.matches && node.matches('img')) swapSex(node);
  if (node.querySelectorAll) {
    node.querySelectorAll('img[data-art]').forEach(paintArt);
    node.querySelectorAll('img').forEach(swapSex);
  }
}

window.addEventListener('adam-art-gender', function (e) {
  artFemale = !!e.detail;
  paintArtIn(document);
});

new MutationObserver(function (list) {
  list.forEach(function (m) {
    if (m.type === 'attributes') { if (artFemale && m.target.tagName === 'IMG') swapSex(m.target); return; }
    m.addedNodes.forEach(function (n) { if (n.nodeType === 1) paintArtIn(n); });
  });
}).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });

/* أعمدة الصف: أكتر عمود بيخلّي آخر صف أكبر — عشان مفيش مربع لوحده في الآخر */
/* بنقيس عرض الحاوية نفسها مش الشاشة، عشان الشكل يفضل صح جوه أي عمود أو كارت */
function onbMaxCols(width) {
  const w = width || 360;
  if (w < 430) return 4;
  if (w < 640) return 5;
  if (w < 900) return 6;
  return 8;
}

function onbCols(n, width) {
  if (!n || n < 2) return 1;
  const maxc = Math.min(onbMaxCols(width), n);
  let best = 1;
  let bestScore = -1;
  for (let c = 2; c <= maxc; c++) {
    const last = n % c === 0 ? c : n % c;
    if (last > bestScore) { bestScore = last; best = c; }
  }
  return best;
}

/* بيحوّل أي حاوية لمربعات متساوية متوسّطة */
export function applyOnbGrid(el, n) {
  if (!el) return;
  el.classList.add('onb-grid');
  const width = el.clientWidth || (el.parentElement && el.parentElement.clientWidth) || 360;
  el.style.setProperty('--onb-cols', String(onbCols(n, width)));
}

/* الشبكة بتتحسب كل رندر، ودي بتعيد الحساب لو الشاشة اتلفّت */
let onbResizeTimer = 0;

/* شعارات البراند الأصلية — من adam-icons.js بدل أيقونات icons-t */
export function brandIconEl(key) {
  const glyph = (window.ADAM_ICONS || {})[key];
  if (!glyph) return iconSvg(SOURCE_ICONS[key] || 'sparkle', 'ui-icon');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.7');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('class', 'onb-brand');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = glyph;
  return svg;
}

/* رسومات شخصية ADAM (adam-icons/*.webp) لمربعات وكروت الرئيسية، ولها الأولوية على icons/ */
const UI_ADAM_CHAR = {profile:'profile',store:'store',consult:'consult',chat:'chat',activity:'activity',classes:'classes',progress:'progress',team:'team',clients:'team',injury:'injury',medlib:'medlib',calc:'calc',card:'card',training:'training',nutrition:'food',water:'water',rehab:'physio',gear:'gear',chart:'chart',trophy:'trophy',target:'target',run:'run',joint:'joint',pulse:'pulse',salad:'salad',bowl:'bowl'};

export function iconSvg(key, cls) {
  if (/\bhome-(tile|card)-icon\b/.test(cls || '') && (UI_ADAM_CHAR[key] || UI_ICON_PHOTO[key])) {
    const img = document.createElement('img');
    img.className = cls + ' icon-photo';
    img.src = UI_ADAM_CHAR[key] ? 'adam-icons/' + UI_ADAM_CHAR[key] + '.webp' : 'icons/' + UI_ICON_PHOTO[key] + '.webp';
    img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
    img.setAttribute('aria-hidden', 'true');
    return img;
  }
  /* أيقونات أحمد المصممة (icons-t/ = نفس صور icons/ بخلفية شفافة) مكان الأيقونات الخطية في كل التطبيق */
  if (UI_ICON_PHOTO[key] || key === 'physio') return piImg(UI_ICON_PHOTO[key] || 'tab-physio', cls || 'ui-icon');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.7');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', cls || 'ui-icon');
  svg.innerHTML = UI_ICONS[key] || UI_ICONS.home;
  return svg;
}

/* ---------- الشريط السفلي ---------- */

/* أيقونة التبويب: صورة أحمد المصممة كقناع، فتاخد لون التبويب (الأخضر من متغير واحد) */
function barIcon(key) {
  const icon = iconSvg(key, 'appbar-icon');
  if (icon.tagName !== 'IMG') return icon;
  const span = document.createElement('span');
  span.className = 'appbar-icon icon-tint';
  span.setAttribute('aria-hidden', 'true');
  const url = 'url("' + icon.getAttribute('src') + '")';
  span.style.webkitMaskImage = url;
  span.style.maskImage = url;
  return span;
}

export function goClientMode(mode) {
  closeAdamPlusPanel(); // التبويب لازم يظهر حتى لو لوحة ADAM+ (البحث) مفتوحة فوق الشاشة
  const fromProgress = !progressScreen.classList.contains('hidden') && getProgressReturnScreen() === clientScreen;
  if (fromProgress && mode === 'progress') return;
  // بنعدّي على زراير الشريط القديم عشان كل التحميل المربوط بيها
  // يشتغل زي ما هو — مفيش منطق مكرر
  if (mode === 'home') setClientMode('home');
  else if (mode === 'physio') { setClientMode('physio'); showClientPhysio(); }
  else if (mode === 'progress') { const pb = document.getElementById('open-progress-btn'); if (pb) pb.click(); }
  else {
    const btn = { training: getCtabTraining(), nutrition: ctabNutrition, rehab: getCtabRehab() }[mode];
    if (btn) btn.click();
  }
  // بدّل القسم وهو مخفي، وبعدين افتحه عشان زر الرجوع يتسجل للقسم المختار مرة واحدة.
  if (fromProgress) showScreen(clientScreen);
  /* تاب من الشريط لازم يرجّعك لشاشة العميل. من الشات أو الإشعارات الشاشة دي
     بتكون مخفية، وsetClientMode مش بتعرضها — فالضغط على «الرئيسية» كان بيسيب
     الصفحة فاضية (كل الشاشات hidden) لحد ما تعمل reload. */
  if (mode !== 'progress' && clientScreen.classList.contains('hidden')) showScreen(clientScreen);
}

export function renderAppbar() {
  if (!getClientAppbar()) return;
  getClientAppbar().innerHTML = '';
  APPBAR_ITEMS.forEach(function (item) {
    // التأهيل والتغذية بيظهروا بس لو العميل عنده برنامج منهم
    const source = { nutrition: ctabNutrition, rehab: getCtabRehab(), physio: document.getElementById('ctab-physio') }[item.mode];
    if (source && source.classList.contains('hidden')) return;
    if (item.mode === 'progress') { const pb = document.getElementById('open-progress-btn'); if (!pb || pb.classList.contains('nav-off')) return; }
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'appbar-btn';
    btn.setAttribute('data-mode', item.mode);
    btn.appendChild(barIcon(item.icon));
    const label = document.createElement('span');
    label.className = 'appbar-label';
    label.textContent = t(item.labelKey);
    btn.appendChild(label);
    btn.addEventListener('click', function () { goClientMode(item.mode); });
    getClientAppbar().appendChild(btn);
  });
  paintAppbar();
}

export function paintAppbar(mode) {
  if (!getClientAppbar()) return;
  getClientAppbar().querySelectorAll('.appbar-btn').forEach(function (btn) {
    const activeMode = mode || (document.body.classList.contains('on-progress') ? 'progress' : getClientMode());
    const selected = btn.getAttribute('data-mode') === activeMode;
    btn.classList.toggle('on', selected);
    if (selected) btn.setAttribute('aria-current', 'page'); else btn.removeAttribute('aria-current');
  });
}

/* ============================================================
   الشريط السفلي في كل الشاشات — لكل دور
   ------------------------------------------------------------
   قبل كده showScreen() كانت تخفي #client-appbar على أي شاشة غير
   شاشة العميل الرئيسية (ومتابعته هو). آدم طلب إن الشريط يفضل موجود
   في كل الشاشات ولكل دور، فبقى فيه شريط لكل دور: عميل، مدرب/متخصص،
   إدارة، وشركة. الشاشات اللي قبل الدخول (دخول/تسجيل/استبيان…) لسه
   من غير شريط لأن مفيش دور بعد.
   ============================================================ */

const PROVIDER_APPBAR_ITEMS = [
  { key: 'home', icon: 'clients', labelKey: 'cd_home', pic: 'av-2', screenId: 'clients-screen',
    go: function () { clientsScreen.classList.remove('cl-only', 'cl-inv'); showScreen(clientsScreen); loadClients(); window.scrollTo(0, 0); } },
  { key: 'clients', icon: 'team', labelKey: 'cd_clients', pic: 'dash-clients', screenId: '',
    go: function () { clientsScreen.classList.add('cl-only'); showScreen(clientsScreen); loadClients(); window.scrollTo(0, 0); } },
  { key: 'slots', icon: 'classes', labelKey: 'cd_slots', pic: 'dash-slots', screenId: 'bookings-screen',
    go: function () { const b = document.getElementById('open-bookings-btn'); if (b) b.click(); } },
  { key: 'account', icon: 'profile', labelKey: 'cd_account', pic: 'av-1', screenId: 'provider-home-screen',
    go: function () { const b = document.getElementById('open-my-profile-btn'); if (b) b.click(); } }
];

const COMPANY_APPBAR_ITEMS = [
  { key: 'panel', icon: 'store', label: 'لوحة الشركة', labelKey: 'store_admin_title', screenId: '',
    go: function () { if (window.ADAM_COMPANY && window.ADAM_COMPANY.open) window.ADAM_COMPANY.open(); } },
  { key: 'chat', icon: 'chat', labelKey: 'nav_chat', screenId: 'chat-inbox-screen',
    go: function () { openChatInbox(); } }
];

/* الشاشات اللي قبل الدخول — مفيش دور فيها فمفيش شريط.
   دالة مش ثابت: showScreen بتشتغل قبل ما تعريفات الملف توصل */
function appbarOffScreens() {
  return ['welcome-screen', 'login-screen', 'signup-screen', 'account-type-screen', 'onboarding-screen',
    'team-screen', 'verify-screen', 'load-error-screen', 'account-paused-screen', 'trial-ended-screen',
    'company-home-screen'];
}

export function appbarRole() {
  try {
    if (readCurrentProviderEmail()) return isFullAdminAccount() ? 'admin' : 'provider';
    if (readClientEmail()) return 'client';
    /* حساب الشركة: اللوحة مفتوحة (company-store.js هو اللي يعرف) أو شاشة الشركة ظاهرة.
       .cs-fab كان بيتفحص هنا قبل كده، والزرار العائم نفسه اتشال فبقى الفحص ميت. */
    if (window.ADAM_COMPANY && typeof window.ADAM_COMPANY.isOpen === 'function' && window.ADAM_COMPANY.isOpen()) return 'company';
    const csScreen = document.getElementById('company-store-screen');
    if (csScreen && !csScreen.classList.contains('hidden')) return 'company';
  } catch (e) { /* قبل ما المتغيرات تتعرّف */ }
  return '';
}

export function renderRoleAppbar(role) {
  if (!getClientAppbar()) return;
  if (role === 'client') { renderAppbar(); return; }
  const items = role === 'admin' ? ADMIN_APPBAR_ITEMS : (role === 'company' ? COMPANY_APPBAR_ITEMS : PROVIDER_APPBAR_ITEMS);
  getClientAppbar().innerHTML = '';
  items.forEach(function (item) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'appbar-btn';
    btn.setAttribute('data-role-item', item.key);
    btn.setAttribute('data-screen-id', item.screenId || '');
    btn.setAttribute('data-nav', item.key);
    if (item.pic) {
      const img = document.createElement('img');
      img.className = 'appbar-icon appbar-pic';
      img.src = 'assets/c/' + item.pic + '.webp';
      img.alt = '';
      img.setAttribute('aria-hidden', 'true');
      btn.appendChild(img);
    } else btn.appendChild(barIcon(item.icon));
    const label = document.createElement('span');
    label.className = 'appbar-label';
    label.textContent = item.label || t(item.labelKey);
    btn.appendChild(label);
    btn.addEventListener('click', function () { closeAdamPlusPanel(); item.go(); });
    getClientAppbar().appendChild(btn);
  });
}

function paintRoleAppbar(screenId) {
  if (!getClientAppbar()) return;
  /* «عملائي» نفس شاشة الرئيسية، فالتبويب المضيء هو العملاء */
  const clientsOnly = screenId === 'clients-screen' && clientsScreen.classList.contains('cl-only');
  getClientAppbar().querySelectorAll('.appbar-btn').forEach(function (btn) {
    const on = clientsOnly ? btn.getAttribute('data-nav') === 'clients' : !!screenId && btn.getAttribute('data-screen-id') === screenId;
    btn.classList.toggle('on', on);
    if (on) btn.setAttribute('aria-current', 'page'); else btn.removeAttribute('aria-current');
  });
}

/* ---------- أي تبويب يضيء ---------- */

/* شاشات بتتفتح من الشريط العلوي: مالهاش تبويب تحت، والأيقونة اللي فوق هي اللي بتضيء */
const TOPBAR_SCREENS = {
  'client-profile-screen': 'top-avatar', 'client-account-screen': 'top-avatar', 'subscription-screen': 'top-avatar',
  'complaints-screen': 'top-avatar', 'provider-home-screen': 'top-avatar', 'provider-subscription-screen': 'top-avatar',
  'chat-inbox-screen': 'top-team', 'chat-screen': 'top-team', 'team-view-screen': 'top-team', 'team-screen': 'top-team',
  'notif-screen': 'notif-bell'
};
/* شاشات العميل اللي تبع قسم محدد. أي شاشة تانية بتفضل على القسم اللي العميل جه منه */
const CLIENT_SCREEN_TAB = {
  'injury-screen': 'rehab', 'food-screen': 'nutrition', 'supplements-screen': 'nutrition',
  'library-screen': 'training', 'mylib-screen': 'training', 'progress-screen': 'progress'
};
const PROVIDER_SCREEN_TAB = {
  'classes-screen': 'classes-screen', 'class-detail-screen': 'classes-screen',
  'library-screen': 'library-screen', 'mylib-screen': 'library-screen', 'food-screen': 'library-screen',
  'supplements-screen': 'library-screen', 'chat-inbox-screen': 'chat-inbox-screen', 'chat-screen': 'chat-inbox-screen',
  'admin-panel-screen': 'admin-panel-screen'
};

function clientTab(screenId, isOwnProgress) {
  if (isOwnProgress) return 'progress';
  if (CLIENT_SCREEN_TAB[screenId]) return CLIENT_SCREEN_TAB[screenId];
  if (screenId !== 'client-screen' && TOPBAR_SCREENS[screenId]) return 'none';
  /* الحصص والمتجر وغيرها بتتفتح من مربعات الرئيسية */
  const mode = getClientMode();
  return APPBAR_ITEMS.some(function (i) { return i.mode === mode; }) ? mode : 'home';
}

function providerTab(screenId) {
  if (PROVIDER_SCREEN_TAB[screenId]) return PROVIDER_SCREEN_TAB[screenId];
  return TOPBAR_SCREENS[screenId] ? '' : 'clients-screen';
}

/* ============================================================
   الشريط العلوي: الحساب، «فريقي»، البحث، الجرس، اللغة — نفسه في كل الشاشات
   ============================================================ */
let topRole = '';
let topScreen = '';
let brandWatch = null;

export function syncTopbar(role, screenId) {
  topRole = role || '';
  topScreen = screenId || '';
  /* المحادثة المفتوحة ليها رأس خاص بيها (اسم الطرف وزرار الرجوع) فمش بنحط فوقه شريط تاني */
  const show = !!topRole && topRole !== 'company' && topScreen !== 'chat-screen';
  document.body.classList.toggle('has-topbar', show);
  document.body.classList.toggle('on-chat', !!topRole && topScreen === 'chat-screen');
  placeRolePill(show);
  if (!show) return;
  const team = document.getElementById('top-team');
  if (team) team.classList.toggle('hidden', topRole !== 'client');
  const lit = TOPBAR_SCREENS[topScreen] || '';
  ['top-avatar', 'top-team', 'notif-bell'].forEach(function (id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.toggle('on', id === lit);
    if (id === lit) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current');
  });
  paintTopbarAvatar();
  paintTopbarBrand();
}

/* صورة حساب واحدة: صورة المستخدم لو رافعها، وإلا شخصية ADAM */
export function paintTopbarAvatar() {
  const btn = document.getElementById('top-avatar');
  if (!btn || !topRole) return;
  const data = (topRole === 'client' ? getClientRecord() : getCurrentProviderData()) || {};
  const female = data.gender === 'female' || data.gender === 'f';
  const fallback = female ? 'assets/v6/char-f-card.jpg' : 'assets/v6/adam-avatar.jpg';
  const src = data.photo || fallback;
  const img = btn.querySelector('img');
  if (!img || img.getAttribute('src') === src) return;
  img.onerror = function () { img.onerror = null; img.src = fallback; };
  img.src = src;
  img.classList.toggle('top-av-f', female && !data.photo);
}

/* براند المدرب بيغيّر العنوان الكبير (adam-brand.js)، فالشريط بياخد نفس الاسم والشعار */
function paintTopbarBrand() {
  const box = document.getElementById('top-brand');
  const h1 = document.querySelector('body > h1');
  if (!box || !h1) return;
  const logo = document.getElementById('brand-logo');
  const name = h1.textContent || 'ADAM';
  const src = logo ? logo.getAttribute('src') : '';
  if (box.dataset.name !== name || box.dataset.logo !== src) {
    box.dataset.name = name;
    box.dataset.logo = src;
    box.textContent = '';
    if (src) { const img = document.createElement('img'); img.src = src; img.alt = ''; box.appendChild(img); }
    const b = document.createElement('b');
    b.textContent = name;
    box.appendChild(b);
  }
  if (!brandWatch) {
    brandWatch = new MutationObserver(paintTopbarBrand);
    brandWatch.observe(h1, { childList: true, characterData: true, subtree: true });
    brandWatch.observe(document.body, { childList: true });
  }
}

/* حبّة تبديل الدور (adam-role-pill.js) كانت ثابتة فوق الشمال: بتدخل جوه الشريط بدل ما تغطيه */
function placeRolePill(inBar) {
  const pill = document.getElementById('adam-role-pill');
  const tools = document.querySelector('.site-tools');
  if (!pill || !tools) return;
  const wantBar = inBar && !(window.ADAM_COMPANY && window.ADAM_COMPANY.isOpen && window.ADAM_COMPANY.isOpen());
  if (wantBar && pill.parentNode !== tools) tools.insertBefore(pill, document.getElementById('top-team'));
  else if (!wantBar && pill.parentNode !== document.body) document.body.appendChild(pill);
}

/* أزرار الشريط العلوي (البحث بيشتغل لوحده من data-adam-open في adam-home.js) */
function wireTopbar() {
  const press = function (id, fn) {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', function () { closeAdamPlusPanel(); fn(); });
  };
  const clickOld = function (id) { const b = document.getElementById(id); if (b) b.click(); };
  press('top-avatar', function () { clickOld(topRole === 'client' ? 'open-client-profile-btn' : 'open-my-profile-btn'); });
  press('top-team', function () { clickOld('open-chat-btn'); });
}

/* بيتنادى من showScreen بدل سطر الإخفاء القديم */
export function syncAppbar(screen, isOwnProgress) {
  /* بالـ id مش بالمتغيّر: showScreen بتشتغل قبل ما تعريفات الشريط توصل (نفس سبب باقي الشاشات فوق) */
  const bar = document.getElementById('client-appbar');
  if (!bar) return;
  const id = (screen && screen.id) || '';
  let role = appbarOffScreens().indexOf(id) === -1 ? appbarRole() : '';
  /* شاشة العميل الرئيسية عندها شريط عميل مهما كان appbarRole بيرجّع إيه:
     appbarRole بتقرا clientEmail، وبتتنادى قبل ما بيانات العميل توصل، فكان
     الشريط بيختفي على شاشة العميل (باج ظهر على اللايف بعد رفعة v116). */
  if (!role && id === 'client-screen') role = 'client';
  syncTopbar(role, id);
  if (!role) {
    bar.classList.add('hidden');
    document.body.classList.remove('has-appbar');
    document.body.style.setProperty('--appbar-space', '0px');
    return;
  }
  renderRoleAppbar(role);
  bar.classList.remove('hidden');
  document.body.classList.add('has-appbar');
  if (role === 'client') {
    paintAppbar(clientTab(id, isOwnProgress));
  } else {
    paintRoleAppbar(providerTab(id));
  }
  /* مساحة الشريط معروفة للعناصر العائمة (FAB، شريط التمرين المصغّر) عشان مفيش حاجة تغطيه */
  requestAnimationFrame(function () {
    const h = bar.getBoundingClientRect().height;
    /* على الكمبيوتر الشريط عمود جانبي فلا يحجز مساحة أسفل الصفحة */
    if (h) document.body.style.setProperty('--appbar-space', h > window.innerHeight / 2 ? '0px' : Math.round(h + 12) + 'px');
  });
}

/* ---------- مربعات الرئيسية ---------- */

export function cmpErrText(error) {
  if (error && error.code === 'permission-denied') return t('problem') + 'permission-denied';
  return t('problem') + ((error && error.message) || '');
}

/* ---------- ملخّص اليوم ---------- */

export function homeCard(icon, title, value, note, onClick, tint, sticker) {
  const box = document.createElement('button');
  box.type = 'button';
  box.className = 'home-card' + (tint ? ' hc-' + tint : '');
  box.appendChild(iconSvg(icon, 'home-card-icon'));
  const text = document.createElement('div');
  text.className = 'home-card-text';
  const t1 = document.createElement('span');
  t1.className = 'home-card-title';
  t1.textContent = title;
  const t2 = document.createElement('strong');
  t2.className = 'home-card-value';
  t2.textContent = value;
  text.appendChild(t1);
  text.appendChild(t2);
  if (note) {
    const t3 = document.createElement('span');
    t3.className = 'home-card-note';
    t3.textContent = note;
    text.appendChild(t3);
  }
  box.appendChild(text);
  /* ملصق صغير على طرف الكارت حسب حالة اليوم (stickers/*.webp) */
  if (sticker) {
    /* الأيقونة صورة بلا كتابة، والكلمة تحتها نص يتبع لغة الموقع */
    const st = document.createElement('span');
    st.className = 'home-card-sticker';
    st.setAttribute('aria-hidden', 'true');
    const stImg = document.createElement('img');
    stImg.src = 'stickers/' + sticker + '-icon.webp';
    stImg.alt = ''; stImg.decoding = 'async';
    st.appendChild(stImg);
    const stLabel = document.createElement('span');
    stLabel.className = 'home-card-sticker-label';
    stLabel.textContent = t('stk_' + sticker);
    st.appendChild(stLabel);
    box.appendChild(st);
  }
  box.addEventListener('click', onClick);
  return box;
}

/*
 * تصميم C: «تمرين اليوم» بطاقة كبيرة في الرئيسية: صورة، أول التمارين، وزر البدء.
 * البطاقة نفسها زرار واحد بيفتح شاشة التمرين، والإضافات للعرض بس.
 */
function dressTrainCard(card, day) {
  const record = getClientRecord() || {};
  const female = record.gender === 'female' || record.gender === 'f';
  const photo = document.createElement('img');
  photo.className = 'home-card-photo';
  photo.alt = '';
  photo.decoding = 'async';
  photo.src = female ? 'assets/v6/char-f-card.jpg' : 'assets/c/today-hero.webp';
  card.appendChild(photo);

  const main = [];
  const other = [];
  daySessions(day).forEach(function (session) {
    SECTION_KEYS.forEach(function (key) {
      ((session.sections && session.sections[key]) || []).forEach(function (exercise) {
        (key === 'main' ? main : other).push(exercise);
      });
    });
  });
  const all = main.concat(other);
  /* التصميم المعتمد 52: اسم التمرين، وتحته عدد التمارين والمجموعات والدقائق */
  const title = card.querySelector('.home-card-title');
  const value = card.querySelector('.home-card-value');
  const note = card.querySelector('.home-card-note');
  if (title && day.title) title.textContent = day.title;
  const sets = daySetCount(day);
  const done = Object.keys(getSetsDoneToday() || {}).reduce(function (sum, key) { return sum + (Number(getSetsDoneToday()[key]) || 0); }, 0);
  if (value && !done && all.length) {
    const mins = dayMinutes(day);
    value.textContent = fill('cd_hero_sub', { n: all.length, s: sets }) + (mins ? ' · ' + fill('cd_min', { n: mins }) : '');
    if (note) note.remove();
  }
  const list = document.createElement('span');
  list.className = 'home-card-moves';
  all.slice(0, 4).forEach(function (exercise) {
    const row = document.createElement('span');
    row.className = 'home-card-move';
    const name = document.createElement('span');
    name.textContent = exerciseDisplayName(exercise);
    const dose = document.createElement('span');
    dose.dir = 'ltr';
    dose.textContent = [exercise.sets, exercise.reps].filter(Boolean).join(' × ');
    row.append(name, dose);
    list.appendChild(row);
  });
  if (list.childElementCount) card.appendChild(list);

  const cta = document.createElement('span');
  cta.className = 'home-card-cta';
  cta.textContent = t('start_session_btn');
  card.appendChild(cta);
}

function renderHomeSummary() {
  if (!getHomeCards()) return;
  const who = getClientRecord() || {};
  window.dispatchEvent(new CustomEvent('adam-art-gender', { detail: who.gender === 'female' || who.gender === 'f' }));

  if (getHomeHello()) {
    const name = (readClientName() || '').split(' ')[0];
    getHomeHello().textContent = name ? fill('home_hello_named', { name: name }) : t('home_hello');
  }

  /* التأهيل والعلاج الطبيعي والتحاليل تحت «كل الأدوات» */
  const extra = document.getElementById('cd-extra') || document.createElement('div');
  extra.id = 'cd-extra';
  extra.textContent = '';
  if (!extra.parentNode) getHomeCards().parentNode.appendChild(extra);

  getHomeCards().innerHTML = '';
  const nums = { kcal: 0, min: null, frac: 0 };
  window.__adamHomeNums = nums;

  /* تمرين النهاردة */
  const day = getClientWeek() && getClientWeek()[todayIndex];
  const sets = day ? daySetCount(day) : 0;
  if (sets > 0) {
    const done = Object.keys(getSetsDoneToday() || {}).reduce(function (sum, key) {
      return sum + (Number(getSetsDoneToday()[key]) || 0);
    }, 0);
    const trainCard = homeCard(
      'training',
      t('home_today_training'),
      fill('home_sets_of', { done: done, total: sets }),
      dayMinutes(day) ? fill('home_minutes', { n: dayMinutes(day) }) : '',
      function () { goClientMode('training'); },
      'train',
      done >= sets ? 'done' : (done > 0 ? 'fire' : 'train')
    );
    dressTrainCard(trainCard, day);
    const cta = trainCard.querySelector('.home-card-cta');
    if (cta && done > 0 && done < sets) cta.textContent = t('resume_session_btn');
    nums.frac = Math.min(1, done / sets);
    nums.min = dayMinutes(day) ? Math.round(dayMinutes(day) * nums.frac) : null;
    nums.minGoal = dayMinutes(day) || 0;
    getHomeCards().appendChild(trainCard);
  } else {
    getHomeCards().appendChild(homeCard(
      'training', t('home_today_training'), t('home_rest_day'), '',
      function () { goClientMode('training'); }, 'train', 'rest'
    ));
  }

  /* الأكل والمية — أرقامهم في الدوائر */
  if (!ctabNutrition.classList.contains('hidden')) {
    // eatenTotals بتاخد يوم البرنامج (اللي فيه الوجبات)، مش يوم السجل
    const planDay = getClientNutrition() && getClientNutrition().week && getClientNutrition().week[todayIndex];
    nums.kcal = Math.round(eatenTotals(planDay).kcal);
    const tg = getClientNutrition() && getClientNutrition().targets;
    nums.kcalGoal = Math.round((tg && tg.kcal) || 0);
  }
  if (window.__adamHome && window.__adamHome.render) window.__adamHome.render();

  /* التأهيل (كارت الرئيسية بس لو فيه برنامج فعلاً — التبويب نفسه ظاهر دايمًا) */
  if (!getCtabRehab().classList.contains('hidden') && rehabHasContent(getClientRehab())) {
    extra.appendChild(homeCard(
      'rehab', t('home_today_rehab'), t('home_open_rehab'), '',
      function () { goClientMode('rehab'); }, 'rehab'
    ));
  }

  /* العلاج الطبيعي */
  const physioCard = physioHomeCard();
  if (physioCard) extra.appendChild(physioCard);

  /* شاشات التصميم: يومك، الجاهزية، العضلات... */
  const toolsBox = document.createElement('div');
  toolsBox.className = 'cd-dc';
  const en = document.documentElement.lang === 'en';
  [['myday', 'يومك', 'Your day'], ['readiness', 'جاهزيتك', 'Readiness'], ['recovery', 'عضلاتك', 'Muscles'], ['map', 'خريطة العضلات', 'Muscle map'], ['build', 'صمّم تمرينك', 'Build a workout'], ['plates', 'حاسبة الأوزان', 'Plate calculator'], ['mylib', 'مكتبتي', 'My library'], ['office', 'تمارين المكتب', 'Office'], ['myweek', 'أسبوعك', 'Your week'], ['paintrend', 'ألمك مع الوقت', 'Pain trend'], ['parq', 'استمارة الأمان', 'Safety form'], ['story', 'الستوري', 'Story'], ['music', 'الموسيقى', 'Music']].forEach(function (x) {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('data-adam-open', x[0]);
    b.textContent = en ? x[2] : x[1];
    toolsBox.appendChild(b);
  });
  extra.appendChild(toolsBox);

  const roles = document.getElementById('cd-roles') || document.createElement('div');
  roles.id = 'cd-roles';
  roles.textContent = '';
  roles.appendChild(teamRoles());
  if (!roles.parentNode) getHomeCards().parentNode.appendChild(roles);

  const labs = document.createElement('button');
  labs.type = 'button';
  labs.className = 'home-labs';
  const img = document.createElement('img');
  img.src = 'assets/v6/tabs/role-doctor.webp';
  img.alt = '';
  const txt = document.createElement('span');
  const b = document.createElement('b');
  b.textContent = t('labs_home');
  const small = document.createElement('small');
  small.textContent = t('labs_home_sub');
  txt.append(b, small);
  labs.append(img, txt);
  labs.addEventListener('click', function () { if (window.adamOpenLabs) window.adamOpenLabs(); });
  extra.appendChild(labs);
}

/* دوائر التخصصات (تصميم C، شاشة 23): كل دائرة تفتح «فريقي» */
function teamRoles() {
  const row = document.createElement('div');
  row.className = 'home-roles';
  ['coach', 'rehab', 'nutrition', 'doctor', 'psych'].forEach(function (role) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'home-role';
    const img = document.createElement('img');
    img.src = 'assets/v6/tabs/role-' + role + '.webp';
    img.alt = '';
    img.loading = 'lazy';
    const s = document.createElement('span');
    s.textContent = t('home_role_' + role);
    b.append(img, s);
    b.addEventListener('click', function () { const v = document.getElementById('view-team-btn'); if (v) v.click(); });
    row.appendChild(b);
  });
  return row;
}

function renderHomeDash() {
  window.__adamAddCup = function () {
    const goal = waterGoal();
    const today = logDay();
    today.water = Math.min(goal, (Number(today.water) || 0) + 1);
    saveFoodLog();
    renderHomeSummary();
    if (typeof renderWaterCard === 'function') renderWaterCard();
  };
  if (window.__adamDash) window.__adamDash();
}

export function renderClientHome() {
  /* كل جزء لوحده: لو جزء وقع ميوقفش الباقي (التحية والاسم كانوا بيقعوا معاه) */
  [renderFirst4, renderPushCompatHome, renderSquadHome, renderEngCard, renderSocBar,
   renderChalRow, renderHomeSummary, renderHomeDash, renderWeekStreak, renderClientTiles, heatCheck, renderTipCard].forEach(function (fn) {
    try { fn(); } catch (error) { console.warn('home:', fn.name, error); }
  });
  /* شكل v6 (adam-home-look.js): التحية والصورة، مربعات الصور، رسمة آدم في الفراغ */
  try { if (window.adamHomeLook) window.adamHomeLook(); } catch (error) { console.warn('home-look:', error); }
  /* بيانات العميل بتوصل بعد أول إظهار للشاشة */
  paintTopbarAvatar();
  openShortcut();
}

/* اختصارات أيقونة التطبيق (manifest shortcuts): ?go=training|nutrition|labs|office */
let shortcutDone = false;
function openShortcut() {
  if (shortcutDone) return;
  const go = new URLSearchParams(location.search).get('go');
  if (!go || !readClientName()) return;
  shortcutDone = true;
  setTimeout(function () {
    if (go === 'training' || go === 'nutrition') goClientMode(go);
    else if (go === 'labs' && window.adamOpenLabs) window.adamOpenLabs();
    else if (go === 'office') import('../adam-plus.js?v=95').then(function (m) { m.open('office'); }).catch(function () {});
  }, 600);
}

export function runShellBars2() {
wireTopbar();
/* اللي يحتاجه adam-home-look.js من التطبيق — قراية بس، وكل فتح بيعدّي على نفس دوال التطبيق */
window.__adamHomeApi = {
  ctx: function () {
    const rec = getClientRecord() || {};
    return { name: readClientName() || rec.name || '', photo: rec.photo || '', female: rec.gender === 'female' || rec.gender === 'f', lang: readLang(), t: t };
  },
  mode: function (mode) {
    if (mode === 'rehab' || mode === 'nutrition' || mode === 'training' || mode === 'physio') { goClientMode(mode); return; }
    setClientMode(mode); runModeLoader(mode);
  },
  build: function () { openBuildWorkout(); }
};
}
