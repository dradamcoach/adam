/*
 * التقييمات من غير إيميل العميل: ratingPublic/{providerEmail__بصمة} فيه المتخصص والنجوم
 * والتاريخ بس. الكود شغال قبل وبعد نشر قواعد السيرفر: قبلها بيقرأ providerReviews زي الأول.
 */
import { collection, doc, getDocs, setDoc, deleteDoc, writeBatch, query, where } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

const denied = (e) => !!e && e.code === 'permission-denied';
const rows = (snap) => snap.docs.map((d) => d.data());

export async function ratingRowId(providerEmail, clientEmail) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(clientEmail));
  return providerEmail + '__' + Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('');
}

const publicRow = (r) => ({ providerEmail: r.providerEmail, rating: r.rating, createdAt: r.createdAt });

/* me: بريد المستخدم · admin: يملأ الصفوف العامة الناقصة للتقييمات القديمة */
export async function loadReviews(db, me, admin) {
  try {
    const all = rows(await getDocs(collection(db, 'providerReviews')));
    if (admin) backfill(db, all).catch(function () {});
    return all;
  } catch (e) {
    if (!denied(e)) throw e;
  }
  /* القواعد الجديدة: النجوم من الصفوف العامة، ونصوصي أنا (أو تقييماتي كمتخصص) كاملة */
  let out = rows(await getDocs(collection(db, 'ratingPublic')));
  const col = collection(db, 'providerReviews');
  const none = function () { return []; };
  const mineAsClient = await getDocs(query(col, where('clientEmail', '==', me))).then(rows, none);
  const aboutMe = await getDocs(query(col, where('providerEmail', '==', me))).then(rows, none);
  if (aboutMe.length) out = out.filter((r) => r.providerEmail !== me);
  mineAsClient.forEach((r) => {
    const i = out.findIndex((x) => x.providerEmail === r.providerEmail && x.createdAt === r.createdAt && x.rating === r.rating && !x.clientEmail);
    if (i !== -1) out.splice(i, 1);
  });
  return out.concat(aboutMe, mineAsClient.filter((r) => r.providerEmail !== me));
}

async function backfill(db, all) {
  const have = new Set((await getDocs(collection(db, 'ratingPublic'))).docs.map((d) => d.id));
  for (const r of all) {
    if (!r.providerEmail || !r.clientEmail || !r.rating) continue;
    const id = await ratingRowId(r.providerEmail, r.clientEmail);
    if (!have.has(id)) await setDoc(doc(db, 'ratingPublic', id), publicRow(r));
  }
}

export async function saveReview(db, review) {
  const ref = doc(db, 'providerReviews', review.providerEmail + '__' + review.clientEmail);
  try {
    const batch = writeBatch(db);
    batch.set(ref, review, { merge: true });
    batch.set(doc(db, 'ratingPublic', await ratingRowId(review.providerEmail, review.clientEmail)), publicRow(review));
    await batch.commit();
  } catch (e) {
    if (!denied(e)) throw e;
    await setDoc(ref, review, { merge: true });
  }
}

/* حذف الحساب: يمسح الصفوف العامة قبل ما تتمسح التقييمات نفسها */
export async function deleteMyRatings(db, me) {
  let mine = [];
  try { mine = rows(await getDocs(query(collection(db, 'providerReviews'), where('clientEmail', '==', me)))); } catch (e) { return; }
  for (const r of mine) {
    try { await deleteDoc(doc(db, 'ratingPublic', await ratingRowId(r.providerEmail, me))); } catch (e) { if (!denied(e)) throw e; }
  }
}
