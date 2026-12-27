/*
 * ADAM - خريطة الإصابات: البيانات والنصوص
 * ------------------------------------------------------------------
 * نفس خريطة الجسم بتاعت المكتبة (muscle-map/) - مفيش نسخة تانية من الخريطة.
 * أسماء المناطق بتتقرا من muscle-map/regions.json وقت التشغيل (label_ar/label_en)
 * ومش مكتوبة هنا تاني.
 *
 * اللي هنا: أسئلة الإصابة، والمفاصل اللي جنب كل عضلة، واختيارات توضيح مكان الألم.
 */

/* ---------- نصوص الواجهة ---------- */
export const STR = {
  ar: {
    handoff: 'سيراجع المدرب أو المختص بلاغك. هذا ليس تشخيصًا أو خطة تأهيل تلقائية.',
    saving: 'جارٍ الحفظ', no_submit: 'الحفظ غير متصل', send_error: 'لم يُحفظ البلاغ. حاول مجددًا، إجاباتك محفوظة هنا.',
    title: 'الإبلاغ عن إصابة',
    title_pain: 'الإبلاغ عن إصابة أو ألم',
    hint_map: 'أين الإصابة؟',
    hint_map_multi: 'المس المكان على الجسم، ويمكنك اختيار أكثر من مكان.',
    male: 'ذكر', female: 'أنثى',
    front: 'الأمام', back: 'الخلف',
    continue: 'التالي',
    nav_back: 'رجوع',
    step_of: 'الخطوة {n} من {m}',
    q_place: 'أين الألم تحديدًا؟',
    q_place_hint: 'اختر أقرب موضع للألم',
    q_onset: 'متى بدأ الألم؟',
    q_mechanism: 'كيف حدث الألم؟',
    q_pain: 'ما شدة الألم الآن من 10؟',
    q_pain_hint: 'اختر الرقم الذي يصف شدة الألم الآن',
    q_flags: 'هل لديك أي من هذه الأعراض؟',
    q_flags_hint: 'اختر كل ما ينطبق عليك',
    onset_today: 'اليوم',
    onset_days: 'منذ أيام',
    onset_weeks: 'منذ أسبوع إلى شهر',
    onset_old: 'منذ شهر أو أكثر، أو يتكرر',
    mech_twist: 'حركة مفاجئة أو التفاف',
    mech_load: 'حمل ثقيل',
    mech_volume: 'زيادة في التمرين',
    mech_trauma: 'ضربة أو سقوط',
    mech_unknown: 'لا أعرف',
    pain_none: 'لا ألم',
    pain_max: 'أشد ألم',
    flag_swelling: 'تورم واضح',
    flag_cantmove: 'لا أستطيع تحريك الموضع',
    flag_numb: 'تنميل أو وخز',
    flag_fever: 'حرارة أو احمرار',
    flag_pop: 'صوت فرقعة وقت الإصابة',
    flag_night: 'ألم يوقظني من النوم',
    flag_none: 'لا شيء مما سبق',
    res_title: 'الخلاصة',
    res_area: 'مكان الألم',
    res_send: 'إرسال البلاغ',
    res_note_label: 'هل تود إضافة شيء؟ (اختياري)',
    res_note_ph: 'مثال: يزداد الألم عند صعود الدرج',
    res_sent: 'أُرسل البلاغ إلى فريقك للمراجعة',
    res_new: 'بلاغ جديد',
    need_region: 'حدّد مكان الألم أولًا',
    summary_lead: 'الألم في {place}'
  },
  en: {
    handoff: 'Your coach or specialist will review the report. This is not a diagnosis or an automatic rehab plan.',
    saving: 'Saving', no_submit: 'Saving is not connected', send_error: 'The report was not saved. Try again. Your answers are still here.',
    title: 'Report an injury',
    title_pain: 'Report an injury or pain',
    hint_map: 'Where is the injury?',
    hint_map_multi: 'Tap the body. You can pick more than one spot.',
    male: 'Male', female: 'Female',
    front: 'Front', back: 'Back',
    continue: 'Continue',
    nav_back: 'Back',
    step_of: 'Step {n} of {m}',

    q_place: 'Where exactly?',
    q_place_hint: 'Pick the closest spot to the pain',
    q_onset: 'When did it start?',
    q_mechanism: 'How did it happen?',
    q_pain: 'How bad is it right now, out of 10?',
    q_pain_hint: 'Tap the number that fits the pain now',
    q_flags: 'Any of these?',
    q_flags_hint: 'Pick everything that applies',

    onset_today: 'Today',
    onset_days: 'A few days ago',
    onset_weeks: 'A week to a month',
    onset_old: 'A month or more, or it keeps coming back',

    mech_twist: 'A sudden move or twist',
    mech_load: 'A heavy load',
    mech_volume: 'More training than usual',
    mech_trauma: 'A hit or a fall',
    mech_unknown: 'Not sure',

    pain_none: 'No pain',
    pain_max: 'Worst pain',

    flag_swelling: 'Clear swelling',
    flag_cantmove: "I can't move it",
    flag_numb: 'Numbness or tingling',
    flag_fever: 'Heat or redness',
    flag_pop: 'A pop at the moment of injury',
    flag_night: 'Pain that wakes me at night',
    flag_none: 'None of these',

    res_title: 'Summary',
    res_area: 'Pain area',
    res_send: 'Send report',
    res_note_label: 'Anything to add? (optional)',
    res_note_ph: 'e.g. it hurts more on stairs',
    res_sent: 'Report sent - your team will review it',
    res_new: 'New report',
    need_region: 'Pick where it hurts first',
    summary_lead: 'Pain in {place}'
  }
};

/* ---------- المفاصل اللي جنب كل عضلة ----------
 * الخريطة فيها ٢٢ عضلة ومفيش مفاصل. العضلة اللي جنبها مفصل بتسأل سؤال زيادة
 * «فين بالظبط؟» - عشان توضيح مكان الألم من غير تغيير خريطة العضلات المشتركة.
 */
export const JOINTS = {"knee": {"ar": "الركبة", "en": "Knee"}, "elbow": {"ar": "الكوع", "en": "Elbow"}, "wrist": {"ar": "الرسغ", "en": "Wrist"}, "ankle": {"ar": "الكاحل", "en": "Ankle"}, "foot": {"ar": "القدم", "en": "Foot"}, "hip": {"ar": "الورك", "en": "Hip"}, "shoulder": {"ar": "الكتف", "en": "Shoulder"}, "neck": {"ar": "الرقبة", "en": "Neck"}, "lower_back": {"ar": "أسفل الظهر", "en": "Lower back"}};

export const REGION_JOINTS = {
  'deltoid-front': ['shoulder'],
  'deltoid-side': ['shoulder'],
  'deltoid-rear': ['shoulder'],
  traps: ['neck'],
  lowerback: ['lower_back'],
  lats: ['lower_back'],
  midback: ['lower_back', 'neck'],
  quads: ['knee', 'hip'],
  hamstrings: ['knee'],
  calves: ['ankle', 'foot'],
  tibialis: ['ankle', 'foot'],
  biceps: ['elbow', 'shoulder'],
  triceps: ['elbow', 'shoulder'],
  forearms: ['elbow', 'wrist'],
  glutes: ['hip'],
  adductors: ['hip'],
  abductors: ['hip']
};

