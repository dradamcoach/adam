/*
 * ADAM: نقاط التمرين وشبكة الجيمات والنوادي (المرحلة الأولى)
 *
 * - العميل: «تمرّن قريبًا منك» يعرض فروع الجيمات والنوادي المتعاقدة (companyBranches حيث networkOn)،
 *   مرتبة بالأقرب لموقعه (يُطلب الموقع عند الضغط فقط ولا يُحفظ) أو حسب المحافظة،
 *   مع سعر الزيارة بالنقاط (approvedPoints). الدخول ببطاقة ADAM الحالية (adam-gympass.js).
 * - رصيد نقاط التمرين: نقاط الاشتراك الشهري (gymPass.monthly) + نقاط مشتراة (gymPass.pts).
 *   الشراء بالتحويل اليدوي كما في الاشتراكات: العميل ينشئ طلبًا في pointsOrders، والإدارة تؤكده.
 *   «ادفع ثمن الزيارة» = شراء النقاط الناقصة فقط بسعر أعلى قليلًا (pointsConfig/main.visitMarkup).
 * - تطبيق الآيفون (html.ios-app): الرصيد والنقاط فقط، بلا أسعار بالجنيه ولا شراء.
 * - الإدارة: تأكيد طلبات الشراء، واعتماد فروع الشبكة ونقاطها، وتعديل الباقات.
 *
 * المجموعات:
 *   companyBranches/{id}: من لوحة الجيم (company-store.js) + حقول الإدارة فقط:
 *     networkOn, approvedPoints, lat, lng, governorate, gymId
 *   companyPhotos/{id}: صور الفرع (branchId)
 *   pointsConfig/main = { unitPrice, visitMarkup, validMonths, packs:[{points, price}] }  (الإدارة تكتب، الكل يقرأ)
 *   pointsOrders/{id} = { uid, email, code, kind:'pack'|'visit', branchId, points, priceEgp, method, ref,
 *                         status:'pending'|'paid'|'rejected', createdAt, doneBy, doneAt }
 *   gymPass/{code}: + pts (النقاط المشتراة) و ptsExp (انتهاؤها بالمللي ثانية)
 *
 * لا يغيّر app.js ولا قواعد Firestore. القواعد: adam-gym-network/points-rules.md
 */

import { getApp, getApps } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {
  getFirestore, doc, getDoc, setDoc, addDoc, collection, query, where, getDocs, limit,
  writeBatch, increment, serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const CACHE_KEY = 'adampts:branches';
const CACHE_MS = 60 * 60 * 1000;
const DEFAULT_CFG = {
  unitPrice: 10,
  visitMarkup: 20,
  validMonths: 6,
  packs: [{ points: 50, price: 550 }, { points: 100, price: 1000 }, { points: 250, price: 2250 }]
};
const GOVS = {
  ar: ['القاهرة', 'الجيزة', 'الإسكندرية', 'القليوبية', 'الشرقية', 'الدقهلية', 'الغربية', 'المنوفية', 'البحيرة', 'كفر الشيخ', 'دمياط', 'بورسعيد', 'الإسماعيلية', 'السويس', 'شمال سيناء', 'جنوب سيناء', 'البحر الأحمر', 'مطروح', 'الفيوم', 'بني سويف', 'المنيا', 'أسيوط', 'سوهاج', 'قنا', 'الأقصر', 'أسوان', 'الوادي الجديد'],
  en: ['Cairo', 'Giza', 'Alexandria', 'Qalyubia', 'Sharqia', 'Dakahlia', 'Gharbia', 'Monufia', 'Beheira', 'Kafr El Sheikh', 'Damietta', 'Port Said', 'Ismailia', 'Suez', 'North Sinai', 'South Sinai', 'Red Sea', 'Matrouh', 'Faiyum', 'Beni Suef', 'Minya', 'Asyut', 'Sohag', 'Qena', 'Luxor', 'Aswan', 'New Valley']
};

/* ------------------------------------------------------------ النصوص (فصحى) */
const TX = {
  ar: {
    entry_title: 'تمرّن قريبًا منك',
    entry_sub: 'جيمات ونوادٍ متعاقدة مع ADAM في كل المحافظات، بنقاط التمرين.',
    entry_btn: 'اعرض الأماكن',
    near_title: 'تمرّن قريبًا منك',
    near_sub: 'سعر الزيارة بالنقاط يختلف من مكان لآخر، ويظهر قبل أن تدخل.',
    use_location: 'استخدم موقعي',
    locating: 'جارٍ تحديد موقعك...',
    loc_denied: 'لم نتمكن من معرفة موقعك. اختر المحافظة بدلًا من ذلك.',
    loc_on: 'مرتبة حسب قربها من موقعك الآن.',
    all_govs: 'كل المحافظات',
    gov_label: 'المحافظة',
    km: '{n} كم',
    pts: '{n} نقطة',
    pts_visit: '{n} نقطة للزيارة',
    no_places: 'لا توجد أماكن متعاقدة في هذه المحافظة بعد.',
    no_network: 'لم تُضف أماكن إلى الشبكة بعد. سنُعلمك فور إضافتها.',
    load_fail: 'تعذّر تحميل الأماكن الآن. حاول مرة أخرى.',
    balance: 'رصيدك: {n} نقطة',
    topup: 'اشحن',
    back: 'رجوع',
    close: 'إغلاق',
    open_maps: 'افتح في الخرائط',
    call: 'اتصل',
    hours: 'المواعيد',
    status_open: 'متاح',
    status_soon: 'قريبًا',
    status_closed: 'مغلق مؤقتًا',
    enter_with_card: 'ادخل ببطاقة ADAM',
    enter_hint: 'اعرض بطاقتك لموظف الاستقبال، وتُخصم نقاط الزيارة عند المسح. زيارة واحدة في اليوم لكل مكان.',
    not_enough: 'رصيدك {have} نقطة، والزيارة بـ {need} نقطة.',
    pay_visit: 'ادفع ثمن الزيارة: {p} ج.م',
    pay_visit_hint: 'تشتري {n} نقطة فقط لهذه الزيارة، وتُضاف إلى رصيدك بعد تأكيد الفريق للدفع.',
    wallet_title: 'نقاط التمرين',
    wallet_sub: 'تتمرن بها في أي جيم أو نادٍ متعاقد مع ADAM.',
    now_balance: 'رصيدك الآن',
    from_monthly: '{n} من اشتراكك الشهري، تنتهي آخر الشهر',
    from_bought: '{n} مشتراة، صالحة حتى {d}',
    bought_none: 'لا توجد نقاط مشتراة.',
    separate: 'نقاط التمرين منفصلة عن نقاط التحديات.',
    buy_title: 'اشحن رصيدك',
    pack_pts: 'نقطة',
    egp: '{p} ج.م',
    pay_how: 'طريقة الدفع',
    pay_vodafone: 'فودافون كاش',
    pay_instapay: 'إنستاباي',
    pay_bank: 'تحويل بنكي',
    pay_to: 'حوّل إلى: {v}',
    ref_label: 'رقم المحوِّل أو رقم العملية',
    buy_btn: 'أرسل طلب شراء {n} نقطة',
    need_ref: 'اختر طريقة الدفع واكتب رقم المحوِّل أو رقم العملية.',
    order_sent: 'وصل طلبك. تُضاف النقاط إلى رصيدك بعد أن يؤكد فريق ADAM وصول المبلغ.',
    order_fail: 'تعذّر إرسال الطلب الآن. حاول مرة أخرى.',
    not_ready: 'شراء النقاط لم يُفعَّل بعد على الخادم، وسيعمل بعد تفعيله من الإدارة.',
    my_orders: 'طلبات الشراء',
    st_pending: 'قيد التأكيد',
    st_paid: 'أُضيفت',
    st_rejected: 'مرفوض',
    need_login: 'سجّل الدخول بحساب العميل لعرض النقاط.',
    need_card: 'افتح بطاقة ADAM مرة واحدة أولًا، ثم عد إلى هنا.',
    open_card: 'افتح بطاقتي',
    ios_note: 'الحجز والدخول بالنقاط فقط داخل هذا التطبيق.',
    // الإدارة
    adm_entry_title: 'نقاط التمرين والشبكة',
    adm_entry_sub: 'أكّد طلبات شراء النقاط، واعتمد فروع الجيمات ونقاطها، وعدّل الباقات.',
    adm_entry_btn: 'إدارة النقاط',
    adm_title: 'نقاط التمرين والشبكة',
    adm_orders: 'طلبات شراء بانتظار التأكيد',
    adm_no_orders: 'لا توجد طلبات بانتظار التأكيد.',
    adm_confirm: 'أُضيف المبلغ',
    adm_reject: 'رفض',
    adm_done: 'تم.',
    adm_fail: 'تعذّر الحفظ. تأكد من صلاحيات الإدارة وتفعيل قواعد النقاط.',
    adm_branches: 'فروع الجيمات والنوادي',
    adm_no_branches: 'لم يضف أي جيم أو نادٍ فروعه بعد.',
    adm_suggested: 'اقتراح المكان: {n} نقطة',
    adm_in_network: 'في الشبكة · {n} نقطة',
    adm_off_network: 'خارج الشبكة',
    adm_edit: 'تعديل',
    adm_net_on: 'الفرع ظاهر للعملاء في الشبكة',
    adm_points: 'نقاط الزيارة المعتمدة',
    adm_gov: 'المحافظة',
    adm_lat: 'خط العرض (lat)',
    adm_lng: 'خط الطول (lng)',
    adm_from_map: 'استخرج من رابط الخريطة',
    adm_gym: 'حساب الاستقبال (نادٍ في شبكة البطاقات)',
    adm_gym_none: 'لم يُربط بعد',
    adm_gym_hint: 'نقاط الزيارة تُنسخ إلى النادي المربوط، فيخصمها جهاز الاستقبال.',
    adm_save: 'حفظ',
    adm_cancel: 'إلغاء',
    adm_cfg: 'سعر النقاط والباقات',
    adm_unit: 'سعر النقطة عند الدفع بالزيارة (ج.م قبل الزيادة)',
    adm_markup: 'زيادة «ادفع ثمن الزيارة» (%)',
    adm_valid: 'صلاحية النقاط المشتراة (بالأشهر)',
    adm_pack: 'باقة {i}: النقاط والسعر',
    adm_order_line: '{e} · {n} نقطة · {p} ج.م · {m}: {r}'
  },
  en: {
    entry_title: 'Train near you',
    entry_sub: 'Gyms and clubs partnered with ADAM across Egypt, with training points.',
    entry_btn: 'See places',
    near_title: 'Train near you',
    near_sub: 'Each place sets its visit price in points, shown before you go.',
    use_location: 'Use my location',
    locating: 'Finding your location...',
    loc_denied: 'We could not get your location. Pick a governorate instead.',
    loc_on: 'Sorted by distance from where you are now.',
    all_govs: 'All governorates',
    gov_label: 'Governorate',
    km: '{n} km',
    pts: '{n} points',
    pts_visit: '{n} points per visit',
    no_places: 'No partner places in this governorate yet.',
    no_network: 'No places have joined the network yet. We will let you know when they do.',
    load_fail: 'Could not load places right now. Please try again.',
    balance: 'Balance: {n} points',
    topup: 'Top up',
    back: 'Back',
    close: 'Close',
    open_maps: 'Open in maps',
    call: 'Call',
    hours: 'Hours',
    status_open: 'Open',
    status_soon: 'Coming soon',
    status_closed: 'Temporarily closed',
    enter_with_card: 'Enter with your ADAM pass',
    enter_hint: 'Show your pass at the front desk. The visit points are taken when it is scanned. One visit a day per place.',
    not_enough: 'You have {have} points, and this visit costs {need}.',
    pay_visit: 'Pay for this visit: EGP {p}',
    pay_visit_hint: 'You buy only {n} points for this visit. They are added after the team confirms the payment.',
    wallet_title: 'Training points',
    wallet_sub: 'Use them at any gym or club partnered with ADAM.',
    now_balance: 'Your balance',
    from_monthly: '{n} from your monthly plan, ending this month',
    from_bought: '{n} bought, valid until {d}',
    bought_none: 'No bought points.',
    separate: 'Training points are separate from challenge points.',
    buy_title: 'Top up',
    pack_pts: 'points',
    egp: 'EGP {p}',
    pay_how: 'Payment method',
    pay_vodafone: 'Vodafone Cash',
    pay_instapay: 'InstaPay',
    pay_bank: 'Bank transfer',
    pay_to: 'Send to: {v}',
    ref_label: 'Sender number or transaction number',
    buy_btn: 'Send order for {n} points',
    need_ref: 'Pick a payment method and enter the sender or transaction number.',
    order_sent: 'Order received. The points are added once the ADAM team confirms the payment.',
    order_fail: 'Could not send the order right now. Please try again.',
    not_ready: 'Buying points is not switched on yet. It will work once ADAM turns it on.',
    my_orders: 'Your orders',
    st_pending: 'Awaiting confirmation',
    st_paid: 'Added',
    st_rejected: 'Rejected',
    need_login: 'Sign in with your client account to see your points.',
    need_card: 'Open your ADAM pass once first, then come back here.',
    open_card: 'Open my pass',
    ios_note: 'In this app, booking and entry use points only.',
    adm_entry_title: 'Training points and network',
    adm_entry_sub: 'Confirm point orders, approve gym branches and their points, and edit the packs.',
    adm_entry_btn: 'Manage points',
    adm_title: 'Training points and network',
    adm_orders: 'Orders awaiting confirmation',
    adm_no_orders: 'No orders awaiting confirmation.',
    adm_confirm: 'Payment received',
    adm_reject: 'Reject',
    adm_done: 'Done.',
    adm_fail: 'Could not save. Check admin access and that the points rules are live.',
    adm_branches: 'Gym and club branches',
    adm_no_branches: 'No gym or club has added branches yet.',
    adm_suggested: 'Place suggests: {n} points',
    adm_in_network: 'In network · {n} points',
    adm_off_network: 'Not in network',
    adm_edit: 'Edit',
    adm_net_on: 'Show this branch to clients in the network',
    adm_points: 'Approved points per visit',
    adm_gov: 'Governorate',
    adm_lat: 'Latitude',
    adm_lng: 'Longitude',
    adm_from_map: 'Read from the map link',
    adm_gym: 'Front-desk account (gym in the pass network)',
    adm_gym_none: 'Not linked yet',
    adm_gym_hint: 'The visit points are copied to the linked gym, so its front desk takes them.',
    adm_save: 'Save',
    adm_cancel: 'Cancel',
    adm_cfg: 'Point price and packs',
    adm_unit: 'Point price when paying per visit (EGP before markup)',
    adm_markup: 'Pay-per-visit markup (%)',
    adm_valid: 'Bought points valid for (months)',
    adm_pack: 'Pack {i}: points and price',
    adm_order_line: '{e} · {n} points · EGP {p} · {m}: {r}'
  }
};

function lang() { return (document.documentElement.lang || 'ar').slice(0, 2) === 'en' ? 'en' : 'ar'; }
function T(k, vars) {
  let s = (TX[lang()] && TX[lang()][k]) || TX.ar[k] || k;
  if (vars) Object.keys(vars).forEach(function (v) { s = s.split('{' + v + '}').join(String(vars[v])); });
  return s;
}
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function isIOSApp() { return document.documentElement.classList.contains('ios-app'); }
function num(n) { return Number(n).toLocaleString('en-US'); }

let fb = null;
function F() {
  if (fb) return fb;
  if (!getApps().length) return null;
  const app = getApp();
  fb = { auth: getAuth(app), db: getFirestore(app) };
  return fb;
}
function myEmail() { const f = F(); const u = f && f.auth.currentUser; return u && u.email ? u.email.toLowerCase() : ''; }
function myUid() { const f = F(); const u = f && f.auth.currentUser; return u ? u.uid : ''; }

/* ------------------------------------------------------------ حسابات */
function distanceKm(a, b) {
  const R = 6371, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
function hasGeo(b) { return typeof b.lat === 'number' && typeof b.lng === 'number' && isFinite(b.lat) && isFinite(b.lng); }
function sortBranches(list, here, gov) {
  let out = list.filter(function (b) { return !gov || b.governorate === gov; });
  if (here) {
    out = out.map(function (b) { return Object.assign({}, b, { km: hasGeo(b) ? distanceKm(here, b) : null }); });
    out.sort(function (a, b) {
      if (a.km == null && b.km == null) return 0;
      if (a.km == null) return 1;
      if (b.km == null) return -1;
      return a.km - b.km;
    });
  } else {
    out.sort(function (a, b) { return String(a.governorate || '').localeCompare(String(b.governorate || '')) || String(a.area || '').localeCompare(String(b.area || '')); });
  }
  return out;
}
/* سعر شراء النقاط الناقصة لزيارة واحدة: سعر النقطة × النقاط × (1 + الزيادة) */
function visitPrice(cfg, points) {
  const unit = Number(cfg.unitPrice) || DEFAULT_CFG.unitPrice;
  const mk = Number(cfg.visitMarkup);
  const markup = isFinite(mk) && mk >= 0 ? mk : DEFAULT_CFG.visitMarkup;
  return Math.ceil(unit * points * (1 + markup / 100) / 5) * 5;
}
/* رابط خرائط جوجل: @lat,lng أو q=lat,lng أو ll=lat,lng */
function latLngFromMapUrl(url) {
  const s = String(url || '');
  const m = s.match(/@(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/) || s.match(/[?&](?:q|ll|query|destination)=(-?\d{1,2}\.\d+)(?:,|%2C)\s*(-?\d{1,3}\.\d+)/i) || s.match(/!3d(-?\d{1,2}\.\d+)!4d(-?\d{1,3}\.\d+)/);
  if (!m) return null;
  const lat = Number(m[1]), lng = Number(m[2]);
  if (!isFinite(lat) || !isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return { lat: lat, lng: lng };
}
function safeHttps(u) { return /^https:\/\/[^\s"'<>]+$/i.test(String(u || '')) ? String(u) : ''; }
function govName(g) {
  const i = GOVS.ar.indexOf(g);
  return i === -1 ? (g || '') : GOVS[lang()][i];
}

/* ------------------------------------------------------------ البيانات */
async function loadConfig() {
  try {
    const s = await getDoc(doc(F().db, 'pointsConfig', 'main'));
    if (s.exists()) {
      const d = s.data();
      const packs = Array.isArray(d.packs) ? d.packs.filter(function (p) { return p && p.points > 0 && p.price > 0; }) : [];
      return Object.assign({}, DEFAULT_CFG, d, { packs: packs.length ? packs : DEFAULT_CFG.packs });
    }
  } catch (e) { /* القواعد لم تُنشر بعد: نستخدم الافتراضي */ }
  return Object.assign({}, DEFAULT_CFG);
}
async function loadBranches(force) {
  if (!force) {
    try {
      const c = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
      if (c && Date.now() - c.at < CACHE_MS && Array.isArray(c.list)) return c.list;
    } catch (e) { /* تجاهل */ }
  }
  const sn = await getDocs(query(collection(F().db, 'companyBranches'), where('networkOn', '==', true)));
  const list = sn.docs.map(function (d) {
    const b = d.data();
    return {
      id: d.id, companyEmail: b.companyEmail || '', companyName: b.companyName || '', kind: b.kind || 'gym',
      name: b.name || '', address: b.address || '', area: b.area || '', hours: b.hours || '', phone: b.phone || '',
      mapUrl: safeHttps(b.mapUrl), status: b.status || 'open', points: Math.max(0, Math.round(Number(b.approvedPoints) || 0)),
      governorate: b.governorate || '', lat: typeof b.lat === 'number' ? b.lat : null, lng: typeof b.lng === 'number' ? b.lng : null
    };
  }).filter(function (b) { return b.points > 0 && b.kind !== 'store'; });
  try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), list: list })); } catch (e) { /* تجاهل */ }
  return list;
}
/* بطاقة العميل ورصيده من adam-gympass.js */
async function myPass() {
  const f = F();
  const email = myEmail();
  if (!f || !email) return { err: 'need_login' };
  const c = await getDoc(doc(f.db, 'clients', email));
  const code = c.exists() ? (c.data().gymPassCode || '') : '';
  if (!code) return { err: 'need_card' };
  let pass = null;
  try { const p = await getDoc(doc(f.db, 'gymPass', code)); pass = p.exists() ? p.data() : null; } catch (e) { pass = null; }
  const G = window.ADAM_GYM && window.ADAM_GYM._t;
  const bal = G && G.balanceOf ? G.balanceOf(pass, Date.now()) : { monthlyLeft: 0, pts: 0, total: 0 };
  return { code: code, pass: pass, bal: bal };
}

/* ------------------------------------------------------------ الواجهة */
function css() {
  if (document.getElementById('adam-pts-css')) return;
  const st = document.createElement('style');
  st.id = 'adam-pts-css';
  st.textContent = [
    '#ap-root{position:fixed;inset:0;z-index:9998;background:rgba(3,6,12,.72);display:flex;align-items:flex-end;justify-content:center}',
    '#ap-root.hidden{display:none}',
    '.ap-sheet{width:100%;max-width:520px;max-height:92vh;overflow:auto;background:#0d1424;color:#e8eef7;border:1px solid #212631;border-radius:22px 22px 0 0;font-family:Cairo,sans-serif}',
    '@media(min-width:700px){#ap-root{align-items:center}.ap-sheet{border-radius:22px}}',
    '.ap-head{position:sticky;top:0;background:#0d1424;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:14px 16px;border-bottom:1px solid #212631;z-index:1}',
    '.ap-head b{font-size:18px}',
    '.ap-x{width:44px;height:44px;border-radius:50%;border:1px solid #5d6b82;background:transparent;color:#e8eef7;font-size:20px;cursor:pointer}',
    '.ap-body{padding:14px 16px 24px;display:flex;flex-direction:column;gap:12px}',
    '.ap-note{color:#93a5bd;font-size:13px;line-height:20px;margin:0}',
    '.ap-card{background:#141c2f;border:1px solid #212631;border-radius:16px;padding:12px 14px;display:flex;flex-direction:column;gap:8px}',
    '.ap-lead{border-top:3px solid #22c55e}',
    '.ap-row{display:flex;align-items:center;gap:10px}',
    '.ap-grow{flex:1;min-width:0;display:flex;flex-direction:column}',
    '.ap-pts{display:inline-flex;align-items:center;padding:3px 10px;border-radius:999px;background:#0f2a1c;color:#22c55e;font-size:13px;font-weight:700;white-space:nowrap}',
    '.ap-btn{min-height:44px;border-radius:14px;border:1px solid #5d6b82;background:transparent;color:#e8eef7;font:600 14px Cairo,sans-serif;padding:0 14px;cursor:pointer}',
    '.ap-btn.pri{background:#22c55e;border-color:#22c55e;color:#04200e;font-weight:700;width:100%;min-height:48px}',
    '.ap-btn:disabled{opacity:.4}',
    '.ap-btn:focus-visible,.ap-x:focus-visible,.ap-item:focus-visible,.ap-pack:focus-visible{outline:2px solid #7cc4ff;outline-offset:2px}',
    '.ap-item{display:flex;align-items:center;gap:12px;width:100%;text-align:start;background:transparent;border:0;border-bottom:1px solid #212631;color:inherit;padding:10px 0;font-family:inherit;cursor:pointer}',
    '.ap-item img,.ap-ph{width:64px;height:64px;border-radius:12px;object-fit:cover;flex:none;background:#0b1220}',
    '.ap-item b{font-size:15px;line-height:22px}',
    '.ap-sel{min-height:44px;border-radius:12px;border:1px solid #5d6b82;background:#0d1424;color:#e8eef7;font:14px Cairo,sans-serif;padding:0 10px}',
    '.ap-packs{display:flex;gap:8px}',
    '.ap-pack{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 4px;border-radius:14px;border:1px solid #5d6b82;background:transparent;color:#e8eef7;font-family:inherit;cursor:pointer}',
    '.ap-pack[aria-pressed="true"]{border:2px solid #22c55e;background:#0f2a1c}',
    '.ap-pack b{font-size:22px;line-height:30px}',
    '.ap-f{display:flex;flex-direction:column;gap:4px;font-size:13px;color:#93a5bd}',
    '.ap-f input,.ap-f select{min-height:44px;border-radius:12px;border:1px solid #5d6b82;background:#0d1424;color:#e8eef7;font:14px Cairo,sans-serif;padding:0 10px}',
    '.ap-chk{display:flex;align-items:center;gap:8px;font-size:14px}',
    '.ap-msg{min-height:20px;font-size:13px;color:#fbbf24;margin:0}',
    '.ap-photos{display:flex;gap:8px;overflow-x:auto}',
    '.ap-photos img{height:180px;border-radius:14px;object-fit:cover;flex:none;max-width:90%}',
    '.ap-entry{display:flex;align-items:center;gap:12px;margin:12px 0;padding:12px 14px;border:1px solid rgba(255,255,255,.1);border-radius:18px;background:linear-gradient(160deg,rgba(255,255,255,.06),rgba(255,255,255,.02))}',
    '.ap-entry img{width:48px;height:48px;border-radius:12px;object-fit:cover;flex:none}',
    '.ap-entry .ap-grow b{font-size:15px}.ap-entry .ap-grow small{color:#93a5bd;font-size:13px}',
    '.ap-entry button{min-height:44px;border-radius:14px;border:0;background:#22c55e;color:#04200e;font:700 14px Cairo,sans-serif;padding:0 14px;cursor:pointer;flex:none}',
    'html.ios-app .ap-price{display:none!important}'
  ].join('\n');
  document.head.appendChild(st);
}
let root = null;
function shell(title, inner, onBack) {
  css();
  if (!root) {
    root = document.createElement('div');
    root.id = 'ap-root';
    root.className = 'hidden';
    root.addEventListener('click', function (e) { if (e.target === root) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root && !root.classList.contains('hidden')) close(); });
    document.body.appendChild(root);
  }
  root.setAttribute('dir', lang() === 'en' ? 'ltr' : 'rtl');
  root.innerHTML = '<div class="ap-sheet" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><div class="ap-head">' +
    (onBack ? '<button type="button" class="ap-btn" data-ap="back">' + esc(T('back')) + '</button>' : '') +
    '<b style="flex:1">' + esc(title) + '</b><button type="button" class="ap-x" aria-label="' + esc(T('close')) + '">×</button></div><div class="ap-body">' + inner + '</div></div>';
  root.classList.remove('hidden');
  root.querySelector('.ap-x').addEventListener('click', close);
  if (onBack) root.querySelector('[data-ap="back"]').addEventListener('click', onBack);
  setTimeout(function () { const x = root.querySelector('.ap-x'); if (x) x.focus(); }, 0);
  return root.querySelector('.ap-body');
}
function close() { if (root) { root.classList.add('hidden'); root.innerHTML = ''; } }
function iconUrl(n) { return 'adam-icons/' + n + '.webp'; }

/* ------------------------------------------------------------ الأقرب */
let here = null;
let govPick = '';
async function openNearby() {
  const body = shell(T('near_title'), '<p class="ap-note">…</p>');
  let list, st;
  try { [list, st] = await Promise.all([loadBranches(false), myPass().catch(function () { return { err: 'error' }; })]); }
  catch (e) { body.innerHTML = '<p class="ap-note">' + esc(T(e && e.code === 'permission-denied' ? 'no_network' : 'load_fail')) + '</p>'; return; }
  const balTxt = st && !st.err ? T('balance', { n: num(st.bal.total) }) : '';
  const govs = GOVS.ar.filter(function (g) { return list.some(function (b) { return b.governorate === g; }); });
  body.innerHTML =
    '<p class="ap-note">' + esc(T('near_sub')) + '</p>' +
    '<div class="ap-row"><button type="button" class="ap-btn" data-ap="loc">' + esc(T('use_location')) + '</button>' +
    '<label class="ap-grow"><span class="ap-note">' + esc(T('gov_label')) + '</span><select class="ap-sel" data-ap="gov"><option value="">' + esc(T('all_govs')) + '</option>' +
    govs.map(function (g) { return '<option value="' + esc(g) + '"' + (g === govPick ? ' selected' : '') + '>' + esc(govName(g)) + '</option>'; }).join('') + '</select></label></div>' +
    '<p class="ap-note" data-ap="locmsg" aria-live="polite">' + (here ? esc(T('loc_on')) : '') + '</p>' +
    (balTxt ? '<div class="ap-row"><span class="ap-grow" style="font-weight:700;color:#22c55e">' + esc(balTxt) + '</span><button type="button" class="ap-btn ap-price" data-ap="topup">' + esc(T('topup')) + '</button></div>' : '') +
    '<div data-ap="list"></div>';
  const paint = function () {
    const box = body.querySelector('[data-ap="list"]');
    if (!list.length) { box.innerHTML = '<p class="ap-note">' + esc(T('no_network')) + '</p>'; return; }
    const items = sortBranches(list, here, govPick);
    if (!items.length) { box.innerHTML = '<p class="ap-note">' + esc(T('no_places')) + '</p>'; return; }
    box.innerHTML = items.map(function (b, i) {
      const where_ = [b.area, govName(b.governorate)].filter(Boolean).join(' · ');
      const dist = b.km != null ? T('km', { n: b.km < 10 ? b.km.toFixed(1) : Math.round(b.km) }) + ' · ' : '';
      return '<button type="button" class="ap-item" data-i="' + i + '"><span class="ap-ph" data-ph="' + esc(b.id) + '"></span><span class="ap-grow"><b>' + esc(b.companyName || b.name) + '</b>' +
        '<span class="ap-note">' + esc(b.name) + (where_ ? ' · ' + esc(where_) : '') + '</span><span class="ap-note">' + esc(dist + T('status_' + (b.status || 'open'))) + '</span></span>' +
        '<span class="ap-pts">' + esc(T('pts', { n: b.points })) + '</span></button>';
    }).join('');
    box.querySelectorAll('.ap-item').forEach(function (el) {
      el.addEventListener('click', function () { openBranch(items[Number(el.getAttribute('data-i'))], st); });
    });
    thumbs(items.slice(0, 12), box);
  };
  paint();
  body.querySelector('[data-ap="gov"]').addEventListener('change', function (e) { govPick = e.target.value; paint(); });
  body.querySelector('[data-ap="loc"]').addEventListener('click', function () {
    const msg = body.querySelector('[data-ap="locmsg"]');
    if (!navigator.geolocation) { msg.textContent = T('loc_denied'); return; }
    msg.textContent = T('locating');
    navigator.geolocation.getCurrentPosition(function (p) {
      here = { lat: p.coords.latitude, lng: p.coords.longitude };
      govPick = '';
      body.querySelector('[data-ap="gov"]').value = '';
      msg.textContent = T('loc_on');
      paint();
    }, function () { msg.textContent = T('loc_denied'); }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
  });
  const tb = body.querySelector('[data-ap="topup"]');
  if (tb) tb.addEventListener('click', function () { openWallet(openNearby); });
}
/* صورة أولى لكل فرع (طلب واحد لكل فرع ظاهر، بحد 12) */
async function thumbs(items, box) {
  for (const b of items) {
    try {
      const sn = await getDocs(query(collection(F().db, 'companyPhotos'), where('branchId', '==', b.id), limit(1)));
      const d = sn.docs[0] && sn.docs[0].data();
      const el = box.querySelector('[data-ph="' + CSS.escape(b.id) + '"]');
      if (d && typeof d.data === 'string' && /^data:image\/(jpeg|png|webp);base64,/.test(d.data) && el) {
        const img = document.createElement('img');
        img.alt = ''; img.src = d.data; el.replaceWith(img);
      }
    } catch (e) { /* بلا صورة */ }
  }
}

/* ------------------------------------------------------------ صفحة الفرع */
async function openBranch(b, st) {
  const cfg = await loadConfig();
  const have = st && !st.err ? st.bal.total : 0;
  const short = Math.max(0, b.points - have);
  const tel = String(b.phone || '').replace(/[^\d+]/g, '');
  const body = shell(b.companyName || b.name,
    '<div class="ap-photos" data-ap="photos"></div>' +
    '<div><b style="font-size:18px">' + esc(b.name) + '</b><p class="ap-note">' + esc([b.address, b.area, govName(b.governorate)].filter(Boolean).join(' · ')) + '</p></div>' +
    (b.hours ? '<p class="ap-note">' + esc(T('hours')) + ': ' + esc(b.hours) + '</p>' : '') +
    '<div class="ap-row">' + (b.mapUrl ? '<a class="ap-btn" style="display:inline-flex;align-items:center;text-decoration:none" target="_blank" rel="noopener" href="' + esc(b.mapUrl) + '">' + esc(T('open_maps')) + '</a>' : '') +
    (tel ? '<a class="ap-btn" style="display:inline-flex;align-items:center;text-decoration:none" href="tel:' + esc(tel) + '">' + esc(T('call')) + '</a>' : '') + '</div>' +
    '<div class="ap-card ap-lead"><div class="ap-row"><img src="' + iconUrl('training') + '" alt="" style="width:44px;height:44px;border-radius:12px"><div class="ap-grow"><b>' + esc(T('enter_with_card')) + '</b></div><span class="ap-pts" style="font-size:15px">' + esc(T('pts_visit', { n: b.points })) + '</span></div>' +
    '<p class="ap-note">' + esc(T('enter_hint')) + '</p>' +
    (st && st.err === 'need_login' ? '<p class="ap-msg">' + esc(T('need_login')) + '</p>' : '') +
    (st && !st.err && short > 0 ? '<p class="ap-msg">' + esc(T('not_enough', { have: have, need: b.points })) + '</p>' : '') +
    '<button type="button" class="ap-btn pri" data-ap="card">' + esc(T('open_card')) + '</button>' +
    (st && !st.err && short > 0 ? '<div class="ap-price"><button type="button" class="ap-btn" style="width:100%" data-ap="payvisit">' + esc(T('pay_visit', { p: num(visitPrice(cfg, short)) })) + '</button><p class="ap-note" style="margin-top:6px">' + esc(T('pay_visit_hint', { n: short })) + '</p></div>' : '') +
    '</div>' +
    (isIOSApp() ? '<p class="ap-note">' + esc(T('ios_note')) + '</p>' : ''),
    openNearby);
  body.querySelector('[data-ap="card"]').addEventListener('click', function () {
    close();
    if (window.ADAM_GYM && window.ADAM_GYM.openCard) window.ADAM_GYM.openCard();
  });
  const pv = body.querySelector('[data-ap="payvisit"]');
  if (pv) pv.addEventListener('click', function () {
    openBuy({ kind: 'visit', points: short, price: visitPrice(cfg, short), branchId: b.id }, st, function () { openBranch(b, st); });
  });
  try {
    const sn = await getDocs(query(collection(F().db, 'companyPhotos'), where('branchId', '==', b.id), limit(8)));
    const box = body.querySelector('[data-ap="photos"]');
    sn.docs.map(function (d) { return d.data(); }).sort(function (x, y) { return (x.order || 0) - (y.order || 0); }).forEach(function (p) {
      if (typeof p.data !== 'string' || !/^data:image\/(jpeg|png|webp);base64,/.test(p.data)) return;
      const img = document.createElement('img');
      img.src = p.data; img.alt = p.caption ? String(p.caption).slice(0, 80) : '';
      box.appendChild(img);
    });
  } catch (e) { /* بلا صور */ }
}

/* ------------------------------------------------------------ الرصيد والشراء */
function fmtDate(ms) {
  try { return new Date(ms).toLocaleDateString(lang() === 'en' ? 'en-GB' : 'ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }); }
  catch (e) { return ''; }
}
async function openWallet(onBack) {
  const body = shell(T('wallet_title'), '<p class="ap-note">…</p>', onBack);
  let st;
  try { st = await myPass(); } catch (e) { st = { err: 'load_fail' }; }
  if (st.err) {
    body.innerHTML = '<p class="ap-note">' + esc(T(st.err)) + '</p>' +
      (st.err === 'need_card' ? '<button type="button" class="ap-btn pri" data-ap="card">' + esc(T('open_card')) + '</button>' : '');
    const cb = body.querySelector('[data-ap="card"]');
    if (cb) cb.addEventListener('click', function () { close(); if (window.ADAM_GYM) window.ADAM_GYM.openCard(); });
    return;
  }
  const cfg = await loadConfig();
  const exp = Number(st.pass && st.pass.ptsExp) || 0;
  let orders = [];
  try {
    const sn = await getDocs(query(collection(F().db, 'pointsOrders'), where('uid', '==', myUid()), limit(20)));
    orders = sn.docs.map(function (d) { return d.data(); }).sort(function (a, b) { return ((b.createdAt && b.createdAt.seconds) || 0) - ((a.createdAt && a.createdAt.seconds) || 0); }).slice(0, 5);
  } catch (e) { orders = []; }
  body.innerHTML =
    '<p class="ap-note">' + esc(T('wallet_sub')) + '</p>' +
    '<div class="ap-card ap-lead"><span class="ap-note">' + esc(T('now_balance')) + '</span><div><b style="font-size:40px;line-height:48px">' + num(st.bal.total) + '</b> ' + esc(T('pack_pts')) + '</div>' +
    '<p class="ap-note">' + esc(T('from_monthly', { n: st.bal.monthlyLeft })) + '</p>' +
    '<p class="ap-note">' + esc(st.bal.pts ? T('from_bought', { n: st.bal.pts, d: exp ? fmtDate(exp) : '—' }) : T('bought_none')) + '</p></div>' +
    '<div class="ap-price"><b style="font-size:16px">' + esc(T('buy_title')) + '</b><div class="ap-packs" style="margin-top:8px">' +
    cfg.packs.map(function (p, i) {
      return '<button type="button" class="ap-pack" data-pk="' + i + '" aria-pressed="' + (i === 1 || cfg.packs.length === 1 ? 'true' : 'false') + '"><b>' + num(p.points) + '</b><span style="font-size:13px">' + esc(T('pack_pts')) + '</span><span style="font-size:13px;color:#22c55e;font-weight:700">' + esc(T('egp', { p: num(p.price) })) + '</span></button>';
    }).join('') + '</div><button type="button" class="ap-btn pri" style="margin-top:10px" data-ap="buy"></button></div>' +
    (isIOSApp() ? '<p class="ap-note">' + esc(T('ios_note')) + '</p>' : '') +
    (orders.length ? '<div class="ap-card"><b>' + esc(T('my_orders')) + '</b>' + orders.map(function (o) {
      return '<div class="ap-row"><span class="ap-grow">' + esc(T('pts', { n: o.points })) + '</span><span class="ap-note">' + esc(T('st_' + (o.status || 'pending'))) + '</span></div>';
    }).join('') + '</div>' : '') +
    '<p class="ap-note">' + esc(T('separate')) + '</p>';
  let pick = Math.min(1, cfg.packs.length - 1);
  const btn = body.querySelector('[data-ap="buy"]');
  const paintBtn = function () { btn.textContent = T('buy_btn', { n: num(cfg.packs[pick].points) }); };
  paintBtn();
  body.querySelectorAll('.ap-pack').forEach(function (el) {
    el.addEventListener('click', function () {
      pick = Number(el.getAttribute('data-pk'));
      body.querySelectorAll('.ap-pack').forEach(function (x) { x.setAttribute('aria-pressed', x === el ? 'true' : 'false'); });
      paintBtn();
    });
  });
  btn.addEventListener('click', function () {
    const p = cfg.packs[pick];
    openBuy({ kind: 'pack', points: p.points, price: p.price, branchId: '' }, st, function () { openWallet(onBack); });
  });
}
async function openBuy(o, st, onBack) {
  if (isIOSApp()) return;
  let pay = {};
  try { const s = await getDoc(doc(F().db, 'settings', 'payment')); pay = s.exists() ? s.data() : {}; } catch (e) { pay = {}; }
  const methods = [['vodafone', 'pay_vodafone', pay.vodafoneNumber], ['instapay', 'pay_instapay', pay.instapayHandle], ['bank', 'pay_bank', pay.bankDetails]].filter(function (m) { return m[2]; });
  const body = shell(T('buy_title'),
    '<div class="ap-card ap-lead"><b style="font-size:20px">' + esc(T('pts', { n: num(o.points) })) + ' · ' + esc(T('egp', { p: num(o.price) })) + '</b>' +
    (o.kind === 'visit' ? '<p class="ap-note">' + esc(T('pay_visit_hint', { n: o.points })) + '</p>' : '') + '</div>' +
    '<label class="ap-f"><span>' + esc(T('pay_how')) + '</span><select data-ap="m"><option value=""></option>' +
    (methods.length ? methods : [['vodafone', 'pay_vodafone', ''], ['instapay', 'pay_instapay', ''], ['bank', 'pay_bank', '']]).map(function (m) { return '<option value="' + m[0] + '">' + esc(T(m[1])) + '</option>'; }).join('') + '</select></label>' +
    '<p class="ap-note" data-ap="to" style="direction:ltr;text-align:start"></p>' +
    '<label class="ap-f"><span>' + esc(T('ref_label')) + '</span><input data-ap="ref" type="text" dir="ltr" maxlength="60" autocomplete="off"></label>' +
    '<p class="ap-msg" data-ap="msg" aria-live="polite"></p>' +
    '<button type="button" class="ap-btn pri" data-ap="send">' + esc(T('buy_btn', { n: num(o.points) })) + '</button>',
    onBack);
  const sel = body.querySelector('[data-ap="m"]');
  sel.addEventListener('change', function () {
    const m = methods.filter(function (x) { return x[0] === sel.value; })[0];
    body.querySelector('[data-ap="to"]').textContent = m ? T('pay_to', { v: m[2] }) : '';
  });
  body.querySelector('[data-ap="send"]').addEventListener('click', async function (e) {
    const sendBtn = e.currentTarget;
    const msg = body.querySelector('[data-ap="msg"]');
    const ref = body.querySelector('[data-ap="ref"]').value.trim();
    if (!sel.value || !ref) { msg.textContent = T('need_ref'); return; }
    sendBtn.disabled = true;
    try {
      await addDoc(collection(F().db, 'pointsOrders'), {
        uid: myUid(), email: myEmail(), code: st.code, kind: o.kind, branchId: o.branchId || '',
        points: Math.round(o.points), priceEgp: Math.round(o.price), method: sel.value, ref: ref.slice(0, 60),
        status: 'pending', createdAt: serverTimestamp()
      });
      body.innerHTML = '<div class="ap-card ap-lead"><b>' + esc(T('order_sent')) + '</b></div><button type="button" class="ap-btn" data-ap="ok">' + esc(T('back')) + '</button>';
      body.querySelector('[data-ap="ok"]').addEventListener('click', onBack);
    } catch (err) {
      sendBtn.disabled = false;
      msg.textContent = (err && err.code === 'permission-denied') ? T('not_ready') : T('order_fail');
    }
  });
}

/* ------------------------------------------------------------ مدخل العميل */
/* المدخل يظهر للعميل فقط بعد أن يُضاف مكان واحد على الأقل إلى الشبكة (نتيجة محفوظة ساعة) */
let networkReady = null;
function checkNetwork() {
  if (networkReady !== null || !F()) return;
  networkReady = false;
  loadBranches(false).then(function (l) { networkReady = l.length > 0; if (networkReady) decorate(); }).catch(function () { networkReady = false; });
}
function decorate() {
  const scr = document.getElementById('client-profile-screen');
  if (!scr) return;
  checkNetwork();
  if (!networkReady) return;
  let box = document.getElementById('ap-entry');
  if (!box) {
    box = document.createElement('div');
    box.id = 'ap-entry';
    box.className = 'ap-entry';
    box.innerHTML = '<img src="' + iconUrl('walk') + '" alt=""><div class="ap-grow"><b></b><small></small></div><button type="button"></button>';
    box.querySelector('button').addEventListener('click', openNearby);
    const card = document.getElementById('ag-entry');
    if (card && card.parentNode === scr) scr.insertBefore(box, card); else scr.insertBefore(box, scr.firstChild);
    css();
  }
  box.querySelector('b').textContent = T('entry_title');
  box.querySelector('small').textContent = T('entry_sub');
  box.querySelector('button').textContent = T('entry_btn');
}

/* ------------------------------------------------------------ الإدارة */
function field(id, label, value, type) {
  return '<label class="ap-f"><span>' + esc(label) + '</span><input id="' + id + '" type="' + (type || 'text') + '" value="' + esc(value == null ? '' : value) + '"' + (type === 'number' ? ' step="any"' : '') + '></label>';
}
async function openAdmin() {
  const f = F();
  if (!f || !f.auth.currentUser) return;
  const body = shell(T('adm_title'),
    '<div class="ap-card"><b>' + esc(T('adm_orders')) + '</b><div data-ap="orders" class="ap-note">…</div></div>' +
    '<div class="ap-card"><b>' + esc(T('adm_branches')) + '</b><div data-ap="branches" class="ap-note">…</div></div>' +
    '<div class="ap-card"><b>' + esc(T('adm_cfg')) + '</b><div data-ap="cfg">…</div></div>');
  admOrders(body); admBranches(body); admConfig(body);
}
async function admOrders(body) {
  const box = body.querySelector('[data-ap="orders"]');
  let docs;
  try { docs = (await getDocs(query(collection(F().db, 'pointsOrders'), where('status', '==', 'pending'), limit(50)))).docs; }
  catch (e) { box.textContent = T('adm_fail'); return; }
  if (!docs.length) { box.textContent = T('adm_no_orders'); return; }
  const cfg = await loadConfig();
  box.innerHTML = docs.map(function (d, i) {
    const o = d.data();
    return '<div class="ap-row" style="padding:6px 0;border-bottom:1px solid #212631"><span class="ap-grow" style="color:#e8eef7">' +
      esc(T('adm_order_line', { e: o.email || '', n: o.points, p: o.priceEgp, m: T('pay_' + (o.method || 'bank')), r: o.ref || '' })) +
      '</span><button type="button" class="ap-btn" data-ok="' + i + '">' + esc(T('adm_confirm')) + '</button><button type="button" class="ap-btn" data-no="' + i + '">' + esc(T('adm_reject')) + '</button></div>';
  }).join('');
  box.querySelectorAll('[data-ok]').forEach(function (b) {
    b.addEventListener('click', async function () {
      const d = docs[Number(b.getAttribute('data-ok'))];
      const o = d.data();
      b.disabled = true;
      try {
        const pref = doc(F().db, 'gymPass', o.code);
        const ps = await getDoc(pref);
        const old = ps.exists() ? ps.data() : {};
        const months = Math.max(1, Number(cfg.validMonths) || 6);
        const until = Date.now() + months * 30 * 24 * 3600 * 1000;
        const oldExp = Number(old.ptsExp) || 0;
        const oldPts = (oldExp && oldExp < Date.now()) ? 0 : (Number(old.pts) || 0);
        const bt = writeBatch(F().db);
        bt.update(d.ref, { status: 'paid', doneBy: myEmail(), doneAt: serverTimestamp() });
        bt.set(pref, { pts: oldPts + Math.round(o.points), ptsExp: Math.max(oldExp, until) }, { merge: true });
        await bt.commit();
        b.closest('.ap-row').innerHTML = '<span class="ap-note">' + esc(T('adm_done')) + '</span>';
      } catch (e) { b.disabled = false; b.textContent = T('adm_fail'); }
    });
  });
  box.querySelectorAll('[data-no]').forEach(function (b) {
    b.addEventListener('click', async function () {
      const d = docs[Number(b.getAttribute('data-no'))];
      b.disabled = true;
      try {
        await setDoc(d.ref, { status: 'rejected', doneBy: myEmail(), doneAt: serverTimestamp() }, { merge: true });
        b.closest('.ap-row').innerHTML = '<span class="ap-note">' + esc(T('adm_done')) + '</span>';
      } catch (e) { b.disabled = false; b.textContent = T('adm_fail'); }
    });
  });
}
let admGyms = [];
async function admBranches(body) {
  const box = body.querySelector('[data-ap="branches"]');
  let docs;
  try {
    const [bs, gs] = await Promise.all([getDocs(collection(F().db, 'companyBranches')), getDocs(collection(F().db, 'gyms')).catch(function () { return { docs: [] }; })]);
    docs = bs.docs.filter(function (d) { return (d.data().kind || 'gym') !== 'store'; });
    admGyms = gs.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); });
  } catch (e) { box.textContent = T('adm_fail'); return; }
  if (!docs.length) { box.textContent = T('adm_no_branches'); return; }
  box.innerHTML = docs.map(function (d, i) {
    const b = d.data();
    return '<div class="ap-row" style="padding:6px 0;border-bottom:1px solid #212631"><span class="ap-grow"><b style="color:#e8eef7">' + esc((b.companyName || b.companyEmail || '') + ' · ' + (b.name || '')) + '</b>' +
      '<span>' + esc(T('adm_suggested', { n: b.visitPoints || 0 })) + ' · ' + esc(b.networkOn ? T('adm_in_network', { n: b.approvedPoints || 0 }) : T('adm_off_network')) + '</span></span>' +
      '<button type="button" class="ap-btn" data-ed="' + i + '">' + esc(T('adm_edit')) + '</button></div>';
  }).join('');
  box.querySelectorAll('[data-ed]').forEach(function (b) {
    b.addEventListener('click', function () { editBranch(docs[Number(b.getAttribute('data-ed'))]); });
  });
}
function editBranch(d) {
  const b = d.data();
  const body = shell((b.companyName || '') + ' · ' + (b.name || ''),
    '<p class="ap-note">' + esc(T('adm_suggested', { n: b.visitPoints || 0 })) + '</p>' +
    '<label class="ap-chk"><input id="ap-on" type="checkbox"' + (b.networkOn ? ' checked' : '') + '> ' + esc(T('adm_net_on')) + '</label>' +
    field('ap-pt', T('adm_points'), b.approvedPoints || b.visitPoints || 10, 'number') +
    '<label class="ap-f"><span>' + esc(T('adm_gov')) + '</span><select id="ap-gov"><option value=""></option>' +
    GOVS.ar.map(function (g) { return '<option value="' + esc(g) + '"' + (g === b.governorate ? ' selected' : '') + '>' + esc(govName(g)) + '</option>'; }).join('') + '</select></label>' +
    '<div class="ap-row">' + field('ap-lat', T('adm_lat'), b.lat, 'number') + field('ap-lng', T('adm_lng'), b.lng, 'number') + '</div>' +
    (b.mapUrl ? '<button type="button" class="ap-btn" id="ap-frommap">' + esc(T('adm_from_map')) + '</button>' : '') +
    '<label class="ap-f"><span>' + esc(T('adm_gym')) + '</span><select id="ap-gym"><option value="">' + esc(T('adm_gym_none')) + '</option>' +
    admGyms.map(function (g) { const n = g.name && typeof g.name === 'object' ? (g.name[lang()] || g.name.ar) : g.name; return '<option value="' + esc(g.id) + '"' + (g.id === b.gymId ? ' selected' : '') + '>' + esc(n || g.id) + '</option>'; }).join('') + '</select></label>' +
    '<p class="ap-note">' + esc(T('adm_gym_hint')) + '</p>' +
    '<p class="ap-msg" id="ap-bmsg"></p>' +
    '<div class="ap-row"><button type="button" class="ap-btn pri" id="ap-bsave">' + esc(T('adm_save')) + '</button></div>',
    openAdmin);
  const fm = body.querySelector('#ap-frommap');
  if (fm) fm.addEventListener('click', function () {
    const ll = latLngFromMapUrl(b.mapUrl);
    if (ll) { body.querySelector('#ap-lat').value = ll.lat; body.querySelector('#ap-lng').value = ll.lng; }
    else body.querySelector('#ap-bmsg').textContent = '—';
  });
  body.querySelector('#ap-bsave').addEventListener('click', async function () {
    const msg = body.querySelector('#ap-bmsg');
    const pts = Math.max(1, Math.min(500, Math.round(Number(body.querySelector('#ap-pt').value) || 0)));
    const lat = parseFloat(body.querySelector('#ap-lat').value), lng = parseFloat(body.querySelector('#ap-lng').value);
    const gymId = body.querySelector('#ap-gym').value;
    const data = {
      networkOn: body.querySelector('#ap-on').checked,
      approvedPoints: pts,
      governorate: body.querySelector('#ap-gov').value,
      gymId: gymId
    };
    if (isFinite(lat) && isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) { data.lat = lat; data.lng = lng; }
    const bt = writeBatch(F().db);
    bt.update(d.ref, data);
    if (gymId) bt.set(doc(F().db, 'gyms', gymId), { credits: pts, updatedAt: serverTimestamp(), updatedBy: myEmail() }, { merge: true });
    try { await bt.commit(); } catch (e) { msg.textContent = T('adm_fail'); return; }
    try { sessionStorage.removeItem(CACHE_KEY); } catch (e) { /* تجاهل */ }
    openAdmin();
  });
}
async function admConfig(body) {
  const box = body.querySelector('[data-ap="cfg"]');
  const cfg = await loadConfig();
  const packs = cfg.packs.slice(0, 3);
  while (packs.length < 3) packs.push({ points: '', price: '' });
  box.innerHTML = field('ap-unit', T('adm_unit'), cfg.unitPrice, 'number') + field('ap-mk', T('adm_markup'), cfg.visitMarkup, 'number') + field('ap-vm', T('adm_valid'), cfg.validMonths, 'number') +
    packs.map(function (p, i) {
      return '<div class="ap-row">' + field('ap-pp' + i, T('adm_pack', { i: i + 1 }), p.points, 'number') + field('ap-pr' + i, T('egp', { p: '' }).trim(), p.price, 'number') + '</div>';
    }).join('') +
    '<p class="ap-msg" id="ap-cmsg"></p><button type="button" class="ap-btn pri" id="ap-csave">' + esc(T('adm_save')) + '</button>';
  box.querySelector('#ap-csave').addEventListener('click', async function () {
    const msg = box.querySelector('#ap-cmsg');
    const v = function (id) { return Number(box.querySelector('#' + id).value); };
    const out = [];
    for (let i = 0; i < 3; i++) {
      const pt = Math.round(v('ap-pp' + i)), pr = Math.round(v('ap-pr' + i));
      if (pt > 0 && pr > 0) out.push({ points: Math.min(5000, pt), price: Math.min(500000, pr) });
    }
    const data = {
      unitPrice: Math.max(1, v('ap-unit') || DEFAULT_CFG.unitPrice),
      visitMarkup: Math.max(0, Math.min(200, v('ap-mk') || 0)),
      validMonths: Math.max(1, Math.min(24, Math.round(v('ap-vm') || 6))),
      packs: out.length ? out : DEFAULT_CFG.packs,
      updatedAt: serverTimestamp(), updatedBy: myEmail()
    };
    try { await setDoc(doc(F().db, 'pointsConfig', 'main'), data); msg.textContent = T('adm_done'); }
    catch (e) { msg.textContent = T('adm_fail'); }
  });
}
function decorateAdmin() {
  const scr = document.getElementById('admin-panel-screen');
  if (!scr) return;
  let box = document.getElementById('ap-admin-entry');
  if (!box) {
    box = document.createElement('div');
    box.id = 'ap-admin-entry';
    box.className = 'ap-entry';
    box.innerHTML = '<img src="' + iconUrl('card') + '" alt=""><div class="ap-grow"><b></b><small></small></div><button type="button"></button>';
    box.querySelector('button').addEventListener('click', openAdmin);
    const after = document.getElementById('ag-admin-entry');
    if (after && after.parentNode === scr) scr.insertBefore(box, after.nextSibling); else scr.appendChild(box);
    css();
  }
  box.querySelector('b').textContent = T('adm_entry_title');
  box.querySelector('small').textContent = T('adm_entry_sub');
  box.querySelector('button').textContent = T('adm_entry_btn');
}

function init() {
  decorate();
  decorateAdmin();
  let t = 0;
  new MutationObserver(function () {
    if (t) return;
    t = setTimeout(function () { t = 0; decorate(); decorateAdmin(); }, 400);
  }).observe(document.body, { childList: true, subtree: true });
  new MutationObserver(function () { decorate(); decorateAdmin(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
}

window.ADAM_POINTS = {
  openNearby: openNearby, openWallet: openWallet, openAdmin: openAdmin, close: close,
  _t: { distanceKm: distanceKm, sortBranches: sortBranches, visitPrice: visitPrice, latLngFromMapUrl: latLngFromMapUrl, govName: govName, DEFAULT_CFG: DEFAULT_CFG }
};

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
