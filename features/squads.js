/*
 * الفرق: التمرين الجماعي والحمل والاختبارات واليوم.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من bindSquads() (الدوال get*() بترجّع القيمة الحالية من app.js).
 */
import { doc, deleteField, collection, getDocs, query, where } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getDoc } from './db-read.js?v=1';
import { specialtyName } from '../providers.js';
import { glyph, glyphChip } from './glyphs.js?v=2';
import { sqWriteLog, sqMergePrivate, sqLoadPrivate, sqMigratePrivate } from './squad-private.js?v=1';
import { dateStamp, todayStamp, SECTION_KEYS, daysAgo, planLocate } from './shapes.js?v=3';
import { TEMPLATE_LIB_ALIAS } from './lists.js?v=5';

let mirrorSquadLog, sqL, sqPlanViewers, sqCanSeeProgram, renderSquadSeason, filterMyClients, getDocsCached, setDoc, addDoc, updateDoc, deleteDoc, SPORT_TEMPLATES, db, t, fill, exerciseLibName, days, matchLibraryExercise, sportName, fillSportSelect, clientsScreen, clientScreen, problemText, showScreen, isFullCoachRole, libraryEntryById, templateSectionsForSport, templateTitle, isMyTemplate, templateById, setClientMode, sqStopLive, openSquad, renderSquad, isFullAdminAccount, chatSenderFields, openChatInbox, fetchWelcomeSettings, openInjuryFromSquad, openProgress, notify, openNotifScreen, isIosDevice, isStandaloneApp, pushSupported, pushConfigured, libMediaUrl, prepLibEntry, ensureExtraLibrary, openExerciseSheet, pv, planCompName, planPeriodType, planLoadLevel, planSessionItems, openPlan, fetchMyClientDocs, readLang, readCurrentProviderEmail, readCurrentProviderData, readCurrentClient, getMyTemplates, readClientEmail, getClientRecord, readClientName, getProgressHistory, readSquadCurrent, readSquadLogs, getSquadReturn, getSquadTalk, readSquadPlan, getSquadReady, getSquadAvail, getWelcomeSettings;

export function bindSquads(deps) {
  ({ mirrorSquadLog, sqL, sqPlanViewers, sqCanSeeProgram, renderSquadSeason, filterMyClients, getDocsCached, setDoc, addDoc, updateDoc, deleteDoc, SPORT_TEMPLATES, db, t, fill, exerciseLibName, days, matchLibraryExercise, sportName, fillSportSelect, clientsScreen, clientScreen, problemText, showScreen, isFullCoachRole, libraryEntryById, templateSectionsForSport, templateTitle, isMyTemplate, templateById, setClientMode, sqStopLive, openSquad, renderSquad, isFullAdminAccount, chatSenderFields, openChatInbox, fetchWelcomeSettings, openInjuryFromSquad, openProgress, notify, openNotifScreen, isIosDevice, isStandaloneApp, pushSupported, pushConfigured, libMediaUrl, prepLibEntry, ensureExtraLibrary, openExerciseSheet, pv, planCompName, planPeriodType, planLoadLevel, planSessionItems, openPlan, fetchMyClientDocs, readLang, readCurrentProviderEmail, readCurrentProviderData, readCurrentClient, getMyTemplates, readClientEmail, getClientRecord, readClientName, getProgressHistory, readSquadCurrent, readSquadLogs, getSquadReturn, getSquadTalk, readSquadPlan, getSquadReady, getSquadAvail, getWelcomeSettings } = deps);
}

/* ============================================================
   فرق التمرين — فريق بيتمرن سوا (١٠ ولا ١٠٠ لاعب)
   ------------------------------------------------------------
   squads/{id}: { name, sport, coachEmail, members[], memberNames{},
     season: { start, phases: [{ key, weeks, plan: [templateId × 7 أيام] }] },
     overrides: { 'YYYY-MM-DD': templateId } }
   squads/{id}/logs/{date}__{email}: اللي كل لاعب عمله في جلسة اليوم
   (التمارين اللي خلصها، العدات والوزن، المجهود ١-١٠، الدقايق، النبض والحرق
   لو معاه ساعة). الحمل = المجهود × الدقايق (sRPE)، ونسبة الحمل الحاد للمزمن
   (٧ أيام ÷ متوسط ٤ أسابيع) بتنبّه لو لاعب حمله زاد فجأة — ده بالظبط
   اللي بيقلل إصابات الإجهاد الزايد.
   كل لاعب بيفضل له برنامجه الشخصي كمان — الفريق حاجة زيادة مش بديل.
   ============================================================ */

const SQ_PHASES = ['off', 'pre', 'in', 'prevent'];

export let squadsCache = [];

let squadMyLog = null;

let squadSaveTimer = null;

export function sqScreen() { return document.getElementById('squad-screen'); }

export function sqIsCoach() { return !!readCurrentProviderEmail(); }

/*
 * الجهاز الفني: المدرب الرئيسي (coachEmail) هو صاحب القرار — هو بس اللي
 * بيعدّل البرنامج. المدربين والأخصائيين التانيين (staff) بيتابعوا ويسجّلوا
 * ويكتبوا ملاحظات ويتناقشوا، ولو عايزين تغيير بيبعتوا «اقتراح» والرئيسي
 * يوافق أو يرفض بدوسة
 */
export function sqRole(sq) {
  if (!sqIsCoach()) return 'player';
  const me = sqMe();
  if (!sq) return 'staff';
  if (sq.coachEmail === me || isFullAdminAccount()) return 'lead';
  return 'staff';
}

export function sqIsLead(sq) { return sqRole(sq || readSquadCurrent()) === 'lead'; }

/* المدرب الرئيسي، أو عضو جهاز فني سمح له الرئيسي يعدّل الخطة والجلسة */
export function sqCanEdit(sq) {
  const q = sq || readSquadCurrent();
  return sqIsLead(q) || (sqIsCoach() && ((q && q.staffEditors) || []).indexOf(sqMe()) !== -1);
}

function sqStaffEmails(sq) {
  return ((sq && sq.staff) || []).map(function (x) { return String(x.email || '').toLowerCase(); }).filter(Boolean);
}

export function sqMe() { return String(sqIsCoach() ? readCurrentProviderEmail() : readClientEmail() || '').toLowerCase(); }

function sqDateStamp(d) { return dateStamp(d || new Date()); }

function sqDaysBetween(a, b) {
  const x = new Date(a + 'T12:00:00'), y = new Date(b + 'T12:00:00');
  return Math.round((y - x) / 86400000);
}

/* المرحلة والأسبوع النهارده من بداية الموسم */
export function sqSeasonNow(sq, stamp) {
  const season = (sq && sq.season) || {};
  const phases = Array.isArray(season.phases) ? season.phases : [];
  if (!season.start || !phases.length) return null;
  const days = sqDaysBetween(season.start, stamp || todayStamp);
  if (days < 0) return { before: true, days: -days, phases: phases };
  const week = Math.floor(days / 7);
  let acc = 0;
  for (let i = 0; i < phases.length; i++) {
    const w = Math.max(1, Number(phases[i].weeks) || 1);
    if (week < acc + w) return { index: i, phase: phases[i], week: week - acc + 1, weeks: w, totalWeek: week + 1, totalWeeks: phases.reduce(function (s, p) { return s + Math.max(1, Number(p.weeks) || 1); }, 0), phases: phases };
    acc += w;
  }
  return { after: true, phases: phases, totalWeeks: acc };
}

function sqDayIndex(stamp) {
  const d = new Date((stamp || todayStamp) + 'T12:00:00');
  return (d.getDay() + 1) % 7;
}

/* جلسة يوم معيّن: تبديل المدرب لليوم ده، وإلا خطة المرحلة */
function sqSessionTemplateId(sq, stamp) {
  const key = stamp || todayStamp;
  if (sq.overrides && sq.overrides[key] !== undefined) return sq.overrides[key] || '';
  const now = sqSeasonNow(sq, key);
  if (!now || now.before || now.after) return '';
  const plan = Array.isArray(now.phase.plan) ? now.phase.plan : [];
  return plan[sqDayIndex(key)] || '';
}

/* جلسات اليوم (لحد 3): الجلسة الأولى = plan القديم، والتانية والتالتة = plan2 / plan3.
   اسم الجلسة ووقتها اختياريين في phase.slotInfo[يوم][رقم] = {k:'am|pm|night', t:'HH:MM'}.
   لو المدرب بدّل اليوم (overrides) التبديل بيحل محل اليوم كله = جلسة واحدة. */
const SQ_SLOT_KEYS = ['am', 'pm', 'night'];

function sqSlotName(k) {
  return k === 'pm' ? sqL('بعد العصر', 'Afternoon') : k === 'night' ? sqL('ليلي', 'Evening') : sqL('صباحي', 'Morning');
}

export function sqSessionsFor(sq, stamp) {
  const key = stamp || todayStamp;
  const out = [];
  function push(slot, id, info) {
    const k = SQ_SLOT_KEYS.indexOf(info && info.k) !== -1 ? info.k : SQ_SLOT_KEYS[slot - 1];
    const tm = info && /^\d{1,2}:\d{2}$/.test(info.t || '') ? info.t : '';
    out.push({ slot: slot, key: k, label: sqSlotName(k), time: tm, tplId: id, tpl: sqTplFor(sq, id) });
  }
  if (sq.overrides && sq.overrides[key] !== undefined) {
    const o = sq.overrides[key] || '';
    if (o) push(1, o, null);
    return out;
  }
  const now = sqSeasonNow(sq, key);
  if (!now || now.before || now.after) return out;
  const ph = now.phase, d = sqDayIndex(key);
  const infos = (Array.isArray(ph.slotInfo) && ph.slotInfo[d]) || {};
  [[1, ph.plan], [2, ph.plan2], [3, ph.plan3]].forEach(function (pair) {
    const id = Array.isArray(pair[1]) ? (pair[1][d] || '') : '';
    if (id) push(pair[0], id, infos[pair[0]]);
  });
  return out;
}

/* تمارين كل جلسات اليوم في قايمة واحدة، كل تمرين عليه علامة جلسته (لعنوان القسم) */
function sqSessionsItems(list) {
  const out = [];
  list.forEach(function (s) {
    sqTemplateItems(s.tpl).forEach(function (it) { it.sess = { n: s.slot, label: s.label, time: s.time, title: templateTitle(s.tpl) }; out.push(it); });
  });
  return out;
}

/* عنوان جلسة اليوم في القوايم: برنامج واحد، أو أسماء الجلسات متجمعة */
function sqTodayTitle(sq) {
  const list = sqSessionsFor(sq);
  if (!list.length) return '';
  return list.map(function (s) { return templateTitle(s.tpl); }).join(' + ');
}

function sqSessHead(it, prev) {
  if (!it || !it.sess || (prev && prev.sess && prev.sess.n === it.sess.n)) return null;
  const h = document.createElement('div');
  h.className = 'sq-sess-head';
  const nm = document.createElement('b'); nm.textContent = it.sess.label;
  h.appendChild(nm);
  if (it.sess.time) { const tm = document.createElement('span'); tm.className = 'sq-sess-time'; tm.textContent = it.sess.time; h.appendChild(tm); }
  if (it.sess.title) { const tt = document.createElement('span'); tt.className = 'sq-sess-title'; tt.textContent = it.sess.title; h.appendChild(tt); }
  return h;
}

export function sqTemplateItems(tpl) {
  const out = [];
  if (!tpl) return out;
  SECTION_KEYS.forEach(function (sec) {
    (tpl.sections[sec] || []).forEach(function (src) {
      /* libId لو موجود: بنحلّه بالـid، ولو مش موجود بنجرّبه على alias صريح.
         مفيش مطابقة بالاسم التقريبي لحاجة ليها libId — عشان مانجيبش تمرين غلط.
         البرامج اللي مالهاش libId أصلاً (sports.js) بتفضل على مطابقة الاسم. */
      const entry = src.libId
        ? (libraryEntryById(src.libId) || libraryEntryById(TEMPLATE_LIB_ALIAS[src.libId] || '') || null)
        : matchLibraryExercise(src.en || src.name);
      if (entry) prepLibEntry(entry);
      out.push({
        sec: sec,
        libId: entry ? entry.id : '',
        name: entry ? exerciseLibName(entry) : (src.name || src.en || ''),
        media: entry ? libMediaUrl(entry) : '',
        sets: src.sets || 1,
        reps: src.reps || '',
        rest: src.rest || '',
        rpe: src.rpe || ''
      });
    });
  });
  return out;
}

/* برنامج اليوم: يوم مكتوب بإيد المدرب جوه الموسم (season.custom) أو برنامج جاهز */
function sqTplFor(sq, id) {
  if (!id) return null;
  const c = sq && sq.season && sq.season.custom && sq.season.custom[id];
  return c || templateById(id);
}

export function sqPhaseName(key) { return t('sq_phase_' + (SQ_PHASES.indexOf(key) === -1 ? 'off' : key)); }

/* البرامج اللي تنفع للفريق: رياضته + أنواع التدريب + برامجي */
function sqTemplateChoices(sq) {
  return templateSectionsForSport(sq.sport || '').concat([{ label: t('my_templates_group'), list: (getMyTemplates() || []).filter(isMyTemplate) }]);
}

function sqTemplateSelect(sq, value, planLabel) {
  const sel = document.createElement('select');
  if (planLabel) {
    const po = document.createElement('option');
    po.value = '__plan'; po.textContent = planLabel;
    sel.appendChild(po);
  }
  const rest = document.createElement('option');
  rest.value = ''; rest.textContent = t('sq_rest_day');
  sel.appendChild(rest);
  const cd = value && sq && sq.season && sq.season.custom && sq.season.custom[value];
  if (cd) {
    const co = document.createElement('option');
    co.value = value; co.textContent = '✎ ' + (templateTitle(cd) || sqL('يوم من عندي', 'My own day'));
    sel.appendChild(co);
  }
  sqTemplateChoices(sq).forEach(function (sec) {
    if (!sec.list.length) return;
    const g = document.createElement('optgroup');
    g.label = sec.label;
    sec.list.forEach(function (tpl) {
      const o = document.createElement('option');
      o.value = tpl.id; o.textContent = templateTitle(tpl);
      g.appendChild(o);
    });
    sel.appendChild(g);
  });
  sel.value = value || '';
  return sel;
}

/* ---------- الحمل التدريبي ---------- */
export function sqLoadStats(logs, email, stamp) {
  const today = stamp || todayStamp;
  const mine = logs.filter(function (l) { return l.email === email && l.date <= today; });
  const sum = function (from, to) {
    return mine.filter(function (l) { const d = sqDaysBetween(l.date, today); return d >= from && d <= to; })
      .reduce(function (s, l) { return s + (Number(l.load) || 0); }, 0);
  };
  const acute = sum(0, 6);
  const chronic = sum(0, 27) / 4;
  const acwr = chronic > 0 ? acute / chronic : null;
  const sessions28 = mine.filter(function (l) { return sqDaysBetween(l.date, today) <= 27 && l.doneCount > 0; }).length;
  let flag = 'ok';
  if (acwr !== null && acwr > 1.5) flag = 'high';
  else if (acwr !== null && acwr < 0.8 && chronic > 0) flag = 'low';
  return { acute: Math.round(acute), chronic: Math.round(chronic), acwr: acwr, flag: flag, sessions28: sessions28 };
}

function sqWeeklyLoads(logs, email, weeks) {
  const out = [];
  for (let w = weeks - 1; w >= 0; w--) {
    const load = logs.filter(function (l) {
      const d = sqDaysBetween(l.date, todayStamp);
      return l.email === email && d >= w * 7 && d <= w * 7 + 6;
    }).reduce(function (s, l) { return s + (Number(l.load) || 0); }, 0);
    out.push(Math.round(load));
  }
  return out;
}

/* ---------- تحميل ---------- */
async function sqLoadMine() {
  const me = sqMe();
  if (!me) return [];
  try {
    /* الإدارة ترى كل الفرق، والمدرب يرى الفرق التي يقودها أو هو ضمن جهازها الفني فقط */
    let docs;
    if (!sqIsCoach()) {
      docs = (await getDocs(query(collection(db, 'squads'), where('members', 'array-contains', me)))).docs;
    } else if (isFullAdminAccount()) {
      docs = (await getDocs(collection(db, 'squads'))).docs;
    } else {
      const parts = await Promise.all([
        getDocs(query(collection(db, 'squads'), where('coachEmail', '==', me))).catch(function () { return { docs: [] }; }),
        getDocs(query(collection(db, 'squads'), where('staffEmails', 'array-contains', me))).catch(function () { return { docs: [] }; })
      ]);
      const seen = {};
      docs = [];
      parts.forEach(function (snap) { snap.docs.forEach(function (d) { if (!seen[d.id]) { seen[d.id] = true; docs.push(d); } }); });
    }
    squadsCache = docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); })
      .filter(function (sq) { return !sqIsCoach() || isFullAdminAccount() || sq.coachEmail === me || sqStaffEmails(sq).indexOf(me) !== -1; });
  } catch (error) { squadsCache = []; }
  return squadsCache;
}

export async function sqLoadTalk(id) {
  try {
    const snap = await getDocs(collection(db, 'squads', id, 'talk'));
    return snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); })
      .sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });
  } catch (error) { return []; }
}

export async function sqLoadLogs(id) {
  try {
    const snap = await getDocs(collection(db, 'squads', id, 'logs'));
    const logs = snap.docs.map(function (d) { return d.data(); });
    /* النسخة الخام قبل الدمج هي اللي بتقول إيه لسه متخزن مكشوف */
    if (sqIsCoach()) await sqMigratePrivate(setDoc, updateDoc, db, id, logs.map(function (l) { return Object.assign({}, l); }));
    return sqMergePrivate(logs, await sqLoadPrivate(db, id, sqMe(), sqIsCoach()));
  } catch (error) { return []; }
}

/* الجهاز الفني يقرأ الكل، واللاعب يقرأ مستنداته فقط (القواعد ترفض غير ذلك) */
export async function sqLoadReadiness(sq) {
  const me = sqMe();
  const asStaff = async function () {
    const r = await getDocs(collection(db, 'squads', sq.id, 'readiness'));
    const a = await getDocs(collection(db, 'squads', sq.id, 'availability'));
    const av = {};
    a.docs.forEach(function (d) { av[d.id] = d.data(); });
    return { ready: r.docs.map(function (d) { return d.data(); }), avail: av, staff: true };
  };
  const asPlayer = async function () {
    const out = { ready: [], avail: {}, staff: false };
    try {
      const r = await getDocs(query(collection(db, 'squads', sq.id, 'readiness'), where('email', '==', me)));
      out.ready = r.docs.map(function (d) { return d.data(); });
    } catch (e) { /* تجاهل */ }
    try {
      const a = await getDoc(doc(db, 'squads', sq.id, 'availability', me));
      if (a.exists()) out.avail[me] = a.data();
    } catch (e) { /* تجاهل */ }
    return out;
  };
  if (sqIsCoach()) { try { return await asStaff(); } catch (e) { /* ليس من الجهاز الفني لهذا الفريق */ } }
  return asPlayer();
}

/* نقل البيانات القديمة: كانت الحالة داخل وثيقة الفريق والاستبيان داخل سجلات logs،
   وكلاهما يقرؤه الزملاء. أول ما يفتح المدرب الفريق ننقلها للمسارات الخاصة ونحذف الأصل */
export async function sqMigrateReadiness(sq, logs) {
  if (!sqCanEdit(sq)) return;
  const old = sq.availability;
  if (old && typeof old === 'object' && Object.keys(old).length) {
    try {
      for (const email of Object.keys(old)) {
        if (!old[email] || getSquadAvail()[email]) continue;
        await setDoc(doc(db, 'squads', sq.id, 'availability', email), old[email]);
        getSquadAvail()[email] = old[email];
      }
      await updateDoc(doc(db, 'squads', sq.id), { availability: deleteField() });
      delete sq.availability;
    } catch (e) { console.warn('squad availability move:', e); }
  }
  for (const l of logs.filter(function (x) { return x && x.wellness && x.email && x.date; })) {
    try {
      const id = l.date + '__' + l.email;
      if (!getSquadReady().some(function (r) { return r.date === l.date && r.email === l.email; })) {
        const row = { date: l.date, email: l.email, wellness: l.wellness };
        await setDoc(doc(db, 'squads', sq.id, 'readiness', id), row);
        getSquadReady().push(row);
      }
      const rest = Object.keys(l).filter(function (k) { return ['date', 'email', 'wellness', 'name'].indexOf(k) === -1; });
      if (rest.length) await updateDoc(doc(db, 'squads', sq.id, 'logs', id), { wellness: deleteField() });
      else { await deleteDoc(doc(db, 'squads', sq.id, 'logs', id)); l.__moved = true; }
      delete l.wellness;
    } catch (e) { console.warn('squad wellness move:', e); }
  }
}

/* ---------- شاشة الفرق (المدرب) ---------- */
async function openSquads() {
  showScreen(document.getElementById('squads-screen'));
  const msg = document.getElementById('squads-msg');
  msg.textContent = t('loading');
  await sqLoadMine();
  msg.textContent = '';
  const canCreate = isFullCoachRole() || isFullAdminAccount();
  document.getElementById('sq-new-box').classList.toggle('hidden', !canCreate);
  renderSquadsList();
  if (canCreate) sqFillNewForm();
}

export function renderSquadsList() {
  const box = document.getElementById('squads-list');
  box.innerHTML = '';
  if (!squadsCache.length) {
    const p = document.createElement('p');
    p.className = 'hint-text';
    p.textContent = t((isFullCoachRole() || isFullAdminAccount()) ? 'sq_none' : 'sq_none_staff');
    box.appendChild(p);
    document.getElementById('sq-new-box').open = true;
    return;
  }
  squadsCache.forEach(function (sq) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'sq-item';
    const todayTitle = sqTodayTitle(sq);
    const now = sqSeasonNow(sq);
    b.innerHTML = '<span class="sq-item-name"></span><span class="sq-item-meta"></span>';
    b.querySelector('.sq-item-name').textContent = sq.name;
    b.querySelector('.sq-item-meta').textContent = [
      sqRole(sq) === 'staff' ? t('sq_you_staff') : '',
      sportName(sq.sport) || '',
      fill('sq_members_n', { n: (sq.members || []).length }),
      now && !now.before && !now.after ? sqPhaseName(now.phase.key) : '',
      todayTitle ? t('sq_today') + ': ' + todayTitle : t('sq_rest_day')
    ].filter(Boolean).join(' · ');
    b.addEventListener('click', function () { openSquad(sq.id, document.getElementById('squads-screen')); });
    box.appendChild(b);
  });
}

async function sqFillNewForm() {
  fillSportSelect(document.getElementById('sq-sport'), true);
  const pick = document.getElementById('sq-members-pick');
  pick.innerHTML = '';
  try {
    const snap = await fetchMyClientDocs();
    filterMyClients(snap.docs).forEach(function (d) {
      const lab = document.createElement('label');
      lab.className = 'sq-pick-row';
      const cb = document.createElement('input');
      cb.type = 'checkbox'; cb.value = d.id; cb.setAttribute('data-name', d.data().name || d.id);
      lab.append(cb, document.createTextNode(' ' + (d.data().name || d.id)));
      pick.appendChild(lab);
    });
  } catch (error) { /* القايمة فاضية */ }
}

export function runSquads1() {
document.getElementById('open-squads-btn').addEventListener('click', openSquads);
document.getElementById('squads-back-btn').addEventListener('click', function () { showScreen(clientsScreen); });
document.getElementById('sq-create-btn').addEventListener('click', async function () {
  const msg = document.getElementById('squads-msg');
  const name = document.getElementById('sq-name').value.trim();
  const picked = Array.prototype.slice.call(document.querySelectorAll('#sq-members-pick input:checked'));
  if (!name) { msg.textContent = t('sq_need_name'); return; }
  const members = picked.map(function (cb) { return cb.value.toLowerCase(); });
  const memberNames = {};
  picked.forEach(function (cb) { memberNames[cb.value.toLowerCase()] = cb.getAttribute('data-name'); });
  const sport = document.getElementById('sq-sport').value || '';
  const id = 'sq_' + Date.now().toString(36);
  const start = sqDateStamp();
  const guess = function (phase) {
    const tpl = SPORT_TEMPLATES.filter(function (x) { return x.sport === sport && x.phase === phase; })[0];
    return tpl ? tpl.id : '';
  };
  /* خطة مبدئية من برامج الرياضة: ٣ أيام تمرين في الأسبوع، والمدرب يعدّل */
  const planFor = function (phase) {
    const main = guess(phase), prevent = guess('prevent') || main;
    return [main, '', prevent, '', main, '', ''];
  };
  try {
    await setDoc(doc(db, 'squads', id), {
      name: name, sport: sport, coachEmail: readCurrentProviderEmail(), members: members, memberNames: memberNames,
      coachName: String((readCurrentProviderData() && readCurrentProviderData().name) || ''), staff: [], staffEmails: [],
      season: { start: start, phases: [{ key: 'pre', weeks: 4, plan: planFor('pre') }, { key: 'in', weeks: 8, plan: planFor('in') }] },
      overrides: {}, createdAt: new Date().toISOString()
    });
    notify(members, 'squad_joined', { target: 'squad', about: id, aboutName: name, params: function () { return { name: name }; } });
    document.getElementById('sq-name').value = '';
    await sqLoadMine();
    renderSquadsList();
    openSquad(id, document.getElementById('squads-screen'));
  } catch (error) {
    msg.textContent = problemText(error);
  }
});
document.getElementById('squad-back-btn').addEventListener('click', function () {
  sqStopLive();
  if (getSquadReturn()) showScreen(getSquadReturn());
  else showScreen(sqIsCoach() ? clientsScreen : clientScreen);
  if (!sqIsCoach()) renderSquadHome();
});
}

/* ============ الحضور والتقييم ============
   بيتخزّن في نفس وثيقة اللوج: squads/{id}/logs/{date}__{email}
   attendance: 'present' | 'absent' | 'late'، absenceReason، coachRating (0-10)، coachNote، playerNote
   ============================================================ */
export const SQ_ABSENCE = [
  { id: 'permission', ar: 'إذن', en: 'Permission' },
  { id: 'sick', ar: 'مرض', en: 'Sick' },
  { id: 'injury', ar: 'إصابة', en: 'Injury' },
  { id: 'leave', ar: 'إجازة', en: 'Leave' },
  { id: 'travel', ar: 'سفر / مهمة', en: 'Travel / duty' },
  { id: 'none', ar: 'بدون عذر', en: 'No excuse' }
];

const SQ_COACH_FIELDS = ['attendance', 'absenceReason', 'coachRating', 'coachNote', 'excused'];

export function sqAbsenceName(id) { const a = SQ_ABSENCE.filter(function (x) { return x.id === id; })[0]; return a ? a[readLang()] : (id || ''); }

export function sqAttendanceTotals(email, days) {
  const logs = readSquadLogs().filter(function (l) {
    if (l.email !== email) return false;
    if (!days) return true;
    const a = daysAgo(l.date);
    return a !== null && a >= 0 && a < days;
  });
  const out = { present: 0, late: 0, absent: 0, byReason: {}, rated: 0, ratingSum: 0 };
  logs.forEach(function (l) {
    if (l.attendance === 'absent') { out.absent++; out.byReason[l.absenceReason || 'none'] = (out.byReason[l.absenceReason || 'none'] || 0) + 1; }
    else if (l.attendance === 'late') out.late++;
    else if (l.attendance === 'present' || (Number(l.doneCount) || 0) > 0) out.present++;
    if (Number(l.coachRating) > 0) { out.rated++; out.ratingSum += Number(l.coachRating); }
  });
  out.avgRating = out.rated ? Math.round(out.ratingSum / out.rated * 10) / 10 : null;
  out.scheduled = out.present + out.late + out.absent;
  out.pct = out.scheduled ? Math.round((out.present + out.late) / out.scheduled * 100) : null;
  return out;
}

/* ملخص حضور لاعب (يظهر في إنجازاتي) */
function sqAttendanceSummary(email) {
  const box = document.createElement('div');
  box.className = 'sq-comp';
  const h = document.createElement('h3');
  h.textContent = sqL('حضوري وتقييمي', 'My attendance & rating');
  box.appendChild(h);
  const tot = sqAttendanceTotals(email, 0);
  const line = document.createElement('p');
  line.textContent = sqL('حضرت ', 'Present ') + (tot.present + tot.late) + sqL(' وغبت ', ', absent ') + tot.absent + (tot.pct !== null ? ' (' + tot.pct + '%)' : '') + (tot.avgRating !== null ? sqL(' · متوسط تقييمك ', ' · Avg rating ') + tot.avgRating + '/10' : '');
  box.appendChild(line);
  const reasons = Object.keys(tot.byReason).map(function (k) { return sqAbsenceName(k) + ' ' + tot.byReason[k]; }).join(' · ');
  if (reasons) { const rp = document.createElement('p'); rp.className = 'hint-text'; rp.textContent = sqL('أسباب الغياب: ', 'Absence reasons: ') + reasons; box.appendChild(rp); }
  readSquadLogs().filter(function (l) { return l.email === email && l.coachNote; }).sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }).slice(0, 5).forEach(function (l) {
    const p = document.createElement('p');
    p.className = 'sq-comp-mem';
    p.textContent = l.date + ' — ' + l.coachNote + (Number(l.coachRating) ? ' (' + l.coachRating + '/10)' : '');
    box.appendChild(p);
  });
  return box;
}

/* ============ اختبارات الفريق: مسطرة + نتايج + ترتيب + طباعة ============
   squads/{id}.tests: [{ id, name, unit, better: 'high'|'low', min, max }]
   النتيجة بتتخزن في سجل اللاعب: logs/{date}__{email}.tests = { testId: value }
   ============================================================ */
const SQ_TEST_LEVELS = [
  { ar: 'ضعيف', en: 'Weak', color: '#ff5a5f' }, { ar: 'مقبول', en: 'Fair', color: '#ff9f43' }, { ar: 'جيد', en: 'Good', color: '#ffc94a' },
  { ar: 'جيد جداً', en: 'Very good', color: '#8ddb5c' }, { ar: 'ممتاز', en: 'Excellent', color: '#2ee07a' }
];

let sqPaintRun = null;

export function sqTests(sq) { return Array.isArray(sq && sq.tests) ? sq.tests : []; }

export function sqTestName(tt) { return pv(tt.name) || tt.id; }

function sqTestPos(tt, v) {
  const mn = Number(tt.min), mx = Number(tt.max);
  if (!(mx > mn)) return 0;
  let p = (Number(v) - mn) / (mx - mn);
  p = Math.max(0, Math.min(1, p));
  return tt.better === 'low' ? 1 - p : p;
}

export function sqTestLevel(tt, v) { return SQ_TEST_LEVELS[Math.min(4, Math.floor(sqTestPos(tt, v) * 5))]; }

export function sqTestBetter(tt, a, b) { return tt.better === 'low' ? a < b : a > b; }

/* كل نتايج اختبار: email → [{date, v}] بالترتيب الزمني */
export function sqTestResults(testId) {
  const out = {};
  readSquadLogs().forEach(function (l) {
    if (!l.tests || l.tests[testId] === undefined || l.tests[testId] === '' || l.tests[testId] === null) return;
    const v = Number(l.tests[testId]);
    if (!isFinite(v)) return;
    (out[l.email] = out[l.email] || []).push({ date: l.date, v: v });
  });
  Object.keys(out).forEach(function (e) { out[e].sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); }); });
  return out;
}

export function sqTestBoard(tt) {
  const res = sqTestResults(tt.id);
  const rows = Object.keys(res).filter(function (e) { return (readSquadCurrent().members || []).indexOf(e) !== -1; }).map(function (e) {
    const list = res[e];
    let best = list[0].v;
    list.forEach(function (x) { if (sqTestBetter(tt, x.v, best)) best = x.v; });
    const last = list[list.length - 1];
    const prev = list.length > 1 ? list[list.length - 2].v : null;
    return { email: e, best: best, last: last.v, lastDate: last.date, prev: prev, delta: prev === null ? null : Math.round((last.v - prev) * 100) / 100, n: list.length, pos: sqTestPos(tt, best) };
  }).sort(function (a, b) { return sqTestBetter(tt, a.best, b.best) ? -1 : (a.best === b.best ? 0 : 1); });
  rows.forEach(function (r, i) { r.rank = (i > 0 && rows[i - 1].best === r.best) ? rows[i - 1].rank : i + 1; });
  return rows;
}

export async function sqSaveTestsData(list) {
  const sq = readSquadCurrent();
  try {
    await setDoc(doc(db, 'squads', sq.id), { tests: list }, { merge: true });
    sq.tests = list;
    return true;
  } catch (error) {
    const m = document.getElementById('squad-msg');
    if (m) m.textContent = problemText(error);
    return false;
  }
}

export function sqRulerEl(tt, value) {
  const wrap = document.createElement('div');
  wrap.className = 'sq-ruler';
  SQ_TEST_LEVELS.forEach(function (lv) { const seg = document.createElement('i'); seg.style.background = lv.color; wrap.appendChild(seg); });
  if (value !== undefined && value !== null) {
    const pin = document.createElement('b');
    const pos = sqTestPos(tt, value);
    pin.style.insetInlineStart = (pos * 100) + '%';
    wrap.appendChild(pin);
  }
  return wrap;
}

export function sqBuildTestsDoc(kind) {
  const sq = readSquadCurrent();
  const tests = sqTests(sq);
  const ar = readLang() === 'ar';
  const nameOf = function (e) { return (sq.memberNames || {})[e] || e.split('@')[0]; };
  const members = (sq.members || []).slice();
  const doc = { title: sq.name + ' — ' + (kind === 'blank' ? sqL('ورقة تسجيل الاختبارات', 'Test score sheet') : sqL('نتائج الاختبارات', 'Test results')), lang: readLang(), filename: sq.name + '_tests_' + kind, blocks: [] };
  const b = doc.blocks;
  b.push({ t: 'h', level: 2, text: sqL('المسطرة', 'Rulers') });
  b.push({ t: 'table', head: [ar ? 'الاختبار' : 'Test', ar ? 'الوحدة' : 'Unit', ar ? 'الأحسن' : 'Better'].concat(SQ_TEST_LEVELS.map(function (l) { return l[readLang()]; })),
    rows: tests.map(function (x) {
      const r = function (n) { return Math.round(n * 100) / 100; };
      const cut = function (i) { const k = x.better === 'low' ? 4 - i : i; return r(x.min + (x.max - x.min) * k / 5) + ' – ' + r(x.min + (x.max - x.min) * (k + 1) / 5); };
      return [sqTestName(x), x.unit, x.better === 'low' ? (ar ? 'الأقل' : 'Lower') : (ar ? 'الأعلى' : 'Higher')].concat([0, 1, 2, 3, 4].map(cut));
    }),
    colors: tests.map(function () { return ['', '', ''].concat(SQ_TEST_LEVELS.map(function (l) { return l.color + '55'; })); }) });
  if (kind === 'blank') {
    b.push({ t: 'h', level: 2, text: sqL('ورقة التسجيل', 'Score sheet') });
    b.push({ t: 'table', head: ['#', ar ? 'اللاعب' : 'Player'].concat(tests.map(function (x) { return sqTestName(x) + ' (' + x.unit + ')'; })).concat([ar ? 'ملاحظات' : 'Notes']),
      rows: members.map(function (e, i) { return [i + 1, nameOf(e)].concat(tests.map(function () { return ' '; })).concat([' ']); }) });
    return doc;
  }
  const totals = {};
  members.forEach(function (e) { totals[e] = { sum: 0, n: 0 }; });
  tests.forEach(function (x) {
    const rows = sqTestBoard(x);
    b.push({ t: 'h', level: 2, text: sqTestName(x) + ' (' + x.unit + ')' });
    if (rows.length > 1) b.push({ t: 'chart', kind: 'bars', title: sqTestName(x), labels: rows.map(function (r) { return nameOf(r.email); }), series: [{ name: x.unit, color: '#0b6b5c', colors: rows.map(function (r) { return sqTestLevel(x, r.best).color; }), values: rows.map(function (r) { return r.best; }) }], legend: SQ_TEST_LEVELS.map(function (l) { return { name: l[readLang()], color: l.color }; }) });
    b.push({ t: 'table', head: ['#', ar ? 'اللاعب' : 'Player', ar ? 'أفضل نتيجة' : 'Best', ar ? 'المستوى' : 'Level', ar ? 'آخر نتيجة' : 'Last', ar ? 'التغيّر' : 'Change', ar ? 'المحاولات' : 'Attempts'],
      rows: rows.map(function (r) { totals[r.email].sum += r.pos * 100; totals[r.email].n++; return [r.rank, nameOf(r.email), r.best, sqTestLevel(x, r.best)[readLang()], r.last, r.delta === null ? '—' : (r.delta > 0 ? '+' : '') + r.delta, r.n]; }),
      colors: rows.map(function (r) { return ['', '', '', sqTestLevel(x, r.best).color + '66', '', '', '']; }) });
  });
  const tot = members.map(function (e) { return { e: e, score: tests.length ? Math.round(totals[e].sum / tests.length) : 0, n: totals[e].n }; }).sort(function (a, c) { return c.score - a.score; });
  b.push({ t: 'h', level: 2, text: sqL('إجمالي النتايج', 'Overall results') });
  b.push({ t: 'table', head: ['#', ar ? 'اللاعب' : 'Player', ar ? 'الدرجة (من 100)' : 'Score (of 100)', ar ? 'عدد الاختبارات' : 'Tests done'], rows: tot.map(function (x, i) { return [i + 1, nameOf(x.e), x.score, x.n + ' / ' + tests.length]; }) });
  b.push({ t: 'p', text: ar ? 'الدرجة = متوسط موضع أفضل نتيجة للاعب على مقياس كل اختبار (0 = أضعف المقياس، 100 = أقواه)، والاختبار الذي لم يُجرَ يُحسب صفرًا.' : 'Score = average position of the player\'s best result on each test ruler (0 = weakest end, 100 = best end) A missed test counts as 0.' });
  return doc;
}

/* ---------- النهارده: الجلسة + اللوحة اللايف ---------- */
export function renderSquadToday(pane) {
  const sq = readSquadCurrent();
  if (!sqIsCoach() && !sqCanSeeProgram(sq, sqMe())) {
    const lock = document.createElement('p');
    lock.className = 'hint-text';
    lock.textContent = sqL('لم يفعّل المدرب البرنامج لك بعد. سيظهر بمجرد أن يسمح لك.', 'The coach has not shared the program with you yet.');
    pane.appendChild(lock);
    return;
  }
  /* فيه مخطط موسمي؟ جلسة النهارده بتيجي منه (إلا لو المدرب غيّرها النهارده ببرنامج) */
  const planLoc = readSquadPlan() ? planLocate(readSquadPlan()) : null;
  const usePlan = !!(planLoc && planLoc.entry && (sq.overrides || {})[todayStamp] === undefined);
  const planSess = usePlan ? planLoc.session : null;
  const tplId = usePlan ? '' : sqSessionTemplateId(sq);
  const tpl = sqTplFor(sq, tplId);
  const todaySess = usePlan ? [] : sqSessionsFor(sq);
  const hasPlanToday = !!(planLoc && planLoc.entry);
  const planOptLabel = hasPlanToday
    ? (readLang() === 'ar' ? 'حسب خطة الموسم: ' : 'Season plan: ') + (planLoc.session ? (pv(planLoc.session.title) || t('plan_session')) : t('sq_rest_day'))
    : '';
  /* شاشة 277: للاعب صورة وملخص حضوره وحمله قبل وحدة اليوم */
  if (!sqIsCoach()) {
    const me = sqMe();
    const tot = sqAttendanceTotals(me, 0);
    const all = tot.present + tot.late + tot.absent;
    const since = Date.now() - 7 * 864e5;
    const load = readSquadLogs().filter(function (l) { return l.email === me && new Date(l.date).getTime() >= since; }).reduce(function (a, l) { return a + (Number(l.load) || 0); }, 0);
    const fem = document.body.dataset.adamSex === 'f';
    const hero = document.createElement('div');
    hero.className = 'sq-me-hero';
    const img = document.createElement('img'); img.alt = ''; img.src = fem ? 'assets/c/prg-team-f.webp' : 'assets/c/lib-g-team.webp';
    hero.appendChild(img);
    pane.appendChild(hero);
    const st = document.createElement('div');
    st.className = 'sq-att-sum';
    [[all ? Math.round((tot.present + tot.late) * 100 / all) + '%' : '—', sqL('حضورك', 'Attendance'), true], [String(tot.present + tot.late), sqL('وحدات حضرتها', 'Sessions')], [load ? String(load) : '—', sqL('حمل الأسبوع', 'Week load')]].forEach(function (x) {
      const d = document.createElement('div'); if (x[2]) d.className = 'hi';
      const b = document.createElement('b'); b.textContent = x[0];
      const sm = document.createElement('small'); sm.textContent = x[1];
      d.append(b, sm); st.appendChild(d);
    });
    pane.appendChild(st);
  }
  const head = document.createElement('div');
  head.className = 'sq-today-head';
  const title = document.createElement('strong');
  title.textContent = planSess ? (pv(planSess.title) || t('plan_session')) : (todaySess.length > 1 ? sqL('اليوم ' + todaySess.length + ' جلسات', todaySess.length + ' sessions today') : (tpl ? templateTitle(tpl) : t('sq_rest_day')));
  head.appendChild(title);
  if (usePlan) {
    const e = planLoc.entry;
    const ctxLine = document.createElement('p');
    ctxLine.className = 'sq-plan-ctx';
    const lv = planLoadLevel(e.week.load);
    ctxLine.textContent = fill('plan_now_line', { w: e.n + 1, n: planLoc.total, period: planPeriodType(e.period.type)[readLang()], block: pv(e.block.name) || fill('plan_block_n', { n: e.bi + 1 }) }) + ' · ' + t('plan_f_load') + ' ' + e.week.load + '/10 (' + lv[readLang()] + ')';
    head.appendChild(ctxLine);
    const goalTxt = planSess ? pv(planSess.goal) : (pv(e.block.goal) || pv(e.period.goal));
    if (goalTxt) {
      const g = document.createElement('p');
      g.className = 'hint-text';
      g.textContent = t('plan_f_session_goal') + ': ' + goalTxt;
      head.appendChild(g);
    }
    const comps = (planSess && planSess.components && planSess.components.length) ? planSess.components : (e.block.components || []);
    if (comps.length) {
      const cr = document.createElement('div');
      cr.className = 'plan-chips';
      comps.slice(0, 5).forEach(function (c) { const sp = document.createElement('span'); sp.className = 'plan-chip on'; sp.textContent = planCompName(c); cr.appendChild(sp); });
      head.appendChild(cr);
    }
  }
  if (tpl && tpl.note) {
    const note = document.createElement('p');
    note.className = 'hint-text';
    note.textContent = tpl.note[readLang()] || tpl.note.ar || '';
    head.appendChild(note);
  }
  pane.appendChild(head);

  if (todaySess.length > 1 && sqIsCoach()) {
    const mh = document.createElement('p');
    mh.className = 'hint-text';
    mh.textContent = sqL('اليوم فيه ' + todaySess.length + ' جلسات. التبديل بالأسفل يحل محل اليوم كله (جلسة واحدة).', 'Today has ' + todaySess.length + ' sessions. Changing below replaces the whole day (one session).');
    pane.appendChild(mh);
  }
  if (sqIsCoach() && !sqCanEdit(sq)) {
    /* المساعد مايغيّرش — بيقترح، والرئيسي يوافق */
    const row = document.createElement('div');
    row.className = 'sq-override';
    const lab = document.createElement('span');
    lab.textContent = t('sq_suggest_today');
    const curVal = usePlan ? '__plan' : (tplId || '');
    const sel = sqTemplateSelect(sq, curVal === '__plan' ? '__plan' : tplId, planOptLabel);
    sel.addEventListener('change', async function () {
      if (sel.value === curVal) return;
      const tplNew = (sel.value && sel.value !== '__plan') ? templateById(sel.value) : null;
      await sqPostTalk({
        kind: 'suggest', text: t('sq_suggest_auto'),
        change: { date: todayStamp, tpl: sel.value, tplName: sel.value === '__plan' ? planOptLabel : (tplNew ? templateTitle(tplNew) : t('sq_rest_day')) }
      });
      sel.value = curVal;
      document.getElementById('squad-msg').textContent = t('sq_suggest_sent');
    });
    row.append(lab, sel);
    pane.appendChild(row);
  }
  if (sqIsCoach() && sqCanEdit(sq)) {
    const row = document.createElement('div');
    row.className = 'sq-override';
    const lab = document.createElement('span');
    lab.textContent = t('sq_change_today');
    const sel = sqTemplateSelect(sq, usePlan ? '__plan' : tplId, planOptLabel);
    sel.addEventListener('change', async function () {
      const overrides = Object.assign({}, sq.overrides || {});
      if (sel.value === '__plan') {
        delete overrides[todayStamp];
        await setDoc(doc(db, 'squads', sq.id), { overrides: { [todayStamp]: deleteField() } }, { merge: true });
      } else {
        if (hasPlanToday && !window.confirm(readLang() === 'ar' ? 'سيبدّل هذا جلسة اليوم فقط (دون تغيير خطة الموسم). هل تكمل؟' : 'This replaces only today\'s session (the season plan stays unchanged). Continue?')) { sel.value = usePlan ? '__plan' : (tplId || ''); return; }
        overrides[todayStamp] = sel.value;
        await setDoc(doc(db, 'squads', sq.id), { overrides: overrides }, { merge: true });
      }
      sq.overrides = overrides;
      notify(sq.members || [], 'squad_session', { target: 'squad', about: sq.id, aboutName: sq.name, params: function () { return { name: sq.name }; } });
      renderSquad();
    });
    row.append(lab, sel);
    pane.appendChild(row);
  }

  const items = planSess ? planSessionItems(planSess) : (todaySess.length > 1 ? sqSessionsItems(todaySess) : (tpl ? sqTemplateItems(tpl) : []));
  if (window.adamSquadPro) window.adamSquadPro.todayExtra(pane);
  if (!sqIsCoach() && items.length) pane.appendChild(sqMyLogForm(items));
  if (!sqIsCoach()) {
    const injB = document.createElement('button');
    injB.type = 'button'; injB.className = 'sq-injury-btn';
    injB.textContent = sqL('بلّغ عن إصابة', 'Report an injury');
    injB.addEventListener('click', function () { openInjuryFromSquad(sq); });
    pane.appendChild(injB);
  }
  else if (items.length) pane.appendChild(sqItemsPreview(items));

  const board = document.createElement('div');
  board.id = 'sq-board';
  board.className = 'sq-board';
  pane.appendChild(board);
  renderSquadBoard();
}

/* عنوان المجموعة (سوبر سيت / دايرة / محطات) فوق أول تمرين فيها */
function sqGroupHead(it, prev) {
  if (!it || !it.grp || (prev && prev.grp === it.grp)) return null;
  const h = document.createElement('div');
  h.className = 'sq-grp-head';
  h.textContent = it.gsum || it.grp;
  return h;
}

/* دوس على صورة التمرين → تتكبّر */
function sqOpenMedia(src, title, line) {
  const old = document.getElementById('sq-lb'); if (old) old.remove();
  const lb = document.createElement('div');
  lb.id = 'sq-lb'; lb.className = 'sq-lb';
  lb.setAttribute('role', 'dialog');
  const box = document.createElement('div'); box.className = 'sq-lb-box';
  const im = document.createElement('img'); im.src = src; im.alt = title || '';
  const cap = document.createElement('div'); cap.className = 'sq-lb-cap'; cap.textContent = [title, line].filter(Boolean).join(' — ');
  const x = document.createElement('button'); x.type = 'button'; x.className = 'sq-lb-x'; x.textContent = '✕'; x.setAttribute('aria-label', sqL('إغلاق', 'Close'));
  box.append(x, im, cap); lb.appendChild(box);
  const close = function () { lb.remove(); };
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target === x) close(); });
  document.body.appendChild(lb);
}

/* يفتح شيت التمرين (شرح وصور) من مكتبة التمارين قبل ما اللاعب يبدأ */
async function sqSeeExercise(libId) {
  try { await ensureExtraLibrary(); } catch (err) { /* نكمّل */ }
  const ex = libraryEntryById(libId);
  if (ex) openExerciseSheet(ex);
}

function sqSeeBtn(it) {
  if (!it || !it.libId) return null;
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'sq-see';
  b.textContent = sqL('▶ اعرض التمرين', '▶ See exercise');
  b.addEventListener('click', function (e) { e.stopPropagation(); sqSeeExercise(it.libId); });
  return b;
}

function sqMediaImg(it) {
  const img = document.createElement('img');
  img.src = it.media; img.alt = ''; img.loading = 'lazy';
  img.className = 'sq-zoomable';
  img.addEventListener('click', function (e) { e.stopPropagation(); sqOpenMedia(it.media, it.name, it.line ? it.reps : ''); });
  return img;
}

function sqItemsPreview(items) {
  const ul = document.createElement('ul');
  ul.className = 'sq-items';
  items.forEach(function (it, ii) {
    const sh = sqSessHead(it, items[ii - 1]);
    if (sh) { const sl = document.createElement('li'); sl.className = 'sq-sess-li'; sl.appendChild(sh); ul.appendChild(sl); }
    const gh = sqGroupHead(it, items[ii - 1]);
    if (gh) { const gl = document.createElement('li'); gl.className = 'sq-grp-li'; gl.appendChild(gh); ul.appendChild(gl); }
    const li = document.createElement('li');
    if (it.grp) li.classList.add('in-grp');
    if (it.media) li.appendChild(sqMediaImg(it));
    const txt = document.createElement('span');
    txt.className = 'sq-prev-txt';
    if (it.line && it.chips && it.chips.length > 1) {
      /* نفس تقسيم شاشة اللاعب: اسم التمرين فوق، والتفاصيل شرائح بتلف على أكتر من سطر */
      const nmEl = document.createElement('div'); nmEl.className = 'sq-prev-name'; nmEl.textContent = it.name; txt.appendChild(nmEl);
      const cr = document.createElement('div'); cr.className = 'sq-chips sq-prev-chips';
      it.chips.forEach(function (c, ci) { const sp = document.createElement('span'); sp.className = 'sq-chip' + (ci === 0 ? ' main' : ''); sp.textContent = c; cr.appendChild(sp); });
      txt.appendChild(cr);
    } else {
      txt.textContent = it.name + ' — ' + (it.line ? it.reps : (it.sets + ' × ' + it.reps + (it.rest ? ' · ' + it.rest : '')));
    }
    li.appendChild(txt);
    const seeP = sqSeeBtn(it); if (seeP) txt.appendChild(seeP);
    if (it.purpose) { const pp = document.createElement('em'); pp.className = 'sq-item-purpose'; pp.textContent = t('plan_purpose') + ': ' + it.purpose; txt.appendChild(document.createElement('br')); txt.appendChild(pp); }
    ul.appendChild(li);
  });
  return ul;
}

/* فورم اللاعب: بيعلّم اللي خلصه (والفريق بيشوفه لايف) */
function sqMyLogForm(items) {
  const sq = readSquadCurrent();
  const me = sqMe();
  const existing = readSquadLogs().filter(function (l) { return l.email === me && l.date === todayStamp; })[0];
  squadMyLog = existing ? JSON.parse(JSON.stringify(existing)) : {
    email: me, name: readClientName() || me, date: todayStamp, items: items.map(function () { return { done: false, reps: '', load: '' }; }),
    rpe: '', minutes: '', hr: '', kcal: '', doneCount: 0, total: items.length, load: 0
  };
  if (!Array.isArray(squadMyLog.items) || squadMyLog.items.length !== items.length) {
    squadMyLog.items = items.map(function () { return { done: false, reps: '', load: '' }; });
  }
  /* سجل فيه استبيان الجاهزية فقط: نكمل حقوله الأساسية */
  if (!squadMyLog.total) squadMyLog.total = items.length;
  if (squadMyLog.doneCount === undefined) squadMyLog.doneCount = 0;
  if (!squadMyLog.name) squadMyLog.name = readClientName() || me;
  const box = document.createElement('div');
  box.className = 'sq-log';
  const runBar = document.createElement('div');
  runBar.className = 'sq-run';
  const runBtn = document.createElement('button');
  runBtn.type = 'button';
  const runInfo = document.createElement('span');
  const hmOf = function (iso) { const d = new Date(iso); return isNaN(d.getTime()) ? '' : d.toLocaleTimeString(readLang() === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { hour: '2-digit', minute: '2-digit' }); };
  sqPaintRun = function () {
    const lg = squadMyLog;
    if (!lg) return;
    if (!lg.startedAt) { runBtn.textContent = sqL('▶ بدأت التمرين', '▶ Start workout'); runBtn.className = 'sq-run-btn start'; runInfo.textContent = sqL('اضغط عند البدء ليُسجَّل حضورك ووقتك', 'Tap when you start so your attendance and time are logged'); }
    else if (!lg.finishedAt) { runBtn.textContent = sqL('■ أنهيت التمرين', '■ Finish workout'); runBtn.className = 'sq-run-btn stop'; runInfo.textContent = sqL('بدأت ', 'Started ') + hmOf(lg.startedAt) + sqL(' — حضورك مسجّل وفي انتظار تأكيد المدرب', ' — attendance logged, awaiting coach confirmation'); }
    else { runBtn.textContent = sqL('↺ رجّع التمرين شغّال', '↺ Reopen'); runBtn.className = 'sq-run-btn done'; const mins = Math.max(1, Math.round((new Date(lg.finishedAt) - new Date(lg.startedAt)) / 60000)); runInfo.textContent = sqL('من ', 'From ') + hmOf(lg.startedAt) + sqL(' إلى ', ' to ') + hmOf(lg.finishedAt) + ' · ' + mins + sqL(' دقيقة', ' min'); }
  };
  runBtn.addEventListener('click', function () {
    const lg = squadMyLog;
    const now = new Date().toISOString();
    if (!lg.startedAt) lg.startedAt = now;
    else if (!lg.finishedAt) {
      lg.finishedAt = now;
      const mins = Math.max(1, Math.round((new Date(now) - new Date(lg.startedAt)) / 60000));
      if (!lg.minutes || lg.minutesAuto) { lg.minutes = String(Math.min(600, mins)); lg.minutesAuto = true; const mi = box.querySelector('.sq-session input'); if (mi) mi.value = lg.minutes; }
    } else lg.finishedAt = '';
    sqPaintRun();
    sqQueueSave(true);
  });
  runBar.append(runBtn, runInfo);
  box.appendChild(runBar);
  sqPaintRun();
  items.forEach(function (it, i) {
    const sh = sqSessHead(it, items[i - 1]);
    if (sh) box.appendChild(sh);
    const gh = sqGroupHead(it, items[i - 1]);
    if (gh) box.appendChild(gh);
    const row = document.createElement('div');
    row.className = 'sq-log-row' + (it.grp ? ' in-grp' : '') + (squadMyLog.items[i].done ? ' done' : '');
    if (it.media) row.appendChild(sqMediaImg(it));
    const main = document.createElement('div');
    main.className = 'sq-log-main';
    const nm = document.createElement('div');
    nm.className = 'sq-log-name';
    nm.textContent = it.name;
    const pres = document.createElement('div');
    pres.className = 'sq-log-pres';
    if (it.line && it.chips && it.chips.length > 1) {
      pres.classList.add('sq-chips');
      it.chips.forEach(function (c, ci) { const sp = document.createElement('span'); sp.className = 'sq-chip' + (ci === 0 ? ' main' : ''); sp.textContent = c; pres.appendChild(sp); });
    } else {
      pres.textContent = it.line ? it.reps : (it.sets + ' × ' + it.reps + (it.rest ? ' · ' + t('sq_rest') + ' ' + it.rest : '') + (it.rpe ? ' · RPE ' + it.rpe : ''));
    }
    const inputs = document.createElement('div');
    inputs.className = 'sq-log-inputs';
    const reps = document.createElement('input');
    reps.inputMode = 'numeric'; reps.placeholder = t('sq_reps_done'); reps.value = squadMyLog.items[i].reps || '';
    const load = document.createElement('input');
    load.inputMode = 'decimal'; load.placeholder = t('sq_load_kg'); load.value = squadMyLog.items[i].load || '';
    if (it.run) {
      /* جري/سباحة/زمن: مفيش «عدّات» ولا «وزن» — بنسجّل الزمن الفعلي والنبض في حقول لوحدها
         عشان مايدخلوش في حساب الحجم (عدّات × وزن) */
      reps.inputMode = 'text'; reps.placeholder = t('sq_time_done') + (it.target ? ' (' + t('plan_target') + ' ' + it.target + ')' : ''); reps.value = squadMyLog.items[i].time || '';
      load.inputMode = 'numeric'; load.placeholder = t('sq_hr_done'); load.value = squadMyLog.items[i].hr || '';
      reps.addEventListener('input', function () { squadMyLog.items[i].time = reps.value.trim(); sqQueueSave(); });
      load.addEventListener('input', function () { squadMyLog.items[i].hr = load.value.trim(); sqQueueSave(); });
    } else {
      reps.addEventListener('input', function () { squadMyLog.items[i].reps = reps.value.trim(); sqQueueSave(); });
      load.addEventListener('input', function () { squadMyLog.items[i].load = load.value.trim(); sqQueueSave(); });
    }
    inputs.append(reps, load);
    main.append(nm, pres);
    const seeB = sqSeeBtn(it); if (seeB) main.appendChild(seeB);
    if (it.purpose) {
      const pp = document.createElement('div');
      pp.className = 'sq-log-purpose';
      pp.textContent = t('plan_purpose') + ': ' + it.purpose;
      main.appendChild(pp);
    }
    main.appendChild(inputs);
    const check = document.createElement('button');
    check.type = 'button';
    check.className = 'sq-check' + (squadMyLog.items[i].done ? ' on' : '');
    check.setAttribute('aria-label', t('sq_mark_done'));
    check.innerHTML = glyph('check', '', squadMyLog.items[i].done ? 'var(--adam-green)' : '#94a3b8');
    check.addEventListener('click', function () {
      squadMyLog.items[i].done = !squadMyLog.items[i].done;
      squadMyLog.items[i].at = squadMyLog.items[i].done ? new Date().toISOString() : '';
      if (squadMyLog.items[i].done && !squadMyLog.startedAt) { squadMyLog.startedAt = squadMyLog.items[i].at; if (sqPaintRun) sqPaintRun(); }
      row.classList.toggle('done', squadMyLog.items[i].done);
      check.classList.toggle('on', squadMyLog.items[i].done);
      check.innerHTML = glyph('check', '', squadMyLog.items[i].done ? 'var(--adam-green)' : '#94a3b8');
      sqQueueSave(true);
    });
    row.append(main, check);
    box.appendChild(row);
  });
  const sess = document.createElement('div');
  sess.className = 'sq-session';
  const field = function (key, val, mode) {
    const lab = document.createElement('label');
    lab.className = 'sq-field';
    const span = document.createElement('span');
    span.textContent = t('sq_f_' + key);
    const input = document.createElement('input');
    input.inputMode = mode || 'numeric'; input.value = val || '';
    input.addEventListener('input', function () { squadMyLog[key] = input.value.trim(); if (key === 'minutes') squadMyLog.minutesAuto = false; sqQueueSave(); });
    lab.append(span, input);
    return lab;
  };
  sess.append(field('minutes', squadMyLog.minutes), field('rpe', squadMyLog.rpe), field('hr', squadMyLog.hr), field('kcal', squadMyLog.kcal));
  const hint = document.createElement('p');
  hint.className = 'hint-text';
  hint.textContent = t('sq_rpe_hint');
  const pnote = document.createElement('textarea');
  pnote.rows = 2; pnote.maxLength = 500;
  pnote.placeholder = sqL('ملاحظتك عن هذه الوحدة (إحساسك، ألم، تعب...)', 'Your note on this session (how it felt, pain, fatigue...)');
  pnote.value = squadMyLog.playerNote || '';
  pnote.addEventListener('input', function () { squadMyLog.playerNote = pnote.value.slice(0, 500); sqQueueSave(); });
  box.append(sess, hint, pnote);
  return box;
}

function sqQueueSave(now) {
  clearTimeout(squadSaveTimer);
  squadSaveTimer = setTimeout(sqSaveMyLog, now ? 50 : 700);
}

async function sqSaveMyLog() {
  if (!readSquadCurrent() || !squadMyLog) return;
  const log = squadMyLog;
  log.doneCount = log.items.filter(function (x) { return x.done; }).length;
  log.total = log.items.length;
  const rpe = Math.min(10, Math.max(0, Number(log.rpe) || 0));
  const minutes = Math.min(600, Math.max(0, Number(log.minutes) || 0));
  log.load = Math.round(rpe * minutes);
  log.repsTotal = log.items.reduce(function (s, x) { return s + (parseInt(x.reps, 10) || 0); }, 0);
  log.volume = Math.round(log.items.reduce(function (s, x) { return s + (parseInt(x.reps, 10) || 0) * (parseFloat(x.load) || 0); }, 0));
  log.updatedAt = new Date().toISOString();
  try {
    const payload = Object.assign({}, log);
    SQ_COACH_FIELDS.forEach(function (k) { delete payload[k]; });
    if (payload.coachOnly && (payload.total > 1 || payload.doneCount > 0)) payload.coachOnly = false;
    mirrorSquadLog(readClientEmail(), readSquadCurrent().id, log);
    await sqWriteLog(setDoc, db, readSquadCurrent().id, payload);
  } catch (error) {
    const msg = document.getElementById('squad-msg');
    if (msg) msg.textContent = problemText(error);
  }
}

export function renderSquadBoard() {
  const board = document.querySelector('#sq-board');
  if (!board || !readSquadCurrent()) return;
  const sq = readSquadCurrent();
  board.innerHTML = '';
  const h = document.createElement('div');
  h.className = 'sq-board-title';
  h.textContent = t('sq_board');
  board.appendChild(h);
  const todays = readSquadLogs().filter(function (l) { return l.date === todayStamp; });
  const members = (sq.members || []).slice();
  const rows = members.map(function (email) {
    const log = todays.filter(function (l) { return l.email === email; })[0];
    return { email: email, name: (sq.memberNames || {})[email] || (log && log.name) || email.split('@')[0], log: log };
  }).sort(function (a, b) {
    const pa = a.log ? a.log.doneCount / Math.max(1, a.log.total) : -1;
    const pb = b.log ? b.log.doneCount / Math.max(1, b.log.total) : -1;
    return pb - pa;
  });
  const started = rows.filter(function (r) { return r.log && r.log.doneCount > 0; }).length;
  const sum = document.createElement('div');
  sum.className = 'sq-board-sum';
  sum.textContent = fill('sq_board_sum', { a: started, n: rows.length });
  board.appendChild(sum);
  rows.forEach(function (r) {
    const row = document.createElement('div');
    const pct = r.log ? Math.round((r.log.doneCount / Math.max(1, r.log.total)) * 100) : 0;
    row.className = 'sq-row' + (r.email === sqMe() ? ' me' : '') + (pct >= 100 ? ' full' : '');
    const name = document.createElement('div');
    name.className = 'sq-row-name';
    name.textContent = r.name;
    const bar = document.createElement('div');
    bar.className = 'sq-row-bar';
    const fillEl = document.createElement('i');
    fillEl.style.width = pct + '%';
    bar.appendChild(fillEl);
    const meta = document.createElement('div');
    meta.className = 'sq-row-meta';
    if (!r.log || !r.log.doneCount) meta.textContent = t('sq_not_started');
    else {
      meta.textContent = [
        r.log.doneCount + '/' + r.log.total,
        r.log.repsTotal ? fill('sq_m_reps', { n: r.log.repsTotal }) : '',
        r.log.volume ? fill('sq_m_vol', { n: r.log.volume }) : '',
        r.log.minutes ? fill('sq_m_min', { n: r.log.minutes }) : '',
        r.log.rpe ? 'RPE ' + r.log.rpe : '',
        r.log.hr ? fill('sq_m_hr', { n: r.log.hr }) : '',
        r.log.kcal ? fill('sq_m_kcal', { n: r.log.kcal }) : ''
      ].filter(Boolean).join(' · ');
    }
    row.append(name, bar, meta);
    if (window.adamSquadPro && sqIsCoach()) { const chip = window.adamSquadPro.boardChip(r.email); if (chip) name.appendChild(chip); }
    board.appendChild(row);
  });
}

/* يوم في مرحلة الموسم: اختيار (أو يوم من عندك) + شوف التمارين تحته + تعديل وملاحظة */
/* اسم ووقت الجلسة (صباحي/بعد العصر/ليلي + ساعة اختيارية) */
function sqSlotMeta(ph, d, slot, lead, onRemove) {
  ph.slotInfo = Array.isArray(ph.slotInfo) && ph.slotInfo.length === 7 ? ph.slotInfo : [{}, {}, {}, {}, {}, {}, {}];
  const all = ph.slotInfo[d] = ph.slotInfo[d] || {};
  const info = all[slot] = all[slot] || {};
  const box = document.createElement('div');
  box.className = 'sq-slot-meta';
  const sel = document.createElement('select');
  SQ_SLOT_KEYS.forEach(function (k) { const o = document.createElement('option'); o.value = k; o.textContent = sqSlotName(k); sel.appendChild(o); });
  sel.value = SQ_SLOT_KEYS.indexOf(info.k) !== -1 ? info.k : SQ_SLOT_KEYS[slot - 1];
  sel.addEventListener('change', function () { info.k = sel.value; });
  const tm = document.createElement('input');
  tm.type = 'time'; tm.value = info.t || '';
  tm.title = sqL('الساعة (اختياري)', 'Time (optional)');
  tm.addEventListener('input', function () { info.t = tm.value; });
  box.append(sel, tm);
  if (slot > 1 && lead && onRemove) {
    const x = document.createElement('button');
    x.type = 'button'; x.className = 'link sq-del';
    x.textContent = sqL('✕ احذف الجلسة', '✕ Remove session');
    x.addEventListener('click', onRemove);
    box.appendChild(x);
  }
  return box;
}

function sqSeasonDay(sq, season, ph, d, dayName, lead, slot, showMeta, onRemove) {
  slot = slot || 1;
  season.custom = season.custom || {};
  ph.notes = Array.isArray(ph.notes) ? ph.notes : ['', '', '', '', '', '', ''];
  const pk = slot === 2 ? 'plan2' : slot === 3 ? 'plan3' : 'plan';
  if (!Array.isArray(ph[pk])) ph[pk] = ['', '', '', '', '', '', ''];
  const plan = ph[pk];
  const wrap = document.createElement('div');
  wrap.className = 'sq-day-wrap' + (slot > 1 ? ' sq-slot-extra' : '');
  const row = document.createElement('div');
  row.className = 'sq-day-row';
  const lab = document.createElement('span');
  lab.textContent = slot === 1 ? dayName : '↳ ' + sqL('جلسة ' + (slot === 2 ? 'ثانية' : 'ثالثة'), slot === 2 ? 'Session 2' : 'Session 3');
  const sel = sqTemplateSelect({ sport: sq.sport, season: season }, plan[d] || '');
  if (lead) {
    const co = document.createElement('option');
    co.value = '__custom'; co.textContent = sqL('✎ يوم من عندي…', '✎ My own day…');
    sel.insertBefore(co, sel.children[1] || null);
  }
  row.append(lab, sel);
  const view = document.createElement('button');
  view.type = 'button'; view.className = 'link sq-day-view';
  const panel = document.createElement('div');
  panel.className = 'sq-day-panel hidden';
  let open = false;
  const curTpl = function () { return plan[d] ? (season.custom[plan[d]] || templateById(plan[d])) : null; };
  const isCustom = function () { return !!(plan[d] && season.custom[plan[d]]); };
  const newId = function () { return 'cd_' + Date.now().toString(36) + d + slot; };
  const inp = function (type, val, ph2, on, cls) {
    const i = document.createElement('input');
    i.type = type; i.value = val == null ? '' : val; if (ph2) i.placeholder = ph2; if (cls) i.className = cls;
    i.addEventListener('input', function () { on(i.value); });
    return i;
  };
  const paintView = function () {
    view.textContent = (open ? '▲ ' : '▶ ') + sqL('اعرض التمارين', 'See exercises');
    view.style.display = plan[d] ? '' : 'none';
  };
  const paintPanel = function () {
    panel.innerHTML = '';
    panel.classList.toggle('hidden', !open);
    if (!open) return;
    const tpl = curTpl();
    if (!tpl) { return; }
    const items = sqTemplateItems(tpl);
    if (!isCustom() || !lead) {
      panel.appendChild(items.length ? sqItemsPreview(items) : Object.assign(document.createElement('p'), { className: 'hint-text', textContent: sqL('لا توجد تمارين في هذا اليوم.', 'No exercises in this day.') }));
    }
    if (slot === 1 && ph.notes[d] && (!lead)) {
      panel.appendChild(Object.assign(document.createElement('p'), { className: 'hint-text', textContent: '📝 ' + ph.notes[d] }));
    }
    if (!lead) return;
    if (!isCustom()) {
      const ed = document.createElement('button');
      ed.type = 'button'; ed.className = 'secondary sq-day-edit';
      ed.textContent = sqL('✎ عدّل هذا اليوم (نسخة لك، والأصل لا يتغيّر)', '✎ Edit this day (your own copy)');
      ed.addEventListener('click', function () {
        const id = newId();
        const secs = {};
        sqTemplateItems(tpl).forEach(function (it) {
          (secs[it.sec] = secs[it.sec] || []).push({ name: it.name, libId: it.libId || '', sets: it.sets, reps: it.reps, rest: it.rest, rpe: it.rpe });
        });
        const title = templateTitle(tpl);
        season.custom[id] = { id: id, custom: true, ar: title, en: title, sections: secs };
        plan[d] = id;
        refreshSel();
      });
      panel.appendChild(ed);
    } else {
      const c = season.custom[plan[d]];
      c.sections = c.sections || {};
      panel.appendChild(inp('text', templateTitle(c), sqL('اسم اليوم (مثلاً: قوة رجلين)', 'Day name (e.g. Leg strength)'), function (v) {
        c.ar = v; c.en = v;
        const o = sel.querySelector('option[value="' + plan[d] + '"]'); if (o) o.textContent = '✎ ' + (v || sqL('يوم من عندي', 'My own day'));
      }, 'sq-day-title'));
      panel.appendChild(Object.assign(document.createElement('p'), { className: 'hint-text', textContent: sqL('كل تمرين: الاسم، وتحته المجموعات · التكرار · الراحة', 'Each exercise: name, then sets · reps · rest') }));
      SECTION_KEYS.forEach(function (sk) {
        const list = c.sections[sk] = c.sections[sk] || [];
        const hasAny = list.length > 0;
        const h = document.createElement('div');
        h.className = 'sq-day-sec';
        h.textContent = t('sec_' + sk);
        if (!hasAny && sk !== 'main') { h.classList.add('quiet'); }
        panel.appendChild(h);
        list.forEach(function (src, si) {
          const r = document.createElement('div');
          r.className = 'sq-day-ex';
          r.appendChild(inp('text', src.name || src.en || '', sqL('اسم التمرين', 'Exercise'), function (v) { src.name = v; src.en = ''; src.libId = ''; }, 'ex-name'));
          r.appendChild(inp('number', src.sets, sqL('مجموعات', 'Sets'), function (v) { src.sets = Math.max(1, parseInt(v, 10) || 1); }, 'ex-n'));
          r.appendChild(inp('text', src.reps, sqL('تكرار', 'Reps'), function (v) { src.reps = v; }, 'ex-n'));
          r.appendChild(inp('text', src.rest, sqL('راحة', 'Rest'), function (v) { src.rest = v; }, 'ex-n'));
          const x = document.createElement('button');
          x.type = 'button'; x.className = 'link sq-del'; x.textContent = '✕';
          x.addEventListener('click', function () { list.splice(si, 1); paintPanel(); });
          r.appendChild(x);
          panel.appendChild(r);
        });
        const add = document.createElement('button');
        add.type = 'button'; add.className = 'link';
        add.textContent = sqL('+ أضف تمرين', '+ Add exercise');
        add.addEventListener('click', function () { list.push({ name: '', sets: 3, reps: '10', rest: '' }); paintPanel(); });
        panel.appendChild(add);
      });
    }
    if (slot === 1) panel.appendChild(inp('text', ph.notes[d] || '', sqL('ملاحظة على اليوم (اختياري)', 'Day note (optional)'), function (v) { ph.notes[d] = v; }, 'sq-day-note'));
  };
  const refreshSel = function () {
    const nsel = sqTemplateSelect({ sport: sq.sport, season: season }, plan[d] || '');
    if (lead) {
      const co = document.createElement('option');
      co.value = '__custom'; co.textContent = sqL('✎ يوم من عندي…', '✎ My own day…');
      nsel.insertBefore(co, nsel.children[1] || null);
    }
    nsel.addEventListener('change', onSel);
    row.replaceChild(nsel, sel0.el);
    sel0.el = nsel;
    nsel.disabled = !lead;
    paintView(); paintPanel();
  };
  const sel0 = { el: sel };
  const onSel = function () {
    const v = sel0.el.value;
    if (v === '__custom') {
      const id = newId();
      season.custom[id] = { id: id, custom: true, ar: '', en: '', sections: { main: [{ name: '', sets: 3, reps: '10', rest: '' }] } };
      plan[d] = id; open = true;
      refreshSel();
      return;
    }
    plan[d] = v;
    paintView(); paintPanel();
  };
  sel.addEventListener('change', onSel);
  view.addEventListener('click', function () { open = !open; paintView(); paintPanel(); });
  paintView();
  if (showMeta) wrap.appendChild(sqSlotMeta(ph, d, slot, lead, onRemove));
  wrap.append(row, view, panel);
  return wrap;
}

/* يوم كامل: الجلسة الأولى + لحد جلستين زيادة */
function sqSeasonDayBlock(sq, season, ph, d, dayName, lead, key, extraOpen, redraw) {
  const block = document.createElement('div');
  block.className = 'sq-day-block';
  const arrOf = function (slot) { return slot === 2 ? ph.plan2 : ph.plan3; };
  const shown = function (slot) { const a = arrOf(slot); return !!(extraOpen[key + '-' + d + '-' + slot] || (Array.isArray(a) && a[d])); };
  const multi = shown(2) || shown(3);
  block.appendChild(sqSeasonDay(sq, season, ph, d, dayName, lead, 1, multi));
  [2, 3].forEach(function (slot) {
    if (!shown(slot)) return;
    block.appendChild(sqSeasonDay(sq, season, ph, d, dayName, lead, slot, true, function () {
      const a = arrOf(slot); if (Array.isArray(a)) a[d] = '';
      delete extraOpen[key + '-' + d + '-' + slot];
      redraw();
    }));
  });
  if (lead) {
    const next = !shown(2) ? 2 : !shown(3) ? 3 : 0;
    if (next) {
      const add = document.createElement('button');
      add.type = 'button'; add.className = 'link sq-add-slot';
      add.textContent = next === 2 ? sqL('+ جلسة ثانية في هذا اليوم', '+ Second session this day') : sqL('+ جلسة تالتة', '+ Third session');
      add.addEventListener('click', function () { extraOpen[key + '-' + d + '-' + next] = true; redraw(); });
      block.appendChild(add);
    }
  }
  return block;
}

/* ---------- الموسم (المدرب) ---------- */
export function renderSquadSeasonEditor(pane) {
  const sq = readSquadCurrent();
  const lead = sqIsLead(sq);
  /* المخطط الموسمي التفصيلي: فترات وبلوكات وأسابيع وتمرينات بالتفصيل */
  const planBtn = document.createElement('button');
  planBtn.type = 'button';
  planBtn.className = 'sq-plan-btn';
  planBtn.textContent = readSquadPlan() ? t('plan_open_detailed') : t('plan_create_detailed');
  planBtn.addEventListener('click', function () {
    openPlan({ kind: 'squad', id: sq.id, name: sq.name, lead: lead || sqCanEdit(sq), leadEmail: sq.coachEmail, viewers: sqPlanViewers(sq), returnScreen: sqScreen(), sport: sq.sport || '' });
  });
  pane.appendChild(planBtn);
  if (readSquadPlan()) {
    const hint = document.createElement('p');
    hint.className = 'hint-text';
    hint.textContent = t('plan_squad_uses_plan');
    pane.appendChild(hint);
  }
  if (!lead && !sqCanEdit(sq)) {
    const note = document.createElement('p');
    note.className = 'sq-readonly';
    note.textContent = t('sq_readonly_note');
    pane.appendChild(note);
  }
  const season = JSON.parse(JSON.stringify(sq.season || { start: todayStamp, phases: [] }));
  const startLab = document.createElement('label');
  startLab.className = 'field-label';
  startLab.textContent = t('sq_season_start');
  const start = document.createElement('input');
  start.type = 'date'; start.value = season.start || todayStamp;
  pane.append(startLab, start);
  const list = document.createElement('div');
  list.className = 'sq-phases';
  pane.appendChild(list);
  const extraOpen = {};
  const draw = function () {
    list.innerHTML = '';
    season.phases.forEach(function (ph, i) {
      const card = document.createElement('div');
      card.className = 'sq-phase-card ph-' + ph.key;
      const top = document.createElement('div');
      top.className = 'sq-phase-top';
      const kind = document.createElement('select');
      SQ_PHASES.forEach(function (k) { const o = document.createElement('option'); o.value = k; o.textContent = sqPhaseName(k); kind.appendChild(o); });
      kind.value = ph.key;
      kind.addEventListener('change', function () { ph.key = kind.value; card.className = 'sq-phase-card ph-' + ph.key; });
      const weeks = document.createElement('input');
      weeks.type = 'number'; weeks.min = '1'; weeks.max = '52'; weeks.value = ph.weeks || 4;
      weeks.addEventListener('input', function () { ph.weeks = Math.max(1, Math.min(52, parseInt(weeks.value, 10) || 1)); });
      const wl = document.createElement('span');
      wl.textContent = t('sq_weeks');
      const del = document.createElement('button');
      del.type = 'button'; del.className = 'link sq-del'; del.textContent = t('sq_remove_phase');
      del.addEventListener('click', function () { season.phases.splice(i, 1); draw(); });
      top.append(kind, weeks, wl, del);
      card.appendChild(top);
      const plan = Array.isArray(ph.plan) ? ph.plan : ['', '', '', '', '', '', ''];
      ph.plan = plan;
      days().forEach(function (dayName, d) {
        card.appendChild(sqSeasonDayBlock(sq, season, ph, d, dayName, lead, i, extraOpen, draw));
      });
      list.appendChild(card);
    });
  };
  draw();
  if (!lead) {
    pane.querySelectorAll('input, select').forEach(function (el) { el.disabled = true; });
    pane.querySelectorAll('.sq-del').forEach(function (el) { el.remove(); });
    return;
  }
  const add = document.createElement('button');
  add.type = 'button'; add.className = 'secondary';
  add.textContent = t('sq_add_phase');
  add.addEventListener('click', function () { season.phases.push({ key: 'in', weeks: 4, plan: ['', '', '', '', '', '', ''] }); draw(); });
  const save = document.createElement('button');
  save.type = 'button';
  save.textContent = t('sq_save_season');
  save.addEventListener('click', async function () {
    season.start = start.value || todayStamp;
    if (season.custom) {
      const used = {};
      season.phases.forEach(function (p) { [p.plan, p.plan2, p.plan3].forEach(function (arr) { (arr || []).forEach(function (id) { if (id) used[id] = 1; }); }); });
      Object.keys(season.custom).forEach(function (id) { if (!used[id]) delete season.custom[id]; });
    }
    season.phases.forEach(function (p) {
      ['plan2', 'plan3'].forEach(function (k) { if (Array.isArray(p[k]) && !p[k].some(Boolean)) delete p[k]; });
      if (Array.isArray(p.slotInfo)) {
        const keep = p.slotInfo.some(function (o) { return o && Object.keys(o).some(function (sl) { const i = o[sl]; return i && (i.t || i.k); }); });
        if (!keep || (!p.plan2 && !p.plan3)) delete p.slotInfo;
      }
    });
    try {
      await setDoc(doc(db, 'squads', sq.id), { season: season }, { merge: true });
      sq.season = season;
      document.getElementById('squad-msg').textContent = t('sq_saved');
      notify(sq.members || [], 'squad_session', { target: 'squad', about: sq.id, aboutName: sq.name, params: function () { return { name: sq.name }; } });
      renderSquadSeason();
    } catch (error) {
      document.getElementById('squad-msg').textContent = problemText(error);
    }
  });
  pane.append(add, save);
}

export function sqLeadAndStaff(sq) {
  return [sq.coachEmail].concat(sqStaffEmails(sq)).filter(function (e, i, all) { return e && all.indexOf(e) === i; });
}

export async function sqPostTalk(data) {
  const sq = readSquadCurrent();
  const me = chatSenderFields();
  const row = Object.assign({
    author: sqMe(), authorName: me.senderName || sqMe(), authorSpec: me.senderSpec || '',
    kind: 'note', about: '', aboutName: '', text: '', createdAt: new Date().toISOString()
  }, data);
  if (row.kind === 'suggest') row.status = 'pending';
  const ref = await addDoc(collection(db, 'squads', sq.id, 'talk'), row);
  getSquadTalk().unshift(Object.assign({ id: ref && ref.id }, row));
  const to = row.kind === 'suggest' ? [sq.coachEmail] : sqLeadAndStaff(sq);
  notify(to, row.kind === 'suggest' ? 'squad_suggest' : 'squad_note', {
    target: 'squad', about: sq.id, aboutName: sq.name,
    params: function () { return { name: row.authorName, team: sq.name }; }
  });
  return row;
}

export async function sqDecide(item, approve) {
  const sq = readSquadCurrent();
  const patch = { status: approve ? 'approved' : 'rejected', decidedBy: sqMe(), decidedAt: new Date().toISOString() };
  try {
    await setDoc(doc(db, 'squads', sq.id, 'talk', item.id), patch, { merge: true });
    Object.assign(item, patch);
    /* الاقتراح فيه تغيير جلسة؟ الموافقة بتطبّقه على طول */
    if (approve && item.change && item.change.date) {
      const overrides = Object.assign({}, sq.overrides || {});
      if (item.change.tpl === '__plan') {
        delete overrides[item.change.date];
        await setDoc(doc(db, 'squads', sq.id), { overrides: { [item.change.date]: deleteField() } }, { merge: true });
      } else {
        overrides[item.change.date] = item.change.tpl || '';
        await setDoc(doc(db, 'squads', sq.id), { overrides: overrides }, { merge: true });
      }
      sq.overrides = overrides;
      if (item.change.date === todayStamp) {
        notify(sq.members || [], 'squad_session', { target: 'squad', about: sq.id, aboutName: sq.name, params: function () { return { name: sq.name }; } });
      }
    }
    notify([item.author], 'squad_decided', {
      target: 'squad', about: sq.id, aboutName: sq.name,
      params: function () { return { team: sq.name, state: t(approve ? 'sq_approved' : 'sq_rejected') }; }
    });
    renderSquad();
  } catch (error) {
    document.getElementById('squad-msg').textContent = problemText(error);
  }
}

/* ---------- الجهاز الفني (المدرب الرئيسي بيضيف ويشيل) ---------- */
const SQ_STAFF_ROLES = [
  { id: 'coach', ar: 'مدرب', en: 'Coach' },
  { id: 'assistant', ar: 'مساعد مدرب', en: 'Assistant coach' },
  { id: 'specialist', ar: 'أخصائي', en: 'Specialist' }
];

function sqStaffRole(m) { return (m && SQ_STAFF_ROLES.some(function (r) { return r.id === m.role; })) ? m.role : 'assistant'; }

function sqStaffRoleName(id) { const r = SQ_STAFF_ROLES.filter(function (x) { return x.id === id; })[0]; return r ? r[readLang()] : ''; }

function sqRoleSelect(value, onChange) {
  const sel = document.createElement('select');
  sel.className = 'sq-role-sel';
  SQ_STAFF_ROLES.forEach(function (r) { const o = document.createElement('option'); o.value = r.id; o.textContent = r[readLang()]; sel.appendChild(o); });
  sel.value = value;
  sel.addEventListener('change', function () { onChange(sel.value); });
  return sel;
}

export function renderSquadStaff(pane) {
  const sq = readSquadCurrent();
  const intro = document.createElement('p');
  intro.className = 'hint-text';
  intro.textContent = t('sq_staff_intro');
  pane.appendChild(intro);

  const leadRow = document.createElement('div');
  leadRow.className = 'sq-staff lead';
  leadRow.textContent = (sq.coachName || sq.coachEmail) + ' · ' + t('sq_lead_coach');
  pane.appendChild(leadRow);

  const staffSorted = (sq.staff || []).slice().sort(function (a, b) {
    const o = function (x) { return SQ_STAFF_ROLES.map(function (r) { return r.id; }).indexOf(sqStaffRole(x)); };
    return o(a) - o(b);
  });
  staffSorted.forEach(function (m) {
    const row = document.createElement('div');
    row.className = 'sq-staff';
    const nm = document.createElement('span');
    nm.textContent = (m.name || m.email) + (m.spec ? ' · ' + specialtyName(m.spec, readLang()) : '');
    const roleTag = document.createElement('em');
    roleTag.className = 'sq-role-tag ' + sqStaffRole(m);
    roleTag.textContent = sqStaffRoleName(sqStaffRole(m));
    const rm = document.createElement('button');
    rm.type = 'button'; rm.className = 'link sq-del';
    rm.textContent = t('sq_remove_member');
    rm.addEventListener('click', async function () {
      const staff = (sq.staff || []).filter(function (x) { return x.email !== m.email; });
      const eds = (sq.staffEditors || []).filter(function (e) { return e !== m.email; });
      await setDoc(doc(db, 'squads', sq.id), { staff: staff, staffEmails: staff.map(function (x) { return x.email; }), staffEditors: eds }, { merge: true });
      sq.staffEditors = eds;
      sq.staff = staff; sq.staffEmails = staff.map(function (x) { return x.email; });
      renderSquad();
    });
    row.append(nm, roleTag);
    if (sqIsLead(sq)) {
      row.appendChild(sqRoleSelect(sqStaffRole(m), async function (v) {
        const staff = (sq.staff || []).map(function (x) { return x.email === m.email ? Object.assign({}, x, { role: v }) : x; });
        try {
          await setDoc(doc(db, 'squads', sq.id), { staff: staff }, { merge: true });
          sq.staff = staff;
          renderSquad();
        } catch (error) { document.getElementById('squad-msg').textContent = problemText(error); }
      }));
      const can = (sq.staffEditors || []).indexOf(m.email) !== -1;
      const tg = document.createElement('button');
      tg.type = 'button';
      tg.className = 'sq-perm' + (can ? ' on' : '');
      tg.setAttribute('aria-pressed', can ? 'true' : 'false');
      tg.title = readLang() === 'ar' ? 'يُسمح له بإضافة تمارين في الخطة أو تغييرها' : 'Allow adding / changing exercises in the plan';
      tg.textContent = (can ? '✎ ' : '🔒 ') + (readLang() === 'ar' ? (can ? 'مسموح له يعدّل' : 'غير مسموح له بالتعديل') : (can ? 'Can edit' : 'View only'));
      tg.addEventListener('click', async function () {
        const list = (sq.staffEditors || []).filter(function (e) { return e !== m.email; });
        if (!can) list.push(m.email);
        try {
          await setDoc(doc(db, 'squads', sq.id), { staffEditors: list }, { merge: true });
          sq.staffEditors = list;
          renderSquad();
        } catch (error) { document.getElementById('squad-msg').textContent = problemText(error); }
      });
      row.appendChild(tg);
    }
    row.appendChild(rm);
    pane.appendChild(row);
  });

  const addBox = document.createElement('details');
  addBox.className = 'sq-new';
  const sum = document.createElement('summary');
  sum.textContent = t('sq_add_staff');
  addBox.appendChild(sum);
  const pick = document.createElement('div');
  pick.className = 'sq-pick';
  addBox.appendChild(pick);
  const addRoleL = document.createElement('label');
  addRoleL.className = 'plan-field';
  addRoleL.textContent = sqL('الدور', 'Role');
  const addRole = sqRoleSelect('assistant', function () {});
  addRoleL.appendChild(addRole);
  addBox.appendChild(addRoleL);
  const addBtn = document.createElement('button');
  addBtn.type = 'button'; addBtn.textContent = t('sq_add_btn');
  addBox.appendChild(addBtn);
  addBox.addEventListener('toggle', async function () {
    if (!addBox.open || pick.childNodes.length) return;
    const have = sqLeadAndStaff(sq);
    try {
      const snap = await getDocsCached('providers');
      snap.docs.map(function (d) { return Object.assign({ email: d.id.toLowerCase() }, d.data()); })
        .filter(function (p) { return have.indexOf(p.email) === -1 && p.status !== 'blocked'; })
        .sort(function (a, b) { return String(a.name || a.email).localeCompare(String(b.name || b.email), readLang()); })
        .forEach(function (p) {
          const lab = document.createElement('label');
          lab.className = 'sq-pick-row';
          const cb = document.createElement('input');
          cb.type = 'checkbox'; cb.value = p.email;
          cb.setAttribute('data-name', p.name || p.email);
          cb.setAttribute('data-spec', p.specialty || '');
          lab.append(cb, document.createTextNode(' ' + (p.name || p.email) + (p.specialty ? ' · ' + specialtyName(p.specialty, readLang()) : '')));
          pick.appendChild(lab);
        });
    } catch (e) { /* تجاهل */ }
  });
  addBtn.addEventListener('click', async function () {
    const picked = Array.prototype.slice.call(pick.querySelectorAll('input:checked'));
    if (!picked.length) return;
    const staff = (sq.staff || []).concat(picked.map(function (cb) {
      return { email: cb.value, name: cb.getAttribute('data-name'), spec: cb.getAttribute('data-spec'), role: addRole.value };
    }));
    await setDoc(doc(db, 'squads', sq.id), { staff: staff, staffEmails: staff.map(function (x) { return x.email; }) }, { merge: true });
    notify(picked.map(function (cb) { return cb.value; }), 'squad_staff', { target: 'squad', about: sq.id, aboutName: sq.name, params: function () { return { name: sq.name }; } });
    sq.staff = staff; sq.staffEmails = staff.map(function (x) { return x.email; });
    renderSquad();
  });
  pane.appendChild(addBox);
}

/* ---------- إنجازاتي (اللاعب) ---------- */
export function renderSquadMe(pane) {
  const me = sqMe();
  const mine = readSquadLogs().filter(function (l) { return l.email === me && l.doneCount > 0; });
  const st = sqLoadStats(readSquadLogs(), me);
  const season = sqSeasonNow(readSquadCurrent());
  const inSeason = season && season.phases ? mine.filter(function (l) { return !readSquadCurrent().season || l.date >= readSquadCurrent().season.start; }).length : mine.length;
  const stats = document.createElement('div');
  stats.className = 'sq-stats';
  [
    [inSeason, t('sq_s_sessions')],
    [mine.reduce(function (s, l) { return s + (l.repsTotal || 0); }, 0), t('sq_s_reps')],
    [st.acute, t('sq_s_load7')],
    [st.acwr === null ? '—' : st.acwr.toFixed(2), 'ACWR']
  ].forEach(function (c) {
    const box = document.createElement('div');
    box.className = 'sq-stat';
    const v = document.createElement('strong'); v.textContent = c[0];
    const l = document.createElement('span'); l.textContent = c[1];
    box.append(v, l);
    stats.appendChild(box);
  });
  pane.appendChild(stats);
  const flag = document.createElement('p');
  flag.className = 'sq-me-flag flag-' + st.flag;
  flag.textContent = t('sq_me_flag_' + st.flag);
  pane.appendChild(flag);
  pane.appendChild(sqAttendanceSummary(me));
  const loads = sqWeeklyLoads(readSquadLogs(), me, 6);
  const max = Math.max.apply(null, loads.concat([1]));
  const chart = document.createElement('div');
  chart.className = 'sq-chart';
  const cap = document.createElement('div');
  cap.className = 'sq-board-title';
  cap.textContent = t('sq_weekly_load');
  chart.appendChild(cap);
  const bars = document.createElement('div');
  bars.className = 'sq-bars';
  loads.forEach(function (v, i) {
    const col = document.createElement('div');
    col.className = 'sq-bar';
    const b = document.createElement('i');
    b.style.height = Math.round((v / max) * 100) + '%';
    const num = document.createElement('span');
    num.textContent = v;
    const lab = document.createElement('em');
    lab.textContent = i === loads.length - 1 ? t('sq_this_week') : fill('sq_weeks_ago', { n: loads.length - 1 - i });
    col.append(num, b, lab);
    bars.appendChild(col);
  });
  chart.appendChild(bars);
  pane.appendChild(chart);
}

/* ---------- كارت «فريقي» في رئيسية اللاعب ---------- */
const weeksAr = function (n) { return n === 1 ? 'أسبوع' : n === 2 ? 'أسبوعين' : n <= 10 && n > 0 ? n + ' أسابيع' : n + ' أسبوعًا'; };

/* 258: خطة الموسم كما يراها اللاعب (قراءة فقط) */
export function renderSquadSeasonView(pane, openWeek) {
  const sq = readSquadCurrent();
  const make = function (tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  pane.appendChild(make('h3', 'sv-title', sqL('خطة الموسم', 'Season plan')));
  pane.appendChild(make('p', 'tt-sub', sqL('تقسيم الموسم حتى البطولة.', 'The season, phase by phase.')));
  const now = sqSeasonNow(sq);
  const phases = now ? now.phases : [];
  if (!phases.length) {
    pane.appendChild(make('p', 'hint-text', sqL('لم يضع المدرب خطة الموسم بعد.', 'Your coach has not set the season plan yet.')));
    return;
  }
  const days = function (ph) { return (Array.isArray(ph.plan) ? ph.plan : []).filter(Boolean).length; };
  const weeks = [];
  phases.forEach(function (ph, i) { for (let w = 0; w < Math.max(1, Number(ph.weeks) || 1); w++) weeks.push({ phase: i, n: days(ph) }); });
  const nowWeek = now.before ? 0 : now.after ? weeks.length - 1 : now.totalWeek - 1;

  /* البطولة: أقرب مباراة قادمة، وإلا آخر الموسم */
  const next = (Array.isArray(sq.matches) ? sq.matches.slice() : []).filter(function (m) { return m.date >= todayStamp; })
    .sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); })[0];
  const hero = make('div', 'sv-hero');
  const img = make('img'); img.src = 'assets/c/lib-p-running.webp'; img.alt = '';
  const name = next ? (next.comp || next.opponent || sqL('المباراة القادمة', 'Next match')) : sqL('موسم ', 'Season · ') + sq.name;
  const left = next ? Math.ceil(sqDaysBetween(todayStamp, next.date) / 7) : weeks.length - nowWeek - 1;
  img.src = 'assets/c/jr-sprint6.webp';
  hero.append(img, make('b', '', name), make('small', '', next ? sqL('بعد ' + weeksAr(left), 'in ' + left + ' weeks') : sqL('باقي ' + weeksAr(left), left + ' weeks left')));
  pane.appendChild(hero);

  /* الحمل المخطط: عدد أيام التمرين في كل أسبوع */
  const from = Math.max(0, Math.min(nowWeek, weeks.length - 8));
  const shown = weeks.slice(from, from + 8);
  const box = make('div', 'sv-chart');
  box.appendChild(make('small', '', sqL('أيام التمرين في الأسبوع', 'Training days per week')));
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 320 90');
  const rtl = document.documentElement.dir !== 'ltr';
  const x = function (i) { const v = shown.length > 1 ? 18 + i * (284 / (shown.length - 1)) : 160; return rtl ? 320 - v : v; };
  const y = function (n) { return 62 - n * 6; };
  const add = function (tag, attrs, text) { const e = document.createElementNS(NS, tag); Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); }); if (text !== undefined) e.textContent = text; svg.appendChild(e); };
  add('polyline', { points: shown.map(function (w, i) { return x(i) + ',' + y(w.n); }).join(' '), fill: 'none', stroke: '#d9fe4e', 'stroke-width': 2 });
  shown.forEach(function (w, i) {
    add('circle', { cx: x(i), cy: y(w.n), r: from + i === nowWeek ? 5 : 3, fill: '#d9fe4e' });
    add('text', { x: x(i), y: y(w.n) - 8, 'text-anchor': 'middle', fill: '#f3f5f4', 'font-size': 11 }, String(w.n));
    add('text', { x: x(i), y: 84, 'text-anchor': 'middle', fill: '#8b9496', 'font-size': 10 }, String(from + i + 1));
  });
  box.appendChild(svg);
  pane.appendChild(box);

  pane.appendChild(make('h3', 'sv-h', sqL('المراحل', 'Phases')));
  const list = make('div', 'tt-list');
  const pics = ['lib-c-agility', 'jr-sprint6', 'run-beep', 'lib-p-running'];
  phases.forEach(function (ph, i) {
    const n = days(ph);
    const cur = !now.before && !now.after && now.index === i;
    const row = make('div', 'tt-row sv-phase' + (cur ? ' first' : ''));
    const face = make('img'); face.src = 'assets/c/' + pics[i % pics.length] + '.webp'; face.alt = '';
    const txt = make('span');
    const w = Math.max(1, Number(ph.weeks) || 1);
    const load = n >= 6 ? sqL('حمل عالٍ', 'high load') : n >= 4 ? sqL('حمل متوسط', 'medium load') : sqL('حمل خفيف', 'light load');
    txt.append(make('b', '', sqPhaseName(ph.key)), make('small', '', sqL(weeksAr(w), w + ' weeks') + ' · ' + load));
    row.append(face, txt, make('em', '', cur ? sqL('الآن', 'Now') : ''));
    list.appendChild(row);
  });
  pane.appendChild(list);

  const go = make('button', 'tt-go sv-go', sqL('افتح هذا الأسبوع', 'Open this week'));
  go.type = 'button';
  go.addEventListener('click', openWeek);
  pane.appendChild(go);
}

/* إيميلات زملاء فرقك (لترتيب «ناديك») */
export async function sqMateEmails() {
  const list = await sqLoadMine();
  return list.reduce(function (out, sq) { return out.concat(Array.isArray(sq.members) ? sq.members : []); }, []);
}

export async function renderSquadHome() {
  const box = document.getElementById('squad-home');
  if (!box || !readClientEmail() || readCurrentProviderEmail()) return;
  const list = await sqLoadMine();
  box.classList.toggle('hidden', !list.length);
  box.innerHTML = '';
  list.forEach(function (sq) {
    const todayTitle = sqTodayTitle(sq);
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'sq-home-btn';
    b.innerHTML = glyphChip('users', 'sq-home-chip') + '<span class="sq-home-text"><span class="sq-home-kicker"></span><strong></strong></span>';
    b.querySelector('.sq-home-kicker').textContent = fill('sq_home_kicker', { name: sq.name });
    b.querySelector('strong').textContent = todayTitle ? t('sq_today') + ': ' + todayTitle : t('sq_rest_day');
    b.addEventListener('click', function () { openSquad(sq.id, clientScreen); });
    box.appendChild(b);
  });
}

/* ---------- قايمة أغاني التمرين ----------
   المدرب بيحط لينك (Spotify / يوتيوب / أنغامي / SoundCloud) لكل عميل، والعميل
   بيلاقي زرار «شغّل أغاني التمرين» فوق تمرينه. لينكات المواقع دي بس. */
const PLAYLIST_HOSTS = /^(open\.spotify\.com|spotify\.link|(www\.|m\.|music\.)?youtube\.com|youtu\.be|(play\.)?anghami\.com|(on\.)?soundcloud\.com|music\.apple\.com)$/i;

export function playlistClean(url) {
  try {
    const u = new URL(String(url || '').trim());
    if (u.protocol !== 'https:' || !PLAYLIST_HOSTS.test(u.hostname)) return '';
    return u.href;
  } catch (e) { return ''; }
}

export function playlistFill(who, url) {
  const clean = playlistClean(url);
  if (who === 'coach') {
    const input = document.getElementById('coach-playlist');
    if (input) input.value = clean;
    const msg = document.getElementById('coach-playlist-msg');
    if (msg) msg.textContent = '';
    return;
  }
  const a = document.getElementById('client-playlist');
  if (!a) return;
  a.classList.toggle('hidden', !clean);
  if (clean) a.href = clean; else a.removeAttribute('href');
}

let FIRST4_DAYS;
export function runSquads2() {
document.getElementById('coach-playlist-save').addEventListener('click', async function () {
  const input = document.getElementById('coach-playlist');
  const msg = document.getElementById('coach-playlist-msg');
  const raw = input.value.trim();
  const clean = raw ? playlistClean(raw) : '';
  if (raw && !clean) { msg.textContent = t('pl_bad'); return; }
  if (!readCurrentClient()) return;
  try {
    await setDoc(doc(db, 'workouts', readCurrentClient()), { playlist: clean }, { merge: true });
    input.value = clean;
    msg.textContent = clean ? t('pl_saved') : t('pl_removed');
  } catch (error) {
    msg.textContent = problemText(error);
  }
});
FIRST4_DAYS = FIRST4_STEPS.length;
}

/* ---------- أول أسبوع: خطوة صغيرة كل يوم للعميل الجديد ----------
   الكارت بيظهر في الرئيسية من يوم التسجيل لحد اليوم السابع بس.
   التمرين الأول والتاني بيتعلّموا لوحدهم من سجل التمرين، والباقي بيتعلّم لما يدوس.
   يوم ٣ = "أرسل فيديو الأداء الفني لمدربك" (المتابعة بإشراف مباشر) — بيروح على الشات
   الموجود، فمفيش رفع فيديو جديد ولا Storage. */
const FIRST4_STEPS = [
  { icon: 'calendar', go: 'training' },
  { icon: 'dumbbell', go: 'training', auto: 1 },
  { icon: 'camera', go: 'chat' },
  { icon: 'bowl', go: 'nutrition' },
  { icon: 'dumbbell', go: 'training', auto: 2 },
  { icon: 'mail', go: 'chat' },
  { icon: 'trophy', go: 'progress' }
];

function first4Day() {
  const r = getClientRecord() || {};
  const start = r.trialStartedAt || r.createdAt;
  if (!start) return 0;
  const d0 = new Date(String(start).slice(0, 10) + 'T12:00:00');
  const now = new Date(); now.setHours(12, 0, 0, 0);
  const d = Math.round((now - d0) / 86400000) + 1;
  return d >= 1 && d <= FIRST4_DAYS ? d : 0;
}

function first4Done() {
  try { return JSON.parse(localStorage.getItem('adam-first7-' + readClientEmail()) || '{}') || {}; } catch (e) { return {}; }
}

function first4Mark(i) {
  const done = first4Done();
  done[i] = true;
  try { localStorage.setItem('adam-first7-' + readClientEmail(), JSON.stringify(done)); } catch (e) { /* تجاهل */ }
}

export function renderFirst4() {
  const box = document.getElementById('first4-card');
  if (!box) return;
  const day = first4Day();
  box.classList.toggle('hidden', !day);
  if (!day) return;
  const done = first4Done();
  const trainedDays = (getProgressHistory() || []).length;
  FIRST4_STEPS.forEach(function (st, k) { if (st.auto && trainedDays >= st.auto) done[k] = true; });
  const i = day - 1;
  const step = FIRST4_STEPS[i];
  const finished = !!done[i];
  box.innerHTML = '';
  const head = document.createElement('div');
  head.className = 'f4-head';
  head.innerHTML = glyphChip(step.icon, 'f4-chip');
  const titles = document.createElement('div');
  titles.className = 'f4-titles';
  const kicker = document.createElement('div');
  kicker.className = 'f4-kicker';
  kicker.textContent = t('f4_title') + ' · ' + fill('f4_day', { n: day });
  const title = document.createElement('strong');
  title.textContent = t('f4_s' + day);
  titles.append(kicker, title);
  head.appendChild(titles);
  const dots = document.createElement('div');
  dots.className = 'f4-dots';
  FIRST4_STEPS.forEach(function (_, k) {
    const dot = document.createElement('span');
    dot.className = (done[k] ? 'done' : '') + (k === i ? ' now' : '');
    dots.appendChild(dot);
  });
  const text = document.createElement('p');
  text.className = 'f4-text';
  text.textContent = finished ? (day < FIRST4_DAYS ? fill('f4_tomorrow', { next: t('f4_s' + (day + 1)) }) : t('f4_all_done')) : t('f4_b' + day);
  box.append(head, dots, text);
  if (!finished) {
    const go = document.createElement('button');
    go.type = 'button';
    go.className = 'f4-go';
    go.textContent = t('f4_go');
    go.addEventListener('click', function () {
      if (!step.auto) first4Mark(i);
      if (step.go === 'chat') openChatInbox();
      else if (step.go === 'progress') openProgress(readClientEmail(), clientScreen, false);
      else setClientMode(step.go);
    });
    box.appendChild(go);
  }
}

/* ---------- بانر توافق الإشعارات في رئيسية العميل ----------
   بيظهر بس لو الجهاز ده مش هيستقبل إشعارات: آيفون فاتح من المتصفح
   (مش من الشاشة الرئيسية)، أو متصفح مش داعم، أو الإشعارات مقفولة.
   مش بيظهر خالص لو الإدارة لسه ما فعّلتش الإشعارات. "مش دلوقتي" بيخفيه
   ١٤ يوم على الجهاز ده. مفيش مكتبة خارجية — بنفحص خصائص المتصفح نفسها. */
const PUSH_COMPAT_SNOOZE_DAYS = 14;

function pushCompatSnoozeKey() {
  return 'adam-pushc-' + (readClientEmail() || '');
}

function pushCompatReason() {
  if (isIosDevice() && !isStandaloneApp()) return 'ios';
  if (!pushSupported()) return 'unsupported';
  try {
    if (Notification.permission === 'denied') return 'denied';
  } catch (e) { return 'unsupported'; }
  return '';
}

export async function renderPushCompatHome() {
  const box = document.getElementById('push-compat-home');
  if (!box) return;
  try {
    box.classList.add('hidden');
    let until = 0;
    try { until = Number(localStorage.getItem(pushCompatSnoozeKey())) || 0; } catch (e) { until = 0; }
    if (until && Date.now() < until) return;
    const reason = pushCompatReason();
    if (!reason) return;
    if (!getWelcomeSettings()) await fetchWelcomeSettings();
    if (!pushConfigured()) return;
    box.innerHTML = '';
    const text = document.createElement('p');
    text.className = 'push-compat-text';
    text.textContent = t('push_compat_' + reason);
    const row = document.createElement('div');
    row.className = 'push-compat-row';
    const fix = document.createElement('button');
    fix.type = 'button';
    fix.className = 'push-compat-fix';
    fix.textContent = t('push_compat_fix');
    fix.addEventListener('click', openNotifScreen);
    const later = document.createElement('button');
    later.type = 'button';
    later.className = 'link push-compat-later';
    later.textContent = t('push_compat_later');
    later.addEventListener('click', function () {
      try { localStorage.setItem(pushCompatSnoozeKey(), String(Date.now() + PUSH_COMPAT_SNOOZE_DAYS * 86400000)); } catch (e) { /* تجاهل */ }
      box.classList.add('hidden');
    });
    row.append(fix, later);
    box.append(text, row);
    box.classList.remove('hidden');
  } catch (error) {
    box.classList.add('hidden');
  }
}
