/* ============================================================================
   ADAM — تحليل التمرين من فيديو
   كل الحساب بيحصل على جهاز العميل. الفيديو مش بيترفع على أي سيرفر.
   الموديول بيدخل نفسه في الواجهة: الشريط، تايلة المدخل، والمدخل في كل تمرين.
   ============================================================================ */
const AM_VER = '1';
const AM_CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
const AM_MODEL = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task';
const TORSO_M = 0.50;          /* طول الجذع (كتف ← ورك) بالمتر — أساس تحويل البكسل لمتر */
const REP_MIN_ROM = 0.10;      /* أقل مدى بالمتر يتحسب عدّة */

const AM_STRIP = [
  ['SHOULDER', 'كتف'], ['LEGS', 'رجل'], ['BACK', 'ضهر'],
  ['CHEST', 'بنش'], ['BICEPS', 'باي'], ['TRICEPS', 'تراي']
];
const AM_PICK = {
  SHOULDER: 'SHOULDER-0652.webp', LEGS: 'LEGS-0204.webp', BACK: 'BACK-0108.webp',
  CHEST: 'CHEST-0003.webp', BICEPS: 'BICEPS-0433.webp', TRICEPS: 'TRICEPS-0564.webp'
};

let LM = null, LM_BUSY = null;

const amEl = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const amNum = (v, d) => (v == null || !isFinite(v)) ? '—' : Number(v).toFixed(d == null ? 1 : d);
const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const norm90 = a => ((a + 90) % 180 + 180) % 180 - 90;
const angDeg = (a, b, c) => {
  const v1 = Math.atan2(a.y - b.y, a.x - b.x), v2 = Math.atan2(c.y - b.y, c.x - b.x);
  let d = Math.abs(v1 - v2) * 180 / Math.PI; if (d > 180) d = 360 - d; return d;
};

/* ---------------------------------------------------------------- المكتبة */
async function amLib() {
  if (LM) return LM;
  if (LM_BUSY) return LM_BUSY;
  LM_BUSY = (async () => {
    const m = await import(AM_CDN + '/vision_bundle.mjs');
    const fs = await m.FilesetResolver.forVisionTasks(AM_CDN + '/wasm');
    const opt = d => ({
      baseOptions: { modelAssetPath: AM_MODEL, delegate: d },
      runningMode: 'VIDEO', numPoses: 1,
      minPoseDetectionConfidence: 0.5, minTrackingConfidence: 0.5
    });
    try { LM = await m.PoseLandmarker.createFromOptions(fs, opt('GPU')); }
    catch (e) { LM = await m.PoseLandmarker.createFromOptions(fs, opt('CPU')); }
    return LM;
  })();
  return LM_BUSY;
}

/* ---------------------------------------------------------------- التحليل */
function amSeek(v, t) {
  return new Promise(res => {
    let done = false;
    const fin = () => { if (!done) { done = true; v.removeEventListener('seeked', fin); res(); } };
    v.addEventListener('seeked', fin);
    v.currentTime = t;
    setTimeout(fin, 400);
  });
}

async function amAnalyse(video, onProgress) {
  const det = await amLib();
  const dur = video.duration || 0;
  const step = 1 / 30;
  const frames = [];
  const n = Math.max(2, Math.min(900, Math.round(dur / step)));
  for (let i = 0; i < n; i++) {
    await amSeek(video, Math.min(dur - 0.02, i * step));
    let out = null;
    try { out = det.detectForVideo(video, i * 33.4); } catch (e) { out = null; }
    const pts = out && out.landmarks && out.landmarks[0];
    if (pts) {
      const sh = mid(pts[11], pts[12]), hip = mid(pts[23], pts[24]);
      const torso = dist(sh, hip) || 0.001;
      const mPerUnit = TORSO_M / torso;
      const wl = pts[15], wr = pts[16];
      frames.push({
        t: i * step,
        sh, hip, torso,
        wy: (wl.y + wr.y) / 2,
        wx: (wl.x + wr.x) / 2,
        yM: ((wl.y + wr.y) / 2 - hip.y) * mPerUnit,
        elbow: (angDeg(pts[11], pts[13], pts[15]) + angDeg(pts[12], pts[14], pts[16])) / 2,
        shoulderDeg: norm90(Math.atan2(pts[12].y - pts[11].y, pts[12].x - pts[11].x) * 180 / Math.PI),
        tilt: norm90(Math.atan2(wr.y - wl.y, wr.x - wl.x) * 180 / Math.PI),
        barShoulder: Math.abs(((wl.y + wr.y) / 2) - sh.y) * mPerUnit,
        vis: Math.min(pts[11].visibility ?? 1, pts[15].visibility ?? 1, pts[23].visibility ?? 1),
        pts: [11, 12, 13, 14, 15, 16, 23, 24].map(i => [pts[i].x, pts[i].y])
      });
    }
    if (onProgress && i % 5 === 0) onProgress(i / n);
  }
  if (onProgress) onProgress(1);
  return amMetrics(frames);
}

function amSmooth(a, k) {
  const out = [];
  for (let i = 0; i < a.length; i++) {
    let s = 0, c = 0;
    for (let j = Math.max(0, i - k); j <= Math.min(a.length - 1, i + k); j++) { s += a[j]; c++; }
    out.push(s / c);
  }
  return out;
}

function amMetrics(frames) {
  if (frames.length < 10) return { ok: false, reason: 'footage', frames: frames.length };
  const y = amSmooth(frames.map(f => f.yM), 2);
  /* نقاط التحول: أعلى وأقل نقطة في مسار الرسغ */
  const ex = [];
  for (let i = 1; i < y.length - 1; i++) {
    if (y[i] <= y[i - 1] && y[i] <= y[i + 1]) ex.push({ i, k: 'bottom' });
    else if (y[i] >= y[i - 1] && y[i] >= y[i + 1]) ex.push({ i, k: 'top' });
  }
  const clean = [];
  for (const e of ex) {
    const last = clean[clean.length - 1];
    if (!last || last.k !== e.k) clean.push(e);
    else if (e.k === 'bottom' ? y[e.i] < y[last.i] : y[e.i] > y[last.i]) clean[clean.length - 1] = e;
  }
  const reps = [];
  for (let i = 1; i < clean.length - 1; i++) {
    const a = clean[i - 1], b = clean[i], c = clean[i + 1];
    if (b.k !== 'bottom') continue;
    const rom = Math.abs(y[a.i] - y[b.i]);
    if (rom < REP_MIN_ROM) continue;
    const seg = frames.slice(a.i, c.i + 1);
    const tDown = frames[b.i].t - frames[a.i].t;
    const tUp = frames[c.i].t - frames[b.i].t;
    const peak = Math.max(...seg.map(f => f.elbow));
    const low = Math.min(...seg.map(f => f.elbow));
    reps.push({
      n: reps.length + 1,
      rom, tDown, tUp,
      vDown: rom / Math.max(0.001, tDown),
      vUp: rom / Math.max(0.001, tUp),
      elbowTop: peak, elbowBottom: low,
      tilt: Math.abs(frames[b.i].tilt),
      shoulder: Math.abs(frames[b.i].shoulderDeg),
      barShoulder: frames[b.i].barShoulder,
      iBottom: b.i, iTop: a.i
    });
  }
  if (!reps.length) return { ok: false, reason: 'reps', frames: frames.length };
  const roms = reps.map(r => r.rom), vups = reps.map(r => r.vUp), tilts = reps.map(r => r.tilt);
  const mean = a => a.reduce((x, s) => x + s, 0) / a.length;
  const sd = a => { const m = mean(a); return Math.sqrt(mean(a.map(v => (v - m) ** 2))); };
  const romCV = sd(roms) / mean(roms), tempoCV = sd(vups) / mean(vups);
  const rangeC = Math.max(0, 100 - Math.min(40, romCV * 200));
  const tempoC = Math.max(0, 100 - Math.min(40, tempoCV * 150));
  const levelC = Math.max(0, 100 - Math.min(40, sd(tilts) * 8));
  const score = Math.round(0.4 * rangeC + 0.3 * tempoC + 0.3 * levelC);
  const drop = reps.length > 1 ? (reps[0].vUp - reps[reps.length - 1].vUp) / reps[0].vUp * 100 : 0;
  reps.forEach(rp => {
    const seg = frames.slice(rp.iTop, rp.iBottom + 1);
    rp.curve = seg.map(f => f.yM);
    rp.ptsBottom = frames[rp.iBottom].pts;
    rp.phaseDown = rp.tDown; rp.phaseUp = rp.tUp;
  });
  return {
    ok: true, frames: frames.length, reps, score, allFrames: frames,
    components: { range: Math.round(rangeC), tempo: Math.round(tempoC), level: Math.round(levelC) },
    romAvg: mean(roms), romCV, vDown: mean(reps.map(r => r.vDown)), vUp: mean(vups),
    vFirst: reps[0].vUp, vLast: reps[reps.length - 1].vUp, dropPct: drop,
    tiltAvg: mean(tilts), tiltSd: sd(tilts), elbowTop: mean(reps.map(r => r.elbowTop)),
    elbowBottom: mean(reps.map(r => r.elbowBottom)),
    shoulderAvg: mean(reps.map(r => r.shoulder)), barShoulderAvg: mean(reps.map(r => r.barShoulder)),
    fullStretch: reps.filter(r => r.elbowTop >= 150).length,
    reliable: romCV <= 0.25 && reps.length >= 2
  };
}

/* ---------------------------------------------------------------- الواجهة */
function amCss() {
  if (document.getElementById('am-css')) return;
  const l = document.createElement('link');
  l.id = 'am-css'; l.rel = 'stylesheet'; l.href = 'adam-analysis.css?v=2';
  document.head.appendChild(l);
}

function amOpen(opts) {
  amCss();
  const host = amEl('div', 'am-host');
  host.dir = 'rtl';
  host.innerHTML = `
   <div class="am-sheet" role="dialog" aria-modal="true">
     <div class="am-head"><b>تحليل التمرين من فيديو</b><button type="button" class="am-x" aria-label="إغلاق">×</button></div>
     <div class="am-body">
       <div class="am-intro">
         <div class="am-t">صوّر عدّتك بكاميرا الموبايل</div>
         <div class="am-s">التحليل بيحصل على جهازك. الفيديو مش بيترفع على أي سيرفر.</div>
         <label class="am-pick"><input type="file" accept="video/*" capture="environment" hidden>اختار فيديو التمرين</label>
         <div class="am-hint">أفضل نتيجة: الموبايل ثابت على حامل، الجسم كله في الكادر، وإضاءة واضحة.</div>
       </div>
       <div class="am-run" hidden><div class="am-bar"><i></i></div><div class="am-st">بيحلّل…</div></div>
       <div class="am-res" hidden></div>
     </div>
   </div>`;
  document.body.appendChild(host);
  host.querySelector('.am-x').addEventListener('click', () => host.remove());
  host.addEventListener('click', e => { if (e.target === host) host.remove(); });
  const input = host.querySelector('input[type=file]');
  input.addEventListener('change', async () => {
    const f = input.files && input.files[0];
    if (!f) return;
    await amRun(host, f);
  });
  return host;
}

async function amRun(host, file) {
  const run = host.querySelector('.am-run'), bar = run.querySelector('.am-bar i'), st = run.querySelector('.am-st');
  const res = host.querySelector('.am-res'), intro = host.querySelector('.am-intro');
  intro.hidden = true; run.hidden = false; res.hidden = true;
  const v = document.createElement('video');
  v.src = URL.createObjectURL(file); v.muted = true; v.playsInline = true;
  await new Promise(r => { v.onloadedmetadata = r; setTimeout(r, 4000); });
  let rep;
  try {
    rep = await amAnalyse(v, p => { bar.style.width = Math.round(p * 100) + '%'; st.textContent = 'بيحلّل… ' + Math.round(p * 100) + '%'; });
  } catch (e) {
    st.textContent = 'مش عارف أقرا الفيديو ده. جرّب فيديو تاني.';
    return;
  }
  run.hidden = true; res.hidden = false;
  res.innerHTML = amReport(rep);
  amWire(res, rep);
}

function amReport(r) {
  if (!r.ok) {
    const why = r.reason === 'reps'
      ? 'مفيش عدّة كاملة باينة في الفيديو. صوّر من الجانب والجسم كله في الكادر.'
      : 'الفيديو قصير أو مش واضح. صوّر مجموعة كاملة من الجانب.';
    return `<div class="am-card am-bad"><b>مش هينفع أطلع نتيجة من الفيديو ده</b><p>${why}</p></div>`;
  }
  const rep = r.reps;
  const chips = rep.map((x, i) => `<button type="button" class="am-chip" data-am-rep="${i}"><b>${x.n}</b><span>${amNum(x.vUp, 2)}</span></button>`).join('');
  const bars = rep.map((x, i) => {
    const h = Math.max(6, Math.round((x.vUp / Math.max(...rep.map(y => y.vUp))) * 52));
    return `<div class="am-bar-col"><b>${amNum(x.vUp, 2)}</b><i style="height:${h}px"></i><span>${x.n}</span></div>`;
  }).join('');
  const rows = rep.map((x, i) => `<tr data-am-rep="${i}"><td>${x.n}</td><td>${amNum(x.vUp, 2)}</td><td>${amNum(x.vDown, 2)}</td><td>${amNum(x.tUp, 2)}</td><td>${amNum(x.rom * 100, 0)}</td><td>${amNum(x.tilt, 1)}°</td></tr>`).join('');
  const best = rep.reduce((a, b) => b.vUp > a.vUp ? b : a);
  const worst = rep.reduce((a, b) => b.vUp < a.vUp ? b : a);
  const drop = r.dropPct;
  const verdict = r.reliable
    ? `التكنيك ثابت والمدى متساوي في ${rep.length} عدّات. السرعة ${drop < 0 ? 'زادت' : 'نزلت'} ${amNum(Math.abs(drop), 1)}% بس، يعني مفيش تعب واضح لسه في المجموعة.`
    : `الأرقام مش ثابتة كفاية للحكم على المجموعة. صوّر من الجانب تاني والجسم كله في الكادر.`;
  return `
  <div class="am-tabs" id="am-tabs">
    <button type="button" class="on" data-am-tab="overview">نظرة عامة</button>
    <button type="button" data-am-tab="reps">العدّات</button>
    <button type="button" data-am-tab="seen">اللي اتشاف</button>
    <button type="button" data-am-tab="how">إزاي اتقاس</button>
  </div>

  <div class="am-pane" data-am-pane="overview">
    <div class="am-card am-score">
      <div class="am-ring"><b>${r.reliable ? r.score : '—'}</b><span>${r.reliable ? 'من 100' : 'محتاج مراجعة'}</span></div>
      <div class="am-kv">
        <div><span>عدّات اتحللت</span><b>${rep.length}</b></div>
        <div><span>عدّات بمدى كامل</span><b>${r.fullStretch}/${rep.length}</b></div>
        <div><span>متوسط المدى</span><b>${amNum(r.romAvg * 100, 0)} سم</b></div>
        <div><span>سرعة الطلوع</span><b>${amNum(r.vUp, 2)} م/ث</b></div>
        <div><span>سرعة الهبوط</span><b>${amNum(r.vDown, 2)} م/ث</b></div>
        <div><span>نزول السرعة</span><b>${amNum(drop, 1)}%</b></div>
      </div>
    </div>
    <div class="am-card"><div class="am-h">العدّات <span>دوس على عدّة تفتح تفاصيلها</span></div><div class="am-chips">${chips}</div></div>
    <div class="am-card"><div class="am-h">سرعة الطلوع لكل عدّة <span>م/ث</span></div><div class="am-bars">${bars}</div></div>
    <div class="am-card am-note"><div class="am-h">القراءة</div><p>${verdict}</p></div>
  </div>

  <div class="am-pane" data-am-pane="reps" hidden>
    <div class="am-card"><div class="am-h">جدول العدّات <span>دوس على صف يفتح تفاصيله</span></div>
      <table class="am-tbl"><thead><tr><th>عدّة</th><th>طلوع</th><th>هبوط</th><th>زمن</th><th>مدى سم</th><th>ميل</th></tr></thead><tbody>${rows}</tbody></table>
    </div>
    <div class="am-card"><div class="am-h">أقوى وأضعف عدّة</div>
      <div class="am-kv" style="grid-template-columns:1fr">
        <div><span>أقوى عدّة</span><b>عدّة ${best.n} · ${amNum(best.vUp, 2)} م/ث</b></div>
        <div><span>أضعف عدّة</span><b>عدّة ${worst.n} · ${amNum(worst.vUp, 2)} م/ث</b></div>
        <div><span>الفرق بينهم</span><b>${amNum(Math.abs(best.vUp - worst.vUp), 2)} م/ث</b></div>
      </div>
    </div>
  </div>

  <div class="am-pane" data-am-pane="seen" hidden>
    <div class="am-card"><div class="am-h">أرقام من الفيديو مباشرة</div><ul class="am-list">
      <li>${r.frames} إطار اتقرأ، ${rep.length} عدّات اتقسمت.</li>
      <li>الكوع فوق: ${amNum(r.elbowBottom, 0)}° لـ ${amNum(r.elbowTop, 0)}° في كل العدّات.</li>
      <li>ميل خط الرسغين: ${amNum(r.tiltAvg, 1)}° (تفاوت ${amNum(r.tiltSd, 1)}°).</li>
      <li>مسافة الرسغين عن الكتف: ${amNum(r.barShoulderAvg * 100, 0)} سم.</li>
      <li>المدى: ${amNum(Math.min(...rep.map(x => x.rom)) * 100, 0)} لـ ${amNum(Math.max(...rep.map(x => x.rom)) * 100, 0)} سم.</li>
    </ul></div>
    <div class="am-card am-note"><div class="am-h">اللي اتفسّر</div><p>${verdict}</p>
      <p style="margin-top:6px;opacity:.7">دي قراءة من الأرقام، مش قياس مباشر للعضلة أو للإجهاد.</p></div>
  </div>

  <div class="am-pane" data-am-pane="how" hidden>
    <div class="am-card am-note"><div class="am-h">إزاي اتقاس</div>
      <p>المسافات محوّلة من بكسل لمتر على أساس طول الجذع ${TORSO_M} م. السرعة ±10%. ميل البار ومسافة البار عن الكتف مقاسين من خط الرسغين مش من البار نفسه. المدى الكامل محسوب على كوع ≥150°. العدّة بتتقسم من مسار الرسغين: أعلى نقطة لأقل نقطة.</p></div>
    <div class="am-card am-note"><div class="am-h">إيه اللي مش متقاس</div>
      <ul class="am-list">
        <li>البار نفسه مش بيتكشف كجسم — الميل والمسافة من الرسغين.</li>
        <li>الإجهاد العضلي مش مقاس، السرعة مؤشر غير مباشر.</li>
        <li>لو الكاميرا مش من الجانب، الزوايا تقل دقتها.</li>
      </ul></div>
  </div>

  <div class="am-rep-detail" id="am-rep-detail" hidden></div>`;
}

function amRepDetailHtml(r, i) {
  const x = r.reps[i];
  const avg = r.reps.reduce((a, b) => a + b.vUp, 0) / r.reps.length;
  const diff = x.vUp - avg;
  return `<div class="am-card am-detail-head"><b>عدّة ${x.n}</b><button type="button" class="am-x" data-am-close-rep="1">×</button></div>
  <div class="am-card am-score">
    <div class="am-ring" style="border-color:#C6FF00"><b>${amNum(x.vUp, 2)}</b><span>م/ث طلوع</span></div>
    <div class="am-kv">
      <div><span>ميل البار</span><b>${amNum(x.tilt, 1)}°</b></div>
      <div><span>زاوية الكوع</span><b>${amNum(x.elbowBottom, 0)}° لـ ${amNum(x.elbowTop, 0)}°</b></div>
      <div><span>خط الكتف</span><b>${amNum(x.shoulder, 1)}°</b></div>
      <div><span>بار ← كتف</span><b>${amNum(x.barShoulder * 100, 0)} سم</b></div>
      <div><span>المدى</span><b>${amNum(x.rom * 100, 0)} سم</b></div>
      <div><span>فرق عن المتوسط</span><b>${diff >= 0 ? '+' : ''}${amNum(diff, 2)}</b></div>
    </div>
  </div>
  <div class="am-card"><div class="am-h">مراحل العدّة <span>ثانية</span></div>
    <div class="am-phases">
      <div style="flex:${Math.max(1, x.tDown)};background:#3E4C42">هبوط ${amNum(x.tDown, 2)}</div>
      <div style="flex:${Math.max(1, x.tUp)};background:#C6FF00;color:#0A0E0C">طلوع ${amNum(x.tUp, 2)}</div>
    </div></div>
  <div class="am-card am-note"><p>ميل البار ومسافة البار عن الكتف مقاسين من خط الرسغين مش من البار نفسه.</p></div>`;
}


function amWire(res, r) {
  const tabs = res.querySelector('#am-tabs');
  if (tabs) tabs.addEventListener('click', e => {
    const b = e.target.closest('[data-am-tab]'); if (!b) return;
    tabs.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    res.querySelectorAll('.am-pane').forEach(p => { p.hidden = p.getAttribute('data-am-pane') !== b.getAttribute('data-am-tab'); });
  });
  const det = res.querySelector('#am-rep-detail');
  res.addEventListener('click', e => {
    const t = e.target.closest('[data-am-rep]');
    if (t) { det.hidden = false; det.innerHTML = amRepDetailHtml(r, Number(t.getAttribute('data-am-rep'))); det.scrollIntoView({ block: 'start' }); return; }
    if (e.target.closest('[data-am-close-rep]')) { det.hidden = true; det.innerHTML = ''; }
  });
}

/* ---------------------------------------------------------------- المداخل */
function amStrip() {
  return `<section class="am-strip-card" id="am-strip">
    <div class="am-strip-h"><b>حلّل تمرينك من فيديو</b><span>جديد</span></div>
    <div class="am-strip-g">${AM_STRIP.map(([k, ar]) =>
      `<button type="button" class="am-tile" data-am-open="1"><img src="media-adam/${AM_PICK[k]}" alt="" loading="lazy"><span>${ar}</span></button>`).join('')}</div>
    <button type="button" class="am-cta" data-am-open="1">افتح الكاميرا وصوّر عدّتك</button>
  </section>`;
}

function amTile(where) {
  return `<button type="button" class="am-tile-row" data-am-open="1">
    <span class="am-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="13" height="12" rx="2.5"/><path d="M15.5 10.5 21.5 7v10l-6-3.5"/></svg></span>
    <span class="am-tx"><b>${where === 'coach' ? 'حلّل تمرين عميل من فيديو' : 'حلّل تمرينك من فيديو'}</b><small>صوّر عدّتك، والتطبيق يعدّ ويقيس السرعة والزوايا</small></span>
    <span class="am-go">افتح</span></button>`;
}

function amDecorate() {
  amCss();
  const vis = e => !!(e && (e.offsetWidth || e.offsetHeight || e.getClientRects().length));
  /* 1) التايلة تحت شريط البحث والمسح */
  const search = document.querySelector('#adam-v2 .av2-search');
  if (search && vis(search) && !document.getElementById('am-tile-home')) {
    const w = amEl('div', 'am-tile-wrap', amTile('client')); w.id = 'am-tile-home';
    search.parentNode.insertBefore(w, search.nextSibling);
  }
  /* 2) الشريط في الرئيسية */
  const home = document.getElementById('client-home');
  if (home && vis(home) && !document.getElementById('am-strip')) {
    const w = amEl('div', 'am-strip-wrap', amStrip());
    const anchor = document.getElementById('am-tile-home') || home.firstChild;
    anchor.parentNode.insertBefore(w, anchor.nextSibling);
  }
  /* 3) تايلة المدرب */
  const coach = document.querySelector('#clients-search') || document.querySelector('#coach-screen');
  if (coach && vis(coach) && !document.getElementById('am-tile-coach')) {
    const w = amEl('div', 'am-tile-wrap', amTile('coach')); w.id = 'am-tile-coach';
    const box = coach.closest('.card') || coach.parentNode;
    box.insertBefore(w, box.firstChild.nextSibling || box.firstChild);
  }
  /* 4) المدخل في كل كارت تمرين */
  document.querySelectorAll('.exc-card').forEach(card => {
    if (card.querySelector('.am-ex-entry') || !vis(card)) return;
    const main = card.querySelector('.exc-main') || card.firstChild;
    const b = amEl('button', 'am-ex-entry', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="13" height="12" rx="2.5"/><path d="M15.5 10.5 21.5 7v10l-6-3.5"/></svg><span>صوّر المجموعة وحلّلها</span>');
    b.type = 'button'; b.setAttribute('data-am-open', '1');
    if (main && main.nextSibling) card.insertBefore(b, main.nextSibling); else card.appendChild(b);
  });
}

document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-am-open]');
  if (t) { e.preventDefault(); amOpen({}); }
});

let amT = 0;
function amInit() {
  amDecorate();
  new MutationObserver(() => {
    if (amT) return;
    amT = setTimeout(() => { amT = 0; amDecorate(); }, 500);
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', amInit);
else amInit();

window.ADAM_ANALYSIS = { open: amOpen, analyse: amAnalyse, metrics: amMetrics, decorate: amDecorate, report: amReport, wire: amWire };
