/*
 * مكتبتي الخاصة (تمارين الأخصائي).
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من initMyLibrary().
 */
import { doc, collection, getDocs } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { MUSCLES, EQUIPMENT } from '../i18n/body-terms.js?v=1';
import { makeExercise } from './shapes.js?v=1';
import { showRehab } from './devices.js?v=1';

let setDoc, deleteDoc, db, MAX_SOURCE_BYTES, IMAGE_MAX_SIDE, t, DELETE_ICON_SVG, setStatusMessage, muscleName, equipName, exerciseHasAnatomyDetail, coachScreen, mylibScreen, guardLibrary, problemText, showScreen, adamEmptyArt, openPreview, coachMessage, saveCurrentDay, showCoachDay, readRehabFields, addToTarget, compressImage, isFullAdminAccount, exMediaUpgrade, authEmailLower, getCoachMode;

export function initMyLibrary(deps) {
  ({ setDoc, deleteDoc, db, MAX_SOURCE_BYTES, IMAGE_MAX_SIDE, t, DELETE_ICON_SVG, setStatusMessage, muscleName, equipName, exerciseHasAnatomyDetail, coachScreen, mylibScreen, guardLibrary, problemText, showScreen, adamEmptyArt, openPreview, coachMessage, saveCurrentDay, showCoachDay, readRehabFields, addToTarget, compressImage, isFullAdminAccount, exMediaUpgrade, authEmailLower, getCoachMode } = deps);

  myLibList = document.getElementById('mylib-list');
  myLibMessage = document.getElementById('mylib-message');
  myName = document.getElementById('my-name');
  myMuscle = document.getElementById('my-muscle');
  myEquip = document.getElementById('my-equip');
  myNotes = document.getElementById('my-notes');
  myHowTo = document.getElementById('my-howto');
  myGoal = document.getElementById('my-goal');
  myPrimary = document.getElementById('my-primary');
  mySecondary = document.getElementById('my-secondary');
  myOrigin = document.getElementById('my-origin');
  myInsertion = document.getElementById('my-insertion');
  myFile = document.getElementById('my-file');
  myFileLabel = document.querySelector('#my-file-label span');
  myPreviewBox = document.getElementById('my-preview-box');
  myPreview = document.getElementById('my-preview');

  document.getElementById('open-mylib-btn').addEventListener('click', function () {
    if (!guardLibrary('exercises', coachMessage)) return;
    openMyLib();
  });
  document.getElementById('rehab-mylib-btn').addEventListener('click', openMyLib);

  document.getElementById('mylib-back-btn').addEventListener('click', function () {
    showScreen(coachScreen);
    if (getCoachMode() === 'rehab') showRehab(); else showCoachDay();
  });

  myFile.addEventListener('change', async function () {
    const file = myFile.files[0];
    if (!file) return;

    if (file.size > MAX_SOURCE_BYTES) {
      myLibMessage.textContent = t('image_too_big');
      myFile.value = '';
      return;
    }

    myLibMessage.textContent = t('preparing_image');
    try {
      pickedImage = await compressImage(file, IMAGE_MAX_SIDE, 0.7);
      myPreview.src = pickedImage;
      myPreviewBox.classList.remove('hidden');
      myFileLabel.textContent = t('image_chosen');
      myLibMessage.textContent = '';
    } catch (error) {
      myLibMessage.textContent = t('image_failed');
      clearPickedImage();
    }
  });

  document.getElementById('my-remove-image').addEventListener('click', function () {
    clearPickedImage();
  });

  document.getElementById('my-add-btn').addEventListener('click', async function () {
    const name = myName.value.trim();
    if (!name) {
      myLibMessage.textContent = t('need_ex_name');
      return;
    }

    const id = 'ex_' + Date.now();

    try {
      myLibMessage.textContent = t('saving');
      await setDoc(doc(db, 'myExercises', id), {
        createdBy: authEmailLower(),
        name: name,
        muscle: myMuscle.value,
        equipment: myEquip.value,
        notes: myNotes.value.trim(),
        howTo: myHowTo.value.trim(),
        goal: myGoal.value.trim(),
        primaryMuscles: myPrimary.value.trim(),
        secondaryMuscles: mySecondary.value.trim(),
        origin: myOrigin.value.trim(),
        insertion: myInsertion.value.trim(),
        imageUrl: pickedImage
      });

      myName.value = '';
      myNotes.value = '';
      myHowTo.value = '';
      myGoal.value = '';
      myPrimary.value = '';
      mySecondary.value = '';
      myOrigin.value = '';
      myInsertion.value = '';
      clearPickedImage();
      libCacheDrop('myExercises');
      await loadMyLib();
      setStatusMessage(myLibMessage, t('mylib_saved'), 'success');
    } catch (error) {
      myLibMessage.textContent = problemText(error);
    }
  });
}

/* ============================ مكتبتي الخاصة ============================ */

let myLibData = [];
let pickedImage = '';

let myLibList;
let myLibMessage;
let myName;
let myMuscle;
let myEquip;
let myNotes;
let myHowTo;
let myGoal;
let myPrimary;
let mySecondary;
let myOrigin;
let myInsertion;
let myFile;
let myFileLabel;
let myPreviewBox;
let myPreview;

function openMyLib() {
  saveCurrentDay();
  if (getCoachMode() === 'rehab') readRehabFields();
  showScreen(mylibScreen);
  fillMyLibSelects();
  loadMyLib();
}

function clearPickedImage() {
  pickedImage = '';
  myFile.value = '';
  myPreview.removeAttribute('src');
  myPreviewBox.classList.add('hidden');
  myFileLabel.textContent = t('choose_image');
}

export function fillMyLibSelects() {
  const keepMuscle = myMuscle.value;
  const keepEquip = myEquip.value;

  myMuscle.innerHTML = '';
  myEquip.innerHTML = '';

  Object.keys(MUSCLES).forEach(function (key) {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = muscleName(key);
    myMuscle.appendChild(option);
  });

  Object.keys(EQUIPMENT).forEach(function (key) {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = equipName(key);
    myEquip.appendChild(option);
  });

  if (keepMuscle) myMuscle.value = keepMuscle;
  if (keepEquip) myEquip.value = keepEquip;
}

/* كاش المكتبة: تمارين المكتبة وصورها كولكشنز كبيرة، وكانت بتتقرا كاملة كل مرة.
   بنخزنها على الجهاز ٢٤ ساعة، وبنمسح الكاش مع أي كتابة عشان المدرب ميشوفش
   نسخة قديمة على جهازه. لو التخزين ممنوع أو اتملى، بنكمل من غير كاش. */
var LIB_CACHE_TTL = 24 * 3600 * 1000;
function libCacheKey(key) { return 'adam_lib_' + key; }
export function libCacheGet(key) {
  try {
    var raw = localStorage.getItem(libCacheKey(key));
    if (!raw) return null;
    var box = JSON.parse(raw);
    if (!box || !box.t || (Date.now() - box.t) > LIB_CACHE_TTL) return null;
    return box.v;
  } catch (e) { return null; }
}
export function libCacheSet(key, value) {
  try {
    var raw = JSON.stringify({ t: Date.now(), v: value });
    if (raw.length > 3500000) return;   /* localStorage حوالي ٥ ميجا للموقع كله */
    localStorage.setItem(libCacheKey(key), raw);
  } catch (e) { /* ممتلئ أو ممنوع */ }
}
export function libCacheDrop(key) {
  try { localStorage.removeItem(libCacheKey(key)); } catch (e) { /* تجاهل */ }
}

async function loadMyLib() {
  myLibList.innerHTML = '';
  myLibMessage.textContent = t('loading');
  const cachedLib = libCacheGet('myExercises');
  if (cachedLib) {
    myLibData = cachedLib;
    myLibMessage.textContent = '';
    renderMyLib();
    return;
  }
  try {
    const snapshot = await getDocs(collection(db, 'myExercises'));
    myLibData = snapshot.docs.map(function (item) {
      const data = item.data();
      data.id = item.id;
      return data;
    });
    libCacheSet('myExercises', myLibData);
    myLibMessage.textContent = '';
    renderMyLib();
  } catch (error) {
    myLibMessage.textContent = problemText(error);
  }
}

export function renderMyLib() {
  myLibList.innerHTML = '';

  if (myLibData.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = t('mylib_empty');
    adamEmptyArt(empty, 'mylib');
    myLibList.appendChild(empty);
    return;
  }

  myLibData.forEach(function (exercise) {
    const item = document.createElement('li');

    const left = document.createElement('div');
    left.className = 'lib-item';

    if (exercise.imageUrl) {
      const thumb = document.createElement('img');
      thumb.className = 'lib-thumb';
      thumb.src = exMediaUpgrade(exercise.imageUrl);
      thumb.alt = '';
      thumb.addEventListener('error', function () {
        thumb.remove();
      });
      thumb.addEventListener('click', function (event) {
        event.stopPropagation();
        openPreview(exercise);
      });
      left.appendChild(thumb);
    }

    const info = document.createElement('div');

    const name = document.createElement('div');
    name.className = 'my-ex-name';
    name.textContent = exercise.name;
    info.appendChild(name);

    const meta = document.createElement('div');
    meta.className = 'my-ex-meta';
    meta.textContent = muscleName(exercise.muscle) + ' · ' + equipName(exercise.equipment) +
      (exerciseHasAnatomyDetail(exercise) ? ' · ' + t('anatomy_section_title') : '');
    info.appendChild(meta);

    if (exercise.notes) {
      const notes = document.createElement('div');
      notes.className = 'my-ex-notes';
      notes.textContent = exercise.notes;
      info.appendChild(notes);
    }

    left.appendChild(info);
    item.appendChild(left);

    const deleteButton = document.createElement('button');
    deleteButton.innerHTML = DELETE_ICON_SVG;
    deleteButton.className = 'delete';
    /* المكتبة مشتركة: المسح لصاحب التمرين أو الإدارة بس */
    if (!isFullAdminAccount() && exercise.createdBy !== authEmailLower()) deleteButton.classList.add('hidden');
    deleteButton.addEventListener('click', async function (event) {
      event.stopPropagation();
      if (!confirm(t('confirm_delete'))) return;
      try {
        await deleteDoc(doc(db, 'myExercises', exercise.id));
        libCacheDrop('myExercises');
        await loadMyLib();
      } catch (error) {
        myLibMessage.textContent = problemText(error);
      }
    });
    item.appendChild(deleteButton);

    item.addEventListener('click', function () {
      showScreen(coachScreen);
      addToTarget(makeExercise({
        name: exercise.name,
        imageUrl: exercise.imageUrl || '',
        howTo: exercise.howTo || '',
        goal: exercise.goal || '',
        primaryMuscles: exercise.primaryMuscles || '',
        secondaryMuscles: exercise.secondaryMuscles || '',
        origin: exercise.origin || '',
        insertion: exercise.insertion || '',
        injuryBenefit: exercise.injuryBenefit || ''
      }));
    });

    myLibList.appendChild(item);
  });
}
