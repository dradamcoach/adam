/*
 * طباعة وتصدير برامج العملاء (تدريب / تأهيل / تغذية / علاج طبيعي).
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من initClientPrint().
 */
import { SECTION_KEYS, MEAL_KEYS, itemMacros, dayTotals, nutritionDayCount, nutritionHasContent } from './shapes.js?v=1';

let t, days, sectionName, daySessions, sessionLabel, rehabHasContent, exerciseDisplayName, saveCurrentDay, mealName, foodDisplayName, localiseReps, tr, physioHasContent, phRomName, planEl, planSheetOpen, planSheetClose, getLang, getCoachNutrition, getCoachWeek, getCoachRehab, getCurrentClient, getCurrentClientName, getCoachPhysio;

export function initClientPrint(deps) {
  ({ t, days, sectionName, daySessions, sessionLabel, rehabHasContent, exerciseDisplayName, saveCurrentDay, mealName, foodDisplayName, localiseReps, tr, physioHasContent, phRomName, planEl, planSheetOpen, planSheetClose, getLang, getCoachNutrition, getCoachWeek, getCoachRehab, getCurrentClient, getCurrentClientName, getCoachPhysio } = deps);
}

/* ============================================================
   طباعة وتصدير برامج العملاء (تدريب / تأهيل / تغذية / علاج طبيعي)
   بتستخدم نفس محرك adam-print.js: طباعة/PDF وWord وExcel
   ============================================================ */
function cpExLine(ex) {
  const ar = getLang() === 'ar';
  const parts = [];
  if (ex.sets || ex.reps) parts.push((ex.sets ? ex.sets : '') + (ex.sets && ex.reps ? ' × ' : '') + (ex.reps ? localiseReps(String(ex.reps)) : ''));
  if (ex.duration) parts.push((ar ? 'مدة ' : 'Time ') + ex.duration);
  if (ex.distance) parts.push((ar ? 'مسافة ' : 'Dist ') + ex.distance);
  return parts.join(' · ');
}

function cpExNotes(ex) {
  const bits = [];
  if (ex.tempo) bits.push((getLang() === 'ar' ? 'إيقاع ' : 'Tempo ') + ex.tempo);
  if (ex.rir) bits.push('RIR ' + ex.rir);
  if (ex.zone) bits.push(ex.zone);
  if (ex.rom === 'lengthened') bits.push(getLang() === 'ar' ? 'تكرارات جزئية في وضع الإطالة' : 'Lengthened partials');
  if (Array.isArray(ex.setDetails) && ex.setDetails.length) {
    bits.push(ex.setDetails.map(function (s, i) {
      return (i + 1) + ': ' + [s.weight ? s.weight : '', s.reps ? '×' + s.reps : ''].join('').trim();
    }).filter(Boolean).join(' | '));
  }
  if (ex.cues) bits.push(ex.cues);
  return bits.join(' — ');
}

function cpExTable(list, title) {
  const ar = getLang() === 'ar';
  if (!list || !list.length) return null;
  return {
    t: 'table', title: title || '',
    head: ['#', ar ? 'التمرين' : 'Exercise', ar ? 'الأسيت × التكرار' : 'Sets × Reps', ar ? 'الراحة' : 'Rest', ar ? 'الحمل' : 'Load', 'RPE', ar ? 'ملاحظات' : 'Notes'],
    rows: list.map(function (ex, i) {
      return [i + 1, exerciseDisplayName(ex), cpExLine(ex), ex.rest ? localiseReps(String(ex.rest)) : '', ex.load ? localiseReps(String(ex.load)) : '', ex.rpe || '', cpExNotes(ex)];
    })
  };
}

function cpDayCount(day) {
  let n = 0, sets = 0;
  daySessions(day).forEach(function (s) {
    SECTION_KEYS.forEach(function (k) {
      ((s.sections || {})[k] || []).forEach(function (ex) { n++; sets += Number(ex.sets) || 0; });
    });
  });
  return { ex: n, sets: sets };
}

function cpTrainingBlocks(dayIdx) {
  const ar = getLang() === 'ar';
  const dn = days();
  const out = [];
  const list = dayIdx === 'all' ? [0, 1, 2, 3, 4, 5, 6] : [Number(dayIdx) || 0];
  if (dayIdx === 'all') {
    out.push({ t: 'chart', kind: 'bars', title: ar ? 'حجم التمارين في الأسبوع (عدد المجموعات)' : 'Weekly volume (total sets)', labels: list.map(function (i) { return dn[i]; }),
      series: [{ name: ar ? 'مجموعات' : 'Sets', color: '#0b6b5c', values: list.map(function (i) { return cpDayCount(getCoachWeek()[i]).sets; }) }] });
  }
  list.forEach(function (i) {
    const day = getCoachWeek()[i];
    const sess = daySessions(day);
    const c = cpDayCount(day);
    const isRest = sess.every(function (s) { return s.rest; }) || (!c.ex && !day.title);
    out.push({ t: 'h', level: 2, text: dn[i] + (day.title ? ' — ' + tr(day.title) : '') });
    if (isRest && !c.ex) { out.push({ t: 'p', text: ar ? 'يوم راحة' : 'Rest day' }); return; }
    sess.forEach(function (s, si) {
      if (s.rest) return;
      if (sess.length > 1 || s.time) out.push({ t: 'h', level: 3, text: sessionLabel(s, si) + (s.time ? ' · ' + s.time : '') });
      SECTION_KEYS.forEach(function (k) {
        const tb = cpExTable((s.sections || {})[k], sectionName(k));
        if (tb) out.push(tb);
      });
    });
  });
  return out;
}

function cpRehabBlocks() {
  const ar = getLang() === 'ar';
  const r = getCoachRehab();
  const out = [{ t: 'kv', rows: [
    [ar ? 'المنطقة' : 'Body part', r.bodyPart], [ar ? 'الإصابة' : 'Injury', r.injury], [ar ? 'ملاحظات' : 'About', r.about],
    [ar ? 'المرحلة الحالية' : 'Current phase', r.phases[r.currentPhase] ? (r.currentPhase + 1) + ' — ' + r.phases[r.currentPhase].name : '']
  ] }];
  if (r.phases.length) {
    out.push({ t: 'chart', kind: 'bars', title: ar ? 'عدد التمارين في كل مرحلة' : 'Exercises per phase', labels: r.phases.map(function (p, i) { return (i + 1) + ''; }),
      series: [{ name: ar ? 'تمارين' : 'Exercises', color: '#0b6b5c', colors: r.phases.map(function (p, i) { return i === r.currentPhase ? '#0b6b5c' : '#9fb8b3'; }), values: r.phases.map(function (p) { return p.exercises.length; }) }] });
  }
  r.phases.forEach(function (p, i) {
    out.push({ t: 'h', level: 2, text: (ar ? 'المرحلة ' : 'Phase ') + (i + 1) + (p.name ? ' — ' + p.name : '') + (i === r.currentPhase ? (ar ? '  (الحالية)' : '  (current)') : '') });
    out.push({ t: 'kv', rows: [[ar ? 'الهدف' : 'Goal', p.goal], [ar ? 'معايير الانتقال' : 'Progression criteria', p.criteria]] });
    const tb = cpExTable(p.exercises);
    if (tb) out.push(tb);
  });
  if (r.modalities && r.modalities.length) {
    out.push({ t: 'table', title: ar ? 'جلسات الأجهزة' : 'Modalities', head: ['#', ar ? 'الجهاز / البروتوكول' : 'Modality / protocol'],
      rows: r.modalities.map(function (m, i) { return [i + 1, typeof m === 'string' ? m : (m.modality || m.protocolId || '')]; }) });
  }
  return out;
}

function cpNutritionBlocks(dayIdx) {
  const ar = getLang() === 'ar';
  const n = getCoachNutrition();
  const dn = days();
  const out = [];
  const tg = n.targets || {};
  out.push({ t: 'kv', rows: [[ar ? 'السعرات المستهدفة' : 'Target kcal', tg.kcal], [ar ? 'بروتين (جم)' : 'Protein (g)', tg.protein], [ar ? 'كارب (جم)' : 'Carbs (g)', tg.carbs], [ar ? 'دهون (جم)' : 'Fat (g)', tg.fat]] });
  const list = dayIdx === 'all' ? [0, 1, 2, 3, 4, 5, 6] : [Number(dayIdx) || 0];
  const r0 = function (x) { return Math.round(x || 0); };
  if (dayIdx === 'all') {
    out.push({ t: 'chart', kind: 'bars', title: ar ? 'السعرات اليومية' : 'Daily calories', labels: list.map(function (i) { return dn[i]; }), max: Math.max(Number(tg.kcal) || 0, 100),
      series: [{ name: ar ? 'سعرات' : 'kcal', color: '#e08a2b', values: list.map(function (i) { return r0(dayTotals(n.week[i]).kcal); }) }] });
    out.push({ t: 'chart', kind: 'bars', title: ar ? 'الماكروز اليومية (جم)' : 'Daily macros (g)', labels: list.map(function (i) { return dn[i]; }),
      series: [
        { name: ar ? 'بروتين' : 'Protein', color: '#c0392b', values: list.map(function (i) { return r0(dayTotals(n.week[i]).protein); }) },
        { name: ar ? 'كارب' : 'Carbs', color: '#2d7dd2', values: list.map(function (i) { return r0(dayTotals(n.week[i]).carbs); }) },
        { name: ar ? 'دهون' : 'Fat', color: '#d4a017', values: list.map(function (i) { return r0(dayTotals(n.week[i]).fat); }) }
      ] });
  }
  list.forEach(function (i) {
    const day = n.week[i];
    const tot = dayTotals(day);
    out.push({ t: 'h', level: 2, text: dn[i] });
    if (!nutritionDayCount(day)) { out.push({ t: 'p', text: ar ? 'لا توجد وجبات مسجلة' : 'No meals planned' }); return; }
    const rows = [];
    MEAL_KEYS.forEach(function (k) {
      (day.meals[k] || []).forEach(function (it, j) {
        const m = itemMacros(it);
        rows.push([j === 0 ? mealName(k) : '', foodDisplayName(it), it.grams || '', r0(m.kcal), r0(m.protein), r0(m.carbs), r0(m.fat)]);
      });
    });
    rows.push([ar ? 'الإجمالي' : 'Total', '', '', r0(tot.kcal), r0(tot.protein), r0(tot.carbs), r0(tot.fat)]);
    out.push({ t: 'table', head: [ar ? 'الوجبة' : 'Meal', ar ? 'الصنف' : 'Food', ar ? 'جرام' : 'g', 'kcal', ar ? 'بروتين' : 'P', ar ? 'كارب' : 'C', ar ? 'دهون' : 'F'], rows: rows });
  });
  if (n.supplements && n.supplements.length) {
    out.push({ t: 'table', title: ar ? 'المكملات' : 'Supplements', head: [ar ? 'المكمل' : 'Supplement', ar ? 'الجرعة' : 'Dose', ar ? 'التوقيت' : 'When', ar ? 'ملاحظة' : 'Note'],
      rows: n.supplements.map(function (s) { return [s.name || s.supId || '', s.dose || '', s.when || '', s.note || '']; }) });
  }
  return out;
}

function cpPhysioBlocks() {
  const ar = getLang() === 'ar';
  const p = getCoachPhysio();
  const out = [{ t: 'kv', rows: [
    [ar ? 'التشخيص' : 'Diagnosis', p.diagnosis], [ar ? 'الأهداف' : 'Goals', p.goals],
    [ar ? 'عدد الجلسات المخطط' : 'Planned sessions', p.totalSessions || ''], [ar ? 'جلسات في الأسبوع' : 'Per week', p.perWeek || ''],
    [ar ? 'جلسات تمت' : 'Sessions done', p.sessions.length || '']
  ] }];
  const num = function (v) { return v === '' || v == null || isNaN(Number(v)); };
  const sess = p.sessions.filter(function (s) { return !num(s.painBefore) && !num(s.painAfter); }).slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; });
  if (sess.length >= 2) {
    out.push({ t: 'chart', kind: 'line', title: ar ? 'منحنى الألم (قبل / بعد الجلسة)' : 'Pain curve (before / after session)', max: 10, labels: sess.map(function (s) { return s.date; }),
      series: [{ name: ar ? 'قبل' : 'Before', color: '#c0392b', values: sess.map(function (s) { return Number(s.painBefore); }) }, { name: ar ? 'بعد' : 'After', color: '#0b6b5c', values: sess.map(function (s) { return Number(s.painAfter); }) }] });
  }
  const ass = p.assessments.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; });
  if (ass.length >= 2) {
    out.push({ t: 'chart', kind: 'line', title: ar ? 'تطور الألم في التقييمات' : 'Pain across assessments', max: 10, labels: ass.map(function (a) { return a.date; }),
      series: [{ name: ar ? 'الآن' : 'Now', color: '#2d7dd2', values: ass.map(function (a) { return Number(a.painNow) || 0; }) }, { name: ar ? 'الأسوأ' : 'Worst', color: '#c0392b', values: ass.map(function (a) { return Number(a.painWorst) || 0; }) }] });
  }
  const res = function (x) { return x === 'pos' || x === 'positive' ? '+' : (x === 'neg' || x === 'negative' ? '−' : (x || '')); };
  ass.forEach(function (a) {
    out.push({ t: 'h', level: 2, text: (ar ? 'تقييم ' : 'Assessment ') + a.date });
    out.push({ t: 'kv', rows: [[ar ? 'الألم الآن' : 'Pain now', a.painNow], [ar ? 'أسوأ ألم' : 'Worst pain', a.painWorst], [ar ? 'المنطقة' : 'Area', a.area], [ar ? 'الوظيفة' : 'Functional', a.functional]] });
    if (a.rom.length) out.push({ t: 'table', title: ar ? 'مدى الحركة' : 'Range of motion', head: [ar ? 'الحركة' : 'Movement', ar ? 'الجانب' : 'Side', ar ? 'الدرجة' : 'Degrees'], rows: a.rom.map(function (r) { return [phRomName(r.mv), r.side, r.deg]; }) });
    if (a.strength.length) out.push({ t: 'table', title: ar ? 'قوة العضلات' : 'Muscle strength', head: [ar ? 'العضلة' : 'Muscle', ar ? 'الجانب' : 'Side', ar ? 'الدرجة' : 'Grade'], rows: a.strength.map(function (r) { return [r.muscle, r.side, r.grade === '' ? '' : r.grade + '/5']; }) });
    if (a.tests.length) out.push({ t: 'table', title: ar ? 'اختبارات خاصة' : 'Special tests', head: [ar ? 'الاختبار' : 'Test', ar ? 'الجانب' : 'Side', ar ? 'النتيجة' : 'Result'], rows: a.tests.map(function (r) { return [r.name, r.side, res(r.result)]; }) });
  });
  if (p.sessions.length) {
    out.push({ t: 'h', level: 2, text: ar ? 'سجل الجلسات' : 'Session log' });
    out.push({ t: 'table', head: [ar ? 'التاريخ' : 'Date', ar ? 'الأجهزة' : 'Modalities', ar ? 'علاج يدوي' : 'Manual', ar ? 'ألم قبل' : 'Pain before', ar ? 'ألم بعد' : 'Pain after', ar ? 'ملاحظات' : 'Notes'],
      rows: p.sessions.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }).map(function (s) {
        return [s.date, (s.modalities || []).join('، '), (s.manual || []).map(function (k) { return t('ph_manual_' + k); }).join('، '), s.painBefore, s.painAfter, s.notes];
      }) });
  }
  if (p.homeEx.length) {
    out.push({ t: 'h', level: 2, text: ar ? 'تمارين البيت' : 'Home exercises' });
    out.push({ t: 'table', head: [ar ? 'التمرين' : 'Exercise', ar ? 'المجموعات' : 'Sets', ar ? 'التكرار' : 'Reps', ar ? 'ثبات (ث)' : 'Hold (s)', ar ? 'مرات يوميًا' : 'Times/day', ar ? 'ملاحظة' : 'Note'],
      rows: p.homeEx.map(function (x) { return [x.name, x.sets || '', x.reps, x.hold || '', x.times || '', x.note]; }) });
  }
  return out;
}

function cpBuildDoc(kind, dayIdx) {
  const ar = getLang() === 'ar';
  const name = getCurrentClientName() || '';
  const titles = {
    training: ar ? 'برنامج التدريب' : 'Training program',
    rehab: ar ? 'برنامج التأهيل' : 'Rehab program',
    nutrition: ar ? 'خطة التغذية' : 'Nutrition plan',
    physio: ar ? 'خطة العلاج الطبيعي' : 'Physiotherapy plan'
  };
  const doc = { title: titles[kind], subtitle: name, lang: getLang(), filename: titles[kind] + (name ? '_' + name : ''), blocks: [] };
  if (kind === 'training') doc.blocks = cpTrainingBlocks(dayIdx);
  else if (kind === 'rehab') doc.blocks = cpRehabBlocks();
  else if (kind === 'nutrition') doc.blocks = cpNutritionBlocks(dayIdx);
  else doc.blocks = cpPhysioBlocks();
  return doc;
}

function cpHasData(kind) {
  if (kind === 'training') return getCoachWeek().some(function (d) { return cpDayCount(d).ex > 0; });
  if (kind === 'rehab') return rehabHasContent(getCoachRehab());
  if (kind === 'nutrition') return nutritionHasContent(getCoachNutrition());
  return physioHasContent(getCoachPhysio());
}

export function openClientPrint() {
  if (!getCurrentClient()) return;
  if (!window.ADAM_PRINT) { alert(getLang() === 'ar' ? 'لم يُحمَّل محرك الطباعة بعد، حاول مرة أخرى.' : 'Print engine not loaded yet.'); return; }
  try { saveCurrentDay(); } catch (e) { /* مفيش يوم مفتوح */ }
  const ar = getLang() === 'ar';
  const body = planSheetOpen(ar ? 'طباعة وتصدير البرنامج' : 'Print & export program');
  const kinds = [['training', ar ? 'التدريب' : 'Training'], ['rehab', ar ? 'التأهيل' : 'Rehab'], ['nutrition', ar ? 'التغذية' : 'Nutrition'], ['physio', ar ? 'العلاج الطبيعي' : 'Physiotherapy']];
  let kind = 'training';
  const kSel = document.createElement('select');
  kinds.forEach(function (k) { const o = document.createElement('option'); o.value = k[0]; o.textContent = k[1] + (cpHasData(k[0]) ? '' : (ar ? ' (فاضي)' : ' (empty)')); kSel.appendChild(o); });
  const dSel = document.createElement('select');
  const oAll = document.createElement('option'); oAll.value = 'all'; oAll.textContent = ar ? 'الأسبوع كله' : 'Whole week'; dSel.appendChild(oAll);
  days().forEach(function (d, i) { const o = document.createElement('option'); o.value = String(i); o.textContent = d; dSel.appendChild(o); });
  const kL = planEl('label', 'plan-field', ar ? 'ماذا تريد أن تطبع؟' : 'What to print'); kL.appendChild(kSel);
  const dL = planEl('label', 'plan-field', ar ? 'اليوم' : 'Day'); dL.appendChild(dSel);
  const sync = function () { kind = kSel.value; dL.style.display = (kind === 'training' || kind === 'nutrition') ? '' : 'none'; };
  kSel.addEventListener('change', sync);
  sync();
  const go = planEl('button', '', ar ? 'معاينة وطباعة' : 'Preview & print');
  go.type = 'button';
  go.addEventListener('click', function () {
    if (!cpHasData(kind)) { if (!confirm(ar ? 'هذا القسم فارغ. هل تكمل؟' : 'This section is empty. Continue?')) return; }
    planSheetClose();
    window.ADAM_PRINT.open(cpBuildDoc(kind, dSel.value));
  });
  body.append(kL, dL, go);
}
