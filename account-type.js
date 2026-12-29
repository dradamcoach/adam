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
import { getApps, getApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { getFirestore, doc, setDoc } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { SPECIALTIES, LICENSED_SPECIALTIES, specialtyIconSvg } from './providers.js';

const SEEN_KEY = 'adam-acct-type';
// التخصصات التي تحتاج ترخيصًا مهنيًا: رقم الترخيص مطلوب فيها
const LICENSED = LICENSED_SPECIALTIES;
// منصات المتاجر الشائعة (أسماء علامات، تبقى كما هي)
const PLATFORMS = ['Shopify', 'WooCommerce', 'Salla', 'Zid', 'Wix', 'other', 'none'];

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
    form_comp_s: 'سنراجع الطلب ونتواصل معك. بعد الموافقة سجّل الدخول بالبريد نفسه لتفتح لوحة الشركة وتضيف منتجاتك.',
    f_name: 'الاسم الكامل',
    f_email: 'البريد الإلكتروني',
    f_contact: 'رقم الموبايل',
    f_about: 'نبذة عنك وعن خبرتك (اختياري)',
    f_place: 'اسم المكان أو المتجر',
    f_owner: 'المسؤول',
    f_address: 'المحافظة والعنوان',
    f_services: 'الخدمات أو المنتجات (اختياري)',
    det_spec_h: 'خبرتك ومؤهلاتك',
    det_spec_s: 'تساعدنا هذه البيانات في مراجعة طلبك وتعريف العملاء بك.',
    det_comp_h: 'تفاصيل النشاط',
    det_comp_s: 'تساعدنا هذه البيانات في مراجعة الطلب وعرض نشاطك بشكل صحيح.',
    f_years: 'سنوات الخبرة',
    f_qual: 'المؤهل',
    f_license: 'رقم الترخيص أو القيد النقابي',
    f_license_opt: 'رقم الترخيص أو القيد النقابي (إن وُجد)',
    f_city: 'المحافظة',
    f_mode: 'طريقة العمل',
    mode_online: 'عن بُعد (أونلاين)', mode_inperson: 'حضوري', mode_both: 'حضوري وعن بُعد',
    f_langs: 'لغات العمل (اختياري)',
    f_link: 'رابط حساب مهني أو موقع (اختياري)',
    f_price: 'السعر التقريبي للاشتراك أو الجلسة (اختياري)',
    f_cr: 'رقم السجل أو الترخيص',
    f_site: 'رابط الموقع أو المتجر الإلكتروني (اختياري)',
    f_social: 'حسابات التواصل الاجتماعي (اختياري)',
    f_branches: 'عدد الفروع',
    f_hours: 'مواعيد العمل',
    f_section: 'الأقسام',
    sec_men: 'رجال', sec_women: 'سيدات', sec_split: 'رجال وسيدات بأقسام منفصلة', sec_mixed: 'مختلط',
    f_activities: 'الأنشطة والرياضات المتاحة',
    f_products: 'أنواع المنتجات',
    f_channel: 'طريقة البيع',
    ch_online: 'أونلاين فقط', ch_shop: 'فرع فقط', ch_both: 'أونلاين وفرع',
    f_platform: 'منصة المتجر الإلكتروني (اختياري)',
    pf_none: 'لا يوجد متجر إلكتروني', pf_other: 'منصة أخرى',
    choose: 'اختر',
    next: 'التالي',
    send: 'أرسل الطلب',
    sending: 'جارٍ الإرسال…',
    back: 'رجوع',
    have_account: 'لدي حساب بالفعل، تسجيل الدخول',
    need_fields: 'أكمل الحقول المطلوبة',
    need_choice: 'اختر أحد الخيارات للمتابعة',
    back_home: 'الرجوع للرئيسية',
    bad_email: 'اكتب بريدًا إلكترونيًا صحيحًا',
    failed: 'تعذّر إرسال الطلب، حاول مرة أخرى.',
    done_h: 'وصل طلبك',
    done_s: 'سنراجعه ونتواصل معك قريبًا على البريد أو الهاتف الذي كتبته.',
    owner: 'المسؤول',
    spec_s2: 'متخصص: اختر تخصصًا أو أكثر.',
    spec_s2f: 'متخصصة: اختاري تخصصًا أو أكثر.',
    g_m: 'متخصص', g_f: 'متخصصة', spf_coach: 'مدربة', spf_doctor: 'طبيبة',
    comp_h2: 'نوع شركتك', comp_s2: 'لكل نوع حقوله ولوحته.', cap_gym: 'فروع وكلاسات وأعضاء', cap_club: 'فرق وملاعب وأعضاء', cap_store: 'منتجات وطلبات ومبيعات',
    train_h: 'تخصص التدريب', more: 'المزيد',
    sp_coach: 'مدرب', sp_rehab: 'تأهيل', sp_nutritionist: 'تغذية', sp_doctor: 'طبيب', sp_psychologist: 'نفسي',
    f_place_gym: 'اسم الجيم', f_place_club: 'اسم النادي', f_place_store: 'اسم المتجر', cont: 'متابعة',
    tr_bodybuilding: 'كمال أجسام', tr_crossfit: 'كروس فت', tr_running: 'جري', tr_calisthenics: 'كاليسثينكس', tr_rehab: 'تأهيل رياضي', tr_nutrition: 'تغذية رياضية',
    h_coach: 'بيانات المدرب', h_spec: 'بيانات المتخصص', h_gym: 'بيانات الجيم', h_club: 'بيانات النادي', h_store: 'بيانات المتجر',
    review_spec: 'تُراجَع قبل ظهورك للعملاء.', review_comp: 'تُراجَع قبل الظهور.',
    status_pending: 'الحالة: قيد المراجعة', send_review: 'أرسل للمراجعة', extra: 'تفاصيل إضافية (اختياري)',
    p_name: 'اكتب اسمك', p_qual: 'مثال: تربية رياضية', p_years: 'مثال: 5', p_city: 'مثال: القاهرة', p_contact: '01x xxxx xxxx', p_email: 'name@example.com',
    p_place: 'مثال: جيم المعادي', p_owner: 'اسم المدير', p_branches: 'مثال: 2', p_address: 'مثال: القاهرة، المعادي', p_hours: 'مثال: 6 ص – 12 م',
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
    form_comp_s: 'We review the request and contact you. Once approved, sign in with the same email to open your company panel and add your products.',
    f_name: 'Full name',
    f_email: 'Email',
    f_contact: 'Phone or WhatsApp',
    f_about: 'About you and your experience (optional)',
    f_place: 'Place or store name',
    f_owner: 'Contact person',
    f_address: 'City and address',
    f_services: 'Services or products (optional)',
    det_spec_h: 'Experience and qualifications',
    det_spec_s: 'This helps us review your application and introduce you to clients.',
    det_comp_h: 'Business details',
    det_comp_s: 'This helps us review the request and show your business correctly.',
    f_years: 'Years of experience',
    f_qual: 'Qualification or certificate and who issued it',
    f_license: 'Licence or registration number',
    f_license_opt: 'Licence or registration number (if any)',
    f_city: 'City',
    f_mode: 'How you work',
    mode_online: 'Online', mode_inperson: 'In person', mode_both: 'In person and online',
    f_langs: 'Working languages (optional)',
    f_link: 'Professional profile or website link (optional)',
    f_price: 'Approximate price per plan or session (optional)',
    f_cr: 'Commercial registration number',
    f_site: 'Website or online store link (optional)',
    f_social: 'Social media accounts (optional)',
    f_branches: 'Number of branches',
    f_hours: 'Opening hours',
    f_section: 'Sections',
    sec_men: 'Men', sec_women: 'Women', sec_split: 'Men and women, separate sections', sec_mixed: 'Mixed',
    f_activities: 'Activities and sports offered',
    f_products: 'Product types',
    f_channel: 'How you sell',
    ch_online: 'Online only', ch_shop: 'Shop only', ch_both: 'Online and shop',
    f_platform: 'Online store platform (optional)',
    pf_none: 'No online store', pf_other: 'Other platform',
    choose: 'Choose',
    next: 'Next',
    send: 'Send request',
    sending: 'Sending…',
    back: 'Back',
    have_account: 'I already have an account, log in',
    need_fields: 'Fill in the required fields',
    need_choice: 'Choose an option to continue',
    back_home: 'Back to home',
    bad_email: 'Enter a valid email',
    failed: 'Could not send the request, please try again.',
    done_h: 'Request received',
    done_s: 'We will review it and contact you soon by the email or phone you entered.',
    owner: 'Contact',
    spec_s2: 'Specialist: pick one or more.',
    spec_s2f: 'Specialist: pick one or more.',
    g_m: 'Male', g_f: 'Female', spf_coach: 'Coach', spf_doctor: 'Doctor',
    comp_h2: 'Your company type', cap_gym: 'Branches, classes, members', cap_club: 'Teams, courts, members', cap_store: 'Products, orders, sales', comp_s2: 'Each type has its own fields and panel.',
    train_h: 'Training specialty', more: 'More',
    sp_coach: 'Coach', sp_rehab: 'Rehab', sp_nutritionist: 'Nutrition', sp_doctor: 'Doctor', sp_psychologist: 'Mind',
    f_place_gym: 'Gym name', f_place_club: 'Club name', f_place_store: 'Store name', cont: 'Continue',
    tr_bodybuilding: 'Bodybuilding', tr_crossfit: 'CrossFit', tr_running: 'Running', tr_calisthenics: 'Calisthenics', tr_rehab: 'Sports rehab', tr_nutrition: 'Sports nutrition',
    h_coach: 'Coach details', h_spec: 'Specialist details', h_gym: 'Gym details', h_club: 'Club details', h_store: 'Store details',
    review_spec: 'Reviewed before clients see you.', review_comp: 'Reviewed before going live.',
    status_pending: 'Status: under review', send_review: 'Send for review', extra: 'More details (optional)',
    p_name: 'Your name', p_qual: 'e.g. Physical education', p_years: 'e.g. 5', p_city: 'e.g. Cairo', p_contact: '01x xxxx xxxx', p_email: 'name@example.com',
    p_place: 'e.g. Maadi Gym', p_owner: 'Manager name', p_branches: 'e.g. 2', p_address: 'e.g. Cairo, Maadi', p_hours: 'e.g. 6 am – 12 am',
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
  const l = document.documentElement.lang || localStorage.getItem('adam-lang') || 'en';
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

const st = { step: 'role', role: '', female: false, specs: [], train: [], more: false, comp: '', form: {}, msg: '', busy: false };
/* صور الشاشات المعتمدة (9 و13) */
const MAIN_SPECS = ['coach', 'rehab', 'nutritionist', 'doctor', 'psychologist'];
const TRAIN = ['bodybuilding', 'crossfit', 'running', 'calisthenics', 'rehab', 'nutrition'];
function asset(n) { return (window.__PI_BASE || '') + 'assets/c/' + n + '.webp'; }
let root = null;

function seen() {
  try { return !!localStorage.getItem(SEEN_KEY); } catch (e) { return false; }
}
function markSeen(v) {
  try { localStorage.setItem(SEEN_KEY, v); } catch (e) { /* وضع التصفح الخاص */ }
}


/* صور آدم على بطاقات الاختيار (assets/acct/{القيمة}.webp) — اللي مالوش صورة بيفضل بأيقونته */
const PHOTOS = ['client', 'specialist', 'company', 'gym', 'club', 'store', 'coach', 'nutritionist', 'doctor', 'rehab', 'physio', 'psychologist', 'ortho', 'radiology', 'sports_medicine', 'pharmacist', 'massage', 'obgyn'];

function tile(group, val, title, iconInner, on) {
  let src = '';
  const f = st.female ? '-f' : '';
  if (group === 'spec' && MAIN_SPECS.indexOf(val) !== -1) src = asset('spec-' + val + f);
  else if (group === 'train') src = asset('train-' + val + f);
  else if (group === 'comp') src = asset('comp-' + val);
  else if (group === 'role') src = asset('acct-' + val);
  else if (PHOTOS.indexOf(val) !== -1) src = (window.__PI_BASE || '') + 'assets/acct/' + val + '.webp';
  const art = src ? '<img class="at-tile-art" src="' + src + '" alt="" aria-hidden="true" decoding="async">'
    : '<span class="at-tile-art at-tile-icon">' + iconInner + '</span>';
  return '<button type="button" class="at-choice at-tile' + (on ? ' on' : '') + '" data-at-group="' + group + '" data-val="' + esc(val) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
    art + '<b>' + esc(title) + '</b></button>';
}

/* وصف الاختيار المحدد تحت البطاقات */
function note(text) { return '<p class="at-sub at-choice-note" aria-live="polite">' + esc(text) + '</p>'; }

function choice(group, val, title, desc, iconInner, on) {
  return '<button type="button" class="at-choice' + (on ? ' on' : '') + '" data-at-group="' + group + '" data-val="' + esc(val) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
    '<span class="at-choice-icon">' + iconInner + '</span>' +
    '<span class="at-choice-text"><b>' + esc(title) + '</b>' + (desc ? '<small>' + esc(desc) + '</small>' : '') + '</span>' +
    '</button>';
}

function field(id, label, type, required, multiline) {
  const v = esc(st.form[id] || '');
  const ph = TX[lang()]['p_' + id] ? ' placeholder="' + esc(T('p_' + id)) + '"' : '';
  const input = multiline
    ? '<textarea class="at-input" id="at-' + id + '" data-at-field="' + id + '" rows="3" maxlength="600">' + v + '</textarea>'
    : '<input class="at-input"' + ph + ' id="at-' + id + '" data-at-field="' + id + '" type="' + type + '" value="' + v + '" maxlength="' + (type === 'email' ? 160 : 120) + '"' + (type === 'email' ? ' autocomplete="email" dir="ltr"' : '') + (type === 'tel' ? ' autocomplete="tel" dir="ltr"' : '') + (type === 'url' ? ' dir="ltr" inputmode="url"' : '') + (type === 'number' ? ' min="0" max="99" inputmode="numeric"' : '') + '>';
  return '<label class="at-field" for="at-' + id + '"><span>' + esc(label) + '</span>' + input + '</label>';
}

function selectField(id, label, opts, required) {
  const cur = st.form[id] || '';
  const o = '<option value="">' + esc(T('choose')) + '</option>' + opts.map(function (op) {
    return '<option value="' + esc(op[0]) + '"' + (cur === op[0] ? ' selected' : '') + '>' + esc(op[1]) + '</option>';
  }).join('');
  return '<label class="at-field" for="at-' + id + '"><span>' + esc(label) + '</span>' +
    '<select class="at-input" id="at-' + id + '" data-at-field="' + id + '">' + o + '</select></label>';
}

function licensedPick() {
  return st.specs.some(function (k) { return LICENSED.indexOf(k) !== -1; });
}

// أسئلة الخطوة الرابعة: [المفتاح، نوع الحقل، مطلوب؟، خيارات القائمة]
function detailQuestions() {
  if (st.role === 'specialist') {
    const lic = licensedPick();
    return [
      ['years', 'number', true],
      ['qual', 'text', true],
      ['license', 'text', lic],
      ['city', 'text', true],
      ['mode', 'select', true, ['online', 'inperson', 'both'].map(function (k) { return [k, T('mode_' + k)]; })],
      ['langs', 'text', false],
      ['link', 'url', false],
      ['price', 'text', false]
    ];
  }
  const common = [['cr', 'text', true], ['site', 'url', false], ['social', 'text', false]];
  if (st.comp === 'gym') {
    return [['branches', 'number', true], ['hours', 'text', true],
      ['section', 'select', true, ['men', 'women', 'split', 'mixed'].map(function (k) { return [k, T('sec_' + k)]; })]].concat(common);
  }
  if (st.comp === 'club') return [['activities', 'text', true], ['hours', 'text', true]].concat(common);
  return [['products', 'text', true],
    ['channel', 'select', true, ['online', 'shop', 'both'].map(function (k) { return [k, T('ch_' + k)]; })],
    ['platform', 'select', false, PLATFORMS.map(function (k) { return [k, k === 'other' ? T('pf_other') : k === 'none' ? T('pf_none') : k]; })]].concat(common);
}

function body() {
  if (st.step === 'role') {
    return '<h1 class="at-h1" id="at-title">' + esc(T('role_h')) + '</h1><p class="at-sub">' + esc(T('role_s')) + '</p>' +
      '<div class="at-choices at-photos">' +
      ['client', 'specialist', 'company'].map(function (k) {
        return tile('role', k, T('role_' + k), svg(ICONS[k]), st.role === k);
      }).join('') + '</div>' + (st.role ? note(T('role_' + st.role + '_d')) : '');
  }
  if (st.step === 'spec') {
    const names = function (k) { return MAIN_SPECS.indexOf(k) !== -1 ? T((st.female && (k === 'coach' || k === 'doctor') ? 'spf_' : 'sp_') + k) : (SPECIALTIES[k][lang()] || SPECIALTIES[k].ar); };
    const who = '<div class="at-gender" role="group">' + [[false, 'g_m'], [true, 'g_f']].map(function (x) {
      return '<button type="button" class="at-chip' + (st.female === x[0] ? ' on' : '') + '" aria-pressed="' + (st.female === x[0]) + '" data-at-act="' + (x[0] ? 'female' : 'male') + '">' + esc(T(x[1])) + '</button>';
    }).join('') + '</div>';
    const specTile = function (k) { return tile('spec', k, names(k), specialtyIconSvg(k), st.specs.indexOf(k) !== -1); };
    const rest = Object.keys(SPECIALTIES).filter(function (k) { return MAIN_SPECS.indexOf(k) === -1; });
    const openRest = st.more || rest.some(function (k) { return st.specs.indexOf(k) !== -1; });
    return '<h1 class="at-h1" id="at-title">' + esc(T('spec_h')) + '</h1><p class="at-sub">' + esc(T(st.female ? 'spec_s2f' : 'spec_s2')) + '</p>' + who +
      '<div class="at-choices at-photos">' + MAIN_SPECS.map(specTile).join('') + (openRest ? rest.map(specTile).join('') : '') + '</div>' +
      (openRest ? '' : '<button type="button" class="at-chip" data-at-act="more">' + esc(T('more')) + '</button>') +
      (st.specs.indexOf('coach') === -1 ? '' : '<h2 class="at-q">' + esc(T('train_h')) + '</h2><div class="at-choices at-photos">' +
        TRAIN.map(function (k) { return tile('train', k, T('tr_' + k), '', st.train.indexOf(k) !== -1); }).join('') + '</div>');
  }
  if (st.step === 'comp') {
    return '<h1 class="at-h1" id="at-title">' + esc(T('comp_h2')) + '</h1><p class="at-sub">' + esc(T('comp_s2')) + '</p>' +
      '<div class="at-choices at-photos">' +
      ['gym', 'club', 'store'].map(function (k) {
        return tile('comp', k, T('comp_' + k), svg(ICONS[k]), st.comp === k).replace(/<\/button>$/, '<small class="at-cap">' + esc(T('cap_' + k)) + '</small></button>');
      }).join('') + '</div>';
  }
  if (st.step === 'form') {
    /* شاشة واحدة (11 و14): المطلوب ظاهر، والباقي تحت «تفاصيل إضافية» */
    const sp = st.role === 'specialist';
    const qs = detailQuestions();
    const one = function (q) {
      if (q[1] === 'select') return selectField(q[0], T('f_' + q[0]), q[3], q[2]);
      return field(q[0], q[0] === 'license' && !q[2] ? T('f_license_opt') : T('f_' + q[0]), q[1], q[2]);
    };
    const req = qs.filter(function (q) { return q[2]; });
    const opt = qs.filter(function (q) { return !q[2]; });
    const head = sp ? (st.specs.indexOf('coach') !== -1 ? 'h_coach' : 'h_spec') : 'h_' + st.comp;
    const byKey = {};
    req.forEach(function (q) { byKey[q[0]] = one(q); });
    const take = function (k) { const h = byKey[k] || ''; delete byKey[k]; return h; };
    const rows = sp
      ? [field('name', T('f_name'), 'text', true), take('qual'), take('years'), take('city'),
        field('contact', T('f_contact'), 'tel', true), field('email', T('f_email'), 'email', true), take('mode')]
      : [field('place', T(st.comp === 'store' ? 'f_place_store' : st.comp === 'club' ? 'f_place_club' : 'f_place_gym'), 'text', true),
        field('owner', T('f_owner'), 'text', true), field('address', T('f_address'), 'text', true), take('branches'),
        field('contact', T('f_contact'), 'tel', true), field('email', T('f_email'), 'email', true)];
    const left = Object.keys(byKey).map(function (k) { return byKey[k]; });
    return '<h1 class="at-h1" id="at-title">' + esc(T(head)) + '</h1><p class="at-sub">' + esc(T(sp ? 'review_spec' : 'review_comp')) + '</p>' +
      '<div class="at-fields">' + rows.concat(left).join('') + '</div>' +
      '<details class="at-extra"><summary>' + esc(T('extra')) + '</summary><div class="at-fields">' + opt.map(one).join('') +
      field(sp ? 'about' : 'services', T(sp ? 'f_about' : 'f_services'), 'text', false, true) + '</div></details>';
  }
  // done
  return '<div class="at-done"><span class="at-done-icon">' + svg('<polyline points="5 12.5 10 17.5 19 7"></polyline>') + '</span>' +
    '<h1 class="at-h1" id="at-title">' + esc(T('done_h')) + '</h1><p class="at-sub">' + esc(T('done_s')) + '</p><p class="at-status">' + esc(T('status_pending')) + '</p></div>';
}

function canNext() {
  if (st.step === 'role') return !!st.role;
  if (st.step === 'spec') return st.specs.length > 0;
  if (st.step === 'comp') return !!st.comp;
  return true;
}

function render() {
  if (!root) return;
  const done = st.step === 'done';
  const nextLabel = done ? T('back_home') : (st.step === 'form' ? (st.busy ? T('sending') : T('send_review')) : T('cont'));
  const back = done ? '' : '<button type="button" class="at-back" data-at-act="' + (st.step === 'role' ? 'backhome' : 'back') + '" aria-label="' + esc(T('back')) + '">' + svg('<path d="M5 12h14"></path><path d="M13 6l6 6-6 6"></path>') + '</button>';
  const keep = root.scrollTop;
  root.innerHTML =
    '<div class="at-panel" role="dialog" aria-modal="true" aria-labelledby="at-title">' +
      '<div class="at-top"><span class="at-brand">ADAM</span><span class="at-nav">' +
        '<img class="at-av" src="' + asset('av-1') + '" alt="" aria-hidden="true"><img class="at-av" src="' + asset('av-2') + '" alt="" aria-hidden="true">' + back +
      '</span></div>' +
      '<div class="at-body" id="at-title-wrap">' + body() + '</div>' +
      '<div class="at-foot">' +
        '<p class="at-msg" aria-live="polite">' + esc(st.msg) + '</p>' +
        '<button type="button" class="at-btn" data-at-act="next"' + (st.busy ? ' disabled' : (canNext() ? '' : ' aria-disabled="true"')) + '>' + esc(nextLabel) + '</button>' +
        (st.step === 'role' ? '<button type="button" class="at-link" data-at-act="login">' + esc(T('have_account')) + '</button>' : '') +
      '</div>' +
    '</div>';
  root.scrollTop = keep;
}

function readForm() {
  root.querySelectorAll('[data-at-field]').forEach(function (el) { st.form[el.getAttribute('data-at-field')] = el.value; });
}

/* فتح شاشة التسجيل مباشرة (من غير ما «ندوس» زرار ابدأ مجانًا، عشان ما نرجعش نفتح شاشة نوع الحساب) */
function adamOpenSignup() {
  if (typeof window.adamStartSignup === 'function') { window.adamStartSignup(); return; }
  clickIfExists(['hero2-start-btn', 'welcome-start-btn']);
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

// بيانات التواصل (الخطوة الثالثة): ترجع true لو سليمة
function basicOk() {
  readForm();
  const f = st.form;
  const need = st.role === 'specialist' ? ['name', 'email', 'contact'] : ['place', 'owner', 'email', 'contact', 'address'];
  if (need.some(function (k) { return !(f[k] || '').trim(); })) { st.msg = T('need_fields'); render(); return false; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((f.email || '').trim())) { st.msg = T('bad_email'); render(); return false; }
  return true;
}

// إجابات الخطوة الرابعة كسطور «السؤال: الإجابة» بالعربية دائمًا، لأن لوحة المدير بالعربية
function detailLines() {
  const f = st.form;
  return detailQuestions().map(function (q) {
    let v = (f[q[0]] || '').trim();
    if (!v) return '';
    if (q[1] === 'select') {
      const op = q[3].filter(function (o) { return o[0] === v; })[0];
      const key = { mode: 'mode_', section: 'sec_', channel: 'ch_' }[q[0]];
      v = key ? TX.ar[key + v] : (v === 'other' ? TX.ar.pf_other : v === 'none' ? TX.ar.pf_none : (op ? op[1] : v));
    }
    return TX.ar['f_' + q[0]].replace(/ \((اختياري|إن وُجد)\)$/, '') + ': ' + v.slice(0, 200);
  }).filter(Boolean);
}

async function submit() {
  readForm();
  const f = st.form;
  const email = (f.email || '').trim().toLowerCase();
  const missing = detailQuestions().some(function (q) { return q[2] && !(f[q[0]] || '').trim(); });
  if (missing) { st.msg = T('need_fields'); render(); return; }
  const extra = detailLines();
  if (st.role === 'specialist' && st.specs.indexOf('coach') !== -1 && st.train.length) {
    extra.unshift(TX.ar.train_h + ': ' + st.train.map(function (k) { return TX.ar['tr_' + k]; }).join('، '));
  }

  let data;
  if (st.role === 'specialist') {
    data = {
      name: f.name.trim().slice(0, 120),
      email: email.slice(0, 160),
      contact: f.contact.trim().slice(0, 200),
      specialty: st.specs[0],
      specialties: st.specs.slice(0, 12),
      message: extra.concat((f.about || '').trim() ? ['', (f.about || '').trim()] : []).join('\n').slice(0, 1500),
      status: 'pending',
      createdAt: new Date().toISOString()
    };
  } else {
    // الشركة بتتحفظ في نفس مجموعة الطلبات (قواعد Firestore الحالية بتسمح بيها)
    // بنوع company_gym / company_club / company_store — لوحة المدير بتعرفها
    // ومابتعملش لها حساب متخصص عند الموافقة
    const kind = 'company_' + st.comp;
    const msg = [TX.ar.owner + ': ' + f.owner.trim()].concat(extra)
      .concat(f.services && f.services.trim() ? ['', f.services.trim()] : []).join('\n');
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
    if (g === 'train') {
      const j = st.train.indexOf(v);
      if (j === -1) st.train.push(v); else st.train.splice(j, 1);
    }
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
  if (a === 'more') { st.more = true; render(); return; }
  if (a === 'female' || a === 'male') { st.female = a === 'female'; render(); return; }
  if (a === 'login') { markSeen('login'); close(); clickIfExists(['hero2-login-btn', 'welcome-login-btn']); return; }
  if (a === 'backhome') { close(); return; }
  if (a === 'back') {
    if (st.step === 'form') { readForm(); st.step = st.role === 'specialist' ? 'spec' : 'comp'; }
    else st.step = 'role';
    st.msg = '';
    render();
    return;
  }
  if (a === 'next') {
    if (st.busy) return;
    /* مفيش اختيار؟ نفس الرسالة اللي التدفق بيستخدمها في الحقول الناقصة */
    if (!canNext()) { st.msg = T('need_choice'); render(); return; }
    if (st.step === 'role') {
      if (st.role === 'client') { markSeen('client'); close(); adamOpenSignup(); return; }
      st.step = st.role === 'specialist' ? 'spec' : 'comp';
    } else if (st.step === 'spec' || st.step === 'comp') {
      st.step = 'form';
    } else if (st.step === 'form') {
      if (!basicOk()) return;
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

function open(role) {
  if (root) return;
  /* من شاشة «أنشئ حسابك»: المتخصص والشركة يبدؤوا من خطوتهم على طول */
  if (role === 'specialist' || role === 'company') { st.role = role; st.step = role === 'specialist' ? 'spec' : 'comp'; st.msg = ''; }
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
  if (forced) { open(); }
  onAuthStateChanged(getAuth(getApp()), function (user) {
    if (user) { close(); return; }
    /* مفيش فتح أوتوماتيك: الشاشة تفتح بس من زرار أو من ?pick=1 */
  });
}

/* نقطة الدخول للأزرار برّه الملف (ابدأ مجانًا في صفحة الهبوط) */
window.ADAM_ACCT_TYPE = { open: open, close: close };

boot();
