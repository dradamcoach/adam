/*
 * ADAM — مكتبة البيوميكانيك
 * كل نص [عربي, إنجليزي]. المحتوى تعليمي وليس بديلًا عن تقييم الأخصائي.
 * راجعها الكوتش أحمد ووافق عليها (13 أكتوبر 2026).
 * الرسومات أصلية لـ ADAM (تُرسم بالكود من fig)، ولا توجد صور من الخارج.
 */
export const BIOMECH = {
  version: '2026-10-13',
  reviewed: true,
  note: [
    'تشرح هذه المكتبة كيف يتحرك جسمك لكي تتمرن بذكاء وأمان أكبر. إذا كان لديك ألم أو إصابة، فالأخصائي هو من يحدد ما يناسبك.',
    'This library explains how your body moves so you can train smarter and safer. If you have pain or an injury, a specialist decides what suits you.'
  ],
  joints: [
    ['knee', 'الركبة', 'Knee'], ['hip', 'الحوض', 'Hip'], ['back', 'الظهر', 'Back'],
    ['shoulder', 'الكتف', 'Shoulder'], ['ankle', 'الكاحل', 'Ankle'], ['elbow', 'الكوع والرسغ', 'Elbow and wrist']
  ],
  groups: [
    { id: 'basics', t: ['كيف جسمك يتحرك', 'How your body moves'], d: ['8 أفكار بسيطة تفسّر لماذا يصبح التمرين أصعب أو أسهل، ولماذا يُحدث التكنيك فرقًا.', '8 simple ideas that explain why an exercise feels harder or easier, and why technique matters.'] },
    { id: 'moves', t: ['الحركات الأساسية', 'Fundamental movements'], d: ['11 حركة يُبنى عليها أي برنامج: ما الذي يعمل، وأين الصعوبة، والأخطاء وتصحيحها.', '11 movements every program is built on: what works, where it gets hard, and common mistakes with fixes.'] }
  ],

  topics: [
    /* ======================== الأساسيات ======================== */
    {
      id: 'planes', g: 'basics', fig: 'planes', joints: [],
      t: ['المستويات الثلاثة للحركة', 'The three planes of motion'],
      s: ['يتحرك جسمك للأمام وللخلف، وللجانبين، ويدور. والبرنامج الجيد يدرّب الثلاثة.', 'Your body moves forward and back, side to side, and in rotation. A good program trains all three.'],
      body: [
        [['المستوى الأمامي الخلفي', 'Sagittal plane'], ['حركات للأمام وللخلف مثل السكوات والجري والبايسبس، وأغلب تمارين الجيم تقع في هذا المستوى.', 'Forward and backward movements such as squats, running and curls. Most gym exercises live here.']],
        [['المستوى الجانبي', 'Frontal plane'], ['حركات جانبية مثل اللانچ الجانبي والرفرفة الجانبية للكتف، وهي مهمة لثبات الحوض والركبة.', 'Side-to-side movements such as lateral lunges and lateral raises. Important for hip and knee stability.']],
        [['مستوى اللف', 'Transverse plane'], ['حركات الدوران مثل الرمي وضربة التنس والدوران بالكابل، وأغلب الرياضات فيها دوران كثير.', 'Rotational movements such as throwing, a tennis swing or cable chops. Most sports involve a lot of rotation.']],
        [['لماذا يهمك؟', 'Why it matters'], ['إذا كان برنامجك كله للأمام وللخلف، يصبح جسمك أقل جاهزية للحركات الجانبية والدورانية التي تحدث في الرياضة والحياة. أضف تمرينًا جانبيًا وتمرين دوران أو مقاومة دوران كل أسبوع.', 'If all your training is forward and back, your body is less ready for the sideways and twisting movements of sport and daily life. Add a side-to-side exercise and a rotation or anti-rotation exercise every week.']]
      ],
      mistakes: [
        [['الاقتصار على مستوى واحد', 'Training one plane only'], ['أغلب تمارين الجيم للأمام والخلف؛ أضف حركات جانبية ودورانية.', 'Most gym work moves forward and back; add side-to-side and rotation.']],
        [['إهمال الدوران ومقاومته', 'Skipping rotation and anti-rotation'], ['يحتاج إليهما أغلب الرياضات، ويساعدان على ثبات الجذع.', 'Most sports need them, and they help trunk stability.']]
      ],
      ex: ['ex_lateral_lunge', 'wg_pallof_press', 'ad_medicine_ball_rotational_throw']
    },
    {
      id: 'levers', g: 'basics', fig: 'levers', joints: ['elbow', 'ankle'],
      t: ['الروافع في جسمك', 'Levers in your body'],
      s: ['كل مفصل رافعة: نقطة ارتكاز، وقوة من العضلة، ومقاومة. نوع الرافعة يحدد إذا كانت الحركة لصالح القوة أم السرعة.', 'Every joint is a lever: a pivot, a muscle force and a resistance. The lever type decides whether the movement favours force or speed.'],
      body: [
        [['النوع الأول', 'First class'], ['الارتكاز في المنتصف، مثل أرجوحة التوازن. مثال: هزّ رأسك للأمام وللخلف فوق الفقرات.', 'Pivot in the middle, like a seesaw. Example: nodding your head on the top of the spine.']],
        [['النوع الثاني', 'Second class'], ['المقاومة في المنتصف. مثال: الارتفاع على أصابع قدميك (Calf raise)؛ الارتكاز عند الأصابع ووزنك في المنتصف والسمانة تشد من الكعب. لصالح القوة.', 'Resistance in the middle. Example: a calf raise; the pivot is at the toes, your weight in the middle and the calf pulls on the heel. It favours force.']],
        [['النوع الثالث', 'Third class'], ['القوة في المنتصف، وهذا حال أغلب مفاصل الجسم. مثال: البايسبس يشد قريبًا من الكوع والوزن بعيد في يدك. فتعمل العضلة أكثر، لكن اليد تتحرك بسرعة وبمدى كبير.', 'Force in the middle, which is most joints in the body. Example: the biceps pulls close to the elbow while the weight sits far away in your hand. The muscle works harder, but the hand moves fast and far.']],
        [['الخلاصة العملية', 'Practical takeaway'], ['تُنتج العضلات قوة أكبر بكثير من الوزن الذي ترفعه، لذلك تحتاج الأوتار والمفاصل إلى التعوّد على الحمل بالتدريج.', 'Muscles produce far more force than the weight you lift, which is why tendons and joints need to adapt to load gradually.']]
      ],
      mistakes: [
        [['إبعاد الحمل عن الجسم', 'Holding the load far from the body'], ['يطول ذراع المقاومة فيزيد الجهد على أسفل الظهر؛ أبقِ الحمل قريبًا.', 'A longer lever means more work for the lower back; keep the load close.']],
        [['الحركة السريعة بلا تحكم', 'Fast, uncontrolled movement'], ['ترتفع القوة على المفصل فجأة؛ تحكّم في النزول.', 'Joint forces jump; control the lowering.']]
      ],
      ex: ['ex_calf_raise']
    },
    {
      id: 'moment', g: 'basics', fig: 'moment', joints: ['shoulder', 'back'],
      t: ['العزم وذراع العزم', 'Torque and moment arm'],
      s: ['يصبح الوزن نفسه أثقل كلما ابتعد عن المفصل، وهذا أهم مفهوم في البيوميكانيك.', 'The same weight feels heavier the further it is from the joint. This is the most important idea in biomechanics.'],
      body: [
        [['المعادلة', 'The formula'], ['العزم = القوة × المسافة العمودية بين خط القوة والمفصل (ذراع العزم). وزن 5 كيلو على بُعد 60 سم من الكتف يُحدث ضعف العزم الذي يُحدثه على بُعد 30 سم.', 'Torque = force × the perpendicular distance between the line of force and the joint (the moment arm). A 5 kg weight 60 cm from the shoulder makes twice the torque it makes at 30 cm.']],
        [['في السكوات', 'In the squat'], ['إذا مال جذعك للأمام أكثر، يبتعد الحوض عن خط البار وينتقل الحمل إلى الألوية والظهر. وإذا كان جذعك أكثر استقامة، تبتعد الركبة عن الخط وينتقل الحمل إلى الفخذ الأمامي.', 'If your trunk leans further forward, the hip moves away from the bar line and the load shifts to the glutes and back. If your trunk is more upright, the knee moves away from the line and the load shifts to the quads.']],
        [['في الديدلفت', 'In the deadlift'], ['كل سنتيمتر يبتعد فيه البار عن رجلك يزيد العزم على أسفل الظهر، لذلك يجب أن يتحرك البار ملاصقًا للرجل.', 'Every centimetre the bar drifts away from your legs increases the torque on your lower back. That is why the bar should stay close to your legs.']],
        [['كيف تستخدمه', 'How to use it'], ['يمكنك أن تصعّب التمرين دون زيادة الوزن بإبعاد الوزن عن المفصل (ذراع ممدود بدل المثني، أو بلانك واليدان متقدمتان للأمام). ويمكنك أن تسهّله عند وجود ألم بتقريب الوزن.', 'You can make an exercise harder without adding weight by moving the load further from the joint (straight arm instead of bent, or a plank with hands further forward). You can make it easier when something hurts by bringing the load closer.']]
      ],
      mistakes: [
        [['عزم كبير على مفصل ضعيف', 'A big moment on a weak joint'], ['ابدأ بذراع أقصر أو وزن أقل ثم تدرّج.', 'Start with a shorter lever or less weight, then progress.']],
        [['ذراع مقاومة طويلة بلا داعٍ', 'An unnecessarily long lever'], ['قرّب الوزن أو اثنِ المرفق قليلًا لتقلل العزم.', 'Bring the weight closer or bend the elbow slightly to lower the moment.']]
      ],
      ex: ['ex_barbell_back_squat', 'ex_deadlift']
    },
    {
      id: 'curve', g: 'basics', fig: 'curve', joints: ['elbow'],
      t: ['منحنى القوة ونقطة الصعوبة', 'Strength curve and sticking point'],
      s: ['لا يكون التمرين بالصعوبة نفسها طوال الحركة، ففيه نقطة تتوقف عندها، وهي التي تحدد الوزن الذي تستطيع رفعه.', 'An exercise is not equally hard through the whole range. There is a point where you get stuck, and that point sets the weight you can lift.'],
      body: [
        [['لماذا يحدث؟', 'Why it happens'], ['يتغير ذراع العزم مع زاوية المفصل، وتتغير قدرة العضلة أيضًا حسب طولها. في تمرين البايسبس بالدمبل، تكون أصعب نقطة عندما يكون الكوع بزاوية 90 درجة، لأن الدمبل يكون في أبعد مسافة أفقية عن الكوع.', 'The moment arm changes with joint angle, and the muscle\'s capacity also changes with its length. In a dumbbell curl, the hardest point is with the elbow at 90 degrees because the dumbbell is at its greatest horizontal distance from the elbow.']],
        [['أمثلة', 'Examples'], ['السكوات: بداية الصعود من الأسفل قرب وضع الفخذ الموازي. البنش: بضعة سنتيمترات فوق الصدر. الديدلفت: لحظة مفارقة البار للأرض أو عند الركبة.', 'Squat: early in the ascent, near thighs parallel. Bench: a few centimetres above the chest. Deadlift: as the bar leaves the floor or at the knees.']],
        [['كيف تتعامل معها', 'How to deal with it'], ['توقّف لمدة ثانيتين عند نقطة الصعوبة، أو تمرين بمدى جزئي حولها، أو شريط مقاومة مطاطي يزداد ثقله كلما صعدت. والأهم: تكنيك ثابت.', 'A two-second pause at the sticking point, partial-range work around it, or a resistance band that gets heavier as you rise. Above all, consistent technique.']]
      ],
      mistakes: [
        [['حمل أكبر من القدرة', 'More load than you can handle'], ['إن لم تتجاوز نقطة الصعوبة بتكنيك سليم فخفّف الوزن.', 'If you cannot pass the sticking point with good form, reduce the weight.']],
        [['زيادة مفاجئة في الحمل', 'A sudden jump in load'], ['زد الوزن تدريجيًا لتتكيف الأوتار والمفاصل.', 'Add weight gradually so tendons and joints can adapt.']]
      ],
      ex: ['ex_barbell_bench_press', 'ex_barbell_back_squat']
    },
    {
      id: 'contraction', g: 'basics', fig: 'contraction', joints: [],
      t: ['أنواع الانقباض', 'Types of muscle action'],
      s: ['تعمل العضلة وهي تقصر، وهي تطول، وهي ثابتة، ولكل نوع فائدته.', 'A muscle works while shortening, while lengthening and while holding still. Each has its own use.'],
      body: [
        [['انقباض بالقِصَر (Concentric)', 'Concentric'], ['تقصر العضلة وهي ترفع الحمل، مثل مرحلة الصعود في تمرين البايسبس، وهنا تشعر بالمجهود أكثر.', 'The muscle shortens as it lifts, like the upward phase of a curl. This is where effort feels highest.']],
        [['انقباض بالإطالة (Eccentric)', 'Eccentric'], ['تطول العضلة وهي تتحكم في النزول. وتستطيع تحمّل وزن أكبر مما في الانقباض بالقِصَر، وتسبب ألم عضلات أكثر في البداية. وهي مفيدة جدًا لتقوية الأوتار وللوقاية من شد الخلفية.', 'The muscle lengthens while controlling the lowering. It can handle more load than the concentric phase and causes more soreness at first. Very useful for tendon strength and for hamstring strain prevention.']],
        [['انقباض ثابت (Isometric)', 'Isometric'], ['تعمل العضلة دون أن يتحرك المفصل، مثل البلانك أو الجلوس على الحائط. وهو مفيد في التأهيل لأنه يقلل الألم عند كثير من الناس ويقوّي عند زاوية معينة.', 'The muscle works without the joint moving, like a plank or a wall sit. Useful in rehab because it eases pain for many people and builds strength at a specific angle.']],
        [['السرعة', 'Tempo'], ['النزول المتحكَّم فيه (2–3 ثوانٍ) يزيد زمن العمل تحت الحمل ويحسّن التحكم، ويكون الصعود بنيّة السرعة إذا كان الهدف قوة انفجارية.', 'A controlled lowering (2–3 seconds) increases time under tension and improves control. Lift with intent to move fast when the goal is power.']]
      ],
      mistakes: [
        [['إهمال مرحلة النزول', 'Rushing the lowering phase'], ['النزول المتحكم فيه جزء مهم من التمرين؛ لا تترك الوزن يسقط.', 'Controlled lowering is a key part of the exercise; do not drop the weight.']],
        [['تقليل المدى دائمًا أو الإطالة المؤلمة', 'Always cutting range, or painful stretching'], ['استخدم المدى الذي تتحكم فيه دون ألم.', 'Use the range you can control without pain.']]
      ],
      ex: ['ex_plank', 'ex_romanian_deadlift']
    },
    {
      id: 'chains', g: 'basics', fig: 'chains', joints: ['knee'],
      t: ['السلسلة المفتوحة والمغلقة', 'Open and closed chain'],
      s: ['هل قدمك أو يدك ثابتة على الأرض أم حرة؟ الفرق يغيّر طريقة عمل المفاصل.', 'Is your foot or hand fixed to the ground, or free? The difference changes how the joints work.'],
      body: [
        [['سلسلة مغلقة', 'Closed chain'], ['الطرف ثابت والجسم هو الذي يتحرك، مثل السكوات والضغط. تعمل فيها مفاصل كثيرة معًا، وهي أقرب إلى حركة الحياة والرياضة.', 'The limb is fixed and the body moves, like a squat or push-up. Many joints work together, closer to sport and daily movement.']],
        [['سلسلة مفتوحة', 'Open chain'], ['الطرف حر، مثل جهاز الرجل الأمامي (Leg extension) أو البايسبس. تعزل عضلة معينة وتتيح التحكم في الحمل بدقة.', 'The limb is free, like a leg extension or a curl. It isolates a specific muscle and lets you control the load precisely.']],
        [['أيهما أفضل؟', 'Which is better?'], ['كلاهما مفيد. في التأهيل، الأخصائي يختار النوع والمدى حسب الإصابة ومرحلة العلاج، خصوصًا بعد عمليات الركبة.', 'Both are useful. In rehab, the specialist chooses the type and range based on the injury and stage of recovery, especially after knee surgery.']]
      ],
      mistakes: [
        [['الاعتماد على نوع واحد', 'Relying on one type only'], ['اجمع بين السلسلة المفتوحة والمغلقة حسب هدفك.', 'Combine open- and closed-chain work to suit your goal.']],
        [['تجاهل ثبات المفصل', 'Ignoring joint stability'], ['السلسلة المغلقة تساعد على تدريب الثبات حول المفصل.', 'Closed-chain work helps train stability around the joint.']]
      ],
      ex: ['ex_leg_extension', 'ex_goblet_squat']
    },
    {
      id: 'balance', g: 'basics', fig: 'balance', joints: ['ankle'],
      t: ['الثبات ومركز الثقل', 'Stability and centre of mass'],
      s: ['ما دام مركز ثقلك فوق قاعدة قدميك فأنت ثابت، وهذا سر الوقفة الصحيحة في أي تمرين.', 'As long as your centre of mass is over your base of support, you are stable. That is the secret of a good setup in any exercise.'],
      body: [
        [['قاعدة الارتكاز', 'Base of support'], ['المساحة بين نقاط ملامستك للأرض. القدمان المتباعدتان تعطيان قاعدة أوسع وثباتًا أكثر، والقدم الواحدة تعطي قاعدة صغيرة واتزانًا أصعب.', 'The area between your points of contact with the ground. Feet apart give a wider base and more stability; one foot gives a small base and harder balance.']],
        [['خط البار', 'The bar line'], ['في السكوات والديدلفت والضغط فوق الرأس، يجب أن يظل البار (ومعه مركز ثقلك) فوق منتصف القدم. وإذا انحرف للأمام أو للخلف، يبذل جسمك مجهودًا لكي لا يسقط بدلًا من أن يرفع.', 'In the squat, deadlift and overhead press, the bar (and your centre of mass with it) should stay over mid-foot. If it drifts forward or back, your body spends effort staying upright instead of lifting.']],
        [['تمرين الاتزان', 'Balance training'], ['التمرين على رجل واحدة وتمارين الاتزان تقلل تكرار التواء الكاحل عند من أُصيبوا به من قبل.', 'Single-leg and balance exercises reduce repeat ankle sprains in people who have sprained before.']]
      ],
      mistakes: [
        [['الوقوف على قدم بلا تحكم', 'Uncontrolled single-leg work'], ['ابدأ بالاستناد الخفيف حتى يثبت الحوض.', 'Start with light support until the pelvis stays steady.']],
        [['تحريك النظر أثناء التوازن', 'Looking around while balancing'], ['ثبّت نظرك على نقطة أمامك.', 'Fix your eyes on a point ahead.']]
      ],
      ex: ['ex_single_leg_rdl', 'ex_bulgarian_split_squat']
    },
    {
      id: 'fv', g: 'basics', fig: 'fv', joints: [],
      t: ['القوة والسرعة', 'Force and velocity'],
      s: ['كلما ثقل الوزن أصبحت الحركة أبطأ، وتظهر أعلى قدرة انفجارية في المنتصف.', 'The heavier the load, the slower the movement. Peak power sits in the middle.'],
      body: [
        [['العلاقة', 'The relationship'], ['تستطيع العضلة أن تُنتج قوة كبيرة ببطء أو قوة أقل بسرعة، لكنها لا تستطيع الاثنين في الوقت نفسه.', 'A muscle can produce high force slowly or lower force quickly, but not both at once.']],
        [['القدرة (Power)', 'Power'], ['القدرة = القوة × السرعة. تصل لأعلاها عند أحمال متوسطة، وتختلف حسب التمرين (أخف في القفز وأثقل في الرفعات الأولمبية).', 'Power = force × velocity. It peaks at moderate loads, and the exact load varies by exercise (lighter for jumps, heavier for Olympic lifts).']],
        [['تطبيقها في برنامجك', 'Using it in your program'], ['للقوة القصوى: أوزان ثقيلة وتكرارات قليلة. للقدرة الانفجارية: قفز ورمي وأوزان متوسطة بنيّة السرعة. والرياضي يحتاج إلى الاثنين.', 'For maximal strength: heavy loads and low reps. For power: jumps, throws and moderate loads moved with intent. Athletes need both.']]
      ],
      mistakes: [
        [['السرعة بوزن ثقيل جدًا', 'Chasing speed with very heavy weight'], ['الوزن الثقيل جدًا لا يتحرك بسرعة؛ خصص أيامًا للقوة وأيامًا للسرعة.', 'Very heavy loads cannot move fast; keep separate strength and speed work.']],
        [['التدريب بسرعة واحدة دائمًا', 'Always training at one speed'], ['نوّع بين وزن ثقيل وبطيء ووزن خفيف وسريع.', 'Mix heavy and slow with light and fast.']]
      ],
      ex: ['ex_box_jump', 'ad_broad_jump', 'ex_medicine_ball_slam']
    },

    /* ======================== الحركات ======================== */
    {
      id: 'squat', g: 'moves', fig: 'squat', joints: ['knee', 'hip', 'ankle', 'back'],
      t: ['السكوات', 'Squat'],
      s: ['نزول وصعود بثني الركبة والحوض معًا، وهو أساس الجلوس والقيام والقفز.', 'Lowering and rising by bending the knees and hips together. The basis of sitting, standing and jumping.'],
      work: [['ينثني الكاحل والركبة والحوض معًا، والظهر ثابت.', 'The ankles, knees and hips bend together while the back stays braced.'], ['الفخذ الأمامي، والألوية، والضامّة (Adductors)، وعضلات الظهر تعمل للتثبيت.', 'Quadriceps, glutes and adductors, with the back muscles working to hold position.']],
      hard: ['بداية الصعود من الأسفل، قرب وضع الفخذ الموازي للأرض. هنا تكون المسافة بين خط البار والركبة والحوض في أكبرها.', 'Early in the ascent, near thighs parallel to the floor. Here the distance between the bar line and the knees and hips is at its largest.'],
      body: [
        [['الجذع المستقيم والجذع المائل', 'Upright versus leaning trunk'], ['وضع البار عاليًا على الظهر أو أمامًا على الكتف (Front squat) يجعل الجذع مستقيمًا والحمل أكثر على الفخذ الأمامي، ووضعه منخفضًا على الظهر يميل بالجذع ويضع حملًا أكثر على الألوية والظهر.', 'A high bar or a front squat keeps the trunk upright and puts more load on the quads. A lower bar position tilts the trunk and puts more load on the glutes and back.']],
        [['الركبة أمام الأصابع', 'Knees past toes'], ['طبيعي ومطلوب عند أغلب الناس. إذا منعت الركبة من التقدم، يميل الجسم للأمام وينتقل الحمل إلى الظهر.', 'Normal and needed for most people. If you stop the knees from travelling forward, the trunk leans more and the load shifts to the back.']]
      ],
      cues: [['قدمك كلها على الأرض والوزن على منتصف القدم.', 'Whole foot on the floor, weight over mid-foot.'], ['الركبتان في الاتجاه نفسه لأصابع قدميك.', 'Knees track in line with your toes.'], ['خذ نفسًا وشُدّ بطنك قبل أن تنزل.', 'Breathe in and brace before you descend.'], ['انزل إلى العمق الذي تستطيع فيه الحفاظ على وضع ظهرك.', 'Go as deep as you can while keeping your back position.']],
      mistakes: [
        [['انهيار الركبتين للداخل', 'Knees caving in'], ['ضغط زائد على الجزء الداخلي من الركبة والرضفة.', 'Extra stress on the inner knee and kneecap.']],
        [['ارتفاع الكعبين', 'Heels lifting'], ['ينتقل الوزن للأمام وتتحمل الركبة أكثر، والسبب غالبًا حركة الكاحل.', 'Weight shifts forward and the knees take more load. Ankle mobility is often the cause.']],
        [['ارتفاع الحوض قبل الصدر', 'Hips rising before the chest'], ['يتحول السكوات إلى رفعة يقودها الظهر وينتقل الحمل إلى أسفل الظهر.', 'The squat turns into a back-dominant lift and the lower back takes the load.']],
        [['تقوّس الظهر في الأسفل', 'Back rounding at the bottom'], ['التقوّس البسيط طبيعي، لكنه تحت وزن ثقيل يزيد الضغط على فقرات أسفل الظهر. انزل إلى عمق أقل حتى تتحكم فيه.', 'A little rounding is normal, but under heavy load it increases stress on the lower spine. Reduce depth until you control it.']]
      ],
      tweaks: [
        ['knee', ['ألم في الركبة: سكوات على صندوق لعمق مريح، ونزول بطيء 3 ثوانٍ.', 'Knee pain: box squat to a comfortable depth with a 3-second lowering.']],
        ['back', ['ألم في الظهر: جوبلت أو فرونت سكوات (جذع أكثر استقامة)، أو جهاز الرجل.', 'Back pain: goblet or front squat (more upright trunk), or the leg press.']],
        ['ankle', ['كاحل متيبس: ارفع الكعبين على قرص صغير واعمل على مرونة الكاحل.', 'Stiff ankles: raise your heels on a small plate and work on ankle mobility.']],
        ['hip', ['ألم في الحوض: جرّب وقفة أوسع أو أضيق مع توجيه الأصابع للخارج قليلًا حتى تجد الوضع المريح.', 'Hip pain: try a wider or narrower stance with toes slightly out until it feels comfortable.']]
      ],
      ex: ['ex_barbell_back_squat', 'ex_goblet_squat', 'wg_heel_elevated_goblet_squat', 'ex_leg_press']
    },
    {
      id: 'hinge', g: 'moves', fig: 'hinge', joints: ['hip', 'back'],
      t: ['الثني من الحوض (الديدلفت)', 'Hip hinge (deadlift)'],
      s: ['ثني من الحوض وظهرك مستقيم، وهو أساس رفع أي شيء من الأرض.', 'Bending at the hips with a neutral back. The basis of picking anything up from the floor.'],
      work: [['الحوض هو المفصل الأساسي، والركبة تنثني قليلًا، والظهر ثابت.', 'The hip is the main joint, the knees bend a little and the back stays braced.'], ['الألوية والخلفية (Hamstrings)، وعضلات الظهر تعمل للتثبيت، واللاتس تقرّب البار، والقبضة.', 'Glutes and hamstrings, with the back muscles holding position, the lats keeping the bar close, and grip.']],
      hard: ['في الديدلفت: من لحظة مفارقة البار للأرض حتى الركبة. في الرومانيان: في الأسفل عند أقصى مطّ للخلفية.', 'In the deadlift: from the floor to the knees. In the Romanian deadlift: at the bottom, where the hamstrings are most stretched.'],
      body: [
        [['البار ملاصق للرجل', 'Bar close to the legs'], ['كلما ابتعد البار عن رجلك، كبر ذراع العزم على الحوض والظهر. ويتحرك البار في خط عمودي فوق منتصف القدم.', 'The further the bar drifts from your legs, the larger the moment arm on the hips and back. The bar should travel vertically over mid-foot.']],
        [['ديدلفت أم رومانيان؟', 'Deadlift or Romanian?'], ['يبدأ الديدلفت من الأرض وفيه ثني أكثر للركبة، أما الرومانيان فيبدأ من الأعلى وينزل بدفع الحوض للخلف والركبة شبه ثابتة، فيعمل أكثر على الخلفية.', 'The deadlift starts from the floor with more knee bend. The Romanian deadlift starts from the top and pushes the hips back with nearly fixed knees, so it works the hamstrings more.']]
      ],
      cues: [['البار فوق منتصف القدم قبل أن تبدأ.', 'Bar over mid-foot before you start.'], ['ادفع الحوض للخلف لا للأسفل.', 'Push the hips back, not down.'], ['اضغط إبطيك كأنك تعصر برتقالة، ليظل البار ملاصقًا.', 'Squeeze your armpits as if holding oranges to keep the bar close.'], ['أنهِ الحركة بالألوية دون أن تميل بظهرك للخلف.', 'Finish with the glutes without leaning back.']],
      mistakes: [
        [['تقوّس الظهر تحت الحمل', 'Back rounding under load'], ['يزيد الضغط على الديسك وأربطة الظهر.', 'Increases stress on the discs and spinal ligaments.']],
        [['البار بعيد عن الجسم', 'Bar drifting forward'], ['عزم أكبر على أسفل الظهر لنفس الوزن.', 'More torque on the lower back for the same weight.']],
        [['ثني زائد للركبة', 'Too much knee bend'], ['تتحول الحركة إلى سكوات وتعمل الخلفية أقل.', 'The lift turns into a squat and the hamstrings do less.']],
        [['الميل للخلف في النهاية', 'Leaning back at lockout'], ['ضغط على مفاصل الفقرات دون أي فائدة.', 'Stresses the spinal joints with no benefit.']]
      ],
      tweaks: [
        ['back', ['ألم في الظهر: ديدلفت بالبار السداسي (Trap bar)، أو الديدلفت من فوق صناديق، أو الهيب ثراست.', 'Back pain: trap-bar deadlift, pulls from blocks, or hip thrusts.']],
        ['hip', ['شد في الخلفية: رومانيان بمدى أقصر وانقباض ثابت، وزِد المدى بالتدريج.', 'Hamstring strain: shorter-range Romanian deadlifts and isometrics, adding range gradually.']]
      ],
      ex: ['ex_deadlift', 'ex_romanian_deadlift', 'ex_single_leg_rdl', 'ex_hip_thrust', 'ex_glute_bridge']
    },
    {
      id: 'lunge', g: 'moves', fig: 'lunge', joints: ['knee', 'hip'],
      t: ['اللانچ وتمارين الرجل الواحدة', 'Lunge and single-leg work'],
      s: ['رجل في الأمام ورجل في الخلف، وهي تبني القوة والاتزان وتكشف الفرق بين الرجلين.', 'One leg forward, one back. Builds strength and balance and shows differences between legs.'],
      work: [['الرجل الأمامية: الحوض والركبة والكاحل. الرجل الخلفية: مطّ لعضلة ثني الحوض.', 'Front leg: hip, knee and ankle. Back leg: stretch on the hip flexors.'], ['الفخذ الأمامي، والألوية، والضامّة، والألوية الجانبية (Glute med) للثبات.', 'Quadriceps, glutes, adductors, and the glute med for side-to-side stability.']],
      hard: ['في الأسفل، عندما تقترب الركبة الخلفية من الأرض.', 'At the bottom, when the back knee approaches the floor.'],
      body: [
        [['طول الخطوة', 'Step length'], ['خطوة قصيرة وجذع مستقيم: عمل أكثر على الفخذ الأمامي. خطوة أطول وميل خفيف للأمام: عمل أكثر على الألوية.', 'A short step with an upright trunk works the quads more. A longer step with a slight forward lean works the glutes more.']],
        [['للأمام أم للخلف؟', 'Forward or reverse?'], ['اللانچ للخلف أريح للركبة عند كثير من الناس، لأن الرجل الأمامية لا تحتاج إلى كبح الجسم وهو يندفع للأمام.', 'The reverse lunge is easier on the knees for many people, because the front leg does not have to brake the body moving forward.']]
      ],
      cues: [['قدماك كأنهما على قضبان قطار، لا على حبل.', 'Feet on train tracks, not a tightrope.'], ['انزل للأسفل لا للأمام.', 'Drop straight down, not forward.'], ['الركبة الأمامية في اتجاه الأصابع.', 'Front knee tracks over the toes.'], ['ادفع بالقدم الأمامية وأنت تصعد.', 'Drive through the front foot to stand.']],
      mistakes: [
        [['انهيار الركبة الأمامية للداخل', 'Front knee caving in'], ['ضغط على الركبة، ويدل على ضعف في الألوية الجانبية.', 'Stresses the knee and shows weak lateral hip muscles.']],
        [['القدمان على خط واحد', 'Feet in one line'], ['يصعب الاتزان ويلتف الجسم.', 'Balance gets hard and the body twists.']],
        [['الدفع بالرجل الخلفية', 'Pushing with the back leg'], ['الرجل الأمامية تعمل أقل من المطلوب.', 'The front leg does less work than intended.']]
      ],
      tweaks: [
        ['knee', ['ألم في الركبة: لانچ للخلف، أو سبليت سكوات ثابت بمدى أقصر، أو الصعود على صندوق منخفض.', 'Knee pain: reverse lunges, static split squats with a shorter range, or low step-ups.']],
        ['hip', ['اتزان ضعيف: أمسك بشيء بجانبك في البداية.', 'Poor balance: hold a support at first.']]
      ],
      ex: ['ex_reverse_lunge', 'ex_walking_lunge', 'ex_bulgarian_split_squat', 'ex_step_up', 'ex_lateral_lunge']
    },
    {
      id: 'hpush', g: 'moves', fig: 'hpush', joints: ['shoulder', 'elbow'],
      t: ['الدفع للأمام (البنش والضغط)', 'Horizontal push (bench and push-up)'],
      s: ['دفع من الصدر للأمام. البنش والضغط وتمارين الصدر.', 'Pushing away from the chest. Bench press, push-ups and chest work.'],
      work: [['الكتف يقرّب الذراع نحو الصدر، والكوع يمتد، ولوح الكتف ثابت في البنش ويتحرك في الضغط.', 'The shoulder brings the arm across the chest and the elbow straightens; the shoulder blade stays set on the bench and moves freely in a push-up.'], ['الصدر، مقدمة الكتف، الترايسبس، والسيراتس (Serratus) في الضغط.', 'Chest, front deltoids, triceps, and the serratus anterior in push-ups.']],
      hard: ['بضعة سنتيمترات فوق الصدر في البنش، وفي النهاية يكمل الترايسبس الرفعة.', 'A few centimetres above the chest on the bench. At the top, the triceps finish the lift.'],
      body: [
        [['زاوية الكوع', 'Elbow angle'], ['الكوع بزاوية 45 إلى 70 درجة تقريبًا من جسمك أريح للكتف من الكوع المفتوح 90 درجة.', 'Elbows at about 45 to 70 degrees from the body are easier on the shoulder than elbows flared to 90 degrees.']],
        [['عرض المسكة', 'Grip width'], ['المسكة الأعرض: مدى أقصر وعمل أكثر على الصدر. المسكة الأضيق: عمل أكثر على الترايسبس.', 'A wider grip shortens the range and works the chest more. A narrower grip works the triceps more.']]
      ],
      cues: [['لوح الكتف للخلف وللأسفل وثابت.', 'Shoulder blades back, down and set.'], ['البار ينزل على أسفل الصدر.', 'Lower the bar to the lower chest.'], ['الرسغ فوق الكوع مباشرة.', 'Wrist stacked over the elbow.'], ['في الضغط: جسمك خط واحد من الرأس للكعب.', 'In a push-up: one straight line from head to heels.']],
      mistakes: [
        [['الكوعان مفتوحان للخارج', 'Elbows flared out'], ['ضغط زائد على مقدمة الكتف.', 'Extra stress on the front of the shoulder.']],
        [['الرسغ مائل للخلف', 'Wrist bent back'], ['ضغط على الرسغ ونقل قوة أضعف.', 'Stresses the wrist and transfers force poorly.']],
        [['هبوط الوسط في تمرين الضغط', 'Hips sagging in a push-up'], ['ضغط على أسفل الظهر.', 'Loads the lower back.']]
      ],
      tweaks: [
        ['shoulder', ['ألم في الكتف: دمبل بمسكة محايدة، أو بنش على الأرض (Floor press) يقلل المدى في الأسفل، أو تمرين الضغط.', 'Shoulder pain: neutral-grip dumbbells, the floor press (limits the bottom range), or push-ups.']],
        ['elbow', ['ألم في الرسغ: مسكة محايدة أو مقابض ضغط.', 'Wrist pain: a neutral grip or push-up handles.']]
      ],
      ex: ['ex_barbell_bench_press', 'ex_pushup']
    },
    {
      id: 'vpush', g: 'moves', fig: 'vpush', joints: ['shoulder', 'back'],
      t: ['الضغط فوق الرأس', 'Overhead press'],
      s: ['رفع الوزن من الكتف إلى ما فوق الرأس، ويحتاج إلى كتف يتحرك جيدًا وجذع ثابت.', 'Pressing from the shoulders to overhead. Needs mobile shoulders and a stable trunk.'],
      work: [['الذراع يرتفع للأعلى، ولوح الكتف يدور للأعلى، والكوع يمتد، والجذع ثابت.', 'The arm lifts overhead, the shoulder blade rotates upward, the elbow straightens and the trunk stays braced.'], ['الكتف، الترايسبس، الترابيس العلوية والسيراتس، وعضلات البطن.', 'Deltoids, triceps, upper trapezius and serratus, and the core.']],
      hard: ['من مستوى الجبهة حتى فوق الرأس، لأن البار هنا أمام الوجه وبعيد عن خط الكتف.', 'From forehead height to the top of the head, because the bar is in front of the face and away from the shoulder line.'],
      body: [
        [['خط البار', 'Bar path'], ['يصعد البار في خط مستقيم فوق منتصف القدم. أرجع رأسك قليلًا ليمر البار، ثم أدخله للأمام.', 'The bar rises in a straight line over mid-foot. Move your head back slightly to let it pass, then bring it through.']],
        [['الظهر', 'The back'], ['الميل للخلف يحوّل التمرين إلى ضغط مائل ويضغط على أسفل الظهر. وإذا كان الكتف أو النصف العلوي من الظهر متيبسًا، فإن أسفل الظهر هو الذي يعوّض.', 'Leaning back turns it into an incline press and stresses the lower back. If the shoulders or upper back are stiff, the lower back compensates.']]
      ],
      cues: [['شُدّ بطنك وألويتك قبل أن تدفع.', 'Brace your abs and glutes before you press.'], ['ادفع البار للأعلى مستقيمًا، وأدخل رأسك بعد أن يمر.', 'Press straight up and bring your head through once the bar passes.'], ['في الأعلى: الأذنان بجانب الذراعين والبار فوق منتصف القدم.', 'At the top: ears beside the arms, bar over mid-foot.']],
      mistakes: [
        [['ميلان للخلف', 'Leaning back'], ['ضغط على أسفل الظهر.', 'Stresses the lower back.']],
        [['دوران البار حول الوجه', 'Bar looping around the face'], ['عزم أكبر على الكتف.', 'More torque on the shoulder.']]
      ],
      tweaks: [
        ['shoulder', ['ألم في الكتف عند الرفع فوق الرأس: لاند ماين برس (مسار مائل)، أو دمبل بمسكة محايدة، أو الضغط من وضع نصف الركوع.', 'Shoulder pain overhead: landmine press (angled path), neutral-grip dumbbells, or a half-kneeling press.']],
        ['back', ['ألم في الظهر: الضغط جالسًا مع إسناد الظهر.', 'Back pain: seated press with back support.']]
      ],
      ex: ['wg_overhead_press', 'ek_seated_military_press']
    },
    {
      id: 'hpull', g: 'moves', fig: 'hpull', joints: ['shoulder', 'back'],
      t: ['السحب نحو جسمك (الرو)', 'Horizontal pull (row)'],
      s: ['سحب الوزن نحو جسمك، وهو يوازن تمارين الدفع ومهم لوضع الكتف.', 'Pulling a weight towards your body. Balances pushing work and matters for shoulder posture.'],
      work: [['لوح الكتف يعود للخلف، والذراع يعود للخلف، والكوع ينثني. وفي الرو مع انحناء الجذع يحافظ الحوض على الوضع.', 'The shoulder blade pulls back, the arm moves back and the elbow bends. In a bent-over row the hips hold the hinge.'], ['اللاتس، الرومبويد، الترابيس الوسطى، خلفية الكتف، والبايسبس.', 'Lats, rhomboids, middle trapezius, rear deltoids and biceps.']],
      hard: ['في النهاية، عندما يتجاوز الكوع جسمك وتعصر لوح الكتف.', 'At the end, when the elbow passes your body and you squeeze the shoulder blades.'],
      body: [
        [['زاوية الجذع', 'Trunk angle'], ['الرو مع انحناء الجذع يضع عزمًا كبيرًا على أسفل الظهر طوال المجموعة، أما الرو على بنش أو بالكابل جالسًا فيرفع عنه هذا الحمل.', 'The bent-over row puts a lot of torque on the lower back for the whole set. A chest-supported or seated cable row removes that load.']]
      ],
      cues: [['ابدأ بلوح الكتف ثم الكوع.', 'Start with the shoulder blade, then the elbow.'], ['اسحب الكوع نحو جيبك.', 'Pull the elbow towards your pocket.'], ['أبعد كتفيك عن أذنيك.', 'Keep your shoulders away from your ears.']],
      mistakes: [
        [['تأرجح بالظهر', 'Swinging with the back'], ['أسفل الظهر يحرّك الوزن بدلًا من الظهر العلوي.', 'The lower back moves the weight instead of the upper back.']],
        [['اندفاع الكتف للأمام في النهاية', 'Shoulder rolling forward at the end'], ['ضغط على مقدمة الكتف.', 'Stresses the front of the shoulder.']]
      ],
      tweaks: [
        ['back', ['ألم في الظهر: رو على بنش مائل، أو كابل جالسًا، أو دمبل بيد واحدة مع الاستناد.', 'Back pain: chest-supported row, seated cable row, or a supported one-arm dumbbell row.']],
        ['shoulder', ['ألم في الكتف: مسكة محايدة ومدى مريح.', 'Shoulder pain: a neutral grip and a comfortable range.']]
      ],
      ex: ['ex_bent_over_row', 'ex_one_arm_dumbbell_row', 'ex_seated_cable_row', 'ex_face_pull']
    },
    {
      id: 'vpull', g: 'moves', fig: 'vpull', joints: ['shoulder', 'elbow'],
      t: ['السحب من الأعلى (العقلة)', 'Vertical pull (pull-up)'],
      s: ['سحب جسمك للأعلى أو البار للأسفل. العقلة واللات.', 'Pulling your body up or a bar down. Pull-ups and lat pulldowns.'],
      work: [['الذراع ينزل إلى جانب الجسم، ولوح الكتف ينزل للأسفل، والكوع ينثني.', 'The arm drives down to the side, the shoulder blade moves down, and the elbow bends.'], ['اللاتس، الترابيس السفلية، البايسبس، وعضلات الساعد والقبضة.', 'Lats, lower trapezius, biceps, and the forearm and grip muscles.']],
      hard: ['الجزء الأخير عندما يقترب الذقن من البار، والبداية من التعلق الكامل عند المبتدئين.', 'The top, as the chin nears the bar, and the start from a dead hang for beginners.'],
      body: [
        [['المسكة', 'Grip'], ['المسكة من الأسفل (Chin-up) تشغّل البايسبس أكثر، والمسكة المحايدة أريح للكتف عند كثير من الناس، والمسكة العريضة جدًا تقصّر المدى.', 'An underhand grip (chin-up) works the biceps more. A neutral grip is friendlier to many shoulders. A very wide grip shortens the range.']]
      ],
      cues: [['ابدأ بإنزال لوح كتفك للأسفل.', 'Start by pulling your shoulder blades down.'], ['اصعد بصدرك نحو البار.', 'Bring your chest towards the bar.'], ['انزل إلى النهاية بهدوء.', 'Lower all the way with control.']],
      mistakes: [
        [['نصف مدى', 'Half reps'], ['قوة في جزء واحد فقط من الحركة.', 'Strength in only part of the range.']],
        [['السحب خلف الرقبة', 'Pulling behind the neck'], ['ضغط على مقدمة الكتف دون فائدة إضافية.', 'Stresses the front of the shoulder with no extra benefit.']]
      ],
      tweaks: [
        ['shoulder', ['ألم في الكتف: مسكة محايدة، أو لات أمام الصدر، أو عقلة بشريط مطاطي مساعد.', 'Shoulder pain: a neutral grip, lat pulldowns to the front, or band-assisted pull-ups.']],
        ['elbow', ['ألم في الكوع: مسكة محايدة وقلّل الحجم قليلًا.', 'Elbow pain: a neutral grip and slightly less volume.']]
      ],
      ex: ['ex_pullup', 'ex_chinup', 'ex_lat_pulldown']
    },
    {
      id: 'run', g: 'moves', fig: 'run', joints: ['knee', 'ankle', 'hip'],
      t: ['الجري', 'Running'],
      s: ['الجري سلسلة قفزات صغيرة، ومع كل خطوة يستقبل الجسم نحو 2 إلى 3 أضعاف وزنه.', 'Running is a series of small hops. Each step loads the body with about 2 to 3 times body weight.'],
      work: [['الحوض والركبة والكاحل تستقبل الصدمة وتدفع، والذراعان توازنان دوران الجسم.', 'The hips, knees and ankles absorb and push off. The arms balance the body\'s rotation.'], ['السمانة ووتر أكيليس (أكبر عمل عند الكاحل)، والفخذ الأمامي، والألوية، والخلفية.', 'Calves and Achilles tendon (most work at the ankle), quads, glutes and hamstrings.']],
      hard: ['لحظة نزول القدم على الأرض. إذا نزلت القدم بعيدًا أمام الجسم والركبة ممدودة، فإنها تكبح الحركة وتضع حملًا أكبر على الركبة والقصبة.', 'The moment the foot lands. If it lands far ahead of the body with a straight knee, it brakes and loads the knee and shin more.'],
      body: [
        [['عدد الخطوات في الدقيقة', 'Cadence'], ['زيادة عدد الخطوات 5 إلى 10٪ بالسرعة نفسها تقصّر الخطوة وتقلل الحمل على الركبة والحوض.', 'Raising step rate by 5 to 10% at the same speed shortens the stride and reduces load on the knees and hips.']],
        [['النزول على الكعب أم المشط؟', 'Heel or forefoot?'], ['لا توجد طريقة واحدة صحيحة للجميع. النزول على الكعب يضع حملًا أكثر على الركبة، والنزول على المشط يضع حملًا أكثر على السمانة وأكيليس. ويكون التغيير بالتدريج.', 'There is no single right way for everyone. Heel striking loads the knees more; forefoot striking loads the calves and Achilles more. Change gradually.']],
        [['السبب الأكبر للإصابة', 'The biggest cause of injury'], ['زيادة المسافة أو السرعة بسرعة كبيرة. زِد الحمل بالتدريج وواظب على تمارين القوة للرجلين.', 'Increasing distance or speed too fast. Build load gradually and keep up leg strength work.']]
      ],
      cues: [['انزل بقدمك تحت جسمك تقريبًا.', 'Land with your foot roughly under your body.'], ['خطوات أقصر وأسرع.', 'Shorter, quicker steps.'], ['ميل خفيف للأمام من الكاحل.', 'A slight forward lean from the ankles.'], ['الذراعان تتحركان للأمام وللخلف دون أن تعبرا أمام الجسم.', 'Arms swing forward and back without crossing the body.']],
      mistakes: [
        [['خطوة طويلة أمام الجسم', 'Overstriding'], ['كبح مع كل خطوة وحمل أكبر على الركبة والقصبة.', 'Braking on every step and more load on the knees and shins.']],
        [['هبوط الحوض جانبًا', 'Hip dropping'], ['ضغط على الركبة والجزء الخارجي من الفخذ، ويحتاج إلى تقوية الألوية الجانبية.', 'Stresses the knee and outer thigh. Needs lateral hip strengthening.']]
      ],
      tweaks: [
        ['knee', ['ألم أمام الركبة: زِد عدد الخطوات 5–10٪، وقلّل المسافة والجري نزولًا على المنحدرات مؤقتًا.', 'Pain at the front of the knee: raise cadence by 5–10% and temporarily cut distance and downhill running.']],
        ['ankle', ['ألم في القصبة أو أكيليس: زيادة تدريجية وتمارين سمانة.', 'Shin or Achilles pain: build up gradually and add calf strengthening.']]
      ],
      ex: ['ex_treadmill_running', 'ex_interval_running', 'ex_calf_raise', 'ex_single_leg_rdl', 'ex_step_up']
    },
    {
      id: 'jump', g: 'moves', fig: 'jump', joints: ['knee', 'ankle'],
      t: ['القفز والهبوط', 'Jumping and landing'],
      s: ['القفز يُنتج القوة بسرعة، والهبوط هو الذي يحميك أو يصيبك.', 'Jumping produces force fast; landing is what protects or injures you.'],
      work: [['الحوض والركبة والكاحل تمتد معًا في القفز، وتنثني معًا في الهبوط لكي تمتص الصدمة.', 'The hips, knees and ankles extend together to jump and bend together to absorb the landing.'], ['الألوية، والفخذ الأمامي، والسمانة، والأوتار تخزّن الطاقة وتعيدها.', 'Glutes, quads and calves, with the tendons storing and returning energy.']],
      hard: ['لحظة الهبوط، إذ يمكن أن يصل الحمل إلى أضعاف وزن الجسم في جزء من الثانية.', 'The landing. The load can reach several times body weight in a fraction of a second.'],
      body: [
        [['النزول الآمن', 'Safe landing'], ['اهبط على المشط ثم القدم كلها، مع ثني الحوض والركبة معًا، والركبتان فوق الأصابع. وانهيار الركبتين للداخل عند الهبوط مرتبط بإصابات الرباط الصليبي.', 'Land on the forefoot then the whole foot, bend the hips and knees together, and keep knees over toes. Knees caving in on landing is linked to ACL injuries.']],
        [['الترتيب', 'Progression'], ['تعلّم الهبوط أولًا، ثم القفز للأعلى، ثم القفز على رجل واحدة. وانزل من الصندوق مشيًا لا قفزًا.', 'Learn to land first, then jump higher, then jump on one leg. Step down from the box instead of jumping down.']]
      ],
      cues: [['اهبط بهدوء ودون صوت عالٍ.', 'Land softly and quietly.'], ['الركبتان فوق الأصابع.', 'Knees over toes.'], ['أرجع الحوض للخلف وأنت تهبط.', 'Sit the hips back as you land.'], ['اثبت ثانيتين بعد الهبوط.', 'Hold the landing for two seconds.']],
      mistakes: [
        [['الهبوط برجل ممدودة', 'Stiff-legged landing'], ['تذهب الصدمة إلى المفاصل بدلًا من العضلات.', 'The impact goes to the joints instead of the muscles.']],
        [['انهيار الركبتين للداخل', 'Knees caving in'], ['خطر أكبر على الرباط الصليبي.', 'Higher risk to the ACL.']],
        [['الوزن على الكعب', 'Landing on the heels'], ['تنتقل الصدمة إلى الركبة والظهر.', 'The impact travels to the knees and back.']]
      ],
      tweaks: [
        ['knee', ['ألم في وتر الرضفة: قلّل عدد القفزات، وأدِّ انقباضًا ثابتًا (الجلوس على الحائط أو جهاز الرجل)، واستخدم صناديق منخفضة.', 'Patellar tendon pain: fewer jumps, isometric holds (wall sit or leg extension) and low boxes.']],
        ['ankle', ['التواء قديم في الكاحل: تمارين اتزان على رجل واحدة قبل القفز.', 'Previous ankle sprain: single-leg balance work before jumping.']]
      ],
      ex: ['ex_box_jump', 'ad_broad_jump', 'ex_goblet_squat', 'ex_calf_raise']
    },
    {
      id: 'throw', g: 'moves', fig: 'throw', joints: ['shoulder', 'back', 'hip'],
      t: ['الرمي والدوران', 'Throwing and rotation'],
      s: ['تبدأ القوة من الرجلين، وتمر بالحوض والجذع، وتخرج من الذراع في سلسلة واحدة.', 'Force starts in the legs, passes through the hips and trunk, and leaves through the arm. One chain.'],
      work: [['تبدأ الرجلان والحوض، ثم يدور الجذع، والكتف والكوع والرسغ هي الحلقات الأخيرة.', 'The legs and hips start, the trunk rotates, and the shoulder, elbow and wrist are the last links.'], ['الألوية، وعضلات البطن الجانبية (Obliques)، واللاتس، والكتف، وعضلات الكفّة المدورة (Rotator cuff) التي تكبح الذراع في النهاية.', 'Glutes, obliques, lats and shoulders, with the rotator cuff braking the arm at the end.']],
      hard: ['نهاية الرمية، عندما يجب أن تكبح عضلات الكتف الذراع بسرعة.', 'The follow-through, when the shoulder muscles must brake the arm quickly.'],
      body: [
        [['الترتيب', 'Sequencing'], ['يبدأ كل جزء بعد الذي قبله بلحظة: الحوض، ثم الصدر، ثم الذراع. وإذا اختل الترتيب، تقل القوة ويتحمل الكتف أكثر.', 'Each segment starts just after the one before: hips, then chest, then arm. If the order breaks, force drops and the shoulder takes more load.']],
        [['من أين يأتي الدوران؟', 'Where rotation comes from'], ['حركة أسفل الظهر في الدوران قليلة، لذا يجب أن يأتي الدوران من الحوض ومن النصف العلوي من الظهر.', 'The lower back has little rotation. Rotation should come from the hips and the upper back.']]
      ],
      cues: [['ابدأ من رجليك وحوضك.', 'Start from your legs and hips.'], ['الحوض يدور قبل الكتف.', 'Hips turn before the shoulders.'], ['الذراع آخر ما يتحرك.', 'The arm moves last.'], ['أكمل الحركة وخفّف سرعتك في النهاية.', 'Follow through and decelerate.']],
      mistakes: [
        [['الرمي بالذراع فقط', 'Throwing with the arm only'], ['ضغط على الكتف والكوع.', 'Stresses the shoulder and elbow.']],
        [['الدوران من أسفل الظهر', 'Twisting from the lower back'], ['ضغط على فقرات أسفل الظهر.', 'Stresses the lower spine.']]
      ],
      tweaks: [
        ['shoulder', ['ألم في الكتف: رمي كرة طبية من الصدر، وقلّل الرمي فوق الرأس، وقوِّ عضلات الكفّة.', 'Shoulder pain: chest throws with a medicine ball, less overhead throwing, and rotator cuff strengthening.']],
        ['back', ['ألم في الظهر: ابدأ بتمارين مقاومة الدوران (Pallof) قبل تمارين الدوران.', 'Back pain: start with anti-rotation (Pallof) before rotation exercises.']]
      ],
      ex: ['ad_medicine_ball_rotational_throw', 'ad_medicine_ball_scoop_toss', 'ex_medicine_ball_slam', 'wg_pallof_press']
    },
    {
      id: 'core', g: 'moves', fig: 'core', joints: ['back'],
      t: ['الجذع (الكور)', 'Core'],
      s: ['أهم عمل للجذع أن يمنع الحركة الزائدة وينقل القوة بين الرجلين والذراعين، وليس الكرانش فقط.', 'The core\'s main job is to resist unwanted movement and transfer force between legs and arms, not only to crunch.'],
      work: [['العمود الفقري ثابت والحوض محايد، والجذع يقاوم حملًا يحاول تحريكه.', 'The spine stays still and the pelvis neutral while the trunk resists a load trying to move it.'], ['البطن المستقيمة، والبطن الجانبية، والعضلة العميقة (Transversus)، وعضلات الظهر، والألوية.', 'Rectus abdominis, obliques, transversus abdominis, back extensors and glutes.']],
      hard: ['نهاية الوقت أو التكرارات، عندما يجعل التعب الوسط يهبط أو يلتف.', 'The end of the set, when fatigue lets the hips sag or twist.'],
      body: [
        [['أربعة أنواع', 'Four types'], ['مقاومة التقوس للخلف (بلانك، ديد بج). مقاومة الميل الجانبي (سايد بلانك، حمل حقيبة بيد واحدة). مقاومة الدوران (Pallof، بيرد دوج). إضافة إلى حركات ثني ودوران بقدر معقول.', 'Anti-extension (plank, dead bug). Anti-lateral flexion (side plank, one-arm carry). Anti-rotation (Pallof press, bird dog). Plus flexion and rotation in sensible amounts.']],
        [['الشد والتنفس', 'Bracing and breathing'], ['شُدّ بطنك من كل جهة كأن أحدًا سيدفعك. في الأوزان الثقيلة يمكنك أن تحبس نفسك لحظة في أصعب جزء. ومن لديه ضغط دم مرتفع فليسأل طبيبه أولًا.', 'Brace all around as if someone is about to push you. With heavy loads you may hold your breath briefly through the hardest part. Anyone with high blood pressure should ask their doctor first.']]
      ],
      cues: [['ضلوعك للأسفل والحوض محايد.', 'Ribs down, pelvis neutral.'], ['شُدّ بطنك كأن أحدًا سيدفعك.', 'Brace as if someone is about to push you.'], ['واصل التنفس وأنت مشدود.', 'Keep breathing while braced.'], ['الجودة قبل الوقت.', 'Quality before time.']],
      mistakes: [
        [['هبوط الوسط في البلانك', 'Hips sagging in a plank'], ['ضغط على أسفل الظهر.', 'Loads the lower back.']],
        [['حبس النفس طوال الوقت', 'Holding your breath throughout'], ['يرفع ضغط الدم دون داعٍ.', 'Raises blood pressure unnecessarily.']]
      ],
      tweaks: [
        ['back', ['ألم في الظهر: كرل أب معدّل، وسايد بلانك، وبيرد دوج بثبات لوقت قصير وتكرارات أكثر.', 'Back pain: modified curl-up, side plank and bird dog with short holds and more repetitions.']]
      ],
      ex: ['ex_plank', 'ex_side_plank', 'ex_dead_bug', 'ex_bird_dog', 'wg_pallof_press']
    }
  ]
};

/* ===== توسيع المرحلة 19: منحنيات + تكنيك + مفاصل ===== */
BIOMECH.groups = [
  BIOMECH.groups[0],
  { id: 'joints', t: ['المفاصل', 'Joints'], d: ['6 مفاصل أساسية: كيف تتحرك، ومداها الطبيعي، والعضلات العاملة، وكيف تحميها.', '6 key joints: how they move, normal range, the muscles at work and how to protect them.'] },
  BIOMECH.groups[1],
  { id: 'curves', t: ['منحنيات وتحميل', 'Curves and loading'], d: ['لماذا يصبح التمرين أصعب في نقطة معينة: منحنى الطول والقوة، والعزم، ونوع المقاومة.', 'Why an exercise is hardest at one point: length-tension, torque and resistance type.'] },
  { id: 'form', t: ['تكنيك وأوضاع', 'Form and positions'], d: ['3 أوضاع تفرّق بين تمرين آمن وتمرين مُجهِد: الكتف، والركبة، والظهر.', '3 positions that separate a safe lift from a stressful one: shoulder, knee and back.'] }
];
BIOMECH.topics.push(
  { id: 'lt', g: 'curves', fig: 'lt', joints: ['elbow', 'knee'],
    t: ['منحنى الطول والقوة', 'Length-tension curve'],
    s: ['تكون العضلة أقوى عند طول معيّن، وتضعف إذا قصرت أو طالت جدًا.', 'A muscle is strongest at one length and weaker when too short or too long.'],
    body: [
      [['ماذا يحدث داخل العضلة', 'What happens inside the muscle'], ['تأتي القوة من تداخل خيوط الأكتين والميوسين. عند الطول المتوسط يكون التداخل أكبر ما يمكن، فتبلغ القوة النشطة ذروتها. وإذا قصرت العضلة جدًا تتزاحم الخيوط، وإذا طالت جدًا يقل التداخل، وفي الحالتين تقل القوة النشطة.', 'Force comes from actin and myosin overlap. At a mid length the overlap is greatest, so active force peaks. When the muscle is very short the filaments crowd; when very long the overlap drops; either way active force falls.']],
      [['القوة السلبية', 'Passive tension'], ['عندما تتمدد العضلة أكثر، يشتد النسيج الضام (القوة السلبية) ويضيف قوة. لذلك يبقى المجموع (الخط المتقطع) مرتفعًا في الأطوال الكبيرة رغم أن القوة النشطة تقل.', 'As the muscle stretches, connective tissue tightens (passive tension) and adds force. That is why the total (dashed line) stays high at long lengths even as active force drops.']],
      [['في التمرين', 'In training'], ['تمارين مثل الكيرل المائل والرومانيان تحمّل العضلة وهي ممدودة، والكيرل بالكابل يحمّلها وهي منقبضة. كلاهما مفيد، والأفضل أن تغطي الطولين لا طولًا واحدًا فقط. والعضلة التي تعبر مفصلين (مثل الهامسترينج) قد تقصر جدًا إذا تحرك المفصلان معًا.', 'Incline curls and Romanian deadlifts load the muscle stretched; cable curls load it shortened. Both help, so cover both ends rather than one. A two-joint muscle (like the hamstrings) can run out of length when both joints move together.']]
    ],
    cues: [['لا تقتصر على نصف المدى طوال الوقت', 'Do not live in half range all the time'], ['تحكّم في الجزء الممدود من الحركة', 'Control the stretched part of the rep'], ['نوّع تمارينك بين وضع التمدد ووضع الانقباض', 'Rotate stretched and shortened variations']],
    ex: ['ex_single_leg_rdl', 'ex_skull_crusher', 'wg_chest_supported_row'] },
  { id: 'torque', g: 'curves', fig: 'torque', joints: ['elbow', 'knee', 'hip'],
    t: ['العزم والزاوية ونقطة الالتصاق', 'Torque, angle and the sticking point'],
    s: ['صعوبة التمرين = حمل المفصل مقابل قدرته في هذه الزاوية.', 'Difficulty = joint load versus its capacity at that angle.'],
    body: [
      [['الفكرة', 'The idea'], ['حمل المفصل (العزم) = الوزن × المسافة الأفقية بينه وبين المفصل. وقدرة المفصل نفسها تتغير حسب الزاوية لأن طول العضلة وذراع عزمها يتغيران. والنقطة التي يكون فيها الحمل أعلى نسبةً إلى القدرة هي نقطة الالتصاق.', 'Joint load (torque) = weight × the horizontal distance to the joint. The joint capacity changes with angle because muscle length and moment arm change. The point where load is highest relative to capacity is the sticking point.']],
      [['مثال: كيرل بالدمبل', 'Example: dumbbell curl'], ['يصل الحمل إلى أقصاه عندما يكون الساعد أفقيًّا (نحو 90°) لأن الدمبل يكون في أبعد نقطة عن الكوع. وقبل هذه النقطة وبعدها يقل الحمل رغم أن الوزن ثابت.', 'The load peaks when the forearm is horizontal (about 90°) because the dumbbell is farthest from the elbow. Before and after that point the load drops even though the weight is the same.']],
      [['كيف تستفيد', 'How to use it'], ['توقّف ثانية عند أصعب نقطة، أو استخدم كابل أو شريط مطاطي يغطي الأجزاء السهلة، أو غيّر وضع الجسم لكي تقرّب الوزن من المفصل. للسكوات والبنش نقطة التصاق قريبة من أسفل-منتصف المدى.', 'Pause at the hardest point, add a cable or band to cover the easy parts, or change body position to bring the weight closer to the joint. Squat and bench have a sticking region around the lower-middle of the range.']]
    ],
    cues: [['اعرف أصعب نقطة في تمرينك', 'Know the hardest point of your lift'], ['قرّب الوزن من المفصل إذا أردته أخف', 'Bring the weight closer to the joint to make it lighter'], ['أتقن أصعب نقطة قبل أن تزيد الوزن', 'Own the hardest point before adding load']],
    ex: ['ex_triceps_pushdown', 'wg_overhead_press', 'wg_cable_lateral_raise'] },
  { id: 'resist', g: 'curves', fig: 'resist', joints: [],
    t: ['منحنى المقاومة: دمبل وكابل وشريط مطاطي وجهاز', 'Resistance profile: dumbbell, cable, band, machine'],
    s: ['كل أداة تحمّل المدى بطريقة مختلفة.', 'Each tool loads the range of motion differently.'],
    body: [
      [['الأوزان الحرة', 'Free weights'], ['الجاذبية دائمًا للأسفل، فالصعوبة تتبع المسافة الأفقية: تبلغ ذروتها في منتصف المدى تقريبًا (مثل الكيرل واللاتيرال ريز) وتقل في النهاية.', 'Gravity always pulls down, so difficulty follows the horizontal distance: peak around mid-range (as in curls and lateral raises) and lower at the end.']],
      [['الكابل والشريط المطاطي', 'Cable and bands'], ['مقاومة الكابل ثابتة تقريبًا على امتداد الحبل، فيحمّل الأجزاء التي يتركها الدمبل سهلة. أما الشريط المطاطي فتزيد مقاومته كلما تمدد، فتكون نهاية الحركة هي الأصعب.', 'A cable keeps near-constant tension in the line, so it loads parts a dumbbell leaves easy. A band gets harder as it stretches, so the end of the rep is hardest.']],
      [['الأجهزة', 'Machines'], ['جهاز الكام (الترس غير الدائري) يحاول أن يطابق قدرتك في كل زاوية، لكن النتيجة تعتمد على تصميم الجهاز وطول جسمك.', 'A cam machine tries to match your strength curve at each angle, but the result depends on the machine design and your body size.']],
      [['ما الأفضل؟', 'Which is best?'], ['لا توجد أداة أفضل من غيرها، والأذكى أن تجمع بينها: دمبل للأساس وكابل أو شريط مطاطي لتغطية الأجزاء الضعيفة.', 'No tool is best. The smart move is to combine them: dumbbells as the base, cable or bands to cover weak parts.']]
    ],
    cues: [['اختر الأداة حسب الجزء الذي تريد تحميله', 'Pick the tool by the part of the range you want loaded'], ['بدّل الأدوات بين الحصص', 'Rotate tools between sessions']],
    ex: ['wg_cable_lateral_raise', 'wg_banded_monster_walk', 'wg_pallof_press'] },

  { id: 'rhythm', g: 'form', fig: 'rhythm', joints: ['shoulder', 'back'],
    t: ['إيقاع الكتف ولوح الكتف', 'Shoulder rhythm and the shoulder blade'],
    s: ['رفع الذراع فوق الرأس عمل مشترك بين مفصل الكتف ولوح الكتف.', 'Raising the arm overhead is shared work between the shoulder joint and the shoulder blade.'],
    work: [['مفصل الكتف، لوح الكتف، الصدر العلوي', 'Shoulder joint, shoulder blade, upper back'], ['الدالية، الكفة المدورة، المسننة الأمامية، الترابيس', 'Deltoid, rotator cuff, serratus anterior, trapezius']],
    hard: ['عندما يتجاوز الذراع مستوى الكتف، إذا لم يدُر لوح الكتف للأعلى.', 'Once the arm passes shoulder level, if the blade does not rotate upward.'],
    body: [
      [['القاعدة', 'The rule'], ['في كل 3 درجات رفع تقريبًا: درجتان من مفصل الكتف ودرجة من لوح الكتف (2 : 1)، أي أن الرفع الكامل 180° = نحو 120° من المفصل + 60° من اللوح.', 'For every 3 degrees of lift about 2 come from the shoulder joint and 1 from the blade (2:1). A full 180° lift is about 120° joint + 60° blade.']],
      [['لماذا هذا مهم', 'Why it matters'], ['إذا تحرّك اللوح مبكرًا جدًا أو متأخرًا، تضيق المساحة تحت الأكروميون فتتهيّج الأوتار. ويحتاج ضغط الأكتاف فوق الرأس أيضًا إلى ظهر علوي ممدود.', 'If the blade moves too early or too late the space under the acromion narrows and tendons get irritated. Overhead pressing also needs an extended upper back.']]
    ],
    cues: [['ارفع الذراع واللوح معًا', 'Lift with arm and blade together'], ['لا ترفع كتفك نحو أذنك', 'Do not shrug toward your ears'], ['افتح صدرك العلوي قبل الضغط', 'Open the upper back before pressing']],
    mistakes: [[['رفع الكتف نحو الأذن', 'Shrugging toward the ears'], ['يقلل عمل المسننة ويضغط على الرقبة والترابيس العلوية.', 'Reduces serratus work and loads the neck and upper traps.']], [['ظهر مقوّس في الضغط', 'Arched back in pressing'], ['يعوّض نقص مرونة الصدر العلوي ويحمّل أسفل الظهر.', 'Compensates for a stiff upper back and loads the lower back.']]],
    tweaks: [['shoulder', ['إذا كان الرفع فوق الرأس مؤلمًا، فجرّب الضغط المائل (لاندماين) أو قبضة محايدة.', 'If overhead lifting hurts try a landmine press or a neutral grip.']]],
    ex: ['wg_overhead_press', 'wg_scapular_push_up', 'wg_cable_lateral_raise'] },
  { id: 'valgus', g: 'form', fig: 'valgus', joints: ['knee', 'hip', 'ankle'],
    t: ['الركبة الداخلة (فالجس)', 'Knee valgus (knees caving in)'],
    s: ['تنحرف الركبة نحو الداخل وأنت تنزل أو تهبط من القفز.', 'The knee drifts inward as you squat or land.'],
    work: [['الركبة، الحوض، الكاحل، القدم', 'Knee, hip, ankle, foot'], ['الألوية الوسطى والكبرى، الجزء الداخلي للفخذ، عضلات القدم', 'Gluteus medius and maximus, adductors, foot muscles']],
    hard: ['في نزول السكوات وعند الهبوط من القفز، خصوصًا مع زيادة التعب.', 'In the bottom of a squat and on landing, especially when fatigued.'],
    body: [
      [['ما الذي يسبّبها', 'What causes it'], ['ضعف عضلات الحوض الجانبية والدوران الخارجي، محدودية ثني الكاحل للأعلى، وتسطّح قوس القدم، وغالبًا تجتمع عدة أسباب معًا.', 'Weak lateral hip and external rotators, limited ankle dorsiflexion, and a collapsed foot arch. Often several together.']],
      [['لماذا تهتم', 'Why care'], ['انحراف الركبة للداخل تحت الحمل أو عند الهبوط يزيد الضغط على الرباط الصليبي الأمامي وعلى مفصل الرضفة. والميل الداخلي القليل طبيعي، والمشكلة في الانهيار الواضح.', 'Inward knee collapse under load or landing raises stress on the ACL and the kneecap joint. A little inward drift is normal; marked collapse is the problem.']],
      [['كيف تصلحها', 'How to fix it'], ['قوّي الألوية بشريط مطاطي صغير، وحسّن مرونة الكاحل، وقل لنفسك "ادفع الأرض للجانبين". ابدأ بوزن خفيف وراقب نفسك من الأمام.', 'Strengthen glutes with mini bands, improve ankle mobility and think "spread the floor". Start light and watch yourself from the front.']]
    ],
    cues: [['الركبة فوق الإصبع الثاني', 'Knee over the second toe'], ['ادفع الأرض للجانبين', 'Spread the floor'], ['القدم كلها على الأرض', 'Keep the whole foot planted']],
    mistakes: [[['ترك الشريط المطاطي يشد الركبة للداخل', 'Letting a band pull the knees in'], ['قاوم الشريط المطاطي ولا تتركه يشدك.', 'Resist the band, do not let it pull you in.']]],
    tweaks: [['knee', ['إذا كان هناك ألم أمام الركبة، فقلّل العمق والوزن وقوِّ الألوية أولًا.', 'If the front of the knee hurts, reduce depth and load and build the glutes first.']]],
    ex: ['wg_banded_monster_walk', 'wg_clamshell', 'wg_heel_elevated_goblet_squat'] },
  { id: 'spine', g: 'form', fig: 'spine', joints: ['back', 'hip'],
    t: ['العمود الفقري تحت الحمل', 'The spine under load'],
    s: ['حافظ على انحناءات ظهرك الطبيعية وأنت ترفع وزنًا ثقيلًا.', 'Keep your natural spinal curves when lifting heavy.'],
    work: [['الظهر والحوض', 'Back and hips'], ['عضلات الجذع الجانبية والعميقة، الظهر الطويلة، الألوية', 'Deep and lateral trunk muscles, back extensors, glutes']],
    hard: ['في الديدلفت والسكوات الثقيل وآخر التكرارات.', 'In heavy deadlifts and squats and the last reps.'],
    body: [
      [['ما المقصود بالوضع المحايد', 'What neutral means'], ['ليس خطًا مستقيمًا، بل هو الانحناءات الطبيعية: الرقبة والمنطقة القطنية للداخل والمنطقة الصدرية للخارج. والمقصود أن تحافظ عليها تحت الحمل بدلًا من أن تتحول إلى تقوّس أو تدوير كبير.', 'Not a straight line: natural curves, neck and lower back inward, upper back outward. The aim is to keep them under load instead of collapsing into big rounding or arching.']],
      [['القليل من الحركة طبيعي', 'A little motion is normal'], ['العمود الفقري ليس هشًّا، والحركة البسيطة طبيعية. والخطر في التدوير الكبير تحت وزن ثقيل أو مع تعب شديد، خصوصًا إذا تكرر.', 'The spine is not fragile and small motion is normal. The risk is large rounding under heavy load or severe fatigue, especially when repeated.']],
      [['الثبات', 'Bracing'], ['خذ نفسًا إلى بطنك، وشُدّ جذعك من كل الجوانب، وتحرّك من الحوض لا من الظهر.', 'Breathe into your belly, tighten the trunk all around and move from the hips, not the back.']]
    ],
    cues: [['صدرك للأعلى وضلوعك للأسفل', 'Chest up, ribs down'], ['تحرّك من الحوض', 'Move from the hips'], ['أوقف المجموعة إذا بدأ ظهرك يستدير', 'Stop the set when the back starts to round']],
    mistakes: [[['تدوير أسفل الظهر في أول السحب', 'Rounding the lower back off the floor'], ['يزيد الحمل على الفقرات والأربطة. خفّف الوزن وركّز على الحوض.', 'Raises load on discs and ligaments. Reduce load and focus on the hips.']]],
    tweaks: [['back', ['إذا كان لديك ألم في الظهر، فابدأ بأوزان خفيفة ومدى أصغر، وراجع الأخصائي إذا استمر.', 'With back pain start with lighter loads and a smaller range and see a specialist if it persists.']]],
    ex: ['ex_side_plank', 'ex_superman', 'wg_hanging_knee_raise'] },

  { id: 'j_knee', g: 'joints', fig: 'j_knee', joints: ['knee'],
    t: ['الركبة', 'Knee'], s: ['مفصلة: ثني ومدّ، ودوران قليل وهي مثنية.', 'A hinge: flexion and extension, plus a little rotation when bent.'],
    work: [['الركبة والرضفة', 'Knee and kneecap'], ['الفخذ الأمامي (رباعية)، الهامسترينج، السمانة', 'Quadriceps, hamstrings, calf']],
    hard: ['في أسفل السكوات والهبوط من قفزة.', 'In the bottom of a squat and landing from a jump.'],
    body: [
      [['المدى الطبيعي', 'Normal range'], ['مدّ كامل 0° وثني نحو 135°. وعندما تنثني الركبة يتاح دوران بسيط بين الفخذ والساق.', 'Full extension 0° to flexion of about 135°. When bent, a little rotation is available between thigh and shin.']],
      [['الثبات', 'Stability'], ['الأربطة (الصليبي الأمامي والخلفي والجانبيان) والغضاريف الهلالية تثبّت الركبة، والعضلات تحميها، وتشارك في ذلك عضلات الفخذ الأمامية والخلفية والألوية كلها.', 'Ligaments (ACL, PCL, collaterals) and menisci stabilise, and muscles protect them. Quads, hamstrings and glutes all share the job.']],
      [['كيف تحميها', 'Protecting it'], ['اجعل ركبتك فوق قدمك والقدم كلها على الأرض، وتقدّم تدريجيًا في الوزن والمدى.', 'Keep the knee tracking over the foot, the foot planted and progress load and depth gradually.']]
    ],
    cues: [['ركبتك في اتجاه أصابعك', 'Knees in line with toes'], ['انزل بتحكم واصعد بقوة', 'Lower under control, drive up with power']],
    ex: ['wg_sissy_squat', 'ex_walking_lunge', 'ex_step_up'] },
  { id: 'j_hip', g: 'joints', fig: 'j_hip', joints: ['hip'],
    t: ['الحوض', 'Hip'], s: ['مفصل كروي: يتحرك في كل الاتجاهات ويحمل جسمك.', 'A ball-and-socket: moves in every direction and carries your body.'],
    work: [['الحوض', 'Hip'], ['الألوية، الفخذ الخلفي والداخلي، ثانيات الحوض', 'Glutes, hamstrings, adductors, hip flexors']],
    hard: ['في أسفل السكوات وعند رفع الرجل عاليًا.', 'At the bottom of a squat and lifting the leg high.'],
    body: [
      [['المدى', 'Range'], ['ثني حوالي 120° ومدّ حوالي 20°، وتبعيد حوالي 45° وتقريب حوالي 30° (قيم تقريبية). ويتحدد عمق السكوات غالبًا بشكل عظام الحوض لديك.', 'Flexion about 120°, extension about 20°, abduction about 45° and adduction about 30° (approximate). Squat depth is often set by your own hip bone shape.']],
      [['في التمرين', 'In training'], ['الحوض هو محرّك الديدلفت والسكوات والجري. ضعف الألوية يجعل الركبة والظهر يعوّضان.', 'The hip drives deadlifts, squats and running. Weak glutes make the knee and the back compensate.']]
    ],
    cues: [['ابدأ الحركة بالحوض', 'Start the move with the hips'], ['وسّع وقفتك إذا شعرت بانضغاط في الحوض', 'Widen your stance if the hips feel pinched']],
    ex: ['ex_single_leg_rdl', 'wg_side_lying_hip_abduction', 'wg_banded_monster_walk'] },
  { id: 'j_back', g: 'joints', fig: 'j_back', joints: ['back'],
    t: ['الظهر', 'Back'], s: ['الحركة موزعة على فقرات كثيرة، وعضلات الجذع تثبّتها.', 'Motion is shared across many vertebrae and trunk muscles stabilise it.'],
    work: [['الفقرات القطنية والصدرية والرقبة', 'Lumbar, thoracic and neck vertebrae'], ['الظهر الطويلة، البطن، المربعة القطنية', 'Back extensors, abdominals, quadratus lumborum']],
    hard: ['في الديدلفت والتجديف المنحني.', 'In deadlifts and bent-over rows.'],
    body: [
      [['المدى', 'Range'], ['القطنية: ثني نحو 60° ومدّ نحو 25°. والصدرية تدور أكثر من القطنية، والرقبة أكثر المناطق حركة.', 'Lumbar: flexion about 60°, extension about 25°. The upper back rotates more than the lower back and the neck is the most mobile region.']],
      [['الدور', 'The role'], ['دور أسفل الظهر الأساسي هو الثبات، والحركة الكبيرة يجب أن تأتي من الحوض والمنطقة الصدرية. انظر "العمود الفقري تحت الحمل".', 'The lower back mainly stabilises; big motion should come from the hips and upper back. See "The spine under load".']]
    ],
    cues: [['ثبّت الوسط وحرّك الحوض والصدر', 'Brace the middle, move the hips and upper back']],
    ex: ['ex_superman', 'ex_side_plank', 'wg_pallof_press'] },
  { id: 'j_shoulder', g: 'joints', fig: 'j_shoulder', joints: ['shoulder'],
    t: ['الكتف', 'Shoulder'], s: ['أكثر المفاصل حركة وأقلها ثباتًا، لذا يحتاج إلى عضلات تثبيت قوية.', 'The most mobile and least stable joint, so it needs strong stabilisers.'],
    work: [['مفصل الكتف ولوح الكتف', 'Shoulder joint and blade'], ['الكفة المدورة، الدالية، الصدر، الظهر العلوي', 'Rotator cuff, deltoid, chest, upper back']],
    hard: ['عند الرفع فوق الرأس وفي أسفل الضغط.', 'Overhead and at the bottom of pressing.'],
    body: [
      [['المدى', 'Range'], ['رفع للأمام أو للجانب حتى 180° (مع لوح الكتف)، مدّ للخلف حوالي 50°، ودوران داخلي وخارجي.', 'Raising forward or sideways up to 180° (with the blade), extension about 50° and inward and outward rotation.']],
      [['كيف تحميه', 'Protecting it'], ['قوِّ الكفة المدورة وعضلات لوح الكتف، ووازن بين السحب والدفع (السحب = الدفع تقريبًا)، وتجنب الألم الحاد فوق الرأس.', 'Strengthen the cuff and blade muscles, balance pulling and pushing, and avoid sharp pain overhead.']]
    ],
    cues: [['لوح الكتف للأسفل وللخلف', 'Blades down and back'], ['اسحب بقدر ما تدفع', 'Pull as much as you push']],
    ex: ['wg_scapular_push_up', 'wg_chest_supported_row', 'wg_cable_lateral_raise'] },
  { id: 'j_ankle', g: 'joints', fig: 'j_ankle', joints: ['ankle'],
    t: ['الكاحل', 'Ankle'], s: ['مداه صغير، لكن عمق السكوات والجري يعتمدان عليه.', 'A small range, but squat depth and running depend on it.'],
    work: [['الكاحل والقدم', 'Ankle and foot'], ['السمانة، وتر أخيل، العضلة الظنبوبية', 'Calf, Achilles tendon, tibialis anterior']],
    hard: ['في أسفل السكوات وعند الدفع في الجري.', 'At the bottom of a squat and the push-off in running.'],
    body: [
      [['المدى', 'Range'], ['ثني ظهري (القدم للأعلى) حوالي 20° وثني أخمصي (الأصابع للأسفل) حوالي 50°.', 'Dorsiflexion (toes up) about 20° and plantarflexion (toes down) about 50°.']],
      [['لماذا هو مهم', 'Why it matters'], ['إذا كان الثني الظهري محدودًا، يرتفع الكعب أو تنهار الركبة للداخل أو يتقوس الظهر لكي تصل إلى العمق. وتحسّنه إطالة السمانة وتمارين تقديم الركبة أمام الأصابع.', 'With limited dorsiflexion the heels lift, knees cave or the back rounds to reach depth. Calf stretching and knee-over-toe drills help.']]
    ],
    cues: [['اضغط الأرض بالكعب والأصابع', 'Press the floor with heel and toes']],
    ex: ['ex_standing_calf_raise_machine', 'wg_heel_elevated_goblet_squat'] },
  { id: 'j_elbow', g: 'joints', fig: 'j_elbow', joints: ['elbow'],
    t: ['الكوع والرسغ', 'Elbow and wrist'], s: ['مفصلة بحركة واحدة، والساعد يدور (كبّ الكف وبسطه).', 'A one-plane hinge, and the forearm rotates (palm up and down).'],
    work: [['الكوع والساعد', 'Elbow and forearm'], ['البايسبس، البراكياليس، الترايسبس، عضلات الساعد', 'Biceps, brachialis, triceps, forearm muscles']],
    hard: ['في الكيرل عند 90° وفي ضغط الترايسبس في أول النزول.', 'In curls at 90° and at the start of the lowering phase in triceps work.'],
    body: [
      [['المدى', 'Range'], ['ثني حوالي 145° ومدّ كامل. ويدير الساعد الكف للأعلى أو للأسفل حوالي 80-90° لكل اتجاه.', 'Flexion about 145° and full extension. The forearm turns the palm up or down about 80-90° each way.']],
      [['كيف تحميه', 'Protecting it'], ['لا تقفل الكوع بعنف تحت الوزن، وزِد الحمل بالتدريج لأن أوتار الكوع تستجيب جيدًا للتدرج.', 'Do not slam the elbow into lockout under load and increase load gradually; elbow tendons like gradual progression.']]
    ],
    cues: [['الكوع ثابت بجانب الجسم في الكيرل', 'Keep the elbow still at your side in curls']],
    ex: ['ex_triceps_pushdown', 'ex_skull_crusher', 'wg_wrist_curl'] }
);
