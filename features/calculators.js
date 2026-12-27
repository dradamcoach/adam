/*
 * الحاسبات والمتابعة وتقارير InBody.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من bindCalculators() (الدوال get*() بترجّع القيمة الحالية من app.js).
 */
import { doc } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getDoc } from './db-read.js?v=1';
import { formatClock, muscleKey as sessMuscleKey } from '../adam-progress.js?v=2';
import { MUSCLES } from '../i18n/body-terms.js?v=2';
import { dateStamp } from './shapes.js?v=1';

let loadAskBox, sqL, pgFmtKg, renderProgressSummary, setDoc, db, t, setStatusMessage, coachScreen, clientScreen, problemText, showScreen, adamEmptyArt, calcResultLine, saveSessionNote, clearIbPickedImage, openProgress, saveInbodyDoc, saveCheckinsDoc, renderInbodyList, renderCheckinList, ibClearAi, ibAnalyzeEntry, readLang, getProgressReturnScreen, readProgressTargetEmail, readCurrentClient, readClientEmail, getCalcMessage, getBmrActivitySelect, getMacroGoalSelect, getMACRO_GOALS, getIbWeightInput, getIbBodyfatInput, getIbMuscleInput, getIbVisceralInput, getIbWaterInput, getIbMessage, getInbodyEntries, getCheckinEntries, getProgressAppointment, readProgressSessions, getIbPickedImage, getIbAiExtra;

export function bindCalculators(deps) {
  ({ loadAskBox, sqL, pgFmtKg, renderProgressSummary, setDoc, db, t, setStatusMessage, coachScreen, clientScreen, problemText, showScreen, adamEmptyArt, calcResultLine, saveSessionNote, clearIbPickedImage, openProgress, saveInbodyDoc, saveCheckinsDoc, renderInbodyList, renderCheckinList, ibClearAi, ibAnalyzeEntry, readLang, getProgressReturnScreen, readProgressTargetEmail, readCurrentClient, readClientEmail, getCalcMessage, getBmrActivitySelect, getMacroGoalSelect, getMACRO_GOALS, getIbWeightInput, getIbBodyfatInput, getIbMuscleInput, getIbVisceralInput, getIbWaterInput, getIbMessage, getInbodyEntries, getCheckinEntries, getProgressAppointment, readProgressSessions, getIbPickedImage, getIbAiExtra } = deps);
}

let bmiWeightInput;
let bmiHeightInput;
let bmiResult;
let bmrGenderSelect;
let bmrAgeInput;
let bmrWeightInput;
let bmrHeightInput;
let bmrResult;
let macroTdeeInput;
let rmWeightInput;
let rmRepsInput;
let rmResult;
let rmTable;
let macroWeightInput;
let macroResult;
let hrAgeInput;
let hrRestingInput;
let hrResult;
let waterWeightInput;
let waterMinutesInput;
let waterResult;
let unitKgInput;
let unitLbInput;
let unitCmInput;
let unitFtInput;
let unitInInput;
let unitKmInput;
let unitMiInput;
export let progressForClientLabel;
let PROGRESS_PANELS;
let PROGRESS_TABS;
export let ibDateInput;
export function runCalculators1() {
/* ---------- BMI ---------- */
bmiWeightInput = document.getElementById('bmi-weight');
bmiHeightInput = document.getElementById('bmi-height');
bmiResult = document.getElementById('bmi-result');
document.getElementById('bmi-calc-btn').addEventListener('click', function () {
  const weight = parseFloat(bmiWeightInput.value);
  const height = parseFloat(bmiHeightInput.value);
  if (!weight || !height) {
    getCalcMessage().textContent = t('calc_need_numbers');
    return;
  }
  getCalcMessage().textContent = '';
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
bmrGenderSelect = document.getElementById('bmr-gender');
bmrAgeInput = document.getElementById('bmr-age');
bmrWeightInput = document.getElementById('bmr-weight');
bmrHeightInput = document.getElementById('bmr-height');
bmrResult = document.getElementById('bmr-result');
macroTdeeInput = document.getElementById('macro-tdee');
document.getElementById('bmr-calc-btn').addEventListener('click', function () {
  const age = parseFloat(bmrAgeInput.value);
  const weight = parseFloat(bmrWeightInput.value);
  const height = parseFloat(bmrHeightInput.value);
  if (!age || !weight || !height) {
    getCalcMessage().textContent = t('calc_need_numbers');
    return;
  }
  getCalcMessage().textContent = '';

  // معادلة Mifflin-St Jeor
  let bmr = (10 * weight) + (6.25 * height) - (5 * age);
  bmr += (bmrGenderSelect.value === 'male') ? 5 : -161;

  const activityFactor = parseFloat(getBmrActivitySelect().value) || 1.2;
  const tdee = bmr * activityFactor;
  lastComputedTDEE = Math.round(tdee);

  bmrResult.innerHTML = '';
  bmrResult.appendChild(calcResultLine(t('calc_bmr_label'), Math.round(bmr) + ' ' + t('kcal_day')));
  bmrResult.appendChild(calcResultLine(t('calc_tdee_label'), lastComputedTDEE + ' ' + t('kcal_day')));
  bmrResult.classList.remove('hidden');

  if (!macroTdeeInput.value) macroTdeeInput.value = lastComputedTDEE;
});
/* ---------- 1RM + جدول العدات ---------- */
rmWeightInput = document.getElementById('rm-weight');
rmRepsInput = document.getElementById('rm-reps');
rmResult = document.getElementById('rm-result');
rmTable = document.getElementById('rm-table');
document.getElementById('rm-calc-btn').addEventListener('click', function () {
  const weight = parseFloat(rmWeightInput.value);
  const reps = parseFloat(rmRepsInput.value);
  if (!weight || !reps) {
    getCalcMessage().textContent = t('calc_need_numbers');
    return;
  }
  getCalcMessage().textContent = '';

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
macroWeightInput = document.getElementById('macro-weight');
macroResult = document.getElementById('macro-result');
document.getElementById('macro-calc-btn').addEventListener('click', function () {
  const weight = parseFloat(macroWeightInput.value);
  const manualTdee = parseFloat(macroTdeeInput.value);
  const tdee = manualTdee || lastComputedTDEE;

  if (!weight || !tdee) {
    getCalcMessage().textContent = t('calc_need_numbers');
    return;
  }
  getCalcMessage().textContent = '';

  const goal = getMACRO_GOALS().filter(function (item) { return item.value === getMacroGoalSelect().value; })[0] || getMACRO_GOALS()[0];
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
hrAgeInput = document.getElementById('hr-age');
hrRestingInput = document.getElementById('hr-resting');
hrResult = document.getElementById('hr-result');
document.getElementById('hr-calc-btn').addEventListener('click', function () {
  const age = parseFloat(hrAgeInput.value);
  if (!age) {
    getCalcMessage().textContent = t('calc_need_numbers');
    return;
  }
  getCalcMessage().textContent = '';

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
waterWeightInput = document.getElementById('water-weight');
waterMinutesInput = document.getElementById('water-minutes');
waterResult = document.getElementById('water-result');
document.getElementById('water-calc-btn').addEventListener('click', function () {
  const weight = parseFloat(waterWeightInput.value);
  if (!weight) {
    getCalcMessage().textContent = t('calc_need_numbers');
    return;
  }
  getCalcMessage().textContent = '';

  const minutes = parseFloat(waterMinutesInput.value) || 0;
  const baseMl = weight * 35;
  const activityMl = (minutes / 30) * 350;
  const totalLiters = (baseMl + activityMl) / 1000;

  waterResult.innerHTML = '';
  waterResult.appendChild(calcResultLine(t('calc_water_label'), totalLiters.toFixed(1) + ' ' + t('calc_liters')));
  waterResult.classList.remove('hidden');
});
/* ---------- تحويل الوحدات ---------- */
unitKgInput = document.getElementById('unit-kg');
unitLbInput = document.getElementById('unit-lb');
unitCmInput = document.getElementById('unit-cm');
unitFtInput = document.getElementById('unit-ft');
unitInInput = document.getElementById('unit-in');
unitKmInput = document.getElementById('unit-km');
unitMiInput = document.getElementById('unit-mi');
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
/* ============================ المتابعة والتقدم (InBody + تقارير + مواعيد) ============================ */

progressForClientLabel = document.getElementById('progress-for-client');
PROGRESS_PANELS = {
  inbody: document.getElementById('progress-inbody'),
  checkins: document.getElementById('progress-checkins'),
  appt: document.getElementById('progress-appt'),
  photos: document.getElementById('progress-photos'),
  watch: document.getElementById('progress-watch'),
  sessions: document.getElementById('progress-sessions'),
  load: document.getElementById('progress-load'),
  tests: document.getElementById('progress-tests')
};
PROGRESS_TABS = {
  inbody: document.getElementById('pgtab-inbody'),
  checkins: document.getElementById('pgtab-checkins'),
  appt: document.getElementById('pgtab-appt'),
  photos: document.getElementById('pgtab-photos'),
  watch: document.getElementById('pgtab-watch'),
  sessions: document.getElementById('pgtab-sessions'),
  load: document.getElementById('pgtab-load'),
  tests: document.getElementById('pgtab-tests')
};
Object.keys(PROGRESS_TABS).forEach(function (key) {
  PROGRESS_TABS[key].addEventListener('click', function () {
    showProgressTab(key);
  });
});
ibDateInput = document.getElementById('ib-date');
ibDateInput.addEventListener('input', paintIbDate);
ibDateInput.addEventListener('change', paintIbDate);
}

let lastComputedTDEE = null;

const RM_PERCENT_TABLE = [100, 95, 90, 85, 80, 75, 70, 65, 60];

const RM_REPS_TABLE = [1, 2, 4, 6, 8, 10, 12, 15, 20];

const KG_PER_LB = 0.45359237;

const CM_PER_IN = 2.54;

const KM_PER_MI = 1.609344;

function unitFtInToCm() {
  const feet = parseFloat(unitFtInput.value) || 0;
  const inches = parseFloat(unitInInput.value) || 0;
  if (!feet && !inches) { unitCmInput.value = ''; return; }
  unitCmInput.value = Math.round((feet * 12 + inches) * CM_PER_IN);
}

export function showProgressTab(key) {
  Object.keys(PROGRESS_PANELS).forEach(function (k) {
    PROGRESS_PANELS[k].classList.toggle('hidden', k !== key);
    PROGRESS_TABS[k].classList.toggle('active', k === key);
    PROGRESS_TABS[k].setAttribute('aria-pressed', String(k === key));
  });
}

export function paintIbDate() {
  const display = document.getElementById('ib-date-display');
  const iso = ibDateInput.value;
  display.textContent = iso ? iso.split('-').reverse().join('/') : 'DD/MM/YYYY';
}

export function setIbDate(value) {
  ibDateInput.value = value;
  paintIbDate();
}

let ibNotesInput;
export let ibFile;
export let ibFileLabel;
export function runCalculators2() {
ibNotesInput = document.getElementById('ib-notes');
ibFile = document.getElementById('ib-file');
ibFileLabel = document.querySelector('#ib-file-label span');
}

export let ibList;
export let ibSummary;
let ciPeriodSelect;
let ciEnergySelect;
let ciSleepSelect;
let ciSorenessSelect;
let ciAdherenceSelect;
let ciNoteInput;
export let ciMessage;
export let ciList;
export let apptDateInput;
export let apptTimeInput;
export let apptNoteInput;
export let apptMessage;
let apptCurrent;
export function runCalculators3() {
ibList = document.getElementById('ib-list');
ibSummary = document.getElementById('ib-progress-summary');
ciPeriodSelect = document.getElementById('ci-period');
ciEnergySelect = document.getElementById('ci-energy');
ciSleepSelect = document.getElementById('ci-sleep');
ciSorenessSelect = document.getElementById('ci-soreness');
ciAdherenceSelect = document.getElementById('ci-adherence');
ciNoteInput = document.getElementById('ci-note');
ciMessage = document.getElementById('ci-message');
ciList = document.getElementById('ci-list');
apptDateInput = document.getElementById('appt-date');
apptTimeInput = document.getElementById('appt-time');
apptNoteInput = document.getElementById('appt-note');
apptMessage = document.getElementById('appt-message');
apptCurrent = document.getElementById('appt-current');
}

/* ============================================================
   «خلّصت» — ملخص بعد ما العميل يقفل التمرين (من تصميم v6 · done)
   بيظهر بس لو اتحفظت جلسة فيها مجموعات، ويتقفل بزرار أو بالضغط برّه.
   ============================================================ */
export function showWorkoutDone(entry) {
  if (!entry || !entry.sets) return;
  const old = document.getElementById('wd-sheet');
  if (old) old.remove();
  const wrap = document.createElement('div');
  wrap.className = 'wd-sheet';
  wrap.id = 'wd-sheet';
  wrap.setAttribute('role', 'dialog');
  wrap.setAttribute('aria-modal', 'true');
  const card = document.createElement('div');
  card.className = 'wd-card';
  const art = document.createElement('img');
  art.className = 'wd-art'; art.alt = ''; art.src = 'adam-icons/trophy.webp';
  art.onerror = function () { art.remove(); };
  const h = document.createElement('h3');
  h.textContent = sqL('أحسنت! أنهيت تمرينك', 'Well done! Workout finished');
  const stats = document.createElement('div');
  stats.className = 'pg-sum-stats';
  [[formatClock(entry.dur || 0), sqL('المدة', 'time')], [entry.ex.length, sqL('تمرين', 'exercises')], [entry.sets, sqL('مجموعة', 'sets')]].forEach(function (x) {
    const d = document.createElement('div');
    const b = document.createElement('b'); b.textContent = String(x[0]);
    const sp = document.createElement('span'); sp.textContent = x[1];
    d.append(b, sp);
    stats.appendChild(d);
  });
  card.append(art, h, stats);
  if (entry.vol) {
    const v = document.createElement('p');
    v.className = 'wd-vol';
    v.textContent = sqL('حجم التمرين اليوم: ', 'Today’s volume: ') + pgFmtKg(entry.vol);
    const why = document.createElement('p');
    why.className = 'hint-text wd-why';
    why.textContent = sqL('حجم التمرين = الوزن × عدد التكرارات في كل مجموعة. وزيادته تدريجيًا من أسبوع إلى آخر علامة على تقدّمك.', 'Volume = weight × reps for every set. Raising it little by little week to week shows you are progressing.');
    card.append(v, why);
  }
  const row = document.createElement('div');
  row.className = 'wd-actions';
  const close = function () { wrap.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = function (e) { if (e.key === 'Escape') close(); };
  const go = document.createElement('button');
  go.type = 'button';
  go.className = 'wd-go';
  go.textContent = sqL('شاهد تقدّمك', 'See your progress');
  go.addEventListener('click', function () { close(); const b = document.getElementById('open-progress-btn'); if (b) b.click(); });
  const ok = document.createElement('button');
  ok.type = 'button';
  ok.className = 'secondary';
  ok.textContent = sqL('تم', 'Done');
  ok.addEventListener('click', close);
  row.append(go, ok);
  if (readClientEmail()) card.appendChild(loadAskBox(readClientEmail(), entry));
  card.appendChild(row);
  wrap.appendChild(card);
  wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
  document.addEventListener('keydown', onKey);
  document.body.appendChild(wrap);
}

/* ---------- سجل الجلسات في شاشة المتابعة (من v6) ---------- */
function sessionStatText(row) {
  const parts = [];
  if (row.dur) parts.push(t('sess_duration') + ': ' + formatClock(row.dur));
  if (row.vol) parts.push(t('sess_volume') + ': ' + Math.round(row.vol).toLocaleString('en-US') + ' ' + (readLang() === 'ar' ? 'كجم' : 'kg'));
  parts.push((Number(row.sets) || 0) + ' ' + t('sess_sets'));
  return parts.join(' · ');
}

function sessionPainText(pain) {
  if (!pain) return '';
  const key = sessMuscleKey(pain.area);
  const name = (MUSCLES[key] && (readLang() === 'en' ? MUSCLES[key].en : MUSCLES[key].ar)) || pain.area || '';
  return t('sess_pain') + ': ' + (Number(pain.level) || 0) + '/10' + (name ? ' · ' + name : '') + (pain.note ? ' · ' + pain.note : '');
}

export function renderSessionsPanel() {
  const box = document.getElementById('progress-sessions');
  if (!box) return;
  try { renderProgressSummary(); } catch (e) { /* الملخص اختياري */ }
  box.innerHTML = '';
  const intro = document.createElement('div');
  intro.className = 'add-box';
  const h = document.createElement('h3');
  h.textContent = t('sess_title');
  const hint = document.createElement('p');
  hint.className = 'hint-text';
  hint.textContent = t('sess_hint');
  intro.append(h, hint);
  box.appendChild(intro);

  if (!readProgressSessions().length) {
    const empty = document.createElement('p');
    empty.className = 'hint-text';
    empty.textContent = t('sess_empty');
    adamEmptyArt(empty, 'notebook');
    box.appendChild(empty);
    return;
  }

  const canNote = readProgressTargetEmail() !== readClientEmail() || !readClientEmail();
  readProgressSessions().slice(0, 20).forEach(function (row) {
    const card = document.createElement('div');
    card.className = 'add-box';
    const title = document.createElement('h3');
    title.textContent = row.date + (row.title ? ' — ' + row.title : '');
    const stats = document.createElement('p');
    stats.className = 'hint-text';
    stats.textContent = sessionStatText(row);
    card.append(title, stats);

    if (row.pain) {
      const pain = document.createElement('p');
      pain.className = 'message error';
      pain.textContent = sessionPainText(row.pain);
      card.appendChild(pain);
    }

    if (!canNote) {
      if (row.note) {
        const n = document.createElement('p');
        n.className = 'hint-text';
        n.textContent = row.note;
        card.appendChild(n);
      }
      box.appendChild(card);
      return;
    }
    const note = document.createElement('textarea');
    note.rows = 2;
    note.placeholder = t('sess_note_ph');
    note.value = row.note || '';
    const save = document.createElement('button');
    save.type = 'button';
    save.className = 'secondary';
    save.textContent = t('sess_note_save');
    const msg = document.createElement('p');
    msg.className = 'message';
    save.addEventListener('click', async function () {
      save.disabled = true;
      try {
        await saveSessionNote(row.id, note.value);
        setStatusMessage(msg, t('sess_note_saved'), 'success');
      } catch (error) {
        msg.textContent = t('problem') + ((error && error.message) || '');
      }
      save.disabled = false;
    });
    card.append(note, save, msg);
    box.appendChild(card);
  });
}

const CI_PERIODS = [
  { value: 'daily', key: 'period_daily' },
  { value: 'weekly', key: 'period_weekly' },
  { value: 'monthly', key: 'period_monthly' }
];

let CI_SCALE;
let CI_SORENESS;
export function runCalculators4() {
CI_SCALE = [1, 2, 3, 4, 5].map(function (n) { return { value: String(n), key: 'scale_level_' + n }; });
CI_SORENESS = [1, 2, 3, 4, 5].map(function (n) { return { value: String(n), key: 'soreness_level_' + n }; });
document.getElementById('open-progress-btn').addEventListener('click', function () {
  openProgress(readClientEmail(), clientScreen, false);
});
document.getElementById('open-progress-coach-btn').addEventListener('click', function () {
  openProgress(readCurrentClient(), coachScreen, true);
});
document.getElementById('progress-back-btn').addEventListener('click', function () {
  showScreen(getProgressReturnScreen() || clientScreen);
});
}

const CI_ADHERENCE = [
  { value: 'full', key: 'adherence_full' },
  { value: 'partial', key: 'adherence_partial' },
  { value: 'none', key: 'adherence_none' }
];

function fillSelectFromList(select, list) {
  const keep = select.value;
  select.innerHTML = '';
  list.forEach(function (item) {
    const option = document.createElement('option');
    option.value = item.value;
    option.textContent = t(item.key);
    select.appendChild(option);
  });
  if (keep) select.value = keep;
}

export function fillCheckinSelects() {
  fillSelectFromList(ciPeriodSelect, CI_PERIODS);
  fillSelectFromList(ciEnergySelect, CI_SCALE);
  fillSelectFromList(ciSleepSelect, CI_SCALE);
  fillSelectFromList(ciSorenessSelect, CI_SORENESS);
  fillSelectFromList(ciAdherenceSelect, CI_ADHERENCE);
}

/*
 * صور الإنبودي بقت في مستند لوحدها لكل قياس: inbody/{email}/scans/{id}
 * قبل كده الصورة كانت جوه المستند الأم، وقياس واحد بصورته حوالي ١٠٠KB،
 * فالعميل بعد ٩-١٠ قياسات كان المستند هيتملى (حد Firestore ١MB) والحفظ يقف.
 * دلوقتي المستند الأم فيه الأرقام بس + hasImage، والصورة بتتحمل وقت العرض.
 * القياسات القديمة بتتنقل لوحدها أول ما حد يحفظ (من غير ما حاجة تتمسح)،
 * ولو كتابة الصورة فشلت لأي سبب بتفضل جوه القياس زي الأول.
 */
export const ibScanCache = {};

export function ibIsInlineImage(url) {
  return typeof url === 'string' && url.indexOf('data:') === 0;
}

export async function ibWriteScan(email, entry) {
  await setDoc(doc(db, 'inbody', email, 'scans', entry.id), {
    imageUrl: entry.imageUrl,
    entryId: entry.id,
    date: entry.date || '',
    updatedAt: new Date().toISOString()
  });
  ibScanCache[email + '/' + entry.id] = entry.imageUrl;
}

export async function ibLoadScan(email, entryId) {
  const key = email + '/' + entryId;
  if (ibScanCache[key]) return ibScanCache[key];
  try {
    const snap = await getDoc(doc(db, 'inbody', email, 'scans', entryId));
    const url = snap.exists() ? (snap.data().imageUrl || '') : '';
    if (url) ibScanCache[key] = url;
    return url;
  } catch (error) {
    return '';
  }
}

export function runCalculators5() {
document.getElementById('ib-remove-image').addEventListener('click', function () {
  clearIbPickedImage();
});
document.getElementById('ib-add-btn').addEventListener('click', async function () {
  const weight = parseFloat(getIbWeightInput().value);
  if (!readProgressTargetEmail() || !weight) {
    getIbMessage().textContent = t('calc_need_numbers');
    return;
  }

  const entry = {
    id: 'ib_' + Date.now(),
    date: ibDateInput.value || dateStamp(new Date()),
    weight: weight,
    bodyFat: getIbBodyfatInput().value ? parseFloat(getIbBodyfatInput().value) : null,
    muscleMass: getIbMuscleInput().value ? parseFloat(getIbMuscleInput().value) : null,
    visceralFat: getIbVisceralInput().value ? parseFloat(getIbVisceralInput().value) : null,
    bodyWater: getIbWaterInput().value ? parseFloat(getIbWaterInput().value) : null,
    notes: ibNotesInput.value.trim()
  };
  if (getIbPickedImage()) entry.imageUrl = getIbPickedImage();
  /* أرقام زيادة قراها فريق الإنبودي من الصورة (BMR، كتلة الدهون، ...) */
  if (getIbAiExtra()) { entry.extra = getIbAiExtra(); entry.source = 'photo'; }

  getInbodyEntries().push(entry);

  try {
    getIbMessage().textContent = t('saving');
    await saveInbodyDoc();
    getIbWeightInput().value = '';
    getIbBodyfatInput().value = '';
    getIbMuscleInput().value = '';
    getIbVisceralInput().value = '';
    getIbWaterInput().value = '';
    ibNotesInput.value = '';
    clearIbPickedImage();
    ibClearAi();
    setIbDate(dateStamp(new Date()));
    renderInbodyList();
    setStatusMessage(getIbMessage(), t('ib_saved_msg'), 'success');
    /* المحلّل بيشتغل لوحده بعد الحفظ */
    ibAnalyzeEntry(entry.id);
  } catch (error) {
    getInbodyEntries().pop();
    getIbMessage().textContent = problemText(error);
  }
});
/* ---------- تقارير المتابعة ---------- */

document.getElementById('ci-add-btn').addEventListener('click', async function () {
  if (!readProgressTargetEmail()) return;

  const entry = {
    id: 'ci_' + Date.now(),
    date: dateStamp(new Date()),
    period: ciPeriodSelect.value,
    energy: ciEnergySelect.value,
    sleep: ciSleepSelect.value,
    soreness: ciSorenessSelect.value,
    adherence: ciAdherenceSelect.value,
    note: ciNoteInput.value.trim()
  };

  getCheckinEntries().push(entry);

  try {
    ciMessage.textContent = t('saving');
    await saveCheckinsDoc();
    ciNoteInput.value = '';
    renderCheckinList();
    setStatusMessage(ciMessage, t('checkin_saved_msg'), 'success');
  } catch (error) {
    getCheckinEntries().pop();
    ciMessage.textContent = problemText(error);
  }
});
}

export function ibEntryLine(label, value, unit, previous) {
  if (value === null || value === undefined) return null;
  const line = document.createElement('div');
  line.className = 'calc-line';
  const labelEl = document.createElement('span');
  labelEl.textContent = label;
  const valueEl = document.createElement('strong');
  let text = value + ' ' + unit;
  if (previous !== null && previous !== undefined) {
    const diff = +(value - previous).toFixed(1);
    if (diff !== 0) text += ' (' + (diff > 0 ? '+' : '') + diff + ')';
  }
  valueEl.textContent = text;
  line.appendChild(labelEl);
  line.appendChild(valueEl);
  return line;
}

/* ---------- مواعيد القياس ---------- */

export function renderAppointment() {
  apptCurrent.innerHTML = '';

  if (!getProgressAppointment() || !getProgressAppointment().date) {
    apptDateInput.value = '';
    apptTimeInput.value = '';
    apptNoteInput.value = '';
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = t('no_appt_set');
    apptCurrent.appendChild(empty);
    apptCurrent.classList.remove('hidden');
    return;
  }

  apptDateInput.value = getProgressAppointment().date;
  apptTimeInput.value = getProgressAppointment().time || '';
  apptNoteInput.value = getProgressAppointment().note || '';

  const title = document.createElement('h3');
  title.textContent = t('next_appt_label');
  apptCurrent.appendChild(title);
  apptCurrent.appendChild(calcResultLine(t('next_appt_label'), getProgressAppointment().date + (getProgressAppointment().time ? ' ' + getProgressAppointment().time : '')));

  if (getProgressAppointment().note) {
    const note = document.createElement('p');
    note.className = 'hint-text';
    note.textContent = getProgressAppointment().note;
    apptCurrent.appendChild(note);
  }

  apptCurrent.classList.remove('hidden');
}
