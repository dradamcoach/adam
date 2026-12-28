/*
 * معاينة الصورة.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من bindMediaPreview() (الدوال get*() بترجّع القيمة الحالية من app.js).
 */
import { EXERCISE_WEBP } from '../library/exercise-webp.js?v=3';

let EXERCISE_LIBRARY, IMAGE_BASE, MAX_SOURCE_BYTES, EXERCISE_IMAGE_MAX_SIDE, t, DELETE_ICON_SVG, exerciseLibName, exerciseHasAnatomyDetail, setsSummaryText, findLibraryImage, compressImage, localiseReps, exMediaUpgrade, tr, exerciseText, readLang, getLightbox, getLightboxTitle, getLightboxImages, getEX_TAG_ICON_REST, getEX_TAG_ICON_LOAD, getEX_TAG_ICON_TEMPO, getLibraryData, getUnifiedById;

export function bindMediaPreview(deps) {
  ({ EXERCISE_LIBRARY, IMAGE_BASE, MAX_SOURCE_BYTES, EXERCISE_IMAGE_MAX_SIDE, t, DELETE_ICON_SVG, exerciseLibName, exerciseHasAnatomyDetail, setsSummaryText, findLibraryImage, compressImage, localiseReps, exMediaUpgrade, tr, exerciseText, readLang, getLightbox, getLightboxTitle, getLightboxImages, getEX_TAG_ICON_REST, getEX_TAG_ICON_LOAD, getEX_TAG_ICON_TEMPO, getLibraryData, getUnifiedById } = deps);
}

let lightboxAnatomy;
export function runMediaPreview() {
lightboxAnatomy = document.getElementById('lightbox-anatomy');
document.getElementById('lightbox-close').addEventListener('click', closeLightbox);
getLightbox().addEventListener('click', function (event) {
  if (event.target === getLightbox()) closeLightbox();
});
document.addEventListener('keydown', function (event) {
  if (event.key === 'Escape' && !getLightbox().classList.contains('hidden')) {
    closeLightbox();
  }
});
}

function closeLightbox() {
  getLightbox().classList.add('hidden');
  getLightboxImages().innerHTML = '';
}

export function addShot(src, caption) {
  const shot = document.createElement('div');
  shot.className = 'lightbox-shot';

  const image = document.createElement('img');
  image.src = src;
  image.alt = '';
  image.addEventListener('error', function () {
    shot.remove();
    if (!getLightboxImages().children.length) showNoImage();
  });
  shot.appendChild(image);

  if (caption) {
    const cap = document.createElement('div');
    cap.className = 'lightbox-cap';
    cap.textContent = caption;
    shot.appendChild(cap);
  }

  getLightboxImages().appendChild(shot);
}

function showNoImage() {
  const none = document.createElement('p');
  none.className = 'lightbox-none';
  none.textContent = t('no_image');
  getLightboxImages().appendChild(none);
}

export function openPreview(exercise) {
  getLightboxTitle().textContent = exerciseDisplayName(exercise) || t('exercise_image');
  getLightboxImages().innerHTML = '';

  if (exercise.imageUrl) {
    addShot(exMediaUpgrade(exercise.imageUrl), '');
  } else if (exercise.image) {
    addShot(IMAGE_BASE + exercise.image, t('start_position'));
    if (/\/0\.jpg$/.test(exercise.image)) {
      addShot(IMAGE_BASE + exercise.image.replace(/\/0\.jpg$/, '/1.jpg'), t('end_position'));
    }
  } else {
    showNoImage();
  }

  lightboxAnatomy.innerHTML = '';
  if (exerciseHasAnatomyDetail(exercise)) {
    lightboxAnatomy.classList.remove('hidden');
    const rows = [
      ['anatomy_howto', exercise.howTo],
      ['exs_cues', exercise.cues],
      ['anatomy_goal', exercise.goal],
      ['anatomy_primary', exercise.primaryMuscles],
      ['anatomy_secondary', exercise.secondaryMuscles],
      ['anatomy_origin', exercise.origin],
      ['anatomy_insertion', exercise.insertion],
      ['anatomy_injury_benefit', exercise.injuryBenefit]
    ];
    rows.forEach(function (row) {
      const key = row[0];
      const value = exerciseText(exercise, row[0], row[1]);
      if (!value) return;
      const line = document.createElement('p');
      line.className = 'lightbox-anatomy-row';
      const label = document.createElement('strong');
      label.textContent = t(key) + ': ';
      line.appendChild(label);
      line.appendChild(document.createTextNode(value));
      lightboxAnatomy.appendChild(line);
    });
  } else {
    lightboxAnatomy.classList.add('hidden');
  }

  getLightbox().classList.remove('hidden');
}

export function thumbSrc(exercise) {
  if (!exercise) return '';
  if (exercise.imageUrl) return exMediaUpgrade(exercise.imageUrl);
  /* صور ADAM المتحركة قبل صورة المكتبة الأجنبية (free-exercise-db) */
  const adamId = exercise.libId || '';
  let adamWebp = adamId ? (EXERCISE_WEBP[adamId] || '') : '';
  if (!adamWebp && adamId) {
    const libEntry = libraryEntryById(adamId);
    if (libEntry) {
      adamWebp = EXERCISE_WEBP[libEntry.id] || '';
      const libAliases = libEntry._aliasIds || [];
      for (let i = 0; i < libAliases.length && !adamWebp; i++) adamWebp = EXERCISE_WEBP[libAliases[i]] || '';
    }
  }
  if (adamWebp) return adamWebp;
  if (exercise.image) return IMAGE_BASE + exercise.image;

  /*
   * برامج قديمة (أو قوالب اتطبّقت قبل ما نخزّن الصورة) بتيجي باسم التمرين
   * ومعرّفه بس. بندوّر على صورته في المكتبة بالمعرّف الأول، وبعدين بالاسم
   * الإنجليزي — عشان العميل يشوف صورة الحركة زي ما المدرب بيشوفها
   */
  const entry = exercise.libId ? libraryEntryById(exercise.libId) : null;
  if (entry && entry.images && entry.images.length) return IMAGE_BASE + entry.images[0];

  const enName = (entry && entry.name && entry.name.en) ? entry.name.en : (exercise.en || '');
  if (enName) {
    const path = findLibraryImage(enName);
    if (path) return IMAGE_BASE + path;
  }
  return '';
}

/* بندوّر على تمرين في المكتبة بمعرّفه (المكتبة العربية أو المدموجة) */
export function libraryEntryById(id) {
  if (!id) return null;
  const list = getLibraryData() || EXERCISE_LIBRARY;
  for (let i = 0; i < list.length; i++) {
    if (list[i] && list[i].id === id) return list[i];
  }
  /* معرّف قديم (فهرس/تفاصيل) لتمرين بقى في الكتالوج الموحّد — بنلاقيه بالـalias */
  if (getUnifiedById() && getUnifiedById().has(id)) return getUnifiedById().get(id);
  return null;
}

/*
 * اسم التمرين المعروض: لو اتضاف من المكتبة بنعرضه بلغة الواجهة الحالية،
 * وإلا بنعرض الاسم المحفوظ (تمارين قديمة أو المدرب كتبها بنفسه)
 */
export function exerciseDisplayName(exercise) {
  if (exercise && exercise.libId) {
    const entry = libraryEntryById(exercise.libId);
    if (entry) {
      const name = exerciseLibName(entry);
      if (name) return name;
    }
  }
  // تمرين محفوظ بلغة واحدة: نسخة اللغة التانية لو اتخزنت معاه، أو من القوالب
  if (exercise && exercise.i18n && exercise.i18n[readLang()] && exercise.i18n[readLang()].name) return exercise.i18n[readLang()].name;
  return tr((exercise && exercise.name) || '');
}

function exerciseRow(exercise) {
  const left = document.createElement('div');
  left.className = 'lib-item';

  const src = thumbSrc(exercise);
  if (src) {
    const thumb = document.createElement('img');
    thumb.className = 'lib-thumb';
    thumb.src = src;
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

  const label = document.createElement('div');
  label.textContent = exerciseDisplayName(exercise);
  info.appendChild(label);

  if (!src && exerciseHasAnatomyDetail(exercise)) {
    const detailBtn = document.createElement('button');
    detailBtn.type = 'button';
    detailBtn.className = 'link anatomy-detail-btn';
    detailBtn.textContent = t('anatomy_section_title');
    detailBtn.addEventListener('click', function (event) {
      event.stopPropagation();
      openPreview(exercise);
    });
    info.appendChild(detailBtn);
  }

  const tags = exerciseTags(exercise);
  if (tags) info.appendChild(tags);

  left.appendChild(info);
  return left;
}

/* شرايط التفاصيل: تكرار، راحة، حمل، شدة، تيمبو */
function exerciseTags(exercise) {
  const items = [];

  if (exercise.rest)  items.push({ icon: getEX_TAG_ICON_REST(),  text: localiseReps(exercise.rest), primary: false });
  if (exercise.load)  items.push({ icon: getEX_TAG_ICON_LOAD(),  text: localiseReps(exercise.load), primary: false });
  if (exercise.rpe)   items.push({ icon: null,              text: 'RPE ' + exercise.rpe, primary: false });
  if (exercise.rir)   items.push({ icon: null,              text: 'RIR ' + exercise.rir, primary: false });
  if (exercise.zone)  items.push({ icon: null,              text: exercise.zone, primary: false });
  if (exercise.rom === 'lengthened') items.push({ icon: null, text: (document.documentElement.lang || 'ar') !== 'en' ? 'تكرارات جزئية في وضع الإطالة' : 'Lengthened partials', primary: false });
  if (exercise.tempo) items.push({ icon: getEX_TAG_ICON_TEMPO(), text: exercise.tempo, primary: false });

  if (!items.length) return null;

  const box = document.createElement('div');
  box.className = 'ex-tags';
  items.forEach(function (item) {
    const tag = document.createElement('span');
    tag.className = 'ex-tag' + (item.primary ? ' primary' : '');
    if (item.icon) {
      const iconSpan = document.createElement('span');
      iconSpan.className = 'inline-icon';
      iconSpan.innerHTML = item.icon;
      tag.appendChild(iconSpan);
    }
    const label = document.createElement('span');
    label.textContent = item.text;
    tag.appendChild(label);
    box.appendChild(tag);
  });
  return box;
}

/* محرر داخل السطر — للمدرب فقط */
function buildEditor(exercise, onChange) {
  if (!Array.isArray(exercise.setDetails)) exercise.setDetails = [];

  const box = document.createElement('div');
  box.className = 'ex-edit';

  function field(placeholder, key, type) {
    const input = document.createElement('input');
    input.placeholder = placeholder;
    input.value = exercise[key] === undefined ? '' : exercise[key];
    if (type) input.type = type;
    input.addEventListener('click', function (event) {
      event.stopPropagation();
    });
    input.addEventListener('input', function () {
      exercise[key] = (type === 'number') ? Number(input.value) : input.value;
      if (onChange) onChange();
    });
    return input;
  }

  const nameInput = field(t('ex_name'), 'name');
  box.appendChild(nameInput);

  const row1 = document.createElement('div');
  row1.className = 'row';
  const setsInput = field(t('ex_sets'), 'sets', 'number');
  setsInput.addEventListener('input', function () {
    if (setsBox) renderSetsBox();
  });
  row1.appendChild(setsInput);
  row1.appendChild(field(t('ex_reps'), 'reps'));
  box.appendChild(row1);

  const row2 = document.createElement('div');
  row2.className = 'row four';
  row2.appendChild(field(t('ex_rest'), 'rest'));
  row2.appendChild(field(t('ex_load'), 'load'));
  row2.appendChild(field(t('ex_rpe'), 'rpe'));
  row2.appendChild(field(t('ex_tempo'), 'tempo'));
  box.appendChild(row2);

  // خانات الوقت والمسافة وRIR — بتظهر للتمارين اللي نوعها محتاجها بس
  const exType = exercise.exType || '';
  if (exType === 'time' || exType === 'distance' || exType === 'distance_time' || exercise.duration || exercise.distance || exercise.rir) {
    const row3 = document.createElement('div');
    row3.className = 'row';
    if (exType !== 'distance') row3.appendChild(field(t('ex_duration'), 'duration'));
    if (exType === 'distance' || exType === 'distance_time' || exercise.distance) row3.appendChild(field(t('ex_distance'), 'distance'));
    if (exType === 'distance_time' || exercise.zone) row3.appendChild(field(t('ex_zone'), 'zone'));
    box.appendChild(row3);
  } else if (exType === 'weight_reps') {
    const row3 = document.createElement('div');
    row3.className = 'row';
    row3.appendChild(field('RIR', 'rir'));
    box.appendChild(row3);
  }
  /* المدى الحركي: كامل (الافتراضي) أو تكرارات جزئية في وضع الإطالة */
  const rom = document.createElement('select');
  const ar = (document.documentElement.lang || 'ar') !== 'en';
  rom.add(new Option(ar ? 'المدى الحركي: كامل' : 'Range of motion: full', ''));
  rom.add(new Option(ar ? 'تكرارات جزئية في وضع الإطالة' : 'Lengthened partials', 'lengthened'));
  rom.value = exercise.rom || '';
  rom.addEventListener('click', function (event) { event.stopPropagation(); });
  rom.addEventListener('change', function () { exercise.rom = rom.value; if (onChange) onChange(); });
  box.appendChild(rom);

  const cuesInput = field(t('exs_cues_for_client'), 'cues');
  cuesInput.className = 'ex-cues-input';
  box.appendChild(cuesInput);

  const toggleBtn = document.createElement('button');
  toggleBtn.type = 'button';
  toggleBtn.className = 'link per-set-toggle';
  toggleBtn.textContent = exercise.setDetails.length ? t('per_set_edit') : t('per_set_add');
  box.appendChild(toggleBtn);

  let setsBox = null;

  function renderSetsBox() {
    if (setsBox) setsBox.remove();
    setsBox = document.createElement('div');
    setsBox.className = 'per-set-box';

    const count = Math.max(1, Number(exercise.sets) || 1);
    while (exercise.setDetails.length < count) {
      const previous = exercise.setDetails[exercise.setDetails.length - 1] || {};
      exercise.setDetails.push({
        weight: previous.weight || '',
        reps: previous.reps || exercise.reps || '',
        rest: previous.rest || exercise.rest || '',
        tempo: previous.tempo || exercise.tempo || ''
      });
    }
    exercise.setDetails.length = count;

    exercise.setDetails.forEach(function (set, index) {
      const row = document.createElement('div');
      row.className = 'per-set-row';

      const label = document.createElement('span');
      label.className = 'per-set-label';
      label.textContent = (index + 1);
      row.appendChild(label);

      function setField(placeholder, key) {
        const input = document.createElement('input');
        input.placeholder = placeholder;
        input.value = set[key] || '';
        input.addEventListener('click', function (event) { event.stopPropagation(); });
        input.addEventListener('input', function () {
          set[key] = input.value;
          if (onChange) onChange();
        });
        return input;
      }

      row.appendChild(setField(t('per_set_weight'), 'weight'));
      row.appendChild(setField(t('ex_reps'), 'reps'));
      row.appendChild(setField(t('ex_rest'), 'rest'));
      row.appendChild(setField(t('ex_tempo'), 'tempo'));

      setsBox.appendChild(row);
    });

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'link';
    clearBtn.textContent = t('per_set_clear');
    clearBtn.addEventListener('click', function (event) {
      event.stopPropagation();
      exercise.setDetails = [];
      setsBox.remove();
      setsBox = null;
      toggleBtn.textContent = t('per_set_add');
      if (onChange) onChange();
    });
    setsBox.appendChild(clearBtn);

    box.appendChild(setsBox);
  }

  toggleBtn.addEventListener('click', function (event) {
    event.stopPropagation();
    if (setsBox) {
      setsBox.remove();
      setsBox = null;
      toggleBtn.textContent = exercise.setDetails.length ? t('per_set_edit') : t('per_set_add');
      return;
    }
    toggleBtn.textContent = t('per_set_hide');
    renderSetsBox();
  });

  if (exercise.setDetails.length) {
    toggleBtn.textContent = t('per_set_hide');
    renderSetsBox();
  }

  const anatomyToggleBtn = document.createElement('button');
  anatomyToggleBtn.type = 'button';
  anatomyToggleBtn.className = 'link anatomy-toggle';
  anatomyToggleBtn.textContent = exerciseHasAnatomyDetail(exercise) ? t('anatomy_edit') : t('anatomy_add');
  box.appendChild(anatomyToggleBtn);

  let anatomyBox = null;

  function renderAnatomyBox() {
    if (anatomyBox) anatomyBox.remove();
    anatomyBox = document.createElement('div');
    anatomyBox.className = 'per-set-box anatomy-box';

    anatomyBox.appendChild(field(t('anatomy_howto'), 'howTo'));
    anatomyBox.appendChild(field(t('anatomy_goal'), 'goal'));

    const anatomyRow1 = document.createElement('div');
    anatomyRow1.className = 'row';
    anatomyRow1.appendChild(field(t('anatomy_primary'), 'primaryMuscles'));
    anatomyRow1.appendChild(field(t('anatomy_secondary'), 'secondaryMuscles'));
    anatomyBox.appendChild(anatomyRow1);

    const anatomyRow2 = document.createElement('div');
    anatomyRow2.className = 'row';
    anatomyRow2.appendChild(field(t('anatomy_origin'), 'origin'));
    anatomyRow2.appendChild(field(t('anatomy_insertion'), 'insertion'));
    anatomyBox.appendChild(anatomyRow2);

    anatomyBox.appendChild(field(t('anatomy_injury_benefit'), 'injuryBenefit'));

    box.appendChild(anatomyBox);
  }

  anatomyToggleBtn.addEventListener('click', function (event) {
    event.stopPropagation();
    if (anatomyBox) {
      anatomyBox.remove();
      anatomyBox = null;
      anatomyToggleBtn.textContent = exerciseHasAnatomyDetail(exercise) ? t('anatomy_edit') : t('anatomy_add');
      return;
    }
    anatomyToggleBtn.textContent = t('anatomy_hide');
    renderAnatomyBox();
  });

  if (exerciseHasAnatomyDetail(exercise)) {
    anatomyToggleBtn.textContent = t('anatomy_hide');
    renderAnatomyBox();
  }

  // صورة اختيارية للتمرين ده بالذات (لو المدرب كتبه بنفسه أو عدّله)،
  // بتتخزن كـ data URL على exercise.imageUrl — نفس الحقل اللي exerciseRow/
  // thumbSrc/openPreview بتقراه أصلًا لو التمرين جاي من المكتبة، فبمجرد
  // ما نحطه هنا هيتعرض بنفس الطريقة تلقائيًا من غير أي تعديل تاني
  const photoToggleBtn = document.createElement('button');
  photoToggleBtn.type = 'button';
  photoToggleBtn.className = 'link anatomy-toggle';
  photoToggleBtn.textContent = exercise.imageUrl ? t('ex_photo_change') : t('ex_photo_add');
  box.appendChild(photoToggleBtn);

  let photoBox = null;

  function renderPhotoBox() {
    if (photoBox) photoBox.remove();
    photoBox = document.createElement('div');
    photoBox.className = 'per-set-box';

    if (exercise.imageUrl) {
      const previewBox = document.createElement('div');
      previewBox.className = 'preview-box';
      const preview = document.createElement('img');
      preview.src = exercise.imageUrl;
      preview.alt = '';
      previewBox.appendChild(preview);

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'delete';
      removeBtn.innerHTML = DELETE_ICON_SVG;
      removeBtn.title = t('ex_photo_remove');
      removeBtn.addEventListener('click', function (event) {
        event.stopPropagation();
        exercise.imageUrl = '';
        photoToggleBtn.textContent = t('ex_photo_add');
        renderPhotoBox();
        if (onChange) onChange();
      });
      previewBox.appendChild(removeBtn);
      photoBox.appendChild(previewBox);
    }

    const fileLabel = document.createElement('label');
    fileLabel.className = 'file-pick';
    const fileSpan = document.createElement('span');
    fileSpan.textContent = exercise.imageUrl ? t('image_chosen') : t('choose_photo');
    fileLabel.appendChild(fileSpan);

    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.addEventListener('click', function (event) {
      event.stopPropagation();
    });
    fileInput.addEventListener('change', async function () {
      const file = fileInput.files[0];
      fileInput.value = '';
      if (!file) return;
      if (file.size > MAX_SOURCE_BYTES) {
        fileSpan.textContent = t('image_too_big');
        return;
      }
      fileSpan.textContent = t('preparing_image');
      try {
        // صورة التمرين بتتخزن جوه مستند البرنامج نفسه (مش ملف منفصل)،
        // وحد المستند 1 ميجا — فبنضغطها أصغر من باقي صور التطبيق عشان
        // المدرب يقدر يحط صور لتمارين كتير من غير ما يوصل للحد
        exercise.imageUrl = await compressImage(file, EXERCISE_IMAGE_MAX_SIDE, 0.6);
        photoToggleBtn.textContent = t('ex_photo_change');
        renderPhotoBox();
        if (onChange) onChange();
      } catch (error) {
        fileSpan.textContent = t('image_failed');
      }
    });
    fileLabel.appendChild(fileInput);
    photoBox.appendChild(fileLabel);

    box.appendChild(photoBox);
  }

  photoToggleBtn.addEventListener('click', function (event) {
    event.stopPropagation();
    if (photoBox) {
      photoBox.remove();
      photoBox = null;
      return;
    }
    renderPhotoBox();
  });

  return box;
}

/* سطر تمرين قابل للتعديل في شاشة المدرب */
export function coachExerciseItem(exercise, onDelete, onChange) {
  if (!Array.isArray(exercise.setDetails)) exercise.setDetails = [];

  const item = document.createElement('li');
  item.className = 'ex-row';

  const top = document.createElement('div');
  top.className = 'ex-row-top';
  top.appendChild(exerciseRow(exercise));

  const details = document.createElement('span');
  details.textContent = setsSummaryText(exercise) + ' ';

  const deleteButton = document.createElement('button');
  deleteButton.innerHTML = DELETE_ICON_SVG;
  deleteButton.className = 'delete';
  deleteButton.addEventListener('click', function (event) {
    event.stopPropagation();
    onDelete();
  });

  details.appendChild(deleteButton);
  top.appendChild(details);
  item.appendChild(top);

  let editor = null;
  item.addEventListener('click', function () {
    if (editor) {
      editor.remove();
      editor = null;
      return;
    }
    editor = buildEditor(exercise, function () {
      details.textContent = '';
      details.textContent = setsSummaryText(exercise) + ' ';
      details.appendChild(deleteButton);
      if (onChange) onChange();
    });
    item.appendChild(editor);
  });

  return item;
}
