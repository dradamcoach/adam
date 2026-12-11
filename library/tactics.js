/*
 * مكتبة الرياضة — الجمل الحركية والخطط التكتيكية
 * =================================================
 * جمل الرياضات القتالية، طرق اللعب والتشكيلات، الكرات الثابتة، وخطط السباقات.
 * كل عنصر: النوع، المستوى، الاسم، الوصف، متى تستخدمه، الخطوات بالترتيب، ونقاط تعليمية.
 * بيانات فقط — لا يوجد منطق هنا. التحقق: node tools/check-hub.js tactics library/tactics.js
 *
 * ترقيم اللكمات المستخدم في الملاكمة والكيك بوكسينج (للاعب الأرثوذكسي، اليد اليسرى في الأمام):
 * 1 = جاب (مستقيمة أمامية)، 2 = كروس (مستقيمة خلفية)، 3 = هوك أمامي، 4 = هوك خلفي،
 * 5 = أبركات أمامي، 6 = أبركات خلفي. بعض المدارس ترقّم بشكل مختلف — اتفق مع لاعبك.
 */

const p = (ar, en) => ({ ar, en });

/* T(id, sport, kind, level, [nameAr, nameEn], [descAr, descEn], [whenAr, whenEn], [[stepAr, stepEn], ...], [[cueAr, cueEn], ...]) */
function T(id, sport, kind, level, name, desc, when, steps, cues) {
  const o = {
    id: 'tc_' + id, sport, kind, level,
    name: p(name[0], name[1]),
    desc: p(desc[0], desc[1]),
    when: p(when[0], when[1]),
    steps: steps.map((s) => p(s[0], s[1]))
  };
  if (cues && cues.length) o.cues = cues.map((c) => p(c[0], c[1]));
  return o;
}

const ALL = [];

/* ───────────── ملاكمة ───────────── */
ALL.push(
  T('boxing_1_2', 'boxing', 'combination', 'beginner',
    ['جملة ١-٢ (جاب - كروس)', '1-2 (jab - cross)'],
    ['أساس كل الجمل: الجاب يقيس المسافة ويفتح الجارد، والكروس هي اللكمة القوية التي تُنهي بها الجملة.', 'The foundation of every combination: the jab measures distance and opens the guard, the cross is the power finish.'],
    ['من المسافة المتوسطة عندما يكون الخصم ثابتًا أو يتراجع للخلف في خط مستقيم.', 'From mid range when the opponent is static or backing up in a straight line.'],
    [
      ['من وقفة الحراسة، وجّه جابًا سريعًا نحو وجه الخصم مع خطوة صغيرة بالرجل الأمامية.', 'From guard, fire a quick jab at the face with a small step of the lead foot.'],
      ['أعِد الجاب على المسار نفسه وأنت تلف الرجل الخلفية والحوض للأمام.', 'Retract the jab on the same line while pivoting the rear foot and turning the hips.'],
      ['اضرب الكروس في خط مستقيم والذقن مختبئة خلف الكتف.', 'Throw the cross in a straight line with the chin tucked behind the shoulder.'],
      ['أعِد اليد الخلفية إلى الذقن فورًا واخرج من خط الهجوم بزاوية أو بخطوة للخلف.', 'Bring the rear hand straight back to the chin and exit the line with an angle or step back.']
    ],
    [['الجاب يعود أسرع مما ذهب.', 'The jab comes back faster than it goes out.'], ['اليد التي لا تضرب تبقى على الذقن.', 'The non-punching hand stays on the chin.']]),

  T('boxing_1_2_3', 'boxing', 'combination', 'beginner',
    ['جملة ١-٢-٣ (جاب - كروس - هوك أمامي)', '1-2-3 (jab - cross - lead hook)'],
    ['الكروس تنقل الوزن إلى الرجل الأمامية، فيخرج الهوك الأمامي بشكل طبيعي مع إعادة تحويل الوزن.', 'The cross loads weight onto the lead leg, so the lead hook flows naturally as the weight shifts back.'],
    ['عندما يرفع الخصم الجارد ليغلق المنتصف بعد الـ١-٢ ويترك جانب الرأس مفتوحًا.', 'When the opponent closes the middle after the 1-2 and leaves the side of the head open.'],
    [
      ['جاب لقياس المسافة.', 'Jab to measure distance.'],
      ['كروس كاملة بلف الحوض حتى يستقر الوزن على الرجل الأمامية.', 'Full cross, rotating the hips until the weight settles on the lead leg.'],
      ['لف الرجل الأمامية والحوض في الاتجاه المعاكس واضرب الهوك والكوع في مستوى القبضة.', 'Pivot the lead foot and hips back and throw the hook with the elbow level with the fist.'],
      ['أنهِ الجملة بخطوة إلى زاوية أو بـ"رول" تحت الرد المتوقع.', 'Finish by stepping to an angle or rolling under the expected return.']
    ],
    [['اجعل الهوك قصيرًا — الزاوية نحو ٩٠ درجة عند الكوع.', 'Keep the hook short, roughly 90 degrees at the elbow.']]),

  T('boxing_1_1_2', 'boxing', 'combination', 'beginner',
    ['جملة ١-١-٢ (جاب مزدوج - كروس)', '1-1-2 (double jab - cross)'],
    ['الجاب الأول يغلق المسافة أو يحجب رؤية الخصم، والثاني يثبّته، والكروس تصيبه وهو متجمّد.', 'The first jab closes distance or blinds, the second freezes him, and the cross lands while he is set.'],
    ['ضد خصم طويل أو يتراجع للخلف، أو عندما لا يصل الجاب الواحد.', 'Against a taller opponent or one who retreats, or when a single jab falls short.'],
    [
      ['جاب أول بخطوة للأمام لكسر المسافة.', 'First jab with a forward step to break distance.'],
      ['جاب ثانٍ دون أن تعيد اليد إلى آخرها (نصف رجوع).', 'Second jab from a half-retracted hand.'],
      ['كروس مستقيمة خلف الجاب الثاني مباشرة.', 'Cross straight behind the second jab.'],
      ['اخرج بزاوية أو أكمل بهوك أمامي إذا بقي الخصم مكشوفًا.', 'Exit on an angle or add a lead hook if he stays in range.']
    ],
    [['غيّر إيقاع الجابين — لا يلزم أن تكون السرعة نفسها.', 'Vary the rhythm of the two jabs — they need not be the same speed.']]),

  T('boxing_1_2_3_2', 'boxing', 'combination', 'intermediate',
    ['جملة ١-٢-٣-٢', '1-2-3-2'],
    ['جملة من أربع لكمات تتبادل فيها اليمنى واليسرى، والكروس الأخيرة تصيب الخصم بعد أن أغلق جانبه لصد الهوك.', 'A four-punch alternating combination; the last cross finds the middle after the opponent covers for the hook.'],
    ['عندما يكون الخصم محاصرًا على الحبال أو يصد بثبات دون أن يتحرك.', 'When the opponent is on the ropes or shells up without moving.'],
    [
      ['جاب - كروس لإجبار الخصم على التغطية.', 'Jab-cross to force him to cover.'],
      ['هوك أمامي على جانب الرأس أو الجارد.', 'Lead hook to the side of the head or the guard.'],
      ['كروس في المنتصف الذي انفتح عندما رفع كوعه لصد الهوك.', 'Cross through the gap opened when he lifted the elbow for the hook.'],
      ['اخرج بزاوية نحو جهة يده الأمامية.', 'Exit to the side of his lead hand.']
    ],
    [['كل لكمة تمهّد للتي بعدها — التوازن ثابت بين الرجلين.', 'Each punch sets up the next — keep balance centred between the feet.']]),

  T('boxing_body_head', 'boxing', 'combination', 'intermediate',
    ['جملة بطن - رأس (٢ للبطن - ٣ للرأس)', 'Body-head (2 to the body, 3 to the head)'],
    ['تنزل إلى البطن ليُنزل الخصم يده، ثم تصعد إلى الرأس عبر الفتحة التي تكوّنت.', 'Go downstairs to drag the guard down, then come upstairs through the gap.'],
    ['ضد خصم جارده عالٍ وثابت، أو في الجولات الأولى لبناء الإرهاق.', 'Against a high, tight guard, or in early rounds to build fatigue.'],
    [
      ['جاب للوجه لتغطية النزول.', 'Jab to the face to cover the level change.'],
      ['انزل بالركبتين (لا بالظهر) واضرب كروس للبطن.', 'Drop with the knees, not the waist, and throw the cross to the body.'],
      ['اصعد مع نقل الوزن واضرب هوك أمامي للرأس.', 'Rise with the weight transfer and throw a lead hook to the head.'],
      ['اخرج من الخط أو عُد إلى الجارد.', 'Exit the line or reset to guard.']
    ],
    [['أبقِ رأسك خارج خط الوسط وأنت تنزل.', 'Keep your head off the centre line while you drop.'], ['اضرب البطن تحت الكوع لا عليه.', 'Hit the body under the elbow, not into it.']]),

  T('boxing_double_hook', 'boxing', 'combination', 'intermediate',
    ['هوك مزدوج (بطن ثم رأس)', 'Double lead hook (body then head)'],
    ['هوكان باليد نفسها: الأول للكبد/الضلوع والثاني للرأس دون إعادة اليد.', 'Two hooks with the same hand: first to the liver/ribs, second to the head without resetting.'],
    ['من المسافة القريبة عندما يصد الخصم بكوعه عند البطن.', 'At close range when the opponent drops the elbow to protect the body.'],
    [
      ['أغلق المسافة بجاب أو خطوة.', 'Close distance with a jab or step.'],
      ['هوك أمامي للجانب/البطن مع ثني الركبتين.', 'Lead hook to the side/body while bending the knees.'],
      ['دون أن تعيد اليد، اصعد بالركبتين واضرب هوك للرأس.', 'Without resetting the hand, rise and throw the hook to the head.'],
      ['أكمل بكروس أو اخرج بـ"رول".', 'Follow with a cross or roll out.']
    ]),

  T('boxing_slip_counter', 'boxing', 'counter', 'intermediate',
    ['سليب (مراوغة بالرأس) وكاونتر', 'Slip and counter'],
    ['تحرّك رأسك خارج خط الجاب أو الكروس وترد فورًا والخصم مكشوف.', 'Move the head off the line of the jab or cross and counter while the opponent is exposed.'],
    ['ضد خصم يعتمد على الجاب أو يكرر اللكمة نفسها كثيرًا.', 'Against an opponent who relies on the jab or repeats the same punch.'],
    [
      ['اقرأ كتف الخصم الأمامي وهو يبدأ الجاب.', 'Read the lead shoulder as the jab starts.'],
      ['سليب إلى الخارج (نحو يده الأمامية) بلف بسيط في الجذع وثني الركبة.', 'Slip outside with a small trunk rotation and knee bend.'],
      ['وأنت مائل، رد بكروس فوق جابه أو للبطن.', 'From the slipped position, counter with a cross over his jab or to the body.'],
      ['عُد إلى الوقفة واخرج بزاوية.', 'Recover to stance and take an angle.']
    ],
    [['السليب صغير — بالقدر الكافي فقط ليمر رأسك من اللكمة.', 'Slip just enough for the punch to miss.'], ['العين على الخصم طوال الوقت.', 'Eyes on the opponent the whole time.']]),

  T('boxing_roll_under', 'boxing', 'counter', 'intermediate',
    ['رول (دوران تحت الهوك) وكاونتر', 'Roll under the hook and counter'],
    ['تنزل وتلف بجسمك على شكل حرف U تحت الهوك وترد بهوك من الجهة الأخرى.', 'Drop and move the head in a U-shape under the hook, then counter with a hook from the other side.'],
    ['عندما يضرب الخصم هوك واسعًا أو يُنهي جمله بهوك.', 'When the opponent throws wide hooks or finishes combinations with a hook.'],
    [
      ['لاحظ بداية الهوك من الكوع الذي يرتفع.', 'Spot the hook as the elbow lifts.'],
      ['انزل بالركبتين ولف الرأس تحت اللكمة من جهة إلى أخرى.', 'Bend the knees and move the head under the punch from one side to the other.'],
      ['اصعد في الجهة الأخرى والوزن محمّل.', 'Come up on the far side with weight loaded.'],
      ['رد بهوك أو أبركات من الجهة التي صعدت منها.', 'Counter with a hook or uppercut from the side you rise on.']
    ],
    [['لا تُحنِ رأسك للأمام — انزل بالركبتين.', 'Do not bow forward — drop with the legs.']]),

  T('boxing_check_hook', 'boxing', 'counter', 'advanced',
    ['تشيك هوك', 'Check hook'],
    ['هوك أمامي مع لف على الرجل الأمامية يجعل الخصم المندفع يمر في الفراغ ويتلقى الضربة.', 'A lead hook thrown while pivoting on the lead foot so the charging opponent runs past into it.'],
    ['ضد خصم يهاجم في خط مستقيم مندفعًا بجسمه للأمام.', 'Against an opponent who rushes forward in a straight line.'],
    [
      ['انتظر الخصم حتى يدخل المسافة ووزنه للأمام.', 'Wait for him to enter range with his weight forward.'],
      ['اضرب هوك أمامي قصيرًا في لحظة دخوله نفسها.', 'Throw a short lead hook as he steps in.'],
      ['لف على مقدمة القدم الأمامية بينما تدور الرجل الخلفية نحو ٩٠ درجة.', 'Pivot on the ball of the lead foot, swinging the rear foot about 90 degrees.'],
      ['أصبحت على جانبه — أكمل أو اخرج.', 'You are now at his side — follow up or exit.']
    ],
    [['اللف يكون مع اللكمة لا بعدها.', 'The pivot happens with the punch, not after.']]),

  T('boxing_pull_counter', 'boxing', 'counter', 'advanced',
    ['بول كاونتر (سحب الرأس ورد)', 'Pull counter'],
    ['تسحب الوزن والرأس إلى الرجل الخلفية فيقع الجاب قصيرًا، ثم تعود بكروس فورًا.', 'Shift weight onto the back leg so the jab falls short, then snap back with a cross.'],
    ['ضد خصم يكثر من الجاب ويترك يده ممدودة أو يعيدها ببطء.', 'Against a busy jabber who leaves the jab out or retracts slowly.'],
    [
      ['ابقَ على حافة مدى جاب الخصم.', 'Stay at the edge of his jab range.'],
      ['مع الجاب، اسحب الجذع والوزن للخلف فوق الرجل الخلفية دون تحريك القدمين.', 'As the jab comes, lean the trunk and weight back over the rear leg without moving the feet.'],
      ['التقط الجاب بيدك الخلفية أو اتركه يقع قصيرًا.', 'Catch the jab with the rear hand or let it fall short.'],
      ['انقل الوزن للأمام واضرب كروس مباشرة فوق ذراعه.', 'Shift forward and throw the cross over his arm.']
    ],
    [['أبقِ الذقن مختبئة وأنت تميل للخلف.', 'Keep the chin tucked while leaning back.']]),

  T('boxing_parry_counter', 'boxing', 'counter', 'beginner',
    ['صد بالكف (باري) وجاب مضاد', 'Parry and counter jab'],
    ['تحوّل الجاب بكفك الخلفية إلى الخارج وترد بجاب أو ١-٢ ويده ما زالت ممدودة.', 'Deflect the jab with the rear palm and reply with a jab or 1-2 while his arm is extended.'],
    ['أول دفاع يتعلمه المبتدئون، ضد الجاب المستقيم.', 'A first defence to teach beginners against straight jabs.'],
    [
      ['الكف الخلفية أمام الذقن ومفتوحة قليلًا.', 'Rear palm open slightly in front of the chin.'],
      ['حرّك الكف إلى الخارج حركة قصيرة عندما يصل الجاب.', 'Push the jab aside with a short palm movement as it arrives.'],
      ['رد بجاب أو ١-٢ فورًا.', 'Answer immediately with a jab or 1-2.'],
      ['عُد إلى الحراسة.', 'Return to guard.']
    ],
    [['لا تمد يدك للأمام بحثًا عن اللكمة.', 'Do not reach out to find the punch.']]),

  T('boxing_high_guard', 'boxing', 'defense', 'beginner',
    ['الجارد العالي (شل دفاعي)', 'High guard shell'],
    ['القبضتان على الجبهة/الصدغ والكوعان ملتصقان بالضلوع، تمتص اللكمات وتبحث عن فرصة للرد.', 'Gloves at the forehead/temples and elbows glued to the ribs to absorb punches while looking for a counter.'],
    ['تحت ضغط لكمات متتالية، أو وأنت محاصر حتى تجد مخرجًا.', 'Under a flurry, or when trapped until you find an exit.'],
    [
      ['ارفع القبضتين حتى الجبهة والكوعان يغلقان الجانبين.', 'Raise both gloves to the forehead with elbows covering the sides.'],
      ['اخفض الذقن وانظر من بين القبضتين.', 'Tuck the chin and look between the gloves.'],
      ['امتص اللكمات بحركة جذع بسيطة، لا تقف ثابتًا مثل الحائط.', 'Absorb with small trunk movements rather than standing like a wall.'],
      ['بمجرد أن يتوقف الخصم أو يوسّع لكماته، رد بجملة قصيرة واخرج بزاوية.', 'As soon as he pauses or goes wide, counter with a short combination and angle out.']
    ],
    [['الجارد ليس مكانًا تبقى فيه — إنه محطة قبل الرد.', 'The shell is a waypoint, not a place to live.']]),

  T('boxing_philly_shell', 'boxing', 'defense', 'advanced',
    ['الفيلي شل (الكتف الأمامي)', 'Philly shell (shoulder roll)'],
    ['اليد الأمامية منخفضة على البطن، والكتف الأمامي يحمي الذقن، واليد الخلفية على الخد. الرد بالكروس بعد رول الكتف.', 'Lead hand low across the stomach, lead shoulder protects the chin, rear hand at the cheek; counter with the cross after the shoulder roll.'],
    ['لملاكم متقدم يجيد قراءة المسافة، ضد خصم يعتمد على الكروس.', 'For an advanced boxer with excellent distance reading, against opponents who lead with the cross.'],
    [
      ['قف بجانبك أكثر قليلًا واليد الأمامية على البطن.', 'Stand more bladed with the lead arm across the stomach.'],
      ['مع كروس الخصم، لف الكتف الأمامي للأعلى والذقن خلفه.', 'On his cross, roll the lead shoulder up with the chin behind it.'],
      ['ينتقل الوزن إلى الرجل الخلفية ثم يعود.', 'Weight shifts to the rear leg, then returns.'],
      ['رد بكروس فورًا من الوضع المحمّل.', 'Fire the cross back from the loaded position.']
    ],
    [['يتركك مكشوفًا لهوك الخصم الأمامي وللأبركات — يحتاج إلى خبرة.', 'Leaves you exposed to the lead hook and uppercut — needs experience.']]),

  T('boxing_clinch', 'boxing', 'defense', 'intermediate',
    ['الكلينش (الاحتضان) والخروج', 'Clinch and exit'],
    ['تقيّد ذراعي الخصم لتوقف هجومه أو تلتقط أنفاسك، ثم تخرج بزاوية أو بلكمة عندما يفصل الحكم أو قبل ذلك.', 'Tie up the opponent’s arms to stop his attack or recover, then exit with an angle or punch on the break.'],
    ['عندما تكون مصابًا أو متعبًا، أو ضد خصم أقصر يقاتل من مسافة قريبة.', 'When hurt or tired, or against a shorter inside fighter.'],
    [
      ['ادخل للمسافة القريبة جدًا بعد جملة أو لكمة.', 'Step in tight behind a punch.'],
      ['قيّد ذراع الخصم تحت إبطك أو أمسك ذراعيه من الأعلى (أوفرهوك).', 'Trap his arm under your armpit or control both arms over the top.'],
      ['ضع وزنك عليه ورأسك بجانب رأسه لتُتعبه.', 'Lean your weight on him with your head beside his.'],
      ['مع الفصل، اخرج بزاوية أو بلكمة قصيرة بعد الأمر.', 'On the break, exit on an angle or throw a short shot after the command.']
    ],
    [['الكلينش المتكرر دون ضرب قد يعرّضك لإنذار.', 'Repeated holding without punching can draw a warning.']]),

  T('boxing_ring_cutting', 'boxing', 'game_plan', 'intermediate',
    ['إغلاق الحلبة (رينج كاتنج)', 'Cutting off the ring'],
    ['بدلًا من أن تجري خلف الخصم المتحرك، تتقدم بخطوات جانبية تغلق عليه الزوايا حتى يُحاصَر على الحبال أو في الزاوية (الكورنر).', 'Instead of following a mover, step laterally to cut off his escape routes until he is trapped on the ropes or in a corner.'],
    ['ضد ملاكم حركي (آوت بوكسر) يدور حول الحلبة.', 'Against an outboxer circling the ring.'],
    [
      ['ابقَ في المنتصف تقريبًا ولا تلاحقه في دائرة.', 'Hold the centre and do not follow him in a circle.'],
      ['تحرّك بخطوة جانبية في اتجاه حركته نفسه لتغلق عليه الطريق.', 'Step laterally in the direction he is moving to cut the path.'],
      ['استخدم الجاب والجمل الموجهة للبطن لتوقف حركته.', 'Use the jab and body shots to stop his feet.'],
      ['عندما يُحاصَر، اعمل بجمل قصيرة ولا تترك له مخرجًا.', 'Once trapped, work short combinations and deny the exit.'],
      ['إذا دار، غيّر الزاوية مجددًا بدلًا من مطاردته.', 'If he escapes, re-cut the angle rather than chasing.']
    ],
    [['رجلك الأمامية تغلق الجهة التي يريد الهروب منها.', 'Your lead foot blocks the side he wants to escape to.']]),

  T('boxing_rope_escape', 'boxing', 'defense', 'intermediate',
    ['الخروج من الحبال بالدوران', 'Pivot off the ropes'],
    ['بدلًا من البقاء محاصرًا، تصد وتدور على رجلك الأمامية لتتبادل المكان مع الخصم.', 'Instead of staying trapped, block and pivot on the lead foot to swap positions with the opponent.'],
    ['عندما يكون ظهرك على الحبال أو في الزاوية (الكورنر).', 'With your back on the ropes or in a corner.'],
    [
      ['أغلق الجارد وامتص الجملة الأولى.', 'Shell up and absorb the first burst.'],
      ['اضرب لكمة قصيرة (جاب أو هوك) لتوقف الخصم.', 'Throw a short punch to freeze him.'],
      ['در على مقدمة القدم الأمامية نحو الجهة المفتوحة.', 'Pivot on the ball of the lead foot toward the open side.'],
      ['أصبح هو الآن على الحبال — هاجم أو عُد إلى المنتصف.', 'He is now on the ropes — attack or return to the centre.']
    ]),

  T('boxing_feint_1_2', 'boxing', 'attack', 'intermediate',
    ['خداع الجاب ثم كروس', 'Feint jab, cross'],
    ['حركة خداع بالكتف أو اليد تدفع الخصم إلى رد فعل، ثم تصيبه الكروس في أثناء حركته.', 'A shoulder or hand feint draws a reaction, then the cross lands during that reaction.'],
    ['ضد خصم يرد بسرعة على أي جاب (يصد أو يرد بكاونتر).', 'Against an opponent who reacts quickly to every jab.'],
    [
      ['نفّذ نصف حركة جاب بالكتف واليد.', 'Show half a jab with the shoulder and hand.'],
      ['راقب رد فعله: رفع الجارد، أو خطوة للخلف، أو كاونتر.', 'Watch his reaction: guard lift, step back or counter.'],
      ['اضرب الكروس في الفتحة التي تكوّنت.', 'Throw the cross into the gap he created.'],
      ['أكمل بهوك أو اخرج.', 'Add a hook or exit.']
    ]),

  T('boxing_1_6_3_2', 'boxing', 'combination', 'advanced',
    ['جملة ١-٦-٣-٢ (جاب - أبركات خلفي - هوك - كروس)', '1-6-3-2 (jab - rear uppercut - lead hook - cross)'],
    ['جملة للمسافة القريبة تفتح الجارد من الأسفل بالأبركات ثم من الجانب بالهوك.', 'An inside combination that splits the guard from below with the uppercut, then from the side with the hook.'],
    ['ضد خصم يغلق بجارد عالٍ ضيق أو يخفض رأسه وهو يدخل.', 'Against a tight high guard or an opponent who ducks in.'],
    [
      ['جاب للدخول.', 'Jab to step in.'],
      ['أبركات خلفي قصير بين القبضتين.', 'Short rear uppercut between the gloves.'],
      ['هوك أمامي على الجانب الذي انفتح.', 'Lead hook to the side that opens.'],
      ['كروس في المنتصف.', 'Cross down the middle.'],
      ['اخرج بزاوية.', 'Exit on an angle.']
    ],
    [['الأبركات يخرج من الرجلين لا من الذراع فقط.', 'The uppercut comes from the legs, not just the arm.']]),

  T('boxing_vs_pressure', 'boxing', 'game_plan', 'intermediate',
    ['خطة ضد ملاكم ضاغط', 'Game plan vs a pressure fighter'],
    ['تتحكم في المسافة بالجاب والحركة الجانبية، وتعاقبه على الدخول بالكاونتر والكلينش.', 'Control range with the jab and lateral movement and punish his entries with counters and clinches.'],
    ['أمام خصم أقصر أو قوي يندفع إلى الداخل باستمرار.', 'Against a shorter or stronger opponent who walks forward.'],
    [
      ['جاب مستمر في الوجه وأنت تتحرك إلى الخارج بعيدًا عن يده القوية.', 'Constant jab while moving away from his power hand.'],
      ['لا تقف على الحبال — عُد إلى المنتصف دائمًا.', 'Stay off the ropes — always reset to the centre.'],
      ['بمجرد أن يدخل: تشيك هوك، أو ١-٢ ثم الدوران، أو كلينش.', 'When he enters: check hook, 1-2 and pivot, or clinch.'],
      ['اضرب البطن عندما ينخفض ليدخل.', 'Punish his ducking entries with body shots.'],
      ['أكثِر من الحركة في الجولة الأخيرة إذا كنت متقدمًا بالنقاط.', 'Move more in the last round if ahead on points.']
    ]),

  T('boxing_vs_southpaw', 'boxing', 'game_plan', 'intermediate',
    ['خطة أرثوذكس ضد ساوث باو', 'Orthodox vs southpaw plan'],
    ['معركة على موضع الرجل الأمامية: من تكون رجله في الخارج يحصل على زاوية الكروس الأنظف.', 'A battle for lead-foot position: whoever has the outside foot gets the cleaner cross angle.'],
    ['عندما تواجه لاعبًا يده اليمنى في الأمام (ساوث باو).', 'When facing a left-handed (southpaw) stance.'],
    [
      ['ضع رجلك الأمامية خارج رجله الأمامية.', 'Place your lead foot outside his lead foot.'],
      ['تحرّك إلى يسارك (بعيدًا عن كروسه اليسرى).', 'Circle to your left, away from his left cross.'],
      ['الكروس اليمنى المباشرة في المنتصف هي سلاحك الأساسي.', 'The straight right down the middle is your main weapon.'],
      ['هوك أمامي على كتفه الأمامي أو من فوقه.', 'Throw the lead hook around or over his lead shoulder.'],
      ['اضرب البطن باليمنى نحو الكبد المكشوف من هذه الناحية.', 'Attack his exposed body with right hands.']
    ]),

  T('boxing_body_investment', 'boxing', 'game_plan', 'intermediate',
    ['خطة الاستثمار في البطن', 'Body-investment plan'],
    ['تركيز على ضرب البطن في الجولات الأولى لتقليل حركة الخصم ونَفَسه في الجولات الأخيرة.', 'Focus on body punching early so the opponent’s movement and breathing fade in later rounds.'],
    ['ضد خصم حركي أو في نزال طويل (٨ جولات فأكثر).', 'Against a mover or in longer fights (8 rounds or more).'],
    [
      ['الجولات الأولى: جاب للبطن وكروس للبطن مع كل دخول.', 'Early rounds: jab and cross to the body on every entry.'],
      ['نوّع بين البطن والرأس حتى لا يكتفي بالإغلاق في الأسفل.', 'Mix body-head so he cannot just cover low.'],
      ['راقب علامات التعب: يده تنخفض، ورجلاه تتباطآن.', 'Watch for fatigue: hands dropping, feet slowing.'],
      ['الجولات الأخيرة: زِد حجم الضربات على الرأس عندما ينخفض جارده.', 'Later rounds: increase head volume as his guard drops.']
    ])
);

/* ───────────── كيك بوكسينج ومواي تاي ───────────── */
ALL.push(
  T('kickboxing_1_2_low_kick', 'kickboxing', 'combination', 'beginner',
    ['جاب - كروس - لو كيك خلفي', 'Jab - cross - rear low kick'],
    ['الكروس تلف الحوض وتجعل الرجل الخلفية جاهزة، فيخرج اللو كيك على فخذ الخصم الأمامي في الإيقاع نفسه.', 'The cross rotates the hips and loads the rear leg, so the low kick to the opponent’s lead thigh flows in rhythm.'],
    ['عندما يرفع الخصم الجارد لصد اللكمات ويضع وزنه على رجله الأمامية.', 'When the opponent covers the punches with weight on his lead leg.'],
    [
      ['جاب يثبّت الخصم.', 'Jab to freeze the opponent.'],
      ['كروس كاملة بلف الحوض.', 'Full cross with hip rotation.'],
      ['حرّك الرجل الأمامية للخارج قليلًا، ووجّه لو كيك بالرجل الخلفية على الفخذ من الخارج.', 'Step the lead foot slightly out and swing the rear low kick into the outer thigh.'],
      ['عُد إلى الوقفة واليدان مرفوعتان.', 'Recover to stance with hands up.']
    ],
    [['اضرب بالقصبة لا بالقدم.', 'Strike with the shin, not the foot.'], ['اليد التي في جهة الركلة نفسها تنزل للخلف للتوازن، والأخرى على الوجه.', 'Same-side arm swings back for balance; the other guards the face.']]),

  T('kickboxing_dutch_combo', 'kickboxing', 'combination', 'intermediate',
    ['الجملة الهولندية: ١-٢-٣ ولو كيك', 'Dutch combination: 1-2-3 low kick'],
    ['جملة لكمات متتالية تجعل الخصم يرفع جارده، وتختمها بلو كيك وهو ثابت. إنها أشهر أسلوب في المدرسة الهولندية.', 'A punching flurry makes the opponent cover up, then the low kick lands while he is planted. A staple of the Dutch style.'],
    ['ضد خصم يغلق جارده ويقف مكانه تحت الضغط.', 'Against an opponent who shells up and stands still under pressure.'],
    [
      ['جاب.', 'Jab.'],
      ['كروس.', 'Cross.'],
      ['هوك أمامي — يعود الوزن إلى الرجل الأمامية ثم يتحول.', 'Lead hook — weight shifts back and forth.'],
      ['لو كيك بالرجل الخلفية على فخذ الخصم الأمامي.', 'Rear low kick to the opponent’s lead thigh.'],
      ['عُد إلى الوقفة أو أكمل بجملة أخرى.', 'Reset or chain into the next combination.']
    ]),

  T('kickboxing_switch_kick', 'kickboxing', 'attack', 'intermediate',
    ['سويتش كيك (ركلة بالرجل الأمامية مع تبديل)', 'Switch kick'],
    ['تبدّل الرجلين بسرعة لتطلق الركلة الدائرية بالرجل الأمامية بقوة الرجل الخلفية.', 'A quick stance switch lets you throw a powerful roundhouse with the lead leg.'],
    ['للبطن أو الكبد عندما يكشف الخصم جانبه، أو بعد جاب.', 'To the body or liver when the opponent opens his side, often after a jab.'],
    [
      ['جاب أو خداع باليد.', 'Jab or hand feint.'],
      ['بدّل الرجلين بقفزة صغيرة — الأمامية تعود للخلف والخلفية تتقدم إلى الأمام.', 'Switch feet with a small hop — lead foot back, rear foot forward.'],
      ['در على مقدمة قدم الارتكاز وأطلق الركلة الدائرية.', 'Pivot on the ball of the standing foot and throw the roundhouse.'],
      ['أعِد الرجل إلى وقفتك الأصلية.', 'Return the leg to your original stance.']
    ],
    [['التبديل صغير وسريع — لا يكاد يُلاحَظ.', 'Keep the switch small and fast so it does not telegraph.']]),

  T('kickboxing_teep', 'kickboxing', 'defense', 'beginner',
    ['التيب (الركلة الأمامية الدافعة)', 'Teep (push kick)'],
    ['ركلة أمامية دافعة بباطن القدم في البطن أو الحوض توقف الخصم وتحافظ على المسافة.', 'A front push kick with the ball/sole of the foot to the stomach or hips to stop the opponent and keep range.'],
    ['ضد خصم يضغط ويتقدم بسرعة، أو لكسر إيقاعه.', 'Against an aggressive forward pressure fighter, or to break his rhythm.'],
    [
      ['ارفع ركبة الرجل الأمامية إلى مستوى الحوض.', 'Lift the lead knee to hip height.'],
      ['ادفع القدم للأمام في بطن الخصم مع دفع الحوض.', 'Drive the foot into his stomach with a hip push.'],
      ['أعِد الرجل بسرعة إلى المكان نفسه.', 'Retract the leg quickly to the same place.'],
      ['أكمل بجاب - كروس أو اخرج بزاوية.', 'Follow with a jab-cross or angle off.']
    ]),

  T('kickboxing_check_counter', 'kickboxing', 'counter', 'intermediate',
    ['صد اللو كيك بالقصبة (تشيك) وكاونتر', 'Check the low kick and counter'],
    ['ترفع القصبة لتستقبل ركلة الخصم، وترد فورًا وهو ما زال على رجل واحدة.', 'Raise the shin to block the kick and counter while he is still on one leg.'],
    ['ضد خصم يعتمد على اللو كيك.', 'Against a heavy low kicker.'],
    [
      ['اقرأ دوران حوض الخصم.', 'Read his hip turn.'],
      ['ارفع ركبتك الأمامية مائلة إلى الخارج قليلًا لتقابل القصبة ركلته.', 'Lift the lead knee slightly out so your shin meets his kick.'],
      ['أنزِل الرجل إلى الأمام لا إلى الخلف.', 'Plant the foot forward, not back.'],
      ['اضرب كروس أو ١-٢ فورًا.', 'Fire a cross or 1-2 immediately.']
    ],
    [['أبقِ اليدين مرفوعتين وأنت تصد — قد يدمج الخصم لكمة.', 'Keep the hands up while checking — he may double up with a punch.']]),

  T('kickboxing_catch_kick', 'kickboxing', 'counter', 'intermediate',
    ['مسك الركلة والرد', 'Catch the kick and counter'],
    ['تمسك الركلة الدائرية الموجهة للبطن وترد بلكمة أو بكنس (سويب) حسب القانون.', 'Catch a body roundhouse and counter with a punch or a sweep, depending on the rules.'],
    ['ضد ركلات البطن المتكررة. في قواعد K-1 يُسمح بمسكة لحظية ورد واحد فقط، وفي المواي تاي يُسمح بالمسك والكنس.', 'Against repeated body kicks. K-1 rules allow only a momentary catch with one strike; Muay Thai allows catches and sweeps.'],
    [
      ['امتص الركلة بالكوع والجانب مع دوران بسيط.', 'Absorb the kick with elbow and side, turning slightly.'],
      ['لفّ ذراعك حول الرجل وأمسكها.', 'Wrap the arm around the leg to trap it.'],
      ['اضرب كروس فورًا أو اكنس رجل الارتكاز بلو كيك.', 'Throw an immediate cross or sweep the standing leg with a low kick.'],
      ['اترك الرجل وعُد إلى الوقفة.', 'Release and reset.']
    ]),

  T('kickboxing_muay_thai_clinch_knees', 'kickboxing', 'attack', 'intermediate',
    ['مواي تاي: الكلينش (بلم) والركب', 'Muay Thai: plum clinch and knees'],
    ['تمسك رقبة الخصم باليدين متشابكتين، فتكسر وقفته وتضرب بالركب على البطن والضلوع.', 'Clasp both hands behind the opponent’s head, break his posture and drive knees into the body and ribs.'],
    ['في قواعد المواي تاي (الكلينش المفتوح)، ضد خصم يقترب كثيرًا.', 'Under Muay Thai rules (open clinch), against an opponent who comes close.'],
    [
      ['ادخل بعد جملة وضع اليدين خلف رأس الخصم (لا خلف الرقبة).', 'Enter behind a combination and place both hands on the back of his head.'],
      ['يضغط الكوعان على ترقوته لتبقى ذراعاه في الخارج.', 'Squeeze the elbows onto his collarbones to keep his arms outside.'],
      ['اسحب رأسه للأسفل وحرّكه يمينًا ويسارًا ليفقد توازنه.', 'Pull the head down and steer him side to side to off-balance him.'],
      ['اضرب بركبة مستقيمة أو دائرية وأنت تسحبه.', 'Throw straight or curved knees as you pull.'],
      ['افصل بكوع أو أسقطه أرضًا (سويب) واخرج.', 'Break with an elbow or turn him to the canvas, then exit.']
    ]),

  T('kickboxing_muay_thai_teep_plan', 'kickboxing', 'game_plan', 'intermediate',
    ['مواي تاي: خطة التحكم بالتيب والركلات', 'Muay Thai: teep-and-kick control plan'],
    ['في المواي تاي يقدّر الحكام التوازن والركلات النظيفة والتحكم أكثر من كثرة اللكمات، لذا تعتمد الخطة على التيب والركلة الدائرية والظهور بمظهر المسيطر.', 'Muay Thai judges reward balance, clean kicks and control more than punch volume, so the plan relies on the teep, roundhouse and looking dominant.'],
    ['في نزال ٥ جولات بقواعد المواي تاي.', 'In a five-round Muay Thai bout.'],
    [
      ['الجولة الأولى: اقرأ الخصم بالتيب والجاب.', 'Round 1: read the opponent with teeps and jabs.'],
      ['الجولتان ٢ و٣: ركلات دائرية للبطن وتشيك على كل لو كيك.', 'Rounds 2-3: body roundhouses and check every low kick.'],
      ['اكسب الكلينش ولا تسمح بإسقاطك.', 'Win the clinch exchanges and never get turned.'],
      ['الجولة ٤: هي الجولة الحاسمة غالبًا — أعلى شدة.', 'Round 4: usually decisive — highest intensity.'],
      ['الجولة ٥: إذا كنت متقدمًا، فتيب ومسافة وتحكم.', 'Round 5: if ahead, teep, distance and control.']
    ]),

  T('kickboxing_muay_thai_elbow', 'kickboxing', 'counter', 'advanced',
    ['مواي تاي: صد الجاب ثم كوع', 'Muay Thai: parry the jab, elbow'],
    ['تحوّل الجاب وتدخل إلى المسافة القريبة جدًا وتضرب بكوع أفقي أو صاعد.', 'Parry the jab, step into close range and land a horizontal or rising elbow.'],
    ['في قواعد المواي تاي فقط (الكوع ممنوع في الكيك بوكسينج و K-1)، ضد خصم يرمي الجاب من بعيد.', 'Muay Thai rules only (elbows are illegal in kickboxing and K-1), against a long-range jabber.'],
    [
      ['باري للجاب بالكف الخلفية.', 'Parry the jab with the rear palm.'],
      ['خطوة للأمام برجلك الأمامية إلى المسافة القريبة.', 'Step in with the lead foot to close range.'],
      ['كوع خلفي أفقي أو كوع أمامي صاعد إلى الذقن.', 'Rear horizontal elbow or lead rising elbow to the chin.'],
      ['ادخل في الكلينش أو اخرج.', 'Clinch or exit.']
    ]),

  T('kickboxing_body_head_kick', 'kickboxing', 'combination', 'advanced',
    ['كروس للبطن ثم هاي كيك', 'Cross to the body, high kick'],
    ['تُنزل الجارد بلكمة للبطن، ثم ركلة دائرية عالية للرأس في الفتحة.', 'Drag the guard down with a body punch, then kick high into the gap.'],
    ['ضد خصم يُنزل كوعه ليحمي بطنه.', 'Against an opponent who drops his elbows to protect the body.'],
    [
      ['جاب للوجه.', 'Jab to the face.'],
      ['انزل واضرب كروس للبطن.', 'Level change and cross to the body.'],
      ['اصعد ونفّذ سويتش كيك أو ركلة خلفية عالية للرأس.', 'Rise into a switch kick or rear high kick to the head.'],
      ['أعِد الرجل وارفع اليدين.', 'Retract the leg and hands up.']
    ]),

  T('kickboxing_low_kick_plan', 'kickboxing', 'game_plan', 'intermediate',
    ['خطة تكسير الرجل الأمامية', 'Lead-leg chopping plan'],
    ['تركيز على لو كيك متكرر على الرجل نفسها لتقليل حركة الخصم وقوة لكماته.', 'Repeated low kicks to the same leg to cut the opponent’s movement and punching power.'],
    ['ضد خصم لا يجيد التشيك أو يقف ووزنه على رجله الأمامية.', 'Against an opponent who does not check or stands heavy on his lead leg.'],
    [
      ['أدخِل اللو كيك في آخر كل جملة لكمات.', 'Finish every punching combination with a low kick.'],
      ['نوّع: الفخذ من الخارج، الفخذ من الداخل، السمانة.', 'Vary targets: outer thigh, inner thigh, calf.'],
      ['راقب علامات الإصابة: يرفع رجله، أو يغيّر وقفته.', 'Watch for damage: the leg lifts early or he switches stance.'],
      ['عندما يتأثر، زِد الركلات واضغط.', 'Once hurt, increase kick volume and pressure.']
    ]),

  T('kickboxing_feint_kick_cross', 'kickboxing', 'attack', 'intermediate',
    ['خداع بالركلة ثم كروس', 'Feint kick, cross'],
    ['توهم الخصم بأنك ستركل فيُنزل يده أو يرفع رجله للتشيك، ثم تضرب كروس.', 'Show a kick so the opponent drops his hand or lifts to check, then land the cross.'],
    ['ضد خصم يتشيك على كل ركلة أو يُنزل يده.', 'Against someone who checks every kick or drops his hands.'],
    [
      ['لف الحوض كأنك ستطلق لو كيك.', 'Turn the hips as if throwing a low kick.'],
      ['أوقف الحركة عندما يُبدي الخصم رد فعل.', 'Stop as he reacts.'],
      ['اضرب كروس أو ١-٢ وهو على رجل واحدة.', 'Throw the cross or 1-2 while he stands on one leg.']
    ]),

  T('kickboxing_spinning_back_kick', 'kickboxing', 'counter', 'advanced',
    ['ركلة خلفية دوّارة ضد خصم مندفع', 'Spinning back kick counter'],
    ['ركلة خلفية بعد الدوران تستقبل الخصم في بطنه وهو يدخل بسرعة.', 'A spinning back kick meets the rushing opponent in the body.'],
    ['ضد خصم يطارد في خط مستقيم.', 'Against an opponent who chases in a straight line.'],
    [
      ['خطوة للخلف تستدرج الخصم إلى الأمام.', 'Step back to draw him forward.'],
      ['در على الرجل الأمامية وعينك على الخصم من فوق الكتف.', 'Spin on the lead foot, looking over the shoulder at the target.'],
      ['ادفع الكعب في بطنه في خط مستقيم.', 'Drive the heel into his body in a straight line.'],
      ['أكمل الدورة وعُد إلى الوقفة.', 'Complete the turn and return to stance.']
    ],
    [['العين تسبق الجسم في الدوران.', 'The eyes lead the spin.']])
);

/* ───────────── فنون قتالية مختلطة (MMA) ───────────── */
ALL.push(
  T('mma_punch_double_leg', 'mma', 'combination', 'intermediate',
    ['١-٢ ثم دبل ليج', '1-2 into double leg'],
    ['اللكمات تجعل الخصم يرفع الجارد ويقف مستقيمًا، فيصبح النزول إلى الرجلين مخفيًا خلف الكروس.', 'Punches make the opponent raise his guard and stand tall, hiding the level change behind the cross.'],
    ['ضد خصم يصد اللكمات بالجارد العالي أو يرد بكاونتر.', 'Against an opponent who covers high or counters punches.'],
    [
      ['جاب - كروس للرأس.', 'Jab-cross to the head.'],
      ['مع رجوع الكروس، انزل بالركبتين (تغيير المستوى).', 'As the cross returns, change levels with the knees.'],
      ['خطوة اختراق (بينتريشن ستيب) والرأس على صدره واليدان خلف ركبتيه.', 'Penetration step with the head on his chest and hands behind the knees.'],
      ['اسحب الركبتين وادفع بالكتف ودُر نحو الجانب.', 'Pull the knees, drive with the shoulder and turn the corner.'],
      ['اهبط فوقه في الجارد أو نصف الجارد وثبّته.', 'Land in his guard or half guard and establish control.']
    ],
    [['غيّر المستوى وأنت ما زلت بعيدًا عن مدى ركبته.', 'Change level before you enter knee range.']]),

  T('mma_cage_single_leg', 'mma', 'attack', 'intermediate',
    ['مصارعة القفص: تثبيت ثم سنجل ليج', 'Cage wrestling: pin and single leg'],
    ['تدفع الخصم إلى القفص لتقيّد حركته، ثم تنزل على رجل واحدة وتُنهي الإسقاط بعيدًا عن القفص.', 'Pin the opponent to the fence to kill his movement, then drop to a single leg and finish away from the cage.'],
    ['عندما يكون ظهر الخصم للقفص أو في الكلينش.', 'When the opponent’s back is on the fence or in the clinch.'],
    [
      ['ادفع الخصم إلى القفص ورأسك تحت ذقنه ووزنك عليه.', 'Drive him to the fence with your head under his chin and weight on him.'],
      ['تحكّم في ذراعه (أندرهوك) ثم انزل إلى الرجل الأمامية.', 'Secure an underhook, then drop to the near leg.'],
      ['اقفل يديك حول الرجل وارفعها بين ساقيك.', 'Lock your hands around the leg and lift it between your legs.'],
      ['اسحبه بعيدًا عن القفص ثم دُر أو نفّذ تريب (سحب رجل الارتكاز).', 'Pull him off the fence and run the pipe or trip the standing leg.'],
      ['ثبّته من الأعلى وخذ وضع السيطرة.', 'Land on top and consolidate.']
    ]),

  T('mma_body_lock_trip', 'mma', 'attack', 'intermediate',
    ['بودي لوك على القفص ثم تريب', 'Body lock trip on the cage'],
    ['تقفل يديك حول وسط الخصم، وتسحب حوضه بعيدًا عن القفص وتسحب رجله من الأسفل.', 'Lock the hands around the waist, pull the hips off the fence and trip the leg out.'],
    ['في الكلينش على القفص عندما يكون لديك أندرهوك أو دبل أندر.', 'In the cage clinch when you have an underhook or double unders.'],
    [
      ['اقفل اليدين (جريب) تحت ذراعيه حول الوسط.', 'Clasp hands around his waist under his arms.'],
      ['اسحب وسطه نحوك وصدرك ملتصق به.', 'Pull his hips into you, chest to chest.'],
      ['لُف رجلك خلف رجله (أوتسايد تريب) أو اضرب رجله من الداخل.', 'Hook behind his leg (outside trip) or reap from inside.'],
      ['مِل بوزنك إلى الجهة نفسها واهبط فوقه.', 'Drive your weight in that direction and land on top.']
    ]),

  T('mma_sprawl_and_brawl', 'mma', 'game_plan', 'intermediate',
    ['سبرول آند براول (دفاع المصارعة والوقوف)', 'Sprawl and brawl'],
    ['خطة للاعب الضارب: يمنع أي إسقاط على الأرض ويعود للوقوف بسرعة ليتفوق في القتال واقفًا.', 'A striker’s plan: stop every takedown and get back up fast to win on the feet.'],
    ['ضد مصارع أو لاعب جيو جيتسو ضعيف في القتال واقفًا.', 'Against a wrestler or grappler who is weaker on the feet.'],
    [
      ['ابقَ في المنتصف بعيدًا عن القفص.', 'Stay in the centre, away from the fence.'],
      ['وقفة أخفض قليلًا واليد الأمامية جاهزة لصد الرأس.', 'Slightly lower stance, lead hand ready to frame the head.'],
      ['مع أي محاولة إسقاط: سبرول وأعِد الرجلين للخلف والحوض على الأرض.', 'On any shot: sprawl, kick the legs back and drive hips down.'],
      ['خذ أندرهوك ودُر وانهض واقفًا.', 'Win an underhook, circle out and stand.'],
      ['عاقبه على الدخول بأبركات أو ركبة (حسب القانون) وكاونتر.', 'Punish entries with uppercuts, knees (where legal) and counters.']
    ]),

  T('mma_sprawl_front_headlock', 'mma', 'defense', 'intermediate',
    ['سبرول وفرونت هيدلوك', 'Sprawl to front headlock'],
    ['بعد السبرول تتحكم في رأس الخصم وذراعه وتختار: جيوتين، أو العودة للوقوف، أو الالتفاف خلفه.', 'After the sprawl, control the head and an arm and choose: guillotine, stand up, or go behind.'],
    ['عندما يهاجم الخصم رجليك ورأسه منخفض.', 'When the opponent shoots in with his head low.'],
    [
      ['سبرول بالحوض للأسفل والرجلين للخلف.', 'Sprawl with hips down and legs back.'],
      ['لُف ذراعك حول رأسه (فرونت هيدلوك) وأمسك ذراعه باليد الأخرى.', 'Wrap his head in a front headlock and control an arm.'],
      ['ضع وزنك على رأسه لتُتعبه.', 'Sag your weight onto his head.'],
      ['اختر: خنقة جيوتين، أو الالتفاف خلفه وأخذ ظهره، أو دفعه والوقوف.', 'Choose: guillotine, spin behind to his back, or push off and stand.']
    ]),

  T('mma_ground_and_pound', 'mma', 'attack', 'intermediate',
    ['جراوند آند باوند من الجارد', 'Ground and pound from guard'],
    ['تجلس معتدلًا داخل جارد الخصم وتضرب لكمات وأكواعًا (حسب القانون) مع الحذر من الخنقات والمفاصل.', 'Posture up inside the opponent’s guard and strike with punches and elbows (where legal) while staying safe from submissions.'],
    ['وأنت في الأعلى داخل الجارد المغلق أو نصف الجارد.', 'On top in closed guard or half guard.'],
    [
      ['ثبّت يديك على الوسط أو البطن وارفع ظهرك معتدلًا.', 'Post on his hips/belly and posture up.'],
      ['أبقِ ركبتيك متباعدتين ووزنك على حوضه.', 'Knees wide, weight into his hips.'],
      ['اضرب لكمات قصيرة وأكواعًا ولا تترك يدك في مكانها.', 'Throw short punches and elbows without leaving your arms extended.'],
      ['عندما يحاول الإمساك بيدك أو إغلاق رجليه، افتح الجارد وتجاوزه إلى الجانب أو المونت.', 'When he grabs your arm or locks his legs, open the guard and pass to side control or mount.'],
      ['أكمل الضرب من الوضع الأفضل.', 'Continue striking from the better position.']
    ],
    [['لا تنزل رأسك داخل جارده — هذه خنقة مثلث.', 'Do not drop your head inside his guard — that is a triangle waiting to happen.']]),

  T('mma_takedown_chain', 'mma', 'combination', 'advanced',
    ['سلسلة إسقاط: دبل ليج ثم سنجل ثم تريب', 'Takedown chain: double to single to trip'],
    ['إذا صُدّت المحاولة الأولى، تنتقل إلى الثانية مباشرة دون أن تنفصل.', 'If the first attempt is stuffed, flow straight into the next without disengaging.'],
    ['ضد خصم دفاعه جيد يصد محاولة الإسقاط الأولى بالسبرول أو بالقفص.', 'Against a good defensive wrestler who sprawls or uses the fence.'],
    [
      ['دبل ليج.', 'Shoot the double leg.'],
      ['عندما يسبرول، اترك رجلًا وأمسك الأخرى (سنجل ليج).', 'When he sprawls, release one leg and switch to the single.'],
      ['ارفع الرجل وأنت واقف على قدميك.', 'Lift the leg and come up to your feet.'],
      ['اضرب رجل الارتكاز بتريب أو اسحبها (أنكل بيك).', 'Trip or pick the standing ankle.'],
      ['اهبط فوقه وثبّته.', 'Finish on top and consolidate.']
    ]),

  T('mma_catch_kick_takedown', 'mma', 'counter', 'intermediate',
    ['مسك الركلة والإسقاط', 'Catch the kick to takedown'],
    ['تمسك الركلة الدائرية الموجهة للبطن وتكنس رجل الارتكاز أو تدفع للأمام فتُسقط الخصم.', 'Catch a body kick and sweep or drive through the standing leg to take him down.'],
    ['ضد لاعب كيك بوكسينج يكثر من ركلات البطن.', 'Against a kickboxer throwing frequent body kicks.'],
    [
      ['امتص الركلة وأمسك الرجل تحت ذراعك.', 'Absorb the kick and trap the leg under your arm.'],
      ['تحرّك للأمام نحوه وارفع الرجل للأعلى.', 'Step into him and lift the leg high.'],
      ['اكنس رجل الارتكاز برجلك أو ادفعه للخلف.', 'Sweep his standing leg or drive him backward.'],
      ['اهبط في نصف الجارد أو فوقه مباشرة.', 'Land in half guard or on top.']
    ]),

  T('mma_wall_walk', 'mma', 'defense', 'intermediate',
    ['الوقوف على القفص (وول ووك)', 'Wall walk (getting up on the cage)'],
    ['عندما تكون في الأسفل وظهرك للقفص، تستند إليه لتنهض وتنفصل.', 'When you are down with your back to the fence, use it as support to stand and separate.'],
    ['بعد إسقاطك وأنت جالس أو ظهرك للقفص.', 'After a takedown when you are seated against the fence.'],
    [
      ['وظهرك للقفص، خذ أندرهوك وضع اليد الأخرى على رسغه.', 'Back to the fence, win an underhook and control his wrist.'],
      ['ضع باطن قدميك قريبًا من حوضك.', 'Plant your feet close to your hips.'],
      ['اصعد بكتفك وظهرك على القفص إلى الأعلى.', 'Walk your shoulders up the fence.'],
      ['عندما تقف، دُر نحو جهة الأندرهوك واخرج إلى المنتصف.', 'Once standing, turn toward the underhook side and circle out.']
    ]),

  T('mma_mount_escape', 'mma', 'defense', 'beginner',
    ['الهروب من المونت (أوبا)', 'Mount escape (upa / bridge and roll)'],
    ['تقيّد ذراع الخصم ورجله في جهة واحدة، ثم ترفع حوضك في جسر وتقلبه.', 'Trap the opponent’s arm and leg on one side, bridge and roll him over.'],
    ['وأنت تحت الخصم وهو يعتليك (المونت).', 'When mounted by the opponent.'],
    [
      ['احمِ وجهك وأبقِ الكوعين قريبين.', 'Protect your face and keep elbows tight.'],
      ['أمسك ذراعه من الكوع وثبّتها على صدرك.', 'Trap one of his arms at the elbow against your chest.'],
      ['ضع رجلك على رجله من الجهة نفسها (اقفلها).', 'Block his foot on the same side with your foot.'],
      ['ارفع حوضك في جسر عالٍ نحو جهة الكتف المقفل واقلبه.', 'Bridge high over the trapped shoulder and roll him.'],
      ['ستصبح داخل جارده — ارفع ظهرك واضرب أو انهض.', 'You land in his guard — posture, strike or stand.']
    ]),

  T('mma_back_take_rnc', 'mma', 'attack', 'advanced',
    ['أخذ الظهر وخنقة خلفية (RNC)', 'Back take to rear-naked choke'],
    ['عندما ينهض الخصم من تحتك أو يدور، تأخذ ظهره بالهوكس وتُنهي بخنقة خلفية.', 'When the opponent turns or stands from bottom, take his back with hooks and finish the rear-naked choke.'],
    ['في الاسكرامبل أو عندما يعطيك الخصم ظهره لينهض.', 'In scrambles or when he gives his back to get up.'],
    [
      ['أمسك الوسط من الخلف (بودي لوك) أو سيت بيلت (ذراع من فوق وذراع من تحت).', 'Secure a body lock or seat belt grip (one arm over, one under).'],
      ['ضع الهوك الأول ثم الثاني داخل فخذيه.', 'Insert the first hook, then the second, inside his thighs.'],
      ['اضرب لكمات حتى يرفع يده.', 'Strike until he lifts his hands.'],
      ['أدخِل ذراعًا تحت الذقن والأخرى خلف الرأس واقفل.', 'Slide the arm under the chin, the other behind the head, and lock.'],
      ['اعصر بالكوعين والصدر للأمام.', 'Squeeze elbows together and expand the chest.']
    ]),

  T('mma_wrestler_plan', 'mma', 'game_plan', 'intermediate',
    ['خطة المصارع: ضغط، إسقاط، سيطرة', 'Wrestler’s plan: pressure, takedown, control'],
    ['تضغط بالضربات لتغلق المسافة، وتثبّت الخصم على القفص وتُسقطه، وتكسب الجولة بالسيطرة والجراوند آند باوند.', 'Pressure with strikes to close distance, pin to the fence, take down and win the round with control and ground-and-pound.'],
    ['للاعب مصارعة أو جيو جيتسو أمام ضارب أفضل منه.', 'For a wrestler or grappler facing a better striker.'],
    [
      ['اضغط للأمام بالجاب والفينت، ولا تقف في مدى الضارب.', 'Walk forward behind jabs and feints; do not stand at the striker’s range.'],
      ['صِل إلى القفص أو إلى الكلينش.', 'Get to the fence or clinch.'],
      ['سلسلة محاولات إسقاط متواصلة حتى يسقط.', 'Chain takedowns until he goes down.'],
      ['تحكّم فيه من الأعلى واضرب وانتقل إلى الوضع الأفضل.', 'Control on top, strike and pass to better positions.'],
      ['إذا نهض، عُد به إلى القفص مجددًا.', 'If he stands, return him to the fence.']
    ])
);

/* ───────────── جودو ───────────── */
ALL.push(
  T('judo_kumikata_basic', 'judo', 'game_plan', 'beginner',
    ['كوميكاتا: المسكة الأساسية (كم وياقة)', 'Kumikata: standard sleeve-lapel grip'],
    ['اليد الساحبة (هيكيتي) على الكم عند الكوع، واليد الرافعة (تسوريتي) على الياقة. إنها أساس السيطرة على توازن الخصم.', 'Pulling hand (hikite) on the sleeve at the elbow, lifting hand (tsurite) on the lapel. The basis of controlling the opponent’s balance.'],
    ['في بداية كل تبادل، وفي تعليم المبتدئين قبل أي رمية.', 'At the start of every exchange, and for beginners before any throw.'],
    [
      ['امسك الياقة أولًا باليد الرافعة عند مستوى الصدر.', 'Take the lapel first with the lifting hand at chest level.'],
      ['خذ الكم تحت الكوع باليد الساحبة.', 'Take the sleeve below the elbow with the pulling hand.'],
      ['حافظ على وقفة معتدلة (شيزنتاي) والركبتان مثنيتان قليلًا.', 'Keep a natural upright posture (shizentai) with soft knees.'],
      ['طبّق الكوزوشي (إخلال التوازن) بالسحب والدفع قبل الرمية.', 'Work kuzushi (off-balancing) by pulling and pushing before throwing.'],
      ['هاجم خلال ثوانٍ من أخذ المسكة.', 'Attack within seconds of establishing the grip.']
    ],
    [['المسك دون هجوم لفترة يعرّضك لإنذار سلبية (شيدو).', 'Holding without attacking draws a passivity penalty (shido).']]),

  T('judo_grip_break', 'judo', 'defense', 'beginner',
    ['كسر مسكة الخصم', 'Breaking the opponent’s grip'],
    ['تفك مسكة الخصم المسيطرة بسرعة قبل أن يطبّق عليك الكوزوشي، وتأخذ مسكتك أنت.', 'Strip the opponent’s dominant grip before he can off-balance you, then take your own.'],
    ['عندما يأخذ الخصم مسكة ياقة عالية أو مسكة الظهر.', 'When the opponent secures a high collar or back grip.'],
    [
      ['تحكّم بكلتا يديك في رسغ اليد الممسكة بك.', 'Control the gripping wrist with both hands.'],
      ['اكسر المسكة بحركة حادة إلى الأسفل وإلى الخارج مع سحب الجسم للخلف.', 'Strip with a sharp downward-outward movement while turning the body away.'],
      ['خذ مسكتك فورًا قبل أن يعود.', 'Take your own grip immediately before he regrips.'],
      ['هاجم أو حرّك الخصم.', 'Attack or move him.']
    ],
    [['لا تكسر المسكة بذراع واحدة وأنت واقف بلا حركة.', 'Do not strip one-handed while standing static.']]),

  T('judo_ai_kenka_yotsu', 'judo', 'game_plan', 'intermediate',
    ['أي يوتسو وكنكا يوتسو (الجهة نفسها وعكسها)', 'Ai-yotsu vs kenka-yotsu grip strategy'],
    ['أي يوتسو: اللاعبان من الجهة نفسها (يمين ضد يمين). كنكا يوتسو: جهتان متعاكستان (يمين ضد يسار) ويكون الصراع على اليد الرافعة من الخارج.', 'Ai-yotsu: same stance (right vs right). Kenka-yotsu: opposite stances (right vs left), a fight for the outside lifting-hand grip.'],
    ['قبل المباراة عندما تعرف جهة الخصم.', 'Before the match once you know the opponent’s stance.'],
    [
      ['حدّد جهة الخصم في التبادل الأول.', 'Identify his stance in the first exchange.'],
      ['في أي يوتسو: اكسب مسكة الكم أولًا وسيطر على يده الرافعة.', 'In ai-yotsu: win the sleeve first and neutralise his lifting hand.'],
      ['في كنكا يوتسو: ضع يدك الرافعة فوق يده (من الخارج).', 'In kenka-yotsu: get your lifting hand on top/outside of his.'],
      ['اختر رميات تناسب الوضع: أوتشي ماتا وأوساوتو في أي يوتسو، سيوي ناجي وكوأوتشي في كنكا يوتسو.', 'Choose suitable throws: uchi-mata and osoto in ai-yotsu, seoi-nage and ko-uchi in kenka-yotsu.']
    ]),

  T('judo_ouchi_uchimata', 'judo', 'combination', 'intermediate',
    ['رينراكو: أوأوتشي جاري ← أوتشي ماتا', 'Renraku: o-uchi-gari to uchi-mata'],
    ['أوأوتشي جاري يجعل الخصم يسحب رجله للخلف وينقل وزنه للأمام، فتدخل بأوتشي ماتا مستغلًا رد فعله.', 'O-uchi-gari makes the opponent step back and lean forward, and uchi-mata enters on that reaction.'],
    ['في أي يوتسو ضد خصم يدافع بسحب رجله للخلف.', 'In ai-yotsu against an opponent who defends by withdrawing the leg.'],
    [
      ['كوزوشي للخلف وإلى الجانب باليدين.', 'Kuzushi back and to the side with both hands.'],
      ['أوأوتشي جاري: احصد رجله القريبة من الداخل.', 'O-uchi-gari: reap his near leg from the inside.'],
      ['يسحب رجله ويميل للأمام ليحافظ على توازنه.', 'He withdraws the leg and leans forward to recover.'],
      ['دُر بسرعة وأدخِل رجلك بين رجليه وارفع (أوتشي ماتا) مع سحب الكم.', 'Turn in quickly, drive your leg between his and lift (uchi-mata) with a strong sleeve pull.'],
      ['أكمل الرمية ودُر معه.', 'Complete the throw with rotation.']
    ]),

  T('judo_kouchi_seoi', 'judo', 'combination', 'intermediate',
    ['رينراكو: كوأوتشي جاري ← سيوي ناجي', 'Renraku: ko-uchi-gari to seoi-nage'],
    ['كوأوتشي يجعل الخصم يرفع قدمه ويندفع للأمام، فتستدير تحته بسيوي ناجي.', 'Ko-uchi makes him lift the foot and push forward, so you drop under him with seoi-nage.'],
    ['ضد خصم أطول أو في وضع كنكا يوتسو.', 'Against a taller opponent or in kenka-yotsu.'],
    [
      ['اسحب الخصم للأمام قليلًا.', 'Draw the opponent forward slightly.'],
      ['كوأوتشي جاري على كعب قدمه القريبة من الداخل.', 'Ko-uchi-gari sweeping the heel of his near foot from inside.'],
      ['يرفع قدمه ويتقدم للأمام.', 'He lifts the foot and comes forward.'],
      ['استدر تحته وأنت تثني ركبتيك (سيوي ناجي).', 'Turn in low with bent knees for seoi-nage.'],
      ['اسحب الكم وارمِه فوق كتفك.', 'Pull the sleeve and throw over the shoulder.']
    ]),

  T('judo_ouchi_kouchi', 'judo', 'combination', 'beginner',
    ['رينراكو: أوأوتشي جاري ← كوأوتشي جاري', 'Renraku: o-uchi-gari to ko-uchi-gari'],
    ['حصدتان من الداخل على رجلين مختلفتين، كلٌّ منهما تمهّد للأخرى.', 'Two inside reaps on different legs, each setting up the other.'],
    ['لتعليم الرينراكو للمبتدئين، وضد خصم يقف بقدمين متباعدتين.', 'Teaching renraku to beginners; against a wide-stanced opponent.'],
    [
      ['كوزوشي للخلف.', 'Kuzushi backward.'],
      ['أوأوتشي على رجله اليسرى (للاعب الأيمن).', 'O-uchi on his left leg (for a right-handed player).'],
      ['يسحب رجله ويضع وزنه على اليمنى.', 'He pulls the leg away, weight onto the right.'],
      ['كوأوتشي على قدمه اليمنى وادفعه للخلف.', 'Ko-uchi on his right foot and drive back.']
    ]),

  T('judo_uchimata_kenken', 'judo', 'attack', 'advanced',
    ['أوتشي ماتا كِن كِن (بالقفز)', 'Uchi-mata ken-ken (hopping)'],
    ['إذا قاوم الخصم أوتشي ماتا، تواصل القفز على رجل الارتكاز حتى يفقد توازنه.', 'If the opponent resists uchi-mata, hop on the supporting leg until his balance breaks.'],
    ['عندما تدخل الرمية لكن الخصم يبقى ثابتًا.', 'When the throw is in but the opponent is anchored.'],
    [
      ['ادخل بأوتشي ماتا ورجلك بين رجليه.', 'Enter uchi-mata with your leg between his.'],
      ['أبقِ رجلك الرافعة مرفوعة في الداخل ووزنه عليها.', 'Keep your reaping leg lifted inside with his weight on it.'],
      ['اقفز على رجل الارتكاز للأمام بخطوات صغيرة.', 'Hop forward on the supporting leg in small steps.'],
      ['مع كل قفزة اسحب الكم وأدِر رأسك للجهة المعاكسة.', 'With each hop pull the sleeve and turn your head away.'],
      ['أكمل الرمية عندما يفقد توازنه.', 'Finish once he loses balance.']
    ]),

  T('judo_uchimata_sukashi', 'judo', 'counter', 'advanced',
    ['أوتشي ماتا سوكاشي (تفادي ورد)', 'Uchi-mata sukashi'],
    ['تتفادى رجل الخصم الرافعة وتتركها تمرّ في الفراغ، ثم تقلبه في اتجاه حركته.', 'Evade the attacker’s reaping leg so it swings through air, then turn him over in the direction of his own momentum.'],
    ['ضد لاعب يعتمد على أوتشي ماتا.', 'Against a habitual uchi-mata thrower.'],
    [
      ['استشعر الدخول والرجل الرافعة قادمة بين رجليك.', 'Feel the entry as the reaping leg comes between yours.'],
      ['اضمم رجليك وحرّك حوضك للخلف لكي تمرّ رجله في الفراغ.', 'Close your legs and shift hips back so his leg swings through.'],
      ['أدِره بيديك في اتجاه حركته نفسه.', 'Rotate him with your hands in the direction he is already moving.'],
      ['أكمل على الأرض إذا لم يسقط على ظهره.', 'Continue into newaza if he does not land on his back.']
    ]),

  T('judo_osoto_gaeshi', 'judo', 'counter', 'intermediate',
    ['أوسوتو جايشي (رد الأوسوتو)', 'Osoto-gaeshi'],
    ['عندما يهاجم الخصم بأوسوتو جاري دون أن يُخلّ بتوازنك، تثبت وتردّ عليه بالرمية نفسها.', 'When the opponent attacks osoto-gari without breaking your balance, anchor and reverse it with the same throw.'],
    ['ضد أوسوتو جاري ضعيف الكوزوشي.', 'Against an osoto-gari with poor kuzushi.'],
    [
      ['اخفض حوضك واثنِ ركبتيك واثبت فور دخوله.', 'Drop your hips and knees and anchor as he enters.'],
      ['أمسكه قريبًا من صدرك.', 'Hold him tight to your chest.'],
      ['ارفع رجلك واحصد رجل ارتكازه.', 'Reap his supporting leg with yours.'],
      ['وجّهه للخلف على ظهره.', 'Drive him backward onto his back.']
    ]),

  T('judo_tachi_to_newaza', 'judo', 'transition', 'intermediate',
    ['التحول من الوقوف إلى الأرض (تاتشي واذا ← ني واذا)', 'Transition from tachi-waza to newaza'],
    ['بعد رمية لم تحقق إيبون، تنزل مباشرة إلى تثبيت (أوساي كومي) أو خنقة قبل أن يفلت الخصم.', 'After a throw that does not score ippon, follow straight down into a hold (osaekomi) or strangle before the opponent escapes.'],
    ['بعد أي رمية يسقط فيها الخصم على جنبه أو بطنه.', 'After any throw where the opponent lands on his side or front.'],
    [
      ['لا تترك الكم بعد الرمية.', 'Keep the sleeve grip after the throw.'],
      ['انزل مباشرة بجانب الخصم وصدرك على صدره.', 'Drop immediately beside him, chest to chest.'],
      ['ثبّت بكيسا جاتامي أو يوكو شيهو جاتامي.', 'Pin with kesa-gatame or yoko-shiho-gatame.'],
      ['حافظ على التثبيت ٢٠ ثانية للإيبون (١٠ ثوانٍ = وازاري).', 'Hold 20 seconds for ippon (10 seconds = waza-ari).']
    ],
    [['السرعة أهم من الشكل — فالحكم يمنح وقتًا قصيرًا في النيواذا.', 'Speed matters more than form — the referee allows little newaza time.']]),

  T('judo_turtle_attack', 'judo', 'attack', 'advanced',
    ['مهاجمة الخصم في وضع السلحفاة', 'Attacking the turtle'],
    ['الخصم على بطنه وركبتاه مضمومتان؛ تقلبه على ظهره للتثبيت أو تهاجم بخنقة من الخلف.', 'The opponent is face down on knees and elbows; turn him onto his back for a hold or attack a strangle from behind.'],
    ['بعد رمية فاشلة للخصم نزل بعدها ليحمي نفسه.', 'After the opponent drops to his knees defensively.'],
    [
      ['اتجه إلى جانب الخصم لا إلى أمامه.', 'Go to his side, not his front.'],
      ['أدخل يدك تحت ذراعه البعيدة وأمسك ياقته أو حزامه.', 'Thread a hand under his far arm and grip the lapel or belt.'],
      ['اقلبه على ظهره بتدوير جسمك (رول).', 'Roll him over by rotating your body.'],
      ['ثبّت فورًا أو هاجم بخنقة أوكوري إيري جيمي من الظهر.', 'Pin immediately or attack okuri-eri-jime from the back.']
    ])
);

/* ───────────── مصارعة ───────────── */
ALL.push(
  T('wrestling_double_leg', 'wrestling', 'attack', 'beginner',
    ['الدبل ليج (الرجلين)', 'Double leg takedown'],
    ['هجوم على الرجلين معًا بخطوة اختراق ودفع بالكتف.', 'Takedown on both legs using a penetration step and shoulder drive.'],
    ['ضد خصم يقف مستقيمًا أو يتقدم للأمام.', 'Against an upright opponent or one stepping forward.'],
    [
      ['مهّد للهجوم (هاند فايت أو سناب) لكي يرفع رأسه.', 'Set up with hand fighting or a snap so his head comes up.'],
      ['انزل بركبتيك مع إبقاء ظهرك معتدلًا.', 'Change levels with the knees, back straight.'],
      ['خطوة اختراق والركبة الأمامية تنزل بين رجليه.', 'Penetration step with the lead knee dropping between his feet.'],
      ['رأسك على جانب صدره ويداك خلف ركبتيه.', 'Head on the side of his chest, hands behind his knees.'],
      ['تقدّم برجلك الخلفية ودُر حول الزاوية (رن ذا كورنر) وأسقطه.', 'Step up with the trail leg, turn the corner and finish.']
    ],
    [['الرأس مرفوع والظهر مستقيم — لا تنحنِ.', 'Head up and back straight — do not bend over.']]),

  T('wrestling_single_leg', 'wrestling', 'attack', 'beginner',
    ['السنجل ليج (رجل واحدة)', 'Single leg takedown'],
    ['تمسك رجل الخصم الأمامية وترفعها، ثم تُنهي بالسحب أو الدوران أو التريب.', 'Grab the opponent’s lead leg, lift it and finish by running the pipe, turning or tripping.'],
    ['ضد خصم يمدّ رجله الأمامية أكثر من اللازم.', 'Against an opponent with an extended lead leg.'],
    [
      ['انزل وهاجم الرجل الأمامية ورأسك على جانبها الخارجي.', 'Drop and shoot to the lead leg with your head on the outside.'],
      ['اشبك يديك حول الرجل وانهض واقفًا.', 'Lock hands around the leg and come to your feet.'],
      ['ارفع الرجل بين فخذيك.', 'Lift the leg between your thighs.'],
      ['أنهِ: رن ذا بايب (دوران وسحب للأسفل) أو تريب لرجل الارتكاز.', 'Finish: run the pipe or trip the standing leg.']
    ]),

  T('wrestling_single_to_double', 'wrestling', 'combination', 'intermediate',
    ['سلسلة: سنجل ← دبل', 'Chain: single leg to double leg'],
    ['إذا دافع الخصم ضد السنجل بإبعاد رجله الأخرى، تترك الرجل وتمسك الرجلين.', 'If he defends the single by stepping the other leg back or wide, switch to the double.'],
    ['ضد دفاع السنجل بالحركة.', 'Against a single leg defended with movement.'],
    [
      ['هاجم بالسنجل ليج.', 'Shoot the single leg.'],
      ['عندما يدور مبتعدًا أو يضع وزنه على الرجل الأخرى، أدخل يدك الحرة خلف ركبته الأخرى.', 'As he circles or loads the other leg, reach the free hand behind his far knee.'],
      ['ادفع بالكتف في وسطه.', 'Drive the shoulder into his hips.'],
      ['دُر حول الزاوية وأسقطه.', 'Turn the corner and finish.']
    ]),

  T('wrestling_sprawl', 'wrestling', 'defense', 'beginner',
    ['السبرول (دفاع النزول)', 'Sprawl'],
    ['ترمي رجليك للخلف وتضع حوضك ووزنك على ظهر الخصم لكي توقف النزول.', 'Throw the legs back and drop hips and weight on the opponent’s upper back to stop the shot.'],
    ['ضد أي محاولة نزول على الرجلين.', 'Against any leg attack.'],
    [
      ['يداك تصدّان رأسه أو كتفيه (كروس فيس / فريم).', 'Hands frame his head or shoulders.'],
      ['ارمِ رجليك للخلف مع المباعدة بينهما.', 'Kick the legs back and wide.'],
      ['أنزل حوضك إلى الأرض واجعل وزنك عليه.', 'Drop your hips to the mat, weight on him.'],
      ['تحكّم في الرأس وانتقل إلى الفرونت هيدلوك أو دُر خلفه.', 'Control the head and move to front headlock or go behind.']
    ],
    [['الحوض للأسفل — لا للأعلى.', 'Hips down, not up.']]),

  T('wrestling_front_headlock', 'wrestling', 'combination', 'intermediate',
    ['سلسلة الفرونت هيدلوك', 'Front headlock series'],
    ['من السناب داون أو السبرول، تتحكم في رأس الخصم وذراعه وتختار: الدوران خلفه، أو القلب، أو الخنق (في الـMMA).', 'From a snap-down or sprawl, control head and arm and choose: spin behind, turn, or choke (in MMA).'],
    ['عندما يخفض الخصم رأسه أو يهاجم دون تمهيد.', 'When the opponent drops his head or shoots without a setup.'],
    [
      ['سناب داون: اسحب رأسه للأسفل من رقبته.', 'Snap down: pull his head down by the neck.'],
      ['أحكم الفرونت هيدلوك: ذراع حول الرأس والأخرى تمسك ذراعه فوق المرفق.', 'Lock the front headlock: one arm around the head, the other controlling his arm above the elbow.'],
      ['تحرّك بزاوية نحو جانب الذراع المحاصرة.', 'Move to the angle on the side of the trapped arm.'],
      ['دُر خلفه (سبين بيهايند) لتسجيل النقاط، أو في المصارعة الحرة: جاتور رول للتعريض.', 'Spin behind for points, or in freestyle use a gator roll for exposure.']
    ]),

  T('wrestling_ankle_pick', 'wrestling', 'attack', 'intermediate',
    ['أنكل بيك (سحب الكاحل)', 'Ankle pick'],
    ['تسحب رأس الخصم للأمام لكي يضع وزنه على رجله الأمامية، ثم تمسك كاحلها.', 'Pull the opponent’s head forward so he loads his lead leg, then pick that ankle.'],
    ['ضد خصم يقف مستقيمًا ووزنه على الرجل الأمامية.', 'Against an upright opponent with weight on the lead leg.'],
    [
      ['أمسك رقبته (كولار تاي) واسحبه للأمام.', 'Take a collar tie and pull him forward.'],
      ['خطوة جانبية وانزل.', 'Step to the side and level change.'],
      ['أمسك الكاحل وادفع رأسه للخلف باليد الممسكة برقبته.', 'Grab the ankle while pushing the head back with the collar hand.'],
      ['يسقط على ظهره أو جنبه — فتحكّم فيه.', 'He falls to his back or side — take control.']
    ]),

  T('wrestling_arm_drag', 'wrestling', 'attack', 'intermediate',
    ['آرم دراج (سحب الذراع) إلى الظهر', 'Arm drag to the back'],
    ['تسحب ذراع الخصم عبر جسمك وتصل إلى جانبه أو ظهره.', 'Drag the opponent’s arm across your body to get to his side or back.'],
    ['عندما يمدّ الخصم يده للإمساك أو يدفع.', 'When the opponent reaches or pushes.'],
    [
      ['أمسك رسغه باليد المعاكسة.', 'Grab his wrist with your opposite hand.'],
      ['اليد الأخرى تمسك فوق المرفق (الترايسبس).', 'Your other hand grips above the elbow (triceps).'],
      ['اسحب الذراع عبر جسمك واخطُ إلى الخارج.', 'Pull the arm across and step outside.'],
      ['انتقل إلى جانبه وخذ ظهره أو أسقطه.', 'Come to his side, take the back or finish a takedown.']
    ]),

  T('wrestling_duck_under', 'wrestling', 'attack', 'intermediate',
    ['داك أندر (الدخول تحت الذراع)', 'Duck under'],
    ['تُدخل رأسك تحت ذراع الخصم الممسكة برقبتك وتخرج خلفه.', 'Duck your head under the opponent’s arm that is tying your neck and come out behind him.'],
    ['عندما يمسك الخصم كولار تاي ويدفع.', 'When the opponent has a collar tie and is leaning in.'],
    [
      ['ارفع مرفق ذراعه الممسكة برقبتك.', 'Lift the elbow of his collar-tie arm.'],
      ['انزل وأدخل رأسك تحت الذراع.', 'Drop and slide your head under the arm.'],
      ['رأسك يدفع ذراعه للأعلى وأنت تدور.', 'Your head drives his arm up as you circle.'],
      ['أحكم القفل على وسطه من الخلف (ريير بودي لوك) وأسقطه.', 'Lock a rear body lock and take him down.']
    ]),

  T('wrestling_gut_wrench', 'wrestling', 'attack', 'intermediate',
    ['جت رنش (القلب من الأرض)', 'Gut wrench (par terre)'],
    ['في الوضع الأرضي (بار تير) تشبك يديك حول وسط الخصم وتقلبه على ظهره للتعريض.', 'In par terre, lock hands around the opponent’s waist and turn him through danger for exposure points.'],
    ['في المصارعة الحرة والرومانية عندما يكون الخصم على بطنه أو ركبتيه.', 'In freestyle and Greco when the opponent is on his stomach or knees.'],
    [
      ['اتجه إلى جانبه واشبك يديك حول وسطه أسفل الأضلاع.', 'Go to his side and lock hands around his waist below the ribs.'],
      ['صدرك ملتصق بجنبه وركبتاك قريبتان.', 'Chest tight to his side, knees close.'],
      ['ارفع وسطه ودُر فوقه بجسمك في اتجاه رأسه.', 'Lift his hips and roll across toward his head.'],
      ['واصل الدوران إذا أمكن قلبه مرة أخرى.', 'Continue rolling for repeat turns.']
    ]),

  T('wrestling_leg_lace', 'wrestling', 'attack', 'advanced',
    ['ليج ليس (قفل الرجلين) في المصارعة الحرة', 'Leg lace (freestyle)'],
    ['تقفل رجلي الخصم معًا من الوضع الأرضي وتقلبه مرات متتالية للتعريض.', 'Lock the opponent’s ankles from par terre and roll him repeatedly for exposure.'],
    ['المصارعة الحرة فقط (الرومانية يُمنع فيها مسك الرجلين).', 'Freestyle only (Greco-Roman forbids holds below the waist).'],
    [
      ['اتجه نحو رجلي الخصم وهو على بطنه.', 'Move to the opponent’s legs while he is on his stomach.'],
      ['اقفل كاحليه بين ذراعيك وصدرك (أو بيدين مشبوكتين).', 'Lock his ankles between your arms and chest.'],
      ['ارفع رجليه وتدحرج على جنبك.', 'Lift his legs and roll to your side.'],
      ['كل لفة كاملة = نقطتين تعريض.', 'Each full roll scores 2 exposure points.']
    ]),

  T('wrestling_greco_body_lock', 'wrestling', 'attack', 'advanced',
    ['الرومانية: بودي لوك ورمي', 'Greco-Roman: body lock and throw'],
    ['تشبك يديك حول وسط الخصم من الأمام، ثم ترفعه وترميه بتقويس الظهر (سوبلكس) أو بالدوران.', 'Lock around the opponent’s waist, lift and throw with a back arch (suplex) or turn.'],
    ['في المصارعة الرومانية عندما تكسب دبل أندرهوك.', 'In Greco-Roman when you win double underhooks.'],
    [
      ['اكسب الأندرهوكس الاثنين واشبك يديك خلف ظهره.', 'Win double underhooks and lock hands behind his back.'],
      ['اسحب وسطه إلى وسطك (هيب تو هيب).', 'Pull his hips into yours.'],
      ['انزل بالركب تحت مركز ثقله.', 'Drop your hips below his centre of mass.'],
      ['ارفعه برجليك وقوّس ظهرك وأدِر رأسك إلى الجانب.', 'Lift with the legs, arch and turn your head to the side.'],
      ['اهبط فوقه وحافظ على التعريض.', 'Land on top and hold the exposure.']
    ],
    [['رمية عالية الخطورة — تُعلَّم على مرتبة وبعد إتقان الأساسيات.', 'High-risk throw — teach on crash mats after fundamentals are solid.']]),

  T('wrestling_hand_fight_plan', 'wrestling', 'game_plan', 'intermediate',
    ['خطة الضغط والهاند فايت', 'Hand-fighting pressure plan'],
    ['تضغط للأمام وتكسب معركة اليدين بحيث يتعب الخصم ويتراجع (سلبية) فتنفتح فرص النزول.', 'Walk forward and win the hand fight so the opponent tires and backs up (passivity), creating takedown openings.'],
    ['ضد خصم أقل لياقة أو يفضّل الانتظار.', 'Against a less-fit opponent or a counter wrestler.'],
    [
      ['تقدّم مستمر للأمام وسيطرة على المنتصف.', 'Constant forward steps and control of the centre.'],
      ['اكسب مسكة الرسغ والكولار تاي.', 'Win wrist control and collar ties.'],
      ['سناب داون متكرر لكي يرفع رأسه.', 'Repeated snap-downs to make him lift his head.'],
      ['هاجم عندما يتراجع أو يرفع رأسه.', 'Shoot when he retreats or lifts his head.'],
      ['في المصارعة الحرة والرومانية: دفعه خارج منطقة الحماية يمنحك نقطة السلبية/الخروج.', 'In freestyle/Greco, pushing him out of the zone earns passivity/step-out points.']
    ])
);

/* ───────────── كاراتيه (كوميتيه) ───────────── */
ALL.push(
  T('karate_kizami_gyaku', 'karate', 'combination', 'beginner',
    ['كيزامي زوكي ← جياكو زوكي', 'Kizami-zuki to gyaku-zuki'],
    ['لكمة أمامية سريعة تغلق المسافة أو تشتت الخصم، تليها لكمة عكسية بقوة الحوض — أشهر تركيبة في الكوميتيه.', 'A fast lead punch closes distance or distracts, followed by a hip-driven reverse punch — the most common kumite combination.'],
    ['من المسافة المتوسطة عندما يردّ الخصم على الكيزامي بالصد.', 'From mid range when the opponent reacts to the kizami by blocking.'],
    [
      ['من الكاماي، انزلاق للأمام مع كيزامي زوكي جودان.', 'From kamae, slide forward with kizami-zuki jodan.'],
      ['اسحب اليد الأمامية (هيكيتي) وأنت تدير حوضك.', 'Pull the lead hand back (hikite) as the hips rotate.'],
      ['جياكو زوكي تشودان أو جودان بتحكم (كيمي).', 'Gyaku-zuki chudan or jodan with control (kime).'],
      ['زانشين: عد إلى المسافة مع استمرار التركيز.', 'Zanshin: return to distance with continued awareness.']
    ],
    [['اللكمة المسجِّلة تحتاج إلى تحكم ومسافة صحيحة وزانشين.', 'A scoring punch needs control, correct distance and zanshin.']]),

  T('karate_deai_gyaku', 'karate', 'counter', 'intermediate',
    ['ديآي: جياكو زوكي لحظة دخول الخصم', 'Deai: gyaku-zuki on the opponent’s entry'],
    ['تضرب في اللحظة نفسها التي يبدأ فيها الخصم هجومه (سين نو سين) قبل أن تصل لكمته.', 'Strike at the very moment the opponent starts his attack (sen no sen), before his technique arrives.'],
    ['ضد خصم يهاجم بإيقاع متوقع أو بخطوة كبيرة.', 'Against an opponent with a predictable rhythm or big step-in.'],
    [
      ['حافظ على المسافة عند حدّ مدى هجومه.', 'Hold distance at the edge of his attack range.'],
      ['اقرأ بداية الحركة (الكتف أو الرجل الأمامية).', 'Read the start of movement (shoulder or lead foot).'],
      ['انزل قليلًا واضرب جياكو زوكي تشودان وأنت ثابت في مكانك.', 'Drop slightly and fire gyaku-zuki chudan on the spot.'],
      ['اخرج بزاوية أو تراجع للخلف.', 'Exit on an angle or back out.']
    ]),

  T('karate_jodan_mawashi', 'karate', 'attack', 'intermediate',
    ['خداع باللكمة ← جودان ماواشي جيري (٣ نقاط)', 'Punch feint to jodan mawashi-geri (3 points)'],
    ['يرفع الخصم الجارد أو يتراجع أمام خداع اللكمة، فتسجّل الركلة الدائرية للرأس إيبون (٣ نقاط) وفق قانون WKF.', 'The opponent reacts to a punch feint and the roundhouse to the head scores ippon (3 points) under WKF rules.'],
    ['ضد خصم يردّ على اللكمات بالصد العالي أو بالتراجع للخلف في خط مستقيم.', 'Against an opponent who high-blocks punches or retreats in a straight line.'],
    [
      ['خداع كيزامي زوكي.', 'Feint a kizami-zuki.'],
      ['ارفع ركبة الرجل الأمامية أو الخلفية عاليًا وإلى الجانب.', 'Chamber the knee high and to the side.'],
      ['دُر على رجل الارتكاز واضرب الرأس بمشط القدم بتحكم.', 'Pivot on the supporting foot and strike the head with the instep under control.'],
      ['أعِد رجلك وحافظ على الزانشين.', 'Retract and show zanshin.']
    ]),

  T('karate_kizami_chudan_geri', 'karate', 'combination', 'intermediate',
    ['كيزامي زوكي ← تشودان ماواشي جيري (نقطتين)', 'Kizami-zuki to chudan mawashi-geri (2 points)'],
    ['اللكمة الأمامية ترفع جارد الخصم، والركلة إلى البطن تسجّل وازاري (نقطتين).', 'The lead punch lifts the guard and the body kick scores waza-ari (2 points).'],
    ['ضد خصم يرفع يديه أمام اللكمات.', 'Against an opponent who raises his hands to punches.'],
    [
      ['كيزامي زوكي جودان.', 'Kizami-zuki jodan.'],
      ['بينما يصد للأعلى، ارفع الركبة الخلفية.', 'As he blocks high, chamber the rear knee.'],
      ['ماواشي جيري تشودان على البطن أو الجنب.', 'Mawashi-geri chudan to the stomach or side.'],
      ['زانشين.', 'Zanshin.']
    ]),

  T('karate_sweep_score', 'karate', 'attack', 'advanced',
    ['آشي باراي (كنس) ← تقنية على الأرض', 'Ashi-barai sweep to a finishing technique'],
    ['تكنس رجل الخصم الأمامية، وعندما يسقط تسجّل تقنية بتحكم = إيبون (٣ نقاط).', 'Sweep the opponent’s lead foot and score a controlled technique on the fallen opponent for ippon (3 points).'],
    ['ضد خصم وزنه على رجله الأمامية أو يقف ثابتًا.', 'Against a front-weighted or static opponent.'],
    [
      ['أمسك كم الخصم أو ذراعه (مسموح لحظيًا لأداء التقنية).', 'Take a brief grip on the sleeve or arm (allowed momentarily for the technique).'],
      ['اكنس رجله الأمامية من الخارج إلى الداخل عند الكاحل.', 'Sweep his lead ankle from outside in.'],
      ['اسحب الذراع نحوك ليسقط.', 'Pull the arm to take him down.'],
      ['جياكو زوكي أو لكمة للأسفل بتحكم فورًا.', 'Immediately deliver a controlled downward gyaku-zuki.']
    ]),

  T('karate_kick_counter', 'karate', 'counter', 'intermediate',
    ['خطوة للخلف ثم جياكو زوكي ضد الركلة', 'Step back and gyaku-zuki vs a kick'],
    ['تجعل ركلة الخصم تقصر عن الهدف بخطوة للخلف، وتردّ بجياكو زوكي وهو يُنزل رجله.', 'Let the kick fall short with a step back and counter with gyaku-zuki as the leg lands.'],
    ['ضد لاعب يعتمد على الركلات الدائرية.', 'Against a roundhouse-kick specialist.'],
    [
      ['حافظ على مسافة أبعد قليلًا.', 'Keep slightly long distance.'],
      ['مع ركلته، انزلق للخلف.', 'On his kick, slide back.'],
      ['وهو يُنزل رجله، انزلق للأمام.', 'As his foot lands, slide forward.'],
      ['جياكو زوكي تشودان.', 'Gyaku-zuki chudan.']
    ]),

  T('karate_senshu_plan', 'karate', 'game_plan', 'intermediate',
    ['خطة المسافة والسينشو', 'Distance and senshu plan'],
    ['في قانون WKF تمنح أول نقطة دون رد من الخصم "سينشو" (أفضلية عند التعادل)، لذا تبدأ الخطة بمسافة محسوبة وهدفها أول نقطة نظيفة.', 'Under WKF rules the first unopposed point gives senshu (tie-break advantage), so the plan starts with controlled distance and aiming for the first clean score.'],
    ['في مباريات الكوميتيه ذات الـ٣ دقائق.', 'In three-minute kumite bouts.'],
    [
      ['أول ٣٠ ثانية: قراءة إيقاع الخصم وتوقيته.', 'First 30 seconds: read his rhythm and timing.'],
      ['هاجم بتقنية واحدة واثقة لأول نقطة.', 'Attack with one committed technique for the first point.'],
      ['بعد السينشو: مسافة وحركة وكاونتر.', 'After senshu: distance, movement and counters.'],
      ['إذا كنت متأخرًا: أكثِر من الخداع والهجمات المركّبة.', 'If behind: increase feints and combination attacks.'],
      ['آخر ١٥ ثانية: لا تهرب — فالهروب قد يُعاقَب عليه وتخسر السينشو.', 'Final 15 seconds: avoid fleeing — it can be penalised and cost senshu.']
    ])
);

/* ───────────── تايكوندو ───────────── */
ALL.push(
  T('taekwondo_bandal', 'taekwondo', 'attack', 'beginner',
    ['بندال تشاجي بالرجل الأمامية للجذع', 'Front-leg bandal chagi to the trunk'],
    ['ركلة دائرية سريعة بالرجل الأمامية على واقي الصدر (نقطتين حسب قانون World Taekwondo).', 'A fast lead-leg roundhouse to the trunk protector (2 points under World Taekwondo rules).'],
    ['الركلة الأساسية للتسجيل؛ عندما يكون الخصم في وقفة مغلقة وعلى مسافة قريبة.', 'The basic scoring kick; when the opponent is in closed stance at close range.'],
    [
      ['من الوقفة الجانبية، خطوة صغيرة أو انزلاق للمسافة.', 'From side stance, take a small step or slide into range.'],
      ['ارفع الركبة الأمامية بسرعة.', 'Snap the lead knee up.'],
      ['أدِر رجل الارتكاز واضرب الواقي بمشط القدم.', 'Pivot the supporting foot and hit the protector with the instep.'],
      ['عد إلى الوقفة فورًا.', 'Recover to stance immediately.']
    ]),

  T('taekwondo_double_kick', 'taekwondo', 'combination', 'intermediate',
    ['دوبال دانجسانج (ركلة مزدوجة)', 'Dubal dangsang (double roundhouse)'],
    ['ركلتان دائريتان متتاليتان برجلين مختلفتين في الهواء أو بقفزة، تلاحق بهما الخصم عندما يتراجع.', 'Two alternating roundhouse kicks in quick succession, chasing the opponent as he retreats.'],
    ['ضد خصم يتراجع للخلف بعد الركلة الأولى.', 'Against an opponent who backs away from the first kick.'],
    [
      ['بندال بالرجل الخلفية للجذع.', 'Rear-leg bandal to the trunk.'],
      ['وأنت تُنزلها، أطلق الرجل الأخرى بقفزة.', 'As it lands, launch the other leg with a hop.'],
      ['بندال ثانٍ للجذع أو للرأس.', 'Second bandal to the trunk or head.'],
      ['عد إلى الوقفة.', 'Recover.']
    ]),

  T('taekwondo_cut_kick', 'taekwondo', 'defense', 'beginner',
    ['كت كيك (ركلة القطع الأمامية)', 'Cut kick (front-leg push)'],
    ['ترفع الرجل الأمامية وتقطع دخول الخصم بدفعة في الجذع أو الحوض.', 'Lift the lead leg and cut off the opponent’s entry with a push to the trunk or hips.'],
    ['ضد خصم يهاجم للأمام أو يحضّر ركلة خلفية.', 'Against an opponent rushing in or chambering a rear-leg kick.'],
    [
      ['اقرأ الخطوة الأولى للخصم.', 'Read his first step.'],
      ['ارفع الركبة الأمامية مباشرة.', 'Lift the lead knee immediately.'],
      ['ادفع بباطن القدم في جذعه.', 'Push with the sole into his trunk.'],
      ['تابع ببندال أو عد إلى وضعك.', 'Follow with a bandal or reset.']
    ]),

  T('taekwondo_back_kick_counter', 'taekwondo', 'counter', 'intermediate',
    ['دويت تشاجي (ركلة خلفية) كاونتر', 'Dwit chagi (back kick) counter'],
    ['ركلة خلفية دوّارة إلى الجذع أثناء هجوم الخصم. الركلة الدوّارة إلى الجذع تُحتسب بـ٤ نقاط.', 'A spinning back kick to the trunk as the opponent attacks. A turning kick to the trunk scores 4 points.'],
    ['ضد خصم يهاجم ببندال بالرجل الخلفية في خط مستقيم.', 'Against rear-leg bandal attacks in a straight line.'],
    [
      ['حافظ على وقفة مغلقة ومسافة متوسطة.', 'Hold closed stance at mid range.'],
      ['مع بداية ركلته، دُر على الرجل الأمامية وعينك على الهدف.', 'As he starts his kick, spin on the lead foot with eyes on target.'],
      ['ادفع الكعب في خط مستقيم نحو جذعه.', 'Drive the heel straight into his trunk.'],
      ['أكمل الدوران وعد إلى الوقفة.', 'Complete the turn and recover.']
    ]),

  T('taekwondo_front_head_kick', 'taekwondo', 'attack', 'advanced',
    ['ركلة الرأس بالرجل الأمامية بعد خداع', 'Front-leg head kick after a feint'],
    ['تخدع بركلة للجذع بحيث يُنزل الخصم يديه أو يصد في الأسفل، ثم تركل الرأس بالرجل نفسها (٣ نقاط).', 'Feint a trunk kick so the opponent lowers his guard, then kick the head with the same leg (3 points).'],
    ['ضد خصم يصد ركلات الجذع بيديه.', 'Against an opponent who arm-blocks trunk kicks.'],
    [
      ['ارفع الركبة الأمامية كأنها بندال للجذع.', 'Chamber the lead knee as if for a trunk bandal.'],
      ['أوقفها لحظة وانتظر رد الفعل.', 'Pause briefly for the reaction.'],
      ['أكمل للأعلى: بندال أو نيريو تشاجي (ركلة نازلة) على الرأس.', 'Continue upward: bandal or naeryo chagi (axe kick) to the head.'],
      ['عد إلى الوقفة.', 'Recover.']
    ]),

  T('taekwondo_spinning_hook', 'taekwondo', 'counter', 'advanced',
    ['دوي هوريو تشاجي (ركلة خطافية دوّارة للرأس)', 'Dwi huryeo chagi (spinning hook to the head)'],
    ['ركلة خطافية دوّارة للرأس — الركلة الدوّارة للرأس تُحتسب بـ٥ نقاط.', 'A spinning hook kick to the head — a turning kick to the head scores 5 points.'],
    ['ضد خصم يتقدم ويداه منخفضتان أو يطارد.', 'Against an opponent entering with a low guard or chasing.'],
    [
      ['تراجع خطوة أو انتظر في الوقفة المغلقة.', 'Step back or wait in closed stance.'],
      ['دُر على الرجل الأمامية وعينك تسبق.', 'Spin on the lead foot, eyes first.'],
      ['مدّ رجلك واسحب الكعب على جانب الرأس.', 'Extend the leg and sweep the heel across the head.'],
      ['أكمل الدوران وعد إلى الوقفة.', 'Complete the turn and recover.']
    ]),

  T('taekwondo_cut_rear_bandal', 'taekwondo', 'combination', 'intermediate',
    ['كت كيك ← بندال بالرجل الخلفية', 'Cut kick to rear bandal'],
    ['الكت كيك يوقف الخصم أو يعيده للخلف، والبندال الخلفي يصيبه وهو يستعيد توازنه.', 'The cut kick stops or pushes him back, and the rear bandal lands while he regains balance.'],
    ['ضد خصم يميل إلى الضغط للأمام.', 'Against a forward-pressing opponent.'],
    [
      ['كت كيك في الجذع.', 'Cut kick to the trunk.'],
      ['أنزل رجلك للأمام قريبًا منه.', 'Land the foot forward, close to him.'],
      ['بندال بالرجل الخلفية للجذع.', 'Rear-leg bandal to the trunk.'],
      ['عد إلى الوقفة.', 'Recover.']
    ]),

  T('taekwondo_stance_plan', 'taekwondo', 'game_plan', 'intermediate',
    ['خطة الوقفة المفتوحة والمغلقة', 'Open vs closed stance plan'],
    ['الوقفة المغلقة: اللاعبان يتقدمان بالرجل نفسها (الصدران للجهة نفسها)، والمفتوحة: رجلان أماميتان مختلفتان. لكل وضع ركلات أسهل من غيرها.', 'Closed stance: both players lead with the same leg; open stance: opposite leads. Each opens different kicks.'],
    ['تحليل الخصم في أول جولة.', 'Analysing the opponent in round 1.'],
    [
      ['في الوقفة المغلقة: بندال بالرجل الأمامية على البطن، ودويت تشاجي كاونتر.', 'Closed stance: lead-leg bandal to the stomach and dwit chagi counters.'],
      ['في الوقفة المفتوحة: بندال بالرجل الخلفية على الصدر/البطن المفتوح، وركلات للراس.', 'Open stance: rear-leg bandal to the open chest/stomach and head kicks.'],
      ['غيّر الوقفة بخطوة (ستانس سويتش) لكي تجبره على الوضع الذي في صالحك.', 'Switch stance with a step to force the alignment that favours you.'],
      ['خطط لكل جولة على حدة: الجولات تُحسب منفصلة (الفوز بأفضل ٢ من ٣).', 'Plan round by round: rounds are scored separately (best of three).']
    ]),

  T('taekwondo_step_back_counter', 'taekwondo', 'counter', 'beginner',
    ['خطوة للخلف ثم بندال مضاد', 'Step-back counter bandal'],
    ['تتراجع خطوة لكي تقصر ركلة الخصم عن الهدف، وتردّ ببندال وهو لا يزال يُنزل رجله.', 'Step back so the opponent’s kick falls short, then counter with a bandal while his foot is landing.'],
    ['ضد خصم يهاجم بركلة واحدة كبيرة.', 'Against an opponent throwing single committed kicks.'],
    [
      ['خطوة انزلاق للخلف بالرجل الخلفية.', 'Slide back with the rear foot.'],
      ['تقصر ركلته عن الهدف.', 'His kick falls short.'],
      ['وجّه بندال إلى الجذع وهو يهبط.', 'Bandal to the trunk as he lands.']
    ])
);

/* ───────────── مبارزة ───────────── */
ALL.push(
  T('fencing_direct_lunge', 'fencing', 'attack', 'beginner',
    ['هجوم مباشر بالطعنة (لانج)', 'Direct attack with a lunge'],
    ['هجوم بسيط في خط مستقيم: تمتد الذراع أولًا ثم الطعنة.', 'A simple straight-line attack: arm extends first, then the lunge.'],
    ['عندما يتقدم الخصم دون انتباه أو تكون المسافة مناسبة.', 'When the opponent steps forward carelessly or distance is right.'],
    [
      ['من وقفة الإن جارد، حدد مسافة الطعنة.', 'From en garde, judge lunge distance.'],
      ['مدّ ذراعك ووجّه سنّ السلاح نحو الهدف.', 'Extend the arm with the point threatening the target.'],
      ['ادفع بالرجل الخلفية واطعن بالرجل الأمامية.', 'Push off the back leg and lunge with the front leg.'],
      ['عد إلى الإن جارد بسرعة.', 'Recover quickly to en garde.']
    ],
    [['الذراع قبل الرجل — فهذا ما يمنح الأولوية في الشيش والسيف.', 'Hand before foot — it establishes right of way in foil and sabre.']]),

  T('fencing_parry_riposte', 'fencing', 'counter', 'beginner',
    ['صد ٤ (كارت) ورد مباشر', 'Parry 4 (quarte) and riposte'],
    ['تصد هجوم الخصم على الخط الداخلي وتردّ فورًا باللمسة — تنتقل الأولوية إليك بعد الصد.', 'Parry the attack in the inside line and riposte immediately — right of way passes to you after the parry.'],
    ['ضد الهجوم المباشر على الصدر من الجهة الداخلية.', 'Against direct attacks to the inside line.'],
    [
      ['انتظر الهجوم في الإن جارد مع السيطرة على المسافة.', 'Wait in en garde with controlled distance.'],
      ['حرّك سلاحك للداخل واضرب شفرة الخصم بالجزء القوي من شفرتك.', 'Move the blade inside and meet his blade with your forte.'],
      ['مدّ ذراعك فورًا باللمسة (ريبوست).', 'Extend immediately for the riposte.'],
      ['عد إلى الإن جارد.', 'Recover to en garde.']
    ]),

  T('fencing_disengage', 'fencing', 'attack', 'intermediate',
    ['هجوم بالتحويل (ديسإنجيج)', 'Attack with a disengage'],
    ['عندما يحاول الخصم الإمساك بسلاحك أو ضربه، تمرّ من تحت شفرته إلى الخط الآخر وتطعن.', 'When the opponent tries to engage or beat your blade, pass under it to the other line and hit.'],
    ['ضد خصم يبحث عن الشفرة (يفضّل أداء بيت أو إنجيجمنت).', 'Against an opponent who seeks the blade.'],
    [
      ['قلّص المسافة ودع الخصم يبحث عن شفرتك.', 'Close distance and let him look for your blade.'],
      ['بينما يحرّك شفرته، مرّر السن من تحتها بحركة لولبية صغيرة.', 'As his blade moves, pass your point under it in a small spiral.'],
      ['مدّ ذراعك في الخط المفتوح.', 'Extend into the open line.'],
      ['اطعن.', 'Lunge.']
    ]),

  T('fencing_one_two', 'fencing', 'attack', 'intermediate',
    ['هجوم مركّب: خداع وتحويل (وان - تو)', 'Compound attack: feint-disengage (one-two)'],
    ['خداع بتهديد خط ما ليصدّ الخصم، ثم تتحول إلى الخط الآخر وتطعن.', 'Threaten one line to draw a parry, then disengage into the other line and hit.'],
    ['ضد خصم يصد بسرعة ويرد (يكثر من الصد).', 'Against a fast parry-riposte fencer.'],
    [
      ['مدّ ذراعك مهدِّدًا الخط الداخلي (الخداع).', 'Extend to threaten the inside line (feint).'],
      ['يتحرك الخصم للصد.', 'He moves to parry.'],
      ['حوّل السن إلى الخط الخارجي من تحت شفرته.', 'Disengage under his blade to the outside line.'],
      ['اطعن في نفس اللحظة.', 'Lunge on the disengage.']
    ],
    [['يجب أن يكون الخداع مقنعًا — الذراع ممدودة فعلًا.', 'The feint must be convincing — a real extension.']]),

  T('fencing_beat_attack', 'fencing', 'attack', 'beginner',
    ['هجوم بضربة على الشفرة (بيت)', 'Beat attack'],
    ['تضرب شفرة الخصم ضربة حادة لتبعدها وتنتزع الأولوية، ثم تهاجم مباشرة.', 'A sharp beat on the opponent’s blade clears it and takes right of way, followed by an immediate attack.'],
    ['ضد خصم يمدّ ذراعه أو سلاحه في خط (point in line).', 'Against an opponent with arm extended or point in line.'],
    [
      ['قلّص المسافة.', 'Close distance.'],
      ['اضرب شفرته بشفرتك على جزئها الضعيف.', 'Beat his blade on its weak part with yours.'],
      ['مدّ ذراعك مباشرة.', 'Extend immediately.'],
      ['اطعن أو نفّذ فلاش (في الشيش والإيبيه).', 'Lunge, or flèche in foil and épée.']
    ]),

  T('fencing_stop_hit', 'fencing', 'counter', 'advanced',
    ['الضربة المضادة الموقِفة (ستوب هيت)', 'Stop hit (counter-attack)'],
    ['تلمس الخصم أثناء تمهيده أو هجومه المركب. في الشيش والسيف يجب أن تسبق الحركة النهائية للهجوم بزمن واضح، وفي الإيبيه تُحتسب اللمسة لمن يلمس أولًا.', 'Hit into the opponent’s preparation or compound attack. In foil and sabre it must clearly precede the final action; in épée the first hit scores.'],
    ['ضد خصم يمهّد بخطوات طويلة أو يكثر من الخداع.', 'Against long preparations or excessive feints.'],
    [
      ['حافظ على المسافة وراقب التمهيد.', 'Keep distance and watch the preparation.'],
      ['مع أول حركة غير هجومية (خطوة أو خداع)، مدّ ذراعك.', 'On his first non-attacking movement (step or feint), extend.'],
      ['المس الهدف الأقرب (الذراع في الإيبيه والسيف).', 'Hit the nearest target (the arm in épée and sabre).'],
      ['تراجع بسرعة خارج المسافة.', 'Retreat out of distance.']
    ]),

  T('fencing_distance_plan', 'fencing', 'game_plan', 'intermediate',
    ['لعب المسافة (سحب الخصم وكسر الإيقاع)', 'Distance play (drawing and breaking rhythm)'],
    ['تتحكم في المسافة بالتقدم والتراجع لكي تجبر الخصم على الهجوم من بعيد أو تباغته في المسافة الخاطئة.', 'Control distance with advances and retreats to force the opponent to attack short or to catch him at the wrong distance.'],
    ['في أي نزال، خصوصًا ضد خصم أسرع أو أطول.', 'Every bout, especially against a faster or taller fencer.'],
    [
      ['تقدّم وتراجع بخطوات مختلفة الطول لكي تكسر إيقاعه.', 'Advance and retreat with varied step lengths to break his rhythm.'],
      ['استدرج هجومه بخطوة للخلف في اللحظة الأخيرة لكي يقصر عن الهدف.', 'Draw his attack and retreat at the last moment to make him fall short.'],
      ['هاجم وهو يعود إلى وضعه (ريميز أو ريبريز).', 'Attack while he recovers (remise or reprise).'],
      ['قرب خط التحذير في نهاية المضمار، لا تتراجع أكثر — هاجم أو صُدّ.', 'Near the rear warning line, stop retreating — attack or parry.']
    ]),

  T('fencing_fleche', 'fencing', 'attack', 'advanced',
    ['الفلاش (الهجوم الطائر)', 'Flèche'],
    ['هجوم مفاجئ بالجري: تمتد الذراع وتتجاوز الرجل الخلفية الأمامية، وتكون اللمسة قبل أن تلمس الرجل الخلفية الأرض. ممنوع في السيف.', 'A running attack: arm extends and the back leg crosses in front, hitting before the rear foot lands. Not allowed in sabre.'],
    ['في الشيش والإيبيه ضد خصم يتراجع ببطء أو من مسافة متوسطة.', 'In foil and épée against a slow retreater or from mid distance.'],
    [
      ['افرد الذراع أولًا.', 'Extend the arm first.'],
      ['ميّل الوزن للأمام على الرجل الأمامية.', 'Shift weight over the front leg.'],
      ['اندفع بالرجل الأمامية بينما تتجاوزها الخلفية.', 'Explode off the front leg as the back leg crosses.'],
      ['المس وواصل الجري بجانب الخصم دون تصادم.', 'Hit and run past the opponent without contact.']
    ]),

  T('fencing_second_intention', 'fencing', 'counter', 'advanced',
    ['النية الثانية (سكند إنتنشن)', 'Second intention'],
    ['تنفّذ هجومًا مقصودًا ليفشل لكي تستدرج كاونتر أو صدًّا وردًّا من الخصم، وأنت مستعد لصدّه والرد (كاونتر ريبوست أو صد للستوب هيت).', 'Make a deliberate false attack to draw the opponent’s counter-attack or parry-riposte, then parry it and score.'],
    ['ضد خصم يفضّل الستوب هيت أو الصد والرد.', 'Against habitual counter-attackers or parry-riposters.'],
    [
      ['نفّذ هجومًا غير مكتمل (خطوة وتمديد غير كامل).', 'Make a half-committed false attack.'],
      ['يردّ الخصم بكاونتر أو بصد ورد.', 'He counter-attacks or parries and ripostes.'],
      ['صُدّ حركته (كاونتر باري).', 'Parry his action.'],
      ['ردّ فورًا باللمسة.', 'Riposte immediately.']
    ])
);

/* ───────────── كرة القدم ───────────── */
ALL.push(
  T('football_433', 'football', 'system', 'beginner',
    ['طريقة ٤-٣-٣', '4-3-3 system'],
    ['٤ مدافعين، ٣ لاعبي وسط (ارتكاز ٦ واثنان ٨)، ٣ مهاجمين (جناحان ورأس حربة). تمنح عرضًا كبيرًا في الهجوم ومثلثات تمرير طبيعية وضغطًا عاليًا قويًا.', 'Four defenders, three midfielders (a 6 and two 8s), three forwards (two wingers and a striker). Gives natural width, passing triangles and a strong high press.'],
    ['للفرق التي تفضّل الاستحواذ والضغط العالي ولديها أجنحة سريعة.', 'For possession-and-pressing teams with quick wingers.'],
    [
      ['يتقدم الظهيران إلى منتصف الملعب، ويتسع الجناحان على الخط أو يدخلان إلى العمق.', 'Full-backs push high while wingers hold width or step inside.'],
      ['ينزل الارتكاز (٦) بين قلبي الدفاع أو أمامهما لبناء اللعب.', 'The 6 drops between or in front of the centre-backs to build up.'],
      ['يتحرك لاعبا الـ٨ بين الخطوط وينطلقان داخل منطقة الجزاء.', 'The 8s occupy the half-spaces and make runs into the box.'],
      ['رأس الحربة يثبّت قلبي الدفاع أو ينزل لربط اللعب.', 'The striker pins centre-backs or drops to link.'],
      ['في الدفاع: يتحول غالبًا إلى ٤-٥-١ أو ٤-١-٤-١.', 'Out of possession it usually becomes 4-5-1 or 4-1-4-1.']
    ],
    [['قد ينكشف الارتكاز الوحيد في الهجمات المرتدة — يجب تأمينه بالظهير أو بالـ٨.', 'The lone 6 can be exposed on counters — cover with a full-back or an 8.']]),

  T('football_4231', 'football', 'system', 'beginner',
    ['طريقة ٤-٢-٣-١', '4-2-3-1 system'],
    ['٤ مدافعين، ارتكازان (دوبل بيفوت)، ٣ خلف المهاجم (جناحان وصانع لعب ١٠)، ومهاجم صريح. متوازنة بين الدفاع والهجوم.', 'Four defenders, a double pivot, three behind the striker (two wide, a 10) and a lone striker. Balanced between defence and attack.'],
    ['عندما تحتاج إلى أمان في المنتصف مع صانع لعب حر.', 'When you need central security plus a free creative 10.'],
    [
      ['الارتكازان: أحدهما يبني والآخر يغطي.', 'Double pivot: one builds, one screens.'],
      ['يستلم الـ١٠ بين خطي وسط الخصم ودفاعه.', 'The 10 receives between the opponent’s midfield and defence.'],
      ['يدخل الجناحان إلى العمق ويتركان الخط للظهير.', 'Wide players come inside and leave the flank to the full-backs.'],
      ['يثبّت المهاجم الدفاع وينطلق خلفه.', 'The striker pins and runs in behind.'],
      ['في الدفاع: ٤-٤-٢ ويتقدم الـ١٠ مع المهاجم.', 'Out of possession: 4-4-2 with the 10 joining the striker.']
    ]),

  T('football_352', 'football', 'system', 'intermediate',
    ['طريقة ٣-٥-٢', '3-5-2 system'],
    ['٣ قلوب دفاع، ظهيران طائران (وينج باك)، ٣ لاعبي وسط، ومهاجمان. تفوق عددي في المنتصف ومهاجمان ضد قلبي دفاع.', 'Three centre-backs, two wing-backs, three central midfielders and two strikers. Central overload and two strikers against two centre-backs.'],
    ['عندما يكون لديك ظهيران بلياقة عالية ومهاجمان يكمّل أحدهما الآخر.', 'When you have high-endurance wing-backs and a complementary strike pair.'],
    [
      ['يبني الـ٣ في الخلف اللعب، ويمكن لقلب الدفاع الجانبي التقدم بالكرة.', 'The back three build play; wide centre-backs can step out with the ball.'],
      ['الوينج باك يوفّر العرض كاملًا على الخط.', 'Wing-backs provide all the width.'],
      ['وسط من ٣: ارتكاز واثنان ٨ يتقدمان.', 'Midfield three: a holder and two runners.'],
      ['المهاجمان: أحدهما يثبّت والآخر يتحرك.', 'Front two: one pins, one moves.'],
      ['في الدفاع يتحول إلى ٥-٣-٢.', 'Defends as 5-3-2.']
    ],
    [['الضعف في الأطراف إذا تأخر الوينج باك في العودة.', 'Weakness on the flanks if wing-backs are late recovering.']]),

  T('football_442', 'football', 'system', 'beginner',
    ['طريقة ٤-٤-٢', '4-4-2 system'],
    ['خطان من ٤ ومهاجمان. بسيطة وواضحة، أقوى شكل دفاعي في المنطقة الوسطى والشكل المثالي لتعليم المبادئ.', 'Two banks of four and two strikers. Simple and clear — a very compact mid-block shape and ideal for teaching principles.'],
    ['للفرق التي تلعب دفاع منظم ومرتدات، أو في الفئات السنية.', 'For organised defending and counter-attacking teams, or youth teams.'],
    [
      ['خطان من ٤ بينهما مسافة ١٠-١٥ مترًا.', 'Two lines of four about 10-15 m apart.'],
      ['يوجّه المهاجمان بناء الخصم إلى جهة واحدة.', 'Strikers show the opponent’s build-up to one side.'],
      ['اللعب على الأطراف: الجناح والظهير (٢ ضد ١).', 'Wide play: winger and full-back create 2v1s.'],
      ['مهاجم يثبّت والآخر ينزل أو ينطلق خلف الدفاع.', 'One striker holds, the other drops or runs behind.']
    ]),

  T('football_high_press', 'football', 'defense', 'intermediate',
    ['الضغط العالي (هاي بريس)', 'High press'],
    ['يتقدم الفريق كله للضغط على بناء الخصم في نصف ملعبه، فيغلق خطوط التمرير ويجبره على الكرة الطويلة أو الخطأ قرب مرماه.', 'The whole team presses the opponent’s build-up in his half, blocks passing lanes and forces long balls or errors near his goal.'],
    ['ضد فريق يبني من الخلف وقلوب دفاعه ضعيفة في اللعب بالكرة.', 'Against a build-up team with weak ball-playing defenders.'],
    [
      ['يضغط المهاجم على قلب الدفاع بزاوية تغلق التمرير إلى الجهة الأخرى (ظل الضغط).', 'The striker presses a centre-back on a curve, cutting the switch (cover shadow).'],
      ['حدّد إشارات الضغط: تمريرة إلى الظهير، استلام لاعب وظهره للملعب، تمريرة ضعيفة.', 'Define pressing triggers: pass to the full-back, player receiving facing his goal, a poor touch.'],
      ['مع الإشارة: يضغط الجناح على الظهير، ويراقب الـ٨ الارتكاز، ويتقدم ظهيرنا على جناحهم.', 'On the trigger: winger presses the full-back, 8 marks the 6, our full-back jumps their winger.'],
      ['يتقدم خط الدفاع للأعلى لتقليص المسافات.', 'The back line steps up to stay compact.'],
      ['إذا قُطعت الكرة: هجمة سريعة على المرمى.', 'On a turnover: attack the goal immediately.']
    ],
    [['اضغطوا معًا أو لا تضغطوا — فالضغط الفردي يفتح مساحات.', 'Press together or not at all — individual pressing opens gaps.']]),

  T('football_mid_block', 'football', 'defense', 'intermediate',
    ['البلوك المتوسط', 'Mid block'],
    ['ينتظر الفريق في نصف الملعب في شكل متقارب (غالبًا ٤-٤-٢)، ويترك الخصم يبني ثم يضغط عندما تدخل الكرة منطقة محددة.', 'The team waits around halfway in a compact shape (often 4-4-2), lets the opponent build and presses when the ball enters a set zone.'],
    ['عندما تريد التوازن بين الأمان وفرص المرتدات، أو ضد فريق أقوى فنيًا.', 'To balance security and counter chances, or against a technically superior team.'],
    [
      ['خط الضغط الأول عند نصف الملعب تقريبًا.', 'First line of pressure around the halfway line.'],
      ['أغلق العمق: لا تسمح بالتمرير بين الخطوط.', 'Close the centre: deny passes between the lines.'],
      ['وجّه الكرة للخط (الطرف) واستخدم الخط كمدافع إضافي.', 'Force play wide and use the touchline as an extra defender.'],
      ['اضغط بقوة (فخ) عندما تذهب الكرة إلى الطرف.', 'Trap aggressively once the ball goes wide.'],
      ['اقطع الكرة وانطلق في مرتدة.', 'Win it and break.']
    ]),

  T('football_low_block', 'football', 'defense', 'intermediate',
    ['البلوك المنخفض', 'Low block'],
    ['يتراجع الفريق قرب منطقة جزائه في خطين متقاربين (٤-٥-١ أو ٥-٤-١)، ويغلق المساحات خلف الدفاع وبين الخطوط.', 'The team drops close to its box in two compact lines (4-5-1 or 5-4-1), closing space behind and between the lines.'],
    ['عندما تكون متقدمًا في نهاية المباراة، أو ضد فريق أقوى بكثير.', 'When protecting a lead late, or against a much stronger team.'],
    [
      ['خط الدفاع على حدود منطقة الجزاء تقريبًا.', 'Back line around the edge of the box.'],
      ['خط الوسط قريب جدًا (١٠ أمتار أو أقل).', 'Midfield line very close (10 m or less).'],
      ['أغلق العمق واترك العرضيات البعيدة.', 'Protect the centre and concede only deep crosses.'],
      ['ضغط على حامل الكرة قرب المنطقة مع تغطية مباشرة.', 'Pressure the ball near the box with immediate cover.'],
      ['أبقِ مهاجمًا أو اثنين جاهزين للمرتدة.', 'Keep one or two outlets for the counter.']
    ]),

  T('football_gegenpress', 'football', 'transition', 'advanced',
    ['الضغط العكسي بعد فقد الكرة (جيجن بريس)', 'Counter-press (gegenpressing)'],
    ['بمجرد فقدان الكرة، يضغط أقرب ٣-٤ لاعبين فورًا لمدة ٥-٦ ثوانٍ لاستعادتها قبل أن ينظم الخصم مرتدته.', 'Immediately after losing the ball, the nearest 3-4 players press for about 5-6 seconds to win it back before the opponent can counter.'],
    ['للفرق التي تهاجم بأعداد كبيرة ومتقاربة.', 'For teams that attack with many players close together.'],
    [
      ['لحظة فقدان الكرة: يضغط أقرب لاعب على حاملها مباشرة.', 'At the moment of loss: nearest player presses the ball carrier at once.'],
      ['يغلق اللاعبون القريبون منه أقرب خيارات التمرير.', 'Those nearby close the nearest passing options.'],
      ['يؤمّن الباقون العمق (ريست ديفنس).', 'The rest protect the centre (rest defence).'],
      ['إذا لم تُستعد الكرة خلال ٥-٦ ثوانٍ: عد إلى الشكل الدفاعي أو ارتكب خطأً تكتيكيًا.', 'If not regained in 5-6 seconds: drop into shape or take a tactical foul.']
    ]),

  T('football_rest_defence', 'football', 'transition', 'advanced',
    ['الدفاع الاحتياطي أثناء الهجوم (ريست ديفنس)', 'Rest defence'],
    ['أثناء الهجوم، تترك هيكلًا ثابتًا (غالبًا ٣+٢ أو ٢+٣) خلف الكرة لمنع المرتدة إذا فُقدت الكرة.', 'While attacking, leave a fixed structure (often 3+2 or 2+3) behind the ball to stop counters if possession is lost.'],
    ['في أي هجوم منظم، خصوصًا ضد فريق مرتداته سريعة.', 'In every settled attack, especially against fast counter-attacking teams.'],
    [
      ['حدّد من يبقى في الخلف: قلبا الدفاع وظهير أو ارتكاز.', 'Assign who stays: centre-backs plus a full-back or the 6.'],
      ['راقب مهاجمي الخصم: بلاعب واحد زائد عن عددهم.', 'Keep one more player than their forwards.'],
      ['أبقِ المسافات قصيرة من أجل الضغط العكسي.', 'Keep distances short for counter-pressing.'],
      ['إذا فُقدت الكرة: اضغط أو عد حسب موقعك.', 'On loss: press or recover depending on your position.']
    ]),

  T('football_buildup_back', 'football', 'attack', 'intermediate',
    ['بناء اللعب من الخلف', 'Build-up from the back'],
    ['تبدأ من الحارس وقلبي الدفاع بتمريرات قصيرة لتستدرج ضغط الخصم وتجد لاعبًا حرًا في الوسط.', 'Start from the goalkeeper and centre-backs with short passes to draw the press and find a free midfielder.'],
    ['ضد فريق يضغط بعدد قليل، أو عندما يكون لديك قلوب دفاع وحارس يجيدون اللعب بالكرة.', 'Against a light press, or when your keeper and centre-backs are comfortable on the ball.'],
    [
      ['يتباعد قلبا الدفاع بعرض منطقة الجزاء والحارس في المنتصف.', 'Centre-backs split to the width of the box with the keeper central.'],
      ['ينزل الارتكاز أمامهما أو بينهما (٣+١).', 'The 6 drops in front or between them (3+1).'],
      ['يتقدم الظهيران عاليًا ويتسعان على الطرفين.', 'Full-backs push high and wide.'],
      ['مرّر لتستدرج الضاغط، ثم مرّر إلى اللاعب الحر (الثالث).', 'Pass to draw a presser, then play to the free (third) player.'],
      ['إذا كان الضغط قويًا جدًا: كرة طويلة لرأس الحربة أو خلف ظهير الخصم.', 'If the press is too strong: go long to the striker or behind their full-back.']
    ]),

  T('football_third_man', 'football', 'combination', 'intermediate',
    ['تمريرة الرجل الثالث', 'Third-man combination'],
    ['يمرر اللاعب (أ) إلى (ب) الذي يعيدها أو يحوّلها إلى (ج) المنطلق — فيستلم (ج) وهو مواجه للمرمى وغير مراقَب.', 'Player A passes to B, who sets or lays it off to C running forward — C receives facing play and unmarked.'],
    ['لكسر ضغط الخصم أو الدخول بين الخطوط.', 'To break a press or get between the lines.'],
    [
      ['(أ) قلب الدفاع يمرر إلى (ب) المهاجم النازل.', 'A (centre-back) passes into B (dropping striker).'],
      ['(ب) يعيد الكرة بلمسة واحدة إلى (ج) لاعب الـ٨.', 'B sets it first time to C (the 8).'],
      ['(ج) يستلم وهو مواجه ويمرر في العمق أو يتقدم بالكرة.', 'C receives facing forward and plays through or carries the ball.'],
      ['(ب) يستدير وينطلق خلف الدفاع.', 'B spins and runs in behind.']
    ],
    [['توقيت انطلاق (ج) أهم من سرعته.', 'The timing of C’s run matters more than speed.']]),

  T('football_overlap', 'football', 'combination', 'beginner',
    ['الأوفرلاب والأندرلاب على الطرف', 'Overlap and underlap on the flank'],
    ['ينطلق الظهير من خلف الجناح إلى الخارج (أوفرلاب) أو إلى الداخل (أندرلاب) ليصنع تفوقًا ٢ ضد ١ على ظهير الخصم.', 'The full-back runs around the winger on the outside (overlap) or inside (underlap) to create a 2v1 against the opposing full-back.'],
    ['عندما يكون الجناح مستحوذًا على الكرة في مواجهة ظهير الخصم منفردًا.', 'When the winger has the ball isolated against their full-back.'],
    [
      ['الجناح يستلم ويواجه الظهير ويتوغل قليلًا إلى الداخل.', 'The winger receives and drives slightly inside.'],
      ['الظهير ينطلق من خلف الجناح إلى الخارج (أوفرلاب) أو إلى الداخل (أندرلاب).', 'The full-back runs outside (overlap) or inside (underlap).'],
      ['الجناح يقرأ المدافع: يمرر للمنطلق أو يتوغل بنفسه.', 'The winger reads the defender: release the runner or go himself.'],
      ['عرضية أرضية داخل المنطقة أو كت باك.', 'Low cross into the box or a cut-back.']
    ]),

  T('football_switch_play', 'football', 'attack', 'intermediate',
    ['تحويل اللعب للجهة الضعيفة', 'Switching play to the weak side'],
    ['تسحب الخصم إلى جهة بتمريرات قصيرة، ثم تنقل الكرة بسرعة إلى الجهة الأخرى حيث المساحة والتفوق العددي.', 'Draw the opponent to one side with short passes, then move the ball quickly to the far side where there is space and a numerical edge.'],
    ['ضد دفاع يغلق جهة الكرة بقوة (ينزاح نحو الكرة).', 'Against a defence that shifts heavily to the ball side.'],
    [
      ['تمريرات قصيرة في جهة واحدة تسحب خط الوسط.', 'Short passes on one side to pull the midfield across.'],
      ['اللاعب الموجود في الجهة الأخرى يبقى على الطرف تمامًا.', 'Far-side wide player stays very wide.'],
      ['التحويل بكرة طويلة أو عبر لاعب الارتكاز في تمريرتين.', 'Switch with a long diagonal or through the 6 in two passes.'],
      ['هاجم بسرعة قبل أن يتحرك الدفاع (١ ضد ١ أو ٢ ضد ١).', 'Attack quickly before the defence shifts (1v1 or 2v1).']
    ]),

  T('football_counter_attack', 'football', 'counter', 'intermediate',
    ['الهجمة المرتدة السريعة', 'Fast counter-attack'],
    ['بعد قطع الكرة في نصف ملعبك، تهاجم في أقل من ١٠-١٥ ثانية بعدد قليل من التمريرات قبل أن يعود الخصم.', 'After winning the ball in your half, attack within 10-15 seconds with few passes before the opponent recovers.'],
    ['بعد قطع الكرة في تكتل متوسط أو منخفض والخصم متقدم بأعداد كبيرة.', 'After winning the ball in a mid/low block with the opponent committed forward.'],
    [
      ['أول تمريرة إلى الأمام (للمهاجم أو في المساحة) لا إلى الجانب.', 'First pass forward (to the striker or into space), not sideways.'],
      ['الجناحان ينطلقان في المساحات على الطرفين.', 'Wingers sprint into wide spaces.'],
      ['حامل الكرة يتقدم في العمق ليثبّت المدافعين.', 'The ball carrier drives centrally to fix defenders.'],
      ['التمريرة الأخيرة للاعب الحر أو التسديد.', 'Final pass to the free runner or shoot.']
    ],
    [['٣ لاعبين في الهجمة: واحد بالكرة واثنان على الجانبين.', 'Three in the attack: one on the ball and two wide runners.']]),

  T('football_offside_trap', 'football', 'defense', 'advanced',
    ['الخط العالي ومصيدة التسلل', 'High line and offside trap'],
    ['يتقدم خط الدفاع معًا لحظة التمرير ليوقع المهاجم في التسلل ويضيّق المساحة في وسط الملعب.', 'The back line steps up together as the pass is played to catch the striker offside and compress the pitch.'],
    ['مع ضغط قوي على الكرة ومدافعين سريعين.', 'With strong pressure on the ball and fast defenders.'],
    [
      ['قلب الدفاع (القائد) يحدد الخط وينادي.', 'The leading centre-back sets and calls the line.'],
      ['عندما يكون حامل الكرة تحت الضغط ولا يستطيع التمرير خلف الدفاع: تقدّم إلى الأمام.', 'When the ball carrier is pressured and cannot play behind: step up.'],
      ['عندما يكون حامل الكرة حرًا ومواجهًا: تراجع إلى الخلف.', 'When he is unpressured and facing forward: drop.'],
      ['الخط كله يتحرك معًا دون تأخير.', 'The whole line moves in unison.']
    ],
    [['خطأ لاعب واحد متأخر = المهاجم منفرد بالحارس.', 'One player late means a striker through on goal.']]),

  T('football_corner_near_post', 'football', 'set_piece', 'intermediate',
    ['ركنية هجومية: القائم القريب', 'Attacking corner: near-post flick'],
    ['كرة ركنية قوية إلى القائم القريب، يحوّلها لاعب برأسه إلى القائم البعيد حيث يندفع المهاجمون.', 'A driven in-swinger or out-swinger to the near post where one player flicks it on to runners at the far post.'],
    ['ضد دفاع المنطقة المصطف في خط واحد.', 'Against zonal defences set in one line.'],
    [
      ['لاعب الفليك يقف قريبًا من القائم القريب ويبدأ انطلاقه متأخرًا.', 'Flick-on player starts late and attacks the near post.'],
      ['٢-٣ لاعبين ينطلقون من نقطة الجزاء إلى القائم البعيد.', '2-3 players run from the penalty spot to the far post.'],
      ['لاعب يعيق الحارس (دون خطأ) ولاعب على حدود المنطقة للكرة المرتدة.', 'One screens the keeper (legally), one waits at the edge for rebounds.'],
      ['المنفّذ يلعب كرة قوية ومنخفضة على مستوى الرأس عند القائم القريب.', 'The taker whips a fast ball at head height to the near post.'],
      ['لاعبان يبقيان في الخلف للحماية من المرتدة.', 'Two stay back to guard against the counter.']
    ]),

  T('football_corner_short', 'football', 'set_piece', 'beginner',
    ['ركنية قصيرة', 'Short corner'],
    ['تمريرة قصيرة للاعب قريب لتغيير زاوية العرضية أو لسحب مدافع من المنطقة.', 'A short pass to a nearby teammate to change the crossing angle or pull a defender out of the box.'],
    ['ضد فريق طويل يكسب الكرات الهوائية أو يعتمد دفاع المنطقة بالكامل.', 'Against a tall team dominant in the air, or full zonal set-ups.'],
    [
      ['لاعب يقترب من المنفّذ.', 'A teammate approaches the corner taker.'],
      ['تمريرة قصيرة وعودة (وان تو).', 'Short pass and return (one-two).'],
      ['المنفّذ يتقدم نحو خط المرمى ويلعب عرضية من زاوية أفضل أو كت باك.', 'The taker drives to the byline and crosses from a better angle or cuts back.'],
      ['اللاعبون في المنطقة يعدّلون مواقعهم مع حركة الكرة.', 'Players in the box readjust to the new ball position.']
    ]),

  T('football_corner_defend', 'football', 'set_piece', 'intermediate',
    ['الدفاع عن الركنيات (مختلط: منطقة + رقابة)', 'Defending corners (mixed zonal + man)'],
    ['لاعبون ثابتون في مناطق محددة (خاصة القائم القريب ونقطة الـ٦ ياردات)، والبقية يراقبون أخطر المهاجمين رقابة فردية.', 'Players hold key zones (near post and six-yard line) while the rest man-mark the most dangerous attackers.'],
    ['في كل الركنيات ضد فريق لديه لاعبون طوال القامة معروفون.', 'On every corner against teams with identifiable aerial threats.'],
    [
      ['لاعب عند القائم القريب أو حول منطقة الـ٦ ياردات لإبعاد الكرات الأرضية والقريبة.', 'One player at the near post/six-yard area to clear near balls.'],
      ['٣ لاعبين في دفاع المنطقة على خط الـ٦ ياردات.', 'Three zonal defenders across the six-yard line.'],
      ['رقابة فردية على أطول ٣-٤ مهاجمين.', 'Man-mark the tallest 3-4 attackers.'],
      ['لاعب على حدود المنطقة للكرات المرتدة.', 'One at the edge of the box for second balls.'],
      ['بعد الإبعاد: يتقدم الخط كله إلى الأمام بسرعة.', 'After clearing: the whole line steps out quickly.']
    ],
    [['هاجم الكرة — لا تنتظر وصولها إليك.', 'Attack the ball — do not wait for it.']]),

  T('football_free_kick_wide', 'football', 'set_piece', 'intermediate',
    ['ضربة حرة جانبية (عرضية)', 'Wide free kick (delivery)'],
    ['ضربة حرة من جانب الملعب قرب المنطقة، تُلعب عرضيةً قوية بين خط الدفاع والحارس.', 'A free kick from a wide area near the box, delivered hard into the space between the defensive line and the keeper.'],
    ['للضربات الحرة الجانبية على بعد ٢٠-٣٥ مترًا من المرمى.', 'Wide free kicks 20-35 m from goal.'],
    [
      ['يصطف المهاجمون على خط واحد مع آخر مدافع (دون تسلل).', 'Attackers line up level with the last defender (onside).'],
      ['مع لمس الكرة ينطلقون إلى مناطق مختلفة (القريبة، والوسطى، والبعيدة).', 'As the ball is struck they attack different zones (near, middle, far).'],
      ['العرضية متجهة نحو المرمى (إن سوينجر) بين الدفاع والحارس.', 'In-swinging delivery between the defence and the keeper.'],
      ['لاعب للكرة المرتدة واثنان للتأمين.', 'One for the rebound and two for rest defence.']
    ]),

  T('football_free_kick_direct', 'football', 'set_piece', 'intermediate',
    ['ضربة حرة مباشرة على المرمى', 'Direct free kick on goal'],
    ['تسديدة مباشرة من مسافة ١٨-٢٥ مترًا تقريبًا، مع لاعبين قريبين من الحائط يحجبون رؤية الحارس.', 'A direct shot from about 18-25 m, with teammates standing near the wall to block the keeper’s view.'],
    ['ضربة حرة في العمق قريبة من المنطقة.', 'A central free kick close to the box.'],
    [
      ['ضع لاعبين قرب الحائط من جهة التسديد (يجب أن يبتعدوا مترًا على الأقل إذا كان الحائط من ٣ لاعبين أو أكثر).', 'Place teammates near the wall on the shooting side (they must stay at least 1 m from a wall of three or more).'],
      ['لاعب مموِّه يركض نحو الكرة ويتجاوزها.', 'A decoy runs over the ball.'],
      ['المنفّذ يسدد فوق الحائط أو حوله نحو الزاوية البعيدة عن الحارس.', 'The taker bends it over or around the wall away from the keeper.'],
      ['لاعبون يندفعون نحو الكرة المرتدة من الحارس.', 'Runners follow in for rebounds.']
    ]),

  T('football_free_kick_defend', 'football', 'set_piece', 'beginner',
    ['الدفاع عن الضربة الحرة (الحائط)', 'Defending free kicks (the wall)'],
    ['يحدد الحارس عدد لاعبي الحائط وموقعه حسب المسافة والزاوية، ويؤمّن البقية المنطقة.', 'The keeper sets the number and position of wall players by distance and angle; the rest protect the box.'],
    ['أي ضربة حرة مباشرة قريبة من المنطقة.', 'Any direct free kick near the box.'],
    [
      ['ينادي الحارس بعدد لاعبي الحائط: في العمق ٤-٥، وفي الزاوية ٢-٣، وعلى الجانب ١-٢.', 'Keeper calls the wall size: central 4-5, angled 2-3, wide 1-2.'],
      ['أول لاعب في الحائط يغلق القائم القريب، ويغطي الحارس الباقي.', 'The end wall player covers the near post; the keeper covers the rest.'],
      ['يقف الحائط على بعد ٩٫١٥ متر.', 'The wall stands 9.15 m away.'],
      ['لاعب يستلقي خلف الحائط تحسبًا للكرة الأرضية (اختياري).', 'Optional: a player lies behind the wall against a low shot.'],
      ['بقية اللاعبين يراقبون المهاجمين.', 'The rest mark attackers.']
    ]),

  T('football_long_throw', 'football', 'set_piece', 'intermediate',
    ['رمية التماس الطويلة', 'Long throw-in'],
    ['رمية تماس بعيدة داخل منطقة الجزاء تُعامَل مثل الركنية، ولا يوجد تسلل من رمية التماس.', 'A long throw into the box treated like a corner — there is no offside from a throw-in.'],
    ['رمية تماس في الثلث الأخير مع وجود رامٍ قوي لديك.', 'Final-third throws when you have a long thrower.'],
    [
      ['لاعب طويل يقف عند القائم القريب لتحويل الكرة.', 'A tall player attacks the near post to flick on.'],
      ['مهاجمون نحو القائم البعيد والوسط.', 'Runners to the far post and centre.'],
      ['الرمية سريعة ومنخفضة نسبيًا نحو منطقة القائم القريب.', 'Throw flat and fast to the near-post area.'],
      ['لاعبون للكرة الثانية على حدود المنطقة.', 'Players on the edge for second balls.']
    ])
);

/* ───────────── كرة السلة ───────────── */
ALL.push(
  T('basketball_pick_and_roll', 'basketball', 'attack', 'beginner',
    ['الحجز والدوران (pick-and-roll)', 'Pick-and-roll'],
    ['يقوم لاعب طويل بحجز (سكرين) لحامل الكرة، وبعد أن يتجاوزه حامل الكرة يدور الحاجز نحو السلة. يصنع تفوقًا ٢ ضد ١ على المدافعين.', 'A big sets a screen for the ball handler, then rolls to the rim after the handler uses it, creating a 2v1 against two defenders.'],
    ['أكثر لعبة استخدامًا في كرة السلة الحديثة، ضد الدفاع رجل لرجل.', 'The most-used action in modern basketball, against man-to-man.'],
    [
      ['يقف الحاجز ثابتًا ملاصقًا لجانب مدافع حامل الكرة (بزاوية نحو السلة).', 'The screener sets a stationary screen on the ball defender’s side, angled toward the basket.'],
      ['يموّه حامل الكرة نحو الجهة المعاكسة ثم يمر كتفًا بكتف مع الحاجز.', 'The handler sets up the defender the other way and comes off shoulder to shoulder.'],
      ['يدور الحاجز (رول) نحو السلة ويداه جاهزتان لاستلام الكرة.', 'The screener rolls hard to the rim with hands ready.'],
      ['يقرأ حامل الكرة الموقف: تمريرة للدائر، أو اختراق، أو تسديد، أو تمريرة إلى الجهة الضعيفة.', 'The handler reads: pass to the roller, drive, pull-up shot or kick to the weak side.']
    ],
    [['يكون الحاجز ثابتًا لحظة الاحتكاك — الحجز المتحرك فاول.', 'Screener must be stationary at contact — a moving screen is a foul.']]),

  T('basketball_pick_and_pop', 'basketball', 'attack', 'intermediate',
    ['الحجز والانفتاح للتصويب (pick-and-pop)', 'Pick-and-pop'],
    ['مثل الـpick-and-roll، لكن الحاجز بدلًا من أن يدور نحو السلة ينفتح إلى الخارج لتسديدة ثلاثية أو متوسطة.', 'Like the pick-and-roll, but the screener pops out for a three or mid-range shot instead of rolling.'],
    ['عندما يكون الحاجز مصوّبًا جيدًا ويتراجع مدافعه نحو السلة (drop).', 'When the screener can shoot and his defender drops to the paint.'],
    [
      ['الحجز على مدافع حامل الكرة.', 'Screen on the ball handler’s defender.'],
      ['يهاجم حامل الكرة نحو السلة ليسحب المدافعين.', 'The handler attacks downhill to draw defenders.'],
      ['ينفتح الحاجز خلف خط الثلاث نقاط أو إلى منطقة خالية.', 'The screener pops behind the arc or into an open area.'],
      ['تمريرة للحاجز ثم تسديد أو تمريرة إضافية.', 'Pass to the popper for the shot or an extra pass.']
    ]),

  T('basketball_pnr_coverages', 'basketball', 'defense', 'intermediate',
    ['طرق الدفاع ضد الـpick-and-roll', 'Pick-and-roll coverages'],
    ['أشهر الطرق: الدروب (يتراجع مدافع الحاجز نحو السلة)، والهيدج (يتقدم ليوقف حامل الكرة ثم يعود)، والـswitch (التبديل)، والبليتز (المصيدة بلاعبين).', 'Main options: drop (big sags to the rim), hedge (big shows high then recovers), switch, and blitz (double-team the handler).'],
    ['حسب نوع حامل الكرة والحاجز ومهارات مدافعيك.', 'Choose based on the handler, the screener and your defenders’ skills.'],
    [
      ['دروب: يقف اللاعب الطويل عند خط الرمية الحرة ليحمي السلة ويترك التسديد المتوسط.', 'Drop: the big sits near the free-throw line protecting the rim and conceding mid-range.'],
      ['هيدج: يتقدم اللاعب الطويل بجسمه أمام حامل الكرة لحظةً حتى يعود المدافع إلى لاعبه، ثم يعود الطويل إلى الحاجز.', 'Hedge: the big steps out to slow the handler, the guard recovers, then the big returns to the screener.'],
      ['Switch: يتبادل المدافعان — مناسب إذا تقاربت الأطوال والسرعات.', 'Switch: defenders exchange — best when sizes and speeds are similar.'],
      ['بليتز: يحاصر الاثنان حامل الكرة، ويدور الباقون (روتيشن) لتغطية الدائر.', 'Blitz: both trap the handler and the others rotate to cover the roller.']
    ]),

  T('basketball_ice_defense', 'basketball', 'defense', 'advanced',
    ['دفاع ICE ضد الحجز الجانبي', 'ICE coverage on side pick-and-roll'],
    ['يمنع مدافع الكرة حاملها من استخدام الحجز ويوجهه نحو خط النهاية (البيز لاين)، وينتظره مدافع الحاجز في الأسفل.', 'The ball defender denies use of the screen and forces the handler toward the baseline, where the big waits.'],
    ['في الحجز الجانبي على طرف الملعب.', 'On side pick-and-rolls near the sideline.'],
    [
      ['يقف مدافع الكرة بين حاملها والحاجز وينادي "آيس".', 'The ball defender jumps between handler and screen and calls "ICE".'],
      ['يوجّه حامل الكرة نحو خط الجانب وخط النهاية.', 'He forces the handler toward the sideline and baseline.'],
      ['ينزل مدافع الحاجز ليغلق الاختراق نحو البيز لاين.', 'The big drops to cut off the baseline drive.'],
      ['الجهة الضعيفة جاهزة للدوران على الحاجز إذا دار نحو السلة.', 'Weak side ready to tag the roller.']
    ]),

  T('basketball_motion_offense', 'basketball', 'system', 'intermediate',
    ['هجوم الحركة (Motion 5-out)', 'Motion offense (5-out)'],
    ['خمسة لاعبين خارج خط الثلاث نقاط يتحركون وفق مبادئ (تمرير، وقطع، وحجز بعيد عن الكرة، وملء المواقع) بدلًا من لعبات محفوظة.', 'Five players spaced outside the arc moving by principles (pass, cut, screen away, refill spots) rather than set plays.'],
    ['لفريق لديه لاعبون يقرؤون اللعب ويجيدون التصويب، ضد الدفاع رجل لرجل.', 'For teams of skilled decision-makers and shooters against man-to-man.'],
    [
      ['اللاعبون الخمسة خارج القوس بمسافات ٤-٥ أمتار.', 'All five spaced outside the arc 4-5 m apart.'],
      ['مرّر واقطع (pass and cut) نحو السلة، وإذا لم تصلك الكرة فاملأ الموقع الخالي.', 'Pass and cut to the basket; if not open, fill the empty spot.'],
      ['حجز بعيد عن الكرة (screen away) للاعب الموجود في الجهة الأخرى.', 'Screen away for a teammate on the weak side.'],
      ['إذا منعك مدافعك: اقطع من الخلف (backdoor).', 'If overplayed: backdoor cut.'],
      ['يمكن لأي لاعب أن يسدد أو يخترق إذا أصبح حرًا.', 'Anyone shoots or drives when open.']
    ]),

  T('basketball_triangle', 'basketball', 'system', 'advanced',
    ['هجوم المثلث (Triangle offense)', 'Triangle offense'],
    ['شكل مثلث في جهة واحدة (السنتر في البوست، ولاعب على الجانب، ولاعب في الركن) مع لاعبَين في الجهة الأخرى. تتحدد القراءات حسب رد فعل الدفاع.', 'A sideline triangle (post, wing, corner) plus a two-man game on the weak side, with options dictated by the defence’s reaction.'],
    ['لفريق لديه سنتر يجيد التمرير ولاعبون يقرؤون اللعب.', 'For teams with a passing post player and good readers.'],
    [
      ['الكرة إلى الجانب (الوينج) — يتكوّن المثلث في الجهة القوية: بوست، ووينج، وكورنر.', 'Ball to the wing — the triangle forms: post, wing, corner.'],
      ['الخيار الأول: تمريرة إلى البوست، ويقطع اللاعبون حوله.', 'First option: post entry with cutters around him.'],
      ['إذا كان البوست مغلقًا: تمريرة إلى القمة وحجز بعيد عن الكرة (الجهة الضعيفة).', 'If denied: reverse to the top with weak-side screening.'],
      ['القطع من الخلف (backdoor) إذا ضغط المدافعون على خطوط التمرير.', 'Backdoor cuts if defenders overplay passing lanes.'],
      ['التسديد من أول لاعب يصبح حرًا.', 'Shoot with the first open player.']
    ]),

  T('basketball_horns', 'basketball', 'set_piece', 'intermediate',
    ['لعبة Horns', 'Horns set'],
    ['اللاعبان الطويلان عند زاويتي خط الرمية الحرة (شكل القرنين)، والجناحان في الركنين. تتيح pick-and-roll من أي جهة وخيارات كثيرة.', 'Two bigs at the elbows (horns shape) and two wings in the corners, giving a pick-and-roll to either side and many options.'],
    ['بداية هجوم منظم في نصف الملعب ضد الدفاع رجل لرجل.', 'As a half-court entry against man-to-man.'],
    [
      ['الموزّع عند القمة، والطويلان عند الإلبو (الزاويتين)، والجناحان في الكورنرز.', 'Guard at the top, bigs at both elbows, wings in the corners.'],
      ['يمرر الموزّع لأحد الطويلين أو يستخدم حجزًا من أحدهما.', 'The guard passes to a big or uses a ball screen from one.'],
      ['الطويل الآخر يدور نحو السلة أو ينفتح (pop).', 'The other big dives or pops.'],
      ['الخيارات: حجز مزدوج، أو تمريرة للطويل ثم قطع من الموزّع، أو هاند أوف.', 'Options: double ball screen, big-to-big pass with a guard cut, or a hand-off.']
    ]),

  T('basketball_give_and_go', 'basketball', 'combination', 'beginner',
    ['مرّر واقطع (Give-and-go)', 'Give-and-go'],
    ['تمرر لزميلك وتقطع فورًا نحو السلة أمام مدافعك وتستلم الكرة المرتدة إليك.', 'Pass to a teammate, cut to the basket in front of your defender, and receive the return pass.'],
    ['عندما يتابع مدافعك الكرة بعينه أو يتأخر بعد التمريرة.', 'When your defender turns to watch the ball after your pass.'],
    [
      ['مرّر إلى الجانب.', 'Pass to the wing.'],
      ['خطوة تمويه بعيدًا عن السلة.', 'Jab step away from the basket.'],
      ['اقطع بسرعة نحو السلة أمام مدافعك (فرونت كت).', 'Cut hard to the rim in front of your defender.'],
      ['استلم الكرة المرتدة إليك وأنهِ بلاي أب.', 'Receive the return pass and finish with a lay-up.']
    ]),

  T('basketball_backdoor', 'basketball', 'attack', 'beginner',
    ['القطع الخلفي (Backdoor cut)', 'Backdoor cut'],
    ['عندما يمنعك المدافع من الاستلام على الجانب، تقطع خلفه نحو السلة وتستلم تمريرة أرضية أو ساقطة.', 'When the defender denies the wing catch, cut behind him to the basket for a bounce or lob pass.'],
    ['ضد دفاع ضاغط يغلق خطوط التمرير.', 'Against aggressive denial defence.'],
    [
      ['تقدّم إلى الجانب كأنك ذاهب للاستلام.', 'Move up to the wing as if to receive.'],
      ['يغلق المدافع خط التمرير بيده.', 'The defender denies with a hand in the lane.'],
      ['ارتكز على قدمك الخارجية واقطع خلفه نحو السلة.', 'Plant the outside foot and cut behind him to the rim.'],
      ['تمريرة أرضية من الموزّع ثم لاي أب.', 'Bounce pass from the guard and lay-up.']
    ]),

  T('basketball_man_to_man', 'basketball', 'defense', 'beginner',
    ['دفاع رجل لرجل (مبادئ المساعدة)', 'Man-to-man defense (help principles)'],
    ['كل مدافع مسؤول عن لاعب، لكنه يتموضع حسب مكان الكرة: قريب من الكرة = ضغط ومنع، وبعيد عنها = مساعدة داخل المنطقة.', 'Each defender guards a player but positions by ball location: one pass away = deny, two passes away = help in the paint.'],
    ['الدفاع الأساسي لأي فريق، خاصة الفئات السنية.', 'The base defence for every team, especially youth.'],
    [
      ['مدافع الكرة: ضغط مستمر وتوجيه نحو الخط.', 'On-ball: constant pressure, force to the sideline.'],
      ['على بعد تمريرة واحدة: يد في خط التمرير (ديناي).', 'One pass away: hand in the lane (deny).'],
      ['على بعد تمريرتين: داخل المنطقة في مثلث الرؤية (ترى الكرة ولاعبك).', 'Two passes away: in the help line, seeing ball and man.'],
      ['إذا اخترق حامل الكرة: يوقفه المساعد ويدور الباقون.', 'On a drive: the helper stops the ball and others rotate.'],
      ['اللاعبون الخمسة يقومون بالبوكس أوت لحظة التسديد.', 'All five box out on the shot.']
    ]),

  T('basketball_zone_2_3', 'basketball', 'defense', 'beginner',
    ['دفاع المنطقة ٢-٣', '2-3 zone defense'],
    ['اثنان في الأعلى عند القمة وثلاثة في الأسفل (جناحان وسنتر). يحمي المنطقة الداخلية والريباوند، لكنه مكشوف أمام التسديد من الجانبين والكورنرز وخط الرمية الحرة.', 'Two up top and three across the baseline. Protects the paint and rebounding; vulnerable at the wings, corners and high post.'],
    ['ضد فريق ضعيف في التسديد الخارجي، أو إذا كان لديك سنتر طويل.', 'Against poor outside shooting teams, or with a tall centre.'],
    [
      ['الاثنان في الأعلى يغطيان القمة والجانبين حتى امتداد خط الرمية الحرة.', 'Top two guard the top and wings down to the free-throw line extended.'],
      ['الجناحان في الأسفل يغطيان الكورنر والبلوك.', 'Bottom wings cover the corner and the block.'],
      ['السنتر يحمي البوست والسلة.', 'The centre protects the post and rim.'],
      ['يتحرك اللاعبون الخمسة مع كل تمريرة (لا مع اللاعب).', 'All five shift with every pass, not with players.'],
      ['من يستلم في الهاي بوست (خط الرمية الحرة) يجب مواجهته فورًا.', 'Any catch at the high post must be met at once.']
    ]),

  T('basketball_zone_1_3_1', 'basketball', 'defense', 'advanced',
    ['دفاع المنطقة ١-٣-١', '1-3-1 zone defense'],
    ['واحد في الأعلى، وثلاثة في الوسط (جناحان وواحد في الهاي بوست)، وواحد في الأسفل. ينصب مصايد على الجانبين والكورنر، لكنه مكشوف في الكورنر وعلى البيز لاين.', 'One up top, three across the middle, one at the baseline. Built to trap wings and corners; vulnerable in the corners and along the baseline.'],
    ['ضد فريق موزّعه ضعيف أو بطيء في التمرير.', 'Against teams with weak guards or slow ball movement.'],
    [
      ['اللاعب في الأعلى يوجّه الكرة نحو الجانب.', 'The top defender forces the ball to a wing.'],
      ['الجناح ولاعب القمة ينصبان مصيدة على الجانب.', 'Wing and top defenders trap at the wing.'],
      ['اللاعب في الوسط يغلق الهاي بوست.', 'The middle defender denies the high post.'],
      ['اللاعب في الأسفل (الروفر) يتنقل من كورنر إلى كورنر.', 'The baseline rover covers corner to corner.'],
      ['الجناح البعيد يغطي البلوك في الجهة الضعيفة.', 'The weak-side wing drops to the block.']
    ]),

  T('basketball_box_and_one', 'basketball', 'defense', 'advanced',
    ['دفاع Box-and-one', 'Box-and-one'],
    ['أربعة لاعبين في دفاع منطقة على شكل مربع، ومدافع واحد يراقب نجم الخصم رجلًا لرجل في كل مكان.', 'Four defenders in a box zone while one shadows the opponent’s best scorer man-to-man everywhere.'],
    ['ضد فريق يعتمد على لاعب واحد يسجل معظم نقاطه.', 'Against a team relying on one dominant scorer.'],
    [
      ['اختر أفضل مدافع لرقابة النجم.', 'Assign your best defender to the star.'],
      ['يمنعه من الاستلام (ديناي) طوال الوقت.', 'He denies every catch.'],
      ['الأربعة: اثنان عند خط الرمية الحرة واثنان عند البلوكين.', 'The four: two at the free-throw line, two on the blocks.'],
      ['يتحرك المربع مع الكرة ويترك المساحة للأضعف في التسديد.', 'The box shifts with the ball and gives space to weaker shooters.']
    ]),

  T('basketball_full_court_press', 'basketball', 'defense', 'intermediate',
    ['الضغط على كامل الملعب ١-٢-١-١', 'Full-court press 1-2-1-1'],
    ['ضغط منذ رمية الإدخال بشكل الماسة، هدفه نصب مصايد في الأركان وقطع التمريرات أو إبطاء الخصم.', 'A diamond press from the inbound aiming to trap in the corners and steal passes, or at least burn time.'],
    ['بعد التسجيل، أو عند التأخر في النتيجة، أو ضد موزّعين ضعاف.', 'After scores, when trailing, or against weak ball handlers.'],
    [
      ['لاعب يضايق منفّذ رمية الإدخال.', 'One player pressures the inbounder.'],
      ['اثنان عند خط الرمية الحرة يمنعان الاستلام وينصبان مصيدة بعده.', 'Two near the free-throw line deny and trap after the catch.'],
      ['لاعب في منتصف الملعب لقطع التمريرة الجانبية.', 'One at midcourt picks off lob and sideline passes.'],
      ['آخر لاعب (الأمان) يحمي السلة.', 'The safety protects the basket.'],
      ['إذا تجاوزت الكرة الضغط: عد بسرعة إلى دفاعك الأساسي.', 'If broken: sprint back into the half-court defence.']
    ]),

  T('basketball_press_break', 'basketball', 'attack', 'intermediate',
    ['كسر الضغط', 'Press break'],
    ['تنظيم ضد الضغط على كامل الملعب: إدخال سريع، ولاعب في الوسط، ولاعبان على الطرفين لتجنب المصايد.', 'An organised answer to a full-court press: quick inbound, a middle man and wide outlets to avoid traps.'],
    ['ضد أي ضغط على كامل الملعب.', 'Against any full-court press.'],
    [
      ['نفّذ رمية الإدخال بسرعة قبل أن ينتظم الضغط.', 'Inbound quickly before the press sets.'],
      ['لاعب ينزل إلى الوسط (خط الرمية الحرة) كخيار للتمرير.', 'A player flashes to the middle as a release.'],
      ['التمرير إلى الجانب ثم إلى الوسط — لا تنطيط في الأركان.', 'Pass wing to middle — do not dribble into corners.'],
      ['بعد تجاوز الضغط: هاجم السلة (فالضغط يترك أعدادًا قليلة في الخلف).', 'Once through: attack the rim — presses leave few defenders back.']
    ]),

  T('basketball_fast_break', 'basketball', 'transition', 'beginner',
    ['الهجمة الخاطفة بالخطوط الثلاثة (Fast break)', 'Three-lane fast break'],
    ['بعد ريباوند أو قطع، ينطلق الفريق بسرعة في ثلاثة خطوط: موزّع في الوسط وجناحان على الطرفين، لصنع ٣ ضد ٢ أو ٢ ضد ١.', 'After a rebound or steal, sprint out in three lanes — handler in the middle, wings wide — to create 3v2 or 2v1.'],
    ['بعد ريباوند دفاعي أو قطع قبل أن يعود الخصم.', 'After a defensive rebound or steal before the opponent gets back.'],
    [
      ['تمريرة أولى سريعة (أوتليت) للموزّع على الجانب.', 'Quick outlet pass to the guard on the side.'],
      ['يتقدم الموزّع بالكرة في الوسط.', 'The guard pushes the ball up the middle.'],
      ['ينطلق الجناحان على الخطين حتى خط الثلاث نقاط ثم يقطعان نحو السلة بزاوية ٤٥.', 'Wings run wide to the arc and cut at 45 degrees to the rim.'],
      ['يتوقف الموزّع عند خط الرمية الحرة ويقرأ: يمرر أو يُكمل بنفسه.', 'The guard stops at the free-throw line and reads: pass or finish.'],
      ['اللاعبان الرابع والخامس (الترايلرز) يدخلان متأخرَين للتسديد أو الريباوند.', 'Trailers arrive late for shots or rebounds.']
    ]),

  T('basketball_blob_box', 'basketball', 'set_piece', 'intermediate',
    ['رمية إدخال من خط النهاية: Box', 'BLOB: Box set'],
    ['أربعة لاعبين في مربع أمام السلة مع حجوزات متتالية ليتحرر لاعب للتسديد أو للاي أب.', 'Four players in a box in front of the basket running screens to free a shooter or a lay-up.'],
    ['رمية إدخال من تحت السلة في الهجوم (Baseline out of bounds).', 'Baseline out-of-bounds under your own basket.'],
    [
      ['لاعبان طويلان عند البلوكين واثنان عند الإلبو.', 'Two bigs on the blocks, two players at the elbows.'],
      ['الطويل البعيد يحجز للاعب الإلبو القريب وهو ينزل إلى الكورنر (للتسديد).', 'The far big screens down for the near elbow player popping to the corner.'],
      ['اللاعب الحاجز يدور نحو السلة (سيل).', 'The screener seals and rolls to the rim.'],
      ['لاعب الإلبو الآخر ينزل ليحجز للطويل القريب الذي يصعد إلى القمة كأمان.', 'The other elbow player screens for the near big, who comes up as a safety.'],
      ['يختار المنفّذ: تسديدة الكورنر، أو الدائر نحو السلة، أو لاعب الأمان.', 'The inbounder reads: corner shooter, roller, or safety.']
    ]),

  T('basketball_blob_stack', 'basketball', 'set_piece', 'beginner',
    ['رمية إدخال من خط النهاية: Stack', 'BLOB: Stack set'],
    ['أربعة لاعبين في خط واحد (ستاك) أمام المنفّذ، ومع الإشارة ينطلق كل منهم في اتجاه مختلف.', 'Four players in a vertical line in front of the inbounder who break in different directions on a signal.'],
    ['ضد دفاع المنطقة أو رجل لرجل عند رمية الإدخال من تحت السلة.', 'Against zone or man on baseline inbounds.'],
    [
      ['الأربعة متتالون أمام المنفّذ.', 'All four line up in front of the inbounder.'],
      ['مع الإشارة: الأول يدور نحو السلة، والثاني إلى الكورنر، والثالث إلى الجانب، والرابع إلى القمة (أمان).', 'On the signal: first dives to the rim, second to the corner, third to the wing, fourth to the top (safety).'],
      ['يمرر المنفّذ لأول لاعب حر.', 'Inbound to the first open player.'],
      ['يسدد اللاعب أو يدخل في الهجوم المعتاد.', 'He shoots or flows into offence.']
    ]),

  T('basketball_slob', 'basketball', 'set_piece', 'intermediate',
    ['رمية إدخال جانبية (SLOB)', 'Sideline out of bounds (SLOB)'],
    ['رمية من خط الجانب مع حجز للاعب يخرج للاستلام، وبعد الإدخال حجز للمنفّذ نفسه ليستلم حرًا للتسديد.', 'A sideline inbound using a screen to get the catch, then a screen for the inbounder to receive open for a shot.'],
    ['رمية جانبية في نصف ملعب الخصم، خاصة في نهاية المباراة.', 'Sideline inbounds in the frontcourt, especially late in games.'],
    [
      ['يحجز الطويل لموزّع يعود إلى الخلف ليستلم الإدخال.', 'A big screens for a guard who comes back to catch.'],
      ['يمرر المنفّذ ويدخل الملعب.', 'The inbounder passes and steps in.'],
      ['لاعب آخر يحجز للمنفّذ (فلير سكرين) وهو يتجه إلى خط الثلاث نقاط.', 'Another player sets a flare screen for the inbounder to the arc.'],
      ['تمريرة للمنفّذ ثم تسديد، أو pick-and-roll إذا أُغلق.', 'Pass for the shot, or into pick-and-roll if denied.']
    ]),

  T('basketball_two_for_one', 'basketball', 'game_plan', 'intermediate',
    ['هجمتان مقابل هجمة واحدة في نهاية الربع (2-for-1)', 'Two-for-one at the end of a quarter'],
    ['عندما يتبقى نحو ٣٠-٣٦ ثانية، تسدد بسرعة بحيث يحصل الخصم على هجمة واحدة وتعود إليك هجمة أخيرة.', 'With about 30-36 seconds left, shoot early so the opponent gets one possession and you get the last one.'],
    ['في نهاية كل ربع عندما تكون الكرة معك والساعة قريبة من ٣٥ ثانية.', 'At the end of any quarter with possession around 35 seconds left.'],
    [
      ['اعبر بسرعة وهاجم بين الثانية ٣٦ والثانية ٢٨.', 'Push and attack between about 36 and 28 seconds.'],
      ['خذ أول تسديدة جيدة (لا أي تسديدة).', 'Take the first good shot, not any shot.'],
      ['عد إلى الدفاع بقوة — فالخصم سيستهلك الوقت.', 'Get back and defend — the opponent will run the clock.'],
      ['الهجمة الأخيرة: لعبة محفوظة تنتهي في آخر ٣-٥ ثوانٍ.', 'Final possession: a set play finishing in the last 3-5 seconds.']
    ])
);

/* ───────────── كرة اليد ───────────── */
ALL.push(
  T('handball_6_0', 'handball', 'system', 'beginner',
    ['دفاع ٦-٠', '6-0 defense'],
    ['المدافعون الستة على خط الـ٦ أمتار (أو أمامه قليلًا) في خط واحد، يتحركون جانبيًا مع الكرة ويتقدمون نحو اللاعب الذي يحملها. قوي ضد لاعب الدائرة والاختراق، وأضعف ضد التصويب من بعيد.', 'All six defenders on or just in front of the 6 m line, sliding with the ball and stepping out to the shooter. Strong against the pivot and penetration, weaker against long-range shooting.'],
    ['ضد فريق لديه لاعب دائرة قوي وظهراء غير مصوّبين من بعيد.', 'Against a strong pivot and backs who are not long-range shooters.'],
    [
      ['الستة في خط واحد: جناحان، وظهيران جانبيان (٢)، ولاعبان في الوسط (3).', 'Six in one line: two wings, two halves (2s) and two centre defenders (3s).'],
      ['المدافع الذي أمامه الكرة يتقدم لمواجهة الرامي (خطوة إلى الأمام) ويغلق جاراه الفراغ.', 'The defender facing the ball steps out; neighbours close the gap behind.'],
      ['يعود إلى خط الـ٦ بعد تمرير الكرة.', 'He drops back to 6 m as the ball is passed.'],
      ['لاعبا الوسط مسؤولان عن لاعب الدائرة بالتسليم والتسلم.', 'Centre defenders pass the pivot between them.'],
      ['البلوك على التصويب، والحارس يأخذ الزاوية الأخرى.', 'Block the shot while the keeper covers the other side.']
    ],
    [['اتفاق البلوك مع الحارس: البلوك يغلق زاوية والحارس يأخذ الأخرى.', 'Agree block and keeper roles: the block takes one corner, the keeper the other.']]),

  T('handball_5_1', 'handball', 'system', 'intermediate',
    ['دفاع ٥-١', '5-1 defense'],
    ['خمسة على خط الـ٦ أمتار ولاعب متقدم (لاعب الـ٩ أمتار) يضايق صانع الألعاب ويقطع التمريرات.', 'Five on the 6 m line and one advanced defender at around 9 m who harasses the centre back and cuts passes.'],
    ['ضد صانع ألعاب مؤثر أو فريق يلعب كثيرًا في الوسط.', 'Against an influential centre back or a team that plays through the middle.'],
    [
      ['المدافع المتقدم يضغط على صانع الألعاب ويمنعه من الاستلام المريح.', 'The advanced defender presses the centre back and disrupts his catch.'],
      ['الخمسة في الخلف يتحركون مع الكرة مثل دفاع الـ٦-٠.', 'The five behind slide with the ball like a 6-0.'],
      ['المتقدم يقطع التمريرات العرضية بين الظهراء.', 'The advanced defender intercepts cross-court passes.'],
      ['عندما تذهب الكرة إلى الجناح، يعود المتقدم للمساعدة في الوسط.', 'When the ball goes to the wing, the advanced defender helps centrally.']
    ]),

  T('handball_3_2_1', 'handball', 'system', 'advanced',
    ['دفاع ٣-٢-١', '3-2-1 defense'],
    ['دفاع عميق وهجومي على ثلاثة خطوط: ٣ على خط الـ٦ أمتار، و٢ عند نحو ٨ أمتار، و١ متقدم عند الـ٩-١٠ أمتار. هدفه قطع الكرة وكسر إيقاع الخصم.', 'A deep, aggressive defence on three lines: three at 6 m, two around 8 m, one advanced at 9-10 m. Aims to steal balls and disrupt rhythm.'],
    ['ضد فريق ضعيف في اللعب دون كرة أو في الاختراق واحد لواحد.', 'Against teams weak at movement without the ball or at 1v1 play.'],
    [
      ['اللاعب المتقدم (القمة) يضغط على صانع الألعاب.', 'The tip defender presses the centre back.'],
      ['اللاعبان في الوسط (الخط الثاني) يضايقان الظهراء ويقطعان التمريرات.', 'The two halves pressure the backs and intercept passes.'],
      ['الثلاثة على الخط: جناحان ولاعب في الوسط لمراقبة لاعب الدائرة.', 'The three on the line: two wings and a centre defender on the pivot.'],
      ['تحرك جماعي وتسليم وتسلم واضحان.', 'Move collectively with clear switching.'],
      ['كل قطع للكرة يتحول إلى هجمة سريعة.', 'Turn every steal into a fast break.']
    ]),

  T('handball_fast_break_waves', 'handball', 'transition', 'intermediate',
    ['الهجوم الخاطف بالموجات (١-٢-٣)', 'Fast break waves (1st, 2nd, 3rd)'],
    ['الموجة الأولى: ينطلق الجناحان فورًا لاستقبال تمريرة طويلة من الحارس. الموجة الثانية: يهاجم الظهراء ولاعب الدائرة قبل أن ينتظم الدفاع. الموجة الثالثة: هجوم منظم سريع (الهجوم الخاطف الممتد).', 'First wave: wings sprint for a long pass from the keeper. Second wave: backs and pivot attack before the defence sets. Third wave: an extended quick attack into the organised phase.'],
    ['بعد تصدي الحارس أو قطع الكرة أو تصويبة للخصم خارج المرمى.', 'After a save, a steal or a missed shot.'],
    [
      ['يرمي الحارس تمريرة طويلة للجناح المنطلق (الموجة الأولى).', 'The keeper throws long to the sprinting wing (first wave).'],
      ['إذا كان مغلقًا: يمرر الحارس لأقرب ظهير.', 'If closed: the keeper passes to the nearest back.'],
      ['ينطلق الظهراء ولاعب الدائرة بسرعة في ٤ ضد ٣ أو ٣ ضد ٢ (الموجة الثانية).', 'Backs and pivot sprint for 4v3 or 3v2 (second wave).'],
      ['إذا عاد الدفاع: تمريرات سريعة واختراق قبل أن ينتظم (الموجة الثالثة).', 'If the defence recovers: quick passes and penetration before it settles (third wave).']
    ]),

  T('handball_crossing', 'handball', 'combination', 'intermediate',
    ['التقاطع (كروسينج)', 'Crossing'],
    ['لاعبان (غالبًا صانع الألعاب والظهير) يركضان في اتجاهين متعاكسين ويتقاطعان، والتمريرة لحظة التقاطع تُربك التسليم والتسلم بين المدافعين.', 'Two players (often centre and half back) run across each other, with the pass at the crossing point confusing defensive switching.'],
    ['ضد دفاع ٦-٠ أو ٥-١ يعتمد على التسليم والتسلم.', 'Against 6-0 or 5-1 defences that switch.'],
    [
      ['يهاجم صانع الألعاب بالكرة بشكل مائل نحو الظهير.', 'The centre back drives diagonally toward the half back.'],
      ['يركض الظهير خلفه نحو الجهة المعاكسة.', 'The half back runs behind him in the opposite direction.'],
      ['تمريرة لحظة التقاطع.', 'Hand-off/pass at the crossing point.'],
      ['المستلم يصوّب أو يمرر للجناح أو للدائرة إذا ترك المدافع مكانه.', 'The receiver shoots or passes to the wing/pivot if a defender leaves his zone.']
    ]),

  T('handball_piston', 'handball', 'attack', 'beginner',
    ['حركة البستون (المكبس)', 'Piston movement'],
    ['كل ظهير يهاجم الفراغ الذي أمامه بالكرة ثم يمرر ويعود إلى الخلف، مثل مكبس يتحرك ذهابًا وإيابًا، ليثبّت المدافعين ويفتح الفراغات.', 'Each back attacks the gap in front of him with the ball, passes and retreats like a piston, fixing defenders and opening gaps.'],
    ['الأساس ضد دفاع المنطقة ٦-٠.', 'The foundation against a 6-0 zone.'],
    [
      ['يستلم الظهير وهو متقدم نحو الفراغ بين مدافعَين.', 'The back receives on the move toward the gap between two defenders.'],
      ['يجذب إليه مدافعَين.', 'He draws two defenders.'],
      ['يمرر للاعب المجاور الذي يكرر الحركة نفسها.', 'He passes to the next player, who does the same.'],
      ['يعود إلى الخلف إلى مكانه جاهزًا للكرة مجددًا.', 'He retreats to his spot, ready again.'],
      ['عندما يتأخر مدافع: تصويب أو تمريرة للجناح أو للدائرة.', 'When a defender is late: shoot or feed the wing or pivot.']
    ]),

  T('handball_pivot_screen', 'handball', 'combination', 'intermediate',
    ['حجز لاعب الدائرة للظهير (بلوك وتصويب)', 'Pivot screen for the back'],
    ['يحجز لاعب الدائرة (بلوك) على مدافع، ويهاجم الظهير من جانبه، وإذا تبادل المدافعون يدور لاعب الدائرة ويستلم.', 'The pivot screens a defender, the back attacks off it, and if defenders switch, the pivot rolls for the pass — handball’s pick-and-roll.'],
    ['ضد دفاع ٦-٠ مدافعا الوسط فيه طويلان.', 'Against a 6-0 with tall centre defenders.'],
    [
      ['يحجز لاعب الدائرة بجانب المدافع رقم ٣ أو ٢.', 'The pivot screens beside the 3 or 2 defender.'],
      ['يهاجم الظهير من جانب الحجز ويصوّب من مسافة ٩ أمتار أو يخترق.', 'The back attacks off the screen and shoots from 9 m or penetrates.'],
      ['إذا ترك المدافع الآخر لاعب الدائرة: يدور ويستلم.', 'If the other defender leaves the pivot: roll and receive.'],
      ['التسديد من الدائرة.', 'Finish from 6 m.']
    ]),

  T('handball_wing_in', 'handball', 'attack', 'intermediate',
    ['دخول الجناح لاعبَ دائرة ثانيًا', 'Wing running in (second pivot)'],
    ['يركض الجناح على خط الـ٦ أمتار نحو الوسط ليصبح لاعب دائرة ثانيًا، فيصبح أمام الدفاع لاعبا دائرة يصعب إغلاقهما.', 'The wing runs along the 6 m line into the middle to become a second pivot, overloading the defence’s centre.'],
    ['ضد دفاع ٦-٠ أو ٥-١ لتغيير الشكل إلى ٤-٢.', 'Against 6-0 or 5-1 to switch into a 4-2 shape.'],
    [
      ['يهاجم الظهير نحو جهة الجناح.', 'The half back attacks toward the wing side.'],
      ['يركض الجناح إلى الداخل على خط الـ٦.', 'The wing runs in along the 6 m line.'],
      ['الظهير البعيد يشغل مكان الجناح (أو يملؤه صانع الألعاب).', 'The far back or centre refills the width.'],
      ['تمريرة للاعب الدائرة الحر أو تصويب من الفراغ الذي انفتح.', 'Feed the free pivot or shoot through the new gap.']
    ]),

  T('handball_7v6', 'handball', 'attack', 'advanced',
    ['الهجوم ٧ ضد ٦ (سحب الحارس)', '7v6 attack (empty goal)'],
    ['تستبدل الحارس بلاعب ميدان سابع لتصنع تفوقًا عدديًا في الهجوم. يصبح المرمى خاليًا، فأي فقدان للكرة خطير.', 'Replace the goalkeeper with a seventh court player to create an extra attacker. The goal is empty, so any turnover is dangerous.'],
    ['عندما تكون ناقصًا لاعبًا (إيقاف دقيقتين) أو تحتاج إلى أهداف ضد دفاع قوي.', 'When short-handed after a 2-minute suspension or chasing goals against a strong defence.'],
    [
      ['يدخل اللاعب السابع بدلًا من الحارس (دون قميص خاص وفق القانون الحالي).', 'The seventh player enters for the keeper (no special bib required under current rules).'],
      ['شكل ٤-٢ أو ٣-٣ بلاعبَي دائرة.', 'Use a 4-2 or 3-3 with two pivots.'],
      ['تمريرات صبورة حتى يتحرر لاعب (غالبًا جناح أو لاعب دائرة).', 'Patient passing until a free player appears (often wing or pivot).'],
      ['لا تصوّب من بعيد دون فرصة مضمونة — فالكرة الضائعة تعني هدفًا في المرمى الخالي.', 'Avoid low-percentage long shots — a turnover means an empty-net goal.'],
      ['بعد التصويب: يعود الحارس بسرعة أو يركض أقرب لاعب إلى المرمى.', 'After the shot: the keeper returns fast or the nearest player sprints back.']
    ]),

  T('handball_defend_7v6', 'handball', 'defense', 'advanced',
    ['الدفاع ضد ٧ ضد ٦', 'Defending the 7v6'],
    ['ستة مدافعين ضد سبعة مهاجمين: تغطية لاعبَي الدائرة، والضغط على التمريرات، والتصويب في المرمى الخالي إذا قُطعت الكرة.', 'Six defenders against seven attackers: cover the pivots, pressure passing lanes and shoot into the empty net after a steal.'],
    ['عندما يسحب الخصم حارسه.', 'When the opponent pulls the keeper.'],
    [
      ['دفاع ٦-٠ متقارب يغلق على لاعبَي الدائرة.', 'Compact 6-0 to lock down both pivots.'],
      ['اسمح بالتصويب من بعيد لكن مع بلوك قوي.', 'Allow long shots but with a strong block.'],
      ['ضغط مفاجئ على تمريرة متوقعة لقطعها.', 'Jump an expected pass for a steal.'],
      ['بعد القطع أو التصدي: تصويب مباشر في المرمى الخالي من ملعبك.', 'After a steal or save: shoot straight into the empty goal.']
    ]),

  T('handball_quick_throw_off', 'handball', 'transition', 'intermediate',
    ['البداية السريعة بعد الهدف', 'Fast throw-off after conceding'],
    ['بعد أن يسجل الخصم، يمرر الحارس بسرعة للاعب في منطقة البداية في الوسط ويبدأ الهجوم قبل أن يعود الخصم إلى دفاع منظم.', 'After conceding, the keeper feeds a player in the centre throw-off area immediately to attack before the opponent sets up.'],
    ['لفريق ذي لياقة عالية ضد خصم بطيء في العودة.', 'For a fit team against an opponent slow to transition.'],
    [
      ['يجلب الحارس الكرة بسرعة ويمررها للاعب في منطقة البداية.', 'The keeper retrieves the ball and passes to the player in the throw-off area.'],
      ['يبدأ اللاعب بإشارة الحكم ويمرر إلى الأمام.', 'On the whistle he restarts and passes forward.'],
      ['الظهراء والجناحان منطلقون إلى الأمام.', 'Backs and wings are already sprinting forward.'],
      ['هجوم سريع ضد دفاع لم ينتظم بعد.', 'Attack quickly against an unset defence.']
    ])
);

/* ───────────── كرة الطائرة ───────────── */
ALL.push(
  T('volleyball_5_1', 'volleyball', 'system', 'intermediate',
    ['نظام ٥-١', '5-1 system'],
    ['معدّ واحد يُعِدّ في جميع الدورات، وخمسة ضاربين. يمنح ثباتًا في التوزيع، وعندما يكون المعدّ في الخط الأمامي لا يوجد إلا ضاربان في الأمام.', 'One setter sets in all six rotations with five hitters. Gives consistent setting; when the setter is front row there are only two front-row attackers.'],
    ['للفرق المتقدمة التي لديها معدّ ممتاز.', 'For advanced teams with a strong setter.'],
    [
      ['المعدّ ومقابله (أوبوزيت) في موقعين متقابلين في الدورة.', 'Setter and opposite are placed opposite each other in the rotation.'],
      ['ضاربا الطرف (أوتسايد) متقابلان، وكذلك لاعبا السنتر.', 'Outside hitters opposite each other; middles opposite each other.'],
      ['يتقدم المعدّ (بينيتريت) من الخط الخلفي إلى منطقة ٢/٣ مع كل إرسال للخصم.', 'The setter penetrates from the back row to zone 2/3 on each opponent serve.'],
      ['يدخل الليبرو مكان السنتر في الخط الخلفي.', 'The libero replaces the middles in the back row.'],
      ['وعندما يكون المعدّ في الخط الخلفي: ٣ ضاربين أماميين + ضرب خلفي (pipe).', 'With the setter back row: three front-row hitters plus the back-row pipe.']
    ]),

  T('volleyball_6_2', 'volleyball', 'system', 'intermediate',
    ['نظام ٦-٢', '6-2 system'],
    ['معدّان، كل منهما يُعِدّ وهو في الخط الخلفي، فيبقى دائمًا ٣ ضاربين في الخط الأمامي.', 'Two setters, each setting only from the back row, so there are always three front-row hitters.'],
    ['للفرق التي لديها معدّان جيدان وتحتاج دائمًا إلى ٣ ضاربين في الأمام.', 'For teams with two capable setters wanting three front-row attackers at all times.'],
    [
      ['المعدّان متقابلان في الدورة.', 'The two setters are opposite each other.'],
      ['المعدّ الموجود في الخلف هو الذي يُعِدّ.', 'The back-row setter sets.'],
      ['عندما ينتقل إلى الخط الأمامي يصبح ضاربًا (أو يُستبدل).', 'When he rotates to the front row he becomes a hitter (or is substituted).'],
      ['انتبه إلى التبديلات لأن النظام يتطلب تبديلات كثيرة متكررة.', 'Manage substitutions carefully — the system uses many.']
    ]),

  T('volleyball_serve_receive', 'volleyball', 'defense', 'beginner',
    ['استقبال الإرسال بثلاثة لاعبين', 'Three-passer serve receive'],
    ['ثلاثة مستقبلين (الليبرو وضاربا الطرف) يقسمون الملعب إلى ثلاث مناطق ليوصلوا كرة دقيقة إلى المعدّ.', 'Three passers (libero and two outsides) split the court into three lanes to deliver a good pass to the setter.'],
    ['في كل استقبال للإرسال، خاصة ضد الإرسال القوي.', 'Every serve reception, especially against tough servers.'],
    [
      ['الليبرو في الوسط والضاربان على الجانبين على بعد نحو ٦-٧ أمتار من الشبكة.', 'Libero in the middle, outsides on either side about 6-7 m from the net.'],
      ['بقية اللاعبين يبتعدون عن مسار الكرة ويستعدون للهجوم.', 'Other players hide out of the passing lanes, ready to attack.'],
      ['نداء مبكر: "لي" أو "سيب".', 'Call early: "mine" or "out".'],
      ['توجَّه الكرة إلى منطقة المعدّ (بين المنطقتين ٢ و٣، على بعد متر تقريبًا من الشبكة).', 'Pass to the setter target between zones 2 and 3, about 1 m off the net.']
    ],
    [['المنصة (الساعدان) موجهة نحو الهدف قبل وصول الكرة.', 'Angle the platform to the target before contact.']]),

  T('volleyball_quick_attack', 'volleyball', 'attack', 'intermediate',
    ['الضربة السريعة (كويك / A1)', 'Quick attack (first-tempo / A quick)'],
    ['ينطلق لاعب السنتر ليضرب قبل إعداد المعدّ أو معه، كرة منخفضة سريعة أمام المعدّ، فيسحب لاعب حائط الصد في السنتر.', 'The middle hitter jumps before or as the setter sets, hitting a low fast ball just in front of the setter and pulling the middle blocker.'],
    ['مع استقبال جيد، لتثبيت سنتر الخصم.', 'Off a good pass, to pin the opponent’s middle blocker.'],
    [
      ['يصل الاستقبال إلى المعدّ بدقة.', 'A good pass reaches the setter.'],
      ['يبدأ السنتر خطواته والكرة في الهواء، ويكون في الهواء لحظة الإعداد.', 'The middle starts his approach while the pass is in the air and is airborne at the set.'],
      ['يرفع المعدّ كرة قصيرة سريعة أمام يد الضارب.', 'The setter delivers a short, fast ball to the hitter’s hand.'],
      ['الضرب بزاوية أو على الخط حسب الحائط.', 'Hit angle or line depending on the block.']
    ]),

  T('volleyball_combination_play', 'volleyball', 'combination', 'advanced',
    ['اللعب المركّب (X / tandem)', 'Combination play (X and tandem)'],
    ['ضاربان يتحركان في المنطقة نفسها بتوقيتين مختلفين: السنتر يضرب كويك، والضارب الثاني يأتي خلفه أو يتقاطع معه ويضرب كرة أعلى قليلًا.', 'Two hitters attack the same area with different tempos: the middle fakes or hits the quick while the second hitter crosses behind or follows for a slightly higher set.'],
    ['ضد حائط صد يقفز مع السنتر.', 'Against blockers who commit on the middle.'],
    [
      ['يقفز السنتر للكويك أمام المعدّ.', 'The middle jumps for the quick in front of the setter.'],
      ['يأتي الضارب الثاني متأخرًا خلف السنتر (تاندم) أو يتقاطع معه (X).', 'The second hitter comes late behind the middle (tandem) or crosses him (X).'],
      ['يختار المعدّ حسب الحائط: الكويك أو الكرة الثانية.', 'The setter chooses by the block: the quick or the second ball.'],
      ['يضرب الضارب في الفراغ الذي تركه الحائط.', 'The hitter attacks the gap left by the block.']
    ]),

  T('volleyball_pipe', 'volleyball', 'attack', 'intermediate',
    ['الضرب من الخط الخلفي (Pipe)', 'Back-row pipe attack'],
    ['ضارب من الخط الخلفي يقفز قبل خط الـ٣ أمتار ويضرب كرة في الوسط، فيضيف ضاربًا رابعًا إلى الهجوم.', 'A back-row hitter takes off behind the 3 m line and attacks through the middle, adding a fourth attacker.'],
    ['مع استقبال جيد ووجود المعدّ في الخط الأمامي، أو لتشتيت الحائط.', 'Off a good pass, especially when the setter is front row or to stretch the block.'],
    [
      ['يقفز السنتر للكويك ليثبّت الحائط.', 'The middle runs a quick to hold the block.'],
      ['يبدأ الضارب الخلفي خطواته من المنطقة ٦.', 'The back-row hitter approaches from zone 6.'],
      ['يقفز من خلف خط الـ٣ أمتار.', 'He takes off behind the 3 m line.'],
      ['يضرب في الوسط أو في الفراغ بين لاعبي الحائط.', 'He hits through the seam or the middle.']
    ],
    [['يجب أن يكون القفز من خلف خط الهجوم — والنزول أمامه مسموح.', 'Take-off must be behind the attack line — landing in front is legal.']]),

  T('volleyball_block_schemes', 'volleyball', 'defense', 'intermediate',
    ['خطط حائط الصد: القراءة، والتجمع، والالتزام', 'Block schemes: read, bunch, commit'],
    ['القراءة: ينتظر الحائط الإعداد ثم يتحرك. التجمّع (بانش): الثلاثة قريبون من الوسط. الالتزام (كوميت): يقفز السنتر مع الكويك.', 'Read: blockers wait for the set, then move. Bunch: all three start near the middle. Commit: the middle jumps with the quick hitter.'],
    ['حسب هجوم الخصم: فريق يعتمد على الكويك، أو على ضارب طرف واحد.', 'Based on the opponent: quick-heavy offences or a single dominant outside.'],
    [
      ['حدد أخطر ضارب قبل كل إرسال.', 'Identify the most dangerous hitter before each serve.'],
      ['اختر: سبريد (الانتشار) ضد هجوم الأطراف، وبانش ضد الوسط.', 'Choose: spread against wide attacks, bunch against the middle.'],
      ['تسلسل النظر: الكرة، ثم المعدّ، ثم الكرة، ثم الضارب.', 'Eye sequence: ball, setter, ball, hitter.'],
      ['أغلق الخط أو الزاوية حسب خطة الدفاع خلف الحائط.', 'Take line or angle according to the floor defence plan.']
    ]),

  T('volleyball_perimeter_defense', 'volleyball', 'defense', 'intermediate',
    ['الدفاع الأرضي المحيطي (Perimeter)', 'Perimeter floor defense'],
    ['اللاعبون الخلفيون على أطراف الملعب، واللاعب الأمامي غير المشارك في الحائط ينزل ليغطي الزاوية القصيرة. قوي ضد الضرب القوي.', 'Back-row defenders spread to the perimeter while the non-blocking front-row player drops to cover the short angle. Strong against hard-driven attacks.'],
    ['ضد فريق يعتمد على الضرب القوي أكثر من الكرات الخفيفة (تيب).', 'Against teams that hit hard more than they tip.'],
    [
      ['يغلق الحائط منطقة واحدة (الخط أو الزاوية).', 'The block takes one zone (line or angle).'],
      ['لاعب المنطقة ١ أو ٥ على الخط، ولاعب المنطقة ٦ في عمق الملعب.', 'Zone 1 or 5 on the line, zone 6 deep.'],
      ['الضارب الأمامي الحر ينزل إلى خط الـ٣ أمتار لتغطية الزاوية.', 'The free front-row player drops to the 3 m line for the angle.'],
      ['اللاعب الأقرب يستعد للكرات الخفيفة.', 'Nearest player covers tips.']
    ]),

  T('volleyball_transition', 'volleyball', 'transition', 'intermediate',
    ['التحول من الدفاع إلى الهجوم', 'Transition from defense to attack'],
    ['بعد الحائط أو الدفاع الأرضي، يعود الضاربون بسرعة إلى خلف خط الـ٣ أمتار ليأخذوا خطواتهم ويضربوا.', 'After blocking or digging, hitters quickly return off the net to open up and approach for the counter-attack.'],
    ['بعد كل استقبال دفاعي (ديج) ناجح.', 'After every successful dig.'],
    [
      ['ينزل لاعبو الحائط ويستديرون نحو الكرة.', 'Blockers land and turn toward the ball.'],
      ['يعود الضاربون إلى نقطة بداية الخطوات (نحو ٣-٤ أمتار).', 'Hitters retreat to their approach start (about 3-4 m).'],
      ['يصل المعدّ إلى الكرة، وإذا لم يستطع، يرفع لاعب آخر كرة عالية إلى الطرف.', 'The setter gets to the ball; if not, another player sets a high ball to the outside.'],
      ['الضرب من أي خيار متاح.', 'Attack from any available option.']
    ]),

  T('volleyball_serving_plan', 'volleyball', 'game_plan', 'intermediate',
    ['خطة الإرسال التكتيكية', 'Tactical serving plan'],
    ['إرسال موجّه إلى أضعف مستقبل، أو إلى المنطقة بين لاعبَين، أو إلى الضارب الذي سيهاجم لإبطاء خطواته.', 'Target the weakest passer, the seam between passers, or the hitter who is about to attack to disrupt his approach.'],
    ['تُوضع قبل المباراة بالتحليل، وتُعدَّل في كل دورة.', 'Planned from scouting and adjusted by rotation.'],
    [
      ['حدد أضعف مستقبل في الفريق.', 'Identify the weakest passer.'],
      ['اختر نوع الإرسال: جامب فلوت للدقة، وجامب سبين للقوة.', 'Choose the serve: jump float for accuracy, jump spin for power.'],
      ['وجّه الإرسال إلى الفاصل بين لاعبَين أو إلى المنطقة ١ لتصعّب تحرك المعدّ.', 'Serve seams, or to zone 1 to complicate the setter’s penetration.'],
      ['في أوقات الضغط (النقطة ٢٠+): دقة أكبر وأخطاء أقل.', 'Under pressure (20+ points): prioritise accuracy and fewer errors.']
    ])
);


export const SPORT_TACTICS = ALL;
