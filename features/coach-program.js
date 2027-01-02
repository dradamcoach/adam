/*
 * شاشة المدرب والقرص الدوّار والتأهيل.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من bindCoachProgram() (الدوال get*() بترجّع القيمة الحالية من app.js).
 */
import { doc, collection, getDocs, query, where } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getDoc } from './db-read.js?v=1';
import { MUSCLES } from '../i18n/body-terms.js?v=2';
import { SECTION_KEYS, makeExercise, dayCount } from './shapes.js?v=3';
import { BODY_PARTS } from './lists.js?v=5';
import { heavyPhase } from '../rehab-templates.js';

let driveFilesBox, showRehab, setDoc, updateDoc, REHAB_TEMPLATES, db, t, fill, setStatusMessage, muscleName, days, daysShort, sectionIconSvg, setIconLabel, sectionName, bodyPartName, sportName, clientsScreen, tabNutrition, approvedScopes, problemText, showScreen, hasManySessions, dayHasPlan, loadClients, addShot, coachExerciseItem, setCoachMode, showCoachDays, coachTarget, renderCoachSessions, addToTarget, libraryImageFor, pickLibraryImage, adamImgEl, persistSelf, exitSelfBuilder, showNutrition, prettyTime, loadCoachInjuryReports, notify, notifyProgramChange, tr, readLang, readCurrentProviderEmail, readCurrentProviderData, getLightbox, getLightboxTitle, getLightboxImages, readCoachWeek, readCoachRehab, getCoachDay, getCoachSession, readCurrentClient, readCurrentClientName, readCoachMode, getCoachTitle, getCoachMessage, getTargetSection, getCoachMuscle, getTabTraining, getTargetPhase, getSelfMode;

export function bindCoachProgram(deps) {
  ({ driveFilesBox, showRehab, setDoc, updateDoc, REHAB_TEMPLATES, db, t, fill, setStatusMessage, muscleName, days, daysShort, sectionIconSvg, setIconLabel, sectionName, bodyPartName, sportName, clientsScreen, tabNutrition, approvedScopes, problemText, showScreen, hasManySessions, dayHasPlan, loadClients, addShot, coachExerciseItem, setCoachMode, showCoachDays, coachTarget, renderCoachSessions, addToTarget, libraryImageFor, pickLibraryImage, adamImgEl, persistSelf, exitSelfBuilder, showNutrition, prettyTime, loadCoachInjuryReports, notify, notifyProgramChange, tr, readLang, readCurrentProviderEmail, readCurrentProviderData, getLightbox, getLightboxTitle, getLightboxImages, readCoachWeek, readCoachRehab, getCoachDay, getCoachSession, readCurrentClient, readCurrentClientName, readCoachMode, getCoachTitle, getCoachMessage, getTargetSection, getCoachMuscle, getTabTraining, getTargetPhase, getSelfMode } = deps);
}

let coachSections;
export function runCoachProgram1() {
coachSections = document.getElementById('coach-sections');
}

let dayTitle;
let restCheckbox;
export function runCoachProgram2() {
dayTitle = document.getElementById('day-title');
restCheckbox = document.getElementById('rest-day');
}

/*
 * اختيار العضلة المستهدفة لليوم — بيتحفظ في الشاشة بس (مش في البرنامج)
 * وبيستخدم كفلتر جاهز أول ما المدرب يفتح المكتبة، عشان ميضطرش يفلتر
 * بإيده كل مرة
 */
export function fillCoachMuscleSelect() {
  if (!getCoachMuscle()) return;
  const keep = getCoachMuscle().value;
  getCoachMuscle().innerHTML = '';

  const none = document.createElement('option');
  none.value = '';
  none.textContent = t('all_muscles');
  getCoachMuscle().appendChild(none);

  Object.keys(MUSCLES).forEach(function (key) {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = muscleName(key);
    getCoachMuscle().appendChild(option);
  });

  getCoachMuscle().value = keep;
}

export let trainingPanel;
export let rehabPanel;
export let injuriesPanel;
export function runCoachProgram3() {
trainingPanel = document.getElementById('training-panel');
rehabPanel = document.getElementById('rehab-panel');
injuriesPanel = document.getElementById('injuries-panel');
}

export let tabRehab;
export let tabInjuries;
export function runCoachProgram4() {
tabRehab = document.getElementById('tab-rehab');
tabInjuries = document.getElementById('tab-injuries');
}

export let tabConsult;
let tabConsultBadge;
export function runCoachProgram5() {
tabConsult = document.getElementById('tab-consult');
tabConsultBadge = document.getElementById('tab-consult-badge');
}

let consultNotesText;
let consultSaveBtn;
let consultMessage;
let consultRequestsList;
export let rehabBodyPart;
export let rehabInjury;
export let rehabAbout;
export let rehabCurrent;
export let rehabPhases;
export function runCoachProgram6() {
consultNotesText = document.getElementById('consult-notes-text');
consultSaveBtn = document.getElementById('consult-save-btn');
consultMessage = document.getElementById('consult-message');
consultRequestsList = document.getElementById('consult-requests-list');
getTabTraining().addEventListener('click', function () {
  saveCurrentDay();
  setCoachMode('training');
});
tabRehab.addEventListener('click', function () {
  saveCurrentDay();
  setCoachMode('rehab');
  showRehab();
});
tabNutrition.addEventListener('click', function () {
  saveCurrentDay();
  if (readCoachMode() === 'rehab') readRehabFields();
  setCoachMode('nutrition');
  showNutrition();
});
tabInjuries.addEventListener('click', function () {
  saveCurrentDay();
  if (readCoachMode() === 'rehab') readRehabFields();
  setCoachMode('injuries');
  loadCoachInjuryReports();
});
tabConsult.addEventListener('click', function () {
  saveCurrentDay();
  if (readCoachMode() === 'rehab') readRehabFields();
  setCoachMode('consult');
  loadCoachConsultNotes();
});
consultSaveBtn.addEventListener('click', async function () {
  if (!readCurrentClient() || !readCurrentProviderEmail()) return;
  consultMessage.textContent = t('saving');
  try {
    await setDoc(doc(db, 'consultNotes', consultNoteDocId(readCurrentClient(), readCurrentProviderEmail())), {
      clientEmail: readCurrentClient(),
      providerEmail: readCurrentProviderEmail(),
      providerName: (readCurrentProviderData() && readCurrentProviderData().name) || '',
      text: consultNotesText.value.trim(),
      updatedAt: new Date().toISOString()
    });

    // أي طلب استشارة من العميل ده ليا لسه "في انتظار الرد" يتحوّل
    // لـ "تم الرد" بمجرد ما أحفظ ملاحظتي — عشان العميل يعرف إنه اترد عليه
    try {
      const rows = await fetchConsultRequestsFor(readCurrentClient(), readCurrentProviderEmail());
      const pending = rows.filter(function (row) { return (row.status || 'pending') !== 'answered'; });
      await Promise.all(pending.map(function (row) {
        return updateDoc(doc(db, 'consultRequests', row.id), {
          status: 'answered',
          answeredAt: new Date().toISOString()
        });
      }));
      // العميل يعرف إن اترد عليه — بس لو كان فعلًا مستني رد
      if (pending.length) {
        const replier = (readCurrentProviderData() && readCurrentProviderData().name) || '';
        notify(readCurrentClient(), 'consult_reply', {
          target: 'consult',
          params: function () { return { name: replier || t('chat_sender_coach') }; }
        });
      }
      await renderCoachConsultRequests();
      await refreshConsultBadge(readCurrentClient());
    } catch (markError) {
      // الملاحظة اتحفظت فعلاً — لو تحديث حالة الطلبات فشل مش هنفشّل الحفظ
    }

    setStatusMessage(consultMessage, t('consult_saved_msg'), 'success');
  } catch (error) {
    consultMessage.textContent = problemText(error);
  }
});
document.getElementById('back-btn').addEventListener('click', function () {
  if (getSelfMode()) { exitSelfBuilder(); return; }
  showScreen(clientsScreen);
  loadClients();
});
/*
 * اسم اليوم/الحصة بيتسجّل وهو بيتكتب — قبل كده لو المدرب كتب الاسم
 * وبعدين ضاف تمرين، الشاشة كانت بتترسم تاني والاسم يضيع
 */
dayTitle.addEventListener('input', function () {
  if (readCoachWeek()[getCoachDay()]) coachTarget().title = dayTitle.value.trim();
});
restCheckbox.addEventListener('change', function () {
  if (readCoachWeek()[getCoachDay()] && getCoachSession() === 0) {
    readCoachWeek()[getCoachDay()].rest = restCheckbox.checked;
    renderCoachSessions();
  }
});
document.getElementById('add-btn').addEventListener('click', function () {
  const nameInput = document.getElementById('ex-name');
  const setsInput = document.getElementById('ex-sets');
  const repsInput = document.getElementById('ex-reps');

  if (!nameInput.value.trim() || !setsInput.value || !repsInput.value.trim()) {
    getCoachMessage().textContent = t('fill_ex');
    return;
  }

  addToTarget(makeExercise({
    name: nameInput.value.trim(),
    sets: Number(setsInput.value),
    reps: repsInput.value.trim(),
    rest: document.getElementById('ex-rest').value.trim(),
    load: document.getElementById('ex-load').value.trim(),
    rpe: document.getElementById('ex-rpe').value.trim(),
    tempo: document.getElementById('ex-tempo').value.trim()
  }));

  nameInput.value = '';
  setsInput.value = '';
  repsInput.value = '';
  document.getElementById('ex-rest').value = '';
  document.getElementById('ex-load').value = '';
  document.getElementById('ex-rpe').value = '';
  document.getElementById('ex-tempo').value = '';
});
document.getElementById('save-btn').addEventListener('click', async function () {
  saveCurrentDay();
  if (getSelfMode()) { await persistSelf(true); return; }
  if (!readCurrentClient()) {
    getCoachMessage().textContent = document.documentElement.lang === 'en' ? 'Open a client from your list first, then save their programme.' : 'افتح عميلًا من قائمتك أولًا، ثم احفظ برنامجه.';
    return;
  }
  if (docTooBig({ week: readCoachWeek() }, getCoachMessage())) return;
  getCoachMessage().textContent = t('saving');
  try {
    await setDoc(doc(db, 'workouts', readCurrentClient()), { week: readCoachWeek() }, { merge: true });
    setStatusMessage(getCoachMessage(), t('saved'), 'success');
    notifyProgramChange('workout', 'training');
  } catch (error) {
    getCoachMessage().textContent = problemText(error);
  }
});
/* ============================ التأهيل — شاشة المدرب ============================ */

rehabBodyPart = document.getElementById('rehab-bodypart');
rehabInjury = document.getElementById('rehab-injury');
rehabAbout = document.getElementById('rehab-about');
rehabCurrent = document.getElementById('rehab-current');
rehabPhases = document.getElementById('rehab-phases');
}

// بتاخد إيميل العميل والمتخصص وترجّع معرّف مستند ملاحظات الاستشارة
// الخاص بيهم (كل متخصص له ملاحظاته الخاصة عن نفس العميل، منفصلة عن
// باقي أعضاء الفريق)
export function consultNoteDocId(clientEmail, providerEmail) {
  return clientEmail + '__' + providerEmail;
}

/* تاريخ مقروء لأي حقل createdAt/updatedAt (ISO) — بيرجع فاضي لو التاريخ بايظ */
export function consultDateText(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString(readLang() === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB');
  } catch (error) {
    return '';
  }
}

/*
 * طلبات الاستشارة اللي بعتها عميل معيّن لمتخصص معيّن. المتخصص (isCoach)
 * مسموحله يقرا كل الطلبات، فبنجيبها كلها ونفلتر هنا — نفس اللي بيحصل
 * في بلاغات الإصابة بالظبط
 */
async function fetchConsultRequestsFor(clientEmailValue, providerEmail) {
  /* Phase 3.3: المتخصص بيقرا الطلبات اللي جاياله هو بس */
  const snapshot = await getDocs(query(collection(db, 'consultRequests'), where('providerEmail', '==', providerEmail)));
  return snapshot.docs
    .map(function (item) { return Object.assign({ id: item.id }, item.data()); })
    .filter(function (row) { return row.clientEmail === clientEmailValue && row.providerEmail === providerEmail; })
    .sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });
}

export function consultRequestCard(row) {
  const item = document.createElement('li');
  item.className = 'injury-report-card status-' + ((row.status || 'pending') === 'answered' ? 'done' : 'requested');

  const body = document.createElement('div');
  body.className = 'client-name';
  body.style.whiteSpace = 'pre-wrap';
  body.textContent = row.text || '';
  item.appendChild(body);
  if (Array.isArray(row.files) && row.files.length) item.appendChild(driveFilesBox(row.files));

  const meta = document.createElement('div');
  meta.className = 'ex-meta';
  const when = consultDateText(row.createdAt);
  meta.textContent = ((row.status || 'pending') === 'answered' ? t('consult_status_answered') : t('consult_status_pending'))
    + (when ? ' — ' + t('consult_asked_on') + ' ' + when : '');
  item.appendChild(meta);

  return item;
}

export async function renderCoachConsultRequests() {
  if (!consultRequestsList) return;
  consultRequestsList.innerHTML = '';
  try {
    const rows = await fetchConsultRequestsFor(readCurrentClient(), readCurrentProviderEmail());
    if (!rows.length) {
      const empty = document.createElement('li');
      empty.className = 'section-empty';
      empty.textContent = t('consult_no_requests');
      consultRequestsList.appendChild(empty);
      return;
    }
    rows.forEach(function (row) {
      consultRequestsList.appendChild(consultRequestCard(row));
    });
  } catch (error) {
    // لو القراءة فشلت مش هنوقف باقي الشاشة — الملاحظات نفسها أهم
  }
}

/* عداد صغير على تبويب "استشارة" بعدد الطلبات اللي لسه محدش رد عليها */
export async function refreshConsultBadge(email) {
  if (!tabConsultBadge) return;
  tabConsultBadge.classList.add('hidden');
  tabConsultBadge.textContent = '';
  if (!readCurrentProviderEmail()) return;
  try {
    const rows = await fetchConsultRequestsFor(email, readCurrentProviderEmail());
    const pending = rows.filter(function (row) { return (row.status || 'pending') !== 'answered'; }).length;
    if (pending) {
      tabConsultBadge.textContent = pending;
      tabConsultBadge.classList.remove('hidden');
    }
  } catch (error) {
    // مش مشكلة لو فشل تحميل العداد
  }
}

export async function loadCoachConsultNotes() {
  if (!readCurrentClient() || !readCurrentProviderEmail()) return;
  consultNotesText.value = '';
  consultMessage.textContent = t('loading');
  try {
    const noteDoc = await getDoc(doc(db, 'consultNotes', consultNoteDocId(readCurrentClient(), readCurrentProviderEmail())));
    consultNotesText.value = (noteDoc.exists() && noteDoc.data().text) || '';
    await renderCoachConsultRequests();
    consultMessage.textContent = '';
  } catch (error) {
    consultMessage.textContent = problemText(error);
  }
}

/*
 * أي مدرب أو متخصص عنده عميل في فريقه لازم يقدر يبني له أي جزء من
 * البرنامج (تمرين/تأهيل/تغذية) أو يكتب استشارة، من غير ما يتقيّد
 * بتخصصه هو بالذات — طلب صريح من صاحب المنصة إن أي حد يفتح عميل
 * يلاقي كل الأدوات قدامه ويقدر يشتغل معاه بأي حاجة يحتاجها، مش بس
 * الحاجة المرتبطة بتخصصه. تبويب "إصابات" فاضل متاح للكل دايمًا زي
 * ما كان، وتبويب "استشارة" (ملاحظات حرة) بقى متاح للكل كمان عشان
 * أي حد (حتى المدرب) يقدر يدوّن ملاحظة سريعة من غير برنامج رسمي.
 */
/*
 * الأقسام اللي بتتفتح للمتخصص في برنامج العميل بتتحدد من تخصصاته
 * المعتمدة. مثال: حساب "مدرب" معتمد بيفتحله قسم التمرين؛ لما يضيف
 * "أخصائي تغذية" وصاحب المنصة يوافق، قسم التغذية بيتفتح كمان.
 * صاحب المنصة والفريق الإداري بيشوفوا الأقسام كلها دايمًا.
 * تبويب الإصابات مفتوح للكل — أي متخصص لازم يشوف بلاغ إصابة عميله.
 */
export function applyCoachScopeTabs() {
  const scopes = approvedScopes();

  getTabTraining().classList.toggle('hidden', scopes.indexOf('training') === -1);
  tabRehab.classList.toggle('hidden', scopes.indexOf('rehab') === -1);
  tabNutrition.classList.toggle('hidden', scopes.indexOf('nutrition') === -1);
  tabConsult.classList.toggle('hidden', scopes.indexOf('consult') === -1);
  const tabPhysioEl = document.getElementById('tab-physio');
  if (tabPhysioEl) tabPhysioEl.classList.toggle('hidden', scopes.indexOf('physio') === -1 && scopes.indexOf('physio_view') === -1);

  if (scopes.indexOf('training') !== -1) return 'training';
  if (scopes.indexOf('rehab') !== -1) return 'rehab';
  if (scopes.indexOf('physio') !== -1) return 'physio';
  if (scopes.indexOf('nutrition') !== -1) return 'nutrition';
  if (scopes.indexOf('consult') !== -1) return 'consult';
  // تخصص ملوش أقسام برنامج (زي المساج) — بيفتح على الإصابات
  return 'injuries';
}

/* ---------- القرص الدوّار ---------- */

const DIAL_RADIUS = 98;

const DIAL_RADIUS_SMALL = 88;

export function dialRadius() {
  return window.innerWidth <= 380 ? DIAL_RADIUS_SMALL : DIAL_RADIUS;
}

export function renderDial(ringId, dayNameId, subId, week, selected, onPick, describe) {
  const info = describe || function (day, index) {
    return {
      hasPlan: dayHasPlan(day),
      title: tr(day.title) || days()[index],
      sub: day.rest ? t('rest_msg')
         : (dayCount(day) ? fill('count_ex', { n: dayCount(day) }) : t('no_plan')),
      isRest: !!day.rest
    };
  };
  const ring = document.getElementById(ringId);
  const step = 360 / 7;
  const ringRotation = -selected * step;
  const radius = dialRadius();

  ring.innerHTML = '';
  ring.style.transform = 'rotate(' + ringRotation + 'deg)';

  daysShort().forEach(function (name, index) {
    const angle = index * step;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'dial-day';
    if (index === selected) button.classList.add('active');
    if (info(week[index], index).hasPlan) button.classList.add('has-plan');

    button.style.transform = 'rotate(' + angle + 'deg) translateY(-' + radius + 'px)';

    const label = document.createElement('span');
    label.textContent = name;
    label.style.transform = 'rotate(' + (-(angle + ringRotation)) + 'deg)';
    button.appendChild(label);

    button.addEventListener('click', function () {
      onPick(index);
    });

    ring.appendChild(button);
  });

  const described = info(week[selected], selected);
  document.getElementById(dayNameId).textContent = described.title;

  const sub = document.getElementById(subId);
  sub.textContent = described.sub;
  sub.classList.toggle('rest', !!described.isRest);
}

/* قرص الأسبوع (من v6): عدد تمارين كل يوم تحت اسمه، وإجمالي الأسبوع تحت القرص */
export function coachDialCounts() {
  const ring = document.getElementById('coach-ring');
  if (!ring || !Array.isArray(readCoachWeek())) return;
  let total = 0;
  Array.prototype.forEach.call(ring.querySelectorAll('.dial-day'), function (btn, index) {
    const day = readCoachWeek()[index];
    if (!day) return;
    const n = dayCount(day);
    total += n;
    const span = btn.querySelector('span');
    if (!span) return;
    const mark = document.createElement('small');
    mark.className = 'dial-n' + (day.rest ? ' rest' : '');
    mark.textContent = day.rest ? t('dial_rest_short') : String(n);
    span.appendChild(mark);
    btn.classList.toggle('dial-has-n', true);
  });
  const out = document.getElementById('coach-dial-total');
  if (out) out.textContent = total ? fill('dial_week_total', { n: total }) : t('dial_week_empty');
}

export function saveCurrentDay() {
  if (!readCoachWeek()[getCoachDay()]) return;
  coachTarget().title = dayTitle.value.trim();
  if (getCoachSession() === 0) readCoachWeek()[getCoachDay()].rest = restCheckbox.checked;
}

/* حصص العميل في اليوم ده من جدوله الأسبوعي: [{ sport, time }] مترتبة بالمعاد */
export function clientScheduleForDay(data, dayIndex) {
  const rows = (data && Array.isArray(data.sportSchedule)) ? data.sportSchedule : [];
  return rows.filter(function (r) { return r.day === dayIndex && r.sport; })
    .sort(function (a, b) { return String(a.time || '99').localeCompare(String(b.time || '99')); });
}

export function scheduleSessionText(row) {
  return sportName(row.sport) + (row.time ? ' ' + prettyTime(row.time) : '');
}

export function fillSectionPicker() {
  const keep = getTargetSection().value;
  getTargetSection().innerHTML = '';
  SECTION_KEYS.forEach(function (key) {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = sectionName(key);
    getTargetSection().appendChild(option);
  });
  getTargetSection().value = keep || 'main';
  if (!getTargetSection().value) getTargetSection().value = 'main';
}

export function showCoachDay() {
  if (getCoachTitle() && readCurrentClientName()) {
    getCoachTitle().textContent = fill('program_of', { name: readCurrentClientName() });
  }

  const wholeDay = readCoachWeek()[getCoachDay()];
  const day = coachTarget();
  dayTitle.value = day.title;
  restCheckbox.checked = wholeDay.rest;
  /* يوم الراحة بيخص اليوم كله، مش حصة لوحدها */
  const restLabel = restCheckbox.closest('label');
  if (restLabel) restLabel.classList.toggle('hidden', getCoachSession() > 0);
  dayTitle.placeholder = hasManySessions(wholeDay) ? t('session_title_ph') : t('day_title');
  renderCoachSessions();

  coachSections.innerHTML = '';

  SECTION_KEYS.forEach(function (key) {
    const list = day.sections[key];

    const block = document.createElement('div');
    block.className = 'section-block';

    const head = document.createElement('div');
    head.className = 'section-head';
    { const sp = adamImgEl('sec', key, 'sec-photo'); if (sp) head.appendChild(sp); }

    const title = document.createElement('div');
    title.className = 'section-name';
    setIconLabel(title, sectionIconSvg(key), sectionName(key));

    const count = document.createElement('div');
    count.className = 'section-count';
    count.textContent = list.length ? fill('count_ex', { n: list.length }) : '';

    head.appendChild(title);
    head.appendChild(count);
    block.appendChild(head);

    if (!list.length) {
      const empty = document.createElement('div');
      empty.className = 'section-empty';
      empty.textContent = t('section_empty');
      block.appendChild(empty);
    } else {
      const ul = document.createElement('ul');
      list.forEach(function (exercise, index) {
        ul.appendChild(coachExerciseItem(exercise, function () {
          list.splice(index, 1);
          showCoachDay();
        }, null));
      });
      block.appendChild(ul);

      const hint = document.createElement('div');
      hint.className = 'edit-hint';
      hint.textContent = t('tap_to_edit');
      block.appendChild(hint);
    }

    coachSections.appendChild(block);
  });

  showCoachDays();
  document.dispatchEvent(new Event('adam-builder-paint'));
}

/*
 * حد المستند الواحد في Firestore حوالي 1 ميجا. الصور اللي بتتحط على
 * التمارين بتتخزن جوه مستند البرنامج نفسه، يعني برنامج فيه صور كتير
 * ممكن يعدّي الحد فيفشل الحفظ برسالة غامضة ويضيع تعديل المدرب.
 * الدالة دي بتقيس حجم المستند قبل ما نبعته، وبترجّع رسالة تحذير
 * مفهومة بدل ما نسيب Firestore يرفض من غير ما المدرب يعرف السبب.
 * (الحل الجذري إن الصور تروح Firebase Storage — ده مخطط له بعدين)
 */
const FIRESTORE_DOC_LIMIT = 1048576;

const DOC_SIZE_SAFE_LIMIT = 900000;

function docSizeBytes(data) {
  try {
    return new Blob([JSON.stringify(data)]).size;
  } catch (error) {
    try { return JSON.stringify(data).length; } catch (innerError) { return 0; }
  }
}

/* بترجّع true لو المستند كبير أوي ولازم نوقف الحفظ */
export function docTooBig(data, messageEl) {
  const size = docSizeBytes(data);
  if (size > DOC_SIZE_SAFE_LIMIT) {
    if (messageEl) messageEl.textContent = t('doc_too_big');
    return true;
  }
  if (size > DOC_SIZE_SAFE_LIMIT * 0.75 && messageEl) {
    // تحذير بس — الحفظ بيكمل عادي
    setStatusMessage(messageEl, t('doc_size_warning'), 'warning');
  }
  return false;
}

export let templatePick;
let templatePhotoBox;
let templatePhotoPreview;
let templatePhotoBtn;
export function runCoachProgram7() {
templatePick = document.getElementById('template-pick');
// معاينة/رفع صورة لبرنامج التأهيل المختار في القائمة (rehab_<id> في libraryImages)
templatePhotoBox = document.getElementById('template-photo-box');
templatePhotoPreview = document.getElementById('template-photo-preview');
templatePhotoBtn = document.getElementById('template-photo-btn');
templatePick.addEventListener('change', updateTemplatePhotoPreview);
if (templatePhotoBtn) {
  templatePhotoBtn.addEventListener('click', function () {
    const id = templatePick.value;
    if (!id) {
      getCoachMessage().textContent = t('pick_template_first');
      return;
    }
    pickLibraryImage('rehab_' + id);
  });
}
if (templatePhotoPreview) {
  templatePhotoPreview.addEventListener('click', function () {
    const id = templatePick.value;
    if (!id) return;
    const photo = libraryImageFor('rehab_' + id);
    if (!photo) return;
    const template = REHAB_TEMPLATES.filter(function (item) { return item.id === id; })[0];
    getLightboxTitle().textContent = template ? template.name[readLang()] : '';
    getLightboxImages().innerHTML = '';
    addShot(photo, '');
    getLightbox().classList.remove('hidden');
  });
}
}

/* مناطق بلاغ العميل: قائمة البرامج تبدأ بها، والاختيار للمختص */
const REGION_AREA = { 'deltoid-front': 'shoulder', 'deltoid-side': 'shoulder', 'deltoid-rear': 'shoulder', traps: 'neck', neck: 'neck', lowerback: 'lower_back', lats: 'lower_back', midback: 'lower_back', quads: 'knee', hamstrings: 'knee', calves: 'ankle', tibialis: 'ankle', biceps: 'elbow', triceps: 'elbow', forearms: 'wrist', glutes: 'hip', adductors: 'hip', abductors: 'hip' };
let reportedAreas = [];
export function setReportedInjury(report) {
  const place = report && report.injuryMap && report.injuryMap.place;
  let areas = place && BODY_PARTS[place] ? [place] : [];
  if (!areas.length) areas = ((report && report.bodyParts) || []).filter(function (x) { return BODY_PARTS[x]; });
  if (!areas.length) areas = ((report && report.bodyParts) || []).map(function (x) { return REGION_AREA[x]; }).filter(Boolean);
  reportedAreas = areas.filter(function (x, i) { return areas.indexOf(x) === i; });
  fillTemplatePicker();
}

export function fillTemplatePicker() {
  const keep = templatePick.value;
  templatePick.innerHTML = '';

  const none = document.createElement('option');
  none.value = '';
  none.textContent = t('pick_template');
  templatePick.appendChild(none);

  const add = function (parent, template) {
    const option = document.createElement('option');
    option.value = template.id;
    option.dataset.part = template.bodyPart || '';
    option.textContent = bodyPartName(template.bodyPart) + ' — ' + template.name[readLang()];
    parent.appendChild(option);
  };
  const reported = REHAB_TEMPLATES.filter(function (x) { return reportedAreas.indexOf(x.bodyPart) !== -1; });
  if (reported.length) {
    const first = document.createElement('optgroup');
    first.label = (readLang() === 'en' ? 'Matches the client report: ' : 'يناسب بلاغ العميل: ') + reportedAreas.map(bodyPartName).join(readLang() === 'en' ? ', ' : '، ');
    reported.forEach(function (x) { add(first, x); });
    templatePick.appendChild(first);
    const rest = document.createElement('optgroup');
    rest.label = readLang() === 'en' ? 'Other programmes' : 'بقية البرامج';
    REHAB_TEMPLATES.filter(function (x) { return reported.indexOf(x) === -1; }).forEach(function (x) { add(rest, x); });
    templatePick.appendChild(rest);
  } else {
    REHAB_TEMPLATES.forEach(function (x) { add(templatePick, x); });
  }

  templatePick.value = keep;
  updateTemplatePhotoPreview();
}

export function updateTemplatePhotoPreview() {
  if (!templatePhotoBox || !templatePhotoPreview) return;
  const id = templatePick.value;
  const photo = id ? libraryImageFor('rehab_' + id) : '';
  if (photo) {
    templatePhotoPreview.src = photo;
    templatePhotoBox.classList.remove('hidden');
  } else {
    templatePhotoBox.classList.add('hidden');
    templatePhotoPreview.src = '';
  }
}

/* ينسخ البرنامج لبرنامج قابل للتعديل — مش مربوط بالبرنامج الأصلي */
export function applyTemplate(template) {
  return {
    bodyPart: template.bodyPart,
    injury: template.name[readLang()],
    about: template.about[readLang()],
    currentPhase: 0,
    phases: template.phases.map(function (phase) {
      return {
        name: phase.name[readLang()],
        goal: phase.goal[readLang()],
        criteria: phase.criteria[readLang()],
        exercises: phase.exercises.map(function (exercise) {
          return makeExercise({
            name: exercise.name[readLang()],
            sets: exercise.sets,
            reps: exercise.reps,
            rest: heavyPhase(phase) ? (readLang() === 'en' ? '2–3 min' : 'من دقيقتين إلى 3') : '',
            goal: exercise.goal ? exercise.goal[readLang()] : '',
            primaryMuscles: exercise.primaryMuscles ? exercise.primaryMuscles[readLang()] : '',
            secondaryMuscles: exercise.secondaryMuscles ? exercise.secondaryMuscles[readLang()] : '',
            origin: exercise.origin ? exercise.origin[readLang()] : '',
            insertion: exercise.insertion ? exercise.insertion[readLang()] : '',
            injuryBenefit: exercise.injuryBenefit ? exercise.injuryBenefit[readLang()] : ''
          });
        })
      };
    })
  };
}

export function fillBodyParts() {
  const keep = rehabBodyPart.value;
  rehabBodyPart.innerHTML = '';
  Object.keys(BODY_PARTS).forEach(function (key) {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = bodyPartName(key);
    rehabBodyPart.appendChild(option);
  });
  rehabBodyPart.value = keep || readCoachRehab().bodyPart || '';
}

export function readRehabFields() {
  readCoachRehab().bodyPart = rehabBodyPart.value;
  readCoachRehab().injury = rehabInjury.value.trim();
  readCoachRehab().about = rehabAbout.value.trim();
  readCoachRehab().currentPhase = Number(rehabCurrent.value) || 0;
}

export function fillPhasePickers() {
  const keepTarget = getTargetPhase().value;
  getTargetPhase().innerHTML = '';
  rehabCurrent.innerHTML = '';

  readCoachRehab().phases.forEach(function (phase, index) {
    const label = t('phase') + ' ' + (index + 1) + (phase.name ? ' — ' + tr(phase.name) : '');

    const option = document.createElement('option');
    option.value = String(index);
    option.textContent = label;
    getTargetPhase().appendChild(option);

    const currentOption = document.createElement('option');
    currentOption.value = String(index);
    currentOption.textContent = label;
    rehabCurrent.appendChild(currentOption);
  });

  if (keepTarget && Number(keepTarget) < readCoachRehab().phases.length) {
    getTargetPhase().value = keepTarget;
  }
  rehabCurrent.value = String(readCoachRehab().currentPhase);
}
