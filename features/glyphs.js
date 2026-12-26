/*
 * أيقونات ADAM المرسومة (بدل الإيموجي).
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 */

/* ============================================================
   ADAM Glyphs — أيقونات مرسومة مخصوص بدل الإيموجي
   ------------------------------------------------------------
   كل أيقونة طبقتين: شكل ناعم متلوّن (gf) + خط واضح (gs) — «ديوتون».
   اللون بييجي من الأيقونة نفسها (--gc) فبتبان واحدة في أي مكان.
   glyph('flame') بترجع SVG كنص، glyphEl بترجع عنصر.
   emoji قديم محفوظ في الداتا (مسابقات/جوايز) بيتحوّل لأقرب أيقونة.
   ============================================================ */

const GLYPHS = {
  flame:   ['#fb923c', '<path class="gf" d="M12 21.5c-3.9 0-6.6-2.7-6.6-6.3 0-3.2 2.1-5.3 3.6-7.5.3 1.8 1.3 2.9 2.3 3.3.1-3 1.3-5.9 3.7-8 .4 3.1 1.9 4.9 3.2 6.8 1 1.4 1.8 3 1.8 5.3 0 3.7-3.4 6.4-8 6.4z"/><path class="gs" d="M12 21.5c-3.9 0-6.6-2.7-6.6-6.3 0-3.2 2.1-5.3 3.6-7.5.3 1.8 1.3 2.9 2.3 3.3.1-3 1.3-5.9 3.7-8 .4 3.1 1.9 4.9 3.2 6.8 1 1.4 1.8 3 1.8 5.3 0 3.7-3.4 6.4-8 6.4z"/><path class="gs" d="M12 21.5c-1.7 0-2.9-1.2-2.9-2.9 0-1.8 1.5-2.9 2.3-4.4.9 1.2 3.5 2.3 3.5 4.6 0 1.6-1.2 2.7-2.9 2.7z"/>'],
  star:    ['#fbbf24', '<path class="gf gs" d="M12 3.2l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.6l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/>'],
  trophy:  ['#fbbf24', '<path class="gf" d="M7.5 4h9v5a4.5 4.5 0 0 1-9 0z"/><path class="gs" d="M7.5 4h9v5a4.5 4.5 0 0 1-9 0zM7.5 6H5.2a2.6 2.6 0 0 0 2.8 3.5M16.5 6h2.3a2.6 2.6 0 0 1-2.8 3.5M12 13.5V17M8.5 20.5h7M9.5 17h5v3.5h-5z"/>'],
  medal:   ['#fbbf24', '<path class="gs" d="M8.2 3l2.6 6M15.8 3l-2.6 6"/><circle class="gf gs" cx="12" cy="14.8" r="5.4"/><path class="gs" d="M12 12.4l.9 1.8 2 .3-1.4 1.4.3 2-1.8-.9-1.8.9.3-2-1.4-1.4 2-.3z"/>'],
  crown:   ['#facc15', '<path class="gf gs" d="M4.2 17.5L3 8.3l5 3.8L12 5l4 7.1 5-3.8-1.2 9.2z"/><path class="gs" d="M5 20.5h14"/><circle class="gs" cx="12" cy="13.8" r="1.1"/>'],
  gift:    ['#f472b6', '<path class="gf" d="M4.5 10.5h15v10h-15z"/><path class="gs" d="M4.5 10.5h15v10h-15zM3.5 7.5h17v3h-17zM12 7.5v13M12 7.5C10.6 3.8 6.6 3.9 6.6 6c0 1.3 2.4 1.5 5.4 1.5zM12 7.5c1.4-3.7 5.4-3.6 5.4-1.5 0 1.3-2.4 1.5-5.4 1.5z"/>'],
  bolt:    ['#facc15', '<path class="gf gs" d="M13.4 2.5L5 13.4h6l-1 8.1 8.5-11h-6.1z"/>'],
  drop:    ['#38bdf8', '<path class="gf gs" d="M12 3c3.5 4.2 6 7.4 6 10.7A6 6 0 0 1 6 13.7C6 10.4 8.5 7.2 12 3z"/><path class="gs" d="M9.2 14.3a3 3 0 0 0 2.6 2.7"/>'],
  sprout:  ['var(--adam-green)', '<path class="gf gs" d="M12 13.2C12 9.2 9 6.7 4.9 6.7c0 4 3 6.5 7.1 6.5zM12 11c0-3.6 2.7-6.1 6.6-6.1 0 3.6-2.7 6.1-6.6 6.1z"/><path class="gs" d="M12 21v-9.8M8 21h8"/>'],
  gem:     ['#a78bfa', '<path class="gf gs" d="M6.5 4h11L21 9l-9 11.5L3 9z"/><path class="gs" d="M3 9h18M9 4L7.5 9 12 20.5 16.5 9 15 4"/>'],
  hexgem:  ['#67e8f9', '<path class="gf gs" d="M12 2.8l7.8 4.5v9.4L12 21.2l-7.8-4.5V7.3z"/><path class="gs" d="M12 7.2l4.2 2.4v4.8L12 16.8l-4.2-2.4V9.6z"/>'],
  target:  ['#f87171', '<circle class="gf gs" cx="11" cy="13" r="8"/><circle class="gs" cx="11" cy="13" r="4.4"/><circle class="gs" cx="11" cy="13" r="1"/><path class="gs" d="M11 13l8-8M16.2 4.6h3.2v3.2"/>'],
  dumbbell:['var(--adam-green)', '<path class="gf" d="M5.2 7h3v10h-3zM15.8 7h3v10h-3z"/><path class="gs" d="M5.2 7h3v10h-3zM15.8 7h3v10h-3zM8.2 12h7.6M3 9.5v5M21 9.5v5"/>'],
  arm: ['var(--adam-green)', '<path class="gf gs" d="M3.5 20v-4.2c0-2.7 2.3-4.6 4.9-4.1.9-2 3.3-2.6 5-1.3l-.9-3.6a2.3 2.3 0 0 1 4.4-1.2l1.6 5.3c1.3 4.4-1.4 9.1-6.1 9.1z"/><path class="gs" d="M8.4 11.7c.3 1.6 1.9 2.6 3.6 2.2M12.9 6.5l2.6-.8"/>'],
  heart:   ['#fb7185', '<path class="gf gs" d="M12 20s-7.6-4.6-7.6-9.9A4.2 4.2 0 0 1 12 7.6a4.2 4.2 0 0 1 7.6 2.5C19.6 15.4 12 20 12 20z"/>'],
  shield:  ['#60a5fa', '<path class="gf gs" d="M12 3l7.5 3v5.6c0 4.3-3.1 8-7.5 9.4-4.4-1.4-7.5-5.1-7.5-9.4V6z"/><path class="gs" d="M8.8 12l2.2 2.2 4.3-4.4"/>'],
  lock:    ['#94a3b8', '<rect class="gf gs" x="5" y="10.5" width="14" height="10" rx="3"/><path class="gs" d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2.2"/>'],
  camera:  ['#e2e8f0', '<path class="gf gs" d="M4 8.2h3.2L9 5.5h6l1.8 2.7H20a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.2a1 1 0 0 1 1-1z"/><circle class="gs" cx="12" cy="13.6" r="3.6"/>'],
  scan:    ['#38bdf8', '<circle class="gf gs" cx="10.5" cy="10.5" r="6.5"/><path class="gs" d="M15.3 15.3l5 5M7 10.8h1.6l1.1-2.4 1.6 4.6 1-2.2H14"/>'],
  calendar:['#818cf8', '<rect class="gf gs" x="3.5" y="5" width="17" height="15.5" rx="3"/><path class="gs" d="M3.5 10h17M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2"/>'],
  check:   ['var(--adam-green)', '<circle class="gf gs" cx="12" cy="12" r="8.6"/><path class="gs" d="M8 12.3l2.7 2.7 5.3-5.6"/>'],
  close:   ['#94a3b8', '<path class="gs" d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>'],
  pin:     ['#f87171', '<path class="gf gs" d="M12 21s-6.5-6.1-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 14.9 12 21 12 21z"/><circle class="gs" cx="12" cy="9.8" r="2.4"/>'],
  compass: ['var(--adam-green)', '<circle class="gf gs" cx="12" cy="12" r="8.6"/><path class="gs" d="M15.6 8.4l-2 5.2-5.2 2 2-5.2z"/>'],
  bell:    ['#fbbf24', '<path class="gf gs" d="M6 10a6 6 0 0 1 12 0c0 5 2 6.5 2 6.5H4S6 15 6 10z"/><path class="gs" d="M10.2 19.8a2 2 0 0 0 3.6 0"/>'],
  sparkle: ['#c4b5fd', '<path class="gf gs" d="M12 3l1.9 5.6L19.5 10.5l-5.6 1.9L12 18l-1.9-5.6L4.5 10.5l5.6-1.9z"/><path class="gs" d="M19 16.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>'],
  users:   ['#60a5fa', '<circle class="gf gs" cx="9" cy="8.5" r="3.2"/><path class="gf gs" d="M3 19.5c0-3.4 2.7-6 6-6s6 2.6 6 6z"/><circle class="gs" cx="16.6" cy="9.3" r="2.6"/><path class="gs" d="M16.2 14c2.7-.2 4.8 2 4.8 5"/>'],
  rebound: ['var(--adam-green)', '<path class="gf" d="M12 4a8 8 0 1 1-7.4 5"/><path class="gs" d="M4.6 9A8 8 0 1 0 12 4M4.3 4.5v4.6h4.6"/><path class="gs" d="M12 15.5v-7M9.2 11.2L12 8.4l2.8 2.8"/>'],
  steps:   ['#38bdf8', '<path class="gf gs" d="M7.6 3.5c1.8 0 3 2.4 2.8 5.1-.1 1.8-1 2.9-2.6 2.9S5 10.3 5 8.2C5 5.6 6 3.5 7.6 3.5zM16.4 9c1.6 0 2.6 2.1 2.6 4.7 0 2.1-1.2 3.3-2.8 3.3s-2.5-1.1-2.6-2.9C13.4 11.4 14.6 9 16.4 9z"/><path class="gs" d="M6 14.3h4.2M13.8 19.8H18"/>'],
  route:   ['#a3e635', '<circle class="gf gs" cx="6" cy="18" r="2.4"/><circle class="gf gs" cx="18" cy="6" r="2.4"/><path class="gs" d="M8.4 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.6" stroke-dasharray="2.2 2.4"/>'],
  rocket:  ['#f472b6', '<path class="gf gs" d="M14.5 3.5c3 0 6 3 6 6-2 3.8-5 6.4-8.4 7.9L6.6 12C8.1 8.5 10.7 5.5 14.5 3.5z"/><circle class="gs" cx="15" cy="9" r="1.8"/><path class="gs" d="M6.6 12l-3 .9 2.4-4.1 3.7-.6M12.1 17.4l-.9 3 4.1-2.4.6-3.7M6.9 17.1L4 20"/>'],
  comet:   ['#fb923c', '<circle class="gf gs" cx="15.5" cy="8.5" r="4.5"/><path class="gs" d="M12.3 11.7L4 20M10.5 8.7L5.5 13.7M15.3 13.5l-5 5"/>'],
  hundred: ['#f87171', '<circle class="gf gs" cx="12" cy="12" r="8.8"/><path class="gs" d="M6.6 10.4l1.3-.9v5"/><ellipse class="gs" cx="11.6" cy="12" rx="1.5" ry="2.5"/><ellipse class="gs" cx="16" cy="12" rx="1.5" ry="2.5"/>'],
  bowl:    ['var(--adam-green)', '<path class="gf gs" d="M3.5 12h17c0 4.6-3.8 8-8.5 8s-8.5-3.4-8.5-8z"/><path class="gs" d="M8 12c-.4-2.6 1-4.6 3.2-5.2M12.5 12c.2-3 2.2-5.4 5.4-6-.2 2.9-2 5.3-5 6M7 9.2c1.3-.2 2.4.4 3 1.4"/>'],
  chip:    ['#a78bfa', '<rect class="gf gs" x="6" y="6" width="12" height="12" rx="3"/><path class="gs" d="M9.5 3v3M14.5 3v3M9.5 18v3M14.5 18v3M3 9.5h3M3 14.5h3M18 9.5h3M18 14.5h3M10 14.5l2-5 2 5M10.6 13h2.8"/>'],
  grid:    ['var(--adam-green)', '<rect class="gf gs" x="4" y="4" width="7" height="7" rx="2"/><rect class="gs" x="13" y="4" width="7" height="7" rx="2"/><rect class="gs" x="4" y="13" width="7" height="7" rx="2"/><rect class="gf gs" x="13" y="13" width="7" height="7" rx="2"/>'],
  layers:  ['#818cf8', '<path class="gf gs" d="M12 4l8.5 4.5L12 13 3.5 8.5z"/><path class="gs" d="M3.5 12.5L12 17l8.5-4.5M3.5 16.2L12 20.7l8.5-4.5"/>'],
  warning: ['#fbbf24', '<path class="gf gs" d="M12 3.6l9.4 16.4H2.6z"/><path class="gs" d="M12 9.8v4.4M12 17.2v.3"/>'],
  bandage: ['#fb923c', '<rect class="gf gs" x="2.8" y="8.2" width="18.4" height="7.6" rx="3.8" transform="rotate(-40 12 12)"/><path class="gs" d="M10.4 10.4h.1M13.6 10.4h.1M10.4 13.6h.1M13.6 13.6h.1"/>'],
  adam:    ['var(--adam-green)', '<circle class="gf gs" cx="12" cy="12" r="9"/><path class="gs" d="M7.8 16.5L12 7l4.2 9.5M9.4 13.1h5.2"/>'],
  mail:    ['#60a5fa', '<rect class="gf gs" x="3" y="5.5" width="18" height="13" rx="3"/><path class="gs" d="M4 7.5l8 5.6 8-5.6"/>'],
  sun:     ['#fbbf24', '<circle class="gf gs" cx="12" cy="12" r="4.2"/><path class="gs" d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>'],
  moon:    ['#c4b5fd', '<path class="gf gs" d="M19.5 14.6A7.9 7.9 0 0 1 9.4 4.5a7.9 7.9 0 1 0 10.1 10.1z"/>'],
  tag:     ['#f472b6', '<path class="gf gs" d="M3.5 12.3V4.5a1 1 0 0 1 1-1h7.8l8.3 8.3a1.4 1.4 0 0 1 0 2l-6.8 6.8a1.4 1.4 0 0 1-2 0z"/><circle class="gs" cx="8" cy="8" r="1.4"/>'],
  bottle:  ['#38bdf8', '<path class="gf gs" d="M9.5 7.5h5l1.5 3v9a1.5 1.5 0 0 1-1.5 1.5h-5A1.5 1.5 0 0 1 8 19.5v-9z"/><path class="gs" d="M10 3.5h4v4h-4zM8 12.5h8"/>'],
  shirt:   ['var(--adam-green)', '<path class="gf gs" d="M8.5 3.5L3.5 6.5l2 4 2-1v11h9v-11l2 1 2-4-5-3c-.5 1.7-1.8 2.6-3.5 2.6S9 5.2 8.5 3.5z"/>'],
  flag:    ['#f87171', '<path class="gf gs" d="M5.5 4.5c4-2 7 2 11 0v9c-4 2-7-2-11 0z"/><path class="gs" d="M5.5 21V3.5"/>'],
  burst:   ['#facc15', '<path class="gs" d="M12 3v3.5M12 17.5V21M3 12h3.5M17.5 12H21M5.6 5.6l2.5 2.5M15.9 15.9l2.5 2.5M18.4 5.6l-2.5 2.5M8.1 15.9l-2.5 2.5"/><circle class="gf gs" cx="12" cy="12" r="3"/>'],
  home:    ['var(--adam-green)', '<path class="gf gs" d="M4 10.5L12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5H14V15h-4v5.5H5.5A1.5 1.5 0 0 1 4 19z"/>'],
  run:     ['var(--adam-green)', '<circle class="gf gs" cx="15" cy="4.8" r="2"/><path class="gs" d="M9 21l2.6-5.4 2.9 2.4V22M6.6 11.2l3.2-3.3 4.5.6 2.4 3.2 3 .8M9.8 7.9l1.8 7.7M4 14.5l3.4-.4 1.4-2.2"/>'],
  swords: ['#f87171', '<path class="gf gs" d="M12 3l7.5 3v5.6c0 4.3-3.1 8-7.5 9.4-4.4-1.4-7.5-5.1-7.5-9.4V6z"/><path class="gs" d="M12 6.5v12.8M8 9.5l8 6M16 9.5l-8 6"/>'],
  ball:    ['#e2e8f0', '<circle class="gf gs" cx="12" cy="12" r="8.6"/><path class="gs" d="M12 8.2l3.2 2.3-1.2 3.8h-4l-1.2-3.8zM12 3.4v4.8M15.2 10.5l4.6-1.5M14 14.3l2.9 3.9M10 14.3l-2.9 3.9M8.8 10.5L4.2 9"/>'],
  clap:    ['#facc15', '<path class="gf gs" d="M8.6 20.5c-2.7-1.5-4.4-4.6-3.6-7.6l1.3-5a1.3 1.3 0 0 1 2.5.7L8 12l4.1-6.8a1.3 1.3 0 0 1 2.2 1.3L11.8 11l3.6-5.3a1.3 1.3 0 0 1 2.2 1.4L14.4 12l2.6-3a1.3 1.3 0 0 1 2 1.6c-1.7 3-3.3 6.6-5.5 8.9-1.4 1.5-3.4 1.9-4.9 1z"/><path class="gs" d="M16.8 3.5l.8-1.4M19.6 5l1.4-.8M20.5 8h1.4"/>'],
  bag:     ['#60a5fa', '<rect class="gf gs" x="3.5" y="7.5" width="17" height="12.5" rx="3"/><path class="gs" d="M9 7.5V5.8A1.8 1.8 0 0 1 10.8 4h2.4A1.8 1.8 0 0 1 15 5.8v1.7M3.5 12.5h17"/>'],
  rings:   ['#fb7185', '<circle class="gf gs" cx="9" cy="13" r="5.5"/><circle class="gs" cx="15" cy="13" r="5.5"/><path class="gs" d="M9 4.5l1.5 2h-3zM9 6.5V7.5"/>']
};

/* إيموجي قديم (من داتا المسابقات والجوايز) ← أقرب أيقونة */
const EMOJI_GLYPH = {
  '🔥': 'flame', '⭐': 'star', '🌟': 'star', '✨': 'sparkle', '🏆': 'trophy', '🏅': 'medal', '🥇': 'medal', '🥈': 'medal', '🥉': 'medal',
  '👑': 'crown', '🎁': 'gift', '⚡': 'bolt', '💧': 'drop', '🌱': 'sprout', '💎': 'gem', '💠': 'hexgem', '🎯': 'target',
  '🏋️': 'dumbbell', '🏋': 'dumbbell', '💪': 'arm', '🦾': 'arm', '❤️': 'heart', '❤': 'heart', '🛡️': 'shield', '🔒': 'lock',
  '📸': 'camera', '🔍': 'scan', '📅': 'calendar', '✓': 'check', '✅': 'check', '📍': 'pin', '🧭': 'compass', '🔔': 'bell',
  '👥': 'users', '🤝': 'users', '🦅': 'rebound', '👟': 'steps', '🏃': 'run', '🛣️': 'route', '🚀': 'rocket', '☄️': 'comet',
  '🌋': 'flame', '💯': 'hundred', '🥗': 'bowl', '🤖': 'chip', '🧩': 'grid', '🗂️': 'layers', '⚠️': 'warning', '🩹': 'bandage',
  '📩': 'mail', '☀️': 'sun', '🌙': 'moon', '🏷️': 'tag', '🧴': 'bottle', '👕': 'shirt', '⚔️': 'swords', '⚽': 'ball', '👏': 'clap',
  '🏠': 'home', '🐯': 'flag', '🎉': 'burst'
};

export function glyphKey(val, fallback) {
  const v = String(val || '').trim();
  if (GLYPHS[v]) return v;
  if (EMOJI_GLYPH[v]) return EMOJI_GLYPH[v];
  const bare = v.replace(/️/g, '');
  if (EMOJI_GLYPH[bare]) return EMOJI_GLYPH[bare];
  return GLYPHS[fallback] ? fallback : 'sparkle';
}

export function glyph(name, cls, color) {
  const key = glyphKey(name, 'sparkle');
  /* الإيموشنات الجديدة (emojis/*.webp) بألوانها. لو حد طالب لون معيّن (حالة، أبيض على مربع ملوّن، ترتيب الميداليات) بتفضل مرسومة */
  if (!color) return '<img class="glyph glyph-photo' + (cls ? ' ' + cls : '') + '" src="emojis/' + key + '.webp" alt="" aria-hidden="true" decoding="async">';
  const g = GLYPHS[key];
  return '<svg class="glyph' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true" style="--gc:' + (color || g[0]) + '">' + g[1] + '</svg>';
}

export function glyphEl(name, cls, color) {
  const wrap = document.createElement('span');
  wrap.innerHTML = glyph(name, cls, color);
  return wrap.firstChild;
}

/* أيقونة جوه «مربع زجاج» ملوّن — للجولة والمربعات المهمة */
export function glyphChip(name, cls) {
  const key = glyphKey(name, 'sparkle');
  return '<span class="glyph-chip' + (cls ? ' ' + cls : '') + '" style="--gc:' + GLYPHS[key][0] + '">' + glyph(key, '', '#ffffff') + '</span>';
}

/* نسخة من الأيقونة كصورة (للكانفاس بتاع كارت المشاركة) */
export function glyphImage(name, size, color) {
  const g = GLYPHS[glyphKey(name, 'sparkle')];
  const c = color || g[0];
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="' + size + '" height="' + size + '">'
    + '<style>.gf{fill:' + c + ';fill-opacity:.3}.gs{fill:none;stroke:' + c + ';stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}.gf.gs{fill:' + c + ';fill-opacity:.3}</style>'
    + g[1] + '</svg>';
  return new Promise(function (resolve) {
    const img = new Image();
    img.onload = function () { resolve(img); };
    img.onerror = function () { resolve(null); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
}

/* أي عنصر في الصفحة عليه data-glyph بيتملي بالأيقونة */
export function hydrateGlyphs(root) {
  (root || document).querySelectorAll('[data-glyph]').forEach(function (el) {
    if (el.getAttribute('data-glyph-done') === el.getAttribute('data-glyph')) return;
    el.innerHTML = glyph(el.getAttribute('data-glyph'));
    el.setAttribute('data-glyph-done', el.getAttribute('data-glyph'));
  });
}

/* اختيار أيقونة للمسابقة/الجايزة (بدل خانة الإيموجي) */
export const CHAL_GLYPHS = ['trophy', 'star', 'flame', 'drop', 'dumbbell', 'bowl', 'bolt', 'steps', 'run', 'route', 'flag', 'ball', 'target', 'medal', 'crown', 'heart', 'moon', 'sun'];

export const REWARD_GLYPHS = ['gift', 'calendar', 'tag', 'bowl', 'target', 'bottle', 'shirt', 'bag', 'star', 'medal', 'crown', 'heart'];

export function renderGlyphPick(boxId, inputId, keys) {
  const box = document.querySelector('#' + boxId);
  const input = document.querySelector('#' + inputId);
  if (!box || !input) return;
  box.innerHTML = '';
  if (!input.value || !GLYPHS[input.value]) input.value = keys[0];
  keys.forEach(function (k) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'glyph-pick-btn' + (input.value === k ? ' on' : '');
    b.innerHTML = glyph(k);
    b.setAttribute('aria-label', k);
    b.addEventListener('click', function () {
      input.value = k;
      box.querySelectorAll('.glyph-pick-btn').forEach(function (x) { x.classList.toggle('on', x === b); });
    });
    box.appendChild(b);
  });
}
