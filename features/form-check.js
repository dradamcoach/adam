/* صحّح حركتك (شاشات التصميم 217–219 و323–324): السكوات بالكاميرا أو من فيديو.
   كل التحليل على الجهاز، والفيديو لا يُرفع. من الأمام نتابع الركبتين، ومن الجانب العمق ومسار البار. */
import { createSquatCounter } from '../labs/squat/counter.js';
import { createFrontSquat } from '../labs/squat/front.js';

const CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
const MODEL = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let engine = null;

async function mediapipe() {
  if (engine) return engine;
  const vision = await import(CDN + '/vision_bundle.mjs');
  const files = await vision.FilesetResolver.forVisionTasks(CDN + '/wasm');
  const make = (delegate) => vision.PoseLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: MODEL, delegate }, runningMode: 'VIDEO', numPoses: 1 });
  if (IOS) engine = await make('CPU');
  else { try { engine = await make('GPU'); } catch (e) { engine = await make('CPU'); } }
  return engine;
}

export function openFormCheck(opts = {}) {
  document.getElementById('form-check')?.remove();
  const en = document.documentElement.lang === 'en';
  const female = !!opts.female;
  const L = (ar, e, f) => (en ? e : (female && f ? f : ar));
  const root = document.createElement('div');
  root.id = 'form-check'; root.className = 'st-ov fc';
  document.body.appendChild(root);
  let stream = null, frame = 0, run = 0, url = null;
  const stop = () => {
    run++; cancelAnimationFrame(frame);
    if (stream) stream.getTracks().forEach((t) => t.stop());
    stream = null;
    if (url) URL.revokeObjectURL(url);
    url = null;
  };
  const close = () => { stop(); root.remove(); document.removeEventListener('visibilitychange', hidden); };
  const hidden = () => { if (document.hidden && stream) start(); };
  document.addEventListener('visibilitychange', hidden);
  const shell = (title, sub, body) => {
    root.innerHTML = '<div class="st-top"><span class="st-brand">ADAM</span><button type="button" class="st-back" data-fc="back" aria-label="' + L('رجوع', 'Back') + '">' + (en ? '←' : '→') + '</button></div>' +
      '<h2 class="st-h">' + title + '</h2><p class="st-sub">' + sub + '</p>' + body;
    root.querySelector('[data-fc="back"]').addEventListener('click', () => { if (root.querySelector('.fc-start')) close(); else start(); });
  };
  const on = (name, fn) => root.querySelector('[data-fc="' + name + '"]')?.addEventListener('click', fn);

  function start() {
    stop();
    shell(L('صحّح حركتك', 'Check your form'), L('سكوات · الكاميرا تعدّ وتنبّهك', 'Squat · the camera counts and alerts you'),
      '<div class="fc-start"><img class="st-pic" src="assets/c/lib-g-strength.webp" alt="" aria-hidden="true">' +
      '<p class="st-text">' + L('ثبّت الهاتف على بُعد خطوتين أو ثلاث، وأظهر جسمك كله. قف أمام الكاميرا لمتابعة الركبتين، أو بجانبك لقياس العمق.', 'Prop the phone two or three steps away with your whole body visible. Face the camera to check your knees, or stand side-on to measure depth.',
        'ثبّتي الهاتف على بُعد خطوتين أو ثلاث، وأظهري جسمك كله. قفي أمام الكاميرا لمتابعة الركبتين، أو بجانبك لقياس العمق.') + '</p>' +
      '<div class="st-actions"><button type="button" data-fc="camera">' + L('افتح الكاميرا', 'Open camera', 'افتحي الكاميرا') + '</button>' +
      '<label class="secondary fc-file">' + L('حلّل فيديو', 'Analyse a video', 'حلّلي فيديو') + '<input type="file" accept="video/*" hidden></label></div></div>');
    on('camera', () => session(null));
    root.querySelector('.fc-file input').addEventListener('change', (e) => { const f = e.target.files[0]; if (f) session(f); });
  }

  async function session(file) {
    stop();
    const mine = run;
    shell(L('صحّح حركتك', 'Check your form'), L('سكوات · الكاميرا تعدّ وتنبّهك', 'Squat · the camera counts and alerts you'),
      '<div class="fc-stage"><video playsinline muted></video><canvas></canvas><div class="fc-count"><b>0</b><span>' + L('عدّة صحيحة', 'good reps') + '</span></div>' +
      '<div class="fc-frame" hidden></div><p class="fc-msg" role="status">' + L('جارٍ التجهيز…', 'Getting ready…') + '</p></div>' +
      '<div class="st-actions"><button type="button" data-fc="done">' + L('أنهيت المجموعة', 'I finished the set', 'أنهيت المجموعة') + '</button></div>');
    const video = root.querySelector('video'), canvas = root.querySelector('canvas'), msg = root.querySelector('.fc-msg'), box = root.querySelector('.fc-frame');
    const side = createSquatCounter(), front = createFrontSquat();
    const seen = { frontal: 0, sideways: 0, last: null, sideState: null, frontState: null, path: [], mode: 'side' };
    const say = (text, warn) => { msg.textContent = text; msg.classList.toggle('warn', !!warn); };
    const result = () => {
      const front_ = seen.frontal > seen.sideways;
      const st = front_ ? seen.frontState : seen.sideState;
      stop();
      return report(front_, st, seen.path, !!file);
    };
    on('done', result);
    let det;
    try {
      det = opts.detector || await mediapipe();
      if (mine !== run) return;
      if (file) { url = URL.createObjectURL(file); video.src = url; }
      else {
        stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'environment', width: { ideal: 960 }, height: { ideal: 720 } } });
        if (mine !== run) { stream.getTracks().forEach((t) => t.stop()); return; }
        video.srcObject = stream;
      }
      if (video.readyState < 2) await new Promise((ok, fail) => { video.onloadeddata = ok; video.onerror = fail; });
      await video.play();
      if (mine !== run) return;
    } catch (error) {
      if (mine !== run) return;
      say(error && error.name === 'NotAllowedError' ? L('لم يُسمح بالكاميرا. فعّلها من إعدادات الجهاز.', 'Camera access was blocked. Turn it on in your device settings.', 'لم يُسمح بالكاميرا. فعّليها من إعدادات الجهاز.')
        : L('تعذّر التشغيل. تأكد من الإنترنت ثم حاول مرة أخرى.', 'Could not start. Check your connection and try again.', 'تعذّر التشغيل. تأكدي من الإنترنت ثم حاولي مرة أخرى.'), true);
      return;
    }
    const ctx = canvas.getContext('2d');
    let lastTime = -1, stamp = 0, lost = 0;
    const loop = () => {
      if (mine !== run) return;
      if (video.readyState >= 2 && video.currentTime !== lastTime) {
        lastTime = video.currentTime;
        stamp = Math.max(stamp + 1, performance.now());
        let pts = null;
        try { pts = det.detectForVideo(video, stamp).landmarks?.[0] || null; } catch (e) { pts = null; }
        const t = file ? video.currentTime : stamp / 1000, aspect = (video.videoWidth / video.videoHeight) || 1;
        const s = side.update(pts, t, aspect), f = front.update(pts, t, aspect);
        seen.sideState = s; seen.frontState = f;
        if (s.tracking) { if (s.frontal) seen.frontal++; else seen.sideways++; }
        const isFront = seen.frontal > seen.sideways, st = isFront ? f : s;
        if (s.tracking && !s.frontal && s.phase === 'down') seen.path.push(((pts[11].x + pts[12].x) / 2) * aspect);
        root.querySelector('.fc-count b').textContent = String(isFront ? f.reps - f.caved : s.reps);
        lost = st.tracking ? 0 : lost + 1;
        box.hidden = lost < 15;
        if (lost >= 15) say(L('ابتعد خطوتين إلى الخلف حتى يظهر جسمك كله من الرأس إلى القدم.', 'Step back two paces until your whole body shows, head to feet.', 'ابتعدي خطوتين إلى الخلف حتى يظهر جسمك كله من الرأس إلى القدم.'), true);
        else if (isFront && f.warn) say(f.side === 'left' ? L('ركبتك اليسرى تميل للداخل، افتحها.', 'Your left knee is caving in — push it out.', 'ركبتك اليسرى تميل للداخل، افتحيها.') : L('ركبتك اليمنى تميل للداخل، افتحها.', 'Your right knee is caving in — push it out.', 'ركبتك اليمنى تميل للداخل، افتحيها.'), true);
        else if (st.phase === 'down') say(L('انزل حتى يوازي الفخذ الأرض، ثم اصعد.', 'Go down until your thighs are level, then stand.', 'انزلي حتى يوازي الفخذ الأرض، ثم اصعدي.'));
        else say(L('قف مستقيمًا ثم ابدأ.', 'Stand tall, then start.', 'قفي مستقيمة ثم ابدئي.'));
        draw(ctx, canvas, video, pts, isFront && f.warn ? f.side : '');
      }
      if (file && video.ended) { result(); return; }
      frame = requestAnimationFrame(loop);
    };
    loop();
  }

  function report(isFront, st, path, fromFile) {
    const reps = st ? st.reps : 0;
    const shallow = st && !isFront ? st.shallow : 0, caved = st && isFront ? st.caved : 0;
    const total = reps + shallow, good = total - shallow - caved;
    if (!total) {
      shell(L('صحّح حركتك', 'Check your form'), L('سكوات · لم نرصد تكرارًا كاملًا', 'Squat · no full rep was detected'),
        '<img class="st-pic" src="assets/c/lib-g-strength.webp" alt="" aria-hidden="true"><p class="st-text">' + L('تأكد من ظهور جسمك كله، وابدأ من الوقوف.', 'Make sure your whole body shows and start standing.', 'تأكدي من ظهور جسمك كله، وابدئي من الوقوف.') + '</p>' +
        '<div class="st-actions"><button type="button" data-fc="again">' + L('أعد المحاولة', 'Try again', 'أعيدي المحاولة') + '</button></div>');
      on('again', start);
      return;
    }
    const drift = path.length > 4 ? Math.max(...path) - Math.min(...path) : null;
    const lefts = st.history.filter((h) => h.cave && h.leg === 'left').length;
    const rows = isFront
      ? [[L('الركبتان', 'Knees'), caved ? L('تميل للداخل في ', 'Caving in on ') + caved + L(' من ', ' of ') + total : L('مستقيمتان فوق القدمين', 'Tracking over your feet'), !caved]]
      : [[L('العمق', 'Depth'), shallow ? L('لم يصل في ', 'Short on ') + shallow + L(' من ', ' of ') + total : L('الفخذ يوازي الأرض', 'Thighs reach level'), !shallow]]
        .concat(drift == null ? [] : [[L('مسار البار', 'Bar path'), drift < 0.12 ? L('مستقيم', 'Straight') : L('يتحرك للأمام والخلف', 'Drifts forward and back'), drift < 0.12]]);
    const head = isFront && caved ? (lefts * 2 >= caved ? L('ركبتك اليسرى تميل للداخل', 'Your left knee caves in') : L('ركبتك اليمنى تميل للداخل', 'Your right knee caves in'))
      : shallow ? L('انزل أعمق قليلًا', 'Go a little deeper', 'انزلي أعمق قليلًا') : L('أداء ثابت', 'Solid set');
    const stat = (n, label, hi) => '<div><b' + (hi ? ' class="hi"' : '') + '>' + n + '</b><span>' + label + '</span></div>';
    shell(fromFile ? L('تحليل التمرين', 'Exercise analysis') : L('نتيجة المجموعة', 'Set result'),
      L('سكوات · ', 'Squat · ') + (total === 1 ? L('عدّة واحدة', '1 rep') : total === 2 ? L('عدّتان', '2 reps') : total + L(total > 10 ? ' عدّة' : ' عدّات', ' reps')) + (fromFile ? L('. الفيديو يبقى على جهازك.', '. The video stays on your device.') : ''),
      '<div class="fc-hero"><img src="assets/c/lib-g-strength.webp" alt="" aria-hidden="true"><p><b>' + head + '</b></p></div>' +
      '<div class="fc-stats">' + stat(good, L('عدّات سليمة', 'good reps'), true) + stat(total - good, L('تحتاج تعديل', 'need work')) + stat(total, L('المجموع', 'total')) + '</div>' +
      '<div class="fc-rows">' + rows.map((r) => '<div><span><b>' + r[0] + '</b><small>' + r[1] + '</small></span><i class="' + (r[2] ? 'ok' : 'warn') + '">' + (r[2] ? L('جيد', 'Good') : L('انتبه', 'Watch')) + '</i></div>').join('') + '</div>' +
      '<p class="st-text fc-note">' + L('هذه قراءة آلية من الكاميرا، وقد تخطئ. للتأكد اطلب رأي مدربك.', 'An automatic camera reading, which can be wrong. Ask your coach to confirm.', 'هذه قراءة آلية من الكاميرا، وقد تخطئ. للتأكد اطلبي رأي مدربك.') + '</p>' +
      '<div class="st-actions"><button type="button" data-fc="send">' + L('أرسل للمدرب', 'Send to my coach', 'أرسلي للمدرب') + '</button><button type="button" class="secondary" data-fc="again">' + L('إعادة', 'Redo') + '</button></div>');
    on('again', start);
    on('send', () => {
      const text = L('نتيجة السكوات: ', 'Squat result: ') + good + L(' سليمة من ', ' good of ') + total + ' — ' + rows.map((r) => r[0] + ': ' + r[1]).join('، ');
      close();
      if (opts.onSend) opts.onSend(text);
    });
  }

  start();
  return { close };
}

function draw(ctx, canvas, video, pts, badSide) {
  if (canvas.width !== video.videoWidth) { canvas.width = video.videoWidth; canvas.height = video.videoHeight; }
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!pts) return;
  const w = Math.max(3, canvas.width / 160);
  for (const [chain, leg] of [[[11, 23, 25, 27], 'left'], [[12, 24, 26, 28], 'right']]) {
    ctx.lineWidth = w; ctx.strokeStyle = ctx.fillStyle = badSide === leg ? '#ffb020' : '#d9fe4e';
    ctx.beginPath();
    chain.forEach((i, n) => ctx[n ? 'lineTo' : 'moveTo'](pts[i].x * canvas.width, pts[i].y * canvas.height));
    ctx.stroke();
    for (const i of chain) { ctx.beginPath(); ctx.arc(pts[i].x * canvas.width, pts[i].y * canvas.height, w, 0, 7); ctx.fill(); }
  }
}

/* زر «صحّح حركتك» يفتح الشاشة؛ الإرسال يضع النص في المحادثة ليرسله المستخدم بنفسه */
export function formCheckSend(text) {
  const btn = document.getElementById('open-chat-btn');
  if (btn) btn.click();
  setTimeout(() => { const i = document.getElementById('chat-input'); if (i) { i.value = text; i.focus(); } }, 600);
}
