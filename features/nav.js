/*
 * زرار الرجوع وتنظيف الشيتات.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من bindNav() (الدوال get*() بترجّع القيمة الحالية من app.js).
 */


let storyClose, auth, t, showScreen, setClientMode, chatReopenCurrent, loadChatInbox, getAccountPauseEmail, getAccountPauseAvailable;

export function bindNav(deps) {
  ({ storyClose, auth, t, showScreen, setClientMode, chatReopenCurrent, loadChatInbox, getAccountPauseEmail, getAccountPauseAvailable } = deps);
}

/* ============================================================
   الرجوع — زرار الرجوع في الموبايل والمتصفح بقى شغال جوه البرنامج
   كل شاشة (وكل قسم جوه صفحة العميل) بتتسجل في تاريخ المتصفح،
   فزرار الرجوع بيرجّعك للي كنت فيه بدل ما يخرّجك من البرنامج.
   ولو دوست زرار «رجوع» جوه البرنامج على نفس الشاشة اللي قبلها،
   بنرجع خطوة في التاريخ بدل ما نزوّد خطوة جديدة — عشان الاتنين
   يفضلوا ماشيين مع بعض
   ============================================================ */
var navStack = [];

var navIdx = -1;

var navRestoring = false;

var navSkipPop = 0;

var navLastAt = 0;

var NAV_AUTH_SCREENS = ['welcome-screen', 'login-screen', 'signup-screen', 'account-paused-screen'];

function navState(key, screenId, mode) {
  return { adamNav: 1, key: key, screen: screenId, mode: mode || '', i: navIdx };
}

export function navRecord(screenEl, mode) {
  if (!screenEl || !screenEl.id || !window.history || !history.pushState) return;
  const key = screenEl.id + (mode ? '|' + mode : '');
  if (navRestoring) return;
  if (navIdx >= 0 && navStack[navIdx] === key) return;
  const now = Date.now();
  const sameScreenQuick = navIdx >= 0 && (now - navLastAt) < 700 &&
    String(navStack[navIdx]).split('|')[0] === screenEl.id;
  navLastAt = now;
  try {
    if (navIdx < 0 || sameScreenQuick || NAV_AUTH_SCREENS.indexOf(screenEl.id) !== -1) {
      if (navIdx < 0) navIdx = 0;
      navStack[navIdx] = key;
      navStack.length = navIdx + 1;
      history.replaceState(navState(key, screenEl.id, mode), '');
      return;
    }
    /* زرار رجوع جوه البرنامج على نفس اللي قبلها = رجوع في التاريخ */
    if (navIdx > 0 && navStack[navIdx - 1] === key) {
      navIdx -= 1;
      navSkipPop += 1;
      history.back();
      return;
    }
    navStack = navStack.slice(0, navIdx + 1);
    navStack.push(key);
    navIdx = navStack.length - 1;
    history.pushState(navState(key, screenEl.id, mode), '');
  } catch (e) { /* المتصفح رافض — البرنامج يشتغل عادي من غير تاريخ */ }
}

export function navCanGoBack() {
  return navIdx > 0;
}

/* زرار «رجوع» العام: خطوة لورا لو فيه، ولو مفيش نروح الرئيسية */
export function navBack(fallback) {
  if (navCanGoBack()) { history.back(); return; }
  if (typeof fallback === 'function') fallback();
}

function navRestoreClientMode(mode) {
  const m = mode || 'home';
  if (m === 'home') { setClientMode('home'); return; }
  const tab = document.getElementById('ctab-' + m);
  if (tab) tab.click(); else setClientMode(m);
}

export function runNav() {
window.addEventListener('popstate', function (event) {
  const st = event.state;
  if (navSkipPop > 0) { navSkipPop -= 1; return; }
  if (!st || !st.adamNav) return;
  if (getAccountPauseEmail()) return;
  const el = document.getElementById(st.screen);
  if (!el || st.screen === 'account-paused-screen' || (st.screen === 'client-account-screen' && !getAccountPauseAvailable())) return;
  const signedIn = !!(typeof auth !== 'undefined' && auth && auth.currentUser);
  const isAuthScreen = NAV_AUTH_SCREENS.indexOf(st.screen) !== -1;
  /* بعد الدخول مانرجعش لشاشة الدخول، وبعد الخروج مانفتحش شاشة جوه الحساب */
  if (signedIn === isAuthScreen) return;
  navIdx = typeof st.i === 'number' ? st.i : navIdx;
  navStack[navIdx] = st.key;
  navRestoring = true;
  try {
    if (st.screen === 'client-screen') {
      showScreen(el);
      navRestoreClientMode(st.mode);
    } else {
      showScreen(el);
      if (typeof navAfterRestore === 'function') navAfterRestore(el);
    }
  } catch (e) { /* تجاهل */ } finally {
    navRestoring = false;
  }
});
}

function navAfterRestore(el) {
  if (el && el.id === 'chat-screen' && typeof chatReopenCurrent === 'function') chatReopenCurrent();
  if (el && el.id === 'chat-inbox-screen' && typeof loadChatInbox === 'function') loadChatInbox();
}

/* شاشة البداية (من v6): ساتر ثابت لحد ما أول توجيه بعد معرفة حالة الدخول يخلص،
   عشان المسجّل ما يشوفش صفحة الهبوط ثواني قبل ما يتحوّل لحسابه.
   سكريبت الأمان في index.html بيشيله لوحده بعد 12 ثانية لو حصل تأخير */
export function hideBootSplash() {
  const splash = document.getElementById('boot-splash');
  if (!splash || splash.classList.contains('done')) return;
  splash.classList.add('done');
  setTimeout(function () { if (splash.parentNode) splash.parentNode.removeChild(splash); }, 450);
}

/* حالة انتظار التوجيه — بتظهر من أول routeUser لحد ما تخلص.
   تحت ساتر البداية (z-index أقل)، فمش بتتشالش غير لما الساتر يمشي. */
export function showRouteLoading() {
  const el = document.getElementById('route-loading');
  if (!el) return;
  const tx = document.getElementById('route-loading-text');
  if (tx) tx.textContent = t('route_loading');
  el.classList.remove('hidden');
}

export function hideRouteLoading() {
  const el = document.getElementById('route-loading');
  if (el) el.classList.add('hidden');
}

export function closeAdamPlusPanel() {
  const ov = document.getElementById('adam-plus');
  if (ov && !ov.classList.contains('hidden')) {
    const x = ov.querySelector('#ap-close');
    if (x) x.click(); else ov.classList.add('hidden');
  }
  document.body.classList.remove('ap-lock');
}

/* أكواد الأخطاء التقنية (unavailable, deadline-exceeded...) مش مفروض تظهر للمستخدم.
 * بنترجمها لرسالة مفهومة بدل ما نلزق error.message في الشاشة. */
const PROBLEM_KINDS = {
  'unavailable': 'network',
  'deadline-exceeded': 'network',
  'resource-exhausted': 'network',
  'cancelled': 'network',
  'internal': 'network',
  'not-found': 'missing',
  'permission-denied': 'denied',
  'unauthenticated': 'denied'
};

export function problemText(error) {
  const raw = String((error && (error.code || error.message)) || '');
  let kind = PROBLEM_KINDS[raw] || PROBLEM_KINDS[raw.split(':')[0]] || '';
  if (!kind) {
    for (const k in PROBLEM_KINDS) { if (raw.indexOf(k) !== -1) { kind = PROBLEM_KINDS[k]; break; } }
  }
  if (kind === 'network') return t('problem_network');
  if (kind === 'missing') return t('problem_missing');
  if (kind === 'denied') return t('problem_denied');
  return t('problem_generic');
}

/* شاشة بيت حساب الشركة: خلفية هادية تحت لوحة الشركة بدل صفحة التسويق */
export function companyHomeScreen() {
  let el = document.getElementById('company-home-screen');
  if (!el) {
    el = document.createElement('div');
    el.id = 'company-home-screen';
    el.className = 'card hidden';
    const h = document.createElement('h2');
    h.className = 'cs-home-title';
    h.textContent = t('store_admin_title');
    el.appendChild(h);
    document.body.appendChild(el);
  }
  return el;
}

/* ===== خروج للمدرب والإدارة =====
   الاتنين مالهمش شاشة إعدادات حساب، وكان زرار الخروج الوحيد في التطبيق
   اتنقل جوّه شاشة العميل. بنضيف صف خروج لكل واحد فيهم في آخر شاشته،
   بنفس ستايل لينكات حساب العميل، ومن غير حذف حساب. */
export const LOGOUT_ON_SCREENS = ['account-paused-screen', 'trial-ended-screen', 'load-error-screen',
  'provider-home-screen', 'subscription-screen', 'squads-screen', 'squad-screen', 'plan-screen', 'hub-screen'];

/* ===== تنظيف الشيتات عند تغيير الجلسة =====
   الشيتات بتفتح بـ body.focus-open (وبتحبس السكرول)، وبتتقفل من زرار الإغلاق بتاعها
   أو من كلاس hidden. مفيش حاجة كانت بتنضّفها لما الجلسة تتغيّر، فشيت مفتوح كان
   بيفضل مفتوح فوق الحساب الجاي بعد تسجيل خروج ودخول — والصفحة تفضل معمّلة dim.
   الدالة دي بتتنادى مع كل تغيير جلسة: خروج، دخول، تبديل حساب. */
export function closeSessionOverlays() {
  /* الحاويات اللي بتفتح بـ focus-open أو sheet-open. القايمة الصريحة دي مغطّية
     من index.html ومن app.js (كل عنصر بيتعمل عليه remove('hidden') مع قفل body)،
     وفيها حاويات بتتعمل وقت الحاجة زي #day-summary و#ex-sheet. */
  const SHEET_IDS = ['focus-mode', 'focus-mini', 'adam-plus', 'food-picker', 'safety-sheet',
    'provider-sheet', 'eng-sheet', 'soc-sheet', 'story-sheet', 'story-view', 'chal-sheet',
    'pts-sheet', 'plan-sheet', 'adam-role-sheet', 'ex-sheet', 'anat-overlay', 'bio-overlay',
    'lightbox', 'day-summary', 'adam-story'];
  /* مستثنيين بقصد: #ap-qc (شيت التشيك-إن اليومي) و#tour — مالهمش علاقة بالجلسة،
     وبيتقفلوا بمنطقهم الخاص. */
  const KEEP = { tour: 1 };
  try {
    SHEET_IDS.forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.classList.add('hidden');
    });
    /* طبقة زيادة: أي حاوية تانية بتاخد id بآخر -sheet أو -overlay (زي شيتات
       بتتعمل ديناميكيًا) بتتقفل كمان، من غير ما نلمس اللي في KEEP. */
    /* أبناء body بس: في شيتات جوّانية جوه بانلات (#ax-sheet و#axb-sheet و#axt-sheet
       في Explore وBuilder وTasks) مش بتفتح بنفسها، ولو أخدت hidden كانت هتفضل مخفية
       للأبد بعد أول تغيير جلسة. */
    /* الستوري: نقفله بدالته الأول لو موجودة، وبعدها نتأكد إنه مخفي ومفيش clip متبقي */
    try { if (typeof storyClose === 'function') storyClose(); } catch (e) { /* الدالة مش متاحة */ }
    const st = document.getElementById('adam-story');
    if (st) { st.classList.add('hidden'); st.style.clipPath = ''; }
    const extra = document.querySelectorAll('body > [id$="-sheet"], body > [id$="-overlay"], body > .ex-sheet-overlay');
    for (let i = 0; i < extra.length; i++) {
      const el = extra[i];
      if (!el) continue;
      /* استثناء بالـid، واستثناء أي حاجة جوّه شيت التشيك-إن أو التور */
      if (el.id && KEEP[el.id]) continue;
      if (el.closest && el.closest('#ap-qc, #tour')) continue;
      el.classList.add('hidden');
    }
    /* شيت التشيك-إن: بيتشال خالص. quickCheck() بتبدأ بـ«لو النود موجود ارجع»، فمودال
       قديم متبقي كان بيمنع تشيك-إن الجلسة الجديدة ويظهر بمحتوى الحساب القديم. */
    const qc = document.getElementById('ap-qc');
    if (qc) qc.remove();
    document.body.classList.remove('focus-open', 'sheet-open', 'story-open', 'ap-qc-lock', 'mini-floating', 'fd-lock');
    document.body.style.overflow = '';
    document.body.style.position = '';
    document.documentElement.style.overflow = '';
  } catch (e) { /* أفضل جهد — ما نكسرش الخروج نفسه */ }
}
