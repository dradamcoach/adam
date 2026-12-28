/*
 * P0 store blockers + agreed safe workout/coach helpers.
 * Self-contained: does not import app.js. Firestore writes are best-effort and
 * never run unless a signed-in user triggers them. Tests must not delete accounts.
 */
import { getApps } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { getFirestore, doc, setDoc, addDoc, collection, getDocs, query, where } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

const CONSENT_KEY = 'adam_safety_consent_v1';
const BLOCK_KEY = 'adam_blocked_users_v1';
const INJURY_KEY = 'adam_injury_active_v1';
const CHECKIN_KEY = 'adam_daily_checkin_v1';
const NOTIF_KEY = 'adam_notif_prefs_v1';
const RPE_KEY = 'adam_rpe_log_v1';
const REHAB_PAIN_KEY = 'adam_rehab_pain_v1';
const LOG_KEY = 'adam_onetap_log_v1';

const STR = {
  ar: {
    consentTitle: 'إقرار السلامة',
    consentBody: 'قبل بدء أي تمرين أو برنامج تأهيل، أكّد أنك تفهم أن ADAM أداة متابعة وليست تشخيصًا طبيًا. أوقف التمرين فورًا عند ألم حاد أو دوخة أو ضيق نفس، وراجع مختصًا عند الحاجة.',
    consentCheck: 'أقرّ أنني قرأت تعليمات السلامة وأوافق على المتابعة الصحية داخل التطبيق.',
    consentAccept: 'أوافق وأبدأ',
    consentLater: 'ليس الآن',
    consentRevoke: 'سحب موافقة السلامة',
    consentOn: 'موافقة السلامة محفوظة ويمكن سحبها في أي وقت.',
    consentOff: 'لم تُحفظ موافقة السلامة بعد.',
    reportTitle: 'البلاغ والحظر',
    reportHint: 'اختر السبب ثم أكّد. سيُخفى هذا الشخص فورًا على جهازك.',
    reportSend: 'إرسال البلاغ',
    blockConfirm: 'تأكيد الحظر',
    blockHint: 'بعد الحظر لن تظهر رسائل هذا الشخص أو محتواه في قوائمك.',
    cancel: 'إلغاء',
    reasonAbuse: 'إساءة أو تحرش',
    reasonSpam: 'رسائل مزعجة',
    reasonFake: 'حساب مزيف',
    reasonOther: 'سبب آخر',
    blockedToast: 'تم الحظر وإخفاء المحتوى.',
    reportedToast: 'وصل البلاغ. شكرًا لإخبارنا.',
    injuryTitle: 'بلاغ إصابة',
    injuryPain: 'شدة الألم (0–10)',
    injuryOnset: 'متى بدأ الألم؟',
    injuryNotes: 'ملاحظات للمختص',
    injuryRoute: 'سيُوجَّه البلاغ إلى فريقك المختص.',
    injuryActive: 'إصابة نشطة: زيادة الأوزان متوقفة حتى يراجع المختص.',
    injuryClear: 'تعليم الإصابة كمحلولة',
    deleteTitle: 'حذف الحساب',
    deleteBody: 'هذا الإجراء نهائي. لن يُحذف أي شيء إلا بعد تأكيدك وكتابة بريدك في الخطوة التالية.',
    deleteCheck: 'أفهم أن حذف الحساب نهائي ولا يمكن التراجع عنه.',
    deleteContinue: 'متابعة إلى التأكيد',
    deleteFromProfile: 'حذف الحساب',
    undo: 'تراجع',
    logged: 'تم تسجيل المجموعة',
    oneTap: 'تسجيل بنقرة',
    rpeTitle: 'مجهود الجلسة (اختياري)',
    rpeHint: '1 سهل جدًا — 10 أقصى مجهود',
    painTitle: 'ألم جلسة التأهيل (0–10)',
    painHigh: 'الألم مرتفع. يمكنك إرسال بلاغ إصابة للمختص.',
    openInjury: 'فتح بلاغ الإصابة',
    sleep: 'النوم الليلة الماضية',
    stress: 'مستوى التوتر اليوم',
    saveCheckin: 'حفظ المتابعة اليومية',
    checkinSaved: 'تم حفظ النوم والتوتر.',
    notifTitle: 'التحكم في الإشعارات',
    notifTone: 'نغمة التذكير',
    notifFreq: 'تكرار التذكير',
    toneDefault: 'افتراضي',
    toneSoft: 'هادئ',
    toneOff: 'بدون صوت',
    freqLow: 'منخفض',
    freqNormal: 'عادي',
    freqHigh: 'مرتفع',
    saveNotif: 'حفظ إعدادات الإشعار',
    pplTitle: 'قوالب دفع / سحب / رجل',
    pplPush: 'يوم الدفع',
    pplPull: 'يوم السحب',
    pplLegs: 'يوم الرجل',
    pplHint: 'اختر يومًا ثم اضغط تحميل القالب. يمكنك التعديل قبل الحفظ.',
    copyTitle: 'نسخ خطة الوجبات لعميل آخر',
    copyHint: 'تُنشأ نسخة مستقلة. تعديل النسخة لا يغيّر خطة العميل الأصلي.',
    copyEmail: 'بريد العميل المستلم',
    copyBtn: 'نسخ الخطة',
    copyNeed: 'أدخل بريد العميل وافتح خطة تغذية أولًا.',
    copyLocal: 'حُفظت نسخة مستقلة على هذا الجهاز للمراجعة. لم يُكتب شيء على الخادم أثناء المعاينة.',
    queueTitle: 'طابور الاستشارات والإصابات',
    queueEmpty: 'لا توجد عناصر في الطابور الآن.',
    queueInjury: 'إصابة',
    queueConsult: 'استشارة',
    viewTable: 'جدول المجموعات',
    viewTimer: 'مؤقت التركيز',
    restMini: 'راحة',
    music: 'موسيقى',
    spotify: 'Spotify',
    ytmusic: 'YouTube Music',
    techTitle: 'خطوات الأداء',
    tech1: 'ثبّت وضع البداية وتنفس بهدوء.',
    tech2: 'شد الجذع وتحكم في النزول.',
    tech3: 'أدِّ المدى الكامل بدون أرجحة.',
    tech4: 'ازفر مع الجهد وارجع بتحكم.',
    tech5: 'توقف إذا ظهر ألم حاد وأبلغ فريقك.',
    hours: 'ساعات النوم',
    saved: 'تم الحفظ',
    save: 'حفظ'
  },
  en: {
    consentTitle: 'Safety acknowledgement',
    consentBody: 'Before starting any workout or rehab program, confirm you understand ADAM is a coaching tool, not a medical diagnosis. Stop immediately for sharp pain, dizziness, or shortness of breath, and see a specialist when needed.',
    consentCheck: 'I have read the safety notes and agree to in-app health follow-up.',
    consentAccept: 'Agree and start',
    consentLater: 'Not now',
    consentRevoke: 'Revoke safety consent',
    consentOn: 'Safety consent is saved and can be revoked at any time.',
    consentOff: 'Safety consent has not been saved yet.',
    reportTitle: 'Report & Block',
    reportHint: 'Pick a reason, then confirm. This person is hidden on your device immediately.',
    reportSend: 'Send report',
    blockConfirm: 'Confirm block',
    blockHint: 'After blocking, this person’s messages and posts stay hidden in your lists.',
    cancel: 'Cancel',
    reasonAbuse: 'Abuse or harassment',
    reasonSpam: 'Spam',
    reasonFake: 'Fake account',
    reasonOther: 'Other',
    blockedToast: 'Blocked and hidden.',
    reportedToast: 'Report received. Thank you.',
    injuryTitle: 'Injury report',
    injuryPain: 'Pain severity (0–10)',
    injuryOnset: 'When did the pain start?',
    injuryNotes: 'Notes for the specialist',
    injuryRoute: 'This report is routed to your specialist team.',
    injuryActive: 'Active injury: weight increases are paused until a specialist reviews it.',
    injuryClear: 'Mark injury as resolved',
    deleteTitle: 'Delete account',
    deleteBody: 'This is permanent. Nothing is deleted until you confirm and type your email on the next step.',
    deleteCheck: 'I understand account deletion is permanent and cannot be undone.',
    deleteContinue: 'Continue to confirmation',
    deleteFromProfile: 'Delete account',
    undo: 'Undo',
    logged: 'Set logged',
    oneTap: 'One-tap log',
    rpeTitle: 'Session effort (optional)',
    rpeHint: '1 very easy — 10 maximal effort',
    painTitle: 'Rehab session pain (0–10)',
    painHigh: 'Pain is high. You can send an injury report to a specialist.',
    openInjury: 'Open injury report',
    sleep: 'Last night’s sleep',
    stress: 'Today’s stress',
    saveCheckin: 'Save daily check-in',
    checkinSaved: 'Sleep and stress saved.',
    notifTitle: 'Notification controls',
    notifTone: 'Reminder tone',
    notifFreq: 'Reminder frequency',
    toneDefault: 'Default',
    toneSoft: 'Soft',
    toneOff: 'Silent',
    freqLow: 'Low',
    freqNormal: 'Normal',
    freqHigh: 'High',
    saveNotif: 'Save notification settings',
    pplTitle: 'Push / Pull / Legs templates',
    pplPush: 'Push day',
    pplPull: 'Pull day',
    pplLegs: 'Legs day',
    pplHint: 'Pick a day, then load the template. You can edit it before saving.',
    copyTitle: 'Copy meal plan to another client',
    copyHint: 'An independent copy is created. Editing the copy does not change the original plan.',
    copyEmail: 'Recipient client email',
    copyBtn: 'Copy plan',
    copyNeed: 'Enter the client email and open a nutrition plan first.',
    copyLocal: 'An independent copy was saved on this device for review. Nothing was written to the server during preview.',
    queueTitle: 'Consultation & injury queue',
    queueEmpty: 'No items in the queue right now.',
    queueInjury: 'Injury',
    queueConsult: 'Consult',
    viewTable: 'Sets table',
    viewTimer: 'Focus timer',
    restMini: 'Rest',
    music: 'Music',
    spotify: 'Spotify',
    ytmusic: 'YouTube Music',
    techTitle: 'Technique steps',
    tech1: 'Set your start position and breathe calmly.',
    tech2: 'Brace your trunk and control the lowering.',
    tech3: 'Use a full range of motion without swinging.',
    tech4: 'Exhale on effort and return with control.',
    tech5: 'Stop if sharp pain appears and tell your team.',
    hours: 'Sleep hours',
    saved: 'Saved',
    save: 'Save'
  }
};

function lang() {
  return document.documentElement.lang === 'en' ? 'en' : 'ar';
}
function t(key) {
  return (STR[lang()] && STR[lang()][key]) || STR.ar[key] || key;
}
function readJson(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key) || 'null');
    return v == null ? fallback : v;
  } catch (e) { return fallback; }
}
function writeJson(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ }
}
function todayStamp() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function currentUser() {
  try {
    const app = getApps()[0];
    if (!app) return null;
    return getAuth(app).currentUser;
  } catch (e) { return null; }
}
function dbOrNull() {
  try {
    const app = getApps()[0];
    return app ? getFirestore(app) : null;
  } catch (e) { return null; }
}
function toast(msg, undoFn) {
  let el = document.getElementById('p0-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'p0-toast';
    el.className = 'p0-toast hidden';
    document.body.appendChild(el);
  }
  el.innerHTML = '';
  const span = document.createElement('span');
  span.textContent = msg;
  el.appendChild(span);
  if (undoFn) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = t('undo');
    b.addEventListener('click', function () { undoFn(); el.classList.add('hidden'); });
    el.appendChild(b);
  }
  el.classList.remove('hidden');
  clearTimeout(toast._t);
  toast._t = setTimeout(function () { el.classList.add('hidden'); }, 4500);
}

function overlay(id) {
  let el = document.getElementById(id);
  if (el) return el;
  el = document.createElement('div');
  el.id = id;
  el.className = 'p0-overlay hidden';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  document.body.appendChild(el);
  return el;
}
function closeOverlay(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('hidden');
}

function hasConsent() {
  const c = readJson(CONSENT_KEY, null);
  return !!(c && c.accepted && !c.revoked);
}
function saveConsent(accepted) {
  const payload = { accepted: !!accepted, revoked: !accepted, at: new Date().toISOString(), version: 1 };
  writeJson(CONSENT_KEY, payload);
  const user = currentUser();
  const db = dbOrNull();
  if (user && user.email && db) {
    setDoc(doc(db, 'clients', user.email.toLowerCase()), { safetyConsent: payload }, { merge: true }).catch(function () {});
  }
  paintConsentState();
}

function showConsent(onAccept) {
  const ov = overlay('p0-consent-overlay');
  ov.innerHTML = '';
  const sheet = document.createElement('div');
  sheet.className = 'p0-sheet';
  sheet.innerHTML = '<h2></h2><p></p>';
  sheet.querySelector('h2').textContent = t('consentTitle');
  sheet.querySelector('p').textContent = t('consentBody');
  const lab = document.createElement('label');
  lab.className = 'p0-check';
  const cb = document.createElement('input');
  cb.type = 'checkbox';
  const span = document.createElement('span');
  span.textContent = t('consentCheck');
  lab.append(cb, span);
  const actions = document.createElement('div');
  actions.className = 'p0-actions';
  const ok = document.createElement('button');
  ok.type = 'button';
  ok.textContent = t('consentAccept');
  ok.disabled = true;
  const later = document.createElement('button');
  later.type = 'button';
  later.className = 'secondary';
  later.textContent = t('consentLater');
  cb.addEventListener('change', function () { ok.disabled = !cb.checked; });
  ok.addEventListener('click', function () {
    if (!cb.checked) return;
    saveConsent(true);
    closeOverlay('p0-consent-overlay');
    if (typeof onAccept === 'function') onAccept();
  });
  later.addEventListener('click', function () { closeOverlay('p0-consent-overlay'); });
  actions.append(ok, later);
  sheet.append(lab, actions);
  ov.appendChild(sheet);
  ov.classList.remove('hidden');
}

function requireConsent(next) {
  if (hasConsent()) { next(); return; }
  showConsent(next);
}

function blockedList() {
  const v = readJson(BLOCK_KEY, []);
  return Array.isArray(v) ? v : [];
}
function isBlocked(email) {
  return blockedList().indexOf(String(email || '').toLowerCase()) !== -1;
}
function setBlocked(email, on, reason) {
  const e = String(email || '').toLowerCase();
  if (!e) return;
  let list = blockedList().filter(function (x) { return x !== e; });
  if (on) list.push(e);
  writeJson(BLOCK_KEY, list);
  hideBlockedDom();
  const user = currentUser();
  const db = dbOrNull();
  if (user && user.email && db) {
    const patch = {};
    patch[e] = on ? { reason: reason || 'other', at: new Date().toISOString() } : null;
    setDoc(doc(db, 'userBlocks', user.email.toLowerCase()), { blocked: patch, updatedAt: new Date().toISOString() }, { merge: true }).catch(function () {});
  }
}
function hideBlockedDom() {
  const blocked = blockedList();
  document.querySelectorAll('[data-email], [data-owner], .soc-rank, .chat-inbox-item, .story-aud label').forEach(function (node) {
    const email = (node.getAttribute('data-email') || node.getAttribute('data-owner') || '').toLowerCase();
    if (email && blocked.indexOf(email) !== -1) node.style.display = 'none';
  });
}

async function sendCommunityReport(about, reason, details, source) {
  const user = currentUser();
  const db = dbOrNull();
  const payload = {
    from: user && user.email ? user.email.toLowerCase() : 'local',
    about: String(about || '').toLowerCase(),
    reason: reason || 'other',
    details: String(details || '').slice(0, 1000),
    source: source || 'community',
    status: 'new',
    createdAt: new Date().toISOString()
  };
  const local = readJson('adam_local_reports_v1', []);
  local.push(payload);
  writeJson('adam_local_reports_v1', local.slice(-40));
  if (user && db) {
    try { await addDoc(collection(db, 'reports'), payload); } catch (e) { /* local copy already kept */ }
  }
}

function showReportBlock(opts) {
  const about = (opts && opts.about) || '';
  const source = (opts && opts.source) || 'community';
  const ov = overlay('p0-report-overlay');
  ov.innerHTML = '';
  const sheet = document.createElement('div');
  sheet.className = 'p0-sheet';
  const h = document.createElement('h2');
  h.textContent = t('reportTitle');
  const hint = document.createElement('p');
  hint.textContent = t('reportHint');
  const reasons = document.createElement('div');
  reasons.className = 'p0-reasons';
  let chosen = 'abuse';
  [['abuse', 'reasonAbuse'], ['spam', 'reasonSpam'], ['fake', 'reasonFake'], ['other', 'reasonOther']].forEach(function (pair, i) {
    const lab = document.createElement('label');
    const inp = document.createElement('input');
    inp.type = 'radio';
    inp.name = 'p0-reason';
    inp.value = pair[0];
    inp.checked = i === 0;
    inp.addEventListener('change', function () { chosen = pair[0]; });
    const s = document.createElement('span');
    s.textContent = t(pair[1]);
    lab.append(inp, s);
    reasons.appendChild(lab);
  });
  const details = document.createElement('textarea');
  details.rows = 3;
  details.maxLength = 1000;
  const actions = document.createElement('div');
  actions.className = 'p0-actions';
  const send = document.createElement('button');
  send.type = 'button';
  send.textContent = t('reportSend');
  const block = document.createElement('button');
  block.type = 'button';
  block.className = 'delete';
  block.textContent = t('blockConfirm');
  const cancel = document.createElement('button');
  cancel.type = 'button';
  cancel.className = 'secondary';
  cancel.textContent = t('cancel');
  send.addEventListener('click', async function () {
    await sendCommunityReport(about, chosen, details.value, source);
    toast(t('reportedToast'));
    closeOverlay('p0-report-overlay');
  });
  block.addEventListener('click', function () {
    showBlockConfirm(about, chosen);
  });
  cancel.addEventListener('click', function () { closeOverlay('p0-report-overlay'); });
  actions.append(send, block, cancel);
  sheet.append(h, hint, reasons, details, actions);
  ov.appendChild(sheet);
  ov.classList.remove('hidden');
}

function showBlockConfirm(about, reason) {
  const ov = overlay('p0-block-overlay');
  ov.innerHTML = '';
  const sheet = document.createElement('div');
  sheet.className = 'p0-sheet';
  const h = document.createElement('h2');
  h.textContent = t('blockConfirm');
  const p = document.createElement('p');
  p.textContent = t('blockHint');
  const actions = document.createElement('div');
  actions.className = 'p0-actions';
  const ok = document.createElement('button');
  ok.type = 'button';
  ok.className = 'delete';
  ok.textContent = t('blockConfirm');
  const cancel = document.createElement('button');
  cancel.type = 'button';
  cancel.className = 'secondary';
  cancel.textContent = t('cancel');
  ok.addEventListener('click', function () {
    setBlocked(about || 'unknown', true, reason);
    toast(t('blockedToast'));
    closeOverlay('p0-block-overlay');
    closeOverlay('p0-report-overlay');
  });
  cancel.addEventListener('click', function () { closeOverlay('p0-block-overlay'); });
  actions.append(ok, cancel);
  sheet.append(h, p, actions);
  ov.appendChild(sheet);
  ov.classList.remove('hidden');
}

function injuryPayload() {
  const painEl = document.getElementById('injury-pain-value');
  const onsetEl = document.getElementById('injury-onset');
  const notesEl = document.getElementById('injury-notes');
  const pain = painEl ? Number(painEl.getAttribute('data-value')) : null;
  return {
    pain: Number.isFinite(pain) ? pain : null,
    onset: onsetEl ? onsetEl.value : '',
    notes: notesEl ? notesEl.value.trim() : '',
    routedToSpecialist: true,
    specialistState: 'queued'
  };
}
function markInjuryActive(extra) {
  const payload = Object.assign({ active: true, at: new Date().toISOString(), specialistState: 'queued' }, extra || {});
  writeJson(INJURY_KEY, payload);
  paintInjuryStatus();
}
function injuryActive() {
  const v = readJson(INJURY_KEY, null);
  return !!(v && v.active);
}

function scaleButtons(max, selected, onPick) {
  const box = document.createElement('div');
  box.className = 'p0-scale';
  for (let i = 0; i <= max; i++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'p0-num' + (selected === i ? ' on' : '');
    b.textContent = String(i);
    b.addEventListener('click', function () {
      box.querySelectorAll('button').forEach(function (x) { x.classList.remove('on'); });
      b.classList.add('on');
      onPick(i);
    });
    box.appendChild(b);
  }
  return box;
}

function ensureInjuryExtra() {
  const screen = document.getElementById('injury-screen');
  const box = document.getElementById('injury-extra');
  if (!screen || !box) return;
  const scaleHost = document.getElementById('injury-pain-scale');
  const painVal = document.getElementById('injury-pain-value');
  if (scaleHost && !scaleHost.dataset.ready) {
    scaleHost.dataset.ready = '1';
    const scale = scaleButtons(10, null, function (n) {
      if (painVal) {
        painVal.setAttribute('data-value', String(n));
        painVal.textContent = n + ' / 10';
      }
    });
    scaleHost.replaceWith(scale);
    scale.id = 'injury-pain-scale';
    scale.dataset.ready = '1';
  }
  /* الخريطة التفاعلية تخفي النموذج القديم، وحقول البلاغ 310 تبقى ظاهرة تحتها */
  box.hidden = false;
  box.style.display = '';
  paintInjuryStatus();
}

function paintInjuryStatus() {
  const status = document.getElementById('injury-route-status');
  if (!status) return;
  status.innerHTML = '';
  if (!injuryActive()) return;
  const tag = document.createElement('div');
  tag.className = 'p0-status warn';
  tag.textContent = t('injuryActive');
  const clear = document.createElement('button');
  clear.type = 'button';
  clear.className = 'secondary';
  clear.textContent = t('injuryClear');
  clear.addEventListener('click', function () {
    writeJson(INJURY_KEY, { active: false, clearedAt: new Date().toISOString() });
    paintInjuryStatus();
  });
  status.append(tag, clear);
}

function paintConsentState() {
  const box = document.getElementById('p0-profile-safety');
  if (!box) return;
  const p = box.querySelector('.p0-consent-state');
  if (p) p.textContent = hasConsent() ? t('consentOn') : t('consentOff');
}

function ensureProfileSafety() {
  const profile = document.getElementById('client-profile-screen');
  if (profile && !document.getElementById('p0-profile-safety')) {
    const box = document.createElement('div');
    box.id = 'p0-profile-safety';
    const h = document.createElement('h3');
    h.textContent = t('consentTitle');
    const state = document.createElement('p');
    state.className = 'p0-consent-state p0-hint';
    const revoke = document.createElement('button');
    revoke.type = 'button';
    revoke.className = 'secondary';
    revoke.textContent = t('consentRevoke');
    revoke.addEventListener('click', function () { saveConsent(false); });
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'link';
    del.id = 'p0-profile-delete';
    del.textContent = t('deleteFromProfile');
    del.addEventListener('click', function () {
      const open = document.getElementById('client-account-open');
      if (open) open.click();
      setTimeout(showDeleteGate, 50);
    });
    box.append(h, state, revoke, del);
    profile.appendChild(box);
    paintConsentState();
  }
  const account = document.getElementById('client-account-screen');
  if (account && !document.getElementById('p0-account-extra')) {
    const box = document.createElement('div');
    box.id = 'p0-account-extra';
    box.innerHTML = '<h3></h3><label class="field-label"></label><select id="p0-notif-tone"></select><label class="field-label"></label><select id="p0-notif-freq"></select><button type="button" id="p0-notif-save" class="secondary"></button><p class="p0-hint" id="p0-notif-msg"></p>';
    box.querySelector('h3').textContent = t('notifTitle');
    const labels = box.querySelectorAll('.field-label');
    labels[0].textContent = t('notifTone');
    labels[1].textContent = t('notifFreq');
    const tone = box.querySelector('#p0-notif-tone');
    [['default', 'toneDefault'], ['soft', 'toneSoft'], ['off', 'toneOff']].forEach(function (p) {
      const o = document.createElement('option'); o.value = p[0]; o.textContent = t(p[1]); tone.appendChild(o);
    });
    const freq = box.querySelector('#p0-notif-freq');
    [['low', 'freqLow'], ['normal', 'freqNormal'], ['high', 'freqHigh']].forEach(function (p) {
      const o = document.createElement('option'); o.value = p[0]; o.textContent = t(p[1]); freq.appendChild(o);
    });
    const prefs = readJson(NOTIF_KEY, { tone: 'default', freq: 'normal' });
    tone.value = prefs.tone || 'default';
    freq.value = prefs.freq || 'normal';
    const save = box.querySelector('#p0-notif-save');
    save.textContent = t('saveNotif');
    save.addEventListener('click', function () {
      const next = { tone: tone.value, freq: freq.value, at: new Date().toISOString() };
      writeJson(NOTIF_KEY, next);
      const user = currentUser();
      const db = dbOrNull();
      if (user && user.email && db) {
        setDoc(doc(db, 'clients', user.email.toLowerCase()), { notifPrefs: next }, { merge: true }).catch(function () {});
      }
      box.querySelector('#p0-notif-msg').textContent = t('saved');
    });
    account.appendChild(box);
  }
}

function showDeleteGate() {
  const ov = overlay('p0-delete-overlay');
  ov.innerHTML = '';
  const sheet = document.createElement('div');
  sheet.className = 'p0-sheet';
  const h = document.createElement('h2');
  h.textContent = t('deleteTitle');
  const p = document.createElement('p');
  p.textContent = t('deleteBody');
  const lab = document.createElement('label');
  lab.className = 'p0-check';
  const cb = document.createElement('input');
  cb.type = 'checkbox';
  const span = document.createElement('span');
  span.textContent = t('deleteCheck');
  lab.append(cb, span);
  const actions = document.createElement('div');
  actions.className = 'p0-actions';
  const go = document.createElement('button');
  go.type = 'button';
  go.className = 'delete';
  go.textContent = t('deleteContinue');
  go.disabled = true;
  const cancel = document.createElement('button');
  cancel.type = 'button';
  cancel.className = 'secondary';
  cancel.textContent = t('cancel');
  cb.addEventListener('change', function () { go.disabled = !cb.checked; });
  go.addEventListener('click', function () {
    if (!cb.checked) return;
    closeOverlay('p0-delete-overlay');
    const btn = document.getElementById('delete-account-btn');
    if (btn && !btn.classList.contains('hidden')) {
      btn.dataset.p0Armed = '1';
      btn.click();
    }
  });
  cancel.addEventListener('click', function () { closeOverlay('p0-delete-overlay'); });
  actions.append(go, cancel);
  sheet.append(h, p, lab, actions);
  ov.appendChild(sheet);
  ov.classList.remove('hidden');
}

function ensureHomeCheckin() {
  const home = document.getElementById('client-home');
  if (!home || document.getElementById('p0-home-checkin')) return;
  const box = document.createElement('div');
  box.id = 'p0-home-checkin';
  const h = document.createElement('h3');
  h.textContent = t('sleep') + ' · ' + t('stress');
  const sleepLbl = document.createElement('label');
  sleepLbl.className = 'field-label';
  sleepLbl.textContent = t('hours');
  const sleep = document.createElement('input');
  sleep.type = 'number';
  sleep.min = '0';
  sleep.max = '16';
  sleep.step = '0.5';
  sleep.id = 'p0-sleep-hours';
  sleep.className = 'p0-num';
  sleep.setAttribute('dir', 'ltr');
  const stressLbl = document.createElement('p');
  stressLbl.className = 'p0-hint';
  stressLbl.textContent = t('stress') + ' (0–10)';
  const stressVal = document.createElement('div');
  stressVal.id = 'p0-stress-value';
  stressVal.className = 'p0-num';
  const saved = readJson(CHECKIN_KEY, {});
  const today = saved[todayStamp()] || {};
  if (today.sleep != null) sleep.value = today.sleep;
  let stress = today.stress != null ? today.stress : null;
  stressVal.textContent = stress == null ? '—' : String(stress);
  const scale = scaleButtons(10, stress, function (n) { stress = n; stressVal.textContent = String(n); });
  const save = document.createElement('button');
  save.type = 'button';
  save.textContent = t('saveCheckin');
  const msg = document.createElement('p');
  msg.className = 'p0-hint';
  save.addEventListener('click', function () {
    const all = readJson(CHECKIN_KEY, {});
    all[todayStamp()] = { sleep: Number(sleep.value) || 0, stress: stress == null ? 0 : stress, at: new Date().toISOString() };
    writeJson(CHECKIN_KEY, all);
    const user = currentUser();
    const db = dbOrNull();
    if (user && user.email && db) {
      setDoc(doc(db, 'progress', user.email.toLowerCase()), { dailyCheckin: all[todayStamp()] }, { merge: true }).catch(function () {});
    }
    msg.textContent = t('checkinSaved');
  });
  box.append(h, sleepLbl, sleep, stressLbl, scale, stressVal, save, msg);
  const cards = document.getElementById('home-cards');
  if (cards && cards.parentNode) cards.parentNode.insertBefore(box, cards.nextSibling);
  else home.appendChild(box);
}

function techniqueSteps(exercise) {
  const langKey = lang();
  const how = exercise && exercise.howTo ? (exercise.howTo[langKey] || exercise.howTo.en || exercise.howTo.ar || '') : '';
  const cues = exercise && exercise.cues ? (typeof exercise.cues === 'string' ? exercise.cues : (exercise.cues[langKey] || exercise.cues.en || '')) : '';
  const raw = [how, cues].filter(Boolean).join('. ');
  const parts = raw.split(/[\n.]+/).map(function (s) { return s.trim(); }).filter(Boolean);
  const fallback = [t('tech1'), t('tech2'), t('tech3'), t('tech4'), t('tech5')];
  const out = parts.slice(0, 5);
  while (out.length < 3) out.push(fallback[out.length]);
  return out.slice(0, 5);
}

function enhanceExerciseCards() {
  document.querySelectorAll('#client-sections li.exc-card, #client-rehab-phases li.exc-card').forEach(function (item) {
    if (item.dataset.p0Ready) return;
    item.dataset.p0Ready = '1';
    const name = (item.querySelector('.exc-name') || {}).textContent || '';
    const tech = document.createElement('div');
    tech.className = 'p0-tech';
    const title = document.createElement('strong');
    title.textContent = t('techTitle');
    const ol = document.createElement('ol');
    techniqueSteps({ howTo: { ar: '', en: '' } }).forEach(function (step) {
      const li = document.createElement('li');
      li.textContent = step;
      ol.appendChild(li);
    });
    tech.append(title, ol);
    item.appendChild(tech);

    if (!item.closest('#client-sections')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'secondary p0-one-tap';
    btn.textContent = t('oneTap');
    btn.addEventListener('click', function (event) {
      event.stopPropagation();
      const key = item.dataset.key || name;
      const store = readJson(LOG_KEY, {});
      const day = todayStamp();
      store[day] = store[day] || {};
      if (store[day][key] && store[day][key].done) {
        toast(t('logged'));
        return;
      }
      const prevDone = item.classList.contains('done');
      store[day][key] = { done: true, at: Date.now() };
      writeJson(LOG_KEY, store);
      item.classList.add('done');
      const beads = item.querySelectorAll('.bead');
      beads.forEach(function (bead) { bead.classList.add('on'); });
      toast(t('logged'), function () {
        store[day][key] = { done: false };
        writeJson(LOG_KEY, store);
        item.classList.toggle('done', prevDone);
        if (!prevDone) beads.forEach(function (bead) { bead.classList.remove('on'); });
      });
      showRpePicker(key);
    });
    item.appendChild(btn);
  });
}

function showRpePicker(key) {
  const ov = overlay('p0-rpe-overlay');
  ov.innerHTML = '';
  const sheet = document.createElement('div');
  sheet.className = 'p0-sheet';
  const h = document.createElement('h2');
  h.textContent = t('rpeTitle');
  const p = document.createElement('p');
  p.textContent = t('rpeHint');
  let chosen = null;
  const val = document.createElement('div');
  val.className = 'p0-rpe-val p0-num';
  val.textContent = '—';
  const scale = document.createElement('div');
  scale.className = 'p0-scale';
  for (let i = 1; i <= 10; i++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'p0-num';
    b.textContent = String(i);
    b.addEventListener('click', function () {
      chosen = i;
      val.textContent = String(i);
      scale.querySelectorAll('button').forEach(function (x) { x.classList.remove('on'); });
      b.classList.add('on');
    });
    scale.appendChild(b);
  }
  const actions = document.createElement('div');
  actions.className = 'p0-actions';
  const save = document.createElement('button');
  save.type = 'button';
  save.textContent = t('save');
  const skip = document.createElement('button');
  skip.type = 'button';
  skip.className = 'secondary';
  skip.textContent = t('cancel');
  save.addEventListener('click', function () {
    if (chosen != null) {
      const all = readJson(RPE_KEY, {});
      all[todayStamp()] = all[todayStamp()] || {};
      all[todayStamp()][key || 'session'] = chosen;
      writeJson(RPE_KEY, all);
    }
    closeOverlay('p0-rpe-overlay');
  });
  skip.addEventListener('click', function () { closeOverlay('p0-rpe-overlay'); });
  actions.append(save, skip);
  sheet.append(h, p, scale, val, actions);
  ov.appendChild(sheet);
  ov.classList.remove('hidden');
}

function ensureRehabPain() {
  const rehab = document.getElementById('client-rehab');
  if (!rehab || document.getElementById('p0-rehab-pain')) return;
  const box = document.createElement('div');
  box.id = 'p0-rehab-pain';
  const h = document.createElement('h3');
  h.textContent = t('painTitle');
  const val = document.createElement('div');
  val.className = 'p0-pain-val p0-num';
  const saved = readJson(REHAB_PAIN_KEY, {});
  let pain = saved[todayStamp()] != null ? saved[todayStamp()] : null;
  val.textContent = pain == null ? '— / 10' : pain + ' / 10';
  const hint = document.createElement('p');
  hint.className = 'p0-hint hidden';
  hint.id = 'p0-rehab-pain-hint';
  const open = document.createElement('button');
  open.type = 'button';
  open.className = 'secondary hidden';
  open.id = 'p0-rehab-open-injury';
  open.textContent = t('openInjury');
  open.addEventListener('click', function () {
    const btn = document.getElementById('report-injury-btn');
    if (btn) btn.click();
  });
  function paintHigh() {
    const high = pain != null && pain >= 7;
    hint.textContent = t('painHigh');
    hint.classList.toggle('hidden', !high);
    open.classList.toggle('hidden', !high);
    if (high) markInjuryActive({ pain: pain, source: 'rehab' });
  }
  const scale = scaleButtons(10, pain, function (n) {
    pain = n;
    val.textContent = n + ' / 10';
    const all = readJson(REHAB_PAIN_KEY, {});
    all[todayStamp()] = n;
    writeJson(REHAB_PAIN_KEY, all);
    paintHigh();
  });
  box.append(h, scale, val, hint, open);
  rehab.insertBefore(box, rehab.firstChild);
  paintHigh();
}

function isTimedExercise() {
  const chips = document.getElementById('focus-chips');
  const text = ((chips && chips.textContent) || '') + ' ' + ((document.getElementById('focus-name') || {}).textContent || '');
  return /(\d+\s*(s|sec|min|ث|د)|hiit|circuit|tabata|امراب|إيقاع)/i.test(text);
}

function ensureHybridPlayer() {
  const focus = document.getElementById('focus-mode');
  if (!focus || document.getElementById('p0-player-bar')) return;
  const body = document.getElementById('focus-body');
  const bar = document.createElement('div');
  bar.id = 'p0-player-bar';
  bar.className = 'p0-player-bar';
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'secondary p0-view-toggle';
  toggle.id = 'p0-view-toggle';
  bar.appendChild(toggle);

  const rest = document.createElement('div');
  rest.id = 'p0-mini-rest';
  rest.className = 'p0-mini-rest';
  rest.innerHTML = '<span></span><b class="p0-timer p0-num">00:00</b>';
  rest.querySelector('span').textContent = t('restMini');

  const timer = document.createElement('div');
  timer.className = 'p0-focus-timer';
  timer.id = 'p0-focus-timer';
  timer.innerHTML = '<b class="p0-timer p0-num">00:00</b><small></small>';

  const music = document.createElement('div');
  music.className = 'p0-music-bar';
  music.id = 'p0-music-bar';
  const label = document.createElement('span');
  label.textContent = t('music');
  const spotify = document.createElement('a');
  spotify.href = 'https://open.spotify.com/';
  spotify.target = '_blank';
  spotify.rel = 'noopener noreferrer';
  spotify.innerHTML = '<img src="adam-icons/music.webp" alt="">';
  spotify.appendChild(document.createTextNode(t('spotify')));
  const yt = document.createElement('a');
  yt.href = 'https://music.youtube.com/';
  yt.target = '_blank';
  yt.rel = 'noopener noreferrer';
  yt.innerHTML = '<img src="adam-icons/music.webp" alt="">';
  yt.appendChild(document.createTextNode(t('ytmusic')));
  music.append(label, spotify, yt);

  if (body) {
    body.insertBefore(bar, body.firstChild);
    body.insertBefore(rest, document.getElementById('focus-rest'));
    body.insertBefore(timer, document.getElementById('focus-after'));
    body.appendChild(music);
  }

  let view = 'table';
  function applyView() {
    focus.classList.toggle('p0-view-table', view === 'table');
    focus.classList.toggle('p0-view-timer', view === 'timer');
    toggle.textContent = view === 'table' ? t('viewTimer') : t('viewTable');
    const logBox = document.getElementById('focus-log-box');
    const logToggle = document.getElementById('focus-log-toggle');
    if (view === 'table' && logBox) {
      logBox.classList.remove('hidden');
      if (logToggle) logToggle.classList.add('hidden');
      try {
        if (typeof window.ADAM_P0.renderFocusLog === 'function') window.ADAM_P0.renderFocusLog();
      } catch (e) { /* الجدول يتملى من وضع التمرين الحقيقي */ }
      if (!logBox.children.length) {
        logBox.innerHTML = '';
        for (let i = 1; i <= 4; i++) {
          const row = document.createElement('div');
          row.className = 'per-set-row';
          row.innerHTML = '<span class="per-set-label p0-num">' + i + '</span><input class="p0-num" dir="ltr" placeholder="kg"><input class="p0-num" dir="ltr" placeholder="reps">';
          logBox.appendChild(row);
        }
      }
    } else if (logToggle) {
      logToggle.classList.remove('hidden');
    }
  }
  toggle.addEventListener('click', function () {
    view = view === 'table' ? 'timer' : 'table';
    applyView();
  });

  let seconds = 0;
  let tick = null;
  function paintTimer() {
    const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
    const ss = String(seconds % 60).padStart(2, '0');
    const text = mm + ':' + ss;
    timer.querySelector('b').textContent = text;
    rest.querySelector('b').textContent = text;
  }
  function startTick() {
    if (tick) return;
    tick = setInterval(function () { seconds += 1; paintTimer(); }, 1000);
  }
  const observer = new MutationObserver(function () {
    if (focus.classList.contains('hidden')) {
      clearInterval(tick); tick = null; seconds = 0; paintTimer();
      return;
    }
    view = isTimedExercise() ? 'timer' : 'table';
    applyView();
    startTick();
    const name = document.getElementById('focus-name');
    if (name && !document.getElementById('p0-focus-tech')) {
      const tech = document.createElement('div');
      tech.id = 'p0-focus-tech';
      tech.className = 'p0-tech';
      name.insertAdjacentElement('afterend', tech);
    }
    const tech = document.getElementById('p0-focus-tech');
    if (tech) {
      tech.innerHTML = '';
      const title = document.createElement('strong');
      title.textContent = t('techTitle');
      const ol = document.createElement('ol');
      techniqueSteps({}).forEach(function (step) {
        const li = document.createElement('li');
        li.textContent = step;
        ol.appendChild(li);
      });
      tech.append(title, ol);
    }
  });
  observer.observe(focus, { attributes: true, attributeFilter: ['class'] });
  applyView();
}

function ensureCoachHelpers() {
  const training = document.getElementById('training-panel');
  if (training && !document.getElementById('p0-ppl-box')) {
    const box = document.createElement('div');
    box.id = 'p0-ppl-box';
    const h = document.createElement('h3');
    h.textContent = t('pplTitle');
    const hint = document.createElement('p');
    hint.className = 'p0-hint';
    hint.textContent = t('pplHint');
    const row = document.createElement('div');
    row.className = 'p0-row';
    [['tpl_ppl_push', 'pplPush'], ['tpl_ppl_pull', 'pplPull'], ['tpl_ppl_legs', 'pplLegs']].forEach(function (pair) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'secondary';
      b.textContent = t(pair[1]);
      b.addEventListener('click', function () {
        const pick = document.getElementById('sport-template-pick');
        const apply = document.getElementById('apply-sport-template');
        if (!pick) return;
        pick.value = pair[0];
        pick.dispatchEvent(new Event('change'));
        if (apply) apply.click();
      });
      row.appendChild(b);
    });
    box.append(h, hint, row);
    const tplBox = training.querySelector('.template-box');
    if (tplBox) tplBox.appendChild(box);
    else training.appendChild(box);
  }

  const nutrition = document.getElementById('nutrition-panel');
  if (nutrition && !document.getElementById('p0-meal-copy')) {
    const box = document.createElement('div');
    box.id = 'p0-meal-copy';
    const h = document.createElement('h3');
    h.textContent = t('copyTitle');
    const hint = document.createElement('p');
    hint.className = 'p0-hint';
    hint.textContent = t('copyHint');
    const input = document.createElement('input');
    input.type = 'email';
    input.id = 'p0-meal-copy-email';
    input.placeholder = t('copyEmail');
    input.setAttribute('dir', 'ltr');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'secondary';
    btn.textContent = t('copyBtn');
    const msg = document.createElement('p');
    msg.className = 'p0-hint';
    btn.addEventListener('click', async function () {
      const email = (input.value || '').trim().toLowerCase();
      if (!email) { msg.textContent = t('copyNeed'); return; }
      const meals = document.getElementById('nut-meals');
      const snapshot = {
        copiedAt: new Date().toISOString(),
        to: email,
        html: meals ? meals.innerText.slice(0, 4000) : '',
        independent: true
      };
      const copies = readJson('adam_meal_copies_v1', []);
      copies.push(snapshot);
      writeJson('adam_meal_copies_v1', copies.slice(-20));
      const user = currentUser();
      const db = dbOrNull();
      if (user && db) {
        try {
          await addDoc(collection(db, 'nutritionCopies'), snapshot);
          msg.textContent = t('saved');
          return;
        } catch (e) { /* keep local independent copy */ }
      }
      msg.textContent = t('copyLocal');
    });
    box.append(h, hint, input, btn, msg);
    nutrition.appendChild(box);
  }

  const clients = document.getElementById('clients-screen');
  if (clients && !document.getElementById('p0-coach-queue')) {
    const box = document.createElement('div');
    box.id = 'p0-coach-queue';
    const h = document.createElement('h3');
    h.textContent = t('queueTitle');
    const list = document.createElement('div');
    list.id = 'p0-coach-queue-list';
    box.append(h, list);
    const tiles = document.getElementById('coach-tiles');
    if (tiles && tiles.parentNode) tiles.parentNode.insertBefore(box, tiles.nextSibling);
    else clients.appendChild(box);
    refreshCoachQueue();
  }
}

async function refreshCoachQueue() {
  const list = document.getElementById('p0-coach-queue-list');
  if (!list) return;
  list.innerHTML = '';
  const items = [];
  const localInjury = readJson(INJURY_KEY, null);
  if (localInjury && localInjury.active) {
    items.push({ kind: 'injury', text: t('queueInjury') + ' · ' + (localInjury.pain != null ? localInjury.pain + '/10' : '') });
  }
  const db = dbOrNull();
  const user = currentUser();
  if (db && user && user.email) {
    try {
      const inj = await getDocs(query(collection(db, 'injuryReports'), where('staff', 'array-contains', user.email.toLowerCase())));
      inj.forEach(function (d) {
        const row = d.data() || {};
        items.push({ kind: 'injury', text: (row.clientName || row.clientEmail || '') + ' · ' + t('queueInjury') });
      });
    } catch (e) { /* queue stays usable offline */ }
  }
  if (!items.length) {
    const empty = document.createElement('p');
    empty.className = 'p0-hint';
    empty.textContent = t('queueEmpty');
    list.appendChild(empty);
    return;
  }
  items.slice(0, 12).forEach(function (item) {
    const row = document.createElement('div');
    row.className = 'p0-queue-item';
    row.textContent = item.text;
    list.appendChild(row);
  });
}

function wireGates() {
  document.addEventListener('click', function (event) {
    const start = event.target.closest('#start-session-btn, #fx-quick-min, #fx-mini-go');
    if (start && !hasConsent()) {
      event.preventDefault();
      event.stopImmediatePropagation();
      requireConsent(function () { start.click(); });
      return;
    }
    const rehabTab = event.target.closest('#ctab-rehab, [data-mode="rehab"]');
    if (rehabTab && !hasConsent()) {
      event.preventDefault();
      event.stopImmediatePropagation();
      requireConsent(function () { rehabTab.click(); });
    }
  }, true);

  document.addEventListener('click', function (event) {
    const del = event.target.closest('#delete-account-btn, #client-account-delete');
    if (!del) return;
    if (del.dataset.p0Armed === '1') {
      del.dataset.p0Armed = '';
      return;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
    showDeleteGate();
  }, true);

  const injurySubmit = document.getElementById('injury-submit-btn');
  if (injurySubmit) {
    injurySubmit.addEventListener('click', function () {
      markInjuryActive(injuryPayload());
    });
  }
}

function watchDom() {
  const obs = new MutationObserver(function () {
    ensureInjuryExtra();
    ensureProfileSafety();
    ensureHomeCheckin();
    ensureRehabPain();
    ensureHybridPlayer();
    ensureCoachHelpers();
    enhanceExerciseCards();
    hideBlockedDom();
    paintInjuryStatus();
  });
  obs.observe(document.body, { childList: true, subtree: true });
}

function visibleScreens() {
  return Array.prototype.filter.call(document.querySelectorAll('[id$="-screen"]'), function (el) {
    if (el.classList.contains('hidden')) return false;
    const s = getComputedStyle(el);
    return s.display !== 'none' && s.visibility !== 'hidden';
  }).map(function (el) { return el.id; });
}

function dropInjected() {
  ['p0-profile-safety', 'p0-account-extra', 'p0-home-checkin', 'p0-rehab-pain', 'p0-player-bar', 'p0-mini-rest', 'p0-focus-timer', 'p0-music-bar', 'p0-focus-tech', 'p0-ppl-box', 'p0-meal-copy', 'p0-coach-queue'].forEach(function (id) {
    const el = document.getElementById(id);
    if (el) el.remove();
  });
  document.querySelectorAll('li.exc-card[data-p0-ready]').forEach(function (item) {
    item.querySelectorAll('.p0-tech, .p0-one-tap').forEach(function (n) { n.remove(); });
    delete item.dataset.p0Ready;
  });
}

function paintInjected() {
  ensureInjuryExtra();
  ensureProfileSafety();
  ensureHomeCheckin();
  ensureRehabPain();
  ensureHybridPlayer();
  ensureCoachHelpers();
  enhanceExerciseCards();
  hideBlockedDom();
  paintInjuryStatus();
  paintConsentState();
}

function boot() {
  paintInjected();
  wireGates();
  watchDom();
  const langBtn = document.getElementById('lang-btn');
  if (langBtn) {
    langBtn.addEventListener('click', function () {
      setTimeout(function () { dropInjected(); paintInjected(); }, 80);
    });
  }
}

window.ADAM_P0 = {
  hasConsent: hasConsent,
  saveConsent: saveConsent,
  showConsent: showConsent,
  showReportBlock: showReportBlock,
  showBlockConfirm: showBlockConfirm,
  showDeleteGate: showDeleteGate,
  showRpePicker: showRpePicker,
  injuryPayload: injuryPayload,
  markInjuryActive: markInjuryActive,
  injuryActive: injuryActive,
  isBlocked: isBlocked,
  setBlocked: setBlocked,
  visibleScreens: visibleScreens,
  refreshCoachQueue: refreshCoachQueue,
  t: t
};

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
