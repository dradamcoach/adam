/*
 * مكتبة الرياضة — الخطط التكتيكية (الجزء الثاني)
 * =================================================
 * الرجبي، الهوكي، الصالات، كرة الماء، البيسبول، رياضات المضرب، وخطط السباقات
 * (عدو، مسافات متوسطة، ماراثون، جري، دراجات، ترايثلون، سباحة، تجديف، هايروكس، كروس فيت).
 * كل عنصر: النوع، المستوى، الاسم، الوصف، متى يُستخدم، الخطوات بالترتيب، ونقاط تعليمية.
 * بيانات فقط — لا يوجد منطق هنا. التحقق: node tools/check-hub.js tactics library/tactics-b.js
 *
 * ملاحظة: المقصود بـ"هوكي" هنا هوكي الميدان (الأكثر انتشارًا في مصر) وقوانين FIH.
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

/* ───────────── رجبي ───────────── */
ALL.push(
  T('rugby_scrum_8_9', 'rugby', 'set_piece', 'intermediate',
    ['لعبة من الاسكرام (٨-٩)', 'Scrum play (8-9)'],
    ['استغلال كرة الاسكرام النظيفة: يحمل رقم ٨ الكرة من خلف الاسكرام ويهاجم الجانب الضيق مع الـ٩ بينما لا يزال الدفاع متجمعًا.', 'Use clean scrum ball: the No. 8 picks from the base and attacks the short side with the 9 while the defence is still bunched.'],
    ['اسكرام ثابت متقدم، وخصوصًا عندما تتوفر مساحة في الجانب الضيق ولا يدافع فيه سوى جناح واحد.', 'A stable, going-forward scrum, especially when the short side has space and only one defender.'],
    [
      ['اتفقوا على الإشارة قبل الإدخال: كرة سريعة لرقم ٨.', 'Agree the call before the feed: quick ball to the No. 8.'],
      ['يضرب الهوكر الكرة بكعبه للخلف حتى قدمي رقم ٨ بينما يثبّت المهاجمون الدفعة.', 'The hooker strikes the ball back to the No. 8’s feet while the pack holds the shove.'],
      ['يلتقط رقم ٨ الكرة ويركض نحو الجانب الضيق ويثبّت الفلانكر المدافع.', 'The No. 8 picks up and runs at the short side, fixing the defending flanker.'],
      ['يمرر للـ٩ أو للجناح في المساحة الفارغة، أو يواصل بنفسه إذا اتجه المدافع نحو التمريرة.', 'Pass to the 9 or wing in space, or carry on if the defender drifts to the pass.'],
      ['ينفصل الفلانكرز بسرعة ويدعمون لتكوين راك سريع.', 'Flankers detach quickly to support and secure a fast ruck.']
    ],
    [['لا يلتقط رقم ٨ الكرة إلا عندما تكون ثابتة عند قدمه.', 'The No. 8 picks only when the ball is settled at his feet.'], ['الجانب الضيق = سرعة قرار، لا قوة فقط.', 'Short side is about speed of decision, not just power.']]),

  T('rugby_lineout_maul', 'rugby', 'set_piece', 'intermediate',
    ['لاين أوت ومول دافع', 'Lineout catch and drive maul'],
    ['استلام الكرة في اللاين أوت وتكوين مول منظم يدفع للأمام، وهو من أقوى طرق التسجيل قرب خط الخصم.', 'Win the lineout and form an organised driving maul — one of the most effective scoring tools near the opponent’s line.'],
    ['لاين أوت داخل منطقة الـ٢٢ مترًا الخاصة بالخصم، أو بعد ركلة جزاء إلى خط التماس.', 'A lineout inside the opponent’s 22, typically after a penalty kicked to touch.'],
    [
      ['يرمي الهوكر الكرة في خط مستقيم إلى القافز المتفق عليه (غالبًا في المنتصف أو الخلف).', 'The hooker throws straight to the called jumper (often middle or back).'],
      ['يرفع الرافعون القافز ثم ينزلونه بثبات والكرة محمية في جهة ظهره.', 'Lifters raise and return the jumper safely with the ball protected away from the defence.'],
      ['يلتحم اللاعبون حول حامل الكرة، وتُنقل الكرة إلى آخر لاعب في المول.', 'Players bind around the catcher and the ball is transferred to the back of the maul.'],
      ['الدفع منخفض ومتزامن في اتجاه واحد، مع تغيير الزاوية إذا أوقف الدفاع المول.', 'Drive low and together in one direction, changing angle if the defence stalls it.'],
      ['عندما يعبرون الخط يُنزل آخر لاعب الكرة، أو يفتح الـ٩ اللعب إذا توقف المول.', 'Once over the line the tail player grounds; if the maul stops, the 9 releases the ball.']
    ],
    [['الرمية المستقيمة شرط قانوني — رمية غير مستقيمة = اسكرام للخصم.', 'A straight throw is a legal requirement — not straight gives the opponent a scrum.'], ['القانون: إذا توقف المول مرتين يجب إخراج الكرة.', 'Law: if the maul stops twice, the ball must be used.']]),

  T('rugby_pods_1331', 'rugby', 'system', 'advanced',
    ['نظام مجموعات ١-٣-٣-١', '1-3-3-1 forward pod system'],
    ['توزيع المهاجمين الثمانية على عرض الملعب: واحد عند كل خط تماس، ومجموعتان من ٣ في المنتصف، بحيث يجد الهجوم حامل كرة ودعمًا في كل مكان.', 'Spread the eight forwards across the pitch — one on each edge and two pods of three in midfield — so the attack has carriers and support everywhere.'],
    ['في اللعب المفتوح بعد أكثر من مرحلة، للفرق التي تتمتع بلياقة وتواصل جيدين.', 'In open multi-phase play for fit teams with good communication.'],
    [
      ['حدد الأدوار: مهاجم طرفي (غالبًا فلانكر أو هوكر) يقف قرب خط التماس.', 'Assign roles: an edge forward (often a flanker or hooker) near each touchline.'],
      ['مجموعتان من ٣ مهاجمين بين خطي الـ١٥ مترًا يمينًا ويسارًا.', 'Two pods of three forwards between the 15-metre lines.'],
      ['يقف الباك لاين خلف المجموعات أو بينها ليلعب خارجها ويستغل المساحة.', 'Backs sit behind or between the pods to play out the back and exploit space.'],
      ['في كل مجموعة: لاعب يحمل الكرة واثنان يدعمانه ويكوّنان الراك بسرعة.', 'In each pod one carries and two clean out the ruck immediately.'],
      ['بعد كل راك، تعود المجموعات إلى التوزيع نفسه قبل المرحلة التالية.', 'After each ruck the pods reset to the same shape before the next phase.']
    ],
    [['الشكل أهم من الأسماء: كل لاعب يملأ الفراغ الأقرب إليه.', 'Shape matters more than names: fill the nearest gap.']]),

  T('rugby_pick_and_go', 'rugby', 'attack', 'beginner',
    ['بيك آند جو قرب الخط', 'Pick and go near the line'],
    ['يلتقط المهاجمون الكرة من الراك ويندفعون مباشرة بخطوات قصيرة، ليكسبوا سنتيمترات نحو الخط قبل أن يتمكن الدفاع من التنظيم.', 'Forwards pick from the base of the ruck and drive straight in short bursts, gaining inches to the line before the defence can reorganise.'],
    ['على بُعد ٥ أمتار أو أقل من خط التسجيل.', 'Within about five metres of the try line.'],
    [
      ['لا يمرر الـ٩؛ بل يلتقط المهاجم الأقرب الكرة مباشرة من الراك.', 'The 9 does not pass; the nearest forward picks directly from the ruck.'],
      ['يدخل منخفضًا جدًا بكتفه نحو الفراغ بين المدافعين.', 'Go in very low, shoulder first, at the gap between defenders.'],
      ['يلتحم به لاعبا دعم فورًا ليواصلا الدفع.', 'Two supporters latch on immediately to add drive.'],
      ['بعد إيقافه، يضع الكرة للخلف أو يمدها إلى خط التسجيل إذا كان قريبًا.', 'When stopped, place the ball back or reach for the line if close.']
    ],
    [['كن أكثر انخفاضًا من المدافع.', 'Be lower than the defender.'], ['مدّ الكرة إلى الخط مسموح فقط فور الإيقاف مباشرة (دبل موفمنت ممنوع).', 'Reaching is only legal immediately on being tackled (no double movement).']]),

  T('rugby_2v1_overlap', 'rugby', 'attack', 'beginner',
    ['٢ ضد ١ واستغلال الزيادة العددية', '2v1 draw-and-pass overlap'],
    ['يثبّت حامل الكرة المدافع الأخير بالركض نحوه، ثم يمرر في التوقيت الصحيح للزميل الخارجي فيركض نحو الخط وحده.', 'The ball carrier fixes the last defender by running at him, then passes at the right moment so the outside man runs in clear.'],
    ['عندما يكون عدد المهاجمين أكبر من عدد المدافعين على الطرف.', 'Whenever attackers outnumber defenders on the edge.'],
    [
      ['اركض نحو الكتف الداخلي للمدافع، لا نحو خط التماس.', 'Run at the defender’s inside shoulder, not toward the touchline.'],
      ['اجعل الزميل على بعد ٣-٥ أمتار للخارج ومتأخرًا قليلًا بحيث تكون التمريرة للخلف.', 'Keep the support player 3-5 m wide and slightly deep so the pass goes backwards.'],
      ['مرر باليدين عندما يلتزم المدافع بك (أي ينتقل وزنه نحوك).', 'Pass two-handed once the defender commits his weight to you.'],
      ['يستلم الزميل الكرة وهو يركض بسرعة ويتقدم في خط مستقيم.', 'The receiver takes it at pace and straightens toward the line.']
    ],
    [['التمرير المبكر = يلحق المدافع بالزميل، والمتأخر = يُمسَك بك.', 'Too early and he drifts onto the receiver; too late and you get tackled.']]),

  T('rugby_blitz_defence', 'rugby', 'defense', 'advanced',
    ['الدفاع الهجومي (بليتز)', 'Blitz (rush) defence'],
    ['يتقدم خط الدفاع كله بسرعة وبشكل متوازٍ دون انتظار، ليقلص وقت الهجوم ومساحته ويكسب الاحتكاك أمام خط الأفضلية.', 'The whole line rushes up quickly and evenly, cutting the attack’s time and space and winning contact in front of the gain line.'],
    ['ضد فرق تعتمد على التمرير الواسع أو لاعب ١٠ يحتاج إلى الوقت.', 'Against teams relying on wide passing or a fly-half who needs time.'],
    [
      ['ينتظم الخط بسرعة بعد الراك ويحدد كل مدافع لاعبه ("أنا معه").', 'Reset quickly after the ruck and call your man.'],
      ['التقدم معًا على إشارة واحدة (غالبًا أول لمسة للـ٩).', 'Go together on one trigger, usually the 9 touching the ball.'],
      ['يغلق المدافعون الخارجيون من الخارج إلى الداخل ليحاصروا الكرة.', 'Outside defenders come in from out to in to trap the ball.'],
      ['المتدخل الأول يستهدف الكرة، والثاني يحاول سرقتها أو إبطاء الراك.', 'The first tackler targets the ball; the second contests or slows the ruck.']
    ],
    [['أي لاعب يتقدم وحده يُحدث ثغرة.', 'A single defender rushing alone creates a hole.'], ['لا تتجاوز خط الأوفسايد (آخر قدم في الراك).', 'Stay onside behind the hindmost foot of the ruck.']]),

  T('rugby_drift_defence', 'rugby', 'defense', 'intermediate',
    ['الدفاع الانزلاقي (دريفت)', 'Drift defence'],
    ['يتقدم الدفاع بحذر وينزلق نحو خط التماس، مستخدمًا الخط كمدافع إضافي ليحوّل الزيادة العددية إلى مواجهة متكافئة.', 'The line advances steadily and slides toward the touchline, using it as an extra defender to neutralise an overlap.'],
    ['عندما يملك الهجوم زيادة عددية على الطرف، أو ضد الفرق السريعة في الركض.', 'When the attack has an overlap wide, or against quick outside backs.'],
    [
      ['يتولى المدافع الداخلي حامل الكرة أو اللاعب الذي أمامه.', 'The inside defender takes the carrier or his direct man.'],
      ['يتحرك المدافعون الخارجيون بزاوية نحو الخارج مع التمريرة ("انزلق").', 'Outside defenders slide outward with each pass.'],
      ['يغطي الظهير الأخير (١٥) المنطقة الخلفية والركلات.', 'The fullback covers the back field and kicks.'],
      ['الهدف: دفع الهجوم نحو خط التماس وتنفيذ التدخل هناك.', 'Aim to push the attack toward touch and make the tackle there.']
    ],
    [['تكلّم باستمرار: "انزلق" و"معي".', 'Talk constantly: "drift" and "I’ve got him".'], ['لا تترك كتفك الداخلي مكشوفًا للقطع نحو الداخل.', 'Do not open your inside shoulder to the cut-back.']]),

  T('rugby_kick_return_counter', 'rugby', 'counter', 'intermediate',
    ['هجوم مضاد من الركلة الطويلة', 'Counter-attack from a kick return'],
    ['استقبال ركلة الخصم والهجوم فورًا قبل أن ينتظم خط مطاردته، مع استغلال المساحة حيث يقل المطاردون.', 'Field the opponent’s kick and attack immediately before his chase line is organised, exploiting space where the chasers are thin.'],
    ['عندما تكون الركلة طويلة ومطاردة الخصم متقطعة أو آتية من جهة واحدة.', 'When the kick is long and the chase is ragged or comes from one side.'],
    [
      ['يستلم الظهير الكرة وعينه على خط المطاردة: أين الفراغ؟', 'The receiver fields the ball while reading the chase for gaps.'],
      ['يعود الجناحان بسرعة ويقفان بجانبه للتمرير.', 'Wings retreat quickly and form width alongside him.'],
      ['اركض نحو المطارد الأبطأ أو نحو الجهة الأقل عددًا.', 'Run at the slowest chaser or to the thin side.'],
      ['إذا لم توجد مساحة: ركلة ثانية نحو المكان المفتوح، أو تقبّل الالتحام وأنزل الكرة للدعم.', 'If no space appears, kick again to space or take contact and recycle.']
    ],
    [['القرار في أول ثانيتين.', 'Decide within the first two seconds.']]),

  T('rugby_box_kick_exit', 'rugby', 'game_plan', 'intermediate',
    ['الخروج من منطقة الـ٢٢ الخاصة بك بالبوكس كيك', 'Exit strategy: box kick from own 22'],
    ['خطة آمنة للخروج من منطقة الخطر: يركل الـ٩ كرة عالية فوق خط الدفاع بينما يتنافس المطاردون عليها أو يتدخلون على المستقبِل.', 'A safe exit from danger: the 9 kicks a high contestable ball over the defence while chasers compete for it or tackle the receiver.'],
    ['تحت الضغط داخل منطقة الـ٢٢ مترًا الخاصة بك، أو في الأجواء الممطرة أو مع اتجاه الريح.', 'Under pressure inside your own 22, or in wet conditions or with the wind.'],
    [
      ['كوّنوا راكًا ثابتًا ومحميًا مع لاعب يقف لحماية الـ٩ (البلوكر).', 'Build a stable, protected ruck with a guard to shield the 9.'],
      ['يركل الـ٩ الكرة عاليًا (زمن طيران حوالي ٤-٥ ثوانٍ) نحو خط التماس.', 'The 9 kicks high (roughly 4-5 seconds hang time) toward the touchline area.'],
      ['يطارد الجناح ليقفز على الكرة أو يتدخل على المستقبِل لحظة هبوطه.', 'The wing chases to contest in the air or tackle on landing.'],
      ['يتقدم باقي الخط معًا لمنع الهجوم المضاد.', 'The rest of the line rises together to shut down any counter.']
    ],
    [['لا يلمس المطارد المستقبِل وهو في الهواء — فهذه مخالفة خطيرة.', 'Never take the receiver in the air — dangerous and penalised.']])
);

/* ───────────── هوكي (هوكي الميدان) ───────────── */
ALL.push(
  T('hockey_pc_drag_flick', 'hockey', 'set_piece', 'intermediate',
    ['ركنية قصيرة: إدخال - إيقاف - دراج فليك', 'Penalty corner: inject, stop, drag flick'],
    ['اللعبة الأساسية في الركنية القصيرة: الإدخال من خط النهاية، الإيقاف عند حافة الدائرة، والتسديد بالدراج فليك نحو الزوايا.', 'The core penalty-corner routine: inject from the back line, stop at the top of the circle, drag-flick to the corners.'],
    ['في كل ركنية قصيرة إذا كان لديك لاعب دراج فليك متخصص.', 'On every penalty corner when you have a specialist drag-flicker.'],
    [
      ['يرسل المُدخِل الكرة بقوة ودقة إلى نقطة الإيقاف المتفق عليها.', 'The injector pushes the ball hard and accurately to the agreed stopping point.'],
      ['يثبّت لاعب الإيقاف الكرة خارج خط الدائرة، إذ يجب أن تخرج الكرة من الدائرة قبل التسديد.', 'The stopper traps it; the ball must travel outside the circle before a shot.'],
      ['يسحب المسدد الكرة على طول العصا ويطلقها بحركة جسم كاملة نحو الزاوية.', 'The flicker drags the ball along the stick and releases it with full-body action toward a corner.'],
      ['لاعبون عند القائمين أو أمام الحارس للتحويل أو المتابعة.', 'Players on the posts or in front of the keeper look for deflections and rebounds.']
    ],
    [['القانون: إذا كانت التسديدة الأولى ضربة (هيت) فيجب أن تعبر خط المرمى تحت ارتفاع ٤٦٠ مم، ويُسمح بالدراج فليك أعلى من ذلك بشرط الأمان.', 'Law: if the first shot is a hit it must cross the goal line below 460 mm; a flick or drag may be higher if not dangerous.']]),

  T('hockey_pc_slip_deflection', 'hockey', 'set_piece', 'advanced',
    ['ركنية قصيرة: تمريرة جانبية وتحويل على القائم', 'Penalty corner: slip pass to post deflection'],
    ['بدلًا من التسديد المباشر، تُمرَّر الكرة جانبيًا إلى لاعب عند القائم يحوّلها إلى المرمى، بينما يكون أول مدافع قد اندفع نحو المسدد.', 'Instead of a direct shot, the ball is slipped to a player at the post who deflects it in while the first runner has committed to the flicker.'],
    ['ضد دفاع يكون أول مدافع فيه (الرانر) سريعًا جدًا ومركّزًا على المسدد.', 'Against a very fast first runner focused on the flicker.'],
    [
      ['الإدخال والإيقاف المعتادان نفسهما بحيث يظنها الدفاع تسديدة.', 'Standard inject and stop to sell the shot.'],
      ['يؤدي المسدد حركة التسديد، ثم يمرر كرة أرضية لزميل على الجانب.', 'The flicker shapes to shoot, then slips the ball flat to a teammate at the side.'],
      ['يمرر الزميل كرة عرضية سريعة نحو القائم البعيد.', 'The teammate passes quickly across toward the far post.'],
      ['يحوّل اللاعب الموجود عند القائم الكرة بعصا منخفضة إلى المرمى.', 'The post player deflects it in with a low stick.']
    ],
    [['التوقيت كله مرتبط بالرانر: يجب أن يكون قد التزم.', 'Timing depends on the first runner having committed.']]),

  T('hockey_pc_defence', 'hockey', 'defense', 'intermediate',
    ['الدفاع في الركنية القصيرة', 'Penalty corner defence'],
    ['خمسة مدافعين فقط (منهم الحارس) خلف خط النهاية، والباقون عند خط المنتصف؛ ولكل منهم دور محدد لإغلاق التسديدة والتحويلات.', 'Only five defenders (including the keeper) behind the back line, the rest at the halfway line; each has a set role to block the shot and deflections.'],
    ['في كل ركنية قصيرة تُحتسب ضدك.', 'On every penalty corner conceded.'],
    [
      ['يندفع الرانر الأول مباشرة نحو المسدد لإغلاق زاوية التسديد (مرتديًا واقيًا).', 'The first runner charges the flicker to close the shooting angle (with protective equipment).'],
      ['يتقدم الحارس خطوة ويتخذ وضعًا يغطي الزاوية المتبقية.', 'The keeper steps out and sets to cover the remaining angle.'],
      ['يغطي لاعب عند القائم (أو قرب الحارس) الجزء الذي لا يصل إليه الحارس.', 'A post player covers what the keeper cannot reach.'],
      ['يغطي لاعبان آخران التمريرات الجانبية والتحويلات.', 'Two others cover slip passes and deflection options.'],
      ['بعد التسديدة: تشتيت فوري للكرة بعيدًا عن الدائرة.', 'After the shot, clear the ball out of the circle immediately.']
    ],
    [['لا يتحرك أحد قبل لعب الكرة — وإلا تُعاد الركنية أو يُخرَج المدافع.', 'Do not break before the ball is played — the defender is sent to halfway.']]),

  T('hockey_433', 'hockey', 'system', 'beginner',
    ['تشكيل ٤-٣-٣', '4-3-3 formation'],
    ['تشكيل متوازن: أربعة مدافعين وثلاثة لاعبي وسط وثلاثة مهاجمين إضافة إلى الحارس، يوفر عرضًا جيدًا في الهجوم وتغطية في الدفاع.', 'A balanced shape: four defenders, three midfielders, three forwards plus the keeper — good width going forward and cover at the back.'],
    ['كتشكيل أساسي لأغلب الفرق، وخصوصًا فرق الناشئين.', 'As a default system, especially for developing teams.'],
    [
      ['قلبا دفاع يغطي كل منهما الآخر، وظهيران جانبيان يتقدمان للهجوم بالتناوب.', 'Two centre-backs cover each other; full-backs overlap in turn.'],
      ['لاعب وسط ارتكاز يوزع اللعب، ولاعبا وسط يربطان بالهجوم.', 'A holding midfielder distributes; two link players join the attack.'],
      ['مهاجم في المنتصف يثبّت قلبي الدفاع، وجناحان يحافظان على العرض.', 'A centre-forward pins the centre-backs; two wide forwards hold width.'],
      ['عند الدفاع: يضغط المهاجمون أولًا، ويغلق الوسط خطوط التمرير.', 'Out of possession the forwards press first and midfield blocks passing lanes.']
    ]),

  T('hockey_half_court_press', 'hockey', 'defense', 'intermediate',
    ['الضغط من منتصف الملعب', 'Half-court press'],
    ['ينتظر الفريق الخصم عند منتصف الملعب تقريبًا ويوجّه الكرة نحو خط التماس، ثم يضغط جماعيًا لقطعها.', 'The team sets up around halfway, channels the ball toward the sideline, then presses collectively to win it.'],
    ['ضد فرق تبني اللعب من الخلف بثقة، أو عندما تريد الحفاظ على جهدك.', 'Against teams that build confidently from the back, or to conserve energy.'],
    [
      ['يغلق المهاجم الأوسط التمريرة إلى قلب الدفاع الآخر.', 'The centre-forward blocks the switch between centre-backs.'],
      ['عندما تذهب الكرة إلى الطرف، يضغط الجناح من الداخل إلى الخارج.', 'When the ball goes wide, the wide forward presses from inside out.'],
      ['يغلق الوسط التمريرات القريبة، ويقترب الظهير من المستقبِل.', 'Midfielders shut short options; the full-back steps onto the receiver.'],
      ['التدخل عند خط التماس، والانطلاق فورًا إذا قُطعت الكرة.', 'Tackle near the sideline and break immediately on a turnover.']
    ],
    [['الضغط يكون جماعيًا أو لا يكون.', 'Press together or not at all.']]),

  T('hockey_baseline_cutback', 'hockey', 'attack', 'intermediate',
    ['الاختراق لخط النهاية والتمرير المرتد', 'Baseline drive and cut-back'],
    ['يصل الجناح أو الظهير المتقدم إلى خط النهاية داخل الدائرة أو قربها ويمرر للخلف لزميل قادم، لأن الأهداف لا تُحتسب إلا من داخل الدائرة.', 'A wide player drives to the baseline and cuts the ball back to an arriving teammate — goals only count from inside the circle.'],
    ['عندما يغلق الخصم العمق ويترك الأطراف.', 'When the opponent packs the centre and leaves the flanks.'],
    [
      ['تقدّم بالكرة بسرعة على الطرف مع ظهير يدعمك من الخلف.', 'Carry the ball quickly down the flank with a full-back overlapping behind.'],
      ['ادخل الدائرة قرب خط النهاية.', 'Enter the circle near the baseline.'],
      ['يركض المهاجم الأوسط نحو القائم القريب، ويصل لاعب وسط متأخرًا إلى حافة الدائرة.', 'The centre-forward attacks the near post; a midfielder arrives late at the top of the circle.'],
      ['مرر كرة أرضية للخلف بين الحارس والمدافعين.', 'Pass flat and backward between the keeper and defenders.']
    ]),

  T('hockey_self_pass', 'hockey', 'attack', 'beginner',
    ['الضربة الحرة السريعة (سيلف باس)', 'Quick free hit self-pass'],
    ['ينفذ اللاعب الضربة الحرة لنفسه وينطلق بالكرة فورًا قبل أن ينظم الدفاع نفسه.', 'The player takes the free hit to himself and runs with it immediately before the defence resets.'],
    ['أي ضربة حرة في وسط الملعب أو قرب منطقة الـ٢٣ مترًا عندما يكون الخصم غير منظم.', 'Any free hit in midfield or near the 23 when the opponent is disorganised.'],
    [
      ['يجب أن تكون الكرة ثابتة في مكان المخالفة تقريبًا.', 'The ball must be stationary at (about) the spot of the offence.'],
      ['ادفع الكرة لنفسك وانطلق في الفراغ.', 'Tap the ball to yourself and accelerate into space.'],
      ['في منطقة الـ٢٣ مترًا الخاصة بالخصم: يجب أن تتحرك الكرة ٥ أمتار قبل دخول الدائرة.', 'In the attacking 23 the ball must travel 5 m before entering the circle.'],
      ['مرر أو اخترق عندما يقترب الدفاع.', 'Pass or penetrate once defenders close.']
    ],
    [['يجب أن يبتعد المدافعون ٥ أمتار — فاستغل من لا يزال قريبًا.', 'Defenders must be 5 m away — punish those who are not.']]),

  T('hockey_counter_aerial', 'hockey', 'counter', 'advanced',
    ['الهجوم المضاد بالكرة الهوائية', 'Counter-attack with an aerial'],
    ['بعد قطع الكرة في منطقتك، تمريرة هوائية طويلة (سكوب) فوق خط الوسط لمهاجم منطلق، فتتجاوز الضغط كله في لمسة واحدة.', 'After a turnover deep in your half, a long aerial scoop over midfield to a running forward bypasses the press in one action.'],
    ['عندما يتقدم الخصم بعدد كبير وتوجد مساحة خلف دفاعه.', 'When the opponent has committed numbers forward and space exists behind.'],
    [
      ['يرفع اللاعب الذي قطع الكرة رأسه فورًا.', 'The player who wins the ball lifts his head immediately.'],
      ['يركض المهاجم نحو المساحة خلف الدفاع.', 'The forward runs into the space behind the defence.'],
      ['ارفع الكرة بالسكوب في مسار آمن بعيدًا عن اللاعبين.', 'Scoop the aerial on a safe trajectory away from players.'],
      ['يسيطر المستقبِل على الكرة ويدخل الدائرة قبل عودة الدفاع.', 'The receiver controls and attacks the circle before defenders recover.']
    ],
    [['القانون: يُمنع الاقتراب من المستقبِل لأقل من ٥ أمتار حتى يسيطر على الكرة.', 'Law: opponents may not approach within 5 m of the receiver until the ball is controlled.']])
);

/* ───────────── كرة قدم الصالات ───────────── */
ALL.push(
  T('futsal_3_1', 'futsal', 'system', 'beginner',
    ['طريقة ٣-١ (المعين)', '3-1 system (diamond)'],
    ['ثلاثة لاعبين في الخلف وعلى الجانبين ولاعب محور (بيفوت) متقدم في الأمام؛ يمنح هذا الشكل توازنًا وخيار تمرير عميقًا دائمًا.', 'Three players at the back and wings with a pivot up front; gives balance and a permanent deep passing option.'],
    ['للفرق التي تملك لاعب محور قويًا يستلم وظهره للمرمى.', 'For teams with a strong pivot who can receive with his back to goal.'],
    [
      ['يبني اللاعب الخلفي (الفيكسو) اللعب من المنتصف ويحمي من المرتدات.', 'The fixo (last player) builds play centrally and guards against counters.'],
      ['يتمركز الجناحان (الألا) على الخطين الجانبيين لفتح العرض.', 'The wings (alas) hold width on the touchlines.'],
      ['يثبّت المحور نفسه أمام المدافع قريبًا من منطقة الجزاء.', 'The pivot pins his defender near the penalty area.'],
      ['تمريرة للمحور ثم حركة داعمة من الجناح (قطرية أو موازية) لاستلام التمريرة المرتدة.', 'Pass into the pivot, then a wing makes a supporting run (diagonal or parallel) for the lay-off.']
    ],
    [['يجب أن يحمي المحور الكرة بجسمه قبل الاستلام.', 'The pivot shields with his body before receiving.']]),

  T('futsal_4_0', 'futsal', 'system', 'advanced',
    ['طريقة ٤-٠ (الدوران)', '4-0 rotation system'],
    ['اللاعبون الأربعة على خط واحد تقريبًا دون محور ثابت؛ دوران مستمر وتمرير يتبعه تحرك لفتح مساحات للاختراق.', 'All four players start roughly in line with no fixed pivot; constant rotations and pass-and-follow movements open space to penetrate.'],
    ['ضد دفاع رجل لرجل، ومع لاعبين متقاربين في المهارات واللياقة.', 'Against man-to-man marking, with technically and physically similar players.'],
    [
      ['لاعبان في المنتصف ولاعبان على الطرفين على خط واحد تقريبًا قرب منتصف الملعب.', 'Two central and two wide, roughly level near halfway.'],
      ['مرر للجناح واركض قطريًا نحو المرمى (باس وجري).', 'Pass to the wing and make a diagonal run toward goal (pass and go).'],
      ['يتحرك اللاعبون الباقون لملء مكان من انطلق بحيث يبقى الشكل قائمًا.', 'The others rotate to fill the vacated positions and keep the shape.'],
      ['إذا تبع المدافع اللاعب المنطلق، تُفتح المساحة لحامل الكرة ليخترق أو يسدد.', 'If the defender follows the runner, space opens for the ball-carrier to drive or shoot.']
    ],
    [['كل تمريرة تتبعها حركة.', 'Every pass is followed by a movement.']]),

  T('futsal_power_play', 'futsal', 'attack', 'advanced',
    ['الحارس الطائر (٥ ضد ٤)', 'Flying goalkeeper power play (5v4)'],
    ['يتقدم الحارس (أو لاعب يرتدي قميص الحارس) للمشاركة في الهجوم ليصبح اللعب ٥ ضد ٤، وتدور الكرة حتى يتحرر أحد اللاعبين.', 'The keeper (or an outfield player in a keeper’s shirt) joins the attack to create 5 v 4, circulating until a shooter is free.'],
    ['عند التأخر في النتيجة في الدقائق الأخيرة، أو ضد فريق يدافع بتكتل.', 'When trailing late in the game or against a deep block.'],
    [
      ['انتظموا في شكل ٣-٢ أو ٢-٢-١ خارج المنطقة.', 'Set up in a 3-2 or 2-2-1 around the area.'],
      ['تمرير سريع بلمستين لتحريك الدفاع.', 'Circulate quickly with one or two touches to shift the defence.'],
      ['ابحث عن التمريرة العرضية للقائم البعيد أو التسديد من خارج المنطقة.', 'Look for the back-post pass or a shot from distance.'],
      ['يبقى اللاعب الخلفي قريبًا من منتصف الملعب بسبب المرمى الخالي.', 'The deepest player stays near halfway because the goal is empty.']
    ],
    [['القانون: لا يلمس الحارس الطائر الكرة مجددًا في نصف ملعبه بعد أن يمررها إلا إذا لمسها الخصم.', 'Law: a keeper who has played the ball in his own half may not touch it again there until an opponent does.'], ['أي تمريرة خاطئة = هدف في مرمى خالٍ.', 'A careless pass means a goal into an empty net.']]),

  T('futsal_defend_power_play', 'futsal', 'defense', 'advanced',
    ['الدفاع ضد الحارس الطائر', 'Defending the flying goalkeeper'],
    ['أربعة مدافعين في شكل معيّن (رومبس) أو مربع داخل المنطقة وحولها، يغلقون العمق ولا يسمحون إلا بالتسديد البعيد المراقَب.', 'Four defenders in a diamond or box in and around the area, closing the centre and conceding only controlled long shots.'],
    ['عندما يستخدم الخصم الحارس الطائر.', 'Whenever the opponent uses a flying keeper.'],
    [
      ['انتظموا بسرعة في شكل معين أو مربع قرب المنطقة.', 'Set quickly into a diamond or box near the area.'],
      ['يتحرك كل مدافع مع الكرة ويغلق خط التمرير نحو القائم البعيد.', 'Shift with the ball and block the pass to the back post.'],
      ['يضغط اللاعب الأقرب على حامل الكرة دون تسرّع.', 'The nearest defender pressures the ball without diving in.'],
      ['إذا قطعتم الكرة: سددوا نحو المرمى الخالي بسرعة ودقة.', 'On a turnover, shoot quickly and accurately at the empty goal.']
    ],
    [['الصبر أهم من الضغط العشوائي.', 'Patience beats random pressing.']]),

  T('futsal_kick_in', 'futsal', 'set_piece', 'intermediate',
    ['لعبة ركلة التماس (كيك إن)', 'Kick-in routine'],
    ['في كرة الصالات تُلعب ركلة التماس بالقدم من على الخط ويجب تنفيذها خلال ٤ ثوانٍ؛ والجمل المحفوظة تصنع فرص تسجيل قريبة.', 'Futsal restarts from the touchline with a kick that must be taken within four seconds; rehearsed routines create close-range chances.'],
    ['ركلات التماس في الثلث الهجومي.', 'Kick-ins in the attacking third.'],
    [
      ['ينفذ اللاعب والكرة ثابتة على الخط وقدمه على الخط أو خارجه.', 'The taker places the ball on the line with his support foot on or behind it.'],
      ['يعمل لاعب ستارة (بلوك) على مدافع ليحرر زميله.', 'One player screens a defender to free a teammate.'],
      ['يركض الزميل المتحرر نحو القائم البعيد أو يستلم عند حافة المنطقة.', 'The freed player runs to the back post or receives at the edge of the area.'],
      ['تسديد مباشر أو لمسة تحويل.', 'Shoot first time or deflect.']
    ],
    [['يجب أن يبتعد المدافعون ٥ أمتار.', 'Opponents must be at least 5 m away.'], ['عُدّ الثواني الأربع في ذهنك.', 'Count the four seconds in your head.']]),

  T('futsal_corner', 'futsal', 'set_piece', 'intermediate',
    ['لعبة الركنية', 'Corner kick routine'],
    ['الركنية في كرة الصالات قريبة جدًا من المرمى؛ ومن جملها تمريرة أرضية إلى حافة المنطقة وتسديد مباشر من لاعب قادم.', 'Futsal corners are very close to goal; a ground pass to the edge of the area for an arriving shooter is a classic routine.'],
    ['أي ركنية، مع تنويع الجمل بحيث لا يقرؤها الخصم.', 'Any corner, rotating routines so they cannot be read.'],
    [
      ['يقف اللاعبون في شكل متفق عليه (مثلًا اثنان قرب القائمين وواحد عند القوس).', 'Players take agreed positions (e.g., two near the posts and one at the arc).'],
      ['حركة وهمية من اللاعبين القريبين تسحب المدافعين.', 'Decoy movements from near players drag markers.'],
      ['تمريرة أرضية سريعة للاعب القادم من الخلف.', 'A fast ground pass to the player arriving from deep.'],
      ['تسديد مباشر مع متابعة اللاعبين عند القائمين.', 'First-time shot with players at the posts following in.']
    ],
    [['تنطبق قاعدة الثواني الأربع والأمتار الخمسة نفسها.', 'Same four-second and five-metre rules apply.']]),

  T('futsal_full_press', 'futsal', 'defense', 'intermediate',
    ['الضغط العالي رجل لرجل', 'Full-court man-to-man press'],
    ['كل لاعب مسؤول عن لاعب منذ أول استلام للخصم، لإجباره على الخطأ في نصف ملعبه أو على الكرات الطويلة.', 'Each player tracks an opponent from the first touch, forcing errors in the opponent’s half or long balls.'],
    ['ضد فرق ضعيفة في بناء اللعب، أو عندما تحتاج إلى قطع الكرة بسرعة.', 'Against weak build-up teams, or when you need a quick turnover.'],
    [
      ['يحدد كل لاعب رقيبه عند استئناف اللعب.', 'Each player picks up his man at the restart.'],
      ['أغلق خط التمرير على رقيبك وابقَ بينه وبين الكرة.', 'Deny the pass by staying between your man and the ball.'],
      ['إذا تم تجاوز زميل، يبدّل اللاعب الأقرب (سويتش) مع التنبيه بصوته.', 'If a teammate is beaten, the nearest player switches with a call.'],
      ['يكون الحارس جاهزًا للكرات الطويلة خلف الضغط.', 'The keeper sweeps long balls played over the press.']
    ],
    [['القانون: ٤ ثوانٍ للحارس في نصف ملعبه — والضغط يستغلها.', 'Law: the keeper has four seconds in his own half — pressing exploits it.']]),

  T('futsal_gk_counter', 'futsal', 'transition', 'intermediate',
    ['المرتدة من رمية الحارس', 'Counter from a goalkeeper throw'],
    ['بعد أن يمسك الحارس الكرة، تصنع رمية سريعة ودقيقة إلى لاعب منطلق موقف ٢ ضد ١ أو ٣ ضد ٢ قبل عودة الخصم.', 'After a save, a quick, accurate throw to a breaking player creates 2 v 1 or 3 v 2 before the opponent recovers.'],
    ['كلما أنهى الخصم هجمة بعدد كبير من اللاعبين.', 'Whenever the opponent finishes an attack with numbers forward.'],
    [
      ['يمسك الحارس الكرة ويرفع رأسه مباشرة.', 'The keeper secures the ball and looks up immediately.'],
      ['ينطلق الجناح البعيد في المساحة الخالية.', 'The far wing breaks into open space.'],
      ['رمية باليد (فوق الكتف أو دحرجة) أمام اللاعب لا عند قدميه.', 'Throw (overarm or bowled) into the runner’s path, not to his feet.'],
      ['يهاجم اللاعب المرمى بينما يركض زميل معه نحو القائم الثاني.', 'The receiver attacks the goal with a teammate running to the far post.']
    ],
    [['لدى الحارس ٤ ثوانٍ فقط — فقرر بسرعة.', 'The keeper has only four seconds — decide fast.']]),

  T('futsal_pivot_play', 'futsal', 'attack', 'intermediate',
    ['اللعب على المحور (بيفوت)', 'Playing through the pivot'],
    ['التمرير للمحور وظهره للمرمى، فيعيد الكرة لزميل قادم أو يستدير بنفسه ويسدد.', 'Feed the pivot with his back to goal; he lays off to an arriving teammate or turns and shoots.'],
    ['ضد مدافع قصير أو بطيء على المحور، أو عندما يغلق الدفاع الطرفين.', 'Against a smaller or slower marker on the pivot, or when wide areas are blocked.'],
    [
      ['يثبّت المحور المدافع بجسمه ويطلب الكرة على القدم البعيدة.', 'The pivot pins his defender and asks for the ball on his far foot.'],
      ['تمريرة أرضية قوية للمحور.', 'Play a firm ground pass into the pivot.'],
      ['يتحرك المُمرِّر جانبيًا (حركة موازية) أو يقطع قطريًا.', 'The passer spins off (parallel run) or cuts diagonally.'],
      ['يقرر المحور: يعيد الكرة، أو يستدير ويسدد، أو يمرر نحو القائم الثاني.', 'The pivot decides: lay off, turn and shoot, or find the back post.']
    ])
);

/* ───────────── كرة الماء ───────────── */
ALL.push(
  T('water_polo_arc_offence', 'water_polo', 'system', 'beginner',
    ['الهجوم المتساوي: القوس ولاعب السنتر', 'Even-strength arc offence with centre forward'],
    ['خمسة لاعبين على قوس حول منطقة الـ٥ أمتار ولاعب سنتر (هول سيت) أمام المرمى؛ تدور الكرة على القوس حتى تدخل إلى السنتر أو تتاح تسديدة مفتوحة.', 'Five players on an arc around the 5 m area with a centre forward (hole set) in front of goal; the ball moves around the arc until it goes into centre or an open shot appears.'],
    ['الهجوم الأساسي في المواقف المتساوية ٦ ضد ٦.', 'The standard 6 v 6 half-court offence.'],
    [
      ['يأخذ السنتر مكانه أمام المرمى ويثبّت المدافع بظهره.', 'The centre forward sets in front of goal, sealing his defender.'],
      ['يمرر اللاعبون على القوس بسرعة من الطرف إلى الوسط وبالعكس.', 'Perimeter players move the ball quickly side to side.'],
      ['عندما يترك المدافع السنتر من جهة، مرر على الماء نحو الجهة المفتوحة.', 'When the centre is fronted on one side, pass wet to the open side.'],
      ['إذا تراجع الدفاع على السنتر، سدد من الخارج أو نفّذ "درايف".', 'If defenders sag onto the centre, shoot from outside or drive.']
    ],
    [['انتبه لساعة الاستحواذ — لا تؤجل التسديد إلى اللحظة الأخيرة.', 'Watch the shot clock — do not leave the shot to the last second.']]),

  T('water_polo_centre_entry', 'water_polo', 'attack', 'intermediate',
    ['الكرة للسنتر وكسب طرد', 'Centre entry to draw an exclusion'],
    ['يستلم السنتر الكرة أمام المرمى فإما أن يسدد (باك هاند أو سويب) وإما أن يكسب طردًا للمدافع فتتحقق زيادة عددية.', 'The centre forward receives in front of goal and either shoots (backhand or sweep) or draws an exclusion foul for a power play.'],
    ['عندما يكون السنتر أقوى من مدافعه أو يكون المدافع متأخرًا في التمركز.', 'When the centre is stronger than his defender or the defender is poorly positioned.'],
    [
      ['يثبّت السنتر المدافع خلفه ويرفع يده للإشارة.', 'The centre seals the defender behind him and signals.'],
      ['تمريرة "ويت" على الماء بجانب اليد البعيدة عن المدافع.', 'A wet pass onto the water on the side away from the defender.'],
      ['يستدير أو يسدد بسرعة، أو يحمي الكرة ويجذب صافرة الحكم لمخالفة (مسك/إغراق).', 'Turn or shoot quickly, or protect the ball and draw a holding or sinking foul.'],
      ['يكون الزملاء جاهزين للانتظام في هجوم الزيادة العددية.', 'Teammates are ready to set up the power play.']
    ]),

  T('water_polo_drive', 'water_polo', 'attack', 'intermediate',
    ['الدرايف (الاختراق بالسباحة)', 'The drive'],
    ['يسبق لاعب من القوس مدافعه بسباحة قوية نحو منطقة الـ٢ متر ليستلم حرًا أو يكسب طردًا.', 'A perimeter player out-swims his defender toward the 2 m area to receive free or draw an exclusion.'],
    ['عندما ينشغل المدافع بالنظر إلى الكرة أو يساعد على السنتر.', 'When a defender ball-watches or helps on the centre.'],
    [
      ['نفّذ حركة وهمية للخارج ثم اسبح للداخل بقوة.', 'Fake outward then sprint inward.'],
      ['اكسب "الماء الداخلية" — جسمك بين المدافع والمرمى.', 'Win inside water — body between defender and goal.'],
      ['ارفع يدك واطلب الكرة أمامك.', 'Raise a hand and call for the ball in front of you.'],
      ['سدد بسرعة أو واصل لكسب المخالفة. وإذا لم تصل، فعد إلى القوس بسرعة.', 'Shoot quickly or draw the foul; if not open, clear back to the perimeter.']
    ],
    [['الدرايف يفرّغ مكانًا لزميلك حتى لو لم تستلم.', 'A drive clears space for others even without the ball.']]),

  T('water_polo_4_2_power_play', 'water_polo', 'set_piece', 'intermediate',
    ['الزيادة العددية ٦ ضد ٥ (شكل ٤-٢)', '6 on 5 power play (4-2)'],
    ['بعد طرد لاعب من الخصم: لاعبان على خط الـ٢ متر بجانب القائمين وأربعة على خط الـ٥ أمتار، وتتحرك الكرة بسرعة حتى يتحرر أحد اللاعبين.', 'After an exclusion: two players on the 2 m line by the posts and four on the 5 m line, moving the ball quickly until a shooter is free.'],
    ['أثناء وقت الطرد.', 'During the exclusion period.'],
    [
      ['انتظموا في الشكل بسرعة دون إضاعة الوقت.', 'Set up quickly without wasting time.'],
      ['تمرير سريع إلى اليد الجافة (دراي) بين الأربعة.', 'Fast dry passes among the four outside players.'],
      ['المدافع الذي يحاول تغطية لاعبين سيترك أحدهما — فمرر إليه.', 'The defender covering two will leave one — find him.'],
      ['تسديد من الـ٥ أمتار أو تمريرة للقائم للتحويل السريع.', 'Shoot from 5 m or pass to a post for a quick finish.']
    ],
    [['الاحتفاظ بالكرة طويلًا يمنح الدفاع وقتًا للعودة.', 'Holding the ball lets the defence recover.']]),

  T('water_polo_press', 'water_polo', 'defense', 'beginner',
    ['الدفاع رجل لرجل (برس)', 'Man-to-man press'],
    ['يلتصق كل مدافع بلاعبه، محاولًا منع التمرير وسرقة الكرة، مع حماية السنتر.', 'Each defender plays tight on his man, denying passes and trying to steal, while protecting the centre.'],
    ['ضد فرق ضعيفة في التسديد البعيد أو في الثواني الأخيرة من الاستحواذ.', 'Against poor outside shooters or late in the possession clock.'],
    [
      ['يكون كل مدافع بين لاعبه والمرمى ويده قريبة من الكرة.', 'Stay between your man and goal with a hand up toward the ball.'],
      ['راقب اليد الممرِّرة لتقطع التمريرة.', 'Watch the passing hand to intercept.'],
      ['يحاول مدافع السنتر الوقوف أمامه (فرونت) ويساعد الحارس في الكرات العالية.', 'The centre defender fronts and the keeper helps on lobs.'],
      ['إذا قطعت الكرة: انطلق بسرعة في الهجوم المضاد.', 'On a steal, sprint into the counter-attack.']
    ],
    [['لا ترتكب مخالفة طرد وأنت خلف لاعبك.', 'Avoid exclusion fouls from behind.']]),

  T('water_polo_m_zone', 'water_polo', 'defense', 'intermediate',
    ['دفاع المنطقة (إم زون / دروب)', 'M-zone / drop defence'],
    ['يتراجع المدافعون القريبون من السنتر نحوه ليمنعوا وصول الكرة إليه، ويتركوا التسديد البعيد تحت مراقبة جزئية.', 'Defenders near the centre drop onto him to deny the entry pass, conceding contested long shots.'],
    ['ضد سنتر قوي جدًا أو فريق ضعيف في التسديد البعيد.', 'Against a dominant centre or poor outside shooting.'],
    [
      ['يتراجع مدافعو الجناح والنقطة إلى الخلف في شكل حرف M.', 'Wing and point defenders drop back into an M shape.'],
      ['لا يُضغط إلا على حامل الكرة، بيد مرفوعة.', 'Only the ball-holder is pressured, with a hand up.'],
      ['ينادي الحارس ويوجّه البلوك.', 'The goalkeeper calls and directs blocks.'],
      ['اصعد بسرعة على المسدد بيد مرفوعة عندما يستلم.', 'Close out quickly with a hand up when a shooter receives.']
    ]),

  T('water_polo_counter', 'water_polo', 'counter', 'intermediate',
    ['الهجوم المضاد السريع', 'Fast-break counter-attack'],
    ['بعد قطع الكرة أو التصدي، السباحة بسرعة إلى الأمام لصنع زيادة عددية قبل عودة الخصم.', 'After a steal or save, sprint-swim forward to create a numbers advantage before the opponent recovers.'],
    ['فور تغيّر الاستحواذ، خصوصًا إذا كان أحد لاعبي الخصم لا يزال يجادل أو واقفًا.', 'Immediately on turnover, especially if an opponent is slow to react.'],
    [
      ['ينطلق اللاعب الأقرب إلى منتصف الملعب فور قطع الكرة.', 'The player nearest the halfway sprints the moment possession changes.'],
      ['يمرر الحارس أو قاطع الكرة تمريرة طويلة أمام السباح.', 'The keeper or stealer plays a long pass ahead of the swimmer.'],
      ['اسبح والرأس مرفوع (سباحة بولو) لترى الكرة.', 'Swim head-up (polo crawl) to track the ball.'],
      ['هاجم المرمى بينما يسبح زميل نحو الجهة الأخرى لاستلام التمريرة.', 'Attack the goal while a teammate swims wide for the pass.']
    ],
    [['أول ٣ ضربات ذراع تحسم السباق.', 'The first three strokes decide the race.']]),

  T('water_polo_man_down', 'water_polo', 'defense', 'advanced',
    ['الدفاع بنقص عددي (٥ ضد ٦)', 'Man-down defence (5 v 6)'],
    ['يغطي خمسة مدافعين والحارس القائمين ويرفعون أيديهم في خطوط التسديد، وهدفهم تجاوز فترة الطرد دون استقبال هدف.', 'Five defenders and the keeper cover the posts and raise hands in shooting lanes, aiming to survive the exclusion period.'],
    ['أثناء طرد لاعب من فريقك.', 'While one of your players is excluded.'],
    [
      ['يغطي اثنان لاعبَي القائمين، والثلاثة الآخرون على خط الـ٥ أمتار.', 'Two cover the post players; three defend the 5 m line.'],
      ['يغطي كل مدافع مساحة نحو الكرة ويده مرفوعة لإغلاق جزء من المرمى.', 'Each defender shades toward the ball with a hand up blocking part of the goal.'],
      ['يغطي الحارس الجزء المفتوح ويوجّه البلوك.', 'The keeper covers the open side and directs blocks.'],
      ['يعود اللاعب المطرود بسرعة من منطقة العودة ويطلب الكرة للمرتدة إذا قُطعت.', 'The excluded player re-enters quickly from the re-entry area and looks for the counter if possession is won.']
    ],
    [['البلوك بيد واحدة — استخدام اليدين = ضربة جزاء إذا كان داخل الـ٥ أمتار.', 'Block with one hand — two hands inside 5 m risks a penalty.']])
);

/* ───────────── بيسبول ───────────── */
ALL.push(
  T('baseball_sac_bunt', 'baseball', 'attack', 'beginner',
    ['بانت التضحية', 'Sacrifice bunt'],
    ['يوقف الضارب الكرة بالمضرب على الأرض ليتقدم العداء قاعدة، حتى لو خرج الضارب نفسه آوت.', 'The batter deadens the ball on the ground to advance a runner one base, accepting that he will probably be out.'],
    ['عداء على الأولى (أو الأولى والثانية) وأقل من ٢ آوت، في مباراة متقاربة تحتاج فيها إلى نقطة واحدة.', 'Runner on first (or first and second), fewer than two outs, in a close game where one run matters.'],
    [
      ['يدير الضارب جسمه نحو الرامي مبكرًا والمضرب أمامه في مستوى أعلى منطقة الضرب.', 'Square or pivot toward the pitcher early with the bat level at the top of the zone.'],
      ['استقبل الكرة على الجزء العلوي من المضرب وأرخِ يديك لتخمد الكرة.', 'Catch the ball on the barrel with soft hands to deaden it.'],
      ['وجّه الكرة نحو خط القاعدة الأولى أو الثالثة بعيدًا عن الرامي.', 'Direct it down the first- or third-base line away from the pitcher.'],
      ['ينطلق العداء بعد أن تلمس الكرة الأرض.', 'The runner breaks once the ball is on the ground.']
    ],
    [['اخفض المضرب بثني الركبتين، لا باليدين فقط.', 'Adjust height with the knees, not just the hands.']]),

  T('baseball_hit_and_run', 'baseball', 'attack', 'intermediate',
    ['الهت آند رن', 'Hit-and-run'],
    ['ينطلق العداء مع رمية الرامي، ويجب على الضارب أن يضرب الكرة على الأرض؛ فيتحرك المدافع لتغطية القاعدة فيُفتح فراغ في الإنفيلد.', 'The runner goes with the pitch and the batter must put the ball in play on the ground; a covering infielder vacates his spot and opens a hole.'],
    ['عداء على الأولى، وضارب يلمس الكرة كثيرًا، والعدد في صالحه (الرامي مضطر لرمي سترايك).', 'Runner on first, a contact hitter, and a count where the pitcher must throw a strike.'],
    [
      ['الإشارة من المدرب للضارب والعداء.', 'The coach signals both batter and runner.'],
      ['ينطلق العداء مع حركة الرامي وينظر إلى الضارب بعد ثلاث خطوات.', 'The runner goes on the pitcher’s delivery and peeks in after about three strides.'],
      ['يضرب الضارب أي رمية (حتى لو كانت خارج المنطقة قليلًا) على الأرض، ويفضَّل نحو المكان الذي تركه المدافع.', 'The batter swings at any pitch to hit it on the ground, ideally where the fielder left.'],
      ['إذا عبرت الكرة إلى الأوتفيلد، يصل العداء غالبًا إلى الثالثة.', 'If it reaches the outfield the runner can often take third.']
    ],
    [['الضارب يحمي العداء — يجب أن يلمس الكرة.', 'The batter protects the runner — he must make contact.']]),

  T('baseball_stolen_base', 'baseball', 'attack', 'intermediate',
    ['سرقة القاعدة', 'Stolen base'],
    ['يقرأ العداء حركة الرامي وينطلق نحو القاعدة التالية قبل أن تصل الكرة إلى الكاتشر.', 'The runner reads the pitcher’s delivery and breaks for the next base before the ball reaches the catcher.'],
    ['ضد رامي بطيء في الرمي من الوضع المنفرد، أو كاتشر ضعيف الذراع، أو في رمية يُتوقع أن تكون كرة منحنية.', 'Against a slow-to-plate pitcher, a weak-armed catcher, or on an expected breaking ball.'],
    [
      ['خذ مسافة ابتعاد (ليد) آمنة عن القاعدة وأنت تراقب الرامي.', 'Take a safe lead while watching the pitcher.'],
      ['راقب إشارات الرامي: القدم الخلفية، الكتف، الرأس — أول حركة للرمية = انطلق.', 'Read the pitcher: rear foot, shoulder, head — first move to the plate means go.'],
      ['خطوة تقاطع (كروس أوفر) ثم ركض بأقصى سرعة وأنت منخفض.', 'Cross-over step and sprint low.'],
      ['انزلق على القاعدة بعيدًا عن يد المدافع.', 'Slide to the side of the bag away from the tag.']
    ],
    [['القرار يكون قبل أن تعود إلى القاعدة، لا بعدها.', 'Decide before, not after, the pitcher moves.']]),

  T('baseball_squeeze', 'baseball', 'set_piece', 'advanced',
    ['السكويز بلاي', 'Squeeze play'],
    ['عداء على الثالثة وأقل من ٢ آوت: ينفذ الضارب بانت ويركض العداء نحو الهوم بلايت ليسجل.', 'Runner on third with fewer than two outs: the batter bunts and the runner races home to score.'],
    ['عندما تحتاج إلى نقطة واحدة في مباراة متقاربة والضارب يجيد البانت.', 'When one run is needed in a tight game and the batter can bunt.'],
    [
      ['سويسايد سكويز: ينطلق العداء مع رمية الرامي ويجب على الضارب تنفيذ البانت مهما كانت الرمية.', 'Suicide squeeze: the runner goes on the delivery and the batter must bunt whatever the pitch.'],
      ['سيفتي سكويز: ينتظر العداء حتى يرى البانت على الأرض قبل أن ينطلق.', 'Safety squeeze: the runner waits to see the bunt on the ground before going.'],
      ['يوجّه الضارب البانت بعيدًا عن الرامي والكاتشر.', 'Bunt away from the pitcher and catcher.'],
      ['ينزلق العداء على الهوم بلايت.', 'The runner slides into home plate.']
    ],
    [['في السويسايد، إذا فوّت الضارب الكرة يخرج العداء غالبًا آوت.', 'On a suicide squeeze a missed bunt usually hangs the runner out.']]),

  T('baseball_double_play_depth', 'baseball', 'defense', 'intermediate',
    ['تمركز الدبل بلاي (٦-٤-٣ / ٤-٦-٣)', 'Double-play depth (6-4-3 / 4-6-3)'],
    ['يقترب لاعبا الوسط (الشورت ستوب والسكند بيس) خطوتين من القاعدة الثانية لإنجاز آوتين في لعبة واحدة من كرة أرضية.', 'The middle infielders shade toward second base to turn two outs on a ground ball.'],
    ['عداء على الأولى وأقل من ٢ آوت.', 'Runner on first with fewer than two outs.'],
    [
      ['يقترب الشورت ستوب والسكند بيس من القاعدة ويبتعدان قليلًا عن الهوم.', 'Shortstop and second baseman cheat toward second.'],
      ['يمرر مستلم الكرة الأرضية بسرعة إلى من يغطي الثانية.', 'The fielder of the grounder feeds the player covering second.'],
      ['يلمس المغطي القاعدة ويرمي إلى الأولى مبتعدًا عن العداء المنزلق.', 'The pivot man touches the bag and throws to first while avoiding the slide.'],
      ['يمد لاعب الأولى قدمه على القاعدة ويستلم.', 'The first baseman stretches to receive.']
    ],
    [['آوت مضمون أفضل من اثنين متسرعين.', 'Get the sure out before rushing for two.']]),

  T('baseball_infield_positioning', 'baseball', 'defense', 'advanced',
    ['التمركز الدفاعي حسب الضارب', 'Defensive positioning by hitter tendency'],
    ['تحريك المدافعين نحو الجهة التي يضرب فيها الضارب غالبًا حسب إحصائياته، في حدود القانون.', 'Shift fielders toward the side where the hitter usually hits, within the rules.'],
    ['ضد ضارب له اتجاه واضح (يسحب الكرة نحو جهته).', 'Against a hitter with a strong pull tendency.'],
    [
      ['راجع توزيع ضربات الضارب (سبراي تشارت).', 'Review the hitter’s spray chart.'],
      ['حرّك المدافعين والأوتفيلدرز نحو جهة السحب.', 'Move infielders and outfielders toward the pull side.'],
      ['التزم بقانون الدوري: في MLB منذ ٢٠٢٣ يجب وجود اثنين من الإنفيلدرز على كل جانب من القاعدة الثانية وعلى التراب لحظة الرمية.', 'Follow league rules: in MLB since 2023 two infielders must be on each side of second base and on the dirt at the pitch.'],
      ['يرمي الرامي رميات تشجع الضارب على الضرب نحو التمركز.', 'Pitch to encourage contact into the shift.']
    ]),

  T('baseball_pitch_sequencing', 'baseball', 'game_plan', 'advanced',
    ['تسلسل الرميات', 'Pitch sequencing'],
    ['تغيير السرعة والارتفاع والاتجاه لإفساد توقيت الضارب: رمية سريعة عالية، تليها كرة منحنية أو تغيير سرعة منخفض.', 'Change speed, height and location to disrupt timing: an elevated fastball followed by a breaking ball or changeup down.'],
    ['خطة الرامي والكاتشر لكل ضارب.', 'The pitcher-catcher plan for every hitter.'],
    [
      ['ابدأ بسترايك أولى (فرست بيتش سترايك) لتكون متحكمًا في العدد.', 'Get ahead with a first-pitch strike.'],
      ['أرِ الضارب رمية سريعة داخلية ليبتعد عن اللوح.', 'Show a fastball inside to move him off the plate.'],
      ['أنهِ برمية بعيدة منخفضة أو كرة منحنية خارج منطقة الضرب عندما تكون متقدمًا في العدد.', 'Finish away and down, or with a breaking ball below the zone when ahead in the count.'],
      ['لا تكرر الرمية نفسها في المكان نفسه مرتين متتاليتين أمام ضارب قوي.', 'Avoid repeating the same pitch in the same spot to a good hitter.']
    ],
    [['الرمية تستمد قيمتها من الرمية التي قبلها.', 'Every pitch gets its value from the one before.']]),

  T('baseball_cutoff_relay', 'baseball', 'defense', 'intermediate',
    ['الكات أوف والريلاي', 'Cut-off and relay'],
    ['عندما تذهب الكرة بعيدًا في الأوتفيلد، يستلمها مدافع وسيط ويمررها بسرعة ليمنع العدائين من التقدم.', 'When the ball goes deep to the outfield, an intermediate fielder receives and relays quickly to stop runners advancing.'],
    ['كرة مضروبة نحو الفراغات أو فوق رؤوس الأوتفيلدرز.', 'Balls hit into the gaps or over outfielders.'],
    [
      ['يركض الشورت ستوب أو السكند بيس نحو الأوتفيلد على خط بين الكرة والقاعدة المطلوبة.', 'The shortstop or second baseman runs out on the line between the ball and the target base.'],
      ['يرفع يديه ويصيح بحيث يراه الأوتفيلدر.', 'He raises both arms and shouts to be seen.'],
      ['يرمي الأوتفيلدر الكرة نحو صدر الوسيط.', 'The outfielder throws to his chest.'],
      ['يستدير الوسيط نحو جهة القفاز ويرمي إلى القاعدة التي يحددها المدرب أو الكاتشر.', 'The relay man turns glove-side and throws to the base called by the catcher.']
    ],
    [['الكاتشر هو من يوجّه — استمع إلى صوته.', 'The catcher directs — listen to him.']])
);

/* ───────────── تنس ───────────── */
ALL.push(
  T('tennis_serve_plus_one', 'tennis', 'attack', 'intermediate',
    ['الإرسال + الضربة الأولى', 'Serve plus one'],
    ['لا يلزم أن يكسب الإرسال النقطة وحده؛ فهدفه انتزاع رد ضعيف تهاجمه بالفورهاند في أول ضربة بعد الإرسال.', 'The serve need not win the point outright; it sets up a weak return to attack with the first forehand.'],
    ['في ألعاب إرسالك، خصوصًا في النقاط المهمة.', 'In your service games, especially on important points.'],
    [
      ['حدد قبل الإرسال مكانه ومكان الضربة التالية له.', 'Decide the serve target and the plus-one target before you serve.'],
      ['أرسل بدقة وعمق إلى المكان المختار.', 'Serve with precision to the chosen spot.'],
      ['عد إلى وضع الاستعداد بسرعة وافتح جسمك للفورهاند.', 'Recover quickly and open up to take the forehand.'],
      ['اضرب الكرة التالية نحو الملعب المفتوح أو خلف الخصم.', 'Hit the return into the open court or behind the opponent.']
    ],
    [['خطط للضربتين معًا.', 'Plan both shots together.']]),

  T('tennis_wide_serve_deuce', 'tennis', 'set_piece', 'intermediate',
    ['الإرسال الواسع من جهة الديوس', 'Wide slice serve from the deuce court'],
    ['للاعب الأيمن: إرسال سلايس ينحرف للخارج من جهة الديوس يُخرج الخصم من الملعب ويفتح الملعب كله للضربة التالية.', 'For a right-hander, a slice serve curving wide on the deuce side pulls the returner off court and opens the whole court for the next shot.'],
    ['ضد مستقبل يقف قريبًا من الخط الجانبي أو لديه باك هاند ضعيف (إذا كان أعسر).', 'Against a returner standing close to the centre or, for a left-handed returner, to his backhand.'],
    [
      ['ارمِ الكرة إلى اليمين قليلًا مقارنة بالإرسال العادي.', 'Toss slightly to the right of your normal toss.'],
      ['اضرب الجانب الخارجي للكرة لتنحرف بعيدًا.', 'Brush the outside of the ball to curve it away.'],
      ['استهدف تقاطع خط الإرسال مع الخط الجانبي.', 'Aim at the service line and sideline intersection.'],
      ['الضربة التالية نحو الجهة الأخرى من الملعب المفتوح.', 'Play the next ball into the open court on the other side.']
    ]),

  T('tennis_t_body_mix', 'tennis', 'set_piece', 'intermediate',
    ['التنويع: إرسال على الخط الأوسط والجسم', 'Mixing T and body serves'],
    ['الإرسال على الخط الأوسط (T) يقلل زاوية الرد، والإرسال على الجسم يحاصر المستقبل؛ والتنويع يمنع الخصم من التوقع.', 'A serve down the T reduces the return angle and a body serve jams the returner; mixing them prevents anticipation.'],
    ['عندما يبدأ المستقبل في توقع الإرسال الواسع.', 'When the returner starts cheating toward the wide serve.'],
    [
      ['استخدم رمية الكرة نفسها لجميع الأنواع حتى لا تكشف الإرسال.', 'Use the same toss for every serve to disguise it.'],
      ['إرسال فلات أو كيك على الخط الأوسط.', 'Flat or kick serve down the T.'],
      ['إرسال نحو الورك أو الكتف في جهة الضربة الأضعف.', 'Body serve at the hip on the weaker side.'],
      ['احفظ في ذهنك نسب كل مكان وغيّر النمط كل بضع نقاط.', 'Track the pattern and change every few points.']
    ]),

  T('tennis_inside_out_forehand', 'tennis', 'attack', 'intermediate',
    ['الفورهاند المعكوس (إنسايد آوت)', 'Inside-out forehand'],
    ['يلتف اللاعب حول الباك هاند ليضرب فورهاند من الجهة اليسرى نحو الباك هاند الخاص بالخصم، وبذلك يهاجم بضربته الأقوى.', 'The player runs around his backhand to hit a forehand cross into the opponent’s backhand, attacking with his best shot.'],
    ['عندما تأتيك كرة في منتصف الملعب نحو جهة الباك ولديك وقت.', 'When a ball arrives in the middle-to-backhand side with time to move.'],
    [
      ['خطوات جانبية سريعة حول الكرة تفتح مساحة للفورهاند.', 'Quick side steps around the ball to create forehand space.'],
      ['اضرب ضربة قطرية عميقة نحو باك هاند الخصم.', 'Drive deep cross-court into the opponent’s backhand.'],
      ['إذا انسحب الخصم للخارج، فلتكن الضربة التالية فورهاند مستقيمًا (إنسايد إن) نحو الملعب المفتوح.', 'If he is pulled wide, follow with an inside-in forehand down the line into the open court.'],
      ['عد بسرعة لأن الجهة اليمنى من ملعبك أصبحت مفتوحة.', 'Recover quickly — your forehand side is now exposed.']
    ],
    [['تحرك مبكرًا، لا في اللحظة الأخيرة.', 'Move early, not at the last second.']]),

  T('tennis_crosscourt_change_line', 'tennis', 'game_plan', 'beginner',
    ['الرالي القطري وتغيير الاتجاه', 'Cross-court rally, change down the line'],
    ['الضربة القطرية أكثر أمانًا (الشبكة أكثر انخفاضًا في المنتصف والملعب أطول)؛ ابقَ على الضرب القطري حتى تأتي كرة قصيرة أو ضعيفة ثم غيّر الاتجاه إلى ضربة مستقيمة.', 'Cross-court is safer (lower net in the middle, longer court); stay cross until a short or weak ball, then change down the line.'],
    ['في الرالي الأساسي من الخط الخلفي.', 'In baseline rallies.'],
    [
      ['اضرب قطريًا بعمق مع مسافة أمان فوق الشبكة.', 'Hit deep cross-court with net clearance.'],
      ['انتظر كرة قصيرة أو كرة تأتي في منطقة ضربك المريحة.', 'Wait for a short ball or one in your strike zone.'],
      ['غيّر الاتجاه بضربة مستقيمة (داون ذا لاين) بثقة.', 'Change direction down the line decisively.'],
      ['تقدّم خطوتين أو اصعد إلى الشبكة بعد التغيير.', 'Step in or follow it to the net.']
    ],
    [['تغيير الاتجاه من كرة صعبة = أخطاء.', 'Changing direction off a difficult ball causes errors.']]),

  T('tennis_approach_volley', 'tennis', 'attack', 'intermediate',
    ['ضربة الاقتراب والصعود إلى الشبكة', 'Approach shot and net play'],
    ['من كرة قصيرة، ضربة عميقة مستقيمة ثم الصعود إلى الشبكة لإغلاق الزوايا وإنهاء النقطة بالفولي.', 'From a short ball, hit a deep approach down the line and come to the net to close angles and finish with a volley.'],
    ['عندما يرد الخصم ردًا قصيرًا أو يكون في وضع دفاعي.', 'When the opponent hits short or is defending.'],
    [
      ['ضربة اقتراب مستقيمة وعميقة (سلايس أو توب سبين).', 'Approach deep down the line (slice or topspin).'],
      ['تقدّم على خط الكرة ثم توقف (سبليت ستيب) عندما يضرب الخصم.', 'Follow the line of the ball and split-step as the opponent strikes.'],
      ['فولي عميق أو بزاوية حسب مكانك من الشبكة.', 'Volley deep or angled depending on your distance from the net.'],
      ['ابقِ عينك على اللوب وتراجع خطوة إذا لعب الخصم لوب.', 'Watch for the lob and retreat if needed.']
    ],
    [['الاقتراب المستقيم يقلل زاوية الباسينج شوت.', 'Approaching down the line cuts the passing angle.']]),

  T('tennis_return_position', 'tennis', 'defense', 'intermediate',
    ['تمركز استقبال الإرسال', 'Return-of-serve positioning'],
    ['تعديل مكان الوقوف حسب الإرسال: إلى الخلف أمام الإرسال القوي لتكسب وقتًا، وإلى الأمام أمام الإرسال الثاني لتهاجم.', 'Adjust position to the serve: deeper against big first serves for time, closer on second serves to attack.'],
    ['في كل ألعاب استقبالك.', 'In every return game.'],
    [
      ['إرسال أول قوي: قف خلف الخط الخلفي بمتر أو أكثر ورد بضربة قصيرة (بلوك) نحو العمق.', 'Big first serve: stand a metre or more behind the baseline and block the return deep.'],
      ['الإرسال الثاني: قف على الخط أو داخله وهاجم الباك هاند أو الوسط.', 'Second serve: stand on or inside the baseline and attack.'],
      ['نفّذ سبليت ستيب لحظة ضرب الخصم للكرة.', 'Split-step as the server strikes.'],
      ['الرد الآمن: عميق في المنتصف لتقليل الزوايا.', 'The safe return is deep through the middle to limit angles.']
    ]),

  T('tennis_doubles_i_formation', 'tennis', 'system', 'advanced',
    ['الدوبلز: تشكيل I والبوتش', 'Doubles: I-formation and poaching'],
    ['يقف لاعب الشبكة في المنتصف أمام المرسل ويتحرك يمينًا أو يسارًا حسب الإشارة، ليربك المستقبل ويقطع الرد القطري.', 'The net player crouches on the centre line and moves left or right on a signal, confusing the returner and cutting off the cross-court return.'],
    ['عندما يكون المستقبل مرتاحًا في الرد القطري.', 'When the returner is comfortable hitting cross-court.'],
    [
      ['يعطي لاعب الشبكة إشارة خلف ظهره: الاتجاه الذي سيتحرك نحوه.', 'The net player signals behind his back which way he will move.'],
      ['يرسل المرسل غالبًا على الخط الأوسط ويتحرك نحو الجهة المعاكسة.', 'The server usually serves down the T and moves to the opposite side.'],
      ['يتحرك لاعب الشبكة بعد أن يلتزم المستقبل بالضربة (بوتش) ويضرب الفولي نحو القدمين أو الوسط.', 'The net player moves once the returner commits (poach) and volleys at the feet or through the middle.'],
      ['يغطي اللاعبان الملعب بعد الحركة.', 'Both players cover their new halves.']
    ],
    [['الحركة المبكرة = رد مستقيم من الخصم.', 'Moving too early invites the down-the-line return.']])
);

/* ───────────── بادل ───────────── */
ALL.push(
  T('padel_serve_volley', 'padel', 'set_piece', 'beginner',
    ['الإرسال والصعود إلى الشبكة', 'Serve and move to the net'],
    ['إرسال من أسفل بعمق وتنويع، يصعد بعده المرسل مباشرة إلى الشبكة بجانب زميله بحيث يأخذ الفريق المركز الهجومي من بداية النقطة.', 'An underhand serve with depth and variety, after which the server moves straight up to join the partner at the net so the pair owns the attacking position from the start.'],
    ['في كل نقطة إرسال، وخصوصًا في الدوبلز المتوازنة.', 'On every service point, especially in balanced doubles.'],
    [
      ['اجعل الكرة ترتد خلف خط الإرسال واضربها عند مستوى الخصر أو أقل نحو المربع القطري.', 'Bounce the ball behind the service line and strike it at or below waist height into the diagonal box.'],
      ['نوّع: نحو الزجاج الجانبي، أو نحو الوسط (جهة T)، أو نحو جسم المستقبل.', 'Vary the target: into the side glass, down the middle (the T), or at the receiver’s body.'],
      ['بعد الضربة تقدّم بسرعة حتى نحو ٢-٣ أمتار من الشبكة.', 'After contact move forward quickly to roughly 2-3 m from the net.'],
      ['نفّذ سبليت ستيب عندما يضرب المستقبل وجهّز فوليًا عميقًا.', 'Split-step as the receiver hits and prepare a deep volley.'],
      ['الفولي الأول نحو العمق أو الوسط بين الخصمين، لا نحو الزوايا.', 'Play the first volley deep or through the middle, not to the angles.']
    ],
    [['الإرسال في البادل ليس للكسب المباشر، بل هدفه الاستحواذ على الشبكة.', 'The padel serve is not for aces; its goal is to win the net.'], ['إذا اصطدمت الكرة بالشبك المعدني بعد الارتداد الأول في الإرسال = خطأ.', 'A serve that hits the wire fence after its first bounce is a fault.']]),

  T('padel_lob_take_net', 'padel', 'attack', 'beginner',
    ['اللوب لاستعادة الشبكة', 'Lob to regain the net'],
    ['عندما يكون الخصمان عند الشبكة وأنت في الخلف، فإن لوب عاليًا وعميقًا فوق رأسيهما يعيدهما إلى الخلف ويمنحك فرصة الصعود إلى الشبكة.', 'When the opponents hold the net and you are at the back, a high deep lob over their heads pushes them back and lets you take the net.'],
    ['وأنت في وضع دفاعي في الخلف، والخصمان قريبان من الشبكة.', 'When defending at the back with both opponents close to the net.'],
    [
      ['اضرب لوب عاليًا ومحكومًا، ويفضَّل نحو الباك هاند الخاص بلاعب اليسار أو في المنتصف.', 'Hit a high, controlled lob, ideally over the left player’s backhand side or the middle.'],
      ['تأكد أنه عميق بما يكفي ليتجاوز الخصم ويسقط قريبًا من الزجاج الخلفي.', 'Make sure it is deep enough to pass the opponent and land near the back glass.'],
      ['إذا استدار الخصمان للركض خلف الكرة، فاصعدا معًا إلى الشبكة.', 'If both opponents turn to chase, move up to the net together.'],
      ['إذا ضرب الخصم بانديخا أو سماش، فعد إلى الخلف وجهّز الدفاع من الزجاج.', 'If the opponent plays a bandeja or smash, stay back and defend off the glass.']
    ],
    [['اللوب القصير = سماش في وجهك.', 'A short lob is a smash waiting to happen.'], ['اصعدا معًا وتراجعا معًا.', 'Move up together, move back together.']]),

  T('padel_bandeja', 'padel', 'defense', 'intermediate',
    ['البانديخا للحفاظ على الشبكة', 'Bandeja to keep the net'],
    ['ضربة فوق الرأس محكومة بقطع (سلايس) ترد على اللوب دون التخلي عن الشبكة، وتعيد الكرة عميقة ومنخفضة بعد الزجاج.', 'A controlled sliced overhead that answers a lob without giving up the net, sending the ball deep and low off the back glass.'],
    ['عندما يلعب الخصم لوب ولست في وضع يسمح لك بضرب سماش قوي.', 'When the opponent lobs and you are not in position for a powerful smash.'],
    [
      ['تراجع بخطوات جانبية (كروس أوفر) وجسمك جانبي نحو الكرة.', 'Retreat with side or crossover steps, body turned sideways to the ball.'],
      ['اضرب الكرة أمام الجسم على مستوى الرأس تقريبًا، لا في أعلى نقطة.', 'Contact the ball in front of the body at about head height, not fully extended.'],
      ['وجّه الضربة نحو الزاوية أو الوسط بسرعة متوسطة وقطع، لترتد منخفضة من الزجاج الخلفي.', 'Direct it to the corner or middle with medium pace and slice so it stays low off the back glass.'],
      ['تقدّم مجددًا مباشرة إلى الشبكة بجانب زميلك.', 'Step straight back in to the net beside your partner.']
    ],
    [['البانديخا هدفها السيطرة لا إنهاء النقطة.', 'The bandeja is for control, not for finishing the point.'], ['إذا ارتدت الكرة عالية من الزجاج فقد منحت الخصم فرصة.', 'If it bounces high off the glass you have given the opponent a chance.']]),

  T('padel_chiquita', 'padel', 'attack', 'intermediate',
    ['الشيكيتا: كرة منخفضة نحو القدمين', 'Chiquita: soft ball to the feet'],
    ['ضربة ناعمة منخفضة من الخلف تسقط عند أقدام الخصمين عند الشبكة، فتجبرهما على رفع الكرة إلى الأعلى وتسمح لك بالتقدم.', 'A soft, low shot from the back that dips at the feet of net players, forcing them to lift the ball and letting you move forward.'],
    ['ضد خصوم عند الشبكة ينتظرون لوب أو كرة سريعة.', 'Against net players who expect a lob or a hard drive.'],
    [
      ['اضرب الكرة بعد الزجاج أو من الأرض بسرعة قليلة وبارتفاع يتجاوز الشبكة بالكاد.', 'Hit off the glass or the floor with low pace, just clearing the net.'],
      ['وجّهها نحو الوسط أو نحو الأقدام بين الخصمين.', 'Aim for the middle or the feet between the opponents.'],
      ['إذا اضطر الخصم إلى لعب فولي نحو الأعلى، فتقدما معًا بسرعة.', 'If the opponent has to volley upward, both of you move in quickly.'],
      ['هاجم الكرة العالية العائدة بفولي قوي أو سماش.', 'Attack the high ball that comes back with a firm volley or smash.']
    ],
    [['نوّع بين الشيكيتا واللوب بحيث لا يعرف الخصم أيتقدم أم يتراجع.', 'Mix chiquita and lob so the opponent cannot commit forward or back.']]),

  T('padel_back_glass_defense', 'padel', 'defense', 'beginner',
    ['الدفاع من الزجاج الخلفي', 'Defending off the back glass'],
    ['بدلًا من ضرب الكرة السريعة قبل الزجاج، اتركها تصطدم بالزجاج الخلفي وتهدأ، ثم اضربها بعد ارتدادها بتوقيت أسهل.', 'Instead of rushing a fast ball before the glass, let it rebound off the back wall and slow down, then play it with easier timing.'],
    ['أمام سماش أو فولي قوي عميق.', 'Against a smash or a hard deep volley.'],
    [
      ['اقرأ اتجاه الكرة واترك بينك وبين الزجاج مسافة كافية.', 'Read the ball’s line and keep enough space between you and the glass.'],
      ['أدر جسمك مع الكرة وهي ترتد من الزجاج.', 'Turn with the ball as it comes off the glass.'],
      ['اضربها وهي تهبط أمام جسمك.', 'Strike it as it drops in front of your body.'],
      ['الرد الآمن: لوب عميق أو شيكيتا نحو الوسط.', 'Safe replies: a deep lob or a chiquita through the middle.']
    ],
    [['لا تندفع نحو الزجاج — اترك مسافة للكرة.', 'Do not crowd the glass — leave room for the rebound.']]),

  T('padel_positions_drive_reves', 'padel', 'system', 'intermediate',
    ['توزيع المراكز: يمين (درايف) ويسار (ريفيس)', 'Court roles: drive (right) and revés (left)'],
    ['تقسيم الأدوار في الزوجي: لاعب اليمين ثابت ومنظم ويبني النقاط، ولاعب اليسار (إذا كان أيمن اليد) هو الذي يضرب السماش وينهي النقطة لأن الفوربهاند الخاص به يكون في المنتصف.', 'Doubles role split: the right-side player is steady and builds points; the left-side player (if right-handed) finishes with overheads because the forehand covers the middle.'],
    ['عند تكوين ثنائي جديد أو تنظيم خطة الفريق.', 'When forming a pair or organising team roles.'],
    [
      ['ضعوا اللاعب الأقوى في السماش والضربات العالية على اليسار.', 'Put the stronger overhead player on the left side.'],
      ['اتفقوا على أن الكرات في المنتصف يغطيها اللاعب الذي يكون الفوربهاند الخاص به في تلك الجهة.', 'Agree that middle balls go to the player whose forehand covers the middle.'],
      ['تحركوا معًا كأنكم مربوطون بحبل: الاثنان عند الشبكة أو الاثنان في الخلف.', 'Move as if tied by a rope: both at the net or both at the back.'],
      ['إذا تجاوز اللوب أحد اللاعبين، يغطيه الآخر، ويتبادلان الجهتين إذا اتفقا على ذلك.', 'If a lob passes one player, the partner covers and you switch sides if agreed.'],
      ['تواصلوا: «ليا» / «ليك» في كل كرة في المنتصف.', 'Communicate on every middle ball: "mine" or "yours".']
    ]),

  T('padel_match_plan', 'padel', 'game_plan', 'advanced',
    ['خطة مباراة بادل', 'Padel match plan'],
    ['خطة مبنية على السيطرة على الشبكة، والصبر في الدفاع، واستهداف أضعف لاعب أو أضعف ضربة عند الخصم.', 'A plan built on owning the net, patience in defence, and targeting the weaker opponent or weaker shot.'],
    ['قبل المباراة وبين الأشواط.', 'Before the match and between games.'],
    [
      ['في أول ٣-٤ أشواط حددوا: من الأضعف في البانديخا، ومن الأضعف في الكرات المرتدة من الزجاج.', 'In the first 3-4 games identify who is weaker at the bandeja and who is weaker off the glass.'],
      ['وجّهوا اللوبات إلى اللاعب الأضعف في الضربات فوق الرأس.', 'Send lobs to the player weaker overhead.'],
      ['عند الشبكة: فولي عميق نحو الوسط، والصبر حتى تأتي كرة عالية يمكن ضربها سماشًا.', 'At the net: deep volleys to the middle and patience until a high ball can be smashed.'],
      ['في الدفاع: لا تخاطروا، العبوا اللوب والشيكيتا حتى تستعيدوا الشبكة.', 'In defence: take no risks, use lobs and chiquitas until you regain the net.'],
      ['في النقاط المهمة: إرسال نحو الجسم وتقليل الأخطاء المباشرة.', 'On big points: serve at the body and cut unforced errors.']
    ],
    [['البادل لعبة أخطاء: الفريق الذي يخطئ أقل يفوز غالبًا.', 'Padel is a game of errors: the pair that misses less usually wins.']])
);

/* ───────────── اسكواش ───────────── */
ALL.push(
  T('squash_dominate_t', 'squash', 'system', 'beginner',
    ['السيطرة على منطقة T', 'Dominating the T'],
    ['بعد كل ضربة عُد إلى منطقة T (تقاطع خط المنتصف مع الخط القصير للملعب) أو خلفها قليلًا، لأنها أقرب نقطة إلى كل أركان الملعب.', 'After every shot return to the T (where the half-court line meets the short line) or slightly behind it, the point closest to every corner.'],
    ['في كل رالي، وهي أساس أي خطة في الاسكواش.', 'Throughout every rally; it is the foundation of any squash plan.'],
    [
      ['اضرب كرة تُبعد الخصم عن المنتصف (عمق أو زاوية).', 'Hit a shot that pulls the opponent away from the middle (length or angle).'],
      ['عُد إلى الـT بخطوات سريعة وعينك على الخصم.', 'Recover to the T quickly while watching the opponent.'],
      ['قف متوازنًا وركبتاك مثنيتان، وأدِّ السبليت ستيب عندما يضرب الخصم.', 'Stand balanced with knees bent and split-step as the opponent strikes.'],
      ['تحرّك نحو الكرة بأقل عدد من الخطوات ثم عُد مجددًا.', 'Move to the ball in the fewest steps and recover again.']
    ],
    [['من يسيطر على الـT يتعب أقل ويُحرّك الخصم.', 'Whoever holds the T works less and moves the opponent.'], ['اترك للخصم طريقًا مباشرًا إلى الكرة حتى لا يُحتسب عليك ستروك.', 'Give the opponent direct access to the ball to avoid conceding a stroke.']]),

  T('squash_length_rails', 'squash', 'attack', 'beginner',
    ['لعب العمق على الحائط (الرايلز)', 'Length game: straight rails'],
    ['ضربات مستقيمة قريبة من الحائط الجانبي ترتد عن الأرض مرة ثانية قبل أن تصل إلى الحائط الخلفي، لكي تحبس الخصم في الركن الخلفي.', 'Straight drives that hug the side wall and bounce a second time before or near the back wall, pinning the opponent in the back corner.'],
    ['بداية الرالي، وكلما لم تكن في وضع يسمح بالهجوم.', 'Early in rallies and whenever you are not in position to attack.'],
    [
      ['اضرب الكرة على الحائط الأمامي فوق منتصف ارتفاعه تقريبًا.', 'Strike the front wall around or above its mid-height.'],
      ['اجعلها ترتد قريبة من الحائط الجانبي (مستقيمة).', 'Keep it tight to the side wall.'],
      ['تكون الارتدادة الثانية في الركن الخلفي.', 'The second bounce should be in the back corner.'],
      ['عُد إلى الـT وكرر حتى تأتي كرة ضعيفة في المنتصف.', 'Recover to the T and repeat until a loose ball comes to the middle.']
    ],
    [['العمق قبل الزاوية: لا تلعب الدروب من الخلف دون سبب.', 'Length before angles: do not drop from the back without reason.']]),

  T('squash_boast_drop', 'squash', 'combination', 'intermediate',
    ['البوست والدروب', 'Boast and drop combination'],
    ['تغيير إيقاع الرالي: بوست (كرة تضرب الحائط الجانبي أولًا) أو دروب ناعم في الأمام بعد سلسلة من الكرات العميقة.', 'Change the rally’s rhythm: a boast (side wall first) or a soft drop to the front after a sequence of deep drives.'],
    ['عندما يكون الخصم في الخلف ومتأخرًا، أو بعد أن يُرجع كرة قصيرة في منتصف الملعب.', 'When the opponent is deep and late, or after a short ball in mid-court.'],
    [
      ['ابنِ النقطة بكرتين أو ثلاث كرات عميقة حتى ينحبس الخصم في الخلف.', 'Build with two or three deep drives until the opponent is pinned back.'],
      ['من كرة في منتصف الملعب العب دروبًا ناعمًا قريبًا من الحائط الجانبي.', 'From a mid-court ball play a soft drop close to the side wall.'],
      ['أو العب بوست من الخلف يسقط في الركن الأمامي المقابل.', 'Or play a boast from the back into the opposite front corner.'],
      ['تقدّم إلى الـT بسرعة واستعد للكرة المستقيمة القادمة.', 'Move up to the T and prepare for the straight reply.']
    ],
    [['البوست دون تحضير يفتح الملعب للخصم.', 'An unprepared boast opens the court for the opponent.'], ['الدروب الجيد يموت في الركن ولا يعود إلى منتصف الملعب.', 'A good drop dies in the corner rather than sitting up mid-court.']]),

  T('squash_volley_pressure', 'squash', 'attack', 'intermediate',
    ['الضغط بالفولي', 'Volley pressure'],
    ['اعتراض الكرة في الهواء (فولي) من الـT بدلًا من تركها تذهب إلى الخلف، لكي تسرق وقت الخصم وتمنعه من العودة إلى المنتصف.', 'Cut the ball off in the air from the T rather than letting it go deep, stealing time and stopping the opponent from recovering.'],
    ['أمام الكرات العرضية أو اللوبات غير العميقة بما يكفي.', 'Against cross-courts or lobs that are not wide or deep enough.'],
    [
      ['قف على الـT والمضرب مرفوع.', 'Hold the T with the racket up.'],
      ['اقرأ الكرة العرضية مبكرًا وتحرّك بخطوة جانبية.', 'Read the cross-court early and step across.'],
      ['فولي مستقيم عميق، أو فولي دروب إذا كان الخصم في الخلف.', 'Volley straight and deep, or volley-drop if the opponent is behind you.'],
      ['عُد إلى الـT مباشرة.', 'Recover to the T immediately.']
    ]),

  T('squash_serve_lob', 'squash', 'set_piece', 'beginner',
    ['الإرسال اللوب العالي', 'High lob serve'],
    ['إرسال عالٍ وبطيء يضرب الحائط الجانبي في الربع الخلفي الخاص بالخصم، لكي يجبره على الرد من الخلف وأنت في الـT.', 'A high, slow serve that hits the side wall in the opponent’s back quarter, forcing a reply from deep while you take the T.'],
    ['أغلب الإرسالات، وخصوصًا ضد خصم قوي في الفولي المنخفض.', 'Most serves, especially against an opponent strong at low volleys.'],
    [
      ['رجل واحدة على الأقل داخل مربع الإرسال.', 'Keep at least one foot inside the service box.'],
      ['اضرب الكرة عاليًا على الحائط الأمامي فوق خط الإرسال.', 'Hit high on the front wall above the service line.'],
      ['اجعلها تضرب الحائط الجانبي عاليًا في الربع الخلفي وتسقط قريبة منه.', 'Have it strike the side wall high in the back quarter and drop tight.'],
      ['اصعد مباشرة إلى الـT وانتظر الرد.', 'Move straight to the T and wait for the return.']
    ],
    [['الإرسال متوسط الارتفاع يسهل اعتراضه بالفولي — إما عالٍ وإما قوي.', 'A mid-height serve is easy to volley — go high or go hard.']]),

  T('squash_match_plan', 'squash', 'game_plan', 'advanced',
    ['خطة مباراة اسكواش', 'Squash match plan'],
    ['خطة حسب نوع الخصم: ضد اللاعب السريع (الريتريفر) العب العمق وتحلَّ بالصبر، وضد اللاعب الهجومي أغلق الملعب وأطِل الرالي.', 'A plan by opponent type: against a fast retriever play length and patience; against an attacker keep the ball tight and lengthen rallies.'],
    ['قبل المباراة وبين الأشواط (التسجيل PAR حتى ١١).', 'Before the match and between games (PAR scoring to 11).'],
    [
      ['في الشوط الأول ركّز على العمق واكتشف أضعف ركن عند الخصم.', 'In the first game focus on length and find the opponent’s weakest corner.'],
      ['ضد الخصم السريع: لا تلعب الدروب مبكرًا، اجعله يجري من الخلف إلى الأمام بعد أن يتعب.', 'Against a fast player: avoid early drops; make him run front-to-back once tired.'],
      ['ضد الخصم الهجومي: كرات مستقيمة قريبة من الحائط لا تمنحه زاوية.', 'Against an attacker: tight straight balls that deny angles.'],
      ['بين الأشواط: غيّر شيئًا واحدًا فقط إذا كانت الخطة لا تنجح.', 'Between games: change only one thing if the plan is not working.'],
      ['في نهاية المباراة: قلّل الأخطاء والعب نحو الأركان الخلفية.', 'Late in the match: cut errors and play to the back corners.']
    ])
);

/* ───────────── ريشة طائرة ───────────── */
ALL.push(
  T('badminton_singles_serve_high', 'badminton', 'set_piece', 'beginner',
    ['إرسال الفردي العالي العميق', 'Singles high deep serve'],
    ['إرسال فورهاند عالٍ جدًا يسقط عموديًا قريبًا من الخط الخلفي، فيُصعّب على الخصم الضربة الهجومية ويُرجعه إلى خلف الملعب.', 'A very high forehand serve that drops vertically near the back line, making it hard to attack and pushing the opponent to the rear court.'],
    ['في الفردي، خصوصًا ضد لاعب ضعيف في السماش أو تحت الضغط.', 'In singles, especially against a weak smasher or under pressure.'],
    [
      ['قف قريبًا من خط المنتصف على بعد متر تقريبًا من خط الإرسال القصير.', 'Stand near the centre line about a metre behind the short service line.'],
      ['اضرب الريشة تحت ١.١٥ متر من الأرض (قاعدة الارتفاع الثابت) بحركة كاملة إلى الأعلى.', 'Strike below 1.15 m from the floor (fixed-height rule) with a full upward swing.'],
      ['وجّهها عاليًا وعميقًا نحو الخط الخلفي، في المنتصف أو الزاوية.', 'Send it high and deep to the back line, centre or corner.'],
      ['عُد مباشرة إلى مكان الاستعداد في منتصف الملعب.', 'Recover immediately to the central base position.']
    ],
    [['الإرسال القصير في الفردي سلاح مفاجأة وليس سلاحًا أساسيًا.', 'In singles the low short serve is a surprise weapon, not the default.']]),

  T('badminton_doubles_short_serve', 'badminton', 'set_piece', 'intermediate',
    ['إرسال الزوجي القصير والضربة الثالثة', 'Doubles low serve and third shot'],
    ['إرسال باك هاند قصير ومنخفض يعبر الشبكة بالكاد ويسقط عند خط الإرسال القصير، ثم يُكمل المرسل بضربة ثالثة تمنع الخصم من الهجوم.', 'A low backhand serve that skims the net onto the short service line, followed by a third shot from the server that keeps the opponents from attacking.'],
    ['أساس الإرسال في الزوجي.', 'The standard serve in doubles.'],
    [
      ['قف قريبًا من خط الإرسال القصير وزميلك خلفك في المنتصف.', 'Stand close to the short service line with your partner behind you in the middle.'],
      ['اضرب ريشة منخفضة تعبر شريط الشبكة بأقل ارتفاع.', 'Play a low serve that just clears the tape.'],
      ['ارفع المضرب مباشرة أمام الشبكة استعدادًا للرد.', 'Lift the racket in front of the net straight away.'],
      ['الرد المنخفض: أنهِه بضربة نت (Net kill) أو بدفعة نحو الوسط.', 'Against a low return: kill at the net or push to the middle.'],
      ['إذا رفع الخصم الريشة: يهاجم زميلك في الخلف بسماش وأنت تغلق الشبكة.', 'If the receiver lifts, your partner smashes from the back while you close the net.']
    ],
    [['نوّع بإرسال فليك عالٍ وسريع إذا كان المستقبل يهاجم الإرسال القصير.', 'Mix in a flick serve if the receiver rushes the low serve.']]),

  T('badminton_doubles_attack_defense', 'badminton', 'system', 'intermediate',
    ['الزوجي: تشكيل الهجوم والدفاع', 'Doubles: attack and defence formations'],
    ['في الهجوم يقف اللاعبان أحدهما خلف الآخر (أمامي وخلفي)، وفي الدفاع بجانب بعضهما (جانبي) لكي يغطيا عرض الملعب ضد السماش.', 'In attack the pair stands front-and-back; in defence they stand side-by-side to cover the width against smashes.'],
    ['طوال مباراة الزوجي — التحول بين التشكيلين حسب من رفع الريشة.', 'Throughout doubles — switching formations depending on who lifted the shuttle.'],
    [
      ['إذا ضرب فريقك الريشة إلى الأسفل (هجوم): يقف أحدكما في الخلف ويضرب السماش، والآخر في الأمام في المنتصف يغلق الشبكة.', 'When your side hits down (attack): one smashes from the back, the other covers the net in the middle.'],
      ['إذا رفع فريقك الريشة: تحولوا فورًا إلى الوقوف جنبًا إلى جنب، كل واحد في نصف ملعبه.', 'When your side lifts: switch at once to side-by-side, each in the middle of his half.'],
      ['في الدفاع: المضرب أمام الجسم، وأرجع الريشة منخفضة نحو الوسط أو مستقيمة.', 'In defence: racket in front of the body; return low to the middle or straight.'],
      ['عندما يرد الخصم ردًا منخفضًا: يتقدم اللاعب القريب ويتراجع الآخر، فتعودون إلى الهجوم.', 'When the opponent returns low, the nearer player moves forward and the partner drops back to regain attack.']
    ],
    [['الريشة في المنتصف بين اللاعبين: يأخذها صاحب الفورهاند أو حسب الاتفاق.', 'Middle shuttles: the forehand side takes it, or as agreed.']]),

  T('badminton_singles_four_corners', 'badminton', 'attack', 'intermediate',
    ['الفردي: لعب الزوايا الأربع', 'Singles: four-corner game'],
    ['تحريك الخصم بين الزوايا الأربع بالكلير العميق والدروب، حتى يتأخر وتأتي فرصة سماش أو ضربة قاتلة.', 'Move the opponent around the four corners with deep clears and drops until he is late and a smash or kill opens up.'],
    ['في الفردي ضد خصم بطيء في العودة إلى منتصف الملعب.', 'In singles against an opponent slow to recover to base.'],
    [
      ['ابدأ بكلير عميق نحو الباك هاند الخلفي.', 'Start with a deep clear to the rear backhand corner.'],
      ['بعده دروب أو سلايس نحو الركن الأمامي المقابل.', 'Follow with a drop or slice to the opposite front corner.'],
      ['إذا رفع الخصم كرة قصيرة: سماش نحو الجسم أو نحو الخط.', 'If he lifts short: smash at the body or down the line.'],
      ['عُد إلى منتصف الملعب بعد كل ضربة.', 'Recover to base after every shot.']
    ],
    [['الشكل نفسه للضربة في الكلير والدروب = الخصم لا يستطيع قراءتها.', 'Same preparation for clear and drop disguises the shot.']]),

  T('badminton_smash_follow', 'badminton', 'combination', 'advanced',
    ['السماش ومتابعته في الشبكة', 'Smash and follow-in'],
    ['بعد السماش القوي يتقدم اللاعب مباشرة نحو الشبكة لكي يُنهي الرد الضعيف بدلًا من الانتظار في الخلف.', 'After a steep smash the player moves straight in to kill the weak block instead of waiting at the back.'],
    ['في الفردي والزوجي عندما يرد الخصم على السماش ببلوك قصير.', 'In singles and doubles when the opponent blocks smashes short.'],
    [
      ['سماش حاد نحو جسم الخصم أو جانبه (الورك أو الكتف).', 'Smash steeply at the body or hip/shoulder side.'],
      ['تقدّم بخطوتين سريعتين والمضرب مرفوع.', 'Take two quick steps forward with the racket up.'],
      ['الرد القصير: كيل (Kill) نحو الأسفل أو نت شوت محكوم.', 'Short reply: kill downward or play a tight net shot.'],
      ['الرد العالي: سماش مجددًا أو دروب بزاوية.', 'High reply: smash again or play an angled drop.']
    ]),

  T('badminton_match_plan', 'badminton', 'game_plan', 'advanced',
    ['خطة مباراة ريشة طائرة', 'Badminton match plan'],
    ['خطة مبنية على السيطرة على أول ٣ ضربات، ومعرفة الجهة الضعيفة للخصم، وإدارة الطاقة في أشواط حتى ٢١ نقطة.', 'A plan built on controlling the first three shots, finding the weak side, and managing energy over games to 21.'],
    ['قبل المباراة وفي الاستراحة (عند ١١ نقطة وبين الأشواط).', 'Before the match and at intervals (at 11 points and between games).'],
    [
      ['اختبر الباك هاند الخلفي لدى الخصم مبكرًا — فهو غالبًا أضعف جهة.', 'Test the rear backhand early — usually the weakest area.'],
      ['ركّز على الإرسال والرد: لا تمنح الخصم كرة سهلة يهاجم بها.', 'Focus on serve and return: give no easy ball to attack.'],
      ['إذا كان الخصم أقوى بدنيًا: رالي قصير وهجوم مبكر.', 'If the opponent is fitter: shorter rallies and early attack.'],
      ['إذا كنت أنت الأقوى بدنيًا: كلير عميق وأطِل الرالي.', 'If you are fitter: deep clears and longer rallies.'],
      ['في الاستراحة: راجع شيئًا واحدًا ينجح وشيئًا واحدًا يحتاج إلى تغيير.', 'At the interval: keep one thing that works, change one thing that does not.']
    ])
);

/* ───────────── تنس طاولة ───────────── */
ALL.push(
  T('table_tennis_short_backspin_third_ball', 'table_tennis', 'combination', 'intermediate',
    ['إرسال قصير بالقطع وهجوم الكرة الثالثة', 'Short backspin serve and third-ball attack'],
    ['إرسال قصير بقطع (باك سبين) يرتد مرتين على طاولة الخصم إذا تُرك، فيمنعه من الهجوم ويجبره على دفعة (بوش) طويلة تهاجمها أنت بلوب.', 'A short backspin serve that would bounce twice on the opponent’s side, denying an attack and inviting a long push you can loop.'],
    ['أشهر نمط إرسال في كل المستويات.', 'The most common serve pattern at every level.'],
    [
      ['ارمِ الكرة إلى الأعلى ١٦ سم على الأقل من كف مفتوحة، مع بقاء الكرة ظاهرة للخصم.', 'Toss the ball at least 16 cm up from an open palm, kept visible to the receiver.'],
      ['اضرب أسفل الكرة بقطع، وتكون أول ارتدادة قريبة من الشبكة في جهتك.', 'Brush under the ball for backspin with the first bounce near the net on your side.'],
      ['اجعل الارتدادة الثانية قصيرة قريبة من الشبكة عند الخصم.', 'Keep the second bounce short near the net on the receiver’s side.'],
      ['انتظر الدفعة الطويلة واضرب لوب فورهاند (توب سبين) نحو الزاوية أو الكوع.', 'Wait for the long push and play a forehand loop to a corner or the elbow.'],
      ['عُد إلى الوضع المحايد بعد الضربة.', 'Return to a neutral ready position.']
    ],
    [['إخفاء الإرسال (بالجسم أو الذراع) ممنوع قانونيًا.', 'Hiding the serve with the body or arm is illegal.'], ['حركة الإرسال نفسها مع تغيير الدوران = الخصم يخطئ.', 'Same motion with varied spin produces receive errors.']]),

  T('table_tennis_long_fast_serve', 'table_tennis', 'set_piece', 'intermediate',
    ['الإرسال الطويل السريع', 'Long fast serve'],
    ['إرسال سريع طويل (توب سبين أو بدون دوران) يسقط قريبًا من الخط الخلفي، ويفاجئ الخصم الذي يقف قريبًا وينتظر إرسالًا قصيرًا.', 'A fast, long serve (topspin or no-spin) landing near the end line, surprising a receiver who crowds the table expecting short.'],
    ['كإرسال مفاجئ بعد عدة إرسالات قصيرة، أو ضد لاعب بطيء في التراجع.', 'As a surprise after several short serves, or against a slow-footed receiver.'],
    [
      ['تكون أول ارتدادة قريبة من الخط الخلفي لطاولتك.', 'Make the first bounce close to your own end line.'],
      ['اجعل الكرة تسقط منخفضة قريبة من الخط الخلفي للخصم.', 'Keep it low, landing near the opponent’s end line.'],
      ['وجّهها نحو الكوع (نقطة التحول بين الفورهاند والباك هاند) أو نحو الزاوية الواسعة.', 'Aim at the elbow (forehand/backhand crossover) or the wide corner.'],
      ['استعد لرد سريع: بلوك أو كاونتر.', 'Prepare for a fast return: block or counter-hit.']
    ]),

  T('table_tennis_receive_flick', 'table_tennis', 'attack', 'advanced',
    ['الرد الهجومي على الإرسال القصير (فليك)', 'Attacking receive: backhand flick'],
    ['بدلًا من الدفعة الآمنة، يكون الرد على الإرسال القصير بفليك باك هاند (البنانا فليك) فوق الطاولة، فتأخذ المبادرة من أول ضربة.', 'Instead of a safe push, attack the short serve with a backhand flick over the table (banana flick) to seize the initiative.'],
    ['ضد إرسال قصير غير منخفض بما يكفي أو قليل الدوران.', 'Against short serves that are a little high or light on spin.'],
    [
      ['ادخل بقدمك اليمنى (للاعب الأيمن) تحت الطاولة واقترب من الكرة.', 'Step in with the right foot (for right-handers) under the table close to the ball.'],
      ['اجعل الكوع إلى الأمام ووجه المضرب مغلقًا قليلًا خلف الكرة.', 'Elbow forward, racket slightly closed behind the ball.'],
      ['اضرب الكرة عند أعلى نقطة بحركة رسغ إلى الأمام وإلى الجانب.', 'Contact at the peak with a forward-sideways wrist action.'],
      ['عُد بسرعة إلى الخلف إلى وضع اللعب المتوسط.', 'Step back quickly to mid-distance.']
    ],
    [['الفليك ضد القطع الثقيل يحتاج إلى أن تفتح المضرب وترفع أكثر.', 'Against heavy backspin open the racket and lift more.']]),

  T('table_tennis_loop_block', 'table_tennis', 'defense', 'intermediate',
    ['البلوك ضد اللوب', 'Blocking the loop'],
    ['ضربة قصيرة قريبة من الطاولة تستخدم سرعة الخصم ودورانه نفسيهما وتعيد الكرة بزاوية، لكي تحرك اللاعب الهجومي وتنتظر فرصة للكاونتر.', 'A short stroke close to the table that uses the opponent’s pace and spin, redirecting the ball to move the attacker until a counter chance arrives.'],
    ['ضد لاعب يضرب اللوب بقوة وأنت قريب من الطاولة.', 'Against a strong looper when you are close to the table.'],
    [
      ['قف قريبًا من الطاولة والمضرب أمامك.', 'Stay close to the table with the racket in front.'],
      ['أغلق وجه المضرب حسب قوة الدوران (توب سبين أقوى = أغلق أكثر).', 'Close the racket angle according to topspin (more spin = more closed).'],
      ['خذ الكرة مباشرة بعد الارتداد (على الصاعد).', 'Take the ball early, on the rise.'],
      ['وجّه البلوك نحو الزاوية المقابلة أو نحو الكوع.', 'Redirect the block to the opposite corner or the elbow.'],
      ['هاجم أول كرة ضعيفة بكاونتر لوب.', 'Counter-loop the first weak ball.']
    ]),

  T('table_tennis_doubles_rotation', 'table_tennis', 'system', 'intermediate',
    ['الزوجي: التبادل والحركة', 'Doubles: alternating and movement'],
    ['في الزوجي يضرب اللاعبان بالتناوب، لذا يجب على كل لاعب أن يخرج من طريق زميله بعد كل ضربة ويعود في الوقت المناسب.', 'In doubles partners must hit alternately, so each player clears the way after every stroke and returns in time.'],
    ['في مباريات الزوجي.', 'In doubles matches.'],
    [
      ['الإرسال قطري من النصف الأيمن لملعبك إلى النصف الأيمن لملعب الخصم.', 'The serve goes diagonally from the right half to the opponent’s right half.'],
      ['بعد أن تضرب تحرّك إلى الجانب أو إلى الخلف لأن زميلك سيدخل.', 'After hitting, step aside or back so your partner can step in.'],
      ['وجود لاعب أيمن ولاعب أعسر معًا يسهّل الحركة (كل واحد في جهة).', 'A right-hander/left-hander pair moves more easily (each on one side).'],
      ['اتفقوا على الإرسال قبل كل نقطة بإشارة تحت الطاولة.', 'Agree the serve before each point with a hand signal under the table.']
    ],
    [['ضرب الكرة مرتين متتاليتين من اللاعب نفسه = نقطة للخصم.', 'Hitting out of turn loses the point.']]),

  T('table_tennis_match_plan', 'table_tennis', 'game_plan', 'advanced',
    ['خطة مباراة تنس طاولة', 'Table tennis match plan'],
    ['خطة مبنية على أنماط الإرسال والرد، ومعرفة الجهة الأضعف، وتغيير الإيقاع في أشواط حتى ١١ نقطة.', 'A plan built on serve/receive patterns, finding the weaker side, and varying rhythm in games to 11.'],
    ['قبل المباراة وفي الوقت المستقطع وبين الأشواط.', 'Before the match, at time-outs and between games.'],
    [
      ['في الشوط الأول جرّب ٣-٤ أنواع من الإرسال ولاحظ أيها يسبب مشكلة للخصم.', 'In game one try 3-4 serve types and note which cause problems.'],
      ['مع كل إرسالين (التبديل) خطط لنمط الكرة الثالثة.', 'Plan the third ball for each two-serve block.'],
      ['اعرف الجهة الأضعف (غالبًا الكوع أو الفورهاند الواسع) والعب عليها في النقاط المهمة.', 'Find the weaker zone (often the elbow or wide forehand) and use it on key points.'],
      ['إذا كان الخصم يسيطر على الإيقاع، فغيّر: كرة بطيئة بدوران ثقيل بعد كرات سريعة.', 'If he controls the tempo, change it: slow heavy spin after fast balls.'],
      ['خذ الوقت المستقطع (دقيقة واحدة) عندما يكسب الخصم نقاطًا متتالية.', 'Use the one-minute time-out when the opponent goes on a run.']
    ])
);

/* ───────────── خطط السباقات: عدو ───────────── */
ALL.push(
  T('sprint_100m_phases', 'sprint', 'game_plan', 'beginner',
    ['خطة سباق ١٠٠ متر بالمراحل', '100 m race plan by phases'],
    ['تقسيم الـ١٠٠ متر إلى مراحل: رد الفعل والانطلاق، التسارع، السرعة القصوى، والحفاظ على السرعة — لكل مرحلة تركيز مختلف.', 'Split the 100 m into phases — reaction and drive, acceleration, maximum velocity and speed maintenance — each with its own focus.'],
    ['في التحضير للسباقات وفي تدريب التكنيك.', 'When preparing for races and in technical training.'],
    [
      ['البلوك والانطلاق: دفع قوي بالرجلين والجسم مائل إلى الأمام، مع خطوات أولى قصيرة وقوية.', 'Blocks and drive: push hard with both legs, body inclined forward, first strides short and powerful.'],
      ['التسارع (حوالي ٠-٣٠ متر): يرتفع الجسم تدريجيًا وتطول الخطوة طبيعيًا.', 'Acceleration (about 0-30 m): rise progressively as stride length grows naturally.'],
      ['السرعة القصوى (حوالي ٣٠-٦٠/٧٠ متر): جسم مستقيم، ركبة عالية، وقدم تهبط تحت مركز الجسم.', 'Max velocity (about 30-60/70 m): tall posture, high knees, foot striking under the centre of mass.'],
      ['الحفاظ على السرعة (آخر ٣٠ متر): استرخاء في الوجه والكتفين وحافظ على التردد، لا تتشنج.', 'Speed maintenance (last 30 m): relax face and shoulders and hold frequency — do not strain.'],
      ['اجرِ حتى ما بعد خط النهاية، فالجذع (الصدر) هو الذي يُحتسب.', 'Run through the line; the torso is what counts.']
    ],
    [['الذي يفوز بالـ١٠٠ هو الذي يتباطأ أقل في النهاية.', 'The 100 m is won by whoever slows down least at the end.'], ['البداية الخاطئة الأولى = استبعاد.', 'One false start means disqualification.']]),

  T('sprint_400m_distribution', 'sprint', 'game_plan', 'intermediate',
    ['توزيع الجهد في ٤٠٠ متر', '400 m effort distribution'],
    ['الـ٤٠٠ متر ليست عدوًا كاملًا من البداية إلى النهاية: انطلاقة سريعة، وسرعة «مريحة وقوية» في الباك ستريت، وحفاظ على التكنيك في آخر ١٠٠ متر.', 'The 400 m is not an all-out sprint throughout: a fast start, a strong but relaxed back straight, and holding form over the last 100 m.'],
    ['لعدائي الـ٤٠٠ متر في كل المستويات.', 'For 400 m runners at all levels.'],
    [
      ['أول ٥٠-٦٠ متر: انطلاقة قوية مثل العدو القصير لكي تصل إلى سرعتك.', 'First 50-60 m: a strong sprint start to reach speed.'],
      ['من ٦٠ إلى ٢٠٠ متر: خفّف التوتر وحافظ على السرعة بأقل مجهود (ريلاكس).', '60-200 m: ease the tension and hold speed with minimal effort.'],
      ['من ٢٠٠ إلى ٣٠٠ متر: زِد التركيز وابدأ الضغط في المنحنى الثاني.', '200-300 m: raise concentration and start pressing through the second bend.'],
      ['آخر ١٠٠ متر: ركّز على حركة الذراعين والركبة ولا تترك التكنيك ينهار.', 'Last 100 m: drive the arms and knees and keep form from collapsing.'],
      ['الهدف: أن يكون النصف الأول أسرع من الثاني بفارق معقول (غالبًا حوالي ١.٥-٣ ثانية حسب المستوى).', 'Aim for a first 200 faster than the second by a sensible margin (often about 1.5-3 s depending on level).']
    ],
    [['من يجري أول ٢٠٠ بكل قوته ينهار في آخر ٨٠ متر.', 'Going all-out in the first 200 means dying in the last 80.']]),

  T('sprint_200m_bend', 'sprint', 'game_plan', 'intermediate',
    ['خطة ٢٠٠ متر والجري على المنحنى', '200 m plan and bend running'],
    ['استغلال المنحنى بشكل صحيح في أول ١٠٠ متر، والخروج منه بسرعة عالية إلى المستقيم دون أن تفقد الإيقاع.', 'Run the bend efficiently in the first 100 m and come off it at high speed into the straight without losing rhythm.'],
    ['سباقات الـ٢٠٠ متر.', '200 m races.'],
    [
      ['ضع البلوك على الحافة الخارجية للحارة متجهًا نحو مماس المنحنى.', 'Set the blocks at the outside edge of the lane, aimed along the tangent of the bend.'],
      ['اجرِ قريبًا من الخط الداخلي للحارة دون أن تدوس عليه.', 'Run close to the inside lane line without stepping on it.'],
      ['أمِل الجسم كله إلى الداخل، والذراع اليمنى تعبر أمام الجسم أكثر.', 'Lean the whole body inward; the right arm crosses slightly more.'],
      ['اخرج من المنحنى بتسارع خفيف (Slingshot) وأكمل بالتردد نفسه.', 'Accelerate gently off the bend (slingshot) and hold frequency.'],
      ['آخر ٥٠ متر: استرخِ وحافظ على التكنيك.', 'Last 50 m: stay relaxed and hold form.']
    ],
    [['الدوس على الخط الداخلي للحارة قد يسبب الاستبعاد.', 'Stepping on the inside lane line can lead to disqualification.']]),

  T('sprint_4x100_exchange', 'sprint', 'set_piece', 'advanced',
    ['تسليم العصا في تتابع ٤×١٠٠', '4x100 relay baton exchange'],
    ['تسليم العصا والعدّاءان كلاهما في سرعة عالية داخل منطقة التسليم (٣٠ متر)، باستخدام علامة انطلاق (Check mark) محسوبة.', 'Pass the baton with both runners at high speed inside the 30 m takeover zone, using a measured check mark.'],
    ['تدريب وسباقات التتابع.', 'Relay training and races.'],
    [
      ['يحدد المستلم علامة على الأرض (عدد أقدام محسوب بالتجربة) ويقف عند بداية المنطقة.', 'The receiver places a check mark (a tested number of foot lengths) and starts at the beginning of the zone.'],
      ['عندما يصل المسلّم إلى العلامة، ينطلق المستلم بأقصى تسارع دون أن ينظر إلى الخلف.', 'When the incoming runner hits the mark the receiver sprints away at full acceleration without looking back.'],
      ['يطلق المسلّم إشارة صوتية («هب») عندما يكون على مسافة مناسبة.', 'The incoming runner gives a voice call ("hep") when within reach.'],
      ['يمد المستلم يده إلى الخلف (بطريقة من أسفل أو من أعلى) ويضع المسلّم العصا بثبات.', 'The receiver extends the hand back (upsweep or downsweep) and the incoming runner places the baton firmly.'],
      ['يجب أن يكتمل التسليم داخل منطقة الـ٣٠ متر.', 'The exchange must be completed within the 30 m zone.']
    ],
    [['أسرع تسليم = تساوي سرعة العدّاءين لحظة التسليم.', 'The best exchange happens when both runners are at matching speed.'], ['اتفقوا على اليدين: من يستلم باليد اليمنى يستلم الذي بعده باليسرى.', 'Alternate hands: right-hand receivers are followed by left-hand receivers.']])
);

/* ───────────── خطط السباقات: مسافات متوسطة ───────────── */
ALL.push(
  T('middle_dist_800_tactics', 'middle_dist', 'game_plan', 'intermediate',
    ['تكتيك سباق ٨٠٠ متر', '800 m race tactics'],
    ['الـ٨٠٠ تبدأ في الحارات حتى المنحنى الأول، وبعدها يصبح المكان في المجموعة والتوقيت هما الأهم. وتكون اللفة الأولى عادة أسرع قليلًا من الثانية.', 'The 800 m starts in lanes for the first bend, after which position and timing decide it. The first lap is usually slightly faster than the second.'],
    ['سباقات الـ٨٠٠ متر في البطولات.', '800 m championship races.'],
    [
      ['أول ١٠٠ متر في حارتك: انطلاقة سريعة دون مبالغة.', 'First 100 m in lanes: a quick start without overdoing it.'],
      ['عند خط الكسر (Break line) ادخل إلى الحارة الأولى بزاوية تدريجية دون أن تعترض أحدًا.', 'At the break line move in gradually toward lane one without cutting anyone off.'],
      ['خذ مكانًا عند الكتف الخارجي للحارة الأولى أو الثانية، ضمن أول ٣-٤ عدائين.', 'Sit on the outside shoulder of lane one or in lane two, within the first 3-4 runners.'],
      ['عند الـ٥٠٠-٦٠٠ متر تأكد أنك لست محاصرًا (Boxed in) وأنك مستعد للتحرك.', 'At 500-600 m make sure you are not boxed in and ready to move.'],
      ['ابدأ الهجمة في آخر ٢٠٠-١٥٠ متر وحافظ عليها حتى الخط.', 'Launch your kick over the last 200-150 m and hold it to the line.']
    ],
    [['الجري في الحارة الثانية طوال السباق = مسافة إضافية.', 'Running wide in lane two the whole race adds distance.'], ['اللفة الأولى السريعة جدًا تدفع ثمنها في آخر ١٥٠ متر.', 'An overly fast first lap is paid for in the last 150 m.']]),

  T('middle_dist_1500_sit_kick', 'middle_dist', 'game_plan', 'advanced',
    ['١٥٠٠ متر: البقاء في المجموعة والهجمة الأخيرة', '1500 m: sit-and-kick'],
    ['في السباقات التكتيكية البطيئة، يبقى العداء صاحب السرعة النهائية داخل المجموعة ويحافظ على طاقته ويهاجم في آخر ٣٠٠-٢٠٠ متر.', 'In slow tactical races, a runner with a strong finish sits in the pack, saves energy and kicks over the last 300-200 m.'],
    ['عندما تكون أسرع من منافسيك في نهاية السباق ويكون الإيقاع بطيئًا.', 'When your finishing speed exceeds your rivals’ and the pace is slow.'],
    [
      ['ابدأ في النصف الأول من المجموعة، قريبًا من الحارة الأولى أو عند الكتف الخارجي.', 'Settle in the front half of the pack near lane one or on the outside shoulder.'],
      ['ادّخر طاقتك: لا تقُد ولا تغيّر مكانك كثيرًا.', 'Save energy: do not lead or change position too often.'],
      ['قبل الجرس (اللفة الأخيرة) تقدّم إلى أول ٣-٤ وتأكد أن أمامك طريقًا مفتوحًا.', 'Before the bell move into the top 3-4 with a clear path ahead.'],
      ['هاجم في آخر ٣٠٠-٢٠٠ متر ببناء السرعة تدريجيًا حتى المستقيم الأخير.', 'Kick over the last 300-200 m, building speed into the home straight.'],
      ['في المستقيم الأخير: ركّز على الذراعين والتكنيك.', 'In the home straight: drive the arms and hold form.']
    ],
    [['هذه الخطة تفشل إذا كان السباق سريعًا من بدايته — جهّز خطة بديلة.', 'This plan fails in a fast race from the gun — have a backup.']]),

  T('middle_dist_1500_front_run', 'middle_dist', 'game_plan', 'advanced',
    ['١٥٠٠ متر: القيادة من الأمام', '1500 m: front-running'],
    ['العداء القوي في التحمل والضعيف في السرعة النهائية يقود بإيقاع عالٍ وثابت لكي «يقتل» الهجمة الأخيرة لدى المنافسين.', 'A runner with strong endurance but a weaker kick leads at a high, steady pace to blunt rivals’ finishing speed.'],
    ['عندما يكون منافسوك أسرع منك في آخر ٢٠٠ متر.', 'When rivals have a faster last 200 m than you.'],
    [
      ['حدد سرعة اللفة المستهدفة قبل السباق (زمن الـ٤٠٠ متر).', 'Set a target lap time (400 m split) before the race.'],
      ['خذ القيادة بعد أول ١٠٠-٢٠٠ متر دون انطلاقة متهورة.', 'Take the lead after 100-200 m without a reckless start.'],
      ['ثبّت الإيقاع لفةً بلفة، ولا تتباطأ في اللفة الثالثة (الأصعب ذهنيًا).', 'Hold the pace lap by lap and do not slow on the third lap (the hardest mentally).'],
      ['زِد السرعة تدريجيًا من ٦٠٠-٤٠٠ متر قبل النهاية لكي تُبعد المجموعة.', 'Wind up progressively from 600-400 m out to stretch the field.'],
      ['آخر ٢٠٠: حافظ على التكنيك ولا تنظر إلى الخلف.', 'Last 200: hold form and do not look back.']
    ],
    [['اللفة الثالثة هي التي تُنجح خطة القيادة أو تُفشلها.', 'The third lap makes or breaks a front-running plan.']]),

  T('middle_dist_5000_even', 'middle_dist', 'game_plan', 'intermediate',
    ['٣٠٠٠ موانع و٥٠٠٠ متر: الإيقاع الثابت', 'Steeplechase and 5000 m: even pacing'],
    ['في المسافات الأطول، يكون الإيقاع الثابت أو التصاعدي البسيط هو الأكفأ في استهلاك الطاقة، مع تكنيك اقتصادي عند اجتياز الموانع في سباق الموانع.', 'Over longer track distances even or slightly negative pacing is the most economical, with efficient hurdling in the steeplechase.'],
    ['سباقات ٣٠٠٠ م موانع و٥٠٠٠ متر للمستويات المتوسطة.', '3000 m steeplechase and 5000 m races for intermediate runners.'],
    [
      ['احسب زمن اللفة المستهدف من هدفك النهائي (مثلًا ٥٠٠٠ في ١٨ دقيقة = حوالي ٨٦ ثانية للفة).', 'Calculate the target lap from the goal time (e.g. 5000 m in 18:00 is about 86 s per lap).'],
      ['أول لفة: لا تكن أسرع من الهدف بأكثر من ١-٢ ثانية.', 'First lap: no more than 1-2 s faster than target.'],
      ['في الموانع: اضبط خطواتك قبل الحاجز مبكرًا، واستخدم القدم على حاجز الماء.', 'In the steeple: adjust stride early before each barrier and step on the water jump barrier.'],
      ['من منتصف السباق: ثبّت الإيقاع أو قلّص الفارق إذا كنت متأخرًا قليلًا.', 'From halfway: hold pace or close small gaps.'],
      ['آخر ٤٠٠-٨٠٠ متر: زِد السرعة تدريجيًا.', 'Last 400-800 m: increase progressively.']
    ])
);

/* ───────────── خطط السباقات: ماراثون ───────────── */
ALL.push(
  T('marathon_even_negative', 'marathon', 'game_plan', 'intermediate',
    ['ماراثون بإيقاع ثابت أو بنصف ثانٍ أسرع', 'Marathon even or negative-split plan'],
    ['أكثر الخطط أمانًا للماراثون: النصف الأول بسرعة الهدف نفسها أو أبطأ قليلًا، والنصف الثاني ثابت أو أسرع، لكي تتجنب «الحائط» بعد الكيلومتر ٣٠.', 'The safest marathon plan: first half at or slightly slower than goal pace, second half even or faster, to avoid hitting the wall after 30 km.'],
    ['لمعظم العدائين، خصوصًا في أول ماراثون أو بهدف زمني.', 'For most runners, especially a first marathon or a time goal.'],
    [
      ['حدد سرعة الهدف من سباق حديث (نصف ماراثون أو ١٠ كم) ومن تمارينك الطويلة.', 'Set goal pace from a recent half marathon or 10 km and your long runs.'],
      ['أول ٥ كم: أبطأ من الهدف بـ٥-١٠ ثوانٍ في الكيلومتر — الزحام والحماس يخدعانك.', 'First 5 km: 5-10 s per km slower than goal — crowds and adrenaline deceive.'],
      ['من ٥ إلى ٣٠ كم: ثبّت سرعة الهدف، واتبع الجهد لا الساعة فقط في الصعود.', '5-30 km: lock in goal pace, running by effort rather than the watch on hills.'],
      ['من ٣٠ كم: إذا كنت تشعر بحالة جيدة فزِد السرعة قليلًا وتدريجيًا؛ وإلا فثبّت الإيقاع.', 'From 30 km: if you feel good increase gradually; if not, hold steady.'],
      ['آخر ٢ كم: ابذل كل ما تبقى لديك.', 'Final 2 km: empty the tank.']
    ],
    [['ثانية زائدة مبكرًا = دقائق ضائعة في النهاية.', 'Seconds banked early become minutes lost late.']]),

  T('marathon_fueling_plan', 'marathon', 'game_plan', 'intermediate',
    ['خطة التغذية والسوائل أثناء الماراثون', 'Marathon fueling and hydration plan'],
    ['خطة كربوهيدرات وسوائل مجرّبة قبل السباق، تؤخر نفاد الجليكوجين وتحافظ على السرعة في آخر ١٠ كم.', 'A rehearsed carbohydrate and fluid plan that delays glycogen depletion and protects pace in the last 10 km.'],
    ['أي ماراثون، وخصوصًا إذا كان سيستغرق أكثر من ساعتين ونصف.', 'Every marathon, especially over about 2.5 hours.'],
    [
      ['آخر ٢-٣ أيام قبل السباق: زِد الكربوهيدرات (تحميل حوالي ٧-١٠ جم/كجم يوميًا).', 'In the final 2-3 days: increase carbohydrate (loading about 7-10 g/kg per day).'],
      ['إفطار السباق قبل ٣-٤ ساعات: كربوهيدرات سهلة الهضم قليلة الدهون والألياف.', 'Race breakfast 3-4 hours before: easily digested carbohydrate, low in fat and fibre.'],
      ['أثناء السباق: ٣٠-٦٠ جم كربوهيدرات في الساعة، ويمكن حتى ٩٠ جم إذا كنت متدربًا عليها (جل كل ٢٠-٣٠ دقيقة تقريبًا).', 'During the race: 30-60 g carbohydrate per hour, up to 90 g if gut-trained (a gel every 20-30 min approx.).'],
      ['اشرب حسب العطش والجو، ولا تشرب ماءً أكثر مما تفقده.', 'Drink to thirst and conditions; do not drink more than you lose.'],
      ['في الحر: إلكتروليتات (صوديوم) وتبريد بالماء على الرأس والرقبة.', 'In heat: add electrolytes (sodium) and cool with water on head and neck.']
    ],
    [['لا تجرّب أي جل أو طعام جديد يوم السباق.', 'Never try a new gel or food on race day.'], ['الإفراط في الماء دون أملاح قد يسبب نقصًا خطيرًا في الصوديوم.', 'Over-drinking plain water can cause dangerous hyponatraemia.']]),

  T('marathon_heat_hills', 'marathon', 'game_plan', 'advanced',
    ['تعديل خطة الماراثون في الحر والصعود', 'Adjusting the marathon plan for heat and hills'],
    ['في الجو الحار أو المسار الصعب يجب أن تعدّل سرعة الهدف وتجري حسب الجهد، ولا تصرّ على رقم الساعة.', 'In heat or on a hilly course, adjust goal pace and run by effort rather than insisting on watch numbers.'],
    ['سباقات الصيف أو المسارات التي فيها صعود كثير.', 'Summer races or hilly courses.'],
    [
      ['انظر إلى توقعات الطقس: كلما زادت الحرارة والرطوبة، أبطئ الهدف (مثلًا ١-٣٪ أو أكثر في الحر الشديد).', 'Check the forecast: as heat and humidity rise, slow the goal (e.g. 1-3% or more in severe heat).'],
      ['في الصعود: حافظ على الجهد وقصّر الخطوة، ولا تحاول الحفاظ على السرعة نفسها.', 'On climbs: hold effort and shorten stride rather than holding pace.'],
      ['في النزول: خطوة سريعة وخفيفة، واستعد الوقت دون أن تكبح بإفراط.', 'On descents: quick light steps; regain time without braking hard.'],
      ['استخدم معدل ضربات القلب أو الإحساس بالمجهود كمرجع أساسي.', 'Use heart rate or perceived exertion as the main guide.']
    ],
    [['الحر ينتصر دائمًا — تأقلم معه بدلًا من أن تعانده.', 'The heat always wins — adapt rather than fight it.']])
);

/* ───────────── خطط السباقات: جري ───────────── */
ALL.push(
  T('running_5k_plan', 'running', 'game_plan', 'beginner',
    ['خطة سباق ٥ كم', '5 km race plan'],
    ['الـ٥ كم سباق سريع: بداية محكومة، وإيقاع ثابت قوي في المنتصف، وهجمة في آخر كيلومتر.', 'The 5 km is fast: a controlled start, a strong steady middle, and a push over the final kilometre.'],
    ['سباقات ٥ كم والباركرن واختبارات الأداء.', '5 km races, parkruns and time trials.'],
    [
      ['إحماء ١٠-١٥ دقيقة من الجري الخفيف مع ٣-٤ تسارعات قصيرة.', 'Warm up 10-15 min easy running plus 3-4 short strides.'],
      ['الكيلومتر الأول: بسرعة الهدف أو أبطأ بـ٢-٣ ثوانٍ — لا تنجرف مع الزحام.', 'Km 1: at goal pace or 2-3 s slower — do not chase the crowd.'],
      ['الكيلومتران ٢-٣: ثبّت الإيقاع، والكيلومتر الثالث هو الأصعب ذهنيًا.', 'Km 2-3: hold the rhythm; km 3 is the toughest mentally.'],
      ['الكيلومتر ٤: ابدأ بزيادة السرعة قليلًا.', 'Km 4: begin to lift.'],
      ['آخر ٥٠٠-٤٠٠ متر: سرعة نهائية.', 'Last 400-500 m: finishing sprint.']
    ]),

  T('running_10k_half_plan', 'running', 'game_plan', 'intermediate',
    ['خطة ١٠ كم ونصف ماراثون', '10 km and half marathon plan'],
    ['إيقاع ثابت قريب من العتبة اللاكتيكية في الـ١٠ كم، وأبطأ قليلًا في نصف الماراثون، مع نصف ثانٍ ثابت أو أسرع.', 'Steady running near lactate threshold for 10 km and slightly below it for the half marathon, with an even or faster second half.'],
    ['سباقات ١٠ كم و٢١.١ كم.', '10 km and 21.1 km races.'],
    [
      ['حدد السرعة من اختبار أو سباق حديث (مثلًا من زمن ٥ كم).', 'Set pace from a recent test or race (e.g. a 5 km time).'],
      ['أول ٢-٣ كم: أبطأ من الهدف قليلًا حتى تدخل في الإيقاع.', 'First 2-3 km: slightly slower than goal until you settle.'],
      ['في المنتصف: ثبّت الجهد، واستعن بعدائين بسرعتك نفسها واجرِ خلفهم.', 'Middle: lock the effort and tuck in with runners at your pace.'],
      ['في نصف الماراثون: كربوهيدرات بسيطة (جل) عند حوالي ٨-١٠ كم و١٥ كم إذا كنت ستجري أكثر من ساعة ونصف.', 'In the half: simple carbs (a gel) around 8-10 km and 15 km if running over about 90 min.'],
      ['آخر ٢-٣ كم: زِد السرعة تدريجيًا.', 'Last 2-3 km: build progressively.']
    ]),

  T('running_cross_country', 'running', 'game_plan', 'intermediate',
    ['خطة سباق الضاحية (كروس كنتري)', 'Cross-country race plan'],
    ['سباق على أرض متغيرة (عشب، طين، صعود)، والمكان في البداية مهم، والجري حسب الجهد أهم من الزمن.', 'A race over varied ground (grass, mud, hills) where early position matters and effort matters more than splits.'],
    ['سباقات الضاحية المدرسية والجامعية والأندية.', 'School, university and club cross-country races.'],
    [
      ['انطلاقة أسرع قليلًا من المعتاد لكي تتجنب الزحام في أول منحنى أو ممر ضيق.', 'Start a little faster than usual to avoid congestion at the first bend or narrow path.'],
      ['بعدها عُد إلى جهد ثابت قوي.', 'Then settle into a strong steady effort.'],
      ['هاجم في الصعود بخطوة قصيرة وذراعين نشيطتين، واستغل قمة المرتفع لتزيد السرعة.', 'Attack climbs with short steps and active arms; push over the crest.'],
      ['في الطين: خطوة أقصر ومركز ثقل ثابت.', 'In mud: shorter strides and a stable centre of mass.'],
      ['في الفرق: كل نقطة مهمة — تجاوز أي منافس تستطيع تجاوزه في النهاية.', 'In team scoring every place counts — pass anyone you can at the end.']
    ],
    [['اختر المسامير (السبايكس) المناسبة لطبيعة الأرض.', 'Choose spike length to suit the ground.']])
);

/* ───────────── خطط السباقات: دراجات ───────────── */
ALL.push(
  T('cycling_drafting_peloton', 'cycling', 'game_plan', 'beginner',
    ['الدرافت والتمركز في البيلوتون', 'Drafting and positioning in the peloton'],
    ['الركوب خلف دراج آخر مباشرة يوفر جزءًا كبيرًا من المجهود (قد يصل إلى ٣٠٪ أو أكثر في السرعات العالية)، فالمكان الصحيح في المجموعة يحافظ على طاقتك للحظات الحاسمة.', 'Riding directly behind another rider saves a large share of effort (30% or more at high speed), so good positioning in the bunch saves energy for decisive moments.'],
    ['سباقات الطريق الجماعية والتدريب في مجموعات.', 'Mass-start road races and group rides.'],
    [
      ['اركب على بعد نصف متر إلى متر من العجلة التي أمامك، ولا تجعل عجلتك الأمامية تتداخل بجانب عجلته.', 'Ride half a metre to a metre behind the wheel ahead and never overlap your front wheel beside it.'],
      ['في الريح الجانبية: تحرّك إلى الجهة المحمية من الريح (الإيشلون).', 'In crosswinds: shift to the sheltered side of the rider ahead (echelon).'],
      ['ابقَ ضمن أول ٢٠-٣٠ دراجًا قبل الصعود والمنحنيات والممرات الضيقة.', 'Stay in the first 20-30 riders before climbs, corners and narrow sections.'],
      ['لا تقضِ وقتًا في المقدمة في مواجهة الريح إلا إذا كان هذا دورك أو خطة الفريق.', 'Do not spend time on the front in the wind unless it is your turn or the team plan.'],
      ['اشرب وكُل بانتظام في الأوقات الهادئة.', 'Eat and drink regularly in calm periods.']
    ],
    [['انظر إلى الأمام إلى أبعد من العجلة التي أمامك دائمًا.', 'Look past the wheel in front, not only at it.'], ['الدرافت ممنوع في أغلب سباقات التايم ترايل والترايثلون للهواة.', 'Drafting is banned in time trials and most age-group triathlons.']]),

  T('cycling_breakaway_attack', 'cycling', 'attack', 'advanced',
    ['الهجوم والهروب من المجموعة', 'Attacking and breakaways'],
    ['هجمة مفاجئة تحاول تكوين مجموعة صغيرة أمام البيلوتون، وتنجح عندما لا تكون المجموعة منظمة للمطاردة.', 'A sudden attack to form a small group ahead of the peloton, succeeding when the bunch is not organised to chase.'],
    ['في الصعود، أو مباشرة بعد اللحاق بهجمة سابقة، أو عندما تتباطأ المجموعة.', 'On climbs, right after another attack is caught, or when the bunch eases.'],
    [
      ['اختر اللحظة: بعد مطاردة انتهت للتو، أو في صعود، أو في الريح الجانبية.', 'Pick the moment: just after a chase ends, on a climb, or in a crosswind.'],
      ['هاجم من الخلف قليلًا ومن الجانب لكي تكتسب سرعة قبل أن يلحق أحد بعجلتك.', 'Attack from slightly behind and to the side to gain speed before anyone can take your wheel.'],
      ['ادفع بقوة عالية جدًا لمدة ٣٠-٦٠ ثانية حتى تفتح فجوة.', 'Ride very hard for 30-60 s to open a gap.'],
      ['إذا تكونت مجموعة: تبادلوا القيادة بانتظام (كل واحد ١٠-٣٠ ثانية).', 'If a group forms, share turns regularly (10-30 s each).'],
      ['في الكيلومترات الأخيرة: اعرف من هو أسرع منك في السبرنت وخطط للهروب منه.', 'In the final kilometres: know who outsprints you and plan to drop him.']
    ],
    [['الهجوم من مقدمة المجموعة يسهل اللحاق به.', 'Attacking from the front is easy to follow.']]),

  T('cycling_sprint_leadout', 'cycling', 'set_piece', 'advanced',
    ['قطار السبرنت (الليد أوت)', 'Sprint lead-out train'],
    ['يركب زملاء الفريق في خط واحد بسرعة عالية جدًا في الكيلومترات الأخيرة، ويسحب كل واحد ثم يخرج، حتى ينطلق السبرنتر في آخر ٢٠٠-١٥٠ متر.', 'Teammates ride in a line at very high speed in the final kilometres, each pulling then peeling off, until the sprinter launches in the last 200-150 m.'],
    ['نهايات السباقات المستوية.', 'Flat race finishes.'],
    [
      ['من حوالي ٣-٥ كم: يتجمع الفريق في مقدمة البيلوتون.', 'From about 3-5 km out: the team assembles at the front.'],
      ['يسحب كل دراج بأقصى ما لديه لمسافة محددة ثم يخرج إلى الجانب.', 'Each rider pulls flat out for a set distance then peels aside.'],
      ['آخر دراج قبل السبرنتر (الليد أوت مان) يوصله إلى حوالي ٢٠٠ متر.', 'The last man delivers the sprinter to about 200 m.'],
      ['ينطلق السبرنتر وهو جالس على الدراجة، ثم يقف للسبرنت في التوقيت الصحيح.', 'The sprinter launches from the wheel and stands to sprint at the right moment.'],
      ['اجعل خطك مستقيمًا — تغيير الخط المفاجئ ممنوع وخطير.', 'Hold your line — sudden deviations are illegal and dangerous.']
    ]),

  T('cycling_time_trial_pacing', 'cycling', 'game_plan', 'intermediate',
    ['خطة سباق ضد الساعة (تايم ترايل)', 'Time-trial pacing plan'],
    ['توزيع الباور بشكل ثابت مع تعديلات بسيطة في الصعود والريح، وتجنب الانطلاق بقوة زائدة في الدقائق الأولى.', 'Even power distribution with small adjustments for climbs and wind, avoiding an over-hard first few minutes.'],
    ['سباقات التايم ترايل الفردي ومراحل الترايثلون دون درافت.', 'Individual time trials and non-drafting triathlon bike legs.'],
    [
      ['حدد الباور المستهدف من الـFTP (مثلًا حوالي ٩٥-١٠٥٪ في سباق ٢٠-٤٠ دقيقة).', 'Set target power from FTP (e.g. about 95-105% for a 20-40 min effort).'],
      ['أول ٢-٣ دقائق: لا تتجاوز الهدف — الأدرينالين يجعلك تشعر أنه سهل.', 'First 2-3 min: do not exceed target — adrenaline makes it feel easy.'],
      ['في الصعود والريح المعاكسة: زِد الباور ٥-١٠٪.', 'Uphill and into the wind: raise power 5-10%.'],
      ['في النزول والريح من الخلف: قلّل قليلًا وحافظ على الوضع الإيرو.', 'Downhill and with tailwind: ease slightly and hold the aero position.'],
      ['آخر ٥ دقائق: ابذل كل ما تبقى لديك.', 'Last 5 min: empty the tank.']
    ],
    [['الوضع الإيروديناميكي يوفر ثوانيَ أكثر من أي شيء آخر في السرعات العالية.', 'At high speed aero position saves more than anything else.']])
);

/* ───────────── خطط السباقات: ترايثلون ───────────── */
ALL.push(
  T('triathlon_t1_swim_bike', 'triathlon', 'transition', 'beginner',
    ['التحول الأول T1: من السباحة إلى الدراجة', 'T1: swim-to-bike transition'],
    ['تحول منظم يوفر ثوانيَ ودقائق: خلع البدلة بسرعة، وإغلاق الخوذة قبل أن تلمس الدراجة، والركوب بعد خط الصعود.', 'An organised transition that saves seconds to minutes: fast wetsuit removal, helmet fastened before touching the bike, and mounting after the mount line.'],
    ['كل سباقات الترايثلون.', 'Every triathlon.'],
    [
      ['جهّز مكانك قبل السباق: الخوذة مقلوبة ومفتوحة والنظارة بداخلها، والحذاء بجانبها أو مثبت على الدواسة.', 'Set up beforehand: helmet upside down and unbuckled with glasses inside, shoes beside it or clipped to the pedals.'],
      ['وأنت خارج من الماء: افتح سحاب البدلة وأنزلها حتى الخصر وأنت تجري.', 'Exiting the water: unzip and peel the wetsuit to the waist while running.'],
      ['عند مكانك: اخلع البدلة من الرجلين بسرعة، والبس الخوذة وأغلقها قبل أن ترفع الدراجة من الحامل.', 'At your spot: strip the legs, put on and fasten the helmet before taking the bike off the rack.'],
      ['اجرِ بالدراجة حتى خط الصعود واركب بعده.', 'Run the bike to the mount line and mount after it.'],
      ['أول دقيقة على الدراجة: جهد خفيف حتى يهدأ النبض.', 'First minute on the bike: ease in to let heart rate settle.']
    ],
    [['ركوب الدراجة قبل خط الصعود أو فك الخوذة داخل منطقة التحول = عقوبة.', 'Mounting before the line or unfastening the helmet in transition earns a penalty.'], ['تمرّن على التحولات كما تتمرن على السباحة.', 'Practise transitions like any other discipline.']]),

  T('triathlon_t2_bike_run', 'triathlon', 'transition', 'beginner',
    ['التحول الثاني T2: من الدراجة إلى الجري', 'T2: bike-to-run transition'],
    ['تحول سريع إلى الجري مع التعامل مع إحساس «ثِقل الرجلين كالطوب» في أول كيلومتر.', 'A quick change to running while managing the "brick legs" feeling in the first kilometre.'],
    ['كل سباقات الترايثلون.', 'Every triathlon.'],
    [
      ['آخر ١-٢ كم على الدراجة: تردد دواسة أعلى وباور أقل قليلًا لكي تجهّز رجليك.', 'Last 1-2 km on the bike: spin a higher cadence at slightly lower power to prepare the legs.'],
      ['انزل قبل خط النزول واجرِ بالدراجة إلى مكانك.', 'Dismount before the dismount line and run the bike to your spot.'],
      ['علّق الدراجة أولًا ثم افتح الخوذة.', 'Rack the bike first, then unfasten the helmet.'],
      ['البس حذاء الجري (بأربطة مطاطية سريعة) وخذ القبعة ورقم السباق وأنت تتحرك.', 'Put on running shoes (elastic laces) and grab cap and race belt on the move.'],
      ['أول ١-٢ كم في الجري: خطوة قصيرة وتردد عالٍ وأبطأ قليلًا من الهدف.', 'First 1-2 km of the run: short, quick steps, slightly slower than goal.']
    ]),

  T('triathlon_race_pacing', 'triathlon', 'game_plan', 'intermediate',
    ['توزيع الجهد في الترايثلون', 'Triathlon pacing across disciplines'],
    ['السباق يُكسب في الجري لكنه يُخسر على الدراجة: سباحة محكومة، ودراجة بجهد محسوب حسب المسافة، وجري قوي في النهاية.', 'The race is won on the run but lost on the bike: a controlled swim, a bike effort matched to distance, and a strong run.'],
    ['سباقات سبرنت وأوليمبي ونصف آيرون مان وآيرون مان.', 'Sprint, Olympic, 70.3 and full-distance races.'],
    [
      ['السباحة: ابدأ في مكان يناسب مستواك، وابحث عن قدمَي سباح أسرع منك قليلًا لتسبح خلفه (الدرافت مسموح في السباحة).', 'Swim: start where your level fits and find faster feet to draft (drafting is allowed in the swim).'],
      ['الدراجة: الجهد حسب المسافة — تقريبًا ٨٥-٩٥٪ FTP في السبرنت، ٧٥-٨٥٪ في نصف آيرون مان، ٦٥-٧٥٪ في آيرون مان.', 'Bike: effort by distance — roughly 85-95% FTP sprint, 75-85% for 70.3, 65-75% for full distance.'],
      ['التزم بمسافة الدرافت على الدراجة حسب قانون السباق (مثلًا ١٢ متر في آيرون مان).', 'Respect the bike draft zone set by race rules (e.g. 12 m in IRONMAN).'],
      ['التغذية على الدراجة أسهل منها في الجري — خذ معظم الكربوهيدرات هناك.', 'Fuel mostly on the bike, where it is easier than on the run.'],
      ['الجري: ابدأ بإيقاع محكوم وزِد في النصف الثاني.', 'Run: start controlled and build in the second half.']
    ],
    [['إذا كانت الدراجة أقوى من اللازم فستضطر إلى المشي في الجري.', 'Overcook the bike and you will walk the run.']])
);

/* ───────────── خطط السباقات: سباحة ───────────── */
ALL.push(
  T('swimming_100_free_plan', 'swimming', 'game_plan', 'intermediate',
    ['خطة سباق ١٠٠ متر حرة', '100 m freestyle race plan'],
    ['سباق سرعة قصير: نصف أول أسرع (غالبًا بـ١-٢ ثانية عند المتقدمين)، مع استغلال البداية والدوران والانزلاق تحت الماء.', 'A short sprint: a faster first 50 (often by about 1-2 s in trained swimmers), exploiting the start, turn and underwater phases.'],
    ['سباقات ١٠٠ م حرة (والمبدأ نفسه في ١٠٠ م لباقي الطرق).', '100 m freestyle races (and in principle other 100 m events).'],
    [
      ['البداية: انطلاق قوي ودخول نظيف إلى الماء، ودولفين كيك تحت الماء في حدود ١٥ متر.', 'Start: explosive dive, clean entry and underwater dolphin kicks within the 15 m limit.'],
      ['أول ٢٥ متر: سرعة عالية بتردد ضربات عالٍ دون أن تفقد طول الضربة.', 'First 25 m: high speed and stroke rate without losing stroke length.'],
      ['الـ٢٥ الثانية: حافظ على السرعة وأرخِ الكتفين.', 'Second 25: hold speed and relax the shoulders.'],
      ['الدوران: اقترب من الحائط بسرعة، دوران سريع، دفعة قوية وانزلاق.', 'Turn: attack the wall, fast flip, strong push and streamline.'],
      ['آخر ٢٥: ركّز على الرجلين والتكنيك، ولا تتنفس في آخر ٥ متر.', 'Last 25: drive the kick, hold technique and avoid breathing in the last 5 m.']
    ],
    [['ممنوع البقاء تحت الماء أكثر من ١٥ متر بعد البداية والدوران (حرة، ظهر، فراشة).', 'No more than 15 m underwater after start and turns (free, back, fly).']]),

  T('swimming_distance_even', 'swimming', 'game_plan', 'intermediate',
    ['المسافات الطويلة (٤٠٠-١٥٠٠ م): إيقاع ثابت', 'Distance events (400-1500 m): even pacing'],
    ['في المسافات الطويلة، يكون التقسيم الثابت أو النصف الثاني الأسرع قليلًا هو الأكفأ، مع عدّ اللفات ومتابعة الأزمنة.', 'In distance events even or slightly negative splits are most efficient, with lap counting and split tracking.'],
    ['سباقات ٤٠٠ و٨٠٠ و١٥٠٠ متر.', '400, 800 and 1500 m races.'],
    [
      ['احسب زمن الـ١٠٠ متر المستهدف من الهدف النهائي.', 'Calculate target 100 m splits from the goal time.'],
      ['أول ١٠٠: لا تتجاوز الهدف بأكثر من ١-٢ ثانية (بداية الغطس تمنحك ميزة طبيعية).', 'First 100: no more than 1-2 s under target (the dive gives a natural advantage).'],
      ['في المنتصف: ثبّت الإيقاع والتنفس، وابقَ مركزًا في الدورانات.', 'Middle: lock in rhythm and breathing; stay sharp on turns.'],
      ['آخر ٢٠٠ (أو ١٠٠ في الـ٤٠٠): زِد ضربات الرجلين والسرعة تدريجيًا.', 'Last 200 (or 100 in the 400): build kick and speed progressively.'],
      ['استخدم عداد اللفات (اللوحة) في الـ٨٠٠ والـ١٥٠٠.', 'Use the lap counter board in the 800 and 1500.']
    ]),

  T('swimming_open_water', 'swimming', 'game_plan', 'advanced',
    ['خطة سباق المياه المفتوحة', 'Open-water race plan'],
    ['سباق في بحر أو بحيرة: التمركز في البداية، والدرافت خلف السباحين، والملاحة (السايتينج) نحو العوامات أهم من السرعة الصافية.', 'Racing in sea or lake: start positioning, drafting and sighting the buoys matter as much as raw speed.'],
    ['سباقات المياه المفتوحة وسباحة الترايثلون.', 'Open-water races and triathlon swims.'],
    [
      ['اختر مكان البداية حسب مستواك وأقصر خط إلى العوامة الأولى.', 'Choose a start spot suited to your level and the shortest line to the first buoy.'],
      ['أول ٢٠٠ متر أسرع قليلًا لكي تخرج من الزحام.', 'Swim the first 200 m slightly harder to clear the crowd.'],
      ['ادخل خلف قدمَي سباح أسرع منك قليلًا أو بجانب وسطه (درافت).', 'Draft behind or at the hip of a slightly faster swimmer.'],
      ['ارفع عينيك إلى الأمام كل ٦-١٠ ضربات لمتابعة العوامة (سايتينج).', 'Sight forward every 6-10 strokes to stay on line.'],
      ['عند العوامات: دوران قريب، وحافظ على الإيقاع.', 'At buoys: turn tight and keep rhythm.']
    ])
);

/* ───────────── خطط السباقات: تجديف ───────────── */
ALL.push(
  T('rowing_2000m_race_plan', 'rowing', 'game_plan', 'intermediate',
    ['خطة سباق ٢٠٠٠ متر تجديف', '2000 m rowing race plan'],
    ['تقسيم السباق: بداية بمعدل ضربات عالٍ، ثم استقرار على إيقاع السباق، ومنتصف سباق فيه «تحركات» محسوبة، وسبرنت في آخر ٥٠٠-٢٥٠ متر.', 'Race structure: a high-rate start, settling to race rhythm, planned moves through the middle, and a sprint over the last 500-250 m.'],
    ['سباقات القوارب على ٢٠٠٠ متر.', '2000 m boat races.'],
    [
      ['البداية: سلسلة ضربات قصيرة (مثلًا ¾ – ½ – ¾ – كاملة) وبعدها ١٠-٢٠ ضربة بمعدل عالٍ (حوالي ٤٠-٤٨ ضربة/دقيقة حسب القارب).', 'Start: a short sequence (e.g. 3/4, 1/2, 3/4, full) then 10-20 high-rate strokes (about 40-48 spm depending on boat).'],
      ['الاستقرار (Stride) عند حوالي ٢٥٠-٥٠٠ متر: انزل إلى معدل السباق (حوالي ٣٢-٣٨ للقوارب المتقدمة) مع الحفاظ على الطول والقوة.', 'Stride at about 250-500 m: drop to race rate (about 32-38 for trained crews) while holding length and power.'],
      ['من ٥٠٠ إلى ١٥٠٠ متر: إيقاع ثابت، و«باور ١٠» (١٠ ضربات قوية) في نقاط متفق عليها.', '500-1500 m: steady rhythm with agreed "power 10s" at set points.'],
      ['من ١٥٠٠ متر: ابدأ بزيادة المعدل تدريجيًا كل ٢٥٠ متر.', 'From 1500 m: lift the rate progressively every 250 m.'],
      ['آخر ٢٥٠ متر: سبرنت بأعلى معدل تستطيع أن تحافظ فيه على التكنيك.', 'Last 250 m: sprint at the highest rate you can hold with good technique.']
    ],
    [['يدير الكوكس التحركات بنداءات واضحة ومتفق عليها.', 'The cox runs the moves with clear, rehearsed calls.']]),

  T('rowing_erg_2k_pacing', 'rowing', 'game_plan', 'beginner',
    ['توزيع الجهد في اختبار ٢٠٠٠ متر أرجوميتر', 'Ergometer 2k test pacing'],
    ['أشهر اختبار في التجديف: بداية أسرع قليلًا فقط، ثم المنتصف على السبليت المستهدف، ثم سبرنت في النهاية — أهم شيء ألا تنطلق بسرعة زائدة.', 'Rowing’s benchmark test: only a slightly faster start, target split through the middle, then a sprint — above all, do not go out too hard.'],
    ['اختبارات الأرجوميتر والسباقات الداخلية.', 'Erg tests and indoor races.'],
    [
      ['حدد سبليت الـ٥٠٠ متر المستهدف من آخر اختبار أو من تمارين ٥٠٠م/١٠٠٠م.', 'Set a target 500 m split from your last test or from 500/1000 m work.'],
      ['أول ٢٠-٣٠ ضربة: أسرع، وبعدها انزل إلى السبليت المستهدف أو أسرع منه بـ١-٢ ثانية كحد أقصى في أول ٥٠٠.', 'First 20-30 strokes fast, then settle at target or at most 1-2 s/500 m quicker for the first 500.'],
      ['من ٥٠٠ إلى ١٥٠٠ متر: ثبّت السبليت ومعدل ضربات حوالي ٢٨-٣٢.', '500-1500 m: hold the split at around 28-32 spm.'],
      ['آخر ٥٠٠: زِد المعدل تدريجيًا، وآخر ٢٥٠ سبرنت كامل.', 'Last 500: raise rate progressively and sprint flat out for the last 250.'],
      ['الدامبر حوالي ١١٠-١٣٠ (Drag factor) حسب المستوى.', 'Use a drag factor of about 110-130 depending on level.']
    ],
    [['ثانيتان زائدتان في أول ٥٠٠ تكلفانك أكثر في آخر ٥٠٠.', 'Two seconds too fast in the first 500 cost more in the last 500.']]),

  T('rowing_headrace_plan', 'rowing', 'game_plan', 'intermediate',
    ['خطة السباقات الطويلة (Head race)', 'Head race plan'],
    ['سباق ضد الساعة لمسافات أطول (٤-٦ كم أو أكثر)، تبدأ فيه القوارب واحدًا خلف الآخر، والإيقاع الثابت وخط السير الأقصر أهم من البداية القوية.', 'A longer time trial (4-6 km or more) with staggered starts, where steady rhythm and the shortest line matter more than a big start.'],
    ['سباقات الخريف والشتاء الطويلة.', 'Autumn and winter head races.'],
    [
      ['ادخل خط البداية وأنت تجدف بسرعة جيدة (البداية متحركة).', 'Cross the start line already at good speed (rolling start).'],
      ['ثبّت معدلًا أقل من معدل سباق الـ٢٠٠٠ بـ٢-٤ ضربات.', 'Hold a rate 2-4 strokes below 2000 m race rate.'],
      ['يأخذ الكوكس أقصر خط في المنحنيات ويستخدم التيار.', 'The cox steers the shortest line through bends and uses the stream.'],
      ['إذا كنت تلحق بقارب أمامك: باور ١٠ لكي تتجاوزه بسرعة.', 'When overtaking: a power 10 to pass quickly.'],
      ['آخر ٥٠٠ متر: زِد السرعة للسبرنت.', 'Last 500 m: build to a sprint.']
    ])
);

/* ───────────── خطط السباقات: هايروكس ───────────── */
ALL.push(
  T('hyrox_run_station_pacing', 'hyrox', 'game_plan', 'intermediate',
    ['توزيع الجهد بين الجري والمحطات في هايروكس', 'HYROX run and station pacing'],
    ['السباق ٨ × (١ كم جري + محطة). يمثل الجري حوالي نصف الزمن، لذا فالجري الثابت المحكوم مع محطات بدون توقفات طويلة هو مفتاح الزمن الجيد.', 'The race is 8 x (1 km run + station). Running is roughly half the total time, so controlled, consistent running plus stations without long pauses is the key to a good time.'],
    ['أي سباق هايروكس فردي.', 'Any individual HYROX race.'],
    [
      ['اعرف الترتيب: سكي إرج ١٠٠٠ م، دفع زلاجة ٥٠ م، سحب زلاجة ٥٠ م، بيربي برود جمب ٨٠ م، تجديف ١٠٠٠ م، فارمرز كاري ٢٠٠ م، لانجز بكيس رمل ١٠٠ م، وول بول ١٠٠ عدة.', 'Know the order: SkiErg 1000 m, sled push 50 m, sled pull 50 m, burpee broad jumps 80 m, row 1000 m, farmers carry 200 m, sandbag lunges 100 m, wall balls 100 reps.'],
      ['أول ٢ كم جري: أبطأ من الهدف قليلًا — الأدرينالين يخدعك.', 'First two runs: slightly slower than target — adrenaline deceives.'],
      ['حافظ على كل كيلومتر جري في نطاق ضيق (فارق ١٥-٢٠ ثانية كحد أقصى بين أسرع كيلومتر وأبطئه).', 'Keep every run in a narrow band (no more than about 15-20 s between fastest and slowest).'],
      ['في المحطات الثقيلة (الزلاجات واللانجز): إيقاع ثابت وتوقفات قصيرة مخططة بدلًا من الانهيار.', 'On heavy stations (sleds, lunges): steady rhythm and short planned breaks rather than blowing up.'],
      ['بعد كل محطة: أول ٢٠٠ متر جري خفيف حتى يعود النبض، وبعدها عُد إلى سرعة الهدف.', 'After each station: ease the first 200 m of the run until heart rate settles, then return to target pace.']
    ],
    [['الوول بول في النهاية: قسّمه مبكرًا (مثلًا مجموعات ١٥-٢٠) قبل أن تتعب.', 'Split the final wall balls early (e.g. sets of 15-20) before failure forces it.'], ['تمرّن على «الجري المرهق» بعد المحطات، لا على الجري وحده فقط.', 'Train compromised running after stations, not just fresh running.']]),

  T('hyrox_roxzone_efficiency', 'hyrox', 'transition', 'beginner',
    ['كفاءة منطقة الروكس زون (التحولات)', 'Roxzone transition efficiency'],
    ['الروكس زون هي المنطقة بين مسار الجري والمحطات، والوقت فيها يُحتسب — المشي أو الوقوف الطويل فيها يضيّع دقائق على مدار السباق.', 'The Roxzone links the running track and the stations and its time counts — walking or standing there costs minutes over the race.'],
    ['كل سباقات هايروكس.', 'Every HYROX race.'],
    [
      ['اعرف خريطة المكان قبل السباق: مداخل ومخارج كل محطة ومكان عدّ اللفات.', 'Learn the venue layout: entries, exits and the lap-count point.'],
      ['اجرِ جريًا خفيفًا داخل الروكس زون بدلًا من المشي.', 'Jog through the Roxzone rather than walk.'],
      ['اشرب أو خذ جل في الروكس زون وأنت تمشي، لا وأنت واقف.', 'Drink or take a gel on the move in the Roxzone, not standing still.'],
      ['تأكد أنك أكملت عدد اللفات الصحيح لكل كيلومتر (حسب تصميم المسار).', 'Make sure you complete the correct number of laps per kilometre (per course design).'],
      ['جهّز نفسك ذهنيًا للمحطة القادمة قبل أن تصل إليها.', 'Mentally prepare the next station before you arrive.']
    ]),

  T('hyrox_doubles_strategy', 'hyrox', 'system', 'intermediate',
    ['استراتيجية الدوبلز في هايروكس', 'HYROX doubles strategy'],
    ['في الدوبلز يجري الاثنان كل الـ٨ كيلومترات معًا، ويُقسم العمل في المحطات بينهما بأي طريقة، فالتقسيم الذكي حسب نقاط القوة هو الذي يصنع الفرق.', 'In doubles both partners run all 8 km together and split station work any way they like, so smart division by strengths makes the difference.'],
    ['فرق الدوبلز.', 'Doubles teams.'],
    [
      ['قبل السباق: حددوا من الأقوى في الزلاجات ومن الأقوى في الكارديو (سكي/تجديف).', 'Before the race: decide who is stronger on sleds and who on cardio (ski/row).'],
      ['في محطات الكارديو: تبديل كل ٢٥٠ متر أو كل دقيقة تقريبًا.', 'On cardio stations: swap about every 250 m or every minute.'],
      ['في الوول بول واللانجز: مجموعات قصيرة بالتناوب (مثلًا ١٠ و١٠).', 'On wall balls and lunges: short alternating sets (e.g. 10 and 10).'],
      ['الجري بإيقاع الأبطأ بين الاثنين.', 'Run at the slower partner’s pace.'],
      ['تحدثوا باستمرار عن التعب والتبديل.', 'Communicate constantly about fatigue and swaps.']
    ],
    [['التبديل السريع النظيف يوفر وقتًا أكثر من المجهود الزائد.', 'Fast clean swaps save more time than extra effort.']])
);

/* ───────────── خطط السباقات: كروس فيت ───────────── */
ALL.push(
  T('crossfit_short_for_time', 'crossfit', 'game_plan', 'intermediate',
    ['تمرين قصير «على الوقت» (مثل فران)', 'Short "for time" workout (Fran-style)'],
    ['في التمارين القصيرة (أقل من ٥-٧ دقائق) مثل ٢١-١٥-٩، يمنع التقسيم المخطط من البداية الوصول إلى الفشل العضلي الذي يجعلك تستريح فترات أطول.', 'In short workouts (under about 5-7 min) such as 21-15-9, planning breaks from the start avoids muscular failure that forces long rests.'],
    ['تمارين قصيرة عالية الشدة.', 'Short, high-intensity workouts.'],
    [
      ['اعرف أقصى عدد تستطيع أداءه من كل حركة وأنت مرتاح.', 'Know your fresh max reps for each movement.'],
      ['قسّم قبل أن تبدأ: مثلًا ٢١ = ١١ + ١٠ أو ٨ + ٧ + ٦ حسب مستواك.', 'Plan splits beforehand: e.g. 21 as 11 + 10 or 8 + 7 + 6, by level.'],
      ['اجعل الراحة بين المجموعات قصيرة جدًا (٣-٥ أنفاس).', 'Keep rests between sets very short (3-5 breaths).'],
      ['يكون الانتقال بين الحركات سريعًا.', 'Make transitions between movements quick.'],
      ['الجولة الأخيرة (٩): حاول أن تنهيها دون توقف.', 'The final round (9s): aim to go unbroken.']
    ],
    [['التوقف قبل الفشل بعدّتين أسرع من الوصول إلى الفشل.', 'Stopping two reps short of failure is faster than hitting failure.']]),

  T('crossfit_amrap_pacing', 'crossfit', 'game_plan', 'intermediate',
    ['توزيع الجهد في الـAMRAP', 'AMRAP pacing'],
    ['في الـAMRAP (أكبر عدد من الجولات في وقت محدد) الهدف إيقاع ثابت تستطيع الحفاظ عليه، وأن تكون أزمنة الجولات متقاربة.', 'In an AMRAP (as many rounds as possible in a set time) the goal is a sustainable, even pace with consistent round times.'],
    ['تمارين AMRAP من ١٠ دقائق فأكثر.', 'AMRAPs of 10 minutes or longer.'],
    [
      ['أدِّ الجولة الأولى بحوالي ٨٠٪ من أقصى سرعة وسجّل زمنها.', 'Do round one at about 80% effort and note its time.'],
      ['حاول أن تكون كل الجولات في حدود ±١٠ ثوانٍ من الجولة الأولى.', 'Keep every round within about ±10 s of round one.'],
      ['قسّم الحركات الصعبة من البداية بدلًا من انتظار التعب.', 'Break hard movements from the start instead of waiting for fatigue.'],
      ['آخر ٢-٣ دقائق: زِد السرعة وأنجز كل ما تستطيع من عدّات.', 'Final 2-3 min: increase pace and bank every rep you can.']
    ]),

  T('crossfit_long_chipper', 'crossfit', 'game_plan', 'advanced',
    ['التمرين الطويل (التشيبر)', 'Long chipper workout'],
    ['تمارين طويلة (٢٠ دقيقة فأكثر) فيها حركات كثيرة بعدّات عالية: إدارة النبض والتنفس أهم من السرعة في البداية.', 'Long workouts (20 min or more) with many high-rep movements: managing heart rate and breathing matters more than early speed.'],
    ['تمارين مثل «مورف» والتشيبرز الطويلة.', 'Workouts such as "Murph" and long chippers.'],
    [
      ['ابدأ بجهد حوالي ٧٠-٧٥٪ — إذا كنت تلهث بقوة في أول ٥ دقائق فأنت أسرع من اللازم.', 'Start at about 70-75% effort — if you are gasping in the first 5 min you are too fast.'],
      ['قسّم حركات الجمباز (العقلة، الضغط) إلى مجموعات صغيرة ثابتة من البداية.', 'Break gymnastics (pull-ups, push-ups) into small fixed sets from the start.'],
      ['استخدم الحركات السهلة (جري، تجديف) كفترات استشفاء نشط.', 'Use easier pieces (run, row) as active recovery.'],
      ['اشرب الماء إذا كان التمرين أطول من ٣٠ دقيقة.', 'Hydrate if the workout exceeds 30 min.'],
      ['آخر ٢٠٪ من التمرين: زِد الإيقاع.', 'Final 20% of the workout: lift the pace.']
    ]),

  T('crossfit_emom_strategy', 'crossfit', 'game_plan', 'beginner',
    ['استراتيجية الـEMOM', 'EMOM strategy'],
    ['في الـEMOM (كل دقيقة على رأس الدقيقة) تؤدي عددًا محددًا من العدّات وتستريح باقي الدقيقة، فالمهم أن تختار عددًا يتيح لك راحة كافية حتى نهاية التمرين.', 'In an EMOM (every minute on the minute) you complete set reps and rest the remainder, so choose reps that still leave enough rest at the end.'],
    ['تمارين التكنيك والقوة والكارديو بنظام EMOM.', 'Skill, strength and conditioning EMOMs.'],
    [
      ['اختر عدد عدّات تنهيه في حوالي ٣٠-٤٠ ثانية في الدقيقة الأولى.', 'Choose reps you can finish in about 30-40 s in the first minute.'],
      ['اجعل الراحة ١٥-٢٠ ثانية على الأقل في كل دقيقة.', 'Keep at least 15-20 s rest in each minute.'],
      ['إذا قلّت الراحة عن ١٠ ثوانٍ: قلّل العدّات بعدّة أو اثنتين.', 'If rest drops below 10 s, cut one or two reps.'],
      ['ركّز على جودة الحركة في كل عدّة.', 'Focus on movement quality on every rep.']
    ])
);

export const SPORT_TACTICS_B = ALL;
