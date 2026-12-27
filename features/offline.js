/*
 * العمل بدون إنترنت.
 * 1) البرنامج نفسه (الصفحة والملفات) بيتحفظ على الجهاز لكل الناس عن طريق push-sw.js.
 * 2) بيانات الحساب: باختيار المستخدم بس. البيانات صحية، فمفيش نسخة على الجهاز إلا لو
 *    صاحب الحساب شغّلها، وبتتمسح أول ما يخرج من الحساب (أو يدخل حساب تاني).
 *    app.js بينادي offlineCacheSettings() وهو بيعمل initializeFirestore.
 * 3) من غير نت الكتابة مابتعلّقش الشاشة (track)، وبتترفع لوحدها لما النت يرجع.
 */
import { persistentLocalCache, persistentMultipleTabManager, clearIndexedDbPersistence, terminate, doc, getDoc, waitForPendingWrites } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';

import { stateScreen, stateText, stateRow, stateEl } from './state-screens.js?v=2';

const KEY = 'adam.offline';        /* قيمته uid صاحب النسخة */
const PURGE = 'adam.offline.purge'; /* مسح لسه ما اكتملش */
const ASKED = 'adam.offline.asked'; /* كارت العرض اتقفل */
const WARMED = 'adam.offline.warmed';/* آخر مرة اتحفظت بيانات الحساب مسبقًا */
const SLOW_WRITE_MS = 6000;
/* مستندات العميل اللي محتاجها من غير نت (اسم المجموعة، والمفتاح إيميله) */
const OWN_DOCS = ['clients', 'plans', 'workouts', 'nutrition', 'rehab', 'physio', 'progress', 'checkins', 'foodlog', 'activity', 'health', 'engage', 'wearables', 'progressPhotos'];

function read(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
function write(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) { /* تجاهل */ } }

export function offlineCacheSettings() {
  if (!read(KEY) || read(PURGE)) return {};
  return { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) };
}

export function offlineEnabled() { return !!read(KEY); }

let authRef = null;
let dbRef = null;
let pending = 0;

function offline() { return navigator.onLine === false; }

/* كل كتابة بتعدّي من هنا. من غير نت الوعد بتاع Firestore مابيخلصش غير لما السيرفر
   يرد، فالشاشة كانت بتفضل معلّقة. البيانات نفسها بتتكتب في النسخة المحلية فورًا
   وبتترفع لوحدها. */
export function track(promise, value) {
  pending += 1;
  const done = function () { pending = Math.max(0, pending - 1); };
  promise.then(done, done);
  if (offline()) {
    promise.catch(function (e) { console.error('offline write', e); });
    return Promise.resolve(value);
  }
  if (!offlineEnabled()) return promise;
  /* شبكة ضعيفة جدًا: الكتابة محفوظة على الجهاز فعلًا، فمانستناش السيرفر */
  return new Promise(function (resolve, reject) {
    let settled = false;
    const timer = setTimeout(function () { settled = true; resolve(value); }, SLOW_WRITE_MS);
    promise.then(function (r) { clearTimeout(timer); if (!settled) resolve(r === undefined ? value : r); },
      function (e) { clearTimeout(timer); if (!settled) reject(e); else console.error('slow write', e); });
  });
}

/* محلي أولًا لما الحساب مفعّل الحفظ، أو من غير نت */
export function preferLocalWrite() { return offline() || offlineEnabled(); }

export function confirmSignOut() {
  if (!offline() && !pending) return true;
  if (!offlineEnabled() && !pending) return true;
  return window.confirm(L(
    'لديك تسجيلات لم تُرفع بعد، وستضيع إن خرجت الآن. اتصل بالإنترنت أولًا. هل تريد الخروج على أي حال؟',
    'Some of what you logged has not uploaded yet and will be lost if you sign out now. Connect to the internet first. Sign out anyway?'));
}

function isEn() { return document.documentElement.lang === 'en'; }
function L(ar, en) { return isEn() ? en : ar; }
function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

/* ---------- حفظ البرنامج على الجهاز ---------- */

let manifestPromise = null;
function manifest() {
  if (!manifestPromise) manifestPromise = fetch('offline-files.json').then(function (r) { return r.json(); }).catch(function (e) { manifestPromise = null; throw e; });
  return manifestPromise;
}

function worker() { return navigator.serviceWorker.ready.then(function (reg) { return reg.active; }); }

function warmApp() {
  if (offline() || (navigator.connection && navigator.connection.saveData)) return;
  Promise.all([worker(), manifest()]).then(function (r) {
    const seen = performance.getEntriesByType('resource').map(function (e) { return e.name; });
    r[0].postMessage({ type: 'warm', urls: ['./', 'index.html', 'offline-files.json'].concat(seen, r[1].code) });
  }).catch(function () { /* المرة الجاية */ });
}

function startAppCache() {
  if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
  const go = function () {
    navigator.serviceWorker.register('./push-sw.js').then(function () { setTimeout(warmApp, 4000); }).catch(function () { /* تجاهل */ });
  };
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
}

export function downloadMedia(group, onProgress) {
  return Promise.all([worker(), manifest()]).then(function (r) {
    return new Promise(function (resolve) {
      const channel = new MessageChannel();
      channel.port1.onmessage = function (e) { onProgress(e.data); if (e.data.finished) resolve(e.data); };
      r[0].postMessage({ type: 'download', urls: r[1].media[group].files }, [channel.port2]);
    });
  });
}

/* ---------- شريط "من غير نت" ---------- */

let bar = null;
let barTimer = 0;
function showBar(text, hideAfter) {
  clearTimeout(barTimer);
  if (!bar) {
    bar = el('div', 'net-bar');
    bar.id = 'net-bar';
    bar.setAttribute('role', 'status');
    document.body.insertBefore(bar, document.body.firstChild);
  }
  bar.textContent = text;
  bar.hidden = !text;
  if (hideAfter) barTimer = setTimeout(function () { bar.hidden = true; }, hideAfter);
}

function offlineText() {
  return offlineEnabled()
    ? L('أنت الآن بدون إنترنت. ما تسجله محفوظ على جهازك ويُرفع عند عودة الاتصال.', 'You are offline. What you log is kept on this device and uploads when you reconnect.')
    : L('أنت الآن بدون إنترنت. ما تسجله قد يضيع إن أغلقت البرنامج قبل عودة الاتصال.', 'You are offline. What you log may be lost if you close the app before reconnecting.');
}

/* شاشة «لا يوجد إنترنت» (246): تُفتح من شريط التنبيه */
function openOfflineScreen() {
  const rows = [];
  const head = stateEl('b', 'st-lead', stateText('التسجيل بدون إنترنت', 'التسجيل بدون إنترنت', 'Saving without internet'));
  const chips = stateEl('div', 'st-chips');
  [[true, stateText('مفعّل', 'مفعّل', 'On')], [false, stateText('متوقف', 'متوقف', 'Off')]].forEach(function (c) {
    const b = stateEl('button', offlineEnabled() === c[0] ? 'on' : '', c[1]);
    b.type = 'button';
    b.addEventListener('click', function () {
      if (offlineEnabled() === c[0]) return;
      if (offline()) { s.msg.textContent = L('اتصل بالإنترنت أولًا.', 'Connect to the internet first.'); return; }
      setOffline(c[0]);
    });
    chips.appendChild(b);
  });
  rows.push(head, chips, stateEl('p', 'st-text', stateText('بياناتك صحية، فلا نحفظ نسخة على الجهاز إلا إذا اخترت.', 'بياناتك صحية، فلا نحفظ نسخة على الجهاز إلا إذا اخترت.', 'Your data is health data, so no copy is kept on this device unless you choose it.')));
  if (pending > 0) rows.push(stateRow(stateText('ما سجلته', 'ما سجلتِه', 'What you logged'), stateText('في انتظار الرفع', 'في انتظار الرفع', 'Waiting to upload')));
  const s = stateScreen({
    id: 'offline-screen', pic: 'offline', body: rows,
    title: stateText('لا يوجد إنترنت', 'لا يوجد إنترنت', 'No internet'),
    sub: stateText('يمكنك أن تسجل تمرينك، ونرفعه حين يعود الاتصال.', 'يمكنك أن تسجلي تمرينك، ونرفعه حين يعود الاتصال.', 'You can log your training; it uploads when the connection returns.'),
    buttons: [{ id: 'offline-train', label: stateText('افتح تمرين اليوم', 'افتح تمرين اليوم', 'Open today’s training'), onClick: function () { s.close(); const tab = document.getElementById('ctab-training'); if (tab) tab.click(); window.scrollTo(0, 0); } }]
  });
}
function onOffline() {
  showBar(offlineText());
  if (bar) { bar.style.cursor = 'pointer'; bar.onclick = openOfflineScreen; }
}
function onOnline() {
  if (bar) { bar.style.cursor = ''; bar.onclick = null; }
  const scr = document.getElementById('offline-screen');
  if (scr) scr.remove();
  if (!dbRef || !offlineEnabled()) { showBar(L('عاد الاتصال.', 'Back online.'), 3000); return; }
  showBar(L('عاد الاتصال، يجري رفع ما سجلته…', 'Back online, uploading what you logged…'));
  waitForPendingWrites(dbRef).then(function () { showBar(L('تم رفع كل ما سجلته.', 'Everything you logged is uploaded.'), 4000); }).catch(function () { bar.hidden = true; });
}

/* ---------- كارت الإعداد ---------- */

export function offlineBox() {
  const box = el('div', 'add-box offline-box');
  box.appendChild(el('h3', '', L('العمل بدون إنترنت', 'Using ADAM without internet')));
  box.appendChild(el('p', 'hint-text', L(
    'البرنامج نفسه يُحفظ على هذا الجهاز تلقائيًا فيفتح بدون إنترنت. ولكي يظل ما تسجله وبياناتك متاحة، فعّل الحفظ: تُحفظ على الجهاز نسخة من بياناتك (ومنها بيانات صحية)، وتُمسح عند تسجيل الخروج، وما لم يُرفع قبل الخروج يضيع. لا تفعّله على جهاز يستخدمه غيرك.',
    'The app itself is kept on this device automatically, so it opens without internet. To keep your data and what you log available, turn on saving: a copy of your data (including health data) is kept on this device, erased when you sign out, and anything not yet uploaded is lost. Do not turn it on for a shared device.')));
  const toggle = el('button', 'secondary', offlineEnabled() ? L('إيقاف الحفظ ومسح النسخة', 'Turn off and erase the copy') : L('تفعيل الحفظ على جهازي', 'Turn on saving on my device'));
  toggle.type = 'button';
  toggle.addEventListener('click', function () {
    if (offline()) { window.alert(L('اتصل بالإنترنت أولًا.', 'Connect to the internet first.')); return; }
    setOffline(!offlineEnabled());
  });
  box.appendChild(toggle);
  const status = el('p', 'hint-text');
  status.setAttribute('role', 'status');
  const row = el('div', 'offline-dl');
  const sized = [];
  [['exercises', L('تنزيل صور التمارين', 'Download exercise pictures')], ['food', L('تنزيل صور الأكل', 'Download food pictures')]].forEach(function (g) {
    const b = el('button', 'secondary', g[1]);
    b.type = 'button';
    sized.push([b, g]);
    b.addEventListener('click', function () {
      if (offline()) { status.textContent = L('اتصل بالإنترنت أولًا.', 'Connect to the internet first.'); return; }
      if (!('serviceWorker' in navigator)) { status.textContent = L('هذا المتصفح لا يدعم الحفظ.', 'This browser cannot keep files.'); return; }
      b.disabled = true;
      status.textContent = L('يجري التنزيل…', 'Downloading…');
      downloadMedia(g[0], function (p) {
        status.textContent = p.finished
          ? (p.failed ? L('تعذّر تنزيل ' + p.failed + ' صورة. حاول مرة أخرى.', p.failed + ' pictures failed. Try again.') : L('اكتمل التنزيل.', 'Download complete.'))
          : L('تم ' + p.done + ' من ' + p.total, p.done + ' of ' + p.total);
        if (p.finished) b.disabled = false;
      }).catch(function () { b.disabled = false; status.textContent = L('تعذّر التنزيل.', 'Download failed.'); });
    });
    row.appendChild(b);
  });
  box.append(row, status);
  /* القايمة بتتحمّل لما الكارت يظهر بس، عشان ماتزاحمش فتح البرنامج */
  const fill = function () {
    manifest().then(function (m) {
      sized.forEach(function (x) {
        const mb = Math.round(m.media[x[1][0]].bytes / 1e6);
        x[0].textContent = x[1][1] + L(' (' + mb + ' ميجا)', ' (' + mb + ' MB)');
      });
    }).catch(function () { /* من غير الأحجام */ });
  };
  if (!('IntersectionObserver' in window)) fill();
  else {
    const seen = new IntersectionObserver(function (entries) {
      if (entries.some(function (e) { return e.isIntersecting; })) { seen.disconnect(); fill(); }
    });
    seen.observe(box);
  }
  return box;
}

function paintAccountBox() {
  const screen = document.getElementById('client-account-screen');
  const links = document.getElementById('account-links');
  if (!screen || !links) return;
  const old = screen.querySelector('.offline-box');
  const box = offlineBox();
  if (old) old.replaceWith(box); else screen.insertBefore(box, links);
}

function paintPrompt() {
  const old = document.getElementById('offline-prompt');
  if (old) old.remove();
  const screen = document.getElementById('client-screen');
  if (!screen || !authRef || !authRef.currentUser || offlineEnabled() || read(ASKED)) return;
  const card = el('div', 'offline-prompt');
  card.id = 'offline-prompt';
  card.appendChild(el('p', '', L('تحب أن يظل تسجيلك يعمل بدون إنترنت؟', 'Keep logging when there is no internet?')));
  const yes = el('button', 'offline-yes', L('اعرف وفعّل', 'See and turn on'));
  const no = el('button', 'link', L('ليس الآن', 'Not now'));
  yes.type = no.type = 'button';
  yes.addEventListener('click', function () {
    write(ASKED, '1');
    card.remove();
    const more = offlineBox();
    more.id = 'offline-home-box';
    const homeBox = document.getElementById('client-home');
    if (homeBox) homeBox.appendChild(more);
    else screen.insertBefore(more, screen.firstElementChild ? screen.firstElementChild.nextSibling : null);
    more.scrollIntoView({ block: 'center' });
  });
  no.addEventListener('click', function () { write(ASKED, '1'); card.remove(); });
  card.append(yes, no);
  /* في آخر الرئيسية (التصميم المعتمد 52 يبدأ بتمرين اليوم) */
  const home = document.getElementById('client-home');
  if (home) home.appendChild(card);
  else screen.insertBefore(card, screen.firstChild);
}

function warmData(user) {
  if (!offlineEnabled() || offline() || !dbRef) return;
  const email = String(user.email || '').toLowerCase();
  if (!email || Date.now() - Number(read(WARMED) || 0) < 12 * 3600 * 1000) return;
  write(WARMED, String(Date.now()));
  OWN_DOCS.forEach(function (c) { getDoc(doc(dbRef, c, email)).catch(function () { /* مش متاح للدور ده */ }); });
}

export function initOffline(auth, db) {
  authRef = auth;
  dbRef = db;
  startAppCache();
  window.addEventListener('offline', onOffline);
  window.addEventListener('online', onOnline);
  if (offline()) onOffline();
  paintAccountBox();
  new MutationObserver(function () { paintAccountBox(); paintPrompt(); if (offline()) onOffline(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  onAuthStateChanged(auth, function (user) {
    paintPrompt();
    if (user) setTimeout(function () { warmData(user); }, 6000);
    else write(WARMED, '');
  });
  /* مسح متبقي من مرة سابقة: لازم قبل أي قراءة أو كتابة */
  if (read(PURGE)) clearIndexedDbPersistence(db).then(function () { write(PURGE, ''); }).catch(function () { /* المرة الجاية */ });
  let purging = false;
  onAuthStateChanged(auth, async function (user) {
    const owner = read(KEY);
    if (purging || !owner || (user && user.uid === owner)) return;
    purging = true;
    write(KEY, '');
    write(PURGE, '1');
    try {
      await terminate(db);
      await clearIndexedDbPersistence(db);
      write(PURGE, '');
    } catch (e) { /* تبويب تاني لسه فاتح: المسح يكمل بعد إعادة التحميل */ }
    location.reload();
  });
}

export function setOffline(on) {
  const user = authRef && authRef.currentUser;
  if (on) {
    if (!user) return;
    write(KEY, user.uid);
  } else {
    write(KEY, '');
    write(PURGE, '1');
  }
  location.reload();
}
