/*
 * الصفحة الرئيسية: الهيرو والشريط وفريق التخصصات وإنشاء الحساب.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من initLanding().
 */
import { createUserWithEmailAndPassword } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { specBackdrop, teamFigureSvg } from './art.js?v=4';
import { greenHex } from './green.js?v=1';

let auth, t, fill, welcomeScreen, loginScreen, signupScreen, signupMessage, providerSpecialties, specialtiesHaveFlag, specialtyListName, problemText, showScreen, loginMessage, googleSignIn, iconSvg, IOS_APP, showSpecPage, ratingStatsFor;

export function initLanding(deps) {
  ({ auth, t, fill, welcomeScreen, loginScreen, signupScreen, signupMessage, providerSpecialties, specialtiesHaveFlag, specialtyListName, problemText, showScreen, loginMessage, googleSignIn, iconSvg, IOS_APP, showSpecPage, ratingStatsFor } = deps);

  HERO_SLIDES = [
    {
      icon: 'training', key: 'training', pillar: 'training', color: greenHex(), tagKey: 'role_coach',
      titleKey: 'hero_slide1_title', subKey: 'hero_slide1_sub',
      rowsKey: 'hero_slide1_rows', footKey: 'hero_slide1_foot', pct: 60
    },
    {
      icon: 'rehab', key: 'rehab', pillar: 'rehab', color: '#f97316', tagKey: 'role_rehab',
      titleKey: 'hero_slide2_title', subKey: 'hero_slide2_sub',
      rowsKey: 'hero_slide2_rows', footKey: 'hero_slide2_foot', pct: 40
    },
    {
      icon: 'apple', key: 'nutrition', pillar: 'nutrition', color: '#38bdf8', tagKey: 'role_nutrition',
      titleKey: 'hero_slide3_title', subKey: 'hero_slide3_sub',
      rowsKey: 'hero_slide3_rows', footKey: 'hero_slide3_foot', pct: 75
    },
    {
      icon: 'doctor_kit', key: 'medical', pillar: 'medical', color: '#a78bfa', tagKey: 'role_doctor',
      titleKey: 'hero_slide4_title', subKey: 'hero_slide4_sub',
      rowsKey: 'hero_slide4_rows', footKey: 'hero_slide4_foot', pct: 100
    },
    {
      icon: 'brain', key: 'psych', pillar: 'medical', color: '#f472b6', tagKey: 'role_psych',
      titleKey: 'hero_slide5_title', subKey: 'hero_slide5_sub',
      rowsKey: 'hero_slide5_rows', footKey: 'hero_slide5_foot', pct: 55
    },
    {
      icon: 'progress', key: 'progress', pillar: 'training', color: '#fbbf24', tagKey: 'role_progress',
      titleKey: 'hero_slide6_title', subKey: 'hero_slide6_sub',
      rowsKey: 'hero_slide6_rows', footKey: 'hero_slide6_foot', pct: 85
    }
  ].filter(function (item) { return !IOS_APP || item.pillar !== 'medical'; });
  BAND_NODES = [
    { key: 'training',  pillar: 'training',  color: greenHex(), labelKey: 'role_coach',
      art: '<rect x="1" y="8" width="4" height="8" rx="2"/><rect x="19" y="8" width="4" height="8" rx="2"/>'
         + '<rect x="5.5" y="5" width="4.5" height="14" rx="2.2"/><rect x="14" y="5" width="4.5" height="14" rx="2.2"/>'
         + '<rect x="9" y="10.4" width="6" height="3.2" rx="1.6"/>' },
    /*
     * كانت ركبة بدعامة، وفي الحجم الصغير كانت بتطلع شبه البرطمان.
     * بقت كتف: نص جسم وعليه حلقة منوّرة على الكتف — الحلقة هي اللي
     * بتقول "هذا المفصل هو محور الموضوع"، وبتتقري من نص نظرة
     */
    { key: 'rehab',     pillar: 'rehab',     color: '#f97316', labelKey: 'role_rehab',
      art: '<circle cx="8.6" cy="4.8" r="3.3"/>'
         + '<path d="M2 21.6c0-4.1 2.9-7.2 6.6-7.2s6.6 3.1 6.6 7.2z"/>'
         + '<circle cx="16.8" cy="15.2" r="6.2" fill="#0b1220"/>'
         + '<circle cx="16.8" cy="15.2" r="5"/>'
         + '<circle cx="16.8" cy="15.2" r="2.4" fill="#0b1220"/>' },
    { key: 'nutrition', pillar: 'nutrition', color: '#38bdf8', labelKey: 'role_nutrition',
      art: '<path d="M12 2a10 10 0 0 1 10 10h-10z"/><path d="M22 12a10 10 0 0 1-15.3 8.5L12 12z" opacity=".72"/>'
         + '<path d="M6.7 20.5A10 10 0 0 1 12 2v10z" opacity=".45"/><circle cx="12" cy="12" r="2.6" fill="#0b1220"/>' },
    { key: 'medical',   pillar: 'medical',   color: '#a78bfa', labelKey: 'role_doctor',
      art: '<path d="M6 2v6a4.2 4.2 0 0 0 8.4 0V2h2.6v6a6.8 6.8 0 0 1-5.5 6.7v2.1a3.2 3.2 0 0 0 6.4 0v-1.3h2.6v1.3a5.8 5.8 0 0 1-11.6 0v-2.1A6.8 6.8 0 0 1 3.4 8V2z"/>'
         + '<circle cx="19.3" cy="12.6" r="3.1"/>' },
    { key: 'psych',     pillar: 'medical',   color: '#f472b6', labelKey: 'role_psych',
      art: '<path d="M12 2a7.6 7.6 0 0 1 7.6 7.6c0 2.8-1.5 4.6-2.9 5.9-.9.9-1.5 1.6-1.5 2.8V20H8.8v-1.7c0-1.2-.6-1.9-1.5-2.8C5.9 14.2 4.4 12.4 4.4 9.6A7.6 7.6 0 0 1 12 2z"/>'
         + '<rect x="9" y="21" width="6" height="2.4" rx="1.2"/>'
         + '<path d="M8.4 9.6c1.6-2.6 3.2 2.6 4.8 0s3.2 2.6 4.8 0" stroke="#0b1220" stroke-width="1.8" fill="none"/>' },
    { key: 'progress',  pillar: 'training',  color: '#fbbf24', labelKey: 'role_progress',
      art: '<rect x="3" y="13" width="4.2" height="8.5" rx="1.6"/><rect x="9.9" y="9" width="4.2" height="12.5" rx="1.6"/>'
         + '<rect x="16.8" y="4.5" width="4.2" height="17" rx="1.6"/>' }
  ].filter(function (item) { return !IOS_APP || item.pillar !== 'medical'; });

  if (document.getElementById('hero2-start-btn')) {
    document.getElementById('hero2-start-btn').addEventListener('click', function () {
      showScreen(signupScreen);
    });
  }

  if (document.getElementById('hero2-demo-btn')) {
    document.getElementById('hero2-demo-btn').addEventListener('click', function () {
      const target = document.querySelector('.team-strip');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  /* زرار «لدي حساب بالفعل» في أول الصفحة بيفتح شاشة الدخول */
  if (document.getElementById('hero2-login-btn')) {
    document.getElementById('hero2-login-btn').addEventListener('click', function () {
      loginMessage.textContent = '';
      showScreen(loginScreen);
    });
  }

  wireReveal('lead-reveal-btn', 'welcome-lead-form');
  wireReveal('pa-reveal-btn', 'welcome-provider-apply-form');
  TEAM_FIGURES = [
    { key: 'coach',     c1: greenHex(), c2: 'var(--adam-green-dark)', labelKey: 'role_coach',     pillar: 'training', photo: 'assets/team/training.jpg' },
    { key: 'rehab',     c1: '#f97316', c2: '#c2410c', labelKey: 'role_rehab',     pillar: 'rehab', photo: 'assets/team/rehab.jpg' },
    { key: 'nutrition', c1: '#38bdf8', c2: '#0369a1', labelKey: 'role_nutrition', pillar: 'nutrition', photo: 'assets/team/nutrition.jpg' },
    { key: 'doctor',    c1: '#a78bfa', c2: '#6d28d9', labelKey: 'role_doctor',    pillar: 'medical', photo: 'assets/team/medical.jpg' },
    { key: 'psych',     c1: '#f472b6', c2: '#be185d', labelKey: 'role_psych',     pillar: 'medical', photo: 'assets/team/psych.jpg' }
  ].filter(function (item) { return !IOS_APP || item.pillar !== 'medical'; });
  orbitItems = TEAM_FIGURES.slice();

  renderTeamStrip();

  setupReveal();

  renderHeroBand();
  startHeroRotation();

  document.getElementById('login-back-welcome-btn').addEventListener('click', function () {
    showScreen(welcomeScreen);
  });

  document.getElementById('signup-back-welcome-btn').addEventListener('click', function () {
    showScreen(welcomeScreen);
  });

  document.getElementById('signup-google-btn').addEventListener('click', function () { googleSignIn(signupMessage); });

  document.getElementById('signup-btn').addEventListener('click', async function () {
    const emailInput = document.getElementById('signup-email');
    const passwordInput = document.getElementById('signup-password');
    const password2Input = document.getElementById('signup-password2');

    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;
    const password2 = password2Input.value;

    if (!email || !password) {
      signupMessage.textContent = t('need_signup_fields');
      return;
    }
    if (password !== password2) {
      signupMessage.textContent = t('passwords_mismatch');
      return;
    }
    if (password.length < 8) {
      signupMessage.textContent = t('wc_pw_short');
      return;
    }

    signupMessage.textContent = t('creating_account');
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      emailInput.value = '';
      passwordInput.value = '';
      password2Input.value = '';
      signupMessage.textContent = '';
      // onAuthStateChanged هيتكفل بعد كده بتحويله لشاشة البيانات
    } catch (error) {
      if (error.code === 'auth/weak-password') {
        signupMessage.textContent = t('weak_password');
      } else if (error.code === 'auth/email-already-in-use') {
        signupMessage.textContent = t('email_in_use');
      } else {
        signupMessage.textContent = problemText(error);
      }
    }
  });
}

/* ============ الصفحة الرئيسية: الواجهة الجديدة ============ */
/*
 * الصفحة كانت ٤.٨ شاشة موبايل و٥٣٠ كلمة — الزائر كان بيقرا مجهود قبل
 * ما يشوف حاجة. دلوقتي أول شاشة فيها موبايل بيعرض شكل البرنامج
 * الحقيقي وهو بيتحرك، والفورمات الطويلة اتخبّت ورا زراير.
 */

/* شاشة الموبايل اللي في الهيرو — بتلف على ٣ أمثلة حقيقية من التطبيق */
let HERO_SLIDES;

let heroSlideIndex = 0;
let heroSlideTimer = null;

/*
 * ============ الشريط العريض ============
 * ست محطات بعدد شاشات الموبايل. الأيقونات مصمتة (filled) مش خطوط
 * رفيعة — بتبان أقوى بكتير في الحجم الصغير. ومع كل محطة فيه خلفية
 * بطابعها: ألياف عضلية للتدريب، نبض للطب، موجات للنفسي... إلخ.
 */
let BAND_NODES;

/* بيغيّر خلفية الهيرو حسب التخصص النشط */
function setHeroBackdrop(key, color) {
  const layer = document.getElementById('hero-bg');
  if (!layer) return;
  layer.innerHTML = '<svg width="100%" height="100%" aria-hidden="true">'
    + '<defs>' + specBackdrop(key, color) + '</defs>'
    + '<rect width="100%" height="100%" fill="url(#bgpat)"/>'
    + '</svg>';
  layer.classList.remove('hero-bg-in');
  void layer.offsetWidth;
  layer.classList.add('hero-bg-in');
}

/* صور شخصية ADAM لكل تخصص، والمتابعة كمان بقت صورة بدل الأيقونة */
const BAND_PHOTOS = {
  training: 'assets/team/training.jpg',
  rehab: 'assets/team/rehab.jpg',
  nutrition: 'assets/team/nutrition.jpg',
  medical: 'assets/team/medical.jpg',
  psych: 'assets/team/psych.jpg',
  progress: 'assets/team/progress.jpg'
};

export function renderHeroBand() {
  const root = document.getElementById('hero-band');
  if (!root) return;

  const W = 600;   // إحداثيات داخلية — الـSVG بيتمدد على عرض الشاشة
  const H = 118;
  const n = BAND_NODES.length;
  const step = W / n;
  const xs = BAND_NODES.map(function (_, i) { return step * (i + 0.5); });
  const yTop = 46;
  const yDip = 64;

  // مسار متموّج بيعدّي على النقط الأربعة
  let d = 'M0 ' + yDip;
  xs.forEach(function (x, i) {
    const prevX = i === 0 ? 0 : xs[i - 1];
    const cx = (prevX + x) / 2;
    d += ' Q' + cx + ' ' + (i % 2 ? yTop - 14 : yDip + 14) + ' ' + x + ' ' + yTop;
  });
  d += ' Q' + ((xs[n - 1] + W) / 2) + ' ' + (yTop - 12) + ' ' + W + ' ' + yDip;

  let svg = '<svg class="hero-band-svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">'
    + '<defs><linearGradient id="bandGrad" x1="0" y1="0" x2="1" y2="0">';
  BAND_NODES.forEach(function (node, i) {
    svg += '<stop offset="' + (i / (n - 1)) + '" stop-color="' + node.color + '"/>';
  });
  svg += '</linearGradient></defs>'
    + '<path d="' + d + '" fill="none" stroke="url(#bandGrad)" stroke-width="2.5" opacity="0.5" '
    +   'stroke-linecap="round" stroke-dasharray="7 6"/>'
    + '<path id="band-track" d="' + d + '" fill="none" stroke="none"/>'
    + '<circle r="5" fill="#fff" opacity="0.95">'
    +   '<animateMotion dur="9s" repeatCount="indefinite" path="' + d + '"/>'
    + '</circle>'
    + '</svg>';

  // النقط نفسها HTML عشان النص يفضل مقروء ومايتمططش مع الـSVG
  let nodes = '<div class="hero-band-nodes">';
  BAND_NODES.forEach(function (node) {
    nodes += '<button type="button" class="band-node" data-pillar="' + node.pillar
      + '" data-key="' + node.key + '">'
      +   '<span class="band-dot' + (BAND_PHOTOS[node.key] ? ' band-dot-photo' : '') + '" style="background:' + node.color + '22;border-color:' + node.color + '66">'
      +     (BAND_PHOTOS[node.key]
              ? '<img src="' + BAND_PHOTOS[node.key] + '" alt="" draggable="false">'
              : '<svg viewBox="0 0 24 24" fill="' + node.color + '" '
                + 'stroke-linecap="round" stroke-linejoin="round">' + node.art + '</svg>')
      +   '</span>'
      +   '<span class="band-label">' + t(node.labelKey) + '</span>'
      + '</button>';
  });
  nodes += '</div>';

  root.innerHTML = svg + nodes;

  /*
   * أول ما الشريط يتبني، بننوّر المحطة اللي اللوحة واقفة عليها.
   * من غير السطر ده، أول عرض للصفحة بيبقى فيه لوحة ملوّنة ومحطة
   * مطفية — لأن اللوحة بترسم قبل ما الشريط يتبني
   */
  const current = HERO_SLIDES[heroSlideIndex % HERO_SLIDES.length];
  root.querySelectorAll('.band-node').forEach(function (node) {
    node.classList.toggle('band-node-on', node.getAttribute('data-key') === current.key);
  });
  setHeroBackdrop(current.key, current.color);

  // الضغط على أي جزء بيوَدّي على صفحته تحت
  root.querySelectorAll('.band-node').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const pillar = btn.getAttribute('data-pillar');
      const stationKey = btn.getAttribute('data-key');
      // كل محطة ليها شاشتها بالظبط (نفس الترتيب)، فالربط بالمفتاح
      // أدق من الربط بالعمود — التخصصات الطبية بتشترك في نفس العمود
      const slideIndex = BAND_NODES.map(function (s) { return s.key; }).indexOf(stationKey);
      if (slideIndex !== -1) {
        heroSlideIndex = slideIndex;
        renderHeroSlide();
        startHeroRotation();   // بيصفّر المؤقّت فاختيارك مايتغيّرش فورًا
      }
      /*
       * الكاروسيل تحت بيلف لوحده وبيغيّر الصفحة كل 3 ثواني — لو
       * سيبناه، اختيار الزائر كان هيتلغي بعد لحظة. فبنلفّه هو كمان
       * على نفس التخصص، وده بيصفّر مؤقّته
       */
      const orbitTarget = orbitItems.map(function (f) { return f.pillar; }).indexOf(pillar);
      if (orbitTarget !== -1) goToOrbit(orbitTarget);
      else showSpecPage(pillar);
    });
  });
}

export function renderHeroSlide() {
  const rowsBox = document.getElementById('hp-rows');
  if (!rowsBox) return;

  const slide = HERO_SLIDES[heroSlideIndex % HERO_SLIDES.length];
  const avatar = document.getElementById('hp-avatar');
  const name = document.getElementById('hp-name');
  const sub = document.getElementById('hp-sub');
  const foot = document.getElementById('hp-foot');
  const fill = document.getElementById('hp-bar-fill');

  if (avatar) { avatar.innerHTML = ''; avatar.appendChild(iconSvg(slide.icon, 'ui-icon')); }
  if (name) name.textContent = t(slide.titleKey);
  if (sub) sub.textContent = t(slide.subKey);
  if (foot) foot.textContent = t(slide.footKey);
  if (fill) {
    fill.style.width = slide.pct + '%';
    fill.style.background = 'linear-gradient(90deg, ' + slide.color + ', ' + slide.color + 'aa)';
  }

  const tag = document.getElementById('hero-live-tag');
  if (tag) {
    tag.textContent = t(slide.tagKey);
    tag.style.color = slide.color;
    tag.style.background = slide.color + '1f';
    tag.style.borderColor = slide.color + '55';
  }

  const phone = document.getElementById('hero2-phone');
  if (phone) {
    phone.style.borderColor = slide.color + '66';
    phone.classList.remove('hero-live-in');
    // إعادة تشغيل الأنيميشن عشان كل تبديل يبان
    void phone.offsetWidth;
    phone.classList.add('hero-live-in');
  }

  // المحطة المقابلة في الشريط بتنوّر مع الشاشة، والخلفية بتتغيّر معاها
  document.querySelectorAll('.band-node').forEach(function (node) {
    node.classList.toggle('band-node-on', node.getAttribute('data-key') === slide.key);
  });
  setHeroBackdrop(slide.key, slide.color);

  rowsBox.innerHTML = '';
  t(slide.rowsKey).split('|').forEach(function (line, index) {
    const row = document.createElement('div');
    row.className = 'hp-row' + (index < 3 ? ' hp-row-done' : '');
    row.style.animationDelay = (index * 0.07) + 's';

    const tick = document.createElement('span');
    tick.className = 'hp-tick';
    tick.innerHTML = '';
  if (index < 3) tick.appendChild(iconSvg('check', 'ui-icon'));
    row.appendChild(tick);

    const label = document.createElement('span');
    label.textContent = line.trim();
    row.appendChild(label);

    rowsBox.appendChild(row);
  });
}

function startHeroRotation() {
  if (heroSlideTimer) clearInterval(heroSlideTimer);
  renderHeroSlide();
  heroSlideTimer = setInterval(function () {
    // بنوقف اللف لو الصفحة مش ظاهرة عشان مانستهلكش من غير داعي
    if (welcomeScreen.classList.contains('hidden')) return;
    heroSlideIndex++;
    renderHeroSlide();
  }, 3200);
}

/* الفورمات الطويلة بتتفتح بالضغط بس — كانت بتاخد ١٣٠٠ بكسل من الصفحة */
function wireReveal(buttonId, formId) {
  const button = document.getElementById(buttonId);
  const form = document.getElementById(formId);
  if (!button || !form) return;
  button.addEventListener('click', function () {
    const open = !form.classList.contains('hidden');
    form.classList.toggle('hidden', open);
    button.classList.toggle('reveal-open', !open);
    if (!open) form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
}

/*
 * ============ شخصيات الفريق (رسم SVG) ============
 * كل تخصص ليه شخصية مرسومة بلونه: رأس وكتف بسيطين + شارة صغيرة
 * فيها أداة التخصص. رسم مجرّد بالكامل — مش صورة حد ولا بيدّعي كده،
 * والمكتوب تحته اسم الدور مش اسم شخص.
 * كله SVG جوه الصفحة، يعني مفيش أي ملف بيتحمّل من النت.
 */
/* صور شخصية ADAM لكل تخصص في قسم «فريق كامل وراك» */
let TEAM_FIGURES;

/*
 * ============ الكاروسيل الدائري ============
 * الشخصيات الخمسة بتتوزّع على دايرة بيضاوية وبتلف لوحدها كل 3 ثواني.
 * اللي قدام بتكبر ويظهر وراها كشاف بلونها، وتحتها سطر واحد بيقول
 * التخصص ده بيعمل إيه. الباقي بيصغر ويبهت في الخلفية.
 * الضغط على أي واحدة بيلفّها لقدام، والضغط تاني بيوَدّي على شغلها.
 * ولو الزائر مفعّل "تقليل الحركة" في نظامه، اللف بيقف ويختار بإيده.
 */
const ORBIT_RX = 124;   // نص عرض الدايرة
const ORBIT_RY = 32;    // نص ارتفاعها — بيضاوية عشان تدّي إحساس عمق
let orbitIndex = 0;
let orbitTimer = null;

function prefersReducedMotion() {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (error) {
    return false;
  }
}

function orbitFrontIndex() {
  const n = orbitItems.length;
  return ((orbitIndex % n) + n) % n;
}

function layoutOrbit() {
  const stage = document.getElementById('orbit-stage');
  if (!stage) return;

  const count = orbitItems.length;
  const step = (2 * Math.PI) / count;
  const front = orbitFrontIndex();

  stage.querySelectorAll('.orbit-fig').forEach(function (cell, i) {
    const angle = (i - orbitIndex) * step + Math.PI / 2;
    const x = Math.cos(angle) * ORBIT_RX;
    const y = Math.sin(angle) * ORBIT_RY;
    // كل ما العنصر يقرب من قدام كل ما كبر ووضح
    const depth = (Math.sin(angle) + 1) / 2;
    /*
     * اللي ورا بيصغر ويبهت ويتعمّي شوية — التعمية (blur) هي اللي
     * بتدي الإحساس إنه بعيد فعلاً بدل ما يبان مزاحم على اللي قدام
     */
    const scale = 0.4 + depth * 0.72;
    const blur = (1 - depth) * 2.4;

    cell.style.transform = 'translate(-50%, -50%) translate(' + x + 'px, ' + y + 'px) scale(' + scale + ')';
    cell.style.opacity = String(0.22 + depth * 0.78);
    cell.style.filter = blur > 0.15 ? 'blur(' + blur.toFixed(2) + 'px)' : 'none';
    cell.style.zIndex = String(Math.round(depth * 100));
    cell.classList.toggle('orbit-front', i === front);
  });

  const figure = orbitItems[front];

  const glow = document.getElementById('orbit-glow');
  if (glow) {
    glow.style.background = 'radial-gradient(circle, ' + figure.c1 + '55 0%, '
      + figure.c1 + '18 45%, transparent 72%)';
  }

  if (figure.pillar) showSpecPage(figure.pillar);

  const role = document.getElementById('orbit-role');
  const line = document.getElementById('orbit-line');
  if (role) {
    role.textContent = figure.name || t(figure.labelKey);
    role.style.color = figure.c1;
  }
  if (line) {
    line.textContent = figure.name
      ? (figure.roleText + (figure.line ? ' · ' + figure.line : ''))
      : (figure.line || t(figure.key + '_does'));
  }

  const dots = document.getElementById('orbit-dots');
  if (dots) {
    dots.querySelectorAll('.orbit-dot').forEach(function (dot, i) {
      const active = i === front;
      dot.classList.toggle('active', active);
      dot.style.background = active ? orbitItems[i].c1 : '';
    });
  }
}

function restartOrbitTimer() {
  if (orbitTimer) clearInterval(orbitTimer);
  if (prefersReducedMotion()) return;
  orbitTimer = setInterval(function () {
    // بتقف وهي برا الشاشة عشان ماتستهلكش من غير داعي
    if (welcomeScreen.classList.contains('hidden')) return;
    orbitIndex++;
    layoutOrbit();
  }, 3000);
}

function goToOrbit(index) {
  orbitIndex = index;
  layoutOrbit();
  restartOrbitTimer();
}

/*
 * الكاروسيل بيعرض فريقك الحقيقي أول ما يبقى فيه متخصصين — بصورهم
 * وأسمائهم وتخصصاتهم. لحد ما ده يحصل، بيعرض المشاهد المرسومة
 * كتعبير عن التخصصات. يعني نفس المكان بيترقّى لوحده.
 */
const SPEC_COLORS = {
  coach:           { c1: greenHex(), c2: 'var(--adam-green-dark)', scene: 'coach' },
  rehab:           { c1: '#f97316', c2: '#c2410c', scene: 'rehab' },
  physio:          { c1: '#fb923c', c2: '#9a3412', scene: 'rehab' },
  nutritionist:    { c1: '#38bdf8', c2: '#0369a1', scene: 'nutrition' },
  ortho:           { c1: '#a78bfa', c2: '#6d28d9', scene: 'doctor' },
  sports_medicine: { c1: '#818cf8', c2: '#4338ca', scene: 'doctor' },
  radiology:       { c1: '#c084fc', c2: '#7e22ce', scene: 'doctor' },
  obgyn:           { c1: '#f9a8d4', c2: '#be185d', scene: 'doctor' },
  pharmacist:      { c1: '#2dd4bf', c2: '#0f766e', scene: 'doctor' },
  massage:         { c1: '#fbbf24', c2: '#b45309', scene: 'rehab' },
  psychologist:    { c1: '#f472b6', c2: '#be185d', scene: 'psych' }
};

let orbitItems;

/* بيحوّل متخصص حقيقي لبطاقة في الكاروسيل */
function providerToOrbitItem(provider) {
  const specs = providerSpecialties(provider);
  const main = specs[0] || 'coach';
  const colors = SPEC_COLORS[main] || SPEC_COLORS.coach;
  const stats = (typeof ratingStatsFor === 'function') ? ratingStatsFor(provider.email) : { avg: 0, count: 0 };
  return {
    key: colors.scene,
    c1: colors.c1,
    c2: colors.c2,
    photo: provider.photo || '',
    name: provider.name,
    roleText: specialtyListName(specs),
    line: stats.count
      ? fill('orbit_rating_line', { avg: stats.avg.toFixed(1), n: stats.count })
      : t(colors.scene + '_does'),
    pillar: specs.indexOf('nutritionist') !== -1 ? 'nutrition'
          : (specialtiesHaveFlag(specs, 'medical') ? 'medical'
          : (specs.indexOf('rehab') !== -1 ? 'rehab' : 'training'))
  };
}

const ORBIT_REAL_TEAM_MIN = 10;

export function setOrbitToProviders(providers) {
  /*
   * الرسم بيفضل هو المعروض لحد ما يبقى فيه 10 متخصصين أو أكتر.
   * قبل كده، خمس مشاهد بتغطي كل التخصصات أصدق من عرض متخصص
   * أو اتنين وكأنهم "الفريق الكامل".
   */
  if (providers && window.adamIosHidesProvider) {
    providers = providers.filter(function (p) { return !window.adamIosHidesProvider(providerSpecialties(p)); });
  }
  if (!providers || providers.length < ORBIT_REAL_TEAM_MIN) return false;
  orbitItems = providers.slice(0, 8).map(providerToOrbitItem);
  orbitIndex = 0;
  renderTeamStrip();
  return true;
}

export function renderTeamStrip() {
  const stage = document.getElementById('orbit-stage');
  const dots = document.getElementById('orbit-dots');
  if (!stage) return;

  stage.innerHTML = '';
  if (dots) dots.innerHTML = '';

  orbitItems.forEach(function (figure, index) {
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'orbit-fig';
    cell.innerHTML = teamFigureSvg(figure);
    cell.setAttribute('aria-label', figure.name || t(figure.labelKey));

    cell.addEventListener('click', function () {
      // الصفحة اللي تحت بتتقلب على التخصص ده فورًا — من غير سكرول،
      // لأنها ظاهرة تحته على طول
      goToOrbit(index);
    });

    stage.appendChild(cell);

    if (dots) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'orbit-dot';
      dot.setAttribute('aria-label', figure.name || t(figure.labelKey));
      dot.addEventListener('click', function () { goToOrbit(index); });
      dots.appendChild(dot);
    }
  });

  layoutOrbit();
  restartOrbitTimer();
}

/*
 * ============ ظهور متدرّج وقت التمرير ============
 * العناصر بتطلع واحدة ورا التانية أول ما توصل للشاشة بدل ما تكون
 * كلها ظاهرة من الأول. بيدّي إحساس إن الصفحة حيّة من غير أي كلام
 * زيادة. ولو الزائر مقفّل الحركة في نظامه، كل حاجة بتظهر عادي.
 */
function setupReveal() {
  const targets = document.querySelectorAll(
    '.welcome-audience-card, .welcome-faq-item, .welcome-step'
  );
  if (!targets.length) return;

  if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
    targets.forEach(function (el) { el.classList.add('revealed'); });
    return;
  }

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const order = el.parentElement
        ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.transitionDelay = Math.min(order, 5) * 0.08 + 's';
      el.classList.add('revealed');
      observer.unobserve(el);
    });
  }, { threshold: 0.15 });

  targets.forEach(function (el) {
    el.classList.add('reveal-me');
    observer.observe(el);
  });
}
