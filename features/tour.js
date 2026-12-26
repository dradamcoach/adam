/*
 * الجولة التعريفية.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من initTour().
 */

let t, TEXT, getLang;

/* ============================================================
   الجولة التعريفية — «ADAM في ٣٠ ثانية»
   ------------------------------------------------------------
   أول مرة العميل يفتح الرئيسية، أو المتخصص يفتح لوحته، أو يفتح
   برنامج عميل: بنسلّط ضوء على كل جزء مهم ونشرحه في سطرين.
   الخطوة اللي عنصرها مش ظاهر للحساب ده بتتخطّى لوحدها.
   بتتحفظ «شافها» على الجهاز، وزرار «جولة سريعة» بيعيدها في أي وقت.
   ============================================================ */

const TOUR_KEY = 'adam-tour-';

const TOURS = {
  client: [
    { key: 'c_hi' },
    { key: 'c_rings', sel: '#eng-card' },
    { key: 'c_train', sel: '.appbar-btn[data-mode="training"]' },
    { key: 'c_food', sel: '.appbar-btn[data-mode="nutrition"]' },
    { key: 'c_friends', sel: '#soc-bar' },
    { key: 'c_chal', sel: '#chal-row' },
    { key: 'c_tiles', sel: '#adam-v2 .av2-more-btn' },
    { key: 'c_bell', sel: '#notif-bell' },
    { key: 'c_done' }
  ],
  provider: [
    { key: 'p_hi' },
    { key: 'p_tiles', sel: '#coach-tiles' },
    { key: 'p_profile', sel: '#coach-tiles .home-tile[data-key="myprofile"]' },
    { key: 'p_search', sel: '#clients-search' },
    { key: 'p_list', sel: '#clients-list' },
    { key: 'p_bell', sel: '#notif-bell' },
    { key: 'p_done' }
  ],
  program: [
    { key: 'g_tabs', sel: '#coach-screen .tabs' },
    { key: 'g_health', sel: '#coach-health' },
    { key: 'g_advisor', sel: '#advisor-open-btn' },
    { key: 'g_injuries', sel: '#tab-injuries' }
  ]
};

let tourState = null;

function tourSeen(name) {
  try { return localStorage.getItem(TOUR_KEY + name + '-v1') === '1'; } catch (error) { return true; }
}

function tourMark(name) {
  try { localStorage.setItem(TOUR_KEY + name + '-v1', '1'); } catch (error) { /* وضع خاص — عادي */ }
}

export function tourVisible(el) {
  if (!el || el.closest('.hidden')) return false;
  const r = el.getBoundingClientRect();
  return r.width > 4 && r.height > 4;
}

/* الشاشة اللي الجولة تخصها لسه مفتوحة؟ */
function tourContextOk(name) {
  if (name === 'client') return !!document.getElementById('client-home') && tourVisible(document.getElementById('client-home'));
  if (name === 'provider') return tourVisible(document.getElementById('coach-tiles'));
  if (name === 'program') return tourVisible(document.getElementById('coach-screen'));
  return false;
}

export function tourMaybe(name) {
  if (tourState || tourSeen(name)) return;
  if (window.__QA_NO_TOUR__ && !window.__QA_FORCE_TOUR__) return;
  if (!tourContextOk(name)) return;
  /* لو فيه نافذة/شيت مفتوح دلوقتي مانقاطعهوش */
  if (document.querySelector('.picker:not(.hidden), .ex-sheet-overlay:not(.hidden), .focus:not(.hidden), .lightbox:not(.hidden)')) return;
  tourStart(name);
}

function tourStart(name) {
  const steps = (TOURS[name] || []).filter(function (s) { return !s.sel || tourVisible(document.querySelector(s.sel)); });
  if (!steps.length) return;
  tourState = { name: name, steps: steps, i: 0 };
  tourMark(name);
  let root = document.querySelector('div#tour');
  if (!root) {
    root = document.createElement('div');
    root.id = 'tour';
    root.className = 'tour';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.innerHTML = '<div class="tour-hole"></div><div class="tour-pop" aria-live="polite">'
      + '<div class="tour-emoji"></div><div class="tour-title"></div><p class="tour-body"></p>'
      + '<div class="tour-dots"></div><div class="tour-actions">'
      + '<button type="button" class="tour-skip"></button><span class="tour-sp"></span>'
      + '<button type="button" class="tour-back"></button><button type="button" class="tour-next"></button>'
      + '</div></div>';
    document.body.appendChild(root);
    root.querySelector('.tour-next').addEventListener('click', function () { tourGo(1); });
    root.querySelector('.tour-back').addEventListener('click', function () { tourGo(-1); });
    root.querySelector('.tour-skip').addEventListener('click', tourEnd);
    /* اللمس برّه الفقاعة = التالي (زي البرامج التانية) */
    root.addEventListener('click', function (event) { if (event.target === root || event.target.classList.contains('tour-hole')) tourGo(1); });
    window.addEventListener('resize', function () { if (tourState) tourPlace(); });
    document.addEventListener('keydown', function (event) {
      if (!tourState) return;
      if (event.key === 'Escape') tourEnd();
      if (event.key === 'ArrowLeft') tourGo(getLang() === 'ar' ? 1 : -1);
      if (event.key === 'ArrowRight') tourGo(getLang() === 'ar' ? -1 : 1);
    });
  }
  root.classList.remove('hidden');
  document.body.classList.add('tour-open');
  tourRender();
}

function tourGo(delta) {
  if (!tourState) return;
  const next = tourState.i + delta;
  if (next < 0) return;
  if (next >= tourState.steps.length) { tourEnd(); return; }
  tourState.i = next;
  tourRender();
}

function tourEnd() {
  tourState = null;
  const root = document.querySelector('div#tour');
  if (root) root.classList.add('hidden');
  document.body.classList.remove('tour-open');
}

function tourRender() {
  const root = document.querySelector('div#tour');
  const st = tourState;
  const step = st.steps[st.i];
  const pop = root.querySelector('.tour-pop');
  const k = 'tour_' + step.key;
  /* الإيموجي اتشال من النصوص: لو فاضي نخبّي مكانه بدل ما يظهر اسم المفتاح */
  const tourEmo = (TEXT[getLang()] && TEXT[getLang()][k + '_e']) || '';
  const tourEmoEl = root.querySelector('.tour-emoji');
  tourEmoEl.textContent = tourEmo;
  tourEmoEl.style.display = tourEmo ? '' : 'none';
  root.querySelector('.tour-title').textContent = t(k + '_t');
  root.querySelector('.tour-body').textContent = t(k + '_b');
  const dots = root.querySelector('.tour-dots');
  dots.innerHTML = '';
  st.steps.forEach(function (s, i) {
    const d = document.createElement('span');
    d.className = 'tour-dot' + (i === st.i ? ' on' : i < st.i ? ' done' : '');
    dots.appendChild(d);
  });
  const last = st.i === st.steps.length - 1;
  root.querySelector('.tour-next').textContent = st.i === 0 && !step.sel ? t('tour_start') : (last ? t('tour_finish') : t('tour_next'));
  const back = root.querySelector('.tour-back');
  back.textContent = t('tour_back');
  back.classList.toggle('hidden', st.i === 0);
  const skip = root.querySelector('.tour-skip');
  skip.textContent = t('tour_skip');
  skip.classList.toggle('hidden', last);
  pop.classList.remove('in');
  void pop.offsetWidth;
  pop.classList.add('in');

  const el = step.sel ? document.querySelector(step.sel) : null;
  if (el && tourVisible(el)) {
    const r = el.getBoundingClientRect();
    const fixed = getComputedStyle(el).position === 'fixed' || !!el.closest('.appbar');
    if (!fixed && (r.top < 90 || r.bottom > window.innerHeight - 200)) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(tourPlace, 420);
    } else tourPlace();
  } else tourPlace();
  setTimeout(function () { const n = root.querySelector('.tour-next'); if (n) n.focus({ preventScroll: true }); }, 60);
}

/* بنرسم «الفتحة» حوالين العنصر ونحط الفقاعة فوقه أو تحته حسب المساحة */
function tourPlace() {
  if (!tourState) return;
  const root = document.querySelector('div#tour');
  const hole = root.querySelector('.tour-hole');
  const pop = root.querySelector('.tour-pop');
  const step = tourState.steps[tourState.i];
  const el = step.sel ? document.querySelector(step.sel) : null;
  const vw = window.innerWidth, vh = window.innerHeight;
  const pw = Math.min(340, vw - 24);
  pop.style.width = pw + 'px';
  if (!el || !tourVisible(el)) {
    root.classList.add('centered');
    hole.style.cssText = 'top:' + (vh / 2) + 'px;left:' + (vw / 2) + 'px;width:0;height:0;';
    pop.style.left = Math.round((vw - pw) / 2) + 'px';
    pop.style.top = Math.max(16, Math.round(vh / 2 - pop.offsetHeight / 2)) + 'px';
    return;
  }
  root.classList.remove('centered');
  const r = el.getBoundingClientRect();
  const pad = 8;
  const top = Math.max(6, r.top - pad), left = Math.max(6, r.left - pad);
  const w = Math.min(vw - 12, r.width + pad * 2), h = Math.min(vh - 12, r.height + pad * 2);
  const radius = Math.min(26, Math.max(14, parseFloat(getComputedStyle(el).borderRadius) || 16) + 6);
  hole.style.cssText = 'top:' + top + 'px;left:' + left + 'px;width:' + w + 'px;height:' + h + 'px;border-radius:' + radius + 'px;';
  const ph = pop.offsetHeight;
  const below = top + h + 14;
  const above = top - ph - 14;
  let y = below + ph <= vh - 10 ? below : (above >= 10 ? above : Math.max(10, vh - ph - 10));
  let x = r.left + r.width / 2 - pw / 2;
  x = Math.max(12, Math.min(vw - pw - 12, x));
  pop.style.left = Math.round(x) + 'px';
  pop.style.top = Math.round(y) + 'px';
}

export function initTour(deps) {
  ({ t, TEXT, getLang } = deps);

  ['tour-replay-client', 'tour-replay-provider'].forEach(function (id) {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.addEventListener('click', function () {
      window.scrollTo(0, 0);
      tourStart(id === 'tour-replay-client' ? 'client' : 'provider');
    });
  });
}
