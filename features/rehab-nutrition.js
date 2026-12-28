/*
 * التأهيل عند العميل والتغذية ومكتبة الأغذية.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من bindRehabNutrition() (الدوال get*() بترجّع القيمة الحالية من app.js).
 */
import { doc, deleteField } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { FOOD_CATEGORIES } from '../food-library.js';
import { foodArt, foodDetails } from '../food-art.js?v=3';
import { MEAL_KEYS, blankMeals, itemMacros, mealTotals, dayTotals, nutritionDayCount, todayStamp, normalizeNutrition } from './shapes.js?v=2';
import { getDoc } from './db-read.js?v=1';

let sqL, NUTRITION_DOC_LIMIT, setDoc, FOOD_LIBRARY, NUTRITION_PROGRAMS, db, t, fill, DELETE_ICON_SVG, setStatusMessage, days, mealIconSvg, setIconLabel, bodyPartName, coachScreen, foodScreen, guardLibrary, problemText, showScreen, rehabHasContent, piTag, iconSvg, actualSummaryText, defaultActualSets, saveRehabProgress, sectionTint, exerciseSetCount, setsDoneFor, renderBeads, persistSelf, clientStateCard, syncCardCheck, clientExerciseCard, showNutritionDays, renderSuppPlan, fillFoodCatSelect, loadMyFoods, unitName, foodServings, notifyProgramChange, tr, renderNutFoodPrefs, readLang, readCoachNutrition, getNutDay, readCurrentClient, getCoachMessage, getClientRehab, getSelfMode, getRehabSetsDoneToday, getRehabDoneToday, getRehabActualSetsToday, getTargetMeal, getMyFoods, readClientEmail, listCoachClients, setCoachNutrition;

export function bindRehabNutrition(deps) {
  ({ sqL, NUTRITION_DOC_LIMIT, setDoc, FOOD_LIBRARY, NUTRITION_PROGRAMS, db, t, fill, DELETE_ICON_SVG, setStatusMessage, days, mealIconSvg, setIconLabel, bodyPartName, coachScreen, foodScreen, guardLibrary, problemText, showScreen, rehabHasContent, piTag, iconSvg, actualSummaryText, defaultActualSets, saveRehabProgress, sectionTint, exerciseSetCount, setsDoneFor, renderBeads, persistSelf, clientStateCard, syncCardCheck, clientExerciseCard, showNutritionDays, renderSuppPlan, fillFoodCatSelect, loadMyFoods, unitName, foodServings, notifyProgramChange, tr, renderNutFoodPrefs, readLang, readCoachNutrition, getNutDay, readCurrentClient, getCoachMessage, getClientRehab, getSelfMode, getRehabSetsDoneToday, getRehabDoneToday, getRehabActualSetsToday, getTargetMeal, getMyFoods, readClientEmail, listCoachClients, setCoachNutrition } = deps);
}

let clientRehabTitle;
let clientRehabAbout;
let clientRehabPhases;
let nutTotalsBox;
let nutMeals;
export function runRehabNutrition1() {
/* ---------- التأهيل — شاشة العميل (كل المراحل ظاهرة) ---------- */

clientRehabTitle = document.getElementById('client-rehab-title');
clientRehabAbout = document.getElementById('client-rehab-about');
clientRehabPhases = document.getElementById('client-rehab-phases');
/* ---------- شاشة المدرب — التغذية ---------- */

nutTotalsBox = document.getElementById('nut-totals');
nutMeals = document.getElementById('nut-meals');
}

/* مقياس الألم أثناء تمارين التأهيل: 0 إلى 10، قيمة واحدة لليوم في progress/{email} */
let rehabPainToday = { key: '', level: null };
function rehabPainCard() {
  const card = document.createElement('div');
  card.className = 'phase-block rehab-pain';
  const title = document.createElement('div');
  title.className = 'phase-goal';
  title.textContent = sqL('ما أعلى درجة ألم شعرت بها أثناء تمارين اليوم؟ (0 = لا ألم، 10 = أشد ألم)',
    'What was the worst pain during today\'s exercises? (0 = none, 10 = worst)');
  const row = document.createElement('div');
  row.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin-top:8px';
  const note = document.createElement('p');
  note.className = 'or';
  note.textContent = sqL('يراها فريقك. إذا اشتد الألم أو ازداد، فتوقّف وأبلغ أخصائيك.', 'Your team can see this. If pain is strong or getting worse, stop and tell your specialist.');
  const email = readClientEmail();
  const key = email + '|' + todayStamp;
  function paint() {
    Array.prototype.forEach.call(row.children, function (b, i) {
      const on = rehabPainToday.key === key && rehabPainToday.level === i;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.style.cssText = 'min-width:40px;min-height:40px;border-radius:10px;border:1px solid var(--adam-green);cursor:pointer;'
        + (on ? 'background:var(--adam-green);color:#fff' : 'background:transparent;color:inherit');
    });
  }
  for (let i = 0; i <= 10; i++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = String(i);
    b.addEventListener('click', async function () {
      const patch = {}; patch[todayStamp] = i;
      try {
        await setDoc(doc(db, 'progress', email), { rehabPain: patch }, { merge: true });
        rehabPainToday = { key: key, level: i }; paint();
      } catch (error) { note.textContent = problemText(error); }
    });
    row.appendChild(b);
  }
  paint();
  if (rehabPainToday.key !== key) {
    getDoc(doc(db, 'progress', email)).then(function (snap) {
      if (rehabPainToday.key === key) return;
      const v = snap.exists() ? (snap.data().rehabPain || {})[todayStamp] : undefined;
      rehabPainToday = { key: key, level: v === undefined ? null : v }; paint();
    }).catch(function () {});
  }
  card.append(title, row, note);
  return card;
}

export function showClientRehab() {
  if (!rehabHasContent(getClientRehab())) {
    clientRehabTitle.textContent = '';
    clientRehabAbout.classList.add('hidden');
    clientRehabPhases.innerHTML = '';
    const emptyCard = clientStateCard('empty', t('no_rehab_title'), sqL('إن كانت لديك إصابة أو ألم، فأبلغ فريقك وسيجهّزون لك برنامجًا يناسب حالتك.', 'If you have an injury or pain, tell your team and they will set up a program for you.'));
    emptyCard.classList.add('rehab-empty');
    const art = emptyCard.querySelector('.state-art');
    art.className = 'state-art rehab-photo';
    art.innerHTML = '';
    const photo = document.createElement('img');
    photo.src = 'assets/v6/ph/knee-' + (document.body.dataset.adamSex === 'f' ? 'f' : 'm') + '.jpg';
    photo.alt = '';
    art.appendChild(photo);
    const injBtn = document.createElement('button');
    injBtn.type = 'button'; injBtn.className = 'state-action';
    injBtn.textContent = sqL('بلّغ عن إصابة', 'Report an injury');
    injBtn.addEventListener('click', function () { const o = document.getElementById('report-injury-btn'); if (o) o.click(); });
    emptyCard.appendChild(injBtn);
    clientRehabPhases.appendChild(emptyCard);
    return;
  }

  const parts = [];
  if (getClientRehab().bodyPart) parts.push(bodyPartName(getClientRehab().bodyPart));
  if (getClientRehab().injury) parts.push(tr(getClientRehab().injury));
  clientRehabTitle.textContent = parts.join(' — ') || t('tab_rehab');

  if (getClientRehab().about) {
    clientRehabAbout.textContent = tr(getClientRehab().about);
    clientRehabAbout.classList.remove('hidden');
  } else {
    clientRehabAbout.classList.add('hidden');
  }

  clientRehabPhases.innerHTML = '';
  clientRehabPhases.appendChild(rehabPainCard());

  getClientRehab().phases.forEach(function (phase, index) {
    const block = document.createElement('div');
    block.className = 'phase-block';
    if (index === getClientRehab().currentPhase) block.classList.add('current');

    const head = document.createElement('div');
    head.className = 'phase-head';

    const num = document.createElement('div');
    num.className = 'phase-num';
    num.textContent = t('phase') + ' ' + (index + 1) + (phase.name ? ' — ' + tr(phase.name) : '');
    head.appendChild(num);

    if (index === getClientRehab().currentPhase) {
      const tag = document.createElement('span');
      tag.className = 'phase-tag';
      tag.textContent = t('now');
      head.appendChild(tag);
    }

    block.appendChild(head);

    if (phase.goal) {
      const goal = document.createElement('div');
      goal.className = 'phase-goal';
      goal.textContent = tr(phase.goal);
      block.appendChild(goal);
    }

    if (phase.exercises.length) {
      const isCurrentPhase = index === getClientRehab().currentPhase;
      const ul = document.createElement('ul');
      phase.exercises.forEach(function (exercise, exIndex) {
        const rehabExKey = 'p' + index + ':' + exIndex;
        const item = document.createElement('li');
        item.className = 'exc-card';
        item.style.setProperty('--sec', sectionTint('mobility')[0]);
        item.dataset.eq = (exercise.eq || []).join(',');
        item.appendChild(clientExerciseCard(exercise, 'mobility', exIndex + 1));

        if (isCurrentPhase && getRehabDoneToday().indexOf(rehabExKey) !== -1) {
          item.classList.add('done');
        }
        syncCardCheck(item);

        if (isCurrentPhase) {
          const totalSets = exerciseSetCount(exercise) || 1;
          const beadsBox = document.createElement('div');
          beadsBox.className = 'beads';
          item.appendChild(beadsBox);

          function markRehabDone(isDone) {
            item.classList.toggle('done', isDone);
            syncCardCheck(item);
            const pos = getRehabDoneToday().indexOf(rehabExKey);
            if (isDone) {
              if (pos === -1) getRehabDoneToday().push(rehabExKey);
            } else if (pos !== -1) {
              getRehabDoneToday().splice(pos, 1);
            }
          }

          function paintRehabBeads() {
            const n = setsDoneFor(getRehabSetsDoneToday(), rehabExKey, totalSets);
            renderBeads(beadsBox, totalSets, n, function (next) {
              getRehabSetsDoneToday()[rehabExKey] = next;
              markRehabDone(next >= totalSets);
              paintRehabBeads();
              saveRehabProgress();
            }, false);
            markRehabDone(n >= totalSets);
          }

          if (getRehabDoneToday().indexOf(rehabExKey) !== -1 && getRehabSetsDoneToday()[rehabExKey] === undefined) {
            getRehabSetsDoneToday()[rehabExKey] = -1;
          }
          paintRehabBeads();

          item.addEventListener('click', function () {
            const willBeDone = !item.classList.contains('done');
            getRehabSetsDoneToday()[rehabExKey] = willBeDone ? totalSets : 0;
            markRehabDone(willBeDone);
            paintRehabBeads();
            saveRehabProgress();
          });

          const logBtn = document.createElement('button');
          logBtn.type = 'button';
          logBtn.className = 'log-actual-btn';
          const logBtnIcon = document.createElement('span');
          logBtnIcon.className = 'inline-icon';
          logBtnIcon.innerHTML = piTag('log-entry');
          const logBtnLabel = document.createElement('span');
          logBtnLabel.textContent = t('log_actual_btn');
          logBtn.appendChild(logBtnIcon);
          logBtn.appendChild(logBtnLabel);
          const actualSummary = document.createElement('div');
          actualSummary.className = 'actual-summary';
          const actualBox = document.createElement('div');
          actualBox.className = 'per-set-box hidden';

          function refreshActualSummary() {
            const saved = getRehabActualSetsToday()[rehabExKey];
            actualSummary.textContent = (saved && saved.length) ? (t('actual_label') + ': ' + actualSummaryText(saved)) : '';
          }

          function renderActualBox() {
            actualBox.innerHTML = '';
            const rows = (getRehabActualSetsToday()[rehabExKey] && getRehabActualSetsToday()[rehabExKey].length)
              ? getRehabActualSetsToday()[rehabExKey] : defaultActualSets(exercise);
            rows.forEach(function (set, setIndex) {
              const row = document.createElement('div');
              row.className = 'per-set-row';

              const label = document.createElement('span');
              label.className = 'per-set-label';
              label.textContent = (setIndex + 1);
              row.appendChild(label);

              const weightInput = document.createElement('input');
              weightInput.type = 'text';
              weightInput.placeholder = t('per_set_weight');
              weightInput.value = set.weight || '';
              row.appendChild(weightInput);

              const repsInput = document.createElement('input');
              repsInput.type = 'text';
              repsInput.placeholder = t('ex_reps');
              repsInput.value = set.reps || '';
              row.appendChild(repsInput);

              function commit() {
                if (!getRehabActualSetsToday()[rehabExKey]) getRehabActualSetsToday()[rehabExKey] = rows.map(function (r) { return { weight: r.weight || '', reps: r.reps || '' }; });
                getRehabActualSetsToday()[rehabExKey][setIndex] = { weight: weightInput.value.trim(), reps: repsInput.value.trim() };
                saveRehabProgress();
                refreshActualSummary();
              }
              weightInput.addEventListener('change', commit);
              repsInput.addEventListener('change', commit);
              weightInput.addEventListener('click', function (event) { event.stopPropagation(); });
              repsInput.addEventListener('click', function (event) { event.stopPropagation(); });

              actualBox.appendChild(row);
            });
          }

          logBtn.addEventListener('click', function (event) {
            event.stopPropagation();
            if (actualBox.classList.contains('hidden')) {
              renderActualBox();
              actualBox.classList.remove('hidden');
              logBtnLabel.textContent = t('hide_actual_btn');
            } else {
              actualBox.classList.add('hidden');
              logBtnLabel.textContent = t('log_actual_btn');
            }
          });

          actualBox.addEventListener('click', function (event) { event.stopPropagation(); });
          actualSummary.addEventListener('click', function (event) { event.stopPropagation(); });

          refreshActualSummary();
          item.appendChild(logBtn);
          item.appendChild(actualSummary);
          item.appendChild(actualBox);
        }

        ul.appendChild(item);
      });
      block.appendChild(ul);
    } else {
      const empty = document.createElement('div');
      empty.className = 'section-empty';
      empty.textContent = t('section_empty');
      block.appendChild(empty);
    }

    if (phase.criteria) {
      const criteria = document.createElement('div');
      criteria.className = 'phase-goal';
      criteria.appendChild(iconSvg('target', 'ui-icon'));
    criteria.appendChild(document.createTextNode(' ' + tr(phase.criteria)));
      block.appendChild(criteria);
    }

    clientRehabPhases.appendChild(block);
  });
}

/* ============================ التغذية ============================ */

export function mealName(key) {
  return t('meal_' + key);
}

export function foodCategoryName(key) {
  return (FOOD_CATEGORIES[key] && FOOD_CATEGORIES[key][readLang()]) || key;
}

// أيقونة احتياطية للأصناف اللي المدرب بيضيفها بنفسه (مالهاش أيقونة محفوظة)
const FOOD_CATEGORY_ICONS = {
  protein: 'meat', carb: 'bowl', dairy: 'milk', fruit: 'apple', veg: 'salad',
  fat: 'nut', dish: 'bowl', drink: 'cup', supplement: 'pill'
};

export function foodCategoryIcon(key) {
  return FOOD_CATEGORY_ICONS[key] || 'plate';
}

/* عنصر أكل داخل وجبة — بنحفظ قيم الـ100جم وقت الإضافة عشان تعديل
   المكتبة بعدين ميغيّرش خطط قديمة من غير ما تاخد بالك */
export function makeFoodItem(food, grams) {
  return {
    name: food[readLang()] || food.ar || food.en || food.name || '',
    // بنحفظ معرّف الصنف كمان مش الاسم بس، عشان لما العميل يبدّل اللغة
    // يشوف الاسم بلغته هو مش بلغة اللي كتب الوجبة
    foodId: food.id || '',
    grams: Number(grams) || 100,
    c100: Number(food.c) || 0,
    p100: Number(food.p) || 0,
    cb100: Number(food.cb) || 0,
    f100: Number(food.f) || 0
  };
}

/*
 * اسم الصنف المعروض: لو الصنف اتضاف من المكتبة (عنده foodId) بنعرض اسمه
 * بلغة الواجهة الحالية، ولو مش موجود (صنف قديم أو مكتوب بالإيد) بنعرض
 * الاسم المحفوظ زي ما هو
 */
export function foodById(id) {
  if (!id) return null;
  return allFoods().filter(function (f) { return f.id === id; })[0] || null;
}

export function foodDisplayName(item) {
  if (item && item.foodId) {
    const found = foodById(item.foodId);
    if (found) return found[readLang()] || found.ar || found.en || item.name || '';
  }
  return (item && item.name) || '';
}

export function nutritionDescribe(day, index) {
  const count = nutritionDayCount(day);
  const totals = dayTotals(day);
  return {
    hasPlan: count > 0,
    title: days()[index],
    sub: count ? Math.round(totals.kcal) + ' ' + t('t_kcal') : t('no_meals'),
    isRest: false
  };
}

/* ---------- شرايط المجاميع ---------- */

export function renderTotals(box, totals, targets) {
  box.innerHTML = '';

  const rows = [
    { key: 'kcal',    label: t('t_kcal'),    value: totals.kcal,    target: targets.kcal },
    { key: 'protein', label: t('t_protein'), value: totals.protein, target: targets.protein },
    { key: 'carbs',   label: t('t_carbs'),   value: totals.carbs,   target: targets.carbs },
    { key: 'fat',     label: t('t_fat'),     value: totals.fat,     target: targets.fat }
  ];

  rows.forEach(function (row) {
    const cell = document.createElement('div');
    cell.className = 'total-cell';

    const value = document.createElement('div');
    value.className = 'total-value';
    value.textContent = Math.round(row.value);
    cell.appendChild(value);

    if (row.target) {
      const target = document.createElement('div');
      target.className = 'total-target';
      target.textContent = '/ ' + Math.round(row.target);
      cell.appendChild(target);
    }

    const label = document.createElement('div');
    label.className = 'total-label';
    label.textContent = row.label;
    cell.appendChild(label);

    if (row.target) {
      const bar = document.createElement('div');
      bar.className = 'total-bar';
      const fillBar = document.createElement('span');
      const pct = Math.min(100, (row.value / row.target) * 100);
      fillBar.style.width = pct + '%';
      if (row.value > row.target * 1.05) fillBar.classList.add('over');
      bar.appendChild(fillBar);
      cell.appendChild(bar);
    }

    box.appendChild(cell);
  });
}

function setupNutritionCopy() {
  const save = document.getElementById('save-nutrition-btn');
  const box = document.createElement('div');
  box.className = 'add-box';
  const open = document.createElement('button');
  open.type = 'button'; open.className = 'secondary';
  const pick = document.createElement('select');
  pick.className = 'hidden';
  box.append(open, pick);
  save.parentNode.insertBefore(box, save);
  const label = function () { open.textContent = sqL('نسخ وجبات من عميل آخر', 'Copy meals from another client'); };
  label();
  open.addEventListener('click', async function () {
    label();
    if (getSelfMode()) return;
    const list = (await listCoachClients()).filter(function (c) { return c.email !== readCurrentClient(); });
    pick.innerHTML = '';
    pick.add(new Option(sqL('اختر العميل', 'Choose a client'), ''));
    list.forEach(function (c) { pick.add(new Option(c.name, c.email)); });
    pick.classList.remove('hidden');
  });
  pick.addEventListener('change', async function () {
    const from = pick.value, to = readCurrentClient();
    if (!from) return;
    try {
      const snap = await getDoc(doc(db, 'nutrition', from));
      if (readCurrentClient() !== to) return;
      const source = snap.exists() ? normalizeNutrition(snap.data()) : null;
      const has = source && source.week.some(function (d) { return MEAL_KEYS.some(function (k) { return d.meals[k].length; }); });
      if (!has) { setStatusMessage(getCoachMessage(), sqL('لا توجد وجبات في خطة هذا العميل.', 'That client has no meals in their plan.'), 'error'); return; }
      if (!window.confirm(sqL('ستحل هذه الوجبات محل وجبات الأسبوع الحالية. راجع الحساسية والممنوعات قبل الحفظ. هل تتابع؟',
        'These meals will replace the current week. Check allergies and restrictions before saving. Continue?'))) return;
      /* الوجبات فقط: الأهداف والمكملات خاصة بكل عميل */
      const next = readCoachNutrition();
      next.week = JSON.parse(JSON.stringify(source.week));
      setCoachNutrition(next);
      showNutrition();
      pick.classList.add('hidden');
      setStatusMessage(getCoachMessage(), sqL('نُسخت الوجبات. راجعها ثم اضغط حفظ.', 'Meals copied. Review them, then press save.'), 'success');
    } catch (error) { getCoachMessage().textContent = problemText(error); }
  });
}

let tgKcal;
let tgProtein;
let tgCarbs;
let tgFat;
export function runRehabNutrition2() {
tgKcal = document.getElementById('tg-kcal');
tgProtein = document.getElementById('tg-protein');
tgCarbs = document.getElementById('tg-carbs');
tgFat = document.getElementById('tg-fat');
[tgKcal, tgProtein, tgCarbs, tgFat].forEach(function (input) {
  input.addEventListener('input', function () {
    readTargets();
    showNutrition();
  });
});
setupNutritionCopy();
document.getElementById('save-nutrition-btn').addEventListener('click', async function () {
  readTargets();
  if (getSelfMode()) { await persistSelf(true); return; }
  getCoachMessage().textContent = t('saving');
  try {
    /* merge:true بيسيب الحقول القديمة — لو البرنامج اتشال لازم يتحذف فعلاً */
    const nutritionPayload = Object.assign({}, readCoachNutrition());
    /* فحص الحجم قبل الحفظ: حد مستند Firestore ميجا، وبنحفظ بهامش.
       من غير الفحص ده الخطة الكبيرة بتفشل في نص الحفظ برسالة غامضة */
    let nutritionSize = 0;
    try { nutritionSize = new Blob([JSON.stringify(nutritionPayload)]).size; } catch (sizeError) { nutritionSize = 0; }
    if (nutritionSize > NUTRITION_DOC_LIMIT) {
      setStatusMessage(getCoachMessage(), t('nutrition_too_big'), 'error');
      return;
    }
    if (!nutritionPayload.program || !nutritionPayload.program.id) nutritionPayload.program = deleteField();
    await setDoc(doc(db, 'nutrition', readCurrentClient()), nutritionPayload, { merge: true });
    setStatusMessage(getCoachMessage(), t('saved_nutrition'), 'success');
    notifyProgramChange('nutrition', 'nutrition');
  } catch (error) {
    getCoachMessage().textContent = problemText(error);
  }
});
}

export function readTargets() {
  readCoachNutrition().targets.kcal = Number(tgKcal.value) || 0;
  readCoachNutrition().targets.protein = Number(tgProtein.value) || 0;
  readCoachNutrition().targets.carbs = Number(tgCarbs.value) || 0;
  readCoachNutrition().targets.fat = Number(tgFat.value) || 0;
}

export function fillMealPicker() {
  const keep = getTargetMeal().value;
  getTargetMeal().innerHTML = '';
  MEAL_KEYS.forEach(function (key) {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = mealName(key);
    getTargetMeal().appendChild(option);
  });
  getTargetMeal().value = keep || 'breakfast';
  if (!getTargetMeal().value) getTargetMeal().value = 'breakfast';
}

/* ---------- كارت تفاصيل الصنف ---------- */
const FD_TX = {
  ar: { close: 'رجوع', per100: 'لكل 100 جرام', kcal: 'سعرات', protein: 'بروتين', carbs: 'كارب', fat: 'دهون', fiber: 'ألياف', sugar: 'سكر', sodium: 'صوديوم', gi: 'المؤشر الجلايسيمي', vit: 'أهم الفيتامينات والمعادن', serv: 'الحصص البيتية', prep: 'طريقة التحضير', when: 'أنسب وقت للأكل', note: 'هذه الأرقام تقريبية وتختلف حسب الطريقة والمكوّنات. استشر أخصائي التغذية لخطة دقيقة.', g: 'جم', mg: 'ملجم', kc: 'سعرة', unk: '—', swap: 'بدائل بنفس الماكروز', swapHint: 'بدلًا من {g} جم من هذا الصنف، يمكنك تناول كمية من أحد هذه الأصناف فيها {m} نفسه تقريبًا. اضغط على أي بديل لترى تفاصيله.', swapNone: 'لا يوجد بديل قريب في التصنيف نفسه.', swapCal: 'السعرات' },
  en: { close: 'Back', per100: 'per 100 g', kcal: 'Calories', protein: 'Protein', carbs: 'Carbs', fat: 'Fat', fiber: 'Fibre', sugar: 'Sugar', sodium: 'Sodium', gi: 'Glycemic index', vit: 'Key vitamins and minerals', serv: 'Household servings', prep: 'Preparation', when: 'Best time to eat', note: 'These numbers are approximate and vary with method and ingredients. Ask your nutrition specialist for an exact plan.', g: 'g', mg: 'mg', kc: 'kcal', unk: '—', swap: 'Same-macro swaps', swapHint: 'Instead of {g} g of this food, you can eat one of these amounts with about the same {m}. Tap a swap to see its details.', swapNone: 'No close swap in the same category.', swapCal: 'calories' }
};

/* بدائل الأكل بنفس الماكروز: نفس التصنيف، والكمية بتتحسب عشان تطابق الماكرو الأساسي
   للصنف (بروتين/كارب/دهون/سعرات)، وبنرتّب حسب أقرب سعرات. عرض بس — مفيش حفظ. */
function foodSwapKey(food) {
  const cat = food && food.cat;
  if (cat === 'protein' || cat === 'dairy') return 'p';
  if (cat === 'carb' || cat === 'fruit') return 'cb';
  if (cat === 'fat') return 'f';
  return 'c';
}

function foodSwapOptions(food, grams, limit) {
  if (!food || !food.cat) return [];
  const g0 = Number(grams) > 0 ? Number(grams) : 100;
  const key = foodSwapKey(food);
  const target = (Number(food[key]) || 0) * g0 / 100;
  if (!(target > 0)) return [];
  const kcal0 = (Number(food.c) || 0) * g0 / 100;
  const out = [];
  allFoods().forEach(function (f) {
    if (!f || f.id === food.id || f.cat !== food.cat) return;
    const per = Number(f[key]) || 0;
    if (per <= 0) return;
    let gm = Math.round((target / per) * 100 / 5) * 5;
    if (gm < 10 || gm > 600) return;
    const kcal = (Number(f.c) || 0) * gm / 100;
    out.push({ food: f, grams: gm, kcal: kcal, diff: Math.abs(kcal - kcal0) });
  });
  out.sort(function (a, b) { return a.diff - b.diff; });
  return out.slice(0, limit || 5);
}

function closeFoodDetail() {
  const ov = document.getElementById('food-detail');
  if (ov) ov.classList.add('hidden');
  document.body.classList.remove('fd-lock');
}

export function openFoodDetail(food, grams, onAdd) {
  if (!food) return;
  const tx = FD_TX[readLang() === 'en' ? 'en' : 'ar'];
  const en = readLang() === 'en';
  const d = foodDetails(food, en);
  let ov = document.getElementById('food-detail');
  if (!ov) {
    ov = document.createElement('div');
    ov.id = 'food-detail';
    ov.className = 'fd-overlay hidden';
    document.body.appendChild(ov);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeFoodDetail(); });
  }
  const esc = function (x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  const full = String(food[readLang()] || food.ar || food.en || '');
  const par = full.match(/^(.*?)\s*\(([^)]*)\)\s*$/);
  const name = par ? par[1] : full;
  const about = par ? par[2] : foodCategoryName(food.cat);
  const fmt = function (n) { return n == null ? tx.unk : (Math.round(Number(n) * 10) / 10).toString(); };
  const sv = foodServings(food).list || [];
  let h = '<div class="fd-top"><b class="fd-brand">ADAM</b><button type="button" class="fd-back" aria-label="' + esc(tx.close) + '"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"></path></svg></button></div>';
  h += '<div class="fd-body"><h2 class="fd-title">' + esc(name) + '</h2><p class="fd-sub">' + esc(about) + '</p>';
  h += '<div class="fd-photo">' + foodArt(food) + '</div>';
  h += '<div class="fd-grid4">' +
    '<div class="fd-box k"><b>' + fmt(food.c) + '</b><span>' + esc(tx.kcal) + '</span></div>' +
    '<div class="fd-box"><b>' + fmt(food.p) + '</b><span>' + esc(tx.protein) + '</span></div>' +
    '<div class="fd-box"><b>' + fmt(food.cb) + '</b><span>' + esc(tx.carbs) + '</span></div>' +
    '<div class="fd-box"><b>' + fmt(food.f) + '</b><span>' + esc(tx.fat) + '</span></div></div>';
  h += '<p class="fd-note">' + esc(tx.per100) + '</p>';
  if (sv.length) {
    h += '<b class="fd-h">' + esc(tx.serv) + '</b><div class="fd-rows">';
    sv.forEach(function (row, i) {
      const gm = Number(row[1]) || 0;
      h += '<button type="button" class="fd-row' + (onAdd && i === 0 ? ' on' : '') + '" data-sv="' + gm + '"' + (onAdd ? '' : ' disabled') + '><span>' + esc(unitName(row[0])) + '<small>' + gm + ' ' + esc(tx.g) + '</small></span><em>' + Math.round((food.c || 0) * gm / 100) + ' ' + esc(tx.kc) + '</em></button>';
    });
    h += '</div>';
  }
  if (onAdd) h += '<label class="fd-grams">' + esc(en ? 'Or type the amount in grams' : 'أو اكتب الكمية بالجرام') + '<input type="number" min="5" max="2000" inputmode="numeric" value="' + Math.round(Number(grams) || (sv[0] && sv[0][1]) || 100) + '"></label>';
  h += '<details class="fd-more"><summary>' + esc(en ? 'More details' : 'تفاصيل أكثر') + '</summary>';
  h += '<div class="fd-grid4 sm">' +
    '<div class="fd-box"><b>' + fmt(d.fiber) + '</b><span>' + esc(tx.fiber) + ' (' + esc(tx.g) + ')</span></div>' +
    '<div class="fd-box"><b>' + fmt(d.sugar) + '</b><span>' + esc(tx.sugar) + ' (' + esc(tx.g) + ')</span></div>' +
    '<div class="fd-box"><b>' + fmt(d.sodium) + '</b><span>' + esc(tx.sodium) + ' (' + esc(tx.mg) + ')</span></div>' +
    '<div class="fd-box"><b>' + (d.gi == null ? tx.unk : d.gi) + '</b><span>' + esc(tx.gi) + '</span></div></div>';
  h += '<div class="fd-sec">' + esc(tx.vit) + '</div><p class="fd-p">' + esc(d.vit) + '</p>';
  const swapG = Number(grams) > 0 ? Number(grams) : 100;
  const swaps = foodSwapOptions(food, swapG, 5);
  const swapKey = foodSwapKey(food);
  const swapMacro = swapKey === 'p' ? tx.protein : swapKey === 'cb' ? tx.carbs : swapKey === 'f' ? tx.fat : tx.swapCal;
  h += '<div class="fd-sec">' + esc(tx.swap) + '</div>';
  if (swaps.length) {
    h += '<p class="fd-p">' + esc(tx.swapHint.replace('{g}', swapG).replace('{m}', swapMacro)) + '</p><div class="fd-serv">';
    swaps.forEach(function (row, i) {
      const nm = row.food[readLang()] || row.food.ar || row.food.en || '';
      h += '<div class="fd-sv fd-swap" role="button" tabindex="0" data-swap="' + i + '" style="cursor:pointer"><span>' + esc(nm) + ' <small>(' + row.grams + ' ' + esc(tx.g) + ')</small></span><em>' + Math.round(row.kcal) + ' ' + esc(tx.kc) + '</em></div>';
    });
    h += '</div>';
  } else {
    h += '<p class="fd-p">' + esc(tx.swapNone) + '</p>';
  }
  h += '<div class="fd-sec">' + esc(tx.prep) + '</div><ol class="fd-steps">' + d.steps.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>';
  h += '<div class="fd-sec">' + esc(tx.when) + '</div><p class="fd-p">' + esc(d.when) + '</p>';
  h += '<p class="fd-note">' + esc(tx.note) + '</p></details></div>';
  if (onAdd) h += '<div class="fd-cta"><button type="button" class="fd-add">' + esc(en ? 'Add to your meal' : 'أضف إلى وجبتك') + '</button></div>';
  ov.innerHTML = h;
  const gi = ov.querySelector('.fd-grams input');
  Array.prototype.forEach.call(ov.querySelectorAll('.fd-row[data-sv]'), function (el) {
    el.addEventListener('click', function () {
      Array.prototype.forEach.call(ov.querySelectorAll('.fd-row'), function (x) { x.classList.toggle('on', x === el); });
      if (gi) gi.value = el.getAttribute('data-sv');
    });
  });
  const add = ov.querySelector('.fd-add');
  if (add) add.addEventListener('click', function () {
    const g = Math.max(5, Math.min(2000, Number(gi && gi.value) || 100));
    closeFoodDetail();
    onAdd(food, g);
  });
  ov.setAttribute('dir', readLang() === 'en' ? 'ltr' : 'rtl');
  ov.querySelector('.fd-back').addEventListener('click', closeFoodDetail);
  Array.prototype.forEach.call(ov.querySelectorAll('.fd-swap'), function (el) {
    const row = swaps[Number(el.getAttribute('data-swap'))];
    if (!row) return;
    const go = function () { openFoodDetail(row.food, row.grams, onAdd); };
    el.addEventListener('click', go);
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
  ov.classList.remove('hidden');
  document.body.classList.add('fd-lock');
  ov.scrollTop = 0;
}

function foodItemRow(item, list, index, editable, onChange) {
  const li = document.createElement('li');

  /* أيقونة الصنف جنب اسمه في الوجبة — بتتجاب من المكتبة بالمعرّف،
     فالبرامج القديمة اللي اتحفظت قبل الأيقونات بتشتغل عادي من غيرها */
  const source = item.foodId ? foodById(item.foodId) : null;
  if (source && (source.icon || source.cat)) {
    const icon = document.createElement('span');
    icon.className = 'meal-food-icon has-art';
    icon.innerHTML = foodArt(source);
    icon.addEventListener('click', function (event) { event.stopPropagation(); openFoodDetail(source, item.grams); });
    li.appendChild(icon);
  }

  const info = document.createElement('div');

  const name = document.createElement('div');
  name.className = 'food-name';
  name.textContent = foodDisplayName(item);
  info.appendChild(name);

  const m = itemMacros(item);
  const macros = document.createElement('div');
  macros.className = 'food-macros';
  macros.textContent =
    Math.round(m.kcal) + ' ' + t('t_kcal') + ' · ' +
    t('t_protein') + ' ' + m.protein.toFixed(1) + ' · ' +
    t('t_carbs') + ' ' + m.carbs.toFixed(1) + ' · ' +
    t('t_fat') + ' ' + m.fat.toFixed(1);
  info.appendChild(macros);

  li.appendChild(info);

  const right = document.createElement('div');
  right.style.display = 'flex';
  right.style.alignItems = 'center';
  right.style.gap = '6px';

  if (editable) {
    const grams = document.createElement('input');
    grams.className = 'grams-input';
    grams.type = 'number';
    grams.value = item.grams;
    grams.addEventListener('click', function (e) { e.stopPropagation(); });
    grams.addEventListener('input', function () {
      item.grams = Number(grams.value) || 0;
      if (onChange) onChange();
    });
    right.appendChild(grams);

    const remove = document.createElement('button');
    remove.className = 'delete';
    remove.innerHTML = DELETE_ICON_SVG;
    remove.addEventListener('click', function (e) {
      e.stopPropagation();
      list.splice(index, 1);
      if (onChange) onChange();
    });
    right.appendChild(remove);
  } else {
    const grams = document.createElement('span');
    grams.textContent = item.grams + ' ' + t('grams');
    right.appendChild(grams);
  }

  li.appendChild(right);
  return li;
}

function renderMeals(container, day, editable, onChange) {
  container.innerHTML = '';

  const total = nutritionDayCount(day);
  if (!total && !editable) {
    container.appendChild(clientStateCard('empty', t('no_meals_title'), t('no_meals'), 'plate'));
    return;
  }

  MEAL_KEYS.forEach(function (key) {
    const list = day.meals[key];
    if (!editable && !list.length) return;

    const block = document.createElement('div');
    block.className = 'meal-block';

    const head = document.createElement('div');
    head.className = 'meal-head';

    const title = document.createElement('div');
    title.className = 'meal-name';
    setIconLabel(title, mealIconSvg(key), mealName(key));
    head.appendChild(title);

    const kcal = document.createElement('div');
    kcal.className = 'meal-kcal';
    kcal.textContent = Math.round(mealTotals(list).kcal) + ' ' + t('t_kcal');
    head.appendChild(kcal);

    block.appendChild(head);

    if (!list.length) {
      const empty = document.createElement('div');
      empty.className = 'section-empty';
      empty.textContent = t('section_empty');
      block.appendChild(empty);
    } else {
      const ul = document.createElement('ul');
      list.forEach(function (item, index) {
        ul.appendChild(foodItemRow(item, list, index, editable, onChange));
      });
      block.appendChild(ul);
    }

    container.appendChild(block);
  });
}

/* ============================================================
   مكتبة برامج التغذية
   المدرب كان بيبني أسبوع الأكل صنف صنف لكل عميل من الصفر. دلوقتي
   بيختار برنامج قريب من حالته، بيتطبّق على الأسبوع كله في دوسة،
   وبعدين يعدّل عليه. الأصناف بتتبني من مكتبة الأغذية وقت التطبيق،
   فالقيم اللي بتتحفظ هي نفس قيم المكتبة مش أرقام محفوظة قديمة
   ============================================================ */

function nutProgramName(program) {
  return program[readLang()] || program.ar || program.en || program.id;
}

function nutProgramDesc(program) {
  const d = program.desc || {};
  return d[readLang()] || d.ar || d.en || '';
}

/* بيحوّل نمط يوم في المكتبة لوجبات حقيقية بقيم من مكتبة الأغذية */
function buildProgramDay(pattern) {
  const day = { meals: blankMeals() };
  MEAL_KEYS.forEach(function (mealKey) {
    const list = (pattern && pattern[mealKey]) || [];
    day.meals[mealKey] = list.map(function (row) {
      const food = foodById(row.id);
      // صنف مش موجود في المكتبة = بنعدّيه بدل ما نحفظ صفر ونضلّل المدرب
      if (!food) return null;
      return makeFoodItem(food, row.g);
    }).filter(Boolean);
  });
  return day;
}

/* أنماط الأيام بتتوزّع على السبعة بالدور */
/* أصل البرنامج: مصري (أكل بلدنا) أو عالمي (نظام متعارف عليه) */
const INTL_NUT_PROGRAMS = ['fasting_2meals', 'dash_lower_sodium', 'low_gi_style', 'diabetes_t2_friendly', 'endurance_high_carb_day', 'recomp_60kg', 'recomp_85kg', 'strength_power_athlete', 'combat_camp_weight'];

function nutProgramOrigin(program) {
  if (program.origin) return program.origin;
  return INTL_NUT_PROGRAMS.indexOf(program.id) !== -1 ? 'intl' : 'eg';
}

let nutLibOrigin = 'all';

function applyNutritionProgram(program) {
  const patterns = program.days || [];
  if (!patterns.length) return;
  readCoachNutrition().program = { id: program.id, ar: program.ar || '', en: program.en || '', origin: nutProgramOrigin(program) };
  readCoachNutrition().targets = {
    kcal: program.targets.kcal,
    protein: program.targets.protein,
    carbs: program.targets.carbs,
    fat: program.targets.fat
  };
  for (let i = 0; i < 7; i++) {
    readCoachNutrition().week[i] = buildProgramDay(patterns[i % patterns.length]);
  }
}

function renderNutProgramLibrary() {
  const grid = document.getElementById('nut-lib-grid');
  if (!grid) return;
  grid.innerHTML = '';

  const bar = document.createElement('div');
  bar.className = 'nutprog-filter';
  bar.style.cssText = 'grid-column:1/-1;display:flex;gap:6px;flex-wrap:wrap';
  [['all', 'الكل', 'All'], ['eg', 'أكل مصري', 'Egyptian'], ['intl', 'أنظمة عالمية', 'International']].forEach(function (o) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip' + (nutLibOrigin === o[0] ? ' on active' : '');
    b.textContent = (document.documentElement.lang === 'en') ? o[2] : o[1];
    b.addEventListener('click', function () { nutLibOrigin = o[0]; renderNutProgramLibrary(); });
    bar.appendChild(b);
  });
  grid.appendChild(bar);

  NUTRITION_PROGRAMS.filter(function (pr) { return nutLibOrigin === 'all' || nutProgramOrigin(pr) === nutLibOrigin; }).forEach(function (program) {
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'nutprog';
    cell.setAttribute('data-id', program.id);

    const name = document.createElement('strong');
    name.className = 'np-name';
    name.textContent = nutProgramName(program);
    cell.appendChild(name);

    const nums = document.createElement('span');
    nums.className = 'np-nums';
    nums.textContent = fill('np_numbers', {
      kcal: program.targets.kcal,
      protein: program.targets.protein
    });
    cell.appendChild(nums);

    const desc = document.createElement('span');
    desc.className = 'np-desc';
    desc.textContent = nutProgramDesc(program);
    cell.appendChild(desc);

    cell.addEventListener('click', function () {
      const hasFood = readCoachNutrition().week.some(function (d) { return d && d.meals && MEAL_KEYS.some(function (k) { return Array.isArray(d.meals[k]) && d.meals[k].length; }); });
      if (hasFood && !window.confirm(document.documentElement.lang === 'en' ? 'This replaces the current week. Continue?' : 'سيستبدل هذا الأسبوع الحالي. هل تكمل؟')) return;
      applyNutritionProgram(program);
      showNutrition();
      setStatusMessage(
        document.getElementById('nut-lib-message'),
        fill('np_applied', { name: nutProgramName(program) }),
        'success'
      );
    });
    grid.appendChild(cell);
  });
}

export function showNutrition() {
  renderNutFoodPrefs();
  tgKcal.value = readCoachNutrition().targets.kcal || '';
  tgProtein.value = readCoachNutrition().targets.protein || '';
  tgCarbs.value = readCoachNutrition().targets.carbs || '';
  tgFat.value = readCoachNutrition().targets.fat || '';

  renderNutProgramLibrary();

  const day = readCoachNutrition().week[getNutDay()];
  renderTotals(nutTotalsBox, dayTotals(day), readCoachNutrition().targets);
  renderMeals(nutMeals, day, true, showNutrition);
  fillMealPicker();
  renderSuppPlan();
  showNutritionDays();
  document.dispatchEvent(new Event('adam-builder-paint'));
}

export function allFoods() {
  // الأصناف اللي المدرب ضافها بتيجي الأول، وبتغلب لو نفس الـid
  const custom = getMyFoods().slice();
  const customIds = custom.map(function (f) { return f.id; });
  const base = FOOD_LIBRARY.filter(function (f) {
    return customIds.indexOf(f.id) === -1;
  });
  return custom.concat(base);
}

function openFoodLibrary() {
  readTargets();
  showScreen(foodScreen);
  fillFoodCatSelect();
  loadMyFoods();
}

export function runRehabNutrition3() {
document.getElementById('open-food-btn').addEventListener('click', function () {
  if (!guardLibrary('food', getCoachMessage())) return;
  openFoodLibrary();
});
document.getElementById('food-back-btn').addEventListener('click', function () {
  showScreen(coachScreen);
  showNutrition();
});
}
