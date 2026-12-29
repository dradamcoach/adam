/*
 * استمارة البيانات والحالات الصحية.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من bindIntake() (الدوال get*() بترجّع القيمة الحالية من app.js).
 */
import { doc, collection, getDocs, query, where, orderBy, limit } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getDoc } from './db-read.js?v=1';
import { COACH_EMAIL } from '../firebase-config.js';
import { HEALTH_CONDITIONS, PREGNANCY, POSTPARTUM, CYCLE_PHASES, CYCLE_ORDER } from '../health-conditions.js?v=4';
import { SPORTS, SPORT_GROUPS } from '../sports.js';
import { specialtyClears } from '../providers.js';
import { todayStamp, daysAgo, PHONE_COUNTRY_CODES, PHONE_RULES, PHONE_RULE_DEFAULT, validatePhone, blankHealth } from './shapes.js?v=2';
import { UI_ICONS, ONB_ART, bodyTypeArt } from './art.js?v=4';

let setDoc, updateDoc, db, t, fill, setStatusMessage, sportName, sportGroupIconSvg, clientsScreen, clearanceScreen, onboardingScreen, onboardingMessage, obPhoto, obName, obGender, obDobDay, obDobMonth, obDobYear, obGuardianToggle, obWeight, obHeight, obActivity, obSport, obSportRows, obSportRowsLabel, providerSpecialties, problemText, showScreen, renderCoachTiles, sportGroupPhotoUrl, sportPhotoUrl, photoTag, piTag, onbArtUrl, onbTag, iconSvg, renderChoiceRows, renderChoiceDial, renderScheduleRows, renderChosenSports, resetObPhoto, updateObProgress, obGoStep, wireHealthStep, wireCycleStep, clearanceCard, renderReferrerRow, mailBase, hideTestProviderFromMe, isFullAdminAccount, notify, readLang, getObSports, getObGoals, getObSchedule, getObPhone, getObPhoneCode, getObGoal, getObFocusChips, getObWorkNature, getObActivityRows, getObWorkNatureRows, getObTrainingDays, getObTrainingDaysRows, getObSleepQuality, getObSleepHours, getObSleepHoursRows, getObSleepBlocks, getObSleepBlocksRows, getObSleepQualityRows, getObMealsPerDay, getObMealsPerDayRows, getObPainFlag, getObPainNote, readCurrentProviderEmail, readCurrentProviderData, getOnboardingEditMode, getOB_STEP_COUNT, getObStep, getObFocus, readClientEmail, getIOS_APP, getCHECK_ICON, getTRAINING_DAYS_KEYS, getMEALS_PER_DAY_KEYS, getSLEEP_QUALITY_KEYS, getSLEEP_QUALITY_ICONS, getMONTH_NAMES, getACTIVITY_LEVELS, getGOAL_KEYS, getSelectedSportGroup, getClientHealth;

export function bindIntake(deps) {
  ({ setDoc, updateDoc, db, t, fill, setStatusMessage, sportName, sportGroupIconSvg, clientsScreen, clearanceScreen, onboardingScreen, onboardingMessage, obPhoto, obName, obGender, obDobDay, obDobMonth, obDobYear, obGuardianToggle, obWeight, obHeight, obActivity, obSport, obSportRows, obSportRowsLabel, providerSpecialties, problemText, showScreen, renderCoachTiles, sportGroupPhotoUrl, sportPhotoUrl, photoTag, piTag, onbArtUrl, onbTag, iconSvg, renderChoiceRows, renderChoiceDial, renderScheduleRows, renderChosenSports, resetObPhoto, updateObProgress, obGoStep, wireHealthStep, wireCycleStep, clearanceCard, renderReferrerRow, mailBase, hideTestProviderFromMe, isFullAdminAccount, notify, readLang, getObSports, getObGoals, getObSchedule, getObPhone, getObPhoneCode, getObGoal, getObFocusChips, getObWorkNature, getObActivityRows, getObWorkNatureRows, getObTrainingDays, getObTrainingDaysRows, getObSleepQuality, getObSleepHours, getObSleepHoursRows, getObSleepBlocks, getObSleepBlocksRows, getObSleepQualityRows, getObMealsPerDay, getObMealsPerDayRows, getObPainFlag, getObPainNote, readCurrentProviderEmail, readCurrentProviderData, getOnboardingEditMode, getOB_STEP_COUNT, getObStep, getObFocus, readClientEmail, getIOS_APP, getCHECK_ICON, getTRAINING_DAYS_KEYS, getMEALS_PER_DAY_KEYS, getSLEEP_QUALITY_KEYS, getSLEEP_QUALITY_ICONS, getMONTH_NAMES, getACTIVITY_LEVELS, getGOAL_KEYS, getSelectedSportGroup, getClientHealth } = deps);
}

/* ---------- طبيعة الشغل، أيام التمرين، عدد الوجبات — لمرونة الجدول ---------- */

const WORK_NATURE_KEYS = ['desk', 'physical', 'shift', 'student', 'other'];

let WORK_NATURE_ICONS;
export function runIntake1() {
WORK_NATURE_ICONS = {
  desk: onbTag(ONB_ART.work.desk),
  physical: onbTag(ONB_ART.work.physical),
  shift: onbTag(ONB_ART.work.shift),
  student: onbTag(ONB_ART.work.student),
  other: onbTag(ONB_ART.work.other)
};
}

function workNatureName(key) {
  return t('work_nature_' + key);
}

/* أسماء قصيرة زي التصميم في شاشات التسجيل؛ باقي التطبيق بالأسماء الكاملة */
export function obcName(group, fallback) {
  return function (key) {
    const id = 'obc_' + group + '_' + key;
    /* صيغة البنت لو موجودة (متقدمة، طالبة) */
    if (obGender.value === 'female' && t(id + '_f') !== id + '_f') return t(id + '_f');
    const v = t(id);
    return v && v !== id ? v : fallback(key);
  };
}

export function renderWorkNatureRows() {
  renderChoiceRows(getObWorkNatureRows(), WORK_NATURE_KEYS, WORK_NATURE_ICONS, obcName('work', workNatureName), getObWorkNature().value, function (key) {
    getObWorkNature().value = key;
    renderWorkNatureRows();
  }, { grid: true });
}

export function fillWorkNatureSelect() {
  const keep = getObWorkNature().value;
  getObWorkNature().innerHTML = '';
  const none = document.createElement('option');
  none.value = '';
  none.textContent = t('pick_work_nature');
  getObWorkNature().appendChild(none);
  WORK_NATURE_KEYS.forEach(function (key) {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = workNatureName(key);
    getObWorkNature().appendChild(option);
  });
  getObWorkNature().value = keep;
}

function numChoiceIcon(value) {
  return '<span class="choice-num">' + value + '</span>';
}

let TRAINING_DAYS_ICONS;
let MEALS_PER_DAY_ICONS;
export function runIntake2() {
TRAINING_DAYS_ICONS = getTRAINING_DAYS_KEYS().reduce(function (map, key) {
  map[key] = numChoiceIcon(key);
  return map;
}, {});
/* أطباق فيها أكل حقيقي بدل الرقم — والرقم باقي fallback لو الصورة مش موجودة */
MEALS_PER_DAY_ICONS = getMEALS_PER_DAY_KEYS().reduce(function (map, key) {
  map[key] = ONB_ART.meals[key] ? onbTag(ONB_ART.meals[key]) : numChoiceIcon(key);
  return map;
}, {});
}

/*
 * عدد ساعات النوم وعدد مرّاته. مهم إن الاتنين منفصلين: ٧ ساعات
 * على مرة واحدة غير ٧ ساعات على تلات مرات — الاستشفاء مختلف،
 * والناس اللي بتشتغل ورديات أو بتاخد قيلولة بعد الضهر كتير
 */
const SLEEP_HOURS_KEYS = ['lt5', '5_6', '6_7', '7_8', '8_9', 'gt9'];

const SLEEP_BLOCKS_KEYS = ['1', '2', '3plus'];

export function sleepHoursName(key) { return t('sleep_h_' + key); }

export function sleepBlocksName(key) { return t('sleep_b_' + key); }

export function renderSleepHoursRows() {
  if (!getObSleepHoursRows()) return;
  const icons = {};
  SLEEP_HOURS_KEYS.forEach(function (k) {
    icons[k] = ONB_ART.sleepHours[k] ? onbTag(ONB_ART.sleepHours[k]) : piTag('sleep_short');
  });
  renderChoiceRows(getObSleepHoursRows(), SLEEP_HOURS_KEYS, icons, obcName('hrs', sleepHoursName), getObSleepHours().value, function (key) {
    getObSleepHours().value = key;
    renderSleepHoursRows();
    updateObProgress();
  }, { grid: true });
}

export function renderSleepBlocksRows() {
  if (!getObSleepBlocksRows()) return;
  const icons = {};
  SLEEP_BLOCKS_KEYS.forEach(function (k) {
    icons[k] = ONB_ART.sleepBlocks[k] ? onbTag(ONB_ART.sleepBlocks[k]) : piTag('sleep_broken');
  });
  renderChoiceRows(getObSleepBlocksRows(), SLEEP_BLOCKS_KEYS, icons, obcName('blk', sleepBlocksName), getObSleepBlocks().value, function (key) {
    getObSleepBlocks().value = key;
    renderSleepBlocksRows();
    updateObProgress();
  }, { grid: true });
}

export function fillSleepExtraSelects() {
  [[getObSleepHours(), SLEEP_HOURS_KEYS, sleepHoursName], [getObSleepBlocks(), SLEEP_BLOCKS_KEYS, sleepBlocksName]]
    .forEach(function (row) {
      const el = row[0];
      if (!el) return;
      const keep = el.value;
      el.innerHTML = '';
      row[1].forEach(function (key) {
        const option = document.createElement('option');
        option.value = key;
        option.textContent = row[2](key);
        el.appendChild(option);
      });
      el.value = keep;
    });
  renderSleepHoursRows();
  renderSleepBlocksRows();
}

export function sleepQualityName(key) {
  return t('sleep_q_' + key);
}

export function renderSleepQualityRows() {
  if (!getObSleepQualityRows()) return;
  renderChoiceRows(getObSleepQualityRows(), getSLEEP_QUALITY_KEYS(), getSLEEP_QUALITY_ICONS(), obcName('slq', sleepQualityName), getObSleepQuality().value, function (key) {
    getObSleepQuality().value = key;
    renderSleepQualityRows();
    updateObProgress();
  }, { grid: true });
}

export function fillSleepQualitySelect() {
  if (!getObSleepQuality()) return;
  const keep = getObSleepQuality().value;
  getObSleepQuality().innerHTML = '';
  getSLEEP_QUALITY_KEYS().forEach(function (key) {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = sleepQualityName(key);
    getObSleepQuality().appendChild(option);
  });
  getObSleepQuality().value = keep;
  renderSleepQualityRows();
}

/* العربي بيفرّق بين الواحد والاتنين والجمع — "1 أيام" شكلها غلط */
export function trainingDaysName(key) {
  if (key === '1') return t('training_days_one');
  if (key === '2') return t('training_days_two');
  return fill('training_days_count', { n: key });
}

export function mealsPerDayName(key) {
  if (key === '1') return t('meals_per_day_one');
  if (key === '2') return t('meals_per_day_two');
  return fill('meals_per_day_count', { n: key });
}

export function renderTrainingDaysRows() {
  renderChoiceRows(getObTrainingDaysRows(), getTRAINING_DAYS_KEYS(), TRAINING_DAYS_ICONS, obcName('tdays', trainingDaysName), getObTrainingDays().value, function (key) {
    getObTrainingDays().value = key;
    renderTrainingDaysRows();
  });
}

export function fillTrainingDaysSelect() {
  const keep = getObTrainingDays().value;
  getObTrainingDays().innerHTML = '';
  const none = document.createElement('option');
  none.value = '';
  none.textContent = t('pick_training_days');
  getObTrainingDays().appendChild(none);
  getTRAINING_DAYS_KEYS().forEach(function (key) {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = trainingDaysName(key);
    getObTrainingDays().appendChild(option);
  });
  getObTrainingDays().value = keep;
}

/* مواعيد كل وجبة حسب العدد (مراجعة الشاشات 45/46): الأولى والأخيرة لهم خانتين أصلًا،
   واللي بينهم بيظهر هنا. mealTimes = كل المواعيد بالترتيب. */
var obMiddleMeals = [];

export function setObMealTimes(list) {
  obMiddleMeals = Array.isArray(list) && list.length > 2 ? list.slice(1, -1) : [];
}

export function readObMealTimes(first, last) {
  var n = Number(getObMealsPerDay().value) || 0;
  if (n < 3) return [first, last].slice(0, Math.max(n, 0));
  var mid = [];
  for (var i = 0; i < n - 2; i++) mid.push(obMiddleMeals[i] || '');
  return [first].concat(mid, [last]);
}

export function renderMealTimeInputs() {
  var lastBox = document.getElementById('ob-last-meal-time');
  if (!lastBox) return;
  var row = lastBox.closest('.field-with-art');
  if (!row) return;
  var box = document.getElementById('ob-meal-times-list');
  if (!box) {
    box = document.createElement('div');
    box.id = 'ob-meal-times-list';
    box.className = 'ob-meal-times';
  }
  var lastLabel = lastBox.closest('label') || lastBox.parentNode;
  lastLabel.parentNode.insertBefore(box, lastLabel);
  var n = Number(getObMealsPerDay().value) || 0;
  lastLabel.classList.toggle('hidden', n === 1);
  var lastText = lastLabel.querySelector('span');
  if (lastText) lastText.textContent = n >= 2 ? fill('obc_meal_n', { n: n }) : t('ob_last_meal_label');
  box.innerHTML = '';
  for (var i = 0; i < n - 2; i++) {
    (function (i) {
      var block = document.createElement('label');
      block.className = 'obc-field';
      var label = document.createElement('span');
      label.textContent = fill('obc_meal_n', { n: i + 2 });
      var input = document.createElement('input');
      input.type = 'time';
      input.id = 'ob-meal-time-' + (i + 2);
      input.value = obMiddleMeals[i] || '';
      input.addEventListener('input', function () { obMiddleMeals[i] = input.value; });
      block.appendChild(label);
      block.appendChild(input);
      box.appendChild(block);
    })(i);
  }
}

export function renderMealsPerDayRows() {
  renderChoiceRows(getObMealsPerDayRows(), getMEALS_PER_DAY_KEYS(), MEALS_PER_DAY_ICONS, mealsPerDayName, getObMealsPerDay().value, function (key) {
    getObMealsPerDay().value = key;
    renderMealsPerDayRows();
  }, { grid: true });
  renderMealTimeInputs();
}

export function fillMealsPerDaySelect() {
  const keep = getObMealsPerDay().value;
  getObMealsPerDay().innerHTML = '';
  const none = document.createElement('option');
  none.value = '';
  none.textContent = t('pick_meals_per_day');
  getObMealsPerDay().appendChild(none);
  getMEALS_PER_DAY_KEYS().forEach(function (key) {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = mealsPerDayName(key);
    getObMealsPerDay().appendChild(option);
  });
  getObMealsPerDay().value = keep;
}

export function fillDobSelects() {
  const keepDay = obDobDay.value;
  const keepMonth = obDobMonth.value;
  const keepYear = obDobYear.value;

  obDobDay.innerHTML = '';
  const dayNone = document.createElement('option');
  dayNone.value = '';
  dayNone.textContent = t('dob_day');
  obDobDay.appendChild(dayNone);
  for (let day = 1; day <= 31; day++) {
    const option = document.createElement('option');
    option.value = day;
    option.textContent = day;
    obDobDay.appendChild(option);
  }
  obDobDay.value = keepDay;

  obDobMonth.innerHTML = '';
  const monthNone = document.createElement('option');
  monthNone.value = '';
  monthNone.textContent = t('dob_month');
  obDobMonth.appendChild(monthNone);
  getMONTH_NAMES()[readLang()].forEach(function (name, index) {
    const option = document.createElement('option');
    option.value = index + 1;
    option.textContent = name;
    obDobMonth.appendChild(option);
  });
  obDobMonth.value = keepMonth;

  obDobYear.innerHTML = '';
  const yearNone = document.createElement('option');
  yearNone.value = '';
  yearNone.textContent = t('dob_year');
  obDobYear.appendChild(yearNone);
  const nowYear = new Date().getFullYear();
  for (let year = nowYear - 10; year >= nowYear - 90; year--) {
    const option = document.createElement('option');
    option.value = year;
    option.textContent = year;
    obDobYear.appendChild(option);
  }
  obDobYear.value = keepYear;
}

/* السن بالسنين من تاريخ الميلاد — بيراعي لو عيد ميلاده لسه ما جاش السنة دي */
export function calcAge(day, month, year) {
  if (!day || !month || !year) return 0;
  const today = new Date();
  let age = today.getFullYear() - year;
  const hadBirthdayThisYear = (today.getMonth() + 1 > month) || ((today.getMonth() + 1 === month) && today.getDate() >= day);
  if (!hadBirthdayThisYear) age -= 1;
  return age;
}

let ACTIVITY_ICONS;
export function runIntake3() {
ACTIVITY_ICONS = {
  sedentary: onbTag(ONB_ART.act.sedentary),
  light: onbTag(ONB_ART.act.light),
  moderate: onbTag(ONB_ART.act.moderate),
  active: onbTag(ONB_ART.act.active),
  very_active: onbTag(ONB_ART.act.very_active)
};
}

export function activityName(key) {
  return t('act_' + key);
}

export function renderActivityTiles() {
  renderChoiceRows(getObActivityRows(), getACTIVITY_LEVELS(), ACTIVITY_ICONS, obcName('actv', activityName), obActivity.value, function (key) {
    obActivity.value = key;
    renderActivityTiles();
  }, { grid: true });
}

export function fillActivitySelect() {
  const keep = obActivity.value;
  obActivity.innerHTML = '';

  const none = document.createElement('option');
  none.value = '';
  none.textContent = t('pick_activity');
  obActivity.appendChild(none);

  getACTIVITY_LEVELS().forEach(function (key) {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = activityName(key);
    obActivity.appendChild(option);
  });

  obActivity.value = keep;
}

/* صورة آدم لكل هدف (بتتبدّل لصورة البنت لوحدها) */
const GOAL_ART = { lose_weight: 'goal-lose_weight', build_muscle: 'goal-build_muscle', general_fitness: 'goal-general_fitness', performance: 'goal-performance', rehab_recovery: 'goal-rehab_recovery' };
export let SPORT_GROUP_KEYS;
export function runIntake4() {
SPORT_GROUP_KEYS = Object.keys(SPORT_GROUPS);
}

/* بطاقات صور للاختيار (بدل الدايرة) */
function photoTiles(box, keys, artFor, labelFn, isOn, onPick) {
  if (!box) return;
  box.innerHTML = '';
  keys.forEach(function (key) {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'onb-tile' + (isOn(key) ? ' active' : '');
    tile.setAttribute('aria-pressed', isOn(key) ? 'true' : 'false');
    tile.dataset.key = key;
    tile.innerHTML = artFor(key) + '<span class="onb-name"></span>';
    tile.lastChild.textContent = labelFn(key);
    tile.addEventListener('click', function () { onPick(key); });
    box.appendChild(tile);
  });
}

const TOP_SPORTS = [['powerlifting', 'sp-powerlifting', 'obc_sp_power'], ['bodybuilding', 'sp-bodybuilding', 'obc_sp_bodybuilding'],
  ['running', 'sp-running', 'obc_sp_running'], ['swimming', 'sp-swimming', 'obc_sp_swimming'], ['football', 'sp-football', 'obc_sp_football'],
  ['yoga', 'sp-yoga', 'obc_sp_yoga'], ['fitness', 'sp-fitness', 'obc_sp_fitness'], ['general', 'sp-beginner', 'obc_sp_beginner']];
const MAIN_GROUPS = ['endurance', 'team', 'racket', 'combat', 'water', 'athletics'];
const MORE_GROUPS = ['strength', 'gymnastic', 'winter', 'other'];
let showMoreGroups = false;

export function renderTopSports() {
  const art = {};
  const label = {};
  TOP_SPORTS.forEach(function (row) { art[row[0]] = row[1]; label[row[0]] = row[2]; });
  photoTiles(document.getElementById('obc-sport-top'), TOP_SPORTS.map(function (row) { return row[0]; }),
    function (key) { return onbTag(art[key]); }, function (key) { return t(label[key]); },
    function (key) { return getObSports().indexOf(key) !== -1; }, function (key) {
      toggleInList(getObSports(), key);
      obSport.value = getObSports()[0] || '';
      renderTopSports();
      renderSportRows();
      renderChosenSports();
      renderScheduleRows();
      updateObProgress();
    });
}

export function renderSportGroupTiles(selected, labelFn, onPick) {
  renderTopSports();
  photoTiles(document.getElementById('sport-group-ring'), MAIN_GROUPS, function (key) {
    return onbTag('spg-' + key);
  }, function (key) { return t('obc_spg_' + key); }, function (key) { return key === selected; }, onPick);
  const more = document.getElementById('obc-more-groups');
  if (!more) return;
  more.innerHTML = '';
  if (!showMoreGroups && MORE_GROUPS.indexOf(selected) === -1) {
    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'obc-chip obc-more';
    open.textContent = t('obc_more');
    open.addEventListener('click', function () {
      showMoreGroups = true;
      renderSportGroupTiles(selected, labelFn, onPick);
    });
    more.appendChild(open);
    return;
  }
  MORE_GROUPS.forEach(function (key) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'obc-chip' + (key === selected ? ' active' : '');
    b.dataset.key = key;
    b.textContent = labelFn(key);
    b.addEventListener('click', function () { onPick(key); });
    more.appendChild(b);
  });
}

/* مستوى التمرين ومكانه وطريقة التواصل (شاشات 30 و31 و43) */
export const OB_EXTRA = {
  'ob-level': [['beginner', 'level-beginner'], ['intermediate', 'level-intermediate'], ['advanced', 'level-advanced']],
  'ob-place': [['home', 'place-home'], ['gym', 'place-gym'], ['office', 'place-office'], ['outdoor', 'place-outdoor'], ['mixed', 'place-multi']],
  'ob-contact': [['whatsapp', 'contact-whatsapp'], ['call', 'contact-call'], ['app', 'contact-app']]
};
export function renderExtraChoices() {
  Object.keys(OB_EXTRA).forEach(function (id) {
    const select = document.getElementById(id);
    const rows = document.getElementById(id + '-rows');
    if (!select || !rows) return;
    const keys = OB_EXTRA[id].map(function (row) { return row[0]; });
    const keep = select.value;
    select.innerHTML = '<option value=""></option>';
    keys.forEach(function (key) {
      const o = document.createElement('option');
      o.value = key;
      o.textContent = obcName(id.slice(3), String)(key);
      select.appendChild(o);
    });
    select.value = keep;
    const icons = {};
    OB_EXTRA[id].forEach(function (row) { icons[row[0]] = onbTag(row[1]); });
    renderChoiceRows(rows, keys, icons, obcName(id.slice(3), String), select.value, function (key) {
      select.value = key;
      renderExtraChoices();
    });
  });
}

export function goalName(key) {
  return t('goal_' + key);
}

export function renderGoalTiles() {
  /* أول هدف هو الأساسي، والدوس على أي هدف بيضيفه أو يشيله */
  photoTiles(document.getElementById('goal-ring'), getGOAL_KEYS(), function (key) { return onbTag(GOAL_ART[key]); }, obcName('goaln', goalName),
    function (key) { return getObGoals().indexOf(key) !== -1; }, function (key) {
      toggleInList(getObGoals(), key);
      getObGoal().value = getObGoals()[0] || '';
      renderGoalTiles();
      updateObProgress();
    });
  renderChosenGoals();
}

function renderChosenGoals() {
  const box = document.getElementById('ob-chosen-goals');
  if (!box) return;
  box.innerHTML = '';
  box.classList.toggle('hidden', getObGoals().length < 2);
  if (getObGoals().length < 2) return;
  const note = document.createElement('span');
  note.className = 'chosen-note';
  note.textContent = t('goals_extra');
  box.appendChild(note);
  getObGoals().slice(1).forEach(function (key) {
    const chip = document.createElement('span');
    chip.className = 'chosen-chip static';
    chip.textContent = goalName(key);
    box.appendChild(chip);
  });
}

export function fillGoalSelect() {
  const keep = getObGoal().value;
  getObGoal().innerHTML = '';

  const none = document.createElement('option');
  none.value = '';
  none.textContent = t('pick_goal');
  getObGoal().appendChild(none);

  getGOAL_KEYS().forEach(function (key) {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = goalName(key);
    getObGoal().appendChild(option);
  });

  getObGoal().value = keep;
}

export function sportGroupIconMap() {
  const map = {};
  SPORT_GROUP_KEYS.forEach(function (key) { map[key] = photoTag(sportGroupPhotoUrl(key), 'dial-photo') || sportGroupIconSvg(key); });
  return map;
}

export function renderSportRows() {
  if (!getSelectedSportGroup()) {
    obSportRows.classList.add('hidden');
    obSportRowsLabel.classList.add('hidden');
    obSportRows.innerHTML = '';
    return;
  }
  obSportRows.classList.remove('hidden');
  obSportRowsLabel.classList.remove('hidden');
  const sportsInGroup = SPORTS.filter(function (s) { return s.group === getSelectedSportGroup(); }).map(function (s) { return s.id; });
  const icon = sportGroupIconSvg(getSelectedSportGroup());
  const iconMap = {};
  sportsInGroup.forEach(function (id) { iconMap[id] = icon; });
  renderMultiRows(obSportRows, sportsInGroup, iconMap, sportName, getObSports(), function (key) {
    toggleInList(getObSports(), key);
    obSport.value = getObSports()[0] || '';
    renderSportRows();
    renderTopSports();
    renderChosenSports();
    renderScheduleRows();
    updateObProgress();
  });
}

/* ============================================================
   جدول الأسبوع: أنهي رياضة في أنهي يوم وإمتى
   المدرب مش بيكتب برنامج في الفراغ — لو عارف إن العميل عنده كورة
   الأحد ٦ مساءً، مش هيحطله رجل تقيلة السبت. الجدول ده هو اللي
   بيخلي البرنامج يمشي مع حياة العميل مش العكس
   ============================================================ */

/* كل حصص اليوم في الجدول بالترتيب اللي العميل ضافها بيه */
export function scheduleFor(dayIndex) {
  return getObSchedule().filter(function (r) { return r.day === dayIndex; });
}

/* ---------- اختيار متعدد: نفس شكل الصفوف بس بيسمح بأكتر من واحد ---------- */

export function toggleInList(list, key) {
  const i = list.indexOf(key);
  if (i === -1) list.push(key);
  else list.splice(i, 1);
}

function renderMultiRows(container, keys, iconMap, labelFn, chosen, onPick) {
  if (!container) return;
  container.innerHTML = '';
  keys.forEach(function (key) {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'choice-row' + (chosen.indexOf(key) !== -1 ? ' selected' : '');

    const icon = document.createElement('span');
    icon.className = 'choice-icon';
    const art = iconMap[key];
    const rowPhoto = container === obSportRows ? photoTag(sportPhotoUrl(key), 'choice-photo') : '';
    if (rowPhoto) { icon.innerHTML = rowPhoto; icon.classList.add('has-photo'); }
    else if (typeof art === 'string' && art.charAt(0) === '<') icon.innerHTML = art;
    else if (UI_ICONS[art]) icon.appendChild(iconSvg(art, 'ui-icon'));
    else icon.textContent = art;
    row.appendChild(icon);

    const label = document.createElement('span');
    label.className = 'choice-label';
    label.textContent = labelFn(key);
    row.appendChild(label);

    const check = document.createElement('span');
    check.className = 'choice-check';
    check.innerHTML = getCHECK_ICON();
    row.appendChild(check);

    row.addEventListener('click', function () { onPick(key); });
    container.appendChild(row);
  });
}

let FOCUS_KEYS;
export function runIntake5() {
FOCUS_KEYS = getIOS_APP() ? ['training', 'nutrition', 'rehab'] : ['training', 'nutrition', 'rehab', 'medical'];
getObPainFlag().addEventListener('change', function () {
  getObPainNote().classList.toggle('hidden', !getObPainFlag().checked);
});
// المراجعة اللحظية وانت بتكتب — لخانة العميل وخانة رسالة التواصل
fillPhoneCodeSelect();
attachPhoneValidation(getObPhoneCode(), getObPhone(), document.getElementById('ob-phone-hint'), true);
attachPhoneValidation(
  document.getElementById('lead-phone-code'),
  document.getElementById('lead-phone'),
  document.getElementById('lead-phone-hint'),
  true
);
attachPhoneValidation(
  document.getElementById('cp-phone-code'),
  document.getElementById('cp-phone'),
  document.getElementById('cp-phone-hint'),
  false
);
}

function focusName(key) {
  return t('focus_' + key);
}

export function renderFocusChips() {
  photoTiles(getObFocusChips(), FOCUS_KEYS, function (key) { return onbTag('focus-' + key); }, focusName,
    function (key) { return getObFocus().indexOf(key) !== -1; }, function (key) {
      const index = getObFocus().indexOf(key);
      if (index === -1) getObFocus().push(key); else getObFocus().splice(index, 1);
      renderFocusChips();
    });
}

export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || '').trim());
}

export function phoneErrorText(code, key) {
  const rule = PHONE_RULES[code] || PHONE_RULE_DEFAULT;
  const count = rule.min === rule.max ? String(rule.min) : (rule.min + '–' + rule.max);
  return fill(key, { count: count, example: rule.example || '', code: code });
}

/*
 * بتربط خانة رقم + خانة كود الدولة بسطر رسالة تحت الخانة، فالعميل
 * يشوف الغلط وهو بيكتب مش بس لما يدوس حفظ
 */
function attachPhoneValidation(codeSelect, input, hintEl, required) {
  if (!input || !hintEl) return;

  function review() {
    const result = validatePhone(codeSelect ? codeSelect.value : '+20', input.value, required);
    if (!input.value.trim()) {
      hintEl.textContent = '';
      hintEl.className = 'phone-hint';
      input.classList.remove('field-error');
      return;
    }
    if (result.ok) {
      hintEl.innerHTML = '';
  hintEl.appendChild(iconSvg('check', 'ui-icon'));
  hintEl.appendChild(document.createTextNode(' ' + (codeSelect ? codeSelect.value : '') + ' ' + result.digits));
      hintEl.className = 'phone-hint phone-hint-ok';
      input.classList.remove('field-error');
    } else {
      hintEl.textContent = phoneErrorText(codeSelect ? codeSelect.value : '+20', result.error);
      hintEl.className = 'phone-hint phone-hint-bad';
      input.classList.add('field-error');
    }
  }

  input.addEventListener('input', review);
  input.addEventListener('blur', review);
  if (codeSelect) codeSelect.addEventListener('change', review);
}

function fillOnePhoneCodeSelect(select) {
  if (!select) return;
  const keep = select.value;
  select.innerHTML = '';
  PHONE_COUNTRY_CODES.forEach(function (item) {
    const option = document.createElement('option');
    option.value = item.code;
    option.textContent = item.code + '  ' + item[readLang()];
    select.appendChild(option);
  });
  select.value = keep || '+20';
}

export function fillPhoneCodeSelect() {
  fillOnePhoneCodeSelect(getObPhoneCode());
  fillOnePhoneCodeSelect(document.getElementById('lead-phone-code'));
  fillOnePhoneCodeSelect(document.getElementById('cp-phone-code'));
}

/* ============ أنواع الجسم (Somatotypes) ============ */
/*
 * ده مفهوم معروف في التدريب: الناس بتختلف في استجابتها للتمرين
 * والسعرات حسب بنيتها. المدرب بيستعمله كنقطة بداية — مش تصنيف
 * نهائي، وبيتعدّل مع المتابعة.
 * الأشكال مرسومة SVG، والاختيار بيتحفظ مع باقي بيانات العميل.
 */
const BODY_TYPES = [
  { id: 'ecto', labelKey: 'body_ecto', noteKey: 'body_ecto_note', w: 0.72 },
  { id: 'meso', labelKey: 'body_meso', noteKey: 'body_meso_note', w: 1 },
  { id: 'endo', labelKey: 'body_endo', noteKey: 'body_endo_note', w: 1.3 }
];

export function renderBodyTypes() {
  const box = document.getElementById('ob-body-types');
  const select = document.getElementById('ob-body');
  if (!box || !select) return;

  // القايمة المخفية هي اللي بتتحفظ — الكروت واجهة ليها
  if (!select.options.length) {
    BODY_TYPES.forEach(function (type) {
      const option = document.createElement('option');
      option.value = type.id;
      option.textContent = t(type.labelKey);
      select.appendChild(option);
    });
    select.value = '';
  }

  box.innerHTML = '';
  BODY_TYPES.forEach(function (type) {
    const active = select.value === type.id;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'body-type' + (active ? ' active' : '');
    const art = ONB_ART.body[type.id];
    card.innerHTML = (art
        ? '<img class="body-art" data-art="' + art + '" src="' + onbArtUrl(art) + '" alt="" loading="lazy" decoding="async">'
        : bodyTypeArt(type.w, active))
      + '<span class="body-type-name">' + t(type.labelKey) + '</span>'
      + '<span class="body-type-note">' + t(type.noteKey) + '</span>';
    card.addEventListener('click', function () {
      select.value = type.id;
      renderBodyTypes();
      updateObProgress();
    });
    box.appendChild(card);
  });
}

/* ============ تقدّم الاستمارة ============ */
/*
 * الزائر بيشوف قد إيه فضل — وده بيقلل إنه يسيب الاستمارة في نصها.
 * الخلفية كمان بتتغيّر مع التقدّم فالشاشة بتبقى حيّة وهو بيكتب.
 */
export const OB_FIELDS = [
  function () { return !!obName.value.trim(); },
  function () { return !!getObPhone().value.trim(); },
  function () { return !!obGender.value; },
  function () { return !!(obDobDay.value && obDobMonth.value && obDobYear.value); },
  function () { return !!obWeight.value; },
  function () { return !!obHeight.value; },
  function () { const s = document.getElementById('ob-body'); return !!(s && s.value); },
  function () { return !!obActivity.value; },
  function () { return !!obSport.value; },
  function () { return !!getObGoal().value; }
];

export const OB_BG_STAGES = ['training', 'rehab', 'nutrition', 'medical', 'psych', 'progress'];

/* اسم مختصر لـfill عشان ما يتلخبطش مع متغيّر محلي اسمه fill */
export function fill_(key, vars) { return fill(key, vars); }

/* ============ الاستمارة على خطوات (فكرة v6) ============ */
/*
 * العميل الجديد بيشوف الاستمارة 6 خطوات قصيرة بدل صفحة طويلة:
 * عدّاد «الخطوة X من 6» وشريط مقسّم، وزر «التالي» ثابت تحت، وزر
 * «السابق». الأسئلة نفسها ما اتغيّرتش. في وضع تعديل البيانات كل
 * حاجة بتبان مرة واحدة زي الأول عشان التعديل السريع.
 */
export function obStepsOn() { return !getOnboardingEditMode(); }

export function obStepOf(el) {
  const s = el && el.closest ? el.closest('.ob-step') : null;
  return s ? Number(s.dataset.obStep) || 0 : 0;
}

export function obRenderStep() {
  const screen = document.getElementById('onboarding-screen');
  if (!screen) return;
  const on = obStepsOn();
  const step = getObStep();
  const female = obGender.value === 'female';
  screen.classList.toggle('ob-stepped', on);
  for (let i = 1; i <= getOB_STEP_COUNT(); i++) screen.classList.toggle('ob-page-' + i, on && i === step);
  let current = null;
  screen.querySelectorAll('.ob-step').forEach(function (sec) {
    const mine = Number(sec.dataset.obStep) === step || Number(sec.dataset.obAlso) === step;
    sec.classList.toggle('hidden', on ? !mine : (!female && sec.dataset.obStep === '5'));
    if (mine) current = sec;
    /* في وضع التعديل كل الأقسام ظاهرة، فكل قسم محتاج عنوانه */
    let head = sec.querySelector(':scope > .obc-sec-title');
    if (!on && !head) {
      head = document.createElement('h3');
      head.className = 'obc-sec-title';
      sec.insertBefore(head, sec.firstChild);
    }
    if (head) { head.textContent = t(sec.dataset.title); head.classList.toggle('hidden', on); }
  });
  /* ملاحظة الصحة: صفحة السيدات للبنت، وصفحة الصحة للولد */
  const note = document.getElementById('ob-health-note-wrap');
  const slot = document.getElementById(female ? 'ob-note-female-slot' : 'ob-note-male-slot');
  if (note && slot && note.parentNode !== slot) slot.appendChild(note);
  screen.querySelectorAll('[data-t-f]').forEach(function (el) {
    el.textContent = t(female ? el.dataset.tF : el.dataset.t);
  });
  const segs = document.getElementById('ob-step-segs');
  if (segs) {
    const g = current ? Number(current.dataset.g) || 1 : 1;
    let h = '';
    for (let i = 1; i <= 6; i++) h += '<span class="' + (i <= g ? 'on' : '') + '"></span>';
    segs.innerHTML = h;
    segs.classList.toggle('hidden', !on);
  }
  const head = screen.querySelector('.obc-head');
  if (head) head.classList.toggle('hidden', !on);
  if (current && on) {
    document.getElementById('ob-step-title').textContent = t(current.dataset.title);
    const key = female && current.dataset.subF ? current.dataset.subF : current.dataset.sub;
    document.getElementById('ob-step-sub').textContent = step === 4 ? t('obc_health_more') : t(key);
    if (step === 13) obSleepSummary();
  }
  const show = function (id, visible) {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('hidden', !visible);
  };
  const last = getOB_STEP_COUNT();
  const consent = on && step === 6;
  const done = document.getElementById('ob-next-btn');
  if (done) done.textContent = t(on ? 'next_btn' : 'save_profile_btn');
  const more = document.getElementById('ob-step-next');
  if (more) more.textContent = t(step === 19 ? 'next_btn' : 'obc_continue');
  show('ob-step-back', on && step > 1);
  show('ob-step-next', on && step < last && !consent);
  show('ob-next-btn', !on || step === last);
  show('ob-prev-foot', on && step >= 19);
  show('ob-consent-no', consent);
  show('ob-consent-yes', consent);
  renderDoctorChips();
  renderMealCountChips();
}

/* «مدة نومك 7 ساعات ونصف، من 11:30 م إلى 7:00 ص» */
function obSleepSummary() {
  const at = document.getElementById('ob-sleep-time');
  const up = document.getElementById('ob-wake-time');
  const sub = document.getElementById('ob-step-sub');
  if (!at || !up || !sub || !at.value || !up.value) return;
  const mins = function (v) { const p = v.split(':'); return Number(p[0]) * 60 + Number(p[1]); };
  let d = mins(up.value) - mins(at.value);
  if (d <= 0) d += 24 * 60;
  const clock = function (v) {
    return new Date(2000, 0, 1, Math.floor(mins(v) / 60), mins(v) % 60)
      .toLocaleTimeString(readLang() === 'en' ? 'en-US' : 'ar-EG-u-nu-latn', { hour: 'numeric', minute: '2-digit' });
  };
  const h = Math.floor(d / 60), m = d % 60;
  const dur = (h === 1 ? t('obc_hour_1') : h === 2 ? t('obc_hour_2') : fill('obc_hour_n', { n: h }))
    + (m === 30 ? t('obc_half') : m === 15 ? t('obc_quarter') : m ? fill('obc_minutes', { n: m }) : '');
  sub.textContent = fill('obc_sleep_total', { d: dur, a: clock(at.value), b: clock(up.value) });
}

/* هل تتابع مع طبيب؟ — بتتحفظ كسطر في ملاحظة الصحة (مستند الصحة فقط) */
export let obDoctor = '';
export function setObDoctor(v) { obDoctor = v; renderDoctorChips(); }
function renderDoctorChips() {
  const box = document.getElementById('ob-doctor-chips');
  if (!box) return;
  box.querySelectorAll('button').forEach(function (b) {
    b.classList.toggle('active', b.dataset.v === obDoctor);
    b.setAttribute('aria-pressed', b.dataset.v === obDoctor ? 'true' : 'false');
  });
}

/* عدد الوجبات فوق خانات المواعيد — نفس اختيار صفحة الوجبات */
function renderMealCountChips() {
  const box = document.getElementById('ob-meals-count-chips');
  if (!box) return;
  const value = getObMealsPerDay().value;
  const keys = ['2', '3', '4', '5'];
  if (value && keys.indexOf(value) === -1) keys.push(value);
  box.innerHTML = '';
  keys.sort().forEach(function (key) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'obc-chip' + (key === value ? ' active' : '');
    b.setAttribute('aria-pressed', key === value ? 'true' : 'false');
    b.textContent = mealsPerDayName(key);
    b.addEventListener('click', function () {
      getObMealsPerDay().value = key;
      renderMealsPerDayRows();
      renderMealCountChips();
    });
    box.appendChild(b);
  });
}

/* بنراجع الخطوة الحالية بس قبل ما نعدّي — الباقي بيتراجع عند الحفظ */
function obCheckStep(n) {
  const msg = function (key) { onboardingMessage.textContent = t(key); };
  if (n === 1) {
    const name = obName.value.trim();
    const dobOk = obDobDay.value && obDobMonth.value && obDobYear.value
      && calcAge(Number(obDobDay.value), Number(obDobMonth.value), Number(obDobYear.value));
    if (!name || !obGender.value || !dobOk) {
      msg('ob_step_need_basic');
      scrollToFirstMissing([[name, obName], [obGender.value, document.getElementById('ob-gender-rows')], [dobOk, obDobDay]]);
      return false;
    }
    // البند P5: الشروط تمنع من هم دون 13، ومن 13 إلى 17 بموافقة ولي الأمر
    if (dobOk < 13) { msg('ob_under_13'); return false; }
    if (dobOk < 18 && !(document.getElementById('ob-guardian') || {}).checked) {
      msg('ob_need_guardian');
      obGuardianToggle();
      return false;
    }
    const phoneCheck = validatePhone(getObPhoneCode().value, getObPhone().value, true);
    if (!phoneCheck.ok) {
      onboardingMessage.textContent = phoneErrorText(getObPhoneCode().value, phoneCheck.error);
      getObPhone().classList.add('field-error');
      getObPhone().focus();
      return false;
    }
    getObPhone().classList.remove('field-error');
  }
  if (n === 2 && (!Number(obWeight.value) || !Number(obHeight.value))) {
    msg('ob_step_need_body');
    scrollToFirstMissing([[Number(obWeight.value), obWeight], [Number(obHeight.value), obHeight]]);
    return false;
  }
  if (n === 7 && !obActivity.value) {
    msg('ob_step_need_sport');
    scrollToFirstMissing([[obActivity.value, document.getElementById('ob-activity-rows')]]);
    return false;
  }
  if (n === 9 && !getObGoal().value) {
    msg('ob_step_need_sport');
    scrollToFirstMissing([[getObGoal().value, document.getElementById('goal-ring')]]);
    return false;
  }
  onboardingMessage.textContent = '';
  return true;
}

/* رفض الموافقة الصحية: نكمل من غير ما نحفظ أي بيانات صحية */
export let obHealthDeclined = false;
export function setObHealthDeclined(v) { obHealthDeclined = v; }

export function runIntake6() {
(function () {
  const on = function (id, fn) { const el = document.getElementById(id); if (el) el.addEventListener('click', fn); };
  const goNext = function () { obGoStep(getObStep() + 1); };
  const goBack = function () { onboardingMessage.textContent = ''; obGoStep(getObStep() - 1); };
  on('ob-step-next', function () {
    if (!obCheckStep(getObStep())) return;
    goNext();
  });
  on('ob-step-back', goBack);
  /* تغيير النوع يبدّل صفحة السيدات وصيغة الكلام */
  on('ob-gender-rows', function () { renderExtraChoices(); renderWorkNatureRows(); obRenderStep(); });
  on('ob-prev-foot', goBack);
  on('ob-consent-yes', function () {
    const box = document.getElementById('ob-health-consent');
    if (box) box.checked = true;
    obHealthDeclined = false;
    onboardingMessage.textContent = '';
    goNext();
  });
  on('ob-consent-no', function () {
    const box = document.getElementById('ob-health-consent');
    if (box) box.checked = false;
    obHealthDeclined = true;
    onboardingMessage.textContent = '';
    goNext();
  });
  const doctor = document.getElementById('ob-doctor-chips');
  if (doctor) doctor.addEventListener('click', function (e) {
    const b = e.target.closest('button');
    if (b) setObDoctor(obDoctor === b.dataset.v ? '' : b.dataset.v);
  });
  ['ob-sleep-time', 'ob-wake-time'].forEach(function (id) {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', obSleepSummary);
  });
})();
}

export function runIntake7() {
document.getElementById('ob-photo-remove').addEventListener('click', function () {
  resetObPhoto('');
  obPhoto.value = '';
});
/*
 * أي كتابة أو اختيار في الاستمارة بيحدّث شريط التقدّم والخلفية.
 * بنسمع على الشاشة كلها بدل ما نربط كل خانة لوحدها — أبسط وأضمن
 * إن أي خانة تتضاف بعدين تشتغل من غير ما ننسى نوصّلها
 */
if (onboardingScreen) {
  ['input', 'change', 'click'].forEach(function (evt) {
    onboardingScreen.addEventListener(evt, function () {
      // تأخير بسيط عشان القوايم المخفية تكون اتحدّثت
      setTimeout(updateObProgress, 40);
    });
  });
}
}

/* بيروح لأول خانة ناقصة ويعلّم عليها */
export function scrollToFirstMissing(pairs) {
  for (let i = 0; i < pairs.length; i++) {
    if (pairs[i][0]) continue;
    const el = pairs[i][1];
    if (!el) continue;
    const st = obStepOf(el);
    if (st && obStepsOn() && st !== getObStep()) obGoStep(st, false);
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.add('needs-fill');
    setTimeout(function () { el.classList.remove('needs-fill'); }, 2200);
    if (typeof el.focus === 'function' && el.tagName === 'INPUT') el.focus();
    return;
  }
}

export function normalizeHealth(data) {
  const clean = blankHealth();
  if (!data) return clean;
  if (Array.isArray(data.conditions)) {
    clean.conditions = data.conditions.filter(function (key) { return !!HEALTH_CONDITIONS[key]; });
  }
  if (data.pregnancy && typeof data.pregnancy === 'object') {
    clean.pregnancy.active = !!data.pregnancy.active;
    clean.pregnancy.week = Number(data.pregnancy.week) || 0;
  }
  clean.postpartum = !!data.postpartum;
  if (data.cycle && typeof data.cycle === 'object') {
    clean.cycle.track = !!data.cycle.track;
    clean.cycle.lastPeriod = String(data.cycle.lastPeriod || '');
    const len = Number(data.cycle.length) || 28;
    clean.cycle.length = Math.max(21, Math.min(40, len));
    const bleed = Number(data.cycle.bleed) || 0;
    if (bleed) clean.cycle.bleed = Math.max(1, Math.min(12, bleed));
  }
  clean.note = String(data.note || '');
  if (data.clearance && typeof data.clearance === 'object') {
    clean.clearance.status = String(data.clearance.status || 'none');
    clean.clearance.by = String(data.clearance.by || '');
    clean.clearance.at = String(data.clearance.at || '');
    clean.clearance.note = String(data.clearance.note || '');
  }
  return clean;
}

export function healthIsEmpty(health) {
  if (!health) return true;
  return !health.conditions.length && !health.pregnancy.active && !health.postpartum
      && !(health.cycle && health.cycle.track);
}

/* كل الحالات المفعّلة كقائمة موحّدة: مرض مزمن أو حمل أو ما بعد ولادة */
export function activeHealthItems(health) {
  if (!health) return [];
  const out = [];
  health.conditions.forEach(function (key) {
    out.push(Object.assign({ key: key }, HEALTH_CONDITIONS[key]));
  });
  if (health.pregnancy.active) out.push(Object.assign({ key: 'pregnancy', week: health.pregnancy.week }, PREGNANCY));
  if (health.postpartum) out.push(Object.assign({ key: 'postpartum' }, POSTPARTUM));
  return out;
}

export function healthName(item) {
  return item[readLang()] || item.ar || item.key;
}

export function needsClearance(health) {
  return activeHealthItems(health).some(function (item) { return !!item.clearance; });
}

/* موافق أو موافق بشروط = البرنامج يمشي. مرفوض أو مفيش قرار = لأ */
export function clearanceOk(health) {
  const status = health && health.clearance && health.clearance.status;
  return status === 'cleared' || status === 'restricted';
}

export function clearanceStatusOf(health) {
  return (health && health.clearance && health.clearance.status) || 'none';
}

/* عنوان الحالة زي ما بيتعرض في الشاشتين */
export function clearanceTitle(status) {
  if (status === 'cleared') return t('clearance_ok');
  if (status === 'restricted') return t('clearance_restricted');
  if (status === 'denied') return t('clearance_denied');
  if (status === 'requested') return t('clearance_waiting');
  return t('clearance_needed');
}

/* التلات شهور — بتغيّر الاحتياطات فبنعرضها للعميلة والمدرب */
export function trimesterOf(week) {
  const w = Number(week) || 0;
  if (!w) return '';
  if (w <= 13) return 'tri1';
  if (w <= 27) return 'tri2';
  return 'tri3';
}

export async function loadHealthFor(email) {
  try {
    const snap = await getDoc(doc(db, 'health', email));
    return normalizeHealth(snap.exists() ? snap.data() : null);
  } catch (error) {
    return blankHealth();
  }
}

/* ---------- شاشة البيانات: اختيار الحالات ---------- */

/* ============================================================
   أيقونات الحالات الصحية
   كانت إيموچي كيبورد: شكلها بيختلف من تليفون لتليفون، وبتبان
   لعبة جنب كلام زي "سكري نوع ٢". بقت أيقونات خط زي باقي الموقع
   ============================================================ */
const HEALTH_ICON_KEYS = {
  diabetes_t1: 'glucose', diabetes_t2: 'glucose', hypertension: 'pulse',
  heart: 'heart', asthma: 'lungs', pcos: 'ovary', thyroid: 'thyroid',
  kidney: 'kidney', liver: 'liver', disc: 'spine', arthritis: 'joint',
  osteoporosis: 'bone', anemia: 'drop', ibs: 'stomach', gout: 'toe',
  epilepsy: 'bolt', pregnancy: 'pregnant', postpartum: 'baby',
  chest_pain: 'heart', faint_dizzy: 'bolt', supervised: 'pulse',
  period: 'drop', follicular: 'seedling', ovulation: 'star', luteal: 'moon'
};

/* بنستعمل المفتاح لو عرفناه، وإلا بنرجع لأيقونة عامة */
export function healthIconEl(item, cls, photo) {
  const key = (item && (item.key || item.id)) || '';
  /* photo=true في الـonboarding بس: صورة آدم مكان أيقونة الحالة */
  if (photo && ONB_ART.cond[key]) {
    const img = document.createElement('img');
    img.className = 'onb-art';
    img.setAttribute('data-art', ONB_ART.cond[key]);
    img.src = onbArtUrl(ONB_ART.cond[key]);
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.setAttribute('aria-hidden', 'true');
    return img;
  }
  return iconSvg(HEALTH_ICON_KEYS[key] || 'pulse', cls || 'ui-icon');
}

function healthIconHtml(item) {
  return healthIconEl(item).outerHTML;
}

/*
 * حالات بتخص الإناث بس. حطّيناها هنا مش في health-conditions.js
 * عشان القايمة دي قرار عرض مش بيانات طبية
 */
export const FEMALE_ONLY_CONDITIONS = ['pcos'];

/* ============================================================
   الدورة الشهرية — فسيولوجيا مش مرض
   الأداء بيتغيّر عبر الشهر فعلًا. من غير ما نحسبها، أي هبوط
   في الأداء بيتفسّر غلط على إنه كسل — وده ظلم وشغل مش علمي
   ============================================================ */

/* اليوم الحالي في الدورة (١ = أول يوم نزول) */
export function cycleDayOf(cycle) {
  if (!cycle || !cycle.track || !cycle.lastPeriod) return 0;
  const gone = daysAgo(cycle.lastPeriod);
  if (gone === null || gone < 0) return 0;
  const length = Math.max(21, Math.min(40, Number(cycle.length) || 28));
  return (gone % length) + 1;
}

export function cyclePhaseOf(day) {
  if (!day) return '';
  for (let i = 0; i < CYCLE_ORDER.length; i++) {
    const key = CYCLE_ORDER[i];
    const range = CYCLE_PHASES[key].days;
    if (day >= range[0] && day <= range[1]) return key;
  }
  /* دورة أطول من ٢٨: الأيام الزيادة بتفضل ما قبل الدورة */
  return 'luteal';
}

export function cycleActive(health) {
  return !!(health && health.cycle && health.cycle.track && health.cycle.lastPeriod
            && !(health.pregnancy && health.pregnancy.active));
}

export function renderCycleCard() {
  const card = document.getElementById('client-cycle');
  if (!card) return;

  if (!cycleActive(getClientHealth())) { card.classList.add('hidden'); return; }

  const day = cycleDayOf(getClientHealth().cycle);
  const key = cyclePhaseOf(day);
  const phase = CYCLE_PHASES[key];
  if (!day || !phase) { card.classList.add('hidden'); return; }

  card.classList.remove('hidden');
  card.className = 'cycle-card phase-' + key;
  const cycIcon = document.getElementById('cyc-icon');
  cycIcon.innerHTML = '';
  cycIcon.appendChild(healthIconEl({ key: key }));
  document.getElementById('cyc-phase').textContent = phase[readLang()] || phase.ar;
  document.getElementById('cyc-day').textContent = fill('cycle_day_of', { n: day });
  document.getElementById('cyc-note').textContent = (phase.note && phase.note[readLang()]) || phase.note.ar;

  const tips = document.getElementById('cyc-tips');
  tips.innerHTML = '';
  ((phase.train && phase.train[readLang()]) || phase.train.ar || []).forEach(function (line) {
    const li = document.createElement('li');
    li.textContent = line;
    tips.appendChild(li);
  });
}

let cycLogBtn;
export function runIntake8() {
/* زرار "دورتي بدأت النهاردة" — بيصفّر العدّاد من غير ما تفتح تواريخ */
cycLogBtn = document.getElementById('cyc-log-btn');
if (cycLogBtn) {
  cycLogBtn.addEventListener('click', async function () {
    const message = document.getElementById('cyc-message');
    if (!getClientHealth() || !readClientEmail()) return;
    message.textContent = t('saving');
    try {
      getClientHealth().cycle.lastPeriod = todayStamp;
      await setDoc(doc(db, 'health', readClientEmail()), { cycle: getClientHealth().cycle }, { merge: true });
      renderCycleCard();
      setStatusMessage(message, t('cycle_logged'), 'success');
    } catch (error) {
      message.textContent = problemText(error);
    }
  });
}
}

export function runIntake9() {
wireCycleStep();
wireHealthStep();
document.getElementById('open-clearance-btn').addEventListener('click', function () {
  showScreen(clearanceScreen);
  loadClearanceRequests();
});
document.getElementById('clearance-back-btn').addEventListener('click', function () {
  showScreen(clientsScreen);
});
}

/* ============================================================
   الإذن الطبي — أي طبيب يرد، مش طبيب معيّن
   الحالة المرضية أو الحمل مابتستناش دكتور واحد يفضى. أي طبيب
   مسجّل في المنصة (طبيب عام/عظام/طب رياضي) + صاحب المنصة
   يقدر يفتح الطلب ويرد عليه، والقرار بيوصل للمدرب والعميل فورًا
   ============================================================ */

/* هل الحساب ده له حق الموافقة؟ */
export function canClearMedical() {
  if (isFullAdminAccount()) return true;
  return providerSpecialties(readCurrentProviderData()).some(specialtyClears);
}

export const CLEARANCE_STATES = {
  cleared:    { tone: 'ok',   icon: 'check' },
  restricted: { tone: 'warn', icon: 'warning' },
  denied:     { tone: 'bad',  icon: 'ban' }
};

export let clearanceRows = [];

let clrFilter = 'pending';

export async function loadClearanceRequests() {
  const listBox = document.getElementById('clearance-list');
  const message = document.getElementById('clearance-message');
  listBox.innerHTML = '';
  message.textContent = t('loading');

  try {
    /* طلبات الإذن الطبي مش متبعتة لمتخصص بعينه — أي طبيب يقدر يرد */
    const snapshot = await getDocs(query(collection(db, 'consultRequests'), where('kind', '==', 'clearance')));
    const rows = snapshot.docs
      .map(function (item) { return Object.assign({ id: item.id }, item.data()); })
      .filter(function (row) { return row.kind === 'clearance'; })
      .sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });

    /* بنجيب الحالة الصحية لكل طلب عشان الطبيب يقرر وهو شايف الحالة */
    for (const row of rows) {
      row.health = await loadHealthFor(row.clientEmail);
    }

    clearanceRows = rows;
    message.textContent = rows.length ? '' : t('clearance_none');
    renderClearanceList();
    refreshClearanceBadge();
  } catch (error) {
    message.textContent = problemText(error);
  }
}

export function clearanceIsPending(row) {
  return (row.status || 'pending') !== 'answered';
}

export function renderClearanceList() {
  const filters = document.getElementById('clr-filters');
  const listBox = document.getElementById('clearance-list');

  filters.innerHTML = '';
  ['pending', 'answered', 'all'].forEach(function (key) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'adh-chip' + (key === clrFilter ? ' active' : '');
    chip.textContent = t('clr_filter_' + key);
    chip.addEventListener('click', function () {
      clrFilter = key;
      renderClearanceList();
    });
    filters.appendChild(chip);
  });

  const shown = clearanceRows.filter(function (row) {
    if (clrFilter === 'all') return true;
    if (clrFilter === 'pending') return clearanceIsPending(row);
    return !clearanceIsPending(row);
  });

  listBox.innerHTML = '';
  if (!shown.length) {
    const empty = document.createElement('li');
    empty.className = 'adh-empty';
    empty.textContent = clrFilter === 'pending' ? t('clearance_none_pending') : t('clearance_none');
    listBox.appendChild(empty);
    return;
  }

  shown.forEach(function (row) { listBox.appendChild(clearanceCard(row)); });
}

export async function decideClearance(row, status, note, message) {
  message.textContent = t('saving');
  try {
    const decision = {
      status: status,
      by: readCurrentProviderEmail() || COACH_EMAIL.toLowerCase(),
      at: todayStamp,
      note: note
    };
    await setDoc(doc(db, 'health', row.clientEmail), { clearance: decision }, { merge: true });
    await updateDoc(doc(db, 'consultRequests', row.id), {
      status: 'answered',
      reply: t('clr_state_' + status) + (note ? (' — ' + note) : ''),
      answeredBy: decision.by,
      answeredAt: new Date().toISOString()
    });
    row.status = 'answered';
    row.health.clearance = decision;
    notify(row.clientEmail, 'clearance_client', {
      target: 'training',
      params: function () { return { status: t('clr_state_' + status) }; }
    });
    if (row.fromProvider) {
      notify(row.fromProvider, 'clearance_team', {
        target: 'client', about: row.clientEmail, aboutName: row.clientName || '',
        params: function () { return { name: row.clientName || row.clientEmail, status: t('clr_state_' + status) }; }
      });
    }
    renderClearanceList();
    refreshClearanceBadge();
    setStatusMessage(message, t('clr_saved'), 'success');
  } catch (error) {
    message.textContent = problemText(error);
  }
}

function refreshClearanceBadge() {
  const badge = document.getElementById('clearance-badge');
  if (!badge) return;
  const n = clearanceRows.filter(clearanceIsPending).length;
  badge.textContent = n;
  badge.classList.toggle('hidden', !n);
  renderCoachTiles();
}

/* ============================================================
   الترشيح — مين جاب العميل ده
   المدرب أو المتخصص اللي بيجيب عملاء للمنصة لازم ياخد حقه،
   وعشان ياخده لازم يبقى مسجّل مين جاب مين
   ============================================================ */

/* ============================================================
   عرفتنا منين
   سؤال صغير بس بيقول لنا مجهود الإعلان بيرجع منين فعلًا. بيتخزّن
   مع العميل وبيظهر للمدرب، وبيتجمّع في التقرير اليومي
   ============================================================ */

export const SOURCE_KEYS = ['instagram', 'facebook', 'tiktok', 'whatsapp', 'youtube', 'google', 'friend', 'gym', 'other'];

export function sourceName(key) {
  return t('src_' + key);
}

export let refProviders = [];

let refSearchSeq = 0;

/*
 * «من رشّح لك» — بحث بالاسم بدل تحميل كل المتخصصين.
 * بنقرا الكارت العام (providerPublic) بس: هو اللي فيه الاسم والصورة
 * والتخصصات، ومقروء لغير المسجلين، ومفهوش أي بيانات دفع.
 * النتيجة: متخصصين حقيقيين بس (لهم اسم وتخصص)، ومن غير تكرار.
 */
function refProviderFromDoc(item) {
  return Object.assign({ email: item.id }, item.data());
}

function refIsReal(p) {
  if (!p || !p.name) return false;
  if (!providerSpecialties(p).length) return false;
  try { if (hideTestProviderFromMe(p)) return false; } catch (e) { /* تجاهل */ }
  return true;
}

function refDedupe(list) {
  const seen = {};
  const out = [];
  list.forEach(function (p) {
    let key = '';
    try { key = mailBase(p.email || ''); } catch (e) { key = String(p.email || '').toLowerCase(); }
    if (!key) key = String(p.name || '').toLowerCase();
    if (seen[key]) return;
    seen[key] = true;
    out.push(p);
  });
  return out;
}

async function searchReferrerProviders(term) {
  const q = String(term || '').trim();
  if (q.length < 2) return [];
  let list = [];
  try {
    const snapshot = await getDocs(query(
      collection(db, 'providerPublic'),
      where('name', '>=', q),
      where('name', '<=', q + '\uf8ff'),
      orderBy('name'),
      limit(8)
    ));
    list = snapshot.docs.map(refProviderFromDoc);
  } catch (error) {
    list = [];
  }
  /* لو البحث الحرفي ملقاش حاجة (حالة الأحرف)، دورة واحدة على الكارت العام
     كله — صغير بطبيعته — بمقارنة مش بتفرّق بين الكابيتال والسمول */
  if (!list.length) {
    try {
      const snapshot = await getDocs(query(collection(db, 'providerPublic'), limit(100)));
      const low = q.toLowerCase();
      list = snapshot.docs.map(refProviderFromDoc).filter(function (p) {
        return String(p.name || '').toLowerCase().indexOf(low) !== -1;
      });
    } catch (error) {
      list = [];
    }
  }
  return refDedupe(list.filter(refIsReal)).slice(0, 8);
}

let obRefSearch;
export function runIntake10() {
obRefSearch = document.getElementById('ob-ref-search');
if (obRefSearch) {
  obRefSearch.addEventListener('input', function () {
    clearTimeout(refSearchTimer);
    const seq = ++refSearchSeq;
    refSearchTimer = setTimeout(function () {
      searchReferrerProviders(obRefSearch.value).then(function (list) {
        if (seq !== refSearchSeq) return;   /* رد قديم اتأخر — منكتبوش فوق الأحدث */
        refProviders = list;
        renderReferrerRow();
      });
    }, 250);
  });
}
}

let refSearchTimer = 0;
