/*
 * الشات والصور وتنبيه الحر والساعات الذكية والحلقات.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من bindHealthConnect() (الدوال get*() بترجّع القيمة الحالية من app.js).
 */
import { photoCompare } from './dc-progress.js?v=1';
import { doc } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getDoc } from './db-read.js?v=1';
import { dateStamp, todayStamp, MEAL_KEYS, makeExercise, dayCount, nutritionDayCount, nutritionHasContent } from './shapes.js?v=2';

let driveUpload, driveFilesBox, libCacheDrop, setDoc, auth, db, t, fill, setStatusMessage, exerciseLibName, days, todayIndex, sportName, problemText, rehabHasContent, libraryEntryById, wholeDayDone, mealName, foodById, supplementById, loadMyFoods, logDay, waterGoal, prettyTime, fetchWelcomeSettings, prepLibEntry, buildLibExercise, templateValues, advEl, advisorEntryAllowed, advisorApply, wearSave, stravaSync, pwMapFill, providerMapHref, providerMapRow, authEmailLower, readLang, readProgressTargetEmail, getClientActivity, getClientNutrition, getClientWeek, getClientRehab, getSessionDay, readClientEmail, getClientRecord, getDoneToday, getRehabDoneToday, getProgressHistory, getClientFoodLog, getCoachBasicsData, getWelcomeSettings, getAdvisorDomain, getAdvisorThreads, getAdvisorBackups, getAdvisorBusy, getWearSessions, getENG_REST, readEngStats, getEngWearDays, getEngRehabHistory, getPwMapState;

export function bindHealthConnect(deps) {
  ({ driveUpload, driveFilesBox, libCacheDrop, setDoc, auth, db, t, fill, setStatusMessage, exerciseLibName, days, todayIndex, sportName, problemText, rehabHasContent, libraryEntryById, wholeDayDone, mealName, foodById, supplementById, loadMyFoods, logDay, waterGoal, prettyTime, fetchWelcomeSettings, prepLibEntry, buildLibExercise, templateValues, advEl, advisorEntryAllowed, advisorApply, wearSave, stravaSync, pwMapFill, providerMapHref, providerMapRow, authEmailLower, readLang, readProgressTargetEmail, getClientActivity, getClientNutrition, getClientWeek, getClientRehab, getSessionDay, readClientEmail, getClientRecord, getDoneToday, getRehabDoneToday, getProgressHistory, getClientFoodLog, getCoachBasicsData, getWelcomeSettings, getAdvisorDomain, getAdvisorThreads, getAdvisorBackups, getAdvisorBusy, getWearSessions, getENG_REST, readEngStats, getEngWearDays, getEngRehabHistory, getPwMapState } = deps);
}

function advisorExName(it) {
  if (it.custom) return it.name;
  const ex = libraryEntryById(it.id);
  return ex ? exerciseLibName(ex) : it.id;
}

function advisorFoodName(it) {
  if (it.custom) return it.name;
  const f = foodById(it.id);
  return f ? (f[readLang()] || f.ar || f.en) : it.id;
}

/* تمرين/أكلة من برّه المكتبة: علامة + زرار "ضيفه لمكتبتي" */
function advisorCustomTag(li, it, kind) {
  li.classList.add('adv-custom');
  const tag = document.createElement('span');
  tag.className = 'adv-custom-tag';
  tag.textContent = t('adv_custom');
  li.appendChild(tag);
  if (it.howTo) {
    const how = document.createElement('div');
    how.className = 'adv-how';
    how.textContent = it.howTo;
    li.appendChild(how);
  }
  const add = document.createElement('button');
  add.type = 'button';
  add.className = 'secondary adv-mylib';
  add.textContent = t('adv_add_mylib');
  add.addEventListener('click', async function () {
    add.disabled = true;
    try {
      if (kind === 'food') {
        await setDoc(doc(db, 'myFoods', 'food_' + Date.now()), { createdBy: authEmailLower(), ar: it.name, en: it.name, cat: 'protein', c: it.kcal100, p: it.p100 || 0, cb: it.cb100 || 0, f: it.f100 || 0 });
        await loadMyFoods();
      } else {
        await setDoc(doc(db, 'myExercises', 'ex_' + Date.now()), { createdBy: authEmailLower(), name: it.name, muscle: '', equipment: '', notes: '', howTo: it.howTo || '', goal: '', primaryMuscles: '', secondaryMuscles: '', origin: '', insertion: '', imageUrl: '' });
        libCacheDrop('myExercises');
      }
      add.textContent = t('adv_added_mylib');
    } catch (error) {
      add.disabled = false;
      add.textContent = problemText(error);
    }
  });
  li.appendChild(add);
}

function advisorExerciseLi(it) {
  const li = document.createElement('li');
  const line = document.createElement('span');
  line.textContent = advisorExName(it) + ' — ';
  /* الأرقام في bdi لوحدها عشان "10-12" ماتتقلبش "12-10" في العربي */
  const nums = document.createElement('bdi');
  nums.dir = 'ltr';
  nums.textContent = it.sets + ' × ' + it.reps + (it.rest ? ' · ' + it.rest : '') + (it.rpe ? ' · RPE ' + it.rpe : '');
  line.appendChild(nums);
  if (it.note) line.appendChild(document.createTextNode(' · ' + it.note));
  li.appendChild(line);
  if (it.custom) advisorCustomTag(li, it, 'exercise');
  return li;
}

function advisorDetails(summary, list) {
  const row = document.createElement('details');
  row.className = 'adv-day';
  const sum = document.createElement('summary');
  sum.textContent = summary;
  row.appendChild(sum);
  if (list) row.appendChild(list);
  /* اللي فيه حاجة من برّه المكتبة بيتفتح لوحده عشان تاخد بالك منها */
  if (list && list.querySelector('.adv-custom')) row.open = true;
  return row;
}

function advisorDraftCard(msg) {
  const card = document.createElement('div');
  card.className = 'adv-draft';
  const dayNames = days();
  if (msg.week) {
    msg.week.forEach(function (d) {
      if (d.rest) {
        const row = advisorDetails((dayNames[d.day] || '') + ' — ' + t('adv_rest'));
        row.classList.add('rest');
        card.appendChild(row);
        return;
      }
      const ul = document.createElement('ul');
      d.items.forEach(function (it) { ul.appendChild(advisorExerciseLi(it)); });
      card.appendChild(advisorDetails((dayNames[d.day] || '') + ' — ' + (d.title ? d.title + ' · ' : '') + fill('adv_items', { n: d.items.length }), ul));
    });
  }
  if (msg.phases) {
    msg.phases.forEach(function (ph, i) {
      const ul = document.createElement('ul');
      if (ph.goal || ph.criteria) {
        const info = document.createElement('li');
        info.className = 'adv-phase-info';
        info.textContent = [ph.goal, ph.criteria].filter(Boolean).join(' · ');
        ul.appendChild(info);
      }
      ph.items.forEach(function (it) { ul.appendChild(advisorExerciseLi(it)); });
      card.appendChild(advisorDetails(t('phase') + ' ' + (i + 1) + ' — ' + (ph.name ? ph.name + ' · ' : '') + fill('adv_items', { n: ph.items.length }), ul));
    });
  }
  if (msg.nutrition) {
    const n = msg.nutrition;
    if (n.targets && n.targets.kcal) {
      const p = document.createElement('p');
      p.className = 'adv-targets';
      p.textContent = t('adv_targets') + ': ' + fill('adv_kcal_line', { kcal: n.targets.kcal, p: n.targets.protein, c: n.targets.carbs, f: n.targets.fat });
      card.appendChild(p);
    }
    n.dayPlans.forEach(function (dp) {
      const ul = document.createElement('ul');
      MEAL_KEYS.forEach(function (key) {
        (dp.meals[key] || []).forEach(function (it) {
          const li = document.createElement('li');
          const line = document.createElement('span');
          line.textContent = mealName(key) + ': ' + advisorFoodName(it) + ' — ' + it.grams + (readLang() === 'ar' ? ' جم' : ' g');
          li.appendChild(line);
          if (it.custom) advisorCustomTag(li, it, 'food');
          ul.appendChild(li);
        });
      });
      const label = dp.days.length === 7 ? t('adv_days_all') : dp.days.map(function (d) { return dayNames[d]; }).join(readLang() === 'ar' ? '، ' : ', ');
      card.appendChild(advisorDetails(label, ul));
    });
    if (n.supplements.length) {
      const ul = document.createElement('ul');
      n.supplements.forEach(function (sp) {
        const src = supplementById(sp.id);
        const li = document.createElement('li');
        li.textContent = (src ? (src[readLang()] || src.ar) : sp.id) + (sp.dose ? ' — ' + sp.dose : '') + (sp.when ? ' · ' + sp.when : '');
        ul.appendChild(li);
      });
      card.appendChild(advisorDetails(t('adv_supps') + ' · ' + n.supplements.length, ul));
    }
  }
  if (msg.dropped) {
    const p = document.createElement('p');
    p.className = 'hint-text';
    p.textContent = fill('adv_dropped', { n: msg.dropped });
    card.appendChild(p);
  }
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'adv-apply';
  btn.textContent = t('adv_apply');
  btn.addEventListener('click', function () { advisorApply(msg); });
  card.appendChild(btn);
  return card;
}

function advisorList(cls, title, lines) {
  const w = document.createElement('div');
  w.className = cls;
  const strong = document.createElement('strong');
  strong.textContent = title;
  w.appendChild(strong);
  const ul = document.createElement('ul');
  lines.forEach(function (line) { const li = document.createElement('li'); li.textContent = line; ul.appendChild(li); });
  w.appendChild(ul);
  return w;
}

export function advisorRender() {
  const log = advEl('advisor-log');
  if (!log) return;
  log.innerHTML = '';
  getAdvisorThreads()[getAdvisorDomain()].forEach(function (m) {
    const box = document.createElement('div');
    box.className = 'adv-msg ' + (m.from === 'advisor' ? 'from-adv' : 'from-me');
    const who = document.createElement('div');
    who.className = 'adv-who';
    who.textContent = m.from === 'advisor' ? t('adv_title') : t('adv_you');
    const body = document.createElement('div');
    body.className = 'adv-text';
    body.textContent = m.text;
    box.appendChild(who);
    box.appendChild(body);
    if (m.flags && m.flags.length) box.appendChild(advisorList('adv-flags', t('adv_flags'), m.flags));
    if (m.watch && m.watch.length) box.appendChild(advisorList('adv-watch', t('adv_watch'), m.watch));
    if (m.week || m.phases || m.nutrition) box.appendChild(advisorDraftCard(m));
    log.appendChild(box);
  });
  if (getAdvisorBusy()) {
    const typing = document.createElement('div');
    typing.className = 'adv-msg from-adv adv-typing';
    typing.textContent = '…';
    log.appendChild(typing);
  }
  advEl('advisor-send-btn').disabled = getAdvisorBusy();
  document.querySelectorAll('#advisor-quick button').forEach(function (b) { b.disabled = getAdvisorBusy(); });
  advEl('advisor-undo-btn').classList.toggle('hidden', !getAdvisorBackups()[getAdvisorDomain()]);
  log.scrollTop = log.scrollHeight;
}

/* ---------- المسودة في المحرر ---------- */

export function advisorBuildExercise(it, bad, domain) {
  if (it.custom) {
    return makeExercise({ name: it.name, sets: it.sets, reps: it.reps, rest: it.rest, rpe: it.rpe, howTo: it.howTo || '' });
  }
  const ex = libraryEntryById(it.id);
  /* تأكيد تاني هنا: لو تمرين اتسرّب وفيه احتياط يتعارض مع حالته، مابيتحطش */
  if (!advisorEntryAllowed(ex, bad, domain)) return null;
  prepLibEntry(ex);
  return buildLibExercise(ex, templateValues({ sets: it.sets, reps: it.reps, rest: it.rest, rpe: it.rpe }, ex._type));
}

/* رفع الملفات والفويس في features/drive.js — هنا بس الاتصال بـ Apps Script والتوصيل */
export async function scriptCall(action, extra) {
  if (!getWelcomeSettings()) await fetchWelcomeSettings();
  if (!getWelcomeSettings() || !getWelcomeSettings().url) throw new Error(t('drv_not_ready'));
  const user = auth.currentUser;
  if (!user) throw new Error('auth');
  const idToken = await user.getIdToken();
  const res = await fetch(getWelcomeSettings().url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(Object.assign({ action: action, idToken: idToken }, extra || {}))
  });
  return res.json();
}

/* ---------- صور التقدم ---------- */

let progressPhotos = [];

const PP_POSES = ['front', 'side', 'back', 'other'];

export async function loadProgressPhotos() {
  const list = document.getElementById('pp-list');
  if (!list) return;
  try {
    const snap = await getDoc(doc(db, 'progressPhotos', readProgressTargetEmail()));
    progressPhotos = snap.exists() && Array.isArray(snap.data().entries) ? snap.data().entries : [];
  } catch (error) {
    progressPhotos = [];
  }
  renderProgressPhotos();
}

function ppDates() {
  return progressPhotos.map(function (p) { return p.date; }).filter(function (d, i, all) { return d && all.indexOf(d) === i; }).sort().reverse();
}

function renderProgressPhotos() {
  const list = document.getElementById('pp-list');
  const pose = document.getElementById('pp-pose');
  if (!list) return;
  const keep = pose.value;
  pose.innerHTML = '';
  PP_POSES.forEach(function (k) {
    const o = document.createElement('option');
    o.value = k;
    o.textContent = t('pp_pose_' + k);
    pose.appendChild(o);
  });
  pose.value = keep || 'front';
  const cmpPose = photoCompare(progressPhotos, document.documentElement.lang === 'en' ? 'en' : 'ar', renderProgressPhotos);
  const dates = ppDates();
  list.innerHTML = '';
  document.getElementById('pp-empty').classList.toggle('hidden', dates.length > 0);
  dates.forEach(function (date) {
    const group = document.createElement('div');
    group.className = 'pp-day';
    const h = document.createElement('h4');
    h.textContent = date;
    group.appendChild(h);
    group.appendChild(driveFilesBox(progressPhotos.filter(function (p) { return p.date === date; })
      .sort(function (a, b) { return PP_POSES.indexOf(a.pose) - PP_POSES.indexOf(b.pose); })));
    list.appendChild(group);
  });
  /* الافتراضي: أول يوم قدّام آخر يوم — ولو اتضاف يوم جديد بنرجع للافتراضي */
  const fresh = renderProgressPhotos.count !== dates.length;
  renderProgressPhotos.count = dates.length;
  ['pp-cmp-a', 'pp-cmp-b'].forEach(function (id, n) {
    const sel = document.getElementById(id);
    const was = sel.value;
    sel.innerHTML = '';
    dates.forEach(function (d) { const o = document.createElement('option'); o.value = d; o.textContent = d; sel.appendChild(o); });
    sel.value = (!fresh && was && dates.indexOf(was) !== -1) ? was : ((n === 0 ? dates[dates.length - 1] : dates[0]) || '');
  });
  document.getElementById('pp-compare-box').classList.toggle('hidden', dates.length < 2);
  /* المقارنة تلقائيًا: أول صورة وآخر صورة لنفس الوضع */
  const out = document.getElementById('pp-compare-out');
  if (out) {
    out.innerHTML = '';
    const posed = dates.filter(function (d) { return progressPhotos.some(function (p) { return p.date === d && p.pose === cmpPose; }); });
    if (posed.length > 1) {
      [posed[posed.length - 1], posed[0]].forEach(function (date, k) {
        const col = document.createElement('div');
        col.className = 'pp-col' + (k ? ' now' : '');
        const h = document.createElement('h4');
        h.textContent = date;
        col.append(driveFilesBox(progressPhotos.filter(function (p) { return p.date === date && p.pose === cmpPose; })), h);
        out.appendChild(col);
      });
    }
  }
}

export function runHealthConnect1() {
(function () {
  const input = document.getElementById('pp-file');
  if (!input) return;
  const msg = document.getElementById('pp-message');
  input.addEventListener('change', async function () {
    const files = Array.prototype.slice.call(input.files || []);
    input.value = '';
    const date = document.getElementById('pp-date').value || dateStamp(new Date());
    const pose = document.getElementById('pp-pose').value || 'front';
    for (let i = 0; i < files.length; i++) {
      msg.className = 'message';
      msg.textContent = fill('drv_uploading', { name: files[i].name });
      try {
        if (!/^image\//.test(files[i].type)) throw new Error(t('drv_bad_type'));
        const ref = await driveUpload(files[i], readProgressTargetEmail(), 'progress', date + '-' + pose + '.jpg');
        progressPhotos.push(Object.assign({}, ref, { date: date, pose: pose }));
        await setDoc(doc(db, 'progressPhotos', readProgressTargetEmail()), { entries: progressPhotos }, { merge: true });
        setStatusMessage(msg, t('pp_saved'), 'success');
      } catch (error) {
        msg.className = 'message error';
        msg.textContent = t('drv_failed') + error.message;
      }
    }
    renderProgressPhotos();
  });
  document.getElementById('pp-compare-btn').addEventListener('click', function () {
    const a = document.getElementById('pp-cmp-a').value;
    const b = document.getElementById('pp-cmp-b').value;
    const out = document.getElementById('pp-compare-out');
    out.innerHTML = '';
    [a, b].forEach(function (date) {
      const col = document.createElement('div');
      col.className = 'pp-col';
      const h = document.createElement('h4');
      h.textContent = date;
      col.appendChild(h);
      col.appendChild(driveFilesBox(progressPhotos.filter(function (p) { return p.date === date; })
        .sort(function (x, y) { return PP_POSES.indexOf(x.pose) - PP_POSES.indexOf(y.pose); })));
      out.appendChild(col);
    });
  });
  const dateInput = document.getElementById('pp-date');
  if (dateInput && !dateInput.value) dateInput.value = dateStamp(new Date());
})();
}

/* ============================================================
   تنبيه الحر — من فكرة موظف التطوير (Runna بتعمل كده)
   ------------------------------------------------------------
   لو الإحساس بالحرارة النهارده ٣٥° أو أكتر، العميل بيشوف تنبيه فيه
   نصايح وأحسن وقت يتمرن فيه. الجو من Open-Meteo (مجاني ومن غير مفتاح).
   • التنبيه بيشتغل بس لو العميل وافق.
   • الموقع بيتقرّب لـ ١٠ كيلو تقريبًا وبيفضل على جهازه بس — مابيتحفظش
     في الداتابيز ومابيوصلش لحد غير Open-Meteo عشان يجيب الجو.
   ============================================================ */

const HEAT_HOT = 35;

const HEAT_EXTREME = 40;

const HEAT_COOL = 32;          /* الساعات اللي الإحساس فيها أقل من كده = وقت كويس */

const HEAT_INDOOR = ['general', 'swimming', 'water_polo', 'diving', 'bodybuilding', 'powerlifting', 'weightlifting', 'crossfit', 'yoga', 'pilates', 'dance', 'gymnastics', 'ice_skating', 'calisthenics', 'strongman', 'boxing', 'kickboxing', 'mma', 'judo', 'karate', 'taekwondo', 'wrestling', 'fencing', 'table_tennis', 'squash', 'badminton', 'climbing', 'cheerleading', 'racquetball', 'artistic_swimming', 'aerobics', 'zumba', 'spinning', 'sambo', 'aikido', 'arm_wrestling', 'ice_hockey', 'gym'];

function heatPrefs() {
  try { return JSON.parse(localStorage.getItem('adam-heat') || '{}') || {}; } catch (e) { return {}; }
}

function heatSavePrefs(p) {
  try { localStorage.setItem('adam-heat', JSON.stringify(p)); } catch (e) { /* مش مهم */ }
}

function heatBoxes() {
  return ['heat-banner-home', 'heat-banner-training'].map(function (id) { return document.getElementById(id); }).filter(Boolean);
}

function heatHide() { heatBoxes().forEach(function (b) { b.classList.add('hidden'); b.innerHTML = ''; }); }

function heatOptIn() {
  const box = document.getElementById('heat-banner-home');
  if (!box) return;
  box.className = 'heat-banner optin';
  box.innerHTML = '';
  const h = document.createElement('strong');
  h.textContent = t('heat_optin_title');
  const p = document.createElement('p');
  p.textContent = t('heat_optin_text');
  const row = document.createElement('div');
  row.className = 'row';
  const yes = document.createElement('button');
  yes.type = 'button';
  yes.className = 'heat-yes';
  yes.textContent = t('heat_optin_yes');
  const no = document.createElement('button');
  no.type = 'button';
  no.className = 'secondary heat-no';
  no.textContent = t('heat_optin_no');
  row.append(yes, no);
  box.append(h, p, row);
  no.addEventListener('click', function () { heatSavePrefs({ on: false }); heatHide(); });
  yes.addEventListener('click', function () {
    const done = function (lat, lon, fallback) {
      heatSavePrefs({ on: true, lat: lat, lon: lon, fallback: !!fallback });
      heatCheck();
    };
    if (!navigator.geolocation) { done(30.04, 31.24, true); return; }
    navigator.geolocation.getCurrentPosition(function (pos) {
      /* بنقرّب لرقم عشري واحد (~١٠ كم) — كفاية للجو ومش بيحدد مكان حد */
      done(Math.round(pos.coords.latitude * 10) / 10, Math.round(pos.coords.longitude * 10) / 10, false);
    }, function () { done(30.04, 31.24, true); }, { timeout: 10000, maximumAge: 6 * 3600 * 1000 });
  });
}

async function heatWeather(prefs) {
  const today = dateStamp(new Date());
  try {
    const cached = JSON.parse(localStorage.getItem('adam-heat-wx') || 'null');
    if (cached && cached.date === today && cached.lat === prefs.lat && cached.lon === prefs.lon) return cached.data;
  } catch (e) { /* نجيبه من الأول */ }
  const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + prefs.lat + '&longitude=' + prefs.lon
    + '&daily=apparent_temperature_max&hourly=apparent_temperature&timezone=auto&forecast_days=1';
  const res = await fetch(url);
  if (!res.ok) throw new Error('weather ' + res.status);
  const data = await res.json();
  try { localStorage.setItem('adam-heat-wx', JSON.stringify({ date: today, lat: prefs.lat, lon: prefs.lon, data: data })); } catch (e) { /* مش مهم */ }
  return data;
}

/* أحسن وقت: آخر ساعة الصبح والجو لسه لطيف، وأول ساعة بالليل الجو بيلطف فيها */
function heatTimes(data) {
  const times = (data.hourly && data.hourly.time) || [];
  const feels = (data.hourly && data.hourly.apparent_temperature) || [];
  let morning = null, evening = null;
  times.forEach(function (tm, i) {
    const hour = Number(String(tm).slice(11, 13));
    if (feels[i] == null) return;
    if (hour >= 5 && hour <= 11 && feels[i] < HEAT_COOL) morning = hour + 1;
    if (hour >= 16 && hour <= 22 && feels[i] < HEAT_COOL && evening === null) evening = hour;
  });
  return { morning: morning, evening: evening };
}

function heatTodaySport() {
  const data = getClientRecord() || {};
  const rows = Array.isArray(data.sportSchedule) ? data.sportSchedule.filter(function (r) { return Number(r.day) === todayIndex; }) : [];
  const outdoor = rows.map(function (r) { return r.sport; }).filter(function (sp) { return sp && HEAT_INDOOR.indexOf(sp) === -1; });
  return outdoor[0] || '';
}

export async function heatCheck() {
  const boxes = heatBoxes();
  if (!boxes.length || !readClientEmail()) return;
  const prefs = heatPrefs();
  if (prefs.on === false) { heatHide(); return; }
  if (prefs.on !== true) { heatOptIn(); return; }
  let data;
  try { data = await heatWeather(prefs); } catch (e) { heatHide(); return; }
  const feels = Math.round(((data.daily && data.daily.apparent_temperature_max) || [])[0]);
  if (!(feels >= HEAT_HOT)) { heatHide(); return; }
  const extreme = feels >= HEAT_EXTREME;
  const when = heatTimes(data);
  const tips = [t('heat_tip_easy'), t('heat_tip_water')];
  const slots = [];
  if (when.morning) slots.push(fill('heat_tip_morning', { h: when.morning }));
  if (when.evening) slots.push(fill('heat_tip_evening', { h: when.evening > 12 ? when.evening - 12 : when.evening }));
  if (slots.length) tips.push(fill('heat_tip_time', { times: slots.join(readLang() === 'ar' ? ' أو ' : ' or ') }));
  const sport = heatTodaySport();
  if (sport) tips.push(fill('heat_tip_outdoor', { sport: sportName(sport) }));
  if (extreme) tips.push(t('heat_tip_extreme'));
  tips.push(t('heat_tip_stop'));
  boxes.forEach(function (box) {
    box.className = 'heat-banner ' + (extreme ? 'extreme' : 'hot');
    box.innerHTML = '';
    const h = document.createElement('strong');
    h.textContent = fill(extreme ? 'heat_extreme_title' : 'heat_hot_title', { t: feels });
    const ul = document.createElement('ul');
    tips.forEach(function (tip) { const li = document.createElement('li'); li.textContent = tip; ul.appendChild(li); });
    box.append(h, ul);
    if (prefs.fallback) {
      const f = document.createElement('p');
      f.className = 'heat-note';
      f.textContent = t('heat_where_fallback');
      box.appendChild(f);
    }
    const off = document.createElement('button');
    off.type = 'button';
    off.className = 'link heat-off';
    off.textContent = t('heat_off');
    off.addEventListener('click', function () { heatSavePrefs({ on: false }); heatHide(); });
    box.appendChild(off);
  });
}

/* ============================================================
   مكان شغل المتخصص ومواعيده — اختياري، وبيبان للعملاء
   ============================================================ */

const EG_GOVS = [
  ['cairo', 'القاهرة', 'Cairo'], ['giza', 'الجيزة', 'Giza'], ['alex', 'الإسكندرية', 'Alexandria'], ['qalyubia', 'القليوبية', 'Qalyubia'],
  ['sharqia', 'الشرقية', 'Sharqia'], ['dakahlia', 'الدقهلية', 'Dakahlia'], ['gharbia', 'الغربية', 'Gharbia'], ['monufia', 'المنوفية', 'Monufia'],
  ['beheira', 'البحيرة', 'Beheira'], ['kafr', 'كفر الشيخ', 'Kafr El Sheikh'], ['damietta', 'دمياط', 'Damietta'], ['portsaid', 'بورسعيد', 'Port Said'],
  ['ismailia', 'الإسماعيلية', 'Ismailia'], ['suez', 'السويس', 'Suez'], ['fayoum', 'الفيوم', 'Fayoum'], ['benisuef', 'بني سويف', 'Beni Suef'],
  ['minya', 'المنيا', 'Minya'], ['assiut', 'أسيوط', 'Assiut'], ['sohag', 'سوهاج', 'Sohag'], ['qena', 'قنا', 'Qena'], ['luxor', 'الأقصر', 'Luxor'],
  ['aswan', 'أسوان', 'Aswan'], ['redsea', 'البحر الأحمر', 'Red Sea'], ['newvalley', 'الوادي الجديد', 'New Valley'], ['matrouh', 'مطروح', 'Matrouh'],
  ['northsinai', 'شمال سيناء', 'North Sinai'], ['southsinai', 'جنوب سيناء', 'South Sinai'], ['abroad', 'برّه مصر', 'Outside Egypt']
];

const PW_TYPES = ['gym', 'center', 'club', 'clinic', 'hospital', 'online', 'other'];

function govName(key) {
  const g = EG_GOVS.filter(function (x) { return x[0] === key; })[0];
  return g ? (readLang() === 'ar' ? g[1] : g[2]) : '';
}

export function pwFill(data) {
  const gov = document.getElementById('pw-gov');
  if (!gov) return;
  gov.innerHTML = '<option value="">' + t('pw_gov_none') + '</option>' + EG_GOVS.map(function (g) {
    return '<option value="' + g[0] + '">' + (readLang() === 'ar' ? g[1] : g[2]) + '</option>';
  }).join('');
  gov.value = data.governorate || '';
  const type = document.getElementById('pw-type');
  type.innerHTML = '<option value="">' + t('pw_type_none') + '</option>' + PW_TYPES.map(function (k) {
    return '<option value="' + k + '">' + t('pw_type_' + k) + '</option>';
  }).join('');
  type.value = data.workType || '';
  document.getElementById('pw-place').value = data.workPlace || '';
  const daysBox = document.getElementById('pw-days');
  daysBox.innerHTML = '';
  const picked = Array.isArray(data.availDays) ? data.availDays : [];
  days().forEach(function (name, i) {
    const label = document.createElement('label');
    label.className = 'pw-day';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.value = String(i);
    cb.checked = picked.indexOf(i) !== -1;
    label.append(cb, document.createTextNode(' ' + name));
    daysBox.appendChild(label);
  });
  document.getElementById('pw-from').value = data.availFrom || '';
  document.getElementById('pw-to').value = data.availTo || '';
  pwMapFill(data);
}

export function pwRead() {
  if (!document.getElementById('pw-gov')) return {};
  const clip = function (v, n) { return String(v || '').trim().slice(0, n); };
  return {
    governorate: document.getElementById('pw-gov').value,
    workType: document.getElementById('pw-type').value,
    workPlace: clip(document.getElementById('pw-place').value, 80),
    availDays: Array.prototype.slice.call(document.querySelectorAll('#pw-days input:checked')).map(function (cb) { return Number(cb.value); }),
    availFrom: clip(document.getElementById('pw-from').value, 5),
    availTo: clip(document.getElementById('pw-to').value, 5),
    workMapUrl: getPwMapState().url,
    workLat: getPwMapState().lat,
    workLng: getPwMapState().lng
  };
}

/* سطرين: فين بيشتغل، وإمتى موجود — أو null لو مش كاتب حاجة */
export function providerWorkEl(provider) {
  if (!provider) return null;
  const lines = [];
  const place = String(provider.workPlace || '').trim();
  let typeName = provider.workType && PW_TYPES.indexOf(provider.workType) !== -1 ? t('pw_type_' + provider.workType) : '';
  /* «مستشفى مستشفى السلام» — لو الاسم فيه النوع أصلًا مانكررهوش */
  if (typeName && place && place.indexOf(typeName) !== -1) typeName = '';
  const gov = govName(provider.governorate);
  if (typeName || place || gov) {
    lines.push({ icon: 'M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z', text: [typeName + (place ? (typeName ? ' ' : '') + place : ''), gov].filter(Boolean).join(' — ') });
  }
  const dayList = Array.isArray(provider.availDays) ? provider.availDays.filter(function (d) { return d >= 0 && d <= 6; }).sort() : [];
  const hours = provider.availFrom && provider.availTo ? ' · ' + prettyTime(provider.availFrom) + ' – ' + prettyTime(provider.availTo) : '';
  if (dayList.length || hours) {
    lines.push({ icon: 'M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', text: fill('pw_line_when', { days: dayList.length === 7 ? (readLang() === 'ar' ? 'كل يوم' : 'every day') : dayList.map(function (d) { return days()[d]; }).join(readLang() === 'ar' ? '، ' : ', '), hours: hours }) });
  }
  const mapHref = providerMapHref(provider);
  if (!lines.length && !mapHref) return null;
  const box = document.createElement('div');
  box.className = 'pw-info';
  lines.forEach(function (l) {
    const row = document.createElement('div');
    row.className = 'pw-line';
    row.innerHTML = '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + l.icon + '"></path></svg>';
    const span = document.createElement('span');
    span.textContent = l.text;
    row.appendChild(span);
    box.appendChild(row);
  });
  if (mapHref) box.appendChild(providerMapRow(provider, mapHref));
  return box;
}

export const WEAR_KEEP = 60;

function wearSportKey(raw) {
  const s = String(raw || '').toLowerCase();
  if (/run|jog|جري/.test(s)) return 'run';
  if (/cycl|bik|ride/.test(s)) return 'ride';
  if (/swim/.test(s)) return 'swim';
  if (/hik/.test(s)) return 'hike';
  if (/walk/.test(s)) return 'walk';
  if (/strength|weight|training/.test(s)) return 'strength';
  return 'other';
}

function wearHaversine(a, b) {
  const R = 6371000, toR = Math.PI / 180;
  const dLat = (b.lat - a.lat) * toR, dLon = (b.lon - a.lon) * toR;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * toR) * Math.cos(b.lat * toR) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function wearMaxHr() {
  const age = Number((getClientRecord() && getClientRecord().age) || (getCoachBasicsData() && getCoachBasicsData().age)) || 30;
  return 220 - age;
}

/* ملخص موحّد من نقط { t (ms), hr, lat, lon, ele } + أرقام جاهزة لو الملف فيه */
function wearSummarize(points, extra) {
  extra = extra || {};
  points = points.filter(function (p) { return p && isFinite(p.t); }).sort(function (a, b) { return a.t - b.t; });
  if (!points.length && !extra.durationSec) return null;
  const start = extra.start || (points.length ? points[0].t : Date.now());
  const duration = extra.durationSec || (points.length > 1 ? (points[points.length - 1].t - points[0].t) / 1000 : 0);
  let distance = extra.distanceM;
  let ascent = 0;
  if (distance == null) {
    distance = 0;
    for (let i = 1; i < points.length; i++) {
      if (points[i].lat != null && points[i - 1].lat != null) distance += wearHaversine(points[i - 1], points[i]);
    }
  }
  for (let i = 1; i < points.length; i++) {
    if (points[i].ele != null && points[i - 1].ele != null && points[i].ele > points[i - 1].ele) ascent += points[i].ele - points[i - 1].ele;
  }
  const hrPts = points.filter(function (p) { return p.hr > 30 && p.hr < 240; });
  const hrs = hrPts.map(function (p) { return p.hr; });
  const avgHr = extra.avgHr || (hrs.length ? Math.round(hrs.reduce(function (a, b) { return a + b; }, 0) / hrs.length) : 0);
  const maxHr = extra.maxHr || (hrs.length ? Math.max.apply(null, hrs) : 0);
  /* الوقت في كل منطقة (٪ من أقصى نبض متوقع) */
  const zones = [0, 0, 0, 0, 0];
  const hrMax = Math.max(wearMaxHr(), maxHr || 0);
  for (let i = 1; i < hrPts.length; i++) {
    const dt = Math.min(30, (hrPts[i].t - hrPts[i - 1].t) / 1000);
    const pct = hrPts[i].hr / hrMax;
    const z = pct < 0.6 ? 0 : pct < 0.7 ? 1 : pct < 0.8 ? 2 : pct < 0.9 ? 3 : 4;
    zones[z] += dt;
  }
  const sample = [];
  const step = Math.max(1, Math.ceil(hrs.length / 60));   /* ceil عشان آخر التمرين مايتقصّش */
  for (let i = 0; i < hrs.length; i += step) sample.push(hrs[i]);
  return {
    id: 'w' + Math.round(start / 1000),
    start: new Date(start).toISOString(),
    sport: wearSportKey(extra.sport),
    durationSec: Math.round(duration),
    distanceM: Math.round(distance || 0),
    ascentM: Math.round(extra.ascentM != null ? extra.ascentM : ascent),
    avgHr: avgHr || 0,
    maxHr: maxHr || 0,
    calories: Math.round(extra.calories || 0),
    zones: zones.map(Math.round),
    hr: sample.slice(0, 60),
    source: extra.source || 'file'
  };
}

function wearXmlNum(el) { return el ? Number(el.textContent) : NaN; }

function wearParseGpx(text) {
  const xml = new DOMParser().parseFromString(text, 'application/xml');
  if (xml.getElementsByTagName('parsererror').length) return null;
  const pts = Array.prototype.slice.call(xml.getElementsByTagName('trkpt')).map(function (pt) {
    const time = pt.getElementsByTagName('time')[0];
    const hrEl = Array.prototype.slice.call(pt.getElementsByTagName('*')).filter(function (e) { return e.localName === 'hr'; })[0];
    return { t: time ? Date.parse(time.textContent) : NaN, lat: Number(pt.getAttribute('lat')), lon: Number(pt.getAttribute('lon')),
      ele: wearXmlNum(pt.getElementsByTagName('ele')[0]), hr: hrEl ? Number(hrEl.textContent) : NaN };
  });
  if (!pts.length) return null;
  const type = xml.getElementsByTagName('type')[0];
  pts.forEach(function (p) { if (!isFinite(p.ele)) p.ele = null; });
  return wearSummarize(pts, { sport: type ? type.textContent : 'run' });
}

function wearParseTcx(text) {
  const xml = new DOMParser().parseFromString(text, 'application/xml');
  if (xml.getElementsByTagName('parsererror').length) return null;
  const act = xml.getElementsByTagName('Activity')[0];
  if (!act) return null;
  const laps = Array.prototype.slice.call(xml.getElementsByTagName('Lap'));
  let dur = 0, dist = 0, kcal = 0, maxHr = 0;
  laps.forEach(function (lap) {
    const kid = function (name) { return Array.prototype.slice.call(lap.children).filter(function (c) { return c.localName === name; })[0]; };
    dur += Number((kid('TotalTimeSeconds') || {}).textContent) || 0;
    dist += Number((kid('DistanceMeters') || {}).textContent) || 0;
    kcal += Number((kid('Calories') || {}).textContent) || 0;
    const mx = kid('MaximumHeartRateBpm');
    if (mx) maxHr = Math.max(maxHr, Number(mx.textContent.trim()) || 0);
  });
  const pts = Array.prototype.slice.call(xml.getElementsByTagName('Trackpoint')).map(function (tp) {
    const get = function (name) { return Array.prototype.slice.call(tp.getElementsByTagName('*')).filter(function (e) { return e.localName === name; })[0]; };
    const hr = get('HeartRateBpm');
    const pos = get('Position');
    return { t: Date.parse((get('Time') || {}).textContent), hr: hr ? Number(hr.textContent.trim()) : NaN,
      ele: get('AltitudeMeters') ? Number(get('AltitudeMeters').textContent) : null,
      lat: pos ? Number(pos.getElementsByTagName('*')[0].textContent) : null, lon: pos ? Number(pos.getElementsByTagName('*')[1].textContent) : null };
  });
  const startEl = laps[0] && laps[0].getAttribute('StartTime');
  return wearSummarize(pts, { sport: act.getAttribute('Sport'), durationSec: dur || null, distanceM: laps.length ? dist : null, calories: kcal, maxHr: maxHr || null,
    start: startEl ? Date.parse(startEl) : null });
}

/*
 * FIT: ملف Garmin الثنائي. بنقرا الرسايل اللي محتاجينها بس:
 * session (18) = الملخص، record (20) = النبض والوقت كل ثانية.
 * التوقيت في FIT بيبدأ من ١ يناير ١٩٩٠.
 */
function wearParseFit(buf) {
  const dv = new DataView(buf);
  if (buf.byteLength < 14) return null;
  const hdr = dv.getUint8(0);
  if (String.fromCharCode(dv.getUint8(8), dv.getUint8(9), dv.getUint8(10), dv.getUint8(11)) !== '.FIT') return null;
  const dataSize = dv.getUint32(4, true);
  let pos = hdr;
  const end = Math.min(buf.byteLength, hdr + dataSize);
  const defs = {};
  const FIT_EPOCH = 631065600000;
  const sizes = { 0: 1, 1: 1, 2: 1, 3: 2, 4: 2, 5: 4, 6: 4, 7: 1, 8: 4, 9: 8, 10: 1, 11: 2, 12: 4, 13: 1, 14: 8, 15: 8, 16: 8 };
  const read = function (at, base, size, little) {
    const t = base & 0x1f;
    if (t === 0 || t === 2 || t === 10 || t === 13) return size === 1 ? dv.getUint8(at) : null;
    if (t === 1) return dv.getInt8(at);
    if (t === 3) return dv.getInt16(at, little);
    if (t === 4 || t === 11) return dv.getUint16(at, little);
    if (t === 5) return dv.getInt32(at, little);
    if (t === 6 || t === 12) return dv.getUint32(at, little);
    if (t === 8) return dv.getFloat32(at, little);
    return null;
  };
  const invalid = { 0: 0xff, 2: 0xff, 1: 0x7f, 3: 0x7fff, 4: 0xffff, 5: 0x7fffffff, 6: 0xffffffff, 10: 0, 11: 0, 12: 0 };
  let lastTs = 0;
  const pts = [];
  let session = null;
  while (pos < end) {
    const h = dv.getUint8(pos); pos++;
    if (h & 0x80) {
      /* compressed timestamp header — رسالة بيانات بتوقيت مختصر */
      const local = (h >> 5) & 0x3;
      const offset = h & 0x1f;
      let ts = (lastTs & ~0x1f) + offset;
      if (offset < (lastTs & 0x1f)) ts += 0x20;
      lastTs = ts;
      const def = defs[local];
      if (!def) return null;
      const vals = { 253: ts };
      def.fields.forEach(function (f) { vals[f.num] = read(pos, f.base, f.size, def.little); pos += f.size; });
      pos += def.devSize;
      if (def.global === 20) pts.push({ t: FIT_EPOCH + ts * 1000, hr: vals[3], lat: null, lon: null, ele: null });
      continue;
    }
    const local = h & 0x0f;
    if (h & 0x40) {
      const little = dv.getUint8(pos + 1) === 0;
      const global = little ? dv.getUint16(pos + 2, true) : dv.getUint16(pos + 2, false);
      const n = dv.getUint8(pos + 4);
      pos += 5;
      const fields = [];
      for (let i = 0; i < n; i++) { fields.push({ num: dv.getUint8(pos), size: dv.getUint8(pos + 1), base: dv.getUint8(pos + 2) }); pos += 3; }
      let devSize = 0;
      if (h & 0x20) {
        const dn = dv.getUint8(pos); pos++;
        for (let i = 0; i < dn; i++) { devSize += dv.getUint8(pos + 1); pos += 3; }
      }
      defs[local] = { global: global, little: little, fields: fields, devSize: devSize };
    } else {
      const def = defs[local];
      if (!def) return null;
      const vals = {};
      def.fields.forEach(function (f) {
        const t = f.base & 0x1f;
        const v = (sizes[t] === f.size) ? read(pos, f.base, f.size, def.little) : null;
        vals[f.num] = (v === invalid[t]) ? null : v;
        pos += f.size;
      });
      pos += def.devSize;
      if (vals[253] != null) lastTs = vals[253];
      if (def.global === 20) {
        const semi = 180 / 2147483648;
        pts.push({ t: FIT_EPOCH + (vals[253] || lastTs) * 1000, hr: vals[3], lat: vals[0] != null ? vals[0] * semi : null, lon: vals[1] != null ? vals[1] * semi : null,
          ele: vals[2] != null ? vals[2] / 5 - 500 : null });
      } else if (def.global === 18) {
        session = vals;
      }
    }
  }
  const sports = { 1: 'run', 2: 'ride', 5: 'swim', 11: 'walk', 17: 'hike', 10: 'strength' };
  const extra = { source: 'file' };
  if (session) {
    extra.sport = sports[session[5]] || 'other';
    if (session[2] != null) extra.start = FIT_EPOCH + session[2] * 1000;
    if (session[7] != null) extra.durationSec = session[7] / 1000;
    if (session[9] != null) extra.distanceM = session[9] / 100;
    if (session[11] != null) extra.calories = session[11];
    if (session[16] != null) extra.avgHr = session[16];
    if (session[17] != null) extra.maxHr = session[17];
    if (session[22] != null) extra.ascentM = session[22];
  }
  return wearSummarize(pts, extra);
}

async function wearParseFile(file) {
  const name = String(file.name || '').toLowerCase();
  if (/\.fit$/.test(name)) return wearParseFit(await file.arrayBuffer());
  const text = await file.text();
  if (/\.tcx$/.test(name) || /<TrainingCenterDatabase/.test(text)) return wearParseTcx(text);
  if (/\.gpx$/.test(name) || /<gpx/.test(text)) return wearParseGpx(text);
  return null;
}

function wearDurText(sec) { return fill('wr_dur', { m: Math.max(1, Math.round((Number(sec) || 0) / 60)) }); }

function wearSpark(values) {
  if (!values || values.length < 2) return null;
  const w = 160, h = 34, min = Math.min.apply(null, values), max = Math.max.apply(null, values);
  const pts = values.map(function (v, i) { return (i / (values.length - 1) * w).toFixed(1) + ',' + (h - 3 - (max === min ? 0.5 : (v - min) / (max - min)) * (h - 6)).toFixed(1); }).join(' ');
  const wrap = document.createElement('div');
  wrap.className = 'wr-spark';
  wrap.innerHTML = '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" aria-hidden="true"><polyline points="' + pts + '" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  return wrap;
}

export function renderWearables() {
  const list = document.getElementById('wr-list');
  if (!list) return;
  list.innerHTML = '';
  document.getElementById('wr-empty').classList.toggle('hidden', getWearSessions().length > 0);
  getWearSessions().forEach(function (w) {
    const card = document.createElement('div');
    card.className = 'wr-card';
    const head = document.createElement('div');
    head.className = 'wr-head';
    const title = document.createElement('strong');
    title.textContent = w.source === 'ble' ? t('wr_ble_session') : (w.name || t('wr_sport_' + wearSportKey(w.sport)));
    const when = document.createElement('span');
    when.className = 'ex-meta';
    try { when.textContent = new Date(w.start).toLocaleString(readLang() === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }); } catch (e) { when.textContent = w.start; }
    head.append(title, when);
    card.appendChild(head);
    if (w.source === 'strava') {
      const pw = document.createElement('div');
      pw.className = 'wr-powered';
      pw.textContent = t('wr_powered');
      card.appendChild(pw);
    }
    const nums = [wearDurText(w.durationSec)];
    if (w.distanceM > 50) nums.push(fill('wr_km', { km: (w.distanceM / 1000).toFixed(2) }));
    if (w.avgHr) nums.push(fill('wr_avg_hr', { v: w.avgHr }));
    if (w.maxHr) nums.push(fill('wr_max_hr', { v: w.maxHr }));
    if (w.calories) nums.push(fill('wr_kcal', { v: w.calories }));
    const line = document.createElement('div');
    line.className = 'wr-nums';
    line.textContent = nums.join(' · ');
    card.appendChild(line);
    const spark = wearSpark(w.hr);
    if (spark) card.appendChild(spark);
    const total = (w.zones || []).reduce(function (a, b) { return a + b; }, 0);
    if (total > 0) {
      const bar = document.createElement('div');
      bar.className = 'wr-zones';
      bar.title = t('wr_zones');
      w.zones.forEach(function (sec, i) {
        if (!sec) return;
        const seg = document.createElement('span');
        seg.className = 'z' + (i + 1);
        seg.style.width = (sec / total * 100).toFixed(1) + '%';
        seg.title = fill('wr_zone', { n: i + 1 }) + ': ' + wearDurText(sec);
        bar.appendChild(seg);
      });
      card.appendChild(bar);
    }
    list.appendChild(card);
  });
}

export function runHealthConnect2() {
(function () {
  const input = document.getElementById('wr-file');
  if (!input) return;
  const msg = document.getElementById('wr-message');
  input.addEventListener('change', async function () {
    const files = Array.prototype.slice.call(input.files || []);
    input.value = '';
    for (let i = 0; i < files.length; i++) {
      try {
        const s = await wearParseFile(files[i]);
        if (!s || !s.durationSec) throw new Error(t('wr_bad'));
        const res = await wearSave(s);
        if (res === 'dup') { msg.className = 'message'; msg.textContent = t('wr_dup'); continue; }
        setStatusMessage(msg, fill('wr_saved', { sport: t('wr_sport_' + s.sport), dur: wearDurText(s.durationSec) }) + (res === 'counted' ? ' — ' + t('wr_counted') : ''), 'success');
      } catch (error) {
        msg.className = 'message error';
        msg.textContent = error.message === t('wr_bad') ? error.message : t('wr_bad');
      }
    }
  });
})();
(function () {
  const btn = document.getElementById('wr-ble-btn');
  if (!btn) return;
  btn.addEventListener('click', function () { if (wearBle) wearBleStop(); else wearBleStart(); });
})();
(function () {
  const connect = document.getElementById('wr-strava-connect');
  if (!connect) return;
  connect.addEventListener('click', async function () {
    try {
      const res = await scriptCall('strava_start');
      if (!res || !res.ok || !res.url) throw new Error((res && res.error) || '—');
      window.location.href = res.url;
    } catch (error) {
      const msg = document.getElementById('wr-message');
      msg.className = 'message error';
      msg.textContent = t('wr_strava_failed') + error.message;
    }
  });
  document.getElementById('wr-strava-sync').addEventListener('click', function () { stravaSync(true); });
  document.getElementById('wr-strava-off').addEventListener('click', async function () {
    try { await scriptCall('strava_disconnect'); } catch (error) { /* عندنا اتمسح */ }
    stravaRefresh(false);
  });
})();
}

/* ---------- نبض مباشر بالبلوتوث ---------- */

let wearBle = null;   /* { device, char, samples: [{t,hr}], started, timer } */

function wearZoneOf(hr) {
  const pct = hr / wearMaxHr();
  return pct < 0.6 ? 1 : pct < 0.7 ? 2 : pct < 0.8 ? 3 : pct < 0.9 ? 4 : 5;
}

function wearBleUi() {
  const live = document.getElementById('wr-ble-live');
  const btn = document.getElementById('wr-ble-btn');
  btn.textContent = t(wearBle ? 'wr_ble_stop' : 'wr_ble_connect');
  btn.classList.toggle('recording', !!wearBle);
  live.classList.toggle('hidden', !wearBle);
  if (!wearBle) return;
  const last = wearBle.samples[wearBle.samples.length - 1];
  const sec = Math.floor((Date.now() - wearBle.started) / 1000);
  live.innerHTML = '';
  const big = document.createElement('b');
  big.textContent = last ? last.hr : '…';
  const small = document.createElement('span');
  /* الرقم لوحده والباقي تحته — عشان العربي والأرقام مايتلخبطوش */
  small.textContent = last ? fill('wr_ble_live', { bpm: last.hr, zone: fill('wr_zone', { n: wearZoneOf(last.hr) }), time: Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0') }) : '';
  live.append(big, small);
  live.className = 'wr-live z' + (last ? wearZoneOf(last.hr) : 1);
}

function wearOnHr(event) {
  const v = event.target.value;
  const flags = v.getUint8(0);
  const hr = (flags & 1) ? v.getUint16(1, true) : v.getUint8(1);
  if (!wearBle || !(hr > 30 && hr < 240)) return;
  wearBle.samples.push({ t: Date.now(), hr: hr });
  wearBleUi();
}

async function wearBleStart() {
  const msg = document.getElementById('wr-message');
  if (!navigator.bluetooth) { msg.className = 'message error'; msg.textContent = t('wr_ble_unsupported'); return; }
  try {
    const device = await navigator.bluetooth.requestDevice({ filters: [{ services: ['heart_rate'] }] });
    const server = await device.gatt.connect();
    const service = await server.getPrimaryService('heart_rate');
    const char = await service.getCharacteristic('heart_rate_measurement');
    wearBle = { device: device, char: char, samples: [], started: Date.now() };
    char.addEventListener('characteristicvaluechanged', wearOnHr);
    await char.startNotifications();
    wearBle.timer = setInterval(wearBleUi, 1000);
    msg.textContent = '';
    wearBleUi();
  } catch (error) {
    wearBle = null;
    if (error && error.name === 'NotFoundError') return;   /* قفل نافذة الاختيار */
    msg.className = 'message error';
    msg.textContent = t('wr_ble_failed') + (error && error.message ? error.message : '');
    wearBleUi();
  }
}

async function wearBleStop() {
  const rec = wearBle;
  wearBle = null;
  if (!rec) return;
  clearInterval(rec.timer);
  try { await rec.char.stopNotifications(); } catch (e) { /* خلاص */ }
  try { if (rec.device.gatt.connected) rec.device.gatt.disconnect(); } catch (e) { /* خلاص */ }
  wearBleUi();
  if (rec.samples.length < 10) return;   /* أقل من ١٠ ثواني نبض — مالوش لازمة */
  const s = wearSummarize(rec.samples.map(function (x) { return { t: x.t, hr: x.hr }; }), { sport: 'strength', source: 'ble', distanceM: 0, start: rec.started, durationSec: (Date.now() - rec.started) / 1000 });
  const res = await wearSave(s);
  setStatusMessage(document.getElementById('wr-message'), fill('wr_saved', { sport: t('wr_ble_session'), dur: wearDurText(s.durationSec) }) + (res === 'counted' ? ' — ' + t('wr_counted') : ''), 'success');
}

/* ---------- Strava ---------- */

let stravaState = null;   /* { ready, connected } */

export async function stravaRefresh(autoSync) {
  const box = document.getElementById('wr-strava-box');
  if (!box) return;
  box.classList.add('hidden');
  if (readProgressTargetEmail() !== readClientEmail()) return;   /* الربط للعميل نفسه بس */
  try {
    const res = await scriptCall('strava_status');
    stravaState = res && res.stravaApi ? res : null;
  } catch (error) { stravaState = null; }
  if (!stravaState || !stravaState.ready) return;
  box.classList.remove('hidden');
  document.getElementById('wr-strava-connect').classList.toggle('hidden', stravaState.connected);
  document.getElementById('wr-strava-on').classList.toggle('hidden', !stravaState.connected);
  if (stravaState.connected && autoSync) stravaSync(false);
}

export function runHealthConnect3() {
/* الرئيسية الجديدة بتقرا نسب النهاردة من هنا (تمرين / أكل / مياه) */
/* عدد كوبايات المية النهاردة والهدف، لحلقة المية في الرئيسية */
window.__adamWater = function () { try { const g = waterGoal(); const d = Math.max(0, Math.min(g, Number(logDay().water) || 0)); return { done: d, goal: g }; } catch (e) { return null; } };
window.__adamEng = function () { try { return (readEngStats() && readEngStats().today && readEngStats().today.frac) ? { train: readEngStats().today.frac[1] || 0, food: readEngStats().today.frac[2] || 0, water: readEngStats().today.frac[4] || 0, a: readEngStats().today.a || 0 } : null; } catch (e) { return null; } };
}

export function engIsSelf() {
  const user = auth.currentUser;
  return !!(user && readClientEmail() && String(user.email || '').toLowerCase() === String(readClientEmail()).toLowerCase());
}

export function engDate(stamp) { return new Date(stamp + 'T12:00:00'); }

export function engShift(stamp, n) { const d = engDate(stamp); d.setDate(d.getDate() + n); return dateStamp(d); }

export function engWeekIdx(stamp) { return (engDate(stamp).getDay() + 1) % 7; }

export function engBits(m) { return (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1); }

export function engHash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/* ٣–١٠ أيام، غير كده يوم */
export function engDaysWord(n) {
  if (readLang() !== 'ar') return n === 1 ? 'day' : t('eng_days_unit');
  return (n >= 3 && n <= 10) ? (readLang() === 'en' ? 'days' : 'أيام') : (readLang() === 'en' ? 'day' : 'يوم');
}

export function engDaysBetween(a, b) { return Math.round((engDate(b) - engDate(a)) / 86400000); }

/* ---------- الحلقات المتاحة للعميل ده ---------- */

function engHasTraining() {
  return getClientWeek().some(function (day) { return day && dayCount(day) > 0; }) || rehabHasContent(getClientRehab());
}

function engHasFood() {
  if (!nutritionHasContent(getClientNutrition())) return false;
  const tg = getClientNutrition().targets || {};
  return !!(tg.kcal || tg.protein) || getClientNutrition().week.some(function (day) { return nutritionDayCount(day) > 0; });
}

/* اليوم ده فيه تمرين في البرنامج؟ التأهيل بيتعمل كل يوم إلا لو اليوم راحة */
function engPlanned(idx) {
  const day = getClientWeek()[idx];
  if (day && day.rest) return false;
  if (day && dayCount(day) > 0) return true;
  return rehabHasContent(getClientRehab());
}

function engFoodTarget(idx) {
  const plan = getClientNutrition() && getClientNutrition().week && getClientNutrition().week[idx];
  const items = plan ? nutritionDayCount(plan) : 0;
  return items ? Math.max(1, Math.ceil(items * 0.6)) : 2;
}

function engKmOn(stamp) {
  let km = getEngWearDays()[stamp] || 0;
  getClientActivity().forEach(function (entry) {
    if (!entry || entry.date !== stamp || !entry.values) return;
    const meters = parseFloat(entry.values.distance);
    if (meters > 0) km += meters / 1000;
  });
  return Math.round(km * 10) / 10;
}

/* يوم واحد من البيانات الأصلية */
export function engDayFromSource(stamp) {
  const isToday = stamp === todayStamp;
  const idx = engWeekIdx(stamp);
  const out = { m: 0, a: 0, k: engKmOn(stamp), frac: { 1: 0, 2: 0, 4: 0 }, food: [0, 0], water: [0, 0] };
  const sport = getClientActivity().some(function (e) { return e && e.date === stamp; }) || (getEngWearDays()[stamp] || 0) > 0 || getEngWearDays()['@' + stamp];

  if (engHasTraining()) {
    out.a |= 1;
    let trained;
    if (isToday) {
      const day = getClientWeek()[getSessionDay()] || getClientWeek()[todayIndex];
      const total = day ? dayCount(day) : 0;
      const frac = total ? Math.min(1, getDoneToday().length / total) : 0;
      out.frac[1] = frac;
      trained = (total > 0 && (frac >= 0.5 || wholeDayDone(day))) || getRehabDoneToday().length > 0 || !!sport;
    } else {
      trained = getProgressHistory().indexOf(stamp) !== -1 || getEngRehabHistory().indexOf(stamp) !== -1 || !!sport;
    }
    const planned = engPlanned(idx) || (isToday && getSessionDay() !== todayIndex);
    if (trained) { out.m |= 1; out.frac[1] = 1; }
    else if (!planned) { out.m |= 1 | getENG_REST(); out.frac[1] = 1; }
  }

  if (engHasFood()) {
    out.a |= 2 | 4;
    const log = getClientFoodLog()[stamp] || {};
    const count = (Array.isArray(log.eaten) ? log.eaten.length : 0) + (Array.isArray(log.extra) ? log.extra.length : 0);
    const target = engFoodTarget(idx);
    out.food = [count, target];
    out.frac[2] = Math.min(1, count / target);
    if (count >= target) out.m |= 2;
    const goal = waterGoal();
    const water = Number(log.water) || 0;
    out.water = [water, goal];
    out.frac[4] = goal ? Math.min(1, water / goal) : 0;
    if (goal && water >= goal) out.m |= 4;
  }
  return out;
}
