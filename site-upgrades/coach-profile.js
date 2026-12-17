/*
 * Public coach profile shown on the homepage.
 * TODO (owner): fill the real name, photo, rating, and credentials, then set placeholder to false.
 * Do not invent a rating or certificates. Leave a field empty until you have the real value.
 * Photo: put the file in the repo and set `photo` to its path (jpg, webp, or png).
 * Until a real photo is set, the card shows the ADAM character from adam-images (assets/adam/manifest.js, slot coach).
 * The old stand-in remains at assets/coach/coach-placeholder.svg if that file is missing.
 */
window.ADAM_COACH_PROFILE = {
  placeholder: true,
  nameAr: '',
  nameEn: '',
  roleAr: 'مدرب اللياقة',
  roleEn: 'Fitness coach',
  photo: (window.ADAM_CHARACTER && window.ADAM_CHARACTER.coach) || 'assets/v6/adam-avatar.jpg',
  rating: null,
  ratingCount: null,
  credentials: [
    { ar: '', en: '' },
    { ar: '', en: '' }
  ],
  bioAr: '',
  bioEn: ''
};
