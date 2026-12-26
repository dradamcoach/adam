/*
 * كارت المشاركة بلوجو ADAM (ستوري).
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من initShareCard().
 */
import { glyphImage } from './glyphs.js?v=2';
import { todayStamp } from './shapes.js?v=1';
import { ENG_LEVELS, ENG_BADGES } from './lists.js?v=2';
import { ENG_RINGS } from './art.js?v=2';
import { greenHex } from './green.js?v=1';

let t, fill, engDaysWord, engToast, getLang, getClientName, getEngStats;

export function initShareCard(deps) {
  ({ t, fill, engDaysWord, engToast, getLang, getClientName, getEngStats } = deps);
}

/* ---------- كارت المشاركة بلوجو ADAM (ستوري ١٠٨٠×١٩٢٠) ---------- */

function engLoadImage(src) {
  return new Promise(function (resolve) {
    const img = new Image();
    img.onload = function () { resolve(img); };
    img.onerror = function () { resolve(null); };
    img.src = src;
  });
}

function engRoundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function engCardContent(kind) {
  const s = getEngStats();
  const lv = ENG_LEVELS[s.level];
  const first = String(getClientName() || '').trim().split(/\s+/)[0] || '';
  const base = { name: first, lv: lv, rings: false };
  if (kind.indexOf('badge:') === 0) {
    const b = ENG_BADGES.filter(function (x) { return x.id === kind.slice(6); })[0];
    return Object.assign(base, { emoji: b ? b.icon : 'medal', title: b ? t('eng_b_' + b.id) : '', sub: b ? t('eng_bd_' + b.id) : '' });
  }
  if (kind === 'level') return Object.assign(base, { emoji: lv.icon, title: fill('eng_card_level', { lvl: t('eng_lv_' + lv.id) }), sub: fill('eng_xp', { n: s.xp }) });
  if (kind === 'streak') return Object.assign(base, { emoji: 'flame', title: fill('eng_card_streak', { n: s.streak, w: engDaysWord(s.streak) }), sub: fill('eng_best', { n: s.best, w: engDaysWord(s.best) }) });
  if (kind === 'week') return Object.assign(base, { emoji: 'calendar', title: t('eng_card_week'), sub: fill('eng_recap_line', { s: s.recap.stars, t: s.recap.train, x: s.recap.xp }) });
  return Object.assign(base, {
    emoji: s.todayStar ? 'star' : 'flame',
    title: s.streak ? fill('eng_card_streak', { n: s.streak, w: engDaysWord(s.streak) }) : t('eng_card_rings'),
    sub: fill('eng_card_level', { lvl: t('eng_lv_' + lv.id) }) + ' · ' + fill('eng_xp', { n: s.xp }),
    /* الحلقات في الصورة بس لو فيها حاجة النهارده — حلقات فاضية شكلها وحش */
    rings: !!(s.today && ((s.today.frac[1] || 0) + (s.today.frac[2] || 0) + (s.today.frac[4] || 0)) > 0.3)
  });
}

async function engDrawCard(kind) {
  const c = engCardContent(kind);
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  try { await document.fonts.load('700 80px Cairo'); await document.fonts.load('400 40px Cairo'); } catch (error) { /* خط احتياطي */ }
  const rtl = getLang() === 'ar';

  const bg = ctx.createLinearGradient(0, 0, 0, 1920);
  bg.addColorStop(0, '#0b1220');
  bg.addColorStop(1, '#0f2a24');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);
  [[180, 360, 420, greenHex() + '29'], [900, 1500, 520, 'rgba(56,189,248,.12)'], [980, 260, 300, 'rgba(245,158,11,.10)']].forEach(function (g) {
    const rg = ctx.createRadialGradient(g[0], g[1], 0, g[0], g[1], g[2]);
    rg.addColorStop(0, g[3]);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, 1080, 1920);
  });

  /* اللوجو */
  const logo = await engLoadImage('icon-512.png');
  if (logo) ctx.drawImage(logo, 440, 120, 200, 200);
  ctx.textAlign = 'center';
  ctx.direction = rtl ? 'rtl' : 'ltr';
  ctx.fillStyle = '#eef3f9';
  ctx.font = '700 64px Cairo, sans-serif';
  ctx.fillText('ADAM', 540, 400);

  let y = 560;
  if (c.rings && getEngStats().today && getEngStats().today.a) {
    const radii = [230, 172, 114];
    ENG_RINGS.forEach(function (ring, i) {
      if (!(getEngStats().today.a & ring.bit)) return;
      const f = Math.max(0, Math.min(1, getEngStats().today.frac[ring.bit] || 0));
      ctx.lineWidth = 46;
      ctx.lineCap = 'round';
      ctx.strokeStyle = ring.color + '33';
      ctx.beginPath(); ctx.arc(540, 820, radii[i], 0, Math.PI * 2); ctx.stroke();
      if (f > 0) {
        ctx.strokeStyle = ring.color;
        ctx.beginPath(); ctx.arc(540, 820, radii[i], -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * f); ctx.stroke();
      }
    });
    const gi = await glyphImage(c.emoji, 150);
    if (gi) ctx.drawImage(gi, 465, 745, 150, 150);
    y = 1180;
  } else {
    ctx.fillStyle = 'rgba(255,255,255,.06)';
    ctx.beginPath(); ctx.arc(540, 800, 250, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = c.lv.color; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(540, 800, 250, 0, Math.PI * 2); ctx.stroke();
    const gi2 = await glyphImage(c.emoji, 300, c.emoji === c.lv.icon ? c.lv.color : undefined);
    if (gi2) ctx.drawImage(gi2, 390, 650, 300, 300);
    y = 1180;
  }

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 88px Cairo, sans-serif';
  engWrap(ctx, c.title, 540, y, 940, 104);
  ctx.fillStyle = '#9fb3c8';
  ctx.font = '400 50px Cairo, sans-serif';
  engWrap(ctx, c.sub, 540, y + 150, 940, 66);

  if (c.name) {
    ctx.fillStyle = c.lv.color;
    ctx.font = '700 56px Cairo, sans-serif';
    ctx.fillText(c.name, 540, 1500);
  }

  /* الفوتر */
  engRoundRect(ctx, 150, 1640, 780, 150, 75);
  ctx.fillStyle = greenHex();
  ctx.fill();
  ctx.fillStyle = '#06210f';
  ctx.font = '700 54px Cairo, sans-serif';
  ctx.fillText(t('eng_card_join'), 540, 1700);
  ctx.font = '400 36px Cairo, sans-serif';
  ctx.direction = 'ltr';
  ctx.fillText('adamxfit.com', 540, 1755);
  return canvas;
}

function engWrap(ctx, text, x, y, maxWidth, lineHeight) {
  const words = String(text || '').split(' ');
  let line = '';
  let row = 0;
  words.forEach(function (word) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y + row * lineHeight);
      line = word;
      row += 1;
    } else line = test;
  });
  if (line) ctx.fillText(line, x, y + row * lineHeight);
}

export async function engShare(kind) {
  if (!getEngStats()) return;
  let canvas;
  try { canvas = await engDrawCard(kind || 'today'); } catch (error) { return; }
  const blob = await new Promise(function (resolve) { canvas.toBlob(resolve, 'image/png'); });
  if (!blob) return;
  const file = new File([blob], 'adam-' + todayStamp + '.png', { type: 'image/png' });
  const text = t('eng_card_join') + ' — https://adamxfit.com/';
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], text: text });
      return;
    }
  } catch (error) {
    if (error && error.name === 'AbortError') return;
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  engToast(t('eng_share_saved'));
}
