/*
 * لوحة صاحب المنصة: الجوايز والنقط والدعوات.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من initRewardsAdmin().
 */
import { doc, collection, getDocs } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getDoc } from './db-read.js?v=1';
import { glyph, glyphKey, REWARD_GLYPHS, renderGlyphPick } from './glyphs.js?v=2';
import { REWARD_SEEDS } from './lists.js?v=5';

let addDoc, updateDoc, deleteDoc, db, t, fill, setStatusMessage, notify, chalL, giveBonus;

export function initRewardsAdmin(deps) {
  ({ addDoc, updateDoc, deleteDoc, db, t, fill, setStatusMessage, notify, chalL, giveBonus } = deps);
}

/* ---------- لوحة صاحب المنصة: الجوايز والنقط والدعوات ---------- */

export async function approveRedemption(r) {
  await updateDoc(doc(db, 'redemptions', r.id), { status: 'approved', decidedAt: new Date().toISOString() });
  const rw = await getDoc(doc(db, 'rewards', r.reward));
  if (rw.exists() && typeof rw.data().stock === 'number' && rw.data().stock > 0) await updateDoc(doc(db, 'rewards', r.reward), { stock: rw.data().stock - 1 });
  notify(r.email, 'redeem_ok', { target: 'rewards', params: function () { return { t: r.title }; } });
}

export async function loadRewardsAdmin() {
  const box = document.getElementById('rewards-admin-body');
  if (!box) return;
  box.innerHTML = '';
  const msg = document.createElement('p');
  msg.className = 'message';

  /* طلبات الجوايز */
  let reds = [];
  try {
    const snap = await getDocs(collection(db, 'redemptions'));
    reds = snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); })
      .sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
  } catch (e) { reds = []; }
  const pending = reds.filter(function (r) { return r.status === 'pending'; });
  const h1 = document.createElement('h4');
  h1.textContent = fill('rw_admin_pending', { n: pending.length });
  box.appendChild(h1);
  if (!pending.length) box.appendChild(Object.assign(document.createElement('p'), { className: 'hint-text', textContent: t('soc_admin_none') }));
  for (const r of pending) {
    const row = document.createElement('div');
    row.className = 'soc-admin-row';
    const info = document.createElement('div');
    info.className = 'soc-admin-info';
    const a = document.createElement('span');
    a.textContent = (r.name || '') + ' — ' + r.title + ' (' + r.cost + ')';
    const b = document.createElement('small');
    b.setAttribute('dir', 'ltr');
    let xp = '';
    try { const e = await getDoc(doc(db, 'engage', r.email)); xp = e.exists() ? (e.data().xp || 0) : 0; } catch (e) { xp = '?'; }
    const spent = reds.filter(function (x) { return x.email === r.email && x.status === 'approved'; }).reduce(function (s, x) { return s + (x.cost || 0); }, 0);
    b.textContent = r.email + ' · ' + fill('rw_admin_bal', { xp: xp, spent: spent });
    info.append(a, b);
    const ok = document.createElement('button');
    ok.type = 'button';
    ok.className = 'soc-yes';
    ok.textContent = t('soc_admin_ok');
    ok.addEventListener('click', async function () {
      try {
        await approveRedemption(r);
        loadRewardsAdmin();
      } catch (e) { msg.textContent = t('problem') + ((e && e.message) || ''); }
    });
    const no = document.createElement('button');
    no.type = 'button';
    no.className = 'soc-no';
    no.textContent = t('soc_admin_no');
    no.addEventListener('click', async function () {
      try {
        await updateDoc(doc(db, 'redemptions', r.id), { status: 'rejected', decidedAt: new Date().toISOString() });
        notify(r.email, 'redeem_no', { target: 'rewards', params: function () { return { t: r.title }; } });
        loadRewardsAdmin();
      } catch (e) { msg.textContent = t('problem'); }
    });
    row.append(info, ok, no);
    box.appendChild(row);
  }

  /* الجوايز */
  let rewards = [];
  try {
    const snap = await getDocs(collection(db, 'rewards'));
    rewards = snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); }).sort(function (a, b) { return (a.cost || 0) - (b.cost || 0); });
  } catch (e) { rewards = []; }
  const h2 = document.createElement('h4');
  h2.textContent = fill('rw_admin_list', { n: rewards.length });
  box.appendChild(h2);
  if (!rewards.length) {
    const seed = document.createElement('button');
    seed.type = 'button';
    seed.className = 'secondary';
    seed.textContent = t('rw_admin_seed');
    seed.addEventListener('click', async function () {
      for (const s of REWARD_SEEDS) {
        await addDoc(collection(db, 'rewards'), { emoji: s.emoji, title: { ar: s.ar, en: s.en }, cost: s.cost, stock: -1, active: true, createdAt: new Date().toISOString() });
      }
      loadRewardsAdmin();
    });
    box.appendChild(seed);
  }
  rewards.forEach(function (r) {
    const row = document.createElement('div');
    row.className = 'soc-admin-row';
    const info = document.createElement('div');
    info.className = 'soc-admin-info';
    const a = document.createElement('span');
    a.innerHTML = glyph(glyphKey(r.emoji, 'gift')) + ' ';
    a.appendChild(document.createTextNode(chalL(r.title) + (r.active ? '' : ' · ' + t('rw_admin_hidden'))));
    const costIn = document.createElement('input');
    costIn.type = 'number';
    costIn.className = 'rw-cost';
    costIn.value = r.cost;
    costIn.setAttribute('aria-label', t('rw_admin_cost'));
    costIn.addEventListener('change', function () { updateDoc(doc(db, 'rewards', r.id), { cost: Math.max(1, parseInt(costIn.value, 10) || r.cost) }).catch(function () {}); });
    info.append(a, costIn);
    const tog = document.createElement('button');
    tog.type = 'button';
    tog.className = 'soc-no';
    tog.textContent = r.active ? t('rw_admin_hide') : t('rw_admin_show');
    tog.addEventListener('click', async function () { await updateDoc(doc(db, 'rewards', r.id), { active: !r.active }); loadRewardsAdmin(); });
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'soc-no';
    del.textContent = t('soc_delete_story');
    del.addEventListener('click', async function () { await deleteDoc(doc(db, 'rewards', r.id)); loadRewardsAdmin(); });
    row.append(info, tog, del);
    box.appendChild(row);
  });
  const add = document.createElement('div');
  add.className = 'add-box rw-add';
  add.innerHTML = '';
  const e1 = Object.assign(document.createElement('input'), { type: 'hidden', value: 'gift' });
  e1.id = 'rw-glyph-val';
  const e1pick = Object.assign(document.createElement('div'), { className: 'glyph-pick', id: 'rw-glyph-pick' });
  const n1 = Object.assign(document.createElement('input'), { placeholder: t('rw_admin_name_ph') });
  const n2 = Object.assign(document.createElement('input'), { placeholder: t('rw_admin_name_en_ph') });
  const c1 = Object.assign(document.createElement('input'), { placeholder: t('rw_admin_cost'), type: 'number' });
  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.className = 'secondary';
  addBtn.textContent = t('rw_admin_add');
  addBtn.addEventListener('click', async function () {
    if (!n1.value.trim() || !(parseInt(c1.value, 10) > 0)) { msg.textContent = t('rw_admin_need'); return; }
    await addDoc(collection(db, 'rewards'), { emoji: glyphKey(e1.value, 'gift'), title: { ar: n1.value.trim().slice(0, 60), en: (n2.value.trim() || n1.value.trim()).slice(0, 60) }, cost: parseInt(c1.value, 10), stock: -1, active: true, createdAt: new Date().toISOString() });
    loadRewardsAdmin();
  });
  add.append(e1pick, e1, n1, n2, c1, addBtn);
  setTimeout(function () { renderGlyphPick('rw-glyph-pick', 'rw-glyph-val', REWARD_GLYPHS); }, 0);
  box.appendChild(add);

  /* نقط هدية */
  const h3 = document.createElement('h4');
  h3.textContent = t('rw_admin_gift');
  box.appendChild(h3);
  const gEmail = Object.assign(document.createElement('input'), { placeholder: t('email'), type: 'email' });
  gEmail.setAttribute('dir', 'ltr');
  const gXp = Object.assign(document.createElement('input'), { placeholder: t('rw_admin_gift_xp'), type: 'number' });
  const gWhy = Object.assign(document.createElement('input'), { placeholder: t('rw_admin_gift_why') });
  const gBtn = document.createElement('button');
  gBtn.type = 'button';
  gBtn.className = 'secondary';
  gBtn.textContent = t('rw_admin_gift_btn');
  gBtn.addEventListener('click', async function () {
    const xp = parseInt(gXp.value, 10);
    if (!gEmail.value.trim() || !xp) { msg.textContent = t('rw_admin_need'); return; }
    try {
      await giveBonus(gEmail.value.trim(), xp, gWhy.value.trim());
      notify(gEmail.value.trim().toLowerCase(), 'bonus_gift', { target: 'rewards', params: function () { return { n: xp }; } });
      setStatusMessage(msg, t('rw_admin_gift_done'), 'success');
      gXp.value = ''; gWhy.value = '';
    } catch (e) { msg.textContent = t('problem') + ((e && e.message) || ''); }
  });
  const gift = document.createElement('div');
  gift.className = 'add-box';
  gift.append(gEmail, gXp, gWhy, gBtn);
  box.appendChild(gift);

  /* الدعوات */
  let invited = [];
  try {
    const snap = await getDocs(collection(db, 'clients'));
    invited = snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); }).filter(function (c) { return c.invitedBy; });
  } catch (e) { invited = []; }
  const h4 = document.createElement('h4');
  h4.textContent = fill('rw_admin_invites', { n: invited.length });
  box.appendChild(h4);
  const hint = document.createElement('p');
  hint.className = 'hint-text';
  hint.textContent = t('rw_admin_invites_hint');
  box.appendChild(hint);
  invited.forEach(function (c) {
    const row = document.createElement('div');
    row.className = 'soc-admin-row';
    const info = document.createElement('div');
    info.className = 'soc-admin-info';
    const a = document.createElement('span');
    a.textContent = (c.name || c.id) + ' ← ' + (c.invitedByName || c.invitedBy);
    const b = document.createElement('small');
    b.setAttribute('dir', 'ltr');
    b.textContent = c.id + ' ← ' + c.invitedBy;
    info.append(a, b);
    row.appendChild(info);
    if (c.inviteRewarded) {
      const rwd = Object.assign(document.createElement('small'), { textContent: ' ' + t('rw_admin_rewarded') });
        rwd.insertAdjacentHTML('afterbegin', glyph('check'));
        row.appendChild(rwd);
    } else {
      const give = document.createElement('button');
      give.type = 'button';
      give.className = 'soc-yes';
      give.textContent = t('rw_admin_reward_both');
      give.addEventListener('click', async function () {
        try {
          await giveBonus(c.id, 200, t('rw_invite_reason'));
          await giveBonus(c.invitedBy, 200, t('rw_invite_reason'));
          await updateDoc(doc(db, 'clients', c.id), { inviteRewarded: true });
          notify([c.id, c.invitedBy], 'invite_reward', { target: 'rewards', params: function () { return { n: 200 }; } });
          loadRewardsAdmin();
        } catch (e) { msg.textContent = t('problem') + ((e && e.message) || ''); }
      });
      row.appendChild(give);
    }
    box.appendChild(row);
  });
  box.appendChild(msg);
}
