/*
 * أرقام صفحة المتخصص: عدد العملاء (تكتبه الإدارة) وسنين الخبرة (يكتبها صاحبها)
 * في providerStats/{email}. لو قاعدة السيرفر لسه ماتنشرتش فالقراءة بتترفض
 * ومفيش أي حاجة بتظهر.
 */
import { collection, doc, getDocs, setDoc } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getDoc } from './db-read.js?v=1';

const L = (ar, en) => ((document.documentElement.lang || 'ar').indexOf('en') === 0 ? en : ar);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const low = (s) => String(s || '').trim().toLowerCase();

async function read(db, email) {
  const snap = await getDoc(doc(db, 'providerStats', low(email)));
  return snap.exists() ? snap.data() : {};
}

/* مربعات «تقييم · عميل · سنة خبرة» في كارت المتخصص */
export async function providerStatTiles(db, email, rating, box) {
  let data;
  try { data = await read(db, email); } catch (e) { return; }
  const cells = [];
  if (rating && rating.count) cells.push([String(Math.round(rating.avg * 10) / 10), L('التقييم', 'Rating')]);
  if (Number(data.clientCount) > 0) cells.push([String(data.clientCount), L('عملاء', 'Clients')]);
  if (Number(data.yearsExp) > 0) cells.push([String(data.yearsExp), L('سنوات خبرة', 'Years')]);
  if (!cells.length || !box.isConnected) return;
  const tiles = el('div', 'ps-tiles');
  cells.forEach((c) => { const d = el('div'); d.append(el('b', '', c[0]), el('span', '', c[1])); tiles.appendChild(d); });
  box.appendChild(tiles);
}

/* خانة «سنين الخبرة» في الصفحة الرئيسية للمتخصص */
export async function mountYearsField(db, email, host) {
  const old = document.getElementById('ph-years');
  if (old) old.remove();
  let data;
  try { data = await read(db, email); } catch (e) { return; }
  const wrap = el('form', 'ph-years');
  wrap.id = 'ph-years';
  const label = el('label', '', L('سنوات خبرتك (تظهر لعملائك)', 'Your years of experience (clients see it)'));
  const input = el('input');
  input.type = 'number'; input.min = '0'; input.max = '60'; input.inputMode = 'numeric';
  input.value = data.yearsExp === undefined ? '' : data.yearsExp;
  label.appendChild(input);
  const save = el('button', 'secondary', L('حفظ', 'Save'));
  save.type = 'submit';
  wrap.append(label, save);
  wrap.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const n = Math.round(Number(input.value));
    if (input.value === '' || !(n >= 0 && n <= 60)) return;
    try { await setDoc(doc(db, 'providerStats', low(email)), { yearsExp: n }, { merge: true }); save.textContent = L('تم الحفظ', 'Saved'); }
    catch (e) { save.textContent = L('لم يُحفظ', 'Not saved'); }
  });
  host.after(wrap);
}

/* الإدارة: عدّ عملاء كل متخصص من ملفاتهم، وتكتب اللي اتغيّر بس */
export async function syncClientCounts(db, clientDocs) {
  let have;
  try { have = await getDocs(collection(db, 'providerStats')); } catch (e) { return; }
  const old = {};
  have.docs.forEach((d) => { old[d.id] = d.data().clientCount; });
  const sets = {};
  clientDocs.forEach((snap) => {
    const c = snap.data() || {};
    [c.coachEmail].concat(c.teamEmails || []).map(low).filter(Boolean).forEach((e) => { (sets[e] = sets[e] || new Set()).add(snap.id); });
  });
  const emails = new Set(Object.keys(sets).concat(Object.keys(old)));
  for (const e of emails) {
    const n = sets[e] ? sets[e].size : 0;
    if (old[e] === n || (!n && old[e] === undefined)) continue;
    try { await setDoc(doc(db, 'providerStats', e), { clientCount: n }, { merge: true }); } catch (err) { return; }
  }
}
