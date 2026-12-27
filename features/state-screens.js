/*
 * شاشات الحالة المعتمدة (كلمة المرور، وصول الشكوى، بدون إنترنت): رأس وعنوان وصورة وأزرار تحت.
 * صور الشخصية في assets/c/acc-*.webp (ونسخة -f للبنت).
 */
export function isFemale() { try { return !!(window.__adamFem && window.__adamFem()); } catch (e) { return false; } }
export function stateText(ar, arF, en) { return document.documentElement.lang === 'en' ? en : (isFemale() ? arF : ar); }
/* نص المذكر أو المؤنث على عناصر ثابتة في الصفحة */
export function paintTexts(list) {
  list.forEach(function (x) { const n = document.querySelector(x[0]); if (n) n.textContent = stateText(x[1], x[2], x[3]); });
}
export function statePic(name) { return 'assets/c/acc-' + name + (isFemale() && name !== 'complaint' ? '-f' : '') + '.webp'; }

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

/* opts: { id, title, sub, pic, body: [nodes], buttons: [{ id, label, onClick }] } */
export function stateScreen(opts) {
  const old = document.getElementById(opts.id);
  if (old) old.remove();
  const ov = el('div', 'st-ov');
  ov.id = opts.id;
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-modal', 'true');
  ov.setAttribute('dir', document.documentElement.dir || 'rtl');
  const inner = el('div', 'st-inner');
  const top = el('div', 'st-top');
  const back = el('button', 'st-back', document.documentElement.lang === 'en' ? '←' : '→');
  back.type = 'button';
  back.setAttribute('aria-label', document.documentElement.lang === 'en' ? 'Back' : 'رجوع');
  const close = function () { ov.remove(); };
  back.addEventListener('click', close);
  top.append(el('span', 'st-brand', 'ADAM'), back);
  inner.append(top, el('h2', 'st-h', opts.title));
  if (opts.sub) inner.appendChild(el('p', 'st-sub', opts.sub));
  if (opts.pic) {
    const im = el('img', 'st-pic');
    im.src = statePic(opts.pic);
    im.alt = '';
    inner.appendChild(im);
  }
  (opts.body || []).forEach(function (n) { if (n) inner.appendChild(n); });
  const msg = el('p', 'st-msg');
  msg.setAttribute('role', 'status');
  inner.appendChild(msg);
  const acts = el('div', 'st-actions');
  (opts.buttons || []).forEach(function (b) {
    const n = el('button', '', b.label);
    n.type = 'button';
    if (b.id) n.id = b.id;
    n.addEventListener('click', b.onClick);
    acts.appendChild(n);
  });
  inner.appendChild(acts);
  ov.appendChild(inner);
  document.body.appendChild(ov);
  return { el: ov, msg: msg, close: close };
}

export function stateRow(title, sub) {
  const r = el('div', 'st-row');
  r.append(el('b', '', title), el('small', '', sub));
  return r;
}
export const stateEl = el;
