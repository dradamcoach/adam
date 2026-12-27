/*
 * شاشات الساعة: مناطق النبض وخريطة الحصة. تُفتح فوق الصفحة الحالية.
 * تُتاح أيضًا لمتتبع الجري (adam-plus-tools.js) عبر window.adamWatch.
 */
import { zoneFrom, zoneOf, zonePoints, restTarget } from './live-stats.js?v=2';
import { initDetect } from './activity-detect.js?v=31';

const HEART = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7.5-4.6-9-9.3C2 7.4 4.3 5 7.2 5c2 0 3.6 1.1 4.8 2.9C13.2 6.1 14.8 5 16.8 5 19.7 5 22 7.4 21 10.7 19.5 15.4 12 20 12 20z"/></svg>';

const ZONES = [
  ['تعافٍ', 'Recovery', 'إحماء وراحة نشطة', 'Warm-up and active rest'],
  ['خفيف', 'Easy', 'يبني التحمّل ويمكنك الكلام بسهولة', 'Builds endurance, talking is easy'],
  ['متوسط', 'Moderate', 'يقوّي اللياقة القلبية', 'Improves cardio fitness'],
  ['شديد', 'Hard', 'يرفع قدرتك على تحمّل السرعة', 'Raises your speed endurance'],
  ['أقصى جهد', 'Maximum', 'ثوانٍ قليلة، كالعدو السريع', 'Short bursts, like a sprint']
];

export function text(ar, en) {
  return document.documentElement.lang === 'en' ? en : ar;
}

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; });
}

export function clock(sec) {
  sec = Math.round(sec || 0);
  const h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60, s = sec % 60;
  return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0');
}

/* قائمة المناطق الخمس مع الوقت في كل منها، من الأعلى إلى الأدنى */
export function zonesHtml(z, bpm, max) {
  const from = zoneFrom(max);
  const cur = bpm ? zoneOf(bpm, max) : 0;
  const top = Math.max.apply(null, (z || []).concat([1]));
  let h = '';
  for (let i = 4; i >= 0; i--) {
    const range = i === 4 ? text(from[4] + ' فأكثر', from[4] + ' and up')
      : i === 0 ? text('أقل من ' + from[1], 'below ' + from[1])
        : '<bdi dir="ltr">' + from[i] + ' – ' + (from[i + 1] - 1) + '</bdi>';
    const sec = (z || [])[i] || 0;
    h += '<div class="ws-zone z' + (i + 1) + (cur === i + 1 ? ' is-on' : '') + '"><div class="ws-zh"><i>' + (i + 1) + '</i><b>' +
      text(ZONES[i][0], ZONES[i][1]) + '</b><span>' + range + '</span><em>' + clock(sec) + '</em></div>' +
      '<div class="ws-bar"><i style="width:' + Math.round(100 * sec / top) + '%"></i></div><small>' + text(ZONES[i][2], ZONES[i][3]) + '</small></div>';
  }
  return h + '<p class="ws-note">' + text('تُحسب المناطق من أقصى نبض تقديري (220 ناقص العمر) = ' + max + '.',
    'Zones use an estimated maximum heart rate (220 minus age) = ' + max + '.') + '</p>';
}

function sheet(title, body) {
  const old = document.getElementById('ws-sheet');
  if (old) old.remove();
  const el = document.createElement('div');
  el.id = 'ws-sheet';
  el.className = 'ws-sheet';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', title);
  el.innerHTML = '<div class="ws-top"><button type="button" class="ws-close" aria-label="' + text('إغلاق', 'Close') + '">✕</button><h2>' + title + '</h2></div>' + body;
  el.querySelector('.ws-close').addEventListener('click', function () { el.remove(); });
  document.body.appendChild(el);
  return el;
}

export function openZones(z, bpm, max) {
  const now = bpm ? '<div class="ws-now"><b>' + bpm + '</b><div><strong>' + text('أنت في المنطقة ', 'You are in zone ') + zoneOf(bpm, max) +
    '</strong><small>' + HEART + text('نبضة/دقيقة', 'BPM') + '</small></div></div>' : '';
  sheet(text('مناطق النبض', 'Heart rate zones'), now + zonesHtml(z, bpm, max));
}

/* خط نبض الحصة، وفاصل رأسي عند تغيّر التمرين */
function lineSvg(line) {
  if (!line || line.length < 2) return '';
  const w = 340, h = 120, t0 = line[0].t, span = line[line.length - 1].t - t0 || 1;
  const hrs = line.map(function (p) { return p.hr; });
  const lo = Math.min.apply(null, hrs) - 5, hi = Math.max.apply(null, hrs) + 5;
  let cuts = '', name = line[0].name;
  const pts = line.map(function (p) {
    const x = (w * (p.t - t0) / span).toFixed(1);
    if (p.name !== name) { name = p.name; cuts += '<line x1="' + x + '" y1="0" x2="' + x + '" y2="' + h + '"/>'; }
    return x + ',' + (h - (p.hr - lo) / (hi - lo) * h).toFixed(1);
  });
  return '<div class="ws-card"><svg class="ws-line" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" aria-hidden="true"><g>' + cuts + '</g><polyline points="' + pts.join(' ') + '"/></svg></div>';
}

/* خريطة الحصة: نقاط، خط النبض، المناطق، ثم كل تمرين */
export function openMap(day, line) {
  if (!day || !day.sec) {
    sheet(text('خريطة الحصة', 'Workout map'), '<p class="ws-note">' + text('وصّل الساعة وابدأ التمرين لتظهر خريطة الحصة.', 'Connect a watch and train to see your workout map.') + '</p>');
    return;
  }
  const z = day.z || [];
  const kpi = function (v, l) { return '<div><b>' + v + '</b><small>' + l + '</small></div>'; };
  let h = '<div class="ws-points"><b>' + zonePoints(z) + '</b><small>' + text('نقطة ADAM', 'ADAM points') + '</small></div>' +
    '<div class="ws-kpi">' + kpi(clock(day.sec), text('المدة', 'Time')) + kpi(day.avgHr || '--', text('متوسط النبض', 'Avg HR')) +
    kpi(Math.round(day.kcal || 0), text('سعرة تقديرية', 'Est. calories')) + '</div>' + lineSvg(line);
  const top = Math.max.apply(null, z.concat([1]));
  h += '<div class="ws-card ws-mini">' + [4, 3, 2, 1, 0].map(function (i) {
    return '<div class="ws-zrow z' + (i + 1) + '"><span>' + text('المنطقة ', 'Zone ') + (i + 1) + '</span><div class="ws-bar"><i style="width:' + Math.round(100 * (z[i] || 0) / top) + '%"></i></div><em>' + clock(z[i]) + '</em></div>';
  }).join('') + '</div>';
  h += (day.ex || []).map(function (x) {
    return '<div class="ws-card ws-ex"><div><b>' + esc(x.name) + '</b><small>' + clock(x.sec) + ' · ' + text('متوسط ', 'avg ') + (x.avgHr || '--') + ' · ' + text('أعلى ', 'max ') + (x.maxHr || '--') + ' · ' + Math.round(x.kcal || 0) + text(' سعرة', ' kcal') + '</small></div><em>' + zonePoints(x.z) + '</em></div>';
  }).join('');
  h += '<p class="ws-note">' + text('النقاط: لكل دقيقة في المنطقة 2 نقطة، وفي 3 نقطتان، وفي 4 و5 ثلاث نقاط.', 'Points per minute: zone 2 = 1, zone 3 = 2, zones 4 and 5 = 3.') + '</p>';
  sheet(text('خريطة الحصة', 'Workout map'), h);
}

export function installWatch(dev) {
  window.adamWatch = {
    outdoor: false,
    connect: dev.connect,
    connected: dev.connected,
    bpm: dev.bpm,
    maxHr: dev.maxHr,
    restTarget: function () { return restTarget(dev.maxHr()); },
    text: text,
    clock: clock,
    zonesHtml: zonesHtml,
    zoneOf: function (hr) { return zoneOf(hr, dev.maxHr()); },
    openZones: function (z) { openZones(z, dev.bpm(), dev.maxHr()); }
  };
  initDetect();
}
