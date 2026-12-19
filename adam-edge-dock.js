/* الدوك: العنصر بيلزق في حرف الشاشة (وعلى الكمبيوتر في حرف عمود التطبيق)،
   بيتسحب في الأربع اتجاهات بحرية، ولما تسيبه بيلتقط على أقرب حرف يمين/شمال
   عند نفس الارتفاع، والمكان بيتحفظ على الجهاز. */
(function () {
  'use strict';
  const docks = new Map();
  const prefix = 'adam-edge-dock-v1:';
  const GAP = 6;                 /* مسافة صغيرة من الحرف — مش جوّه الشاشة */
  const root = document.documentElement;
  let pending = 0;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const translate = (ar, en) => root.lang === 'ar' ? ar : en;
  /* العناصر اللي بتبدأ ملزوقة على الحرف من أول مرة (الدواير) */
  const defaults = {
    'client-preview': { side: 'left', y: 1 },
    'coach-preview': { side: 'left', y: 1 },
    analysis: { side: 'left', y: 1 }
  };

  function safePx(name) {
    const css = getComputedStyle(document.body);
    return Number.parseFloat(css.getPropertyValue('--resolved-safe-' + name)) || 0;
  }
  /* عمود التطبيق: بنقيسه من max-width المحسوب للكارت الظاهر، مش من مكانه
     الفعلي — عشان مساحة الدوك اللي بنحجزها متسببش حلقة تتحرك فيها الأعمدة */
  function columnMax() {
    let best = 0;
    const cards = document.querySelectorAll('.card');
    for (let i = 0; i < cards.length; i++) {
      const c = cards[i];
      if (c.classList.contains('hidden')) continue;
      const r = c.getBoundingClientRect();
      if (r.width < 220 || r.height < 140) continue;
      const mw = Number.parseFloat(getComputedStyle(c).maxWidth);
      if (Number.isFinite(mw) && mw > 200) best = Math.max(best, mw);
    }
    return best;
  }
  function stageRect() {
    const vw = root.clientWidth || window.innerWidth;
    const col = columnMax();
    const w = col && col < vw ? col : vw;
    const left = Math.round((vw - w) / 2);
    return { left: left, right: left + w, vw: vw };
  }
  function read(key) {
    try {
      const p = JSON.parse(localStorage.getItem(prefix + key));
      if (!p) return null;
      if (Number.isFinite(p.y) && (p.side === 'left' || p.side === 'right')) return { side: p.side, y: clamp(p.y, 0, 1) };
      if (Number.isFinite(p.offset) && (p.edge === 'left' || p.edge === 'right')) return { side: p.edge, y: clamp(p.offset, 0, 1) };
      if (Number.isFinite(p.offset) && (p.edge === 'top' || p.edge === 'bottom')) return { side: 'left', y: p.edge === 'top' ? 0 : 1 };
    } catch (_) {}
    return null;
  }
  function store(key, p) {
    try { if (p) localStorage.setItem(prefix + key, JSON.stringify(p)); else localStorage.removeItem(prefix + key); } catch (_) {}
  }
  /* المدى الرأسي: من تحت الـsafe area لفوق شريط التنقل */
  function vRange(el) {
    const vh = window.innerHeight;
    const appbar = document.getElementById('client-appbar');
    const ab = appbar && !appbar.classList.contains('hidden') && appbar.getBoundingClientRect();
    const below = ab && ab.height > 0 ? Math.max(0, vh - ab.top) : 0;
    const h = el.getBoundingClientRect().height || 48;
    const top = safePx('top') + GAP;
    const bottom = Math.max(top, vh - Math.max(below, safePx('bottom')) - h - GAP);
    return { top: top, bottom: bottom, h: h };
  }
  /* أفقياً: بره عمود التطبيق لو فيه مساحة (كمبيوتر)، وإلا جوّه الشاشة عند الحرف */
  function hPlace(el, side) {
    const st = stageRect();
    const w = el.getBoundingClientRect().width || 48;
    const gutter = side === 'left' ? st.left : st.vw - st.right;
    if (gutter >= w + GAP) {
      return { x: side === 'left' ? st.left - w - GAP : st.right + GAP, outside: true, w: w, stage: st };
    }
    const safe = side === 'left' ? safePx('left') : safePx('right');
    const x = side === 'left'
      ? Math.max(GAP, safe + GAP)
      : Math.min(st.vw - w - GAP, st.vw - safe - GAP - w);
    return { x: Math.max(0, x), outside: false, w: w, stage: st };
  }
  /* بنحط المكان، وبعدين بنقيس النتيجة الفعلية ونصلّح أي فرق — كده لو فيه
     أب بـtransform بقى هو المرجع بتاع position:fixed، العنصر يفضل جوّه الشاشة */
  function place(el, x, y) {
    el.style.setProperty('--dock-x', Math.round(x) + 'px');
    el.style.setProperty('--dock-y', Math.round(y) + 'px');
    const r = el.getBoundingClientRect();
    const dx = Math.round(x - r.left), dy = Math.round(y - r.top);
    if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
      el.style.setProperty('--dock-x', Math.round(x + dx) + 'px');
      el.style.setProperty('--dock-y', Math.round(y + dy) + 'px');
    }
    /* أمان أخير: مهما حصل، مفيش أي جزء من العنصر برّه الشاشة */
    const f = el.getBoundingClientRect();
    const vw = root.clientWidth || window.innerWidth, vh = window.innerHeight;
    let fixX = 0, fixY = 0;
    if (f.left < 0) fixX = -f.left;
    else if (f.right > vw) fixX = vw - f.right;
    if (f.top < 0) fixY = -f.top;
    else if (f.bottom > vh) fixY = vh - f.bottom;
    if (fixX || fixY) {
      el.style.setProperty('--dock-x', Math.round(f.left + fixX) + 'px');
      el.style.setProperty('--dock-y', Math.round(f.top + fixY) + 'px');
    }
  }
  function layout() {
    pending = 0;
    if (!document.body) return;
    const surface = { left: 0, right: 0 };
    const occupied = { left: [], right: [] };
    for (const [el, entry] of docks) {
      if (!el.isConnected) {
        if (observer) observer.unobserve(el);
        docks.delete(el);
        continue;
      }
      const p = entry.position;
      if (p) el.dataset.dockEdge = p.side;
      else delete el.dataset.dockEdge;
      const dragging = entry.pointer && entry.pointer.moved;
      if (!dragging) { el.style.removeProperty('--dock-x'); el.style.removeProperty('--dock-y'); }
      if (!p || dragging || !el.getClientRects().length) continue;
      if (getComputedStyle(el).position !== 'fixed') continue;
      const box = el.getBoundingClientRect();
      if (!box.width || !box.height) continue;
      const vr = vRange(el);
      const hp = hPlace(el, p.side);
      entry.range = { side: p.side, top: vr.top, bottom: vr.bottom, outside: hp.outside };
      let y = vr.top + p.y * (vr.bottom - vr.top);
      const size = box.height;
      for (const [from, to] of occupied[p.side]) {
        if (y + size + GAP <= from || y >= to + GAP) continue;
        const after = to + GAP, before = from - size - GAP;
        if (after <= vr.bottom) y = after;
        else if (before >= vr.top) y = before;
      }
      occupied[p.side].push([y, y + size]);
      place(el, hp.x, y);
      if (!hp.outside) surface[p.side] = Math.max(surface[p.side], Math.ceil(hp.w + GAP * 2));
    }
    for (const side of ['left', 'right']) document.body.style.setProperty('--occupied-' + side, surface[side] + 'px');
    const appbar = document.getElementById('client-appbar');
    const ab = appbar && !appbar.classList.contains('hidden') && appbar.getBoundingClientRect();
    document.body.style.setProperty('--appbar-space', Math.ceil(ab && ab.height > 0 ? Math.max(0, window.innerHeight - ab.top) : 0) + 'px');
  }
  function refresh() { if (!pending) pending = requestAnimationFrame(layout); }
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(refresh) : null;
  function register(el, key, opts) {
    if (!el || docks.has(el)) return;
    const def = Object.assign({}, defaults[key] || null, opts || {});
    const fallback = def && (def.side === 'left' || def.side === 'right')
      ? { side: def.side, y: Number.isFinite(def.y) ? clamp(def.y, 0, 1) : 1 } : null;
    const entry = { position: read(key) || (fallback ? { side: fallback.side, y: fallback.y } : null), pointer: null, home: fallback };
    const handle = document.createElement('button');
    handle.type = 'button'; handle.className = 'dock-handle'; handle.dataset.i = 'move';
    handle.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/></svg>';
    const reset = document.createElement('button');
    reset.type = 'button'; reset.className = 'dock-reset'; reset.dataset.i = 'reset';
    reset.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11a8 8 0 1 1 3 7M4 5v6h6"/></svg>';
    const translateButtons = () => {
      handle.title = translate('اسحب لتغيير المكان، أو استخدم الأسهم', 'Drag to move, or use the arrow keys');
      reset.title = translate('رجّع لمكانه الأصلي', 'Reset position');
      handle.setAttribute('aria-label', handle.title); reset.setAttribute('aria-label', reset.title);
    };
    translateButtons(); entry.translate = translateButtons;
    function commit(p) { entry.position = p; store(key, p); refresh(); }
    reset.addEventListener('click', () => commit(entry.home ? { side: entry.home.side, y: entry.home.y } : null));
    handle.addEventListener('keydown', ev => {
      const p = entry.position || entry.home;
      if (ev.key === 'Home') { ev.preventDefault(); commit(entry.home ? { side: entry.home.side, y: entry.home.y } : null); return; }
      if (!p) return;
      if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
        ev.preventDefault(); commit({ side: ev.key === 'ArrowLeft' ? 'left' : 'right', y: p.y });
      } else if (ev.key === 'ArrowUp' || ev.key === 'ArrowDown') {
        ev.preventDefault(); commit({ side: p.side, y: clamp(p.y + (ev.key === 'ArrowUp' ? -0.1 : 0.1), 0, 1) });
      }
    });
    handle.addEventListener('pointerdown', ev => {
      if (!ev.isPrimary || ev.button !== 0) return;
      const r = el.getBoundingClientRect();
      entry.pointer = { x: ev.clientX, y: ev.clientY, dx: ev.clientX - r.left, dy: ev.clientY - r.top, moved: false };
      handle.setPointerCapture(ev.pointerId);
    });
    handle.addEventListener('pointermove', ev => {
      const p = entry.pointer;
      if (!p || (!p.moved && Math.hypot(ev.clientX - p.x, ev.clientY - p.y) < 6)) return;
      p.moved = true;
      el.classList.add('dock-dragging');
      /* سحب حر في الأربع اتجاهات، ومش بيطلع برّه الشاشة ولا تحت شريط التنقل */
      const box = el.getBoundingClientRect();
      const vr = vRange(el);
      const x = clamp(ev.clientX - p.dx, 0, Math.max(0, root.clientWidth - box.width));
      const y = clamp(ev.clientY - p.dy, safePx('top'), Math.max(safePx('top'), window.innerHeight - box.height - GAP));
      place(el, x, Math.min(y, Math.max(vr.top, window.innerHeight - box.height - GAP)));
    });
    function finish(ev, save) {
      const p = entry.pointer;
      entry.pointer = null;
      /* بنقيس مكان العنصر وهو لسه في وضع السحب — بعد ما نشيل الكلاس بيرجع
         لمكانه الطبيعي في الصفحة والقياس يبقى غلط */
      const box = p && p.moved && save ? el.getBoundingClientRect() : null;
      el.classList.remove('dock-dragging');
      if (!box) { refresh(); return; }
      const st = stageRect();
      /* الجهة بتتحدد من مكان الصباع مش من مركز العنصر — عشان الشريط
         العريض يقدر يتسحب للحرف التاني زي أي عنصر تاني */
      const cx = ev && Number.isFinite(ev.clientX) ? ev.clientX : box.left + box.width / 2;
      const side = cx < (st.left + st.right) / 2 ? 'left' : 'right';
      const vr = vRange(el);
      const span = vr.bottom - vr.top;
      const offset = span > 1 ? clamp((box.top - vr.top) / span, 0, 1) : 0.5;
      commit({ side: side, y: offset });
      /* شكل الحافة بيغيّر عرض/طول العنصر، فبنعيد ضبط النسبة على المكان
         اللي المستخدم سابه فيه بالظبط */
      requestAnimationFrame(() => {
        const r2 = entry.range;
        const span2 = r2 ? r2.bottom - r2.top : 0;
        if (!r2 || span2 <= 1) return;
        const want = clamp((box.top - r2.top) / span2, 0, 1);
        if (Math.abs(want - offset) < 0.002) return;
        entry.position = { side: side, y: want };
        store(key, entry.position);
        refresh();
      });
    }
    handle.addEventListener('pointerup', e => finish(e, true));
    handle.addEventListener('pointercancel', e => finish(e, false));
    el.prepend(handle); el.append(reset);
    el.classList.add('edge-dock');
    docks.set(el, entry);
    if (observer) observer.observe(el);
    refresh();
  }
  const queued = (window.ADAM_DOCK && Array.isArray(window.ADAM_DOCK._queue)) ? window.ADAM_DOCK._queue.slice() : [];
  window.ADAM_DOCK = { register, refresh };
  queued.forEach(item => { if (item) register(item[0], item[1], item[2]); });
  window.addEventListener('resize', refresh, { passive: true });
  window.addEventListener('orientationchange', refresh, { passive: true });
  if (window.visualViewport) window.visualViewport.addEventListener('resize', refresh, { passive: true });
  function start() {
    const appbar = document.getElementById('client-appbar');
    if (observer && appbar) observer.observe(appbar);
    new MutationObserver(() => { for (const entry of docks.values()) entry.translate(); refresh(); }).observe(root, { attributes: true, attributeFilter: ['lang'] });
    refresh();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
