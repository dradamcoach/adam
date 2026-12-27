/*
 * فريق العميل والتقييمات.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من initTeamRatings().
 */
import { doc } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getDoc } from './db-read.js?v=1';
import { COACH_EMAIL } from '../firebase-config.js';
import { SPECIALTIES, specialtyName } from '../providers.js';
import { starPickerMarkup } from './art.js?v=2';
import { fetchOpenSlotsFor, myBookedSessionsEl, openSlotsEl } from './slots.js?v=1';

let setDoc, db, t, fill, setStatusMessage, clientScreen, providerBioText, teamViewScreen, teamViewList, setSpecialtyLabel, problemText, showScreen, fetchAllProviderReviews, ratingStatsFor, starsDisplayMarkup, openChatDm, sessionTypesForSpecialty, sessionTypeName, notify, providerWorkEl, getLang, getClientEmail, getClientName, getAllProviderReviews;

export function initTeamRatings(deps) {
  ({ setDoc, db, t, fill, setStatusMessage, clientScreen, providerBioText, teamViewScreen, teamViewList, setSpecialtyLabel, problemText, showScreen, fetchAllProviderReviews, ratingStatsFor, starsDisplayMarkup, openChatDm, sessionTypesForSpecialty, sessionTypeName, notify, providerWorkEl, getLang, getClientEmail, getClientName, getAllProviderReviews } = deps);

  document.getElementById('view-team-btn').addEventListener('click', function () {
    showScreen(teamViewScreen);
    loadTeamView();
  });

  document.getElementById('team-view-back-btn').addEventListener('click', function () {
    showScreen(clientScreen);
  });
}

/* ============================ فريق العميل والتقييمات ============================ */

function wireStarPicker(container, onChange) {
  let current = Number(container.getAttribute('data-rating')) || 0;
  function repaint() {
    container.setAttribute('data-rating', current);
    container.innerHTML = starPickerMarkup(current);
    container.querySelectorAll('.star-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        current = Number(btn.getAttribute('data-value'));
        repaint();
        onChange(current);
      });
    });
  }
  repaint();
}

export async function loadTeamView() {
  teamViewList.innerHTML = '<p class="message">' + t('loading') + '</p>';

  try {
    const clientDoc = await getDoc(doc(db, 'clients', getClientEmail()));
    const clientData = clientDoc.exists() ? clientDoc.data() : {};
    const team = clientData.team || {};
    const pickedSpecialties = Object.keys(team).filter(function (key) { return !!team[key]; });

    // المدرب الأساسي جزء من "فريقك" دايمًا، حتى لو العميل ما اختارش
    // حد في specialties بتاعته — coachEmail لو مش محفوظ (عملاء قدام)
    // بيرجع لصاحب المنصة الافتراضي زي ما بقية الكود بيعمل
    const coachEmail = (clientData.coachEmail || COACH_EMAIL).toLowerCase();
    // المدرب ممكن يكون محفوظ كمان في team.coach (لما العميل يختاره من شاشة
    // اختيار الفريق)، فبنشيل أي تكرار لنفس التخصص ونفس الإيميل علشان
    // الكارت ميظهرش مرتين
    const seenMembers = {};
    const members = [{ specialty: 'coach', email: coachEmail }].concat(
      pickedSpecialties.map(function (specialty) { return { specialty: specialty, email: String(team[specialty]).toLowerCase() }; })
    ).filter(function (member) {
      const key = member.specialty + '|' + member.email;
      if (seenMembers[key]) return false;
      seenMembers[key] = true;
      return true;
    });

    await fetchAllProviderReviews();

    const providerDocs = await Promise.all(members.map(function (member) {
      return getDoc(doc(db, 'providers', member.email));
    }));

    /* المواعيد المتاحة لكل واحد في الفريق، وجلسات العميل المحجوزة */
    let openSlots = [];
    try { openSlots = await fetchOpenSlotsFor(members.map(function (m) { return m.email; })); } catch (e) { openSlots = []; }
    const onSlotChange = function (text, tone) {
      loadTeamView().then(function () {
        const note = document.createElement('p');
        note.className = 'message';
        teamViewList.insertBefore(note, teamViewList.firstChild);
        setStatusMessage(note, text, tone === 'error' ? 'warning' : 'success');
      });
    };
    const mySessions = await myBookedSessionsEl(onSlotChange);

    teamViewList.innerHTML = '';
    if (mySessions) teamViewList.appendChild(mySessions);

    members.forEach(function (member, index) {
      const providerSnap = providerDocs[index];
      const specialty = member.specialty;
      const providerEmail = member.email;
      // المدرب الأساسي (لو هو صاحب المنصة القديم) ممكن ميكونش ليه مستند
      // providers أصلاً — في الحالة دي لسه نعرض كارت بسيط بيه، من غير
      // ما نعمل return ونخفيه زي أي متخصص تاني ملوش مستند
      const isOwnerCoach = specialty === 'coach' && providerEmail === COACH_EMAIL.toLowerCase();
      if (!providerSnap.exists() && !isOwnerCoach) return;
      const provider = providerSnap.exists() ? providerSnap.data() : { specialty: 'coach' };

      const card = document.createElement('div');
      card.className = 'review-card team-card';

      /* راس الكارت: الصورة (أو أول حرف من الاسم) وجنبها الاسم والتخصص */
      const head = document.createElement('div');
      head.className = 'team-head';
      const shownName = provider.name || (isOwnerCoach ? t('platform_owner_label') : '');
      if (provider.photo) {
        const photo = document.createElement('img');
        photo.src = provider.photo;
        photo.alt = '';
        photo.className = 'team-member-photo';
        head.appendChild(photo);
      } else {
        const initial = document.createElement('span');
        initial.className = 'team-avatar';
        initial.setAttribute('aria-hidden', 'true');
        initial.textContent = (String(shownName).trim().charAt(0) || '?').toUpperCase();
        head.appendChild(initial);
      }
      const headText = document.createElement('div');
      headText.className = 'team-head-text';

      const name = document.createElement('div');
      name.className = 'ex-name';
      setSpecialtyLabel(name, specialty, shownName);
      headText.appendChild(name);

      const meta = document.createElement('div');
      meta.className = 'ex-meta';
      meta.textContent = specialtyName(specialty, getLang());
      headText.appendChild(meta);
      head.appendChild(headText);
      card.appendChild(head);

      if (providerBioText(provider)) {
        const bio = document.createElement('p');
        bio.className = 'or team-bio';
        bio.textContent = providerBioText(provider);
        card.appendChild(bio);
      }

      if (provider.certifications) {
        /* الشهادات كخانات صغيرة بدل سطر طويل (بتتفصل بـ | أو سطر جديد) */
        const certs = document.createElement('div');
        certs.className = 'team-certs';
        String(provider.certifications).split(/\s*[|\n•·]\s*/).filter(Boolean).forEach(function (c) {
          const chip = document.createElement('span');
          chip.textContent = c;
          certs.appendChild(chip);
        });
        card.appendChild(certs);
      }
      const workTeam = providerWorkEl(provider);
      if (workTeam) card.appendChild(workTeam);

      const stats = ratingStatsFor(providerEmail);
      const statsRow = document.createElement('div');
      statsRow.className = 'stars-display';
      statsRow.innerHTML = starsDisplayMarkup(stats.avg, stats.count);
      card.appendChild(statsRow);

      if (provider.clientsCount) {
        const traineeLine = document.createElement('p');
        traineeLine.className = 'ex-meta';
        traineeLine.textContent = fill('trainee_count_label', { n: provider.clientsCount });
        card.appendChild(traineeLine);
      }

      const memberSlots = openSlots.filter(function (slot) { return slot.providerEmail === providerEmail; });
      if (memberSlots.length) card.appendChild(openSlotsEl(memberSlots, onSlotChange));

      const chatBtn = document.createElement('button');
      chatBtn.type = 'button';
      chatBtn.className = 'primary team-chat';
      chatBtn.textContent = t('chat_with_provider_btn');
      chatBtn.addEventListener('click', function () {
        openChatDm(getClientEmail(), providerEmail, teamViewScreen, {
          name: provider.name || providerEmail,
          sub: specialtyName(provider.specialty || specialty, getLang()),
          photo: provider.photo || ''
        });
      });
      card.appendChild(chatBtn);

      const writtenReviews = getAllProviderReviews().filter(function (review) {
        return review.providerEmail === providerEmail && (review.comment || '').trim();
      }).sort(function (a, b) {
        return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
      }).slice(0, 6);

      if (writtenReviews.length) {
        const reviewsTitle = document.createElement('div');
        reviewsTitle.className = 'field-label';
        reviewsTitle.textContent = t('written_reviews_title');
        card.appendChild(reviewsTitle);

        const reviewsList = document.createElement('ul');
        reviewsList.className = 'written-reviews-list';
        writtenReviews.forEach(function (review) {
          const reviewItem = document.createElement('li');

          const reviewHead = document.createElement('div');
          reviewHead.className = 'written-review-head';

          const reviewerName = document.createElement('span');
          reviewerName.className = 'written-review-name';
          reviewerName.textContent = review.clientName || t('client_label');
          reviewHead.appendChild(reviewerName);

          const reviewStars = document.createElement('span');
          reviewStars.className = 'stars-display small';
          reviewStars.innerHTML = starsDisplayMarkup(Number(review.rating) || 0, 0, true);
          reviewHead.appendChild(reviewStars);

          reviewItem.appendChild(reviewHead);

          const reviewComment = document.createElement('p');
          reviewComment.className = 'or';
          reviewComment.textContent = review.comment;
          reviewItem.appendChild(reviewComment);

          reviewsList.appendChild(reviewItem);
        });
        card.appendChild(reviewsList);
      }

      const myReview = getAllProviderReviews().find(function (review) {
        return review.providerEmail === providerEmail && review.clientEmail === getClientEmail();
      });

      const label = document.createElement('label');
      label.className = 'field-label';
      label.textContent = t('rate_provider_label');
      card.appendChild(label);

      const picker = document.createElement('div');
      picker.className = 'star-picker';
      let myRating = myReview ? Number(myReview.rating) : 0;
      picker.setAttribute('data-rating', myRating);
      card.appendChild(picker);
      wireStarPicker(picker, function (value) { myRating = value; });

      const comment = document.createElement('textarea');
      comment.rows = 2;
      comment.placeholder = t('review_comment_ph');
      comment.value = myReview ? (myReview.comment || '') : '';
      card.appendChild(comment);

      const saveBtn = document.createElement('button');
      saveBtn.type = 'button';
      saveBtn.textContent = t('save_review_btn');
      card.appendChild(saveBtn);

      const message = document.createElement('p');
      message.className = 'message';
      card.appendChild(message);

      saveBtn.addEventListener('click', async function () {
        if (!myRating) {
          message.textContent = t('need_rating');
          return;
        }
        message.textContent = t('saving');
        try {
          const reviewId = providerEmail + '__' + getClientEmail();
          await setDoc(doc(db, 'providerReviews', reviewId), {
            providerEmail: providerEmail,
            clientEmail: getClientEmail(),
            clientName: getClientName(),
            rating: myRating,
            comment: comment.value.trim(),
            createdAt: new Date().toISOString()
          }, { merge: true });
          message.textContent = t('review_saved');
        } catch (error) {
          message.textContent = problemText(error);
        }
      });

      if (SPECIALTIES[specialty] && SPECIALTIES[specialty].books && !(window.adamIosHidesSpec && window.adamIosHidesSpec(specialty))) {
        const bookBtn = document.createElement('button');
        bookBtn.type = 'button';
        bookBtn.className = 'book-session-btn';
        const bookBtnIcon = document.createElement('span');
        bookBtnIcon.className = 'inline-icon';
        bookBtnIcon.innerHTML = '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15" rx="2"></rect><line x1="3.5" y1="9.5" x2="20.5" y2="9.5"></line><line x1="8" y1="3" x2="8" y2="6.5"></line><line x1="16" y1="3" x2="16" y2="6.5"></line></svg>';
        const bookBtnLabel = document.createElement('span');
        bookBtnLabel.textContent = t(memberSlots.length ? 'book_other_time_btn' : 'book_session_btn');
        bookBtn.appendChild(bookBtnIcon);
        bookBtn.appendChild(bookBtnLabel);
        card.appendChild(bookBtn);

        const bookingForm = document.createElement('div');
        bookingForm.className = 'booking-form hidden';

        const typeLabel = document.createElement('label');
        typeLabel.className = 'field-label';
        typeLabel.textContent = t('session_type_label');
        bookingForm.appendChild(typeLabel);

        const typeSelect = document.createElement('select');
        sessionTypesForSpecialty(specialty).forEach(function (key) {
          const option = document.createElement('option');
          option.value = key;
          option.textContent = sessionTypeName(key);
          typeSelect.appendChild(option);
        });
        bookingForm.appendChild(typeSelect);

        const dateInput = document.createElement('input');
        dateInput.type = 'date';
        dateInput.placeholder = t('booking_date_ph');
        bookingForm.appendChild(dateInput);

        const noteInput = document.createElement('textarea');
        noteInput.rows = 2;
        noteInput.placeholder = t('booking_note_ph');
        bookingForm.appendChild(noteInput);

        const submitBtn = document.createElement('button');
        submitBtn.type = 'button';
        submitBtn.textContent = t('submit_booking_btn');
        bookingForm.appendChild(submitBtn);

        const bookingMessage = document.createElement('p');
        bookingMessage.className = 'message';
        bookingForm.appendChild(bookingMessage);

        bookBtn.addEventListener('click', function () {
          bookingForm.classList.toggle('hidden');
        });

        submitBtn.addEventListener('click', async function () {
          if (!typeSelect.value || !dateInput.value) {
            bookingMessage.textContent = t('need_booking_fields');
            return;
          }
          bookingMessage.textContent = t('saving');
          try {
            const id = 'booking_' + Date.now();
            await setDoc(doc(db, 'bookings', id), {
              clientEmail: getClientEmail(),
              clientName: getClientName(),
              providerEmail: providerEmail,
              specialty: specialty,
              sessionType: typeSelect.value,
              date: dateInput.value,
              note: noteInput.value.trim(),
              status: 'requested',
              createdAt: new Date().toISOString()
            });
            setStatusMessage(bookingMessage, t('booking_requested'), 'success');
            const bookedDate = dateInput.value;
            notify(providerEmail, 'booking_new', {
              target: 'bookings', about: getClientEmail(), aboutName: getClientName() || '',
              params: function () { return { name: getClientName() || getClientEmail(), date: bookedDate }; }
            });
            noteInput.value = '';
          } catch (error) {
            bookingMessage.textContent = problemText(error);
          }
        });

        card.appendChild(bookingForm);
      }

      teamViewList.appendChild(card);
    });
  } catch (error) {
    teamViewList.innerHTML = '<p class="message">' + problemText(error) + '</p>';
  }
}
