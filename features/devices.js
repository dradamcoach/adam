/*
 * أجهزة العلاج الطبيعي ومحرر التأهيل عند الأخصائي.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من initDevices().
 */
import { doc } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { makeExercise } from './shapes.js?v=1';

let setDoc, MODALITIES, MODALITY_PROTOCOLS, db, t, DELETE_ICON_SVG, setStatusMessage, problemText, coachExerciseItem, coachMessage, docTooBig, rehabBodyPart, rehabInjury, rehabAbout, rehabCurrent, rehabPhases, readRehabFields, fillPhasePickers, renderRehabPhotos, addToTarget, iconSvg, notifyProgramChange, tr, modalityValueText, physioCanEdit, physioCanView, getLang, getCoachRehab, getCurrentClient, getCoachPhysio;

export function initDevices(deps) {
  ({ setDoc, MODALITIES, MODALITY_PROTOCOLS, db, t, DELETE_ICON_SVG, setStatusMessage, problemText, coachExerciseItem, coachMessage, docTooBig, rehabBodyPart, rehabInjury, rehabAbout, rehabCurrent, rehabPhases, readRehabFields, fillPhasePickers, renderRehabPhotos, addToTarget, iconSvg, notifyProgramChange, tr, modalityValueText, physioCanEdit, physioCanView, getLang, getCoachRehab, getCurrentClient, getCoachPhysio } = deps);

  document.getElementById('add-phase-btn').addEventListener('click', function () {
    readRehabFields();
    getCoachRehab().phases.push({ name: '', goal: '', criteria: '', exercises: [] });
    showRehab();
  });

  document.getElementById('rehab-add-btn').addEventListener('click', function () {
    const nameInput = document.getElementById('rex-name');
    const setsInput = document.getElementById('rex-sets');
    const repsInput = document.getElementById('rex-reps');

    if (!nameInput.value.trim() || !setsInput.value || !repsInput.value.trim()) {
      coachMessage.textContent = t('fill_ex');
      return;
    }

    addToTarget(makeExercise({
      name: nameInput.value.trim(),
      sets: Number(setsInput.value),
      reps: repsInput.value.trim(),
      rest: document.getElementById('rex-rest').value.trim(),
      load: document.getElementById('rex-load').value.trim(),
      rpe: document.getElementById('rex-rpe').value.trim(),
      tempo: document.getElementById('rex-tempo').value.trim()
    }));

    nameInput.value = '';
    setsInput.value = '';
    repsInput.value = '';
    document.getElementById('rex-rest').value = '';
    document.getElementById('rex-load').value = '';
    document.getElementById('rex-rpe').value = '';
    document.getElementById('rex-tempo').value = '';
  });

  rehabCurrent.addEventListener('change', function () {
    getCoachRehab().currentPhase = Number(rehabCurrent.value) || 0;
    showRehab();
  });

  document.getElementById('save-rehab-btn').addEventListener('click', async function () {
    readRehabFields();
    if (docTooBig(getCoachRehab(), coachMessage)) return;
    coachMessage.textContent = t('saving');
    try {
      await setDoc(doc(db, 'rehab', getCurrentClient()), getCoachRehab());
      setStatusMessage(coachMessage, t('saved_rehab'), 'success');
      notifyProgramChange('rehab', 'rehab');
    } catch (error) {
      coachMessage.textContent = problemText(error);
    }
  });
}

/* ============================================================
   أجهزة العلاج الطبيعي
   الأخصائي بيختار جهاز، يشوف بروتوكولاته وإعداداته وموانعه،
   ويضيف الجلسة لخطة العميل. موانع الاستعمال بتتعرض جنب كل جهاز
   مش مخبّية في ورقة تانية — ده أهم جزء في الشاشة دي
   ============================================================ */

let activeModality = '';

/* الأجهزة لأخصائي العلاج الطبيعي والتأهيل وصاحب المنصة بس */
function canUseModalities() {
  return physioCanEdit() || physioCanView();
}

export function modalityName(item) { return item[getLang()] || item.ar || item.id; }

export function modalityById(id) {
  return MODALITIES.filter(function (m) { return m.id === id; })[0] || null;
}

export function renderModalityBox() {
  const box = document.getElementById('modality-box');
  if (!box) return;
  const allowed = canUseModalities();
  box.classList.toggle('hidden', !allowed);
  if (!allowed) return;

  const chips = document.getElementById('modality-chips');
  chips.innerHTML = '';
  MODALITIES.forEach(function (item) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'mod-chip' + (activeModality === item.id ? ' on' : '');
    chip.textContent = modalityName(item);
    chip.addEventListener('click', function () {
      activeModality = (activeModality === item.id) ? '' : item.id;
      renderModalityBox();
    });
    chips.appendChild(chip);
  });

  renderModalityDetail();
  renderModalityPlan();
}

function renderModalityDetail() {
  const box = document.getElementById('modality-detail');
  if (!box) return;
  box.innerHTML = '';
  const item = modalityById(activeModality);
  if (!item) return;

  const what = document.createElement('p');
  what.className = 'mod-what';
  what.textContent = item.what[getLang()] || item.what.ar;
  box.appendChild(what);

  /* موانع الاستعمال الأول — قبل أي إعدادات */
  const warn = document.createElement('div');
  warn.className = 'mod-contra';
  const warnHead = document.createElement('div');
  warnHead.className = 'mod-contra-head';
  warnHead.appendChild(iconSvg('warning', 'ui-icon'));
  const warnTitle = document.createElement('span');
  warnTitle.textContent = t('modality_contra');
  warnHead.appendChild(warnTitle);
  warn.appendChild(warnHead);
  const warnList = document.createElement('ul');
  (item.contraindications[getLang()] || item.contraindications.ar).forEach(function (line) {
    const li = document.createElement('li');
    li.textContent = line;
    warnList.appendChild(li);
  });
  warn.appendChild(warnList);
  box.appendChild(warn);

  const indTitle = document.createElement('div');
  indTitle.className = 'mod-sub';
  indTitle.textContent = t('modality_indications');
  box.appendChild(indTitle);
  const indList = document.createElement('ul');
  indList.className = 'mod-ind';
  (item.indications[getLang()] || item.indications.ar).forEach(function (line) {
    const li = document.createElement('li');
    li.textContent = line;
    indList.appendChild(li);
  });
  box.appendChild(indList);

  const protos = MODALITY_PROTOCOLS.filter(function (p) { return p.modality === item.id; });
  if (!protos.length) return;

  const pTitle = document.createElement('div');
  pTitle.className = 'mod-sub';
  pTitle.textContent = t('modality_protocols');
  box.appendChild(pTitle);

  protos.forEach(function (proto) {
    const card = document.createElement('div');
    card.className = 'mod-proto';

    const name = document.createElement('strong');
    name.className = 'mp-name';
    name.textContent = proto[getLang()] || proto.ar;
    card.appendChild(name);

    const note = document.createElement('p');
    note.className = 'mp-note';
    note.textContent = proto.note[getLang()] || proto.note.ar;
    card.appendChild(note);

    const grid = document.createElement('div');
    grid.className = 'mp-settings';
    proto.settings.forEach(function (row) {
      const cell = document.createElement('div');
      cell.className = 'mp-set';
      const l = document.createElement('span');
      l.textContent = row[getLang()] || row.ar;
      const v = document.createElement('strong');
      v.textContent = modalityValueText(row.value);
      cell.appendChild(l);
      cell.appendChild(v);
      grid.appendChild(cell);
    });
    card.appendChild(grid);

    const meta = document.createElement('div');
    meta.className = 'mp-meta';
    meta.textContent = modalityValueText(proto.sessions) + '  ·  ' + modalityValueText(proto.frequency);
    card.appendChild(meta);

    const add = document.createElement('button');
    add.type = 'button';
    add.className = 'secondary mp-add';
    add.textContent = t('modality_add');
    add.addEventListener('click', function () { addModalityToPlan(proto); });
    card.appendChild(add);

    box.appendChild(card);
  });
}

function addModalityToPlan(proto) {
  if (!getCoachPhysio().modalities) getCoachPhysio().modalities = [];
  const exists = getCoachPhysio().modalities.some(function (m) { return m.protocolId === proto.id; });
  if (exists) {
    setStatusMessage(document.getElementById('modality-message'), t('modality_already'), '');
    return;
  }
  getCoachPhysio().modalities.push({
    protocolId: proto.id,
    modality: proto.modality,
    addedAt: new Date().toISOString()
  });
  renderModalityPlan();
  setStatusMessage(document.getElementById('modality-message'), t('modality_added'), 'success');
}

function renderModalityPlan() {
  const box = document.getElementById('modality-plan');
  if (!box) return;
  box.innerHTML = '';
  const list = (getCoachPhysio() && getCoachPhysio().modalities) || [];
  if (!list.length) return;

  const title = document.createElement('div');
  title.className = 'mod-sub';
  title.textContent = t('modality_plan_title');
  box.appendChild(title);

  list.forEach(function (row, index) {
    const proto = MODALITY_PROTOCOLS.filter(function (p) { return p.id === row.protocolId; })[0];
    const device = modalityById(row.modality);
    const item = document.createElement('div');
    item.className = 'mod-plan-row';

    const text = document.createElement('span');
    text.textContent = (device ? modalityName(device) : row.modality)
      + (proto ? ' — ' + (proto[getLang()] || proto.ar) : '');
    item.appendChild(text);

    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'mod-del';
    del.appendChild(iconSvg('close', 'ui-icon'));
    del.addEventListener('click', function () {
      getCoachPhysio().modalities.splice(index, 1);
      renderModalityPlan();
    });
    item.appendChild(del);

    box.appendChild(item);
  });
}

export function showRehab() {
  rehabBodyPart.value = getCoachRehab().bodyPart || '';
  rehabInjury.value = tr(getCoachRehab().injury);
  rehabAbout.value = tr(getCoachRehab().about);

  rehabPhases.innerHTML = '';

  if (!getCoachRehab().phases.length) {
    const empty = document.createElement('p');
    empty.className = 'section-empty';
    empty.textContent = t('no_phases');
    rehabPhases.appendChild(empty);
  }

  getCoachRehab().phases.forEach(function (phase, index) {
    const block = document.createElement('div');
    block.className = 'phase-block';
    if (index === getCoachRehab().currentPhase) block.classList.add('current');

    const head = document.createElement('div');
    head.className = 'phase-head';

    const num = document.createElement('div');
    num.className = 'phase-num';
    num.textContent = t('phase') + ' ' + (index + 1);
    head.appendChild(num);

    const right = document.createElement('div');
    right.style.display = 'flex';
    right.style.alignItems = 'center';
    right.style.gap = '6px';

    if (index === getCoachRehab().currentPhase) {
      const tag = document.createElement('span');
      tag.className = 'phase-tag';
      tag.textContent = t('now');
      right.appendChild(tag);
    }

    const removePhase = document.createElement('button');
    removePhase.type = 'button';
    removePhase.className = 'delete';
    removePhase.innerHTML = DELETE_ICON_SVG;
    removePhase.addEventListener('click', function () {
      if (!confirm(t('confirm_delete_phase'))) return;
      readRehabFields();
      getCoachRehab().phases.splice(index, 1);
      if (getCoachRehab().currentPhase >= getCoachRehab().phases.length) {
        getCoachRehab().currentPhase = Math.max(0, getCoachRehab().phases.length - 1);
      }
      fillPhasePickers();
      showRehab();
    });
    right.appendChild(removePhase);

    head.appendChild(right);
    block.appendChild(head);

    const nameInput = document.createElement('input');
    nameInput.value = tr(phase.name);
    nameInput.placeholder = t('phase_name');
    nameInput.addEventListener('input', function () {
      phase.name = nameInput.value;
    });
    block.appendChild(nameInput);

    const goalInput = document.createElement('input');
    goalInput.value = tr(phase.goal);
    goalInput.placeholder = t('phase_goal');
    goalInput.addEventListener('input', function () {
      phase.goal = goalInput.value;
    });
    block.appendChild(goalInput);

    const criteriaInput = document.createElement('input');
    criteriaInput.value = tr(phase.criteria);
    criteriaInput.placeholder = t('phase_criteria');
    criteriaInput.addEventListener('input', function () {
      phase.criteria = criteriaInput.value;
    });
    block.appendChild(criteriaInput);

    if (!phase.exercises.length) {
      const empty = document.createElement('div');
      empty.className = 'section-empty';
      empty.textContent = t('section_empty');
      block.appendChild(empty);
    } else {
      const ul = document.createElement('ul');
      phase.exercises.forEach(function (exercise, exIndex) {
        ul.appendChild(coachExerciseItem(exercise, function () {
          phase.exercises.splice(exIndex, 1);
          showRehab();
        }, null));
      });
      block.appendChild(ul);

      const hint = document.createElement('div');
      hint.className = 'edit-hint';
      hint.textContent = t('tap_to_edit');
      block.appendChild(hint);
    }

    rehabPhases.appendChild(block);
  });

  fillPhasePickers();
  renderRehabPhotos();
  document.dispatchEvent(new Event('adam-builder-paint'));
}
