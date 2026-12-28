/*
 * خصوصية سجلات الفريق: سبب الغياب وملاحظة المدرب وملاحظة اللاعب لا تُكتب في logs
 * (اللي كل الفريق يقرأها) بل في squads/{id}/private/{date}__{email} — يقرأها الجهاز
 * الفني وصاحبها فقط. يبقى في logs علامة excused من غير السبب، عشان الترتيب يطلع واحد
 * عند الكل.
 */
import { doc, collection, getDocs, query, where, deleteField } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

export const SQ_PRIVATE = ['absenceReason', 'coachNote', 'playerNote'];
export const SQ_EXCUSED = ['permission', 'sick', 'injury', 'leave', 'travel'];

export function sqSplitLog(row) {
  const pub = Object.assign({}, row), priv = {};
  SQ_PRIVATE.forEach(function (k) {
    if (pub[k] === undefined) return;
    priv[k] = pub[k];
    delete pub[k];
  });
  if (row.attendance !== undefined) pub.excused = row.attendance === 'absent' && SQ_EXCUSED.indexOf(row.absenceReason) !== -1;
  return { pub: pub, priv: priv };
}

/* الخاص يتكتب الأول: لو القواعد الجديدة لسه ما اتطبقتش، ما نحفظش نص ناقص ولا نكشف حاجة */
export async function sqWriteLog(setDoc, db, squadId, row) {
  const id = row.date + '__' + row.email;
  const p = sqSplitLog(row);
  const hasText = Object.keys(p.priv).some(function (k) { return p.priv[k]; });
  if (Object.keys(p.priv).length) {
    try {
      await setDoc(doc(db, 'squads', squadId, 'private', id), Object.assign({ date: row.date, email: row.email }, p.priv), { merge: true });
    } catch (error) {
      if (hasText) throw error;
    }
  }
  await setDoc(doc(db, 'squads', squadId, 'logs', id), p.pub, { merge: true });
}

export function sqMergePrivate(logs, rows) {
  const by = {};
  rows.forEach(function (r) { by[r.date + '__' + r.email] = r; });
  logs.forEach(function (l) {
    const r = by[l.date + '__' + l.email];
    if (r) SQ_PRIVATE.forEach(function (k) { if (r[k] !== undefined) l[k] = r[k]; });
  });
  return logs;
}

/* الجهاز الفني يقرأ الكل، واللاعب يقرأ مستنداته فقط */
export async function sqLoadPrivate(db, squadId, me, staff) {
  const col = collection(db, 'squads', squadId, 'private');
  const rows = function (snap) { return snap.docs.map(function (d) { return d.data(); }); };
  if (staff) { try { return rows(await getDocs(col)); } catch (e) { /* ليس من الجهاز الفني */ } }
  try { return rows(await getDocs(query(col, where('email', '==', me)))); } catch (e) { return []; }
}

/* البيانات القديمة: أول ما يفتح أحد من الجهاز الفني الفريق، ننقل الخاص من logs ونمسحه منها.
   النسخ أولًا ثم المسح، فلو النقل اترفض (قبل تطبيق القواعد) ما يضيعش شيء */
export async function sqMigratePrivate(setDoc, updateDoc, db, squadId, rawLogs) {
  for (const l of rawLogs) {
    const found = SQ_PRIVATE.filter(function (k) { return l[k] !== undefined; });
    if (!found.length || !l.date || !l.email) continue;
    const id = l.date + '__' + l.email;
    try {
      const move = { date: l.date, email: l.email };
      found.forEach(function (k) { if (l[k]) move[k] = l[k]; });
      if (Object.keys(move).length > 2) await setDoc(doc(db, 'squads', squadId, 'private', id), move, { merge: true });
      const wipe = {};
      found.forEach(function (k) { wipe[k] = deleteField(); });
      if (l.attendance !== undefined) wipe.excused = l.attendance === 'absent' && SQ_EXCUSED.indexOf(l.absenceReason) !== -1;
      await updateDoc(doc(db, 'squads', squadId, 'logs', id), wipe);
    } catch (e) { console.warn('squad private move:', e); return; }
  }
}
