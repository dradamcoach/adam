/* أسماء مقروءة لأي حقل أو زر أيقونة مالوش اسم (لقارئ الشاشة). مابيغيّرش الشكل. */
const en = () => document.documentElement.lang === 'en';
const clean = (t) => String(t || '').replace(/\s+/g, ' ').trim().slice(0, 80);

/* احتياطي للقوايم اللي خياراتها لسه فاضية */
const BY_ID = {
  'lead-phone-code': ['كود الدولة', 'Country code'], 'sq-sport': ['الرياضة', 'Sport'], 'new-sport': ['الرياضة', 'Sport'], 'cl-sport': ['الرياضة', 'Sport'],
  'new-plan-duration': ['مدة الاشتراك', 'Plan length'], 'new-provider-plan-duration': ['مدة الاشتراك', 'Plan length'], 'new-provider-plan-specialty': ['التخصص', 'Specialty'],
  'tips-cat': ['القسم', 'Category'], 'tips-filter': ['تصفية النصائح', 'Filter tips'], 'ob-photo-remove': ['حذف الصورة', 'Remove photo'], 'ob-activity': ['مستوى النشاط', 'Activity level'],
  'ob-level': ['المستوى', 'Level'], 'ob-place': ['مكان التمرين', 'Training place'], 'ob-sleep-blocks': ['فترات النوم', 'Sleep periods'], 'ob-meals-per-day': ['عدد الوجبات', 'Meals per day'],
  'client-account-delete': ['حذف الحساب', 'Delete account'], 'rehab-bodypart': ['مكان الإصابة', 'Body part'], 'lib-muscle': ['العضلة', 'Muscle'], 'lib-equip': ['الأداة', 'Equipment'], 'lib-level': ['المستوى', 'Level'],
  'bmr-activity': ['مستوى النشاط', 'Activity level'], 'ci-energy': ['الطاقة', 'Energy'], 'ci-sleep': ['النوم', 'Sleep'], 'ci-soreness': ['ألم العضلات', 'Soreness'], 'ci-adherence': ['الالتزام', 'Adherence']
};

function nameFor(el) {
  if (BY_ID[el.id]) return BY_ID[el.id][en() ? 1 : 0];
  if (el.classList.contains('star-btn')) return el.dataset.value ? (en() ? el.dataset.value + ' stars' : el.dataset.value + ' نجوم') : '';
  if (el.tagName === 'BUTTON') {
    if (el.classList.contains('delete')) return en() ? 'Delete' : 'حذف';
    if (el.id === 'top-team') return en() ? 'My team' : 'فريقي';
    return '';
  }
  const prev = el.previousElementSibling;
  if (prev && /^(LABEL|SPAN|B|SMALL|P|H3|H4)$/.test(prev.tagName) && clean(prev.textContent)) return clean(prev.textContent);
  const box = el.parentElement;
  const lab = box && box.querySelector(':scope > label, :scope > .lbl');
  if (lab && clean(lab.textContent)) return clean(lab.textContent);
  if (el.placeholder) return clean(el.placeholder);
  if (el.tagName === 'SELECT' && el.options.length && clean(el.options[0].textContent)) return clean(el.options[0].textContent);
  const up = box && box.previousElementSibling;
  if (up && clean(up.textContent) && up.textContent.length < 60) return clean(up.textContent);
  if (el.type === 'date') return en() ? 'Date' : 'التاريخ';
  if (el.type === 'time') return en() ? 'Time' : 'الوقت';
  return '';
}

function label(el) {
  if (el.type === 'hidden' || el.getAttribute('aria-label') && !el.hasAttribute('data-autoname')) return;
  if (el.getAttribute('aria-labelledby') || el.title || (el.labels && el.labels.length)) return;
  if (el.tagName === 'BUTTON' && clean(el.textContent)) return;
  const n = nameFor(el);
  if (n) { el.setAttribute('aria-label', n); el.setAttribute('data-autoname', '1'); }
}

const SEL = 'select, input, textarea, button';
function scan(node) {
  if (node.matches && node.matches(SEL)) label(node);
  if (node.querySelectorAll) node.querySelectorAll(SEL).forEach(label);
}

new MutationObserver((list) => list.forEach((m) => {
  if (m.type === 'attributes') { document.querySelectorAll('[data-autoname]').forEach(label); return; }
  if (m.target.tagName === 'SELECT') label(m.target);
  m.addedNodes.forEach((n) => { if (n.nodeType === 1) scan(n); });
})).observe(document.documentElement, { childList: true, subtree: true });
new MutationObserver(() => setTimeout(() => document.querySelectorAll('[data-autoname]').forEach(label), 50)).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
scan(document.documentElement);
