/* ADAM — تعافي العضلات: تقدير من سجل الحصص المحفوظ (progress/{email}.sessions).
   لا يقرأ ولا يحفظ أي بيانات جديدة. الزمن اللازم تقدير عام وليس قياسًا طبيًا. */
import { MUSCLE_KEYS, muscleKey, appMuscleKey } from '../adam-progress.js?v=2';

/* العضلات الكبيرة تحتاج وقتًا أطول */
const LONG = { quadriceps: 1, hamstrings: 1, glutes: 1, middleback: 1, lats: 1, lowerback: 1, chest: 1, adductors: 1 };

/* sessions: السجل · lookup(lib) يرجع تمرين المكتبة · يرجع [{key, pct, hours, sets}] للعضلات المتمرنة آخر 7 أيام */
export function muscleRecovery(sessions, lookup, now) {
  const at = now || Date.now();
  const seen = {};
  (Array.isArray(sessions) ? sessions : []).forEach(function (session) {
    if (!session || !Array.isArray(session.ex)) return;
    const end = Date.parse(session.end || '') || Date.parse(String(session.date || '') + 'T18:00:00');
    if (!end || at - end > 7 * 86400000 || end - at > 3600000) return;
    const load = {};
    session.ex.forEach(function (row) {
      const exercise = row && row.lib ? lookup(row.lib) : null;
      if (!exercise) return;
      const sets = Array.isArray(row.s) ? row.s.length : 0;
      (exercise.primaryMuscles || []).forEach(function (m) { load[muscleKey(m)] = (load[muscleKey(m)] || 0) + sets; });
      (exercise.secondaryMuscles || []).forEach(function (m) { load[muscleKey(m)] = (load[muscleKey(m)] || 0) + sets / 2; });
    });
    Object.keys(load).forEach(function (key) {
      if (MUSCLE_KEYS.indexOf(key) === -1 || !load[key]) return;
      const factor = load[key] <= 3 ? 0.75 : load[key] >= 10 ? 1.25 : 1;
      const need = (LONG[key] ? 72 : 48) * factor;
      const hours = Math.max(0, (at - end) / 3600000);
      const pct = Math.min(100, Math.round(hours / need * 100));
      const prev = seen[key];
      /* أقل نسبة تعافٍ بين حصص الأسبوع هي التي تحكم */
      if (!prev) seen[key] = { key: key, pct: pct, hours: hours, sets: load[key] };
      else { prev.pct = Math.min(prev.pct, pct); prev.hours = Math.min(prev.hours, hours); prev.sets += load[key]; }
    });
  });
  return Object.keys(seen).map(function (k) { return seen[k]; }).sort(function (a, b) { return a.pct - b.pct; });
}

/* بطاقة العرض. ترجع null لو لا يوجد ما يُعرض */
export function recoveryCard(sessions, o) {
  const list = muscleRecovery(sessions, o.lookup);
  if (!list.length) return null;
  const en = o.lang === 'en';
  const L = function (ar, english) { return en ? english : ar; };
  const el = function (tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const card = el('div', 'add-box rc-card');
  card.appendChild(el('h3', '', L('تعافي العضلات', 'Muscle recovery')));
  card.appendChild(el('p', 'hint-text', L('العضلات التي دُرّبت في آخر 7 أيام. باقي العضلات مستريحة.', 'Muscles trained in the last 7 days. The rest are rested.')));
  const grid = el('div', 'rc-grid');
  list.forEach(function (item) {
    const state = item.pct >= 100 ? 'rc-ready' : item.pct >= 60 ? 'rc-near' : 'rc-rest';
    const cell = el('figure', 'rc-cell ' + state);
    const img = el('img');
    img.src = 'assets/v6/mu/' + (o.sex === 'female' ? 'f' : 'm') + '-' + item.key + '.jpg';
    img.alt = '';
    img.loading = 'lazy';
    img.addEventListener('error', function () { img.remove(); });
    cell.appendChild(img);
    const cap = el('figcaption');
    cap.appendChild(el('b', '', o.muscleName(appMuscleKey(item.key))));
    cap.appendChild(el('span', '', (state === 'rc-ready' ? L('جاهزة', 'Ready') : state === 'rc-near' ? L('تقترب', 'Almost') : L('تحتاج راحة', 'Needs rest')) + ' · ' + item.pct + '%'));
    cell.appendChild(cap);
    grid.appendChild(cell);
  });
  card.appendChild(grid);
  card.appendChild(el('p', 'hint-text ld-note', L('تقدير من سجل حصصك وعدد المجموعات، وليس قياسًا طبيًا. إن شعرت بألم فاسترح واستشر مختصًا.', 'An estimate from your logged sessions and sets, not a medical measurement. If something hurts, rest and ask a specialist.')));
  return card;
}
