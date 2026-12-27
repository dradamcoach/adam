/*
 * «هل بدأت نشاطًا ولم تسجّله؟»
 * يعمل فقط والتطبيق مفتوح والشاشة مضاءة، وبعد أن يفعّله المستخدم.
 * من حساس حركة الهاتف نميّز المشي والجري فقط، ومن النبض نعرف أن هناك مجهودًا ثم نسأل عن الرياضة.
 * لا يبدأ التسجيل من نفسه أبدًا.
 */
const KEY = 'adam-detect';
const SNOOZE_MS = 30 * 60 * 1000;

/* عينات {t بالملي ثانية، m مقدار التسارع م/ث²} → 'still' | 'walk' | 'run' | 'other' */
export function classify(samples) {
  if (samples.length < 40) return 'still';
  const span = (samples[samples.length - 1].t - samples[0].t) / 1000;
  if (span < 4) return 'still';
  const mean = samples.reduce(function (s, x) { return s + x.m; }, 0) / samples.length;
  const std = Math.sqrt(samples.reduce(function (s, x) { return s + (x.m - mean) * (x.m - mean); }, 0) / samples.length);
  if (std < 1) return 'still';
  let peaks = 0, last = -1e9, armed = true;
  samples.forEach(function (x) {
    if (armed && x.m > mean + 0.6 * std && x.t - last > 250) { peaks++; last = x.t; armed = false; }
    if (x.m < mean) armed = true;
  });
  const hz = peaks / span;
  if (hz >= 2.3 && hz <= 3.5 && std >= 3) return 'run';
  if (hz >= 1.4 && hz < 2.3 && std < 5) return 'walk';
  return 'other';
}

export function detectEnabled() {
  try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; }
}

let started = false, buf = [], streak = { walk: 0, run: 0, hr: 0 }, snoozeUntil = 0, timer = 0, lastHr = 0;

function busy() {
  if (window.adamWatch && window.adamWatch.outdoor) return true;
  const f = document.getElementById('focus-mode');
  return !!(f && !f.classList.contains('hidden'));
}

function onMotion(e) {
  const a = e.accelerationIncludingGravity;
  if (!a || a.x == null) return;
  const t = Date.now();
  buf.push({ t: t, m: Math.hypot(a.x, a.y, a.z) });
  while (buf.length && t - buf[0].t > 8000) buf.shift();
}

function text(ar, en) { return document.documentElement.lang === 'en' ? en : ar; }

function close() {
  const el = document.getElementById('ws-ask');
  if (el) el.remove();
}

function start(id) {
  close();
  window.adamPendingActivity = id;
  import('../adam-plus.js?v=53').then(function (m) { m.open('tools'); });
}

/* kind: 'walk' | 'run' | 'hr' */
export function ask(kind) {
  if (document.getElementById('ws-ask')) return;
  const el = document.createElement('div');
  el.id = 'ws-ask';
  el.className = 'ws-ask';
  el.setAttribute('role', 'alertdialog');
  const title = kind === 'run' ? text('يبدو أنك تجري. نبدأ التسجيل؟', 'Looks like you are running. Record it?')
    : kind === 'walk' ? text('يبدو أنك تمشي. نبدأ التسجيل؟', 'Looks like you are walking. Record it?')
      : text('نبضك مرتفع. ما الرياضة التي تمارسها؟', 'Your heart rate is up. What are you training?');
  el.innerHTML = '<b>' + title + '</b><div>' +
    (kind === 'hr' ? '' : '<button type="button" class="ws-yes">' + text('ابدأ', 'Start') + '</button>') +
    '<button type="button" class="ws-other">' + (kind === 'hr' ? text('اختر الرياضة', 'Choose sport') : text('رياضة أخرى', 'Other sport')) + '</button>' +
    '<button type="button" class="ws-no">' + text('ليس الآن', 'Not now') + '</button></div>';
  const yes = el.querySelector('.ws-yes');
  if (yes) yes.addEventListener('click', function () { start(kind === 'run' ? 'running' : 'walking'); });
  el.querySelector('.ws-other').addEventListener('click', function () { start('pick'); });
  el.querySelector('.ws-no').addEventListener('click', function () { snoozeUntil = Date.now() + SNOOZE_MS; close(); });
  document.body.appendChild(el);
  try { if (navigator.vibrate) navigator.vibrate(150); } catch (e) { /* تجاهل */ }
}

function tick() {
  if (document.hidden || busy() || Date.now() < snoozeUntil) { streak = { walk: 0, run: 0, hr: 0 }; return; }
  const k = classify(buf);
  streak.walk = k === 'walk' ? streak.walk + 2 : 0;
  streak.run = k === 'run' ? streak.run + 2 : 0;
  const w = window.adamWatch;
  const bpm = w && Date.now() - lastHr < 8000 ? w.bpm() : 0;
  streak.hr = bpm && w.zoneOf(bpm) >= 3 ? streak.hr + 2 : 0;
  if (streak.run >= 30) ask('run');
  else if (streak.walk >= 90) ask('walk');
  else if (streak.hr >= 90) ask('hr');
}

export function initDetect() {
  if (started || !detectEnabled()) return;
  started = true;
  window.addEventListener('devicemotion', onMotion);
  window.addEventListener('adam:hr', function () { lastHr = Date.now(); });
  timer = setInterval(tick, 2000);
}

/* يُستدعى من ضغطة زر (آيفون يطلب الإذن من ضغطة المستخدم فقط) */
export async function setDetect(on) {
  if (on && window.DeviceMotionEvent && typeof window.DeviceMotionEvent.requestPermission === 'function') {
    try { if (await window.DeviceMotionEvent.requestPermission() !== 'granted') on = false; } catch (e) { on = false; }
  }
  try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) { /* تجاهل */ }
  if (on) initDetect();
  else if (started) { started = false; clearInterval(timer); window.removeEventListener('devicemotion', onMotion); buf = []; close(); }
  return on;
}
