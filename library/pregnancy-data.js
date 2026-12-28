/*
 * ADAM — الحمل: التمارين والأكل لكل شهر.
 * محتوى صحي = مسودة حتى يراجعه طبيب (والأعشاب يراجعها صيدلاني).
 * PREG_REVIEWED = false يُخفي القسم على adamxfit.com حتى تنتهي المراجعة.
 * لإضافة تمرين أو نصيحة: أضف سطرًا في المصفوفة المناسبة، ولا يلزم تعديل الشاشة.
 */
export const PREG_REVIEWED = false;

export const PREG_SOURCES = [
  ['ACOG — Physical Activity and Exercise During Pregnancy (Committee Opinion 804)', 'https://pubmed.ncbi.nlm.nih.gov/32217980/'],
  ['March of Dimes — Exercise during pregnancy', 'https://marchofdimes.org/pregnancy/exercise-during-pregnancy.aspx'],
  ['BMC Pregnancy and Childbirth — contraindications table', 'https://bmcpregnancychildbirth.biomedcentral.com/articles/10.1186/s12884-015-0556-6/tables/1'],
  ['NHS — Exercise in pregnancy', 'https://www.nhs.uk/pregnancy/keeping-well/exercise/'],
  ['NHS — Foods to avoid in pregnancy', 'https://www.nhs.uk/pregnancy/keeping-well/foods-to-avoid/'],
  ['NHS — Vitamins, supplements and nutrition', 'https://www.nhs.uk/pregnancy/keeping-well/vitamins-supplements-and-nutrition/'],
  ['US ODPHP — Nutrition during pregnancy', 'https://odphp.health.gov/news/202202/nutrition-during-pregnancy-support-healthy-mom-and-baby'],
  ['NIH ODS — Dietary supplements in pregnancy', 'https://ods.od.nih.gov/factsheets/Pregnancy-HealthProfessional/'],
  ['Pregnancy, Birth and Baby (Australia) — Herbal teas', 'https://www.pregnancybirthbaby.org.au/herbal-teas-during-pregnancy-and-breastfeeding'],
  ['MotherSafe (NSW) — Herbal medicines', 'https://www.seslhd.health.nsw.gov.au/sites/default/files/groups/Royal_Hospital_for_Women/Mothersafe/documents/MSHerbalApril2020.pdf'],
  ['UTEP — Herbs to avoid during pregnancy', 'https://www.utep.edu/herbal-safety/populations/herbs-to-avoid-during-pregnancy.html']
];

/* موانع: وجود أي منها يُخفي التمارين حتى يقرر الطبيب */
export const PREG_CONTRA = [
  ['heart', 'مرض قلب مؤثر أو مرض رئة يقيّد التنفس', 'Significant heart disease or restrictive lung disease'],
  ['cervix', 'قصور عنق الرحم أو ربط عنق الرحم', 'Cervical insufficiency or cerclage'],
  ['multi', 'حمل بتوأم أو أكثر مع خطر ولادة مبكرة', 'Twins or more with a risk of early labor'],
  ['bleed', 'نزيف مستمر في الشهور من الرابع إلى التاسع', 'Persistent bleeding in the 2nd or 3rd trimester'],
  ['previa', 'المشيمة المنزاحة بعد الأسبوع 26', 'Placenta previa after week 26'],
  ['preterm', 'ولادة مبكرة مهددة في الحمل الحالي', 'Preterm labor in this pregnancy'],
  ['waters', 'نزول ماء الجنين', 'Ruptured membranes (waters broken)'],
  ['bp', 'تسمم الحمل أو ضغط الحمل المرتفع', 'Preeclampsia or pregnancy high blood pressure'],
  ['anemia', 'أنيميا شديدة', 'Severe anemia']
];

export const PREG_STOP = [
  ['نزيف مهبلي أو نزول سائل', 'Vaginal bleeding or leaking fluid'],
  ['ألم في الصدر أو خفقان سريع أو ضيق تنفس غير معتاد', 'Chest pain, fast heartbeat or unusual breathlessness'],
  ['دوخة أو إحساس بالإغماء', 'Dizziness or feeling faint'],
  ['صداع', 'Headache'],
  ['ضعف في العضلات أو صعوبة في المشي', 'Muscle weakness or trouble walking'],
  ['ألم أو تورم في الساق (قد يكون جلطة)', 'Calf pain or swelling (possible clot)'],
  ['انقباضات منتظمة ومؤلمة', 'Regular painful contractions'],
  ['قلة حركة الجنين أو توقفها', 'Baby moving less or not moving']
];

export const PREG_RULES = [
  ['150 دقيقة أسبوعيًا من نشاط متوسط الشدة، مثل 30 دقيقة في 5 أيام. وإن لم تكوني تتمرنين من قبل فابدئي بعشر دقائق.', '150 minutes a week of moderate activity, such as 30 minutes on 5 days. If you are new to exercise, start with 10 minutes.'],
  ['مقياس الشدة المناسبة: تستطيعين الكلام ولا تستطيعين الغناء.', 'Right intensity: you can talk but not sing.'],
  ['اشربي الماء، وتجنبي الحر الشديد، ولا تتمرني على معدة فارغة.', 'Drink water, avoid heat, and do not exercise on an empty stomach.'],
  ['بعد الشهر الرابع لا تتمرني وأنتِ مستلقية على ظهرك.', 'After the 4th month, do not exercise lying flat on your back.'],
  ['تجنبي: الرياضات التي فيها احتكاك أو خطر سقوط، والقفز العنيف، والغوص، والمرتفعات العالية، واليوجا الساخنة.', 'Avoid contact sports, fall-risk activities, hard jumping, scuba diving, high altitude and hot yoga.']
];

/* t = الأثلاث المسموح فيها · pic = صورة حقيقية من صور ADAM إن وجدت */
export const PREG_EX = [
  { id: 'walk', t: [1, 2, 3], pic: 'assets/preg/walk.webp', ar: 'المشي', en: 'Walking', dose: ['10–30 دقيقة، معظم الأيام', '10–30 minutes, most days'], how: ['امشي بخطوة مريحة على أرض مستوية، بحذاء ثابت. ارفعي الشدة بالتدريج.', 'Walk at a comfortable pace on level ground in supportive shoes. Build up gradually.'] },
  { id: 'swim', t: [1, 2, 3], pic: 'assets/preg/swim.webp', ar: 'السباحة وتمارين الماء', en: 'Swimming and water exercise', dose: ['20–30 دقيقة، 2–3 مرات أسبوعيًا', '20–30 minutes, 2–3 times a week'], how: ['الماء يحمل وزنك ويريح المفاصل. تجنبي الماء الساخن والقفز في المسبح.', 'Water carries your weight and eases the joints. Avoid hot water and diving in.'] },
  { id: 'yoga', t: [1, 2, 3], pic: 'assets/preg/yoga.webp', ar: 'يوجا الحمل', en: 'Prenatal yoga', dose: ['20–30 دقيقة، 2–3 مرات أسبوعيًا', '20–30 minutes, 2–3 times a week'], how: ['مع مدربة مؤهلة للحمل. تجنبي الانبطاح، والالتواء العميق، والوقوف على قدم واحدة دون سند.', 'With a prenatal-qualified instructor. Avoid lying on your front, deep twists and unsupported balancing.'] },
  { id: 'bike', t: [1, 2, 3], pic: 'assets/preg/bike.webp', ar: 'الدراجة الثابتة', en: 'Stationary bike', dose: ['15–30 دقيقة، مقاومة خفيفة', '15–30 minutes, light resistance'], how: ['اضبطي المقعد والمقود حتى يبقى ظهرك مرتاحًا، ولا تقفي على الدواسات.', 'Set the seat and bars so your back is comfortable. Do not stand on the pedals.'] },
  { id: 'pelvic', t: [1, 2, 3], pic: 'assets/preg/pelvic.webp', ar: 'تمارين قاع الحوض (كيجل)', en: 'Pelvic floor (Kegel)', dose: ['10 انقباضات، 3 مرات يوميًا', '10 squeezes, 3 times a day'], how: ['شدّي العضلات كأنك تمنعين نزول البول، 5 ثوانٍ ثم أرخي 5 ثوانٍ، وتنفسي بشكل طبيعي.', 'Squeeze as if stopping urine for 5 seconds, relax 5 seconds, keep breathing.'] },
  { id: 'breath', t: [1, 2, 3], pic: 'assets/preg/breath.webp', ar: 'التنفس والاسترخاء', en: 'Breathing and relaxation', dose: ['5 دقائق يوميًا', '5 minutes a day'], how: ['اجلسي مستندة. شهيق من الأنف 4 ثوانٍ، وزفير ببطء 6 ثوانٍ.', 'Sit supported. Breathe in through the nose for 4 seconds, out slowly for 6.'] },
  { id: 'wallpush', t: [1, 2, 3], pic: 'assets/preg/wallpush.webp', ar: 'ضغط على الحائط', en: 'Wall push-up', dose: ['2 مجموعة × 10', '2 sets × 10'], how: ['كفّان على الحائط بعرض الكتفين، الجسم مستقيم، اقتربي من الحائط ثم ادفعي.', 'Hands on the wall at shoulder width, body straight, lean in and push back.'] },
  { id: 'sit2stand', t: [1, 2, 3], pic: 'assets/preg/sit2stand.webp', ar: 'القيام من الكرسي', en: 'Chair sit-to-stand', dose: ['2 مجموعة × 8–10', '2 sets × 8–10'], how: ['من كرسي ثابت، القدمان أوسع قليلًا من الحوض، قومي واجلسي ببطء وأنتِ تزفرين مع القيام.', 'From a stable chair, feet a little wider than hips, stand and sit slowly, exhaling as you rise.'] },
  { id: 'row', t: [1, 2, 3], pic: 'assets/preg/row.webp', ar: 'سحب بالأستك وأنتِ جالسة', en: 'Seated band row', dose: ['2 مجموعة × 10–12', '2 sets × 10–12'], how: ['اجلسي معتدلة، اسحبي الأستك نحو الخصر وقرّبي لوحي الكتف.', 'Sit tall, pull the band to your waist and draw the shoulder blades together.'] },
  { id: 'catcow', t: [1, 2, 3], pic: 'assets/preg/catcow.webp', ar: 'القط والبقرة على أربع', en: 'Cat-cow on all fours', dose: ['8–10 مرات ببطء', '8–10 slow reps'], how: ['على اليدين والركبتين، قوّسي ظهرك لأعلى برفق ثم أعيديه مستقيمًا. يخفف ألم أسفل الظهر.', 'On hands and knees, gently round your back, then return to flat. Eases low back ache.'] },
  { id: 'sideleg', t: [1, 2, 3], pic: 'assets/preg/sideleg.webp', ar: 'رفع الرجل وأنتِ على جنبك', en: 'Side-lying leg lift', dose: ['10 لكل جانب', '10 each side'], how: ['استلقي على جنبك مع وسادة تحت البطن، وارفعي الرجل العليا برفق.', 'Lie on your side with a pillow under the bump and gently lift the top leg.'] },
  { id: 'calf', t: [1, 2, 3], pic: 'assets/preg/calf.webp', ar: 'الوقوف على أطراف الأصابع مع سند', en: 'Supported calf raise', dose: ['2 مجموعة × 12', '2 sets × 12'], how: ['أمسكي بالحائط أو كرسي، ارفعي الكعبين ثم أنزليهما. يساعد على حركة الدم في الساقين.', 'Hold a wall or chair, raise the heels and lower. Helps blood flow in the legs.'] },
  { id: 'bridge', t: [1], pic: 'assets/preg/bridge.webp', ar: 'رفع الحوض (الشهور الأولى فقط)', en: 'Glute bridge (first months only)', dose: ['2 مجموعة × 10', '2 sets × 10'], how: ['على ظهرك والركبتان مثنيتان، ارفعي الحوض ثم أنزليه. يتوقف بعد الشهر الرابع لأنه استلقاء على الظهر.', 'On your back with knees bent, lift and lower the hips. Stop after month 4 because it is done lying on your back.'] }
];

export const PREG_NUTRI = [
  ['حمض الفوليك 400 ميكروجرام يوميًا، ويُفضّل قبل الحمل وحتى الأسبوع 12. بعض الحالات تحتاج جرعة أعلى يحددها الطبيب.', 'Folic acid 400 mcg daily, ideally from before pregnancy until week 12. Some women need a higher dose set by the doctor.'],
  ['فيتامين د 10 ميكروجرام يوميًا، أو حسب تحليل الطبيب.', 'Vitamin D 10 mcg daily, or as your doctor advises from your tests.'],
  ['الحديد (نحو 27 مجم يوميًا من الأكل والمكمل): لحم مطهو جيدًا، عدس، خضار ورقية، ومعها فيتامين ج لامتصاص أفضل. المكمل بوصف الطبيب.', 'Iron (about 27 mg a day from food and supplement): well-cooked meat, lentils, leafy greens, with vitamin C. Supplement only as prescribed.'],
  ['الكالسيوم (1000 مجم يوميًا): لبن وزبادي وجبن من لبن مبستر.', 'Calcium (1000 mg a day): milk, yogurt and cheese from pasteurised milk.'],
  ['اليود: ملح طعام مدعم باليود، ولبن وبيض وسمك.', 'Iodine: iodised salt, dairy, eggs and fish.'],
  ['السمك المطهو مرتين أسبوعيًا مفيد. تجنبي الأنواع عالية الزئبق (القرش، أبو سيف، المارلين).', 'Cooked fish twice a week is good. Avoid high-mercury fish (shark, swordfish, marlin).'],
  ['لا تتناولي مكمل فيتامين أ أو زيت كبد الحوت، ولا الكبدة ومنتجاتها.', 'No vitamin A supplements or cod liver oil, and no liver or liver products.']
];

export const PREG_AVOID = [
  ['الكبدة ومنتجاتها (فيتامين أ مرتفع)', 'Liver and liver products (high vitamin A)'],
  ['اللحوم والدواجن والمأكولات البحرية النيئة أو غير المستوية', 'Raw or undercooked meat, poultry and seafood'],
  ['الفسيخ والرنجة والأسماك المملحة أو المدخنة دون طهي', 'Feseekh, herring and other salted or smoked fish eaten uncooked'],
  ['البيض النيء أو السائل، والمايونيز المنزلي', 'Raw or runny egg, homemade mayonnaise'],
  ['اللبن والجبن غير المبستر، والمِش، والقشطة البلدي غير المغلية', 'Unpasteurised milk and cheese, mish, unboiled farm cream'],
  ['اللانشون والبسطرمة دون تسخين حتى البخار', 'Cold cuts and basterma unless heated until steaming'],
  ['العصائر والقصب من الباعة دون ضمان النظافة والبسترة', 'Street juices and sugarcane juice with no hygiene or pasteurisation guarantee'],
  ['الكحول', 'Alcohol']
];

/* المشاريب: l = ok / limit / avoid */
export const PREG_DRINKS = [
  { l: 'avoid', ar: 'العرقسوس', en: 'Liquorice root (erk sous)', why: ['تنصح NHS بتجنبه.', 'The NHS advises avoiding it.'] },
  { l: 'avoid', ar: 'الحلبة', en: 'Fenugreek', why: ['ضمن الأعشاب التي يُنصح بتجنبها في الحمل.', 'On the list of herbs to avoid in pregnancy.'] },
  { l: 'avoid', ar: 'المرمرية (الميرمية)', en: 'Sage tea', why: ['احتياطًا حتى يقرر الطبيب أو الصيدلاني.', 'As a precaution until your doctor or pharmacist decides.'] },
  { l: 'avoid', ar: 'الكركديه', en: 'Hibiscus', why: ['لا توجد أدلة كافية على أمانه، فتجنبيه حتى يوافق الطبيب.', 'Not enough safety evidence, so avoid unless your doctor agrees.'] },
  { l: 'avoid', ar: 'أعشاب التخسيس والديتوكس والملينات (مثل السنا)', en: 'Slimming, detox and laxative herbs (such as senna)', why: ['غير مأمونة ومحتواها غير معروف.', 'Not safe, and their contents are unclear.'] },
  { l: 'avoid', ar: 'مشروبات الطاقة والكحول', en: 'Energy drinks and alcohol', why: ['كافيين ومنبهات مرتفعة، والكحول يضر الجنين.', 'High caffeine and stimulants; alcohol harms the baby.'] },
  { l: 'limit', ar: 'القهوة والشاي والشاي الأخضر والكولا', en: 'Coffee, tea, green tea and cola', why: ['الحد 200 مجم كافيين يوميًا من كل المصادر (فنجان قهوة سريعة نحو 100، وكوب شاي نحو 75).', 'Limit 200 mg caffeine a day from all sources (instant coffee about 100, tea about 75).'] },
  { l: 'limit', ar: 'القرفة', en: 'Cinnamon', why: ['كرشة في الأكل لا بأس، أما مشروب القرفة المركز فتجنبيه.', 'A pinch in food is fine; avoid strong cinnamon drinks.'] },
  { l: 'limit', ar: 'الينسون والنعناع والبابونج', en: 'Anise, mint and chamomile', why: ['لا يزيد المجموع على كوبين يوميًا، والبابونج والينسون بعد سؤال الطبيب.', 'No more than 2 cups a day in total; ask your doctor about chamomile and anise.'] },
  { l: 'limit', ar: 'الزنجبيل', en: 'Ginger', why: ['يساعد على الغثيان، بنحو جرام واحد يوميًا دون زيادة.', 'May ease nausea, about 1 g a day and no more.'] },
  { l: 'ok', ar: 'الماء واللبن المبستر والزبادي والعيران', en: 'Water, pasteurised milk, yogurt and ayran', why: ['أفضل المشاريب.', 'The best choices.'] },
  { l: 'ok', ar: 'عصائر الفاكهة الطازجة في البيت', en: 'Fresh fruit juice made at home', why: ['بفاكهة مغسولة جيدًا، وكوب صغير لأن سكرها مرتفع. ومع سكري الحمل اسألي الطبيب.', 'Wash fruit well and keep to a small glass; with gestational diabetes ask your doctor.'] }
];

export const PREG_SOURCES_NOTE = ['محتوى تعليمي عام، ولا يغني عن طبيبك. راجعي المصادر أسفل الصفحة.', 'General education, not a substitute for your doctor. Sources are listed below.'];

/* لكل شهر: ex = تمارين الأسبوع · day = يوم أكل مقترح من وصفات ADAM */
const M = (n, t, ar, en, ex, day, eat) => ({ n, t, ar, en, ex, day, eat });
export const PREG_MONTHS = [
  M(1, 1, 'ابدئي بهدوء. المشي والتنفس وقاع الحوض.', 'Start gently: walking, breathing and pelvic floor.', ['walk', 'pelvic', 'breath', 'bridge', 'catcow'], ['r_foul_light', 'r_greek_bowl', 'r_chicken_brown_rice', 'r_dr_dates_milk', 'r_sp_lentil_egyptian'], ['حمض الفوليك يوميًا من الآن.', 'Take folic acid every day from now.']),
  M(2, 1, 'الغثيان والتعب شائعان، فقللي المدة إن لزم.', 'Nausea and tiredness are common; shorten sessions if needed.', ['walk', 'pelvic', 'breath', 'swim', 'wallpush'], ['r_oats_banana', 'r_banana_pb', 'r_sp_chicken_veg', 'r_cucumber_yogurt', 'r_cottage_veg'], ['للغثيان: وجبات صغيرة كل 2–3 ساعات، وأكل جاف قبل القيام من السرير.', 'For nausea: small meals every 2–3 hours, and something dry before getting up.']),
  M(3, 1, 'حافظي على نشاط منتظم بشدة متوسطة.', 'Keep regular moderate activity.', ['walk', 'swim', 'sit2stand', 'row', 'pelvic', 'bridge'], ['r_spinach_eggah', 'r_hummus_veg', 'r_ar_mujaddara', 'r_dr_banana_oats', 'r_sp_veg_egyptian'], ['اطبخي البيض حتى يتماسك تمامًا.', 'Cook eggs until fully set.']),
  M(4, 2, 'غالبًا تتحسن الطاقة. توقفي عن تمارين الاستلقاء على الظهر.', 'Energy often improves. Stop exercises lying on your back.', ['walk', 'swim', 'bike', 'sit2stand', 'wallpush', 'row', 'catcow', 'pelvic'], ['r_ar_foul_iskandarani', 'r_dates_pb', 'r_ar_sayadeya', 'r_dr_mango_lassi', 'r_sp_freekeh'], ['تحتاجين من هذا الشهر نحو 340 سعرة إضافية يوميًا من أكل مغذٍّ.', 'From about now you need roughly 340 extra kcal a day from nutritious food.']),
  M(5, 2, 'أفضل وقت لتمارين القوة الخفيفة.', 'A good time for light strength work.', ['walk', 'swim', 'yoga', 'sit2stand', 'row', 'sideleg', 'calf', 'pelvic'], ['r_ar_belila', 'r_egg_almonds', 'r_ar_freekeh_chicken', 'r_dr_dates_milk', 'r_cucumber_yogurt'], ['ركّزي على الحديد والكالسيوم.', 'Focus on iron and calcium.']),
  M(6, 2, 'انتبهي للتوازن، وتمرني بجانب سند.', 'Watch your balance; keep support nearby.', ['walk', 'swim', 'yoga', 'wallpush', 'row', 'catcow', 'sideleg', 'pelvic'], ['r_hummus_plate', 'r_ar_khoshaf', 'r_ar_warak_enab', 'r_ar_lemon_mint', 'r_sp_spinach'], ['للإمساك: ماء كثير وخضار وحبوب كاملة.', 'For constipation: plenty of water, vegetables and whole grains.']),
  M(7, 3, 'قللي الشدة حسب راحتك.', 'Ease the intensity to what feels comfortable.', ['walk', 'swim', 'sit2stand', 'catcow', 'pelvic', 'breath', 'calf'], ['r_oats_banana', 'r_ar_rice_pudding', 'r_ar_shish_tawook', 'r_dr_banana_oats', 'r_sp_zucchini'], ['تحتاجين نحو 450 سعرة إضافية يوميًا.', 'You need roughly 450 extra kcal a day.']),
  M(8, 3, 'جلسات أقصر وأكثر، مع تمارين التنفس.', 'Shorter, more frequent sessions, plus breathing.', ['walk', 'swim', 'yoga', 'catcow', 'pelvic', 'breath', 'row'], ['r_greek_bowl', 'r_dates_pb', 'r_ar_dawood_basha', 'r_dr_dates_milk', 'r_sp_pumpkin'], ['للحموضة: وجبات صغيرة، ولا تستلقي بعد الأكل مباشرة، وقللي المقليات.', 'For heartburn: small meals, do not lie down right after eating, fewer fried foods.']),
  M(9, 3, 'مشي خفيف وتنفس واستعداد للولادة.', 'Light walking, breathing and getting ready for birth.', ['walk', 'pelvic', 'breath', 'catcow', 'sideleg'], ['r_ar_belila', 'r_banana_pb', 'r_ar_sayadeya', 'r_cucumber_yogurt', 'r_sp_lentil_egyptian'], ['جهّزي وجبات خفيفة سهلة لأيام الولادة، واسألي طبيبك عن التمر في الأسابيع الأخيرة.', 'Prepare easy snacks for the birth days, and ask your doctor about dates in the last weeks.'])
];

export const pregMonthOfWeek = (w) => (!w ? 1 : Math.min(9, Math.max(1, Math.ceil(w / 4.45))));
