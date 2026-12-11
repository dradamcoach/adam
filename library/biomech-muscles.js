/*
 * ADAM — بيوميكانيك العضلات (مكمّل لـ library/biomech.js)
 * كل عضلة: m = نمط اسمها الإنجليزي في شاشة التشريح (مثل MINFO هناك)،
 * joints = المفاصل التي تعبرها، two = هل هي عضلة مفصلين أم لا،
 * act = عملها في التمرين، plane = المستوى، long = متى تكون ممدودة إلى أقصاها،
 * bias = كيف تركّز عليها، exL = تمارين تحمّلها وهي ممدودة، exS = وهي منقبضة،
 * topic = صفحة الحركة المرتبطة في مكتبة البيوميكانيك.
 * كل نص [عربي, إنجليزي].
 */
export const BIOMECH_MUSCLES = [
  /* ---------------- الصدر والكتف ---------------- */
  {
    id: 'pec_major', m: 'pectoralis major|part of pectoralis', g: 'upper', joints: ['shoulder'], two: false, topic: 'hpush',
    t: ['الصدر (البكتورال الكبيرة)', 'Pectoralis major'],
    act: ['تقرّب الذراع نحو الصدر وتدوّره للداخل. الجزء العلوي يرفع الذراع للأمام، والجزء السفلي يُنزله من أعلى إلى الأسفل.', 'Brings the arm across the chest and rotates it inward. The upper part lifts the arm forward; the lower part pulls it down from overhead.'],
    plane: ['مستوى اللف (التقريب الأفقي) والمستوى الأمامي الخلفي.', 'Transverse plane (horizontal adduction) and sagittal plane.'],
    long: ['عندما يكون الذراع مفتوحًا جانبًا ومنخفضًا خلف مستوى الجسم: أسفل حركة الفلاي أو البنش.', 'With the arm out to the side and behind the body: the bottom of a fly or bench press.'],
    bias: [
      ['البنش المائل بزاوية ٣٠–٤٥ درجة يزيد عمل الجزء العلوي (الترقوي).', 'A 30–45 degree incline increases work for the upper (clavicular) part.'],
      ['الديبس والبنش المقلوب يركّزان على الجزء السفلي.', 'Dips and decline pressing emphasise the lower part.'],
      ['استخدم المدى الكامل في الأسفل بتحكّم، فهذا الوضع الممدود أكثر ما يبني العضلة.', 'Use the full range at the bottom with control; that stretched position builds the muscle well.']
    ],
    exL: ['ex_dumbbell_flyes', 'ex_barbell_bench_press', 'ex_pushup'], exS: ['ex_cable_crossover', 'ek_butterfly_machine']
  },
  {
    id: 'serratus', m: 'serratus anterior', g: 'upper', joints: ['shoulder'], two: false, topic: 'vpush',
    t: ['السيراتس (المنشارية الأمامية)', 'Serratus anterior'],
    act: ['تدفع لوح الكتف للأمام حول الضلوع وتدوّره للأعلى وأنت ترفع ذراعك، وتمنع لوح الكتف من البروز للخلف.', 'Pushes the shoulder blade forward around the ribs and rotates it upward as you raise your arm. Keeps the shoulder blade from winging.'],
    plane: ['حركة لوح الكتف على القفص الصدري.', 'Shoulder blade movement on the rib cage.'],
    long: ['عندما يكون لوح الكتف مسحوبًا للخلف ومضمومًا.', 'When the shoulder blade is pulled back and squeezed.'],
    bias: [
      ['في تمرين الضغط أكمل الحركة بدفعة إضافية في نهايتها (Push-up plus).', 'Finish a push-up with an extra push at the top (push-up plus).'],
      ['في الضغط فوق الرأس اترك لوح الكتف يدور للأعلى مع الذراع، ولا تثبّته.', 'In overhead pressing, let the shoulder blade rotate up with the arm; do not pin it.']
    ],
    exL: ['ad_serratus_wall_slide'], exS: ['wg_scapular_push_up', 'ad_supine_serratus_punch']
  },
  {
    id: 'deltoid', m: 'deltoid', g: 'upper', joints: ['shoulder'], two: false, topic: 'vpush',
    t: ['الكتف (الدالية)', 'Deltoid'],
    act: ['ثلاثة أجزاء: الأمامي يرفع الذراع للأمام، والجانبي يرفعه جانبًا، والخلفي يعيده للخلف.', 'Three parts: the front lifts the arm forward, the side lifts it out to the side, and the rear pulls it back.'],
    plane: ['المستويات الثلاثة حسب الجزء.', 'All three planes, depending on the part.'],
    long: ['الجانبي: الذراع منخفض أمام الجسم أو خلفه. الخلفي: الذراع عابر أمام الصدر. الأمامي: الذراع خلف الجسم.', 'Side part: arm down across or behind the body. Rear: arm across the chest. Front: arm behind the body.'],
    bias: [
      ['الرفرفة الجانبية أريح للكتف عندما يكون الذراع أمام الجسم بنحو ٣٠ درجة (مستوى لوح الكتف).', 'Lateral raises are friendlier to the shoulder with the arm about 30 degrees in front of the body (scapular plane).'],
      ['مع الدمبل تكون الرفرفة أسهل في الأسفل وأصعب في الأعلى، أما الكابل فيعطي شدًّا من بداية الحركة.', 'With a dumbbell the raise is easy at the bottom and hard at the top. A cable keeps tension from the start.'],
      ['الجزء الأمامي يعمل كثيرًا في البنش والضغط، لذا يحتاج غالبًا إلى عمل إضافي أقل من الجانبي والخلفي.', 'The front part already works hard in pressing, so it usually needs less extra work than the side and rear parts.']
    ],
    exL: ['wg_cable_lateral_raise'], exS: ['ex_lateral_raise', 'ex_rear_delt_fly', 'ex_face_pull', 'wg_overhead_press']
  },
  {
    id: 'rotator_cuff', m: 'supraspinatus|infraspinatus|teres minor|subscapularis', g: 'upper', joints: ['shoulder'], two: false, topic: 'throw',
    t: ['عضلات الكفّة المدورة', 'Rotator cuff'],
    act: ['أربع عضلات صغيرة تثبّت رأس عظم العضد في منتصف المفصل. فوق الشوكة تبدأ رفع الذراع، وتحت الشوكة والمدوّرة الصغيرة تدوّران الذراع للخارج، وتحت لوح الكتف تدوّره للداخل.', 'Four small muscles that keep the head of the upper-arm bone centred in the joint. Supraspinatus starts lifting the arm, infraspinatus and teres minor rotate it outward, and subscapularis rotates it inward.'],
    plane: ['مستوى اللف أساسًا (تدوير الذراع للخارج وللداخل).', 'Mainly the transverse plane (outward and inward rotation).'],
    long: ['عضلات التدوير للخارج تتمدّد عندما يدور الذراع للداخل، والعكس.', 'The outward rotators stretch when the arm rotates inward, and vice versa.'],
    bias: [
      ['أوزان خفيفة وتكرارات أكثر وحركة بطيئة متحكَّم فيها.', 'Light loads, higher reps and slow, controlled movement.'],
      ['مهمة جدًا لمن يرمي أو يمارس رياضات فوق الرأس، لأنها تكبح الذراع في نهاية الرمية.', 'Very important for throwing and overhead sports, because they brake the arm at the end of the throw.']
    ],
    exL: [], exS: ['ex_band_external_rotation', 'ad_side_lying_external_rotation', 'ek_internal_cable_rotation']
  },
  {
    id: 'lats', m: 'latissimus|teres major', g: 'upper', joints: ['shoulder', 'back'], two: false, topic: 'vpull',
    t: ['اللاتس (الظهرية العريضة)', 'Latissimus dorsi'],
    act: ['تُنزل الذراع من أعلى إلى الأسفل وإلى جانب الجسم، وتعيده للخلف، وتدوّره للداخل. وهي متصلة بلفافة الظهر، فتساعد في ثبات الجذع.', 'Pulls the arm down from overhead and to the side, draws it back, and rotates it inward. Connected to the back fascia, it also helps stabilise the trunk.'],
    plane: ['المستوى الأمامي الخلفي والجانبي.', 'Sagittal and frontal planes.'],
    long: ['عندما يكون الذراع مرفوعًا فوق الرأس إلى أقصاه، مثل بداية العقلة أو البول أوفر.', 'With the arm fully overhead, as at the start of a pull-up or a pullover.'],
    bias: [
      ['فكّر أنك تُنزل الكوع نحو وسطك، لا أنك تسحب بيدك.', 'Think of driving the elbow towards your hip rather than pulling with your hand.'],
      ['السحب بذراع ممدود (Straight-arm pulldown) يشغّلها دون البايسبس.', 'A straight-arm pulldown works it without the biceps.'],
      ['استخدم المدى الكامل في الأعلى في العقلة واللات.', 'Use the full stretch at the top of pull-ups and pulldowns.']
    ],
    exL: ['ex_pullup', 'ex_lat_pulldown', 'ek_dumbbell_bent_arm_pullover'], exS: ['ex_one_arm_dumbbell_row', 'ek_straight_arm_push_down']
  },
  {
    id: 'trapezius', m: 'trapezius', g: 'upper', joints: ['shoulder', 'back'], two: false, topic: 'hpull',
    t: ['الترابيس (شبه المنحرفة)', 'Trapezius'],
    act: ['الجزء العلوي يرفع الكتف للأعلى، والأوسط يضم لوح الكتف للخلف، والسفلي يُنزله للأسفل. والأجزاء الثلاثة معًا تدوّر لوح الكتف للأعلى وأنت ترفع ذراعك.', 'The upper part lifts the shoulder, the middle squeezes the shoulder blades back, and the lower part pulls them down. Together they rotate the shoulder blade upward as you raise your arm.'],
    plane: ['حركة لوح الكتف في كل الاتجاهات.', 'Shoulder blade movement in every direction.'],
    long: ['العلوي: الكتف منخفض والرأس مائل إلى الجهة الأخرى. الأوسط: لوح الكتف للأمام.', 'Upper part: shoulder down and head tilted away. Middle part: shoulder blade forward.'],
    bias: [
      ['الشراجز للجزء العلوي. الرو بكوع مفتوح والـ Face pull للأوسط. الرفع على شكل Y وأنت مستلقٍ على بطنك للسفلي.', 'Shrugs for the upper part. Wide-elbow rows and face pulls for the middle. Prone Y raises for the lower part.'],
      ['كثير من الناس يحتاجون إلى تمرين السفلي والأوسط أكثر من العلوي لتحسين وضع الكتف.', 'Many people need more lower and middle trapezius work than upper for shoulder posture.']
    ],
    exL: ['wg_chest_supported_row'], exS: ['ex_shrugs', 'ex_face_pull', 'ex_band_pull_apart']
  },
  {
    id: 'rhomboid', m: 'rhomboid', g: 'upper', joints: ['shoulder'], two: false, topic: 'hpull',
    t: ['الرومبويد (المعينية)', 'Rhomboids'],
    act: ['تضم لوح الكتف نحو العمود الفقري وتدوّره للأسفل.', 'Pulls the shoulder blade towards the spine and rotates it downward.'],
    plane: ['حركة لوح الكتف للخلف وللأمام.', 'Shoulder blade movement back and forward.'],
    long: ['عندما يندفع لوح الكتف للأمام، مثل نهاية تمرين الضغط أو بداية الرو.', 'When the shoulder blade moves forward, as at the top of a push-up or the start of a row.'],
    bias: [['ابدأ أي رو بضم لوح الكتف قبل أن ينثني الكوع.', 'Start every row by squeezing the shoulder blade before the elbow bends.']],
    exL: ['wg_chest_supported_row'], exS: ['ex_seated_cable_row', 'ex_band_pull_apart']
  },

  /* ---------------- الذراع ---------------- */
  {
    id: 'biceps', m: 'biceps brachii', g: 'arm', joints: ['shoulder', 'elbow'], two: true, topic: 'vpull',
    t: ['البايسبس (ذات الرأسين العضدية)', 'Biceps brachii'],
    act: ['تثني الكوع، وتدير الكف للأعلى (Supination)، وتساعد في رفع الذراع للأمام. عضلة مفصلين: الكتف والكوع.', 'Bends the elbow, turns the palm up (supination), and helps lift the arm forward. A two-joint muscle: shoulder and elbow.'],
    plane: ['المستوى الأمامي الخلفي.', 'Sagittal plane.'],
    long: ['عندما يكون الكوع ممدودًا والذراع خلف الجسم، مثل تمرين البايسبس على بنش مائل.', 'With the elbow straight and the arm behind the body, as in an incline curl.'],
    bias: [
      ['الكف للأعلى يشغّل البايسبس أكثر، والكف نحو الجسم (هامر) يحوّل العمل إلى البراكياليس والساعد.', 'Palms up works the biceps most. Palms facing in (hammer) shifts work to the brachialis and forearm.'],
      ['الذراع خلف الجسم يمطّ الرأس الطويلة. الذراع أمام الجسم يقصّرها.', 'Arm behind the body stretches the long head; arm in front of the body shortens it.']
    ],
    exL: ['ek_incline_biceps_curl_with_dumbbell'], exS: ['ex_concentration_curl', 'ex_preacher_curl']
  },
  {
    id: 'brachialis', m: '^brachialis|brachioradialis', g: 'arm', joints: ['elbow'], two: false, topic: 'vpull',
    t: ['البراكياليس والساعد العضدي', 'Brachialis and brachioradialis'],
    act: ['البراكياليس يثني الكوع في أي وضع للكف، والبراكيوراديالس أقوى عندما يكون الكف نحو الجسم.', 'The brachialis bends the elbow whatever the forearm position. The brachioradialis is strongest with the palm facing in.'],
    plane: ['المستوى الأمامي الخلفي.', 'Sagittal plane.'],
    long: ['عندما يكون الكوع ممدودًا تمامًا.', 'With the elbow fully straight.'],
    bias: [['الهامر والمسكة المقلوبة (الكف للأسفل) يقلّلان عمل البايسبس ويزيدان عملهما.', 'Hammer and reverse-grip (palm down) curls reduce biceps work and increase theirs.']],
    exL: [], exS: ['ex_hammer_curl', 'ek_hammer_curls_with_rope_and_cable']
  },
  {
    id: 'triceps', m: 'triceps brachii|anconeus', g: 'arm', joints: ['shoulder', 'elbow'], two: true, topic: 'hpush',
    t: ['الترايسبس (ثلاثية الرؤوس)', 'Triceps brachii'],
    act: ['تمدّ الكوع. والرأس الطويلة تعيد الذراع للخلف أيضًا، فهي تعبر مفصلين، أما الرأسان الآخران فيعبران الكوع فقط.', 'Straightens the elbow. The long head also draws the arm back, so it crosses two joints; the other two heads cross the elbow only.'],
    plane: ['المستوى الأمامي الخلفي.', 'Sagittal plane.'],
    long: ['الرأس الطويلة: الذراع فوق الرأس والكوع مثنيّ تمامًا.', 'Long head: arm overhead with the elbow fully bent.'],
    bias: [
      ['تمارين المدّ فوق الرأس تمطّ الرأس الطويلة وتحمّلها أكثر.', 'Overhead extensions stretch and load the long head more.'],
      ['البوش داون والكوع بجانب الجسم يشغّل الرأسين الآخرين جيدًا.', 'Pushdowns with the elbow at your side work the other two heads well.']
    ],
    exL: ['ex_overhead_triceps_extension', 'ex_skull_crusher'], exS: ['ex_triceps_pushdown']
  },
  {
    id: 'forearm_flex', m: 'flexor carpi|palmaris longus|flexor digitorum superficialis|flexor digitorum profundus|flexor pollicis longus|pronator', g: 'arm', joints: ['elbow'], two: false, topic: 'hinge',
    t: ['عضلات ثني الرسغ والأصابع', 'Wrist and finger flexors'],
    act: ['تثني الرسغ والأصابع وتُحكم القبضة، ومنشؤها من الناحية الداخلية للكوع.', 'Flex the wrist and fingers and create grip. They start from the inner side of the elbow.'],
    plane: ['المستوى الأمامي الخلفي للرسغ.', 'Sagittal plane at the wrist.'],
    long: ['عندما يكون الرسغ والأصابع ممدودة للخلف.', 'With the wrist and fingers bent back.'],
    bias: [['المشي بالأوزان الثقيلة (Farmer carry) والديدلفت والعقلة تقوّي القبضة، وألم الناحية الداخلية للكوع غالبًا ما ينتج عن الحمل الزائد عليها.', 'Heavy carries, deadlifts and pull-ups build grip. Pain on the inner elbow is often from overload here.']],
    exL: [], exS: ['wg_wrist_curl']
  },
  {
    id: 'forearm_ext', m: 'extensor carpi|extensor digitorum(?! longus| brevis)|extensor indicis|extensor digiti minimi|supinator', g: 'arm', joints: ['elbow'], two: false, topic: 'hinge',
    t: ['عضلات مدّ الرسغ والأصابع', 'Wrist and finger extensors'],
    act: ['تمدّ الرسغ للخلف وتثبّته وأنت تقبض يدك، ومنشؤها من الناحية الخارجية للكوع.', 'Bend the wrist back and hold it steady while you grip. They start from the outer side of the elbow.'],
    plane: ['المستوى الأمامي الخلفي للرسغ.', 'Sagittal plane at the wrist.'],
    long: ['عندما يكون الرسغ مثنيًّا للأمام والأصابع مقبوضة.', 'With the wrist bent forward and the fingers closed.'],
    bias: [['في ألم الناحية الخارجية للكوع (كوع التنس)، يساعد الانقباض الثابت والإنزال البطيء، بإشراف الأخصائي.', 'For outer elbow pain (tennis elbow), isometrics and slow lowering help, under a specialist\'s guidance.']],
    exL: ['ad_eccentric_wrist_extension'], exS: ['wg_wrist_extension', 'ad_isometric_wrist_extension']
  },

  /* ---------------- الجذع ---------------- */
  {
    id: 'rectus_abd', m: 'rectus abdominis', g: 'trunk', joints: ['back'], two: false, topic: 'core',
    t: ['البطن المستقيمة', 'Rectus abdominis'],
    act: ['تثني الجذع للأمام، وتمنع الظهر من التقوّس للخلف، وتميل بالحوض للخلف.', 'Bends the trunk forward, stops the lower back arching, and tilts the pelvis back.'],
    plane: ['المستوى الأمامي الخلفي.', 'Sagittal plane.'],
    long: ['عندما يكون الجسم ممدودًا والظهر مقوّسًا، مثل أبعد نقطة في حركة العجلة (Ab wheel).', 'With the body stretched long and the back arched, as at the far point of an ab-wheel rollout.'],
    bias: [
      ['الرول آوت والديد بج يشغّلانها وهي تقاوم التقوّس، وهذا دورها الأهم.', 'Rollouts and dead bugs work it resisting extension, which is its most important job.'],
      ['يُؤدّى الكرانش بتحكّم وبمدى مريح.', 'Do crunches with control and a comfortable range.']
    ],
    exL: ['ex_ab_wheel_rollout'], exS: ['ex_crunch', 'ek_seated_ab_crunch_with_cable', 'ex_dead_bug']
  },
  {
    id: 'obliques', m: 'external oblique|internal oblique', g: 'trunk', joints: ['back'], two: false, topic: 'core',
    t: ['البطن الجانبية', 'Obliques'],
    act: ['تدير الجذع وتميله جانبًا، والأهم أنها تقاوم الدوران والميل. الخارجية تديره إلى الجهة المعاكسة لها، والداخلية إلى جهتها نفسها.', 'Rotate and side-bend the trunk, and most importantly resist rotation and side bending. The external oblique turns you to the opposite side, the internal to the same side.'],
    plane: ['مستوى اللف والمستوى الجانبي.', 'Transverse and frontal planes.'],
    long: ['عندما يكون الجذع مُدارًا أو مائلًا إلى الجهة الأخرى.', 'With the trunk turned or bent to the opposite side.'],
    bias: [['ابدأ بتمارين مقاومة الدوران (Pallof والسايد بلانك) ثم أضف تمارين الدوران مثل الوود تشوب.', 'Start with anti-rotation (Pallof press, side plank), then add rotation such as woodchops.']],
    exL: [], exS: ['wg_pallof_press', 'ex_side_plank', 'ex_cable_woodchopper']
  },
  {
    id: 'tva', m: 'transvers.*abdom|transversus abdominis|diaphragm', g: 'trunk', joints: ['back'], two: false, topic: 'core',
    t: ['العضلة العميقة والحجاب الحاجز', 'Transversus abdominis and diaphragm'],
    act: ['لا تحرّك أي مفصل، بل ترفع الضغط داخل البطن وتشدّ حول الوسط مثل الحزام، وهذا يثبّت العمود الفقري تحت الحمل.', 'They do not move a joint. They raise pressure inside the abdomen and tighten around the waist like a belt, which stabilises the spine under load.'],
    plane: ['ثبات دون حركة.', 'Stability without movement.'],
    long: ['—', '—'],
    bias: [['خذ نفسًا عميقًا إلى البطن والجنبين والظهر (٣٦٠ درجة) ثم شدّ الجذع قبل أي رفعة ثقيلة.', 'Take a deep breath into the belly, sides and back (360 degrees), then brace before any heavy lift.']],
    exL: [], exS: ['ex_dead_bug', 'ex_plank', 'ex_bird_dog']
  },
  {
    id: 'erectors', m: 'iliocostalis|longissimus|spinalis|semispinalis|multifidus|erector', g: 'trunk', joints: ['back'], two: false, topic: 'hinge',
    t: ['عضلات الظهر الطولية', 'Erector spinae'],
    act: ['تمدّ الظهر وتمنعه من التقوّس للأمام تحت الحمل، وفي أغلب الرفعات تعمل ثابتةً دون حركة.', 'Extend the spine and stop it rounding under load. In most lifts they work isometrically rather than moving.'],
    plane: ['المستوى الأمامي الخلفي.', 'Sagittal plane.'],
    long: ['عندما يكون الظهر مثنيًّا للأمام.', 'With the spine bent forward.'],
    bias: [['الديدلفت والرومانيان يقوّيانها وهي ثابتة، والباك إكستنشن والسوبرمان يشغّلانها وهي تتحرك.', 'Deadlifts and Romanian deadlifts strengthen them isometrically. Back extensions and supermans work them through movement.']],
    exL: ['ek_hyperextensions'], exS: ['ex_superman', 'ex_bird_dog']
  },
  {
    id: 'neck', m: 'sternocleidomastoid|splenius|scalenus|longus colli|longus capitis|levator scapulae', g: 'trunk', joints: ['back'], two: false, topic: 'core',
    t: ['عضلات الرقبة', 'Neck muscles'],
    act: ['تحرّك الرأس للأمام وللخلف وللجانبين وتديره، وتثبّته أثناء الجري والاحتكاك والصدمات.', 'Move the head forward, back and sideways and turn it, and hold it steady during running, contact and impacts.'],
    plane: ['المستويات الثلاثة.', 'All three planes.'],
    long: ['عكس اتجاه عمل كل عضلة.', 'Opposite to each muscle\'s direction of pull.'],
    bias: [['الانقباض الثابت في كل الاتجاهات بداية آمنة، وهو مهم للرياضات التي فيها احتكاك.', 'Isometric holds in every direction are a safe start and matter for contact sports.']],
    exL: [], exS: ['ek_static_neck_flexion_and_extension', 'ek_static_neck_side_flexion', 'ad_deep_neck_flexor_head_lift']
  },

  /* ---------------- الحوض والرجل ---------------- */
  {
    id: 'glute_max', m: 'gluteus maximus', g: 'lower', joints: ['hip'], two: false, topic: 'hinge',
    t: ['الألوية الكبرى', 'Gluteus maximus'],
    act: ['تمدّ الحوض (تعيد الفخذ للخلف)، وتدير الفخذ للخارج، وأليافها العلوية تبعده جانبًا.', 'Extends the hip (drives the thigh back), rotates the thigh outward, and its upper fibres move it out to the side.'],
    plane: ['المستوى الأمامي الخلفي أساسًا.', 'Mainly the sagittal plane.'],
    long: ['عندما يكون الحوض مثنيًّا بعمق: أسفل السكوات العميق، والرومانيان، واللانچ بخطوة طويلة.', 'With the hip deeply bent: the bottom of a deep squat, a Romanian deadlift, or a long-stride lunge.'],
    bias: [
      ['أصعب نقطة في الهيب ثراست في الأعلى (العضلة منقبضة)، والسكوات والسبليت سكوات أصعب في الأسفل (العضلة ممدودة). وكلاهما مفيد.', 'The hip thrust is hardest at the top (shortened). Squats and split squats are hardest at the bottom (lengthened). Both are useful.'],
      ['الميل الخفيف للأمام في السبليت سكوات يزيد عملها.', 'A slight forward lean in split squats increases its work.']
    ],
    exL: ['ex_bulgarian_split_squat', 'ex_romanian_deadlift', 'ex_barbell_back_squat'], exS: ['ex_hip_thrust', 'ex_glute_bridge']
  },
  {
    id: 'glute_med', m: 'gluteus medius|gluteus minimus|tensor fasciae latae', g: 'lower', joints: ['hip'], two: false, topic: 'run',
    t: ['الألوية الجانبية (الوسطى والصغرى)', 'Gluteus medius and minimus'],
    act: ['تبعد الفخذ جانبًا، والأهم أنها تُبقي الحوض مستويًا وأنت واقف على رجل واحدة، في المشي والجري وصعود الدرج.', 'Move the thigh out to the side and, more importantly, hold the pelvis level when you stand on one leg: walking, running and stairs.'],
    plane: ['المستوى الجانبي.', 'Frontal plane.'],
    long: ['عندما يعبر الفخذ نحو الرجل الأخرى.', 'With the thigh crossed towards the other leg.'],
    bias: [
      ['تمرين الرفع الجانبي وأنت مستلقٍ على جنبك يشغّلها جيدًا، وتمارين الرجل الواحدة تدرّبها على عملها الحقيقي.', 'Side-lying hip abduction works it well; single-leg exercises train its real job.'],
      ['يظهر ضعفها في هبوط الحوض جانبًا وانهيار الركبة للداخل.', 'Weakness shows as the hip dropping and the knee caving in.']
    ],
    exL: [], exS: ['wg_side_lying_hip_abduction', 'wg_banded_monster_walk', 'ek_thigh_abductor', 'ex_side_plank']
  },
  {
    id: 'deep_rot', m: 'piriformis|gemellus|obturator|quadratus femoris', g: 'lower', joints: ['hip'], two: false, topic: 'squat',
    t: ['عضلات اللف العميقة للحوض', 'Deep hip rotators'],
    act: ['تدير الفخذ للخارج وتثبّت رأس عظم الفخذ في الحوض.', 'Rotate the thigh outward and keep the head of the thigh bone seated in the hip.'],
    plane: ['مستوى اللف.', 'Transverse plane.'],
    long: ['عندما يكون الفخذ مُدارًا للداخل.', 'With the thigh rotated inward.'],
    bias: [['الكلامشيل وتمارين الاتزان على رجل واحدة.', 'Clamshells and single-leg balance work.']],
    exL: [], exS: ['wg_clamshell']
  },
  {
    id: 'iliopsoas', m: 'psoas major|iliacus', g: 'lower', joints: ['hip', 'back'], two: true, topic: 'run',
    t: ['عضلة ثني الحوض (الإليوبسواس)', 'Iliopsoas'],
    act: ['أقوى عضلة ترفع الفخذ للأمام، والبسواس متصل بفقرات أسفل الظهر فيؤثر في وضعه.', 'The strongest muscle for lifting the thigh forward; the psoas attaches to the lower spine and affects its position.'],
    plane: ['المستوى الأمامي الخلفي.', 'Sagittal plane.'],
    long: ['عندما يكون الحوض ممدودًا للخلف، مثل الرجل الخلفية في اللانچ.', 'With the hip extended behind you, as with the back leg in a lunge.'],
    bias: [['مهمة جدًا للجري والسرعة (رفع الركبة). والجلوس الطويل يجعلها مشدودة، لذا فإن إطالتها تريح كثيرًا من الناس.', 'Very important for running and sprinting (knee drive). Long sitting keeps it short, so stretching it helps many people.']],
    exL: ['ex_hip_flexor_stretch'], exS: ['wg_hanging_knee_raise', 'ad_supine_banded_psoas_march']
  },
  {
    id: 'rectus_fem', m: 'rectus femoris', g: 'lower', joints: ['hip', 'knee'], two: true, topic: 'squat',
    t: ['الفخذ الأمامي المستقيمة', 'Rectus femoris'],
    act: ['الجزء الوحيد من الفخذ الأمامي الذي يعبر مفصلين: يمدّ الركبة ويثني الحوض.', 'The only quadriceps part that crosses two joints: it straightens the knee and bends the hip.'],
    plane: ['المستوى الأمامي الخلفي.', 'Sagittal plane.'],
    long: ['عندما يكون الحوض ممدودًا للخلف والركبة مثنية، مثل الرجل الخلفية في البلغاري.', 'With the hip extended and the knee bent, as with the back leg in a Bulgarian split squat.'],
    bias: [['في السكوات لا يتغير طولها كثيرًا لأن المفصلين ينثنيان معًا، أما جهاز الرجل الأمامي والسيسي سكوات فيشغّلانها أكثر.', 'In the squat its length barely changes because both joints bend together. Leg extensions and sissy squats work it more.']],
    exL: ['wg_sissy_squat'], exS: ['ex_leg_extension']
  },
  {
    id: 'vasti', m: 'vastus', g: 'lower', joints: ['knee'], two: false, topic: 'squat',
    t: ['الفخذ الأمامي (الواسعات)', 'Vasti (quadriceps)'],
    act: ['ثلاث عضلات تمدّ الركبة فقط، وتؤدي أكبر عملها في السكوات واللانچ والصعود والنزول.', 'Three muscles that only straighten the knee. They do most of the work in squats, lunges, climbing and landing.'],
    plane: ['المستوى الأمامي الخلفي.', 'Sagittal plane.'],
    long: ['عندما تكون الركبة مثنية بعمق: أسفل السكوات العميق.', 'With the knee deeply bent: the bottom of a deep squat.'],
    bias: [
      ['الجذع المعتدل وتقدّم الركبة أمام الأصابع يزيدان عملها.', 'An upright trunk and knees travelling past the toes increase their work.'],
      ['السبانش سكوات (انقباض ثابت) يُستخدم في ألم وتر الرضفة بإشراف أخصائي.', 'The Spanish squat (isometric) is used for patellar tendon pain under a specialist\'s guidance.']
    ],
    exL: ['ex_barbell_back_squat', 'ex_bulgarian_split_squat', 'ex_front_squat'], exS: ['ex_leg_extension', 'ad_spanish_squat']
  },
  {
    id: 'hamstrings', m: 'biceps femoris|semitendinosus|semimembranosus', g: 'lower', joints: ['hip', 'knee'], two: true, topic: 'hinge',
    t: ['الخلفية (الهامسترينج)', 'Hamstrings'],
    act: ['تمدّ الحوض (تعيد الفخذ للخلف) وتثني الركبة. وهي عضلات مفصلين، ما عدا الرأس القصيرة التي تعبر الركبة فقط.', 'Extend the hip (drive the thigh back) and bend the knee. Two-joint muscles, except the short head of biceps femoris, which crosses the knee only.'],
    plane: ['المستوى الأمامي الخلفي.', 'Sagittal plane.'],
    long: ['عندما يكون الحوض مثنيًّا والركبة ممدودة، مثل أسفل الرومانيان.', 'With the hip bent and the knee straight, as at the bottom of a Romanian deadlift.'],
    bias: [
      ['جهاز الخلفية جالسًا (الحوض مثني) يمطّها أكثر من الجهاز مستلقيًا، وهذا أفضل لبناء العضلة.', 'The seated leg curl (hip bent) stretches them more than the lying curl, which is better for building muscle.'],
      ['النوردك يقلل إصابات شد الخلفية في الرياضات التي فيها جري سريع.', 'Nordic curls reduce hamstring strain injuries in sprinting sports.']
    ],
    exL: ['ex_romanian_deadlift', 'ek_seated_leg_curl', 'ex_nordic_hamstring_curl'], exS: ['ek_lying_leg_curl_machine']
  },
  {
    id: 'adductors', m: 'adductor(?! hallucis| pollicis)|gracilis|pectineus', g: 'lower', joints: ['hip'], two: false, topic: 'squat',
    t: ['الضامّة (عضلات الفخذ الداخلية)', 'Adductors'],
    act: ['تقرّب الفخذ نحو الجسم. والضامّة الكبيرة (Magnus) تمدّ الحوض أيضًا وتعمل بقوة أسفل السكوات.', 'Bring the thigh in towards the body. The adductor magnus also extends the hip and works hard at the bottom of a squat.'],
    plane: ['المستوى الجانبي.', 'Frontal plane.'],
    long: ['عندما تكون الساقان مفتوحتين إلى أقصى حد، مثل وقفة السومو أو اللانچ الجانبي.', 'With the legs wide apart, as in a sumo stance or a lateral lunge.'],
    bias: [['الكوبنهاجن بلانك يقلل إصابات الحوض والضامّة في الكرة.', 'The Copenhagen plank reduces groin injuries in football.']],
    exL: ['ex_lateral_lunge', 'ek_pile_squat_with_dumbbell'], exS: ['ex_copenhagen_plank', 'ad_supine_adductor_ball_squeeze']
  },
  {
    id: 'gastroc', m: 'gastrocnemius|plantaris', g: 'lower', joints: ['knee', 'ankle'], two: true, topic: 'jump',
    t: ['السمانة الخارجية (الجاستروك)', 'Gastrocnemius'],
    act: ['تشد الكعب للأعلى (ترفعك على أصابعك) وتساعد في ثني الركبة، وتعمل أكثر والركبة ممدودة.', 'Pulls the heel up (raises you onto your toes) and helps bend the knee. Works most with the knee straight.'],
    plane: ['المستوى الأمامي الخلفي.', 'Sagittal plane.'],
    long: ['الركبة ممدودة والكعب أدنى من مستوى الأصابع، مثل أسفل تمرين السمانة على درجة سلّم.', 'Knee straight and heel below the toes, as at the bottom of a calf raise on a step.'],
    bias: [['أدِّ تمرين السمانة واقفًا على درجة سلّم، وانزل إلى أقصى مدى واثبت ثانية في الأسفل.', 'Do standing calf raises on a step, lower fully and pause for a second at the bottom.']],
    exL: ['ex_calf_raise', 'ek_donkey_calf_raises'], exS: ['ex_standing_calf_raise_machine']
  },
  {
    id: 'soleus', m: 'soleus', g: 'lower', joints: ['ankle'], two: false, topic: 'run',
    t: ['السمانة العميقة (السوليوس)', 'Soleus'],
    act: ['تشد الكعب للأعلى، وتعمل أكثر والركبة مثنية، وهي العضلة التي تتحمل أكبر حمل في الجري.', 'Pulls the heel up and works most with the knee bent. The muscle that takes the most load in running.'],
    plane: ['المستوى الأمامي الخلفي.', 'Sagittal plane.'],
    long: ['الركبة مثنية والكاحل مثني للأعلى.', 'Knee bent and ankle flexed upward.'],
    bias: [['تمرين السمانة جالسًا (الركبة مثنية) يركّز عليها، وهي مهمة جدًا للعدّائين ولوتر أكيليس.', 'Seated calf raises (knee bent) focus on it. Very important for runners and for the Achilles tendon.']],
    exL: ['ad_bent_knee_soleus_stretch'], exS: ['ek_seated_calf_raise_using_machine', 'ad_bent_knee_soleus_raise']
  },
  {
    id: 'tib_ant', m: 'tibialis anterior|extensor digitorum longus|extensor hallucis longus', g: 'lower', joints: ['ankle'], two: false, topic: 'run',
    t: ['عضلة القصبة الأمامية', 'Tibialis anterior'],
    act: ['ترفع مشط الرجل للأعلى، وتتحكم في نزول القدم بعد أن يلمس الكعب الأرض في المشي والجري.', 'Lifts the front of the foot and controls the foot as it lowers after the heel lands in walking and running.'],
    plane: ['المستوى الأمامي الخلفي.', 'Sagittal plane.'],
    long: ['عندما يكون المشط متجهًا للأسفل (مثل الوقوف على الأصابع).', 'With the foot pointed down, as when standing on your toes.'],
    bias: [['تمرين رفع المشط وظهرك على الحائط يقوّيها، ويساعد كثيرًا ممن يعانون ألم القصبة.', 'Tibialis raises with your back against a wall strengthen it and help many people with shin pain.']],
    exL: [], exS: ['ad_tibialis_raise']
  },
  {
    id: 'peroneals', m: 'fibularis|peroneus|tibialis posterior', g: 'lower', joints: ['ankle'], two: false, topic: 'jump',
    t: ['عضلات ثبات الكاحل (الشظوية والقصبة الخلفية)', 'Ankle stabilisers (peroneals and tibialis posterior)'],
    act: ['العضلات الشظوية تدير القدم للخارج وتحمي من التواء الكاحل، والقصبة الخلفية تديرها للداخل وتسند قوس القدم.', 'The peroneals turn the foot outward and protect against ankle sprains. Tibialis posterior turns it inward and supports the arch.'],
    plane: ['المستوى الجانبي للقدم.', 'Frontal plane at the foot.'],
    long: ['عكس اتجاه عمل كل عضلة.', 'Opposite to each muscle\'s direction of pull.'],
    bias: [['تمارين الاتزان على رجل واحدة وتدوير القدم للخارج بالشريط المطاطي، خصوصًا بعد التواء سابق.', 'Single-leg balance and banded eversion, especially after a previous sprain.']],
    exL: [], exS: ['ad_banded_ankle_eversion', 'ex_calf_raise']
  }
];

export const MUSCLE_GROUPS = [
  ['upper', 'الصدر والظهر والكتف', 'Chest, back and shoulders'],
  ['arm', 'الذراع والساعد', 'Arms and forearms'],
  ['trunk', 'الجذع والرقبة', 'Trunk and neck'],
  ['lower', 'الحوض والرجل', 'Hips and legs']
];
