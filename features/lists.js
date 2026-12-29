/*
 * قوايم ثابتة: الرياضات والأدوات والأكواد والشارات.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js ومابتلمسش الصفحة ولا الداتابيز.
 */

import { greenHex } from './green.js?v=1';

export const BODY_PARTS = {
  '':          { ar: '— اختر المنطقة —', en: '— Choose area —' },
  'shoulder':  { ar: 'الكتف',        en: 'Shoulder' },
  'neck':      { ar: 'الرقبة',       en: 'Neck' },
  'back':      { ar: 'الظهر',        en: 'Back' },
  'lower_back':{ ar: 'أسفل الظهر',   en: 'Lower back' },
  'elbow':     { ar: 'الكوع',        en: 'Elbow' },
  'wrist':     { ar: 'الرسغ',        en: 'Wrist' },
  'hip':       { ar: 'الورك',        en: 'Hip' },
  'knee':      { ar: 'الركبة',       en: 'Knee' },
  'ankle':     { ar: 'الكاحل',       en: 'Ankle' },
  'foot':      { ar: 'القدم',        en: 'Foot' },
  'other':     { ar: 'أخرى',         en: 'Other' }
};

/* أسماء قصيرة للمربعات — العناوين الأصلية طويلة على مربع */
export const ADMIN_TAB_SHORT = {
  daily_report_title:        'adm_tab_report',
  payment_settings_title:    'adm_tab_payment',
  welcome_mail_title:        'adm_tab_welcome',
  public_stats_title:        'adm_tab_stats',
  admin_plans_title:         'adm_tab_plans',
  admin_provider_plans_title:'adm_tab_provider_plans',
  admin_payments_title:      'adm_tab_payments',
  chat_reports_title:        'adm_tab_reports',
  admin_complaints_title:    'adm_tab_complaints',
  store_admin_title:         'adm_tab_store',
  store_orders_title:        'adm_tab_orders',
  stories_admin_title:       'adm_tab_stories',
  social_admin_title:        'adm_tab_social',
  chal_admin_title:          'adm_tab_chal',
  rewards_admin_title:       'adm_tab_rewards',
  admin_leads_title:         'adm_tab_leads',
  admin_provider_apps_title: 'adm_tab_apps',
  admin_access_title:        'adm_tab_access',
  tips_admin_title:          'adm_tab_tips'
};

export const COACH_TILES = [
  { key: 'clients',   icon: 'clients',   labelKey: 'tile_clients',   scroll: 'clients-list' },
  { key: 'classes',   icon: 'classes',   labelKey: 'classes_title',  action: 'openClasses' },
  { key: 'library',   icon: 'medlib',    labelKey: 'library_title',  action: 'openLibrary' },
  { key: 'adherence', icon: 'progress',  labelKey: 'open_adherence_btn',        btn: 'open-adherence-btn',  badge: 'adherence-badge' },
  { key: 'chats',     icon: 'chat',      labelKey: 'open_chat_inbox_btn',       btn: 'open-chat-inbox-btn' },
  { key: 'squads',    icon: 'team',      labelKey: 'sq_title',                  btn: 'open-squads-btn' },
  { key: 'board',     icon: 'training',  labelKey: 'tile_board',                action: 'openBoard' },
  { key: 'hub',       icon: 'medlib',    labelKey: 'hub_title',                 btn: 'open-hub-btn',        badge: 'hub-badge' },
  { key: 'clearance', icon: 'shield',    labelKey: 'open_clearance_btn',        btn: 'open-clearance-btn',  badge: 'clearance-badge' },
  { key: 'bookings',  icon: 'classes',   labelKey: 'open_bookings_btn',         btn: 'open-bookings-btn' },
  { key: 'myprofile', icon: 'profile',   labelKey: 'open_my_profile_btn',       btn: 'open-my-profile-btn' },
  { key: 'mysub',     icon: 'card',      labelKey: 'open_provider_subscription_btn', btn: 'open-provider-subscription-btn' },
  { key: 'admin',     icon: 'gear',      labelKey: 'open_admin_btn',            btn: 'open-admin-panel-btn', badge: 'admin-leads-badge' },
  { key: 'brand',     icon: 'profile',   labelKey: 'tile_brand',                action: 'openBrand' },
  { key: 'dirreq',    icon: 'medlib',    labelKey: 'tile_dirreq',               action: 'openDirReq' },
  { key: 'diradm',    icon: 'gear',      labelKey: 'tile_diradm',               adminOnly: true, action: 'openDirAdm' },
  { key: 'brandadm',  icon: 'gear',      labelKey: 'tile_brand_admin',          adminOnly: true, action: 'openBrandAdmin' },
  { key: 'feedback',  icon: 'chat',      labelKey: 'tile_feedback',             action: 'openFeedback' },
  { key: 'previewcoach', icon: 'team',   labelKey: 'tile_preview_coach',        adminOnly: true, action: 'startCoachPreview' },
  { key: 'personal',  icon: 'profile',   labelKey: 'tile_personal',             action: 'startPersonalClient' },
  { key: 'preview',   icon: 'profile',   labelKey: 'tile_preview',              action: 'startClientPreview' }
];

/*
 * أسماء بديلة عشان التمرين ياخد صورته من المكتبة الكبيرة.
 * المفتاح = الاسم الإنجليزي عندنا، القيمة = اسمه في المكتبة الكبيرة.
 * التمارين اللي مش موجودة أصلًا هناك (زي Bird Dog و Wall Sit و
 * Hollow Body Hold) سايبينها من غير بديل — أحسن ما نحطّ لها صورة
 * لحركة تانية تغلّط المدرب أو العميل.
 */
export const EXERCISE_IMAGE_ALIASES = {
  'Overhead Barbell Press': ['Standing Military Press', 'Seated Barbell Military Press'],
  'Barbell Back Squat': ['Barbell Squat', 'Barbell Full Squat'],
  'Bulgarian Split Squat': ['Split Squat with Dumbbells', 'Split Squats'],
  'Cable Woodchopper': ['Standing Cable Wood Chop'],
  'Ab Wheel Rollout': ['Barbell Ab Rollout - On Knees', 'Barbell Ab Rollout'],
  'Rowing Machine': ['Rowing, Stationary'],
  'Stair Climber': ['Stairmaster'],
  'Cross-Body Shoulder Stretch': ['Shoulder Stretch'],
  'Cat-Cow': ['Cat Stretch'],
  "Farmer's Carry": ["Farmer's Walk"],
  'Cable Pull-Through': ['Pull Through'],
  'Band Lateral Walk': ['Monster Walk'],
  'Seated Machine Shoulder Press': ['Machine Shoulder (Military) Press'],
  'Standing Machine Calf Raise': ['Smith Machine Calf Raise', 'Rocking Standing Calf Raise'],
  'Battle Ropes': ['Battling Ropes'],
  'Nordic Hamstring Curl': ['Natural Glute Ham Raise', 'Glute Ham Raise'],
  'Copenhagen Plank': ['Side Bridge'],
  'Interval Running': ['Running, Treadmill'],
  'Sprint Intervals': ['Wind Sprints'],
  'Shuttle Run': ['Single-Cone Sprint Drill'],
  'Adductor Stretch': ['Adductor/Groin', 'Adductor']
};

export const APPBAR_ITEMS = [
  { mode: 'home',      icon: 'home',      labelKey: 'nav_home' },
  { mode: 'training',  icon: 'training',  labelKey: 'tab_training' },
  { mode: 'nutrition', icon: 'nutrition', labelKey: 'tab_nutrition' },
  { mode: 'rehab',     icon: 'rehab',     labelKey: 'tab_rehab' },
  { mode: 'physio',    icon: 'physio',    labelKey: 'tab_physio' },
  /* «تقدّمي» من تصميم v6: بيفتح شاشة المتابعة الموجودة (قياسات وصور وتقارير) */
  { mode: 'progress',  icon: 'progress',  labelKey: 'nav_progress_tab' }
];

export const CLIENT_TILES = [
  { key: 'profile',  icon: 'profile',  labelKey: 'nav_profile',   btn: 'open-client-profile-btn' },
  { key: 'store',    icon: 'store',    labelKey: 'tab_store',     mode: 'store' },
  { key: 'consult',  icon: 'consult',  labelKey: 'tab_consult',   mode: 'consult', badge: 'ctab-consult-badge' },
  { key: 'chat',     icon: 'chat',     labelKey: 'nav_chat',      btn: 'open-chat-btn' },
  { key: 'activity', icon: 'activity', labelKey: 'tab_activity',  mode: 'activity' },
  { key: 'classes',  icon: 'classes',  labelKey: 'tab_classes',   mode: 'classes' },
  { key: 'progress', icon: 'progress', labelKey: 'nav_progress',  btn: 'open-progress-btn' },
  { key: 'team',     icon: 'team',     labelKey: 'nav_team',      btn: 'view-team-btn' },
  { key: 'injury',   icon: 'injury',   labelKey: 'nav_injury',    btn: 'report-injury-btn' },
  { key: 'complaints', icon: 'shield',  labelKey: 'nav_complaints', btn: 'open-complaints-btn' },
  { key: 'medlib',   icon: 'medlib',   labelKey: 'nav_medlib',    btn: 'open-medlib-btn' },
  { key: 'calc',     icon: 'calc',     labelKey: 'nav_calc',      btn: 'open-calc-btn' },
  { key: 'sub',      icon: 'card',     labelKey: 'nav_sub',       btn: 'open-subscription-btn' }
];

/* alias صريح للـ١١ id الميت اللي في البرامج (٦١ إشارة) — id قديم → id موجود
   في الكتالوج الموحّد، متأكد بالاسم الإنجليزي لكل واحد. */
export const TEMPLATE_LIB_ALIAS = {
  ad_a_skip: 'dr_trk_a_skip',
  ad_b_skip: 'dr_trk_b_skip',
  ad_strides: 'dr_trk_stride',
  ad_butt_kicks: 'dr_trk_butt_kicks',
  ad_hill_sprint: 'dr_trk_hill_sprint',
  ad_wicket_run: 'dr_trk_wicket_run',
  dr_burpee: 'ex_burpees',
  dr_shuttle_run: 'ex_shuttle_run',
  dr_box_jump: 'ex_box_jump',
  dr_kb_swing: 'ex_kettlebell_swing',
  dr_battle_ropes: 'ex_battle_ropes'
};

export const SQ_TEST_TEMPLATES = [
  { name: { ar: 'عدو 30 متر', en: '30 m sprint' }, unit: 's', better: 'low', min: 3.6, max: 5.6 },
  { name: { ar: 'عدو 60 متر', en: '60 m sprint' }, unit: 's', better: 'low', min: 6.8, max: 9.5 },
  { name: { ar: 'عدو 400 متر', en: '400 m run' }, unit: 's', better: 'low', min: 48, max: 85 },
  { name: { ar: 'جري كوبر 12 دقيقة', en: 'Cooper 12-min run' }, unit: 'm', better: 'high', min: 1600, max: 3200 },
  { name: { ar: 'الوثب العريض من الثبات', en: 'Standing long jump' }, unit: 'cm', better: 'high', min: 150, max: 300 },
  { name: { ar: 'الوثب العمودي', en: 'Vertical jump' }, unit: 'cm', better: 'high', min: 25, max: 75 },
  { name: { ar: 'ضغط (دقيقة)', en: 'Push-ups (1 min)' }, unit: 'reps', better: 'high', min: 10, max: 70 },
  { name: { ar: 'بطن (دقيقة)', en: 'Sit-ups (1 min)' }, unit: 'reps', better: 'high', min: 15, max: 60 },
  { name: { ar: 'بلانك', en: 'Plank' }, unit: 's', better: 'high', min: 30, max: 240 },
  { name: { ar: 'سكوات 1RM', en: 'Back squat 1RM' }, unit: 'kg', better: 'high', min: 40, max: 220 },
  { name: { ar: 'اختبار بيب (مستوى)', en: 'Beep test (level)' }, unit: 'lvl', better: 'high', min: 4, max: 14 },
  { name: { ar: 'ظهر الاستطالة (Sit & reach)', en: 'Sit & reach' }, unit: 'cm', better: 'high', min: -5, max: 35 }
];

export const BW_MUSCLES = [
  { id: 'chest', ar: 'الصدر', en: 'Chest', lib: ['chest'] },
  { id: 'shoulders', ar: 'الكتف', en: 'Shoulders', lib: ['shoulders'] },
  { id: 'biceps', ar: 'البايسبس', en: 'Biceps', lib: ['biceps'] },
  { id: 'triceps', ar: 'الترايسبس', en: 'Triceps', lib: ['triceps'] },
  { id: 'forearms', ar: 'الساعد', en: 'Forearms', lib: ['forearms'] },
  { id: 'abdominals', ar: 'البطن', en: 'Abs', lib: ['abdominals'] },
  { id: 'obliques', ar: 'عضلات الجانبين', en: 'Obliques', lib: ['abdominals'] },
  { id: 'neck', ar: 'الرقبة', en: 'Neck', lib: ['neck'] },
  { id: 'lats', ar: 'اللاتس', en: 'Lats', lib: ['lats'] },
  { id: 'traps', ar: 'الترابيس', en: 'Traps', lib: ['traps'] },
  { id: 'middleback', ar: 'منتصف الظهر', en: 'Mid back', lib: ['middle back'] },
  { id: 'lowerback', ar: 'أسفل الظهر', en: 'Lower back', lib: ['lower back'] },
  { id: 'glutes', ar: 'الأرداف', en: 'Glutes', lib: ['glutes', 'abductors'] },
  { id: 'quadriceps', ar: 'الفخذ الأمامي', en: 'Front thigh', lib: ['quadriceps'] },
  { id: 'hamstrings', ar: 'الفخذ الخلفي', en: 'Back thigh', lib: ['hamstrings'] },
  { id: 'adductors', ar: 'الفخذ الداخلي', en: 'Inner thigh', lib: ['adductors'] },
  { id: 'calves', ar: 'ربلة الساق', en: 'Calves', lib: ['calves'] },
  { id: 'tibialis', ar: 'مقدمة الساق', en: 'Front shin', lib: ['calves'] }
];

/* الرياضة بتدّي أولوية لتمارين المكتبة اللي عليها نفس الوسم */
export const BW_SPORTS = [
  ['general', 'لياقة عامة', 'General fitness', ''],
  ['running', 'الجري', 'Running', 'running'],
  ['trail_running', 'الجري في الطرق الوعرة', 'Trail running', 'running'],
  ['marathon', 'الماراثون', 'Marathon', 'running'],
  ['sprint', 'العدو السريع', 'Sprinting', 'running'],
  ['walking', 'المشي', 'Walking', 'low_impact'],
  ['cycling', 'الدراجات', 'Cycling', 'running'],
  ['triathlon', 'الترايثلون', 'Triathlon', 'running'],
  ['swimming', 'السباحة', 'Swimming', 'swimming'],
  ['rowing', 'التجديف', 'Rowing', 'swimming'],
  ['football', 'كرة القدم', 'Football', 'football'],
  ['futsal', 'كرة القدم الخماسية', 'Futsal', 'football'],
  ['basketball', 'كرة السلة', 'Basketball', 'football'],
  ['handball', 'كرة اليد', 'Handball', 'football'],
  ['volleyball', 'الكرة الطائرة', 'Volleyball', 'explosive'],
  ['rugby', 'الرجبي', 'Rugby', 'football'],
  ['hockey', 'الهوكي', 'Hockey', 'football'],
  ['tennis', 'التنس', 'Tennis', 'racket'],
  ['padel', 'البادل', 'Padel', 'racket'],
  ['squash', 'الإسكواش', 'Squash', 'racket'],
  ['badminton', 'الريشة الطائرة', 'Badminton', 'racket'],
  ['table_tennis', 'تنس الطاولة', 'Table tennis', 'racket'],
  ['boxing', 'الملاكمة', 'Boxing', 'combat'],
  ['kickboxing', 'الكيك بوكسينج', 'Kickboxing', 'combat'],
  ['mma', 'الفنون القتالية المختلطة', 'MMA', 'combat'],
  ['muaythai', 'المواي تاي', 'Muay Thai', 'combat'],
  ['judo', 'الجودو', 'Judo', 'combat'],
  ['karate', 'الكاراتيه', 'Karate', 'combat'],
  ['taekwondo', 'التايكوندو', 'Taekwondo', 'combat'],
  ['wrestling', 'المصارعة', 'Wrestling', 'combat'],
  ['bjj', 'الجوجيتسو البرازيلي', 'Brazilian jiu-jitsu', 'combat'],
  ['fencing', 'المبارزة', 'Fencing', 'explosive'],
  ['bodybuilding', 'كمال الأجسام', 'Bodybuilding', 'gym'],
  ['powerlifting', 'رفع القوة', 'Powerlifting', 'gym'],
  ['weightlifting', 'رفع الأثقال الأولمبي', 'Olympic weightlifting', 'explosive'],
  ['crossfit', 'الكروس فيت', 'CrossFit', 'crossfit'],
  ['hyrox', 'الهايروكس', 'HYROX', 'hyrox'],
  ['calisthenics', 'الكاليسثنكس', 'Calisthenics', 'no_equipment'],
  ['gymnastics', 'الجمباز', 'Gymnastics', 'explosive'],
  ['yoga', 'اليوغا', 'Yoga', 'posture'],
  ['pilates', 'البيلاتس', 'Pilates', 'posture'],
  ['dance', 'الرقص', 'Dance', 'low_impact'],
  ['climbing', 'التسلق', 'Climbing', 'grip'],
  ['golf', 'الجولف', 'Golf', 'posture']
].map(function (x) { return { id: x[0], ar: x[1], en: x[2], tag: x[3] }; });

/* id الصورة ← قيمة equipment في المكتبة */
export const BW_TOOLS = [
  ['body-only', 'وزن الجسم', 'Bodyweight', 'body only'],
  ['dumbbell', 'دمبل', 'Dumbbells', 'dumbbell'],
  ['barbell', 'بار حديد', 'Barbell', 'barbell'],
  ['cable', 'كابل', 'Cable', 'cable'],
  ['machine', 'أجهزة الصالة', 'Machines', 'machine'],
  ['smith-machine', 'جهاز سميث', 'Smith machine', 'smith machine'],
  ['bench', 'بنش', 'Bench', 'bench'],
  ['bands', 'شريط مقاومة', 'Resistance band', 'bands'],
  ['mini-band', 'شريط مقاومة صغير', 'Mini band', 'mini band'],
  ['kettlebells', 'كيتل بيل', 'Kettlebell', 'kettlebells'],
  ['medicine-ball', 'كرة طبية', 'Medicine ball', 'medicine ball'],
  ['exercise-ball', 'كرة سويسرية', 'Exercise ball', 'exercise ball'],
  ['e-z-curl-bar', 'بار متعرج', 'EZ bar', 'e-z curl bar'],
  ['pullup-bar', 'عقلة', 'Pull-up bar', 'pullup bar'],
  ['plate', 'قرص حديد', 'Weight plate', 'plate'],
  ['landmine', 'لاند ماين', 'Landmine', 'landmine'],
  ['box', 'صندوق قفز', 'Plyo box', 'box'],
  ['step', 'درجة صعود', 'Step', 'step'],
  ['wall', 'الحائط', 'Wall', 'wall'],
  ['suspension', 'حبال تعليق', 'Suspension trainer', 'suspension'],
  ['sled', 'زلاجة دفع', 'Sled', 'sled'],
  ['sandbag', 'كيس رمل', 'Sandbag', 'sandbag'],
  ['weight-vest', 'سترة أوزان', 'Weight vest', 'weight vest'],
  ['bosu', 'كرة بوسو', 'BOSU', 'bosu'],
  ['foam-roll', 'أسطوانة فوم', 'Foam roller', 'foam roll'],
  ['cones', 'أقماع', 'Cones', 'cones'],
  ['ladder', 'سلم رشاقة', 'Agility ladder', 'ladder'],
  ['hurdles', 'حواجز', 'Hurdles', 'hurdles'],
  ['jump-rope', 'حبل قفز', 'Jump rope', 'jump rope'],
  ['battle-rope', 'حبال المعركة', 'Battle ropes', 'battle rope'],
  ['bike', 'دراجة ثابتة', 'Exercise bike', 'bike'],
  ['rower', 'جهاز تجديف', 'Rowing machine', 'rower'],
  ['skierg', 'جهاز سكي إرج', 'SkiErg', 'skierg'],
  ['treadmill', 'سير كهربائي', 'Treadmill', 'treadmill'],
  ['balance-board', 'لوح اتزان', 'Balance board', 'balance board'],
  ['assault-bike', 'دراجة هوائية', 'Air bike', 'assault bike'],
  ['wall-ball', 'كرة حائط', 'Wall ball', 'wall ball']
].map(function (x) { return { id: x[0], ar: x[1], en: x[2], eq: x[3] }; });

export const ENG_LEVELS = [
  { id: 'start',    xp: 0,    color: '#94a3b8', icon: 'sprout' },
  { id: 'bronze',   xp: 150,  color: '#d97706', icon: 'medal' },
  { id: 'silver',   xp: 500,  color: '#cbd5e1', icon: 'medal' },
  { id: 'gold',     xp: 1200, color: '#facc15', icon: 'medal' },
  { id: 'platinum', xp: 2500, color: '#67e8f9', icon: 'hexgem' },
  { id: 'diamond',  xp: 5000, color: '#a78bfa', icon: 'gem' },
  { id: 'legend',   xp: 9000, color: greenHex(), icon: 'crown' }
];

function engAtLeast(field, n) { return function (s) { return (s[field] || 0) >= n; }; }

export const ENG_BADGES = [
  { id: 'first_star',   icon: 'star', ok: engAtLeast('stars', 1) },
  { id: 'streak_3',     icon: 'flame', ok: engAtLeast('best', 3) },
  { id: 'streak_7',     icon: 'flame', ok: engAtLeast('best', 7) },
  { id: 'streak_14',    icon: 'flame', ok: engAtLeast('best', 14) },
  { id: 'streak_30',    icon: 'comet', ok: engAtLeast('best', 30) },
  { id: 'streak_60',    icon: 'flame', ok: engAtLeast('best', 60) },
  { id: 'streak_100',   icon: 'hundred', ok: engAtLeast('best', 100) },
  { id: 'perfect_week', icon: 'trophy', ok: engAtLeast('perfectWeeks', 1) },
  { id: 'stars_25',     icon: 'star', ok: engAtLeast('stars', 25) },
  { id: 'stars_100',    icon: 'sparkle', ok: engAtLeast('stars', 100) },
  { id: 'train_10',     icon: 'arm', ok: engAtLeast('trainDays', 10) },
  { id: 'train_50',     icon: 'dumbbell', ok: engAtLeast('trainDays', 50) },
  { id: 'train_100',    icon: 'arm', ok: engAtLeast('trainDays', 100) },
  { id: 'food_30',      icon: 'bowl', ok: engAtLeast('foodDays', 30) },
  { id: 'water_30',     icon: 'drop', ok: engAtLeast('waterDays', 30) },
  { id: 'comeback',     icon: 'rebound', ok: engAtLeast('comebacks', 1) },
  { id: 'km_10',        icon: 'steps', ok: engAtLeast('km', 10) },
  { id: 'km_50',        icon: 'run', ok: engAtLeast('km', 50) },
  { id: 'km_100',       icon: 'route', ok: engAtLeast('km', 100) },
  { id: 'km_250',       icon: 'rocket', ok: engAtLeast('km', 250) }
];

/* مسابقات جاهزة — صاحب المنصة بيختار واحدة وبيعدّل لو حب */
export const CHAL_TEMPLATES = [
  { id: 'stars_week',   emoji: 'star', metric: 'stars',       target: 5,  days: 7,  bonusXp: 100 },
  { id: 'perfect_week', emoji: 'trophy', metric: 'stars',       target: 7,  days: 7,  bonusXp: 200 },
  { id: 'water_week',   emoji: 'drop', metric: 'water_days',  target: 7,  days: 7,  bonusXp: 70 },
  { id: 'train_week',   emoji: 'dumbbell', metric: 'train_days',  target: 4,  days: 7,  bonusXp: 80 },
  { id: 'food_week',    emoji: 'bowl', metric: 'food_days',   target: 6,  days: 7,  bonusXp: 80 },
  { id: 'xp_race',      emoji: 'bolt', metric: 'xp',          target: 250, days: 7, bonusXp: 100 },
  { id: 'km_week',      emoji: 'steps', metric: 'km',          target: 10, days: 7,  bonusXp: 80 },
  { id: 'km_month',     emoji: 'run', metric: 'km',          target: 50, days: 30, bonusXp: 250 },
  { id: 'fire_month',   emoji: 'flame', metric: 'active_days', target: 25, days: 30, bonusXp: 400 },
  { id: 'teams_week',   emoji: 'flag', metric: 'stars',       target: 5,  days: 7,  bonusXp: 120, teams: true },
  { id: 'sport_month',  emoji: 'ball', metric: 'sport',       target: 8,  days: 30, bonusXp: 200 },
  { id: 'ramadan',      emoji: 'moon', metric: 'active_days', target: 25, days: 30, bonusXp: 500 },
  { id: 'summer',       emoji: 'sun', metric: 'train_days',  target: 16, days: 30, bonusXp: 300 },
  { id: 'fresh_start',  emoji: 'target', metric: 'stars',       target: 20, days: 30, bonusXp: 300 }
];

/* جوايز مقترحة للمتجر — صاحب المنصة بيعدّلها */
export const REWARD_SEEDS = [
  { emoji: 'calendar', cost: 600,  ar: 'أسبوع اشتراك مجاني',            en: 'A free subscription week' },
  { emoji: 'tag', cost: 900,  ar: 'خصم 20% على التجديد',            en: '20% off your renewal' },
  { emoji: 'bowl', cost: 1200, ar: 'استشارة تغذية مجانية',           en: 'A free nutrition consultation' },
  { emoji: 'target', cost: 1500, ar: 'جلسة تقييم مع الكوتش',           en: 'An assessment session with the coach' },
  { emoji: 'bottle', cost: 1000, ar: 'زجاجة ماية ADAM',                en: 'An ADAM water bottle' },
  { emoji: 'shirt', cost: 2000, ar: 'تي شيرت ADAM',                   en: 'An ADAM T-shirt' },
  { emoji: 'star', cost: 2500, ar: 'بطل الشهر على صفحة ADAM',        en: 'Champion of the month on ADAM\'s page' }
];
