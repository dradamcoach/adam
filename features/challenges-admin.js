/*
 * لوحة صاحب المنصة: المسابقات.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من initChallengesAdmin().
 */
import { doc, collection, getDocs } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getDoc } from './db-read.js?v=1';
import { glyph, glyphKey, CHAL_GLYPHS, renderGlyphPick } from './glyphs.js?v=2';
import { todayStamp } from './shapes.js?v=2';
import { CHAL_TEMPLATES } from './lists.js?v=4';

let approveRedemption, setDoc, addDoc, updateDoc, deleteDoc, db, t, fill, setStatusMessage, fillSportSelect, withLang, notify, scriptCall, engShift, socMenu, CHAL_METRICS, chalL, chalTargetText, getLang;

export function initChallengesAdmin(deps) {
  ({ approveRedemption, setDoc, addDoc, updateDoc, deleteDoc, db, t, fill, setStatusMessage, fillSportSelect, withLang, notify, scriptCall, engShift, socMenu, CHAL_METRICS, chalL, chalTargetText, getLang } = deps);

  (function () {
    const btn = document.getElementById('ch-create-btn');
    if (btn) btn.addEventListener('click', chalCreate);
    const metric = document.getElementById('ch-metric');
    if (metric) {
      CHAL_METRICS.forEach(function (m) { const o = document.createElement('option'); o.value = m; o.setAttribute('data-t', 'chal_metric_' + m); o.textContent = t('chal_metric_' + m); metric.appendChild(o); });
      metric.addEventListener('change', function () { document.getElementById('ch-sport-wrap').classList.toggle('hidden', metric.value !== 'sport'); });
    }
    const sport = document.getElementById('ch-sport');
    if (sport) fillSportSelect(sport, true);
  })();
}

/* ---------- لوحة صاحب المنصة: المسابقات ---------- */

function chalTplTitle(tpl, L) { return withLang(L, function () { return t('chal_tpl_' + tpl.id); }); }
function chalTplDesc(tpl, L) { return withLang(L, function () { return t('chal_tpld_' + tpl.id); }); }

function chalFormFill(src) {
  const f = function (id) { return document.getElementById(id); };
  f('ch-emoji').value = glyphKey(src.emoji, 'trophy');
  renderGlyphPick('ch-glyph-pick', 'ch-emoji', CHAL_GLYPHS);
  f('ch-title-ar').value = src.titleAr || '';
  f('ch-title-en').value = src.titleEn || '';
  f('ch-desc-ar').value = src.descAr || '';
  f('ch-desc-en').value = src.descEn || '';
  f('ch-metric').value = src.metric || 'stars';
  f('ch-target').value = src.target || 5;
  f('ch-days').value = src.days || 7;
  f('ch-teams').value = (src.teams || []).join(getLang() === 'ar' ? '، ' : ', ');
  f('ch-prize-ar').value = src.prizeAr || '';
  f('ch-prize-en').value = src.prizeEn || '';
  f('ch-bonus').value = src.bonusXp || 0;
  f('ch-sport-wrap').classList.toggle('hidden', f('ch-metric').value !== 'sport');
  if (src.sport) f('ch-sport').value = src.sport;
  f('ch-start').value = src.start || todayStamp;
  f('chal-admin-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* لوحة المسابقات والجوائز من التصميم المعتمد 299: المسابقة الأبرز، الباقي صفوف، ثم الجوائز المنتظرة */
let chalMore = false;

function chalShowMore(open) {
  chalMore = open;
  const more = document.querySelector('#chal-admin-body .chal-more');
  if (more) more.classList.toggle('hidden', !open);
  const form = document.getElementById('chal-admin-form');
  if (form) form.classList.toggle('hidden', !open);
  const btn = document.querySelector('#chal-admin-body .chal-new');
  if (btn) { btn.textContent = t(open ? 'chal_new_close' : 'chal_new'); btn.setAttribute('aria-expanded', String(open)); }
  if (open && more) more.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

const chalPic = function (ch) {
  return 'assets/c/' + (ch.metric === 'steps' ? 'chal-walk' : ch.metric === 'sport' ? 'chal-rope' : ch.metric === 'days' ? 'chal-stretch30' : 'chal-plank') + '.webp';
};

function chalCount(ch, el, key) {
  scriptCall('chal_board', { id: ch.id }).then(function (res) {
    if (res && res.ok) el.textContent = key ? fill(key, { n: (res.board || []).length }) : String((res.board || []).length);
  }).catch(function () { /* العدد إضافة، واللوحة تعمل بدونه */ });
}

async function chalBoard(board, list) {
  const section = board.closest('.adm-section');
  if (section) {
    section.dataset.sub = t('admin_board_sub');
    section.dataset.title = t('chal_admin_title');
    const head = document.querySelector('#admin-panel-screen > h2');
    if (head && !section.classList.contains('hidden')) head.textContent = section.dataset.title;
    const headSub = document.getElementById('admin-board-sub');
    if (headSub && !section.classList.contains('hidden')) headSub.textContent = section.dataset.sub;
  }
  const live = list.filter(function (c) { return c.status !== 'ended' && c.end >= todayStamp; });
  const dayText = function (d) { try { return new Date(d + 'T12:00:00').toLocaleDateString(getLang() === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'long' }); } catch (e) { return d; } };
  if (live.length) {
    const top = live[0];
    const hero = document.createElement('button');
    hero.type = 'button';
    hero.className = 'chal-hero';
    const pic = document.createElement('img');
    pic.src = 'assets/c/chal-plank-hero.webp';
    pic.alt = '';
    const name = document.createElement('b');
    name.textContent = chalL(top.title);
    const sub = document.createElement('small');
    sub.textContent = t('chal_open');
    chalCount(top, sub, 'chal_open_n');
    hero.append(pic, name, sub);
    hero.addEventListener('click', function () { chalShowMore(true); });
    board.appendChild(hero);
  } else {
    board.appendChild(Object.assign(document.createElement('p'), { className: 'hint-text', textContent: t('chal_none_live') }));
  }
  const rowFor = function (picSrc, title, sub, end) {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'adm-row';
    const pic = document.createElement('img');
    pic.src = picSrc;
    pic.alt = '';
    const text = document.createElement('span');
    text.append(Object.assign(document.createElement('b'), { textContent: title }), Object.assign(document.createElement('small'), { textContent: sub }));
    const tail = Object.assign(document.createElement('em'), { textContent: end });
    row.append(pic, text, tail);
    return row;
  };
  const rows = document.createElement('div');
  rows.className = 'adm-rows';
  live.slice(1, 6).forEach(function (ch) {
    const row = rowFor(chalPic(ch), chalL(ch.title), fill('chal_ends', { d: dayText(ch.end) }), '');
    chalCount(ch, row.querySelector('em'));
    row.addEventListener('click', function () { chalShowMore(true); });
    rows.appendChild(row);
  });
  board.appendChild(rows);

  let pending = [];
  try {
    const snap = await getDocs(collection(db, 'redemptions'));
    pending = snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); })
      .filter(function (r) { return r.status === 'pending'; });
  } catch (e) { pending = []; }
  board.appendChild(Object.assign(document.createElement('h4'), { textContent: t('chal_prizes_wait') }));
  const prizes = document.createElement('div');
  prizes.className = 'adm-rows';
  pending.slice(0, 5).forEach(function (r) {
    const row = rowFor('assets/c/comp-store.webp', r.title + ' · ' + (r.name || r.email), fill('chal_points', { n: r.cost || 0 }), t('chal_approve'));
    row.classList.add('act');
    row.addEventListener('click', async function () {
      row.disabled = true;
      try { await approveRedemption(r); loadChalAdmin(); }
      catch (e) { row.disabled = false; const msg = document.getElementById('chal-admin-message'); if (msg) msg.textContent = t('problem') + ((e && e.message) || ''); }
    });
    prizes.appendChild(row);
  });
  if (!pending.length) prizes.appendChild(Object.assign(document.createElement('p'), { className: 'hint-text', textContent: t('soc_admin_none') }));
  board.appendChild(prizes);
  /* الرفض والجوائز ونقاط الهدية في قسمها كما هي */
  const all = document.createElement('button');
  all.type = 'button';
  all.className = 'chal-all';
  all.textContent = t('chal_all_prizes');
  all.addEventListener('click', function () {
    const go = document.querySelector('#admin-tabs [data-key="rewards_admin_title"]');
    if (go) go.click();
  });
  board.appendChild(all);
}

export async function loadChalAdmin() {
  const box = document.getElementById('chal-admin-body');
  if (!box) return;
  box.innerHTML = '';
  const msg = document.getElementById('chal-admin-message');
  if (msg) msg.textContent = '';

  const board = document.createElement('div');
  board.className = 'chal-board';
  const more = document.createElement('div');
  more.className = 'chal-more';
  box.append(board, more);

  /* القوالب الجاهزة */
  const tplH = document.createElement('h4');
  tplH.textContent = t('chal_admin_templates');
  more.appendChild(tplH);
  const grid = document.createElement('div');
  grid.className = 'chal-tpls';
  CHAL_TEMPLATES.forEach(function (tpl) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chal-tpl';
    b.innerHTML = glyph(tpl.emoji) + ' ';
    b.appendChild(document.createTextNode(chalTplTitle(tpl, getLang())));
    b.addEventListener('click', function () {
      chalFormFill({
        emoji: tpl.emoji, metric: tpl.metric, target: tpl.target, days: tpl.days, bonusXp: tpl.bonusXp,
        titleAr: chalTplTitle(tpl, 'ar'), titleEn: chalTplTitle(tpl, 'en'),
        descAr: chalTplDesc(tpl, 'ar'), descEn: chalTplDesc(tpl, 'en'),
        teams: tpl.teams ? [t('chal_team_a'), t('chal_team_b')] : []
      });
    });
    grid.appendChild(b);
  });
  more.appendChild(grid);

  /* أفكار الموظف */
  const ideasH = document.createElement('h4');
  ideasH.textContent = t('chal_admin_ideas');
  const ideasBox = document.createElement('div');
  ideasBox.className = 'chal-ideas';
  const ideasBtn = document.createElement('button');
  ideasBtn.type = 'button';
  ideasBtn.className = 'secondary';
  ideasBtn.textContent = t('chal_admin_ideas_btn');
  ideasBtn.addEventListener('click', async function () {
    ideasBtn.disabled = true;
    ideasBox.textContent = t('chal_admin_ideas_wait');
    try {
      const res = await scriptCall('chal_ideas', { refresh: !!ideasBox.dataset.loaded });
      ideasBox.textContent = '';
      ideasBox.dataset.loaded = '1';
      if (!res || !res.ok) throw new Error((res && res.error) || '—');
      (res.ideas || []).forEach(function (idea) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'chal-tpl idea';
        const tt = document.createElement('strong');
        tt.innerHTML = glyph(glyphKey(idea.emoji, 'trophy')) + ' ';
        tt.appendChild(document.createTextNode(getLang() === 'en' ? idea.titleEn : idea.titleAr));
        const why = document.createElement('small');
        why.textContent = idea.why || '';
        b.append(tt, why);
        b.addEventListener('click', function () { chalFormFill(idea); });
        ideasBox.appendChild(b);
      });
      if (!(res.ideas || []).length) ideasBox.textContent = t('chal_admin_ideas_none');
      ideasBtn.textContent = t('chal_admin_ideas_more');
    } catch (e) {
      ideasBox.textContent = t('problem') + ((e && e.message) || '');
    }
    ideasBtn.disabled = false;
  });
  more.append(ideasH, ideasBtn, ideasBox);

  /* المسابقات الحالية */
  let list = [];
  try {
    const snap = await getDocs(collection(db, 'challenges'));
    list = snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); })
      .sort(function (a, b) { return String(b.start).localeCompare(String(a.start)); });
  } catch (e) { list = []; }
  const h = document.createElement('h4');
  h.textContent = fill('chal_admin_list', { n: list.length });
  more.appendChild(h);
  list.slice(0, 20).forEach(function (ch) {
    const row = document.createElement('div');
    row.className = 'soc-admin-row chal-admin-row';
    const info = document.createElement('div');
    info.className = 'soc-admin-info';
    const a = document.createElement('span');
    a.innerHTML = glyph(glyphKey(ch.emoji, 'trophy')) + ' ';
    a.appendChild(document.createTextNode(chalL(ch.title)));
    const b = document.createElement('small');
    b.textContent = ch.start + ' → ' + ch.end + ' · ' + chalTargetText(ch) + ' · ' + t('chal_st_' + (ch.status === 'ended' ? 'ended' : (ch.end < todayStamp ? 'over' : (ch.start > todayStamp ? 'soon' : 'live'))));
    info.append(a, b);
    row.appendChild(info);
    if (ch.status !== 'ended') {
      const end = document.createElement('button');
      end.type = 'button';
      end.className = 'soc-yes';
      end.textContent = t('chal_admin_finish');
      end.addEventListener('click', function () { chalFinish(ch, end); });
      row.appendChild(end);
    }
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'soc-no';
    del.textContent = t('soc_delete_story');
    del.addEventListener('click', function () {
      socMenu(t('chal_admin_del_q'), [{ label: t('soc_delete_story'), danger: true, run: async function () {
        try { await deleteDoc(doc(db, 'challenges', ch.id)); loadChalAdmin(); } catch (e) { /* عادي */ }
      } }]);
    });
    row.appendChild(del);
    more.appendChild(row);
  });

  const add = document.createElement('button');
  add.type = 'button';
  add.className = 'chal-new';
  add.addEventListener('click', function () { chalShowMore(!chalMore); });
  box.insertBefore(add, more);
  await chalBoard(board, list);
  chalShowMore(chalMore);
}

function chalFormRead() {
  const v = function (id) { return (document.getElementById(id).value || '').trim(); };
  const days = Math.max(1, Math.min(90, parseInt(v('ch-days'), 10) || 7));
  const start = v('ch-start') || todayStamp;
  const metric = CHAL_METRICS.indexOf(v('ch-metric')) !== -1 ? v('ch-metric') : 'stars';
  return {
    emoji: glyphKey(v('ch-emoji'), 'trophy'),
    title: { ar: v('ch-title-ar').slice(0, 60), en: v('ch-title-en').slice(0, 60) },
    desc: { ar: v('ch-desc-ar').slice(0, 240), en: v('ch-desc-en').slice(0, 240) },
    metric: metric,
    sport: metric === 'sport' ? v('ch-sport') : '',
    target: Math.max(1, parseFloat(v('ch-target')) || 1),
    start: start,
    end: engShift(start, days - 1),
    kind: days <= 7 ? 'week' : 'month',
    teams: v('ch-teams') ? v('ch-teams').split(/[،,]/).map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 4) : [],
    prize: { ar: v('ch-prize-ar').slice(0, 80), en: v('ch-prize-en').slice(0, 80) },
    bonusXp: Math.max(0, Math.min(2000, parseInt(v('ch-bonus'), 10) || 0)),
    status: 'live',
    winners: [],
    createdAt: new Date().toISOString()
  };
}

async function chalCreate() {
  const msg = document.getElementById('chal-admin-message');
  const ch = chalFormRead();
  if (!ch.title.ar) { msg.textContent = t('chal_admin_need_title'); return; }
  if (ch.metric === 'sport' && !ch.sport) { msg.textContent = t('chal_admin_need_sport'); return; }
  if (!ch.title.en) ch.title.en = ch.title.ar;
  if (!ch.desc.en) ch.desc.en = ch.desc.ar;
  if (!ch.prize.en) ch.prize.en = ch.prize.ar;
  try {
    await addDoc(collection(db, 'challenges'), ch);
    setStatusMessage(msg, t('chal_admin_created'), 'success');
    loadChalAdmin();
  } catch (e) { msg.textContent = t('problem') + ((e && e.message) || ''); }
}

/* نقط هدية: بنضيفها لمستند bonus/{email} — الحلقات بتجمعها مع نقطه */
export async function giveBonus(email, xp, reason) {
  email = String(email || '').toLowerCase();
  if (!email || !xp) return false;
  const ref = doc(db, 'bonus', email);
  let items = [];
  try { const snap = await getDoc(ref); items = snap.exists() && Array.isArray(snap.data().items) ? snap.data().items : []; } catch (e) { items = []; }
  items.push({ id: 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), xp: Math.round(xp), reason: String(reason || '').slice(0, 80), day: todayStamp });
  await setDoc(ref, { items: items.slice(-200), updatedAt: new Date().toISOString() });
  return true;
}

async function chalFinish(ch, btn) {
  const msg = document.getElementById('chal-admin-message');
  btn.disabled = true;
  msg.textContent = t('chal_admin_finishing');
  try {
    const res = await scriptCall('chal_board', { id: ch.id, fresh: true });
    if (!res || !res.ok) throw new Error((res && res.error) || '—');
    const rows = res.board || [];
    const extra = [100, 60, 30];
    const winners = [];
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      if (!r.e) continue;
      const hit = r.v >= ch.target;
      const rank = i + 1;
      let xp = hit ? (ch.bonusXp || 0) : 0;
      if (rank <= 3 && r.v > 0) xp += extra[rank - 1];
      if (xp) await giveBonus(r.e, xp, chalL(ch.title));
      if (rank <= 3 && r.v > 0) {
        winners.push({ name: r.n, rank: rank, value: r.v });
        notify(r.e, 'chal_win', { target: 'challenges', params: function () { return { r: rank, t: chalL(ch.title), p: chalL(ch.prize) || ('+' + xp) }; } });
      } else if (hit) {
        notify(r.e, 'chal_done', { target: 'challenges', params: function () { return { t: chalL(ch.title), x: xp }; } });
      }
    }
    await updateDoc(doc(db, 'challenges', ch.id), { status: 'ended', winners: winners, endedAt: new Date().toISOString() });
    setStatusMessage(msg, fill('chal_admin_finished', { n: winners.length, f: rows.filter(function (r) { return r.v >= ch.target; }).length }), 'success');
    loadChalAdmin();
  } catch (e) {
    msg.textContent = t('problem') + ((e && e.message) || '');
    btn.disabled = false;
  }
}
