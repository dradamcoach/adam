/*
 * حساب جديد وصفحة التعريف وبيانات العميل الأولى.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من bindAboutPage() (الدوال get*() بترجّع القيمة الحالية من app.js).
 */
import { doc, collection, getDocs, query, where } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { COACH_EMAIL } from '../firebase-config.js';
import { SPECIALTIES, specialtyName, specialtyIconSvg } from '../providers.js';
import { validatePhone } from './shapes.js?v=1';
import { UI_ICONS } from './art.js?v=4';
import { greenHex } from './green.js?v=1';

let renderSpecPages, setOrbitToProviders, getDocsCached, setDoc, db, t, setStatusMessage, welcomeScreen, welcomeStickyCta, welcomeTeamSection, welcomeTeamGrid, welcomeStoriesSection, welcomeStoriesGrid, paSpecialtyMulti, loginScreen, signupScreen, signupMessage, obGender, obGenderRows, providerSpecialties, specialtiesHaveFlag, fillSpecialtyCheckboxes, readSpecialtyCheckboxes, renderSpecialtyChips, problemText, showScreen, dialRadius, piTag, applyOnbGrid, iconSvg, isValidEmail, phoneErrorText, updateObProgress, renderHealthChips, renderPregnancyBox, fetchAllProviderReviews, hideTestProviderFromMe, sendWelcomeMail, notify, readLang, getLoginMessage, getIOS_APP, getCHECK_ICON;

export function bindAboutPage(deps) {
  ({ renderSpecPages, setOrbitToProviders, getDocsCached, setDoc, db, t, setStatusMessage, welcomeScreen, welcomeStickyCta, welcomeTeamSection, welcomeTeamGrid, welcomeStoriesSection, welcomeStoriesGrid, paSpecialtyMulti, loginScreen, signupScreen, signupMessage, obGender, obGenderRows, providerSpecialties, specialtiesHaveFlag, fillSpecialtyCheckboxes, readSpecialtyCheckboxes, renderSpecialtyChips, problemText, showScreen, dialRadius, piTag, applyOnbGrid, iconSvg, isValidEmail, phoneErrorText, updateObProgress, renderHealthChips, renderPregnancyBox, fetchAllProviderReviews, hideTestProviderFromMe, sendWelcomeMail, notify, readLang, getLoginMessage, getIOS_APP, getCHECK_ICON } = deps);
}

export function runAboutPage1() {
/* ============================ حساب جديد ============================ */

document.getElementById('show-signup-btn').addEventListener('click', function () {
  signupMessage.textContent = '';
  showScreen(signupScreen);
});
document.getElementById('show-login-btn').addEventListener('click', function () {
  getLoginMessage().textContent = '';
  showScreen(loginScreen);
});
document.getElementById('welcome-start-btn').addEventListener('click', function () {
  signupMessage.textContent = '';
  showScreen(signupScreen);
});
document.getElementById('welcome-login-btn').addEventListener('click', function () {
  getLoginMessage().textContent = '';
  showScreen(loginScreen);
});
['welcome-guest-btn', 'welcome-sticky-guest-btn'].forEach(function (id) {
  var gb = document.getElementById(id);
  if (gb) gb.addEventListener('click', adamOpenGuest);
});
document.getElementById('welcome-sticky-start-btn').addEventListener('click', function () {
  signupMessage.textContent = '';
  showScreen(signupScreen);
});
}

function adamOpenGuest() {
  import('../adam-plus.js?v=35').then(function (m) { m.open('guest'); }).catch(function (e) { if (window.console) console.error(e); });
}

/* ---------- عجلة أجزاء البرنامج في صفحة التعريف ---------- */

/*
 * وحدات القياس جوه قوالب التأهيل مكتوبة بالعربي جوه نص التكرارات
 * نفسه (مثال: reps: '30 ثانية')، مش حقل مترجم. بدل ما نعيد كتابة
 * كل القوالب، بنترجم الكلمات دي وقت العرض بس — فالقالب يفضل زي ما
 * هو والزائر الإنجليزي يشوف "30 s".
 */
const REPS_UNITS_EN = {
  'ثانية': 's', 'ثواني': 's', 'ثوانٍ': 's', 'ث': 's',
  'دقيقة': 'min', 'دقائق': 'min', 'د': 'min',
  'متر': 'm', 'خطوة': 'steps', 'جهة': 'each side',
  'رجل': 'leg', 'مرة': 'times', 'لكل': 'per', 'كاملة': 'full',
  'تكرار': 'reps', 'تكرارات': 'reps', 'مجموعات': 'sets', 'جانب': 'side', 'كل جانب': 'each side',
  'دقايق': 'min', 'ساعة': 'h', 'مرات': 'times', 'اتجاه': 'direction', 'كل اتجاه': 'each direction',
  'يوميًا': 'daily', 'يوميا': 'daily', 'أسبوعيًا': 'weekly', 'وحدة': 'IU', 'وحدة دولية': 'IU'
};

export function localiseReps(text) {
  if (readLang() !== 'en' || !text) return text;
  let out = String(text);
  // الأطول الأول عشان "ثواني" ماتتقسمش على "ث"
  // كلمة كاملة بس — "د" لوحدها يعني دقيقة، لكن جوه كلمة زي "بعد" لأ
  Object.keys(REPS_UNITS_EN)
    .sort(function (a, b) { return b.length - a.length; })
    .forEach(function (word) {
      const re = new RegExp('(^|[^\u0600-\u06FF])' + word + '(?![\u0600-\u06FF])', 'g');
      out = out.replace(re, '$1' + REPS_UNITS_EN[word]);
    });
  // "20 م" / "3 كم" / "10 كجم" — بس لو قبلها رقم، عشان حروف الكلام العادي ما تتغيّرش
  out = out.replace(/(\d)\s*كجم/g, '$1 kg').replace(/(\d)\s*كم(?![\u0600-\u06FF])/g, '$1 km')
    .replace(/(\d)\s*جم(?![\u0600-\u06FF])/g, '$1 g').replace(/(\d)\s*م(?![\u0600-\u06FF])/g, '$1 m');
  return out.replace(/\s+/g, ' ').trim();
}

export let WELCOME_PILLAR_KEYS;
export function runAboutPage2() {
WELCOME_PILLAR_KEYS = getIOS_APP() ? ['training', 'rehab', 'nutrition'] : ['training', 'rehab', 'nutrition', 'medical'];
}

/* ---------- شريط الثقة: عدد العملاء الحقيقي (لو موجود) ---------- */

/*
 * شريط الأرقام اتشال من الصفحة — الأرقام المجردة ماكانتش بتقول حاجة
 * للزائر. الدليل الحقيقي بقى شريط الفريق المرسوم وقسم "فريقك
 * المتخصص" اللي بيعرض المتخصصين الحقيقيين بصورهم.
 */
export async function loadWelcomeTrustStat() {
  return;
}

/* ---------- فريق العمل الحقيقي في الصفحة الرئيسية ---------- */

export async function loadWelcomeTeamPreview() {
  let providers = [];
  try {
    /* الصفحة العامة بتقرا الكارت العام بس — مستند المتخصص نفسه مابقاش مفتوح للعامة */
    const snapshot = await getDocsCached('providerPublic');
    providers = snapshot.docs
      .map(function (item) { return Object.assign({ email: item.id }, item.data()); })
      .filter(function (p) { return p.name && providerSpecialties(p).length && !hideTestProviderFromMe(p); })
      .slice(0, 8);
  } catch (error) {
    providers = [];
  }

  welcomeTeamGrid.innerHTML = '';

  if (!providers.length) {
    welcomeTeamSection.classList.add('hidden');
    return;
  }

  /*
   * بدل قسم منفصل بكروت بتاخد مساحة كبيرة، المتخصصين الحقيقيين
   * بيتعرضوا في الكاروسيل اللي فوق بصورهم وتقييماتهم. القسم المنفصل
   * ده بيفضل مخفي طول ما الكاروسيل شايلهم
   */
  await fetchAllProviderReviews().catch(function () {});
  if (setOrbitToProviders(providers)) {
    welcomeTeamSection.classList.add('hidden');
    return;
  }

  /*
   * القسم المنفصل ده اتلغى — الكاروسيل فوق هو اللي بيمثّل الفريق:
   * مشاهد مرسومة دلوقتي، وصور المتخصصين الحقيقية أول ما يوصلوا 10.
   * بنسيب الكود عشان لو حبيت ترجّعه في أي وقت
   */
  welcomeTeamSection.classList.add('hidden');
  return;

  // eslint-disable-next-line no-unreachable
  providers.forEach(function (provider) {
    const specs = providerSpecialties(provider);
    const card = document.createElement('div');
    card.className = 'welcome-team-card';

    const avatar = document.createElement('div');
    avatar.className = 'welcome-team-avatar';
    avatar.innerHTML = (typeof specialtyIconSvg === 'function' && specs[0]) ? specialtyIconSvg(specs[0]) : '';
    card.appendChild(avatar);

    const name = document.createElement('div');
    name.className = 'welcome-team-name';
    name.textContent = provider.name;
    card.appendChild(name);

    const specialty = document.createElement('div');
    specialty.className = 'welcome-team-specialty';
    renderSpecialtyChips(specialty, specs);
    card.appendChild(specialty);

    welcomeTeamGrid.appendChild(card);
  });
}

let FAQ_KEYS;
let leadNameInput;
let leadContactInput;
let leadMessageInput;
let leadMessageStatus;
let leadPhoneCode;
let leadPhoneInput;
let leadInterestSelect;
let paNameInput;
let paEmailInput;
let paContactInput;
let paMessageInput;
let paLicenseNoInput;
let paLicenseBodyInput;
let providerApplyStatus;
export function runAboutPage3() {
/* ---------- أسئلة شائعة ---------- */

// السؤال 3 عن طرق الدفع: لا يظهر داخل تطبيق iPhone (قاعدة أبل 3.1.1)
FAQ_KEYS = document.documentElement.classList.contains('ios-app') ? ['1', '2', '4', '5'] : ['1', '2', '3', '4', '5'];
/* ---------- لسه مش متأكد؟ اتكلم مع فريقنا الأول (نموذج تواصل) ---------- */

leadNameInput = document.getElementById('lead-name');
leadContactInput = document.getElementById('lead-contact');
leadMessageInput = document.getElementById('lead-message');
leadMessageStatus = document.getElementById('lead-message-status');
/*
 * الزائر اللي عايز يتكلم مع الفريق قبل ما يسجّل بيسيب بياناته هنا.
 * بقينا ناخد منه الإيميل والموبايل كل واحد لوحده (مش خانة واحدة زي
 * الأول) عشان:
 *   1) الموبايل يتراجع ويتأكد إنه مش ناقص ولا زايد
 *   2) الإيميل هو اللي بيخلّي صاحب المنصة يقدر "يقبله كعميل" بضغطة
 *      واحدة فيتعمله حساب جاهز على طول
 */
leadPhoneCode = document.getElementById('lead-phone-code');
leadPhoneInput = document.getElementById('lead-phone');
leadInterestSelect = document.getElementById('lead-interest');
document.getElementById('lead-submit-btn').addEventListener('click', async function () {
  const name = leadNameInput.value.trim();
  const email = leadContactInput.value.trim().toLowerCase();
  const phoneCheck = validatePhone(leadPhoneCode ? leadPhoneCode.value : '+20', leadPhoneInput ? leadPhoneInput.value : '', true);

  if (!name) {
    leadMessageStatus.textContent = t('need_lead_fields');
    return;
  }
  if (!phoneCheck.ok) {
    leadMessageStatus.textContent = phoneErrorText(leadPhoneCode ? leadPhoneCode.value : '+20', phoneCheck.error);
    return;
  }
  if (email && !isValidEmail(email)) {
    leadMessageStatus.textContent = t('bad_email');
    return;
  }

  const phone = (leadPhoneCode ? leadPhoneCode.value : '+20') + ' ' + phoneCheck.digits;

  leadMessageStatus.textContent = t('saving');
  try {
    const id = 'lead_' + Date.now();
    await setDoc(doc(db, 'leads', id), {
      name: name,
      phone: phone,
      email: email,
      // بنسيب contact زي ما هو عشان الرسايل القديمة تفضل تتعرض عادي
      contact: email || phone,
      interest: leadInterestSelect ? leadInterestSelect.value : '',
      message: leadMessageInput.value.trim(),
      contacted: false,
      accepted: false,
      createdAt: new Date().toISOString()
    });
    notify(COACH_EMAIL, 'lead_new', {
      about: id,
      aboutName: name,
      params: function () { return { name: name }; }
    });
    /*
     * الرسالة الترحيبية: بتتبعت فورًا من Google Apps Script.
     * فشلها مايوقفش حاجة — الرسالة اتحفظت في الداتا أصلًا وهتوصلك
     * في التقرير اليومي، فالترحيب مكسب زيادة مش شرط
     */
    sendWelcomeMail({ name: name, email: email, phone: phone, interest: leadInterestSelect ? leadInterestSelect.value : '' });

    setStatusMessage(leadMessageStatus, t('lead_submitted_msg'), 'success');
    leadNameInput.value = '';
    leadContactInput.value = '';
    if (leadPhoneInput) leadPhoneInput.value = '';
    leadMessageInput.value = '';
    if (leadInterestSelect) leadInterestSelect.value = '';
  } catch (error) {
    leadMessageStatus.textContent = problemText(error);
  }
});
/* ---------- طلب انضمام مدرب أو متخصص جديد ---------- */

paNameInput = document.getElementById('pa-name');
paEmailInput = document.getElementById('pa-email');
paContactInput = document.getElementById('pa-contact');
paMessageInput = document.getElementById('pa-message');
paLicenseNoInput = document.getElementById('pa-license-no');
paLicenseBodyInput = document.getElementById('pa-license-body');
providerApplyStatus = document.getElementById('provider-apply-status');
document.getElementById('provider-apply-submit-btn').addEventListener('click', async function () {
  const name = paNameInput.value.trim();
  const email = paEmailInput.value.trim().toLowerCase();
  const contact = paContactInput.value.trim();
  const specialties = readSpecialtyCheckboxes(paSpecialtyMulti);
  if (!name || !email || !specialties.length) {
    providerApplyStatus.textContent = t('need_provider_apply_fields');
    return;
  }
  // البند L2: المتخصص الطبي لازم يكتب رقم القيد عشان نتحقق منه قبل التفعيل
  const licenseNumber = paLicenseNoInput ? paLicenseNoInput.value.trim().slice(0, 60) : '';
  const licenseBody = paLicenseBodyInput ? paLicenseBodyInput.value.trim().slice(0, 80) : '';
  if (!licenseNumber && specialtiesHaveFlag(specialties, 'medical')) {
    providerApplyStatus.textContent = t('pa_need_license');
    return;
  }

  providerApplyStatus.textContent = t('saving');
  try {
    const id = 'app_' + Date.now();
    await setDoc(doc(db, 'providerApplications', id), {
      name: name,
      email: email,
      contact: contact,
      specialty: specialties[0],
      specialties: specialties,
      message: paMessageInput.value.trim(),
      licenseNumber: licenseNumber,
      licenseBody: licenseBody,
      status: 'pending',
      createdAt: new Date().toISOString()
    });
    setStatusMessage(providerApplyStatus, t('provider_apply_submitted_msg'), 'success');
    if (paLicenseNoInput) paLicenseNoInput.value = '';
    if (paLicenseBodyInput) paLicenseBodyInput.value = '';
    paNameInput.value = '';
    paEmailInput.value = '';
    paContactInput.value = '';
    paMessageInput.value = '';
    fillSpecialtyCheckboxes(paSpecialtyMulti, []);
  } catch (error) {
    providerApplyStatus.textContent = problemText(error);
  }
});
// عجلة الأعمدة اتشالت — الكاروسيل بقى هو اللي بيختار التخصص
renderSpecPages();
loadWelcomeExtras();
fillLeadInterestSelect();
window.addEventListener('scroll', updateStickyCta, { passive: true });
}

/*
 * ============ مكوّن الكروت المتراصّة (Deck) ============
 * كروت فوق بعض زي الكوتشينة أو إشعارات الموبايل: الكارت اللي قدام
 * كامل، واللي وراه باينين من تحته شوية. تسحب يمين أو شمال (أو تدوس
 * على السهم) فيتقلبوا، وتدوس على الكارت نفسه فيفتح يوريك التفاصيل.
 *
 * نفس المكوّن بيتستعمل في "ده مناسب لمين؟" وفي الأسئلة الشائعة —
 * فالتجربة متسقة والكود واحد.
 */
function createDeck(options) {
  const root = document.getElementById(options.rootId);
  const nav = document.getElementById(options.navId);
  if (!root) return null;

  const items = options.items || [];
  let index = 0;
  let expanded = false;

  root.innerHTML = '';
  if (nav) nav.innerHTML = '';

  const cards = items.map(function (item, i) {
    const card = document.createElement('article');
    card.className = 'deck-card' + (options.cardClass ? ' ' + options.cardClass : '');
    card.innerHTML = options.render(item, i);
    root.appendChild(card);
    return card;
  });

  function layout() {
    const n = cards.length;
    cards.forEach(function (card, i) {
      // المسافة بين الكارت ده واللي قدام (0 = هو اللي قدام)
      const offset = ((i - index) % n + n) % n;
      const visible = offset < 3;

      card.style.zIndex = String(50 - offset);
      card.style.opacity = visible ? String(1 - offset * 0.3) : '0';
      card.style.transform = 'translateY(' + (offset * 11) + 'px) scale(' + (1 - offset * 0.05) + ')';
      card.style.pointerEvents = offset === 0 ? 'auto' : 'none';
      card.classList.toggle('deck-front', offset === 0);
      card.classList.toggle('deck-open', offset === 0 && expanded);
    });

    if (nav) {
      nav.querySelectorAll('.deck-dot').forEach(function (dot, i) {
        dot.classList.toggle('active', i === index);
      });
    }
    root.style.minHeight = (expanded ? 'var(--deck-open-h, 210px)' : 'var(--deck-h, 132px)');
  }

  function go(step) {
    const n = cards.length;
    index = ((index + step) % n + n) % n;
    expanded = false;
    layout();
  }

  function toggleOpen() {
    if (!options.expandable) return;
    expanded = !expanded;
    layout();
  }

  cards.forEach(function (card) {
    card.addEventListener('click', toggleOpen);
  });

  /* السحب باللمس أو بالماوس */
  let startX = 0;
  let dragging = false;

  function onStart(x) { startX = x; dragging = true; }
  function onEnd(x) {
    if (!dragging) return;
    dragging = false;
    const dx = x - startX;
    if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1);
  }

  root.addEventListener('touchstart', function (e) { onStart(e.touches[0].clientX); }, { passive: true });
  root.addEventListener('touchend', function (e) { onEnd(e.changedTouches[0].clientX); }, { passive: true });
  root.addEventListener('mousedown', function (e) { onStart(e.clientX); });
  root.addEventListener('mouseup', function (e) { onEnd(e.clientX); });

  if (nav) {
    const prev = document.createElement('button');
    prev.type = 'button';
    prev.className = 'deck-arrow';
    prev.innerHTML = '‹';
    prev.setAttribute('aria-label', t('deck_prev'));
    prev.addEventListener('click', function () { go(-1); });
    nav.appendChild(prev);

    const dots = document.createElement('div');
    dots.className = 'deck-dots';
    items.forEach(function (item, i) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'deck-dot';
      dot.setAttribute('aria-label', String(i + 1));
      dot.addEventListener('click', function () { index = i; expanded = false; layout(); });
      dots.appendChild(dot);
    });
    nav.appendChild(dots);

    const next = document.createElement('button');
    next.type = 'button';
    next.className = 'deck-arrow';
    next.innerHTML = '›';
    next.setAttribute('aria-label', t('deck_next'));
    next.addEventListener('click', function () { go(1); });
    nav.appendChild(next);
  }

  layout();
  return { go: go, layout: layout };
}

/* ---------- "ده مناسب لمين؟" — كروت بتتقلب ---------- */

const AUDIENCE_CARDS = [
  { key: 1, icon: 'rehab', c: '#f97316' },
  { key: 2, icon: 'training', c: greenHex() },
  { key: 3, icon: 'trophy', c: '#a78bfa' },
  { key: 4, icon: 'salad', c: '#38bdf8' }
];

export function renderAudienceDeck() {
  createDeck({
    rootId: 'audience-deck',
    navId: 'audience-nav',
    cardClass: 'aud-card',
    items: AUDIENCE_CARDS,
    render: function (item) {
      return '<div class="aud-icon" style="background:' + item.c + '22;color:' + item.c + '">'
        + iconSvg(item.icon, 'ui-icon').outerHTML + '</div>'
        + '<div class="aud-text">' + t('welcome_audience_' + item.key) + '</div>';
    }
  });
}

/* ---------- الأسئلة الشائعة — إشعارات فوق بعض ---------- */

export function renderWelcomeFaq() {
  createDeck({
    rootId: 'welcome-faq-list',
    navId: 'faq-nav',
    cardClass: 'notif-card',
    expandable: true,
    items: FAQ_KEYS,
    render: function (key) {
      return '<div class="notif-head">'
        +   '<span class="notif-app">ADAM</span>'
        +   '<span class="notif-time">' + t('faq_badge') + '</span>'
        + '</div>'
        + '<div class="notif-q">' + t('faq_q' + key) + '</div>'
        + '<div class="notif-a">' + t('faq_a' + key) + '</div>';
    }
  });
}

function loadWelcomeExtras() {
  renderWelcomeFaq();
  renderAudienceDeck();
  loadWelcomeTrustStat();
  loadWelcomeTeamPreview();
  loadWelcomeStories();
  fillProviderApplySpecialtySelect();
}

export function fillProviderApplySpecialtySelect() {
  if (!paSpecialtyMulti) return;
  const keep = readSpecialtyCheckboxes(paSpecialtyMulti);
  fillSpecialtyCheckboxes(paSpecialtyMulti, keep);
}

export function fillLeadInterestSelect() {
  if (!leadInterestSelect) return;
  const keep = leadInterestSelect.value;
  leadInterestSelect.innerHTML = '';
  const none = document.createElement('option');
  none.value = '';
  none.textContent = t('lead_interest_ph');
  leadInterestSelect.appendChild(none);
  Object.keys(SPECIALTIES).forEach(function (key) {
    if (window.adamIosHidesSpec && window.adamIosHidesSpec(key)) return;
    const option = document.createElement('option');
    option.value = key;
    option.textContent = specialtyName(key, readLang());
    leadInterestSelect.appendChild(option);
  });
  leadInterestSelect.value = keep;
}

/* ---------- قصص نجاح (قبل/بعد) في الصفحة الرئيسية ---------- */

export async function loadWelcomeStories() {
  let stories = [];
  try {
    const snapshot = await getDocs(query(
      collection(db, 'successStories'),
      where('active', '==', true),
      where('consentConfirmed', '==', true)
    ));
    stories = snapshot.docs.map(function (item) { return Object.assign({ id: item.id }, item.data()); });
  } catch (error) {
    stories = [];
  }

  welcomeStoriesGrid.innerHTML = '';

  if (!stories.length) {
    welcomeStoriesSection.classList.add('hidden');
    return;
  }

  welcomeStoriesSection.classList.remove('hidden');
  stories.forEach(function (story) {
    const card = document.createElement('div');
    card.className = 'story-card';

    const images = document.createElement('div');
    images.className = 'story-images';

    const beforeBox = document.createElement('div');
    const beforeImg = document.createElement('img');
    beforeImg.src = story.beforeImage;
    beforeImg.alt = '';
    beforeBox.appendChild(beforeImg);
    const beforeLabel = document.createElement('div');
    beforeLabel.className = 'story-image-label';
    beforeLabel.textContent = t('story_before_label');
    beforeBox.appendChild(beforeLabel);
    images.appendChild(beforeBox);

    const afterBox = document.createElement('div');
    const afterImg = document.createElement('img');
    afterImg.src = story.afterImage;
    afterImg.alt = '';
    afterBox.appendChild(afterImg);
    const afterLabel = document.createElement('div');
    afterLabel.className = 'story-image-label';
    afterLabel.textContent = t('story_after_label');
    afterBox.appendChild(afterLabel);
    images.appendChild(afterBox);

    card.appendChild(images);

    if (story.caption) {
      const caption = document.createElement('div');
      caption.className = 'story-caption';
      caption.textContent = story.caption;
      card.appendChild(caption);
    }

    welcomeStoriesGrid.appendChild(card);
  });
}

/* الصفحة الرئيسية: الهيرو والشريط وفريق التخصصات وإنشاء الحساب — في features/landing.js */
export function updateStickyCta() {
  if (!welcomeStickyCta || welcomeScreen.classList.contains('hidden')) return;
  const heroBtn = document.getElementById('hero2-start-btn');
  if (!heroBtn) return;
  const past = heroBtn.getBoundingClientRect().bottom < 0;
  /* في آخر الصفحة يظهر زرا «ابدأ مجانًا» و«جرّب دون حساب» نفسهما، فنخفي الشريط الثابت كي لا يغطيهما */
  const endBtn = document.getElementById('welcome-start-btn');
  const er = endBtn ? endBtn.getBoundingClientRect() : null;
  const endInView = !!(er && er.height && er.top < window.innerHeight && er.bottom > 0);
  welcomeStickyCta.classList.toggle('hidden', !past || endInView);
}

export function renderChoiceRows(container, keys, iconMap, labelFn, currentValue, onPick, opts) {
  if (!container) return;
  container.innerHTML = '';
  keys.forEach(function (key) {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'choice-row' + (currentValue === key ? ' selected' : '');
    row.setAttribute('data-key', key);

    const icon = document.createElement('span');
    icon.className = 'choice-icon';
    // الخرايط القديمة بتحط SVG جاهز، والجديدة بتحط اسم أيقونة من UI_ICONS
    const art = iconMap[key];
    if (typeof art === 'string' && art.charAt(0) === '<') icon.innerHTML = art;
    else if (UI_ICONS[art]) icon.appendChild(iconSvg(art, 'ui-icon'));
    else icon.textContent = art;
    row.appendChild(icon);

    const label = document.createElement('span');
    label.className = 'choice-label';
    label.textContent = labelFn(key);
    row.appendChild(label);

    const check = document.createElement('span');
    check.className = 'choice-check';
    check.innerHTML = getCHECK_ICON();
    row.appendChild(check);

    row.addEventListener('click', function () {
      onPick(key);
    });
    container.appendChild(row);
  });

  /* opts.grid: نفس القايمة بشكل مربعات آدم المتساوية */
  if (opts && opts.grid) applyOnbGrid(container, keys.length);
}

/* دائرة اختيار — بنفس فكرة دائرة أيام الأسبوع: حلقة من أيقونات دائرية
   تلف عشان اللي مختاره يبقى فوق، ومنتصف الدائرة بيعرض اسم المختار كامل */
export function renderChoiceDial(ringId, centerId, keys, iconMap, labelFn, currentValue, placeholder, onPick, radiusOverride) {
  const ring = document.getElementById(ringId);
  const center = document.getElementById(centerId);
  if (!ring || !center) return;

  const n = keys.length;
  const step = 360 / n;
  const selectedIndex = Math.max(0, keys.indexOf(currentValue));
  const ringRotation = -selectedIndex * step;
  const radius = radiusOverride || dialRadius();

  ring.innerHTML = '';
  ring.style.transform = 'rotate(' + ringRotation + 'deg)';

  keys.forEach(function (key, index) {
    const angle = index * step;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'dial-day';
    if (key === currentValue) button.classList.add('active');
    button.style.transform = 'rotate(' + angle + 'deg) translateY(-' + radius + 'px)';

    const iconSpan = document.createElement('span');
    iconSpan.innerHTML = iconMap[key];
    iconSpan.style.transform = 'rotate(' + (-(angle + ringRotation)) + 'deg)';
    button.appendChild(iconSpan);

    button.addEventListener('click', function () {
      onPick(key);
    });

    ring.appendChild(button);
  });

  if (currentValue) {
    center.innerHTML = '<span class="dial-center-icon">' + iconMap[currentValue] + '</span><span class="dc-day">' + labelFn(currentValue) + '</span>';
  } else {
    center.innerHTML = '<span class="dc-sub">' + placeholder + '</span>';
  }
}

const GENDER_KEYS = ['male', 'female'];

let GENDER_ICONS;
export function runAboutPage4() {
GENDER_ICONS = {
  /* صور آدم (ولد/بنت) بدل الأيقونة، من غير data-art عشان ما تتبدّلش مع النوع */
  male: '<img class="onb-art" src="adam-onb/level-beginner.webp" alt="" aria-hidden="true" decoding="async">',
  female: '<img class="onb-art" src="adam-onb/level-beginner-f.webp" alt="" aria-hidden="true" decoding="async">'
};
}

function genderName(key) {
  return t('gender_' + key);
}

export function renderGenderRows() {
  window.dispatchEvent(new CustomEvent('adam-art-gender', { detail: obGender.value === 'female' }));
  renderChoiceRows(obGenderRows, GENDER_KEYS, GENDER_ICONS, genderName, obGender.value, function (key) {
    obGender.value = key;
    renderGenderRows();
    /*
     * أهم سطرين هنا: لما يغيّر النوع، حاجات الإناث لازم تختفي
     * أو تظهر في نفس اللحظة. من غيرهم كان الراجل بيفضل شايف
     * سؤال الحمل لحد ما حاجة تانية تصادف تعيد الرسم
     */
    renderPregnancyBox();
    renderHealthChips();
    updateObProgress();
  });
}

export function fillGenderSelect() {
  const keep = obGender.value;
  obGender.innerHTML = '';
  const none = document.createElement('option');
  none.value = '';
  none.textContent = t('pick_gender');
  obGender.appendChild(none);
  GENDER_KEYS.forEach(function (key) {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = genderName(key);
    obGender.appendChild(option);
  });
  obGender.value = keep;
}
