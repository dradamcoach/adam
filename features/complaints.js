/*
 * الشكاوى من ناحية العميل.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من initComplaints().
 */
import { doc, collection, getDocs, query, where } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { COACH_EMAIL } from '../firebase-config.js';
import { specialtyName } from '../providers.js';
import { stateScreen, stateText, stateRow } from './state-screens.js?v=2';

let setDoc, db, t, setStatusMessage, clientProfileScreen, showScreen, consultDateText, cmpErrText, loadClientConsultTeam, notify, getLang, getClientEmail, getClientName, getClientConsultTeam;

export function initComplaints(deps) {
  ({ setDoc, db, t, setStatusMessage, clientProfileScreen, showScreen, consultDateText, cmpErrText, loadClientConsultTeam, notify, getLang, getClientEmail, getClientName, getClientConsultTeam } = deps);

  complaintsScreen = document.getElementById('complaints-screen');
  cmpTypeTabs = document.getElementById('cmp-type-tabs');
  cmpAboutBox = document.getElementById('cmp-about-box');
  cmpAbout = document.getElementById('cmp-about');
  cmpPaymentHint = document.getElementById('cmp-payment-hint');
  cmpMedical = document.getElementById('cmp-medical');
  cmpText = document.getElementById('cmp-text');
  cmpSendBtn = document.getElementById('cmp-send-btn');
  cmpFormMsg = document.getElementById('cmp-form-msg');
  cmpAck = document.getElementById('cmp-ack');
  cmpList = document.getElementById('cmp-list');

  cmpTypeTabs.querySelectorAll('.tab').forEach(function (btn) {
    btn.addEventListener('click', function () { setComplaintType(btn.getAttribute('data-type')); });
  });

  document.getElementById('open-complaints-btn').addEventListener('click', function () {
    openComplaintsScreen();
  });

  document.getElementById('complaints-back-btn').addEventListener('click', function () {
    /* الرجوع لمكان اللي جاء منه: البروفايل اللي فيه زرار الشكاوى */
    showScreen(clientProfileScreen);
  });

  cmpSendBtn.addEventListener('click', async function () {
    if (cmpSending) return;
    const text = cmpText.value.trim();
    if (!text) {
      cmpFormMsg.textContent = t('complaints_need_text');
      return;
    }

    /* الدفع أو أي كلام صحي = مستعجلة: نوع إشعار مختلف، وترتيب مختلف عند صاحب المنصة */
    const escalated = (cmpType === 'payment') || (cmpMedical.checked === true);
    const sentType = cmpType;
    const aboutEmail = sentType === 'coach' ? String(cmpAbout.value || '') : '';
    const aboutName = aboutEmail ? complaintAboutName(aboutEmail) : '';

    cmpSending = true;
    cmpSendBtn.disabled = true;
    cmpFormMsg.textContent = t('saving');
    try {
      await setDoc(doc(db, 'complaints', 'cmp_' + Date.now()), {
        clientEmail: getClientEmail(),
        clientName: getClientName() || '',
        type: sentType,
        text: text,
        status: 'new',
        createdAt: new Date().toISOString(),
        lang: getLang(),
        medical: cmpMedical.checked === true,
        aboutEmail: aboutEmail,
        aboutName: aboutName
      });

      /* إشعار لصاحب المنصة — مش للعميل. الإيميل بيتبعت من Apps Script كمان */
      notify(COACH_EMAIL, escalated ? 'complaint_urgent' : 'complaint', {
        target: 'complaints_admin',
        about: getClientEmail(),
        aboutName: getClientName() || '',
        params: function () {
          return { name: getClientName() || getClientEmail(), type: complaintTypeLabel(sentType), text: text };
        }
      });

      cmpText.value = '';
      cmpMedical.checked = false;
      await loadClientComplaints();
      cmpAck.classList.remove('hidden');
      setStatusMessage(cmpFormMsg, t('complaints_sent_msg'), 'success');
      const done = stateScreen({
        id: 'cmp-done', pic: 'complaint',
        title: stateText('وصلتنا شكواك', 'وصلتنا شكواك', 'We got your complaint'),
        sub: stateText('سنرد عليك خلال يومي عمل.', 'سنرد عليك خلال يومي عمل.', 'We will reply within two business days.'),
        body: [stateRow(stateText('شكوى: ', 'شكوى: ', 'Complaint: ') + complaintTypeLabel(sentType), stateText('قيد المراجعة', 'قيد المراجعة', 'Under review'))],
        buttons: [{ id: 'cmp-done-home', label: stateText('الرئيسية', 'الرئيسية', 'Home'), onClick: function () { done.close(); showScreen(document.getElementById('client-screen')); } }]
      });
    } catch (error) {
      cmpFormMsg.textContent = cmpErrText(error);
    } finally {
      cmpSending = false;
      cmpSendBtn.disabled = false;
    }
  });
}

/* ============================================================
   الشكاوى — جانب العميل
   ------------------------------------------------------------
   العميل بيبعت شكوته، وتتحفظ في complaints بحالة "جديدة"، وبيوصل
   لصاحب المنصة إشعار في الجرس + إشعار موبايل. وبعدها بيشوفها في
   "شكاويي" مع حالتها ورد الفريق.
   بعد الإرسال العميل مالوش أي تعديل — ده متقيّد في القواعد نفسها
   مش في الواجهة بس. والرد بيتبعت من الإدارة، ومفيش أي رد تلقائي.
   ============================================================ */

export let complaintsScreen;
let cmpTypeTabs;
let cmpAboutBox;
let cmpAbout;
let cmpPaymentHint;
let cmpMedical;
let cmpText;
let cmpSendBtn;
let cmpFormMsg;
let cmpAck;
let cmpList;

const COMPLAINT_TYPES = ['coach', 'workout', 'payment', 'other'];
export const COMPLAINT_STATUSES = ['new', 'processing', 'replied', 'closed'];

export let cmpType = 'coach';
let cmpSending = false;
let cmpTeamReady = false;

export function complaintTypeLabel(type) {
  return t('complaints_type_' + (COMPLAINT_TYPES.indexOf(type) >= 0 ? type : 'other'));
}

export function complaintStatusLabel(status) {
  return t('complaints_status_' + (COMPLAINT_STATUSES.indexOf(status) >= 0 ? status : 'new'));
}

/* الشكوى عن المدرب = أي حد في فريق العميل، بنفس قايمة الاستشارة */
async function fillComplaintAbout() {
  if (!cmpAbout) return;
  const keep = cmpAbout.value;
  cmpAbout.innerHTML = '';
  const none = document.createElement('option');
  none.value = '';
  none.textContent = t('complaints_about_none');
  cmpAbout.appendChild(none);
  try {
    if (!cmpTeamReady) {
      await loadClientConsultTeam();
      cmpTeamReady = true;
    }
  } catch (error) {
    /* القايمة فاضية مش مشكلة — الشكوى بتتبعت من غير اسم */
  }
  getClientConsultTeam().forEach(function (member) {
    const option = document.createElement('option');
    option.value = member.email;
    option.textContent = member.name + ' — ' + specialtyName(member.specialty, getLang());
    cmpAbout.appendChild(option);
  });
  cmpAbout.value = keep;
}

function complaintAboutName(email) {
  const hit = getClientConsultTeam().filter(function (member) { return member.email === email; })[0];
  return hit ? hit.name : '';
}

export function setComplaintType(type) {
  cmpType = COMPLAINT_TYPES.indexOf(type) >= 0 ? type : 'coach';
  cmpTypeTabs.querySelectorAll('.tab').forEach(function (btn) {
    btn.classList.toggle('active', btn.getAttribute('data-type') === cmpType);
  });
  cmpAboutBox.classList.toggle('hidden', cmpType !== 'coach');
  cmpPaymentHint.classList.toggle('hidden', cmpType !== 'payment');
  if (cmpType === 'coach') fillComplaintAbout();
}

export async function openComplaintsScreen() {
  showScreen(complaintsScreen);
  cmpAck.classList.add('hidden');
  cmpFormMsg.textContent = '';
  setComplaintType(cmpType);
  await loadClientComplaints();
}

/* شكاوى العميل نفسه — الاستعلام لازم يكون مقيّد بإيميله زي الاستشارات */
async function fetchMyComplaints() {
  const snapshot = await getDocs(query(collection(db, 'complaints'), where('clientEmail', '==', getClientEmail())));
  return snapshot.docs
    .map(function (item) { return Object.assign({ id: item.id }, item.data()); })
    .filter(function (row) { return row.clientEmail === getClientEmail(); })
    .sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });
}

function complaintCard(row) {
  const status = COMPLAINT_STATUSES.indexOf(row.status) >= 0 ? row.status : 'new';
  const item = document.createElement('li');
  item.className = 'injury-report-card cmp-card ' + ((status === 'replied' || status === 'closed') ? 'status-done' : 'status-requested');

  const head = document.createElement('div');
  head.className = 'cmp-head';
  const pic = document.createElement('img');
  pic.src = 'assets/c/me-coach.webp';
  pic.alt = '';
  const title = document.createElement('span');
  const name = document.createElement('b');
  name.textContent = complaintTypeLabel(row.type);
  const state = document.createElement('small');
  state.textContent = complaintStatusLabel(status);
  title.append(name, state);
  head.append(pic, title);
  item.appendChild(head);

  if (row.aboutName) {
    const about = document.createElement('div');
    about.className = 'client-email';
    about.textContent = t('complaints_about_prefix') + ' ' + row.aboutName;
    item.appendChild(about);
  }

  const body = document.createElement('p');
  body.className = 'or';
  body.style.whiteSpace = 'pre-wrap';
  body.style.textAlign = 'start';
  body.textContent = row.text || '';
  item.appendChild(body);

  if (row.reply) {
    const replyTitle = document.createElement('div');
    replyTitle.className = 'ex-name';
    replyTitle.textContent = t('complaints_reply_title');
    item.appendChild(replyTitle);
    const reply = document.createElement('p');
    reply.className = 'or';
    reply.style.whiteSpace = 'pre-wrap';
    reply.style.textAlign = 'start';
    reply.textContent = row.reply;
    item.appendChild(reply);
  }

  const when = consultDateText(row.createdAt);
  if (when) {
    const meta = document.createElement('div');
    meta.className = 'ex-meta';
    meta.textContent = t('complaints_sent_on') + ' ' + when;
    item.appendChild(meta);
  }

  return item;
}

export async function loadClientComplaints() {
  if (!getClientEmail() || !cmpList) return;
  cmpList.innerHTML = '';
  try {
    const rows = await fetchMyComplaints();
    if (!rows.length) {
      const empty = document.createElement('li');
      empty.className = 'section-empty';
      empty.textContent = t('complaints_empty');
      cmpList.appendChild(empty);
      return;
    }
    rows.forEach(function (row) { cmpList.appendChild(complaintCard(row)); });
  } catch (error) {
    const fail = document.createElement('li');
    fail.className = 'message';
    fail.textContent = cmpErrText(error);
    cmpList.appendChild(fail);
  }
}
