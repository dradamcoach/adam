/*
 * الدخول وحذف الحساب وتنزيل نسخة البيانات.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من bindAuthAccount() (الدوال get*() بترجّع القيمة الحالية من app.js).
 */
import { deleteMyRatings } from './review-privacy.js?v=1';
import { signInWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail, GoogleAuthProvider, signInWithPopup, signInWithRedirect, signInWithCredential, OAuthProvider } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { companyChatList, deleteCompanyChats } from './company-chat.js?v=1';
import { doc, collection, getDocs, query, where } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getDoc } from './db-read.js?v=1';
import { dayCount } from './shapes.js?v=3';
import { stateScreen, stateText, stateEl, statePic, paintTexts } from './state-screens.js?v=2';

let privateData, deleteDoc, auth, db, t, fill, sportName, welcomeScreen, trialBanner, clientProfileScreen, navCanGoBack, hideBootSplash, showRouteLoading, hideRouteLoading, closeSessionOverlays, showScreen, changeOwnAccountPause, routeUser, injuryMapSex, verifyContinueUrl, tr, readLang, getPreviewMode, getAccountPauseEmail, getAccountPausePending, getAccountPauseAvailable, getLoginMessage;

export function bindAuthAccount(deps) {
  ({ privateData, deleteDoc, auth, db, t, fill, sportName, welcomeScreen, trialBanner, clientProfileScreen, navCanGoBack, hideBootSplash, showRouteLoading, hideRouteLoading, closeSessionOverlays, showScreen, changeOwnAccountPause, routeUser, injuryMapSex, verifyContinueUrl, tr, readLang, getPreviewMode, getAccountPauseEmail, getAccountPausePending, getAccountPauseAvailable, getLoginMessage } = deps);
}

/* ---------- شكل البيانات + تحويل البرامج القديمة ---------- */

/*
 * كل حصص اليوم كقايمة، كل واحدة شكلها زي يوم عادي { title, sections, time, sport }.
 * الحصة الأولى نسخة خفيفة من اليوم (نفس مصفوفات التمارين) من غير extraSessions،
 * عشان dayCount وأخواتها لما تتنادى على حصة واحدة تعدّ الحصة دي بس
 */
export function daySessions(day) {
  if (!day) return [];
  const first = { title: day.title || '', rest: !!day.rest, sections: day.sections || {}, time: day.time || '', sport: day.sport || '', tpl: day.tpl || null };
  return [first].concat(Array.isArray(day.extraSessions) ? day.extraSessions : []);
}

export function hasManySessions(day) {
  return !!(day && Array.isArray(day.extraSessions) && day.extraSessions.length);
}

/* مفتاح تمرين في الحصة: الحصة الأولى زي زمان "main:0"، والباقي "s2|main:0" */
export function sessionKeyPrefix(index) {
  return index > 0 ? ('s' + (index + 1) + '|') : '';
}

/* اسم الحصة اللي بيظهر: العنوان، ولو فاضي نوعها، ولو فاضي "الحصة ٢" */
export function sessionLabel(session, index) {
  return (session && (tr(session.title) || (session.sport ? sportName(session.sport) : ''))) || fill('session_n', { n: index + 1 });
}

export function dayHasPlan(day) {
  return day.rest || dayCount(day) > 0;
}

export function rehabHasContent(data) {
  return !!(data && (data.injury || data.about || (data.phases && data.phases.length)));
}

/*
 * التجربة المجانية (30 يوم) — بتتفعّل بس للعميل اللي بيعمل حساب
 * لوحده من صفحة التعريف (مفيش كوتش ضايفه قبل كده)، أما العميل اللي
 * الكوتش ضايفه بنفسه فده اتفاق مباشر بينهم ومش خاضع للتجربة.
 */
const TRIAL_DAYS = 30;

/* مفتاح التشغيل: true = التجربة مطفية والموقع مفتوح للكل (الوضع الحالي)،
   false = التجربة شغالة بالحد اللي تحت. التفعيل = تغيير السطر ده لوحده. */
const FREE_MODE = true;

/* التجربة جاهزة ومظبوطة، بس مشغّلة لحد ما يبقى فيه طريقة دفع حقيقية.
   TRIAL_FROM_UTC = أول يوم للتجربة (تاريخ UTC صريح).
   الحد الفعلي = أول لحظة من اليوم ده بتوقيت القاهرة، وبيتحسب في الكود بس؛
   الحقل trialStartedAt بيفضل UTC زي ما هو (قواعد Firestore بترفض غير كده).
   أي حساب تاريخه قبل الحد ده = قديم → وصول دائم بدون تجربة.
   عمليًا: القاهرة UTC+2 شتاءً، فالحد = 2026-12-21T22:00:00Z،
   يعني أي حساب اتسجل قبل ٢ صباحًا بتوقيت القاهرة يوم ٢٢ ديسمبر بيدخل في الفجوة دي. */
const TRIAL_FROM_UTC = '2026-12-22';

/* حد التجربة كـ UTC milliseconds، محسوب بتوقيت القاهرة من المتصفح نفسه
   (مش إزاحة مكتوبة بإيد، عشان لو التوقيت الصيفي اتغيّر مايكسرش). */
function trialCutoffMs() {
  const [y, m, d] = String(TRIAL_FROM_UTC).split('-').map(Number);
  if (!y || !m || !d) return NaN;
  try {
    const probe = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Africa/Cairo', hour12: false,
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(probe).reduce(function (a, p) { a[p.type] = p.value; return a; }, {});
    const asUtc = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day),
      Number(parts.hour) % 24, Number(parts.minute), Number(parts.second));
    const offsetMs = asUtc - probe.getTime();
    return Date.UTC(y, m - 1, d, 0, 0, 0) - offsetMs;
  } catch (error) {
    /* لو المتصفح مش داعم Intl، ارجع لحد UTC زي الأول بدل ما نكسر الشاشة */
    return Date.UTC(y, m - 1, d, 0, 0, 0);
  }
}

export function trialDaysLeft(clientData) {
  /* المفتاح ده بيلغي التجربة كلها. لما يتشال، الحد والتجربة بيشتغلوا زي ما هما */
  if (FREE_MODE) return null;
  if (!clientData || !clientData.trialStartedAt) return null;
  const start = new Date(clientData.trialStartedAt);
  if (isNaN(start.getTime())) return null;
  /* أي حساب بدأ قبل حد تشغيل التجربة (بتوقيت القاهرة) = حساب قديم، مالوش تجربة ولا قفل */
  const cutoff = trialCutoffMs();
  if (isFinite(cutoff) && start.getTime() < cutoff) return null;
  /* الحساب اللي ضافه مدرب بنفسه مش خاضع للتجربة */
  if (clientData.addedByCoach || clientData.createdBy) return null;
  const passed = Math.floor((Date.now() - start.getTime()) / 86400000);
  /* متسيبش التاريخ المستقبلي يدي أيام زيادة */
  return Math.min(TRIAL_DAYS, TRIAL_DAYS - passed);
}

export function isTrialExpired(clientData) {
  const left = trialDaysLeft(clientData);
  return left !== null && left <= 0;
}

export function renderTrialBanner(clientData) {
  const left = trialDaysLeft(clientData);
  if (left === null || left <= 0) {
    trialBanner.classList.add('hidden');
    trialBanner.textContent = '';
    return;
  }
  trialBanner.textContent = fill('trial_banner_text', { n: left });
  trialBanner.classList.remove('hidden');
}

/* رسم بانر التجربة بعد أي مسار بيفتح شاشة العميل من غير routeUser */
export async function paintTrialBannerFor(email) {
  try {
    const snap = await getDoc(doc(db, 'clients', email));
    if (snap.exists()) renderTrialBanner(snap.data());
  } catch (error) { /* البانر مش حرج — الشاشة تكمل */ }
}

export function runAuthAccount1() {
showScreen(welcomeScreen);
}

export function runAuthAccount2() {
document.getElementById('login-btn').addEventListener('click', async function () {
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  getLoginMessage().textContent = t('logging_in');
  try {
    await signInWithEmailAndPassword(auth, email, password);
    getLoginMessage().textContent = '';
  } catch (error) {
    const code = (error && error.code) || '';
    if (code === 'auth/too-many-requests') getLoginMessage().textContent = t('reset_wait');
    else if (code === 'auth/network-request-failed') getLoginMessage().textContent = t('problem_network');
    else if (code === 'auth/invalid-email') getLoginMessage().textContent = t('bad_email');
    else getLoginMessage().textContent = t('bad_login');
  }
});
async function sendReset(email) {
  if (!email) return { ok: false, msg: t('reset_bad_email') };
  if (Date.now() < resetCooldownUntil) return { ok: false, msg: t('reset_wait') };
  try { auth.languageCode = readLang(); } catch (e) { /* تجاهل */ }
  try {
    try {
      await sendPasswordResetEmail(auth, email, { url: verifyContinueUrl() });
    } catch (error) {
      const code = (error && error.code) || '';
      if (code.indexOf('continue-uri') === -1 && code.indexOf('unauthorized') === -1) throw error;
      await sendPasswordResetEmail(auth, email);
    }
    resetCooldownUntil = Date.now() + 60 * 1000;
    return { ok: true };
  } catch (error) {
    const code = (error && error.code) || '';
    if (code === 'auth/invalid-email') return { ok: false, msg: t('reset_bad_email') };
    if (code === 'auth/too-many-requests') return { ok: false, msg: t('reset_wait') };
    if (code === 'auth/user-not-found') { resetCooldownUntil = Date.now() + 60 * 1000; return { ok: true }; }
    return { ok: false, msg: t('reset_failed') };
  }
}
/* شاشتا «نسيت كلمة المرور؟» (240) و«راجع إيميلك» (242) */
function openForgot(prefill) {
  const lbl = stateEl('label', 'st-field', stateText('البريد الإلكتروني', 'البريد الإلكتروني', 'Email'));
  const inp = stateEl('input');
  inp.type = 'email'; inp.dir = 'ltr'; inp.autocomplete = 'email'; inp.id = 'forgot-email'; inp.value = prefill || ''; inp.placeholder = 'name@example.com';
  lbl.appendChild(inp);
  const s = stateScreen({
    id: 'forgot-overlay', pic: 'forgot', body: [lbl],
    title: stateText('نسيت كلمة المرور؟', 'نسيت كلمة المرور؟', 'Forgot your password?'),
    sub: stateText('اكتب إيميلك ونرسل لك رابطًا لكلمة مرور جديدة.', 'اكتبي إيميلك ونرسل لك رابطًا لكلمة مرور جديدة.', 'Type your email and we will send you a link for a new password.'),
    buttons: [{ id: 'forgot-send', label: stateText('أرسل الرابط', 'أرسل الرابط', 'Send the link'), onClick: async function () {
      const b = this; const email = inp.value.trim();
      b.disabled = true; s.msg.textContent = t('saving');
      const r = await sendReset(email);
      b.disabled = false;
      if (r.ok) { s.close(); openSent(email); } else s.msg.textContent = r.msg;
    } }]
  });
  return s;
}
function openSent(email) {
  const s = stateScreen({
    id: 'forgot-sent', pic: 'mailsent',
    title: stateText('راجع إيميلك', 'راجعي إيميلك', 'Check your email'),
    sub: stateText('أرسلنا رابط كلمة المرور الجديدة.', 'أرسلنا رابط كلمة المرور الجديدة.', 'We sent the new password link.'),
    body: [stateEl('p', 'st-text', stateText('الرابط يعمل مرة واحدة. بعد تغيير كلمة المرور ادخل بها من جديد.', 'الرابط يعمل مرة واحدة. بعد تغيير كلمة المرور ادخلي بها من جديد.', 'The link works once. After changing the password, sign in with the new one.')),
      stateEl('p', 'st-text', stateText('لم تصل؟ انظر في الرسائل غير المرغوبة. وإذا كنت تدخل بحساب جوجل فاستخدم زر جوجل.', 'لم تصل؟ انظري في الرسائل غير المرغوبة. وإذا كنتِ تدخلين بحساب جوجل فاستخدمي زر جوجل.', 'Nothing arrived? Check spam. If you sign in with Google, use the Google button.'))],
    buttons: [{ id: 'forgot-done', label: stateText('رجوع للدخول', 'رجوع للدخول', 'Back to sign in'), onClick: function () { s.close(); } },
      { id: 'forgot-again', label: stateText('أعد الإرسال', 'أعد الإرسال', 'Send again'), onClick: async function () { s.msg.textContent = t('saving'); const r = await sendReset(email); s.msg.textContent = r.ok ? t('reset_sent') : r.msg; } }]
  });
}
document.getElementById('forgot-password-btn').addEventListener('click', function () { openForgot(document.getElementById('email').value.trim()); });
document.getElementById('login-google-btn').addEventListener('click', function () { googleSignIn(getLoginMessage()); });
document.querySelectorAll('[data-apple-msg]').forEach(function (b) {
  b.addEventListener('click', function () { appleSignIn(document.getElementById(b.dataset.appleMsg)); });
});
/* داخل تطبيق iPhone: جوجل ترفض صفحة الدخول داخل التطبيق، ووجود زر جوجل يُلزمنا أيضًا
   بزر «تسجيل الدخول باستخدام Apple» (قاعدة أبل 4.8). لذلك نخفي زر جوجل هناك فقط،
   ويبقى الدخول بالبريد وكلمة المرور. الموقع وتطبيق أندرويد كما هما. */
(function hideGoogleInIosApp() {
  const C = window.Capacitor;
  const ios = !!(C && typeof C.getPlatform === 'function' && C.getPlatform() === 'ios');
  if (!ios) return;
  const w = document.querySelector('#welcome-c .wc-social'); if (w) w.style.setProperty('display', 'none', 'important');
  ['login-google-btn', 'signup-google-btn'].forEach(function (id) {
    const b = document.getElementById(id);
    if (!b || !b.parentElement) return;
    (b.closest('.obc-auth') || b.parentElement).querySelectorAll('.google-btn, .google-hint, .or-sep').forEach(function (el) { el.hidden = true; el.style.setProperty('display', 'none', 'important'); });
  });
})();
/* زر الرجوع في هاتف أندرويد داخل التطبيق: يغلق النافذة المفتوحة أولًا، ومن شاشة
   التسجيل أو الدخول يعود إلى الرئيسية، وإلا يرجع خطوة، وفي أول شاشة يُصغّر التطبيق.
   الموقع وتطبيق iPhone لا يتأثران. */
(function androidBackButton() {
  const C = window.Capacitor;
  if (!C || typeof C.getPlatform !== 'function' || C.getPlatform() !== 'android') return;
  const App = C.Plugins && C.Plugins.App;
  if (!App || typeof App.addListener !== 'function') return;
  function shown(e) {
    if (!e) return false;
    const r = e.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden';
  }
  App.addListener('backButton', function () {
    const closers = document.querySelectorAll('#ap-qc-x, #ap-close, .adam-rem-ok, .st-back, .cch-back, .wd-actions .secondary, [aria-modal="true"] .nav-back, [aria-label="close"], [aria-label="Close"], [aria-label="إغلاق"]');
    for (let i = closers.length - 1; i >= 0; i--) {
      if (shown(closers[i])) { closers[i].click(); return; }
    }
    const authBack = ['signup-back-welcome-btn', 'login-back-welcome-btn'];
    for (let j = 0; j < authBack.length; j++) {
      const b = document.getElementById(authBack[j]);
      if (shown(b)) { b.click(); return; }
    }
    if (typeof navCanGoBack === 'function' && navCanGoBack()) { history.back(); return; }
    if (typeof App.minimizeApp === 'function') App.minimizeApp();
    else if (typeof App.exitApp === 'function') App.exitApp();
  });
})();
}

/*
 * نسيت كلمة السر: فايربيز هي اللي بتبعت رابط تغيير الباسورد.
 * الرسالة واحدة سواء الإيميل مسجّل ولا لأ، عشان محدش يقدر يكتشف مين
 * عندنا حساب. وفيه انتظار دقيقة بين كل طلب والتاني.
 */
let resetCooldownUntil = 0;

/*
 * الدخول بجوجل — من غير باسورد ومن غير رسالة تأكيد (جوجل متأكدة من
 * الإيميل أصلًا)، فمفيش رسالة تروح الـ Spam. نفس الإيميل = نفس الحساب،
 * فالعميل القديم أو المدرب يدخل بيه عادي.
 */
function inAppBrowser() {
  const ua = navigator.userAgent || '';
  return /FBAN|FBAV|FB_IAB|Instagram|Line\/|TikTok|musical_ly|Snapchat|; wv\)/i.test(ua);
}

/* داخل تطبيق ADAM على أندرويد: جوجل ترفض صفحة الدخول داخل التطبيق، فالتطبيق
   يعرض قائمة حسابات جوجل الخاصة بالهاتف ويعطينا رمز الدخول، ونسلّمه لـ Firebase. */
function nativeGoogle() {
  const n = window.AdamNativeAuth;
  return n && typeof n.available === 'function' && typeof n.google === 'function' && n.available() ? n : null;
}

/* الدخول بحساب Apple: يعمل بعد تفعيل موفّر Apple في Firebase وربط حساب المطوّر */
export async function appleSignIn(messageEl) {
  if (!messageEl) return;
  if (inAppBrowser()) { messageEl.textContent = t('google_inapp'); return; }
  const provider = new OAuthProvider('apple.com');
  provider.addScope('email'); provider.addScope('name');
  auth.languageCode = readLang();
  messageEl.textContent = t('logging_in');
  try {
    await signInWithPopup(auth, provider);
    messageEl.textContent = '';
  } catch (error) {
    const code = (error && error.code) || '';
    if (code === 'auth/popup-blocked') { try { await signInWithRedirect(auth, provider); return; } catch (e2) { /* تحت */ } }
    messageEl.textContent = code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request' ? '' : t('apple_unavailable');
  }
}

export async function googleSignIn(messageEl) {
  const nat = nativeGoogle();
  if (nat) {
    messageEl.textContent = t('logging_in');
    try {
      const idToken = await nat.google();
      await signInWithCredential(auth, GoogleAuthProvider.credential(idToken));
      messageEl.textContent = '';
    } catch (error) {
      const why = (error && error.message) || '';
      const code = (error && error.code) || '';
      if (why === 'cancelled') messageEl.textContent = '';
      else if (why === 'no_account') messageEl.textContent = t('google_no_account');
      else if (code === 'auth/operation-not-allowed') messageEl.textContent = t('google_not_enabled');
      else messageEl.textContent = t('google_failed');
    }
    return;
  }
  if (inAppBrowser()) {
    messageEl.textContent = t('google_inapp');
    return;
  }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  auth.languageCode = readLang();
  messageEl.textContent = t('logging_in');
  try {
    await signInWithPopup(auth, provider);
    messageEl.textContent = '';
    // onAuthStateChanged هيوديه للمكان الصح (بياناته الأولى أو برنامجه)
  } catch (error) {
    const code = (error && error.code) || '';
    if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
      try { await signInWithRedirect(auth, provider); return; } catch (e2) { /* تحت */ }
    }
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      messageEl.textContent = '';
    } else if (code === 'auth/operation-not-allowed') {
      messageEl.textContent = t('google_not_enabled');
    } else if (code === 'auth/unauthorized-domain') {
      messageEl.textContent = t('google_bad_domain');
    } else {
      messageEl.textContent = t('google_failed');
    }
  }
}

export let delAccountButton;
let exportDataButton;
export function runAuthAccount3() {
/* ============================================================
   حذف الحساب من العميل نفسه (شرط Apple/Google)
   ------------------------------------------------------------
   بنمسح بيانات العميل الأول، وبعدين حساب الدخول (Firebase Auth).
   لو أي مسح فشل، بنوقف وحسابه يفضل شغال (مش بنمسح الدخول).
   ============================================================ */
delAccountButton = document.getElementById('delete-account-btn');
/* ============================================================
   تنزيل نسخة من بيانات العميل (حق الاطلاع على البيانات، البند F6)
   ------------------------------------------------------------
   يقرأ نفس المستندات التي يحذفها «حذف حسابي» ويحفظها في ملف JSON
   على جهاز العميل. لا يغيّر أي شيء في قاعدة البيانات.
   ============================================================ */
exportDataButton = document.getElementById('export-data-btn');
if (exportDataButton) exportDataButton.addEventListener('click', async function () {
  const user = auth.currentUser;
  if (!user || !user.email || exportDataButton.disabled) return;
  const email = user.email.toLowerCase();
  const label = exportDataButton.textContent;
  exportDataButton.disabled = true;
  exportDataButton.textContent = t('export_data_working');
  try {
    const data = await collectOwnData(email);
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const file = new File([blob], 'adam-my-data-' + new Date().toISOString().slice(0, 10) + '.json', { type: 'application/json' });
    let shared = false;
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); shared = true; }
    } catch (error) { if (error && error.name === 'AbortError') shared = true; }
    if (!shared) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = file.name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    }
    exportDataButton.textContent = data.notRead.length ? t('export_data_partial') : t('export_data_done');
  } catch (e) {
    exportDataButton.textContent = t('export_data_failed');
  }
  setTimeout(function () { exportDataButton.textContent = label; exportDataButton.disabled = false; }, 6000);
});
}

/* المجتمع والتحديات: الحاجات اللي القواعد بتسمح للعميل يمسحها بنفسه.
 * بنحاول فيها بأقصى جهد ومابنوقفش مسح الحساب عشانها: اللي يفضل
 * بيتمسح من عندنا (طلب الحذف بيوصل للإدارة) */
async function wipeOwnSocial(email, friendCode) {
  const tryKill = async function (ref) { try { await deleteDoc(ref); } catch (e) { /* بيتمسح من عندنا */ } };
  const killQuery = async function (q) {
    try { const snap = await getDocs(q); for (const d of snap.docs) await tryKill(d.ref); } catch (e) { /* بيتمسح من عندنا */ }
  };
  if (friendCode) await tryKill(doc(db, 'friendCodes', friendCode));
  await killQuery(query(collection(db, 'friendships'), where('members', 'array-contains', email)));
  await killQuery(query(collection(db, 'cheers'), where('to', '==', email)));
  await killQuery(query(collection(db, 'cheers'), where('from', '==', email)));
  await killQuery(query(collection(db, 'stories'), where('owner', '==', email)));
  await killQuery(query(collection(db, 'entries'), where('email', '==', email)));
  await killQuery(query(collection(db, 'notifications'), where('to', '==', email)));
  try {
    const evs = await getDocs(collection(db, 'events'));
    const uid = (auth.currentUser && auth.currentUser.uid) || '';
    for (const ev of evs.docs) {
      if (String(ev.data().organizerEmail || '').toLowerCase() === email || (uid && ev.data().organizerUid === uid)) await tryKill(ev.ref);
      else {
        if (uid) await tryKill(doc(db, 'events', ev.id, 'seats', uid));
        await tryKill(doc(db, 'events', ev.id, 'joins', email));
      }
    }
  } catch (e) { /* بيتمسح من عندنا */ }
}

export async function wipeOwnAccount(email) {
  let failed = 0;
  const kill = async function (ref) { try { await deleteDoc(ref); } catch (e) { failed++; } };
  const killSub = async function (parent, sub) {
    try {
      const snap = await getDocs(collection(db, parent, email, sub));
      for (const d of snap.docs) await kill(d.ref);
    } catch (e) { /* مفيش مجموعة فرعية */ }
  };
  const killWhere = async function (col) {
    try {
      const snap = await getDocs(query(collection(db, col), where('clientEmail', '==', email)));
      for (const d of snap.docs) await kill(d.ref);
    } catch (e) { failed++; }
  };
  // قبل مسح pub: نقرا كود الصحاب عشان نمسحه هو كمان
  let friendCode = '';
  try { const ps = await getDoc(doc(db, 'pub', email)); if (ps.exists()) friendCode = String(ps.data().code || ''); } catch (e) { /* مفيش */ }
  await wipeOwnSocial(email, friendCode);
  /* محادثات الشركات: لو قاعدتها ماتنشرتش فمفيش محادثات أصلًا، ومش فشل */
  try { await deleteCompanyChats(db, email); } catch (e) { if (!(e && e.code === 'permission-denied')) failed++; }
  failed += await privateData.leaveAllClasses(email);
  await killSub('chats', 'messages');
  await killSub('inbody', 'scans');
  try { await deleteMyRatings(db, email); } catch (e) { failed++; }
  for (const col of ['injuryReports', 'consultRequests', 'bookings', 'storeOrders', 'providerReviews']) await killWhere(col);
  for (const n of ['health', 'physio', 'wearables', 'engage', 'progressPhotos', 'pub', 'pushTokens', 'reminders', 'workouts', 'rehab', 'nutrition', 'activity', 'inbody', 'checkins', 'progress', 'foodlog', 'chats']) {
    try { const sn = await getDoc(doc(db, n, email)); if (sn.exists()) await kill(doc(db, n, email)); } catch (e) { if (!(n === 'reminders' && e && e.code === 'permission-denied')) failed++; } // reminders: القواعد بتمنع قراءتها، زي rehabPhotos
  }
  /* صور التأهيل: لو القاعدة لسه ماتنشرتش القراءة بتترفض والمستند أصلًا مايقدرش يكون اتكتب — ده مش فشل */
  try { const sn = await getDoc(doc(db, 'rehabPhotos', email)); if (sn.exists()) await kill(doc(db, 'rehabPhotos', email)); }
  catch (e) { if (!(e && e.code === 'permission-denied')) failed++; }
  // مستند العميل (clients) آخر واحد وبس لو كل اللي قبله اتمسح: لو أي مسح فشل بنسيبه
  // موجود عشان الحساب ما يتحولش لحساب جديد من غير سجل، ونقدر نعيد المحاولة
  if (!failed) {
    try { const sn = await getDoc(doc(db, 'clients', email)); if (sn.exists()) await kill(doc(db, 'clients', email)); } catch (e) { failed++; }
  }
  return failed;
}

function exportPlain(v) {
  if (v === null || v === undefined) return v;
  if (typeof v.toDate === 'function') { try { return v.toDate().toISOString(); } catch (e) { return String(v); } }
  if (Array.isArray(v)) return v.map(exportPlain);
  if (typeof v === 'object') {
    if (typeof v.path === 'string' && typeof v.id === 'string' && v.firestore) return v.path;
    const o = {};
    Object.keys(v).forEach(function (k) { o[k] = exportPlain(v[k]); });
    return o;
  }
  return v;
}

async function collectOwnData(email) {
  const out = { exportedAt: new Date().toISOString(), email: email, documents: {}, lists: {}, notRead: [] };
  for (const n of ['clients', 'health', 'physio', 'wearables', 'engage', 'progressPhotos', 'rehabPhotos', 'pub', 'workouts', 'rehab', 'nutrition', 'activity', 'inbody', 'checkins', 'progress', 'foodlog', 'chats']) {
    try { const sn = await getDoc(doc(db, n, email)); if (sn.exists()) out.documents[n] = exportPlain(sn.data()); }
    catch (e) { out.notRead.push(n); }
  }
  const addList = async function (name, q) {
    try {
      const snap = await getDocs(q);
      if (snap.size) out.lists[name] = (out.lists[name] || []).concat(snap.docs.map(function (d) { return Object.assign({ id: d.id }, exportPlain(d.data())); }));
    } catch (e) { out.notRead.push(name); }
  };
  await addList('chats/messages', collection(db, 'chats', email, 'messages'));
  await addList('inbody/scans', collection(db, 'inbody', email, 'scans'));
  for (const col of ['injuryReports', 'consultRequests', 'bookings', 'storeOrders', 'providerReviews']) {
    await addList(col, query(collection(db, col), where('clientEmail', '==', email)));
  }
  await addList('stories', query(collection(db, 'stories'), where('owner', '==', email)));
  await addList('entries', query(collection(db, 'entries'), where('email', '==', email)));
  await addList('classMembers', query(collection(db, 'classMembers'), where('email', '==', email)));
  await addList('notifications', query(collection(db, 'notifications'), where('to', '==', email)));
  await addList('cheers', query(collection(db, 'cheers'), where('from', '==', email)));
  await addList('cheers', query(collection(db, 'cheers'), where('to', '==', email)));
  await addList('friendships', query(collection(db, 'friendships'), where('members', 'array-contains', email)));
  try {
    const rows = await companyChatList(db, 'clientEmail', email);
    if (rows.length) out.lists.companyChats = exportPlain(rows);
  } catch (e) { if (!(e && e.code === 'permission-denied')) out.notRead.push('companyChats'); }
  return out;
}

export let accountPauseDialog;
export let accountPauseConfirm;
export let accountPauseCancel;
export let accountPauseStatus;
export let accountPauseResume;
export let accountPauseResumeStatus;
export function runAuthAccount4() {
accountPauseDialog = document.getElementById('account-pause-dialog');
accountPauseConfirm = document.getElementById('account-pause-confirm');
accountPauseCancel = document.getElementById('account-pause-cancel');
accountPauseStatus = document.getElementById('account-pause-status');
accountPauseResume = document.getElementById('account-pause-resume');
accountPauseResumeStatus = document.getElementById('account-pause-resume-status');
document.getElementById('client-account-open').addEventListener('click', function () {
  if (getAccountPauseAvailable() && !getAccountPauseEmail() && !getPreviewMode()) showScreen(document.getElementById('client-account-screen'));
});
document.getElementById('client-account-back').addEventListener('click', function () { showScreen(clientProfileScreen); });
document.getElementById('client-account-delete').addEventListener('click', function () { delAccountButton.click(); });
document.getElementById('client-account-pause').addEventListener('click', function () {
  if (!getAccountPauseAvailable() || getAccountPausePending() || !auth.currentUser || getAccountPauseEmail() || getPreviewMode() || accountPauseDialog.open) return;
  accountPauseStatus.textContent = '';
  document.getElementById('account-pause-pic').src = statePic('pause');
  paintTexts([['#account-pause-dialog .st-sub', 'بياناتك تبقى، وتعود متى تشاء.', 'بياناتك تبقى، وتعودين متى تشائين.', 'Your data stays, and you come back whenever you like.'],
    ['#account-pause-dialog .st-text', 'للعودة: سجّل الدخول بالحساب نفسه واضغط «استعد حسابي».', 'للعودة: سجّلي الدخول بالحساب نفسه واضغطي «استعد حسابي».', 'To come back: sign in with the same account and tap “Restore my account”.'],
    ['#account-pause-confirm', 'أوقف الحساب', 'أوقفي الحساب', 'Pause account']]);
  accountPauseDialog.showModal();
});
accountPauseCancel.addEventListener('click', function () { if (!getAccountPausePending()) accountPauseDialog.close(); });
accountPauseDialog.addEventListener('cancel', function (event) { if (getAccountPausePending()) event.preventDefault(); });
accountPauseConfirm.addEventListener('click', function () { changeOwnAccountPause(true); });
accountPauseResume.addEventListener('click', function () { changeOwnAccountPause(false); });
onAuthStateChanged(auth, async function (user) {
  /* أي تغيير في الجلسة (خروج، دخول، تبديل حساب) بيقفل أي شيت مفتوح
     وبيشيل focus-open وكلاس الحبس، قبل ما الشاشة الجديدة تترسم. */
  closeSessionOverlays();
  showRouteLoading();
  try { await routeUser(user); } finally { hideRouteLoading(); hideBootSplash(); }
});
}

/* رسمات الشاشات الفاضية (مكتبة hairline — MIT). بتتحمّل لما الشاشة الفاضية تظهر بس، فمفيش أثر على سرعة الفتح */
export function addFig(parent, name) { const d = document.createElement('div'); d.className = 'state-art state-fig'; parent.appendChild(d); adamFigure(d, name); return d; }

const ADAM_ART = { barbell: 1, kettlebell: 1, scale: 1, stopwatch: 1, shoe: 1, pulse: 1, plate: 1, pitch: 1, firstaid: 1, trophy: 1 };

/* شخصية ADAM (adam-icons/*.webp) مكان الرسمات الخطية في الشاشات الفاضية — من تصميم v6.
   القفل والخزنة والموبايل بيفضلوا رسمات خطية لأنها شاشات تنبيه مش شاشات فاضية */
const ADAM_CHAR_ART = { barbell: 'training', kettlebell: 'training', plate: 'food', firstaid: 'injury', trophy: 'trophy', pitch: 'team', basket: 'store', cabinet: 'team', stopwatch: 'hourglass', shoe: 'run', pulse: 'pulse', scale: 'progress', rest: 'stretch', physio: 'physio' };

/* رسمة ADAM فوق جملة «فاضي» القصيرة (من معرض الصور: مكتبتي، الدفتر، الملاحظات) */
export function adamEmptyArt(p, icon) { try { const im = document.createElement('img'); im.className = 'adam-empty-img'; im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; im.src = 'adam-icons/' + icon + '.webp'; im.onerror = () => im.remove(); p.classList.add('has-adam-empty'); p.prepend(im); } catch (e) { /* اختياري */ } }

export function adamFigure(host, name) {
  /* شخصية ADAM في وضع الإصابة (شال على الدراع) — راجل/ست، من الأصول الجديدة assets/v6/injured-* */
  if (name === 'adambody') {
    const body = document.createElement('img');
    body.className = 'adam-char-art adam-injured';
    body.src = 'assets/v6/injured-' + (injuryMapSex() === 'female' ? 'f' : 'm') + '-896.jpg';
    body.alt = ''; body.loading = 'lazy'; body.decoding = 'async';
    body.setAttribute('aria-hidden', 'true');
    body.onerror = function () { body.remove(); };
    host.classList.add('has-char-art');
    host.appendChild(body);
    return;
  }
  if (ADAM_CHAR_ART[name]) {
    const im = document.createElement('img');
    im.className = 'adam-char-art';
    im.src = 'adam-icons/' + ADAM_CHAR_ART[name] + '.webp';
    im.alt = ''; im.loading = 'lazy'; im.decoding = 'async';
    im.setAttribute('aria-hidden', 'true');
    im.onerror = function () { im.remove(); };
    host.classList.add('has-char-art');
    host.appendChild(im);
    return;
  }
  if (ADAM_ART[name]) {
    import('../adam-art.js').then(function (m) { if (host.isConnected) m.art(name, host); }).catch(function () { /* من غير رسمة: الكلام لوحده كفاية */ });
    return;
  }
  import('../adam-figures.js').then(function (m) {
    if (!host.isConnected || !m[name]) return;
    m[name](host, { theme: 'dark', intensity: 0.5, label: document.documentElement.lang === 'en' ? undefined : 'رسم توضيحي' });
  }).catch(function () { /* من غير رسمة: الكلام لوحده كفاية */ });
}

export function showEmptyArt(anchorEl, name, id) {
  if (!anchorEl || !anchorEl.parentNode) return;
  let h = document.getElementById(id);
  if (!h) {
    h = document.createElement('div');
    h.id = id; h.className = 'empty-art';
    anchorEl.parentNode.insertBefore(h, anchorEl);
  }
  h.classList.remove('hidden');
  if (!h.getAttribute('data-on')) { h.setAttribute('data-on', '1'); adamFigure(h, name); }
}

export function hideEmptyArt(id) { const h = document.getElementById(id); if (h) h.classList.add('hidden'); }

/* شاشة «تعذّر التحميل»: فشل قراءة الحساب مش معناه حساب جديد، فبنوقف ونعرض إعادة محاولة
   بدل ما نودّي العميل للتسجيل أو نسيبه على شاشة فاضية (من v6) */
export function showLoadError() {
  showScreen(document.getElementById('load-error-screen'));
  const pic = document.getElementById('load-error-pic');
  if (pic) pic.src = statePic('loaderr');
  paintTexts([['#load-error-screen .st-text', 'بياناتك محفوظة. تأكد من الإنترنت ثم حاول. وإذا استمرت المشكلة فتواصل مع الدعم.', 'بياناتك محفوظة. تأكدي من الإنترنت ثم حاولي. وإذا استمرت المشكلة فتواصلي مع الدعم.', 'Your data is safe. Check your internet and try again. If it keeps happening, contact support.']]);
  const home = document.getElementById('load-error-home');
  if (home) home.onclick = function () { location.reload(); };
  const b = document.getElementById('load-error-retry');
  if (b) { b.disabled = false; b.textContent = t('load_error_retry'); }
}

var READ_RETRY_CODES = { 'unavailable': 1, 'deadline-exceeded': 1, 'read-timeout': 1, 'internal': 1 };

export function readWithRetry(make, tries) {
  return make().catch(function (err) {
    var code = (err && err.code) || (err && err.message) || '';
    if (tries <= 1 || !READ_RETRY_CODES[code]) throw err;
    return new Promise(function (resolve) { setTimeout(resolve, 1500); }).then(function () { return readWithRetry(make, tries - 1); });
  });
}

export function withReadTimeout(p, ms) {
  return new Promise(function (resolve, reject) {
    const timer = setTimeout(function () { reject(new Error('read-timeout')); }, ms);
    p.then(function (v) { clearTimeout(timer); resolve(v); }, function (e) { clearTimeout(timer); reject(e); });
  });
}

const LOAD_ERROR_SLOW_MS = 60000;

let loadErrorRetryBusy = false;

let loadErrorSlowTimer = null;

function resetLoadErrorSlowHint() {
  if (loadErrorSlowTimer) { clearTimeout(loadErrorSlowTimer); loadErrorSlowTimer = null; }
  const extra = document.getElementById('load-error-reload');
  if (extra && extra.parentNode) extra.parentNode.removeChild(extra);
}

export function runAuthAccount5() {
(function () {
  const btn = document.getElementById('load-error-retry');
  if (!btn) return;
  btn.addEventListener('click', async function () {
    const b = this;
    if (b.disabled || loadErrorRetryBusy) return;
    /* مفيش مستخدم محفوظ = إعادة تحميل كاملة أرحم من زرار ميت */
    if (!auth.currentUser) { location.reload(); return; }
    loadErrorRetryBusy = true;
    b.disabled = true; b.textContent = t('load_error_pending');
    /* المحاولة ممكن تعلق من غير حد أقصى. الزرار بيفضل شغال، وبعد ٦٠ ثانية
       بنقول للمستخدم إنها بتاخد وقت وبنديله زرار إعادة تحميل يدوس عليه بنفسه —
       مفيش reload تلقائي عشان الإقلاع نفسه بياخد حوالي ٥١ ثانية */
    resetLoadErrorSlowHint();
    loadErrorSlowTimer = setTimeout(function () {
      if (!loadErrorRetryBusy) return;
      const errScreen = document.getElementById('load-error-screen');
      if (!errScreen || errScreen.classList.contains('hidden')) return;
      b.textContent = t('load_error_slow');
      if (document.getElementById('load-error-reload')) return;
      const extra = document.createElement('button');
      extra.type = 'button';
      extra.id = 'load-error-reload';
      extra.className = b.className;
      extra.textContent = t('load_error_reload');
      extra.addEventListener('click', function () { location.reload(); });
      if (b.parentNode) b.parentNode.appendChild(extra);
    }, LOAD_ERROR_SLOW_MS);
    try { await routeUser(auth.currentUser); } finally {
      loadErrorRetryBusy = false;
      resetLoadErrorSlowHint();
      const stillErr = document.getElementById('load-error-screen');
      if (stillErr && !stillErr.classList.contains('hidden')) { b.disabled = false; b.textContent = t('load_error_retry'); }
    }
  });
})();
}
