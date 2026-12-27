/*
 * «خدماتي وأسعاري» للمتخصص (التصميم المعتمد 293).
 * الخدمات تُحفظ في مستند المتخصص providers/{email}.services، ويراها العميل
 * في بطاقة المتخصص. مابتستوردش من app.js: اللي محتاجاه بيوصلها من initProServices().
 */
let getDoc, updateDoc, doc, db, t, fill, problemText, setStatusMessage, getData, getEmail, isAdmin;

let draft = [];
let editing = -1;

export function initProServices(deps) {
  ({ getDoc, updateDoc, doc, db, t, fill, problemText, setStatusMessage, getData, getEmail, isAdmin } = deps);
  const screen = document.getElementById('provider-home-screen');
  const title = document.getElementById('provider-home-title');
  if (!screen || !title) return;

  const open = document.createElement('button');
  open.type = 'button';
  open.id = 'ph-services-open';
  open.className = 'secondary';
  open.textContent = t('svc_title');
  open.setAttribute('data-t', 'svc_title');
  document.getElementById('provider-home-specialty').after(open);
  open.addEventListener('click', function () { show(true); });

  const view = document.createElement('div');
  view.id = 'ph-services';
  screen.appendChild(view);

  const back = document.getElementById('ph-back-btn');
  back.addEventListener('click', function (e) {
    if (!screen.classList.contains('svc-on')) return;
    e.stopImmediatePropagation();
    show(false);
  }, true);
  /* فتح «حسابي» من جديد يرجع للملف الشخصي */
  document.getElementById('open-my-profile-btn').addEventListener('click', function () { show(false); });
}

function show(on) {
  const screen = document.getElementById('provider-home-screen');
  const back = document.getElementById('ph-back-btn');
  if (on) {
    screen.dataset.backHidden = back.classList.contains('hidden') ? '1' : '';
    back.classList.remove('hidden');
    draft = ((getData() || {}).services || []).map(function (s) { return Object.assign({}, s); });
    editing = -1;
  } else if (screen.classList.contains('svc-on') && screen.dataset.backHidden) {
    back.classList.add('hidden');
  }
  screen.classList.toggle('svc-on', on);
  if (on) paint();
  window.scrollTo(0, 0);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function paint() {
  const view = document.getElementById('ph-services');
  view.innerHTML = '';
  view.appendChild(el('h2', '', t('svc_title')));
  view.appendChild(el('p', 'svc-sub', t('svc_sub')));
  const rows = el('div', 'svc-rows');
  draft.forEach(function (s, i) {
    if (i === editing) { rows.appendChild(form(s, i)); return; }
    const row = el('button', 'adm-row');
    row.type = 'button';
    const pic = el('img');
    pic.src = 'assets/c/role-coach.webp';
    pic.alt = '';
    const text = el('span');
    text.append(el('b', '', s.name), el('small', '', s.desc || ''));
    row.append(pic, text, el('em', '', s.price > 0 ? fill('class_price_label', { price: s.price }) : ''));
    row.addEventListener('click', function () { editing = i; paint(); });
    rows.appendChild(row);
  });
  view.appendChild(rows);

  const add = el('button', 'svc-add', t('svc_add'));
  add.type = 'button';
  add.addEventListener('click', function () {
    if (draft.length >= 12) return;
    draft.push({ name: '', desc: '', price: 0 });
    editing = draft.length - 1;
    paint();
  });
  view.appendChild(add);

  const data = getData() || {};
  if (!isAdmin()) {
    view.appendChild(el('h4', '', t('svc_sub_h')));
    const tiles = el('div', 'svc-tiles');
    const until = data.accessOverride && data.accessOverride.until ? new Date(data.accessOverride.until + 'T12:00:00') : null;
    const lang = document.documentElement.lang === 'en' ? 'en-GB' : 'ar-EG-u-nu-latn';
    const plan = el('button', '');
    plan.type = 'button';
    plan.append(el('b', '', until ? t('svc_active') : t('svc_none')), el('span', '', t('svc_plan')));
    const renew = el('button', '');
    renew.type = 'button';
    renew.append(el('b', '', until ? until.toLocaleDateString(lang, { day: 'numeric', month: 'long' }) : '—'), el('span', '', t('svc_renew')));
    [plan, renew].forEach(function (b) {
      b.addEventListener('click', function () { document.getElementById('open-provider-subscription-btn').click(); });
    });
    tiles.append(plan, renew);
    view.appendChild(tiles);
    const chips = el('div', 'store-pchips svc-chips');
    [1, 3, 12].forEach(function (months) {
      const chip = el('button', '', t('svc_m' + months));
      chip.type = 'button';
      chip.dataset.months = months;
      /* تغيير المدة والدفع من شاشة الاشتراك نفسها */
      chip.addEventListener('click', function () { document.getElementById('open-provider-subscription-btn').click(); });
      chips.appendChild(chip);
    });
    view.appendChild(chips);
    if (until && data.subscriptionPlan) {
      getDoc(doc(db, 'providerPlans', data.subscriptionPlan)).then(function (snap) {
        if (!snap.exists()) return;
        const months = Number(snap.data().durationMonths) || 1;
        const chip = chips.querySelector('[data-months="' + months + '"]');
        if (!chip) return;
        chip.classList.add('on');
        plan.querySelector('b').textContent = t('svc_m' + months);
      }).catch(function () { /* الاسم إضافة، والحالة ظاهرة بدونه */ });
    }
  }

  const msg = el('p', 'message');
  const save = el('button', 'svc-save', t('svc_save'));
  save.type = 'button';
  save.addEventListener('click', function () { commit(save, msg); });
  view.append(save, msg);
}

function form(s, i) {
  const box = el('div', 'svc-form');
  const field = function (key, ph, max, type) {
    const input = el('input');
    input.placeholder = t(ph);
    input.setAttribute('aria-label', t(ph));
    if (type) { input.type = type; input.min = '0'; input.inputMode = 'decimal'; }
    else input.maxLength = max;
    input.value = s[key] || '';
    input.addEventListener('input', function () { s[key] = type ? Math.max(0, Number(input.value) || 0) : input.value; });
    box.appendChild(input);
  };
  field('name', 'svc_f_name', 60);
  field('desc', 'svc_f_desc', 100);
  field('price', 'svc_f_price', 0, 'number');
  const del = el('button', 'link', t('svc_delete'));
  del.type = 'button';
  del.addEventListener('click', function () { draft.splice(i, 1); editing = -1; paint(); });
  box.appendChild(del);
  return box;
}

async function commit(button, msg) {
  const email = getEmail();
  if (!email) return;
  const services = draft.map(function (s) {
    return { name: String(s.name || '').trim().slice(0, 60), desc: String(s.desc || '').trim().slice(0, 100), price: Number(s.price) || 0 };
  }).filter(function (s) { return s.name; });
  button.disabled = true;
  msg.textContent = t('saving');
  try {
    await updateDoc(doc(db, 'providers', email), { services: services });
    const data = getData();
    if (data) data.services = services;
    draft = services.map(function (s) { return Object.assign({}, s); });
    editing = -1;
    paint();
    setStatusMessage(document.querySelector('#ph-services > .message'), t('svc_saved'), 'success');
  } catch (error) {
    button.disabled = false;
    msg.textContent = problemText(error);
  }
}

/* قائمة الخدمات داخل بطاقة المتخصص عند العميل */
export function servicesEl(provider, heading, priceText) {
  const list = provider && Array.isArray(provider.services) ? provider.services.filter(function (s) { return s && s.name; }) : [];
  if (!list.length) return null;
  const box = el('div', 'ps-certs ps-services');
  box.appendChild(el('div', 'ps-sec-title', heading));
  list.slice(0, 12).forEach(function (s) {
    const price = Number(s.price) > 0 ? ' · ' + priceText(Number(s.price)) : '';
    box.appendChild(el('p', '', String(s.name).slice(0, 60) + (s.desc ? ' — ' + String(s.desc).slice(0, 100) : '') + price));
  });
  return box;
}
