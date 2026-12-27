/*
 * ADAM — «تحاليلي» (تصميم C، شاشة 110): رفع نتيجة تحليل (صورة أو PDF) ومتابعتها.
 * البيانات: labs/{email}/files/{id} (الاسم والتاريخ والحالة) و labs/{email}/data/{id} (الملف نفسه)
 * عشان القائمة ماتحمّلش الملفات كلها. محتاجة قاعدة Firestore جديدة (مسودة، مش منشورة).
 * مابتستوردش من app.js: كل اللي محتاجاه بيوصلها من bindLabs().
 */
let d;
const MAX_PDF = 700 * 1024;
const STATUS = ['new', 'seen', 'ok', 'low', 'high'];

export function bindLabs(deps) { d = deps; }

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}
function btn(cls, text, fn) {
  const b = el('button', cls, text);
  b.type = 'button';
  if (fn) b.addEventListener('click', fn);
  return b;
}
/* زرار الرجوع الموحّد: دايرة بسهم (يمين في العربي وشمال في الإنجليزي)، والنص للقارئ الآلي */
function backBtn(label, fn) {
  const b = btn('link co-back nav-back', label, fn);
  b.setAttribute('aria-label', label.replace(/^[‹›]\s*/, ''));
  return b;
}
function problem(error) {
  return error && error.code === 'permission-denied' ? d.t('labs_denied') : d.t('labs_failed');
}
function readDataUrl(file) {
  return new Promise(function (resolve, reject) {
    const r = new FileReader();
    r.onload = function () { resolve(r.result); };
    r.onerror = function () { reject(new Error('read failed')); };
    r.readAsDataURL(file);
  });
}
async function fileToData(file) {
  if (file.type === 'application/pdf') {
    if (file.size > MAX_PDF) throw new Error('too big');
    return { mime: 'application/pdf', data: await readDataUrl(file) };
  }
  if (!/^image\//.test(file.type)) throw new Error('type');
  let data = await d.compressImage(file, 1600, 0.8);
  if (data.length > 950000) data = await d.compressImage(file, 1100, 0.7);
  if (data.length > 950000) throw new Error('too big');
  return { mime: 'image/jpeg', data: data };
}
function blobUrl(dataUrl) {
  const parts = dataUrl.split(',');
  const mime = parts[0].slice(5).split(';')[0];
  const bin = atob(parts[1]);
  const buf = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
  return URL.createObjectURL(new Blob([buf], { type: mime }));
}

/* viewer: 'client' (صاحب التحاليل) أو 'staff' (المتخصص) */
export function openLabs(opts) {
  const email = opts.email;
  const staff = opts.viewer === 'staff';
  const old = document.getElementById('labs-view');
  if (old) old.remove();
  const view = el('div', 'ov');
  view.id = 'labs-view';
  view.setAttribute('role', 'dialog');
  view.setAttribute('aria-modal', 'true');
  view.setAttribute('aria-label', d.t('labs_title'));
  const inner = el('div', 'ov-inner co');
  view.appendChild(inner);
  document.body.appendChild(view);
  const urls = [];
  function close() { urls.forEach(function (u) { URL.revokeObjectURL(u); }); view.remove(); }

  async function list() {
    inner.innerHTML = '';
    const back = backBtn(d.t('labs_close'), close);
    const hero = el('img', 'co-pic');
    hero.src = document.body.dataset.adamSex === 'f' ? 'assets/v6/tabs/role-doctor.webp' : 'assets/c/lab-hero.webp';
    hero.alt = '';
    hero.classList.add('lab-hero');
    const msg = el('p', 'message', d.t('loading'));
    msg.setAttribute('aria-live', 'polite');
    const box = el('div', 'lab-list');
    inner.append(back, el('h3', 'co-title', d.t(staff ? 'labs_title_staff' : 'labs_title')), el('p', 'co-sub', d.t('labs_sub')), hero, box, msg);
    if (!staff) {
      const actions = el('div', 'co-two');
      actions.append(btn('co-main', d.t('labs_upload'), form), btn('secondary', d.t('labs_book'), function () {
        close();
        const team = document.getElementById('view-team-btn');
        if (team) team.click();
      }));
      inner.appendChild(actions);
    }
    let items = [];
    try {
      const snap = await d.getDocs(d.collection(d.db, 'labs', email, 'files'));
      items = snap.docs.map(function (x) { return Object.assign({ id: x.id }, x.data()); });
      items.sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')); });
      msg.textContent = items.length ? '' : d.t('labs_empty');
    } catch (error) {
      msg.textContent = problem(error);
      return;
    }
    items.forEach(function (item) {
      const r = btn('lab-row', undefined, function () { detail(item); });
      const txt = el('span');
      txt.append(el('b', '', item.name), el('small', '', item.date || ''));
      const st = el('em', 'lab-st', d.t('labs_st_' + (STATUS.indexOf(item.status) === -1 ? 'new' : item.status)));
      st.dataset.st = item.status || 'new';
      r.append(txt, st);
      box.appendChild(r);
    });
  }

  function form() {
    inner.innerHTML = '';
    const name = el('input');
    name.type = 'text';
    name.maxLength = 80;
    name.placeholder = d.t('labs_name_ph');
    name.setAttribute('aria-label', d.t('labs_name_ph'));
    const date = el('input');
    date.type = 'date';
    date.value = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    date.setAttribute('aria-label', d.t('labs_date'));
    const file = el('input');
    file.type = 'file';
    file.accept = 'image/*,application/pdf';
    file.setAttribute('aria-label', d.t('labs_file'));
    const msg = el('p', 'message');
    msg.setAttribute('aria-live', 'polite');
    const save = btn('co-main', d.t('labs_save'), async function () {
      const f = file.files && file.files[0];
      if (!name.value.trim() || !f) { msg.textContent = d.t('labs_need'); return; }
      save.disabled = true;
      msg.textContent = d.t('saving');
      try {
        const payload = await fileToData(f);
        const id = 'lab_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
        await d.setDoc(d.doc(d.db, 'labs', email, 'data', id), payload);
        await d.setDoc(d.doc(d.db, 'labs', email, 'files', id), {
          name: name.value.trim(), date: date.value, mime: payload.mime, status: 'new',
          createdAt: new Date().toISOString()
        });
        list();
      } catch (error) {
        save.disabled = false;
        msg.textContent = error.message === 'too big' ? d.t('labs_big') : error.message === 'type' ? d.t('labs_type') : problem(error);
      }
    });
    inner.append(backBtn(d.t('labs_back'), list), el('h3', 'co-title', d.t('labs_upload')),
      el('p', 'co-sub', d.t('labs_sub')), name, date, file, el('p', 'co-sub', d.t('labs_limit')), save, msg);
  }

  async function detail(item) {
    inner.innerHTML = '';
    const msg = el('p', 'message', d.t('loading'));
    msg.setAttribute('aria-live', 'polite');
    const body = el('div');
    inner.append(backBtn(d.t('labs_back'), list), el('h3', 'co-title', item.name), el('p', 'co-sub', item.date || ''), body, msg);
    if (item.reply) body.appendChild(el('p', 'co-row', item.reply));
    try {
      const snap = await d.getDoc(d.doc(d.db, 'labs', email, 'data', item.id));
      const data = snap.exists() ? snap.data().data : '';
      if (!/^data:(image\/jpeg|application\/pdf);base64,/.test(data || '')) { msg.textContent = d.t('labs_missing'); return; }
      const url = blobUrl(data);
      urls.push(url);
      if (data.indexOf('data:image/') === 0) {
        const img = el('img', 'lab-img');
        img.src = url;
        img.alt = item.name;
        body.appendChild(img);
      } else {
        const a = el('a', 'co-row', d.t('labs_open_pdf'));
        a.href = url;
        a.target = '_blank';
        a.rel = 'noopener';
        a.download = 'lab-' + (item.date || '') + '.pdf';
        body.appendChild(a);
      }
      msg.textContent = '';
    } catch (error) {
      msg.textContent = problem(error);
    }

    if (staff) {
      const reply = el('textarea');
      reply.rows = 2;
      reply.maxLength = 600;
      reply.value = item.reply || '';
      reply.placeholder = d.t('labs_reply_ph');
      const chips = el('div', 'lab-chips');
      STATUS.slice(1).forEach(function (s) {
        chips.appendChild(btn('secondary', d.t('labs_st_' + s), async function () {
          msg.textContent = d.t('saving');
          try {
            await d.updateDoc(d.doc(d.db, 'labs', email, 'files', item.id), { status: s, reply: reply.value.trim(), reviewedAt: new Date().toISOString() });
            list();
          } catch (error) { msg.textContent = problem(error); }
        }));
      });
      inner.append(reply, chips);
    } else {
      let armed = false;
      const del = btn('link lab-del', d.t('labs_delete'), async function () {
        if (!armed) { armed = true; del.textContent = d.t('labs_delete_confirm'); return; }
        try {
          await d.deleteDoc(d.doc(d.db, 'labs', email, 'data', item.id));
          await d.deleteDoc(d.doc(d.db, 'labs', email, 'files', item.id));
          list();
        } catch (error) { msg.textContent = problem(error); }
      });
      inner.appendChild(del);
    }
  }

  list();
}
