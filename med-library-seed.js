/*
 * ADAM — بذرة محتوى المكتبة الطبية
 *
 * ⚠️ مهم جدًا: دي مقالات مبدئية عامة (تثقيف صحي عام) بتتحفظ كمسودات
 * (status: draft) بس — مش معتمدة ومش هتوصل لأي عميل إلا لو دكتور أو
 * صيدلي مرخّص فعلاً راجعها وعدّلها ووافق عليها من داخل التطبيق.
 * مفيش فيها أي جرعات دوائية أو تشخيص لحالة بعينها — الهدف إنها تكون
 * نقطة بداية توفّر وقت الكتابة على المتخصص، مش بديل عن مراجعته.
 *
 * IMPORTANT: these are general starting-point drafts (status: draft
 * only) — never shown to clients until a licensed doctor/pharmacist
 * reviews and approves them inside the app. No dosing or individual
 * diagnosis — just a head start that saves the specialist's time.
 */

export const MED_LIBRARY_SEED = [

  /* ==================== طبيب عظام ==================== */
  {
    specialty: 'ortho',
    category: 'condition',
    title: 'الفرق بين الشد والالتواء والكسر',
    titleEn: 'The difference between a strain, a sprain, and a fracture',
    body: 'الشد (Strain) إصابة في العضلة أو الوتر بسبب تمدد أو انقباض مفاجئ زيادة عن طاقته. الالتواء (Sprain) إصابة في الرباط الذي يربط بين عظمتين، وغالبًا تحدث بسبب حركة مفاجئة أو التواء في المفصل. الكسر إصابة في العظم نفسه، وممكن يكون كسر كامل أو شعري (إجهاد).\n\nالثلاثة بيشتركوا في ألم وتورم واحمرار محتمل، لكن درجة الخطورة وطريقة التعامل تختلف تمامًا، وهذا الذي يجعل التقييم من طبيب عظام مهم قبل ما نقرر العميل يرجع يتمرن ولا لأ.',
    bodyEn: 'A strain is an injury to a muscle or tendon caused by a sudden stretch or contraction beyond its capacity. A sprain is an injury to a ligament connecting two bones, usually from a sudden movement or a twist at the joint. A fracture is an injury to the bone itself, which can be a complete break or a hairline (stress) fracture.\n\nAll three can involve pain, swelling, and possible redness, but their severity and management differ completely — which is why an orthopedic evaluation matters before deciding whether a client is cleared to return to training.'
  },
  {
    specialty: 'ortho',
    category: 'condition',
    title: 'إصابة الرباط الصليبي الأمامي (ACL)',
    titleEn: 'Anterior cruciate ligament (ACL) injury',
    body: 'الرباط الصليبي الأمامي يثبّت مفصل الركبة، وبيتصاب غالبًا في الرياضات التي فيها تغيير اتجاه مفاجئ أو هبوط خاطئ بعد قفزة. من علاماته الشائعة: صوت "طقة" وقت الإصابة، تورم سريع خلال ساعات، وإحساس بعدم ثبات الركبة.\n\nالتعامل معاه (تحفظي أو جراحي) يعتمد على مستوى نشاط الرياضي ودرجة الإصابة، وبرنامج التأهيل بعد الإصابة أو الجراحة يأخذ شهور ويتدرج في التحميل تدريجيًا. القرار النهائي والمتابعة يجب أن تكون مع طبيب العظام المسؤول عن الحالة.',
    bodyEn: 'The anterior cruciate ligament stabilizes the knee joint, and it is most often injured in sports involving a sudden change of direction or a bad landing after a jump. Common signs include a "pop" at the moment of injury, rapid swelling within hours, and a feeling of the knee giving way.\n\nManagement (conservative or surgical) depends on the athlete\'s activity level and the severity of the injury, and post-injury or post-surgery rehab takes months with a gradual increase in loading. The final decision and follow-up must stay with the orthopedic surgeon managing the case.'
  },
  {
    specialty: 'ortho',
    category: 'condition',
    title: 'كسور الإجهاد عند العدّائين',
    titleEn: 'Stress fractures in runners',
    body: 'كسر الإجهاد شرخ دقيق في العظم يحدث مع تكرار الحمل دون راحة كافية، شائع في عظمة الساق والقدم عند عدّائي المسافات والسرعة. من عوامل الخطورة: زيادة حجم أو شدة التدريب بسرعة، نقص الطاقة المتاحة للجسم (Energy availability)، ونقص كثافة العظم.\n\nالعلامة المميزة إن الألم يبدأ موضعي ويزيد تدريجيًا مع الحمل ويتحسن بالراحة، على عكس آلام العضلات العادية. أي شك في كسر إجهاد محتاج تقييم وأشعة قبل الاستمرار في التدريب، لأن الاستمرار من غيره ممكن يحول الشرخ لكسر كامل.',
    bodyEn: 'A stress fracture is a tiny crack in the bone caused by repeated loading without enough recovery, common in the shin and foot bones of distance and sprint runners. Risk factors include rapidly increasing training volume or intensity, low energy availability, and low bone density.\n\nThe distinguishing sign is that the pain is localized, gradually worsens with loading, and improves with rest — unlike ordinary muscle soreness. Any suspicion of a stress fracture needs evaluation and imaging before continuing training, because continuing without one can turn the crack into a complete fracture.'
  },
  {
    specialty: 'ortho',
    category: 'condition',
    title: 'إصابات الكفة المدورة بالكتف',
    titleEn: 'Rotator cuff injuries of the shoulder',
    body: 'الكفة المدورة مجموعة عضلات وأوتار تثبّت مفصل الكتف وتساعد في حركته، وبتتعرض للإجهاد مع الحركات المتكررة فوق مستوى الكتف (مثل السباحة والرمي والرفع). الألم غالبًا يزيد مع الرفع الجانبي أو النوم على الجنب المصاب.\n\nمعظم الحالات البسيطة والمتوسطة تستجيب للتأهيل والعلاج الطبيعي دون تدخل جراحي، لكن التقييم من طبيب العظام مهم لاستبعاد تمزق كامل في الوتر محتاج تدخل مختلف.',
    bodyEn: 'The rotator cuff is a group of muscles and tendons that stabilize the shoulder joint and help it move; it is stressed by repeated overhead movements (swimming, throwing, lifting). Pain often worsens with a lateral raise or sleeping on the affected side.\n\nMost mild-to-moderate cases respond to rehab and physical therapy without surgery, but an orthopedic evaluation is important to rule out a full-thickness tendon tear, which needs a different approach.'
  },
  {
    specialty: 'ortho',
    category: 'education',
    title: 'إمتى يجب أن تروح لطبيب عظام؟',
    titleEn: 'When should you see an orthopedic doctor?',
    body: 'ليس كل ألم عضلي محتاج طبيب عظام فورًا، لكن فيه علامات تستاهل تقييم متخصص: ألم مستمر أكثر من أسبوعين دون تحسن، تورم أو تغيّر واضح في شكل المفصل، إحساس بعدم ثبات أو "طقطقة" مؤلمة في المفصل، أو ألم يمنعك تحمل وزنك بشكل طبيعي.\n\nلو حصل أي من علامات الخطر الموجودة فوق في المكتبة (مثل العجز الكامل عن تحميل الوزن بعد إصابة مباشرة) الأمر ليس محتاج تفكير — روح فورًا.',
    bodyEn: 'Not every muscle ache needs an orthopedic doctor right away, but some signs are worth a specialist evaluation: pain lasting more than two weeks without improvement, visible swelling or a change in the joint\'s shape, a feeling of instability or a painful "clicking" in the joint, or pain that prevents normal weight-bearing.\n\nIf any of the red-flag signs elsewhere in this library appear (such as a complete inability to bear weight after a direct injury), there is no need to think it over — seek care immediately.'
  },

  /* ==================== طبيب أشعة ==================== */
  {
    specialty: 'radiology',
    category: 'imaging',
    title: 'الأشعة السينية (X-ray) — إمتى تستخدم؟',
    titleEn: 'X-ray — when is it used?',
    body: 'الأشعة السينية أسرع وأرخص وسيلة تصوير، وبتبان بيها العظام بوضوح، فهي الاختيار الأول عندما يكون فيه شك في كسر. ليس تبيّن تفاصيل الأنسجة الرخوة مثل الأربطة والأوتار والغضاريف بنفس الوضوح.\n\nلو الأشعة السينية طلعت سليمة لكن الألم مستمر، هذا ليس معناه إن لا يوجد إصابة — يمكن يكون فيه إصابة في نسيج رخو محتاجة نوع تصوير تاني مثل الرنين المغناطيسي.',
    bodyEn: 'X-ray is the fastest and cheapest imaging option and shows bone clearly, making it the first choice when a fracture is suspected. It does not show soft-tissue detail — ligaments, tendons, cartilage — with the same clarity.\n\nIf an X-ray comes back clear but the pain persists, that does not mean there is no injury — there may be a soft-tissue injury that needs a different imaging type, such as an MRI.'
  },
  {
    specialty: 'radiology',
    category: 'imaging',
    title: 'الرنين المغناطيسي (MRI) — إمتى بيتطلب؟',
    titleEn: 'MRI — when is it needed?',
    body: 'الرنين المغناطيسي يعطي تفاصيل دقيقة جدًا عن الأنسجة الرخوة: الأربطة، الأوتار، الغضاريف، والعضلات، وهذا الذي بيخليه الاختيار الأساسي في إصابات مثل تمزق الرباط الصليبي أو مشاكل الكفة المدورة أو الغضروف الهلالي بالركبة.\n\nلا ياخد أشعة مؤيّنة (ليست مثل X-ray أو CT)، لكن يأخذ وقت أطول في الجلسة، وممكن لا يكون مناسب لبعض الحالات (مثل وجود أجسام معدنية معينة بالجسم) — القرار هذا يتاخد مع الطبيب المعالج.',
    bodyEn: 'MRI gives very detailed images of soft tissue: ligaments, tendons, cartilage, and muscle, which is why it is the primary choice for injuries such as an ACL tear, rotator cuff problems, or a torn meniscus in the knee.\n\nIt does not use ionizing radiation (unlike X-ray or CT), but the scan takes longer, and it may not be suitable for some cases (such as certain metal implants in the body) — that decision is made with the treating physician.'
  },
  {
    specialty: 'radiology',
    category: 'imaging',
    title: 'الأشعة المقطعية (CT) للعظام',
    titleEn: 'CT scan for bone injuries',
    body: 'الأشعة المقطعية بتدّي صور مقطعية تفصيلية للعظام أوضح بكثير من الأشعة السينية العادية، ومفيدة جدًا في تقييم الكسور المعقدة أو الكسور القريبة من المفاصل قبل التخطيط لأي تدخل جراحي.\n\nتستخدم فيها أشعة مؤيّنة بجرعة أعلى من الأشعة السينية العادية، فبتتحدد بحرص حسب الحاجة الفعلية، وقرار عملها يرجع لتقييم الطبيب المعالج.',
    bodyEn: 'CT provides detailed cross-sectional bone images that are much clearer than a plain X-ray, and it is very useful for assessing complex fractures or fractures near joints before planning any surgical intervention.\n\nIt uses a higher radiation dose than a plain X-ray, so it is ordered carefully based on actual need, and the decision to order one rests with the treating physician.'
  },
  {
    specialty: 'radiology',
    category: 'imaging',
    title: 'الموجات فوق الصوتية (السونار) في إصابات الملاعب',
    titleEn: 'Ultrasound in sports injuries',
    body: 'السونار وسيلة تصوير سريعة وآمنة (دون أي أشعة مؤيّنة) تستخدم كثير في تقييم إصابات العضلات والأوتار السطحية، وميزتها إن ممكن تتعمل وإنت بتحرك المفصل لكي يتقيّم أداؤه أثناء الحركة نفسها.\n\nليس بتصلح لتقييم العظام أو الإصابات العميقة داخل المفصل بنفس دقة الرنين المغناطيسي، فبتستخدم غالبًا كخطوة أولى سريعة أو لمتابعة تطور إصابة معروفة.',
    bodyEn: 'Ultrasound is a fast, safe imaging method (no ionizing radiation) widely used to assess injuries of muscles and superficial tendons, and it has the advantage of being performed while moving the joint to assess it in motion.\n\nIt is not as suitable for assessing bone or deep injuries inside the joint with the same precision as MRI, so it is often used as a quick first step or to monitor the progress of a known injury.'
  },
  {
    specialty: 'radiology',
    category: 'education',
    title: 'قراءة تقرير الأشعة — مصطلحات شائعة',
    titleEn: 'Reading a radiology report — common terms',
    body: 'تقرير الأشعة بيوصف الذي طبيب الأشعة شايفه في الصورة، لكن التفسير الطبي الكامل وربطه بحالتك وأعراضك مسؤولية الطبيب المعالج، ليس التقرير لوحده. من المصطلحات الشائعة التي ممكن تشوفها: "Edema" (تورم/احتقان في النسيج)، "Effusion" (سائل زائد داخل المفصل)، "Tendinopathy" (إجهاد مزمن في الوتر)، و"Partial tear" مقابل "Complete/Full-thickness tear" (تمزق جزئي مقابل تمزق كامل).\n\nمهم جدًا إن العميل لا يحاول يشخّص حالته بنفسه من التقرير لوحده دون رجوع للطبيب الذي طلب الأشعة.',
    bodyEn: 'A radiology report describes what the radiologist sees in the image, but the full medical interpretation and how it relates to your condition and symptoms is the treating physician\'s responsibility, not the report alone. Common terms you may see include "edema" (tissue swelling/congestion), "effusion" (excess fluid inside the joint), "tendinopathy" (chronic tendon strain), and "partial tear" versus "complete/full-thickness tear".\n\nIt is very important that a client not try to diagnose their own condition from the report alone without going back to the physician who ordered the imaging.'
  },

  /* ==================== صيدلي ==================== */
  {
    specialty: 'pharmacist',
    category: 'medication',
    title: 'مسكنات الألم الشائعة (NSAIDs) والرياضة',
    titleEn: 'Common pain relievers (NSAIDs) and sport',
    body: 'مضادات الالتهاب غير الستيرويدية (مثل الإيبوبروفين) تستخدم كثير لتسكين الألم والتورم بعد إصابات الملاعب، لكن الاستخدام المتكرر أو لفترة طويلة دون إشراف ممكن يأثر على المعدة والكلى، ولا يتاخد قبل مجهود بدني شديد لأنه يقلل الإحساس التحذيري بالألم وممكن يخفي إصابة بتتفاقم.\n\nأي قرار خاص بنوع الدواء أو مدة استخدامه أو الجرعة المناسبة يجب أن ياخده الصيدلي أو الطبيب المعالج حسب الحالة الصحية للعميل، ليس قرار شخصي من الرياضي أو المدرب.',
    bodyEn: 'Nonsteroidal anti-inflammatory drugs (such as ibuprofen) are widely used to relieve pain and swelling after sports injuries, but repeated or prolonged unsupervised use can affect the stomach and kidneys, and they should not be taken before intense physical effort because they dull the pain warning signal and can mask a worsening injury.\n\nAny decision about the type of medication, how long to use it, or the appropriate dose must be made by the pharmacist or treating physician based on the client\'s health status, not as a personal decision by the athlete or coach.'
  },
  {
    specialty: 'pharmacist',
    category: 'supplement',
    title: 'المكملات الشائعة عند الرياضيين: نظرة عامة',
    titleEn: 'Common supplements among athletes: an overview',
    body: 'من أكثر المكملات شيوعًا عند الرياضيين: بروتين مصل اللبن (Whey)، الكرياتين، والكافيين. البروتين يساعد في تلبية احتياج الجسم اليومي لو النظام الغذائي ليس كافي، والكرياتين من أكثر المكملات التي عليها أبحاث كثيرة لدعم القوة والأداء في التمارين قصيرة الشدة، والكافيين يستخدم لتحسين التركيز والأداء قبل التمرين.\n\nكل مكمّل له اعتبارات صحية وتفاعلات محتملة مع حالات معينة أو أدوية ثانية، فقرار إضافة أي مكمّل يجب أن يمر على صيدلي أو أخصائي تغذية يعرف الحالة الصحية الكاملة للعميل.',
    bodyEn: 'Among the most common supplements for athletes are whey protein, creatine, and caffeine. Protein helps meet daily needs when diet alone falls short; creatine is one of the most heavily researched supplements for supporting strength and performance in short, high-intensity efforts; and caffeine is used to improve focus and performance before training.\n\nEvery supplement carries health considerations and possible interactions with certain conditions or other medications, so the decision to add any supplement must go through a pharmacist or nutrition specialist who knows the client\'s full health picture.'
  },
  {
    specialty: 'pharmacist',
    category: 'education',
    title: 'التداخل بين الأدوية والتمرين',
    titleEn: 'Medication and exercise interactions',
    body: 'بعض الأدوية الشائعة (مثل أدوية الضغط أو الحساسية أو حتى بعض المضادات الحيوية) ممكن يكون ليها تأثير على الأداء الرياضي أو على استجابة الجسم للمجهود — سواء بتقليل معدل ضربات القلب المتوقع، أو التأثير على التوازن والتركيز، أو زيادة الحساسية للحرارة.\n\nمن المهم إن أي عميل يأخذ دواء بشكل مستمر يبلّغ فريقه الرياضي (المدرب والصيدلي) من أجل البرنامج التدريبي ييتصمم بشكل آمن حول الدواء هذا.',
    bodyEn: 'Some common medications (such as blood pressure or allergy medications, or even certain antibiotics) can affect athletic performance or the body\'s response to exertion — whether by lowering the expected heart rate, affecting balance and focus, or increasing heat sensitivity.\n\nIt is important that any client taking a medication regularly inform their sports team (coach and pharmacist) so the training program can be designed safely around that medication.'
  },
  {
    specialty: 'pharmacist',
    category: 'education',
    title: 'أهمية إبلاغ فريقك الطبي بكل شيء بتاخدها',
    titleEn: 'Why it matters to tell your medical team everything you take',
    body: 'كثير من الرياضيين ياخدوا أدوية أو مكملات دون ما يبلّغوا مدربهم أو الفريق الطبي المسؤول عنهم، فاكرين أنها شيء بسيطة أو مالهاش علاقة بالتمرين. لكن أي دواء أو مكمّل ممكن يأثر على قرارات التأهيل، توقيت التمرين، أو حتى نتيجة فحص منشطات لو الرياضي يلعب في مسابقات رسمية.\n\nقاعدة بسيطة: أي شيء بتاخدها بانتظام — دواء، مكمّل، أو حتى فيتامين — يجب أن يعرفها فريقك الطبي على المنصة.',
    bodyEn: 'Many athletes take medications or supplements without telling their coach or the medical team responsible for them, assuming it is minor or unrelated to training. But any medication or supplement can affect rehab decisions, training timing, or even a doping test result if the athlete competes in official events.\n\nSimple rule: anything you take regularly — medication, supplement, or even a vitamin — should be known to your medical team on the platform.'
  },

  /* ==================== أخصائي علاج طبيعي ==================== */
  {
    specialty: 'physio',
    category: 'protocol',
    title: 'مبادئ العلاج الطبيعي بعد الإصابة',
    titleEn: 'Principles of physical therapy after an injury',
    body: 'العلاج الطبيعي الفعّال يعتمد على مبدأ التحميل التدريجي: تقليل الحمل المؤلم في البداية دون توقف كامل عن الحركة، ثم استعادة مدى الحركة الطبيعي، ثم تقوية تدريجية، وأخيرًا تمارين تحاكي متطلبات الرياضة نفسها قبل العودة الكاملة.\n\nالانتقال من مرحلة للتانية يصبح بمعايير واضحة (مثل مستوى الألم أو القدرة على أداء حركة معينة بدون تعويض) ليس بعدد أيام ثابت، لأن كل حالة تختلف في سرعة استجابتها.',
    bodyEn: 'Effective physical therapy relies on the principle of gradual loading: reducing painful load early on without stopping movement completely, then restoring normal range of motion, then progressive strengthening, and finally exercises that mimic the demands of the sport itself before a full return.\n\nMoving from one stage to the next follows clear criteria (such as pain level or the ability to perform a movement without compensation), not a fixed number of days, because each case responds at a different pace.'
  },
  {
    specialty: 'physio',
    category: 'protocol',
    title: 'العلاج اليدوي والتحفيز الكهربائي — نظرة عامة',
    titleEn: 'Manual therapy and electrical stimulation — an overview',
    body: 'العلاج اليدوي (Manual therapy) يشمل تقنيات مثل التدليك العلاجي وتحريك المفصل بشكل يدوي لتحسين مدى الحركة وتقليل التيبس. التحفيز الكهربائي (مثل TENS) يستخدم أحيانًا للمساعدة في تسكين الألم مؤقتًا.\n\nالتقنيات هذه تكون أكثر فاعلية عندما تترافق مع برنامج تمارين تأهيلية فعّالة، ليست كبديل عنه — التمرين نفسه هو الذي يبني القوة والتحمل على المدى الطويل.',
    bodyEn: 'Manual therapy includes techniques such as therapeutic massage and manually mobilizing the joint to improve range of motion and reduce stiffness. Electrical stimulation (such as TENS) is sometimes used to help relieve pain temporarily.\n\nThese techniques are more effective alongside an active rehab exercise program, not as a replacement for it — exercise itself is what builds strength and endurance over the long term.'
  },
  {
    specialty: 'physio',
    category: 'education',
    title: 'الإطالة مقابل التقوية — إمتى تحتاج كل واحدة؟',
    titleEn: 'Stretching versus strengthening — when do you need each?',
    body: 'الإطالة تساعد على تحسين مدى الحركة والمرونة، ومفيدة كجزء من الإحماء أو التهدئة، لكنها لوحدها ليس كافية لعلاج ضعف عضلي أو منع إصابة متكررة. التقوية هي التي تبني قدرة العضلة والوتر على تحمل الحمل بمرور الوقت وتقلل خطر تكرار الإصابة.\n\nالبرنامج المتوازن يجمع الاثنين حسب احتياج الحالة، ليست نوع واحد فقط — والتقييم المهني هو الذي يحدد النسبة المناسبة لكل رياضي.',
    bodyEn: 'Stretching helps improve range of motion and flexibility and is useful as part of a warm-up or cool-down, but on its own it is not enough to treat muscle weakness or prevent a repeat injury. Strengthening is what builds the muscle and tendon\'s capacity to tolerate load over time and reduces the risk of re-injury.\n\nA balanced program combines both according to the case\'s needs, not just one — and a professional assessment is what determines the right mix for each athlete.'
  },
  {
    specialty: 'physio',
    category: 'protocol',
    title: 'مراحل العودة للرياضة بعد الإصابة (Return to Sport)',
    titleEn: 'Stages of return to sport after an injury',
    body: 'العودة الآمنة للرياضة بعد إصابة تمر عادة بمراحل: استعادة مدى الحركة الكامل بدون ألم، ثم تقوية تدريجية توصل لمستوى قوة قريب من الجانب السليم، ثم تمارين تحمّل وظيفية (جري، قفز، تغيير اتجاه)، وأخيرًا تمارين رياضية محددة تحاكي طبيعة اللعبة قبل الرجوع للمنافسة الكاملة.\n\nالعجلة في الرجوع قبل اكتمال المراحل هذه من أكبر أسباب تكرار الإصابة، والقرار النهائي بالرجوع يجب أن يكون بالاتفاق بين المدرب وأخصائي التأهيل.',
    bodyEn: 'A safe return to sport after an injury usually moves through stages: restoring full pain-free range of motion, then progressive strengthening up to a level close to the uninjured side, then functional load-bearing exercises (running, jumping, changing direction), and finally sport-specific drills that mimic the demands of the game before returning to full competition.\n\nRushing the return before these stages are complete is one of the biggest causes of re-injury, and the final return-to-play decision must be a joint agreement between the coach and the rehab specialist.'
  },

  /* ==================== أخصائي تأهيل ==================== */
  {
    specialty: 'rehab',
    category: 'condition',
    title: 'متلازمة الإفراط في التدريب (Overtraining Syndrome)',
    titleEn: 'Overtraining syndrome',
    body: 'متلازمة الإفراط في التدريب تحدث عندما يكون حمل التدريب أكبر من قدرة الجسم على التعافي منه لفترة طويلة، دون راحة أو تغذية كافية. من علاماتها: هبوط مستمر في الأداء رغم استمرار التدريب، تعب عام وإرهاق لا يتحسن بالراحة العادية، اضطراب في النوم، تغيّر في المزاج أو زيادة سرعة الانفعال، وزيادة قابلية الإصابة أو المرض المتكرر.\n\nالتعامل معاها يحتاج تقليل حمل التدريب فعليًا (ليس فقط يوم راحة أو اثنين) لفترة كافية، مع تقييم النوم والتغذية والحمل النفسي، ومتابعة دقيقة لعلامات التعافي قبل الرجوع التدريجي لمستوى التدريب المعتاد.',
    bodyEn: 'Overtraining syndrome occurs when training load exceeds the body\'s capacity to recover from it over a long period, without adequate rest or nutrition. Signs include a persistent drop in performance despite continued training, general fatigue that does not improve with normal rest, disrupted sleep, mood changes or increased irritability, and greater susceptibility to injury or recurring illness.\n\nManaging it requires an actual reduction in training load (not just a day or two off) for a sufficient period, along with assessing sleep, nutrition, and psychological load, and closely tracking signs of recovery before gradually returning to the usual training level.'
  },
  {
    specialty: 'rehab',
    category: 'protocol',
    title: 'بروتوكول POLICE للإصابات الحادة',
    titleEn: 'The POLICE protocol for acute injuries',
    body: 'بروتوكول POLICE (تطوير حديث لبروتوكول RICE القديم) بيرمز لـ: الحماية (Protection)، التحميل الأمثل (Optimal Loading)، الثلج (Ice)، الضغط (Compression)، والرفع (Elevation). الفرق الأساسي عن RICE إن الراحة الكاملة اتستبدلت بـ"تحميل أمثل" — أي حركة خفيفة ومتحكم فيها بدل التوقف التام، لأن الحركة المبكرة المناسبة تساعد على التعافي.\n\nهذا بروتوكول للإسعافات الأولية في أول 48-72 ساعة بعد الإصابة الحادة، وبعدها لازم انتقال لخطة تأهيل منظمة تحت إشراف مختص.',
    bodyEn: 'The POLICE protocol (a modern update of the older RICE protocol) stands for Protection, Optimal Loading, Ice, Compression, and Elevation. The key difference from RICE is that complete rest is replaced with "optimal loading" — light, controlled movement instead of total immobilization, because appropriate early movement supports recovery.\n\nThis is a first-aid protocol for the first 48–72 hours after an acute injury, after which there must be a transition to a structured rehab plan under a specialist\'s supervision.'
  },
  {
    specialty: 'rehab',
    category: 'education',
    title: 'مراحل التأهيل بعد الإصابة — إطار عام',
    titleEn: 'Stages of rehab after an injury — a general framework',
    body: 'برنامج التأهيل الجيد يمر عادة بأربع مراحل: تهدئة الالتهاب وحماية المنطقة المصابة، استعادة مدى الحركة الطبيعي، تقوية تدريجية للعضلات والأوتار المحيطة، وأخيرًا تمارين وظيفية تحاكي حركة الرياضة الفعلية. كل مرحلة ليها معايير واضحة للانتقال للي بعدها، ليس مدة زمنية ثابتة.\n\nتخطي مرحلة أو العجلة في التقدم من أكثر أسباب تكرار الإصابة أو إطالة مدة التعافي الفعلية.',
    bodyEn: 'A good rehab program usually moves through four stages: calming inflammation and protecting the injured area, restoring normal range of motion, progressively strengthening the surrounding muscles and tendons, and finally functional exercises that mimic the actual movement of the sport. Each stage has clear criteria for moving to the next, not a fixed time period.\n\nSkipping a stage or rushing progress is one of the leading causes of re-injury or of actually prolonging recovery time.'
  },
  {
    specialty: 'rehab',
    category: 'education',
    title: 'الوقاية من تكرار الإصابة',
    titleEn: 'Preventing repeat injuries',
    body: 'أكثر من نصف إصابات الرياضيين تكون إصابات متكررة لنفس المنطقة، غالبًا بسبب الرجوع للتمرين بدري قبل اكتمال القوة والتحكم الحركي الكامل. من أهم عوامل الوقاية: برنامج تقوية وقائي مستمر (ليس فقط بعد الإصابة)، إحماء منظم قبل كل تمرين، إدارة حمل التدريب بشكل تدريجي بدون قفزات مفاجئة، والاهتمام بالنوم والتغذية كجزء أساسي من التعافي.\n\nمتابعة دورية مع أخصائي التأهيل حتى بعد التعافي الكامل تساعد في اكتشاف أي ضعف متبقي قبل ما يتحول لإصابة جديدة.',
    bodyEn: 'More than half of athletic injuries are repeat injuries to the same area, often because of returning to training early, before strength and full motor control are complete. Key prevention factors include an ongoing preventive strengthening program (not just after an injury), a structured warm-up before every session, gradually managing training load without sudden jumps, and treating sleep and nutrition as an essential part of recovery.\n\nRegular follow-up with a rehab specialist even after full recovery helps catch any remaining weakness before it turns into a new injury.'
  },

  /* ==================== طبيب طب رياضي ==================== */
  {
    specialty: 'sports_medicine',
    category: 'education',
    title: 'دور طبيب الطب الرياضي — إمتى نلجأ له تحديدًا؟',
    titleEn: 'The role of a sports medicine doctor — when exactly do you need one?',
    body: 'طبيب الطب الرياضي متخصص في الحالات التي تحدث بسبب أو أثناء ممارسة الرياضة، ويشوف الصورة الكاملة للرياضي: الإصابة، الحمل التدريبي، الأداء، والحالة العامة مع بعض — ليس فقط المنطقة المصابة مثل طبيب العظام، ولا الجانب الحركي فقط مثل أخصائي التأهيل.\n\nيكون الاختيار المناسب عندما يكون فيه أكثر من عامل مؤثر في نفس الوقت — مثل رياضي بيعاني من إصابات متكررة، هبوط في الأداء مع تعب عام، أو شيء لتقييم شامل قبل موسم أو مسابقة مهمة.',
    bodyEn: 'A sports medicine doctor specializes in conditions caused by or occurring during sport, and looks at the athlete\'s full picture together: the injury, training load, performance, and overall health — not just the injured area like an orthopedist, or just the movement side like a rehab specialist.\n\nThey are the right choice when more than one factor is at play at once — such as an athlete with recurring injuries, a performance drop combined with general fatigue, or a need for a comprehensive assessment before an important season or competition.'
  },
  {
    specialty: 'sports_medicine',
    category: 'protocol',
    title: 'الفحص الطبي الدوري قبل الموسم الرياضي (PPE)',
    titleEn: 'The pre-participation examination (PPE) before a sports season',
    body: 'الفحص الطبي قبل الموسم (Pre-participation Examination) فحص شامل يتعمل قبل ما الرياضي يبدأ موسم تدريبي أو تنافسي جديد، ويشمل عادة: التاريخ المرضي والعائلي، فحص القلب والأوعية الدموية، فحص الجهاز الحركي (المفاصل والعضلات)، وأحيانًا تقييم للياقة العامة حسب نوع الرياضة.\n\nهدفه الأساسي اكتشاف أي عامل خطورة (مثل مشكلة قلبية غير معروفة أو ضعف عضلي غير متوازن) قبل ما يتحول لمشكلة أثناء المجهود الشديد، ومفروض يتكرر بشكل دوري ليس مرة واحدة فقط.',
    bodyEn: 'The pre-participation examination is a comprehensive check done before an athlete starts a new training or competitive season, and it usually includes personal and family medical history, a cardiovascular exam, a musculoskeletal exam (joints and muscles), and sometimes a general fitness assessment depending on the sport.\n\nIts main goal is to catch any risk factor (such as an undiagnosed heart issue or an imbalanced muscular weakness) before it turns into a problem during intense effort, and it should be repeated periodically, not done just once.'
  },
  {
    specialty: 'sports_medicine',
    category: 'condition',
    title: 'الإجهاد الحراري وضربة الشمس أثناء التمرين',
    titleEn: 'Heat illness and heatstroke during exercise',
    body: 'الإجهاد الحراري يحدث عندما الجسم يعجز يبرّد نفسه بكفاءة أثناء المجهود في جو حر أو رطب، ويبدأ بأعراض مثل تعب زائد وصداع ودوخة وتقلصات عضلية، وممكن يتطور لضربة شمس (حالة طارئة) لو ظهرت لخبطة في التركيز أو ارتفاع شديد في حرارة الجسم أو توقف التعرّق.\n\nالوقاية تعتمد على الترطيب الكافي قبل وأثناء وبعد التمرين، التأقلم التدريجي مع الحر، وتجنب المجهود الشديد في أوقات الذروة الحرارية. أي علامة تدل على ضربة شمس محتملة (تلخبط ذهني، فقدان وعي، حرارة مرتفعة جدًا) حالة طوارئ يجب أن تدخل طبي فوري.',
    bodyEn: 'Heat illness occurs when the body cannot cool itself efficiently during exertion in hot or humid conditions, starting with symptoms such as excessive fatigue, headache, dizziness, and muscle cramps, and it can progress to heatstroke (a medical emergency) if confusion, a sharp rise in body temperature, or a stop in sweating appears.\n\nPrevention relies on adequate hydration before, during, and after exercise, gradual heat acclimatization, and avoiding intense effort during peak heat hours. Any sign of possible heatstroke (mental confusion, loss of consciousness, very high temperature) is an emergency requiring immediate medical attention.'
  },
  {
    specialty: 'sports_medicine',
    category: 'condition',
    title: 'نقص التوافر الطاقي عند الرياضيين (RED-S)',
    titleEn: 'Relative Energy Deficiency in Sport (RED-S)',
    body: 'نقص التوافر الطاقي (Relative Energy Deficiency in Sport) يحدث عندما الطاقة التي الرياضي ياخدها من الأكل ليس كافية لتغطية احتياجات التمرين مع باقي وظائف الجسم الأساسية، سواء كان هذا مقصود (تقييد أكل) أو غير مقصود (زيادة حمل تدريب دون زيادة أكل مناسبة).\n\nالتأثيرات تتعدى الأداء الرياضي لتشمل صحة العظام، الدورة الهرمونية، والمناعة، وبتتشابه أعراضه أحيانًا مع الإفراط في التدريب. التقييم والتعامل معاها يحتاج فريق متكامل (طبيب طب رياضي وأخصائي تغذية، وأحيانًا أخصائي نفسي) ليس حل غذائي بسيط فقط.',
    bodyEn: 'Relative Energy Deficiency in Sport happens when the energy an athlete takes in from food is not enough to cover training demands alongside the body\'s other essential functions, whether that is intentional (restricted eating) or unintentional (increased training load without a matching increase in food intake).\n\nIts effects go beyond athletic performance to include bone health, hormonal cycles, and immunity, and its symptoms sometimes resemble overtraining. Assessing and managing it needs an integrated team (a sports medicine doctor and a nutrition specialist, and sometimes a psychologist), not just a simple dietary fix.'
  },
  {
    specialty: 'sports_medicine',
    category: 'protocol',
    title: 'ارتجاج المخ في الرياضة — مبدأ "لو فيه شك، اخرج"',
    titleEn: 'Concussion in sport — the "if in doubt, sit out" principle',
    body: 'ارتجاج المخ إصابة في وظيفة المخ تحدث بسبب ضربة مباشرة أو غير مباشرة للرأس، وممكن تظهر أعراضه (صداع، دوخة، تلخبط، حساسية للضوء) فورًا أو بعد ساعات. القاعدة الأساسية في أي شك بارتجاج: الرياضي يخرج من الملعب فورًا ولا يرجع لنفس اليوم، حتى لو الأعراض خفت بسرعة.\n\nالعودة للرياضة بعد ارتجاج تكون تدريجية على مراحل (راحة ذهنية وجسدية، ثم نشاط خفيف، ثم مجهود متزايد) وبإشراف طبي مباشر — العجلة في الرجوع بعد ارتجاج من أخطر القرارات التي ممكن تتاخد في الطب الرياضي.',
    bodyEn: 'A concussion is an injury to brain function caused by a direct or indirect blow to the head, and its symptoms (headache, dizziness, confusion, light sensitivity) can appear immediately or hours later. The fundamental rule for any suspected concussion is that the athlete leaves the field immediately and does not return the same day, even if symptoms fade quickly.\n\nReturn to sport after a concussion is gradual and staged (mental and physical rest, then light activity, then increasing effort) and under direct medical supervision — rushing the return after a concussion is one of the most dangerous decisions that can be made in sports medicine.'
  },

  /* ==================== أخصائي نفسي رياضي ==================== */
  {
    specialty: 'psychologist',
    category: 'education',
    title: 'قلق ما قبل المنافسة — شيء طبيعية ومتقدر تتعامل معاها',
    titleEn: 'Pre-competition anxiety — normal, and manageable',
    body: 'التوتر قبل المنافسة إحساس طبيعي جدًا ومعظم الرياضيين بيمروا بيه، وبدرجة معينة ممكن حتى يحسّن مستوى التركيز والانتباه. المشكلة تصبح عندما القلق يوصل لدرجة يؤثر فيها على الأداء أو النوم أو الاستمتاع بالرياضة نفسها.\n\nمن الأساليب العامة التي تساعد: روتين ثابت قبل المنافسة، تمارين تنفس بسيطة، والتركيز على العملية (الأداء نفسه) بدل النتيجة فقط. لو القلق بقى مستمر ويأثر بشكل واضح على حياة الرياضي اليومية ليست فقط يوم المنافسة، التقييم من أخصائي نفسي رياضي يساعد يحدد السبب والأسلوب الأنسب للتعامل معاه.',
    bodyEn: 'Pre-competition nervousness is a very normal feeling and most athletes experience it; at a certain level it can even improve focus and attention. The issue arises when anxiety reaches a level that affects performance, sleep, or enjoyment of the sport itself.\n\nGeneral approaches that help include a consistent pre-competition routine, simple breathing exercises, and focusing on the process (the performance itself) rather than only the outcome. If the anxiety becomes persistent and clearly affects the athlete\'s daily life, not just competition day, an assessment by a sports psychologist helps identify the cause and the most suitable approach for managing it.'
  },
  {
    specialty: 'psychologist',
    category: 'condition',
    title: 'الاحتراق النفسي الرياضي (Burnout)',
    titleEn: 'Athlete burnout',
    body: 'الاحتراق النفسي حالة من الإنهاك الجسدي والذهني تحدث مع استمرار ضغط التدريب والمنافسة لفترة طويلة دون توازن كافي، ومن علاماتها الشائعة: فقدان الحماس والدافع الذي كان موجود قبل كده، إحساس دائم بالإرهاق لا يتحسن بالراحة العادية، وابتعاد تدريجي عن الرياضة نفسيًا حتى لو الرياضي مستمر فيها جسديًا.\n\nبتتشابه أحيانًا مع الإفراط في التدريب الجسدي، لكن جانبها النفسي محتاج تقييم منفصل. التعامل معاها يحتاج مراجعة شاملة لحمل التدريب والحياة حول الرياضة مع بعض، ليس فقط يوم راحة أو اثنين.',
    bodyEn: 'Burnout is a state of physical and mental exhaustion that develops from sustained training and competition pressure over a long period without enough balance. Common signs include losing the enthusiasm and motivation that used to be there, a persistent sense of exhaustion that does not improve with normal rest, and gradually disengaging from the sport emotionally even while continuing to participate physically.\n\nIt sometimes resembles physical overtraining, but its psychological side needs a separate assessment. Managing it requires a comprehensive review of both training load and life around the sport together, not just a day or two of rest.'
  },
  {
    specialty: 'psychologist',
    category: 'education',
    title: 'الخوف من تكرار الإصابة بعد العودة للرياضة',
    titleEn: 'Fear of re-injury after returning to sport',
    body: 'كثير من الرياضيين يكملوا التعافي الجسدي بالكامل (قوة، مدى حركة، لياقة) لكن يكون عندهم تردد أو خوف من تكرار نفس الإصابة، خصوصًا في الحركات التي كانت سبب الإصابة الأولى. هذا إحساس شائع جدًا وليس معناه ضعف أو مبالغة.\n\nتجاهل الجانب هذا والاعتماد على الجاهزية الجسدية فقط ممكن يأثر على طريقة أداء الحركة أو يأخر الثقة الكاملة في الرجوع للمستوى السابق. دمج الجانب النفسي في خطة العودة للرياضة (بالتنسيق بين أخصائي التأهيل والأخصائي النفسي) يساعد الرياضي يرجع بثقة كاملة ليست فقط بجسم سليم.',
    bodyEn: 'Many athletes complete their physical recovery fully (strength, range of motion, fitness) but are left with hesitation or fear of repeating the same injury, especially in the movements that caused the original injury. This is a very common feeling and does not mean weakness or exaggeration.\n\nIgnoring this side and relying on physical readiness alone can affect how a movement is performed or delay full confidence in returning to the previous level. Integrating the psychological side into the return-to-sport plan (coordinated between the rehab specialist and the psychologist) helps the athlete return with full confidence, not just a sound body.'
  },
  {
    specialty: 'psychologist',
    category: 'education',
    title: 'الجانب النفسي في التعافي من الإصابات الطويلة',
    titleEn: 'The psychological side of recovering from long-term injuries',
    body: 'الإصابة الطويلة ليست فقط تحدي جسدي — تأتي معاها في الغالب إحساس بالإحباط، فقدان جزء من الهوية أو الروتين اليومي، وأحيانًا قلق على مستقبل الرياضي الرياضي. التعامل مع الجانب هذا بشكل واعي يحسّن التزام الرياضي ببرنامج التأهيل نفسه.\n\nالتواصل المستمر مع الفريق (المدرب والأخصائي والأخصائي النفسي) عن الحالة النفسية أثناء التعافي، ليس فقط التقدم الجسدي، يساعد في اكتشاف أي صعوبة بدري والتعامل معاها قبل ما تأثر على الالتزام بالبرنامج.',
    bodyEn: 'A long-term injury is not just a physical challenge — it often brings a sense of frustration, the loss of part of one\'s identity or daily routine, and sometimes worry about the athlete\'s future in the sport. Consciously addressing this side improves the athlete\'s commitment to the rehab program itself.\n\nOngoing communication with the team (coach, specialist, and psychologist) about the athlete\'s emotional state during recovery, not just physical progress, helps catch any difficulty early and address it before it affects adherence to the program.'
  }
];
