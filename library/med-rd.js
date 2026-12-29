/*
 * ADAM — مسودات المكتبة الطبية من اقتراحات قسم البحث والتطوير (R&D)
 *
 * مهم جدًا: كل المقالات هنا مسودات (status: 'draft') — غير معتمدة، ولن
 * تصل إلى أي عميل إلا بعد أن يقرأها الطبيب المراجع ويعدّلها ويوافق عليها
 * من داخل التطبيق. لا توجد فيها أي جرعات دوائية ولا تشخيص لحالة بعينها،
 * وليست بديلًا عن الكشف أو العلاج.
 *
 * IMPORTANT: every entry is a DRAFT awaiting physician review. Nothing
 * here may reach a client until a doctor has reviewed, edited and
 * approved it in the app. No drug dosing, no individual diagnosis.
 *
 * Shape: the six fields used by MED_LIBRARY_SEED / MED_LIBRARY_SEED_EXTRA
 * (specialty, category, title, titleEn, body, bodyEn) plus these extra
 * fields, which the current seeding code in app.js ignores:
 *   id          stable key for this batch
 *   status      MED_REVIEW key; always 'draft' here, never 'approved'
 *   audience    'coach' (team-facing) or 'client' (client education)
 *   sources     [{ title, journal, year, url, doi?, read }]
 *               read: true  = abstract/summary was actually read while drafting
 *               read: false = cited from established knowledge, NOT re-read
 *                             in this drafting session; reviewer must verify
 *   reviewNote  English note for the reviewing doctor: what to check first
 * The sources are also written out at the end of body/bodyEn, so they
 * survive even if only the six base fields are imported.
 *
 * SOURCE ACCESS LOG (drafting session, 2026-09-25):
 *  - PubMed pages themselves could not be fetched (rate-limited / reCAPTCHA),
 *    except 41794189 (depression umbrella review), which was read in full.
 *  - 41268875 (MAFLD, Nutr Rev): read via the publisher page (OUP): abstract
 *    opening + key findings summary (frequency, intensity, duration, type,
 *    quality rating). Full results section not read.
 *  - 41665740 (resistance training & brain-age clocks, GeroScience): read via
 *    the PMC full-text page (abstract, participants, intervention, results,
 *    limitations).
 *  - 41762427 (concurrent training umbrella review, Sports Med): abstract read
 *    via the publisher page (Springer). Session-spacing (hours) and modality
 *    (cycling vs running) rules are NOT from this paper — they come from
 *    earlier consensus/meta-analyses and are labelled as such.
 *  - 41963141 (women's resistance training, J Sci Med Sport): abstract read
 *    via ScienceDirect.
 *  - 41877354 (lean mass & incretin therapy, Diabetes Obes Metab): COULD NOT
 *    BE READ. A search suggests it may be Eisa et al. 2026, "Lean Mass Changes
 *    With Incretin Therapy Versus Lifestyle Intervention: A Systematic Review
 *    and Meta-Analysis of Randomised Controlled Trials" (DOI
 *    10.1111/dom.70666), but this was not confirmed and none of its results
 *    are used. That entry relies only on established consensus, and makes no
 *    claim about the paper's findings.
 *
 * SOURCE ACCESS LOG (drafting session, 2026-12-11, team requests of 2026-11-29):
 *  - 42903128 (load and muscle-fibre growth, Front Physiol): abstract read in
 *    full via PubMed. The request claimed light = heavy for hypertrophy; the
 *    paper does not show that, and the entry says so.
 *  - 42866183 (heavy resistance training in concurrent programmes, PeerJ):
 *    abstract read in full via PubMed.
 *
 * SOURCE ACCESS LOG (drafting session, 2026-12-19, team requests of 2026-12-13):
 *  - 41420424 (exercise and BDNF in neurodegenerative disease, J Geriatr
 *    Psychiatry Neurol): abstract read in full via PubMed. The request
 *    claimed resistance and cardio raise BDNF; the paper ranks them low, and
 *    the entry says so.
 */

export const MED_LIBRARY_RD = [

  /* ============ 1) الرياضة والكبد الدهني (MAFLD) — للمدرب والأخصائي ============ */
  {
    id: 'rd_mafld_exercise',
    status: 'draft',
    audience: 'coach',
    specialty: 'sports_medicine',
    category: 'protocol',
    title: 'الرياضة لمرضى الكبد الدهني المرتبط بخلل التمثيل الغذائي (MAFLD) — دليل للمدرب والأخصائي',
    titleEn: 'Exercise for metabolic dysfunction–associated fatty liver disease (MAFLD) — a guide for coaches and specialists',
    body: 'الكبد الدهني المرتبط بخلل التمثيل الغذائي (MAFLD، ويُسمّى أيضًا MASLD، واسمه القديم NAFLD) يعني تراكم الدهون في الكبد مع وجود عامل أيضي مثل زيادة الوزن، أو السكري من النوع ٢، أو ارتفاع دهون الدم، أو ارتفاع ضغط الدم. وهو من أشهر أمراض الكبد، ويرتبط بزيادة خطر أمراض القلب. وتعدّ الإرشادات الطبية الرياضةَ مع تعديل الأكل أساسَ التعامل معه، ويُفضَّل أن يكون التشخيص والمتابعة مع الطبيب.\n\n'
      + 'جمعت مراجعة شاملة حديثة (Umbrella review) في مجلة Nutrition Reviews المراجعاتِ المنهجيةَ التي درست الرياضة في هذه الحالة. الخلاصة: التمرين من 2 إلى 5 مرات في الأسبوع، بشدة متوسطة إلى عالية، ومدة الجلسة من 30 إلى 60 دقيقة، والجمع بين التمرين الهوائي وتمارين المقاومة هو الأولوية إذا لم يوجد مانع طبي. وكانت أكثر نتيجة تكررت في الأبحاث هي تحسّن دهون الدم. لكن الباحثين أنفسهم ذكروا أن حوالي 82% من المراجعات التي جمعوها جودتها منخفضة أو منخفضة جدًا — أي أن الاتجاه العام واضح، لكن "الجرعة المثالية" ما زالت غير محسومة.\n\n'
      + 'وهذا يتفق مع الإرشادات الطبية الكبرى: حوالي 150 دقيقة أو أكثر في الأسبوع من النشاط الهوائي متوسط الشدة (أو حوالي 75 دقيقة من النشاط الشديد)، مع تمارين مقاومة مرتين أو ثلاث مرات في الأسبوع، وإنقاص الوزن تدريجيًا إذا وُجدت زيادة في الوزن. يمكن أن تقلل الرياضة دهون الكبد حتى إذا نقص الوزن قليلًا فقط، ويرتبط نقص الوزن الأكبر عادةً بتحسّن أكبر — وتقييم ذلك بالتحاليل والأشعة من عمل الطبيب لا المدرب.\n\n'
      + 'للمدرب عمليًا:\n'
      + '- لا تفعّل أي برنامج قبل الإذن الطبي المكتوب (حالة الكبد في ملف العميل تحتاج إلى إذن طبي).\n'
      + '- ابدأ بشدة خفيفة إلى متوسطة (مجهود 4–6 من 10)، وزِد المدة أولًا ثم الشدة، وتبدأ المقاومة بمجموعتين وتصل إلى ثلاث.\n'
      + '- استخدم البرنامج التدريبي الطبي الخاص بهذه الحالة نقطةَ بداية بعد موافقة الطبيب.\n'
      + '- يُمنع منعًا باتًا أي مكمّل "حرق دهون"، لأن بعض هذه المكملات قد يضر الكبد، ويجب أن يُعرض أي مكمل على الطبيب.\n'
      + '- هذا البرنامج غير مناسب إذا وُجد تليّف متقدم أو تشمّع في الكبد (Cirrhosis) — هذه الحالات تحتاج إلى خطة من طبيب الكبد نفسه.\n\n'
      + 'أوقف التمرين ووجّه العميل إلى الطبيب فورًا إذا ظهر: اصفرار في العين أو الجلد، أو ألم في أعلى يمين البطن، أو انتفاخ أو تورّم في البطن، أو قيء فيه دم أو براز أسود، أو أي علامة خطر عامة مثل ألم الصدر أو ضيق تنفس غير طبيعي أو دوخة وإغماء.\n\n'
      + 'المصادر: Huang X وآخرون، Nutrition Reviews (2025) — https://pubmed.ncbi.nlm.nih.gov/41268875/ ؛ إرشادات EASL-EASD-EASO لمرض الكبد الدهني (2024).',
    bodyEn: 'Metabolic dysfunction–associated fatty liver disease (MAFLD, also called MASLD; formerly NAFLD) means fat build-up in the liver together with a metabolic risk factor such as excess weight, type 2 diabetes, raised blood lipids or high blood pressure. It is one of the most common liver conditions and is linked to higher cardiovascular risk. Medical guidelines treat exercise plus dietary change as the foundation of management; diagnosis and monitoring stay with the doctor.\n\n'
      + 'A recent umbrella review in Nutrition Reviews pooled the systematic reviews on exercise for this condition. In summary: exercise 2–5 times per week, at moderate-to-high intensity, for 30–60 minutes per session, with combined aerobic and resistance training prioritised when there is no medical contraindication. The most consistently reported improvement was in blood lipids. The authors also rated about 82% of the included reviews as low or critically low quality — so the overall direction is clear, but the "ideal dose" is not settled.\n\n'
      + 'This fits the major clinical guidelines: roughly 150 minutes or more per week of moderate aerobic activity (or about 75 minutes of vigorous activity), resistance training two or three times per week, and gradual weight loss where there is excess weight. Exercise can reduce liver fat even with modest weight loss, and larger weight loss is generally associated with greater improvement — assessing this with blood tests and imaging is the doctor\'s job, not the coach\'s.\n\n'
      + 'Practical points for the coach:\n'
      + '- Do not activate any programme before written medical clearance (the liver condition in the client file requires clearance).\n'
      + '- Start at light-to-moderate effort (RPE 4–6 out of 10); increase duration first and intensity second; resistance work starts at two sets and builds to three.\n'
      + '- Use the medical training template for this condition as a starting point once the doctor has approved it.\n'
      + '- No "fat-burner" supplements at all — some can harm the liver — and any supplement goes through the doctor.\n'
      + '- This approach is not suitable for advanced fibrosis or cirrhosis; those clients need a plan from their liver specialist.\n\n'
      + 'Stop exercise and refer to the doctor immediately for: yellowing of the eyes or skin, pain in the upper right abdomen, abdominal swelling, vomiting blood or black stools, or any general red flag such as chest pain, unusual breathlessness, dizziness or fainting.\n\n'
      + 'Sources: Huang X et al., Nutrition Reviews (2025) — https://pubmed.ncbi.nlm.nih.gov/41268875/ ; EASL-EASD-EASO Clinical Practice Guidelines on MASLD (2024).',
    sources: [
      {
        title: 'Exercise-Based Interventions for Metabolic Dysfunction–Associated Fatty Liver Disease: An Umbrella Review of Systematic Reviews and Meta-Analyses',
        journal: 'Nutrition Reviews', year: 2025,
        url: 'https://pubmed.ncbi.nlm.nih.gov/41268875/',
        doi: '10.1093/nutrit/nuaf145',
        read: true
      },
      {
        title: 'EASL-EASD-EASO Clinical Practice Guidelines on the management of metabolic dysfunction-associated steatotic liver disease (MASLD)',
        journal: 'Journal of Hepatology', year: 2024,
        url: 'https://doi.org/10.1016/j.jhep.2024.04.031',
        doi: '10.1016/j.jhep.2024.04.031',
        read: false
      }
    ],
    reviewNote: 'Umbrella-review figures (2–5x/week, 30–60 min, moderate-high intensity, combined AT+RT, 82% low/critically-low quality) come from the publisher abstract/summary; the full results were not read. The 150 min/week guideline figure and the DOI of the EASL-EASD-EASO 2024 guideline are from memory and were not re-read — please verify. Also confirm the cirrhosis exclusion wording and the red-flag list.'
  },

  /* ============ 2) تمارين المقاومة وشيخوخة المخ — تثقيف لكبار السن ============ */
  {
    id: 'rd_resistance_brain_aging',
    status: 'draft',
    audience: 'client',
    specialty: 'sports_medicine',
    category: 'education',
    title: 'تمارين المقاومة ومخّك بعد الستين — ما الذي نعرفه فعلًا؟',
    titleEn: 'Strength training and your brain after 60 — what we actually know',
    body: 'نُشرت دراسة حديثة مهمة في مجلة GeroScience: قُسّم حوالي 300 شخص من كبار السن الأصحاء في الدنمارك (أعمارهم من 62 إلى 70 سنة) بالقرعة إلى ثلاث مجموعات: تمارين مقاومة بأوزان ثقيلة تحت إشراف 3 مرات في الأسبوع، أو تمارين مقاومة متوسطة (مرة تحت إشراف ومرتين في البيت)، أو مجموعة استمرت في حياتها العادية. استمر التمرين سنة، واستمرت المتابعة بأشعة الرنين المغناطيسي على المخ سنتين.\n\n'
      + 'استخدم الباحثون مقياسًا اسمه "عُمر المخ" — وهو تقدير حاسوبي من صور الرنين يقارن مخ الشخص بأمخاخ أشخاص في أعمار مختلفة. في المجموعتين اللتين تمرنتا، كان "عمر المخ" المقدّر أصغر بحوالي سنة ونصف إلى سنتين وربع مقارنةً بالبداية، ولم تتغير مجموعة المقارنة بشكل واضح. والجيد أن التمرين المتوسط حقق نتيجة قريبة جدًا من التمرين الثقيل.\n\n'
      + 'لكن لنكن أمناء في فهم النتيجة:\n'
      + '- "عمر المخ" هذا مقياس بحثي مأخوذ من الأشعة، وليس تشخيصًا ولا اختبارًا للذاكرة.\n'
      + '- الدراسة لا تثبت أن تمارين المقاومة تمنع الزهايمر أو الخرف.\n'
      + '- كان المشاركون أصحاء ومن بلد أوروبي مرتفع الدخل، لذا قد تختلف النتيجة لدى أشخاص آخرين.\n'
      + '- الفرق (سنة إلى سنتين) ما زال يحتاج إلى دراسات أطول نعرف منها معناه الحقيقي بالنسبة إلى الصحة.\n\n'
      + 'الرسالة العملية: تمارين المقاومة لكبار السن مفيدة، وفائدتها معروفة للعضلات والعظام والتوازن والقدرة على الحركة اليومية، وتضيف هذه الدراسة إشارة مشجعة إلى أنها قد تفيد المخ أيضًا. لا يلزم استخدام أوزان ثقيلة — فالتمرين المتوسط المنتظم مرتين إلى ثلاث مرات في الأسبوع، الذي يشمل عضلات الجسم الكبيرة ويتدرّج بهدوء، بداية ممتازة.\n\n'
      + 'قبل أن تبدأ: إذا كان لديك مرض في القلب، أو ضغط دم غير منضبط، أو سكري، أو هشاشة عظام، أو أي حالة مزمنة، فتحدث مع طبيبك أولًا. وفي الفترة الأولى يكون التمرين مع مدرب يراجع الأداء. توقف فورًا وتواصل مع الطبيب إذا شعرت بألم في الصدر، أو ضيق تنفس غير طبيعي، أو دوخة.\n\n'
      + 'المصدر: Gonzalez-Gomez R وآخرون، GeroScience (2026) — https://pubmed.ncbi.nlm.nih.gov/41665740/',
    bodyEn: 'A notable recent study in the journal GeroScience randomly assigned about 300 healthy older adults in Denmark (aged 62–70) to one of three groups: supervised heavy resistance training three times a week, moderate-intensity resistance training (once supervised plus twice at home each week), or carrying on with their usual routine. The training lasted one year, and brain MRI follow-up continued for two years.\n\n'
      + 'The researchers used a measure called "brain age" — a computer estimate from MRI scans that compares a person\'s brain to brains of people at different ages. In both training groups, estimated brain age was about 1.4 to 2.3 years younger than at the start, while the comparison group showed no clear change. Encouragingly, moderate training did about as well as heavy training.\n\n'
      + 'But let us be honest about what this means:\n'
      + '- "Brain age" is a research measure from imaging, not a diagnosis and not a memory test.\n'
      + '- The study does not show that strength training prevents Alzheimer\'s disease or dementia.\n'
      + '- Participants were healthy people from a high-income European country, so results may differ in other groups.\n'
      + '- A difference of one to two years still needs longer studies to show what it means for health.\n\n'
      + 'The practical message: strength training in later life has well-established benefits for muscle, bone, balance and everyday function, and this study adds an encouraging sign that it may help the brain too. Heavy weights are not required — regular moderate training two to three times a week, covering the major muscle groups and progressing gently, is an excellent start.\n\n'
      + 'Before you start: if you have heart disease, uncontrolled blood pressure, diabetes, osteoporosis or any long-term condition, talk to your doctor first, and train with a coach who checks your technique at the beginning. Stop and contact your doctor straight away if you feel chest pain, unusual breathlessness or dizziness.\n\n'
      + 'Source: Gonzalez-Gomez R et al., GeroScience (2026) — https://pubmed.ncbi.nlm.nih.gov/41665740/',
    sources: [
      {
        title: 'Randomized controlled trial of resistance exercise and brain aging clocks',
        journal: 'GeroScience', year: 2026,
        url: 'https://pubmed.ncbi.nlm.nih.gov/41665740/',
        doi: '10.1007/s11357-026-02141-x',
        read: true
      }
    ],
    reviewNote: 'Trial details (LISA trial, n=309, ages 62-70, HRT 3x/week supervised vs MIT 1 supervised + 2 home sessions vs control; brain-age gap reduction ~1.4-2.3 years; authors\' limitations) were read on the PMC full-text page. Please check that the tone does not overclaim and that the pre-exercise screening list suits older clients.'
  },

  /* ============ 3) الحفاظ على العضلات مع أدوية التخسيس (GLP-1) ============ */
  /* Paper 41877354 could NOT be read — see access log at top. This entry
     relies only on established consensus and makes no claim about that
     paper's results. */
  {
    id: 'rd_glp1_lean_mass',
    status: 'draft',
    audience: 'coach',
    specialty: 'doctor',
    category: 'medication',
    title: 'الحفاظ على العضلات أثناء أدوية التخسيس (مثل سيماجلوتايد وتيرزيباتايد)',
    titleEn: 'Preserving lean mass during incretin weight-loss medication (e.g. semaglutide, tirzepatide)',
    body: 'أدوية التخسيس الحديثة التي تعمل على هرمونات الإنكريتين (مثل سيماجلوتايد وتيرزيباتايد) تقلل الشهية وتساعد على إنقاص الوزن بدرجة كبيرة. لكن أي نقص في الوزن — بالدواء أو بالحمية — يكون جزء منه من "الكتلة غير الدهنية" (Lean mass)، وهي تشمل العضلات. وفي الدراسات التي قاست تكوين الجسم، كان جزء ملحوظ من الوزن المفقود مع هذه الأدوية كتلة غير دهنية، وما زالت الأبحاث تقارن ذلك بإنقاص الوزن بتغيير نمط الحياة وحده، وما زالت تدرس تأثيره الحقيقي على القوة والحركة.\n\n'
      + 'لماذا يهمنا هذا كفريق؟ لأن العضلات مهمة للقوة، والحركة اليومية، والتوازن، والتمثيل الغذائي — خصوصًا لدى كبار السن أو من كانت عضلاتهم قليلة من البداية. والهدف أن يكون معظم الوزن المفقود من الدهون، لا من العضلات.\n\n'
      + 'ما عليه اتفاق واسع بين الخبراء:\n'
      + '- تمارين المقاومة: مرتين إلى ثلاث مرات في الأسبوع لكل عضلات الجسم الكبيرة، مع تدرّج في الحمل. وهي أهم أداة للحفاظ على العضلات.\n'
      + '- البروتين: مع قلة الشهية يأكل كثيرون بروتينًا أقل من احتياجهم. أخصائي التغذية هو من يحدد الكمية المناسبة لكل عميل، وتقترح مراجعات كثيرة هدفًا أعلى من الحد الأدنى العام — إلا إذا وُجد مرض في الكلى أو سبب طبي آخر، ويُتأكد من ذلك مع الطبيب. عمليًا: البروتين أولًا في الوجبة، ويُوزَّع على الوجبات.\n'
      + '- الحركة اليومية والمشي وشرب كمية كافية من الماء، خصوصًا إذا وُجد غثيان أو قيء.\n'
      + '- متابعة القوة والأداء (لا الميزان فقط)، وقياس تكوين الجسم إذا كان متاحًا.\n\n'
      + 'حدود دورنا — مهم جدًا:\n'
      + '- الدواء وجرعته وأي تغيير فيه قرار الطبيب الذي وصفه فقط. لا يقترح المدرب أو أخصائي التغذية دواءً ولا جرعة ولا يوقفه.\n'
      + '- إذا كان العميل يتناول أدوية سكري أخرى (مثل الإنسولين أو السلفونيل يوريا) فقد ينخفض السكر مع التمرين — لذا يجب أن يكون طبيبه على علم بالبرنامج.\n\n'
      + 'وجّه العميل إلى طبيبه بسرعة إذا ظهر: ألم شديد ومستمر في البطن (قد يمتد إلى الظهر)، أو قيء مستمر أو علامات جفاف (دوخة، قلة التبوّل)، أو ألم في أعلى يمين البطن، أو أعراض انخفاض السكر (رعشة، عرق بارد، تشوّش)، أو ضعف واضح ومتزايد في القوة.\n\n'
      + 'المصادر: الورقة التي اقترحها قسم البحث https://pubmed.ncbi.nlm.nih.gov/41877354/ (لم تتم قراءتها أثناء كتابة المسودة — تحتاج إلى مراجعة) ؛ Neeland IJ وآخرون، Diabetes Obes Metab (2024) — https://pubmed.ncbi.nlm.nih.gov/38937282/',
    bodyEn: 'Modern weight-loss medications that act on incretin hormones (such as semaglutide and tirzepatide) reduce appetite and can produce large weight loss. But any weight loss — with medication or diet — includes some loss of lean mass, which includes muscle. In studies that measured body composition, a noticeable share of the weight lost on these medications was lean mass; research is still comparing this with lifestyle-only weight loss and still studying what it means for strength and function.\n\n'
      + 'Why this matters to the team: muscle matters for strength, daily function, balance and metabolic health — especially in older adults or people who start with low muscle mass. The aim is for most of the weight lost to be fat, not muscle.\n\n'
      + 'Where there is broad expert agreement:\n'
      + '- Resistance training: two to three times per week, covering all major muscle groups, with progressive loading. This is the main tool for preserving muscle.\n'
      + '- Protein: with reduced appetite many people eat less protein than they need. The nutrition specialist sets each client\'s target; many reviews suggest aiming above the general minimum — unless there is kidney disease or another medical reason, which must be checked with the doctor. In practice: protein first on the plate, spread across meals.\n'
      + '- Daily movement, walking, and enough fluids — especially with nausea or vomiting.\n'
      + '- Track strength and performance (not just the scale), and body composition if available.\n\n'
      + 'The limits of our role — essential:\n'
      + '- The medication, its dose and any change to it are decided only by the prescribing doctor. Coaches and nutrition specialists do not suggest, dose, or stop medication.\n'
      + '- If the client also takes other glucose-lowering drugs (such as insulin or sulfonylureas), exercise can lower blood sugar — the doctor must know about the programme.\n\n'
      + 'Refer the client promptly to their doctor for: severe, persistent abdominal pain (possibly spreading to the back), persistent vomiting or signs of dehydration (dizziness, reduced urination), pain in the upper right abdomen, symptoms of low blood sugar (shakiness, cold sweat, confusion), or clear, progressive loss of strength.\n\n'
      + 'Sources: paper suggested by R&D https://pubmed.ncbi.nlm.nih.gov/41877354/ (not read while drafting — needs review); Neeland IJ et al., Diabetes Obes Metab (2024) — https://pubmed.ncbi.nlm.nih.gov/38937282/',
    sources: [
      {
        title: 'Paper suggested by R&D (PMID 41877354) — NOT READ; possibly Eisa et al. 2026, "Lean Mass Changes With Incretin Therapy Versus Lifestyle Intervention: A Systematic Review and Meta-Analysis of Randomised Controlled Trials" (unconfirmed)',
        journal: 'Diabetes, Obesity and Metabolism', year: 2026,
        url: 'https://pubmed.ncbi.nlm.nih.gov/41877354/',
        read: false
      },
      {
        title: 'Changes in lean body mass with glucagon-like peptide-1-based therapies and mitigation strategies',
        journal: 'Diabetes, Obesity and Metabolism', year: 2024,
        url: 'https://pubmed.ncbi.nlm.nih.gov/38937282/',
        doi: '10.1111/dom.15728',
        read: false
      }
    ],
    reviewNote: 'PRIORITY. Neither cited paper was read in this session; the entry uses general consensus only. Please (1) confirm what PMID 41877354 actually is and whether its findings change the text, (2) decide whether to add a numeric protein range (deliberately omitted) and the kidney caveat, (3) check the referral red flags (pancreatitis, gallbladder, dehydration, hypoglycaemia with insulin/sulfonylureas). No drug dosing is included.'
  },

  /* ============ 4) التدريب المتزامن (قوة + تحمّل) — للمدرب ============ */
  {
    id: 'rd_concurrent_training',
    status: 'draft',
    audience: 'coach',
    specialty: 'sports_medicine',
    category: 'protocol',
    title: 'التدريب المتزامن (قوة + تحمّل): كيف نقلل التعارض بينهما',
    titleEn: 'Concurrent training (strength + endurance): minimising interference',
    body: 'التدريب المتزامن يعني أن يجمع العميل بين تمارين المقاومة وتمارين التحمّل (جري، دراجة، سباحة...) في البرنامج نفسه. ومنذ زمن يوجد قلق من "تأثير التعارض" (Interference effect) — أي أن الكارديو يقلل مكاسب القوة والعضلات.\n\n'
      + 'جمعت مراجعة شاملة حديثة في مجلة Sports Medicine 17 تحليلًا تجميعيًا (144 دراسة، وحوالي 1500 مشارك من الأصحاء، أغلبهم متمرنون على مستوى ترفيهي). النتائج:\n'
      + '- تحسنت اللياقة الهوائية بالتدريب المتزامن بقدر تدريب التحمّل وحده تقريبًا.\n'
      + '- كانت مكاسب القوة والقدرة الانفجارية وحجم العضلات قريبة من تدريب المقاومة وحده.\n'
      + '- لم يكن لترتيب التمرين في اليوم نفسه تأثير واضح إحصائيًا بشكل عام، لكن يوجد اتجاه إلى أن أداء المقاومة قبل الكارديو قد يكون أفضل للقوة والعضلات.\n'
      + '- البيانات عن الرياضيين المحترفين والنخبة قليلة، لذا تخص هذه النتيجة أساسًا المتمرنين العاديين.\n\n'
      + 'قواعد عملية للمدرب (جزء منها من هذه المراجعة، وجزء من الإجماع العلمي والأبحاث الأقدم):\n'
      + '- للعميل العادي: لا تحذف الكارديو خوفًا على العضلات — فالجمع بينهما مفيد للصحة واللياقة.\n'
      + '- إذا كانت الأولوية للقوة أو التضخيم: اجعل المقاومة أولًا في الجلسة نفسها، أو افصل بينهما في جلستين.\n'
      + '- إذا كانت الجلستان ثقيلتين في اليوم نفسه: اترك بينهما بضع ساعات (غالبًا 6 ساعات أو أكثر إن أمكن)، وحاول ألا تضع تدريب أرجل ثقيلًا مباشرةً بعد جري أو إنترفال عالي الشدة — وهذه قاعدة متعارف عليها من أبحاث سابقة وليست من هذه المراجعة.\n'
      + '- الدراجة غالبًا تتعارض مع قوة الساقين أقل من الجري (من تحليل تجميعي أقدم)، لذا قد تكون اختيارًا أفضل للكارديو عند من أولويتهم قوة الساقين.\n'
      + '- زِد حجم الكارديو بالتدريج، لأن كثرة عدد جلسات التحمّل ومدتها قد تزيد التعارض.\n'
      + '- الأكل والنوم الجيدان جزء من الحل: طاقة وبروتين بكمية كافية وراحة بين الجلسات الثقيلة.\n'
      + '- الرياضي المحترف أو من يستعد لمنافسة يحتاج إلى تخطيط فردي، لأن الأدلة الخاصة به أقل.\n\n'
      + 'المصادر: Held S وآخرون، Sports Medicine (2026) — https://pubmed.ncbi.nlm.nih.gov/41762427/ ؛ Wilson JM وآخرون، J Strength Cond Res (2012) — تحليل تجميعي عن التعارض ونوع الكارديو.',
    bodyEn: 'Concurrent training means combining resistance training and endurance training (running, cycling, swimming, etc.) in the same programme. There has long been concern about an "interference effect" — that cardio blunts strength and muscle gains.\n\n'
      + 'A recent umbrella review in Sports Medicine pooled 17 meta-analyses (144 studies, about 1,500 healthy participants, mostly recreationally trained). Findings:\n'
      + '- Aerobic capacity improved about as much with concurrent training as with endurance training alone.\n'
      + '- Strength, power and hypertrophy gains were comparable to resistance training alone.\n'
      + '- Overall, exercise order within a day had no statistically clear effect, but there was a trend suggesting resistance before endurance may favour strength and hypertrophy.\n'
      + '- Data on highly trained and elite athletes are scarce, so these findings mainly apply to recreational trainees.\n\n'
      + 'Practical rules for coaches (partly from this review, partly from broader consensus and earlier research):\n'
      + '- For general clients: do not drop cardio to "protect muscle" — combining both benefits health and fitness.\n'
      + '- If strength or hypertrophy is the priority: put resistance first in the session, or split them into separate sessions.\n'
      + '- If both sessions are hard and on the same day: leave several hours between them (often 6 hours or more where possible), and avoid heavy leg training straight after hard running or high-intensity intervals — an established rule from earlier research, not from this review.\n'
      + '- Cycling tends to interfere less than running with lower-body strength (earlier meta-analysis), so it may be a better cardio choice when leg strength is the priority.\n'
      + '- Increase endurance volume gradually; higher endurance frequency and duration can increase interference.\n'
      + '- Nutrition and sleep are part of the answer: enough energy and protein, and recovery between hard sessions.\n'
      + '- Elite athletes or those preparing for competition need individual planning, as the evidence for them is thinner.\n\n'
      + 'Sources: Held S et al., Sports Medicine (2026) — https://pubmed.ncbi.nlm.nih.gov/41762427/ ; Wilson JM et al., J Strength Cond Res (2012) — meta-analysis on interference and endurance modality.',
    sources: [
      {
        title: 'Maximizing Adaptations in Concurrent Training: An Umbrella Review of Meta-analyses',
        journal: 'Sports Medicine', year: 2026,
        url: 'https://pubmed.ncbi.nlm.nih.gov/41762427/',
        doi: '10.1007/s40279-026-02401-y',
        read: true
      },
      {
        title: 'Concurrent training: a meta-analysis examining interference of aerobic and resistance exercises',
        journal: 'Journal of Strength and Conditioning Research', year: 2012,
        url: 'https://pubmed.ncbi.nlm.nih.gov/22002517/',
        read: false
      }
    ],
    reviewNote: 'Findings attributed to Held et al. come from the abstract (read). The abstract says sequence had "no significant effects" yet reports a trend with SMD 1.69, p<0.001 for RT-first strength — the text says "trend" only; please check the full paper for how to phrase this. The 6-hour spacing and the cycling-vs-running rule are from earlier literature (Wilson 2012; PMID cited from memory, not re-read) — please verify.'
  },

  /* ============ 5) نمط الحياة كدعم إضافي للمزاج المنخفض / الاكتئاب ============ */
  {
    id: 'rd_lifestyle_low_mood',
    status: 'draft',
    audience: 'client',
    specialty: 'psychologist',
    category: 'education',
    title: 'الرياضة والنوم والأكل كدعم للمزاج المنخفض والاكتئاب — بجانب العلاج لا بديلًا عنه',
    titleEn: 'Exercise, sleep and diet as support for low mood and depression — alongside treatment, not instead of it',
    body: 'الاكتئاب حالة صحية شائعة جدًا، وليس ضعف شخصية ولا قلة إيمان ولا "دلع"، وهو قابل للعلاج. يكون العلاج الأساسي مع المختص: علاج نفسي، أو دواء، أو الاثنان معًا حسب تقييم الطبيب. والسؤال الذي يتكرر: هل يمكن أن يساعد نمط الحياة بجانب العلاج؟\n\n'
      + 'جمعت مراجعة شاملة حديثة (Umbrella review) في مجلة Complementary Therapies in Medicine 46 مراجعة منهجية عن تدخلات نمط الحياة كدعم إضافي لعلاج الاكتئاب عند البالغين. وما وجدوه:\n'
      + '- كانت الرياضة أكثر ما له تأثير ثابت، خصوصًا التمارين الهوائية متوسطة الشدة وتمارين المقاومة عندما تكون تحت إشراف.\n'
      + '- كانت لتمارين العقل والجسم (مثل اليوجا والتاي تشي) فائدة متوسطة إلى كبيرة، خصوصًا عند كبار السن.\n'
      + '- كانت لتحسين الأكل فائدة صغيرة إلى متوسطة.\n'
      + '- نبّه الباحثون إلى أن جودة أغلب الأبحاث منخفضة، لذا ما زلنا نحتاج إلى دراسات أقوى نعرف منها الكمية المناسبة ومدة استمرار الفائدة.\n\n'
      + 'خطوات صغيرة قد تساعد (بعد أن تتحدث مع طبيبك أو المعالج):\n'
      + '- حركة منتظمة بمجهود متوسط، وابدأ صغيرًا: 10 دقائق من المشي أفضل من لا شيء، وزِد بالتدريج. والتمرين مع مدرب أو مع شخص آخر يساعد على الاستمرار.\n'
      + '- مواعيد نوم واستيقاظ ثابتة قدر استطاعتك. ومشاكل النوم شائعة مع الاكتئاب، فأخبر طبيبك بها.\n'
      + '- أكل متوازن ووجبات منتظمة، وقلل الاعتماد على الكافيين في آخر اليوم.\n'
      + '- ابقَ على تواصل مع أشخاص تثق بهم.\n'
      + '- إذا مرت أيام صعبة ولم تستطع التمرن، فهذا ليس فشلًا — عُد بخطوة صغيرة.\n\n'
      + 'مهم: لا توقف أي دواء أو علاج بمفردك، ولا تغيّر جرعته، حتى لو شعرت أنك أفضل مع الرياضة. الرياضة إضافة إلى العلاج لا بديل عنه.\n\n'
      + 'متى تطلب مساعدة مختص؟ إذا استمر المزاج المنخفض أو فقدان الاهتمام بالأشياء أغلب الأيام لأكثر من أسبوعين، أو أثّر على عملك أو دراستك أو علاقاتك أو نومك وأكلك — فتحدث مع طبيب أو أخصائي نفسي. ويمكنك أيضًا التحدث مع فريقك الطبي في ADAM ليوجّهوك.\n\n'
      + 'اطلب المساعدة فورًا إذا راودتك أفكار بأن تؤذي نفسك أو بأن الحياة لا معنى لها: تحدث الآن مع شخص تثق به، واذهب إلى أقرب طوارئ أو اتصل بالإسعاف على 123، أو بالخط الساخن للصحة النفسية التابع لوزارة الصحة. طلبك للمساعدة خطوة شجاعة، وليس ضعفًا.\n\n'
      + 'المصدر: Gonzalez-Garcia X وآخرون، Complementary Therapies in Medicine (2026) — https://pubmed.ncbi.nlm.nih.gov/41794189/',
    bodyEn: 'Depression is a very common health condition — not a weakness of character, and not something to "snap out of" — and it is treatable. The main treatment is with a professional: psychological therapy, medication, or both, based on the doctor\'s assessment. A common question is whether lifestyle can help alongside that treatment.\n\n'
      + 'A recent umbrella review in Complementary Therapies in Medicine pooled 46 systematic reviews on lifestyle interventions as an add-on to depression treatment in adults. It found:\n'
      + '- Exercise had the most consistent effect, especially supervised moderate-intensity aerobic exercise and resistance training.\n'
      + '- Mind-body practices (such as yoga and tai chi) showed moderate-to-large benefits, especially in older adults.\n'
      + '- Dietary changes showed small-to-moderate benefits.\n'
      + '- The authors cautioned that most of the research was of low methodological quality, so stronger studies are still needed to define the right amount and how long the benefit lasts.\n\n'
      + 'Small steps that may help (after talking with your doctor or therapist):\n'
      + '- Regular movement at moderate effort, starting small: 10 minutes of walking is better than none, then build up gradually. Training with a coach or a friend helps you keep going.\n'
      + '- Regular sleep and wake times where possible. Sleep problems are common with depression, so tell your doctor about them.\n'
      + '- Balanced, regular meals, and less reliance on caffeine late in the day.\n'
      + '- Stay in touch with people you trust.\n'
      + '- If you miss training on a hard day, that is not failure — come back with a small step.\n\n'
      + 'Important: do not stop or change any medication or treatment on your own, even if you feel better with exercise. Exercise is an addition to treatment, not a replacement for it.\n\n'
      + 'When to seek professional help: if low mood or loss of interest lasts most days for more than two weeks, or affects your work, studies, relationships, sleep or appetite — speak to a doctor or psychologist. You can also contact your medical team on ADAM, who can guide you.\n\n'
      + 'Seek help immediately if you have thoughts of harming yourself or that life is not worth living: talk to someone you trust right now, go to the nearest emergency department or call an ambulance (123 in Egypt), or contact the Ministry of Health mental-health hotline. Asking for help is a brave step, not a weakness.\n\n'
      + 'Source: Gonzalez-Garcia X et al., Complementary Therapies in Medicine (2026) — https://pubmed.ncbi.nlm.nih.gov/41794189/',
    sources: [
      {
        title: 'Lifestyle interventions as adjuvant treatments for depression: An umbrella review of systematic reviews and meta-analyses',
        journal: 'Complementary Therapies in Medicine', year: 2026,
        url: 'https://pubmed.ncbi.nlm.nih.gov/41794189/',
        doi: '10.1016/j.ctim.2026.103336',
        read: true
      }
    ],
    reviewNote: 'PRIORITY (sensitive topic). The abstract was read in full; note it covers exercise, mind-body, diet and multicomponent interventions — the sleep advice is general good practice, not from this review. Please (1) add the verified Egyptian mental-health hotline number (deliberately not written because it could not be verified in this session), (2) check the crisis wording and the two-week threshold, (3) confirm the tone is non-stigmatising in Egyptian Arabic.'
  },

  /* ============ 6) تمارين المقاومة للسيدات في كل الأعمار — للمدرب ============ */
  {
    id: 'rd_women_resistance_lifespan',
    status: 'draft',
    audience: 'coach',
    specialty: 'sports_medicine',
    category: 'protocol',
    title: 'تمارين المقاومة للسيدات في كل مراحل العمر — إرشادات عملية للمدرب',
    titleEn: 'Resistance training for women across the lifespan — practical guidance for coaches',
    body: 'بُنيت أغلب إرشادات تمارين المقاومة على أبحاث أُجريت على الرجال، وكانت النساء ممثلات بدرجة أقل. وقد جمع تحليل تجميعي حديث في مجلة Journal of Science and Medicine in Sport 126 دراسة على 4019 امرأة سليمة (من 18 سنة فأكثر، ثلثاهن تقريبًا بعد انقطاع الدورة، ومتوسط العمر حوالي 51 سنة).\n\n'
      + 'النتائج:\n'
      + '- زادت القوة العضلية بشكل كبير وواضح قبل انقطاع الدورة وبعده، دون فرق بين المجموعتين.\n'
      + '- زادت الكتلة العضلية الوظيفية زيادة صغيرة، وقلّت الدهون، في المجموعتين.\n'
      + '- لم تظهر علاقة واضحة بين النتائج والسن أو مدة البرنامج أو عدد مرات التمرين في الأسبوع. وهذا لا يعني أن الجرعة غير مهمة — بل يعني أن هذه الدراسات لم تستطع إظهار فرق.\n'
      + '- استنتج الباحثون أن الإرشادات العامة لتمارين المقاومة يمكن تطبيقها على النساء، مع أهمية التخصيص لكل عميلة أكثر من القواعد الجامدة حسب الجنس أو السن. والرسالة الأساسية: لا يفوت الأوان أبدًا.\n\n'
      + 'للمدرب عمليًا (مع الإرشادات العامة المتعارف عليها):\n'
      + '- المبادئ نفسها: كل العضلات الكبيرة مرتين على الأقل في الأسبوع، وتحميل تدريجي — زِد الوزن خطوة صغيرة عندما تُكمل العميلة المجموعات بأداء نظيف ويتبقى لديها بضع تكرارات.\n'
      + '- تجنّب فكرة "أوزان خفيفة وتكرارات كثيرة للتنشيف فقط" — فالمرأة تستفيد من التحميل التدريجي الحقيقي مثل الرجل.\n'
      + '- العميلة المبتدئة أو الكبيرة في السن: ابدأ بحجم قليل وإشراف على الأداء، وأضف تمارين توازن وتمارين قوة سريعة بشكل آمن وبالتدريج.\n'
      + '- بعد انقطاع الدورة: تمارين المقاومة مهمة للعضلات والعظام — وإذا وُجدت هشاشة عظام معروفة، يُصمَّم البرنامج بإذن الطبيب وبالاحتياطات الخاصة بالحالة.\n'
      + '- الحمل وما بعد الولادة ومشاكل قاع الحوض لها احتياطات خاصة وإذن طبي (موجودة في ملف الحالات الخاصة).\n'
      + '- قد تؤثر الدورة الشهرية على الإحساس والأداء من شهر لآخر — عدّل حسب إحساس العميلة، دون أن تلغي التمرين كقاعدة.\n\n'
      + 'المصدر: Isenmann E وآخرون، J Sci Med Sport (2026) — https://pubmed.ncbi.nlm.nih.gov/41963141/',
    bodyEn: 'Most resistance-training guidelines were built on research in men, and women have been under-represented. A recent meta-analysis in the Journal of Science and Medicine in Sport pooled 126 studies of 4,019 healthy women (aged 18 and over; about two-thirds postmenopausal; mean age about 51).\n\n'
      + 'Findings:\n'
      + '- Muscular strength increased substantially in both premenopausal and postmenopausal women, with no difference between the groups.\n'
      + '- Functional (lean) mass increased slightly and fat mass decreased, in both groups.\n'
      + '- Outcomes were not clearly associated with age, programme duration, or weekly training frequency. This does not mean dose is irrelevant — only that these studies could not detect a difference.\n'
      + '- The authors concluded that general resistance-training guidelines appear applicable to women, with individualisation mattering more than rigid sex- or age-based rules. The headline message: it is never too late.\n\n'
      + 'Practical points for coaches (together with established general guidelines):\n'
      + '- Same principles: all major muscle groups at least twice a week, with progressive overload — add a small amount of load once the client completes her sets with clean form and a few reps in reserve.\n'
      + '- Drop the "light weights, high reps, just to tone" idea — women benefit from genuine progressive loading just as men do.\n'
      + '- Beginners and older clients: start with low volume and supervised technique, and gradually add balance work and safe power (faster) exercises.\n'
      + '- After menopause: resistance training matters for muscle and bone — where osteoporosis is known, the programme needs medical clearance and the condition-specific precautions.\n'
      + '- Pregnancy, postpartum and pelvic-floor issues need their own precautions and medical clearance (see the special-conditions file).\n'
      + '- The menstrual cycle may affect how training feels from month to month — adjust to how the client feels rather than cancelling training as a rule.\n\n'
      + 'Source: Isenmann E et al., J Sci Med Sport (2026) — https://pubmed.ncbi.nlm.nih.gov/41963141/',
    sources: [
      {
        title: 'It\'s never too late: The impact of resistance training on strength and body composition in females across the lifespan – A systematic review and meta-analysis',
        journal: 'Journal of Science and Medicine in Sport', year: 2026,
        url: 'https://pubmed.ncbi.nlm.nih.gov/41963141/',
        doi: '10.1016/j.jsams.2026.03.002',
        read: true
      }
    ],
    reviewNote: 'Numbers (126 studies, 4,019 women, 66% postmenopausal, mean age ~51; strength SMD ~1.5 in both groups; lean mass SMD 0.27; fat mass SMD 0.30; no moderation by age/frequency/duration) are from the abstract, read via ScienceDirect. Practical bullets are general guidance (ACSM-style), not from this paper. Please check the osteoporosis and menstrual-cycle wording.'
  },
  /* ============ 7) أوزان خفيفة أم ثقيلة للضخامة؟ (تمارين البيت) — للمدرب ============ */
  {
    id: 'rd_load_hypertrophy',
    status: 'draft',
    audience: 'coach',
    specialty: 'sports_medicine',
    category: 'protocol',
    title: 'أوزان خفيفة أم ثقيلة للضخامة العضلية؟ دليل للمدرب لبرامج البيت',
    titleEn: 'Light or heavy loads for muscle growth? A coach guide for home programmes',
    body: 'سؤال يتكرر كثيرًا: هل يبني العميل الذي يتمرن في البيت بدمبلز خفيفة أو أستيك عضلًا مثل من يرفع أوزانًا ثقيلة في الجيم؟\n\n'
      + 'المتعارف عليه من الأبحاث (تحليل تجميعي سابق، وليس من الدراسة الجديدة):\n'
      + '- عندما تُؤدّى المجموعات قريبًا من الفشل العضلي، تعطي الأوزان الخفيفة (حوالي 30% من أقصى وزن لتكرار واحد 1RM فأكثر) والأوزان الثقيلة ضخامة متقاربة في العضلة ككل.\n'
      + '- الأوزان الثقيلة أفضل بوضوح إذا كان الهدف هو أقصى قوة (مثل 1RM في السكوات أو البنش).\n\n'
      + 'الدراسة الجديدة التي أُرسلت مع الطلب (Varovic وآخرون، Frontiers in Physiology 2026) تنظر إلى شيء أدق: نمو الألياف العضلية نفسها لا العضلة ككل. جمعت 8 دراسات على 195 مشاركًا، ووجدت اتجاهًا بسيطًا إلى أن الألياف تكبر أقل قليلًا مع الأوزان الخفيفة جدًا (20-30% من 1RM) وأكثر قليلًا مع الأوزان من 60 إلى 90%. لكن هذه الفروق ليست مؤكدة إحصائيًا، وقال الباحثون أنفسهم إن النتيجة مبدئية لأن عدد الدراسات قليل. أي أن هذه الدراسة لا تقول إن الخفيف مثل الثقيل تمامًا، ولا تقول العكس. والرسالة الأمينة: الخفيف يعمل للضخامة إذا أُدّي بشكل صحيح، والثقيل قد تكون له ميزة بسيطة على مستوى الألياف ما زالت تحتاج إلى إثبات.\n\n'
      + 'للمدرب عمليًا في برامج البيت:\n'
      + '- الشرط الأساسي: أن تصل المجموعة قريبًا من الفشل (يتبقى للعميل من 0 إلى 3 تكرارات في الاحتياط). 15 تكرارًا سهلًا ثم التوقف لن تبني عضلًا.\n'
      + '- التدرج بالتكرارات بدل الوزن: زِد التكرارات، أو أبطئ النزول، أو أضف وقفة في الأسفل، أو استخدم تمرينًا على ساق واحدة أو ذراع واحدة.\n'
      + '- الأوزان الخفيفة قريبًا من الفشل مُتعبة أكثر وغير مريحة، فوضّح للعميل أن هذا طبيعي.\n'
      + '- يتعلم المبتدئ الأداء الصحيح أولًا، ثم يقترب من الفشل بالتدريج.\n'
      + '- إذا كان هدف العميل أقصى قوة أو رياضة تعتمد على القوة القصوى، فيحتاج إلى أوزان ثقيلة في جزء من البرنامج.\n'
      + '- مرضى الضغط أو القلب: تجنّب الوصول إلى الفشل مع كتم النفس، ويكون البرنامج بإذن الطبيب.\n\n'
      + 'المصادر: Varovic D, Larsen S, Grgic J، Front Physiol (2026) — https://pubmed.ncbi.nlm.nih.gov/42903128/ ؛ Schoenfeld BJ وآخرون، J Strength Cond Res (2017) — تحليل تجميعي عن الأوزان الخفيفة والثقيلة.',
    bodyEn: 'A common question: can a client training at home with light dumbbells or bands build muscle like someone lifting heavy in the gym?\n\n'
      + 'What earlier research established (an earlier meta-analysis, not the new study):\n'
      + '- When sets are taken close to muscular failure, light loads (from about 30% of one-repetition maximum, 1RM) and heavy loads produce similar whole-muscle hypertrophy.\n'
      + '- Heavy loads are clearly better when the goal is maximal strength (for example a squat or bench-press 1RM).\n\n'
      + 'The new study sent with the request (Varovic et al., Frontiers in Physiology 2026) looks at something narrower: growth of the muscle fibres themselves rather than the whole muscle. It pooled 8 studies with 195 participants and found a small trend towards less fibre growth at very light loads (20-30% 1RM) and slightly more at 60-90% 1RM. None of these differences were statistically clear, and the authors call the result preliminary because so few studies exist. So this study does not say light equals heavy, nor the opposite. The honest message: light loads work for hypertrophy when done properly, and heavy loads may have a small fibre-level edge that still needs confirmation.\n\n'
      + 'Practical points for home programmes:\n'
      + '- The key condition: sets must end close to failure (ideally 0-3 reps in reserve). Fifteen easy reps and stopping will not build muscle.\n'
      + '- Progress with reps instead of load: add reps, slow the lowering phase, add a pause at the bottom, or use single-leg or single-arm variations.\n'
      + '- Light loads near failure feel harder and more uncomfortable; tell the client this is expected.\n'
      + '- Beginners learn clean technique first, then work closer to failure gradually.\n'
      + '- If the goal is maximal strength or a strength sport, part of the programme needs heavy loads.\n'
      + '- Clients with high blood pressure or heart disease: avoid training to failure with breath-holding, and follow medical clearance.\n\n'
      + 'Sources: Varovic D, Larsen S, Grgic J, Front Physiol (2026) — https://pubmed.ncbi.nlm.nih.gov/42903128/ ; Schoenfeld BJ et al., J Strength Cond Res (2017) — meta-analysis of low- versus high-load training.',
    sources: [
      {
        title: 'Heavy or light: is muscle fiber growth load-specific? A systematic review and meta-regression',
        journal: 'Frontiers in Physiology', year: 2026,
        url: 'https://pubmed.ncbi.nlm.nih.gov/42903128/',
        doi: '10.3389/fphys.2026.1953601',
        read: true
      },
      {
        title: 'Strength and Hypertrophy Adaptations Between Low- vs. High-Load Resistance Training: A Systematic Review and Meta-analysis',
        journal: 'Journal of Strength and Conditioning Research', year: 2017,
        url: '',
        read: false
      }
    ],
    reviewNote: 'The 2026 abstract was read in full. The team request said light loads give the same hypertrophy as heavy loads; that paper does NOT show this (it is fibre-level, preliminary, all contrasts non-significant), so the text presents it neutrally. The whole-muscle claim relies on the 2017 Schoenfeld meta-analysis, cited from established knowledge and not re-read: please verify it before approving. The 0-3 reps-in-reserve range is general practice, not from either paper.'
  },

  /* ============ 8) التمرين الثقيل داخل برامج الرياضيين التي تتضمن تحمّلًا — للمدرب ============ */
  {
    id: 'rd_heavy_strength_concurrent_athletes',
    status: 'draft',
    audience: 'coach',
    specialty: 'sports_medicine',
    category: 'protocol',
    title: 'التمرين الثقيل (75% من 1RM فأكثر) داخل برامج الرياضيين التي تتضمن كارديو وتحمّلًا',
    titleEn: 'Heavy resistance training (75% 1RM and above) inside athletes programmes that include endurance work',
    body: 'يكمل هذا المقال مقال "التدريب المتزامن (قوة + تحمّل)" الموجود في المكتبة، ويركز على الرياضيين.\n\n'
      + 'جمعت مراجعة منهجية حديثة (Wang وآخرون، PeerJ 2026) 12 دراسة على رياضيين من النخبة، استخدموا تمارين مقاومة عالية الشدة (أوزان 75% من أقصى وزن لتكرار واحد 1RM فأكثر) لمدة من 5 إلى 18 أسبوعًا، داخل برامجهم العادية التي تتضمن التحمّل والمهارة.\n\n'
      + 'النتائج:\n'
      + '- تحسن واضح في القوة القصوى (مثل 1RM في السكوات والبنش) وفي القدرة العضلية (القوة السريعة) في أغلب الدراسات.\n'
      + '- تحسن في سرعة العدو والسرعة الخاصة بالرياضة. وتحسّن تغيير الاتجاه أيضًا، لكن هذا من دراسة واحدة فقط.\n'
      + '- كانت نتائج التحمّل (الوقت حتى التعب، والاقتصاد الحركي، وبعض اختبارات الوقت) غالبًا في صالح إضافة التمرين الثقيل، ولا يوجد دليل واضح على أنه يضر اللياقة الهوائية.\n'
      + '- كانت كل الدراسات داخل برامج متزامنة، والعينات صغيرة، لذا فدرجة الثقة في النتائج من ضعيفة إلى متوسطة.\n\n'
      + 'للمدرب عمليًا (ممارسة متعارف عليها، وليست كلها من هذه المراجعة):\n'
      + '- لا تخشَ إضافة تمرين ثقيل لعدّاء أو رياضي تحمّل، بل على العكس قد يحسّن سرعته واقتصاده الحركي.\n'
      + '- ابدأ بأوزان أخف وأداء سليم، وانتقل إلى الأوزان الثقيلة بالتدريج على مدى أسابيع.\n'
      + '- مرتان في الأسبوع تكفيان غالبًا، مع حجم قليل (مجموعات قليلة وتكرارات قليلة) حتى لا يزيد التعب.\n'
      + '- أبعِد الحصة الثقيلة عن أهم حصة سرعة أو تحمّل في الأسبوع، وإذا كانتا في اليوم نفسه فاترك بينهما ساعات قدر الإمكان.\n'
      + '- قلّل الحجم في أسابيع المنافسات أو إذا ظهرت علامات إرهاق زائد.\n\n'
      + 'المصدر: Wang T وآخرون، PeerJ (2026) — https://pubmed.ncbi.nlm.nih.gov/42866183/',
    bodyEn: 'This entry complements the existing "Concurrent training (strength + endurance)" article and focuses on athletes.\n\n'
      + 'A recent systematic review (Wang et al., PeerJ 2026) pooled 12 studies of elite athletes who used high-intensity resistance training (loads of 75% of one-repetition maximum, 1RM, or more) for 5 to 18 weeks within their usual programmes that also included endurance and skill work.\n\n'
      + 'Findings:\n'
      + '- Clear improvements in maximal strength (for example squat and bench-press 1RM) and in muscular power in most studies.\n'
      + '- Improvements in sprint speed and sport-specific velocity. Change-of-direction speed also improved, but this comes from a single study.\n'
      + '- Endurance outcomes (time to exhaustion, movement economy and some time trials) generally favoured adding heavy training, with no clear evidence of harm to aerobic capacity.\n'
      + '- Every study used concurrent programmes and samples were small, so the certainty of the evidence is low to moderate.\n\n'
      + 'Practical points for coaches (established practice, not all from this review):\n'
      + '- Do not avoid heavy training for runners or endurance athletes; it may improve their speed and economy.\n'
      + '- Start with lighter loads and sound technique, and build up to heavy loads over several weeks.\n'
      + '- Twice a week is usually enough, with low volume (few sets, few reps) so fatigue stays manageable.\n'
      + '- Keep the heavy session away from the most important speed or endurance session of the week; on the same day, leave as many hours between them as possible.\n'
      + '- Reduce volume in competition weeks or when signs of excess fatigue appear.\n\n'
      + 'Source: Wang T et al., PeerJ (2026) — https://pubmed.ncbi.nlm.nih.gov/42866183/',
    sources: [
      {
        title: 'Effects of high-intensity resistance training within concurrent training programs on athletic performance in elite athletes: a systematic review',
        journal: 'PeerJ', year: 2026,
        url: 'https://pubmed.ncbi.nlm.nih.gov/42866183/',
        doi: '10.7717/peerj.21807',
        read: true
      }
    ],
    reviewNote: 'The abstract was read in full. Findings are reported as the authors state them (low-to-moderate certainty, all within concurrent programmes). The practical bullet points (twice a week, low volume, spacing from key sessions) are general practice and are labelled as such; please check them against the team approach before approving.'
  },
  /* ============ 9) الرياضة وعامل BDNF في أمراض التنكس العصبي — للمدرب والطبيب ============ */
  {
    id: 'rd_exercise_bdnf_neuro',
    status: 'draft',
    audience: 'coach',
    specialty: 'doctor',
    category: 'education',
    title: 'الرياضة وعامل BDNF لدى مرضى التنكس العصبي — ماذا تقول الأدلة الحديثة؟',
    titleEn: 'Exercise and BDNF in neurodegenerative disease — what the latest evidence says',
    body: 'عامل BDNF بروتين يساعد خلايا المخ على النمو والتواصل فيما بينها، ويُقاس كثيرًا في الدم مؤشرًا على أثر الرياضة في المخ. ويُشاع أن كل أنواع التمرين ترفعه، لكن الأدلة الحديثة أكثر تحفظًا.\n\n'
      + 'جمع تحليل شبكي حديث (Tang وآخرون، 2026) 42 تجربة عشوائية شملت 1482 مريضًا بأمراض التنكس العصبي (مثل باركنسون والزهايمر)، وقارن أنواع التمرين المختلفة في أثرها على مستوى BDNF:\n'
      + '- جاءت تمارين الإطالة والتدريب المتقطع عالي الشدة (HIIT) في مقدمة الترتيب، لكن أيًّا منهما لم يتفوق تفوقًا مؤكدًا إحصائيًا على عدم التمرين.\n'
      + '- جاء التمرين الهوائي وحده وتمارين المقاومة وحدها والتمرين المدمج في مراتب أدنى من حيث رفع BDNF.\n'
      + '- ارتبط أثر التمرين المدمج (هوائي + مقاومة) بطول مدة البرنامج، أي أنه يحتاج إلى استمرار حتى تظهر فائدته.\n\n'
      + 'ما معنى ذلك عمليًا؟ مستوى BDNF في الدم مؤشر واحد فقط، ولا يعني ضعف ارتفاعه أن التمرين بلا فائدة. فتمارين المقاومة والتمرين الهوائي لهما فوائد مثبتة أخرى لهؤلاء المرضى، مثل القوة والتوازن والمشي والوقاية من السقوط. والرسالة الأمينة: لا نَعِد العميل بأن نوعًا معينًا من التمرين سيرفع BDNF أو يحمي المخ، بل نختار التمرين حسب حالته وأهدافه.\n\n'
      + 'للمدرب عمليًا (ممارسة متعارف عليها، لا من هذه الدراسة وحدها):\n'
      + '- لا يبدأ أي برنامج لمريض تنكس عصبي إلا بموافقة الطبيب المتابع.\n'
      + '- برنامج متنوع ومستمر (إطالة + هوائي + مقاومة + توازن) أفضل من الاعتماد على نوع واحد.\n'
      + '- التدريب المتقطع عالي الشدة يحتاج إلى تقييم الطبيب أولًا، خاصة مع أمراض القلب أو ضعف الاتزان.\n'
      + '- راقب التعب والدوخة وخطر السقوط في كل جلسة، وابدأ بشدة منخفضة ثم تدرّج.\n\n'
      + 'المصدر: Tang Z وآخرون، J Geriatr Psychiatry Neurol (2026) — https://pubmed.ncbi.nlm.nih.gov/41420424/',
    bodyEn: 'BDNF is a protein that helps brain cells grow and connect, and it is often measured in blood as a marker of how exercise affects the brain. It is widely said that every kind of exercise raises it, but the latest evidence is more cautious.\n\n'
      + 'A recent network meta-analysis (Tang et al., 2026) pooled 42 randomised trials with 1482 patients with neurodegenerative diseases (such as Parkinson\'s and Alzheimer\'s) and compared types of exercise for their effect on BDNF:\n'
      + '- Stretching and high-intensity interval training (HIIT) ranked highest, but neither was statistically better than no exercise.\n'
      + '- Aerobic training alone, resistance training alone and combined training ranked lower for raising BDNF.\n'
      + '- The effect of combined training (aerobic + resistance) grew with programme length, so it needs to be kept up before a benefit shows.\n\n'
      + 'What this means in practice: blood BDNF is only one marker, and a small rise does not mean exercise is useless. Resistance and aerobic training have other proven benefits for these patients, such as strength, balance, walking and fall prevention. The honest message: do not promise a client that a given type of exercise will raise BDNF or protect the brain; choose exercise by their condition and goals.\n\n'
      + 'Practical points for coaches (established practice, not from this study alone):\n'
      + '- Start no programme for a patient with a neurodegenerative disease without the supervising doctor\'s approval.\n'
      + '- A varied, consistent programme (stretching + aerobic + resistance + balance) beats relying on one type.\n'
      + '- HIIT needs a doctor\'s assessment first, especially with heart disease or poor balance.\n'
      + '- Watch fatigue, dizziness and fall risk in every session; start at low intensity and progress gradually.\n\n'
      + 'Source: Tang Z et al., J Geriatr Psychiatry Neurol (2026) — https://pubmed.ncbi.nlm.nih.gov/41420424/',
    sources: [
      {
        title: 'Exercise-Induced Changes in Brain-Derived Neurotrophic Factor in Neurodegenerative Diseases: A Bayesian Network Meta-Analysis',
        journal: 'Journal of Geriatric Psychiatry and Neurology', year: 2026,
        url: 'https://pubmed.ncbi.nlm.nih.gov/41420424/',
        doi: '10.1177/08919887251409415',
        read: true
      }
    ],
    reviewNote: 'The abstract was read in full. The team request said resistance and cardio training raise BDNF; in this paper (patients with neurodegenerative disease) resistance and aerobic training ranked low and no exercise type beat control significantly, so the text says so. The practical bullet points are general practice; a doctor should review before approval.'
  }
];

/*
 * برنامج تمرين طبي — الكبد الدهني (MAFLD)
 * بنفس شكل SPORT_TEMPLATES_EXTRA في library/templates-extra.js، ومعه:
 *   medical: true      → برنامج لحالة مرضية: مسودة تحتاج إلى إذن طبي قبل الاستخدام
 *   condition: 'liver' → مفتاح الحالة في health-conditions.js
 *   status: 'draft'    → ما زال يحتاج إلى مراجعة الطبيب
 * كل libId موجود في exercise-library.js أو library/exercises-index.js
 * (tools/check-med-rd.js يتأكد من ذلك).
 */
export const TEMPLATES_MED_RD = [
  {
    id: 'tpl_med_mafld_foundation',
    group: 'none',
    medical: true,
    condition: 'liver',
    status: 'draft',
    ar: 'كبد دهني (MAFLD) — جسم كامل + مشي (مرحلة تأسيس)',
    en: 'Fatty liver (MAFLD) — Full body + walking (foundation phase)',
    note: {
      ar: 'برنامج طبي — يُمنع تفعيله قبل إذن طبي مكتوب من الطبيب المعالج، وهو مسودة ما زالت تحت مراجعة الطبيب. غير مناسب إذا وُجد تليّف متقدم أو تشمّع في الكبد. هذه الجلسة 3 مرات في الأسبوع في أيام غير متتالية، والأيام الأخرى مشي سريع 20–30 دقيقة، بحيث يصل المجموع تدريجيًا إلى حوالي 150 دقيقة أو أكثر من النشاط المتوسط في الأسبوع. أول أسبوعين: مجموعتان بمجهود 5–6 من 10، ثم 3 مجموعات. زِد مدة المشي أولًا ثم الشدة، وزِد الوزن خطوة صغيرة فقط عندما يُكمل العميل كل التكرارات بأداء نظيف. الدراجة الثابتة أو الإليبتيكال بديل للمشي. أوقف التمرين ووجّه العميل إلى الطبيب فورًا إذا ظهر اصفرار في العين أو الجلد، أو ألم في أعلى يمين البطن، أو انتفاخ في البطن، أو ألم في الصدر، أو دوخة.',
      en: 'Medical template — do not activate without written clearance from the treating doctor; this is a draft still awaiting physician review. Not suitable for advanced fibrosis or cirrhosis. Run this session 3 times a week on non-consecutive days, with 20–30 minutes of brisk walking on other days, building gradually to about 150+ minutes of moderate activity per week. First two weeks: two sets at RPE 5–6 out of 10, then three sets. Increase walking duration before intensity, and add a small amount of load only once every rep is completed with clean form. A stationary bike or elliptical can replace walking. Stop and refer to the doctor immediately for yellowing of the eyes or skin, pain in the upper right abdomen, abdominal swelling, chest pain, or dizziness.'
    },
    sections: {
      warmup: [
        { libId: 'ad_marching_in_place', en: 'Marching in Place', sets: 1, reps: '3min' },
        { libId: 'ex_arm_circles', en: 'Arm Circles', sets: 1, reps: '10' },
        { libId: 'ex_leg_swings', en: 'Leg Swings', sets: 1, reps: '10' }
      ],
      main: [
        { libId: 'ek_squat_to_bench_with_dumbbells', en: 'Dumbbell Box Squat', sets: 2, reps: '10-12', rest: '90s', rpe: '5-6' },
        { libId: 'wg_machine_chest_press', en: 'Machine Chest Press', sets: 2, reps: '10-12', rest: '90s', rpe: '5-6' },
        { libId: 'ex_seated_cable_row', en: 'Seated Cable Row', sets: 2, reps: '10-12', rest: '90s', rpe: '5-6' },
        { libId: 'ex_glute_bridge', en: 'Glute Bridge', sets: 2, reps: '12', rest: '60s', rpe: '5-6' },
        { libId: 'ex_lat_pulldown', en: 'Lat Pulldown', sets: 2, reps: '10-12', rest: '90s', rpe: '5-6' },
        { libId: 'ex_bird_dog', en: 'Bird Dog', sets: 2, reps: '8', rest: '60s' }
      ],
      cardio: [
        { libId: 'ad_brisk_walk', en: 'Brisk Walk', sets: 1, reps: '20-30min', rpe: '4-6' }
      ],
      mobility: [
        { libId: 'ex_cat_cow', en: 'Cat-Cow', sets: 1, reps: '8' }
      ],
      flexibility: [
        { libId: 'ex_calf_stretch', en: 'Calf Stretch', sets: 2, reps: '30s' },
        { libId: 'ex_hamstring_stretch', en: 'Hamstring Stretch', sets: 2, reps: '30s' },
        { libId: 'wg_doorway_chest_stretch', en: 'Doorway Chest Stretch', sets: 1, reps: '30s' }
      ]
    }
  }
];
