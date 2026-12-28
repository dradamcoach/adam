/*
 * مؤقت الراحة والتنبيه الصوتي في وضع التمرين.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من initRestTimer().
 */

let t, fill, getLang;

/* ============================================================
   وضع التمرين — إضافات: مؤقت الراحة الصوتي · بديل التمرين حسب الأداة ·
   اقتراح أكلة بعد التمرين
   ------------------------------------------------------------
   - مؤقت الراحة بيبدأ لوحده لما العميل يعلّم مجموعة (ولسه فاضل مجموعات)،
     مدته من خانة "الراحة" اللي المدرب كتبها (٦٠ ثانية لو فاضية).
     الصوت من المتصفح نفسه (speechSynthesis) — مجاني ومن غير ملفات.
     لو مفيش صوت عربي على الموبايل بنكتفي بصفارة واهتزاز. فيه زرار كتم.
   - البديل للعرض بس: التسجيل بيفضل على التمرين الأصلي عشان سجل المدرب
     ما يتلخبطش. البديل بيتحفظ على الجهاز لليوم ده بس.
   - اقتراح الأكل من خطة أكل العميل نفسها (مش من برّه) ومن غير تسجيل تلقائي.
   ============================================================ */

const REST_DEFAULT_SEC = 60;

let restTimer = null;   /* { total, left, interval, said10 } */

function parseRestSeconds(text) {
  if (!text) return 0;
  const s = String(text).replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); }).toLowerCase();
  const clock = s.match(/(\d+)\s*:\s*(\d{1,2})/);
  if (clock) return Number(clock[1]) * 60 + Number(clock[2]);
  const num = s.match(/(\d+(?:\.\d+)?)/);
  if (!num) return 0;
  const n = Number(num[1]);
  if (/min|دق|د\b|'/.test(s)) return Math.round(n * 60);
  return Math.round(n);
}

function voiceOff() {
  try { return localStorage.getItem('adam-voice-off') === '1'; } catch (e) { return false; }
}

function setVoiceOff(off) {
  try { localStorage.setItem('adam-voice-off', off ? '1' : '0'); } catch (e) { /* تجاهل */ }
  if (off) { try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { /* تجاهل */ } }
}

function pickVoice() {
  try {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    const want = getLang() === 'ar' ? 'ar' : 'en';
    const exact = voices.filter(function (v) { return /^ar[-_]EG/i.test(v.lang); });
    if (want === 'ar' && exact.length) return exact[0];
    const any = voices.filter(function (v) { return String(v.lang || '').toLowerCase().indexOf(want) === 0; });
    return any[0] || null;
  } catch (e) {
    return null;
  }
}

function restBeep() {
  try {
    const a = new Audio('assets/sounds/done.mp3');
    const p = a.play();
    if (p && p.catch) p.catch(toneBeep);
    return;
  } catch (e) { toneBeep(); }
}

function toneBeep() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = 880;
    gain.gain.value = 0.08;
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.18);
    osc.onended = function () { try { ctx.close(); } catch (e) { /* تجاهل */ } };
  } catch (e) { /* تجاهل */ }
}

/* بننطق بس لو فيه صوت بنفس لغة الواجهة — عشان مايقراش عربي بصوت إنجليزي */
export function sayCue(text, beepIfSilent) {
  if (voiceOff()) return;
  const voice = pickVoice();
  if (!voice) { if (beepIfSilent) restBeep(); return; }
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = 1;
    window.speechSynthesis.speak(u);
  } catch (e) {
    if (beepIfSilent) restBeep();
  }
}

function fmtClock(sec) {
  const m = Math.floor(Math.max(0, sec) / 60);
  const s = Math.max(0, sec) % 60;
  return m + ':' + String(s).padStart(2, '0');
}

export function stopRestTimer() {
  if (restTimer) clearInterval(restTimer.interval);
  restTimer = null;
  const box = document.getElementById('focus-rest');
  if (box) { box.classList.add('hidden'); box.innerHTML = ''; }
}

function paintRestTimer() {
  const box = document.getElementById('focus-rest');
  if (!box || !restTimer) return;
  const label = box.querySelector('.fr-time');
  const bar = box.querySelector('.fr-bar i');
  if (label) label.textContent = fmtClock(restTimer.left);
  paintRestHeart(box);
  if (bar) bar.style.width = Math.round(100 * restTimer.left / Math.max(1, restTimer.total)) + '%';
}

function buildRestBox(box) {
  box.innerHTML = '';
  const top = document.createElement('div');
  top.className = 'fr-top';
  const title = document.createElement('span');
  title.className = 'fr-title';
  title.textContent = t('rest_timer_title');
  const time = document.createElement('strong');
  time.className = 'fr-time';
  const mute = document.createElement('button');
  mute.type = 'button';
  mute.className = 'fr-mute';
  const paintMute = function () {
    const off = voiceOff();
    mute.setAttribute('aria-label', off ? t('rest_voice_on') : t('rest_voice_off'));
    mute.title = mute.getAttribute('aria-label');
    mute.classList.toggle('is-off', off);
    mute.innerHTML = off
      ? '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>'
      : '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
  };
  paintMute();
  mute.addEventListener('click', function () { setVoiceOff(!voiceOff()); paintMute(); });
  top.append(title, time, mute);
  const bar = document.createElement('div');
  bar.className = 'fr-bar';
  bar.appendChild(document.createElement('i'));
  const row = document.createElement('div');
  row.className = 'fr-row';
  const plus = document.createElement('button');
  plus.type = 'button';
  plus.className = 'fr-btn';
  plus.textContent = t('rest_add15');
  plus.addEventListener('click', function () {
    if (!restTimer) return;
    restTimer.endAt += 15000; restTimer.total += 15; restTimer.said10 = false;
    tickRestTimer();
  });
  const skip = document.createElement('button');
  skip.type = 'button';
  skip.className = 'fr-btn';
  skip.textContent = t('rest_skip');
  skip.addEventListener('click', stopRestTimer);
  row.append(plus, skip);
  const heartLine = document.createElement('div');
  heartLine.className = 'fr-heart hidden';
  box.append(top, heartLine, bar, row);
}

/* قلبك يقرر الراحة: تظهر فقط والساعة متصلة، ولا تُنهي المؤقت من نفسها */
function paintRestHeart(box) {
  const line = box.querySelector('.fr-heart');
  const watch = window.adamWatch;
  const bpm = watch ? watch.bpm() : 0;
  if (!line) return;
  line.classList.toggle('hidden', !bpm);
  if (!bpm) return;
  const target = watch.restTarget();
  if (bpm > restTimer.peak) restTimer.peak = bpm;
  /* لا تُعلن الجاهزية قبل 15 ثانية ولا قبل أن يكون النبض قد ارتفع فوق الهدف */
  const ready = bpm <= target && restTimer.peak > target && restTimer.total - restTimer.left >= 15;
  if (ready && !restTimer.ready) {
    restTimer.ready = true;
    sayCue(watch.text('قلبك جاهز', 'Your heart is ready'), true);
    try { if (navigator.vibrate) navigator.vibrate(120); } catch (e) { /* تجاهل */ }
  }
  line.classList.toggle('is-ready', !!restTimer.ready && bpm <= target);
  line.innerHTML = '<b>' + bpm + '</b><span>' + (restTimer.ready && bpm <= target
    ? watch.text('قلبك جاهز للمجموعة التالية', 'Your heart is ready for the next set')
    : watch.text('ننتظر أن يهبط النبض إلى ' + target, 'Waiting for your heart rate to drop to ' + target)) + '</span>';
}

export function startRestTimer(exercise, setsLeft) {
  stopRestTimer();
  const box = document.getElementById('focus-rest');
  if (!box) return;
  const sec = parseRestSeconds(exercise && exercise.rest) || REST_DEFAULT_SEC;
  /* الوقت يُحسب من ساعة الجهاز (endAt) لا بعدّ الثواني، لأن المتصفح يبطّئ
     العدّاد عندما تُغلق الشاشة أو يذهب التطبيق إلى الخلفية */
  restTimer = { total: sec, left: sec, endAt: Date.now() + sec * 1000, interval: 0, said10: sec <= 12, peak: 0, ready: false };
  buildRestBox(box);
  box.classList.remove('hidden');
  paintRestTimer();
  sayCue(setsLeft === 1 ? t('rest_cue_start_1') : fill('rest_cue_start', { n: setsLeft }), false);
  restTimer.interval = setInterval(tickRestTimer, 500);
}

function tickRestTimer() {
  if (!restTimer) return;
  restTimer.left = Math.max(0, Math.ceil((restTimer.endAt - Date.now()) / 1000));
  if (!restTimer.said10 && restTimer.left <= 10 && restTimer.left > 0) {
    restTimer.said10 = true;
    if (!document.hidden) sayCue(t('rest_cue_10'), false);
  }
  if (restTimer.left <= 0) {
    const wasHidden = document.hidden;
    sayCue(t('rest_cue_go'), true);
    try { if (navigator.vibrate) navigator.vibrate([180, 80, 180]); } catch (e) { /* تجاهل */ }
    if (wasHidden) restDoneNotice();
    stopRestTimer();
    return;
  }
  paintRestTimer();
}

/* انتهاء الراحة والتطبيق في الخلفية: إشعار من النظام إذا كان العميل قد سمح بالإشعارات */
function restDoneNotice() {
  try {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const opts = { body: t('rest_cue_go'), icon: './icon-192.png', tag: 'adam-rest', renotify: true, vibrate: [180, 80, 180] };
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistration().then(function (reg) {
        if (reg) reg.showNotification('ADAM', opts); else new Notification('ADAM', opts);
      }).catch(function () { /* تجاهل */ });
    } else new Notification('ADAM', opts);
  } catch (e) { /* تجاهل */ }
}

export function initRestTimer(deps) {
  ({ t, fill, getLang } = deps);

  /* عند الرجوع للتطبيق: حدّث العدّاد فورًا بدل انتظار الثانية التالية */
  document.addEventListener('visibilitychange', function () { if (!document.hidden) tickRestTimer(); });
}
