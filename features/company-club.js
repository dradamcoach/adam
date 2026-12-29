/*
 * ADAM — لوحة الشركة: الكلاسات والأعضاء (جيم/نادي) والطلبات والمبيعات (متجر)
 * شاشات 15 و16 و297 و298. البيانات: companyClasses / companyMembers / companyOrders
 * (القواعد: كل شركة تشوف بياناتها بس). بتتنادى من company-store.js.
 */
import { collection, getDocs, query, where, doc, setDoc, updateDoc, deleteDoc } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

const TX = {
  ar: {
    classes: 'كلاسات النادي', today: 'اليوم', members: 'أعضاء النادي', orders: 'طلبات المتجر', back: 'رجوع',
    none_c: 'لا توجد كلاسات قادمة. أضف أول كلاس.', add_class: '+ أضف كلاس', edit_class: 'تعديل الكلاس',
    name: 'اسم الكلاس', coach: 'اسم المدرب', date: 'التاريخ', time: 'الساعة', seats: 'المقاعد', price: 'السعر (ج.م)', repeat: 'كرّر أسبوعيًا 4 أسابيع',
    save: 'حفظ', cancel: 'إلغاء', del: 'احذف', del_sure: 'اضغط مرة أخرى للحذف', failed: 'تعذّر الحفظ. تحقق من الاتصال وحاول مرة أخرى.',
    need_name: 'اكتب الاسم أولًا.', seats_low: 'لا يمكن أن تقل المقاعد عن المحجوز.',
    f_all: 'الكل', f_on: 'اشتراك ساري', f_soon: 'ينتهي قريبًا', f_off: 'منتهٍ', 
    add_member: '+ عضو جديد', m_name: 'اسم العضو', m_phone: 'رقم الموبايل (اختياري)', m_months: 'مدة الاشتراك', m1: 'شهر', m3: '3 أشهر', m6: '6 أشهر', m12: 'سنة',
    on: 'ساري', off: 'منتهٍ', renew: 'جدّد', ends_in: 'ينتهي بعد {n} يوم', ends_on: 'ينتهي {d}', ended: 'انتهى {d}', none_m: 'لا يوجد أعضاء في هذه القائمة.',
    st_new: 'طلب جديد', st_preparing: 'قيد التجهيز', st_shipped: 'تم الشحن', st_delivered: 'تم التسليم', st_cancelled: 'ملغي',
    go_preparing: 'ابدأ التجهيز', go_shipped: 'تم الشحن', go_delivered: 'تم التسليم', go_cancelled: 'إلغاء الطلب', none_o: 'لا توجد طلبات بعد.',
    week: 'مبيعات الأسبوع', latest: 'آخر الطلبات', egp: 'ج.م', s_classes: 'كلاسات اليوم', s_booked: 'حجزًا قادمًا', s_members: 'عضو ساري', s_orders: 'طلبات اليوم', s_wait: 'بانتظار الشحن', s_products: 'منتجًا'
  },
  en: {
    classes: 'Classes', today: 'Today', members: 'Members', orders: 'Store orders', back: 'Back',
    none_c: 'No upcoming classes. Add the first one.', add_class: '+ Add class', edit_class: 'Edit class',
    name: 'Class name', coach: 'Coach name', date: 'Date', time: 'Time', seats: 'Seats', price: 'Price (EGP)', repeat: 'Repeat weekly for 4 weeks',
    save: 'Save', cancel: 'Cancel', del: 'Delete', del_sure: 'Tap again to delete', failed: 'Could not save. Check the connection and try again.',
    need_name: 'Enter a name first.', seats_low: 'Seats cannot be fewer than bookings.',
    f_all: 'All', f_on: 'Active', f_soon: 'Ending soon', f_off: 'Ended', 
    add_member: '+ New member', m_name: 'Member name', m_phone: 'Mobile (optional)', m_months: 'Membership length', m1: '1 month', m3: '3 months', m6: '6 months', m12: '1 year',
    on: 'Active', off: 'Ended', renew: 'Renew', ends_in: 'Ends in {n} days', ends_on: 'Ends {d}', ended: 'Ended {d}', none_m: 'No members in this list.',
    st_new: 'New order', st_preparing: 'Preparing', st_shipped: 'Shipped', st_delivered: 'Delivered', st_cancelled: 'Cancelled',
    go_preparing: 'Start preparing', go_shipped: 'Mark shipped', go_delivered: 'Mark delivered', go_cancelled: 'Cancel order', none_o: 'No orders yet.',
    week: 'Sales this week', latest: 'Latest orders', egp: 'EGP', s_classes: 'Classes today', s_booked: 'Upcoming bookings', s_members: 'Active members', s_orders: 'Orders today', s_wait: 'To ship', s_products: 'Products'
  }
};
const NEXT = { new: 'preparing', preparing: 'shipped', shipped: 'delivered' };
const PLAN = { 1: 'm1', 3: 'm3', 6: 'm6', 12: 'm12' };

function tx(lang, k) { return (TX[lang] || TX.ar)[k] || TX.ar[k] || k; }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
export function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function addDays(key, n) { const p = key.split('-').map(Number); return dayKey(new Date(p[0], p[1] - 1, p[2] + n)); }
function addMonths(key, n) { const p = key.split('-').map(Number); const d = new Date(p[0], p[1] - 1 + n, p[2]); if (d.getDate() !== p[2]) d.setDate(0); return dayKey(d); }
function daysBetween(a, b) { const x = a.split('-').map(Number), y = b.split('-').map(Number); return Math.round((new Date(y[0], y[1] - 1, y[2]) - new Date(x[0], x[1] - 1, x[2])) / 86400000); }
function dateLabel(key, lang) { const p = String(key || '').split('-').map(Number); if (p.length !== 3 || !p[0]) return ''; return new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'ar-EG-u-nu-latn', { day: 'numeric', month: 'long' }).format(new Date(p[0], p[1] - 1, p[2])); }
export function timeLabel(t, lang) { const p = String(t || '').split(':').map(Number); if (p.length < 2) return ''; const h = p[0] % 12 || 12, pm = p[0] >= 12; return h + ':' + String(p[1]).padStart(2, '0') + ' ' + (lang === 'en' ? (pm ? 'PM' : 'AM') : (pm ? 'م' : 'ص')); }
function membersCount(n, lang) {
  if (lang === 'en') return n === 1 ? '1 member' : num(n) + ' members';
  return n === 1 ? 'عضو واحد' : n === 2 ? 'عضوان' : (n % 100 >= 3 && n % 100 <= 10) ? num(n) + ' أعضاء' : num(n) + ' عضوًا';
}
function num(n) { return Number(n || 0).toLocaleString('en-US'); }
function localDay(iso) { const d = new Date(iso); return isNaN(d) ? '' : dayKey(d); }

export async function loadClub(db, email) {
  const read = async function (coll) {
    try { const s = await getDocs(query(collection(db, coll), where('companyEmail', '==', email))); return s.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); }); }
    catch (e) { return []; }
  };
  const got = await Promise.all([read('companyClasses'), read('companyMembers'), read('companyOrders')]);
  return { classes: got[0], members: got[1], orders: got[2] };
}

function memberState(m, today) {
  if (!m.end || m.end < today) return 'off';
  return daysBetween(today, m.end) <= 7 ? 'soon' : 'on';
}

/* أرقام رأس اللوحة (التصميم المعتمد): [قيمة, تسمية] */
export function clubStats(club, store, products, lang) {
  const today = dayKey();
  if (store) {
    const wait = club.orders.filter(function (o) { return o.status === 'new' || o.status === 'preparing'; }).length;
    return [[club.orders.filter(function (o) { return localDay(o.createdAt) === today; }).length, tx(lang, 's_orders')], [wait, tx(lang, 's_wait')], [products, tx(lang, 's_products')]];
  }
  return [
    [club.classes.filter(function (c) { return c.day === today; }).length, tx(lang, 's_classes')],
    [club.classes.filter(function (c) { return c.day >= today; }).reduce(function (s, c) { return s + (Number(c.booked) || 0); }, 0), tx(lang, 's_booked')],
    [club.members.filter(function (m) { return memberState(m, today) !== 'off'; }).length, tx(lang, 's_members')]
  ];
}

/* رسم مبيعات آخر 7 أيام + آخر 3 طلبات (شاشة 16) */
export function salesHtml(club, lang) {
  const today = dayKey();
  const days = [];
  for (let i = 6; i >= 0; i--) days.push(addDays(today, -i));
  const sums = days.map(function (k) { return club.orders.filter(function (o) { return o.status !== 'cancelled' && localDay(o.createdAt) === k; }).reduce(function (s, o) { return s + (Number(o.total) || 0); }, 0); });
  const max = Math.max.apply(null, sums.concat([1]));
  const total = sums.reduce(function (a, b) { return a + b; }, 0);
  const wd = new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'ar-EG', { weekday: lang === 'en' ? 'short' : 'long' });
  const bars = days.map(function (k, i) {
    const p = k.split('-').map(Number);
    return '<span class="coc-bar' + (i === 6 ? ' on' : '') + '"><i style="height:' + Math.max(4, Math.round(sums[i] / max * 100)) + '%"></i><small>' + esc(wd.format(new Date(p[0], p[1] - 1, p[2])).replace(/^ال/, '')) + '</small></span>';
  }).join('');
  const latest = club.orders.slice().sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); }).slice(0, 3);
  return '<div class="coc-week-h"><h2 class="cs-dash-h">' + esc(tx(lang, 'week')) + '</h2><span>' + num(total) + ' ' + esc(tx(lang, 'egp')) + '</span></div>' +
    '<div class="coc-chart">' + bars + '</div>' +
    (latest.length ? '<h2 class="cs-dash-h">' + esc(tx(lang, 'latest')) + '</h2>' + latest.map(function (o) {
      return '<div class="coc-mini"><b>' + esc((o.items && o.items[0] && o.items[0].name) || o.clientName) + '</b><small>' + esc(tx(lang, 'st_' + o.status)) + '</small></div>';
    }).join('') : '');
}

export function mountClub(box, view, ctx) {
  const lang = ctx.lang, db = ctx.db, me = ctx.email;
  const T = function (k) { return tx(lang, k); };
  const s = { form: false, edit: '', filter: 'all', msg: '', confirm: '' };
  box.dataset.view = view;
  box.dataset.lang = lang;

  function head(title, sub) { return '<div class="coc-head"><button type="button" class="ci-opt coc-back" data-cs-act="brback" aria-label="' + esc(T('back')) + '">←</button><h1 class="cs-dash-title" id="cs-title">' + esc(title) + '</h1>' + (sub ? '<p class="cs-dash-sub">' + esc(sub) + '</p>' : '') + '</div>'; }
  function input(id, label, type, value, extra) { return '<label class="coc-f"><span>' + esc(label) + '</span><input id="' + id + '" type="' + type + '" value="' + esc(value) + '"' + (extra || '') + '></label>'; }
  function msg() { return s.msg ? '<p class="at-msg cs-warn" aria-live="polite">' + esc(s.msg) + '</p>' : ''; }
  function main(label, act) { return '<button type="button" class="co-main coc-main" data-coc="' + act + '">' + esc(label) + '</button>'; }

  function classForm(c) {
    const isNew = !c;
    c = c || { name: '', coach: '', day: dayKey(), time: '18:00', seats: 20, price: '' };
    return '<div class="coc-form">' + (isNew ? '' : '<h2 class="cs-dash-h">' + esc(T('edit_class')) + '</h2>') +
      input('ccl-name', T('name'), 'text', c.name, ' maxlength="60"') +
      input('ccl-coach', T('coach'), 'text', c.coach || '', ' maxlength="40"') +
      input('ccl-date', T('date'), 'date', c.day, ' min="' + dayKey() + '"') +
      input('ccl-time', T('time'), 'time', c.time || '') +
      input('ccl-seats', T('seats'), 'number', c.seats, ' min="1" max="500" inputmode="numeric"') +
      input('ccl-price', T('price'), 'number', c.price === undefined ? '' : c.price, ' min="0" inputmode="decimal"') +
      (isNew ? '<label class="coc-check"><input type="checkbox" id="ccl-repeat"> ' + esc(T('repeat')) + '</label>' : '') +
      msg() + main(T('save'), isNew ? 'save' : 'update') +
      (isNew ? '' : '<button type="button" class="ci-opt" data-coc="delclass">' + esc(s.confirm === c.id ? T('del_sure') : T('del')) + '</button>') +
      '<button type="button" class="ci-opt" data-coc="closeform">' + esc(T('cancel')) + '</button></div>';
  }
  function classesView() {
    const today = dayKey();
    const list = ctx.club.classes.filter(function (c) { return c.day >= today; }).sort(function (a, b) { return (a.day + a.time).localeCompare(b.day + b.time); });
    const rows = list.map(function (c) {
      return '<button type="button" class="coc-row' + (s.edit === c.id ? ' on' : '') + '" data-coc="edit" data-id="' + esc(c.id) + '"><img src="assets/c/gym-classes.webp" alt="" aria-hidden="true"><span><b>' + esc(c.name) + ' · <bdi dir="ltr">' + (Number(c.booked) || 0) + '/' + (Number(c.seats) || 0) + '</bdi></b><small>' +
        esc([c.day === today ? '' : dateLabel(c.day, lang), timeLabel(c.time, lang), c.coach].filter(Boolean).join(' · ')) + '</small></span></button>';
    }).join('');
    const editing = s.edit && ctx.club.classes.filter(function (c) { return c.id === s.edit; })[0];
    return head(T('classes'), ctx.name + ' · ' + T('today')) +
      (rows || '<p class="at-sub">' + esc(T('none_c')) + '</p>') +
      (editing ? classForm(editing) : s.form ? classForm(null) : main(T('add_class'), 'addform'));
  }

  function membersView() {
    const today = dayKey();
    const all = ctx.club.members.slice().sort(function (a, b) { return String(a.name).localeCompare(String(b.name), 'ar'); });
    const shown = all.filter(function (m) { return s.filter === 'all' || memberState(m, today) === s.filter || (s.filter === 'on' && memberState(m, today) === 'soon'); });
    const chips = ['all', 'on', 'soon', 'off'].map(function (f) { return '<button type="button" class="coc-chip" data-coc="filter" data-f="' + f + '" aria-pressed="' + (s.filter === f) + '">' + esc(T('f_' + f)) + '</button>'; }).join('');
    const rows = shown.map(function (m) {
      const st = memberState(m, today);
      const sub = st === 'off' ? T('ended').replace('{d}', dateLabel(m.end, lang)) : st === 'soon' ? T('ends_in').replace('{n}', daysBetween(today, m.end)) : T('ends_on').replace('{d}', dateLabel(m.end, lang));
      return '<div class="coc-row' + (st === 'soon' ? ' on' : '') + '"><img src="assets/c/gym-members.webp" alt="" aria-hidden="true"><span><b>' + esc(m.name) + '</b><small>' + esc([m.plan, sub].filter(Boolean).join(' · ')) + '</small></span>' +
        (st === 'on' ? '<em>' + esc(T('on')) + '</em>' : '<button type="button" class="coc-renew" data-coc="renew" data-id="' + esc(m.id) + '">' + esc(T('renew')) + '</button>') + '</div>';
    }).join('');
    const form = '<div class="coc-form">' + input('ccl-name', T('m_name'), 'text', '', ' maxlength="60"') + input('ccl-phone', T('m_phone'), 'tel', '', ' maxlength="20" dir="ltr"') +
      '<label class="coc-f"><span>' + esc(T('m_months')) + '</span><select id="ccl-months">' + [1, 3, 6, 12].map(function (n) { return '<option value="' + n + '">' + esc(T(PLAN[n])) + '</option>'; }).join('') + '</select></label>' +
      msg() + main(T('save'), 'save') + '<button type="button" class="ci-opt" data-coc="closeform">' + esc(T('cancel')) + '</button></div>';
    return head(T('members'), membersCount(all.length, lang)) + '<div class="coc-chips">' + chips + '</div>' +
      (rows || '<p class="at-sub">' + esc(T('none_m')) + '</p>') + (s.form ? form : main(T('add_member'), 'addform'));
  }

  function ordersView() {
    const list = ctx.club.orders.slice().sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
    const rows = list.map(function (o) {
      const items = (o.items || []).map(function (i) { return esc(i.name) + ' × ' + (Number(i.qty) || 1); }).join('<br>');
      const next = NEXT[o.status];
      return '<div class="coc-order"><div class="coc-order-h"><b>' + esc(o.clientName) + '</b><em class="coc-st coc-st-' + esc(o.status) + '">' + esc(T('st_' + o.status)) + '</em></div>' +
        '<p>' + items + '</p><small>' + num(o.total) + ' ' + esc(T('egp')) + ' · ' + esc(dateLabel(localDay(o.createdAt), lang)) + '</small>' +
        '<small><a href="tel:' + esc(String(o.phone || '').replace(/[^\d+]/g, '')) + '" dir="ltr">' + esc(o.phone) + '</a> · ' + esc(o.address) + '</small>' +
        (next ? '<div class="coc-order-a"><button type="button" class="co-main" data-coc="status" data-id="' + esc(o.id) + '" data-v="' + next + '">' + esc(T('go_' + next)) + '</button>' +
          '<button type="button" class="ci-opt" data-coc="status" data-id="' + esc(o.id) + '" data-v="cancelled">' + esc(s.confirm === o.id ? T('del_sure') : T('go_cancelled')) + '</button></div>' : '') + '</div>';
    }).join('');
    return head(T('orders'), ctx.name) + msg() + (rows || '<p class="at-sub">' + esc(T('none_o')) + '</p>');
  }

  function draw() {
    box.innerHTML = view === 'classes' ? classesView() : view === 'members' ? membersView() : ordersView();
    if (ctx.changed) ctx.changed();
  }
  function val(id) { const el = box.querySelector('#' + id); return el ? String(el.value || '').trim() : ''; }
  function newId(p) { return p + '_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7); }

  async function run(fn) {
    s.msg = '';
    try { await fn(); } catch (e) { s.msg = T('failed'); }
    draw();
  }

  async function saveClass() {
    const name = val('ccl-name');
    if (!name) { s.msg = T('need_name'); const m = box.querySelector('.coc-form .at-msg'); if (!m) box.querySelector('.coc-form').insertAdjacentHTML('beforeend', msg()); else m.textContent = s.msg; return; }
    const base = {
      companyEmail: me, name: name.slice(0, 60), coach: val('ccl-coach').slice(0, 40), day: val('ccl-date') || dayKey(), time: val('ccl-time'),
      seats: Math.min(500, Math.max(1, Math.round(Number(val('ccl-seats')) || 20))), price: Math.max(0, Number(val('ccl-price')) || 0)
    };
    const weeks = box.querySelector('#ccl-repeat') && box.querySelector('#ccl-repeat').checked ? 4 : 1;
    await run(async function () {
      for (let w = 0; w < weeks; w++) {
        const id = newId('cls');
        const data = Object.assign({}, base, { day: addDays(base.day, w * 7), booked: 0, updatedAt: new Date().toISOString() });
        await setDoc(doc(db, 'companyClasses', id), data);
        ctx.club.classes.push(Object.assign({ id: id }, data));
      }
      s.form = false;
    });
  }
  async function updateClass() {
    const c = ctx.club.classes.filter(function (x) { return x.id === s.edit; })[0];
    if (!c) return;
    const seats = Math.min(500, Math.max(1, Math.round(Number(val('ccl-seats')) || c.seats)));
    if (seats < (Number(c.booked) || 0)) { s.msg = T('seats_low'); draw(); return; }
    const data = { companyEmail: me, name: (val('ccl-name') || c.name).slice(0, 60), coach: val('ccl-coach').slice(0, 40), day: val('ccl-date') || c.day, time: val('ccl-time'), seats: seats, price: Math.max(0, Number(val('ccl-price')) || 0), booked: Number(c.booked) || 0, updatedAt: new Date().toISOString() };
    await run(async function () { await setDoc(doc(db, 'companyClasses', c.id), data); Object.assign(c, data); s.edit = ''; });
  }
  async function saveMember() {
    const name = val('ccl-name');
    if (!name) { s.msg = T('need_name'); box.querySelector('.coc-form').insertAdjacentHTML('beforeend', msg()); return; }
    const months = Number(val('ccl-months')) || 1;
    const now = new Date().toISOString();
    const data = { companyEmail: me, name: name.slice(0, 60), phone: val('ccl-phone').slice(0, 20), plan: T(PLAN[months]), start: dayKey(), end: addMonths(dayKey(), months), createdAt: now, updatedAt: now };
    const id = newId('mem');
    await run(async function () { await setDoc(doc(db, 'companyMembers', id), data); ctx.club.members.push(Object.assign({ id: id }, data)); s.form = false; });
  }
  /* التجديد بنفس مدة الاشتراك الأخير، من آخر يوم له أو من النهاردة */
  async function renew(id) {
    const m = ctx.club.members.filter(function (x) { return x.id === id; })[0];
    if (!m) return;
    const len = m.start && m.end ? daysBetween(m.start, m.end) : 30;
    const months = len >= 330 ? 12 : len >= 150 ? 6 : len >= 75 ? 3 : 1;
    const from = m.end && m.end > dayKey() ? m.end : dayKey();
    const data = { companyEmail: me, name: m.name, phone: m.phone || '', plan: m.plan || T(PLAN[months]), start: from, end: addMonths(from, months), createdAt: m.createdAt || new Date().toISOString(), updatedAt: new Date().toISOString() };
    await run(async function () { await setDoc(doc(db, 'companyMembers', id), data); Object.assign(m, data); });
  }
  async function setStatus(id, v) {
    const o = ctx.club.orders.filter(function (x) { return x.id === id; })[0];
    if (!o) return;
    if (v === 'cancelled' && s.confirm !== id) { s.confirm = id; draw(); return; }
    s.confirm = '';
    const data = { status: v, updatedAt: new Date().toISOString() };
    await run(async function () { await updateDoc(doc(db, 'companyOrders', id), data); Object.assign(o, data); });
  }

  box.addEventListener('click', function (e) {
    const b = e.target.closest('[data-coc]');
    if (!b || !box.contains(b)) return;
    const a = b.getAttribute('data-coc'), id = b.getAttribute('data-id');
    if (a === 'addform') { s.form = true; s.edit = ''; s.msg = ''; draw(); const f = box.querySelector('#ccl-name'); if (f) f.focus(); return; }
    if (a === 'closeform') { s.form = false; s.edit = ''; s.msg = ''; draw(); return; }
    if (a === 'save') { if (view === 'classes') saveClass(); else saveMember(); return; }
    if (a === 'update') { updateClass(); return; }
    if (a === 'edit') { s.edit = id; s.form = false; s.msg = ''; s.confirm = ''; draw(); return; }
    if (a === 'delclass') {
      if (s.confirm !== s.edit) { s.confirm = s.edit; draw(); return; }
      const eid = s.edit;
      run(async function () { await deleteDoc(doc(db, 'companyClasses', eid)); ctx.club.classes = ctx.club.classes.filter(function (c) { return c.id !== eid; }); s.edit = ''; });
      return;
    }
    if (a === 'filter') { s.filter = b.getAttribute('data-f'); draw(); return; }
    if (a === 'renew') { renew(id); return; }
    if (a === 'status') { setStatus(id, b.getAttribute('data-v')); }
  });
  draw();
}
