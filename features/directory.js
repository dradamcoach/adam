/*
 * دليل المتخصصين: طلب الإدراج وشاشة الاعتماد.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من initDirectory().
 */
import { doc, collection, getDocs, query, where } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getDoc } from './db-read.js?v=1';
import { specialtyName } from '../providers.js';

let getDocsCached, setDoc, addDoc, deleteDoc, db, providerSpecialties, providerFromDoc, isFullAdminAccount, planEl, planSheetOpen, getLang, getCurrentProviderEmail, getCurrentProviderSpecialty, getCurrentProviderSpecialties;

export function initDirectory(deps) {
  ({ getDocsCached, setDoc, addDoc, deleteDoc, db, providerSpecialties, providerFromDoc, isFullAdminAccount, planEl, planSheetOpen, getLang, getCurrentProviderEmail, getCurrentProviderSpecialty, getCurrentProviderSpecialties } = deps);
}

/* ============================================================
   دليل المتخصصين — طلب إدراج صفحتي (اختياري)
   صاحب الصفحة بيقدّم طلب، والإدارة توافق أو ترفض. التليفون والمستندات
   اختيارية وبتظهر للزوار بس لو صاحب الصفحة وافق. لازم قواعد
   directoryRequests تتنشر الأول، وإلا الإرسال هيرجع permission denied.
   ============================================================ */
const DIR_KINDS = [
  ['coach', 'مدرب', 'Coach'], ['specialist', 'أخصائي', 'Specialist'], ['clinic', 'عيادة / مركز', 'Clinic / center'],
  ['store', 'محل / متجر', 'Store'], ['club', 'نادي', 'Club'], ['gym', 'جيم', 'Gym']
];
const DIR_CRED_TYPES = [['certificate', 'شهادة', 'Certificate'], ['license', 'ترخيص مزاولة', 'Practice license'], ['syndicate', 'نقابة', 'Syndicate']];
const DIR_STATE = { pending: ['في انتظار المراجعة', 'Pending review'], approved: ['تمت الموافقة عليه', 'Approved'], rejected: ['رُفض', 'Rejected'] };

function dirClip(v, n) { return String(v == null ? '' : v).trim().slice(0, n); }

function dirBuildRequest(f) {
  const out = {
    action: f.action, kind: f.kind,
    name: { ar: dirClip(f.nameAr, 80), en: dirClip(f.nameEn, 80) },
    headline: { ar: dirClip(f.headAr, 120), en: dirClip(f.headEn, 120) },
    desc: { ar: dirClip(f.descAr, 800), en: dirClip(f.descEn, 800) },
    places: f.city ? [{ city: dirClip(f.city, 60), area: { ar: dirClip(f.areaAr, 80), en: dirClip(f.areaEn, 80) } }] : [],
    modes: f.modes.slice(0, 2), langs: f.langs.slice(0, 2),
    specialties: f.specialties.slice(0, 12).map(function (k) { return dirClip(k, 40); }),
    services: f.services.split(/[\n،,]+/).map(function (x) { return dirClip(x, 80); }).filter(Boolean).slice(0, 20).map(function (x) { return { ar: x, en: x }; }),
    ownerEmail: f.ownerEmail, state: 'pending', createdAt: new Date().toISOString()
  };
  /* التليفون يتبعت بس لو صاحب الصفحة وافق يعرضه */
  if (f.showContact && (f.phone || f.whatsapp)) out.contact = { phone: dirClip(f.phone, 30), whatsapp: dirClip(f.whatsapp, 30) };
  out.credentials = f.credentials.filter(function (c) { return c.title; }).slice(0, 10).map(function (c) {
    return { type: c.type, title: dirClip(c.title, 100), issuer: dirClip(c.issuer, 100), show: !!c.show };
  });
  return out;
}

export async function openDirectoryRequest() {
  const ar = getLang() === 'ar';
  const me = getCurrentProviderEmail();
  if (!me) return;
  const body = planSheetOpen(ar ? 'طلب إدراج صفحتي في الدليل' : 'Request a directory listing');
  const intro = planEl('p', 'hint-text', ar
    ? 'الإدراج اختياري. بعد إرسال الطلب تراجعه الإدارة فتوافق عليه أو ترفضه. لا يظهر شيء للزوار قبل الموافقة، ولا يظهر بريدك الإلكتروني ولا بيانات عملائك أبدًا.'
    : 'Listing is optional. After you send it, the admin reviews it. Nothing is shown to visitors until approved, and your email / client data is never shown.');
  body.appendChild(intro);
  const f = { action: 'add', kind: getCurrentProviderSpecialty() === 'coach' || !getCurrentProviderSpecialty() ? 'coach' : 'specialist', nameAr: '', nameEn: '', headAr: '', headEn: '', descAr: '', descEn: '', city: '', areaAr: '', areaEn: '', modes: ['inperson'], langs: [getLang()], specialties: (getCurrentProviderSpecialties() || []).slice(), services: '', phone: '', whatsapp: '', showContact: false, credentials: [], ownerEmail: me };
  const field = function (label, input) { const l = planEl('label', 'plan-field', label); l.appendChild(input); body.appendChild(l); return input; };
  const txt = function (key, ph, area) {
    const el = document.createElement(area ? 'textarea' : 'input');
    if (area) el.rows = 3;
    el.placeholder = ph || '';
    el.value = f[key] || '';
    el.addEventListener('input', function () { f[key] = el.value; });
    return el;
  };
  const sel = function (opts, key) {
    const s = document.createElement('select');
    opts.forEach(function (o) { const op = document.createElement('option'); op.value = o[0]; op.textContent = ar ? o[1] : o[2]; s.appendChild(op); });
    s.value = f[key];
    s.addEventListener('change', function () { f[key] = s.value; });
    return s;
  };
  /* حسابات المتخصصين: مدرب أو أخصائي أو عيادة فقط؛ الجيم والنادي والمتجر لها لوحة الشركات */
  const dirKinds = isFullAdminAccount() ? DIR_KINDS : DIR_KINDS.filter(function (k) { return ['coach', 'specialist', 'clinic'].indexOf(k[0]) !== -1; });
  if (!dirKinds.some(function (k) { return k[0] === f.kind; })) f.kind = dirKinds[0][0];
  body.classList.add('dir-form');
  const kindRow = planEl('div', 'dir-chips');
  const paintKinds = function () {
    kindRow.textContent = '';
    dirKinds.forEach(function (k) {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = ar ? k[1] : k[2];
      b.className = f.kind === k[0] ? 'on' : ''; b.setAttribute('aria-pressed', f.kind === k[0] ? 'true' : 'false');
      b.addEventListener('click', function () { f.kind = k[0]; paintKinds(); });
      kindRow.appendChild(b);
    });
  };
  paintKinds();
  body.appendChild(kindRow);
  field(ar ? 'الطلب' : 'Request', sel([['add', 'إضافة صفحة جديدة', 'Add a new listing'], ['update', 'تعديل صفحتي المنشورة', 'Update my listing'], ['remove', 'إزالة صفحتي من الدليل', 'Remove my listing']], 'action'));
  field(ar ? 'الاسم (عربي)' : 'Name (Arabic)', txt('nameAr'));
  field(ar ? 'الاسم (إنجليزي)' : 'Name (English)', txt('nameEn'));
  field(ar ? 'سطر تعريف قصير (عربي)' : 'Headline (Arabic)', txt('headAr'));
  field(ar ? 'سطر تعريف قصير (إنجليزي)' : 'Headline (English)', txt('headEn'));
  field(ar ? 'نبذة (عربي)' : 'About (Arabic)', txt('descAr', '', true));
  field(ar ? 'نبذة (إنجليزي)' : 'About (English)', txt('descEn', '', true));
  field(ar ? 'المدينة' : 'City', txt('city'));
  field(ar ? 'المنطقة (عربي)' : 'Area (Arabic)', txt('areaAr'));
  field(ar ? 'المنطقة (إنجليزي)' : 'Area (English)', txt('areaEn'));
  field(ar ? 'الباقات والخدمات (كل واحدة في سطر، ولإظهار السعر اكتب: جلسة واحدة · 45 دقيقة · 250 ج.م)' : 'Packages and services (one per line; to show a price write: One session · 45 min · EGP 250)', txt('services', '', true));

  const checks = function (title, opts, key) {
    const wrap = planEl('div', 'plan-field', title);
    const row = planEl('div', 'dir-checks');
    opts.forEach(function (o) {
      const lab = document.createElement('label');
      const cb = document.createElement('input');
      cb.type = 'checkbox'; cb.checked = f[key].indexOf(o[0]) !== -1;
      cb.addEventListener('change', function () { f[key] = f[key].filter(function (x) { return x !== o[0]; }); if (cb.checked) f[key].push(o[0]); });
      lab.append(cb, document.createTextNode(' ' + (ar ? o[1] : o[2])));
      row.appendChild(lab);
    });
    wrap.appendChild(row); body.appendChild(wrap);
  };
  checks(ar ? 'طريقة الخدمة' : 'Service mode', [['inperson', 'حضوري', 'In person'], ['online', 'أونلاين', 'Online']], 'modes');
  checks(ar ? 'اللغات' : 'Languages', [['ar', 'عربي', 'Arabic'], ['en', 'إنجليزي', 'English']], 'langs');

  /* التليفون: اختياري وبموافقة صاحب الصفحة */
  const contactBox = planEl('div', 'dir-box');
  contactBox.appendChild(planEl('strong', '', ar ? 'وسيلة التواصل (اختياري)' : 'Contact (optional)'));
  const showL = document.createElement('label');
  const showCb = document.createElement('input');
  showCb.type = 'checkbox';
  showL.append(showCb, document.createTextNode(' ' + (ar ? 'أوافق على عرض هذه الأرقام للزوار' : 'I agree to show these numbers to visitors')));
  const ph = document.createElement('input'); ph.type = 'tel'; ph.placeholder = ar ? 'رقم الهاتف' : 'Phone'; ph.setAttribute('dir', 'ltr');
  const wa = document.createElement('input'); wa.type = 'tel'; wa.placeholder = 'WhatsApp'; wa.setAttribute('dir', 'ltr');
  ph.addEventListener('input', function () { f.phone = ph.value; });
  wa.addEventListener('input', function () { f.whatsapp = wa.value; });
  showCb.addEventListener('change', function () { f.showContact = showCb.checked; ph.disabled = wa.disabled = !showCb.checked; });
  ph.disabled = wa.disabled = true;
  contactBox.append(showL, ph, wa);
  body.appendChild(contactBox);

  /* المستندات: شهادة / ترخيص / نقابة — كل مستند ليه اختيار "يظهر للزوار" */
  const credBox = planEl('div', 'dir-box');
  credBox.appendChild(planEl('strong', '', ar ? 'المستندات (اختياري)' : 'Credentials (optional)'));
  credBox.appendChild(planEl('p', 'hint-text', ar ? 'حدد أي مستند يظهر للزوار. علامة "تمت المراجعة" تضيفها الإدارة بعد التأكد.' : 'Choose which credentials visitors can see. The "reviewed" badge is added by the admin after checking.'));
  const credList = planEl('div', 'dir-creds');
  const paintCreds = function () {
    credList.innerHTML = '';
    f.credentials.forEach(function (c, i) {
      const row = planEl('div', 'dir-cred');
      const ty = document.createElement('select');
      DIR_CRED_TYPES.forEach(function (o) { const op = document.createElement('option'); op.value = o[0]; op.textContent = ar ? o[1] : o[2]; ty.appendChild(op); });
      ty.value = c.type; ty.addEventListener('change', function () { c.type = ty.value; });
      const ti = document.createElement('input'); ti.placeholder = ar ? 'اسم المستند' : 'Title'; ti.value = c.title; ti.addEventListener('input', function () { c.title = ti.value; });
      const is = document.createElement('input'); is.placeholder = ar ? 'الجهة المانحة' : 'Issuer'; is.value = c.issuer; is.addEventListener('input', function () { c.issuer = is.value; });
      const shL = document.createElement('label'); const sh = document.createElement('input'); sh.type = 'checkbox'; sh.checked = !!c.show; sh.addEventListener('change', function () { c.show = sh.checked; });
      shL.append(sh, document.createTextNode(' ' + (ar ? 'يظهر للزوار' : 'Show to visitors')));
      const rm = document.createElement('button'); rm.type = 'button'; rm.className = 'link'; rm.textContent = ar ? 'احذفه' : 'Remove';
      rm.addEventListener('click', function () { f.credentials.splice(i, 1); paintCreds(); });
      row.append(ty, ti, is, shL, rm);
      credList.appendChild(row);
    });
  };
  const addCred = document.createElement('button');
  addCred.type = 'button'; addCred.className = 'secondary'; addCred.textContent = ar ? '+ أضف مستندًا' : '+ Add credential';
  addCred.addEventListener('click', function () { if (f.credentials.length >= 10) return; f.credentials.push({ type: 'certificate', title: '', issuer: '', show: false }); paintCreds(); });
  credBox.append(credList, addCred);
  body.appendChild(credBox);

  const msg = planEl('p', 'message', '');
  const send = document.createElement('button');
  send.type = 'button'; send.textContent = ar ? 'أرسل الطلب' : 'Send request';
  send.addEventListener('click', async function () {
    if (f.action !== 'remove' && !(f.nameAr || f.nameEn)) { msg.textContent = ar ? 'اكتب الاسم الأول.' : 'Enter a name first.'; return; }
    send.disabled = true;
    try {
      await addDoc(collection(db, 'directoryRequests'), dirBuildRequest(f));
      msg.textContent = ar ? 'أُرسل الطلب. ستظهر حالته بالأسفل عندما تراجعه الإدارة.' : 'Request sent. Its status will show below once reviewed.';
      loadMine();
    } catch (error) {
      console.error('directory request:', error);
      msg.textContent = ar ? 'تعذّر إرسال الطلب الآن. حاول مرة أخرى بعد قليل.' : 'Could not send the request right now. Please try again shortly.';
    }
    send.disabled = false;
  });
  body.append(send, msg);

  /* طلباتي السابقة */
  const mine = planEl('div', 'dir-mine');
  body.appendChild(mine);
  async function loadMine() {
    mine.innerHTML = '';
    try {
      const snap = await getDocs(query(collection(db, 'directoryRequests'), where('ownerEmail', '==', me)));
      if (snap.empty) return;
      mine.appendChild(planEl('strong', '', ar ? 'طلباتي' : 'My requests'));
      snap.docs.forEach(function (d) {
        const r = d.data();
        const row = planEl('div', 'dir-mine-row');
        const nm = (r.name && (r.name[getLang()] || r.name.ar || r.name.en)) || '';
        row.appendChild(planEl('span', '', (nm || '—') + ' · ' + r.action + ' · ' + (DIR_STATE[r.state] ? DIR_STATE[r.state][ar ? 0 : 1] : r.state)));
        if (r.state === 'pending') {
          const w = document.createElement('button'); w.type = 'button'; w.className = 'link'; w.textContent = ar ? 'اسحب الطلب' : 'Withdraw';
          w.addEventListener('click', async function () { try { await deleteDoc(doc(db, 'directoryRequests', d.id)); loadMine(); } catch (e) { msg.textContent = e.message; } });
          row.appendChild(w);
        }
        mine.appendChild(row);
      });
    } catch (e) { /* القواعد لسه مش منشورة — مفيش طلبات تتعرض */ }
  }
  loadMine();
}



/* ============================================================
   دليل المتخصصين — شاشة الاعتماد (للأدمن بس)
   بتعرض طلبات الإدراج، والأدمن يوافق أو يرفض ويحدد المستندات "تمت مراجعتها".
   الموافقة بتكتب directory/{id} عشوائي (من غير إيميل أبدًا).
   ============================================================ */
function dirPublicDoc(r, verifiedMap) {
  const out = {
    kind: r.kind, name: r.name || {}, headline: r.headline || {}, desc: r.desc || {},
    places: r.places || [], modes: r.modes || [], langs: r.langs || [], specialties: r.specialties || [], services: r.services || [],
    credentials: (r.credentials || []).map(function (c, i) { return { c: c, i: i }; }).filter(function (x) { return x.c.show; }).map(function (x) {
      return { type: x.c.type, title: x.c.title, issuer: x.c.issuer || '', verified: !!verifiedMap[x.i] };
    }),
    status: 'live', updatedAt: new Date().toISOString()
  };
  if (r.contact && (r.contact.phone || r.contact.whatsapp)) out.contact = { phone: r.contact.phone || '', whatsapp: r.contact.whatsapp || '' };
  out.verify = out.credentials.some(function (c) { return c.verified; }) ? 'docs' : '';
  return out;
}


/* ---- ترحيل المتخصصين الحاليين للدليل (معاينة أولًا، ومفيش كتابة إلا بعد ضغطة "انقل") ---- */
export async function dirHashId(email) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('adam-dir:' + String(email).toLowerCase()));
  return 'm_' + Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('').slice(0, 24);
}

async function openDirectoryMigration(host) {
  const ar = getLang() === 'ar';
  host.innerHTML = '';
  const msg = planEl('p', 'message', '');
  host.appendChild(planEl('p', 'hint-text', ar
    ? 'سيُنقل الاسم والتخصصات فقط، دون البريد أو الهاتف أو المستندات. تُنشأ الصفحات مخفية، ويمكنك نشرها واحدة واحدة أو كلها.'
    : 'Only name and specialties are copied — no email, phone or credentials. Pages are created hidden; you can publish them one by one or all.'));
  let rows = [];
  try {
    const snap = await getDocsCached('providers');
    rows = snap.docs.map(providerFromDoc).filter(function (p) { return p.status !== 'blocked' && providerSpecialties(p).length && (p.name || '').trim(); });
  } catch (e) { host.appendChild(planEl('p', 'message', e.message)); return; }
  const list = planEl('div', 'dir-adm');
  const picks = [];
  rows.forEach(function (p) {
    const lab = document.createElement('label');
    lab.className = 'dir-adm-cred';
    const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = true;
    picks.push({ p: p, cb: cb });
    lab.append(cb, document.createTextNode(' ' + p.name + ' · ' + providerSpecialties(p).map(function (k) { return specialtyName(k, getLang()); }).join('، ')));
    list.appendChild(lab);
  });
  const go = document.createElement('button');
  go.type = 'button'; go.textContent = ar ? 'انقل المحدد (' + rows.length + ')' : 'Migrate selected (' + rows.length + ')';
  go.addEventListener('click', async function () {
    if (!confirm(ar ? 'سيُكتب في مجموعة directory (صفحات مخفية). هل تكمل؟' : 'This writes hidden pages to the directory collection. Continue?')) return;
    go.disabled = true;
    let made = 0, skipped = 0;
    try {
      for (let i = 0; i < picks.length; i++) {
        if (!picks[i].cb.checked) continue;
        const p = picks[i].p;
        const id = await dirHashId(p.email);
        const ref = doc(db, 'directory', id);
        const ex = await getDoc(ref);
        if (ex.exists()) { skipped++; continue; }
        const specs = providerSpecialties(p);
        await setDoc(ref, { kind: specs.length === 1 && specs[0] === 'coach' ? 'coach' : 'specialist', name: { ar: p.name, en: p.name }, headline: {}, desc: {}, places: [], modes: [], langs: [], specialties: specs, services: [], credentials: [], status: 'hidden', verify: '', migrated: true, updatedAt: new Date().toISOString() });
        made++;
      }
      msg.textContent = ar ? ('تم: ' + made + ' صفحة جديدة، وتخطّيت ' + skipped + ' موجودة من قبل.') : ('Done: ' + made + ' created, ' + skipped + ' skipped.');
    } catch (e) { msg.textContent = (ar ? 'وقف: ' : 'Stopped: ') + e.message; }
    go.disabled = false;
  });
  host.append(list, go, msg);
}

async function openDirectoryManage(host) {
  const ar = getLang() === 'ar';
  host.innerHTML = '';
  const msg = planEl('p', 'message', '');
  let docs = [];
  try { const snap = await getDocs(collection(db, 'directory')); docs = snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); }); }
  catch (e) { host.appendChild(planEl('p', 'message', e.message)); return; }
  if (!docs.length) host.appendChild(planEl('p', 'hint-text', ar ? 'لا توجد صفحات في الدليل بعد.' : 'No directory pages yet.'));
  const hiddenDocs = docs.filter(function (d) { return d.status !== 'live'; });
  if (hiddenDocs.length > 1) {
    const all = document.createElement('button'); all.type = 'button';
    all.textContent = (ar ? 'انشر كل الصفحات المخفية (' : 'Publish all hidden pages (') + hiddenDocs.length + ')';
    all.addEventListener('click', async function () {
      if (!window.confirm(ar ? 'ستنشر ' + hiddenDocs.length + ' صفحة للعامة في "استكشف". هل أنت متأكد؟' : 'Publish ' + hiddenDocs.length + ' pages publicly in Explore?')) return;
      all.disabled = true;
      try {
        for (let i = 0; i < hiddenDocs.length; i++) await setDoc(doc(db, 'directory', hiddenDocs[i].id), { status: 'live', updatedAt: new Date().toISOString() }, { merge: true });
        openDirectoryManage(host);
      } catch (e) { msg.textContent = e.message; all.disabled = false; }
    });
    host.appendChild(all);
  }
  docs.forEach(function (d) {
    const row = planEl('div', 'dir-mine-row');
    row.appendChild(planEl('span', '', ((d.name && (d.name[getLang()] || d.name.ar)) || '—') + ' · ' + d.kind + ' · ' + (d.status === 'live' ? (ar ? 'منشور' : 'live') : (ar ? 'مخفي' : 'hidden'))));
    const b = document.createElement('button'); b.type = 'button'; b.className = 'link';
    b.textContent = d.status === 'live' ? (ar ? 'أخفِ' : 'Hide') : (ar ? 'انشر' : 'Publish');
    b.addEventListener('click', async function () {
      try { await setDoc(doc(db, 'directory', d.id), { status: d.status === 'live' ? 'hidden' : 'live', updatedAt: new Date().toISOString() }, { merge: true }); openDirectoryManage(host); }
      catch (e) { msg.textContent = e.message; }
    });
    row.appendChild(b);
    host.appendChild(row);
  });
  host.appendChild(msg);
}

export async function openDirectoryAdmin() {
  if (!isFullAdminAccount()) return;
  const ar = getLang() === 'ar';
  const body = planSheetOpen(ar ? 'اعتماد طلبات الدليل' : 'Directory approvals');
  const msg = planEl('p', 'message', '');
  const list = planEl('div', 'dir-adm');
  const tools = planEl('div', 'dir-mine-row');
  const migBtn = document.createElement('button'); migBtn.type = 'button'; migBtn.className = 'secondary'; migBtn.textContent = ar ? 'ترحيل المتخصصين الحاليين' : 'Migrate existing specialists';
  const manBtn = document.createElement('button'); manBtn.type = 'button'; manBtn.className = 'secondary'; manBtn.textContent = ar ? 'صفحات الدليل (نشر/إخفاء)' : 'Directory pages (publish/hide)';
  const sub = planEl('div', '');
  migBtn.addEventListener('click', function () { openDirectoryMigration(sub); });
  manBtn.addEventListener('click', function () { openDirectoryManage(sub); });
  tools.append(migBtn, manBtn);
  body.append(tools, sub, msg, list);
  const nameOf = function (r) { return (r.name && (r.name[getLang()] || r.name.ar || r.name.en)) || '—'; };
  async function load() {
    list.innerHTML = '';
    let reqs = [];
    try {
      const snap = await getDocs(collection(db, 'directoryRequests'));
      reqs = snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); });
    } catch (e) { msg.textContent = (ar ? 'ما قدرتش أقرأ الطلبات: ' : 'Cannot read requests: ') + e.message; return; }
    reqs.sort(function (a, b) { return (a.state === 'pending' ? 0 : 1) - (b.state === 'pending' ? 0 : 1) || String(b.createdAt).localeCompare(String(a.createdAt)); });
    if (!reqs.length) list.appendChild(planEl('p', 'hint-text', ar ? 'لا توجد طلبات.' : 'No requests.'));
    reqs.forEach(function (r) {
      const card = planEl('div', 'dir-adm-card');
      card.appendChild(planEl('strong', '', nameOf(r) + ' · ' + r.kind + ' · ' + r.action));
      card.appendChild(planEl('div', 'hint-text', r.ownerEmail + ' · ' + (DIR_STATE[r.state] ? DIR_STATE[r.state][ar ? 0 : 1] : r.state)));
      if (r.headline && (r.headline.ar || r.headline.en)) card.appendChild(planEl('div', '', r.headline[getLang()] || r.headline.ar || r.headline.en));
      if (r.contact) card.appendChild(planEl('div', 'hint-text', (ar ? 'تواصل (بموافقة صاحبه): ' : 'Contact (owner agreed): ') + (r.contact.phone || '') + ' ' + (r.contact.whatsapp || '')));
      const verified = {};
      (r.credentials || []).forEach(function (c, i) {
        const row = document.createElement('label');
        row.className = 'dir-adm-cred';
        const cb = document.createElement('input'); cb.type = 'checkbox';
        cb.addEventListener('change', function () { verified[i] = cb.checked; });
        const cr = DIR_CRED_TYPES.filter(function (x) { return x[0] === c.type; })[0];
        row.append(cb, document.createTextNode(' ' + (cr ? cr[ar ? 1 : 2] : c.type) + ': ' + c.title + (c.issuer ? ' (' + c.issuer + ')' : '') + ' — ' + (c.show ? (ar ? 'سيظهر للزوار' : 'will be public') : (ar ? 'مخفي (اختيار صاحبه)' : 'hidden (owner choice)')) + (ar ? ' · تمت مراجعته' : ' · reviewed')));
        card.appendChild(row);
      });
      if (r.state === 'pending') {
        const ok = document.createElement('button'); ok.type = 'button'; ok.textContent = ar ? 'وافق ونشر' : 'Approve & publish';
        const no = document.createElement('button'); no.type = 'button'; no.className = 'secondary'; no.textContent = ar ? 'ارفض' : 'Reject';
        ok.addEventListener('click', async function () {
          ok.disabled = no.disabled = true;
          try {
            let dirId = null;
            if (r.action !== 'add') {
              const prev = await getDocs(query(collection(db, 'directoryRequests'), where('ownerEmail', '==', r.ownerEmail), where('state', '==', 'approved')));
              const p = prev.docs.map(function (d) { return d.data(); }).filter(function (x) { return x.dirId; }).sort(function (a, b) { return String(b.decidedAt).localeCompare(String(a.decidedAt)); })[0];
              dirId = p ? p.dirId : null;
              if (!dirId) throw new Error(ar ? 'لا توجد صفحة منشورة سابقة لهذا العميل' : 'No earlier published listing for this owner');
            }
            if (r.action === 'remove') {
              await setDoc(doc(db, 'directory', dirId), { status: 'hidden', updatedAt: new Date().toISOString() }, { merge: true });
            } else if (r.action === 'update') {
              await setDoc(doc(db, 'directory', dirId), dirPublicDoc(r, verified), { merge: true });
            } else {
              const ref = await addDoc(collection(db, 'directory'), dirPublicDoc(r, verified));
              dirId = ref.id;
            }
            await setDoc(doc(db, 'directoryRequests', r.id), { state: 'approved', dirId: dirId, decidedAt: new Date().toISOString() }, { merge: true });
            msg.textContent = ar ? 'تمت الموافقة.' : 'Approved.';
            load();
          } catch (e) { msg.textContent = (ar ? 'ما تمّتش: ' : 'Failed: ') + e.message; ok.disabled = no.disabled = false; }
        });
        no.addEventListener('click', async function () {
          try { await setDoc(doc(db, 'directoryRequests', r.id), { state: 'rejected', decidedAt: new Date().toISOString() }, { merge: true }); load(); }
          catch (e) { msg.textContent = e.message; }
        });
        card.append(ok, no);
      }
      list.appendChild(card);
    });
  }
  load();
}
