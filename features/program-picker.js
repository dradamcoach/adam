/*
 * اختيار البرنامج الجاهز بالصور بدل القايمة المنسدلة (التصميم المعتمد 56).
 * القايمة الأصلية تفضل هي المصدر: بنقرأ أقسامها وخياراتها، ولما يختار
 * بنحط القيمة فيها ونبعت change، فباقي الكود يشتغل زي ما هو.
 */
import { PRG_CATS, programPic, partPic } from './program-art.js?v=1';

const ar = () => document.documentElement.lang !== 'en';
const L = (a, e) => (ar() ? a : e);
const female = () => document.body.dataset.adamSex === 'f';

/* في العربية: من غير الإنجليزي اللي بين القوسين، ومن غير رمز الكرة الأرضية */
function cleanName(text) {
  let s = String(text || '').replace(/^🌍\s*/, '');
  if (ar()) s = s.replace(/\s*\([^)]*[A-Za-z][^)]*\)/g, '').trim();
  return s;
}

function node(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

function picture(src) {
  const img = node('img');
  img.src = src; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
  return img;
}

/* أقسام القايمة بالترتيب: optgroup = قسم، والخيارات السايبة قسم بلا عنوان */
function sections(select) {
  const out = [];
  let loose = null;
  const seen = {};
  const card = (o) => {
    const group = o.dataset.group || '';
    const part = o.dataset.part || '';
    const i = part ? 0 : (seen[group] = (seen[group] == null ? 0 : seen[group] + 1));
    return { id: o.value, name: cleanName(o.textContent), group: group, pic: part ? partPic(part) : programPic(group, i, female()) };
  };
  Array.prototype.forEach.call(select.children, (child) => {
    if (child.tagName === 'OPTGROUP') {
      loose = null;
      const list = Array.prototype.filter.call(child.children, (o) => o.value).map(card);
      if (list.length) out.push({ label: child.label, list: list });
    } else if (child.value) {
      if (!loose) { loose = { label: '', list: [] }; out.push(loose); }
      loose.list.push(card(child));
    }
  });
  return out;
}

let openSheet = null;
export function closeProgramSheet() {
  if (!openSheet) return;
  openSheet.remove();
  openSheet = null;
  document.body.classList.remove('pp-open');
}

function showSheet(select, title, onPick) {
  closeProgramSheet();
  const all = sections(select);
  const wrap = node('div', 'pp-sheet');
  wrap.id = 'pp-sheet';
  wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true'); wrap.setAttribute('aria-label', title);
  const box = node('div', 'pp-box');
  const top = node('div', 'pp-top');
  const back = node('button', 'pp-back nav-back', ar() ? '›' : '‹');
  back.type = 'button'; back.setAttribute('aria-label', L('رجوع', 'Back'));
  back.addEventListener('click', closeProgramSheet);
  top.append(back, node('h2', '', title));
  box.appendChild(top);
  box.appendChild(node('p', 'pp-hint', L('اضغط على برنامج لتختاره.', 'Tap a program to choose it.')));

  const groups = {};
  all.forEach((s) => s.list.forEach((c) => { if (c.group) groups[c.group] = true; }));
  const cats = PRG_CATS.filter((c) => !c[3] || c[3].some((g) => groups[g]));
  const body = node('div', 'pp-body');
  let cat = 'all';
  const paint = () => {
    body.innerHTML = '';
    const only = (PRG_CATS.find((c) => c[0] === cat) || PRG_CATS[0])[3];
    all.forEach((s) => {
      const list = s.list.filter((c) => !only || only.indexOf(c.group) >= 0);
      if (!list.length) return;
      if (s.label) body.appendChild(node('h3', 'pp-h', s.label));
      const grid = node('div', 'pp-grid');
      list.forEach((c) => {
        const b = node('button', 'pp-card' + (select.value === c.id ? ' on' : ''));
        b.type = 'button'; b.setAttribute('data-pp', c.id);
        b.append(picture(c.pic), node('span', '', c.name));
        b.addEventListener('click', () => { closeProgramSheet(); onPick(c.id); });
        grid.appendChild(b);
      });
      body.appendChild(grid);
    });
    if (!body.childElementCount) body.appendChild(node('p', 'pp-hint', L('لا توجد برامج.', 'No programs.')));
  };
  if (cats.length > 2) {
    const chips = node('div', 'pp-cats');
    cats.forEach((c) => {
      const b = node('button', 'pp-cat' + (c[0] === cat ? ' on' : ''), L(c[1], c[2]));
      b.type = 'button'; b.setAttribute('data-ppc', c[0]);
      b.addEventListener('click', () => {
        cat = c[0];
        Array.prototype.forEach.call(chips.children, (x) => x.classList.toggle('on', x === b));
        paint();
      });
      chips.appendChild(b);
    });
    box.appendChild(chips);
  }
  box.appendChild(body);
  paint();
  wrap.appendChild(box);
  document.body.appendChild(wrap);
  document.body.classList.add('pp-open');
  openSheet = wrap;
}

export function mountProgramPicker(select) {
  if (!select || select.dataset.pp) return;
  select.dataset.pp = '1';
  select.classList.add('pp-native');
  select.setAttribute('tabindex', '-1');
  select.setAttribute('aria-hidden', 'true');
  const trigger = node('button', 'pp-trigger');
  trigger.type = 'button';
  trigger.id = select.id + '-pp';
  select.insertAdjacentElement('afterend', trigger);
  const title = () => {
    const label = select.previousElementSibling;
    return label && label.tagName === 'LABEL' ? label.textContent.trim() : L('البرامج الجاهزة', 'Ready programs');
  };
  const paint = () => {
    trigger.innerHTML = '';
    const found = [].concat.apply([], sections(select).map((s) => s.list)).find((c) => c.id === select.value);
    const text = node('span', 'pp-name', found ? found.name : L('اختر برنامجًا من الصور', 'Choose a program by picture'));
    trigger.append(picture(found ? found.pic : 'assets/c/prg-c-all-' + (female() ? 'f' : 'm') + '.webp'), text, node('span', 'pp-go', ar() ? '‹' : '›'));
  };
  trigger.addEventListener('click', () => showSheet(select, title(), (id) => {
    select.value = id;
    select.dispatchEvent(new Event('change', { bubbles: true }));
    paint();
  }));
  select.addEventListener('change', paint);
  new MutationObserver(paint).observe(select, { childList: true });
  paint();
}

if (typeof document !== 'undefined') {
  ['sport-template-pick', 'template-pick'].forEach((id) => mountProgramPicker(document.getElementById(id)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeProgramSheet(); });
}
