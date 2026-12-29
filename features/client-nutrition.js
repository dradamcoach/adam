/*
 * المكملات وتغذية العميل وشيت الأكل.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من bindClientNutrition() (الدوال get*() بترجّع القيمة الحالية من app.js).
 */
import { doc } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getDoc } from './db-read.js?v=1';
import { FOOD_CATEGORIES, FOOD_UNITS, CAT_PORTIONS } from '../food-library.js';
import { SUPPLEMENT_CATEGORIES, EVIDENCE_GRADES } from '../supplement-library.js';
import { foodArt } from '../food-art.js?v=3';
import { todayStamp, MEAL_KEYS, itemMacros } from './shapes.js?v=3';

let setDoc, FOOD_SERVINGS, SUPPLEMENT_LIBRARY, auth, db, t, fill, setStatusMessage, todayIndex, coachScreen, supplementsScreen, guardLibrary, problemText, showScreen, addShot, libraryImageFor, renderMoreBtn, iconSvg, liftKey, renderBeads, mealName, foodCategoryName, makeFoodItem, openFoodDetail, showNutrition, allFoods, loadMyFoods, showClientNutrition, localiseReps, tr, engRefreshSoon, foodPrefDecorate, authEmailLower, readLang, getCoachPreviewOn, readCurrentProviderEmail, readCoachNutrition, getNutDay, getClientNutrition, getCNutDay, getLightbox, getLightboxTitle, getLightboxImages, readCurrentClient, readCurrentClientName, getCoachMessage, getLIB_PAGE, readClientEmail, readClientName, getTargetMeal, getFoodSearch, getFoodList, getFoodMessage, getCfName, getCfCat, getActiveFoodCat, getClientFoodLog, getWATER_GOAL_DEFAULT;

export function bindClientNutrition(deps) {
  ({ setDoc, FOOD_SERVINGS, SUPPLEMENT_LIBRARY, auth, db, t, fill, setStatusMessage, todayIndex, coachScreen, supplementsScreen, guardLibrary, problemText, showScreen, addShot, libraryImageFor, renderMoreBtn, iconSvg, liftKey, renderBeads, mealName, foodCategoryName, makeFoodItem, openFoodDetail, showNutrition, allFoods, loadMyFoods, showClientNutrition, localiseReps, tr, engRefreshSoon, foodPrefDecorate, authEmailLower, readLang, getCoachPreviewOn, readCurrentProviderEmail, readCoachNutrition, getNutDay, getClientNutrition, getCNutDay, getLightbox, getLightboxTitle, getLightboxImages, readCurrentClient, readCurrentClientName, getCoachMessage, getLIB_PAGE, readClientEmail, readClientName, getTargetMeal, getFoodSearch, getFoodList, getFoodMessage, getCfName, getCfCat, getActiveFoodCat, getClientFoodLog, getWATER_GOAL_DEFAULT } = deps);
}

let suppSearch;
let suppChips;
let suppList;
let suppMessage;
let suppPlanList;
let suppPlanEmpty;
let foodShown;
export function runClientNutrition1() {
/* ==================== مكتبة المكملات والفيتامينات ==================== */
/*
 * مرجع تعليمي للمدرب/المتخصص: كل مكمل مكتوب جنبه الجرعة الشائعة
 * والتوقيت وبيستخدم ليه وتحذيراته وقوة الدليل العلمي عليه. المدرب
 * بيختار اللي يناسب العميل فيتحفظ جوه مستند التغذية بتاعه (supplements)
 * والعميل بيشوفه في تبويب التغذية للقراءة بس.
 */

suppSearch = document.getElementById('supp-search');
suppChips = document.getElementById('supp-chips');
suppList = document.getElementById('supp-list');
suppMessage = document.getElementById('supp-message');
suppPlanList = document.getElementById('supp-plan-list');
suppPlanEmpty = document.getElementById('supp-plan-empty');
if (document.getElementById('open-supplements-btn')) {
  document.getElementById('open-supplements-btn').addEventListener('click', function () {
    if (!guardLibrary('supplements', getCoachMessage())) return;
    openSupplementLibrary();
  });
}
if (document.getElementById('supp-shop')) {
  document.getElementById('supp-shop').addEventListener('click', function () { if (window.__adamShopList) window.__adamShopList(); });
}
document.getElementById('supp-back-btn').addEventListener('click', function () {
  if (openSupp) { openSupp = ''; renderSuppList(); return; }
  showScreen(coachScreen);
  showNutrition();
});
suppSearch.addEventListener('input', renderSuppList);
foodShown = getLIB_PAGE();
getFoodSearch().addEventListener('input', function () { resetFoodPage(); renderFoodList(); });
document.getElementById('cf-add-btn').addEventListener('click', async function () {
  const name = getCfName().value.trim();
  const kcal = Number(document.getElementById('cf-kcal').value);

  if (!name || !kcal) {
    getFoodMessage().classList.remove('is-count'); getFoodMessage().textContent = t('need_food_name');
    return;
  }

  const id = 'food_' + Date.now();
  getFoodMessage().classList.remove('is-count'); getFoodMessage().textContent = t('saving');

  try {
    await setDoc(doc(db, 'myFoods', id), {
      createdBy: authEmailLower(),
      ar: name,
      en: name,
      cat: getCfCat().value || 'protein',
      c: kcal,
      p: Number(document.getElementById('cf-protein').value) || 0,
      cb: Number(document.getElementById('cf-carbs').value) || 0,
      f: Number(document.getElementById('cf-fat').value) || 0
    });

    getCfName().value = '';
    document.getElementById('cf-kcal').value = '';
    document.getElementById('cf-protein').value = '';
    document.getElementById('cf-carbs').value = '';
    document.getElementById('cf-fat').value = '';

    await loadMyFoods();
    getFoodMessage().classList.remove('is-count'); setStatusMessage(getFoodMessage(), t('food_saved'), 'success');
  } catch (error) {
    getFoodMessage().classList.remove('is-count'); getFoodMessage().textContent = problemText(error);
  }
});
}

let activeSuppCat = '';

function suppCategoryName(key) {
  return (SUPPLEMENT_CATEGORIES[key] && SUPPLEMENT_CATEGORIES[key][readLang()]) || key;
}

function suppGradeName(key) {
  return (EVIDENCE_GRADES[key] && EVIDENCE_GRADES[key][readLang()]) || key;
}

export function supplementById(id) {
  return SUPPLEMENT_LIBRARY.filter(function (s) { return s.id === id; })[0] || null;
}

export function suppText(field) {
  return (field && (field[readLang()] || field.ar || field.en)) || '';
}

function openSupplementLibrary() {
  showScreen(supplementsScreen);
  suppSearch.value = '';
  openSupp = '';
  showAllSupps = false;
  renderSuppChips();
  renderSuppList();
}

export function renderSuppChips() {
  suppChips.innerHTML = '';
  [''].concat(Object.keys(SUPPLEMENT_CATEGORIES)).forEach(function (key) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chip' + (key === activeSuppCat ? ' active' : '');
    chip.textContent = key === '' ? t('all_supps') : suppCategoryName(key);
    chip.addEventListener('click', function () {
      activeSuppCat = key;
      renderSuppChips();
      renderSuppList();
    });
    suppChips.appendChild(chip);
  });
}

function suppDetailRow(label, value) {
  if (!value) return null;
  const row = document.createElement('div');
  row.className = 'supp-row';
  const strong = document.createElement('span');
  strong.className = 'supp-row-label';
  strong.textContent = label + ': ';
  row.appendChild(strong);
  row.appendChild(document.createTextNode(value));
  return row;
}

/* شاشة المكملات (التصميم المعتمد): برطمان لكل مكمل، والضغط عليه يفتح تفاصيله */
const SUPP_JARS = {
  sup_whey: 'whey',
  sup_casein: 'casein',
  sup_plant_protein: 'plant',
  sup_mass_gainer: 'mass-gainer',
  sup_creatine: 'creatine',
  sup_caffeine: 'caffeine',
  sup_beta_alanine: 'beta',
  sup_citrulline: 'citrulline',
  sup_bcaa: 'bcaa',
  sup_hmb: 'hmb',
  sup_nitrate: 'beetroot',
  sup_vit_d: 'vitd',
  sup_vit_c: 'vitc',
  sup_b_complex: 'b-complex',
  sup_vit_b12: 'b12',
  sup_multivitamin: 'multivitamin',
  sup_magnesium: 'magnesium',
  sup_zinc: 'zinc',
  sup_iron: 'iron',
  sup_calcium: 'calcium',
  sup_sodium_bicarb: 'bicarb',
  sup_omega3: 'omega3',
  sup_omega3_vegan: 'algae',
  sup_mct: 'mct',
  sup_collagen: 'collagen',
  sup_glucosamine: 'glucosamine',
  sup_curcumin: 'curcumin',
  sup_tart_cherry: 'cherry',
  sup_ashwagandha: 'ashwagandha',
  sup_melatonin: 'melatonin',
  sup_probiotic: 'probiotic',
  sup_fiber: 'fiber',
  sup_digestive_enzymes: 'enzymes',
  sup_green_tea: 'greentea',
  sup_fat_burner: 'fatburner',
  sup_l_carnitine: 'carnitine',
  sup_electrolytes: 'electrolytes',
  sup_sports_drink: 'sportsdrink',
  sup_ors: 'ors',
  sup_eaa: 'eaa',
  sup_egg_protein: 'egg',
  sup_carb_gel: 'carbgel',
  sup_ketone_ester: 'ketone',
  sup_taurine: 'taurine',
  sup_tyrosine: 'tyrosine',
  sup_sodium_phosphate: 'phosphate',
  sup_test_booster: 'testbooster',
  sup_folate: 'folate',
  sup_vit_k2: 'k2',
  sup_vit_e: 'vite',
  sup_iodine: 'iodine',
  sup_potassium: 'potassium',
  sup_black_seed: 'blackseed',
  sup_boswellia: 'boswellia',
  sup_uc2: 'uc2',
  sup_theanine: 'theanine',
  sup_glycine: 'glycine',
  sup_nac: 'nac',
  sup_glutamine: 'glutamine',
  sup_ginger: 'ginger',
  sup_peppermint_oil: 'peppermint',
  sup_cla: 'cla',
  sup_berberine: 'berberine',
  sup_glucomannan: 'glucomannan',
  sup_glycerol: 'glycerol'
};
const SUPP_SHORT = { sup_whey: 'واي بروتين', sup_casein: 'كازين', sup_plant_protein: 'بروتين نباتي', sup_creatine: 'كرياتين', sup_caffeine: 'كافيين', sup_beta_alanine: 'بيتا ألانين', sup_omega3: 'أوميجا 3', sup_vit_d: 'فيتامين د3', sup_vit_c: 'فيتامين سي', sup_magnesium: 'ماغنيسيوم', sup_zinc: 'زنك', sup_electrolytes: 'أملاح' };
let openSupp = '';
let showAllSupps = false;

function suppShortName(item) {
  if (readLang() !== 'en' && SUPP_SHORT[item.id]) return SUPP_SHORT[item.id];
  return String(item[readLang()] || item.ar).split('(')[0].trim();
}

function suppJar(item) {
  const box = document.createElement('span');
  box.className = 'supp-jar';
  const img = document.createElement('img');
  const pic = SUPP_JARS[item.id];
  img.src = 'assets/c/supp-' + (pic || 'blank') + '.webp';
  img.alt = '';
  img.loading = 'lazy';
  box.appendChild(img);
  if (!pic) {
    const label = document.createElement('i');
    label.dir = 'ltr';
    label.textContent = String(item.en || '').split('(')[0].trim();
    box.appendChild(label);
  }
  return box;
}

function suppCard(item) {
  const li = document.createElement('li');
  li.className = 'supp-card';

  const hero = suppJar(item);
  hero.classList.add('hero');
  li.appendChild(hero);

  const title = document.createElement('div');
  title.className = 'supp-name';
  title.textContent = item[readLang()] || item.ar;
  li.appendChild(title);

  const meta = document.createElement('div');
  meta.className = 'supp-meta';
  const grade = document.createElement('span');
  grade.className = 'supp-grade supp-grade-' + item.grade;
  grade.textContent = suppGradeName(item.grade);
  meta.appendChild(grade);
  const cat = document.createElement('span');
  cat.className = 'supp-cat';
  cat.textContent = suppCategoryName(item.cat);
  meta.appendChild(cat);
  li.appendChild(meta);

  const body = document.createElement('div');
  body.className = 'supp-body';
  [
    suppDetailRow(t('supp_dose'), suppText(item.dose)),
    suppDetailRow(t('supp_when'), suppText(item.when)),
    suppDetailRow(t('supp_use'), suppText(item.use))
  ].forEach(function (row) { if (row) body.appendChild(row); });

  const care = document.createElement('p');
  care.className = 'supp-care';
  care.textContent = suppText(item.care);
  body.appendChild(care);
  li.appendChild(body);

  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.className = 'secondary supp-add-btn';
  const already = suppPlan().some(function (p) { return p.supId === item.id; });
  addBtn.textContent = already ? t('supp_already_added') : t('supp_add_to_plan');
  addBtn.disabled = already;
  addBtn.addEventListener('click', function () {
    addSupplementToPlan(item);
    renderSuppList();
    suppMessage.textContent = fill('supp_added', { name: item[readLang()] || item.ar });
  });
  li.appendChild(addBtn);
  return li;
}

export function renderSuppList() {
  const term = suppSearch.value.trim().toLowerCase();
  const en = readLang() === 'en';

  const matches = SUPPLEMENT_LIBRARY.filter(function (item) {
    if (activeSuppCat && item.cat !== activeSuppCat) return false;
    if (!term) return true;
    return String(item.ar).toLowerCase().indexOf(term) !== -1
        || String(item.en).toLowerCase().indexOf(term) !== -1;
  });

  suppList.innerHTML = '';
  suppMessage.textContent = '';
  const sub = document.getElementById('supp-sub');
  if (sub) sub.textContent = SUPPLEMENT_LIBRARY.length + (en ? ' supplements. Check the dose with your doctor.' : ' مكملًا. راجع الجرعة مع طبيبك.');

  const current = openSupp ? supplementById(openSupp) : null;
  const tools = document.getElementById('supp-tools');
  if (tools) tools.classList.toggle('hidden', !!current);
  if (current) {
    const back = document.createElement('li');
    back.className = 'supp-bar';
    const link = document.createElement('button');
    link.type = 'button';
    link.className = 'supp-link';
    link.textContent = en ? '‹ All supplements' : '‹ كل المكملات';
    link.addEventListener('click', function () { openSupp = ''; renderSuppList(); });
    back.appendChild(link);
    suppList.appendChild(back);
    suppList.appendChild(suppCard(current));
    return;
  }

  const filtered = !!(term || activeSuppCat);
  const featured = Object.keys(SUPP_JARS).map(supplementById).filter(Boolean);
  const list = filtered ? matches : (showAllSupps ? featured.concat(matches.filter(function (m) { return !SUPP_JARS[m.id]; })) : featured);

  const bar = document.createElement('li');
  bar.className = 'supp-bar';
  const count = document.createElement('b');
  const n = filtered ? matches.length : SUPPLEMENT_LIBRARY.length;
  count.textContent = n + (en ? ' supplements' : ' مكملًا');
  bar.appendChild(count);
  if (!filtered) {
    const all = document.createElement('button');
    all.type = 'button';
    all.className = 'supp-link';
    all.id = 'supp-all';
    all.textContent = showAllSupps ? (en ? 'Show fewer' : 'عرض أقل') : (en ? 'Show all ›' : 'عرض الكل ‹');
    all.addEventListener('click', function () { showAllSupps = !showAllSupps; renderSuppList(); });
    bar.appendChild(all);
  }
  suppList.appendChild(bar);

  list.forEach(function (item) {
    const li = document.createElement('li');
    li.className = 'supp-tile';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.supp = item.id;
    btn.appendChild(suppJar(item));
    const name = document.createElement('span');
    name.textContent = suppShortName(item);
    btn.appendChild(name);
    btn.addEventListener('click', function () { openSupp = item.id; renderSuppList(); window.scrollTo(0, 0); });
    li.appendChild(btn);
    suppList.appendChild(li);
  });

  if (!matches.length) suppMessage.textContent = t('no_matches');
}

function suppPlan() {
  if (!readCoachNutrition()) return [];
  if (!Array.isArray(readCoachNutrition().supplements)) readCoachNutrition().supplements = [];
  return readCoachNutrition().supplements;
}

function addSupplementToPlan(item) {
  const plan = suppPlan();
  if (plan.some(function (p) { return p.supId === item.id; })) return;
  plan.push({
    supId: item.id,
    name: item[readLang()] || item.ar,
    dose: suppText(item.dose),
    when: suppText(item.when),
    note: ''
  });
  renderSuppPlan();
}

/* بيرسم خطة المكملات — عند المدرب قابلة للتعديل، وعند العميل للقراءة بس */
export function renderSuppPlanInto(listEl, plan, editable) {
  listEl.innerHTML = '';

  plan.forEach(function (entry, index) {
    const source = supplementById(entry.supId);
    const li = document.createElement('li');
    li.className = 'supp-plan-item';

    const icon = document.createElement('span');
    icon.className = 'supp-icon';
    icon.appendChild(iconSvg('pill', 'ui-icon'));
    li.appendChild(icon);

    const info = document.createElement('div');
    info.className = 'supp-plan-info';

    const name = document.createElement('div');
    name.className = 'supp-name';
    // الاسم بيتاخد من المكتبة بلغة الواجهة، وبيرجع للمحفوظ لو المكمل اتشال
    name.textContent = source ? (source[readLang()] || source.ar) : (entry.name || '');
    info.appendChild(name);

    if (editable) {
      const doseInput = document.createElement('input');
      doseInput.className = 'supp-input';
      doseInput.value = entry.dose || '';
      doseInput.placeholder = t('supp_dose');
      doseInput.addEventListener('input', function () { entry.dose = doseInput.value; });
      info.appendChild(doseInput);

      const whenInput = document.createElement('input');
      whenInput.className = 'supp-input';
      whenInput.value = entry.when || '';
      whenInput.placeholder = t('supp_when');
      whenInput.addEventListener('input', function () { entry.when = whenInput.value; });
      info.appendChild(whenInput);

      const noteInput = document.createElement('input');
      noteInput.className = 'supp-input';
      noteInput.value = entry.note || '';
      noteInput.placeholder = t('supp_note_ph');
      noteInput.addEventListener('input', function () { entry.note = noteInput.value; });
      info.appendChild(noteInput);
    } else {
      const detail = document.createElement('div');
      detail.className = 'supp-plan-detail';
      const bits = [];
      if (entry.dose) bits.push(t('supp_dose') + ': ' + localiseReps(tr(entry.dose)));
      if (entry.when) bits.push(t('supp_when') + ': ' + localiseReps(tr(entry.when)));
      detail.textContent = bits.join('  ·  ');
      info.appendChild(detail);

      if (entry.note) {
        const note = document.createElement('div');
        note.className = 'supp-plan-note';
        note.textContent = entry.note;
        info.appendChild(note);
      }
      if (source) {
        const care = document.createElement('div');
        care.className = 'supp-care';
        care.textContent = suppText(source.care);
        info.appendChild(care);
      }
    }

    li.appendChild(info);

    if (editable) {
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'secondary supp-del-btn';
      del.appendChild(iconSvg('close', 'ui-icon'));
      del.title = t('remove');
      del.addEventListener('click', function () {
        plan.splice(index, 1);
        renderSuppPlan();
      });
      li.appendChild(del);
    }

    listEl.appendChild(li);
  });
}

export function renderSuppPlan() {
  if (!suppPlanList) return;
  const plan = suppPlan();
  renderSuppPlanInto(suppPlanList, plan, true);
  if (suppPlanEmpty) suppPlanEmpty.classList.toggle('hidden', plan.length > 0);
}

export function fillFoodCatSelect() {
  const keep = getCfCat().value;
  getCfCat().innerHTML = '';
  Object.keys(FOOD_CATEGORIES).forEach(function (key) {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = foodCategoryName(key);
    getCfCat().appendChild(option);
  });
  if (keep) getCfCat().value = keep;
}

export function resetFoodPage() { foodShown = getLIB_PAGE(); }

// أسماء الأكل صارت بالفصحى: من يكتب «فراخ» أو «لحمة» أو «عيش» يجد «دجاج» و«لحم» و«خبز»
export function foodTermFusha(t) { return t.replace(/فراخ/g, 'دجاج').replace(/لحم[ةه]/g, 'لحم').replace(/عيش/g, 'خبز'); }

export function renderFoodList() {
  const term = getFoodSearch().value.trim().toLowerCase();

  const matches = allFoods().filter(function (food) {
    if (getActiveFoodCat() && food.cat !== getActiveFoodCat()) return false;
    if (!term) return true;
    return String(food.ar || '').toLowerCase().indexOf(term) !== -1
        || String(food.ar || '').indexOf(foodTermFusha(term)) !== -1
        || String(food.en || '').toLowerCase().indexOf(term) !== -1;
  });

  getFoodList().innerHTML = '';

  matches.slice(0, foodShown).forEach(function (food) {
    const li = document.createElement('li');

    const foodImageKey = 'food_' + food.id;
    const foodPhoto = libraryImageFor(foodImageKey);

    if (foodPhoto) {
      const thumb = document.createElement('img');
      thumb.className = 'food-thumb';
      thumb.src = foodPhoto;
      thumb.alt = '';
      thumb.loading = 'lazy';
      thumb.addEventListener('click', function (event) {
        event.stopPropagation();
        getLightboxTitle().textContent = food[readLang()] || food.ar || food.en;
        getLightboxImages().innerHTML = '';
        addShot(foodPhoto, '');
        getLightbox().classList.remove('hidden');
      });
      li.appendChild(thumb);
    } else {
      /*
       * مفيش صورة مرفوعة للصنف ده — بنعرض أيقونة الصنف نفسه (كل صنف في
       * المكتبة ليه أيقونته) بدل زرار فاضي، فالمكتبة بقى ليها شكل بصري
       * من غير ما نحمّل أي صور من النت. الضغط على الأيقونة لسه بيفتح
       * رفع صورة حقيقية لو المدرب عايز
       */
      const iconBtn = document.createElement('button');
      iconBtn.type = 'button';
      iconBtn.className = 'food-photo-btn food-icon-btn has-art';
      iconBtn.innerHTML = foodArt(food);
      iconBtn.addEventListener('click', function (event) {
        event.stopPropagation();
        openFoodDetail(food);
      });
      li.appendChild(iconBtn);
    }

    const info = document.createElement('div');

    const name = document.createElement('div');
    name.className = 'food-name';
    name.textContent = food[readLang()] || food.ar || food.en;
    if (food.custom) {
      const badge = document.createElement('span');
      badge.className = 'food-badge';
      badge.textContent = t('my_food');
      name.appendChild(badge);
    }
    info.appendChild(name);

    const per = document.createElement('div');
    per.className = 'food-per100';
    per.textContent = food.c + ' ' + t('t_kcal') + ' · '
      + t('t_protein') + ' ' + food.p + ' · '
      + t('t_carbs') + ' ' + food.cb + ' · '
      + t('t_fat') + ' ' + food.f + '  / 100' + t('grams');
    info.appendChild(per);

    li.appendChild(info);
    foodPrefDecorate(li, food);

    li.addEventListener('click', function () {
      const key = getTargetMeal().value || 'breakfast';
      readCoachNutrition().week[getNutDay()].meals[key].push(makeFoodItem(food, 100));
      showScreen(coachScreen);
      showNutrition();
      getCoachMessage().textContent = fill('added_ex', { name: food[readLang()] || food.ar || food.en });
    });

    getFoodList().appendChild(li);
  });

  const shownFoods = Math.min(foodShown, matches.length);
  getFoodMessage().classList.add('is-count');
  getFoodMessage().textContent = matches.length
    ? (matches.length > shownFoods
        ? fill('showing', { a: shownFoods, b: matches.length })
        : fill('food_count', { n: matches.length }))
    : t('no_matches');

  renderMoreBtn('food-more-btn', getFoodList(), matches.length, shownFoods, function () {
    foodShown += getLIB_PAGE();
    renderFoodList();
  });
}

/*
 * كارت الوقود — بديل صف الأرقام الجاف: قوس سعرات كبير في النص،
 * وتحته تلات شرايط للماكروز بلون لكل واحد. العميل يشوف في لمحة
 * هو واصل فين من هدف اليوم
 */
const FUEL_MACROS = [
  { key: 'protein', color: 'var(--adam-green)' },
  { key: 'carbs',   color: '#38bdf8' },
  { key: 'fat',     color: '#f59e0b' }
];

let FUEL_ARC_LEN;
export function runClientNutrition2() {
FUEL_ARC_LEN = 2 * Math.PI * 52;
}

export function renderFuelCard(box, totals, targets, planned) {
  if (!box) return;
  box.innerHTML = '';
  const tgs = targets || {};

  const kcal = Math.round(totals.kcal);
  const kcalTarget = Math.round(tgs.kcal || 0);
  const pct = kcalTarget ? Math.min(100, (kcal / kcalTarget) * 100) : 0;

  const wrap = document.createElement('div');
  wrap.className = 'fuel-arc-wrap';
  /* قوس مفتوح من تحت (٢٧٠ درجة) عشان يبان مختلف عن دواير الأيام */
  wrap.innerHTML =
    '<svg class="fuel-arc" viewBox="0 0 120 120" aria-hidden="true">' +
      '<circle class="fa-bg" cx="60" cy="60" r="52"></circle>' +
      '<circle class="fa-fg" cx="60" cy="60" r="52"></circle>' +
    '</svg>';
  const fg = wrap.querySelector('.fa-fg');
  fg.style.strokeDasharray = (FUEL_ARC_LEN * 0.75).toFixed(1) + ' ' + FUEL_ARC_LEN.toFixed(1);
  fg.style.strokeDashoffset = (FUEL_ARC_LEN * 0.75 * (1 - pct / 100)).toFixed(1);

  const center = document.createElement('div');
  center.className = 'fuel-center';

  /*
   * لما العميل بيسجّل: الرقم الكبير = الباقي ليه النهاردة (زي أشهر
   * تطبيقات التغذية)، لأن "فاضلك ٧٦٠ سعر" قرار، و"أكلت ١٨٤٠" مجرد خبر
   */
  const logging = planned !== undefined && planned !== null;
  const left = kcalTarget ? (kcalTarget - kcal) : 0;

  const value = document.createElement('div');
  value.className = 'fuel-kcal';
  if (logging && kcalTarget) {
    value.textContent = Math.abs(Math.round(left)).toLocaleString('en-US');
    value.classList.toggle('over', left < 0);
  } else {
    value.textContent = kcal.toLocaleString('en-US');
  }
  center.appendChild(value);

  const unit = document.createElement('div');
  unit.className = 'fuel-unit';
  if (logging && kcalTarget) {
    unit.textContent = left < 0 ? t('fuel_over') : t('fuel_left');
  } else {
    unit.textContent = kcalTarget ? (t('fuel_of') + ' ' + kcalTarget.toLocaleString('en-US') + ' ' + t('t_kcal')) : t('t_kcal');
  }
  center.appendChild(unit);

  wrap.appendChild(center);
  const top = document.createElement('div');
  top.className = 'fuel-top';
  top.appendChild(wrap);
  /* صورة آدم بطبق الأكل جنب الدائرة زي الرسم (صورة البنت للعميلة) */
  const chef = document.createElement('img');
  chef.className = 'fuel-photo';
  chef.alt = '';
  chef.setAttribute('aria-hidden', 'true');
  chef.setAttribute('data-art', 'focus-nutrition');
  chef.src = (window.__PI_BASE || '') + 'adam-onb/focus-nutrition.webp';
  top.appendChild(chef);
  /* تصميم C: «أكلت / الخطة / الهدف» سطور جنب الدائرة بدل سطر صغير جواها */
  if (logging && kcalTarget) {
    const rows = document.createElement('dl');
    rows.className = 'fuel-rows';
    [['fuel_eaten', kcal], ['fuel_planned', Math.round(planned.kcal)], ['fuel_goal', kcalTarget]].forEach(function (pair) {
      const row = document.createElement('div');
      const dt = document.createElement('dt');
      dt.textContent = t(pair[0]);
      const dd = document.createElement('dd');
      dd.textContent = pair[1].toLocaleString('en-US');
      row.append(dt, dd);
      rows.appendChild(row);
    });
    top.appendChild(rows);
  }
  box.appendChild(top);

  const bars = document.createElement('div');
  bars.className = 'fuel-macros';

  FUEL_MACROS.forEach(function (macro) {
    const target = Math.round(tgs[macro.key] || 0);
    const value2 = Math.round(totals[macro.key] || 0);

    const row = document.createElement('div');
    row.className = 'fuel-macro';
    row.style.setProperty('--m', macro.color);

    const head = document.createElement('div');
    head.className = 'fm-head';

    const label = document.createElement('span');
    label.className = 'fm-label';
    label.textContent = t('t_' + macro.key);
    head.appendChild(label);

    const num = document.createElement('span');
    num.className = 'fm-num';
    num.textContent = target ? (value2 + ' / ' + target + t('fuel_g')) : (value2 + t('fuel_g'));
    head.appendChild(num);

    row.appendChild(head);

    const bar = document.createElement('div');
    bar.className = 'fm-bar';
    const fillBar = document.createElement('span');
    const mpct = target ? Math.min(100, (value2 / target) * 100) : 0;
    fillBar.style.width = mpct + '%';
    if (target && value2 > target * 1.05) fillBar.classList.add('over');
    bar.appendChild(fillBar);
    row.appendChild(bar);

    bars.appendChild(row);
  });

  box.appendChild(bars);
}

const LOG_KEEP_DAYS = 60;

function blankLogDay() {
  return { eaten: [], extra: [], water: 0 };
}

export function logDay(stamp) {
  const key = stamp || todayStamp;
  if (!getClientFoodLog()[key]) getClientFoodLog()[key] = blankLogDay();
  const day = getClientFoodLog()[key];
  if (!Array.isArray(day.eaten)) day.eaten = [];
  if (!Array.isArray(day.extra)) day.extra = [];
  if (typeof day.water !== 'number') day.water = 0;
  return day;
}

/* التسجيل بيتحفظ لليوم الحالي بس — مفيش تسجيل بأثر رجعي */
export function loggingDayStamp() {
  return todayStamp;
}

export function isLoggingDay() {
  return getCNutDay() === todayIndex;
}

export function saveFoodLog() {
  /* بنقصّ الأيام القديمة عشان المستند ميكبرش على حد فايرستور */
  const keys = Object.keys(getClientFoodLog()).sort();
  while (keys.length > LOG_KEEP_DAYS) {
    delete getClientFoodLog()[keys.shift()];
  }
  setDoc(doc(db, 'foodlog', readClientEmail()), { days: getClientFoodLog() }, { merge: true });
  engRefreshSoon();
}

/* مجاميع اللي اتأكل فعلًا النهاردة = وجبات الخطة المعلّمة + اللي اتضاف زيادة */
export function eatenTotals(day) {
  const log = logDay();
  const total = { kcal: 0, protein: 0, carbs: 0, fat: 0 };

  if (day) {
    MEAL_KEYS.forEach(function (key) {
      (day.meals[key] || []).forEach(function (item, index) {
        if (log.eaten.indexOf(key + ':' + index) === -1) return;
        const m = itemMacros(item);
        total.kcal += m.kcal;
        total.protein += m.protein;
        total.carbs += m.carbs;
        total.fat += m.fat;
      });
    });
  }

  log.extra.forEach(function (item) {
    const m = itemMacros(item);
    total.kcal += m.kcal;
    total.protein += m.protein;
    total.carbs += m.carbs;
    total.fat += m.fat;
  });

  return total;
}

/* ---------- سبحة المياه ---------- */

export function waterGoal() {
  const target = getClientNutrition() && getClientNutrition().targets && getClientNutrition().targets.water;
  return Number(target) || getWATER_GOAL_DEFAULT();
}

export function renderWaterCard() {
  const card = document.getElementById('cnut-water');
  const beads = document.getElementById('water-beads');
  const count = document.getElementById('water-count');
  if (!card || !beads || !count) return;

  /* المياه بتتسجل لليوم الحالي بس */
  card.classList.toggle('hidden', !isLoggingDay());
  if (!isLoggingDay()) return;

  const goal = waterGoal();
  const log = logDay();
  const drunk = Math.max(0, Math.min(goal, log.water || 0));

  count.textContent = fill('water_count', { a: drunk, b: goal });
  count.classList.toggle('all-done', drunk >= goal);

  renderBeads(beads, goal, drunk, function (next) {
    logDay().water = next;
    saveFoodLog();
    renderWaterCard();
  }, false);
}

export let foodPicker;
let pickerSearch;
let pickerChips;
let pickerList;
let pickerAmount;
let paQty;
export function runClientNutrition3() {
/* ---------- شيت اختيار الأكل ---------- */

foodPicker = document.getElementById('food-picker');
pickerSearch = document.getElementById('picker-search');
pickerChips = document.getElementById('picker-chips');
pickerList = document.getElementById('picker-list');
pickerAmount = document.getElementById('picker-amount');
paQty = document.getElementById('pa-qty');
document.getElementById('pa-plus').addEventListener('click', function () { stepQty(1); });
document.getElementById('pa-minus').addEventListener('click', function () { stepQty(-1); });
paQty.addEventListener('input', renderPickerMacros);
pickerSearch.addEventListener('input', renderPickerList);
document.getElementById('picker-close').addEventListener('click', closeFoodPicker);
document.getElementById('pa-add').addEventListener('click', function () {
  if (!pickerFood) return;
  const grams = pickerGrams();
  if (grams <= 0) return;
  const item = makeFoodItem(pickerFood, Math.round(grams * 10) / 10);
  /* بنحفظ المقدار اللي اختاره عشان يظهرله زي ما سجّله مش بالجرام */
  if (pickerUnit) {
    item.unit = pickerUnit[0];
    item.qty = Number(paQty.value) || 0;
  }
  item.meal = pickerMeal;
  logDay().extra.push(item);
  saveFoodLog();
  closeFoodPicker();
  showClientNutrition();
});
}

export let pickerMeal = 'breakfast';

let pickerCat = '';

let pickerFood = null;

/*
 * المقادير البيتية — العميل بيفكّر بـ"كوبين رز" مش بـ"٣١٦ جرام"،
 * ومفيش عميل عنده ميزان مطبخ. بنعرضله وحداته وهو يختار العدد،
 * وإحنا بنحوّل للجرام في الخلفية
 */
let pickerUnit = null;   /* ['cup', 158] أو null يعني بالجرام */

let pickerApprox = false;

export function unitName(key) {
  const unit = FOOD_UNITS[key];
  if (!unit) return key;
  return unit[readLang()] || unit.ar || key;
}

function unitStep(key) {
  return (FOOD_UNITS[key] && FOOD_UNITS[key].step) || 1;
}

/* مقادير الصنف: المكتوبة له، وإلا مقادير تصنيفه — وساعتها تقديرية */
export function foodServings(food) {
  if (!food) return { list: [], approx: false };
  const own = FOOD_SERVINGS[food.id];
  if (own && own.length) return { list: withSpoonAndCup(food, own), approx: false };
  const fallback = CAT_PORTIONS[food.cat] || [];
  return { list: fallback, approx: fallback.length > 0 };
}

/* بروتين بيتقاس بكف اليد: نضيف كمان المعلقة والكوباية للي بيطبخ (لحم أو فراخ مقطعة/مفرومة) */
function withSpoonAndCup(food, list) {
  if (food.cat !== 'protein' || !list.some(function (r) { return r[0] === 'palm'; })) return list;
  const extra = [['cup', 140], ['tbsp', 15]].filter(function (x) { return !list.some(function (r) { return r[0] === x[0]; }); });
  return list.concat(extra);
}

/* رقم نضيف: 1 مش 1.0، و1.5 تفضل 1.5 */
export function tidyNumber(value) {
  const n = Number(value) || 0;
  return (Math.round(n * 100) / 100).toString();
}

function pickerGrams() {
  const qty = Number(paQty.value) || 0;
  return pickerUnit ? (qty * pickerUnit[1]) : qty;
}

export function openFoodPicker(mealKey) {
  pickerMeal = mealKey;
  pickerCat = '';
  pickerFood = null;
  pickerSearch.value = '';
  pickerAmount.classList.add('hidden');
  document.getElementById('picker-title').textContent =
    t('picker_title') + ' — ' + mealName(mealKey);
  renderPickerChips();
  renderPickerList();
  foodPicker.classList.remove('hidden');
  document.body.classList.add('focus-open');
}

export function closeFoodPicker() {
  foodPicker.classList.add('hidden');
  document.body.classList.remove('focus-open');
}

function renderPickerChips() {
  pickerChips.innerHTML = '';
  const cats = [''].concat(Object.keys(FOOD_CATEGORIES));
  cats.forEach(function (key) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'picker-chip' + (key === pickerCat ? ' active' : '');
    chip.textContent = key ? (FOOD_CATEGORIES[key][readLang()] || FOOD_CATEGORIES[key].ar) : t('all_foods');
    chip.addEventListener('click', function () {
      pickerCat = key;
      renderPickerChips();
      renderPickerList();
    });
    pickerChips.appendChild(chip);
  });
}

function renderPickerList() {
  const term = pickerSearch.value.trim().toLowerCase();
  const matches = allFoods().filter(function (food) {
    if (pickerCat && food.cat !== pickerCat) return false;
    if (!term) return true;
    return String(food.ar || '').toLowerCase().indexOf(term) !== -1
        || String(food.ar || '').indexOf(foodTermFusha(term)) !== -1
        || String(food.en || '').toLowerCase().indexOf(term) !== -1;
  });

  pickerList.innerHTML = '';
  if (!matches.length) {
    const empty = document.createElement('li');
    empty.className = 'picker-empty';
    empty.textContent = t('no_results');
    pickerList.appendChild(empty);
    return;
  }

  matches.slice(0, 60).forEach(function (food) {
    const li = document.createElement('li');
    li.className = 'picker-item';

    const icon = document.createElement('span');
    icon.className = 'meal-food-icon has-art';
    icon.innerHTML = foodArt(food);
    icon.addEventListener('click', function (event) { event.stopPropagation(); openFoodDetail(food); });
    li.appendChild(icon);

    const info = document.createElement('div');
    const name = document.createElement('div');
    name.className = 'food-name';
    name.textContent = food[readLang()] || food.ar || food.en || '';
    info.appendChild(name);

    const per = document.createElement('div');
    per.className = 'food-per100';
    per.textContent = Math.round(food.c || 0) + ' ' + t('t_kcal') + ' / 100' + t('fuel_g');
    info.appendChild(per);
    li.appendChild(info);
    foodPrefDecorate(li, food);

    li.addEventListener('click', function () { pickFood(food); });
    pickerList.appendChild(li);
  });
}

function pickFood(food) {
  pickerFood = food;
  document.getElementById('pa-pick-name').textContent = food[readLang()] || food.ar || food.en || '';

  /* بنفتح على أول مقدار بيتي للصنف — مش على الجرام */
  const servings = foodServings(food);
  pickerUnit = servings.list.length ? servings.list[0] : null;
  paQty.value = pickerUnit ? 1 : 100;
  paQty.step = pickerUnit ? unitStep(pickerUnit[0]) : 10;

  renderUnitChips();
  renderPickerMacros();
  pickerAmount.classList.remove('hidden');
  pickerAmount.scrollIntoView({ block: 'nearest' });
}

function renderUnitChips() {
  const box = document.getElementById('pa-units');
  box.innerHTML = '';
  const servings = foodServings(pickerFood);
  pickerApprox = servings.approx;

  servings.list.forEach(function (row) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'pa-chip' + ((pickerUnit && pickerUnit[0] === row[0]) ? ' active' : '');
    chip.textContent = unitName(row[0]) + ' · ' + tidyNumber(row[1]) + t('fuel_g');
    chip.addEventListener('click', function () {
      pickerUnit = row;
      paQty.value = 1;
      paQty.step = unitStep(row[0]);
      renderUnitChips();
      renderPickerMacros();
    });
    box.appendChild(chip);
  });

  const gramChip = document.createElement('button');
  gramChip.type = 'button';
  gramChip.className = 'pa-chip' + (pickerUnit ? '' : ' active');
  gramChip.textContent = t('by_grams');
  gramChip.addEventListener('click', function () {
    pickerUnit = null;
    paQty.value = 100;
    paQty.step = 10;
    renderUnitChips();
    renderPickerMacros();
  });
  box.appendChild(gramChip);

  document.getElementById('pa-qty-unit').textContent =
    pickerUnit ? unitName(pickerUnit[0]) : t('fuel_g');
}

function stepQty(direction) {
  const step = pickerUnit ? unitStep(pickerUnit[0]) : 10;
  const next = (Number(paQty.value) || 0) + (direction * step);
  paQty.value = tidyNumber(Math.max(0, next));
  renderPickerMacros();
}

function renderPickerMacros() {
  if (!pickerFood) return;
  const grams = pickerGrams();
  const item = makeFoodItem(pickerFood, grams);
  const m = itemMacros(item);

  const eq = document.getElementById('pa-eq');
  if (pickerUnit) {
    eq.textContent = '= ' + Math.round(grams) + t('fuel_g') + (pickerApprox ? ' · ' + t('approx_note') : '');
    eq.classList.toggle('approx', pickerApprox);
  } else {
    eq.textContent = '';
    eq.classList.remove('approx');
  }
  document.getElementById('pa-minus').disabled = (Number(paQty.value) || 0) <= 0;

  document.getElementById('pa-macros').textContent =
    Math.round(m.kcal) + ' ' + t('t_kcal') + ' · ' +
    t('t_protein') + ' ' + m.protein.toFixed(1) + ' · ' +
    t('t_carbs') + ' ' + m.carbs.toFixed(1) + ' · ' +
    t('t_fat') + ' ' + m.fat.toFixed(1);
}

/* ============================================================
   جسر الماسح (adam-scan.js): مسح باركود الأكل ورموز QR الخاصة بـ ADAM
   الماسح ملف مستقل؛ هنا فقط ما يحتاجه من بيانات العميل والتسجيل
   ============================================================ */
export function scanSelfEmail() {
  const me = authEmailLower();
  return (me && readClientEmail() && readClientEmail() === me && !getCoachPreviewOn()) ? me : '';
}

/* مين هنسجّل له المجموعة اللي جاية من رمز جهاز؟
   العميل نفسه، أو العميل اللي المدرب فاتحه دلوقتي في شاشة البرنامج */
export function scanTargetInfo() {
  const me = authEmailLower();
  if (readCurrentProviderEmail() && readCurrentClient() && coachScreen && !coachScreen.classList.contains('hidden')) {
    return { email: String(readCurrentClient()).toLowerCase(), name: readCurrentClientName() || '', self: false };
  }
  if (readClientEmail() && me && readClientEmail() === me && !getCoachPreviewOn()) {
    return { email: readClientEmail(), name: readClientName() || '', self: true };
  }
  return null;
}

export function scanSignedIn() {
  try { return !!(auth && auth.currentUser); } catch (e) { return false; }
}

/* مجموعة من رمز جهاز لعميل المدرب: بنقرا مجموعات النهاردة وبنضيف عليها */
export async function scanLogSetFor(email, ex, weight, reps) {
  const k = liftKey(ex);
  if (!k || !email) return false;
  const ref = doc(db, 'progress', email);
  let cur = null;
  try {
    const snap = await getDoc(ref);
    cur = (snap.exists() && snap.data().liftLast) || null;
  } catch (e) { cur = null; }
  const prev = (cur && cur[k] && cur[k].date === todayStamp && Array.isArray(cur[k].sets)) ? cur[k].sets : [];
  const patch = {};
  patch[k] = { date: todayStamp, sets: prev.concat([{ weight: String(weight || ''), reps: String(reps || '') }]) };
  await setDoc(ref, { liftLast: patch }, { merge: true });
  return true;
}

export function scanGuessMeal() {
  const h = new Date().getHours();
  if (h < 11) return 'breakfast';
  if (h < 16) return 'lunch';
  if (h < 21) return 'dinner';
  return 'snack';
}
