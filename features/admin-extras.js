/*
 * لوحة صاحب المنصة والمسابقات والنقط والعلاج الطبيعي.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من bindAdminExtras() (الدوال get*() بترجّع القيمة الحالية من app.js).
 */
import { doc, collection, getDocs, query, where } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getDoc } from './db-read.js?v=1';
import { COACH_EMAIL } from '../firebase-config.js';
import { glyph, glyphKey, glyphEl } from './glyphs.js?v=2';
import { todayStamp } from './shapes.js?v=2';
import { ENG_LEVELS } from './lists.js?v=4';
import { UI_ICONS } from './art.js?v=4';

let openSocSheet;
let modalityName, modalityById, setDoc, addDoc, updateDoc, deleteDoc, EXERCISE_LIBRARY, MODALITY_PROTOCOLS, db, t, fill, setStatusMessage, sportById, approvedScopes, addFig, iconSvg, allFoods, isFullAdminAccount, askAiConsent, saveInbodyDoc, renderInbodyList, notify, scriptCall, engIsSelf, engShift, engBits, engDaysWord, engDaysBetween, engWeekdayName, engToast, socMe, socPair, socShortName, socMenu, readLang, readProgressTargetEmail, readCurrentProviderEmail, getClientActivity, getClientRecord, readClientName, getCoachBasicsData, getInbodyEntries, getENG_REST, readEngStats, getPH_ROM;

export function bindAdminExtras(deps) {
  ({ openSocSheet, modalityName, modalityById, setDoc, addDoc, updateDoc, deleteDoc, EXERCISE_LIBRARY, MODALITY_PROTOCOLS, db, t, fill, setStatusMessage, sportById, approvedScopes, addFig, iconSvg, allFoods, isFullAdminAccount, askAiConsent, saveInbodyDoc, renderInbodyList, notify, scriptCall, engIsSelf, engShift, engBits, engDaysWord, engDaysBetween, engWeekdayName, engToast, socMe, socPair, socShortName, socMenu, readLang, readProgressTargetEmail, readCurrentProviderEmail, getClientActivity, getClientRecord, readClientName, getCoachBasicsData, getInbodyEntries, getENG_REST, readEngStats, getPH_ROM } = deps);
}

/* ---------- لوحة صاحب المنصة ---------- */

export async function loadSocialAdmin() {
  const box = document.getElementById('social-admin-body');
  if (!box) return;
  box.innerHTML = '';
  const msg = document.createElement('p');
  msg.className = 'message';
  let approval = true;
  try {
    const cfg = await getDoc(doc(db, 'appConfig', 'social'));
    approval = !(cfg.exists() && cfg.data().approval === false);
  } catch (e) { approval = true; }

  const toggle = document.createElement('label');
  toggle.className = 'eng-nudge-toggle';
  const cb = document.createElement('input');
  cb.type = 'checkbox';
  cb.checked = approval;
  cb.id = 'soc-admin-approval';
  cb.addEventListener('change', async function () {
    try {
      await setDoc(doc(db, 'appConfig', 'social'), { approval: cb.checked, updatedAt: new Date().toISOString() });
      setStatusMessage(msg, t('soc_admin_saved'), 'success');
    } catch (e) { msg.textContent = t('problem') + ((e && e.message) || ''); }
  });
  const tl = document.createElement('span');
  tl.textContent = t('soc_admin_approval');
  toggle.append(cb, tl);
  box.append(toggle, msg);

  let all = [];
  try {
    const snap = await getDocs(collection(db, 'friendships'));
    all = snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); });
  } catch (e) { all = []; }

  const review = all.filter(function (f) { return f.status === 'review'; });
  const h1 = document.createElement('h4');
  h1.textContent = fill('soc_admin_review', { n: review.length });
  box.appendChild(h1);
  if (!review.length) box.appendChild(Object.assign(document.createElement('p'), { className: 'hint-text', textContent: t('soc_admin_none') }));
  review.forEach(function (f) {
    const row = document.createElement('div');
    row.className = 'soc-admin-row';
    const txt = document.createElement('span');
    txt.textContent = (f.fromName || f.from) + ' ⇄ ' + (f.toName || f.to);
    const small = document.createElement('small');
    small.setAttribute('dir', 'ltr');
    small.textContent = f.from + ' ⇄ ' + f.to;
    const ok = document.createElement('button');
    ok.type = 'button';
    ok.className = 'soc-yes';
    ok.textContent = t('soc_admin_ok');
    ok.addEventListener('click', async function () {
      try {
        await updateDoc(doc(db, 'friendships', f.id), { status: 'active', updatedAt: new Date().toISOString() });
        notify([f.from, f.to], 'friend_ok_admin', { target: 'friends', params: function () { return {}; } });
        loadSocialAdmin();
      } catch (e) { msg.textContent = t('problem') + ((e && e.message) || ''); }
    });
    const no = document.createElement('button');
    no.type = 'button';
    no.className = 'soc-no';
    no.textContent = t('soc_admin_no');
    no.addEventListener('click', async function () {
      try { await deleteDoc(doc(db, 'friendships', f.id)); loadSocialAdmin(); } catch (e) { msg.textContent = t('problem'); }
    });
    const info = document.createElement('div');
    info.className = 'soc-admin-info';
    info.append(txt, small);
    row.append(info, ok, no);
    box.appendChild(row);
  });

  /* البلاغات */
  let reports = [];
  try {
    const snap = await getDocs(collection(db, 'reports'));
    reports = snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); })
      .sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
  } catch (e) { reports = []; }
  const h2 = document.createElement('h4');
  h2.textContent = fill('soc_admin_reports', { n: reports.length });
  box.appendChild(h2);
  if (!reports.length) box.appendChild(Object.assign(document.createElement('p'), { className: 'hint-text', textContent: t('soc_admin_none') }));
  reports.forEach(function (r) {
    const row = document.createElement('div');
    row.className = 'soc-admin-row report';
    const info = document.createElement('div');
    info.className = 'soc-admin-info';
    const a = document.createElement('span');
    a.textContent = t('soc_reason_' + (r.reason || 'other')) + (r.story ? ' · ' + t(/^post:/.test(r.story) ? 'soc_admin_on_post' : 'soc_admin_on_story') : '');
    const b = document.createElement('small');
    b.setAttribute('dir', 'ltr');
    b.textContent = r.from + ' → ' + r.about + ' · ' + String(r.createdAt || '').slice(0, 16).replace('T', ' ');
    info.append(a, b);
    row.appendChild(info);
    const pair = socPair(r.from, r.about);
    const cut = document.createElement('button');
    cut.type = 'button';
    cut.className = 'soc-no';
    cut.textContent = t('soc_admin_cut');
    cut.addEventListener('click', async function () {
      try { await deleteDoc(doc(db, 'friendships', pair)); } catch (e) { /* ممكن تكون اتمسحت */ }
      try { if (/^post:/.test(r.story)) await deleteDoc(doc(db, 'posts', r.story.slice(5))); else if (r.story) await deleteDoc(doc(db, 'stories', r.story)); } catch (e) { /* عادي */ }
      try { await deleteDoc(doc(db, 'reports', r.id)); } catch (e) { /* عادي */ }
      loadSocialAdmin();
    });
    const done = document.createElement('button');
    done.type = 'button';
    done.className = 'soc-yes';
    done.textContent = t('soc_admin_dismiss');
    done.addEventListener('click', async function () {
      try { await deleteDoc(doc(db, 'reports', r.id)); loadSocialAdmin(); } catch (e) { /* عادي */ }
    });
    row.append(cut, done);
    box.appendChild(row);
  });

  /* ستوري النهارده */
  let stories = [];
  try {
    const snap = await getDocs(collection(db, 'stories'));
    const now = new Date().toISOString();
    stories = snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); }).filter(function (s) { return s.expiresAt > now; });
  } catch (e) { stories = []; }
  const h3 = document.createElement('h4');
  h3.textContent = fill('soc_admin_stories', { n: stories.length, f: all.filter(function (f) { return f.status === 'active'; }).length });
  box.appendChild(h3);
  const grid = document.createElement('div');
  grid.className = 'soc-admin-stories';
  stories.forEach(function (s) {
    const cell = document.createElement('div');
    cell.className = 'soc-admin-story';
    if (String(s.photo || '').indexOf('data:image/jpeg;base64,') === 0) {
      const img = document.createElement('img');
      img.src = s.photo;
      img.alt = '';
      cell.appendChild(img);
    }
    const cap = document.createElement('small');
    cap.textContent = (s.name || s.owner) + (s.caption ? ' — ' + s.caption : '');
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'soc-no';
    del.textContent = t('soc_delete_story');
    del.addEventListener('click', async function () {
      try { await deleteDoc(doc(db, 'stories', s.id)); loadSocialAdmin(); } catch (e) { /* عادي */ }
    });
    cell.append(cap, del);
    grid.appendChild(cell);
  });
  box.appendChild(grid);
}

/* ============================================================
   المسابقات + متجر النقط + الدعوات
   ------------------------------------------------------------
   challenges/{id}   = { emoji, title{ar,en}, desc{ar,en}, metric, target, start, end,
                         kind, sport, teams[], prize{ar,en}, bonusXp, status, winners[] }
   entries/{id__email} = { challenge, email, name, team, joinedAt }   (خاص — مش بيبان لحد)
   الترتيب بيتحسب على السيرفر (Apps Script) من حلقات كل مشترك، وبيرجع
   أسماء مختصرة وأرقام بس — من غير إيميلات.
   rewards/{id}      = { emoji, title{ar,en}, cost, stock, active }
   redemptions/{id}  = { email, name, reward, title, cost, status, createdAt }
   bonus/{email}     = { items: [{ id, xp, reason, day }] }   نقط هدية من صاحب المنصة
   الرصيد = كل النقط اللي كسبها − اللي صرفه في المتجر
   ============================================================ */

export const CHAL_METRICS = ['stars', 'train_days', 'active_days', 'water_days', 'food_days', 'km', 'xp', 'sport'];

let chalList = [];

let chalJoined = {};

let chalBoards = {};

let rewardsList = [];

let myRedemptions = [];

export let chalLoaded = false;

export function chalL(obj) { return (obj && (obj[readLang()] || obj.ar || obj.en)) || ''; }

function chalMetricUnit(metric) { return t('chal_unit_' + metric); }

function chalLive(ch) { return ch.status !== 'ended' && ch.start <= todayStamp && ch.end >= todayStamp; }

function chalUpcoming(ch) { return ch.status !== 'ended' && ch.start > todayStamp; }

function chalDaysLeft(ch) { return Math.max(0, engDaysBetween(todayStamp, ch.end)) + 1; }

/* قيمتي في المسابقة من الحلقات اللي على الموبايل — نفس حساب السيرفر */
function chalMyValue(ch) {
  if (!readEngStats()) return 0;
  const days = readEngStats().days || {};
  let v = 0;
  Object.keys(days).forEach(function (s) {
    if (s < ch.start || s > ch.end) return;
    const d = days[s];
    const m = d[0], a = d[1] & 7;
    const rest = !!(m & getENG_REST());
    const real = (m & 7) & ~(rest ? 1 : 0);
    const availN = engBits(a);
    const star = availN > 0 && real > 0 && (m & a) === a;
    const neutral = availN === 0 || (rest && availN === 1);
    const counts = !neutral && real > 0 && engBits(m & 7) >= Math.min(2, availN);
    if (ch.metric === 'stars' && star) v += 1;
    else if (ch.metric === 'train_days' && (m & 1) && !rest) v += 1;
    else if (ch.metric === 'active_days' && counts) v += 1;
    else if (ch.metric === 'water_days' && (m & 4)) v += 1;
    else if (ch.metric === 'food_days' && (m & 2)) v += 1;
    else if (ch.metric === 'km') v += Number(d[2]) || 0;
    else if (ch.metric === 'xp') v += (((m & 1) && !rest) ? 10 : 0) + ((m & 2) ? 5 : 0) + ((m & 4) ? 5 : 0) + (star ? 10 : 0);
  });
  if (ch.metric === 'sport') {
    v = getClientActivity().filter(function (e) { return e && e.sportId === ch.sport && e.date >= ch.start && e.date <= ch.end; }).length;
  }
  return Math.round(v * 10) / 10;
}

export async function chalInit() {
  chalLoaded = false;
  if (!engIsSelf()) { renderChalRow(); return; }
  const me = socMe();
  try {
    const snap = await getDocs(collection(db, 'challenges'));
    const cutoff = engShift(todayStamp, -14);
    chalList = snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); })
      .filter(function (c) { return c.status !== 'draft' && c.end >= cutoff; })
      .sort(function (a, b) { return String(a.end).localeCompare(String(b.end)); });
  } catch (e) { chalList = []; }
  chalJoined = {};
  try {
    const snap = await getDocs(query(collection(db, 'entries'), where('email', '==', me)));
    snap.docs.forEach(function (d) { const e = d.data(); chalJoined[e.challenge] = e; });
  } catch (e) { /* عادي */ }
  try {
    const snap = await getDocs(query(collection(db, 'rewards'), where('active', '==', true)));
    rewardsList = snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); })
      .sort(function (a, b) { return (a.cost || 0) - (b.cost || 0); });
  } catch (e) { rewardsList = []; }
  try {
    const snap = await getDocs(query(collection(db, 'redemptions'), where('email', '==', me)));
    myRedemptions = snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); })
      .sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
  } catch (e) { myRedemptions = []; }
  chalLoaded = true;
  renderChalRow();
}

function ptsSpent() {
  return myRedemptions.filter(function (r) { return r.status !== 'rejected'; }).reduce(function (s, r) { return s + (Number(r.cost) || 0); }, 0);
}

function ptsBalance() { return Math.max(0, (readEngStats() ? readEngStats().xp : 0) - ptsSpent()); }

export function renderChalRow() {
  const row = document.getElementById('chal-row');
  if (!row) return;
  if (!chalLoaded || !engIsSelf()) { row.classList.add('hidden'); return; }
  row.classList.remove('hidden');
  row.innerHTML = '';
  const live = chalList.filter(chalLive);
  const notJoined = live.filter(function (c) { return !chalJoined[c.id]; }).length;
  const a = document.createElement('button');
  a.type = 'button';
  a.className = 'chal-btn';
  a.innerHTML = '<span class="chal-btn-ic">' + glyph('trophy') + '</span>';
  const at = document.createElement('span');
  at.textContent = live.length ? fill('chal_btn_n', { n: live.length }) : t('chal_btn');
  a.appendChild(at);
  if (notJoined) {
    const dot = document.createElement('b');
    dot.className = 'soc-dot';
    dot.textContent = notJoined;
    a.appendChild(dot);
  }
  a.addEventListener('click', openChalSheet);
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'chal-btn pts';
  b.innerHTML = '<span class="chal-btn-ic">' + glyph('gift') + '</span>';
  const bt = document.createElement('span');
  bt.textContent = fill('pts_btn', { n: ptsBalance() });
  b.appendChild(bt);
  b.addEventListener('click', openPtsSheet);
  row.append(a, b);
}

let chalSheet;
let ptsSheet;
export function runAdminExtras1() {
/* ---------- شيت المسابقات ---------- */

chalSheet = document.getElementById('chal-sheet');
(function () {
  const c1 = document.getElementById('chal-close');
  if (c1) c1.addEventListener('click', closeChalSheet);
  const c2 = document.getElementById('pts-close');
  if (c2) c2.addEventListener('click', closePtsSheet);
})();
/* ---------- متجر النقط ---------- */

ptsSheet = document.getElementById('pts-sheet');
}

export function openChalSheet() {
  if (!chalSheet) return;
  renderChalSheet();
  chalSheet.classList.remove('hidden');
  document.body.classList.add('focus-open');
}

function closeChalSheet() {
  chalSheet.classList.add('hidden');
  document.body.classList.remove('focus-open');
}

export function chalTargetText(ch) {
  if (ch.metric === 'sport') {
    const sp = sportById(ch.sport);
    return fill('chal_target_sport', { n: ch.target, sport: sp ? (sp[readLang()] || sp.ar) : '' });
  }
  return fill('chal_target', { n: ch.target, unit: chalMetricUnit(ch.metric) });
}

function chalCard(ch) {
  const joined = chalJoined[ch.id];
  const live = chalLive(ch);
  const card = document.createElement('div');
  card.className = 'chal-card' + (joined ? ' joined' : '') + (live ? '' : ' off');
  const head = document.createElement('div');
  head.className = 'chal-head';
  const em = document.createElement('span');
  em.className = 'chal-emoji';
  em.innerHTML = glyph(glyphKey(ch.emoji, 'trophy'));
  const ttl = document.createElement('div');
  ttl.className = 'chal-titles';
  const name = document.createElement('strong');
  name.textContent = chalL(ch.title);
  const when = document.createElement('small');
  if (ch.status === 'ended' || ch.end < todayStamp) when.textContent = t('chal_ended');
  else if (chalUpcoming(ch)) when.textContent = fill('chal_starts', { d: engWeekdayName(ch.start) });
  else when.textContent = fill('chal_left', { n: chalDaysLeft(ch), w: engDaysWord(chalDaysLeft(ch)) });
  ttl.append(name, when);
  head.append(em, ttl);
  card.appendChild(head);
  if (chalL(ch.desc)) {
    const d = document.createElement('p');
    d.className = 'chal-desc';
    d.textContent = chalL(ch.desc);
    card.appendChild(d);
  }
  const meta = document.createElement('div');
  meta.className = 'chal-meta';
  meta.innerHTML = glyph('target') + ' ';
  meta.appendChild(document.createTextNode(chalTargetText(ch)));
  if (chalL(ch.prize)) { meta.insertAdjacentHTML('beforeend', ' &nbsp;·&nbsp; ' + glyph('gift') + ' '); meta.appendChild(document.createTextNode(chalL(ch.prize))); }
  if (ch.bonusXp) meta.appendChild(document.createTextNode('  ·  +' + ch.bonusXp + ' ' + t('chal_unit_xp')));
  card.appendChild(meta);

  if (joined && ch.status !== 'ended') {
    const v = chalMyValue(ch);
    const prog = document.createElement('div');
    prog.className = 'chal-prog';
    const bar = document.createElement('div');
    bar.className = 'eng-bar';
    const f = document.createElement('i');
    f.style.width = Math.min(100, Math.round((v / (ch.target || 1)) * 100)) + '%';
    f.style.background = v >= ch.target ? '#facc15' : 'var(--brand)';
    bar.appendChild(f);
    const txt = document.createElement('small');
    txt.textContent = v >= ch.target ? fill('chal_done_me', { v: v }) : fill('chal_progress', { v: v, n: ch.target, unit: chalMetricUnit(ch.metric) });
    prog.append(bar, txt);
    if (joined.team) {
      const tm = document.createElement('small');
      tm.className = 'chal-team';
      tm.textContent = fill('chal_my_team', { t: joined.team });
      prog.appendChild(tm);
    }
    card.appendChild(prog);
  }

  if (ch.status === 'ended' && Array.isArray(ch.winners) && ch.winners.length) {
    const w = document.createElement('p');
    w.className = 'chal-winners';
    ch.winners.slice(0, 3).forEach(function (x, i) {
      if (i) w.appendChild(document.createTextNode('   '));
      w.insertAdjacentHTML('beforeend', glyph('medal', '', ['#fbbf24', '#cbd5e1', '#d97706'][i]) + ' ');
      w.appendChild(document.createTextNode(x.name));
    });
    card.appendChild(w);
  }

  const actions = document.createElement('div');
  actions.className = 'chal-actions';
  const msg = document.createElement('p');
  msg.className = 'message chal-msg';
  if (!joined && (live || chalUpcoming(ch))) {
    const teams = Array.isArray(ch.teams) ? ch.teams.filter(Boolean) : [];
    let teamSel = null;
    if (teams.length) {
      teamSel = document.createElement('select');
      teamSel.className = 'chal-team-sel';
      const none = document.createElement('option');
      none.value = '';
      none.textContent = t('chal_pick_team');
      teamSel.appendChild(none);
      teams.forEach(function (tm) { const o = document.createElement('option'); o.value = tm; o.textContent = tm; teamSel.appendChild(o); });
      actions.appendChild(teamSel);
    }
    const join = document.createElement('button');
    join.type = 'button';
    join.className = 'soc-yes chal-join';
    join.textContent = t('chal_join');
    join.addEventListener('click', async function () {
      const team = teamSel ? teamSel.value : '';
      if (teamSel && !team) { msg.textContent = t('chal_pick_team'); return; }
      const entry = { challenge: ch.id, email: socMe(), name: socShortName(readClientName()), team: team, joinedAt: new Date().toISOString() };
      try {
        await setDoc(doc(db, 'entries', ch.id + '__' + socMe()), entry);
        chalJoined[ch.id] = entry;
        renderChalSheet();
        renderChalRow();
        engToast(fill('chal_joined', { t: chalL(ch.title) }));
      } catch (e) { msg.textContent = t('problem') + ((e && e.message) || ''); }
    });
    actions.appendChild(join);
  }
  if (live || ch.status === 'ended' || ch.end < todayStamp) {
    const boardBtn = document.createElement('button');
    boardBtn.type = 'button';
    boardBtn.className = 'soc-no chal-board-btn';
    boardBtn.textContent = t('chal_board');
    boardBtn.addEventListener('click', function () { chalShowBoard(ch, card, boardBtn); });
    actions.appendChild(boardBtn);
  }
  card.append(actions, msg);
  if (chalBoards[ch.id]) chalPaintBoard(ch, card, chalBoards[ch.id]);
  return card;
}

async function chalShowBoard(ch, card, btn) {
  btn.disabled = true;
  const old = card.querySelector('.chal-board');
  if (old) old.remove();
  const box = document.createElement('div');
  box.className = 'chal-board';
  box.textContent = t('loading');
  card.appendChild(box);
  try {
    const res = await scriptCall('chal_board', { id: ch.id });
    if (!res || !res.ok) throw new Error((res && res.error) || '—');
    chalBoards[ch.id] = res;
    box.remove();
    chalPaintBoard(ch, card, res);
  } catch (e) {
    box.textContent = t('chal_board_failed');
  }
  btn.disabled = false;
}

function chalPaintBoard(ch, card, res) {
  const old = card.querySelector('.chal-board');
  if (old) old.remove();
  const box = document.createElement('div');
  box.className = 'chal-board';
  if (Array.isArray(res.teams) && res.teams.length) {
    const tt = document.createElement('div');
    tt.className = 'chal-teams';
    res.teams.forEach(function (tm, i) {
      const r = document.createElement('div');
      r.className = 'soc-rank';
      r.innerHTML = '';
      const pos = document.createElement('b'); pos.className = 'soc-pos'; if (i === 0) pos.innerHTML = glyph('crown'); else pos.textContent = String(i + 1);
      const nm = document.createElement('span'); nm.className = 'soc-name'; nm.textContent = tm.team + ' (' + tm.count + ')';
      const val = document.createElement('span'); val.className = 'soc-val'; val.textContent = fill('chal_team_avg', { v: tm.avg });
      r.append(pos, nm, val);
      tt.appendChild(r);
    });
    box.appendChild(tt);
  }
  const rows = res.board || [];
  if (!rows.length) {
    const p = document.createElement('p');
    p.className = 'soc-empty';
    p.textContent = t('chal_board_empty');
    box.appendChild(p);
  }
  rows.slice(0, 20).forEach(function (r, i) {
    const row = document.createElement('div');
    row.className = 'soc-rank' + (r.me ? ' me' : '') + (r.v >= ch.target ? ' hit' : '');
    const pos = document.createElement('b');
    pos.className = 'soc-pos';
    if (i < 3) pos.innerHTML = glyph('medal', '', ['#fbbf24', '#cbd5e1', '#d97706'][i]); else pos.textContent = String(i + 1);
    const nm = document.createElement('span');
    nm.className = 'soc-name';
    const lv = ENG_LEVELS[r.l || 0] || ENG_LEVELS[0];
    nm.textContent = (r.me ? t('soc_you') : r.n) + ' ';
    nm.insertAdjacentHTML('beforeend', glyph(lv.icon, '', lv.color));
    if (r.t) nm.appendChild(document.createTextNode(' · ' + r.t));
    const val = document.createElement('span');
    val.className = 'soc-val';
    val.textContent = r.v + ' ' + chalMetricUnit(ch.metric) + ' ';
    if (r.v >= ch.target) val.insertAdjacentHTML('beforeend', glyph('check'));
    row.append(pos, nm, val);
    box.appendChild(row);
  });
  if (res.me && res.me.rank > 20) {
    const mine = document.createElement('p');
    mine.className = 'soc-hint';
    mine.textContent = fill('chal_my_rank', { r: res.me.rank, n: res.total || rows.length });
    box.appendChild(mine);
  }
  card.appendChild(box);
}

function renderChalSheet() {
  const body = document.getElementById('chal-body');
  if (!body) return;
  body.innerHTML = '';
  const live = chalList.filter(chalLive);
  const up = chalList.filter(chalUpcoming);
  const ended = chalList.filter(function (c) { return c.status === 'ended' || c.end < todayStamp; });
  if (!live.length && !up.length) {
    const p = document.createElement('p');
    p.className = 'soc-empty';
    p.textContent = t('chal_none');
    body.appendChild(p);
  }
  live.sort(function (a, b) { return (chalJoined[b.id] ? 1 : 0) - (chalJoined[a.id] ? 1 : 0); });
  if (live.length) { const h = document.createElement('h3'); h.textContent = t('chal_live'); body.appendChild(h); }
  live.forEach(function (c) { body.appendChild(chalCard(c)); });
  if (up.length) { const h = document.createElement('h3'); h.textContent = t('chal_upcoming'); body.appendChild(h); }
  up.forEach(function (c) { body.appendChild(chalCard(c)); });
  if (ended.length) { const h = document.createElement('h3'); h.textContent = t('chal_recent'); body.appendChild(h); }
  ended.forEach(function (c) { body.appendChild(chalCard(c)); });
  const note = document.createElement('p');
  note.className = 'soc-safe';
  note.textContent = t('chal_note');
  body.appendChild(note);
}

export function openPtsSheet() {
  if (!ptsSheet) return;
  renderPtsSheet();
  ptsSheet.classList.remove('hidden');
  document.body.classList.add('focus-open');
}

function closePtsSheet() {
  ptsSheet.classList.add('hidden');
  document.body.classList.remove('focus-open');
}

/* صورة الجائزة من التصميم لما اسمها يطابقها، وإلا رمزها */
function rewardPic(title) {
  if (/شيكر|زجاجة|shaker|bottle/i.test(title)) return 'shaker';
  if (/تيشيرت|قميص|shirt/i.test(title)) return 'shirt';
  if (/متابعة|اشتراك|استشارة|coach|month|session/i.test(title)) return 'coach';
  return '';
}

/* شاشة 270: الرصيد والمستوى، الجوائز، كيف تكسب، ودعوة صديق */
function renderPtsSheet() {
  const body = document.getElementById('pts-body');
  if (!body) return;
  body.innerHTML = '';
  document.getElementById('pts-sheet').classList.add('pts-page');
  const stats = readEngStats();
  /* 271: نسخة المتدربة، صورة بنت وكلام مؤنث */
  const fem = !!(window.__adamFem && window.__adamFem());
  const fx = function (key, ar) { return fem && readLang() !== 'en' ? ar : t(key); };
  body.appendChild(Object.assign(document.createElement('h2'), { textContent: t('pts_title') }));
  body.appendChild(Object.assign(document.createElement('p'), { className: 'pts-sub', textContent: fx('pts_sub', 'اكسبي نقاطًا مع كل التزام.') }));
  const hero = document.createElement('div');
  hero.className = 'pts-hero';
  const pic = document.createElement('img');
  pic.src = 'assets/c/pts-hero' + (fem ? '-f' : '') + '.webp';
  pic.alt = '';
  hero.append(pic, Object.assign(document.createElement('b'), { textContent: fill('pts_cost', { n: ptsBalance() }) }),
    Object.assign(document.createElement('small'), { textContent: fill('pts_level', { n: (stats ? stats.level : 0) + 1 }) }));
  body.appendChild(hero);
  body.appendChild(Object.assign(document.createElement('p'), { className: 'pts-spent', textContent: fill('pts_balance_note', { all: stats ? stats.xp : 0, spent: ptsSpent() }) }));

  const h = document.createElement('h3');
  h.textContent = t('pts_rewards_h');
  body.appendChild(h);
  if (!rewardsList.length) {
    body.appendChild(Object.assign(document.createElement('p'), { className: 'soc-empty', textContent: t('pts_no_rewards') }));
  }
  const msg = document.createElement('p');
  msg.className = 'message';
  rewardsList.forEach(function (r) {
    const row = document.createElement('div');
    row.className = 'pts-reward';
    const em = document.createElement('span');
    em.className = 'pts-emoji';
    const art = rewardPic(chalL(r.title));
    if (art) {
      const img = document.createElement('img');
      img.src = 'assets/c/pts-r-' + art + '.webp';
      img.alt = '';
      em.appendChild(img);
    } else em.innerHTML = glyph(glyphKey(r.emoji, 'gift'));
    const info = document.createElement('div');
    info.className = 'soc-info';
    const nm = document.createElement('strong');
    nm.textContent = chalL(r.title);
    const cost = document.createElement('small');
    /* stock = -1 يعني مفتوحة، ٠ يعني خلصت */
    const out = typeof r.stock === 'number' && r.stock === 0;
    cost.textContent = fill('pts_cost', { n: r.cost }) + (out ? ' · ' + t('pts_out') : '');
    info.append(nm, cost);
    const get = document.createElement('button');
    get.type = 'button';
    get.className = 'soc-yes';
    const can = !out && ptsBalance() >= r.cost;
    get.disabled = !can;
    get.textContent = can ? fx('pts_swap', 'استبدلي') : (out ? t('pts_out') : fill('pts_left', { n: Math.max(0, r.cost - ptsBalance()) }));
    get.addEventListener('click', function () {
      socMenu(fill('pts_confirm', { t: chalL(r.title), n: r.cost }), [{ label: t('pts_get'), run: async function () {
        const red = { email: socMe(), name: socShortName(readClientName()), reward: r.id, title: chalL(r.title), cost: r.cost, status: 'pending', createdAt: new Date().toISOString() };
        try {
          const ref = await addDoc(collection(db, 'redemptions'), red);
          myRedemptions.unshift(Object.assign({ id: ref.id }, red));
          notify(COACH_EMAIL, 'redeem_req', { target: 'rewards_admin', params: function () { return { name: red.name, t: red.title }; } });
          renderPtsSheet();
          renderChalRow();
          engToast(t('pts_requested'));
        } catch (e) { msg.textContent = t('problem') + ((e && e.message) || ''); }
      } }]);
    });
    row.append(em, info, get);
    body.appendChild(row);
  });
  body.appendChild(msg);

  if (myRedemptions.length) {
    const h2 = document.createElement('h3');
    h2.textContent = t('pts_my_requests');
    body.appendChild(h2);
    myRedemptions.slice(0, 10).forEach(function (r) {
      const row = document.createElement('div');
      row.className = 'soc-req';
      const nm = document.createElement('span');
      nm.className = 'soc-name';
      nm.textContent = r.title + ' (' + r.cost + ')';
      const st = document.createElement('small');
      st.textContent = t('pts_st_' + (r.status || 'pending'));
      st.className = 'pts-st ' + (r.status || 'pending');
      row.append(nm, st);
      body.appendChild(row);
    });
  }
  body.appendChild(Object.assign(document.createElement('h3'), { textContent: fx('pts_earn_h', 'كيف تكسبين النقاط') }));
  /* نفس أرقام حساب النقاط في engCompute */
  [['pts-r-train', 'pts_earn_train', '+10'], ['lib-s-food', 'pts_earn_food', '+5'], ['lib-g-water', 'pts_earn_water', '+5'], ['', 'pts_earn_star', '+10'], ['', 'pts_earn_week', '+20–60']].forEach(function (x) {
    const row = document.createElement('div');
    row.className = 'pts-reward';
    const em = document.createElement('span');
    em.className = 'pts-emoji';
    if (x[0]) {
      const img = document.createElement('img');
      img.src = 'assets/c/' + x[0] + '.webp';
      img.alt = '';
      em.appendChild(img);
    } else em.innerHTML = glyph(x[1] === 'pts_earn_star' ? 'medal' : 'gift');
    const info = document.createElement('div');
    info.className = 'soc-info';
    info.appendChild(Object.assign(document.createElement('strong'), { textContent: t(x[1]) }));
    row.append(em, info, Object.assign(document.createElement('b'), { textContent: x[2], dir: 'ltr' }));
    body.appendChild(row);
  });
  const how = document.createElement('p');
  how.className = 'soc-safe';
  how.textContent = t('pts_how');
  body.appendChild(how);
  const invite = document.createElement('button');
  invite.type = 'button';
  invite.className = 'pts-invite';
  invite.textContent = fx('pts_invite', 'ادعي صديقة');
  invite.addEventListener('click', function () { closePtsSheet(); openSocSheet(); });
  body.appendChild(invite);
}

/* ---------- الدعوات: العميل الجديد اللي جه من لينك صاحبه ---------- */

export async function socInviterFromLink() {
  let code = '';
  try { code = localStorage.getItem('adam-friend-code') || ''; } catch (e) { code = ''; }
  if (!code) return null;
  try {
    const snap = await getDoc(doc(db, 'friendCodes', code));
    if (!snap.exists()) return null;
    const d = snap.data();
    return d && d.email ? { email: String(d.email).toLowerCase(), name: d.name || '' } : null;
  } catch (e) { return null; }
}

const ibAnalyzing = {};

export const IB_EXTRA_KEYS = [
  ['bmr', 'ib_x_bmr', 'kcal'], ['fatMass', 'ib_x_fatmass', 'kg'], ['bmi', 'ib_x_bmi', ''],
  ['score', 'ib_x_score', ''], ['whr', 'ib_x_whr', ''], ['bodyWaterL', 'ib_x_water_l', 'L'],
  ['protein', 'ib_x_protein', 'kg'], ['mineral', 'ib_x_mineral', 'kg']
];

export function ibExtraChips(extra) {
  const wrap = document.createElement('div');
  wrap.className = 'ib-extra';
  IB_EXTRA_KEYS.forEach(function (k) {
    const v = extra && extra[k[0]];
    if (v === null || v === undefined || v === '') return;
    const chip = document.createElement('span');
    chip.className = 'ib-chip';
    const unit = k[2] === 'kg' ? t('calc_kg') : (k[2] === 'kcal' ? t('t_kcal') : k[2]);
    chip.textContent = t(k[1]) + ': ' + v + (unit ? ' ' + unit : '');
    wrap.appendChild(chip);
  });
  return wrap;
}

export async function ibAnalyzeEntry(entryId, askedByTap) {
  const target = readProgressTargetEmail();
  if (!target || ibAnalyzing[entryId]) return;
  if (!(await askAiConsent(!!askedByTap))) return;
  ibAnalyzing[entryId] = 'busy';
  renderInbodyList();
  try {
    const res = await scriptCall('ib_analyze', { email: target, entryId: entryId, lang: readLang() });
    if (!res || !res.ok || !res.analysis) throw new Error((res && res.error) || '—');
    if (target !== readProgressTargetEmail()) return;
    const entry = getInbodyEntries().filter(function (e) { return e.id === entryId; })[0];
    if (!entry) return;
    entry.analysis = res.analysis;
    await saveInbodyDoc();
    delete ibAnalyzing[entryId];
    renderInbodyList();
    ibNotifyTeam(target, res.analysis);
  } catch (error) {
    ibAnalyzing[entryId] = 'failed';
    renderInbodyList();
  }
}

/* التحليل بيوصل لأخصائي التغذية والمدرب — وللعميل لو حد من الفريق هو اللي رفع */
async function ibNotifyTeam(target, analysis) {
  try {
    const snap = await getDoc(doc(db, 'clients', target));
    const c = snap.exists() ? snap.data() : {};
    const team = c.team || {};
    const to = [c.coachEmail || COACH_EMAIL, team.nutritionist, team.nutrition, target].filter(Boolean);
    notify(to, 'ib_analysis', {
      target: 'inbody', about: target, aboutName: c.name || '',
      params: function () { return { name: String(c.name || '').split(' ')[0], h: analysis.headline || '' }; }
    });
  } catch (error) { /* الإشعار مش أساسي */ }
}

export function ibAnalysisBlock(entry) {
  const box = document.createElement('div');
  box.className = 'ib-analysis';
  const state = ibAnalyzing[entry.id];
  const a = entry.analysis;
  if (!a) {
    if (state === 'busy') {
      box.classList.add('busy');
      box.append(glyphEl('scan', 'ib-icon'), document.createTextNode(' ' + t('ib_ai_analyzing')));
      return box;
    }
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'secondary ib-analyze-btn';
    btn.textContent = state === 'failed' ? t('ib_ai_retry') : t('ib_ai_analyze_btn');
    btn.addEventListener('click', function () { delete ibAnalyzing[entry.id]; ibAnalyzeEntry(entry.id, true); });
    box.classList.add('empty');
    if (state === 'failed') box.appendChild(Object.assign(document.createElement('p'), { className: 'hint-text', textContent: t('ib_ai_failed_analyze') }));
    box.appendChild(btn);
    return box;
  }
  const title = document.createElement('div');
  title.className = 'ib-an-title';
  title.append(glyphEl('scan', 'ib-icon'), document.createTextNode(' ' + t('ib_ai_title')));
  const head = document.createElement('strong');
  head.className = 'ib-an-head';
  head.textContent = a.headline || '';
  const sum = document.createElement('p');
  sum.className = 'ib-an-sum';
  sum.textContent = a.summary || '';
  box.append(title, head, sum);
  const list = function (items, cls, label, icon) {
    if (!Array.isArray(items) || !items.length) return;
    const h = document.createElement('div');
    h.className = 'ib-an-label';
    if (icon) h.append(glyphEl(icon, 'ib-icon'), document.createTextNode(' ' + label));
    else h.textContent = label;
    const ul = document.createElement('ul');
    ul.className = 'ib-an-list ' + cls;
    items.forEach(function (x) { const li = document.createElement('li'); li.textContent = x; ul.appendChild(li); });
    box.append(h, ul);
  };
  list(a.changes, 'changes', t('ib_ai_changes'));
  list(a.flags, 'flags', t('ib_ai_flags'), 'warning');
  list(a.suggestions, 'sugg', t('ib_ai_sugg'), 'bowl');
  if (a.nextCheck) {
    const nextP = document.createElement('p');
    nextP.className = 'ib-an-next';
    nextP.append(glyphEl('calendar', 'ib-icon'), document.createTextNode(' ' + fill('ib_ai_next', { w: a.nextCheck })));
    box.appendChild(nextP);
  }
  box.appendChild(Object.assign(document.createElement('p'), { className: 'ib-an-note', textContent: t('ib_ai_note') }));
  return box;
}

export function foodPrefName(item) {
  if (!item) return '';
  if (item.id) {
    const f = allFoods().filter(function (x) { return x.id === item.id; })[0];
    if (f) return f[readLang()] || f.ar || f.en || item.name || '';
  }
  return item.name || '';
}

export function foodPrefWidget(boxId, getList, setList) {
  const box = document.getElementById(boxId);
  if (!box) return;
  box.innerHTML = '';
  const chips = document.createElement('div');
  chips.className = 'fp-chips';
  getList().forEach(function (item, i) {
    const chip = document.createElement('span');
    chip.className = 'fp-chip';
    chip.textContent = foodPrefName(item) + ' ';
    const x = document.createElement('button');
    x.type = 'button';
    x.className = 'fp-x';
    x.textContent = '×';
    x.setAttribute('aria-label', t('delete'));
    x.addEventListener('click', function () {
      const list = getList().slice();
      list.splice(i, 1);
      setList(list);
      foodPrefWidget(boxId, getList, setList);
    });
    chip.appendChild(x);
    chips.appendChild(chip);
  });
  const row = document.createElement('div');
  row.className = 'fp-row';
  const input = document.createElement('input');
  input.className = 'fp-input';
  input.placeholder = t('fp_ph');
  input.setAttribute('list', 'fp-foods');
  input.maxLength = 40;
  const add = document.createElement('button');
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); add.click(); } });
  add.type = 'button';
  add.className = 'secondary fp-add';
  add.textContent = t('fp_add');
  add.addEventListener('click', function () {
    const text = input.value.trim();
    if (!text) return;
    const list = getList().slice();
    if (list.length >= 25) return;
    const food = allFoods().filter(function (f) { return f.ar === text || f.en === text; })[0];
    const item = food ? { id: food.id, name: food.ar || food.en } : { id: '', name: text.slice(0, 40) };
    if (!list.some(function (x) { return (item.id && x.id === item.id) || (!item.id && x.name === item.name); })) list.push(item);
    setList(list);
    foodPrefWidget(boxId, getList, setList);
    const again = document.querySelector('#' + boxId + ' .fp-input');
    if (again) again.focus();
  });
  row.append(input, add);
  box.append(chips, row);
  /* قايمة اقتراحات من مكتبة الأكل (مرة واحدة للصفحة) */
  if (!document.querySelector('datalist#fp-foods')) {
    const dl = document.createElement('datalist');
    dl.id = 'fp-foods';
    allFoods().slice(0, 400).forEach(function (f) { const o = document.createElement('option'); o.value = f[readLang()] || f.ar || f.en || ''; dl.appendChild(o); });
    document.body.appendChild(dl);
  }
}

export function cleanFoodPrefs(list) {
  return (Array.isArray(list) ? list : []).filter(function (x) { return x && (x.id || x.name); })
    .slice(0, 25).map(function (x) { return { id: String(x.id || '').slice(0, 60), name: String(x.name || '').slice(0, 40) }; });
}

/* بيتعلّم الأكل في قايمة الاختيار: ❤️ بيحبه · 🚫 مابيحبهوش */
function foodPrefMark(food) {
  const src = readCurrentProviderEmail() ? getCoachBasicsData() : getClientRecord();
  if (!src) return '';
  const hit = function (list) {
    return (Array.isArray(list) ? list : []).some(function (x) {
      return (x.id && x.id === food.id) || (!x.id && x.name && (x.name === food.ar || x.name === food.en));
    });
  };
  if (hit(src.foodDislikes)) return 'dislike';
  if (hit(src.foodLikes)) return 'like';
  return '';
}

/* بيعلّم الصنف في أي قايمة أكل (مكتبة المدرب أو اختيار العميل) لو العميل بيحبه أو مابيحبهوش */
export function foodPrefDecorate(li, food) {
  const mark = foodPrefMark(food);
  if (!mark) return;
  li.classList.add('fp-' + mark);
  const tag = document.createElement('span');
  tag.className = 'fp-tag';
  tag.append(
    glyphEl(mark === 'like' ? 'heart' : 'close', 'fp-icon'),
    document.createTextNode(' ' + (mark === 'like' ? t('fp_tag_like') : t('fp_tag_dislike')))
  );
  li.appendChild(tag);
}

export function renderNutFoodPrefs() {
  const box = document.getElementById('nut-food-prefs');
  if (!box) return;
  const b = getCoachBasicsData() || {};
  const likes = cleanFoodPrefs(b.foodLikes), dislikes = cleanFoodPrefs(b.foodDislikes);
  box.classList.toggle('hidden', !likes.length && !dislikes.length);
  box.innerHTML = '';
  if (!likes.length && !dislikes.length) return;
  const title = document.createElement('div');
  title.className = 'fp-box-title';
  title.textContent = t('fp_box_title');
  box.appendChild(title);
  if (likes.length) {
    const pLike = document.createElement('p');
    pLike.className = 'fp-line like';
    pLike.append(glyphEl('heart', 'fp-icon'), document.createTextNode(' ' + t('fp_likes_short') + ': ' + likes.map(foodPrefName).join(readLang() === 'ar' ? '، ' : ', ')));
    box.appendChild(pLike);
  }
  if (dislikes.length) {
    const pDis = document.createElement('p');
    pDis.className = 'fp-line dislike';
    pDis.append(glyphEl('close', 'fp-icon'), document.createTextNode(' ' + t('fp_dislikes_short') + ': ' + dislikes.map(foodPrefName).join(readLang() === 'ar' ? '، ' : ', ')));
    box.appendChild(pDis);
  }
}

export function runAdminExtras2() {
/* ============================================================
   العلاج الطبيعي — تخصص لوحده (منفصل عن تأهيل الإصابات)
   ------------------------------------------------------------
   مستند physio/{email}: خطة (تشخيص وظيفي، أهداف، عدد الجلسات)،
   تقييمات (ألم، مدى حركة، قوة، اختبارات خاصة)، أجهزة الخطة،
   سجل الجلسات، وتمارين للبيت.
   • أخصائي العلاج الطبيعي + طبيب العظام + طبيب الطب الرياضي
     + صاحب المنصة: بيعدّلوا.
   • أخصائي التأهيل: بيشوف بس (physio_view).
   • العميل: بيشوف الأهداف وعدد الجلسات وألمه بعد الجلسات وتمارين البيت
     — التقييم الإكلينيكي نفسه للفريق بس.
   ============================================================ */

UI_ICONS.physio = '<path d="M9 12V5.5a1.3 1.3 0 0 1 2.6 0V11"/><path d="M11.6 11V4.8a1.3 1.3 0 0 1 2.6 0V11"/><path d="M14.2 11V6a1.3 1.3 0 0 1 2.6 0v7.5"/><path d="M16.8 12.5V8.3a1.3 1.3 0 0 1 2.6 0V15c0 3.9-2.4 6.5-6 6.5-2.5 0-4-1-5.4-3l-2.7-4.3c-.5-.8-.2-1.7.5-2.1.7-.4 1.6-.2 2.1.5L9 15"/>';
}

const PH_TESTS = ['Lachman', 'Anterior drawer', 'Posterior drawer', 'McMurray', 'Apley', 'Thessaly', 'Valgus stress', 'Varus stress',
  'Clarke (patellar grind)', 'Neer', 'Hawkins-Kennedy', 'Empty can (Jobe)', 'Drop arm', 'Speed', 'Yergason', 'Apprehension',
  'O’Brien', 'Spurling', 'Distraction (cervical)', 'SLR', 'Slump', 'FABER', 'FADIR', 'Thomas', 'Ober', 'Trendelenburg',
  'Thompson', 'Anterior drawer (ankle)', 'Talar tilt', 'Phalen', 'Tinel', 'Finkelstein', 'Cozen', 'Mill'];

export function physioHasContent(p) {
  return !!(p && (p.homeEx.length || p.sessions.length || p.totalSessions || p.goals || p.diagnosis));
}

export function physioCanEdit() {
  if (isFullAdminAccount()) return true;
  return approvedScopes().indexOf('physio') !== -1;
}

export function physioCanView() {
  return approvedScopes().indexOf('physio_view') !== -1;
}

export function phToday() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

export function phDateText(iso) {
  if (!iso) return '';
  const d = new Date(iso + 'T12:00:00');
  if (isNaN(d)) return iso;
  return d.toLocaleDateString(readLang() === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'short' });
}

export function phRomDef(key) { return getPH_ROM().filter(function (r) { return r[0] === key; })[0] || null; }

export function phRomName(key) { const r = phRomDef(key); return r ? (readLang() === 'ar' ? r[1] : r[2]) : key; }

export function phSideText(side) { return side === 'R' ? t('ph_side_r') : side === 'L' ? t('ph_side_l') : ''; }

export function phProtoName(id) {
  const proto = MODALITY_PROTOCOLS.filter(function (p) { return p.id === id; })[0];
  if (!proto) return id;
  const device = modalityById(proto.modality);
  return (device ? modalityName(device) + ' — ' : '') + (proto[readLang()] || proto.ar);
}

export function phEl(tag, cls, text) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text != null) el.textContent = text;
  return el;
}

export function phSelect(options, value, onChange) {
  const sel = document.createElement('select');
  options.forEach(function (o) {
    const opt = document.createElement('option');
    opt.value = o[0];
    opt.textContent = o[1];
    sel.appendChild(opt);
  });
  sel.value = value == null ? '' : String(value);
  sel.addEventListener('change', function () { onChange(sel.value); });
  return sel;
}

export function phSideSelect(value, onChange) {
  return phSelect([['', t('ph_side_none')], ['R', t('ph_side_r')], ['L', t('ph_side_l')]], value, onChange);
}

export function phPainOptions() {
  const out = [['', '—']];
  for (let i = 0; i <= 10; i++) out.push([String(i), String(i)]);
  return out;
}

export function phDelBtn(onClick) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'mod-del ph-del';
  b.appendChild(iconSvg('close', 'ui-icon'));
  b.addEventListener('click', onClick);
  return b;
}

export function phEnsureDatalists() {
  if (!document.querySelector('datalist#ph-ex-names')) {
    const dl = document.createElement('datalist');
    dl.id = 'ph-ex-names';
    const seen = {};
    EXERCISE_LIBRARY.forEach(function (ex) {
      const name = ex.name && (ex.name[readLang()] || ex.name.ar);
      if (!name || seen[name]) return;
      seen[name] = 1;
      const opt = document.createElement('option');
      opt.value = name;
      dl.appendChild(opt);
    });
    document.body.appendChild(dl);
  }
  if (!document.querySelector('datalist#ph-tests')) {
    const dl = document.createElement('datalist');
    dl.id = 'ph-tests';
    PH_TESTS.forEach(function (name) {
      const opt = document.createElement('option');
      opt.value = name;
      dl.appendChild(opt);
    });
    document.body.appendChild(dl);
  }
}
