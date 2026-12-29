/*
 * ADAM — مستندات المتخصص والشركة (شاشتا 11 و14)
 * docsUpload/{email}/files/{id} = { kind, name, mime, status:'new', createdAt }
 * docsUpload/{email}/data/{id}  = { mime, data }  (base64، أقل من مليون حرف)
 * القواعد: صاحبها والإدارة فقط. الإدارة وحدها تغيّر الحالة.
 */
import { doc, collection, getDocs, setDoc, updateDoc, getDoc } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

const TX = {
  ar: {
    title: 'المستندات', hint: 'صورة أو PDF، تُحفظ بأمان ولا يراها إلا أنت وإدارة ADAM. حالة المراجعة تظهر هنا، ونرد خلال يومي عمل.', certificate: 'ارفع الشهادة', register: 'السجل أو الترخيص', photo: 'صورة شخصية',
    new: 'قيد المراجعة', approved: 'تمت المراجعة', rejected: 'مرفوض، ارفع نسخة أوضح', sending: 'جارٍ الرفع…', big: 'الملف كبير. ارفع صورة أو PDF أصغر من 700 كيلوبايت.',
    bad: 'ارفع صورة أو ملف PDF فقط.', failed: 'تعذّر الرفع. تأكد من تأكيد بريدك ومن الاتصال ثم أعد المحاولة.',
    admin_btn: 'المستندات', admin_none: 'لا توجد مستندات مرفوعة.', approve: 'اعتمد', reject: 'ارفض', view: 'افتح'
  },
  en: {
    title: 'Documents', hint: 'Image or PDF, stored safely; only you and ADAM admin see it. The review status shows here, and we reply within two working days.', certificate: 'Upload certificate', register: 'Registration or licence', photo: 'Personal photo',
    new: 'Under review', approved: 'Reviewed', rejected: 'Rejected, upload a clearer copy', sending: 'Uploading…', big: 'File too large. Use an image or a PDF under 700 KB.',
    bad: 'Upload an image or a PDF only.', failed: 'Upload failed. Check that your email is verified and you are online, then try again.',
    admin_btn: 'Documents', admin_none: 'No documents uploaded.', approve: 'Approve', reject: 'Reject', view: 'Open'
  }
};
const PICS = { certificate: 'assets/c/gym-coaches.webp', register: 'assets/c/comp-gym.webp', photo: 'assets/c/gym-members.webp' };
const MAX = 990000;

function tx(lang, k) { return (TX[lang] || TX.ar)[k] || TX.ar[k] || k; }
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
function readB64(blob) { return new Promise(function (res, rej) { const r = new FileReader(); r.onload = function () { res(String(r.result).split(',')[1] || ''); }; r.onerror = rej; r.readAsDataURL(blob); }); }
function shrinkImage(file) {
  return new Promise(function (resolve, reject) {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = function () {
      let max = 1600, out = '';
      for (let i = 0; i < 7; i++) {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        out = c.toDataURL('image/jpeg', 0.8).split(',')[1];
        if (out.length < MAX) break;
        max = Math.round(max * 0.8);
      }
      URL.revokeObjectURL(url);
      resolve(out);
    };
    img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('bad')); };
    img.src = url;
  });
}
async function listFiles(db, email) {
  try {
    const s = await getDocs(collection(db, 'docsUpload', email, 'files'));
    return s.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); }).sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
  } catch (e) { return []; }
}

/* قائمة رفع المستندات في ملف المتخصص أو لوحة الشركة */
export async function mountDocs(box, opts) {
  if (!box || !opts.email) return;
  const lang = opts.lang, email = String(opts.email).toLowerCase(), key = email + '|' + opts.kinds.join() + '|' + lang;
  if (box.dataset.key === key && box.children.length) return;
  box.dataset.key = key;
  box.innerHTML = '';
  box.classList.add('du');
  const msg = el('p', 'du-msg'); msg.setAttribute('aria-live', 'polite');
  const list = el('ul', 'du-list');
  box.append(el('h3', 'du-h', tx(lang, 'title')), el('p', 'du-hint', tx(lang, 'hint')));
  opts.kinds.forEach(function (kind) {
    const label = el('label', 'du-pick');
    const img = el('img'); img.src = PICS[kind]; img.alt = ''; img.setAttribute('aria-hidden', 'true');
    const text = el('span'); text.append(el('b', '', tx(lang, kind)), el('small', '', 'PDF / JPG'));
    const input = el('input'); input.type = 'file'; input.accept = 'image/*,application/pdf'; input.className = 'du-file';
    input.addEventListener('change', async function () {
      const file = input.files && input.files[0];
      input.value = '';
      if (!file) return;
      const pdf = file.type === 'application/pdf';
      if (!pdf && !/^image\//.test(file.type)) { msg.textContent = tx(lang, 'bad'); return; }
      msg.textContent = tx(lang, 'sending');
      try {
        const data = pdf ? await readB64(file) : await shrinkImage(file);
        if (!data || data.length >= MAX) { msg.textContent = tx(lang, 'big'); return; }
        const id = 'doc_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
        const mime = pdf ? 'application/pdf' : 'image/jpeg';
        /* البيانات الأول: أي ملف ظاهر في القائمة له بيانات */
        await setDoc(doc(opts.db, 'docsUpload', email, 'data', id), { mime: mime, data: data });
        await setDoc(doc(opts.db, 'docsUpload', email, 'files', id), { kind: kind, name: String(file.name || kind).slice(0, 80), mime: mime, status: 'new', createdAt: new Date().toISOString() });
        msg.textContent = '';
        await paint();
      } catch (e) { msg.textContent = tx(lang, 'failed'); }
    });
    label.append(img, text, input);
    box.appendChild(label);
  });
  box.append(msg, list);
  async function paint() {
    const files = await listFiles(opts.db, email);
    list.innerHTML = '';
    files.forEach(function (f) {
      const li = el('li');
      li.append(el('span', '', tx(lang, f.kind) + ' · ' + f.name), el('em', 'du-st du-' + f.status, tx(lang, f.status)));
      list.appendChild(li);
    });
  }
  await paint();
}

/* للإدارة: زر «المستندات» على بطاقة الطلب، يعرض الملفات ويغيّر حالتها */
export function adminDocs(card, db, email, lang) {
  email = String(email || '').toLowerCase();
  if (!email) return;
  const open = el('button', 'secondary du-admin', tx(lang, 'admin_btn')); open.type = 'button'; open.dataset.du = 'open';
  const box = el('div', 'du hidden');
  card.append(open, box);
  async function paint() {
    const files = await listFiles(db, email);
    box.innerHTML = '';
    if (!files.length) { box.appendChild(el('p', 'du-hint', tx(lang, 'admin_none'))); return; }
    files.forEach(function (f) {
      const row = el('div', 'du-row');
      row.append(el('span', '', tx(lang, f.kind) + ' · ' + f.name), el('em', 'du-st du-' + f.status, tx(lang, f.status)));
      const view = el('button', 'secondary', tx(lang, 'view')); view.type = 'button'; view.dataset.du = 'view';
      view.addEventListener('click', async function () {
        try {
          const s = await getDoc(doc(db, 'docsUpload', email, 'data', f.id));
          if (!s.exists()) return;
          const bin = atob(s.data().data);
          const bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          const url = URL.createObjectURL(new Blob([bytes], { type: s.data().mime === 'application/pdf' ? 'application/pdf' : 'image/jpeg' }));
          const a = el('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.click();
          setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
        } catch (e) { /* مفيش نت */ }
      });
      row.appendChild(view);
      [['approve', 'approved'], ['reject', 'rejected']].forEach(function (x) {
        if (f.status === x[1]) return;
        const b = el('button', x[0] === 'approve' ? '' : 'secondary', tx(lang, x[0])); b.type = 'button'; b.dataset.du = x[0];
        b.addEventListener('click', async function () {
          b.disabled = true;
          try { await updateDoc(doc(db, 'docsUpload', email, 'files', f.id), { status: x[1], reviewedAt: new Date().toISOString() }); } catch (e) { b.disabled = false; }
          await paint();
        });
        row.appendChild(b);
      });
      box.appendChild(row);
    });
  }
  open.addEventListener('click', function () { box.classList.toggle('hidden'); if (!box.classList.contains('hidden')) paint(); });
}
