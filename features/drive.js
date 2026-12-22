/*
 * الملفات على Google Drive (رفع وعرض) وملفات وفويس الشات.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من initDrive().
 */

let t, fill, scriptCall, compressImage, chatPost, addShot;
let lightbox, lightboxTitle, lightboxImages, chatMessage;
let getChatEmail, getClientEmail;

export let injuryFilesPicker = null;
export let consultFilesPicker = null;

/* ============================================================
   ملفات على Google Drive — فويس وصور بجودة كاملة وأشعة وPDF
   ------------------------------------------------------------
   الملف بيروح لـ Apps Script وهو اللي بيحفظه في فولدر خاص في درايف
   صاحب المنصة. الداتابيز فيها { driveId, name, mime, size } بس.
   الفتح برضه من Apps Script، وهو اللي بيتأكد إن اللي بيفتح هو العميل
   أو حد من فريقه — فحتى لو حد عرف رقم الملف مايقدرش يفتحه.
   ============================================================ */

const DRIVE_MAX = 15 * 1024 * 1024;

const DRIVE_TYPES = /^(image\/(jpeg|png|webp|heic|heif)|application\/pdf|audio\/(webm|mp4|mpeg|ogg|aac|x-m4a|wav))/;

const driveUrlCache = {};

function blobToBase64(blob) {
  return new Promise(function (resolve, reject) {
    const reader = new FileReader();
    reader.onerror = function () { reject(new Error('read failed')); };
    reader.onload = function () { resolve(String(reader.result).split(',')[1] || ''); };
    reader.readAsDataURL(blob);
  });
}

/* صورة كبيرة أوي بتتصغّر لـ ٢٥٦٠ بكسل بجودة عالية — غير كده بتترفع زي ما هي */
async function drivePrepare(file) {
  const mime = String(file.type || '').toLowerCase();
  if (/^image\/(jpeg|png|webp)$/.test(mime) && file.size > 6 * 1024 * 1024) {
    const dataUrl = await compressImage(file, 2560, 0.9);
    return { mime: 'image/jpeg', data: String(dataUrl).split(',')[1], name: String(file.name || 'photo').replace(/\.\w+$/, '') + '.jpg' };
  }
  return { mime: mime, data: await blobToBase64(file), name: file.name || 'file' };
}

export async function driveUpload(file, client, context, name) {
  const mime = String(file.type || '').toLowerCase();
  if (!DRIVE_TYPES.test(mime)) throw new Error(t('drv_bad_type'));
  const ready = await drivePrepare(file);
  if (ready.data.length * 0.75 > DRIVE_MAX) throw new Error(t('drv_too_big'));
  const res = await scriptCall('file_upload', { client: client, context: context, name: name || ready.name, mime: ready.mime, data: ready.data });
  if (!res || !res.filesApi) throw new Error(t('drv_not_ready'));
  if (!res.ok) throw new Error(res.error || '—');
  return res.file;
}

function driveBlobUrl(ref) {
  if (driveUrlCache[ref.driveId]) return driveUrlCache[ref.driveId];
  driveUrlCache[ref.driveId] = scriptCall('file_get', { id: ref.driveId }).then(function (res) {
    if (!res || !res.ok) throw new Error((res && res.error) || '—');
    const bin = atob(res.data);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return URL.createObjectURL(new Blob([bytes], { type: res.mime || ref.mime }));
  }).catch(function (error) {
    delete driveUrlCache[ref.driveId];
    throw error;
  });
  return driveUrlCache[ref.driveId];
}

function driveKind(ref) {
  const mime = String(ref.mime || '');
  if (mime.indexOf('image/') === 0) return 'image';
  if (mime.indexOf('audio/') === 0) return 'audio';
  return 'file';
}

function driveSizeText(bytes) {
  const n = Number(bytes) || 0;
  if (n >= 1024 * 1024) return (n / 1024 / 1024).toFixed(1) + ' MB';
  return Math.max(1, Math.round(n / 1024)) + ' KB';
}

/* عنصر واحد: صورة مصغّرة / زرار اسمع / زرار افتح */
function driveAttachment(ref) {
  const box = document.createElement('div');
  box.className = 'drv-item drv-' + driveKind(ref);
  const err = function (error) {
    box.classList.add('drv-error');
    box.title = t('drv_open_failed') + error.message;
  };
  if (driveKind(ref) === 'image') {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'drv-thumb';
    btn.textContent = t('drv_loading');
    const img = document.createElement('img');
    img.alt = ref.name || '';
    driveBlobUrl(ref).then(function (url) {
      img.src = url;
      btn.textContent = '';
      btn.appendChild(img);
    }).catch(function (error) { btn.textContent = t('drv_open_failed') + error.message; err(error); });
    btn.addEventListener('click', function () {
      if (!img.src) return;
      lightboxTitle.textContent = ref.name || '';
      lightboxImages.innerHTML = '';
      addShot(img.src, '');
      lightbox.classList.remove('hidden');
    });
    box.appendChild(btn);
    return box;
  }
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'secondary drv-btn';
  const icon = driveKind(ref) === 'audio' ? 'M8 5v14l11-7z' : 'M6 2h9l5 5v15H6zM14 2v6h6';
  btn.innerHTML = '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + icon + '"></path></svg>';
  const label = document.createElement('span');
  label.textContent = (driveKind(ref) === 'audio' ? t('drv_voice') + ' — ' + t('drv_play') : (ref.name || t('drv_open_file'))) + ' · ' + driveSizeText(ref.size);
  btn.appendChild(label);
  btn.addEventListener('click', function () {
    /* الصفحة الجديدة بتتفتح قبل الانتظار، عشان المتصفح مايمنعهاش */
    const win = driveKind(ref) === 'file' ? window.open('', '_blank') : null;
    label.textContent = t('drv_loading');
    driveBlobUrl(ref).then(function (url) {
      if (driveKind(ref) === 'audio') {
        const audio = document.createElement('audio');
        audio.controls = true;
        audio.src = url;
        box.replaceChild(audio, btn);
        audio.play().catch(function () {});
      } else {
        label.textContent = ref.name || t('drv_open_file');
        if (win) win.location.href = url; else window.open(url, '_blank');
      }
    }).catch(function (error) {
      if (win) win.close();
      label.textContent = t('drv_open_failed') + error.message;
      err(error);
    });
  });
  box.appendChild(btn);
  return box;
}

export function driveFilesBox(refs) {
  const wrap = document.createElement('div');
  wrap.className = 'drv-files';
  (refs || []).filter(function (r) { return r && r.driveId; }).forEach(function (ref) { wrap.appendChild(driveAttachment(ref)); });
  return wrap;
}

/*
 * زرار "ارفع ملف" لأي فورم: بيرفع أول ما تختار، وبيعرض اللي اترفع
 * بزرار "شيل". clientFn بترجّع إيميل العميل اللي الملفات بتاعته.
 */
function driveAttachPicker(host, clientFn, context, labelKey) {
  if (!host) return null;
  let refs = [];
  const label = document.createElement('label');
  label.className = 'file-pick drv-pick';
  const span = document.createElement('span');
  span.textContent = t(labelKey);
  const input = document.createElement('input');
  input.type = 'file';
  input.multiple = true;
  input.accept = 'image/*,application/pdf,audio/*';
  label.append(span, input);
  const list = document.createElement('div');
  list.className = 'drv-picked';
  const msg = document.createElement('p');
  msg.className = 'message';
  host.append(label, list, msg);
  const draw = function () {
    list.innerHTML = '';
    refs.forEach(function (ref, i) {
      const chip = document.createElement('span');
      chip.className = 'drv-chip';
      chip.textContent = ref.name + ' · ' + driveSizeText(ref.size) + ' ';
      const x = document.createElement('button');
      x.type = 'button';
      x.className = 'link';
      x.textContent = t('drv_remove');
      x.addEventListener('click', function () { refs.splice(i, 1); draw(); });
      chip.appendChild(x);
      list.appendChild(chip);
    });
  };
  input.addEventListener('change', async function () {
    const files = Array.prototype.slice.call(input.files || []);
    input.value = '';
    for (let i = 0; i < files.length; i++) {
      msg.className = 'message';
      msg.textContent = fill('drv_uploading', { name: files[i].name });
      try {
        refs.push(await driveUpload(files[i], clientFn(), context));
        msg.textContent = '';
      } catch (error) {
        msg.className = 'message error';
        msg.textContent = t('drv_failed') + error.message;
      }
      draw();
    }
  });
  return {
    refs: function () { return refs.slice(); },
    reset: function () { refs = []; draw(); msg.textContent = ''; },
    busy: function () { return /…/.test(msg.textContent); }
  };
}

/* ---------- الشات: صورة/ملف وفويس ---------- */

async function sendChatFile(ref, labelKey) {
  await chatPost({ text: '', files: [ref] }, t(labelKey));
}

let voiceRec = null;   /* { recorder, chunks, stream, timer, started, cancelled } */

function voiceRecordingUi(on) {
  const mic = document.getElementById('chat-mic-btn');
  const cancel = document.getElementById('chat-rec-cancel');
  mic.classList.toggle('recording', on);
  mic.title = t(on ? 'chat_rec_stop' : 'chat_rec_start');
  cancel.classList.toggle('hidden', !on);
  document.getElementById('chat-input').classList.toggle('hidden', on);
}

function voiceStop(cancelled) {
  if (!voiceRec) return;
  voiceRec.cancelled = !!cancelled;
  clearInterval(voiceRec.timer);
  try { voiceRec.recorder.stop(); } catch (e) { /* خلاص وقف */ }
}

async function voiceStart() {
  if (!window.MediaRecorder || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    chatMessage.className = 'message error';
    chatMessage.textContent = t('chat_rec_unsupported');
    return;
  }
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (error) {
    chatMessage.className = 'message error';
    chatMessage.textContent = t('chat_rec_denied');
    return;
  }
  const type = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].filter(function (m) {
    return MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m);
  })[0] || '';
  const recorder = type ? new MediaRecorder(stream, { mimeType: type }) : new MediaRecorder(stream);
  voiceRec = { recorder: recorder, chunks: [], stream: stream, started: Date.now(), cancelled: false };
  recorder.addEventListener('dataavailable', function (e) { if (e.data && e.data.size) voiceRec.chunks.push(e.data); });
  recorder.addEventListener('stop', async function () {
    const rec = voiceRec;
    voiceRec = null;
    rec.stream.getTracks().forEach(function (tr) { tr.stop(); });
    voiceRecordingUi(false);
    chatMessage.textContent = '';
    if (rec.cancelled || !rec.chunks.length) return;
    const mime = String(recorder.mimeType || type || 'audio/webm').split(';')[0];
    const blob = new Blob(rec.chunks, { type: mime });
    const file = new File([blob], 'voice-' + Date.now() + (mime === 'audio/mp4' ? '.m4a' : '.webm'), { type: mime });
    chatMessage.className = 'message';
    chatMessage.textContent = fill('drv_uploading', { name: t('drv_voice') });
    try {
      const ref = await driveUpload(file, getChatEmail(), 'chat');
      await sendChatFile(ref, 'chat_voice_msg');
      chatMessage.textContent = '';
    } catch (error) {
      chatMessage.className = 'message error';
      chatMessage.textContent = t('drv_failed') + error.message;
    }
  });
  recorder.start();
  voiceRecordingUi(true);
  voiceRec.timer = setInterval(function () {
    const sec = Math.floor((Date.now() - voiceRec.started) / 1000);
    chatMessage.className = 'message';
    chatMessage.textContent = fill('chat_recording', { t: Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0') });
    if (sec >= 180) voiceStop(false);   /* ٣ دقايق بالكتير */
  }, 500);
}

export function initDrive(deps) {
  ({ t, fill, scriptCall, compressImage, chatPost, addShot,
    lightbox, lightboxTitle, lightboxImages, chatMessage,
    getChatEmail, getClientEmail } = deps);

  injuryFilesPicker = driveAttachPicker(document.getElementById('injury-files-box'), function () { return getClientEmail(); }, 'injury', 'drv_injury_files');
  consultFilesPicker = driveAttachPicker(document.getElementById('client-consult-files'), function () { return getClientEmail(); }, 'consult', 'drv_consult_files');

  (function () {
    const input = document.getElementById('chat-file-input');
    if (!input) return;
    input.addEventListener('change', async function () {
      const files = Array.prototype.slice.call(input.files || []);
      input.value = '';
      for (let i = 0; i < files.length; i++) {
        chatMessage.className = 'message';
        chatMessage.textContent = fill('drv_uploading', { name: files[i].name });
        try {
          const ref = await driveUpload(files[i], getChatEmail(), 'chat');
          await sendChatFile(ref, driveKind(ref) === 'image' ? 'chat_photo_msg' : (driveKind(ref) === 'audio' ? 'chat_voice_msg' : 'chat_file_msg'));
          chatMessage.textContent = '';
        } catch (error) {
          chatMessage.className = 'message error';
          chatMessage.textContent = t('drv_failed') + error.message;
        }
      }
    });
  })();

  (function () {
    const mic = document.getElementById('chat-mic-btn');
    if (!mic) return;
    mic.addEventListener('click', function () { if (voiceRec) voiceStop(false); else voiceStart(); });
    document.getElementById('chat-rec-cancel').addEventListener('click', function () { voiceStop(true); });
  })();
}
