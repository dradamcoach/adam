/*
 * المواعيد المتاحة للحجز عند المتخصصين.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من initSlots().
 */
import { doc, collection, getDocs, query, where, runTransaction } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { SESSION_TYPES } from '../providers.js';

let dropReadCache, setDoc, addDoc, updateDoc, deleteDoc, db, t, fill, setStatusMessage, clientsScreen, bookingsScreen, problemText, showScreen, loadClients, iconSvg, safeMapUrl, classInfoRow, classBookingBlocked, sessionTypesForSpecialty, sessionTypeName, bookingStatusName, fetchClientBookings, loadProviderBookings, notify, getLang, getCurrentProviderEmail, getCurrentProviderSpecialty, getCurrentProviderSpecialties, getCurrentProviderData, getClientEmail, getClientName;

export function initSlots(deps) {
  ({ dropReadCache, setDoc, addDoc, updateDoc, deleteDoc, db, t, fill, setStatusMessage, clientsScreen, bookingsScreen, problemText, showScreen, loadClients, iconSvg, safeMapUrl, classInfoRow, classBookingBlocked, sessionTypesForSpecialty, sessionTypeName, bookingStatusName, fetchClientBookings, loadProviderBookings, notify, getLang, getCurrentProviderEmail, getCurrentProviderSpecialty, getCurrentProviderSpecialties, getCurrentProviderData, getClientEmail, getClientName } = deps);

  document.getElementById('open-bookings-btn').addEventListener('click', function () {
    showScreen(bookingsScreen);
    buildSlotsPanel();
    loadProviderBookings();
  });

  document.getElementById('bookings-back-btn').addEventListener('click', function () {
    showScreen(clientsScreen);
    loadClients();
  });
}

/* ============ المواعيد المتاحة للحجز (مساج، علاج طبيعي، تأهيل، كشف...) ============
 * المتخصص يضيف مواعيد محددة: نوع الجلسة والتاريخ والساعة والمكان والموقع
 * والسعر. العميل يرى المواعيد المتاحة لفريقه ويحجز واحدًا بنفسه، فيُقفل
 * الموعد باسمه (bookedBy) ويُسجَّل حجز في bookings بكل التفاصيل.
 */
function pad2(n) { return (n < 10 ? '0' : '') + n; }

function localDateStr(d) {
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
}

function slotDate(slot) {
  const d = new Date(String(slot.date || '') + 'T' + String(slot.time || '00:00'));
  return isNaN(d.getTime()) ? null : d;
}

function slotIsFuture(slot) {
  const d = slotDate(slot);
  return !!d && d.getTime() > Date.now();
}

export function slotWhenText(slot) {
  const d = slotDate(slot);
  if (!d) return String(slot.date || '') + ' ' + String(slot.time || '');
  const loc = getLang() === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB';
  return d.toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long' }) +
    ' · ' + d.toLocaleTimeString(loc, { hour: 'numeric', minute: '2-digit' });
}

function sortSlots(list) {
  return list.sort(function (a, b) {
    return (String(a.date) + String(a.time)).localeCompare(String(b.date) + String(b.time));
  });
}

export function mapLinkEl(url) {
  const safe = safeMapUrl(url);
  if (!safe) return null;
  const link = document.createElement('a');
  link.className = 'class-map-link';
  link.href = safe;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.appendChild(iconSvg('pin', 'ui-icon'));
  const span = document.createElement('span');
  span.textContent = t('class_open_map');
  link.appendChild(span);
  return link;
}

function slotInfoBox(slot) {
  const box = document.createElement('div');
  box.className = 'class-info';
  classInfoRow(box, 'clock', slotWhenText(slot) + (slot.minutes ? ' · ' + fill('slot_minutes', { n: slot.minutes }) : ''));
  classInfoRow(box, 'pin', slot.place || '');
  if (slot.providerName) classInfoRow(box, 'profile', slot.providerName);
  const price = Number(slot.price);
  if (price > 0) classInfoRow(box, 'price', fill('class_price_label', { price: price }));
  const link = mapLinkEl(slot.mapUrl);
  if (link) box.appendChild(link);
  return box;
}

function providerSessionTypeKeys() {
  const keys = [];
  getCurrentProviderSpecialties().forEach(function (spec) {
    sessionTypesForSpecialty(spec).forEach(function (k) { if (keys.indexOf(k) === -1) keys.push(k); });
  });
  return keys.length ? keys : Object.keys(SESSION_TYPES);
}

async function fetchProviderSlots(email) {
  const snap = await getDocs(query(collection(db, 'slots'), where('providerEmail', '==', email)));
  return sortSlots(snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); }));
}

export async function fetchOpenSlotsFor(emails) {
  const list = emails.filter(Boolean).filter(function (e, i, a) { return a.indexOf(e) === i; });
  if (!list.length) return [];
  const snaps = await Promise.all(list.map(function (email) {
    return getDocs(query(collection(db, 'slots'), where('providerEmail', '==', email), where('bookedBy', '==', ''))).catch(function () { return null; });
  }));
  const all = [];
  snaps.forEach(function (snap) {
    if (!snap) return;
    snap.docs.forEach(function (d) { all.push(Object.assign({ id: d.id }, d.data())); });
  });
  return sortSlots(all.filter(function (s) { return !s.bookedBy && slotIsFuture(s); }));
}

let slotsPanelBuilt = false;

function buildSlotsPanel() {
  const panel = document.getElementById('slots-panel');
  if (!panel) return;
  if (slotsPanelBuilt) { loadProviderSlots(); return; }
  slotsPanelBuilt = true;
  panel.innerHTML = '';

  const title = document.createElement('h3');
  title.textContent = t('slots_title');
  title.className = 'bk-old';
  panel.appendChild(title);
  const hint = document.createElement('p');
  hint.className = 'hint-text bk-old';
  hint.textContent = t('slots_hint');
  panel.appendChild(hint);

  const form = document.createElement('div');
  form.className = 'slot-form';

  function labeled(labelKey, el) {
    const label = document.createElement('label');
    label.className = 'field-label';
    label.textContent = t(labelKey);
    form.appendChild(label);
    form.appendChild(el);
    return el;
  }

  const typeSelect = document.createElement('select');
  providerSessionTypeKeys().forEach(function (key) {
    const o = document.createElement('option');
    o.value = key;
    o.textContent = sessionTypeName(key) + ' (' + fill('slot_minutes', { n: SESSION_TYPES[key].minutes }) + ')';
    typeSelect.appendChild(o);
  });
  labeled('session_type_label', typeSelect);

  const dateInput = document.createElement('input');
  dateInput.type = 'date';
  dateInput.min = localDateStr(new Date());
  labeled('slot_date_label', dateInput);

  const timeInput = document.createElement('input');
  timeInput.type = 'time';
  timeInput.step = 900;
  labeled('slot_time_label', timeInput);

  const placeInput = document.createElement('input');
  placeInput.placeholder = t('class_place_ph');
  form.appendChild(placeInput);

  const mapInput = document.createElement('input');
  mapInput.placeholder = t('class_map_ph');
  form.appendChild(mapInput);

  const msg = document.createElement('p');
  msg.className = 'message';

  const locateBtn = document.createElement('button');
  locateBtn.type = 'button';
  locateBtn.className = 'mini-btn';
  locateBtn.textContent = t('class_use_my_location');
  locateBtn.addEventListener('click', function () {
    if (!navigator.geolocation) { msg.textContent = t('class_location_failed'); return; }
    msg.textContent = t('class_locating');
    navigator.geolocation.getCurrentPosition(function (pos) {
      mapInput.value = 'https://www.google.com/maps?q=' + pos.coords.latitude.toFixed(6) + ',' + pos.coords.longitude.toFixed(6);
      msg.textContent = '';
    }, function () { msg.textContent = t('class_location_failed'); }, { enableHighAccuracy: true, timeout: 15000 });
  });
  form.appendChild(locateBtn);

  const priceInput = document.createElement('input');
  priceInput.type = 'number';
  priceInput.min = '0';
  priceInput.placeholder = t('class_price_ph');
  form.appendChild(priceInput);

  const repeatSelect = document.createElement('select');
  [1, 2, 4, 8].forEach(function (n) {
    const o = document.createElement('option');
    o.value = String(n);
    o.textContent = n === 1 ? t('slot_repeat_once') : fill('slot_repeat_weeks', { n: n });
    repeatSelect.appendChild(o);
  });
  labeled('slot_repeat_label', repeatSelect);

  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.className = 'primary';
  addBtn.textContent = t('slot_add_btn');
  form.appendChild(addBtn);
  form.appendChild(msg);
  panel.appendChild(form);

  const list = document.createElement('ul');
  list.className = 'injury-report-list';
  list.id = 'slots-list';
  panel.appendChild(list);
  buildWeek(panel, form);

  addBtn.addEventListener('click', async function () {
    if (!typeSelect.value || !dateInput.value || !timeInput.value) { msg.textContent = t('slot_need_fields'); return; }
    const mapUrl = safeMapUrl(mapInput.value);
    if (mapUrl === null) { msg.textContent = t('class_map_bad'); return; }
    const first = new Date(dateInput.value + 'T' + timeInput.value);
    if (isNaN(first.getTime()) || first.getTime() <= Date.now()) { msg.textContent = t('slot_past'); return; }
    const weeks = parseInt(repeatSelect.value, 10) || 1;
    const price = Number(priceInput.value);
    const providerName = (getCurrentProviderData() && getCurrentProviderData().name) || '';
    addBtn.disabled = true;
    msg.textContent = t('saving');
    try {
      for (let i = 0; i < weeks; i++) {
        const d = new Date(first.getTime());
        d.setDate(d.getDate() + 7 * i);
        await addDoc(collection(db, 'slots'), {
          providerEmail: getCurrentProviderEmail(),
          providerName: providerName,
          specialty: getCurrentProviderSpecialty() || '',
          sessionType: typeSelect.value,
          minutes: (SESSION_TYPES[typeSelect.value] && SESSION_TYPES[typeSelect.value].minutes) || 0,
          date: localDateStr(d),
          time: timeInput.value,
          place: placeInput.value.trim(),
          mapUrl: mapUrl || '',
          price: price > 0 ? price : 0,
          bookedBy: '',
          bookedName: '',
          createdAt: new Date().toISOString()
        });
      }
      setStatusMessage(msg, fill('slot_added', { n: weeks }), 'success');
      timeInput.value = '';
      loadProviderSlots();
    } catch (error) {
      msg.textContent = problemText(error);
    }
    addBtn.disabled = false;
  });

  loadProviderSlots();
}

/* «مواعيدي» (التصميم المعتمد 294): أيام الأسبوع، مواعيد اليوم المختار، والإضافة بزر */
let weekDay = '';
let weekSlots = [];
let weekBookings = [];

function buildWeek(panel, form) {
  const screen = document.getElementById('bookings-screen');
  screen.classList.remove('bk-adding', 'bk-all');
  form.classList.add('bk-form');
  const week = document.createElement('div');
  week.id = 'bk-week';
  const chips = document.createElement('div');
  chips.className = 'store-pchips';
  const rows = document.createElement('div');
  rows.className = 'bk-rows';
  const reqs = document.createElement('div');
  reqs.className = 'bk-reqs';
  week.append(chips, rows, reqs);
  panel.insertBefore(week, form);

  const sub = document.createElement('p');
  sub.id = 'bk-sub';
  sub.textContent = t('bk_this_week');
  panel.insertBefore(sub, week);

  const add = document.createElement('button');
  add.type = 'button';
  add.id = 'bk-add';
  add.textContent = t('bk_add');
  add.setAttribute('aria-expanded', 'false');
  add.addEventListener('click', function () {
    const on = screen.classList.toggle('bk-adding');
    add.setAttribute('aria-expanded', String(on));
    add.textContent = t(on ? 'bk_add_close' : 'bk_add');
    if (on) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  panel.insertBefore(add, form);

  let toggle = document.getElementById('bk-toggle');
  if (!toggle) {
    toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.id = 'bk-toggle';
    toggle.addEventListener('click', function () {
      const on = screen.classList.toggle('bk-all');
      toggle.textContent = t(on ? 'bk_less' : 'bk_all');
      toggle.setAttribute('aria-expanded', String(on));
    });
    screen.appendChild(toggle);
  }
  toggle.textContent = t('bk_all');
}

function paintWeek() {
  const week = document.getElementById('bk-week');
  if (!week) return;
  const chips = week.querySelector('.store-pchips');
  const rows = week.querySelector('.bk-rows');
  const locale = getLang() === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB';
  const days = [];
  for (let i = 0; i < 7; i++) days.push(new Date(Date.now() + i * 86400000));
  const keys = days.map(localDateStr);
  if (keys.indexOf(weekDay) === -1) {
    const first = keys.find(function (k) { return weekSlots.some(function (s) { return s.date === k; }); });
    weekDay = first || keys[0];
  }
  chips.innerHTML = '';
  days.forEach(function (d, i) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.textContent = d.toLocaleDateString(locale, { weekday: 'long' });
    chip.className = keys[i] === weekDay ? 'on' : '';
    chip.setAttribute('aria-pressed', String(keys[i] === weekDay));
    chip.addEventListener('click', function () { weekDay = keys[i]; paintWeek(); });
    chips.appendChild(chip);
  });
  rows.innerHTML = '';
  const todays = weekSlots.filter(function (s) { return s.date === weekDay; });
  todays.forEach(function (slot) {
    const booking = weekBookings.find(function (b) { return b.slotId === slot.id && b.status !== 'cancelled'; });
    const waiting = !!booking && (booking.status || 'requested') === 'requested';
    const row = document.createElement('div');
    row.className = 'bk-row' + (waiting ? ' wait' : '');
    const pic = document.createElement('img');
    pic.src = 'assets/c/me-avatar.webp';
    pic.alt = '';
    pic.classList.toggle('none', !slot.bookedBy);
    const text = document.createElement('span');
    const when = slotDate(slot);
    const time = when ? when.toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' }) : slot.time;
    text.appendChild(Object.assign(document.createElement('b'), { textContent: time + ' · ' + (slot.bookedBy ? (slot.bookedName || slot.bookedBy) : t('bk_free')) }));
    const about = [sessionTypeName(slot.sessionType), slot.place].filter(Boolean).join(' · ');
    text.appendChild(Object.assign(document.createElement('small'), { textContent: about }));
    const act = document.createElement('button');
    act.type = 'button';
    if (!slot.bookedBy) {
      act.textContent = t('bk_close');
      act.addEventListener('click', async function () {
        if (!window.confirm(t('slot_delete_confirm'))) return;
        try { await deleteDoc(doc(db, 'slots', slot.id)); loadProviderSlots(); }
        catch (error) { window.alert(problemText(error)); }
      });
    } else {
      act.textContent = t(waiting ? 'bk_waiting' : 'bk_confirmed');
      act.addEventListener('click', bkShowRequests);
    }
    row.append(pic, text, act);
    rows.appendChild(row);
  });
  if (!todays.length) rows.appendChild(Object.assign(document.createElement('p'), { className: 'hint-text', textContent: t('bk_none_day') }));

  const reqs = week.querySelector('.bk-reqs');
  reqs.innerHTML = '';
  const pending = weekBookings.filter(function (b) { return (b.status || 'requested') === 'requested' && !todays.some(function (s) { return s.id === b.slotId; }); });
  if (!pending.length) return;
  reqs.appendChild(Object.assign(document.createElement('h4'), { textContent: t('booking_requests_title') }));
  pending.slice(0, 4).forEach(function (b) {
    const row = document.createElement('div');
    row.className = 'bk-row';
    const pic = document.createElement('img');
    pic.src = 'assets/c/me-avatar.webp';
    pic.alt = '';
    const text = document.createElement('span');
    text.appendChild(Object.assign(document.createElement('b'), { textContent: b.clientName || b.clientEmail || '' }));
    text.appendChild(Object.assign(document.createElement('small'), { textContent: [sessionTypeName(b.sessionType), b.date].filter(Boolean).join(' · ') }));
    const act = document.createElement('button');
    act.type = 'button';
    act.textContent = t('cl_act_reply');
    act.addEventListener('click', bkShowRequests);
    row.append(pic, text, act);
    reqs.appendChild(row);
  });
}

function bkShowRequests() {
  const screen = document.getElementById('bookings-screen');
  if (!screen.classList.contains('bk-all')) document.getElementById('bk-toggle').click();
  const target = document.getElementById('bookings-list');
  if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function loadProviderSlots() {
  const list = document.getElementById('slots-list');
  if (!list || !getCurrentProviderEmail()) return;
  list.innerHTML = '<p class="message">' + t('loading') + '</p>';
  try {
    const slots = (await fetchProviderSlots(getCurrentProviderEmail())).filter(slotIsFuture);
    try {
      const snap = await getDocs(query(collection(db, 'bookings'), where('providerEmail', '==', getCurrentProviderEmail())));
      weekBookings = snap.docs.map(function (d) { return d.data(); });
    } catch (error) { weekBookings = []; }
    weekSlots = slots;
    paintWeek();
    list.innerHTML = '';
    if (!slots.length) {
      const empty = document.createElement('p');
      empty.className = 'message';
      empty.textContent = t('slots_empty');
      list.appendChild(empty);
      return;
    }
    slots.forEach(function (slot) {
      const item = document.createElement('li');
      item.className = 'booking-card slot-card' + (slot.bookedBy ? ' status-confirmed' : '');
      const title = document.createElement('div');
      title.className = 'client-name';
      title.textContent = sessionTypeName(slot.sessionType);
      item.appendChild(title);
      item.appendChild(slotInfoBox(slot));
      const state = document.createElement('div');
      state.className = 'ex-meta';
      state.textContent = slot.bookedBy ? fill('slot_booked_by', { name: slot.bookedName || slot.bookedBy }) : t('slot_open');
      item.appendChild(state);
      if (!slot.bookedBy) {
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'mini-btn';
        del.textContent = t('slot_delete');
        del.addEventListener('click', async function () {
          if (!window.confirm(t('slot_delete_confirm'))) return;
          try { await deleteDoc(doc(db, 'slots', slot.id)); item.remove(); }
          catch (error) { window.alert(problemText(error)); }
        });
        item.appendChild(del);
      }
      list.appendChild(item);
    });
  } catch (error) {
    list.innerHTML = '<p class="message">' + problemText(error) + '</p>';
  }
}

async function bookSlot(slot, onDone) {
  if (classBookingBlocked()) { onDone(t('class_book_preview'), 'error'); return; }
  try {
    /* الحجز بقى معاملة واحدة: بنقرا الموعد ونتأكد إنه لسه فاضي جوه نفس
       المعاملة، فالموعد مايتحجزش مرتين لو اتنين دوسوا في نفس اللحظة */
    await runTransaction(db, async function (tx) {
      const ref = doc(db, 'slots', slot.id);
      const snap = await tx.get(ref);
      if (!snap.exists()) throw new Error('slot-missing');
      const cur = snap.data() || {};
      if (cur.bookedBy) throw new Error('slot-taken');
      tx.update(ref, { bookedBy: getClientEmail(), bookedName: getClientName() || '' });
    });
    /* المعاملة بتتخطى الغلاف اللي بيمسح الكاش، فبنمسحه هنا */
    try { dropReadCache(doc(db, 'slots', slot.id)); } catch (cacheError) { /* الكاش مش أساسي */ }
  } catch (error) {
    const taken = error && /slot-taken/.test(String(error.message || ''));
    onDone(taken ? (getLang() === 'ar' ? 'حُجز هذا الموعد قبلك — اختر موعدًا آخر.' : 'Someone booked this time first — pick another.') : t('slot_book_failed'), 'error');
    return;
  }
  try {
    const id = 'booking_' + Date.now();
    await setDoc(doc(db, 'bookings', id), {
      clientEmail: getClientEmail(),
      clientName: getClientName(),
      providerEmail: slot.providerEmail,
      specialty: slot.specialty || '',
      sessionType: slot.sessionType,
      date: slot.date,
      time: slot.time,
      place: slot.place || '',
      mapUrl: slot.mapUrl || '',
      price: Number(slot.price) || 0,
      slotId: slot.id,
      status: 'confirmed',
      createdAt: new Date().toISOString()
    });
    const whenText = slot.date + ' ' + slot.time;
    notify(slot.providerEmail, 'booking_new', {
      target: 'bookings', about: getClientEmail(), aboutName: getClientName() || '',
      params: function () { return { name: getClientName() || getClientEmail(), date: whenText }; }
    });
    onDone(fill('slot_booked_ok', { when: slotWhenText(slot) }), 'success');
  } catch (error) {
    // الحجز ما اتسجلش، فنفك قفل الموعد عشان ما يفضلش محجوز من غير سجل
    try { await updateDoc(doc(db, 'slots', slot.id), { bookedBy: '', bookedName: '' }); } catch (e) {}
    onDone(t('slot_book_failed'), 'error');
  }
}

async function cancelSlotBooking(booking, onDone) {
  if (!window.confirm(fill('slot_cancel_confirm', { when: slotWhenText(booking) }))) return;
  try {
    await setDoc(doc(db, 'bookings', booking.id), { status: 'cancelled' }, { merge: true });
    if (booking.slotId) await updateDoc(doc(db, 'slots', booking.slotId), { bookedBy: '', bookedName: '' });
    notify(booking.providerEmail, 'booking_status', {
      target: 'bookings',
      params: function () { return { date: booking.date + ' ' + (booking.time || ''), status: bookingStatusName('cancelled') }; }
    });
    onDone(t('slot_cancel_ok'), 'success');
  } catch (error) {
    onDone(t('class_cancel_failed'), 'error');
  }
}

/* جلسات العميل المحجوزة القادمة، تظهر أعلى شاشة فريقه مع زر الإلغاء */
export async function myBookedSessionsEl(onChange) {
  const box = document.createElement('div');
  box.className = 'review-card my-sessions';
  let bookings = [];
  try { bookings = await fetchClientBookings(getClientEmail()); } catch (e) { return null; }
  bookings = sortSlots(bookings.filter(function (b) {
    return b.slotId && b.status !== 'cancelled' && b.status !== 'done' && slotIsFuture(b);
  }));
  if (!bookings.length) return null;
  const title = document.createElement('div');
  title.className = 'ex-name';
  title.textContent = t('my_sessions_title');
  box.appendChild(title);
  bookings.forEach(function (b) {
    const item = document.createElement('div');
    item.className = 'my-session';
    const name = document.createElement('div');
    name.className = 'client-name';
    name.textContent = sessionTypeName(b.sessionType);
    item.appendChild(name);
    item.appendChild(slotInfoBox(b));
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'mini-btn class-cancel-btn';
    cancel.textContent = t('class_cancel_booking');
    cancel.addEventListener('click', function () { cancelSlotBooking(b, onChange); });
    item.appendChild(cancel);
    box.appendChild(item);
  });
  return box;
}

/* قائمة المواعيد المتاحة لمتخصص واحد، داخل كارته في شاشة الفريق (التصميم المعتمد 274): اليوم ثم الساعة ثم زر واحد */
export function openSlotsEl(slots, onChange) {
  const wrap = document.createElement('div');
  wrap.className = 'open-slots sl-pick';
  const loc = getLang() === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB';
  const dayName = function (slot) { const d = slotDate(slot); return d ? d.toLocaleDateString(loc, { weekday: 'long', day: 'numeric' }) : String(slot.date || ''); };
  const timeName = function (slot) { const d = slotDate(slot); return d ? d.toLocaleTimeString(loc, { hour: 'numeric', minute: '2-digit' }) : String(slot.time || ''); };
  const days = [];
  slots.forEach(function (x) { if (days.indexOf(String(x.date)) === -1) days.push(String(x.date)); });
  let day = days[0];
  let chosen = slots[0];
  const draw = function () {
    wrap.textContent = '';
    const label = function (text) { const l = document.createElement('div'); l.className = 'field-label'; l.textContent = text; wrap.appendChild(l); };
    const chips = function (list, isOn, text, pick) {
      const row = document.createElement('div');
      row.className = 'sl-chips';
      list.forEach(function (x) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = isOn(x) ? 'on' : '';
        b.setAttribute('aria-pressed', isOn(x) ? 'true' : 'false');
        b.textContent = text(x);
        b.addEventListener('click', function () { pick(x); draw(); });
        row.appendChild(b);
      });
      wrap.appendChild(row);
    };
    label(t('slots_client_title'));
    chips(days, function (d) { return d === day; }, function (d) { return dayName(slots.filter(function (x) { return String(x.date) === d; })[0]); }, function (d) { day = d; chosen = slots.filter(function (x) { return String(x.date) === d; })[0]; });
    const today = slots.filter(function (x) { return String(x.date) === day; });
    chips(today, function (x) { return x === chosen; }, function (x) { return timeName(x) + ' · ' + sessionTypeName(x.sessionType); }, function (x) { chosen = x; });
    const item = document.createElement('div');
    item.className = 'open-slot';
    item.appendChild(slotInfoBox(chosen));
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'primary class-book-btn';
    btn.textContent = t('slot_book_btn');
    btn.addEventListener('click', function () {
      btn.disabled = true;
      btn.textContent = t('class_booking');
      bookSlot(chosen, onChange);
    });
    item.appendChild(btn);
    wrap.appendChild(item);
  };
  if (chosen) draw();
  return wrap;
}
