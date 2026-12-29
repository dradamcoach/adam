/* الضغط على إشعار يفتح شاشة بنفس رسالته وصورة ADAM المناسبة (ولد أو بنت). */

const KINDS = [
  ['tip', /معلومة|ADAM tip|tip of the day/i],
  ['wake', /صباح|good morning/i],
  ['sleep', /نوم|bedtime|sleep/i],
  ['meal', /وجب|meal/i],
  ['rehab', /تأهيل|rehab/i],
  ['book', /حجز|موعدك|booking|class/i],
  ['train', /تمرينك|تمرين بعد|workout/i],
  ['move', /حرك|تمدد|إطالة|قم من|move|stretch/i],
  ['water', /ماء|المياه|water/i]
];
const TAGS = { train: 'train', move: 'move', wake: 'wake', meal: 'meal', meals: 'meal', water: 'water', sleep: 'sleep', book: 'book', bookTmr: 'book', bookings: 'book', rehab: 'rehab', tip: 'tip', tips: 'tip' };
/* [صورة الولد، صورة البنت] */
const ART = {
  water: ['rem-water', 'rem-water-f'], meal: ['meal-3', 'meal-3-f'], sleep: ['sleep-solid', 'sleep-solid-f'], wake: ['act-light', 'act-light-f'],
  move: ['st-full10', 'st-full10-f'], train: ['level-intermediate', 'level-intermediate-f'], tip: ['today-hero', 'cf-hero-f'],
  rehab: ['focus-rehab', 'focus-rehab-f'], book: ['ev-class', 'ev-class-f'], '': ['act-moderate', 'act-moderate-f']
};
/* زر يفتح المكان المناسب في البرنامج */
const GO = {
  water: ['#client-appbar .appbar-btn', 'سجّل الماء', 'Log water'], meal: ['#ctab-nutrition', 'سجّل الوجبة', 'Log the meal'],
  train: ['#ctab-training', 'افتح تمرين اليوم', 'Open today’s workout'], rehab: ['#ctab-rehab', 'افتح التأهيل', 'Open rehab'],
  move: ['office', 'تمارين المكتب', 'Office moves']
};

export function kindOf(info) {
  const tag = String((info && info.tag) || '');
  if (tag.indexOf('adam-rem-') === 0 && TAGS[tag.slice(9)]) return TAGS[tag.slice(9)];
  const text = String((info && info.t) || '');
  const hit = KINDS.find((k) => k[1].test(text));
  return hit ? hit[0] : '';
}

export const artFor = (kind, female) => (ART[kind] || ART[''])[female ? 1 : 0];

function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }

export function showReminder(info) {
  if (!info || !(info.t || info.b)) return;
  const old = document.getElementById('adam-rem');
  if (old) old.remove();
  const en = info.lang === 'en';
  let female = false;
  try { female = window.__adamFem ? window.__adamFem() : localStorage.getItem('adam-sex') === 'female'; } catch (e) { /* تجاهل */ }
  const kind = kindOf(info);
  const box = el('div', 'adam-rem'); box.id = 'adam-rem';
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'adam-rem-t');
  box.dir = en ? 'ltr' : 'rtl'; box.lang = en ? 'en' : 'ar';
  const card = el('div', 'adam-rem-card');
  const img = el('img', 'adam-rem-art'); img.src = 'assets/c/' + artFor(kind, female) + '.webp'; img.alt = '';
  const title = el('h2', '', String(info.t || 'ADAM').slice(0, 120)); title.id = 'adam-rem-t';
  card.append(img, title, el('p', '', String(info.b || '').slice(0, 400)));
  const shut = () => { box.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = (e) => { if (e.key === 'Escape') shut(); };
  const go = GO[kind];
  const target = go && go[0].charAt(0) === '#' ? document.querySelector(go[0]) : null;
  const signedIn = () => { const s = document.getElementById('client-screen'); return !!s && !s.classList.contains('hidden'); };
  if (go && signedIn() && (target || go[0] === 'office')) {
    const b = el('button', 'adam-rem-go', en ? go[2] : go[1]); b.type = 'button';
    b.addEventListener('click', () => {
      shut();
      if (window.__adamPlusClose) window.__adamPlusClose();
      if (target) { target.click(); return; }
      const t = el('button'); t.type = 'button'; t.setAttribute('data-adam-open', 'office'); t.hidden = true; document.body.appendChild(t); t.click(); t.remove();
    });
    card.appendChild(b);
  }
  const ok = el('button', 'adam-rem-ok', en ? 'Done' : 'تم'); ok.type = 'button'; ok.addEventListener('click', shut);
  card.appendChild(ok);
  box.appendChild(card);
  document.body.appendChild(box);
  document.addEventListener('keydown', onKey);
  ok.focus();
}

/* من الرابط (#adam-rem=...) لو البرنامج كان مقفول، أو برسالة من عامل الإشعارات لو مفتوح */
function fromHash() {
  const h = location.hash || '';
  if (h.indexOf('#adam-rem=') !== 0) return;
  let info = null;
  try { info = JSON.parse(decodeURIComponent(h.slice(10))); } catch (e) { /* رابط ناقص */ }
  history.replaceState(null, '', location.pathname + location.search);
  if (info) showReminder(info);
}

if (typeof window !== 'undefined') {
  /* ننتظر الصفحة (ولو الحساب لسه بيدخل، الزر بيظهر لو الشاشة الرئيسية ظهرت) */
  if (location.hash.indexOf('#adam-rem=') === 0) setTimeout(fromHash, 2500);
  window.addEventListener('hashchange', fromHash);
  if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', (e) => { if (e.data && e.data.type === 'adam-reminder') showReminder(e.data.info); });
}
