/*
 * اشتراك الشركات (جيم / نادٍ / متجر) — الشاشة المعتمدة 308.
 * الأسعار في settings/companyPlans (المالك بيعدّلها من لوحة التحكم، مع عرض بسعر وتاريخ نهاية).
 * الدفع تحويل يدوي: الطلب في providerPayments/{email} والمالك بيراجعه مع باقي الطلبات.
 * كل ما يخص Firestore بيتبعت جاهز (deps.get / deps.set) عشان الملف مايعتمدش على app.js.
 */
import { openCheckout } from './checkout.js?v=5';
import { AR } from '../i18n/ar.js?v=62';
import { EN } from '../i18n/en.js?v=57';

export const COMPANY_PLAN_DEFAULTS = [
  { id: 'co_m', months: 1, price: 999, branches: 1 },
  { id: 'co_q', months: 3, price: 2699, branches: 3 },
  { id: 'co_y', months: 12, price: 9999, branches: 0 }
];

const TX = {
  ar: {
    title: 'اشتراك شركتك', sub: 'جيم أو نادي أو متجر.', hero: 'فرعك على ADAM', heroSub: 'ظهور وحجز وإدارة',
    co_m: 'شهر', co_q: '3 أشهر', co_y: 'سنة', b1: 'فرع واحد', b3: 'حتى 3 فروع', b0: 'فروع بلا حد',
    egp: 'ج.م', offerUntil: 'عرض حتى {d}', go: 'اشترك الآن', renew: 'جدّد الاشتراك', active: 'اشتراك {p} ساري حتى {d}',
    pending: 'طلبك قيد المراجعة: {p}', rejected: 'لم نتمكن من تأكيد التحويل. راجع رقم العملية وأرسل من جديد.', back: 'رجوع',
    aTitle: 'أسعار اشتراك الشركات', aHint: 'السعر الأساسي بالجنيه. للعرض اكتب سعرًا أقل وتاريخ نهاية، واتركهما فارغين لإلغائه.',
    aPrice: 'السعر', aOffer: 'سعر العرض', aEnd: 'العرض حتى', aSave: 'حفظ الأسعار', aSaved: 'تم حفظ الأسعار',
    aBad: 'راجع الأسعار: السعر أكبر من صفر، وسعر العرض أقل منه ومعه تاريخ.', aFail: 'تعذّر الحفظ، حاول مرة أخرى.'
  },
  en: {
    title: 'Your company plan', sub: 'Gym, club or store.', hero: 'Your branch on ADAM', heroSub: 'Listing, booking and management',
    co_m: 'Month', co_q: '3 months', co_y: 'Year', b1: 'One branch', b3: 'Up to 3 branches', b0: 'Unlimited branches',
    egp: 'EGP', offerUntil: 'Offer until {d}', go: 'Subscribe now', renew: 'Renew', active: '{p} plan active until {d}',
    pending: 'Your request is under review: {p}', rejected: 'We could not confirm the transfer. Check the reference and send again.', back: 'Back',
    aTitle: 'Company plan prices', aHint: 'Base price in EGP. For an offer enter a lower price and an end date; leave both empty to remove it.',
    aPrice: 'Price', aOffer: 'Offer price', aEnd: 'Offer ends', aSave: 'Save prices', aSaved: 'Prices saved',
    aBad: 'Check the prices: price above zero, offer lower than it and with a date.', aFail: 'Could not save, please try again.'
  }
};

const tx = function (lang, key, params) {
  let out = (TX[lang] || TX.ar)[key] || TX.ar[key] || key;
  Object.keys(params || {}).forEach(function (k) { out = out.split('{' + k + '}').join(params[k]); });
  return out;
};

const today = function () {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};

/* المستند المحفوظ فوق الافتراضي: المدة وعدد الفروع ثابتين، السعر والعرض من المالك */
export function mergeCompanyPlans(saved) {
  const list = (saved && Array.isArray(saved.plans)) ? saved.plans : [];
  return COMPANY_PLAN_DEFAULTS.map(function (d) {
    const s = list.filter(function (x) { return x && x.id === d.id; })[0] || {};
    const price = Number(s.price) > 0 ? Number(s.price) : d.price;
    return {
      id: d.id, months: d.months, branches: d.branches, price: price,
      offerPrice: Number(s.offerPrice) > 0 ? Number(s.offerPrice) : 0,
      offerEnd: /^\d{4}-\d{2}-\d{2}$/.test(s.offerEnd || '') ? s.offerEnd : ''
    };
  });
}

export function companyOffer(plan, day) {
  return plan.offerPrice > 0 && plan.offerPrice < plan.price && !!plan.offerEnd && plan.offerEnd >= (day || today());
}

export function companyPlanPrice(plan, day) { return companyOffer(plan, day) ? plan.offerPrice : plan.price; }

/* تاريخ مقروء بدل 2027-01-07 اللي بيتعرض مقلوب في العربي */
const niceDate = function (lang, iso) {
  const d = new Date(iso + 'T12:00:00');
  return isNaN(d.getTime()) ? iso : d.toLocaleDateString(lang === 'en' ? 'en-GB' : 'ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });
};

const branchesText = function (lang, n) { return tx(lang, n === 1 ? 'b1' : n === 3 ? 'b3' : 'b0'); };

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

/*
 * box: مكان الرسم. deps: { lang, email, company, get(coll,id) → data|null, set(coll,id,data), onBack }
 */
export async function renderCompanySubscription(box, deps) {
  const lang = deps.lang === 'en' ? 'en' : 'ar';
  const read = function (c, i) { return deps.get(c, i).catch(function () { return null; }); };
  const got = await Promise.all([read('settings', 'companyPlans'), read('providerPayments', deps.email), read('settings', 'payment')]);
  if (!box.isConnected) return;
  const plans = mergeCompanyPlans(got[0]);
  const request = (got[1] && got[1].pendingPayment) || null;
  const payment = got[2] || {};
  const sub = (deps.company && deps.company.subscription) || null;
  let chosen = plans[1];

  const draw = function () {
    box.innerHTML = '';
    const wrap = el('div', 'cos');
    const back = el('button', 'cos-back', '');
    back.type = 'button';
    back.setAttribute('aria-label', tx(lang, 'back'));
    back.setAttribute('data-cs-act', 'brback');
    back.textContent = lang === 'ar' ? '→' : '←';
    wrap.append(back, el('h1', 'cos-title', tx(lang, 'title')), el('p', 'cos-sub', tx(lang, 'sub')));
    const hero = el('div', 'cos-hero');
    const pic = el('img');
    pic.src = 'assets/c/cosub-hero.webp';
    pic.alt = '';
    hero.append(pic, el('b', '', tx(lang, 'hero')), el('span', '', tx(lang, 'heroSub')));
    wrap.appendChild(hero);
    if (sub && sub.until >= today()) wrap.appendChild(el('p', 'cos-state ok', tx(lang, 'active', { p: sub.planName || '', d: niceDate(lang, sub.until) })));
    if (request && request.status === 'submitted') wrap.appendChild(el('p', 'cos-state', tx(lang, 'pending', { p: request.planName || '' })));
    else if (request && request.status === 'rejected') wrap.appendChild(el('p', 'cos-state bad', tx(lang, 'rejected')));
    plans.forEach(function (plan, i) {
      const offer = companyOffer(plan);
      const row = el('button', 'cos-plan' + (plan === chosen ? ' on' : ''));
      row.type = 'button';
      row.setAttribute('data-plan', plan.id);
      row.setAttribute('aria-pressed', String(plan === chosen));
      const img = el('img');
      img.src = 'assets/c/cosub-' + (i + 1) + '.webp';
      img.alt = '';
      const name = el('span', 'cos-name');
      name.append(el('b', '', tx(lang, plan.id)), el('small', '', branchesText(lang, plan.branches)));
      if (offer) name.appendChild(el('small', 'cos-offer', tx(lang, 'offerUntil', { d: niceDate(lang, plan.offerEnd) })));
      const price = el('span', 'cos-money cs-price');
      if (offer) price.appendChild(el('s', '', plan.price + ' ' + tx(lang, 'egp')));
      price.appendChild(el('b', 'cos-price', companyPlanPrice(plan) + ' ' + tx(lang, 'egp')));
      row.append(img, name, price);
      row.addEventListener('click', function () { chosen = plan; draw(); });
      wrap.appendChild(row);
    });
    const go = el('button', 'cos-go cs-price', tx(lang, sub && sub.until >= today() ? 'renew' : 'go'));
    go.type = 'button';
    go.disabled = !!(request && request.status === 'submitted');
    go.addEventListener('click', checkout);
    wrap.appendChild(go);
    box.appendChild(wrap);
  };

  const checkout = function () {
    const words = lang === 'en' ? EN : AR;
    const t = function (key) { return words[key] || AR[key] || key; };
    const name = tx(lang, chosen.id);
    const price = companyPlanPrice(chosen);
    const picked = chosen;
    box.innerHTML = '';
    const holder = el('div', 'cos cos-pay');
    box.appendChild(holder);
    openCheckout(holder, {
      plan: picked, name: name, duration: branchesText(lang, picked.branches), price: price,
      vodafone: payment.vodafoneNumber || '', instapay: payment.instapayHandle || '',
      t: t,
      fill: function (key, params) {
        let out = t(key);
        Object.keys(params || {}).forEach(function (k) { out = out.split('{' + k + '}').join(params[k]); });
        return out;
      },
      onBack: draw,
      submit: async function (method, reference, note, messageEl) {
        if (!method || !String(reference || '').trim()) { messageEl.textContent = t('need_payment_fields'); return false; }
        messageEl.textContent = t('saving');
        try {
          await deps.set('providerPayments', deps.email, {
            pendingPayment: {
              planId: picked.id, planName: name, amount: price, durationMonths: picked.months,
              method: method, reference: String(reference).trim(), note: String(note || '').trim(),
              submittedAt: new Date().toISOString(), status: 'submitted'
            }
          });
          return true;
        } catch (e) {
          messageEl.textContent = tx(lang, 'aFail');
          return false;
        }
      },
      onDone: function () { renderCompanySubscription(box, deps); }
    });
  };

  draw();
}

/* محرر الأسعار في لوحة المالك */
export async function renderCompanyPlansAdmin(box, deps) {
  if (!box) return;
  const lang = deps.lang === 'en' ? 'en' : 'ar';
  let saved = null;
  try { saved = await deps.get('settings', 'companyPlans'); } catch (e) { saved = null; }
  const plans = mergeCompanyPlans(saved);
  box.innerHTML = '';
  box.append(el('h3', 'welcome-section-title', tx(lang, 'aTitle')), el('p', 'hint-text', tx(lang, 'aHint')));
  plans.forEach(function (plan) {
    const row = el('div', 'add-box cos-admin');
    row.setAttribute('data-plan', plan.id);
    row.appendChild(el('b', '', tx(lang, plan.id) + ' · ' + branchesText(lang, plan.branches)));
    [['price', 'number', 'aPrice', plan.price], ['offerPrice', 'number', 'aOffer', plan.offerPrice || ''], ['offerEnd', 'date', 'aEnd', plan.offerEnd]].forEach(function (f) {
      const label = el('label', '', tx(lang, f[2]));
      const input = el('input');
      input.type = f[1];
      if (f[1] === 'number') { input.min = '0'; input.inputMode = 'decimal'; }
      input.value = f[3];
      input.setAttribute('data-f', f[0]);
      label.appendChild(input);
      row.appendChild(label);
    });
    box.appendChild(row);
  });
  const message = el('p', 'message');
  message.setAttribute('aria-live', 'polite');
  const save = el('button', 'secondary cos-save', tx(lang, 'aSave'));
  save.type = 'button';
  save.addEventListener('click', async function () {
    const rows = [...box.querySelectorAll('[data-plan]')];
    const next = rows.map(function (row) {
      const v = function (f) { return row.querySelector('[data-f="' + f + '"]').value; };
      return { id: row.getAttribute('data-plan'), price: Number(v('price')), offerPrice: Number(v('offerPrice')) || 0, offerEnd: v('offerEnd') };
    });
    const valid = next.every(function (p) {
      if (!(p.price > 0)) return false;
      if (!p.offerPrice && !p.offerEnd) return true;
      return p.offerPrice > 0 && p.offerPrice < p.price && !!p.offerEnd;
    });
    if (!valid) { message.textContent = tx(lang, 'aBad'); return; }
    try {
      await deps.set('settings', 'companyPlans', { plans: next, updatedAt: new Date().toISOString() });
      message.textContent = tx(lang, 'aSaved');
    } catch (e) { message.textContent = tx(lang, 'aFail'); }
  });
  box.append(save, message);
}
