/*
 * العملاء ولوحة المدرب ودعوة العميل.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من bindCoachHome() (الدوال get*() بترجّع القيمة الحالية من app.js).
 */
import { collection, query, where, getCountFromServer } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { doc } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getDoc } from './db-read.js?v=1';
import { SPECIALTIES, specialtyName } from '../providers.js';
import { dateStamp, todayStamp } from './shapes.js?v=2';
import { ADMIN_TAB_SHORT, COACH_TILES } from './lists.js?v=4';
import { ADMIN_SECTION_ICONS } from './art.js?v=4';

let openClassesTab, openLibraryTab, openDirectoryRequest, openDirectoryAdmin, sqL, setDoc, db, TEXT, t, fill, today, setSportTag, clientsScreen, specialtiesHaveFlag, problemText, applyClientsFilter, loadClients, openCoachScreen, startCoachPreview, brandCall, iconSvg, startClientPreview, startPersonalClient, isFullAdminAccount, openChatThread, providerInitials, providerTint, loadTipsAdmin, authEmailLower, readLang, getPreviewMode, readCurrentProviderEmail, readCurrentProviderSpecialty, readCurrentProviderSpecialties, getClientsMessage, getClientsAll, getClientsShown, getClientsFilter, getLeadsPendingCount, getJoinPending;

export function bindCoachHome(deps) {
  ({ openClassesTab, openLibraryTab, openDirectoryRequest, openDirectoryAdmin, sqL, setDoc, db, TEXT, t, fill, today, setSportTag, clientsScreen, specialtiesHaveFlag, problemText, applyClientsFilter, loadClients, openCoachScreen, startCoachPreview, brandCall, iconSvg, startClientPreview, startPersonalClient, isFullAdminAccount, openChatThread, providerInitials, providerTint, loadTipsAdmin, authEmailLower, readLang, getPreviewMode, readCurrentProviderEmail, readCurrentProviderSpecialty, readCurrentProviderSpecialties, getClientsMessage, getClientsAll, getClientsShown, getClientsFilter, getLeadsPendingCount, getJoinPending } = deps);
}

export let clientsList;
export function runCoachHome1() {
/* ============================ العملاء ============================ */

clientsList = document.getElementById('clients-list');
}

export let clientsAdminBox;
export let clientsSearch;
export let openMyProfileBtn;
export let openBookingsBtn;
export let openAdminPanelBtn;
export function runCoachHome2() {
clientsAdminBox = document.getElementById('clients-admin-box');
clientsSearch = document.getElementById('clients-search');
openMyProfileBtn = document.getElementById('open-my-profile-btn');
openBookingsBtn = document.getElementById('open-bookings-btn');
openAdminPanelBtn = document.getElementById('open-admin-panel-btn');
}

/*
 * بحث سريع جوه قائمة عملائك — بيفلتر السطور المعروضة بالاسم أو الإيميل
 * وانت بتكتب، من غير ما يجيب من الداتابيز تاني. (ده غير خانة البحث اللي
 * في لوحة التحكم تحت "إدارة الوصول" — دي بتاعة إيقاف/تمديد وصول أي حد،
 * مش عشان تفتح برنامج عميل)
 */
/*
 * العملاء بقوا كتير: بدل ما القايمة كلها تتعرض والمدرب يفضل ينزل لحد
 * آخر الصفحة، بنعرض ١٢ بس وتحتهم «اعرض كمان». وفوقهم فلاتر سريعة
 * (الكل · عندهم إصابة · جداد · حسب الرياضة). البحث بيدوّر في كل
 * العملاء مش في اللي ظاهرين بس
 */
export var CLIENTS_PAGE = 12;

/* متوقف: ما فتحش التطبيق من أكتر من أسبوع (والحساب نفسه أقدم من أسبوع) */
export function clientStopped(c) {
  const d = ccDaysSince(c.lastActiveAt);
  if (d >= 0) return d > 7;
  return ccDaysSince(c.createdAt) > 7;
}

/* «عملائي» (التصميم المعتمد 286): تبويب العملاء يعرض القائمة وحدها */
function paintClientsView() {
  const screen = document.getElementById('clients-screen');
  if (!screen) return;
  const only = screen.classList.contains('cl-only');
  let sub = document.getElementById('clients-sub');
  if (!sub) {
    sub = document.createElement('p');
    sub.id = 'clients-sub';
    screen.querySelector('h2').after(sub);
  }
  let invite = document.getElementById('clients-invite');
  if (!invite) {
    invite = document.createElement('button');
    invite.type = 'button';
    invite.id = 'clients-invite';
    invite.addEventListener('click', function () {
      screen.classList.toggle('cl-inv');
      const card = document.getElementById('team-invite-card');
      if (card && screen.classList.contains('cl-inv')) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    clientsList.after(invite);
  }
  const all = getClientsAll();
  sub.textContent = only ? fill('cl_sub', { n: all.length, r: all.filter(function (c) { return c.injury > 0; }).length }) : '';
  invite.textContent = t('cl_invite');
  const card = document.getElementById('team-invite-card');
  invite.classList.toggle('hidden', !card || card.classList.contains('hidden'));
}

function clientsFiltered() {
  const q = clientsSearch ? clientsSearch.value.trim().toLowerCase() : '';
  const newCut = dateStamp(new Date(Date.now() - 14 * 86400000));
  return getClientsAll().filter(function (c) {
    if (q && String(c.name).toLowerCase().indexOf(q) === -1 && c.email.indexOf(q) === -1) return false;
    if (getClientsFilter() === 'injury') return c.injury > 0;
    if (getClientsFilter() === 'new') return c.createdAt && c.createdAt.slice(0, 10) >= newCut;
    if (getClientsFilter() === 'stopped') return clientStopped(c);
    if (getClientsFilter().indexOf('sport:') === 0) return c.sport === getClientsFilter().slice(6);
    return true;
  });
}

export function paintClientsList() {
  clientsList.innerHTML = '';
  const list = clientsFiltered();
  list.slice(0, getClientsShown()).forEach(function (c) {
    showClientRow(c.email, c.name, c.sport, c.injury, c.photo, c.lastActiveAt, c.gender);
  });
  paintClientsView();
  const more = document.getElementById('clients-more');
  const left = list.length - Math.min(getClientsShown(), list.length);
  if (more) {
    more.classList.toggle('hidden', left <= 0);
    more.textContent = fill('cl_more', { n: Math.min(left, CLIENTS_PAGE), left: left });
  }
  const count = document.getElementById('clients-count');
  if (count) {
    count.classList.toggle('hidden', getClientsAll().length < 6);
    count.textContent = fill('cl_count', { shown: Math.min(getClientsShown(), list.length), total: list.length });
  }
  const q = clientsSearch ? clientsSearch.value.trim() : '';
  if (q && !list.length && getClientsAll().length) {
    getClientsMessage().textContent = t('no_client_search_results');
  } else if (getClientsMessage().textContent === t('no_client_search_results')) {
    getClientsMessage().textContent = '';
  }
}

export function runCoachHome3() {
if (clientsSearch) {
  clientsSearch.addEventListener('input', applyClientsFilter);
}
}

export function isFullCoachRole() {
  return readCurrentProviderSpecialties().indexOf('coach') !== -1;
}

export function providerTakesBookings() {
  return specialtiesHaveFlag(readCurrentProviderSpecialties(), 'books');
}

/* ============================================================
   شاشة المدرب كمربعات
   كانت سبع زراير تحت بعض بتاخد نص الشاشة قبل ما يشوف عميل واحد.
   دلوقتي مربعات على تلات أعمدة، وكل مربع بيقرا حالته من الزرار
   الأصلي المخفي (ظاهر ولا لأ، وعليه عدّاد ولا لأ) — فمفيش منطق
   صلاحيات مكرر، ولو اتغيّر في مكان واحد المربعات بتمشي وراه
   ============================================================ */


/* ============================================================
   لوحة التحكم: قسم واحد في الشاشة بدل ١٣ فوق بعض
   كانت صفحة واحدة طولها متر — التقرير والأسعار والمتجر والقصص
   والرسايل وكل حاجة تحت بعض. دلوقتي مربعات فوق، وكل مربع بيفتح
   قسمه لوحده. نفس المحتوى، بس الشاشة بتقول حاجة واحدة في المرة
   ============================================================ */

let adminSection = '';

function adminSections() {
  return Array.prototype.slice.call(document.querySelectorAll('#admin-panel-screen .adm-section'));
}

export function showAdminSection(key) {
  adminSection = key;
  if (key === 'tips_admin_title') loadTipsAdmin();
  adminSections().forEach(function (box) {
    box.classList.toggle('hidden', box.getAttribute('data-sec') !== key);
  });
  paintAdminTabs();
  paintAdminHead();
}

/* لوحة المنصة (التصميم المعتمد 295): أرقام فوق المربعات، وكل قسم شاشة لوحده */
function paintAdminHead() {
  const screen = document.getElementById('admin-panel-screen');
  if (!screen) return;
  const h2 = screen.querySelector('h2');
  screen.classList.toggle('adm-in', !!adminSection);
  h2.removeAttribute('data-t');
  const titled = adminSections().find(function (b) { return b.getAttribute('data-sec') === adminSection; });
  h2.textContent = adminSection ? ((titled && titled.dataset.title) || adminTabLabel(adminSection)) : t('admin_board_title');
  let sub = document.getElementById('admin-board-sub');
  if (!sub) {
    sub = document.createElement('p');
    sub.id = 'admin-board-sub';
    sub.className = 'or';
    h2.after(sub);
  }
  const openSec = adminSections().find(function (b) { return b.getAttribute('data-sec') === adminSection; });
  sub.textContent = (openSec && openSec.dataset.sub) || t(adminSection ? 'admin_panel_title' : 'admin_board_sub');
  const back = document.getElementById('admin-panel-back-btn');
  if (!back.dataset.board) {
    back.dataset.board = '1';
    back.addEventListener('click', function (e) {
      if (!adminSection) return;
      e.stopImmediatePropagation();
      /* شاشة فرعية داخل القسم: الرجوع يقفلها الأول */
      const inner = adminSections().find(function (b) { return b.getAttribute('data-sec') === adminSection; });
      if (inner && inner.closeView) { inner.closeView(); return; }
      showAdminSection('');
    }, true);
  }
  const tabs = document.getElementById('admin-tabs');
  const link = document.getElementById('team-link');
  if (tabs && link && tabs.nextElementSibling !== link) tabs.after(link);
  if (!adminSection) { window.scrollTo(0, 0); paintAdminStats(); }
}

const ADMIN_STATS = [
  ['users', 'admin_stat_users', 'admin_access_title'],
  ['providers', 'admin_stat_providers', 'admin_access_title'],
  ['gyms', 'admin_stat_clubs', ''],
  ['join', 'admin_stat_join', 'admin_provider_apps_title'],
  ['pay', 'admin_stat_pay', 'admin_payments_title'],
  ['compl', 'admin_stat_compl', 'admin_complaints_title']
];

async function paintAdminStats() {
  const tabs = document.getElementById('admin-tabs');
  if (!tabs) return;
  let box = document.getElementById('admin-stats');
  if (!box) {
    box = document.createElement('div');
    box.id = 'admin-stats';
    box.className = 'ap-tstats';
    tabs.before(box);
    ADMIN_STATS.forEach(function (s) {
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.dataset.stat = s[0];
      const n = document.createElement('b');
      n.textContent = '…';
      const label = document.createElement('span');
      cell.append(n, label);
      if (s[2]) cell.addEventListener('click', function () { showAdminSection(s[2]); });
      box.appendChild(cell);
    });
  }
  ADMIN_STATS.forEach(function (s) { box.querySelector('[data-stat="' + s[0] + '"] span').textContent = t(s[1]); });
  const count = async function (q) {
    try { return (await getCountFromServer(q)).data().count; } catch (e) { return null; }
  };
  const pending = function (name) { return count(query(collection(db, name), where('pendingPayment.status', '==', 'submitted'))); };
  const set = function (key, value, hot) {
    const cell = box.querySelector('[data-stat="' + key + '"]');
    cell.querySelector('b').textContent = value == null ? '-' : String(value);
    cell.querySelector('b').className = hot && value ? 'hi' : '';
  };
  const got = await Promise.all([
    count(collection(db, 'clients')), count(collection(db, 'providers')), count(collection(db, 'gyms')),
    count(query(collection(db, 'providerApplications'), where('status', '==', 'pending'))),
    pending('clients'), pending('providerPayments'),
    count(query(collection(db, 'complaints'), where('status', '==', 'new')))
  ]);
  set('users', got[0]);
  set('providers', got[1]);
  set('gyms', got[2]);
  set('join', got[3], true);
  set('pay', got[4] == null && got[5] == null ? null : (got[4] || 0) + (got[5] || 0), true);
  set('compl', got[6], true);
}

function paintAdminTabs() {
  const box = document.getElementById('admin-tabs');
  if (!box) return;
  box.querySelectorAll('.home-tile').forEach(function (tile) {
    tile.classList.toggle('on', tile.getAttribute('data-key') === adminSection);
  });
}

/* صورة ADAM لكل قسم في لوحة التحكم */
const ADMIN_PIC = { daily_report_title: 'assets/team/progress.jpg', payment_settings_title: 'adam-images/ad-eq-bodyonly.jpg', welcome_mail_title: 'assets/team/psych.jpg', public_stats_title: 'adam-images/ad-cat-testing.jpg', admin_plans_title: 'adam-images/ad-eq-plate.jpg', admin_provider_plans_title: 'assets/team/medical.jpg', admin_payments_title: 'adam-images/ad-eq-dumbbell.jpg', chat_reports_title: 'adam-images/ad-cat-tactical.jpg', admin_complaints_title: 'assets/team/rehab.jpg', store_admin_title: 'adam-images/ad-eq-weightvest.jpg', store_orders_title: 'adam-images/ad-eq-sandbag.jpg', stories_admin_title: 'adam-images/ad-sp-dance.jpg', social_admin_title: 'adam-images/ad-sp-kids_sports.jpg', chal_admin_title: 'adam-images/ad-sp-weightlifting.jpg', rewards_admin_title: 'adam-images/ad-sp-hyrox.jpg', admin_leads_title: 'assets/team/nutrition.jpg', admin_provider_apps_title: 'adam-images/ad-sp-rugby.jpg', admin_access_title: 'adam-images/ad-eq-cable.jpg', tips_admin_title: 'adam-images/ad-sp-yoga.jpg' };

function tilePic(src) {
  const pic = document.createElement('img');
  pic.className = 'home-tile-pic';
  pic.src = (window.__PI_BASE || '') + src;
  pic.alt = '';
  pic.decoding = 'async';
  pic.loading = 'lazy';
  pic.setAttribute('aria-hidden', 'true');
  return pic;
}

export function renderAdminTabs() {
  const box = document.getElementById('admin-tabs');
  if (!box) return;
  box.innerHTML = '';
  adminSections().forEach(function (section) {
    const key = section.getAttribute('data-sec');
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'home-tile';
    cell.setAttribute('data-key', key);
    cell.appendChild(ADMIN_PIC[key] ? tilePic(ADMIN_PIC[key]) : iconSvg(ADMIN_SECTION_ICONS[key] || 'gear', 'home-tile-icon'));
    const label = document.createElement('span');
    label.className = 'home-tile-label';
    // العنوان جوه القسم فيه إيموچي أحيانًا — بناخد الترجمة نضيفة
    label.textContent = adminTabLabel(key);
    cell.appendChild(label);

    // عدّاد الرسايل الجديدة بيتنقل على مربعه
    const tileCount = key === 'admin_leads_title' ? getLeadsPendingCount()
      : (key === 'admin_provider_apps_title' ? getJoinPending().length : 0);
    if (tileCount) {
      const dot = document.createElement('span');
      dot.className = 'home-tile-badge';
      dot.textContent = String(tileCount);
      cell.appendChild(dot);
    }

    cell.addEventListener('click', function () { showAdminSection(key); });
    box.appendChild(cell);
  });
  showAdminSection(adminSection);
}

function adminTabLabel(key) {
  return t(ADMIN_TAB_SHORT[key] || key);
}

/* صورة ADAM لكل مربع في لوحة المدرب (تصميم C) */
const TILE_PIC = { classes: 'adam-images/ad-sp-hyrox.jpg', library: 'adam-images/ad-eq-plate.jpg', clients: 'adam-images/ad-sp-kids_sports.jpg', adherence: 'assets/team/progress.jpg', chats: 'assets/team/psych.jpg', squads: 'adam-images/ad-sp-rugby.jpg', board: 'adam-images/ad-sp-futsal.jpg', hub: 'assets/team/rehab.jpg', clearance: 'assets/team/medical.jpg', bookings: 'assets/team/training.jpg', myprofile: 'adam-images/ad-sp-bodybuilding.jpg', mysub: 'adam-images/ad-eq-dumbbell.jpg', admin: 'adam-images/ad-eq-machine.jpg', brand: 'adam-images/ad-cat-crossfit.jpg', dirreq: 'adam-images/ad-sp-marathon.jpg', diradm: 'adam-images/ad-eq-rower.jpg', brandadm: 'adam-images/ad-eq-rings.jpg', feedback: 'adam-images/ad-sec-cardio.jpg', previewcoach: 'adam-images/ad-cat-tactical.jpg', personal: 'adam-images/ad-sec-warmup.jpg', preview: 'adam-images/ad-sp-walking.jpg' };

export function renderCoachTiles() {
  const box = document.getElementById('coach-tiles');
  if (!box) return;
  box.innerHTML = '';
  COACH_TILES.forEach(function (tile) {
    const origin = tile.btn ? document.getElementById(tile.btn) : null;
    // الزرار المخفي لحساب ده = مفيش مربع ليه
    if (tile.btn && (!origin || origin.classList.contains('hidden'))) return;
    if (tile.adminOnly && !isFullAdminAccount()) return;

    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'home-tile';
    cell.setAttribute('data-key', tile.key);
    cell.appendChild(TILE_PIC[tile.key] ? tilePic(TILE_PIC[tile.key]) : iconSvg(tile.icon, 'home-tile-icon'));
    const label = document.createElement('span');
    label.className = 'home-tile-label';
    label.textContent = t(tile.labelKey);
    cell.appendChild(label);

    if (tile.badge) {
      const src = document.getElementById(tile.badge);
      if (src && !src.classList.contains('hidden') && src.textContent.trim()) {
        const dot = document.createElement('span');
        dot.className = 'home-tile-badge';
        dot.textContent = src.textContent.trim();
        cell.appendChild(dot);
      }
    }

    cell.addEventListener('click', function () {
      if (origin) { origin.click(); return; }
      if (tile.action === 'openFeedback') { window.open('https://docs.google.com/forms/d/e/1FAIpQLSd3stkXiUZxdfU2vY5c3N9uGk5nHiArkjec5mNKBgAu4oYL7w/viewform', '_blank', 'noopener'); return; }
      if (tile.action === 'openClasses') { openClassesTab(); return; }
      if (tile.action === 'openLibrary') { openLibraryTab(); return; }
      if (tile.action === 'openBoard') { import('../adam-plus.js?v=85').then(function (m) { m.open('board'); }).catch(function (e) { if (window.console) console.error(e); }); return; }
      if (tile.action === 'startClientPreview') { startClientPreview(); return; }
      if (tile.action === 'startPersonalClient') { startPersonalClient(); return; }
      if (tile.action === 'startCoachPreview') { startCoachPreview(); return; }
      if (tile.action === 'openBrand') { brandCall('openEditor', readCurrentProviderEmail(), { self: readCurrentProviderEmail(), kind: readCurrentProviderSpecialty() || 'coach' }); return; }
      if (tile.action === 'openDirAdm') { openDirectoryAdmin(); return; }
      if (tile.action === 'openDirReq') { openDirectoryRequest(); return; }
      if (tile.action === 'openBrandAdmin') { brandCall('openAdminList', readCurrentProviderEmail()); return; }
      const target = document.getElementById(tile.scroll);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    box.appendChild(cell);
  });
}

/* سطر حالة العميل في قائمة المدرب: آخر تمرين (من الجلسات) أو آخر دخول، بلون حسب المدة */
function ccDaysSince(stampOrIso) {
  if (!stampOrIso) return -1;
  const d = String(stampOrIso).slice(0, 10);
  const a = new Date(d + 'T12:00:00'), b = new Date(todayStamp + 'T12:00:00');
  if (isNaN(a.getTime())) return -1;
  return Math.max(0, Math.round((b - a) / 86400000));
}

function ccAgo(n) {
  if (n === 0) return sqL('اليوم', 'today');
  if (n === 1) return sqL('أمس', 'yesterday');
  if (n === 2) return sqL('منذ يومين', '2 days ago');
  if (n <= 10) return sqL('منذ ' + n + ' أيام', n + ' days ago');
  return sqL('منذ ' + n + ' يومًا', n + ' days ago');
}

/* الإجراء يمين الصف: رد على بلاغ، مراسلة المتوقف، أو ممتاز لمن تمرّن اليوم أو أمس */
function ccPaintAct(el, days) {
  const li = el.closest('li');
  const act = li && li.querySelector('.cc-act');
  if (!act) return;
  if (li.classList.contains('cc-need') && clientsList.closest('.cl-only')) el.textContent = t('cl_injury_line');
  act.textContent = li.classList.contains('cc-need') ? t('cl_act_reply') : (days > 7 || days < 0 ? t('cl_act_msg') : (days <= 1 ? t('cl_act_great') : ''));
}

function ccPaintStatus(el, lastWorkout, lastActive) {
  const w = ccDaysSince(lastWorkout);
  const a = ccDaysSince(lastActive);
  const n = w >= 0 ? w : a;
  if (n < 0) { el.textContent = sqL('لم يفتح التطبيق بعد', 'Has not opened the app yet'); el.className = 'client-status cc-st-none'; ccPaintAct(el, n); return; }
  el.textContent = (w >= 0 ? sqL('آخر تمرين ', 'Last workout ') : sqL('آخر دخول ', 'Last seen ')) + ccAgo(n);
  el.className = 'client-status ' + (n <= 3 ? 'cc-st-ok' : (n <= 7 ? 'cc-st-warn' : 'cc-st-late'));
  ccPaintAct(el, n);
}

async function showClientRow(email, name, sport, injuryCount, photo, lastActiveAt, gender) {
  /*
   * كانت سطور طويلة تحت بعض، والمدرب بينزل كتير عشان يلاقي عميل.
   * بقت مربعات: الحروف الأولى في دايرة، الاسم، رياضته، وحالة
   * النهاردة كنقطة ملوّنة. الإيميل اتشال من الوش (بيبان في التلميح
   * عند اللمس المطوّل) لأن المدرب بيدوّر بالاسم مش بالإيميل
   */
  const item = document.createElement('li');
  item.className = 'client-cell';
  item.title = email;
  // البحث بيدوّر في النص ده، فبنسيب الإيميل متاح له من غير ما يتعرض
  item.setAttribute('data-email', email);

  const avatar = document.createElement('span');
  avatar.className = 'cc-avatar';
  avatar.style.setProperty('--cc', providerTint(email));
  if (photo) {
    const pic = document.createElement('img');
    pic.src = photo;
    pic.alt = '';
    pic.style.cssText = 'width:100%;height:100%;object-fit:cover;border-radius:50%;display:block';
    avatar.style.overflow = 'hidden';
    avatar.appendChild(pic);
  } else {
    avatar.textContent = providerInitials(name || email);
    const figure = document.createElement('img');
    figure.className = 'cc-figure';
    figure.src = gender === 'female' ? 'assets/c/act-moderate-f.webp' : 'assets/c/me-avatar.webp';
    figure.alt = '';
    avatar.appendChild(figure);
  }
  item.appendChild(avatar);
  if (injuryCount) item.classList.add('cc-need');
  const act = document.createElement('em');
  act.className = 'cc-act';
  item.appendChild(act);

  const nameLine = document.createElement('div');
  nameLine.className = 'client-name';
  nameLine.textContent = name || email;
  item.appendChild(nameLine);

  if (sport) {
    const tag = document.createElement('div');
    tag.className = 'sport-tag sport-tag-icon cc-sport';
    setSportTag(tag, sport);
    item.appendChild(tag);
  }

  const status = document.createElement('div');
  status.className = 'client-status none';
  // نص قصير — المربع ضيق والجملة الطويلة كانت بتتلف على سطرين
  status.textContent = t('cc_idle');
  /* سطر الحالة (من v6 «عملائي»): آخر دخول من مستند العميل نفسه، من غير قراءة زيادة */
  item.appendChild(status);
  ccPaintStatus(status, '', lastActiveAt);

  if (injuryCount) {
    const flag = document.createElement('span');
    flag.className = 'cc-injury';
    flag.textContent = injuryCount > 1 ? String(injuryCount) : '!';
    flag.title = injuryCount > 1
      ? fill('client_injury_flag_many', { n: injuryCount })
      : t('client_injury_flag');
    item.appendChild(flag);
  }

  item.addEventListener('click', function () {
    openCoachScreen(email, name, sport);
  });

  /* فقاعة الشات: دوسة واحدة وتكلّم العميل من غير ما تفتح برنامجه */
  const chatBtn = document.createElement('button');
  chatBtn.type = 'button';
  chatBtn.className = 'cc-chat';
  chatBtn.title = fill('chat_thread_with', { name: name || email });
  chatBtn.setAttribute('aria-label', chatBtn.title);
  chatBtn.innerHTML = '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5h16v10.5H9l-4 3.5v-3.5H4z"></path><line x1="8" y1="9.5" x2="16" y2="9.5"></line><line x1="8" y1="12.5" x2="13" y2="12.5"></line></svg>';
  chatBtn.appendChild(document.createTextNode(t('coach_chat_btn')));
  chatBtn.addEventListener('click', function (event) {
    event.stopPropagation();
    openChatThread(email, clientsScreen, name);
  });
  item.appendChild(chatBtn);

  clientsList.appendChild(item);

  try {
    const progressDoc = await getDoc(doc(db, 'progress', email));
    if (progressDoc.exists() && progressDoc.data().date === today) {
      status.textContent = fill('done_count', { n: (progressDoc.data().done || []).length });
      status.className = 'client-status cc-st-ok';
    } else if (progressDoc.exists() && Array.isArray(progressDoc.data().sessions) && progressDoc.data().sessions.length) {
      ccPaintStatus(status, progressDoc.data().sessions[0].date || '', lastActiveAt);
    }
  } catch (error) {
    // مش مشكلة
  }
}

export function runCoachHome4() {
document.getElementById('add-client-btn').addEventListener('click', async function () {
  const nameInput = document.getElementById('new-name');
  const emailInput = document.getElementById('new-email');
  const name = nameInput.value.trim();
  const email = emailInput.value.trim().toLowerCase();

  if (!name || !email) {
    getClientsMessage().textContent = t('need_name_email');
    return;
  }

  getClientsMessage().textContent = t('adding');
  try {
    /* لو العميل موجود أصلًا مانكتبش فوق بياناته (كانت بتتمسح كلها) */
    /* لو القواعد رفضت القراية يبقى العميل موجود ومتابع مع حد تاني */
    const existingClient = await getDoc(doc(db, 'clients', email)).catch(function (error) {
      return (error && error.code === 'permission-denied') ? { exists: function () { return true; } } : null;
    });
    if (existingClient && existingClient.exists()) {
      getClientsMessage().textContent = t('client_already_exists');
      return;
    }
    await setDoc(doc(db, 'clients', email), {
      name: name,
      sport: document.getElementById('new-sport').value || '',
      coachEmail: readCurrentProviderEmail(),
      createdBy: authEmailLower(),
      createdAt: new Date().toISOString()
    });
    nameInput.value = '';
    emailInput.value = '';
    await loadClients();
  } catch (error) {
    getClientsMessage().textContent = problemText(error);
  }
});
/* ============================================================
   دعوة العميل إلى فريق المتخصص
   كان المتخصص (غير المدرب والإدارة) يرى «أضف عميلًا بالأسفل» ولا يجد
   شيئًا تحتها، ولا طريق له إلى أول عميل. الآن يشارك رابط دعوة:
   يفتحه العميل ويسجّل دخوله، فيُسأل هل يضيف هذا المتخصص إلى فريقه.
   الموافقة من العميل نفسه وتُكتب في مستنده هو (الفريق فقط)، فلا
   تحتاج إلى تغيير قواعد Firestore.
   ============================================================ */
Object.assign(TEXT.ar, {
  no_clients_invite: 'لا يوجد عملاء بعد. شارك رابط الدعوة أعلاه مع عميلك، وسيظهر هنا فور موافقته.',
  ti_title: 'ادعُ عملاءك',
  ti_body: 'أرسل هذا الرابط إلى عميلك. عندما يفتحه ويسجّل الدخول أو ينشئ حسابًا، نسأله هل يضيفك إلى فريقه.',
  ti_as: 'ادعُه بصفتك:',
  ti_copy: 'انسخ رابط الدعوة',
  ti_share: 'مشاركة',
  ti_copied: 'نُسخ الرابط. أرسله إلى عميلك.',
  ti_share_text: 'انضم إلى فريقي على ADAM لأتابع برنامجك:',
  tj_title: 'دعوة للانضمام إلى فريقك',
  tj_body: 'دعوة من {name} ({spec}) للانضمام إلى فريقك على ADAM.',
  tj_access: 'بعد الإضافة يستطيع هذا المتخصص رؤية برنامجك وتقدّمك وبياناتك الصحية ليتابعك، ويمكنك مراسلته من داخل التطبيق.',
  tj_replace: 'يحلّ هذا المتخصص محل {old} في خانة «{spec}» في فريقك.',
  tj_yes: 'أضف إلى فريقي',
  tj_no: 'ليس الآن',
  tj_done: 'أصبح {name} في فريقك.',
  tj_already: '{name} في فريقك بالفعل.',
  tj_failed: 'تعذّرت الإضافة الآن. حاول مرة أخرى لاحقًا.',
  notif_t_team_join: 'عميل جديد: {name}',
  notif_b_team_join: 'قُبلت دعوتك، وأصبحت في فريق هذا العميل بصفتك {spec}.'
});
Object.assign(TEXT.en, {
  no_clients_invite: 'No clients yet. Share the invite link above with your client, and they will appear here once they accept.',
  ti_title: 'Invite your clients',
  ti_body: 'Send this link to your client. When they open it and sign in or create an account, we ask whether they want to add you to their team.',
  ti_as: 'Invite them as:',
  ti_copy: 'Copy invite link',
  ti_share: 'Share',
  ti_copied: 'Link copied. Send it to your client.',
  ti_share_text: 'Join my team on ADAM so I can follow your program:',
  tj_title: 'Invitation to join your team',
  tj_body: '{name} ({spec}) invites you to add them to your team on ADAM.',
  tj_access: 'Once added, they will see your program, progress and health details to follow you, and you can message them in the app.',
  tj_replace: 'They will replace {old} as your {spec}.',
  tj_yes: 'Add to my team',
  tj_no: 'Not now',
  tj_done: '{name} was added to your team.',
  tj_already: '{name} is already on your team.',
  tj_failed: 'Could not add them right now. Please try again later.',
  notif_t_team_join: 'New client: {name}',
  notif_b_team_join: 'Accepted your invite and added you to their team as {spec}.'
});
/* الرابط يُقرأ مرة واحدة عند فتح الصفحة ويُحذف من شريط العنوان */
(function teamInviteCapture() {
  try {
    const params = new URLSearchParams(location.search);
    const raw = String(params.get('join') || '').trim().toLowerCase();
    if (!raw) return;
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw) && raw.length <= 160) {
      const as = String(params.get('as') || '').trim();
      localStorage.setItem(TEAM_INVITE_KEY, JSON.stringify({ email: raw, as: SPECIALTIES[as] ? as : '', at: Date.now() }));
    }
    params.delete('join');
    params.delete('as');
    const rest = params.toString();
    history.replaceState(history.state, '', location.pathname + (rest ? '?' + rest : '') + location.hash);
  } catch (error) { /* الدعوة اختيارية */ }
})();
}

const TEAM_INVITE_KEY = 'adamTeamInvite';

const TEAM_INVITE_DAYS = 30;

let teamInviteSpec = '';

export function teamInviteRead() {
  try {
    const v = JSON.parse(localStorage.getItem(TEAM_INVITE_KEY) || 'null');
    if (!v || !v.email) return null;
    if (Date.now() - Number(v.at || 0) > TEAM_INVITE_DAYS * 86400000) { teamInviteClear(); return null; }
    return v;
  } catch (error) { return null; }
}

export function teamInviteClear() {
  try { localStorage.removeItem(TEAM_INVITE_KEY); } catch (error) { /* تجاهل */ }
}

function teamInviteLink(spec) {
  const base = /^https?:$/.test(location.protocol) && !/^(localhost|127\.)/.test(location.hostname)
    ? location.origin + '/'
    : 'https://adamxfit.com/';
  return base + '?join=' + encodeURIComponent(String(readCurrentProviderEmail() || '').toLowerCase()) + (spec ? '&as=' + encodeURIComponent(spec) : '');
}

export function teamInviteStyle() {
  if (document.getElementById('team-invite-style')) return;
  const st = document.createElement('style');
  st.id = 'team-invite-style';
  st.textContent =
    '.ti-card{border:1px solid rgba(var(--adam-green-rgb), .35);background:rgba(var(--adam-green-rgb), .06);border-radius:16px;padding:14px 16px;margin:10px 0 14px;text-align:start}' +
    '.ti-card h4{margin:0 0 6px;font-size:16px}.ti-card p{margin:0 0 10px;font-size:13.5px;line-height:1.7;opacity:.9}' +
    '.ti-specs{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 10px;font-size:13px}' +
    '.ti-chip{border:1px solid rgba(255,255,255,.18);background:transparent;color:inherit;border-radius:999px;padding:5px 12px;font:inherit;font-size:13px;cursor:pointer}' +
    '.ti-chip.on{border-color:var(--adam-green);background:rgba(var(--adam-green-rgb), .18)}' +
    '.ti-row{display:flex;gap:8px;flex-wrap:wrap}.ti-row button{flex:1 1 140px}' +
    '.ti-msg{min-height:1.2em;margin-top:8px;font-size:13px;color:var(--adam-green)}' +
    '#team-join-sheet{position:fixed;inset:0;z-index:100002;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.55)}' +
    '#team-join-sheet .tj-box{width:min(520px,100%);background:#11181c;color:#eef2f3;border-radius:20px 20px 0 0;padding:20px 18px calc(18px + env(safe-area-inset-bottom));box-shadow:0 -8px 30px rgba(0,0,0,.4);text-align:start}' +
    '#team-join-sheet .tj-head{display:flex;gap:12px;align-items:center;margin-bottom:10px}' +
    '#team-join-sheet .tj-photo{width:56px;height:56px;border-radius:50%;object-fit:cover;background:#1e2a30;flex:0 0 56px}' +
    '#team-join-sheet h3{margin:0;font-size:17px}#team-join-sheet p{margin:8px 0;font-size:14px;line-height:1.75}' +
    '#team-join-sheet .tj-note{opacity:.8;font-size:13px}' +
    '#team-join-sheet .tj-btns{display:flex;gap:10px;margin-top:14px}#team-join-sheet .tj-btns button{flex:1;min-height:46px;border-radius:12px;font:inherit;font-weight:700;font-size:15px;cursor:pointer}' +
    '#team-join-sheet .tj-btns .primary{background:var(--adam-green);color:#06210f;border:0}#team-join-sheet .tj-btns .secondary{background:transparent;color:#eef2f3;border:1px solid rgba(255,255,255,.22)}' +
    '#team-join-sheet .tj-btns button:disabled{opacity:.6}';
  document.head.appendChild(st);
}

/* بطاقة الدعوة في شاشة «عملائي» — لكل متخصص ما عدا الإدارة الكاملة */
export function teamInvitePaint() {
  const listEl = document.getElementById('clients-list');
  if (!listEl || !listEl.parentNode) return;
  let card = document.getElementById('team-invite-card');
  const specs = readCurrentProviderSpecialties().filter(function (k) {
    return SPECIALTIES[k] && !(window.adamIosHidesSpec && window.adamIosHidesSpec(k));
  });
  if (isFullAdminAccount() || getPreviewMode() || !readCurrentProviderEmail() || !specs.length) {
    if (card) card.classList.add('hidden');
    return;
  }
  teamInviteStyle();
  if (specs.indexOf(teamInviteSpec) === -1) teamInviteSpec = specs[0];
  if (!card) {
    card = document.createElement('div');
    card.id = 'team-invite-card';
    card.className = 'ti-card';
    const search = document.getElementById('clients-search');
    listEl.parentNode.insertBefore(card, search && search.parentNode === listEl.parentNode ? search : listEl);
  }
  card.classList.remove('hidden');
  card.innerHTML = '';
  const h = document.createElement('h4');
  h.textContent = t('ti_title');
  card.appendChild(h);
  const p = document.createElement('p');
  p.textContent = t('ti_body');
  card.appendChild(p);
  if (specs.length > 1) {
    const row = document.createElement('div');
    row.className = 'ti-specs';
    const lab = document.createElement('span');
    lab.textContent = t('ti_as');
    row.appendChild(lab);
    specs.forEach(function (k) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ti-chip' + (k === teamInviteSpec ? ' on' : '');
      b.textContent = specialtyName(k, readLang());
      b.addEventListener('click', function () { teamInviteSpec = k; teamInvitePaint(); });
      row.appendChild(b);
    });
    card.appendChild(row);
  }
  const btns = document.createElement('div');
  btns.className = 'ti-row';
  const msg = document.createElement('div');
  msg.className = 'ti-msg';
  msg.setAttribute('role', 'status');
  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'primary';
  copyBtn.textContent = t('ti_copy');
  copyBtn.addEventListener('click', async function () {
    const link = teamInviteLink(teamInviteSpec);
    let ok = false;
    try { await navigator.clipboard.writeText(link); ok = true; } catch (error) { ok = false; }
    if (!ok) {
      try {
        const area = document.createElement('textarea');
        area.value = link;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed'; area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        ok = document.execCommand('copy');
        area.remove();
      } catch (error) { ok = false; }
    }
    msg.textContent = ok ? t('ti_copied') : link;
  });
  btns.appendChild(copyBtn);
  if (navigator.share) {
    const shareBtn = document.createElement('button');
    shareBtn.type = 'button';
    shareBtn.className = 'secondary';
    shareBtn.textContent = t('ti_share');
    shareBtn.addEventListener('click', function () {
      navigator.share({ title: 'ADAM', text: t('ti_share_text'), url: teamInviteLink(teamInviteSpec) }).catch(function () {});
    });
    btns.appendChild(shareBtn);
  }
  card.appendChild(btns);
  card.appendChild(msg);
}

export function teamInviteOverlayBusy() {
  const busy = ['#tour', '#ap-qc', '.ap-qc', '.am-host', '#adam-role-sheet', '#story-view', '#wd-sheet'];
  return busy.some(function (sel) {
    const el = document.querySelector(sel);
    if (!el || el.classList.contains('hidden')) return false;
    const cs = getComputedStyle(el);
    return cs.display !== 'none' && cs.visibility !== 'hidden';
  });
}
