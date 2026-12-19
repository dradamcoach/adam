/*
 * ADAM character slots. Paths must be files that already exist in adam-images/.
 * An empty string hides that slot. Do not point these at generated art.
 * hero, onboarding, coach, booking, articles, offline, empty
 */
window.ADAM_CHARACTER = {
  hero: 'adam-images/ad-sec-main.jpg',
  onboarding: 'adam-images/ad-sec-warmup.jpg',
  coach: 'adam-images/ad-cat-strength.jpg',
  booking: 'adam-images/ad-sec-cardio.jpg',
  articles: 'adam-images/ad-sec-mobility.jpg',
  offline: 'adam-images/ad-sec-flexibility.jpg',
  empty: 'adam-images/ad-eq-bodyonly.jpg'
};

(function () {
  var map = window.ADAM_CHARACTER || {};
  var q = '';
  try { q = new URLSearchParams(location.search).get('lang') || ''; } catch (e) { q = ''; }
  var en = q === 'en' || (document.documentElement.lang || '').toLowerCase().indexOf('en') === 0;
  var nodes = document.querySelectorAll('[data-adam-slot]');
  for (var i = 0; i < nodes.length; i++) {
    var img = nodes[i];
    var key = img.getAttribute('data-adam-slot');
    if (!Object.prototype.hasOwnProperty.call(map, key)) continue;
    if (!map[key]) {
      img.hidden = true;
      continue;
    }
    img.src = map[key];
    img.decoding = 'async';
    if (key !== 'hero') img.loading = 'lazy';
    if (!img.getAttribute('width')) img.width = 96;
    if (!img.getAttribute('height')) img.height = 96;
    if (en && img.getAttribute('data-alt-en')) img.alt = img.getAttribute('data-alt-en');
  }
})();
