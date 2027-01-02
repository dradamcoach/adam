/*
 * الاشتراكات ولوحة التحكم وإدارة الوصول والأدوار.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من bindSubscriptions() (الدوال get*() بترجّع القيمة الحالية من app.js).
 */
import { renderCompanyPlansAdmin } from './company-sub.js?v=11';
import { doc, deleteField, collection, getDocs } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getDoc } from './db-read.js?v=1';
import { COACH_EMAIL } from '../firebase-config.js';
import { SPECIALTIES, specialtyName } from '../providers.js';

import { paymentResult } from './checkout.js?v=5';

let privateData, loadChalAdmin, loadAdminComplaints, loadStoriesAdmin, loadLeadsAdmin, loadProviderApplicationsAdmin, loadRewardsAdmin, getDocsCached, setDoc, updateDoc, deleteDoc, auth, db, t, fill, DELETE_ICON_SVG, setStatusMessage, providerSubscriptionScreen, trialEndedScreen, clientsScreen, clientScreen, subscriptionScreen, adminPanelScreen, providerSpecialties, specialtiesHaveFlag, providerPendingSpecialties, fillSpecialtyCheckboxes, readSpecialtyCheckboxes, specialtyListName, problemText, showScreen, trialDaysLeft, adamFigure, loadClients, renderAdminTabs, renderCoachTiles, isFullAdminAccount, accessOverrideActive, isAccessBlocked, fetchPlans, fetchPaymentSettings, fetchPaymentPrivate, planName, planEffectivePrice, planDurationMonths, fillPlanDurationSelect, renderPlansInto, chatReportErrText, fetchWelcomeSettings, fillProductCategorySelect, loadStoreProductsAdmin, loadStoreOrdersAdmin, notify, loadSocialAdmin, readLang, readCurrentProviderEmail, readCurrentProviderSpecialty, readClientEmail, getPaymentSettings, getPaymentPrivateSettings, getPaymentPrivateOk, getLeadsPendingCount, getWelcomeSettings, getJoinPending;

export function bindSubscriptions(deps) {
  ({ privateData, loadChalAdmin, loadAdminComplaints, loadStoriesAdmin, loadLeadsAdmin, loadProviderApplicationsAdmin, loadRewardsAdmin, getDocsCached, setDoc, updateDoc, deleteDoc, auth, db, t, fill, DELETE_ICON_SVG, setStatusMessage, providerSubscriptionScreen, trialEndedScreen, clientsScreen, clientScreen, subscriptionScreen, adminPanelScreen, providerSpecialties, specialtiesHaveFlag, providerPendingSpecialties, fillSpecialtyCheckboxes, readSpecialtyCheckboxes, specialtyListName, problemText, showScreen, trialDaysLeft, adamFigure, loadClients, renderAdminTabs, renderCoachTiles, isFullAdminAccount, accessOverrideActive, isAccessBlocked, fetchPlans, fetchPaymentSettings, fetchPaymentPrivate, planName, planEffectivePrice, planDurationMonths, fillPlanDurationSelect, renderPlansInto, chatReportErrText, fetchWelcomeSettings, fillProductCategorySelect, loadStoreProductsAdmin, loadStoreOrdersAdmin, notify, loadSocialAdmin, readLang, readCurrentProviderEmail, readCurrentProviderSpecialty, readClientEmail, getPaymentSettings, getPaymentPrivateSettings, getPaymentPrivateOk, getLeadsPendingCount, getWelcomeSettings, getJoinPending } = deps);
}

let subscriptionStatusText;
let subscriptionPaymentArea;
let subscriptionMessage;
let providerSubscriptionStatusText;
let providerSubscriptionPaymentArea;
let providerSubscriptionMessage;
export let openProviderSubscriptionBtn;
let providerSubBanner;
let providerSubBannerText;
let settingsMessage;
let publicStatsMessage;
let adminPlansList;
let plansAdminMessage;
export let newPlanDurationSelect;
let adminPaymentsList;
let accessResultBox;
let accessMessage;
export let adminLeadsBadge;
export function runSubscriptions1() {
/* ---------- شاشة الاشتراك (العميل) ---------- */

subscriptionStatusText = document.getElementById('subscription-status-text');
subscriptionPaymentArea = document.getElementById('subscription-payment-area');
subscriptionMessage = document.getElementById('subscription-message');
document.getElementById('open-subscription-btn').addEventListener('click', function () {
  showScreen(subscriptionScreen);
  loadSubscriptionScreen();
});
document.getElementById('subscription-back-btn').addEventListener('click', function () {
  showScreen(clientScreen);
});
providerSubscriptionStatusText = document.getElementById('provider-subscription-status-text');
providerSubscriptionPaymentArea = document.getElementById('provider-subscription-payment-area');
providerSubscriptionMessage = document.getElementById('provider-subscription-message');
openProviderSubscriptionBtn = document.getElementById('open-provider-subscription-btn');
providerSubBanner = document.getElementById('provider-sub-banner');
providerSubBannerText = document.getElementById('provider-sub-banner-text');
document.getElementById('open-provider-subscription-btn').addEventListener('click', function () {
  showScreen(providerSubscriptionScreen);
  loadProviderSubscriptionScreen();
});
document.getElementById('provider-subscription-back-btn').addEventListener('click', function () {
  showScreen(clientsScreen);
  loadClients();
});
document.getElementById('provider-sub-banner-btn').addEventListener('click', function () {
  showScreen(providerSubscriptionScreen);
  loadProviderSubscriptionScreen();
});
/* ---------- لوحة التحكم (الكوتش الأساسي بس) ---------- */

settingsMessage = document.getElementById('settings-message');
publicStatsMessage = document.getElementById('public-stats-message');
adminPlansList = document.getElementById('admin-plans-list');
plansAdminMessage = document.getElementById('plans-admin-message');
newPlanDurationSelect = document.getElementById('new-plan-duration');
fillPlanDurationSelect(newPlanDurationSelect, 1);
adminPaymentsList = document.getElementById('admin-payments-list');
accessResultBox = document.getElementById('access-result-box');
accessMessage = document.getElementById('access-message');
document.getElementById('open-admin-panel-btn').addEventListener('click', function () {
  if (!isFullAdminAccount()) return;
  showScreen(adminPanelScreen);
  renderAdminTabs();
  loadAdminPanel();
});
/*
 * عداد الرسايل الجديدة من الصفحة الرئيسية — بيظهر رقم أحمر على زرار
 * لوحة التحكم، فصاحب المنصة ياخد باله إن في حد مستني رد من غير ما
 * يفتح اللوحة كل شوية
 */
adminLeadsBadge = document.getElementById('admin-leads-badge');
}

function renderSubscriptionStatus(data) {
  if (isAccessBlocked(data)) {
    subscriptionStatusText.textContent = t('subscription_status_blocked');
  } else if (accessOverrideActive(data)) {
    subscriptionStatusText.textContent = fill('subscription_status_active', { date: data.accessOverride.until });
  } else if (data.trialStartedAt) {
    const left = trialDaysLeft(data);
    subscriptionStatusText.textContent = (left !== null && left > 0) ? fill('subscription_status_trial', { n: left }) : t('subscription_status_none');
  } else {
    subscriptionStatusText.textContent = t('subscription_status_none');
  }
  subscriptionStatusText.dataset.state = isAccessBlocked(data) ? 'blocked' : (subscriptionStatusText.textContent === t('subscription_status_none') ? 'none' : 'on');
}

export async function loadSubscriptionScreen() {
  subscriptionMessage.textContent = t('loading');
  subscriptionPaymentArea.innerHTML = '';
  try {
    const clientDoc = await getDoc(doc(db, 'clients', readClientEmail()));
    const data = clientDoc.exists() ? clientDoc.data() : {};
    renderSubscriptionStatus(data);

    const pending = data.pendingPayment;
    if (pending && pending.status === 'submitted') {
      paymentResult(subscriptionPaymentArea, 'pending', pending, t, function () { showScreen(clientScreen); });
      subscriptionMessage.textContent = '';
      return;
    }
    /* رفض: نعرض شاشة «تعذّر الدفع» وزرار «جرّب مرة أخرى» يفتح الباقات */
    if (pending && pending.status === 'rejected') {
      paymentResult(subscriptionPaymentArea, 'fail', pending, t, async function () {
        subscriptionPaymentArea.innerHTML = '';
        await fetchPlans();
        await fetchPaymentSettings();
        const box = document.createElement('div');
        subscriptionPaymentArea.appendChild(box);
        renderPlansInto(box, true, readClientEmail(), loadSubscriptionScreen);
      });
      subscriptionMessage.textContent = '';
      return;
    }
    if (pending && pending.status === 'approved' && accessOverrideActive(data)) {
      paymentResult(subscriptionPaymentArea, 'ok', pending, t, null);
    }

    await fetchPlans();
    await fetchPaymentSettings();

    const plansBox = document.createElement('div');
    subscriptionPaymentArea.appendChild(plansBox);
    renderPlansInto(plansBox, true, readClientEmail(), loadSubscriptionScreen);

    subscriptionMessage.textContent = '';
  } catch (error) {
    subscriptionMessage.textContent = problemText(error);
  }
}

/* ---------- اشتراك المتخصصين (كوتش/أخصائي غير صاحب المنصة) ---------- */

let cachedProviderPlans = [];

async function fetchProviderPlans(specialty) {
  try {
    const snapshot = await getDocs(collection(db, 'providerPlans'));
    cachedProviderPlans = snapshot.docs
      .map(function (item) { return Object.assign({ id: item.id }, item.data()); })
      .filter(function (plan) {
        return plan.active !== false && (plan.specialty === 'all' || plan.specialty === specialty);
      });
  } catch (error) {
    cachedProviderPlans = [];
  }
  return cachedProviderPlans;
}

async function submitProviderPaymentRequest(plan, method, reference, noteText, messageEl, targetEmail) {
  if (!method || !reference.trim()) {
    messageEl.textContent = t('need_payment_fields');
    return;
  }
  messageEl.textContent = t('saving');
  try {
    /* في مجموعة خاصة: مستند المتخصص بيقراه أي حساب مسجّل.
       durationMonths بتتكتب بس لو الباقة لها مدة حقيقية. لو مفيش، الطلب
       بيتحفظ من غيرها والموافقة هي اللي تقرر (وتقف لو الباقة كمان ملهاش مدة) */
    await privateData.submitProviderPayment(targetEmail, Object.assign({
        planId: plan.id,
        planName: planName(plan),
        amount: planEffectivePrice(plan),
        method: method,
        reference: reference.trim(),
        note: noteText.trim(),
        submittedAt: new Date().toISOString(),
        status: 'submitted'
      }, Number(plan.durationMonths) > 0 ? { durationMonths: Number(plan.durationMonths) } : {}));
    setStatusMessage(messageEl, t('payment_submitted_msg'), 'success');
    return true;
  } catch (error) {
    messageEl.textContent = problemText(error);
    return false;
  }
}

function renderProviderSubscriptionStatus(data) {
  if (isAccessBlocked(data)) {
    providerSubscriptionStatusText.textContent = t('subscription_status_blocked');
  } else if (accessOverrideActive(data)) {
    providerSubscriptionStatusText.textContent = fill('subscription_status_active', { date: data.accessOverride.until });
  } else {
    providerSubscriptionStatusText.textContent = t('subscription_status_none');
  }
  providerSubscriptionStatusText.dataset.state = isAccessBlocked(data) ? 'blocked' : (providerSubscriptionStatusText.textContent === t('subscription_status_none') ? 'none' : 'on');
}

export async function loadProviderSubscriptionScreen() {
  providerSubscriptionMessage.textContent = t('loading');
  providerSubscriptionPaymentArea.innerHTML = '';
  try {
    const providerDoc = await getDoc(doc(db, 'providers', readCurrentProviderEmail()));
    const data = providerDoc.exists() ? providerDoc.data() : {};
    renderProviderSubscriptionStatus(data);

    const pending = await privateData.loadProviderPayment(readCurrentProviderEmail(), data);
    if (pending && pending.status === 'submitted') {
      paymentResult(providerSubscriptionPaymentArea, 'pending', pending, t, function () { showScreen(clientsScreen); });
      providerSubscriptionMessage.textContent = '';
      return;
    }
    if (pending && pending.status === 'rejected') {
      paymentResult(providerSubscriptionPaymentArea, 'fail', pending, t, null);
    }

    await fetchProviderPlans(readCurrentProviderSpecialty());
    await fetchPaymentSettings();

    const plansBox = document.createElement('div');
    providerSubscriptionPaymentArea.appendChild(plansBox);
    renderPlansInto(plansBox, true, readCurrentProviderEmail(), loadProviderSubscriptionScreen, cachedProviderPlans, submitProviderPaymentRequest, 'provider_no_plans');

    providerSubscriptionMessage.textContent = '';
  } catch (error) {
    providerSubscriptionMessage.textContent = problemText(error);
  }
}

// تنبيه بس من غير أي قفل فعلي للوصول — لو المتخصص (غير صاحب المنصة)
// مالوش اشتراك فعّال (accessOverride) بيشوف رسالة تفكير بس، وبيفضل
// يستخدم كل مميزات المنصة عادي
export async function refreshProviderSubBanner() {
  if (isFullAdminAccount()) {
    providerSubBanner.classList.add('hidden');
    return;
  }
  try {
    const providerDoc = await getDoc(doc(db, 'providers', readCurrentProviderEmail()));
    const data = providerDoc.exists() ? providerDoc.data() : {};
    if (isAccessBlocked(data) || accessOverrideActive(data)) {
      providerSubBanner.classList.add('hidden');
      return;
    }
    /* لا ندعو المتخصص إلى «اشترك الآن» قبل وجود خطة لتخصصه: كان الزر يفتح شاشة «لا توجد خطط» */
    const specs = providerSpecialties(data);
    let hasPlan = false;
    for (let i = 0; i < specs.length && !hasPlan; i++) hasPlan = (await fetchProviderPlans(specs[i])).length > 0;
    if (!hasPlan) {
      providerSubBanner.classList.add('hidden');
      return;
    }
    providerSubBannerText.textContent = t('provider_sub_banner_text');
    providerSubBanner.classList.remove('hidden');
  } catch (error) {
    providerSubBanner.classList.add('hidden');
  }
}

/* ---------- شاشة "انتهت التجربة / تم إيقاف الوصول" ---------- */

export let currentAccessLockReason = 'trial';

let currentAccessLockEmail = '';

export async function showAccessLocked(reason, targetEmail) {
  currentAccessLockReason = reason;
  if (targetEmail) currentAccessLockEmail = targetEmail;
  const titleEl = document.getElementById('trial-ended-title-text');
  const messageEl = document.getElementById('trial-ended-message-text');
  const plansBox = document.getElementById('trial-ended-plans');

  let lockArt = document.getElementById('trial-ended-art');
  if (!lockArt) { lockArt = document.createElement('div'); lockArt.id = 'trial-ended-art'; lockArt.className = 'state-art state-fig'; titleEl.parentNode.insertBefore(lockArt, titleEl); }
  /* انتهاء التجربة: صورة ADAM في شاشة الباقات بدل الأيقونة */
  lockArt.classList.toggle('hidden', reason === 'trial');
  document.querySelector('#trial-ended-screen .trial-ended-icon').classList.toggle('hidden', reason === 'trial');
  if (reason !== 'trial') adamFigure(lockArt, 'padlock');
  if (reason === 'blocked') {
    titleEl.textContent = t('access_blocked_title');
    messageEl.textContent = t('access_blocked_message');
    plansBox.innerHTML = '';
  } else if (reason === 'provider') {
    titleEl.textContent = t('access_blocked_title');
    messageEl.textContent = t('provider_blocked_message');
    plansBox.innerHTML = '';
  } else {
    titleEl.textContent = t('trial_ended_title');
    messageEl.textContent = t(document.body.dataset.adamSex === 'f' && document.documentElement.lang !== 'en' ? 'trial_ended_message_f' : 'trial_ended_message');
    try {
      await fetchPlans();
      await fetchPaymentSettings();
      plansBox.dataset.variant = 'trial';
      renderPlansInto(plansBox, true, currentAccessLockEmail, function () { showAccessLocked('trial'); });
    } catch (error) {
      plansBox.innerHTML = '';
    }
  }
  showScreen(trialEndedScreen);
}

export function paintAdminBadge() {
  if (!adminLeadsBadge) return;
  const total = getLeadsPendingCount() + getJoinPending().length;
  adminLeadsBadge.textContent = total ? String(total) : '';
  adminLeadsBadge.classList.toggle('hidden', !total);
  renderCoachTiles();
  if (adminPanelScreen && !adminPanelScreen.classList.contains('hidden')) renderAdminTabs();
}

let pendingSpecsBadge;
export function runSubscriptions2() {
/*
 * عداد طلبات التخصص المستنية موافقتك — بيظهر على زرار "المتخصصين"
 * عشان ماتسيبش متخصص مستني أيام من غير ما تاخد بالك
 */
pendingSpecsBadge = document.getElementById('pending-specs-badge');
document.getElementById('admin-panel-back-btn').addEventListener('click', function () {
  showScreen(clientsScreen);
  loadClients();
});
if (document.getElementById('daily-report-refresh-btn')) {
  document.getElementById('daily-report-refresh-btn').addEventListener('click', loadDailyReport);
}
if (document.getElementById('daily-report-range-btn')) {
  document.getElementById('daily-report-range-btn').addEventListener('click', function () {
    dailyReportDays = dailyReportDays === 1 ? 7 : 1;
    this.textContent = dailyReportDays === 1 ? t('daily_report_week') : t('daily_report_day');
    loadDailyReport();
  });
}
document.getElementById('refresh-public-stats-btn').addEventListener('click', async function () {
  publicStatsMessage.textContent = t('saving');
  try {
    const clientsSnapshot = await getDocs(collection(db, 'clients'));
    await setDoc(doc(db, 'publicStats', 'summary'), {
      clientsCount: clientsSnapshot.size,
      updatedAt: new Date().toISOString()
    }, { merge: true });
    setStatusMessage(publicStatsMessage, t('public_stats_updated'), 'success');
  } catch (error) {
    publicStatsMessage.textContent = problemText(error);
  }
});
}

export async function refreshPendingSpecsBadge() {
  if (!pendingSpecsBadge) return;
  pendingSpecsBadge.classList.add('hidden');
  pendingSpecsBadge.textContent = '';
  if (!isFullAdminAccount()) return;
  try {
    const snapshot = await getDocsCached('providers');
    let pending = 0;
    snapshot.forEach(function (item) {
      pending += providerPendingSpecialties(item.data()).length;
    });
    if (pending) {
      pendingSpecsBadge.textContent = pending;
      pendingSpecsBadge.classList.remove('hidden');
    }
  } catch (error) {
    // مش مشكلة لو فشل العداد
  }
}

/* ==================== التقرير اليومي ==================== */
/*
 * ملخّص سريع لكل اللي حصل في الموقع في آخر ٢٤ ساعة (أو آخر أسبوع):
 * عملاء جداد، رسايل تواصل، بلاغات إصابة، طلبات استشارة، طلبات متجر،
 * ومدفوعات مستنية. وتحته تنبيهات بالحاجات اللي محتاجة تدخّل منك —
 * زي بلاغ إصابة لسه محدش رد عليه أو اشتراك قرّب يخلص.
 *
 * كل ده بيتحسب من نفس البيانات اللي في Firestore وقت ما تفتح اللوحة،
 * فمفيش سيرفر ولا خدمة خارجية محتاجة تشتغل عشانه.
 */

let dailyReportDays = 1;

function reportSince(days) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

function countNewer(docs, since, field) {
  return docs.filter(function (item) {
    const stamp = item[field || 'createdAt'] || '';
    return stamp && stamp >= since;
  }).length;
}

/*
 * مستند العميل مفيهوش createdAt — فـ"عملاء جداد" كان دايمًا صفر.
 * تاريخ التسجيل الحقيقي trialStartedAt (يوم بس من غير ساعة)، فبنعتبره
 * آخر اليوم عشان العميل يتحسب مرة واحدة في تقرير اليوم اللي بعده
 */
function clientJoinedIso(item) {
  if (item.createdAt) return item.createdAt;
  return item.trialStartedAt ? String(item.trialStartedAt).slice(0, 10) + 'T23:59:59Z' : '';
}

async function collectionDocs(name) {
  try {
    const snapshot = await getDocs(collection(db, name));
    return snapshot.docs.map(function (item) { return Object.assign({ id: item.id }, item.data()); });
  } catch (error) {
    return [];
  }
}

function reportTile(value, label, danger) {
  const tile = document.createElement('div');
  tile.className = 'report-tile' + (danger && value > 0 ? ' report-tile-alert' : '');
  const num = document.createElement('div');
  num.className = 'report-value';
  num.textContent = value;
  tile.appendChild(num);
  const cap = document.createElement('div');
  cap.className = 'report-label';
  cap.textContent = label;
  tile.appendChild(cap);
  return tile;
}

async function loadDailyReport() {
  const grid = document.getElementById('daily-report-grid');
  const alerts = document.getElementById('daily-report-alerts');
  const timeNote = document.getElementById('daily-report-time');
  if (!grid) return;

  grid.innerHTML = '';
  alerts.innerHTML = '';
  timeNote.textContent = t('loading');

  const since = reportSince(dailyReportDays);

  const [clients, leads, injuries, consults, orders, providerPayments] = await Promise.all([
    collectionDocs('clients'),
    collectionDocs('leads'),
    collectionDocs('injuryReports'),
    collectionDocs('consultRequests'),
    collectionDocs('storeOrders'),
    privateData.migrateProviderPayments().catch(function () { /* القديم بيتنقل المرة الجاية */ })
      .then(function () { return collectionDocs('providerPayments'); })
  ]);

  // دفعات العملاء جوه مستند العميل (pendingPayment)، ودفعات المتخصصين في
  // providerPayments — فبنعدّها من الاتنين
  const payments = clients.concat(providerPayments).filter(function (item) {
    return item.pendingPayment && item.pendingPayment.status === 'submitted';
  });

  grid.appendChild(reportTile(clients.filter(function (c) { const j = clientJoinedIso(c); return j && j >= since; }).length, t('report_new_clients')));
  grid.appendChild(reportTile(countNewer(leads, since), t('report_new_leads')));
  grid.appendChild(reportTile(countNewer(injuries, since), t('report_new_injuries')));
  grid.appendChild(reportTile(countNewer(consults, since), t('report_new_consults')));
  grid.appendChild(reportTile(countNewer(orders, since), t('report_new_orders')));
  grid.appendChild(reportTile(clients.length, t('report_total_clients')));

  // ---- تنبيهات محتاجة تدخّل ----
  const pendingInjuries = injuries.filter(function (r) { return (r.status || 'requested') === 'requested'; }).length;
  const pendingConsults = consults.filter(function (r) { return (r.status || 'pending') === 'pending'; }).length;
  const newLeads = leads.filter(function (l) { return !l.contacted && !l.accepted; }).length;
  const pendingPayments = payments.length;
  const newOrders = orders.filter(function (o) { return (o.status || 'new') === 'new'; }).length;

  const rows = [
    { n: pendingInjuries, text: t('report_alert_injuries') },
    { n: newLeads, text: t('report_alert_leads') },
    { n: pendingConsults, text: t('report_alert_consults') },
    { n: pendingPayments, text: t('report_alert_payments') },
    { n: newOrders, text: t('report_alert_orders') }
  ].filter(function (row) { return row.n > 0; });

  if (!rows.length) {
    const ok = document.createElement('p');
    ok.className = 'report-all-clear';
    ok.textContent = t('report_all_clear');
    alerts.appendChild(ok);
  } else {
    rows.forEach(function (row) {
      const line = document.createElement('div');
      line.className = 'report-alert';
      line.textContent = '• ' + fill(row.text, { n: row.n });
      alerts.appendChild(line);
    });
  }

  timeNote.textContent = fill('report_generated_at', {
    time: new Date().toLocaleString(readLang() === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB'),
    range: dailyReportDays === 1 ? t('report_range_day') : t('report_range_week')
  });
}

async function loadChatReportsAdmin() {
  const box = document.getElementById('admin-chat-reports-list');
  const msg = document.getElementById('admin-chat-reports-msg');
  if (!box) return;
  box.innerHTML = '';
  msg.textContent = '';
  try {
    const snap = await getDocs(collection(db, 'chatReports'));
    const rows = snap.docs.map(function (d) { return { id: d.id, data: d.data() }; });
    rows.sort(function (a, b) {
      const na = a.data.status === 'new' ? 0 : 1, nb = b.data.status === 'new' ? 0 : 1;
      if (na !== nb) return na - nb;
      return String(b.data.createdAt || '').localeCompare(String(a.data.createdAt || ''));
    });
    if (!rows.length) { msg.textContent = t('rep_none'); return; }
    rows.forEach(function (row) {
      const r = row.data;
      const card = document.createElement('div');
      card.className = 'card';
      const head = document.createElement('p');
      const strong = document.createElement('strong');
      strong.textContent = t('chat_report_r_' + (r.reason || 'other')) + ' · ' + t(r.status === 'new' ? 'rep_new' : 'rep_reviewed');
      head.appendChild(strong);
      const meta = document.createElement('p');
      meta.className = 'hint-text';
      meta.textContent = t('rep_from') + ': ' + (r.reporterEmail || '') + ' · ' + t('rep_about') + ': ' + [r.clientEmail, r.providerEmail].filter(Boolean).join(' ↔ ') + ' · ' + String(r.createdAt || '').slice(0, 16).replace('T', ' ');
      card.append(head, meta);
      if (r.details) { const d = document.createElement('p'); d.textContent = r.details; card.appendChild(d); }
      if (Array.isArray(r.messages) && r.messages.length) {
        const lbl = document.createElement('p'); lbl.className = 'hint-text'; lbl.textContent = t('rep_messages') + ':';
        const ul = document.createElement('ul');
        r.messages.forEach(function (m) {
          const li = document.createElement('li');
          li.textContent = (m.sender || '') + ': ' + (m.text || '');
          ul.appendChild(li);
        });
        card.append(lbl, ul);
      }
      if (r.status === 'new') {
        const btn = document.createElement('button');
        btn.type = 'button'; btn.className = 'secondary'; btn.textContent = t('rep_mark_reviewed');
        btn.addEventListener('click', async function () {
          btn.disabled = true;
          try { await updateDoc(doc(db, 'chatReports', row.id), { status: 'reviewed', reviewedAt: new Date().toISOString(), reviewedBy: String((auth.currentUser && auth.currentUser.email) || '') }); loadChatReportsAdmin(); }
          catch (error) { btn.disabled = false; msg.textContent = chatReportErrText(error); }
        });
        card.appendChild(btn);
      }
      box.appendChild(card);
    });
  } catch (error) {
    msg.textContent = chatReportErrText(error);
  }
}

export async function loadAdminPanel() {
  loadChatReportsAdmin();
  loadAdminComplaints();
  loadDailyReport();
  loadSocialAdmin();
  loadChalAdmin();
  loadRewardsAdmin();
  await fetchPaymentSettings();
  const settingsVodafone = document.getElementById('settings-vodafone');
  const settingsInstapay = document.getElementById('settings-instapay');
  const settingsBank = document.getElementById('settings-bank');
  settingsVodafone.value = (getPaymentSettings() && getPaymentSettings().vodafoneNumber) || '';
  settingsInstapay.value = (getPaymentSettings() && getPaymentSettings().instapayHandle) || '';
  document.getElementById('settings-delivery').value = (getPaymentSettings() && getPaymentSettings().deliveryFee) || '';
  await fetchPaymentPrivate();
  if (getPaymentPrivateOk()) {
    settingsBank.value = (getPaymentPrivateSettings() && getPaymentPrivateSettings().bankDetails) || '';
    settingsBank.disabled = false;
    settingsBank.placeholder = '';
  } else {
    /* مقفول بدل ما يبان فاضي ونكتب فوقه سلسلة فاضية */
    settingsBank.value = '';
    settingsBank.disabled = true;
    settingsBank.placeholder = t('payment_bank_locked');
  }
  settingsMessage.textContent = '';

  const moved = await migrateWelcomeSettings();
  await fetchWelcomeSettings();
  document.getElementById('settings-welcome-url').value = (getWelcomeSettings() && getWelcomeSettings().url) || '';
  document.getElementById('settings-welcome-secret').value = await fetchWelcomeSecret();
  document.getElementById('settings-welcome-on').checked = !!(getWelcomeSettings() && getWelcomeSettings().enabled);
  document.getElementById('settings-ai-on').checked = !!(getWelcomeSettings() && getWelcomeSettings().aiEnabled);
  document.getElementById('settings-foodai-on').checked = !!(getWelcomeSettings() && getWelcomeSettings().foodAiEnabled);
  document.getElementById('settings-push-on').checked = !!(getWelcomeSettings() && getWelcomeSettings().pushEnabled);
  document.getElementById('settings-vapid').value = (getWelcomeSettings() && getWelcomeSettings().vapidKey) || '';
  const welcomeMsg = document.getElementById('welcome-mail-message');
  welcomeMsg.textContent = '';
  if (moved) setStatusMessage(welcomeMsg, t('settings_migrated'), 'success');
  else if (!(getWelcomeSettings() && getWelcomeSettings().url)) welcomeMsg.textContent = t('settings_missing_url');

  await renderAdminPlansList();
  await renderAdminProviderPlansList();
  await renderCompanyPlansAdmin(document.getElementById('admin-company-plans'), {
    lang: readLang(),
    get: async function (coll, id) { const snap = await getDoc(doc(db, coll, id)); return snap.exists() ? snap.data() : null; },
    set: function (coll, id, data) { return setDoc(doc(db, coll, id), data); }
  });
  await renderAdminPaymentsList();

  fillProductCategorySelect();
  await loadStoreProductsAdmin();
  await loadStoreOrdersAdmin();
  await loadStoriesAdmin();
  await loadLeadsAdmin();
  await loadProviderApplicationsAdmin();

  accessResultBox.innerHTML = '';
  accessResultBox.classList.add('hidden');
  accessMessage.textContent = '';
  document.getElementById('access-lookup-email').value = '';
}

/*
 * نقل تلقائي: لو الإعدادات لسه في المستند القديم بس، بننسخ الجزء
 * العام للمستند الجديد عشان العملاء يشوفوه. بتحصل مرة واحدة أول ما
 * الإدارة تفتح لوحة التحكم
 */
async function migrateWelcomeSettings() {
  try {
    const pub = await getDoc(doc(db, 'settings', 'public'));
    if (pub.exists() && pub.data().url) return false;

    const legacy = await getDoc(doc(db, 'settings', 'welcome'));
    if (!legacy.exists() || !legacy.data().url) return false;

    const data = legacy.data();
    await setDoc(doc(db, 'settings', 'public'), {
      url: data.url || '',
      enabled: !!data.enabled,
      aiEnabled: !!data.aiEnabled
    }, { merge: true });
    return true;
  } catch (error) {
    return false;
  }
}

/* كلمة السر بتتقرا لما الإدارة تفتح لوحة التحكم بس */
async function fetchWelcomeSecret() {
  try {
    const snap = await getDoc(doc(db, 'settings', 'welcome'));
    return snap.exists() ? (snap.data().secret || '') : '';
  } catch (error) {
    return '';
  }
}

export async function sendWelcomeMail(lead) {
  if (!lead || !lead.email) return false;
  const conf = getWelcomeSettings() || await fetchWelcomeSettings();
  if (!conf || !conf.enabled || !conf.url) return false;

  try {
    /*
     * text/plain عشان المتصفح ما يعملش preflight — Apps Script
     * مابيردّش على OPTIONS، فالطلب كان هيفشل بدونها
     */
    await fetch(conf.url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'welcome',
        name: lead.name || '',
        email: lead.email,
        phone: lead.phone || '',
        interest: lead.interest || '',
        lang: readLang()
      })
    });
    return true;
  } catch (error) {
    /* مفيش داعي نزعج الزائر — الرسالة محفوظة عندنا في كل الأحوال */
    return false;
  }
}

let adminProviderPlansList;
export let newProviderPlanSpecialty;
let providerPlansAdminMessage;
export let newProviderPlanDurationSelect;
export function runSubscriptions3() {
document.getElementById('save-settings-btn').addEventListener('click', async function () {
  const vodafoneRaw = document.getElementById('settings-vodafone').value.trim();
  const instapay = document.getElementById('settings-instapay').value.trim();
  const bank = document.getElementById('settings-bank').value.trim();
  const delivery = Math.max(0, Math.round(Number(document.getElementById('settings-delivery').value) || 0));
  /* الرقم ممكن يتكتب +20 أو بمسافات — بننضفه قبل الفحص */
  const vodafone = vodafoneRaw.replace(/[\s\-()]/g, '').replace(/^\+?20/, '0');
  /* الفحص على الخانات اللي فيها قيمة بس — المالك ممكن يكون عنده طريقة دفع واحدة */
  if (vodafone && !/^01\d{9}$/.test(vodafone)) {
    settingsMessage.textContent = t('payment_bad_vodafone');
    return;
  }
  const preview = [
    vodafone ? (t('payment_method_vodafone') + ': ' + vodafone) : '',
    instapay ? (t('payment_method_instapay') + ': ' + instapay) : '',
    delivery ? (t('store_delivery_label') + ': ' + delivery + ' ' + t('currency_egp')) : ''
  ].filter(Boolean).join(' / ');
  /* تأكيد جوّه الشاشة، مش dialog بيوقف الصفحة */
  showSettingsConfirm(fill('payment_confirm_preview', { lines: preview || t('no_payment_settings') }), async function () {
    settingsMessage.textContent = t('saving');
    try {
      await setDoc(doc(db, 'settings', 'payment'), {
        vodafoneNumber: vodafone,
        instapayHandle: instapay,
        deliveryFee: delivery
      }, { merge: true });
    } catch (error) {
      settingsMessage.textContent = problemText(error);
      return;
    }
    /* بيانات البنك في مستند منفصل — ومابنكتبهاش خالص لو قراءته فشلت */
    if (getPaymentPrivateOk()) {
      try {
        await setDoc(doc(db, 'settings', 'paymentPrivate'), { bankDetails: bank }, { merge: true });
        setStatusMessage(settingsMessage, t('saved'), 'success');
      } catch (error) {
        setStatusMessage(settingsMessage, t('payment_bank_failed'), 'error');
      }
    } else {
      setStatusMessage(settingsMessage, t('payment_saved_payment_only'), 'success');
    }
    await fetchPaymentSettings();
    await fetchPaymentPrivate();
  });
});
document.getElementById('add-plan-btn').addEventListener('click', async function () {
  const nameAr = document.getElementById('new-plan-name-ar').value.trim();
  const price = Number(document.getElementById('new-plan-price').value) || 0;
  if (!nameAr || !price) {
    plansAdminMessage.textContent = t('need_onboarding_fields');
    return;
  }
  plansAdminMessage.textContent = t('saving');
  try {
    const offerPriceValue = document.getElementById('new-plan-offer-price').value;
    await setDoc(doc(db, 'plans', 'plan_' + Date.now()), {
      nameAr: nameAr,
      nameEn: document.getElementById('new-plan-name-en').value.trim(),
      price: price,
      durationMonths: Number(newPlanDurationSelect.value) || 1,
      featuresAr: document.getElementById('new-plan-features-ar').value,
      featuresEn: document.getElementById('new-plan-features-en').value,
      offerLabelAr: document.getElementById('new-plan-offer-label').value.trim(),
      offerLabelEn: document.getElementById('new-plan-offer-label').value.trim(),
      offerPrice: offerPriceValue === '' ? null : Number(offerPriceValue),
      active: true,
      order: Date.now()
    });
    ['new-plan-name-ar', 'new-plan-name-en', 'new-plan-price', 'new-plan-features-ar', 'new-plan-features-en', 'new-plan-offer-label', 'new-plan-offer-price'].forEach(function (id) {
      document.getElementById(id).value = '';
    });
    newPlanDurationSelect.value = '1';
    setStatusMessage(plansAdminMessage, t('saved'), 'success');
    renderAdminPlansList();
  } catch (error) {
    plansAdminMessage.textContent = problemText(error);
  }
});
/* ---------- إدارة خطط اشتراك المتخصصين ---------- */

adminProviderPlansList = document.getElementById('admin-provider-plans-list');
newProviderPlanSpecialty = document.getElementById('new-provider-plan-specialty');
providerPlansAdminMessage = document.getElementById('provider-plans-admin-message');
fillProviderPlanSpecialtySelect(newProviderPlanSpecialty);
newProviderPlanDurationSelect = document.getElementById('new-provider-plan-duration');
fillPlanDurationSelect(newProviderPlanDurationSelect, 1);
document.getElementById('add-provider-plan-btn').addEventListener('click', async function () {
  const nameAr = document.getElementById('new-provider-plan-name-ar').value.trim();
  const price = Number(document.getElementById('new-provider-plan-price').value) || 0;
  if (!nameAr || !price) {
    providerPlansAdminMessage.textContent = t('need_provider_plan_fields');
    return;
  }
  providerPlansAdminMessage.textContent = t('saving');
  try {
    await setDoc(doc(db, 'providerPlans', 'provider_plan_' + Date.now()), {
      specialty: newProviderPlanSpecialty.value,
      nameAr: nameAr,
      nameEn: document.getElementById('new-provider-plan-name-en').value.trim(),
      price: price,
      durationMonths: Number(newProviderPlanDurationSelect.value) || 1,
      featuresAr: document.getElementById('new-provider-plan-features-ar').value,
      featuresEn: document.getElementById('new-provider-plan-features-en').value,
      active: true
    });
    ['new-provider-plan-name-ar', 'new-provider-plan-name-en', 'new-provider-plan-price', 'new-provider-plan-features-ar', 'new-provider-plan-features-en'].forEach(function (id) {
      document.getElementById(id).value = '';
    });
    newProviderPlanDurationSelect.value = '1';
    setStatusMessage(providerPlansAdminMessage, t('provider_plan_saved'), 'success');
    renderAdminProviderPlansList();
  } catch (error) {
    providerPlansAdminMessage.textContent = problemText(error);
  }
});
/* ---------- إدارة الوصول (عميل أو متخصص أو أي حد) ---------- */

document.getElementById('access-lookup-btn').addEventListener('click', async function () {
  const email = document.getElementById('access-lookup-email').value.trim().toLowerCase();
  accessResultBox.innerHTML = '';
  accessResultBox.classList.add('hidden');
  if (!email) return;

  accessMessage.textContent = t('loading');
  try {
    const clientDoc = await getDoc(doc(db, 'clients', email));
    let collectionName = '';
    let data = null;
    if (clientDoc.exists()) {
      collectionName = 'clients';
      data = clientDoc.data();
    } else {
      const providerDoc = await getDoc(doc(db, 'providers', email));
      if (providerDoc.exists()) {
        collectionName = 'providers';
        data = providerDoc.data();
      }
    }

    if (!data) {
      accessMessage.textContent = t('admin_access_not_found');
      return;
    }

    accessMessage.textContent = '';
    renderAccessResultBox(email, collectionName, data);
  } catch (error) {
    accessMessage.textContent = problemText(error);
  }
});
}

/* تأكيد جوّه الشاشة — بيظهر تحت خانة الحفظ ويختفي لوحده */
function showSettingsConfirm(text, onYes) {
  const host = settingsMessage && settingsMessage.parentNode;
  if (!host) { onYes(); return; }
  const old = document.getElementById('settings-confirm');
  if (old) old.remove();
  const box = document.createElement('div');
  box.id = 'settings-confirm';
  box.className = 'settings-confirm';
  const p = document.createElement('p');
  p.className = 'or';
  p.textContent = text;
  const yes = document.createElement('button');
  yes.type = 'button';
  yes.textContent = t('payment_confirm_yes');
  yes.addEventListener('click', function () { box.remove(); onYes(); });
  const no = document.createElement('button');
  no.type = 'button';
  no.className = 'secondary';
  no.textContent = t('payment_confirm_no');
  no.addEventListener('click', function () { box.remove(); });
  box.appendChild(p);
  box.appendChild(yes);
  box.appendChild(no);
  host.insertBefore(box, settingsMessage.nextSibling);
}

async function fetchAllPlansForAdmin() {
  try {
    const snapshot = await getDocsCached('plans');
    return snapshot.docs
      .map(function (item) { return Object.assign({ id: item.id }, item.data()); })
      .filter(function (plan) { return !plan.ownerKind; })
      .sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
  } catch (error) {
    return [];
  }
}

async function renderAdminPlansList() {
  adminPlansList.innerHTML = '';
  const plans = await fetchAllPlansForAdmin();

  plans.forEach(function (plan) {
    const box = document.createElement('div');
    box.className = 'add-box';

    const nameRow = document.createElement('div');
    nameRow.className = 'row';
    const nameArInput = document.createElement('input');
    nameArInput.value = plan.nameAr || '';
    nameArInput.placeholder = t('plan_name_ph');
    const nameEnInput = document.createElement('input');
    nameEnInput.value = plan.nameEn || '';
    nameEnInput.placeholder = t('plan_name_en_ph');
    nameRow.appendChild(nameArInput);
    nameRow.appendChild(nameEnInput);
    box.appendChild(nameRow);

    const priceInput = document.createElement('input');
    priceInput.type = 'number';
    priceInput.inputMode = 'decimal';
    priceInput.placeholder = t('plan_price_ph');
    priceInput.value = (plan.price !== undefined && plan.price !== null) ? plan.price : '';
    box.appendChild(priceInput);

    const durationSelect = document.createElement('select');
    fillPlanDurationSelect(durationSelect, planDurationMonths(plan));
    box.appendChild(durationSelect);

    const featuresArInput = document.createElement('textarea');
    featuresArInput.rows = 3;
    featuresArInput.placeholder = t('plan_features_ph');
    featuresArInput.value = plan.featuresAr || '';
    box.appendChild(featuresArInput);

    const featuresEnInput = document.createElement('textarea');
    featuresEnInput.rows = 3;
    featuresEnInput.placeholder = t('plan_features_en_ph');
    featuresEnInput.value = plan.featuresEn || '';
    box.appendChild(featuresEnInput);

    const offerRow = document.createElement('div');
    offerRow.className = 'row';
    const offerLabelInput = document.createElement('input');
    offerLabelInput.placeholder = t('plan_offer_label_ph');
    offerLabelInput.value = plan.offerLabelAr || '';
    const offerPriceInput = document.createElement('input');
    offerPriceInput.type = 'number';
    offerPriceInput.inputMode = 'decimal';
    offerPriceInput.placeholder = t('plan_offer_price_ph');
    offerPriceInput.value = (plan.offerPrice !== undefined && plan.offerPrice !== null) ? plan.offerPrice : '';
    offerRow.appendChild(offerLabelInput);
    offerRow.appendChild(offerPriceInput);
    box.appendChild(offerRow);

    const activeLabel = document.createElement('label');
    activeLabel.className = 'rest';
    const activeCheckbox = document.createElement('input');
    activeCheckbox.type = 'checkbox';
    activeCheckbox.checked = plan.active !== false;
    activeLabel.appendChild(activeCheckbox);
    const activeSpan = document.createElement('span');
    activeSpan.textContent = t('plan_active_label');
    activeLabel.appendChild(activeSpan);
    box.appendChild(activeLabel);

    const btnRow = document.createElement('div');
    btnRow.className = 'row';
    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'secondary';
    saveBtn.textContent = t('save_plan_btn');
    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'delete';
    deleteBtn.innerHTML = DELETE_ICON_SVG;
    btnRow.appendChild(saveBtn);
    btnRow.appendChild(deleteBtn);
    box.appendChild(btnRow);

    const rowMessage = document.createElement('p');
    rowMessage.className = 'message';
    box.appendChild(rowMessage);

    saveBtn.addEventListener('click', async function () {
      rowMessage.textContent = t('saving');
      try {
        await setDoc(doc(db, 'plans', plan.id), {
          nameAr: nameArInput.value.trim(),
          nameEn: nameEnInput.value.trim(),
          price: Number(priceInput.value) || 0,
          durationMonths: Number(durationSelect.value) || 1,
          featuresAr: featuresArInput.value,
          featuresEn: featuresEnInput.value,
          offerLabelAr: offerLabelInput.value.trim(),
          offerLabelEn: offerLabelInput.value.trim(),
          offerPrice: offerPriceInput.value === '' ? null : Number(offerPriceInput.value),
          active: activeCheckbox.checked
        }, { merge: true });
        setStatusMessage(rowMessage, t('saved'), 'success');
      } catch (error) {
        rowMessage.textContent = problemText(error);
      }
    });

    deleteBtn.addEventListener('click', async function () {
      if (!confirm(t('confirm_delete_plan'))) return;
      try {
        await deleteDoc(doc(db, 'plans', plan.id));
        renderAdminPlansList();
      } catch (error) {
        rowMessage.textContent = problemText(error);
      }
    });

    adminPlansList.appendChild(box);
  });
}

export function fillProviderPlanSpecialtySelect(select) {
  select.innerHTML = '';
  const allOption = document.createElement('option');
  allOption.value = 'all';
  allOption.textContent = t('provider_plan_specialty_all');
  select.appendChild(allOption);
  Object.keys(SPECIALTIES).forEach(function (key) {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = specialtyName(key);
    select.appendChild(option);
  });
}

async function fetchAllProviderPlansForAdmin() {
  try {
    const snapshot = await getDocs(collection(db, 'providerPlans'));
    return snapshot.docs.map(function (item) { return Object.assign({ id: item.id }, item.data()); });
  } catch (error) {
    return [];
  }
}

async function renderAdminProviderPlansList() {
  adminProviderPlansList.innerHTML = '';
  const plans = await fetchAllProviderPlansForAdmin();

  plans.forEach(function (plan) {
    const box = document.createElement('div');
    box.className = 'add-box';

    const specialtyRow = document.createElement('div');
    specialtyRow.className = 'row';
    const specialtySelect = document.createElement('select');
    fillProviderPlanSpecialtySelect(specialtySelect);
    specialtySelect.value = plan.specialty || 'all';
    specialtyRow.appendChild(specialtySelect);
    box.appendChild(specialtyRow);

    const nameRow = document.createElement('div');
    nameRow.className = 'row';
    const nameArInput = document.createElement('input');
    nameArInput.value = plan.nameAr || '';
    nameArInput.placeholder = t('plan_name_ph');
    const nameEnInput = document.createElement('input');
    nameEnInput.value = plan.nameEn || '';
    nameEnInput.placeholder = t('plan_name_en_ph');
    nameRow.appendChild(nameArInput);
    nameRow.appendChild(nameEnInput);
    box.appendChild(nameRow);

    const priceInput = document.createElement('input');
    priceInput.type = 'number';
    priceInput.inputMode = 'decimal';
    priceInput.placeholder = t('plan_price_ph');
    priceInput.value = (plan.price !== undefined && plan.price !== null) ? plan.price : '';
    box.appendChild(priceInput);

    const durationSelect = document.createElement('select');
    fillPlanDurationSelect(durationSelect, planDurationMonths(plan));
    box.appendChild(durationSelect);

    const featuresArInput = document.createElement('textarea');
    featuresArInput.rows = 3;
    featuresArInput.placeholder = t('plan_features_ph');
    featuresArInput.value = plan.featuresAr || '';
    box.appendChild(featuresArInput);

    const featuresEnInput = document.createElement('textarea');
    featuresEnInput.rows = 3;
    featuresEnInput.placeholder = t('plan_features_en_ph');
    featuresEnInput.value = plan.featuresEn || '';
    box.appendChild(featuresEnInput);

    const activeLabel = document.createElement('label');
    activeLabel.className = 'rest';
    const activeCheckbox = document.createElement('input');
    activeCheckbox.type = 'checkbox';
    activeCheckbox.checked = plan.active !== false;
    activeLabel.appendChild(activeCheckbox);
    const activeSpan = document.createElement('span');
    activeSpan.textContent = t('plan_active_label');
    activeLabel.appendChild(activeSpan);
    box.appendChild(activeLabel);

    const btnRow = document.createElement('div');
    btnRow.className = 'row';
    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'secondary';
    saveBtn.textContent = t('save_plan_btn');
    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'delete';
    deleteBtn.innerHTML = DELETE_ICON_SVG;
    btnRow.appendChild(saveBtn);
    btnRow.appendChild(deleteBtn);
    box.appendChild(btnRow);

    const rowMessage = document.createElement('p');
    rowMessage.className = 'message';
    box.appendChild(rowMessage);

    saveBtn.addEventListener('click', async function () {
      rowMessage.textContent = t('saving');
      try {
        await setDoc(doc(db, 'providerPlans', plan.id), {
          specialty: specialtySelect.value,
          nameAr: nameArInput.value.trim(),
          nameEn: nameEnInput.value.trim(),
          price: Number(priceInput.value) || 0,
          durationMonths: Number(durationSelect.value) || 1,
          featuresAr: featuresArInput.value,
          featuresEn: featuresEnInput.value,
          active: activeCheckbox.checked
        }, { merge: true });
        setStatusMessage(rowMessage, t('provider_plan_saved'), 'success');
      } catch (error) {
        rowMessage.textContent = problemText(error);
      }
    });

    deleteBtn.addEventListener('click', async function () {
      if (!confirm(t('confirm_delete_provider_plan'))) return;
      try {
        await deleteDoc(doc(db, 'providerPlans', plan.id));
        renderAdminProviderPlansList();
      } catch (error) {
        rowMessage.textContent = problemText(error);
      }
    });

    adminProviderPlansList.appendChild(box);
  });
}

async function renderAdminPaymentsList() {
  adminPaymentsList.innerHTML = '';
  const paySection = adminPaymentsList.closest('.adm-section');
  if (paySection) paySection.dataset.sub = t('payment_manual');
  let pending = [];
  try {
    const clientsSnapshot = await getDocs(collection(db, 'clients'));
    /* أي طلب قديم في مستند المتخصص بيتنقل الأول. لو فشل بنعرضه من مكانه */
    let providerPayments = {};
    try {
      await privateData.migrateProviderPayments();
      providerPayments = await privateData.loadProviderPayments();
    } catch (e) { /* القواعد الجديدة لسه ماتنشرتش */ }
    const providersSnapshot = await getDocsCached('providers');
    const pendingClients = clientsSnapshot.docs
      .map(function (item) { return Object.assign({ email: item.id, collectionName: 'clients' }, item.data()); })
      .filter(function (c) { return c.pendingPayment && c.pendingPayment.status === 'submitted'; });
    const pendingProviders = providersSnapshot.docs
      .map(function (item) {
        const data = Object.assign({ email: item.id, collectionName: 'providers' }, item.data());
        if (providerPayments[item.id]) data.pendingPayment = providerPayments[item.id];
        return data;
      })
      .filter(function (p) { return p.pendingPayment && p.pendingPayment.status === 'submitted'; });
    /* طلبات الشركات في نفس مجموعة المتخصصين، والاشتراك نفسه على مستند الشركة */
    let pendingCompanies = [];
    const known = {};
    providersSnapshot.docs.forEach(function (item) { known[item.id] = true; });
    if (Object.keys(providerPayments).some(function (id) { return !known[id]; })) {
      const companiesSnapshot = await getDocs(collection(db, 'companies'));
      pendingCompanies = companiesSnapshot.docs
        .filter(function (item) { return !known[item.id] && providerPayments[item.id] && providerPayments[item.id].status === 'submitted'; })
        .map(function (item) { return Object.assign({}, item.data(), { email: item.id, collectionName: 'companies', pendingPayment: providerPayments[item.id] }); });
    }
    pending = pendingClients.concat(pendingProviders, pendingCompanies);
  } catch (error) {
    pending = [];
  }

  if (!pending.length) {
    const note = document.createElement('p');
    note.className = 'message';
    note.textContent = t('no_pending_payments');
    adminPaymentsList.appendChild(note);
    return;
  }

  /* قائمة الطلبات، وتحتها تفاصيل المختار (التصميم المعتمد 297) */
  const rows = document.createElement('div');
  rows.className = 'adm-rows';
  adminPaymentsList.appendChild(rows);
  const cards = [];
  const openCard = function (i) {
    cards.forEach(function (c, k) { c.classList.toggle('hidden', k !== i); });
    rows.querySelectorAll('button').forEach(function (b, k) {
      b.classList.toggle('on', k === i);
      b.setAttribute('aria-pressed', String(k === i));
    });
  };

  pending.forEach(function (account, index) {
    const payment = account.pendingPayment;
    const methodLabel = t(
      payment.method === 'vodafone_cash' ? 'payment_method_vodafone' :
      payment.method === 'instapay' ? 'payment_method_instapay' : 'payment_method_bank'
    );
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'adm-row';
    const pic = document.createElement('img');
    pic.src = 'assets/c/me-avatar.webp';
    pic.alt = '';
    const rowText = document.createElement('span');
    const who = document.createElement('b');
    who.textContent = (account.name || account.email) + ' · ' + payment.amount;
    const how = document.createElement('small');
    how.textContent = methodLabel + (payment.submittedAt ? ' · ' + String(payment.submittedAt).slice(0, 10) : '');
    rowText.append(who, how);
    const flag = document.createElement('em');
    flag.textContent = t('payment_new');
    row.append(pic, rowText, flag);
    row.addEventListener('click', function () { openCard(index); });
    rows.appendChild(row);

    const card = document.createElement('div');
    card.className = 'review-card adm-pay';
    cards.push(card);

    const name = document.createElement('div');
    name.className = 'ex-name';
    name.textContent = (account.name || account.email) + ' — ' + payment.planName +
      (account.collectionName === 'providers' ? ' (' + specialtyListName(providerSpecialties(account)) + ')' : '');
    card.appendChild(name);

    const meta = document.createElement('div');
    meta.className = 'ex-meta';
    meta.textContent = account.email + ' — ' + payment.amount + ' — ' + t(
      payment.method === 'vodafone_cash' ? 'payment_method_vodafone' :
      payment.method === 'instapay' ? 'payment_method_instapay' : 'payment_method_bank'
    ) + ' — ' + payment.reference;
    card.appendChild(meta);

    if (payment.note) {
      const note = document.createElement('div');
      note.className = 'ex-meta';
      note.textContent = payment.note;
      card.appendChild(note);
    }

    const receipt = document.createElement('b');
    receipt.className = 'adm-label';
    receipt.textContent = t('payment_receipt');
    card.appendChild(receipt);
    const stats = document.createElement('div');
    stats.className = 'ap-tstats adm-two';
    [[payment.reference || '-', t('payment_ref_label')], [payment.planName || '-', t('payment_plan_label')]].forEach(function (s) {
      const cell = document.createElement('div');
      const value = document.createElement('b');
      value.textContent = s[0];
      const label = document.createElement('span');
      label.textContent = s[1];
      cell.append(value, label);
      stats.appendChild(cell);
    });
    card.appendChild(stats);
    const check = document.createElement('p');
    check.className = 'hint-text';
    check.textContent = t('payment_check_hint');
    card.appendChild(check);

    const btnRow = document.createElement('div');
    btnRow.className = 'adm-acts';
    const approveBtn = document.createElement('button');
    approveBtn.type = 'button';
    approveBtn.textContent = t('approve_payment_btn');
    const rejectBtn = document.createElement('button');
    rejectBtn.type = 'button';
    rejectBtn.className = 'secondary';
    rejectBtn.textContent = t('reject_payment_btn');
    btnRow.appendChild(approveBtn);
    btnRow.appendChild(rejectBtn);
    card.appendChild(btnRow);

    const rowMessage = document.createElement('p');
    rowMessage.className = 'message';
    card.appendChild(rowMessage);

    approveBtn.addEventListener('click', async function () {
      rowMessage.textContent = t('saving');
      try {
        /* المدة بتيجي من الباقة نفسها — لو الطلب قديم ومفيهوش durationMonths
           بنقرا مستند الباقة، وآخر حل شهر واحد */
        let months = Number(payment.durationMonths) || 0;
        if (!months && payment.planId) {
          /* خطط العملاء في plans، وخطط المتخصصين في providerPlans */
          const planColl = account.collectionName === 'providers' ? 'providerPlans' : 'plans';
          try {
            const planSnap = await getDoc(doc(db, planColl, payment.planId));
            if (planSnap.exists()) months = Number(planSnap.data().durationMonths) || 0;
          } catch (e) { months = 0; }
        }
        if (!months || months < 1) {
          /* مدة الباقة مش معروفة = مفيش تخمين. بنوقف ونسأل الأدمن بدل ما ندي شهر */
          rowMessage.textContent = t('payment_plan_unknown');
          return;
        }
        /* التجديد بيكمل من نهاية الاشتراك الحالي لو لسه في المستقبل */
        const existing = String((account.collectionName === 'companies' ? (account.subscription && account.subscription.until) : (account.accessOverride && account.accessOverride.until)) || '');
        const existingDate = existing ? new Date(existing + 'T00:00:00') : null;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const base = (existingDate && !isNaN(existingDate.getTime()) && existingDate > today) ? existingDate : today;
        const until = new Date(base.getTime());
        /* setMonth لوحده بيطفح (٣١ يناير + شهر = أوائل مارس)، فبنقصّ لآخر يوم في الشهر الهدف */
        const baseDay = until.getDate();
        until.setDate(1);
        until.setMonth(until.getMonth() + months);
        until.setDate(Math.min(baseDay, new Date(until.getFullYear(), until.getMonth() + 1, 0).getDate()));
        /* التاريخ بتوقيت المستخدم مش UTC — toISOString بترجّع اليوم اللي قبله
           في أي توقيت موجب (زي القاهرة +2) */
        const pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
        const untilStr = until.getFullYear() + '-' + pad2(until.getMonth() + 1) + '-' + pad2(until.getDate());
        const access = {
          'accessOverride.until': untilStr,
          'accessOverride.blocked': deleteField(),
          subscriptionPlan: payment.planId
        };
        const approved = Object.assign({}, payment, { status: 'approved' });
        if (account.collectionName === 'companies') {
          await privateData.decideCompanyPayment(account.email, approved, {
            subscription: { planId: payment.planId, planName: payment.planName || '', months: months, until: untilStr }
          });
        } else if (account.collectionName === 'providers') {
          await privateData.decideProviderPayment(account.email, approved, access);
        } else {
          await updateDoc(doc(db, account.collectionName, account.email), Object.assign({ pendingPayment: approved }, access));
        }
        try {
          notify(account.email, 'payment_approved', {
            params: function () { return { plan: payment.planName || '', until: untilStr }; }
          });
        } catch (notifyError) { /* فشل الإشعار مش فشل الموافقة */ }
        setStatusMessage(rowMessage, t('payment_approved_msg'), 'success');
        renderAdminPaymentsList();
      } catch (error) {
        rowMessage.textContent = problemText(error);
      }
    });

    rejectBtn.addEventListener('click', async function () {
      rowMessage.textContent = t('saving');
      try {
        const rejected = Object.assign({}, payment, { status: 'rejected' });
        if (account.collectionName === 'companies') {
          await privateData.decideCompanyPayment(account.email, rejected, null);
        } else if (account.collectionName === 'providers') {
          await privateData.decideProviderPayment(account.email, rejected, null);
        } else {
          await setDoc(doc(db, account.collectionName, account.email), { pendingPayment: rejected }, { merge: true });
        }
        try {
          notify(account.email, 'payment_rejected', {
            params: function () { return { plan: payment.planName || '' }; }
          });
        } catch (notifyError) { /* فشل الإشعار مش فشل الرفض */ }
        setStatusMessage(rowMessage, t('payment_rejected_admin_msg'), 'success');
        renderAdminPaymentsList();
      } catch (error) {
        rowMessage.textContent = problemText(error);
      }
    });

    adminPaymentsList.appendChild(card);
  });
  openCard(0);
}

function renderAccessResultBox(email, collectionName, data) {
  accessResultBox.innerHTML = '';
  accessResultBox.classList.remove('hidden');

  const heading = document.createElement('div');
  heading.className = 'ex-name';
  heading.textContent = (data.name || email) + ' — ' + t(collectionName === 'clients' ? 'admin_access_found_client' : 'admin_access_found_provider');
  accessResultBox.appendChild(heading);

  const currentStatus = document.createElement('p');
  currentStatus.className = 'ex-meta';
  if (isAccessBlocked(data)) {
    currentStatus.textContent = t('admin_access_current_blocked');
  } else if (data.accessOverride && data.accessOverride.until) {
    currentStatus.textContent = fill('admin_access_current_until', { date: data.accessOverride.until });
  } else {
    currentStatus.textContent = t('admin_access_current_none');
  }
  accessResultBox.appendChild(currentStatus);

  const extendLabel = document.createElement('label');
  extendLabel.className = 'field-label';
  extendLabel.textContent = t('admin_access_extend_label');
  accessResultBox.appendChild(extendLabel);

  const dateRow = document.createElement('div');
  dateRow.className = 'row';
  const dateInput = document.createElement('input');
  dateInput.type = 'date';
  dateRow.appendChild(dateInput);
  const extendBtn = document.createElement('button');
  extendBtn.type = 'button';
  extendBtn.className = 'secondary';
  extendBtn.textContent = t('admin_access_extend_btn');
  dateRow.appendChild(extendBtn);
  accessResultBox.appendChild(dateRow);

  const actionRow = document.createElement('div');
  actionRow.className = 'row';
  const blockBtn = document.createElement('button');
  blockBtn.type = 'button';
  blockBtn.className = 'secondary';
  blockBtn.textContent = isAccessBlocked(data) ? t('admin_access_unblock_btn') : t('admin_access_block_btn');
  const clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  clearBtn.className = 'secondary';
  clearBtn.textContent = t('admin_access_clear_btn');
  actionRow.appendChild(blockBtn);
  actionRow.appendChild(clearBtn);
  accessResultBox.appendChild(actionRow);
  renderRoleManageBox(email);

  extendBtn.addEventListener('click', async function () {
    if (!dateInput.value) return;
    accessMessage.textContent = t('saving');
    try {
      await updateDoc(doc(db, collectionName, email), {
        'accessOverride.until': dateInput.value,
        'accessOverride.blocked': deleteField()
      });
      setStatusMessage(accessMessage, t('admin_access_saved'), 'success');
      const freshDoc = await getDoc(doc(db, collectionName, email));
      renderAccessResultBox(email, collectionName, freshDoc.data());
    } catch (error) {
      accessMessage.textContent = problemText(error);
    }
  });

  blockBtn.addEventListener('click', async function () {
    accessMessage.textContent = t('saving');
    try {
      const nextBlocked = !isAccessBlocked(data);
      await updateDoc(doc(db, collectionName, email), {
        'accessOverride.blocked': nextBlocked ? true : deleteField()
      });
      setStatusMessage(accessMessage, t('admin_access_saved'), 'success');
      const freshDoc = await getDoc(doc(db, collectionName, email));
      renderAccessResultBox(email, collectionName, freshDoc.data());
    } catch (error) {
      accessMessage.textContent = problemText(error);
    }
  });

  clearBtn.addEventListener('click', async function () {
    accessMessage.textContent = t('saving');
    try {
      await updateDoc(doc(db, collectionName, email), {
        'accessOverride.until': deleteField(),
        'accessOverride.blocked': deleteField()
      });
      setStatusMessage(accessMessage, t('admin_access_saved'), 'success');
      const freshDoc = await getDoc(doc(db, collectionName, email));
      renderAccessResultBox(email, collectionName, freshDoc.data());
    } catch (error) {
      accessMessage.textContent = problemText(error);
    }
  });
}

/* ---------- إدارة الدور: عميل ⇄ متخصص + المسح (أدمن بس) ---------- */

/* بيمسح مستندات الحساب ومجموعاته الفرعية. اللي القواعد مش بتسمح بمسحه (زي سجل الأكل
   والنشاط اللي العميل نفسه بس بيكتبه) بيتعدّ ويتبلّغ عنه بدل ما العملية تقف */
async function adminWipeAccount(email) {
  let failed = 0;
  const kill = async function (ref) { try { await deleteDoc(ref); } catch (e) { failed++; } };
  const killSub = async function (parent, sub) {
    try {
      const snap = await getDocs(collection(db, parent, email, sub));
      for (const d of snap.docs) await kill(d.ref);
    } catch (e) { /* مفيش مجموعة فرعية */ }
  };
  await killSub('chats', 'messages');
  await killSub('inbody', 'scans');
  const names = ['workouts', 'rehab', 'nutrition', 'activity', 'inbody', 'checkins', 'progress', 'foodlog', 'chats', 'providerPublic', 'providers', 'clients'];
  for (const n of names) {
    try { const sn = await getDoc(doc(db, n, email)); if (sn.exists()) await kill(doc(db, n, email)); } catch (e) { failed++; }
  }
  /* صور التأهيل: لو القاعدة لسه ماتنشرتش القراءة بتترفض والمستند أصلًا مايقدرش يكون اتكتب — ده مش فشل */
  try { const sn = await getDoc(doc(db, 'rehabPhotos', email)); if (sn.exists()) await kill(doc(db, 'rehabPhotos', email)); }
  catch (e) { if (!(e && e.code === 'permission-denied')) failed++; }
  return failed;
}

async function renderRoleManageBox(email) {
  if (!isFullAdminAccount()) return;
  const ar = readLang() === 'ar';
  const box = document.createElement('div');
  box.className = 'role-box';
  box.style.cssText = 'margin-top:14px;padding-top:12px;border-top:1px solid var(--line,rgba(255,255,255,.12))';
  accessResultBox.appendChild(box);

  let cDoc = null, pDoc = null;
  try { cDoc = await getDoc(doc(db, 'clients', email)); } catch (e) { cDoc = null; }
  try { pDoc = await getDoc(doc(db, 'providers', email)); } catch (e) { pDoc = null; }
  const isClient = !!(cDoc && cDoc.exists());
  const isProv = !!(pDoc && pDoc.exists());
  const pData = isProv ? pDoc.data() : null;
  const cData = isClient ? cDoc.data() : null;

  const head = document.createElement('div');
  head.className = 'ex-name';
  head.textContent = ar ? 'إدارة الدور والحساب' : 'Role & account';
  box.appendChild(head);

  const state = document.createElement('p');
  state.className = 'ex-meta';
  const roleTxt = isProv
    ? (ar ? 'متخصص/مدرب' : 'Provider/coach') + (isClient ? (ar ? ' (ولديه بيانات عميل محفوظة)' : ' (client data kept)') : '')
    : (ar ? 'عميل' : 'Client');
  state.textContent = (ar ? 'الدور الحالي: ' : 'Current role: ') + roleTxt;
  box.appendChild(state);

  const msg = document.createElement('p');
  msg.className = 'message';

  if (email === COACH_EMAIL.toLowerCase() || email === readCurrentProviderEmail()) {
    const p = document.createElement('p');
    p.className = 'hint-text';
    p.textContent = ar ? 'هذا حسابك (أو حساب صاحب المنصة)، وهو محمي ولا يمكن تحويله أو حذفه من هنا.' : 'Protected account.';
    box.appendChild(p);
    return;
  }

  const mkBtn = function (label, cls) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = cls || 'secondary'; b.textContent = label;
    return b;
  };
  const refresh = function () { accessResultBox.innerHTML = ''; document.getElementById('access-lookup-btn').click(); };

  if (!isProv) {
    const lbl = document.createElement('label');
    lbl.className = 'field-label';
    lbl.textContent = ar ? 'حوّله إلى متخصص، اختر التخصص:' : 'Make provider — pick specialties:';
    box.appendChild(lbl);
    const specBox = document.createElement('div');
    specBox.className = 'specialty-multi';
    box.appendChild(specBox);
    fillSpecialtyCheckboxes(specBox, ['coach']);
    const up = mkBtn(ar ? 'حوّله لمدرب/متخصص' : 'Promote to provider');
    box.appendChild(up);
    up.addEventListener('click', async function () {
      const specs = readSpecialtyCheckboxes(specBox);
      if (!specs.length) { msg.textContent = ar ? 'اختر تخصصًا واحدًا على الأقل' : 'Pick at least one specialty'; return; }
      msg.textContent = t('saving');
      try {
        await setDoc(doc(db, 'providers', email), {
          name: (cData && cData.name) || email, email: email,
          specialty: specs[0], specialties: specs,
          isMedical: specialtiesHaveFlag(specs, 'medical')
        }, { merge: true });
        refresh();
      } catch (error) { msg.textContent = problemText(error); }
    });
  } else {
    const down = mkBtn(ar ? 'رجّعه عميل' : 'Make client again');
    box.appendChild(down);
    down.addEventListener('click', async function () {
      msg.textContent = t('saving');
      try {
        /* نسخة احتياطية من بيانات المتخصص جوه مستند العميل قبل ما مستند المتخصص يتشال */
        await setDoc(doc(db, 'clients', email), {
          email: email, name: (cData && cData.name) || pData.name || email,
          formerProvider: Object.assign({}, pData, { demotedAt: new Date().toISOString() })
        }, { merge: true });
        await deleteDoc(doc(db, 'providers', email));
        try { await deleteDoc(doc(db, 'providerPublic', email)); } catch (e) { /* عادي */ }
        refresh();
      } catch (error) { msg.textContent = problemText(error); }
    });
  }

  const delWrap = document.createElement('div');
  delWrap.style.marginTop = '12px';
  const delBtn = mkBtn(ar ? 'امسح الحساب نهائياً' : 'Delete account permanently', 'delete');
  delWrap.appendChild(delBtn);
  box.appendChild(delWrap);
  delBtn.addEventListener('click', function () {
    delBtn.classList.add('hidden');
    const warn = document.createElement('p');
    warn.className = 'hint-text';
    warn.textContent = ar
      ? 'سيُحذف مستند الحساب وخططه وتمارينه والمحادثة والمتابعة، ولا يمكن استرجاعها. أما حساب الدخول نفسه (Firebase) فيجب أن تحذفه أنت من لوحة Firebase. اكتب هذا البريد الإلكتروني كما هو للتأكيد: ' + email
      : 'This deletes the account document, plans, workouts, chat and check-ins. It cannot be undone. Type the email to confirm: ' + email;
    const inp = document.createElement('input');
    inp.type = 'email'; inp.placeholder = email; inp.autocomplete = 'off';
    const go = mkBtn(ar ? 'تأكيد المسح' : 'Confirm delete', 'delete');
    go.disabled = true;
    inp.addEventListener('input', function () { go.disabled = inp.value.trim().toLowerCase() !== email; });
    go.addEventListener('click', async function () {
      if (inp.value.trim().toLowerCase() !== email) return;
      go.disabled = true; msg.textContent = t('saving');
      try {
        const failed = await adminWipeAccount(email);
        accessResultBox.innerHTML = ''; accessResultBox.classList.add('hidden');
        accessMessage.textContent = failed
          ? (ar ? 'حُذف الحساب، لكن ' + failed + ' عنصر (مثل سجل الطعام والنشاط) يحتاج إلى حذف يدوي من Firebase.' : 'Deleted; ' + failed + ' items need manual cleanup in Firebase.')
          : (ar ? 'حُذف الحساب وبياناته.' : 'Account deleted.');
      } catch (error) { msg.textContent = problemText(error); }
    });
    delWrap.append(warn, inp, go);
  });
  box.appendChild(msg);
}
