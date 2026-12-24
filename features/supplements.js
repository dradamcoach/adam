/*
 * مكتبة المكملات وخطة المكملات عند المدرب والعميل.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من initSupplements().
 */
import { SUPPLEMENT_LIBRARY as BASE_SUPPLEMENT_LIBRARY, SUPPLEMENT_CATEGORIES, EVIDENCE_GRADES } from '../supplement-library.js';
import { SUPPLEMENT_LIBRARY_EXTRA } from '../library/supplements-extra.js';

const SUPPLEMENT_LIBRARY = BASE_SUPPLEMENT_LIBRARY.concat(SUPPLEMENT_LIBRARY_EXTRA);

let t, fill, showScreen, supplementsScreen, coachScreen, coachMessage, guardLibrary, iconSvg, localiseReps, tr, showNutrition, getLang, getCoachNutrition;

export function initSupplements(deps) {
  ({ t, fill, showScreen, supplementsScreen, coachScreen, coachMessage, guardLibrary, iconSvg, localiseReps, tr, showNutrition, getLang, getCoachNutrition } = deps);
}

/* ==================== مكتبة المكملات والفيتامينات ==================== */
/*
 * مرجع تعليمي للمدرب/المتخصص: كل مكمل مكتوب جنبه الجرعة الشائعة
 * والتوقيت وبيستخدم ليه وتحذيراته وقوة الدليل العلمي عليه. المدرب
 * بيختار اللي يناسب العميل فيتحفظ جوه مستند التغذية بتاعه (supplements)
 * والعميل بيشوفه في تبويب التغذية للقراءة بس.
 */

const suppSearch = document.getElementById('supp-search');
const suppChips = document.getElementById('supp-chips');
const suppList = document.getElementById('supp-list');
const suppMessage = document.getElementById('supp-message');
const suppPlanList = document.getElementById('supp-plan-list');
const suppPlanEmpty = document.getElementById('supp-plan-empty');
let activeSuppCat = '';

export function suppCategoryName(key) {
  return (SUPPLEMENT_CATEGORIES[key] && SUPPLEMENT_CATEGORIES[key][getLang()]) || key;
}

export function suppGradeName(key) {
  return (EVIDENCE_GRADES[key] && EVIDENCE_GRADES[key][getLang()]) || key;
}

export function supplementById(id) {
  return SUPPLEMENT_LIBRARY.filter(function (s) { return s.id === id; })[0] || null;
}

export function suppText(field) {
  return (field && (field[getLang()] || field.ar || field.en)) || '';
}

export function openSupplementLibrary() {
  showScreen(supplementsScreen);
  suppSearch.value = '';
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

export function renderSuppList() {
  const term = suppSearch.value.trim().toLowerCase();

  const matches = SUPPLEMENT_LIBRARY.filter(function (item) {
    if (activeSuppCat && item.cat !== activeSuppCat) return false;
    if (!term) return true;
    return String(item.ar).toLowerCase().indexOf(term) !== -1
        || String(item.en).toLowerCase().indexOf(term) !== -1;
  });

  suppList.innerHTML = '';

  matches.forEach(function (item) {
    const li = document.createElement('li');
    li.className = 'supp-card';

    const head = document.createElement('div');
    head.className = 'supp-head';

    const icon = document.createElement('span');
    icon.className = 'supp-icon';
    icon.appendChild(iconSvg('pill', 'ui-icon'));
    head.appendChild(icon);

    const titleBox = document.createElement('div');
    titleBox.className = 'supp-title-box';

    const title = document.createElement('div');
    title.className = 'supp-name';
    title.textContent = item[getLang()] || item.ar;
    titleBox.appendChild(title);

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
    titleBox.appendChild(meta);

    head.appendChild(titleBox);
    li.appendChild(head);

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
      suppMessage.textContent = fill('supp_added', { name: item[getLang()] || item.ar });
    });
    li.appendChild(addBtn);

    suppList.appendChild(li);
  });

  if (!matches.length) suppMessage.textContent = t('no_matches');
}

export function suppPlan() {
  if (!getCoachNutrition()) return [];
  if (!Array.isArray(getCoachNutrition().supplements)) getCoachNutrition().supplements = [];
  return getCoachNutrition().supplements;
}

export function addSupplementToPlan(item) {
  const plan = suppPlan();
  if (plan.some(function (p) { return p.supId === item.id; })) return;
  plan.push({
    supId: item.id,
    name: item[getLang()] || item.ar,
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
    name.textContent = source ? (source[getLang()] || source.ar) : (entry.name || '');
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

if (document.getElementById('open-supplements-btn')) {
  document.getElementById('open-supplements-btn').addEventListener('click', function () {
    if (!guardLibrary('supplements', coachMessage)) return;
    openSupplementLibrary();
  });
}

document.getElementById('supp-back-btn').addEventListener('click', function () {
  showScreen(coachScreen);
  showNutrition();
});

suppSearch.addEventListener('input', renderSuppList);
