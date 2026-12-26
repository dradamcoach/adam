/*
 * شاشة الإشعارات: القائمة والفتح وتحديد الكل.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من initNotifScreen().
 */
import { doc, updateDoc, collection, getDocs, query, where, limit } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

let db, t, fill, showScreen, iconSvg, allNotifItems, notifUnreadCount, paintNotifBell, refreshNotifCount, refreshNotifCountSoon, joinMarkSeen, isFullAdminAccount, showAdminSection, loadProviderApplicationsAdmin, loadAdminComplaints, openChatTeam, openChatDm, clientNameOf, openSquad, openHub, openCoachScreen, loadClients, setClientMode, goClientMode, openComplaintsScreen, openProgress, showProgressTab, chalInit, openChalSheet, openPtsSheet, socLoad, openSocSheet, renderPushBox;
let clientsScreen, clientScreen, chatInboxScreen;
let getLang, getCurrentProviderEmail, getClientEmail, getNotifFor, getNotifItems, getNotifReturnScreen, setNotifReturnScreen, setSocTab;

export function initNotifScreen(deps) {
  ({ db, t, fill, showScreen, iconSvg, allNotifItems, notifUnreadCount, paintNotifBell, refreshNotifCount, refreshNotifCountSoon, joinMarkSeen, isFullAdminAccount, showAdminSection, loadProviderApplicationsAdmin, loadAdminComplaints, openChatTeam, openChatDm, clientNameOf, openSquad, openHub, openCoachScreen, loadClients, setClientMode, goClientMode, openComplaintsScreen, openProgress, showProgressTab, chalInit, openChalSheet, openPtsSheet, socLoad, openSocSheet, renderPushBox, clientsScreen, clientScreen, chatInboxScreen, getLang, getCurrentProviderEmail, getClientEmail, getNotifFor, getNotifItems, getNotifReturnScreen, setNotifReturnScreen, setSocTab } = deps);
}

/* ---------- شاشة الإشعارات ---------- */

var NOTIF_ICONS = {
  chat_client: 'chat', chat_team: 'chat',
  workout: 'training', nutrition: 'nutrition', rehab: 'rehab',
  consult_request: 'consult', consult_reply: 'consult',
  clearance_client: 'shield', clearance_team: 'shield',
  injury_new: 'injury', injury_status: 'injury',
  booking_new: 'classes', booking_status: 'classes',
  team_joined: 'team', join_request: 'clients',
  squad_joined: 'team', squad_session: 'training', squad_staff: 'team', squad_note: 'chat', squad_suggest: 'consult', squad_decided: 'consult',
  lib_pending: 'medlib', lib_approved: 'medlib', lib_rejected: 'medlib', test_result: 'progress'
};

export function notifAgo(iso) {
  const time = Date.parse(iso || '');
  if (isNaN(time)) return '';
  const minutes = Math.max(0, Math.floor((Date.now() - time) / 60000));
  if (minutes < 1) return t('notif_now');
  if (minutes < 60) return fill('notif_min', { n: minutes });
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return fill('notif_hour', { n: hours });
  return fill('notif_day', { n: Math.floor(hours / 24) });
}

export function notifTextOf(item) {
  const text = item.text || {};
  return text[getLang()] || text.ar || text.en || { t: '', b: '' };
}

export function renderNotifList() {
  const list = document.getElementById('notif-list');
  if (!list) return;
  list.innerHTML = '';
  const items = allNotifItems();
  document.getElementById('notif-empty').classList.toggle('hidden', items.length > 0);
  document.getElementById('notif-mark-all').classList.toggle('hidden', !notifUnreadCount());

  items.slice(0, 80).forEach(function (item) {
    const text = notifTextOf(item);
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'notif-item' + (item.read ? '' : ' unread');
    row.setAttribute('data-id', item.id);
    row.setAttribute('data-type', item.type || '');

    const icon = document.createElement('span');
    icon.className = 'notif-icon';
    icon.appendChild(iconSvg(NOTIF_ICONS[item.type] || 'sparkle', 'ui-icon'));
    row.appendChild(icon);

    const body = document.createElement('span');
    body.className = 'notif-body';
    const title = document.createElement('span');
    title.className = 'notif-item-title';
    title.textContent = text.t || '';
    const line = document.createElement('span');
    line.className = 'notif-item-text';
    line.textContent = text.b || '';
    const when = document.createElement('span');
    when.className = 'notif-item-time';
    when.textContent = notifAgo(item.createdAt);
    body.appendChild(title);
    if (text.b) body.appendChild(line);
    body.appendChild(when);
    row.appendChild(body);

    if (!item.read) {
      const dot = document.createElement('span');
      dot.className = 'notif-dot';
      row.appendChild(dot);
    }

    row.addEventListener('click', function () { openNotif(item); });
    list.appendChild(row);
  });
}

export function markNotifRead(item) {
  if (!item || item.read) return;
  item.read = true;
  if (item.local) { joinMarkSeen(item.joinId); return; }
  updateDoc(doc(db, 'notifications', item.id), { read: true }).then(function () { refreshNotifCountSoon(getNotifFor()); }).catch(function () {});
}

export function openNotif(item) {
  markNotifRead(item);
  paintNotifBell();
  goToNotifTarget(item);
}

/* كل إشعار بيفتح المكان اللي يخصّه على طول */
export function goToNotifTarget(item) {
  const target = item.target || '';
  if (target === 'join_admin' && isFullAdminAccount()) {
    document.getElementById('open-admin-panel-btn').click();
    showAdminSection('admin_provider_apps_title');
    loadProviderApplicationsAdmin();
    return;
  }
  if (target === 'complaints_admin' && isFullAdminAccount()) {
    document.getElementById('open-admin-panel-btn').click();
    showAdminSection('admin_complaints_title');
    loadAdminComplaints();
    return;
  }
  try {
    if (getCurrentProviderEmail()) {
      if (target === 'chat' && item.about) { openChatTeam(item.about, chatInboxScreen, item.aboutName); return; }
      if (target === 'chat_dm' && item.about) { openChatDm(item.about, getCurrentProviderEmail(), chatInboxScreen, { name: item.aboutName || clientNameOf(item.about) }); return; }
      if (target === 'squad' && item.about) { openSquad(item.about, clientsScreen); return; }
      if (target === 'hub') { openHub(item.about === 'approvals' && isFullAdminAccount() ? 'approvals' : null, clientsScreen); return; }
      if (target === 'bookings') { document.getElementById('open-bookings-btn').click(); return; }
      if (target === 'rewards_admin' && isFullAdminAccount()) { document.getElementById('open-admin-panel-btn').click(); showAdminSection('rewards_admin_title'); return; }
      if (target === 'social_admin' && isFullAdminAccount()) { document.getElementById('open-admin-panel-btn').click(); showAdminSection('social_admin_title'); loadSocialAdmin(); return; }
      if (item.about) { openCoachScreen(item.about, item.aboutName || clientNameOf(item.about), ''); return; }
      showScreen(clientsScreen);
      loadClients();
      return;
    }
    showScreen(clientScreen);
    if (target === 'chat') { openChatTeam(getClientEmail(), clientScreen); return; }
    if (target === 'chat_dm' && item.about) { openChatDm(getClientEmail(), item.about, clientScreen, { name: item.aboutName || '' }); return; }
    if (target === 'squad' && item.about) { openSquad(item.about, clientScreen); return; }
    if (target === 'injury') { document.getElementById('report-injury-btn').click(); return; }
    if (target === 'consult') { setClientMode('consult'); return; }
    if (target === 'complaints') { openComplaintsScreen(); return; }
    if (target === 'training' || target === 'nutrition' || target === 'rehab' || target === 'physio') { goClientMode(target); return; }
    goClientMode('home');
    if (target === 'friends') { setSocTab('friends'); socLoad().then(openSocSheet); }
    if (target === 'inbody') { openProgress(getClientEmail(), clientScreen, false); return; }
    if (target === 'tests') { openProgress(getClientEmail(), clientScreen, false).then(function () { showProgressTab('tests'); }); return; }
    if (target === 'challenges') { chalInit().then(openChalSheet); }
    if (target === 'rewards') { chalInit().then(openPtsSheet); }
  } catch (error) {
    showScreen(getCurrentProviderEmail() ? clientsScreen : clientScreen);
  }
}

export function openNotifScreen() {
  const current = document.querySelector('.card:not(.hidden)');
  setNotifReturnScreen((current && current.id !== 'notif-screen') ? current : null);
  showScreen(document.getElementById('notif-screen'));
  renderNotifList();
  renderPushBox();
}

document.getElementById('notif-bell').addEventListener('click', openNotifScreen);

document.getElementById('notif-back-btn').addEventListener('click', function () {
  if (getNotifReturnScreen()) showScreen(getNotifReturnScreen());
  else showScreen(getCurrentProviderEmail() ? clientsScreen : clientScreen);
});

document.getElementById('notif-mark-all').addEventListener('click', async function () {
  allNotifItems().filter(function (item) { return !item.read; }).slice(0, 60).forEach(markNotifRead);
  paintNotifBell();
  renderNotifList();
  /* المحمّل بس هو اللي اتعلّم فوق. لو فيه غير مقروء أقدم من الـ٥٠ المحمّلين،
     العدّاد هيفضل فوق الصفر للأبد — فبنجيب صفحة محدودة منهم ونعلّمها.
     بيشتغل على الضغطة بس، وبحد أقصى ١٠٠ مستند (= ١٠٠ كتابة في أسوأ حالة). */
  await markAllUnreadOnServer(getNotifFor());
});

export async function markAllUnreadOnServer(email) {
  if (!email) return;
  /* اللي على الشاشة اتعلم خلاص (markNotifRead). بنستنى لحظة عشان كتاباتهم
     توصل للسيرفر قبل ما نسأل عنه، وبنستثني الـids بتاعتهم من الدفعة التانية —
     من غير كده ممكن نكتب على نفس المستند مرتين. */
  await new Promise(function (r) { setTimeout(r, 600); });
  const handled = {};
  (getNotifItems() || []).forEach(function (n) { handled[n.id] = true; });
  try {
    const snap = await getDocs(query(
      collection(db, 'notifications'),
      where('to', '==', email),
      where('read', '==', false),
      limit(100)
    ));
    let wrote = 0;
    for (const d of snap.docs) {
      if (handled[d.id]) continue;
      try { await updateDoc(doc(db, 'notifications', d.id), { read: true }); wrote++; } catch (e) { /* واحد فشل مش مشكلة */ }
    }
    if (wrote) refreshNotifCount(email);
  } catch (error) { /* الفهرس أو الصلاحية — العدّاد هيفضل على المحمّل */ }
}
