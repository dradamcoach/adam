/*
 * لوحة المالك: قصص النجاح ورسائل التواصل وطلبات الانضمام.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من initAdminInbox().
 */
import { adminDocs } from './doc-upload.js?v=2';
import { doc, collection, getDocs, query, where } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getDoc } from './db-read.js?v=1';
import { COACH_EMAIL } from '../firebase-config.js';
import { SPECIALTIES, specialtyName } from '../providers.js';

let setDoc, updateDoc, deleteDoc, db, MAX_SOURCE_BYTES, IMAGE_MAX_SIDE, t, fill, DELETE_ICON_SVG, setStatusMessage, providerSpecialties, specialtiesHaveFlag, specialtyListName, problemText, compressImage, iconSvg, refreshLeadsBadge, authEmailLower, getLang, getCurrentProviderEmail;

export function initAdminInbox(deps) {
  ({ setDoc, updateDoc, deleteDoc, db, MAX_SOURCE_BYTES, IMAGE_MAX_SIDE, t, fill, DELETE_ICON_SVG, setStatusMessage, providerSpecialties, specialtiesHaveFlag, specialtyListName, problemText, compressImage, iconSvg, refreshLeadsBadge, authEmailLower, getLang, getCurrentProviderEmail } = deps);

  storiesAdminList = document.getElementById('stories-admin-list');
  storyBeforeFile = document.getElementById('story-before-file');
  storyBeforeFileLabel = document.getElementById('story-before-file-label');
  storyBeforePreviewBox = document.getElementById('story-before-preview-box');
  storyBeforePreview = document.getElementById('story-before-preview');
  storyAfterFile = document.getElementById('story-after-file');
  storyAfterFileLabel = document.getElementById('story-after-file-label');
  storyAfterPreviewBox = document.getElementById('story-after-preview-box');
  storyAfterPreview = document.getElementById('story-after-preview');
  storyCaptionInput = document.getElementById('story-caption');
  storyConsentCheckbox = document.getElementById('story-consent-checkbox');
  storyAdminMessage = document.getElementById('story-admin-message');

  storyBeforeFile.addEventListener('change', function () { handleStoryFileChange('before'); });
  storyAfterFile.addEventListener('change', function () { handleStoryFileChange('after'); });

  document.getElementById('story-before-remove-image').addEventListener('click', function () {
    clearPickedStoryImage('before');
  });
  document.getElementById('story-after-remove-image').addEventListener('click', function () {
    clearPickedStoryImage('after');
  });

  document.getElementById('add-story-btn').addEventListener('click', async function () {
    if (!pickedStoryBeforeImage || !pickedStoryAfterImage || !storyConsentCheckbox.checked) {
      storyAdminMessage.textContent = t('need_story_fields');
      return;
    }

    storyAdminMessage.textContent = t('saving');
    try {
      const id = 'story_' + Date.now();
      await setDoc(doc(db, 'successStories', id), {
        beforeImage: pickedStoryBeforeImage,
        afterImage: pickedStoryAfterImage,
        caption: storyCaptionInput.value.trim(),
        consentConfirmed: true,
        active: true,
        createdAt: new Date().toISOString()
      });
      setStatusMessage(storyAdminMessage, t('story_saved'), 'success');
      storyCaptionInput.value = '';
      storyConsentCheckbox.checked = false;
      clearPickedStoryImage('before');
      clearPickedStoryImage('after');
      loadStoriesAdmin();
    } catch (error) {
      storyAdminMessage.textContent = problemText(error);
    }
  });
  adminLeadsList = document.getElementById('admin-leads-list');
  adminProviderAppsList = document.getElementById('admin-provider-apps-list');
}

/* ---------- إدارة قصص النجاح (المدرب/صاحب المنصة) ---------- */

let storiesAdminList;
let storyBeforeFile;
let storyBeforeFileLabel;
let storyBeforePreviewBox;
let storyBeforePreview;
let storyAfterFile;
let storyAfterFileLabel;
let storyAfterPreviewBox;
let storyAfterPreview;
let storyCaptionInput;
let storyConsentCheckbox;
let storyAdminMessage;

let pickedStoryBeforeImage = '';
let pickedStoryAfterImage = '';

function clearPickedStoryImage(which) {
  if (which === 'before') {
    pickedStoryBeforeImage = '';
    storyBeforeFile.value = '';
    storyBeforePreview.src = '';
    storyBeforePreviewBox.classList.add('hidden');
    storyBeforeFileLabel.querySelector('span').textContent = t('story_before_image');
  } else {
    pickedStoryAfterImage = '';
    storyAfterFile.value = '';
    storyAfterPreview.src = '';
    storyAfterPreviewBox.classList.add('hidden');
    storyAfterFileLabel.querySelector('span').textContent = t('story_after_image');
  }
}

async function handleStoryFileChange(which) {
  const input = which === 'before' ? storyBeforeFile : storyAfterFile;
  const preview = which === 'before' ? storyBeforePreview : storyAfterPreview;
  const previewBox = which === 'before' ? storyBeforePreviewBox : storyAfterPreviewBox;
  const label = which === 'before' ? storyBeforeFileLabel : storyAfterFileLabel;

  const file = input.files[0];
  if (!file) return;

  if (file.size > MAX_SOURCE_BYTES) {
    storyAdminMessage.textContent = t('image_too_big');
    input.value = '';
    return;
  }

  storyAdminMessage.textContent = t('preparing_image');
  try {
    const compressed = await compressImage(file, IMAGE_MAX_SIDE, 0.7);
    if (which === 'before') pickedStoryBeforeImage = compressed; else pickedStoryAfterImage = compressed;
    preview.src = compressed;
    previewBox.classList.remove('hidden');
    label.querySelector('span').textContent = t('image_chosen');
    storyAdminMessage.textContent = '';
  } catch (error) {
    storyAdminMessage.textContent = t('image_failed');
    clearPickedStoryImage(which);
  }
}

export async function loadStoriesAdmin() {
  storiesAdminList.innerHTML = '';
  let stories = [];
  try {
    const snapshot = await getDocs(collection(db, 'successStories'));
    stories = snapshot.docs.map(function (item) { return Object.assign({ id: item.id }, item.data()); });
  } catch (error) {
    stories = [];
  }

  if (!stories.length) {
    const note = document.createElement('p');
    note.className = 'message';
    note.textContent = t('stories_empty');
    storiesAdminList.appendChild(note);
    return;
  }

  stories.forEach(function (story) {
    const card = document.createElement('div');
    card.className = 'review-card';

    const images = document.createElement('div');
    images.className = 'story-images';
    [story.beforeImage, story.afterImage].forEach(function (src) {
      const box = document.createElement('div');
      const img = document.createElement('img');
      img.src = src;
      img.alt = '';
      box.appendChild(img);
      images.appendChild(box);
    });
    card.appendChild(images);

    if (story.caption) {
      const caption = document.createElement('div');
      caption.className = 'ex-meta';
      caption.textContent = story.caption;
      card.appendChild(caption);
    }

    const activeLabel = document.createElement('label');
    activeLabel.className = 'rest';
    const activeCheckbox = document.createElement('input');
    activeCheckbox.type = 'checkbox';
    activeCheckbox.checked = story.active !== false;
    activeLabel.appendChild(activeCheckbox);
    const activeSpan = document.createElement('span');
    activeSpan.textContent = t('plan_active_label');
    activeLabel.appendChild(activeSpan);
    card.appendChild(activeLabel);

    const btnRow = document.createElement('div');
    btnRow.className = 'row';
    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'delete';
    deleteBtn.innerHTML = DELETE_ICON_SVG;
    btnRow.appendChild(deleteBtn);
    card.appendChild(btnRow);

    const rowMessage = document.createElement('p');
    rowMessage.className = 'message';
    card.appendChild(rowMessage);

    activeCheckbox.addEventListener('change', async function () {
      rowMessage.textContent = t('saving');
      try {
        await updateDoc(doc(db, 'successStories', story.id), { active: activeCheckbox.checked });
        setStatusMessage(rowMessage, t('story_saved'), 'success');
      } catch (error) {
        rowMessage.textContent = problemText(error);
      }
    });

    deleteBtn.addEventListener('click', async function () {
      if (!confirm(t('confirm_delete'))) return;
      try {
        await deleteDoc(doc(db, 'successStories', story.id));
        loadStoriesAdmin();
      } catch (error) {
        rowMessage.textContent = problemText(error);
      }
    });

    storiesAdminList.appendChild(card);
  });
}

/* ---------- إدارة رسائل التواصل (leads) ---------- */

let adminLeadsList;

export async function loadLeadsAdmin() {
  adminLeadsList.innerHTML = '';
  let leads = [];
  try {
    const snapshot = await getDocs(collection(db, 'leads'));
    leads = snapshot.docs.map(function (item) { return Object.assign({ id: item.id }, item.data()); });
    leads.sort(function (a, b) { return (b.createdAt || '').localeCompare(a.createdAt || ''); });
  } catch (error) {
    leads = [];
  }

  if (!leads.length) {
    const note = document.createElement('p');
    note.className = 'message';
    note.textContent = t('leads_empty');
    adminLeadsList.appendChild(note);
    return;
  }

  leads.forEach(function (lead) {
    const card = document.createElement('div');
    card.className = 'review-card';

    const name = document.createElement('div');
    name.className = 'ex-name';
    name.textContent = lead.name;
    if (!lead.contacted && !lead.accepted) {
      const badge = document.createElement('span');
      badge.className = 'lead-new-badge';
      badge.textContent = t('lead_new');
      name.appendChild(badge);
    }
    card.appendChild(name);

    // بيانات التواصل — الموبايل والإيميل كل واحد في سطر وقابل للضغط
    const contactRow = document.createElement('div');
    contactRow.className = 'ex-meta lead-contact-row';
    const phone = lead.phone || (lead.contact && lead.contact.indexOf('@') === -1 ? lead.contact : '');
    const email = lead.email || (lead.contact && lead.contact.indexOf('@') !== -1 ? lead.contact : '');
    if (phone) {
      const tel = document.createElement('a');
      tel.href = 'tel:' + phone.replace(/\s/g, '');
      tel.className = 'lead-link';
      tel.appendChild(iconSvg('phone', 'ui-icon'));
    tel.appendChild(document.createTextNode(' ' + phone));
      contactRow.appendChild(tel);
      const wa = document.createElement('a');
      wa.href = 'https://wa.me/' + phone.replace(/[^0-9]/g, '');
      wa.target = '_blank';
      wa.rel = 'noopener';
      wa.className = 'lead-link';
      wa.textContent = 'WhatsApp';
      contactRow.appendChild(wa);
    }
    if (email) {
      const mail = document.createElement('a');
      mail.href = 'mailto:' + email;
      mail.className = 'lead-link';
      mail.appendChild(iconSvg('mail', 'ui-icon'));
    mail.appendChild(document.createTextNode(' ' + email));
      contactRow.appendChild(mail);
    }
    card.appendChild(contactRow);

    // بنعرض التخصص المطلوب بس لو معروف — رسالة قديمة فيها قيمة مش
    // موجودة في قائمة التخصصات مانعرضش مفتاحها الخام للمستخدم
    if (lead.interest && SPECIALTIES[lead.interest]) {
      const interest = document.createElement('div');
      interest.className = 'ex-meta';
      interest.textContent = t('lead_interest_label') + ': ' + specialtyName(lead.interest, getLang());
      card.appendChild(interest);
    }

    if (lead.message) {
      const message = document.createElement('div');
      message.className = 'ex-meta';
      message.textContent = lead.message;
      card.appendChild(message);
    }

    const contactedLabel = document.createElement('label');
    contactedLabel.className = 'rest';
    const contactedCheckbox = document.createElement('input');
    contactedCheckbox.type = 'checkbox';
    contactedCheckbox.checked = !!lead.contacted;
    contactedLabel.appendChild(contactedCheckbox);
    const contactedSpan = document.createElement('span');
    contactedSpan.textContent = t('lead_contacted_label');
    contactedLabel.appendChild(contactedSpan);
    card.appendChild(contactedLabel);

    const rowMessage = document.createElement('p');
    rowMessage.className = 'message';
    card.appendChild(rowMessage);

    contactedCheckbox.addEventListener('change', async function () {
      rowMessage.textContent = t('saving');
      try {
        await updateDoc(doc(db, 'leads', lead.id), { contacted: contactedCheckbox.checked });
        setStatusMessage(rowMessage, t('saved'), 'success');
        refreshLeadsBadge();
      } catch (error) {
        rowMessage.textContent = problemText(error);
      }
    });

    /*
     * "اقبله كعميل" — بيعمل مستند عميل جاهز بالاسم والموبايل بتوعه،
     * فأول ما يسجّل بالإيميل ده بيلاقي نفسه عميل فعلاً ومايبدأش من الصفر.
     * محتاج إيميل عشان الإيميل هو معرّف العميل في قاعدة البيانات.
     */
    if (!lead.accepted) {
      const acceptBtn = document.createElement('button');
      acceptBtn.type = 'button';
      acceptBtn.className = 'secondary lead-accept-btn';
      acceptBtn.textContent = t('lead_accept_btn');
      acceptBtn.disabled = !email;
      if (!email) acceptBtn.title = t('lead_needs_email');
      acceptBtn.addEventListener('click', async function () {
        rowMessage.textContent = t('saving');
        try {
          /* رفض القراية = العميل موجود ومتابع مع متخصص تاني */
          const existing = await getDoc(doc(db, 'clients', email)).catch(function (error) {
            if (error && error.code === 'permission-denied') return { exists: function () { return true; } };
            throw error;
          });
          if (existing.exists()) {
            rowMessage.textContent = t('lead_already_client');
            await updateDoc(doc(db, 'leads', lead.id), { accepted: true, contacted: true });
            return;
          }
          await setDoc(doc(db, 'clients', email), {
            name: lead.name || '',
            email: email,
            phone: phone || '',
            coachEmail: (getCurrentProviderEmail() || COACH_EMAIL).toLowerCase(),
            onboarded: false,
            fromLead: true,
            createdBy: authEmailLower(),
            trialStartedAt: new Date().toISOString().slice(0, 10),
            createdAt: new Date().toISOString()
          }, { merge: true });
          await updateDoc(doc(db, 'leads', lead.id), { accepted: true, contacted: true });
          setStatusMessage(rowMessage, fill('lead_accepted_msg', { email: email }), 'success');
          acceptBtn.disabled = true;
          acceptBtn.textContent = t('lead_accepted_btn');
          refreshLeadsBadge();
        } catch (error) {
          rowMessage.textContent = problemText(error);
        }
      });
      card.appendChild(acceptBtn);
    } else {
      const done = document.createElement('div');
      done.className = 'ex-meta lead-accepted-note';
      done.textContent = t('lead_accepted_btn');
      card.appendChild(done);
    }

    adminLeadsList.appendChild(card);
  });
}

/* ---------- إدارة طلبات انضمام المدربين والمتخصصين ---------- */

let adminProviderAppsList;

function providerAppStatusLabel(status) {
  if (status === 'approved') return t('provider_app_status_approved');
  if (status === 'rejected') return t('provider_app_status_rejected');
  return t('provider_app_status_pending');
}

/*
 * إيقاف شركة معتمدة أو إعادة تفعيلها من «طلبات الانضمام».
 * الإيقاف: companies/{email}.active = false (يختفي دور «متجر» ولوحتها)
 * + إخفاء كل منتجاتها في companyProducts. إعادة التفعيل ترجع الشركة
 * بس، والمنتجات تظهرها الشركة بنفسها من لوحتها.
 */
function companyToggleRow(email, rowMessage) {
  const box = document.createElement('div');
  const state = document.createElement('div');
  state.className = 'ex-meta';
  box.appendChild(state);
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'secondary';
  btn.disabled = true;
  box.appendChild(btn);
  let active = null;
  let armed = false;

  function paint() {
    if (active === null) { state.textContent = t('co_toggle_missing'); btn.classList.add('hidden'); return; }
    btn.classList.remove('hidden');
    btn.disabled = false;
    state.textContent = t(active ? 'co_toggle_active' : 'co_toggle_stopped');
    btn.textContent = t(active ? 'co_toggle_stop_btn' : 'co_toggle_resume_btn');
  }

  getDoc(doc(db, 'companies', email)).then(function (snap) {
    active = snap.exists() ? snap.data().active === true : null;
    paint();
  }).catch(function (error) {
    rowMessage.textContent = problemText(error);
  });

  btn.addEventListener('click', async function () {
    if (active && !armed) {
      armed = true;
      setStatusMessage(rowMessage, t('co_toggle_confirm'), 'error');
      setTimeout(function () { armed = false; }, 8000);
      return;
    }
    armed = false;
    btn.disabled = true;
    rowMessage.textContent = t('saving');
    try {
      if (active) {
        await updateDoc(doc(db, 'companies', email), { active: false, stoppedAt: new Date().toISOString() });
        const prods = await getDocs(query(collection(db, 'companyProducts'), where('companyEmail', '==', email)));
        let hidden = 0;
        for (const p of prods.docs) {
          if (p.data().active === false) continue;
          await updateDoc(p.ref, { active: false });
          hidden++;
        }
        active = false;
        setStatusMessage(rowMessage, fill('co_toggle_stopped_msg', { n: hidden }), 'success');
      } else {
        await updateDoc(doc(db, 'companies', email), { active: true, resumedAt: new Date().toISOString() });
        active = true;
        setStatusMessage(rowMessage, t('co_toggle_resumed_msg'), 'success');
      }
    } catch (error) {
      rowMessage.textContent = problemText(error);
    }
    paint();
  });

  return box;
}

let joinFilter = 'all';
let joinOpen = '';

export async function loadProviderApplicationsAdmin() {
  adminProviderAppsList.innerHTML = '';
  let apps = [];
  try {
    const snapshot = await getDocs(collection(db, 'providerApplications'));
    apps = snapshot.docs.map(function (item) { return Object.assign({ id: item.id }, item.data()); });
    apps.sort(function (a, b) { return (b.createdAt || '').localeCompare(a.createdAt || ''); });
  } catch (error) {
    apps = [];
  }

  if (!apps.length) {
    const note = document.createElement('p');
    note.className = 'message';
    note.textContent = t('provider_apps_empty');
    adminProviderAppsList.appendChild(note);
    return;
  }

  /* تصفية وقائمة، والتفاصيل تظهر عند الضغط (التصميم المعتمد 296) */
  const headSub = document.getElementById('admin-board-sub');
  const section = adminProviderAppsList.closest('.adm-section');
  if (section) {
    section.dataset.sub = fill('join_waiting', { n: apps.filter(function (a) { return a.status !== 'approved' && a.status !== 'rejected'; }).length });
    if (headSub && !section.classList.contains('hidden')) headSub.textContent = section.dataset.sub;
  }
  const chips = document.createElement('div');
  chips.className = 'store-pchips';
  const rows = document.createElement('div');
  rows.className = 'adm-rows';
  adminProviderAppsList.append(chips, rows);
  const items = [];
  const kindOf = function (app) {
    const m = /^company_(gym|club|store)$/.exec(app.specialty || '');
    return !m ? 'pro' : m[1] === 'store' ? 'store' : 'club';
  };
  const applyFilter = function () {
    items.forEach(function (it) {
      const show = joinFilter === 'all' || it.kind === joinFilter;
      it.row.classList.toggle('hidden', !show);
      it.card.classList.toggle('hidden', !show || joinOpen !== it.id);
      it.row.classList.toggle('on', show && joinOpen === it.id);
      it.row.setAttribute('aria-expanded', String(show && joinOpen === it.id));
    });
    chips.querySelectorAll('button').forEach(function (b) {
      const on = b.dataset.k === joinFilter;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
    });
  };
  [['all', 'join_all'], ['pro', 'join_pro'], ['club', 'join_club'], ['store', 'join_store']].forEach(function (c) {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.k = c[0];
    b.textContent = t(c[1]);
    b.addEventListener('click', function () { joinFilter = c[0]; applyFilter(); });
    chips.appendChild(b);
  });

  apps.forEach(function (app) {
    const card = document.createElement('div');
    card.className = 'review-card adm-join';

    // طلبات الشركات (جيم / نادي / متجر) من شاشة اختيار نوع الحساب
    // بتتحفظ هنا بنوع company_* — الموافقة عليها مابتعملش حساب متخصص
    const companyKind = /^company_(gym|club|store)$/.test(app.specialty || '') ? app.specialty.slice(8) : '';
    const companyLabel = companyKind ? ({
      gym: getLang() === 'en' ? 'Company: gym' : 'شركة: جيم',
      club: getLang() === 'en' ? 'Company: sports club' : 'شركة: نادٍ رياضي',
      store: getLang() === 'en' ? 'Company: store' : 'شركة: متجر'
    })[companyKind] : '';

    const name = document.createElement('div');
    name.className = 'ex-name';
    name.textContent = app.name + ' — ' + (companyLabel || specialtyListName(providerSpecialties(app)));
    card.appendChild(name);

    const emailLine = document.createElement('div');
    emailLine.className = 'ex-meta';
    emailLine.textContent = app.email + (app.contact ? (' · ' + app.contact) : '');
    card.appendChild(emailLine);

    if (app.message) {
      const message = document.createElement('div');
      message.className = 'ex-meta';
      message.style.whiteSpace = 'pre-line';
      message.textContent = app.message;
      card.appendChild(message);
    }

    // البند L2: رقم القيد يظهر للمراجعة، وتحذير لو التخصص طبي من غير رقم
    const appNeedsLicense = !companyKind && specialtiesHaveFlag(providerSpecialties(app), 'medical');
    if (app.licenseNumber) {
      const licenseLine = document.createElement('div');
      licenseLine.className = 'ex-meta';
      licenseLine.textContent = fill('pa_license_line', { n: app.licenseNumber }) + (app.licenseBody ? (' · ' + app.licenseBody) : '');
      card.appendChild(licenseLine);
    } else if (appNeedsLicense) {
      const licenseWarn = document.createElement('div');
      licenseWarn.className = 'ex-meta';
      licenseWarn.style.color = 'var(--danger, #c0392b)';
      licenseWarn.textContent = t('pa_license_missing');
      card.appendChild(licenseWarn);
    }

    const statusLine = document.createElement('div');
    statusLine.className = 'ex-meta';
    statusLine.textContent = providerAppStatusLabel(app.status);
    card.appendChild(statusLine);
    adminDocs(card, db, app.email, getLang());

    const rowMessage = document.createElement('p');
    rowMessage.className = 'message';

    if (app.status !== 'approved' && app.status !== 'rejected') {
      const actionsRow = document.createElement('div');
      actionsRow.className = 'row';

      const approveBtn = document.createElement('button');
      approveBtn.type = 'button';
      approveBtn.textContent = t('provider_app_approve_btn');
      actionsRow.appendChild(approveBtn);

      const rejectBtn = document.createElement('button');
      rejectBtn.type = 'button';
      rejectBtn.className = 'secondary';
      rejectBtn.textContent = t('provider_app_reject_btn');
      actionsRow.appendChild(rejectBtn);

      approveBtn.addEventListener('click', async function () {
        if (appNeedsLicense && !app.licenseNumber && !window.confirm(t('pa_license_confirm'))) return;
        rowMessage.textContent = t('saving');
        try {
          if (companyKind) {
            // يفعّل لوحة الشركة (company-store.js) لصاحب البريد
            await setDoc(doc(db, 'companies', String(app.email || '').toLowerCase()), {
              name: app.name || '',
              kind: companyKind,
              email: String(app.email || '').toLowerCase(),
              contact: app.contact || '',
              active: true,
              approvedAt: new Date().toISOString()
            }, { merge: true });
            await updateDoc(doc(db, 'providerApplications', app.id), { status: 'approved' });
            setStatusMessage(rowMessage, getLang() === 'en' ? 'Company request approved' : 'تمت الموافقة على طلب الشركة', 'success');
            await loadProviderApplicationsAdmin();
            return;
          }
          // نفس منطق إضافة متخصص يدويًا: isMedical بيتحسب من تعريف
          // التخصصات في providers.js عشان أي تخصص جديد يشتغل صح تلقائي
          const appSpecs = providerSpecialties(app);
          /* merge:true — الموافقة بتضيف التخصص، وممنوع تمسح باقي بيانات
             المتخصص (pendingPayment / accessOverride / libraryAccess / isAdminTeam) */
          await setDoc(doc(db, 'providers', app.email), {
            name: app.name,
            email: app.email,
            specialty: appSpecs[0] || app.specialty,
            specialties: appSpecs.length ? appSpecs : (app.specialty ? [app.specialty] : []),
            isMedical: specialtiesHaveFlag(appSpecs, 'medical')
          }, { merge: true });
          await updateDoc(doc(db, 'providerApplications', app.id), { status: 'approved' });
          setStatusMessage(rowMessage, t('provider_app_approved_msg'), 'success');
          await loadProviderApplicationsAdmin();
        } catch (error) {
          rowMessage.textContent = problemText(error);
        }
      });

      rejectBtn.addEventListener('click', async function () {
        rowMessage.textContent = t('saving');
        try {
          await updateDoc(doc(db, 'providerApplications', app.id), { status: 'rejected' });
          await loadProviderApplicationsAdmin();
        } catch (error) {
          rowMessage.textContent = problemText(error);
        }
      });

      card.appendChild(actionsRow);
    }

    // شركة تمت الموافقة عليها: المدير يقدر يوقفها (تختفي لوحتها ودورها ومنتجاتها) أو يرجّعها
    if (companyKind && app.status === 'approved') {
      card.appendChild(companyToggleRow(String(app.email || '').toLowerCase(), rowMessage));
    }

    card.appendChild(rowMessage);

    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'adm-row';
    const pic = document.createElement('img');
    pic.src = companyKind ? (companyKind === 'store' ? 'media-adam/store/clothing.webp' : 'assets/c/lib-g-athletics.webp') : (appNeedsLicense ? 'assets/c/sup-2.webp' : 'assets/c/role-coach.webp');
    pic.alt = '';
    const rowText = document.createElement('span');
    const who = document.createElement('b');
    who.textContent = app.name || app.email || '';
    const about = document.createElement('small');
    about.textContent = [companyLabel || specialtyListName(providerSpecialties(app)), app.licenseNumber ? fill('pa_license_line', { n: app.licenseNumber }) : ''].filter(Boolean).join(' · ');
    rowText.append(who, about);
    const flag = document.createElement('em');
    const done = app.status === 'approved' || app.status === 'rejected';
    flag.textContent = done ? providerAppStatusLabel(app.status) : t(appNeedsLicense && !app.licenseNumber ? 'join_missing' : 'join_review');
    row.append(pic, rowText, flag);
    row.addEventListener('click', function () { joinOpen = joinOpen === app.id ? '' : app.id; applyFilter(); });
    rows.appendChild(row);
    rows.appendChild(card);
    items.push({ id: app.id, kind: kindOf(app), row: row, card: card });
  });
  applyFilter();
}
