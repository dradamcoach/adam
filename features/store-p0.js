/*
 * أساسيات المتجر (تصميم C): البلاغ والحظر في المجتمع، إقرار السلامة،
 * توسيع بلاغ الإصابة، وبوابة تأكيد حذف الحساب.
 */
import {
  L, el, btn, lsGet, lsSet, toast, openOverlay, closeOverlay, painRow,
  fsAdd, fsMerge, userEmail, todayStamp, onLang, whenReady
} from './c-kit.js?v=1';

const SAFETY_KEY = 'adam-safety-ack-v1';
const BLOCK_KEY = 'adam-community-blocked-v1';
const INJURY_KEY = 'adam-injury-active-v1';
const INJURY_EXTRA_KEY = 'adam-injury-extra-v1';

export function safetyAcked() {
  const v = lsGet(SAFETY_KEY, null);
  return !!(v && v.on);
}
export function injuryActive() {
  const v = lsGet(INJURY_KEY, null);
  return !!(v && v.on);
}
function blockedList() { return lsGet(BLOCK_KEY, []) || []; }
function isBlocked(email) {
  const e = String(email || '').toLowerCase();
  return !!e && blockedList().indexOf(e) !== -1;
}
function setBlocked(email, on) {
  const e = String(email || '').toLowerCase();
  if (!e) return;
  let list = blockedList().filter(function (x) { return x !== e; });
  if (on) list.push(e);
  lsSet(BLOCK_KEY, list);
  applyCommunityHide();
}

function applyCommunityHide() {
  document.querySelectorAll('[data-soc-owner], [data-owner], .soc-story, .sv-head, .eng-row').forEach(function (node) {
    const owner = (node.getAttribute('data-soc-owner') || node.getAttribute('data-owner') || '').toLowerCase();
    if (owner && isBlocked(owner)) node.classList.add('cplus-hidden-block');
  });
}

function saveSafety(on) {
  const payload = { on: !!on, at: new Date().toISOString(), v: 1 };
  lsSet(SAFETY_KEY, payload);
  const email = userEmail();
  if (email) fsMerge('clients', email, { safetyAck: payload });
}

export function openSafety(opts) {
  const next = opts && opts.next;
  const ui = openOverlay({ label: L('إقرار السلامة', 'Safety acknowledgement') });
  const hero = el('img', 'cplus-hero');
  hero.src = 'adam-icons/training.webp';
  hero.alt = '';
  ui.inner.appendChild(hero);
  ui.inner.appendChild(el('h2', '', L('إقرار السلامة', 'Safety acknowledgement')));
  ui.inner.appendChild(el('p', 'cplus-lead', L(
    'قبل بدء التمرين أو التأهيل، أكّد أنك تفهم حدود ADAM: الإرشاد الرياضي ليس تشخيصًا طبيًا، وتتوقف فورًا عند ألم حاد أو دوخة أو ضيق نفس.',
    'Before you start a workout or rehab, confirm you understand ADAM limits: fitness guidance is not a medical diagnosis, and you stop at once for sharp pain, dizziness, or shortness of breath.'
  )));
  const card = el('div', 'cplus-card');
  [
    L('أتدرّب بما يناسب حالتي الصحية الحالية.', 'I will train within my current health.'),
    L('إذا ظهر ألم حاد أو تورم أو تنميل أتوقف وأبلّغ فريقي.', 'If sharp pain, swelling, or numbness appears I will stop and tell my team.'),
    L('يمكنني سحب هذا الإقرار من الملف الشخصي في أي وقت.', 'I can withdraw this acknowledgement from Profile at any time.')
  ].forEach(function (line) { card.appendChild(el('p', 'cplus-hint', '• ' + line)); });
  ui.inner.appendChild(card);
  const agree = el('label', 'cplus-check');
  const box = document.createElement('input');
  box.type = 'checkbox';
  agree.appendChild(box);
  agree.appendChild(el('span', '', L('أقرّ بأنني قرأت وفهمت تعليمات السلامة.', 'I acknowledge that I have read and understood the safety notes.')));
  ui.inner.appendChild(agree);
  const go = btn('cplus-main', L('أوافق وأتابع', 'Agree and continue'), function () {
    if (!box.checked) { toast(L('علّم خانة الإقرار أولًا.', 'Tick the acknowledgement first.')); return; }
    saveSafety(true);
    closeOverlay();
    if (typeof next === 'function') next();
  });
  go.disabled = true;
  box.addEventListener('change', function () { go.disabled = !box.checked; });
  ui.inner.appendChild(go);
}

export function requireSafety(next) {
  if (safetyAcked()) { if (typeof next === 'function') next(); return true; }
  openSafety({ next: next });
  return false;
}

function revokeSafety() {
  saveSafety(false);
  toast(L('سُحب إقرار السلامة. سيُطلب منك مجددًا قبل التمرين.', 'Safety acknowledgement withdrawn. It will be asked again before training.'));
  paintProfileSafety();
}

function paintProfileSafety() {
  const host = document.getElementById('client-profile-screen');
  if (!host) return;
  let row = document.getElementById('cplus-safety-profile');
  if (!row) {
    row = el('div', 'cplus-card');
    row.id = 'cplus-safety-profile';
    const save = document.getElementById('cp-save-btn');
    if (save && save.parentNode) save.parentNode.insertBefore(row, save);
    else host.appendChild(row);
  }
  row.innerHTML = '';
  row.appendChild(el('b', '', L('إقرار السلامة', 'Safety acknowledgement')));
  row.appendChild(el('p', 'cplus-hint', safetyAcked()
    ? L('الإقرار مفعّل. يمكنك سحبه متى شئت.', 'The acknowledgement is on. You can withdraw it whenever you want.')
    : L('الإقرار غير مفعّل. سيُطلب قبل بدء التمرين أو التأهيل.', 'The acknowledgement is off. It will be asked before workout or rehab.')));
  if (safetyAcked()) row.appendChild(btn('cplus-sec', L('سحب إقرار السلامة', 'Withdraw safety acknowledgement'), revokeSafety));
  else row.appendChild(btn('cplus-main', L('فتح إقرار السلامة', 'Open safety acknowledgement'), function () { openSafety(); }));
}

function extraState() {
  return lsGet(INJURY_EXTRA_KEY, { pain: 0, onset: todayStamp(), specialist: '' });
}
function saveExtra(patch) {
  lsSet(INJURY_EXTRA_KEY, Object.assign(extraState(), patch || {}));
}

function injectInjuryFields() {
  const screen = document.getElementById('injury-screen');
  if (!screen) return;
  let box = document.getElementById('cplus-injury-extra');
  if (!box) {
    box = el('div', 'cplus-inject');
    box.id = 'cplus-injury-extra';
    screen.appendChild(box);
  }
  const st = extraState();
  box.innerHTML = '';
  box.appendChild(el('label', 'field-label', L('شدة الألم من 0 إلى 10', 'Pain from 0 to 10')));
  box.appendChild(painRow(st.pain, function (n) { saveExtra({ pain: n }); }));
  box.appendChild(el('label', 'field-label', L('تاريخ بداية الألم', 'Onset date')));
  const date = document.createElement('input');
  date.type = 'date';
  date.value = st.onset || todayStamp();
  date.addEventListener('change', function () { saveExtra({ onset: date.value }); });
  box.appendChild(date);
  box.appendChild(el('label', 'field-label', L('ملاحظات للأخصائي', 'Notes for the specialist')));
  const notes = document.createElement('textarea');
  notes.rows = 3;
  notes.placeholder = L('اكتب ما تريد أن يعرفه الأخصائي. هذه الملاحظات خاصة.', 'Write what the specialist should know. These notes stay private.');
  notes.value = st.specialist || '';
  notes.addEventListener('input', function () { saveExtra({ specialist: notes.value }); });
  box.appendChild(notes);
  const scan = document.querySelector('#injury-scan-label span');
  if (scan) scan.textContent = L('ارفع أشعة أو صورة (اختياري)', 'Upload a scan or photo (optional)');
  document.querySelectorAll('#injury-screen, #injury-files-box, #cplus-injury-extra').forEach(function (root) {
    root.querySelectorAll('span, button, label, p').forEach(function (n) {
      const tx = (n.textContent || '').trim();
      if (tx === 'Upload scans, lab results or reports (photos or PDF)') {
        n.textContent = L('ارفع أشعة أو تحاليل أو تقارير (صور أو PDF)', 'Upload scans, lab results or reports (photos or PDF)');
      }
    });
  });
  const filesBox = document.getElementById('injury-files-box');
  if (filesBox) {
    filesBox.querySelectorAll('*').forEach(function (n) {
      if (n.childNodes.length === 1 && n.childNodes[0].nodeType === 3) {
        const tx = n.textContent.trim();
        if (/Upload scans/i.test(tx)) n.textContent = L('ارفع أشعة أو تحاليل أو تقارير (صور أو PDF)', tx);
      }
    });
  }
  const hint = document.getElementById('cplus-scan-hint') || el('p', 'cplus-hint');
  hint.id = 'cplus-scan-hint';
  hint.textContent = L('الصورة تبقى مع بلاغك ليراجعها فريقك. لا ترفع صورًا لا تخص الإصابة.', 'The photo stays with your report for your team to review. Upload only images related to the injury.');
  if (!hint.parentNode) box.appendChild(hint);
}

function markInjuryActive() {
  const extra = extraState();
  lsSet(INJURY_KEY, { on: true, at: new Date().toISOString(), pain: extra.pain, onset: extra.onset });
  const email = userEmail();
  if (email) {
    fsAdd('injuryReports', {
      clientEmail: email,
      pain: extra.pain,
      onsetDate: extra.onset,
      specialistNotes: extra.specialist || '',
      status: 'requested',
      createdAt: new Date().toISOString(),
      source: 'design-c-plus'
    });
    fsMerge('clients', email, { injuryActive: true, injuryPain: extra.pain, overloadPaused: true });
  }
  paintOverloadBanner();
}

function paintOverloadBanner() {
  const train = document.getElementById('client-training');
  if (!train) return;
  let ban = document.getElementById('cplus-overload-banner');
  if (!injuryActive()) { if (ban) ban.remove(); return; }
  if (!ban) {
    ban = el('div', 'cplus-card');
    ban.id = 'cplus-overload-banner';
    train.insertBefore(ban, train.firstChild);
  }
  ban.innerHTML = '';
  ban.appendChild(el('b', '', L('زيادة الأوزان متوقفة', 'Weight increases are paused')));
  ban.appendChild(el('p', 'cplus-hint', L(
    'يوجد بلاغ إصابة نشط، لذلك لن يُقترح رفع الحمل حتى يُغلق البلاغ.',
    'An injury report is active, so load increases stay paused until the report is closed.'
  )));
  ban.appendChild(btn('cplus-sec', L('إنهاء إيقاف زيادة الأوزان', 'End the weight-increase pause'), function () {
    lsSet(INJURY_KEY, { on: false });
    const email = userEmail();
    if (email) fsMerge('clients', email, { injuryActive: false, overloadPaused: false });
    paintOverloadBanner();
  }));
}

function openCommunitySafety(about, story) {
  const ui = openOverlay({ label: L('البلاغ والحظر', 'Report and block') });
  ui.inner.appendChild(el('h2', '', L('البلاغ والحظر', 'Report and block')));
  ui.inner.appendChild(el('p', 'cplus-lead', L('اختر السبب. يُخفى المحتوى عندك فورًا، ويصل البلاغ إلى إدارة ADAM.', 'Pick a reason. The content hides for you at once, and the report goes to ADAM admins.')));
  const reasons = [
    ['abuse', L('إساءة أو تحرّش', 'Abuse or harassment')],
    ['spam', L('رسائل مزعجة', 'Spam')],
    ['photo', L('صورة غير لائقة', 'Inappropriate photo')],
    ['fake', L('حساب غير حقيقي', 'Fake account')],
    ['other', L('سبب آخر', 'Other')]
  ];
  let picked = 'other';
  const pills = el('div', 'cplus-pills');
  reasons.forEach(function (r, i) {
    const p = btn('cplus-pill' + (i === 4 ? ' on' : ''), r[1], function () {
      picked = r[0];
      pills.querySelectorAll('.cplus-pill').forEach(function (x) { x.classList.remove('on'); });
      p.classList.add('on');
    });
    pills.appendChild(p);
  });
  ui.inner.appendChild(pills);
  const details = document.createElement('textarea');
  details.rows = 3;
  details.placeholder = L('تفاصيل اختيارية', 'Optional details');
  ui.inner.appendChild(details);
  ui.inner.appendChild(btn('cplus-main', L('إرسال البلاغ وإخفاء المحتوى', 'Send report and hide content'), async function () {
    const email = userEmail();
    await fsAdd('reports', {
      from: email || 'local',
      about: about || '',
      story: story || '',
      reason: picked,
      details: String(details.value || '').slice(0, 1000),
      createdAt: new Date().toISOString(),
      status: 'new'
    });
    if (about) setBlocked(about, true);
    toast(L('وصل البلاغ، وأُخفي المحتوى على هذا الجهاز.', 'Report sent, and the content is hidden on this device.'));
    closeOverlay();
  }));
  if (about) {
    ui.inner.appendChild(btn('cplus-danger', isBlocked(about) ? L('إلغاء الحظر', 'Unblock') : L('حظر هذا الحساب', 'Block this account'), function () {
      setBlocked(about, !isBlocked(about));
      toast(isBlocked(about) ? L('تم الحظر وإخفاء المحتوى.', 'Blocked and hidden.') : L('أُلغي الحظر.', 'Unblocked.'));
      closeOverlay();
    }));
  }
}

function enhanceChatReport() {
  const more = document.getElementById('chat-more-btn');
  if (!more || more.dataset.cplusBound) return;
  more.dataset.cplusBound = '1';
}

function injectChatCommunityBtn() {
  const head = document.querySelector('#chat-screen .chat-head, #chat-screen');
  if (!head || document.getElementById('cplus-chat-safety')) return;
  const b = btn('cplus-sec', L('البلاغ والحظر', 'Report and block'), function () {
    openCommunitySafety('', '');
  });
  b.id = 'cplus-chat-safety';
  const more = document.getElementById('chat-more-btn');
  if (more && more.parentNode) more.parentNode.appendChild(b);
}

function injectCommunityButtons() {
  document.querySelectorAll('.sv-report').forEach(function (rep) {
    if (rep.dataset.cplusBound) return;
    rep.dataset.cplusBound = '1';
    const block = btn('cplus-sec', L('البلاغ والحظر', 'Report and block'), function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      const owner = (document.querySelector('#story-view [data-owner], #story-view .sv-head') || {}).getAttribute
        ? (document.querySelector('#story-view [data-owner]') || {}).getAttribute('data-owner')
        : '';
      openCommunitySafety(owner || '', '');
    });
    if (rep.parentNode) rep.parentNode.appendChild(block);
  });
}

function gateAccountDelete() {
  ['delete-account-btn', 'client-account-delete'].forEach(function (id) {
    const b = document.getElementById(id);
    if (!b || b.dataset.cplusGate) return;
    b.dataset.cplusGate = '1';
    b.addEventListener('click', function (ev) {
      if (b.dataset.cplusAllow === '1') { b.dataset.cplusAllow = '0'; return; }
      ev.preventDefault();
      ev.stopImmediatePropagation();
      const ui = openOverlay({ label: L('حذف الحساب', 'Delete account') });
      ui.inner.appendChild(el('h2', '', L('حذف الحساب', 'Delete account')));
      ui.inner.appendChild(el('p', 'cplus-lead', L(
        'هذا حذف نهائي. ستُمسح بياناتك ولن يمكن استرجاعها. الخطوة التالية تطلب كتابة بريدك للتأكيد.',
        'This deletion is permanent. Your data will be erased and cannot be restored. The next step asks you to type your email to confirm.'
      )));
      const card = el('div', 'cplus-card');
      card.appendChild(el('p', 'cplus-hint', L('لن يكتمل الحذف في هذه الشاشة. التأكيد يتم بعد كتابة البريد فقط.', 'Deletion does not finish on this screen. It completes only after the email is typed.')));
      ui.inner.appendChild(card);
      ui.inner.appendChild(btn('cplus-danger', L('أفهم أن الحذف نهائي — متابعة', 'I understand this is permanent — continue'), function () {
        closeOverlay();
        const target = document.getElementById('delete-account-btn');
        if (target) {
          target.dataset.cplusAllow = '1';
          target.click();
        }
      }));
      ui.inner.appendChild(btn('cplus-sec', L('إلغاء', 'Cancel'), closeOverlay));
    }, true);
  });
}

function interceptWorkoutStart() {
  document.addEventListener('click', function (ev) {
    const node = ev.target && ev.target.closest ? ev.target : (ev.target && ev.target.parentElement);
    const t = node && node.closest ? node.closest('#focus-set-done, .home-card.hc-train, #pick-session-btn, [data-mode="training"], [data-mode="rehab"], #ctab-training, #ctab-rehab') : null;
    if (!t) return;
    if (safetyAcked()) return;
    const startish = t.classList.contains('hc-train') || t.id === 'focus-set-done' || t.id === 'pick-session-btn';
    if (!startish && (t.dataset.mode === 'training' || t.dataset.mode === 'rehab' || t.id === 'ctab-training' || t.id === 'ctab-rehab')) {
      /* فتح التبويب مسموح؛ الإقرار يُطلب عند بدء الجلسة */
      return;
    }
    if (!startish) return;
    ev.preventDefault();
    ev.stopImmediatePropagation();
    requireSafety(function () { t.click(); });
  }, true);

  const focus = document.getElementById('focus-mode');
  if (focus) {
    const obs = new MutationObserver(function () {
      if (!focus.classList.contains('hidden') && !safetyAcked()) {
        focus.classList.add('hidden');
        document.body.classList.remove('focus-open');
        requireSafety(function () {
          focus.classList.remove('hidden');
          document.body.classList.add('focus-open');
        });
      }
    });
    obs.observe(focus, { attributes: true, attributeFilter: ['class'] });
  }
}

function hookInjurySubmit() {
  const send = document.getElementById('injury-submit-btn');
  if (send && !send.dataset.cplusBound) {
    send.dataset.cplusBound = '1';
    send.addEventListener('click', function () { setTimeout(markInjuryActive, 400); });
  }
  document.addEventListener('click', function (ev) {
    const node = ev.target && ev.target.closest ? ev.target : (ev.target && ev.target.parentElement);
    const cta = node && node.closest ? node.closest('.inj-cta[data-act="send"]') : null;
    if (cta) setTimeout(markInjuryActive, 500);
  });
}

function paintEntries() {
  paintProfileSafety();
  injectInjuryFields();
  paintOverloadBanner();
  injectChatCommunityBtn();
  injectCommunityButtons();
  applyCommunityHide();

  const profile = document.getElementById('client-profile-screen');
  if (profile && !document.getElementById('cplus-open-delete')) {
    const b = btn('cplus-danger', L('حذف الحساب', 'Delete account'), function () {
      const acc = document.getElementById('client-account-open');
      if (acc) acc.click();
      setTimeout(function () {
        const del = document.getElementById('client-account-delete') || document.getElementById('delete-account-btn');
        if (del) del.click();
      }, 50);
    });
    b.id = 'cplus-open-delete';
    profile.appendChild(b);
  }
  const settings = document.getElementById('client-account-screen');
  if (settings && !document.getElementById('cplus-settings-delete-note')) {
    const note = el('p', 'cplus-hint', L('حذف الحساب يطلب تأكيدًا بأن الحذف نهائي، ثم كتابة البريد.', 'Account deletion asks you to confirm it is permanent, then to type your email.'));
    note.id = 'cplus-settings-delete-note';
    settings.appendChild(note);
  }
}

export function bootStoreP0() {
  gateAccountDelete();
  interceptWorkoutStart();
  hookInjurySubmit();
  paintEntries();
  const tick = setInterval(paintEntries, 1200);
  onLang(function () { paintEntries(); injectInjuryFields(); });
  document.addEventListener('click', function () { setTimeout(paintEntries, 80); });
  window.ADAM_C = window.ADAM_C || {};
  window.ADAM_C.openSafety = openSafety;
  window.ADAM_C.requireSafety = requireSafety;
  window.ADAM_C.openReport = openCommunitySafety;
  window.ADAM_C.injuryActive = injuryActive;
  window.ADAM_C.safetyAcked = safetyAcked;
  return tick;
}

whenReady(function () { /* الإقلاع من c-boot */ });
