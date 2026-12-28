/*
 * مشاركة داخل شات ADAM: بطاقة سياق للاستشارة/الإصابة، ومشاركة تمرين أو وجبة
 * مع مفتاح خصوصية (الملخص فقط، من غير ملاحظات طبية خاصة).
 */
import { L, el, btn, lsGet, lsSet, toast, openOverlay, closeOverlay } from './c-kit.js?v=1';

const THREAD_KEY = 'adam-local-chat-v1';

function threads() {
  return lsGet(THREAD_KEY, {
    family: { id: 'family', nameAr: 'العائلة', nameEn: 'Family', messages: [] },
    friends: { id: 'friends', nameAr: 'الأصدقاء', nameEn: 'Friends', messages: [] },
    team: { id: 'team', nameAr: 'فريقي', nameEn: 'My team', messages: [] }
  });
}
function saveThreads(v) { lsSet(THREAD_KEY, v); }

function paintLocalChat(threadId, context) {
  const all = threads();
  const th = all[threadId] || all.team;
  const ui = openOverlay({ label: L('المحادثة داخل التطبيق', 'In-app chat') });
  ui.inner.appendChild(el('h2', '', L(th.nameAr, th.nameEn)));
  if (context) {
    const card = el('div', 'cplus-share-card');
    card.appendChild(el('b', '', context.title || L('ملخص', 'Summary')));
    card.appendChild(el('small', '', context.summary || ''));
    ui.inner.appendChild(card);
  }
  (th.messages || []).forEach(function (m) {
    const card = el('div', 'cplus-share-card');
    card.appendChild(el('b', '', m.title || L('رسالة', 'Message')));
    card.appendChild(el('small', '', m.body || ''));
    ui.inner.appendChild(card);
  });
  const input = document.createElement('textarea');
  input.rows = 2;
  input.placeholder = L('اكتب رسالة', 'Write a message');
  ui.inner.appendChild(input);
  ui.inner.appendChild(btn('cplus-main', L('إرسال', 'Send'), function () {
    const text = input.value.trim();
    if (!text) return;
    th.messages = (th.messages || []).concat([{ title: L('أنت', 'You'), body: text }]);
    all[th.id] = th;
    saveThreads(all);
    closeOverlay();
    paintLocalChat(threadId, context);
  }));

  const existing = document.getElementById('open-chat-btn');
  if (existing) {
    ui.inner.appendChild(btn('cplus-sec', L('فتح شات الفريق الحالي', 'Open the current team chat'), function () {
      closeOverlay();
      existing.click();
      setTimeout(function () { injectChatContext(context); }, 400);
    }));
  }
}

function injectChatContext(context) {
  if (!context) return;
  const list = document.getElementById('chat-messages-list');
  if (!list) return;
  let card = document.getElementById('cplus-chat-context');
  if (!card) {
    card = el('div', 'cplus-share-card');
    card.id = 'cplus-chat-context';
    list.insertBefore(card, list.firstChild);
  }
  card.innerHTML = '';
  card.appendChild(el('b', '', context.title || ''));
  card.appendChild(el('small', '', context.summary || ''));
}

export function openChatWithContext(context) {
  paintLocalChat('team', context || null);
}

export function openShareSheet(kind) {
  const ui = openOverlay({ label: L('مشاركة في الشات', 'Share to chat') });
  ui.inner.appendChild(el('h2', '', L('مشاركة في الشات', 'Share to chat')));
  const summary = kind === 'meal'
    ? L('وجبة اليوم: فول وطعمية — ملخص السعرات فقط.', 'Today meal: foul and taameya — calorie summary only.')
    : L('تمرين مكتمل: دفع — 12 مجموعة.', 'Completed workout: Push — 12 sets.');
  ui.inner.appendChild(el('p', 'cplus-lead', summary));
  const priv = el('label', 'cplus-check');
  const box = document.createElement('input');
  box.type = 'checkbox';
  box.checked = true;
  priv.appendChild(box);
  priv.appendChild(el('span', '', L('ملخص فقط — من غير ملاحظات طبية خاصة', 'Summary only — no private medical notes')));
  ui.inner.appendChild(priv);
  const picks = el('div', 'cplus-pills');
  let target = 'family';
  [['family', L('العائلة', 'Family')], ['friends', L('الأصدقاء', 'Friends')], ['team', L('فريقي', 'My team')]].forEach(function (t, i) {
    const p = btn('cplus-pill' + (i === 0 ? ' on' : ''), t[1], function () {
      target = t[0];
      picks.querySelectorAll('.cplus-pill').forEach(function (x) { x.classList.remove('on'); });
      p.classList.add('on');
    });
    picks.appendChild(p);
  });
  ui.inner.appendChild(picks);
  ui.inner.appendChild(btn('cplus-main', L('إرسال البطاقة', 'Send the card'), function () {
    const all = threads();
    const body = box.checked ? summary : summary + ' ' + L('(تفاصيل إضافية)', '(extra detail)');
    all[target].messages = (all[target].messages || []).concat([{
      title: kind === 'meal' ? L('بطاقة وجبة', 'Meal card') : L('بطاقة تمرين', 'Workout card'),
      body: body
    }]);
    saveThreads(all);
    toast(L('أُرسلت البطاقة إلى الشات.', 'The card was sent to chat.'));
    closeOverlay();
    paintLocalChat(target, { title: L('بطاقة مشاركة', 'Share card'), summary: body });
  }));
}

function paintShareButtons() {
  const train = document.getElementById('client-training');
  if (train && !document.getElementById('cplus-share-workout')) {
    const b = btn('cplus-sec cplus-entry', L('مشاركة في الشات', 'Share to chat'), function () { openShareSheet('workout'); });
    b.id = 'cplus-share-workout';
    train.appendChild(b);
  }
  const nut = document.getElementById('client-nutrition') || document.querySelector('#client-screen [id*="nutrition"]');
  const meals = document.getElementById('cnut-meals');
  const host = meals || nut;
  if (host && !document.getElementById('cplus-share-meal')) {
    const b = btn('cplus-sec cplus-entry', L('مشاركة في الشات', 'Share to chat'), function () { openShareSheet('meal'); });
    b.id = 'cplus-share-meal';
    host.parentNode ? host.parentNode.insertBefore(b, host.nextSibling) : host.appendChild(b);
  }
}

export function bootChatShare() {
  paintShareButtons();
  setInterval(paintShareButtons, 1500);
  window.ADAM_C = window.ADAM_C || {};
  window.ADAM_C.openChatWithContext = openChatWithContext;
  window.ADAM_C.openShareSheet = openShareSheet;
}
