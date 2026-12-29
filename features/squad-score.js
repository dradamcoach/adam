/*
 * تبويب «النقاط» في شاشة الفريق: ترتيب الأسبوع، الشارات، تحديات المجموعات،
 * ونقاط المدرب وإعدادات ما يُحتسب. كل شيء يُحفظ داخل وثيقة الفريق (squads/{id}.score
 * و .challenges) ويعدّله المدرب الرئيسي فقط، فلا يحتاج قواعد جديدة.
 */
import { doc } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { todayStamp } from './shapes.js?v=3';
import { scoreSettings, countedTests, isHealthTest, periodRange, scoreBoard, badgesFor, challengeBoard, addDays, weekStart } from './score-math.js?v=1';
import { scoreCharts } from './score-charts.js?v=1';

let setDoc, db, problemText, sqIsLead, sqIsCoach, sqMe, sqTestName, renderSquad, getLang, getSquadCurrent, getSquadLogs, viewerFemale;

export function initSquadScore(deps) {
  ({ setDoc, db, problemText, sqIsLead, sqIsCoach, sqMe, sqTestName, renderSquad, getLang, getSquadCurrent, getSquadLogs, viewerFemale } = deps);
}

const L = function (ar, en) { return getLang() === 'ar' ? ar : en; };
/* كل صورة من صور آدم: [ولد، بنت] */
const PIC = {
  who: [['lib-g-athletics', 'prg-c-team-f'], ['lib-g-strength', 'prg-c-strength-f'], ['lib-g-team', 'sp-football-f'], ['lib-g-endurance', 'prg-c-endurance-f'],
    ['lib-g-racket', 'spg-team-f'], ['lib-g-combat', 'bio-squat-f'], ['comp-club', 'sp-running-f'], ['comp-gym', 'sp-bodybuilding-f']],
  chal: { points: 'lib-g-team', attendance: 'lib-g-endurance', plan: 'chal-plank-hero', improvement: 'lib-g-athletics' }
};
const BADGES = {
  full: ['حضور كامل', 'Full attendance', 'comp-club', 'prg-c-team-f'], plan: ['ملتزم بالخطة', 'On plan', 'lib-g-strength', 'prg-c-strength-f'],
  pb: ['رقم شخصي', 'Personal best', 'pts-hero', 'pts-hero-f'], rise: ['الأكثر تحسّنًا', 'Most improved', 'lib-g-athletics', 'sp-running-f'],
  streak: ['3 أسابيع', '3 weeks', 'lib-g-endurance', 'prg-c-endurance-f'], coach: ['من المدرب', 'Coach pick', 'team-1', 'team-1']
};
const METRICS = [['points', 'مجموع النقاط', 'Total score'], ['attendance', 'الحضور', 'Attendance'], ['plan', 'الالتزام بالخطة', 'Plan adherence'], ['improvement', 'التحسّن', 'Improvement']];
let period = 'week';
let openForm = '';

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
function img(name, cls) {
  const i = el('img', cls);
  i.src = 'assets/c/' + name + '.webp';
  i.alt = '';
  i.loading = 'lazy';
  return i;
}
function isFemale(email) {
  return (email === sqMe() && viewerFemale()) || (getSquadCurrent().female || []).indexOf(email) !== -1;
}
function face(email, cls) {
  const i = Math.max(0, (getSquadCurrent().members || []).indexOf(email)) % PIC.who.length;
  return img(PIC.who[i][isFemale(email) ? 1 : 0], cls || 'ts-face');
}
function section(title) {
  const c = el('section', 'ts-sec');
  if (title) c.appendChild(el('h3', 'ts-h', title));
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
/* اختيار واحد على شكل شرائح بدل القوايم */
function chipPick(items, value) {
  const box = el('div', 'ts-picks');
  const state = { value: value, el: box };
  items.forEach(function (it) {
    const b = btn('ts-pick' + (it[0] === value ? ' on' : ''), '', function () {
      state.value = it[0];
      box.querySelectorAll('button').forEach(function (x) { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); });
      b.classList.add('on'); b.setAttribute('aria-pressed', 'true');
    });
    b.setAttribute('aria-pressed', String(it[0] === value));
    if (it[2]) b.appendChild(it[2]);
    b.appendChild(el('span', '', it[1]));
    box.appendChild(b);
  });
  return state;
}
function ring(value, label, text) {
  const NS = 'http://www.w3.org/2000/svg';
  const w = el('div', 'ts-ring');
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 80 80');
  const R = 34, C = 2 * Math.PI * R;
  ['bg', 'fg'].forEach(function (k) {
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('cx', '40'); c.setAttribute('cy', '40'); c.setAttribute('r', String(R)); c.setAttribute('class', k);
    if (k === 'fg') { c.setAttribute('stroke-dasharray', String(C)); c.setAttribute('stroke-dashoffset', String(C * (1 - Math.max(0, Math.min(1, value || 0))))); if (!value) c.style.opacity = '0'; }
    svg.appendChild(c);
  });
  const mid = el('b', '', value === null ? '—' : text);
  mid.dir = 'ltr';
  w.append(svg, mid, el('span', '', label));
  return w;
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
  const root = el('div', 'ts');
  pane.appendChild(root);

  const chips = el('div', 'store-pchips ts-periods');
  [['week', L('هذا الأسبوع', 'This week')], ['last', L('الأسبوع الماضي', 'Last week')], ['28', L('28 يومًا', '28 days')], ['season', L('الموسم', 'Season')]].forEach(function (p) {
    const c = btn(period === p[0] ? 'on' : '', p[1], function () { period = p[0]; renderSquad(); });
    c.setAttribute('aria-pressed', String(period === p[0]));
    chips.appendChild(c);
  });
  root.appendChild(chips);

  const mine = rows.filter(function (r) { return r.email === me; })[0];
  const leader = rows[0] && rows[0].score !== null ? rows[0] : null;
  const hero = el('div', 'pts-hero ts-hero');
  hero.appendChild(img((mine ? isFemale(me) : leader && isFemale(leader.email)) ? 'pts-hero-f' : 'pts-hero'));
  if (mine) {
    hero.appendChild(el('b', '', mine.score === null ? L('ابدأ أول جلسة', 'Start a session') : mine.score + L(' نقطة', ' points')));
    hero.appendChild(el('small', '', mine.rank ? L('ترتيبك ' + mine.rank + ' من ' + rows.length, 'You are #' + mine.rank + ' of ' + rows.length) : L('لا توجد جلسات محسوبة بعد', 'No counted sessions yet')));
  } else {
    hero.appendChild(el('b', '', leader ? name(leader.email) : L('لا توجد نقاط بعد', 'No points yet')));
    hero.appendChild(el('small', '', leader ? L('المتصدّر · ' + leader.score + ' نقطة', 'Leading · ' + leader.score + ' points') : ''));
  }
  root.appendChild(hero);

  const avg = function (k) {
    const v = rows.map(function (r) { return r[k]; }).filter(function (x) { return x !== null; });
    return v.length ? v.reduce(function (a, b) { return a + b; }, 0) / v.length : null;
  };
  const src = mine || { att: avg('att'), plan: avg('plan'), imp: avg('imp'), gain: avg('gain') };
  const rings = el('div', 'ts-rings');
  const pct = function (v) { return Math.round((v || 0) * 100) + '%'; };
  rings.append(
    ring(src.att, L('الحضور', 'Attendance'), pct(src.att)),
    ring(src.plan, L('الخطة', 'Plan'), pct(src.plan)),
    ring(src.imp, L('التحسّن', 'Improvement'), (src.gain > 0 ? '+' : '') + Math.round((src.gain || 0) * 1000) / 10 + '%'));
  if (!mine) root.appendChild(el('p', 'ts-note ts-center', L('متوسط الفريق', 'Team average')));
  root.appendChild(rings);
  root.appendChild(scoreCharts({ ctx: ctx, me: me, lead: sqIsLead(sq), rows: rows, L: L, rtl: L('ع', 'e') === 'ع', name: name, face: face }));

  if (mine) {
    const got = badgesFor(ctx, mine, rows);
    const sec = section(L('أوسمتك', 'Your badges'));
    const strip = el('div', 'ts-medals');
    Object.keys(BADGES).sort(function (a, b) { return (got.indexOf(b) !== -1) - (got.indexOf(a) !== -1); }).forEach(function (k) {
      const has = got.indexOf(k) !== -1;
      const m = el('div', 'ts-medal' + (has ? ' on' : ''));
      const disc = el('span');
      disc.appendChild(img(BADGES[k][isFemale(me) ? 3 : 2]));
      m.append(disc, el('small', '', L(BADGES[k][0], BADGES[k][1])));
      m.title = has ? L('حصلت عليه', 'Earned') : L('لم تحصل عليه بعد', 'Not earned yet');
      strip.appendChild(m);
    });
    sec.appendChild(strip);
    root.appendChild(sec);
  }

  let prevRank = null;
  if (period === 'week') {
    prevRank = {};
    const p = periodRange('last', todayStamp);
    scoreBoard(ctx, p.from, p.to).forEach(function (r) { prevRank[r.email] = r.rank; });
  }
  const move = function (r) {
    const d = prevRank && r.rank && prevRank[r.email] ? prevRank[r.email] - r.rank : 0;
    return d ? el('i', 'ts-move ' + (d > 0 ? 'up' : 'down'), (d > 0 ? '▲' : '▼') + Math.abs(d)) : null;
  };
  const board = section(L('الترتيب', 'Ranking'));
  if (!rows.length) board.appendChild(el('p', 'ts-note', L('لا يوجد لاعبون في الفريق بعد.', 'No players yet.')));
  const top = rows.filter(function (r) { return r.score !== null; }).slice(0, 3);
  if (top.length === 3) {
    const podium = el('div', 'ts-podium');
    [1, 0, 2].forEach(function (i) {
      const r = top[i];
      const col = el('div', 'ts-pod p' + (i + 1) + (r.email === me ? ' mine' : ''));
      const av = el('span', 'ts-av');
      av.append(face(r.email), el('i', '', String(r.rank)));
      const step = el('div', 'ts-step');
      step.appendChild(el('em', '', String(r.score)));
      const mv = move(r);
      if (mv) step.appendChild(mv);
      col.append(av, el('b', '', name(r.email)), step);
      podium.appendChild(col);
    });
    board.appendChild(podium);
  }
  rows.slice(top.length === 3 ? 3 : 0).forEach(function (r) {
    const row = el('div', 'sq-grow ts-row' + (r.email === me ? ' mine' : ''));
    const text = el('span', 'ts-text');
    const nm = el('b', '', (r.rank ? r.rank + '. ' : '') + name(r.email));
    const mv = move(r);
    if (mv) nm.appendChild(mv);
    const minis = el('span', 'ts-minis');
    badgesFor(ctx, r, rows).forEach(function (k) {
      const i = img(BADGES[k][isFemale(r.email) ? 3 : 2]);
      i.alt = i.title = L(BADGES[k][0], BADGES[k][1]);
      minis.appendChild(i);
    });
    text.append(nm, minis);
    row.append(face(r.email), text, el('em', '', r.score === null ? '—' : String(r.score)));
    board.appendChild(row);
  });
  const w = scoreSettings(sq).w;
  const how = el('details', 'ts-how');
  how.appendChild(el('summary', '', L('كيف تُحسب النقاط؟', 'How is the score worked out?')));
  how.appendChild(el('p', 'ts-note', L(
    'الدرجة من 100: الحضور ' + w.att + '، والالتزام بالخطة ' + w.plan + '، والتحسّن ' + w.imp + ' (مقارنةً بمستوى اللاعب نفسه خلال 28 يومًا)، ثم نقاط المدرب. الغياب بعذر لا يُحتسب، ولا يدخل الوزن ولا أي بيانات صحية.',
    'Score out of 100: attendance ' + w.att + ', plan ' + w.plan + ', improvement ' + w.imp + ' (against your own level over 28 days), plus coach points. Excused absences are skipped; weight and health data never count.')));
  board.appendChild(how);
  root.appendChild(board);

  renderChallenges(root, ctx);
  renderAwards(root, range, name);
  if (sqIsLead(sq)) renderCoachBar(root, ctx, name);
}

function renderChallenges(root, ctx) {
  const sq = ctx.sq;
  const list = Array.isArray(sq.challenges) ? sq.challenges : [];
  const lead = sqIsLead(sq);
  if (!list.length) return;
  const box = section(L('تحديات المجموعات', 'Group challenges'));
  list.slice().reverse().forEach(function (ch) {
    const c = el('article', 'ts-chal');
    const ended = ch.to < todayStamp;
    const left = Math.round((new Date(ch.to + 'T12:00:00') - new Date(todayStamp + 'T12:00:00')) / 86400000);
    const metric = METRICS.filter(function (m) { return m[0] === ch.metric; })[0] || METRICS[0];
    const banner = el('div', 'ts-banner');
    banner.appendChild(img(PIC.chal[metric[0]]));
    banner.appendChild(el('span', 'ts-pill', ch.from > todayStamp ? L('يبدأ قريبًا', 'Starts soon') : (ended ? L('انتهى', 'Finished') : (left ? L('باقي ' + left + ' يوم', left + ' days left') : L('آخر يوم', 'Last day')))));
    banner.append(el('b', '', ch.name), el('small', '', L(metric[1], metric[2])));
    c.appendChild(banner);
    const res = challengeBoard(ctx, ch);
    const max = Math.max.apply(null, res.map(function (r) { return r.value; }).concat([1]));
    res.forEach(function (r, i) {
      const first = i === 0 && r.value > 0 && !(res[1] && res[1].value === r.value);
      const line = el('div', 'ts-side' + (first ? ' first' : '') + ((r.group.members || []).indexOf(sqMe()) !== -1 ? ' mine' : ''));
      const faces = el('span', 'ts-stack');
      (r.group.members || []).slice(0, 3).forEach(function (e) { faces.appendChild(face(e)); });
      const mid = el('span', 'ts-text');
      const bar = el('i');
      bar.style.width = Math.round(r.value / max * 100) + '%';
      const track = el('span', 'ts-bar');
      track.appendChild(bar);
      mid.append(el('b', '', r.group.name + (first ? (ended ? L(' · الفائز', ' · Winner') : L(' · متقدّم', ' · Ahead')) : '')), track);
      line.append(faces, mid, el('em', '', String(r.value)));
      c.appendChild(line);
    });
    if (lead) c.appendChild(btn('ts-quiet', L('إنهاء وحذف', 'End and delete'), function () {
      if (window.confirm(L('هل تحذف هذا التحدي؟', 'Delete this challenge?'))) save({ challenges: list.filter(function (x) { return x.id !== ch.id; }) });
    }));
    box.appendChild(c);
  });
  root.appendChild(box);
}

function renderAwards(root, range, name) {
  const sq = getSquadCurrent();
  const lead = sqIsLead(sq);
  const s = scoreSettings(sq);
  const shown = s.awards.filter(function (a) { return a.date >= range.from && a.date <= range.to; }).slice().reverse().slice(0, 6);
  if (!shown.length) return;
  const box = section(L('نقاط المدرب', 'Coach points'));
  shown.forEach(function (a) {
    const row = el('div', 'sq-grow ts-row');
    const text = el('span', 'ts-text');
    text.append(el('b', '', name(a.email)), el('small', '', a.reason || L('نقاط من المدرب', 'From the coach')));
    const val = el('em', 'ts-plus' + (a.points < 0 ? ' minus' : ''), (a.points > 0 ? '+' : '') + a.points);
    val.dir = 'ltr';
    row.append(face(a.email), text, val);
    if (lead) row.appendChild(btn('ts-quiet', L('تراجع', 'Undo'), function () { saveScore({ awards: s.awards.filter(function (x) { return x.id !== a.id; }) }); }));
    box.appendChild(row);
  });
  root.appendChild(box);
}

function renderCoachBar(root, ctx, name) {
  const sq = ctx.sq;
  const bar = section(L('أدوات المدرب', 'Coach tools'));
  const toggle = function (k) { openForm = openForm === k ? '' : k; renderSquad(); };
  const two = el('div', 'ts-actions');
  two.append(
    btn('ts-main', L('+ أضف نقاط', '+ Add points'), function () { toggle('award'); }),
    btn('ts-second', L('+ تحدٍّ جديد', '+ New challenge'), function () { toggle('chal'); }));
  bar.appendChild(two);
  bar.appendChild(btn('ts-quiet ts-wide', L('ما الذي يُحتسب؟', 'What counts?'), function () { toggle('rules'); }));
  const form = el('div', 'ts-form');
  if (openForm === 'award') awardForm(form, sq, name);
  else if (openForm === 'chal') challengeForm(form, sq);
  else if (openForm === 'rules') rulesForm(form, sq, name);
  if (form.childNodes.length) bar.appendChild(form);
  root.appendChild(bar);
}

function awardForm(form, sq, name) {
  const s = scoreSettings(sq);
  if (!(sq.members || []).length) return;
  form.appendChild(el('h4', '', L('اللاعب', 'Player')));
  const who = chipPick(sq.members.map(function (e) { return [e, name(e), face(e)]; }), sq.members[0]);
  form.appendChild(who.el);
  form.appendChild(el('h4', '', L('النقاط', 'Points')));
  const pts = chipPick([1, 2, 3, 5, 10, -1, -2, -5].map(function (n) { return [n, (n > 0 ? '+' : '') + n]; }), 2);
  pts.el.classList.add('nums');
  form.appendChild(pts.el);
  const why = input('text', '', L('السبب (يظهر للفريق كله)', 'Reason (the whole team sees it)'));
  form.appendChild(why);
  form.appendChild(btn('ts-main', L('حفظ النقاط', 'Save points'), function () {
    openForm = '';
    saveScore({ awards: s.awards.concat([{ id: 'a' + Date.now().toString(36), email: who.value, points: Number(pts.value), reason: why.value.trim().slice(0, 80), date: todayStamp, by: sqMe() }]).slice(-200) });
  }));
}

function challengeForm(form, sq) {
  const groups = Array.isArray(sq.groups) ? sq.groups : [];
  const list = Array.isArray(sq.challenges) ? sq.challenges : [];
  if (groups.length < 2) {
    form.appendChild(el('p', 'ts-note', L('أنشئ مجموعتين على الأقل من تبويب «المجموعات» لتبدأ تحديًا.', 'Create at least two groups in the Groups tab to start a challenge.')));
    return;
  }
  const nm = input('text', '', L('اسم التحدي (مثلاً: تحدي الالتزام)', 'Challenge name'));
  form.appendChild(nm);
  form.appendChild(el('h4', '', L('ما الذي يُحتسب؟', 'What counts?')));
  const metric = chipPick(METRICS.map(function (m) { return [m[0], L(m[1], m[2])]; }), 'points');
  form.appendChild(metric.el);
  const from = input('date', todayStamp);
  const to = input('date', addDays(weekStart(todayStamp), 13));
  const dates = el('div', 'ts-actions');
  dates.append(field(L('من', 'From'), from), field(L('إلى', 'To'), to));
  form.appendChild(dates);
  const picks = groups.map(function (g) {
    const cb = input('checkbox'); cb.checked = true; cb.value = g.id;
    const l = el('label', 'sq-pick-row'); l.append(cb, el('span', '', g.name));
    form.appendChild(l);
    return cb;
  });
  form.appendChild(btn('ts-main', L('ابدأ التحدي', 'Start challenge'), function () {
    const ids = picks.filter(function (c) { return c.checked; }).map(function (c) { return c.value; });
    if (!nm.value.trim() || ids.length < 2 || !from.value || to.value < from.value) {
      document.getElementById('squad-msg').textContent = L('اكتب اسمًا، واختر مجموعتين على الأقل، وتاريخين صحيحين.', 'Enter a name, pick two groups and valid dates.');
      return;
    }
    openForm = '';
    save({ challenges: list.concat([{ id: 'ch' + Date.now().toString(36), name: nm.value.trim().slice(0, 60), metric: metric.value, from: from.value, to: to.value, groups: ids }]).slice(-12) });
  }));
}

function rulesForm(form, sq, name) {
  const s = scoreSettings(sq);
  const weights = [['att', L('وزن الحضور', 'Attendance weight')], ['plan', L('وزن الالتزام بالخطة', 'Plan weight')], ['imp', L('وزن التحسّن', 'Improvement weight')]].map(function (k) {
    const i = input('number', s.w[k[0]]); i.min = '0'; i.max = '100';
    form.appendChild(field(k[1], i));
    return [k[0], i];
  });
  const check = function (on, text) {
    const cb = input('checkbox'); cb.checked = on;
    const l = el('label', 'sq-pick-row'); l.append(cb, el('span', '', text));
    form.appendChild(l);
    return cb;
  };
  const self = check(s.selfLog, L('احتساب الحضور الذي يسجّله اللاعب بنفسه', 'Count attendance the player logs'));
  const tests = (sq.tests || []).map(function (tt) {
    const health = isHealthTest(tt);
    const cb = check(!health && s.excluded.indexOf(tt.id) === -1, sqTestName(tt) + (health ? L(' (قياس صحي، لا يُحتسب)', ' (health measure, never counted)') : ''));
    cb.disabled = health;
    return { id: tt.id, cb: cb, health: health };
  });
  form.appendChild(el('h4', '', L('لاعبات الفريق (لتظهر صورة البنت)', 'Female players (female picture)')));
  const girls = (sq.members || []).map(function (e) { return { e: e, cb: check((sq.female || []).indexOf(e) !== -1, name(e)) }; });
  form.appendChild(btn('ts-main', L('احفظ', 'Save'), function () {
    const w = {};
    weights.forEach(function (x) { w[x[0]] = Math.max(0, Math.min(100, Number(x[1].value) || 0)); });
    openForm = '';
    save({
      female: girls.filter(function (g) { return g.cb.checked; }).map(function (g) { return g.e; }),
      score: { w: w, selfLog: self.checked, excluded: tests.filter(function (t) { return !t.health && !t.cb.checked; }).map(function (t) { return t.id; }), awards: s.awards }
    });
  }));
}
