/*
 * «ملف العميل» عند المدرب (التصميم المعتمد 287 و288).
 * خلاصة قبل شاشة البناء: الصورة، ثلاثة أرقام، تنبيه الأمان، ثم الأقسام.
 * شاشة البناء نفسها كما هي. مابتستوردش من app.js: اللي محتاجاه بيوصلها من initClientFile().
 */
import { dateStamp, todayStamp, planAddDays } from './shapes.js?v=1';

let getDoc, doc, db, sqL, fill, t, coachScreen, goalName, getBasics, getWeek, dayCount, fetchReports;
let current = '';

export function initClientFile(deps) {
  ({ getDoc, doc, db, sqL, fill, t, coachScreen, goalName, getBasics, getWeek, dayCount, fetchReports } = deps);
  const title = document.getElementById('coach-title');
  if (!coachScreen || !title) return;
  const view = document.createElement('div');
  view.id = 'client-file';
  title.after(view);
  /* الرجوع من البناء يعود إلى الملف أولًا */
  document.getElementById('back-btn').addEventListener('click', function (e) {
    if (!coachScreen.classList.contains('cf-build')) return;
    e.stopImmediatePropagation();
    showFile();
  }, true);
}

export function leaveClientFile() {
  current = '';
  if (coachScreen) coachScreen.classList.remove('cf-file', 'cf-build', 'bv-simple');
  document.dispatchEvent(new Event('adam-builder-paint'));
}

function showFile() {
  coachScreen.classList.remove('cf-build', 'bv-simple');
  coachScreen.classList.add('cf-file');
  window.scrollTo(0, 0);
}

function build(tabId) {
  coachScreen.classList.remove('cf-file');
  coachScreen.classList.add('cf-build');
  const tab = tabId && document.getElementById(tabId);
  if (tab) tab.click();
  /* التمرين والأكل والتأهيل تفتح بالعرض المبسط (289 إلى 291) */
  coachScreen.classList.toggle('bv-simple', ['', 'tab-training', 'tab-nutrition', 'tab-rehab'].indexOf(tabId) !== -1);
  document.dispatchEvent(new Event('adam-builder-paint'));
  window.scrollTo(0, 0);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

const press = function (id) { const b = document.getElementById(id); if (b) b.click(); };

/* يُستدعى أول ما تُفتح شاشة العميل، قبل وصول البيانات */
export function openClientFile(email, name) {
  const view = document.getElementById('client-file');
  if (!view) return;
  current = email;
  view.innerHTML = '';
  view.appendChild(el('h2', '', fill('cf_title', { name: name })));
  showFile();
}

export async function fillClientFile(email, name) {
  const view = document.getElementById('client-file');
  if (!view || current !== email) return;
  const basics = getBasics() || {};
  const week = getWeek() || [];
  const planned = week.filter(function (d) { return d && dayCount(d) > 0; }).length;
  const female = basics.gender === 'f' || basics.gender === 'female';
  coachScreen.dataset.clientGender = female ? 'f' : 'm';

  const read = function (path) {
    return getDoc(doc(db, path, email)).then(function (s) { return s.exists() ? s.data() : {}; }).catch(function () { return {}; });
  };
  const parts = await Promise.all([read('inbody'), read('progress'), read('checkins'),
    fetchReports().then(function (s) { return s.docs.map(function (d) { return d.data(); }); }).catch(function () { return []; })]);
  if (current !== email) return;
  const inbody = (Array.isArray(parts[0].entries) ? parts[0].entries.slice() : []).sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); })[0] || {};
  const history = Array.isArray(parts[1].history) ? parts[1].history : [];
  const since = dateStamp(planAddDays(todayStamp, -27));
  const trained = history.filter(function (d) { return d >= since && d <= todayStamp; }).length;

  view.innerHTML = '';
  view.appendChild(el('h2', '', fill('cf_title', { name: name })));
  const goals = Array.isArray(basics.goals) && basics.goals.length ? basics.goals : (basics.goal ? [basics.goal] : []);
  const goalText = goals.map(function (g) { const n = goalName(g); return n && n !== 'goal_' + g ? n : g; }).join(' · ');
  view.appendChild(el('p', 'cf-sub', [goalText, planned ? fill('cf_days', { n: planned }) : ''].filter(Boolean).join(' · ')));

  const hero = el('img', 'cf-hero');
  hero.src = 'assets/c/cf-hero-' + (female ? 'f' : 'm') + '.webp';
  hero.alt = '';
  view.appendChild(hero);

  const weight = Number(inbody.weight) || Number(basics.weight) || 0;
  const fat = Number(inbody.bodyFat) || 0;
  const tiles = el('div', 'sq-tiles');
  [[weight ? String(weight) : '—', t('cf_kg')], [fat ? fat + '%' : '—', t('cf_fat')],
    [planned ? Math.min(100, Math.round(100 * trained / (planned * 4))) + '%' : '—', t('cf_adh')]].forEach(function (c) {
    const cell = el('div');
    cell.append(el('b', '', c[0]), el('span', '', c[1]));
    tiles.appendChild(cell);
  });
  view.appendChild(tiles);

  /* تنبيه الأمان: أحدث بلاغ إصابة لم يُراجع، ثم ألم التقييم اليومي 4 فأكثر */
  const report = parts[3].filter(function (r) { return r.clientEmail === email && (r.status || 'requested') === 'requested'; })
    .sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); })[0];
  const pains = parts[2].plus && Array.isArray(parts[2].plus.pain) ? parts[2].plus.pain : [];
  const pain = pains.length ? pains[pains.length - 1] : null;
  const rehabMap = parts[1].rehabPain || {};
  const rehabDay = Object.keys(rehabMap).filter(function (d) { return d >= dateStamp(planAddDays(todayStamp, -6)); }).sort().pop();
  const rehabPain = rehabDay && Number(rehabMap[rehabDay]) >= 4 ? { level: rehabMap[rehabDay], date: rehabDay } : null;
  const recentPain = pain && Number(pain.level) >= 4 && (!pain.date || pain.date >= dateStamp(planAddDays(todayStamp, -6))) ? pain : null;
  let alert = null;
  if (report) alert = { head: t('cf_report'), sub: String(report.description || report.note || '').slice(0, 80), tab: 'tab-injuries' };
  else if (rehabPain) alert = { head: fill('cf_pain', { n: rehabPain.level }), sub: rehabPain.date, tab: 'tab-rehab' };
  else if (recentPain) alert = { head: fill('cf_pain', { n: recentPain.level }), sub: recentPain.date || '', tab: 'tab-injuries' };
  else if (basics.painFlag && basics.painNote) alert = { head: t('cf_note'), sub: String(basics.painNote).slice(0, 80), tab: 'tab-injuries' };
  if (alert) {
    view.appendChild(el('h4', '', t('cf_safety')));
    const row = el('button', 'sq-grow first');
    row.type = 'button';
    const pic = el('img');
    pic.src = 'assets/c/sup-0.webp';
    pic.alt = '';
    const text = el('span');
    text.append(el('b', '', alert.head), el('small', '', alert.sub));
    row.append(pic, text);
    row.addEventListener('click', function () { build(alert.tab); });
    view.appendChild(row);
  }

  /* استمارة الأمان الطبي (ADAM+، شاشة 261) */
  const parq = parts[2].plus && parts[2].plus.parq;
  if (parq && Array.isArray(parq.a)) {
    const en = document.documentElement.lang === 'en';
    const Q = en ? ['Heart problem', 'Chest pain on exertion', 'Fainted in the last 12 months', 'Blood pressure or diabetes medicine'] : ['مشكلة في القلب', 'ألم في الصدر مع المجهود', 'إغماء في آخر 12 شهرًا', 'دواء للضغط أو السكر'];
    const yes = parq.a.map(function (v, i) { return v === 1 ? Q[i] : ''; }).filter(Boolean);
    const line = el('p', 'cf-sub cf-parq' + (yes.length ? ' warn' : ''), (en ? 'Medical safety form: ' : 'استمارة الأمان الطبي: ') + (yes.length ? yes.join(en ? ', ' : '، ') + (en ? '. Needs a doctor’s approval.' : '. يلزم موافقة الطبيب.') : (en ? 'no warnings.' : 'لا توجد تحذيرات.')) + (parq.at ? ' (' + parq.at + ')' : ''));
    view.appendChild(line);
  }

  const chips = el('div', 'store-pchips cf-chips');
  const shown = function (id) { const b = document.getElementById(id); return b && !b.classList.contains('hidden'); };
  [['tab-training', t('cf_train'), function () { build('tab-training'); }],
    ['tab-nutrition', t('cf_food'), function () { build('tab-nutrition'); }],
    ['tab-rehab', t('cf_rehab'), function () { build('tab-rehab'); }],
    ['tab-physio', t('cf_physio'), function () { build('tab-physio'); }],
    ['open-progress-coach-btn', t('cf_measures'), function () { press('open-progress-coach-btn'); }],
    ['open-chat-coach-btn', t('cf_chat'), function () { press('open-chat-coach-btn'); }]].forEach(function (c, i) {
    if (!shown(c[0])) return;
    const chip = el('button', '', c[1]);
    chip.type = 'button';
    if (!chips.children.length) chip.className = 'on';
    chip.addEventListener('click', c[2]);
    chips.appendChild(chip);
  });
  view.appendChild(chips);

  const acts = el('div', 'sq-rep-acts');
  const main = el('button', 'main', t('cf_build'));
  main.type = 'button';
  main.addEventListener('click', function () { build(''); });
  const msg = el('button', 'secondary', t('cf_message'));
  msg.type = 'button';
  msg.addEventListener('click', function () { press('open-chat-coach-btn'); });
  acts.append(main, msg);
  view.appendChild(acts);
}
