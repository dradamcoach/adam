/*
 * الحساب الكامل والإنجازات والصحاب والستوري.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من bindSocial() (الدوال get*() بترجّع القيمة الحالية من app.js).
 */
import { doc, collection, getDocs, query, where } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getDoc } from './db-read.js?v=1';
import { COACH_EMAIL } from '../firebase-config.js';
import { glyph } from './glyphs.js?v=2';
import { todayStamp } from './shapes.js?v=3';
import { ENG_LEVELS, ENG_BADGES } from './lists.js?v=5';
import { ENG_RINGS } from './art.js?v=4';
import { greenHex } from './green.js?v=1';

let engShare, setDoc, addDoc, deleteDoc, db, t, fill, todayIndex, clientsScreen, clientScreen, openChatDm, teamEmailsOf, notify, engIsSelf, engDate, engShift, engWeekIdx, engBits, engHash, engDaysWord, engDaysBetween, engDayFromSource, engSaveSoon, engNextCelebration, socAddByCode, socRemove, renderSocBar, renderSocSheet, readLang, readCurrentProviderEmail, readCurrentProviderData, getClientsAll, readClientEmail, getClientRecord, readClientName, getENG_REST, getENG_FIRST_DAYS, getENG_MIN_RECOMPUTE, getENG_KEEP_DAYS, getEngDoc, getEngReady, getEngFirstRun, readEngStats, getEngQueue, getEngShowing, getSocFriendships, getSocPubs, getSocMyCode, getSocLoaded, getEngBonus;

export function bindSocial(deps) {
  ({ engShare, setDoc, addDoc, deleteDoc, db, t, fill, todayIndex, clientsScreen, clientScreen, openChatDm, teamEmailsOf, notify, engIsSelf, engDate, engShift, engWeekIdx, engBits, engHash, engDaysWord, engDaysBetween, engDayFromSource, engSaveSoon, engNextCelebration, socAddByCode, socRemove, renderSocBar, renderSocSheet, readLang, readCurrentProviderEmail, readCurrentProviderData, getClientsAll, readClientEmail, getClientRecord, readClientName, getENG_REST, getENG_FIRST_DAYS, getENG_MIN_RECOMPUTE, getENG_KEEP_DAYS, getEngDoc, getEngReady, getEngFirstRun, readEngStats, getEngQueue, getEngShowing, getSocFriendships, getSocPubs, getSocMyCode, getSocLoaded, getEngBonus } = deps);
}

/* ---------- الحساب الكامل ---------- */

function engLevelIndex(xp) {
  let idx = 0;
  ENG_LEVELS.forEach(function (lv, i) { if (xp >= lv.xp) idx = i; });
  return idx;
}

export function engCompute() {
  const days = Object.assign({}, (getEngDoc() && getEngDoc().days) || {});
  let span = getENG_MIN_RECOMPUTE();
  if (getEngFirstRun()) span = getENG_FIRST_DAYS();
  else if (getEngDoc() && getEngDoc().lastDay) span = Math.min(getENG_FIRST_DAYS(), Math.max(getENG_MIN_RECOMPUTE(), engDaysBetween(getEngDoc().lastDay, todayStamp) + 1));

  let todayInfo = null;
  for (let i = span - 1; i >= 0; i--) {
    const stamp = engShift(todayStamp, -i);
    const r = engDayFromSource(stamp);
    if (i === 0) todayInfo = r;
    days[stamp] = [r.m, r.a, r.k];
  }

  /* أول يوم ليه نشاط حقيقي — قبله مابنحسبش أيام فايتة */
  let start = getEngDoc() && getEngDoc().start;
  if (!start) {
    start = todayStamp;
    Object.keys(days).sort().some(function (s) {
      const m = days[s][0];
      const real = (m & 7) & ~((m & getENG_REST()) ? 1 : 0);
      if (real) { start = s; return true; }
      return false;
    });
  }
  Object.keys(days).forEach(function (s) { if (s < start || s > todayStamp) delete days[s]; });
  const keys = Object.keys(days).sort();
  while (keys.length > getENG_KEEP_DAYS()) delete days[keys.shift()];

  const weekStart = engShift(todayStamp, -todayIndex);
  const lastWeekStart = engShift(weekStart, -7);
  const s = {
    xp: 0, stars: 0, streak: 0, best: 0, trainDays: 0, foodDays: 0, waterDays: 0, km: 0,
    comebacks: 0, perfectWeeks: 0, weekStars: 0, monthStars: 0, weekXp: 0, chests: [], shieldDay: null,
    recap: { stars: 0, train: 0, xp: 0, from: lastWeekStart }, days: days, start: start, today: todayInfo
  };
  const weekStars = {};
  let cur = 0, lastShield = -99, idle = 0, hadActivity = false, i = 0;
  let stamp = start;
  while (stamp <= todayStamp) {
    const d = days[stamp] || [0, 0, 0];
    const m = d[0], a = d[1] & 7;
    const rest = !!(m & getENG_REST());
    const real = (m & 7) & ~(rest ? 1 : 0);
    const closedN = engBits(m & 7);
    const availN = engBits(a);
    const isToday = stamp === todayStamp;
    const star = availN > 0 && real > 0 && (m & a) === a;
    const neutral = availN === 0 || (rest && availN === 1);
    const counts = !neutral && closedN >= Math.min(2, availN) && real > 0;

    let dayXp = 0;
    if ((m & 1) && !rest) dayXp += 10;
    if (m & 2) dayXp += 5;
    if (m & 4) dayXp += 5;
    if (star) dayXp += 10;
    if (star && hadActivity && idle >= 3) { dayXp *= 2; s.comebacks += 1; if (isToday) s.comebackToday = true; }
    if (real > 0) { hadActivity = true; idle = 0; } else if (!neutral && !isToday) idle += 1;

    if (counts) {
      cur += 1;
      if (cur % 7 === 0) {
        const bonus = 20 + (engHash(String(readClientEmail()) + stamp) % 41);
        dayXp += bonus;
        s.chests.push({ day: stamp, n: cur, xp: bonus });
      }
    } else if (isToday || neutral) {
      /* النهارده لسه مخلصش، ويوم الراحة مابيقطعش */
    } else if (cur > 0 && i - lastShield >= 7) {
      lastShield = i;
      s.shieldDay = stamp;
    } else {
      cur = 0;
    }
    s.best = Math.max(s.best, cur);

    if (star) s.stars += 1;
    if ((m & 1) && !rest) s.trainDays += 1;
    if (m & 2) s.foodDays += 1;
    if (m & 4) s.waterDays += 1;
    s.km += d[2] || 0;
    s.xp += dayXp;
    const wk = engShift(stamp, -engWeekIdx(stamp));
    if (star) weekStars[wk] = (weekStars[wk] || 0) + 1;
    if (stamp >= weekStart) { s.weekStars += star ? 1 : 0; s.weekXp += dayXp; }
    if (star && stamp >= todayStamp.slice(0, 8) + '01') s.monthStars += 1;
    if (stamp >= lastWeekStart && stamp < weekStart) {
      s.recap.stars += star ? 1 : 0;
      s.recap.train += ((m & 1) && !rest) ? 1 : 0;
      s.recap.xp += dayXp;
    }
    if (isToday) { s.todayCounts = counts; s.todayStar = star; s.todayXp = dayXp; }
    stamp = engShift(stamp, 1);
    i += 1;
  }
  s.streak = cur;
  s.km = Math.round(s.km * 10) / 10;
  s.perfectWeeks = Object.keys(weekStars).filter(function (k) { return weekStars[k] >= 7; }).length;
  s.shieldReady = (i - 1) - lastShield >= 7;
  s.shieldBack = Math.max(0, 7 - ((i - 1) - lastShield));
  /* نقط هدية من صاحب المنصة (مسابقات، دعوات، مكافآت) */
  s.bonusXp = 0;
  (getEngBonus() || []).forEach(function (b) {
    const xp = Number(b && b.xp) || 0;
    s.bonusXp += xp;
    if (b.day >= weekStart) s.weekXp += xp;
  });
  s.xp += s.bonusXp;
  s.level = engLevelIndex(s.xp);
  s.chestToday = s.chests.filter(function (c) { return c.day === todayStamp; })[0] || null;

  const had = (getEngDoc() && getEngDoc().badges) || {};
  s.badges = Object.assign({}, had);
  ENG_BADGES.forEach(function (b) { if (!s.badges[b.id] && b.ok(s)) s.badges[b.id] = todayStamp; });
  return s;
}

/* ---------- كارت الرئيسية ---------- */

function engRingsLeft(today) {
  const names = [];
  ENG_RINGS.forEach(function (ring) {
    if ((today.a & ring.bit) && !(today.m & ring.bit)) names.push(t('eng_rn_' + ring.key));
  });
  return names.join(t('eng_and'));
}

export function engNudgeText(s) {
  const today = s.today;
  if (!today || !today.a) return '';
  if (s.todayStar) return t('eng_nudge_star');
  const left = engRingsLeft(today);
  if (s.todayCounts) return fill('eng_nudge_counted', { rings: left });
  return fill('eng_nudge_need', { rings: left });
}

export function engLegendItems(s) {
  const today = s.today;
  const items = [];
  if (today.a & 1) {
    items.push({ key: 't', done: !!(today.m & 1), text: (today.m & getENG_REST()) ? t('eng_rest') : Math.round(today.frac[1] * 100) + '%' });
  }
  if (today.a & 2) items.push({ key: 'f', done: !!(today.m & 2), text: today.food[0] + '/' + today.food[1] });
  if (today.a & 4) items.push({ key: 'w', done: !!(today.m & 4), text: today.water[0] + '/' + today.water[1] });
  return items;
}

export function engLevelBlock(s, big) {
  const lv = ENG_LEVELS[s.level];
  const next = ENG_LEVELS[s.level + 1];
  const box = document.createElement('div');
  box.className = 'eng-level' + (big ? ' big' : '');
  const chip = document.createElement('span');
  chip.className = 'eng-lv-chip';
  chip.style.setProperty('--lv', lv.color);
  chip.innerHTML = glyph(lv.icon, '', lv.color);
  chip.appendChild(document.createTextNode(' ' + t('eng_lv_' + lv.id)));
  const pts = document.createElement('span');
  pts.className = 'eng-xp';
  pts.textContent = fill('eng_xp', { n: s.xp });
  const top = document.createElement('div');
  top.className = 'eng-level-top';
  top.append(chip, pts);
  const bar = document.createElement('div');
  bar.className = 'eng-bar';
  const fillEl = document.createElement('i');
  fillEl.style.width = next ? Math.round(((s.xp - lv.xp) / (next.xp - lv.xp)) * 100) + '%' : '100%';
  fillEl.style.background = lv.color;
  bar.appendChild(fillEl);
  const note = document.createElement('small');
  note.className = 'eng-next';
  note.textContent = next ? fill('eng_next', { n: next.xp - s.xp, lvl: t('eng_lv_' + next.id) }) : t('eng_max_level');
  box.append(top, bar, note);
  return box;
}

/* ملخّص الأسبوع اللي فات — بيظهر السبت والحد */
function engRecapKey() { return 'adam-eng-recap:' + (readEngStats() ? readEngStats().recap.from : ''); }

export function renderEngRecap() {
  const box = document.getElementById('eng-recap');
  if (!box) return;
  const s = readEngStats();
  let dismissed = false;
  try { dismissed = !!localStorage.getItem(engRecapKey()); } catch (error) { dismissed = false; }
  const show = !!(getEngReady() && s && todayIndex <= 1 && s.start < s.recap.from && (s.recap.stars || s.recap.train || s.recap.xp) && !dismissed);
  box.classList.toggle('hidden', !show);
  if (!show) return;
  box.innerHTML = '';
  const title = document.createElement('div');
  title.className = 'eng-recap-title';
  title.innerHTML = glyph('calendar') + ' ';
  title.appendChild(document.createTextNode(t('eng_recap_title')));
  const line = document.createElement('div');
  line.className = 'eng-recap-line';
  line.textContent = fill('eng_recap_line', { s: s.recap.stars, t: s.recap.train, x: s.recap.xp });
  const actions = document.createElement('div');
  actions.className = 'eng-recap-actions';
  const share = document.createElement('button');
  share.type = 'button';
  share.className = 'eng-share-btn';
  share.textContent = t('eng_share');
  share.addEventListener('click', function () { engShare('week'); });
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'eng-recap-close';
  close.textContent = t('eng_recap_close');
  close.addEventListener('click', function () {
    try { localStorage.setItem(engRecapKey(), '1'); } catch (error) { /* عادي */ }
    box.classList.add('hidden');
  });
  actions.append(share, close);
  box.append(title, line, actions);
}

export let engSheet;
export function runSocial1() {
/* ---------- شيت الإنجازات ---------- */

engSheet = document.getElementById('eng-sheet');
(function () {
  const close = document.getElementById('eng-close');
  if (close) close.addEventListener('click', closeEngSheet);
  if (engSheet) engSheet.addEventListener('click', function (event) { if (event.target === engSheet) closeEngSheet(); });
})();
(function () {
  const ok = document.getElementById('eng-cel-ok');
  if (!ok) return;
  ok.addEventListener('click', function () {
    document.getElementById('eng-celebrate').classList.add('hidden');
    setTimeout(engNextCelebration, 180);
  });
})();
}

export function openEngSheet() {
  if (!engSheet || !readEngStats()) return;
  renderEngSheet();
  engSheet.classList.remove('hidden');
  document.body.classList.add('focus-open');
}

function closeEngSheet() {
  if (!engSheet) return;
  engSheet.classList.add('hidden');
  document.body.classList.remove('focus-open');
}

function engSection(titleText) {
  const sec = document.createElement('section');
  sec.className = 'eng-sec';
  if (titleText) {
    const h = document.createElement('h3');
    h.textContent = titleText;
    sec.appendChild(h);
  }
  return sec;
}

export function engWeekdayName(stamp) {
  try { return engDate(stamp).toLocaleDateString(readLang() === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { weekday: 'long' }); }
  catch (error) { return stamp; }
}

export function renderEngSheet() {
  const body = document.getElementById('eng-body');
  if (!body || !readEngStats()) return;
  const s = readEngStats();
  body.innerHTML = '';

  /* المستوى */
  const lvSec = engSection('');
  lvSec.classList.add('eng-sec-level');
  const emblem = document.createElement('div');
  emblem.className = 'eng-emblem';
  emblem.style.setProperty('--lv', ENG_LEVELS[s.level].color);
  emblem.innerHTML = glyph(ENG_LEVELS[s.level].icon, '', ENG_LEVELS[s.level].color);
  lvSec.append(emblem, engLevelBlock(s, true));
  body.appendChild(lvSec);

  /* السلسلة */
  const stSec = engSection(t('eng_streak_lbl'));
  const stRow = document.createElement('div');
  stRow.className = 'eng-stat-row';
  [
    ['flame', s.streak, t('eng_now')],
    ['medal', s.best, t('eng_best_lbl')],
    ['star', s.stars, t('eng_stars_lbl')],
    ['dumbbell', s.trainDays, t('eng_train_lbl')]
  ].forEach(function (row) {
    const cell = document.createElement('div');
    cell.className = 'eng-stat';
    const big = document.createElement('strong');
    big.innerHTML = glyph(row[0]) + ' ';
    big.appendChild(document.createTextNode(row[1]));
    const lbl = document.createElement('span');
    lbl.textContent = row[2];
    cell.append(big, lbl);
    stRow.appendChild(cell);
  });
  stSec.appendChild(stRow);
  const shield = document.createElement('p');
  shield.className = 'eng-shield-note';
  shield.textContent = s.shieldReady
    ? t('eng_shield_ready')
    : fill('eng_shield_used', { d: s.shieldDay ? engWeekdayName(s.shieldDay) : '', n: s.shieldBack, w: engDaysWord(s.shieldBack) });
  stSec.appendChild(shield);
  body.appendChild(stSec);

  /* آخر ١٤ يوم */
  const dSec = engSection(t('eng_last14'));
  const strip = document.createElement('div');
  strip.className = 'eng-days';
  for (let i = 13; i >= 0; i--) {
    const stamp = engShift(todayStamp, -i);
    const d = s.days[stamp];
    const cell = document.createElement('div');
    cell.className = 'eng-day';
    const dot = document.createElement('span');
    dot.className = 'eng-dot';
    if (!d || stamp < s.start) dot.classList.add('none');
    else {
      const m = d[0], a = d[1] & 7;
      const rest = !!(m & getENG_REST());
      const real = (m & 7) & ~(rest ? 1 : 0);
      if (engBits(a) && real && (m & a) === a) { dot.classList.add('star'); dot.innerHTML = glyph('star'); }
      else {
        const pct = engBits(a) ? Math.round((engBits(m & 7) / engBits(a)) * 100) : 0;
        dot.style.setProperty('--p', pct + '%');
        if (rest && engBits(a) === 1) dot.classList.add('rest');
      }
    }
    if (stamp === todayStamp) cell.classList.add('today');
    const lbl = document.createElement('small');
    lbl.textContent = String(engDate(stamp).getDate());
    cell.append(dot, lbl);
    strip.appendChild(cell);
  }
  dSec.appendChild(strip);
  body.appendChild(dSec);

  /* الشارات */
  const earned = ENG_BADGES.filter(function (b) { return s.badges[b.id]; }).length;
  const bSec = engSection(t('eng_badges') + ' · ' + fill('eng_badges_count', { a: earned, b: ENG_BADGES.length }));
  const grid = document.createElement('div');
  grid.className = 'eng-badges';
  ENG_BADGES.forEach(function (b) {
    const got = !!s.badges[b.id];
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'eng-badge' + (got ? ' got' : '');
    const ic = document.createElement('span');
    ic.className = 'eng-badge-ic';
    ic.innerHTML = glyph(got ? b.icon : 'lock');
    const name = document.createElement('span');
    name.className = 'eng-badge-name';
    name.textContent = t('eng_b_' + b.id);
    const desc = document.createElement('small');
    desc.textContent = t('eng_bd_' + b.id);
    cell.append(ic, name, desc);
    if (got) cell.addEventListener('click', function () { engShare('badge:' + b.id); });
    grid.appendChild(cell);
  });
  bSec.appendChild(grid);
  body.appendChild(bSec);

  /* شارك */
  const shSec = engSection('');
  const shareBtn = document.createElement('button');
  shareBtn.type = 'button';
  shareBtn.className = 'eng-share-main';
  shareBtn.innerHTML = glyph('camera') + ' ';
  shareBtn.appendChild(document.createTextNode(t('eng_share_card')));
  shareBtn.addEventListener('click', function () { engShare('today'); });
  const hint = document.createElement('p');
  hint.className = 'eng-share-hint';
  hint.textContent = t('eng_share_hint');
  shSec.append(shareBtn, hint);
  body.appendChild(shSec);

  /* إزاي بتكسب نقط */
  const how = document.createElement('details');
  how.className = 'eng-how';
  const sum = document.createElement('summary');
  sum.textContent = t('eng_how_title');
  const txt = document.createElement('p');
  txt.textContent = t('eng_how_body');
  how.append(sum, txt);
  body.appendChild(how);

  /* تذكير بالليل */
  const nudgeRow = document.createElement('label');
  nudgeRow.className = 'eng-nudge-toggle';
  const box = document.createElement('input');
  box.type = 'checkbox';
  box.checked = !getEngDoc() || getEngDoc().nudge !== false;
  box.addEventListener('change', function () {
    if (!getEngDoc()) return;
    getEngDoc().nudge = box.checked;
    engSaveSoon();
  });
  const lbl = document.createElement('span');
  lbl.textContent = t('eng_nudge_toggle');
  nudgeRow.append(box, lbl);
  body.appendChild(nudgeRow);
}

/* ---------- احتفالات وتوست ---------- */

export function engToast(text) {
  const box = document.getElementById('eng-toast');
  if (!box) return;
  box.textContent = text;
  box.classList.remove('hidden');
  box.classList.remove('show');
  void box.offsetWidth;
  box.classList.add('show');
  clearTimeout(box._timer);
  box._timer = setTimeout(function () { box.classList.remove('show'); box.classList.add('hidden'); }, 2600);
}

export function engCelebrate(item) {
  getEngQueue().push(item);
  if (!getEngShowing()) engNextCelebration();
}

export function engConfetti(canvas) {
  if (!canvas || !canvas.getContext) return;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = canvas.getContext('2d');
  const w = canvas.width = canvas.offsetWidth || 360;
  const h = canvas.height = canvas.offsetHeight || 640;
  if (reduce) { ctx.clearRect(0, 0, w, h); return; }
  const colors = [greenHex(), '#f59e0b', '#38bdf8', '#f472b6', '#facc15', '#a78bfa'];
  const bits = [];
  for (let i = 0; i < 110; i++) {
    bits.push({ x: w / 2, y: h * 0.38, vx: (Math.random() - 0.5) * 12, vy: -Math.random() * 13 - 3, s: 4 + Math.random() * 5, c: colors[i % colors.length], r: Math.random() * 6 });
  }
  const until = Date.now() + 1800;
  (function frame() {
    ctx.clearRect(0, 0, w, h);
    bits.forEach(function (p) {
      p.vy += 0.38; p.x += p.vx; p.y += p.vy; p.r += 0.2;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6);
      ctx.restore();
    });
    if (Date.now() < until) requestAnimationFrame(frame);
    else ctx.clearRect(0, 0, w, h);
  })();
}

/* ============================================================
   صحاب ADAM + الستوري
   ------------------------------------------------------------
   الأمان أولًا (مفيش معاكسات):
   - الإضافة بكود الصاحب بس — مفيش بحث بالأسماء ولا قايمة بكل العملاء
   - الطرفين لازم يوافقوا، وبعدين صاحب المنصة (لو الموافقة مفعّلة)
   - مفيش شات بين العملاء خالص — تشجيع جاهز بس
   - الستوري ٢٤ ساعة، ولصحابه بس (أو صحاب هو بيختارهم)
   - زرار بلاغ في كل حتة، وصاحب المنصة يشوف ويمسح أي حاجة
   المجموعات:
   friendCodes/{code}   = { email, name }
   friendships/{a__b}   = { members:[a,b], a, b, from, to, fromName, toName, status, createdAt, updatedAt }
                          status: pending → review (مستني صاحب المنصة) → active
   pub/{email}          = ملخّص يشوفه الصحاب بس (viewers)
   cheers/{from__to__day__type__story}
   stories/{id}         = { owner, name, photo, caption, tag, allow:[...], createdAt, expiresAt }
   reports/{id}         = بلاغات لصاحب المنصة
   appConfig/social     = { approval: true/false }
   ============================================================ */

export const SOC_CHEERS = [
  { type: 'strong', emoji: 'arm' },
  { type: 'fire',   emoji: 'flame' },
  { type: 'clap',   emoji: 'clap' },
  { type: 'star',   emoji: 'star' },
  { type: 'heart',  emoji: 'heart' }
];

export const SOC_MAX_FRIENDS = 40;

const SOC_STORY_HOURS = 24;

const SOC_CODE_ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export let socStories = [];

export let socMyStories = [];

export let socCheersIn = [];

export let socCheersOut = {};

export let socSeenStories = {};

export function socMe() { return String(readClientEmail() || (typeof readCurrentProviderEmail() !== 'undefined' ? readCurrentProviderEmail() : '') || '').toLowerCase(); }

/* الستوري بقت للمدربين والمتخصصين كمان — مش للعملاء بس */
function socIsProvider() { return !readClientEmail() && !!readCurrentProviderEmail(); }

function socTeamEmails() {
  if (socIsProvider() || !getClientRecord()) return [];
  return teamEmailsOf(getClientRecord()).map(function (e) { return String(e || '').toLowerCase(); })
    .filter(function (e, i, all) { return e && e !== socMe() && all.indexOf(e) === i; });
}

export function socPair(a, b) { a = String(a).toLowerCase(); b = String(b).toLowerCase(); return a < b ? a + '__' + b : b + '__' + a; }

export function socShortName(full) {
  const parts = String(full || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '';
  return parts[0] + (parts[1] ? ' ' + parts[1].charAt(0) + '.' : '');
}

export function socOther(f) { return f.a === socMe() ? f.b : f.a; }

export function socOtherName(f) { return f.from === socMe() ? (f.toName || '') : (f.fromName || ''); }

export function socActive() { return getSocFriendships().filter(function (f) { return f.status === 'active'; }); }

export function socActiveEmails() { return socActive().map(socOther); }

function socAgo(iso) {
  const min = Math.max(1, Math.round((Date.now() - Date.parse(iso || '')) / 60000));
  if (min < 60) return fill('soc_ago_min', { n: min });
  return fill('soc_ago_h', { n: Math.round(min / 60) });
}

export function socSeenLoad() {
  try { socSeenStories = JSON.parse(localStorage.getItem('adam-soc-seen:' + socMe()) || '{}') || {}; } catch (e) { socSeenStories = {}; }
}

function socSeenSave() {
  try {
    const keep = {};
    Object.keys(socSeenStories).forEach(function (id) { if (Date.now() - socSeenStories[id] < 2 * 86400000) keep[id] = socSeenStories[id]; });
    localStorage.setItem('adam-soc-seen:' + socMe(), JSON.stringify(keep));
  } catch (e) { /* عادي */ }
}

export async function socMakeCode() {
  for (let tries = 0; tries < 5; tries++) {
    let code = '';
    const bytes = new Uint8Array(7);
    (window.crypto || {}).getRandomValues ? window.crypto.getRandomValues(bytes) : bytes.forEach(function (_, i) { bytes[i] = Math.floor(Math.random() * 255); });
    bytes.forEach(function (b) { code += SOC_CODE_ABC.charAt(b % SOC_CODE_ABC.length); });
    try {
      const ref = doc(db, 'friendCodes', code);
      const existing = await getDoc(ref);
      if (existing.exists()) continue;
      await setDoc(ref, { email: socMe(), name: socShortName(readClientName()), createdAt: new Date().toISOString() });
      return code;
    } catch (e) { /* نجرّب كود تاني */ }
  }
  return '';
}

/* ملخّصي اللي صحابي بيشوفوه — بيتكتب مع حفظ الحلقات ولما الصحاب يتغيروا */
function socPubPayload() {
  const s = readEngStats();
  return {
    name: socShortName(readClientName()),
    code: getSocMyCode() || '',
    level: s ? s.level : 0,
    xp: s ? s.xp : 0,
    streak: s ? s.streak : 0,
    best: s ? s.best : 0,
    stars: s ? s.stars : 0,
    weekStars: s ? s.weekStars : 0,
    weekStart: engShift(todayStamp, -todayIndex),
    day: todayStamp,
    todayMask: s && s.today ? s.today.m : 0,
    todayAvail: s && s.today ? s.today.a : 0,
    viewers: socActiveEmails().slice(0, SOC_MAX_FRIENDS)
  };
}

let socLastPub = '';
/* قاعدة السيرفر لسه ماتعرفش خانات الشهر؟ الكتابة كلها بترترفض، فنبعت من غيرها */
let socMonthOk = null;

export async function socSyncPub() {
  if (!engIsSelf() || !getSocLoaded()) return;
  const payload = socPubPayload();
  const sig = JSON.stringify(payload);
  if (sig === socLastPub) return;
  const full = Object.assign({}, payload, { updatedAt: new Date().toISOString() });
  try {
    if (socMonthOk !== false) {
      const s = readEngStats();
      try {
        await setDoc(doc(db, 'pub', socMe()), Object.assign({}, full, { monthStars: s ? s.monthStars || 0 : 0, monthStart: todayStamp.slice(0, 8) + '01' }));
        socMonthOk = true;
      } catch (e) {
        if (!e || e.code !== 'permission-denied') throw e;
        socMonthOk = false;
      }
    }
    if (socMonthOk === false) await setDoc(doc(db, 'pub', socMe()), full);
    socLastPub = sig;
  } catch (e) { /* المرة الجاية */ }
}

export async function socLoadStories() {
  const me = socMe();
  const now = new Date().toISOString();
  socStories = [];
  socMyStories = [];
  try {
    const snap = await getDocs(query(collection(db, 'stories'), where('allow', 'array-contains', me)));
    socStories = snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); })
      .filter(function (s) {
        if (!(s.expiresAt > now) || s.owner === me) return false;
        /* المتخصص بيشوف أي ستوري اتبعتتله؛ العميل بيشوف صحابه + فريقه (المدرب والمتخصصين) */
        return socIsProvider() || socActiveEmails().indexOf(s.owner) !== -1 || socTeamEmails().indexOf(s.owner) !== -1;
      });
  } catch (e) { socStories = []; }
  try {
    const snap = await getDocs(query(collection(db, 'stories'), where('owner', '==', me)));
    snap.docs.forEach(function (d) {
      const s = Object.assign({ id: d.id }, d.data());
      if (s.expiresAt > now) socMyStories.push(s);
      else deleteDoc(doc(db, 'stories', d.id)).catch(function () {});   /* القديم بيتمسح */
    });
  } catch (e) { socMyStories = []; }
  const byTime = function (a, b) { return String(a.createdAt).localeCompare(String(b.createdAt)); };
  socStories.sort(byTime);
  socMyStories.sort(byTime);
}

export async function socLoadCheers() {
  const me = socMe();
  const today = todayStamp;
  socCheersIn = [];
  socCheersOut = {};
  try {
    const snap = await getDocs(query(collection(db, 'cheers'), where('to', '==', me)));
    snap.docs.forEach(function (d) {
      const c = Object.assign({ id: d.id }, d.data());
      if (c.day >= engShift(today, -1)) socCheersIn.push(c);
      else if (c.day < engShift(today, -7)) deleteDoc(doc(db, 'cheers', d.id)).catch(function () {});
    });
  } catch (e) { socCheersIn = []; }
  try {
    const snap = await getDocs(query(collection(db, 'cheers'), where('from', '==', me)));
    snap.docs.forEach(function (d) {
      const c = d.data();
      if (c.day === today) socCheersOut[c.to + '|' + c.type + '|' + (c.story || '')] = true;
      else if (c.day < engShift(today, -7)) deleteDoc(doc(db, 'cheers', d.id)).catch(function () {});
    });
  } catch (e) { /* عادي */ }
  socCheersIn.sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
  /* تشجيع جديد من آخر مرة فتح */
  let last = '';
  try { last = localStorage.getItem('adam-soc-cheer-seen:' + me) || ''; } catch (e) { last = ''; }
  const fresh = socCheersIn.filter(function (c) { return String(c.createdAt) > last && !c.story; });
  if (fresh.length) {
    const c = fresh[0];
    const cheer = SOC_CHEERS.filter(function (x) { return x.type === c.type; })[0];
    engToast(fill('soc_cheer_toast', { name: c.fromName || '', e: cheer ? t('soc_cheer_' + cheer.type) : '' }) + (fresh.length > 1 ? ' +' + (fresh.length - 1) : ''));
    try { localStorage.setItem('adam-soc-cheer-seen:' + me, String(socCheersIn[0].createdAt)); } catch (e) { /* عادي */ }
  }
}

export let socSheet;
let storySheet;
let storyView;
export function runSocial2() {
/* ---------- لينك صاحبك: ?friend=CODE ---------- */

(function () {
  try {
    const params = new URLSearchParams(location.search);
    const code = (params.get('friend') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
    if (code) localStorage.setItem('adam-friend-code', code);
  } catch (e) { /* عادي */ }
})();
/* ---------- شيت الصحاب ---------- */

socSheet = document.getElementById('soc-sheet');
(function () {
  const close = document.getElementById('soc-close');
  if (close) close.addEventListener('click', closeSocSheet);
  if (socSheet) socSheet.addEventListener('click', function (e) { if (e.target === socSheet) closeSocSheet(); });
})();
/* ---------- كتابة ستوري ---------- */

storySheet = document.getElementById('story-sheet');
(function () {
  const close = document.getElementById('story-close');
  if (close) close.addEventListener('click', closeStoryComposer);
})();
/* ---------- عرض الستوري ---------- */

storyView = document.getElementById('story-view');
}

/* قايمة اختيارات صغيرة بدل confirm/prompt بتوع المتصفح */
export function socMenu(title, options) {
  const old = document.querySelector('.soc-menu');
  if (old) old.remove();
  const wrap = document.createElement('div');
  wrap.className = 'soc-menu';
  const box = document.createElement('div');
  box.className = 'soc-menu-box';
  const h = document.createElement('strong');
  h.textContent = title;
  box.appendChild(h);
  options.concat([{ label: t('soc_cancel'), cancel: true }]).forEach(function (o) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'soc-menu-btn' + (o.danger ? ' danger' : '') + (o.cancel ? ' cancel' : '');
    b.textContent = o.label;
    b.addEventListener('click', function () { wrap.remove(); if (o.run) o.run(); });
    box.appendChild(b);
  });
  wrap.addEventListener('click', function (e) { if (e.target === wrap) wrap.remove(); });
  wrap.appendChild(box);
  document.body.appendChild(wrap);
}

export function socConfirmRemove(f) {
  socMenu(t('soc_remove_confirm'), [{ label: t('soc_remove'), danger: true, run: function () { socRemove(f); } }]);
}

async function socReport(about, story, reason) {
  try {
    await addDoc(collection(db, 'reports'), {
      from: socMe(), about: about, story: story || '', reason: reason || 'other',
      aboutName: (getSocPubs()[about] && getSocPubs()[about].name) || '', createdAt: new Date().toISOString()
    });
    notify(COACH_EMAIL, 'soc_report', { target: 'social_admin', params: function () { return {}; } });
    engToast(t('soc_reported'));
  } catch (e) { engToast(t('problem')); }
}

export function socAskReport(about, story) {
  socMenu(t('soc_report_ask'), ['bother', 'photo', 'fake', 'other'].map(function (r) {
    return { label: t('soc_reason_' + r), run: function () { socReport(about, story, r); } };
  }));
}

export async function socCheer(to, type, story, btn) {
  const me = socMe();
  const key = to + '|' + type + '|' + (story || '');
  if (socCheersOut[key]) return;
  const day = todayStamp;
  const id = me + '__' + to + '__' + day + '__' + type + '__' + (story || '');
  socCheersOut[key] = true;
  if (btn) btn.classList.add('sent');
  try {
    await setDoc(doc(db, 'cheers', id), { from: me, to: to, pair: socPair(me, to), type: type, story: story || '', day: day, fromName: socShortName(readClientName()), createdAt: new Date().toISOString() });
    const cheer = SOC_CHEERS.filter(function (c) { return c.type === type; })[0];
    notify(to, story ? 'story_react' : 'cheer', { target: 'friends', params: function () { return { name: socShortName(readClientName()), e: cheer ? t('soc_cheer_' + cheer.type) : '' }; } });
  } catch (e) {
    socCheersOut[key] = false;
    if (btn) btn.classList.remove('sent');
  }
}

/* ---------- شريط الستوري في الرئيسية ---------- */

export function socStoryOwners() {
  const owners = [];
  socStories.forEach(function (s) { if (owners.indexOf(s.owner) === -1) owners.push(s.owner); });
  /* اللي لسه ماتشافش الأول */
  owners.sort(function (a, b) {
    const ua = socStories.some(function (s) { return s.owner === a && !socSeenStories[s.id]; }) ? 0 : 1;
    const ub = socStories.some(function (s) { return s.owner === b && !socSeenStories[s.id]; }) ? 0 : 1;
    return ua - ub;
  });
  return owners;
}

export function socAvatar(name, cls) {
  const el = document.createElement('span');
  el.className = 'soc-av' + (cls ? ' ' + cls : '');
  el.textContent = (String(name || '?').trim().charAt(0) || '?').toUpperCase();
  return el;
}

export function openSocSheet() {
  if (!socSheet) return;
  renderSocSheet();
  socSheet.classList.remove('hidden');
  document.body.classList.add('focus-open');
}

function closeSocSheet() {
  if (!socSheet) return;
  socSheet.classList.add('hidden');
  document.body.classList.remove('focus-open');
}

export function socMiniRings(pub) {
  const wrap = document.createElement('span');
  wrap.className = 'soc-mini';
  const fresh = pub && pub.day === todayStamp;
  ENG_RINGS.forEach(function (ring) {
    if (!pub || !(pub.todayAvail & ring.bit)) return;
    const d = document.createElement('i');
    d.style.setProperty('--c', ring.color);
    if (fresh && (pub.todayMask & ring.bit)) d.className = 'on';
    wrap.appendChild(d);
  });
  return wrap;
}

/* 226: ترتيب الأصدقاء — الأسبوع / الإجمالي / ناديك (الأصدقاء في نفس الفريق) */
let socRankMode = 'week';

export function renderSocRank(body, ctx) {
  const box = document.createElement('div');
  box.className = 'fr-rank';
  body.appendChild(box);
  drawSocRank(box, ctx || {});
}

function drawSocRank(box, ctx) {
  const L = function (ar, en) { return ctx.lang === 'en' ? en : ar; };
  const make = function (tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  box.innerHTML = '';
  box.appendChild(make('h3', 'fr-title', L('أصدقاؤك', 'Your friends')));
  box.appendChild(make('p', 'tt-sub', socRankMode === 'all' ? L('ترتيب الإجمالي', 'All-time ranking') : socRankMode === 'month' ? L('ترتيب هذا الشهر', 'This month’s ranking') : socRankMode === 'club' ? L('أصدقاؤك في ناديك هذا الأسبوع', 'Friends in your club this week') : L('ترتيب الأسبوع', 'This week')));
  const chips = make('div', 'tt-chips');
  const monthStart = todayStamp.slice(0, 8) + '01';
  const hasMonth = socMonthOk === true || socActive().some(function (f) { const pb = getSocPubs()[socOther(f)]; return !!(pb && pb.monthStart === monthStart); });
  if (!hasMonth && socRankMode === 'month') socRankMode = 'week';
  [['week', L('الأسبوع', 'Week')]].concat(hasMonth ? [['month', L('الشهر', 'Month')]] : [], [['all', L('الإجمالي', 'All time')], ['club', L('ناديك', 'Your club')]]).forEach(function (c) {
    const b = make('button', 'tt-chip' + (socRankMode === c[0] ? ' on' : ''), c[1]);
    b.type = 'button';
    b.addEventListener('click', function () { socRankMode = c[0]; drawSocRank(box, ctx); });
    chips.appendChild(b);
  });
  box.appendChild(chips);

  const weekStart = engShift(todayStamp, -todayIndex);
  const rows = [{ email: socMe(), name: t('soc_you'), pub: socPubPayload(), me: true }];
  socActive().forEach(function (f) {
    const email = socOther(f);
    if (getSocPubs()[email]) rows.push({ email: email, name: getSocPubs()[email].name || socOtherName(f), pub: getSocPubs()[email] });
  });
  const list = make('div', 'tt-list');
  box.appendChild(list);
  const fill = function (shown) {
    const score = function (r) {
      if (socRankMode === 'all') return r.pub.stars || 0;
      if (socRankMode === 'month') return r.me ? ((readEngStats() || {}).monthStars || 0) : (r.pub.monthStart === monthStart ? (r.pub.monthStars || 0) : 0);
      return r.pub.weekStart === weekStart ? (r.pub.weekStars || 0) : 0;
    };
    shown.sort(function (a, b) { return score(b) - score(a) || (b.pub.streak || 0) - (a.pub.streak || 0) || (b.pub.xp || 0) - (a.pub.xp || 0); });
    shown.forEach(function (r) {
      const row = make('div', 'tt-row' + (r.me ? ' first' : ''));
      const txt = make('span');
      txt.append(make('b', '', r.name), make('small', '', L('سلسلة ' + (r.pub.streak || 0) + ' يومًا', (r.pub.streak || 0) + '-day streak')));
      const val = make('em', '', String(score(r)));
      val.insertAdjacentHTML('beforeend', ' ' + glyph('star'));
      row.append(socAvatar(r.name, 'fr-av'), txt, val);
      list.appendChild(row);
    });
    if (rows.length === 1) list.appendChild(make('p', 'soc-empty', t('soc_rank_empty')));
  };
  if (socRankMode !== 'club') fill(rows.slice());
  else if (ctx.mates) {
    ctx.mates().then(function (mates) {
      if (!list.isConnected) return;
      const shown = rows.filter(function (r) { return r.me || mates.indexOf(r.email) !== -1; });
      fill(shown);
      if (shown.length === 1) list.appendChild(make('p', 'soc-empty', L('لا يوجد أصدقاء في فريقك بعد. يظهر هنا أصدقاؤك الذين في نفس النادي أو الفريق.', 'No friends in your team yet. Friends in the same club or team appear here.')));
    });
  }

  const act = make('div', 'fr-act');
  box.appendChild(act);
  if (ctx.latest) {
    ctx.latest().then(function (p) {
      if (!p || !act.isConnected) return;
      act.appendChild(make('h3', 'sv-h', L('آخر نشاط', 'Latest activity')));
      const hero = make('div', 'sv-hero');
      const img = make('img'); img.src = p.photo || 'assets/c/lib-p-running.webp'; img.alt = '';
      const n = (p.likes || []).length;
      hero.append(img, make('b', '', p.caption || p.name || ''), make('small', '', (p.name || '') + ' · ' + L(n === 1 ? 'إعجاب واحد' : n === 2 ? 'إعجابان' : n > 2 && n <= 10 ? n + ' إعجابات' : n + ' إعجابًا', n + (n === 1 ? ' like' : ' likes'))));
      act.appendChild(hero);
    });
  }

  const go = make('button', 'tt-go fr-invite', L('ادعُ صديقك', 'Invite a friend'));
  go.type = 'button';
  go.addEventListener('click', function () { if (ctx.invite) ctx.invite(); });
  box.appendChild(go);
}

function socInviteLink() {
  return 'https://adamxfit.com/?friend=' + encodeURIComponent(getSocMyCode());
}

export function renderSocAdd(body, msg) {
  const mine = document.createElement('div');
  mine.className = 'soc-code-box';
  const lbl = document.createElement('small');
  lbl.textContent = t('soc_my_code');
  const code = document.createElement('strong');
  code.className = 'soc-code';
  code.setAttribute('dir', 'ltr');
  code.textContent = getSocMyCode() || '—';
  const row = document.createElement('div');
  row.className = 'soc-code-actions';
  const wa = document.createElement('a');
  wa.className = 'soc-wa';
  wa.target = '_blank';
  wa.rel = 'noopener';
  wa.href = 'https://wa.me/?text=' + encodeURIComponent(fill('soc_invite_text', { code: getSocMyCode() }) + ' ' + socInviteLink());
  wa.textContent = t('soc_send_wa');
  const copy = document.createElement('button');
  copy.type = 'button';
  copy.className = 'soc-copy';
  copy.textContent = t('soc_copy');
  copy.addEventListener('click', function () {
    try { navigator.clipboard.writeText(socInviteLink()); engToast(t('soc_copied')); } catch (e) { /* عادي */ }
  });
  row.append(wa, copy);
  mine.append(lbl, code, row);
  body.appendChild(mine);

  const h = document.createElement('h3');
  h.textContent = t('soc_add_title');
  body.appendChild(h);
  const input = document.createElement('input');
  input.className = 'soc-code-input';
  input.setAttribute('dir', 'ltr');
  input.autocapitalize = 'characters';
  input.placeholder = t('soc_code_ph');
  input.maxLength = 10;
  const add = document.createElement('button');
  add.type = 'button';
  add.className = 'soc-yes soc-add-btn';
  add.textContent = t('soc_add_btn');
  add.addEventListener('click', function () { socAddByCode(input.value, msg); });
  body.append(input, add);
}

let storyPhoto = '';

let storyTag = '';

function socStoryTags() {
  const s = readEngStats();
  const tags = [];
  if (s && s.streak >= 2) tags.push(fill('soc_tag_streak', { n: s.streak }));
  if (s && s.todayStar) tags.push(t('soc_tag_star'));
  if (s && s.today && (s.today.m & 1) && !(s.today.m & getENG_REST())) tags.push(t('soc_tag_trained'));
  if (s && s.today && (s.today.m & 4)) tags.push(t('soc_tag_water'));
  if (s) tags.push(t('eng_lv_' + ENG_LEVELS[s.level].id));
  ['soc_tag_gym', 'soc_tag_track', 'soc_tag_home', 'soc_tag_meal'].forEach(function (k) { tags.push(t(k)); });
  return tags;
}

export function openStoryComposer() {
  if (!storySheet) return;
  storyPhoto = '';
  storyTag = '';
  renderStoryComposer();
  storySheet.classList.remove('hidden');
  document.body.classList.add('focus-open');
}

function closeStoryComposer() {
  if (!storySheet) return;
  storySheet.classList.add('hidden');
  document.body.classList.remove('focus-open');
}

/* الصورة بتتصغّر على الموبايل نفسه (٨٠٠ بكسل) — كده الستوري خفيفة وسريعة */
function socShrinkPhoto(file) {
  return new Promise(function (resolve, reject) {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = function () {
      const img = new Image();
      img.onerror = reject;
      img.onload = function () {
        const max = 800;
        const ratio = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * ratio);
        c.height = Math.round(img.height * ratio);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        let q = 0.78;
        let out = c.toDataURL('image/jpeg', q);
        while (out.length > 280000 && q > 0.4) { q -= 0.1; out = c.toDataURL('image/jpeg', q); }
        resolve(out);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

let storyToTeam = true;

let storyToClients = true;

function renderStoryComposer() {
  const body = document.getElementById('story-body');
  if (!body) return;
  body.innerHTML = '';
  const provider = socIsProvider();
  const friends = provider ? [] : socActive();
  const team = socTeamEmails();
  const myClients = provider ? (getClientsAll() || []).map(function (c) { return String(c.email).toLowerCase(); }) : [];

  const pick = document.createElement('label');
  pick.className = 'story-pick' + (storyPhoto ? ' has' : '');
  const file = document.createElement('input');
  file.type = 'file';
  file.accept = 'image/*';
  const preview = document.createElement('div');
  preview.className = 'story-preview';
  if (storyPhoto) {
    const img = document.createElement('img');
    img.src = storyPhoto;
    img.alt = '';
    preview.appendChild(img);
    if (storyTag) {
      const chip = document.createElement('span');
      chip.className = 'story-tag';
      chip.textContent = storyTag;
      preview.appendChild(chip);
    }
  } else {
    preview.innerHTML = glyph('camera') + ' ';
    preview.appendChild(document.createTextNode(t('soc_pick_photo')));
  }
  const msg = document.createElement('p');
  msg.className = 'message';
  file.addEventListener('change', async function () {
    const f = file.files && file.files[0];
    if (!f) return;
    msg.textContent = t('soc_photo_loading');
    try {
      storyPhoto = await socShrinkPhoto(f);
    } catch (e) {
      /* صور الآيفون (HEIC) مش كل المتصفحات بتفتحها — نقول بدل ما الزرار يفضل واقف */
      storyPhoto = '';
      renderStoryComposer();
      const m = document.querySelector('#story-body .message');
      if (m) { m.className = 'message error'; m.textContent = t('soc_photo_fail'); }
      return;
    }
    renderStoryComposer();
  });
  pick.append(preview, file);
  body.appendChild(pick);

  if (!provider) {
    const tagsTitle = document.createElement('h3');
    tagsTitle.textContent = t('soc_pick_tag');
    body.appendChild(tagsTitle);
    const tags = document.createElement('div');
    tags.className = 'story-tags';
    socStoryTags().forEach(function (tg) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'story-tag-btn' + (storyTag === tg ? ' on' : '');
      b.textContent = tg;
      b.addEventListener('click', function () { storyTag = storyTag === tg ? '' : tg; renderStoryComposer(); });
      tags.appendChild(b);
    });
    body.appendChild(tags);
  }

  const cap = document.createElement('input');
  cap.className = 'story-cap-input';
  cap.maxLength = 80;
  cap.placeholder = t(provider ? 'soc_caption_ph_coach' : 'soc_caption_ph');
  body.appendChild(cap);

  const audTitle = document.createElement('h3');
  audTitle.textContent = t('soc_audience');
  body.appendChild(audTitle);

  /* مجموعة كاملة بدوسة: «فريقي» للعميل، «كل عملائي» للمدرب */
  const groupLabel = document.createElement('label');
  groupLabel.className = 'story-group';
  const groupCb = document.createElement('input');
  groupCb.type = 'checkbox';
  groupCb.checked = provider ? storyToClients : storyToTeam;
  groupCb.addEventListener('change', function () {
    if (provider) storyToClients = groupCb.checked; else storyToTeam = groupCb.checked;
  });
  const groupTxt = document.createElement('span');
  groupTxt.textContent = provider ? fill('soc_to_clients', { n: myClients.length }) : t('soc_to_team');
  groupLabel.append(groupCb, groupTxt);
  if (provider ? myClients.length : team.length) body.appendChild(groupLabel);

  const aud = document.createElement('div');
  aud.className = 'story-aud';
  friends.forEach(function (f) {
    const email = socOther(f);
    const l = document.createElement('label');
    const c = document.createElement('input');
    c.type = 'checkbox';
    c.checked = true;
    c.value = email;
    const s = document.createElement('span');
    s.textContent = (getSocPubs()[email] && getSocPubs()[email].name) || socOtherName(f);
    l.append(c, s);
    aud.appendChild(l);
  });
  if (friends.length) body.appendChild(aud);
  else if (!provider) {
    const p = document.createElement('p');
    p.className = 'soc-empty';
    p.textContent = t('soc_story_team_hint');
    body.appendChild(p);
  }
  if (provider && !myClients.length) {
    const p = document.createElement('p');
    p.className = 'soc-empty';
    p.textContent = t('soc_no_clients_yet');
    body.appendChild(p);
  }

  const post = document.createElement('button');
  post.type = 'button';
  post.className = 'eng-share-main story-post';
  post.textContent = t('soc_post');
  post.disabled = !storyPhoto;
  post.addEventListener('click', async function () {
    let allow = Array.prototype.slice.call(aud.querySelectorAll('input:checked')).map(function (c) { return c.value; }).slice(0, SOC_MAX_FRIENDS);
    if (provider && groupCb.checked) allow = allow.concat(myClients);
    if (!provider && groupCb.checked) allow = allow.concat(team);
    allow = allow.filter(function (e, i, all) { return e && e !== socMe() && all.indexOf(e) === i; }).slice(0, provider ? 300 : 50);
    if (!allow.length) { msg.className = 'message error'; msg.textContent = t(provider ? 'soc_pick_clients' : 'soc_pick_someone'); return; }
    post.disabled = true;
    msg.className = 'message';
    msg.textContent = t('soc_posting');
    const now = new Date();
    const myName = provider ? String((readCurrentProviderData() && readCurrentProviderData().name) || '') : readClientName();
    const story = {
      owner: socMe(), name: socShortName(myName).slice(0, 40), photo: storyPhoto,
      caption: String(cap.value || '').trim().slice(0, 80), tag: storyTag.slice(0, 60),
      allow: allow, createdAt: now.toISOString(),
      expiresAt: new Date(now.getTime() + SOC_STORY_HOURS * 3600000).toISOString()
    };
    try {
      const ref = await addDoc(collection(db, 'stories'), story);
      socMyStories.push(Object.assign({ id: ref.id }, story));
      closeStoryComposer();
      renderSocBar();
      renderProvSocBar();
      engToast(t('soc_posted'));
    } catch (e) {
      post.disabled = false;
      msg.className = 'message error';
      msg.textContent = t('problem') + ((e && e.message) || '');
    }
  });
  body.append(post, msg);
}

/* ---------- شريط الستوري عند المدرب والمتخصصين ---------- */

let provSocLoaded = false;

export async function provSocLoad() {
  if (!socIsProvider()) return;
  socSeenLoad();
  await socLoadStories();
  provSocLoaded = true;
  renderProvSocBar();
}

function renderProvSocBar() {
  const bar = document.getElementById('prov-soc-bar');
  if (!bar) return;
  if (!provSocLoaded || !socIsProvider()) { bar.classList.add('hidden'); return; }
  bar.classList.remove('hidden');
  bar.innerHTML = '';
  const row = document.createElement('div');
  row.className = 'soc-row';
  const myName = String((readCurrentProviderData() && readCurrentProviderData().name) || readCurrentProviderEmail() || '');
  const mine = document.createElement('button');
  mine.type = 'button';
  mine.className = 'soc-item me' + (socMyStories.length ? ' has' : '');
  const myAv = socAvatar(myName, socMyStories.length ? 'ring seen' : '');
  if (!socMyStories.length) {
    const plus = document.createElement('i');
    plus.className = 'soc-plus';
    plus.textContent = '+';
    myAv.appendChild(plus);
  }
  const myLbl = document.createElement('small');
  myLbl.textContent = socMyStories.length ? t('soc_my_story') : t('soc_add_story');
  mine.append(myAv, myLbl);
  mine.addEventListener('click', function () {
    if (socMyStories.length) openStoryViewer([socMe()], 0);
    else openStoryComposer();
  });
  row.appendChild(mine);
  if (socMyStories.length) {
    const more = document.createElement('button');
    more.type = 'button';
    more.className = 'soc-item add-more';
    const av = socAvatar('+', 'plus-only');
    const lbl = document.createElement('small');
    lbl.textContent = t('soc_add_story');
    more.append(av, lbl);
    more.addEventListener('click', openStoryComposer);
    row.appendChild(more);
  }
  const owners = socStoryOwners();
  owners.forEach(function (email, idx) {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'soc-item';
    const unseen = socStories.some(function (st) { return st.owner === email && !socSeenStories[st.id]; });
    const name = (socStories.filter(function (st) { return st.owner === email; })[0] || {}).name || '';
    const av = socAvatar(name, 'ring' + (unseen ? '' : ' seen'));
    const lbl = document.createElement('small');
    lbl.textContent = String(name).split(' ')[0];
    item.append(av, lbl);
    item.addEventListener('click', function () { openStoryViewer(owners, idx); });
    row.appendChild(item);
  });
  bar.appendChild(row);
}

let svOwners = [];

let svOwnerIdx = 0;

let svIdx = 0;

let svTimer = null;

function svList() {
  const owner = svOwners[svOwnerIdx];
  return owner === socMe() ? socMyStories : socStories.filter(function (s) { return s.owner === owner; });
}

export function openStoryViewer(owners, idx) {
  if (!storyView) return;
  svOwners = owners;
  svOwnerIdx = idx;
  const list = svList();
  svIdx = Math.max(0, list.findIndex(function (s) { return !socSeenStories[s.id]; }));
  storyView.classList.remove('hidden');
  document.body.classList.add('focus-open');
  renderStoryView();
}

function closeStoryViewer() {
  clearTimeout(svTimer);
  if (!storyView) return;
  storyView.classList.add('hidden');
  document.body.classList.remove('focus-open');
  renderSocBar();
  renderProvSocBar();
}

function svNext(step) {
  const list = svList();
  svIdx += step;
  if (svIdx >= list.length) { svOwnerIdx += 1; svIdx = 0; }
  if (svIdx < 0) {
    if (svOwnerIdx > 0) { svOwnerIdx -= 1; svIdx = Math.max(0, svList().length - 1); } else svIdx = 0;
  }
  if (svOwnerIdx >= svOwners.length || !svList().length) { closeStoryViewer(); return; }
  renderStoryView();
}

function renderStoryView() {
  clearTimeout(svTimer);
  const list = svList();
  const s = list[svIdx];
  if (!s) { closeStoryViewer(); return; }
  socSeenStories[s.id] = Date.now();
  socSeenSave();
  const mine = s.owner === socMe();
  storyView.innerHTML = '';
  const bars = document.createElement('div');
  bars.className = 'sv-bars';
  list.forEach(function (_, i) {
    const b = document.createElement('i');
    if (i < svIdx) b.className = 'done';
    if (i === svIdx) b.className = 'now';
    bars.appendChild(b);
  });
  const head = document.createElement('div');
  head.className = 'sv-head';
  const nm = document.createElement('strong');
  nm.textContent = mine ? t('soc_you') : (s.name || '');
  const ago = document.createElement('small');
  ago.textContent = socAgo(s.createdAt);
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'sv-close';
  close.innerHTML = glyph('close', '', '#ffffff');
  close.setAttribute('aria-label', t('focus_close'));
  close.addEventListener('click', closeStoryViewer);
  head.append(socAvatar(s.name), nm, ago, close);

  const stage = document.createElement('div');
  stage.className = 'sv-stage';
  if (String(s.photo || '').indexOf('data:image/jpeg;base64,') === 0) {
    const img = document.createElement('img');
    img.src = s.photo;
    img.alt = '';
    stage.appendChild(img);
  }
  if (s.tag) {
    const chip = document.createElement('span');
    chip.className = 'story-tag';
    chip.textContent = s.tag;
    stage.appendChild(chip);
  }
  if (s.caption) {
    const cap = document.createElement('p');
    cap.className = 'sv-caption';
    cap.textContent = s.caption;
    stage.appendChild(cap);
  }
  const left = document.createElement('button');
  left.type = 'button';
  left.className = 'sv-tap prev';
  left.setAttribute('aria-label', '‹');
  left.addEventListener('click', function () { svNext(readLang() === 'ar' ? 1 : -1); });
  const right = document.createElement('button');
  right.type = 'button';
  right.className = 'sv-tap next';
  right.setAttribute('aria-label', '›');
  right.addEventListener('click', function () { svNext(readLang() === 'ar' ? -1 : 1); });
  stage.append(left, right);

  const foot = document.createElement('div');
  foot.className = 'sv-foot';
  if (mine) {
    const seenBy = document.createElement('small');
    seenBy.textContent = fill('soc_story_for', { n: (s.allow || []).length });
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'sv-del';
    del.textContent = t('soc_delete_story');
    del.addEventListener('click', async function () {
      try { await deleteDoc(doc(db, 'stories', s.id)); } catch (e) { /* عادي */ }
      socMyStories = socMyStories.filter(function (x) { return x.id !== s.id; });
      if (!socMyStories.length) closeStoryViewer(); else { svIdx = Math.min(svIdx, socMyStories.length - 1); renderStoryView(); }
    });
    foot.append(seenBy, del);
  } else {
    /* ستوري من المدرب أو من عميل للفريق: الرد بيروح في الشات الخاص */
    const friend = !socIsProvider() && socActiveEmails().indexOf(s.owner) !== -1;
    if (!friend) {
      const reply = document.createElement('button');
      reply.type = 'button';
      reply.className = 'sv-reply';
      reply.textContent = t('soc_reply_chat');
      reply.addEventListener('click', function () {
        closeStoryViewer();
        if (socIsProvider()) openChatDm(s.owner, readCurrentProviderEmail(), clientsScreen, { name: s.name });
        else openChatDm(readClientEmail(), s.owner, clientScreen, { name: s.name });
      });
      foot.appendChild(reply);
    }
    if (friend) SOC_CHEERS.forEach(function (c) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'soc-cheer' + (socCheersOut[s.owner + '|' + c.type + '|' + s.id] ? ' sent' : '');
      b.innerHTML = glyph(c.emoji);
      b.setAttribute('aria-label', t('soc_cheer_' + c.type));
      b.addEventListener('click', function () { socCheer(s.owner, c.type, s.id, b); });
      foot.appendChild(b);
    });
    const rep = document.createElement('button');
    rep.type = 'button';
    rep.className = 'sv-report';
    rep.textContent = t('soc_report');
    rep.addEventListener('click', function () { clearTimeout(svTimer); socAskReport(s.owner, s.id); });
    foot.appendChild(rep);
  }
  storyView.append(bars, head, stage, foot);
  svTimer = setTimeout(function () { svNext(1); }, 6000);
}
