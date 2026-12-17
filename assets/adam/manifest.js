/*
 * One map for the ADAM character drawings that already exist in the repo.
 * Drop a replacement file in place, or change a path here. Empty string hides that slot.
 * Slots: hero (already the homepage photo), onboarding, booking, articles, offline, coach.
 */
window.ADAM_CHARACTER = {
  hero: 'assets/landing/adam-hero.jpg',
  onboarding: 'assets/v6/adam-avatar.jpg',
  booking: 'assets/v6/landing/role2-training.png',
  articles: 'assets/landing/adam-hero.jpg',
  offline: 'assets/v6/adam-avatar.jpg',
  coach: 'assets/v6/adam-avatar.jpg'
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
    if (en && img.getAttribute('data-alt-en')) img.alt = img.getAttribute('data-alt-en');
  }
})();
