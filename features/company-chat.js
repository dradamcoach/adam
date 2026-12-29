/*
 * «محادثة الشركة»: العميل يبدأ من صفحة الشركة في «استكشف»، والشركة ترد من لوحتها.
 * المستند companyChats/{companyEmail__clientEmail} ورسائله تحته. قاعدة السيرفر
 * لو لسه ماتنشرتش القراءة بترترفض، فالأزرار كلها بتفضل مخفية.
 */
import { collection, doc, getDocs, setDoc, addDoc, deleteDoc, onSnapshot, query, where, orderBy, limitToLast } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

const MAX = 1000;
const L = (ar, en) => ((document.documentElement.lang || 'ar').indexOf('en') === 0 ? en : ar);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const threadId = (company, client) => company + '__' + client;

export async function companyChatList(db, field, me) {
  const snap = await getDocs(query(collection(db, 'companyChats'), where(field, '==', me)));
  return snap.docs.map((d) => Object.assign({ id: d.id }, d.data()))
    .sort((a, b) => String(b.lastAt || '').localeCompare(String(a.lastAt || '')));
}

/* حذف الحساب: محادثاته ورسائلها */
export async function deleteCompanyChats(db, me) {
  const rows = await companyChatList(db, 'clientEmail', me);
  for (const row of rows) {
    const msgs = await getDocs(collection(db, 'companyChats', row.id, 'messages'));
    for (const m of msgs.docs) await deleteDoc(m.ref);
    await deleteDoc(doc(db, 'companyChats', row.id));
  }
}

function sheet(title) {
  const old = document.getElementById('company-chat');
  if (old && old.cchClose) old.cchClose();
  const ov = el('div', 'cch');
  ov.id = 'company-chat';
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-modal', 'true');
  ov.setAttribute('dir', L('rtl', 'ltr'));
  const head = el('div', 'cch-head');
  const back = el('button', 'cch-back', L('→', '←'));
  back.type = 'button';
  back.setAttribute('aria-label', L('رجوع', 'Back'));
  head.append(back, el('h2', '', title));
  const body = el('div', 'cch-body');
  ov.append(head, body);
  document.body.appendChild(ov);
  let stop = null;
  ov.cchClose = () => { if (stop) stop(); stop = null; ov.remove(); };
  back.addEventListener('click', () => ov.cchClose());
  return { ov: ov, body: body, onClose: (fn) => { stop = fn; } };
}

/* o: { db, me, company, client, companyName, clientName, asCompany, problem(error) } */
export function openCompanyThread(o) {
  const s = sheet(o.asCompany ? (o.clientName || L('عميل', 'Client')) : (o.companyName || L('الشركة', 'Company')));
  const id = threadId(o.company, o.client);
  const list = el('div', 'cch-list');
  const note = el('p', 'cch-note');
  const form = el('form', 'cch-form');
  const input = el('input');
  input.maxLength = MAX;
  input.placeholder = L('اكتب رسالتك', 'Write your message');
  const send = el('button', '', L('إرسال', 'Send'));
  send.type = 'submit';
  form.append(input, send);
  s.body.append(list, note, form);

  let exists = false, stop = null;
  const listen = () => {
    if (stop) return;
    stop = onSnapshot(query(collection(o.db, 'companyChats', id, 'messages'), orderBy('createdAt'), limitToLast(100)), (snap) => {
      list.innerHTML = '';
      snap.docs.forEach((d) => {
        const m = d.data();
        const b = el('div', 'cch-msg' + (m.from === o.me ? ' mine' : ''), m.text);
        list.appendChild(b);
      });
      list.scrollTop = list.scrollHeight;
    }, () => { note.textContent = L('تعذّر تحميل الرسائل.', 'Could not load the messages.'); });
  };
  s.onClose(() => { if (stop) stop(); });
  companyChatList(o.db, o.asCompany ? 'companyEmail' : 'clientEmail', o.me).then((rows) => {
    exists = rows.some((r) => r.id === id);
    if (exists) listen();
    else note.textContent = L('اكتب سؤالك، وستصلك إجابة الشركة هنا.', 'Ask your question; the company replies here.');
  }).catch(() => { note.textContent = L('المحادثة غير متاحة الآن.', 'Chat is not available right now.'); });

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const text = input.value.trim().slice(0, MAX);
    if (!text) return;
    send.disabled = true;
    note.textContent = '';
    const now = new Date().toISOString();
    try {
      const head = { lastText: text.slice(0, 120), lastFrom: o.me, lastAt: now };
      if (!exists) {
        await setDoc(doc(o.db, 'companyChats', id), Object.assign({ clientEmail: o.client, companyEmail: o.company, clientName: String(o.clientName || '').slice(0, 40) }, head));
        exists = true;
      } else await setDoc(doc(o.db, 'companyChats', id), head, { merge: true });
      await addDoc(collection(o.db, 'companyChats', id, 'messages'), { from: o.me, text: text, createdAt: now });
      input.value = '';
      listen();
    } catch (error) {
      note.textContent = o.problem ? o.problem(error) : L('لم تُرسل الرسالة. حاول مرة أخرى.', 'The message was not sent. Try again.');
    }
    send.disabled = false;
  });
}

/* صندوق رسائل الشركة */
export async function openCompanyInbox(o) {
  const s = sheet(L('رسائل العملاء', 'Client messages'));
  const list = el('div', 'cch-list');
  s.body.appendChild(list);
  try {
    const rows = await companyChatList(o.db, 'companyEmail', o.me);
    if (!rows.length) list.appendChild(el('p', 'cch-note', L('لا توجد رسائل بعد.', 'No messages yet.')));
    rows.forEach((r) => {
      const b = el('button', 'cch-row');
      b.type = 'button';
      b.append(el('b', '', r.clientName || r.clientEmail), el('small', '', r.lastText || ''));
      b.addEventListener('click', () => openCompanyThread({ db: o.db, me: o.me, company: o.me, client: r.clientEmail, clientName: r.clientName, asCompany: true, problem: o.problem }));
      list.appendChild(b);
    });
  } catch (error) {
    list.appendChild(el('p', 'cch-note', L('المحادثات غير متاحة الآن.', 'Chats are not available right now.')));
  }
}
