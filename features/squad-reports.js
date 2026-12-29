/*
 * تقارير الفريق والترتيب (طباعة وتصدير).
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من initSquadReports().
 */
import { dateStamp, todayStamp, planAddDays } from './shapes.js?v=3';

let renderSquad, sqAbsenceName, sqTests, sqTestName, sqTestLevel, sqTestBetter, sqTestResults, sqL, sqGroups, getLang, getSquadCurrent, getSquadLogs;

export function initSquadReports(deps) {
  ({ renderSquad, sqAbsenceName, sqTests, sqTestName, sqTestLevel, sqTestBetter, sqTestResults, sqL, sqGroups, getLang, getSquadCurrent, getSquadLogs } = deps);
}

/* ============ تقارير الفريق + الترتيب (طباعة / Word / Excel) ============ */
let squadRepScope = 'team';
let squadRepTarget = '';
let squadRepDays = 0;
let squadRepFrom = '';
let squadRepTo = '';

function sqRepRange() {
  if (squadRepDays === -1 && squadRepFrom) return { from: squadRepFrom, to: squadRepTo || todayStamp };
  if (squadRepDays > 0) return { from: dateStamp(planAddDays(todayStamp, -(squadRepDays - 1))), to: todayStamp };
  return { from: '', to: todayStamp };
}
function sqRepLogs(email, r) {
  return getSquadLogs().filter(function (l) { return l.email === email && (!r.from || l.date >= r.from) && l.date <= r.to; })
    .sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); });
}
export function sqLogStatus(l) {
  if (l.attendance === 'absent') return 'absent';
  if (l.attendance === 'late') return 'late';
  if (l.attendance === 'present' || (Number(l.doneCount) || 0) > 0 || l.startedAt) return 'present';
  return 'none';
}
function sqRepStatusName(st) { return { present: sqL('حضر', 'Present'), late: sqL('متأخر', 'Late'), absent: sqL('غاب', 'Absent'), none: sqL('غير مسجل', 'Not recorded') }[st]; }

/* إحصائيات كل لاعب في الفترة: التواريخ اللي فيها وحدة = أي تاريخ فيه سجل لأي لاعب */
function sqRepStats(emails, r) {
  const dates = {};
  getSquadLogs().forEach(function (l) { if ((!r.from || l.date >= r.from) && l.date <= r.to && !(l.testOnly && sqLogStatus(l) === 'none') && (sqLogStatus(l) !== 'none' || l.coachOnly === false || Number(l.total) > 0)) dates[l.date] = true; });
  const nDates = Object.keys(dates).length;
  const rows = emails.map(function (email) {
    const logs = sqRepLogs(email, r);
    let present = 0, late = 0, absent = 0, mins = 0, kcal = 0, load = 0, rpeS = 0, rpeN = 0, hrS = 0, hrN = 0, rS = 0, rN = 0, cS = 0, cN = 0;
    const reasons = {};
    logs.forEach(function (l) {
      const st = sqLogStatus(l);
      if (st === 'absent') { absent++; reasons[l.absenceReason || 'none'] = (reasons[l.absenceReason || 'none'] || 0) + 1; return; }
      if (st === 'late') late++; else if (st === 'present') present++;
      mins += Number(l.minutes) || 0; kcal += Number(l.kcal) || 0; load += Number(l.load) || 0;
      if (Number(l.rpe) > 0) { rpeS += Number(l.rpe); rpeN++; }
      if (Number(l.hr) > 0) { hrS += Number(l.hr); hrN++; }
      if (Number(l.coachRating) > 0) { rS += Number(l.coachRating); rN++; }
      if (!l.coachOnly && Number(l.total) > 0) { cS += (Number(l.doneCount) || 0) / Number(l.total); cN++; }
    });
    const attended = present + late;
    const attPct = nDates ? Math.round(attended / nDates * 100) : 0;
    const completion = cN ? Math.round(cS / cN * 100) : 0;
    const avgRating = rN ? Math.round(rS / rN * 10) / 10 : null;
    const perf = avgRating !== null ? Math.round(avgRating * 10) : completion;
    return {
      email: email, logs: logs, attended: attended, late: late, absent: absent, unrecorded: Math.max(0, nDates - logs.filter(function (l) { return sqLogStatus(l) !== 'none'; }).length),
      reasons: reasons, hours: Math.round(mins / 6) / 10, kcal: Math.round(kcal), load: Math.round(load),
      avgRpe: rpeN ? Math.round(rpeS / rpeN * 10) / 10 : null, avgHr: hrN ? Math.round(hrS / hrN) : null,
      attPct: attPct, completion: completion, avgRating: avgRating, perf: perf, overall: Math.round(attPct * 0.4 + perf * 0.6)
    };
  });
  return { dates: nDates, rows: rows };
}
function sqRanked(rows, key) {
  const sorted = rows.slice().sort(function (a, b) { return b[key] - a[key] || b.overall - a.overall; });
  const rank = {};
  sorted.forEach(function (r, i) { rank[r.email] = (i > 0 && sorted[i - 1][key] === r[key]) ? rank[sorted[i - 1].email] : i + 1; });
  return { sorted: sorted, rank: rank };
}

function sqRepEmails() {
  const sq = getSquadCurrent();
  if (squadRepScope === 'group') { const g = sqGroups(sq).filter(function (x) { return x.id === squadRepTarget; })[0]; return g ? (g.members || []).slice() : []; }
  if (squadRepScope === 'player') return squadRepTarget ? [squadRepTarget] : [];
  return (sq.members || []).slice();
}

function sqBuildReportDoc() {
  const sq = getSquadCurrent();
  const r = sqRepRange();
  const emails = sqRepEmails();
  const nameOf = function (e) { return (sq.memberNames || {})[e] || e.split('@')[0]; };
  const data = sqRepStats(emails, r);
  const ar = getLang() === 'ar';
  const scopeName = squadRepScope === 'player' ? nameOf(squadRepTarget) : (squadRepScope === 'group' ? ((sqGroups(sq).filter(function (x) { return x.id === squadRepTarget; })[0] || {}).name || '') : sq.name);
  const period = (r.from || sqL('من البداية', 'From start')) + ' → ' + r.to;
  const doc = { title: sq.name + ' — ' + (squadRepScope === 'player' ? sqL('تقرير لاعب: ', 'Player report: ') : (squadRepScope === 'group' ? sqL('تقرير مجموعة: ', 'Group report: ') : sqL('تقرير الفريق', 'Team report'))) + (squadRepScope === 'team' ? '' : scopeName), subtitle: period, lang: getLang(), filename: sq.name + '_' + scopeName + '_report', blocks: [] };
  const b = doc.blocks;
  const rankA = sqRanked(data.rows, 'attPct'), rankP = sqRanked(data.rows, 'perf'), rankO = sqRanked(data.rows, 'overall');
  const hdr = [ar ? 'اللاعب' : 'Player', ar ? 'حضور' : 'Attended', ar ? 'غياب' : 'Absent', ar ? 'نسبة الحضور %' : 'Attendance %', ar ? 'ساعات التدريب' : 'Hours', ar ? 'الحمل' : 'Load', ar ? 'متوسط RPE' : 'Avg RPE', ar ? 'نبض متوسط' : 'Avg HR', ar ? 'حرق (سعر)' : 'Burn kcal', ar ? 'إنجاز التمارين %' : 'Completion %', ar ? 'متوسط التقييم' : 'Avg rating'];
  const rowOf = function (x) { return [nameOf(x.email), x.attended, x.absent, x.attPct, x.hours, x.load, x.avgRpe === null ? '—' : x.avgRpe, x.avgHr === null ? '—' : x.avgHr, x.kcal, x.completion, x.avgRating === null ? '—' : x.avgRating]; };
  b.push({ t: 'kv', rows: [
    [ar ? 'الفريق' : 'Team', sq.name], [ar ? 'النطاق' : 'Scope', scopeName], [ar ? 'الفترة' : 'Period', period],
    [ar ? 'عدد الوحدات المسجلة' : 'Recorded sessions', data.dates], [ar ? 'عدد اللاعبين' : 'Players', emails.length]
  ] });
  if (squadRepScope === 'player' && data.rows[0]) {
    const x = data.rows[0];
    b.push({ t: 'h', level: 2, text: ar ? 'الإجمالي' : 'Totals' });
    b.push({ t: 'table', head: hdr.slice(1), rows: [rowOf(x).slice(1)] });
    const rs = Object.keys(x.reasons).map(function (k) { return [sqAbsenceName(k), x.reasons[k]]; });
    if (rs.length) b.push({ t: 'table', title: ar ? 'أسباب الغياب' : 'Absence reasons', head: [ar ? 'السبب' : 'Reason', ar ? 'المرات' : 'Times'], rows: rs });
    const act = x.logs.filter(function (l) { return sqLogStatus(l) !== 'absent' && sqLogStatus(l) !== 'none'; });
    if (act.length > 1) {
      b.push({ t: 'chart', kind: 'bars', title: ar ? 'الحمل التدريبي لكل وحدة' : 'Training load per session', labels: act.map(function (l) { return String(l.date).slice(5); }), series: [{ name: ar ? 'الحمل' : 'Load', color: '#0b6b5c', values: act.map(function (l) { return Number(l.load) || 0; }) }] });
      const rated = act.filter(function (l) { return Number(l.coachRating) > 0; });
      if (rated.length > 1) b.push({ t: 'chart', kind: 'line', title: ar ? 'منحنى التقييم' : 'Rating curve', max: 10, labels: rated.map(function (l) { return String(l.date).slice(5); }), series: [{ name: ar ? 'التقييم' : 'Rating', color: '#c0392b', values: rated.map(function (l) { return Number(l.coachRating); }) }] });
      const hrl = act.filter(function (l) { return Number(l.hr) > 0; });
      if (hrl.length > 1) b.push({ t: 'chart', kind: 'line', title: ar ? 'منحنى النبض' : 'Heart-rate curve', labels: hrl.map(function (l) { return String(l.date).slice(5); }), series: [{ name: ar ? 'النبض' : 'HR', color: '#2a6fdb', values: hrl.map(function (l) { return Number(l.hr); }) }] });
    }
    b.push({ t: 'table', title: ar ? 'كل وحدة تدريبية' : 'Every session',
      head: [ar ? 'التاريخ' : 'Date', ar ? 'الحالة' : 'Status', ar ? 'السبب' : 'Reason', ar ? 'إنجاز %' : 'Done %', 'RPE', ar ? 'دقائق' : 'Min', ar ? 'حرق' : 'kcal', ar ? 'نبض' : 'HR', ar ? 'الحمل' : 'Load', ar ? 'التقييم' : 'Rating'],
      rows: x.logs.map(function (l) { const st = sqLogStatus(l); return [l.date, sqRepStatusName(st), st === 'absent' ? sqAbsenceName(l.absenceReason) : '', (!l.coachOnly && Number(l.total) > 0) ? Math.round((Number(l.doneCount) || 0) / Number(l.total) * 100) : '', l.rpe || '', l.minutes || '', l.kcal || '', l.hr || '', l.load || '', Number(l.coachRating) > 0 ? l.coachRating : '']; }),
      colors: x.logs.map(function (l) { return sqLogStatus(l) === 'absent' ? ['', '#fdd', '#fdd', '', '', '', '', '', '', ''] : []; }) });
    const pnotes = x.logs.filter(function (l) { return l.coachNote || l.playerNote; });
    if (pnotes.length) b.push({ t: 'table', title: ar ? 'الملاحظات' : 'Notes', head: [ar ? 'التاريخ' : 'Date', ar ? 'ملاحظة المدرب' : 'Coach note', ar ? 'ملاحظة اللاعب' : 'Player note'], rows: pnotes.map(function (l) { return [l.date, l.coachNote || '', l.playerNote || '']; }) });
    /* نتايج الاختبارات في الفترة */
    const trows = [], tcols = [];
    sqTests(sq).forEach(function (tt) {
      const list = (sqTestResults(tt.id)[squadRepTarget] || []).filter(function (q) { return (!r.from || q.date >= r.from) && q.date <= r.to; });
      if (!list.length) return;
      let best = list[0].v;
      list.forEach(function (q) { if (sqTestBetter(tt, q.v, best)) best = q.v; });
      const first = list[0].v, last = list[list.length - 1].v;
      const lv = sqTestLevel(tt, best);
      trows.push([sqTestName(tt), tt.unit || '', first, last, best, Math.round((last - first) * 100) / 100, list.length, lv[getLang()]]);
      tcols.push(['', '', '', '', '', '', '', lv.color + '55']);
      if (list.length > 1) b.push({ t: 'chart', kind: 'line', title: (ar ? 'تطور: ' : 'Progress: ') + sqTestName(tt) + (tt.unit ? ' (' + tt.unit + ')' : ''), labels: list.map(function (q) { return String(q.date).slice(5); }), series: [{ name: sqTestName(tt), color: '#0b6b5c', values: list.map(function (q) { return q.v; }) }] });
    });
    if (trows.length) b.push({ t: 'table', title: ar ? 'نتايج الاختبارات' : 'Test results', head: [ar ? 'الاختبار' : 'Test', ar ? 'الوحدة' : 'Unit', ar ? 'الأول' : 'First', ar ? 'الأخير' : 'Latest', ar ? 'الأفضل' : 'Best', ar ? 'التغيّر' : 'Change', ar ? 'المرات' : 'Times', ar ? 'المستوى' : 'Level'], rows: trows, colors: tcols });
  } else {
    b.push({ t: 'h', level: 2, text: ar ? 'ملخص اللاعبين' : 'Players summary' });
    /* جدولين بدل جدول واحد 12 عمود: الحضور / الأداء */
    b.push({ t: 'table', title: ar ? 'الحضور' : 'Attendance', head: ['#', hdr[0], hdr[1], hdr[2], hdr[3], hdr[4]],
      rows: rankO.sorted.map(function (x) { const r0 = rowOf(x); return [rankO.rank[x.email], r0[0], r0[1], r0[2], r0[3], r0[4]]; }) });
    b.push({ t: 'table', title: ar ? 'الأداء والحمل' : 'Performance & load', head: ['#', hdr[0], hdr[5], hdr[6], hdr[7], hdr[8], hdr[9], hdr[10]],
      rows: rankO.sorted.map(function (x) { const r0 = rowOf(x); return [rankO.rank[x.email], r0[0], r0[5], r0[6], r0[7], r0[8], r0[9], r0[10]]; }) });
    b.push({ t: 'chart', kind: 'bars', title: ar ? 'نسبة الحضور %' : 'Attendance %', max: 100, labels: rankA.sorted.map(function (x) { return nameOf(x.email); }), series: [{ name: ar ? 'الحضور %' : 'Attendance %', color: '#0b6b5c', values: rankA.sorted.map(function (x) { return x.attPct; }) }] });
    [[ar ? 'ترتيب الحضور والغياب' : 'Attendance ranking', rankA, 'attPct', ar ? 'نسبة الحضور %' : 'Attendance %'], [ar ? 'ترتيب الأداء' : 'Performance ranking', rankP, 'perf', ar ? 'درجة الأداء' : 'Performance'], [ar ? 'الترتيب العام' : 'Overall ranking', rankO, 'overall', ar ? 'الدرجة العامة' : 'Overall']].forEach(function (g) {
      b.push({ t: 'table', title: g[0], head: ['#', ar ? 'اللاعب' : 'Player', g[3], ar ? 'حضور / غياب' : 'Present / Absent'],
        rows: g[1].sorted.map(function (x) { return [g[1].rank[x.email], nameOf(x.email), x[g[2]], x.attended + ' / ' + x.absent]; }),
        colors: g[1].sorted.map(function (x) { const k = g[1].rank[x.email]; return [k === 1 ? '#ffe9a8' : (k === 2 ? '#e6e9ee' : (k === 3 ? '#f0d3b8' : '')), '', '', '']; }) });
    });
    b.push({ t: 'p', text: ar ? 'طريقة الحساب: درجة الأداء = متوسط تقييم المدرب × 10 (وإن لم يوجد تقييم فنسبة إنجاز التمارين). الدرجة العامة = 40% حضور + 60% أداء.' : 'Method: performance = average coach rating × 10 (completion % if unrated). Overall = 40% attendance + 60% performance.' });
    const notes = [];
    data.rows.forEach(function (x) { x.logs.forEach(function (l) { if (l.coachNote || l.playerNote) notes.push([l.date, nameOf(x.email), l.coachNote || '', l.playerNote || '']); }); });
    if (notes.length) b.push({ t: 'table', title: ar ? 'الملاحظات' : 'Notes', head: [ar ? 'التاريخ' : 'Date', ar ? 'اللاعب' : 'Player', ar ? 'المدرب' : 'Coach', ar ? 'اللاعب' : 'Player'], rows: notes.sort(function (a, c) { return String(c[0]).localeCompare(String(a[0])); }) });
  }
  return doc;
}

/* خلاصة آخر 28 يومًا (التصميم المعتمد 284): ثلاثة أرقام، حمل 4 أسابيع، ومن يحتاج متابعة */
function sqRepSummary(pane) {
  const sq = getSquadCurrent();
  const emails = (sq.members || []).slice();
  if (!emails.length) return;
  const nameOf = function (e) { return (sq.memberNames || {})[e] || e.split('@')[0]; };
  const ago = function (n) { return dateStamp(planAddDays(todayStamp, -n)); };
  const range = { from: ago(27), to: todayStamp };
  const data = sqRepStats(emails, range);
  const att = data.rows.length ? Math.round(data.rows.reduce(function (s, x) { return s + x.attPct; }, 0) / data.rows.length) : 0;
  const injured = data.rows.filter(function (x) { return x.reasons.injury; }).length;

  const box = document.createElement('div');
  box.className = 'sq-rep';
  const sub = document.createElement('p');
  sub.className = 'sq-sub';
  sub.textContent = sqL('آخر 28 يومًا', 'Last 28 days');
  box.appendChild(sub);
  const tiles = document.createElement('div');
  tiles.className = 'sq-tiles';
  [[att + '%', sqL('الحضور', 'Attendance')], [String(emails.length), sqL('اللاعبون', 'Players')], [String(injured), sqL('إصابات', 'Injuries')]].forEach(function (c) {
    const cell = document.createElement('div');
    cell.append(Object.assign(document.createElement('b'), { textContent: c[0] }), Object.assign(document.createElement('span'), { textContent: c[1] }));
    tiles.appendChild(cell);
  });
  box.appendChild(tiles);

  const sum = function (email, from, to) {
    return sqRepLogs(email, { from: from, to: to }).reduce(function (s, l) { return s + (sqLogStatus(l) === 'absent' ? 0 : Number(l.load) || 0); }, 0);
  };
  const weeks = [3, 2, 1, 0].map(function (w) {
    return Math.round(emails.reduce(function (s, e) { return s + sum(e, ago(w * 7 + 6), ago(w * 7)); }, 0));
  });
  const chart = document.createElement('div');
  chart.className = 'adh-chart';
  const hi = Math.max.apply(null, weeks.concat([1])), lo = Math.min.apply(null, weeks);
  const x = function (i) { return 20 + i * 93; };
  const y = function (v) { return 22 + 56 * (1 - (v - lo) / ((hi - lo) || 1)); };
  chart.innerHTML = '<span></span><svg viewBox="0 0 320 110" dir="ltr" role="img"><polyline fill="none" stroke="#d9fe4e" stroke-width="2" points="' +
    weeks.map(function (v, i) { return x(i) + ',' + y(v).toFixed(1); }).join(' ') + '"/>' + weeks.map(function (v, i) {
      return '<circle cx="' + x(i) + '" cy="' + y(v).toFixed(1) + '" r="3.5" fill="#d9fe4e"/><text class="v" x="' + x(i) + '" y="' + (y(v) - 9).toFixed(1) + '">' + v + '</text><text x="' + x(i) + '" y="104">' + (4 - i) + '</text>';
    }).join('') + '</svg>';
  chart.querySelector('span').textContent = sqL('الحمل التدريبي الأسبوعي', 'Weekly training load');
  box.appendChild(chart);

  /* يحتاجون متابعة: حمل الأسبوع ارتفع 30% فأكثر عن متوسط الأسابيع السابقة، أو غياب مرتين في أسبوعين */
  const flags = [];
  emails.forEach(function (e) {
    const now = sum(e, ago(6), todayStamp);
    const before = sum(e, ago(27), ago(7)) / 3;
    const up = before > 0 ? Math.round((now / before - 1) * 100) : 0;
    const missed = sqRepLogs(e, { from: ago(13), to: todayStamp }).filter(function (l) { return sqLogStatus(l) === 'absent'; }).length;
    if (up >= 30) flags.push({ e: e, why: sqL('الحمل ارتفع ' + up + '%', 'Load up ' + up + '%') });
    else if (missed >= 2) flags.push({ e: e, why: missed === 2 ? sqL('غياب مرتين', 'Absent twice') : sqL('غياب ' + missed + ' مرات', 'Absent ' + missed + ' times') });
  });
  box.appendChild(Object.assign(document.createElement('h4'), { textContent: sqL('يحتاجون متابعة', 'Need a follow-up') }));
  flags.slice(0, 6).forEach(function (fl) {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'sq-grow';
    const pic = document.createElement('img');
    pic.src = 'assets/c/me-avatar.webp';
    pic.alt = '';
    const text = document.createElement('span');
    text.append(Object.assign(document.createElement('b'), { textContent: nameOf(fl.e) }), Object.assign(document.createElement('small'), { textContent: fl.why }));
    row.append(pic, text);
    row.addEventListener('click', function () { squadRepScope = 'player'; squadRepTarget = fl.e; squadRepDays = 28; renderSquad(); });
    box.appendChild(row);
  });
  if (!flags.length) box.appendChild(Object.assign(document.createElement('p'), { className: 'hint-text', textContent: sqL('لا أحد يحتاج متابعة الآن.', 'No one needs a follow-up right now.') }));

  const acts = document.createElement('div');
  acts.className = 'sq-rep-acts';
  const open = function () { if (window.ADAM_PRINT) window.ADAM_PRINT.open(sqBuildReportDoc()); };
  [[sqL('اطبع التقرير', 'Print report'), 'main'], [sqL('صدّر', 'Export'), 'secondary']].forEach(function (a) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = a[1];
    b.textContent = a[0];
    b.addEventListener('click', open);
    acts.appendChild(b);
  });
  box.appendChild(acts);
  pane.appendChild(box);
}

export function renderSquadReports(pane) {
  sqRepSummary(pane);
  const sq = getSquadCurrent();
  const nameOf = function (e) { return (sq.memberNames || {})[e] || e.split('@')[0]; };
  const box = document.createElement('div');
  box.className = 'sq-comp';
  const h = document.createElement('h3');
  h.textContent = sqL('التقارير والترتيب', 'Reports & rankings');
  box.appendChild(h);
  const mk = function (label, opts, val, cb) {
    const l = document.createElement('label'); l.className = 'plan-field'; l.textContent = label;
    const sel = document.createElement('select');
    opts.forEach(function (o) { const op = document.createElement('option'); op.value = String(o[0]); op.textContent = o[1]; sel.appendChild(op); });
    sel.value = String(val); sel.addEventListener('change', function () { cb(sel.value); });
    l.appendChild(sel); return l;
  };
  box.appendChild(mk(sqL('التقرير عن', 'Report on'), [['team', sqL('الفريق كله', 'Whole team')], ['group', sqL('مجموعة', 'A group')], ['player', sqL('لاعب', 'A player')]], squadRepScope, function (v) { squadRepScope = v; squadRepTarget = ''; renderSquad(); }));
  if (squadRepScope === 'group') {
    const opts = sqGroups(sq).map(function (g) { return [g.id, g.name]; });
    if (!squadRepTarget && opts.length) squadRepTarget = opts[0][0];
    box.appendChild(opts.length ? mk(sqL('المجموعة', 'Group'), opts, squadRepTarget, function (v) { squadRepTarget = v; renderSquad(); }) : Object.assign(document.createElement('p'), { className: 'hint-text', textContent: sqL('لا توجد مجموعات بعد.', 'No groups yet.') }));
  } else if (squadRepScope === 'player') {
    const opts = (sq.members || []).map(function (e) { return [e, nameOf(e)]; });
    if (!squadRepTarget && opts.length) squadRepTarget = opts[0][0];
    box.appendChild(mk(sqL('اللاعب', 'Player'), opts, squadRepTarget, function (v) { squadRepTarget = v; renderSquad(); }));
  }
  box.appendChild(mk(sqL('الفترة', 'Period'), [[0, sqL('من بداية الموسم', 'Since season start')], [7, sqL('آخر 7 أيام', 'Last 7 days')], [28, sqL('آخر 28 يوم', 'Last 28 days')], [90, sqL('آخر 3 شهور', 'Last 3 months')], [-1, sqL('من تاريخ لتاريخ', 'Custom range')]], squadRepDays, function (v) { squadRepDays = Number(v); renderSquad(); }));
  if (squadRepDays === -1) {
    const g = document.createElement('div'); g.className = 'plan-grid2';
    [[sqL('من', 'From'), 'squadRepFrom'], [sqL('إلى', 'To'), 'squadRepTo']].forEach(function (f) {
      const l = document.createElement('label'); l.className = 'plan-field'; l.textContent = f[0];
      const i = document.createElement('input'); i.type = 'date'; i.value = f[1] === 'squadRepFrom' ? squadRepFrom : squadRepTo;
      i.addEventListener('change', function () { if (f[1] === 'squadRepFrom') squadRepFrom = i.value; else squadRepTo = i.value; renderSquad(); });
      l.appendChild(i); g.appendChild(l);
    });
    box.appendChild(g);
  }
  const go = document.createElement('button');
  go.type = 'button'; go.textContent = sqL('معاينة وطباعة / Word / Excel', 'Preview & print / Word / Excel');
  go.addEventListener('click', function () { if (window.ADAM_PRINT) window.ADAM_PRINT.open(sqBuildReportDoc()); });
  box.appendChild(go);
  pane.appendChild(box);

  /* الترتيب على الشاشة */
  const data = sqRepStats(sqRepEmails(), sqRepRange());
  if (!data.rows.length) return;
  [[sqL('الترتيب العام', 'Overall ranking'), 'overall', '/100'], [sqL('ترتيب الحضور', 'Attendance ranking'), 'attPct', '%'], [sqL('ترتيب الأداء', 'Performance ranking'), 'perf', '/100']].forEach(function (g) {
    const rk = sqRanked(data.rows, g[1]);
    const card = document.createElement('div'); card.className = 'sq-comp';
    const hh = document.createElement('h3'); hh.textContent = g[0]; card.appendChild(hh);
    rk.sorted.forEach(function (x) {
      const k = rk.rank[x.email];
      const row = document.createElement('div'); row.className = 'sq-comp-mem';
      row.textContent = (k === 1 ? '🥇 ' : (k === 2 ? '🥈 ' : (k === 3 ? '🥉 ' : k + '. '))) + nameOf(x.email) + ' — ' + x[g[1]] + g[2] + sqL(' · حضر ', ' · present ') + x.attended + sqL(' / غاب ', ' / absent ') + x.absent;
      card.appendChild(row);
    });
    pane.appendChild(card);
  });
}
