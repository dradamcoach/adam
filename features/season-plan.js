/*
 * شاشة الأخصائي والمخطط الموسمي والبرامج.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من bindSeasonPlan() (الدوال get*() بترجّع القيمة الحالية من app.js).
 */
import { doc } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getDoc } from './db-read.js?v=1';
import { SWIM_PRESETS, RUN_PRESETS, TIMED_PRESETS } from '../library/plan-presets.js';
import { PLAN_COMPONENTS, PLAN_PERIOD_TYPES, PLAN_WEEK_TYPES, PLAN_LOAD_LEVELS, PLAN_ITEM_KINDS, PLAN_BASES, PLAN_REST_TYPES, PLAN_WOD_FORMATS, PLAN_STROKES } from '../library/plan-defs.js';
import { glyphEl, hydrateGlyphs } from './glyphs.js?v=2';
import { dateStamp, todayStamp, makeExercise, normalizeDay, phNum, phClip, normalizePhysio, planNewWeek, planAddDays, planLocate, planNormalizeGroups } from './shapes.js?v=3';

let wireStoryCard, openClientPrint, renderModalityBox, sqL, openPlanPrint, planUsage, planNewSessionKey, planPaintChart, renderPlanPeriods, planWeekdayIndex, setDoc, db, t, fill, setStatusMessage, exerciseLibName, days, coachScreen, problemText, libraryEntryById, setCoachMode, saveCurrentDay, docTooBig, readRehabFields, setClientMode, iconSvg, goClientMode, homeCard, clientStateCard, notifyProgramChange, libMediaUrl, prepLibEntry, ensureExtraLibrary, buildLibExercise, physioHasContent, physioCanEdit, phToday, phDateText, phRomDef, phRomName, phSideText, phProtoName, phEl, phSelect, phSideSelect, phDelBtn, phEnsureDatalists, renderPhSessionForm, planSave, planTouch, openPlan, openPlanSession, openPlanTemplates, planSaveAsTemplate, readLang, readCurrentProviderEmail, readCurrentClient, readCurrentClientName, getCurrentClientSport, readCoachMode, getCoachMessage, readClientEmail, getPH_ROM, readCoachPhysio, getClientPhysio, getPwMapState, getTeamNear, readPlanCurrent, readPlanCtx, getPlanDirty;

export function bindSeasonPlan(deps) {
  ({ wireStoryCard, openClientPrint, renderModalityBox, sqL, openPlanPrint, planUsage, planNewSessionKey, planPaintChart, renderPlanPeriods, planWeekdayIndex, setDoc, db, t, fill, setStatusMessage, exerciseLibName, days, coachScreen, problemText, libraryEntryById, setCoachMode, saveCurrentDay, docTooBig, readRehabFields, setClientMode, iconSvg, goClientMode, homeCard, clientStateCard, notifyProgramChange, libMediaUrl, prepLibEntry, ensureExtraLibrary, buildLibExercise, physioHasContent, physioCanEdit, phToday, phDateText, phRomDef, phRomName, phSideText, phProtoName, phEl, phSelect, phSideSelect, phDelBtn, phEnsureDatalists, renderPhSessionForm, planSave, planTouch, openPlan, openPlanSession, openPlanTemplates, planSaveAsTemplate, readLang, readCurrentProviderEmail, readCurrentClient, readCurrentClientName, getCurrentClientSport, readCoachMode, getCoachMessage, readClientEmail, getPH_ROM, readCoachPhysio, getClientPhysio, getPwMapState, getTeamNear, readPlanCurrent, readPlanCtx, getPlanDirty } = deps);
}

/* ---------- الشاشة عند الأخصائي ---------- */

export function physioShow() {
  const panel = document.getElementById('physio-panel');
  if (!panel) return;
  phEnsureDatalists();
  const p = readCoachPhysio();
  const bind = function (id, key, num) {
    const el = document.getElementById(id);
    el.value = p[key] ? p[key] : (num ? '' : '');
    el.oninput = function () {
      p[key] = num ? phNum(el.value, 0, key === 'perWeek' ? 14 : 200) : el.value;
      if (num) renderPhProgress();
    };
  };
  bind('ph-diagnosis', 'diagnosis');
  bind('ph-goals', 'goals');
  bind('ph-total', 'totalSessions', true);
  bind('ph-per-week', 'perWeek', true);
  renderPhProgress();
  renderPhAssess();
  renderModalityBox();
  renderPhSessions();
  renderPhHome();
  physioApplyAccess();
}

function physioApplyAccess() {
  const panel = document.getElementById('physio-panel');
  if (!panel) return;
  const ro = !physioCanEdit();
  panel.classList.toggle('ro', ro);
  document.getElementById('ph-ro-note').classList.toggle('hidden', !ro);
  panel.querySelectorAll('input, textarea, select').forEach(function (el) {
    if (el.closest('#modality-box')) return;
    el.disabled = ro;
  });
}

export function renderPhProgress() {
  const box = document.getElementById('ph-progress');
  if (!box) return;
  box.innerHTML = '';
  const p = readCoachPhysio();
  const done = p.sessions.length;
  if (!p.totalSessions && !done) return;
  box.appendChild(phProgressEl(p));
}

/* شريط «الجلسة X من Y» — نفسه عند الأخصائي والعميل */
function phProgressEl(p) {
  const wrap = phEl('div', 'ph-prog');
  const done = p.sessions.length;
  const total = p.totalSessions;
  const line = phEl('div', 'ph-prog-line', total ? fill('ph_session_of', { n: Math.min(done, total), total: total }) : fill('ph_sessions_done', { n: done }));
  wrap.appendChild(line);
  if (total) {
    const bar = phEl('div', 'ph-bar');
    const fillEl = phEl('span');
    fillEl.style.width = Math.min(100, Math.round(done / total * 100)) + '%';
    bar.appendChild(fillEl);
    wrap.appendChild(bar);
    const left = Math.max(0, total - done);
    if (left && p.perWeek) wrap.appendChild(phEl('div', 'ph-prog-sub', fill('ph_left_weeks', { n: left, w: Math.ceil(left / p.perWeek) })));
    else if (!left) wrap.appendChild(phEl('div', 'ph-prog-sub', t('ph_plan_done')));
  }
  return wrap;
}

function renderPhAssess() {
  const box = document.getElementById('ph-assess');
  const hist = document.getElementById('ph-assess-history');
  const btn = document.getElementById('ph-reassess-btn');
  if (!box) return;
  box.innerHTML = '';
  hist.innerHTML = '';
  const list = readCoachPhysio().assessments;
  btn.textContent = list.length ? t('ph_reassess') : t('ph_assess_start');
  if (!list.length) {
    box.appendChild(phEl('p', 'section-empty', t('ph_assess_empty')));
    return;
  }
  const a = list[0];

  const top = phEl('div', 'row');
  const dateWrap = phEl('div');
  dateWrap.appendChild(phEl('label', 'field-label', t('ph_date')));
  const date = document.createElement('input');
  date.type = 'date';
  date.value = a.date;
  date.oninput = function () { a.date = date.value; };
  dateWrap.appendChild(date);
  top.appendChild(dateWrap);
  const areaWrap = phEl('div');
  areaWrap.appendChild(phEl('label', 'field-label', t('ph_area')));
  const area = document.createElement('input');
  area.maxLength = 120;
  area.placeholder = t('ph_area_ph');
  area.value = a.area;
  area.oninput = function () { a.area = area.value; };
  areaWrap.appendChild(area);
  top.appendChild(areaWrap);
  box.appendChild(top);

  /* الألم من ١٠ */
  [['painNow', 'ph_pain_now'], ['painWorst', 'ph_pain_worst']].forEach(function (pair) {
    const row = phEl('div', 'ph-pain');
    const label = phEl('label', 'field-label', t(pair[1]));
    const val = phEl('strong', 'ph-pain-val', a[pair[0]] + '/10');
    label.appendChild(document.createTextNode(' '));
    label.appendChild(val);
    row.appendChild(label);
    const range = document.createElement('input');
    range.type = 'range';
    range.min = '0';
    range.max = '10';
    range.value = String(a[pair[0]]);
    range.className = 'ph-range';
    range.oninput = function () { a[pair[0]] = phNum(range.value, 0, 10); val.textContent = a[pair[0]] + '/10'; };
    row.appendChild(range);
    box.appendChild(row);
  });

  /* مدى الحركة */
  box.appendChild(phEl('div', 'mod-sub', t('ph_rom_title')));
  a.rom.forEach(function (r, i) {
    const row = phEl('div', 'ph-row');
    const def = phRomDef(r.mv);
    row.appendChild(phSelect([['', t('ph_rom_pick')]].concat(getPH_ROM().map(function (x) { return [x[0], readLang() === 'ar' ? x[1] : x[2]]; })), r.mv, function (v) { r.mv = v; renderPhAssess(); }));
    row.appendChild(phSideSelect(r.side, function (v) { r.side = v; }));
    const deg = document.createElement('input');
    deg.type = 'number';
    deg.className = 'ph-deg';
    deg.placeholder = '°';
    deg.value = r.deg === '' ? '' : r.deg;
    const pct = phEl('span', 'ph-norm');
    const paint = function () {
      if (def && def[3] && r.deg !== '') {
        const ratio = Math.round(Number(r.deg) / def[3] * 100);
        pct.textContent = fill('ph_of_normal', { n: def[3] }) + ' · ' + ratio + '%';
        pct.className = 'ph-norm ' + (ratio >= 90 ? 'ok' : ratio >= 70 ? 'mid' : 'low');
      } else pct.textContent = def ? fill('ph_of_normal', { n: def[3] }) : '';
    };
    deg.oninput = function () { r.deg = deg.value === '' ? '' : phNum(deg.value, -30, 200); paint(); };
    paint();
    row.appendChild(deg);
    row.appendChild(pct);
    row.appendChild(phDelBtn(function () { a.rom.splice(i, 1); renderPhAssess(); }));
    box.appendChild(row);
  });
  box.appendChild(phAddLink('ph_rom_add', function () { a.rom.push({ mv: '', side: '', deg: '' }); renderPhAssess(); }));

  /* القوة (MMT من ٥) */
  box.appendChild(phEl('div', 'mod-sub', t('ph_mmt_title')));
  a.strength.forEach(function (r, i) {
    const row = phEl('div', 'ph-row');
    const m = document.createElement('input');
    m.maxLength = 60;
    m.placeholder = t('ph_muscle_ph');
    m.value = r.muscle;
    m.oninput = function () { r.muscle = m.value; };
    row.appendChild(m);
    row.appendChild(phSideSelect(r.side, function (v) { r.side = v; }));
    row.appendChild(phSelect([['', t('ph_grade')], ['0', '0/5'], ['1', '1/5'], ['2', '2/5'], ['3', '3/5'], ['4', '4/5'], ['5', '5/5']], r.grade, function (v) { r.grade = v; }));
    row.appendChild(phDelBtn(function () { a.strength.splice(i, 1); renderPhAssess(); }));
    box.appendChild(row);
  });
  box.appendChild(phAddLink('ph_mmt_add', function () { a.strength.push({ muscle: '', side: '', grade: '' }); renderPhAssess(); }));

  /* الاختبارات الخاصة */
  box.appendChild(phEl('div', 'mod-sub', t('ph_tests_title')));
  a.tests.forEach(function (r, i) {
    const row = phEl('div', 'ph-row');
    const n = document.createElement('input');
    n.maxLength = 60;
    n.setAttribute('list', 'ph-tests');
    n.placeholder = t('ph_test_ph');
    n.value = r.name;
    n.oninput = function () { r.name = n.value; };
    row.appendChild(n);
    row.appendChild(phSideSelect(r.side, function (v) { r.side = v; }));
    row.appendChild(phSelect([['', t('ph_result')], ['pos', t('ph_pos')], ['neg', t('ph_neg')]], r.result, function (v) { r.result = v; }));
    row.appendChild(phDelBtn(function () { a.tests.splice(i, 1); renderPhAssess(); }));
    box.appendChild(row);
  });
  box.appendChild(phAddLink('ph_test_add', function () { a.tests.push({ name: '', side: '', result: '' }); renderPhAssess(); }));

  box.appendChild(phEl('label', 'field-label', t('ph_functional')));
  const fn = document.createElement('textarea');
  fn.rows = 3;
  fn.maxLength = 600;
  fn.placeholder = t('ph_functional_ph');
  fn.value = a.functional;
  fn.oninput = function () { a.functional = fn.value; };
  box.appendChild(fn);

  /* التقييمات اللي فاتت + المقارنة بالحالي */
  if (list.length > 1) {
    hist.appendChild(phEl('div', 'mod-sub', t('ph_assess_history')));
    list.slice(1).forEach(function (old) {
      const card = phEl('div', 'ph-hist');
      card.appendChild(phEl('strong', '', phDateText(old.date) + ' · ' + fill('ph_pain_short', { n: old.painNow })));
      const diffs = [];
      a.rom.forEach(function (r) {
        const prev = old.rom.filter(function (o) { return o.mv === r.mv && o.side === r.side && o.deg !== ''; })[0];
        if (prev && r.mv && r.deg !== '' && prev.deg !== r.deg) diffs.push(phRomName(r.mv) + (r.side ? ' (' + phSideText(r.side) + ')' : '') + ': ' + prev.deg + '° → ' + r.deg + '°');
      });
      if (old.painNow !== a.painNow) diffs.unshift(fill('ph_pain_change', { a: old.painNow, b: a.painNow }));
      if (diffs.length) card.appendChild(phEl('div', 'ph-hist-diff', diffs.join(' · ')));
      phHistDetails(card, old);
      hist.appendChild(card);
    });
  }
  physioApplyAccess();
}

/* سجل التقييمات (من v6): كل تقييم قديم بتفاصيله كاملة — المكان، الألم، الحركة، القوة، الاختبارات، الوظيفي */
function phHistDetails(card, old) {
  const side = function (s) { const x = phSideText(s); return x ? ' (' + x + ')' : ''; };
  const line = function (key, text) {
    if (!text) return;
    const p = phEl('p', 'ph-hist-line');
    p.appendChild(phEl('span', 'ph-hist-k', t(key)));
    p.appendChild(document.createTextNode(text));
    card.appendChild(p);
  };
  const place = [old.area, fill('ph_hist_worst', { n: old.painWorst })].filter(Boolean).join(' · ');
  card.appendChild(phEl('div', 'ph-hist-sub', place));
  line('ph_hist_rom', (old.rom || []).filter(function (r) { return r.mv && r.deg !== ''; })
    .map(function (r) { return phRomName(r.mv) + side(r.side) + ': ' + r.deg + '°'; }).join(' · '));
  line('ph_hist_mmt', (old.strength || []).filter(function (r) { return r.muscle; })
    .map(function (r) { return r.muscle + side(r.side) + (r.grade !== '' ? ' ' + r.grade + '/5' : ''); }).join(' · '));
  line('ph_hist_tests', (old.tests || []).filter(function (r) { return r.name; })
    .map(function (r) { return r.name + side(r.side) + (r.result ? ': ' + t(r.result === 'pos' ? 'ph_pos' : 'ph_neg') : ''); }).join(' · '));
  if (old.functional) card.appendChild(phEl('p', 'ph-hist-func', old.functional));
}

function phAddLink(key, onClick) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'link ph-edit ph-add';
  b.textContent = t(key);
  b.addEventListener('click', onClick);
  return b;
}

export function runSeasonPlan1() {
document.getElementById('ph-reassess-btn').addEventListener('click', function () {
  if (!physioCanEdit()) return;
  const prev = readCoachPhysio().assessments[0];
  /* إعادة التقييم بتبدأ من نفس البنود عشان المقارنة تبقى سهلة */
  const next = prev ? JSON.parse(JSON.stringify(prev)) : { painNow: 0, painWorst: 0, area: '', rom: [], strength: [], tests: [], functional: '' };
  next.id = 'a' + Date.now();
  next.date = phToday();
  readCoachPhysio().assessments.unshift(next);
  readCoachPhysio().assessments = readCoachPhysio().assessments.slice(0, 20);
  renderPhAssess();
});
}

/* ---------- سجل الجلسات ---------- */

export function renderPhSessions() {
  const box = document.getElementById('ph-sessions');
  if (!box) return;
  box.innerHTML = '';
  renderPhSessionForm();
  const list = readCoachPhysio().sessions;
  if (!list.length) {
    box.appendChild(phEl('p', 'section-empty', t('ph_sessions_empty')));
    return;
  }
  list.forEach(function (s, i) {
    const card = phEl('div', 'ph-sess');
    const head = phEl('div', 'ph-sess-head');
    head.appendChild(phEl('strong', '', fill('ph_session_n', { n: list.length - i }) + ' · ' + phDateText(s.date)));
    if (s.painBefore !== '' || s.painAfter !== '') {
      head.appendChild(phEl('span', 'ph-pain-chip', fill('ph_pain_ba', { a: s.painBefore === '' ? '—' : s.painBefore, b: s.painAfter === '' ? '—' : s.painAfter })));
    }
    head.appendChild(phDelBtn(async function () {
      if (!physioCanEdit()) return;
      readCoachPhysio().sessions.splice(i, 1);
      renderPhSessions();
      renderPhProgress();
      await physioPersist(false);
    }));
    card.appendChild(head);
    const items = s.modalities.map(phProtoName).concat(s.manual.map(function (k) { return t('ph_manual_' + k); }));
    if (items.length) card.appendChild(phEl('div', 'ph-sess-items', items.join(' · ')));
    if (s.notes) card.appendChild(phEl('div', 'ph-sess-notes', s.notes));
    box.appendChild(card);
  });
}

/* ---------- تمارين البيت ---------- */

function phHomeLine(x) {
  const parts = [];
  if (x.sets || x.reps) parts.push((x.sets || '') + (x.sets && x.reps ? ' × ' : '') + (x.reps || ''));
  if (x.hold) parts.push(fill('ph_hold_n', { n: x.hold }));
  if (x.times) parts.push(fill('ph_times_n', { n: x.times }));
  return parts.join(' · ');
}

function renderPhHome() {
  const box = document.getElementById('ph-home-list');
  if (!box) return;
  box.innerHTML = '';
  const list = readCoachPhysio().homeEx;
  if (!list.length) {
    box.appendChild(phEl('p', 'section-empty', t('ph_home_empty')));
    return;
  }
  list.forEach(function (x, i) {
    const row = phEl('div', 'ph-home-row');
    const text = phEl('div', 'ph-home-text');
    text.appendChild(phEl('strong', '', x.name));
    const line = phHomeLine(x);
    if (line) text.appendChild(phEl('div', 'ex-meta', line));
    if (x.note) text.appendChild(phEl('div', 'ph-sess-notes', x.note));
    row.appendChild(text);
    row.appendChild(phDelBtn(function () { readCoachPhysio().homeEx.splice(i, 1); renderPhHome(); }));
    box.appendChild(row);
  });
}

export function runSeasonPlan2() {
document.getElementById('ph-home-add-btn').addEventListener('click', function () {
  if (!physioCanEdit()) return;
  const v = function (id) { return document.getElementById(id).value; };
  const name = phClip(v('ph-home-name'), 80);
  if (!name) { setStatusMessage(getCoachMessage(), t('ph_home_need_name'), ''); return; }
  if (readCoachPhysio().homeEx.length >= 20) return;
  readCoachPhysio().homeEx.push({ id: 'h' + Date.now(), name: name, sets: phNum(v('ph-home-sets'), 0, 20), reps: phClip(v('ph-home-reps'), 12), hold: phNum(v('ph-home-hold'), 0, 600), times: phNum(v('ph-home-times'), 0, 10), note: phClip(v('ph-home-note'), 160) });
  ['ph-home-name', 'ph-home-sets', 'ph-home-reps', 'ph-home-hold', 'ph-home-times', 'ph-home-note'].forEach(function (id) { document.getElementById(id).value = ''; });
  renderPhHome();
});
document.getElementById('save-physio-btn').addEventListener('click', function () { physioPersist(true); });
document.getElementById('tab-physio').addEventListener('click', function () {
  saveCurrentDay();
  if (readCoachMode() === 'rehab') readRehabFields();
  setCoachMode('physio');
  physioShow();
});
document.getElementById('ctab-physio').addEventListener('click', function () {
  setClientMode('physio');
  showClientPhysio();
});
}

/* ---------- الحفظ ---------- */

export async function physioPersist(notifyClient) {
  if (!readCurrentClient() || !physioCanEdit()) return false;
  const data = normalizePhysio(readCoachPhysio());
  data.updatedAt = new Date().toISOString();
  data.updatedBy = readCurrentProviderEmail() || '';
  if (docTooBig(data, getCoachMessage())) return false;
  getCoachMessage().textContent = t('saving');
  try {
    await setDoc(doc(db, 'physio', readCurrentClient()), data);
    setStatusMessage(getCoachMessage(), t('ph_saved'), 'success');
    if (notifyClient) notifyProgramChange('physio', 'physio');
    return true;
  } catch (error) {
    getCoachMessage().textContent = problemText(error);
    return false;
  }
}

/* ---------- جانب العميل ---------- */

export function physioHomeCard() {
  if (!physioHasContent(getClientPhysio())) return null;
  const p = getClientPhysio();
  const value = p.totalSessions ? fill('ph_session_of', { n: Math.min(p.sessions.length, p.totalSessions), total: p.totalSessions })
    : (p.homeEx.length ? fill('ph_home_count', { n: p.homeEx.length }) : t('ph_open'));
  const note = p.totalSessions && p.homeEx.length ? fill('ph_home_count', { n: p.homeEx.length }) : '';
  return homeCard('physio', t('tab_physio'), value, note, function () { goClientMode('physio'); }, 'physio');
}

export function showClientPhysio() {
  const box = document.getElementById('client-physio');
  if (!box) return;
  box.innerHTML = '';
  const p = getClientPhysio();
  box.appendChild(phEl('h2', '', t('ph_client_title')));
  if (!physioHasContent(p)) {
    box.appendChild(clientStateCard('empty', t('ph_client_empty_title'), t('ph_client_empty'), 'physio'));
    return;
  }
  if (p.diagnosis || p.goals) {
    const about = phEl('div', 'about-box');
    if (p.diagnosis) about.appendChild(phEl('strong', 'ph-diag', p.diagnosis));
    if (p.goals) about.appendChild(phEl('p', '', p.goals));
    box.appendChild(about);
  }
  if (p.totalSessions || p.sessions.length) {
    const card = phEl('div', 'ph-card');
    card.appendChild(phProgressEl(p));
    const last = p.sessions[0];
    if (last) card.appendChild(phEl('div', 'ph-prog-sub', fill('ph_last_session', { d: phDateText(last.date) })));
    box.appendChild(card);
  }
  /* ألمك بعد الجلسات — من الأقدم للأحدث */
  const pains = p.sessions.filter(function (s) { return s.painAfter !== ''; }).slice(0, 10).reverse();
  if (pains.length >= 2) {
    const card = phEl('div', 'ph-card');
    card.appendChild(phEl('div', 'mod-sub', t('ph_pain_trend')));
    const bars = phEl('div', 'ph-bars');
    pains.forEach(function (s) {
      const col = phEl('div', 'ph-bar-col');
      const b = phEl('span', 'ph-bar-v');
      b.style.height = Math.max(6, s.painAfter * 10) + '%';
      b.classList.add(s.painAfter <= 3 ? 'ok' : s.painAfter <= 6 ? 'mid' : 'low');
      col.appendChild(b);
      col.appendChild(phEl('small', '', String(s.painAfter)));
      bars.appendChild(col);
    });
    card.appendChild(bars);
    const first = pains[0].painAfter, lastPain = pains[pains.length - 1].painAfter;
    card.appendChild(phEl('div', 'ph-prog-sub', lastPain < first ? fill('ph_pain_better', { a: first, b: lastPain }) : fill('ph_pain_same', { a: first, b: lastPain })));
    box.appendChild(card);
  }
  if (p.homeEx.length) {
    box.appendChild(phEl('h3', '', t('ph_home_title')));
    p.homeEx.forEach(function (x) {
      const row = phEl('div', 'ph-home-row client');
      row.appendChild(iconSvg('physio', 'ui-icon ph-home-icon'));
      const text = phEl('div', 'ph-home-text');
      text.appendChild(phEl('strong', '', x.name));
      const line = phHomeLine(x);
      if (line) text.appendChild(phEl('div', 'ex-meta', line));
      if (x.note) text.appendChild(phEl('div', 'ph-sess-notes', x.note));
      row.appendChild(text);
      box.appendChild(row);
    });
  }
}

const PW_MAP_HOSTS = /^https:\/\/((www\.)?google\.[a-z.]{2,8}\/maps|maps\.google\.[a-z.]{2,8}\/|maps\.app\.goo\.gl\/|goo\.gl\/maps\/|maps\.apple\.com\/)/i;

export function pwValidCoords(lat, lng) {
  return isFinite(lat) && isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && !(lat === 0 && lng === 0);
}

/* بيطلّع الإحداثيات من لينك الخريطة أو من «30.04, 31.23» مكتوبة */
export function pwParseMap(raw) {
  const text = String(raw || '').trim();
  if (!text) return { url: '', lat: null, lng: null, ok: true };
  const plain = text.match(/^(-?\d{1,2}(?:\.\d+)?)\s*[,،]\s*(-?\d{1,3}(?:\.\d+)?)$/);
  if (plain) {
    const la = Number(plain[1]), ln = Number(plain[2]);
    return pwValidCoords(la, ln) ? { url: '', lat: la, lng: ln, ok: true } : { ok: false };
  }
  if (!PW_MAP_HOSTS.test(text) || text.length > 400 || /[\s<>"']/.test(text)) return { ok: false };
  let decoded = text;
  try { decoded = decodeURIComponent(text); } catch (error) { decoded = text; }
  const pats = [/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/, /@(-?\d+\.\d+),(-?\d+\.\d+)/, /[?&](?:q|query|ll|destination|daddr|center)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/];
  for (let i = 0; i < pats.length; i++) {
    const m = decoded.match(pats[i]);
    if (m && pwValidCoords(Number(m[1]), Number(m[2]))) return { url: text, lat: Number(m[1]), lng: Number(m[2]), ok: true };
  }
  return { url: text, lat: null, lng: null, ok: true };
}

export function pwMapStatus(key, kind) {
  const el = document.getElementById('pw-map-status');
  if (!el) return;
  el.textContent = t(key);
  el.className = 'hint-text' + (kind ? ' pw-map-' + kind : '');
}

export function pwMapPaint() {
  const clear = document.getElementById('pw-map-clear');
  const has = !!(getPwMapState().url || getPwMapState().lat !== null);
  if (clear) clear.classList.toggle('hidden', !has);
  if (!has) pwMapStatus('pw_map_hint', '');
  else if (getPwMapState().lat !== null) pwMapStatus('pw_map_ok', 'ok');
  else pwMapStatus('pw_map_short', 'warn');
}

export function providerCoords(provider) {
  if (!provider) return null;
  const lat = Number(provider.workLat), lng = Number(provider.workLng);
  if (provider.workLat === null || provider.workLat === undefined || provider.workLat === '') return null;
  return pwValidCoords(lat, lng) ? { lat: lat, lng: lng } : null;
}

export function providerMapHref(provider) {
  if (!provider) return '';
  if (typeof provider.workMapUrl === 'string' && PW_MAP_HOSTS.test(provider.workMapUrl) && !/[\s<>"']/.test(provider.workMapUrl)) return provider.workMapUrl;
  const c = providerCoords(provider);
  return c ? 'https://www.google.com/maps/search/?api=1&query=' + c.lat + ',' + c.lng : '';
}

function distanceKm(a, b) {
  const R = 6371, toR = Math.PI / 180;
  const dLat = (b.lat - a.lat) * toR, dLng = (b.lng - a.lng) * toR;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * toR) * Math.cos(b.lat * toR) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function providerDistanceKm(provider) {
  if (!getTeamNear()) return null;
  const c = providerCoords(provider);
  return c ? distanceKm(getTeamNear(), c) : null;
}

export function kmText(km) {
  return fill('near_km', { n: km < 10 ? km.toFixed(1) : String(Math.round(km)) });
}

export function providerMapRow(provider, href) {
  const row = document.createElement('div');
  row.className = 'pw-line pw-map-line';
  const a = document.createElement('a');
  a.className = 'pw-map-link';
  a.href = href;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.append(glyphEl('pin', 'pw-icon'), document.createTextNode(' ' + t('pw_open_map')));
  row.appendChild(a);
  const km = providerDistanceKm(provider);
  if (km !== null) {
    const d = document.createElement('span');
    d.className = 'pw-dist';
    d.textContent = fill('near_away', { d: kmText(km) });
    row.appendChild(d);
  }
  return row;
}

export function runSeasonPlan3() {
/* أيقونات ADAM في features/glyphs.js */
hydrateGlyphs();
wireStoryCard();
}

/* ============================================================
   المخطط الموسمي — التخطيط الرياضي الكامل
   الموسم ← فترات ← بلوكات (شهور) ← أسابيع ← تمرينة ← تمرين.
   كل مستوى ليه: الهدف، العناصر اللي بنشتغل عليها، وشدة الحمل.
   نفس المحرّر بيشتغل لفريق (squad) ولعميل لوحده.
   الجلسات متخزنة مرة واحدة (sessions) والأيام بتشاور عليها — كده
   موسم كامل ٢٠ أسبوع بيفضل صغير جوه مستند واحد في الداتابيز.
   ============================================================ */

let PLAN_TEMPLATES = null;

const PLAN_TEMPLATE_FILES = ['run', 'field', 'gym', 'cf', 'swim', 'team', 'rc', 'other'];

/* البرامج كبيرة — بتتحمّل لما حد يفتح المخطط بس، مش مع البرنامج */
export async function planLoadTemplates() {
  if (PLAN_TEMPLATES) return PLAN_TEMPLATES;
  const mods = await Promise.all(PLAN_TEMPLATE_FILES.map(function (n) {
    return import('../library/plans-' + n + '.js').catch(function () { return {}; });
  }));
  PLAN_TEMPLATES = [];
  mods.forEach(function (m) {
    const arr = Object.keys(m).map(function (k) { return m[k]; }).filter(Array.isArray)[0] || [];
    PLAN_TEMPLATES = PLAN_TEMPLATES.concat(arr);
  });
  return PLAN_TEMPLATES;
}

/* نص ممكن يبقى {ar,en} (من البرنامج) أو نص عادي (كتبه المدرب) */
export function pv(v) {
  if (v && typeof v === 'object') return v[readLang()] || v.ar || v.en || '';
  return v || '';
}

export function planDef(list, id) {
  return list.filter(function (x) { return x.id === id; })[0] || null;
}

export function planCompName(id) { const c = planDef(PLAN_COMPONENTS, id); return c ? c[readLang()] : id; }

export function planPeriodType(id) {
  const f = planDef(PLAN_PERIOD_TYPES, id);
  if (f) return f;
  /* اسم مكتوب بإيد المدرب */
  return id ? { id: id, ar: id, en: id, color: '#8aa0b8' } : PLAN_PERIOD_TYPES[0];
}

export function planWeekTypeInfo(id) {
  const f = planDef(PLAN_WEEK_TYPES, id);
  return f || (id ? { id: id, ar: id, en: id } : null);
}

export function planLoadLevel(n) {
  const v = Number(n) || 0;
  return PLAN_LOAD_LEVELS.filter(function (l) { return v <= l.max; })[0] || PLAN_LOAD_LEVELS[PLAN_LOAD_LEVELS.length - 1];
}

/* ---------- البناء من البرنامج ---------- */

/* بداية الأسبوع: السبت للفرق، والعميل يختار (الافتراضي السبت) — الرقم هنا هو getDay بتاع جافاسكريبت */
function planWeekStartDay() {
  if (!readPlanCtx() || readPlanCtx().kind !== 'client') return 6;
  const v = readPlanCurrent() && readPlanCurrent().weekStart;
  return (typeof v === 'number' && v >= 0 && v <= 6) ? v : 6;
}

export function planAlignStart(plan) {
  if (!plan || !plan.start) return false;
  const want = planWeekStartDay();
  const d = planAddDays(plan.start, 0);
  const diff = (d.getDay() - want + 7) % 7;
  if (!diff) return false;
  plan.start = dateStamp(planAddDays(plan.start, -diff));
  return true;
}

function planAlignedCheck(plan) {
  if (!plan || !plan.start) return false;
  return ((planAddDays(plan.start, 0).getDay() - planWeekStartDay() + 7) % 7) !== 0;
}

/* ---------- وصف التمرين في سطر ---------- */

export function planItemName(it) {
  if (it.name) return pv(it.name);
  const e = it.libId ? libraryEntryById(it.libId) : null;
  return e ? exerciseLibName(e) : (it.libId || '');
}

export function planItemMedia(it) {
  const e = it.libId ? libraryEntryById(it.libId) : null;
  if (!e) return '';
  prepLibEntry(e);
  return libMediaUrl(e) || '';
}

export function planBasisText(it) {
  if (!it.intensity) return '';
  const b = planDef(PLAN_BASES, it.basis);
  if (!b) return it.intensity;
  if (b.id === 'rpe') return 'RPE ' + it.intensity;
  if (b.id === 'rir') return 'RIR ' + it.intensity;
  if (b.unit === '%') return String(it.intensity).replace('%', '') + '% ' + t('plan_of_' + b.id);
  return it.intensity + ' (' + b[readLang()] + ')';
}

export function planItemLine(it) { return planItemParts(it).join(' · '); }

/* نفس السطر لكن مقسّم لأجزاء — عشان شاشة اللاعب تعرضها كشرائح مفصولة بدل سطر واحد لازق */
function planItemParts(it) {
  const parts = [];
  let vol = '';
  const sets = Number(it.sets) || 0;
  if (it.kind === 'wod' && it.format) {
    const f = planDef(PLAN_WOD_FORMATS, it.format);
    vol = (f ? f[readLang()] : it.format) + (it.duration ? ' ' + it.duration : '');
  } else {
    const reps = it.reps ? String(it.reps) : '';
    const dist = it.distance ? String(it.distance) : '';
    if (sets > 1 && reps && dist) vol = sets + ' × ' + reps + ' × ' + dist;
    else if (reps && dist) vol = reps + ' × ' + dist;
    else if (sets && reps) vol = sets + ' × ' + reps;
    else if (dist) vol = (sets > 1 ? sets + ' × ' : '') + dist;
    else if (it.duration) vol = (sets > 1 ? sets + ' × ' : '') + it.duration;
    else if (sets) vol = sets + ' ' + t('plan_sets_word');
    if (it.duration && vol.indexOf(it.duration) === -1 && (reps || dist)) vol += ' · ' + it.duration;
  }
  if (vol) parts.push(vol);
  if (it.stroke) { const s = planDef(PLAN_STROKES, it.stroke); parts.push(s ? s[readLang()] : it.stroke); }
  if (it.time) parts.push(t('plan_target') + ' ' + it.time);
  const ib = planBasisText(it);
  if (ib) parts.push(ib);
  if (it.tempo) parts.push(t('ex_tempo') + ' ' + it.tempo);
  if (it.rest) {
    const rt = it.restType ? planDef(PLAN_REST_TYPES, it.restType) : null;
    parts.push(t('ex_rest') + ' ' + it.rest + (rt ? ' ' + rt[readLang()] : ''));
  }
  if (it.setRest) parts.push(t('plan_set_rest') + ' ' + it.setRest);
  return parts;
}

/* جلسة المخطط → نفس شكل عناصر الفريق (عشان تسجيل اللاعب يشتغل عليها) */
function planKindFallbackName(it, ix) {
  const k = PLAN_ITEM_KINDS.filter(function (x) { return x.id === it.kind; })[0];
  return (k ? k[readLang()] || k.ar : sqL('تمرين', 'Exercise')) + ' ' + (ix + 1);
}

export function planSessionItems(sess) {
  return ((sess && sess.items) || []).map(function (it, ix) {
    return {
      sec: (it.kind === 'warmup') ? 'warmup' : (it.kind === 'mobility' ? 'mobility' : 'main'),
      libId: it.libId || '', name: (planGroupLabel(sess, it) ? planGroupLabel(sess, it) + ') ' : '') + (planItemName(it) || planKindFallbackName(it, ix)), media: planItemMedia(it),
      sets: Number(it.sets) || 1, reps: planItemLine(it), chips: planItemParts(it), target: it.time ? String(it.time) : '', run: !!(it.kind !== 'wod' && (it.distance || (it.duration && !it.reps))), rest: '', rpe: '', line: true,
      purpose: pv(it.purpose), component: it.component || '',
      grp: (it.grp && sess.groups && sess.groups[it.grp]) ? it.grp : '', gsum: (it.grp && sess.groups && sess.groups[it.grp]) ? planGroupSummary(sess, it.grp) : ''
    };
  });
}

/* ---------- القراية والحفظ ---------- */

export function planDocId(kind, id) {
  return (kind === 'squad' ? 'sq__' : 'c__') + String(id || '').toLowerCase();
}

export async function planFetch(docId) {
  try {
    const snap = await getDoc(doc(db, 'seasonPlans', docId));
    return snap.exists() ? snap.data() : null;
  } catch (error) { return null; }
}

/* ---------- الرسم ---------- */

export function planEl(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

export function planInput(value, onChange, opts) {
  const o = opts || {};
  const inp = document.createElement(o.area ? 'textarea' : 'input');
  if (o.area) inp.rows = o.rows || 2;
  if (o.type) inp.type = o.type;
  if (o.ph) inp.placeholder = o.ph;
  if (o.cls) inp.className = o.cls;
  inp.value = pv(value);
  inp.disabled = !readPlanCtx().lead;
  inp.addEventListener('input', function () { onChange(o.type === 'number' ? Number(inp.value) : inp.value); planTouch(); });
  return inp;
}

export function planSelect(list, value, onChange, withEmpty) {
  const sel = document.createElement('select');
  if (withEmpty) { const o = document.createElement('option'); o.value = ''; o.textContent = withEmpty; sel.appendChild(o); }
  list.forEach(function (x) {
    const o = document.createElement('option');
    o.value = x.id;
    o.textContent = x[readLang()] || x.id;
    sel.appendChild(o);
  });
  sel.value = value || '';
  sel.disabled = !readPlanCtx().lead;
  sel.addEventListener('change', function () { onChange(sel.value); planTouch(); });
  return sel;
}

/* العناصر: المختارة كشرائح + «+ عنصر» بتفتح الباقي */
export function planChips(list, onChange) {
  const box = planEl('div', 'plan-chips');
  const draw = function () {
    box.innerHTML = '';
    list.forEach(function (id, i) {
      const c = planEl('span', 'plan-chip on', planCompName(id));
      if (readPlanCtx().lead) {
        const x = planEl('button', 'plan-chip-x', '×');
        x.type = 'button';
        x.setAttribute('aria-label', t('plan_remove'));
        x.addEventListener('click', function () { list.splice(i, 1); onChange(list); planTouch(); draw(); });
        c.appendChild(x);
      }
      box.appendChild(c);
    });
    if (!readPlanCtx().lead) { if (!list.length) box.appendChild(planEl('span', 'hint-text', '—')); return; }
    const add = planEl('button', 'plan-chip add', t('plan_add_comp'));
    add.type = 'button';
    add.addEventListener('click', function () {
      const pick = planEl('div', 'plan-chip-pick');
      PLAN_COMPONENTS.filter(function (c) { return list.indexOf(c.id) === -1; }).forEach(function (c) {
        const b = planEl('button', 'plan-chip', c[readLang()]);
        b.type = 'button';
        b.addEventListener('click', function () { list.push(c.id); onChange(list); planTouch(); draw(); });
        pick.appendChild(b);
      });
      add.replaceWith(pick);
    });
    box.appendChild(add);
  };
  draw();
  return box;
}

/* اختار من القايمة أو اكتب بنفسك */
export function planSelectFree(list, value, onChange) {
  const wrap = document.createElement('div');
  wrap.className = 'plan-free';
  const known = list.some(function (x) { return x.id === value; });
  const sel = document.createElement('select');
  list.forEach(function (x) {
    const o = document.createElement('option');
    o.value = x.id; o.textContent = x[readLang()] || x.id;
    sel.appendChild(o);
  });
  const co = document.createElement('option');
  co.value = '__custom'; co.textContent = readLang() === 'ar' ? '✎ اكتب بنفسك…' : '✎ Write your own…';
  sel.appendChild(co);
  const inp = document.createElement('input');
  inp.type = 'text';
  inp.placeholder = readLang() === 'ar' ? 'اكتب الاسم' : 'Type a name';
  const custom = !!value && !known;
  sel.value = custom ? '__custom' : (value || list[0].id);
  inp.value = custom ? value : '';
  inp.style.display = custom ? '' : 'none';
  sel.disabled = inp.disabled = !readPlanCtx().lead;
  sel.addEventListener('change', function () {
    if (sel.value === '__custom') { inp.style.display = ''; inp.focus(); if (inp.value.trim()) { onChange(inp.value.trim()); planTouch(); } return; }
    inp.style.display = 'none';
    onChange(sel.value); planTouch();
  });
  inp.addEventListener('input', function () { if (inp.value.trim()) { onChange(inp.value.trim()); planTouch(); } });
  inp.addEventListener('change', function () { if (inp.value.trim()) onChange(inp.value.trim()); });
  wrap.append(sel, inp);
  return wrap;
}

export function planLoadSlider(value, onChange) {
  const wrap = planEl('div', 'plan-load');
  const top = planEl('div', 'plan-load-top');
  const range = document.createElement('input');
  range.type = 'range'; range.min = '1'; range.max = '10'; range.step = '0.1';
  const start = Math.min(10, Math.max(1, Number(value) || 5));
  range.value = String(start);
  range.disabled = !readPlanCtx().lead;
  range.setAttribute('aria-label', t('plan_f_load'));
  const num = document.createElement('input');
  num.type = 'number'; num.min = '1'; num.max = '10'; num.step = '0.1'; num.inputMode = 'decimal';
  num.className = 'plan-load-num';
  num.value = String(start);
  num.disabled = !readPlanCtx().lead;
  const lab = planEl('span', 'plan-load-lab');
  const ticks = planEl('div', 'plan-load-ticks');
  for (let k = 1; k <= 10; k++) ticks.appendChild(planEl('span', '', String(k)));
  const paint = function () {
    const lv = planLoadLevel(range.value);
    lab.textContent = lv[readLang()] + ' · ' + range.value + '/10';
    lab.style.color = lv.color;
    range.style.accentColor = lv.color;
  };
  const apply = function (v) {
    v = Math.min(10, Math.max(1, Math.round(Number(v) * 10) / 10));
    if (!isFinite(v)) return;
    range.value = String(v);
    onChange(v); paint(); planTouch(); planPaintChart();
  };
  range.addEventListener('input', function () { num.value = range.value; apply(range.value); });
  num.addEventListener('input', function () { if (num.value !== '' && isFinite(Number(num.value))) { const v = Math.min(10, Math.max(1, Number(num.value))); range.value = String(v); onChange(Math.round(v * 10) / 10); paint(); planTouch(); planPaintChart(); } });
  num.addEventListener('change', function () { apply(num.value || range.value); num.value = range.value; });
  paint();
  top.append(range, num);
  wrap.append(top, ticks, lab);
  return wrap;
}

export function paintPlanSaveBar() {
  const bar = document.querySelector('#plan-savebar');
  if (!bar) return;
  bar.classList.toggle('dirty', getPlanDirty());
  const st = bar.querySelector('.plan-save-state');
  if (st) st.textContent = getPlanDirty() ? t('plan_unsaved') : t('plan_all_saved');
}

export function renderPlan() {
  const body = document.getElementById('plan-body');
  body.innerHTML = '';
  const plan = readPlanCurrent();
  const lead = readPlanCtx().lead;

  if (!lead) body.appendChild(planEl('p', 'sq-readonly', t('plan_readonly')));

  /* شريط الحفظ + البرامج */
  if (lead) {
    const bar = planEl('div', 'plan-savebar');
    bar.id = 'plan-savebar';
    const tplBtn = planEl('button', 'secondary', t('plan_templates_btn'));
    tplBtn.type = 'button';
    tplBtn.addEventListener('click', openPlanTemplates);
    const save = planEl('button', '', t('plan_save'));
    save.type = 'button';
    save.id = 'plan-save-btn';
    save.addEventListener('click', planSave);
    const asTpl = planEl('button', 'secondary', t('plan_save_as_tpl'));
    asTpl.type = 'button';
    asTpl.id = 'plan-as-tpl-btn';
    asTpl.addEventListener('click', planSaveAsTemplate);
    bar.append(tplBtn, asTpl, planEl('span', 'plan-save-state'), save);
    body.appendChild(bar);
    paintPlanSaveBar();
  }

  /* طباعة وتصدير (للكل، حتى لو القراية بس) */
  const prBar = planEl('div', 'plan-savebar');
  const prBtn = planEl('button', 'secondary', readLang() === 'ar' ? 'طباعة / تصدير (PDF · Word · Excel)' : 'Print / Export (PDF · Word · Excel)');
  prBtn.type = 'button';
  prBtn.id = 'plan-print-btn';
  prBtn.addEventListener('click', openPlanPrint);
  prBar.appendChild(prBtn);
  body.appendChild(prBar);

  /* الموسم */
  const season = planEl('div', 'plan-card plan-season');
  season.appendChild(planEl('h3', 'plan-h', t('plan_season')));
  const g1 = planEl('div', 'plan-grid2');
  const tl = planEl('label', 'plan-field', t('plan_f_title'));
  tl.appendChild(planInput(plan.title, function (v) { plan.title = v; }));
  const st = planEl('label', 'plan-field', t('plan_f_start'));
  st.appendChild(planInput(plan.start, function (v) { plan.start = v || todayStamp; planPaintChart(); }, { type: 'date' }));
  st.querySelector('input').addEventListener('change', function () { planAlignStart(plan); planTouch(); renderPlan(); });
  g1.append(tl, st);
  season.appendChild(g1);
  /* بداية الأسبوع */
  const arW = readLang() === 'ar';
  if (readPlanCtx().kind === 'client') {
    const wsl = planEl('label', 'plan-field', arW ? 'الأسبوع يبدأ يوم' : 'Week starts on');
    const wsel = document.createElement('select');
    days().forEach(function (nm, idx) { const o = document.createElement('option'); o.value = String((idx + 6) % 7); o.textContent = nm; wsel.appendChild(o); });
    wsel.value = String(planWeekStartDay());
    wsel.disabled = !readPlanCtx().lead;
    wsel.addEventListener('change', function () { plan.weekStart = Number(wsel.value); planAlignStart(plan); planTouch(); renderPlan(); });
    wsl.appendChild(wsel);
    season.appendChild(wsl);
  } else {
    season.appendChild(planEl('p', 'hint-text', arW ? 'يبدأ الأسبوع في الفرق يوم السبت.' : 'Team weeks start on Saturday.'));
  }
  if (readPlanCtx().lead && planAlignedCheck(plan)) {
    const fix = planEl('button', 'secondary', arW ? 'ظبّط بداية الموسم على يوم ' + days()[(planWeekStartDay() + 1) % 7] : 'Align season start to the week start');
    fix.type = 'button';
    fix.addEventListener('click', function () { planAlignStart(plan); planTouch(); renderPlan(); });
    season.appendChild(fix);
  }
  const gl = planEl('label', 'plan-field', t('plan_f_goal'));
  gl.appendChild(planInput(plan.goal, function (v) { plan.goal = v; }, { area: true, ph: t('plan_goal_ph') }));
  season.appendChild(gl);
  season.appendChild(planEl('div', 'plan-sub', t('plan_f_components')));
  season.appendChild(planChips(plan.components, function (l) { plan.components = l; }));
  body.appendChild(season);

  /* الرسمة */
  const chartCard = planEl('div', 'plan-card');
  chartCard.appendChild(planEl('h3', 'plan-h', t('plan_chart')));
  const chart = planEl('div', 'plan-chart');
  chart.id = 'plan-chart';
  chartCard.appendChild(chart);
  const legend = planEl('div', 'plan-legend');
  legend.id = 'plan-legend';
  chartCard.appendChild(legend);
  body.appendChild(chartCard);

  /* النهارده */
  const loc = planLocate(plan);
  const now = planEl('div', 'plan-now');
  if (loc && loc.entry) {
    const e = loc.entry;
    now.appendChild(planEl('strong', '', fill('plan_now_line', {
      w: e.n + 1, n: loc.total, period: planPeriodType(e.period.type)[readLang()], block: pv(e.block.name) || fill('plan_block_n', { n: e.bi + 1 })
    })));
    now.appendChild(planEl('span', '', loc.session ? (t('plan_today') + ': ' + pv(loc.session.title)) : t('plan_rest_today')));
  } else if (loc && loc.before) now.appendChild(planEl('strong', '', fill('plan_starts_in', { n: loc.days })));
  else if (loc && loc.after) now.appendChild(planEl('strong', '', t('plan_over')));
  body.appendChild(now);

  /* الفترات */
  const list = planEl('div', 'plan-periods');
  list.id = 'plan-periods';
  body.appendChild(list);
  renderPlanPeriods();

  if (lead) {
    const addP = planEl('button', 'secondary', t('plan_add_period'));
    addP.type = 'button';
    addP.addEventListener('click', function () {
      plan.periods.push({ type: 'spp', goal: '', components: [], blocks: [{ name: '', goal: '', components: [], weeks: [planNewWeek()] }] });
      planTouch(); renderPlanPeriods(); planPaintChart();
    });
    body.appendChild(addP);
  }

  /* بنك الجلسات */
  const bank = planEl('details', 'plan-card plan-bank');
  const sm = planEl('summary', '', fill('plan_sessions_bank', { n: Object.keys(plan.sessions).length }));
  bank.appendChild(sm);
  Object.keys(plan.sessions).forEach(function (key) {
    const s = plan.sessions[key];
    const row = planEl('div', 'plan-bank-row');
    const txt = planEl('div', 'plan-bank-txt');
    txt.appendChild(planEl('strong', '', pv(s.title) || key));
    txt.appendChild(planEl('span', '', fill('plan_used_n', { n: planUsage(key) }) + ' · RPE ' + (s.rpe || '-') + ' · ' + (s.items || []).length + ' ' + t('plan_items_word')));
    const open = planEl('button', 'link', lead ? t('plan_edit') : t('plan_view'));
    open.type = 'button';
    open.addEventListener('click', function () { openPlanSession(key, null); });
    row.append(txt, open);
    bank.appendChild(row);
  });
  if (lead) {
    const addS = planEl('button', 'secondary', t('plan_new_session'));
    addS.type = 'button';
    addS.addEventListener('click', function () {
      const key = planNewSessionKey();
      plan.sessions[key] = { title: '', goal: '', components: [], rpe: 6, duration: 60, items: [] };
      planTouch();
      openPlanSession(key, null);
    });
    bank.appendChild(addS);
  }
  body.appendChild(bank);

  if (readPlanCtx().kind === 'client' && lead) {
    const tip = planEl('p', 'hint-text', t('plan_client_tip'));
    body.appendChild(tip);
  }
  planPaintChart();
}

let planSheet;
export let PLAN_GROUP_LETTERS;
export function runSeasonPlan4() {
/* ---------- الشيت (يوم / جلسة / برامج) ---------- */

planSheet = document.getElementById('plan-sheet');
document.getElementById('plan-sheet-close').addEventListener('click', function () {
  planSheetClose();
  if (readPlanCurrent()) { renderPlanPeriods(); planPaintChart(); }
});
PLAN_GROUP_LETTERS = 'ABCDEFGHIJKLMNOP'.split('');
}

export function planSheetOpen(title) {
  document.getElementById('plan-sheet-title').textContent = title;
  const body = document.getElementById('plan-sheet-body');
  body.innerHTML = '';
  body.classList.remove('dir-form');
  planSheet.classList.remove('hidden');
  document.body.classList.add('focus-open');
  return body;
}

export function planSheetClose() {
  planSheet.classList.add('hidden');
  document.body.classList.remove('focus-open');
}

export function openPlanDay(w, d, n) {
  const date = planAddDays(readPlanCurrent().start, n * 7 + d);
  const body = planSheetOpen(days()[planWeekdayIndex(date)] + ' ' + date.getDate() + '/' + (date.getMonth() + 1) + ' · ' + fill('plan_week_n', { n: n + 1 }));
  const key = w.days[d] || '';
  if (!readPlanCtx().lead) {
    if (key && readPlanCurrent().sessions[key]) { planSheetClose(); openPlanSession(key, null); }
    else body.appendChild(planEl('p', 'hint-text', t('plan_rest_today')));
    return;
  }
  body.appendChild(planEl('div', 'plan-sub', t('plan_pick_session')));
  const list = planEl('div', 'plan-pick-list');
  const opt = function (k, label, sub) {
    const b = planEl('button', 'plan-pick' + (k === key ? ' on' : ''));
    b.type = 'button';
    b.appendChild(planEl('strong', '', label));
    if (sub) b.appendChild(planEl('span', '', sub));
    b.addEventListener('click', function () { w.days[d] = k; planTouch(); openPlanDay(w, d, n); });
    list.appendChild(b);
  };
  opt('', t('plan_rest_day'), '');
  Object.keys(readPlanCurrent().sessions).forEach(function (k) {
    const s = readPlanCurrent().sessions[k];
    opt(k, pv(s.title) || k, 'RPE ' + (s.rpe || '-') + ' · ' + (s.duration || '-') + ' ' + t('plan_min'));
  });
  body.appendChild(list);
  const acts = planEl('div', 'plan-row-acts');
  const neu = planEl('button', 'secondary', t('plan_new_session'));
  neu.type = 'button';
  neu.addEventListener('click', function () {
    const k = planNewSessionKey();
    readPlanCurrent().sessions[k] = { title: '', goal: '', components: [], rpe: 6, duration: 60, items: [] };
    w.days[d] = k;
    planTouch();
    openPlanSession(k, null);
  });
  acts.appendChild(neu);
  if (key && readPlanCurrent().sessions[key]) {
    const edit = planEl('button', '', t('plan_edit_this'));
    edit.type = 'button';
    edit.addEventListener('click', function () {
      /* الجلسة مستخدمة في أيام تانية؟ نسأل بوضوح: اليوم ده بس ولا كل الأيام */
      if (planUsage(key) > 1) {
        const ar = readLang() === 'ar';
        const box = planSheetOpen(ar ? 'ماذا تعدّل؟' : 'What to change?');
        box.appendChild(planEl('p', 'hint-text', ar
          ? 'هذه الجلسة مستخدمة في ' + planUsage(key) + ' أيام. على أيّها تريد تطبيق التعديل؟'
          : 'This session is used on ' + planUsage(key) + ' days. Where should the change apply?'));
        const only = planEl('button', '', ar ? 'هذا اليوم فقط (نسخة مستقلة)' : 'This day only (own copy)');
        only.type = 'button';
        only.addEventListener('click', function () {
          const k2 = planNewSessionKey();
          readPlanCurrent().sessions[k2] = JSON.parse(JSON.stringify(readPlanCurrent().sessions[key]));
          w.days[d] = k2;
          planTouch();
          openPlanSession(k2, null);
        });
        const all = planEl('button', 'secondary', ar ? 'كل الأيام التي فيها هذه الجلسة' : 'Every day that uses it');
        all.type = 'button';
        all.addEventListener('click', function () { openPlanSession(key, null); });
        box.append(only, all);
        return;
      }
      openPlanSession(key, null);
    });
    acts.appendChild(edit);
  }
  body.appendChild(acts);
}

/* ---------- مجموعات التمارين جوه الجلسة: سوبر سيت / دايرة / محطات ----------
   session.groups = { A: { type, rounds, rest, work, transition } }  و item.grp = 'A' */
const PLAN_GROUP_TYPES = [
  { id: 'superset', ar: 'سوبر سيت', en: 'Superset' },
  { id: 'triset', ar: 'ترايسيت (3 تمارين)', en: 'Tri-set' },
  { id: 'giant', ar: 'جاينت سيت', en: 'Giant set' },
  { id: 'circuit', ar: 'دايرة (سيركت)', en: 'Circuit' },
  { id: 'stations', ar: 'محطات', en: 'Stations' }
];

export function planGroupLabel(s, it) {
  if (!it || !it.grp || !s || !s.groups || !s.groups[it.grp]) return '';
  let n = 0;
  for (let k = 0; k < s.items.length; k++) { if (s.items[k].grp === it.grp) n++; if (s.items[k] === it) break; }
  return it.grp + n;
}

function planGroupType(g) { return planDef(PLAN_GROUP_TYPES, g && g.type) || PLAN_GROUP_TYPES[0]; }

export function planGroupSummary(s, letter) {
  const g = s.groups && s.groups[letter];
  if (!g) return '';
  const ar = readLang() === 'ar';
  const parts = [planGroupType(g)[readLang()]];
  if (g.rounds) parts.push(g.rounds + (ar ? ' لفّات' : ' rounds'));
  if (g.work) parts.push((ar ? 'عمل ' : 'work ') + g.work);
  if (g.transition) parts.push((ar ? 'انتقال ' : 'move ') + g.transition);
  if (g.rest) parts.push((ar ? 'راحة بين الجولات ' : 'rest ') + g.rest);
  return letter + ' · ' + parts.join(' · ');
}

export function planGroupsEditor(s, key) {
  const ar = readLang() === 'ar';
  const box = planEl('div', 'plan-groups');
  const letters = Object.keys(s.groups || {});
  box.appendChild(planEl('h3', 'plan-h', ar ? 'سوبر سيت ودواير ومحطات' : 'Supersets, circuits & stations'));
  if (!letters.length) box.appendChild(planEl('p', 'hint-text', ar ? 'لتجميع تمارين في سوبر سيت أو دائرة أو محطات، افتح التمرين واختر "المجموعة" منه.' : 'To group exercises into a superset, circuit or stations, open an exercise and pick its group.'));
  letters.forEach(function (L) {
    const g = s.groups[L];
    const card = planEl('div', 'plan-group');
    card.appendChild(planEl('strong', '', planGroupSummary(s, L)));
    if (readPlanCtx().lead) {
      const grid = planEl('div', 'plan-grid3');
      const tl = planEl('label', 'plan-field', ar ? 'النوع' : 'Type');
      tl.appendChild(planSelect(PLAN_GROUP_TYPES, g.type, function (v) { g.type = v; openPlanSession(key, null); }));
      const rl = planEl('label', 'plan-field', ar ? 'عدد اللفّات' : 'Rounds');
      rl.appendChild(planInput(g.rounds, function (v) { g.rounds = Number(v) || ''; }, { type: 'number' }));
      const rs = planEl('label', 'plan-field', ar ? 'راحة بين الجولات' : 'Rest between rounds');
      rs.appendChild(planInput(g.rest, function (v) { g.rest = v; }, { ph: '90s' }));
      grid.append(tl, rl, rs);
      if (g.type === 'circuit' || g.type === 'stations') {
        const wl = planEl('label', 'plan-field', ar ? 'زمن العمل في المحطة' : 'Work time per station');
        wl.appendChild(planInput(g.work, function (v) { g.work = v; }, { ph: '40s' }));
        const tr = planEl('label', 'plan-field', ar ? 'زمن الانتقال' : 'Transition');
        tr.appendChild(planInput(g.transition, function (v) { g.transition = v; }, { ph: '20s' }));
        grid.append(wl, tr);
      }
      card.appendChild(grid);
      const un = planEl('button', 'link sq-del', ar ? 'فكّ المجموعة' : 'Ungroup');
      un.type = 'button';
      un.addEventListener('click', function () { s.items.forEach(function (it) { if (it.grp === L) delete it.grp; }); planNormalizeGroups(s); planTouch(); openPlanSession(key, null); });
      card.appendChild(un);
    }
    box.appendChild(card);
  });
  return box;
}

/* كل زرار نوع بيفتح مكتبة جاهزة تناسبه بدل ما يفتح عنصر فاضي */
export const PLAN_KIND_LIB = { strength: 'strength', warmup: 'warmup', mobility: 'mobility', drill: 'speed', wod: 'conditioning' };

export let PLAN_KIND_PRESETS;
export function runSeasonPlan5() {
PLAN_KIND_PRESETS = { swim: SWIM_PRESETS, run: RUN_PRESETS, timed: TIMED_PRESETS };
}

export function planAddBlank(s, key, kindId) {
  const it = { kind: kindId, name: '', sets: kindId === 'wod' ? undefined : 1 };
  if (it.sets === undefined) delete it.sets;
  s.items.push(it);
  planTouch();
  openPlanSession(key, s.items.length - 1);
}

/* ---------- العميل: نقل أسبوع للبرنامج ---------- */

function planItemToExercise(it) {
  const e = it.libId ? libraryEntryById(it.libId) : null;
  const vals = {
    sets: Number(it.sets) || 1, reps: it.reps || '', rest: it.rest || '', tempo: it.tempo || '',
    distance: it.distance || '', duration: it.duration || it.time || '',
    intensity: it.basis === 'rpe' ? it.intensity : '', intensityKind: it.basis === 'rir' ? 'rir' : ''
  };
  if (it.basis === 'rir') vals.intensity = it.intensity;
  const cues = [pv(it.purpose) ? t('plan_purpose') + ': ' + pv(it.purpose) : '', planItemLine(it), pv(it.note)].filter(Boolean).join('\n');
  let ex;
  if (e) { prepLibEntry(e); ex = buildLibExercise(e, Object.assign(vals, { cues: cues })); if (it.name) ex.name = pv(it.name); }
  else ex = makeExercise({ name: planItemName(it), sets: vals.sets, reps: it.reps || it.distance || it.duration || '', rest: it.rest || '', tempo: it.tempo || '', duration: vals.duration, distance: vals.distance, cues: cues });
  if (it.basis === '1rm' && it.intensity) ex.load = String(it.intensity).replace('%', '') + '% 1RM';
  ex.goal = pv(it.purpose);
  return ex;
}

export function planSessionToDay(sess) {
  const day = normalizeDay({ title: pv(sess.title), sections: {} });
  (sess.items || []).forEach(function (it) {
    const sec = it.kind === 'warmup' ? 'warmup' : (it.kind === 'mobility' ? 'mobility' : ((it.kind === 'run' || it.kind === 'swim' || it.kind === 'timed') ? 'cardio' : 'main'));
    day.sections[sec].push(planItemToExercise(it));
  });
  return day;
}

/* ---------- العميل: كارت «فين إنت في الموسم» ---------- */

export async function renderClientPlanCard() {
  const box = document.getElementById('client-plan-card');
  if (!box || !readClientEmail()) return;
  box.innerHTML = '';
  box.classList.add('hidden');
  const plan = await planFetch(planDocId('client', readClientEmail()));
  if (!plan) return;
  const loc = planLocate(plan);
  if (!loc || !loc.entry) return;
  await ensureExtraLibrary();
  const e = loc.entry;
  const pt = planPeriodType(e.period.type);
  box.classList.remove('hidden');
  box.style.borderInlineStartColor = pt.color;
  box.appendChild(planEl('div', 'cpc-kicker', fill('plan_now_line', { w: e.n + 1, n: loc.total, period: pt[readLang()], block: pv(e.block.name) || fill('plan_block_n', { n: e.bi + 1 }) })));
  const goal = pv(e.block.goal) || pv(e.period.goal);
  if (goal) box.appendChild(planEl('p', 'cpc-goal', t('plan_week_goal') + ': ' + goal));
  const lv = planLoadLevel(e.week.load);
  const row = planEl('div', 'cpc-row');
  const ld = planEl('span', 'cpc-load', t('plan_f_load') + ' ' + e.week.load + '/10 · ' + lv[readLang()]);
  ld.style.color = lv.color;
  row.appendChild(ld);
  (e.block.components.length ? e.block.components : e.period.components).slice(0, 4).forEach(function (c) { row.appendChild(planEl('span', 'plan-chip on', planCompName(c))); });
  box.appendChild(row);
  if (loc.session) {
    box.appendChild(planEl('div', 'cpc-today', t('plan_today') + ': ' + pv(loc.session.title) + (pv(loc.session.goal) ? ' — ' + pv(loc.session.goal) : '')));
    const det = planEl('details', 'cpc-det');
    det.appendChild(planEl('summary', '', t('plan_today_details')));
    (loc.session.items || []).forEach(function (it) {
      const li = planEl('div', 'cpc-item');
      li.appendChild(planEl('strong', '', planItemName(it)));
      const line = planItemLine(it);
      if (line) li.appendChild(planEl('span', '', line));
      if (pv(it.purpose)) li.appendChild(planEl('em', '', t('plan_purpose') + ': ' + pv(it.purpose)));
      det.appendChild(li);
    });
    box.appendChild(det);
  } else box.appendChild(planEl('div', 'cpc-today', t('plan_rest_today')));
}

export function runSeasonPlan6() {
/* المدرب يفتح المخطط الموسمي للعميل من جوه برنامجه */
document.getElementById('open-print-coach-btn').addEventListener('click', openClientPrint);
document.getElementById('open-plan-coach-btn').addEventListener('click', function () {
  if (!readCurrentClient()) return;
  saveCurrentDay();
  openPlan({ kind: 'client', id: readCurrentClient(), name: readCurrentClientName(), lead: true, viewers: [readCurrentClient()], returnScreen: coachScreen, sport: getCurrentClientSport() || '' });
});
}
