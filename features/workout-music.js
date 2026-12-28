/* موسيقى التمرين من ADAM: 9 مقاطع متكررة (90 / 120 / 160 نبضة) — من تأليف ADAM، بلا حقوق لطرف ثالث.
   مشغّل واحد بيكمّل والجلسة مصغّرة، ويقف لما الجلسة تتقفل. */
const LOOPS = [['fx_loop_easy', 90], ['fx_loop_mid', 120], ['fx_loop_hard', 160]];
let audio = null;

function paint() {
  const cur = audio && !audio.paused ? audio.dataset.id : '';
  document.querySelectorAll('#fx-loops .fx-loop').forEach(function (b) {
    const on = b.dataset.loop === cur;
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.textContent = (on ? '❚❚ ' : '▶ ') + b.dataset.n;
  });
}

export function stopLoop() {
  if (!audio) return;
  audio.pause();
  paint();
}

function toggle(id) {
  if (!audio) {
    audio = new Audio();
    audio.loop = true;
    audio.preload = 'none';
    audio.addEventListener('pause', paint);
    audio.addEventListener('play', paint);
    window.__adamLoop = audio;
  }
  if (audio.dataset.id === id && !audio.paused) { audio.pause(); return; }
  if (audio.dataset.id !== id) { audio.dataset.id = id; audio.src = 'assets/sounds/music/' + id + '.mp3'; }
  const p = audio.play();
  if (p && p.catch) p.catch(paint);
}

export function renderLoops(panel, t) {
  if (!panel || panel.querySelector('#fx-loops')) { paint(); return; }
  const box = document.createElement('div');
  box.id = 'fx-loops';
  const head = document.createElement('b');
  head.className = 'fx-loops-t';
  head.setAttribute('data-t', 'fx_loops_t');
  head.textContent = t('fx_loops_t');
  box.appendChild(head);
  LOOPS.forEach(function (g) {
    const row = document.createElement('div');
    row.className = 'fx-loop-row';
    const name = document.createElement('span');
    name.setAttribute('data-t', g[0]);
    name.textContent = t(g[0]);
    row.appendChild(name);
    ['a', 'b', 'c'].forEach(function (k, i) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'fx-loop';
      b.dataset.loop = 'adam-' + String(g[1]).padStart(3, '0') + '-' + k;
      b.dataset.n = String(i + 1);
      b.addEventListener('click', function () { toggle(b.dataset.loop); });
      row.appendChild(b);
    });
    box.appendChild(row);
  });
  panel.insertBefore(box, panel.firstChild);
  paint();
}
