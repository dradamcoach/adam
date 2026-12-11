/*
 * شاشة اختيار نوع الحساب — أول ما الزائر الجديد يفتح الموقع.
 * عميل → شاشة إنشاء الحساب الموجودة.
 * متخصص → يختار تخصصه (أو أكتر) → طلب في providerApplications (المدير بيوافق).
 * شركة (جيم / نادي / متجر) → بياناتها → طلب في providerApplications بنوع company_*
 *   (الموافقة عليه في لوحة المدير مابتديش صلاحيات متخصص).
 * التصميم مأخوذ من خطوة «نوع الحساب» في شاشات v6.
 * لو الزائر اختار مرة، مابنرجعش نسأله (adam-acct-type في localStorage).
 * ?pick=1 في الرابط بيظهرها تاني للتجربة.
 */
import { getApps, getApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { getFirestore, doc, setDoc } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { SPECIALTIES, specialtyIconSvg } from './providers.js';

const SEEN_KEY = 'adam-acct-type';

const TX = {
  ar: {
    kicker: 'مرحبًا بك في ADAM',
    step: 'الخطوة {n} من {m}',
    role_h: 'اختر نوع حسابك',
    role_s: 'نعرض لك ما يناسبك من البداية.',
    role_client: 'عميل', role_client_d: 'أريد برنامج تدريب وتغذية من متخصص',
    role_specialist: 'متخصص', role_specialist_d: 'مدرب أو أخصائي أو طبيب، وأتابع عملائي',
    role_company: 'شركة', role_company_d: 'جيم أو نادٍ رياضي أو متجر',
    spec_h: 'ما تخصصك؟',
    spec_s: 'يمكنك اختيار أكثر من تخصص.',
    comp_h: 'ما نوع شركتك؟',
    comp_s: 'اختر ما يصف نشاطك.',
    comp_gym: 'جيم', comp_gym_d: 'صالة لياقة بدنية',
    comp_club: 'نادٍ رياضي', comp_club_d: 'نادٍ أو فريق رياضي',
    comp_store: 'متجر', comp_store_d: 'مكملات أو أدوات أو ملابس رياضية',
    form_spec_h: 'بياناتك',
    form_spec_s: 'سنراجع طلبك، وتُفعَّل صلاحيات المتخصص بعد الموافقة.',
    form_comp_h: 'بيانات الشركة',
    form_comp_s: 'سنراجع الطلب ونتواصل معك بعد الموافقة.',
    f_name: 'الاسم بالكامل',
    f_email: 'البريد الإلكتروني',
    f_contact: 'رقم الهاتف أو واتساب',
    f_about: 'نبذة عنك وعن خبرتك (اختياري)',
    f_place: 'اسم المكان أو المتجر',
    f_owner: 'اسم المسؤول',
    f_address: 'المدينة والعنوان',
    f_services: 'الخدمات أو المنتجات (اختياري)',
    next: 'التالي',
    send: 'أرسل الطلب',
    sending: 'جارٍ الإرسال…',
    back: 'رجوع',
    have_account: 'لدي حساب بالفعل، تسجيل الدخول',
    browse: 'تصفح الموقع أولًا',
    need_fields: 'أكمل الحقول المطلوبة',
    bad_email: 'اكتب بريدًا إلكترونيًا صحيحًا',
    failed: 'تعذّر إرسال الطلب، حاول مرة أخرى.',
    done_h: 'وصل طلبك',
    done_s: 'سنراجعه ونتواصل معك قريبًا على البريد أو الهاتف الذي كتبته.',
    done_btn: 'تصفح الموقع',
    owner: 'المسؤول',
    lang: 'EN'
  },
  en: {
    kicker: 'Welcome to ADAM',
    step: 'Step {n} of {m}',
    role_h: 'Choose your account type',
    role_s: 'We show you what fits you from the start.',
    role_client: 'Client', role_client_d: 'I want a training and nutrition plan from a specialist',
    role_specialist: 'Specialist', role_specialist_d: 'Coach, specialist or doctor who follows clients',
    role_company: 'Company', role_company_d: 'Gym, sports club or store',
    spec_h: 'What is your specialty?',
    spec_s: 'You can pick more than one.',
    comp_h: 'What kind of company?',
    comp_s: 'Pick what describes your business.',
    comp_gym: 'Gym', comp_gym_d: 'Fitness facility',
    comp_club: 'Sports club', comp_club_d: 'Club or sports team',
    comp_store: 'Store', comp_store_d: 'Supplements, equipment or sportswear',
    form_spec_h: 'Your details',
    form_spec_s: 'We review your application; specialist access starts after approval.',
    form_comp_h: 'Company details',
    form_comp_s: 'We review the request and contact you after approval.',
    f_name: 'Full name',
    f_email: 'Email',
    f_contact: 'Phone or WhatsApp',
    f_about: 'About you and your experience (optional)',
    f_place: 'Place or store name',
    f_owner: 'Contact person',
    f_address: 'City and address',
    f_services: 'Services or products (optional)',
    next: 'Next',
    send: 'Send request',
    sending: 'Sending…',
    back: 'Back',
    have_account: 'I already have an account, log in',
    browse: 'Browse the site first',
    need_fields: 'Fill in the required fields',
    bad_email: 'Enter a valid email',
    failed: 'Could not send the request, please try again.',
    done_h: 'Request received',
    done_s: 'We will review it and contact you soon by the email or phone you entered.',
    done_btn: 'Browse the site',
    owner: 'Contact',
    lang: 'العربية'
  }
};

const ICONS = {
  client: '<circle cx="12" cy="7.5" r="3.5"></circle><path d="M5 20c.8-3.8 3.5-6 7-6s6.2 2.2 7 6"></path>',
  specialist: '<rect x="4" y="5" width="16" height="15" rx="2"></rect><path d="M9 5V3.5h6V5"></path><line x1="12" y1="9.5" x2="12" y2="15.5"></line><line x1="9" y1="12.5" x2="15" y2="12.5"></line>',
  company: '<path d="M4 20V8l8-4 8 4v12"></path><line x1="2.5" y1="20" x2="21.5" y2="20"></line><rect x="9.5" y="13" width="5" height="7"></rect><line x1="8" y1="9.5" x2="8" y2="9.6"></line><line x1="16" y1="9.5" x2="16" y2="9.6"></line>',
  gym: '<rect x="2" y="9" width="3" height="6" rx="1"></rect><rect x="19" y="9" width="3" height="6" rx="1"></rect><line x1="5" y1="12" x2="19" y2="12"></line><rect x="6" y="7" width="2.5" height="10" rx="1"></rect><rect x="15.5" y="7" width="2.5" height="10" rx="1"></rect>',
  club: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"></path><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4"></path><line x1="12" y1="13" x2="12" y2="17"></line><path d="M8.5 20h7l-.8-3h-5.4z"></path>',
  store: '<path d="M4 9l1.5-5h13L20 9"></path><path d="M4 9h16v1.5a2.7 2.7 0 0 1-5.3 0 2.7 2.7 0 0 1-5.4 0 2.7 2.7 0 0 1-5.3 0z"></path><path d="M5.5 12.5V20h13v-7.5"></path><rect x="10" y="15" width="4" height="5"></rect>',
  back: '<polyline points="9 6 15 12 9 18"></polyline>'
};

function svg(inner) {
  return '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>';
}

function lang() {
  const l = document.documentElement.lang || localStorage.getItem('adam-lang') || 'ar';
  return l === 'en' ? 'en' : 'ar';
}

function T(key, vars) {
  let s = (TX[lang()] && TX[lang()][key]) || TX.ar[key] || key;
  if (vars) Object.keys(vars).forEach(function (k) { s = s.replace('{' + k + '}', vars[k]); });
  return s;
}

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

const st = { step: 'role', role: '', specs: [], comp: '', form: {}, msg: '', busy: false };
let root = null;

function seen() {
  try { return !!localStorage.getItem(SEEN_KEY); } catch (e) { return false; }
}
function markSeen(v) {
  try { localStorage.setItem(SEEN_KEY, v); } catch (e) { /* وضع التصفح الخاص */ }
}

function stepInfo() {
  // الترقيم: العميل خطوة واحدة، المتخصص والشركة 3 خطوات
  if (st.step === 'role') return { n: 1, m: st.role && st.role !== 'client' ? 3 : 1 };
  if (st.step === 'spec' || st.step === 'comp') return { n: 2, m: 3 };
  return { n: 3, m: 3 };
}

function choice(group, val, title, desc, iconInner, on) {
  return '<button type="button" class="at-choice' + (on ? ' on' : '') + '" data-at-group="' + group + '" data-val="' + esc(val) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
    '<span class="at-choice-icon">' + iconInner + '</span>' +
    '<span class="at-choice-text"><b>' + esc(title) + '</b>' + (desc ? '<small>' + esc(desc) + '</small>' : '') + '</span>' +
    '</button>';
}

function field(id, label, type, required, multiline) {
  const v = esc(st.form[id] || '');
  const input = multiline
    ? '<textarea class="at-input" id="at-' + id + '" data-at-field="' + id + '" rows="3" maxlength="600">' + v + '</textarea>'
    : '<input class="at-input" id="at-' + id + '" data-at-field="' + id + '" type="' + type + '" value="' + v + '" maxlength="' + (type === 'email' ? 160 : 120) + '"' + (type === 'email' ? ' autocomplete="email" dir="ltr"' : '') + (type === 'tel' ? ' autocomplete="tel" dir="ltr"' : '') + '>';
  return '<label class="at-field" for="at-' + id + '"><span>' + esc(label) + (required ? ' *' : '') + '</span>' + input + '</label>';
}

function body() {
  if (st.step === 'role') {
    return '<h1 class="at-h1">' + esc(T('role_h')) + '</h1><p class="at-sub">' + esc(T('role_s')) + '</p>' +
      '<div class="at-choices">' +
      choice('role', 'client', T('role_client'), T('role_client_d'), svg(ICONS.client), st.role === 'client') +
      choice('role', 'specialist', T('role_specialist'), T('role_specialist_d'), svg(ICONS.specialist), st.role === 'specialist') +
      choice('role', 'company', T('role_company'), T('role_company_d'), svg(ICONS.company), st.role === 'company') +
      '</div>';
  }
  if (st.step === 'spec') {
    return '<h1 class="at-h1">' + esc(T('spec_h')) + '</h1><p class="at-sub">' + esc(T('spec_s')) + '</p>' +
      '<div class="at-choices at-grid">' + Object.keys(SPECIALTIES).map(function (k) {
        return choice('spec', k, SPECIALTIES[k][lang()] || SPECIALTIES[k].ar, '', specialtyIconSvg(k), st.specs.indexOf(k) !== -1);
      }).join('') + '</div>';
  }
  if (st.step === 'comp') {
    return '<h1 class="at-h1">' + esc(T('comp_h')) + '</h1><p class="at-sub">' + esc(T('comp_s')) + '</p>' +
      '<div class="at-choices">' +
      ['gym', 'club', 'store'].map(function (k) {
        return choice('comp', k, T('comp_' + k), T('comp_' + k + '_d'), svg(ICONS[k]), st.comp === k);
      }).join('') + '</div>';
  }
  if (st.step === 'form') {
    if (st.role === 'specialist') {
      return '<h1 class="at-h1">' + esc(T('form_spec_h')) + '</h1><p class="at-sub">' + esc(T('form_spec_s')) + '</p>' +
        '<div class="at-fields">' + field('name', T('f_name'), 'text', true) + field('email', T('f_email'), 'email', true) +
        field('contact', T('f_contact'), 'tel', true) + field('about', T('f_about'), 'text', false, true) + '</div>';
    }
    return '<h1 class="at-h1">' + esc(T('form_comp_h')) + '</h1><p class="at-sub">' + esc(T('form_comp_s')) + '</p>' +
      '<div class="at-fields">' + field('place', T('f_place'), 'text', true) + field('owner', T('f_owner'), 'text', true) +
      field('email', T('f_email'), 'email', true) + field('contact', T('f_contact'), 'tel', true) +
      field('address', T('f_address'), 'text', true) + field('services', T('f_services'), 'text', false, true) + '</div>';
  }
  // done
  return '<div class="at-done"><span class="at-done-icon">' + svg('<polyline points="5 12.5 10 17.5 19 7"></polyline>') + '</span>' +
    '<h1 class="at-h1">' + esc(T('done_h')) + '</h1><p class="at-sub">' + esc(T('done_s')) + '</p></div>';
}

function canNext() {
  if (st.step === 'role') return !!st.role;
  if (st.step === 'spec') return st.specs.length > 0;
  if (st.step === 'comp') return !!st.comp;
  return true;
}

function render() {
  if (!root) return;
  const info = stepInfo();
  const done = st.step === 'done';
  let bars = '';
  for (let i = 1; i <= info.m; i++) bars += '<i class="' + (i <= info.n ? 'on' : '') + '"></i>';
  const nextLabel = done ? T('done_btn') : (st.step === 'form' ? (st.busy ? T('sending') : T('send')) : T('next'));
  root.innerHTML =
    '<div class="at-panel" role="dialog" aria-modal="true" aria-labelledby="at-title">' +
      '<div class="at-top">' +
        (st.step !== 'role' && !done ? '<button type="button" class="at-back" data-at-act="back" aria-label="' + esc(T('back')) + '">' + svg(ICONS.back) + '</button>' : '<span class="at-back-space"></span>') +
        (done ? '<span></span>' : '<span class="at-stepno">' + esc(T('step', { n: info.n, m: info.m })) + '</span>') +
        '<button type="button" class="at-lang" data-at-act="lang">' + esc(T('lang')) + '</button>' +
      '</div>' +
      (done ? '' : '<div class="at-progress">' + bars + '</div>') +
      '<div class="at-body" id="at-title-wrap"><span class="at-kicker">' + esc(T('kicker')) + '</span>' + body().replace('<h1 class="at-h1">', '<h1 class="at-h1" id="at-title">') + '</div>' +
      '<div class="at-foot">' +
        '<p class="at-msg" aria-live="polite">' + esc(st.msg) + '</p>' +
        '<button type="button" class="at-btn" data-at-act="next"' + (canNext() && !st.busy ? '' : ' disabled') + '>' + esc(nextLabel) + '</button>' +
        (st.step === 'role' ? '<button type="button" class="at-link" data-at-act="login">' + esc(T('have_account')) + '</button>' +
          '<button type="button" class="at-link at-link-quiet" data-at-act="browse">' + esc(T('browse')) + '</button>' : '') +
      '</div>' +
    '</div>';
}

function readForm() {
  root.querySelectorAll('[data-at-field]').forEach(function (el) { st.form[el.getAttribute('data-at-field')] = el.value; });
}

function close() {
  if (!root) return;
  root.remove();
  root = null;
  document.documentElement.classList.remove('at-open');
}

function clickIfExists(ids) {
  for (let i = 0; i < ids.length; i++) {
    const b = document.getElementById(ids[i]);
    if (b) { b.click(); return true; }
  }
  return false;
}

async function submit() {
  readForm();
  const f = st.form;
  const email = (f.email || '').trim().toLowerCase();
  const need = st.role === 'specialist' ? ['name', 'email', 'contact'] : ['place', 'owner', 'email', 'contact', 'address'];
  if (need.some(function (k) { return !(f[k] || '').trim(); })) { st.msg = T('need_fields'); render(); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { st.msg = T('bad_email'); render(); return; }

  let data;
  if (st.role === 'specialist') {
    data = {
      name: f.name.trim().slice(0, 120),
      email: email.slice(0, 160),
      contact: f.contact.trim().slice(0, 200),
      specialty: st.specs[0],
      specialties: st.specs.slice(0, 12),
      message: (f.about || '').trim().slice(0, 1500),
      status: 'pending',
      createdAt: new Date().toISOString()
    };
  } else {
    // الشركة بتتحفظ في نفس مجموعة الطلبات (قواعد Firestore الحالية بتسمح بيها)
    // بنوع company_gym / company_club / company_store — لوحة المدير بتعرفها
    // ومابتعملش لها حساب متخصص عند الموافقة
    const kind = 'company_' + st.comp;
    const msg = T('owner') + ': ' + f.owner.trim() + (f.services && f.services.trim() ? '\n' + f.services.trim() : '');
    data = {
      name: f.place.trim().slice(0, 120),
      email: email.slice(0, 160),
      contact: (f.contact.trim() + ' · ' + f.address.trim()).slice(0, 200),
      specialty: kind,
      specialties: [kind],
      message: msg.slice(0, 1500),
      status: 'pending',
      createdAt: new Date().toISOString()
    };
  }

  st.busy = true; st.msg = ''; render();
  try {
    const db = getFirestore(getApp());
    await setDoc(doc(db, 'providerApplications', 'app_' + Date.now()), data);
    markSeen(st.role);
    st.busy = false; st.step = 'done'; st.msg = ''; render();
  } catch (e) {
    st.busy = false; st.msg = T('failed'); render();
  }
}

function onClick(e) {
  const choiceBtn = e.target.closest('[data-at-group]');
  if (choiceBtn) {
    const g = choiceBtn.getAttribute('data-at-group');
    const v = choiceBtn.getAttribute('data-val');
    if (g === 'role') st.role = v;
    if (g === 'comp') st.comp = v;
    if (g === 'spec') {
      const i = st.specs.indexOf(v);
      if (i === -1) st.specs.push(v); else st.specs.splice(i, 1);
    }
    st.msg = '';
    render();
    return;
  }
  const act = e.target.closest('[data-at-act]');
  if (!act) return;
  const a = act.getAttribute('data-at-act');
  if (a === 'lang') {
    if (st.step === 'form') readForm();
    clickIfExists(['lang-btn']);
    render();
    return;
  }
  if (a === 'login') { markSeen('login'); close(); clickIfExists(['hero2-login-btn', 'welcome-login-btn']); return; }
  if (a === 'browse') { markSeen('browse'); close(); return; }
  if (a === 'back') {
    if (st.step === 'form') { readForm(); st.step = st.role === 'specialist' ? 'spec' : 'comp'; }
    else st.step = 'role';
    st.msg = '';
    render();
    return;
  }
  if (a === 'next') {
    if (st.busy || !canNext()) return;
    if (st.step === 'role') {
      if (st.role === 'client') { markSeen('client'); close(); clickIfExists(['hero2-start-btn', 'welcome-start-btn']); return; }
      st.step = st.role === 'specialist' ? 'spec' : 'comp';
    } else if (st.step === 'spec' || st.step === 'comp') {
      st.step = 'form';
    } else if (st.step === 'form') {
      submit();
      return;
    } else if (st.step === 'done') {
      close();
      return;
    }
    st.msg = '';
    render();
  }
}

function open() {
  if (root) return;
  root = document.createElement('div');
  root.id = 'account-type-screen';
  root.className = 'at-screen';
  root.addEventListener('click', onClick);
  document.body.appendChild(root);
  document.documentElement.classList.add('at-open');
  render();
}

function boot() {
  if (!getApps().length) { setTimeout(boot, 150); return; }
  const forced = /[?&]pick=1\b/.test(location.search);
  if (seen() && !forced) return;
  onAuthStateChanged(getAuth(getApp()), function (user) {
    if (user) { close(); return; }
    if (seen() && !forced) return;
    open();
  });
}

boot();
