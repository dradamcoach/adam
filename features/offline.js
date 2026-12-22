/*
 * التسجيل بدون إنترنت — باختيار المستخدم بس.
 * البيانات صحية، فمفيش نسخة على الجهاز إلا لو صاحب الحساب شغّلها على جهازه،
 * وبتتمسح أول ما يخرج من الحساب (أو يدخل حساب تاني).
 * app.js بينادي offlineCacheSettings() وهو بيعمل initializeFirestore.
 */
import { persistentLocalCache, persistentMultipleTabManager, clearIndexedDbPersistence, terminate } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';

const KEY = 'adam.offline';        /* قيمته uid صاحب النسخة */
const PURGE = 'adam.offline.purge'; /* مسح لسه ما اكتملش */

function read(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
function write(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) { /* تجاهل */ } }

export function offlineCacheSettings() {
  if (!read(KEY) || read(PURGE)) return {};
  return { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) };
}

export function offlineEnabled() { return !!read(KEY); }

let authRef = null;

export function initOffline(auth, db) {
  authRef = auth;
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
