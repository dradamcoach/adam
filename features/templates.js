/*
 * صور التأهيل وبرامج المدرب وصور المكتبات.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من bindTemplates() (الدوال get*() بترجّع القيمة الحالية من app.js).
 */
import { doc, collection, getDocs } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getDoc } from './db-read.js?v=1';
import { SECTION_KEYS, makeExercise, normalizeTplTag } from './shapes.js?v=3';

let libCacheGet, libCacheSet, libCacheDrop, showRehab, setDoc, addDoc, SPORT_TEMPLATES, db, MAX_SOURCE_BYTES, IMAGE_MAX_SIDE, t, fill, setStatusMessage, days, findLibraryImage, matchLibraryExercise, sportName, sportGroupName, sportById, libraryScreen, foodScreen, guardLibrary, problemText, libraryEntryById, coachTarget, saveCurrentDay, showCoachDay, docTooBig, updateTemplatePhotoPreview, openLibrary, ensureRemoteLibrary, sportGroupPhotoUrl, sportPhotoUrl, photoTag, renderLibrary, compressImage, renderFoodList, prepLibEntry, ensureExtraLibrary, ensureExerciseDetails, buildLibExercise, templateValues, tr, phToday, phDateText, authEmailLower, readLang, readCurrentProviderEmail, readCurrentProviderData, readCoachWeek, readCoachRehab, getCoachDay, readCoachMode, getCoachMessage, getTargetSection, getTargetPhase, getCoachSport, getMyTemplates, getLibMessage, getFoodMessage;

export function bindTemplates(deps) {
  ({ libCacheGet, libCacheSet, libCacheDrop, showRehab, setDoc, addDoc, SPORT_TEMPLATES, db, MAX_SOURCE_BYTES, IMAGE_MAX_SIDE, t, fill, setStatusMessage, days, findLibraryImage, matchLibraryExercise, sportName, sportGroupName, sportById, libraryScreen, foodScreen, guardLibrary, problemText, libraryEntryById, coachTarget, saveCurrentDay, showCoachDay, docTooBig, updateTemplatePhotoPreview, openLibrary, ensureRemoteLibrary, sportGroupPhotoUrl, sportPhotoUrl, photoTag, renderLibrary, compressImage, renderFoodList, prepLibEntry, ensureExtraLibrary, ensureExerciseDetails, buildLibExercise, templateValues, tr, phToday, phDateText, authEmailLower, readLang, readCurrentProviderEmail, readCurrentProviderData, readCoachWeek, readCoachRehab, getCoachDay, readCoachMode, getCoachMessage, getTargetSection, getTargetPhase, getCoachSport, getMyTemplates, getLibMessage, getFoodMessage } = deps);
}

/* ---------- صور التأهيل (من v6) ----------
 * مستند لوحده rehabPhotos/{email} = { entries: [...] } — مش جوه مستند rehab
 * عشان العميل مايحمّلش الصور مع برنامجه، وعشان حد المستند (1 ميجا) يفضل بعيد.
 * القاعدة لازم تتنشر في Firestore الأول؛ لحد ما تتنشر بيظهر تنبيه وماحدش بيتحفظ.
 */
const RP_MAX = 12;

const RP_IMAGE_MAX_SIDE = 480;

let rehabPhotos = [];

let rehabPhotosEmail = '';

let rehabPhotosBlocked = false;

let rpPending = '';

export async function rehabPhotosLoad(email) {
  rehabPhotos = [];
  rehabPhotosEmail = email;
  rehabPhotosBlocked = false;
  rpPending = '';
  try {
    const snap = await getDoc(doc(db, 'rehabPhotos', email));
    if (rehabPhotosEmail !== email) return;
    rehabPhotos = snap.exists() && Array.isArray(snap.data().entries) ? snap.data().entries : [];
  } catch (error) {
    if (error && error.code === 'permission-denied') rehabPhotosBlocked = true;
  }
  renderRehabPhotos();
}

function rpExerciseNames() {
  const names = [];
  (readCoachRehab().phases || []).forEach(function (phase) {
    (phase.exercises || []).forEach(function (ex) {
      const n = ex && ex.name ? tr(ex.name) : '';
      if (n && names.indexOf(n) === -1) names.push(n);
    });
  });
  return names;
}

function rpSetMessage(text, kind) {
  const m = document.getElementById('rp-message');
  if (!m) return;
  if (kind) setStatusMessage(m, text, kind); else m.textContent = text;
}

export function renderRehabPhotos() {
  const list = document.getElementById('rp-list');
  if (!list) return;
  const sel = document.getElementById('rp-ex');
  const keep = sel.value;
  sel.innerHTML = '';
  const none = document.createElement('option');
  none.value = '';
  none.textContent = t('rp_ex_none');
  sel.appendChild(none);
  rpExerciseNames().forEach(function (n) {
    const o = document.createElement('option');
    o.value = n;
    o.textContent = n;
    sel.appendChild(o);
  });
  sel.value = keep;
  const date = document.getElementById('rp-date');
  if (!date.value) date.value = phToday();

  const pend = document.getElementById('rp-pending');
  pend.classList.toggle('hidden', !rpPending);
  if (rpPending) document.getElementById('rp-pending-img').src = rpPending;
  document.getElementById('rp-drop-text').textContent = rpPending ? t('rp_pick_again') : t('rp_pick');

  if (rehabPhotosBlocked) rpSetMessage(t('rp_not_active'), 'warning');

  const cnt = document.getElementById('rp-count');
  cnt.innerHTML = '';
  const cb = document.createElement('b');
  cb.textContent = String(rehabPhotos.length);
  const cs = document.createElement('span');
  cs.textContent = t('rp_count');
  cnt.appendChild(cb);
  cnt.appendChild(cs);
  list.innerHTML = '';
  if (!rehabPhotos.length) {
    const li = document.createElement('li');
    li.className = 'section-empty';
    li.textContent = t('rp_empty');
    list.appendChild(li);
    return;
  }
  rehabPhotos.forEach(function (p, i) {
    const li = document.createElement('li');
    li.className = 'rp-item';
    const th = document.createElement('div');
    th.className = 'rp-thumb';
    const img = document.createElement('img');
    img.src = p.src;
    img.alt = p.caption || t('rp_title');
    img.loading = 'lazy';
    th.appendChild(img);
    li.appendChild(th);
    const meta = document.createElement('div');
    meta.className = 'rp-meta';
    const b = document.createElement('b');
    b.textContent = p.caption || t('rp_no_caption');
    meta.appendChild(b);
    const sub = document.createElement('p');
    sub.textContent = phDateText(p.date) + (p.ex ? ' · ' + p.ex : '');
    meta.appendChild(sub);
    li.appendChild(meta);
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'rp-del';
    del.setAttribute('aria-label', t('rp_delete'));
    del.title = t('rp_delete');
    del.textContent = '×';
    del.addEventListener('click', async function () {
      if (!window.confirm(t('rp_delete_confirm'))) return;
      const next = rehabPhotos.slice();
      next.splice(i, 1);
      if (await rpSave(next)) rpSetMessage(t('rp_deleted'), 'success');
    });
    li.appendChild(del);
    list.appendChild(li);
  });
}

async function rpSave(next) {
  const email = rehabPhotosEmail;
  if (!email) return false;
  const data = { entries: next, updatedAt: new Date().toISOString(), updatedBy: authEmailLower() };
  if (docTooBig(data, document.getElementById('rp-message'))) return false;
  rpSetMessage(t('saving'));
  try {
    await setDoc(doc(db, 'rehabPhotos', email), data);
    if (rehabPhotosEmail !== email) return false;
    rehabPhotos = next;
    rehabPhotosBlocked = false;
    renderRehabPhotos();
    return true;
  } catch (error) {
    if (error && error.code === 'permission-denied') {
      rehabPhotosBlocked = true;
      rpSetMessage(t('rp_not_active'), 'warning');
    } else {
      rpSetMessage(t('problem') + (error && error.message ? error.message : ''));
    }
    return false;
  }
}

export function runTemplates1() {
(function () {
  const file = document.getElementById('rp-file');
  if (!file) return;
  file.addEventListener('change', async function () {
    const f = file.files && file.files[0];
    file.value = '';
    if (!f) return;
    if (!/^image\//.test(f.type)) { rpSetMessage(t('rp_not_image')); return; }
    if (f.size > MAX_SOURCE_BYTES) { rpSetMessage(t('image_too_big')); return; }
    rpSetMessage(t('preparing_image'));
    try {
      rpPending = await compressImage(f, RP_IMAGE_MAX_SIDE, 0.66);
      rpSetMessage(t('rp_ready'));
      renderRehabPhotos();
    } catch (error) {
      rpSetMessage(t('image_failed'));
    }
  });
  document.getElementById('rp-add').addEventListener('click', async function () {
    if (!rpPending) { rpSetMessage(t('rp_pick_first')); return; }
    if (rehabPhotos.length >= RP_MAX) { rpSetMessage(fill('rp_full', { n: RP_MAX })); return; }
    const cap = document.getElementById('rp-caption');
    const entry = {
      id: 'p' + Date.now(),
      src: rpPending,
      caption: cap.value.trim().slice(0, 120),
      date: document.getElementById('rp-date').value || phToday(),
      ex: document.getElementById('rp-ex').value || '',
      by: authEmailLower(),
      at: new Date().toISOString()
    };
    const next = [entry].concat(rehabPhotos).sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
    if (await rpSave(next)) {
      rpPending = '';
      cap.value = '';
      document.getElementById('rp-ex').value = '';
      renderRehabPhotos();
      rpSetMessage(t('rp_added'), 'success');
    }
  });
})();
}

/* ---------- وجهة الإضافة (قسم في التمرين أو مرحلة في التأهيل) ---------- */

export function addToTarget(exercise) {
  if (readCoachMode() === 'rehab') {
    const index = Number(getTargetPhase().value);
    if (!readCoachRehab().phases.length || isNaN(index) || !readCoachRehab().phases[index]) {
      getCoachMessage().textContent = t('no_phases');
      return;
    }
    readCoachRehab().phases[index].exercises.push(exercise);
    showRehab();
    getCoachMessage().textContent = fill('added_ex', { name: exercise.name });
  } else {
    const key = getTargetSection().value || 'main';
    coachTarget().sections[key].push(exercise);
    showCoachDay();
    getCoachMessage().textContent = fill('added_ex', { name: exercise.name });
  }
}

export let sportTemplatePick;
export function runTemplates2() {
sportTemplatePick = document.getElementById('sport-template-pick');
}

/*
 * البرامج الجاهزة متقسّمة: رياضة العميل نفسها (مراحل الموسم) ← مجموعتها
 * ← أنواع التدريب والدريلز ← لياقة عامة. برامج الرياضات التانية مابتظهرش
 * هنا عشان القايمة ماتبقاش ٣٠٠ اختيار.
 */
const TPL_PHASE_ORDER = { off: 0, pre: 1, in: 2, prevent: 3 };

export function templateSectionsForSport(sportId) {
  const sport = sportById(sportId);
  const group = sport ? sport.group : 'none';
  const exact = sportId ? SPORT_TEMPLATES.filter(function (tpl) { return tpl.sport === sportId; })
    .sort(function (a, b) { return (TPL_PHASE_ORDER[a.phase] || 0) - (TPL_PHASE_ORDER[b.phase] || 0); }) : [];
  const own = group !== 'none' ? SPORT_TEMPLATES.filter(function (tpl) { return !tpl.sport && tpl.group === group && !tpl.phase; }) : [];
  const types = SPORT_TEMPLATES.filter(function (tpl) { return tpl.phase === 'type' || tpl.phase === 'drills' || tpl.medical; });
  const general = SPORT_TEMPLATES.filter(function (tpl) { return !tpl.sport && tpl.group === 'none' && !tpl.phase && !tpl.medical; });
  const out = [];
  if (exact.length) out.push({ label: fill('tpl_group_sport', { sport: sportName(sportId) }), list: exact });
  if (own.length) out.push({ label: fill('tpl_group_group', { group: sportGroupName(group) }), list: own });
  out.push({ label: t('tpl_group_types'), list: types });
  out.push({ label: t('tpl_group_general'), list: general });
  if (!exact.length && !own.length) {
    out.push({ label: t('ready_templates_group'), list: SPORT_TEMPLATES.filter(function (tpl) { return !tpl.sport && tpl.group !== 'none' && !tpl.phase && !tpl.medical; }) });
  }
  return out;
}

function templatesForSport(sportId) {
  const sport = sportById(sportId);
  const group = sport ? sport.group : 'none';
  // المجموعات اللي ملهاش برنامج مخصص بترجع للبرنامج العام
  const own = SPORT_TEMPLATES.filter(function (tpl) { return tpl.group === group; });
  const general = SPORT_TEMPLATES.filter(function (tpl) { return tpl.group === 'none'; });
  return own.length ? own.concat(general) : general.concat(
    SPORT_TEMPLATES.filter(function (tpl) { return tpl.group !== 'none'; })
  );
}

let myTemplateForm;
let myTemplateName;
export let myTemplateMessage;
let saveDayTemplateBtn;
export let deleteMyTemplateBtn;
export function runTemplates3() {
myTemplateForm = document.getElementById('my-template-form');
myTemplateName = document.getElementById('my-template-name');
myTemplateMessage = document.getElementById('my-template-message');
saveDayTemplateBtn = document.getElementById('save-day-template-btn');
deleteMyTemplateBtn = document.getElementById('delete-my-template-btn');
if (saveDayTemplateBtn) {
  saveDayTemplateBtn.addEventListener('click', function () {
    myTemplateMessage.textContent = '';
    const built = currentDayAsTemplateSections();
    if (!built.count) {
      myTemplateMessage.textContent = t('template_day_empty');
      return;
    }
    myTemplateForm.classList.remove('hidden');
    myTemplateName.value = (readCoachWeek()[getCoachDay()] && coachTarget().title) || '';
    myTemplateName.focus();
  });
}
if (document.getElementById('my-template-cancel-btn')) {
  document.getElementById('my-template-cancel-btn').addEventListener('click', function () {
    myTemplateForm.classList.add('hidden');
    myTemplateMessage.textContent = '';
  });
}
if (document.getElementById('my-template-save-btn')) {
  document.getElementById('my-template-save-btn').addEventListener('click', async function () {
    const name = myTemplateName.value.trim();
    if (!name) {
      myTemplateMessage.textContent = t('template_needs_name');
      return;
    }
    saveCurrentDay();
    const built = currentDayAsTemplateSections();
    if (!built.count) {
      myTemplateMessage.textContent = t('template_day_empty');
      return;
    }

    const payload = {
      ownerEmail: (readCurrentProviderEmail() || '').toLowerCase(),
      ownerName: (readCurrentProviderData() && readCurrentProviderData().name) || '',
      ar: name,
      en: name,
      sections: built.sections,
      createdAt: new Date().toISOString()
    };

    if (docTooBig(payload, myTemplateMessage)) return;

    myTemplateMessage.textContent = t('saving');
    try {
      const ref = await addDoc(collection(db, 'myTemplates'), payload);
      getMyTemplates().push(Object.assign({ id: ref.id, custom: true, group: 'custom' }, payload));
      getMyTemplates().sort(function (a, b) { return templateTitle(a).localeCompare(templateTitle(b)); });
      fillSportTemplatePicker();
      sportTemplatePick.value = ref.id;
      refreshMyTemplateButtons();
      myTemplateForm.classList.add('hidden');
      myTemplateName.value = '';
      myTemplateMessage.textContent = fill('template_saved', { name: name, count: built.count });
    } catch (error) {
      myTemplateMessage.textContent = problemText(error);
    }
  });
}
}

export function templateTitle(tpl) {
  return (tpl && tpl[readLang()]) || (tpl && tpl.ar) || (tpl && tpl.en) || '';
}

export function isMyTemplate(tpl) {
  return !!(tpl && tpl.custom && tpl.ownerEmail
    && tpl.ownerEmail.toLowerCase() === (readCurrentProviderEmail() || '').toLowerCase());
}

export function templateById(id) {
  const built = SPORT_TEMPLATES.filter(function (item) { return item.id === id; })[0];
  if (built) return built;
  return getMyTemplates().filter(function (item) { return item.id === id; })[0] || null;
}

/* أصل البرنامج: عالمي = أنظمة متعارف عليها (PPL، فول بدي، علوي/سفلي، 5x5، HIIT...)، محلي = برامج ADAM الخاصة بالرياضة والمرحلة */
const INTL_TPL_RE = /(^|_)(ppl|fullbody|upper|lower|5x5|kettlebell|hiit)(_|$)|^tpl_(strength|strength_hypertrophy|strength_power|beginner_full|upper_day|lower_day|t_strength_beginner|t_strength_intermediate|t_hypertrophy_upper|t_hypertrophy_lower)$/;

function tplOrigin(tpl) {
  if (tpl && tpl.custom) return 'coach';
  return tpl && INTL_TPL_RE.test(tpl.id || '') ? 'intl' : 'local';
}

function addTemplateGroup(label, list) {
  if (!list.length) return;
  const group = document.createElement('optgroup');
  group.label = label;
  list.forEach(function (tpl) {
    const option = document.createElement('option');
    option.value = tpl.id;
    option.dataset.group = tpl.group || (sportById(tpl.sport) || {}).group || '';
    option.textContent = (tplOrigin(tpl) === 'intl' ? '🌍 ' : '') + templateTitle(tpl)
      + (tpl.custom && !isMyTemplate(tpl) && tpl.ownerName ? ' — ' + tpl.ownerName : '');
    group.appendChild(option);
  });
  sportTemplatePick.appendChild(group);
}

export function fillSportTemplatePicker() {
  const keep = sportTemplatePick.value;
  sportTemplatePick.innerHTML = '';

  const none = document.createElement('option');
  none.value = '';
  none.textContent = t('pick_sport_template');
  sportTemplatePick.appendChild(none);

  const mine = getMyTemplates().filter(isMyTemplate);
  const others = getMyTemplates().filter(function (tpl) { return !isMyTemplate(tpl); });

  addTemplateGroup(t('my_templates_group'), mine);
  addTemplateGroup(readLang() === 'en' ? 'International programs' : 'برامج عالمية معروفة', SPORT_TEMPLATES.filter(function (tpl) { return tplOrigin(tpl) === 'intl'; }));
  templateSectionsForSport(getCoachSport().value).forEach(function (sec) {
    const rest = sec.list.filter(function (tpl) { return tplOrigin(tpl) !== 'intl'; });
    addTemplateGroup(sec.label, rest);
  });
  addTemplateGroup(t('other_coaches_templates_group'), others);

  sportTemplatePick.value = keep;
  refreshMyTemplateButtons();
}

function refreshTemplatePhoto() {
  if (!getCoachSport() || !sportTemplatePick) return;
  let box = document.getElementById('tpl-photo');
  if (!box) {
    box = document.createElement('div');
    box.id = 'tpl-photo';
    box.className = 'tpl-photo hidden';
    getCoachSport().insertAdjacentElement('afterend', box);
  }
  const tpl = templateById(sportTemplatePick.value);
  const sportId = (tpl && tpl.sport) || getCoachSport().value;
  const groupUrl = tpl && !tpl.sport && tpl.group && tpl.group !== 'none' ? sportGroupPhotoUrl(tpl.group) : null;
  const url = groupUrl || (sportId ? sportPhotoUrl(sportId) : null);
  box.classList.toggle('hidden', !url);
  if (!url) { box.innerHTML = ''; return; }
  box.innerHTML = photoTag(url, 'tpl-photo-img');
  const cap = document.createElement('span');
  cap.textContent = tpl ? templateTitle(tpl) : sportName(sportId);
  box.appendChild(cap);
}

function refreshMyTemplateButtons() {
  refreshTemplatePhoto();
  if (!deleteMyTemplateBtn) return;
  const tpl = templateById(sportTemplatePick.value);
  deleteMyTemplateBtn.classList.toggle('hidden', !isMyTemplate(tpl));
}

/* تحويل اليوم المفتوح لبرنامج قابل للحفظ — من غير صور عشان حجم المستند */
function currentDayAsTemplateSections() {
  const out = {};
  let count = 0;
  SECTION_KEYS.forEach(function (key) {
    const list = (readCoachWeek()[getCoachDay()] && coachTarget().sections[key]) || [];
    out[key] = list.map(function (ex) {
      const entry = ex.libId ? libraryEntryById(ex.libId) : null;
      count++;
      return {
        libId: ex.libId || '',
        name: ex.name || '',
        en: entry ? (entry.name && entry.name.en ? entry.name.en : '') : '',
        sets: ex.sets || 3,
        reps: ex.reps || '',
        rest: ex.rest || '',
        load: ex.load || '',
        rpe: ex.rpe || '',
        tempo: ex.tempo || ''
      };
    });
  });
  return { sections: out, count: count };
}

export function runTemplates4() {
sportTemplatePick.addEventListener('change', refreshMyTemplateButtons);
}

export function runTemplates5() {
document.getElementById('apply-sport-template').addEventListener('click', async function () {
  const id = sportTemplatePick.value;
  if (!id) return;

  const tpl = templateById(id);
  if (!tpl) return;

  saveCurrentDay();

  /*
   * برامج التمرين مكتوبة بالاسم الإنجليزي بس من غير صور ولا تفاصيل.
   * قبل كده كنا بنحاول نجيب الصورة بـ findLibraryImage، وده بقى مش
   * بيرجّع حاجة خالص من يوم ما المكتبة بقت محلية (exercise-library.js
   * مفيهاش حقل images أصلاً) — فالتمارين الجاية من برنامج كانت بتتضاف
   * من غير أي صورة. دلوقتي بنطابق كل تمرين باسمه الإنجليزي على مكتبة
   * التمارين، وناخد منه الاسم العربي وصورته والعضلات وطريقة الأداء —
   * بالظبط زي ما لو المدرب ضافه بإيده من المكتبة.
   */
  getCoachMessage().textContent = t('matching_images');
  await ensureLibraryImagesLoaded();
  // نضمن إن المكتبة الكبيرة (بصورها) متحمّلة قبل المطابقة، حتى لو المدرب
  // ما فتحش شاشة المكتبة في الجلسة دي
  await ensureRemoteLibrary();
  // برامج كتير بقت بتشاور على تمارين الفهرس الموسّع بالمعرّف
  await ensureExtraLibrary();
  await ensureExerciseDetails();

  SECTION_KEYS.forEach(function (key) {
    const list = tpl.sections[key] || [];
    list.forEach(function (source) {
      const fromIndex = source.libId ? libraryEntryById(source.libId) : null;
      /* أي تمرين له معرّف في المكتبة بيتبني زي ما المدرب ضافه بإيده (بصورته المرسومة) */
      if (fromIndex) {
        prepLibEntry(fromIndex);
        coachTarget().sections[key].push(buildLibExercise(fromIndex, templateValues(source, fromIndex._type)));
        return;
      }
      /*
       * برنامج جاهز فيه الاسم الإنجليزي بس، أما برنامج المدرب نفسه فبيحفظ
       * libId — فبنجيب التمرين بالمعرف الأول وده أدق، ولو مش موجود
       * (تمرين المدرب كتبه بإيده) بنرجع للمطابقة بالاسم.
       */
      const match = (source.libId ? libraryEntryById(source.libId) : null)
        || matchLibraryExercise(source.en || source.name);
      /*
       * لو التمرين موجود في مكتبتنا، بنبنيه بنفس دالة المكتبة (buildLibExercise)
       * عشان يطلع كارت كامل زي ما لو المدرب ضافه بإيده: صورة ADAM المتحركة،
       * الاسم بلغة الواجهة، العضلات، طريقة الأداء والنصايح والأخطاء الشائعة.
       * قبل كده كان بيتبني بإيده فيطلع بلا تفاصيل وبصورة من مكتبة تانية.
       */
      if (match) {
        prepLibEntry(match);
        coachTarget().sections[key].push(buildLibExercise(match, templateValues(source, match._type)));
        return;
      }
      /* تمرين كتبه المدرب بإيده ومش في المكتبة — بيفضل زي ما هو */
      coachTarget().sections[key].push(makeExercise({
        libId: '',
        name: source.name || source.en,
        sets: source.sets,
        reps: source.reps,
        rest: source.rest || '',
        load: source.load || '',
        rpe: source.rpe || '',
        tempo: source.tempo || '',
        imageUrl: '',
        image: findLibraryImage(source.en || source.name),
        primaryMuscles: '',
        secondaryMuscles: '',
        howTo: ''
      }));
    });
  });

  if (!coachTarget().title) {
    coachTarget().title = templateTitle(tpl);
  }

  /* اختياري: العميل يشوف اسم البرنامج وتصنيفه (عالمي/محلي). لو مش متعلّم بنشيل أي اسم قديم */
  const showTplBox = document.getElementById('tpl-show-client');
  if (showTplBox && showTplBox.checked) {
    coachTarget().tpl = normalizeTplTag({ id: tpl.id, ar: tpl.ar || '', en: tpl.en || '', origin: tplOrigin(tpl) });
  } else {
    delete coachTarget().tpl;
  }

  showCoachDay();
  getCoachMessage().textContent = fill('sport_template_loaded', { day: days()[getCoachDay()] })
    + (tpl.note ? ' — ' + (tpl.note[readLang()] || tpl.note.ar || '') : '');
});
}

/* ============ صور المكتبات (يرفعها المدرب/المختص بنفسه) ============ */
// المكتبات الجاهزة (تمارين/أكل/تأهيل) معندهاش صور حقيقية أصلًا —
// المجموعة دي في Firestore بتسمح لأي مدرب/مختص إنه يرفع صورة لأي عنصر
// (سواء جاهز أو مضاف حديثًا) بمعرف ثابت: exercise_<id> / food_<id> / rehab_<id>
let libraryImagesMap = {};

let libraryImagesLoaded = false;

let pendingLibraryImageKey = '';

let libImageInput;
export function runTemplates6() {
libImageInput = document.getElementById('lib-image-input');
if (libImageInput) {
  libImageInput.addEventListener('change', async function () {
    const file = libImageInput.files[0];
    const key = pendingLibraryImageKey;
    libImageInput.value = '';
    if (!file || !key) return;

    if (file.size > MAX_SOURCE_BYTES) {
      setLibraryImageMessage(t('image_too_big'));
      return;
    }

    setLibraryImageMessage(t('preparing_image'));
    try {
      const compressed = await compressImage(file, IMAGE_MAX_SIDE, 0.7);
      await setDoc(doc(db, 'libraryImages', key), {
        photo: compressed,
        updatedAt: new Date().toISOString(),
        updatedBy: authEmailLower()
      }, { merge: true });
      libCacheDrop('libraryImages');
      libraryImagesMap[key] = { photo: compressed };
      setLibraryImageMessage(t('image_uploaded'));
      refreshLibraryImageViews();
    } catch (error) {
      setLibraryImageMessage(t('image_failed'));
    }
  });
}
}

export async function ensureLibraryImagesLoaded() {
  if (libraryImagesLoaded) return;
  const cachedImages = libCacheGet('libraryImages');
  if (cachedImages) {
    Object.keys(cachedImages).forEach(function (k) { libraryImagesMap[k] = cachedImages[k]; });
    libraryImagesLoaded = true;
    return;
  }
  try {
    const snapshot = await getDocs(collection(db, 'libraryImages'));
    snapshot.forEach(function (docSnap) {
      libraryImagesMap[docSnap.id] = docSnap.data();
    });
    libCacheSet('libraryImages', libraryImagesMap);
    libraryImagesLoaded = true;
  } catch (error) {
    // هيفضل يعرض المكتبة من غير صور لو فشل التحميل
  }
}

// صور جاهزة لبرامج التأهيل (كروت ADAM من الدرايف) — تظهر لو المدرب مرفعش صورة بنفسه
const REHAB_STATIC_PHOTOS = new Set(['ankle_chronic_instability','ankle_lateral_sprain','ankle_post_fracture_return','calf_strain','elbow_medial_epicondylalgia','groin_adductor_strain','hamstring_proximal_tendinopathy','hamstring_strain','hip_fai_conservative','knee_acl_postop','knee_itb_syndrome','knee_meniscus_nonop','knee_oa','knee_patellofemoral','low_back_nonspecific','low_back_radicular_conservative','neck_cervicogenic_headache_conservative','plantar_fasciitis','quad_strain','shin_splints','shoulder_ac_joint_sprain','shoulder_instability_nonop','shoulder_subacromial_pain','si_joint_dysfunction','thoracic_stiffness_posture','wrist_carpal_tunnel_conservative','wrist_de_quervain']);

export function libraryImageFor(key) {
  const uploaded = (libraryImagesMap[key] && libraryImagesMap[key].photo) || '';
  if (uploaded) return uploaded;
  if (key && key.indexOf('rehab_') === 0) {
    const rid = key.slice(6);
    if (REHAB_STATIC_PHOTOS.has(rid)) return 'media-rehab/' + rid + '.jpg';
  }
  return '';
}

export function pickLibraryImage(key) {
  if (!libImageInput) return;
  pendingLibraryImageKey = key;
  libImageInput.value = '';
  libImageInput.click();
}

function setLibraryImageMessage(msg) {
  if (!libraryScreen.classList.contains('hidden')) { getLibMessage().textContent = msg; return; }
  if (typeof foodScreen !== 'undefined' && foodScreen && !foodScreen.classList.contains('hidden')) { getFoodMessage().classList.remove('is-count'); getFoodMessage().textContent = msg; return; }
  if (typeof getCoachMessage() !== 'undefined' && getCoachMessage()) getCoachMessage().textContent = msg;
}

function refreshLibraryImageViews() {
  if (!libraryScreen.classList.contains('hidden')) renderLibrary();
  if (typeof foodScreen !== 'undefined' && foodScreen && !foodScreen.classList.contains('hidden')) renderFoodList();
  if (typeof updateTemplatePhotoPreview === 'function') updateTemplatePhotoPreview();
}

export function runTemplates7() {
document.getElementById('open-library-btn').addEventListener('click', function () {
  if (!guardLibrary('exercises', getCoachMessage())) return;
  openLibrary();
});
document.getElementById('rehab-library-btn').addEventListener('click', openLibrary);
}

export function remoteLibraryId(name) {
  return 'db_' + String(name).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
}

/*
 * المكتبة الكبيرة (876 تمرين بصورهم) بتتحمّل من مصدر خارجي على النت.
 * المصدر ده ممكن يرفض الطلب لو اتفتح كتير من نفس الشبكة (429) أو لو
 * النت واقع — ووقتها كانت التمارين بتظهر من غير صور خالص. عشان كده
 * بنحتفظ بنسخة في المتصفح لمدة أسبوع: أول فتح بيجيبها من النت ويخزّنها،
 * وبعد كده بتفتح فورًا من التخزين المحلي من غير أي طلب.
 */
const REMOTE_LIB_CACHE_KEY = 'adam-exercise-db-v1';

const REMOTE_LIB_CACHE_MS = 7 * 24 * 60 * 60 * 1000;

export function readRemoteLibraryCache() {
  try {
    const raw = localStorage.getItem(REMOTE_LIB_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.items) || !parsed.savedAt) return null;
    if (Date.now() - parsed.savedAt > REMOTE_LIB_CACHE_MS) return null;
    return parsed.items;
  } catch (error) {
    return null;
  }
}

export function writeRemoteLibraryCache(remote) {
  try {
    // بنخزّن الحقول اللي بنستعملها بس عشان الحجم يفضل صغير
    const trimmed = remote.map(function (item) {
      return {
        name: item.name,
        category: item.category,
        equipment: item.equipment,
        primaryMuscles: item.primaryMuscles,
        secondaryMuscles: item.secondaryMuscles,
        instructions: item.instructions,
        images: item.images
      };
    });
    localStorage.setItem(REMOTE_LIB_CACHE_KEY, JSON.stringify({ savedAt: Date.now(), items: trimmed }));
  } catch (error) {
    // مساحة المتصفح مليانة — مش مشكلة، هنجيبها من النت المرة الجاية
  }
}
