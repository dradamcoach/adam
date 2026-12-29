/*
 * الرئيسية على التصميم المعتمد (شاشة 52): أيام الأسبوع، البحث و«بلّغ عن إصابة»،
 * ملاحظة المدرب، ودوائر الفريق. كل القديم يفضل تحت «كل الأدوات».
 */
import { doc } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getDoc } from './db-read.js?v=1';
import { pregAllowed, pregnantNow } from './pregnancy.js?v=12';

let noteKey = '', note = null;

function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function put(home, id) { let e = document.getElementById(id); if (!e) { e = el('div'); e.id = id; home.appendChild(e); } e.textContent = ''; return e; }

function paintNote() {
  const box = document.getElementById('cd-note');
  if (!box) return;
  box.textContent = '';
  box.classList.toggle('hidden', !note);
  if (!note) return;
  const b = el('button', 'cd-note'); b.type = 'button';
  const img = el('img'); img.src = 'assets/v6/tabs/role-coach.webp'; img.alt = '';
  const txt = el('span'); txt.append(el('small', '', note.who), el('b', '', note.text));
  b.append(img, txt);
  b.addEventListener('click', function () { const v = document.getElementById('view-team-btn'); if (v) v.click(); });
  box.appendChild(b);
}

async function loadNote(d) {
  const emails = (d.teamEmails || []).map(function (e) { return String(e || '').toLowerCase(); }).filter(Boolean);
  const key = d.email + '|' + emails.join(',');
  if (key === noteKey) return;
  noteKey = key; note = null;
  if (!d.email || !emails.length) return;
  try {
    const found = await Promise.all(emails.slice(0, 5).map(async function (email) {
      const n = await getDoc(doc(d.db, 'consultNotes', d.noteId(d.email, email))).catch(function () { return null; });
      if (!n || !n.exists() || !n.data().text) return null;
      return { email: email, text: String(n.data().text), at: String(n.data().updatedAt || '') };
    }));
    const newest = found.filter(Boolean).sort(function (a, b) { return b.at.localeCompare(a.at); })[0];
    if (!newest) return;
    const p = await getDoc(doc(d.db, 'providers', newest.email)).catch(function () { return null; });
    const name = p && p.exists() ? p.data().name : '';
    note = { who: name || d.t('cd_team_note'), text: newest.text.split('\n')[0].slice(0, 120) };
    if (key === noteKey) paintNote();
  } catch (e) { noteKey = ''; }
}

export function renderClientDash(d) {
  const home = document.getElementById('client-home');
  if (!home) return;

  /* أيام الأسبوع من النهاردة */
  const days = put(home, 'cd-days');
  const names = d.days();
  for (let k = 0; k < 7; k++) {
    const idx = (d.todayIndex + k) % 7;
    const day = d.week && d.week[idx];
    const b = el('button', k === 0 ? 'on' : (day && day.rest ? 'rest' : '')); b.type = 'button';
    b.append(el('span', '', k === 0 ? d.t('cd_today') : (document.documentElement.lang === 'en' ? String(names[idx]).slice(0, 3) : names[idx])), el('i'));
    b.addEventListener('click', function () { d.openDay(idx); });
    days.appendChild(b);
  }

  /* البحث والإبلاغ عن إصابة */
  const row = put(home, 'cd-search');
  const s = el('button', 'cd-q', d.t('cd_search')); s.type = 'button'; s.setAttribute('data-adam-open', 'search');
  const inj = el('button', 'cd-inj', d.t('cd_report')); inj.type = 'button';
  inj.addEventListener('click', function () { const go = document.getElementById('report-injury-btn'); if (go) go.click(); });
  row.append(s, inj);

  /* للحامل فقط: مدخل قسم الحمل */
  const pg = put(home, 'cd-preg');
  if (pregnantNow() && pregAllowed()) {
    const b = el('button', 'cd-note'); b.type = 'button'; b.setAttribute('data-adam-open', 'preg');
    const img = el('img'); img.src = 'assets/c/women-pregnant.webp'; img.alt = '';
    const en = document.documentElement.lang === 'en';
    const txt = el('span'); txt.append(el('small', '', en ? 'Pregnancy' : 'الحمل'), el('b', '', en ? 'Exercise and food for this month' : 'تمارين وأكل هذا الشهر'));
    b.append(img, txt); pg.appendChild(b);
  }

  /* للعميلة (غير الحامل): متابعة الدورة */
  const cy = put(home, 'cd-cycle');
  if (!pregnantNow() && window.__adamFem && window.__adamFem()) {
    const en = document.documentElement.lang === 'en';
    import('./cycle-tracker.js?v=1').then((m) => {
      if (!cy.isConnected) return;
      const b = el('button', 'cd-note'); b.type = 'button'; b.setAttribute('data-adam-open', 'cycle');
      const img = el('img'); img.src = 'assets/c/women-cycle.webp'; img.alt = '';
      const txt = el('span'); txt.append(el('small', '', en ? 'Your cycle' : 'دورتك'), el('b', '', m.cycleLine(en)));
      b.append(img, txt); cy.replaceChildren(b);
    }).catch(() => { /* اختياري */ });
  } else cy.replaceChildren();

  put(home, 'cd-note');
  paintNote();
  loadNote(d);
}
