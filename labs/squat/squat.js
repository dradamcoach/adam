import { createSquatCounter } from './counter.js';

const CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
/* النسخة الخفيفة من نموذج Pose Landmarker — رخصة Apache 2.0 (بطاقة النموذج من Google) */
const MODEL = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

const $ = id => document.getElementById(id);
const video = $('video'), canvas = $('overlay'), ctx = canvas.getContext('2d');
const stage = document.querySelector('.stage');
const counter = createSquatCounter();

let detector = null, stream = null, fileUrl = null, facing = 'environment', frameId = 0, lastVideoTime = -1, lastStamp = 0, run = 0;

const say = text => { $('status').textContent = text; };

async function loadDetector() {
  if (detector) return detector;
  say('جارٍ تنزيل محرك التحليل (مرة واحدة)…');
  const vision = await import(CDN + '/vision_bundle.mjs');
  const files = await vision.FilesetResolver.forVisionTasks(CDN + '/wasm');
  const make = delegate => vision.PoseLandmarker.createFromOptions(files, {
    baseOptions: { modelAssetPath: MODEL, delegate }, runningMode: 'VIDEO', numPoses: 1
  });
  /* سافاري على iOS ينهار مع GPU — نفس قرار تحليل الفيديو في ADAM */
  if (IOS) detector = await make('CPU');
  else { try { detector = await make('GPU'); } catch (e) { detector = await make('CPU'); } }
  return detector;
}

function stop() {
  run++;
  cancelAnimationFrame(frameId);
  if (stream) stream.getTracks().forEach(t => t.stop());
  stream = null;
  video.pause();
  video.srcObject = null;
  video.removeAttribute('src');
  if (fileUrl) URL.revokeObjectURL(fileUrl);
  fileUrl = null;
  $('start').textContent = 'تشغيل الكاميرا';
}

function clearCount() {
  counter.reset();
  $('reps').textContent = '0';
  $('shallow').textContent = '0';
  $('angle').textContent = '—';
  $('log').textContent = '';
}

async function begin(file) {
  stop();
  const mine = run;
  clearCount();
  try {
    if (file) {
      fileUrl = URL.createObjectURL(file);
      video.src = fileUrl;
      stage.classList.remove('mirror');
    } else {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('nocamera');
      const media = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: facing, width: { ideal: 960 }, height: { ideal: 720 } } });
      if (mine !== run) { media.getTracks().forEach(t => t.stop()); return; }
      stream = media;
      video.srcObject = media;
      video.play().catch(() => {});
      stage.classList.toggle('mirror', facing === 'user');
      $('start').textContent = 'إيقاف';
    }
    await loadDetector();
    if (mine !== run) return;
    say('جارٍ التجهيز…');
    if (video.readyState < 2) await new Promise((done, fail) => { video.onloadeddata = done; video.onerror = fail; });
    /* أول تحليل بطيء (ثوانٍ على بعض الأجهزة)، فنعمله قبل تشغيل الفيديو حتى لا يضيع أول تكرار */
    lastStamp = Math.max(lastStamp + 1, performance.now());
    detector.detectForVideo(video, lastStamp);
    if (mine !== run) return;
    await video.play();
    lastVideoTime = -1;
    say('قف مستقيمًا حتى يبدأ العد.');
    loop(mine, Boolean(file));
  } catch (error) {
    console.warn(error);
    if (mine !== run) return;
    stop();
    say(error.name === 'NotAllowedError' ? 'لم يُسمح بالكاميرا. فعّلها من إعدادات المتصفح.'
      : error.message === 'nocamera' || error.name === 'NotFoundError' ? 'لا توجد كاميرا متاحة على هذا الجهاز.'
      : 'تعذّر التشغيل. تأكد من الإنترنت ثم حاول مرة أخرى.');
  }
}

function draw(points) {
  if (canvas.width !== video.videoWidth) { canvas.width = video.videoWidth; canvas.height = video.videoHeight; }
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!points) return;
  ctx.lineWidth = Math.max(3, canvas.width / 160);
  ctx.strokeStyle = ctx.fillStyle = '#33e07c';
  for (const chain of [[11, 23, 25, 27], [12, 24, 26, 28]]) {
    ctx.beginPath();
    chain.forEach((i, n) => ctx[n ? 'lineTo' : 'moveTo'](points[i].x * canvas.width, points[i].y * canvas.height));
    ctx.stroke();
    for (const i of chain) { ctx.beginPath(); ctx.arc(points[i].x * canvas.width, points[i].y * canvas.height, ctx.lineWidth, 0, 7); ctx.fill(); }
  }
}

function loop(mine, fromFile) {
  if (mine !== run) return;
  if (video.readyState >= 2 && video.currentTime !== lastVideoTime) {
    lastVideoTime = video.currentTime;
    lastStamp = Math.max(lastStamp + 1, performance.now());
    let points = null;
    try { points = detector.detectForVideo(video, lastStamp).landmarks?.[0] || null; }
    catch (e) { console.warn(e); }
    draw(points);
    /* في الملف نستخدم توقيت الفيديو نفسه حتى لا يؤثر بطء الجهاز على الحساب */
    show(counter.update(points, fromFile ? video.currentTime : lastStamp / 1000, video.videoWidth / video.videoHeight));
  }
  if (fromFile && video.ended) { say('انتهى الفيديو.'); return; }
  frameId = requestAnimationFrame(() => loop(mine, fromFile));
}

function show(state) {
  $('reps').textContent = state.reps;
  $('shallow').textContent = state.shallow;
  $('angle').textContent = state.angle == null ? '—' : state.angle + '°';
  if (!state.tracking) say('لا تظهر الرجلان بوضوح. قف بجانبك وأظهر جسمك كله.');
  else if (state.frontal && state.phase !== 'down') say('لف بجانبك للكاميرا. العدّ من الأمام غير دقيق.');
  else if (state.phase === 'wait') say('قف مستقيمًا حتى يبدأ العد.');
  else say(state.phase === 'down' ? 'انزل حتى يوازي الفخذ الأرض، ثم اصعد.' : 'جاهز.');
  if (state.event) {
    const item = document.createElement('li');
    item.textContent = (state.event.counted ? 'تكرار كامل' : 'نزول غير كافٍ (لم يُحسب)')
      + ' — أقل زاوية ' + state.event.minAngle + '°، المدة ' + state.event.sec + ' ث';
    $('log').appendChild(item);
  }
}

$('start').addEventListener('click', () => { if (stream) { stop(); say('توقفت الكاميرا.'); } else begin(); });
$('flip').addEventListener('click', () => {
  facing = facing === 'environment' ? 'user' : 'environment';
  $('flip').textContent = facing === 'environment' ? 'الكاميرا الأمامية' : 'الكاميرا الخلفية';
  if (stream) begin();
});
$('reset').addEventListener('click', clearCount);
$('file').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) begin(f); });
document.addEventListener('visibilitychange', () => { if (document.hidden && stream) { stop(); say('توقفت الكاميرا.'); } });
