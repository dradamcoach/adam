/*
 * تبويب «النقاط» في شاشة الفريق: ترتيب الأسبوع، الشارات، تحديات المجموعات،
 * ونقاط المدرب وإعدادات ما يُحتسب. كل شيء يُحفظ داخل وثيقة الفريق (squads/{id}.score
 * و .challenges) ويعدّله المدرب الرئيسي فقط، فلا يحتاج قواعد جديدة.
 */
import { doc } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { todayStamp } from './shapes.js?v=1';
import { scoreSettings, countedTests, isHealthTest, periodRange, scoreBoard, badgesFor, challengeBoard, awardsIn, addDays, weekStart } from './score-math.js?v=1';

let setDoc, db, problemText, sqIsLead, sqIsCoach, sqMe, sqTestName, renderSquad, getLang, getSquadCurrent, getSquadLogs;

export function initSquadScore(deps) {
  ({ setDoc, db, problemText, sqIsLead, sqIsCoach, sqMe, sqTestName, renderSquad, getLang, getSquadCurrent, getSquadLogs } = deps);
}

const L = function (ar, en) { return getLang() === 'ar' ? ar : en; };
const BADGES = {
  full: ['حضور كامل', 'Full attendance'], plan: ['ملتزم بالخطة', 'On plan'], pb: ['رقم شخصي جديد', 'New personal best'],
  rise: ['الأكثر تحسّنًا', 'Most improved'], streak: ['3 أسابيع التزام', '3-week streak'], coach: ['نقاط من المدرب', 'Coach points']
};
const METRICS = [['points', 'مجموع النقاط', 'Total score'], ['attendance', 'الحضور', 'Attendance'], ['plan', 'الالتزام بالخطة', 'Plan adherence'], ['improvement', 'التحسّن', 'Improvement']];
let period = 'week';

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}
function btn(cls, text, on) {
  const b = el('button', cls, text);
  b.type = 'button';
  if (on) b.addEventListener('click', on);
  return b;
}
function card(title) {
  const c = el('div', 'sq-comp sq-score');
  if (title) c.appendChild(el('h3', '', title));
  return c;
}
function field(label, input) {
  const l = el('label', 'plan-field', label);
  l.appendChild(input);
  return l;
}
function select(opts, val) {
  const s = el('select');
  opts.forEach(function (o) { const op = el('option', '', o[1]); op.value = o[0]; s.appendChild(op); });
  if (val !== undefined) s.value = val;
  return s;
}
function input(type, val, ph) {
  const i = el('input');
  i.type = type;
  if (val !== undefined) i.value = val;
  if (ph) i.placeholder = ph;
  return i;
}
async function save(patch) {
  const sq = getSquadCurrent();
  try {
    await setDoc(doc(db, 'squads', sq.id), patch, { merge: true });
    Object.assign(sq, patch);
    renderSquad();
  } catch (error) {
    const m = document.getElementById('squad-msg');
    if (m) m.textContent = problemText(error);
  }
}
function saveScore(mut) {
  const s = scoreSettings(getSquadCurrent());
  return save({ score: Object.assign({ w: s.w, selfLog: s.selfLog, excluded: s.excluded, awards: s.awards }, mut) });
}

function context() {
  const sq = getSquadCurrent();
  return { sq: sq, logs: getSquadLogs(), today: todayStamp };
}

export function renderSquadScore(pane) {
  const sq = getSquadCurrent();
  const ctx = context();
  const me = sqMe();
  const name = function (e) { return (sq.memberNames || {})[e] || e.split('@')[0]; };
  const range = periodRange(period, todayStamp, sq.season && sq.season.start);
  const rows = scoreBoard(ctx, range.from, range.to);

  const top = card();
  const chips = el('div', 'store-pchips sq-period');
  [['week', L('هذا الأسبوع', 'This week')], ['last', L('الأسبوع الماضي', 'Last week')], ['28', L('آخر 28 يومًا', 'Last 28 days')], ['season', L('الموسم', 'Season')]].forEach(function (p) {
    const c = btn(period === p[0] ? 'on' : '', p[1], function () { period = p[0]; renderSquad(); });
    c.setAttribute('aria-pressed', String(period === p[0]));
    chips.appendChild(c);
  });
  top.appendChild(chips);

  const mine = rows.filter(function (r) { return r.email === me; })[0];
  if (mine) {
    const hero = el('div', 'sq-score-me');
    hero.append(el('strong', '', mine.score === null ? '—' : String(mine.score)), el('span', '', mine.rank ? L('ترتيبك ' + mine.rank + ' من ' + rows.length, 'You are #' + mine.rank + ' of ' + rows.length) : L('لا توجد جلسات محسوبة بعد', 'No counted sessions yet')));
    const parts = el('small', '', [
      mine.att === null ? '' : L('الحضور ', 'Attendance ') + Math.round(mine.att * 100) + '%',
      mine.plan === null ? '' : L('الخطة ', 'Plan ') + Math.round(mine.plan * 100) + '%',
      mine.gain === null ? '' : L('التحسّن ', 'Improvement ') + (mine.gain > 0 ? '+' : '') + Math.round(mine.gain * 1000) / 10 + '%',
      mine.bonus ? L('نقاط المدرب ', 'Coach ') + (mine.bonus > 0 ? '+' : '') + mine.bonus : ''
    ].filter(Boolean).join(' · '));
    hero.appendChild(parts);
    top.appendChild(hero);
  }
  pane.appendChild(top);

  const board = card(L('الترتيب', 'Ranking'));
  let prevRank = null;
  if (period === 'week') {
    prevRank = {};
    const p = periodRange('last', todayStamp);
    scoreBoard(ctx, p.from, p.to).forEach(function (r) { prevRank[r.email] = r.rank; });
  }
  if (!rows.length) board.appendChild(el('p', 'hint-text', L('لا يوجد لاعبون في الفريق بعد.', 'No players yet.')));
  rows.forEach(function (r) {
    const row = el('div', 'sq-grow' + (r.rank === 1 ? ' first' : '') + (r.email === me ? ' mine' : ''));
    const rank = el('span', 'sq-rank', r.rank ? String(r.rank) : '—');
    const text = el('span');
    text.appendChild(el('b', '', name(r.email)));
    const move = prevRank && r.rank && prevRank[r.email] ? prevRank[r.email] - r.rank : 0;
    if (move) text.appendChild(el('i', 'sq-move ' + (move > 0 ? 'up' : 'down'), (move > 0 ? '▲' : '▼') + Math.abs(move)));
    const tags = el('span', 'sq-badges');
    badgesFor(ctx, r, rows).forEach(function (k) { tags.appendChild(el('small', 'sq-bdg ' + k, L(BADGES[k][0], BADGES[k][1]))); });
    text.appendChild(tags);
    row.append(rank, text, el('em', '', r.score === null ? '—' : String(r.score)));
    board.appendChild(row);
  });
  const w = scoreSettings(sq).w;
  board.appendChild(el('p', 'hint-text', L(
    'الدرجة من 100: الحضور ' + w.att + '، والالتزام بالخطة ' + w.plan + '، والتحسّن ' + w.imp + ' (مقارنةً بمستوى اللاعب نفسه خلال 28 يومًا)، ثم نقاط المدرب. الغياب بعذر لا يُحتسب، ولا يدخل الوزن ولا أي بيانات صحية.',
    'Score out of 100: attendance ' + w.att + ', plan ' + w.plan + ', improvement ' + w.imp + ' (against your own level over 28 days), plus coach points. Excused absences are skipped; weight and health data never count.')));
  pane.appendChild(board);

  renderChallenges(pane, ctx);
  renderAwards(pane, range, name);
  if (sqIsLead(sq)) renderRules(pane);
}

function renderChallenges(pane, ctx) {
  const sq = ctx.sq;
  const groups = Array.isArray(sq.groups) ? sq.groups : [];
  const list = Array.isArray(sq.challenges) ? sq.challenges : [];
  const lead = sqIsLead(sq);
  if (!list.length && !lead) return;
  const box = card(L('تحديات المجموعات', 'Group challenges'));
  list.slice().reverse().forEach(function (ch) {
    const c = el('div', 'sq-chal');
    const ended = ch.to < todayStamp;
    const left = Math.round((new Date(ch.to + 'T12:00:00') - new Date(todayStamp + 'T12:00:00')) / 86400000);
    const metric = METRICS.filter(function (m) { return m[0] === ch.metric; })[0] || METRICS[0];
    c.appendChild(el('strong', '', ch.name));
    const when = ch.from > todayStamp ? L('يبدأ ', 'Starts ') + ch.from : (ended ? L('انتهى', 'Finished') : (left ? L('باقي ' + left + ' يوم', left + ' days left') : L('آخر يوم', 'Last day')));
    c.appendChild(el('small', 'sq-chal-meta', L(metric[1], metric[2]) + ' · ' + when));
    const res = challengeBoard(ctx, ch);
    const max = Math.max.apply(null, res.map(function (r) { return r.value; }).concat([1]));
    res.forEach(function (r, i) {
      const lead1 = i === 0 && r.value > 0 && !(res[1] && res[1].value === r.value);
      const line = el('div', 'sq-chal-row' + (lead1 ? ' first' : '') + ((r.group.members || []).indexOf(sqMe()) !== -1 ? ' mine' : ''));
      const bar = el('i');
      bar.style.width = Math.round(r.value / max * 100) + '%';
      const track = el('span', 'sq-chal-bar');
      track.appendChild(bar);
      line.append(el('b', '', r.group.name + (ended && lead1 ? ' 🏆' : '')), track, el('em', '', String(r.value)));
      c.appendChild(line);
    });
    if (lead) c.appendChild(btn('link sq-del', L('احذف التحدي', 'Delete challenge'), function () {
      if (window.confirm(L('هل تحذف هذا التحدي؟', 'Delete this challenge?'))) save({ challenges: list.filter(function (x) { return x.id !== ch.id; }) });
    }));
    box.appendChild(c);
  });
  if (!list.length) box.appendChild(el('p', 'hint-text', L('لا توجد تحديات بعد.', 'No challenges yet.')));
  if (lead) {
    if (groups.length < 2) box.appendChild(el('p', 'hint-text', L('أنشئ مجموعتين على الأقل من تبويب «المجموعات» لتبدأ تحديًا.', 'Create at least two groups in the Groups tab to start a challenge.')));
    else {
      const d = el('details', 'sq-new');
      d.appendChild(el('summary', '', L('+ تحدٍّ جديد', '+ New challenge')));
      const nm = input('text', '', L('اسم التحدي (مثلاً: تحدي الالتزام)', 'Challenge name'));
      const metric = select(METRICS.map(function (m) { return [m[0], L(m[1], m[2])]; }), 'points');
      const from = input('date', todayStamp);
      const to = input('date', addDays(weekStart(todayStamp), 13));
      const picks = groups.map(function (g) {
        const cb = input('checkbox'); cb.checked = true; cb.value = g.id;
        const l = el('label', 'sq-pick-row'); l.append(cb, el('span', '', g.name));
        return { cb: cb, l: l };
      });
      d.append(field(L('الاسم', 'Name'), nm), field(L('ما الذي يُحتسب؟', 'What counts?'), metric), field(L('من', 'From'), from), field(L('إلى', 'To'), to));
      picks.forEach(function (p) { d.appendChild(p.l); });
      d.appendChild(btn('', L('ابدأ التحدي', 'Start challenge'), function () {
        const ids = picks.filter(function (p) { return p.cb.checked; }).map(function (p) { return p.cb.value; });
        const msg = document.getElementById('squad-msg');
        if (!nm.value.trim() || ids.length < 2 || !from.value || to.value < from.value) { msg.textContent = L('اكتب اسمًا، واختر مجموعتين على الأقل، وتاريخين صحيحين.', 'Enter a name, pick two groups and valid dates.'); return; }
        save({ challenges: list.concat([{ id: 'ch' + Date.now().toString(36), name: nm.value.trim().slice(0, 60), metric: metric.value, from: from.value, to: to.value, groups: ids }]).slice(-12) });
      }));
      box.appendChild(d);
    }
  }
  pane.appendChild(box);
}

function renderAwards(pane, range, name) {
  const sq = getSquadCurrent();
  const lead = sqIsLead(sq);
  const s = scoreSettings(sq);
  const shown = s.awards.filter(function (a) { return a.date >= range.from && a.date <= range.to; }).slice().reverse().slice(0, 10);
  if (!shown.length && !lead) return;
  const box = card(L('نقاط المدرب', 'Coach points'));
  shown.forEach(function (a) {
    const r = el('div', 'sq-comp-mem', (a.points > 0 ? '+' : '') + a.points + ' · ' + name(a.email) + (a.reason ? ' — ' + a.reason : '') + ' (' + a.date + ')');
    if (lead) r.appendChild(btn('link sq-del', '✕', function () { saveScore({ awards: s.awards.filter(function (x) { return x.id !== a.id; }) }); }));
    box.appendChild(r);
  });
  if (lead && (sq.members || []).length) {
    const who = select((sq.members || []).map(function (e) { return [e, name(e)]; }));
    const pts = select([[1, '+1'], [2, '+2'], [3, '+3'], [5, '+5'], [10, '+10'], [-1, '-1'], [-2, '-2'], [-5, '-5']], 2);
    const why = input('text', '', L('السبب (يظهر للفريق كله)', 'Reason (the whole team sees it)'));
    box.append(field(L('اللاعب', 'Player'), who), field(L('النقاط', 'Points'), pts), why);
    box.appendChild(btn('', L('أضف النقاط', 'Add points'), function () {
      saveScore({ awards: s.awards.concat([{ id: 'a' + Date.now().toString(36), email: who.value, points: Number(pts.value), reason: why.value.trim().slice(0, 80), date: todayStamp, by: sqMe() }]).slice(-200) });
    }));
  }
  pane.appendChild(box);
}

function renderRules(pane) {
  const sq = getSquadCurrent();
  const s = scoreSettings(sq);
  const d = el('details', 'sq-new sq-comp sq-score');
  d.appendChild(el('summary', '', L('ما الذي يُحتسب؟', 'What counts?')));
  const weights = [['att', L('وزن الحضور', 'Attendance weight')], ['plan', L('وزن الالتزام بالخطة', 'Plan weight')], ['imp', L('وزن التحسّن', 'Improvement weight')]].map(function (k) {
    const i = input('number', s.w[k[0]]); i.min = '0'; i.max = '100';
    d.appendChild(field(k[1], i));
    return [k[0], i];
  });
  const self = input('checkbox'); self.checked = s.selfLog;
  const sl = el('label', 'sq-pick-row'); sl.append(self, el('span', '', L('احتساب الحضور الذي يسجّله اللاعب بنفسه', 'Count attendance the player logs')));
  d.appendChild(sl);
  const tests = (sq.tests || []).map(function (tt) {
    const health = isHealthTest(tt);
    const cb = input('checkbox'); cb.checked = !health && s.excluded.indexOf(tt.id) === -1; cb.disabled = health;
    const l = el('label', 'sq-pick-row'); l.append(cb, el('span', '', sqTestName(tt) + (health ? L(' (قياس صحي، لا يُحتسب)', ' (health measure, never counted)') : '')));
    d.appendChild(l);
    return { id: tt.id, cb: cb, health: health };
  });
  d.appendChild(btn('', L('احفظ', 'Save'), function () {
    const w = {};
    weights.forEach(function (x) { w[x[0]] = Math.max(0, Math.min(100, Number(x[1].value) || 0)); });
    saveScore({ w: w, selfLog: self.checked, excluded: tests.filter(function (t) { return !t.health && !t.cb.checked; }).map(function (t) { return t.id; }) });
  }));
  pane.appendChild(d);
}
