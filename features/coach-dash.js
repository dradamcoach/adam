/*
 * لوحة المدرب على التصميم المعتمد (شاشة 12): أرقام اليوم، «يحتاج ردك»، «أدواتك».
 * كل الأدوات القديمة تفضل تحتها زي ما هي.
 */
import { collection, getDocs, query, where } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

let slotsFor = '', slotsDay = '', slotsCount = null;

function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function daysSince(iso, today) {
  if (!iso) return -1;
  const a = new Date(today + 'T12:00:00'), b = new Date(String(iso).slice(0, 10) + 'T12:00:00');
  return isNaN(b.getTime()) ? -1 : Math.max(0, Math.round((a - b) / 86400000));
}
const click = function (sel) { const el = document.querySelector(sel); if (el) el.click(); };

export function renderCoachDash(d) {
  const tiles = document.getElementById('coach-tiles');
  if (!tiles || !d.email) return;
  let box = document.getElementById('coach-dash');
  if (!box) {
    box = document.createElement('div');
    box.id = 'coach-dash';
    const story = document.getElementById('prov-soc-bar');
    const before = story && story.parentNode === tiles.parentNode ? story : tiles;
    before.parentNode.insertBefore(box, before);
    const all = document.createElement('h3');
    all.id = 'coach-dash-all';
    tiles.parentNode.insertBefore(all, tiles);
  }
  const t = d.t;
  const clients = d.clients || [];
  /* المتابعة: بلاغ إصابة الأول، وبعده اللي ما دخلش من أسبوع أو ما فتحش التطبيق */
  const need = clients.map(function (c) {
    const n = daysSince(c.lastActiveAt, d.today);
    if (c.injury > 0) return { c: c, rank: 0, why: t('cd_injury') };
    if (n === -1) return { c: c, rank: 2, why: t('cd_never') };
    if (n >= 7) return { c: c, rank: 1, why: d.fill('cd_idle', { n: n }) };
    return null;
  }).filter(Boolean).sort(function (a, b) { return a.rank - b.rank; });
  const stat = function (value, label, hi) { return '<div class="cd-stat' + (hi ? ' hi' : '') + '"><b>' + value + '</b><span>' + esc(label) + '</span></div>'; };
  const tool = function (key, pic, label) { return '<button type="button" data-cd="' + key + '"><img src="assets/c/' + pic + '.webp" alt="" aria-hidden="true"><span>' + esc(label) + '</span></button>'; };
  document.getElementById('coach-dash-all').textContent = t('cd_all');
  box.innerHTML =
    '<h2 class="cd-title">' + esc(t('cd_title')) + '</h2>' +
    '<p class="cd-hello">' + esc(d.name ? d.fill('cd_hello', { name: d.name }) : t('cd_hello_plain')) + '</p>' +
    '<div class="cd-stats">' + stat(clients.length, t('cd_s_clients'), true) + stat(need.length, t('cd_s_follow')) +
      stat(slotsCount === null ? '—' : slotsCount, t('cd_s_today')) + '</div>' +
    (need.length ? '<h3 class="cd-h">' + esc(t('cd_need')) + '</h3><div class="cd-rows">' + need.slice(0, 3).map(function (n) {
      return '<button type="button" class="cd-row" data-cd-client="' + esc(n.c.email) + '">' +
        (n.c.photo ? '<img src="' + esc(n.c.photo) + '" alt="">' : '<i>' + esc(String(n.c.name || '?').trim().charAt(0)) + '</i>') +
        '<span><b>' + esc(n.c.name) + '</b><small>' + esc(n.why) + '</small></span></button>';
    }).join('') + '</div>' : '') +
    '<h3 class="cd-h">' + esc(t('cd_tools')) + '</h3><div class="cd-tools">' +
      tool('programs', 'dash-programs', t('cd_programs')) + tool('clients', 'dash-clients', t('cd_tool_clients')) + tool('slots', 'dash-slots', t('cd_tool_slots')) +
    '</div>';
  if (!box.dataset.wired) {
    box.dataset.wired = '1';
    box.addEventListener('click', function (e) {
      const row = e.target.closest('[data-cd-client]');
      if (row) {
        const li = document.querySelector('#clients-list li[data-email="' + CSS.escape(row.dataset.cdClient) + '"]');
        if (li) li.click();
        return;
      }
      const b = e.target.closest('[data-cd]');
      if (!b) return;
      if (b.dataset.cd === 'programs') click('[data-role-item="library"], #coach-tiles [data-key="library"]');
      if (b.dataset.cd === 'clients') { const l = document.getElementById('clients-list'); if (l) l.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      if (b.dataset.cd === 'slots') click('#open-bookings-btn');
    });
  }
  /* مواعيد اليوم المحجوزة — قراءة واحدة لكل يوم */
  if (d.db && (slotsFor !== d.email || slotsDay !== d.today)) {
    slotsFor = d.email; slotsDay = d.today; slotsCount = null;
    getDocs(query(collection(d.db, 'slots'), where('providerEmail', '==', d.email))).then(function (snap) {
      slotsCount = snap.docs.filter(function (s) { const x = s.data(); return x.date === d.today && x.bookedBy; }).length;
      renderCoachDash(d);
    }).catch(function () { slotsFor = ''; });
  }
}
