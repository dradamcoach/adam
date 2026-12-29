/*
 * حكاية ADAM وكارتها في صفحة الترحيب.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من initStory().
 */

import { specialtyName, specialtyIconSvg } from '../providers.js';
import { tourVisible } from './tour.js?v=1';
import { glyph } from './glyphs.js?v=1';

let t, getLang, getProviderEmail, getClientEmail;

export function initStory(deps) {
  ({ t, getLang, getProviderEmail, getClientEmail } = deps);
}

/* ============================================================
   حكاية ADAM — «آدم أول الخلق… وأول الحكاية»
   ------------------------------------------------------------
   الاسم مش مجرد اسم: رحلة معاك من بطن أمك لحد آخر العمر.
   في صفحة الترحيب: كارت بحجم عادي بيلف على الفصول لوحده (المشهد
   المتحرك + اسم الفصل). اللي عايز يشوفها يدوس عليه، فالكارت نفسه
   بيكبر لحد ما يملا الشاشة ويكمّل من نفس الفصل — ١١ فصل، كل فصل
   مشهد SVG مرسوم هنا + الفريق اللي معاك في المرحلة دي.
   مفيش إيموجي: أيقونات المراحل مرسومة بخط واحد (STORY_ICONS).
   ============================================================ */

const STORY_CHAPTERS = [
  { key: 'intro',  c: '#2ee07a', ms: 6500, scene: 'intro' },
  { key: 'womb',   c: '#f472b6', ms: 7000, scene: 'womb',   team: ['coach', 'nutritionist', 'doctor'] },
  { key: 'born',   c: '#7dd3fc', ms: 7000, scene: 'born',   team: ['physio', 'nutritionist', 'doctor'] },
  { key: 'child',  c: '#facc15', ms: 6500, scene: 'child',  team: ['coach', 'nutritionist'] },
  { key: 'strong', c: '#2ee07a', ms: 6500, scene: 'strong', team: ['coach', 'nutritionist', 'sports_medicine'] },
  { key: 'fall',   c: '#fb923c', ms: 7000, scene: 'fall',   team: ['ortho', 'physio', 'rehab'] },
  { key: 'work',   c: '#818cf8', ms: 6500, scene: 'work',   team: ['coach', 'nutritionist', 'doctor'] },
  { key: 'family', c: '#fb7185', ms: 7000, scene: 'family', team: ['coach', 'nutritionist', 'psychologist'] },
  { key: 'old',    c: '#2dd4bf', ms: 7000, scene: 'old',    team: ['doctor', 'pharmacist', 'physio'] },
  { key: 'mind',   c: '#a78bfa', ms: 7000, scene: 'mind',   team: ['psychologist'] },
  { key: 'end',    c: '#2ee07a', ms: 9000, scene: 'end' }
];

/* أيقونات المراحل التسعة (قبل الميلاد ← الدعم النفسي) — خط واحد، viewBox 24 */
const STORY_ICONS = [
  '<path d="M12 19c-4-2.8-8-6-8-10.2C4 5.6 6.3 4 8.7 4c1.4 0 2.7.8 3.3 2 .6-1.2 1.9-2 3.3-2 2.4 0 4.7 1.6 4.7 4.8 0 4.2-4 7.4-8 10.2z"/>',
  '<path d="M10 3h4v3l1.5 2v11a1.5 1.5 0 0 1-1.5 1.5h-4A1.5 1.5 0 0 1 8.5 19V8L10 6z"/><path d="M8.5 11h7"/>',
  '<path d="M12 2l7 7-3 10-4 3-4-3-3-10z"/><path d="M12 2v20M5 9h14"/>',
  '<path d="M3 10v4M6 8.5v7M18 8.5v7M21 10v4M6 12h12"/>',
  '<circle cx="12" cy="12" r="8.5"/><path d="M12 8v8M8 12h8"/>',
  '<rect x="3.5" y="8" width="17" height="11" rx="2"/><path d="M9 8V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v2M3.5 13h17"/>',
  '<circle cx="9" cy="13" r="5"/><circle cx="15" cy="13" r="5"/>',
  '<circle cx="12" cy="12" r="4.5"/><path d="M12 3v2M12 19v2M4 12h2M18 12h2M6 6l1.5 1.5M16.5 16.5L18 18M18 6l-1.5 1.5M7.5 16.5L6 18"/>',
  '<path d="M8 17a4 4 0 1 1 1-7.9 5 5 0 0 1 9.7 1.7A3.3 3.3 0 0 1 18 17z"/><path d="M12 5.5v-2M8.5 7l-1.4-1.4M16 7l1.4-1.4"/>'
];

function storyIcon(inner, cx, cy, size) {
  const k = size / 24;
  return '<g class="sv-ico" transform="translate(' + (cx - size / 2).toFixed(1) + ' ' + (cy - size / 2).toFixed(1) + ') scale(' + k.toFixed(3) + ')">' + inner + '</g>';
}

/* المشاهد — viewBox واحد (320×260) وستايل خط واحد عشان تبان عيلة واحدة */
function storyScene(name) {
  const head = function (x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" class="sv-fill"/>'; };
  const halo = '<circle cx="160" cy="128" r="104" class="sv-halo"/><circle cx="160" cy="128" r="72" class="sv-halo sv-halo2"/>';
  const ground = '<line x1="40" y1="222" x2="280" y2="222" class="sv-ground"/>';
  const S = {
    intro:
      '<path class="sv-life" d="M20 170 C 60 110, 100 210, 140 150 S 220 90, 300 140"/>'
      + STORY_ICONS.map(function (ico, idx) {
        let i = idx;
        const pts = [[34, 158], [66, 142], [98, 172], [132, 158], [166, 130], [198, 112], [232, 110], [264, 124], [292, 138]];
        /* بالعربي الحكاية بتبدأ من اليمين */
        if (getLang() === 'ar') i = pts.length - 1 - i;
        return '<g class="sv-dot" style="animation-delay:' + (0.35 + idx * 0.28) + 's"><circle cx="' + pts[i][0] + '" cy="' + pts[i][1] + '" r="15" class="sv-dotbg"/>' + storyIcon(ico, pts[i][0], pts[i][1], 17) + '</g>';
      }).join('')
      + '<text x="160" y="72" text-anchor="middle" class="sv-word">ADAM</text>',
    womb:
      halo
      + '<g class="sv-breathe">' + head(150, 58, 15)
      + '<path class="sv-line" d="M148 76 C 146 100, 142 130, 146 160"/>'
      + '<path class="sv-line" d="M150 84 C 170 96, 192 112, 190 138 C 188 158, 168 164, 150 160"/>'
      + '<path class="sv-line" d="M150 92 C 160 108, 172 118, 176 128"/>'
      + '<path class="sv-line" d="M146 160 L 138 218 M 152 160 L 162 218"/></g>'
      + '<path class="sv-heart" d="M172 138 c -3 -5 -11 -4 -11 2 c 0 5 7 9 11 12 c 4 -3 11 -7 11 -12 c 0 -6 -8 -7 -11 -2 z"/>'
      + '<path class="sv-ecg" d="M40 238 h70 l10 -18 l12 34 l10 -26 l8 10 h130"/>'
      + '<circle cx="80" cy="90" r="4" class="sv-spark"/><circle cx="240" cy="70" r="3" class="sv-spark" style="animation-delay:1s"/><circle cx="250" cy="150" r="5" class="sv-spark" style="animation-delay:2s"/>',
    born:
      halo
      + '<g class="sv-rock"><path class="sv-line" d="M92 140 C 100 196, 220 196, 228 140"/>'
      + '<path class="sv-line" d="M92 140 H 228"/>'
      + '<ellipse cx="170" cy="150" rx="40" ry="16" class="sv-fill sv-soft"/>' + head(122, 146, 15)
      + '<path class="sv-line" d="M112 190 l -8 22 M 208 190 l 8 22"/></g>'
      + '<path class="sv-star" d="M70 60 l4 9 l9 4 l-9 4 l-4 9 l-4 -9 l-9 -4 l9 -4 z"/>'
      + '<path class="sv-star" style="animation-delay:.8s" d="M250 50 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3 z"/>'
      + '<path class="sv-star" style="animation-delay:1.6s" d="M232 104 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2 z"/>'
      + '<text x="200" y="100" class="sv-z">z</text><text x="214" y="84" class="sv-z" style="animation-delay:.7s">z</text>',
    child:
      halo + ground
      + '<g class="sv-hop">' + head(150, 96, 13)
      + '<line x1="150" y1="110" x2="150" y2="150" class="sv-line"/>'
      + '<g class="sv-swing" style="transform-origin:150px 118px"><line x1="150" y1="118" x2="130" y2="138" class="sv-line"/></g>'
      + '<g class="sv-swing sv-rev" style="transform-origin:150px 118px"><line x1="150" y1="118" x2="170" y2="136" class="sv-line"/></g>'
      + '<g class="sv-swing" style="transform-origin:150px 150px"><line x1="150" y1="150" x2="138" y2="186" class="sv-line"/></g>'
      + '<g class="sv-swing sv-rev" style="transform-origin:150px 150px"><line x1="150" y1="150" x2="164" y2="186" class="sv-line"/></g></g>'
      + '<g class="sv-bounce"><circle cx="222" cy="170" r="16" class="sv-line sv-ball"/><path class="sv-line" d="M208 162 q14 8 28 0 M 222 154 v 32"/></g>'
      + '<line x1="80" y1="140" x2="108" y2="140" class="sv-dash"/><line x1="72" y1="160" x2="104" y2="160" class="sv-dash" style="animation-delay:.3s"/>',
    strong:
      halo + ground
      + '<g class="sv-track"><line x1="20" y1="236" x2="70" y2="236" class="sv-dash"/><line x1="120" y1="236" x2="170" y2="236" class="sv-dash"/><line x1="220" y1="236" x2="270" y2="236" class="sv-dash"/></g>'
      + '<g class="sv-run">' + head(178, 70, 14)
      + '<line x1="172" y1="86" x2="152" y2="140" class="sv-line"/>'
      + '<g class="sv-swing" style="transform-origin:168px 96px"><path d="M168 96 l -26 12 l -10 -14" class="sv-line"/></g>'
      + '<g class="sv-swing sv-rev" style="transform-origin:168px 96px"><path d="M168 96 l 24 10 l 12 -12" class="sv-line"/></g>'
      + '<g class="sv-swing" style="transform-origin:152px 140px"><path d="M152 140 l 26 22 l -6 32" class="sv-line"/></g>'
      + '<g class="sv-swing sv-rev" style="transform-origin:152px 140px"><path d="M152 140 l -22 26 l -22 4" class="sv-line"/></g></g>'
      + '<g class="sv-cycle"><g class="sv-c1"><circle cx="262" cy="64" r="14" class="sv-line"/><path class="sv-line" d="M252 58 q10 6 20 0"/></g>'
      + '<g class="sv-c2"><path class="sv-line" d="M246 64 q8 -8 16 0 t 16 0"/><path class="sv-line" d="M246 74 q8 -8 16 0 t 16 0"/></g>'
      + '<g class="sv-c3"><path class="sv-line" d="M248 64 h28 M 250 56 v16 M 274 56 v16 M 244 60 v8 M 280 60 v8"/></g></g>'
      + '<line x1="70" y1="90" x2="118" y2="90" class="sv-dash"/><line x1="60" y1="112" x2="112" y2="112" class="sv-dash" style="animation-delay:.25s"/>',
    fall:
      halo
      + '<path class="sv-line" d="M112 70 L 158 140"/><path class="sv-line" d="M158 140 L 142 214"/>'
      + '<circle cx="158" cy="140" r="11" class="sv-fill"/>'
      + '<circle cx="158" cy="140" r="22" class="sv-pain"/>'
      + '<circle cx="158" cy="140" r="36" class="sv-ring-bg"/><circle cx="158" cy="140" r="36" class="sv-ring"/>'
      + '<g class="sv-plus"><rect x="214" y="70" width="40" height="40" rx="12" class="sv-fill sv-soft"/><path class="sv-line sv-ink" d="M234 80 v20 M224 90 h20"/></g>'
      + '<g class="sv-rise"><path class="sv-line" d="M226 204 V 150 M 210 166 l 16 -16 l 16 16"/></g>',
    work:
      halo
      + '<g class="sv-stretch">' + head(160, 64, 14)
      + '<line x1="160" y1="80" x2="160" y2="128" class="sv-line"/>'
      + '<g class="sv-armup" style="transform-origin:160px 90px"><path class="sv-line" d="M160 90 l -26 -22"/></g>'
      + '<g class="sv-armup sv-rev" style="transform-origin:160px 90px"><path class="sv-line" d="M160 90 l 26 -22"/></g></g>'
      + '<rect x="104" y="128" width="112" height="62" rx="8" class="sv-line"/><path class="sv-line" d="M92 198 h136"/>'
      + '<path class="sv-bar1 sv-line" d="M124 176 v -14"/><path class="sv-bar2 sv-line" d="M148 176 v -24"/><path class="sv-bar3 sv-line" d="M172 176 v -18"/><path class="sv-bar4 sv-line" d="M196 176 v -30"/>'
      + '<circle cx="256" cy="70" r="22" class="sv-line"/><line x1="256" y1="70" x2="256" y2="56" class="sv-line sv-hand"/><line x1="256" y1="70" x2="266" y2="70" class="sv-line sv-hand2"/>'
      + '<path class="sv-line" d="M52 170 h26 v26 a8 8 0 0 1 -8 8 h-10 a8 8 0 0 1 -8 -8 z"/><path class="sv-steam" d="M60 160 q -6 -8 0 -16"/><path class="sv-steam" style="animation-delay:.6s" d="M70 160 q -6 -8 0 -16"/>',
    family:
      halo
      + '<g class="sv-rings"><circle cx="138" cy="120" r="30" class="sv-line"/><circle cx="180" cy="120" r="30" class="sv-line"/></g>'
      + '<path class="sv-heart sv-float" d="M160 70 c -4 -7 -15 -6 -15 3 c 0 7 10 12 15 16 c 5 -4 15 -9 15 -16 c 0 -9 -11 -10 -15 -3 z"/>'
      + '<g class="sv-kid">' + head(160, 180, 10) + '<line x1="160" y1="191" x2="160" y2="216" class="sv-line"/><path class="sv-line" d="M160 198 l -12 8 M 160 198 l 12 8 M 160 216 l -8 12 M 160 216 l 8 12"/></g>'
      + '<path class="sv-orbit" d="M160 30 a 98 98 0 1 1 -0.1 0"/>',
    old:
      halo + ground
      + '<g class="sv-walk">' + head(146, 72, 14)
      + '<path class="sv-line" d="M150 88 C 158 110, 156 132, 150 150"/>'
      + '<path class="sv-line" d="M154 104 L 178 132 L 180 218"/>'
      + '<g class="sv-swing sv-slow" style="transform-origin:150px 150px"><line x1="150" y1="150" x2="140" y2="216" class="sv-line"/></g>'
      + '<g class="sv-swing sv-slow sv-rev" style="transform-origin:150px 150px"><line x1="150" y1="150" x2="160" y2="216" class="sv-line"/></g></g>'
      + '<g class="sv-float"><rect x="226" y="72" width="40" height="18" rx="9" class="sv-line"/><line x1="246" y1="72" x2="246" y2="90" class="sv-line"/></g>'
      + '<path class="sv-ecg" d="M40 244 h60 l8 -14 l10 26 l8 -20 l6 8 h140"/>'
      + '<circle cx="84" cy="80" r="18" class="sv-sun"/>',
    mind:
      halo
      + '<path class="sv-line" d="M190 214 v -26 c 26 -6 40 -30 34 -58 c -6 -34 -40 -52 -72 -46 c -30 6 -48 34 -44 62 c 2 16 10 26 20 34 v 34"/>'
      + '<g class="sv-cloudy"><path class="sv-line sv-cloud" d="M134 136 a14 14 0 0 1 4 -27 a18 18 0 0 1 34 -4 a13 13 0 0 1 8 25 z"/>'
      + '<line x1="146" y1="146" x2="142" y2="158" class="sv-rain"/><line x1="160" y1="146" x2="156" y2="158" class="sv-rain" style="animation-delay:.3s"/><line x1="174" y1="146" x2="170" y2="158" class="sv-rain" style="animation-delay:.6s"/></g>'
      + '<g class="sv-sunny"><circle cx="160" cy="124" r="15" class="sv-sun"/><g class="sv-rays"><path class="sv-line" d="M160 96 v-8 M160 160 v-8 M132 124 h-8 M196 124 h-8 M140 104 l-6 -6 M186 150 l-6 -6 M180 104 l6 -6 M134 150 l6 -6"/></g></g>',
    end:
      '<g class="sv-wheel">' + STORY_ICONS.map(function (ico, i) {
        const a = (i / STORY_ICONS.length) * Math.PI * 2 - Math.PI / 2;
        const x = 160 + Math.cos(a) * 96, y = 130 + Math.sin(a) * 96;
        return '<g><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="17" class="sv-dotbg"/><g class="sv-up">' + storyIcon(ico, x, y, 18) + '</g></g>';
      }).join('') + '</g>'
      + '<circle cx="160" cy="130" r="96" class="sv-orbit2"/>'
      + '<text x="160" y="140" text-anchor="middle" class="sv-word sv-word2">ADAM</text>'
  };
  return '<svg viewBox="0 0 320 260" class="sv" aria-hidden="true">' + (S[name] || '') + '</svg>';
}

let storyState = null;

function storyRoot() {
  let root = document.querySelector('div#adam-story');
  if (root) return root;
  root = document.createElement('div');
  root.id = 'adam-story';
  root.className = 'story hidden';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.innerHTML = '<div class="st-bg"></div><div class="st-bars"></div>'
    + '<button type="button" class="st-close" aria-label="' + (document.documentElement.lang === "en" ? "Close" : "إغلاق") + '">' + glyph('close', '', '#ffffff') + '</button>'
    + '<div class="st-stage"><div class="st-scene"></div><div class="st-chapter"></div><h2 class="st-title"></h2>'
    + '<p class="st-text"></p><div class="st-team"></div><div class="st-cta"></div></div>'
    + '<button type="button" class="st-tap st-prev" aria-label="' + (document.documentElement.lang === 'en' ? 'Previous' : 'السابق') + '"></button><button type="button" class="st-tap st-next" aria-label="' + (document.documentElement.lang === 'en' ? 'Next' : 'التالي') + '"></button>';
  document.body.appendChild(root);
  root.querySelector('.st-close').addEventListener('click', storyClose);
  /* في RTL: يمين الشاشة = اللي فات، شمالها = اللي جاي (زي ما بنقرا) */
  root.querySelector('.st-prev').addEventListener('click', function () { storyGo(-1); });
  root.querySelector('.st-next').addEventListener('click', function () { storyGo(1); });
  /* الضغطة الطويلة بتوقّف الحكاية زي الستوري */
  ['pointerdown', 'pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) {
    root.addEventListener(ev, function (e) {
      if (!storyState || e.target.closest('.st-close, .st-cta')) return;
      storyPause(ev === 'pointerdown');
    });
  });
  document.addEventListener('keydown', function (e) {
    if (!storyState) return;
    if (e.key === 'Escape') storyClose();
    if (e.key === 'ArrowLeft') storyGo(getLang() === 'ar' ? 1 : -1);
    if (e.key === 'ArrowRight') storyGo(getLang() === 'ar' ? -1 : 1);
  });
  return root;
}

/* مستطيل الكارت كـ clip-path — عشان الشاشة الكاملة «تطلع» من الكارت نفسه وترجعله */
function storyClipOf(el) {
  if (!el) return '';
  const r = el.getBoundingClientRect();
  if (r.bottom <= 0 || r.top >= innerHeight || !r.width) return '';
  const radius = parseFloat(getComputedStyle(el).borderRadius) || 20;
  return 'inset(' + Math.max(0, r.top) + 'px ' + Math.max(0, innerWidth - r.right) + 'px '
    + Math.max(0, innerHeight - r.bottom) + 'px ' + Math.max(0, r.left) + 'px round ' + radius + 'px)';
}

function storyReduced() {
  try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
}

function openStory(from, originEl, startAt) {
  const root = storyRoot();
  root.setAttribute('dir', getLang() === 'ar' ? 'rtl' : 'ltr');
  const bars = root.querySelector('.st-bars');
  bars.innerHTML = STORY_CHAPTERS.map(function () { return '<span><i></i></span>'; }).join('');
  const start = Math.max(0, Math.min(STORY_CHAPTERS.length - 1, startAt || 0));
  storyState = { i: start, from: from || '', origin: originEl || null, timer: null, started: 0, left: 0, paused: false };
  const clip = storyReduced() ? '' : storyClipOf(originEl);
  root.classList.remove('growing', 'shrinking');
  root.style.clipPath = clip || '';
  root.classList.remove('hidden');
  document.body.classList.add('story-open');
  storyShow();
  if (clip) {
    void root.offsetWidth;
    root.classList.add('growing');
    root.style.clipPath = 'inset(0px 0px 0px 0px round 0px)';
    setTimeout(function () { root.classList.remove('growing'); root.style.clipPath = ''; }, 620);
  }
}

export function storyClose() {
  if (!storyState) return;
  clearTimeout(storyState.timer);
  const origin = storyState.origin;
  const at = storyState.i;
  storyState = null;
  const root = storyRoot();
  const done = function () {
    root.classList.add('hidden');
    root.classList.remove('shrinking');
    root.style.clipPath = '';
    document.body.classList.remove('story-open');
    storyCardResume(at);
  };
  const clip = storyReduced() ? '' : storyClipOf(origin);
  if (!clip) { done(); return; }
  root.style.clipPath = 'inset(0px 0px 0px 0px round 0px)';
  void root.offsetWidth;
  root.classList.add('shrinking');
  root.style.clipPath = clip;
  setTimeout(done, 480);
}

function storyGo(d) {
  if (!storyState) return;
  const n = storyState.i + d;
  if (n < 0) { storyShow(); return; }
  if (n >= STORY_CHAPTERS.length) { storyClose(); return; }
  storyState.i = n;
  storyShow();
}

function storyPause(on) {
  const st = storyState;
  if (!st || st.paused === on) return;
  const root = storyRoot();
  const bar = root.querySelectorAll('.st-bars i')[st.i];
  st.paused = on;
  root.classList.toggle('paused', on);
  if (on) {
    clearTimeout(st.timer);
    st.left = Math.max(300, st.left - (Date.now() - st.started));
    if (bar) { const w = getComputedStyle(bar).width; bar.style.transition = 'none'; bar.style.width = w; }
  } else {
    st.started = Date.now();
    if (bar) { void bar.offsetWidth; bar.style.transition = 'width ' + st.left + 'ms linear'; bar.style.width = '100%'; }
    st.timer = setTimeout(function () { storyGo(1); }, st.left);
  }
}

function storyShow() {
  const st = storyState;
  const ch = STORY_CHAPTERS[st.i];
  const root = storyRoot();
  clearTimeout(st.timer);
  root.style.setProperty('--c', ch.c);
  root.classList.remove('paused');
  st.paused = false;
  const k = 'story_' + ch.key;
  const stage = root.querySelector('.st-stage');
  stage.classList.remove('in');
  void stage.offsetWidth;
  stage.classList.add('in');
  root.querySelector('.st-scene').innerHTML = storyScene(ch.scene);
  root.querySelector('.st-chapter').textContent = (st.i > 0 && st.i < STORY_CHAPTERS.length - 1 ? String(st.i).padStart(2, '0') + ' · ' : '') + t(k + '_label');
  root.querySelector('.st-title').textContent = t(k + '_title');
  root.querySelector('.st-text').textContent = t(k + '_text');
  const team = root.querySelector('.st-team');
  team.innerHTML = '';
  (ch.team || []).forEach(function (key, i) {
    const chip = document.createElement('span');
    chip.className = 'st-chip';
    chip.style.animationDelay = (0.9 + i * 0.18) + 's';
    chip.innerHTML = specialtyIconSvg(key);
    chip.appendChild(document.createTextNode(' ' + specialtyName(key, getLang())));
    team.appendChild(chip);
  });
  const cta = root.querySelector('.st-cta');
  cta.innerHTML = '';
  if (ch.key === 'end') {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'st-cta-btn';
    b.textContent = getClientEmail() || getProviderEmail() ? t('story_cta_in') : t('story_cta');
    b.addEventListener('click', function () {
      storyClose();
      const start = document.getElementById('hero2-start-btn');
      if (!getClientEmail() && !getProviderEmail() && start && tourVisible(start)) start.click();
    });
    cta.appendChild(b);
  }
  /* شرايط التقدّم فوق: اللي فات مليان، الحالي بيتملى */
  root.querySelectorAll('.st-bars i').forEach(function (bar, i) {
    bar.style.transition = 'none';
    bar.style.width = i < st.i ? '100%' : '0%';
  });
  const cur = root.querySelectorAll('.st-bars i')[st.i];
  void cur.offsetWidth;
  cur.style.transition = 'width ' + ch.ms + 'ms linear';
  cur.style.width = '100%';
  st.started = Date.now();
  st.left = ch.ms;
  st.timer = setTimeout(function () { storyGo(1); }, ch.ms);
}

/* ============================================================
   كارت الحكاية في صفحة الترحيب — بحجم عادي، بيلف لوحده،
   والدوسة بتكبّره لشاشة كاملة من نفس الفصل
   ============================================================ */
let storyCardI = 0;

let storyCardTimer = null;

let storyCardSeen = true;

function storyCardEl() { return document.querySelector('button#story-card'); }

export function storyCardPaint() {
  const card = storyCardEl();
  if (!card || !card.querySelector('.sc-scene')) return;
  const ch = STORY_CHAPTERS[storyCardI];
  card.style.setProperty('--c', ch.c);
  const scene = card.querySelector('.sc-scene');
  scene.classList.remove('in');
  scene.innerHTML = storyScene(ch.scene);
  void scene.offsetWidth;
  scene.classList.add('in');
  const label = t('story_' + ch.key + '_label');
  const title = t('story_' + ch.key + '_title');
  card.querySelector('.sc-label').textContent = label;
  card.querySelector('.sc-title').textContent = title;
  card.setAttribute('aria-label', [label, title, t('story_card_open')].filter(Boolean).join('. '));
  card.querySelectorAll('.sc-bars i').forEach(function (bar, i) {
    bar.classList.toggle('done', i < storyCardI);
    bar.classList.toggle('on', i === storyCardI);
    bar.style.animationDuration = Math.max(3200, Math.round(ch.ms * 0.62)) + 'ms';
  });
}

function storyCardSchedule() {
  clearTimeout(storyCardTimer);
  storyCardTimer = null;
  if (storyState || !storyCardSeen || document.hidden) return;
  const ch = STORY_CHAPTERS[storyCardI];
  storyCardTimer = setTimeout(function () {
    storyCardI = (storyCardI + 1) % STORY_CHAPTERS.length;
    storyCardPaint();
    storyCardSchedule();
  }, Math.max(3200, Math.round(ch.ms * 0.62)));
}

function storyCardResume(at) {
  if (!storyCardEl()) return;
  if (typeof at === 'number') storyCardI = at;
  storyCardPaint();
  storyCardSchedule();
}

/* بتتنادى بعد تعريف GLYPHS تحت (الأيقونات const ومش متاحة قبل كده) */
export function wireStoryCard() {
  const card = storyCardEl();
  if (!card) return;
  card.innerHTML = '<span class="sc-bars">' + STORY_CHAPTERS.map(function () { return '<i></i>'; }).join('') + '</span>'
    + '<span class="sc-scene" aria-hidden="true"></span>'
    + '<span class="sc-foot"><span class="sc-label"></span><span class="sc-title"></span></span>'
    + '<span class="sc-open">' + glyph('sparkle', '', '#ffffff') + '<span data-t="story_card_open">' + t('story_card_open') + '</span></span>';
  card.addEventListener('click', function () {
    clearTimeout(storyCardTimer);
    openStory('welcome-card', card, storyCardI);
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      storyCardSeen = entries[0].isIntersecting;
      if (storyCardSeen) storyCardSchedule(); else clearTimeout(storyCardTimer);
    }, { threshold: 0.25 }).observe(card);
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) clearTimeout(storyCardTimer); else storyCardSchedule();
  });
  storyCardPaint();
  storyCardSchedule();
}
