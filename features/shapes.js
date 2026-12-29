/*
 * شكل البيانات: التمرين واليوم والأسبوع والأكل والمخطط والتليفون (دوال بتاخد وترجّع بس).
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js ومابتلمسش الصفحة ولا الداتابيز.
 */

export function dropUndefined(value) {
  if (Array.isArray(value)) {
    return value.filter(function (item) { return item !== undefined; }).map(dropUndefined);
  }
  // بنسيب التواريخ وأي كائن مش عادي زي ما هو
  if (!value || typeof value !== 'object' || value instanceof Date) return value;
  if (Object.getPrototypeOf(value) !== Object.prototype && Object.getPrototypeOf(value) !== null) return value;
  const out = {};
  Object.keys(value).forEach(function (key) {
    if (value[key] === undefined) return;
    out[key] = dropUndefined(value[key]);
  });
  return out;
}

/* تاريخ بصيغة YYYY-MM-DD — بنستخدمه لسجل الالتزام الأسبوعي */
export function dateStamp(date) {
  return date.getFullYear() + '-'
    + String(date.getMonth() + 1).padStart(2, '0') + '-'
    + String(date.getDate()).padStart(2, '0');
}

export const todayStamp = dateStamp(new Date());

export const SECTION_KEYS = ['warmup', 'main', 'cardio', 'mobility', 'flexibility'];

export const MEAL_KEYS = ['breakfast', 'lunch', 'dinner', 'snack'];

/* شكل التمرين الموحّد — أي حقل ناقص بيتملي فاضي */
export function makeExercise(data) {
  return {
    name: data.name || '',
    // معرّف التمرين في المكتبة (لو اتضاف منها) — بنستخدمه عشان نعرض
    // الاسم بلغة الواجهة الحالية بدل ما يفضل مخزّن بلغة واحدة للأبد
    libId: data.libId || '',
    sets: data.sets || 3,
    reps: data.reps || '12',
    rest: data.rest || '',
    load: data.load || '',
    rpe: data.rpe || '',
    tempo: data.tempo || '',
    rom: data.rom || '',
    image: data.image || '',
    imageUrl: data.imageUrl || '',
    /* تفاصيل تشريحية اختيارية — بتتعرض للمدرب والعميل لو اتملت، وبتفضل
       فاضية من غير ما تعطل أي برنامج قديم لو محدش دخلها */
    goal: data.goal || '',
    primaryMuscles: data.primaryMuscles || '',
    secondaryMuscles: data.secondaryMuscles || '',
    origin: data.origin || '',
    insertion: data.insertion || '',
    /* شرح طريقة أداء التمرين — بيتملي تلقائي لما تضيف من مكتبة التمارين،
       وتقدر تكتبه بنفسك لأي تمرين تضيفه من "مكتبتي" */
    howTo: data.howTo || '',
    /* ملحوظة خاصة بالتأهيل: مدى إفادة التمرين ده للإصابة تحديدًا */
    injuryBenefit: data.injuryBenefit || '',
    /* تفاصيل كل مجموعة لوحدها — اختياري. مصفوفة، عنصر لكل مجموعة:
       { weight, reps, rest, tempo }. لو فاضية، بيتعرض التمرين بالشكل
       التقليدي (sets × reps) عشان أي برنامج قديم يفضل شغال زي ما هو. */
    setDetails: Array.isArray(data.setDetails) ? data.setDetails : [],
    /* جديد — كلها اختيارية وفاضية في أي برنامج قديم:
       نوع الوصفة (وزن وعدات / وقت / مسافة…)، المدة، المسافة،
       RIR، منطقة الشدة للكارديو، ونصايح الأداء للعميل (سطر لكل نصيحة) */
    exType: data.exType || '',
    duration: data.duration || '',
    distance: data.distance || '',
    rir: data.rir || '',
    zone: data.zone || '',
    cues: data.cues || '',
    i18n: (data.i18n && typeof data.i18n === 'object') ? data.i18n : null
  };
}

/* رقم من نص — بيرجع صفر لو مش قابل للتحويل، عشان حسابات الحمل الإجمالي متتعطلش */
export function parseNum(value) {
  const n = parseFloat(value);
  return isNaN(n) ? 0 : n;
}

/* الحمل الإجمالي لتمرين واحد = مجموع (وزن × تكرار) لكل مجموعة */
export function exerciseVolume(exercise) {
  if (exercise.setDetails && exercise.setDetails.length) {
    return exercise.setDetails.reduce(function (total, set) {
      return total + parseNum(set.weight) * parseNum(set.reps);
    }, 0);
  }
  const weight = parseNum(exercise.load);
  const reps = parseNum(exercise.reps);
  const sets = parseNum(exercise.sets);
  if (weight && reps && sets) return weight * reps * sets;
  return 0;
}

/*
 * بدل ما نخمّن مسارات صور البرامج، بندوّر على التمرين بالاسم داخل
 * المكتبة الحقيقية وقت التحميل. لو لقيناه بنجيب صورته، ولو لأ بيفضل
 * من غير صورة — فمستحيل تظهر صورة مكسورة.
 */
export function normaliseName(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    // توحيد المفرد والجمع: raises -> raise ، slides -> slide
    .map(function (word) {
      // توحيد المفرد والجمع: raises -> raise ، slides -> slide
      if (word.length > 3 && word.slice(-1) === 's') return word.slice(0, -1);
      return word;
    })
    .join(' ');
}

export function blankSections() {
  const sections = {};
  SECTION_KEYS.forEach(function (key) {
    sections[key] = [];
  });
  return sections;
}

/*
 * البرامج القديمة كانت بتحفظ day.exercises كقائمة واحدة.
 * الشكل الجديد بيقسمها لأقسام، فبنحوّل القديم تلقائيًا:
 * كل التمارين القديمة بتروح لقسم "التمرين الأساسي".
 */
export function normalizeDay(day) {
  const clean = {
    title: (day && day.title) || '',
    rest: !!(day && day.rest),
    sections: blankSections()
  };

  if (day && day.sections) {
    SECTION_KEYS.forEach(function (key) {
      if (Array.isArray(day.sections[key])) clean.sections[key] = day.sections[key];
    });
  } else if (day && Array.isArray(day.exercises)) {
    clean.sections.main = day.exercises;
  }

  /*
   * أكتر من حصة في اليوم (جيم الصبح + سباحة بالليل):
   * الحصة الأولى هي اليوم نفسه (title/sections) عشان البرامج القديمة
   * تفضل شغالة زي ما هي، والحصص الزيادة في extraSessions
   */
  if (day && day.time) clean.time = String(day.time);
  if (day && day.sport) clean.sport = String(day.sport);
  if (day && day.tpl && day.tpl.id) clean.tpl = normalizeTplTag(day.tpl);
  if (day && Array.isArray(day.extraSessions) && day.extraSessions.length) {
    clean.extraSessions = day.extraSessions.slice(0, MAX_DAY_SESSIONS - 1).map(normalizeSession);
  }

  return clean;
}

export const MAX_DAY_SESSIONS = 3;

/* اسم البرنامج اللي اتحمّل على اليوم — بيتحفظ بس لو المدرب اختار يعرضه للعميل */
export function normalizeTplTag(t0) {
  return { id: String(t0.id || '').slice(0, 80), ar: String(t0.ar || '').slice(0, 120), en: String(t0.en || '').slice(0, 120), origin: ['intl', 'local', 'coach'].indexOf(t0.origin) !== -1 ? t0.origin : 'local' };
}

export function normalizeSession(session) {
  const clean = {
    title: (session && session.title) || '',
    time: (session && session.time) || '',
    sport: (session && session.sport) || '',
    sections: blankSections()
  };
  if (session && session.tpl && session.tpl.id) clean.tpl = normalizeTplTag(session.tpl);
  if (session && session.sections) {
    SECTION_KEYS.forEach(function (key) {
      if (Array.isArray(session.sections[key])) clean.sections[key] = session.sections[key];
    });
  }
  return clean;
}

export function emptyWeek() {
  return [0, 1, 2, 3, 4, 5, 6].map(function () {
    return normalizeDay(null);
  });
}

export function normalizeWeek(week) {
  const out = emptyWeek();
  if (Array.isArray(week)) {
    for (let i = 0; i < 7; i++) {
      out[i] = normalizeDay(week[i]);
    }
  }
  return out;
}

export function dayCount(day) {
  let total = 0;
  SECTION_KEYS.forEach(function (key) {
    total += (day.sections[key] || []).length;
  });
  (day.extraSessions || []).forEach(function (session) { total += dayCount(session); });
  return total;
}

export function emptyRehab() {
  return { bodyPart: '', injury: '', about: '', currentPhase: 0, modalities: [], phases: [] };
}

export function normalizeRehab(data) {
  const clean = emptyRehab();
  if (!data) return clean;

  clean.bodyPart = data.bodyPart || '';
  clean.injury = data.injury || '';
  clean.about = data.about || '';
  clean.currentPhase = Number(data.currentPhase) || 0;
  /* جلسات الأجهزة المضافة للعميل — جنب مراحل التأهيل في نفس المستند */
  clean.modalities = Array.isArray(data.modalities) ? data.modalities : [];

  if (Array.isArray(data.phases)) {
    clean.phases = data.phases.map(function (phase) {
      return {
        name: (phase && phase.name) || '',
        goal: (phase && phase.goal) || '',
        criteria: (phase && phase.criteria) || '',
        exercises: (phase && Array.isArray(phase.exercises)) ? phase.exercises : []
      };
    });
  }

  if (clean.currentPhase >= clean.phases.length) clean.currentPhase = 0;
  return clean;
}

const ADH_SILENT_DAYS = 3;   /* ساكت أكتر من كده = محتاج تكلّمه */

/* تواريخ آخر ٧ أيام (النهاردة آخرهم) */
export function lastDates(count) {
  const out = [];
  const base = new Date();
  base.setHours(12, 0, 0, 0);
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(base);
    d.setDate(base.getDate() - i);
    out.push(dateStamp(d));
  }
  return out;
}

export function daysAgo(stamp) {
  if (!stamp) return null;
  const parts = String(stamp).split('-');
  if (parts.length !== 3) return null;
  const then = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]), 12, 0, 0, 0);
  const now = new Date();
  now.setHours(12, 0, 0, 0);
  return Math.round((now - then) / 86400000);
}

/*
 * حساب التزام عميل واحد على آخر ٧ أيام.
 * بنعتمد على اللي العميل سجّله فعلًا — مش على اللي المدرب كتبه —
 * عشان الرقم يبقى واقع مش نية
 */
export function adherenceFor(progressData, logData, dates) {
  const history = (progressData && Array.isArray(progressData.history)) ? progressData.history : [];
  const days = (logData && logData.days) ? logData.days : {};

  let trained = 0;
  let logged = 0;
  let waterSum = 0;
  let waterDays = 0;
  let last = null;

  dates.forEach(function (stamp) {
    const didTrain = history.indexOf(stamp) !== -1;
    const entry = days[stamp];
    const didLog = !!(entry && ((entry.eaten && entry.eaten.length) || (entry.extra && entry.extra.length)));

    if (didTrain) trained += 1;
    if (didLog) logged += 1;
    if (entry && Number(entry.water) > 0) { waterSum += Number(entry.water); waterDays += 1; }
    if (didTrain || didLog || (entry && Number(entry.water) > 0)) last = stamp;
  });

  const silence = last ? daysAgo(last) : null;
  const score = Math.round(((trained + logged) / (dates.length * 2)) * 100);

  let state = 'active';
  if (silence === null || silence > ADH_SILENT_DAYS) state = 'silent';
  else if (score < 50) state = 'slipping';

  return {
    trained: trained,
    logged: logged,
    water: waterDays ? Math.round(waterSum / waterDays) : 0,
    lastStamp: last,
    silence: silence,
    score: score,
    state: state
  };
}

export function blankMeals() {
  const meals = {};
  MEAL_KEYS.forEach(function (key) { meals[key] = []; });
  return meals;
}

export function normalizeNutritionDay(day) {
  const clean = { meals: blankMeals() };
  if (day && day.meals) {
    MEAL_KEYS.forEach(function (key) {
      if (Array.isArray(day.meals[key])) clean.meals[key] = day.meals[key];
    });
  }
  return clean;
}

export function emptyNutrition() {
  return {
    targets: { kcal: 0, protein: 0, carbs: 0, fat: 0 },
    supplements: [],
    week: [0, 1, 2, 3, 4, 5, 6].map(function () { return normalizeNutritionDay(null); })
  };
}

export function normalizeNutrition(data) {
  const clean = emptyNutrition();
  if (!data) return clean;

  if (data.targets) {
    clean.targets.kcal = Number(data.targets.kcal) || 0;
    clean.targets.protein = Number(data.targets.protein) || 0;
    clean.targets.carbs = Number(data.targets.carbs) || 0;
    clean.targets.fat = Number(data.targets.fat) || 0;
  }

  if (Array.isArray(data.week)) {
    for (let i = 0; i < 7; i++) clean.week[i] = normalizeNutritionDay(data.week[i]);
  }

  // اسم البرنامج الجاهز اللي اتطبّق (لو فيه) — عشان العميل والمدرب يعرفوه
  if (data.program && typeof data.program === 'object' && data.program.id) {
    clean.program = { id: String(data.program.id).slice(0, 60), ar: String(data.program.ar || '').slice(0, 120), en: String(data.program.en || '').slice(0, 120), origin: data.program.origin === 'intl' ? 'intl' : 'eg' };
  }

  // خطة المكملات — بتتحفظ جنب الوجبات في نفس المستند
  if (Array.isArray(data.supplements)) {
    clean.supplements = data.supplements.filter(function (item) {
      return item && typeof item === 'object';
    }).map(function (item) {
      return {
        supId: item.supId || '',
        name: item.name || '',
        dose: item.dose || '',
        when: item.when || '',
        note: item.note || ''
      };
    });
  }
  return clean;
}

export function itemMacros(item) {
  const factor = (Number(item.grams) || 0) / 100;
  return {
    kcal: (item.c100 || 0) * factor,
    protein: (item.p100 || 0) * factor,
    carbs: (item.cb100 || 0) * factor,
    fat: (item.f100 || 0) * factor
  };
}

export function mealTotals(list) {
  const total = { kcal: 0, protein: 0, carbs: 0, fat: 0 };
  list.forEach(function (item) {
    const m = itemMacros(item);
    total.kcal += m.kcal;
    total.protein += m.protein;
    total.carbs += m.carbs;
    total.fat += m.fat;
  });
  return total;
}

export function dayTotals(day) {
  const total = { kcal: 0, protein: 0, carbs: 0, fat: 0 };
  MEAL_KEYS.forEach(function (key) {
    const m = mealTotals(day.meals[key]);
    total.kcal += m.kcal;
    total.protein += m.protein;
    total.carbs += m.carbs;
    total.fat += m.fat;
  });
  return total;
}

export function nutritionDayCount(day) {
  let n = 0;
  MEAL_KEYS.forEach(function (key) { n += day.meals[key].length; });
  return n;
}

export function nutritionHasContent(data) {
  if (!data) return false;
  if (data.targets && (data.targets.kcal || data.targets.protein)) return true;
  // خطة مكملات لوحدها من غير وجبات لسه محتوى — لازم تبويب التغذية
  // يفضل ظاهر للعميل عشان يشوفها
  if (Array.isArray(data.supplements) && data.supplements.length) return true;
  return data.week.some(function (day) { return nutritionDayCount(day) > 0; });
}

export const PHONE_COUNTRY_CODES = [
  { code: '+20', ar: 'مصر', en: 'Egypt' },
  { code: '+966', ar: 'السعودية', en: 'Saudi Arabia' },
  { code: '+971', ar: 'الإمارات', en: 'UAE' },
  { code: '+974', ar: 'قطر', en: 'Qatar' },
  { code: '+973', ar: 'البحرين', en: 'Bahrain' },
  { code: '+965', ar: 'الكويت', en: 'Kuwait' },
  { code: '+968', ar: 'عمان', en: 'Oman' },
  { code: '+962', ar: 'الأردن', en: 'Jordan' },
  { code: '+961', ar: 'لبنان', en: 'Lebanon' },
  { code: '+963', ar: 'سوريا', en: 'Syria' },
  { code: '+964', ar: 'العراق', en: 'Iraq' },
  { code: '+970', ar: 'فلسطين', en: 'Palestine' },
  { code: '+218', ar: 'ليبيا', en: 'Libya' },
  { code: '+216', ar: 'تونس', en: 'Tunisia' },
  { code: '+213', ar: 'الجزائر', en: 'Algeria' },
  { code: '+212', ar: 'المغرب', en: 'Morocco' },
  { code: '+249', ar: 'السودان', en: 'Sudan' },
  { code: '+1', ar: 'أمريكا / كندا', en: 'USA / Canada' },
  { code: '+44', ar: 'بريطانيا', en: 'UK' },
  { code: '+33', ar: 'فرنسا', en: 'France' },
  { code: '+49', ar: 'ألمانيا', en: 'Germany' },
  { code: '+39', ar: 'إيطاليا', en: 'Italy' },
  { code: '+34', ar: 'إسبانيا', en: 'Spain' },
  { code: '+31', ar: 'هولندا', en: 'Netherlands' },
  { code: '+90', ar: 'تركيا', en: 'Turkey' },
  { code: '+7', ar: 'روسيا', en: 'Russia' },
  { code: '+86', ar: 'الصين', en: 'China' },
  { code: '+91', ar: 'الهند', en: 'India' },
  { code: '+92', ar: 'باكستان', en: 'Pakistan' },
  { code: '+61', ar: 'أستراليا', en: 'Australia' }
];

/*
 * التحقق من رقم الموبايل
 * =======================
 * قبل كده كان الرقم بيتحفظ زي ما هو، فممكن العميل يزوّد رقم أو ينقّص
 * رقم أو يكتب حروف من غير ما حد ياخد باله — وساعتها المدرب مايعرفش
 * يوصله. دلوقتي بنتأكد من عدد الأرقام حسب الدولة نفسها.
 *
 * min/max = عدد الأرقام المطلوب بعد كود الدولة (من غير الصفر اللي في
 * أول الرقم المحلي — بنشيله تلقائي لأن الناس بتكتبه بالعادة).
 * الدول اللي مش في الجدول بيتطبق عليها المدى العام (7–13 رقم).
 */
export const PHONE_RULES = {
  '+20':  { min: 10, max: 10, starts: ['10', '11', '12', '15'], example: '10 1234 5678' },
  '+966': { min: 9,  max: 9,  starts: ['5'],  example: '5X XXX XXXX' },
  '+971': { min: 9,  max: 9,  starts: ['5'],  example: '5X XXX XXXX' },
  '+974': { min: 8,  max: 8,  starts: [],     example: 'XXXX XXXX' },
  '+973': { min: 8,  max: 8,  starts: [],     example: 'XXXX XXXX' },
  '+965': { min: 8,  max: 8,  starts: [],     example: 'XXXX XXXX' },
  '+968': { min: 8,  max: 8,  starts: [],     example: 'XXXX XXXX' },
  '+962': { min: 9,  max: 9,  starts: ['7'],  example: '7X XXX XXXX' },
  '+961': { min: 7,  max: 8,  starts: [],     example: 'XX XXX XXX' },
  '+963': { min: 9,  max: 9,  starts: ['9'],  example: '9XX XXX XXX' },
  '+964': { min: 10, max: 10, starts: ['7'],  example: '7XX XXX XXXX' },
  '+970': { min: 9,  max: 9,  starts: ['5'],  example: '5X XXX XXXX' },
  '+218': { min: 9,  max: 9,  starts: ['9'],  example: '9X XXX XXXX' },
  '+216': { min: 8,  max: 8,  starts: [],     example: 'XX XXX XXX' },
  '+213': { min: 9,  max: 9,  starts: ['5', '6', '7'], example: '5XX XXX XXX' },
  '+212': { min: 9,  max: 9,  starts: ['6', '7'], example: '6XX XXX XXX' },
  '+249': { min: 9,  max: 9,  starts: ['9', '1'], example: '9XX XXX XXX' },
  '+1':   { min: 10, max: 10, starts: [],     example: 'XXX XXX XXXX' },
  '+44':  { min: 10, max: 10, starts: ['7'],  example: '7XXX XXXXXX' },
  '+90':  { min: 10, max: 10, starts: ['5'],  example: '5XX XXX XXXX' },
  '+91':  { min: 10, max: 10, starts: ['6', '7', '8', '9'], example: 'XXXXX XXXXX' }
};

export const PHONE_RULE_DEFAULT = { min: 7, max: 13, starts: [], example: '' };

// بنشيل أي مسافات أو شرط أو أقواس، وبنحوّل الأرقام العربية (٠١٢) لإنجليزية
function normalisePhoneDigits(raw) {
  const arabicDigits = '٠١٢٣٤٥٦٧٨٩';
  return String(raw || '')
    .split('')
    .map(function (ch) {
      const arabicIndex = arabicDigits.indexOf(ch);
      return arabicIndex !== -1 ? String(arabicIndex) : ch;
    })
    .join('')
    .replace(/[^0-9]/g, '');
}

/*
 * بترجع { ok, digits, error } — error مفتاح ترجمة عشان الرسالة تطلع
 * بلغة الواجهة. required = false معناها إن الرقم الفاضي مقبول.
 */
export function validatePhone(code, raw, required) {
  const rule = PHONE_RULES[code] || PHONE_RULE_DEFAULT;
  let digits = normalisePhoneDigits(raw);

  if (!digits) {
    return required
      ? { ok: false, digits: '', error: 'phone_required' }
      : { ok: true, digits: '' };
  }

  // الناس بتكتب الصفر اللي في أول الرقم المحلي (010...) — بنشيله
  while (digits.length > rule.min && digits.charAt(0) === '0') {
    digits = digits.slice(1);
  }

  // ولو كتب كود الدولة جوه الخانة كمان (2010...) بنشيله هو كمان
  const bareCode = code.replace('+', '');
  if (digits.length > rule.max && digits.indexOf(bareCode) === 0) {
    digits = digits.slice(bareCode.length).replace(/^0+/, '');
  }

  if (digits.length < rule.min) return { ok: false, digits: digits, error: 'phone_too_short' };
  if (digits.length > rule.max) return { ok: false, digits: digits, error: 'phone_too_long' };

  if (rule.starts.length && !rule.starts.some(function (p) { return digits.indexOf(p) === 0; })) {
    return { ok: false, digits: digits, error: 'phone_bad_start' };
  }

  return { ok: true, digits: digits };
}

/* بتفصل كود الدولة عن رقم الهاتف المخزّن (لو كان متسجل قبل كده بالشكل الجديد) */
export function splitStoredPhone(stored) {
  if (!stored) return { code: '+20', number: '' };
  const match = PHONE_COUNTRY_CODES
    .slice()
    .sort(function (a, b) { return b.code.length - a.code.length; })
    .filter(function (item) { return stored.indexOf(item.code) === 0; })[0];
  if (!match) return { code: '+20', number: stored };
  return { code: match.code, number: stored.slice(match.code.length).trim() };
}

export function blankHealth() {
  return {
    conditions: [],
    pregnancy: { active: false, week: 0 },
    postpartum: false,
    cycle: { track: false, lastPeriod: '', length: 28 },
    note: '',
    clearance: { status: 'none', by: '', at: '', note: '' }
  };
}

export const PH_MANUAL = ['massage', 'mobilization', 'stretching', 'mfr', 'neural', 'dry_needling', 'taping', 'cupping', 'exercise'];

export function physioBlank() {
  return { diagnosis: '', goals: '', totalSessions: 0, perWeek: 0, assessments: [], modalities: [], sessions: [], homeEx: [] };
}

export function phNum(v, min, max) {
  const n = Number(v);
  if (!isFinite(n)) return 0;
  return Math.max(min, Math.min(max, Math.round(n)));
}

export function phClip(v, n) { return String(v == null ? '' : v).trim().slice(0, n); }

export function normalizePhysio(d) {
  const out = physioBlank();
  if (!d || typeof d !== 'object') return out;
  out.diagnosis = phClip(d.diagnosis, 200);
  out.goals = phClip(d.goals, 600);
  out.totalSessions = phNum(d.totalSessions, 0, 200);
  out.perWeek = phNum(d.perWeek, 0, 14);
  out.assessments = (Array.isArray(d.assessments) ? d.assessments : []).slice(0, 20).map(function (a) {
    return {
      id: phClip(a.id, 30) || ('a' + Date.now()), date: phClip(a.date, 10),
      painNow: phNum(a.painNow, 0, 10), painWorst: phNum(a.painWorst, 0, 10), area: phClip(a.area, 120),
      rom: (Array.isArray(a.rom) ? a.rom : []).slice(0, 30).map(function (r) { return { mv: phClip(r.mv, 20), side: phClip(r.side, 2), deg: r.deg === '' || r.deg == null ? '' : phNum(r.deg, -30, 200) }; }),
      strength: (Array.isArray(a.strength) ? a.strength : []).slice(0, 30).map(function (r) { return { muscle: phClip(r.muscle, 60), side: phClip(r.side, 2), grade: phClip(r.grade, 2) }; }),
      tests: (Array.isArray(a.tests) ? a.tests : []).slice(0, 30).map(function (r) { return { name: phClip(r.name, 60), side: phClip(r.side, 2), result: r.result === 'pos' || r.result === 'neg' ? r.result : '' }; }),
      functional: phClip(a.functional, 600)
    };
  });
  out.modalities = Array.isArray(d.modalities) ? d.modalities.slice(0, 20) : [];
  out.sessions = (Array.isArray(d.sessions) ? d.sessions : []).slice(0, 200).map(function (x) {
    return {
      id: phClip(x.id, 30), date: phClip(x.date, 10),
      modalities: (Array.isArray(x.modalities) ? x.modalities : []).slice(0, 10).map(function (m) { return phClip(m, 60); }),
      manual: (Array.isArray(x.manual) ? x.manual : []).filter(function (k) { return PH_MANUAL.indexOf(k) !== -1; }),
      painBefore: x.painBefore === '' || x.painBefore == null ? '' : phNum(x.painBefore, 0, 10),
      painAfter: x.painAfter === '' || x.painAfter == null ? '' : phNum(x.painAfter, 0, 10),
      notes: phClip(x.notes, 400), by: phClip(x.by, 160)
    };
  });
  out.homeEx = (Array.isArray(d.homeEx) ? d.homeEx : []).slice(0, 20).map(function (x) {
    return { id: phClip(x.id, 30), name: phClip(x.name, 80), sets: phNum(x.sets, 0, 20), reps: phClip(x.reps, 12), hold: phNum(x.hold, 0, 600), times: phNum(x.times, 0, 10), note: phClip(x.note, 160) };
  });
  return out;
}

export function planFromTemplate(tpl, start) {
  const periods = (tpl.periods || []).map(function (p) {
    return {
      type: p.type, goal: p.goal || '', components: (p.components || []).slice(),
      blocks: (p.blocks || []).map(function (b) {
        let prev = 0;
        return {
          name: b.name || '', goal: b.goal || '', components: (b.components || []).slice(),
          weeks: (b.loads || []).map(function (load, i) {
            let type = (b.weekTypes && b.weekTypes[i]) || '';
            if (!type) type = (prev && load <= prev - 2) ? 'deload' : 'load';
            prev = load;
            const days = (b.weekDays && b.weekDays[i]) ? b.weekDays[i] : (b.pattern || []);
            return { load: load, type: type, note: '', days: days.slice(0, 7) };
          })
        };
      })
    };
  });
  return {
    title: tpl.title || '', sport: tpl.sport || '', goal: tpl.goal || '',
    components: (tpl.components || []).slice(), templateId: tpl.id, level: tpl.level || '',
    start: start || todayStamp,
    periods: periods,
    sessions: JSON.parse(JSON.stringify(tpl.sessions || {}))
  };
}

export function planEmpty(start) {
  return {
    title: '', sport: '', goal: '', components: [], templateId: '', start: start || todayStamp,
    periods: [{ type: 'gpp', goal: '', components: [], blocks: [{ name: '', goal: '', components: [], weeks: [planNewWeek()] }] }],
    sessions: {}
  };
}

export function planNewWeek() {
  return { load: 5, type: 'load', note: '', days: ['', '', '', '', '', '', ''] };
}

/* كل الأسابيع في صف واحد، ومع كل أسبوع الفترة والبلوك بتوعه */
export function planWeeksFlat(plan) {
  const out = [];
  (plan.periods || []).forEach(function (p, pi) {
    (p.blocks || []).forEach(function (b, bi) {
      (b.weeks || []).forEach(function (w, wi) {
        out.push({ week: w, period: p, block: b, pi: pi, bi: bi, wi: wi, n: out.length });
      });
    });
  });
  return out;
}

export function planAddDays(stamp, n) {
  const parts = String(stamp).split('-').map(Number);
  const d = new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0, 0);
  d.setDate(d.getDate() + n);
  return d;
}

/* النهارده فين في الموسم؟ */
export function planLocate(plan, stamp) {
  if (!plan || !plan.start) return null;
  const diff = daysAgo(plan.start) - (stamp ? daysAgo(stamp) : 0);
  const flat = planWeeksFlat(plan);
  if (diff < 0) return { before: true, days: -diff, flat: flat };
  const wn = Math.floor(diff / 7);
  if (wn >= flat.length) return { after: true, flat: flat };
  const entry = flat[wn];
  const slot = diff % 7;
  const key = entry.week.days[slot] || '';
  return { entry: entry, slot: slot, key: key, session: key ? plan.sessions[key] || null : null, flat: flat, total: flat.length };
}

/* بعد أي تغيير: عناصر المجموعة الواحدة تتجمّع ورا بعض (بترتيب أول ظهور) */
export function planNormalizeGroups(s) {
  if (!s.groups) s.groups = {};
  const used = {};
  s.items.forEach(function (it) { if (it.grp && s.groups[it.grp]) used[it.grp] = true; else delete it.grp; });
  Object.keys(s.groups).forEach(function (k) { if (!used[k]) delete s.groups[k]; });
  const out = [];
  const done = {};
  s.items.forEach(function (it) {
    if (!it.grp) { out.push(it); return; }
    if (done[it.grp]) return;
    done[it.grp] = true;
    s.items.filter(function (x) { return x.grp === it.grp; }).forEach(function (x) { out.push(x); });
  });
  s.items = out;
}

export function planToTemplate(plan, title) {
  const firstWeek = ((plan.periods[0] || {}).blocks || [])[0];
  const perWeek = firstWeek && firstWeek.weeks[0] ? firstWeek.weeks[0].days.filter(Boolean).length : 0;
  return {
    sport: plan.sport || '', level: plan.level || 'intermediate',
    title: title, goal: plan.goal || '', components: (plan.components || []).slice(),
    sessionsPerWeek: perWeek,
    periods: (plan.periods || []).map(function (p) {
      return {
        type: p.type, goal: p.goal || '', components: (p.components || []).slice(),
        blocks: (p.blocks || []).map(function (b) {
          return {
            name: b.name || '', goal: b.goal || '', components: (b.components || []).slice(),
            loads: b.weeks.map(function (w) { return Number(w.load) || 0; }),
            weekTypes: b.weeks.map(function (w) { return w.type || 'load'; }),
            pattern: ((b.weeks[0] || {}).days || ['', '', '', '', '', '', '']).slice(0, 7),
            weekDays: b.weeks.map(function (w) { return (w.days || []).slice(0, 7); })
          };
        })
      };
    }),
    sessions: JSON.parse(JSON.stringify(plan.sessions || {}))
  };
}
