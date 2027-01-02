/*
 * شاشات البناء المبسطة للمدرب (التصميم المعتمد 289 و290 و291).
 * تعرض اليوم أو المرحلة الحالية كصفوف، وتستعمل أزرار المحرّر نفسه للإضافة والإرسال.
 * المحرّر الكامل يبقى بضغطة. مابتستوردش من app.js: اللي محتاجاه بيوصلها من initBuilderView().
 */
import { SECTION_KEYS, MEAL_KEYS, itemMacros, dayTotals } from './shapes.js?v=3';
import { foodArt } from '../food-art.js?v=3';

let t, fill, coachScreen, dayNames, getName, getWeek, getDay, setDay, getNutrition, getNutDay, setNutDay, getRehab, thumbSrc, exerciseName, foodName, foodById, bodyPartName;

let allDays = false;
let meal = 'breakfast';
let phase = -1;
let shownFor = null;

export function initBuilderView(deps) {
  ({ t, fill, coachScreen, dayNames, getName, getWeek, getDay, setDay, getNutrition, getNutDay, setNutDay, getRehab, thumbSrc, exerciseName, foodName, foodById, bodyPartName } = deps);
  if (!coachScreen) return;
  [['training-panel', 'bv-train'], ['nutrition-panel', 'bv-food'], ['rehab-panel', 'bv-rehab']].forEach(function (p) {
    const panel = document.getElementById(p[0]);
    if (!panel) return;
    const box = document.createElement('div');
    box.id = p[1];
    box.className = 'bv';
    panel.prepend(box);
  });
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.id = 'bv-toggle';
  toggle.addEventListener('click', function () {
    coachScreen.classList.toggle('bv-simple');
    paintBuilderView();
  });
  coachScreen.appendChild(toggle);
  document.addEventListener('adam-builder-paint', paintBuilderView);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}
const sendLabel = function () { return t(coachScreen.dataset.clientGender === 'f' ? 'bv_send_f' : 'bv_send'); };
const press = function (id) { const b = document.getElementById(id); if (b) b.click(); };

/* يفتح المحرّر الكامل عند عنصر معين */
function advanced(targetId) {
  coachScreen.classList.remove('bv-simple');
  paintBuilderView();
  let target = targetId && document.getElementById(targetId);
  /* القايمة المستبدلة بالصور: نروح لزرارها */
  if (target && target.classList.contains('pp-native')) target = target.nextElementSibling;
  if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function head(box, title, sub) {
  box.innerHTML = '';
  box.appendChild(el('h2', '', title));
  box.appendChild(el('p', 'cf-sub', sub));
}

function chips(box, items, current, pick) {
  const bar = el('div', 'store-pchips bv-chips');
  items.forEach(function (it) {
    const chip = el('button', it[0] === current ? 'on' : '', it[1]);
    chip.type = 'button';
    chip.setAttribute('aria-pressed', String(it[0] === current));
    chip.addEventListener('click', function () { pick(it[0]); });
    bar.appendChild(chip);
  });
  box.appendChild(bar);
}

function row(box, picNode, title, sub, end, open) {
  const item = el('button', 'sq-grow');
  item.type = 'button';
  const text = el('span');
  text.append(el('b', '', title), el('small', '', sub));
  if (picNode) item.appendChild(picNode);
  item.append(text, el('em', '', end || ''));
  item.addEventListener('click', open);
  box.appendChild(item);
}

function img(src) {
  const pic = el('img');
  pic.src = src;
  pic.alt = '';
  return pic;
}

function addRow(box, title, sub, open) {
  const add = el('button', 'bv-add');
  add.type = 'button';
  add.append(el('b', '', title), el('small', '', sub || ''));
  add.addEventListener('click', open);
  box.appendChild(add);
}

function actions(box, list) {
  const acts = el('div', 'sq-rep-acts');
  list.forEach(function (a) {
    const b = el('button', a[1], a[0]);
    b.type = 'button';
    b.addEventListener('click', a[2]);
    acts.appendChild(b);
  });
  box.appendChild(acts);
}

function exList(box, exercises, open) {
  exercises.forEach(function (ex) {
    const src = thumbSrc(ex);
    const sub = [(ex.sets || 3) + ' × ' + (ex.reps || ''), ex.rest ? t('bv_rest') + ' ' + ex.rest : ''].filter(Boolean).join(' · ');
    row(box, img(src || 'assets/c/me-avatar.webp'), exerciseName(ex), sub, ex.load || '', open);
  });
}

function train() {
  const box = document.getElementById('bv-train');
  const week = getWeek();
  const index = getDay();
  if (!box || !week || !week[index]) return;
  const count = function (d) { return SECTION_KEYS.reduce(function (s, k) { return s + ((d.sections && d.sections[k]) || []).length; }, 0); };
  const training = week.filter(function (d) { return count(d) > 0; }).length;
  head(box, t('bv_train_title'), [getName(), training ? fill('cf_days', { n: training }) : ''].filter(Boolean).join(' · '));

  const items = [];
  week.forEach(function (d, i) { if (allDays || i === index || count(d) > 0) items.push([i, dayNames()[i]]); });
  if (!allDays && items.length < 7) items.push(['+', '+']);
  chips(box, items, index, function (key) {
    if (key === '+') { allDays = true; train(); return; }
    setDay(key);
  });

  const day = week[index];
  const list = [];
  SECTION_KEYS.forEach(function (k) { ((day.sections && day.sections[k]) || []).forEach(function (ex) { list.push(ex); }); });
  if (day.rest) box.appendChild(el('p', 'hint-text', t('rest_day')));
  exList(box, list, function () { advanced('coach-sections'); });
  addRow(box, t('bv_add_ex'), t('bv_add_ex_sub'), function () { press('open-library-btn'); });
  addRow(box, t('bv_all_ex'), t('bv_all_ex_sub'), function () { press('open-library-all-btn'); });

  const sets = list.reduce(function (s, ex) { return s + (Number(ex.sets) || 3); }, 0);
  /* تقدير: كل مجموعة 40 ثانية مع راحتها (90 ثانية إن لم تُحدَّد) */
  const seconds = list.reduce(function (s, ex) {
    const text = String(ex.rest || '');
    const n = parseInt(text.replace(/[٠-٩]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(c); }), 10);
    const rest = !n ? 90 : (/د|m/.test(text) && n <= 10 ? n * 60 : n);
    return s + (Number(ex.sets) || 3) * (40 + rest);
  }, 0);
  const tiles = el('div', 'sq-tiles bv-two');
  [[String(sets), t('bv_sets')], [String(Math.round(seconds / 60)), t('bv_minutes')]].forEach(function (c) {
    const cell = el('div');
    cell.append(el('b', '', c[0]), el('span', '', c[1]));
    tiles.appendChild(cell);
  });
  box.appendChild(tiles);
  actions(box, [[sendLabel(), 'main', function () { press('save-btn'); }],
    [t('bv_template'), 'secondary', function () { advanced(''); press('save-day-template-btn'); const f = document.getElementById('my-template-form'); if (f) f.scrollIntoView({ block: 'center' }); }]]);
}

function food() {
  const box = document.getElementById('bv-food');
  const nutrition = getNutrition();
  if (!box || !nutrition) return;
  const day = nutrition.week[getNutDay()];
  if (!day) return;
  const targets = nutrition.targets || {};
  const totals = dayTotals(day);
  const pick = function (k) { return Math.round(Number(targets[k]) || totals[k] || 0); };
  head(box, t('bv_food_title'), [getName(), fill('bv_kcal', { n: pick('kcal') }), dayNames()[getNutDay()]].filter(Boolean).join(' · '));

  const tiles = el('div', 'sq-tiles');
  [['protein', t('t_protein')], ['carbs', t('t_carbs')], ['fat', t('t_fat')]].forEach(function (c) {
    const cell = el('div');
    cell.append(el('b', '', fill('bv_grams', { n: pick(c[0]) })), el('span', '', c[1]));
    tiles.appendChild(cell);
  });
  box.appendChild(tiles);
  chips(box, MEAL_KEYS.map(function (k) { return [k, t('bv_' + k)]; }), meal, function (k) { meal = k; food(); });

  (day.meals[meal] || []).forEach(function (item) {
    const source = item.foodId ? foodById(item.foodId) : null;
    let pic = null;
    if (source && (source.icon || source.cat)) {
      pic = el('span', 'meal-food-icon has-art bv-art');
      pic.innerHTML = foodArt(source);
    }
    row(box, pic, foodName(item), fill('bv_grams', { n: item.grams }), String(Math.round(itemMacros(item).kcal)), function () { advanced('nut-meals'); });
  });
  addRow(box, t('bv_add_food'), '', function () {
    const target = document.getElementById('target-meal');
    if (target) target.value = meal;
    press('open-food-btn');
  });
  actions(box, [[sendLabel(), 'main', function () { press('save-nutrition-btn'); }]]);
}

function rehab() {
  const box = document.getElementById('bv-rehab');
  const plan = getRehab();
  if (!box || !plan) return;
  const phases = plan.phases || [];
  if (phase < 0 || phase >= phases.length) phase = plan.currentPhase || 0;
  const current = phases[phase];
  const part = plan.bodyPart ? bodyPartName(plan.bodyPart) : '';
  head(box, t('bv_rehab_title'), [getName(), part, phases.length ? fill('bv_phase_of', { n: phase + 1, total: phases.length }) : ''].filter(Boolean).join(' · '));
  if (current) {
    const hero = el('div', 'bv-hero');
    const pic = img('assets/c/rp-a-' + (plan.bodyPart || 'knee') + '.webp');
    pic.addEventListener('error', function () { pic.src = 'assets/c/rp-a-knee.webp'; }, { once: true });
    hero.append(pic, el('b', '', current.name || fill('bv_phase_of', { n: phase + 1, total: phases.length })), el('small', '', current.goal || ''));
    box.appendChild(hero);
    if (phases.length > 1) chips(box, phases.map(function (p, i) { return [i, fill('bv_phase', { n: i + 1 })]; }), phase, function (i) { phase = i; rehab(); });
    exList(box, current.exercises || [], function () { advanced('rehab-phases'); });
    addRow(box, t('bv_add_ex'), t('bv_add_ex_sub'), function () {
      const target = document.getElementById('target-phase');
      if (target) target.value = String(phase);
      press('rehab-library-btn');
    });
  } else {
    addRow(box, t('bv_new_plan'), t('bv_new_plan_sub'), function () { advanced('template-pick'); });
  }
  box.appendChild(el('h4', '', t('bv_pain')));
  const pain = el('div', 'store-pchips bv-chips');
  pain.append(el('span', 'on', t('bv_pain_ok')), el('span', '', t('bv_pain_stop')));
  box.appendChild(pain);
  actions(box, [[sendLabel(), 'main', function () { press('save-rehab-btn'); }]]);
}

export function paintBuilderView() {
  if (!coachScreen) return;
  const toggle = document.getElementById('bv-toggle');
  const built = coachScreen.classList.contains('cf-build');
  if (toggle) {
    toggle.classList.toggle('hidden', !built);
    toggle.textContent = t(coachScreen.classList.contains('bv-simple') ? 'bv_advanced' : 'bv_basic');
  }
  if (!coachScreen.classList.contains('bv-simple')) return;
  /* عميل جديد: نرجع للمرحلة الحالية عنده */
  if (shownFor !== getName()) { shownFor = getName(); phase = -1; allDays = false; meal = 'breakfast'; }
  train();
  food();
  rehab();
}
