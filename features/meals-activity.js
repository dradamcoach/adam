/*
 * صورة الطبق والوجبات والمشتريات والنشاط والكلاسات.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من bindMealsActivity() (الدوال get*() بترجّع القيمة الحالية من app.js).
 */
import { doc, deleteField, collection, getDocs, query, where } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getDoc } from './db-read.js?v=1';
import { classCount } from './private-data.js?v=2';
import { SPORT_METRICS, METRIC_FIELDS } from '../sports.js';
import { foodPhoto } from '../food-art.js?v=3';
import { dateStamp, todayStamp, MEAL_KEYS, dayCount, itemMacros, mealTotals } from './shapes.js?v=3';
import { ringArcMarkup } from './art.js?v=4';

let privateData, setDoc, addDoc, updateDoc, deleteDoc, FOOD_LIBRARY, FOOD_SERVINGS, db, MAX_SOURCE_BYTES, t, fill, DELETE_ICON_SVG, setStatusMessage, days, todayIndex, mealIconSvg, setIconLabel, sportName, sportById, metricFieldName, metricFieldUnit, fillSportSelect, clientsScreen, clientNutritionPanel, activityRingsSvg, activityRingsLegend, classesScreen, problemText, showScreen, loadClients, compressImage, iconSvg, clientStateCard, mealName, foodCategoryIcon, makeFoodItem, foodById, foodDisplayName, allFoods, supplementById, renderSuppPlanInto, foodTermFusha, logDay, isLoggingDay, saveFoodLog, loadFoodLog, unitName, foodServings, tidyNumber, openFoodPicker, scanSelfEmail, scanGuessMeal, showClientNutrition, renderActivity, saveActivity, loadClasses, openClassDetail, isFullAdminAccount, authEmailLower, readLang, getClasses, readCurrentProviderEmail, readCurrentProviderData, getClientActivity, getClientNutrition, readCurrentClient, readCurrentClientName, getClientWeek, readClientEmail, getClientSport, getDoneToday, getProgressHistory, getClientFoodLog, getClSport;

export function bindMealsActivity(deps) {
  ({ privateData, setDoc, addDoc, updateDoc, deleteDoc, FOOD_LIBRARY, FOOD_SERVINGS, db, MAX_SOURCE_BYTES, t, fill, DELETE_ICON_SVG, setStatusMessage, days, todayIndex, mealIconSvg, setIconLabel, sportName, sportById, metricFieldName, metricFieldUnit, fillSportSelect, clientsScreen, clientNutritionPanel, activityRingsSvg, activityRingsLegend, classesScreen, problemText, showScreen, loadClients, compressImage, iconSvg, clientStateCard, mealName, foodCategoryIcon, makeFoodItem, foodById, foodDisplayName, allFoods, supplementById, renderSuppPlanInto, foodTermFusha, logDay, isLoggingDay, saveFoodLog, loadFoodLog, unitName, foodServings, tidyNumber, openFoodPicker, scanSelfEmail, scanGuessMeal, showClientNutrition, renderActivity, saveActivity, loadClasses, openClassDetail, isFullAdminAccount, authEmailLower, readLang, getClasses, readCurrentProviderEmail, readCurrentProviderData, getClientActivity, getClientNutrition, readCurrentClient, readCurrentClientName, getClientWeek, readClientEmail, getClientSport, getDoneToday, getProgressHistory, getClientFoodLog, getClSport } = deps);
}

/* ============================================================
   جسر صورة الطبق (adam-plate.js): العميل يصوّر طبقه، والمدرب أو
   فريق العميل يراجع الكميات ويؤكّدها. لا تقدير آلي للسعرات.
   plates/{id} بيانات صغيرة، والصورة في plates/{id}/img/main
   ============================================================ */
const PLATE_KEEP_DAYS = 30;

const plateNameCache = {};

function plateMapDocs(snap) {
  return (snap && snap.docs ? snap.docs : []).map(function (d) { return Object.assign({ id: d.id }, d.data()); });
}

function plateMerge(lists) {
  const seen = {};
  const out = [];
  lists.forEach(function (list) {
    list.forEach(function (p) { if (!seen[p.id]) { seen[p.id] = true; out.push(p); } });
  });
  return out;
}

let actSport;
let actFields;
let actNotes;
export let actList;
let actMessage;
let classesList;
export let classesMessage;
export function runMealsActivity1() {
window.__adamPlate = {
  self: scanSelfEmail,
  me: function () { return authEmailLower(); },
  isCoach: function () { return !!readCurrentProviderEmail(); },
  isAdmin: function () { try { return isFullAdminAccount(); } catch (e) { return false; } },
  lang: function () { return readLang(); },
  today: function () { return todayStamp; },
  mealName: function (key) { return mealName(key); },
  mealKeys: function () { return MEAL_KEYS.slice(); },
  guessMeal: scanGuessMeal,
  currentClient: function () { return { email: readCurrentClient() || '', name: readCurrentClientName() || '' }; },
  clientName: async function (email) {
    if (plateNameCache[email] !== undefined) return plateNameCache[email];
    let name = '';
    try {
      const snap = await getDoc(doc(db, 'clients', email));
      if (snap.exists()) name = snap.data().name || '';
    } catch (e) { name = ''; }
    plateNameCache[email] = name;
    return name;
  },
  /* العميل يرسل الصورة: نقرأ مدربه وفريقه من مستنده حتى تطابق القواعد */
  create: async function (info) {
    const me = scanSelfEmail();
    if (!me) return { error: 'no-client' };
    const snap = await getDoc(doc(db, 'clients', me));
    const c = snap.exists() ? snap.data() : {};
    const coach = String(c.coachEmail || '');
    const team = Array.isArray(c.teamEmails) ? c.teamEmails : [];
    if (!coach && !team.length) return { error: 'no-coach' };
    const ref = await addDoc(collection(db, 'plates'), {
      clientEmail: me,
      coachEmail: coach,
      teamEmails: team,
      day: info.day || todayStamp,
      meal: MEAL_KEYS.indexOf(info.meal) >= 0 ? info.meal : scanGuessMeal(),
      note: String(info.note || '').slice(0, 300),
      status: 'pending',
      createdAt: Date.now()
    });
    try {
      await setDoc(doc(db, 'plates', ref.id, 'img', 'main'), { photo: info.photo });
    } catch (error) {
      try { await deleteDoc(doc(db, 'plates', ref.id)); } catch (e) { /* نكمل */ }
      throw error;
    }
    return { id: ref.id };
  },
  listMine: async function (days) {
    const me = scanSelfEmail();
    if (!me) return [];
    const lists = await Promise.all(days.map(function (d) {
      return getDocs(query(collection(db, 'plates'), where('clientEmail', '==', me), where('day', '==', d)))
        .then(plateMapDocs).catch(function () { return []; });
    }));
    return plateMerge(lists);
  },
  /* صور عميل واحد للمدرب: القواعد تسمح بالاستعلام المقيّد بالمدرب أو الفريق */
  listForClient: async function (email) {
    const me = authEmailLower();
    if (!email || !me) return [];
    const tries = [];
    if (window.__adamPlate.isAdmin()) {
      tries.push(query(collection(db, 'plates'), where('clientEmail', '==', email)));
    } else {
      tries.push(query(collection(db, 'plates'), where('clientEmail', '==', email), where('coachEmail', '==', me)));
      tries.push(query(collection(db, 'plates'), where('clientEmail', '==', email), where('teamEmails', 'array-contains', me)));
    }
    const lists = await Promise.all(tries.map(function (q) { return getDocs(q).then(plateMapDocs).catch(function () { return []; }); }));
    return plateMerge(lists);
  },
  listPending: async function () {
    const me = authEmailLower();
    if (!me || !readCurrentProviderEmail()) return [];
    const lists = await Promise.all([
      getDocs(query(collection(db, 'plates'), where('coachEmail', '==', me), where('status', '==', 'pending'))).then(plateMapDocs).catch(function () { return []; }),
      getDocs(query(collection(db, 'plates'), where('teamEmails', 'array-contains', me))).then(plateMapDocs).catch(function () { return []; })
    ]);
    return plateMerge(lists).filter(function (p) { return p.status === 'pending'; });
  },
  photo: async function (id) {
    try {
      const snap = await getDoc(doc(db, 'plates', id, 'img', 'main'));
      return snap.exists() ? (snap.data().photo || '') : '';
    } catch (e) { return ''; }
  },
  review: async function (id, data) {
    const me = authEmailLower();
    const patch = {
      status: data.status === 'retake' ? 'retake' : 'confirmed',
      coachNote: String(data.coachNote || '').slice(0, 300),
      reviewedBy: me,
      reviewedAt: Date.now()
    };
    if (patch.status === 'confirmed') {
      patch.items = (data.items || []).slice(0, 20).map(function (it) {
        return {
          name: String(it.name || '').slice(0, 120),
          foodId: String(it.foodId || ''),
          grams: Math.max(1, Math.round((Number(it.grams) || 0) * 10) / 10),
          c100: Number(it.c100) || 0,
          p100: Number(it.p100) || 0,
          cb100: Number(it.cb100) || 0,
          f100: Number(it.f100) || 0
        };
      });
      patch.total = mealTotals(patch.items);
    }
    await updateDoc(doc(db, 'plates', id), patch);
    return patch;
  },
  remove: async function (id) {
    await deleteDoc(doc(db, 'plates', id, 'img', 'main')).catch(function () { /* قد لا توجد صورة */ });
    await deleteDoc(doc(db, 'plates', id));
  },
  /* حذف صور العميل الأقدم من ٣٠ يومًا، مرة في اليوم */
  cleanupMine: async function () {
    const me = scanSelfEmail();
    if (!me) return;
    const key = 'adamplate:clean:' + me;
    try { if (localStorage.getItem(key) === todayStamp) return; } catch (e) { /* نكمل */ }
    const limit = new Date();
    limit.setDate(limit.getDate() - PLATE_KEEP_DAYS);
    const cutoff = dateStamp(limit);
    try {
      const all = plateMapDocs(await getDocs(query(collection(db, 'plates'), where('clientEmail', '==', me))));
      for (let i = 0; i < all.length; i++) {
        if (String(all[i].day || '') < cutoff) await window.__adamPlate.remove(all[i].id);
      }
      localStorage.setItem(key, todayStamp);
    } catch (e) { /* نحاول مرة أخرى لاحقًا */ }
  },
  foods: function (term) {
    const q = String(term || '').trim().toLowerCase();
    if (!q) return [];
    return allFoods().filter(function (food) {
      return String(food.ar || '').toLowerCase().indexOf(q) !== -1
          || String(food.ar || '').indexOf(foodTermFusha(q)) !== -1
          || String(food.en || '').toLowerCase().indexOf(q) !== -1;
    }).slice(0, 30).map(function (food) {
      const item = makeFoodItem(food, 100);
      return { id: food.id || '', name: item.name, c100: item.c100, p100: item.p100, cb100: item.cb100, f100: item.f100, photo: foodPhoto(food) };
    });
  },
  totals: function (items) { return mealTotals(items || []); },
  /* صورة الصنف من مكتبة ADAM (media-food)، أو نص فارغ */
  foodPhoto: function (id) { return id ? foodPhoto({ id: String(id) }) : ''; },
  /* الكميات المؤكدة تدخل سجل أكل اليوم مرة واحدة (نعرفها بمعرّف الصورة) */
  addToLog: async function (plates) {
    const me = scanSelfEmail();
    if (!me) return 0;
    const list = (plates || []).filter(function (p) { return p.status === 'confirmed' || p.status === 'retake'; });
    if (!list.length) return 0;
    await loadFoodLog(me);
    let changed = 0;
    list.forEach(function (p) {
      const day = logDay(p.day || todayStamp);
      const mine = day.extra.filter(function (it) { return it.plateId === p.id; });
      const stamp = Number(p.reviewedAt) || 0;
      /* مؤكدة ومسجلة بنفس المراجعة: لا شيء. أعاد المدرب المراجعة أو طلب صورة أخرى: نحذف القديم */
      if (p.status === 'confirmed' && mine.length && mine[0].plateAt === stamp) return;
      if (mine.length) {
        day.extra = day.extra.filter(function (it) { return it.plateId !== p.id; });
        changed++;
      }
      if (p.status !== 'confirmed' || !Array.isArray(p.items)) return;
      p.items.forEach(function (it) {
        day.extra.push({
          name: it.name, foodId: it.foodId || '', grams: Number(it.grams) || 0,
          c100: Number(it.c100) || 0, p100: Number(it.p100) || 0, cb100: Number(it.cb100) || 0, f100: Number(it.f100) || 0,
          meal: MEAL_KEYS.indexOf(p.meal) >= 0 ? p.meal : 'snack', plateId: p.id, plateAt: stamp, src: 'plate'
        });
      });
      changed++;
    });
    if (changed) {
      saveFoodLog();
      try { if (clientNutritionPanel && !clientNutritionPanel.classList.contains('hidden')) showClientNutrition(); } catch (e) { /* الشاشة لم تُرسم بعد */ }
    }
    return changed;
  },
  inLog: function (plateId) {
    return Object.keys(getClientFoodLog()).some(function (k) {
      const d = getClientFoodLog()[k];
      return d && Array.isArray(d.extra) && d.extra.some(function (it) { return it.plateId === plateId; });
    });
  }
};
/* ============================ تسجيل النشاط (العميل) ============================ */

actSport = document.getElementById('act-sport');
actFields = document.getElementById('act-fields');
actNotes = document.getElementById('act-notes');
actList = document.getElementById('act-list');
actMessage = document.getElementById('act-message');
actSport.addEventListener('change', renderActivityFields);
document.getElementById('act-add-btn').addEventListener('click', async function () {
  const sportId = actSport.value;
  if (!sportId) {
    actMessage.textContent = t('need_activity');
    return;
  }

  const values = {};
  let hasValue = false;
  actFields.querySelectorAll('input').forEach(function (input) {
    const v = input.value.trim();
    if (v) { values[input.dataset.field] = v; hasValue = true; }
  });

  if (!hasValue) {
    actMessage.textContent = t('need_activity');
    return;
  }

  actMessage.textContent = t('saving');

  const now = new Date();
  const stamp = now.getFullYear() + '-'
    + String(now.getMonth() + 1).padStart(2, '0') + '-'
    + String(now.getDate()).padStart(2, '0');

  getClientActivity().push({
    id: 'act_' + Date.now(),
    sportId: sportId,
    date: stamp,
    values: values,
    notes: actNotes.value.trim()
  });

  try {
    await saveActivity();
    actFields.querySelectorAll('input').forEach(function (i) { i.value = ''; });
    actNotes.value = '';
    renderActivity();
    setStatusMessage(actMessage, t('activity_saved'), 'success');
  } catch (error) {
    actMessage.textContent = problemText(error);
  }
});
/* ============================ الكلاسات ============================ */

/*
 * التحديث اللحظي (onSnapshot) بيستهلك من حصة القراءة المجانية.
 * عشان كده هو شغال في شاشة الكلاس بس، وبيتقفل تلقائيًا أول ما تخرج
 * منها، وفيه زرار إيقاف يدوي + تحديث يدوي كبديل.
 */



classesList = document.getElementById('classes-list');
classesMessage = document.getElementById('classes-message');
}

/* ---------- وجبات العميل: يعلّم اللي أكله ويضيف اللي مكانش في الخطة ---------- */

/*
 * النص اللي بيتعرض للكمية: لو العميل سجّلها بمقدار بيتي بنعرضه
 * بلغته ("كوبين · ٣١٦جم")، وإلا بنعرض الجرام زي ما هو
 */
function portionText(item) {
  const grams = Math.round(Number(item.grams) || 0);
  if (item && item.unit && item.qty) {
    return [tidyNumber(item.qty) + ' ' + unitName(item.unit), grams + t('fuel_g')];
  }

  /*
   * وجبات الخطة المدرب بيكتبها بالجرام، والعميل مش عنده ميزان —
   * فبنترجمهاله لأقرب مقدار بيتي: "≈ ١.٢٥ كوب · ٢٠٠جم"
   */
  const source = (item && item.foodId) ? foodById(item.foodId) : null;
  const servings = foodServings(source);
  if (servings.list.length && grams > 0) {
    const row = servings.list[0];
    const qty = Math.round((grams / row[1]) * 4) / 4;
    if (qty >= 0.25 && qty <= 8) {
      return ['≈ ' + tidyNumber(qty) + ' ' + unitName(row[0]), grams + t('fuel_g')];
    }
  }
  return [grams + t('fuel_g')];
}

function putFoodPhoto(icon) {
  const src = foodPhoto({ id: icon.getAttribute('data-food') });
  if (!src || icon.querySelector('img.food-photo')) return;
  const img = document.createElement('img');
  img.className = 'food-photo'; img.src = src; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
  img.addEventListener('error', function () { img.remove(); icon.classList.remove('has-photo'); });
  icon.classList.add('has-photo');
  icon.appendChild(img);
}
/* قائمة الصور ممكن توصل بعد رسم الوجبات */
window.addEventListener('adam-food-photos', function () {
  document.querySelectorAll('.meal-food-icon[data-food]').forEach(putFoodPhoto);
});

function loggedFoodRow(item, opts) {
  const li = document.createElement('li');
  li.className = 'log-row';
  if (opts.extra) li.classList.add('is-extra');
  if (opts.eaten) li.classList.add('eaten');

  const source = item.foodId ? foodById(item.foodId) : null;
  const icon = document.createElement('span');
  icon.className = 'meal-food-icon';
  icon.appendChild(iconSvg(source ? foodCategoryIcon(source.cat) : 'plate', 'ui-icon'));
  /* صورة الصنف من media-food فوق الأيقونة؛ تبقى الأيقونة لو مفيش صورة */
  if (source) { icon.setAttribute('data-food', source.id); putFoodPhoto(icon); }
  li.appendChild(icon);

  const info = document.createElement('div');
  info.className = 'log-info';

  const nameRow = document.createElement('div');
  nameRow.className = 'log-name';
  nameRow.textContent = foodDisplayName(item);
  if (opts.extra) {
    const badge = document.createElement('span');
    badge.className = 'extra-badge';
    badge.textContent = t('extra_badge');
    nameRow.appendChild(badge);
  }
  info.appendChild(nameRow);

  const m = itemMacros(item);
  const macros = document.createElement('div');
  macros.className = 'food-macros';
  portionText(item).concat([
    Math.round(m.kcal) + ' ' + t('t_kcal'),
    t('t_protein') + ' ' + m.protein.toFixed(1),
    t('t_carbs') + ' ' + m.carbs.toFixed(1),
    t('t_fat') + ' ' + m.fat.toFixed(1)
  ]).forEach(function (fact) {
    const part = document.createElement('bdi');
    part.textContent = fact;
    macros.appendChild(part);
  });
  info.appendChild(macros);
  li.appendChild(info);

  if (opts.onToggle) {
    const check = document.createElement('button');
    check.type = 'button';
    check.className = 'log-check' + (opts.eaten ? ' on' : '');
    check.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 12.5 9.5 18 20 6.5"></polyline></svg>';
    check.setAttribute('aria-label', t('mark_eaten'));
    check.addEventListener('click', opts.onToggle);
    li.appendChild(check);
  }

  if (opts.onRemove) {
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'log-remove';
    del.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';
    del.setAttribute('aria-label', t('remove'));
    del.addEventListener('click', opts.onRemove);
    li.appendChild(del);
  }

  return li;
}

export function renderClientMeals(container, day) {
  container.innerHTML = '';
  const canLog = isLoggingDay();
  const log = logDay();
  let anything = false;

  MEAL_KEYS.forEach(function (key) {
    const planned = (day && day.meals[key]) ? day.meals[key] : [];
    const extras = canLog ? log.extra.filter(function (item) { return item.meal === key; }) : [];
    if (!planned.length && !extras.length && !canLog) return;
    anything = anything || planned.length > 0 || extras.length > 0;

    const block = document.createElement('div');
    block.className = 'meal-block';

    const head = document.createElement('div');
    head.className = 'meal-head';

    const title = document.createElement('div');
    title.className = 'meal-name';
    setIconLabel(title, mealIconSvg(key), mealName(key));
    head.appendChild(title);

    /* الرقم على اليمين: المخطط، ولو العميل بيسجّل النهاردة بنوري كمان اللي أكله */
    const plannedKcal = Math.round(mealTotals(planned).kcal);
    let eatenKcal = 0;
    planned.forEach(function (item, index) {
      if (log.eaten.indexOf(key + ':' + index) !== -1) eatenKcal += itemMacros(item).kcal;
    });
    extras.forEach(function (item) { eatenKcal += itemMacros(item).kcal; });

    const kcal = document.createElement('div');
    kcal.className = 'meal-kcal';
    kcal.textContent = canLog
      ? (Math.round(eatenKcal) + ' / ' + plannedKcal + ' ' + t('t_kcal'))
      : (plannedKcal + ' ' + t('t_kcal'));
    if (canLog && eatenKcal > 0) kcal.classList.add('has-log');
    head.appendChild(kcal);

    block.appendChild(head);

    if (!planned.length && !extras.length) {
      const empty = document.createElement('div');
      empty.className = 'section-empty';
      empty.textContent = t('meal_empty');
      block.appendChild(empty);
    } else {
      const ul = document.createElement('ul');

      planned.forEach(function (item, index) {
        const itemKey = key + ':' + index;
        const eaten = log.eaten.indexOf(itemKey) !== -1;
        ul.appendChild(loggedFoodRow(item, {
          eaten: canLog && eaten,
          extra: false,
          onToggle: canLog ? function () {
            const day2 = logDay();
            const pos = day2.eaten.indexOf(itemKey);
            if (pos === -1) day2.eaten.push(itemKey);
            else day2.eaten.splice(pos, 1);
            saveFoodLog();
            showClientNutrition();
          } : null
        }));
      });

      extras.forEach(function (item) {
        ul.appendChild(loggedFoodRow(item, {
          eaten: true,
          extra: true,
          onRemove: function () {
            const day2 = logDay();
            const pos = day2.extra.indexOf(item);
            if (pos !== -1) day2.extra.splice(pos, 1);
            saveFoodLog();
            showClientNutrition();
          }
        }));
      });

      block.appendChild(ul);
    }

    if (canLog) {
      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'add-food-btn';
      addBtn.textContent = t('add_food_btn');
      addBtn.addEventListener('click', function () { openFoodPicker(key); });
      block.appendChild(addBtn);
    }

    container.appendChild(block);
  });

  if (!anything && !canLog) {
    container.appendChild(clientStateCard('empty', t('no_meals_title'), t('no_meals'), 'plate'));
  }
}

export function showClientSupplements() {
  const box = document.getElementById('cnut-supp-box');
  const list = document.getElementById('cnut-supp-list');
  if (!box || !list) return;
  const plan = (getClientNutrition() && Array.isArray(getClientNutrition().supplements))
    ? getClientNutrition().supplements : [];
  box.classList.toggle('hidden', !plan.length);
  if (plan.length) renderSuppPlanInto(list, plan, false);
}

/* ============================================================
   قائمة مشتريات الأسبوع (adam-shopping.js): تُبنى من خطة الأكل
   للأيام السبعة، وتُقسَّم حسب أقسام السوبر ماركت
   ============================================================ */
function shoppingFoodByName(name) {
  const n = String(name || '').trim();
  if (!n) return null;
  return FOOD_LIBRARY.filter(function (f) { return f.ar === n || f.en === n; })[0] || null;
}

function shoppingWeekStamp() {
  /* الأسبوع في ADAM يبدأ السبت: العلامات تبدأ من جديد كل سبت */
  const d = new Date();
  d.setDate(d.getDate() - todayIndex);
  return dateStamp(d);
}

function openShoppingList() {
  if (!window.ADAM_SHOP) return;
  const names = days();
  const week = (getClientNutrition() && getClientNutrition().week) || [];
  const plan = (getClientNutrition() && Array.isArray(getClientNutrition().supplements)) ? getClientNutrition().supplements : [];
  window.ADAM_SHOP.open({
    lang: readLang(),
    sub: readLang() === 'en' ? 'From your meal plan for this week' : 'من خطة أكلك لهذا الأسبوع',
    today: todayIndex,
    days: names.map(function (label, i) {
      const day = week[i];
      const rows = [];
      if (day && day.meals) {
        MEAL_KEYS.forEach(function (key) {
          (day.meals[key] || []).forEach(function (item) {
            const byName = item.foodId ? null : shoppingFoodByName(item.name);
            rows.push({ id: item.foodId || (byName ? byName.id : ''), name: foodDisplayName(item), grams: Number(item.grams) || 0 });
          });
        });
      }
      return { label: label, rows: rows };
    }),
    lookup: function (id) {
      const f = foodById(id);
      if (!f) return null;
      return { ar: f.ar, en: f.en, cat: f.cat, serv: FOOD_SERVINGS[id] || null };
    },
    supplements: plan.map(function (entry) {
      const source = supplementById(entry.supId);
      return { name: source ? (source[readLang()] || source.ar) : (entry.name || ''), dose: entry.dose || '' };
    }),
    storeKey: 'adam-shop:' + (readClientEmail() || 'me') + ':' + shoppingWeekStamp()
  });
}

window.__adamShopList = openShoppingList;

export function shoppingListButton() {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'secondary shop-list-btn';
  btn.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:8px;margin:0 0 12px';
  btn.innerHTML = '<svg class="ui-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.4"></circle><circle cx="18" cy="20" r="1.4"></circle><path d="M2.5 3.5h3l2.4 11.2a1.6 1.6 0 0 0 1.6 1.3h8.4a1.6 1.6 0 0 0 1.6-1.2l1.6-6.8H6.6"></path></svg>';
  const label = document.createElement('span');
  label.textContent = readLang() === 'en' ? 'Weekly shopping list' : 'قائمة مشتريات الأسبوع';
  btn.appendChild(label);
  btn.addEventListener('click', openShoppingList);
  return btn;
}

/* الحقول بتتبني حسب نوع القياس الخاص بالرياضة المختارة */
function renderActivityFields() {
  actFields.innerHTML = '';

  const sport = sportById(actSport.value);
  if (!sport) return;

  const metric = SPORT_METRICS[sport.metric];
  if (!metric) return;

  metric.fields.forEach(function (key) {
    const spec = METRIC_FIELDS[key];
    const input = document.createElement('input');
    input.id = 'actf-' + key;
    input.dataset.field = key;
    input.type = spec.type === 'number' ? 'number' : 'text';
    const unit = metricFieldUnit(key);
    input.placeholder = metricFieldName(key) + (unit ? ' (' + unit + ')' : '');
    actFields.appendChild(input);
  });
}

function activitySummary(entry) {
  const sport = sportById(entry.sportId);
  if (!sport) return '';
  const metric = SPORT_METRICS[sport.metric];
  const parts = [];
  (metric ? metric.fields : []).forEach(function (key) {
    const value = entry.values ? entry.values[key] : '';
    if (value === '' || value === undefined || value === null) return;
    const unit = metricFieldUnit(key);
    parts.push(value + (unit ? ' ' + unit : '') );
  });
  return sportName(entry.sportId) + (parts.length ? ' · ' + parts.join(' · ') : '');
}

/* ============================ حلقات النشاط (زي ساعة أبل) ============================ */

const ACTIVITY_RING_STAND_TARGET = 3; // هدف تسجيلات النشاط الإضافية في آخر 7 أيام

function computeActivityRings() {
  const todayDay = getClientWeek()[todayIndex] || { sections: {} };
  const totalTodayCount = dayCount(todayDay);
  const doneTodayCount = totalTodayCount > 0 ? Math.min(getDoneToday().length, totalTodayCount) : getDoneToday().length;
  const moveRatio = totalTodayCount > 0 ? (doneTodayCount / totalTodayCount) : 0;

  let activeDays = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    if (getProgressHistory().indexOf(dateStamp(d)) !== -1) activeDays++;
  }
  const exerciseRatio = activeDays / 7;

  const weekAgoStamp = dateStamp(new Date(Date.now() - 6 * 24 * 60 * 60 * 1000));
  const loggedThisWeek = getClientActivity().filter(function (entry) {
    return entry.date && entry.date >= weekAgoStamp;
  }).length;
  const standRatio = Math.min(loggedThisWeek / ACTIVITY_RING_STAND_TARGET, 1);

  return {
    moveRatio: moveRatio, doneTodayCount: doneTodayCount, totalTodayCount: totalTodayCount,
    exerciseRatio: exerciseRatio, activeDays: activeDays,
    standRatio: standRatio, loggedThisWeek: loggedThisWeek
  };
}

export function renderActivityRings() {
  if (!activityRingsSvg) return;
  const data = computeActivityRings();
  const moveColor = '#fa2b4d';
  const exerciseColor = '#a6e22a';
  const standColor = '#12d6e0';

  activityRingsSvg.innerHTML = '<svg viewBox="0 0 140 140" width="140" height="140">'
    + ringArcMarkup(70, 70, 60, moveColor, data.moveRatio)
    + ringArcMarkup(70, 70, 45, exerciseColor, data.exerciseRatio)
    + ringArcMarkup(70, 70, 30, standColor, data.standRatio)
    + '</svg>';

  activityRingsLegend.innerHTML = '';
  const rows = [
    { color: moveColor, label: t('ring_move_label'), value: data.doneTodayCount + '/' + data.totalTodayCount },
    { color: exerciseColor, label: t('ring_exercise_label'), value: data.activeDays + '/7' },
    { color: standColor, label: t('ring_stand_label'), value: data.loggedThisWeek + '/' + ACTIVITY_RING_STAND_TARGET }
  ];
  rows.forEach(function (row) {
    const line = document.createElement('div');
    line.className = 'ring-legend-row';
    const dot = document.createElement('span');
    dot.className = 'ring-dot';
    dot.style.background = row.color;
    line.appendChild(dot);
    const label = document.createElement('span');
    label.className = 'ring-legend-label';
    label.textContent = row.label;
    line.appendChild(label);
    const value = document.createElement('span');
    value.className = 'ring-legend-value';
    value.textContent = row.value;
    line.appendChild(value);
    activityRingsLegend.appendChild(line);
  });
}

/* البند C3: المستند حده 1 ميجابايت — بنحتفظ بالأحدث بس لو السجل كبر جدًا */
export function keepNewestEntries(list, max) {
  if (!Array.isArray(list) || list.length <= max) return list;
  return list.slice().sort(function (a, b) {
    return String((a && (a.date || a.createdAt)) || '').localeCompare(String((b && (b.date || b.createdAt)) || ''));
  }).slice(-max);
}

export function showClientActivity() {
  fillSportSelect(actSport, true);
  if (!actSport.value && getClientSport()) actSport.value = getClientSport();
  renderActivityFields();
  renderActivity();
}

/* ---------- تواريخ الأسبوع الحالي ---------- */

export function weekStamps() {
  // آخر 7 أيام بما فيهم النهاردة
  const out = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    out.push(dateStamp(d));
  }
  return out;
}

/* ---------- تفاصيل الكلاس: صورة ومكان ومدرب وسعر ونسبة حجز ----------
 * الصورة بتتضغط وتتخزن جوه مستند الكلاس نفسه (زي صور المتجر والتمارين)،
 * فمفيش أي خدمة تخزين أو مفتاح جديد. واللوكيشن مجرد رابط خرائط Google
 * بيفتح في تبويب جديد، من غير أي خريطة مدمجة تحتاج مفتاح.
 */
const CLASS_IMAGE_MAX_SIDE = 640;

let clPickedImage = '';

let clRemoveImage = false;

let editingClassId = '';

export function classCapacity(cls) {
  const n = parseInt(cls && cls.capacity, 10);
  return n > 0 ? n : 0;
}

// بنقبل روابط https بس، عشان رابط زي javascript: ما يتنفذش عند الضغط
export function safeMapUrl(value) {
  const v = String(value || '').trim();
  if (!v) return '';
  if (!/^https:\/\//i.test(v)) return null;
  try { new URL(v); } catch (e) { return null; }
  return v;
}

export function classInfoRow(box, icon, text) {
  if (!text) return;
  const row = document.createElement('div');
  row.className = 'class-info-row';
  row.appendChild(iconSvg(icon, 'ui-icon'));
  const span = document.createElement('span');
  span.textContent = text;
  row.appendChild(span);
  box.appendChild(row);
}

/* صور الرياضات الجاهزة من مكتبة ADAM: تظهر للكلاس لو المدرب ما رفعش صورة خاصة بيه */
function classSportPhotoList(sport) {
  const id = String(sport || '').replace(/[^a-z0-9_]/gi, '');
  const list = [];
  if (id) {
    list.push('adam-images/ad-sp-' + id + '.jpg');
    list.push('assets/v6/sp/' + id + '.jpg');
  }
  list.push('assets/v6/sp/general.jpg');
  return list;
}

export function classPhotoEl(cls) {
  if (!cls) return null;
  const list = cls.image ? [cls.image] : classSportPhotoList(cls.sport);
  const img = document.createElement('img');
  img.className = 'class-photo';
  img.alt = cls.name || '';
  img.loading = 'lazy';
  img.decoding = 'async';
  let step = 0;
  img.addEventListener('error', function () {
    step += 1;
    if (step < list.length) img.src = list[step];
    else img.remove();
  });
  img.src = list[0];
  return img;
}

export function classInfoBox(cls) {
  const box = document.createElement('div');
  box.className = 'class-info';

  classInfoRow(box, 'clock', cls.time || '');
  classInfoRow(box, 'pin', cls.place || '');
  if (cls.coachName) classInfoRow(box, 'profile', fill('class_coach_label', { name: cls.coachName }));
  const price = Number(cls.price);
  if (price > 0) classInfoRow(box, 'price', fill('class_price_label', { price: price }));

  const members = classCount(cls);
  const cap = classCapacity(cls);
  if (cap) {
    const book = document.createElement('div');
    book.className = 'class-booking' + (members >= cap ? ' is-full' : '');
    const label = document.createElement('div');
    label.className = 'class-booking-label';
    label.textContent = fill('class_booked_ratio', { n: members, cap: cap }) + (members >= cap ? ' · ' + t('class_full') : '');
    book.appendChild(label);
    const bar = document.createElement('div');
    bar.className = 'class-booking-bar';
    const fillEl = document.createElement('span');
    fillEl.style.width = Math.min(100, Math.round(members * 100 / cap)) + '%';
    bar.appendChild(fillEl);
    book.appendChild(bar);
    box.appendChild(book);
  } else {
    const count = document.createElement('div');
    count.className = 'class-count';
    count.textContent = members === 1 ? t('members_count_one') : fill('members_count', { n: members });
    box.appendChild(count);
  }

  const mapUrl = safeMapUrl(cls.mapUrl);
  if (mapUrl) {
    const link = document.createElement('a');
    link.className = 'class-map-link';
    link.href = mapUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.appendChild(iconSvg('pin', 'ui-icon'));
    const span = document.createElement('span');
    span.textContent = t('class_open_map');
    link.appendChild(span);
    link.addEventListener('click', function (event) { event.stopPropagation(); });
    box.appendChild(link);
  }

  return box;
}

function clearClassPhotoPick() {
  clPickedImage = '';
  const file = document.getElementById('cl-file');
  if (file) file.value = '';
  document.getElementById('cl-preview').removeAttribute('src');
  document.getElementById('cl-preview-box').classList.add('hidden');
  document.getElementById('cl-file-text').textContent = t('class_choose_photo');
}

export function resetClassForm() {
  editingClassId = '';
  clRemoveImage = false;
  ['cl-name', 'cl-time', 'cl-place', 'cl-map', 'cl-price', 'cl-capacity'].forEach(function (id) {
    document.getElementById(id).value = '';
  });
  document.getElementById('cl-coach').value = (readCurrentProviderData() && readCurrentProviderData().name) || '';
  getClSport().value = '';
  clearClassPhotoPick();
  document.getElementById('cl-add-btn').textContent = t('save_class');
  document.getElementById('cl-cancel-edit').classList.add('hidden');
  document.getElementById('cl-form-title').textContent = t('add_class');
}

function startEditClass(cls) {
  editingClassId = cls.id;
  clRemoveImage = false;
  clPickedImage = '';
  document.getElementById('cl-name').value = cls.name || '';
  getClSport().value = cls.sport || '';
  document.getElementById('cl-time').value = cls.time || '';
  document.getElementById('cl-place').value = cls.place || '';
  document.getElementById('cl-map').value = cls.mapUrl || '';
  document.getElementById('cl-coach').value = cls.coachName || '';
  document.getElementById('cl-price').value = Number(cls.price) > 0 ? cls.price : '';
  document.getElementById('cl-capacity').value = classCapacity(cls) || '';
  const file = document.getElementById('cl-file');
  file.value = '';
  if (cls.image) {
    document.getElementById('cl-preview').src = cls.image;
    document.getElementById('cl-preview-box').classList.remove('hidden');
    document.getElementById('cl-file-text').textContent = t('image_chosen');
  } else {
    clearClassPhotoPick();
  }
  document.getElementById('cl-add-btn').textContent = t('class_save_changes');
  document.getElementById('cl-cancel-edit').classList.remove('hidden');
  document.getElementById('cl-form-title').textContent = t('class_edit_btn') + ': ' + (cls.name || '');
  classesMessage.textContent = '';
  document.getElementById('cl-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export function renderClasses() {
  classesList.innerHTML = '';

  if (!getClasses().length) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = t('no_classes');
    classesList.appendChild(empty);
    return;
  }

  getClasses().forEach(function (cls) {
    const item = document.createElement('li');
    item.className = 'class-card';

    const head = document.createElement('div');
    head.style.display = 'flex';
    head.style.justifyContent = 'space-between';
    head.style.alignItems = 'flex-start';
    head.style.gap = '8px';

    const info = document.createElement('div');
    info.className = 'class-card-info';

    const name = document.createElement('div');
    name.className = 'class-name';
    name.textContent = cls.name;
    info.appendChild(name);

    if (cls.sport) {
      const meta = document.createElement('div');
      meta.className = 'class-meta';
      meta.textContent = sportName(cls.sport);
      info.appendChild(meta);
    }

    info.appendChild(classInfoBox(cls));

    head.appendChild(info);

    const edit = document.createElement('button');
    edit.type = 'button';
    edit.className = 'mini-btn class-edit-btn';
    edit.textContent = t('class_edit_btn');
    edit.addEventListener('click', function (event) {
      event.stopPropagation();
      startEditClass(cls);
    });
    head.appendChild(edit);

    const remove = document.createElement('button');
    remove.className = 'delete';
    remove.innerHTML = DELETE_ICON_SVG;
    remove.addEventListener('click', async function (event) {
      event.stopPropagation();
      if (!confirm(t('confirm_delete_class'))) return;
      try {
        await privateData.deleteClass(cls.id);
        await loadClasses();
      } catch (error) {
        classesMessage.textContent = problemText(error);
      }
    });
    head.appendChild(remove);

    const photo = classPhotoEl(cls);
    if (photo) item.appendChild(photo);
    item.appendChild(head);

    item.addEventListener('click', function () {
      openClassDetail(cls.id);
    });

    classesList.appendChild(item);
  });
}

export function runMealsActivity2() {
document.getElementById('open-classes-btn').addEventListener('click', function () {
  showScreen(classesScreen);
  fillSportSelect(getClSport(), true);
  resetClassForm();
  loadClasses();
});
document.getElementById('classes-back-btn').addEventListener('click', function () {
  showScreen(clientsScreen);
  loadClients();
});
document.getElementById('cl-add-btn').addEventListener('click', async function () {
  const name = document.getElementById('cl-name').value.trim();
  if (!name) {
    classesMessage.textContent = t('need_class_name');
    return;
  }

  const mapUrl = safeMapUrl(document.getElementById('cl-map').value);
  if (mapUrl === null) {
    classesMessage.textContent = t('class_map_bad');
    return;
  }

  const priceRaw = document.getElementById('cl-price').value.trim();
  const capRaw = document.getElementById('cl-capacity').value.trim();
  const price = priceRaw ? Number(priceRaw) : 0;
  const capacity = capRaw ? parseInt(capRaw, 10) : 0;
  if (!(price >= 0) || !(capacity >= 0) || (capRaw && String(capacity) !== capRaw)) {
    classesMessage.textContent = t('class_bad_number');
    return;
  }

  const fields = {
    name: name,
    sport: getClSport().value || '',
    time: document.getElementById('cl-time').value.trim(),
    place: document.getElementById('cl-place').value.trim(),
    mapUrl: mapUrl,
    coachName: document.getElementById('cl-coach').value.trim(),
    price: price,
    capacity: capacity
  };

  classesMessage.textContent = t('saving');

  try {
    if (editingClassId) {
      if (clPickedImage) fields.image = clPickedImage;
      else if (clRemoveImage) fields.image = deleteField();
      await setDoc(doc(db, 'classes', editingClassId), fields, { merge: true });
      resetClassForm();
      await loadClasses();
      setStatusMessage(classesMessage, t('class_updated'), 'success');
    } else {
      const id = 'class_' + Date.now();
      fields.memberCount = 0;
      fields.exercises = [];
      fields.coachEmail = readCurrentProviderEmail() || '';
      if (clPickedImage) fields.image = clPickedImage;
      await setDoc(doc(db, 'classes', id), fields);
      resetClassForm();
      await loadClasses();
      setStatusMessage(classesMessage, t('class_saved'), 'success');
    }
  } catch (error) {
    classesMessage.textContent = problemText(error);
  }
});
document.getElementById('cl-cancel-edit').addEventListener('click', function () {
  resetClassForm();
  classesMessage.textContent = '';
});
document.getElementById('cl-file').addEventListener('change', async function () {
  const file = this.files[0];
  if (!file) return;
  if (file.size > MAX_SOURCE_BYTES) {
    classesMessage.textContent = t('image_too_big');
    this.value = '';
    return;
  }
  classesMessage.textContent = t('preparing_image');
  try {
    clPickedImage = await compressImage(file, CLASS_IMAGE_MAX_SIDE, 0.72);
    clRemoveImage = false;
    document.getElementById('cl-preview').src = clPickedImage;
    document.getElementById('cl-preview-box').classList.remove('hidden');
    document.getElementById('cl-file-text').textContent = t('image_chosen');
    classesMessage.textContent = '';
  } catch (error) {
    classesMessage.textContent = t('image_failed');
    clearClassPhotoPick();
  }
});
document.getElementById('cl-remove-image').addEventListener('click', function () {
  clearClassPhotoPick();
  if (editingClassId) clRemoveImage = true;
});
document.getElementById('cl-locate-btn').addEventListener('click', function () {
  if (!navigator.geolocation) {
    classesMessage.textContent = t('class_location_failed');
    return;
  }
  classesMessage.textContent = t('class_locating');
  navigator.geolocation.getCurrentPosition(function (pos) {
    const lat = pos.coords.latitude.toFixed(6);
    const lng = pos.coords.longitude.toFixed(6);
    document.getElementById('cl-map').value = 'https://www.google.com/maps?q=' + lat + ',' + lng;
    classesMessage.textContent = '';
  }, function () {
    classesMessage.textContent = t('class_location_failed');
  }, { enableHighAccuracy: true, timeout: 15000 });
});
}
