/*
 * ADAM — مكتبة المكملات: إضافات
 *
 * نفس قواعد المكتبة الأساسية: مرجع تعليمي للمدرب والمتخصص، مش وصفة
 * طبية. الجرعات هي المدى الشائع للبالغ السليم. أي حد عنده مرض مزمن أو
 * بياخد أدوية أو حامل/مرضعة يرجع لطبيب أو صيدلي قبل أي مكمل.
 *
 * للرياضي اللي بيتعمله كشف منشطات: أي مكمل ممكن يكون ملوّث بمادة
 * ممنوعة، فالأفضل منتج عليه اختبار طرف ثالث (Informed Sport أو NSF
 * Certified for Sport)، والمسؤولية في الآخر على اللاعب.
 *
 * نفس المفاتيح: id, cat, icon, grade, ar, en, dose, when, use, care
 */

export const SUPPLEMENT_LIBRARY_EXTRA = [

  /* ---------------- بروتينات ---------------- */
  {
    id: 'sup_eaa', cat: 'protein', icon: '', grade: 'limited',
    ar: 'أحماض أمينية أساسية (EAA)', en: 'Essential amino acids (EAAs)',
    dose: { ar: '10–15 جم (تحتوي على نحو 2–3 جم ليوسين)', en: '10–15 g (providing about 2–3 g leucine)' },
    when: { ar: 'حول التمرين، أو مع وجبة نباتية بروتينها ضعيف', en: 'Around training, or alongside a low-protein plant-based meal' },
    use: { ar: 'تحفّز بناء العضلة أفضل من BCAA لأنها تحتوي على الأحماض الأساسية التسعة — مفيدة إذا لم يستطع الشخص تناول وجبة بروتين كاملة', en: 'Stimulates muscle protein synthesis better than BCAAs because it contains all nine essential amino acids — useful when a full protein meal is not practical' },
    care: { ar: 'إذا كان البروتين اليومي كافيًا ففائدتها الإضافية صغيرة جدًا، والواي أرخص ويعطي الأحماض نفسها. ومن لديه مرض في الكلى أو الكبد أو مرض وراثي في التمثيل الغذائي (مثل الفينيل كيتونيوريا) يستشير طبيبه. للرياضي: اختر منتجًا خضع لاختبار طرف ثالث مثل Informed Sport.', en: 'With adequate daily protein the added benefit is very small, and whey is cheaper and supplies the same amino acids. Anyone with kidney or liver disease, or an inherited metabolic disorder such as phenylketonuria, should ask their doctor. Tested athletes: choose a third-party tested product (e.g. Informed Sport).' }
  },
  {
    id: 'sup_egg_protein', cat: 'protein', icon: '', grade: 'moderate',
    ar: 'بروتين بياض البيض', en: 'Egg white protein',
    dose: { ar: '25–40 جم للجرعة', en: '25–40 g per serving' },
    when: { ar: 'مثل الواي — بعد التمرين أو لسد احتياج اليوم', en: 'Same as whey — after training or to reach the daily target' },
    use: { ar: 'بروتين حيواني كامل وخالٍ من اللاكتوز، وبديل جيد لمن لديه مشكلة مع الألبان من غير النباتيين', en: 'A complete, lactose-free animal protein — a good option for someone who reacts to dairy but is not vegetarian' },
    care: { ar: 'ممنوع تمامًا لمن لديه حساسية من البيض. ومن لديه مرض كلى مزمن يحدد كمية البروتين مع طبيبه. والبيض الحقيقي أرخص بكثير. للرياضي: منتج خضع لاختبار طرف ثالث.', en: 'Strictly avoid with an egg allergy. Anyone with chronic kidney disease should set protein intake with their doctor. Whole eggs are far cheaper. Tested athletes: use a third-party tested product.' }
  },

  /* ---------------- أداء وقوة ---------------- */
  {
    id: 'sup_carb_gel', cat: 'performance', icon: '', grade: 'strong',
    ar: 'جِل كربوهيدرات', en: 'Carbohydrate gels',
    dose: { ar: 'الجل الواحد 20–30 جم كربوهيدرات؛ والهدف 30–60 جم في الساعة، وحتى 90 جم في الساعة لمن اعتاد عليه (جلوكوز + فركتوز)', en: 'One gel is 20–30 g carbs; aim for 30–60 g per hour, up to 90 g per hour in a trained gut (glucose + fructose)' },
    when: { ar: 'أثناء المجهود الذي يتجاوز 60–90 دقيقة، كل 20–30 دقيقة مع رشفات من الماء', en: 'During efforts longer than 60–90 minutes, every 20–30 minutes with sips of water' },
    use: { ar: 'يحافظ على سكر الدم ومخزون الجلايكوجين في الماراثون وسباقات الدراجات والترايثلون', en: 'Maintains blood glucose and glycogen in marathons, cycling races and triathlon' },
    care: { ar: 'يجب تجربته في التمرين أولًا حتى تعتاد عليه المعدة — لا يوم السباق. تناوله مع الماء لا مع مشروب رياضي مركّز حتى لا يسبب مغصًا. ومريض السكر يحسبه مع طبيبه. وبعض الأنواع تحتوي على كافيين، فاحسبه ضمن جرعة الكافيين. للرياضي: منتج خضع لاختبار طرف ثالث.', en: 'Trial it in training so the gut adapts — never first on race day. Take it with water, not a concentrated sports drink, to avoid gut cramps. People with diabetes should plan it with their doctor. Some gels contain caffeine — count it in the total caffeine dose. Tested athletes: use a third-party tested product.' }
  },
  {
    id: 'sup_ketone_ester', cat: 'performance', icon: '', grade: 'limited',
    ar: 'كيتون إستر', en: 'Ketone esters',
    dose: { ar: 'نحو 0.3–0.5 جم لكل كيلو (غالبًا 25 جم للجرعة)', en: 'About 0.3–0.5 g per kg (often 25 g per serving)' },
    when: { ar: 'قبل المجهود بـ 30–60 دقيقة، أو بعده في بعض بروتوكولات الاستشفاء', en: '30–60 minutes before exercise, or afterwards in some recovery protocols' },
    use: { ar: 'يرفع الكيتونات في الدم كمصدر بديل للطاقة — والأبحاث على الأداء متضاربة ومعظمها لا يُظهر تحسنًا', en: 'Raises blood ketones as an alternative fuel — performance research is mixed and mostly shows no gain' },
    care: { ar: 'غالٍ جدًا وطعمه صعب ويسبب اضطرابًا في المعدة. ويُمنع على مريض السكر استعماله دون طبيب لأنه يربك قراءة الكيتونات. وليس للحامل أو المرضعة. وهو غير ممنوع في كشف المنشطات، لكن اختر منتجًا خضع لاختبار طرف ثالث.', en: 'Very expensive, unpleasant tasting and often causes gut upset. People with diabetes must not use it without a doctor, as it confuses ketone monitoring. Not for pregnancy or breastfeeding. Not prohibited in sport, but choose a third-party tested product.' }
  },
  {
    id: 'sup_taurine', cat: 'performance', icon: '', grade: 'limited',
    ar: 'تورين', en: 'Taurine',
    dose: { ar: '1–3 جم', en: '1–3 g' },
    when: { ar: 'قبل التمرين بـ 1–2 ساعة', en: '1–2 hours before training' },
    use: { ar: 'موجود في مشروبات الطاقة، وعليه أبحاث صغيرة في التحمّل وألم العضلات — والنتائج غير ثابتة', en: 'Found in energy drinks, with small studies on endurance and muscle soreness — results are inconsistent' },
    care: { ar: 'آمن غالبًا حتى 3 جم يوميًا. قد يخفض الضغط قليلًا، فمن يتناول دواءً للضغط يستشير طبيبه. والمشكلة الحقيقية في مشروبات الطاقة هي الكافيين والسكر وليس التورين. ويتجنبه مريض الكلى والحامل والمرضعة. للرياضي: منتج خضع لاختبار طرف ثالث.', en: 'Generally safe up to 3 g a day. May lower blood pressure slightly, so anyone on blood-pressure medication should ask their doctor. In energy drinks the real concern is the caffeine and sugar, not the taurine. Avoid with kidney disease and in pregnancy or breastfeeding. Tested athletes: use a third-party tested product.' }
  },
  {
    id: 'sup_tyrosine', cat: 'performance', icon: '', grade: 'limited',
    ar: 'إل تيروزين', en: 'L-tyrosine',
    dose: { ar: '100–150 مجم لكل كيلو (أي نحو 7–10 جم لشخص وزنه 70 كيلو)', en: '100–150 mg per kg (about 7–10 g for a 70 kg person)' },
    when: { ar: 'قبل المجهود بساعة، في ظروف ضغط مثل الحر الشديد أو قلة النوم', en: 'One hour before, under stress such as severe heat or sleep loss' },
    use: { ar: 'قد يحافظ على التركيز والذاكرة تحت الضغط — وتأثيره على الأداء البدني نفسه ضعيف', en: 'May preserve focus and working memory under stress — effect on physical performance itself is weak' },
    care: { ar: 'ممنوع مع أدوية الاكتئاب من نوع MAOI (قد يرفع الضغط بشكل خطير). ومن لديه فرط نشاط الغدة الدرقية أو يتناول هرمون الغدة (ليفوثيروكسين) أو ليفودوبا يستشير طبيبه. وقد يسبب صداعًا لمن لديه صداع نصفي. وليس للحامل أو المرضعة. للرياضي: منتج خضع لاختبار طرف ثالث.', en: 'Contraindicated with MAOI antidepressants (risk of a dangerous blood-pressure rise). Anyone with an overactive thyroid, or taking thyroid hormone (levothyroxine) or levodopa, should ask their doctor. May trigger migraine. Not for pregnancy or breastfeeding. Tested athletes: use a third-party tested product.' }
  },
  {
    id: 'sup_sodium_phosphate', cat: 'performance', icon: '', grade: 'limited',
    ar: 'فوسفات الصوديوم', en: 'Sodium phosphate',
    dose: { ar: '50 مجم لكل كيلو من الكتلة العضلية يوميًا (نحو 3–4 جم) مقسّمة على 3–4 جرعات', en: '50 mg per kg fat-free mass daily (about 3–4 g), split into 3–4 doses' },
    when: { ar: 'لمدة 3–6 أيام قبل المنافسة', en: 'For 3–6 days before competition' },
    use: { ar: 'قد يحسّن أداء التحمّل واستهلاك الأكسجين، لكن الأبحاث قليلة ومتضاربة', en: 'May improve endurance performance and oxygen uptake, but the research is small and mixed' },
    care: { ar: 'ممنوع تمامًا لمريض الكلى. ويسبب اضطرابًا في المعدة وإسهالًا. وفيه صوديوم عالٍ فلا يناسب مريض الضغط أو القلب. لا تتناوله مع الكالسيوم في الوقت نفسه. وهو غير ممنوع في كشف المنشطات، لكن اختر منتجًا خضع لاختبار طرف ثالث.', en: 'Strictly avoid with kidney disease. Causes gut upset and diarrhoea. High in sodium, so unsuitable with hypertension or heart disease. Do not take at the same time as calcium. Not prohibited in sport, but choose a third-party tested product.' }
  },
  {
    id: 'sup_test_booster', cat: 'performance', icon: '', grade: 'limited',
    ar: 'رافعات التستوستيرون (تريبيولس، تونجكات علي، حلبة)', en: 'Testosterone boosters (tribulus, tongkat ali, fenugreek)',
    dose: { ar: '—', en: '—' },
    when: { ar: '—', en: '—' },
    use: { ar: 'تُباع على أنها ترفع التستوستيرون وتبني العضلة — ولا دليل على أنها تزيد العضلة أو القوة عند الرجل السليم', en: 'Sold as raising testosterone and muscle — in healthy men there is no evidence they increase muscle or strength' },
    care: { ar: 'من أخطر الفئات في كشف المنشطات: وُجدت في منتجات كثيرة منها ستيرويدات أو بروهورمونات غير مكتوبة على العبوة. وإذا ظهرت أعراض نقص الهرمون فالحل تحليل وطبيب ذكورة أو غدد، لا مكمل. والحلبة تخفض السكر وقد تتداخل مع مسيّلات الدم. ورُصد أذى للكبد مع بعض الخلطات. ممنوعة للحامل، ولا تناسب مرضى البروستاتا أو الأورام الهرمونية. للرياضي: إن كان لا بد منها، فمنتج خضع لاختبار طرف ثالث مثل Informed Sport فقط.', en: 'One of the riskiest categories for doping: many products have been found to contain undeclared steroids or prohormones. Symptoms of low testosterone need a blood test and a doctor, not a supplement. Fenugreek lowers blood glucose and may interact with blood thinners. Liver injury has been reported with some blends. Avoid in pregnancy and with prostate disease or hormone-sensitive cancers. Tested athletes: if used at all, only a third-party tested product such as Informed Sport.' }
  },

  /* ---------------- فيتامينات ---------------- */
  {
    id: 'sup_folate', cat: 'vitamin', icon: '', grade: 'strong',
    ar: 'حمض الفوليك', en: 'Folic acid',
    dose: { ar: '400 ميكروجرام يوميًا (وقد يزيدها الطبيب في حالات معيّنة)', en: '400 mcg daily (a doctor may prescribe more in specific cases)' },
    when: { ar: 'قبل الحمل بشهر على الأقل وحتى نهاية الأشهر الأولى — في أي وقت من اليوم', en: 'From at least one month before conception through early pregnancy — any time of day' },
    use: { ar: 'يقلل خطر عيوب الأنبوب العصبي عند الجنين — وهو ضروري لأي امرأة تخطط للحمل', en: 'Reduces the risk of neural tube defects in the baby — essential for any woman planning a pregnancy' },
    care: { ar: 'الجرعات العالية قد تخفي نقص ب12، فيُجري النباتي تحليل ب12. ويتداخل مع الميثوتريكسات وبعض أدوية الصرع (مثل الفينيتوين) — لا بد من الطبيب. وخارج الحمل تكفي الخضار الورقية والبقوليات معظم الناس.', en: 'High doses can mask B12 deficiency, so vegetarians should have B12 checked. Interacts with methotrexate and some antiepileptics (e.g. phenytoin) — needs a doctor. Outside pregnancy planning, leafy greens and legumes cover most people.' }
  },
  {
    id: 'sup_vit_k2', cat: 'vitamin', icon: '', grade: 'limited',
    ar: 'فيتامين ك2 (MK-7)', en: 'Vitamin K2 (MK-7)',
    dose: { ar: '90–180 ميكروجرام', en: '90–180 mcg' },
    when: { ar: 'مع وجبة فيها دهون، وغالبًا مع فيتامين د', en: 'With a meal containing fat, often alongside vitamin D' },
    use: { ar: 'يُباع لصحة العظام وتوجيه الكالسيوم — والدليل على تقليل الكسور ما زال محدودًا', en: 'Sold for bone health and calcium handling — evidence for fewer fractures is still limited' },
    care: { ar: 'ممنوع تمامًا لمن يتناول الوارفارين (ماريفان) دون طبيبه، لأنه يُبطل مفعول الدواء ويرفع خطر الجلطات. ومسيّلات الدم الأحدث تُراجَع مع الطبيب أيضًا. والحامل والمرضعة تكتفيان بالطعام.', en: 'Strictly avoid on warfarin without the prescribing doctor, as it counteracts the drug and raises clot risk. Newer blood thinners should also be reviewed with the doctor. In pregnancy and breastfeeding stick to food sources.' }
  },
  {
    id: 'sup_vit_e', cat: 'vitamin', icon: '', grade: 'limited',
    ar: 'فيتامين هـ (E)', en: 'Vitamin E',
    dose: { ar: 'الاحتياج 15 مجم يوميًا من الطعام؛ ولا جرعة روتينية إلا لنقص مثبت وبقرار من الطبيب', en: 'The need is 15 mg daily from food; no routine supplement dose unless a confirmed deficiency and a doctor\'s decision' },
    when: { ar: 'مع وجبة فيها دهون', en: 'With a meal containing fat' },
    use: { ar: 'مضاد أكسدة — تغطيه المكسرات والبذور والزيوت بسهولة، ولا فائدة رياضية من المكمل', en: 'An antioxidant — nuts, seeds and oils cover it easily, and the supplement brings no sports benefit' },
    care: { ar: 'الجرعات العالية (400 وحدة فأكثر) مرتبطة بزيادة خطر النزيف وقد تقلل تكيّف الجسم مع التدريب. ويتعارض مع مسيّلات الدم ومضادات الصفائح. ويُوقف قبل أي عملية. ولا تتناول الحامل جرعات عالية.', en: 'High doses (400 IU and above) are linked to higher bleeding risk and may blunt training adaptation. Interacts with blood thinners and antiplatelet drugs. Stop before any surgery. No high doses in pregnancy.' }
  },

  /* ---------------- معادن ---------------- */
  {
    id: 'sup_iodine', cat: 'mineral', icon: '', grade: 'limited',
    ar: 'يود', en: 'Iodine',
    dose: { ar: '150 ميكروجرام يوميًا (الحامل والمرضعة تحتاجان أكثر — بقرار من الطبيب)', en: '150 mcg daily (pregnancy and breastfeeding need more — per doctor)' },
    when: { ar: 'مع الطعام', en: 'With food' },
    use: { ar: 'ضروري لهرمونات الغدة الدرقية — والملح المدعّم باليود في مصر يغطي حاجة معظم الناس', en: 'Essential for thyroid hormones — iodised salt in Egypt covers most people' },
    care: { ar: 'الزيادة تسبب خللًا في الغدة تمامًا مثل النقص. ومن لديه أي مرض في الغدة الدرقية لا يتناوله إلا بإشراف طبيب الغدد. ويتداخل مع الأميودارون والليثيوم وأدوية الغدة. وقد تحتوي مكملات الطحالب البحرية (الكِلب) على جرعات ضخمة.', en: 'Too much disrupts the thyroid just like too little. Anyone with a thyroid condition should use it only through an endocrinologist. Interacts with amiodarone, lithium and thyroid medication. Kelp and seaweed supplements can contain very large doses.' }
  },
  {
    id: 'sup_potassium', cat: 'mineral', icon: '', grade: 'limited',
    ar: 'بوتاسيوم', en: 'Potassium',
    dose: { ar: 'من الطعام أساسًا (نحو 2600–3400 مجم يوميًا من كل المصادر)؛ والمكمل بقرار من الطبيب فقط', en: 'Mainly from food (about 2600–3400 mg daily from all sources); supplements only on medical advice' },
    when: { ar: 'مع الطعام', en: 'With food' },
    use: { ar: 'مهم للعضلة والقلب والضغط — والموز والبطاطس والبقوليات والخضار أفضل مصدر وأكثره أمانًا', en: 'Important for muscle, heart and blood pressure — bananas, potatoes, legumes and vegetables are the best and safest sources' },
    care: { ar: 'زيادة البوتاسيوم في الدم قد تسبب اضطرابًا خطيرًا في ضربات القلب. وهو ممنوع كمكمل لمريض الكلى ولمن يتناول أدوية ضغط من نوع ACE أو ARB أو مدرّات حافظة للبوتاسيوم (مثل السبيرونولاكتون). وبدائل الملح قليلة الصوديوم فيها بوتاسيوم عالٍ — والتحذير نفسه ينطبق عليها.', en: 'High blood potassium can cause dangerous heart-rhythm problems. Not to be supplemented with kidney disease, or on ACE inhibitors, ARBs or potassium-sparing diuretics (e.g. spironolactone). Low-sodium salt substitutes are high in potassium — same warning.' }
  },

  /* ---------------- دهون صحية ---------------- */
  {
    id: 'sup_black_seed', cat: 'fat', icon: '', grade: 'limited',
    ar: 'زيت حبة البركة', en: 'Black seed oil (Nigella sativa)',
    dose: { ar: '1–3 جم يوميًا (نحو 1–2.5 مل)', en: '1–3 g daily (about 1–2.5 ml)' },
    when: { ar: 'مع الطعام', en: 'With food' },
    use: { ar: 'عليه أبحاث صغيرة في دهون الدم والسكر والالتهاب — ولا دليل على تحسين الأداء الرياضي', en: 'Small studies on blood lipids, glucose and inflammation — no evidence it improves sports performance' },
    care: { ar: 'قد يخفض السكر والضغط، فمن يتناول أدوية للسكر أو الضغط يراقب ويستشير طبيبه. وقد يتعارض مع مسيّلات الدم، ويُوقف قبل العمليات بأسبوعين. والزيت المركّز ليس للحامل. ورُصدت حالات أذى للكلى مع الجرعات العالية، فيتجنبه مريض الكلى أو الكبد.', en: 'Can lower blood glucose and blood pressure, so anyone on diabetes or blood-pressure medication should monitor and ask their doctor. May interact with blood thinners; stop two weeks before surgery. The concentrated oil is not for pregnancy. Kidney injury has been reported with high doses, so avoid with kidney or liver disease.' }
  },

  /* ---------------- مفاصل وأوتار ---------------- */
  {
    id: 'sup_boswellia', cat: 'joint', icon: '', grade: 'limited',
    ar: 'بوسويليا (اللبان الدكر)', en: 'Boswellia serrata (frankincense extract)',
    dose: { ar: '100–250 مجم مستخلص معياري غني بـ AKBA يوميًا', en: '100–250 mg of an AKBA-standardised extract daily' },
    when: { ar: 'مع الطعام، ولمدة 8–12 أسبوعًا قبل الحكم عليه', en: 'With food, for 8–12 weeks before judging it' },
    use: { ar: 'عليه أبحاث صغيرة في تقليل ألم خشونة الركبة — لا في الإصابات الرياضية الحادة', en: 'Small studies show reduced pain in knee osteoarthritis — not in acute sports injuries' },
    care: { ar: 'قد يسبب حموضة واضطرابًا في المعدة، وقد يتعارض مع مسيّلات الدم. وليس للحامل أو المرضعة. والألم المستمر في المفصل يحتاج إلى تشخيص أولًا.', en: 'May cause heartburn and gut upset. May interact with blood thinners. Not for pregnancy or breastfeeding. Persistent joint pain needs a diagnosis first.' }
  },
  {
    id: 'sup_uc2', cat: 'joint', icon: '', grade: 'limited',
    ar: 'كولاجين نوع 2 غير مُمسوخ (UC-II)', en: 'Undenatured type II collagen (UC-II)',
    dose: { ar: '40 مجم يوميًا (يعطي 10 مجم كولاجين نشط)', en: '40 mg daily (providing 10 mg active collagen)' },
    when: { ar: 'مرة واحدة يوميًا، ويُفضّل على معدة فارغة', en: 'Once daily, ideally on an empty stomach' },
    use: { ar: 'يعمل على مناعة المفصل بجرعة صغيرة جدًا — وعليه أبحاث قليلة في ألم الركبة', en: 'Acts on joint immune signalling at a tiny dose — limited research on knee pain' },
    care: { ar: 'يختلف عن الكولاجين المتحلل الذي يؤخذ بجرعة 15 جم — فلا يُستبدل أحدهما بالآخر. مصدره غضروف الدجاج، فيتجنبه من لديه حساسية من الدجاج أو البيض. ولا توجد بيانات كافية للحامل أو المرضعة.', en: 'Not the same as hydrolysed collagen taken at 15 g — they are not interchangeable. Sourced from chicken cartilage, so avoid with chicken or egg allergy. Not enough data for pregnancy or breastfeeding.' }
  },

  /* ---------------- استشفاء ونوم ---------------- */
  {
    id: 'sup_theanine', cat: 'recovery', icon: '', grade: 'limited',
    ar: 'إل ثيانين', en: 'L-theanine',
    dose: { ar: '100–200 مجم', en: '100–200 mg' },
    when: { ar: 'مع الكافيين صباحًا، أو قبل النوم بساعة', en: 'With caffeine in the morning, or one hour before bed' },
    use: { ar: 'قد يخفف التوتر ويقلل رعشة الكافيين — والدليل على النوم ضعيف', en: 'May ease tension and take the jittery edge off caffeine — sleep evidence is weak' },
    care: { ar: 'قد يخفض الضغط قليلًا، فمن يتناول دواءً للضغط أو منوّمات يستشير طبيبه أو الصيدلي. ولا توجد بيانات كافية للحامل أو المرضعة. للرياضي: منتج خضع لاختبار طرف ثالث.', en: 'May lower blood pressure slightly, so anyone on blood-pressure medication or sedatives should ask their doctor or pharmacist. Not enough data for pregnancy or breastfeeding. Tested athletes: use a third-party tested product.' }
  },
  {
    id: 'sup_glycine', cat: 'recovery', icon: '', grade: 'limited',
    ar: 'جلايسين', en: 'Glycine',
    dose: { ar: '3 جم', en: '3 g' },
    when: { ar: 'قبل النوم بساعة', en: 'One hour before bed' },
    use: { ar: 'عليه أبحاث صغيرة تشير إلى أنه يحسّن الإحساس بجودة النوم ويقلل التعب صباحًا', en: 'Small studies suggest better perceived sleep quality and less morning fatigue' },
    care: { ar: 'يقلل مفعول دواء الكلوزابين — فهو ممنوع معه. ولا توجد بيانات كافية للحامل أو المرضعة. وقلة النوم المستمرة تحتاج إلى ضبط المواعيد أو تقييم طبي، لا إلى مكمل.', en: 'Reduces the effect of clozapine — do not combine. Not enough data for pregnancy or breastfeeding. Ongoing poor sleep needs schedule changes or a medical review, not a supplement.' }
  },
  {
    id: 'sup_nac', cat: 'recovery', icon: '', grade: 'limited',
    ar: 'إن أسيتيل سيستين (NAC)', en: 'N-acetylcysteine (NAC)',
    dose: { ar: '600–1200 مجم يوميًا', en: '600–1200 mg daily' },
    when: { ar: 'مع الطعام، ولفترة قصيرة', en: 'With food, for short periods' },
    use: { ar: 'مضاد أكسدة يُباع للاستشفاء — والاستخدام اليومي الطويل قد يقلل تكيّف الجسم مع التدريب مثل جرعات فيتامين سي الضخمة', en: 'An antioxidant sold for recovery — long-term daily use may blunt training adaptation, like vitamin C mega-doses' },
    care: { ar: 'هو في مصر دواء (مذيب للبلغم) — استشر الصيدلي. ممنوع مع النيتروجلسرين (يسبب هبوطًا في الضغط وصداعًا شديدًا). وقد يسبب تقلصًا في الشعب الهوائية لمريض الربو، وغثيانًا واضطرابًا في المعدة. والحامل والمرضعة بإشراف الطبيب فقط.', en: 'In Egypt it is sold as a medicine (mucolytic) — consult the pharmacist. Do not combine with nitroglycerin (severe low blood pressure and headache). May trigger bronchospasm in asthma. Causes nausea and gut upset. Pregnancy and breastfeeding only with a doctor.' }
  },

  /* ---------------- هضم ---------------- */
  {
    id: 'sup_glutamine', cat: 'gut', icon: '', grade: 'limited',
    ar: 'جلوتامين', en: 'Glutamine',
    dose: { ar: '5–10 جم', en: '5–10 g' },
    when: { ar: 'مع الماء، في أي وقت', en: 'With water, any time' },
    use: { ar: 'يُباع للعضلة والمناعة — ولا دليل على أنه يبني العضلة، وعليه أبحاث قليلة في نفاذية الأمعاء أثناء مجهود التحمّل في الحر', en: 'Sold for muscle and immunity — no evidence it builds muscle; a little research on gut permeability during endurance work in heat' },
    care: { ar: 'ممنوع لمريض تليّف الكبد (قد يرفع الأمونيا ويسبب اضطرابًا في الوعي) ولمريض الكلى. ومن لديه صرع أو اضطراب ثنائي القطب يستشير طبيبه. وتتجنبه الحامل والمرضعة. للرياضي: منتج خضع لاختبار طرف ثالث.', en: 'Avoid with liver cirrhosis (can raise ammonia and cause confusion) and with kidney disease. Anyone with epilepsy or bipolar disorder should ask their doctor. Avoid in pregnancy and breastfeeding. Tested athletes: use a third-party tested product.' }
  },
  {
    id: 'sup_ginger', cat: 'gut', icon: '', grade: 'moderate',
    ar: 'زنجبيل (مستخلص أو كبسولات)', en: 'Ginger (extract or capsules)',
    dose: { ar: '1–2 جم يوميًا مقسّمة', en: '1–2 g daily, split' },
    when: { ar: 'قبل السفر أو مع الطعام', en: 'Before travel, or with food' },
    use: { ar: 'يقلل الغثيان ودوار الحركة، وعليه أبحاث صغيرة في ألم العضلات', en: 'Reduces nausea and motion sickness, with small studies on muscle soreness' },
    care: { ar: 'قد يتعارض مع مسيّلات الدم ومضادات الصفائح، ويخفض السكر مع أدوية السكر، وقد يزيد الحموضة. ومن لديه حصوات في المرارة يستشير طبيبه. وفي غثيان الحمل لا تتجاوز الجرعة 1 جم يوميًا، وبعد موافقة الطبيب.', en: 'May interact with blood thinners and antiplatelets, and lower glucose alongside diabetes medication. Can worsen heartburn. Anyone with gallstones should ask their doctor. For pregnancy nausea keep to 1 g a day or less, and only with the doctor\'s approval.' }
  },
  {
    id: 'sup_peppermint_oil', cat: 'gut', icon: '', grade: 'moderate',
    ar: 'زيت النعناع (كبسولات مغلّفة معويًا)', en: 'Peppermint oil (enteric-coated capsules)',
    dose: { ar: '180–225 مجم، 2–3 مرات يوميًا', en: '180–225 mg, 2–3 times daily' },
    when: { ar: 'قبل الطعام بنصف ساعة إلى ساعة', en: '30–60 minutes before meals' },
    use: { ar: 'يقلل المغص والانتفاخ في القولون العصبي', en: 'Reduces cramping and bloating in irritable bowel syndrome' },
    care: { ar: 'يزيد الارتجاع والحموضة. لا تكسر الكبسولة. ومضادات الحموضة ومثبطات مضخة البروتون (مثل الأوميبرازول) تذيب الغلاف مبكرًا — فاجعل بينهما ساعتين. ويتداخل مع السيكلوسبورين. ولا بد أن يشخّص الطبيب القولون العصبي أولًا. ولا توجد بيانات كافية للحامل.', en: 'Worsens reflux and heartburn. Do not break the capsule. Antacids and proton-pump inhibitors (e.g. omeprazole) dissolve the coating early — keep them two hours apart. Interacts with ciclosporin. IBS must be diagnosed by a doctor first. Not enough data for pregnancy.' }
  },

  /* ---------------- تحكم في الوزن ---------------- */
  {
    id: 'sup_cla', cat: 'weight', icon: '', grade: 'limited',
    ar: 'سي إل إيه (CLA)', en: 'Conjugated linoleic acid (CLA)',
    dose: { ar: '3–4 جم يوميًا', en: '3–4 g daily' },
    when: { ar: 'مع الوجبات', en: 'With meals' },
    use: { ar: 'يُباع لحرق الدهون — وتأثيره في الأبحاث ضئيل جدًا ولا قيمة عملية له مقارنة بالعجز في السعرات', en: 'Sold for fat loss — the effect in studies is tiny and of no practical value next to a calorie deficit' },
    care: { ar: 'قد يزيد مقاومة الإنسولين ودهون الكبد ويخفض الكوليسترول النافع في بعض الأبحاث — فيتجنبه مريض السكر أو الكبد الدهني. وقد يتعارض مع مسيّلات الدم. وليس للحامل أو المرضعة. للرياضي: منتج خضع لاختبار طرف ثالث.', en: 'Some studies show worse insulin resistance, more liver fat and lower HDL — avoid with diabetes or fatty liver. May interact with blood thinners. Not for pregnancy or breastfeeding. Tested athletes: use a third-party tested product.' }
  },
  {
    id: 'sup_berberine', cat: 'weight', icon: '', grade: 'limited',
    ar: 'بربرين', en: 'Berberine',
    dose: { ar: '500 مجم، 2–3 مرات يوميًا', en: '500 mg, 2–3 times daily' },
    when: { ar: 'مع الوجبات', en: 'With meals' },
    use: { ar: 'عليه أبحاث في تحسين سكر الدم ودهونه، واشتهر على وسائل التواصل كبديل للأدوية — وتأثيره على الوزن صغير', en: 'Some research on blood glucose and lipids, and hyped online as a drug alternative — its effect on weight is small' },
    care: { ar: 'ممنوع تمامًا للحامل والمرضعة (خطر على الجنين والرضيع). ويتداخل مع أدوية كثيرة: أدوية السكر (الميتفورمين، والإنسولين، والسلفونيل يوريا) وقد يسبب هبوطًا في السكر، والسيكلوسبورين، والأدوية التي يكسّرها الكبد — فلا بد من مراجعة الصيدلي. ويسبب إمساكًا واضطرابًا في المعدة. وليس بديلًا عن علاج السكر.', en: 'Strictly avoid in pregnancy and breastfeeding (risk to the baby). Interacts with many drugs: diabetes medication (metformin, insulin, sulfonylureas) with a risk of low blood glucose, ciclosporin, and drugs cleared by the liver — needs a pharmacist review. Causes constipation and gut upset. Not a replacement for diabetes treatment.' }
  },
  {
    id: 'sup_glucomannan', cat: 'weight', icon: '', grade: 'limited',
    ar: 'جلوكومانان (ألياف الكونجاك)', en: 'Glucomannan (konjac fibre)',
    dose: { ar: '1 جم قبل كل وجبة (3 جم يوميًا) مع كوب أو كوبين من الماء', en: '1 g before each meal (3 g daily) with one to two glasses of water' },
    when: { ar: 'قبل الوجبة بنصف ساعة', en: '30 minutes before a meal' },
    use: { ar: 'ألياف تنتفخ في المعدة وتعطي إحساسًا بالشبع — وتأثيرها على الوزن صغير ولا بد معها من عجز في السعرات', en: 'A fibre that swells in the stomach for fullness — the weight effect is small and only alongside a calorie deficit' },
    care: { ar: 'قد يسد الحلق أو المريء إذا أُخذ جافًا أو دون ماء كافٍ — فهو ممنوع لمن يعاني صعوبة في البلع. أبعده عن الأدوية بساعة على الأقل لأنه يقلل امتصاصها. ومع أدوية السكر قد يخفض السكر. ويسبب انتفاخًا في البداية.', en: 'Can block the throat or oesophagus if taken dry or without enough water — avoid with any swallowing difficulty. Keep at least one hour from medication, as it reduces absorption. May lower glucose alongside diabetes medication. Causes bloating at first.' }
  },

  /* ---------------- ترطيب وأملاح ---------------- */
  {
    id: 'sup_glycerol', cat: 'hydration', icon: '', grade: 'moderate',
    ar: 'جليسرول (فرط ترطيب)', en: 'Glycerol (hyperhydration)',
    dose: { ar: '1–1.2 جم لكل كيلو مع 25–35 مل ماء لكل كيلو', en: '1–1.2 g per kg with 25–35 ml water per kg' },
    when: { ar: 'قبل المنافسة بساعة ونصف إلى 3 ساعات، في سباقات التحمّل الطويلة في الحر', en: '1.5–3 hours before competition, for long endurance events in the heat' },
    use: { ar: 'يجعل الجسم يحتفظ بماء إضافي قبل السباق ليقلل الجفاف في الحر', en: 'Helps the body hold extra fluid before a race to reduce dehydration in the heat' },
    care: { ar: 'يزيد الوزن 0.5–1 كيلو، فلا يناسب رياضات فئات الوزن أو التسلق. وقد يسبب صداعًا وغثيانًا وانتفاخًا — فجرّبه في التمرين أولًا. ممنوع لمريض الكلى أو القلب أو الضغط، وللحامل. كشف المنشطات: حُذف من قائمة WADA للمواد الممنوعة سنة 2018، لكن راجع القائمة الحالية مع هيئة مكافحة المنشطات، والحقن الوريدي بأكثر من 100 مل خلال 12 ساعة ممنوع في كل الأحوال. اختر منتجًا خضع لاختبار طرف ثالث.', en: 'Adds 0.5–1 kg of body weight, so unsuitable for weight-class or climbing events. May cause headache, nausea and bloating — trial it in training first. Avoid with kidney, heart or blood-pressure disease, and in pregnancy. Anti-doping: removed from the WADA prohibited list in 2018, but check the current list with your anti-doping organisation; IV infusions over 100 ml per 12 hours remain prohibited regardless. Choose a third-party tested product.' }
  }
];
