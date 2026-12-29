/*
 * بروفايل العميل وإيقاف ردود المساعد الذكي.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من bindProfile() (الدوال get*() بترجّع القيمة الحالية من app.js).
 */
import { doc } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getDoc } from './db-read.js?v=1';
import { openHealthSummary } from './health-summary.js?v=1';
import { SPECIALTIES, specialtyName, specialtyIconSvg } from '../providers.js';

let fill, db, MAX_SOURCE_BYTES, IMAGE_MAX_SIDE, t, fillSportSelect, clientScreen, clientProfileScreen, openProfileEditor, problemText, showScreen, compressImage, iconSvg, sleepQualityName, trainingDaysName, mealsPerDayName, activityName, goalName, obRenderStep, isFullAdminAccount, aiChatAvailable, fetchWelcomeSettings, readLang, readCurrentProviderData, getOnboardingEditMode, readClientEmail, getTRAINING_DAYS_KEYS, getMEALS_PER_DAY_KEYS, getSLEEP_QUALITY_KEYS, getMONTH_NAMES, getACTIVITY_LEVELS, getGOAL_KEYS, getWelcomeSettings;

export function bindProfile(deps) {
  ({ fill, db, MAX_SOURCE_BYTES, IMAGE_MAX_SIDE, t, fillSportSelect, clientScreen, clientProfileScreen, openProfileEditor, problemText, showScreen, compressImage, iconSvg, sleepQualityName, trainingDaysName, mealsPerDayName, activityName, goalName, obRenderStep, isFullAdminAccount, aiChatAvailable, fetchWelcomeSettings, readLang, readCurrentProviderData, getOnboardingEditMode, readClientEmail, getTRAINING_DAYS_KEYS, getMEALS_PER_DAY_KEYS, getSLEEP_QUALITY_KEYS, getMONTH_NAMES, getACTIVITY_LEVELS, getGOAL_KEYS, getWelcomeSettings } = deps);
}

let cpPhoto;
let cpPhotoLabel;
let cpPhotoBox;
let cpPhotoPreview;
export let cpName;
export let cpWeight;
export let cpHeight;
export let cpSport;
export let cpActivity;
export let cpGoal;
export let cpDobDay;
export let cpDobMonth;
export let cpDobYear;
export let cpTrainingDays;
export let cpSleepQuality;
export function runProfile1() {
cpPhoto = document.getElementById('cp-photo');
cpPhotoLabel = document.querySelector('#cp-photo-label span');
cpPhotoBox = document.getElementById('cp-photo-box');
cpPhotoPreview = document.getElementById('cp-photo-preview');
cpName = document.getElementById('cp-name');
cpWeight = document.getElementById('cp-weight');
cpHeight = document.getElementById('cp-height');
cpSport = document.getElementById('cp-sport');
cpActivity = document.getElementById('cp-activity');
cpGoal = document.getElementById('cp-goal');
cpDobDay = document.getElementById('cp-dob-day');
cpDobMonth = document.getElementById('cp-dob-month');
cpDobYear = document.getElementById('cp-dob-year');
cpTrainingDays = document.getElementById('cp-training-days');
cpSleepQuality = document.getElementById('cp-sleep-quality');
}

export let cpSleepTime;
export let cpWakeTime;
export let cpMealsPerDay;
export let cpFirstMealTime;
export let cpLastMealTime;
export let cpMessage;
let cpFullEditBtn;
export let obBackBtn;
export function runProfile2() {
cpSleepTime = document.getElementById('cp-sleep-time');
cpWakeTime = document.getElementById('cp-wake-time');
cpMealsPerDay = document.getElementById('cp-meals-per-day');
cpFirstMealTime = document.getElementById('cp-first-meal-time');
cpLastMealTime = document.getElementById('cp-last-meal-time');
cpMessage = document.getElementById('cp-message');
cpPhoto.addEventListener('change', async function () {
  const file = cpPhoto.files[0];
  if (!file) return;

  if (file.size > MAX_SOURCE_BYTES) {
    cpMessage.textContent = t('image_too_big');
    cpPhoto.value = '';
    return;
  }

  cpMessage.textContent = t('preparing_image');
  try {
    cpPickedImage = await compressImage(file, IMAGE_MAX_SIDE, 0.7);
    cpPhotoPreview.src = cpPickedImage;
    cpPhotoBox.classList.remove('hidden');
    cpPhotoLabel.textContent = t('image_chosen');
    cpMessage.textContent = '';
  } catch (error) {
    cpMessage.textContent = t('image_failed');
  }
});
document.getElementById('cp-photo-remove').addEventListener('click', function () {
  cpPickedImage = '';
  cpPhoto.value = '';
  cpPhotoPreview.removeAttribute('src');
  cpPhotoBox.classList.add('hidden');
  cpPhotoLabel.textContent = t('choose_photo');
});
cpFullEditBtn = document.getElementById('cp-full-edit-btn');
if (cpFullEditBtn) cpFullEditBtn.addEventListener('click', openProfileEditor);
obBackBtn = document.getElementById('ob-back-btn');
}

export let cpPickedImage = '';

function fillGenericSelect(select, keys, nameFn, placeholderKey) {
  if (!select) return;
  const keep = select.value;
  select.innerHTML = '';
  const none = document.createElement('option');
  none.value = '';
  none.textContent = t(placeholderKey);
  select.appendChild(none);
  keys.forEach(function (key) {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = nameFn(key);
    select.appendChild(option);
  });
  select.value = keep;
}

export function fillClientProfileSelects() {
  fillSportSelect(cpSport, true);
  fillGenericSelect(cpActivity, getACTIVITY_LEVELS(), activityName, 'pick_activity');
  fillGenericSelect(cpGoal, getGOAL_KEYS(), goalName, 'pick_goal');
  fillGenericSelect(cpTrainingDays, getTRAINING_DAYS_KEYS(), trainingDaysName, 'pick_training_days');
  fillGenericSelect(cpSleepQuality, getSLEEP_QUALITY_KEYS(), sleepQualityName, 'pick_sleep_quality');
  fillGenericSelect(cpMealsPerDay, getMEALS_PER_DAY_KEYS(), mealsPerDayName, 'pick_meals_per_day');
  fillCpDobSelects();
}

// نفس منطق fillDobSelects بالظبط بس على صناديق اختيار بروفايل العميل
// (cp-dob-*) بدل صناديق شاشة التعريف الأولى (ob-dob-*)
function fillCpDobSelects() {
  const keepDay = cpDobDay.value;
  const keepMonth = cpDobMonth.value;
  const keepYear = cpDobYear.value;

  cpDobDay.innerHTML = '';
  const dayNone = document.createElement('option');
  dayNone.value = '';
  dayNone.textContent = t('dob_day');
  cpDobDay.appendChild(dayNone);
  for (let day = 1; day <= 31; day++) {
    const option = document.createElement('option');
    option.value = day;
    option.textContent = day;
    cpDobDay.appendChild(option);
  }
  cpDobDay.value = keepDay;

  cpDobMonth.innerHTML = '';
  const monthNone = document.createElement('option');
  monthNone.value = '';
  monthNone.textContent = t('dob_month');
  cpDobMonth.appendChild(monthNone);
  getMONTH_NAMES()[readLang()].forEach(function (name, index) {
    const option = document.createElement('option');
    option.value = index + 1;
    option.textContent = name;
    cpDobMonth.appendChild(option);
  });
  cpDobMonth.value = keepMonth;

  cpDobYear.innerHTML = '';
  const yearNone = document.createElement('option');
  yearNone.value = '';
  yearNone.textContent = t('dob_year');
  cpDobYear.appendChild(yearNone);
  const nowYear = new Date().getFullYear();
  for (let year = nowYear - 10; year >= nowYear - 90; year--) {
    const option = document.createElement('option');
    option.value = year;
    option.textContent = year;
    cpDobYear.appendChild(option);
  }
  cpDobYear.value = keepYear;
}

async function openClientProfile() {
  showScreen(clientProfileScreen);
  cpMessage.textContent = t('loading');
  fillClientProfileSelects();
  try {
    const clientDoc = await getDoc(doc(db, 'clients', readClientEmail()));
    const data = clientDoc.exists() ? clientDoc.data() : {};
    healthSummaryLabel();
    cpAiFill(data);
    cpName.value = data.name || '';
    document.getElementById('cp-email').value = readClientEmail();
    const phoneParts = String(data.phone || '').match(/^(\+\d+)\s*(.*)$/);
    const codeSel = document.getElementById('cp-phone-code');
    if (phoneParts && [].some.call(codeSel.options, (o) => o.value === phoneParts[1])) codeSel.value = phoneParts[1];
    document.getElementById('cp-phone').value = phoneParts ? phoneParts[2] : (data.phone || '');
    document.getElementById('cp-city').value = data.city || '';
    document.getElementById('cp-phone-hint').textContent = '';
    cpWeight.value = data.weight || '';
    cpHeight.value = data.height || '';
    cpSport.value = data.sport || '';
    cpActivity.value = data.activity || '';
    cpGoal.value = data.goal || '';
    cpDobDay.value = (data.dob && data.dob.day) || '';
    cpDobMonth.value = (data.dob && data.dob.month) || '';
    cpDobYear.value = (data.dob && data.dob.year) || '';
    cpTrainingDays.value = data.trainingDaysPref || '';
    cpSleepTime.value = data.sleepTime || '';
    cpSleepQuality.value = data.sleepQuality || '';
    cpWakeTime.value = data.wakeTime || '';
    cpMealsPerDay.value = data.mealsPerDay || '';
    cpFirstMealTime.value = data.firstMealTime || '';
    cpLastMealTime.value = data.lastMealTime || '';
    cpPickedImage = data.photo || '';
    if (data.photo) {
      cpPhotoPreview.src = data.photo;
      cpPhotoBox.classList.remove('hidden');
      cpPhotoLabel.textContent = t('image_chosen');
    } else {
      cpPhotoPreview.removeAttribute('src');
      cpPhotoBox.classList.add('hidden');
      cpPhotoLabel.textContent = t('choose_photo');
    }
    cpMessage.textContent = '';
    profileSummary(data).catch(function () {});
  } catch (error) {
    cpMessage.textContent = problemText(error);
  }
}

/* شاشة 210: ملخص «ملفي» فوق نموذج التعديل. كل رقم من بيانات العميل، واللي مش مسجّل مابيظهرش. */
async function profileSummary(data) {
  let box = document.getElementById('cp-summary');
  if (!box) {
    box = document.createElement('div');
    box.id = 'cp-summary';
    clientProfileScreen.querySelector('[data-t="client_profile_hint"]').after(box);
  }
  box.innerHTML = '';
  const email = readClientEmail();
  const read = function (coll) { return getDoc(doc(db, coll, email)).then(function (s) { return s.exists() ? s.data() : {}; }, function () { return {}; }); };
  const extra = await Promise.all([read('progress'), read('nutrition')]);
  if (readClientEmail() !== email) return;
  const make = function (tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const who = make('div', 'sq-grow');
  const pic = make('img');
  pic.src = data.photo || 'assets/c/me-avatar.webp';
  pic.alt = '';
  const text = make('span');
  const year = Number(data.dob && data.dob.year);
  const age = year > 1900 ? new Date().getFullYear() - year : 0;
  text.append(make('b', '', data.name || ''), make('small', '', age ? fill('cp_age', { n: age }) : ''));
  who.append(pic, text);
  box.appendChild(who);

  const w = Number(data.weight), h = Number(data.height) / 100;
  const kcal = Number(extra[1].targets && extra[1].targets.kcal);
  const done = ((extra[0].history || []).length);
  const top = [];
  if (w && h) top.push([(w / (h * h)).toFixed(1), t('cp_bmi')]);
  if (kcal) top.push([String(Math.round(kcal)), t('cp_kcal')]);
  if (done) top.push([String(done), t('cp_done')]);
  if (top.length) {
    const tiles = make('div', 'sq-tiles');
    top.forEach(function (c) { const cell = make('div'); cell.append(make('b', '', c[0]), make('span', '', c[1])); tiles.appendChild(cell); });
    box.appendChild(tiles);
  }

  const cells = [];
  if (w) cells.push([t('cp_weight'), w + ' ' + t('cp_kg')]);
  if (h) cells.push([t('cp_height'), Math.round(h * 100) + ' ' + t('cp_cm')]);
  if (data.city) cells.push([t('cp_city_label'), data.city]);
  const since = String(data.trialStartedAt || data.createdAt || '').slice(0, 10);
  if (since) cells.push([t('cp_since'), new Date(since + 'T12:00:00').toLocaleDateString(document.documentElement.lang === 'en' ? 'en-GB' : 'ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' })]);
  if (data.goal) cells.push([t('cp_goal'), goalName(data.goal)]);
  if (data.trainingDaysPref) cells.push([t('cp_days'), trainingDaysName(data.trainingDaysPref)]);
  if (data.painFlag === true || data.painFlag === false) cells.push([t('cp_health'), data.painFlag ? (data.painNote || t('cp_pain')) : t('cp_nothing')]);
  if (cells.length) {
    box.appendChild(make('h3', 'cp-h', t('cp_data')));
    const grid = make('div', 'cp-grid');
    cells.forEach(function (c) { const cell = make('div'); cell.append(make('span', '', c[0]), make('b', '', c[1])); grid.appendChild(cell); });
    box.appendChild(grid);
  }

  const row = function (title, sub, img, targetId) {
    const b = make('button', 'sq-grow');
    b.type = 'button';
    const i = make('img'); i.src = img; i.alt = '';
    const s = make('span'); s.append(make('b', '', title), make('small', '', sub));
    b.append(i, s);
    b.addEventListener('click', function () { const x = document.getElementById(targetId); if (x) x.click(); });
    box.appendChild(b);
  };
  const settings = document.getElementById('client-account-open');
  if (settings && !settings.classList.contains('hidden')) {
    row(t('cp_settings'), t('cp_settings_sub'), 'assets/c/pts-r-coach.webp', 'client-account-open');
    settings.classList.add('cp-dup'); /* الصف اللي فوق بيفتح نفس الشاشة */
  }
  row(t('logout'), '', 'assets/c/ex-coach.webp', 'logout-btn');
  box.appendChild(make('h3', 'cp-h', t('cp_edit')));
}

/* شكل الشاشة بيتغيّر حسب: تسجيل جديد ولا تعديل */
export function applyOnboardingMode() {
  const back = document.getElementById('ob-back-btn');
  const next = document.getElementById('ob-next-btn');
  const screen = document.getElementById('onboarding-screen');
  if (screen) screen.dataset.edit = getOnboardingEditMode() ? '1' : '';
  if (back) back.classList.toggle('hidden', !getOnboardingEditMode());
  if (next) next.textContent = getOnboardingEditMode() ? t('save_profile_btn') : t('next_btn');
  obRenderStep();
}

let cpAiBox;
export let cpAiOn;
export function runProfile3() {
document.getElementById('open-client-profile-btn').addEventListener('click', openClientProfile);
/* ---------- إيقاف ردود المساعد الذكي (اختيار العميل، من v6) ---------- */
cpAiBox = document.getElementById('cp-ai-box');
cpAiOn = document.getElementById('cp-ai-on');
document.getElementById('client-health-summary').addEventListener('click', function () {
  openHealthSummary(db, readClientEmail(), document.getElementById('cp-name').value.trim(), readLang());
});
}

/* نص الزر بيتحدّث مع فتح الشاشة حسب اللغة */
function healthSummaryLabel() {
  const b = document.getElementById('client-health-summary');
  if (b) b.textContent = readLang() === 'en' ? 'Health summary for your doctor (PDF)' : 'ملخص صحي لطبيبك (PDF)';
}

async function cpAiFill(data) {
  if (!cpAiBox || !cpAiOn) return;
  cpAiOn.checked = !(data && data.aiChatOff === true);
  cpAiBox.classList.add('hidden');
  /* لو الإدارة ما فعّلتش المساعد أصلًا مفيش داعي نعرض الاختيار */
  if (!getWelcomeSettings()) { try { await fetchWelcomeSettings(); } catch (e) { /* تجاهل */ } }
  cpAiBox.classList.toggle('hidden', !aiChatAvailable());
}

export function runProfile4() {
document.getElementById('client-profile-back-btn').addEventListener('click', function () {
  showScreen(clientScreen);
});
}

// بترجع قايمة تخصصات أي مستند متخصص (provider أو providerApplication) —
// بتدعم الشكل الجديد (specialties: []) وبترجع للقديم (specialty: '') لو مفيش
export function providerSpecialties(data) {
  if (data && Array.isArray(data.specialties) && data.specialties.length) return data.specialties.slice();
  if (data && data.specialty) return [data.specialty];
  return [];
}

// عرض/إجراء بيحتاج "هل عند المتخصص القدرة دي؟" على أي حد من تخصصاته
export function specialtiesHaveFlag(specialties, flag) {
  return specialties.some(function (key) {
    return !!(SPECIALTIES[key] && SPECIALTIES[key][flag]);
  });
}

/*
 * ============ اعتماد التخصصات ============
 * المتخصص بيختار تخصصاته بنفسه، بس التخصص مايشتغلش غير لما صاحب
 * المنصة يوافق عليه. يعني حد قال "أنا أخصائي تغذية" مايعرفش يكتب
 * برنامج غذائي لحد ما الموافقة تتم. التخصصات المعتمدة في
 * specialties، واللي مستنية في pendingSpecialties.
 */
export function providerPendingSpecialties(data) {
  if (data && Array.isArray(data.pendingSpecialties)) return data.pendingSpecialties.slice();
  return [];
}

/*
 * ============ نطاق الصلاحيات ============
 * كل تخصص معتمد بيفتح أقسام معيّنة (scopes) من برنامج العميل:
 * مدرب → تمرين، أخصائي تغذية → تغذية، أخصائي تأهيل → تأهيل وتمرين...
 * صاحب المنصة والفريق الإداري بيشوفوا كل حاجة من غير أي قيد.
 */
const ALL_SCOPES = ['training', 'rehab', 'physio', 'nutrition', 'consult'];

export function approvedScopes() {
  if (isFullAdminAccount()) return ALL_SCOPES.slice();
  const specs = providerSpecialties(readCurrentProviderData());
  const scopes = [];
  specs.forEach(function (key) {
    ((SPECIALTIES[key] && SPECIALTIES[key].scopes) || []).forEach(function (scope) {
      if (scopes.indexOf(scope) === -1) scopes.push(scope);
    });
  });
  return scopes;
}

export function libraryLabel(key) {
  return t('lib_access_' + key);
}

export function libraryOpenFor(data, key) {
  const access = data && data.libraryAccess;
  if (!access) return true;
  return access[key] !== false;
}

export function libraryOpen(key) {
  if (isFullAdminAccount()) return true;
  return libraryOpenFor(readCurrentProviderData(), key);
}

/* بتقفل زرار مكتبة مقفولة وتوضّح السبب بدل ما تختفي من غير تفسير */
/*
 * بتتنادى قبل فتح أي مكتبة. لو مقفولة بترجّع false وتكتب رسالة
 * للمتخصص بدل ما الشاشة تفتح فاضية أو من غير تفسير.
 */
export function guardLibrary(key, messageEl) {
  if (libraryOpen(key)) return true;
  if (messageEl) messageEl.textContent = t('lib_locked_msg');
  return false;
}

export function applyLibraryLock(button, key) {
  if (!button) return;
  const open = libraryOpen(key);
  button.disabled = !open;
  button.classList.toggle('locked-btn', !open);
  button.title = open ? '' : t('lib_locked_hint');
}

/*
 * lockedKeys = تخصصات مقفولة مايتشالوش (بتتبعت لصاحب المنصة عشان
 * "مدرب" يفضل مختار دايمًا فمايفقدش صلاحياته وقائمة عملائه بالغلط).
 * بتفضل ظاهرة ومعلّمة بس مش قابلة لإلغاء التحديد.
 */
export function fillSpecialtyCheckboxes(container, selected, lockedKeys) {
  if (!container) return;
  const sel = selected || [];
  const locked = lockedKeys || [];
  container.innerHTML = '';
  Object.keys(SPECIALTIES).forEach(function (key) {
    const isLocked = locked.indexOf(key) !== -1;
    const label = document.createElement('label');
    label.className = 'specialty-check' + (isLocked ? ' specialty-check-locked' : '');
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.value = key;
    input.checked = isLocked || sel.indexOf(key) !== -1;
    if (isLocked) {
      input.disabled = true;
      label.title = t('specialty_locked_hint');
    }
    label.appendChild(input);
    const iconWrap = document.createElement('span');
    iconWrap.className = 'specialty-chip-icon';
    iconWrap.innerHTML = specialtyIconSvg(key);
    label.appendChild(iconWrap);
    const span = document.createElement('span');
    span.textContent = specialtyName(key, readLang());
    label.appendChild(span);
    if (isLocked) {
      const lock = document.createElement('span');
      lock.className = 'specialty-lock';
      lock.appendChild(iconSvg('lock', 'ui-icon'));
      label.appendChild(lock);
    }
    container.appendChild(label);
  });
}

export function readSpecialtyCheckboxes(container) {
  if (!container) return [];
  // :checked بتشمل المقفولة كمان (disabled) وده المطلوب — التخصص
  // المقفول جزء من تخصصات الحساب فعلاً مش مجرد شكل
  return Array.prototype.slice.call(container.querySelectorAll('input[type="checkbox"]:checked')).map(function (input) {
    return input.value;
  });
}

// نص/أيقونات معروضة لمجموعة تخصصات (بدل تخصص واحد) — بيقبل سترينج واحد كمان
// عشان الأماكن اللي لسه بتبعت قيمة قديمة
export function setSpecialtyLabel(el, specialtyOrList, text) {
  const list = Array.isArray(specialtyOrList) ? specialtyOrList : (specialtyOrList ? [specialtyOrList] : []);
  el.innerHTML = '';
  if (!list.length) {
    el.appendChild(document.createTextNode(text || ''));
    return;
  }
  list.forEach(function (key) {
    const icon = document.createElement('span');
    icon.className = 'inline-icon';
    icon.innerHTML = specialtyIconSvg(key);
    el.appendChild(icon);
  });
  el.appendChild(document.createTextNode(' ' + (text || '')));
}

export function specialtyListName(list) {
  return (list || []).map(function (key) { return specialtyName(key, readLang()); }).join('\u060C ');
}

/*
 * بترسم التخصصات كخانات (chips) جنب بعض بدل سطر نص واحد.
 * كل تخصص بيطلع في خانة لوحده بأيقونته، فالمدرب اللي عنده أكتر من
 * تخصص (مدرب + أخصائي تأهيل + أخصائي تغذية) يبان واضح إنه كده.
 * extra = خانة زيادة اختيارية (زي "الفريق الإداري").
 */
export function renderSpecialtyChips(target, list, extra) {
  if (!target) return;
  target.innerHTML = '';
  target.classList.add('specialty-chips');
  (list || []).forEach(function (key) {
    const chip = document.createElement('span');
    chip.className = 'specialty-chip';
    const iconSpan = document.createElement('span');
    iconSpan.className = 'specialty-chip-icon';
    iconSpan.innerHTML = specialtyIconSvg(key);
    chip.appendChild(iconSpan);
    chip.appendChild(document.createTextNode(specialtyName(key, readLang())));
    target.appendChild(chip);
  });
  if (extra) {
    const chip = document.createElement('span');
    chip.className = 'specialty-chip specialty-chip-admin';
    chip.textContent = extra;
    target.appendChild(chip);
  }
}
