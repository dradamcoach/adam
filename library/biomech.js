/*
 * ADAM — مكتبة البيوميكانيك
 * كل نص [عربي, إنجليزي]. المحتوى تعليمي ومش بديل عن تقييم أخصائي.
 * راجعها الكوتش أحمد ووافق عليها (13 أكتوبر 2026).
 * الرسومات أصلية لـ ADAM (بتترسم بالكود من fig)، مفيش صور من برّه.
 */
export const BIOMECH = {
  version: '2026-10-13',
  reviewed: true,
  note: [
    'المكتبة هذه بتشرح كيف جسمك يتحرك لكي تتمرن أذكى وأأمن. لو عندك ألم أو إصابة، الأخصائي هو الذي يحدد المناسب ليك.',
    'This library explains how your body moves so you can train smarter and safer. If you have pain or an injury, a specialist decides what suits you.'
  ],
  joints: [
    ['knee', 'الركبة', 'Knee'], ['hip', 'الحوض', 'Hip'], ['back', 'الظهر', 'Back'],
    ['shoulder', 'الكتف', 'Shoulder'], ['ankle', 'الكاحل', 'Ankle'], ['elbow', 'الكوع والرسغ', 'Elbow and wrist']
  ],
  groups: [
    { id: 'basics', t: ['كيف جسمك يتحرك', 'How your body moves'], d: ['٨ أفكار بسيطة بتفسّر لماذا تمرين يصبح أصعب أو أسهل، وليه التكنيك فارق.', '8 simple ideas that explain why an exercise feels harder or easier, and why technique matters.'] },
    { id: 'moves', t: ['الحركات الأساسية', 'Fundamental movements'], d: ['١١ حركة بيتبني عليها أي برنامج: إيه الذي شغال، فين الصعوبة، والأخطاء وتعديلاتها.', '11 movements every program is built on: what works, where it gets hard, and common mistakes with fixes.'] }
  ],

  topics: [
    /* ======================== الأساسيات ======================== */
    {
      id: 'planes', g: 'basics', fig: 'planes', joints: [],
      t: ['المستويات الثلاثة للحركة', 'The three planes of motion'],
      s: ['جسمك يتحرك للأمام وورا، ولجنب، ويلف. البرنامج الكويس يعمل على التلاتة.', 'Your body moves forward and back, side to side, and in rotation. A good program trains all three.'],
      body: [
        [['المستوى الأمامي الخلفي', 'Sagittal plane'], ['حركات للأمام ولورا مثل السكوات والجري والبايسبس. أغلب تمارين الجيم تصبح هنا.', 'Forward and backward movements such as squats, running and curls. Most gym exercises live here.']],
        [['المستوى الجانبي', 'Frontal plane'], ['حركات لجنب مثل اللانچ الجانبي ورفرفة الكتف للجنب. مهمة لثبات الحوض والركبة.', 'Side-to-side movements such as lateral lunges and lateral raises. Important for hip and knee stability.']],
        [['مستوى اللف', 'Transverse plane'], ['حركات الدوران مثل الرمي وضربة التنس واللف بالكابل. أغلب الرياضات فيها لف كثير.', 'Rotational movements such as throwing, a tennis swing or cable chops. Most sports involve a lot of rotation.']],
        [['لماذا يهمك؟', 'Why it matters'], ['لو برنامجك كله للأمام ولورا، جسمك يصبح أقل جاهزية للحركات الجانبية واللف الذي تحدث في الرياضة والحياة. ضيف تمرين جانبي وتمرين لف أو ضد اللف كل أسبوع.', 'If all your training is forward and back, your body is less ready for the sideways and twisting movements of sport and daily life. Add a side-to-side exercise and a rotation or anti-rotation exercise every week.']]
      ],
      ex: ['ex_lateral_lunge', 'wg_pallof_press', 'ad_medicine_ball_rotational_throw']
    },
    {
      id: 'levers', g: 'basics', fig: 'levers', joints: ['elbow', 'ankle'],
      t: ['الروافع في جسمك', 'Levers in your body'],
      s: ['كل مفصل رافعة: نقطة ارتكاز، وقوة من العضلة، ومقاومة. نوع الرافعة يحدد إذا كانت الحركة لصالح القوة ولا السرعة.', 'Every joint is a lever: a pivot, a muscle force and a resistance. The lever type decides whether the movement favours force or speed.'],
      body: [
        [['النوع الأول', 'First class'], ['الارتكاز في المنتصف، مثل المرجيحة. مثال: رأسك وهي تهز للأمام ولورا على الفقرات.', 'Pivot in the middle, like a seesaw. Example: nodding your head on the top of the spine.']],
        [['النوع الثاني', 'Second class'], ['المقاومة في المنتصف. مثال: الطلوع على أصابع رجلك (Calf raise)؛ الارتكاز عند الأصابع ووزنك في المنتصف والسمانة تشد من الكعب. لصالح القوة.', 'Resistance in the middle. Example: a calf raise; the pivot is at the toes, your weight in the middle and the calf pulls on the heel. It favours force.']],
        [['النوع التالت', 'Third class'], ['القوة في المنتصف، وهذا أغلب مفاصل الجسم. مثال: البايسبس يشد قريب من الكوع والوزن في يدك بعيد. العضلة تعمل أكثر، لكن اليد تتحرك بسرعة ومدى كبير.', 'Force in the middle, which is most joints in the body. Example: the biceps pulls close to the elbow while the weight sits far away in your hand. The muscle works harder, but the hand moves fast and far.']],
        [['الخلاصة العملية', 'Practical takeaway'], ['العضلات تطلّع قوة أكبر بكثير من الوزن الذي بتشيله، لذلك الأوتار والمفاصل محتاجة تتعود على الحمل بالتدريج.', 'Muscles produce far more force than the weight you lift, which is why tendons and joints need to adapt to load gradually.']]
      ],
      ex: ['ex_calf_raise']
    },
    {
      id: 'moment', g: 'basics', fig: 'moment', joints: ['shoulder', 'back'],
      t: ['العزم وذراع العزم', 'Torque and moment arm'],
      s: ['نفس الوزن يصبح أتقل كلما يبعد عن المفصل. هذا أهم مفهوم في البيوميكانيك.', 'The same weight feels heavier the further it is from the joint. This is the most important idea in biomechanics.'],
      body: [
        [['المعادلة', 'The formula'], ['العزم = القوة × المسافة العمودية بين خط القوة والمفصل (ذراع العزم). وزن ٥ كيلو على بُعد ٦٠ سم من الكتف يعمل ضعف العزم الذي بيعمله على بُعد ٣٠ سم.', 'Torque = force × the perpendicular distance between the line of force and the joint (the moment arm). A 5 kg weight 60 cm from the shoulder makes twice the torque it makes at 30 cm.']],
        [['في السكوات', 'In the squat'], ['لو جذعك مايل للأمام أكثر، الحوض يبعد عن خط البار والحمل يذهب على المقعدة والظهر. لو جذعك مفرود أكثر، الركبة تبعد عن الخط والحمل يذهب على الفخذ الأمامي.', 'If your trunk leans further forward, the hip moves away from the bar line and the load shifts to the glutes and back. If your trunk is more upright, the knee moves away from the line and the load shifts to the quads.']],
        [['في الديدلفت', 'In the deadlift'], ['كل سنتيمتر البار يبعد فيه عن رجلك يزيد العزم على أسفل الظهر. لذلك البار يجب أن يمشي لازق في الرجل.', 'Every centimetre the bar drifts away from your legs increases the torque on your lower back. That is why the bar should stay close to your legs.']],
        [['تستخدمه كيف', 'How to use it'], ['تقدر تصعّب التمرين دون أن تزوّد وزن: بعّد الوزن عن المفصل (ذراع مفرود بدل مثني، أو بلانك بإيدين أمام). وتقدر تسهّله لو في ألم بإنك تقرّب الوزن.', 'You can make an exercise harder without adding weight by moving the load further from the joint (straight arm instead of bent, or a plank with hands further forward). You can make it easier when something hurts by bringing the load closer.']]
      ],
      ex: ['ex_barbell_back_squat', 'ex_deadlift']
    },
    {
      id: 'curve', g: 'basics', fig: 'curve', joints: ['elbow'],
      t: ['منحنى القوة ونقطة الصعوبة', 'Strength curve and sticking point'],
      s: ['التمرين لا يصبح بنفس الصعوبة طول الحركة. فيه نقطة تقف فيها، وهذه الذي تحدد الوزن الذي تقدر تشيله.', 'An exercise is not equally hard through the whole range. There is a point where you get stuck, and that point sets the weight you can lift.'],
      body: [
        [['لماذا يحدث؟', 'Why it happens'], ['ذراع العزم يتغير مع زاوية المفصل، وقدرة العضلة أيضًا تتغير حسب طولها. في البايسبس بالدمبل، أصعب نقطة عندما الكوع يكون قايم ٩٠ درجة لأن الدمبل في أبعد مسافة أفقية من الكوع.', 'The moment arm changes with joint angle, and the muscle\'s capacity also changes with its length. In a dumbbell curl, the hardest point is with the elbow at 90 degrees because the dumbbell is at its greatest horizontal distance from the elbow.']],
        [['أمثلة', 'Examples'], ['السكوات: أول الطلوع من تحت قرب ما الفخذ يكون موازي. البنش: كم سنتيمتر فوق الصدر. الديدلفت: أول ما البار يفارق الأرض أو عند الركبة.', 'Squat: early in the ascent, near thighs parallel. Bench: a few centimetres above the chest. Deadlift: as the bar leaves the floor or at the knees.']],
        [['تتعامل معاها كيف', 'How to deal with it'], ['وقفة ثانيتين عند نقطة الصعوبة، أو تمرين بمدى جزئي عندها، أو شريط مطاطي مقاومة بيتقل كلما تطلع. والأهم: تكنيك ثابت.', 'A two-second pause at the sticking point, partial-range work around it, or a resistance band that gets heavier as you rise. Above all, consistent technique.']]
      ],
      ex: ['ex_barbell_bench_press', 'ex_barbell_back_squat']
    },
    {
      id: 'contraction', g: 'basics', fig: 'contraction', joints: [],
      t: ['أنواع الانقباض', 'Types of muscle action'],
      s: ['العضلة تعمل وهي تقصر، ووهي تطول، ووهي ثابتة. كل نوع لماذا فايدة.', 'A muscle works while shortening, while lengthening and while holding still. Each has its own use.'],
      body: [
        [['انقباض بالقِصَر (Concentric)', 'Concentric'], ['العضلة تقصر وهي تحمل، مثل طلوع البايسبس. هنا تحس بالمجهود أكثر.', 'The muscle shortens as it lifts, like the upward phase of a curl. This is where effort feels highest.']],
        [['انقباض بالإطالة (Eccentric)', 'Eccentric'], ['العضلة تطول وهي تتحكم في النزول. تستطيع تتحمل وزن أكبر من القِصَر، وتعمل ألم عضلات أكثر في الأول. مفيدة جدًا لتقوية الأوتار وللوقاية من شد الخلفية.', 'The muscle lengthens while controlling the lowering. It can handle more load than the concentric phase and causes more soreness at first. Very useful for tendon strength and for hamstring strain prevention.']],
        [['انقباض ثابت (Isometric)', 'Isometric'], ['العضلة شغالة دون أن المفصل يتحرك، مثل البلانك أو الحائط. مفيد في التأهيل لأنه يقلل الألم عند ناس كثير ويقوّي عند زاوية معينة.', 'The muscle works without the joint moving, like a plank or a wall sit. Useful in rehab because it eases pain for many people and builds strength at a specific angle.']],
        [['السرعة', 'Tempo'], ['نزول متحكم فيه (٢–٣ ثوانٍ) يزيد وقت الشغل تحت الحمل ويحسّن التحكم. الطلوع يكون بنية سرعة لو الهدف قوة انفجارية.', 'A controlled lowering (2–3 seconds) increases time under tension and improves control. Lift with intent to move fast when the goal is power.']]
      ],
      ex: ['ex_plank', 'ex_romanian_deadlift']
    },
    {
      id: 'chains', g: 'basics', fig: 'chains', joints: ['knee'],
      t: ['السلسلة المفتوحة والمقفولة', 'Open and closed chain'],
      s: ['هل رجلك أو يدك ثابتة على الأرض ولا حرة؟ الفرق يغيّر شغل المفاصل.', 'Is your foot or hand fixed to the ground, or free? The difference changes how the joints work.'],
      body: [
        [['سلسلة مقفولة', 'Closed chain'], ['الطرف ثابت والجسم هو الذي يتحرك، مثل السكوات والضغط. مفاصل كثير تعمل مع بعض، وأقرب لحركة الحياة والرياضة.', 'The limb is fixed and the body moves, like a squat or push-up. Many joints work together, closer to sport and daily movement.']],
        [['سلسلة مفتوحة', 'Open chain'], ['الطرف حر، مثل جهاز الرجل الأمامي (Leg extension) أو البايسبس. بتعزل عضلة معينة وتتحكم في الحمل بدقة.', 'The limb is free, like a leg extension or a curl. It isolates a specific muscle and lets you control the load precisely.']],
        [['أنهي أفضل؟', 'Which is better?'], ['الاثنين مفيدين. في التأهيل، الأخصائي يختار النوع والمدى حسب الإصابة ومرحلة العلاج، خصوصًا بعد عمليات الركبة.', 'Both are useful. In rehab, the specialist chooses the type and range based on the injury and stage of recovery, especially after knee surgery.']]
      ],
      ex: ['ex_leg_extension', 'ex_goblet_squat']
    },
    {
      id: 'balance', g: 'basics', fig: 'balance', joints: ['ankle'],
      t: ['الثبات ومركز الثقل', 'Stability and centre of mass'],
      s: ['طول ما مركز ثقلك فوق قاعدة رجليك، أنت ثابت. هذا سر الوقفة الصح في أي تمرين.', 'As long as your centre of mass is over your base of support, you are stable. That is the secret of a good setup in any exercise.'],
      body: [
        [['قاعدة الارتكاز', 'Base of support'], ['المساحة التي بين نقط لمسك للأرض. رجلين مفتوحين قاعدة أوسع وثبات أكثر، ورجل واحدة قاعدة صغيرة واتزان أصعب.', 'The area between your points of contact with the ground. Feet apart give a wider base and more stability; one foot gives a small base and harder balance.']],
        [['خط البار', 'The bar line'], ['في السكوات والديدلفت والضغط فوق الرأس، البار (ومعاه مركز ثقلك) يجب أن يظل فوق نصف القدم. لو راح للأمام أو للخلف، جسمك يصرف مجهود حتى لا يقع بدل ما يشيل.', 'In the squat, deadlift and overhead press, the bar (and your centre of mass with it) should stay over mid-foot. If it drifts forward or back, your body spends effort staying upright instead of lifting.']],
        [['تمرين الاتزان', 'Balance training'], ['التمرين على رجل واحدة وتمارين الاتزان تقلل تكرار التواء الكاحل عند الناس الذي اتصابوا قبل هكذا.', 'Single-leg and balance exercises reduce repeat ankle sprains in people who have sprained before.']]
      ],
      ex: ['ex_single_leg_rdl', 'ex_bulgarian_split_squat']
    },
    {
      id: 'fv', g: 'basics', fig: 'fv', joints: [],
      t: ['القوة والسرعة', 'Force and velocity'],
      s: ['كلما الوزن يتقل، الحركة تبطأ. وأعلى قدرة انفجارية تطلع في المنتصف.', 'The heavier the load, the slower the movement. Peak power sits in the middle.'],
      body: [
        [['العلاقة', 'The relationship'], ['العضلة تقدر تطلّع قوة كبيرة ببطء أو قوة أقل بسرعة، لكن ليس الاثنين في نفس الوقت.', 'A muscle can produce high force slowly or lower force quickly, but not both at once.']],
        [['القدرة (Power)', 'Power'], ['القدرة = القوة × السرعة. تصل لأعلاها عند أحمال متوسطة، وتختلف حسب التمرين (أخف في النط وأتقل في رفعات الأولمبي).', 'Power = force × velocity. It peaks at moderate loads, and the exact load varies by exercise (lighter for jumps, heavier for Olympic lifts).']],
        [['تطبيقها في برنامجك', 'Using it in your program'], ['للقوة القصوى: أوزان ثقيلة وعدات قليلة. للانفجارية: نط ورمي وأوزان متوسطة بنية سرعة. الرياضي محتاج الاثنين.', 'For maximal strength: heavy loads and low reps. For power: jumps, throws and moderate loads moved with intent. Athletes need both.']]
      ],
      ex: ['ex_box_jump', 'ad_broad_jump', 'ex_medicine_ball_slam']
    },

    /* ======================== الحركات ======================== */
    {
      id: 'squat', g: 'moves', fig: 'squat', joints: ['knee', 'hip', 'ankle', 'back'],
      t: ['السكوات', 'Squat'],
      s: ['نزول وطلوع بثني الركبة والحوض مع بعض. أساس القعدة والقيام والنط.', 'Lowering and rising by bending the knees and hips together. The basis of sitting, standing and jumping.'],
      work: [['الكاحل والركبة والحوض يتثنوا مع بعض، والظهر ثابت.', 'The ankles, knees and hips bend together while the back stays braced.'], ['الفخذ الأمامي، المقعدة، الضامّة (Adductors)، وعضلات الظهر شغالة ثبات.', 'Quadriceps, glutes and adductors, with the back muscles working to hold position.']],
      hard: ['أول الطلوع من تحت، قرب ما الفخذ يكون موازي للأرض. هنا المسافة بين خط البار والركبة والحوض في أكبرها.', 'Early in the ascent, near thighs parallel to the floor. Here the distance between the bar line and the knees and hips is at its largest.'],
      body: [
        [['الجذع المفرود والجذع المايل', 'Upright versus leaning trunk'], ['البار فوق الظهر من فوق أو أمام على الكتف (Front squat) يجعل الجذع مفرود والحمل أكثر على الفخذ الأمامي. البار نازل على الظهر يميّل الجذع ويحط حمل أكثر على المقعدة والظهر.', 'A high bar or a front squat keeps the trunk upright and puts more load on the quads. A lower bar position tilts the trunk and puts more load on the glutes and back.']],
        [['الركبة أمام الأصابع', 'Knees past toes'], ['طبيعي ومطلوب عند أغلب الناس. لو منعت الركبة أنها تتقدم، الجسم يميل للأمام والحمل بيتنقل للظهر.', 'Normal and needed for most people. If you stop the knees from travelling forward, the trunk leans more and the load shifts to the back.']]
      ],
      cues: [['رجلك كلها على الأرض والوزن على نصف القدم.', 'Whole foot on the floor, weight over mid-foot.'], ['الركب في نفس اتجاه أصابع رجلك.', 'Knees track in line with your toes.'], ['خذ نفس وشُدّ بطنك قبل أن تنزل.', 'Breathe in and brace before you descend.'], ['انزل للعمق الذي تقدر تحافظ فيه على ظهرك.', 'Go as deep as you can while keeping your back position.']],
      mistakes: [
        [['الركب تدخل للداخل', 'Knees caving in'], ['ضغط زيادة على الجزء الداخلي من الركبة والرضفة.', 'Extra stress on the inner knee and kneecap.']],
        [['الكعب يتشال', 'Heels lifting'], ['الوزن يذهب للأمام والركبة تتحمل أكثر. غالبًا السبب حركة الكاحل.', 'Weight shifts forward and the knees take more load. Ankle mobility is often the cause.']],
        [['الحوض يطلع قبل الصدر', 'Hips rising before the chest'], ['السكوات يتحول لثني بالظهر والحمل يذهب على أسفل الظهر.', 'The squat turns into a back-dominant lift and the lower back takes the load.']],
        [['الظهر يتقوّس تحت', 'Back rounding at the bottom'], ['تقوّس بسيط عادي، لكن تحت وزن ثقيل يزيد الضغط على فقرات أسفل الظهر. انزل لعمق أقل حتى تتحكم.', 'A little rounding is normal, but under heavy load it increases stress on the lower spine. Reduce depth until you control it.']]
      ],
      tweaks: [
        ['knee', ['ألم في الركبة: سكوات على صندوق لعمق مريح، ونزول بطيء ٣ ثوانٍ.', 'Knee pain: box squat to a comfortable depth with a 3-second lowering.']],
        ['back', ['ألم في الظهر: جوبلت أو فرونت سكوات (جذع أكثر استقامة)، أو جهاز الرجل.', 'Back pain: goblet or front squat (more upright trunk), or the leg press.']],
        ['ankle', ['كاحل ناشف: ارفع الكعب على طارة صغيرة واشتغل على مرونة الكاحل.', 'Stiff ankles: raise your heels on a small plate and work on ankle mobility.']],
        ['hip', ['ألم في الحوض: جرّب وقفة أوسع أو أضيق وصوابع للخارج قليلًا حتى تلاقي المريح.', 'Hip pain: try a wider or narrower stance with toes slightly out until it feels comfortable.']]
      ],
      ex: ['ex_barbell_back_squat', 'ex_goblet_squat', 'wg_heel_elevated_goblet_squat', 'ex_leg_press']
    },
    {
      id: 'hinge', g: 'moves', fig: 'hinge', joints: ['hip', 'back'],
      t: ['الثني من الحوض (الديدلفت)', 'Hip hinge (deadlift)'],
      s: ['ثني من الحوض وضهرك مفرود. أساس شيل أي شيء من الأرض.', 'Bending at the hips with a neutral back. The basis of picking anything up from the floor.'],
      work: [['الحوض هو المفصل الأساسي، الركبة تنثني قليلًا، والظهر ثابت.', 'The hip is the main joint, the knees bend a little and the back stays braced.'], ['المقعدة، الخلفية (Hamstrings)، عضلات الظهر شغالة ثبات، اللاتس تقرّب البار، والقبضة.', 'Glutes and hamstrings, with the back muscles holding position, the lats keeping the bar close, and grip.']],
      hard: ['في الديدلفت: أول ما البار يفارق الأرض حتى الركبة. في الرومانيان: تحت عند أقصى مطّ للخلفية.', 'In the deadlift: from the floor to the knees. In the Romanian deadlift: at the bottom, where the hamstrings are most stretched.'],
      body: [
        [['البار لازق في الرجل', 'Bar close to the legs'], ['كلما البار يبعد عن رجلك، ذراع العزم على الحوض والظهر يكبر. البار يمشي في خط عمودي فوق نصف القدم.', 'The further the bar drifts from your legs, the larger the moment arm on the hips and back. The bar should travel vertically over mid-foot.']],
        [['ديدلفت ولا رومانيان؟', 'Deadlift or Romanian?'], ['الديدلفت يبدأ من الأرض وفيه ثني ركبة أكثر. الرومانيان يبدأ من فوق ونازل بالحوض للخلف والركبة شبه ثابتة، فبيشتغل أكثر على الخلفية.', 'The deadlift starts from the floor with more knee bend. The Romanian deadlift starts from the top and pushes the hips back with nearly fixed knees, so it works the hamstrings more.']]
      ],
      cues: [['البار فوق نصف القدم قبل أن تبدأ.', 'Bar over mid-foot before you start.'], ['ادفع الحوض للخلف ليس للأسفل.', 'Push the hips back, not down.'], ['شد إبطك كأنك بتعصر برتقانة، بحيث البار يظل لازق.', 'Squeeze your armpits as if holding oranges to keep the bar close.'], ['اقفل بالمقعدة دون أن ترجع بضهرك للخلف.', 'Finish with the glutes without leaning back.']],
      mistakes: [
        [['الظهر يتقوّس تحت الحمل', 'Back rounding under load'], ['يزيد الضغط على الديسك وأربطة الظهر.', 'Increases stress on the discs and spinal ligaments.']],
        [['البار بعيد عن الجسم', 'Bar drifting forward'], ['عزم أكبر على أسفل الظهر لنفس الوزن.', 'More torque on the lower back for the same weight.']],
        [['ثني ركبة زيادة', 'Too much knee bend'], ['الحركة تتحول لسكوات والخلفية تعمل أقل.', 'The lift turns into a squat and the hamstrings do less.']],
        [['ميلان للخلف في الآخر', 'Leaning back at lockout'], ['ضغط على مفاصل الفقرات دون أي فايدة.', 'Stresses the spinal joints with no benefit.']]
      ],
      tweaks: [
        ['back', ['ألم في الظهر: ديدلفت بالبار السداسي (Trap bar)، أو من فوق صناديق، أو هيب ثراست.', 'Back pain: trap-bar deadlift, pulls from blocks, or hip thrusts.']],
        ['hip', ['شد في الخلفية: رومانيان بمدى أقصر وانقباض ثابت، وزوّد المدى بالتدريج.', 'Hamstring strain: shorter-range Romanian deadlifts and isometrics, adding range gradually.']]
      ],
      ex: ['ex_deadlift', 'ex_romanian_deadlift', 'ex_single_leg_rdl', 'ex_hip_thrust', 'ex_glute_bridge']
    },
    {
      id: 'lunge', g: 'moves', fig: 'lunge', joints: ['knee', 'hip'],
      t: ['اللانچ وتمارين الرجل الواحدة', 'Lunge and single-leg work'],
      s: ['رجل أمام ورجل خلف. تبني القوة والاتزان وبتكشف الفرق بين الرجلين.', 'One leg forward, one back. Builds strength and balance and shows differences between legs.'],
      work: [['الرجل الأمامية: الحوض والركبة والكاحل. الرجل الخلفية: مطّ لعضلة ثني الحوض.', 'Front leg: hip, knee and ankle. Back leg: stretch on the hip flexors.'], ['الفخذ الأمامي، المقعدة، الضامّة، والمقعدة الجانبية (Glute med) للثبات.', 'Quadriceps, glutes, adductors, and the glute med for side-to-side stability.']],
      hard: ['تحت، عندما الركبة الخلفية تقرب من الأرض.', 'At the bottom, when the back knee approaches the floor.'],
      body: [
        [['طول الخطوة', 'Step length'], ['خطوة قصيرة وجذع مفرود: شغل أكثر على الفخذ الأمامي. خطوة أطول وميل خفيف للأمام: شغل أكثر على المقعدة.', 'A short step with an upright trunk works the quads more. A longer step with a slight forward lean works the glutes more.']],
        [['للأمام ولا للخلف؟', 'Forward or reverse?'], ['اللانچ للخلف أريح للركبة عند ناس كثير، لأن الرجل الأمامية ليست محتاجة تفرمل الجسم وهو جاي للأمام.', 'The reverse lunge is easier on the knees for many people, because the front leg does not have to brake the body moving forward.']]
      ],
      cues: [['رجليك على قضبان قطر، ليس على حبل.', 'Feet on train tracks, not a tightrope.'], ['انزل للأسفل ليس للأمام.', 'Drop straight down, not forward.'], ['الركبة الأمامية في اتجاه الأصابع.', 'Front knee tracks over the toes.'], ['ادفع بالرجل الأمامية وأنت طالع.', 'Drive through the front foot to stand.']],
      mistakes: [
        [['الركبة الأمامية تدخل للداخل', 'Front knee caving in'], ['ضغط على الركبة ويبيّن ضعف في المقعدة الجانبية.', 'Stresses the knee and shows weak lateral hip muscles.']],
        [['الرجلين على خط واحد', 'Feet in one line'], ['اتزان صعب والجسم يلف.', 'Balance gets hard and the body twists.']],
        [['الدفع بالرجل الخلفية', 'Pushing with the back leg'], ['الرجل الأمامية تعمل أقل من المطلوب.', 'The front leg does less work than intended.']]
      ],
      tweaks: [
        ['knee', ['ألم في الركبة: لانچ للخلف، أو سبليت سكوات ثابت بمدى أقصر، أو طلوع على صندوق واطي.', 'Knee pain: reverse lunges, static split squats with a shorter range, or low step-ups.']],
        ['hip', ['اتزان ضعيف: امسك شيء جنبك في الأول.', 'Poor balance: hold a support at first.']]
      ],
      ex: ['ex_reverse_lunge', 'ex_walking_lunge', 'ex_bulgarian_split_squat', 'ex_step_up', 'ex_lateral_lunge']
    },
    {
      id: 'hpush', g: 'moves', fig: 'hpush', joints: ['shoulder', 'elbow'],
      t: ['الدفع للأمام (البنش والضغط)', 'Horizontal push (bench and push-up)'],
      s: ['دفع من الصدر للأمام. البنش والضغط وتمارين الصدر.', 'Pushing away from the chest. Bench press, push-ups and chest work.'],
      work: [['الكتف يقرّب الذراع للصدر، والكوع يتفرد، ولوح الكتف ثابت في البنش ويتحرك في الضغط.', 'The shoulder brings the arm across the chest and the elbow straightens; the shoulder blade stays set on the bench and moves freely in a push-up.'], ['الصدر، مقدمة الكتف، الترايسبس، والسيراتس (Serratus) في الضغط.', 'Chest, front deltoids, triceps, and the serratus anterior in push-ups.']],
      hard: ['كم سنتيمتر فوق الصدر في البنش. وفي الآخر الترايسبس هو الذي يكمل.', 'A few centimetres above the chest on the bench. At the top, the triceps finish the lift.'],
      body: [
        [['زاوية الكوع', 'Elbow angle'], ['الكوع حوالي ٤٥ لـ ٧٠ درجة من جسمك أريح للكتف من الكوع المفرود ٩٠ درجة.', 'Elbows at about 45 to 70 degrees from the body are easier on the shoulder than elbows flared to 90 degrees.']],
        [['عرض المسكة', 'Grip width'], ['مسكة أعرض: مدى أقصر وشغل أكثر على الصدر. مسكة أضيق: شغل أكثر على الترايسبس.', 'A wider grip shortens the range and works the chest more. A narrower grip works the triceps more.']]
      ],
      cues: [['لوح الكتف للخلف ولتحت وثابت.', 'Shoulder blades back, down and set.'], ['البار ينزل على أسفل الصدر.', 'Lower the bar to the lower chest.'], ['الرسغ فوق الكوع مباشرة.', 'Wrist stacked over the elbow.'], ['في الضغط: جسمك خط واحد من الرأس للكعب.', 'In a push-up: one straight line from head to heels.']],
      mistakes: [
        [['الكوع مفرود للخارج', 'Elbows flared out'], ['ضغط زيادة على مقدمة الكتف.', 'Extra stress on the front of the shoulder.']],
        [['الرسغ مايل للخلف', 'Wrist bent back'], ['ضغط على الرسغ ونقل قوة أضعف.', 'Stresses the wrist and transfers force poorly.']],
        [['الوسط يقع في الضغط', 'Hips sagging in a push-up'], ['ضغط على أسفل الظهر.', 'Loads the lower back.']]
      ],
      tweaks: [
        ['shoulder', ['ألم في الكتف: دمبل بمسكة محايدة، أو بنش على الأرض (Floor press) يقلل المدى تحت، أو ضغط.', 'Shoulder pain: neutral-grip dumbbells, the floor press (limits the bottom range), or push-ups.']],
        ['elbow', ['ألم في الرسغ: مسكة محايدة أو مقابض ضغط.', 'Wrist pain: a neutral grip or push-up handles.']]
      ],
      ex: ['ex_barbell_bench_press', 'ex_pushup']
    },
    {
      id: 'vpush', g: 'moves', fig: 'vpush', joints: ['shoulder', 'back'],
      t: ['الضغط فوق الرأس', 'Overhead press'],
      s: ['رفع الوزن من الكتف للأعلى الرأس. محتاج كتف يتحرك جيدًا وجذع ثابت.', 'Pressing from the shoulders to overhead. Needs mobile shoulders and a stable trunk.'],
      work: [['الكتف يُرفع للأعلى، ولوح الكتف يلف للأعلى، والكوع يتفرد، والجذع ثابت.', 'The arm lifts overhead, the shoulder blade rotates upward, the elbow straightens and the trunk stays braced.'], ['الكتف، الترايسبس، الترابيس العلوية والسيراتس، وعضلات البطن.', 'Deltoids, triceps, upper trapezius and serratus, and the core.']],
      hard: ['من مستوى الجبهة حتى فوق الرأس، لأن البار هنا أمام الوجه وبعيد عن خط الكتف.', 'From forehead height to the top of the head, because the bar is in front of the face and away from the shoulder line.'],
      body: [
        [['خط البار', 'Bar path'], ['البار يطلع في خط مستقيم فوق نصف القدم. رجّع رأسك قليلًا بحيث البار يعدّي، ثم دخّلها للأمام.', 'The bar rises in a straight line over mid-foot. Move your head back slightly to let it pass, then bring it through.']],
        [['الظهر', 'The back'], ['الميل للخلف يحوّل التمرين لبنش مايل ويضغط على أسفل الظهر. لو الكتف أو نصف الظهر العلوي ناشف، الظهر هو الذي بيعوّض.', 'Leaning back turns it into an incline press and stresses the lower back. If the shoulders or upper back are stiff, the lower back compensates.']]
      ],
      cues: [['شد بطنك ومقعدتك قبل أن تدفع.', 'Brace your abs and glutes before you press.'], ['البار يطلع مستقيم، وراسك تدخل بعد أن يعدّي.', 'Press straight up and bring your head through once the bar passes.'], ['في الآخر: الودان جنب الذراع والبار فوق نصف القدم.', 'At the top: ears beside the arms, bar over mid-foot.']],
      mistakes: [
        [['ميلان للخلف', 'Leaning back'], ['ضغط على أسفل الظهر.', 'Stresses the lower back.']],
        [['البار يلف أمام الوجه', 'Bar looping around the face'], ['عزم أكبر على الكتف.', 'More torque on the shoulder.']]
      ],
      tweaks: [
        ['shoulder', ['ألم في الكتف وأنت رافع: لاند ماين برس (زاوية مايلة)، أو دمبل بمسكة محايدة، أو من وضع نصف ركوع.', 'Shoulder pain overhead: landmine press (angled path), neutral-grip dumbbells, or a half-kneeling press.']],
        ['back', ['ألم في الظهر: ضغط وأنت قاعد بضهر مسنود.', 'Back pain: seated press with back support.']]
      ],
      ex: ['wg_overhead_press', 'ek_seated_military_press']
    },
    {
      id: 'hpull', g: 'moves', fig: 'hpull', joints: ['shoulder', 'back'],
      t: ['السحب لجسمك (الرو)', 'Horizontal pull (row)'],
      s: ['سحب الوزن ناحية جسمك. يوازن تمارين الدفع ومهم لوضع الكتف.', 'Pulling a weight towards your body. Balances pushing work and matters for shoulder posture.'],
      work: [['لوح الكتف يرجع للخلف، والكتف يرجع، والكوع ينثني. في الرو وأنت موطي، الحوض ماسك الوضع.', 'The shoulder blade pulls back, the arm moves back and the elbow bends. In a bent-over row the hips hold the hinge.'], ['اللاتس، الرومبويد، الترابيس الوسطى، خلفية الكتف، والبايسبس.', 'Lats, rhomboids, middle trapezius, rear deltoids and biceps.']],
      hard: ['في الآخر عندما الكوع يعدّي جسمك وتعصر لوح الكتف.', 'At the end, when the elbow passes your body and you squeeze the shoulder blades.'],
      body: [
        [['زاوية الجذع', 'Trunk angle'], ['الرو وأنت موطي يضع عزم كبير على أسفل الظهر طول المجموعة. الرو على بنش أو بالكابل قاعد يحمل الحمل هذا.', 'The bent-over row puts a lot of torque on the lower back for the whole set. A chest-supported or seated cable row removes that load.']]
      ],
      cues: [['ابدأ بلوح الكتف ثم الكوع.', 'Start with the shoulder blade, then the elbow.'], ['اسحب الكوع ناحية جيبك.', 'Pull the elbow towards your pocket.'], ['لا ترفع كتفك لودانك.', 'Keep your shoulders away from your ears.']],
      mistakes: [
        [['تأرجح بالظهر', 'Swinging with the back'], ['الظهر يحمل الوزن بدل الظهر العلوي.', 'The lower back moves the weight instead of the upper back.']],
        [['الكتف يتزق للأمام في الآخر', 'Shoulder rolling forward at the end'], ['ضغط على مقدمة الكتف.', 'Stresses the front of the shoulder.']]
      ],
      tweaks: [
        ['back', ['ألم في الظهر: رو على بنش مايل، أو كابل قاعد، أو دمبل بيد واحدة وأنت ساند.', 'Back pain: chest-supported row, seated cable row, or a supported one-arm dumbbell row.']],
        ['shoulder', ['ألم في الكتف: مسكة محايدة ومدى مريح.', 'Shoulder pain: a neutral grip and a comfortable range.']]
      ],
      ex: ['ex_bent_over_row', 'ex_one_arm_dumbbell_row', 'ex_seated_cable_row', 'ex_face_pull']
    },
    {
      id: 'vpull', g: 'moves', fig: 'vpull', joints: ['shoulder', 'elbow'],
      t: ['السحب من فوق (العقلة)', 'Vertical pull (pull-up)'],
      s: ['سحب جسمك للأعلى أو البار للأسفل. العقلة واللات.', 'Pulling your body up or a bar down. Pull-ups and lat pulldowns.'],
      work: [['الكتف ينزل لجنب الجسم، ولوح الكتف ينزل للأسفل، والكوع ينثني.', 'The arm drives down to the side, the shoulder blade moves down, and the elbow bends.'], ['اللاتس، الترابيس السفلية، البايسبس، وعضلات الساعد والقبضة.', 'Lats, lower trapezius, biceps, and the forearm and grip muscles.']],
      hard: ['آخر جزء عندما الذقن تقرب من البار، والبداية من التعليق الكامل عند المبتدئين.', 'The top, as the chin nears the bar, and the start from a dead hang for beginners.'],
      body: [
        [['المسكة', 'Grip'], ['مسكة من تحت (Chin-up) بتشغّل البايسبس أكثر. المسكة المحايدة أريح للكتف عند ناس كثير. المسكة العريضة جدًا بتقصّر المدى.', 'An underhand grip (chin-up) works the biceps more. A neutral grip is friendlier to many shoulders. A very wide grip shortens the range.']]
      ],
      cues: [['ابدأ بإنك تنزّل لوح كتفك للأسفل.', 'Start by pulling your shoulder blades down.'], ['صدرك يطلع ناحية البار.', 'Bring your chest towards the bar.'], ['انزل للآخر بهدوء.', 'Lower all the way with control.']],
      mistakes: [
        [['نصف مدى', 'Half reps'], ['قوة في جزء واحد فقط من الحركة.', 'Strength in only part of the range.']],
        [['السحب خلف الرقبة', 'Pulling behind the neck'], ['ضغط على مقدمة الكتف دون فايدة زيادة.', 'Stresses the front of the shoulder with no extra benefit.']]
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
      s: ['الجري سلسلة نطات صغيرة. مع كل خطوة الجسم يستقبل حوالي ٢ لـ ٣ أضعاف وزنه.', 'Running is a series of small hops. Each step loads the body with about 2 to 3 times body weight.'],
      work: [['الحوض والركبة والكاحل يستقبلوا الصدمة ويدفعوا. الذراعين بيوازنوا لفّ الجسم.', 'The hips, knees and ankles absorb and push off. The arms balance the body\'s rotation.'], ['السمانة ووتر أكيليس (أكبر شغل عند الكاحل)، الفخذ الأمامي، المقعدة، والخلفية.', 'Calves and Achilles tendon (most work at the ankle), quads, glutes and hamstrings.']],
      hard: ['لحظة نزول الرجل على الأرض. لو الرجل نزلت بعيد أمام الجسم والركبة مفرودة، تعمل فرملة وحمل أكبر على الركبة والقصبة.', 'The moment the foot lands. If it lands far ahead of the body with a straight knee, it brakes and loads the knee and shin more.'],
      body: [
        [['عدد الخطوات في الدقيقة', 'Cadence'], ['زيادة عدد الخطوات ٥ لـ ١٠٪ بنفس السرعة بتقصّر الخطوة وتقلل الحمل على الركبة والحوض.', 'Raising step rate by 5 to 10% at the same speed shortens the stride and reduces load on the knees and hips.']],
        [['النزول على الكعب ولا المشط؟', 'Heel or forefoot?'], ['لا يوجد طريقة واحدة صح للكل. النزول على الكعب يضع حمل أكثر على الركبة، والنزول على المشط يضع حمل أكثر على السمانة وأكيليس. التغيير يكون بالتدريج.', 'There is no single right way for everyone. Heel striking loads the knees more; forefoot striking loads the calves and Achilles more. Change gradually.']],
        [['أكثر سبب للإصابة', 'The biggest cause of injury'], ['زيادة المسافة أو السرعة بسرعة. زوّد الحمل بالتدريج واهتم بتمارين القوة للرجل.', 'Increasing distance or speed too fast. Build load gradually and keep up leg strength work.']]
      ],
      cues: [['رجلك تنزل تحت جسمك تقريبًا.', 'Land with your foot roughly under your body.'], ['خطوات أقصر وأسرع.', 'Shorter, quicker steps.'], ['ميل خفيف للأمام من الكاحل.', 'A slight forward lean from the ankles.'], ['الذراع يتحرك أمام وورا دون أن يعدّي الجسم.', 'Arms swing forward and back without crossing the body.']],
      mistakes: [
        [['خطوة طويلة أمام الجسم', 'Overstriding'], ['فرملة مع كل خطوة وحمل أكبر على الركبة والقصبة.', 'Braking on every step and more load on the knees and shins.']],
        [['الحوض يقع لجنب', 'Hip dropping'], ['ضغط على الركبة والجزء الخارجي من الفخذ. محتاج تقوية للمقعدة الجانبية.', 'Stresses the knee and outer thigh. Needs lateral hip strengthening.']]
      ],
      tweaks: [
        ['knee', ['ألم أمام الركبة: زوّد عدد الخطوات ٥–١٠٪، وقلّل المسافة والنزول من المطالع مؤقتًا.', 'Pain at the front of the knee: raise cadence by 5–10% and temporarily cut distance and downhill running.']],
        ['ankle', ['ألم في القصبة أو أكيليس: زيادة تدريجية وتمارين سمانة.', 'Shin or Achilles pain: build up gradually and add calf strengthening.']]
      ],
      ex: ['ex_treadmill_running', 'ex_interval_running', 'ex_calf_raise', 'ex_single_leg_rdl', 'ex_step_up']
    },
    {
      id: 'jump', g: 'moves', fig: 'jump', joints: ['knee', 'ankle'],
      t: ['النط والنزول', 'Jumping and landing'],
      s: ['النط يطلّع قوة بسرعة، والنزول هو الذي يحميك أو يصيبك.', 'Jumping produces force fast; landing is what protects or injures you.'],
      work: [['الحوض والركبة والكاحل يتفردوا مع بعض في النط، ويتثنوا مع بعض في النزول لكي يمتصوا الصدمة.', 'The hips, knees and ankles extend together to jump and bend together to absorb the landing.'], ['المقعدة، الفخذ الأمامي، السمانة، والأوتار بتخزّن الطاقة وترجّعها.', 'Glutes, quads and calves, with the tendons storing and returning energy.']],
      hard: ['لحظة النزول. الحمل ممكن يوصل لأضعاف وزن الجسم في جزء من الثانية.', 'The landing. The load can reach several times body weight in a fraction of a second.'],
      body: [
        [['النزول الآمن', 'Safe landing'], ['انزل على المشط ثم القدم كلها، والحوض والركبة يتثنوا مع بعض، والركب فوق الأصابع. دخول الركب للداخل في النزول مرتبط بإصابات الرباط الصليبي.', 'Land on the forefoot then the whole foot, bend the hips and knees together, and keep knees over toes. Knees caving in on landing is linked to ACL injuries.']],
        [['الترتيب', 'Progression'], ['اتعلم النزول الأول، ثم النط للأعلى، ثم النط على رجل واحدة. انزل من الصندوق مشي ليس نط.', 'Learn to land first, then jump higher, then jump on one leg. Step down from the box instead of jumping down.']]
      ],
      cues: [['انزل بهدوء ومن غير صوت عالي.', 'Land softly and quietly.'], ['الركب فوق الأصابع.', 'Knees over toes.'], ['الحوض يرجع للخلف وأنت نازل.', 'Sit the hips back as you land.'], ['اثبت ثانيتين بعد النزول.', 'Hold the landing for two seconds.']],
      mistakes: [
        [['نزول برجل مفرودة', 'Stiff-legged landing'], ['الصدمة تذهب على المفاصل بدل العضلات.', 'The impact goes to the joints instead of the muscles.']],
        [['الركب تدخل للداخل', 'Knees caving in'], ['خطر أكبر على الرباط الصليبي.', 'Higher risk to the ACL.']],
        [['الوزن على الكعب', 'Landing on the heels'], ['الصدمة تطلع للركبة والظهر.', 'The impact travels to the knees and back.']]
      ],
      tweaks: [
        ['knee', ['ألم في وتر الرضفة: قلّل عدد النطات، واشتغل انقباض ثابت (حائط أو جهاز رجل)، وصناديق واطية.', 'Patellar tendon pain: fewer jumps, isometric holds (wall sit or leg extension) and low boxes.']],
        ['ankle', ['التواء قديم في الكاحل: تمارين اتزان على رجل واحدة قبل النط.', 'Previous ankle sprain: single-leg balance work before jumping.']]
      ],
      ex: ['ex_box_jump', 'ad_broad_jump', 'ex_goblet_squat', 'ex_calf_raise']
    },
    {
      id: 'throw', g: 'moves', fig: 'throw', joints: ['shoulder', 'back', 'hip'],
      t: ['الرمي واللف', 'Throwing and rotation'],
      s: ['القوة تطلع من الرجلين، وتعدّي بالحوض والجذع، وتخرج من الذراع. سلسلة واحدة.', 'Force starts in the legs, passes through the hips and trunk, and leaves through the arm. One chain.'],
      work: [['الرجلين والحوض يبدأوا، الجذع يلف، الكتف والكوع والرسغ آخر حلقة.', 'The legs and hips start, the trunk rotates, and the shoulder, elbow and wrist are the last links.'], ['المقعدة، عضلات البطن الجانبية (Obliques)، اللاتس، الكتف، وعضلات الكفّة المدورة (Rotator cuff) تفرمل الذراع في الآخر.', 'Glutes, obliques, lats and shoulders, with the rotator cuff braking the arm at the end.']],
      hard: ['آخر الرمية، عندما عضلات الكتف يجب أن تفرمل الذراع بسرعة.', 'The follow-through, when the shoulder muscles must brake the arm quickly.'],
      body: [
        [['الترتيب', 'Sequencing'], ['كل جزء يبدأ بعد الذي قبله بلحظة: الحوض، ثم الصدر، ثم الذراع. لو الترتيب اتلخبط، القوة تقل والكتف يحمل أكثر.', 'Each segment starts just after the one before: hips, then chest, then arm. If the order breaks, force drops and the shoulder takes more load.']],
        [['منين ييجي اللف؟', 'Where rotation comes from'], ['أسفل الظهر حركته في اللف قليلة. اللف يجب أن ييجي من الحوض ومن نصف الظهر العلوي.', 'The lower back has little rotation. Rotation should come from the hips and the upper back.']]
      ],
      cues: [['ابدأ من رجليك والحوض.', 'Start from your legs and hips.'], ['الحوض يلف قبل الكتف.', 'Hips turn before the shoulders.'], ['الذراع آخر شيء تتحرك.', 'The arm moves last.'], ['كمّل الحركة واهدى في الآخر.', 'Follow through and decelerate.']],
      mistakes: [
        [['الرمي بالذراع فقط', 'Throwing with the arm only'], ['ضغط على الكتف والكوع.', 'Stresses the shoulder and elbow.']],
        [['اللف من أسفل الظهر', 'Twisting from the lower back'], ['ضغط على فقرات أسفل الظهر.', 'Stresses the lower spine.']]
      ],
      tweaks: [
        ['shoulder', ['ألم في الكتف: رمي كرة طبية من الصدر، وقلّل الرمي فوق الرأس، وقوّي عضلات الكفّة.', 'Shoulder pain: chest throws with a medicine ball, less overhead throwing, and rotator cuff strengthening.']],
        ['back', ['ألم في الظهر: ابدأ بتمارين ضد اللف (Pallof) قبل تمارين اللف.', 'Back pain: start with anti-rotation (Pallof) before rotation exercises.']]
      ],
      ex: ['ad_medicine_ball_rotational_throw', 'ad_medicine_ball_scoop_toss', 'ex_medicine_ball_slam', 'wg_pallof_press']
    },
    {
      id: 'core', g: 'moves', fig: 'core', joints: ['back'],
      t: ['الجذع (الكور)', 'Core'],
      s: ['أهم شغل للجذع أنه يمنع الحركة الزيادة وينقل القوة بين الرجلين والدراعين، ليس الكرانش فقط.', 'The core\'s main job is to resist unwanted movement and transfer force between legs and arms, not only to crunch.'],
      work: [['العمود الفقري ثابت والحوض محايد، والجذع يقاوم حمل يحاول يحرّكه.', 'The spine stays still and the pelvis neutral while the trunk resists a load trying to move it.'], ['البطن المستقيمة، البطن الجانبية، العضلة العميقة (Transversus)، عضلات الظهر، والمقعدة.', 'Rectus abdominis, obliques, transversus abdominis, back extensors and glutes.']],
      hard: ['آخر الوقت أو العدات، عندما التعب يخلّي الوسط يقع أو يلف.', 'The end of the set, when fatigue lets the hips sag or twist.'],
      body: [
        [['أربع أنواع', 'Four types'], ['ضد التقوس للخلف (بلانك، ديد بج). ضد الميل لجنب (سايد بلانك، شيل شنطة بيد واحدة). ضد اللف (Pallof، يرد دوج). وحركات ثني ولف بكمية معقولة.', 'Anti-extension (plank, dead bug). Anti-lateral flexion (side plank, one-arm carry). Anti-rotation (Pallof press, bird dog). Plus flexion and rotation in sensible amounts.']],
        [['الشد والتنفس', 'Bracing and breathing'], ['شُدّ بطنك من كل ناحية كأن حد سيزقك. في الأوزان الثقيلة ممكن تحبس نفسك لحظة في أصعب جزء. الذي عنده ضغط عالي يسأل طبيبه الأول.', 'Brace all around as if someone is about to push you. With heavy loads you may hold your breath briefly through the hardest part. Anyone with high blood pressure should ask their doctor first.']]
      ],
      cues: [['ضلوعك للأسفل والحوض محايد.', 'Ribs down, pelvis neutral.'], ['شُدّ بطنك كأن حد سيزقك.', 'Brace as if someone is about to push you.'], ['تنفّس وأنت شادد.', 'Keep breathing while braced.'], ['الجودة قبل الوقت.', 'Quality before time.']],
      mistakes: [
        [['الوسط يقع في البلانك', 'Hips sagging in a plank'], ['ضغط على أسفل الظهر.', 'Loads the lower back.']],
        [['حبس النفس طوال الوقت', 'Holding your breath throughout'], ['الضغط يعلى دون داعي.', 'Raises blood pressure unnecessarily.']]
      ],
      tweaks: [
        ['back', ['ألم في الظهر: كرل أب معدّل، وسايد بلانك، وبيرد دوج بثبات وقت قصير وتكرار أكثر.', 'Back pain: modified curl-up, side plank and bird dog with short holds and more repetitions.']]
      ],
      ex: ['ex_plank', 'ex_side_plank', 'ex_dead_bug', 'ex_bird_dog', 'wg_pallof_press']
    }
  ]
};

/* ===== توسيع المرحلة 19: منحنيات + تكنيك + مفاصل ===== */
BIOMECH.groups = [
  BIOMECH.groups[0],
  { id: 'joints', t: ['المفاصل', 'Joints'], d: ['٦ مفاصل أساسية: تتحرك كيف، المدى الطبيعي، العضلات الشغالة، وإزاي تحميها.', '6 key joints: how they move, normal range, the muscles at work and how to protect them.'] },
  BIOMECH.groups[1],
  { id: 'curves', t: ['منحنيات وتحميل', 'Curves and loading'], d: ['لماذا التمرين يصبح أصعب في نقطة معينة: منحنى الطول والقوة، العزم، ونوع المقاومة.', 'Why an exercise is hardest at one point: length-tension, torque and resistance type.'] },
  { id: 'form', t: ['تكنيك وأوضاع', 'Form and positions'], d: ['٣ أوضاع بتفرق بين تمرين آمن وتمرين مجهد: الكتف، الركبة، والظهر.', '3 positions that separate a safe lift from a stressful one: shoulder, knee and back.'] }
];
BIOMECH.topics.push(
  { id: 'lt', g: 'curves', fig: 'lt', joints: ['elbow', 'knee'],
    t: ['منحنى الطول والقوة', 'Length-tension curve'],
    s: ['العضلة تصبح أقوى عند طول معيّن، وبتضعف لو قصرت أو طالت جدًا.', 'A muscle is strongest at one length and weaker when too short or too long.'],
    body: [
      [['إيه الذي يحدث داخل العضلة', 'What happens inside the muscle'], ['القوة تأتي من تلامس خيوط الأكتين والميوسين. عند الطول المتوسط التلامس يصبح أكبر ما يمكن فالقوة النشطة تصبح في القمة. لو العضلة قصرت جدًا الخيوط بتتداخل، ولو طالت جدًا التلامس يقل، وفي الحالتين القوة النشطة تقل.', 'Force comes from actin and myosin overlap. At a mid length the overlap is greatest, so active force peaks. When the muscle is very short the filaments crowd; when very long the overlap drops; either way active force falls.']],
      [['القوة السلبية', 'Passive tension'], ['عندما العضلة تتمدد أكثر، النسيج الضام يشد (القوة السلبية) وبيضيف قوة. لذلك المجموع (الخط المتقطع) يكون عالي في الطول الكبير رغم إن القوة النشطة تقل.', 'As the muscle stretches, connective tissue tightens (passive tension) and adds force. That is why the total (dashed line) stays high at long lengths even as active force drops.']],
      [['في التمرين', 'In training'], ['تمارين مثل الكيرل المائل والرومانيان بتحمّل العضلة وهي مشدودة، والكيرل بالكابل يحمّلها وهي مقبوضة. الاثنين مفيدين، والأفضل تغطي الطولين ليس واحد فقط. العضلة التي تعدّي على مفصلين (مثل الهامسترينج) ممكن تقصر جدًا لو الاثنين اتحركوا مع بعض.', 'Incline curls and Romanian deadlifts load the muscle stretched; cable curls load it shortened. Both help, so cover both ends rather than one. A two-joint muscle (like the hamstrings) can run out of length when both joints move together.']]
    ],
    cues: [['لا تقتصر على نصف المدى طوال الوقت', 'Do not live in half range all the time'], ['اتحكم في الجزء المشدود من الحركة', 'Control the stretched part of the rep'], ['غيّر تمرينك بين مشدود ومقبوض', 'Rotate stretched and shortened variations']],
    ex: ['ex_single_leg_rdl', 'ex_skull_crusher', 'wg_chest_supported_row'] },
  { id: 'torque', g: 'curves', fig: 'torque', joints: ['elbow', 'knee', 'hip'],
    t: ['العزم والزاوية ونقطة الالتصاق', 'Torque, angle and the sticking point'],
    s: ['صعوبة التمرين = حمل المفصل مقابل قدرته في الزاوية هذه.', 'Difficulty = joint load versus its capacity at that angle.'],
    body: [
      [['الفكرة', 'The idea'], ['حمل المفصل (العزم) = الوزن × المسافة الأفقية بينه وبين المفصل. وقدرة المفصل نفسها تتغير حسب الزاوية لأن طول العضلة وذراع عزمها بيتغيروا. النقطة التي يكون فيها الحمل أعلى من القدرة بنسبة هي نقطة الالتصاق.', 'Joint load (torque) = weight × the horizontal distance to the joint. The joint capacity changes with angle because muscle length and moment arm change. The point where load is highest relative to capacity is the sticking point.']],
      [['مثال: كيرل بالدمبل', 'Example: dumbbell curl'], ['الحمل يصل لأقصاه عندما الساعد يكون أفقي (حوالي ٩٠°) لأن الدمبل بعيد جدًا عن الكوع. قبل وبعد النقطة هذه الحمل يقل رغم إن الوزن ثابت.', 'The load peaks when the forearm is horizontal (about 90°) because the dumbbell is farthest from the elbow. Before and after that point the load drops even though the weight is the same.']],
      [['كيف تستفيد', 'How to use it'], ['وقّف ثانية عند أصعب نقطة، أو استخدم كابل أو شريط مطاطي يغطي الأجزاء السهلة، أو غيّر وضع الجسم لكي تقرّب الوزن من المفصل. السكوات والبنش ليهم نقطة التصاق قريبة من أسفل-منتصف المدى.', 'Pause at the hardest point, add a cable or band to cover the easy parts, or change body position to bring the weight closer to the joint. Squat and bench have a sticking region around the lower-middle of the range.']]
    ],
    cues: [['اعرف أصعب نقطة في تمرينك', 'Know the hardest point of your lift'], ['قرّب الوزن من المفصل لو عايزه أخف', 'Bring the weight closer to the joint to make it lighter'], ['ثبّت الوزن في أصعب نقطة قبل أن تزوّده', 'Own the hardest point before adding load']],
    ex: ['ex_triceps_pushdown', 'wg_overhead_press', 'wg_cable_lateral_raise'] },
  { id: 'resist', g: 'curves', fig: 'resist', joints: [],
    t: ['منحنى المقاومة: دمبل وكابل وشريط مطاطي وجهاز', 'Resistance profile: dumbbell, cable, band, machine'],
    s: ['كل أداة بتحمّل المدى بطريقة مختلفة.', 'Each tool loads the range of motion differently.'],
    body: [
      [['الأوزان الحرة', 'Free weights'], ['الجاذبية دائمًا للأسفل، فالصعوبة تتبع المسافة الأفقية: تصبح في القمة في نصف المدى تقريبًا (مثل الكيرل واللاتيرال ريز) وتقل في الآخر.', 'Gravity always pulls down, so difficulty follows the horizontal distance: peak around mid-range (as in curls and lateral raises) and lower at the end.']],
      [['الكابل والشريط المطاطي', 'Cable and bands'], ['الكابل مقاومته ثابتة تقريبًا في الحبل، فبيحمّل الأجزاء الذي الدمبل يسيبها. الشريط المطاطي يزيد كلما اتمدد فبيبقى أصعب في آخر الحركة.', 'A cable keeps near-constant tension in the line, so it loads parts a dumbbell leaves easy. A band gets harder as it stretches, so the end of the rep is hardest.']],
      [['الأجهزة', 'Machines'], ['جهاز الكام (الترس غير الدائري) يحاول يطابق قدرتك في كل زاوية، لكن النتيجة تعتمد على تصميم الجهاز وطول جسمك.', 'A cam machine tries to match your strength curve at each angle, but the result depends on the machine design and your body size.']],
      [['إيه الأفضل؟', 'Which is best?'], ['لا يوجد أداة أفضل من الباقي. الأذكى أنك تجمع: دمبل للأساس وكابل أو شريط مطاطي لتغطية الأجزاء الضعيفة.', 'No tool is best. The smart move is to combine them: dumbbells as the base, cable or bands to cover weak parts.']]
    ],
    cues: [['اختار الأداة حسب الجزء الذي تريد تحمّله', 'Pick the tool by the part of the range you want loaded'], ['بدّل الأدوات بين الحصص', 'Rotate tools between sessions']],
    ex: ['wg_cable_lateral_raise', 'wg_banded_monster_walk', 'wg_pallof_press'] },

  { id: 'rhythm', g: 'form', fig: 'rhythm', joints: ['shoulder', 'back'],
    t: ['إيقاع الكتف ولوح الكتف', 'Shoulder rhythm and the shoulder blade'],
    s: ['رفع الذراع فوق الرأس شغل مشترك بين مفصل الكتف ولوح الكتف.', 'Raising the arm overhead is shared work between the shoulder joint and the shoulder blade.'],
    work: [['مفصل الكتف، لوح الكتف، الصدر العلوي', 'Shoulder joint, shoulder blade, upper back'], ['الدالية، الكفة المدورة، المسننة الأمامية، الترابيس', 'Deltoid, rotator cuff, serratus anterior, trapezius']],
    hard: ['عندما الذراع يعدّي مستوى الكتف، وإذا لم يدُر لوح الكتف للأعلى.', 'Once the arm passes shoulder level, if the blade does not rotate upward.'],
    body: [
      [['القاعدة', 'The rule'], ['كل ٣ درجات رفع تقريبًا: درجتين من مفصل الكتف ودرجة من لوح الكتف (٢ : ١). أي رفع كامل ١٨٠° = حوالي ١٢٠° مفصل + ٦٠° لوح.', 'For every 3 degrees of lift about 2 come from the shoulder joint and 1 from the blade (2:1). A full 180° lift is about 120° joint + 60° blade.']],
      [['لماذا هذا مهم', 'Why it matters'], ['لو اللوح تحرّك بدري جدًا أو متأخر، المساحة تحت الأكروميون بتضيق وهذا يلبس الأوتار. ضغط الأكتاف فوق الرأس محتاج أيضًا صدر علوي مفرود.', 'If the blade moves too early or too late the space under the acromion narrows and tendons get irritated. Overhead pressing also needs an extended upper back.']]
    ],
    cues: [['اصعد بالذراع واللوح مع بعض', 'Lift with arm and blade together'], ['لا تكتف كتفك للأعلى ناحية ودنك', 'Do not shrug toward your ears'], ['افرد صدرك العلوي قبل الضغط', 'Open the upper back before pressing']],
    mistakes: [[['رفع الكتف لدودة الأذن', 'Shrugging toward the ears'], ['يقلل شغل المسننة ويضغط الرقبة والترابيس العلوي.', 'Reduces serratus work and loads the neck and upper traps.']], [['ظهر مقوّس في الضغط', 'Arched back in pressing'], ['بيعوّض نقص مرونة الصدر العلوي ويحمّل أسفل الظهر.', 'Compensates for a stiff upper back and loads the lower back.']]],
    tweaks: [['shoulder', ['لو الرفع فوق الرأس بيوجّع، جرّب الضغط المائل (لاندماين) أو قبضة محايدة.', 'If overhead lifting hurts try a landmine press or a neutral grip.']]],
    ex: ['wg_overhead_press', 'wg_scapular_push_up', 'wg_cable_lateral_raise'] },
  { id: 'valgus', g: 'form', fig: 'valgus', joints: ['knee', 'hip', 'ankle'],
    t: ['الركبة الداخلة (فالجس)', 'Knee valgus (knees caving in)'],
    s: ['الركبة تنزل ناحية الداخل وأنت تنزل أو تقفز.', 'The knee drifts inward as you squat or land.'],
    work: [['الركبة، الحوض، الكاحل، القدم', 'Knee, hip, ankle, foot'], ['الألوية الوسطى والكبرى، الجزء الداخلي للفخذ، عضلات القدم', 'Gluteus medius and maximus, adductors, foot muscles']],
    hard: ['في نزول السكوات وعند الهبوط من نطة، عندما التعب يزيد.', 'In the bottom of a squat and on landing, especially when fatigued.'],
    body: [
      [['إيه الذي يسبّبها', 'What causes it'], ['ضعف عضلات الحوض الجانبية والدوران الخارجي، محدودية ثني الكاحل للأعلى، وقدم مسطحة. وغالبًا الاثنين مع بعض.', 'Weak lateral hip and external rotators, limited ankle dorsiflexion, and a collapsed foot arch. Often several together.']],
      [['لماذا تهتم', 'Why care'], ['الركبة الداخلة مع حمل أو هبوط تزيد الضغط على الرباط الصليبي الأمامي وعلى مفصل الرضفة. قليلًا ميل داخلي طبيعي، المشكلة في الانهيار الواضح.', 'Inward knee collapse under load or landing raises stress on the ACL and the kneecap joint. A little inward drift is normal; marked collapse is the problem.']],
      [['كيف تصلحها', 'How to fix it'], ['قوّي الألوية بشريط مطاطي صغير، وحسّن مرونة الكاحل، وقول لنفسك "ادفع الأرض للجنب". ابدأ بوزن خفيف وراقب نفسك من الأمام.', 'Strengthen glutes with mini bands, improve ankle mobility and think "spread the floor". Start light and watch yourself from the front.']]
    ],
    cues: [['الركبة فوق الصباع الثاني', 'Knee over the second toe'], ['ادفع الأرض بالجنب', 'Spread the floor'], ['القدم كلها على الأرض', 'Keep the whole foot planted']],
    mistakes: [[['شريط مطاطي صغير يشد الركبة', 'Letting a band pull the knees in'], ['قاوم الشريط المطاطي لا تسيبه يشدك.', 'Resist the band, do not let it pull you in.']]],
    tweaks: [['knee', ['لو ألم أمام الركبة، قلل العمق والوزن وقوّي الألوية الأول.', 'If the front of the knee hurts, reduce depth and load and build the glutes first.']]],
    ex: ['wg_banded_monster_walk', 'wg_clamshell', 'wg_heel_elevated_goblet_squat'] },
  { id: 'spine', g: 'form', fig: 'spine', joints: ['back', 'hip'],
    t: ['العمود الفقري تحت الحمل', 'The spine under load'],
    s: ['اجعل انحناءات ظهرك الطبيعية وأنت شايل وزن ثقيل.', 'Keep your natural spinal curves when lifting heavy.'],
    work: [['الظهر والحوض', 'Back and hips'], ['عضلات الجذع الجانبية والعميقة، الظهر الطويلة، الألوية', 'Deep and lateral trunk muscles, back extensors, glutes']],
    hard: ['في الديدلفت والسكوات الثقيل وآخر التكرارات.', 'In heavy deadlifts and squats and the last reps.'],
    body: [
      [['إيه المقصود بالوضع المحايد', 'What neutral means'], ['ليس خط مستقيم، هذه الانحناءات الطبيعية: الرقبة والقطنية للداخل والصدر للخارج. المقصود تحافظ عليها وأنت تحت الحمل بدل ما تتحول لتقوّس أو تدوير كبير.', 'Not a straight line: natural curves, neck and lower back inward, upper back outward. The aim is to keep them under load instead of collapsing into big rounding or arching.']],
      [['قليلًا حركة عادي', 'A little motion is normal'], ['العمود الفقري ليس هشًّا، وتحرك بسيط طبيعي. الخطر في التدوير الكبير تحت وزن ثقيل أو مع تعب شديد، خصوصًا لو متكرر.', 'The spine is not fragile and small motion is normal. The risk is large rounding under heavy load or severe fatigue, especially when repeated.']],
      [['الثبات', 'Bracing'], ['خذ نفس لبطنك، شد بطنك من كل الجوانب، وحرّك من الحوض ليس من الظهر.', 'Breathe into your belly, tighten the trunk all around and move from the hips, not the back.']]
    ],
    cues: [['صدرك للأعلى وضلوعك للأسفل', 'Chest up, ribs down'], ['تحرّك من الحوض', 'Move from the hips'], ['وقف التكرار لو الظهر بدأ يدوّر', 'Stop the set when the back starts to round']],
    mistakes: [[['تدوير أسفل الظهر في أول السحب', 'Rounding the lower back off the floor'], ['يزيد الحمل على الفقرات والأربطة. خفّف الوزن وركّز على الحوض.', 'Raises load on discs and ligaments. Reduce load and focus on the hips.']]],
    tweaks: [['back', ['لو عندك ألم ظهر، ابدأ بأوزان خفيفة ومدى أصغر وكلّم الأخصائي لو استمر.', 'With back pain start with lighter loads and a smaller range and see a specialist if it persists.']]],
    ex: ['ex_side_plank', 'ex_superman', 'wg_hanging_knee_raise'] },

  { id: 'j_knee', g: 'joints', fig: 'j_knee', joints: ['knee'],
    t: ['الركبة', 'Knee'], s: ['مفصلة: ثني وفرد، وشوية لف وهي مثنية.', 'A hinge: flexion and extension, plus a little rotation when bent.'],
    work: [['الركبة والرضفة', 'Knee and kneecap'], ['الفخذ الأمامي (رباعية)، الهامسترينج، السمانة', 'Quadriceps, hamstrings, calf']],
    hard: ['في أسفل السكوات والهبوط من نطة.', 'In the bottom of a squat and landing from a jump.'],
    body: [
      [['المدى الطبيعي', 'Normal range'], ['فرد كامل ٠° وثني حوالي ١٣٥°. وعندما الركبة تتثنى يصبح فيه لف بسيط بين الفخذ والساق.', 'Full extension 0° to flexion of about 135°. When bent, a little rotation is available between thigh and shin.']],
      [['الثبات', 'Stability'], ['الأربطة (الصليبي الأمامي والخلفي والجانبيين) والغضاريف تثبّت، والعضلات تحميها. عضلات الفخذ الأمامية والخلفية والألوية كلها بتشارك.', 'Ligaments (ACL, PCL, collaterals) and menisci stabilise, and muscles protect them. Quads, hamstrings and glutes all share the job.']],
      [['كيف تحميها', 'Protecting it'], ['ركبتك فوق قدمك، القدم كلها على الأرض، وتقدّم تدريجي في الوزن والمدى.', 'Keep the knee tracking over the foot, the foot planted and progress load and depth gradually.']]
    ],
    cues: [['ركبتك في اتجاه صوابعك', 'Knees in line with toes'], ['انزل بتحكم وطلّع بقوة', 'Lower under control, drive up with power']],
    ex: ['wg_sissy_squat', 'ex_walking_lunge', 'ex_step_up'] },
  { id: 'j_hip', g: 'joints', fig: 'j_hip', joints: ['hip'],
    t: ['الحوض', 'Hip'], s: ['مفصل كروي: يتحرك في كل الاتجاهات ويشيل جسمك.', 'A ball-and-socket: moves in every direction and carries your body.'],
    work: [['الحوض', 'Hip'], ['الألوية، الفخذ الخلفي والداخلي، ثانيات الحوض', 'Glutes, hamstrings, adductors, hip flexors']],
    hard: ['في أسفل السكوات وعند رفع الرجل عالي.', 'At the bottom of a squat and lifting the leg high.'],
    body: [
      [['المدى', 'Range'], ['ثني حوالي ١٢٠° وفرد حوالي ٢٠°، وفتح للجنب حوالي ٤٥° وتقريب حوالي ٣٠° (تقريبية). عمق السكوات يتحدد غالبًا بشكل عظمة الحوض الشخصي.', 'Flexion about 120°, extension about 20°, abduction about 45° and adduction about 30° (approximate). Squat depth is often set by your own hip bone shape.']],
      [['في التمرين', 'In training'], ['الحوض هو محرّك الديدلفت والسكوات والجري. ضعف الألوية يجعل الركبة والظهر يعوّضوا.', 'The hip drives deadlifts, squats and running. Weak glutes make the knee and the back compensate.']]
    ],
    cues: [['ابدأ الحركة بالحوض', 'Start the move with the hips'], ['وسّع وقفتك لو الحوض بيضيق', 'Widen your stance if the hips feel pinched']],
    ex: ['ex_single_leg_rdl', 'wg_side_lying_hip_abduction', 'wg_banded_monster_walk'] },
  { id: 'j_back', g: 'joints', fig: 'j_back', joints: ['back'],
    t: ['الظهر', 'Back'], s: ['الحركة موزعة على فقرات كثير، وعضلات الجذع بتثبّتها.', 'Motion is shared across many vertebrae and trunk muscles stabilise it.'],
    work: [['الفقرات القطنية والصدرية والرقبة', 'Lumbar, thoracic and neck vertebrae'], ['الظهر الطويلة، البطن، المربعة القطنية', 'Back extensors, abdominals, quadratus lumborum']],
    hard: ['في الديدلفت والتجديف المنحني.', 'In deadlifts and bent-over rows.'],
    body: [
      [['المدى', 'Range'], ['القطنية: ثني حوالي ٦٠° وفرد حوالي ٢٥°. الصدرية بتدور أكثر من القطنية، والرقبة أكثر المناطق حركة.', 'Lumbar: flexion about 60°, extension about 25°. The upper back rotates more than the lower back and the neck is the most mobile region.']],
      [['الدور', 'The role'], ['أسفل الظهر دوره الأساسي الثبات، والحركة الكبيرة المفروض تيجي من الحوض والصدر. شوف "العمود الفقري تحت الحمل".', 'The lower back mainly stabilises; big motion should come from the hips and upper back. See "The spine under load".']]
    ],
    cues: [['ثبّت الوسط وحرّك الحوض والصدر', 'Brace the middle, move the hips and upper back']],
    ex: ['ex_superman', 'ex_side_plank', 'wg_pallof_press'] },
  { id: 'j_shoulder', g: 'joints', fig: 'j_shoulder', joints: ['shoulder'],
    t: ['الكتف', 'Shoulder'], s: ['أكثر مفصل حركة وأقل ثبات، فمحتاج عضلات تثبيت قوية.', 'The most mobile and least stable joint, so it needs strong stabilisers.'],
    work: [['مفصل الكتف ولوح الكتف', 'Shoulder joint and blade'], ['الكفة المدورة، الدالية، الصدر، الظهر العلوي', 'Rotator cuff, deltoid, chest, upper back']],
    hard: ['عند الرفع فوق الرأس وفي أسفل الضغط.', 'Overhead and at the bottom of pressing.'],
    body: [
      [['المدى', 'Range'], ['رفع للأمام أو للجنب حتى ١٨٠° (مع لوح الكتف)، فرد للخلف حوالي ٥٠°، ودوران داخلي وخارجي.', 'Raising forward or sideways up to 180° (with the blade), extension about 50° and inward and outward rotation.']],
      [['كيف تحميه', 'Protecting it'], ['قوّي الكفة المدورة ولوح الكتف، وازن السحب والدفع (سحب = دفع تقريبًا)، وتجنب الألم الحاد فوق الرأس.', 'Strengthen the cuff and blade muscles, balance pulling and pushing, and avoid sharp pain overhead.']]
    ],
    cues: [['لوح الكتف للأسفل وورا', 'Blades down and back'], ['اسحب بقدر ما تدفع', 'Pull as much as you push']],
    ex: ['wg_scapular_push_up', 'wg_chest_supported_row', 'wg_cable_lateral_raise'] },
  { id: 'j_ankle', g: 'joints', fig: 'j_ankle', joints: ['ankle'],
    t: ['الكاحل', 'Ankle'], s: ['مدى بسيط لكن عمق السكوات والجري بيتحددوا بيه.', 'A small range, but squat depth and running depend on it.'],
    work: [['الكاحل والقدم', 'Ankle and foot'], ['السمانة، وتر أخيل، العضلة الظنبوبية', 'Calf, Achilles tendon, tibialis anterior']],
    hard: ['في أسفل السكوات وعند الدفع في الجري.', 'At the bottom of a squat and the push-off in running.'],
    body: [
      [['المدى', 'Range'], ['ثني ظهري (القدم للأعلى) حوالي ٢٠° وثني أخمصي (الأصابع للأسفل) حوالي ٥٠°.', 'Dorsiflexion (toes up) about 20° and plantarflexion (toes down) about 50°.']],
      [['لماذا مهم', 'Why it matters'], ['لو الثني الظهري قليل، الكعب يطلع أو الركبة بتنهار للداخل أو الظهر يتقوس لكي تنزل. شد السمانة وعمل ثني للركبة أمام يحسّن.', 'With limited dorsiflexion the heels lift, knees cave or the back rounds to reach depth. Calf stretching and knee-over-toe drills help.']]
    ],
    cues: [['اضغط الأرض بالكعب والصوابع', 'Press the floor with heel and toes']],
    ex: ['ex_standing_calf_raise_machine', 'wg_heel_elevated_goblet_squat'] },
  { id: 'j_elbow', g: 'joints', fig: 'j_elbow', joints: ['elbow'],
    t: ['الكوع والرسغ', 'Elbow and wrist'], s: ['مفصلة بحركة واحدة، والساعد يلف (كب وبسط الكف).', 'A one-plane hinge, and the forearm rotates (palm up and down).'],
    work: [['الكوع والساعد', 'Elbow and forearm'], ['البايسبس، البراكياليس، الترايسبس، عضلات الساعد', 'Biceps, brachialis, triceps, forearm muscles']],
    hard: ['في الكيرل عند ٩٠° وفي ضغط الترايسبس في أول النزول.', 'In curls at 90° and at the start of the lowering phase in triceps work.'],
    body: [
      [['المدى', 'Range'], ['ثني حوالي ١٤٥° وفرد كامل. الساعد يلف الكف للأعلى أو للأسفل حوالي ٨٠-٩٠° لكل اتجاه.', 'Flexion about 145° and full extension. The forearm turns the palm up or down about 80-90° each way.']],
      [['كيف تحميه', 'Protecting it'], ['لا تقفل الكوع بقوة تحت وزن، وزوّد الحمل بالتدريج لأن أوتار الكوع بتحب التدرج.', 'Do not slam the elbow into lockout under load and increase load gradually; elbow tendons like gradual progression.']]
    ],
    cues: [['الكوع ثابت جنب الجسم في الكيرل', 'Keep the elbow still at your side in curls']],
    ex: ['ex_triceps_pushdown', 'ex_skull_crusher', 'wg_wrist_curl'] }
);
