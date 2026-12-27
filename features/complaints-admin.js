/*
 * الشكاوى: لوحة التحكم ومربعات العميل الرئيسية.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من initComplaintsAdmin().
 */
import { doc, collection, getDocs } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { CLIENT_TILES } from './lists.js?v=4';

let updateDoc, auth, db, t, setStatusMessage, homeTiles, setClientMode, iconSvg, cmpErrText, COMPLAINT_STATUSES, complaintTypeLabel, complaintStatusLabel, loadClientConsult, showClientActivity, showClientClasses, showClientStore, notify;

export function initComplaintsAdmin(deps) {
  ({ updateDoc, auth, db, t, setStatusMessage, homeTiles, setClientMode, iconSvg, cmpErrText, COMPLAINT_STATUSES, complaintTypeLabel, complaintStatusLabel, loadClientConsult, showClientActivity, showClientClasses, showClientStore, notify } = deps);

  document.getElementById('admin-complaints-filters').querySelectorAll('.tab').forEach(function (btn) {
    btn.addEventListener('click', function () {
      adminComplaintFilter = btn.getAttribute('data-filter');
      loadAdminComplaints();
    });
  });
}

/* ============================================================
   الشكاوى — لوحة التحكم
   ------------------------------------------------------------
   الإدارة بس اللي بتقرا الشكاوى كلها. بتغيّر الحالة، وبتكتب الرد،
   والرد بيظهر للعميل في "شكاويي" وبيوصله إشعار.
   مفيش أي نص بيتبعت للعميل غير اللي صاحب المنصة بيكتبه بنفسه.
   ============================================================ */

let adminComplaintFilter = 'new';

let adminComplaintOpen = '';

function complaintIsUrgent(row) {
  return row.type === 'payment' || row.medical === true;
}

function paintComplaintFilters() {
  const box = document.getElementById('admin-complaints-filters');
  if (!box) return;
  box.querySelectorAll('.tab').forEach(function (btn) {
    btn.classList.toggle('active', btn.getAttribute('data-filter') === adminComplaintFilter);
  });
}

export async function loadAdminComplaints() {
  const box = document.getElementById('admin-complaints-list');
  const msg = document.getElementById('admin-complaints-msg');
  if (!box) return;
  box.innerHTML = '';
  msg.textContent = '';
  paintComplaintFilters();
  try {
    const snap = await getDocs(collection(db, 'complaints'));
    const rows = snap.docs.map(function (item) { return Object.assign({ id: item.id }, item.data()); });

    const shown = rows.filter(function (row) {
      const status = COMPLAINT_STATUSES.indexOf(row.status) >= 0 ? row.status : 'new';
      if (adminComplaintFilter === 'all') return true;
      if (adminComplaintFilter === 'urgent') return complaintIsUrgent(row) && status !== 'closed';
      return status === adminComplaintFilter;
    });

    /* المستعجل الأول، وبعده الجديد، وبعده الأحدث */
    shown.sort(function (a, b) {
      const ua = complaintIsUrgent(a) ? 0 : 1, ub = complaintIsUrgent(b) ? 0 : 1;
      if (ua !== ub) return ua - ub;
      const na = (a.status || 'new') === 'new' ? 0 : 1, nb = (b.status || 'new') === 'new' ? 0 : 1;
      if (na !== nb) return na - nb;
      return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
    });

    if (!shown.length) {
      msg.textContent = t('complaints_none');
      return;
    }
    /* قائمة، وتحتها تفاصيل المختارة (التصميم المعتمد 298) */
    if (!shown.some(function (r) { return r.id === adminComplaintOpen; })) adminComplaintOpen = shown[0].id;
    const list = document.createElement('div');
    list.className = 'adm-rows';
    const detail = document.createElement('div');
    detail.className = 'adm-detail';
    const open = function (row) {
      adminComplaintOpen = row.id;
      list.querySelectorAll('button').forEach(function (b) {
        const on = b.getAttribute('data-id') === row.id;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', String(on));
      });
      detail.innerHTML = '';
      detail.appendChild(adminComplaintCard(row, msg));
    };
    shown.forEach(function (row) {
      const status = COMPLAINT_STATUSES.indexOf(row.status) >= 0 ? row.status : 'new';
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'adm-row';
      b.setAttribute('data-id', row.id);
      const img = document.createElement('img');
      img.src = 'assets/c/me-avatar.webp';
      img.alt = '';
      const text = document.createElement('span');
      const title = document.createElement('b');
      title.textContent = (complaintIsUrgent(row) ? t(row.type === 'payment' ? 'complaints_urgent_payment' : 'complaints_urgent_medical') + ' · ' : '') + complaintTypeLabel(row.type);
      const small = document.createElement('small');
      small.textContent = t('complaints_from') + ' ' + (row.clientName || row.clientEmail || '') + (row.createdAt ? ' · ' + String(row.createdAt).slice(0, 10) : '');
      text.append(title, small);
      const em = document.createElement('em');
      em.textContent = complaintStatusLabel(status);
      b.append(img, text, em);
      b.addEventListener('click', function () { open(row); });
      list.appendChild(b);
    });
    box.append(list, detail);
    open(shown.find(function (r) { return r.id === adminComplaintOpen; }));
  } catch (error) {
    msg.textContent = cmpErrText(error);
  }
}

function adminComplaintCard(row, msg) {
  const status = COMPLAINT_STATUSES.indexOf(row.status) >= 0 ? row.status : 'new';
  const card = document.createElement('div');
  card.className = 'card';

  const head = document.createElement('p');
  const strong = document.createElement('strong');
  let title = complaintTypeLabel(row.type) + ' · ' + complaintStatusLabel(status);
  if (complaintIsUrgent(row)) {
    title = t(row.type === 'payment' ? 'complaints_urgent_payment' : 'complaints_urgent_medical') + ' · ' + title;
  }
  strong.textContent = title;
  head.appendChild(strong);
  card.appendChild(head);

  const when = String(row.createdAt || '').slice(0, 16).replace('T', ' ');
  const meta = document.createElement('p');
  meta.className = 'hint-text';
  meta.textContent = t('complaints_from') + ': ' + (row.clientName || '') + ' — ' + (row.clientEmail || '') + (when ? ' · ' + when : '');
  card.appendChild(meta);

  if (row.aboutName || row.aboutEmail) {
    const about = document.createElement('p');
    about.className = 'hint-text';
    about.textContent = t('complaints_about_prefix') + ' ' + (row.aboutName || row.aboutEmail)
      + (row.aboutName && row.aboutEmail ? ' (' + row.aboutEmail + ')' : '');
    card.appendChild(about);
  }

  const body = document.createElement('p');
  body.style.whiteSpace = 'pre-wrap';
  body.textContent = row.text || '';
  card.appendChild(body);

  if (row.reply) {
    const label = document.createElement('p');
    label.className = 'hint-text';
    const at = String(row.repliedAt || '').slice(0, 16).replace('T', ' ');
    label.textContent = t('complaints_reply_title') + (at ? ' · ' + at : '');
    card.appendChild(label);
    const old = document.createElement('p');
    old.style.whiteSpace = 'pre-wrap';
    old.textContent = row.reply;
    card.appendChild(old);
  }

  /* الحالة: بتتغيّر لوحدها، من غير ما تلمس أي حقل تاني */
  const statusRow = document.createElement('div');
  statusRow.className = 'row';
  const statusSelect = document.createElement('select');
  COMPLAINT_STATUSES.forEach(function (key) {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = complaintStatusLabel(key);
    if (key === status) option.selected = true;
    statusSelect.appendChild(option);
  });
  statusSelect.addEventListener('change', async function () {
    try {
      await updateDoc(doc(db, 'complaints', row.id), { status: statusSelect.value });
      loadAdminComplaints();
    } catch (error) {
      msg.textContent = cmpErrText(error);
    }
  });
  statusRow.appendChild(statusSelect);
  card.appendChild(statusRow);

  const replyLabel = document.createElement('b');
  replyLabel.className = 'adm-label';
  replyLabel.textContent = t('complaints_your_reply');
  card.appendChild(replyLabel);
  const replyBox = document.createElement('textarea');
  replyBox.rows = 3;
  replyBox.maxLength = 1500;
  replyBox.value = row.reply || '';
  replyBox.placeholder = t('complaints_reply_ph');
  card.appendChild(replyBox);

  const rowMsg = document.createElement('p');
  rowMsg.className = 'message';
  card.appendChild(rowMsg);

  function replyPayload(reply) {
    return {
      reply: reply,
      repliedAt: new Date().toISOString(),
      repliedBy: String((auth.currentUser && auth.currentUser.email) || '')
    };
  }

  const replyBtn = document.createElement('button');
  replyBtn.type = 'button';
  replyBtn.textContent = t('complaints_send_reply');
  replyBtn.addEventListener('click', async function () {
    const reply = replyBox.value.trim();
    if (!reply) {
      rowMsg.textContent = t('complaints_need_reply');
      return;
    }
    replyBtn.disabled = true;
    rowMsg.textContent = t('saving');
    try {
      const payload = replyPayload(reply);
      payload.status = 'replied';
      await updateDoc(doc(db, 'complaints', row.id), payload);
      notify(row.clientEmail, 'complaint_reply', { target: 'complaints', about: '', aboutName: '' });
      setStatusMessage(rowMsg, t('complaints_reply_saved'), 'success');
      loadAdminComplaints();
    } catch (error) {
      replyBtn.disabled = false;
      rowMsg.textContent = cmpErrText(error);
    }
  });
  const acts = document.createElement('div');
  acts.className = 'adm-acts';
  acts.appendChild(replyBtn);
  card.appendChild(acts);

  /*
   * الإغلاق ممنوع من غير رد مكتوب — شكوى دفع أو صحية مايتقفلوش
   * من غير كلام. ولو الرد اتكتب هنا ولسه ماتحفظش، بيتحفظ مع الإغلاق
   */
  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'secondary';
  closeBtn.textContent = t('complaints_close_btn');
  closeBtn.addEventListener('click', async function () {
    const reply = replyBox.value.trim();
    if (!reply) {
      rowMsg.textContent = t('complaints_need_reply');
      return;
    }
    closeBtn.disabled = true;
    rowMsg.textContent = t('saving');
    try {
      const payload = { status: 'closed' };
      const changed = reply !== String(row.reply || '');
      if (changed) Object.assign(payload, replyPayload(reply));
      await updateDoc(doc(db, 'complaints', row.id), payload);
      if (changed) notify(row.clientEmail, 'complaint_reply', { target: 'complaints', about: '', aboutName: '' });
      loadAdminComplaints();
    } catch (error) {
      closeBtn.disabled = false;
      rowMsg.textContent = cmpErrText(error);
    }
  });
  acts.appendChild(closeBtn);

  return card;
}

export function renderClientTiles() {
  if (!homeTiles) return;
  homeTiles.innerHTML = '';
  CLIENT_TILES.forEach(function (tile) {
    // لو الزرار الأصلي مش موجود أو متخفي لحساب العميل ده، مانعرضش مربعه
    const origin = tile.btn ? document.getElementById(tile.btn) : null;
    if (tile.btn && (!origin || origin.classList.contains('nav-off'))) return;

    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'home-tile tile-' + tile.key;
    cell.setAttribute('data-key', tile.key);
    cell.appendChild(iconSvg(tile.icon, 'home-tile-icon'));
    const label = document.createElement('span');
    label.className = 'home-tile-label';
    label.textContent = t(tile.labelKey);
    cell.appendChild(label);

    // العدّاد (زي طلبات الاستشارة المستنية) بيتنقل على المربع
    if (tile.badge) {
      const src = document.getElementById(tile.badge);
      if (src && !src.classList.contains('hidden') && src.textContent.trim()) {
        const dot = document.createElement('span');
        dot.className = 'home-tile-badge';
        dot.textContent = src.textContent.trim();
        cell.appendChild(dot);
      }
    }

    cell.addEventListener('click', function () {
      if (tile.mode) { setClientMode(tile.mode); runModeLoader(tile.mode); return; }
      if (origin) origin.click();
    });
    homeTiles.appendChild(cell);
  });
}

/* التبويبات اللي بقت مربعات محتاجة نفس التحميل اللي كان على زرارها */
export function runModeLoader(mode) {
  if (mode === 'store') showClientStore();
  else if (mode === 'consult') loadClientConsult();
  else if (mode === 'activity') showClientActivity();
  else if (mode === 'classes') showClientClasses();
}
