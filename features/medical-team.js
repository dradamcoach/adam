/*
 * المكتبة الطبية واختيار الفريق وبلاغات الإصابة والحجوزات.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من bindMedicalTeam() (الدوال get*() بترجّع القيمة الحالية من app.js).
 */
import { providerStatTiles } from './provider-stats.js?v=1';
import { doc, collection, getDocs, query, where } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getDoc } from './db-read.js?v=1';
import { COACH_EMAIL } from '../firebase-config.js';
import { STR as INJ_STR } from '../injury-map/injury-map-data.js?v=1';
import { SPECIALTIES, specialtyName, specialtyIconSvg, MED_CATEGORIES, MED_REVIEW, DEFAULT_RED_FLAGS, SESSION_TYPES, BOOKING_STATUS } from '../providers.js';

let servicesEl, driveFilesBox, loadTeamView, slotWhenText, mapLinkEl, setDoc, updateDoc, MED_LIBRARY_SEED, db, MAX_SOURCE_BYTES, IMAGE_MAX_SIDE, t, fill, setStatusMessage, ensureRegionLabels, bodyPartName, coachScreen, clientScreen, providerHomeScreen, providerHomeMessage, providerBioText, teamList, teamMessage, teamBackBtn, teamViewScreen, providerSpecialties, specialtiesHaveFlag, guardLibrary, setSpecialtyLabel, renderSpecialtyChips, problemText, showScreen, paintTrialBannerFor, addFig, addShot, compressImage, iconSvg, sqLeadAndStaff, loadClient, classInfoRow, ratingStatsFor, starsDisplayMarkup, openTeamEditor, resetInjuryForm, openInjuryScreen, injuryMapBack, openCalculators, teamEmailsOf, notify, notifyNewTeamMembers, tr, providerWorkEl, providerDistanceKm, kmText, injuryStaffFor, fetchStaffInjuryReports, teamListOf, readLang, getCalcReturnScreen, getMedLibraryScreen, getMedLibraryList, getMedLibraryMessage, getMedLibraryChips, getMedAuthorBox, getMedCategoryPick, getMedTitle, getMedBody, getMedImageInput, getMedImageLabel, getMedImageBox, getMedImagePreview, getMedRedFlagsList, getBookingsList, getBookingsMessage, getInjuryScreen, getInjuryPartsChips, getInjuryDesc, getInjuryMessage, getInjuryHistoryList, readCurrentProviderEmail, readCurrentProviderSpecialty, readCurrentProviderSpecialties, readCurrentProviderData, getOnboardingEmail, getSelectedTeam, getSelectedInjuryParts, getInjuryScanImage, getClientsMessage, getLightbox, getLightboxTitle, getLightboxImages, readCurrentClient, getTabInjuriesBadge, getCoachInjuriesList, getCoachInjuriesMessage, readClientEmail, getClientRecord, readClientName, getTeamProviders, getTeamEditEmail, getTeamEditMode, getInjurySquadCtx, getCalcMessage, getBmrActivitySelect, getMacroGoalSelect, getMACRO_GOALS, getTeamBeforeEdit, getTeamNear, getInjuryFilesPicker, openChatThread;

export function bindMedicalTeam(deps) {
  ({ servicesEl, driveFilesBox, loadTeamView, slotWhenText, mapLinkEl, setDoc, updateDoc, MED_LIBRARY_SEED, db, MAX_SOURCE_BYTES, IMAGE_MAX_SIDE, t, fill, setStatusMessage, ensureRegionLabels, bodyPartName, coachScreen, clientScreen, providerHomeScreen, providerHomeMessage, providerBioText, teamList, teamMessage, teamBackBtn, teamViewScreen, providerSpecialties, specialtiesHaveFlag, guardLibrary, setSpecialtyLabel, renderSpecialtyChips, problemText, showScreen, paintTrialBannerFor, addFig, addShot, compressImage, iconSvg, sqLeadAndStaff, loadClient, classInfoRow, ratingStatsFor, starsDisplayMarkup, openTeamEditor, resetInjuryForm, openInjuryScreen, injuryMapBack, openCalculators, teamEmailsOf, notify, notifyNewTeamMembers, tr, providerWorkEl, providerDistanceKm, kmText, injuryStaffFor, fetchStaffInjuryReports, teamListOf, readLang, getCalcReturnScreen, getMedLibraryScreen, getMedLibraryList, getMedLibraryMessage, getMedLibraryChips, getMedAuthorBox, getMedCategoryPick, getMedTitle, getMedBody, getMedImageInput, getMedImageLabel, getMedImageBox, getMedImagePreview, getMedRedFlagsList, getBookingsList, getBookingsMessage, getInjuryScreen, getInjuryPartsChips, getInjuryDesc, getInjuryMessage, getInjuryHistoryList, readCurrentProviderEmail, readCurrentProviderSpecialty, readCurrentProviderSpecialties, readCurrentProviderData, getOnboardingEmail, getSelectedTeam, getSelectedInjuryParts, getInjuryScanImage, getClientsMessage, getLightbox, getLightboxTitle, getLightboxImages, readCurrentClient, getTabInjuriesBadge, getCoachInjuriesList, getCoachInjuriesMessage, readClientEmail, getClientRecord, readClientName, getTeamProviders, getTeamEditEmail, getTeamEditMode, getInjurySquadCtx, getCalcMessage, getBmrActivitySelect, getMacroGoalSelect, getMACRO_GOALS, getTeamBeforeEdit, getTeamNear, getInjuryFilesPicker, openChatThread } = deps);
}

/* ============================ المكتبة الطبية ============================ */

let medLibraryItems = [];

let medCategoryFilter = '';

let medPickedImage = '';

let medLibraryReturnScreen = null;

function medCategoryName(key) {
  return (MED_CATEGORIES[key] && MED_CATEGORIES[key][readLang()]) || key;
}

function medStatusName(key) {
  return (MED_REVIEW[key] && MED_REVIEW[key][readLang()]) || key;
}

function isMedicalAuthor() {
  return !!(readCurrentProviderEmail() && specialtiesHaveFlag(readCurrentProviderSpecialties(), 'medical'));
}

function fillMedCategorySelect() {
  const keep = getMedCategoryPick().value;
  getMedCategoryPick().innerHTML = '';
  Object.keys(MED_CATEGORIES).forEach(function (key) {
    if (key === 'redflag') return; // علامات الخطر ليها قسم جاهز مستقل، مش مقالات تتكتب
    const option = document.createElement('option');
    option.value = key;
    option.textContent = medCategoryName(key);
    getMedCategoryPick().appendChild(option);
  });
  if (keep) getMedCategoryPick().value = keep;
}

function renderMedRedFlags() {
  getMedRedFlagsList().innerHTML = '';
  DEFAULT_RED_FLAGS.forEach(function (flag) {
    const item = document.createElement('li');
    item.textContent = flag[readLang()] || flag.ar;
    getMedRedFlagsList().appendChild(item);
  });
  const call = document.createElement('li');
  call.className = 'med-123';
  call.textContent = t('med_call_123');
  getMedRedFlagsList().appendChild(call);
}

function renderMedCategoryChips() {
  getMedLibraryChips().innerHTML = '';

  const allChip = document.createElement('span');
  allChip.className = 'chip' + (medCategoryFilter ? '' : ' active');
  allChip.textContent = t('all_categories');
  allChip.addEventListener('click', function () {
    medCategoryFilter = '';
    renderMedCategoryChips();
    renderMedLibraryList();
  });
  getMedLibraryChips().appendChild(allChip);

  Object.keys(MED_CATEGORIES).forEach(function (key) {
    if (key === 'redflag' || (key === 'imaging' && !readCurrentProviderEmail())) return;
    const chip = document.createElement('span');
    chip.className = 'chip' + (medCategoryFilter === key ? ' active' : '');
    chip.textContent = medCategoryName(key);
    chip.addEventListener('click', function () {
      medCategoryFilter = key;
      renderMedCategoryChips();
      renderMedLibraryList();
    });
    getMedLibraryChips().appendChild(chip);
  });
}

function resetMedForm() {
  getMedCategoryPick().value = Object.keys(MED_CATEGORIES).filter(function (k) { return k !== 'redflag'; })[0] || '';
  getMedTitle().value = '';
  getMedBody().value = '';
  medPickedImage = '';
  getMedImageInput().value = '';
  getMedImagePreview().removeAttribute('src');
  getMedImageBox().classList.add('hidden');
  getMedImageLabel().textContent = t('choose_med_image');
}

export function runMedicalTeam1() {
getMedImageInput().addEventListener('change', async function () {
  const file = getMedImageInput().files[0];
  if (!file) return;

  if (file.size > MAX_SOURCE_BYTES) {
    getMedLibraryMessage().textContent = t('image_too_big');
    getMedImageInput().value = '';
    return;
  }

  getMedLibraryMessage().textContent = t('preparing_image');
  try {
    medPickedImage = await compressImage(file, IMAGE_MAX_SIDE, 0.7);
    getMedImagePreview().src = medPickedImage;
    getMedImageBox().classList.remove('hidden');
    getMedImageLabel().textContent = t('image_chosen');
    getMedLibraryMessage().textContent = '';
  } catch (error) {
    getMedLibraryMessage().textContent = t('image_failed');
  }
});
document.getElementById('med-image-remove').addEventListener('click', function () {
  medPickedImage = '';
  getMedImageInput().value = '';
  getMedImagePreview().removeAttribute('src');
  getMedImageBox().classList.add('hidden');
  getMedImageLabel().textContent = t('choose_med_image');
});
document.getElementById('med-save-draft-btn').addEventListener('click', function () {
  saveMedArticle('draft');
});
document.getElementById('med-submit-review-btn').addEventListener('click', function () {
  saveMedArticle('review');
});
document.getElementById('open-medlib-btn').addEventListener('click', function () {
  medLibraryReturnScreen = clientScreen;
  showScreen(getMedLibraryScreen());
  loadMedLibrary();
});
document.getElementById('ph-open-medlib-btn').addEventListener('click', function () {
  if (!guardLibrary('medical', providerHomeMessage)) return;
  medLibraryReturnScreen = providerHomeScreen;
  showScreen(getMedLibraryScreen());
  loadMedLibrary();
});
}

async function saveMedArticle(status) {
  const title = getMedTitle().value.trim();
  const body = getMedBody().value.trim();
  const category = getMedCategoryPick().value;

  if (!title || !body || !category) {
    getMedLibraryMessage().textContent = t('need_med_fields');
    return;
  }

  getMedLibraryMessage().textContent = t('saving');
  try {
    const id = 'med_' + Date.now();
    await setDoc(doc(db, 'medLibrary', id), {
      category: category,
      specialty: readCurrentProviderSpecialty(),
      specialties: readCurrentProviderSpecialties(),
      title: title,
      body: body,
      image: medPickedImage,
      authorEmail: readCurrentProviderEmail(),
      authorName: (readCurrentProviderData() && readCurrentProviderData().name) || readCurrentProviderEmail(),
      status: status,
      createdAt: new Date().toISOString()
    });
    setStatusMessage(getMedLibraryMessage(), t('med_saved'), 'success');
    resetMedForm();
    loadMedLibrary();
  } catch (error) {
    getMedLibraryMessage().textContent = problemText(error);
  }
}

function medStatusOptionsMarkup(currentStatus) {
  return Object.keys(MED_REVIEW).map(function (key) {
    return '<option value="' + key + '"' + (key === (currentStatus || 'draft') ? ' selected' : '') + '>' + medStatusName(key) + '</option>';
  }).join('');
}

function medItemTitle(item) {
  if (!item) return '';
  if (readLang() === 'en' && item.titleEn) return item.titleEn;
  return tr(item.title || item.titleEn || '');
}

function medItemBody(item) {
  if (!item) return '';
  if (readLang() === 'en' && item.bodyEn) return item.bodyEn;
  return tr(item.body || item.bodyEn || '');
}

/* الإصابات والتأهيل والعلاج الطبيعي والأشعة عن طريق المتخصص؛ علامات الخطر تبقى للجميع */
function medForViewer(item) {
  if (readCurrentProviderEmail()) return true;
  if (item.category === 'redflag') return true;
  return !(['rehab', 'physio', 'radiology'].indexOf(item.specialty) !== -1 || item.category === 'imaging' || (item.specialty === 'ortho' && item.category === 'condition'));
}

function renderMedLibraryList() {
  getMedLibraryList().innerHTML = '';
  const author = isMedicalAuthor();

  let items = medLibraryItems.filter(function (item) {
    return author || (item.status === 'approved' && medForViewer(item));
  });
  if (medCategoryFilter) {
    items = items.filter(function (item) { return item.category === medCategoryFilter; });
  }
  items.sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });

  getMedLibraryScreen().classList.toggle('med-client', !author);
  getMedLibraryList().classList.toggle('med-grid', !author);
  closeMedArticle();

  if (!items.length) {
    const empty = document.createElement('li');
    empty.textContent = t('no_med_articles');
    getMedLibraryList().appendChild(empty);
    return;
  }

  /* العميل: شبكة بطاقات بالصور، وكل مقال يفتح في صفحة (شاشة 260) */
  if (!author) {
    items.forEach(function (item) {
      const li = document.createElement('li');
      li.className = 'med-tile';
      li.setAttribute('data-id', item.id || '');
      const b = document.createElement('button');
      b.type = 'button';
      const img = document.createElement('img');
      img.src = medCover(item);
      img.alt = '';
      img.loading = 'lazy';
      const name = document.createElement('b');
      name.textContent = medItemTitle(item);
      b.appendChild(img);
      b.appendChild(name);
      b.addEventListener('click', function () { openMedArticle(item); });
      li.appendChild(b);
      getMedLibraryList().appendChild(li);
    });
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
        getLightboxTitle().textContent = medItemTitle(item);
        getLightboxImages().innerHTML = '';
        addShot(item.image, '');
        getLightbox().classList.remove('hidden');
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
          setStatusMessage(getMedLibraryMessage(), t('status_update_saved'), 'success');
        } catch (error) {
          getMedLibraryMessage().textContent = problemText(error);
        }
      });
      statusRow.appendChild(statusSelect);
      inner.appendChild(statusRow);
    }

    det.appendChild(inner);
    card.appendChild(det);
    getMedLibraryList().appendChild(card);
  });
}

function medSex() { return document.body.dataset.adamSex === 'f' ? 'f' : 'm'; }

const MED_COVERS = { condition: 'back', imaging: 'knee', medication: 'sugar', supplement: 'sugar', protocol: 'walk', education: 'bp' };

function medCover(item) {
  return item.image || ('assets/c/med-' + (MED_COVERS[item.category] || 'bp') + '-' + medSex() + '.webp');
}

/* علامات توقف التمرين العامة (شاشة 262) */
const MED_STOPS = [
  ['dizzy', 'med_stop_dizzy'], ['chest', 'med_stop_chest'], ['headache', 'med_stop_headache'], ['blur', 'med_stop_blur']
];

function closeMedArticle() {
  const box = document.getElementById('med-article');
  if (box) box.remove();
  getMedLibraryScreen().classList.remove('med-reading');
}

function openMedArticle(item) {
  closeMedArticle();
  const box = document.createElement('div');
  box.id = 'med-article';
  const h = document.createElement('h2');
  h.textContent = medItemTitle(item);
  const sub = document.createElement('p');
  sub.className = 'med-sub';
  const words = String(medItemBody(item)).split(/\s+/).length;
  const mins = Math.max(1, Math.round(words / 180));
  sub.textContent = mins < 3 ? t(mins === 1 ? 'med_read_one' : 'med_read_two') : fill('med_read_time', { n: mins });
  const hero = document.createElement('img');
  hero.className = 'med-hero';
  hero.src = item.image || ('assets/c/med-walk-' + medSex() + '.webp');
  hero.alt = '';
  if (item.image) {
    hero.addEventListener('click', function () {
      getLightboxTitle().textContent = medItemTitle(item);
      getLightboxImages().innerHTML = '';
      addShot(item.image, '');
      getLightbox().classList.remove('hidden');
    });
  }
  const body = document.createElement('p');
  body.className = 'med-text';
  body.textContent = medItemBody(item);
  const by = document.createElement('p');
  by.className = 'med-by';
  setSpecialtyLabel(by, providerSpecialties(item), item.authorName || '');
  const stopH = document.createElement('h3');
  stopH.textContent = t(medSex() === 'f' && readLang() === 'ar' ? 'med_stop_title_f' : 'med_stop_title');
  const stops = document.createElement('div');
  stops.className = 'med-stops';
  MED_STOPS.forEach(function (s) {
    const f = document.createElement('figure');
    const img = document.createElement('img');
    img.src = 'assets/c/med-stop-' + s[0] + '-' + medSex() + '.webp';
    img.alt = '';
    const cap = document.createElement('figcaption');
    cap.textContent = t(s[1]);
    f.appendChild(img);
    f.appendChild(cap);
    stops.appendChild(f);
  });
  const ask = document.createElement('button');
  ask.type = 'button';
  ask.className = 'med-ask';
  ask.textContent = t(medSex() === 'f' && readLang() === 'ar' ? 'med_ask_doctor_f' : 'med_ask_doctor');
  ask.addEventListener('click', function () {
    closeMedArticle();
    const team = document.getElementById('view-team-btn');
    if (team) team.click();
  });
  [h, sub, hero, body, by, stopH, stops, ask].forEach(function (el) { box.appendChild(el); });
  getMedLibraryScreen().appendChild(box);
  getMedLibraryScreen().classList.add('med-reading');
  window.scrollTo(0, 0);
}

export async function loadMedLibrary() {
  getMedAuthorBox().classList.toggle('hidden', !isMedicalAuthor());
  if (isMedicalAuthor()) {
    fillMedCategorySelect();
    if (!getMedCategoryPick().value) resetMedForm();
  }
  renderMedRedFlags();
  renderMedCategoryChips();

  getMedLibraryMessage().textContent = t('loading');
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
    getMedLibraryMessage().textContent = '';
  } catch (error) {
    medLibraryItems = [];
    getMedLibraryMessage().textContent = problemText(error);
  }
  renderMedLibraryList();
}

export function runMedicalTeam2() {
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
    return medLibraryItems.filter(function (it) { return isMedicalAuthor() || (it.status === 'approved' && medForViewer(it)); }).map(function (it) {
      return { id: it.id, title: medItemTitle(it), cat: medCategoryName(it.category), body: medItemBody(it) };
    });
  },
  open: async function (id) {
    medLibraryReturnScreen = (typeof readCurrentProviderEmail() !== 'undefined' && readCurrentProviderEmail()) ? providerHomeScreen : clientScreen;
    showScreen(getMedLibraryScreen());
    await loadMedLibrary();
    if (!id) return;
    const li = getMedLibraryList().querySelector('li[data-id="' + String(id).replace(/"/g, '') + '"]');
    if (li) {
      const d = li.querySelector('details');
      if (d) d.open = true;
      li.scrollIntoView({ block: 'start' });
    }
  }
};
document.getElementById('med-library-back-btn').addEventListener('click', function (e) {
  if (document.getElementById('med-article')) {
    e.stopImmediatePropagation();
    closeMedArticle();
    return;
  }
}, true);
document.getElementById('med-library-back-btn').addEventListener('click', function () {
  showScreen(medLibraryReturnScreen || clientScreen);
});
document.getElementById('seed-medlib-btn').addEventListener('click', async function () {
  getClientsMessage().textContent = t('seeding_library');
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
        authorEmail: readCurrentProviderEmail(),
        authorName: t('seed_author_label'),
        status: 'draft',
        createdAt: new Date().toISOString()
      });
      added++;
    }
    getClientsMessage().textContent = fill('seed_done', { n: added });
  } catch (error) {
    getClientsMessage().textContent = problemText(error);
  }
});
}

/*
 * ترشيح المتخصصين: بنجمع تقييمهم (بمتوسط بايزي بسيط عشان تقييم
 * واحد بـ5 نجوم ميغلبش على تقييمات كتير كويسة) مع مدى نشاطهم
 * الأخير (lastActiveAt) — الأعلى نتيجة يظهر الأول وياخد شارة "موصى به".
 */
function providerScore(provider) {
  const stats = ratingStatsFor(provider.email);
  const bayesianAvg = (stats.avg * stats.count + 4 * 2) / (stats.count + 2);
  let recency = 0;
  if (provider.lastActiveAt) {
    const days = Math.floor((Date.now() - new Date(provider.lastActiveAt).getTime()) / 86400000);
    if (days <= 3) recency = 1;
    else if (days <= 14) recency = 0.6;
    else if (days <= 30) recency = 0.3;
  }
  return bayesianAvg + recency;
}

function isProviderRecentlyActive(provider) {
  if (!provider.lastActiveAt) return false;
  const days = Math.floor((Date.now() - new Date(provider.lastActiveAt).getTime()) / 86400000);
  return days <= 14;
}

export function touchProviderActivity(email) {
  // بنكتب الإيميل مع كل لمسة — المستند اللي بيتعمل من هنا كان بيطلع
  // من غير حقل email، وبعدين أي حتة بتقرا provider.email تطلع undefined
  setDoc(doc(db, 'providers', email), { email: email, lastActiveAt: new Date().toISOString() }, { merge: true }).catch(function () {
    // مش مشكلة لو فشل التحديث ده — مجرد إشارة نشاط، مش بيانات أساسية
  });
}

/* ============================================================
   اختيار الفريق — صور دائرية بدل الكروت العريضة
   الكروت القديمة كانت بتاخد الشاشة كلها لكل متخصص، فالعميل
   بيلف كتير قبل ما يشوف حد تاني. دلوقتي صف صور صغيرة لكل
   تخصص، واللي يعجبه يدوس عليه يفتحله البروفيل كامل
   ============================================================ */

let teamSearchTerm = '';

/*
 * الألقاب مش جزء من الاسم: "د. سارة عبد الله" اسمها الأول "سارة"
 * مش "د." — من غير كده الصور كلها هتطلع مكتوب عليها "د" والأسماء
 * تحتها كلها "د."
 */
const NAME_TITLES = ['د', 'د.', 'دكتور', 'دكتورة', 'أ', 'أ.', 'ا', 'ا.', 'م', 'م.', 'مهندس',
                     'كابتن', 'كابتن.', 'كوتش', 'أستاذ', 'استاذ', 'dr', 'dr.', 'mr', 'mr.',
                     'mrs', 'mrs.', 'ms', 'ms.', 'coach', 'prof', 'prof.'];

export function nameParts(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  const stripped = parts.filter(function (part, index) {
    if (index > 1) return true;
    return NAME_TITLES.indexOf(part.toLowerCase()) === -1;
  });
  return stripped.length ? stripped : parts;
}

/* الاسم الأول بس — الاسم الكامل جوه البروفيل */
export function providerShortName(provider) {
  const parts = nameParts(provider && provider.name);
  return parts[0] || (provider && provider.email) || '';
}

/* الحروف الأولى من الاسم — بديل محترم لما مفيش صورة */
export function providerInitials(name) {
  const parts = nameParts(name);
  if (!parts.length) return '؟';
  if (parts.length === 1) return parts[0].slice(0, 2);
  return parts[0].charAt(0) + parts[1].charAt(0);
}

/* لون ثابت لكل متخصص من اسمه — عشان الحرفين مايبقوش رمادي ممل */
const AVATAR_TINTS = ['var(--adam-green)', '#38bdf8', '#a78bfa', '#f59e0b', '#f472b6', '#2dd4bf'];

export function providerTint(email) {
  let sum = 0;
  String(email || '').split('').forEach(function (ch) { sum += ch.charCodeAt(0); });
  return AVATAR_TINTS[sum % AVATAR_TINTS.length];
}

export function providerAvatar(provider, size) {
  const wrap = document.createElement('span');
  wrap.className = 'ap-ring';
  if (size) wrap.classList.add('ap-ring-' + size);

  if (provider.photo) {
    const image = document.createElement('img');
    image.src = provider.photo;
    image.alt = '';
    image.loading = 'lazy';
    image.addEventListener('error', function () {
      image.remove();
      wrap.appendChild(initialsNode(provider));
    });
    wrap.appendChild(image);
  } else {
    wrap.appendChild(initialsNode(provider));
  }
  return wrap;
}

function initialsNode(provider) {
  const span = document.createElement('span');
  span.className = 'ap-initials';
  span.textContent = providerInitials(provider.name);
  span.style.color = providerTint(provider.email);
  span.style.background = 'color-mix(in srgb, ' + providerTint(provider.email) + ' 16%, transparent)';
  return span;
}

function providerMatchesSearch(provider) {
  if (!teamSearchTerm) return true;
  const term = teamSearchTerm.toLowerCase();
  return String(provider.name || '').toLowerCase().indexOf(term) !== -1
      || String(provider.email || '').toLowerCase().indexOf(term) !== -1;
}

export function renderTeamPicker() {
  teamList.innerHTML = '';

  /* تجميع حسب التخصص — اللي عنده أكتر من تخصص بيظهر في كل قسم يخصه */
  const bySpecialty = {};
  getTeamProviders().forEach(function (provider) {
    if (!providerMatchesSearch(provider)) return;
    providerSpecialties(provider).forEach(function (key) {
      if (!bySpecialty[key]) bySpecialty[key] = [];
      bySpecialty[key].push(provider);
    });
  });
  Object.keys(bySpecialty).forEach(function (specialty) {
    bySpecialty[specialty].sort(function (a, b) {
      /* «الأقرب ليا»: اللي عنده مكان على الخريطة بالمسافة، والباقي بعدهم بالترتيب العادي */
      if (getTeamNear()) {
        const da = providerDistanceKm(a), db2 = providerDistanceKm(b);
        if (da !== null || db2 !== null) {
          if (da === null) return 1;
          if (db2 === null) return -1;
          if (da !== db2) return da - db2;
        }
      }
      return providerScore(b) - providerScore(a);
    });
  });

  let shown = 0;
  Object.keys(SPECIALTIES).forEach(function (specialty) {
    const list = bySpecialty[specialty];
    if (!list || !list.length) return;
    if (window.adamIosHidesSpec && window.adamIosHidesSpec(specialty)) return;
    shown += list.length;

    const section = document.createElement('div');
    section.className = 'team-specialty-section';

    const heading = document.createElement('div');
    heading.className = 'team-spec-head';
    const title = document.createElement('h3');
    title.innerHTML = specialtyIconSvg(specialty);
    title.appendChild(document.createTextNode(' ' + specialtyName(specialty, readLang())));
    heading.appendChild(title);
    const count = document.createElement('span');
    count.className = 'team-spec-count';
    count.textContent = list.length;
    heading.appendChild(count);
    section.appendChild(heading);

    const row = document.createElement('div');
    row.className = 'avatar-row';

    list.forEach(function (provider, index) {
      const pick = document.createElement('button');
      pick.type = 'button';
      pick.className = 'avatar-pick';
      pick.dataset.email = provider.email;
      pick.dataset.spec = specialty;
      if (getSelectedTeam()[specialty] === provider.email) pick.classList.add('selected');

      pick.appendChild(providerAvatar(provider));

      if (index === 0 && !teamSearchTerm && !getTeamNear()) {
        const badge = document.createElement('span');
        badge.className = 'ap-badge';
        badge.textContent = t('recommended_short');
        pick.appendChild(badge);
      }
      if (isProviderRecentlyActive(provider)) {
        const dot = document.createElement('span');
        dot.className = 'ap-live';
        pick.appendChild(dot);
      }

      const name = document.createElement('span');
      name.className = 'ap-name';
      name.textContent = providerShortName(provider);
      pick.appendChild(name);
      const km = getTeamNear() ? providerDistanceKm(provider) : null;
      if (km !== null) {
        const dist = document.createElement('span');
        dist.className = 'ap-dist';
        dist.textContent = kmText(km);
        pick.appendChild(dist);
      }

      const stats = ratingStatsFor(provider.email);
      if (stats.count) {
        const rating = document.createElement('span');
        rating.className = 'ap-rating';
        rating.innerHTML = '';
    rating.appendChild(iconSvg('star', 'ui-icon'));
    rating.appendChild(document.createTextNode(' ' + stats.avg.toFixed(1)));
        pick.appendChild(rating);
      }

      pick.addEventListener('click', function () {
        openProviderSheet(provider, specialty);
      });

      row.appendChild(pick);
    });

    section.appendChild(row);
    teamList.appendChild(section);
  });

  const empty = document.getElementById('team-empty');
  if (empty) empty.classList.toggle('hidden', shown > 0);

  renderTeamSelection();
}

/* ملخّص اللي اتاختار تحت — عشان العميل يشوف فريقه وهو بيبني */
function renderTeamSelection() {
  teamList.querySelectorAll('.avatar-pick').forEach(function (pick) {
    pick.classList.toggle('selected', getSelectedTeam()[pick.dataset.spec] === pick.dataset.email);
  });

  const box = document.getElementById('team-picked');
  if (!box) return;
  const keys = Object.keys(getSelectedTeam()).filter(function (key) { return !!getSelectedTeam()[key]; });
  box.innerHTML = '';
  box.classList.toggle('hidden', !keys.length);
  if (!keys.length) return;

  const title = document.createElement('div');
  title.className = 'tp-title';
  title.textContent = fill('team_picked_count', { n: keys.length });
  box.appendChild(title);

  const row = document.createElement('div');
  row.className = 'tp-row';
  keys.forEach(function (key) {
    const provider = getTeamProviders().filter(function (item) { return item.email === getSelectedTeam()[key]; })[0];
    if (!provider) return;
    const chip = document.createElement('span');
    chip.className = 'tp-chip';
    chip.innerHTML = specialtyIconSvg(key);
    chip.appendChild(document.createTextNode(' ' + providerShortName(provider)));
    row.appendChild(chip);
  });
  box.appendChild(row);
}

let providerSheet;
let teamSearchInput;
export function runMedicalTeam3() {
/* ---------- شيت بروفايل المتخصص ---------- */

providerSheet = document.getElementById('provider-sheet');
document.getElementById('ps-close').addEventListener('click', closeProviderSheet);
document.getElementById('ps-pick-btn').addEventListener('click', function () {
  if (!sheetProvider || !sheetSpecialty) return;
  if (getSelectedTeam()[sheetSpecialty] === sheetProvider.email) {
    delete getSelectedTeam()[sheetSpecialty];
  } else {
    getSelectedTeam()[sheetSpecialty] = sheetProvider.email;
  }
  renderTeamSelection();
  closeProviderSheet();
});
teamSearchInput = document.getElementById('team-search');
if (teamSearchInput) {
  teamSearchInput.addEventListener('input', function () {
    teamSearchTerm = teamSearchInput.value.trim();
    renderTeamPicker();
  });
}
document.getElementById('change-team-btn').addEventListener('click', openTeamEditor);
teamBackBtn.addEventListener('click', function () {
  showScreen(teamViewScreen);
  loadTeamView();
});
document.getElementById('team-save-btn').addEventListener('click', async function () {
  teamMessage.textContent = t('saving');
  try {
    const payload = {
      team: getSelectedTeam(),
      teamEmails: teamListOf(getSelectedTeam()),
      coachEmail: getSelectedTeam().coach || ''
    };
    if (getTeamEditMode() === 'onboarding') payload.onboarded = true;
    await setDoc(doc(db, 'clients', getTeamEditEmail()), payload, { merge: true });
    notifyNewTeamMembers(getTeamBeforeEdit(), getSelectedTeam());
    showScreen(clientScreen);
    loadClient(getTeamEditEmail());
    /* بعد الأونبوردنج الشاشة بتتفتح من هنا مش من routeUser، فالبانر
       ماكانش بيترسم غير بعد refresh */
    paintTrialBannerFor(getTeamEditEmail());
  } catch (error) {
    teamMessage.textContent = problemText(error);
  }
});
document.getElementById('team-skip-btn').addEventListener('click', async function () {
  try {
    /* onboarded في نداء لوحده: لو القواعد رفضت أي حقل تاني، onboarded
       لازم تتسجل برضه — وإلا العميل يرجع للأونبوردنج كل دخول */
    await setDoc(doc(db, 'clients', getOnboardingEmail()), { onboarded: true }, { merge: true });
    const obSkipName = (document.getElementById('ob-name') && document.getElementById('ob-name').value) || getOnboardingEmail();
    try {
      await setDoc(doc(db, 'clients', getOnboardingEmail()), {
        needsCoach: true,
        needsCoachAt: new Date().toISOString()
      }, { merge: true });
    } catch (extraError) { /* الحقلين مش أساسيين — العميل دخل خلاص */ }
    /* الإشعار بره الـtry: لو القواعد رفضت الحقلين، المدرب لازم يتبلّغ برضه */
    try {
      notify(COACH_EMAIL, 'client_no_team', {
        about: getOnboardingEmail(),
        aboutName: obSkipName,
        params: function () { return { name: obSkipName }; }
      });
    } catch (notifyError) { /* الإشعار مش أساسي لدخول العميل */ }
  } catch (error) {
    // مش هنوقف العميل بسبب فشل الخطوة دي، هيقدر يختار فريقه بعدين
  }
  showScreen(clientScreen);
  loadClient(getOnboardingEmail());
  paintTrialBannerFor(getOnboardingEmail());
});
document.querySelectorAll('#injury-screen .hotspot').forEach(function (node) {
  node.addEventListener('click', function () {
    const part = node.getAttribute('data-part');
    const index = getSelectedInjuryParts().indexOf(part);
    if (index === -1) getSelectedInjuryParts().push(part); else getSelectedInjuryParts().splice(index, 1);
    refreshHotspots();
  });
});
}

let sheetProvider = null;

let sheetSpecialty = '';

export function openProviderSheet(provider, specialty) {
  sheetProvider = provider;
  sheetSpecialty = specialty || '';

  const body = document.getElementById('ps-body');
  document.getElementById('ps-title').textContent = specialty
    ? specialtyName(specialty, readLang())
    : t('provider_profile_title');
  body.innerHTML = '';

  const head = document.createElement('div');
  head.className = 'ps-head';
  head.appendChild(providerAvatar(provider, 'lg'));

  const info = document.createElement('div');
  info.className = 'ps-info';

  const name = document.createElement('div');
  name.className = 'ps-name';
  name.textContent = provider.name || provider.email;
  info.appendChild(name);

  const stats = ratingStatsFor(provider.email);
  const stars = document.createElement('div');
  stars.className = 'stars-display';
  stars.innerHTML = starsDisplayMarkup(stats.avg, stats.count);
  info.appendChild(stars);

  if (isProviderRecentlyActive(provider)) {
    const live = document.createElement('span');
    live.className = 'team-badge active-now';
    live.textContent = t('active_now_badge');
    info.appendChild(live);
  }

  head.appendChild(info);
  body.appendChild(head);

  const chips = document.createElement('div');
  chips.className = 'ps-chips';
  renderSpecialtyChips(chips, providerSpecialties(provider));
  body.appendChild(chips);

  /* أرقامه: كام عميل وكام تقييم — العميل بيختار بمعلومة مش بإحساس */
  const nums = document.createElement('div');
  body.appendChild(nums);
  providerStatTiles(db, provider.email, stats, nums);
  const numbers = document.createElement('div');
  numbers.className = 'ps-numbers';
  [
    { value: Number(provider.clientsCount) || 0, label: t('ps_clients') },
    { value: stats.count, label: t('ps_reviews') },
    { value: stats.count ? stats.avg.toFixed(1) : '—', label: t('ps_rating') }
  ].forEach(function (cell) {
    const box = document.createElement('div');
    box.className = 'ps-num';
    const v = document.createElement('strong');
    v.textContent = cell.value;
    box.appendChild(v);
    const l = document.createElement('span');
    l.textContent = cell.label;
    box.appendChild(l);
    numbers.appendChild(box);
  });
  body.appendChild(numbers);

  if (providerBioText(provider)) {
    const bio = document.createElement('p');
    bio.className = 'ps-bio';
    bio.textContent = providerBioText(provider);
    body.appendChild(bio);
  }
  const workSheet = providerWorkEl(provider);
  if (workSheet) body.appendChild(workSheet);

  const services = servicesEl && servicesEl(provider, t('svc_in_card'), function (p) { return fill('class_price_label', { price: p }); });
  if (services) body.appendChild(services);

  if ((provider.certifications || provider.certs)) {
    const certs = document.createElement('div');
    certs.className = 'ps-certs';
    const certTitle = document.createElement('div');
    certTitle.className = 'ps-sec-title';
    certTitle.textContent = t('ps_certs');
    certs.appendChild(certTitle);
    const certText = document.createElement('p');
    certText.textContent = provider.certifications || provider.certs;
    certs.appendChild(certText);
    body.appendChild(certs);
  }

  const pickBtn = document.getElementById('ps-pick-btn');
  const already = sheetSpecialty && getSelectedTeam()[sheetSpecialty] === provider.email;
  pickBtn.textContent = already ? t('ps_remove') : t('ps_pick');
  pickBtn.classList.toggle('picked', already);
  pickBtn.classList.toggle('hidden', !sheetSpecialty);

  providerSheet.classList.remove('hidden');
  document.body.classList.add('focus-open');
}

function closeProviderSheet() {
  providerSheet.classList.add('hidden');
  document.body.classList.remove('focus-open');
}

/* ============================ بلاغ الإصابة والألم ============================ */

export function refreshHotspots() {
  document.querySelectorAll('#injury-screen .hotspot').forEach(function (node) {
    node.classList.toggle('selected', getSelectedInjuryParts().indexOf(node.getAttribute('data-part')) !== -1);
  });

  getInjuryPartsChips().innerHTML = '';
  getSelectedInjuryParts().forEach(function (part) {
    const chip = document.createElement('span');
    chip.className = 'chip active';
    chip.textContent = bodyPartName(part);
    getInjuryPartsChips().appendChild(chip);
  });
}

export async function loadInjuryHistory() {
  if (!getInjuryHistoryList() || !getInjuryHistoryList().isConnected) return;
  getInjuryHistoryList().innerHTML = '';
  try {
    /* العميل مايقدرش يقرا كل البلاغات — بلاغاته هو بس */
    const snapshot = await getDocs(query(collection(db, 'injuryReports'), where('clientEmail', '==', readClientEmail())));
    const mine = snapshot.docs
      .map(function (item) { return Object.assign({ id: item.id }, item.data()); })
      .filter(function (report) { return report.clientEmail === readClientEmail(); })
      .sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });

    if (!mine.length) {
      const empty = document.createElement('li');
      empty.textContent = t('no_injury_reports');
      empty.style.flexDirection = 'column';
      addFig(empty, 'adambody');
      getInjuryHistoryList().appendChild(empty);
      return;
    }

    mine.forEach(function (report) {
      const item = document.createElement('li');

      const parts = document.createElement('div');
      parts.className = 'client-name';
      parts.textContent = (report.bodyParts || []).map(bodyPartName).join(readLang() === 'ar' ? '، ' : ', ');
      item.appendChild(parts);

      if (report.description) {
        const desc = document.createElement('div');
        desc.className = 'client-email';
        desc.textContent = report.description;
        item.appendChild(desc);
      }

      if (Array.isArray(report.files) && report.files.length) item.appendChild(driveFilesBox(report.files));

      const status = document.createElement('div');
      status.className = 'client-status';
      status.textContent = t('status_' + (report.status || 'requested'));
      item.appendChild(status);

      getInjuryHistoryList().appendChild(item);
    });
  } catch (error) {
    // مش هنوقف الشاشة بسبب فشل تحميل السجل القديم
  }
}

export function runMedicalTeam4() {
document.getElementById('injury-submit-btn').addEventListener('click', async function () {
  if (!getSelectedInjuryParts().length) {
    getInjuryMessage().textContent = t('need_injury_parts');
    return;
  }

  getInjuryMessage().textContent = t('saving');
  try {
    const desc = getInjuryDesc().value.trim();
    const reportedParts = await writeInjuryReport(getSelectedInjuryParts(), desc);
    setStatusMessage(getInjuryMessage(), t('injury_saved'), 'success');
    window.__adamInjNote = '';
  window.__adamInjSent = { parts: (reportedParts || getSelectedInjuryParts()).slice(), desc: desc };
    notifyInjuryReport(reportedParts);
    resetInjuryForm();
    if (getInjuryFilesPicker()) getInjuryFilesPicker().reset();
    loadInjuryHistory();
    if (window.ADAM_PLUS) window.ADAM_PLUS.open('injsent');
  } catch (error) {
    getInjuryMessage().textContent = problemText(error);
  }
});
}

/* ---------------------------- خريطة الإصابة على الجسم (من v6) ----------------------------
   الخريطة التفاعلية في injury-map/ وبتقرا نفس ملفات muscle-map. بتاخد مكان خريطة
   شاشة الإصابة بس؛ رفع الأشعة والمرفقات والسجل والتوجيه للفريق فاضلين زي ما هم.
   الخريطة القديمة فاضلة في الصفحة مخفية عشان المستمعين المربوطين بيها يفضلوا شغالين،
   ولو مجلد الخريطة مش موجود النموذج القديم بيشتغل عادي. */
var injuryMapInstance = null;

var injuryMapPending = null;

var injuryMapModule = null;

var injuryMapLang = '';

export function injuryMapSex() {
  const g = String((getClientRecord() && getClientRecord().gender) || '').toLowerCase();
  return (g === 'female' || g === 'f') ? 'female' : 'male';
}

function injuryMapHost() {
  let host = document.getElementById('injury-map-root');
  if (!host) {
    host = document.createElement('div');
    host.id = 'injury-map-root';
    getInjuryScreen().insertBefore(host, getInjuryScreen().firstChild);
  }
  return host;
}

function injuryMapCss() {
  if (document.getElementById('injury-map-css')) return;
  const link = document.createElement('link');
  link.id = 'injury-map-css';
  link.rel = 'stylesheet';
  link.href = 'injury-map/injury-map.css';
  document.head.appendChild(link);
}

export function injuryMapHideLegacy() {
  ['.body-maps', '#injury-parts-chips', '#injury-desc', '#injury-submit-btn', '#injury-back-btn', 'h2[data-t="injury_title"]', 'p.or', 'label[data-t="injury_desc_label"]'].forEach(function (sel) {
    Array.prototype.forEach.call(getInjuryScreen().querySelectorAll(sel), function (node) {
      node.hidden = true;
      node.style.display = 'none';
    });
  });
}

/* ---------- مسار الشاشة الجديدة لوحده ----------
   قبل كده: showScreen بترسم الشاشة القديمة، وبعدين injuryMapAttach بتحمّل الموديول
   (import شبكة) وبعدها injuryMapHideLegacy بتخفي بعض العناصر — فالقديمة بتظهر لحظة،
   ورفع الأشعة/المرفقات/البلاغات السابقة مكانتش بتختفي خالص.
   دلوقتي: بنخفي القديمة قبل أول رسم، وبعد نجاح تركيب الخريطة بنشيل عناصرها من
   الصفحة، ولو الموديول فشل بنرجّع القديمة زي ما كانت. */
var INJURY_LEGACY_SELECTORS = ['.body-maps', '#injury-parts-chips', '#injury-desc', '#injury-submit-btn', 'h2[data-t="injury_title"]', 'p.or', 'label[data-t="injury_desc_label"]', '#injury-scan-label', '#injury-scan-box', '#injury-files-box', '#injury-history-list', 'h3[data-t="injury_history"]', '#injury-message'];

/* زرار الرجوع بيتشال بعد التركيب بس — عشان لو النت بطيء يبقى فيه مخرج */
var INJURY_BACK_SELECTOR = ['#injury-back-btn'];

export function injuryMapSkeleton(on) {
  var sk = document.getElementById('injury-map-skeleton');
  if (!on) { if (sk && sk.parentNode) sk.parentNode.removeChild(sk); return; }
  if (sk) return;
  sk = document.createElement('div');
  sk.id = 'injury-map-skeleton';
  sk.setAttribute('dir', readLang() === 'ar' ? 'rtl' : 'ltr');
  sk.style.cssText = 'padding:48px 16px;text-align:center;opacity:.75;font-size:15px';
  sk.textContent = t('injury_map_loading');
  getInjuryScreen().insertBefore(sk, getInjuryScreen().firstChild);
}

function injuryMapRemoveLegacy() {
  INJURY_LEGACY_SELECTORS.concat(INJURY_BACK_SELECTOR).forEach(function (sel) {
    Array.prototype.forEach.call(getInjuryScreen().querySelectorAll(sel), function (node) {
      if (node.parentNode) node.parentNode.removeChild(node);
    });
  });
}

function injuryMapRestoreLegacy() {
  INJURY_LEGACY_SELECTORS.forEach(function (sel) {
    Array.prototype.forEach.call(getInjuryScreen().querySelectorAll(sel), function (node) {
      node.hidden = false;
      node.style.display = '';
    });
  });
}

/* بلاغات العميل السابقة — مكانها بقى جوه الشاشة الجديدة بعد ما شيلنا القديمة.
   بياناتها من injuryReports زي ما هي، ومحدودة ببلاغات صاحب الحساب. */
export async function injuryHistoryBlockRender() {
  var host = document.getElementById('injury-history-new');
  if (!host) {
    host = document.createElement('div');
    host.id = 'injury-history-new';
    host.style.cssText = 'margin:18px 16px 32px';
    getInjuryScreen().appendChild(host);
  }
  host.innerHTML = '';
  if (!readClientEmail()) return;
  try {
    var snap = await getDocs(query(collection(db, 'injuryReports'), where('clientEmail', '==', readClientEmail())));
    var mine = snap.docs
      .map(function (item) { return Object.assign({ id: item.id }, item.data()); })
      .sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });
    if (!mine.length) return;
    var head = document.createElement('h3');
    head.textContent = t('injury_history');
    head.style.cssText = 'font-size:15px;margin:0 0 10px;opacity:.85';
    host.appendChild(head);
    mine.slice(0, 10).forEach(function (report) {
      var row = document.createElement('div');
      row.className = 'card';
      row.style.cssText = 'padding:10px 12px;margin-bottom:8px;font-size:14px';
      var parts = (report.bodyParts || []).map(bodyPartName).filter(Boolean).join(readLang() === 'ar' ? '، ' : ', ');
      var when = String(report.createdAt || '').slice(0, 10);
      var state = report.status === 'requested' ? t('injury_state_requested') : t('injury_state_updated');
      row.textContent = [parts || '—', when, state].filter(Boolean).join(' · ');
      host.appendChild(row);
    });
  } catch (e) { /* البلاغات مكملة للحالة الأساسية — مش بنوقف الشاشة */ }
}

function notifyInjuryReport(parts) {
  notify(teamEmailsOf(getClientRecord()).concat(getInjurySquadCtx() ? getInjurySquadCtx().staff : []).filter(function (e, i, all) { return e && all.indexOf(e) === i; }), 'injury_new', {
    target: 'client', about: readClientEmail(), aboutName: readClientName() || '',
    params: function () {
      return { name: readClientName() || readClientEmail(), parts: parts.map(bodyPartName).join(readLang() === 'ar' ? '، ' : ', ') };
    }
  });
}

async function writeInjuryReport(parts, description, extra) {
  const id = 'injury_' + Date.now();
  let staff = await injuryStaffFor(readClientEmail());
  if (getInjurySquadCtx()) staff = staff.concat(getInjurySquadCtx().staff).filter(function (e, i, all) { return e && all.indexOf(e) === i; }).sort();
  await setDoc(doc(db, 'injuryReports', id), Object.assign({
    clientEmail: readClientEmail(),
    clientName: readClientName(),
    staff: staff,
    squadId: getInjurySquadCtx() ? getInjurySquadCtx().id : '',
    squadName: getInjurySquadCtx() ? getInjurySquadCtx().name : '',
    bodyParts: parts.slice(),
    description: description,
    scan: getInjuryScanImage(),
    files: getInjuryFilesPicker() ? getInjuryFilesPicker().refs() : [],
    status: 'requested',
    createdAt: new Date().toISOString()
  }, extra || {}));
  return parts.slice();
}

async function injuryMapSubmit(report) {
  const parts = ((report && report.bodyParts) || []).slice();
  const description = [report.summary, report.note].filter(Boolean).join('\n');
  await writeInjuryReport(parts, description, {
    injuryMap: {
      regions: report.regions || [],
      place: report.place || '',
      placeLabel: report.placeLabel || {},
      answers: report.answers || {},
      summary: report.summary || '',
      note: report.note || '',
      clinicalDecision: null
    }
  });
  notifyInjuryReport(parts);
  resetInjuryForm();
  if (getInjuryFilesPicker()) getInjuryFilesPicker().reset();
  loadInjuryHistory();
  injuryHistoryBlockRender();
  /* شاشة «تم إرسال البلاغ» (189) */
  const a = (report && report.answers) || {};
  const label = (report && report.placeLabel) || {};
  window.__adamInjSent = { place: document.documentElement.lang === 'en' ? label.en : label.ar, pain: a.pain, desc: (report && report.summary) || description, flags: (a.flags || []).length };
  if (window.ADAM_PLUS) window.ADAM_PLUS.open('injsent');
}

async function injuryMapLoad() {
  let mod = injuryMapModule;
  if (!mod) {
    try { mod = await import('../injury-map/injury-map.js?v=2'); }
    catch (error) {
      injuryMapSkeleton(false);
      injuryMapRestoreLegacy();
      return;
    }
    injuryMapModule = mod;
  }
  injuryMapCss();
  injuryMapHideLegacy();
  injuryMapLang = readLang();
  try {
    injuryMapInstance = mod.mountInjuryMap(injuryMapHost(), {
      lang: readLang(),
      sex: injuryMapSex(),
      getNote: function () { const n = window.__adamInjNote || ''; window.__adamInjNote = ''; return n; },
      onBack: injuryMapBack,
      onHome: function () { const home = document.querySelector('#client-appbar .appbar-btn[data-mode="home"]'); if (home && !getInjurySquadCtx()) home.click(); else injuryMapBack(); },
      onSubmit: injuryMapSubmit
    });
  } catch (e) {
    /* التركيب نفسه فشل: نرجّع القديمة بدل شاشة فاضية */
    injuryMapInstance = null;
    injuryMapSkeleton(false);
    injuryMapRestoreLegacy();
    return;
  }
  /* الخريطة ليها كارت خاص بيها، فنشيل كارت الشاشة عشان ما يبقاش كارت جوه كارت
     وعشان قاعدة .card button ما تغيّرش شكل أزرارها */
  if (!injuryMapInstance) {
    injuryMapSkeleton(false);
    injuryMapRestoreLegacy();
    return;
  }
  getInjuryScreen().classList.remove('card');
  getInjuryScreen().classList.add('inj-screen');
  /* مابنشيلش السكيلتون ولا القديمة غير لما الخريطة تخلص تحميل أصولها —
     mountInjuryMap بترجع قبل ما الصور والأوفرلايز تتحمّل. */
  var ready = injuryMapInstance.ready || Promise.resolve();
  ready.then(function () {
    injuryMapSkeleton(false);
    injuryMapRemoveLegacy();
  }).catch(function () {
    injuryMapInstance = null;
    injuryMapSkeleton(false);
    injuryMapRestoreLegacy();
  });
}

export async function injuryMapAttach() {
  if (injuryMapInstance && injuryMapLang !== readLang()) {
    injuryMapInstance.close();
    injuryMapInstance = null;
  }
  if (injuryMapInstance) { injuryMapSkeleton(false); injuryMapInstance.open(); return; }
  if (injuryMapPending) return injuryMapPending;
  injuryMapPending = injuryMapLoad();
  try { await injuryMapPending; } finally { injuryMapPending = null; }
}

export function openInjuryFromSquad(sq) {
  openInjuryScreen(sq ? { id: sq.id, name: sq.name || '', staff: sqLeadAndStaff(sq).map(function (e) { return String(e).toLowerCase(); }) } : null);
}

export function runMedicalTeam5() {
document.getElementById('report-injury-btn').addEventListener('click', function () {
  openInjuryScreen(null);
});
}

/* ============================ بلاغات الإصابة — شاشة المدرب ============================ */

export async function fetchClientInjuryReports(email) {
  await ensureRegionLabels();
  const snapshot = await fetchStaffInjuryReports();
  return snapshot.docs
    .map(function (item) { return Object.assign({ id: item.id }, item.data()); })
    .filter(function (report) { return report.clientEmail === email; })
    .sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });
}

export async function refreshInjuryBadge(email) {
  getTabInjuriesBadge().classList.add('hidden');
  getTabInjuriesBadge().textContent = '';
  try {
    const reports = await fetchClientInjuryReports(email);
    const pending = reports.filter(function (report) { return (report.status || 'requested') === 'requested'; }).length;
    if (pending) {
      getTabInjuriesBadge().textContent = pending;
      getTabInjuriesBadge().classList.remove('hidden');
    }
  } catch (error) {
    // مش مشكلة لو فشل تحميل العداد
  }
}

function injuryStatusOptionsMarkup(currentStatus) {
  return ['requested', 'confirmed', 'done'].map(function (key) {
    return '<option value="' + key + '"' + (key === (currentStatus || 'requested') ? ' selected' : '') + '>' + t('status_' + key) + '</option>';
  }).join('');
}

/* 310: بلاغ الإصابة كما يراه المتخصص — الصورة والمكان والشدة، ثم الرد أو الاتصال */
function injuryReportView(report, phone) {
  const lang = readLang() === 'en' ? 'en' : 'ar';
  const L = function (ar, en) { return lang === 'en' ? en : ar; };
  const S = INJ_STR[lang] || INJ_STR.ar;
  const make = function (tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const map = report.injuryMap || {};
  const a = map.answers || {};
  const place = (map.placeLabel && map.placeLabel[lang]) || (report.bodyParts || []).map(bodyPartName).join(L('، ', ', '));
  const who = String(report.clientName || '').trim().split(/\s+/)[0] || L('العميل', 'client');
  const box = make('div', 'ir');
  const isNew = (report.status || 'requested') === 'requested';
  box.appendChild(make('h3', 'ir-title', isNew ? L('بلاغ إصابة جديد', 'New injury report') : L('بلاغ إصابة', 'Injury report')));
  let when = '';
  try { when = new Date(report.createdAt).toLocaleString(lang === 'en' ? 'en-GB' : 'ar-EG-u-nu-latn', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }); } catch (e) { when = ''; }
  box.appendChild(make('p', 'ir-sub', L('من ' + (report.clientName || who), 'From ' + (report.clientName || who)) + (when ? ' · ' + when : '')));

  const knee = /knee/i.test([map.place].concat(map.regions || [], report.bodyParts || []).join(' '));
  const hero = make('div', 'ir-hero');
  const img = make('img'); img.alt = ''; img.src = knee ? 'assets/c/hero-knee.webp' : 'assets/c/train-rehab.webp';
  const line = [];
  if (typeof a.pain === 'number') line.push(L('ألم ' + a.pain + ' من 10', 'Pain ' + a.pain + '/10'));
  if (a.onset) line.push(S['onset_' + a.onset] || '');
  hero.append(img, make('b', '', place), make('small', '', line.filter(Boolean).join(' · ')));
  box.appendChild(hero);

  const days = Math.max(0, Math.floor((Date.now() - Date.parse(report.createdAt || '')) / 864e5)) || 0;
  const flags = Array.isArray(a.flags) ? a.flags : [];
  if (report.injuryMap) {
    const boxes = make('div', 'ir-boxes');
    [[typeof a.pain === 'number' ? a.pain + '/10' : '—', L('شدة الألم', 'Pain'), 'hot'], [String(days), L('أيام منذ البلاغ', 'Days since report')], [String(flags.length), L('علامات مصاحبة', 'Other signs')]].forEach(function (x) {
      const b = make('div', 'ir-box' + (x[2] ? ' ' + x[2] : ''));
      b.append(make('b', '', x[0]), make('small', '', x[1]));
      boxes.appendChild(b);
    });
    box.appendChild(boxes);
  }

  const row = function (title, text) {
    if (!text) return;
    const r = make('div', 'ir-row');
    r.append(make('b', '', title), make('small', '', text));
    box.appendChild(r);
  };
  const happened = [a.mechanism ? S['mech_' + a.mechanism] : '', report.injuryMap ? map.note : report.description].filter(Boolean).join(L('، ', ', '));
  row(L('ما حدث', 'What happened'), happened);
  row(L('علامات ذكرها', 'Reported signs'), flags.map(function (f) { return S[f] || ''; }).filter(Boolean).join(L('، ', ', ')));

  const acts = make('div', 'ir-acts');
  const reply = make('button', 'ir-btn ir-reply', L('رد على ' + who, 'Reply to ' + who));
  reply.type = 'button';
  reply.addEventListener('click', function () { openChatThread(report.clientEmail, coachScreen, report.clientName); });
  acts.appendChild(reply);
  const tel = String(phone || '').replace(/[^\d+]/g, '');
  if (tel) {
    const call = make('a', 'ir-btn ir-call', L('اتصل', 'Call'));
    call.href = 'tel:' + tel;
    acts.appendChild(call);
  }
  box.appendChild(acts);
  return box;
}

export async function loadCoachInjuryReports() {
  if (!readCurrentClient()) return;
  getCoachInjuriesList().innerHTML = '';
  getCoachInjuriesMessage().textContent = t('loading');
  try {
    const reports = await fetchClientInjuryReports(readCurrentClient());
    getCoachInjuriesMessage().textContent = '';

    if (!reports.length) {
      getCoachInjuriesMessage().textContent = t('no_client_injuries');
      return;
    }

    let phone = '';
    try { const c = await getDoc(doc(db, 'clients', readCurrentClient())); phone = c.exists() ? (c.data() || {}).phone || '' : ''; } catch (e) { phone = ''; }
    getCoachInjuriesList().innerHTML = '';

    reports.forEach(function (report) {
      const item = document.createElement('li');
      item.className = 'injury-report-card status-' + (report.status || 'requested');

      const parts = { textContent: (report.injuryMap && report.injuryMap.placeLabel && report.injuryMap.placeLabel[readLang() === 'en' ? 'en' : 'ar']) || (report.bodyParts || []).map(bodyPartName).join(readLang() === 'ar' ? '، ' : ', ') };
      item.appendChild(injuryReportView(report, phone));

      if (report.scan) {
        const scanBtn = document.createElement('button');
        scanBtn.type = 'button';
        scanBtn.className = 'secondary';
        scanBtn.textContent = t('view_scan_btn');
        scanBtn.addEventListener('click', function () {
          getLightboxTitle().textContent = parts.textContent;
          getLightboxImages().innerHTML = '';
          addShot(report.scan, '');
          getLightbox().classList.remove('hidden');
        });
        item.appendChild(scanBtn);
      }
      if (Array.isArray(report.files) && report.files.length) item.appendChild(driveFilesBox(report.files));

      const statusRow = document.createElement('div');
      statusRow.className = 'row';
      const statusSelect = document.createElement('select');
      statusSelect.innerHTML = injuryStatusOptionsMarkup(report.status);
      statusSelect.addEventListener('change', async function () {
        try {
          await setDoc(doc(db, 'injuryReports', report.id), { status: statusSelect.value }, { merge: true });
          report.status = statusSelect.value;
          const injuryStatus = statusSelect.value;
          notify(report.clientEmail, 'injury_status', {
            target: 'injury',
            params: function () { return { status: t('status_' + injuryStatus) }; }
          });
          item.className = 'injury-report-card status-' + statusSelect.value;
          setStatusMessage(getCoachInjuriesMessage(), t('status_update_saved'), 'success');
          refreshInjuryBadge(readCurrentClient());
        } catch (error) {
          getCoachInjuriesMessage().textContent = problemText(error);
        }
      });
      statusRow.appendChild(statusSelect);
      item.appendChild(statusRow);

      getCoachInjuriesList().appendChild(item);
    });
  } catch (error) {
    getCoachInjuriesMessage().textContent = problemText(error);
  }
}

/* ============================ الحجوزات ============================ */

const SPECIALTY_SESSION_TYPES = {
  rehab: ['rehab_session', 'assessment'],
  physio: ['physio_session', 'assessment'],
  ortho: ['consult_visit', 'assessment'],
  radiology: ['consult_visit'],
  obgyn: ['consult_visit', 'assessment'],
  sports_medicine: ['consult_visit', 'assessment'],
  massage: ['massage_sports', 'massage_recovery'],
  psychologist: ['consult_visit']
};

export function sessionTypesForSpecialty(specialty) {
  return SPECIALTY_SESSION_TYPES[specialty] || [];
}

export function sessionTypeName(key) {
  return (SESSION_TYPES[key] && SESSION_TYPES[key][readLang()]) || key;
}

export function bookingStatusName(key) {
  return (BOOKING_STATUS[key] && BOOKING_STATUS[key][readLang()]) || key;
}

function bookingStatusOptionsMarkup(currentStatus) {
  return Object.keys(BOOKING_STATUS).map(function (key) {
    return '<option value="' + key + '"' + (key === (currentStatus || 'requested') ? ' selected' : '') + '>' + bookingStatusName(key) + '</option>';
  }).join('');
}

async function fetchProviderBookings(email) {
  const snapshot = await getDocs(query(collection(db, 'bookings'), where('providerEmail', '==', email)));
  return snapshot.docs
    .map(function (item) { return Object.assign({ id: item.id }, item.data()); })
    .filter(function (booking) { return booking.providerEmail === email; })
    .sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });
}

export async function fetchClientBookings(email) {
  const snapshot = await getDocs(query(collection(db, 'bookings'), where('clientEmail', '==', email)));
  return snapshot.docs
    .map(function (item) { return Object.assign({ id: item.id }, item.data()); })
    .filter(function (booking) { return booking.clientEmail === email; })
    .sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });
}

function bookingCardMarkup(booking) {
  const item = document.createElement('li');
  item.className = 'booking-card status-' + (booking.status || 'requested');

  const title = document.createElement('div');
  title.className = 'client-name';
  title.textContent = sessionTypeName(booking.sessionType) + (booking.clientName ? ' — ' + booking.clientName : '');
  item.appendChild(title);

  if (booking.date) {
    const when = document.createElement('div');
    when.className = 'ex-meta';
    when.textContent = booking.time ? slotWhenText(booking) : booking.date;
    item.appendChild(when);
  }

  if (booking.place || booking.mapUrl) {
    const where = document.createElement('div');
    where.className = 'class-info';
    classInfoRow(where, 'pin', booking.place || '');
    const mapLink = mapLinkEl(booking.mapUrl);
    if (mapLink) where.appendChild(mapLink);
    item.appendChild(where);
  }

  if (booking.note) {
    const note = document.createElement('div');
    note.className = 'client-email';
    note.textContent = booking.note;
    item.appendChild(note);
  }

  const statusLine = document.createElement('div');
  statusLine.className = 'ex-meta';
  statusLine.textContent = bookingStatusName(booking.status || 'requested');
  item.appendChild(statusLine);

  return item;
}

export async function loadProviderBookings() {
  if (!readCurrentProviderEmail()) return;
  getBookingsList().innerHTML = '';
  getBookingsMessage().textContent = t('loading');
  try {
    const bookings = await fetchProviderBookings(readCurrentProviderEmail());
    getBookingsMessage().textContent = '';

    if (!bookings.length) {
      getBookingsMessage().textContent = t('no_bookings');
      return;
    }

    bookings.forEach(function (booking) {
      const item = bookingCardMarkup(booking);

      const statusRow = document.createElement('div');
      statusRow.className = 'row';
      const statusSelect = document.createElement('select');
      statusSelect.innerHTML = bookingStatusOptionsMarkup(booking.status);
      statusSelect.addEventListener('change', async function () {
        try {
          await setDoc(doc(db, 'bookings', booking.id), { status: statusSelect.value }, { merge: true });
          booking.status = statusSelect.value;
          const bookingStatus = statusSelect.value;
          if (bookingStatus === 'cancelled' && booking.slotId) {
            try { await updateDoc(doc(db, 'slots', booking.slotId), { bookedBy: '', bookedName: '' }); } catch (e) {}
          }
          notify(booking.clientEmail, 'booking_status', {
            target: 'home',
            params: function () { return { date: booking.date || '', status: bookingStatusName(bookingStatus) }; }
          });
          item.className = 'booking-card status-' + statusSelect.value;
          setStatusMessage(getBookingsMessage(), t('status_update_saved'), 'success');
        } catch (error) {
          getBookingsMessage().textContent = problemText(error);
        }
      });
      statusRow.appendChild(statusSelect);
      item.appendChild(statusRow);

      getBookingsList().appendChild(item);
    });
  } catch (error) {
    getBookingsMessage().textContent = problemText(error);
  }
}

let calcTabsBar;
export function runMedicalTeam6() {
/* ============================ الحاسبات ============================ */

calcTabsBar = document.getElementById('calc-tabs');
}

let CALC_PANELS;
let CALC_TABS;
export function runMedicalTeam7() {
CALC_PANELS = {
  bmi: document.getElementById('calc-bmi'),
  bmr: document.getElementById('calc-bmr'),
  '1rm': document.getElementById('calc-1rm'),
  macro: document.getElementById('calc-macro'),
  hr: document.getElementById('calc-hr'),
  water: document.getElementById('calc-water'),
  unit: document.getElementById('calc-unit')
};
CALC_TABS = {
  bmi: document.getElementById('cctab-bmi'),
  bmr: document.getElementById('cctab-bmr'),
  '1rm': document.getElementById('cctab-1rm'),
  macro: document.getElementById('cctab-macro'),
  hr: document.getElementById('cctab-hr'),
  water: document.getElementById('cctab-water'),
  unit: document.getElementById('cctab-unit')
};
Object.keys(CALC_TABS).forEach(function (key) {
  CALC_TABS[key].addEventListener('click', function () {
    showCalcTab(key);
  });
});
}

export function showCalcTab(key) {
  Object.keys(CALC_PANELS).forEach(function (k) {
    CALC_PANELS[k].classList.toggle('hidden', k !== key);
    CALC_TABS[k].classList.toggle('active', k === key);
  });
  getCalcMessage().textContent = '';
}

const CALC_ACTIVITY_LEVELS = [
  { value: '1.2', key: 'act_level_sedentary' },
  { value: '1.375', key: 'act_level_light' },
  { value: '1.55', key: 'act_level_moderate' },
  { value: '1.725', key: 'act_level_active' },
  { value: '1.9', key: 'act_level_very_active' }
];

export function fillCalcSelects() {
  const activeActivity = getBmrActivitySelect().value;
  getBmrActivitySelect().innerHTML = '';
  CALC_ACTIVITY_LEVELS.forEach(function (item) {
    const option = document.createElement('option');
    option.value = item.value;
    option.textContent = t(item.key);
    getBmrActivitySelect().appendChild(option);
  });
  if (activeActivity) getBmrActivitySelect().value = activeActivity;

  const activeGoal = getMacroGoalSelect().value;
  getMacroGoalSelect().innerHTML = '';
  getMACRO_GOALS().forEach(function (item) {
    const option = document.createElement('option');
    option.value = item.value;
    option.textContent = t(item.key);
    getMacroGoalSelect().appendChild(option);
  });
  if (activeGoal) getMacroGoalSelect().value = activeGoal;
}

export function runMedicalTeam8() {
document.getElementById('open-calc-btn').addEventListener('click', function () {
  openCalculators(clientScreen);
});
document.getElementById('open-calc-coach-btn').addEventListener('click', function () {
  openCalculators(coachScreen);
});
document.getElementById('calc-back-btn').addEventListener('click', function () {
  showScreen(getCalcReturnScreen() || clientScreen);
});
}

export function calcResultLine(label, value) {
  const line = document.createElement('div');
  line.className = 'calc-line';
  const labelEl = document.createElement('span');
  labelEl.textContent = label;
  const valueEl = document.createElement('strong');
  valueEl.textContent = value;
  line.appendChild(labelEl);
  line.appendChild(valueEl);
  return line;
}
