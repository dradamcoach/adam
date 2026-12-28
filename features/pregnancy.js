/*
 * ADAM — شاشة «الحمل»: تمارين وأكل لكل شهر، علامات الخطر، والمشروبات.
 * المحتوى في library/pregnancy-data.js. موافقة الطبيب تُحفظ على الجهاز فقط (ليست في السحابة).
 */
import { PREG_REVIEWED, PREG_SOURCES, PREG_SOURCES_NOTE, PREG_CONTRA, PREG_STOP, PREG_RULES, PREG_EX, PREG_SAFE_ALL, PREG_SAFE_REVIEWED, PREG_SHEET, PREG_TILE_LABELS, PREG_NUTRI, PREG_NUTRI_UI, PREG_AVOID, PREG_DRINKS, PREG_MONTHS, pregMonthOfWeek } from '../library/pregnancy-data.js?v=7';

const WEEK = 7 * 86400000;
const info = () => { try { return (window.__adamPreg && window.__adamPreg()) || {}; } catch (e) { return {}; } };

/* القسم لا يظهر على الموقع الحقيقي قبل انتهاء المراجعة الطبية */
export function pregAllowed() {
  if (!PREG_REVIEWED && /(^|\.)adamxfit\.com$/.test(location.hostname)) return false;
  const i = info();
  return !!(i.active || (window.__adamFem && window.__adamFem()));
}

/* تنبيه الحامل لأي وصفة، حسب مكوناتها (يشمل أي وصفة تُضاف لاحقًا) */
const ING_FLAG = [
  [['erk_sous'], 'avoid', 'يحتوي على عرقسوس: تجنبيه في الحمل.', 'Contains liquorice: avoid in pregnancy.'],
  [['karkade', 'karkade_sweet'], 'avoid', 'كركديه: تجنبيه حتى يوافق طبيبك.', 'Hibiscus: avoid unless your doctor agrees.'],
  [['liver_beef', 'chicken_liver', 'liver_alex'], 'avoid', 'يحتوي على الكبدة: تجنبيها في الحمل.', 'Contains liver: avoid in pregnancy.'],
  [['feseekh', 'mish'], 'avoid', 'أكل مملح أو معتق غير مطهو: تجنبيه.', 'Uncooked cured food: avoid.'],
  [['turkish_coffee_sugar', 'coffee_plain', 'coffee_milk', 'nescafe', 'latte', 'cappuccino', 'tea_plain', 'tea_sugar', 'tea_milk', 'green_tea'], 'limit', 'يحتوي على كافيين: لا يزيد الكل على 200 مجم يوميًا.', 'Has caffeine: keep the daily total to 200 mg.'],
  [['yansoon'], 'limit', 'أعشاب: لا يزيد على كوبين يوميًا، واسألي طبيبك.', 'Herbal: no more than 2 cups a day, ask your doctor.'],
  [['whey', 'casein', 'plant_protein', 'creatine', 'mass_gainer'], 'limit', 'مكمل غذائي: لا تستخدميه إلا بموافقة طبيبك.', 'Supplement: use only if your doctor agrees.'],
  [['fish_tuna_can', 'tuna_oil'], 'limit', 'تونة: لا تزيد على 4 علب أسبوعيًا.', 'Tuna: no more than 4 cans a week.'],
  [['egg_whole', 'egg_white'], 'note', 'اطهي البيض حتى يتماسك تمامًا.', 'Cook eggs until fully set.'],
  [['cheese_feta', 'cheese_white', 'cheese_qarish', 'cheese_halloumi', 'cheese_mozzarella', 'cottage_cheese', 'milk_full', 'milk_skim', 'milk_low_fat', 'cream_whipping'], 'note', 'استخدمي ألبانًا وجبنًا مبسترًا.', 'Use pasteurised milk and cheese.'],
  [['fish_white_raw', 'fish_tilapia', 'shrimp', 'calamari', 'beef_lean_raw', 'beef_mince', 'beef_mince_lean', 'chicken_breast_raw', 'chicken_breast', 'chicken_thigh'], 'note', 'اطهي اللحم والدجاج والسمك تمامًا.', 'Cook meat, poultry and fish thoroughly.']
];
const RANK = { avoid: 3, limit: 2, note: 1 };
export function pregFlags(r) {
  const ids = (r.ing || []).map((i) => i[0]);
  return ING_FLAG.filter((f) => f[0].some((x) => ids.indexOf(x) !== -1)).map((f) => ({ l: f[1], ar: f[2], en: f[3] })).sort((a, b) => RANK[b.l] - RANK[a.l]);
}
export const pregnantNow = () => !!info().active;

/* وجبات اليوم المقترح: صور طعام فقط بدل صور الرجل */
const MEAL_PICS = new Set(['r_spinach_eggah', 'r_oats_banana', 'r_hummus_veg', 'r_hummus_plate', 'r_greek_bowl', 'r_foul_light', 'r_egg_almonds', 'r_dr_mango_lassi', 'r_dr_dates_milk', 'r_dr_banana_oats', 'r_dates_pb', 'r_cucumber_yogurt', 'r_cottage_veg', 'r_chicken_brown_rice', 'r_banana_pb']);

export function viewPreg(body, ui) {
  const { L, esc, sub, draw, openRecipe, recipeById, recipeArt, nameOf } = ui;
  const i = info(); const key = 'adam-preg-v1:' + (i.key || '');
  let st = {}; try { st = JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch (e) { st = {}; }
  const save = () => { try { localStorage.setItem(key, JSON.stringify(st)); } catch (e) { /* تجاهل */ } };
  const t = (a) => L(a[0], a[1]);
  const li = (arr) => '<div class="ap-card">' + arr.map((x) => '<div class="ap-food"><span>' + esc(t(x)) + '</span></div>').join('') + '</div>';
  const sec = (ar, en) => '<div class="ap-sec"><b>' + esc(L(ar, en)) + '</b></div>';
  const chip = (items, cur, attr) => '<div class="abd-chips">' + items.map((x) => '<button type="button" class="' + (String(x[0]) === String(cur) ? 'on' : '') + '" data-' + attr + '="' + x[0] + '">' + esc(x[1]) + '</button>').join('') + '</div>';
  /* كروت بصور: الاسم وسطر قصير، والتفاصيل تظهر عند الضغط */
  const tiles = (arr) => '<div class="pg-grid pg-food">' + arr.map((c) => '<button type="button" class="' + c.cls + '" aria-expanded="false"><img src="' + c.img + '" alt="" loading="lazy"><b>' + esc(c.name) + '</b><small>' + esc(c.tag) + '</small><span>' + esc(c.more) + '</span></button>').join('') + '</div>';
  const avoidTiles = () => tiles(PREG_AVOID.map((x) => ({ cls: 'pg-no', img: x[2], name: L(x[3], x[4]), tag: x[5] ? L('بانتظار التأكيد', 'To be confirmed') : L('ممنوع', 'Avoid'), more: L(x[0], x[1]) })));
  const essTiles = () => tiles(PREG_NUTRI_UI.map((u, n) => ({ cls: n === PREG_NUTRI_UI.length - 1 ? 'pg-no' : '', img: u[0], name: t(u[1]), tag: t(u[2]), more: t(PREG_NUTRI[n]) })));
  const fold = (ar, en, html) => '<details class="ap-fold"><summary>' + esc(L(ar, en)) + '</summary>' + html + '</details>';
  const stopBox = () => '<div class="ap-warn"><b>' + esc(L('أوقفي التمرين واتصلي بطبيبك أو بالطوارئ عند:', 'Stop exercising and call your doctor or emergency services if you have:')) + '</b><br>' + PREG_STOP.map((x) => '• ' + esc(t(x))).join('<br>') + '</div>';
  const sources = () => '<details class="ap-fold"><summary>' + esc(L('المصادر', 'Sources')) + '</summary><div class="ap-card">' + PREG_SOURCES.map((s) => '<div class="ap-food"><a href="' + esc(s[1]) + '" target="_blank" rel="noopener" dir="ltr">' + esc(s[0]) + '</a></div>').join('') + '</div></details>';
  const mealArt = (r) => MEAL_PICS.has(r.id) ? '<img class="ap-rphoto" src="assets/preg/meals/' + r.id + '.webp" alt="" loading="lazy">' : recipeArt(r);
  const head = '<div class="ap-guide"><h2>' + esc(L('مسار الحمل', 'Pregnancy path')) + '</h2><p>' + esc(L('9 أشهر: تمارين وغذاء وعلامات التوقف.', '9 months: exercise, food and warning signs.')) + '</p><p>' + esc(t(PREG_SOURCES_NOTE)) + '</p></div>' +
    (PREG_REVIEWED ? '' : '<div class="ap-warn">' + esc(L('مسودة: لم يراجعها طبيب بعد.', 'Draft: not yet reviewed by a doctor.')) + '</div>') +
    (st.ok ? '' : '<div class="pg-banner"><img src="assets/preg/hero-setup.webp" alt=""></div>');

  if (!st.ok) {
    const sel = st.contra || [];
    const known = st.week || i.week || 0;
    let pick = known ? pregMonthOfWeek(known) : 0; let tapped = false;
    body.innerHTML = head + stopBox() + sec('هل عندك أي من هذه الحالات؟', 'Do you have any of these?') +
      '<div class="ap-card">' + PREG_CONTRA.map((c) => '<label class="ap-food"><span>' + esc(L(c[1], c[2])) + '</span><input type="checkbox" data-ct="' + c[0] + '"' + (sel.indexOf(c[0]) !== -1 ? ' checked' : '') + '></label>').join('') + '</div>' +
      '<div class="ap-search"><small>' + esc(L('موعد الولادة المتوقع (اختياري)', 'Expected due date (optional)')) + '</small><input id="pg-due" type="date" value="' + esc(st.due || '') + '"></div>' +
      '<div class="pg-or">' + esc(L('أو', 'or')) + '</div>' +
      sec('الشهر الحالي', 'Current month') + '<div class="pg-months">' + PREG_MONTHS.map((x) => '<button type="button" data-sm="' + x.n + '" aria-pressed="' + (x.n === pick) + '" class="' + (x.n === pick ? 'on' : '') + '">' + x.n + '</button>').join('') + '</div>' +
      '<p class="ap-note">' + esc(L('يُحسب الشهر من موعد الولادة المتوقع، أو اختاريه بنفسك.', 'The month is worked out from your due date, or choose it yourself.')) + '</p>' +
      sec('هل وافق طبيبك؟', 'Has your doctor approved?') +
      '<div class="ap-card"><label class="ap-food"><span>' + esc(L('نعم، وافق طبيبي أو طبيبتي على ممارستي للرياضة واتباع هذه الإرشادات أثناء الحمل.', 'Yes, my doctor has cleared me to exercise and to follow this guidance during pregnancy.')) + '</span><input type="checkbox" id="pg-ok"></label></div>' +
      '<div class="ap-bottom"><button type="button" class="ap-btn" id="pg-go" disabled>' + esc(L('ابدئي المسار', 'Start')) + '</button></div>' + sources();
    const ok = body.querySelector('#pg-ok'); const go = body.querySelector('#pg-go');
    ok.addEventListener('change', () => { go.disabled = !ok.checked; });
    const mark = () => body.querySelectorAll('[data-sm]').forEach((b) => { const on = Number(b.dataset.sm) === pick; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    body.querySelectorAll('[data-sm]').forEach((b) => b.addEventListener('click', () => { pick = Number(b.dataset.sm); tapped = true; body.querySelector('#pg-due').value = ''; mark(); }));
    body.querySelector('#pg-due').addEventListener('change', (ev) => { const w = Math.round(40 - (Date.parse(ev.target.value) - Date.now()) / WEEK); if (w >= 1 && w <= 42) { pick = pregMonthOfWeek(w); tapped = false; mark(); } });
    go.addEventListener('click', () => {
      if (!ok.checked) return;
      st.contra = Array.from(body.querySelectorAll('[data-ct]:checked')).map((x) => x.dataset.ct);
      st.due = body.querySelector('#pg-due').value || '';
      let wk = 0;
      /* من الموعد المتوقع: الأسبوع 40 يوافق يوم الولادة */
      if (!wk && st.due) { const w = Math.round(40 - (Date.parse(st.due) - Date.now()) / WEEK); if (w >= 1 && w <= 42) wk = w; }
      /* اختيار الشهر: أسبوع من منتصفه، ولا نعرض رقم الأسبوع لأنه تقديري */
      st.byMonth = !wk && tapped ? 1 : (!wk && known ? st.byMonth || 0 : 0);
      if (!wk) wk = tapped ? Math.round((pick - 0.5) * 4.45) : known;
      st.week = Math.min(42, Math.max(0, wk)); st.at = Date.now(); st.ok = 1; sub.pgm = 0; save(); draw();
    });
    return;
  }

  const week = st.week ? Math.min(42, st.week + Math.floor((Date.now() - (st.at || Date.now())) / WEEK)) : 0;
  const month = sub.pgm || pregMonthOfWeek(week); const tab = sub.pgt || 'ex';
  const m = PREG_MONTHS[month - 1];
  const blocked = (st.contra || []).length > 0;
  /* صورة التمرين. كيجل وهي مستلقية للأشهر 1–3 فقط، وعند عدم معرفة الأسبوع تظهر صورة الجلوس */
  const en = L('', '-en');
  const picOf = (e) => e.id === 'breath' ? 'assets/preg/breath' + en + '.webp' : (e.id === 'pelvic' && week && month <= 3 && pregMonthOfWeek(week) <= 3) ? 'assets/preg/kegel-lie' + en + '.webp' : e.pic;
  const pending = PREG_SAFE_REVIEWED ? '' : '<small>' + esc(L('بانتظار مراجعة الطبيب', 'Awaiting doctor review')) + '</small>';
  const safeAll = () => '<div class="pg-safe"><b>' + esc(L('لكل التمارين', 'For all exercises')) + '</b><p>' + esc(t(PREG_SAFE_ALL)) + '</p>' + pending + '</div>';
  /* شاشة شرح التمرين (تصميم «مسار الحمل») */
  const TRI = [['الثلث الأول', 'First trimester'], ['الثلث الثاني', 'Second trimester'], ['الثلث الثالث', 'Third trimester']];
  const triName = (e) => (e.t.length === 3 ? L('كل أشهر الحمل', 'All of pregnancy') : e.t.map((n) => t(TRI[n - 1])).join(L(' و', ' and ')));
  const months = (on) => '<div class="pg-months">' + PREG_MONTHS.map((x) => '<button type="button" data-pm="' + x.n + '" class="' + (on(x) ? 'on' : '') + '"' + (on(x) ? '' : ' data-off="1"') + ' aria-label="' + esc(L('الشهر ' + x.n, 'Month ' + x.n)) + '">' + x.n + '</button>').join('') + '</div>';
  const title = (ar, en, note) => '<div class="pg-sec"><b>' + esc(L(ar, en)) + '</b>' + (note ? '<span>' + esc(note) + '</span>' : '') + '</div>';
  const mine = Array.isArray(st.mine) ? st.mine : [];
  const exCard = (id) => { const e = PREG_EX.find((x) => x.id === id); return '<button type="button" data-px="' + id + '"><img src="' + picOf(e) + '" alt="" loading="lazy"><b>' + esc(L(e.ar, e.en)) + '</b><small>' + esc(t(e.dose)) + '</small></button>'; };
  const found = sub.pgx && !blocked ? PREG_EX.find((x) => x.id === sub.pgx) : null;
  const ex = found && found.t.indexOf(m.t) !== -1 ? found : null;
  if (ex) {
    const d = PREG_SHEET[ex.id];
    const rest = d.tiles.find((x) => x[2] === 'rest' && /\d/.test(x[0]));
    body.innerHTML = '<button type="button" class="hidden" id="ap-back"></button>' +
      '<div class="pg-hero"><img src="' + picOf(ex) + '" alt="' + esc(L(ex.ar, ex.en)) + '">' + (['pelvic', 'breath', 'walk', 'wallpush', 'sideleg', 'swim', 'bike'].indexOf(ex.id) !== -1 ? '' : '<span class="exs-media-hint">' + esc(L('البداية والنهاية', 'Start and finish')) + '</span>') + '</div>' +
      '<div class="pg-safe"><b>' + esc(L('للأمان', 'Safety')) + '</b><p>' + esc(t(ex.safe)) + '</p>' + pending + '</div>' +
      '<div class="pg-pill">' + esc(triName(ex)) + '</div>' +
      '<h3 class="exs-title pg-title">' + esc(L(ex.ar, ex.en)) + '</h3>' +
      (PREG_REVIEWED ? '' : '<div class="ap-warn">' + esc(L('مسودة: لم يراجعها طبيب بعد.', 'Draft: not yet reviewed by a doctor.')) + '</div>') +
      '<div class="pg-dose"><small>' + esc(L('الجرعة', 'Dose')) + '</small><b>' + esc(t(ex.dose)) + '</b>' + (rest ? '<em>' + esc(L('الراحة بين المجموعات: ' + rest[0], 'Rest between sets: ' + rest[1])) + '</em>' : '') + '<p>' + esc(t(ex.how)) + '</p></div>' +
      '<div class="ap-actions"><button type="button" class="ap-btn' + (mine.indexOf(ex.id) === -1 ? '' : ' ghost') + '" id="pg-add">' + esc(mine.indexOf(ex.id) === -1 ? L('أضيفي إلى برنامجي', 'Add to my program') : L('في برنامجك. اضغطي للإزالة', 'In your program. Tap to remove')) + '</button></div>' +
      title('طريقة الأداء', 'How to do it') + '<ol class="exs-steps">' + d.steps.map((x) => '<li>' + esc(t(x)) + '</li>').join('') + '</ol>' +
      title('التنفس', 'Breathing') + '<p class="pg-text">' + esc(t(d.breath)) + '</p>' +
      title('العضلات', 'Muscles') + '<p class="pg-text">' + esc(t(d.muscles)) + '</p>' +
      title('انتبهي', 'Take care') + '<div class="exs-caution">' + esc(t(d.caution)) + '</div>' +
      '<p class="exs-mistakes">' + esc(L('أخطاء شائعة: ', 'Common mistakes: ')) + esc(t(d.mistakes)) + '</p>' +
      title('الأشهر', 'Months', triName(ex)) + months((x) => ex.t.indexOf(x.t) !== -1) +
      safeAll() + stopBox() + sources();
    body.querySelector('#pg-add').addEventListener('click', () => { st.mine = mine.indexOf(ex.id) === -1 ? mine.concat(ex.id) : mine.filter((x) => x !== ex.id); save(); draw(); });
    body.querySelector('#ap-back').addEventListener('click', () => { sub.pgx = ''; draw(); });
    body.querySelectorAll('[data-pm]:not([data-off])').forEach((b) => b.addEventListener('click', () => { sub.pgm = Number(b.dataset.pm); draw(); }));
    const sc = body.closest('#adam-plus'); body.scrollTop = 0; if (sc) sc.scrollTop = 0;
    return;
  }

  let h = '<div class="ap-guide pg-head"><small>' + esc(L('برنامج الشهر', 'This month')) + '</small><h2>' + esc(L('الشهر ' + month, 'Month ' + month)) + '</h2>' +
    (week && !st.byMonth ? '<p>' + esc(L('أنتِ في الأسبوع ' + week + ' تقريبًا.', 'You are in about week ' + week + '.')) + '</p>' : '') + '</div>' +
    (PREG_REVIEWED ? '' : '<div class="ap-warn">' + esc(L('مسودة: لم يراجعها طبيب بعد.', 'Draft: not yet reviewed by a doctor.')) + '</div>') +
    (tab === 'time' ? '' : months((x) => x.n === month).replace(/ data-off="1"/g, '')) +
    '<div class="pg-tabs">' + chip([['ex', L('البرنامج', 'Program')], ['time', L('الخط الزمني', 'Timeline')], ['drink', L('الأكل والمشروبات', 'Food and drinks')], ['stop', L('الأمان', 'Safety')]], tab, 'pt') + '</div>';

  if (tab === 'ex') {
    h += '<div class="pg-intro">' + esc(t([m.ar, m.en])) + '</div>';
    if (blocked) h += '<div class="ap-warn">' + esc(L('اخترتِ حالة تمنع التمرين أو تستلزم تقييمًا. لا تبدئي أي تمرين قبل أن يحدد طبيبك ما يناسبك.', 'You selected a condition that rules out exercise or needs assessment. Do not start until your doctor tells you what is suitable.')) + '</div>';
    else {
      const my = mine.filter((id) => m.ex.indexOf(id) !== -1);
      if (my.length) h += title('برنامجي', 'My program') + '<div class="pg-grid">' + my.map(exCard).join('') + '</div>';
      h += title('التمارين', 'Exercise', L(m.ex.length + ' تمارين', m.ex.length + ' exercises')) + '<div class="pg-grid">' + m.ex.map(exCard).join('') + '</div>' + safeAll();
    }
    /* لا نعرض أرقام السعرات لمن سجلت اضطراب أكل */
    h += title('الأكل', 'Food') + '<div class="pg-banner"><img src="assets/preg/hero-food.webp" alt="" loading="lazy"></div>';
    if (!(i.eating && /\d/.test(m.eat[0]))) h += '<div class="pg-intro">' + esc(t(m.eat)) + '</div>';
    const day = m.day.map(recipeById).filter(Boolean);
    h += title('يوم مقترح', 'A suggested day', L(day.length + ' وجبات', day.length + ' meals')) + '<div class="pg-grid pg-meals">' + day.map((r) => '<button type="button" data-rc="' + r.id + '"><span class="pg-th">' + mealArt(r) + '</span><b>' + esc(nameOf(r)) + '</b></button>').join('') + '</div>';
    h += title('أطعمة ممنوعة', 'Foods to avoid', L('اضغطي للتفاصيل', 'Tap for details')) + avoidTiles();
    h += title('أساسيات كل الأشهر', 'Essentials for every month') + essTiles();
    if (!blocked) h += stopBox() + fold('قواعد عامة', 'General rules', li(PREG_RULES));
  } else if (tab === 'time') {
    const now = week ? pregMonthOfWeek(week) : month; const left = 9 - now;
    const leftAr = left === 0 ? 'الشهر الأخير' : left === 1 ? 'شهر واحد متبقٍ' : left === 2 ? 'شهران متبقيان' : left + ' أشهر متبقية';
    const count = (n) => L(n > 10 ? n + ' تمرينًا' : n + ' تمارين', n + ' exercises');
    h += '<div class="pg-progress"><div><b>' + esc(L('الشهر ' + now + ' من 9', 'Month ' + now + ' of 9')) + '</b><span>' + esc(L(leftAr, left === 0 ? 'Last month' : left + (left === 1 ? ' month left' : ' months left'))) + '</span></div><p>' + PREG_MONTHS.map((x) => '<i' + (x.n <= now ? ' class="on"' : '') + '></i>').join('') + '</p></div>';
    h += '<ol class="pg-line">' + PREG_MONTHS.map((x) => '<li class="' + (x.n < now ? 'done' : x.n === now ? 'now' : '') + '"><button type="button" data-pj="' + x.n + '" aria-label="' + esc(L('افتحي برنامج الشهر ' + x.n, 'Open month ' + x.n)) + '"><i>' + x.n + '</i><span><b>' + esc(t([x.ar, x.en])) + '</b>' + (blocked ? '' : '<small>' + esc(count(x.ex.length)) + '</small>') + '</span><img src="assets/preg/month-' + x.n + '-t.webp" alt="" loading="lazy"></button></li>').join('') + '</ol>';
  } else if (tab === 'drink') {
    const f = sub.pgf || 'all';
    const G = [['avoid', 'تجنبيها', 'Avoid'], ['limit', 'بحدود', 'Limit'], ['ok', 'مناسبة', 'Good choices']];
    h += chip([['all', L('الكل', 'All')], ['avoid', L('تجنبيه', 'Avoid')], ['limit', L('بحدود', 'Limit')], ['ok', L('مناسب', 'Good')]], f, 'pf');
    h += G.filter((g) => f === 'all' || f === g[0]).map((g) => title(g[1], g[2]) + tiles(PREG_DRINKS.filter((d) => d.l === g[0]).map((d) => ({ cls: 'pg-' + (g[0] === 'avoid' ? 'no' : g[0]), img: d.img, name: t(d.short), tag: t(d.tag), more: L(d.ar, d.en) + ': ' + t(d.why) })))).join('');
    if (f === 'all' || f === 'avoid') h += title('أطعمة ممنوعة', 'Foods to avoid') + avoidTiles();
    h += '<p class="ap-note">' + esc(L('اسألي الصيدلاني أو الطبيب قبل أي عشب أو دواء.', 'Ask a pharmacist or doctor before any herb or medicine.')) + '</p>';
  } else {
    h += stopBox() + sec('موانع التمرين', 'Reasons not to exercise') + li(PREG_CONTRA.map((c) => [c[1], c[2]])) + sec('قواعد عامة', 'General rules') + li(PREG_RULES);
  }
  const canTeam = !!(window.__adamCanTeam && window.__adamCanTeam());
  if (canTeam) h += '<div class="ap-actions"><button type="button" class="ap-btn" id="pg-obgyn">' + esc(L('اختاري طبيب النساء والولادة', 'Choose your obstetrician')) + '</button></div>';
  h += sources() + '<div class="ap-actions"><button type="button" class="ap-btn ghost" id="pg-reset">' + esc(L('حدّثي حالتي أو أسبوعي', 'Update my week or conditions')) + '</button></div>';
  body.innerHTML = h;
  body.querySelectorAll('[data-px]').forEach((b) => { const open = () => { sub.pgx = b.dataset.px; draw(); }; b.addEventListener('click', open); b.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); open(); } }); });
  body.querySelectorAll('[data-pm]').forEach((b) => b.addEventListener('click', () => { sub.pgm = Number(b.dataset.pm); draw(); }));
  body.querySelectorAll('[data-pj]').forEach((b) => b.addEventListener('click', () => { sub.pgm = Number(b.dataset.pj); sub.pgt = 'ex'; draw(); const sc = body.closest('#adam-plus'); body.scrollTop = 0; if (sc) sc.scrollTop = 0; }));
  body.querySelectorAll('[data-pf]').forEach((b) => b.addEventListener('click', () => { sub.pgf = b.dataset.pf; draw(); }));
  body.querySelectorAll('[data-pt]').forEach((b) => b.addEventListener('click', () => { sub.pgt = b.dataset.pt; draw(); }));
  body.querySelectorAll('.pg-food button').forEach((b) => b.addEventListener('click', () => b.setAttribute('aria-expanded', String(b.classList.toggle('open')))));
  body.querySelectorAll('[data-rc]').forEach((b) => b.addEventListener('click', () => openRecipe(b.dataset.rc)));
  const ob = body.querySelector('#pg-obgyn');
  if (ob) ob.addEventListener('click', () => { window.ADAM_PLUS.close(); window.__adamOpenTeam(); });
  body.querySelector('#pg-reset').addEventListener('click', () => { st.ok = 0; st.week = week; save(); draw(); });
}
