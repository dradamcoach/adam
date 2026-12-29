import { renderLoops } from './workout-music.js?v=1';
import { mountMiniCircle } from './mini-circle.js?v=1';
/*
 * أدوات وضع التمرين والملخص اليومي واقتراح الأكل.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من bindWorkoutTools() (الدوال get*() بترجّع القيمة الحالية من app.js).
 */
import { openZones, openMap, installWatch } from './watch-screens.js?v=44';
import { doc, getDocFromServer } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getDoc } from './db-read.js?v=1';
import { todayStamp, SECTION_KEYS, MEAL_KEYS, normaliseName, normalizeNutrition, itemMacros, mealTotals } from './shapes.js?v=2';
import { newStats, addBeat, summarise, mergeSummary, zoneOf } from './live-stats.js?v=2';

let EXERCISE_LIBRARY, auth, db, t, fill, exerciseLibName, today, todayIndex, ctabNutrition, daySessions, sessionKeyPrefix, libraryEntryById, exerciseDisplayName, goClientMode, playlistClean, clientView, clientPrefix, countDone, totalToday, updateProgress, saveProgress, exerciseSetCount, setsDoneFor, syncCardCheck, buildFocusList, focusEntry, renderFocus, openFocus, closeFocus, fxWatchFinish, showClientDay, mealName, foodDisplayName, logDay, eatenTotals, waterGoal, libMediaUrl, readLang, readCurrentProviderEmail, getClientNutrition, getAccountPauseEmail, readCoachWeek, readCurrentClient, readCurrentClientName, getLibraryData, getClientWeek, getClientDay, getSessionDay, getClientSession, readClientEmail, getClientRecord, getSetsDoneToday, getClientTraining, getClientSections, getFinishButton, getResetButton, getFocusMode, getClientWatchToday, getWATER_GOAL_DEFAULT;

export function bindWorkoutTools(deps) {
  ({ EXERCISE_LIBRARY, auth, db, t, fill, exerciseLibName, today, todayIndex, ctabNutrition, daySessions, sessionKeyPrefix, libraryEntryById, exerciseDisplayName, goClientMode, playlistClean, clientView, clientPrefix, countDone, totalToday, updateProgress, saveProgress, exerciseSetCount, setsDoneFor, syncCardCheck, buildFocusList, focusEntry, renderFocus, openFocus, closeFocus, fxWatchFinish, showClientDay, mealName, foodDisplayName, logDay, eatenTotals, waterGoal, libMediaUrl, readLang, readCurrentProviderEmail, getClientNutrition, getAccountPauseEmail, readCoachWeek, readCurrentClient, readCurrentClientName, getLibraryData, getClientWeek, getClientDay, getSessionDay, getClientSession, readClientEmail, getClientRecord, getSetsDoneToday, getClientTraining, getClientSections, getFinishButton, getResetButton, getFocusMode, getClientWatchToday, getWATER_GOAL_DEFAULT } = deps);
}

/* ============================================================
   أدوات وضع التمرين: تصغير، مؤقت راحة، تذكير بالتسجيل، أغاني
   كلها اختيارية ومابتغيّرش بيانات البرنامج
   ============================================================ */
export const fx = { restEnd: 0, workStart: 0, tick: 0, remind: 0, mini: false };

function fxGet(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }

function fxSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

export function fxToast(msg) {
  let el = document.getElementById('fx-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'fx-toast';
    el.className = 'fx-toast';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add('on');
  clearTimeout(fxToast.t);
  fxToast.t = setTimeout(function () { el.classList.remove('on'); }, 4500);
}

/* تنبيه: رسالة جوه التطبيق + اهتزاز + إشعار نظام لو الصفحة في الخلفية والإذن متاح */
function fxNotify(msg) {
  if (getAccountPauseEmail()) return;
  const user = auth.currentUser;
  fxToast(msg);
  try { if (navigator.vibrate) navigator.vibrate([200, 100, 200]); } catch (e) {}
  try {
    if (user && user.email && document.hidden && 'Notification' in window && Notification.permission === 'granted') {
      const opts = { body: msg, icon: './icon-192.png', tag: 'adam-fx' };
      const allowed = readCurrentProviderEmail() ? Promise.resolve(true) :
        getDocFromServer(doc(db, 'clients', user.email.toLowerCase())).then(function (snapshot) {
          return !snapshot.exists() || snapshot.data().accountPaused !== true;
        });
      allowed.then(function (ok) {
        if (!ok || getAccountPauseEmail() || auth.currentUser !== user) return;
        function send(reg) {
          if (getAccountPauseEmail() || auth.currentUser !== user) return;
          return reg ? reg.showNotification('ADAM', opts) : new Notification('ADAM', opts);
        }
        if ('serviceWorker' in navigator) return navigator.serviceWorker.getRegistration().then(send);
        return send(null);
      }).catch(function () { /* حالة الإيقاف مش معروفة: التنبيه الخارجي مش لازم */ });
    }
  } catch (e) {}
}

function fxAskPermission() {
  try {
    if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission();
  } catch (e) {}
}

function fxBeep() {
  if (getAccountPauseEmail()) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.connect(g); g.connect(ctx.destination);
    o.frequency.value = 880; g.gain.value = 0.15;
    o.start(); o.stop(ctx.currentTime + 0.25);
  } catch (e) {}
}

/* ---------- تصغير / تكبير ---------- */
/* حالة التصغير بتتحفظ على الجهاز، فلو عمل refresh أو قفل وفتح تاني
   بيرجع يلاقي التمرين المصغّر زي ما سابه. */
export const MINI_KEY = 'adam-mini-workout-v1';

export function fxMiniSave() {
  try {
    const entry = focusEntry();
    if (!entry) return;
    localStorage.setItem(MINI_KEY, JSON.stringify({
      mini: 1, email: readClientEmail() || '', day: getClientDay(), session: getClientSession(), key: entry.key
    }));
  } catch (e) {}
}

export function fxMiniForget() {
  try { localStorage.removeItem(MINI_KEY); } catch (e) {}
}

export function fxHideMini() {
  fx.mini = false;
  const m = document.getElementById('focus-mini');
  if (m) m.classList.add('hidden');
  fxMiniForget();
  fxMiniSync();
}

/* المصغّر لازم يفضل مع العميل وهو بيتنقل بين التابات: جوه كارت التمرين
   في تبويب التمرين، وطاير فوق المحتوى في باقي التابات. */
export function fxMiniSync() {
  const mini = document.getElementById('focus-mini');
  if (!mini) return;
  const onTraining = !!(getClientTraining() && !getClientTraining().classList.contains('hidden'));
  document.body.classList.toggle('mini-floating', fx.mini && !onTraining);
  if (fx.mini && mini.parentElement !== document.body) document.body.appendChild(mini);
}

function fxMinimize() {
  if (!focusEntry()) return;
  fx.mini = true;
  getFocusMode().classList.add('hidden');
  document.body.classList.remove('focus-open');
  showClientDay();
  fxPaintMini();
  const mini = document.getElementById('focus-mini');
  mini.classList.remove('hidden');
  fxMiniSave();
  fxMiniSync();
  mountMiniCircle(mini);
}

function fxExpand() {
  fxHideMini();
  getFocusMode().classList.remove('hidden');
  document.body.classList.add('focus-open');
  renderFocus();
}

export function fxPaintMini() {
  const entry = focusEntry();
  if (!entry) return;
  const total = exerciseSetCount(entry.exercise) || 1;
  document.getElementById('fx-mini-name').textContent = exerciseDisplayName(entry.exercise);
  document.getElementById('fx-mini-sets').textContent = setsDoneFor(getSetsDoneToday(), entry.key, total) + '/' + total;
  const pic = document.querySelector('#focus-media img');
  const mini = document.getElementById('focus-mini');
  if (mini) mini.style.backgroundImage = 'url("' + ((pic && pic.getAttribute('src')) || 'assets/c/lib-g-strength.webp') + '")';
}

/* ---------- المؤقت ---------- */
function fxFmt(sec) {
  sec = Math.max(0, Math.round(sec));
  return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
}

/* "60" "90s" "1:30" "2 min" "دقيقتين" -> ثواني (الافتراضي 60) */
function fxRestSeconds(exercise) {
  const raw = String((exercise && exercise.rest) || '').toLowerCase();
  let m = raw.match(/(\d+)\s*[:٫.]\s*(\d{1,2})/);
  if (m) return Number(m[1]) * 60 + Number(m[2]);
  m = raw.match(/(\d+(?:\.\d+)?)/);
  if (m) {
    const n = parseFloat(m[1]);
    if (/min|د|m\b/.test(raw) && !/sec|s\b|ث/.test(raw)) return Math.round(n * 60);
    return Math.round(n);
  }
  return 60;
}

function fxTimerLoop() {
  const out = document.getElementById('fx-time');
  const mini = document.getElementById('fx-mini-time');
  let text = '';
  if (fx.restEnd) {
    const left = (fx.restEnd - Date.now()) / 1000;
    if (left <= 0) {
      fx.restEnd = 0;
      fxBeep();
      fxNotify(t('fx_rest_done'));
      text = '00:00';
    } else text = fxFmt(left);
  } else if (fx.workStart) {
    text = fxFmt((Date.now() - fx.workStart) / 1000);
  }
  if (out && text) out.textContent = text;
  if (mini) {
    const running = !!(fx.restEnd || fx.workStart);
    mini.textContent = text;
    mini.classList.toggle('hidden', !running);
  }
  if (!fx.restEnd && !fx.workStart) { clearInterval(fx.tick); fx.tick = 0; }
}

function fxEnsureTick() {
  if (!fx.tick) fx.tick = setInterval(fxTimerLoop, 500);
}

function fxStartRest(seconds) {
  fx.workStart = 0;
  fx.restEnd = Date.now() + seconds * 1000;
  fxEnsureTick(); fxTimerLoop();
}

function fxStartWork() {
  fx.restEnd = 0;
  fx.workStart = Date.now();
  fxEnsureTick(); fxTimerLoop();
}

function fxStopTimer() {
  fx.restEnd = 0; fx.workStart = 0;
  const out = document.getElementById('fx-time');
  if (out) out.textContent = '00:00';
  fxTimerLoop();
}

/* ---------- تذكير بالتسجيل ---------- */
function fxClearRemind() { clearTimeout(fx.remind); fx.remind = 0; }

function fxScheduleRemind() {
  fxClearRemind();
  fx.remind = setTimeout(function () {
    const entry = focusEntry();
    if (!entry || getFocusMode().classList.contains('hidden') && !fx.mini) return;
    const total = exerciseSetCount(entry.exercise) || 1;
    if (setsDoneFor(getSetsDoneToday(), entry.key, total) < total) fxNotify(t('fx_remind'));
  }, 4 * 60 * 1000);
}

export function fxOnSet(next, prev, total, exercise) {
  fxScheduleRemind();
  const auto = document.getElementById('fx-auto');
  if (auto && auto.checked && next > prev && next < total) fxStartRest(fxRestSeconds(exercise));
}

export function fxAfterRender(entry) {
  fxPaintMini();
  if (!fx.remind) fxScheduleRemind();
}

export function fxStopAll() {
  fxWatchFinish(false);
  fxClearRemind();
  fxStopTimer();
}

/* ---------- الأغاني ---------- */
function fxEmbed(url) {
  try {
    const u = new URL(url);
    const h = u.hostname.replace(/^www\./, '');
    if (h === 'open.spotify.com') {
      const m = u.pathname.match(/\/(playlist|album|track|artist|show|episode)\/([A-Za-z0-9]+)/);
      if (m) return { src: 'https://open.spotify.com/embed/' + m[1] + '/' + m[2], h: 152 };
    }
    if (/(^|\.)youtube\.com$/.test(h) || h === 'youtu.be') {
      const list = u.searchParams.get('list');
      if (list) return { src: 'https://www.youtube.com/embed/videoseries?list=' + encodeURIComponent(list), h: 200 };
      const id = h === 'youtu.be' ? u.pathname.slice(1) : u.searchParams.get('v');
      if (id) return { src: 'https://www.youtube.com/embed/' + encodeURIComponent(id), h: 200 };
    }
    if (/soundcloud\.com$/.test(h)) {
      return { src: 'https://w.soundcloud.com/player/?url=' + encodeURIComponent(url), h: 166 };
    }
  } catch (e) {}
  return null;
}

/* لينك المدرب لو موجود، وإلا لينك العميل المحفوظ عنده */
function fxMusicLink() {
  const a = document.getElementById('client-playlist');
  const coach = a && !a.classList.contains('hidden') ? a.getAttribute('href') : '';
  return coach || fxGet('adamMusicLink');
}

function fxRenderMusic() {
  renderLoops(document.getElementById('fx-music'), t);
  const frame = document.getElementById('fx-frame');
  const open = document.getElementById('fx-open');
  const input = document.getElementById('fx-link');
  const link = playlistClean(fxMusicLink());
  const a = document.getElementById('client-playlist');
  const fromCoach = !!(a && !a.classList.contains('hidden'));
  if (input && !input.value) input.value = link;
  if (input) input.disabled = false;
  const prev = frame.getAttribute('data-src') || '';
  if (!link) { frame.innerHTML = ''; frame.removeAttribute('data-src'); open.classList.add('hidden'); return; }
  const emb = fxEmbed(link);
  if (emb) {
    if (prev !== emb.src) {
      frame.innerHTML = '';
      const f = document.createElement('iframe');
      f.src = emb.src;
      f.height = String(emb.h);
      f.setAttribute('allow', 'autoplay; encrypted-media; clipboard-write; fullscreen');
      f.setAttribute('loading', 'lazy');
      f.className = 'fx-iframe';
      frame.appendChild(f);
      frame.setAttribute('data-src', emb.src);
    }
    open.classList.add('hidden');
  } else {
    frame.innerHTML = ''; frame.removeAttribute('data-src');
    open.href = link;
    open.classList.remove('hidden');
  }
  void fromCoach;
}

function fxWire() {
  const q = function (id) { return document.getElementById(id); };
  q('focus-min').addEventListener('click', fxMinimize);
  const quickMin = q('fx-quick-min');
  if (quickMin) quickMin.addEventListener('click', function () {
    /* تصغير من غير ما يدخل الجلسة: بيفتح على أول تمرين لسه مخلصش وبعدين يصغّر */
    const list = buildFocusList(clientView(), clientPrefix());
    if (!list.length) return;
    let start = 0;
    for (let i = 0; i < list.length; i++) {
      const total = exerciseSetCount(list[i].exercise) || 1;
      if (setsDoneFor(getSetsDoneToday(), list[i].key, total) < total) { start = i; break; }
    }
    openFocus(start);
    fxMinimize();
  });
  q('fx-mini-go').addEventListener('click', fxExpand);
  q('fx-timer-btn').addEventListener('click', function () {
    const p = q('fx-timer');
    p.classList.toggle('hidden');
    if (!p.classList.contains('hidden')) fxAskPermission();
  });
  q('fx-music-btn').addEventListener('click', function () {
    const p = q('fx-music');
    p.classList.toggle('hidden');
    if (!p.classList.contains('hidden')) fxRenderMusic();
  });
  const bar = q('fx-musicbar');
  if (bar) bar.addEventListener('click', function () { q('fx-music-btn').click(); const p = q('fx-music'); if (p && !p.classList.contains('hidden')) p.scrollIntoView({ block: 'nearest' }); });
  q('fx-rest').addEventListener('click', function () {
    const e = focusEntry();
    fxStartRest(fxRestSeconds(e && e.exercise));
  });
  q('fx-work').addEventListener('click', fxStartWork);
  q('fx-stop').addEventListener('click', fxStopTimer);
  const auto = q('fx-auto');
  auto.checked = fxGet('adamAutoRest') === '1';
  auto.addEventListener('change', function () { fxSet('adamAutoRest', auto.checked ? '1' : '0'); fxAskPermission(); });
  q('fx-link-save').addEventListener('click', function () {
    const clean = playlistClean(q('fx-link').value.trim());
    fxSet('adamMusicLink', clean);
    q('fx-link').value = clean;
    fxRenderMusic();
  });
}

export function runWorkoutTools1() {
fxWire();
window.adamDaySummary = openDaySummary;
{
  const cb = document.getElementById('open-daysum-coach-btn');
  if (cb) cb.addEventListener('click', openCoachDaySummary);
}
}

/* ============================================================
   ملخص يومي: تمرين + أكل + مية + نوم/جاهزية + قياس الساعة
   بيجمع اللي العميل سجّله فعلًا في التطبيق
   ============================================================ */
const DS_SLEEP = {
  ar: { sleep: ['أقل من 5 ساعات', '5 إلى 6 ساعات', '7 إلى 8 ساعات', 'أكثر من 8 ساعات'], q: ['سيئ', 'متقطّع', 'جيد', 'عميق ومريح'] },
  en: { sleep: ['Under 5 h', '5 to 6 h', '7 to 8 h', 'Over 8 h'], q: ['Poor', 'Broken', 'Good', 'Deep and restful'] }
};

function renderDaySummary(ctx) {
  let ov = document.getElementById('day-summary');
  if (!ov) {
    ov = document.createElement('div');
    ov.id = 'day-summary';
    ov.className = 'ds-overlay';
    document.body.appendChild(ov);
  }
  ov.innerHTML = '';
  ov.classList.remove('hidden');
  document.body.classList.add('focus-open');

  const head = document.createElement('div');
  head.className = 'ds-head';
  const title = document.createElement('b');
  title.textContent = t('ds_title') + (ctx.name ? ' — ' + ctx.name : '');
  const close = document.createElement('button');
  close.type = 'button'; close.className = 'ds-close'; close.textContent = t('ds_close');
  close.addEventListener('click', function () { ov.classList.add('hidden'); document.body.classList.remove('focus-open'); });
  head.appendChild(title); head.appendChild(close);
  ov.appendChild(head);

  const body = document.createElement('div');
  body.className = 'ds-body';
  ov.appendChild(body);

  function card(label, main, sub) {
    const c = document.createElement('div');
    c.className = 'ds-card';
    const l = document.createElement('small'); l.textContent = label;
    const m = document.createElement('b'); m.textContent = main;
    c.appendChild(l); c.appendChild(m);
    if (sub) { const s2 = document.createElement('span'); s2.textContent = sub; c.appendChild(s2); }
    body.appendChild(c);
  }

  card(t('ds_train'),
    ctx.rest ? t('ds_rest_day') : fill('ds_sets', { a: ctx.doneSets, b: ctx.totalSets, c: ctx.exDone, d: ctx.exTotal }), '');
  card(t('ds_food'),
    ctx.target ? fill('ds_kcal_of', { a: Math.round(ctx.kcal), b: ctx.target }) : fill('ds_kcal_only', { a: Math.round(ctx.kcal) }),
    fill('ds_protein', { n: Math.round(ctx.protein) }));
  card(t('ds_water'), fill('ds_cups', { a: ctx.water || 0, b: ctx.goal }), '');

  const chk = ctx.chk;
  const L = DS_SLEEP[readLang() === 'en' ? 'en' : 'ar'];
  if (chk && chk.sleep != null) {
    card(t('ds_sleep'), L.sleep[chk.sleep] || '',
      [chk.sleepq != null ? L.q[chk.sleepq] : '', chk.score != null ? fill('ds_ready', { n: Math.round(chk.score) }) : ''].filter(Boolean).join(' · '));
  } else {
    card(t('ds_sleep'), t('ds_sleep_none'), '');
  }

  const w = ctx.watch;
  card(t('ds_watch'),
    w ? dsWatchLine(w) : t('ds_watch_none'), w ? t('fw_est') : '');
  ((w && w.ex) || []).forEach(function (x) { card(x.name, dsWatchLine(x), ''); });

  if (!ctx.name) {
    const note = document.createElement('p');
    note.className = 'ds-note';
    note.textContent = t('ds_note');
    body.appendChild(note);
  }
}

function dsWatchLine(w) {
  return fill('ds_watch_val', { a: w.avgHr, m: w.maxHr, k: Math.round(w.kcal), t: Math.max(1, Math.round((w.sec || 0) / 60)) });
}

function dsCheckinToday(snapData) {
  const plus = snapData ? snapData.plus : null;
  if (!plus || !plus.checkins) return null;
  return plus.checkins[new Date().toISOString().slice(0, 10)] || plus.checkins[todayStamp] || null;
}

function dsTrainingCounts(week, dayIndex, setsDone) {
  const r = { rest: false, totalSets: 0, doneSets: 0, exTotal: 0, exDone: 0 };
  const wd = week && week[dayIndex];
  if (!wd) return r;
  if (wd.rest) { r.rest = true; return r; }
  daySessions(wd).forEach(function (ses, si) {
    const pre = sessionKeyPrefix(si);
    SECTION_KEYS.forEach(function (k) {
      ((ses.sections || {})[k] || []).forEach(function (ex, i) {
        const n = exerciseSetCount(ex) || 1;
        const d = setsDoneFor(setsDone || {}, pre + k + ':' + i, n);
        r.totalSets += n; r.doneSets += Math.min(d, n); r.exTotal += 1; if (d >= n) r.exDone += 1;
      });
    });
  });
  return r;
}

async function openDaySummary() {
  let chk = null;
  try {
    const snap = await getDoc(doc(db, 'checkins', readClientEmail()));
    chk = dsCheckinToday(snap.exists() ? snap.data() : null);
  } catch (e) { chk = null; }
  const planDay = getClientNutrition() && getClientNutrition().week && getClientNutrition().week[todayIndex];
  const eaten = eatenTotals(planDay);
  const ctx = Object.assign(dsTrainingCounts(getClientWeek(), getSessionDay(), getSetsDoneToday()), {
    kcal: eaten.kcal, protein: eaten.protein,
    target: Math.round((getClientNutrition() && getClientNutrition().targets && getClientNutrition().targets.kcal) || 0),
    water: logDay().water || 0, goal: waterGoal(), chk: chk, watch: getClientWatchToday()
  });
  renderDaySummary(ctx);
}

/* نفس الملخص للمدرب — عن العميل المفتوح قدامه (قراءة بس) */
async function openCoachDaySummary() {
  if (!readCurrentClient()) return;
  const email = readCurrentClient();
  const get = async function (col) {
    try { const s2 = await getDoc(doc(db, col, email)); return s2.exists() ? s2.data() : null; } catch (e) { return null; }
  };
  const res = await Promise.all([get('progress'), get('foodlog'), get('checkins'), get('nutrition')]);
  const prog = res[0], flog = res[1], chkDoc = res[2], nutDoc = res[3];
  const sameDay = !!(prog && prog.date === today);
  const nut = normalizeNutrition(nutDoc);
  const day = (flog && flog.days && flog.days[todayStamp]) || {};
  const eatenKeys = Array.isArray(day.eaten) ? day.eaten : [];
  const planDay = nut.week[todayIndex];
  let kcal = 0, protein = 0;
  MEAL_KEYS.forEach(function (key) {
    (planDay.meals[key] || []).forEach(function (item, index) {
      if (eatenKeys.indexOf(key + ':' + index) === -1) return;
      const m = itemMacros(item); kcal += m.kcal; protein += m.protein;
    });
  });
  (Array.isArray(day.extra) ? day.extra : []).forEach(function (item) {
    const m = itemMacros(item); kcal += m.kcal; protein += m.protein;
  });
  const sd = (sameDay && typeof prog.day === 'number') ? prog.day : todayIndex;
  const ctx = Object.assign(dsTrainingCounts(readCoachWeek(), sd, sameDay ? (prog.setsDone || {}) : {}), {
    name: readCurrentClientName() || email,
    kcal: kcal, protein: protein,
    target: Math.round((nut.targets && nut.targets.kcal) || 0),
    water: Number(day.water) || 0,
    goal: Number(nut.targets && nut.targets.water) || getWATER_GOAL_DEFAULT(),
    chk: dsCheckinToday(chkDoc),
    watch: (prog && prog.watchToday && prog.watchToday.date === today) ? prog.watchToday : null
  });
  renderDaySummary(ctx);
}

export const fw = { dev: null, sum: 0, n: 0, max: 0, kcal: 0, last: 0, start: 0, bpm: 0, tick: 0, ex: {}, z: [0, 0, 0, 0, 0], line: [] };

function fwProfile() {
  const r = getClientRecord() || {};
  const age = (r.dob && r.dob.year) ? Math.max(15, new Date().getFullYear() - Number(r.dob.year)) : 30;
  return { w: Number(r.weight) || 75, age: age, male: String(r.gender || 'male') !== 'female' };
}

/* معادلة Keytel: سعرات/دقيقة من النبض — تقدير مش قياس معملي */
function fwKcalPerMin(hr) {
  const p = fwProfile();
  const v = p.male
    ? (-55.0969 + 0.6309 * hr + 0.1988 * p.w + 0.2017 * p.age) / 4.184
    : (-20.4022 + 0.4472 * hr - 0.1263 * p.w + 0.074 * p.age) / 4.184;
  return Math.max(0, v);
}

function fwMax() { return 220 - fwProfile().age; }

function fwZone(hr) {
  return zoneOf(hr, fwMax());
}

/* ملخص الاتصال الحالي: الإجمالي ومعه كل تمرين */
export function fwSummary() {
  if (!fw.n) return null;
  return {
    avgHr: Math.round(fw.sum / fw.n),
    maxHr: fw.max,
    kcal: Math.round(fw.kcal),
    sec: Math.round((Date.now() - fw.start) / 1000),
    n: fw.n,
    z: fw.z.map(Math.round),
    ex: Object.keys(fw.ex).map(function (key) {
      return Object.assign({ key: key, name: fw.ex[key].name }, summarise(fw.ex[key].stats));
    })
  };
}

/* الحصة كلها = ما حُفظ اليوم قبل إغلاق وضع التمرين + الاتصال الحالي */
export function fwDay() {
  return mergeSummary(getClientWatchToday(), fwSummary());
}

function fwCurrentExercise() {
  const entry = focusEntry();
  if (!entry) return null;
  return { key: entry.key, name: exerciseDisplayName(focusShownExercise(entry)) };
}

function fwRow(prefix, s) {
  const q = function (id) { return document.getElementById(prefix + id); };
  q('avg').textContent = s && s.avgHr ? s.avgHr : '--';
  q('max').textContent = s && s.maxHr ? s.maxHr : '--';
  q('kcal').textContent = s ? Math.round(s.kcal) : 0;
  q('time').textContent = fxFmt(s ? s.sec : 0);
}

export function fwPaint() {
  const q = function (id) { return document.getElementById(id); };
  const day = fwDay();
  const now = fwCurrentExercise();
  const own = now && fw.ex[now.key] ? summarise(fw.ex[now.key].stats) : null;
  const saved = now && ((getClientWatchToday() || {}).ex || []).filter(function (x) { return x.key === now.key; })[0];
  const ex = mergeSummary(saved || null, own);
  q('fw-bpm').textContent = fw.bpm || '--';
  q('fw-zone').textContent = fw.bpm ? fill('fw_zone', { z: fwZone(fw.bpm) }) : '';
  const zone = fw.bpm ? String(fwZone(fw.bpm)) : '';
  q('fw-zones').setAttribute('data-z', zone);
  q('fx-live-zones').setAttribute('data-z', zone);
  q('fx-watch').classList.toggle('fw-on', !!(fw.dev && fw.dev.gatt && fw.dev.gatt.connected));
  fwRow('fw-ex-', ex);
  fwRow('fw-', day);
  /* الشريط الظاهر طوال التمرين، حتى واللوحة مقفولة */
  const live = q('fx-live');
  live.classList.toggle('hidden', !fw.start);
  if (fw.start) {
    q('fx-live-bpm').textContent = fw.bpm || '--';
    q('fx-live-ex').textContent = Math.round(ex ? ex.kcal : 0);
    q('fx-live-day').textContent = Math.round(day ? day.kcal : 0);
  }
}

function fwOnData(event) {
  const dv = event.target.value;
  const hr = (dv.getUint8(0) & 1) ? dv.getUint16(1, true) : dv.getUint8(1);
  if (!hr || hr < 30 || hr > 230) return;
  const now = Date.now();
  const dt = fw.last ? Math.min(5, (now - fw.last) / 1000) : 0;
  const perMin = fwKcalPerMin(hr);
  const zone = fwZone(hr);
  fw.bpm = hr;
  window.dispatchEvent(new CustomEvent('adam:hr', { detail: { hr: hr, zone: zone, kcalPerMin: perMin, dt: dt } }));
  /* أثناء الجري أو المشي أو الدراجة يُحسب النبض للنشاط الخارجي لا للتمرين */
  if (window.adamWatch && window.adamWatch.outdoor) { fw.last = now; return; }
  fw.z[zone - 1] += dt;
  fw.kcal += perMin * dt / 60;
  fw.last = now;
  fw.bpm = hr; fw.sum += hr; fw.n += 1; fw.max = Math.max(fw.max, hr);
  const current = fwCurrentExercise();
  /* نقطة كل 5 ثوانٍ لخط النبض في خريطة الحصة */
  const tail = fw.line[fw.line.length - 1];
  if (!tail || now - tail.t >= 5000) fw.line.push({ t: now, hr: hr, name: current ? current.name : '' });
  if (fw.line.length > 1500) fw.line.shift();
  if (current) {
    const slot = fw.ex[current.key] || (fw.ex[current.key] = { name: current.name, stats: newStats() });
    slot.name = current.name;
    addBeat(slot.stats, hr, dt, perMin, zone);
  }
  fwPaint();
}

async function fwConnect() {
  const note = document.getElementById('fw-note');
  if (!navigator.bluetooth) { note.textContent = t('fw_unsupported'); return; }
  try {
    const dev = await navigator.bluetooth.requestDevice({ filters: [{ services: ['heart_rate'] }] });
    const server = await dev.gatt.connect();
    const service = await server.getPrimaryService('heart_rate');
    const ch = await service.getCharacteristic('heart_rate_measurement');
    await ch.startNotifications();
    ch.addEventListener('characteristicvaluechanged', fwOnData);
    dev.addEventListener('gattserverdisconnected', function () {
      fw.bpm = 0; fw.last = 0; fwPaint();
      note.textContent = t('fw_lost');
      document.getElementById('fw-connect').textContent = t('fw_reconnect');
    });
    fw.dev = dev;
    if (!fw.start) fw.start = Date.now();
    fw.last = 0;
    if (!fw.tick) fw.tick = setInterval(fwPaint, 1000);
    note.textContent = t('fw_live');
  } catch (e) {
    if (e && e.name !== 'NotFoundError') note.textContent = t('fw_lost');
  }
}

export function fwReset() {
  try { if (fw.dev && fw.dev.gatt && fw.dev.gatt.connected) fw.dev.gatt.disconnect(); } catch (e) {}
  clearInterval(fw.tick);
  fw.dev = null; fw.sum = 0; fw.n = 0; fw.max = 0; fw.kcal = 0; fw.last = 0; fw.start = 0; fw.bpm = 0; fw.tick = 0; fw.ex = {}; fw.z = [0, 0, 0, 0, 0]; fw.line = [];
}

function fwWire() {
  const q = function (id) { return document.getElementById(id); };
  q('fx-watch-btn').addEventListener('click', function () {
    const p = q('fx-watch');
    p.classList.toggle('hidden');
    if (!p.classList.contains('hidden')) {
      q('fw-note').textContent = !navigator.bluetooth ? t('fw_unsupported') : (fw.dev && fw.dev.gatt.connected ? t('fw_live') : t('fw_hint'));
      fwPaint();
    }
  });
  q('fw-connect').addEventListener('click', fwConnect);
  installWatch({
    connect: fwConnect,
    connected: function () { return !!(fw.dev && fw.dev.gatt && fw.dev.gatt.connected); },
    maxHr: fwMax,
    bpm: function () { return fw.dev && fw.dev.gatt && fw.dev.gatt.connected ? fw.bpm : 0; }
  });
  q('fw-zones-btn').addEventListener('click', function () { openZones((fwDay() || {}).z, fw.bpm, fwMax()); });
  q('fw-map-btn').addEventListener('click', function () { openMap(fwDay(), fw.line); });
  q('fw-save').addEventListener('click', function () {
    const day = fwDay();
    const line = fw.line.slice();
    fxWatchFinish(true);
    if (day && day.sec) openMap(day, line);
  });
}

export function runWorkoutTools2() {
fwWire();
document.getElementById('start-session-btn').addEventListener('click', function () {
  /* بيبدأ من أول تمرين لسه مخلصش — مش من الأول دايمًا */
  const list = buildFocusList(clientView(), clientPrefix());
  let start = 0;
  for (let i = 0; i < list.length; i++) {
    const sets = exerciseSetCount(list[i].exercise) || 1;
    if (setsDoneFor(getSetsDoneToday(), list[i].key, sets) < sets) { start = i; break; }
  }
  openFocus(start);
});
}

function swapStoreKey() {
  return 'adam-swap-' + (readClientEmail() || '') + '-' + todayStamp;
}

export function swapsToday() {
  try { return JSON.parse(localStorage.getItem(swapStoreKey()) || '{}') || {}; } catch (e) { return {}; }
}

export function setSwapToday(key, libId) {
  const all = swapsToday();
  if (libId) all[key] = libId; else delete all[key];
  try { localStorage.setItem(swapStoreKey(), JSON.stringify(all)); } catch (e) { /* تجاهل */ }
}

export function libEntryForExercise(exercise) {
  if (!exercise) return null;
  if (exercise.libId) {
    const byId = libraryEntryById(exercise.libId);
    if (byId) return byId;
  }
  const en = (exercise.i18n && exercise.i18n.en && exercise.i18n.en.name) || exercise.en || '';
  const raw = en || (typeof exercise.name === 'string' ? exercise.name : '');
  if (!raw) return null;
  const key = normaliseName(raw);
  const list = getLibraryData() || EXERCISE_LIBRARY;
  for (let i = 0; i < list.length; i++) {
    const ex = list[i];
    const n = ex && ex.name && (typeof ex.name === 'object' ? ex.name.en : ex.name);
    if (n && normaliseName(n) === key) return ex;
  }
  return null;
}

export function swapCandidates(base) {
  if (!base || !(base.primaryMuscles || []).length) return [];
  const main = base.primaryMuscles[0];
  const baseType = base._type || base.type || '';
  return (getLibraryData() || EXERCISE_LIBRARY).filter(function (ex) {
    if (!ex || ex.id === base.id || ex.src === 'rehab') return false;
    if ((ex.primaryMuscles || [])[0] !== main) return false;
    if ((ex.cautions || []).length) return false;
    const type = ex._type || ex.type || '';
    return !baseType || !type || type === baseType || (baseType !== 'time' && type !== 'time' && type !== 'distance' && type !== 'distance_time');
  }).sort(function (a, b) {
    const pa = a.pattern && a.pattern === base.pattern ? 0 : 1;
    const pb = b.pattern && b.pattern === base.pattern ? 0 : 1;
    if (pa !== pb) return pa - pb;
    return Math.abs((a.level || 2) - (base.level || 2)) - Math.abs((b.level || 2) - (base.level || 2));
  });
}

/* التمرين المعروض فعلًا (البديل لو اتختار) — التسجيل بيفضل على الأصلي */
export function focusShownExercise(entry) {
  const id = swapsToday()[entry.key];
  const alt = id ? libraryEntryById(id) : null;
  if (!alt) return entry.exercise;
  const copy = Object.assign({}, entry.exercise, { libId: alt.id, image: '', imageUrl: '', i18n: null, name: exerciseLibName(alt) });
  const media = libMediaUrl(alt);
  if (media) copy.imageUrl = media;
  return copy;
}

/* ---------- اقتراح أكلة بعد التمرين ---------- */

export function renderFocusAfter(allDone) {
  const box = document.getElementById('focus-after');
  if (!box) return;
  box.innerHTML = '';
  box.classList.add('hidden');
  if (!allDone || !ctabNutrition || ctabNutrition.classList.contains('hidden')) return;
  const planDay = getClientNutrition() && getClientNutrition().week && getClientNutrition().week[todayIndex];
  const target = Number(getClientNutrition() && getClientNutrition().targets && getClientNutrition().targets.protein) || 0;
  const eaten = eatenTotals(planDay);
  const left = target ? Math.max(0, Math.round(target - eaten.protein)) : 0;
  const log = logDay();

  const meals = [];
  if (planDay && planDay.meals) {
    MEAL_KEYS.forEach(function (key) {
      const items = (planDay.meals[key] || []).filter(function (item, index) { return log.eaten.indexOf(key + ':' + index) === -1; });
      if (!items.length) return;
      const tot = mealTotals(items);
      meals.push({ key: key, items: items, protein: Math.round(tot.protein) });
    });
  }
  meals.sort(function (a, b) { return b.protein - a.protein; });
  const picks = meals.filter(function (m) { return m.protein > 0; }).slice(0, 2);
  if (!left && !picks.length) return;

  const title = document.createElement('strong');
  title.className = 'fa-title';
  title.textContent = t('after_title');
  box.appendChild(title);
  const lead = document.createElement('p');
  lead.className = 'fa-lead';
  lead.textContent = left ? fill('after_protein_left', { n: left }) : t('after_lead');
  box.appendChild(lead);
  picks.forEach(function (m) {
    const row = document.createElement('div');
    row.className = 'fa-meal';
    const head = document.createElement('b');
    head.textContent = mealName(m.key) + ' · ' + fill('after_meal_protein', { n: m.protein });
    const names = document.createElement('span');
    names.textContent = m.items.map(foodDisplayName).filter(Boolean).slice(0, 4).join(readLang() === 'ar' ? '، ' : ', ');
    row.append(head, names);
    box.appendChild(row);
  });
  const go = document.createElement('button');
  go.type = 'button';
  go.className = 'fa-go';
  go.textContent = t('after_open_food');
  go.addEventListener('click', function () { closeFocus(); goClientMode('nutrition'); });
  box.appendChild(go);
  box.classList.remove('hidden');
}

let fabRow;
let fabToggle;
export function runWorkoutTools3() {
/* زرار النقط تحت: بيفتح ويقفل شريط الأدوات بدل ما يفضل فوق الكلام */
fabRow = document.getElementById('client-fab-row');
fabToggle = document.getElementById('client-fab-toggle');
if (fabToggle && fabRow) {
  fabToggle.addEventListener('click', function () {
    const collapsed = fabRow.classList.toggle('is-collapsed');
    fabToggle.classList.toggle('is-open', !collapsed);
  });
  document.addEventListener('click', function (event) {
    if (fabRow.classList.contains('is-collapsed')) return;
    if (fabRow.contains(event.target) || fabToggle.contains(event.target)) return;
    fabRow.classList.add('is-collapsed');
    fabToggle.classList.remove('is-open');
  });
}
getFinishButton().addEventListener('click', function () {
  const left = totalToday() - countDone();
  if (left === 0) {
    getFinishButton().textContent = t('well_done');
  } else {
    getFinishButton().textContent = fill('remaining', { n: left });
  }
});
getResetButton().addEventListener('click', function () {
  getClientSections().querySelectorAll('li').forEach(function (item) {
    item.classList.remove('done');
    /* السبحة لازم تتفضى هي كمان، مش بس علامة التمرين */
    if (item.dataset.key) getSetsDoneToday()[item.dataset.key] = 0;
    if (typeof item.paintBeads === 'function') item.paintBeads();
    else syncCardCheck(item);
  });
  updateProgress();
  saveProgress();
  getFinishButton().textContent = t('finish_workout');
});
}
