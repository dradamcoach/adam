/*
 * تفاصيل الكلاس والمتخصصين.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من bindClassesSpecialists() (الدوال get*() بترجّع القيمة الحالية من app.js).
 */
import { mountYearsField } from './provider-stats.js?v=1';
import { doc, collection, getDocs } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getDoc } from './db-read.js?v=1';
import { COACH_EMAIL } from '../firebase-config.js';
import { specialtyName, specialtyIconSvg } from '../providers.js';
import { starIconSvg } from './art.js?v=4';
import { classView } from './dc-classes.js?v=2';
import { classCount } from './private-data.js?v=2';

let privateData, getDocsCached, setDoc, updateDoc, db, t, fill, DELETE_ICON_SVG, setStatusMessage, today, clientsScreen, classesScreen, classDetailScreen, clientClassesPanel, providersScreen, providersList, providersMessage, pvSpecialtyMulti, providerHomeScreen, phRatingSummary, phReviewsList, providerSpecialties, specialtiesHaveFlag, providerPendingSpecialties, libraryLabel, libraryOpenFor, libraryOpen, fillSpecialtyCheckboxes, readSpecialtyCheckboxes, setSpecialtyLabel, specialtyListName, renderSpecialtyChips, problemText, showScreen, addFig, loadClients, openPreview, iconSvg, weekStamps, classCapacity, renderClasses, refreshBoards, openLibraryForClass, stopLive, showClientClasses, showProviderHome, fetchAllProviderReviews, ratingStatsFor, starsDisplayMarkup, isFullAdminAccount, refreshPendingSpecsBadge, providerShortName, providerAvatar, openProviderSheet, notify, providerWorkEl, backfillProviderPublic, readLang, getPreviewMode, getPersonalMode, getClasses, getCurrentClass, readCurrentProviderEmail, readCurrentProviderData, getLIBRARY_KEYS, getLiveEnabled, getProgressCache, getClientsCache, getLibMessage, readClientEmail, readClientName, getClassTodayList, getClassWeekList, getClassMembersList, getClMemberPick, getClassDetailMessage, getLiveDot, getLiveLabel, getLiveToggle, readAllProviderReviews, getNotifItems;

export function bindClassesSpecialists(deps) {
  ({ privateData, getDocsCached, setDoc, updateDoc, db, t, fill, DELETE_ICON_SVG, setStatusMessage, today, clientsScreen, classesScreen, classDetailScreen, clientClassesPanel, providersScreen, providersList, providersMessage, pvSpecialtyMulti, providerHomeScreen, phRatingSummary, phReviewsList, providerSpecialties, specialtiesHaveFlag, providerPendingSpecialties, libraryLabel, libraryOpenFor, libraryOpen, fillSpecialtyCheckboxes, readSpecialtyCheckboxes, setSpecialtyLabel, specialtyListName, renderSpecialtyChips, problemText, showScreen, addFig, loadClients, openPreview, iconSvg, weekStamps, classCapacity, renderClasses, refreshBoards, openLibraryForClass, stopLive, showClientClasses, showProviderHome, fetchAllProviderReviews, ratingStatsFor, starsDisplayMarkup, isFullAdminAccount, refreshPendingSpecsBadge, providerShortName, providerAvatar, openProviderSheet, notify, providerWorkEl, backfillProviderPublic, readLang, getPreviewMode, getPersonalMode, getClasses, getCurrentClass, readCurrentProviderEmail, readCurrentProviderData, getLIBRARY_KEYS, getLiveEnabled, getProgressCache, getClientsCache, getLibMessage, readClientEmail, readClientName, getClassTodayList, getClassWeekList, getClassMembersList, getClMemberPick, getClassDetailMessage, getLiveDot, getLiveLabel, getLiveToggle, readAllProviderReviews, getNotifItems } = deps);
}

/* ---------- تفاصيل الكلاس + اللوحات ---------- */

export function classById(id) {
  return getClasses().filter(function (c) { return c.id === id; })[0] || null;
}

export function runClassesSpecialists1() {
document.getElementById('class-detail-back').addEventListener('click', function () {
  stopLive();
  showScreen(classesScreen);
  renderClasses();
});
document.getElementById('cl-member-add').addEventListener('click', async function () {
  if (!getCurrentClass()) return;
  const email = getClMemberPick().value;
  if (!email) return;

  if (getCurrentClass().members.indexOf(email) !== -1) {
    getClassDetailMessage().textContent = t('already_member');
    return;
  }

  getCurrentClass().members.push(email);
  getClassDetailMessage().textContent = t('saving');

  try {
    await privateData.addMember(getCurrentClass().id, email);
    getClassDetailMessage().textContent = '';
    await refreshBoards();
  } catch (error) {
    getClassDetailMessage().textContent = problemText(error);
  }
});
document.getElementById('class-add-exercise-btn').addEventListener('click', function () {
  openLibraryForClass();
});
}

export function clientNameOf(email) {
  const found = getClientsCache().filter(function (c) { return c.email === email; })[0];
  if (found) return found.name;
  // جاي من إشعار؟ الإشعار شايل اسم العميل — أحسن من الإيميل
  const fromNotif = (getNotifItems() || []).filter(function (n) { return n.about === email && n.aboutName; })[0];
  return fromNotif ? fromNotif.aboutName : email;
}

export function fillMemberPicker() {
  getClMemberPick().innerHTML = '';
  getClientsCache().forEach(function (c) {
    const option = document.createElement('option');
    option.value = c.email;
    option.textContent = c.name;
    getClMemberPick().appendChild(option);
  });
}

/* بيقرا تقدّم كل عضو مرة واحدة ويخزّنه */
export async function loadProgressFor(members) {
  const cache = {};
  for (const email of members) {
    try {
      const snap = await getDoc(doc(db, 'progress', email));
      cache[email] = snap.exists() ? snap.data() : null;
    } catch (error) {
      cache[email] = null;
    }
  }
  return cache;
}

function isDoneToday(entry) {
  return !!(entry && entry.date === today && Array.isArray(entry.done) && entry.done.length > 0);
}

export function renderBoards(meEmail) {
  const members = getCurrentClass() ? getCurrentClass().members : [];

  /* لوحة النهاردة */
  getClassTodayList().innerHTML = '';
  if (!members.length) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = t('no_members');
    addFig(getClassTodayList(), 'pitch');
    getClassTodayList().appendChild(empty);
  } else {
    members.forEach(function (email) {
      const entry = getProgressCache()[email];
      const done = isDoneToday(entry);

      const item = document.createElement('li');
      item.className = 'board-row';

      const badge = document.createElement('span');
      badge.className = 'rank-badge' + (done ? ' top' : '');
      badge.innerHTML = '';
    if (done) badge.appendChild(iconSvg('check', 'ui-icon'));
    else badge.textContent = '·';
      item.appendChild(badge);

      const name = document.createElement('span');
      name.className = 'board-name';
      name.textContent = clientNameOf(email);
      if (meEmail && email === meEmail) {
        const tag = document.createElement('span');
        tag.className = 'board-me';
        tag.textContent = t('me');
        name.appendChild(tag);
      }
      item.appendChild(name);

      const stat = document.createElement('span');
      stat.className = 'board-stat' + (done ? ' done' : '');
      stat.textContent = done
        ? fill('done_count', { n: entry.done.length })
        : t('not_yet_today');
      item.appendChild(stat);

      getClassTodayList().appendChild(item);
    });
  }

  /* ترتيب الأسبوع — بيعتمد على أيام الالتزام المسجّلة */
  getClassWeekList().innerHTML = '';
  const stamps = weekStamps();

  const ranked = members.map(function (email) {
    const entry = getProgressCache()[email];
    // سجل التقدّم بيحتفظ بآخر يوم بس، فبنحسب يوم واحد لو ضمن الأسبوع
    let daysDone = 0;
    if (entry && entry.date && stamps.indexOf(entry.date) !== -1
        && Array.isArray(entry.done) && entry.done.length) {
      daysDone = 1;
    }
    if (entry && Array.isArray(entry.history)) {
      daysDone = entry.history.filter(function (d) {
        return stamps.indexOf(d) !== -1;
      }).length;
    }
    return { email: email, days: daysDone };
  }).sort(function (a, b) { return b.days - a.days; });

  if (!ranked.length) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = t('no_members');
    getClassWeekList().appendChild(empty);
  } else {
    ranked.forEach(function (row, index) {
      const item = document.createElement('li');
      item.className = 'board-row';

      const badge = document.createElement('span');
      badge.className = 'rank-badge' + (index < 3 && row.days > 0 ? ' top' : '');
      badge.textContent = String(index + 1);
      item.appendChild(badge);

      const name = document.createElement('span');
      name.className = 'board-name';
      name.textContent = clientNameOf(row.email);
      if (meEmail && row.email === meEmail) {
        const tag = document.createElement('span');
        tag.className = 'board-me';
        tag.textContent = t('me');
        name.appendChild(tag);
      }
      item.appendChild(name);

      const stat = document.createElement('span');
      stat.className = 'board-stat' + (row.days ? ' done' : '');
      stat.textContent = fill('days_done', { n: row.days });
      item.appendChild(stat);

      getClassWeekList().appendChild(item);
    });
  }
}

export function renderClassMembers() {
  getClassMembersList().innerHTML = '';
  if (!getCurrentClass()) return;

  getCurrentClass().members.forEach(function (email, index) {
    const item = document.createElement('li');

    const name = document.createElement('div');
    name.textContent = clientNameOf(email);
    item.appendChild(name);

    const remove = document.createElement('button');
    remove.className = 'delete';
    remove.innerHTML = DELETE_ICON_SVG;
    remove.addEventListener('click', async function () {
      getCurrentClass().members.splice(index, 1);
      try {
        await privateData.removeMember(getCurrentClass().id, email);
        await refreshBoards();
      } catch (error) {
        getClassDetailMessage().textContent = problemText(error);
      }
    });
    item.appendChild(remove);

    getClassMembersList().appendChild(item);
  });
}

/* ---------- تمارين الكلاس — عشان اللي مش حاضر يقدر يعمل نفس التمرين ---------- */

async function saveCurrentClassDoc() {
  if (!getCurrentClass()) return;
  await setDoc(doc(db, 'classes', getCurrentClass().id), {
    name: getCurrentClass().name,
    sport: getCurrentClass().sport || '',
    time: getCurrentClass().time || '',
    exercises: getCurrentClass().exercises || []
  }, { merge: true });
}

export function renderClassExercises(listEl, cls, allowEdit) {
  listEl.innerHTML = '';
  const exercises = (cls && Array.isArray(cls.exercises)) ? cls.exercises : [];

  if (!exercises.length) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = t('no_class_exercises');
    listEl.appendChild(empty);
    return;
  }

  exercises.forEach(function (exercise, index) {
    const item = document.createElement('li');

    const name = document.createElement('span');
    name.textContent = exercise.name;
    item.appendChild(name);

    item.addEventListener('click', function () {
      openPreview(exercise);
    });

    if (allowEdit) {
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'delete';
      remove.innerHTML = DELETE_ICON_SVG;
      remove.addEventListener('click', async function (event) {
        event.stopPropagation();
        cls.exercises.splice(index, 1);
        try {
          await saveCurrentClassDoc();
          renderClassExercises(listEl, cls, true);
        } catch (error) {
          getClassDetailMessage().textContent = problemText(error);
        }
      });
      item.appendChild(remove);
    }

    listEl.appendChild(item);
  });
}

export async function addExerciseToCurrentClass(exercise) {
  if (!getCurrentClass()) return;
  if (!Array.isArray(getCurrentClass().exercises)) getCurrentClass().exercises = [];
  getCurrentClass().exercises.push(exercise);
  getLibMessage().textContent = t('saving');
  try {
    await saveCurrentClassDoc();
    setStatusMessage(getLibMessage(), fill('added_class_ex', { name: exercise.name }), 'success');
  } catch (error) {
    getLibMessage().textContent = problemText(error);
  }
}

/* ---------- التحديث اللحظي (محدود بشاشة الكلاس) ---------- */

export function paintLiveState() {
  getLiveDot().classList.toggle('off', !getLiveEnabled());
  getLiveLabel().textContent = getLiveEnabled() ? t('live_on') : t('live_off');
  getLiveToggle().textContent = getLiveEnabled() ? t('turn_off') : t('turn_on');
}

export function runClassesSpecialists2() {
document.getElementById('live-refresh').addEventListener('click', function () {
  if (!classDetailScreen.classList.contains('hidden')) refreshBoards();
  else if (!clientClassesPanel.classList.contains('hidden')) showClientClasses();
});
}

/* حجز العميل لمكانه في الكلاس أو إلغاء حجزه: بيضيف/يشيل بريده هو بس من قائمة
   الأعضاء، وقواعد Firestore بتتأكد إنه ما غيّرش غير كده وإن العدد ما عداش الأماكن */
export function classBookingBlocked() {
  return getPreviewMode() && !getPersonalMode();
}

async function bookClassSpot(cls, btn) {
  if (classBookingBlocked()) { showClientClasses(t('class_book_preview')); return; }
  btn.disabled = true;
  btn.textContent = t('class_booking');
  try {
    await privateData.joinClass(cls.id, readClientEmail());
    /* المدرب لازم يعرف إن حد حجز مكانه في الكلاس */
    if (cls.coachEmail) {
      notify(cls.coachEmail, 'class_booking_new', {
        target: 'classes', about: cls.id || '', aboutName: cls.name || '',
        params: function () { return { name: readClientName() || readClientEmail(), cls: cls.name || '' }; }
      });
    }
    classView.mode = 'ok'; classView.id = cls.id;
    showClientClasses(fill('class_booked_ok', { name: cls.name || '' }));
  } catch (error) {
    showClientClasses(t('class_book_failed'));
  }
}

export async function cancelClassSpot(cls, btn) {
  if (classBookingBlocked()) { showClientClasses(t('class_book_preview')); return; }
  if (!window.confirm(fill('class_cancel_confirm', { name: cls.name || '' }))) return;
  btn.disabled = true;
  try {
    await privateData.leaveClass(cls.id, readClientEmail());
    classView.mode = 'grid';
    showClientClasses(fill('class_cancel_ok', { name: cls.name || '' }));
  } catch (error) {
    showClientClasses(t('class_cancel_failed'));
  }
}

export function classBookButton(cls) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'class-book-btn';
  const cap = classCapacity(cls);
  if (cap && classCount(cls) >= cap) {
    btn.disabled = true;
    btn.textContent = t('class_full');
  } else {
    btn.textContent = t('class_book_btn');
    btn.addEventListener('click', function () { bookClassSpot(cls, btn); });
  }
  return btn;
}

/* نسخة من renderBoards بتكتب في عناصر محددة (شاشة العميل) */
export function renderBoardsInto(todayUl, weekUl, cls, meEmail) {
  const keepToday = getClassTodayList().innerHTML;
  const members = cls.members;

  todayUl.innerHTML = '';
  members.forEach(function (email) {
    const entry = getProgressCache()[email];
    const done = isDoneToday(entry);

    const item = document.createElement('li');
    item.className = 'board-row';

    const badge = document.createElement('span');
    badge.className = 'rank-badge' + (done ? ' top' : '');
    badge.innerHTML = '';
    if (done) badge.appendChild(iconSvg('check', 'ui-icon'));
    else badge.textContent = '·';
    item.appendChild(badge);

    const name = document.createElement('span');
    name.className = 'board-name';
    name.textContent = clientNameOf(email);
    if (email === meEmail) {
      const tag = document.createElement('span');
      tag.className = 'board-me';
      tag.textContent = t('me');
      name.appendChild(tag);
    }
    item.appendChild(name);

    const stat = document.createElement('span');
    stat.className = 'board-stat' + (done ? ' done' : '');
    stat.textContent = done ? fill('done_count', { n: entry.done.length }) : t('not_yet_today');
    item.appendChild(stat);

    todayUl.appendChild(item);
  });

  const stamps = weekStamps();
  const ranked = members.map(function (email) {
    const entry = getProgressCache()[email];
    let daysDone = 0;
    if (entry && entry.date && stamps.indexOf(entry.date) !== -1
        && Array.isArray(entry.done) && entry.done.length) daysDone = 1;
    if (entry && Array.isArray(entry.history)) {
      daysDone = entry.history.filter(function (d) { return stamps.indexOf(d) !== -1; }).length;
    }
    return { email: email, days: daysDone };
  }).sort(function (a, b) { return b.days - a.days; });

  weekUl.innerHTML = '';
  ranked.forEach(function (row, index) {
    const item = document.createElement('li');
    item.className = 'board-row';

    const badge = document.createElement('span');
    badge.className = 'rank-badge' + (index < 3 && row.days > 0 ? ' top' : '');
    badge.textContent = String(index + 1);
    item.appendChild(badge);

    const name = document.createElement('span');
    name.className = 'board-name';
    name.textContent = clientNameOf(row.email);
    if (row.email === meEmail) {
      const tag = document.createElement('span');
      tag.className = 'board-me';
      tag.textContent = t('me');
      name.appendChild(tag);
    }
    item.appendChild(name);

    const stat = document.createElement('span');
    stat.className = 'board-stat' + (row.days ? ' done' : '');
    stat.textContent = fill('days_done', { n: row.days });
    item.appendChild(stat);

    weekUl.appendChild(item);
  });

  getClassTodayList().innerHTML = keepToday;
}

/* ============================ المتخصصين ============================ */

let providers = [];

/* سطر "تخصصات مستنية موافقة إدارة المنصة" جوه بروفايل المتخصص */
export function renderPendingSpecialtyNote() {
  const note = document.getElementById('ph-pending-note');
  if (!note) return;
  const pending = providerPendingSpecialties(readCurrentProviderData());
  note.classList.toggle('hidden', !pending.length);
  if (pending.length) {
    note.textContent = fill('specialty_pending_note', { list: specialtyListName(pending) });
  }
}

/* بيوري المتخصص أنهي مكتبات مفتوحة له وأنهي مقفولة */
export function renderMyLibraryAccess() {
  const box = document.getElementById('ph-lib-access-box');
  const list = document.getElementById('ph-lib-access-list');
  if (!box || !list) return;

  if (isFullAdminAccount()) {
    box.classList.add('hidden');
    return;
  }

  box.classList.remove('hidden');
  list.innerHTML = '';
  getLIBRARY_KEYS().forEach(function (key) {
    const open = libraryOpen(key);
    const chip = document.createElement('span');
    chip.className = 'specialty-chip' + (open ? '' : ' specialty-chip-off');
    chip.appendChild(iconSvg(open ? 'check' : 'lock', 'ui-icon'));
    chip.appendChild(document.createTextNode(' ' + libraryLabel(key)));
    list.appendChild(chip);
  });
}

let providersSearchInput;
export function runClassesSpecialists3() {
document.getElementById('open-my-profile-btn').addEventListener('click', function () {
  showScreen(providerHomeScreen);
  showProviderHome(readCurrentProviderData() || {});
});
document.getElementById('ph-back-btn').addEventListener('click', function () {
  showScreen(clientsScreen);
  loadClients();
});
document.getElementById('open-providers-btn').addEventListener('click', function () {
  showScreen(providersScreen);
  fillSpecialtySelect();
  loadProviders();
});
providersSearchInput = document.getElementById('providers-search');
if (providersSearchInput) providersSearchInput.addEventListener('input', renderProviderGrid);
document.getElementById('quick-add-coach-btn').addEventListener('click', function () {
  showScreen(providersScreen);
  fillSpecialtyCheckboxes(pvSpecialtyMulti, ['coach']);
  loadProviders();
  document.getElementById('pv-name').focus();
});
document.getElementById('providers-back-btn').addEventListener('click', function () {
  showScreen(clientsScreen);
  loadClients();
});
document.getElementById('pv-add-btn').addEventListener('click', async function () {
  const nameInput = document.getElementById('pv-name');
  const emailInput = document.getElementById('pv-email');
  const name = nameInput.value.trim();
  const email = emailInput.value.trim().toLowerCase();
  const specialties = readSpecialtyCheckboxes(pvSpecialtyMulti);

  if (!name || !email || !specialties.length) {
    providersMessage.textContent = t('need_provider_fields');
    return;
  }

  providersMessage.textContent = t('adding');
  try {
    // isMedical بيتحسب هنا من تعريف التخصصات في providers.js وقت الإضافة،
    // ومحفوظ على مستند المتخصص نفسه — عشان قاعدة الأمان في firestore.rules
    // تقدر تتحقق منه من غير ما تحتاج قائمة تخصصات مكتوبة يدويًا؛ يعني
    // أي تخصص جديد تضيفه في SPECIALTIES بيشتغل صح تلقائي من غير ما
    // نرجع نعدّل firestore.rules تاني. المتخصص ممكن يكون له أكتر من
    // تخصص مع بعض (مدرب + أخصائي تغذية مثلًا)
    await setDoc(doc(db, 'providers', email), {
      name: name,
      email: email,
      specialty: specialties[0],
      specialties: specialties,
      isMedical: specialtiesHaveFlag(specialties, 'medical')
    }, { merge: true });
    nameInput.value = '';
    emailInput.value = '';
    fillSpecialtyCheckboxes(pvSpecialtyMulti, []);
    setStatusMessage(providersMessage, t('provider_saved'), 'success');
    await loadProviders();
  } catch (error) {
    providersMessage.textContent = problemText(error);
  }
});
}

export async function loadProviderOwnReviews() {
  if (!readCurrentProviderEmail()) return;
  await fetchAllProviderReviews();
  const stats = ratingStatsFor(readCurrentProviderEmail());
  phRatingSummary.innerHTML = starsDisplayMarkup(stats.avg, stats.count);
  mountYearsField(db, readCurrentProviderEmail(), phRatingSummary);

  const myReviews = readAllProviderReviews().filter(function (review) {
    return review.providerEmail === readCurrentProviderEmail();
  }).sort(function (a, b) {
    return (b.createdAt || '').localeCompare(a.createdAt || '');
  });

  phReviewsList.innerHTML = '';
  if (!myReviews.length) {
    const empty = document.createElement('li');
    empty.textContent = t('no_reviews_received');
    phReviewsList.appendChild(empty);
    return;
  }
  myReviews.forEach(function (review) {
    const item = document.createElement('li');
    const starsRow = document.createElement('div');
    starsRow.className = 'stars-row';
    let stars = '';
    for (let i = 1; i <= 5; i++) stars += starIconSvg(i <= (Number(review.rating) || 0));
    starsRow.innerHTML = stars;
    item.appendChild(starsRow);

    const name = document.createElement('div');
    name.textContent = review.clientName || '';
    item.appendChild(name);

    if (review.comment) {
      const comment = document.createElement('div');
      comment.className = 'ex-meta';
      comment.textContent = review.comment;
      item.appendChild(comment);
    }

    phReviewsList.appendChild(item);
  });
}

export function fillSpecialtySelect() {
  const keep = readSpecialtyCheckboxes(pvSpecialtyMulti);
  fillSpecialtyCheckboxes(pvSpecialtyMulti, keep);
}

/*
 * موافقة أو رفض تخصص مستني. الموافقة بتنقله من pendingSpecialties
 * لـ specialties (وساعتها بس بيفتحله القسم بتاعه في برنامج العميل)،
 * والرفض بيشيله من المستنيين من غير ما يمس تخصصاته المعتمدة.
 */
async function decidePendingSpecialty(provider, key, approve, messageEl) {
  const approved = providerSpecialties(provider);
  const pending = providerPendingSpecialties(provider).filter(function (item) { return item !== key; });
  const nextApproved = approve && approved.indexOf(key) === -1 ? approved.concat([key]) : approved;

  const payload = {
    specialties: nextApproved,
    pendingSpecialties: pending,
    specialty: nextApproved.indexOf('coach') !== -1 ? 'coach' : (nextApproved[0] || ''),
    isMedical: specialtiesHaveFlag(nextApproved, 'medical')
  };

  if (messageEl) messageEl.textContent = t('saving');
  try {
    await setDoc(doc(db, 'providers', provider.email), payload, { merge: true });
    provider.specialties = nextApproved;
    provider.pendingSpecialties = pending;
    if (messageEl) {
      setStatusMessage(messageEl, fill(approve ? 'specialty_approved_msg' : 'specialty_rejected_msg', {
        spec: specialtyName(key, readLang()), name: provider.name || provider.email
      }), 'success');
    }
    loadProviders();
    refreshPendingSpecsBadge();
  } catch (error) {
    if (messageEl) messageEl.textContent = problemText(error);
  }
}

/*
 * مستندات المتخصصين مفتاحها هو الإيميل. في مستندات قديمة اتعملت من
 * غير حقل email جواها (من touchProviderActivity زمان)، والكود اللي
 * بيقرا provider.email كان بيطلع undefined ويكسّر الشاشة أو يكتب في
 * مستند اسمه "undefined". الدالة دي هي الباب الوحيد لقراءتهم
 */
export function providerFromDoc(item) {
  const data = Object.assign({ id: item.id }, item.data());
  if (!data.email) data.email = item.id;
  return data;
}

export async function loadProviders() {
  providersList.innerHTML = '';
  providersMessage.textContent = t('loading');
  try {
    const snapshot = await getDocsCached('providers');
    providers = snapshot.docs.map(providerFromDoc);
    backfillProviderPublic(providers).catch(function () {});

    // بنحسب هنا عدد المتدربين الفعلي لكل متخصص (من مجموعة العملاء
    // كاملة) ونخزنه في مستند المتخصص نفسه كـ clientsCount — عشان شاشة
    // "فريقك" عند العميل تقدر تعرض الرقم، مع إن قواعد الأمان مش بتسمح
    // لحساب عميل عادي إنه يقرا مجموعة العملاء كلها بنفسه
    try {
      const clientsSnapshot = await getDocs(collection(db, 'clients'));
      const counts = {};
      const refs = {};
      clientsSnapshot.docs.forEach(function (clientDoc) {
        const data = clientDoc.data();
        const coachEmail = (data.coachEmail || COACH_EMAIL).toLowerCase();
        counts[coachEmail] = (counts[coachEmail] || 0) + 1;
        const team = data.team || {};
        Object.keys(team).forEach(function (key) {
          const specialistEmail = team[key];
          if (specialistEmail) counts[specialistEmail] = (counts[specialistEmail] || 0) + 1;
        });
        /* الترشيحات: مين جاب العميل ده للمنصة أصلًا — أساس البونص */
        if (data.referredBy) refs[data.referredBy] = (refs[data.referredBy] || 0) + 1;
      });
      await Promise.all(providers.map(function (provider) {
        const n = counts[provider.email] || 0;
        const r = refs[provider.email] || 0;
        if (provider.clientsCount === n && provider.referralsCount === r) return Promise.resolve();
        provider.clientsCount = n;
        provider.referralsCount = r;
        return setDoc(doc(db, 'providers', provider.email), { clientsCount: n, referralsCount: r }, { merge: true }).catch(function () {});
      }));
    } catch (countError) {
      // مش هيمنع عرض القايمة لو فشل حساب العدد لأي سبب
    }

    if (!providers.length) {
      providersMessage.textContent = t('no_providers');
      return;
    }
    providersMessage.textContent = '';

    providers.forEach(function (provider) {
      const item = document.createElement('li');

      const providerSpecs = providerSpecialties(provider);
      const nameLine = document.createElement('div');
      nameLine.className = 'client-name';
      setSpecialtyLabel(nameLine, providerSpecs, provider.name);

      const specLine = document.createElement('div');
      specLine.className = 'client-status';
      renderSpecialtyChips(specLine, providerSpecs, provider.isAdminTeam ? t('admin_team_badge') : '');

      const emailLine = document.createElement('div');
      emailLine.className = 'client-email';
      emailLine.textContent = provider.email;

      item.appendChild(nameLine);
      item.appendChild(specLine);
      item.appendChild(emailLine);

      /*
       * أرقام المتخصص قدام عين صاحب المنصة: كام عميل بيتابعهم،
       * كام عميل جابهم للمنصة (ده اللي البونص بيتحسب عليه)،
       * وتقييم العملاء ليه
       */
      const provStats = ratingStatsFor(provider.email);
      const statsRow = document.createElement('div');
      statsRow.className = 'prov-stats';
      [
        { value: Number(provider.clientsCount) || 0, label: t('prov_clients'), tone: '' },
        { value: Number(provider.referralsCount) || 0, label: t('prov_referrals'), tone: 'ref' },
        { value: provStats.count ? provStats.avg.toFixed(1) : '—', label: t('prov_rating'), tone: 'rate' }
      ].forEach(function (cell) {
        const box = document.createElement('div');
        box.className = 'prov-stat' + (cell.tone ? ' ' + cell.tone : '');
        const v = document.createElement('strong');
        v.textContent = cell.value;
        box.appendChild(v);
        const l = document.createElement('span');
        l.textContent = cell.label;
        box.appendChild(l);
        statsRow.appendChild(box);
      });
      item.appendChild(statsRow);

      /* شغّال ولا لأ: آخر دخول — ومكان شغله لو كاتبه */
      const seen = document.createElement('div');
      seen.className = 'ex-meta prov-seen';
      const seenDays = provider.lastActiveAt ? Math.floor((Date.now() - new Date(provider.lastActiveAt).getTime()) / 86400000) : null;
      const seenWhen = seenDays === null ? t('prov_seen_never') : (seenDays <= 0 ? t('prov_seen_today') : fill('prov_seen_days', { n: seenDays }));
      seen.textContent = fill('prov_last_seen', { when: seenWhen }) + ' · ' + t(seenDays !== null && seenDays <= 7 ? 'prov_state_active' : 'prov_state_idle');
      seen.classList.toggle('idle', !(seenDays !== null && seenDays <= 7));
      item.appendChild(seen);
      const workAdmin = providerWorkEl(provider);
      if (workAdmin) item.appendChild(workAdmin);

      const profileBtn = document.createElement('button');
      profileBtn.type = 'button';
      profileBtn.className = 'prov-profile-btn';
      profileBtn.textContent = t('prov_open_profile');
      profileBtn.addEventListener('click', function (event) {
        event.stopPropagation();
        openProviderSheet(provider, '');
      });
      item.appendChild(profileBtn);

      const rowMsg = document.createElement('p');
      rowMsg.className = 'message';

      /*
       * ====== طلبات التخصص المستنية موافقتك ======
       * المتخصص علّم على تخصص جديد — هنا بتوافق أو ترفض. التخصص
       * مابيشتغلش (ومابيظهرش للعملاء) غير بعد الموافقة.
       */
      if (isFullAdminAccount()) {
        const pending = providerPendingSpecialties(provider);
        if (pending.length) {
          const pendBox = document.createElement('div');
          pendBox.className = 'pending-box';

          const pendTitle = document.createElement('div');
          pendTitle.className = 'pending-title';
          pendTitle.textContent = t('pending_specialties_title');
          pendBox.appendChild(pendTitle);

          pending.forEach(function (key) {
            const row = document.createElement('div');
            row.className = 'pending-row';

            const label = document.createElement('span');
            label.className = 'pending-name';
            label.innerHTML = specialtyIconSvg(key);
            label.appendChild(document.createTextNode(' ' + specialtyName(key, readLang())));
            row.appendChild(label);

            const okBtn = document.createElement('button');
            okBtn.type = 'button';
            okBtn.className = 'secondary pending-ok';
            okBtn.textContent = t('approve_btn');
            okBtn.addEventListener('click', async function () {
              await decidePendingSpecialty(provider, key, true, rowMsg);
            });
            row.appendChild(okBtn);

            const noBtn = document.createElement('button');
            noBtn.type = 'button';
            noBtn.className = 'secondary pending-no';
            noBtn.textContent = t('reject_btn');
            noBtn.addEventListener('click', async function () {
              await decidePendingSpecialty(provider, key, false, rowMsg);
            });
            row.appendChild(noBtn);

            pendBox.appendChild(row);
          });

          item.appendChild(pendBox);
        }

        /*
         * ====== فتح وقفل المكتبات على المتخصص ده ======
         * تقدر تقفل أي مكتبة لحد ما تتأكد من مستواه، وتفتحها بعدين
         * من غير ما تعمل أي حاجة تانية — التغيير بيشتغل عنده فورًا
         * أول ما يفتح عميل.
         */
        const libBox = document.createElement('div');
        libBox.className = 'lib-access-box';

        const libTitle = document.createElement('div');
        libTitle.className = 'pending-title';
        libTitle.textContent = t('lib_access_title');
        libBox.appendChild(libTitle);

        const libRow = document.createElement('div');
        libRow.className = 'lib-access-row';

        getLIBRARY_KEYS().forEach(function (key) {
          const chip = document.createElement('button');
          chip.type = 'button';
          const open = libraryOpenFor(provider, key);
          chip.className = 'secondary lib-chip' + (open ? ' lib-chip-on' : ' lib-chip-off');
          chip.appendChild(iconSvg(open ? 'check' : 'lock', 'ui-icon'));
          chip.appendChild(document.createTextNode(' ' + libraryLabel(key)));
          chip.addEventListener('click', async function () {
            const access = Object.assign({}, provider.libraryAccess || {});
            access[key] = !libraryOpenFor(provider, key);
            rowMsg.textContent = t('saving');
            try {
              await setDoc(doc(db, 'providers', provider.email), { libraryAccess: access }, { merge: true });
              provider.libraryAccess = access;
              const nowOpen = access[key] !== false;
              chip.className = 'secondary lib-chip' + (nowOpen ? ' lib-chip-on' : ' lib-chip-off');
              chip.innerHTML = '';
              chip.appendChild(iconSvg(nowOpen ? 'check' : 'lock', 'ui-icon'));
              chip.appendChild(document.createTextNode(' ' + libraryLabel(key)));
              setStatusMessage(rowMsg, fill(nowOpen ? 'lib_opened_msg' : 'lib_closed_msg', {
                lib: libraryLabel(key), name: provider.name || provider.email
              }), 'success');
            } catch (error) {
              rowMsg.textContent = problemText(error);
            }
          });
          libRow.appendChild(chip);
        });

        /* مستشار البرامج: إنت اللي بتفتحه وتقفله لكل متخصص */
        const advChip = document.createElement('button');
        advChip.type = 'button';
        const paintAdvChip = function () {
          const on = provider.aiAdvisor === true;
          advChip.className = 'secondary lib-chip adv-chip' + (on ? ' lib-chip-on' : ' lib-chip-off');
          advChip.innerHTML = '';
          advChip.appendChild(iconSvg(on ? 'check' : 'lock', 'ui-icon'));
          advChip.appendChild(document.createTextNode(' ' + t('adv_chip')));
        };
        paintAdvChip();
        advChip.addEventListener('click', async function () {
          const next = provider.aiAdvisor !== true;
          rowMsg.textContent = t('saving');
          try {
            await setDoc(doc(db, 'providers', provider.email), { aiAdvisor: next }, { merge: true });
            provider.aiAdvisor = next;
            paintAdvChip();
            setStatusMessage(rowMsg, fill(next ? 'adv_granted_msg' : 'adv_revoked_msg', { name: provider.name || provider.email }), 'success');
          } catch (error) {
            rowMsg.textContent = problemText(error);
          }
        });
        libRow.appendChild(advChip);

        libBox.appendChild(libRow);
        item.appendChild(libBox);
        item.appendChild(rowMsg);
      }

      // بس صاحب المنصة أو عضو إداري موجود فعلاً يقدر يمنح/يسحب الصلاحية
      // الإدارية الكاملة — ومحدش يقدر يعدّلها لنفسه (نفس القيد في قاعدة
      // الأمان)، عشان محدش يمنح نفسه صلاحية زيادة
      if (isFullAdminAccount() && provider.email !== readCurrentProviderEmail()) {
        const adminLabel = document.createElement('label');
        adminLabel.className = 'rest';
        const adminCheckbox = document.createElement('input');
        adminCheckbox.type = 'checkbox';
        adminCheckbox.checked = !!provider.isAdminTeam;
        adminLabel.appendChild(adminCheckbox);
        const adminSpan = document.createElement('span');
        adminSpan.textContent = t('grant_admin_team_label');
        adminLabel.appendChild(adminSpan);
        item.appendChild(adminLabel);

        const adminRowMessage = document.createElement('p');
        adminRowMessage.className = 'message';
        item.appendChild(adminRowMessage);

        adminCheckbox.addEventListener('change', async function () {
          adminRowMessage.textContent = t('saving');
          try {
            await updateDoc(doc(db, 'providers', provider.email), { isAdminTeam: adminCheckbox.checked });
            setStatusMessage(adminRowMessage, t('saved'), 'success');
          } catch (error) {
            adminCheckbox.checked = !adminCheckbox.checked;
            adminRowMessage.textContent = problemText(error);
          }
        });
      }

      // التفاصيل الكاملة بتفضل مبنية زي ما هي، بس مخفية لحد ما
      // صاحب المنصة يدوس على مربع المتخصص
      item.classList.add('prov-detail', 'hidden');
      item.setAttribute('data-email', provider.email);
      providersList.appendChild(item);
    });

    renderProviderGrid();
  } catch (error) {
    providersMessage.textContent = problemText(error);
  }
}

/* ============================================================
   المتخصصين كمربعات
   كل متخصص كان كارت طويل فيه أرقامه وتخصصاته ومكتباته وصلاحياته،
   فصاحب المنصة بينزل كتير عشان يوصل لواحد. دلوقتي مربعات جمب بعض
   وصورة/حروف كل واحد، واللي تدوس عليه بيفتحلك كارته كامل تحت
   ============================================================ */

let openProviderEmail = '';

function renderProviderGrid() {
  const grid = document.getElementById('providers-grid');
  const search = document.getElementById('providers-search');
  if (!grid) return;

  const term = ((search && search.value) || '').trim().toLowerCase();
  const shown = providers.filter(function (provider) {
    if (!term) return true;
    return String(provider.name || '').toLowerCase().indexOf(term) !== -1
      || String(provider.email || '').toLowerCase().indexOf(term) !== -1;
  });

  grid.innerHTML = '';
  shown.forEach(function (provider) {
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'prov-cell' + (openProviderEmail === provider.email ? ' on' : '');
    cell.setAttribute('data-email', provider.email);
    cell.appendChild(providerAvatar(provider));

    const name = document.createElement('span');
    name.className = 'pc-name';
    name.textContent = providerShortName(provider);
    cell.appendChild(name);

    const specs = providerSpecialties(provider);
    const spec = document.createElement('span');
    spec.className = 'pc-spec';
    // مستند من غير تخصص = مستند ناقص. بنقولها صريح بدل خانة فاضية
    spec.textContent = specs.length ? specialtyName(specs[0], readLang()) : t('no_specialty');
    cell.appendChild(spec);

    const n = Number(provider.clientsCount) || 0;
    const count = document.createElement('span');
    count.className = 'pc-count';
    count.textContent = fill('pc_clients_n', { n: n });
    cell.appendChild(count);

    cell.addEventListener('click', function () {
      openProviderEmail = (openProviderEmail === provider.email) ? '' : provider.email;
      paintProviderDetails();
      renderProviderGrid();
      if (openProviderEmail) {
        const row = providersList.querySelector('.prov-detail[data-email="' + provider.email + '"]');
        if (row) row.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
    grid.appendChild(cell);
  });

  if (!shown.length) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = t('no_search_results');
    grid.appendChild(empty);
  }

  paintProviderDetails();
}

function paintProviderDetails() {
  providersList.querySelectorAll('.prov-detail').forEach(function (row) {
    row.classList.toggle('hidden', row.getAttribute('data-email') !== openProviderEmail);
  });
}
