/*
 * تغذية ADAM المجانية: بحث القاعدة المحلية، مسح باركود على الجهاز،
 * ويوميات صور الوجبات مع اختيار الحصة في لمستين.
 */
import { L, el, btn, lsGet, lsSet, toast, openOverlay, closeOverlay, isAr } from './c-kit.js?v=1';
import { ADAM_FOODS, ADAM_CATS, ADAM_BARCODES, macrosFor, foodById } from './adam-food-db.js?v=1';


const CUSTOM_KEY = 'adam-custom-foods-v1';
const DIARY_KEY = 'adam-meal-diary-v1';
const OFF_CACHE = 'adam-off-cache-v1';

function customFoods() { return lsGet(CUSTOM_KEY, []) || []; }
function allFoods() { return ADAM_FOODS.concat(customFoods()); }

function searchFoods(q, cat) {
  const s = String(q || '').trim().toLowerCase();
  return allFoods().filter(function (f) {
    if (cat && cat !== 'all' && f.cat !== cat) return false;
    if (!s) return true;
    return (f.ar + ' ' + f.en + ' ' + f.id).toLowerCase().indexOf(s) !== -1;
  });
}

function foodLabel(f) { return isAr() ? f.ar : f.en; }

export function openFoodSearch() {
  const ui = openOverlay({ label: L('قاعدة طعام ADAM', 'ADAM food database') });
  ui.inner.appendChild(el('h2', '', L('قاعدة طعام ADAM', 'ADAM food database')));
  ui.inner.appendChild(el('p', 'cplus-lead', L('ابحث بالعربية أو الإنجليزية. القيم لكل 100 جم وللحصة الشائعة.', 'Search in Arabic or English. Values are per 100 g and per common portion.')));
  const search = document.createElement('input');
  search.type = 'search';
  search.placeholder = L('ابحث: فول، فراخ، شوفان…', 'Search: foul, chicken, oats…');
  ui.inner.appendChild(search);
  let cat = 'all';
  const chips = el('div', 'cplus-pills');
  ADAM_CATS.forEach(function (c) {
    chips.appendChild(btn('cplus-pill' + (c[0] === 'all' ? ' on' : ''), L(c[1], c[2]), function () {
      cat = c[0];
      chips.querySelectorAll('.cplus-pill').forEach(function (x) { x.classList.remove('on'); });
      this.classList.add('on');
      draw();
    }));
  });
  ui.inner.appendChild(chips);
  const list = el('div', 'food-grid');
  ui.inner.appendChild(list);
  function draw() {
    list.innerHTML = '';
    searchFoods(search.value, cat).slice(0, 40).forEach(function (f) {
      const row = btn('food-item', '', function () { openPortion(f); });
      const left = el('span');
      left.appendChild(el('b', '', foodLabel(f)));
      left.appendChild(el('small', '', L('لكل 100 جم', 'Per 100 g') + ' · ' + f.c + ' ' + L('سعر', 'kcal')));
      row.appendChild(left);
      row.appendChild(el('b', '', String(f.p) + L('غ بروتين', 'g protein')));
      list.appendChild(row);
    });
  }
  search.addEventListener('input', draw);
  draw();
  ui.inner.appendChild(btn('cplus-sec', L('أضف طعامًا خاصًا', 'Add a custom food'), openCustomFood));
}

function openCustomFood() {
  const ui = openOverlay({ label: L('طعام خاص', 'Custom food') });
  ui.inner.appendChild(el('h2', '', L('طعام خاص', 'Custom food')));
  const name = document.createElement('input'); name.placeholder = L('الاسم', 'Name');
  const kcal = document.createElement('input'); kcal.type = 'number'; kcal.placeholder = L('سعرات / 100 جم', 'kcal / 100 g');
  const p = document.createElement('input'); p.type = 'number'; p.placeholder = L('بروتين', 'Protein');
  const cb = document.createElement('input'); cb.type = 'number'; cb.placeholder = L('كربوهيدرات', 'Carbs');
  const f = document.createElement('input'); f.type = 'number'; f.placeholder = L('دهون', 'Fat');
  ui.inner.append(name, kcal, p, cb, f);
  ui.inner.appendChild(btn('cplus-main', L('حفظ', 'Save'), function () {
    if (!name.value.trim() || !kcal.value) { toast(L('اكتب الاسم والسعرات.', 'Enter a name and calories.')); return; }
    const list = customFoods();
    list.push({
      id: 'custom_' + Date.now(), cat: 'dish', ar: name.value.trim(), en: name.value.trim(),
      c: Number(kcal.value) || 0, p: Number(p.value) || 0, cb: Number(cb.value) || 0, f: Number(f.value) || 0,
      portions: [['طبق', 'plate', 200]]
    });
    lsSet(CUSTOM_KEY, list);
    toast(L('حُفظ الطعام الخاص.', 'Custom food saved.'));
    closeOverlay();
    openFoodSearch();
  }));
}

function openPortion(food) {
  const ui = openOverlay({ label: foodLabel(food) });
  ui.inner.appendChild(el('h2', '', foodLabel(food)));
  ui.inner.appendChild(el('p', 'cplus-lead', L('اختر الحصة لحساب القيم فورًا.', 'Pick a portion to calculate values at once.')));
  const row = el('div', 'portion-row');
  (food.portions || [['طبق', 'plate', 200]]).forEach(function (p) {
    row.appendChild(btn('cplus-pill', L(p[0], p[1]), function () {
      const m = macrosFor(food, p[2]);
      toast(foodLabel(food) + ' · ' + m.kcal + L(' سعر', ' kcal'));
      showMacroCard(food, p, m);
    }));
  });
  ui.inner.appendChild(row);
  const per = macrosFor(food, 100);
  const card = el('div', 'cplus-card');
  card.appendChild(el('b', '', L('لكل 100 جم', 'Per 100 g')));
  card.appendChild(el('p', 'cplus-hint', per.kcal + L(' سعر · بروتين ', ' kcal · protein ') + per.p + L(' · كربوهيدرات ', ' · carbs ') + per.cb + L(' · دهون ', ' · fat ') + per.f));
  ui.inner.appendChild(card);
}

function showMacroCard(food, portion, m) {
  const ui = openOverlay({ label: foodLabel(food) });
  ui.inner.appendChild(el('h2', '', foodLabel(food)));
  const card = el('div', 'cplus-card');
  card.appendChild(el('b', '', L(portion[0], portion[1]) + ' · ' + portion[2] + L(' جم', ' g')));
  card.appendChild(el('p', '', m.kcal + L(' سعر', ' kcal')));
  card.appendChild(el('p', 'cplus-hint', L('بروتين ', 'Protein ') + m.p + L(' · كربوهيدرات ', ' · carbs ') + m.cb + L(' · دهون ', ' · fat ') + m.f));
  ui.inner.appendChild(card);
  ui.inner.appendChild(btn('cplus-main', L('أضف إلى يوميات الوجبة', 'Add to meal diary'), function () {
    addDiary({ name: foodLabel(food), macros: m, portion: L(portion[0], portion[1]) });
    toast(L('أُضيفت الوجبة إلى اليوميات.', 'Meal added to the diary.'));
    closeOverlay();
  }));
}

async function lookupBarcode(code) {
  const digits = String(code || '').replace(/\D/g, '');
  if (!digits) return null;
  if (ADAM_BARCODES[digits]) return { source: 'adam', food: foodById(ADAM_BARCODES[digits]) };
  const localHit = allFoods().filter(function (f) { return f.barcode === digits; })[0];
  if (localHit) return { source: 'adam', food: localHit };
  const cache = lsGet(OFF_CACHE, {});
  if (cache[digits]) return cache[digits];
  try {
    const res = await fetch('https://world.openfoodfacts.org/api/v2/product/' + digits + '.json');
    const data = await res.json();
    if (data && data.status === 1 && data.product) {
      const n = data.product.nutriments || {};
      const food = {
        id: 'off_' + digits, cat: 'dish',
        ar: data.product.product_name_ar || data.product.product_name || digits,
        en: data.product.product_name || digits,
        c: Number(n['energy-kcal_100g'] || n['energy-kcal'] || 0),
        p: Number(n.proteins_100g || 0),
        cb: Number(n.carbohydrates_100g || 0),
        f: Number(n.fat_100g || 0),
        portions: [['قطعة', 'piece', Number(data.product.serving_quantity) || 100]],
        barcode: digits
      };
      const hit = { source: 'off', food: food };
      cache[digits] = hit;
      lsSet(OFF_CACHE, cache);
      return hit;
    }
  } catch (e) { /* الشبكة اختيارية */ }
  return null;
}

export function openBarcode() {
  const ui = openOverlay({ label: L('مسح الباركود', 'Scan barcode') });
  ui.inner.appendChild(el('h2', '', L('مسح الباركود', 'Scan barcode')));
  ui.inner.appendChild(el('p', 'cplus-lead', L('نبحث أولًا في قاعدة ADAM، ثم في Open Food Facts مع حفظ محلي.', 'We search ADAM first, then Open Food Facts with a local cache.')));
  const video = document.createElement('video');
  video.className = 'scan-video';
  video.setAttribute('playsinline', '');
  video.muted = true;
  ui.inner.appendChild(video);
  const manual = document.createElement('input');
  manual.inputMode = 'numeric';
  manual.placeholder = L('أو اكتب رقم الباركود', 'Or type the barcode number');
  ui.inner.appendChild(manual);
  const msg = el('p', 'cplus-hint', '');
  ui.inner.appendChild(msg);

  async function handle(code) {
    msg.textContent = L('جارٍ البحث…', 'Searching…');
    const hit = await lookupBarcode(code);
    if (!hit || !hit.food) { msg.textContent = L('لم يُعثر على المنتج. جرّب البحث اليدوي في القاعدة.', 'Product not found. Try searching the database.'); return; }
    msg.textContent = (hit.source === 'adam' ? L('من قاعدة ADAM: ', 'From ADAM: ') : L('من Open Food Facts: ', 'From Open Food Facts: ')) + foodLabel(hit.food);
    openPortion(hit.food);
  }

  ui.inner.appendChild(btn('cplus-main', L('بحث بالرقم', 'Look up number'), function () { handle(manual.value); }));

  let stream = null;
  let timer = 0;
  async function startCam() {
    if (!('BarcodeDetector' in window)) {
      msg.textContent = L('المتصفح لا يدعم المسح التلقائي. اكتب الرقم يدويًا.', 'This browser cannot scan automatically. Type the number instead.');
      return;
    }
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      video.srcObject = stream;
      await video.play();
      const detector = new window.BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128'] });
      timer = setInterval(async function () {
        try {
          const codes = await detector.detect(video);
          if (codes && codes[0] && codes[0].rawValue) {
            clearInterval(timer);
            handle(codes[0].rawValue);
          }
        } catch (e) { /* إطار غير جاهز */ }
      }, 500);
    } catch (e) {
      msg.textContent = L('تعذّر فتح الكاميرا. اكتب رقم الباركود.', 'Could not open the camera. Type the barcode number.');
    }
  }
  startCam();
  const oldClose = ui.close;
  ui.view.querySelector('.co-back').addEventListener('click', function () {
    if (timer) clearInterval(timer);
    if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
  });
}

function diary() { return lsGet(DIARY_KEY, []) || []; }
function addDiary(entry) {
  const list = diary();
  list.unshift(Object.assign({ at: new Date().toISOString() }, entry));
  lsSet(DIARY_KEY, list.slice(0, 40));
}

export function openDiary() {
  const ui = openOverlay({ label: L('يوميات صور الوجبات', 'Meal photo diary') });
  ui.inner.appendChild(el('h2', '', L('يوميات صور الوجبات', 'Meal photo diary')));
  ui.inner.appendChild(el('p', 'cplus-lead', L('صوّر الوجبة ثم اختر الطبق والحصة من قاعدة ADAM في لمستين.', 'Snap the meal, then pick the dish and portion from ADAM in two taps.')));
  const fileWrap = el('label', 'cplus-file');
  const file = document.createElement('input');
  file.type = 'file';
  file.accept = 'image/*';
  file.capture = 'environment';
  const fileBtn = el('span', 'cplus-sec', L('اختر صورة الوجبة أو التقطها', 'Choose or take a meal photo'));
  fileBtn.style.cssText = 'display:flex;align-items:center;justify-content:center;min-height:46px;border-radius:16px;';
  fileWrap.append(fileBtn, file);
  ui.inner.appendChild(fileWrap);
  const preview = el('img', 'diary-photo');
  preview.alt = '';
  preview.hidden = true;
  ui.inner.appendChild(preview);
  let photo = '';
  file.addEventListener('change', function () {
    const f = file.files && file.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = function () {
      photo = String(r.result || '');
      preview.src = photo;
      preview.hidden = false;
    };
    r.readAsDataURL(f);
  });
  ui.inner.appendChild(btn('cplus-sec', L('اختر الطبق من القاعدة', 'Pick the dish from the database'), function () {
    openFoodSearch();
  }));
  ui.inner.appendChild(btn('cplus-main', L('حفظ الصورة في اليوميات', 'Save photo to diary'), function () {
    addDiary({ photo: photo, name: L('وجبة مصوّرة', 'Photo meal') });
    toast(L('حُفظت الصورة في اليوميات.', 'Photo saved to the diary.'));
    closeOverlay();
    openDiary();
  }));
  diary().forEach(function (item) {
    const card = el('div', 'cplus-card');
    if (item.photo) {
      const img = el('img', 'diary-photo');
      img.src = item.photo; img.alt = '';
      card.appendChild(img);
    }
    card.appendChild(el('b', '', item.name || L('وجبة', 'Meal')));
    if (item.macros) card.appendChild(el('p', 'cplus-hint', item.macros.kcal + L(' سعر', ' kcal') + (item.portion ? ' · ' + item.portion : '')));
    card.appendChild(btn('cplus-sec', L('إرسال لأخصائي التغذية في الشات', 'Send to nutritionist in chat'), function () {
      if (window.ADAM_C && window.ADAM_C.openChatWithContext) {
        window.ADAM_C.openChatWithContext({
          title: L('بطاقة وجبة', 'Meal card'),
          summary: (item.name || '') + (item.macros ? ' · ' + item.macros.kcal + L(' سعر', ' kcal') : '')
        });
      }
    }));
    ui.inner.appendChild(card);
  });
}

function paintNutritionEntries() {
  const nutBtn = document.getElementById('ctab-nutrition');
  const meals = document.getElementById('cnut-meals');
  const host = meals && meals.parentNode ? meals.parentNode : document.getElementById('client-screen');
  if (!host || document.getElementById('cplus-food-tools')) return;
  const box = el('div', 'cplus-card');
  box.id = 'cplus-food-tools';
  box.appendChild(el('b', '', L('تغذية ADAM', 'ADAM nutrition')));
  box.appendChild(btn('cplus-main', L('بحث قاعدة الطعام', 'Search food database'), openFoodSearch));
  box.appendChild(btn('cplus-sec', L('مسح الباركود', 'Scan barcode'), openBarcode));
  box.appendChild(btn('cplus-sec', L('يوميات صور الوجبات', 'Meal photo diary'), openDiary));
  if (meals && meals.parentNode) meals.parentNode.insertBefore(box, meals);
  else host.appendChild(box);
}

export function bootAdamNutrition() {
  paintNutritionEntries();
  setInterval(paintNutritionEntries, 1500);
  window.ADAM_C = window.ADAM_C || {};
  window.ADAM_C.openFoodSearch = openFoodSearch;
  window.ADAM_C.openBarcode = openBarcode;
  window.ADAM_C.openDiary = openDiary;
  window.ADAM_C.foodCount = ADAM_FOODS.length;
}
