/* المشغّل المصغّر دائرة عائمة (شاشة 69): اسحبها أينما شئت، أو اضغط للعودة إلى التمرين */
const KEY = 'adamMiniPos';

export function mountMiniCircle(el) {
  if (!el) return;
  el.classList.add('fx-circle');
  if (el.parentElement !== document.body) document.body.appendChild(el);
  el.title = document.documentElement.lang === 'en' ? 'Drag it, or tap to return to your workout' : 'اسحبها، أو اضغط للعودة إلى التمرين';
  if (el.dataset.drag) { restore(el); return; }
  el.dataset.drag = '1';
  let start = null, moved = false;
  el.addEventListener('pointerdown', (e) => {
    const r = el.getBoundingClientRect();
    start = { x: e.clientX, y: e.clientY, left: r.left, top: r.top }; moved = false;
  });
  window.addEventListener('pointermove', (e) => {
    if (!start) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (!moved && Math.hypot(dx, dy) < 6) return;
    moved = true;
    place(el, start.left + dx, start.top + dy);
  });
  const end = () => {
    if (start && moved) { try { localStorage.setItem(KEY, JSON.stringify({ x: el.offsetLeft, y: el.offsetTop })); } catch (e) { /* التخزين مغلق */ } }
    start = null;
  };
  window.addEventListener('pointerup', end);
  window.addEventListener('pointercancel', end);
  /* السحب لا يُحسب ضغطة */
  el.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  window.addEventListener('resize', () => restore(el));
  restore(el);
}

function place(el, x, y) {
  const w = el.offsetWidth || 88, h = el.offsetHeight || 88;
  el.style.left = Math.min(Math.max(8, x), window.innerWidth - w - 8) + 'px';
  el.style.top = Math.min(Math.max(8, y), window.innerHeight - h - 90) + 'px';
  el.style.right = 'auto'; el.style.bottom = 'auto';
}

function restore(el) {
  try { const p = JSON.parse(localStorage.getItem(KEY)); if (p && el.offsetWidth) place(el, p.x, p.y); } catch (e) { /* مكان افتراضي */ }
}
