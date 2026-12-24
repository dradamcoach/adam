/*
 * تقييمات المتخصصين: الجلب والمتوسط ونجوم العرض.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من initReviews().
 */
import { collection, getDocs } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { starIconSvg } from './art.js?v=1';

let db, t;

export function initReviews(deps) {
  ({ db, t } = deps);
}

/* ============================ التقييمات والريفيوهات ============================ */

export let allProviderReviews = [];

export async function fetchAllProviderReviews() {
  try {
    const snapshot = await getDocs(collection(db, 'providerReviews'));
    allProviderReviews = snapshot.docs.map(function (item) {
      return item.data();
    });
  } catch (error) {
    allProviderReviews = [];
  }
}

export function ratingStatsFor(providerEmail) {
  const list = allProviderReviews.filter(function (review) {
    return review.providerEmail === providerEmail;
  });
  if (!list.length) return { avg: 0, count: 0 };
  const sum = list.reduce(function (total, review) {
    return total + (Number(review.rating) || 0);
  }, 0);
  return { avg: sum / list.length, count: list.length };
}

export function starsDisplayMarkup(avg, count, starsOnly) {
  let stars = '';
  for (let i = 1; i <= 5; i++) {
    stars += starIconSvg(i <= Math.round(avg));
  }
  /* تقييم عميل واحد: النجوم بس، من غير «لسه مفيش تقييمات» جنبها */
  if (starsOnly) return '<span class="stars-row">' + stars + '</span>';
  const label = count > 0 ? (avg.toFixed(1) + ' (' + count + ')') : t('no_reviews_yet');
  return '<span class="stars-row">' + stars + '</span><span>' + label + '</span>';
}

