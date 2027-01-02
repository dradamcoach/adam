/*
 * شاشة العميل ووضع التمرين وسجل الجلسات.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من bindClientHome() (الدوال get*() بترجّع القيمة الحالية من app.js).
 */
import { stopLoop } from './workout-music.js?v=1';
import { doc, collection, getDocs, query, where } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getDoc } from './db-read.js?v=1';
import { specialtyName } from '../providers.js';
import { MEDIA_EXTRA } from '../library/media-extra.js';
import { EXERCISE_WEBP } from '../library/exercise-webp.js?v=4';
import { dateStamp, todayStamp, SECTION_KEYS, makeExercise, parseNum, exerciseVolume, normaliseName, blankSections, normalizeDay, emptyWeek, normalizeWeek, dayCount } from './shapes.js?v=3';
import { BW_MUSCLES, BW_SPORTS, BW_TOOLS } from './lists.js?v=5';

let stopRestTimer, setDoc, db, t, fill, setStatusMessage, days, today, todayIndex, sectionIconSvg, exerciseHasAnatomyDetail, setsSummaryText, clientsScreen, clientScreen, problemText, showScreen, daySessions, sessionKeyPrefix, dayHasPlan, adamFigure, openPreview, thumbSrc, libraryEntryById, exerciseDisplayName, consultNoteDocId, consultDateText, consultRequestCard, piTag, loadClientConsultTeam, clientView, renderClientSessionTabs, renderWeekStreak, saveBuiltWorkout, openSelfBuilder, saveFocusSession, fxHideMini, fxStopAll, showClientDay, localiseReps, showWorkoutDone, notify, libMediaUrl, prepLibEntry, ensureExtraLibrary, buildLibExercise, phDateText, readLang, getPreviewMode, getPersonalMode, getEX_TAG_ICON_REST, getEX_TAG_ICON_LOAD, getEX_TAG_ICON_TEMPO, getLibraryData, getClientWeek, getClientDay, getSessionDay, getClientSession, readClientEmail, getClientRecord, getClientSport, getSelfWeekData, getClientWeekCoach, readClientName, getActualSetsToday, getLiftLast, getSetsDoneToday, getCtabConsultBadge, getClientConsultProvider, getClientConsultText, getClientConsultSendBtn, getClientConsultMessage, getClientConsultReplies, getClientConsultRequests, readClientConsultTeam, getClientSections, getProgress, getDayVolumeEl, getWeekVolumeEl, getFocusMode, getFocusList, getFocusIndex, getConsultFilesPicker;

export function bindClientHome(deps) {
  ({ stopRestTimer, setDoc, db, t, fill, setStatusMessage, days, today, todayIndex, sectionIconSvg, exerciseHasAnatomyDetail, setsSummaryText, clientsScreen, clientScreen, problemText, showScreen, daySessions, sessionKeyPrefix, dayHasPlan, adamFigure, openPreview, thumbSrc, libraryEntryById, exerciseDisplayName, consultNoteDocId, consultDateText, consultRequestCard, piTag, loadClientConsultTeam, clientView, renderClientSessionTabs, renderWeekStreak, saveBuiltWorkout, openSelfBuilder, saveFocusSession, fxHideMini, fxStopAll, showClientDay, localiseReps, showWorkoutDone, notify, libMediaUrl, prepLibEntry, ensureExtraLibrary, buildLibExercise, phDateText, readLang, getPreviewMode, getPersonalMode, getEX_TAG_ICON_REST, getEX_TAG_ICON_LOAD, getEX_TAG_ICON_TEMPO, getLibraryData, getClientWeek, getClientDay, getSessionDay, getClientSession, readClientEmail, getClientRecord, getClientSport, getSelfWeekData, getClientWeekCoach, readClientName, getActualSetsToday, getLiftLast, getSetsDoneToday, getCtabConsultBadge, getClientConsultProvider, getClientConsultText, getClientConsultSendBtn, getClientConsultMessage, getClientConsultReplies, getClientConsultRequests, readClientConsultTeam, getClientSections, getProgress, getDayVolumeEl, getWeekVolumeEl, getFocusMode, getFocusList, getFocusIndex, getConsultFilesPicker } = deps);
}

export function fillClientConsultProviders() {
  const keep = getClientConsultProvider().value;
  getClientConsultProvider().innerHTML = '';

  const none = document.createElement('option');
  none.value = '';
  none.textContent = t('client_consult_pick_provider');
  getClientConsultProvider().appendChild(none);

  readClientConsultTeam().forEach(function (member) {
    const option = document.createElement('option');
    option.value = member.email;
    option.textContent = member.name + ' — ' + specialtyName(member.specialty, readLang());
    getClientConsultProvider().appendChild(option);
  });

  getClientConsultProvider().value = keep;
}

/* الردود = ملاحظة كل متخصص عن العميل ده (قراءة بس من ناحية العميل) */
async function renderClientConsultReplies() {
  getClientConsultReplies().innerHTML = '';

  const notes = await Promise.all(readClientConsultTeam().map(function (member) {
    return getDoc(doc(db, 'consultNotes', consultNoteDocId(readClientEmail(), member.email)))
      .catch(function () { return null; });
  }));

  let shown = 0;
  notes.forEach(function (snap, index) {
    if (!snap || !snap.exists()) return;
    const noteData = snap.data();
    if (!noteData.text) return;
    shown++;

    const member = readClientConsultTeam()[index];
    const card = document.createElement('div');
    card.className = 'about-box';

    const who = document.createElement('div');
    who.className = 'ex-name';
    who.textContent = member.name + ' — ' + specialtyName(member.specialty, readLang());
    card.appendChild(who);

    const when = consultDateText(noteData.updatedAt);
    if (when) {
      const meta = document.createElement('div');
      meta.className = 'ex-meta';
      meta.textContent = t('consult_note_updated') + ' ' + when;
      card.appendChild(meta);
    }

    const body = document.createElement('p');
    body.className = 'or';
    body.style.whiteSpace = 'pre-wrap';
    body.style.textAlign = 'start';
    body.textContent = noteData.text;
    card.appendChild(body);

    getClientConsultReplies().appendChild(card);
  });

  if (!shown) {
    const empty = document.createElement('p');
    empty.className = 'message';
    empty.textContent = t('client_consult_no_replies');
    getClientConsultReplies().appendChild(empty);
  }
}

/*
 * طلبات العميل نفسه — لازم تتجاب باستعلام مقيّد بإيميله (where) مش
 * قراءة المجموعة كلها، عشان قاعدة الأمان مش بتسمحله يقرا طلبات غيره
 */
async function fetchMyConsultRequests() {
  const snapshot = await getDocs(query(collection(db, 'consultRequests'), where('clientEmail', '==', readClientEmail())));
  return snapshot.docs
    .map(function (item) { return Object.assign({ id: item.id }, item.data()); })
    .filter(function (row) { return row.clientEmail === readClientEmail(); })
    .sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });
}

function clientConsultProviderName(email) {
  const found = readClientConsultTeam().filter(function (member) { return member.email === email; })[0];
  return found ? found.name : email;
}

async function renderClientConsultRequests() {
  getClientConsultRequests().innerHTML = '';
  const rows = await fetchMyConsultRequests();

  if (!rows.length) {
    const empty = document.createElement('li');
    empty.className = 'section-empty';
    empty.textContent = t('client_consult_no_requests');
    getClientConsultRequests().appendChild(empty);
  } else {
    rows.forEach(function (row) {
      const item = consultRequestCard(row);
      const to = document.createElement('div');
      to.className = 'client-email';
      to.textContent = clientConsultProviderName(row.providerEmail);
      item.insertBefore(to, item.firstChild);
      getClientConsultRequests().appendChild(item);
    });
  }

  const pending = rows.filter(function (row) { return (row.status || 'pending') !== 'answered'; }).length;
  getCtabConsultBadge().textContent = pending ? pending : '';
  getCtabConsultBadge().classList.toggle('hidden', !pending);
}

export async function loadClientConsult() {
  if (!readClientEmail()) return;
  getClientConsultMessage().textContent = t('loading');
  try {
    await loadClientConsultTeam();
    fillClientConsultProviders();
    await renderClientConsultReplies();
    await renderClientConsultRequests();
    getClientConsultMessage().textContent = '';
  } catch (error) {
    getClientConsultMessage().textContent = problemText(error);
  }
}

export function runClientHome1() {
getClientConsultSendBtn().addEventListener('click', async function () {
  const providerEmail = getClientConsultProvider().value;
  const text = getClientConsultText().value.trim();

  if (!providerEmail || !text) {
    getClientConsultMessage().textContent = t('client_consult_need_fields');
    return;
  }

  getClientConsultMessage().textContent = t('saving');
  try {
    const id = 'creq_' + Date.now();
    await setDoc(doc(db, 'consultRequests', id), {
      clientEmail: readClientEmail(),
      clientName: readClientName() || '',
      providerEmail: providerEmail,
      text: text,
      files: getConsultFilesPicker() ? getConsultFilesPicker().refs() : [],
      status: 'pending',
      createdAt: new Date().toISOString()
    });
    getClientConsultText().value = '';
    if (getConsultFilesPicker()) getConsultFilesPicker().reset();
    notify(providerEmail, 'consult_request', {
      target: 'consult', about: readClientEmail(), aboutName: readClientName() || '',
      params: function () { return { name: readClientName() || readClientEmail(), text: text }; }
    });
    await renderClientConsultRequests();
    setStatusMessage(getClientConsultMessage(), t('client_consult_sent_msg'), 'success');
  } catch (error) {
    getClientConsultMessage().textContent = problemText(error);
  }
});
}

/*
 * علامة نشاط للعميل — بنكتب وقت آخر دخول على مستنده. بنستعملها في
 * التقرير اليومي عشان تعرف كام عميل لسه بيفتح البرنامج فعلاً، وده
 * أهم رقم في المتابعة: العميل اللي وقف يفتح هو اللي بيسيب بعد كده
 */
export function touchClientActivity(email) {
  if (getPreviewMode() || !email) return;
  setDoc(doc(db, 'clients', email), { lastActiveAt: new Date().toISOString() }, { merge: true })
    .catch(function () {
      // مش مشكلة لو فشلت — مجرد إشارة نشاط، مش بيانات أساسية
    });
}

/* ---------- معاينة كعميل (للمالك / الإدارة بس) ----------
   بتفتح شاشة العميل بحسابك انت، ولو مفيش برنامج بنعرض برنامج
   تجريبي محلي (مابيتحفظش). مفيش أي كتابة على عملاء حقيقيين، ولا
   بنحدّث "آخر دخول" */
export function paintPreviewBar() {
  let bar = document.getElementById('preview-bar');
  if (!getPreviewMode()) { if (bar) bar.style.display = 'none'; return; }
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'preview-bar';
    bar.className = 'preview-bar';
    const note = document.createElement('span');
    note.className = 'preview-note dock-detail';
    bar.appendChild(note);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'preview-exit';
    btn.addEventListener('click', function () { showScreen(clientsScreen); });
    bar.appendChild(btn);
    document.getElementById('site-mode-status').appendChild(bar);
  }
  bar.querySelector('.preview-note').textContent = t(getPersonalMode() ? 'personal_note' : 'preview_note');
  bar.querySelector('.preview-exit').textContent = t(getPersonalMode() ? 'personal_exit' : 'preview_exit');
  bar.style.display = 'flex';
  window.ADAM_DOCK?.register(bar, 'client-preview');
  window.ADAM_DOCK?.refresh();
}

export function demoExercise(libId, ar, en, sets, reps, rest) {
  return makeExercise({ libId: libId, name: readLang() === 'en' ? en : ar, sets: sets, reps: reps, rest: rest || '60' });
}

/* عداد على تبويب "استشارة" عند العميل بعدد طلباته اللي لسه محدش رد عليها */
export async function refreshClientConsultBadge() {
  if (!getCtabConsultBadge() || !readClientEmail()) return;
  try {
    const rows = await fetchMyConsultRequests();
    const pending = rows.filter(function (row) { return (row.status || 'pending') !== 'answered'; }).length;
    getCtabConsultBadge().textContent = pending ? pending : '';
    getCtabConsultBadge().classList.toggle('hidden', !pending);
  } catch (error) {
    // مش مشكلة لو فشل تحميل العداد
  }
}

/*
 * في نص الدايرة بنكتب اسم اليوم وعدد التمارين بس — عنوان التمرين نفسه
 * بقى في كارت الجلسة تحت، فمفيش داعي يتكرر مرتين على نفس الشاشة
 */
export function clientDialDescribe(day, index) {
  return {
    hasPlan: dayHasPlan(day),
    title: days()[index],
    sub: day.rest ? t('rest_title')
       : (dayCount(day) ? fill('count_ex', { n: dayCount(day) }) : t('no_plan')),
    isRest: !!day.rest
  };
}

export function clientPrefix() {
  return sessionKeyPrefix(getClientSession());
}

/* الحصة خلصت كلها؟ بنحسبها من السبحة نفسها عشان تبقى صح حتى لو مش معروضة */
export function sessionIsDone(session, index) {
  const prefix = sessionKeyPrefix(index);
  let total = 0;
  let done = 0;
  SECTION_KEYS.forEach(function (key) {
    (session.sections[key] || []).forEach(function (exercise, i) {
      const sets = exerciseSetCount(exercise) || 1;
      total += 1;
      if (setsDoneFor(getSetsDoneToday(), prefix + key + ':' + i, sets) >= sets) done += 1;
    });
  });
  return total > 0 && done >= total;
}

export function wholeDayDone(day) {
  const list = daySessions(day).filter(function (session) { return dayCount({ sections: session.sections }) > 0; });
  return list.length > 0 && daySessions(day).every(function (session, index) {
    return dayCount({ sections: session.sections }) === 0 || sessionIsDone(session, index);
  });
}

/* أول ما يفتح يوم: أول حصة لسه ما خلصتش (لو ده تمرين النهاردة) */
export function firstOpenSession(day, isActive) {
  const list = daySessions(day);
  if (!isActive) return 0;
  for (let i = 0; i < list.length; i++) {
    if (dayCount({ sections: list[i].sections }) > 0 && !sessionIsDone(list[i], i)) return i;
  }
  return 0;
}

export function countDone() {
  return getClientSections().querySelectorAll('li.done').length;
}

export function totalToday() {
  return dayCount(clientView());
}

function dayVolume(day) {
  let total = 0;
  SECTION_KEYS.forEach(function (key) {
    (day.sections[key] || []).forEach(function (exercise) {
      total += exerciseVolume(exercise);
    });
  });
  (day.extraSessions || []).forEach(function (session) { total += dayVolume(session); });
  return total;
}

function actualDayVolume(day, prefix) {
  let total = 0;
  SECTION_KEYS.forEach(function (key) {
    (day.sections[key] || []).forEach(function (exercise, index) {
      total += actualVolume(exercise, getActualSetsToday()[(prefix || '') + key + ':' + index]);
    });
  });
  return total;
}

function weekVolume(week) {
  return week.reduce(function (total, day) { return total + dayVolume(day); }, 0);
}

export function updateProgress() {
  if (getClientDay() !== todayIndex) {
    getProgress().textContent = fill('day_plan', { day: days()[getClientDay()] });
  } else if (totalToday() === 0) {
    getProgress().textContent = '';
  } else {
    getProgress().textContent = fill('of_exercises', { a: countDone(), b: totalToday() });
  }

  const volume = dayVolume(getClientWeek()[getClientDay()]);
  let volumeText = volume > 0 ? (t('day_volume') + ': ' + Math.round(volume).toLocaleString() + ' ' + (readLang() === 'ar' ? 'كجم' : 'kg')) : '';

  if (getClientDay() === todayIndex) {
    const actualTotal = daySessions(getClientWeek()[getClientDay()]).reduce(function (sum, session, index) {
      return sum + actualDayVolume(session, sessionKeyPrefix(index));
    }, 0);
    if (actualTotal > 0) {
      volumeText += (volumeText ? ' — ' : '') + t('actual_volume_label') + ': ' + Math.round(actualTotal).toLocaleString() + ' ' + (readLang() === 'ar' ? 'كجم' : 'kg');
    }
  }
  getDayVolumeEl().textContent = volumeText;

  const totalWeek = weekVolume(getClientWeek());
  getWeekVolumeEl().textContent = totalWeek > 0
    ? (t('week_volume') + ': ' + Math.round(totalWeek).toLocaleString() + ' ' + (readLang() === 'ar' ? 'كجم' : 'kg'))
    : '';

  const total = totalToday();
  setSessRing(total ? (countDone() / total) * 100 : 0);
  /* علامة ✓ على تبويب الحصة لما تخلص */
  renderClientSessionTabs(getClientWeek()[getClientDay()], getClientDay() === getSessionDay());

  /* علامة اليوم في شريط الأسبوع تتحرك فورًا لما يخلص آخر تمرين */
  renderWeekStreak();

  /* علامة ✓ على كل كارت خلص — الحالة محفوظة على li.done */
  getClientSections().querySelectorAll('li.exc-card').forEach(function (item) {
    const check = item.querySelector('.exc-check');
    if (check) check.classList.toggle('on', item.classList.contains('done'));
  });
}

function actualVolume(exercise, actualArr) {
  if (!actualArr || !actualArr.length) return 0;
  return actualArr.reduce(function (total, set) {
    return total + parseNum(set.weight) * parseNum(set.reps);
  }, 0);
}

export function actualSummaryText(actualArr) {
  return actualArr.map(function (set, index) {
    const parts = [(set.reps || '?') + '×' + (set.weight || '?') + (readLang() === 'ar' ? 'كجم' : 'kg')];
    return (index + 1) + ') ' + parts.join(' — ');
  }).join('   ');
}

export function defaultActualSets(exercise, useLast) {
  let rows;
  if (exercise.setDetails && exercise.setDetails.length) {
    rows = exercise.setDetails.map(function (set) {
      return { weight: set.weight || '', reps: set.reps || '' };
    });
  } else {
    const count = parseNum(exercise.sets) || 1;
    rows = [];
    for (let i = 0; i < count; i++) {
      rows.push({ weight: exercise.load || '', reps: exercise.reps || '' });
    }
  }
  /* تعبئة الوزن من آخر جلسة لنفس التمرين، والتكرار يبقى كما كتبه المدرب */
  const last = useLast ? lastLift(exercise) : null;
  if (last) {
    rows.forEach(function (row, i) {
      const prev = last.sets[i] || last.sets[last.sets.length - 1];
      if (prev && prev.weight) row.weight = prev.weight;
      if (!row.reps && prev && prev.reps) row.reps = prev.reps;
    });
  }
  return rows;
}

export function liftKey(exercise) {
  if (!exercise) return '';
  if (exercise.libId) return 'id_' + String(exercise.libId);
  const en = (exercise.i18n && exercise.i18n.en && exercise.i18n.en.name) || exercise.en || (exercise.name && exercise.name.en) || '';
  const latin = normaliseName(en || (typeof exercise.name === 'string' ? exercise.name : ''));
  if (latin) return 'n_' + latin.replace(/ /g, '_');
  const ar = (typeof exercise.name === 'string' ? exercise.name : (exercise.name && exercise.name.ar)) || '';
  const k = String(ar).replace(/[\u064B-\u0652\u0640]/g, '').replace(/\s+/g, '_').trim();
  return k ? 'a_' + k : '';
}

function lastLift(exercise) {
  const k = liftKey(exercise);
  const v = k ? getLiftLast()[k] : null;
  return (v && v.date !== todayStamp && Array.isArray(v.sets) && v.sets.length) ? v : null;
}

export function rememberLift(exercise, sets) {
  const k = liftKey(exercise);
  if (!k || !readClientEmail()) return;
  const clean = (sets || []).filter(function (x) { return x && (x.weight || x.reps); })
    .map(function (x) { return { weight: x.weight || '', reps: x.reps || '' }; });
  if (!clean.length) return;
  getLiftLast()[k] = { date: todayStamp, sets: clean };
  const patch = {}; patch[k] = getLiftLast()[k];
  /* حفظ منفصل حتى لا يوقف أي خطأ هنا حفظ مجموعات اليوم */
  setDoc(doc(db, 'progress', readClientEmail()), { liftLast: patch }, { merge: true }).catch(function () { /* تجاهل */ });
}

export function lastLiftLine(exercise) {
  const last = lastLift(exercise);
  if (!last) return null;
  const el = document.createElement('div');
  el.className = 'actual-summary lift-last';
  el.textContent = fill('lift_last', { d: phDateText(last.date), s: actualSummaryText(last.sets) });
  return el;
}

export function saveActualSets() {
  setDoc(doc(db, 'progress', readClientEmail()), {
    date: today,
    actualSets: getActualSetsToday()
  }, { merge: true });
}

/* ============================================================
   شاشة العميل — الشكل الجديد: شريط الأسبوع، كارت الجلسة، كروت التمارين
   ============================================================ */

/* ألوان كل قسم — بتلوّن الكارت والصورة البديلة لما التمرين من غير صورة */
const SECTION_TINT = {
  warmup:     ['#f59e0b', '#f97316'],
  main:       ['var(--adam-green)', 'var(--adam-green-dark)'],
  cardio:     ['#38bdf8', '#0ea5e9'],
  mobility:   ['#a78bfa', '#8b5cf6'],
  flexibility:['#f472b6', '#ec4899']
};

export function sectionTint(key) {
  return SECTION_TINT[key] || SECTION_TINT.main;
}

/* صورة بديلة محترمة لما التمرين ملوش صورة: تدرّج بلون القسم + أيقونته */
export function exerciseFallbackArt(sectionKey) {
  const c = sectionTint(sectionKey);
  const box = document.createElement('div');
  box.className = 'exc-fallback';
  box.style.background = 'linear-gradient(135deg, ' + c[0] + '33, ' + c[1] + '14)';
  box.style.color = c[0];
  box.innerHTML = sectionIconSvg(sectionKey);
  return box;
}

/* عدد المجموعات في التمرين — للإحصائيات فوق */
export function exerciseSetCount(exercise) {
  if (exercise && exercise.setDetails && exercise.setDetails.length) return exercise.setDetails.length;
  const n = parseInt(exercise && exercise.sets, 10);
  return isNaN(n) ? 0 : n;
}

export function daySetCount(day) {
  let total = 0;
  SECTION_KEYS.forEach(function (key) {
    (day.sections[key] || []).forEach(function (exercise) {
      total += exerciseSetCount(exercise);
    });
  });
  (day.extraSessions || []).forEach(function (session) { total += daySetCount(session); });
  return total;
}

/*
 * تقدير زمن الجلسة بالدقايق: كل مجموعة ≈ ٤٥ ثانية شغل + الراحة المكتوبة
 * (أو ٦٠ ثانية لو مش مكتوبة). تقدير تقريبي للعميل مش رقم محاسبي
 */
export function dayMinutes(day) {
  let seconds = 0;
  SECTION_KEYS.forEach(function (key) {
    (day.sections[key] || []).forEach(function (exercise) {
      const sets = exerciseSetCount(exercise) || 1;
      let rest = parseNum(exercise.rest);
      if (!rest) rest = 60;
      if (rest > 15) {
        /* مكتوبة بالثواني زي "90 ث" */
      } else {
        rest = rest * 60; /* مكتوبة بالدقايق زي "2 د" */
      }
      seconds += sets * (45 + rest);
    });
  });
  let minutes = Math.round(seconds / 60);
  (day.extraSessions || []).forEach(function (session) { minutes += dayMinutes(session); });
  return minutes;
}

/*
 * شريط إنجاز الأسبوع — مش تكرار للدايرة: بيقول العميل خلّص كام يوم من
 * أيام برنامجه الأسبوع ده. الأيام اللي خلصت خضرا بعلامة ✓، اللي فاتت
 * من غير تمرين رمادية، واللي لسه جاية فاضية
 */
export function weekDates() {
  const base = new Date();
  base.setHours(12, 0, 0, 0);
  base.setDate(base.getDate() - todayIndex);
  const out = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    out.push(dateStamp(d));
  }
  return out;
}

/* ---------- السبحة: خرزة لكل مجموعة ---------- */

/* كام مجموعة خلصت في تمرين — -1 معناها "التمرين كله خلص" من برنامج قديم */
export function setsDoneFor(store, key, total) {
  const value = store[key];
  if (value === -1) return total;
  return Math.max(0, Math.min(total, Number(value) || 0));
}

/*
 * بنبني صف الخرز. الدوس على خرزة رقم i:
 *  - لو لسه مخلصتش لحد i  →  بيخلّص لحد i (يعني i+1 مجموعة)
 *  - لو هي آخر خرزة مخلّصة →  بيرجع واحدة لورا (لو دست غلط)
 */
export function renderBeads(box, total, doneCount, onChange, big) {
  box.innerHTML = '';
  box.classList.toggle('beads-lg', !!big);
  const water = box.id === 'water-beads';
  for (let i = 0; i < total; i++) {
    const bead = document.createElement('button');
    bead.type = 'button';
    bead.className = 'bead';
    if (i < doneCount) bead.classList.add('on');
    if (!water && i === doneCount) bead.classList.add('next');
    bead.setAttribute('aria-label', fill(water ? 'water_cup_number' : 'set_number', { n: i + 1 }));
    bead.setAttribute('aria-pressed', String(i < doneCount));
    const inner = document.createElement('span');
    inner.textContent = i + 1;
    bead.appendChild(inner);
    bead.addEventListener('click', function (event) {
      event.stopPropagation();
      onChange(i + 1 === doneCount ? i : i + 1);
    });
    box.appendChild(bead);
  }
}

let SESS_STAT_ICONS;
let SESS_RING_LEN;
export function runClientHome2() {
/* إحصائيات الجلسة: عدد التمارين، المجموعات، الوقت المتوقع */
SESS_STAT_ICONS = {
  ex:   piTag('training-nav'),
  sets: piTag('sets-session-stats'),
  time: piTag('activity-nav')
};
/* حلقة التقدّم في كارت الجلسة */
SESS_RING_LEN = 2 * Math.PI * 35;
}

export function renderSessStats(day) {
  const box = document.getElementById('sess-stats');
  if (!box) return;
  box.innerHTML = '';
  if (day.rest) return;

  const total = dayCount(day);
  if (!total) return;

  const minutes = dayMinutes(day);
  const items = [
    { icon: SESS_STAT_ICONS.ex,   value: total,           label: t('sess_stat_ex') },
    { icon: SESS_STAT_ICONS.sets, value: daySetCount(day), label: t('sess_stat_sets') },
    { icon: SESS_STAT_ICONS.time, value: '≈' + minutes,   label: t('sess_stat_min') }
  ];

  items.forEach(function (item) {
    if (!item.value) return;
    const pill = document.createElement('div');
    pill.className = 'sess-stat';

    const icon = document.createElement('span');
    icon.className = 'inline-icon';
    icon.innerHTML = item.icon;
    pill.appendChild(icon);

    const value = document.createElement('strong');
    value.dir = 'ltr';
    value.textContent = item.value;
    pill.appendChild(value);

    const label = document.createElement('span');
    label.className = 'sess-stat-label';
    label.textContent = item.label;
    pill.appendChild(label);

    box.appendChild(pill);
  });
}

function setSessRing(pct) {
  const fg = document.getElementById('sess-ring-fg');
  const label = document.getElementById('sess-ring-pct');
  const value = Math.max(0, Math.min(100, Math.round(pct || 0)));
  if (fg) {
    fg.style.strokeDasharray = SESS_RING_LEN.toFixed(1);
    fg.style.strokeDashoffset = (SESS_RING_LEN * (1 - value / 100)).toFixed(1);
    fg.classList.toggle('full', value >= 100);
  }
  if (label) {
    label.textContent = value + '%';
    label.classList.toggle('full', value >= 100);
  }
}

/* كارت حالة (راحة / مفيش برنامج) بشكل محترم بدل سطر رمادي */
const STATE_ART = {
  rest: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M44 36.5A16 16 0 0 1 24.5 17 17 17 0 1 0 44 36.5z"></path><path d="M12 14l2.5 2.5M14.5 11.5L12 14"></path><circle cx="50" cy="16" r="1.6"></circle><circle cx="42" cy="9" r="1.2"></circle></svg>',
  empty: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="14" y="10" width="36" height="44" rx="5"></rect><line x1="22" y1="22" x2="42" y2="22"></line><line x1="22" y1="31" x2="36" y2="31"></line><line x1="22" y1="40" x2="30" y2="40"></line></svg>'
};

/* العميل يبني برنامجه بنفسه (تمرين / أكل) بنفس شاشة المدرب */
export function appendOwnBuilder(parent, kind) {
  const box = document.createElement('div');
  box.className = 'own-wo';
  const head = document.createElement('div');
  head.className = 'own-wo-head';
  head.textContent = t(kind === 'nutrition' ? 'own_title_nut' : 'own_title');
  box.appendChild(head);
  const hint = document.createElement('p');
  hint.className = 'own-wo-hint';
  hint.textContent = t(kind === 'nutrition' ? 'own_hint_nut' : 'own_hint');
  box.appendChild(hint);
  const row = document.createElement('div');
  row.className = 'own-wo-btns';
  const b1 = document.createElement('button');
  b1.type = 'button'; b1.className = 'own-wo-btn primary';
  b1.textContent = t(kind === 'nutrition' ? 'own_build_nut' : 'own_build');
  b1.addEventListener('click', function () { if (kind === 'nutrition') openSelfBuilder(kind); else openBuildWorkout(); });
  row.appendChild(b1);
  if (kind !== 'nutrition') {
    const b2 = document.createElement('button');
    b2.type = 'button'; b2.className = 'own-wo-btn';
    b2.textContent = t('bw_full_editor');
    b2.addEventListener('click', function () { openSelfBuilder('training'); });
    row.appendChild(b2);
  }
  box.appendChild(row);
  parent.appendChild(box);
}

export function appendOwnWorkout(parent) { appendOwnBuilder(parent, 'training'); }

/* زرار ثابت فوق قسم التمرين والتغذية يفتح شاشة بناء البرنامج الخاص */
export function ensureOwnLinks() {
  [['client-training', 'training', 'own_link_train'], ['client-nutrition', 'nutrition', 'own_link_nut']].forEach(function (x) {
    const panel = document.getElementById(x[0]);
    if (!panel) return;
    let btn = panel.querySelector(':scope > .own-link');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'own-link';
      btn.addEventListener('click', function () { if (x[1] === 'training') openBuildWorkout(); else openSelfBuilder(x[1]); });
      const back = panel.querySelector(':scope > .cp-back-link');
      panel.insertBefore(btn, back ? back.nextSibling : panel.firstChild);
    }
    btn.textContent = t(x[2]);
  });
}

/* ============================================================
   «ابنِ تمرينك» (من v6): عضلة ← رياضة ← أدوات ← تمرين جاهز
   العميل بيختار بالصور، وإحنا بنختار التمارين من مكتبة ADAM نفسها
   ونحفظها كتمرينه الخاص (checkins/{email}.selfWeek) في يوم فاضي من
   برنامج المدرب، وبعدها يبدأ التمرين مباشرة في وضع التركيز.
   ============================================================ */

const BW_POOL_CATS = ['strength', 'core', 'athletic', 'plyometrics', 'conditioning', 'functional'];

export const bw = { step: 'muscle', sex: 'm', muscles: [], sport: '', tools: ['body-only'], seed: 0, plan: null, target: -1, msg: '' };

/* التمارين اللي اتعرّضت في الخطة الحالية — «اقترح تمارين أخرى» بيستبعدها،
   فالبذرة الجديدة بتغيّر القايمة فعلًا بدل ما ترجّع نفس التمارين. */
let bwExclude = null;

function bwName(x) { return readLang() === 'en' ? x.en : x.ar; }

function bwHash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) / 4294967295;
}

/* اليوم اللي هيتحفظ فيه التمرين: اليوم المعروض لو المدرب سايبه فاضي، وإلا أقرب يوم فاضي */
function bwTargetDay() {
  const coach = getClientWeekCoach() || emptyWeek();
  const order = [getClientDay()];
  for (let k = 0; k < 7; k++) order.push((todayIndex + k) % 7);
  for (let i = 0; i < order.length; i++) {
    const d = order[i];
    if (coach[d] && !dayHasPlan(coach[d])) return d;
  }
  return -1;
}

function bwAllowedEquipment() {
  const set = { 'body only': true };
  bw.tools.forEach(function (id) {
    const tool = BW_TOOLS.filter(function (x) { return x.id === id; })[0];
    if (tool) set[tool.eq] = true;
  });
  return set;
}

function bwScore(ex, sportTag, salt) {
  let score = 0;
  const tags = ex.tags || [];
  if (sportTag && tags.indexOf(sportTag) !== -1) score += 3;
  if (tags.indexOf('beginner_friendly') !== -1) score += 1;
  if ((ex.level || 2) <= 2) score += 1;
  if (ex.pattern === 'compound' || ex.pattern === 'push' || ex.pattern === 'pull' || ex.pattern === 'squat' || ex.pattern === 'hinge') score += 1;
  /* صور ADAM المتحركة أولًا (نفس شخصية ADAM)، والرسمة البسيطة آخر اختيار */
  if (EXERCISE_WEBP[ex.id]) score += 4;
  else if (libMediaUrl(ex) || (ex.images && ex.images.length)) score += 0.5;
  return score + bwHash(ex.id + '|' + salt) * 6;
}

/* نفس bwScore، بس اللي اتعرّض في الخطة السابقة بيروح لآخر الترتيب بدل ما يتشال خالص.
   كده «اقترح تمارين أخرى» بيجيب حاجات جديدة فعلًا، ومن غير ما يرجّع برنامج ناقص
   لما العضلة دي مفيهاش غير تمرينين أو تلاتة أصلًا. */
function bwPick(ex, sportTag, salt) {
  const s = bwScore(ex, sportTag, salt);
  return (bwExclude && bwExclude.has(ex.id)) ? s - 1000 : s;
}

function bwPlan() {
  const allowed = bwAllowedEquipment();
  const sport = BW_SPORTS.filter(function (x) { return x.id === bw.sport; })[0];
  const sportTag = sport ? sport.tag : '';
  const salt = todayStamp + '|' + bw.seed;
  const used = {};
  const all = (getLibraryData() || []).filter(function (ex) {
    return ex && ex.id && allowed[ex.equipment || 'other'] && !ex._rehab;
  });
  all.forEach(prepLibEntry);
  const pool = all.filter(function (ex) { return BW_POOL_CATS.indexOf(ex.category || 'strength') !== -1; });
  const perMuscle = bw.muscles.length <= 2 ? 3 : (bw.muscles.length <= 4 ? 2 : 1);
  const main = [];
  bw.muscles.forEach(function (id) {
    const m = BW_MUSCLES.filter(function (x) { return x.id === id; })[0];
    if (!m) return;
    const hits = pool.filter(function (ex) {
      if (used[ex.id]) return false;
      return (ex.primaryMuscles || []).some(function (pm) { return m.lib.indexOf(pm) !== -1; });
    }).sort(function (a, b) { return bwPick(b, sportTag, salt) - bwPick(a, sportTag, salt); });
    hits.slice(0, perMuscle).forEach(function (ex) { used[ex.id] = true; main.push(ex); });
  });
  /* تمرين رياضي واحد بيخدم الرياضة المختارة */
  if (sportTag && main.length) {
    const extra = all.filter(function (ex) {
      return !used[ex.id] && ['athletic', 'plyometrics', 'speed', 'conditioning'].indexOf(ex.category) !== -1 && (ex.tags || []).indexOf(sportTag) !== -1;
    }).sort(function (a, b) { return bwPick(b, sportTag, salt) - bwPick(a, sportTag, salt); })[0];
    if (extra) { used[extra.id] = true; main.push(extra); }
  }
  const mainList = main.slice(0, 12);
  const warm = all.filter(function (ex) {
    if (used[ex.id] || ex.category !== 'warmup') return false;
    const pm = ex.primaryMuscles || [];
    const hitsMuscle = bw.muscles.some(function (id) {
      const m = BW_MUSCLES.filter(function (x) { return x.id === id; })[0];
      return m && pm.some(function (p) { return m.lib.indexOf(p) !== -1; });
    });
    return hitsMuscle || (sportTag && (ex.tags || []).indexOf(sportTag) !== -1);
  }).sort(function (a, b) { return bwPick(b, sportTag, salt) - bwPick(a, sportTag, salt); }).slice(0, mainList.length ? 2 : 0);
  /* اللي اتعرض دلوقتي بيتسجّل، عشان «اقترح تمارين أخرى» يستبعده في المرة الجاية */
  bwExclude = new Set(mainList.concat(warm).map(function (ex) { return ex.id; }));
  return { warmup: warm, main: mainList };
}

export function bwDayFromPlan(plan) {
  const names = bw.muscles.map(function (id) {
    const m = BW_MUSCLES.filter(function (x) { return x.id === id; })[0];
    return m ? bwName(m) : '';
  }).filter(Boolean).slice(0, 3);
  const sections = blankSections();
  sections.warmup = plan.warmup.map(function (ex) { return buildLibExercise(ex); });
  sections.main = plan.main.map(function (ex) { return buildLibExercise(ex); });
  return normalizeDay({ title: fill('bw_workout_title', { muscles: names.join(readLang() === 'ar' ? ' و' : ' & ') }), sections: sections });
}

export function openBuildWorkout() {
  if (!readClientEmail() && !getPreviewMode()) return;
  const g = String((getClientRecord() && getClientRecord().gender) || '').toLowerCase();
  bw.sex = (g === 'female' || g === 'f') ? 'f' : 'm';
  bw.step = 'muscle';
  bw.plan = null;
  bw.msg = '';
  if (!bw.sport && getClientSport()) {
    const hit = BW_SPORTS.filter(function (x) { return x.id === String(getClientSport()).toLowerCase(); })[0];
    if (hit) bw.sport = hit.id;
  }
  showScreen(document.getElementById('build-screen'));
  renderBuildWorkout();
  ensureExtraLibrary().then(function () { if (bw.step === 'result') { bw.plan = bwPlan(); renderBuildWorkout(); } });
}

function bwStepsBar() {
  const order = ['muscle', 'sport', 'tools'];
  const at = order.indexOf(bw.step === 'result' ? 'tools' : bw.step);
  const bar = document.createElement('div');
  bar.className = 'bw-steps';
  order.forEach(function (id, i) {
    const s = document.createElement('div');
    s.className = 'bw-step' + (i === at && bw.step !== 'result' ? ' on' : '') + (i < at || bw.step === 'result' ? ' done' : '');
    s.textContent = t('bw_step_' + id);
    bar.appendChild(s);
  });
  return bar;
}

function bwTile(img, label, on, onClick, wide) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'bw-tile' + (on ? ' on' : '') + (wide ? ' bw-wide' : '');
  b.setAttribute('aria-pressed', on ? 'true' : 'false');
  const im = document.createElement('img');
  im.src = img; im.alt = ''; im.loading = 'lazy';
  const lb = document.createElement('span');
  lb.className = 'bw-lbl';
  lb.textContent = label;
  const chk = document.createElement('span');
  chk.className = 'bw-chk';
  chk.textContent = '✓';
  b.append(im, lb, chk);
  b.addEventListener('click', onClick);
  return b;
}

function bwHead(titleKey, count) {
  const head = document.createElement('div');
  head.className = 'bw-head';
  const back = document.createElement('button');
  back.type = 'button';
  back.className = 'bw-back';
  back.textContent = '‹ ' + t('bw_back');
  back.addEventListener('click', function () {
    if (bw.step === 'muscle') { showScreen(clientScreen); showClientDay(); return; }
    bw.step = bw.step === 'result' ? 'tools' : (bw.step === 'tools' ? 'sport' : 'muscle');
    renderBuildWorkout();
  });
  const txt = document.createElement('div');
  txt.className = 'bw-hl';
  const small = document.createElement('small');
  small.textContent = t('bw_tap');
  const h = document.createElement('h2');
  h.textContent = t(titleKey);
  txt.append(small, h);
  head.append(back, txt);
  if (count !== undefined) {
    const c = document.createElement('span');
    c.className = 'bw-count';
    c.innerHTML = '<b></b> ';
    c.querySelector('b').textContent = String(count);
    c.appendChild(document.createTextNode(t('bw_picked')));
    head.appendChild(c);
  }
  return head;
}

function bwCta(label, enabled, onClick, secondary) {
  const row = document.createElement('div');
  row.className = 'bw-cta';
  if (secondary) row.appendChild(secondary);
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'bw-next';
  b.textContent = label;
  b.disabled = !enabled;
  b.addEventListener('click', onClick);
  row.appendChild(b);
  return row;
}

function renderBuildWorkout() {
  const box = document.getElementById('bw-body');
  if (!box) return;
  box.innerHTML = '';
  if (bw.step === 'muscle') {
    box.appendChild(bwHead('bw_title_muscle', bw.muscles.length));
    box.appendChild(bwStepsBar());
    const sex = document.createElement('div');
    sex.className = 'bw-sex';
    [['m', 'bw_male'], ['f', 'bw_female']].forEach(function (x) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = bw.sex === x[0] ? 'on' : '';
      b.textContent = t(x[1]);
      b.addEventListener('click', function () { bw.sex = x[0]; renderBuildWorkout(); });
      sex.appendChild(b);
    });
    box.appendChild(sex);
    const note = document.createElement('p');
    note.className = 'hint-text bw-note';
    note.textContent = t('bw_sex_note');
    box.appendChild(note);
    const grid = document.createElement('div');
    grid.className = 'bw-grid bw-grid-mu';
    BW_MUSCLES.forEach(function (m) {
      const on = bw.muscles.indexOf(m.id) !== -1;
      grid.appendChild(bwTile('assets/v6/mu/' + bw.sex + '-' + m.id + '.jpg', bwName(m), on, function () {
        if (on) bw.muscles = bw.muscles.filter(function (x) { return x !== m.id; });
        else bw.muscles.push(m.id);
        renderBuildWorkout();
      }, true));
    });
    box.appendChild(grid);
    box.appendChild(bwCta(t('bw_next_sport'), bw.muscles.length > 0, function () { bw.step = 'sport'; renderBuildWorkout(); window.scrollTo(0, 0); }));
    return;
  }
  if (bw.step === 'sport') {
    box.appendChild(bwHead('bw_title_sport', bw.sport ? 1 : 0));
    box.appendChild(bwStepsBar());
    const note = document.createElement('p');
    note.className = 'hint-text bw-note';
    note.textContent = t('bw_sport_hint');
    box.appendChild(note);
    const grid = document.createElement('div');
    grid.className = 'bw-grid';
    BW_SPORTS.forEach(function (sp) {
      const on = bw.sport === sp.id;
      grid.appendChild(bwTile('assets/v6/sp/' + sp.id + '.jpg', bwName(sp), on, function () {
        bw.sport = on ? '' : sp.id;
        renderBuildWorkout();
      }));
    });
    box.appendChild(grid);
    const skip = document.createElement('button');
    skip.type = 'button';
    skip.className = 'bw-skip';
    skip.textContent = t('bw_skip');
    skip.addEventListener('click', function () { bw.sport = ''; bw.step = 'tools'; renderBuildWorkout(); window.scrollTo(0, 0); });
    box.appendChild(bwCta(t('bw_next_tools'), !!bw.sport, function () { bw.step = 'tools'; renderBuildWorkout(); window.scrollTo(0, 0); }, skip));
    return;
  }
  if (bw.step === 'tools') {
    box.appendChild(bwHead('bw_title_tools', bw.tools.length));
    box.appendChild(bwStepsBar());
    const note = document.createElement('p');
    note.className = 'hint-text bw-note';
    note.textContent = t('bw_tools_hint');
    box.appendChild(note);
    const grid = document.createElement('div');
    grid.className = 'bw-grid';
    BW_TOOLS.forEach(function (tool) {
      const on = bw.tools.indexOf(tool.id) !== -1;
      grid.appendChild(bwTile('assets/v6/eq/' + tool.id + '.jpg', bwName(tool), on, function () {
        if (on) bw.tools = bw.tools.filter(function (x) { return x !== tool.id; });
        else bw.tools.push(tool.id);
        renderBuildWorkout();
      }));
    });
    box.appendChild(grid);
    box.appendChild(bwCta(t('bw_build'), true, function () {
      bw.step = 'result'; bw.plan = null; bw.msg = '';
      renderBuildWorkout();
      window.scrollTo(0, 0);
      ensureExtraLibrary().then(function () { bw.plan = bwPlan(); renderBuildWorkout(); });
    }));
    return;
  }
  /* النتيجة */
  box.appendChild(bwHead('bw_title_result'));
  box.appendChild(bwStepsBar());
  if (!bw.plan) {
    const wait = document.createElement('p');
    wait.className = 'hint-text';
    wait.textContent = t('bw_loading');
    box.appendChild(wait);
    return;
  }
  const items = bw.plan.warmup.length + bw.plan.main.length;
  const target = bwTargetDay();
  bw.target = target;
  const hint = document.createElement('p');
  hint.className = 'hint-text bw-note';
  if (!bw.plan.main.length) hint.textContent = t('bw_none');
  else if (target < 0) hint.textContent = t('bw_no_day');
  else {
    hint.textContent = fill('bw_result_hint', { n: items });
    if (target !== getClientDay()) hint.textContent += ' ' + fill('bw_day_note', { day: days()[target] });
    const sw = normalizeWeek(getSelfWeekData());
    if (dayHasPlan(sw[target])) hint.textContent += ' ' + t('bw_replace_note');
  }
  box.appendChild(hint);
  [['warmup', bw.plan.warmup], ['main', bw.plan.main]].forEach(function (pair) {
    if (!pair[1].length) return;
    const h = document.createElement('h3');
    h.className = 'bw-sec';
    h.textContent = t('bw_sec_' + pair[0]);
    box.appendChild(h);
    const list = document.createElement('div');
    list.className = 'bw-list';
    pair[1].forEach(function (ex) {
      const built = buildLibExercise(ex);
      const row = document.createElement('div');
      row.className = 'bw-row';
      const src = built.imageUrl || built.image || '';
      if (src) {
        const im = document.createElement('img');
        im.src = src; im.alt = ''; im.loading = 'lazy';
        im.addEventListener('error', function () { im.remove(); });
        row.appendChild(im);
      }
      const tx = document.createElement('div');
      tx.className = 'bw-rt';
      const b = document.createElement('b');
      b.textContent = built.name;
      const sm = document.createElement('small');
      sm.textContent = built.sets + ' × ' + (built.reps || built.duration || '') + (built.rest ? ' · ' + built.rest : '');
      tx.append(b, sm);
      row.appendChild(tx);
      list.appendChild(row);
    });
    box.appendChild(list);
  });
  const msg = document.createElement('p');
  msg.className = 'message';
  msg.id = 'bw-msg';
  msg.textContent = bw.msg;
  box.appendChild(msg);
  const shuffle = document.createElement('button');
  shuffle.type = 'button';
  shuffle.className = 'bw-skip';
  shuffle.textContent = t('bw_shuffle');
  shuffle.addEventListener('click', function () { bw.seed += 1; bw.plan = bwPlan(); renderBuildWorkout(); });
  const startsToday = target === todayIndex;
  box.appendChild(bwCta(t(startsToday ? 'bw_start' : 'bw_save'), bw.plan.main.length > 0 && target >= 0, function () { saveBuiltWorkout(startsToday); }, shuffle));
  const full = document.createElement('button');
  full.type = 'button';
  full.className = 'link-btn bw-full';
  full.textContent = t('bw_full_editor');
  full.addEventListener('click', function () { openSelfBuilder('training'); });
  box.appendChild(full);
}

export function clientStateCard(kind, title, text, figure) {
  const box = document.createElement('div');
  box.className = 'state-card state-' + kind;

  const art = document.createElement('div');
  art.className = 'state-art' + (figure ? ' state-fig' : '');
  if (figure) adamFigure(art, figure);
  else art.innerHTML = STATE_ART[kind] || STATE_ART.empty;
  box.appendChild(art);

  const head = document.createElement('div');
  head.className = 'state-title';
  head.textContent = title;
  box.appendChild(head);

  const body = document.createElement('p');
  body.className = 'state-text';
  body.textContent = text;
  box.appendChild(body);

  return box;
}

/* بيخلّي دايرة الـ ✓ متماشية مع حالة الكارت (خلص/لسه) */
export function syncCardCheck(item) {
  const check = item.querySelector('.exc-check');
  if (check) check.classList.toggle('on', item.classList.contains('done'));
}

/* كارت اليوم يفضّل رسمة ADAM المطابقة لنفس الحركة، من غير تغيير وسائط الشرح. */
const CLIENT_WARMUP_ART = {
  ex_arm_circles: 'ex3/ex_arm_circles',
  ex_band_pull_apart: 'ex3/ex_band_pull_apart',
  rt_band_pull_apart: 'ex3/ex_band_pull_apart'
};

function clientWorkoutArt(exercise) {
  const isArms = /^دوائر الذراعين$|^arm circles$/i.test(exercise.name || '');
  const isBand = /^فتح الشريط المطاطي للجانبين$|^band pull[ -]apart$/i.test(exercise.name || '');
  const id = exercise.libId || (isArms ? 'ex_arm_circles' : isBand ? 'ex_band_pull_apart' : '');
  const entry = id && libraryEntryById(id);
  /* صور ADAM المتحركة الأول (بالـid أو أي معرّف قديم)، وبعدها الرسمة القديمة */
  let webp = id ? (EXERCISE_WEBP[id] || '') : '';
  if (!webp && entry) {
    webp = EXERCISE_WEBP[entry.id] || '';
    const aliasIds = entry._aliasIds || [];
    for (let i = 0; i < aliasIds.length && !webp; i++) webp = EXERCISE_WEBP[aliasIds[i]] || '';
  }
  if (webp) return webp;
  const path = CLIENT_WARMUP_ART[id] || (entry && entry.m) || (MEDIA_EXTRA[id] && MEDIA_EXTRA[id][0]);
  if (typeof path === 'string' && /^ex[1-7]\/[a-z0-9_-]+$/i.test(path)) return 'media/' + path + '.svg';
  const stored = [exercise.imageUrl, exercise.image].find(value => typeof value === 'string' && /^media\/ex[1-7]\/[a-z0-9_-]+\.svg$/i.test(value));
  return stored || '';
}

function workoutCardFallback(sectionKey, isWorkout) {
  if (!isWorkout) return exerciseFallbackArt(sectionKey);
  const glyph = document.createElement('span');
  glyph.className = 'exc-fallback workout-glyph';
  glyph.innerHTML = sectionIconSvg(sectionKey);
  return glyph;
}

/* كارت تمرين واحد في شاشة العميل */
export function clientExerciseCard(exercise, sectionKey, order, isWorkout) {
  const row = document.createElement('div');
  row.className = 'exc-main';

  const media = document.createElement('div');
  media.className = 'exc-media';

  const previewSrc = thumbSrc(exercise);
  const src = isWorkout ? clientWorkoutArt(exercise) : previewSrc;
  if (src) {
    const thumb = document.createElement('img');
    thumb.className = isWorkout ? 'exc-photo adam-exercise-art' : 'exc-photo';
    thumb.src = src;
    thumb.alt = '';
    thumb.loading = 'lazy';
    thumb.addEventListener('error', function () {
      thumb.remove();
      media.insertBefore(workoutCardFallback(sectionKey, isWorkout), media.firstChild);
    });
    thumb.addEventListener('click', function (event) {
      event.stopPropagation();
      openPreview(exercise);
    });
    media.appendChild(thumb);
  } else {
    media.appendChild(workoutCardFallback(sectionKey, isWorkout));
  }

  const num = document.createElement('span');
  num.className = 'exc-num';
  num.textContent = order;
  media.appendChild(num);
  row.appendChild(media);

  const info = document.createElement('div');
  info.className = 'exc-info';

  const name = document.createElement('div');
  name.className = 'exc-name';
  name.textContent = exerciseDisplayName(exercise);
  info.appendChild(name);

  const chips = document.createElement('div');
  chips.className = 'exc-chips';

  const main = document.createElement('span');
  main.className = 'exc-chip primary';
  main.textContent = localiseReps(setsSummaryText(exercise));
  chips.appendChild(main);

  [
    { text: exercise.rest,  icon: getEX_TAG_ICON_REST() },
    { text: exercise.load,  icon: getEX_TAG_ICON_LOAD() },
    { text: exercise.rpe ? ('RPE ' + exercise.rpe) : '', icon: null },
    { text: exercise.tempo, icon: getEX_TAG_ICON_TEMPO() },
    { text: exercise.rom === 'lengthened' ? (readLang() === 'en' ? 'Lengthened partials' : 'تكرارات جزئية في وضع الإطالة') : '', icon: null }
  ].forEach(function (tag) {
    if (!tag.text) return;
    const chip = document.createElement('span');
    chip.className = 'exc-chip';
    if (tag.icon) {
      const icon = document.createElement('span');
      icon.className = 'inline-icon';
      icon.innerHTML = tag.icon;
      chip.appendChild(icon);
    }
    const label = document.createElement('span');
    label.textContent = localiseReps(tag.text);
    chip.appendChild(label);
    chips.appendChild(chip);
  });

  info.appendChild(chips);

  if (!src && (previewSrc || exerciseHasAnatomyDetail(exercise))) {
    const detailBtn = document.createElement('button');
    detailBtn.type = 'button';
    detailBtn.className = 'link anatomy-detail-btn';
    detailBtn.textContent = previewSrc ? (readLang() === 'ar' ? 'عرض الحركة' : 'Show exercise') : t('anatomy_section_title');
    detailBtn.addEventListener('click', function (event) {
      event.stopPropagation();
      openPreview(exercise);
    });
    info.appendChild(detailBtn);
  }

  row.appendChild(info);

  const check = document.createElement('span');
  check.className = 'exc-check';
  check.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 12.5 9.5 18 20 6.5"></polyline></svg>';
  row.appendChild(check);

  return row;
}

/* بنجمع تمارين اليوم بالترتيب مع مفاتيحها عشان نتحرك بينها */
export function buildFocusList(day, prefix) {
  const out = [];
  SECTION_KEYS.forEach(function (key) {
    (day.sections[key] || []).forEach(function (exercise, index) {
      out.push({ exercise: exercise, section: key, key: (prefix || '') + key + ':' + index });
    });
  });
  return out;
}

export function focusEntry() {
  return getFocusList()[getFocusIndex()] || null;
}

export function renderFocusLogBox() {
  const box = document.getElementById('focus-log-box');
  const entry = focusEntry();
  if (!box || !entry) return;
  box.innerHTML = '';

  const rows = (getActualSetsToday()[entry.key] && getActualSetsToday()[entry.key].length)
    ? getActualSetsToday()[entry.key] : defaultActualSets(entry.exercise, true);
  const lastLine = lastLiftLine(entry.exercise);
  if (lastLine) box.appendChild(lastLine);

  rows.forEach(function (set, setIndex) {
    const row = document.createElement('div');
    row.className = 'per-set-row';

    const label = document.createElement('span');
    label.className = 'per-set-label';
    label.textContent = (setIndex + 1);
    row.appendChild(label);

    const weightInput = document.createElement('input');
    weightInput.type = 'text';
    weightInput.placeholder = t('per_set_weight');
    weightInput.value = set.weight || '';
    row.appendChild(weightInput);

    const repsInput = document.createElement('input');
    repsInput.type = 'text';
    repsInput.placeholder = t('ex_reps');
    repsInput.value = set.reps || '';
    row.appendChild(repsInput);

    function commit() {
      if (!getActualSetsToday()[entry.key]) {
        getActualSetsToday()[entry.key] = rows.map(function (r) { return { weight: r.weight || '', reps: r.reps || '' }; });
      }
      getActualSetsToday()[entry.key][setIndex] = { weight: weightInput.value.trim(), reps: repsInput.value.trim() };
      saveActualSets();
      rememberLift(entry.exercise, getActualSetsToday()[entry.key]);
      updateProgress();
    }
    weightInput.addEventListener('change', commit);
    repsInput.addEventListener('change', commit);

    box.appendChild(row);
  });
}

/* نخلّي كارت التمرين في القايمة تحت متماشي مع اللي اتعمل في وضع التمرين */
export function syncFocusToList(exKey, isDone) {
  const item = getClientSections().querySelector('li[data-key="' + exKey + '"]');
  if (!item) return;
  item.classList.toggle('done', isDone);
  if (typeof item.paintBeads === 'function') item.paintBeads();
  else syncCardCheck(item);
}

export function closeFocus() {
  stopLoop();
  fxStopAll();
  fxHideMini();
  stopRestTimer();
  try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { /* تجاهل */ }
  getFocusMode().classList.add('hidden');
  document.body.classList.remove('focus-open');
  const doneEntry = saveFocusSession();
  showClientDay();
  try { showWorkoutDone(doneEntry); } catch (e) { /* الملخص اختياري */ }
}

/* ============================================================
   سجل الجلسات + مؤقت الجلسة (من v6)
   كل جلسة بتتحفظ في progress/{email}.sessions كسطر مستقل فيه التاريخ
   والمدة وكل تمرين بمجموعاته، فبقى ممكن المدرب يشوف المدة والحمل.
   ============================================================ */
const SESSION_CLOCK_KEY = 'adam.sessionclock:';

export let sessionClockAt = 0;

function sessionClockKey() { return SESSION_CLOCK_KEY + (readClientEmail() || ''); }

export function sessionClockResume() {
  sessionClockAt = 0;
  try {
    const raw = localStorage.getItem(sessionClockKey());
    if (!raw) return;
    const at = Number(raw) || 0;
    if (at && dateStamp(new Date(at)) === todayStamp) sessionClockAt = at;
  } catch (e) { /* تجاهل */ }
}

/* بداية الجلسة بتتحفظ على الجهاز، فلو الصفحة اتعملها تحديث المؤقت بيكمل */
export function sessionClockStart() {
  sessionClockResume();
  if (sessionClockAt) return sessionClockAt;
  sessionClockAt = Date.now();
  try { localStorage.setItem(sessionClockKey(), String(sessionClockAt)); } catch (e) { /* تجاهل */ }
  return sessionClockAt;
}

export function sessionClockClear() {
  sessionClockAt = 0;
  try { localStorage.removeItem(sessionClockKey()); } catch (e) { /* تجاهل */ }
}

export function runClientHome3() {
document.getElementById('focus-close').addEventListener('click', closeFocus);
}

export function runClientHome4() {
/* تصميم C: زر واحد كبير يعلّم المجموعة التالية (نفس ضغطة الدائرة) */
document.getElementById('focus-set-done').addEventListener('click', function () {
  const next = document.querySelector('#focus-beads button.bead:not(.on)');
  if (next) next.click();
});
document.getElementById('focus-log-toggle').addEventListener('click', function () {
  const box = document.getElementById('focus-log-box');
  const open = box.classList.toggle('hidden');
  document.getElementById('focus-log-label').textContent = open ? t('log_actual_btn') : t('hide_actual_btn');
  if (!open) renderFocusLogBox();
});
}
