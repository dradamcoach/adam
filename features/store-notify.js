/*
 * المتجر وتأكيد الإيميل والإشعارات.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من bindStoreNotify() (الدوال get*() بترجّع القيمة الحالية من app.js).
 */
import { signOut, sendEmailVerification } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { paintTexts } from './state-screens.js?v=2';
import { doc, collection, getDocs, query, where, limit } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getDoc } from './db-read.js?v=1';
import { COACH_EMAIL } from '../firebase-config.js';
import { companyCategoryName, safeHttps } from '../company-store.js?v=28';
import { specialtyName } from '../providers.js';

let setDoc, addDoc, updateDoc, deleteDoc, app, auth, db, MAX_SOURCE_BYTES, IMAGE_MAX_SIDE, t, fill, DELETE_ICON_SVG, setStatusMessage, applyLanguage, clientsScreen, clientScreen, signupScreen, problemText, showScreen, addFig, routeUser, compressImage, iconSvg, isFullAdminAccount, fetchPaymentSettings, paymentInstructionLines, chatViewerIsCoach, chatSenderFields, fetchWelcomeSettings, withLang, refreshNotifCountSoon, refreshNotifCount, goToNotifTarget, renderRemindBox, sendPush, readLang, getCurrentChatEmail, readCurrentProviderEmail, readCurrentClient, readClientEmail, getClientRecord, readClientName, getChatThread, getWelcomeSettings, getTeamEditEmail, getNotifItems, getNotifFor, getNotifUnreadTotal, getJoinPending;

export function bindStoreNotify(deps) {
  ({ setDoc, addDoc, updateDoc, deleteDoc, app, auth, db, MAX_SOURCE_BYTES, IMAGE_MAX_SIDE, t, fill, DELETE_ICON_SVG, setStatusMessage, applyLanguage, clientsScreen, clientScreen, signupScreen, problemText, showScreen, addFig, routeUser, compressImage, iconSvg, isFullAdminAccount, fetchPaymentSettings, paymentInstructionLines, chatViewerIsCoach, chatSenderFields, fetchWelcomeSettings, withLang, refreshNotifCountSoon, refreshNotifCount, goToNotifTarget, renderRemindBox, sendPush, readLang, getCurrentChatEmail, readCurrentProviderEmail, readCurrentClient, readClientEmail, getClientRecord, readClientName, getChatThread, getWelcomeSettings, getTeamEditEmail, getNotifItems, getNotifFor, getNotifUnreadTotal, getJoinPending } = deps);
}

/* ============================ المتجر (Store) ============================ */

const STORE_CATEGORIES = ['clothing', 'equipment', 'supplements'];

function storeCategoryName(key) {
  const text = t('cat_' + key);
  if (text && text !== 'cat_' + key) return text;
  return companyCategoryName(key, readLang()) || key || '';
}

let STORE_FILTER_CATEGORIES;
let storeCategoryFilter;
let storeEmptyMsg;
let storeGrid;
let storeCartBox;
let storeCartList;
let storeCartTotal;
let storeCheckoutForm;
let storePaymentInstructions;
let storePayMethod;
let storePayReference;
let storePayNote;
let storeOrderMessage;
let storeOrdersList;
let storeAdminList;
let newProductNameAr;
let newProductNameEn;
let newProductCategory;
let newProductPrice;
let newProductDescAr;
let newProductDescEn;
let productFile;
let productFileLabel;
let productPreviewBox;
let productPreview;
let productAdminMessage;
let storeOrdersAdminList;
export function runStoreNotify1() {
// تصنيفات تظهر في فلتر المتجر فقط (منتجات الشركات قد تكون اشتراكًا أو غيره)
STORE_FILTER_CATEGORIES = STORE_CATEGORIES.concat(['membership', 'other']);
storeCategoryFilter = document.getElementById('store-category-filter');
storeEmptyMsg = document.getElementById('store-empty-msg');
storeGrid = document.getElementById('store-grid');
storeCartBox = document.getElementById('store-cart-box');
storeCartList = document.getElementById('store-cart-list');
storeCartTotal = document.getElementById('store-cart-total');
storeCheckoutForm = document.getElementById('store-checkout-form');
storePaymentInstructions = document.getElementById('store-payment-instructions');
storePayMethod = document.getElementById('store-pay-method');
storePayReference = document.getElementById('store-pay-reference');
storePayNote = document.getElementById('store-pay-note');
storeOrderMessage = document.getElementById('store-order-message');
storeOrdersList = document.getElementById('store-orders-list');
storeCategoryFilter.addEventListener('change', renderStoreGrid);
document.getElementById('store-checkout-btn').addEventListener('click', async function () {
  if (!storeCart.length) return;
  const willShow = storeCheckoutForm.classList.contains('hidden');
  storeCheckoutForm.classList.toggle('hidden');
  if (willShow) {
    await fetchPaymentSettings();
    const lines = paymentInstructionLines();
    storePaymentInstructions.textContent = lines.length ? lines.join(' · ') : t('no_payment_settings');
  }
});
document.getElementById('store-submit-order-btn').addEventListener('click', async function () {
  if (!storeCart.length) return;
  if (!storePayReference.value.trim()) {
    storeOrderMessage.textContent = t('need_payment_fields');
    return;
  }

  storeOrderMessage.textContent = t('saving');
  try {
    const id = 'order_' + Date.now();
    await setDoc(doc(db, 'storeOrders', id), {
      clientEmail: readClientEmail(),
      clientName: readClientName(),
      items: storeCart.map(function (item) {
        return { productId: item.productId, name: item.name, price: item.price, qty: item.qty };
      }),
      total: cartTotal() + deliveryFee(),
      delivery: deliveryFee(),
      method: storePayMethod.value,
      reference: storePayReference.value.trim(),
      note: storePayNote.value.trim(),
      status: 'submitted',
      createdAt: new Date().toISOString()
    });
    setStatusMessage(storeOrderMessage, t('store_order_saved_msg'), 'success');
    storeCart = [];
    storePayReference.value = '';
    storePayNote.value = '';
    storeCheckoutForm.classList.add('hidden');
    renderCart();
    await loadMyStoreOrders();
  } catch (error) {
    storeOrderMessage.textContent = problemText(error);
  }
});
/* ---------- إدارة المتجر (المدرب/صاحب المنصة) ---------- */

storeAdminList = document.getElementById('store-admin-list');
newProductNameAr = document.getElementById('new-product-name-ar');
newProductNameEn = document.getElementById('new-product-name-en');
newProductCategory = document.getElementById('new-product-category');
newProductPrice = document.getElementById('new-product-price');
newProductDescAr = document.getElementById('new-product-desc-ar');
newProductDescEn = document.getElementById('new-product-desc-en');
productFile = document.getElementById('product-file');
productFileLabel = document.getElementById('product-file-label');
productPreviewBox = document.getElementById('product-preview-box');
productPreview = document.getElementById('product-preview');
productAdminMessage = document.getElementById('product-admin-message');
storeOrdersAdminList = document.getElementById('store-orders-admin-list');
productFile.addEventListener('change', async function () {
  const file = productFile.files[0];
  if (!file) return;

  if (file.size > MAX_SOURCE_BYTES) {
    productAdminMessage.textContent = t('image_too_big');
    productFile.value = '';
    return;
  }

  productAdminMessage.textContent = t('preparing_image');
  try {
    pickedProductImage = await compressImage(file, IMAGE_MAX_SIDE, 0.7);
    productPreview.src = pickedProductImage;
    document.getElementById('product-hero-img').src = pickedProductImage;
    productPreviewBox.classList.remove('hidden');
    productFileLabel.querySelector('span').textContent = t('image_chosen');
    productAdminMessage.textContent = '';
  } catch (error) {
    productAdminMessage.textContent = t('image_failed');
    clearPickedProductImage();
  }
});
document.getElementById('product-remove-image').addEventListener('click', function () {
  clearPickedProductImage();
});
/* إضافة منتج (التصميم المعتمد 303): شاشة لوحدها، نشر أو مسودة */
let pendingNutrition = {};
const addView = document.getElementById('product-add-view');
const addSection = addView.closest('.adm-section');

function paintProductChips() {
  const box = document.getElementById('product-cat-chips');
  box.innerHTML = '';
  const order = ['supplements', 'clothing', 'equipment'];
  Array.prototype.slice.call(newProductCategory.options).sort(function (a, b) { return order.indexOf(a.value) - order.indexOf(b.value); }).forEach(function (opt) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.textContent = order.indexOf(opt.value) === -1 ? opt.textContent : t('prod_cat_' + opt.value);
    const on = opt.value === newProductCategory.value;
    chip.className = on ? 'on' : '';
    chip.setAttribute('aria-pressed', String(on));
    chip.addEventListener('click', function () { newProductCategory.value = opt.value; paintProductChips(); });
    box.appendChild(chip);
  });
}

function setAddView(open) {
  addSection.classList.toggle('prod-adding', open);
  addView.classList.toggle('hidden', !open);
  const head = document.querySelector('#admin-panel-screen > h2');
  const sub = document.getElementById('admin-board-sub');
  if (open) {
    addSection.dataset.title = t('prod_add_title');
    addSection.dataset.sub = t('prod_add_sub');
    addSection.closeView = function () { setAddView(false); };
    if (newProductCategory.querySelector('option[value="supplements"]')) newProductCategory.value = 'supplements';
    paintProductChips();
  } else {
    delete addSection.dataset.title;
    delete addSection.dataset.sub;
    delete addSection.closeView;
  }
  if (head && !addSection.classList.contains('hidden')) {
    head.textContent = open ? addSection.dataset.title : t('store_admin_title');
    if (sub) sub.textContent = open ? addSection.dataset.sub : t('admin_panel_title');
    window.scrollTo(0, 0);
  }
}

document.getElementById('open-add-product').addEventListener('click', function () { setAddView(true); });

document.getElementById('product-label-row').addEventListener('click', function () {
  const host = document.getElementById('product-nut-host');
  if (host.firstChild) { host.innerHTML = ''; return; }
  if (!(window.ADAM_SCAN && window.ADAM_SCAN.nutritionEditor)) return;
  window.ADAM_SCAN.nutritionEditor(host, Object.assign({}, pendingNutrition), function (vals) {
    pendingNutrition = Object.assign({}, vals);
    return Promise.resolve();
  }, function () {
    const sum = window.ADAM_SCAN.nutritionSummary(pendingNutrition);
    document.getElementById('product-label-state').textContent = t(sum ? 'prod_label_done' : 'prod_label_add');
  });
});

async function saveNewProduct(active) {
  const nameAr = newProductNameAr.value.trim();
  const price = Number(newProductPrice.value) || 0;
  if (!nameAr || !price) {
    productAdminMessage.textContent = t('need_product_fields');
    return;
  }

  productAdminMessage.textContent = t('saving');
  try {
    const id = 'product_' + Date.now();
    await setDoc(doc(db, 'storeProducts', id), Object.assign({}, pendingNutrition, {
      nameAr: nameAr,
      stock: Math.max(0, Number(document.getElementById('new-product-stock').value) || 0),
      weight: document.getElementById('new-product-weight').value.trim().slice(0, 30),
      nameEn: newProductNameEn.value.trim(),
      category: newProductCategory.value,
      price: price,
      flavors: document.getElementById('new-product-flavors').value.split(/[,،]/).map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 8),
      servings: Number(document.getElementById('new-product-servings').value) || 0,
      protein: Number(document.getElementById('new-product-protein').value) || Number(pendingNutrition.protein) || 0,
      descAr: newProductDescAr.value.trim(),
      descEn: newProductDescEn.value.trim(),
      imageUrl: pickedProductImage,
      active: active,
      createdAt: new Date().toISOString()
    }));
    setStatusMessage(productAdminMessage, t(active ? 'product_saved' : 'prod_saved_draft'), 'success');
    pendingNutrition = {};
    document.getElementById('product-nut-host').innerHTML = '';
    document.getElementById('product-label-state').textContent = t('prod_label_add');
    setAddView(false);
    newProductNameAr.value = '';
    newProductNameEn.value = '';
    newProductPrice.value = '';
    ['new-product-flavors', 'new-product-servings', 'new-product-protein', 'new-product-stock', 'new-product-weight'].forEach(function (id) { document.getElementById(id).value = ''; });
    newProductDescAr.value = '';
    newProductDescEn.value = '';
    clearPickedProductImage();
    storeProductsLoaded = false;
    loadStoreProductsAdmin();
  } catch (error) {
    productAdminMessage.textContent = problemText(error);
  }
}
document.getElementById('add-product-btn').addEventListener('click', function () { saveNewProduct(true); });
document.getElementById('draft-product-btn').addEventListener('click', function () { saveNewProduct(false); });
}

// أغلفة أقسام المتجر بأسلوب ADAM (media-adam/store)
const STORE_COVERS = {
  supplements: 'media-adam/store/supplements.webp',
  clothing: 'media-adam/store/clothing.webp',
  membership: 'media-adam/store/membership.webp'
};

function renderStoreCovers() {
  let row = document.getElementById('store-covers');
  if (!row) {
    row = document.createElement('div');
    row.id = 'store-covers';
    row.className = 'store-covers';
    storeGrid.parentNode.insertBefore(row, document.getElementById('store-cat-filter') || storeGrid);
  }
  const active = storeCategoryFilter.value;
  row.innerHTML = '';
  Object.keys(STORE_COVERS).forEach(function (key) {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'store-cover' + (active === key ? ' on' : '');
    tile.setAttribute('aria-pressed', active === key ? 'true' : 'false');
    const img = document.createElement('img');
    img.src = STORE_COVERS[key];
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    const label = document.createElement('span');
    const name = document.createElement('b');
    name.textContent = storeCategoryName(key);
    const sub = document.createElement('small');
    sub.textContent = t('store_cover_' + key);
    label.appendChild(name);
    label.appendChild(sub);
    tile.appendChild(img);
    tile.appendChild(label);
    tile.addEventListener('click', function () {
      storeCategoryFilter.value = storeCategoryFilter.value === key ? '' : key;
      renderStoreGrid();
    });
    row.appendChild(tile);
  });
}

function storeProductName(product) {
  return (readLang() === 'ar' ? product.nameAr : product.nameEn) || product.nameAr || product.nameEn || '';
}

function storeProductDesc(product) {
  return (readLang() === 'ar' ? product.descAr : product.descEn) || '';
}

let storeProducts = [];

let storeCart = [];

let storeProductsLoaded = false;

export function fillStoreCategoryFilter() {
  const keep = storeCategoryFilter.value;
  storeCategoryFilter.innerHTML = '';
  const anyOption = document.createElement('option');
  anyOption.value = '';
  anyOption.textContent = t('all_categories');
  storeCategoryFilter.appendChild(anyOption);
  STORE_FILTER_CATEGORIES.forEach(function (key) {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = storeCategoryName(key);
    storeCategoryFilter.appendChild(option);
  });
  storeCategoryFilter.value = keep;
}

async function loadStoreProducts() {
  try {
    const snapshot = await getDocs(collection(db, 'storeProducts'));
    storeProducts = snapshot.docs
      .map(function (item) { return Object.assign({ id: item.id }, item.data()); })
      .filter(function (p) { return p.active !== false; });
  } catch (error) {
    storeProducts = [];
  }
  // منتجات الشركات المعتمدة (company-store.js): تُعرض كرابط إلى متجر الشركة
  try {
    const companySnap = await getDocs(query(collection(db, 'companyProducts'), where('active', '==', true)));
    companySnap.docs.forEach(function (item) {
      const p = Object.assign({ id: item.id, fromCompany: true }, item.data());
      if (safeHttps(p.url)) storeProducts.push(p);
    });
  } catch (error) {
    // الصلاحية غير منشورة بعد أو لا توجد منتجات: يبقى متجر ADAM كما هو
  }
  storeProductsLoaded = true;
}

function renderStoreGrid() {
  const category = storeCategoryFilter.value;
  const matches = storeProducts.filter(function (p) {
    return !category || p.category === category;
  });

  storeGrid.innerHTML = '';
  storeEmptyMsg.classList.toggle('hidden', matches.length > 0);
  renderStoreCovers();

  matches.forEach(function (product) {
    const card = document.createElement('div');
    card.className = 'ex-card';

    const ownImage = product.fromCompany ? safeHttps(product.imageUrl) : product.imageUrl;
    // منتج بلا صورة: يأخذ غلاف قسمه إن وُجد
    const imageUrl = ownImage || STORE_COVERS[product.category] || '';
    if (imageUrl) {
      const shot = document.createElement('div');
      shot.className = 'ex-shot';
      const image = document.createElement('img');
      image.src = imageUrl;
      image.alt = '';
      image.loading = 'lazy';
      if (product.fromCompany && ownImage) image.referrerPolicy = 'no-referrer';
      shot.appendChild(image);
      card.appendChild(shot);
    }

    const body = document.createElement('div');
    body.className = 'ex-body';

    const name = document.createElement('div');
    name.className = 'ex-name';
    name.textContent = storeProductName(product);
    body.appendChild(name);

    if (product.fromCompany && product.companyName) {
      const seller = document.createElement('div');
      seller.className = 'store-seller';
      seller.textContent = (readLang() === 'en' ? 'Sold by: ' : 'البائع: ') + product.companyName;
      body.appendChild(seller);
    }

    const meta = document.createElement('div');
    meta.className = 'ex-meta';
    meta.textContent = storeCategoryName(product.category);
    body.appendChild(meta);

    const desc = storeProductDesc(product);
    if (desc) {
      const descEl = document.createElement('div');
      descEl.className = 'ex-meta';
      descEl.textContent = desc;
      body.appendChild(descEl);
    }

    const price = document.createElement('div');
    price.className = 'store-price';
    price.textContent = (Number(product.price) || 0) + ' ' + t('currency_egp');
    body.appendChild(price);

    if (product.fromCompany) {
      const visit = document.createElement('button');
      visit.type = 'button';
      visit.className = 'secondary store-add-btn';
      visit.addEventListener('click', function () {
        const link = safeHttps(product.url);
        if (link) window.open(link, '_blank', 'noopener,noreferrer');
      });
      visit.textContent = readLang() === 'en' ? 'Buy from the seller\'s store' : 'اشترِ من متجر البائع';
      body.appendChild(visit);
      card.appendChild(body);
      storeGrid.appendChild(card);
      return;
    }

    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'secondary store-add-btn';
    addBtn.textContent = t('store_add_to_cart');
    addBtn.addEventListener('click', function () {
      addToCart(product, flavorsOf(product)[0]);
    });
    body.appendChild(addBtn);

    card.appendChild(body);
    storeGrid.appendChild(card);
  });
  Array.prototype.forEach.call(storeGrid.children, function (card, i) {
    card.addEventListener('click', function (e) {
      if (e.target.closest('button, a')) return;
      openStoreProduct(matches[i]);
    });
    card.setAttribute('tabindex', '0');
    card.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target === card) openStoreProduct(matches[i]); });
  });
}

/* ---------- صفحات المتجر: المنتج والسلة والطلبات (التصميم المعتمد 252-254) ---------- */
let storeView = 'list';
let openProduct = null;
let openQty = 1;
let openFlavor = '';
let ordersFilter = 'all';
let myOrders = [];

function stEl(tag, cls, text) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text != null) el.textContent = text;
  return el;
}
function stBtn(cls, text, fn) {
  const b = stEl('button', cls, text);
  b.type = 'button';
  b.addEventListener('click', fn);
  return b;
}
const egp = function (v) { return v + ' ' + t('currency_egp'); };
const flavorsOf = function (p) { return Array.isArray(p.flavors) ? p.flavors.filter(Boolean) : []; };
function productImage(p) {
  if (!p) return STORE_COVERS.supplements;
  return (p.fromCompany ? safeHttps(p.imageUrl) : p.imageUrl) || STORE_COVERS[p.category] || STORE_COVERS.supplements;
}
const productById = function (id) { return storeProducts.find(function (p) { return p.id === id; }); };
const cartCount = function () { return storeCart.reduce(function (n, i) { return n + i.qty; }, 0); };

function openStoreProduct(product) {
  openProduct = product;
  openQty = 1;
  openFlavor = flavorsOf(product)[0] || '';
  setStoreView('product');
}

function paintStoreNav() {
  const root = document.getElementById('client-store');
  if (!root) return;
  let nav = document.getElementById('store-nav');
  if (!nav) {
    nav = stEl('div', 'store-nav');
    nav.id = 'store-nav';
    root.appendChild(nav);
  }
  nav.innerHTML = '';
  nav.appendChild(stBtn('secondary', t('store_cart_title') + (cartCount() ? ' (' + cartCount() + ')' : ''), function () { setStoreView('cart'); }));
  nav.appendChild(stBtn('secondary', t('store_my_orders_title'), function () { setStoreView('orders'); }));
}

export function setStoreView(view) {
  const root = document.getElementById('client-store');
  if (!root) return;
  storeView = view;
  root.dataset.view = view;
  const title = root.querySelector('.store-title');
  const sub = root.querySelector('.store-sub');
  bindStoreBack();
  let box = document.getElementById('store-product');
  if (!box) {
    box = stEl('div', '');
    box.id = 'store-product';
    root.insertBefore(box, document.getElementById('store-cart-box'));
  }
  box.innerHTML = '';
  if (view === 'product' && openProduct) {
    const p = openProduct;
    title.textContent = storeProductName(p);
    sub.textContent = [storeCategoryName(p.category), p.fromCompany ? p.companyName : '', openFlavor].filter(Boolean).join(' · ');
    const img = stEl('img', 'store-phero');
    img.src = productImage(p);
    img.alt = '';
    if (p.fromCompany) img.referrerPolicy = 'no-referrer';
    box.appendChild(img);
    const stats = stEl('div', 'ap-tstats');
    [[egp(Number(p.price) || 0), t('store_price_label')], [p.servings, t('store_servings_label')], [p.protein ? p.protein + ' ' + t('store_gram') : '', t('store_protein_label')]].forEach(function (s, i) {
      if (!s[0]) return;
      const d = stEl('div');
      d.appendChild(stEl('b', i === 0 ? 'hi' : '', String(s[0])));
      d.appendChild(stEl('span', '', s[1]));
      stats.appendChild(d);
    });
    box.appendChild(stats);
    const desc = storeProductDesc(p);
    if (desc) box.appendChild(stEl('p', 'store-pdesc', desc));
    const chipRow = function (label, values, current, pick) {
      box.appendChild(stEl('b', 'store-plabel', label));
      const row = stEl('div', 'store-pchips');
      values.forEach(function (v) {
        const b = stBtn(v === current ? 'on' : '', String(v), function () { pick(v); setStoreView('product'); });
        b.setAttribute('aria-pressed', String(v === current));
        row.appendChild(b);
      });
      box.appendChild(row);
    };
    if (flavorsOf(p).length) chipRow(t('store_flavor_label'), flavorsOf(p), openFlavor, function (v) { openFlavor = v; });
    if (!p.fromCompany) chipRow(t('store_qty_label'), [1, 2, 3], openQty, function (v) { openQty = v; });
    const bottom = stEl('div', 'store-bottom');
    if (p.fromCompany) {
      bottom.appendChild(stBtn('store-main', t('store_buy_seller'), function () {
        const link = safeHttps(p.url);
        if (link) window.open(link, '_blank', 'noopener,noreferrer');
      }));
    } else {
      bottom.appendChild(stBtn('store-main', t('store_add_to_cart'), function () {
        for (let i = 0; i < openQty; i++) addToCart(p, openFlavor);
        setStoreView('cart');
      }));
      bottom.appendChild(stBtn('store-alt', t('store_cart_short'), function () { setStoreView('cart'); }));
    }
    box.appendChild(bottom);
  } else if (view === 'cart') {
    title.textContent = t('store_cart_title');
    sub.textContent = fill('store_cart_count', { n: cartCount() });
    renderCart();
  } else if (view === 'orders') {
    title.textContent = t('store_my_orders_title');
    sub.textContent = t('store_orders_sub');
    renderMyOrders();
  } else {
    title.textContent = t('tab_store');
    sub.textContent = t('store_sub');
    paintStoreNav();
  }
  window.scrollTo(0, 0);
}

/* زرار الرجوع بتاع الحساب نفسه بيرجّع لقائمة المتجر من الصفحات الداخلية */
function bindStoreBack() {
  const back = document.getElementById('client-account-back');
  if (!back || back.dataset.store) return;
  back.dataset.store = '1';
  back.addEventListener('click', function (e) {
    const root = document.getElementById('client-store');
    if (storeView !== 'list' && root && !root.classList.contains('hidden') && root.offsetParent) {
      e.stopImmediatePropagation();
      setStoreView('list');
    }
  }, true);
}

function renderMyOrders() {
  let chipsBox = document.getElementById('store-order-chips');
  if (!chipsBox) {
    chipsBox = stEl('div', 'store-pchips');
    chipsBox.id = 'store-order-chips';
    storeOrdersList.parentNode.insertBefore(chipsBox, storeOrdersList);
  }
  chipsBox.innerHTML = '';
  [['all', 'store_orders_all'], ['open', 'store_orders_open'], ['done', 'store_orders_done']].forEach(function (c) {
    chipsBox.appendChild(stBtn(ordersFilter === c[0] ? 'on' : '', t(c[1]), function () { ordersFilter = c[0]; renderMyOrders(); }));
  });
  let again = document.getElementById('store-again');
  if (!again) {
    again = stEl('div', 'store-bottom');
    again.id = 'store-again';
    again.appendChild(stBtn('store-main', '', function () { setStoreView('list'); }));
    storeOrdersList.parentNode.appendChild(again);
  }
  again.firstChild.textContent = t('store_shop_again');
  storeOrdersList.innerHTML = '';
  const list = myOrders.filter(function (o) {
    if (ordersFilter === 'done') return o.status === 'delivered';
    if (ordersFilter === 'open') return o.status !== 'delivered' && o.status !== 'cancelled';
    return true;
  });
  if (!list.length) {
    const none = stEl('li', '', t('store_no_orders'));
    none.style.flexDirection = 'column';
    addFig(none, 'basket');
    storeOrdersList.appendChild(none);
    return;
  }
  const sep = readLang() === 'ar' ? '، ' : ', ';
  list.forEach(function (order) {
    const open = order.status !== 'delivered' && order.status !== 'cancelled';
    const row = stEl('li', 'store-row' + (open ? ' live' : ''));
    const first = (order.items || [])[0] || {};
    const img = stEl('img');
    img.src = productImage(productById(first.productId));
    img.alt = '';
    row.appendChild(img);
    const text = stEl('div');
    const when = order.createdAt ? new Date(order.createdAt).toLocaleDateString(readLang() === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'long' }) : '';
    text.appendChild(stEl('b', '', t('store_order_word') + (orderNo(order) ? ' #' + orderNo(order) : '') + ' · ' + when));
    text.appendChild(stEl('small', '', (order.items || []).map(function (i) { return i.name + (i.qty > 1 ? ' ×' + i.qty : ''); }).join(sep) + ' · ' + egp(order.total)));
    row.appendChild(text);
    row.appendChild(stEl('em', '', storeOrderStatusLabel(order.status)));
    storeOrdersList.appendChild(row);
  });
}

function addToCart(product, flavor) {
  const name = storeProductName(product) + (flavor ? ' (' + flavor + ')' : '');
  const existing = storeCart.find(function (item) { return item.productId === product.id && item.name === name; });
  if (existing) {
    existing.qty += 1;
  } else {
    storeCart.push({
      productId: product.id,
      name: name,
      price: Number(product.price) || 0,
      qty: 1
    });
  }
  renderCart();
}

function cartTotal() {
  return storeCart.reduce(function (sum, item) { return sum + item.price * item.qty; }, 0);
}

/* مصاريف التوصيل: من إعدادات الدفع، بتتقري مرة أول ما السلة تتعرض */
let storeDelivery = null;
function deliveryFee() { return storeCart.length ? (storeDelivery || 0) : 0; }
function loadDeliveryFee() {
  return Promise.resolve(fetchPaymentSettings()).then(function (s) {
    storeDelivery = Math.max(0, Number(s && s.deliveryFee) || 0);
    return storeDelivery;
  });
}
function orderNo(order) {
  const n = Date.parse((order && order.createdAt) || '');
  return n ? String(n).slice(-6) : '';
}

function renderCart() {
  storeCartBox.classList.remove('hidden');
  storeCartList.innerHTML = '';
  const has = storeCart.length > 0;
  if (!has) storeCartList.appendChild(stEl('li', '', t('store_cart_empty')));

  storeCart.forEach(function (item, index) {
    const row = stEl('li', 'store-cart-row store-row');
    const img = stEl('img');
    img.src = productImage(productById(item.productId));
    img.alt = '';
    row.appendChild(img);
    const text = stEl('div');
    text.appendChild(stEl('b', '', item.name));
    const qty = stEl('small', 'store-qty');
    const minus = stBtn('store-cart-qty-btn', '−', function () {
      item.qty -= 1;
      if (item.qty <= 0) storeCart.splice(index, 1);
      renderCart();
    });
    minus.setAttribute('aria-label', t('store_qty_less'));
    const plus = stBtn('store-cart-qty-btn', '+', function () {
      item.qty += 1;
      renderCart();
    });
    plus.setAttribute('aria-label', t('store_qty_more'));
    qty.appendChild(minus);
    qty.appendChild(stEl('span', '', '× ' + item.qty));
    qty.appendChild(plus);
    text.appendChild(qty);
    row.appendChild(text);
    row.appendChild(stEl('em', '', egp(item.price * item.qty)));
    storeCartList.appendChild(row);
  });

  /* العنوان ظاهر في السلة نفسها */
  let addr = document.getElementById('store-addr');
  if (!addr) {
    addr = stEl('label', 'store-addr');
    addr.id = 'store-addr';
    addr.appendChild(stEl('b', '', ''));
    addr.appendChild(storePayNote);
    storeCartTotal.parentNode.insertBefore(addr, storeCartTotal);
  }
  addr.firstChild.textContent = t('store_address_label');
  addr.classList.toggle('hidden', !has);
  storeCartTotal.className = 'ap-tstats';
  storeCartTotal.innerHTML = '';
  if (deliveryFee()) {
    const fee = stEl('div');
    fee.appendChild(stEl('b', '', egp(deliveryFee())));
    fee.appendChild(stEl('span', '', t('store_delivery_label')));
    storeCartTotal.appendChild(fee);
  }
  const total = stEl('div');
  total.appendChild(stEl('b', 'hi', egp(cartTotal() + deliveryFee())));
  total.appendChild(stEl('span', '', t('store_total_label')));
  storeCartTotal.appendChild(total);
  if (has && storeDelivery === null) loadDeliveryFee().then(function (fee) { if (fee) renderCart(); }).catch(function () {});
  storeCartTotal.classList.toggle('hidden', !has);
  const go = document.getElementById('store-checkout-btn');
  go.classList.toggle('hidden', !has);
  if (!has) storeCheckoutForm.classList.add('hidden');
  if (storeView === 'cart') {
    const sub = document.querySelector('#client-store .store-sub');
    if (sub) sub.textContent = fill('store_cart_count', { n: cartCount() });
  }
  paintStoreNav();
}

export function fillStorePayMethodSelect() {
  const keep = storePayMethod.value;
  storePayMethod.innerHTML = '';
  [
    ['vodafone_cash', 'payment_method_vodafone'],
    ['instapay', 'payment_method_instapay']
  ].forEach(function (pair) {
    const option = document.createElement('option');
    option.value = pair[0];
    option.textContent = t(pair[1]);
    storePayMethod.appendChild(option);
  });
  storePayMethod.value = keep;
}

function storeOrderStatusLabel(status) {
  return t('store_order_status_' + status) || status;
}

async function loadMyStoreOrders() {
  try {
    const snapshot = await getDocs(query(collection(db, 'storeOrders'), where('clientEmail', '==', readClientEmail())));
    myOrders = snapshot.docs.map(function (item) { return Object.assign({ id: item.id }, item.data()); });
    myOrders.sort(function (a, b) { return (b.createdAt || '').localeCompare(a.createdAt || ''); });
  } catch (error) {
    myOrders = [];
  }
  renderMyOrders();
}

export async function showClientStore() {
  if (!storeProductsLoaded) {
    fillStoreCategoryFilter();
    await loadStoreProducts();
  }
  renderStoreGrid();
  renderCart();
  setStoreView('list');
  await loadMyStoreOrders();
}

let pickedProductImage = '';

export function fillProductCategorySelect() {
  newProductCategory.innerHTML = '';
  STORE_CATEGORIES.forEach(function (key) {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = storeCategoryName(key);
    newProductCategory.appendChild(option);
  });
}

function clearPickedProductImage() {
  pickedProductImage = '';
  productFile.value = '';
  productPreview.src = '';
  productPreviewBox.classList.add('hidden');
  /* النص فقط: كتابة نص الزر كله كانت بتشيل خانة اختيار الملف معاه */
  productFileLabel.querySelector('span').textContent = t('choose_med_image');
  document.getElementById('product-hero-img').src = 'assets/c/prod-hero.webp';
}

export async function loadStoreProductsAdmin() {
  storeAdminList.innerHTML = '';
  let products = [];
  try {
    const snapshot = await getDocs(collection(db, 'storeProducts'));
    products = snapshot.docs.map(function (item) { return Object.assign({ id: item.id }, item.data()); });
  } catch (error) {
    products = [];
  }

  if (!products.length) {
    const note = document.createElement('p');
    note.className = 'message';
    note.textContent = t('store_empty');
    storeAdminList.appendChild(note);
    return;
  }

  products.forEach(function (product) {
    const card = document.createElement('div');
    card.className = 'review-card';

    const name = document.createElement('div');
    name.className = 'ex-name';
    name.textContent = storeProductName(product) + ' — ' + (Number(product.price) || 0) + ' ' + t('currency_egp');
    card.appendChild(name);

    const meta = document.createElement('div');
    meta.className = 'ex-meta';
    meta.textContent = storeCategoryName(product.category);
    card.appendChild(meta);

    const activeLabel = document.createElement('label');
    activeLabel.className = 'rest';
    const activeCheckbox = document.createElement('input');
    activeCheckbox.type = 'checkbox';
    activeCheckbox.checked = product.active !== false;
    activeLabel.appendChild(activeCheckbox);
    const activeSpan = document.createElement('span');
    activeSpan.textContent = t('plan_active_label');
    activeLabel.appendChild(activeSpan);
    card.appendChild(activeLabel);

    const btnRow = document.createElement('div');
    btnRow.className = 'row';
    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'delete';
    deleteBtn.innerHTML = DELETE_ICON_SVG;
    btnRow.appendChild(deleteBtn);
    const qrBtn = document.createElement('button');
    qrBtn.type = 'button';
    qrBtn.className = 'secondary';
    qrBtn.textContent = readLang() === 'ar' ? 'رمز QR للطباعة' : 'Print QR code';
    qrBtn.addEventListener('click', function () {
      if (window.ADAM_SCAN && window.ADAM_SCAN.printLabels) {
        window.ADAM_SCAN.printLabels([{ kind: 'p', id: product.id, name: storeProductName(product), sub: (Number(product.price) || 0) + ' ' + t('currency_egp') }]);
      }
    });
    btnRow.appendChild(qrBtn);
    const nutBtn = document.createElement('button');
    nutBtn.type = 'button';
    nutBtn.className = 'secondary';
    nutBtn.textContent = readLang() === 'ar' ? 'القيم الغذائية' : 'Nutrition facts';
    btnRow.appendChild(nutBtn);
    card.appendChild(btnRow);
    const nutHost = document.createElement('div');
    card.appendChild(nutHost);
    const nutSum = window.ADAM_SCAN && window.ADAM_SCAN.nutritionSummary ? window.ADAM_SCAN.nutritionSummary(product) : '';
    if (nutSum) meta.textContent = storeCategoryName(product.category) + ' · ' + nutSum;
    nutBtn.addEventListener('click', function () {
      if (nutHost.firstChild) { nutHost.innerHTML = ''; return; }
      if (!(window.ADAM_SCAN && window.ADAM_SCAN.nutritionEditor)) return;
      window.ADAM_SCAN.nutritionEditor(nutHost, product, function (vals) {
        return updateDoc(doc(db, 'storeProducts', product.id), vals);
      }, function () {
        storeProductsLoaded = false;
        const sum = window.ADAM_SCAN.nutritionSummary(product);
        meta.textContent = storeCategoryName(product.category) + (sum ? ' · ' + sum : '');
      });
    });

    const rowMessage = document.createElement('p');
    rowMessage.className = 'message';
    card.appendChild(rowMessage);

    activeCheckbox.addEventListener('change', async function () {
      rowMessage.textContent = t('saving');
      try {
        await updateDoc(doc(db, 'storeProducts', product.id), { active: activeCheckbox.checked });
        storeProductsLoaded = false;
        setStatusMessage(rowMessage, t('product_saved'), 'success');
      } catch (error) {
        rowMessage.textContent = problemText(error);
      }
    });

    deleteBtn.addEventListener('click', async function () {
      if (!confirm(t('confirm_delete'))) return;
      try {
        await deleteDoc(doc(db, 'storeProducts', product.id));
        storeProductsLoaded = false;
        loadStoreProductsAdmin();
      } catch (error) {
        rowMessage.textContent = problemText(error);
      }
    });

    storeAdminList.appendChild(card);
  });
}

function storeOrderAdminStatusButtons(order, container, rowMessage) {
  container.innerHTML = '';

  function statusBtn(labelKey, nextStatus, cls) {
    const btn = document.createElement('button');
    btn.type = 'button';
    if (cls) btn.className = cls;
    btn.textContent = t(labelKey);
    btn.addEventListener('click', async function () {
      rowMessage.textContent = t('saving');
      try {
        await updateDoc(doc(db, 'storeOrders', order.id), { status: nextStatus });
        setStatusMessage(rowMessage, t('saved'), 'success');
        loadStoreOrdersAdmin();
      } catch (error) {
        rowMessage.textContent = problemText(error);
      }
    });
    container.appendChild(btn);
  }

  if (order.status === 'submitted') {
    statusBtn('store_confirm_order_btn', 'confirmed');
    statusBtn('store_cancel_order_btn', 'cancelled', 'secondary');
  } else if (order.status === 'confirmed') {
    statusBtn('store_deliver_order_btn', 'delivered');
    statusBtn('store_cancel_order_btn', 'cancelled', 'secondary');
  }
}

/* طلبات المتجر (التصميم المعتمد 304): تصفية وقائمة، والأزرار للطلب المختار */
let adminOrdersFilter = 'submitted';
let adminOrderOpen = '';

export async function loadStoreOrdersAdmin() {
  let orders = [];
  try {
    const snapshot = await getDocs(collection(db, 'storeOrders'));
    orders = snapshot.docs.map(function (item) { return Object.assign({ id: item.id }, item.data()); });
    orders.sort(function (a, b) { return (b.createdAt || '').localeCompare(a.createdAt || ''); });
  } catch (error) {
    orders = [];
  }
  if (!storeProductsLoaded) await loadStoreProducts();
  paintStoreOrdersAdmin(orders);
}

function paintStoreOrdersAdmin(orders) {
  storeOrdersAdminList.innerHTML = '';
  const fresh = orders.filter(function (o) { return o.status === 'submitted'; }).length;
  const sub = document.getElementById('admin-board-sub');
  const section = storeOrdersAdminList.closest('.adm-section');
  if (section) {
    section.dataset.sub = fill('store_admin_new', { n: fresh });
    if (sub && !section.classList.contains('hidden')) sub.textContent = section.dataset.sub;
  }

  const chips = stEl('div', 'store-pchips');
  [['submitted', 'store_adm_new'], ['confirmed', 'store_adm_confirmed'], ['delivered', 'store_orders_done'], ['cancelled', 'store_adm_cancelled'], ['all', 'store_orders_all']].forEach(function (c) {
    const btn = stBtn(adminOrdersFilter === c[0] ? 'on' : '', t(c[1]), function () { adminOrdersFilter = c[0]; paintStoreOrdersAdmin(orders); });
    btn.setAttribute('aria-pressed', String(adminOrdersFilter === c[0]));
    chips.appendChild(btn);
  });
  storeOrdersAdminList.appendChild(chips);

  const shown = orders.filter(function (o) { return adminOrdersFilter === 'all' || o.status === adminOrdersFilter; });
  if (!shown.length) {
    storeOrdersAdminList.appendChild(stEl('p', 'message', t(orders.length ? 'store_adm_none' : 'store_no_orders_admin')));
  } else if (!shown.some(function (o) { return o.id === adminOrderOpen; })) {
    adminOrderOpen = shown[0].id;
  }

  const sep = readLang() === 'ar' ? '، ' : ', ';
  const list = stEl('div', 'adm-rows');
  shown.forEach(function (order) {
    const row = stBtn('adm-row' + (order.id === adminOrderOpen ? ' on' : ''), '', function () { adminOrderOpen = order.id; paintStoreOrdersAdmin(orders); });
    row.setAttribute('aria-pressed', String(order.id === adminOrderOpen));
    const img = stEl('img');
    img.src = productImage(productById(((order.items || [])[0] || {}).productId));
    img.alt = '';
    const text = stEl('span');
    text.appendChild(stEl('b', '', t('store_order_word') + (orderNo(order) ? ' #' + orderNo(order) : '') + ' · ' + (order.clientName || order.clientEmail)));
    text.appendChild(stEl('small', '', (order.items || []).map(function (i) { return i.name + (i.qty > 1 ? ' ×' + i.qty : ''); }).join(sep) + (order.note ? ' · ' + order.note : '')));
    row.append(img, text, stEl('em', '', egp(order.total)));
    list.appendChild(row);
  });
  storeOrdersAdminList.appendChild(list);

  const open = shown.find(function (o) { return o.id === adminOrderOpen; });
  if (open) {
    const info = stEl('p', 'ex-meta', t(
      open.method === 'vodafone_cash' ? 'payment_method_vodafone' :
      open.method === 'instapay' ? 'payment_method_instapay' : 'payment_method_bank'
    ) + ' · ' + (open.reference || '') + ' · ' + storeOrderStatusLabel(open.status));
    storeOrdersAdminList.appendChild(info);
  }

  const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString();
  const week = orders.filter(function (o) { return o.status !== 'cancelled' && (o.createdAt || '') >= weekAgo; });
  const stats = stEl('div', 'ap-tstats adm-two');
  [[egp(week.reduce(function (n, o) { return n + (Number(o.total) || 0); }, 0)), t('store_adm_week'), 'hi'], [week.length, t('store_adm_count'), '']].forEach(function (s) {
    const d = stEl('div');
    d.appendChild(stEl('b', s[2], String(s[0])));
    d.appendChild(stEl('span', '', s[1]));
    stats.appendChild(d);
  });
  storeOrdersAdminList.appendChild(stats);

  if (open) {
    const acts = stEl('div', 'adm-acts');
    const rowMessage = stEl('p', 'message');
    storeOrdersAdminList.append(acts, rowMessage);
    storeOrderAdminStatusButtons(open, acts, rowMessage);
  }
}

export function runStoreNotify2() {
applyLanguage();
document.getElementById('verify-done-btn').addEventListener('click', function () {
  checkVerified(false);
});
document.getElementById('verify-resend-btn').addEventListener('click', function () {
  sendVerifyMail(auth.currentUser, document.getElementById('verify-message'));
});
/*
 * "الإيميل ده غلط": الحساب لسه متعملش من دقايق ومفيهوش أي بيانات،
 * فبنمسحه خالص. لو سبناه، صاحب الإيميل الحقيقي لما ييجي يسجّل
 * هيلاقي "الإيميل ده مستخدم" ومش هيعرف يدخل
 */
document.getElementById('verify-wrong-btn').addEventListener('click', async function () {
  const user = auth.currentUser;
  verifySentFor = '';
  try {
    if (user && typeof user.delete === 'function' && !user.emailVerified) await user.delete();
  } catch (error) {
    /* لو فايربيز طلبت دخول جديد قبل المسح، بنخرج بس */
  }
  try { await signOut(auth); } catch (e) { /* تجاهل */ }
  showScreen(signupScreen);
});
// العميل بيدوس اللينك من تطبيق الإيميل ويرجع — نكمّل لوحدنا من غير ما يدوس حاجة
document.addEventListener('visibilitychange', function () {
  if (document.visibilityState !== 'visible') return;
  const screen = document.getElementById('verify-screen');
  if (screen && !screen.classList.contains('hidden')) checkVerified(true);
});
}

/* ============================================================
   تأكيد الإيميل
   ------------------------------------------------------------
   فايربيز بتبعت الرسالة بنفسها ومجانًا — مفيش سيرفر ولا إعداد.
   بنطلب التأكيد من الحسابات الجديدة بس (اللي اتعملت من النهارده)
   ومن أي حد لسه ما كمّلش بياناته. العميل القديم اللي شغال بقاله
   فترة مش هيتقفل عليه
   ============================================================ */

var VERIFY_SINCE = '2026-09-23T00:00:00Z';

var verifySentFor = '';

var verifyCooldownUntil = 0;

var verifyTimer = null;

var verifyUser = null;

function accountIsNew(user) {
  const created = user && user.metadata && user.metadata.creationTime;
  if (!created) return false;
  const time = Date.parse(created);
  return !isNaN(time) && time >= Date.parse(VERIFY_SINCE);
}

/* لسه محتاج يأكد؟ (مش معناها إننا نقفل عليه) */
export function verifyPending(user, clientData) {
  if (!user || user.emailVerified !== false) return false;
  if (accountIsNew(user)) return true;
  // حساب قديم بس لسه ما كمّلش بياناته = لسه ما بدأش فعلًا
  return !(clientData && clientData.onboarded);
}

/*
 * العميل الجديد بيدخل على طول من غير ما يستنى الرسالة (كانت بتروح
 * الـ Spam ويتوه). عنده ٣ أيام يأكد وفي شريط صغير بيفكّره. بعد الـ٣
 * أيام بس بتظهر شاشة التأكيد — عشان الحسابات بإيميلات وهمية ماتفضلش
 */
var VERIFY_GRACE_DAYS = 3;

function verifyDaysLeft(user) {
  const created = Date.parse((user && user.metadata && user.metadata.creationTime) || '');
  if (isNaN(created)) return 0;
  return Math.max(0, Math.ceil((created + VERIFY_GRACE_DAYS * 86400000 - Date.now()) / 86400000));
}

export function needsEmailVerify(user, clientData) {
  return verifyPending(user, clientData) && verifyDaysLeft(user) <= 0;
}

/* أول مرة في الجهاز ده: نبعت الرسالة لوحدها */
export function verifySoftStart(user) {
  const email = (user.email || '').toLowerCase();
  let sent = '';
  try { sent = localStorage.getItem('adam-verify-sent:' + email) || ''; } catch (e) { sent = ''; }
  if (!sent && verifySentFor !== email) {
    verifySentFor = email;
    try { localStorage.setItem('adam-verify-sent:' + email, new Date().toISOString()); } catch (e) { /* عادي */ }
    sendVerifyMail(user, null);
  }
  renderVerifyBanner(user);
}

export function renderVerifyBanner(user) {
  const box = document.getElementById('verify-banner');
  if (!box) return;
  const show = !!(user && user.emailVerified === false);
  box.classList.toggle('hidden', !show);
  if (!show) return;
  const n = verifyDaysLeft(user);
  box.innerHTML = '';
  const title = document.createElement('strong');
  title.textContent = n > 0 ? fill('vb_title', { n: n, w: readLang() === 'ar' ? (n >= 3 && n <= 10 ? 'أيام' : 'يوم') : (n === 1 ? 'day' : 'days') }) : t('verify_title');
  const text = document.createElement('p');
  const parts = t('vb_text').split('{email}');
  text.appendChild(document.createTextNode(parts[0] || ''));
  const mail = document.createElement('bdi');
  mail.setAttribute('dir', 'ltr');
  mail.textContent = user.email || '';
  text.appendChild(mail);
  text.appendChild(document.createTextNode(parts.slice(1).join('')));
  const row = document.createElement('div');
  row.className = 'vb-row';
  const done = document.createElement('button');
  done.type = 'button';
  done.className = 'vb-done';
  done.textContent = t('vb_done');
  const again = document.createElement('button');
  again.type = 'button';
  again.className = 'vb-again';
  again.textContent = t('verify_resend_btn');
  const msg = document.createElement('p');
  msg.className = 'message vb-msg';
  done.addEventListener('click', async function () {
    msg.textContent = t('verify_checking');
    try {
      const u = auth.currentUser;
      if (u && typeof u.reload === 'function') await u.reload();
      const fresh = auth.currentUser || u;
      if (fresh && fresh.emailVerified) {
        try { await fresh.getIdToken(true); } catch (e) { /* هيتجدد لوحده */ }
        box.innerHTML = '';
        const okMsg = document.createElement('strong');
        okMsg.textContent = t('vb_ok');
        box.appendChild(okMsg);
        setTimeout(function () { location.reload(); }, 1500);
        return;
      }
      msg.textContent = t('verify_not_yet');
    } catch (error) {
      msg.textContent = t('problem') + ((error && error.message) || '');
    }
  });
  again.addEventListener('click', function () { sendVerifyMail(auth.currentUser, msg); });
  row.append(done, again);
  box.append(title, text, row, msg);
}

export function verifyContinueUrl() {
  return location.href.split('#')[0].split('?')[0] + '?lang=' + readLang();
}

async function sendVerifyMail(user, message) {
  if (!user) return;
  if (Date.now() < verifyCooldownUntil) { paintVerifyCooldown(); return; }
  try { auth.languageCode = readLang(); } catch (e) { /* تجاهل */ }
  try {
    try {
      await sendEmailVerification(user, { url: verifyContinueUrl() });
    } catch (error) {
      // لو الدومين مش متسجّل كرابط رجوع، نبعت من غير رابط رجوع
      const code = (error && error.code) || '';
      if (code.indexOf('continue-uri') === -1 && code.indexOf('unauthorized') === -1) throw error;
      await sendEmailVerification(user);
    }
    verifyCooldownUntil = Date.now() + 60 * 1000;
    if (message) setStatusMessage(message, t('verify_sent'), 'success');
    paintVerifyCooldown();
  } catch (error) {
    const code = (error && error.code) || '';
    if (message) {
      message.textContent = code === 'auth/too-many-requests'
        ? t('verify_too_many')
        : t('problem') + ((error && error.message) || '');
    }
    // فايربيز قفلت الإرسال مؤقتًا — نستنى دقيقة قبل ما نجرّب
    if (code === 'auth/too-many-requests') {
      verifyCooldownUntil = Date.now() + 60 * 1000;
      paintVerifyCooldown();
    }
  }
}

export function paintVerifyText() {
  const pic = document.getElementById('verify-pic');
  if (pic && window.__adamFem) pic.src = 'assets/c/acc-verify' + (window.__adamFem() ? '-f' : '') + '.webp';
  paintTexts([['#verify-screen .st-h', 'أكّد إيميلك', 'أكّدي إيميلك', 'Confirm your email'],
    ['#verify-screen .st-text', 'افتح الرسالة واضغط الرابط، ثم ارجع هنا. لم تصل؟ انظر في الرسائل غير المرغوبة.', 'افتحي الرسالة واضغطي الرابط، ثم ارجعي هنا. لم تصل؟ انظري في الرسائل غير المرغوبة.', 'Open the message, tap the link, then come back here. Nothing arrived? Check your spam folder.'],
    ['#verify-wrong-btn small', 'غيّره وأرسل من جديد', 'غيّريه وأرسلي من جديد', 'Change it and send again']]);
  const back = document.getElementById('verify-back-btn');
  if (back) back.onclick = function () { const out = document.getElementById('logout-btn'); if (out) out.click(); };
  const box = document.getElementById('verify-text');
  if (!box || !verifyUser) return;
  // الإيميل إنجليزي جوه جملة عربي — بنعزله عشان النقطة والحروف ما تتقلبش
  const parts = t('verify_text').split('{email}');
  box.textContent = '';
  box.appendChild(document.createTextNode(parts[0] || ''));
  const mail = document.createElement('bdi');
  mail.className = 'verify-email';
  mail.setAttribute('dir', 'ltr');
  mail.textContent = verifyUser.email || '';
  box.appendChild(mail);
  box.appendChild(document.createTextNode(parts.slice(1).join('{email}')));
}

export function paintVerifyCooldown() {
  const soft = document.querySelector('#verify-banner .vb-again');
  if (soft) {
    const wait = Math.ceil((verifyCooldownUntil - Date.now()) / 1000);
    soft.disabled = wait > 0;
    soft.textContent = wait > 0 ? fill('verify_resend_wait', { n: wait }) : t('verify_resend_btn');
  }
  const btn = document.getElementById('verify-resend-btn');
  if (!btn) return;
  const left = Math.ceil((verifyCooldownUntil - Date.now()) / 1000);
  if (left > 0) {
    btn.disabled = true;
    btn.textContent = fill('verify_resend_wait', { n: left });
    clearTimeout(verifyTimer);
    verifyTimer = setTimeout(paintVerifyCooldown, 1000);
  } else {
    btn.disabled = false;
    btn.textContent = t('verify_resend_btn');
  }
}

export function showVerifyScreen(user) {
  verifyUser = user;
  showScreen(document.getElementById('verify-screen'));
  document.getElementById('verify-message').textContent = '';
  paintVerifyText();
  paintVerifyCooldown();
  // أول مرة نشوف الحساب ده في الجلسة دي: نبعت الرسالة تلقائي
  const email = (user.email || '').toLowerCase();
  if (verifySentFor !== email) {
    verifySentFor = email;
    sendVerifyMail(user, document.getElementById('verify-message'));
  }
}

/*
 * بنسأل فايربيز: الحساب اتأكد؟ ولو آه بنجدد توكن الدخول — من غير
 * التجديد قواعد الأمان تفضل شايفاه "مش متأكد" لحد ساعة كاملة
 */
async function checkVerified(quiet) {
  const message = document.getElementById('verify-message');
  const user = auth.currentUser;
  if (!user) return false;
  if (!quiet) message.textContent = t('verify_checking');
  try {
    if (typeof user.reload === 'function') await user.reload();
    const fresh = auth.currentUser || user;
    if (fresh.emailVerified) {
      try { await fresh.getIdToken(true); } catch (e) { /* هيتجدد لوحده */ }
      message.textContent = '';
      await routeUser(fresh);
      return true;
    }
    if (!quiet) message.textContent = t('verify_not_yet');
  } catch (error) {
    if (!quiet) message.textContent = t('problem') + ((error && error.message) || '');
  }
  return false;
}

var notifReturnScreen = null;

var notifChatLast = {};

var NOTIF_CHAT_GAP = 3 * 60 * 1000;

export var NOTIF_KEEP_DAYS = 45;

export var NOTIF_PAGE = 50;

export var CHAT_PAGE = 50;

var FB_MESSAGING_URL = 'https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging.js';

export function notifMe() {
  const user = auth.currentUser;
  return (user && user.email) ? user.email.toLowerCase() : '';
}

function notifClip(text, max) {
  const clean = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
  return clean.length > max ? clean.slice(0, max - 1) + '…' : clean;
}

// split/join مش replace — عشان رسالة فيها $ ما تتلخبطش
export function notifFill(key, params) {
  let out = t(key);
  Object.keys(params || {}).forEach(function (name) {
    out = out.split('{' + name + '}').join(String(params[name] == null ? '' : params[name]));
  });
  return out;
}

function buildNotifText(type, paramsFn) {
  const out = {};
  ['ar', 'en'].forEach(function (target) {
    out[target] = withLang(target, function () {
      const params = paramsFn ? (paramsFn() || {}) : {};
      return {
        t: notifClip(notifFill('notif_t_' + type, params), 90),
        b: notifClip(notifFill('notif_b_' + type, params), 160)
      };
    });
  });
  return out;
}

/* فريق العميل: المدرب الأساسي وكل متخصص اختاره. مفيش فريق = صاحب المنصة */
export function teamEmailsOf(data) {
  const out = [];
  if (data && data.coachEmail) out.push(data.coachEmail);
  const team = (data && data.team) || {};
  Object.keys(team).forEach(function (key) { if (team[key]) out.push(team[key]); });
  if (!out.length) out.push(COACH_EMAIL);
  return out;
}

/*
 * الإشعار إضافة — عمره ما يوقف الحاجة الأصلية. أي فشل هنا
 * بيتبلع في سكوت: البرنامج اتحفظ والرسالة وصلت في كل الأحوال
 */
export async function notify(recipients, type, opts) {
  try {
    opts = opts || {};
    const me = notifMe();
    if (!me) return 0;
    const list = (Array.isArray(recipients) ? recipients : [recipients])
      .map(function (email) { return String(email || '').trim().toLowerCase(); })
      .filter(function (email, index, all) { return email && email !== me && all.indexOf(email) === index; });
    if (!list.length) return 0;

    const text = buildNotifText(type, opts.params);
    const createdAt = new Date().toISOString();
    let made = 0;
    for (let i = 0; i < list.length; i++) {
      try {
        const ref = await addDoc(collection(db, 'notifications'), {
          to: list[i],
          from: me,
          type: type,
          text: text,
          target: opts.target || '',
          about: opts.about || '',
          aboutName: notifClip(opts.aboutName || '', 80),
          createdAt: createdAt,
          read: false
        });
        made++;
        if (ref && ref.id) sendPush(ref.id);
      } catch (error) { /* نكمّل للي بعده */ }
    }
    return made;
  } catch (error) {
    return 0;
  }
}

export function notifyProgramChange(type, target) {
  if (!readCurrentClient()) return;
  notify(readCurrentClient(), type, { target: target });
}

/*
 * الشات: إشعار واحد كل ٣ دقايق للمحادثة الواحدة — لو بعت عشر
 * رسايل ورا بعض مش هنرن على موبايل حد عشر مرات
 */
export function notifyChat(text) {
  const th = getChatThread();
  const thread = getCurrentChatEmail();
  if (!th || !thread) return;
  const key = th.kind + ':' + th.id;
  const now = Date.now();
  if (notifChatLast[key] && now - notifChatLast[key] < NOTIF_CHAT_GAP) return;
  notifChatLast[key] = now;

  if (chatViewerIsCoach()) {
    const who = chatSenderFields();
    const whoName = who.senderName || (who.senderSpec ? specialtyName(who.senderSpec, readLang()) : t('chat_sender_coach'));
    notify(thread, 'chat_client', {
      target: th.kind === 'dm' ? 'chat_dm' : 'chat',
      about: th.kind === 'dm' ? readCurrentProviderEmail() : '',
      aboutName: th.kind === 'dm' ? whoName : '',
      params: function () {
        return { text: text, name: whoName };
      }
    });
    return;
  }
  const to = th.kind === 'dm' ? th.providerEmail : teamEmailsOf(getClientRecord());
  notify(to, 'chat_team', {
    target: th.kind === 'dm' ? 'chat_dm' : 'chat', about: thread, aboutName: readClientName() || '',
    params: function () { return { name: readClientName() || thread, text: text }; }
  });
}

export function notifyNewTeamMembers(before, after) {
  const old = Object.keys(before || {}).map(function (key) { return before[key]; });
  const added = Object.keys(after || {})
    .map(function (key) { return after[key]; })
    .filter(function (email) { return email && old.indexOf(email) === -1; });
  if (!added.length) return;
  const who = getTeamEditEmail() || readClientEmail();
  const name = readClientName() || who;
  notify(added, 'team_joined', {
    target: 'client', about: who, aboutName: readClientName() || '',
    params: function () { return { name: name }; }
  });
}

/* ---------- الجرس ---------- */

function notifUnreadCount() {
  const loaded = allNotifItems().filter(function (item) { return !item.read; }).length;
  if (getNotifUnreadTotal() === null) return loaded;
  return Math.max(loaded, getNotifUnreadTotal());
}

/* ---------- طلبات الانضمام في الجرس (للمدير فقط) ----------
 * الزائر الذي يرسل الطلب لا يملك حسابًا، فلا يستطيع كتابة إشعار.
 * لذلك يراقب حساب المدير طلبات الانضمام بنفسه، ويعرض كل طلب لم
 * يُبتّ فيه كإشعار في الجرس حتى يوافق عليه أو يرفضه. حالة "مقروء"
 * تُحفظ على هذا الجهاز فقط.
 */
var JOIN_SEEN_KEY = 'adam-join-seen';

function joinSeenList() {
  try { return JSON.parse(localStorage.getItem(JOIN_SEEN_KEY) || '[]') || []; } catch (e) { return []; }
}

function joinMarkSeen(appId) {
  const list = joinSeenList();
  if (list.indexOf(appId) !== -1) return;
  list.push(appId);
  try { localStorage.setItem(JOIN_SEEN_KEY, JSON.stringify(list.slice(-200))); } catch (e) { /* تجاهل */ }
}

function joinNotifItems() {
  const seen = joinSeenList();
  return getJoinPending().map(function (app) {
    const name = String(app.name || app.email || '').slice(0, 60);
    const text = {};
    ['ar', 'en'].forEach(function (code) {
      text[code] = withLang(code, function () {
        return { t: t('notif_join_t'), b: notifClip(fill('notif_join_b', { name: name }), 160) };
      });
    });
    return {
      id: 'join_' + app.id, joinId: app.id, local: true, type: 'join_request',
      target: 'join_admin', text: text, createdAt: app.createdAt || '',
      read: seen.indexOf(app.id) !== -1
    };
  });
}

function allNotifItems() {
  const extra = isFullAdminAccount() ? joinNotifItems() : [];
  if (!extra.length) return getNotifItems() || [];
  return (getNotifItems() || []).concat(extra).sort(function (a, b) {
    return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
  });
}

export function paintNotifBell(screen) {
  const bell = document.getElementById('notif-bell');
  if (!bell) return;
  const current = screen || document.querySelector('.card:not(.hidden)');
  const id = current ? current.id : '';
  const signedIn = !!(auth && auth.currentUser);
  /*
   * الشاشات اللي الجرس مالوش لازمة فيها (لسه ما دخلش، أو بيدخل).
   * القايمة جوه الدالة مش فوق — الدالة دي بتشتغل من showScreen وقت
   * التحميل، قبل ما أي متغيّر متعرّف تحت ياخد قيمته
   */
  const hiddenOn = ['welcome-screen', 'login-screen', 'signup-screen', 'verify-screen', 'onboarding-screen', 'trial-ended-screen', 'account-paused-screen'];
  bell.classList.toggle('hidden', !signedIn || hiddenOn.indexOf(id) !== -1);
  bell.setAttribute('aria-label', t('notif_title'));

  const n = notifUnreadCount();
  const badge = document.getElementById('notif-badge');
  if (badge) {
    badge.textContent = n > 9 ? '9+' : String(n);
    badge.classList.toggle('hidden', !n);
  }
  bell.classList.toggle('has-unread', n > 0);
  // الرقم كمان في عنوان الصفحة وعلى أيقونة التطبيق لو متثبّت
  document.title = n ? ('(' + n + ') ADAM') : 'ADAM';
  try {
    if (n && navigator.setAppBadge) navigator.setAppBadge(n).catch(function () {});
    else if (!n && navigator.clearAppBadge) navigator.clearAppBadge().catch(function () {});
  } catch (e) { /* مش مدعوم */ }
}

/* ---------- شاشة الإشعارات ---------- */

var NOTIF_ICONS = {
  chat_client: 'chat', chat_team: 'chat',
  workout: 'training', nutrition: 'nutrition', rehab: 'rehab',
  consult_request: 'consult', consult_reply: 'consult',
  clearance_client: 'shield', clearance_team: 'shield',
  injury_new: 'injury', injury_status: 'injury',
  booking_new: 'classes', booking_status: 'classes',
  team_joined: 'team', join_request: 'clients',
  squad_joined: 'team', squad_session: 'training', squad_staff: 'team', squad_note: 'chat', squad_suggest: 'consult', squad_decided: 'consult',
  lib_pending: 'medlib', lib_approved: 'medlib', lib_rejected: 'medlib', test_result: 'progress'
};

var NOTIF_PICS = { chat: 'assets/c/me-coach.webp', training: 'assets/c/plan-hero.webp', nutrition: 'assets/c/np-maintain.webp', rehab: 'media-rehab/area-shoulder.jpg', injury: 'media-rehab/area-low_back.jpg', consult: 'assets/c/me-coach.webp', classes: 'assets/c/ev-class.webp', team: 'assets/c/role-coach.webp', clients: 'assets/c/role-coach.webp', progress: 'assets/c/me-progress.webp', medlib: 'assets/c/lib-s-ex.webp', shield: 'assets/c/me-load.webp' };

function notifAgo(iso) {
  const time = Date.parse(iso || '');
  if (isNaN(time)) return '';
  const minutes = Math.max(0, Math.floor((Date.now() - time) / 60000));
  if (minutes < 1) return t('notif_now');
  if (minutes < 60) return fill('notif_min', { n: minutes });
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return fill('notif_hour', { n: hours });
  return fill('notif_day', { n: Math.floor(hours / 24) });
}

function notifTextOf(item) {
  const text = item.text || {};
  return text[readLang()] || text.ar || text.en || { t: '', b: '' };
}

export function renderNotifList() {
  const list = document.getElementById('notif-list');
  if (!list) return;
  list.innerHTML = '';
  const items = allNotifItems();
  document.getElementById('notif-empty').classList.toggle('hidden', items.length > 0);
  document.getElementById('notif-mark-all').classList.toggle('hidden', !notifUnreadCount());

  items.slice(0, 80).forEach(function (item) {
    const text = notifTextOf(item);
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'notif-item' + (item.read ? '' : ' unread');
    row.setAttribute('data-id', item.id);
    row.setAttribute('data-type', item.type || '');

    const icon = document.createElement('span');
    icon.className = 'notif-icon notif-pic';
    const pic = document.createElement('img');
    pic.src = NOTIF_PICS[NOTIF_ICONS[item.type]] || 'assets/c/me-avatar.webp';
    pic.alt = '';
    pic.loading = 'lazy';
    icon.appendChild(pic);
    row.appendChild(icon);

    const body = document.createElement('span');
    body.className = 'notif-body';
    const title = document.createElement('span');
    title.className = 'notif-item-title';
    title.textContent = text.t || '';
    const line = document.createElement('span');
    line.className = 'notif-item-text';
    line.textContent = text.b || '';
    const when = document.createElement('span');
    when.className = 'notif-item-time';
    when.textContent = notifAgo(item.createdAt);
    body.appendChild(title);
    if (text.b) body.appendChild(line);
    body.appendChild(when);
    row.appendChild(body);

    if (!item.read) {
      const dot = document.createElement('span');
      dot.className = 'notif-dot';
      row.appendChild(dot);
    }

    row.addEventListener('click', function () { openNotif(item); });
    list.appendChild(row);
  });
}

function markNotifRead(item) {
  if (!item || item.read) return;
  item.read = true;
  if (item.local) { joinMarkSeen(item.joinId); return; }
  updateDoc(doc(db, 'notifications', item.id), { read: true }).then(function () { refreshNotifCountSoon(getNotifFor()); }).catch(function () {});
}

function openNotif(item) {
  markNotifRead(item);
  paintNotifBell();
  goToNotifTarget(item);
}

export function openNotifScreen() {
  const current = document.querySelector('.card:not(.hidden)');
  notifReturnScreen = (current && current.id !== 'notif-screen') ? current : null;
  showScreen(document.getElementById('notif-screen'));
  renderNotifList();
  renderPushBox();
}

export function runStoreNotify3() {
document.getElementById('notif-bell').addEventListener('click', openNotifScreen);
document.getElementById('notif-back-btn').addEventListener('click', function () {
  if (notifReturnScreen) showScreen(notifReturnScreen);
  else showScreen(readCurrentProviderEmail() ? clientsScreen : clientScreen);
});
document.getElementById('notif-mark-all').addEventListener('click', async function () {
  allNotifItems().filter(function (item) { return !item.read; }).slice(0, 60).forEach(markNotifRead);
  paintNotifBell();
  renderNotifList();
  /* المحمّل بس هو اللي اتعلّم فوق. لو فيه غير مقروء أقدم من الـ٥٠ المحمّلين،
     العدّاد هيفضل فوق الصفر للأبد — فبنجيب صفحة محدودة منهم ونعلّمها.
     بيشتغل على الضغطة بس، وبحد أقصى ١٠٠ مستند (= ١٠٠ كتابة في أسوأ حالة). */
  await markAllUnreadOnServer(getNotifFor());
});
document.getElementById('notif-push-btn').addEventListener('click', enablePush);
}

async function markAllUnreadOnServer(email) {
  if (!email) return;
  /* اللي على الشاشة اتعلم خلاص (markNotifRead). بنستنى لحظة عشان كتاباتهم
     توصل للسيرفر قبل ما نسأل عنه، وبنستثني الـids بتاعتهم من الدفعة التانية —
     من غير كده ممكن نكتب على نفس المستند مرتين. */
  await new Promise(function (r) { setTimeout(r, 600); });
  const handled = {};
  (getNotifItems() || []).forEach(function (n) { handled[n.id] = true; });
  try {
    const snap = await getDocs(query(
      collection(db, 'notifications'),
      where('to', '==', email),
      where('read', '==', false),
      limit(100)
    ));
    let wrote = 0;
    for (const d of snap.docs) {
      if (handled[d.id]) continue;
      try { await updateDoc(doc(db, 'notifications', d.id), { read: true }); wrote++; } catch (e) { /* واحد فشل مش مشكلة */ }
    }
    if (wrote) refreshNotifCount(email);
  } catch (error) { /* الفهرس أو الصلاحية — العدّاد هيفضل على المحمّل */ }
}

/* ============================================================
   إشعارات الموبايل (والبرنامج مقفول)
   ------------------------------------------------------------
   المتصفح بيدّينا "عنوان" للجهاز ده (token) ونحفظه في pushTokens.
   لما حد يبعت إشعار، Apps Script بيقرا العنوان ويبعت لجوجل
   ويوصل الموبايل. الآيفون بيسمح بده بس لو الموقع متضاف للشاشة
   الرئيسية — دي قاعدة أبل مش حاجة نقدر نغيّرها
   ============================================================ */

export function isIosDevice() {
  const ua = navigator.userAgent || '';
  return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

export function isStandaloneApp() {
  try {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  } catch (e) {
    return false;
  }
}

export function pushSupported() {
  return ('Notification' in window) && ('serviceWorker' in navigator) && ('PushManager' in window);
}

/* داخل تطبيق ADAM على الهاتف: الإشعارات تأتي من التطبيق نفسه (Firebase) وليس من المتصفح */
function nativePush() {
  return (window.AdamNativePush && window.AdamNativePush.available()) ? window.AdamNativePush : null;
}

function pushFlagKey() {
  return 'adam_push_' + notifMe();
}

let nativePushRefreshed = false;

export function pushIsOnHere() {
  try {
    return pushSupported() && Notification.permission === 'granted' && localStorage.getItem(pushFlagKey()) === '1';
  } catch (e) {
    return false;
  }
}

export function pushConfigured() {
  return !!(getWelcomeSettings() && getWelcomeSettings().url && getWelcomeSettings().pushEnabled && getWelcomeSettings().vapidKey);
}

export async function renderPushBox() {
  const box = document.getElementById('notif-push-box');
  const text = document.getElementById('notif-push-text');
  const btn = document.getElementById('notif-push-btn');
  if (!box) return;
  const remindBox = document.getElementById('notif-remind');
  if (remindBox) remindBox.classList.add('hidden');
  if (!getWelcomeSettings()) await fetchWelcomeSettings();
  // الإدارة لسه ما فعّلتهاش؟ الصندوق مايظهرش خالص بدل رسالة محيّرة
  if (!pushConfigured()) { box.classList.add('hidden'); return; }
  box.classList.remove('hidden');
  btn.classList.add('hidden');
  box.classList.remove('is-on');
  /* لحد ما العميل يفعّلها يفضل الصندوق فوق القايمة؛ بعد التفعيل ينزل تحت */
  const list = document.getElementById('notif-list');
  const onNow = () => { document.getElementById('notif-empty').after(box); box.classList.add('is-on'); text.textContent = t('notif_push_on'); renderRemindBox(); };
  if (list) list.before(box);

  const np = nativePush();
  if (np) {
    const perm = await np.permission();
    let flagOn = false;
    try { flagOn = localStorage.getItem(pushFlagKey()) === '1'; } catch (e) { /* تجاهل */ }
    if (perm === 'granted' && flagOn) {
      onNow();
      /* عنوان الجهاز قد يتغير بعد تحديث التطبيق؛ نحدّثه مرة في كل فتح دون سؤال */
      if (!nativePushRefreshed) { nativePushRefreshed = true; np.getToken().then(savePushToken).catch(function () {}); }
      return;
    }
    if (perm === 'denied') { text.textContent = t('notif_push_denied_app'); btn.classList.remove('hidden'); return; }
    text.textContent = t('notif_push_hint');
    btn.classList.remove('hidden');
    return;
  }
  if (isIosDevice() && !isStandaloneApp()) { text.textContent = t('notif_push_ios'); return; }
  if (!pushSupported()) { text.textContent = t('notif_push_unsupported'); return; }
  if (pushIsOnHere()) { onNow(); return; }
  if (Notification.permission === 'denied') { text.textContent = t('notif_push_denied'); return; }
  text.textContent = t('notif_push_hint');
  btn.classList.remove('hidden');
}

export async function getPushToken(vapidKey) {
  const registration = await navigator.serviceWorker.register('./push-sw.js');
  await navigator.serviceWorker.ready;
  const messaging = await import(FB_MESSAGING_URL);
  if (messaging.isSupported && !(await messaging.isSupported())) throw new Error('unsupported');
  return messaging.getToken(messaging.getMessaging(app), {
    vapidKey: vapidKey,
    serviceWorkerRegistration: registration
  });
}

export async function savePushToken(token) {
  const me = notifMe();
  if (!me || !token) return;
  let tokens = [];
  try {
    const snap = await getDoc(doc(db, 'pushTokens', me));
    if (snap.exists()) tokens = snap.data().tokens || [];
  } catch (error) { tokens = []; }
  // آخر ٥ أجهزة بس — الموبايل والكمبيوتر والتابلت وخلاص
  tokens = tokens.filter(function (item) { return item !== token; });
  tokens.push(token);
  tokens = tokens.slice(-5);
  await setDoc(doc(db, 'pushTokens', me), { tokens: tokens, lang: readLang(), updatedAt: new Date().toISOString() });
}

async function enablePush() {
  const text = document.getElementById('notif-push-text');
  const btn = document.getElementById('notif-push-btn');
  if (!getWelcomeSettings()) await fetchWelcomeSettings();
  if (!pushConfigured()) { renderPushBox(); return; }
  btn.disabled = true;
  try {
    const np = nativePush();
    let token = null;
    if (np) {
      try { token = await np.getToken(); } catch (err) {
        if (err && err.message === 'denied') { renderPushBox(); return; }
        throw err;
      }
    } else {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') { renderPushBox(); return; }
      token = await getPushToken(getWelcomeSettings().vapidKey);
    }
    if (!token) throw new Error('no token');
    await savePushToken(token);
    try { localStorage.setItem(pushFlagKey(), '1'); } catch (e) { /* تجاهل */ }
    renderPushBox();
  } catch (error) {
    text.textContent = notifFill('notif_push_failed', { reason: (error && error.message) || '' });
  } finally {
    btn.disabled = false;
  }
}
