/*
 * الكتالوج الموحّد وصور ADAM وشاشة العميل ومعاينة المدرب.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من bindCatalog() (الدوال get*() بترجّع القيمة الحالية من app.js).
 */
import { SPORTS } from '../sports.js';
import { EXERCISE_WEBP } from '../library/exercise-webp.js?v=4';
import { normaliseName } from './shapes.js?v=3';
import { CATEGORY_ICON_PATHS } from './art.js?v=4';

let IMAGE_BASE, MAX_STORED_BYTES, t, fill, muscleName, equipName, exerciseLibName, musclesListText, libraryScreen, ctabNutrition, ctabActivity, ctabClasses, ctabStore, ensureLibraryImagesLoaded, libraryImageFor, pickLibraryImage, buildCautionIndex, loadUnifiedLibrary, ensureRemoteLibrary, rebuildLibraryFilters, setClientMode, enterCoachPreview, loadClientConsult, showClientRehab, showClientNutrition, showClientActivity, showClientClasses, isFullAdminAccount, showClientStore, subName, normAr, libQueryTokens, prepLibEntry, rehabLibEntries, ensureExtraLibrary, quickAddLibExercise, clientCautionKeys, libLevelText, openExerciseSheet, readCurrentProviderEmail, getLibraryData, getLibSearch, getLibMuscle, getLibEquip, getActiveCategory, getLibGrid, getLibMessage, getLibraryContext, getUnifiedList, getCautionIndex, getLIB_PAGE, getCtabTraining, getCtabRehab, getLibActiveSub, getLibMediaOnly, getLibSafeOnly;

export function bindCatalog(deps) {
  ({ IMAGE_BASE, MAX_STORED_BYTES, t, fill, muscleName, equipName, exerciseLibName, musclesListText, libraryScreen, ctabNutrition, ctabActivity, ctabClasses, ctabStore, ensureLibraryImagesLoaded, libraryImageFor, pickLibraryImage, buildCautionIndex, loadUnifiedLibrary, ensureRemoteLibrary, rebuildLibraryFilters, setClientMode, enterCoachPreview, loadClientConsult, showClientRehab, showClientNutrition, showClientActivity, showClientClasses, isFullAdminAccount, showClientStore, subName, normAr, libQueryTokens, prepLibEntry, rehabLibEntries, ensureExtraLibrary, quickAddLibExercise, clientCautionKeys, libLevelText, openExerciseSheet, readCurrentProviderEmail, getLibraryData, getLibSearch, getLibMuscle, getLibEquip, getActiveCategory, getLibGrid, getLibMessage, getLibraryContext, getUnifiedList, getCautionIndex, getLIB_PAGE, getCtabTraining, getCtabRehab, getLibActiveSub, getLibMediaOnly, getLibSafeOnly } = deps);
}

/* ===== الكتالوج الموحّد (library/exercises-unified.js) =====
   الملف ده هو المكتبة الجديدة: ١٣٥٧ تمرين بأسماء عربي وإنجليزي وصور ADAM،
   ومولّد من مكتبة الموقع + الفهرس + الدريلات + التأهيل. قبل كده كانت الشاشة
   بتقرا exercise-library.js (١٠٢) + فهرس موسّع + free-exercise-db الأجنبي. */
export const UNIFIED_LIBRARY_URL = 'library/exercises-unified.js?v=3';

export function unifiedToLib(u) {
  if (!u || !u.id) return null;
  const ar = u.ar || u.en || u.id;
  const en = u.en || u.ar || u.id;
  const out = {
    id: u.id,
    name: { ar: ar, en: en },
    category: u.cat || 'strength',
    equipment: u.eq || 'other',
    primaryMuscles: (u.pm || []).slice(),
    secondaryMuscles: (u.sm || []).slice(),
    level: u.level || 2,
    subcategory: u.sub || '',
    images: u.imgPath ? [u.imgPath] : [],
    /* المعرّفات القديمة للتمرين نفسه (ids) — برامج العملاء المحفوظة
       و EXERCISE_DETAILS لسه بتنادي بالـid القديم، فبنحتفظ بيهم للربط. */
    _aliasIds: (u.ids || []).slice(),
    _unified: 1
  };
  /* المسار جاهز في الكتالوج (media/ex7/xxx.svg). لو مفيش مسار بنسيب _media
     فاضية عشان libMediaUrl تجرّب صور ADAM المتحركة (EXERCISE_WEBP) بعدها. */
  const hasAdamArt = !!EXERCISE_WEBP[u.id] || (u.ids || []).some(function (a) { return !!EXERCISE_WEBP[a]; });
  if (u.imgPath && !hasAdamArt) out._media = u.imgPath;
  return out;
}

export function buildUnifiedIdMap(list) {
  const map = new Map();
  (list || []).forEach(function (ex) {
    if (!ex || !ex.id) return;
    map.set(ex.id, ex);
  });
  (list || []).forEach(function (ex) {
    if (!ex) return;
    (ex._aliasIds || []).forEach(function (alias) {
      if (alias && !map.has(alias)) map.set(alias, ex);
    });
  });
  return map;
}

/* تحذيرات الإصابات من ملف الفهرس مباشرة — من غير ما نحمّل المكتبة القديمة
   كلها ولا نستدعي ensureExtraLibrary لما الكتالوج الموحّد ناجح. */
let cautionPromise = null;

export function loadCautionIndex() {
  if (getCautionIndex()) return Promise.resolve(getCautionIndex());
  if (cautionPromise) return cautionPromise;
  cautionPromise = import('../library/exercises-index.js?v=f10').then(function (mod) {
    return buildCautionIndex(mod.EXERCISE_INDEX || []);
  }).catch(function () {
    cautionPromise = null;
    return getCautionIndex() || new Map();
  });
  return cautionPromise;
}

/* تمارين التأهيل في الكتالوج الموحّد مالهاش _rehab (مصدرها البرامج).
   بنربطها بالاسم الإنجليزي، واللي مالوش تطابق بنسيبه من غير علامة
   ونسجّله في التقرير بدل ما نخمّن. */
let rehabLinkReport = { linked: 0, unmatched: [] };

export function linkUnifiedRehab() {
  if (!getUnifiedList()) return rehabLinkReport;
  const byName = new Map();
  rehabLibEntries().forEach(function (entry) {
    const en = entry && entry.name && entry.name.en;
    if (en) byName.set(normaliseName(en), entry._rehab);
  });
  let linked = 0;
  const unmatched = [];
  getUnifiedList().forEach(function (ex) {
    if (!ex || ex.category !== 'rehab') return;
    const en = ex.name && ex.name.en;
    const hit = en ? byName.get(normaliseName(en)) : null;
    if (hit) { ex._rehab = hit; linked++; }
    else {
      /* تمرين تأهيلي من غير تفاصيل في البرامج: العلامة بتتحط عشان يفضل
         في قسم التأهيل وميظهرش كتمرين عادي، لكن من غير تفاصيل مخترعة. */
      ex._rehab = {};
      unmatched.push(en || ex.id);
    }
  });
  rehabLinkReport = { linked: linked, unmatched: unmatched };
  return rehabLinkReport;
}

export function applyUnifiedCautions() {
  if (!getUnifiedList() || !getUnifiedList().length) return 0;
  const map = getCautionIndex() || buildCautionIndex();
  let hit = 0;
  getUnifiedList().forEach(function (ex) {
    if ((ex.cautions || []).length) { hit++; return; }
    let ca = map.get(ex.id);
    if (!ca) {
      const ids = ex._aliasIds || [];
      for (let i = 0; i < ids.length; i++) { ca = map.get(ids[i]); if (ca) break; }
    }
    if (!ca) {
      const en = ex.name && ex.name.en;
      if (en) ca = map.get('n:' + normaliseName(en));
    }
    if (ca && ca.length) { ex.cautions = ca.slice(); hit++; }
  });
  return hit;
}

export function loadLibrary() {
  // بتظهر فورًا بالعربي أو الإنجليزي حسب لغة الموقع الحالية
  rebuildLibraryFilters();
  getLibMessage().textContent = '';
  renderLibrary();
  // نجيب صور المكتبات (لو اتضافت) ونعيد الرسم لما توصل
  ensureLibraryImagesLoaded().then(function () {
    if (!libraryScreen.classList.contains('hidden')) renderLibrary();
  });
  /* الكتالوج الموحّد الأول. لو نجح، مش بنحمّل الفهرس القديم ولا free-exercise-db،
     لأن الاتنين كانوا بيضيفوا نسخ مكررة أجنبية فوق المكتبة العربية. */
  loadUnifiedLibrary().then(function (ok) {
    if (ok) {
      /* تحذيرات الإصابات بتيجي من ملف الفهرس مباشرة — مش بنحمّل المكتبة
         القديمة كلها ولا بنستدعي ensureExtraLibrary. */
      loadCautionIndex().then(function () {
        applyUnifiedCautions();
        if (!libraryScreen.classList.contains('hidden')) { rebuildLibraryFilters(); renderLibrary(); }
      });
      if (!libraryScreen.classList.contains('hidden')) { rebuildLibraryFilters(); renderLibrary(); }
      return;
    }
  // الفهرس الموسّع (+٧٠٠ تمرين بالعربي ورسومهم) — أول ما يوصل نعيد الرسم
  ensureExtraLibrary().then(function () {
    if (!libraryScreen.classList.contains('hidden')) {
      rebuildLibraryFilters();
      renderLibrary();
    }
  });
  // وبعدين نضم المكتبة الكبيرة بصورها فوقها
  ensureRemoteLibrary();
  });
}

const CATEGORY_ICON_DEFAULT = '<circle cx="12" cy="12" r="8"></circle>';

/* ---------- صور ADAM (رياضات / أدوات / تصنيفات / أقسام) ---------- */
const ADAM_IMG_KEYS = {"sp":["archery","badminton","baseball","beach_volley","bjj","bodybuilding","bowling","calisthenics","cheerleading","climbing","cricket","crossfit","dance","diving","equestrian","fencing","freediving","futsal","golf","handball","high_jump","hockey","hurdles","hyrox","ice_skating","javelin","judo","karate","kickboxing","kids_sports","kitesurf","kungfu","long_jump","marathon","middle_dist","mma","muaythai","padel","para_sports","parkour","pilates","powerlifting","rugby","shooting","shot_put","skating","skiing","snooker","sprint","squash","strongman","surfing","table_tennis","taekwondo","trail_running","triathlon","walking","water_polo","weightlifting","wrestling","wushu","yoga"],"cat":["agility","athletic","conditioning","core","crossfit","functional","mobility","plyometrics","rehab","speed","strength","tactical","testing","track","warmup"],"eq":["assaultbike","balanceboard","bands","barbell","battlerope","bench","bike","bodyonly","bosu","box","cable","cones","discs","dumbbell","exerciseball","ezcurlbar","foamroll","hurdles","jumprope","kettlebells","ladder","landmine","machine","medicineball","miniband","parachute","plate","pullupbar","rings","rower","sandbag","skierg","sled","smithmachine","step","suspension","treadmill","wall","wallball","weightvest"],"sec":["cardio","flexibility","main","mobility","warmup"],"mv":["bench","curl"]};

/* بيرجّع رابط الصورة لو موجودة، وإلا null (من غير صورة مكسورة) */
function adamImgUrl(kind, key) {
  const list = ADAM_IMG_KEYS[kind];
  const k = String(key || '').toLowerCase().replace(/[\s-]+/g, '');
  const hit = list && list.find(function (x) { return x.replace(/_/g, '') === k.replace(/_/g, ''); });
  return hit ? 'adam-images/ad-' + kind + '-' + hit + '.jpg' : null;
}

/* صورة لكل نوع رياضة، وللرياضات اللي ملهاش صورة بنستخدم صورة نوعها */
const SPORT_GROUP_IMG = { none: 'cat-functional', endurance: 'sp-marathon', team: 'sp-futsal', racket: 'sp-padel', combat: 'sp-kickboxing', strength: 'sp-powerlifting', athletics: 'sp-sprint', water: 'sp-water_polo', gymnastic: 'sp-calisthenics', winter: 'sp-skiing', other: 'sp-parkour' };

export function sportGroupPhotoUrl(group) {
  return SPORT_GROUP_IMG[group] ? 'adam-images/ad-' + SPORT_GROUP_IMG[group] + '.jpg' : null;
}

export function sportPhotoUrl(id) {
  const sp = SPORTS.filter(function (x) { return x.id === id; })[0];
  return adamImgUrl('sp', id) || (sp ? sportGroupPhotoUrl(sp.group) : null);
}

export function photoTag(url, cls) {
  return url ? '<img class="' + cls + '" src="' + url + '" alt="" loading="lazy" onerror="this.remove()">' : '';
}

export function adamImgEl(kind, key, cls) {
  const url = adamImgUrl(kind, key);
  if (!url) return null;
  const img = document.createElement('img');
  img.src = url;
  img.alt = '';
  img.loading = 'lazy';
  img.decoding = 'async';
  img.className = cls || 'adam-photo';
  return img;
}

/* شريط أدوات بالصور فوق الفلاتر: بيضيف على القايمة مش بيشيلها. الأدوات اللي ليها صورة بس */
/* صور العضلات (من خريطة العضلات بتاعت ADAM — muscle-map/chips) */
const MUSCLE_CHIP_IMGS = ['chest', 'shoulders', 'biceps', 'forearms', 'neck', 'abdominals', 'quadriceps', 'adductors', 'abductors', 'triceps', 'traps', 'lats', 'middle-back', 'lower-back', 'glutes', 'hamstrings', 'calves'];

export function renderMuscleStrip(muscles) {
  let strip = document.getElementById('lib-mu-strip');
  if (!strip) {
    strip = document.createElement('div');
    strip.id = 'lib-mu-strip';
    strip.className = 'photo-strip';
    const filters = getLibMuscle().closest('.filters');
    if (!filters || !filters.parentNode) return;
    const eq = document.getElementById('lib-eq-strip');
    filters.parentNode.insertBefore(strip, eq || filters);
    getLibMuscle().addEventListener('change', function () { syncMuscleStrip(); });
  }
  strip.innerHTML = '';
  const withImg = muscles.filter(function (k) { return MUSCLE_CHIP_IMGS.indexOf(String(k).replace(/ /g, '-')) !== -1; });
  if (!withImg.length) { strip.classList.add('hidden'); return; }
  strip.classList.remove('hidden');
  withImg.sort(function (a, b) { return MUSCLE_CHIP_IMGS.indexOf(String(a).replace(/ /g, '-')) - MUSCLE_CHIP_IMGS.indexOf(String(b).replace(/ /g, '-')); });
  withImg.forEach(function (key) {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('data-muscle', key);
    b.className = 'ps-item' + (getLibMuscle().value === key ? ' on' : '');
    const img = document.createElement('img');
    img.src = 'muscle-map/chips/' + String(key).replace(/ /g, '-') + '.jpg';
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.className = 'ps-img ps-muscle';
    b.appendChild(img);
    const sp = document.createElement('span');
    sp.textContent = muscleName(key);
    b.appendChild(sp);
    b.addEventListener('click', function () {
      getLibMuscle().value = (getLibMuscle().value === key) ? '' : key;
      resetLibPage();
      renderLibrary();
      syncMuscleStrip();
    });
    strip.appendChild(b);
  });
}

function syncMuscleStrip() {
  const strip = document.getElementById('lib-mu-strip');
  if (!strip) return;
  Array.prototype.forEach.call(strip.children, function (c) {
    c.classList.toggle('on', c.getAttribute('data-muscle') === getLibMuscle().value);
  });
}

export function renderEquipStrip(equipment) {
  let strip = document.getElementById('lib-eq-strip');
  if (!strip) {
    strip = document.createElement('div');
    strip.id = 'lib-eq-strip';
    strip.className = 'photo-strip';
    const filters = getLibEquip().closest('.filters');
    if (!filters || !filters.parentNode) return;
    filters.parentNode.insertBefore(strip, filters);
  }
  strip.innerHTML = '';
  const withImg = equipment.filter(function (k) { return adamImgUrl('eq', k); });
  if (!withImg.length) { strip.classList.add('hidden'); return; }
  strip.classList.remove('hidden');
  withImg.forEach(function (key) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ps-item' + (getLibEquip().value === key ? ' on' : '');
    b.appendChild(adamImgEl('eq', key, 'ps-img'));
    const sp = document.createElement('span');
    sp.textContent = equipName(key);
    b.appendChild(sp);
    b.addEventListener('click', function () {
      getLibEquip().value = (getLibEquip().value === key) ? '' : key;
      resetLibPage();
      renderLibrary();
      Array.prototype.forEach.call(strip.children, function (c) { c.classList.remove('on'); });
      if (getLibEquip().value === key) b.classList.add('on');
    });
    strip.appendChild(b);
  });
}

export function categoryIconSvg(key) {
  const inner = CATEGORY_ICON_PATHS[key] || CATEGORY_ICON_DEFAULT;
  return '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + inner + '</svg>';
}

let libShown;
export function runCatalog1() {
libShown = getLIB_PAGE();
window.__adamLibRender = function () { resetLibPage(); renderLibrary(); };
getLibSearch().addEventListener('input', function () { resetLibPage(); renderLibrary(); });
getLibMuscle().addEventListener('change', function () { resetLibPage(); renderLibrary(); });
getLibEquip().addEventListener('change', function () { resetLibPage(); renderLibrary(); const st = document.getElementById('lib-eq-strip'); if (st) Array.prototype.forEach.call(st.children, function (c) { c.classList.remove('on'); }); });
}

export function resetLibPage() { libShown = getLIB_PAGE(); }

export function renderLibrary() {
  if (!getLibraryData()) return;

  const term = getLibSearch().value.trim();
  const muscle = getLibMuscle().value;
  const equip = getLibEquip().value;
  const category = getActiveCategory();
  const levelSel = document.getElementById('lib-level');
  const level = levelSel ? levelSel.value : '';
  const tokens = term ? libQueryTokens(term) : [];
  const avoid = getLibSafeOnly() ? clientCautionKeys() : [];

  const scored = [];
  /* خريطة العضلات (adam-musclemap.js): لو فيه عضلة مختارة بنعرض تمارينها بس، الأساسية الأول */
  const MMX = window.__adamMM;
  const mmSel = MMX && MMX.sel ? MMX.sel() : '';
  const mmRank = {};
  getLibraryData().forEach(function (exercise, index) {
    prepLibEntry(exercise);
    if (!mmSel && category && exercise._g !== category) return;
    if (!mmSel && getLibActiveSub() && exercise._s !== getLibActiveSub()) return;
    if (mmSel) {
      const r = MMX.rank(exercise.id);
      if (r < 0) return;
      mmRank[exercise.id] = r;
    }
    if (muscle && (exercise.primaryMuscles || []).indexOf(muscle) === -1) return;
    if (equip && exercise.equipment !== equip) return;
    if (level && String(exercise.level || '') !== level) return;
    if (getLibMediaOnly() && !exercise._media && !(exercise.images && exercise.images.length) && !libraryImageFor('exercise_' + exercise.id)) return;
    if (avoid.length && (exercise.cautions || []).some(function (k) { return avoid.indexOf(k) !== -1; })) return;
    let score = 0;
    if (tokens.length) {
      // كل كلمة لازم تلاقي نفسها (أو مرادف ليها) في الاسم أو العضلة أو الأداة
      for (let i = 0; i < tokens.length; i++) {
        const inName = tokens[i].some(function (w) { return exercise._nameN.indexOf(w) !== -1; });
        const inAny = inName || tokens[i].some(function (w) { return exercise._search.indexOf(w) !== -1; });
        if (!inAny) return;
        score += inName ? 10 : 1;
      }
      const q = normAr(term);
      if (exercise._nameN.indexOf(q) === 0) score += 30;
      else if (exercise._nameN.indexOf(q) !== -1) score += 15;
    }
    scored.push({ ex: exercise, score: score, index: index });
  });
  if (mmSel) scored.sort(function (a, b) { return (mmRank[a.ex.id] - mmRank[b.ex.id]) || (b.score - a.score) || (a.index - b.index); });
  else if (tokens.length) scored.sort(function (a, b) { return (b.score - a.score) || (a.index - b.index); });
  const matches = scored.map(function (row) { return row.ex; });

  getLibGrid().innerHTML = '';
  const shown = matches.slice(0, libShown);

  shown.forEach(function (exercise) {
    const card = document.createElement('div');
    card.className = 'ex-card';
    card.setAttribute('data-id', exercise.id);
    if (mmSel && mmRank[exercise.id] === 1) { card.classList.add('mm-sec'); card.setAttribute('data-mm', MMX.label()); }

    const libImageKey = 'exercise_' + exercise.id;
    const libPhoto = libraryImageFor(libImageKey);
    const shot = document.createElement('div');
    shot.className = 'ex-shot';
    const src = libPhoto || exercise._media || ((exercise.images && exercise.images.length) ? IMAGE_BASE + exercise.images[0] : '');

    if (src) {
      const image = document.createElement('img');
      image.src = src;
      image.alt = '';
      image.loading = 'lazy';
      shot.appendChild(image);
      if (!libPhoto && exercise._media && !exercise._webp) shot.classList.add('drawn');
      if (!libPhoto && exercise._frames === 2) {
        const badge = document.createElement('span');
        badge.className = 'anim-badge';
        badge.title = t('exs_animated');
        badge.innerHTML = '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="8 5 19 12 8 19 8 5"></polygon></svg>';
        shot.appendChild(badge);
      }
      if (getLibraryContext() !== 'class' && isFullAdminAccount()) {
        const editBadge = document.createElement('button');
        editBadge.type = 'button';
        editBadge.className = 'photo-edit-badge';
        editBadge.title = t('change_photo');
        editBadge.innerHTML = '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="15" rx="2"></rect><circle cx="8.5" cy="10" r="1.7"></circle><path d="M4 17l5-5 3.5 3.5L16 12l4 5"></path></svg>';
        editBadge.addEventListener('click', function (event) {
          event.stopPropagation();
          pickLibraryImage(libImageKey);
        });
        shot.appendChild(editBadge);
      }
    } else {
      shot.classList.add('no-photo');
      /* الصور بتتغيّر من حساب المالك/الأدمن بس — العميل يشوف الأيقونة من غير دعوة لتغييرها */
      const canEditPhoto = isFullAdminAccount();
      shot.innerHTML = '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="15" rx="2"></rect><circle cx="8.5" cy="10" r="1.7"></circle><path d="M4 17l5-5 3.5 3.5L16 12l4 5"></path></svg>'
        + (canEditPhoto ? '<span>' + t('add_photo_short') + '</span>' : '');
      if (canEditPhoto) {
        shot.addEventListener('click', function (event) {
          event.stopPropagation();
          pickLibraryImage(libImageKey);
        });
      }
    }

    card.appendChild(shot);

    const body = document.createElement('div');
    body.className = 'ex-body';

    const name = document.createElement('div');
    name.className = 'ex-name';
    name.textContent = exerciseLibName(exercise);

    const meta = document.createElement('div');
    meta.className = 'ex-meta';
    const muscles = musclesListText(exercise.primaryMuscles);
    const subText = subName(exercise._g, exercise._s);
    meta.textContent = [muscles || subText, exercise.equipment && exercise.equipment !== 'other' ? equipName(exercise.equipment) : '']
      .filter(Boolean).join(' · ');

    body.appendChild(name);
    body.appendChild(meta);

    if (exercise.level) {
      const lvl = document.createElement('div');
      lvl.className = 'ex-level lvl-' + exercise.level;
      lvl.textContent = libLevelText(exercise.level);
      body.appendChild(lvl);
    }

    card.appendChild(body);

    // "+" إضافة سريعة بالأرقام الافتراضية — والضغط على الكارت نفسه بيفتح التفاصيل
    const quick = document.createElement('button');
    quick.type = 'button';
    quick.className = 'ex-quick-add';
    quick.title = t('quick_add');
    quick.setAttribute('aria-label', t('quick_add'));
    quick.innerHTML = '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>'
      + '<span class="ex-quick-add-label">' + t('quick_add_label') + '</span>';
    quick.addEventListener('click', function (event) {
      event.stopPropagation();
      quickAddLibExercise(exercise);
    });
    body.appendChild(quick);

    card.addEventListener('click', function () {
      openExerciseSheet(exercise);
    });

    getLibGrid().appendChild(card);
  });

  if (matches.length === 0) {
    getLibMessage().textContent = t('no_matches');
  } else if (matches.length > shown.length) {
    getLibMessage().textContent = fill('showing', { a: shown.length, b: matches.length });
  } else {
    getLibMessage().textContent = fill('count_ex', { n: matches.length });
  }

  renderMoreBtn('lib-more-btn', getLibGrid(), matches.length, shown.length, function () {
    libShown += getLIB_PAGE();
    renderLibrary();
  });
}

/*
 * زرار "اعرض المزيد" — بيتحط تحت أي قايمة مقصوصة. بيتشال لوحده
 * لما يخلص الباقي، فمفيش زرار واقف مالوش لازمة
 */
export function renderMoreBtn(id, afterEl, total, shownCount, onMore) {
  const old = document.getElementById(id);
  if (old) old.remove();
  if (total <= shownCount) return;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.id = id;
  btn.className = 'secondary more-btn';
  btn.textContent = fill('show_more_n', { n: Math.min(getLIB_PAGE(), total - shownCount) });
  btn.addEventListener('click', onMore);
  afterEl.parentNode.insertBefore(btn, afterEl.nextSibling);
}

/* ============================ ضغط الصور ============================ */

export function compressImage(file, maxSide, quality) {
  return new Promise(function (resolve, reject) {
    const reader = new FileReader();

    reader.onerror = function () {
      reject(new Error('read failed'));
    };

    reader.onload = function () {
      const image = new Image();

      image.onerror = function () {
        reject(new Error('decode failed'));
      };

      image.onload = function () {
        let width = image.width;
        let height = image.height;

        if (width >= height && width > maxSide) {
          height = Math.round(height * maxSide / width);
          width = maxSide;
        } else if (height > maxSide) {
          width = Math.round(width * maxSide / height);
          height = maxSide;
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const context = canvas.getContext('2d');
        context.fillStyle = '#0e1729';
        context.fillRect(0, 0, width, height);
        context.drawImage(image, 0, 0, width, height);

        let result = canvas.toDataURL('image/jpeg', quality);
        let attempt = quality;
        while (result.length > MAX_STORED_BYTES && attempt > 0.3) {
          attempt = attempt - 0.12;
          result = canvas.toDataURL('image/jpeg', attempt);
        }

        resolve(result);
      };

      image.src = reader.result;
    };

    reader.readAsDataURL(file);
  });
}

export let clientRehabPanel;
export function runCatalog2() {
clientRehabPanel = document.getElementById('client-rehab');
}

let clientTabs;
export let clientHomePanel;
export function runCatalog3() {
clientTabs = document.getElementById('client-tabs');
clientHomePanel = document.getElementById('client-home');
}

export let homeTiles;
export function runCatalog4() {
homeTiles = document.getElementById('home-tiles');
}

export let ctabConsult;
export function runCatalog5() {
ctabConsult = document.getElementById('ctab-consult');
}

/* رجوع عادي (زي باقي الشاشات) فوق كل قسم من أقسام العميل */
const SECTION_TITLES = { 'client-training': 'sec_training', 'client-nutrition': 'sec_nutrition', 'client-rehab': 'sec_rehab' };

export function ensureClientBackBars() {
  const old = document.getElementById('client-back-fab');
  if (old) old.remove();
  document.querySelectorAll('.cp-back').forEach(function (n) { n.remove(); });
  ['client-training', 'client-nutrition', 'client-classes', 'client-activity', 'client-physio', 'client-rehab', 'client-consult', 'client-store'].forEach(function (id) {
    const panel = document.getElementById(id);
    if (!panel) return;
    let bar = panel.querySelector(':scope > .cp-back-link');
    if (!bar) {
      bar = document.createElement('button');
      bar.type = 'button';
      bar.className = 'link cp-back-link';
      bar.addEventListener('click', function () { setClientMode('home'); });
      panel.insertBefore(bar, panel.firstChild);
    }
    bar.textContent = '\u2039 ' + t('back_generic');
    /* تصميم C: عنوان القسم جنب زر الرجوع */
    const titleKey = SECTION_TITLES[id];
    if (!titleKey) return;
    let title = panel.querySelector(':scope > .sec-title');
    if (!title) {
      title = document.createElement('h2');
      title.className = 'sec-title';
      const own = panel.querySelector(':scope > .own-link');
      panel.insertBefore(title, (own || bar).nextSibling);
    }
    title.textContent = t(titleKey);
  });
}

export function runCatalog6() {
ensureClientBackBars();
getCtabTraining().addEventListener('click', function () {
  setClientMode('training');
});
getCtabRehab().addEventListener('click', function () {
  setClientMode('rehab');
  showClientRehab();
});
ctabNutrition.addEventListener('click', function () {
  setClientMode('nutrition');
  showClientNutrition();
});
ctabActivity.addEventListener('click', function () {
  setClientMode('activity');
  showClientActivity();
});
ctabClasses.addEventListener('click', function () {
  setClientMode('classes');
  showClientClasses();
});
ctabStore.addEventListener('click', function () {
  setClientMode('store');
  showClientStore();
});
ctabConsult.addEventListener('click', function () {
  setClientMode('consult');
  loadClientConsult();
});
}

/* الأقسام اللي بتفتح من مربعات الرئيسية (المتجر، الاستشارة، نشاطي، الكلاس، العلاج الطبيعي)
   كان فيها زرارين «رجوع» فوق بعض. كفاية «رجوع» واحد من ensureClientBackBars اللي بيرجّع للرئيسية. */


/* ============================================================
   شاشة العميل كأبليكيشن
   قبل كده كان فوق الشاشة سبع تابات، وتحتها شريط عايم بسبع زراير
   تانية — أربعتاشر باب مفتوح في وش العميل في نفس اللحظة. دلوقتي
   أربع أزرار تحت بس (الرئيسية · تمرين · تغذية · تأهيل)، والباقي
   كله جوه الرئيسية كمربعات. الشريط القديم والعايم سايبينهم مخفيين
   في الصفحة عشان كل الربط القديم يفضل شغال من غير ما نلمسه
   ============================================================ */

/* ---------- معاينة كمدرب (للمالك): واجهة المدرب العادي بدون صلاحيات الإدارة ---------- */
export async function startCoachPreview() {
  if (!isFullAdminAccount()) return;
  let list = [];
  try { list = await window.__adamFb.listCoaches(); } catch (e) { list = []; }
  const ov = document.createElement('div');
  ov.className = 'brand-ov';
  const sheet = document.createElement('div');
  sheet.className = 'brand-sheet';
  ov.appendChild(sheet);
  const h = document.createElement('h3');
  h.textContent = t('cpv_pick');
  sheet.appendChild(h);
  function add(label, sub, email) {
    const row = document.createElement('div');
    row.className = 'brand-li';
    const nm = document.createElement('div');
    nm.className = 'brand-li-t';
    const a = document.createElement('strong');
    a.textContent = label;
    nm.appendChild(a);
    if (sub) { const b = document.createElement('span'); b.textContent = sub; nm.appendChild(b); }
    const bt = document.createElement('button');
    bt.type = 'button';
    bt.className = 'brand-btn';
    bt.textContent = '>';
    row.appendChild(nm);
    row.appendChild(bt);
    row.addEventListener('click', function () { ov.remove(); enterCoachPreview(email); });
    sheet.appendChild(row);
  }
  add(t('cpv_plain'), '', '');
  list.forEach(function (c) { if (c.email !== readCurrentProviderEmail()) add(c.brandName || c.name || c.email, c.email, c.email); });
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'brand-btn ghost';
  close.textContent = t('cpv_exit');
  close.addEventListener('click', function () { ov.remove(); });
  sheet.appendChild(close);
  document.body.appendChild(ov);
}
