/*
 * قراءة مستند تشتغل من غير إنترنت.
 * getDoc بتاع Firestore من غير نت بيفشل لو المستند «مش موجود»، حتى لو الجهاز عارف
 * إنه مش موجود. الحالة دي كانت بتوقف البرنامج على «تعذّر التحميل» (مثلًا: العميل
 * مالوش مستند متخصص). بنرجع للنسخة المحفوظة بس، ولو مافيهاش حاجة الخطأ بيفضل خطأ،
 * فمابنخمّنش إن مستند فاضي.
 */
import { getDoc as fbGetDoc, getDocFromCache } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

export function getDoc(ref) {
  if (navigator.onLine === false) return getDocFromCache(ref).catch(function () { return fbGetDoc(ref); });
  return fbGetDoc(ref).catch(function (error) {
    if (!error || error.code !== 'unavailable') throw error;
    return getDocFromCache(ref).catch(function () { throw error; });
  });
}
