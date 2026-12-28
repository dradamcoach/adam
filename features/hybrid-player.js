/*
 * مشغّل التمرين الهجين (تصميم C، شاشتا 68 و 69):
 * القوة = جدول مجموعات/وزن + مؤقت راحة مصغّر + تسجيل بلمسة مع تراجع + RPE اختياري.
 * الزمني / HIIT / الدائرة = مؤقت دائري 1:1.
 */
import { L, el, btn, lsGet, lsSet, toast, closeOverlay } from './c-kit.js?v=1';
import { requireSafety } from './store-p0.js?v=2';

const LOG_KEY = 'adam-hybrid-log-v1';

const DEMO = {
  strength: [
    { nameAr: 'ضغط صدر بالبار', nameEn: 'Barbell bench press', sets: 4, reps: 8, weight: 40, rest: 90 },
    { nameAr: 'سحب أرضي', nameEn: 'Barbell row', sets: 4, reps: 8, weight: 35, rest: 90 },
    { nameAr: 'ضغط كتف', nameEn: 'Overhead press', sets: 3, reps: 10, weight: 20, rest: 75 }
  ],
  timed: [
    { nameAr: 'بيربي', nameEn: 'Burpee', work: 40, rest: 20 },
    { nameAr: 'قفز للحبل', nameEn: 'Jump rope', work: 40, rest: 20 },
    { nameAr: 'متسلق الجبل', nameEn: 'Mountain climber', work: 40, rest: 20 }
  ]
};

let state = null;
let tick = 0;

function logAll() { return lsGet(LOG_KEY, { sets: [], undo: null }); }
function saveLog(v) { lsSet(LOG_KEY, v); }

function fmt(sec) {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
}

function closePlayer() {
  if (tick) { clearInterval(tick); tick = 0; }
  const hyb = document.getElementById('hyb-player');
  if (hyb) hyb.remove();
  const music = document.getElementById('hyb-music');
  if (music) music.remove();
  state = null;
}

function musicBar() {
  let bar = document.getElementById('hyb-music');
  if (bar) bar.remove();
  bar = el('div', 'hyb-music');
  bar.id = 'hyb-music';
  const sp = el('a', '', 'Spotify');
  sp.href = 'https://open.spotify.com/';
  sp.target = '_blank';
  sp.rel = 'noopener noreferrer';
  const yt = el('a', '', 'YouTube Music');
  yt.href = 'https://music.youtube.com/';
  yt.target = '_blank';
  yt.rel = 'noopener noreferrer';
  bar.append(sp, yt);
  document.body.appendChild(bar);
}

function startRest(sec) {
  state.restLeft = sec;
  state.restOn = true;
  paint();
}

function logSet(exIndex, setIndex) {
  const log = logAll();
  const row = { ex: exIndex, set: setIndex, at: Date.now(), rpe: state.rpe || null };
  log.undo = { prev: log.sets.slice() };
  log.sets.push(row);
  saveLog(log);
  const ex = state.list[exIndex];
  startRest(ex.rest || 60);
  showUndo();
}

function undoLog() {
  const log = logAll();
  if (!log.undo) return;
  log.sets = log.undo.prev;
  log.undo = null;
  saveLog(log);
  toast(L('تم التراجع عن آخر تسجيل.', 'Last log undone.'));
  paint();
}

function showUndo() {
  let box = document.getElementById('cplus-toast');
  if (!box) {
    box = el('div', 'cplus-toast');
    box.id = 'cplus-toast';
    document.body.appendChild(box);
  }
  box.innerHTML = '';
  box.appendChild(el('span', '', L('سُجّلت المجموعة.', 'Set logged.')));
  box.appendChild(btn('', L('تراجع', 'Undo'), undoLog));
  box.classList.add('on');
  clearTimeout(showUndo.t);
  showUndo.t = setTimeout(function () { box.classList.remove('on'); }, 4500);
}

function logged(ex, set) {
  return logAll().sets.some(function (r) { return r.ex === ex && r.set === set; });
}

function paintStrength(inner) {
  const mini = el('div', 'hyb-mini');
  mini.appendChild(el('span', '', L('مؤقت الراحة', 'Rest timer')));
  const clock = el('b', '', fmt(state.restOn ? state.restLeft : 0));
  clock.id = 'hyb-rest-clock';
  mini.appendChild(clock);
  mini.appendChild(btn('cplus-pill', state.restOn ? L('إيقاف', 'Stop') : L('راحة 60', 'Rest 60'), function () {
    if (state.restOn) { state.restOn = false; state.restLeft = 0; }
    else startRest(60);
    paint();
  }));
  inner.appendChild(mini);

  state.list.forEach(function (ex, ei) {
    const card = el('div', 'cplus-card');
    card.appendChild(el('b', '', L(ex.nameAr, ex.nameEn)));
    const table = el('table', 'hyb-table');
    table.innerHTML = '<thead><tr><th>' + L('مجموعة', 'Set') + '</th><th>' + L('تكرار', 'Reps') + '</th><th>' + L('وزن', 'Weight') + '</th><th></th></tr></thead>';
    const tb = document.createElement('tbody');
    for (let s = 0; s < ex.sets; s++) {
      const tr = document.createElement('tr');
      if (logged(ei, s)) tr.className = 'done';
      tr.innerHTML = '<td>' + (s + 1) + '</td>';
      const reps = document.createElement('td');
      const ri = document.createElement('input');
      ri.type = 'number'; ri.inputMode = 'numeric'; ri.value = ex.reps; ri.setAttribute('aria-label', L('تكرار', 'Reps'));
      reps.appendChild(ri);
      const wt = document.createElement('td');
      const wi = document.createElement('input');
      wi.type = 'number'; wi.inputMode = 'decimal'; wi.value = ex.weight; wi.setAttribute('aria-label', L('وزن', 'Weight'));
      wt.appendChild(wi);
      const act = document.createElement('td');
      const logBtn = btn('cplus-pill' + (logged(ei, s) ? ' on' : ''), logged(ei, s) ? L('تم', 'Done') : L('سجّل', 'Log'), function () {
        if (!logged(ei, s)) logSet(ei, s);
      });
      act.appendChild(logBtn);
      tr.append(reps, wt, act);
      tb.appendChild(tr);
    }
    table.appendChild(tb);
    card.appendChild(table);
    inner.appendChild(card);
  });

  const rpeCard = el('div', 'cplus-card');
  rpeCard.appendChild(el('b', '', L('مجهود المجموعة (اختياري) 1–10', 'Set effort (optional) 1–10')));
  const rpe = el('div', 'hyb-rpe');
  for (let i = 1; i <= 10; i++) {
    const b = btn(state.rpe === i ? 'on' : '', String(i), function () { state.rpe = i; paint(); });
    rpe.appendChild(b);
  }
  rpeCard.appendChild(rpe);
  inner.appendChild(rpeCard);
}

function paintTimed(inner) {
  const wrap = el('div', 'hyb-circle-wrap');
  const circle = el('div', 'hyb-circle');
  circle.id = 'hyb-circle';
  const num = el('b', '', fmt(state.timedLeft));
  num.id = 'hyb-timed-clock';
  circle.appendChild(num);
  circle.appendChild(el('small', '', state.phase === 'work' ? L('عمل', 'Work') : L('راحة', 'Rest')));
  wrap.appendChild(circle);
  const ex = state.timed[state.timedIndex] || state.timed[0];
  wrap.appendChild(el('b', '', L(ex.nameAr, ex.nameEn)));
  wrap.appendChild(el('p', 'cplus-hint', L('جولة ', 'Round ') + (state.timedIndex + 1) + ' / ' + state.timed.length));
  const row = el('div', 'cplus-row');
  row.appendChild(btn('cplus-main', state.timedOn ? L('إيقاف', 'Pause') : L('ابدأ', 'Start'), function () {
    state.timedOn = !state.timedOn;
    paint();
  }));
  row.appendChild(btn('cplus-sec', L('التالي', 'Next'), function () {
    state.timedIndex = (state.timedIndex + 1) % state.timed.length;
    state.phase = 'work';
    state.timedLeft = state.timed[state.timedIndex].work;
    paint();
  }));
  wrap.appendChild(row);
  inner.appendChild(wrap);
}

function paint() {
  const root = document.getElementById('hyb-player');
  if (!root || !state) return;
  const inner = root.querySelector('.hyb-inner');
  inner.innerHTML = '';
  const top = el('div', 'hyb-top');
  top.appendChild(btn('link co-back', L('إغلاق', 'Close'), closePlayer));
  top.appendChild(el('h2', '', L('مشغّل التمرين', 'Workout player')));
  inner.appendChild(top);
  const tog = el('div', 'hyb-toggle');
  tog.appendChild(btn('cplus-pill' + (state.view === 'strength' ? ' on' : ''), L('قوة', 'Strength'), function () {
    state.view = 'strength'; paint();
  }));
  tog.appendChild(btn('cplus-pill' + (state.view === 'timed' ? ' on' : ''), L('زمني / دائرة', 'Timed / circuit'), function () {
    state.view = 'timed'; paint();
  }));
  inner.appendChild(tog);
  if (state.view === 'strength') paintStrength(inner);
  else paintTimed(inner);
  inner.appendChild(el('div', 'hyb-spacer'));
}

function ensureTick() {
  if (tick) return;
  tick = setInterval(function () {
    if (!state) return;
    if (state.restOn && state.restLeft > 0) {
      state.restLeft -= 1;
      const c = document.getElementById('hyb-rest-clock');
      if (c) c.textContent = fmt(state.restLeft);
      if (state.restLeft <= 0) { state.restOn = false; toast(L('انتهت الراحة.', 'Rest is over.')); }
    }
    if (state.view === 'timed' && state.timedOn && state.timedLeft > 0) {
      state.timedLeft -= 1;
      const c = document.getElementById('hyb-timed-clock');
      if (c) c.textContent = fmt(state.timedLeft);
      if (state.timedLeft <= 0) {
        if (state.phase === 'work') {
          state.phase = 'rest';
          state.timedLeft = (state.timed[state.timedIndex] || {}).rest || 20;
        } else {
          state.phase = 'work';
          state.timedIndex = (state.timedIndex + 1) % state.timed.length;
          state.timedLeft = state.timed[state.timedIndex].work;
        }
        paint();
      }
    }
  }, 1000);
}

export function openHybrid(view) {
  requireSafety(function () {
    closeOverlay();
    closePlayer();
    state = {
      view: view === 'timed' ? 'timed' : 'strength',
      list: DEMO.strength.map(function (x) { return Object.assign({}, x); }),
      timed: DEMO.timed.map(function (x) { return Object.assign({}, x); }),
      restOn: false, restLeft: 0, rpe: null,
      timedOn: false, timedIndex: 0, phase: 'work', timedLeft: DEMO.timed[0].work
    };
    const root = el('div', 'hyb');
    root.id = 'hyb-player';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.appendChild(el('div', 'hyb-inner'));
    document.body.appendChild(root);
    musicBar();
    const bar = document.getElementById('hyb-music');
    if (bar) root.appendChild(bar);
    paint();
    ensureTick();
  });
}

export function bootHybrid() {
  const train = document.getElementById('client-training');
  function inject() {
    const host = document.getElementById('client-training');
    if (!host || document.getElementById('cplus-open-hybrid')) return;
    const b = btn('cplus-main cplus-entry', L('افتح مشغّل التمرين', 'Open workout player'), function () { openHybrid('strength'); });
    b.id = 'cplus-open-hybrid';
    host.insertBefore(b, host.firstChild);
  }
  inject();
  setInterval(inject, 1500);
  window.ADAM_C = window.ADAM_C || {};
  window.ADAM_C.openHybrid = openHybrid;
  window.ADAM_C.closeHybrid = closePlayer;
}
