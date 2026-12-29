/*
 * مجموعات الفريق ومنافساتها ومن يرى البرنامج.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من initSquadGroups().
 */
import { doc } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { daysAgo } from './shapes.js?v=3';

let setDoc, db, t, fill, problemText, sqIsCoach, sqIsLead, sqMe, sqSeasonNow, sqPhaseName, renderSquad, sqLogStatus, planDocId, getLang, getSquadCurrent, getSquadLogs, getSquadPlan;

export function initSquadGroups(deps) {
  ({ setDoc, db, t, fill, problemText, sqIsCoach, sqIsLead, sqMe, sqSeasonNow, sqPhaseName, renderSquad, sqLogStatus, planDocId, getLang, getSquadCurrent, getSquadLogs, getSquadPlan } = deps);
}

/* ============ مجموعات الفريق + منافسات + مين يشوف البرنامج ============
   squads/{id}.groups: [{ id, name, color, leader, members[] }]
   squads/{id}.visibility: { mode: 'all' | 'leaders' | 'selected', emails[] }
   المخطط الموسمي (seasonPlans.viewers) بيتحدّث بنفس القايمة — وده مفروض من القواعد.
   ============================================================ */
const SQ_GROUP_COLORS = ['#2ee07a', '#5cc2ff', '#ffc94a', '#ff7a7a', '#b794ff', '#ff9f43', '#4de2d0', '#f06fb5'];

export function sqL(ar, en) { return getLang() === 'ar' ? ar : en; }
export function sqGroups(sq) { return Array.isArray(sq && sq.groups) ? sq.groups : []; }
function sqGroupOf(sq, email) {
  return sqGroups(sq).filter(function (g) { return (g.members || []).indexOf(email) !== -1; })[0] || null;
}
export function sqPlanViewers(sq) {
  const members = (sq.members || []).slice();
  const v = sq.visibility || { mode: 'all' };
  if (v.mode === 'leaders') {
    const leaders = sqGroups(sq).map(function (g) { return g.leader; }).filter(Boolean);
    return members.filter(function (e) { return leaders.indexOf(e) !== -1; });
  }
  if (v.mode === 'selected') return members.filter(function (e) { return (v.emails || []).indexOf(e) !== -1; });
  return members;
}
export function sqCanSeeProgram(sq, email) {
  if (sqIsCoach()) return true;
  return sqPlanViewers(sq).indexOf(email) !== -1;
}
async function sqSaveGroupsData(patch) {
  const sq = getSquadCurrent();
  try {
    await setDoc(doc(db, 'squads', sq.id), patch, { merge: true });
    Object.assign(sq, patch);
    if (getSquadPlan() && sqIsLead(sq)) setDoc(doc(db, 'seasonPlans', planDocId('squad', sq.id)), { viewers: sqPlanViewers(sq) }, { merge: true }).catch(function () {});
    return true;
  } catch (error) {
    const m = document.getElementById('squad-msg');
    if (m) m.textContent = problemText(error);
    return false;
  }
}

/* إحصائيات لاعب في فترة (أيام) — 0 يعني الموسم كله */
function sqPeriodStats(email, days) {
  const mine = getSquadLogs().filter(function (l) {
    if (l.email !== email || l.attendance === 'absent' || (l.testOnly && sqLogStatus(l) === 'none')) return false;
    if (!days) return true;
    const a = daysAgo(l.date);
    return a !== null && a >= 0 && a < days;
  });
  const forPct = mine.filter(function (l) { return !l.coachOnly; });
  const pct = forPct.length ? forPct.reduce(function (s, l) { return s + (Number(l.doneCount) || 0) / Math.max(1, Number(l.total) || 1); }, 0) / forPct.length * 100 : 0;
  return {
    sessions: mine.length,
    pct: Math.round(pct),
    load: Math.round(mine.reduce(function (s, l) { return s + (Number(l.load) || 0); }, 0)),
    minutes: Math.round(mine.reduce(function (s, l) { return s + (Number(l.minutes) || 0); }, 0))
  };
}

let squadGroupDays = 28;
let squadGroupMetric = 'pct';

export function renderSquadGroups(pane) {
  const sq = getSquadCurrent();
  const canEdit = sqIsLead(sq);
  const groups = sqGroups(sq);
  const nameOf = function (e) { return (sq.memberNames || {})[e] || e.split('@')[0]; };

  /* ---- المنافسة ---- */
  const comp = document.createElement('div');
  comp.className = 'sq-comp';
  const h = document.createElement('h3');
  h.textContent = sqL('منافسة المجموعات', 'Group competition');
  comp.appendChild(h);
  const ctl = document.createElement('div');
  ctl.className = 'sq-comp-ctl';
  const mkSel = function (opts, val, cb) {
    const sel = document.createElement('select');
    opts.forEach(function (o) { const op = document.createElement('option'); op.value = String(o[0]); op.textContent = o[1]; sel.appendChild(op); });
    sel.value = String(val);
    sel.addEventListener('change', function () { cb(sel.value); });
    return sel;
  };
  /* الفترة كأزرار (التصميم المعتمد 285) */
  const period = document.createElement('div');
  period.className = 'store-pchips sq-period';
  [[7, sqL('آخر 7 أيام', 'Last 7 days')], [28, sqL('آخر 28 يومًا', 'Last 28 days')], [0, sqL('الموسم كله', 'Whole season')]].forEach(function (o) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.textContent = o[1];
    chip.className = squadGroupDays === o[0] ? 'on' : '';
    chip.setAttribute('aria-pressed', String(squadGroupDays === o[0]));
    chip.addEventListener('click', function () { squadGroupDays = o[0]; renderSquad(); });
    period.appendChild(chip);
  });
  const sub = document.createElement('p');
  sub.className = 'sq-sub';
  sub.textContent = squadGroupDays === 7 ? sqL('منافسة هذا الأسبوع', 'This week\'s competition') : (squadGroupDays === 28 ? sqL('منافسة هذا الشهر', 'This month\'s competition') : sqL('منافسة الموسم', 'Season competition'));
  comp.appendChild(sub);
  comp.appendChild(period);
  ctl.appendChild(mkSel([['pct', sqL('نسبة إنجاز التمارين', 'Completion %')], ['sessions', sqL('الحضور (عدد الجلسات)', 'Attendance (sessions)')], ['load', sqL('الحمل التدريبي', 'Training load')]], squadGroupMetric, function (v) { squadGroupMetric = v; renderSquad(); }));
  comp.appendChild(ctl);
  if (!groups.length) {
    const none = document.createElement('p');
    none.className = 'hint-text';
    none.textContent = canEdit ? sqL('لا توجد مجموعات بعد. أنشئ مجموعة من الأسفل وحدّد لها قائدًا.', 'No groups yet. Create one below and set a leader.') : sqL('لا توجد مجموعات بعد.', 'No groups yet.');
    comp.appendChild(none);
  } else {
    const rows = groups.map(function (g) {
      const ms = (g.members || []).map(function (e) { return sqPeriodStats(e, squadGroupDays); });
      const n = Math.max(1, ms.length);
      const avg = function (k) { return ms.reduce(function (s, x) { return s + x[k]; }, 0) / n; };
      return { g: g, n: ms.length, pct: Math.round(avg('pct')), sessions: Math.round(avg('sessions') * 10) / 10, load: Math.round(avg('load')) };
    }).sort(function (a, b) { return b[squadGroupMetric] - a[squadGroupMetric]; });
    const top = Math.max(1, rows[0][squadGroupMetric]);
    const pics = ['lib-g-athletics', 'lib-g-endurance', 'lib-g-strength', 'lib-g-team', 'lib-g-combat', 'lib-g-racket', 'lib-g-water'];
    rows.forEach(function (r, i) {
      const myGroup = sqGroupOf(sq, sqMe());
      const row = document.createElement('div');
      row.className = 'sq-grow' + (i === 0 ? ' first' : '') + (myGroup && myGroup.id === r.g.id ? ' mine' : '');
      const pic = document.createElement('img');
      pic.src = 'assets/c/' + pics[Math.max(0, groups.indexOf(r.g)) % pics.length] + '.webp';
      pic.alt = '';
      const text = document.createElement('span');
      const nm = document.createElement('b');
      nm.textContent = r.g.name;
      const ld = document.createElement('small');
      ld.textContent = (r.g.leader ? sqL('القائد: ', 'Leader: ') + nameOf(r.g.leader) + ' · ' : '') + r.n + ' ' + sqL('لاعبين', 'players');
      text.append(nm, ld);
      const val = document.createElement('em');
      val.textContent = squadGroupMetric === 'pct' ? r.pct + '%' : (squadGroupMetric === 'sessions' ? String(r.sessions) : String(r.load));
      row.append(pic, text, val);
      comp.appendChild(row);
    });
    const note = document.createElement('p');
    note.className = 'hint-text';
    note.textContent = sqL('الترتيب بالمتوسط لكل لاعب في المجموعة، فلا تفوز المجموعة الأكبر لمجرد أنها أكبر.', 'Ranking uses the per-player average so larger groups are not favoured.');
    comp.appendChild(note);
  }
  pane.appendChild(comp);

  /* ---- مجموعتي: اللاعبين يشوفوا بعض ---- */
  const mine = sqGroupOf(sq, sqMe());
  if (mine) {
    const box = document.createElement('div');
    box.className = 'sq-comp';
    const h2 = document.createElement('h3');
    h2.textContent = sqL('مجموعتي: ', 'My group: ') + mine.name;
    box.appendChild(h2);
    (mine.members || []).map(function (e) { return { e: e, st: sqPeriodStats(e, squadGroupDays) }; })
      .sort(function (a, b) { return b.st.pct - a.st.pct; })
      .forEach(function (x) {
        const r = document.createElement('div');
        r.className = 'sq-comp-mem' + (x.e === sqMe() ? ' me' : '');
        r.textContent = (x.e === mine.leader ? '★ ' : '') + nameOf(x.e) + ' — ' + x.st.pct + '% · ' + x.st.sessions + ' ' + sqL('جلسة', 'sessions') + (x.st.minutes ? ' · ' + x.st.minutes + ' ' + sqL('د', 'min') : '');
        box.appendChild(r);
      });
    pane.appendChild(box);
  }
  if (!canEdit) return;

  /* ---- إدارة المجموعات ---- */
  const mg = document.createElement('div');
  mg.className = 'sq-comp';
  const h3 = document.createElement('h3');
  h3.textContent = sqL('إدارة المجموعات', 'Manage groups');
  mg.appendChild(h3);
  const addRow = document.createElement('div');
  addRow.className = 'sq-group-add';
  const gname = document.createElement('input');
  gname.type = 'text'; gname.placeholder = sqL('اسم المجموعة (مثلاً: النمور)', 'Group name');
  const gadd = document.createElement('button');
  gadd.type = 'button'; gadd.textContent = sqL('+ مجموعة جديدة', '+ New group');
  gadd.addEventListener('click', async function () {
    const nm = gname.value.trim();
    if (!nm) { gname.focus(); return; }
    const list = groups.concat([{ id: 'g' + Math.random().toString(36).slice(2, 7), name: nm, color: SQ_GROUP_COLORS[groups.length % SQ_GROUP_COLORS.length], leader: '', members: [] }]);
    if (await sqSaveGroupsData({ groups: list })) renderSquad();
  });
  addRow.append(gname, gadd);
  mg.appendChild(addRow);

  groups.forEach(function (g) {
    const card = document.createElement('details');
    card.className = 'sq-group-card';
    const sum = document.createElement('summary');
    sum.textContent = g.name + ' · ' + (g.members || []).length + ' ' + sqL('لاعب', 'players');
    sum.style.borderInlineStart = '5px solid ' + (g.color || SQ_GROUP_COLORS[0]);
    card.appendChild(sum);
    const save = async function (mut) {
      const list = groups.map(function (x) { return x.id === g.id ? Object.assign({}, x, mut) : x; });
      if (await sqSaveGroupsData({ groups: list })) renderSquad();
    };
    const ren = document.createElement('input');
    ren.type = 'text'; ren.value = g.name;
    ren.addEventListener('change', function () { if (ren.value.trim()) save({ name: ren.value.trim() }); });
    card.appendChild(ren);
    const lsel = document.createElement('select');
    const o0 = document.createElement('option'); o0.value = ''; o0.textContent = sqL('— اختر القائد —', '— Pick a leader —'); lsel.appendChild(o0);
    (g.members || []).forEach(function (e) { const o = document.createElement('option'); o.value = e; o.textContent = nameOf(e); lsel.appendChild(o); });
    lsel.value = g.leader || '';
    lsel.addEventListener('change', function () { save({ leader: lsel.value }); });
    const llab = document.createElement('label');
    llab.className = 'plan-field';
    llab.textContent = sqL('قائد المجموعة (لاعب منهم)', 'Group leader (a player from it)');
    llab.appendChild(lsel);
    card.appendChild(llab);
    const pickT = document.createElement('div');
    pickT.className = 'plan-sub';
    pickT.textContent = sqL('اللاعبين', 'Players');
    card.appendChild(pickT);
    (sq.members || []).forEach(function (e) {
      const other = sqGroupOf(sq, e);
      const lab = document.createElement('label');
      lab.className = 'sq-pick-row';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = (g.members || []).indexOf(e) !== -1;
      cb.disabled = !!(other && other.id !== g.id);
      cb.addEventListener('change', function () {
        const ms = (g.members || []).filter(function (x) { return x !== e; });
        if (cb.checked) ms.push(e);
        save({ members: ms, leader: ms.indexOf(g.leader) === -1 ? '' : g.leader });
      });
      const sp = document.createElement('span');
      sp.textContent = nameOf(e) + (other && other.id !== g.id ? ' (' + other.name + ')' : '');
      lab.append(cb, sp);
      card.appendChild(lab);
    });
    const del = document.createElement('button');
    del.type = 'button'; del.className = 'link sq-del';
    del.textContent = sqL('امسح المجموعة', 'Delete group');
    del.addEventListener('click', async function () {
      if (!window.confirm(sqL('هل تحذف هذه المجموعة؟ لن يُحذف اللاعبون.', 'Delete this group? Players are kept.'))) return;
      const list = groups.filter(function (x) { return x.id !== g.id; });
      if (await sqSaveGroupsData({ groups: list })) renderSquad();
    });
    card.appendChild(del);
    mg.appendChild(card);
  });

  /* ---- مين يشوف البرنامج ---- */
  const vb = document.createElement('div');
  vb.className = 'sq-comp';
  const vh = document.createElement('h3');
  vh.textContent = sqL('من يرى البرنامج؟', 'Who can see the program?');
  vb.appendChild(vh);
  const vis = sq.visibility || { mode: 'all', emails: [] };
  const visChips = document.createElement('div');
  visChips.className = 'store-pchips';
  [['all', sqL('كل الفريق', 'Whole team')], ['leaders', sqL('قادة المجموعات', 'Group leaders')], ['selected', sqL('لاعبون محددون', 'Selected players')]].forEach(function (m) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.textContent = m[1];
    const on = (vis.mode || 'all') === m[0];
    chip.className = on ? 'on' : '';
    chip.setAttribute('aria-pressed', String(on));
    chip.addEventListener('click', async function () { if (!on && await sqSaveGroupsData({ visibility: { mode: m[0], emails: vis.emails || [] } })) renderSquad(); });
    visChips.appendChild(chip);
  });
  vb.appendChild(visChips);
  if (vis.mode === 'selected') {
    (sq.members || []).forEach(function (e) {
      const lab = document.createElement('label');
      lab.className = 'sq-pick-row';
      const cb = document.createElement('input');
      cb.type = 'checkbox'; cb.checked = (vis.emails || []).indexOf(e) !== -1;
      cb.addEventListener('change', async function () {
        const em = (vis.emails || []).filter(function (x) { return x !== e; });
        if (cb.checked) em.push(e);
        if (await sqSaveGroupsData({ visibility: { mode: 'selected', emails: em } })) renderSquad();
      });
      const sp = document.createElement('span'); sp.textContent = nameOf(e);
      lab.append(cb, sp);
      vb.appendChild(lab);
    });
  }
  const vn = document.createElement('p');
  vn.className = 'hint-text';
  vn.textContent = sqL('الخطة الموسمية تُغلق فعلًا عمّن ليس مسموحًا لهم (من قواعد قاعدة البيانات). وتُخفى جلسة اليوم من شاشتهم في التطبيق.', 'The season plan is truly locked for others (database rules). Today\'s session is hidden in the app screen.');
  vb.appendChild(vn);
  pane.appendChild(vb);
  addRow.classList.add('hidden');
  const fresh = document.createElement('button');
  fresh.type = 'button';
  fresh.className = 'sq-new-group';
  fresh.textContent = sqL('+ مجموعة جديدة', '+ New group');
  fresh.addEventListener('click', function () {
    addRow.classList.remove('hidden');
    addRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
    gname.focus();
  });
  pane.append(fresh, mg);
  gadd.textContent = sqL('أنشئ', 'Create');
}

export function renderSquadSeason() {
  const box = document.getElementById('sq-season');
  box.innerHTML = '';
  const now = sqSeasonNow(getSquadCurrent());
  if (!now) return;
  const bar = document.createElement('div');
  bar.className = 'sq-phasebar';
  const total = now.phases.reduce(function (s, p) { return s + Math.max(1, Number(p.weeks) || 1); }, 0);
  now.phases.forEach(function (p, i) {
    const seg = document.createElement('span');
    seg.className = 'sq-seg ph-' + p.key + (now.index === i ? ' now' : '');
    seg.style.flex = String(Math.max(1, Number(p.weeks) || 1));
    seg.textContent = sqPhaseName(p.key);
    bar.appendChild(seg);
  });
  const line = document.createElement('div');
  line.className = 'sq-season-line';
  if (now.before) line.textContent = fill('sq_starts_in', { n: now.days });
  else if (now.after) line.textContent = t('sq_season_over');
  else line.textContent = fill('sq_week_of', { phase: sqPhaseName(now.phase.key), w: now.week, n: now.weeks, tw: now.totalWeek, tn: total });
  box.append(bar, line);
}
