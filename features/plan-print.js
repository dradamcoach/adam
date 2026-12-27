/*
 * طباعة وتصدير خطة التدريب (موسم / أسبوع / وحدة).
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من initPlanPrint().
 */
import { PLAN_COMPONENTS, PLAN_PERIOD_TYPES, PLAN_WEEK_TYPES, PLAN_ITEM_KINDS, PLAN_REST_TYPES, PLAN_WOD_FORMATS, PLAN_STROKES } from '../library/plan-defs.js';
import { dateStamp, todayStamp, planNewWeek, planWeeksFlat, planAddDays, planLocate } from './shapes.js?v=1';

let t, fill, days, daysShort, pv, planDef, planPeriodType, planWeekTypeInfo, planLoadLevel, planItemName, planBasisText, planTouch, planEl, planInput, planChips, planSelectFree, planLoadSlider, planSheetOpen, planSheetClose, openPlanDay, planGroupLabel, planGroupSummary, planPushWeekToClient, getLang, getPlanCurrent, getPlanCtx, getPlanSel;

export function initPlanPrint(deps) {
  ({ t, fill, days, daysShort, pv, planDef, planPeriodType, planWeekTypeInfo, planLoadLevel, planItemName, planBasisText, planTouch, planEl, planInput, planChips, planSelectFree, planLoadSlider, planSheetOpen, planSheetClose, openPlanDay, planGroupLabel, planGroupSummary, planPushWeekToClient, getLang, getPlanCurrent, getPlanCtx, getPlanSel } = deps);
}

/* ---------- طباعة وتصدير الخطة (موسم / أسبوع / وحدة) ---------- */

function planPrintDate(stamp, add) {
  const d = planAddDays(stamp, add);
  return d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear();
}

function planSessionBlocks(key, heading) {
  const s = getPlanCurrent().sessions[key];
  if (!s) return [];
  const ar = getLang() === 'ar';
  const comps = (s.components || []).map(function (c) { const d = planDef(PLAN_COMPONENTS, c); return d ? d[getLang()] : c; }).join('، ');
  const out = [{ t: 'h', level: 2, text: heading || pv(s.title) || key }];
  out.push({ t: 'kv', rows: [
    [ar ? 'الهدف' : 'Goal', pv(s.goal)],
    [ar ? 'المكونات' : 'Components', comps],
    ['RPE', s.rpe || ''],
    [ar ? 'المدة (دقيقة)' : 'Duration (min)', s.duration || '']
  ] });
  const kindName = function (it) { const k = planDef(PLAN_ITEM_KINDS, it.kind); return k ? k[getLang()] : (it.kind || ''); };
  const gKeys = Object.keys(s.groups || {});
  if (gKeys.length) out.push({ t: 'table', title: ar ? 'المجموعات (سوبر سيت / دواير / محطات)' : 'Groups (supersets / circuits / stations)', head: [ar ? 'المجموعة' : 'Group', ar ? 'التفاصيل' : 'Details'], rows: gKeys.map(function (L) { return [L, planGroupSummary(s, L)]; }) });
  const items = s.items || [];
  if (!items.length) return out;
  /* كل خانة في عمود لوحدها: مجموعات / تكرار / مسافة أو مدة / زمن مستهدف / حمل-شدة / إيقاع / راحة / هدف / ملاحظة */
  const KIND_COLORS = { strength: '#c0392b', run: '#2a6fdb', swim: '#17a2b8', timed: '#d68910', wod: '#8e44ad', drill: '#27ae60', warmup: '#95a5a6', mobility: '#16a085' };
  const cols = [
    { h: '#', f: function (it, i) { return i + 1; } },
    { h: ar ? 'المجموعة' : 'Group', f: function (it) { return planGroupLabel(s, it); } },
    { h: ar ? 'القسم' : 'Type', f: function (it) { return kindName(it); } },
    { h: ar ? 'التمرين' : 'Exercise', f: function (it) { return planItemName(it); } },
    { h: ar ? 'المجموعات' : 'Sets', f: function (it) { return it.kind === 'wod' ? '' : (it.sets || ''); } },
    { h: ar ? 'التكرار' : 'Reps', f: function (it) {
      if (it.kind === 'wod' && it.format) { const fm = planDef(PLAN_WOD_FORMATS, it.format); return (fm ? fm[getLang()] : it.format) + (it.reps ? ' · ' + it.reps : ''); }
      return it.reps || ''; } },
    { h: ar ? 'المسافة / المدة' : 'Distance / time', f: function (it) {
      const b = [];
      if (it.distance) b.push(String(it.distance));
      if (it.duration) b.push(String(it.duration));
      if (it.stroke) { const st = planDef(PLAN_STROKES, it.stroke); b.push(st ? st[getLang()] : it.stroke); }
      return b.join(' · '); } },
    { h: ar ? 'الزمن المستهدف' : 'Target time', f: function (it) { return it.time || ''; } },
    { h: ar ? 'الحمل / الشدة' : 'Load / intensity', f: function (it) { return planBasisText(it); } },
    { h: ar ? 'الإيقاع' : 'Tempo', f: function (it) { return it.tempo || ''; } },
    { h: ar ? 'الراحة' : 'Rest', f: function (it) {
      const rt = it.restType ? planDef(PLAN_REST_TYPES, it.restType) : null;
      const b = [];
      if (it.rest) b.push(it.rest + (rt ? ' ' + rt[getLang()] : ''));
      if (it.setRest) b.push((ar ? 'بين المجموعات ' : 'between sets ') + it.setRest);
      return b.join(' · '); } },
    { h: ar ? 'الهدف' : 'Purpose', f: function (it) { return pv(it.purpose); } },
    { h: ar ? 'ملاحظة' : 'Note', f: function (it) { return pv(it.note); } }
  ];
  const rows = items.map(function (it, i) { return cols.map(function (c) { const v = c.f(it, i); return v == null ? '' : v; }); });
  /* العمود الفاضي في كل الصفوف مايتطبعش */
  const keep = cols.map(function (c, ci) { return ci < 4 ? true : rows.some(function (r) { return String(r[ci]) !== ''; }); });
  if (!rows.some(function (r) { return String(r[1]) !== ''; })) keep[1] = false;
  const pick = function (arr) { return arr.filter(function (_, ci) { return keep[ci]; }); };
  /* رسم بياني: عدد الأسيتات لكل تمرين (اللون = نوع التمرين) */
  const sets = items.map(function (it) { return it.kind === 'wod' ? 0 : (Number(it.sets) || 0); });
  if (sets.some(function (n) { return n > 0; })) {
    const usedKinds = {}, legend = [];
    items.forEach(function (it) { if (!usedKinds[it.kind]) { usedKinds[it.kind] = 1; legend.push({ name: kindName(it), color: KIND_COLORS[it.kind] || '#0b6b5c' }); } });
    out.push({ t: 'chart', kind: 'bars', title: ar ? 'حجم الوحدة — عدد المجموعات لكل تمرين (رقم التمرين تحت العمود)' : 'Session volume — sets per exercise (exercise # under each bar)', legend: legend,
      labels: items.map(function (it, i) { return i + 1; }),
      series: [{ name: ar ? 'مجموعات' : 'Sets', color: '#0b6b5c', colors: items.map(function (it) { return KIND_COLORS[it.kind] || '#0b6b5c'; }), values: sets }] });
  }
  out.push({ t: 'table', head: pick(cols.map(function (c) { return c.h; })), rows: rows.map(pick),
    colors: items.map(function (it) { return pick(cols.map(function (c, ci) { return ci === 2 ? (KIND_COLORS[it.kind] || '') + '33' : ''; })); }) });
  return out;
}

function planWeekBlocks(e, plan) {
  const ar = getLang() === 'ar';
  const wt = planWeekTypeInfo(e.week.type);
  const out = [{ t: 'h', level: 2, text: fill('plan_week_n', { n: e.n + 1 }) + ' · ' + planPrintDate(plan.start, e.n * 7) + ' → ' + planPrintDate(plan.start, e.n * 7 + 6) }];
  out.push({ t: 'kv', rows: [
    [ar ? 'الفترة' : 'Period', planPeriodType(e.period.type)[getLang()]],
    [ar ? 'نوع الأسبوع' : 'Week type', wt ? wt[getLang()] : ''],
    [ar ? 'مستوى الحمل (من 10)' : 'Load (of 10)', e.week.load],
    [ar ? 'ملاحظة' : 'Note', e.week.note]
  ] });
  const dn = days();
  const rows = [];
  for (let d = 0; d < 7; d++) {
    const k = e.week.days[d] || '';
    const s = k ? plan.sessions[k] : null;
    rows.push([dn[d], planPrintDate(plan.start, e.n * 7 + d), s ? (pv(s.title) || k) : (ar ? 'راحة' : 'Rest'), s ? 'RPE ' + (s.rpe || '-') + ' · ' + (s.duration || '-') + ' ' + (ar ? 'د' : 'min') : '']);
  }
  out.push({ t: 'table', head: [ar ? 'اليوم' : 'Day', ar ? 'التاريخ' : 'Date', ar ? 'الوحدة' : 'Session', ar ? 'الشدة والمدة' : 'RPE · duration'], rows: rows });
  /* حمل كل يوم = RPE × المدة بالدقيقة (وحدات حمل) */
  const dayLoad = [0, 1, 2, 3, 4, 5, 6].map(function (d) { const k = e.week.days[d]; const sx = k ? plan.sessions[k] : null; return sx ? Math.round((Number(sx.rpe) || 0) * (Number(sx.duration) || 0)) : 0; });
  if (dayLoad.some(function (v) { return v > 0; })) {
    out.splice(out.length - 1, 0, { t: 'chart', kind: 'bars', title: ar ? 'حمل الأسبوع (RPE × المدة) لكل يوم' : 'Weekly load (RPE × minutes) per day', labels: dn, series: [{ name: ar ? 'وحدات حمل' : 'Load units', color: '#0b6b5c', values: dayLoad }] });
  }
  return out;
}

function planBuildPrintDoc(scope, wIdx, sKey) {
  const plan = getPlanCurrent();
  const ar = getLang() === 'ar';
  const flat = planWeeksFlat(plan);
  const title = plan.title || (ar ? 'خطة الموسم' : 'Season plan');
  const comps = (plan.components || []).map(function (c) { const d = planDef(PLAN_COMPONENTS, c); return d ? d[getLang()] : c; }).join('، ');
  const doc = { title: title, lang: getLang(), filename: title, blocks: [] };
  const head = [{ t: 'kv', rows: [
    [ar ? 'الرياضة' : 'Sport', plan.sport], [ar ? 'الهدف' : 'Goal', plan.goal],
    [ar ? 'بداية الموسم' : 'Start', plan.start], [ar ? 'عدد الأسابيع' : 'Weeks', flat.length], [ar ? 'المكونات' : 'Components', comps]
  ] }];
  if (scope === 'session') {
    doc.subtitle = ar ? 'وحدة تدريبية' : 'Training session';
    doc.blocks = head.concat(planSessionBlocks(sKey));
    doc.filename = title + '_' + (pv((plan.sessions[sKey] || {}).title) || sKey);
  } else if (scope === 'week') {
    const e = flat[wIdx] || flat[0];
    doc.subtitle = fill('plan_week_n', { n: e.n + 1 });
    doc.blocks = head.concat(planWeekBlocks(e, plan));
    const seen = {};
    e.week.days.forEach(function (k) {
      if (!k || seen[k] || !plan.sessions[k]) return;
      seen[k] = 1;
      doc.blocks = doc.blocks.concat(planSessionBlocks(k));
    });
    doc.filename = title + '_W' + (e.n + 1);
  } else {
    doc.subtitle = ar ? 'الموسم كامل' : 'Full season';
    const colors = flat.map(function (e) { return planPeriodType(e.period.type).color; });
    const legend = [];
    const seenP = {};
    plan.periods.forEach(function (p) { if (seenP[p.type]) return; seenP[p.type] = 1; const pt = planPeriodType(p.type); legend.push({ name: pt[getLang()], color: pt.color }); });
    doc.blocks = head.concat([
      { t: 'chart', kind: 'bars', title: t('plan_chart'), max: 10, legend: legend, labels: flat.map(function (e) { return e.n + 1; }),
        series: [{ name: ar ? 'مستوى الحمل' : 'Load', color: '#0b6b5c', colors: colors, values: flat.map(function (e) { return Number(e.week.load) || 0; }) }] },
      { t: 'table', title: ar ? 'جدول الأسابيع' : 'Weeks table',
        head: ['#', ar ? 'من' : 'From', ar ? 'الفترة' : 'Period', ar ? 'النوع' : 'Type', ar ? 'الحمل' : 'Load'].concat(days()),
        rows: flat.map(function (e) {
          const wt = planWeekTypeInfo(e.week.type);
          return [e.n + 1, planPrintDate(plan.start, e.n * 7), planPeriodType(e.period.type)[getLang()], wt ? wt[getLang()] : '', e.week.load].concat(
            [0, 1, 2, 3, 4, 5, 6].map(function (d) { const k = e.week.days[d]; const s = k ? plan.sessions[k] : null; return s ? (pv(s.title) || k) : '—'; }));
        }),
        colors: flat.map(function (e) { return [planPeriodType(e.period.type).color + '33']; }) }
    ]);
    const used = {};
    flat.forEach(function (e) { e.week.days.forEach(function (k) { if (k && plan.sessions[k]) used[k] = 1; }); });
    const keys = Object.keys(used);
    if (keys.length) {
      doc.blocks.push({ t: 'break' });
      doc.blocks.push({ t: 'h', level: 1, text: ar ? 'تفاصيل الوحدات' : 'Session details' });
      keys.forEach(function (k) { doc.blocks = doc.blocks.concat(planSessionBlocks(k)); });
    }
  }
  return doc;
}

export function openPlanPrint() {
  if (!getPlanCurrent()) return;
  if (!window.ADAM_PRINT) { alert(getLang() === 'ar' ? 'لم يُحمَّل محرك الطباعة بعد، حاول مرة أخرى.' : 'Print engine not loaded yet.'); return; }
  const ar = getLang() === 'ar';
  const flat = planWeeksFlat(getPlanCurrent());
  const body = planSheetOpen(ar ? 'طباعة وتصدير' : 'Print & export');
  let scope = 'season';
  const mkSel = function (opts, cb) {
    const s = document.createElement('select');
    opts.forEach(function (o) { const op = document.createElement('option'); op.value = o[0]; op.textContent = o[1]; s.appendChild(op); });
    s.addEventListener('change', function () { cb(s.value); });
    return s;
  };
  const group = planEl('div', 'plan-grid2');
  const ls = planEl('label', 'plan-field', ar ? 'ماذا تريد أن تطبع؟' : 'What to print');
  const wSel = mkSel(flat.map(function (e) { return [String(e.n), fill('plan_week_n', { n: e.n + 1 })]; }), function () {});
  const keys = Object.keys(getPlanCurrent().sessions);
  const sSel = mkSel(keys.map(function (k) { return [k, pv(getPlanCurrent().sessions[k].title) || k]; }), function () {});
  const wL = planEl('label', 'plan-field', ar ? 'الأسبوع' : 'Week');
  wL.appendChild(wSel);
  const sL = planEl('label', 'plan-field', ar ? 'الوحدة' : 'Session');
  sL.appendChild(sSel);
  const sync = function () { wL.style.display = scope === 'week' ? '' : 'none'; sL.style.display = scope === 'session' ? '' : 'none'; };
  ls.appendChild(mkSel([['season', ar ? 'الموسم كامل' : 'Full season'], ['week', ar ? 'أسبوع واحد' : 'One week'], ['session', ar ? 'وحدة تدريبية' : 'One session']], function (v) { scope = v; sync(); }));
  group.append(ls);
  body.append(group, wL, sL);
  sync();
  const go = planEl('button', '', ar ? 'معاينة وطباعة' : 'Preview & print');
  go.type = 'button';
  if (!keys.length) { sSel.disabled = true; }
  go.addEventListener('click', function () {
    if (scope === 'session' && !keys.length) return;
    planSheetClose();
    window.ADAM_PRINT.open(planBuildPrintDoc(scope, Number(wSel.value) || 0, sSel.value));
  });
  body.appendChild(go);
}

export function planUsage(key) {
  let n = 0;
  planWeeksFlat(getPlanCurrent()).forEach(function (e) { e.week.days.forEach(function (k) { if (k === key) n++; }); });
  return n;
}

export function planNewSessionKey() {
  let k;
  do { k = 's' + Math.random().toString(36).slice(2, 7); } while (getPlanCurrent().sessions[k]);
  return k;
}

/* رسمة الحمل: عمود لكل أسبوع بلون الفترة، والنهارده متعلّم */
export function planPaintChart() {
  const box = document.querySelector('#plan-chart');
  if (!box) return;
  const flat = planWeeksFlat(getPlanCurrent());
  const loc = planLocate(getPlanCurrent());
  const curN = loc && loc.entry ? loc.entry.n : -1;
  const n = Math.max(1, flat.length);
  const W = 320, H = 120, pad = 4;
  const bw = (W - pad * 2) / n;
  /* مراجعة الشاشات (258): الأسبوع 1 يبدأ من ناحية القراءة (يمين في العربي) ومكتوب إن الأرقام أسابيع */
  const rtl = document.documentElement.dir === 'rtl';
  let svg = '<svg viewBox="0 0 ' + W + ' ' + (H + 30) + '" class="plan-chart-svg" role="img" aria-label="' + t('plan_chart') + '">';
  [3, 5, 7].forEach(function (lv) {
    const y = H - (lv / 10) * (H - 8);
    svg += '<line x1="0" x2="' + W + '" y1="' + y + '" y2="' + y + '" stroke="rgba(255,255,255,.08)" stroke-dasharray="3 3"/>';
  });
  flat.forEach(function (e, i) {
    const h = Math.max(3, (Number(e.week.load) || 0) / 10 * (H - 8));
    const x = (rtl ? W - pad - (i + 1) * bw : pad + i * bw) + 1;
    const col = planPeriodType(e.period.type).color;
    const sel = getPlanSel().w === i;
    svg += '<rect data-w="' + i + '" x="' + x.toFixed(1) + '" y="' + (H - h).toFixed(1) + '" width="' + Math.max(2, bw - 2).toFixed(1) + '" height="' + h.toFixed(1) + '" rx="2" fill="' + col + '" opacity="' + (e.week.type === 'deload' ? '.55' : '.95') + '"' + (sel ? ' stroke="#fff" stroke-width="1.5"' : '') + '/>';
    if (i === curN) svg += '<circle cx="' + (x + bw / 2 - 1).toFixed(1) + '" cy="' + (H + 8) + '" r="3" fill="#fff"/>';
    else if (n <= 26 || i % 2 === 0) svg += '<text x="' + (x + bw / 2 - 1).toFixed(1) + '" y="' + (H + 12) + '" font-size="7" text-anchor="middle" fill="#93a5bd">' + (i + 1) + '</text>';
  });
  svg += '<text x="' + (W / 2) + '" y="' + (H + 25) + '" font-size="8" text-anchor="middle" fill="#93a5bd" direction="' + (rtl ? 'rtl' : 'ltr') + '">' +
    (rtl ? 'رقم الأسبوع (الأول من اليمين)' : 'Week number (week 1 on the left)') + '</text>';
  svg += '</svg>';
  box.innerHTML = svg;
  box.querySelectorAll('rect[data-w]').forEach(function (r) {
    r.addEventListener('click', function () {
      getPlanSel().w = Number(r.getAttribute('data-w'));
      planPaintChart();
      const row = document.querySelector('#plan-periods .plan-week[data-n="' + getPlanSel().w + '"]');
      if (row) { row.closest('details') && (row.closest('details').open = true); row.scrollIntoView({ behavior: 'smooth', block: 'center' }); row.classList.add('flash'); setTimeout(function () { row.classList.remove('flash'); }, 1200); }
    });
  });
  const legend = document.querySelector('#plan-legend');
  if (legend) {
    legend.innerHTML = '';
    const seen = {};
    getPlanCurrent().periods.forEach(function (p) {
      if (seen[p.type]) return;
      seen[p.type] = 1;
      const pt = planPeriodType(p.type);
      const it = planEl('span', 'plan-leg');
      const dot = planEl('i');
      dot.style.background = pt.color;
      it.append(dot, document.createTextNode(pt[getLang()]));
      legend.appendChild(it);
    });
  }
}

export function renderPlanPeriods() {
  const list = document.querySelector('#plan-periods');
  if (!list) return;
  list.innerHTML = '';
  const plan = getPlanCurrent();
  const lead = getPlanCtx().lead;
  let wn = 0;
  plan.periods.forEach(function (p, pi) {
    const pt = planPeriodType(p.type);
    const pc = planEl('details', 'plan-card plan-period');
    pc.style.borderInlineStartColor = pt.color;
    const weeksIn = p.blocks.reduce(function (s, b) { return s + b.weeks.length; }, 0);
    const sum = planEl('summary', 'plan-period-sum');
    sum.appendChild(planEl('strong', '', fill('plan_period_n', { n: pi + 1 }) + ' · ' + pt[getLang()]));
    sum.appendChild(planEl('span', '', fill('plan_weeks_n', { n: weeksIn }) + (pv(p.goal) ? ' · ' + pv(p.goal) : '')));
    pc.appendChild(sum);
    if (getPlanSel().w >= wn && getPlanSel().w < wn + weeksIn) pc.open = true;

    const g = planEl('div', 'plan-grid2');
    const tlab = planEl('label', 'plan-field', t('plan_f_period_type'));
    tlab.appendChild(planSelectFree(PLAN_PERIOD_TYPES, p.type, function (v) { p.type = v; renderPlanPeriods(); planPaintChart(); }));
    g.appendChild(tlab);
    pc.appendChild(g);
    const pg = planEl('label', 'plan-field', t('plan_f_goal'));
    pg.appendChild(planInput(p.goal, function (v) { p.goal = v; }, { area: true }));
    pc.appendChild(pg);
    pc.appendChild(planEl('div', 'plan-sub', t('plan_f_components')));
    pc.appendChild(planChips(p.components, function (l) { p.components = l; }));

    p.blocks.forEach(function (b, bi) {
      const bc = planEl('div', 'plan-block');
      bc.appendChild(planEl('div', 'plan-block-h', fill('plan_block_n', { n: bi + 1 }) + (pv(b.name) ? ' — ' + pv(b.name) : '')));
      const bg = planEl('div', 'plan-grid2');
      const bn = planEl('label', 'plan-field', t('plan_f_block_name'));
      bn.appendChild(planInput(b.name, function (v) { b.name = v; }));
      const bgl = planEl('label', 'plan-field', t('plan_f_goal'));
      bgl.appendChild(planInput(b.goal, function (v) { b.goal = v; }));
      bg.append(bn, bgl);
      bc.appendChild(bg);
      bc.appendChild(planEl('div', 'plan-sub', t('plan_f_components')));
      bc.appendChild(planChips(b.components, function (l) { b.components = l; }));

      b.weeks.forEach(function (w, wi) {
        bc.appendChild(planWeekRow(w, wn, function () {
          b.weeks.splice(wi, 1);
          if (!b.weeks.length) p.blocks.splice(bi, 1);
          if (!p.blocks.length) plan.periods.splice(pi, 1);
          planTouch(); renderPlanPeriods(); planPaintChart();
        }, function () {
          b.weeks.splice(wi + 1, 0, JSON.parse(JSON.stringify(w)));
          planTouch(); renderPlanPeriods(); planPaintChart();
        }));
        wn++;
      });
      if (lead) {
        const acts = planEl('div', 'plan-row-acts');
        const addW = planEl('button', 'link', t('plan_add_week'));
        addW.type = 'button';
        addW.addEventListener('click', function () { b.weeks.push(planNewWeek()); planTouch(); renderPlanPeriods(); planPaintChart(); });
        const addB = planEl('button', 'link', t('plan_add_block'));
        addB.type = 'button';
        addB.addEventListener('click', function () { p.blocks.splice(bi + 1, 0, { name: '', goal: '', components: [], weeks: [planNewWeek()] }); planTouch(); renderPlanPeriods(); planPaintChart(); });
        acts.append(addW, addB);
        bc.appendChild(acts);
      }
      pc.appendChild(bc);
    });
    if (lead) {
      const del = planEl('button', 'link sq-del', t('plan_del_period'));
      del.type = 'button';
      del.addEventListener('click', function () {
        if (!window.confirm(t('plan_del_confirm'))) return;
        plan.periods.splice(pi, 1);
        if (!plan.periods.length) plan.periods.push({ type: 'gpp', goal: '', components: [], blocks: [{ name: '', goal: '', components: [], weeks: [planNewWeek()] }] });
        planTouch(); renderPlanPeriods(); planPaintChart();
      });
      pc.appendChild(del);
    }
    list.appendChild(pc);
  });
}

export function planWeekdayIndex(date) { return (date.getDay() + 1) % 7; }

function planWeekRow(w, n, onDelete, onDup) {
  const row = planEl('div', 'plan-week' + (w.type === 'deload' ? ' deload' : ''));
  row.setAttribute('data-n', n);
  const start = planAddDays(getPlanCurrent().start, n * 7);
  const end = planAddDays(getPlanCurrent().start, n * 7 + 6);
  const head = planEl('div', 'plan-week-h');
  head.appendChild(planEl('strong', '', fill('plan_week_n', { n: n + 1 })));
  const wl = planLoadLevel(w.load);
  head.appendChild(planEl('span', 'plan-week-dates', '\u2066' + start.getDate() + '/' + (start.getMonth() + 1) + ' → ' + end.getDate() + '/' + (end.getMonth() + 1) + '\u2069'));
  const pill = planEl('span', 'plan-week-pill', String(w.load || 5));
  pill.style.background = wl.color;
  pill.title = t('plan_f_load');
  head.appendChild(pill);
  row.appendChild(head);
  const g = planEl('div', 'plan-grid2');
  const lt = planEl('label', 'plan-field', t('plan_f_week_type'));
  lt.appendChild(planSelectFree(PLAN_WEEK_TYPES, w.type, function (v) { w.type = v; row.classList.toggle('deload', v === 'deload'); planPaintChart(); }));
  const ll = planEl('label', 'plan-field', t('plan_f_load'));
  ll.appendChild(planLoadSlider(w.load, function (v) { w.load = v; pill.textContent = String(v); pill.style.background = planLoadLevel(v).color; }));
  g.append(lt, ll);
  row.appendChild(g);

  const daysBox = planEl('div', 'plan-days');
  for (let d = 0; d < 7; d++) {
    const date = planAddDays(getPlanCurrent().start, n * 7 + d);
    const key = w.days[d] || '';
    const sess = key ? getPlanCurrent().sessions[key] : null;
    const b = planEl('button', 'plan-day' + (sess ? ' has' : '') + (dateStamp(date) === todayStamp ? ' today' : ''));
    b.type = 'button';
    b.appendChild(planEl('span', 'plan-day-name', daysShort()[planWeekdayIndex(date)]));
    b.appendChild(planEl('span', 'plan-day-date', date.getDate() + '/' + (date.getMonth() + 1)));
    b.appendChild(planEl('span', 'plan-day-s', sess ? (pv(sess.title) || '•') : t('plan_rest_short')));
    b.addEventListener('click', function () { openPlanDay(w, d, n); });
    daysBox.appendChild(b);
  }
  row.appendChild(daysBox);
  const note = planEl('label', 'plan-field', t('plan_f_week_note'));
  note.appendChild(planInput(w.note, function (v) { w.note = v; }, { ph: t('plan_week_note_ph') }));
  row.appendChild(note);
  if (getPlanCtx().lead) {
    const acts = planEl('div', 'plan-row-acts');
    if (getPlanCtx().kind === 'client') {
      const push = planEl('button', 'link', t('plan_push_week'));
      push.type = 'button';
      push.addEventListener('click', function () { planPushWeekToClient(w, n); });
      acts.appendChild(push);
    }
    const dup = planEl('button', 'link', t('plan_dup_week'));
    dup.type = 'button';
    dup.addEventListener('click', onDup);
    const del = planEl('button', 'link sq-del', t('plan_del_week'));
    del.type = 'button';
    del.addEventListener('click', onDelete);
    acts.append(dup, del);
    row.appendChild(acts);
  }
  return row;
}
