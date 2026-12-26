/*
 * الحاسبات: BMI وBMR والماكروز والنبض والماء وتحويل الوحدات.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من initCalculators().
 */

let t, showScreen, calculatorsScreen, clientScreen, coachScreen;
let calcReturnScreen = null;

export function initCalculators(deps) {
  ({ t, showScreen, calculatorsScreen, clientScreen, coachScreen } = deps);
}

const calcTabsBar = document.getElementById('calc-tabs');
const calcMessage = document.getElementById('calc-message');

const CALC_PANELS = {
  bmi: document.getElementById('calc-bmi'),
  bmr: document.getElementById('calc-bmr'),
  '1rm': document.getElementById('calc-1rm'),
  macro: document.getElementById('calc-macro'),
  hr: document.getElementById('calc-hr'),
  water: document.getElementById('calc-water'),
  unit: document.getElementById('calc-unit')
};
const CALC_TABS = {
  bmi: document.getElementById('cctab-bmi'),
  bmr: document.getElementById('cctab-bmr'),
  '1rm': document.getElementById('cctab-1rm'),
  macro: document.getElementById('cctab-macro'),
  hr: document.getElementById('cctab-hr'),
  water: document.getElementById('cctab-water'),
  unit: document.getElementById('cctab-unit')
};

function showCalcTab(key) {
  Object.keys(CALC_PANELS).forEach(function (k) {
    CALC_PANELS[k].classList.toggle('hidden', k !== key);
    CALC_TABS[k].classList.toggle('active', k === key);
  });
  calcMessage.textContent = '';
}

Object.keys(CALC_TABS).forEach(function (key) {
  CALC_TABS[key].addEventListener('click', function () {
    showCalcTab(key);
  });
});

const bmrActivitySelect = document.getElementById('bmr-activity');
const macroGoalSelect = document.getElementById('macro-goal');

const CALC_ACTIVITY_LEVELS = [
  { value: '1.2', key: 'act_level_sedentary' },
  { value: '1.375', key: 'act_level_light' },
  { value: '1.55', key: 'act_level_moderate' },
  { value: '1.725', key: 'act_level_active' },
  { value: '1.9', key: 'act_level_very_active' }
];
const MACRO_GOALS = [
  { value: 'maintenance', key: 'goal_maintenance', factor: 1 },
  { value: 'cutting', key: 'goal_cutting', factor: 0.85 },
  { value: 'aggressive_cut', key: 'goal_aggressive_cut', factor: 0.75 },
  { value: 'bulking', key: 'goal_bulking', factor: 1.1 },
  { value: 'aggressive_bulk', key: 'goal_aggressive_bulk', factor: 1.2 }
];

export function fillCalcSelects() {
  const activeActivity = bmrActivitySelect.value;
  bmrActivitySelect.innerHTML = '';
  CALC_ACTIVITY_LEVELS.forEach(function (item) {
    const option = document.createElement('option');
    option.value = item.value;
    option.textContent = t(item.key);
    bmrActivitySelect.appendChild(option);
  });
  if (activeActivity) bmrActivitySelect.value = activeActivity;

  const activeGoal = macroGoalSelect.value;
  macroGoalSelect.innerHTML = '';
  MACRO_GOALS.forEach(function (item) {
    const option = document.createElement('option');
    option.value = item.value;
    option.textContent = t(item.key);
    macroGoalSelect.appendChild(option);
  });
  if (activeGoal) macroGoalSelect.value = activeGoal;
}

export function openCalculators(returnScreen) {
  calcReturnScreen = returnScreen;
  fillCalcSelects();
  showScreen(calculatorsScreen);
  showCalcTab('bmi');
}

document.getElementById('open-calc-btn').addEventListener('click', function () {
  openCalculators(clientScreen);
});
document.getElementById('open-calc-coach-btn').addEventListener('click', function () {
  openCalculators(coachScreen);
});
document.getElementById('calc-back-btn').addEventListener('click', function () {
  showScreen(calcReturnScreen || clientScreen);
});

function calcResultLine(label, value) {
  const line = document.createElement('div');
  line.className = 'calc-line';
  const labelEl = document.createElement('span');
  labelEl.textContent = label;
  const valueEl = document.createElement('strong');
  valueEl.textContent = value;
  line.appendChild(labelEl);
  line.appendChild(valueEl);
  return line;
}

/* ---------- BMI ---------- */
const bmiWeightInput = document.getElementById('bmi-weight');
const bmiHeightInput = document.getElementById('bmi-height');
const bmiResult = document.getElementById('bmi-result');

document.getElementById('bmi-calc-btn').addEventListener('click', function () {
  const weight = parseFloat(bmiWeightInput.value);
  const height = parseFloat(bmiHeightInput.value);
  if (!weight || !height) {
    calcMessage.textContent = t('calc_need_numbers');
    return;
  }
  calcMessage.textContent = '';
  const heightM = height / 100;
  const bmi = weight / (heightM * heightM);

  let categoryKey = 'bmi_cat_normal';
  if (bmi < 18.5) categoryKey = 'bmi_cat_under';
  else if (bmi >= 25 && bmi < 30) categoryKey = 'bmi_cat_over';
  else if (bmi >= 30) categoryKey = 'bmi_cat_obese';

  bmiResult.innerHTML = '';
  bmiResult.appendChild(calcResultLine(t('calc_bmi_label'), bmi.toFixed(1) + ' — ' + t(categoryKey)));
  bmiResult.classList.remove('hidden');
});

/* ---------- BMR / TDEE ---------- */
const bmrGenderSelect = document.getElementById('bmr-gender');
const bmrAgeInput = document.getElementById('bmr-age');
const bmrWeightInput = document.getElementById('bmr-weight');
const bmrHeightInput = document.getElementById('bmr-height');
const bmrResult = document.getElementById('bmr-result');
const macroTdeeInput = document.getElementById('macro-tdee');
let lastComputedTDEE = null;

document.getElementById('bmr-calc-btn').addEventListener('click', function () {
  const age = parseFloat(bmrAgeInput.value);
  const weight = parseFloat(bmrWeightInput.value);
  const height = parseFloat(bmrHeightInput.value);
  if (!age || !weight || !height) {
    calcMessage.textContent = t('calc_need_numbers');
    return;
  }
  calcMessage.textContent = '';

  // معادلة Mifflin-St Jeor
  let bmr = (10 * weight) + (6.25 * height) - (5 * age);
  bmr += (bmrGenderSelect.value === 'male') ? 5 : -161;

  const activityFactor = parseFloat(bmrActivitySelect.value) || 1.2;
  const tdee = bmr * activityFactor;
  lastComputedTDEE = Math.round(tdee);

  bmrResult.innerHTML = '';
  bmrResult.appendChild(calcResultLine(t('calc_bmr_label'), Math.round(bmr) + ' ' + t('kcal_day')));
  bmrResult.appendChild(calcResultLine(t('calc_tdee_label'), lastComputedTDEE + ' ' + t('kcal_day')));
  bmrResult.classList.remove('hidden');

  if (!macroTdeeInput.value) macroTdeeInput.value = lastComputedTDEE;
});

/* ---------- 1RM + جدول العدات ---------- */
const rmWeightInput = document.getElementById('rm-weight');
const rmRepsInput = document.getElementById('rm-reps');
const rmResult = document.getElementById('rm-result');
const rmTable = document.getElementById('rm-table');

const RM_PERCENT_TABLE = [100, 95, 90, 85, 80, 75, 70, 65, 60];
const RM_REPS_TABLE = [1, 2, 4, 6, 8, 10, 12, 15, 20];

document.getElementById('rm-calc-btn').addEventListener('click', function () {
  const weight = parseFloat(rmWeightInput.value);
  const reps = parseFloat(rmRepsInput.value);
  if (!weight || !reps) {
    calcMessage.textContent = t('calc_need_numbers');
    return;
  }
  calcMessage.textContent = '';

  // معادلة Epley لتقدير الرفعة القصوى
  const oneRM = (reps <= 1) ? weight : weight * (1 + reps / 30);

  rmResult.innerHTML = '';
  rmResult.appendChild(calcResultLine(t('calc_rm_label'), Math.round(oneRM) + ' ' + t('calc_kg')));
  rmResult.classList.remove('hidden');

  rmTable.innerHTML = '';
  const title = document.createElement('h3');
  title.textContent = t('calc_rm_table_title');
  rmTable.appendChild(title);
  RM_PERCENT_TABLE.forEach(function (pct, index) {
    const row = document.createElement('div');
    row.className = 'rm-table-row';
    const left = document.createElement('span');
    left.textContent = pct + '% — ' + RM_REPS_TABLE[index] + ' ' + t('ex_reps');
    const right = document.createElement('strong');
    right.textContent = Math.round(oneRM * pct / 100) + ' ' + t('calc_kg');
    row.appendChild(left);
    row.appendChild(right);
    rmTable.appendChild(row);
  });
});

/* ---------- الماكروز ---------- */
const macroWeightInput = document.getElementById('macro-weight');
const macroResult = document.getElementById('macro-result');

document.getElementById('macro-calc-btn').addEventListener('click', function () {
  const weight = parseFloat(macroWeightInput.value);
  const manualTdee = parseFloat(macroTdeeInput.value);
  const tdee = manualTdee || lastComputedTDEE;

  if (!weight || !tdee) {
    calcMessage.textContent = t('calc_need_numbers');
    return;
  }
  calcMessage.textContent = '';

  const goal = MACRO_GOALS.filter(function (item) { return item.value === macroGoalSelect.value; })[0] || MACRO_GOALS[0];
  const targetCalories = Math.round(tdee * goal.factor);

  // بروتين أعلى شوية في التنشيف للحفاظ على الكتلة العضلية
  const isCutGoal = (goal.value === 'cutting' || goal.value === 'aggressive_cut');
  const proteinPerKg = isCutGoal ? 2.2 : 1.8;
  const proteinG = Math.round(weight * proteinPerKg);
  const proteinCal = proteinG * 4;

  const fatCal = targetCalories * 0.25;
  const fatG = Math.round(fatCal / 9);

  const carbCal = Math.max(0, targetCalories - proteinCal - fatCal);
  const carbG = Math.round(carbCal / 4);

  macroResult.innerHTML = '';
  macroResult.appendChild(calcResultLine(t('calc_macro_cal_label'), targetCalories + ' ' + t('kcal_day')));
  macroResult.appendChild(calcResultLine(t('calc_macro_protein_label'), proteinG + ' ' + t('calc_g')));
  macroResult.appendChild(calcResultLine(t('calc_macro_carbs_label'), carbG + ' ' + t('calc_g')));
  macroResult.appendChild(calcResultLine(t('calc_macro_fat_label'), fatG + ' ' + t('calc_g')));
  macroResult.classList.remove('hidden');
});

/* ---------- مناطق نبض القلب ---------- */
const hrAgeInput = document.getElementById('hr-age');
const hrRestingInput = document.getElementById('hr-resting');
const hrResult = document.getElementById('hr-result');

document.getElementById('hr-calc-btn').addEventListener('click', function () {
  const age = parseFloat(hrAgeInput.value);
  if (!age) {
    calcMessage.textContent = t('calc_need_numbers');
    return;
  }
  calcMessage.textContent = '';

  const maxHr = 220 - age;
  const resting = parseFloat(hrRestingInput.value) || 0;
  const zoneKeys = ['calc_hr_zone1', 'calc_hr_zone2', 'calc_hr_zone3', 'calc_hr_zone4', 'calc_hr_zone5'];
  const zoneRanges = [[0.5, 0.6], [0.6, 0.7], [0.7, 0.8], [0.8, 0.9], [0.9, 1.0]];

  function zoneHr(fraction) {
    if (resting) return Math.round((maxHr - resting) * fraction + resting); // معادلة Karvonen
    return Math.round(maxHr * fraction);
  }

  hrResult.innerHTML = '';
  hrResult.appendChild(calcResultLine(t('calc_hr_maxhr_label'), Math.round(maxHr) + ' ' + t('calc_bpm')));
  zoneRanges.forEach(function (range, index) {
    hrResult.appendChild(calcResultLine(t(zoneKeys[index]), zoneHr(range[0]) + ' - ' + zoneHr(range[1]) + ' ' + t('calc_bpm')));
  });
  hrResult.classList.remove('hidden');
});

/* ---------- الماء ---------- */
const waterWeightInput = document.getElementById('water-weight');
const waterMinutesInput = document.getElementById('water-minutes');
const waterResult = document.getElementById('water-result');

document.getElementById('water-calc-btn').addEventListener('click', function () {
  const weight = parseFloat(waterWeightInput.value);
  if (!weight) {
    calcMessage.textContent = t('calc_need_numbers');
    return;
  }
  calcMessage.textContent = '';

  const minutes = parseFloat(waterMinutesInput.value) || 0;
  const baseMl = weight * 35;
  const activityMl = (minutes / 30) * 350;
  const totalLiters = (baseMl + activityMl) / 1000;

  waterResult.innerHTML = '';
  waterResult.appendChild(calcResultLine(t('calc_water_label'), totalLiters.toFixed(1) + ' ' + t('calc_liters')));
  waterResult.classList.remove('hidden');
});

/* ---------- تحويل الوحدات ---------- */
const unitKgInput = document.getElementById('unit-kg');
const unitLbInput = document.getElementById('unit-lb');
const unitCmInput = document.getElementById('unit-cm');
const unitFtInput = document.getElementById('unit-ft');
const unitInInput = document.getElementById('unit-in');
const unitKmInput = document.getElementById('unit-km');
const unitMiInput = document.getElementById('unit-mi');

const KG_PER_LB = 0.45359237;
const CM_PER_IN = 2.54;
const KM_PER_MI = 1.609344;

unitKgInput.addEventListener('input', function () {
  const kg = parseFloat(unitKgInput.value);
  unitLbInput.value = kg ? +(kg / KG_PER_LB).toFixed(1) : '';
});
unitLbInput.addEventListener('input', function () {
  const lb = parseFloat(unitLbInput.value);
  unitKgInput.value = lb ? +(lb * KG_PER_LB).toFixed(1) : '';
});

unitCmInput.addEventListener('input', function () {
  const cm = parseFloat(unitCmInput.value);
  if (!cm) { unitFtInput.value = ''; unitInInput.value = ''; return; }
  const totalIn = cm / CM_PER_IN;
  unitFtInput.value = Math.floor(totalIn / 12);
  unitInInput.value = +(totalIn % 12).toFixed(1);
});
function unitFtInToCm() {
  const feet = parseFloat(unitFtInput.value) || 0;
  const inches = parseFloat(unitInInput.value) || 0;
  if (!feet && !inches) { unitCmInput.value = ''; return; }
  unitCmInput.value = Math.round((feet * 12 + inches) * CM_PER_IN);
}
unitFtInput.addEventListener('input', unitFtInToCm);
unitInInput.addEventListener('input', unitFtInToCm);

unitKmInput.addEventListener('input', function () {
  const km = parseFloat(unitKmInput.value);
  unitMiInput.value = km ? +(km / KM_PER_MI).toFixed(2) : '';
});
unitMiInput.addEventListener('input', function () {
  const mi = parseFloat(unitMiInput.value);
  unitKmInput.value = mi ? +(mi * KM_PER_MI).toFixed(2) : '';
});

