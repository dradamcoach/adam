/*
 * كارت حالة العميل وشريط الأمان والتقييمات والأسعار.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من bindCoachCard() (الدوال get*() بترجّع القيمة الحالية من app.js).
 */
import { doc, collection } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { COACH_EMAIL } from '../firebase-config.js';
import { CYCLE_PHASES, CYCLE_RED_FLAGS } from '../health-conditions.js?v=4';
import { intakeBits } from '../client-intake.js?v=7';
import { SOURCE_ICONS, starIconSvg } from './art.js?v=4';

import { openCheckout } from './checkout.js?v=5';

let getDocsCached, setDoc, addDoc, auth, db, t, fill, setStatusMessage, days, problemText, clientScheduleForDay, scheduleSessionText, iconSvg, sleepHoursName, sleepBlocksName, sleepQualityName, trainingDaysName, mealsPerDayName, goalName, activeHealthItems, healthName, needsClearance, clearanceOk, clearanceStatusOf, clearanceTitle, trimesterOf, healthIconEl, cycleDayOf, cyclePhaseOf, cycleActive, sourceName, readLang, getCoachPreviewOn, getCoachBasics, readCurrentProviderEmail, readCurrentProviderData, readCurrentClient, readCurrentClientName, getSLEEP_QUALITY_ICONS, getClientHealth, getObConditions, getObPregnant, getObPostpartum, getObCycleTrack, getCoachHealth, getCoachBasicsData, readAllProviderReviews, getPaymentSettings;

export function bindCoachCard(deps) {
  ({ getDocsCached, setDoc, addDoc, auth, db, t, fill, setStatusMessage, days, problemText, clientScheduleForDay, scheduleSessionText, iconSvg, sleepHoursName, sleepBlocksName, sleepQualityName, trainingDaysName, mealsPerDayName, goalName, activeHealthItems, healthName, needsClearance, clearanceOk, clearanceStatusOf, clearanceTitle, trimesterOf, healthIconEl, cycleDayOf, cyclePhaseOf, cycleActive, sourceName, readLang, getCoachPreviewOn, getCoachBasics, readCurrentProviderEmail, readCurrentProviderData, readCurrentClient, readCurrentClientName, getSLEEP_QUALITY_ICONS, getClientHealth, getObConditions, getObPregnant, getObPostpartum, getObCycleTrack, getCoachHealth, getCoachBasicsData, readAllProviderReviews, getPaymentSettings } = deps);
}

/* جدول العميل الأسبوعي في سطر واحد: السبت كورة ٦:٣٠م · الاتنين سباحة */
function scheduleLine(data) {
  const rows = (data && Array.isArray(data.sportSchedule)) ? data.sportSchedule : [];
  if (!rows.length) return '';
  const dayNames = days();
  const out = [];
  for (let d = 0; d < 7; d++) {
    const mine = clientScheduleForDay(data, d);
    if (!mine.length) continue;
    out.push((dayNames[d] || '') + ' ' + mine.map(scheduleSessionText).join(' + '));
  }
  return out.join('  ·  ');
}

/* 18:30 → ٦:٣٠ م */
export function prettyTime(value) {
  const parts = String(value || '').split(':');
  if (parts.length < 2) return value || '';
  const h = Number(parts[0]);
  if (isNaN(h)) return value;
  const suffix = readLang() === 'ar' ? (h < 12 ? 'ص' : 'م') : (h < 12 ? 'AM' : 'PM');
  const h12 = (h % 12) || 12;
  return h12 + ':' + parts[1] + ' ' + suffix;
}

export function renderCoachBasics() {
  if (!getCoachBasics()) return;
  const data = getCoachBasicsData();
  if (!data) { getCoachBasics().classList.add('hidden'); return; }
  const bits = [];
  const en0 = readLang() === 'en';
  /* بيانات العميل الأساسية — الصورة والسن والجنس والوزن والطول والهدف والرقم وملاحظة الإصابة */
  const who = [];
  if (data.gender) who.push(data.gender === 'f' || data.gender === 'female' ? (en0 ? 'Female' : 'أنثى') : (data.gender === 'm' || data.gender === 'male' ? (en0 ? 'Male' : 'ذكر') : ''));
  if (Number(data.age) > 0) who.push(Number(data.age) + (en0 ? ' y' : ' سنة'));
  const body = [];
  if (Number(data.weight) > 0) body.push(Number(data.weight) + (en0 ? ' kg' : ' كجم'));
  if (Number(data.height) > 0) body.push(Number(data.height) + (en0 ? ' cm' : ' سم'));
  const goalKeys = Array.isArray(data.goals) && data.goals.length ? data.goals : (data.goal ? [data.goal] : []);
  const goalTxt = goalKeys.map(function (g) { const nm = goalName(g); return nm && nm !== 'goal_' + g ? nm : g; }).join(' · ');
  if (who.filter(Boolean).length || body.length) bits.push({ icon: 'sparkle', label: en0 ? 'Client' : 'العميل', value: who.filter(Boolean).concat(body).join(' · ') });
  if (goalTxt) bits.push({ icon: 'sparkle', label: en0 ? 'Goal' : 'الهدف', value: String(goalTxt).slice(0, 80) });
  if (data.phone) bits.push({ icon: 'sparkle', label: en0 ? 'Phone' : 'رقم التليفون', value: String(data.phone).slice(0, 24) });
  if (data.painFlag && data.painNote) bits.push({ icon: 'sparkle', label: en0 ? 'Pain / injury note' : 'ملاحظة وجع أو إصابة', value: String(data.painNote).slice(0, 160), warn: true });
  if (data.trainingDaysPref) {
    bits.push({ icon: 'classes', label: t('cb_days'), value: trainingDaysName(String(data.trainingDaysPref)) });
  }
  if (data.mealsPerDay) {
    bits.push({ icon: 'nutrition', label: t('cb_meals'), value: mealsPerDayName(String(data.mealsPerDay)) });
  }
  /* إجابات استبيان ما بعد التسجيل (client-intake.js) */
  intakeBits(data, readLang()).forEach(function (bit) { bits.push({ icon: 'sparkle', label: bit.label, value: bit.value }); });
  if (data.heardFrom) {
    bits.push({
      icon: SOURCE_ICONS[data.heardFrom] || 'sparkle',
      label: t('heard_from_label'),
      value: data.heardFrom === 'other' && data.heardFromNote
        ? data.heardFromNote
        : sourceName(data.heardFrom)
    });
  }
  if (data.sleepHours) {
    bits.push({
      icon: 'sleep_short',
      label: t('cb_sleep_amount'),
      value: sleepHoursName(data.sleepHours)
        + (data.sleepBlocks && data.sleepBlocks !== '1'
            ? ' · ' + sleepBlocksName(data.sleepBlocks) : ''),
      warn: data.sleepHours === 'lt5'
    });
  }
  if (data.sleepQuality) {
    bits.push({
      icon: getSLEEP_QUALITY_ICONS()[data.sleepQuality] || 'sleep_solid',
      label: t('cb_sleep'),
      value: sleepQualityName(data.sleepQuality),
      warn: data.sleepQuality !== 'solid'
    });
  }
  const sched = scheduleLine(data);
  if (!bits.length && !sched) { getCoachBasics().classList.add('hidden'); return; }
  getCoachBasics().classList.remove('hidden');
  getCoachBasics().innerHTML = '';
  bits.forEach(function (bit) {
    const box = document.createElement('div');
    box.className = 'cbasic' + (bit.warn ? ' warn' : '');
    const icon = document.createElement('span');
    icon.className = 'cbasic-icon';
    icon.appendChild(iconSvg(bit.icon, 'ui-icon'));
    const text = document.createElement('div');
    const label = document.createElement('span');
    label.className = 'cbasic-label';
    label.textContent = bit.label;
    const value = document.createElement('strong');
    value.className = 'cbasic-value';
    value.textContent = bit.value;
    text.appendChild(label);
    text.appendChild(value);
    box.appendChild(icon);
    box.appendChild(text);
    getCoachBasics().appendChild(box);
  });

  /*
   * الجدول على عرض السطر كله — المدرب لازم يشوف إن العميل عنده
   * كورة الأحد ٦ مساءً قبل ما يحطله رجل تقيلة السبت
   */
  if (sched) {
    const row = document.createElement('div');
    row.className = 'cbasic cbasic-wide';
    row.appendChild(iconSvg('classes', 'ui-icon'));
    const text = document.createElement('div');
    const label = document.createElement('span');
    label.className = 'cbasic-label';
    label.textContent = t('cb_schedule');
    const value = document.createElement('strong');
    value.className = 'cbasic-value';
    value.textContent = sched;
    text.appendChild(label);
    text.appendChild(value);
    row.appendChild(text);
    getCoachBasics().appendChild(row);
  }
}

export function renderCoachHealth() {
  const card = document.getElementById('coach-health');
  if (!card) return;

  const items = activeHealthItems(getCoachHealth());
  const hasCycle = cycleActive(getCoachHealth());
  card.classList.toggle('hidden', !items.length && !hasCycle);
  if (!items.length && !hasCycle) return;

  const names = document.getElementById('ch-names');
  names.innerHTML = '';
  items.forEach(function (item) {
    const pill = document.createElement('span');
    pill.className = 'ch-pill';
    let label = healthName(item);
    if (item.key === 'pregnancy' && item.week) {
      label += ' · ' + fill('preg_week_of', { n: item.week });
    }
    pill.appendChild(healthIconEl(item));
    pill.appendChild(document.createTextNode(' ' + label));
    names.appendChild(pill);
  });

  /* طور الدورة الحالي قدام المدرب — عشان يقرا الأداء صح */
  if (cycleActive(getCoachHealth())) {
    const day = cycleDayOf(getCoachHealth().cycle);
    const key = cyclePhaseOf(day);
    const phase = CYCLE_PHASES[key];
    if (day && phase) {
      const pill = document.createElement('span');
      pill.className = 'ch-pill cyc';
      pill.appendChild(healthIconEl({ key: key }));
      pill.appendChild(document.createTextNode(' ' + (phase[readLang()] || phase.ar)
        + ' · ' + fill('cycle_day_of', { n: day })));
      names.appendChild(pill);
    }
  }

  const note = document.getElementById('ch-note');
  note.textContent = getCoachHealth().note || '';
  note.classList.toggle('hidden', !getCoachHealth().note);

  /*
   * البوابة: الحالات اللي محتاجة إذن طبي، البرنامج بيفضل
   * متعلّم عليه "لسه مش متأكد" لحد ما الطبيب يكتب موافقته.
   * التطبيق مش بيمنع المدرب — بيمنع إنه ينسى
   */
  const gate = document.getElementById('ch-gate');
  const needs = needsClearance(getCoachHealth());
  gate.classList.toggle('hidden', !needs);
  card.classList.toggle('blocked', needs && !clearanceOk(getCoachHealth()));

  if (needs) {
    const status = clearanceStatusOf(getCoachHealth());
    const title = document.getElementById('ch-gate-title');
    const text = document.getElementById('ch-gate-text');
    const btn = document.getElementById('ch-request-clearance');
    const docNote = (getCoachHealth().clearance && getCoachHealth().clearance.note) || '';

    gate.className = 'ch-gate ' + status;
    title.textContent = clearanceTitle(status);

    if (status === 'cleared' || status === 'restricted' || status === 'denied') {
      const base = status === 'cleared' ? t('clearance_ok_coach')
                 : status === 'restricted' ? t('clearance_restricted_coach')
                 : t('clearance_denied_coach');
      text.textContent = docNote ? (base + ' — ' + t('clearance_doctor_note') + ': ' + docNote) : base;
      /* المرفوض يقدر يتطلب تاني بعد ما الحالة تتغيّر */
      btn.classList.toggle('hidden', status !== 'denied');
    } else if (status === 'requested') {
      text.textContent = t('clearance_waiting_coach');
      btn.classList.add('hidden');
    } else {
      text.textContent = t('clearance_needed_coach');
      btn.classList.remove('hidden');
    }
  }
}

export function runCoachCard1() {
/*
 * طلب الإذن بيتبعت كاستشارة عادية للطبيب في فريق العميل —
 * نفس الصندوق اللي بيرد منه على أي استشارة، فمفيش مسار جديد يتعلّمه
 */
document.getElementById('ch-request-clearance').addEventListener('click', async function () {
  const message = document.getElementById('ch-gate-message');
  if (!readCurrentClient()) return;
  message.textContent = t('saving');
  try {
    const items = activeHealthItems(getCoachHealth()).map(healthName).join(' · ');
    await addDoc(collection(db, 'consultRequests'), {
      clientEmail: readCurrentClient(),
      clientName: readCurrentClientName() || readCurrentClient(),
      providerEmail: '',
      fromProvider: readCurrentProviderEmail() || COACH_EMAIL.toLowerCase(),
      kind: 'clearance',
      text: fill('clearance_request_text', { name: readCurrentClientName() || readCurrentClient(), list: items }),
      status: 'pending',
      createdAt: new Date().toISOString()
    });
    getCoachHealth().clearance.status = 'requested';
    await setDoc(doc(db, 'health', readCurrentClient()), { clearance: getCoachHealth().clearance }, { merge: true });
    renderCoachHealth();
    setStatusMessage(message, t('clearance_sent'), 'success');
  } catch (error) {
    message.textContent = problemText(error);
  }
});
}

/* ---------- شاشة العميل: شريط الأمان وشيت علامات التوقّف ---------- */

export function renderSafetyBanner() {
  const banner = document.getElementById('client-safety-banner');
  if (!banner) return;

  const items = activeHealthItems(getClientHealth());
  const hasCycle = cycleActive(getClientHealth());
  /* الشريط بيبان كمان لو الدورة بس متابَعة — عشان توصل لنصايح الفترة */
  banner.classList.toggle('hidden', !items.length && !hasCycle);
  if (!items.length && !hasCycle) return;

  const names = items.map(healthName);
  if (hasCycle) {
    const day = cycleDayOf(getClientHealth().cycle);
    const phase = CYCLE_PHASES[cyclePhaseOf(day)];
    if (day && phase) names.push(phase[readLang()] || phase.ar);
  }
  document.getElementById('sb-title').textContent = names.join(' · ');

  const sub = document.getElementById('sb-sub');
  if (getClientHealth().pregnancy.active && getClientHealth().pregnancy.week) {
    const tri = trimesterOf(getClientHealth().pregnancy.week);
    sub.textContent = fill('preg_week_of', { n: getClientHealth().pregnancy.week }) + (tri ? ' · ' + t('preg_' + tri) : '');
  } else {
    sub.textContent = t('safety_sub');
  }

  /* حالة الإذن الطبي بتبان للعميل كمان — عشان يعرف هو مستني إيه */
  banner.classList.toggle('waiting', needsClearance(getClientHealth()) && !clearanceOk(getClientHealth()));
}

function safetyListBlock(titleText, lines, kind) {
  const box = document.createElement('div');
  box.className = 'safety-list ' + kind;

  const title = document.createElement('div');
  title.className = 'sl-title';
  title.textContent = titleText;
  box.appendChild(title);

  const ul = document.createElement('ul');
  lines.forEach(function (line) {
    const li = document.createElement('li');
    li.textContent = line;
    ul.appendChild(li);
  });
  box.appendChild(ul);
  return box;
}

export function renderSafetySheet() {
  const body = document.getElementById('safety-body');
  if (!body) return;
  body.innerHTML = '';

  const items = activeHealthItems(getClientHealth());
  if (!items.length && !cycleActive(getClientHealth())) return;

  /* حالة الإذن الطبي الأول — دي أهم معلومة للعميل */
  if (needsClearance(getClientHealth())) {
    const status = clearanceStatusOf(getClientHealth());
    const card = document.createElement('div');
    card.className = 'clearance-card ' + status;
    const head = document.createElement('div');
    head.className = 'cc-title';
    head.textContent = clearanceTitle(status);
    card.appendChild(head);
    const text = document.createElement('p');
    text.className = 'cc-text';
    const docNote = (getClientHealth().clearance && getClientHealth().clearance.note) || '';
    if (status === 'cleared') text.textContent = docNote || t('clearance_ok_text');
    else if (status === 'restricted') text.textContent = docNote || t('clearance_restricted_text');
    else if (status === 'denied') text.textContent = docNote || t('clearance_denied_text');
    else text.textContent = t('clearance_needed_text');
    card.appendChild(text);
    body.appendChild(card);
  }

  if (cycleActive(getClientHealth())) {
    const day = cycleDayOf(getClientHealth().cycle);
    const key = cyclePhaseOf(day);
    const phase = CYCLE_PHASES[key];
    if (day && phase) {
      const block = document.createElement('div');
      block.className = 'safety-item';

      const head = document.createElement('div');
      head.className = 'si-head';
      const icon = document.createElement('span');
      icon.className = 'si-icon';
      icon.appendChild(healthIconEl({ key: key }));
      head.appendChild(icon);
      const name = document.createElement('span');
      name.textContent = (phase[readLang()] || phase.ar) + ' · ' + fill('cycle_day_of', { n: day });
      head.appendChild(name);
      block.appendChild(head);

      block.appendChild(safetyListBlock(t('cycle_train_title'),
        (phase.train && phase.train[readLang()]) || phase.train.ar || [], 'care'));
      block.appendChild(safetyListBlock(t('cycle_flags_title'),
        CYCLE_RED_FLAGS[readLang()] || CYCLE_RED_FLAGS.ar, 'stop'));

      body.appendChild(block);
    }
  }

  items.forEach(function (item) {
    const block = document.createElement('div');
    block.className = 'safety-item';

    const head = document.createElement('div');
    head.className = 'si-head';
    const icon = document.createElement('span');
    icon.className = 'si-icon';
    icon.appendChild(healthIconEl(item));
    head.appendChild(icon);
    const name = document.createElement('span');
    name.textContent = healthName(item);
    head.appendChild(name);
    block.appendChild(head);

    const care = (item.care && item.care[readLang()]) || (item.care && item.care.ar) || [];
    const stop = (item.stop && item.stop[readLang()]) || (item.stop && item.stop.ar) || [];
    if (care.length) block.appendChild(safetyListBlock(t('safety_care'), care, 'care'));
    if (stop.length) block.appendChild(safetyListBlock(t('safety_stop'), stop, 'stop'));

    body.appendChild(block);
  });
}

export let safetySheet;
export function runCoachCard2() {
safetySheet = document.getElementById('safety-sheet');
document.getElementById('sb-open-btn').addEventListener('click', function () {
  renderSafetySheet();
  safetySheet.classList.remove('hidden');
  document.body.classList.add('focus-open');
});
document.getElementById('safety-close').addEventListener('click', function () {
  safetySheet.classList.add('hidden');
  document.body.classList.remove('focus-open');
});
}

export function healthPayloadFromForm() {
  const weekInput = document.getElementById('ob-preg-week');
  const noteInput = document.getElementById('ob-health-note');
  const cycLast = document.getElementById('ob-cycle-last');
  const cycLen = document.getElementById('ob-cycle-len');
  return {
    conditions: getObConditions().slice(),
    pregnancy: { active: getObPregnant(), week: getObPregnant() ? (Number(weekInput && weekInput.value) || 0) : 0 },
    postpartum: getObPostpartum(),
    cycle: {
      track: getObCycleTrack() && !getObPregnant(),
      lastPeriod: (cycLast && cycLast.value) || '',
      length: Number(cycLen && cycLen.value) || 28,
      bleed: Number((document.getElementById('ob-cycle-bleed') || {}).value) || 0
    },
    note: (noteInput && noteInput.value.trim()) || ''
  };
}

export function ratingStatsFor(providerEmail) {
  const list = readAllProviderReviews().filter(function (review) {
    return review.providerEmail === providerEmail;
  });
  if (!list.length) return { avg: 0, count: 0 };
  const sum = list.reduce(function (total, review) {
    return total + (Number(review.rating) || 0);
  }, 0);
  return { avg: sum / list.length, count: list.length };
}

export function starsDisplayMarkup(avg, count, starsOnly) {
  let stars = '';
  for (let i = 1; i <= 5; i++) {
    stars += starIconSvg(i <= Math.round(avg));
  }
  /* تقييم عميل واحد: النجوم بس، من غير «لسه مفيش تقييمات» جنبها */
  if (starsOnly) return '<span class="stars-row">' + stars + '</span>';
  const label = count > 0 ? (avg.toFixed(1) + ' (' + count + ')') : t('no_reviews_yet');
  return '<span class="stars-row">' + stars + '</span><span>' + label + '</span>';
}

/* ============================ الاشتراكات والأسعار ============================ */

/* صاحب المنصة من الـauth مباشرة — متاح قبل ما بيانات المتخصص تتحمّل،
   عشان الحارس مايقفلش اللوحة على آدم في أول لحظة بعد الرفع. */
export function isOwnerEmailNow() {
  try {
    const email = String((auth && auth.currentUser && auth.currentUser.email) || '').toLowerCase();
    return !!email && email === String(COACH_EMAIL || '').toLowerCase();
  } catch (e) { return false; }
}

export function isLegacyCoachAccount() {
  return !!readCurrentProviderEmail() && readCurrentProviderEmail().toLowerCase() === COACH_EMAIL.toLowerCase();
}

/*
 * فريق إداري كامل الصلاحية: صاحب المنصة (isLegacyCoachAccount) يقدر
 * يمنح متخصصين موجودين صلاحية إدارية كاملة زيه بالظبط (حقل isAdminTeam
 * على مستند المتخصص نفسه). القاعدة الأمنية في firestore.rules بتمنع
 * أي حد يمنح نفسه الصلاحية دي — بس صاحب المنصة أو عضو إداري موجود
 * فعلاً يقدر يحطها لغيره
 */
/* حسابات التجربة (اسم يبدأ بـ TEST أو Audit أو تجربة) لا تظهر للمستخدمين الحقيقيين في قوائم المتخصصين.
   يراها المدير، وحسابات التجربة من نفس البريد (مثل name+client يرى name+physio) */
function isTestProviderName(name) {
  /* الكلمة تبدأ عند حد: بداية الاسم أو مسافة أو رقم أو _ . -
     كده T2TEST بتتمسك (قبلها رقم 2) لكن Contest وLatest لأ */
  return /(^|[\s\d_.\-])(test|audit|تجرب)/i.test(String(name || ''));
}

export function mailBase(email) {
  const e = String(email || '').toLowerCase(); const at = e.indexOf('@');
  return at < 0 ? e : e.slice(0, at).split('+')[0] + e.slice(at);
}

export function hideTestProviderFromMe(p) {
  if (!p || !isTestProviderName(p.name)) return false;
  try { if (isFullAdminAccount()) return false; } catch (e) { /* تجاهل */ }
  const me = (auth && auth.currentUser && auth.currentUser.email) || '';
  return !(me && mailBase(me) === mailBase(p.email));
}

export function isFullAdminAccount() {
  if (getCoachPreviewOn()) return false;
  return isLegacyCoachAccount() || !!(readCurrentProviderData() && readCurrentProviderData().isAdminTeam);
}

/*
 * accessOverride بيتحط يدويًا من لوحة التحكم على مستند العميل أو
 * المتخصص: { until: 'YYYY-MM-DD' } معناها وصول ممدود لغاية تاريخ
 * معين حتى لو التجربة خلصت، و { blocked: true } معناها إيقاف
 * الوصول تمامًا بغض النظر عن أي حاجة تانية.
 */
export function accessOverrideActive(data) {
  if (!data || !data.accessOverride || !data.accessOverride.until) return false;
  const untilDate = new Date(data.accessOverride.until);
  if (isNaN(untilDate.getTime())) return false;
  const todayOnly = new Date(new Date().toISOString().slice(0, 10));
  return untilDate >= todayOnly;
}

export function isAccessBlocked(data) {
  return !!(data && data.accessOverride && data.accessOverride.blocked);
}

let cachedPlans = [];

export async function fetchPlans() {
  try {
    const snapshot = await getDocsCached('plans');
    cachedPlans = snapshot.docs
      .map(function (item) { return Object.assign({ id: item.id }, item.data()); })
      /* مخطط موسمي اتحفظ هنا بالغلط في نسخة قديمة — مش باقة اشتراك */
      .filter(function (plan) { return plan.active !== false && !plan.ownerKind; })
      .sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
  } catch (error) {
    cachedPlans = [];
  }
  return cachedPlans;
}

export function planName(plan) {
  return (readLang() === 'ar' ? plan.nameAr : plan.nameEn) || plan.nameAr || plan.nameEn || '';
}

function planFeaturesList(plan) {
  const raw = (readLang() === 'ar' ? plan.featuresAr : plan.featuresEn) || '';
  return raw.split('\n').map(function (line) { return line.trim(); }).filter(Boolean);
}

function planOfferLabel(plan) {
  return (readLang() === 'ar' ? plan.offerLabelAr : plan.offerLabelEn) || plan.offerLabelAr || plan.offerLabelEn || '';
}

function planHasOffer(plan) {
  return plan.offerPrice !== undefined && plan.offerPrice !== null && plan.offerPrice !== '' && !isNaN(Number(plan.offerPrice));
}

export function planEffectivePrice(plan) {
  return planHasOffer(plan) ? Number(plan.offerPrice) : Number(plan.price) || 0;
}

// جديد: مدة الاشتراك (شهر / 3 شهور / 6 شهور / سنة) — حقل durationMonths
// اختياري على مستند الخطة؛ لو مش موجود (خطط قديمة اتعملت قبل الميزة دي)
// بيتحسب شهر واحد تلقائيًا عشان الشكل يفضل زي ما هو بالظبط من غير أي تغيير
const PLAN_DURATIONS = [1, 3, 6, 12];

export function planDurationMonths(plan) {
  const months = Number(plan && plan.durationMonths);
  return PLAN_DURATIONS.indexOf(months) !== -1 ? months : 1;
}

function planDurationOptionLabel(months) {
  return t('plan_duration_opt_' + months);
}

function planDurationSuffix(plan) {
  return t('plan_duration_suffix_' + planDurationMonths(plan));
}

export function fillPlanDurationSelect(select, selectedMonths) {
  select.innerHTML = '';
  PLAN_DURATIONS.forEach(function (months) {
    const option = document.createElement('option');
    option.value = String(months);
    option.textContent = planDurationOptionLabel(months);
    select.appendChild(option);
  });
  select.value = String(PLAN_DURATIONS.indexOf(Number(selectedMonths)) !== -1 ? Number(selectedMonths) : 1);
}

export function paymentInstructionLines() {
  const lines = [];
  /* بيانات البنك مابتظهرش للعميل خالص — مكانها مستند settings/paymentPrivate
     اللي بيتقري للمالك بس (قاعدة Firestore). العميل بيشوف فودافون كاش وإنستاباي. */
  if (getPaymentSettings()) {
    if (getPaymentSettings().vodafoneNumber) lines.push(t('payment_method_vodafone') + ': ' + getPaymentSettings().vodafoneNumber);
    if (getPaymentSettings().instapayHandle) lines.push(t('payment_method_instapay') + ': ' + getPaymentSettings().instapayHandle);
  }
  return lines;
}

async function submitPaymentRequest(plan, method, reference, noteText, messageEl, targetEmail) {
  if (!method || !reference.trim()) {
    messageEl.textContent = t('need_payment_fields');
    return;
  }
  messageEl.textContent = t('saving');
  try {
    await setDoc(doc(db, 'clients', targetEmail), {
      /* durationMonths بتتكتب بس لو الباقة لها مدة حقيقية. لو مفيش، الطلب
         بيتحفظ من غيرها والموافقة هي اللي تقرر (وتقف لو الباقة كمان ملهاش مدة) */
      pendingPayment: Object.assign({
        planId: plan.id,
        planName: planName(plan),
        amount: planEffectivePrice(plan),
        method: method,
        reference: reference.trim(),
        note: noteText.trim(),
        submittedAt: new Date().toISOString(),
        status: 'submitted'
      }, Number(plan.durationMonths) > 0 ? { durationMonths: Number(plan.durationMonths) } : {})
    }, { merge: true });
    setStatusMessage(messageEl, t('payment_submitted_msg'), 'success');
    return true;
  } catch (error) {
    messageEl.textContent = problemText(error);
    return false;
  }
}

/* شاشة الباقات بتصميم C (شاشة 118): صورة ADAM، صفوف اختيار، وزر واحد. */
function planSex() { return document.body.dataset.adamSex === 'f' ? 'f' : 'm'; }

function buildPlanRow(plan, index, both) {
  /* المتخصص حسابه مالوش نوع: بنبدّل ذكر وأنثى */
  const sex = both ? (index % 2 ? 'f' : 'm') : planSex();
  const thumbs = ['team', 'trial', 'knee'].map(function (k) { return 'assets/v6/ph/' + k + '-' + sex + '-s.jpg'; });
  const row = document.createElement('button');
  row.type = 'button';
  row.className = 'sp-row';
  row.setAttribute('role', 'radio');

  const img = document.createElement('img');
  img.src = thumbs[index % thumbs.length];
  img.alt = '';
  row.appendChild(img);

  const text = document.createElement('span');
  text.className = 'sp-text';
  const name = document.createElement('b');
  name.textContent = planName(plan);
  text.appendChild(name);
  const sub = [planDurationSuffix(plan).replace(/^\s*\/\s*/, '')].concat(planFeaturesList(plan)).filter(Boolean).join(' · ');
  const small = document.createElement('small');
  small.textContent = sub;
  text.appendChild(small);
  const offerLabel = planOfferLabel(plan);
  if (offerLabel) {
    const badge = document.createElement('em');
    badge.textContent = offerLabel;
    text.appendChild(badge);
  }
  row.appendChild(text);

  const price = document.createElement('span');
  price.className = 'sp-price';
  if (planHasOffer(plan)) {
    const old = document.createElement('s');
    old.textContent = fill('checkout_egp', { n: plan.price });
    price.appendChild(old);
  }
  const now = document.createElement('b');
  now.textContent = fill('checkout_egp', { n: planEffectivePrice(plan) });
  price.appendChild(now);
  row.appendChild(price);
  return row;
}

export function renderPlansInto(container, allowSubmit, targetEmail, onSubmitted, plansList, submitFn, emptyTextKey) {
  container.innerHTML = '';
  const plans = plansList || cachedPlans;

  if (!plans.length) {
    if (emptyTextKey) {
      const empty = document.createElement('p');
      empty.className = 'or';
      empty.textContent = t(emptyTextKey);
      container.appendChild(empty);
    }
    return;
  }

  const variant = plansList ? 'provider' : (container.dataset.variant || 'client');
  const wrap = document.createElement('div');
  wrap.className = 'sp sp-' + variant;

  const hero = document.createElement('figure');
  hero.className = 'sp-hero';
  const both = variant === 'provider';
  if (both) hero.classList.add('sp-hero-two');
  (both ? ['m', 'f'] : [planSex()]).forEach(function (sex) {
    const pic = document.createElement('img');
    pic.src = 'assets/v6/ph/' + (variant === 'trial' ? 'trial' : 'team') + '-' + sex + '.jpg';
    pic.alt = '';
    hero.appendChild(pic);
  });
  if (variant !== 'trial') {
    const cap = document.createElement('figcaption');
    const head = document.createElement('b');
    head.textContent = t(variant === 'provider' ? 'plans_hero_provider_title' : 'plans_hero_title');
    const line = document.createElement('small');
    line.textContent = t(variant === 'provider' ? 'plans_hero_provider_sub' : 'plans_hero_sub');
    cap.append(head, line);
    hero.appendChild(cap);
  }
  wrap.appendChild(hero);
  if (variant === 'trial') {
    const h = document.createElement('h3');
    h.className = 'sp-h';
    h.textContent = t('trial_plans_title');
    wrap.appendChild(h);
  }

  const list = document.createElement('div');
  list.className = 'sp-list';
  list.setAttribute('role', 'radiogroup');
  let chosen = plans[0];
  const rows = plans.map(function (plan, index) {
    const row = buildPlanRow(plan, index, both);
    row.addEventListener('click', function () { chosen = plan; mark(); });
    list.appendChild(row);
    return row;
  });
  function mark() {
    rows.forEach(function (row, i) {
      const on = plans[i] === chosen;
      row.classList.toggle('on', on);
      row.setAttribute('aria-checked', String(on));
    });
  }
  mark();
  wrap.appendChild(list);

  if (allowSubmit) {
    const go = document.createElement('button');
    go.type = 'button';
    go.className = 'sp-main';
    const goKey = variant === 'trial' ? 'trial_subscribe_btn' : 'subscribe_now_btn';
    go.textContent = t(variant !== 'provider' && planSex() === 'f' && readLang() === 'ar' ? goKey + '_f' : goKey);
    go.addEventListener('click', function () {
      const plan = chosen;
      const doSubmit = submitFn || submitPaymentRequest;
      const pay = getPaymentSettings() || {};
      openCheckout(container, {
        name: planName(plan),
        duration: t('plan_duration_opt_' + planDurationMonths(plan)),
        price: planEffectivePrice(plan),
        vodafone: pay.vodafoneNumber || '',
        instapay: pay.instapayHandle || '',
        t: t,
        fill: fill,
        onBack: function () { renderPlansInto(container, allowSubmit, targetEmail, onSubmitted, plansList, submitFn, emptyTextKey); },
        submit: function (method, reference, note, msg) { return doSubmit(plan, method, reference, note, msg, targetEmail); },
        onDone: typeof onSubmitted === 'function' ? onSubmitted : null
      });
    });
    wrap.appendChild(go);
  }
  container.appendChild(wrap);
}
