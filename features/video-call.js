/*
 * ADAM — مكالمة فيديو بين العميل ومتخصصه (تصميم C، شاشة 101).
 * WebRTC مباشرة بين الجهازين. الإشارة (العرض والرد) في حقل call على مستند المحادثة
 * نفسه (chats/{email} أو dms/{id})، فمفيش قواعد جديدة. STUN مجاني؛ بعض الشبكات
 * تحتاج خادم TURN (خدمة مدفوعة) وساعتها المكالمة مش هتتصل.
 */
let d;
let call = null; /* المكالمة المفتوحة */
const ICE = [{ urls: 'stun:stun.l.google.com:19302' }];
const RING_MS = 90 * 1000;
const handled = {};

export function bindCalls(deps) { d = deps; }

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}
function btn(cls, text, fn) {
  const b = el('button', cls, text);
  b.type = 'button';
  b.addEventListener('click', fn);
  return b;
}
function base(th) {
  const data = { clientEmail: th.clientEmail };
  if (th.kind === 'dm') data.providerEmail = th.providerEmail;
  return data;
}
function write(th, patch) {
  return d.setDoc(d.threadRef(th), Object.assign(base(th), { call: patch }), { merge: true });
}

/* ننتظر تجميع عناوين الاتصال كلها (أو ٤ ثواني) عشان العرض يتبعت مرة واحدة */
function gathered(pc) {
  return new Promise(function (resolve) {
    if (pc.iceGatheringState === 'complete') return resolve();
    const done = function () { if (pc.iceGatheringState === 'complete') { clearTimeout(timer); resolve(); } };
    const timer = setTimeout(resolve, 4000);
    pc.addEventListener('icegatheringstatechange', done);
  });
}

function screen(name) {
  const v = el('div', 'ov call');
  v.id = 'call-view';
  v.setAttribute('role', 'dialog');
  v.setAttribute('aria-modal', 'true');
  v.setAttribute('aria-label', d.t('call_title'));
  const stage = el('div', 'call-stage');
  const remote = el('video', 'call-remote');
  remote.autoplay = true;
  remote.playsInline = true;
  const local = el('video', 'call-local');
  local.autoplay = true;
  local.playsInline = true;
  local.muted = true;
  const who = el('div', 'call-who', name || '');
  const status = el('div', 'call-status');
  status.setAttribute('aria-live', 'polite');
  stage.append(remote, local, who, status);
  const bar = el('div', 'call-bar');
  v.append(stage, bar);
  document.body.appendChild(v);
  return { v: v, remote: remote, local: local, status: status, bar: bar, who: who, stage: stage, name: name || '' };
}

/* «الصوت يعمل» → سطران: الاسم ثم الحالة */
function twoLine(b, text) {
  const i = text.indexOf(' ');
  b.textContent = '';
  if (i < 0) { b.textContent = text; return b; }
  b.append(el('b', '', text.slice(0, i)), el('small', '', text.slice(i + 1)));
  return b;
}
/* عدّاد المكالمة بجانب الاسم أعلى الشاشة */
function startClock(c) {
  if (c.clock) return;
  const from = Date.now();
  const tick = function () {
    const s = Math.floor((Date.now() - from) / 1000);
    c.ui.who.textContent = (c.ui.name ? c.ui.name + ' · ' : '') + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  };
  tick();
  c.clock = setInterval(tick, 1000);
}
/* تقرير الإصابة المفتوح يظهر للمتخصص — نطمّن العميل */
function reportPill(c) {
  if (!d.reportNote || c.th.clientEmail !== d.me()) return;
  d.reportNote(c.th).then(function (text) {
    if (text && call === c && !c.ui.stage.querySelector('.call-report')) c.ui.stage.appendChild(el('div', 'call-report', text));
  }).catch(function () {});
}

function end(tell) {
  const c = call;
  if (!c) return;
  call = null;
  clearTimeout(c.timer);
  clearInterval(c.clock);
  if (c.stream) c.stream.getTracks().forEach(function (tr) { tr.stop(); });
  if (c.pc) c.pc.close();
  c.ui.v.remove();
  handled[c.id] = true;
  if (tell) write(c.th, { id: c.id, state: 'ended', at: Date.now() }).catch(function () {});
}

function controls(c) {
  c.ui.bar.innerHTML = '';
  function toggle(kind, onKey, offKey) {
    const b = btn('call-btn', '', function () {
      const tracks = c.stream ? c.stream.getTracks().filter(function (x) { return x.kind === kind; }) : [];
      tracks.forEach(function (x) { x.enabled = !x.enabled; });
      const on = tracks.length && tracks[0].enabled;
      twoLine(b, d.t(on ? onKey : offKey));
      b.classList.toggle('off', !on);
    });
    return twoLine(b, d.t(onKey));
  }
  c.ui.bar.append(toggle('audio', 'call_mic_on', 'call_mic_off'), toggle('video', 'call_cam_on', 'call_cam_off'),
    twoLine(btn('call-btn end', '', function () { end(true); }), d.t('call_end')));
}

async function media(c) {
  if (!navigator.mediaDevices || !window.RTCPeerConnection) throw new Error('unsupported');
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: { facingMode: 'user' } });
  if (call !== c) { stream.getTracks().forEach(function (tr) { tr.stop(); }); throw new Error('closed'); }
  c.stream = stream;
  c.ui.local.srcObject = stream;
  const pc = new RTCPeerConnection({ iceServers: d.iceServers || ICE });
  c.pc = pc;
  stream.getTracks().forEach(function (tr) { pc.addTrack(tr, stream); });
  pc.addEventListener('track', function (e) { c.ui.remote.srcObject = e.streams[0]; });
  pc.addEventListener('connectionstatechange', function () {
    if (call !== c) return;
    const s = pc.connectionState;
    if (s === 'connected') { clearTimeout(c.timer); c.ui.status.textContent = ''; startClock(c); }
    else if (s === 'failed') c.ui.status.textContent = d.t('call_no_route');
    else if (s === 'disconnected') c.ui.status.textContent = d.t('call_weak');
  });
  controls(c);
  reportPill(c);
}

function failText(error) {
  if (error && (error.name === 'NotAllowedError' || error.name === 'SecurityError')) return d.t('call_need_perm');
  if (error && (error.name === 'NotFoundError' || error.message === 'unsupported')) return d.t('call_no_camera');
  if (error && error.code === 'permission-denied') return d.t('chat_report_err_perm');
  return d.t('call_failed');
}
function failed(c, error) {
  if (call !== c) return;
  clearInterval(c.clock);
  if (c.stream) c.stream.getTracks().forEach(function (tr) { tr.stop(); });
  if (c.pc) c.pc.close();
  c.ui.status.textContent = failText(error);
  c.ui.bar.innerHTML = '';
  c.ui.bar.appendChild(btn('call-btn end', d.t('call_close'), function () { end(false); }));
}

export async function startCall(th, name) {
  if (call || !th) return;
  const c = { id: 'c' + Date.now() + Math.random().toString(36).slice(2, 6), th: th, ui: screen(name), caller: true };
  call = c;
  c.ui.bar.appendChild(btn('call-btn end', d.t('call_end'), function () { end(!!c.sent); }));
  c.ui.status.textContent = d.t('call_preparing');
  try {
    await media(c);
    await c.pc.setLocalDescription(await c.pc.createOffer());
    await gathered(c.pc);
    if (call !== c) return;
    await write(th, { id: c.id, from: d.me(), state: 'ringing', offer: c.pc.localDescription.sdp, answer: '', at: Date.now() });
    c.sent = true;
    c.ui.status.textContent = d.t('call_ringing');
    c.timer = setTimeout(function () {
      if (call === c) { c.ui.status.textContent = d.t('call_no_answer'); write(th, { id: c.id, state: 'ended', at: Date.now() }).catch(function () {}); }
    }, RING_MS);
    if (d.announce) d.announce(d.t('call_message')).catch(function () {});
  } catch (error) { failed(c, error); }
}

function incoming(th, data, name) {
  const c = { id: data.id, th: th, ui: screen(name), offer: data.offer };
  call = c;
  c.sent = true;
  c.ui.status.textContent = d.t('call_incoming');
  c.ui.bar.append(
    btn('call-btn answer', d.t('call_answer'), async function () {
      clearTimeout(c.timer);
      c.ui.status.textContent = d.t('call_preparing');
      c.ui.bar.innerHTML = '';
      c.ui.bar.appendChild(btn('call-btn end', d.t('call_end'), function () { end(true); }));
      try {
        await media(c);
        await c.pc.setRemoteDescription({ type: 'offer', sdp: c.offer });
        await c.pc.setLocalDescription(await c.pc.createAnswer());
        await gathered(c.pc);
        if (call !== c) return;
        c.answered = true;
        await write(th, { id: c.id, state: 'answered', by: d.me(), answer: c.pc.localDescription.sdp, at: Date.now() });
        c.ui.status.textContent = d.t('call_connecting');
      } catch (error) { failed(c, error); }
    }),
    btn('call-btn end', d.t('call_decline'), function () { end(true); })
  );
  c.timer = setTimeout(function () { if (call === c) end(false); }, RING_MS);
}

/* بتتنادى مع كل تحديث لمستند المحادثة المفتوحة */
export function onThreadCall(th, data, name) {
  const s = data && data.call;
  if (!s || !s.id) return;
  if (call && call.id === s.id) {
    if (s.state === 'ended') end(false);
    else if (s.state === 'answered') {
      if (call.caller && !call.remoteSet && call.pc) {
        call.remoteSet = true;
        clearTimeout(call.timer);
        call.ui.status.textContent = d.t('call_connecting');
        call.pc.setRemoteDescription({ type: 'answer', sdp: s.answer }).catch(function (e) { failed(call, e); });
      } else if (!call.caller && !call.answered) end(false); /* حد تاني من الفريق رد */
    }
    return;
  }
  if (!call && !handled[s.id] && s.state === 'ringing' && s.offer && s.from !== d.me() && Date.now() - Number(s.at || 0) < RING_MS) {
    handled[s.id] = true;
    incoming(th, s, name);
  }
}
