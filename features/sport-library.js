/*
 * مكتبة الرياضة وتسجيل الاختبارات والكارت العام.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من bindSportLibrary() (الدوال get*() بترجّع القيمة الحالية من app.js).
 */
import { doc, collection, getDocs, query, where } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getDoc } from './db-read.js?v=1';
import { COACH_EMAIL } from '../firebase-config.js';
import { TEST_CATEGORIES, TEST_RATINGS, TEST_UNITS, EQUIP_CATEGORIES, TACTIC_KINDS, RULE_SECTIONS } from '../library/hub-defs.js';
import { todayStamp, planWeeksFlat, planToTemplate } from './shapes.js?v=3';

let getDocsCached, setDoc, addDoc, updateDoc, deleteDoc, auth, db, t, fill, setStatusMessage, sportName, fillSportSelect, clientsScreen, providerSpecialties, navBack, problemText, showScreen, docTooBig, isFullAdminAccount, notify, pv, planDef, planPeriodType, planEl, planSheetOpen, planSheetClose, readLang, readCurrentProviderEmail, readCurrentProviderData, getClientsAll, readPlanCurrent;

export function bindSportLibrary(deps) {
  ({ getDocsCached, setDoc, addDoc, updateDoc, deleteDoc, auth, db, t, fill, setStatusMessage, sportName, fillSportSelect, clientsScreen, providerSpecialties, navBack, problemText, showScreen, docTooBig, isFullAdminAccount, notify, pv, planDef, planPeriodType, planEl, planSheetOpen, planSheetClose, readLang, readCurrentProviderEmail, readCurrentProviderData, getClientsAll, readPlanCurrent } = deps);
}

/* ============================================================
   مكتبة الرياضة — الاختبارات بمعاييرها، الأدوات، القوانين
   والمقاسات، والجمل والخطط. المحتوى الأساسي في ملفات library/
   وبيتحمّل لما حد يفتح المكتبة بس. أي مدرب يقدر يضيف (اختبار،
   أداة، قوانين، جملة، أو برنامج مخطط موسمي) — بيتحفظ في customLib
   ومبيظهرش لباقي المدربين غير بعد موافقة صاحب المنصة.
   ============================================================ */

var HUB = null;

var hubCustom = [];

var hubTab = 'tests';

var hubPage = 1;

var hubReturn = null;

var hubFilter = { sport: '', q: '', cat: '' };

const HUB_PAGE = 25;

const HUB_KINDS = ['tests', 'equip', 'rules', 'tactics'];

const HUB_FILES = {
  tests: ['tests-general', 'tests-general-b', 'tests-sport'],
  equip: ['equipment'],
  rules: ['sport-rules', 'sport-rules-b', 'sport-rules-c'],
  tactics: ['tactics', 'tactics-b']
};

async function hubLoad() {
  if (HUB) return HUB;
  const out = {};
  await Promise.all(HUB_KINDS.map(async function (kind) {
    const mods = await Promise.all(HUB_FILES[kind].map(function (n) {
      return import('../library/' + n + '.js').catch(function () { return {}; });
    }));
    out[kind] = [];
    mods.forEach(function (m) {
      Object.keys(m).forEach(function (k) { if (Array.isArray(m[k])) out[kind] = out[kind].concat(m[k]); });
    });
  }));
  HUB = out;
  return HUB;
}

function hubIsOwner() { return isFullAdminAccount(); }

/* الإضافات: صاحب المنصة بيشوف الكل، المدرب بيشوف المعتمد + بتاعه */
export async function hubLoadCustom() {
  const me = readCurrentProviderEmail();
  const seen = {};
  const out = [];
  const add = function (snap) {
    snap.docs.forEach(function (d) {
      if (seen[d.id]) return;
      seen[d.id] = 1;
      out.push(Object.assign({ _id: d.id }, d.data()));
    });
  };
  try {
    if (hubIsOwner()) add(await getDocs(collection(db, 'customLib')));
    else {
      add(await getDocs(query(collection(db, 'customLib'), where('status', '==', 'approved'))));
      if (me) add(await getDocs(query(collection(db, 'customLib'), where('author', '==', me))));
    }
  } catch (error) { /* المكتبة الأساسية تكفي */ }
  out.sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });
  hubCustom = out;
  hubPaintBadge();
  return out;
}

function hubPending() {
  return hubCustom.filter(function (c) { return c.status === 'pending'; });
}

function hubPaintBadge() {
  const b = document.getElementById('hub-badge');
  if (!b) return;
  const n = hubIsOwner() ? hubPending().length : 0;
  b.textContent = n ? String(n) : '';
  b.classList.toggle('hidden', !n);
}

/* العنصر المخصص بيتحوّل لنفس شكل عنصر المكتبة + معلومات صاحبه */
function hubCustomEntry(c) {
  return Object.assign({}, c.data || {}, { id: 'cu_' + c._id, _custom: c });
}

function hubItems(kind) {
  const base = (HUB && HUB[kind]) || [];
  const me = readCurrentProviderEmail();
  const mine = hubCustom.filter(function (c) {
    if (c.kind !== kind) return false;
    return c.status === 'approved' || c.author === me;
  }).map(hubCustomEntry);
  return mine.concat(base);
}

function hubName(item) {
  if (item.sport && !item.name) return sportName(item.sport);
  return pv(item.name);
}

function hubText(item) {
  const n = item.name || {};
  return [pv(n), n.en || '', n.ar || '', item.sport ? sportName(item.sport) : '', (item.sports || []).map(sportName).join(' ')].join(' ').toLowerCase();
}

function hubCatList(kind) {
  if (kind === 'tests') return TEST_CATEGORIES;
  if (kind === 'equip') return EQUIP_CATEGORIES;
  if (kind === 'tactics') return TACTIC_KINDS;
  return [];
}

function hubCatOf(kind, item) {
  if (kind === 'tactics') return item.kind;
  return item.category;
}

function hubCatName(kind, id) {
  const c = planDef(hubCatList(kind), id);
  return c ? c[readLang()] : (id || '');
}

function hubFiltered() {
  const kind = hubTab;
  const q = hubFilter.q.trim().toLowerCase();
  return hubItems(kind).filter(function (it) {
    if (hubFilter.sport) {
      if (it.sport !== undefined && !it.sports) { if (it.sport !== hubFilter.sport) return false; }
      else {
        const sp = it.sports || [];
        if (sp.indexOf(hubFilter.sport) === -1 && sp.indexOf('all') === -1) return false;
      }
    }
    if (hubFilter.cat && hubCatOf(kind, it) !== hubFilter.cat) return false;
    if (q && hubText(it).indexOf(q) === -1) return false;
    return true;
  });
}

export async function openHub(tab, returnScreen) {
  hubReturn = returnScreen || clientsScreen;
  if (tab) hubTab = tab;
  hubPage = 1;
  const msg = document.getElementById('hub-msg');
  msg.className = 'message';
  msg.textContent = t('loading');
  document.getElementById('hub-list').innerHTML = '';
  showScreen(document.getElementById('hub-screen'));
  await Promise.all([hubLoad(), hubLoadCustom()]);
  msg.textContent = '';
  renderHub();
}

export function runSportLibrary() {
document.getElementById('open-hub-btn').addEventListener('click', function () { openHub(null, clientsScreen); });
document.getElementById('hub-back-btn').addEventListener('click', function () {
  navBack(function () { showScreen(hubReturn || clientsScreen); });
});
document.getElementById('hub-more').addEventListener('click', function () { hubPage++; renderHubList(); });
}

export function renderHub() {
  const tabs = document.getElementById('hub-tabs');
  tabs.innerHTML = '';
  const keys = HUB_KINDS.slice();
  if (hubIsOwner()) keys.push('approvals');
  keys.forEach(function (k) {
    const b = planEl('button', 'tab' + (hubTab === k ? ' active' : ''), t('hub_tab_' + k));
    b.type = 'button';
    b.setAttribute('data-tab', k);
    if (k === 'approvals' && hubPending().length) b.appendChild(planEl('span', 'tab-badge', String(hubPending().length)));
    b.addEventListener('click', function () {
      hubTab = k;
      hubPage = 1;
      hubFilter.cat = '';
      renderHub();
    });
    tabs.appendChild(b);
  });
  renderHubTools();
  renderHubList();
}

function renderHubTools() {
  const box = document.getElementById('hub-tools');
  box.innerHTML = '';
  if (hubTab === 'approvals') return;
  const sportSel = document.createElement('select');
  sportSel.id = 'hub-sport';
  fillSportSelect(sportSel, true);
  const any = sportSel.querySelector('option[value=""]');
  if (any) any.textContent = t('hub_all_sports');
  sportSel.value = hubFilter.sport;
  sportSel.addEventListener('change', function () { hubFilter.sport = sportSel.value; hubPage = 1; renderHubList(); });
  box.appendChild(sportSel);
  const cats = hubCatList(hubTab);
  if (cats.length) {
    const catSel = document.createElement('select');
    catSel.id = 'hub-cat';
    const o = document.createElement('option');
    o.value = '';
    o.textContent = t('hub_all_cats');
    catSel.appendChild(o);
    cats.forEach(function (c) {
      const x = document.createElement('option');
      x.value = c.id;
      x.textContent = c[readLang()];
      catSel.appendChild(x);
    });
    catSel.value = hubFilter.cat;
    catSel.addEventListener('change', function () { hubFilter.cat = catSel.value; hubPage = 1; renderHubList(); });
    box.appendChild(catSel);
  }
  const search = document.createElement('input');
  search.type = 'search';
  search.id = 'hub-search';
  search.placeholder = t('hub_search_ph');
  search.value = hubFilter.q;
  search.addEventListener('input', function () { hubFilter.q = search.value; hubPage = 1; renderHubList(); });
  box.appendChild(search);
  const add = planEl('button', 'hub-add', t('hub_add_' + hubTab));
  add.type = 'button';
  add.id = 'hub-add-btn';
  add.addEventListener('click', function () { openHubAdd(hubTab); });
  box.appendChild(add);
}

export function hubStatusChip(c) {
  if (!c) return null;
  if (c.status === 'approved') return planEl('span', 'hub-st ok', c.author === readCurrentProviderEmail() ? t('hub_st_mine') : t('hub_st_added'));
  if (c.status === 'rejected') return planEl('span', 'hub-st no', t('hub_st_rejected'));
  return planEl('span', 'hub-st wait', t('hub_st_pending'));
}

function renderHubList() {
  const list = document.getElementById('hub-list');
  const more = document.getElementById('hub-more');
  const count = document.getElementById('hub-count');
  list.innerHTML = '';
  if (hubTab === 'approvals') { renderHubApprovals(list); more.classList.add('hidden'); count.textContent = ''; return; }
  const rows = hubFiltered();
  count.textContent = fill('hub_count', { n: rows.length });
  if (!rows.length) list.appendChild(planEl('p', 'hint-text', t('hub_none')));
  rows.slice(0, hubPage * HUB_PAGE).forEach(function (it) {
    const card = planEl('button', 'hub-card');
    card.type = 'button';
    card.setAttribute('data-id', it.id);
    const head = planEl('div', 'hub-card-head');
    head.appendChild(planEl('strong', '', hubName(it)));
    const st = hubStatusChip(it._custom);
    if (st) head.appendChild(st);
    card.appendChild(head);
    card.appendChild(planEl('span', 'hub-card-meta', hubMeta(hubTab, it)));
    const sub = hubTab === 'tests' ? pv(it.measures) : (hubTab === 'equip' ? pv(it.use) : (hubTab === 'tactics' ? pv(it.desc) : ''));
    if (sub) card.appendChild(planEl('span', 'hub-card-sub', sub));
    card.addEventListener('click', function () { openHubDetail(hubTab, it); });
    list.appendChild(card);
  });
  const left = rows.length - hubPage * HUB_PAGE;
  more.classList.toggle('hidden', left <= 0);
  more.textContent = fill('hub_more', { n: Math.min(left, HUB_PAGE) });
}

function hubMeta(kind, it) {
  const sp = it.sports ? (it.sports.indexOf('all') !== -1 ? t('hub_all_sports') : it.sports.slice(0, 3).map(sportName).join(readLang() === 'ar' ? '، ' : ', ')) : sportName(it.sport);
  if (kind === 'tests') {
    const bits = [hubCatName(kind, it.category), sp];
    if (it.norms && it.norms.length) bits.push(t('hub_has_norms'));
    return bits.join(' · ');
  }
  if (kind === 'equip') return [hubCatName(kind, it.category), sp].join(' · ');
  if (kind === 'tactics') return [hubCatName(kind, it.kind), sp, t('plan_lv_' + it.level)].join(' · ');
  if (kind === 'rules') return fill('hub_sections_n', { n: (it.sections || []).length });
  return sp;
}

/* ---------- التفاصيل ---------- */

function hubSection(body, title, content) {
  if (!content) return;
  const s = planEl('div', 'hub-sec');
  s.appendChild(planEl('h4', '', title));
  if (typeof content === 'string') s.appendChild(planEl('p', '', content));
  else s.appendChild(content);
  body.appendChild(s);
}

/* «1) ... 2) ...» بتتحول لخطوات مترقمة */
function hubSteps(text) {
  const parts = String(text || '').split(/\s*\d+\)\s+/).map(function (x) { return x.trim(); }).filter(Boolean);
  if (parts.length < 2) return text ? planEl('p', '', text) : null;
  const ol = planEl('ol', 'hub-steps');
  parts.forEach(function (p) { ol.appendChild(planEl('li', '', p)); });
  return ol;
}

function hubList(arr, ordered) {
  if (!arr || !arr.length) return null;
  const l = planEl(ordered ? 'ol' : 'ul', 'hub-steps');
  arr.forEach(function (x) { l.appendChild(planEl('li', '', pv(x))); });
  return l;
}

function hubRating(id) { return planDef(TEST_RATINGS, id) || { id: id, ar: id, en: id, color: '#93a5bd' }; }

function hubRange(b, unit) {
  const u = unit ? ' ' + unit : '';
  if (b.min !== undefined && b.max !== undefined) return b.min + ' – ' + b.max + u;
  if (b.min !== undefined) return '≥ ' + b.min + u;
  if (b.max !== undefined) return '< ' + b.max + u;
  return '—';
}

function hubNormsTable(test) {
  const wrap = planEl('div', 'hub-norms');
  (test.norms || []).forEach(function (g) {
    const tb = planEl('div', 'hub-norm');
    tb.appendChild(planEl('div', 'hub-norm-h', pv(g.group)));
    (g.bands || []).forEach(function (b) {
      const r = hubRating(b.r);
      const row = planEl('div', 'hub-band');
      const chip = planEl('span', 'hub-band-r', r[readLang()]);
      chip.style.background = r.color;
      row.append(chip, planEl('span', 'hub-band-v', hubRange(b, test.unit)));
      tb.appendChild(row);
    });
    wrap.appendChild(tb);
  });
  return wrap;
}

/* أنسب جدول للنوع والسن، وبعدين الشريحة اللي فيها الرقم */
function hubNormGroup(test, sex, age) {
  const groups = test.norms || [];
  const fit = groups.filter(function (g) {
    if (g.sex && g.sex !== 'any' && sex && g.sex !== sex) return false;
    if (g.age && age && (age < g.age[0] || age > g.age[1])) return false;
    return true;
  });
  fit.sort(function (a, b) {
    const sa = (a.sex && a.sex !== 'any' ? 2 : 0) + (a.age ? 1 : 0);
    const sb = (b.sex && b.sex !== 'any' ? 2 : 0) + (b.age ? 1 : 0);
    return sb - sa;
  });
  return fit[0] || null;
}

function hubRate(test, value, sex, age) {
  const v = Number(value);
  if (value === '' || isNaN(v)) return null;
  const g = hubNormGroup(test, sex, age);
  if (!g) return null;
  const band = (g.bands || []).filter(function (b) {
    return (b.min === undefined || v >= b.min) && (b.max === undefined || v < b.max);
  })[0];
  return band ? { group: g, rating: band.r } : null;
}

function hubAgeFromDob(dob) {
  if (!dob || !dob.year) return 0;
  const now = new Date();
  let a = now.getFullYear() - Number(dob.year);
  const m = Number(dob.month) || 1;
  const d = Number(dob.day) || 1;
  if (now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d)) a--;
  return a > 0 && a < 110 ? a : 0;
}

function openHubDetail(kind, it) {
  const body = planSheetOpen(hubName(it));
  const meta = planEl('p', 'hint-text', hubMeta(kind, it));
  body.appendChild(meta);
  const c = it._custom;
  if (c) {
    const by = planEl('div', 'hub-by');
    by.appendChild(planEl('span', '', fill('hub_added_by', { name: c.authorName || c.author })));
    const st = hubStatusChip(c);
    if (st) by.appendChild(st);
    body.appendChild(by);
  }
  if (kind === 'tests') {
    hubSection(body, t('hub_measures'), pv(it.measures));
    hubSection(body, t('hub_population'), pv(it.population));
    hubSection(body, t('hub_protocol'), hubSteps(pv(it.protocol)));
    hubSection(body, t('hub_equipment'), hubList(it.equipment));
    hubSection(body, t('hub_unit'), (it.unit || '—') + ' · ' + t(it.better === 'lower' ? 'hub_better_lower' : 'hub_better_higher'));
    if (it.norms && it.norms.length) hubSection(body, t('hub_norms'), hubNormsTable(it));
    else hubSection(body, t('hub_norms'), t('hub_no_norms'));
    hubSection(body, t('hub_notes'), pv(it.notes));
    hubSection(body, t('hub_source'), it.source || '');
    if (readCurrentProviderEmail()) {
      const rec = planEl('button', 'hub-rec-btn', t('hub_record'));
      rec.type = 'button';
      rec.id = 'hub-record-btn';
      rec.addEventListener('click', function () { openHubRecord(it); });
      body.appendChild(rec);
    }
  } else if (kind === 'equip') {
    hubSection(body, t('hub_use'), pv(it.use));
    hubSection(body, t('hub_specs'), pv(it.specs));
    hubSection(body, t('hub_safety'), pv(it.safety));
  } else if (kind === 'rules') {
    (it.sections || []).forEach(function (s) {
      const def = planDef(RULE_SECTIONS, s.id);
      const tbl = planEl('div', 'hub-rules');
      (s.items || []).forEach(function (row) {
        const r = planEl('div', 'hub-rule');
        r.append(planEl('span', 'hub-rule-l', pv(row.label)), planEl('span', 'hub-rule-v', pv(row.value)));
        tbl.appendChild(r);
      });
      hubSection(body, def ? def[readLang()] : s.id, tbl);
    });
    hubSection(body, t('hub_source'), it.source || '');
  } else if (kind === 'tactics') {
    hubSection(body, t('hub_desc'), pv(it.desc));
    hubSection(body, t('hub_when'), pv(it.when));
    hubSection(body, t('hub_steps'), hubList(it.steps, true));
    hubSection(body, t('hub_cues'), hubList(it.cues));
  }
  if (c) hubCustomActions(body, c);
}

/* موافقة / رفض / مسح الإضافة */
function hubCustomActions(body, c) {
  const me = readCurrentProviderEmail();
  const row = planEl('div', 'hub-acts');
  if (hubIsOwner() && c.status !== 'approved') {
    const ok = planEl('button', '', t('hub_approve'));
    ok.type = 'button';
    ok.className = 'hub-approve';
    ok.addEventListener('click', function () { hubDecide(c, 'approved'); });
    row.appendChild(ok);
  }
  if (hubIsOwner() && c.status === 'pending') {
    const no = planEl('button', 'secondary', t('hub_reject'));
    no.type = 'button';
    no.addEventListener('click', function () { hubDecide(c, 'rejected'); });
    row.appendChild(no);
  }
  if (hubIsOwner() || (c.author === me && c.status !== 'approved')) {
    const del = planEl('button', 'link danger-link', t('hub_delete'));
    del.type = 'button';
    del.addEventListener('click', async function () {
      if (!window.confirm(t('hub_delete_confirm'))) return;
      try {
        await deleteDoc(doc(db, 'customLib', c._id));
        hubCustom = hubCustom.filter(function (x) { return x._id !== c._id; });
        if (typeof PLAN_CUSTOM_CACHE !== 'undefined') PLAN_CUSTOM_CACHE = null;
        hubPaintBadge();
        planSheetClose();
        if (!document.getElementById('hub-screen').classList.contains('hidden')) renderHub();
      } catch (error) { window.alert(problemText(error)); }
    });
    row.appendChild(del);
  }
  if (row.children.length) body.appendChild(row);
}

async function hubDecide(c, status) {
  try {
    await updateDoc(doc(db, 'customLib', c._id), { status: status, reviewedBy: readCurrentProviderEmail(), reviewedAt: new Date().toISOString() });
    c.status = status;
    PLAN_CUSTOM_CACHE = null;
    notify(c.author, status === 'approved' ? 'lib_approved' : 'lib_rejected', { target: 'hub', params: function () { return { name: pv(c.title) || pv((c.data || {}).name) || '' }; } });
    hubPaintBadge();
    planSheetClose();
    if (!document.getElementById('hub-screen').classList.contains('hidden')) renderHub();
    setStatusMessage(document.getElementById('hub-msg'), t(status === 'approved' ? 'hub_approved_msg' : 'hub_rejected_msg'), 'success');
  } catch (error) { window.alert(problemText(error)); }
}

function renderHubApprovals(list) {
  const rows = hubCustom.filter(function (c) { return c.status === 'pending'; });
  if (!rows.length) { list.appendChild(planEl('p', 'hint-text', t('hub_no_pending'))); return; }
  rows.forEach(function (c) {
    const card = planEl('button', 'hub-card');
    card.type = 'button';
    card.setAttribute('data-cid', c._id);
    const head = planEl('div', 'hub-card-head');
    head.appendChild(planEl('strong', '', c.kind === 'plan' ? pv(c.title) : hubName(c.data || {})));
    head.appendChild(planEl('span', 'hub-st wait', t('hub_kind_' + c.kind)));
    card.appendChild(head);
    card.appendChild(planEl('span', 'hub-card-meta', fill('hub_added_by', { name: c.authorName || c.author }) + ' · ' + String(c.createdAt || '').slice(0, 10)));
    card.addEventListener('click', function () {
      if (c.kind === 'plan') openHubPlanPreview(c);
      else openHubDetail(c.kind, hubCustomEntry(c));
    });
    list.appendChild(card);
  });
}

export function hubTplWeeks(tp) {
  return (tp.periods || []).reduce(function (s, p) { return s + (p.blocks || []).reduce(function (x, b) { return x + (b.loads || []).length; }, 0); }, 0);
}

function openHubPlanPreview(c) {
  const tp = c.data || {};
  const body = planSheetOpen(pv(c.title) || pv(tp.title));
  body.appendChild(planEl('p', 'hint-text', [sportName(tp.sport), fill('plan_weeks_n', { n: hubTplWeeks(tp) }), fill('hub_sessions_n', { n: Object.keys(tp.sessions || {}).length })].join(' · ')));
  const by = planEl('div', 'hub-by');
  by.appendChild(planEl('span', '', fill('hub_added_by', { name: c.authorName || c.author })));
  body.appendChild(by);
  hubSection(body, t('plan_f_goal'), pv(tp.goal));
  const ph = planEl('div', 'plan-tpl-phases');
  (tp.periods || []).forEach(function (p) {
    const w = (p.blocks || []).reduce(function (x, b) { return x + (b.loads || []).length; }, 0);
    const seg = planEl('span', '', planPeriodType(p.type)[readLang()]);
    seg.style.flex = String(w || 1);
    seg.style.background = planPeriodType(p.type).color;
    ph.appendChild(seg);
  });
  body.appendChild(ph);
  const ses = planEl('ul', 'hub-steps');
  Object.keys(tp.sessions || {}).forEach(function (k) {
    const s = tp.sessions[k];
    ses.appendChild(planEl('li', '', pv(s.title) + ' — ' + fill('hub_items_n', { n: (s.items || []).length })));
  });
  hubSection(body, t('hub_sessions'), ses);
  hubCustomActions(body, c);
}

/* ---------- تسجيل نتيجة اختبار ---------- */

function openHubRecord(test) {
  const body = planSheetOpen(t('hub_record') + ' — ' + pv(test.name));
  const form = planEl('div', 'hub-form');
  const who = document.createElement('select');
  who.id = 'hub-rec-client';
  const o0 = document.createElement('option');
  o0.value = '';
  o0.textContent = t('hub_pick_client');
  who.appendChild(o0);
  (getClientsAll() || []).forEach(function (c) {
    const o = document.createElement('option');
    o.value = c.email;
    o.textContent = c.name;
    who.appendChild(o);
  });
  const val = document.createElement('input');
  val.type = 'number';
  val.step = 'any';
  val.id = 'hub-rec-value';
  val.placeholder = fill('hub_value_ph', { unit: test.unit || '' });
  const sex = document.createElement('select');
  sex.id = 'hub-rec-sex';
  [['', t('hub_sex_pick')], ['m', t('hub_sex_m')], ['f', t('hub_sex_f')]].forEach(function (p) {
    const o = document.createElement('option');
    o.value = p[0];
    o.textContent = p[1];
    sex.appendChild(o);
  });
  const age = document.createElement('input');
  age.type = 'number';
  age.id = 'hub-rec-age';
  age.placeholder = t('hub_age_ph');
  const date = document.createElement('input');
  date.type = 'date';
  date.value = todayStamp;
  const note = document.createElement('input');
  note.placeholder = t('hub_rec_note_ph');
  const out = planEl('div', 'hub-rate');
  out.id = 'hub-rec-rate';
  const hist = planEl('div', 'hub-hist');
  const lbl = function (text, el) { const l = planEl('label', 'plan-field', text); l.appendChild(el); return l; };
  const paint = function () {
    out.innerHTML = '';
    const r = hubRate(test, val.value, sex.value, Number(age.value) || 0);
    if (!r) { if (val.value !== '' && test.norms && test.norms.length) out.appendChild(planEl('span', 'hint-text', t('hub_no_group'))); return; }
    const rt = hubRating(r.rating);
    const chip = planEl('span', 'hub-band-r', rt[readLang()]);
    chip.style.background = rt.color;
    out.append(planEl('span', '', t('hub_rating') + ': '), chip, planEl('span', 'hint-text', ' ' + pv(r.group.group)));
  };
  who.addEventListener('change', function () {
    const c = (getClientsAll() || []).filter(function (x) { return x.email === who.value; })[0];
    if (c) {
      if (c.gender === 'male') sex.value = 'm';
      else if (c.gender === 'female') sex.value = 'f';
      const a = hubAgeFromDob(c.dob);
      if (a) age.value = a;
    }
    paint();
    hubPaintHistory(hist, test, who.value);
  });
  [val, sex, age].forEach(function (el) { el.addEventListener('input', paint); el.addEventListener('change', paint); });
  const g = planEl('div', 'plan-grid2');
  g.append(lbl(t('hub_sex'), sex), lbl(t('hub_age'), age));
  const save = planEl('button', '', t('hub_rec_save'));
  save.type = 'button';
  save.id = 'hub-rec-save';
  const msg = planEl('p', 'message');
  save.addEventListener('click', async function () {
    if (!who.value || val.value === '') { msg.className = 'message error'; msg.textContent = t('hub_rec_need'); return; }
    const r = hubRate(test, val.value, sex.value, Number(age.value) || 0);
    const rec = {
      testId: test.id, testName: test.name || '', unit: test.unit || '', better: test.better || 'higher',
      clientEmail: who.value, value: Number(val.value), sex: sex.value, age: Number(age.value) || 0,
      rating: r ? r.rating : '', group: r ? (r.group.group || '') : '',
      date: date.value || todayStamp, note: note.value.trim(),
      by: readCurrentProviderEmail(), byName: (readCurrentProviderData() && readCurrentProviderData().name) || '',
      createdAt: new Date().toISOString()
    };
    try {
      await addDoc(collection(db, 'testResults'), rec);
      notify(who.value, 'test_result', { target: 'tests', params: function () { return { name: pv(test.name) }; } });
      setStatusMessage(msg, t('hub_rec_saved'), 'success');
      val.value = '';
      note.value = '';
      paint();
      hubPaintHistory(hist, test, who.value);
    } catch (error) { msg.className = 'message error'; msg.textContent = problemText(error); }
  });
  form.append(lbl(t('hub_client'), who), lbl(fill('hub_value', { unit: test.unit || '' }), val), g, lbl(t('hub_date'), date), note, out, save, msg, hist);
  body.appendChild(form);
}

async function hubFetchResults(email) {
  try {
    const snap = await getDocs(query(collection(db, 'testResults'), where('clientEmail', '==', email)));
    return snap.docs.map(function (d) { return Object.assign({ _id: d.id }, d.data()); })
      .sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')) || String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });
  } catch (error) { return []; }
}

function hubResultRow(r, showName) {
  const row = planEl('div', 'hub-res');
  const top = planEl('div', 'hub-res-top');
  if (showName) top.appendChild(planEl('strong', '', pv(r.testName)));
  top.appendChild(planEl('span', 'hub-res-v', r.value + (r.unit ? ' ' + r.unit : '')));
  if (r.rating) {
    const rt = hubRating(r.rating);
    const chip = planEl('span', 'hub-band-r', rt[readLang()]);
    chip.style.background = rt.color;
    top.appendChild(chip);
  }
  row.appendChild(top);
  row.appendChild(planEl('span', 'hint-text', [r.date, r.byName || '', r.note || ''].filter(Boolean).join(' · ')));
  return row;
}

async function hubPaintHistory(box, test, email) {
  box.innerHTML = '';
  if (!email) return;
  const rows = (await hubFetchResults(email)).filter(function (r) { return r.testId === test.id; });
  if (!rows.length) return;
  box.appendChild(planEl('h4', '', t('hub_history')));
  /* الفرق عن القياس اللي قبله */
  rows.forEach(function (r, i) {
    const row = hubResultRow(r, false);
    const prev = rows[i + 1];
    if (prev && prev.value !== r.value) {
      const better = test.better === 'lower' ? r.value < prev.value : r.value > prev.value;
      const d = Math.round((r.value - prev.value) * 100) / 100;
      row.querySelector('.hub-res-top').appendChild(planEl('span', 'hub-delta ' + (better ? 'up' : 'down'), (d > 0 ? '+' : '') + d));
    }
    box.appendChild(row);
  });
}

/* تبويب «الاختبارات» في شاشة المتابعة — للعميل وللمدرب */
export async function loadTestResults(email) {
  const box = document.getElementById('pt-list');
  if (!box) return;
  box.innerHTML = '';
  box.appendChild(planEl('p', 'hint-text', t('loading')));
  const rows = await hubFetchResults(email);
  box.innerHTML = '';
  if (!rows.length) { box.appendChild(planEl('p', 'hint-text', t('pt_empty'))); return; }
  /* آخر نتيجة لكل اختبار فوق، والتاريخ كله جوه */
  const byTest = {};
  rows.forEach(function (r) { (byTest[r.testId] = byTest[r.testId] || []).push(r); });
  Object.keys(byTest).forEach(function (id) {
    const list = byTest[id];
    const det = planEl('details', 'hub-pt');
    const sum = planEl('summary', '');
    sum.appendChild(hubResultRow(list[0], true));
    det.appendChild(sum);
    list.slice(1).forEach(function (r) { det.appendChild(hubResultRow(r, false)); });
    if (list.length === 1) det.appendChild(planEl('p', 'hint-text', t('pt_first')));
    box.appendChild(det);
  });
}

/* ---------- إضافة عنصر جديد ---------- */

function hubTextVal(arText, enText) {
  const a = String(arText || '').trim();
  const e = String(enText || '').trim();
  if (!a && !e) return '';
  return { ar: a || e, en: e || a };
}

function hubLines(text) {
  return String(text || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean).map(function (x) { return { ar: x, en: x }; });
}

function openHubAdd(kind) {
  const body = planSheetOpen(t('hub_add_' + kind));
  body.appendChild(planEl('p', 'hint-text', hubIsOwner() ? t('hub_add_owner_note') : t('hub_add_note')));
  const form = planEl('div', 'hub-form');
  form.id = 'hub-add-form';
  const f = {};
  const field = function (key, label, el) {
    const l = planEl('label', 'plan-field', label);
    l.appendChild(el);
    form.appendChild(l);
    f[key] = el;
    return el;
  };
  const inp = function (ph) { const i = document.createElement('input'); if (ph) i.placeholder = ph; return i; };
  const area = function (ph, rows) { const a = document.createElement('textarea'); a.rows = rows || 3; if (ph) a.placeholder = ph; return a; };
  const sel = function (list, withEmpty) {
    const s = document.createElement('select');
    if (withEmpty) { const o = document.createElement('option'); o.value = ''; o.textContent = withEmpty; s.appendChild(o); }
    list.forEach(function (x) { const o = document.createElement('option'); o.value = x.id; o.textContent = x[readLang()] || x.id; s.appendChild(o); });
    return s;
  };
  const sport = document.createElement('select');
  fillSportSelect(sport, true);
  if (kind !== 'rules') {
    const all = sport.querySelector('option[value=""]');
    if (all) all.textContent = t('hub_all_sports');
  }
  if (hubFilter.sport) sport.value = hubFilter.sport;

  if (kind !== 'rules') {
    field('nameAr', t('hub_f_name_ar'), inp());
    field('nameEn', t('hub_f_name_en'), inp());
  }
  field('sport', t('hub_f_sport'), sport);
  if (kind === 'tests') {
    field('cat', t('hub_f_cat'), sel(TEST_CATEGORIES));
    field('measures', t('hub_measures'), area('', 2));
    field('protocol', t('hub_protocol'), area(t('hub_protocol_ph'), 4));
    field('equipment', t('hub_equipment'), area(t('hub_lines_ph'), 3));
    const g = planEl('div', 'plan-grid2');
    const unit = sel(TEST_UNITS.map(function (u) { return { id: u, ar: u, en: u }; }));
    const better = sel([{ id: 'higher', ar: t('hub_better_higher'), en: t('hub_better_higher') }, { id: 'lower', ar: t('hub_better_lower'), en: t('hub_better_lower') }]);
    const lu = planEl('label', 'plan-field', t('hub_unit'));
    lu.appendChild(unit);
    const lb = planEl('label', 'plan-field', t('hub_better'));
    lb.appendChild(better);
    g.append(lu, lb);
    form.appendChild(g);
    f.unit = unit;
    f.better = better;
    form.appendChild(planEl('h4', '', t('hub_norms')));
    form.appendChild(planEl('p', 'hint-text', t('hub_norms_hint')));
    const normsBox = planEl('div', 'hub-norm-edit');
    form.appendChild(normsBox);
    f.norms = normsBox;
    const addNorm = planEl('button', 'secondary', t('hub_add_norm'));
    addNorm.type = 'button';
    addNorm.id = 'hub-add-norm';
    addNorm.addEventListener('click', function () { hubNormEditor(normsBox); });
    form.appendChild(addNorm);
    field('notes', t('hub_notes'), area('', 2));
    field('source', t('hub_source'), inp(t('hub_source_ph')));
  } else if (kind === 'equip') {
    field('cat', t('hub_f_cat'), sel(EQUIP_CATEGORIES));
    field('use', t('hub_use'), area('', 2));
    field('specs', t('hub_specs'), area('', 2));
    field('safety', t('hub_safety'), area('', 2));
  } else if (kind === 'rules') {
    form.appendChild(planEl('p', 'hint-text', t('hub_rules_hint')));
    RULE_SECTIONS.forEach(function (s) { field('sec_' + s.id, s[readLang()], area(t('hub_rule_ph'), 3)); });
    field('source', t('hub_source'), inp(t('hub_source_ph')));
  } else if (kind === 'tactics') {
    const g = planEl('div', 'plan-grid2');
    const kk = sel(TACTIC_KINDS);
    const lv = sel(['beginner', 'intermediate', 'advanced'].map(function (x) { return { id: x, ar: t('plan_lv_' + x), en: t('plan_lv_' + x) }; }));
    const l1 = planEl('label', 'plan-field', t('hub_f_kind'));
    l1.appendChild(kk);
    const l2 = planEl('label', 'plan-field', t('hub_f_level'));
    l2.appendChild(lv);
    g.append(l1, l2);
    form.appendChild(g);
    f.tkind = kk;
    f.level = lv;
    field('desc', t('hub_desc'), area('', 2));
    field('when', t('hub_when'), area('', 2));
    field('steps', t('hub_steps'), area(t('hub_lines_ph'), 4));
    field('cues', t('hub_cues'), area(t('hub_lines_ph'), 2));
  }
  const msg = planEl('p', 'message');
  const save = planEl('button', '', hubIsOwner() ? t('hub_publish') : t('hub_send_review'));
  save.type = 'button';
  save.id = 'hub-add-save';
  save.addEventListener('click', async function () {
    const data = hubCollect(kind, f);
    if (data.error) { msg.className = 'message error'; msg.textContent = t(data.error); return; }
    save.disabled = true;
    const ok = await hubSubmit(kind, data.item, pv(data.item.name) || sportName(data.item.sport), msg);
    save.disabled = false;
    if (ok) {
      planSheetClose();
      renderHub();
    }
  });
  form.append(save, msg);
  body.appendChild(form);
}

function hubNormEditor(box) {
  const g = planEl('div', 'hub-norm-g');
  const label = document.createElement('input');
  label.placeholder = t('hub_norm_group_ph');
  label.className = 'hn-label';
  const sex = document.createElement('select');
  sex.className = 'hn-sex';
  [['any', t('hub_sex_any')], ['m', t('hub_sex_m')], ['f', t('hub_sex_f')]].forEach(function (p) {
    const o = document.createElement('option');
    o.value = p[0];
    o.textContent = p[1];
    sex.appendChild(o);
  });
  const a1 = document.createElement('input');
  a1.type = 'number';
  a1.placeholder = t('hub_age_from');
  a1.className = 'hn-a1';
  const a2 = document.createElement('input');
  a2.type = 'number';
  a2.placeholder = t('hub_age_to');
  a2.className = 'hn-a2';
  const top = planEl('div', 'hub-norm-top');
  top.append(label, sex, a1, a2);
  g.appendChild(top);
  TEST_RATINGS.forEach(function (r) {
    const row = planEl('div', 'hub-norm-row');
    row.setAttribute('data-r', r.id);
    const chip = planEl('span', 'hub-band-r', r[readLang()]);
    chip.style.background = r.color;
    const mn = document.createElement('input');
    mn.type = 'number';
    mn.step = 'any';
    mn.placeholder = t('hub_min');
    mn.className = 'hn-min';
    const mx = document.createElement('input');
    mx.type = 'number';
    mx.step = 'any';
    mx.placeholder = t('hub_max');
    mx.className = 'hn-max';
    row.append(chip, mn, mx);
    g.appendChild(row);
  });
  const rm = planEl('button', 'link danger-link', t('plan_remove'));
  rm.type = 'button';
  rm.addEventListener('click', function () { g.remove(); });
  g.appendChild(rm);
  box.appendChild(g);
}

function hubReadNorms(box) {
  const out = [];
  box.querySelectorAll('.hub-norm-g').forEach(function (g) {
    const bands = [];
    g.querySelectorAll('.hub-norm-row').forEach(function (row) {
      const mn = row.querySelector('.hn-min').value;
      const mx = row.querySelector('.hn-max').value;
      if (mn === '' && mx === '') return;
      const b = { r: row.getAttribute('data-r') };
      if (mn !== '') b.min = Number(mn);
      if (mx !== '') b.max = Number(mx);
      bands.push(b);
    });
    if (!bands.length) return;
    const lbl = g.querySelector('.hn-label').value.trim();
    const n = { group: { ar: lbl || t('hub_norm_default'), en: lbl || 'Norms' }, sex: g.querySelector('.hn-sex').value, bands: bands };
    const a1 = Number(g.querySelector('.hn-a1').value);
    const a2 = Number(g.querySelector('.hn-a2').value);
    if (a1 && a2 && a1 <= a2) n.age = [a1, a2];
    out.push(n);
  });
  return out;
}

function hubCollect(kind, f) {
  const sport = f.sport.value;
  if (kind === 'rules') {
    if (!sport) return { error: 'hub_need_sport' };
    const sections = [];
    RULE_SECTIONS.forEach(function (s) {
      const items = String(f['sec_' + s.id].value || '').split('\n').map(function (line) {
        const L = line.trim();
        if (!L) return null;
        const i = L.indexOf(':') !== -1 ? L.indexOf(':') : L.indexOf('：');
        const label = i > 0 ? L.slice(0, i).trim() : L;
        const value = i > 0 ? L.slice(i + 1).trim() : '';
        return { label: { ar: label, en: label }, value: { ar: value, en: value } };
      }).filter(Boolean);
      if (items.length) sections.push({ id: s.id, items: items });
    });
    if (!sections.length) return { error: 'hub_need_content' };
    return { item: { sport: sport, source: f.source.value.trim(), sections: sections } };
  }
  const name = hubTextVal(f.nameAr.value, f.nameEn.value);
  if (!name) return { error: 'hub_need_name' };
  const sports = [sport || 'all'];
  if (kind === 'tests') {
    if (!String(f.protocol.value).trim()) return { error: 'hub_need_protocol' };
    return { item: {
      name: name, category: f.cat.value, sports: sports,
      measures: hubTextVal(f.measures.value), protocol: hubTextVal(f.protocol.value),
      equipment: hubLines(f.equipment.value), unit: f.unit.value, better: f.better.value,
      norms: hubReadNorms(f.norms), source: f.source.value.trim(), notes: hubTextVal(f.notes.value)
    } };
  }
  if (kind === 'equip') {
    return { item: { name: name, category: f.cat.value, sports: sports, use: hubTextVal(f.use.value), specs: hubTextVal(f.specs.value), safety: hubTextVal(f.safety.value) } };
  }
  const steps = hubLines(f.steps.value);
  if (!steps.length) return { error: 'hub_need_steps' };
  return { item: {
    name: name, sport: sport || 'general', kind: f.tkind.value, level: f.level.value,
    desc: hubTextVal(f.desc.value), when: hubTextVal(f.when.value), steps: steps, cues: hubLines(f.cues.value)
  } };
}

/* بيتحفظ معتمد على طول لو صاحب المنصة، وإلا بيستنى موافقته */
async function hubSubmit(kind, item, title, msg) {
  const owner = hubIsOwner();
  const rec = {
    kind: kind, data: item, title: title || '',
    status: owner ? 'approved' : 'pending',
    author: readCurrentProviderEmail(),
    authorName: (readCurrentProviderData() && readCurrentProviderData().name) || '',
    createdAt: new Date().toISOString()
  };
  if (docTooBig(rec, msg)) return false;
  try {
    const ref = await addDoc(collection(db, 'customLib'), rec);
    hubCustom.unshift(Object.assign({ _id: (ref && ref.id) || ('local' + Date.now()) }, rec));
    if (typeof PLAN_CUSTOM_CACHE !== 'undefined') PLAN_CUSTOM_CACHE = null;
    if (!owner) notify(COACH_EMAIL, 'lib_pending', { target: 'hub', about: 'approvals', params: function () { return { name: rec.authorName || rec.author, item: title }; } });
    setStatusMessage(document.getElementById(kind === 'plan' ? 'plan-msg' : 'hub-msg'), t(owner ? 'hub_published' : 'hub_sent'), 'success');
    return true;
  } catch (error) {
    if (msg) { msg.className = 'message error'; msg.textContent = problemText(error); }
    return false;
  }
}

/* ---------- المخطط: «احفظ كبرنامج» + البرامج المضافة ---------- */

var PLAN_CUSTOM_CACHE = null;

export async function planSaveAsTemplate() {
  if (!readPlanCurrent()) return;
  const weeks = planWeeksFlat(readPlanCurrent()).length;
  if (!weeks || !Object.keys(readPlanCurrent().sessions || {}).length) { setStatusMessage(document.getElementById('plan-msg'), t('plan_tpl_empty'), 'warning'); return; }
  const title = window.prompt(t('plan_tpl_name_q'), pv(readPlanCurrent().title) || '');
  if (title === null) return;
  const name = title.trim() || pv(readPlanCurrent().title) || t('plan_title');
  await hubSubmit('plan', planToTemplate(readPlanCurrent(), name), name, document.getElementById('plan-msg'));
}

/* البرامج المضافة (المعتمدة + بتاعتي) جوه شاشة اختيار البرامج */
export async function planCustomTemplates() {
  if (PLAN_CUSTOM_CACHE) return PLAN_CUSTOM_CACHE;
  await hubLoadCustom();
  const me = readCurrentProviderEmail();
  PLAN_CUSTOM_CACHE = hubCustom.filter(function (c) {
    return c.kind === 'plan' && (c.status === 'approved' || c.author === me);
  }).map(function (c) {
    return Object.assign({}, c.data || {}, { id: 'cu_' + c._id, _custom: c });
  });
  return PLAN_CUSTOM_CACHE;
}

/* ============================================================
   الكارت العام للمتخصص (providerPublic) — الاسم والصورة والتخصصات بس.
   صفحة الترحيب (من غير تسجيل دخول) بتقرا ده، ومستند providers نفسه
   (فيه بيانات الدفع والصلاحيات) مابقاش مقروء غير للمسجلين.
   ============================================================ */
export function authEmailLower() {
  return String((auth.currentUser && auth.currentUser.email) || '').toLowerCase();
}

function providerPublicData(p) {
  const specs = providerSpecialties(p);
  const photo = (typeof p.photo === 'string' && p.photo.length < 380000) ? p.photo : '';
  return {
    name: String(p.name || '').slice(0, 80),
    photo: photo,
    specialties: specs,
    specialty: String(p.specialty || specs[0] || ''),
    updatedAt: new Date().toISOString()
  };
}

export async function syncProviderPublic(email, p) {
  if (!email || !p) return;
  try { await setDoc(doc(db, 'providerPublic', email), providerPublicData(p)); } catch (error) { /* مش هيوقف الحفظ */ }
}

/* الإدارة بتفتح قايمة المتخصصين = نحدّث الكروت اللي اتغيرت بس */
export async function backfillProviderPublic(list) {
  if (!isFullAdminAccount() || !Array.isArray(list)) return;
  const existing = {};
  try {
    const snap = await getDocsCached('providerPublic');
    snap.docs.forEach(function (d) { existing[d.id] = d.data(); });
  } catch (error) { return; }
  const live = {};
  for (let i = 0; i < list.length; i++) {
    const p = list[i];
    if (!p || !p.email || !p.name || !providerSpecialties(p).length) continue;
    live[p.email] = true;
    const want = providerPublicData(p);
    const have = existing[p.email];
    const same = have && have.name === want.name && have.photo === want.photo
      && JSON.stringify(have.specialties || []) === JSON.stringify(want.specialties) && have.specialty === want.specialty;
    if (!same) await syncProviderPublic(p.email, p);
  }
  for (const id in existing) {
    if (!live[id]) { try { await deleteDoc(doc(db, 'providerPublic', id)); } catch (error) { /* عادي */ } }
  }
}

/* ============================================================
   المرحلة ٢ — الهوية والاستعلامات
   • users/{uid}: سجل لكل حساب (الـ UID هو الهوية الثابتة، والإيميل
     معلومة). مابيتستخدمش في الصلاحيات لسه — أساس النقل التدريجي.
   • teamEmails: نسخة "قابلة للبحث" من فريق العميل (team كان map
     مينفعش يتعمل عليه استعلام) — عشان كل متخصص يجيب عملاءه بس بدل
     ما يحمّل كل العملاء ويفلتر على جهازه.
   ============================================================ */
export function upsertUserRegistry(user) {
  try {
    if (!user || !user.uid || !user.email) return;
    const key = 'adam-reg:' + user.uid;
    let last = '';
    try { last = localStorage.getItem(key) || ''; } catch (e) { last = ''; }
    if (last === todayStamp) return;          /* مرة في اليوم كفاية */
    setDoc(doc(db, 'users', user.uid), {
      uid: user.uid,
      email: String(user.email),
      emailVerified: !!user.emailVerified,
      lastLoginAt: new Date().toISOString()
    }, { merge: true }).then(function () {
      try { localStorage.setItem(key, todayStamp); } catch (e) { /* عادي */ }
    }).catch(function () { /* مش هيوقف الدخول */ });
  } catch (error) { /* عادي */ }
}

/*
 * Phase 3.4: بلاغات الإصابة عليها staff = المدرب الأساسي + الفريق وقت
 * البلاغ، عشان المتخصص يجيب بلاغات عملاءه باستعلام (قواعد الأمان مش
 * بتسمحله يقرا كل البلاغات). الإدارة بتزامنها مع الفريق الحالي.
 */
function staffListOf(data) {
  const out = teamListOf((data || {}).team);
  const coach = String((data || {}).coachEmail || '').toLowerCase().trim();
  if (coach && out.indexOf(coach) === -1) out.push(coach);
  return out.sort();
}

export async function injuryStaffFor(email) {
  try {
    const snap = await getDoc(doc(db, 'clients', email));
    return staffListOf(snap.exists() ? snap.data() : {});
  } catch (error) {
    return [];
  }
}

export function fetchStaffInjuryReports() {
  if (isFullAdminAccount()) return getDocs(collection(db, 'injuryReports'));
  return getDocs(query(collection(db, 'injuryReports'), where('staff', 'array-contains', readCurrentProviderEmail())));
}

export async function backfillInjuryStaff(reportDocs, clientDocs) {
  const byEmail = {};
  clientDocs.forEach(function (d) { byEmail[d.id] = d.data() || {}; });
  for (let i = 0; i < reportDocs.length; i++) {
    const r = reportDocs[i].data() || {};
    if (!r.clientEmail || !byEmail[r.clientEmail]) continue;
    const want = staffListOf(byEmail[r.clientEmail]);
    const have = Array.isArray(r.staff) ? r.staff.slice().sort() : null;
    if (have && JSON.stringify(have) === JSON.stringify(want)) continue;
    try { await updateDoc(doc(db, 'injuryReports', reportDocs[i].id), { staff: want }); } catch (error) { /* نكمّل */ }
  }
}

export function teamListOf(team) {
  const out = [];
  Object.keys(team || {}).forEach(function (k) {
    const v = String((team || {})[k] || '').toLowerCase().trim();
    if (v && out.indexOf(v) === -1) out.push(v);
  });
  return out.sort();
}

/* عملائي أنا بس: الإدارة ترى الكل، وأي مدرب أو متخصص آخر يرى العملاء
   الذين هو مدربهم الأساسي (coachEmail) أو عضو في فريقهم (teamEmails) فقط.
   قواعد Firestore لا تسمح لغير الإدارة بقراءة قائمة العملاء كلها، لذلك
   نجمع نتيجتي الاستعلامين ونحذف المكرر */
export async function fetchMyClientDocs() {
  const me = String(readCurrentProviderEmail() || '').toLowerCase();
  if (isFullAdminAccount()) return getDocs(collection(db, 'clients'));
  if (!me) return { docs: [] };
  const results = await Promise.all([
    getDocs(query(collection(db, 'clients'), where('coachEmail', '==', me))).catch(function () { return { docs: [] }; }),
    getDocs(query(collection(db, 'clients'), where('teamEmails', 'array-contains', me))).catch(function () { return { docs: [] }; })
  ]);
  const seen = {};
  const docs = [];
  results.forEach(function (snap) {
    snap.docs.forEach(function (d) { if (!seen[d.id]) { seen[d.id] = true; docs.push(d); } });
  });
  return { docs: docs };
}

export async function backfillTeamEmails(docs) {
  for (let i = 0; i < docs.length; i++) {
    const d = docs[i].data() || {};
    if (!d.team) continue;
    const want = teamListOf(d.team);
    const have = Array.isArray(d.teamEmails) ? d.teamEmails.slice().sort() : null;
    if (have && JSON.stringify(have) === JSON.stringify(want)) continue;
    try { await updateDoc(doc(db, 'clients', docs[i].id), { teamEmails: want }); } catch (error) { /* نكمّل */ }
  }
}
