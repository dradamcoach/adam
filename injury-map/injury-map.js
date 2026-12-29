/*
 * ADAM - خريطة الإصابات
 * ------------------------------------------------------------------
 * العميل بيدوس على مكان الألم على جسم آدم (نفس خريطة المكتبة)، وبعدها
 * بيجاوب أسئلة بالدوس. الحفظ بيتم من خلال onSubmit، وقرار التشخيص
 * والتأهيل للكوتش أو الأخصائي، مش للخريطة.
 *
 * الخريطة والأسماء والمناطق: نفس ملفات muscle-map/ - مفيش نسخة تانية.
 *   ../muscle-map/body-{male,female}-{front,back}.jpg
 *   ../muscle-map/overlay-{male,female}-{front,back}.svg
 *   ../muscle-map/regions.json
 *
 * الاستخدام:
 *   import { mountInjuryMap } from './injury-map/injury-map.js';
 *   const map = mountInjuryMap(document.getElementById('injury-map-root'), {
 *     sex: 'male', lang: 'ar',
 *     t: (k) => t(k),                 // اختياري: قاموس التطبيق
 *     onSubmit: (report) => {...}     // البلاغ الجاهز للكتابة في injuryReports
 *   });
 *   map.open();
 */

import { STR, JOINTS, REGION_JOINTS } from './injury-map-data.js?v=1';

const MM_DIR = new URL('../muscle-map/', import.meta.url).href;
const VIEWS = ['male-front', 'male-back', 'female-front', 'female-back'];

/* أسماء المناطق - بتتملي من regions.json وقت التحميل.
 * app.js بيستخدمها كـfallback في bodyPartName عشان الشاشات القديمة
 * (سجل العميل، شاشة المدرب، الإشعارات) تعرض اسم المنطقة الحقيقي. */
export const REGION_LABELS = {};

let ASSETS = null;
let ASSETS_P = null;

function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

function txt(lang, obj) { return (obj && (obj[lang] || obj.ar || obj.en)) || ''; }

function fill(str, vars) {
  return String(str || '').replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
}

/* ---------- تحميل الخريطة مرة واحدة ---------- */
function parseSvg(text) {
  const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
  const root = doc.documentElement;
  if (!root || root.nodeName.toLowerCase() !== 'svg' || doc.querySelector('parsererror')) throw new Error('bad svg');
  return root;
}

function composeOverlay(text) {
  const root = parseSvg(text);
  const groups = Array.prototype.slice.call(root.querySelectorAll('[data-region]'));
  if (!groups.length) throw new Error('no regions');
  groups.forEach(function (g) { g.classList.add('adm-r', 'adm-ov'); });
  if (!root.getAttribute('viewBox')) root.setAttribute('viewBox', '0 0 896 1200');
  root.removeAttribute('width');
  root.removeAttribute('height');
  root.setAttribute('class', 'inj-svg');
  root.setAttribute('role', 'group');
  return new XMLSerializer().serializeToString(root);
}

function loadAssets() {
  if (ASSETS) return Promise.resolve(ASSETS);
  if (ASSETS_P) return ASSETS_P;
  const jobs = [fetch(MM_DIR + 'regions.json').then(function (r) { if (!r.ok) throw new Error('regions unavailable'); return r.json(); })];
  VIEWS.forEach(function (k) {
    jobs.push(fetch(MM_DIR + 'overlay-' + k + '.svg').then(function (r) { if (!r.ok) throw new Error('overlay unavailable'); return r.text(); }));
  });
  ASSETS_P = Promise.all(jobs).then(function (res) {
    const regionsJson = res[0];
    const views = {};
    VIEWS.forEach(function (k, i) { views[k] = composeOverlay(res[i + 1]); });
    const labels = {};
    (regionsJson.muscles || []).forEach(function (m) {
      labels[m.svg_id || m.id] = { ar: m.label_ar, en: m.label_en, med: m.detail_anatomical || '' };
    });
    Object.keys(JOINTS).forEach(function (id) { labels[id] = { ar: JOINTS[id].ar, en: JOINTS[id].en, med: '' }; });
    if (!labels.abductors) labels.abductors = { ar: 'المبعدة', en: 'Abductors', med: '' };
    Object.assign(REGION_LABELS, labels);
    if (typeof window !== 'undefined') window.INJURY_REGION_LABELS = REGION_LABELS;
    ASSETS = { views: views, labels: labels, regions: regionsJson.muscles || [] };
    return ASSETS;
  }).catch(function(e) { ASSETS_P = null; throw e; });
  return ASSETS_P;
}

/* ---------- التركيب ---------- */
export function mountInjuryMap(root, opts) {
  opts = opts || {};
  const lang = opts.lang || 'ar';
  const T = function (k) { return (opts.t && opts.t(k)) || (STR[lang] && STR[lang][k]) || k; };
  const startNote = function () { return (opts.getNote && opts.getNote()) || ''; };
  const state = {
    sex: opts.sex === 'female' ? 'female' : 'male',
    view: 'front',
    regions: [],
    place: '',
    onset: '',
    mechanism: '',
    pain: null,
    flags: [],
    note: startNote(),
    step: 'map',
    sent: false
  };

  const el = document.createElement('div');
  el.className = 'inj';
  el.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
  root.innerHTML = '';
  root.appendChild(el);

  function L(id) {
    const l = (REGION_LABELS[id] || {});
    return esc(lang === 'en' ? (l.en || id) : (l.ar || id));
  }

  function placeOptions() {
    const out = [];
    const seen = {};
    state.regions.forEach(function (r) {
      if (!seen[r]) { seen[r] = 1; out.push({ id: r, label: L(r), kind: 'region' }); }
      (REGION_JOINTS[r] || []).forEach(function (j) {
        if (!seen[j]) { seen[j] = 1; out.push({ id: j, label: L(j), kind: 'joint' }); }
      });
    });
    return out;
  }

  function stepList() {
    return placeOptions().length > state.regions.length
      ? ['map', 'place', 'onset', 'mechanism', 'pain', 'flags', 'result']
      : ['map', 'onset', 'mechanism', 'pain', 'flags', 'result'];
  }

  function go(step) {
    state.step = step;
    render();
    const body = el.querySelector('.inj-scroll');
    if (body) body.scrollTop = 0;
  }

  function next() {
    const list = stepList();
    const i = list.indexOf(state.step);
    if (state.sending) return;
    if (state.step === 'map' && !state.regions.length) return;
    if (state.step === 'place' && !state.place) return;
    if (state.step === 'onset' && !state.onset) return;
    if (state.step === 'mechanism' && !state.mechanism) return;
    if (state.step === 'pain' && state.pain === null) return;
    if (state.step === 'flags' && !state.flags.length) return;
    go(list[Math.min(i + 1, list.length - 1)]);
  }

  function prev() {
    if (state.sending) return;
    const list = stepList();
    const i = list.indexOf(state.step);
    if (i <= 0) { if (opts.onBack) opts.onBack(); return; }
    go(list[i - 1]);
  }

  /* ---------- الهيدر ---------- */
  function head() {
    const list = stepList();
    const i = Math.max(0, list.indexOf(state.step));
    const pct = Math.round(((i + 1) / list.length) * 100);
    return '<div class="inj-head">' +
      '<button type="button" class="inj-back" data-act="back" aria-label="' + T('nav_back') + '">‹</button>' +
      '<div class="inj-head-tx"><span class="inj-kicker">ADAM</span><h2>' + T('title') + '</h2></div>' +
      '</div>' +
      '<div class="inj-prog"><i style="width:' + pct + '%"></i></div>';
  }

  function ctxChip() {
    const place = state.place || state.regions[0];
    if (!place) return '';
    return '<div class="inj-ctx"><i></i>' + L(place) + '</div>';
  }

  function choices(title, hint, options, selected, multi) {
    let h = '<div class="inj-step">' +
      '<div class="inj-qwrap">' + ctxChip() +
      '<h3 class="inj-q">' + title + '</h3>' +
      (hint ? '<p class="inj-hint">' + hint + '</p>' : '') + '</div>' +
      '<div class="inj-opts">';
    options.forEach(function (o) {
      const on = multi ? (selected || []).indexOf(o.id) !== -1 : selected === o.id;
      h += '<button type="button" class="inj-opt' + (on ? ' on' : '') + '" data-pick="' + o.id + '">' +
        '<span class="inj-tick" aria-hidden="true"></span>' +
        '<span class="inj-opt-t">' + o.label + '</span>' +
        '</button>';
    });
    h += '</div></div>';
    const picked = multi ? selected && selected.length : Boolean(selected);
    const cta = '<button type="button" class="inj-cta" data-act="next"' + (picked ? '' : ' disabled') + '>' + T('continue') + '</button>';
    return { body: h, cta: cta };
  }

  /* ---------- خطوة الخريطة ---------- */
  function stepMap() {
    const key = state.sex + '-' + state.view;
    const chips = state.regions.map(function (r) {
      return '<button type="button" class="inj-chip" data-unpick="' + r + '"><span>' + L(r) + '</span><i aria-hidden="true">×</i></button>';
    }).join('');
    const body = '<div class="inj-step inj-step-map">' +
      '<h3 class="inj-q inj-q-c">' + T('hint_map') + '</h3>' +
      '<div class="inj-segs">' +
        '<div class="inj-seg" role="group">' +
          '<button type="button" data-sex="male" class="' + (state.sex === 'male' ? 'on' : '') + '">' + T('male') + '</button>' +
          '<button type="button" data-sex="female" class="' + (state.sex === 'female' ? 'on' : '') + '">' + T('female') + '</button>' +
        '</div>' +
        '<div class="inj-seg" role="group">' +
          '<button type="button" data-view="front" class="' + (state.view === 'front' ? 'on' : '') + '">' + T('front') + '</button>' +
          '<button type="button" data-view="back" class="' + (state.view === 'back' ? 'on' : '') + '">' + T('back') + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="inj-stack">' +
        '<img class="inj-photo" src="' + MM_DIR + 'body-' + key + '.jpg" alt="" draggable="false">' +
        '<div class="inj-svgwrap">' + ASSETS.views[key] + '</div>' +
      '</div>' +
      '<div class="inj-chips">' + chips + '</div>' +
      '<p class="inj-hint inj-hint-c">' + T('hint_map_multi') + '</p>' +
      (state.note ? '<p class="inj-hint inj-hint-c inj-prenote">' + esc(state.note) + '</p>' : '') +
      '</div>';
    const cta = '<button type="button" class="inj-cta" data-act="next"' + (state.regions.length ? '' : ' disabled') + '>' + T('continue') + '</button>';
    return { body: body, cta: cta };
  }

  function stepPlace() {
    return choices(T('q_place'), T('q_place_hint'), placeOptions().map(function (o) {
      return { id: o.id, label: o.label };
    }), state.place, false);
  }

  function stepOnset() {
    return choices(T('q_onset'), '', [
      { id: 'today', label: T('onset_today') },
      { id: 'days', label: T('onset_days') },
      { id: 'weeks', label: T('onset_weeks') },
      { id: 'old', label: T('onset_old') }
    ], state.onset, false);
  }

  function stepMechanism() {
    return choices(T('q_mechanism'), '', [
      { id: 'twist', label: T('mech_twist') },
      { id: 'load', label: T('mech_load') },
      { id: 'volume', label: T('mech_volume') },
      { id: 'trauma', label: T('mech_trauma') },
      { id: 'unknown', label: T('mech_unknown') }
    ], state.mechanism, false);
  }

  function stepPain() {
    const digits = lang === 'en'
      ? ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10']
      : ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
    let h = '<div class="inj-step">' +
      '<div class="inj-qwrap">' + ctxChip() +
      '<h3 class="inj-q">' + T('q_pain') + '</h3>' +
      '<p class="inj-hint">' + T('q_pain_hint') + '</p></div>' +
      '<div class="inj-scale">';
    for (let i = 0; i <= 10; i++) {
      h += '<button type="button" class="inj-num' + (state.pain === i ? ' on' : '') + '" data-num="' + i + '">' + digits[i] + '</button>';
    }
    h += '</div>' +
      '<div class="inj-scale-ends"><span>' + T('pain_none') + '</span><span>' + T('pain_max') + '</span></div>' +
      '</div>';
    return { body: h, cta: '<button type="button" class="inj-cta" data-act="next"' + (state.pain === null ? ' disabled' : '') + '>' + T('continue') + '</button>' };
  }

  function stepFlags() {
    return choices(T('q_flags'), T('q_flags_hint'), [
      { id: 'flag_swelling', label: T('flag_swelling') },
      { id: 'flag_cantmove', label: T('flag_cantmove') },
      { id: 'flag_numb', label: T('flag_numb') },
      { id: 'flag_fever', label: T('flag_fever') },
      { id: 'flag_pop', label: T('flag_pop') },
      { id: 'flag_night', label: T('flag_night') },
      { id: 'flag_none', label: T('flag_none') }
    ], state.flags, true);
  }

  function summaryText() {
    const parts = [];
    parts.push(fill(T('summary_lead'), { place: (state.place ? [state.place] : state.regions).map(L).join(lang === 'en' ? ', ' : '، ') }));
    parts.push(T('onset_' + (state.onset || 'days')));
    parts.push(T('mech_' + (state.mechanism || 'unknown')));
    if (state.pain !== null) parts.push((lang === 'en' ? 'Pain ' : 'الألم ') + state.pain + (lang === 'en' ? '/10' : ' من 10'));
    const symptoms = state.flags.filter(f => f !== 'flag_none').map(f => T(f));
    if (symptoms.length) parts.push(symptoms.join(lang === 'en' ? ', ' : '، '));
    return parts.join(lang === 'en' ? '. ' : '، ') + '.';
  }

  function stepSent() {
    const en = lang === 'en';
    const rows = [
      [en ? 'Area' : 'المكان', (state.place ? [state.place] : state.regions).map(L).join(en ? ', ' : '، ')],
      [en ? 'Pain level' : 'شدة الألم', en ? state.pain + ' out of 10' : state.pain + ' من 10'],
      [en ? 'Who will see it' : 'من سيراه', en ? 'Your follow-up team' : 'فريقك المتابع']
    ];
    const h = '<div class="inj-step inj-done">' +
      '<h3 class="inj-q">' + (en ? 'Report sent' : 'تم إرسال البلاغ') + '</h3>' +
      '<p class="inj-hint">' + (en ? 'It reached your follow-up team.' : 'وصل لفريقك المتابع.') + '</p>' +
      '<img class="inj-done-pic" src="assets/v6/injured-' + (state.sex === 'female' ? 'f' : 'm') + '-896.jpg" alt="">' +
      rows.map(function (r) { return '<div class="inj-row"><b>' + r[0] + '</b><small>' + esc(r[1]) + '</small></div>'; }).join('') +
      '<button type="button" class="inj-again" data-act="reset">' + T('res_new') + '</button>' +
      '</div>';
    return { body: h, cta: '<button type="button" class="inj-cta" data-act="home">' + (en ? 'Home' : 'الرئيسية') + '</button>' };
  }

  function stepResult() {
    if (state.sent) return stepSent();
    const h = '<div class="inj-step"><h3 class="inj-q">' + T('res_title') + '</h3>' +
      '<div class="inj-card"><span class="inj-lab">' + T('res_area') + '</span>' +
      '<div class="inj-area">' + (state.place ? [state.place] : state.regions).map(L).join(lang === 'en' ? ', ' : '، ') + '</div>' +
      '<p class="inj-sum">' + summaryText() + '</p></div>' +
      '<div class="inj-card"><p class="inj-sum">' + T('handoff') + '</p></div>' +
      '<label class="inj-note"><span>' + T('res_note_label') + '</span>' +
      '<textarea data-note rows="2" placeholder="' + T('res_note_ph') + '">' + esc(state.note) + '</textarea></label>' +
      (state.error ? '<p role="alert">' + esc(state.error) + '</p>' : '') +
      (state.sent ? '<div class="inj-sent">✓ ' + T('res_sent') + '</div>' : '') + '</div>';
    return { body: h, cta: '<button type="button" class="inj-cta" data-act="' + (state.sent ? 'reset' : 'send') + '"' + (state.sending ? ' disabled' : '') + '>' + T(state.sent ? 'res_new' : state.sending ? 'saving' : 'res_send') + '</button>' };
  }

  /* ---------- الرسم ---------- */
  function render() {
    if (!ASSETS) return;
    let out;
    if (state.step === 'map') out = stepMap();
    else if (state.step === 'place') out = stepPlace();
    else if (state.step === 'onset') out = stepOnset();
    else if (state.step === 'mechanism') out = stepMechanism();
    else if (state.step === 'pain') out = stepPain();
    else if (state.step === 'flags') out = stepFlags();
    else out = stepResult();
    el.setAttribute('data-step', state.step);
    el.innerHTML = head() +
      '<div class="inj-body"><div class="inj-scroll">' + out.body + '</div>' +
      (out.cta ? '<div class="inj-foot">' + out.cta + '</div>' : '') + '</div>';
    paintMap();
  }

  function paintMap() {
    if (state.step !== 'map') return;
    el.querySelectorAll('.inj-svg [data-region]').forEach(function (g) {
      g.classList.toggle('on', state.regions.indexOf(g.getAttribute('data-region')) !== -1);
      const id = g.getAttribute('data-region');
      g.setAttribute('role', 'button');
      g.setAttribute('tabindex', '0');
      g.setAttribute('aria-label', L(id));
    });
  }

  /* ---------- التفاعل ---------- */
  el.addEventListener('click', function (e) {
    const t = e.target;
    const act = t.closest('[data-act]');
    if (act) {
      const a = act.getAttribute('data-act');
      if (a === 'back') prev();
      else if (a === 'next') next();
      else if (a === 'send') send();
      else if (a === 'reset') reset();
      else if (a === 'home') { reset(); if (opts.onHome) opts.onHome(); else if (opts.onBack) opts.onBack(); }
      return;
    }
    const sex = t.closest('[data-sex]');
    if (sex) { state.sex = sex.getAttribute('data-sex'); render(); return; }
    const view = t.closest('[data-view]');
    if (view) { state.view = view.getAttribute('data-view'); render(); return; }
    const region = t.closest('[data-region]');
    if (region && state.step === 'map') {
      const id = region.getAttribute('data-region');
      const i = state.regions.indexOf(id);
      if (i === -1) state.regions.push(id); else state.regions.splice(i, 1);
      state.place = '';
      render();
      return;
    }
    const unpick = t.closest('[data-unpick]');
    if (unpick) {
      const id = unpick.getAttribute('data-unpick');
      state.regions = state.regions.filter(function (r) { return r !== id; });
      state.place = '';
      render();
      return;
    }
    const pick = t.closest('[data-pick]');
    if (pick) {
      const id = pick.getAttribute('data-pick');
      if (state.step === 'place') { state.place = id; render(); return; }
      if (state.step === 'onset') { state.onset = id; render(); return; }
      if (state.step === 'mechanism') { state.mechanism = id; render(); return; }
      if (state.step === 'flags') {
        if (id === 'flag_none') state.flags = state.flags.length === 1 && state.flags[0] === 'flag_none' ? [] : ['flag_none'];
        else {
          state.flags = state.flags.filter(function (f) { return f !== 'flag_none'; });
          const j = state.flags.indexOf(id);
          if (j === -1) state.flags.push(id); else state.flags.splice(j, 1);
        }
        render();
        return;
      }
      return;
    }
    const num = t.closest('[data-num]');
    if (num) {
      state.pain = parseInt(num.getAttribute('data-num'), 10);
      render();
      return;
    }
  });

  el.addEventListener('keydown', function(e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-region]')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', {bubbles:true})); } });

  el.addEventListener('input', function (e) {
    if (e.target.matches('[data-note]')) state.note = e.target.value;
  });

  function buildReport() {
    const place = state.place || state.regions[0];

    return {
      regions: state.regions.slice(),
      place: place,
      placeLabel: { ar: (REGION_LABELS[place] || {}).ar || place, en: (REGION_LABELS[place] || {}).en || place },
      bodyParts: Array.from(new Set(state.regions.concat(state.place ? [state.place] : []))),
      answers: {
        onset: state.onset,
        mechanism: state.mechanism,
        pain: state.pain,
        flags: state.flags.filter(function (f) { return f !== 'flag_none'; })
      },
      clinicalDecision: null,
      summary: summaryText(),
      note: state.note || ''
    };
  }

  async function send() {
    if (state.sending || state.sent) return;
    if (!state.regions.length || !state.onset || !state.mechanism || state.pain === null || !state.flags.length) return;
    state.error = ''; state.sending = true; render();
    try {
      if (typeof opts.onSubmit !== 'function') throw new Error(T('no_submit'));
      await opts.onSubmit(buildReport());
      state.sent = true;
    } catch (e) { state.error = T('send_error'); }
    finally { state.sending = false; render(); }
  }

  function reset() {
    state.regions = []; state.place = ''; state.onset = ''; state.mechanism = '';
    state.pain = null; state.flags = []; state.note = startNote(); state.sent = false; state.error = ''; state.sending = false;
    go('map');
  }

  /* ---------- التشغيل ---------- */
  const api = {
    el: el,
    state: state,
    open: function () { reset(); return ready; },
    close: function () { el.innerHTML = ''; },
    getReport: buildReport,
    reset: reset,
    /* للمعاينة والاختبار: تثبيت حالة معيّنة أو فتح خطوة مباشرة */
    set: function (patch) { Object.assign(state, patch || {}); render(); return api; },
    go: function (step) { go(step); return api; }
  };

  const ready = Promise.all([loadAssets()]).then(function () {
    render();
    return api;
  });
  ready.catch(function() { el.textContent = lang === 'en' ? 'The body map could not load. Reopen this screen to try again.' : 'تعذّر تحميل خريطة الجسم. أغلق الشاشة وافتحها مجددًا.'; });
  api.ready = ready;
  return api;
}
