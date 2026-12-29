/*
 * الشات والمساعد الذكي والبلاغ والحظر.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من bindChat() (الدوال get*() بترجّع القيمة الحالية من app.js).
 */
import { doc, collection, getDocs, query, where } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getDoc } from './db-read.js?v=1';
import { specialtyName } from '../providers.js';
import { STICKERS, stickerSvg, EMOJI_GROUPS } from '../library/chat-stickers.js';
import { dateStamp, daysAgo } from './shapes.js?v=3';

import { companyChatList, openCompanyThread } from './company-chat.js?v=1';
let filterMyClients, setDoc, addDoc, auth, db, t, fill, setStatusMessage, sportName, clientsScreen, coachScreen, clientScreen, chatInboxScreen, navBack, problemText, showScreen, readWithRetry, loadClients, setClientMode, iconSvg, loadClientConsultTeam, clientNameOf, goalName, isFullAdminAccount, stopChatListener, renderChatMessages, startChatListener, openChat, runAiQueue, notifyChat, fetchMyClientDocs, readLang, getChatReturnScreen, readCurrentProviderEmail, readCurrentProviderSpecialty, readCurrentProviderData, readCurrentClient, readCurrentClientName, readClientEmail, getClientRecord, readClientName, readClientConsultTeam, getChatThread, getChatThreadMeta, getChatLastMessages, getChatPhotoCache, getAiReplyPending, getAiQueue, getWelcomeSettings, openFriends;

export function bindChat(deps) {
  ({ filterMyClients, setDoc, addDoc, auth, db, t, fill, setStatusMessage, sportName, clientsScreen, coachScreen, clientScreen, chatInboxScreen, navBack, problemText, showScreen, readWithRetry, loadClients, setClientMode, iconSvg, loadClientConsultTeam, clientNameOf, goalName, isFullAdminAccount, stopChatListener, renderChatMessages, startChatListener, openChat, runAiQueue, notifyChat, fetchMyClientDocs, readLang, getChatReturnScreen, readCurrentProviderEmail, readCurrentProviderSpecialty, readCurrentProviderData, readCurrentClient, readCurrentClientName, readClientEmail, getClientRecord, readClientName, readClientConsultTeam, getChatThread, getChatThreadMeta, getChatLastMessages, getChatPhotoCache, getAiReplyPending, getAiQueue, getWelcomeSettings, openFriends } = deps);
}

let chatInboxList;
let chatInboxEmpty;
let chatInboxSearch;
let chatTitleText;
let chatHeadAvatar;
let chatHeadSub;
export let chatMessagesList;
export let chatInput;
export let chatMessage;
export let chatPanel;
export function runChat1() {
/* ============================ الشات — شكل واتساب ============================ */
/*
 * نوعين محادثات:
 *  - «فريقي» (team): chats/{clientEmail} — العميل + كل فريقه + المساعد الذكي
 *    (نفس الشات القديم بالظبط، فمفيش رسالة قديمة بتضيع)
 *  - خاص (dm): dms/{clientEmail}__{providerEmail} — العميل مع متخصص واحد
 * العميل بيشوف قايمة فيها فريقه كله + خاص مع كل واحد في فريقه.
 * المتخصص بيشوف الخاص بتاعه مع عملاءه + جروبات فرق عملاءه.
 */

chatInboxList = document.getElementById('chat-inbox-list');
chatInboxEmpty = document.getElementById('chat-inbox-empty');
chatInboxSearch = document.getElementById('chat-inbox-search');
chatTitleText = document.getElementById('chat-title-text');
chatHeadAvatar = document.getElementById('chat-head-avatar');
chatHeadSub = document.getElementById('chat-head-sub');
chatMessagesList = document.getElementById('chat-messages-list');
chatInput = document.getElementById('chat-input');
chatMessage = document.getElementById('chat-message');
chatPanel = document.getElementById('chat-panel');
}

let chatInboxRows = [];

let chatInboxFailed = false;    /* القراءة نفسها فشلت — مش إن مفيش محادثات */

let chatInboxPicking = false;   /* المدرب بيختار عميل يبدأ معاه محادثة جديدة */

let chatMyClients = [];         /* [{email, name, photo}] للمدرب */

export function chatViewerIsCoach() {
  return !!readCurrentProviderEmail();
}

export function chatMe() {
  return String((chatViewerIsCoach() ? readCurrentProviderEmail() : readClientEmail()) || '').toLowerCase();
}

function chatDmId(clientE, providerE) {
  return String(clientE || '').toLowerCase() + '__' + String(providerE || '').toLowerCase();
}

export function chatThreadRef(th) {
  return th.kind === 'dm' ? doc(db, 'dms', th.id) : doc(db, 'chats', th.clientEmail);
}

export function chatMsgsRef(th) {
  return th.kind === 'dm' ? collection(db, 'dms', th.id, 'messages') : collection(db, 'chats', th.clientEmail, 'messages');
}

/* آخر مرة كل واحد فتح المحادثة — حقل مسطّح لكل إيميل */
export function chatReadKey(email) {
  return 'read__' + String(email || '').toLowerCase();
}

/* ---------- الصورة الشخصية (أو أول حرفين من الاسم) ---------- */

function chatInitials(name) {
  let parts = String(name || '').replace(/[^\p{L}\p{N}\s]/gu, ' ').trim().split(/\s+/).filter(Boolean);
  /* «د. سارة» / «كابتن أحمد» — اللقب مش جزء من الاسم */
  const named = parts.filter(function (w) { return w.length > 1 && ['dr', 'coach', 'captain', 'كابتن', 'دكتور', 'دكتورة', 'أ', 'م'].indexOf(w.toLowerCase()) === -1; });
  if (named.length) parts = named;
  if (!parts.length) return '?';
  /* الحروف العربي بتتشبك في بعض، فحرف واحد أوضح من حرفين */
  if (/[\u0600-\u06FF]/.test(parts[0].charAt(0))) return parts[0].charAt(0);
  return (parts[0].charAt(0) + (parts[1] ? parts[1].charAt(0) : '')).toUpperCase();
}

export function chatHue(text) {
  let h = 0;
  const str = String(text || '');
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 360;
  return h;
}

export function chatAvatar(el, name, photo, kind) {
  el.innerHTML = '';
  el.style.background = '';
  el.className = 'wa-avatar' + (kind === 'team' ? ' team' : '');
  if (kind === 'team') {
    el.appendChild(iconSvg('team', 'wa-avatar-ico'));
    return el;
  }
  if (photo && /^(data:image\/|https:\/\/)/.test(String(photo))) {
    const img = document.createElement('img');
    img.src = photo;
    img.alt = '';
    img.loading = 'lazy';
    el.appendChild(img);
    return el;
  }
  el.textContent = chatInitials(name);
  el.style.background = 'hsl(' + chatHue(name) + ' 42% 36%)';
  return el;
}

export async function chatPhotoOf(email, isProvider) {
  const key = (isProvider ? 'p:' : 'c:') + email;
  if (key in getChatPhotoCache()) return getChatPhotoCache()[key];
  getChatPhotoCache()[key] = '';
  try {
    const snap = await getDoc(doc(db, isProvider ? 'providers' : 'clients', email));
    getChatPhotoCache()[key] = snap.exists() ? (snap.data().photo || '') : '';
  } catch (error) { /* من غير صورة */ }
  return getChatPhotoCache()[key];
}

/* ---------- الوقت والتاريخ ---------- */

function chatLocale() {
  return readLang() === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB';
}

export function chatTime(iso) {
  const d = new Date(iso || '');
  if (isNaN(d.getTime())) return '';
  return d.toLocaleTimeString(chatLocale(), { hour: '2-digit', minute: '2-digit' });
}

export function chatDayLabel(iso) {
  const d = new Date(iso || '');
  if (isNaN(d.getTime())) return '';
  const ago = daysAgo(dateStamp(d));
  if (ago === 0) return t('chat_today');
  if (ago === 1) return t('chat_yesterday');
  return d.toLocaleDateString(chatLocale(), { day: 'numeric', month: 'long' });
}

/* في القايمة: الساعة لو النهارده، وإلا اليوم */
export function chatListTime(iso) {
  const d = new Date(iso || '');
  if (isNaN(d.getTime())) return '';
  return daysAgo(dateStamp(d)) === 0 ? chatTime(iso) : chatDayLabel(iso);
}

/* ---------- عرض الرسايل ---------- */

export function chatIsMine(msg) {
  if (chatViewerIsCoach()) return msg.sender === 'coach' && (!msg.senderEmail || msg.senderEmail === readCurrentProviderEmail());
  return msg.sender === 'client';
}

/* آخر مرة الطرف التاني فتح المحادثة — عشان علامتين «اتقرت» */
export function chatOtherReadAt() {
  const th = getChatThread();
  if (!th) return '';
  const me = chatMe();
  let best = '';
  Object.keys(getChatThreadMeta() || {}).forEach(function (key) {
    if (key.indexOf('read__') !== 0) return;
    const who = key.slice(6);
    if (who === me) return;
    /* في جروب الفريق: المدرب يهمه العميل قرا، والعميل يهمه أي حد من فريقه */
    if (th.kind === 'team' && chatViewerIsCoach() && who !== th.clientEmail) return;
    const val = String(getChatThreadMeta()[key] || '');
    if (val > best) best = val;
  });
  return best;
}

export function chatSenderName(msg) {
  if (msg.sender === 'ai') return t('chat_sender_ai');
  if (msg.sender === 'coach') return chatSenderLabel(msg);
  return getChatThread() ? (getChatThread().clientName || clientNameOf(getChatThread().clientEmail)) : '';
}

export const CHAT_TICK_ONE = '<svg viewBox="0 0 18 12" aria-hidden="true"><path d="M2 6.5 5.6 10 13 2.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export const CHAT_TICK_TWO = '<svg viewBox="0 0 18 12" aria-hidden="true"><path d="M1 6.5 4.6 10 12 2.5M7.6 9.2 8.4 10 15.8 2.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/* ---------- فتح محادثة ومتابعتها ---------- */

export async function chatMarkRead(th) {
  const me = chatMe();
  if (!me || !th) return;
  const last = getChatLastMessages()[getChatLastMessages().length - 1];
  if (!last) return;
  const seen = String((getChatThreadMeta() || {})[chatReadKey(me)] || '');
  if (seen && seen >= String(last.createdAt || '')) return;
  const patch = {};
  patch[chatReadKey(me)] = new Date().toISOString();
  getChatThreadMeta()[chatReadKey(me)] = patch[chatReadKey(me)];
  try { await setDoc(chatThreadRef(th), patch, { merge: true }); } catch (error) { /* مش مهم */ }
}

/* «أحمد · مدرب» — اسم اللي كتب وتخصصه (الرسايل القديمة من غير اسم = «مدربك») */
function chatSenderLabel(msg) {
  const name = String(msg.senderName || '').trim();
  const spec = msg.senderSpec ? specialtyName(msg.senderSpec, readLang()) : '';
  if (!name) return spec || t('chat_sender_coach');
  return spec ? name + ' · ' + spec : name;
}

/* الحقول اللي بتتحط على أي رسالة من الفريق */
export function chatSenderFields() {
  const data = readCurrentProviderData() || {};
  return {
    senderEmail: readCurrentProviderEmail() || '',
    senderName: String(data.name || data.displayName || '').trim(),
    senderSpec: readCurrentProviderSpecialty() || ''
  };
}

let chatNameHint = {};

/* 198: صف «فريقي» — المدرب والمتخصصون ثم الأصدقاء (تشجيع فقط، بلا محادثة) */
function chatPeoplePaint() {
  const box = document.getElementById('chat-people');
  if (!box) return;
  const th = getChatThread();
  if (!th || chatViewerIsCoach() || (th.kind !== 'team' && th.kind !== 'dm')) { box.classList.add('hidden'); return; }
  const en = readLang() === 'en';
  const me = chatMe();
  const PIC = { doctor: 'consent-doctor', nutritionist: 'ex-nutri', psychologist: 'spec-psychologist', rehab: 'spec-rehab', physio: 'spec-rehab' };
  const rec = getClientRecord() || {};
  const coachEmail = String(rec.coachEmail || '').toLowerCase();
  const specialists = (readClientConsultTeam() || []).filter(function (m) { return m.email && m.specialty !== 'coach' && String(m.email).toLowerCase() !== coachEmail; }).slice(0, 2);
  box.innerHTML = '';
  const add = function (label, pic, on, go) {
    const b = document.createElement('button');
    b.type = 'button';
    if (on) b.className = 'on';
    const img = document.createElement('img'); img.src = 'assets/c/' + pic + '.webp'; img.alt = '';
    const s = document.createElement('small'); s.textContent = label;
    b.append(img, s);
    b.addEventListener('click', go);
    box.appendChild(b);
  };
  add(en ? 'Coach' : 'المدرب', 'spec-coach', th.kind === 'team', function () { openChatTeam(me, getChatReturnScreen()); });
  specialists.forEach(function (m) {
    add(m.name || (en ? 'Specialist' : 'المتخصص'), PIC[m.specialty] || 'spec-rehab', th.kind === 'dm' && th.providerEmail === String(m.email).toLowerCase(), function () {
      openChatDm(me, m.email, getChatReturnScreen(), { name: m.name, sub: specialtyName(m.specialty, readLang()), photo: m.photo || '' });
    });
  });
  add(en ? 'Friend' : 'صديق', 'jr-sprint6', false, function () { if (openFriends) openFriends(); });
  box.classList.remove('hidden');
}

export function chatPaintHead() {
  const th = getChatThread();
  if (!th) return;
  if (th.kind === 'team') {
    chatTitleText.textContent = chatViewerIsCoach() ? fill('chat_team_of', { name: th.clientName || clientNameOf(th.clientEmail) }) : t('chat_team_name');
    chatHeadSub.textContent = t(chatViewerIsCoach() ? 'chat_team_sub_coach' : 'chat_team_sub');
    chatAvatar(chatHeadAvatar, '', '', 'team');
  } else {
    chatTitleText.textContent = th.name || '';
    chatHeadSub.textContent = th.sub || t('chat_private');
    chatAvatar(chatHeadAvatar, th.name, th.photo, 'dm');
  }
  chatApplyBlockState();
  chatPeoplePaint();
  if (!chatViewerIsCoach()) loadClientConsultTeam().then(chatPeoplePaint).catch(function () {});
  const aiNote = document.querySelector('#chat-screen [data-t="chat_ai_note"]');
  if (aiNote) aiNote.classList.toggle('hidden', chatViewerIsCoach() || th.kind !== 'team' || clientAiOff());
}

/* الرجوع لمحادثة مفتوحة (زرار الرجوع في الموبايل) */
export function chatReopenCurrent() {
  if (!getChatThread()) return;
  chatPaintHead();
  startChatListener(getChatThread());
}

export function openChatTeam(clientE, returnScreen, clientNm) {
  const email = String(clientE || '').toLowerCase();
  if (clientNm) chatNameHint[email] = clientNm;
  openChat({
    kind: 'team', id: email, clientEmail: email,
    clientName: chatNameHint[email] || (chatViewerIsCoach() ? clientNameOf(email) : readClientName())
  }, returnScreen);
}

/* خاص بين عميل ومتخصص. info = { name, sub, photo } للطرف التاني */
export function openChatDm(clientE, providerE, returnScreen, info) {
  const c = String(clientE || '').toLowerCase();
  const p = String(providerE || '').toLowerCase();
  const data = info || {};
  if (chatViewerIsCoach() && data.name) chatNameHint[c] = data.name;
  openChat({
    kind: 'dm', id: chatDmId(c, p), clientEmail: c, providerEmail: p,
    name: data.name || (chatViewerIsCoach() ? (chatNameHint[c] || clientNameOf(c)) : p),
    clientName: chatViewerIsCoach() ? (data.name || chatNameHint[c] || clientNameOf(c)) : readClientName(),
    sub: data.sub || '',
    photo: data.photo || ''
  }, returnScreen);
}

/*
 * الاسم القديم لسه مستخدم في أماكن كتير:
 * المدرب → الخاص بينه وبين العميل، والعميل → شات فريقه
 */
export function openChatThread(email, returnScreen, name) {
  if (chatViewerIsCoach()) openChatDm(email, readCurrentProviderEmail(), returnScreen, { name: name });
  else openChatTeam(email, returnScreen, name);
}

/* ============================================================
   المساعد الذكي — الطريق المجاني
   بدل Cloud Functions (اللي محتاجة خطة Blaze مدفوعة)، الرسالة
   بتروح لـ Google Apps Script وهو اللي بيكلّم Gemini بحصته
   المجانية ويرجّع الرد. والتأمين هنا مش بكلمة سر مشتركة: بنبعت
   توكن دخول العميل من فايربيز، وApps Script بيسأل فايربيز نفسها
   هو بتاع مين قبل ما يرد — فحد تاني ما يقدرش يستهلك الحصة
   ============================================================ */

/* ============================================================
   موافقة صريحة قبل إرسال أي بيانات إلى Gemini (قاعدة أبل 5.1.2(i)
   وسياسة الخصوصية). تُطلب مرة واحدة لكل حساب على كل جهاز.
   الرفض يوقف الإرسال فقط، ولا يغيّر أي شيء آخر.
   ============================================================ */
const AI_CONSENT_PREFIX = 'adam-ai-consent-v1:';

let aiConsentDeclinedThisVisit = false;

let aiConsentOpen = null;

function aiConsentKey() {
  const u = auth && auth.currentUser;
  return AI_CONSENT_PREFIX + ((u && (u.email || u.uid)) || 'guest');
}

function aiConsentGiven() {
  try { return localStorage.getItem(aiConsentKey()) === 'yes'; } catch (e) { return false; }
}

function aiConsentTexts() {
  const ar = readLang() !== 'en';
  return ar ? {
    title: 'استخدام الذكاء الاصطناعي',
    body: 'بعض أدوات ADAM تستعين بنموذج Gemini من Google. قبل أن نرسل إليه أي بيانات نحتاج موافقتك:',
    items: [
      'المساعد في المحادثة: نص رسالتك واسمك الأول وهدفك ورياضتك وأيام تمرينك.',
      'قراءة ورقة InBody وتحليلها: صورة الورقة والأرقام مع العمر والجنس والهدف، دون الاسم أو البريد.',
      'مستشار البرامج للمتخصص: بيانات العميل الصحية والتدريبية، دون اسم أو بريد أو هاتف أو صورة.'
    ],
    note: 'لا نرسل بيانات الساعة وتطبيقات الصحة، والاقتراحات يراجعها فريقك. يمكنك إيقاف المساعد في أي وقت من ملفك.',
    privacy: 'التفاصيل في سياسة الخصوصية',
    yes: 'أوافق',
    no: 'ليس الآن'
  } : {
    title: 'Using AI',
    body: 'Some ADAM tools use Google’s Gemini model. Before we send it any data, we need your permission:',
    items: [
      'Chat assistant: your message text, first name, goal, sport and training days.',
      'InBody sheet reading and analysis: the sheet photo and numbers with age, sex and goal, without name or email.',
      'Specialist program advisor: the client’s health and training data, without name, email, phone or photo.'
    ],
    note: 'We never send watch or health-app data, and your team reviews every suggestion. You can turn the assistant off any time in your profile.',
    privacy: 'Details in the privacy policy',
    yes: 'I agree',
    no: 'Not now'
  };
}

/* يرجّع true إذا وافق المستخدم (الآن أو من قبل). force: اسأل حتى لو رفض في هذه الزيارة */
export function askAiConsent(force) {
  if (aiConsentGiven()) return Promise.resolve(true);
  if (aiConsentDeclinedThisVisit && !force) return Promise.resolve(false);
  if (aiConsentOpen) return aiConsentOpen;
  aiConsentOpen = new Promise(function (resolve) {
    const tx = aiConsentTexts();
    const wrap = document.createElement('div');
    wrap.className = 'ai-consent-wrap';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(3,8,16,.72);display:flex;align-items:flex-end;justify-content:center;padding:16px';
    const box = document.createElement('div');
    box.style.cssText = 'width:100%;max-width:460px;background:#0f1a2b;color:#eef3f9;border:1px solid #23324a;border-radius:18px;padding:20px 18px;box-shadow:0 12px 40px rgba(0,0,0,.5);max-height:85vh;overflow:auto';
    box.dir = readLang() === 'en' ? 'ltr' : 'rtl';
    const h = document.createElement('h3');
    h.id = 'ai-consent-title';
    h.textContent = tx.title;
    h.style.cssText = 'margin:0 0 8px;font-size:19px;letter-spacing:normal;color:#eef3f9';
    wrap.setAttribute('aria-labelledby', 'ai-consent-title');
    const p = document.createElement('p');
    p.textContent = tx.body;
    p.style.cssText = 'margin:0 0 8px;font-size:14px;line-height:1.7;color:#c9d4e3';
    const ul = document.createElement('ul');
    ul.style.cssText = 'margin:0 0 8px;padding-inline-start:20px;font-size:13.5px;line-height:1.7;color:#c9d4e3';
    tx.items.forEach(function (it) { const li = document.createElement('li'); li.textContent = it; ul.appendChild(li); });
    const note = document.createElement('p');
    note.textContent = tx.note;
    note.style.cssText = 'margin:0 0 6px;font-size:13px;line-height:1.7;color:#9fb0c6';
    const link = document.createElement('a');
    link.href = 'privacy.html#' + (readLang() === 'en' ? 'en-ai' : 'ar-ai');
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = tx.privacy;
    link.style.cssText = 'display:inline-block;margin-bottom:14px;font-size:13px;color:var(--adam-green)';
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:10px';
    const yes = document.createElement('button');
    yes.type = 'button';
    yes.textContent = tx.yes;
    yes.style.cssText = 'flex:1;margin:0';
    const no = document.createElement('button');
    no.type = 'button';
    no.className = 'secondary';
    no.textContent = tx.no;
    no.style.cssText = 'flex:1;margin:0';
    row.append(yes, no);
    box.append(h, p, ul, note, link, row);
    wrap.appendChild(box);
    function done(ok) {
      if (ok) { try { localStorage.setItem(aiConsentKey(), 'yes'); } catch (e) { /* تصفح خاص */ } }
      else aiConsentDeclinedThisVisit = true;
      wrap.remove();
      aiConsentOpen = null;
      resolve(ok);
    }
    yes.addEventListener('click', function () { done(true); });
    no.addEventListener('click', function () { done(false); });
    document.body.appendChild(wrap);
    yes.focus();
  });
  return aiConsentOpen;
}

function aiChatEnabled() {
  return aiChatAvailable() && !clientAiOff();
}

/* الإدارة فاتحة المساعد الذكي أصلًا؟ (من غير ما نبص على اختيار العميل) */
export function aiChatAvailable() {
  return !!(getWelcomeSettings() && getWelcomeSettings().url && getWelcomeSettings().aiEnabled);
}

/* العميل نفسه قفل ردود المساعد الذكي من ملفه */
function clientAiOff() {
  return !!(getClientRecord() && getClientRecord().aiChatOff === true);
}

/* شوية سطور عن العميل عشان الرد يبقى ليه هو مش رد عام */
export function aiClientContext() {
  const data = getClientRecord() || null;
  return {
    name: (readClientName() || '').split(' ')[0] || '',
    goal: (data && data.goal) ? goalName(data.goal) : '',
    sport: (data && data.sport) ? sportName(data.sport) : '',
    trainingDays: (data && data.trainingDaysPref) || ''
  };
}

export function aiTyping(on) {
  const typing = document.getElementById('chat-typing');
  if (typing) typing.classList.toggle('hidden', !on);
}

/*
 * العميل بعت وإحنا لسه بنرد؟ نحط رسالته في الطابور بدل ما نرميها.
 * أول ما الرد الحالي يخلص بناخد اللي اتجمّع كله ونرد عليه مرة واحدة
 * — رد واحد مترابط أحسن من كذا رد مقطّع
 */
function requestAiReply(text) {
  if (!aiChatEnabled()) return;
  if (chatViewerIsCoach()) return;
  if (!aiConsentGiven()) {
    askAiConsent().then(function (ok) { if (ok) requestAiReply(text); });
    return;
  }
  getAiQueue().push(text);
  if (getAiReplyPending()) return;
  runAiQueue();
}

/*
 * فشل المساعد مش بيوقف الشات — رسالة العميل وصلت لمدربه فعلًا.
 * بس السكوت التام كان بيخلي أي مشكلة مستحيل تتشاف، فبنكتب السبب
 * في الكونسول (للمطوّر) وسطر هادي للعميل إنه هيرد عليه مدربه
 */
export function aiFailed(reason, build) {
  try {
    console.warn('[ADAM] AI reply failed:', reason, build ? ('| script build: ' + build) : '| script build: (قديم — مفيش build)');
  } catch (e) { /* تجاهل */ }
  const box = document.getElementById('chat-message');
  if (box) setStatusMessage(box, t('chat_ai_unavailable'), '');
}

/* ---------- الإرسال ---------- */

/* كل رسالة (كلام/صورة/استيكر) بتعدّي من هنا */
export async function chatPost(payload, preview) {
  const th = getChatThread();
  if (!th) return;
  const sender = chatViewerIsCoach() ? 'coach' : 'client';
  const now = new Date().toISOString();
  const msg = Object.assign({ sender: sender, text: '', createdAt: now }, payload,
    sender === 'coach' ? chatSenderFields() : { senderEmail: chatMe() });
  await addDoc(chatMsgsRef(th), msg);

  const meta = {
    clientEmail: th.clientEmail,
    lastMessage: preview,
    lastMessageAt: now,
    lastSender: sender,
    lastSenderEmail: chatMe()
  };
  meta[chatReadKey(chatMe())] = now;
  if (th.kind === 'dm') {
    meta.providerEmail = th.providerEmail;
    meta.members = [th.clientEmail, th.providerEmail];
    if (sender === 'coach') {
      const me = chatSenderFields();
      if (me.senderName) meta.providerName = me.senderName;
      if (me.senderSpec) meta.providerSpec = me.senderSpec;
      if (th.clientName && th.clientName !== th.clientEmail) meta.clientName = th.clientName;
    } else {
      if (readClientName()) meta.clientName = readClientName();
      if (th.name && th.name !== th.providerEmail) meta.providerName = th.name;
    }
  }
  /* الرسالة نفسها اتحفظت خلاص فوق. فشل تحديث رأس المحادثة أو الإشعار
     مش فشل إرسال — من غير الفصل ده الواجهة بتقول «فشلت» والنص بيتفضى
     والرسالة تكون محفوظة فعلاً. */
  /* الرسالة اتحفظت خلاص. لو رأس المحادثة فشل، المحادثة مش هتظهر في الإنبوكس —
     فبنجرّب نسخة مصغّرة قبل ما نسيبها */
  try {
    await setDoc(chatThreadRef(th), meta, { merge: true });
  } catch (metaError) {
    try {
      await setDoc(chatThreadRef(th), {
        clientEmail: th.clientEmail,
        lastMessage: meta.lastMessage,
        lastMessageAt: meta.lastMessageAt,
        lastSender: meta.lastSender,
        lastSenderEmail: meta.lastSenderEmail,
        members: meta.members
      }, { merge: true });
    } catch (metaError2) {
      /* الرسالة محفوظة بس المحادثة مش هتظهر في الإنبوكس — لازم العميل يعرف */
      try { chatMessage.textContent = t('chat_thread_hidden_warning'); } catch (warnError) { /* مفيش مكان أعرض فيه */ }
    }
  }
  try { notifyChat(preview); } catch (e) { /* الإشعار مش أساسي */ }
  /* المساعد الذكي بيرد في شات الفريق بس، ومش على الاستيكرات */
  if (th.kind === 'team' && sender === 'client' && payload.text && !payload.call) requestAiReply(payload.text);
}

/* ============================================================
   بلاغ وحظر في الشات (Apple 1.2)
   - البلاغ: بيتسجل في chatReports ومعاه آخر رسائل المحادثة
   - الحظر: بيخفي رسائل الطرف التاني ويقفل الكتابة. محفوظ على الجهاز ده
   ============================================================ */
export function chatReportErrText(error) {
  if (error && error.code === 'permission-denied') return t('chat_report_err_perm');
  return t('problem') + ((error && error.message) || '');
}

const CHAT_BLOCK_KEY = 'adam_chat_blocked_v1';

function chatThreadKey(th) {
  if (!th) return '';
  return [chatMe(), th.kind || 'team', th.id || th.clientEmail || '', th.providerEmail || ''].join('|');
}

function chatBlockedList() {
  try { return JSON.parse(localStorage.getItem(CHAT_BLOCK_KEY) || '[]') || []; } catch (e) { return []; }
}

export function chatIsBlocked(th) {
  const k = chatThreadKey(th);
  return !!k && chatBlockedList().indexOf(k) !== -1;
}

function chatSetBlocked(th, on) {
  const k = chatThreadKey(th);
  if (!k) return;
  let list = chatBlockedList().filter(function (x) { return x !== k; });
  if (on) list.push(k);
  try { localStorage.setItem(CHAT_BLOCK_KEY, JSON.stringify(list)); } catch (e) { /* تجاهل */ }
}

function chatApplyBlockState() {
  const blocked = chatIsBlocked(getChatThread());
  const note = document.getElementById('chat-blocked-note');
  if (note) note.classList.toggle('hidden', !blocked);
  const row = document.querySelector('#chat-screen .chat-input-row');
  if (row) row.classList.toggle('hidden', blocked);
}

function chatOverlay(builder) {
  const old = document.getElementById('chat-sheet-overlay');
  if (old) old.remove();
  const ov = document.createElement('div');
  ov.id = 'chat-sheet-overlay';
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-modal', 'true');
  ov.style.cssText = 'position:fixed;inset:0;z-index:100002;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:16px';
  const box = document.createElement('div');
  box.className = 'card';
  box.style.cssText = 'max-width:420px;width:100%';
  ov.appendChild(box);
  const close = function () { ov.remove(); };
  ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
  builder(box, close);
  document.body.appendChild(ov);
}

async function chatSendReport(reason, details) {
  const th = getChatThread();
  if (!th) return;
  const last = (getChatLastMessages() || []).slice(-15).map(function (m) {
    return { sender: m.sender || '', senderEmail: m.senderEmail || '', text: String(m.text || '').slice(0, 500), createdAt: m.createdAt || '' };
  });
  await addDoc(collection(db, 'chatReports'), {
    reporterEmail: chatMe(),
    reporterRole: chatViewerIsCoach() ? 'provider' : 'client',
    threadKind: th.kind || 'team',
    threadId: th.id || th.clientEmail || '',
    clientEmail: th.clientEmail || '',
    providerEmail: th.providerEmail || '',
    reason: reason,
    details: String(details || '').slice(0, 1000),
    messages: last,
    status: 'new',
    createdAt: new Date().toISOString()
  });
}

function chatOpenReport() {
  chatOverlay(function (box, close) {
    const h = document.createElement('h3'); h.textContent = t('chat_report_title');
    const lbl = document.createElement('label'); lbl.className = 'field-label'; lbl.textContent = t('chat_report_reason');
    const sel = document.createElement('select');
    ['abuse', 'spam', 'inappropriate', 'other'].forEach(function (k) {
      const o = document.createElement('option'); o.value = k; o.textContent = t('chat_report_r_' + k); sel.appendChild(o);
    });
    const ta = document.createElement('textarea'); ta.rows = 3; ta.placeholder = t('chat_report_details_ph'); ta.maxLength = 1000;
    const hint = document.createElement('p'); hint.className = 'hint-text'; hint.textContent = t('chat_report_hint');
    const msg = document.createElement('p'); msg.className = 'message';
    const send = document.createElement('button'); send.type = 'button'; send.textContent = t('chat_report_send');
    const cancel = document.createElement('button'); cancel.type = 'button'; cancel.className = 'secondary'; cancel.textContent = t('chat_cancel');
    box.append(h, lbl, sel, ta, hint, msg, send, cancel);
    cancel.addEventListener('click', close);
    send.addEventListener('click', async function () {
      send.disabled = true;
      try {
        await chatSendReport(sel.value, ta.value);
        msg.textContent = t('chat_report_sent');
        setTimeout(close, 1400);
      } catch (error) {
        send.disabled = false;
        msg.textContent = chatReportErrText(error);
      }
    });
  });
}

function chatOpenMenu() {
  if (!getChatThread()) return;
  chatOverlay(function (box, close) {
    const rep = document.createElement('button'); rep.type = 'button'; rep.className = 'secondary'; rep.textContent = t('chat_report_btn');
    const blocked = chatIsBlocked(getChatThread());
    const blk = document.createElement('button'); blk.type = 'button'; blk.className = blocked ? 'secondary' : 'delete'; blk.textContent = t(blocked ? 'chat_unblock_btn' : 'chat_block_btn');
    const cancel = document.createElement('button'); cancel.type = 'button'; cancel.className = 'link'; cancel.textContent = t('chat_cancel');
    [rep, blk, cancel].forEach(function (b) { b.style.cssText = 'display:block;width:100%;margin-top:10px'; });
    rep.style.marginTop = '0';
    if (!blocked) { blk.className = 'secondary'; blk.style.color = '#ff6b6b'; blk.style.borderColor = 'rgba(255,107,107,.45)'; }
    cancel.className = 'secondary';
    box.append(rep, blk, cancel);
    cancel.addEventListener('click', close);
    rep.addEventListener('click', function () { close(); chatOpenReport(); });
    blk.addEventListener('click', function () {
      chatSetBlocked(getChatThread(), !blocked);
      close();
      chatApplyBlockState();
      renderChatMessages(getChatLastMessages() || []);
      chatMessage.textContent = t(blocked ? 'chat_unblocked_toast' : 'chat_blocked_toast');
    });
  });
}

export function runChat2() {
document.getElementById('chat-more-btn').addEventListener('click', chatOpenMenu);
document.getElementById('chat-send-btn').addEventListener('click', sendChatMessage);
chatInput.addEventListener('keydown', function (event) {
  if (event.key === 'Enter') {
    event.preventDefault();
    sendChatMessage();
  }
});
chatInput.addEventListener('focus', function () { chatPanelShow(false); });
document.getElementById('chat-emoji-btn').addEventListener('click', function () {
  chatPanelShow(chatPanel.classList.contains('hidden'));
});
/* ---------- أزرار فتح الشات من أماكن تانية ---------- */

document.getElementById('open-chat-btn').addEventListener('click', function () {
  openChatInbox();
});
/* من جوه برنامج العميل: «كلّمه» بتفتح الخاص معاه ورجوع لنفس البرنامج */
document.getElementById('open-chat-coach-btn').addEventListener('click', function () {
  if (readCurrentClient()) openChatDm(readCurrentClient(), readCurrentProviderEmail(), coachScreen, { name: readCurrentClientName() });
});
document.getElementById('chat-back-btn').addEventListener('click', function () {
  chatPanelShow(false);
  navBack(function () {
    stopChatListener();
    if (getChatReturnScreen()) showScreen(getChatReturnScreen());
    else openChatInbox();
  });
});
if (chatInboxSearch) chatInboxSearch.addEventListener('input', paintChatInbox);
document.getElementById('chat-new-btn').addEventListener('click', function () {
  chatInboxPicking = !chatInboxPicking;
  paintChatInbox();
});
document.getElementById('open-chat-inbox-btn').addEventListener('click', function () {
  openChatInbox();
});
document.getElementById('chat-inbox-back-btn').addEventListener('click', function () {
  if (chatInboxPicking) { chatInboxPicking = false; paintChatInbox(); return; }
  navBack(function () {
    if (chatViewerIsCoach()) {
      showScreen(clientsScreen);
      loadClients();
    } else {
      showScreen(clientScreen);
      setClientMode('home');
    }
  });
});
}

async function sendChatMessage() {
  const text = chatInput.value.trim();
  if (!text || !getChatThread()) return;
  chatInput.value = '';
  chatMessage.textContent = '';
  try {
    await chatPost({ text: text }, text);
  } catch (error) {
    /* الإرسال فشل فعلاً — نرجّع النص عشان مايتكتبش تاني */
    if (!chatInput.value) chatInput.value = text;
    chatMessage.textContent = problemText(error);
  }
}

async function sendChatSticker(id) {
  if (!getChatThread()) return;
  chatPanelShow(false);
  try {
    await chatPost({ sticker: id }, t('chat_sticker_msg'));
  } catch (error) {
    chatMessage.textContent = problemText(error);
  }
}

/* ---------- الإيموجي والاستيكرات ---------- */

let chatPanelTab = 'stickers';

export function chatPanelShow(on) {
  if (!chatPanel) return;
  chatPanel.classList.toggle('hidden', !on);
  const btn = document.getElementById('chat-emoji-btn');
  if (btn) btn.classList.toggle('on', !!on);
  if (on) chatPanelPaint();
}

function chatInsertEmoji(emoji) {
  const input = chatInput;
  const start = typeof input.selectionStart === 'number' ? input.selectionStart : input.value.length;
  const end = typeof input.selectionEnd === 'number' ? input.selectionEnd : input.value.length;
  input.value = input.value.slice(0, start) + emoji + input.value.slice(end);
  const pos = start + emoji.length;
  try { input.setSelectionRange(pos, pos); } catch (e) { /* تجاهل */ }
}

export function chatPanelPaint() {
  const tabs = document.getElementById('chat-panel-tabs');
  const grid = document.getElementById('chat-panel-grid');
  tabs.innerHTML = '';
  grid.innerHTML = '';

  const addTab = function (key, content, title, isSvg) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'wa-tab' + (chatPanelTab === key ? ' on' : '');
    b.title = title;
    if (isSvg) b.innerHTML = content; else b.textContent = content;
    b.addEventListener('click', function () { chatPanelTab = key; chatPanelPaint(); });
    tabs.appendChild(b);
  };
  addTab('stickers', '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h6.5z"></path><path d="M20 12.5 12.5 20v-5.5a2 2 0 0 1 2-2z"></path><path d="M8.5 13.5c1 1 2.2 1.5 3.5 1.5"></path><line x1="9" y1="9" x2="9" y2="9.1"></line><line x1="15" y1="9" x2="15" y2="9.1"></line></svg>', t('chat_stickers_tab'), true);
  EMOJI_GROUPS.forEach(function (g) { addTab(g.key, g.icon, g.icon, false); });

  if (chatPanelTab === 'stickers') {
    grid.className = 'wa-panel-grid stickers';
    STICKERS.forEach(function (s) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'wa-sticker-btn';
      b.setAttribute('data-sticker', s.id);
      b.innerHTML = stickerSvg(s.id, readLang());
      b.addEventListener('click', function () { sendChatSticker(s.id); });
      grid.appendChild(b);
    });
    return;
  }
  const group = EMOJI_GROUPS.filter(function (g) { return g.key === chatPanelTab; })[0] || EMOJI_GROUPS[0];
  grid.className = 'wa-panel-grid emoji';
  group.list.forEach(function (emoji) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'wa-emoji-btn';
    b.textContent = emoji;
    b.addEventListener('click', function () { chatInsertEmoji(emoji); });
    grid.appendChild(b);
  });
}

/* ---------- قايمة المحادثات (العميل والمتخصص) ---------- */

export function openChatInbox() {
  chatInboxPicking = false;
  if (chatInboxSearch) chatInboxSearch.value = '';
  showScreen(chatInboxScreen);
  loadChatInbox();
}

function chatUnread(meta, me, fromOthers) {
  if (!meta || !meta.lastMessageAt) return false;
  if (!fromOthers) return false;
  const seen = String(meta[chatReadKey(me)] || '');
  return !seen || seen < String(meta.lastMessageAt);
}

/* صفوف العميل: فريقه كله + خاص مع كل واحد في فريقه */
async function chatInboxRowsClient() {
  const me = chatMe();
  const rows = [];
  let teamMeta = {};
  try {
    const snap = await getDoc(doc(db, 'chats', me));
    teamMeta = snap.exists() ? snap.data() : {};
  } catch (error) { teamMeta = {}; }
  rows.push({
    th: { kind: 'team', id: me, clientEmail: me, clientName: readClientName() },
    kind: 'team', name: t('chat_team_name'), sub: t('chat_team_sub'),
    meta: teamMeta,
    unread: chatUnread(teamMeta, me, teamMeta.lastSender && teamMeta.lastSender !== 'client')
  });

  try { await loadClientConsultTeam(); } catch (error) { /* من غير فريق */ }
  const dmMeta = {};
  try {
    const dms = await getDocs(query(collection(db, 'dms'), where('clientEmail', '==', me)));
    dms.forEach(function (d) { const data = d.data(); if (data && data.providerEmail) dmMeta[data.providerEmail] = data; });
  } catch (error) { /* لسه مفيش */ }

  (readClientConsultTeam() || []).forEach(function (member) {
    const pe = String(member.email || '').toLowerCase();
    if (!pe) return;
    const meta = dmMeta[pe] || {};
    const sub = member.specialty ? specialtyName(member.specialty, readLang()) : '';
    rows.push({
      th: { kind: 'dm', id: chatDmId(me, pe), clientEmail: me, providerEmail: pe, name: member.name, sub: sub, photo: member.photo || '', clientName: readClientName() },
      kind: 'dm', name: member.name, sub: sub, photo: member.photo || '',
      meta: meta,
      unread: chatUnread(meta, me, meta.lastSender === 'coach')
    });
  });
  return rows;
}

/* صفوف المتخصص: الخاص بتاعه + جروبات فرق عملاءه */
async function chatInboxRowsCoach() {
  const me = chatMe();
  const rows = [];
  let clientDocs = [];
  try {
    const cl = await fetchMyClientDocs();
    clientDocs = filterMyClients(cl.docs);
  } catch (error) { clientDocs = []; }
  const info = {};
  chatMyClients = clientDocs.map(function (d) {
    const data = d.data() || {};
    const row = { email: d.id, name: data.name || d.id, photo: data.photo || '' };
    info[d.id] = row;
    getChatPhotoCache()['c:' + d.id] = row.photo;
    return row;
  }).sort(function (a, b) { return String(a.name).localeCompare(String(b.name), readLang()); });

  try {
    const dms = await getDocs(query(collection(db, 'dms'), where('providerEmail', '==', me)));
    dms.forEach(function (d) {
      const meta = d.data() || {};
      const ce = meta.clientEmail;
      if (!ce) return;
      const who = info[ce] || { name: meta.clientName || clientNameOf(ce), photo: '' };
      rows.push({
        th: { kind: 'dm', id: d.id, clientEmail: ce, providerEmail: me, name: who.name, sub: '', photo: who.photo, clientName: who.name },
        kind: 'dm', name: who.name, sub: t('chat_private'), photo: who.photo,
        meta: meta,
        unread: chatUnread(meta, me, meta.lastSender === 'client')
      });
    });
  } catch (error) { /* لسه مفيش */ }

  try {
    /*
     * الإدارة بتقرا كل محادثات الفرق. المتخصص بيقرا محادثات عملاءه بس
     * (القواعد مش بتسمحله يقرا المجموعة كلها) — مستند لكل عميل متابع معاه
     */
    const allowAll = isFullAdminAccount();
    let chatDocs = [];
    if (allowAll) {
      chatDocs = (await getDocs(collection(db, 'chats'))).docs;
    } else {
      const got = await Promise.all(Object.keys(info).map(function (ce) {
        return getDoc(doc(db, 'chats', ce)).catch(function () { return null; });
      }));
      chatDocs = got.filter(function (snap) { return snap && snap.exists(); });
    }
    chatDocs.forEach(function (item) {
      const meta = item.data() || {};
      const ce = meta.clientEmail || item.id;
      if (!ce || (!allowAll && !info[ce])) return;
      if (!meta.lastMessageAt) return;
      const who = info[ce] || { name: clientNameOf(ce) };
      rows.push({
        th: { kind: 'team', id: ce, clientEmail: ce, clientName: who.name },
        kind: 'team', name: fill('chat_team_of', { name: who.name }), sub: t('chat_team_sub_coach'),
        meta: meta,
        unread: chatUnread(meta, me, meta.lastSender === 'client')
      });
    });
  } catch (error) { /* تجاهل */ }
  return rows;
}

export async function loadChatInbox() {
  chatInboxList.innerHTML = '';
  chatInboxEmpty.classList.add('hidden');
  const loading = document.createElement('p');
  loading.className = 'hint-text wa-loading';
  loading.textContent = t('loading');
  chatInboxList.appendChild(loading);
  chatInboxFailed = false;
  const coach = chatViewerIsCoach();
  document.getElementById('chat-new-btn').classList.toggle('hidden', !coach);
  try {
    /* قراءة القائمة بتفشل أحيانًا أول مرة، وإعادة المحاولة واحدة بتوفر على المدرب
       إنه يشوف «لا توجد محادثات بعد» وهو عنده محادثات فعلًا */
    chatInboxRows = await readWithRetry(function () {
      return coach ? chatInboxRowsCoach() : chatInboxRowsClient();
    }, 2);
  } catch (error) {
    chatInboxRows = [];
    chatInboxFailed = true;
  }
  paintChatInbox();
  companyRows = [];
  if (!coach) companyChatList(db, 'clientEmail', chatMe()).then(function (rows) { companyRows = rows; paintCompanyRows(); }, function () {});
}

let companyRows = [];
function paintCompanyRows() {
  chatInboxList.querySelectorAll('.cch-row').forEach(function (n) { n.remove(); });
  companyRows.forEach(function (r) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'cch-row';
    const name = document.createElement('b');
    name.textContent = r.companyEmail.split('@')[0];
    const last = document.createElement('small');
    last.textContent = r.lastText || '';
    b.append(name, last);
    getDoc(doc(db, 'companies', r.companyEmail)).then(function (s) { if (s.exists() && s.data().name) name.textContent = s.data().name; }, function () {});
    b.addEventListener('click', function () { openCompanyThread({ db: db, me: chatMe(), company: r.companyEmail, client: chatMe(), companyName: name.textContent, clientName: readClientName() }); });
    chatInboxList.appendChild(b);
  });
  if (companyRows.length) chatInboxEmpty.classList.add('hidden');
}

function chatPreviewOf(row) {
  const meta = row.meta || {};
  if (!meta.lastMessageAt) return row.kind === 'dm' ? t('chat_say_hi') : t('chat_team_sub');
  const mineLast = meta.lastSenderEmail ? meta.lastSenderEmail === chatMe()
    : (chatViewerIsCoach() ? meta.lastSender === 'coach' : meta.lastSender === 'client');
  let prefix = '';
  if (mineLast) prefix = t('chat_you') + ': ';
  else if (meta.lastSender === 'ai') prefix = t('chat_sender_ai') + ': ';
  return prefix + String(meta.lastMessage || '');
}

function paintChatInbox() {
  chatInboxList.innerHTML = '';
  if (companyRows.length) queueMicrotask(paintCompanyRows);
  const q = chatInboxSearch ? chatInboxSearch.value.trim().toLowerCase() : '';

  /* المدرب بيختار عميل يبدأ معاه محادثة */
  if (chatInboxPicking) {
    const head = document.createElement('p');
    head.className = 'wa-pick-head';
    head.textContent = t('chat_pick_client');
    chatInboxList.appendChild(head);
    const list = chatMyClients.filter(function (c) {
      return !q || String(c.name).toLowerCase().indexOf(q) !== -1 || c.email.indexOf(q) !== -1;
    });
    list.forEach(function (c) {
      chatInboxList.appendChild(chatInboxItem({
        kind: 'dm', name: c.name, photo: c.photo, sub: '', meta: {},
        th: { kind: 'dm', id: chatDmId(c.email, chatMe()), clientEmail: c.email, providerEmail: chatMe(), name: c.name, photo: c.photo, clientName: c.name }
      }, true));
    });
    chatInboxEmpty.classList.toggle('hidden', list.length > 0);
    return;
  }

  const rows = chatInboxRows.filter(function (r) {
    return !q || String(r.name).toLowerCase().indexOf(q) !== -1 || String((r.th && r.th.clientEmail) || '').indexOf(q) !== -1;
  }).sort(function (a, b) {
    const ta = String((a.meta && a.meta.lastMessageAt) || '');
    const tb = String((b.meta && b.meta.lastMessageAt) || '');
    if (a.kind === 'team' && !chatViewerIsCoach()) return -1;
    if (b.kind === 'team' && !chatViewerIsCoach()) return 1;
    if (ta !== tb) return tb.localeCompare(ta);
    return String(a.name).localeCompare(String(b.name), readLang());
  });

  chatInboxEmpty.textContent = (!rows.length && chatInboxFailed) ? t('chat_inbox_failed') : t('chat_inbox_empty');
  chatInboxEmpty.classList.toggle('hidden', rows.length > 0);
  rows.forEach(function (row) { chatInboxList.appendChild(chatInboxItem(row, false)); });
}

function chatInboxItem(row, picking) {
  const item = document.createElement('button');
  item.type = 'button';
  item.className = 'wa-item' + (row.unread ? ' unread' : '');
  item.setAttribute('data-kind', row.kind);
  item.setAttribute('data-thread', row.th.id);

  const av = document.createElement('div');
  chatAvatar(av, row.name, row.photo, row.kind);
  item.appendChild(av);

  const main = document.createElement('div');
  main.className = 'wa-item-main';
  const top = document.createElement('div');
  top.className = 'wa-item-top';
  const name = document.createElement('span');
  name.className = 'wa-item-name';
  name.textContent = row.name;
  top.appendChild(name);
  const meta = row.meta || {};
  if (meta.lastMessageAt) {
    const time = document.createElement('span');
    time.className = 'wa-item-time';
    time.textContent = chatListTime(meta.lastMessageAt);
    top.appendChild(time);
  }
  main.appendChild(top);

  const bottom = document.createElement('div');
  bottom.className = 'wa-item-bottom';
  const preview = document.createElement('span');
  preview.className = 'wa-item-preview';
  preview.textContent = picking ? (row.sub || t('chat_private')) : chatPreviewOf(row);
  bottom.appendChild(preview);
  if (row.sub && !picking) {
    const tag = document.createElement('span');
    tag.className = 'wa-item-tag';
    tag.textContent = row.sub;
    bottom.appendChild(tag);
  }
  if (row.unread) {
    const dot = document.createElement('span');
    dot.className = 'wa-unread';
    bottom.appendChild(dot);
  }
  main.appendChild(bottom);
  item.appendChild(main);

  item.addEventListener('click', function () {
    chatInboxPicking = false;
    openChat(Object.assign({}, row.th), chatInboxScreen);
  });
  return item;
}
