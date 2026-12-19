/* In-flow by default. Custom edge placement is local to this browser. */
(function () {
  'use strict';
  const docks = new Map();
  const prefix = 'adam-edge-dock-v1:';
  const edges = ['left', 'right', 'top', 'bottom'];
  const root = document.documentElement;
  let pending = 0;
  const bound = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const translate = (ar, en) => root.lang === 'ar' ? ar : en;
  function read(key) {
    try {
      const p = JSON.parse(localStorage.getItem(prefix + key));
      if (p && edges.includes(p.edge) && Number.isFinite(p.offset)) return { edge: p.edge, offset: bound(p.offset, 0, 1) };
    } catch (_) {}
    return null;
  }
  function store(key, p) {
    try { if (p) localStorage.setItem(prefix + key, JSON.stringify(p)); else localStorage.removeItem(prefix + key); } catch (_) {}
  }
  function layout() {
    pending = 0;
    if (!document.body) return;
    const vw = root.clientWidth, vh = window.innerHeight;
    const appbar = document.getElementById('client-appbar');
    const ab = appbar && !appbar.classList.contains('hidden') && appbar.getBoundingClientRect();
    const below = ab && ab.height > 0 ? Math.max(0, vh - ab.top) : 0;
    const surface = { left: 0, right: 0, top: 0, bottom: 0 };
    const occupied = { left: [], right: [], top: [], bottom: [] };
    for (const [el, entry] of docks) {
      if (!el.isConnected) {
        if (observer) observer.unobserve(el);
        docks.delete(el);
        continue;
      }
      const p = entry.position;
      if (p) el.dataset.dockEdge = p.edge;
      else delete el.dataset.dockEdge;
      const shifting = entry.pointer && entry.pointer.moved;
      if (!shifting) { el.style.removeProperty('--dock-x'); el.style.removeProperty('--dock-y'); }
      if (!p || shifting || !el.getClientRects().length) continue;
      const {width:w,height:h} = el.getBoundingClientRect();
      if (!w || !h) continue;
      const side = p.edge === 'left' || p.edge === 'right';
      const safeCss = getComputedStyle(document.body);
      const safe = name => Number.parseFloat(safeCss.getPropertyValue('--resolved-safe-' + name)) || 0;
      const near = (side ? safe('top') + surface.top : safe('left')) + 6;
      const far = side ? Math.max(near, vh - Math.max(below, safe('bottom')) - surface.bottom - h - 8) : Math.max(near, vw - safe('right') - w - 6);
      const size = side ? h : w;
      let along = near + p.offset * (far - near);
      for (const [from, to] of occupied[p.edge]) {
        if (along + size + 6 <= from || along >= to + 6) continue;
        const after = to + 6, before = from - size - 6;
        if (after <= far) along = after;
        else if (before >= near) along = before;
      }
      occupied[p.edge].push([along, along + size]);
      const x = side ? (p.edge === 'left' ? safe('left') + 2 : vw - safe('right') - w - 2) : along;
      const y = side ? along : (p.edge === 'top' ? safe('top') + 4 : Math.max(safe('top'), vh - Math.max(below, safe('bottom')) - h - 6));
      el.style.setProperty('--dock-x', Math.round(x) + 'px');
      el.style.setProperty('--dock-y', Math.round(y) + 'px');
      surface[p.edge] = Math.max(surface[p.edge], Math.ceil((side ? w : h) + 8));
    }
    for (const edge of edges) document.body.style.setProperty('--occupied-' + edge, surface[edge] + 'px');
    document.body.style.setProperty('--appbar-space', Math.ceil(below) + 'px');
  }
  function refresh() { if (!pending) pending = requestAnimationFrame(layout); }
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(refresh) : null;
  function register(el, key) {
    if (!el || docks.has(el)) return;
    const entry = { position: read(key), pointer: null };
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
    reset.addEventListener('click', () => commit(null));
    handle.addEventListener('keydown', ev => {
      const edge = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'top', ArrowDown: 'bottom' }[ev.key];
      if (edge || ev.key === 'Home') { ev.preventDefault(); commit(edge ? { edge, offset: .5 } : null); }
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
      const {width:w,height:h} = el.getBoundingClientRect();
      el.style.setProperty('--dock-x', bound(ev.clientX - p.dx, 0, Math.max(0, root.clientWidth - w)) + 'px');
      el.style.setProperty('--dock-y', bound(ev.clientY - p.dy, 0, Math.max(0, innerHeight - h)) + 'px');
    });
    function finish(ev, save) {
      const p = entry.pointer;
      entry.pointer = null;
      el.classList.remove('dock-dragging');
      if (!p || !p.moved || !save) { refresh(); return; }
      const vw = root.clientWidth, vh = innerHeight;
      const x = bound(ev.clientX, 0, vw), y = bound(ev.clientY, 0, vh);
      const d = [x, vw - x, y, vh - y];
      const edge = edges[d.indexOf(Math.min(...d))];
      const side = edge === 'left' || edge === 'right';
      commit({edge, offset: side ? y / vh : x / vw});
    }
    handle.addEventListener('pointerup', e => finish(e, true));
    handle.addEventListener('pointercancel', e => finish(e, false));
    el.prepend(handle); el.append(reset);
    el.classList.add('edge-dock');
    docks.set(el, entry);
    if (observer) observer.observe(el);
    refresh();
  }
  window.ADAM_DOCK = { register, refresh };
  window.addEventListener('resize', refresh, {passive:true});
  if (window.visualViewport) window.visualViewport.addEventListener('resize', refresh, {passive:true});
  function start() {
    const appbar = document.getElementById('client-appbar');
    if (observer && appbar) observer.observe(appbar);
    new MutationObserver(() => { for (const entry of docks.values()) entry.translate(); refresh(); }).observe(root, {attributes:true, attributeFilter:['lang']});
    refresh();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once:true});
  else start();
})();
