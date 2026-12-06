/* ============================================================
   ADAM+ v6 — شاشات العميل بالشكل الجديد (موك أب ٦ ديسمبر ٢٠٢٦)
   ------------------------------------------------------------
   ملف مستقل بيبني الشاشات في أي عنصر بنديله. مابيلمسش app.js ولا
   الشاشات القديمة: لو الكود ده مش متحمّل، التطبيق شغال زي ما هو.
   للتركيب في التطبيق: AdamV6.mount(el, {screen:'home'}) وبعدها
   AdamV6.setData({...}) لو البيانات جاية من التطبيق.
   ============================================================ */
(function () {
  'use strict';

  /* ---------------- الأيقونات ---------------- */
  var IC = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.2M12 19.8V22M2 12h2.2M19.8 12H22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M19.1 4.9l-1.6 1.6M6.5 17.5l-1.6 1.6"/>',
    dumbbell: '<path d="M3 10.5v3M5.6 8v8M18.4 8v8M21 10.5v3"/><path d="M8.6 6.2v11.6M15.4 6.2v11.6M8.6 12h6.8"/>',
    trend: '<path d="M3 17.5 9.2 11l3.6 3.4L21 6.2"/><path d="M15.4 6.2H21v5.4"/>',
    apple: '<path d="M12 8.6c-2.6-1.7-6.4-.6-6.4 4.2 0 4.2 2.6 8.2 4.7 8.2.9 0 1.1-.4 1.7-.4s.8.4 1.7.4c2.1 0 4.7-4 4.7-8.2 0-4.8-3.8-5.9-6.4-4.2z"/><path d="M12 8.6c0-2.1 1-3.6 3.1-4.2"/>',
    users: '<circle cx="9" cy="8.2" r="3.2"/><path d="M2.8 19.6c.9-3.4 3.4-5.2 6.2-5.2s5.3 1.8 6.2 5.2"/><path d="M16.2 5.6a3 3 0 0 1 0 5.6M17.6 14.9c2.1.5 3.6 2.1 4.2 4.7"/>',
    droplet: '<path d="M12 3.2c3.4 4 5.6 6.6 5.6 9.6a5.6 5.6 0 0 1-11.2 0c0-3 2.2-5.6 5.6-9.6z"/>',
    heart: '<path d="M12 20.2s-7.6-4.6-7.6-10A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.6 2.8c0 5.4-7.6 10-7.6 10z"/>',
    calendar: '<rect x="3.4" y="5.4" width="17.2" height="15.2" rx="2.6"/><path d="M8 3v4M16 3v4M3.4 10.4h17.2"/>',
    check: '<path d="M4.5 12.5 9.5 17.5 19.5 6.5"/>',
    chev: '<path d="M14.5 5 7.5 12l7 7"/>',
    play: '<path d="M7 4.6 19 12 7 19.4z"/>',
    muscle: '<path d="M6.5 20c-.6-2.6-.3-5 .9-7.2 1.3-2.4 3.6-3.6 6.2-3.6 2.2 0 3.7.9 4.6 2.6.6 1.2.8 2.6.8 4.1 0 1.6-.5 3-1.4 4.1"/><path d="M9.2 4.6c1.4-1 3.4-1.2 4.9-.3 1.2.7 1.8 1.9 1.7 3.3"/>',
    sport: '<circle cx="12" cy="12" r="8.4"/><path d="M12 3.6c2.6 2.2 4 5.1 4 8.4s-1.4 6.2-4 8.4c-2.6-2.2-4-5.1-4-8.4s1.4-6.2 4-8.4z"/><path d="M3.8 9.6h16.4M3.8 14.4h16.4"/>',
    tools: '<path d="M14.2 6.2a3.6 3.6 0 0 0 4.8 4.8l-8 8a2.6 2.6 0 1 1-3.6-3.6z"/><path d="M5.2 4.4 8 7.2M3.6 9.2 6.4 6.4"/>',
    flame: '<path d="M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 2 1 2 0-3 1-5 2-8z"/>',
    warn: '<path d="M12 4.4 21 19.6H3z"/><path d="M12 9.8v4.2M12 16.6v.1"/>',
    clock: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.6V12l3 1.8"/>',
    refresh: '<path d="M20.2 12a8.2 8.2 0 1 1-2.5-5.9"/><path d="M20.2 4.2v4.6h-4.6"/>',
    chevR: '<path d="M9.5 5 16.5 12l-7 7"/>'
  };
  function ico(n, cls) { return '<svg class="v6-ico ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[n] || '') + '</svg>'; }

  /* ---------------- العضلات (١٦) ----------------
     الأسماء دي هي المعتمدة من آدم في muscle-map/regions.json
     (مسمّى يومي مصري، والاسم التشريحي بيظهر بس كسطر تفاصيل جوه العضلة).
     كل عضلة لها صورتين: ذكر (m-) وأنثى (f-)، والعضلة نفسها بتنوّر
     أخضر جوه حدودها التشريحية — من غير أي دواير أو علامات. */
  var MUSCLES = [
    /* أمامي علوي */
    { id: 'chest', ar: 'الصدر', en: 'Chest' },
    { id: 'shoulders', ar: 'الكتف', en: 'Shoulders' },
    { id: 'biceps', ar: 'البايسبس', en: 'Biceps' },
    { id: 'forearms', ar: 'الساعد', en: 'Forearm' },
    /* أمامي وسط */
    { id: 'abdominals', ar: 'البطن', en: 'Abs' },
    { id: 'obliques', ar: 'الجوانب', en: 'Sides', extra: true },
    { id: 'neck', ar: 'الرقبة', en: 'Neck' },
    /* ظهر */
    { id: 'lats', ar: 'الظهر العريض', en: 'Lats' },
    { id: 'traps', ar: 'الترابيس', en: 'Traps' },
    { id: 'triceps', ar: 'الترايسبس', en: 'Triceps' },
    { id: 'middleback', ar: 'وسط الظهر', en: 'Mid back' },
    { id: 'lowerback', ar: 'أسفل الظهر', en: 'Lower back' },
    /* رجل */
    { id: 'glutes', ar: 'الأرداف', en: 'Glutes' },
    { id: 'quadriceps', ar: 'الفخذ الأمامي', en: 'Front thigh' },
    { id: 'hamstrings', ar: 'الفخذ الخلفي', en: 'Back of thigh' },
    { id: 'adductors', ar: 'الضامة', en: 'Inner thigh' },
    { id: 'calves', ar: 'السمانة', en: 'Calves' },
    { id: 'tibialis', ar: 'مقدمة الساق', en: 'Front shin', extra: true }
  ];

  var SPORTS = [
    { id: 'general', ar: 'لياقة عامة', img: 'assets/v6/sp/general.jpg' },
    { id: 'running', ar: 'جري', img: 'assets/v6/sp/running.jpg' },
    { id: 'trail_running', ar: 'جري الطرق الوعرة', img: 'assets/v6/sp/trail_running.jpg' },
    { id: 'marathon', ar: 'ماراثون', img: 'assets/v6/sp/marathon.jpg' },
    { id: 'cycling', ar: 'دراجات', img: 'assets/v6/sp/cycling.jpg' },
    { id: 'triathlon', ar: 'ترايثلون', img: 'assets/v6/sp/triathlon.jpg' },
    { id: 'rowing', ar: 'تجديف', img: 'assets/v6/sp/rowing.jpg' },
    { id: 'walking', ar: 'مشي', img: 'assets/v6/sp/walking.jpg' },
    { id: 'swimming', ar: 'سباحة', img: 'assets/v6/sp/swimming.jpg' },
    { id: 'water_polo', ar: 'كرة ماء', img: 'assets/v6/sp/water_polo.jpg' },
    { id: 'diving', ar: 'غطس', img: 'assets/v6/sp/diving.jpg' },
    { id: 'surfing', ar: 'ركوب الأمواج', img: 'assets/v6/sp/surfing.jpg' },
    { id: 'football', ar: 'كرة قدم', img: 'assets/v6/sp/football.jpg' },
    { id: 'basketball', ar: 'كرة سلة', img: 'assets/v6/sp/basketball.jpg' },
    { id: 'handball', ar: 'كرة يد', img: 'assets/v6/sp/handball.jpg' },
    { id: 'volleyball', ar: 'كرة طائرة', img: 'assets/v6/sp/volleyball.jpg' },
    { id: 'rugby', ar: 'رجبي', img: 'assets/v6/sp/rugby.jpg' },
    { id: 'baseball', ar: 'بيسبول', img: 'assets/v6/sp/baseball.jpg' },
    { id: 'hockey', ar: 'هوكي', img: 'assets/v6/sp/hockey.jpg' },
    { id: 'futsal', ar: 'خماسي', img: 'assets/v6/sp/futsal.jpg' },
    { id: 'tennis', ar: 'تنس', img: 'assets/v6/sp/tennis.jpg' },
    { id: 'table_tennis', ar: 'تنس طاولة', img: 'assets/v6/sp/table_tennis.jpg' },
    { id: 'squash', ar: 'اسكواش', img: 'assets/v6/sp/squash.jpg' },
    { id: 'badminton', ar: 'ريشة طائرة', img: 'assets/v6/sp/badminton.jpg' },
    { id: 'padel', ar: 'بادل', img: 'assets/v6/sp/padel.jpg' },
    { id: 'boxing', ar: 'ملاكمة', img: 'assets/v6/sp/boxing.jpg' },
    { id: 'kickboxing', ar: 'كيك بوكسينج', img: 'assets/v6/sp/kickboxing.jpg' },
    { id: 'mma', ar: 'فنون قتالية مختلطة', img: 'assets/v6/sp/mma.jpg' },
    { id: 'judo', ar: 'جودو', img: 'assets/v6/sp/judo.jpg' },
    { id: 'karate', ar: 'كاراتيه', img: 'assets/v6/sp/karate.jpg' },
    { id: 'taekwondo', ar: 'تايكوندو', img: 'assets/v6/sp/taekwondo.jpg' },
    { id: 'wrestling', ar: 'مصارعة', img: 'assets/v6/sp/wrestling.jpg' },
    { id: 'fencing', ar: 'مبارزة', img: 'assets/v6/sp/fencing.jpg' },
    { id: 'bodybuilding', ar: 'كمال أجسام', img: 'assets/v6/sp/bodybuilding.jpg' },
    { id: 'powerlifting', ar: 'باورليفتنج', img: 'assets/v6/sp/powerlifting.jpg' },
    { id: 'weightlifting', ar: 'رفع أثقال أولمبي', img: 'assets/v6/sp/weightlifting.jpg' },
    { id: 'crossfit', ar: 'كروسفت', img: 'assets/v6/sp/crossfit.jpg' },
    { id: 'hyrox', ar: 'هايروكس', img: 'assets/v6/sp/hyrox.jpg' },
    { id: 'strongman', ar: 'سترونجمان', img: 'assets/v6/sp/strongman.jpg' },
    { id: 'calisthenics', ar: 'كاليسثينكس', img: 'assets/v6/sp/calisthenics.jpg' },
    { id: 'sprint', ar: 'عدو سريع', img: 'assets/v6/sp/sprint.jpg' },
    { id: 'middle_dist', ar: 'مسافات متوسطة', img: 'assets/v6/sp/middle_dist.jpg' },
    { id: 'long_jump', ar: 'وثب طويل', img: 'assets/v6/sp/long_jump.jpg' },
    { id: 'high_jump', ar: 'وثب عالي', img: 'assets/v6/sp/high_jump.jpg' },
    { id: 'shot_put', ar: 'دفع الجلة', img: 'assets/v6/sp/shot_put.jpg' },
    { id: 'javelin', ar: 'رمي الرمح', img: 'assets/v6/sp/javelin.jpg' },
    { id: 'hurdles', ar: 'حواجز', img: 'assets/v6/sp/hurdles.jpg' },
    { id: 'gymnastics', ar: 'جمباز', img: 'assets/v6/sp/gymnastics.jpg' },
    { id: 'yoga', ar: 'يوجا', img: 'assets/v6/sp/yoga.jpg' },
    { id: 'pilates', ar: 'بيلاتس', img: 'assets/v6/sp/pilates.jpg' },
    { id: 'dance', ar: 'رقص', img: 'assets/v6/sp/dance.jpg' },
    { id: 'cheerleading', ar: 'تشجيع استعراضي', img: 'assets/v6/sp/cheerleading.jpg' },
    { id: 'skiing', ar: 'تزلج على الثلوج', img: 'assets/v6/sp/skiing.jpg' },
    { id: 'ice_skating', ar: 'تزلج على الجليد', img: 'assets/v6/sp/ice_skating.jpg' },
    { id: 'golf', ar: 'جولف', img: 'assets/v6/sp/golf.jpg' },
    { id: 'climbing', ar: 'تسلق', img: 'assets/v6/sp/climbing.jpg' },
    { id: 'equestrian', ar: 'فروسية', img: 'assets/v6/sp/equestrian.jpg' },
    { id: 'archery', ar: 'رماية بالسهام', img: 'assets/v6/sp/archery.jpg' },
    { id: 'shooting', ar: 'رماية', img: 'assets/v6/sp/shooting.jpg' },
    { id: 'skating', ar: 'تزلج بالعجلات', img: 'assets/v6/sp/skating.jpg' },
    { id: 'parkour', ar: 'باركور', img: 'assets/v6/sp/parkour.jpg' },
    { id: 'kungfu', ar: 'كونغ فو', img: 'assets/v6/sp/kungfu.jpg' },
    { id: 'muaythai', ar: 'مواي تاي', img: 'assets/v6/sp/muaythai.jpg' },
    { id: 'bjj', ar: 'جوجيتسو برازيلي', img: 'assets/v6/sp/bjj.jpg' },
    { id: 'wushu', ar: 'ووشو', img: 'assets/v6/sp/wushu.jpg' },
    { id: 'beach_volley', ar: 'كرة طائرة شاطئية', img: 'assets/v6/sp/beach_volley.jpg' },
    { id: 'cricket', ar: 'كريكيت', img: 'assets/v6/sp/cricket.jpg' },
    { id: 'kitesurf', ar: 'كايت سيرف', img: 'assets/v6/sp/kitesurf.jpg' },
    { id: 'freediving', ar: 'غطس حر', img: 'assets/v6/sp/freediving.jpg' },
    { id: 'snooker', ar: 'سنوكر وبلياردو', img: 'assets/v6/sp/snooker.jpg' },
    { id: 'bowling', ar: 'بولينج', img: 'assets/v6/sp/bowling.jpg' },
    { id: 'para_sports', ar: 'رياضات ذوي الهمم', img: 'assets/v6/sp/para_sports.jpg' },
    { id: 'kids_sports', ar: 'رياضات الأطفال', img: 'assets/v6/sp/kids_sports.jpg' },
    { id: 'other_sport', ar: 'رياضة أخرى', img: 'assets/v6/sp/other_sport.jpg' }
  ];

  var TOOLS = [
    { id: 'body-only', ar: 'وزن الجسم', img: 'assets/v6/eq/body-only.jpg' },
    { id: 'dumbbell', ar: 'دمبل', img: 'assets/v6/eq/dumbbell.jpg' },
    { id: 'barbell', ar: 'بار', img: 'assets/v6/eq/barbell.jpg' },
    { id: 'cable', ar: 'كابل', img: 'assets/v6/eq/cable.jpg' },
    { id: 'machine', ar: 'جهاز', img: 'assets/v6/eq/machine.jpg' },
    { id: 'bands', ar: 'أستك مقاومة', img: 'assets/v6/eq/bands.jpg' },
    { id: 'kettlebells', ar: 'كيتل بيل', img: 'assets/v6/eq/kettlebells.jpg' },
    { id: 'medicine-ball', ar: 'كرة طبية', img: 'assets/v6/eq/medicine-ball.jpg' },
    { id: 'exercise-ball', ar: 'كرة سويسرية', img: 'assets/v6/eq/exercise-ball.jpg' },
    { id: 'foam-roll', ar: 'فوم رول', img: 'assets/v6/eq/foam-roll.jpg' },
    { id: 'e-z-curl-bar', ar: 'بار متعرج', img: 'assets/v6/eq/e-z-curl-bar.jpg' },
    { id: 'wall', ar: 'حيطة', img: 'assets/v6/eq/wall.jpg' },
    { id: 'pullup-bar', ar: 'عقلة', img: 'assets/v6/eq/pullup-bar.jpg' },
    { id: 'cones', ar: 'أقماع', img: 'assets/v6/eq/cones.jpg' },
    { id: 'smith-machine', ar: 'سميث', img: 'assets/v6/eq/smith-machine.jpg' },
    { id: 'bench', ar: 'بنش', img: 'assets/v6/eq/bench.jpg' },
    { id: 'mini-band', ar: 'أستك صغير', img: 'assets/v6/eq/mini-band.jpg' },
    { id: 'box', ar: 'بوكس', img: 'assets/v6/eq/box.jpg' },
    { id: 'plate', ar: 'طارة', img: 'assets/v6/eq/plate.jpg' },
    { id: 'bike', ar: 'عجلة', img: 'assets/v6/eq/bike.jpg' },
    { id: 'landmine', ar: 'لاند ماين', img: 'assets/v6/eq/landmine.jpg' },
    { id: 'ladder', ar: 'سلم رشاقة', img: 'assets/v6/eq/ladder.jpg' },
    { id: 'sled', ar: 'سلد', img: 'assets/v6/eq/sled.jpg' },
    { id: 'step', ar: 'استيب', img: 'assets/v6/eq/step.jpg' },
    { id: 'skierg', ar: 'جهاز سكي إرج', img: 'assets/v6/eq/skierg.jpg' },
    { id: 'sandbag', ar: 'ساند باج', img: 'assets/v6/eq/sandbag.jpg' },
    { id: 'rower', ar: 'جهاز تجديف', img: 'assets/v6/eq/rower.jpg' },
    { id: 'jump-rope', ar: 'حبل نط', img: 'assets/v6/eq/jump-rope.jpg' },
    { id: 'bosu', ar: 'بوسو', img: 'assets/v6/eq/bosu.jpg' },
    { id: 'weight-vest', ar: 'سترة أوزان', img: 'assets/v6/eq/weight-vest.jpg' },
    { id: 'battle-rope', ar: 'حبال باتل', img: 'assets/v6/eq/battle-rope.jpg' },
    { id: 'balance-board', ar: 'لوح اتزان', img: 'assets/v6/eq/balance-board.jpg' },
    { id: 'treadmill', ar: 'مشاية', img: 'assets/v6/eq/treadmill.jpg' },
    { id: 'suspension', ar: 'حبال تعليق', img: 'assets/v6/eq/suspension.jpg' },
    { id: 'hurdles', ar: 'حواجز', img: 'assets/v6/eq/hurdles.jpg' },
    { id: 'other', ar: 'أخرى', img: 'assets/v6/eq/other.jpg' }
  ];

  var NAV = [
    { id: 'today', ar: 'اليوم', en: 'Today', icon: 'sun' },
    { id: 'train', ar: 'تمرين', en: 'Train', icon: 'dumbbell' },
    { id: 'progress', ar: 'تقدّمي', en: 'Progress', icon: 'trend' },
    { id: 'food', ar: 'أكلي', en: 'Food', icon: 'apple' },
    { id: 'team', ar: 'فريقي', en: 'Team', icon: 'users', dot: true }
  ];

  /* ---------------- البيانات ---------------- */
  var DEFAULTS = {
    lang: 'ar',
    name: 'آدم',
    greet: 'صباح الخير',
    avatar: 'assets/v6/adam-avatar.jpg',
    /* الحلقات: التمرين (سيتات) · الوجبات · المياه */
    rings: [
      { key: 'train', ar: 'تمرين', en: 'Workout', icon: 'dumbbell', done: 3, total: 5, color: '#33e07c' },
      { key: 'food', ar: 'وجبات', en: 'Meals', icon: 'heart', done: 2, total: 4, color: '#ffb03a' },
      { key: 'water', ar: 'مياه', en: 'Water', icon: 'droplet', done: 5, total: 8, color: '#4aa8ff' }
    ],
    water: { done: 5, total: 8 },
    days: { target: 5, max: 7 },
    workout: { title: 'الصدر والكتف', minutes: 45, count: 5, img: 'assets/v6/mv-bench.jpg', done: false },
    avatarChar: 'assets/v6/char-m-card.jpg',
    complete: {
      idx: 5, total: 5,
      elapsed: '18:20', loadKg: 1880, sets: 4,
      pain: 'سجلت ألم متوسط في الكتف الأيمن، هيظهر للمدرب.',
      next: 'التمرين الجاي: تفتيح بالكابل',
      line: 'خلصت التمرين كامل. الأرقام دي اتسجلت في تقدّمك، وأي ملاحظة كتبتها هتوصل للمدرب.'
    },
    session: {
      idx: 3, total: 5,
      name: 'بنش برس بالدمبل',
      muscle: 'الصدر',
      demo: [
        { img: 'assets/v6/demo/bench-up.jpg', ar: 'فوق: مد الدراعين' },
        { img: 'assets/v6/demo/bench-down.jpg', ar: 'تحت: الدمبلين عند الصدر' }
      ],
      elapsed: '12:40',
      loadNote: 'حمل التمرين · دمبلين · 2 سيتات',
      loadKg: 920,
      sets: [{ kg: 22, reps: 10 }, { kg: 24, reps: 10 }, { kg: 24, reps: 10 }, { kg: 24, reps: 10 }],
      cur: 2,
      weight: 24, reps: 10, rest: 90,
      restOpts: [60, 90, 120]
    },
    sex: 'm',
    grid: 16,
    picked: ['chest', 'shoulders'],
    sports: [],
    tools: [],
    screen: 'home',
    nav: 'today'
  };

  var state = JSON.parse(JSON.stringify(DEFAULTS));
  var host = null;          // العنصر اللي بنرسم جواه
  var opts = { status: false };

  function L(ar, en) { return state.lang === 'en' ? en : ar; }
  function pct(a, b) { return b ? Math.max(0, Math.min(100, (a / b) * 100)) : 0; }

  /* ---------------- هيكل التطبيق ---------------- */
  function statusBar() {
    if (!opts.status) return '';
    return '<div class="v6-status"><span>9:41</span><span class="v6-sig">' +
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M2 17h3v4H2zM7.5 13h3v8h-3zM13 9h3v12h-3zM18.5 5h3v16h-3z"/></svg>' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2" y="7.5" width="17" height="9" rx="2.4"/><rect x="4" y="9.5" width="12.5" height="5" rx="1.2" fill="currentColor" stroke="none"/><path d="M21 10.5v3"/></svg>' +
      '</span></div>';
  }

  function navBar() {
    var items = NAV.map(function (n) {
      var on = state.nav === n.id;
      return '<button type="button" class="v6-nav-item' + (on ? ' on' : '') + '" data-nav="' + n.id + '">' +
        (n.dot ? '<i class="v6-dot"></i>' : '') + ico(n.icon) + '<b>' + L(n.ar, n.en) + '</b></button>';
    }).join('');
    return '<nav class="v6-nav"><div class="v6-nav-in"><i class="v6-nav-glow"></i>' + items + '</div></nav>';
  }

  function placeGlow(root) {
    var bar = root.querySelector('.v6-nav-in'); if (!bar) return;
    var on = bar.querySelector('.v6-nav-item.on'); var glow = bar.querySelector('.v6-nav-glow');
    if (!on || !glow) return;
    var r = on.getBoundingClientRect(), br = bar.getBoundingClientRect();
    glow.style.left = (r.left - br.left + r.width / 2 - 43) + 'px';
  }

  /* ---------------- شاشة اليوم ---------------- */
  function donut() {
    var r = state.rings;
    var cx = 60, radii = [50, 38.5, 27], w = 10;
    var rings = radii.map(function (rad, i) {
      var it = r[i] || { done: 0, total: 1, color: '#33e07c' };
      var C = 2 * Math.PI * rad;
      var p = pct(it.done, it.total);
      var len = Math.max(0.02, (p / 100) * C * 0.985);
      return '<circle cx="' + cx + '" cy="' + cx + '" r="' + rad + '" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="' + w + '"/>' +
        '<circle cx="' + cx + '" cy="' + cx + '" r="' + rad + '" fill="none" stroke="' + it.color + '" stroke-width="' + w + '"' +
        ' stroke-linecap="round" stroke-dasharray="' + len.toFixed(1) + ' ' + C.toFixed(1) + '"' +
        ' style="filter:drop-shadow(0 0 6px ' + it.color + '66)"/>';
    }).join('');
    var dsum = 0, tsum = 0;
    r.forEach(function (it) { dsum += (it.done || 0); tsum += (it.total || 0); });
    var dayPct = tsum ? Math.round((dsum / tsum) * 100) : 0;
    return '<div class="v6-donut"><svg viewBox="0 0 120 120">' + rings + '</svg>' +
      '<div class="v6-dn"><b>' + dayPct + '%</b><i>' + L('إنجاز اليوم', 'Day progress') + '</i></div></div>';
  }

  function cupsHtml() {
    var w = state.water, out = '';
    var shape = 'M2.8 3.2h20.4l-2.3 27.3a2.2 2.2 0 0 1-2.2 2H7.3a2.2 2.2 0 0 1-2.2-2z';
    for (var i = 0; i < w.total; i++) {
      var on = i < w.done;
      out += '<button type="button" class="v6-cup' + (on ? ' on' : '') + '" data-cup="' + (i + 1) + '" aria-label="' + (i + 1) + '">' +
        '<svg viewBox="0 0 26 34" preserveAspectRatio="none">' +
        '<defs><linearGradient id="v6wg' + i + '" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#9ce4ff"/><stop offset="1" stop-color="#3f9ee6"/></linearGradient>' +
        '<clipPath id="v6cc' + i + '"><path d="' + shape + '"/></clipPath></defs>' +
        '<path class="v6-cup-stroke" d="' + shape + '" fill="none" stroke="rgba(150,196,216,.40)" stroke-width="1.4" vector-effect="non-scaling-stroke"/>' +
        '<g clip-path="url(#v6cc' + i + ')"><g class="v6-fill" style="transform:translateY(' + (on ? '0' : '38px') + ')">' +
        '<rect x="0" y="0" width="26" height="34" fill="url(#v6wg' + i + ')"/></g></g>' +
        '</svg></button>';
    }
    return out;
  }

  function daysHtml() {
    var out = '';
    for (var n = state.days.max; n >= 1; n--) {
      out += '<button type="button" class="v6-day' + (n === state.days.target ? ' on' : '') + '" data-day="' + n + '">' +
        '<span>' + ico('dumbbell') + '</span><b>' + n + '</b></button>';
    }
    return out;
  }

  function screenHome() {
    var w = state.water;
    var goals = state.rings.map(function (g) {
      var left = Math.max(0, g.total - g.done);
      return '<li class="' + (left === 0 ? 'is-done' : '') + '">' + ico(g.icon) +
        '<span class="v6-gl">' + L(g.ar, g.en) + '</span>' +
        '<em class="v6-gv">' + (left === 0 ? L('خلص', 'Done') : L('باقي ', '') + left + L('', ' left')) + '</em></li>';
    }).join('');
    var t = state.workout;
    return '<div class="v6-hello">' +
        '<div class="v6-avatar"><img src="' + state.avatar + '" alt=""></div>' +
        '<div class="v6-hi"><small>' + L(state.greet, 'Good morning') + '</small><h1>' +
        L('يلا نبدأ يومك يا ' + state.name, "Let's start your day, " + state.name) + '</h1></div>' +
      '</div>' +

      '<section class="v6-card v6-rings">' +
        '<div class="v6-card-h"><b>' + L('اليوم', 'Today') + '</b><span class="v6-tag">' + L('أرقام تجريبية', 'Sample numbers') + '</span></div>' +
        '<div class="v6-rings-body">' + donut() + '<ul class="v6-goals">' + goals + '</ul></div>' +
      '</section>' +

      '<section class="v6-card">' +
        '<div class="v6-card-h"><b>' + ico('droplet') + ' ' + L('مياه', 'Water') + '</b>' +
          '<span class="v6-metric"><b>' + w.done + '</b> ' + L('من ' + w.total + ' كوب', 'of ' + w.total + ' cups') + '</span></div>' +
        '<div class="v6-cups">' + cupsHtml() + '</div>' +
        '<p class="v6-hint">' + L('اضغط على الكوباية اللي شربتها', 'Tap the cup you just drank') + '</p>' +
      '</section>' +

      '<section class="v6-card">' +
        '<div class="v6-card-h"><b>' + ico('calendar') + ' ' + L('كام يوم تمرن؟', 'How many days do you train?') + '</b>' +
          '<span class="v6-metric">' + L(state.days.target + ' أيام في الأسبوع', state.days.target + ' days a week') + '</span></div>' +
        '<div class="v6-days">' + daysHtml() + '</div>' +
        '<p class="v6-hint">' + L('اضغط على عدد الأيام اللي تناسبك (تفضيل، مش سجل)', 'Tap the number of days that suits you (a preference, not a log)') + '</p>' +
      '</section>' +

      '<section class="v6-card v6-today">' +
        '<button type="button" class="v6-btn-go" data-start="1">' + L('ابدأ', 'Start') + ico('play') + '</button>' +
        '<img class="v6-thumb" src="' + t.img + '" alt="">' +
        '<div class="v6-tt"><b>' + t.title + '</b><small>' + L(t.minutes + ' د · ' + t.count + ' تمرين', t.minutes + ' min · ' + t.count + ' exercises') + '</small></div>' +
      '</section>';
  }

  /* ---------------- شاشة العضلة ---------------- */
  function steps(active) {
    var s = [['muscle', L('عضلة', 'Muscle'), 'muscle'], ['sport', L('رياضة', 'Sport'), 'sport'], ['tools', L('أدوات', 'Equipment'), 'tools']];
    return '<div class="v6-steps">' + s.map(function (x, i) {
      var cls = x[0] === active ? ' on' : (i < ['muscle', 'sport', 'tools'].indexOf(active) ? ' done' : '');
      return '<div class="' + cls + '">' + ico(x[2]) + x[1] + '</div>';
    }).join('') + '</div>';
  }

  function screenMuscle() {
    var sex = state.sex;
    var list = MUSCLES.filter(function (m) { return state.grid === 18 || !m.extra; });
    var tiles = list.map(function (m) {
      var on = state.picked.indexOf(m.id) !== -1;
      return '<button type="button" class="v6-tile' + (on ? ' on' : '') + '" data-mu="' + m.id + '" aria-pressed="' + on + '">' +
        '<img src="assets/v6/mu/' + sex + '-' + m.id + '.jpg" alt="' + L(m.ar, m.en) + '" loading="lazy">' +
        '<span class="v6-lbl">' + L(m.ar, m.en) + '</span>' +
        '<span class="v6-chk">' + ico('check') + '</span></button>';
    }).join('');
    return '<div class="v6-head">' +
        '<div class="v6-hl"><small>' + L('اضغط على اللي يناسبك', 'Tap what fits you') + '</small>' +
        '<h1>' + L('اختار العضلة', 'Pick the muscle') + '</h1></div>' +
        '<span class="v6-count"><b>' + state.picked.length + '</b> ' + L('مختارة', 'picked') + '</span>' +
      '</div>' +
      steps('muscle') +
      '<div class="v6-sex">' +
        '<button type="button" class="' + (sex === 'm' ? 'on' : '') + '" data-sex="m">' + L('ذكر', 'Male') + '</button>' +
        '<button type="button" class="' + (sex === 'f' ? 'on' : '') + '" data-sex="f">' + L('أنثى', 'Female') + '</button>' +
      '</div>' +
      '<p class="v6-note">' + L('الاختيار للشكل بس، العضلات نفسها للجنسين.', 'The choice is only for the figure — the muscles are the same for both.') + '</p>' +
      '<div class="v6-grid">' + tiles + '</div>' +
      '<div class="v6-cta"><button type="button" class="v6-btn-next" data-next="sport"' +
        (state.picked.length ? '' : ' disabled') + '>' + L('التالي: الرياضة', 'Next: sport') + ico('chev') + '</button></div>';
  }

  function screenSoon(what) {
    return '<div class="v6-head"><div class="v6-hl"><small>' + L('خطوة', 'Step') + '</small><h1>' + what + '</h1></div>' +
      '<button type="button" class="v6-back" data-back="1">' + ico('chev') + '</button></div>' +
      steps(what === L('الرياضة', 'Sport') ? 'sport' : 'tools') +
      '<div class="v6-soon"><b>' + L('الشاشة دي في الدور الجاي', 'This screen is next in line') + '</b>' +
      '<span>' + L('بنبنيها بنفس الشكل بعد ما تشوف العضلة والرئيسية.', 'We build it in the same style once you have seen the home and muscle screens.') + '</span></div>';
  }

  /* ---------------- اختيار الرياضة / الأدوات ---------------- */
  function screenPick(kind) {
    var isSport = kind === 'sport';
    var list = isSport ? SPORTS : TOOLS;
    var picked = isSport ? state.sports : state.tools;
    var tiles = list.map(function (t) {
      var on = picked.indexOf(t.id) !== -1;
      return '<button type="button" class="v6-tile' + (on ? ' on' : '') + '" data-' + (isSport ? 'sp' : 'eq') + '="' + t.id + '" aria-pressed="' + on + '">' +
        '<img src="' + t.img + '" alt="' + t.ar + '" loading="lazy">' +
        '<span class="v6-lbl">' + t.ar + '</span>' +
        '<span class="v6-chk">' + ico('check') + '</span></button>';
    }).join('');
    var next = isSport ? 'tools' : 'workout';
    return '<div class="v6-head">' +
        '<div class="v6-hl"><small>' + L('اضغط على اللي يناسبك', 'Tap what fits you') + '</small>' +
        '<h1>' + (isSport ? L('اختار الرياضة', 'Pick the sport') : L('اختار الأدوات', 'Pick the equipment')) + '</h1></div>' +
        '<span class="v6-count"><b>' + picked.length + '</b> ' + L('مختارة', 'picked') + '</span>' +
      '</div>' +
      steps(kind) +
      '<div class="v6-grid">' + tiles + '</div>' +
      '<div class="v6-cta"><button type="button" class="v6-btn-next" data-next="' + next + '"' + (picked.length ? '' : ' disabled') + '>' +
        (isSport ? L('التالي: الأدوات', 'Next: equipment') : L('ابدأ التمرين', 'Start workout')) + ico('chev') + '</button></div>';
  }

  /* ---------------- تسجيل التمرين ---------------- */
  function stepper(kind, value, unit, label, sub, icon) {
    return '<div class="v6-step">' +
        '<div class="v6-stp-l">' + ico(icon) + '<span>' + label + '<em>' + sub + '</em></span></div>' +
        '<div class="v6-stp-c">' +
          '<button type="button" data-' + kind + '="1" aria-label="' + L('زود', 'Increase') + '">+</button>' +
          '<b>' + value + '<i>' + unit + '</i></b>' +
          '<button type="button" data-' + kind + '="-1" aria-label="' + L('قلل', 'Decrease') + '">−</button>' +
        '</div></div>';
  }

  function screenWorkout() {
    var s = state.session;
    var demo = s.demo.map(function (d, i) {
      return '<figure><img src="' + d.img + '" alt="' + d.ar + '">' +
        (i === 0 ? '<span class="v6-mu">' + s.muscle + '</span>' : '') +
        '<figcaption>' + d.ar + '</figcaption></figure>';
    }).join('');
    var chips = s.sets.map(function (x, i) {
      var cls = i < s.cur ? 'done' : (i === s.cur ? 'now' : 'todo');
      var kg = i === s.cur ? s.weight : x.kg;
      var rp = i === s.cur ? s.reps : x.reps;
      return '<button type="button" class="v6-setchip ' + cls + '" data-set="' + i + '">' +
        '<b dir="ltr">' + kg + '×' + rp + '</b><span>' + L('السيت ' + (i + 1), 'Set ' + (i + 1)) + '</span></button>';
    }).join('');
    var rest = s.restOpts.map(function (r) {
      return '<button type="button" class="' + (r === s.rest ? 'on' : '') + '" data-rest="' + r + '">' +
        ico('clock') + r + '</button>';
    }).join('');
    return '<div class="v6-wh">' +
        '<button type="button" class="v6-fin" data-next="complete">' + L('خلّص التمرين', 'Finish') + ico('check') + '</button>' +
        '<div class="v6-wh-t"><small>' + L('التمرين ' + s.idx + ' من ' + s.total, 'Exercise ' + s.idx + ' of ' + s.total) + '</small>' +
          '<h1>' + s.name + '</h1></div>' +
        '<button type="button" class="v6-icbtn" data-back="tools" aria-label="' + L('رجوع', 'Back') + '">' + ico('chevR') + '</button>' +
      '</div>' +
      '<div class="v6-wbody">' +
      '<div class="v6-demo">' + demo + '</div>' +
      '<div class="v6-wstats">' +
        '<div><span>' + L('وقت التمرين', 'Exercise time') + '</span><b>' + s.elapsed + '</b></div>' +
        '<div class="l"><span>' + s.loadNote + '</span><b>' + s.loadKg + '<i>' + L('كجم', 'kg') + '</i></b></div>' +
      '</div>' +
      '<div class="v6-setchips">' + chips + '</div>' +
      stepper('w', s.weight, L('كجم', 'kg'), L('الوزن', 'Weight'), L('للدمبل الواحد', 'per dumbbell'), 'dumbbell') +
      stepper('r', s.reps, L('مرة', 'reps'), L('التكرار', 'Reps'), '', 'refresh') +
      '<div class="v6-rest"><div class="v6-rest-l">' + ico('clock') + L('الراحة', 'Rest') + '</div>' +
        '<div class="v6-rest-o">' + rest + '</div></div>' +
      '<div class="v6-log"><h4>' + L('السيتات اللي خلصتها', 'Sets done') +
        '<em>' + L('من ' + s.sets.length, 'of ' + s.sets.length) + '</em></h4>' +
        (s.cur > 0 ? '<ul>' + s.sets.slice(0, s.cur).map(function (x, i) {
          return '<li><b>' + L('السيت ' + (i + 1), 'Set ' + (i + 1)) + '</b>' +
            '<span class="v6-log-k" dir="ltr">' + x.kg + ' ' + L('كجم', 'kg') + ' × ' + x.reps + ' ' + L('مرة', 'reps') + '</span>' +
            ico('check') + '</li>';
        }).join('') + '</ul>'
        : '<p>' + L('لسه مفيش سيت مسجل. اضغط تم السيت بعد أول سيت.', 'No sets logged yet.') + '</p>') +
      '</div>' +
      '</div>' +
      '<div class="v6-cta"><div class="v6-cta-row">' +
        '<button type="button" class="v6-btn-next" data-setdone="1">' + L('تم السيت', 'Set done') + ico('check') + '</button>' +
        '<button type="button" class="v6-btn-pain" data-pain="1">' + L('ألم؟', 'Pain?') + ico('warn') + '</button>' +
      '</div></div>';
  }

  function screenComplete() {
    var s = state.session, c = state.complete;
    var demo = '<figure><img src="' + s.demo[0].img + '" alt="">' +
        '<span class="v6-mu">' + s.muscle + '</span>' +
        '<figcaption class="v6-exname">' + s.name + '</figcaption></figure>' +
      '<figure><img src="' + s.demo[1].img + '" alt=""></figure>';
    var chips = s.sets.map(function (x, i) {
      return '<button type="button" class="v6-setchip done" data-set="' + i + '">' +
        '<b dir="ltr">' + x.kg + '×' + x.reps + '</b><span>' + L('السيت ' + (i + 1), 'Set ' + (i + 1)) + '</span></button>';
    }).join('');
    var last = c.idx >= c.total;
    return '<div class="v6-cmp-body">' +
      '<div class="v6-cmp-h"><div>' +
        '<small>' + L('التمرين ' + c.idx + ' من ' + c.total, 'Exercise ' + c.idx + ' of ' + c.total) + '</small>' +
        '<h1>' + ico('check') + L('خلّصت التمرين', 'Exercise complete') + '</h1></div>' +
        '<span class="v6-count">' + L('أرقام تجريبية', 'Sample numbers') + '</span></div>' +
      '<div class="v6-demo">' + demo + '</div>' +
      '<div class="v6-wstats3">' +
        '<div><span>' + L('الوقت', 'Time') + '</span><b>' + c.elapsed + '</b></div>' +
        '<div><span>' + L('الحمل (كجم)', 'Load (kg)') + '</span><b>' + c.loadKg + '</b></div>' +
        '<div><span>' + L('السيتات', 'Sets') + '</span><b>' + c.sets + '</b></div>' +
      '</div>' +
      '<div class="v6-setchips">' + chips + '</div>' +
      (c.pain ? '<div class="v6-warn">' + ico('warn') + '<span>' + c.pain + '</span></div>' : '') +
      '<div class="v6-coach"><img src="' + state.avatarChar + '" alt="">' +
        '<div class="v6-coach-t"><small>ADAM</small><p>' + c.line + '</p></div></div>' +
      '<div class="v6-cta"><div class="v6-cta-row">' +
        '<button type="button" class="v6-btn-next" data-next="home">' +
          (last ? L('خلصت التمرين كله', 'Whole workout done') : c.next) + ico('chev') + '</button>' +
      '</div></div>' +
      '</div>';
  }

  /* ---------------- الرسم ---------------- */
  function render() {
    if (!host) return;
    var body = '';
    if (state.screen === 'home') body = screenHome();
    else if (state.screen === 'muscle') body = screenMuscle();
    else if (state.screen === 'sport') body = screenPick('sport');
    else if (state.screen === 'tools') body = screenPick('tools');
    else if (state.screen === 'workout') body = screenWorkout();
    else if (state.screen === 'complete') body = screenComplete();
    host.className = 'v6-app';
    host.setAttribute('dir', state.lang === 'ar' ? 'rtl' : 'ltr');
    host.innerHTML = statusBar() + '<div class="v6-body">' + body + '</div>' + navBar();
    wire();
    placeGlow(host);
    window.requestAnimationFrame(function () { placeGlow(host); });
  }

  function wire() {
    var q = function (s) { return Array.prototype.slice.call(host.querySelectorAll(s)); };
    q('[data-cup]').forEach(function (b) {
      b.addEventListener('click', function () {
        var n = Number(b.dataset.cup);
        state.water.done = (state.water.done === n) ? n - 1 : n;
        var wr = state.rings.filter(function (r) { return r.key === 'water'; })[0];
        if (wr) wr.done = state.water.done;
        render();
      });
    });
    q('[data-day]').forEach(function (b) {
      b.addEventListener('click', function () { state.days.target = Number(b.dataset.day); render(); });
    });
    q('[data-sex]').forEach(function (b) {
      b.addEventListener('click', function () { state.sex = b.dataset.sex; render(); });
    });
    q('[data-mu]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.dataset.mu, i = state.picked.indexOf(id);
        if (i === -1) state.picked.push(id); else state.picked.splice(i, 1);
        render();
      });
    });
    q('[data-sp]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.dataset.sp, i = state.sports.indexOf(id);
        if (i === -1) state.sports.push(id); else state.sports.splice(i, 1);
        render();
      });
    });
    q('[data-eq]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.dataset.eq, i = state.tools.indexOf(id);
        if (i === -1) state.tools.push(id); else state.tools.splice(i, 1);
        render();
      });
    });
    q('[data-w]').forEach(function (b) {
      b.addEventListener('click', function () {
        var d = Number(b.dataset.w);
        state.session.weight = Math.max(0, state.session.weight + d * 2);
        render();
      });
    });
    q('[data-r]').forEach(function (b) {
      b.addEventListener('click', function () {
        var d = Number(b.dataset.r);
        state.session.reps = Math.max(1, state.session.reps + d);
        render();
      });
    });
    q('[data-rest]').forEach(function (b) {
      b.addEventListener('click', function () { state.session.rest = Number(b.dataset.rest); render(); });
    });
    q('[data-set]').forEach(function (b) {
      b.addEventListener('click', function () { state.session.cur = Number(b.dataset.set); render(); });
    });
    q('[data-setdone]').forEach(function (b) {
      b.addEventListener('click', function () {
        var s = state.session;
        s.sets[s.cur] = { kg: s.weight, reps: s.reps };
        if (s.cur < s.sets.length - 1) s.cur += 1;
        render();
      });
    });
    q('[data-next]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.disabled) return;
        state.screen = b.dataset.next; state.nav = 'train'; render();
        if (typeof opts.onNext === 'function') opts.onNext(state.picked.slice(), state.sex);
      });
    });
    q('[data-back]').forEach(function (b) {
      b.addEventListener('click', function () {
        var t = b.dataset.back;
        state.screen = (t === 'sport') ? 'sport' : (t === 'tools' ? 'tools' : 'muscle');
        render();
      });
    });
    q('[data-start]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.screen = 'muscle'; state.nav = 'train'; render();
        if (typeof opts.onStart === 'function') opts.onStart();
      });
    });
    q('[data-nav]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.dataset.nav;
        if (typeof opts.onNav === 'function' && opts.onNav(id) === false) return;
        if (id === 'train') { state.screen = 'muscle'; }
        else if (id === 'today') { state.screen = 'home'; }
        else { state.screen = 'home'; }
        state.nav = id; render();
      });
    });
  }

  /* ---------------- الواجهة العامة ---------------- */
  var API = {
    mount: function (el, o) {
      host = el; opts = Object.assign({ status: false }, o || {});
      if (opts.data) Object.assign(state, opts.data);
      if (opts.screen) state.screen = opts.screen;
      if (opts.nav) state.nav = opts.nav;
      if (opts.grid) state.grid = opts.grid;
      render();
      return API;
    },
    setData: function (d) { Object.assign(state, d || {}); render(); return API; },
    setGrid: function (n) { state.grid = n === 18 ? 18 : 16; render(); return API; },
    go: function (screen, nav) { state.screen = screen; if (nav) state.nav = nav; render(); return API; },
    get state() { return state; },
    MUSCLES: MUSCLES
  };
  window.AdamV6 = API;
})();
