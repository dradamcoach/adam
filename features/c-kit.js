/*
 * أدوات مشتركة لشاشات تصميم C الجديدة.
 * لا تستورد من app.js — تعتمد على DOM والتخزين المحلي وفايربيز عند الحاجة.
 */
import { initializeApp, getApps } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { getFirestore, doc, setDoc, addDoc, collection, getDoc } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { firebaseConfig } from '../firebase-config.js';

export function lang() {
  return document.documentElement.lang === 'en' ? 'en' : 'ar';
}
export function isAr() { return lang() === 'ar'; }
export function L(ar, en) { return isAr() ? ar : en; }

export function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined && text !== null) n.textContent = text;
  return n;
}
export function btn(cls, text, fn) {
  const b = el('button', cls, text);
  b.type = 'button';
  if (fn) b.addEventListener('click', fn);
  return b;
}

export function lsGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw == null) return fallback;
    return JSON.parse(raw);
  } catch (e) { return fallback; }
}
export function lsSet(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* وضع خاص */ }
}

export function todayStamp() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return d.getFullYear() + '-' + m + '-' + day;
}

export function toast(msg) {
  let box = document.getElementById('cplus-toast');
  if (!box) {
    box = el('div', 'cplus-toast');
    box.id = 'cplus-toast';
    box.setAttribute('role', 'status');
    document.body.appendChild(box);
  }
  box.textContent = msg;
  box.classList.add('on');
  clearTimeout(toast.t);
  toast.t = setTimeout(function () { box.classList.remove('on'); }, 4200);
}

export function closeOverlay() {
  const old = document.getElementById('cplus-ov');
  if (old) old.remove();
}

export function openOverlay(opts) {
  closeOverlay();
  const view = el('div', 'ov cplus-ov');
  view.id = 'cplus-ov';
  view.setAttribute('role', 'dialog');
  view.setAttribute('aria-modal', 'true');
  if (opts && opts.label) view.setAttribute('aria-label', opts.label);
  const inner = el('div', 'ov-inner co cplus-inner');
  view.appendChild(inner);
  document.body.appendChild(view);
  const back = btn('link co-back', L('إغلاق', 'Close'), function () {
    if (opts && typeof opts.onClose === 'function') opts.onClose();
    else closeOverlay();
  });
  inner.appendChild(back);
  return { view: view, inner: inner, close: closeOverlay };
}

export function painRow(value, onPick) {
  const wrap = el('div', 'cplus-pain');
  wrap.setAttribute('role', 'group');
  wrap.setAttribute('aria-label', L('شدة الألم من 0 إلى 10', 'Pain from 0 to 10'));
  for (let i = 0; i <= 10; i++) {
    const b = btn('cplus-pain-n' + (Number(value) === i ? ' on' : ''), String(i), function () {
      wrap.querySelectorAll('.cplus-pain-n').forEach(function (x) { x.classList.remove('on'); });
      b.classList.add('on');
      onPick(i);
    });
    b.setAttribute('aria-pressed', Number(value) === i ? 'true' : 'false');
    wrap.appendChild(b);
  }
  return wrap;
}

function app() {
  if (getApps().length) return getApps()[0];
  return initializeApp(firebaseConfig);
}
export function authUser() {
  try { return getAuth(app()).currentUser; } catch (e) { return null; }
}
export function userEmail() {
  const u = authUser();
  return u && u.email ? String(u.email).toLowerCase() : '';
}
export function db() {
  try { return getFirestore(app()); } catch (e) { return null; }
}

export async function fsMerge(col, id, data) {
  const email = userEmail();
  const store = db();
  if (!email || !store || !id) return false;
  try {
    await setDoc(doc(store, col, id), data, { merge: true });
    return true;
  } catch (e) { return false; }
}
export async function fsAdd(col, data) {
  const store = db();
  if (!store) return false;
  try {
    await addDoc(collection(store, col), data);
    return true;
  } catch (e) { return false; }
}
export async function fsRead(col, id) {
  const store = db();
  if (!store || !id) return null;
  try {
    const snap = await getDoc(doc(store, col, id));
    return snap.exists() ? snap.data() : null;
  } catch (e) { return null; }
}

export function clientEmailGuess() {
  return userEmail() || String((window.__adamHomeApi && window.__adamHomeApi.ctx && window.__adamHomeApi.ctx().name) || '') || 'local';
}

export function onLang(fn) {
  const obs = new MutationObserver(function () { fn(); });
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
}

export function whenReady(fn) {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
  else fn();
}
