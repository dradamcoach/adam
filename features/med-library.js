/*
 * المكتبة الطبية: المقالات وعلامات الخطر ومسودة الكاتب الطبي.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من initMedLibrary().
 */
import { doc, getDoc, setDoc, collection, getDocs, query, where } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { MED_CATEGORIES, MED_REVIEW, DEFAULT_RED_FLAGS } from '../providers.js';

let db, t, fill, showScreen, problemText, setStatusMessage, compressImage, specialtiesHaveFlag, guardLibrary, providerSpecialties, setSpecialtyLabel, addShot, tr;
let medLibraryScreen, medLibraryList, medLibraryMessage, medLibraryChips, medAuthorBox, medCategoryPick, medTitle, medBody, medImageInput, medImageLabel, medImageBox, medImagePreview, medRedFlagsList;
let lightbox, lightboxTitle, lightboxImages;
let clientScreen, providerHomeScreen, providerHomeMessage, clientsMessage;
let MAX_SOURCE_BYTES, IMAGE_MAX_SIDE, MED_LIBRARY_SEED;
let getLang, getCurrentProviderEmail, getCurrentProviderSpecialty, getCurrentProviderSpecialties, getCurrentProviderData, getLibraryContext, setLibraryContext, openAnatomyViewer;

export function initMedLibrary(deps) {
  ({ db, t, fill, showScreen, problemText, setStatusMessage, compressImage, specialtiesHaveFlag, guardLibrary, providerSpecialties, setSpecialtyLabel, addShot, tr, medLibraryScreen, medLibraryList, medLibraryMessage, medLibraryChips, medAuthorBox, medCategoryPick, medTitle, medBody, medImageInput, medImageLabel, medImageBox, medImagePreview, medRedFlagsList, lightbox, lightboxTitle, lightboxImages, clientScreen, providerHomeScreen, providerHomeMessage, clientsMessage, MAX_SOURCE_BYTES, IMAGE_MAX_SIDE, MED_LIBRARY_SEED, getLang, getCurrentProviderEmail, getCurrentProviderSpecialty, getCurrentProviderSpecialties, getCurrentProviderData, getLibraryContext, setLibraryContext, openAnatomyViewer } = deps);
  wireMedLibrary();
}

function wireMedLibrary() {
  medImageInput.addEventListener('change', async function () {
    const file = medImageInput.files[0];
    if (!file) return;

    if (file.size > MAX_SOURCE_BYTES) {
      medLibraryMessage.textContent = t('image_too_big');
      medImageInput.value = '';
      return;
    }

    medLibraryMessage.textContent = t('preparing_image');
    try {
      medPickedImage = await compressImage(file, IMAGE_MAX_SIDE, 0.7);
      medImagePreview.src = medPickedImage;
      medImageBox.classList.remove('hidden');
      medImageLabel.textContent = t('image_chosen');
      medLibraryMessage.textContent = '';
    } catch (error) {
      medLibraryMessage.textContent = t('image_failed');
    }
  });

  document.getElementById('med-image-remove').addEventListener('click', function () {
    medPickedImage = '';
    medImageInput.value = '';
    medImagePreview.removeAttribute('src');
    medImageBox.classList.add('hidden');
    medImageLabel.textContent = t('choose_med_image');
  });

  document.getElementById('med-save-draft-btn').addEventListener('click', function () {
    saveMedArticle('draft');
  });

  document.getElementById('med-submit-review-btn').addEventListener('click', function () {
    saveMedArticle('review');
  });

  document.getElementById('open-medlib-btn').addEventListener('click', function () {
    medLibraryReturnScreen = clientScreen;
    showScreen(medLibraryScreen);
    loadMedLibrary();
  });

  document.getElementById('ph-open-medlib-btn').addEventListener('click', function () {
    if (!guardLibrary('medical', providerHomeMessage)) return;
    medLibraryReturnScreen = providerHomeScreen;
    showScreen(medLibraryScreen);
    loadMedLibrary();
  });

  window.__adamOpenAnatomy = function () { setLibraryContext('coach'); openAnatomyViewer(); };
  window.__adamMed = {
    items: async function () {
      if (!medLibraryItems.length) {
        try {
          const snap = isMedicalAuthor()
            ? await getDocs(collection(db, 'medLibrary'))
            : await getDocs(query(collection(db, 'medLibrary'), where('status', '==', 'approved')));
          medLibraryItems = snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); });
        } catch (err) { return []; }
      }
      return medLibraryItems.filter(function (it) { return isMedicalAuthor() || it.status === 'approved'; }).map(function (it) {
        return { id: it.id, title: medItemTitle(it), cat: medCategoryName(it.category), body: medItemBody(it) };
      });
    },
    open: async function (id) {
      medLibraryReturnScreen = (typeof getCurrentProviderEmail() !== 'undefined' && getCurrentProviderEmail()) ? providerHomeScreen : clientScreen;
      showScreen(medLibraryScreen);
      await loadMedLibrary();
      if (!id) return;
      const li = medLibraryList.querySelector('li[data-id="' + String(id).replace(/"/g, '') + '"]');
      if (li) {
        const d = li.querySelector('details');
        if (d) d.open = true;
        li.scrollIntoView({ block: 'start' });
      }
    }
  };

  document.getElementById('med-library-back-btn').addEventListener('click', function () {
    showScreen(medLibraryReturnScreen || clientScreen);
  });

  document.getElementById('seed-medlib-btn').addEventListener('click', async function () {
    clientsMessage.textContent = t('seeding_library');
    try {
      let added = 0;
      for (let i = 0; i < MED_LIBRARY_SEED.length; i++) {
        const seedItem = MED_LIBRARY_SEED[i];
        const id = 'seed_' + i;
        const existing = await getDoc(doc(db, 'medLibrary', id));
        if (existing.exists()) continue;
        await setDoc(doc(db, 'medLibrary', id), {
          category: seedItem.category,
          specialty: seedItem.specialty,
          title: seedItem.title,
          body: seedItem.body,
          titleEn: seedItem.titleEn || '',
          bodyEn: seedItem.bodyEn || '',
          image: '',
          authorEmail: getCurrentProviderEmail(),
          authorName: t('seed_author_label'),
          status: 'draft',
          createdAt: new Date().toISOString()
        });
        added++;
      }
      clientsMessage.textContent = fill('seed_done', { n: added });
    } catch (error) {
      clientsMessage.textContent = problemText(error);
    }
  });
}

/* ============================ المكتبة الطبية ============================ */

let medLibraryItems = [];
let medCategoryFilter = '';
let medPickedImage = '';
let medLibraryReturnScreen = null;

export function medCategoryName(key) {
  return (MED_CATEGORIES[key] && MED_CATEGORIES[key][getLang()]) || key;
}

export function medStatusName(key) {
  return (MED_REVIEW[key] && MED_REVIEW[key][getLang()]) || key;
}

export function isMedicalAuthor() {
  return !!(getCurrentProviderEmail() && specialtiesHaveFlag(getCurrentProviderSpecialties(), 'medical'));
}

export function fillMedCategorySelect() {
  const keep = medCategoryPick.value;
  medCategoryPick.innerHTML = '';
  Object.keys(MED_CATEGORIES).forEach(function (key) {
    if (key === 'redflag') return; // علامات الخطر ليها قسم جاهز مستقل، مش مقالات تتكتب
    const option = document.createElement('option');
    option.value = key;
    option.textContent = medCategoryName(key);
    medCategoryPick.appendChild(option);
  });
  if (keep) medCategoryPick.value = keep;
}

export function renderMedRedFlags() {
  medRedFlagsList.innerHTML = '';
  DEFAULT_RED_FLAGS.forEach(function (flag) {
    const item = document.createElement('li');
    item.textContent = flag[getLang()] || flag.ar;
    medRedFlagsList.appendChild(item);
  });
}

export function renderMedCategoryChips() {
  medLibraryChips.innerHTML = '';

  const allChip = document.createElement('span');
  allChip.className = 'chip' + (medCategoryFilter ? '' : ' active');
  allChip.textContent = t('all_categories');
  allChip.addEventListener('click', function () {
    medCategoryFilter = '';
    renderMedCategoryChips();
    renderMedLibraryList();
  });
  medLibraryChips.appendChild(allChip);

  Object.keys(MED_CATEGORIES).forEach(function (key) {
    if (key === 'redflag') return;
    const chip = document.createElement('span');
    chip.className = 'chip' + (medCategoryFilter === key ? ' active' : '');
    chip.textContent = medCategoryName(key);
    chip.addEventListener('click', function () {
      medCategoryFilter = key;
      renderMedCategoryChips();
      renderMedLibraryList();
    });
    medLibraryChips.appendChild(chip);
  });
}

export function resetMedForm() {
  medCategoryPick.value = Object.keys(MED_CATEGORIES).filter(function (k) { return k !== 'redflag'; })[0] || '';
  medTitle.value = '';
  medBody.value = '';
  medPickedImage = '';
  medImageInput.value = '';
  medImagePreview.removeAttribute('src');
  medImageBox.classList.add('hidden');
  medImageLabel.textContent = t('choose_med_image');
}

export async function saveMedArticle(status) {
  const title = medTitle.value.trim();
  const body = medBody.value.trim();
  const category = medCategoryPick.value;

  if (!title || !body || !category) {
    medLibraryMessage.textContent = t('need_med_fields');
    return;
  }

  medLibraryMessage.textContent = t('saving');
  try {
    const id = 'med_' + Date.now();
    await setDoc(doc(db, 'medLibrary', id), {
      category: category,
      specialty: getCurrentProviderSpecialty(),
      specialties: getCurrentProviderSpecialties(),
      title: title,
      body: body,
      image: medPickedImage,
      authorEmail: getCurrentProviderEmail(),
      authorName: (getCurrentProviderData() && getCurrentProviderData().name) || getCurrentProviderEmail(),
      status: status,
      createdAt: new Date().toISOString()
    });
    setStatusMessage(medLibraryMessage, t('med_saved'), 'success');
    resetMedForm();
    loadMedLibrary();
  } catch (error) {
    medLibraryMessage.textContent = problemText(error);
  }
}

export function medStatusOptionsMarkup(currentStatus) {
  return Object.keys(MED_REVIEW).map(function (key) {
    return '<option value="' + key + '"' + (key === (currentStatus || 'draft') ? ' selected' : '') + '>' + medStatusName(key) + '</option>';
  }).join('');
}

export function medItemTitle(item) {
  if (!item) return '';
  if (getLang() === 'en' && item.titleEn) return item.titleEn;
  return tr(item.title || item.titleEn || '');
}

export function medItemBody(item) {
  if (!item) return '';
  if (getLang() === 'en' && item.bodyEn) return item.bodyEn;
  return tr(item.body || item.bodyEn || '');
}

export function renderMedLibraryList() {
  medLibraryList.innerHTML = '';
  const author = isMedicalAuthor();

  let items = medLibraryItems.filter(function (item) {
    return author || item.status === 'approved';
  });
  if (medCategoryFilter) {
    items = items.filter(function (item) { return item.category === medCategoryFilter; });
  }
  items.sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });

  if (!items.length) {
    const empty = document.createElement('li');
    empty.textContent = t('no_med_articles');
    medLibraryList.appendChild(empty);
    return;
  }

  items.forEach(function (item) {
    const card = document.createElement('li');
    card.className = 'med-article-card ml-art status-' + (item.status || 'draft');
    card.setAttribute('data-id', item.id || '');

    const det = document.createElement('details');
    det.className = 'ml-det';
    const sum = document.createElement('summary');
    sum.className = 'ml-sum';
    const sumText = document.createElement('span');
    sumText.className = 'ml-sumtxt';
    const tag = document.createElement('span');
    tag.className = 'sport-tag';
    tag.textContent = medCategoryName(item.category);
    const title = document.createElement('b');
    title.className = 'ml-title';
    title.textContent = medItemTitle(item);
    sumText.appendChild(tag);
    sumText.appendChild(title);
    sum.appendChild(sumText);
    if (author) {
      const badge = document.createElement('span');
      badge.className = 'ml-badge ml-st-' + (item.status || 'draft');
      badge.textContent = medStatusName(item.status || 'draft');
      sum.appendChild(badge);
    }
    det.appendChild(sum);

    const inner = document.createElement('div');
    inner.className = 'ml-body';

    if (item.image) {
      const thumbBtn = document.createElement('button');
      thumbBtn.type = 'button';
      thumbBtn.className = 'med-thumb-btn';
      const thumb = document.createElement('img');
      thumb.src = item.image;
      thumb.alt = '';
      thumbBtn.appendChild(thumb);
      thumbBtn.addEventListener('click', function () {
        lightboxTitle.textContent = medItemTitle(item);
        lightboxImages.innerHTML = '';
        addShot(item.image, '');
        lightbox.classList.remove('hidden');
      });
      inner.appendChild(thumbBtn);
    }

    const body = document.createElement('p');
    body.className = 'ml-text';
    body.textContent = medItemBody(item);
    inner.appendChild(body);

    const foot = document.createElement('div');
    foot.className = 'ml-foot';
    const author2 = document.createElement('span');
    setSpecialtyLabel(author2, providerSpecialties(item), item.authorName || '');
    foot.appendChild(author2);
    inner.appendChild(foot);

    if (author) {
      const statusRow = document.createElement('div');
      statusRow.className = 'row';
      const statusSelect = document.createElement('select');
      statusSelect.innerHTML = medStatusOptionsMarkup(item.status);
      statusSelect.addEventListener('change', async function () {
        try {
          await setDoc(doc(db, 'medLibrary', item.id), { status: statusSelect.value }, { merge: true });
          item.status = statusSelect.value;
          card.className = 'med-article-card ml-art status-' + statusSelect.value;
          const bd = sum.querySelector('.ml-badge');
          if (bd) { bd.className = 'ml-badge ml-st-' + statusSelect.value; bd.textContent = medStatusName(statusSelect.value); }
          setStatusMessage(medLibraryMessage, t('status_update_saved'), 'success');
        } catch (error) {
          medLibraryMessage.textContent = problemText(error);
        }
      });
      statusRow.appendChild(statusSelect);
      inner.appendChild(statusRow);
    }

    det.appendChild(inner);
    card.appendChild(det);
    medLibraryList.appendChild(card);
  });
}

export async function loadMedLibrary() {
  medAuthorBox.classList.toggle('hidden', !isMedicalAuthor());
  if (isMedicalAuthor()) {
    fillMedCategorySelect();
    if (!medCategoryPick.value) resetMedForm();
  }
  renderMedRedFlags();
  renderMedCategoryChips();

  medLibraryMessage.textContent = t('loading');
  try {
    // اللي مش متخصص طبي بيشوف بس المقالات المعتمدة — لازم فلتر status
    // في نفس طلب الاستعلام عشان يتوافق مع Firestore Rules (مش ممكن نجيب
    // الكل ونفلتر بعدين، الطلب هيترفض من الأساس)
    const snapshot = isMedicalAuthor()
      ? await getDocs(collection(db, 'medLibrary'))
      : await getDocs(query(collection(db, 'medLibrary'), where('status', '==', 'approved')));
    medLibraryItems = snapshot.docs.map(function (item) {
      return Object.assign({ id: item.id }, item.data());
    });
    medLibraryMessage.textContent = '';
  } catch (error) {
    medLibraryItems = [];
    medLibraryMessage.textContent = problemText(error);
  }
  renderMedLibraryList();
}

