/*
 * المساعد الذكي (AI) لشات ADAM
 * ================================
 * الوظيفة دي بتشتغل تلقائيًا كل ما العميل يبعت رسالة جديدة في شاته،
 * وبتردّ عليه فورًا باستخدام OpenAI — إلا لو مدربه رد قبلها هو، ساعتها
 * سايبينلها للمدرب وملناش دعوة.
 *
 * لازم قبل ما تشتغل:
 *   1) مشروع Firebase بتاعك يبقى على خطة Blaze (مدفوعة على حسب الاستخدام).
 *   2) عندك مفتاح API من OpenAI (platform.openai.com/api-keys) وحساب عليه
 *      وسيلة دفع مفعّلة هناك.
 *   3) تحط المفتاح ده كـ secret (مش تكتبه في الكود خالص):
 *        firebase functions:secrets:set OPENAI_API_KEY
 *   4) بعد كده تنشر الوظيفة:
 *        firebase deploy --only functions
 *
 * الشرح الكامل خطوة بخطوة موجود في ملف AI_CHAT_SETUP.md
 */

const { onDocumentCreated, onDocumentWritten } = require('firebase-functions/v2/firestore');
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');
const { logger } = require('firebase-functions');
const admin = require('firebase-admin');

admin.initializeApp();
const db = admin.firestore();

const OPENAI_API_KEY = defineSecret('OPENAI_API_KEY');

// اسم الموديل — gpt-4o-mini رخيص وسريع ومناسب لشات دعم زي ده.
// لو حبيت موديل تاني من OpenAI غيّر الاسم هنا بس.
const OPENAI_MODEL = 'gpt-4o-mini';

const SYSTEM_PROMPT = `
انت المساعد الذكي جوه تطبيق ADAM — منصة تدريب رياضي وتأهيل من الإصابات
وتغذية واستشارات طبية، بيديرها مدربين ومتخصصين حقيقيين.

دورك: ترد على أسئلة العميل بسرعة وبشكل ودود ومفيد، باللهجة اللي بيكتب
بيها العميل (لو كتب عربي رد عربي، لو كتب إنجليزي رد إنجليزي).

قواعد مهمة جدًا لازم تلتزم بيها:
- انت مساعد بيساعد، مش دكتور ومش مدرب فعلي. متديش تشخيص طبي ولا تقول
  للعميل ياخد دوا معين أو يوقف دوا. لو حد بيتكلم عن ألم أو إصابة أو أي
  حاجة صحية، اطمنه بسرعة واقترح عليه يستنى ردّ مدربه أو المتخصص المتابع
  حالته، أو يبلّغ عن الإصابة من زرار "بلّغ عن إصابة" في التطبيق.
- متديش قرار في حاجة خاصة بالفلوس أو الاشتراك أو الأسعار أو الاسترجاع —
  قول للعميل إن مدربه هيتابع معاه ده بنفسه.
- لو مش متأكد من إجابة سؤال، قول بصراحة إنك مش متأكد واقترح إنه يستنى
  المدرب يرد بدل ما تخمّن.
- خلي ردودك قصيرة ومباشرة (2-4 جمل غالبًا)، من غير حشو.
`.trim();

/**
 * بيجيب آخر رسايل الشات (حد أقصى limit) عشان يديها لـ OpenAI كسياق للمحادثة
 */
async function fetchRecentMessages(email, limit) {
  const snap = await db
    .collection('chats').doc(email).collection('messages')
    .orderBy('createdAt', 'desc')
    .limit(limit)
    .get();

  return snap.docs.map(function (docSnap) { return docSnap.data(); }).reverse();
}

exports.onChatMessageCreated = onDocumentCreated(
  {
    document: 'chats/{email}/messages/{messageId}',
    secrets: [OPENAI_API_KEY]
  },
  async function (event) {
    // Off unless the owner sets settings/server.aiTrigger = true.
    // The screen uses the callable aiReply instead, so this does not
    // double-charge OpenAI by default.
    const cfg = await db.collection('settings').doc('server').get();
    if (!cfg.exists || cfg.get('aiTrigger') !== true) return;

    const snapshot = event.data;
    if (!snapshot) return;

    const message = snapshot.data();
    const email = event.params.email;

    // بنردّ بالذكاء الاصطناعي بس على رسايل العميل — مش على رد المدرب
    // ولا على رد المساعد نفسه (عشان منعملش لوب لا نهائي)
    if (!message || message.sender !== 'client') return;

    let clientName = '';
    try {
      const clientDoc = await db.collection('clients').doc(email).get();
      if (clientDoc.exists) clientName = clientDoc.data().name || '';
    } catch (error) {
      logger.warn('تعذر قراءة بيانات العميل', error);
    }

    let history = [];
    try {
      history = await fetchRecentMessages(email, 12);
    } catch (error) {
      logger.error('تعذر قراءة سجل الشات', error);
      return;
    }

    const openAiMessages = [
      { role: 'system', content: SYSTEM_PROMPT + (clientName ? ('\nاسم العميل: ' + clientName) : '') }
    ];
    history.forEach(function (item) {
      if (!item || !item.text) return;
      if (item.sender === 'client') {
        openAiMessages.push({ role: 'user', content: item.text });
      } else {
        // رسايل المدرب والمساعد الذكي القديمة بتتحط كـ "assistant" عشان
        // الموديل يعرف اتقال ايه قبل كده ومايكررش نفس الكلام
        openAiMessages.push({ role: 'assistant', content: item.text });
      }
    });

    let replyText = '';
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + OPENAI_API_KEY.value()
        },
        body: JSON.stringify({
          model: OPENAI_MODEL,
          messages: openAiMessages,
          max_tokens: 300,
          temperature: 0.6
        })
      });

      if (!response.ok) {
        const errorBody = await response.text();
        logger.error('OpenAI API error', response.status, errorBody);
        return;
      }

      const data = await response.json();
      replyText = (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content || '').trim();
    } catch (error) {
      logger.error('فشل استدعاء OpenAI', error);
      return;
    }

    if (!replyText) return;

    const nowIso = new Date().toISOString();
    await db.collection('chats').doc(email).collection('messages').add({
      sender: 'ai',
      text: replyText,
      createdAt: nowIso
    });
    await db.collection('chats').doc(email).set({
      clientEmail: email,
      lastMessage: replyText,
      lastMessageAt: nowIso,
      lastSender: 'ai'
    }, { merge: true });
  }
);

function requireUser(request) {
  if (!request.auth || !request.auth.token || !request.auth.token.email) {
    throw new HttpsError('unauthenticated', 'Sign in required');
  }
  return request.auth.token.email.toLowerCase();
}

exports.aiReply = onCall({ secrets: [OPENAI_API_KEY] }, async function (request) {
  const email = requireUser(request);
  const asked = String((request.data && request.data.clientEmail) || email).toLowerCase();
  if (asked !== email) throw new HttpsError('permission-denied', 'Own chat only');
  const text = String((request.data && request.data.text) || '').slice(0, 2000);
  if (!text) throw new HttpsError('invalid-argument', 'Empty message');
  let key = '';
  try { key = OPENAI_API_KEY.value(); } catch (error) { key = ''; }
  if (!key) throw new HttpsError('failed-precondition', 'AI key is not set');
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: text }
      ],
      max_tokens: 300,
      temperature: 0.6
    })
  });
  if (!response.ok) throw new HttpsError('internal', 'AI request failed');
  const data = await response.json();
  const reply = (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content || '').trim();
  return { reply: reply };
});

exports.uploadUserFile = onCall(async function (request) {
  const email = requireUser(request);
  const client = String((request.data && request.data.client) || email).toLowerCase();
  if (client !== email) throw new HttpsError('permission-denied', 'Own files only');
  const mime = String((request.data && request.data.mime) || '');
  if (!/^(image\/(jpeg|png|webp|heic|heif)|application\/pdf|audio\/)/.test(mime)) {
    throw new HttpsError('invalid-argument', 'File type not allowed');
  }
  const b64 = String((request.data && request.data.data) || '');
  const buf = Buffer.from(b64, 'base64');
  if (!buf.length || buf.length > 8 * 1024 * 1024) throw new HttpsError('invalid-argument', 'File size');
  const path = 'clients/' + email + '/files/' + Date.now() + '-' + String((request.data && request.data.name) || 'file').replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 80);
  await admin.storage().bucket().file(path).save(buf, { contentType: mime, resumable: false });
  return { storagePath: path, name: request.data.name || 'file', mime: mime, size: buf.length };
});

exports.getUserFile = onCall(async function (request) {
  const email = requireUser(request);
  const path = String((request.data && request.data.storagePath) || '');
  if (path.indexOf('clients/' + email + '/') !== 0) throw new HttpsError('permission-denied', 'Own files only');
  const [buf] = await admin.storage().bucket().file(path).download();
  return { data: buf.toString('base64'), mime: 'application/octet-stream' };
});

function classPublicFrom(cls) {
  const image = (typeof cls.image === 'string' && cls.image.indexOf('data:') !== 0) ? cls.image : '';
  return {
    name: cls.name || '',
    sport: cls.sport || '',
    mode: cls.mode === 'online' ? 'online' : 'place',
    date: cls.date || '',
    time: cls.time || '',
    durationMin: Number(cls.durationMin) || 0,
    place: cls.place || '',
    mapUrl: cls.mapUrl || '',
    onlineUrl: cls.onlineUrl || '',
    coachName: cls.coachName || '',
    price: Number(cls.price) || 0,
    capacity: Number(cls.capacity) || 0,
    memberCount: Number(cls.memberCount) || 0,
    status: cls.status === 'cancelled' ? 'cancelled' : 'open',
    image: image,
    exercises: Array.isArray(cls.exercises) ? cls.exercises : []
  };
}

// Copies a class to the client-visible card, including classes saved before this screen was opened.
exports.onClassWritten = onDocumentWritten('classes/{classId}', async function (event) {
  const id = event.params.classId;
  if (!event.data.after.exists) {
    const members = await db.collection('classes').doc(id).collection('members').get();
    const batch = db.batch();
    members.forEach(function (item) { batch.delete(item.ref); });
    batch.delete(db.collection('classPublic').doc(id));
    await batch.commit();
    return;
  }
  const cls = event.data.after.data() || {};
  const seats = Array.isArray(cls.members) ? cls.members.length : (Number(cls.memberCount) || 0);
  await db.collection('classPublic').doc(id).set(Object.assign(classPublicFrom(cls), { memberCount: seats }), { merge: true });
});

// Booking notice for the coach and the member. Runs only after this function is deployed.
exports.onClassMemberCreated = onDocumentCreated('classes/{classId}/members/{memberEmail}', async function (event) {
  const memberEmail = String(event.params.memberEmail || '').toLowerCase();
  const clsSnap = await db.collection('classes').doc(event.params.classId).get();
  const cls = clsSnap.exists ? clsSnap.data() : {};
  const coach = String(cls.coachEmail || '').toLowerCase();
  const name = cls.name || '';
  const when = [cls.date, cls.time].filter(Boolean).join(' ');
  const text = {
    ar: { t: 'حجز كلاس', b: (name + (when ? ' — ' + when : '')).slice(0, 160) },
    en: { t: 'Class booking', b: (name + (when ? ' — ' + when : '')).slice(0, 160) }
  };
  const createdAt = new Date().toISOString();
  const writes = [];
  if (coach && coach !== memberEmail) {
    writes.push(db.collection('notifications').add({
      to: coach, from: memberEmail, type: 'class_book', text: text,
      target: 'classes', about: event.params.classId, aboutName: name, createdAt: createdAt, read: false
    }));
  }
  writes.push(db.collection('notifications').add({
    to: memberEmail, from: coach || memberEmail, type: 'class_book', text: text,
    target: 'classes', about: event.params.classId, aboutName: name, createdAt: createdAt, read: false
  }));
  await Promise.all(writes);
});
