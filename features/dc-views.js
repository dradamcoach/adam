/*
 * شاشات التصميم المعتمد داخل ADAM+ (الإعدادات، اللغة، صمّم تمرينك، استمارة الأمان،
 * الموسيقى، خريطة العضلات، الجاهزية، التعافي، الألم، يومك، تمارين المكتب).
 * adam-plus.js بيستدعي createDcViews(ctx) وبيضيف النتيجة لقايمة الشاشات.
 * كل نص جديد هنا بالعربي والإنجليزي. لإضافة شاشة: دالة view هنا واسمها في الإرجاع.
 */
import { muscleRecovery } from './recovery.js';

export function createDcViews(c) {
  const L = c.L, esc = c.esc;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));
  const P = () => c.plus();
  const fem = () => !!c.fem();
  const pic = (name, f) => 'assets/c/' + name + (fem() && f !== false ? '-f' : '') + '.webp';

  const head = (title, sub) => '<div class="ap-guide"><h2>' + esc(title) + '</h2>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div>';
  const hero = (src, title, sub, tall) => '<div class="dc-hero' + (tall ? ' tall' : '') + '"><img src="' + esc(src) + '" alt="">' + (title ? '<div class="dc-cap"><b>' + esc(title) + '</b>' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '</div>' : '') + '</div>';
  const chips = (attr, items, cur) => '<div class="abd-chips dc-chips">' + items.map((x) => '<button type="button" data-' + attr + '="' + esc(x[0]) + '" class="' + (String(x[0]) === String(cur) ? 'on' : '') + '">' + esc(x[1]) + '</button>').join('') + '</div>';
  const row = (img, title, sub, side, attr, on) => '<button type="button" class="dc-row' + (on ? ' on' : '') + '"' + (attr ? ' ' + attr : '') + '>' + (img && img.charAt(0) === '<' ? '<span class="dc-art">' + img + '</span>' : img ? '<img src="' + esc(img) + '" alt="" loading="lazy">' : '') + '<span class="dc-t"><b>' + esc(title) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span>' + (side != null ? '<em>' + esc(side) + '</em>' : '') + '</button>';
  const stats = (list) => '<div class="dc-stats">' + list.map((x) => '<div' + (x[2] ? ' class="hi"' : '') + '><b>' + esc(x[0]) + '</b><small>' + esc(x[1]) + '</small></div>').join('') + '</div>';
  const bottom = (main, mainId, side, sideId) => '<div class="ap-bottom' + (side ? ' two' : '') + '"><button type="button" class="ap-btn" id="' + mainId + '">' + esc(main) + '</button>' + (side ? '<button type="button" class="ap-btn ghost" id="' + sideId + '">' + esc(side) + '</button>' : '') + '</div>';
  const focus = (body) => { const ov = body.closest('#adam-plus'); if (ov) ov.classList.add('ap-focus', 'ap-scr'); };
  const on = (body, sel, fn) => $$(sel, body).forEach((b) => b.addEventListener('click', () => fn(b)));
  const click = (id) => { const b = document.getElementById(id); if (b) b.click(); };
  const leave = (fn) => { c.close(); setTimeout(fn, 0); };
  const fmtDate = (d) => new Date(d + 'T12:00:00').toLocaleDateString(c.lang() === 'en' ? 'en-GB' : 'ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' });

  /* ---------- 321 الإعدادات ---------- */
  function settings(body) {
    const rows = [
      ['lang', 'assets/c/me-avatar.webp', L('اللغة', 'Language'), L('العربية', 'English')],
      ['sound', 'assets/c/me-sound.webp', L('الصوت والاهتزاز', 'Sound and vibration'), L('نغمة التمرين والراحة', 'Workout and rest tones')],
      ['notif', 'assets/c/me-coach.webp', L('الإشعارات', 'Notifications'), L('قبل التمرين والوجبات', 'Before workouts and meals')],
      ['watch', 'assets/c/me-watch.webp', L('ساعتك', 'Your watch'), L('النبض أثناء التمرين', 'Heart rate during training')],
      ['privacy', 'assets/c/consent-doctor.webp', L('الخصوصية والبيانات', 'Privacy and data'), L('من يرى ملفك', 'Who sees your file')],
      ['help', 'assets/c/acc-complaint.webp', L('المساعدة والشكاوى', 'Help and complaints'), L('أرسل وتابع الرد', 'Send and follow the reply')],
      ['account', 'assets/c/acc-delacc.webp', L('إيقاف مؤقت أو حذف', 'Pause or delete'), L('بياناتك وحسابك', 'Your data and account')],
    ];
    body.innerHTML = head(L('الإعدادات', 'Settings'), L('كل ما يخص تطبيقك في مكان واحد.', 'Everything about your app in one place.')) +
      '<div class="dc-list">' + rows.map((r) => row(r[1], r[2], r[3], '›', 'data-set="' + r[0] + '"')).join('') + '</div>';
    focus(body);
    on(body, '[data-set]', (b) => {
      const k = b.dataset.set;
      if (k === 'lang') { c.go('lang'); return; }
      if (k === 'sound') { c.go('tools'); return; }
      if (k === 'notif') { leave(() => window.ADAM_OPEN_NOTIF && window.ADAM_OPEN_NOTIF()); return; }
      if (k === 'watch') { c.go('watch'); return; }
      if (k === 'privacy') { leave(() => window.ADAM_OPEN_PRIVACY && window.ADAM_OPEN_PRIVACY()); return; }
      if (k === 'help') { leave(() => window.ADAM_OPEN_COMPLAINTS && window.ADAM_OPEN_COMPLAINTS()); return; }
      leave(() => window.ADAM_OPEN_ACCOUNT && window.ADAM_OPEN_ACCOUNT());
    });
  }

  /* ---------- 322 اللغة ---------- */
  function langView(body) {
    const s = c.sub(); const cur = s.lang || c.lang();
    const card = (k, img, label) => '<button type="button" data-lg="' + k + '" class="dc-pick' + (cur === k ? ' on' : '') + '" aria-pressed="' + (cur === k) + '"><img src="' + img + '" alt=""><b>' + esc(label) + '</b></button>';
    body.innerHTML = head(L('اللغة', 'Language'), L('تغيّر اللغة كل الشاشات واتجاهها.', 'Changes every screen and its direction.')) +
      '<div class="dc-picks">' + card('ar', 'assets/c/gender-m.webp', 'العربية') + card('en', 'assets/c/gender-f.webp', L('الإنجليزية', 'English')) + '</div>' +
      '<p class="dc-note ok">' + esc(L('العربية من اليمين لليسار، والإنجليزية من اليسار لليمين.', 'Arabic reads right to left, English left to right.')) + '</p>' +
      bottom(L('حفظ', 'Save'), 'dc-save');
    focus(body);
    on(body, '[data-lg]', (b) => { s.lang = b.dataset.lg; c.draw(); });
    $('#dc-save', body).addEventListener('click', () => {
      if ((s.lang || c.lang()) !== c.lang()) click('lang-btn');
      c.toast(L('تم حفظ اللغة', 'Language saved'));
      c.go('settings');
    });
  }

  /* ---------- 252/253 صمّم تمرينك ---------- */
  const PARTS = [['chest', 'صدر', 'Chest', ['chest']], ['back', 'ظهر', 'Back', ['lats', 'middle back', 'lower back', 'traps']], ['legs', 'أرجل', 'Legs', ['quadriceps', 'hamstrings', 'glutes', 'calves']], ['shoulders', 'كتف', 'Shoulders', ['shoulders']], ['arms', 'ذراع', 'Arms', ['biceps', 'triceps', 'forearms']], ['abs', 'بطن', 'Abs', ['abdominals']]];
  const COMMON = ['Barbell Bench Press', 'Barbell Squat', 'Barbell Back Squat', 'Bent Over Barbell Row', 'Barbell Row', 'Dumbbell Shoulder Press', 'Deadlift', 'Romanian Deadlift', 'Lat Pulldown', 'Pull-Up', 'Push-Up', 'Plank', 'Dumbbell Curl', 'Barbell Curl', 'Triceps Pushdown', 'Leg Press', 'Lunge', 'Hip Thrust'];
  function partList(part, q) {
    const p = PARTS.find((x) => x[0] === part) || PARTS[0];
    const list = c.exercises().filter((e) => (e.primaryMuscles || []).some((m) => p[3].indexOf(m) !== -1) && (e.category === 'strength' || !e.category));
    const term = (q || '').trim().toLowerCase();
    const hit = term ? list.filter((e) => (e.name.ar + ' ' + e.name.en).toLowerCase().indexOf(term) !== -1) : list;
    const score = (e) => { const i = COMMON.indexOf(e.name.en); return (i === -1 ? 100 : i) + (c.thumb(e.id) ? 0 : 200); };
    return hit.slice().sort((a, b) => score(a) - score(b)).slice(0, 6);
  }
  const needLib = () => { if (!c.libReady()) c.loadLib().then(() => c.draw()).catch(() => {}); };
  function build(body) {
    needLib();
    const s = c.sub();
    if (!s.items) s.items = ((P().buildDraft) || []).slice();
    const part = s.part || 'chest';
    const sets = s.items.reduce((a, x) => a + (x.sets || 0), 0);
    let h = head(L(fem() ? 'صمّمي تمرينك' : 'صمّم تمرينك', 'Build your workout'), L(fem() ? 'اختاري العضلة ثم التمارين.' : 'اختر العضلة ثم التمارين.', 'Pick a muscle, then the exercises.'));
    h += hero(pic('train-bodybuilding', false).replace('train-bodybuilding', fem() ? 'sp-bodybuilding-f' : 'train-bodybuilding'), '', '');
    h += chips('part', PARTS.map((p) => [p[0], L(p[1], p[2])]), part);
    h += '<div class="dc-sec"><b>' + esc(L('تمرينك', 'Your workout')) + '</b><small>' + esc(s.items.length + L(' تمرين · ', ' exercises · ') + sets + L(' مجموعة', ' sets')) + '</small></div>';
    h += '<div class="dc-list">' + s.items.map((x, i) => {
      const e = c.exById(x.id); if (!e) return '';
      return '<div class="dc-row"><img src="' + esc(c.thumb(x.id)) + '" alt=""><span class="dc-t"><b>' + esc(c.nameOf(e.name)) + '</b><small>' + esc(x.sets + ' × ' + x.reps + L(' · راحة ', ' · rest ') + x.rest + L(' ث', ' s')) + '</small></span>' +
        '<label class="dc-kg"><input type="number" inputmode="decimal" min="0" step="0.5" data-kg="' + i + '" value="' + esc(x.kg || '') + '" placeholder="0" aria-label="' + esc(L('الوزن', 'Weight')) + '"><small>' + esc(L('كجم', 'kg')) + '</small></label>' +
        '<button type="button" class="ap-x" data-del="' + i + '" aria-label="' + esc(L('احذف', 'Remove')) + '"></button></div>';
    }).join('') + (s.items.length ? '' : '<p class="dc-empty">' + esc(L('أضف تمارين من القائمة بالأسفل.', 'Add exercises from the list below.')) + '</p>') + '</div>';
    h += '<div class="dc-sec"><b>' + esc(L('أضف تمرينًا', 'Add an exercise')) + '</b></div><div class="ap-search"><input id="dc-q" type="search" value="' + esc(s.q || '') + '" placeholder="' + esc(L('ابحث بالاسم', 'Search by name')) + '"></div>';
    h += '<div class="dc-list">' + partList(part, s.q).map((e) => row(c.thumb(e.id), c.nameOf(e.name), '', '+', 'data-add="' + esc(e.id) + '"')).join('') + '</div>';
    h += bottom(L('ابدأ الآن', 'Start now'), 'dc-start', L('حفظ', 'Save'), 'dc-save');
    body.innerHTML = h;
    focus(body);
    const keep = () => { const p = P(); p.buildDraft = s.items.slice(); c.persist(); };
    const redraw = () => { const top = body.scrollTop; c.draw(); body.scrollTop = top; };
    on(body, '[data-part]', (b) => { s.part = b.dataset.part; redraw(); });
    on(body, '[data-add]', (b) => { s.items.push({ id: b.dataset.add, sets: 4, reps: part === 'abs' ? '12' : '8', rest: part === 'legs' || part === 'chest' || part === 'back' ? 90 : 60, kg: 0 }); keep(); redraw(); });
    on(body, '[data-del]', (b) => { s.items.splice(Number(b.dataset.del), 1); keep(); redraw(); });
    $$('[data-kg]', body).forEach((i) => i.addEventListener('change', () => { s.items[Number(i.dataset.kg)].kg = Number(i.value) || 0; keep(); }));
    $('#dc-q', body).addEventListener('change', (ev) => { s.q = ev.target.value; redraw(); });
    $('#dc-start', body).addEventListener('click', () => { if (!s.items.length) { c.toast(L('أضف تمرينًا أولًا', 'Add an exercise first')); return; } keep(); c.startDay(s.items, L('تمرينك', 'Your workout')); });
    $('#dc-save', body).addEventListener('click', () => {
      if (!s.items.length) { c.toast(L('أضف تمرينًا أولًا', 'Add an exercise first')); return; }
      const p = P(); p.builds = (p.builds || []).concat([{ d: c.stamp(), items: s.items.slice() }]).slice(-20); keep(); c.toast(L('اتحفظ تمرينك', 'Workout saved'));
    });
  }

  /* ---------- 261/262 استمارة الأمان الطبي ---------- */
  const PARQ = [
    ['هل قال لك طبيب إن عندك مشكلة في القلب؟', 'هل قال لك طبيب إن عندك مشكلة في القلب؟', 'Has a doctor told you that you have a heart problem?'],
    ['هل تشعر بألم في صدرك مع المجهود؟', 'هل تشعرين بألم في صدرك مع المجهود؟', 'Do you feel chest pain when you exert yourself?'],
    ['هل أغمي عليك في آخر 12 شهرًا؟', 'هل أغمي عليكِ في آخر 12 شهرًا؟', 'Have you fainted in the last 12 months?'],
    ['هل تأخذ دواءً للضغط أو السكر؟', 'هل تأخذين دواءً للضغط أو السكر؟', 'Do you take medicine for blood pressure or diabetes?'],
  ];
  function parq(body) {
    const s = c.sub(); if (!s.a) s.a = ((P().parq && P().parq.a) || [null, null, null, null]).slice();
    const need = s.a.some((x) => x === 1);
    const doc = !!c.hasDoctor();
    let h = head(L('استمارة الأمان الطبي', 'Medical safety form'), doc ? L(fem() ? 'أجيبي بصدق. يراها الطبيب قبل أن تبدئي.' : 'أجب بصدق. يراها الطبيب قبل أن تبدأ.', 'Answer honestly. The doctor sees it before you start.') : L(fem() ? 'أجيبي بصدق. يراها فريقك قبل أن تبدئي.' : 'أجب بصدق. يراها فريقك قبل أن تبدأ.', 'Answer honestly. Your team sees it before you start.'));
    h += hero(fem() ? 'assets/c/focus-medical-f.webp' : 'assets/c/consent-doctor.webp', '', '');
    h += PARQ.map((q, i) => '<div class="dc-q"><b>' + esc(L(fem() ? q[1] : q[0], q[2])) + '</b><div class="abd-chips">' +
      '<button type="button" data-pq="' + i + '" data-v="0" class="' + (s.a[i] === 0 ? 'on' : '') + '">' + esc(L('لا', 'No')) + '</button>' +
      '<button type="button" data-pq="' + i + '" data-v="1" class="' + (s.a[i] === 1 ? 'on' : '') + '">' + esc(L('نعم', 'Yes')) + '</button></div></div>').join('');
    if (need) h += '<p class="dc-note warn">' + esc(L('لازم موافقة الطبيب قبل التمرين', 'You need a doctor’s approval before training')) + '</p>';
    h += bottom(doc ? L('أرسل للطبيب', 'Send to the doctor') : L('احفظ', 'Save'), 'dc-save');
    body.innerHTML = h;
    focus(body);
    on(body, '[data-pq]', (b) => { s.a[Number(b.dataset.pq)] = Number(b.dataset.v); const top = body.scrollTop; c.draw(); body.scrollTop = top; });
    $('#dc-save', body).addEventListener('click', () => {
      if (s.a.some((x) => x === null)) { c.toast(L('أجب على كل الأسئلة', 'Answer every question')); return; }
      P().parq = { a: s.a.slice(), at: c.stamp(), clear: !s.a.some((x) => x === 1) }; c.persist();
      c.toast(doc ? L('وصلت الاستمارة لفريقك', 'Your team can see the form now') : L('اتحفظت الاستمارة', 'Form saved'));
    });
  }

  /* ---------- 162 موسيقى التمرين (إيقاع من التطبيق نفسه) ---------- */
  const TRACKS = [['1', 0], ['2', 4], ['3', -2]];
  const TEMPO = [[90, 'هادئ للإطالة', 'Calm, for stretching', 'st-full10'], [120, 'متوسط للأوزان', 'Medium, for weights', 'lib-p-weightlifting'], [160, 'سريع للجري', 'Fast, for running', 'lib-p-running']];
  let beat = null;
  function stopBeat() { if (beat) { clearInterval(beat.t); try { beat.ctx.close(); } catch (e) { /* تجاهل */ } beat = null; } }
  function startBeat(bpm) {
    stopBeat();
    const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return false;
    const ctx = new Ctx(); let next = ctx.currentTime + 0.05, n = 0; const step = 60 / bpm / 2;
    const tick = (at, f, dur, gain, type) => { const o = ctx.createOscillator(); const g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, at); if (f < 200) o.frequency.exponentialRampToValueAtTime(40, at + dur); g.gain.setValueAtTime(gain, at); g.gain.exponentialRampToValueAtTime(0.001, at + dur); o.connect(g); g.connect(ctx.destination); o.start(at); o.stop(at + dur); };
    const run = () => { while (next < ctx.currentTime + 0.3) { if (n % 2 === 0) tick(next, 150, 0.14, 0.7, 'sine'); else tick(next, 6000, 0.04, 0.08, 'square'); if (n % 16 === 14) tick(next, 440, 0.18, 0.12, 'triangle'); next += step; n++; } };
    run(); beat = { ctx: ctx, t: setInterval(run, 100), bpm: bpm };
    return true;
  }
  function music(body) {
    const s = c.sub(); const tempo = s.tempo || 120; const tr = s.track || 0;
    const bpm = tempo + TRACKS[tr][1]; const playing = !!beat && beat.bpm === bpm;
    let h = head(L('موسيقى التمرين', 'Workout music'), L('تعمل داخل التطبيق وأنت تتمرن.', 'Plays inside the app while you train.'));
    h += hero(fem() ? 'assets/c/chal-rope.webp' : 'assets/c/chal-rope.webp', '', '', true);
    h += '<div class="dc-now"><b>' + esc(L('مقطع تجريبي ', 'Demo track ') + TRACKS[tr][0]) + '</b><em>' + bpm + esc(L(' ضربة/د', ' bpm')) + '</em></div>';
    h += '<div class="dc-play"><button type="button" id="dc-prev" aria-label="' + esc(L('السابق', 'Previous')) + '">⏮</button><button type="button" id="dc-play" class="main" aria-pressed="' + playing + '" aria-label="' + esc(playing ? L('إيقاف', 'Pause') : L('تشغيل', 'Play')) + '">' + (playing ? '❚❚' : '▶') + '</button><button type="button" id="dc-next" aria-label="' + esc(L('التالي', 'Next')) + '">⏭</button></div>';
    h += '<div class="dc-sec"><b>' + esc(L('اختر الإيقاع', 'Pick the tempo')) + '</b></div><div class="dc-grid three">' + TEMPO.map((t) => '<button type="button" data-tempo="' + t[0] + '" class="dc-tile' + (tempo === t[0] ? ' on' : '') + '"><img src="assets/c/' + t[3] + '.webp" alt=""><b>' + esc(L(t[1], t[2])) + '</b><small>' + t[0] + esc(L(' ضربة/د', ' bpm')) + '</small></button>').join('') + '</div>';
    h += '<div class="dc-list">' + TRACKS.map((t, i) => (i === tr ? '' : row('', L('مقطع تجريبي ', 'Demo track ') + t[0], '', (tempo + t[1]) + L(' ضربة/د', ' bpm'), 'data-track="' + i + '"'))).join('') + '</div>';
    h += '<button type="button" class="ap-link" id="dc-lists">' + esc(L('قوائم أغاني من Spotify ويوتيوب', 'Song playlists from Spotify and YouTube')) + '</button>';
    body.innerHTML = h;
    focus(body);
    const redraw = () => { const top = body.scrollTop; c.draw(); body.scrollTop = top; };
    const play = () => { const b = (c.sub().tempo || 120) + TRACKS[c.sub().track || 0][1]; if (!startBeat(b)) c.toast(L('الصوت غير متاح على هذا الجهاز', 'Sound is not available on this device')); };
    $('#dc-play', body).addEventListener('click', () => { if (playing) stopBeat(); else play(); redraw(); });
    $('#dc-prev', body).addEventListener('click', () => { s.track = (tr + TRACKS.length - 1) % TRACKS.length; if (playing) play(); redraw(); });
    $('#dc-next', body).addEventListener('click', () => { s.track = (tr + 1) % TRACKS.length; if (playing) play(); redraw(); });
    on(body, '[data-tempo]', (b) => { s.tempo = Number(b.dataset.tempo); play(); redraw(); });
    on(body, '[data-track]', (b) => { s.track = Number(b.dataset.track); play(); redraw(); });
    $('#dc-lists', body).addEventListener('click', () => { c.go('music-lists'); });
  }

  /* ---------- 160/161 خريطة العضلات ---------- */
  const MT = [
    ['chest', 'الصدر', 'Chest', ['chest-upper', 'chest-lower'], 'front', 'chest'],
    ['shoulders', 'الكتف', 'Shoulders', ['deltoid-front', 'deltoid-side', 'deltoid-rear'], 'front', 'shoulders'],
    ['abs', 'البطن', 'Abs', ['abs', 'obliques'], 'front', 'abdominals'],
    ['quads', 'الفخذ', 'Thighs', ['quads', 'adductors', 'abductors'], 'front', 'quadriceps'],
    ['biceps', 'الباي', 'Biceps', ['biceps', 'forearms'], 'front', 'biceps'],
    ['back', 'الظهر', 'Back', ['lats', 'midback', 'lowerback', 'traps'], 'back', 'lats'],
    ['glutes', 'المقعدة', 'Glutes', ['glutes'], 'back', 'glutes'],
    ['hams', 'خلف الفخذ', 'Hamstrings', ['hamstrings', 'calves'], 'back', 'hamstrings'],
    ['triceps', 'الترايسبس', 'Triceps', ['triceps'], 'back', 'triceps'],
  ];
  const svgCache = {};
  const loadText = (u) => (svgCache[u] ? Promise.resolve(svgCache[u]) : fetch(u).then((r) => r.text()).then((t) => (svgCache[u] = t)));
  let exRegions = null;
  function map(body) {
    const s = c.sub(); const view = s.view || 'front';
    const list = MT.filter((m) => m[4] === view);
    needLib();
    const sel = list.find((m) => m[0] === s.sel) || list[0];
    const sex = fem() ? 'female' : 'male';
    let h = head(L('خريطة العضلات', 'Muscle map'), L(fem() ? 'اضغطي على عضلة أو على الجسم.' : 'اضغط على عضلة أو على الجسم.', 'Tap a muscle or the body.'));
    h += chips('view', [['front', L('أمام', 'Front')], ['back', L('خلف', 'Back')]], view);
    h += '<div class="dc-body"><img src="muscle-map/body-' + sex + '-' + view + '.jpg" alt=""><div class="dc-svg" id="dc-svg"></div>' + (sel ? '<span class="dc-badge">' + esc(L(sel[1], sel[2])) + '</span>' : '') + '</div>';
    h += '<div class="dc-sec"><b>' + esc(L('العضلة', 'Muscle')) + '</b></div><div class="dc-grid four">' + list.slice(0, 4).map((m) => '<button type="button" data-mt="' + m[0] + '" class="dc-tile sq' + (sel && sel[0] === m[0] ? ' on' : '') + '"><img src="muscle-map/chips/' + m[5] + '.jpg" alt=""><b>' + esc(L(m[1], m[2])) + '</b></button>').join('') + '</div>';
    if (list.length > 4) h += chips('mt', list.slice(4).map((m) => [m[0], L(m[1], m[2])]), sel && sel[0]);
    h += '<div class="dc-list" id="dc-mex"></div>';
    body.innerHTML = h;
    focus(body);
    on(body, '[data-view]', (b) => { s.view = b.dataset.view; s.sel = ''; c.draw(); });
    on(body, '[data-mt]', (b) => { s.sel = b.dataset.mt; const top = body.scrollTop; c.draw(); body.scrollTop = top; });
    loadText('muscle-map/overlay-' + sex + '-' + view + '.svg').then((t) => {
      const host = $('#dc-svg', body); if (!host) return;
      host.innerHTML = t.replace(/<\?xml[^>]*>/, '');
      const svg = $('svg', host); if (svg) { svg.removeAttribute('width'); svg.removeAttribute('height'); }
      $$('[data-region]', host).forEach((g) => {
        const m = list.find((x) => x[3].indexOf(g.getAttribute('data-region')) !== -1);
        g.classList.toggle('on', !!(sel && m && m[0] === sel[0]));
        if (m) g.addEventListener('click', () => { s.sel = m[0]; c.draw(); });
      });
    }).catch(() => { /* من غير الطبقة: الصورة والاختيارات بس */ });
    if (sel) {
      (exRegions ? Promise.resolve(exRegions) : fetch('muscle-map/exercise-regions.json').then((r) => r.json()).then((j) => (exRegions = j))).then((j) => {
        const box = $('#dc-mex', body); if (!box) return;
        const hits = j.filter((x) => (x.primary || []).some((r) => sel[3].indexOf(r) !== -1) && c.exById(x.id) && c.thumb(x.id)).slice(0, 8);
        box.innerHTML = '<div class="dc-sec"><b>' + esc(L('تمارين ', 'Exercises for ') + L(sel[1], sel[2])) + '</b></div>' + hits.map((x) => row(c.thumb(x.id), c.nameOf(c.exById(x.id).name), '', '›', 'data-mex="' + esc(x.id) + '"')).join('');
        on(box, '[data-mex]', (b) => c.openExercise(b.dataset.mex));
      }).catch(() => { /* تجاهل */ });
    }
  }

  /* ---------- 220 جاهزيتك اليوم ---------- */
  const SLEEP_H = ['أقل من 5', '5 إلى 6', '7 إلى 8', 'أكثر من 8'];
  function sleepText(v) { return v == null ? '—' : c.lang() === 'en' ? ['<5 h', '5-6 h', '7-8 h', '8+ h'][v] : SLEEP_H[v]; }
  function weekPoints() {
    const from = c.addDays(c.stamp(), -6);
    return (P().sessions || []).filter((x) => x.d >= from).reduce((a, x) => a + (Number(x.ld) || Math.round((x.s || 0) / 60) * 5), 0);
  }
  function readinessView(body) {
    const t = P().checkins[c.stamp()] || null;
    let h = head(L('جاهزيتك اليوم', 'Your readiness today'), '');
    if (!t || t.score == null) {
      h += hero('assets/c/me-load.webp', '', '') + '<p class="dc-note">' + esc(L('أجب عن سؤال اليوم لتظهر جاهزيتك.', 'Answer today’s check-in to see your readiness.')) + '</p>' + bottom(L('سؤال اليوم', 'Daily check-in'), 'dc-main');
      body.innerHTML = h; focus(body);
      $('#dc-main', body).addEventListener('click', () => c.go('today'));
      return;
    }
    const pain = t.joint != null ? t.joint * 3 : null;
    const ring = (r, pct, color) => { const len = 2 * Math.PI * r; return '<circle cx="80" cy="80" r="' + r + '" class="bg"></circle><circle cx="80" cy="80" r="' + r + '" stroke="' + color + '" stroke-dasharray="' + (len * pct / 100) + ' ' + len + '" transform="rotate(-90 80 80)"></circle>'; };
    h += '<div class="dc-rings"><svg viewBox="0 0 160 160">' + ring(72, t.score, '#d9fe4e') + ring(60, t.sleep != null ? (t.sleep + 1) * 25 : 0, '#3ec3ff') + ring(48, pain != null ? Math.max(6, pain * 10) : 0, '#ffc21a') + '</svg><img src="assets/c/me-avatar.webp" alt=""></div>';
    h += '<div class="dc-three"><div style="color:#d9fe4e"><small>' + esc(L('الجاهزية', 'Readiness')) + '</small><b>' + t.score + '%</b></div><div style="color:#3ec3ff"><small>' + esc(L('النوم (ساعات)', 'Sleep (hours)')) + '</small><b>' + esc(sleepText(t.sleep)) + '</b></div><div style="color:#ffc21a"><small>' + esc(L('الألم', 'Pain')) + '</small><b>' + (pain == null ? '—' : pain + '/10') + '</b></div></div>';
    h += '<div class="dc-list">' +
      row('assets/c/' + (t.sleep != null && t.sleep < 2 ? 'sleep-short' : 'sleep-solid') + (fem() ? '-f' : '') + '.webp', t.sleep != null && t.sleep < 2 ? L('نمت أقل من المعتاد', 'You slept less than usual') : L('نومك كويس', 'Your sleep is good'), t.sleep == null ? L('لم تسجل نومك', 'Sleep not recorded') : L('سجلت ', 'You logged ') + sleepText(t.sleep), null, 'data-go="today"') +
      row('assets/c/me-load.webp', L('حمل الأسبوع', 'This week’s load'), weekPoints() + L(' نقطة', ' points'), null, 'data-go="tools"') +
      row('assets/c/rp-a-knee.webp', t.joint >= 2 ? L('في ألم في المفاصل', 'Joint pain today') : L('المفاصل مستقرة', 'Joints are fine'), L('آخر تسجيل اليوم', 'Logged today'), null, 'data-go="paintrend"') +
      '</div>' + bottom(L('اعرض تمرينًا يناسبك', 'Show a workout that fits'), 'dc-main');
    body.innerHTML = h; focus(body);
    on(body, '[data-go]', (b) => c.go(b.dataset.go));
    $('#dc-main', body).addEventListener('click', () => c.go(t.score >= 60 ? 'plan' : 'stretch'));
  }

  /* ---------- 221 عضلاتك ---------- */
  const GPIC = { chest: ['Barbell Bench Press'], back: ['Bent Over Barbell Row', 'Barbell Row'], shoulders: ['Dumbbell Shoulder Press', 'Seated Dumbbell Press'], legs: ['Barbell Front Squat', 'Front Barbell Squat', 'Barbell Squat'], arms: ['Barbell Curl'], abs: ['Plank'] };
  const groupImg = (g) => { const names = GPIC[g[0]] || []; for (const n of names) { const e = c.exercises().find((x) => x.name.en.toLowerCase() === n.toLowerCase() && c.thumb(x.id)); if (e) return c.thumb(e.id); } return 'assets/c/' + g[4] + '.webp'; };
  const GROUPS = [['chest', 'الصدر', 'Chest', ['chest'], 'lib-m-chest'], ['back', 'الظهر', 'Back', ['lats', 'middle_back', 'lower_back', 'traps', 'back'], 'lib-m-back'], ['shoulders', 'الكتف', 'Shoulders', ['shoulders'], 'lib-m-shoulders'], ['legs', 'الأرجل', 'Legs', ['quadriceps', 'hamstrings', 'glutes', 'calves', 'legs'], 'tool-mu-quads'], ['arms', 'الذراع', 'Arms', ['biceps', 'triceps', 'forearms'], 'lib-m-biceps'], ['abs', 'البطن', 'Abs', ['abdominals', 'abs', 'core'], 'st-full10']];
  function sessionRows(extra) {
    return (extra || []).concat((P().sessions || []).filter((x) => x.sx).map((x) => ({ date: x.d, ex: Object.keys(x.sx).map((id) => ({ lib: id, s: new Array(x.sx[id]).fill(0) })) })));
  }
  function recovery(body) {
    needLib();
    const s = c.sub();
    if (s.app === undefined) { s.app = null; c.appSessions().then((list) => { s.app = list; c.draw(); }).catch(() => { s.app = []; c.draw(); }); }
    const res = muscleRecovery(sessionRows(s.app || []), (id) => c.exById(id));
    const pctOf = (keys) => { const hit = res.filter((r) => keys.indexOf(r.key) !== -1 || keys.indexOf(String(r.key).replace(' ', '_')) !== -1); return hit.length ? Math.min.apply(null, hit.map((r) => r.pct)) : 100; };
    const vals = GROUPS.map((g) => [g, pctOf(g[3])]);
    let h = head(L('عضلاتك', 'Your muscles'), L('النسبة = جاهزية العضلة. 100% يعني أنها مرتاحة تمامًا.', 'The percentage is how ready the muscle is. 100% means fully rested.'));
    h += '<div class="dc-grid two">' + vals.map((v) => '<button type="button" data-mg="' + v[0][0] + '" class="dc-tile' + (v[1] >= 100 ? ' on' : '') + '"><img src="' + esc(groupImg(v[0])) + '" alt=""><b>' + esc(L(v[0][1], v[0][2])) + ' · ' + v[1] + '%</b></button>').join('') + '</div>';
    if (!res.length) h += '<p class="dc-note">' + esc(L('النسب تتحسب من تمارينك المسجلة آخر 7 أيام.', 'These come from your logged workouts in the last 7 days.')) + '</p>';
    h += bottom(L('تمرين للعضلات الجاهزة', 'Train the ready muscles'), 'dc-main');
    body.innerHTML = h; focus(body);
    const open = (k) => { c.go('build'); c.sub().part = k === 'legs' || k === 'back' || k === 'chest' || k === 'arms' || k === 'abs' || k === 'shoulders' ? k : 'chest'; c.draw(); };
    on(body, '[data-mg]', (b) => open(b.dataset.mg));
    $('#dc-main', body).addEventListener('click', () => open(vals.slice().sort((a, b) => b[1] - a[1])[0][0][0]));
  }

  /* ---------- 226 ألمك مع الوقت ---------- */
  function paintrend(body) {
    const all = (P().pain || []).slice().sort((a, b) => a.d.localeCompare(b.d));
    const last = all[all.length - 1];
    const areaName = (id) => { const a = c.areas().find((x) => x[0] === id); return a ? L(a[1], a[2]) : ''; };
    let h = head(L('ألمك مع الوقت', 'Your pain over time'), last ? areaName(last.area) + L(' · آخر 6 أسابيع', ' · last 6 weeks') : '');
    if (!last) {
      h += hero('assets/c/sp-fitness' + (fem() ? '-f' : '') + '.webp', '', '') + '<p class="dc-note">' + esc(L('لم تسجل أي ألم بعد. سجّل من «تأهيلي» ليظهر الرسم هنا.', 'No pain logged yet. Log it in “My rehab” to see the chart.')) + '</p>';
    } else {
      const mine = all.filter((x) => x.area === last.area);
      const weeks = [];
      for (let w = 5; w >= 0; w--) { const to = c.addDays(c.stamp(), -7 * w), from = c.addDays(to, -6); const v = mine.filter((x) => x.d >= from && x.d <= to).map((x) => x.level); weeks.push(v.length ? Math.max.apply(null, v) : null); }
      h += '<div class="dc-bars">' + weeks.map((v, i) => '<span><i style="height:' + (v == null ? 2 : Math.max(8, v * 10)) + '%"' + (i === 5 ? ' class="on"' : '') + '></i><small>' + esc(L('أ', 'W') + (i + 1)) + '</small></span>').join('') + '</div>';
      h += stats([[last.level + '/10', L('الآن', 'Now'), true], [mine[0].level + '/10', L('البداية', 'Start')], [mine.length, L('تسجيل', 'Logs')]]);
      const better = last.level < mine[0].level;
      h += hero('assets/c/sp-fitness' + (fem() ? '-f' : '') + '.webp', better ? L('تحسّن واضح', 'Clear improvement') : L('تابع التسجيل', 'Keep logging'), better ? L('أقل من البداية', 'Lower than at the start') : L('الألم لا يزال كما هو أو أعلى. تحدّث مع متخصص التأهيل.', 'Pain is the same or higher. Talk to a rehab specialist.'));
    }
    h += bottom(L('سجّل ألم اليوم', 'Log today’s pain'), 'dc-main');
    body.innerHTML = h; focus(body);
    $('#dc-main', body).addEventListener('click', () => c.go('rehab'));
  }

  /* ---------- 53 هيا نكمل يومك ---------- */
  function myday(body) {
    const s = c.sub();
    if (s.today === undefined) { s.today = null; c.dayInfo().then((x) => { s.today = x; c.draw(); }).catch(() => { s.today = {}; c.draw(); }); }
    const d = s.today || {};
    const t = P().checkins[c.stamp()] || {};
    let h = head(L('هيا نكمل يومك', 'Let’s finish your day'), fmtDate(c.stamp()));
    h += '<button type="button" class="dc-pill" id="dc-data">' + esc(L('بيانات اليوم · ', 'Today’s data · ') + fmtDate(c.stamp())) + '</button>';
    h += hero('assets/c/today-hero.webp', d.title || L('تمرين اليوم', 'Today’s workout'), d.count ? d.count + L(' تمارين · ', ' exercises · ') + d.sets + L(' مجموعة', ' sets') : '', true);
    h += '<div class="dc-four">' + [[d.weight || '—', L('الوزن كجم', 'Weight kg'), 1], [t.sleep != null ? sleepText(t.sleep) : '—', L('النوم ساعة', 'Sleep hours')], [weekPoints(), L('حمل الأسبوع', 'Week load'), 1], [d.steps || '—', L('الخطوات', 'Steps')]].map((x) => '<div' + (x[2] ? ' class="hi"' : '') + '><b>' + esc(x[0]) + '</b><small>' + esc(x[1]) + '</small></div>').join('') + '</div>';
    const base = new Date(c.stamp() + 'T12:00:00');
    h += '<div class="dc-week">' + [0, 1, 2, 3, 4, 5, 6].map((k) => { const x = new Date(base.getTime() + k * 86400000); return '<span' + (k === 0 ? ' class="on"' : '') + '><b>' + esc(k === 0 ? L('اليوم', 'Today') : x.toLocaleDateString(c.lang() === 'en' ? 'en-GB' : 'ar-EG', { weekday: c.lang() === 'en' ? 'short' : 'long' })) + '</b><small>' + x.getDate() + '</small></span>'; }).join('') + '</div>';
    h += bottom(L('ابدأ التمرين', 'Start the workout'), 'dc-main');
    body.innerHTML = h; focus(body);
    $('#dc-data', body).addEventListener('click', () => c.go('today'));
    $('#dc-main', body).addEventListener('click', () => { if (document.getElementById('start-workout-btn')) leave(() => click('start-workout-btn')); else c.go('plan'); });
  }

  /* ---------- 308/309 تمارين المكتب ---------- */
  function office(body) {
    const s = c.sub(); const f = s.f || 'all';
    const R = c.routines();
    const pick = (id) => R.find((r) => r.id === id);
    const MAIN = [['neck4', 'neck', 'فك الرقبة والكتف', 'Neck and shoulders', 'على الكرسي', 'in your chair'], ['back6', 'back', 'راحة أسفل الظهر', 'Lower back relief', 'بجانب المكتب', 'by the desk'], ['legs6', 'legs', 'تنشيط الأرجل', 'Wake the legs', 'وقوف', 'standing'], ['off_eyes', 'neck', 'العين والرسغ', 'Eyes and wrists', 'بعد الكتابة', 'after typing']];
    const list = MAIN.filter((m) => pick(m[0]) && (f === 'all' || m[1] === f));
    let h = head(L('تمارين المكتب', 'Office exercises'), L('برامج قصيرة وأنت في الشغل، بدون أجهزة.', 'Short routines at work, no equipment.'));
    h += hero(fem() ? 'assets/c/work-desk-f.webp' : 'assets/c/work-desk.webp', L('استراحة 5 دقائق', '5-minute break'), L('قوم من الكرسي كل ساعتين', 'Get up every two hours'), true);
    h += chips('f', [['all', L('الكل', 'All')], ['neck', L('رقبة وكتف', 'Neck and shoulders')], ['back', L('ظهر', 'Back')], ['legs', L('أرجل', 'Legs')]], f);
    const sel = s.r && list.some((m) => m[0] === s.r) ? s.r : (list[0] && list[0][0]);
    h += '<div class="dc-list">' + list.map((m) => { const r = pick(m[0]); return row(c.routineThumb(r), L(m[2], m[3]), r.min + L(' دقائق · ', ' minutes · ') + L(m[4], m[5]), null, 'data-r="' + m[0] + '"', m[0] === sel); }).join('') + '</div>';
    const more = R.filter((r) => /^off_/.test(r.id) && !MAIN.some((m) => m[0] === r.id));
    if (more.length) h += '<div class="dc-sec"><b>' + esc(L('برامج مكتب أخرى', 'More office routines')) + '</b></div><div class="dc-list">' + more.map((r) => row(c.routineThumb(r), L(r.ar, r.en), L(r.sub.ar, r.sub.en), '›', 'data-go="' + r.id + '"')).join('') + '</div>';
    h += bottom(L(fem() ? 'ابدئي الآن' : 'ابدأ الآن', 'Start now'), 'dc-main');
    body.innerHTML = h; focus(body);
    const redraw = () => { const top = body.scrollTop; c.draw(); body.scrollTop = top; };
    on(body, '[data-f]', (b) => { s.f = b.dataset.f; redraw(); });
    on(body, '[data-r]', (b) => { s.r = b.dataset.r; redraw(); });
    on(body, '[data-go]', (b) => c.playRoutine(pick(b.dataset.go)));
    $('#dc-main', body).addEventListener('click', () => c.playRoutine(pick(sel)));
  }

  /* ---------- 232/233/234 تسجيل الأكل ---------- */
  const mealNow = () => { const h = new Date().getHours(); return h < 11 ? ['breakfast', 'الفطار', 'breakfast'] : h < 17 ? ['lunch', 'الغداء', 'lunch'] : ['dinner', 'العشاء', 'dinner']; };
  const logChips = (cur) => chips('how', [['logfood', L('امسح الباركود', 'Scan barcode')], ['voice', L('سجّل بصوتك', 'Say it')], ['byname', L('ابحث بالاسم', 'Search by name')], ['plate', L('صوّر الطبق', 'Photo of the plate')]], cur);
  const wireHow = (body) => on(body, '[data-how]', (b) => { const k = b.dataset.how; if (k === 'plate') { leave(() => window.ADAM_OPEN_PLATE && window.ADAM_OPEN_PLATE()); return; } c.go(k); });
  const foodRow = (f, g, attr, side) => { const n = c.foodNutr(f.id, g); return row(c.foodArt(f.id), c.nameOf(f), g + L(' جم · ', ' g · ') + Math.round(n.p) + L(' بروتين', ' g protein'), side != null ? side : String(Math.round(n.kcal)), attr); };
  function logfood(body) {
    const list = c.foodToday();
    let h = head(L('سجّل أكلك', 'Log your food'), '') + logChips('logfood');
    h += hero('assets/c/log-barcode.webp', '', '', true) + '<p class="dc-note ok">' + esc(L('وجّه الكاميرا إلى الكود على العلبة', 'Point the camera at the code on the package')) + '</p>';
    if (list.length) h += '<div class="dc-list">' + list.slice(-3).reverse().map((x) => row('', x.name, x.g + L(' جم', ' g'), String(Math.round(x.kcal)))).join('') + '</div>';
    h += bottom(L('امسح الآن', 'Scan now'), 'dc-main');
    body.innerHTML = h; focus(body); wireHow(body);
    $('#dc-main', body).addEventListener('click', () => { if (window.ADAM_SCAN) window.ADAM_SCAN.open({ meal: mealNow()[0] }); else c.toast(L('الماسح غير متاح', 'Scanner not available')); });
  }
  /* «أكلت بيضتين ورغيف وكوب شاي» إلى أصناف من القايمة */
  const NUMS = { 'بيضتين': 2, 'رغيفين': 2, 'كوبين': 2, 'معلقتين': 2, 'طبقين': 2, two: 2, 'اتنين': 2, 'اثنين': 2, 'تلاتة': 3, 'ثلاثة': 3, three: 3, 'أربع': 4, four: 4 };
  function parseSpeech(text) {
    return String(text || '').replace(/^\s*(أنا\s+)?(أكلت|اكلت|شربت|I ate|I had)\s+/i, '').split(/\s+و(?=\S)|\s+و\s+|،|,|\+|\band\b/i).map((t) => t.trim()).filter(Boolean).map((t) => {
      const count = t.split(/\s+/).reduce((n, w) => NUMS[w] || (/^\d+$/.test(w) ? Number(w) : n), 1);
      const word = t.replace(/\d+/g, ' ').replace(/(بيضتين|بيضة)/, 'بيض').replace(/(رغيفين|رغيف)/, 'خبز').replace(/^(كوب|كوباية|طبق|معلقة|a cup of|a plate of)\s+/i, '').trim();
      const f = c.matchFoods(word || t, 1)[0];
      if (!f) return null;
      const g = c.guessGrams(t, f);
      return { f: f, g: count > 1 && g <= 150 ? g * count : g };
    }).filter(Boolean);
  }
  function voice(body) {
    const s = c.sub(); const items = s.heard ? parseSpeech(s.heard) : [];
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    let h = head(L('سجّل بصوتك', 'Say what you ate'), L(fem() ? 'قولي ما أكلتِه بطريقتك.' : 'قل ما أكلته بطريقتك.', 'Say what you ate in your own words.'));
    h += hero('assets/c/today-hero.webp', '', '', true);
    h += '<div class="dc-wave' + (s.on ? ' on' : '') + '" aria-hidden="true">' + [10, 18, 30, 22, 26, 40, 34, 46, 52, 30, 24, 38, 20, 44, 28, 36, 18].map((v, i) => '<i style="height:' + v + 'px;animation-delay:' + (i * 60) + 'ms"></i>').join('') + '</div>';
    if (s.heard) h += '<div class="dc-heard"><small>' + esc(L('سمعت:', 'I heard:')) + '</small><b>«' + esc(s.heard) + '»</b></div>';
    if (!s.heard) h += '<div class="dc-search"><input id="dc-say" type="text" value="' + esc(s.heard || '') + '" placeholder="' + esc(L('أو اكتبها هنا', 'Or type it here')) + '"></div>';
    h += '<div class="dc-list">' + items.map((x) => foodRow(x.f, x.g)).join('') + '</div>';
    if (s.heard && !items.length) h += '<p class="dc-empty">' + esc(L('لم أجد هذه الأصناف. عدّل الجملة أو ابحث بالاسم.', 'No matching foods. Edit the sentence or search by name.')) + '</p>';
    h += items.length ? bottom(L('أضف إلى ', 'Add to ') + L(mealNow()[1], mealNow()[2]), 'dc-main', L('أعد', 'Again'), 'dc-again') : bottom(s.on ? L('أسمعك...', 'Listening...') : L('اضغط وتكلّم', 'Tap and speak'), 'dc-main');
    body.innerHTML = h; focus(body);
    const listen = () => {
      if (!SR) { c.toast(L('التسجيل بالصوت غير متاح على هذا الجهاز. اكتب الجملة.', 'Voice is not available here. Type the sentence.')); const i = $('#dc-say', body); if (i) i.focus(); return; }
      try { const r = new SR(); r.lang = c.lang() === 'en' ? 'en-US' : 'ar-EG'; r.interimResults = false; s.on = true; c.draw(); r.onresult = (ev) => { s.heard = ev.results[0][0].transcript; }; r.onend = () => { s.on = false; c.draw(); }; r.onerror = r.onend; r.start(); }
      catch (e) { s.on = false; c.toast(L('الميكروفون غير متاح', 'Microphone not available')); }
    };
    const say = $('#dc-say', body); if (say) say.addEventListener('change', (ev) => { s.heard = ev.target.value; c.draw(); });
    $('#dc-main', body).addEventListener('click', () => {
      if (!items.length) { listen(); return; }
      items.forEach((x) => c.addFood(x.f, x.g)); s.heard = ''; c.go('food');
    });
    const again = $('#dc-again', body); if (again) again.addEventListener('click', () => { s.heard = ''; c.draw(); });
  }
  function byname(body) {
    const s = c.sub(); const cat = s.cat || 'all'; const q = s.q || '';
    const recent = [];
    Object.keys(P().foodq || {}).sort().reverse().forEach((d) => (P().foodq[d] || []).forEach((x) => { if (recent.indexOf(x.id) === -1) recent.push(x.id); }));
    let list = cat === 'mine' ? recent.map((id) => c.foodById(id)).filter(Boolean) : c.matchFoods(q, 60);
    if (cat === 'mine' && q) list = list.filter((f) => c.nameOf(f).toLowerCase().indexOf(q.toLowerCase()) !== -1);
    if (cat === 'protein') list = list.filter((f) => f.p >= 15);
    if (cat === 'meals') list = list.filter((f) => /meal|dish|egyptian|recipe/i.test(String(f.cat)));
    list = list.slice(0, 4);
    const sel = list.find((f) => f.id === s.sel) || list[0];
    let h = head(L('ابحث بالاسم', 'Search by name'), '') + '<div class="dc-search on"><input id="dc-fq" type="search" value="' + esc(q) + '" placeholder="' + esc(L('دجاج، أرز، تفاح', 'chicken, rice, apple')) + '" autocomplete="off"></div>';
    h += chips('cat', [['all', L('الكل', 'All')], ['protein', L('بروتين', 'Protein')], ['meals', L('وجبات', 'Meals')], ['mine', L('من سجلك', 'From your log')]], cat);
    h += '<div class="dc-grid two">' + list.map((f) => '<button type="button" data-fd="' + esc(f.id) + '" class="dc-tile' + (sel && sel.id === f.id ? ' on' : '') + '"><span class="dc-art">' + c.foodArt(f.id) + '</span><b>' + esc(c.nameOf(f)) + '</b></button>').join('') + '</div>';
    if (sel) h += '<div class="dc-list">' + foodRow(sel, 100, '', '+ ' + Math.round(c.foodNutr(sel.id, 100).kcal)) + '</div>';
    else h += '<p class="dc-empty">' + esc(cat === 'mine' ? L('لم تسجل أكلًا بعد.', 'Nothing logged yet.') : L('لم أجد نتيجة. جرّب اسمًا آخر.', 'Not found. Try another name.')) + '</p>';
    h += bottom(L('أضف', 'Add'), 'dc-main');
    body.innerHTML = h; focus(body);
    const inp = $('#dc-fq', body);
    window.addEventListener('adam-food-photos', () => { if (inp.isConnected) c.draw(); }, { once: true });
    inp.addEventListener('change', () => { s.q = inp.value; s.sel = ''; c.draw(); });
    on(body, '[data-cat]', (b) => { s.cat = b.dataset.cat; s.sel = ''; c.draw(); });
    on(body, '[data-fd]', (b) => { s.sel = b.dataset.fd; c.draw(); });
    $('#dc-main', body).addEventListener('click', () => { if (!sel) return; c.addFood(sel, c.guessGrams(q, sel)); c.go('food'); });
  }

  /* ---------- 189 تم إرسال البلاغ ---------- */
  function injsent(body) {
    const info = window.__adamInjSent || { parts: [], desc: '' };
    const names = (info.parts || []).map((p) => c.partName(p)).join(c.lang() === 'en' ? ', ' : '، ');
    let h = head(L('تم إرسال البلاغ', 'Report sent'), L('وصل لفريقك المتابع.', 'Your care team has it.'));
    h += hero('assets/c/role-rehab.webp', '', '', true);
    h += '<p class="dc-note ok">' + esc(L('سيرد عليك الأخصائي في أقرب وقت', 'The specialist will reply as soon as possible')) + '</p>';
    h += '<div class="dc-list">' + row('assets/c/st-full10.webp', L('المكان', 'Where'), info.place || names || '—', null) + (info.pain != null ? row('assets/c/me-load.webp', L('شدة الألم', 'Pain level'), info.pain + L(' من 10', ' of 10'), null) : row('assets/c/me-load.webp', L('ما حدث', 'What happened'), info.desc || '—', null)) + row('assets/c/role-rehab.webp', L('من سيراه', 'Who sees it'), L('أخصائي التأهيل في فريقك', 'The rehab specialist in your team'), null) + '</div>';
    h += '<p class="dc-warnline">' + esc(info.flags ? L('اخترت علامة تستدعي الطبيب الآن. لا تنتظر.', 'You picked a warning sign. See a doctor now.') : L('لو الألم شديد أو مفاجئ، لا تنتظر: كلّم الطبيب.', 'If the pain is severe or sudden, do not wait: call a doctor.')) + '</p>';
    h += bottom(L('الرئيسية', 'Home'), 'dc-main', L('كلّم الطبيب', 'Talk to the doctor'), 'dc-doc');
    body.innerHTML = h; focus(body);
    $('#dc-main', body).addEventListener('click', () => c.close());
    $('#dc-doc', body).addEventListener('click', () => leave(() => click('view-team-btn')));
  }

  /* ---------- 228 كيف كان أسبوعك ---------- */
  function weekly(body) {
    const s = c.sub();
    const q = (attr, items, cur) => chips(attr, items, cur);
    let h = head(L('كيف كان أسبوعك؟', 'How was your week?'), L(fem() ? 'دقيقة واحدة، وسيرد عليكِ مدربك.' : 'دقيقة واحدة، وسيرد عليك مدربك.', 'One minute, and your coach replies.'));
    h += hero('assets/c/pts-hero' + (fem() ? '-f' : '') + '.webp', '', '', true);
    h += '<div class="dc-sec"><b>' + esc(L('التزامك بالأكل', 'Food adherence')) + '</b></div>' + q('adh', [['none', L('ضعيف', 'Low')], ['partial', L('متوسط', 'Medium')], ['full', L('ممتاز', 'Great')]], s.adh);
    h += '<div class="dc-sec"><b>' + esc(L('طاقتك', 'Your energy')) + '</b></div>' + q('en', [['2', L('قليلة', 'Low')], ['3', L('جيدة', 'Good')], ['5', L('عالية', 'High')]], s.en);
    h += '<div class="dc-sec"><b>' + esc(L('صورتك ووزنك', 'Your photo and weight')) + '</b></div><div class="dc-fields"><label><small>' + esc(L('الوزن كجم', 'Weight kg')) + '</small><input id="dc-w" type="number" inputmode="decimal" step="0.1" value="' + esc(s.w || '') + '" placeholder="78.4"></label><button type="button" id="dc-photo"><small>' + esc(L('صورة التقدم', 'Progress photo')) + '</small><b>' + esc(L('أضف', 'Add')) + '</b></button></div>';
    h += '<label class="dc-field"><small>' + esc(L('هل تريد إضافة شيء؟', 'Anything to add?')) + '</small><textarea id="dc-note" rows="2">' + esc(s.note || '') + '</textarea></label>';
    h += bottom(L('أرسل إلى مدربي', 'Send to my coach'), 'dc-main');
    body.innerHTML = h; focus(body);
    const keep = () => { s.w = $('#dc-w', body).value; s.note = $('#dc-note', body).value; };
    on(body, '[data-adh]', (b) => { keep(); s.adh = b.dataset.adh; c.draw(); });
    on(body, '[data-en]', (b) => { keep(); s.en = b.dataset.en; c.draw(); });
    $('#dc-photo', body).addEventListener('click', () => { keep(); leave(() => { click('open-progress-btn'); setTimeout(() => click('pgtab-photos'), 800); }); });
    $('#dc-main', body).addEventListener('click', () => {
      keep();
      if (!s.adh || !s.en) { c.toast(L('اختر التزامك وطاقتك', 'Pick adherence and energy')); return; }
      const w = Number(s.w) || 0;
      const note = [w ? L('الوزن ', 'Weight ') + w + L(' كجم', ' kg') : '', (s.note || '').trim()].filter(Boolean).join(' · ');
      const btn = $('#dc-main', body); btn.disabled = true;
      c.addWeekly({ id: 'ci_' + Date.now(), date: c.stamp(), period: 'weekly', energy: s.en, sleep: '3', soreness: '1', adherence: s.adh, note: note })
        .then(() => { c.toast(L('وصل لمدربك', 'Sent to your coach')); Object.assign(s, { adh: '', en: '', w: '', note: '' }); c.close(); })
        .catch(() => { btn.disabled = false; c.toast(L('لم يُرسل. حاول مرة أخرى.', 'Not sent. Try again.')); });
    });
  }

  /* ---------- 257 مكتبتي ---------- */
  function mylib(body) {
    needLib();
    const s = c.sub(); const f = s.f || 'all';
    const src = c.myExercises();
    const saved = [];
    (P().builds || []).forEach((b) => (b.items || []).forEach((x) => { const e = c.exById(x.id); if (e && !saved.some((y) => y.id === x.id)) saved.push({ id: x.id, name: c.nameOf(e.name), from: 'saved' }); }));
    const all = src.concat(saved);
    const list = f === 'all' ? all : all.filter((x) => x.from === f);
    const who = { coach: L('من مدربك', 'From your coach'), physio: L('من أخصائي التأهيل', 'From your rehab specialist'), saved: L('محفوظ', 'Saved') };
    let h = head(L('مكتبتي', 'My library'), L('تمارين أضافها لك فريقك، وما حفظته.', 'Exercises your team added, and ones you saved.'));
    h += chips('f', [['all', L('الكل', 'All')], ['coach', L('من المدرب', 'Coach')], ['physio', L('من الأخصائي', 'Specialist')], ['saved', L('محفوظة', 'Saved')]], f);
    const byName = (name) => { const t = String(name || '').trim().toLowerCase(); const e = t && c.exercises().find((y) => (y.name.en.toLowerCase() === t || y.name.ar === name) && c.thumb(y.id)); return e ? e.id : ''; };
    list.forEach((x) => { if (!x.id || !c.exById(x.id)) x.id = byName(x.name) || x.id; });
    h += list.length ? '<div class="dc-list">' + list.map((x, i) => row((x.id && c.thumb(x.id)) || x.img || 'assets/c/ex-coach.webp', x.name, who[x.from], null, 'data-ex="' + i + '"')).join('') + '</div>' : '<p class="dc-note">' + esc(L('لا توجد تمارين هنا بعد.', 'No exercises here yet.')) + '</p>';
    h += bottom(L('+ أضف تمرينًا', '+ Add an exercise'), 'dc-main');
    body.innerHTML = h; focus(body);
    on(body, '[data-f]', (b) => { s.f = b.dataset.f; c.draw(); });
    on(body, '[data-ex]', (b) => { const x = list[Number(b.dataset.ex)]; if (x.id && c.exById(x.id)) c.openExercise(x.id); });
    $('#dc-main', body).addEventListener('click', () => c.go('build'));
  }

  /* ---------- 272 الستوري (قصتك بس: قصص الأصدقاء محتاجة قواعد حماية) ---------- */
  function story(body) {
    const s = c.sub();
    const last = (P().sessions || [])[0];
    const when = last ? (last.d === c.stamp() ? L('اليوم', 'Today') : fmtDate(last.d)) : '';
    const title = last ? L('أنهيت ', 'Finished ') + (last.t || L('تمرينك', 'your workout')) : L('قصتك', 'Your story');
    let h = head(L('الستوري', 'Stories'), L('صورتك وتمرينك، وتشاركها بنفسك.', 'Your photo and workout, shared by you.'));
    h += chips('who', [['me', L('قصتك', 'Your story')]], 'me');
    h += '<div class="dc-story"><img src="' + esc(s.pic || pic('sp-fitness')) + '" alt=""><div class="dc-cap"><b>' + esc(title) + '</b><span>' + esc(when) + '</span></div></div>';
    h += '<input type="file" id="dc-file" accept="image/*" hidden>';
    h += bottom(L(fem() ? 'أضيفي صورتك' : 'أضف صورتك', 'Add your photo'), 'dc-main', L('شارك', 'Share'), 'dc-share');
    body.innerHTML = h; focus(body);
    const file = $('#dc-file', body);
    file.addEventListener('change', () => { const f = file.files && file.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { s.pic = r.result; s.file = f; c.draw(); }; r.readAsDataURL(f); });
    $('#dc-main', body).addEventListener('click', () => file.click());
    $('#dc-share', body).addEventListener('click', () => {
      const data = { title: 'ADAM', text: title };
      if (s.file && navigator.canShare && navigator.canShare({ files: [s.file] })) data.files = [s.file];
      if (navigator.share) navigator.share(data).catch(() => {}); else c.toast(L('المشاركة غير متاحة على هذا الجهاز', 'Sharing is not available on this device'));
    });
  }

  /* حاسبة أقراص البار (التصميم المعتمد 78): كم قرصًا على كل جانب */
  const PLATES = [[25, 'أحمر', 'Red'], [20, 'أزرق', 'Blue'], [15, 'أصفر', 'Yellow'], [10, 'أخضر', 'Green'], [5, 'أبيض', 'White'], [2.5, 'أسود', 'Black'], [1.25, 'فضي', 'Silver']];
  const ps = { bar: 20, total: 60 };
  function plates(body) {
    focus(body);
    const side = Math.max(0, (ps.total - ps.bar) / 2);
    let left = side; const used = [];
    PLATES.forEach((p) => { const n = Math.floor((left + 1e-9) / p[0]); if (n) { used.push([n, p]); left -= n * p[0]; } });
    const rest = Math.round(left * 100) / 100;
    body.innerHTML = head(L('حاسبة الأوزان', 'Plate calculator'), L('كم وزنًا على كل جانب من البار.', 'What to load on each side of the bar.')) +
      hero('assets/c/plates.webp') + chips('bar', [[20, L('بار 20', 'Bar 20')], [15, L('بار 15', 'Bar 15')], [10, L('بار 10', 'Bar 10')]], ps.bar) +
      '<div class="dc-fields"><label><span>' + esc(L('الوزن المطلوب (كجم)', 'Target weight (kg)')) + '</span><input type="number" id="dc-pl-w" inputmode="decimal" min="0" max="500" step="2.5" value="' + esc(String(ps.total)) + '"></label><label><span>' + esc(L('على كل جانب', 'Each side')) + '</span><b>' + esc(side + L(' كجم', ' kg')) + '</b></label></div>' +
      '<div class="dc-plates">' + (used.length ? used.map((u, i) => '<div' + (i === 0 ? ' class="hi"' : '') + '><b><bdi dir="ltr">' + u[0] + ' × ' + u[1][0] + '</bdi></b><small>' + esc(L(u[1][1], u[1][2])) + '</small></div>').join('') : '<p class="ap-note">' + esc(L('البار وحده يكفي.', 'The bar alone is enough.')) + '</p>') + '</div>' +
      (ps.total < ps.bar ? '<p class="ap-note">' + esc(L('الوزن أقل من وزن البار.', 'Less than the bar itself.')) + '</p>' : rest ? '<p class="ap-note">' + esc(L('يتبقى ' + rest + ' كجم على كل جانب لا يناسب أقراصًا قياسية.', rest + ' kg per side does not fit standard plates.')) + '</p>' : '');
    on(body, '[data-bar]', (b) => { ps.bar = Number(b.dataset.bar); plates(body); });
    $('#dc-pl-w', body).addEventListener('change', (e) => { const v = Number(e.target.value); ps.total = v >= 0 && v <= 500 ? v : ps.total; plates(body); });
  }

  return {
    views: { plates, settings, lang: langView, build, parq, music, map, readiness: readinessView, recovery, paintrend, myday, office, logfood, voice, byname, injsent, myweek: weekly, mylib, story },
    stop: stopBeat,
  };
}
