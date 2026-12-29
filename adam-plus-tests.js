// ADAM+ — fitness tests engine: beep, Yo-Yo IR1/IR2, 30-15 IFT, timed rep tests, stopwatch runs/swims, manual values,
// calculators and military/police batteries (catalogue in adam-plus-tests2.js). Own timers, sounds and result history.
// Results are ESTIMATES from published formulas, not a medical assessment; no scoring tables (standards differ and change).
import { TEST_CATS, TESTS, BATTERIES, VO2_NORMS, VO2_LABELS, PUSH_NORMS, PUSH_LABELS } from './adam-plus-tests2.js';
export function createTests(c) {
  const L = c.L, esc = c.esc;
  const LEVELS = [7, 8, 8, 9, 9, 10, 10, 11, 11, 11, 12, 12, 13, 13, 13, 14, 14, 15, 15, 16, 16];
  const spd = (lv) => 8.5 + 0.5 * (lv - 1);
  const YY = {
    yoyo1: { rest: 10, blocks: [[10, 1], [12, 1], [13, 2], [13.5, 3], [14, 4], [14.5, 8], [15, 8], [15.5, 8], [16, 8], [16.5, 8], [17, 8], [17.5, 8], [18, 8], [18.5, 8], [19, 8]] },
    yoyo2: { rest: 10, blocks: [[13, 1], [15, 1], [16, 2], [16.5, 3], [17, 4], [17.5, 8], [18, 8], [18.5, 8], [19, 8], [19.5, 8], [20, 8], [20.5, 8], [21, 8], [21.5, 8], [22, 8]] }
  };
  const UI = { cat: 'all' };
  /* user-defined tests (name + unit + higher/lower is better), kept in plus.ctests and synced like the rest of ADAM+ */
  const customs = () => { const p = c.plus(); p.ctests = Array.isArray(p.ctests) ? p.ctests : []; return p.ctests; };
  const allTests = () => TESTS.concat(customs().map((x) => ({ k: x.k, cat: 'custom', ar: x.name, en: x.name, type: 'val', hi: x.hi ? 1 : 0, u: 'x', unit: x.unit || '', ar2: L('اختبار مخصص من عندك.', 'Your own custom test.'), en2: 'Your own custom test.', custom: 1 })));
  const byK = (k) => allTests().find((x) => x.k === k);
  let S = { k: '', phase: 'menu' };
  let iv = null, bt = null, wl = null, ev = [], t0 = 0;

  const mmss = (sec) => { sec = Math.max(0, Math.round(sec)); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); };
  const lvOf = (g) => { let acc = 0; for (let l = 1; l <= LEVELS.length; l++) { if (g <= acc + LEVELS[l - 1]) return { lv: l, sh: g - acc, of: LEVELS[l - 1] }; acc += LEVELS[l - 1]; } return { lv: LEVELS.length, sh: LEVELS[LEVELS.length - 1], of: LEVELS[LEVELS.length - 1] }; };
  function beepEvents() {
    const out = []; let t = 0; let g = 0;
    LEVELS.forEach((n, i) => { const d = 20 / (spd(i + 1) / 3.6); for (let s = 1; s <= n; s++) { g++; t += d; out.push({ at: t * 1000, g: g, last: s === n }); } });
    return out;
  }
  function vo2Beep(completed, age) {
    if (completed < 1) return 0;
    const lv = lvOf(completed).lv; const S_ = spd(lv); const A = Number(age) || 28;
    const v = A >= 18 ? 5.857 * S_ - 19.458 : 31.025 + 3.238 * S_ - 3.248 * A + 0.1536 * S_ * A;
    return Math.max(0, Math.round(v * 10) / 10);
  }
  const vo2Cooper = (d) => Math.max(0, Math.round(((Number(d) - 504.9) / 44.73) * 10) / 10);
  const vo2Run = (sec) => (sec > 0 ? Math.round((483 / (sec / 60) + 3.5) * 10) / 10 : 0);

  function lockOn() { try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then((w) => { wl = w; }).catch(() => {}); } catch (e) { /* ignore */ } }
  function lockOff() { try { if (wl) wl.release(); } catch (e) { /* ignore */ } wl = null; }
  function stopAll() { clearInterval(iv); iv = null; clearTimeout(bt); bt = null; lockOff(); try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { /* ignore */ } }
  function stop() { stopAll(); S = { k: '', phase: 'menu' }; }
  const hist = () => { const p = c.plus(); p.tests = Array.isArray(p.tests) ? p.tests : []; return p.tests; };
  function save(entry) { const h = hist(); h.unshift(Object.assign({ d: c.stamp() }, entry)); c.plus().tests = h.slice(0, 80); c.persist(); }

  /* ---------- live helpers ---------- */
  const el = (id) => document.getElementById(id);
  const setT = (id, txt) => { const e = el(id); if (e && e.textContent !== txt) e.textContent = txt; };
  const setRing = (f) => { const e = el('tt-ring'); if (e) e.style.strokeDashoffset = String(Math.round(3393 * (1 - Math.min(1, Math.max(0, f)))) / 10); };
  const prefs = () => Object.assign({ count: true, vol: 0.7 }, c.plus().set || {});
  function beginCountdownTo(startAt, onGo) {
    const total = Math.max(1, startAt - Date.now());
    const tk = () => { const left = startAt - Date.now(); const s = Math.ceil(left / 1000); if (s > 0) { setT('tt-big', String(s)); setRing(left / total); if (S._last !== s) { S._last = s; c.tone(660, 90); if (s <= 3 && prefs().count) c.speak(String(s)); } } else { clearInterval(iv); c.draw(); onGo(); } };
    clearInterval(iv); iv = setInterval(tk, 100); tk();
  }

  /* ---------- beep test ---------- */
  function startBeep() {
    ev = beepEvents(); lockOn();
    S.phase = 'run'; S.begin = Date.now() + 5000; t0 = S.begin; S.done = 0; S.missAt = -9; c.draw();
    beginCountdownTo(t0, () => { c.tone(1000, 300); c.buzz(80); runBeep(0); iv = setInterval(tickBeep, 100); });
  }
  function runBeep(i) {
    if (i >= ev.length) { setTimeout(() => finishBeep(ev.length), 600); return; }
    const delay = Math.max(0, t0 + ev[i].at - Date.now());
    bt = setTimeout(() => {
      c.tone(ev[i].last ? 1100 : 900, ev[i].last ? 320 : 220); if (ev[i].last) c.tone(1100, 220, 0.34); c.buzz(60);
      if (ev[i].last && i + 1 < ev.length) { const nx = lvOf(ev[i].g + 1); c.speak(L('مستوى ', 'Level ') + nx.lv); }
      S.done = ev[i].g; runBeep(i + 1);
    }, delay);
  }
  function tickBeep() {
    const now = Date.now() - t0; let n = 0; while (n < ev.length && ev[n].at <= now) n++;
    const cur = Math.min(n + 1, ev.length); const inf = lvOf(cur);
    setT('tt-lv', String(inf.lv)); setT('tt-next', nextLevel(inf.lv)); setT('tt-sh', String(inf.sh)); setT('tt-sp', spd(inf.lv).toFixed(1).replace('.0', '') + L(' كم/س', ' km/h'));
    const nextAt = ev[Math.min(n, ev.length - 1)].at, prevAt = n > 0 ? ev[n - 1].at : 0;
    setT('tt-left', mmss(Math.ceil(Math.max(0, nextAt - now) / 1000))); setRing((nextAt - now) / Math.max(1, nextAt - prevAt));
    setT('tt-big', L('مستوى ', 'Level ') + inf.lv);
    setT('tt-sub', L('جولة ', 'Shuttle ') + inf.sh + ' / ' + inf.of + ' · ' + spd(inf.lv).toFixed(1) + ' km/h');
    const a = n > 0 ? ev[n - 1].at : 0; const b = ev[Math.min(n, ev.length - 1)].at; const f = Math.min(1, Math.max(0, (now - a) / Math.max(1, b - a)));
    const bar = el('tt-bar'); if (bar) bar.style.width = Math.round(f * 100) + '%';
    setT('tt-mini', L('وقت الاختبار ', 'Elapsed ') + mmss(now / 1000));
  }
  /* مراجعة الشاشات (95): «فاتني الخط» — الاختبار ينتهي عند فوات الخط مرتين متتاليتين */
  function missLine() {
    const now = Date.now() - t0; let n = 0; while (n < ev.length && ev[n].at <= now) n++;
    if (!n || n === S.missAt) return;                 // قبل أول صافرة، أو ضغطة ثانية لنفس الجولة
    if (n - S.missAt === 1) { finishBeep(0, Math.max(0, S.missAt - 1)); return; }
    S.missAt = n; c.buzz([150, 80, 150]);
    setT('tt-warn', L('إنذار 1 من 2 — إن فاتك الخط في الجولة التالية أيضًا ينتهي الاختبار.', 'Warning 1 of 2 — miss the next shuttle too and the test ends.'));
  }
  function finishBeep(forceAll, done, stopped) {
    const now = Date.now() - t0; let n = 0; while (n < ev.length && ev[n].at <= now) n++;
    const completed = done != null ? done : forceAll ? ev.length : Math.max(0, n - 0);
    stopAll(); const inf = completed ? lvOf(completed) : { lv: 0, sh: 0 };
    const x = vo2Beep(completed, S.age);
    S.phase = 'result';
    S.res = { line: completed ? L('وصلت مستوى ', 'You reached level ') + inf.lv + L(' جولة ', ' shuttle ') + inf.sh + ' · ' + completed * 20 + L(' متر', ' m') : L('لم تكتمل أي جولة', 'No shuttle completed'), x: x, lv: inf.lv, sh: inf.sh, inc: !!stopped, entry: completed ? Object.assign({ k: 'beep', v: completed, lv: inf.lv, sh: inf.sh, x: x }, stopped ? { inc: 1 } : {}) : null };
    c.draw();
  }

  /* ---------- Yo-Yo IR1/IR2 and 30-15 IFT (scheduled shuttles) ---------- */
  function buildSched(k) {
    const e = []; let sh = [];
    if (k === 'ift') {
      for (let s = 1; s <= 30; s++) {
        const ts = (s - 1) * 45000, v = 8 + 0.5 * (s - 1), dd = 40 / (v / 3.6) * 1000;
        if (s > 1) e.push({ at: ts, f: 900, d: 260, say: v.toFixed(1) + ' km/h' });
        for (let q = 1; q * dd < 29800; q++) e.push({ at: ts + q * dd, f: 800, d: 120 });
        e.push({ at: ts + 30000, f: 1100, d: 240, dbl: 1, say: L('امشي', 'Walk') });
        sh.push({ sp: v, ts: ts, te: ts + 30000 });
      }
      return { k: k, ev: e.sort((a, b) => a.at - b.at), sh: sh, cycle: 45000 };
    }
    const Y = YY[k]; let ts = 0, last = 0;
    Y.blocks.forEach((b) => { for (let q = 0; q < b[1]; q++) { const d = 40 / (b[0] / 3.6) * 1000; sh.push({ sp: b[0], ts: ts, te: ts + d }); ts += d + Y.rest * 1000; } });
    sh.forEach((s, j) => {
      if (j > 0) e.push({ at: s.ts, f: 900, d: 260, say: s.sp !== last ? s.sp + ' km/h' : '' });
      e.push({ at: s.ts + (s.te - s.ts) / 2, f: 800, d: 140 });
      e.push({ at: s.te, f: 1100, d: 240, dbl: 1 });
      last = s.sp;
    });
    return { k: k, ev: e, sh: sh, rest: Y.rest * 1000 };
  }
  let sched = null;
  function startShuttle(k) {
    sched = buildSched(k); ev = sched.ev; lockOn();
    S.phase = 'run'; S.begin = Date.now() + 5000; t0 = S.begin; c.draw();
    beginCountdownTo(t0, () => { c.tone(1000, 300); c.buzz(80); runEv(0); iv = setInterval(tickShuttle, 100); });
  }
  function runEv(i) {
    if (i >= ev.length) { setTimeout(finishShuttle, 800); return; }
    bt = setTimeout(() => { const e = ev[i]; c.tone(e.f, e.d); if (e.dbl) c.tone(e.f, 220, 0.34); c.buzz(60); if (e.say) c.speak(e.say); runEv(i + 1); }, Math.max(0, t0 + ev[i].at - Date.now()));
  }
  function tickShuttle() {
    if (!sched) return; const now = Date.now() - t0; const sh = sched.sh; let big = '', sub = '', f = 0;
    if (sched.k === 'ift') {
      const s = Math.min(sh.length, Math.floor(now / 45000) + 1), w = now - (s - 1) * 45000;
      if (w < 30000) { big = sh[s - 1].sp.toFixed(1) + ' km/h'; sub = L('مرحلة ', 'Stage ') + s + ' · ' + L('جري ', 'run ') + Math.ceil((30000 - w) / 1000) + ' s'; f = w / 30000; }
      else { big = L('امشي', 'Walk') + ' ' + Math.ceil((45000 - w) / 1000); sub = L('مرحلة ', 'Stage ') + s + L(' خلصت', ' done'); f = (w - 30000) / 15000; }
    } else {
      let j = 0; while (j < sh.length - 1 && sh[j].te <= now) j++;
      const s = sh[j];
      setT('tt-sh', String(j + 1)); setT('tt-dist', j * 40 + L(' م', ' m')); setT('tt-sp', s.sp + L(' كم/س', ' km/h'));
      const left = now >= s.ts ? s.te - now : s.ts - now; setT('tt-left', mmss(Math.ceil(Math.max(0, left) / 1000))); setRing(left / (now >= s.ts ? s.te - s.ts : sched.rest));
      setT('tt-phase', now >= s.ts ? L('حتى الصافرة', 'to the beep') : L('راحة', 'rest'));
      if (now >= s.ts) { big = s.sp + ' km/h'; sub = L('شوط ', 'Shuttle ') + (j + 1) + ' · ' + j * 40 + L(' م خلصت', ' m done'); f = (now - s.ts) / (s.te - s.ts); }
      else { big = L('راحة ', 'Rest ') + Math.ceil((s.ts - now) / 1000); sub = L('شوط ', 'Next shuttle ') + (j + 1) + ' · ' + j * 40 + L(' م خلصت', ' m done'); f = 1 - (s.ts - now) / sched.rest; }
    }
    setT('tt-big', big); setT('tt-sub', sub); const bar = el('tt-bar'); if (bar) bar.style.width = Math.round(Math.min(1, Math.max(0, f)) * 100) + '%';
    setT('tt-mini', L('وقت الاختبار ', 'Elapsed ') + mmss(now / 1000));
  }
  const vo2Yo = (k, dist) => (dist > 0 ? Math.round((k === 'yoyo2' ? dist * 0.0136 + 45.3 : dist * 0.0084 + 36.4) * 10) / 10 : 0);
  function vo2Ift(v, p) { if (!v || !p || !(p.a >= 8 && p.a <= 90 && p.w > 0)) return 0; return Math.round((28.3 - 2.15 * p.g - 0.741 * p.a - 0.0357 * p.w + 0.0586 * p.a * v + 1.03 * v) * 10) / 10; }
  function finishShuttle() {
    if (!sched) return; const now = Date.now() - t0; const k = sched.k; const n = sched.sh.filter((s) => s.te <= now).length; stopAll(); S.phase = 'result';
    if (k === 'ift') {
      const v = n ? sched.sh[n - 1].sp : 0, x = vo2Ift(v, S.prof);
      S.res = { line: v ? L('سرعتك النهائية VIFT ', 'Final speed VIFT ') + v + ' km/h (' + L('مرحلة ', 'stage ') + n + ')' : L('ما خلصتش مرحلة', 'No stage completed'), x: x, entry: v ? { k: k, v: v, x: x } : null };
    } else {
      const dist = n * 40, sp = n ? sched.sh[n - 1].sp : 0, x = vo2Yo(k, dist);
      S.res = { line: n ? L('خلصت ', 'Completed ') + n + L(' شوط · ', ' shuttles · ') + dist + L(' متر · آخر سرعة ', ' m · last speed ') + sp + ' km/h' : L('ما خلصتش شوط', 'No shuttle completed'), x: x, n: n, dist: dist, sp: sp, entry: n ? { k: k, v: dist, x: x, sp: sp } : null };
    }
    c.draw();
  }

  /* ---------- Harvard step test + cadence push-ups (approved screens 101, 102) ---------- */
  function startStep(secs) {
    lockOn(); S.phase = 'run'; S.begin = Date.now() + 5000; c.draw();
    beginCountdownTo(S.begin, () => {
      c.tone(1000, 300); c.buzz(80); const st = Date.now(); S.st = st; let beat = 0;
      iv = setInterval(() => {
        const t1 = Date.now() - st; const n = Math.floor(t1 / 2000);
        if (n > beat && t1 < secs * 1000) { beat = n; c.tone(880, 140); }
        setT('tt-left', mmss(Math.ceil(Math.max(0, secs * 1000 - t1) / 1000))); setRing(1 - t1 / (secs * 1000));
        if (t1 >= secs * 1000) { c.tone(660, 140); c.tone(880, 140, 0.16); c.tone(1100, 380, 0.32); c.buzz([200, 100, 300]); finishStep(); }
      }, 100);
    });
  }
  function finishStep() {
    const t = byK(S.k) || { secs: 300 }; const dur = Math.min(t.secs, Math.round((Date.now() - S.st) / 1000)); stopAll();
    if (dur < 10) { S.phase = 'ready'; c.draw(); return; }
    S.dur = dur; S.phase = 'pulse'; c.draw();
  }
  const stepClass = (v) => (v >= 90 ? L('ممتاز', 'Excellent') : v >= 80 ? L('جيد', 'Good') : v >= 65 ? L('فوق المتوسط', 'High average') : v >= 55 ? L('أقل من المتوسط', 'Low average') : L('ضعيف', 'Poor'));
  function startCadence() {
    lockOn(); S.phase = 'run'; S.begin = Date.now() + 5000; c.draw();
    beginCountdownTo(S.begin, () => {
      c.tone(1000, 300); c.buzz(80); const st = Date.now(); let beat = 0; S.n = 0;
      iv = setInterval(() => {
        const t1 = Date.now() - st; const n = Math.floor(t1 / 3000);
        if (n > beat) { beat = n; S.n = n; c.tone(900, 180); c.buzz(40); }
        setT('tt-n', String(n)); setRing((t1 % 3000) / 3000);
      }, 100);
    });
  }
  function finishCadence() {
    const n = S.n || 0; stopAll(); S.phase = 'result';
    S.res = { n: n, entry: n ? { k: 'pushcad', v: n } : null };
    c.draw();
  }

  /* ---------- generic countdown / stopwatch ---------- */
  function startCountdown(secs, opt) {
    lockOn(); S.phase = 'run'; S.mode = 'down'; S.begin = Date.now() + 5000; c.draw();
    beginCountdownTo(S.begin, () => {
      c.tone(1000, 300); c.buzz(80); const end = Date.now() + secs * 1000; S.end = end; let lastMin = -1;
      iv = setInterval(() => {
        const left = Math.ceil((end - Date.now()) / 1000);
        setT('tt-big', mmss(left)); const bar = el('tt-bar'); if (bar) bar.style.width = Math.round(100 * (1 - Math.max(0, left) / secs)) + '%';
        if (opt && opt.minuteBeep && left > 0 && left % 60 === 0 && left !== lastMin) { lastMin = left; c.tone(700, 160); c.speak(L('باقي ', '') + (left / 60) + L(' دقيقة', ' min left')); }
        if (left <= 3 && left > 0 && S._l3 !== left) { S._l3 = left; c.tone(660, 90); }
        if (left <= 0) { stopAll(); c.tone(660, 140); c.tone(880, 140, 0.16); c.tone(1100, 380, 0.32); c.buzz([200, 100, 300]); S.phase = 'enter'; c.draw(); }
      }, 200);
    });
  }
  function startWatch(dec) {
    lockOn(); S.phase = 'run'; S.mode = 'up'; S.begin = Date.now() + 5000; c.draw();
    beginCountdownTo(S.begin, () => { c.tone(1000, 300); c.buzz(80); const st = Date.now(); S.st = st; iv = setInterval(() => { const sec = (Date.now() - st) / 1000; setT('tt-big', dec ? sec.toFixed(1) : mmss(sec)); }, dec ? 50 : 200); });
  }
  function stopWatch() {
    const t = byK(S.k) || {}; const ms = S.st ? Date.now() - S.st : 0; const dec = t.dec || 0; stopAll();
    const sec = dec ? Math.round(ms / (dec === 2 ? 10 : 100)) / (dec === 2 ? 100 : 10) : Math.round(ms / 1000);
    showTimed(t, sec);
  }
  function showTimed(t, sec) {
    S.phase = 'result'; const x = t.vo2 === 'run' ? vo2Run(sec) : 0;
    S.res = { line: L('زمنك ', 'Your time ') + fv(t, sec), x: x, entry: Object.assign({ k: t.k, v: sec }, x ? { x: x } : {}) };
    c.draw();
  }
  const parseTime = (str) => { str = String(str || '').trim().replace(',', '.'); if (!str) return NaN; if (str.indexOf(':') >= 0) { const p = str.split(':'); return Number(p[0]) * 60 + Number(p[1]); } return Number(str); };

  /* ---------- rating (indicative; needs sex + age in the profile) ---------- */
  function rate(e) {
    const pr = c.plus().profile || {}; const sx = pr.sex === 'f' ? 'f' : (pr.sex === 'm' ? 'm' : ''); const age = Number(pr.age);
    if (!sx || !(age > 0)) return '';
    const pick = (tbl, labels, val) => { let i = 0; tbl.forEach((b, j) => { if (val >= b) i = j + 1; }); return L(labels[i][0], labels[i][1]); };
    const vo2 = e.k === 'rock' ? e.v : e.x;
    if (vo2 > 0 && age >= 20 && age < 80) return L('تصنيف VO2max: ', 'VO2max rating: ') + pick(VO2_NORMS[sx][Math.min(5, Math.floor((age - 20) / 10))], VO2_LABELS, vo2);
    if (e.k === 'pushups' && age >= 17) { const band = age < 20 ? 0 : (age >= 60 ? 5 : Math.floor(age / 10) - 1); return L('تصنيف الضغط: ', 'Push-up rating: ') + pick(PUSH_NORMS[sx][band], PUSH_LABELS, e.v); }
    return '';
  }

  /* ---------- formatting & history ---------- */
  function fv(t, v) {
    const u = t.u;
    if (u === 's') return mmss(v);
    if (u === 'idx') return L('مؤشر ', 'Index ') + v;
    if (u === 'sec') return v + ' s';
    if (u === 'rep') return v + L(' عدّة', ' reps');
    if (u === 'm') return v + L(' م', ' m');
    if (u === 'kg') return v + ' kg';
    if (u === 'cm') return v + ' cm';
    if (u === 'kmh') return v + ' km/h';
    if (t.unit !== undefined) return v + (t.unit ? ' ' + t.unit : '');
    return String(v);
  }
  function fmt(e) {
    const t = byK(e.k) || { u: '' };
    if (e.k === 'beep') return L('مستوى ', 'Level ') + e.lv + '.' + e.sh + (e.x ? ' · VO2max ≈ ' + e.x : '') + (e.inc ? L(' · غير مكتمل', ' · incomplete') : '');
    if (e.k === 'css') return mmss(e.v) + L(' / 100 م', ' /100 m');
    if (e.k === 'rock') return 'VO2max ≈ ' + e.v;
    return fv(t, e.v) + (e.x ? ' · VO2max ≈ ' + e.x : '');
  }
  function histHtml() {
    const h = hist(); if (!h.length) return '';
    let o = '<div class="ap-sec"><b>' + esc(L('نتايجي السابقة', 'My results')) + '</b></div>';
    allTests().forEach((t) => {
      const rows = h.filter((e) => e.k === t.k); if (!rows.length) return;
      o += '<div class="ap-card"><b>' + esc(L(t.ar, t.en)) + '</b>';
      rows.slice(0, 6).forEach((e, i) => {
        const prev = rows[i + 1]; let d = '';
        if (prev && typeof e.v === 'number' && typeof prev.v === 'number' && e.v !== prev.v) { const better = t.hi ? e.v > prev.v : e.v < prev.v; d = ' <span style="color:' + (better ? 'var(--adam-green)' : '#f59e0b') + '">' + (better ? '▲' : '▼') + '</span>'; }
        o += '<div class="ap-row" style="margin-top:6px"><span class="mu">' + esc(e.d) + '</span><span>' + esc(fmt(e)) + d + (i === 0 && rate(e) ? '<br><small class="mu">' + esc(rate(e)) + '</small>' : '') + '</span><button type="button" class="ap-btn small ghost danger" data-tdel="' + esc(e.d + '|' + e.k + '|' + e.v) + '">×</button></div>';
      });
      o += '</div>';
    });
    return o;
  }

  /* ---------- views ---------- */
  function live(extra) {
    return '<div class="ap-card" style="text-align:center"><div id="tt-big" style="font-size:64px;font-weight:800;line-height:1.1;margin:6px 0">…</div><div id="tt-sub" class="mu" style="min-height:22px"></div>' +
      '<div style="height:10px;border-radius:6px;background:rgba(255,255,255,.1);margin:12px 0;overflow:hidden"><div id="tt-bar" style="height:100%;width:0;background:var(--adam-green)"></div></div><div id="tt-mini" class="mu"></div>' + (extra || '') + '</div>';
  }
  const p = (txt) => '<p class="ap-p">' + esc(txt) + '</p>';
  const inp = (id, label, val, w, step) => '<label class="ap-p ap-tnum" style="display:block;margin:6px 0">' + esc(label) + ' <input id="' + id + '" type="number" inputmode="decimal" dir="ltr" step="' + (step || 'any') + '" value="' + esc(val === undefined ? '' : val) + '" style="width:' + (w > 100 ? 100 : (w || 100)) + '%;max-width:' + (w || 100) + 'px"></label>';
  /* صورة ADAM لكل اختبار: حسب الاختبار نفسه، وإلا حسب فئته */
  const TPIC = { aerobic: 'ad-sp-middle_dist', speed: 'ad-cat-speed', power: 'ad-cat-plyometrics', strength: 'ad-eq-pullupbar', flex: 'ad-cat-mobility', swim: 'ad-sp-water_polo', mil: 'ad-cat-tactical', calc: 'ad-cat-testing',
    beep: 'ad-sp-sprint', walk6: 'ad-sp-walking', rock: 'ad-sp-walking', slj: 'ad-sp-long_jump', grip: 'ad-eq-dumbbell', row2k: 'ad-eq-rower', pushups: 'ad-eq-bodyonly', plank: 'ad-cat-core', situps: 'ad-cat-core', sitreach: 'ad-sec-flexibility' };
  const tpic = (x) => '<img class="ap-tpic" src="adam-images/' + (TPIC[x.k] || TPIC[x.cat] || 'ad-cat-testing') + '.jpg" alt="" aria-hidden="true" loading="lazy" decoding="async">';
  /* الشبكة المصوّرة (شاشتي 86 و87) */
  const GRID = [['pushups2', 'pushups', 'اختبار الضغط', 'Push-up test', 'strength'], ['situps', 'situps', 'اختبار البطن', 'Sit-up test', 'strength'], ['vjump', 'vjump', 'القفز العمودي', 'Vertical jump', 'power'],
    ['sitreach', 'sitreach', 'الجلوس والمد', 'Sit and reach', 'flex'], ['shuttle', 'shuttle', 'جري المكوك 4×10 م', '4×10 m shuttle', 'speed'], ['plank', 'plank', 'اختبار البلانك', 'Plank test', 'strength'],
    ['beep', 'beep', 'اختبار البيب', 'Beep test', 'aerobic'], ['yoyo1', 'yoyo1', 'يو-يو 1', 'Yo-Yo 1', 'aerobic'], ['', 'mil', 'اللياقة العسكرية', 'Military fitness', 'mil']];
  function gridHtml() {
    const list = GRID.filter((g) => UI.cat === 'all' || g[4] === UI.cat);
    if (!list.length) return '';
    return '<div class="ap-tgrid">' + list.map((g) => {
      const t = g[0] ? byK(g[0]) : null;
      const last = t ? hist().filter((e) => e.k === t.k).slice(-1)[0] : null;
      const value = last ? fmt(last) : '';
      return '<button type="button"' + (t ? ' data-tpick="' + t.k + '"' : ' data-tcat="mil"') + '><img data-art="tst-g-' + g[1] + '" src="assets/c/tst-g-' + g[1] + '.webp" alt="" aria-hidden="true"><b>' + esc(L(g[2], g[3])) + '</b><small>' + esc(value || '—') + '</small></button>';
    }).join('') + '</div>';
  }
  /* خطوات كل اختبار بصورها (88 إلى 93) */
  const s3 = (name, a, b, c3) => [a, b, c3].map((x, i) => ({ pic: 'tst-' + name + '-' + (i + 1), ar: x[0], ar2: x[1], en: x[2], en2: x[3] }));
  const GUIDE = {
    pushups2: { title: ['اختبار الضغط', 'Push-up test'], sub: ['قوة وتحمّل الصدر والذراعين', 'Chest and arm strength endurance'], dur: ['دقيقتان', '2 min'], need: ['سجادة', 'A mat'], how: ['أكبر عدد عدات صحيحة من غير توقف.', 'Most correct reps without stopping.'],
      steps: s3('push', ['وضع البداية', 'كفّان تحت الكتفين والجسم مستقيم', 'Start', 'Hands under shoulders, body straight'], ['النزول', 'انزل حتى يقترب صدرك من الأرض', 'Down', 'Lower until your chest nearly touches'], ['الصعود', 'ادفع حتى تفرد ذراعيك', 'Up', 'Push until your arms are straight']) },
    situps: { title: ['اختبار البطن (دقيقة)', 'Sit-up test (1 min)'], sub: ['تحمّل عضلات البطن', 'Abdominal endurance'], dur: ['60 ثانية', '60 s'], need: ['سجادة وساعة', 'Mat and timer'], how: ['عدد العدات الكاملة خلال دقيقة واحدة.', 'Full reps in one minute.'],
      steps: s3('situp', ['وضع البداية', 'ظهرك على الأرض وركبتاك مثنيتان', 'Start', 'Back on the floor, knees bent'], ['الرفع', 'ارفع جذعك نحو ركبتيك', 'Up', 'Lift your trunk to your knees'], ['اللمس', 'المس وانزل بتحكم', 'Touch', 'Touch and lower with control']) },
    vjump: { title: ['القفز العمودي', 'Vertical jump'], sub: ['القدرة العضلية للرجلين', 'Leg power'], dur: ['5 دقائق', '5 min'], need: ['حائط مدرّج', 'Marked wall'], how: ['الفرق بين ارتفاع يدك واقفًا وأعلى نقطة في القفزة.', 'Jump reach minus standing reach.'],
      steps: s3('vjump', ['قس وأنت واقف', 'ارفع ذراعك وحدد أعلى نقطة', 'Standing reach', 'Raise your arm and mark the top'], ['انزل بسرعة', 'اثنِ ركبتيك وذراعاك للخلف', 'Dip fast', 'Bend knees, arms back'], ['اقفز', 'المس أعلى نقطة تصل إليها', 'Jump', 'Touch the highest point you can']) },
    plank: { title: ['اختبار البلانك', 'Plank test'], sub: ['ثبات عضلات الجذع', 'Trunk stability'], dur: ['حتى التعب', 'To fatigue'], need: ['سجادة وساعة', 'Mat and timer'], how: ['الزمن بالثواني حتى ينزل الحوض أو يرتفع.', 'Seconds until the hips drop or rise.'], wide: true,
      steps: s3('plank', ['اسند على ساعديك', 'الكوع تحت الكتف', 'On your forearms', 'Elbow under shoulder'], ['شدّ جسمك', 'خط مستقيم من الرأس إلى الكعب', 'Brace', 'A straight line head to heel'], ['اثبت', 'تنفّس بهدوء ولا ترفع الحوض', 'Hold', 'Breathe calmly, hips level']) },
    sitreach: { title: ['الجلوس والمد', 'Sit and reach'], sub: ['مرونة أسفل الظهر وخلف الفخذ', 'Lower back and hamstring flexibility'], dur: ['3 دقائق', '3 min'], need: ['صندوق قياس', 'Sit-and-reach box'], how: ['أبعد مسافة تثبت عندها ثانيتين، من 3 محاولات.', 'Farthest point held for 2 s, best of 3.'],
      steps: s3('reach', ['وضع البداية', 'اجلس والرجلان مفرودتان', 'Start', 'Sit with straight legs'], ['المد', 'مد يديك للأمام ببطء', 'Reach', 'Reach forward slowly'], ['اثبت', 'ثانيتين عند أبعد نقطة', 'Hold', '2 seconds at the farthest point']) },
    beep: { title: ['استعد لاختبار البيب', 'Get ready for the beep test'], sub: ['اضبط الصوت قبل أن تبدأ.', 'Set the sound before you start.'],
      steps: s3('beep', ['استعد على الخط', 'خطان بينهما 20 مترًا', 'On the line', 'Two lines 20 m apart'], ['اجرِ مع الصافرة', 'صِل قبل الصافرة التالية', 'Run on the beep', 'Arrive before the next beep'], ['المس الخط وارجع', 'السرعة تزيد كل مستوى', 'Touch and turn', 'The speed rises each level']) },
    shuttle: { title: ['جري المكوك 4×10 م', '4×10 m shuttle'], sub: ['السرعة والرشاقة', 'Speed and agility'], dur: ['5 دقائق', '5 min'], need: ['قمعان', 'Two cones'], how: ['أقل زمن من محاولتين لأربع مرات ذهابًا وإيابًا.', 'Best of two tries over four lengths.'],
      steps: s3('shuttle', ['عند خط البداية', 'استعد خلف القمع', 'At the start', 'Ready behind the cone'], ['اجرِ', 'بأقصى سرعة إلى القمع الآخر', 'Run', 'Flat out to the other cone'], ['المس وارجع', '4 مرات من غير توقف', 'Touch and return', 'Four times without stopping']) }
  };
  function guideHtml(t) {
    const g = GUIDE[t.k];
    const last = hist().filter((e) => e.k === t.k).slice(-1)[0];
    const pic = (n) => '<img src="assets/c/' + n + '.webp" alt="" aria-hidden="true">';
    let h = '<div class="ap-guide"><h2>' + esc(L(g.title[0], g.title[1])) + '</h2><p class="mu">' + esc(L(g.sub[0], g.sub[1])) + '</p>';
    if (g.wide) h += '<div class="ap-gwide">' + pic(g.steps[0].pic) + '</div>';
    h += g.steps.map((x, i) => '<div class="ap-gstep' + (g.wide ? ' line' : '') + '">' + (g.wide ? '' : pic(x.pic)) + '<div><b><i>' + (i + 1) + '</i>' + esc(L(x.ar, x.en)) + '</b><span>' + esc(L(x.ar2, x.en2)) + '</span></div></div>').join('');
    if (t.type === 'beep') {
      const pr = c.plus().profile || {};
      h += '<div class="ap-gsound"><span><b>' + esc(L('فحص الصوت', 'Sound check')) + '</b><small>' + esc(L('ارفع صوت الموبايل ثم جرّب الصافرة', 'Turn your volume up, then try the beep')) + '</small></span><button type="button" id="tt-sound">' + esc(L('جرّب', 'Try')) + '</button></div>';
      h += inp('tt-age', L('سنك', 'Your age'), pr.age || 28, 80, 1) + '<div class="ap-actions"><button type="button" class="ap-btn" id="tt-start">' + esc(L('ابدأ الاختبار', 'Start the test')) + '</button></div>';
      return h + '<button type="button" class="ap-gback" id="tt-back">' + esc(L('كل الاختبارات', 'All tests')) + '</button></div>';
    }
    h += '<div class="ap-gstats"><div><b class="hi">' + esc(L(g.dur[0], g.dur[1])) + '</b><span>' + esc(L('المدة', 'Time')) + '</span></div><div><b>' + esc(L(g.need[0], g.need[1])) + '</b><span>' + esc(L('تحتاج', 'You need')) + '</span></div><div><b>' + esc(last ? fmt(last) : '—') + '</b><span>' + esc(L('آخر نتيجة', 'Last result')) + '</span></div></div>';
    h += '<div class="ap-ghow"><b>' + esc(L('كيف تُحسب', 'How it is scored')) + '</b><span>' + esc(L(g.how[0], g.how[1])) + '</span></div>';
    const snd = t.type === 'val' ? [L('الصوت: الاختبار بلا إيقاع', 'Sound: no pacing in this test'), L('جرّب صوت التنبيه قبل البدء', 'Try the alert sound before you start')]
      : (t.type === 'watch' ? [L('الصوت: صافرة البداية', 'Sound: start beep'), L('التوقيت يبدأ مع المؤقت', 'Timing starts with the timer')]
        : [L('الصوت: صافرة البداية والنهاية', 'Sound: start and end beeps'), L('عدّ تنازلي 5 ثوانٍ قبل البداية', '5-second countdown before the start')]);
    h += '<div class="ap-gsound"><img src="assets/v6/tabs/role-coach.webp" alt="" aria-hidden="true"><span><b>' + esc(snd[0]) + '</b><small>' + esc(snd[1]) + '</small></span><button type="button" id="tt-sound">' + esc(L('جرّب', 'Try')) + '</button></div>';
    if (t.type === 'val') h += inp('tt-valman', fvUnit(t), '', 120) + '<div class="ap-actions"><button type="button" class="ap-btn" id="tt-valsave">' + esc(L('سجّل نتيجتك', 'Log your result')) + '</button></div>';
    else h += '<div class="ap-actions"><button type="button" class="ap-btn ghost" id="tt-start">' + esc(L('ابدأ المؤقت', 'Start the timer')) + '</button><button type="button" class="ap-btn" id="tt-log">' + esc(L('سجّل نتيجتك', 'Log your result')) + '</button></div>';
    return h + '<button type="button" class="ap-gback" id="tt-back">' + esc(L('كل الاختبارات', 'All tests')) + '</button></div>';
  }
  function menuHtml() {
    let h = '<div class="ap-guide ap-thead"><h2>' + esc(L('اختبارات اللياقة', 'Fitness tests')) + '</h2><p>' + esc(L('كل اختبار بصورته. اضغط لترى الخطوات.', 'Each test has its picture. Tap to see the steps.')) + '</p></div>';
    h += '<div class="ap-chips">' + TEST_CATS.concat([['custom', 'اختباراتي', 'My tests']]).map((x) => '<button type="button" class="' + (x[0] === UI.cat ? 'on' : '') + '" data-tcat="' + x[0] + '">' + esc(L(x[1], x[2])) + '</button>').join('') + '</div>';
    h += gridHtml();
    if (UI.cat === 'mil' || UI.cat === 'all') {
      h += '<div class="ap-sec"><b>' + esc(L('بطاريات عسكرية وشرطية', 'Military & police batteries')) + '</b></div>';
      BATTERIES.forEach((b) => {
        h += '<div class="ap-card ap-test"><img class="ap-tpic" src="adam-images/ad-cat-tactical.jpg" alt="" aria-hidden="true" loading="lazy" decoding="async"><b>' + esc(L(b.ar, b.en)) + '</b>' + p(L(b.ar2, b.en2)) + '<div class="ap-chips">' + b.ev.map((k, i) => { const t = byK(k); return '<button type="button" data-tpick="' + k + '">' + (i + 1) + '. ' + esc(L(t.ar, t.en)) + '</button>'; }).join('') + '</div></div>';
      });
      h += '<div class="ap-note">' + esc(L('تُسجَّل الأحداث هنا لكل اختبار على حدة. لا توجد جداول درجات، لأن المعايير تختلف حسب الجهة والسن والنوع وتتغير؛ راجع المعيار الرسمي الحالي لجهتك.', 'Each event is logged on its own. There are no scoring tables on purpose: standards differ by institution, age and sex and change over time, so check your institution\'s current official standard.')) + '</div>';
    }
    if (UI.cat === 'custom') {
      h += '<div class="ap-card"><b>' + esc(L('أنشئ اختبارك الخاص', 'Create your own test')) + '</b>' + p(L('اكتب اسم الاختبار والوحدة (مثلاً: ثانية، كجم، سم، عدّة) وحدد هل الأفضل هو الأكبر أم الأصغر. بعدها تسجّل نتائجه وتقارنها.', 'Name your test, give a unit (e.g. s, kg, cm, reps) and say whether higher or lower is better. Then log and compare results.')) +
        '<input id="tt-cname" type="text" maxlength="40" placeholder="' + esc(L('اسم الاختبار', 'Test name')) + '" style="width:90%;margin:4px 0"><br><input id="tt-cunit" type="text" maxlength="12" placeholder="' + esc(L('الوحدة', 'Unit')) + '" style="width:110px"> ' +
        '<select id="tt-chi"><option value="1">' + esc(L('الأكبر أفضل', 'Higher is better')) + '</option><option value="0">' + esc(L('الأصغر أفضل (زمن)', 'Lower is better (time)')) + '</option></select>' +
        '<div class="ap-actions"><button type="button" class="ap-btn" id="tt-cadd">' + esc(L('أضف الاختبار', 'Add test')) + '</button></div></div>';
      if (!customs().length) h += '<div class="ap-note">' + esc(L('لا توجد لديك اختبارات مخصصة بعد.', 'No custom tests yet.')) + '</div>';
    }
    allTests().filter((x) => UI.cat === 'all' ? true : x.cat === UI.cat).forEach((x) => {
      h += '<div class="ap-card ap-test">' + tpic(x) + '<b>' + esc(L(x.ar, x.en)) + '</b>' + p(L(x.ar2, x.en2)) + '<div class="ap-actions"><button type="button" class="ap-btn small" data-tpick="' + x.k + '">' + esc(L('جهّز', 'Set up')) + '</button>' + (x.custom ? '<button type="button" class="ap-btn small ghost danger" data-cdel="' + esc(x.k) + '">' + esc(L('امسح', 'Delete')) + '</button>' : '') + '</div></div>';
    });
    h += '<div class="ap-note">' + esc(L('النتائج تقديرية بمعادلات منشورة، وليست تقييمًا طبيًا. إذا كان لديك مرض في القلب أو ارتفاع في الضغط أو إصابة، فاستشر طبيبك قبل أي اختبار بمجهود أقصى.', 'Results are estimates from published formulas, not a medical assessment. If you have a heart, blood-pressure or injury issue, ask your doctor before a maximal-effort test.')) + '</div><div class="ap-note">' + esc(L('تصنيفات VO2max من جداول Cooper Institute (20-79 سنة)، وتصنيف الضغط من جدول منشور مبني على ACSM. تُحسب من النوع والسن في ملفك الشخصي، وهي إرشادية فقط.', 'VO2max ratings use Cooper Institute norms (ages 20-79); push-up ratings use a published ACSM-based table. They use the sex and age in your profile and are indicative only.')) + '</div>';
    return h + histHtml();
  }
  function readyHtml(t) {
    const pr = c.plus().profile || {};
    let h = '<button type="button" class="ap-back" id="tt-back">' + esc(L('رجوع', 'Back')) + '</button><div class="ap-sec"><b>' + esc(L(t.ar, t.en)) + '</b></div><div class="ap-card">' + p(L(t.ar2, t.en2));
    let go = true;
    if (t.type === 'beep') h += p(L('ضع علامتين بينهما 20 مترًا. عند سماع الصافرة اجرِ إلى الخط الآخر، ومع كل صافرة بعدها اصل إلى الخط قبلها أو معها. إذا فاتك الخط مرتين متتاليتين فتوقف واضغط "وقفت".', 'Mark two lines 20 m apart. On each beep be at the opposite line. When you miss it twice in a row, stop and tap "I stopped".')) + inp('tt-age', L('سنك', 'Your age'), pr.age || 28, 80, 1);
    else if (t.type === 'yoyo1' || t.type === 'yoyo2') h += p(L('ضع علامتين بينهما 20 مترًا، وخط راحة على بعد 5 أمتار خلف خط البداية. اجرِ 20 م وعُد (40 م) مع الصافرات، ثم امشِ أو هرول 10 ثوانٍ في منطقة الراحة. إذا فاتك الخط مرتين فتوقف واضغط "وقفت" (لا يُحتسب الشوط الذي توقفت فيه).', 'Mark two lines 20 m apart plus a recovery line 5 m behind the start. Run 20 m and back (40 m) on the beeps, then walk/jog 10 s in the recovery zone. If you miss the line twice, stop and tap "I stopped" (the shuttle you stopped in does not count).'));
    else if (t.type === 'ift') h += p(L('ضع علامتين بينهما 40 مترًا. اجرِ ذهابًا وإيابًا مع الصافرات مدة 30 ثانية (صافرة عند كل عبور) ثم امشِ 15 ثانية، وتزيد السرعة في كل مرحلة. عندما لا تستطيع اللحاق فتوقف واضغط "وقفت". النتيجة هي سرعة آخر مرحلة أكملتها.', 'Mark two lines 40 m apart. Shuttle on the beeps for 30 s (a beep at each crossing), then walk 15 s; speed rises each stage. When you can\'t keep up, tap "I stopped". Result = speed of the last stage you completed.')) + inp('tt-age', L('سنك (لتقدير VO2max)', 'Age (for the VO2max estimate)'), pr.age || 28, 80, 1) + inp('tt-wt', L('وزنك كجم (اختياري)', 'Weight in kg (optional)'), '', 80) + '<label class="ap-p">' + esc(L('النوع', 'Sex')) + ' <select id="tt-sex"><option value="1">' + esc(L('رجل', 'Male')) + '</option><option value="2">' + esc(L('سيدة', 'Female')) + '</option></select></label>';
    else if (t.type === 'count') h += p(L('عدّ تنازلي 5 ثوانٍ، وبعدها ' + mmss(t.secs) + ' وتنتهي بصافرة. بعدها سجّل العدد.', 'A 5-second countdown, then ' + mmss(t.secs) + ' ending with a beep. Then enter your count.'));
    else if (t.type === 'dist') h += p(L('تحتاج إلى مضمار أو مكان تقيس فيه المسافة. يطلق المؤقت صافرة كل دقيقة وعند النهاية.', 'You need a track or a way to measure distance. The timer announces each minute and the end.'));
    else if (t.type === 'watch') h += '<hr style="opacity:.2"><p class="ap-p mu">' + esc(L('أو إن وقّت بساعة أخرى، فاكتب الزمن (دقيقة:ثانية أو ثوانٍ):', 'Or if you timed it elsewhere, enter the time (mm:ss or seconds):')) + '</p><input id="tt-man" type="text" inputmode="decimal" placeholder="' + (t.u === 's' ? '12:30' : '12.5') + '" style="width:110px"> <button type="button" class="ap-btn small ghost" id="tt-mansave">' + esc(L('احفظ الزمن', 'Save time')) + '</button>';
    else if (t.type === 'val') { go = false; h += inp('tt-valman', fvUnit(t), '', 120) + '<div class="ap-actions"><button type="button" class="ap-btn" id="tt-valsave">' + esc(L('احفظ', 'Save')) + '</button></div>'; }
    else if (t.type === 'calc') { go = false; h += t.inputs.map((q) => inp('tt-in-' + q[0], L(q[1], q[2]), (t.k === 'rock' && q[0] === 'a' && pr.age) ? pr.age : q[3], 100)).join('') + '<div class="ap-actions"><button type="button" class="ap-btn" id="tt-calc">' + esc(L('احسب', 'Calculate')) + '</button></div>'; }
    if (go) h += '<div class="ap-actions"><button type="button" class="ap-btn" id="tt-start">' + esc(L('ابدأ', 'Start')) + '</button></div>';
    return h + '</div>';
  }
  const fvUnit = (t) => ({ cm: L('الرقم بالسنتيمتر', 'Value in cm'), kg: L('الوزن بالكيلو', 'Weight in kg'), m: L('المسافة بالمتر', 'Distance in metres'), rep: L('العدد', 'Count') }[t.u] || L('النتيجة', 'Result'));
  /* ---------- approved screens 95-102 ---------- */
  const SPK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9H3z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const head = (title, sub) => '<div class="ap-guide ap-trun"><h2>' + esc(title) + '</h2>' + (sub ? '<p>' + esc(sub) + '</p>' : '');
  const tphoto = (n, cls) => '<img class="ap-tphoto' + (cls ? ' ' + cls : '') + '" src="assets/c/' + n + '.webp" alt="" aria-hidden="true">';
  const stats = (list) => '<div class="ap-tstats">' + list.map((x) => '<div><b' + (x[2] ? ' class="hi"' : '') + (x[3] ? ' id="' + x[3] + '"' : '') + '>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></div>').join('') + '</div>';
  const nextLevel = (lv) => L('المرحلة ' + (lv + 1) + ' بعد قليل: نغمتان', 'Level ' + (lv + 1) + ' is next: two tones');
  const srow = (text, label, play) => (play ? '<button type="button" class="ap-srow" data-play="' + play + '">' : '<div class="ap-srow">') + '<span>' + esc(text) + '</span><em>' + esc(label) + SPK + '</em>' + (play ? '</button>' : '</div>');
  const ring = (id, big, small, smallId, cls) => '<div class="ap-ring ' + (cls || '') + '"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54" class="bg"/><circle cx="60" cy="60" r="54" class="fg" id="tt-ring" stroke-dasharray="339.3" stroke-dashoffset="0"/></svg><div><b id="' + id + '" role="status">' + esc(big) + '</b>' + (small ? '<span' + (smallId ? ' id="' + smallId + '"' : '') + '>' + esc(small) + '</span>' : '') + '</div></div>';
  const backBtn = '<button type="button" class="ap-gback" id="tt-back" hidden>' + esc(L('رجوع', 'Back')) + '</button>';
  const bottom = (btns, two) => '<div class="ap-bottom' + (two ? ' two' : '') + '">' + btns + '</div>';
  const btn = (id, text, ghost) => '<button type="button" class="ap-btn' + (ghost ? ' ghost' : '') + '" id="' + id + '">' + esc(text) + '</button>';
  const volRow = () => '<label class="ap-vol"><span>' + esc(L('مستوى الصوت', 'Volume')) + '</span><input type="range" id="tt-vol" min="0" max="1" step="0.05" value="' + prefs().vol + '"></label>';
  const countRow = () => '<button type="button" class="ap-srow" data-count="1"><span>' + esc(L('عدّ صوتي: 3، 2، 1', 'Voice count: 3, 2, 1')) + '</span><em>' + esc(prefs().count ? L('صوت', 'On') : L('صامت', 'Off')) + SPK + '</em></button>';
  const today = () => new Date().toLocaleDateString(L('ar-EG-u-nu-latn', 'en-GB'), { weekday: 'long', day: 'numeric', month: 'long' }).replace('،', '');
  const isRun = (t) => ['beep', 'yoyo1', 'yoyo2', 'step', 'cadence'].indexOf(t.type) >= 0;
  function screenHtml(t) {
    const yoyo = t.type === 'yoyo1' || t.type === 'yoyo2';
    if (S.phase === 'run' && S.begin && Date.now() < S.begin) {
      const line = t.type === 'beep' || yoyo;
      return head(L('استعد', 'Get ready'), line ? L('قف خلف الخط. الصافرة بعد العد.', 'Stand behind the line. The whistle follows the count.') : L('الصافرة بعد العد.', 'The whistle follows the count.')) +
        tphoto('run-ready', 'square') + ring('tt-big', String(Math.max(1, Math.ceil((S.begin - Date.now()) / 1000))), '', '', 'small') + countRow() + backBtn + '</div>' + bottom(btn('tt-cancel', L('إلغاء', 'Cancel')));
    }
    if (t.type === 'beep' && S.phase === 'sound') {
      return head(L('جرّب الصوت', 'Check the sound'), L('قبل الاختبار: ارفع صوت الهاتف أو السماعة.', 'Before the test: turn up your phone or speaker.')) + tphoto('run-sound') +
        srow(L('صافرة البداية', 'Start whistle'), L('تشغيل', 'Play'), 'start') + srow(L('بيب المستوى', 'Level beep'), L('تشغيل', 'Play'), 'level') + srow(L('نغمتان: مستوى جديد', 'Two tones: new level'), L('تشغيل', 'Play'), 'two') + srow(L('عدّ صوتي', 'Voice count'), L('تشغيل', 'Play'), 'voice') +
        volRow() + backBtn + '</div>' + bottom(btn('tt-go', L('الصوت مسموع، ابدأ', 'I can hear it, start')));
    }
    if (S.phase === 'ready' && yoyo) {
      const y2 = t.type === 'yoyo2';
      return head(y2 ? L('اختبار يو-يو المستوى 2', 'Yo-Yo test, level 2') : L('اختبار يو-يو المستوى 1', 'Yo-Yo test, level 1'), L('20 مترًا ذهابًا وعودة، ثم راحة 10 ثوانٍ.', '20 m out and back, then 10 s rest.')) + tphoto('run-yoyo', 'wide') +
        stats([[YY[t.type].blocks[0][0] + L(' كم/س', ' km/h'), L('سرعة البداية', 'Start speed'), 1], [L('2 × 20 م', '2 × 20 m'), L('الشوط', 'Shuttle')], [L('10 ث', '10 s'), L('الراحة', 'Rest')]]) +
        srow(L('بيب البداية', 'Start beep'), L('ابدأ الجري', 'Run'), 'start') + srow(L('بيب عند 20 مترًا', 'Beep at 20 m'), L('استدر', 'Turn'), 'level') + srow(L('بيب النهاية', 'End beep'), L('ارتح 10 ثوانٍ', 'Rest 10 s'), 'two') + srow(L('تأخرت مرتين', 'Late twice'), L('ينتهي الاختبار', 'Test ends'), 'end') +
        '<p class="ap-note">' + esc(L('ضع خط راحة على بعد 5 أمتار خلف خط البداية.', 'Mark a recovery line 5 m behind the start.')) + '</p>' + backBtn + '</div>' + bottom(btn('tt-start', L('ابدأ الاختبار', 'Start the test')));
    }
    if (S.phase === 'ready' && t.type === 'step') {
      return head(L('اختبار هارفارد للخطوة', 'Harvard step test'), L('5 دقائق صعودًا ونزولًا على صندوق.', '5 minutes stepping up and down a box.')) + tphoto('run-harvard', 'wide') +
        stats([['30', L('صعدة في الدقيقة', 'steps a minute'), 1], [L('50 / 40 سم', '50 / 40 cm'), L('رجال / سيدات', 'men / women')], [L('5 د', '5 min'), L('المدة', 'Time')]]) +
        srow(L('نغمة كل ثانيتين: صعدة كاملة', 'A tone every 2 s: one full step'), L('إيقاع', 'Pace'), 'level') + srow(L('صافرة النهاية، ثم اجلس', 'End whistle, then sit'), L('صافرة', 'Whistle'), 'end') + srow(L('النبض: من 1:00 إلى 1:30', 'Pulse: 1:00 to 1:30'), L('تنبيه', 'Alert'), 'level') + srow(L('ثم من 2:00 ومن 3:00 لثلاثين ثانية', 'Then from 2:00 and 3:00, 30 s each'), L('تنبيه', 'Alert'), 'level') +
        backBtn + '</div>' + bottom(btn('tt-start', L('ابدأ الاختبار', 'Start the test')));
    }
    if ((S.phase === 'ready' || S.phase === 'run') && t.type === 'cadence') {
      const run = S.phase === 'run';
      return head(L('اختبار الضغط بالإيقاع', 'Cadence push-up test'), L('نغمة كل 3 ثوانٍ: 20 عدّة في الدقيقة.', 'A tone every 3 s: 20 reps a minute.')) + tphoto('run-push') + ring('tt-n', String(run ? S.n || 0 : 0), L('عدّة', 'reps')) +
        srow(L('النغمة التالية: انزل ثم اصعد', 'Next tone: down, then up'), L('كل 3 ث', 'every 3 s'), 'level') + srow(L('يتوقف عند خطأ الأداء الثاني', 'Stops at the second form fault'), 'FitnessGram') +
        backBtn + '</div>' + bottom(run ? btn('tt-stopcad', L('أنهِ الاختبار', 'End the test')) : btn('tt-start', L('ابدأ الاختبار', 'Start the test')));
    }
    if (S.phase === 'run' && t.type === 'beep') {
      return head(L('اختبار البيب جارٍ', 'Beep test running'), L('لا تغلق الشاشة.', 'Keep the screen open.')) + tphoto('run-beep') +
        stats([['1', L('المرحلة', 'Level'), 1, 'tt-lv'], ['1', L('الشوط', 'Shuttle'), 0, 'tt-sh'], [String(spd(1)) + L(' كم/س', ' km/h'), L('السرعة', 'Speed'), 0, 'tt-sp']]) +
        ring('tt-left', '0:00', L('حتى الصافرة', 'to the beep'), '', 'beep') + '<p class="ap-note ap-warn" id="tt-warn" role="status"></p>' +
        /* شاشة 99: تنبيه المرحلة التالية ومستوى الصوت */
        '<div class="ap-srow"><span id="tt-next">' + esc(nextLevel(1)) + '</span><em>' + SPK + '</em></div>' + volRow() + backBtn + '</div>' +
        bottom(btn('tt-miss', L('فاتني الخط', 'I missed the line')) + btn('tt-stopbeep', L('أوقف الاختبار', 'Stop the test'), true), true);
    }
    if (S.phase === 'run' && yoyo) {
      return head(L('اختبار يو-يو جارٍ', 'Yo-Yo test running'), L('لا تغلق الشاشة.', 'Keep the screen open.')) + tphoto('run-yoyo', 'wide') +
        stats([['1', L('الشوط', 'Shuttle'), 1, 'tt-sh'], ['0' + L(' م', ' m'), L('المسافة', 'Distance'), 0, 'tt-dist'], [YY[t.type].blocks[0][0] + L(' كم/س', ' km/h'), L('السرعة', 'Speed'), 0, 'tt-sp']]) +
        ring('tt-left', '0:00', L('حتى الصافرة', 'to the beep'), 'tt-phase') + backBtn + '</div>' + bottom(btn('tt-stopbeep', L('توقفت', 'I stopped')));
    }
    if (S.phase === 'run' && t.type === 'step') {
      return head(L('اختبار هارفارد جارٍ', 'Step test running'), L('لا تغلق الشاشة.', 'Keep the screen open.')) + tphoto('run-harvard', 'wide') + ring('tt-left', mmss(t.secs), L('باقي', 'left')) +
        srow(L('نغمة كل ثانيتين: صعدة كاملة', 'A tone every 2 s: one full step'), L('إيقاع', 'Pace'), 'level') + backBtn + '</div>' + bottom(btn('tt-stoph', L('أوقف الاختبار', 'Stop the test')));
    }
    if (S.phase === 'pulse') {
      const f = (id, label) => '<label class="ap-field"><small>' + esc(label) + '</small><input id="' + id + '" type="number" inputmode="numeric" min="0" max="150"></label>';
      return head(L('احسب النبض', 'Count your pulse'), L('اجلس، وعدّ نبضك 30 ثانية في كل فترة.', 'Sit, and count your pulse for 30 s in each window.')) +
        '<div class="ap-fields three">' + f('tt-p1', '1:00 - 1:30') + f('tt-p2', '2:00 - 2:30') + f('tt-p3', '3:00 - 3:30') + '</div>' + backBtn + '</div>' + bottom(btn('tt-pulse', L('احسب النتيجة', 'Calculate')));
    }
    if (S.phase === 'result' && (isRun(t))) {
      const r = S.res || {}; if (r.entry && r.rating === undefined) r.rating = rate(r.entry);
      const prev = hist().filter((e) => e.k === t.k)[0];
      const title = t.type === 'beep' ? L('نتيجة اختبار البيب', 'Beep test result') : yoyo ? L('نتيجة اختبار يو-يو', 'Yo-Yo test result') : t.type === 'step' ? L('نتيجة اختبار هارفارد', 'Step test result') : L('نتيجة اختبار الضغط', 'Push-up result');
      let body = head(title, today());
      if (t.type === 'beep') {
        body += tphoto('run-done') + stats([[String(r.lv || 0), L('المرحلة', 'Level'), 1], [String(r.sh || 0), L('الشوط', 'Shuttle')], [(r.lv ? spd(r.lv) : 0) + L(' كم/س', ' km/h'), L('آخر سرعة', 'Last speed')]]) +
          '<div class="ap-tbox"><div><small>' + esc(L('الحالة', 'Status')) + '</small><b id="tt-state">' + esc(r.inc ? L('غير مكتمل', 'Incomplete') : L('مكتمل', 'Complete')) + '</b></div><div><small>' + esc(L('آخر مرة', 'Last time')) + '</small><b>' + esc(prev ? L('مستوى ', 'Level ') + prev.lv : '—') + '</b></div></div>' +
          '<div class="ap-ghow"><span>' + esc(L('إذا أوقفته قبل النهاية يُحفظ «غير مكتمل». النتيجة تُحسب حسب بروتوكول الاختبار.', 'If you stop it early it is saved as incomplete. The score follows the test protocol.')) + (r.x ? '<br>' + esc(L('تقدير VO2max ≈ ', 'Estimated VO2max ≈ ') + r.x + ' ml/kg/min') : '') + (r.rating ? '<br>' + esc(r.rating) : '') + '</span></div>';
      } else if (yoyo) {
        body += tphoto('run-yoyo', 'wide') + stats([[String(r.n || 0), L('الأشواط', 'Shuttles'), 1], [(r.dist || 0) + L(' م', ' m'), L('المسافة', 'Distance')], [(r.sp || 0) + L(' كم/س', ' km/h'), L('آخر سرعة', 'Last speed')]]) +
          (r.x ? '<div class="ap-ghow"><span>' + esc(L('تقدير VO2max ≈ ', 'Estimated VO2max ≈ ') + r.x + ' ml/kg/min') + (r.rating ? '<br>' + esc(r.rating) : '') + '</span></div>' : '');
      } else if (t.type === 'step') {
        body += tphoto('run-harvard', 'wide') + stats([[String(r.v || 0), L('المؤشر', 'Index'), 1], [mmss(S.dur || 0), L('المدة', 'Time')], [String(r.sum || 0), L('مجموع النبض', 'Pulse total')]]) +
          '<div class="ap-ghow"><b>' + esc(stepClass(r.v || 0)) + '</b><span>' + esc(L('المؤشر = المدة بالثواني × 100 ÷ (2 × مجموع النبض).', 'Index = seconds × 100 ÷ (2 × pulse total).')) + '</span></div>';
      } else {
        body += tphoto('run-push') + '<label class="ap-field"><small>' + esc(L('عدد العدات الصحيحة', 'Correct reps')) + '</small><input id="tt-reps" type="number" inputmode="numeric" min="0" value="' + (r.n || 0) + '"></label>';
      }
      return body + (r.entry ? '<div style="text-align:center">' + '<button type="button" class="ap-link" id="tt-cancel">' + esc(L('من غير حفظ', 'Discard')) + '</button></div>' : '') + backBtn + '</div>' +
        bottom(r.entry ? btn('tt-save', L('احفظ في سجل الاختبارات', 'Save to my test record')) : btn('tt-cancel', L('رجوع للاختبارات', 'Back to tests')));
    }
    return '';
  }
  function viewTests(body) {
    const t = byK(S.k);
    let h = '';
    const scr = t && S.phase !== 'menu' ? screenHtml(t) : '';
    if (!t || S.phase === 'menu') h = menuHtml();
    else if (scr) h = scr;
    else if (S.phase === 'ready') h = GUIDE[t.k] ? guideHtml(t) : readyHtml(t);
    else if (S.phase === 'run') {
      const stoppable = t.type === 'beep' || t.type === 'yoyo1' || t.type === 'yoyo2' || t.type === 'ift';
      h += '<div class="ap-sec"><b>' + esc(L(t.ar, t.en)) + '</b></div>' + live('<div class="ap-actions" style="justify-content:center">' + (t.type === 'beep' ? '<button type="button" class="ap-btn ghost" id="tt-miss" style="width:100%;min-height:56px;font-size:17px">' + esc(L('فاتني الخط', 'I missed the line')) + '</button><p class="ap-note" id="tt-warn" role="status" style="width:100%"></p>' : '') + (stoppable ? '<button type="button" class="ap-btn" id="tt-stopbeep">' + esc(L('توقفت', 'I stopped')) + '</button>' : (S.mode === 'up' ? '<button type="button" class="ap-btn" id="tt-stopwatch">' + esc(L('أوقف', 'Stop')) + '</button>' : '')) + '<button type="button" class="ap-btn ghost danger" id="tt-cancel">' + esc(L('إلغاء', 'Cancel')) + '</button></div>');
    } else if (S.phase === 'enter') {
      h += '<div class="ap-sec"><b>' + esc(L(t.ar, t.en)) + '</b></div><div class="ap-card">' + p(L('انتهى الوقت. سجّل نتيجتك:', 'Time is up. Enter your result:')) + inp('tt-val', fvUnit(t), '', 120, 1) + '<div class="ap-actions"><button type="button" class="ap-btn" id="tt-save">' + esc(L('احفظ', 'Save')) + '</button><button type="button" class="ap-btn ghost" id="tt-cancel">' + esc(L('إلغاء', 'Cancel')) + '</button></div></div>';
    } else if (S.phase === 'result') {
      const r = S.res || {}; if (r.entry && r.rating === undefined) r.rating = rate(r.entry);
      h += '<div class="ap-sec"><b>' + esc(L(t.ar, t.en)) + '</b></div><div class="ap-card"><p class="ap-p"><b>' + esc(r.line || '') + '</b></p>' + (r.x ? p(L('تقدير VO2max ≈ ', 'Estimated VO2max ≈ ') + r.x + ' ml/kg/min') : '') + (r.rating ? '<p class="ap-p"><b>' + esc(r.rating) + '</b></p>' : '') + (r.more ? p(r.more) : '') + '<div class="ap-actions">' + (r.entry ? '<button type="button" class="ap-btn" id="tt-save">' + esc(L('احفظ النتيجة', 'Save result')) + '</button>' : '') + '<button type="button" class="ap-btn ghost" id="tt-cancel">' + esc(r.entry ? L('لم تُحفظ', 'Discard') : L('رجوع', 'Back')) + '</button></div></div>';
    }
    body.innerHTML = h;
    const ov = body.closest('#adam-plus');
    if (ov) ov.classList.toggle('ap-focus', !!(t && S.phase !== 'menu'));
    wire(body);
  }
  function doCalc(t, q) {
    const g = (id) => Number((q('#tt-in-' + id) || {}).value);
    if (t.k === 'rm1') {
      const w = g('w'), r = g('r'); if (!(w > 0) || !(r >= 1 && r <= 10)) { c.toast(L('الوزن والتكرارات (1-10)', 'Enter weight and reps (1-10)')); return; }
      const ep = Math.round(w * (1 + r / 30) * 10) / 10, br = Math.round(w * 36 / (37 - r) * 10) / 10;
      S.res = { line: '1RM ≈ ' + ep + ' kg (Epley)', more: 'Brzycki ≈ ' + br + ' kg. ' + L('تقدير فقط، ولا تجرّب أقصى وزن دون مراقب.', 'An estimate only; don\'t test a true max without a spotter.'), entry: { k: t.k, v: ep } };
    } else if (t.k === 'css') {
      const a = g('a'), b = g('b'); if (!(a > 0 && b > 0 && a > b)) { c.toast(L('يجب أن يكون زمن 400 م أكبر من زمن 200 م', '400 m time must be longer than 200 m time')); return; }
      const sp = 200 / (a - b), pace = Math.round(100 / sp);
      S.res = { line: L('CSS ≈ ', 'CSS ≈ ') + sp.toFixed(2) + ' m/s · ' + mmss(pace) + L(' / 100 م', ' /100 m'), more: L('اسبح تمارين العتبة قريبًا من هذا الإيقاع.', 'Swim threshold sets close to this pace.'), entry: { k: t.k, v: pace } };
    } else if (t.k === 'rock') {
      const T = g('t'), hr = g('h'), A = g('a'), W = g('w'), G = g('g') >= 1 ? 1 : 0;
      if (!(T > 0 && hr > 0 && A > 0 && W > 0)) { c.toast(L('اكتب كل الخانات', 'Fill in every field')); return; }
      const v = Math.round((132.853 - 0.0769 * W * 2.20462 - 0.3877 * A + 6.315 * G - 3.2649 * T - 0.1565 * hr) * 10) / 10;
      S.res = { line: 'VO2max ≈ ' + v + ' ml/kg/min', entry: { k: t.k, v: v } };
    }
    S.phase = 'result'; c.draw();
  }
  function wire(body) {
    const q = (s) => body.querySelector(s);
    body.querySelectorAll('[data-tcat]').forEach((b) => b.addEventListener('click', () => { UI.cat = b.dataset.tcat; c.draw(); }));
    body.querySelectorAll('[data-tpick]').forEach((b) => b.addEventListener('click', () => { stopAll(); S = { k: b.dataset.tpick, phase: 'ready' }; c.draw(); }));
    body.querySelectorAll('[data-tdel]').forEach((b) => b.addEventListener('click', () => { const [d, k, v] = b.dataset.tdel.split('|'); const h = hist(); const i = h.findIndex((e) => e.d === d && e.k === k && String(e.v) === v); if (i >= 0) { h.splice(i, 1); c.persist(); c.draw(); } }));
    const ca = q('#tt-cadd'); if (ca) ca.addEventListener('click', () => {
      const name = ((q('#tt-cname') || {}).value || '').trim(); if (!name) { c.toast(L('اكتب اسم الاختبار', 'Enter a test name')); return; }
      customs().push({ k: 'c_' + Date.now().toString(36), name: name.slice(0, 40), unit: ((q('#tt-cunit') || {}).value || '').trim().slice(0, 12), hi: (q('#tt-chi') || {}).value !== '0' });
      c.persist(); c.toast(L('تمت الإضافة', 'Added')); c.draw();
    });
    body.querySelectorAll('[data-cdel]').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.cdel; const l = customs(); const i = l.findIndex((x) => x.k === k);
      if (i >= 0) { l.splice(i, 1); const h = hist(); for (let j = h.length - 1; j >= 0; j--) if (h[j].k === k) h.splice(j, 1); c.persist(); c.draw(); }
    }));
    const sound = q('#tt-sound'); if (sound) sound.addEventListener('click', () => { try { c.tone(880, 350); } catch (e) { /* بدون صوت */ } });
    const log = q('#tt-log'); if (log) log.addEventListener('click', () => { stopAll(); S.phase = 'enter'; c.draw(); });
    const back = q('#tt-back'); if (back) back.addEventListener('click', () => { stop(); c.draw(); });
    const cancel = q('#tt-cancel'); if (cancel) cancel.addEventListener('click', () => { stop(); c.draw(); });
    const t = byK(S.k);
    const PLAY = { start: () => c.tone(1000, 300), level: () => c.tone(900, 220), two: () => { c.tone(1100, 320); c.tone(1100, 220, 0.34); }, end: () => { c.tone(660, 140); c.tone(880, 140, 0.16); c.tone(1100, 300, 0.32); }, voice: () => c.speak(L('ثلاثة، اثنان، واحد', 'three, two, one')) };
    body.querySelectorAll('[data-play]').forEach((b) => b.addEventListener('click', () => { try { PLAY[b.dataset.play](); } catch (e) { /* بدون صوت */ } }));
    body.querySelectorAll('[data-count]').forEach((b) => b.addEventListener('click', () => { const on = !prefs().count; c.plus().set = Object.assign({}, c.plus().set, { count: on }); c.persist(); b.querySelector('em').firstChild.nodeValue = on ? L('صوت', 'On') : L('صامت', 'Off'); }));
    const vol = q('#tt-vol'); if (vol) vol.addEventListener('change', () => { c.plus().set = Object.assign({}, c.plus().set, { vol: Number(vol.value) }); c.persist(); c.tone(900, 220); });
    const go = q('#tt-go'); if (go) go.addEventListener('click', () => startBeep());
    const sh = q('#tt-stoph'); if (sh) sh.addEventListener('click', finishStep);
    const sc = q('#tt-stopcad'); if (sc) sc.addEventListener('click', finishCadence);
    const pl = q('#tt-pulse'); if (pl) pl.addEventListener('click', () => {
      const v = ['#tt-p1', '#tt-p2', '#tt-p3'].map((id) => Number((q(id) || {}).value));
      if (!v.every((x) => x > 0 && x <= 150)) { c.toast(L('اكتب النبض في الخانات الثلاث', 'Fill in all three pulse counts')); return; }
      const sum = v[0] + v[1] + v[2], idx = Math.round((S.dur * 100) / (2 * sum));
      S.phase = 'result'; S.res = { v: idx, sum: sum, entry: { k: 'harvard', v: idx } }; c.draw();
    });
    const st = q('#tt-start'); if (st && t) st.addEventListener('click', () => {
      try { c.tone(1, 1); } catch (e) { /* unlock audio on tap */ }
      if (t.type === 'beep') { S.age = Number((q('#tt-age') || {}).value) || 28; S.phase = 'sound'; c.draw(); }
      else if (t.type === 'step') startStep(t.secs);
      else if (t.type === 'cadence') startCadence();
      else if (t.type === 'yoyo1' || t.type === 'yoyo2') startShuttle(t.type);
      else if (t.type === 'ift') { const wv = Number((q('#tt-wt') || {}).value); S.prof = { a: Number((q('#tt-age') || {}).value) || 0, w: wv > 0 ? wv : 0, g: Number((q('#tt-sex') || {}).value) === 2 ? 2 : 1 }; startShuttle('ift'); }
      else if (t.type === 'count' || t.type === 'dist') startCountdown(t.secs, { minuteBeep: t.secs >= 120 });
      else startWatch(t.dec || 0);
    });
    const mb = q('#tt-miss'); if (mb) mb.addEventListener('click', missLine);
    const sb = q('#tt-stopbeep'); if (sb && t) sb.addEventListener('click', () => { if (t.type === 'beep') finishBeep(0, null, true); else finishShuttle(); });
    const sw = q('#tt-stopwatch'); if (sw) sw.addEventListener('click', stopWatch);
    const ms = q('#tt-mansave'); if (ms && t) ms.addEventListener('click', () => { const v = parseTime((q('#tt-man') || {}).value); if (!(v > 0)) { c.toast(L('اكتب الزمن', 'Enter the time')); return; } showTimed(t, Math.round(v * 100) / 100); });
    const vs = q('#tt-valsave'); if (vs && t) vs.addEventListener('click', () => { const raw = (q('#tt-valman') || {}).value; const v = Number(raw); if (raw === '' || !isFinite(v)) { c.toast(L('اكتب رقم', 'Enter a number')); return; } save({ k: t.k, v: v }); c.toast(L('تم الحفظ', 'Saved')); stop(); c.draw(); });
    const cc = q('#tt-calc'); if (cc && t) cc.addEventListener('click', () => doCalc(t, q));
    const sv = q('#tt-save'); if (sv && t) sv.addEventListener('click', () => {
      if (S.phase === 'enter') {
        const raw = (q('#tt-val') || {}).value; const v = Number(raw); if (raw === '' || !(v >= 0)) { c.toast(L('اكتب رقم', 'Enter a number')); return; }
        save(t.k === 'cooper' ? { k: t.k, v: v, x: vo2Cooper(v) } : { k: t.k, v: v });
      } else if (S.res && S.res.entry) { const reps = q('#tt-reps'); if (reps) { const n = Number(reps.value); if (reps.value === '' || !(n >= 0)) { c.toast(L('اكتب رقم', 'Enter a number')); return; } S.res.entry.v = n; } save(S.res.entry); }
      c.toast(L('تم الحفظ', 'Saved')); stop(); c.draw();
    });
  }
  return { viewTests: viewTests, stopTests: stop };
}
