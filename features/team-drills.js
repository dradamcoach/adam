/*
 * حصص الفرق الجماعية ودريلاتها على لوحة الملعب.
 * الإحداثيات من 0 إلى 1 على رسم الملعب (فريقك يهاجم إلى أعلى).
 * لإضافة رياضة: أضف دريلاتها في TEAM_DRILLS وحصتها في TEAM_SESSIONS.
 */
const a = (x, y, n) => ({ t: 'a', x: x, y: y, n: n });
const b = (x, y, n) => ({ t: 'b', x: x, y: y, n: n });
const cone = (x, y) => ({ t: 'cone', x: x, y: y });
const ball = (x, y) => ({ t: 'ball', x: x, y: y });
const gk = (x, y) => ({ t: 'gk', x: x, y: y, n: 1 });
const g = (t, x, y) => ({ t: t, x: x, y: y });
const run = (x1, y1, x2, y2) => ({ k: 'arrow', x1: x1, y1: y1, x2: x2, y2: y2, dash: false });
const pass = (x1, y1, x2, y2) => ({ k: 'arrow', x1: x1, y1: y1, x2: x2, y2: y2, dash: true });
const d = (court, cat, ar, en, howAr, howEn, items, arrows) => ({ court: court, cat: cat, ar: ar, en: en, how: { ar: howAr, en: howEn }, items: items, arrows: arrows });

export const DRILL_CATS = [['warm', 'إحماء', 'Warm-up'], ['tech', 'مهاري', 'Technical'], ['tac', 'خططي', 'Tactical'], ['fit', 'لياقة', 'Fitness'], ['gk', 'حراس المرمى', 'Goalkeeper']];

export const TEAM_DRILLS = {
  fb_rondo: d('football', 'tac', 'روندو 4 ضد 2', '4 v 2 rondo',
    'أربعة لاعبين على أضلاع المربع يحتفظون بالكرة بلمستين، ولاعبان يضغطان. من يفقد الكرة يبدّل.', 'Four players on the sides keep the ball in two touches while two press. Whoever loses it swaps in.',
    [cone(.3, .35), cone(.7, .35), cone(.3, .65), cone(.7, .65), a(.5, .35, 1), a(.7, .5, 2), a(.5, .65, 3), a(.3, .5, 4), b(.45, .48, 1), b(.56, .54, 2), ball(.53, .37)], [pass(.5, .37, .68, .49), pass(.68, .52, .52, .63)]),
  fb_third: d('football', 'tac', 'تمرير ثم انطلاق الرجل الثالث', 'Third-man passing',
    'اللاعب 1 يمرر إلى 2، فيعيدها لمسة واحدة إلى 3 المنطلق. بدّلوا المراكز بعد كل تكرار.', 'Player 1 passes to 2, who lays it first time to 3 on the run. Rotate after each repetition.',
    [a(.3, .75, 1), a(.5, .52, 2), a(.72, .68, 3), cone(.3, .8), cone(.72, .73), cone(.65, .3), ball(.33, .72)], [pass(.31, .73, .49, .54), pass(.52, .51, .66, .36), run(.72, .66, .65, .34)]),
  fb_finish: d('football', 'tech', 'جري بالكرة بين الأقماع ثم تسديد', 'Cone dribble and finish',
    'يمر اللاعب بين الأقماع ثم يسدد قبل حدود المنطقة. غيّروا القدم في كل محاولة.', 'Weave through the cones and shoot before the box. Alternate feet each attempt.',
    [a(.5, .8, 1), a(.62, .84, 2), cone(.45, .66), cone(.55, .56), cone(.45, .46), cone(.55, .36), gk(.5, .07), ball(.5, .77)], [run(.5, .77, .47, .34), pass(.47, .32, .5, .1)]),
  fs_rondo: d('futsal', 'tac', 'روندو 3 ضد 1', '3 v 1 rondo',
    'ثلاثة يتحركون لفتح زاويتي تمرير دائمًا، والمدافع يضغط. بدّلوا كل دقيقة.', 'Three players always offer two passing angles while one defends. Swap every minute.',
    [cone(.3, .38), cone(.7, .38), cone(.3, .62), cone(.7, .62), a(.3, .4, 1), a(.7, .4, 2), a(.5, .62, 3), b(.5, .47, 1), ball(.34, .4)], [pass(.34, .39, .66, .39), pass(.69, .43, .53, .6)]),
  fs_paradinha: d('futsal', 'tac', 'تمرير وانطلاق على الخط', 'Pass and go down the line',
    'يمرر 1 إلى الجناح وينطلق خلف المدافع ليستلم الكرة من جديد.', 'Player 1 passes to the winger and runs behind the defender to receive again.',
    [a(.5, .72, 1), a(.14, .5, 2), a(.86, .5, 3), a(.5, .28, 4), b(.5, .6, 1), ball(.5, .69), gk(.5, .05)], [pass(.47, .7, .17, .52), run(.53, .71, .66, .36), pass(.18, .48, .63, .34)]),
  fs_2v1: d('futsal', 'tac', 'إنهاء الهجمة 2 ضد 1', '2 v 1 finishing',
    'حامل الكرة يتقدم حتى يخرج إليه المدافع، ثم يمرر إلى زميله للتسديد.', 'The ball carrier drives until the defender commits, then passes for the teammate to shoot.',
    [a(.35, .62, 1), a(.68, .62, 2), b(.5, .32, 1), gk(.5, .05), ball(.35, .58)], [run(.35, .59, .42, .36), pass(.44, .35, .66, .2), run(.68, .59, .68, .22)]),
  bk_weave: d('basketball', 'tech', 'الجديلة بثلاثة لاعبين', 'Three-man weave',
    'مرر ثم اجرِ خلف من استلم، دون تنطيط، حتى التصويب أسفل السلة.', 'Pass and run behind the receiver, no dribble, ending with a lay-up.',
    [a(.5, .85, 1), a(.18, .82, 2), a(.82, .82, 3), ball(.5, .81)], [pass(.47, .83, .22, .72), run(.5, .82, .2, .6), pass(.24, .7, .72, .55), run(.82, .79, .55, .3)]),
  bk_zigzag: d('basketball', 'tech', 'تنطيط متعرج بتغيير اليد', 'Zig-zag change-of-hand dribble',
    'نطّط من قمع إلى قمع وغيّر اليد عند كل قمع ورأسك مرفوع.', 'Dribble cone to cone, switching hands at each one, head up.',
    [a(.2, .9, 1), cone(.35, .74), cone(.2, .58), cone(.35, .42), cone(.2, .26), ball(.23, .88)], [run(.21, .87, .34, .75), run(.34, .72, .22, .59), run(.22, .56, .34, .43), run(.34, .4, .22, .27)]),
  bk_pnr: d('basketball', 'tac', 'بيك آند رول 2 ضد 2', '2 v 2 pick and roll',
    'يحجز 5 للاعب 1 ثم يدور نحو السلة، ويختار 1 بين التصويب والتمرير.', 'Player 5 screens for 1 then rolls; 1 chooses to shoot or pass.',
    [a(.5, .68, 1), a(.68, .42, 5), b(.5, .6, 1), b(.66, .34, 2), ball(.5, .72)], [run(.66, .44, .58, .6), run(.5, .66, .72, .5), run(.57, .58, .52, .2), pass(.7, .48, .54, .24)]),
  vb_receive: d('volleyball', 'tech', 'استقبال الإرسال إلى المُعد', 'Serve receive to setter',
    'المنافس يرسل، وثلاثة مستقبلين يوجهون الكرة إلى المُعد قرب الشبكة.', 'The opponent serves and three passers send the ball to the setter near the net.',
    [b(.5, .06, 1), a(.25, .78, 1), a(.5, .83, 2), a(.75, .78, 3), a(.62, .55, 4), ball(.5, .1)], [pass(.5, .12, .5, .8), pass(.49, .8, .61, .57)]),
  vb_attack: d('volleyball', 'tac', 'إعداد ثم هجوم من الأطراف', 'Set and wing attack',
    'المُعد يوزع على الطرف، والمهاجم يقترب بثلاث خطوات ويضرب.', 'The setter feeds the wing; the hitter uses a three-step approach and attacks.',
    [a(.62, .55, 1), a(.14, .7, 2), a(.86, .7, 3), cone(.18, .25), cone(.82, .25), ball(.62, .6)], [pass(.6, .55, .18, .55), run(.14, .68, .18, .56), pass(.18, .52, .8, .25)]),
  vb_block: d('volleyball', 'tech', 'تحرك حائط الصد', 'Blocking footwork',
    'تحرك جانبي على الشبكة وقف أمام الضارب ثم اقفز بذراعين ممدودتين.', 'Shuffle along the net, set in front of the hitter and jump with arms extended.',
    [a(.5, .55, 1), a(.62, .55, 2), b(.15, .42, 1), b(.85, .42, 2), cone(.18, .55), cone(.82, .55)], [run(.47, .55, .22, .55), run(.65, .55, .79, .55)]),
  hb_pairs: d('handball', 'tech', 'تمرير ثنائي أثناء الجري', 'Passing in pairs on the run',
    'لاعبان يتبادلان الكرة بطول الملعب بثلاث خطوات على الأكثر.', 'Two players exchange passes up the court, three steps at most.',
    [a(.3, .85, 1), a(.7, .85, 2), ball(.33, .83)], [pass(.33, .82, .68, .7), pass(.67, .68, .33, .55), pass(.33, .52, .68, .4), run(.3, .82, .3, .3), run(.7, .82, .7, .3)]),
  hb_cross: d('handball', 'tac', 'تقاطع الخلفيين أمام دفاع 6-0', 'Back-court crossing against a 6-0',
    'الخلفي الأيسر يخترق نحو الوسط، ويتقاطع معه الأوسط ليصوب من الفراغ.', 'The left back drives inside and the centre crosses behind to shoot through the gap.',
    [a(.2, .5, 1), a(.5, .55, 2), a(.8, .5, 3), b(.14, .2, 1), b(.29, .26, 2), b(.43, .3, 3), b(.57, .3, 4), b(.71, .26, 5), b(.86, .2, 6), gk(.5, .05), ball(.2, .47)], [run(.22, .48, .45, .4), run(.48, .55, .28, .44), pass(.44, .41, .3, .43)]),
  hb_break: d('handball', 'tac', 'هجمة مرتدة سريعة', 'Fast break 2 v 1',
    'الحارس يطلق الكرة للجناح المنطلق، ثم ينهي اللاعبان الهجمة أمام مدافع واحد.', 'The keeper releases to the sprinting winger and the pair finish against one defender.',
    [gk(.5, .95), a(.12, .7, 1), a(.7, .75, 2), b(.5, .3, 1), ball(.5, .91)], [run(.12, .67, .2, .3), pass(.47, .91, .17, .45), run(.7, .72, .65, .25), pass(.22, .29, .62, .24)]),
  fb_warm_run: d('football', 'warm', 'جري بين زوجين من الأقماع', 'Paired running through cones',
    'يجري لاعبان بين صفين من الأقماع: رفع الركبة، ثم فتح الورك، ثم تلامس الكتفين، ثم العودة بسرعة متوسطة.', 'Two players run between two cone lines: high knees, hip openers, shoulder contact, then return at moderate pace.',
    [cone(.3, .85), cone(.3, .65), cone(.3, .45), cone(.7, .85), cone(.7, .65), cone(.7, .45), a(.4, .9, 1), a(.6, .9, 2)], [run(.4, .87, .4, .42), run(.6, .87, .6, .42)]),
  fb_warm_keep: d('football', 'warm', 'استحواذ حر داخل مربع', 'Easy possession square',
    'تمرير باللمس الحر داخل المربع مع التحرك المستمر، وتزيد السرعة تدريجيًا.', 'Free-touch passing inside the square while moving, building speed gradually.',
    [cone(.25, .35), cone(.75, .35), cone(.25, .7), cone(.75, .7), a(.35, .42, 1), a(.65, .42, 2), a(.35, .62, 3), a(.65, .62, 4), ball(.39, .43)], [pass(.39, .43, .61, .42), pass(.64, .46, .39, .6)]),
  fb_ssg: d('football', 'tac', 'مباراة مصغرة 4 ضد 4 على مرميين صغيرين', '4 v 4 to two mini goals',
    'تحتسب النقطة بعد ثلاث تمريرات متتالية. عند فقد الكرة اضغط فورًا.', 'A goal counts after three passes in a row. Press at once when you lose it.',
    [g('goal', .5, .12), g('goal', .5, .88), a(.3, .7, 1), a(.7, .7, 2), a(.4, .55, 3), a(.6, .55, 4), b(.3, .3, 1), b(.7, .3, 2), b(.4, .45, 3), b(.6, .45, 4), ball(.44, .55)], [pass(.44, .55, .68, .68)]),
  fb_ladder: d('football', 'fit', 'سلم الرشاقة ثم انطلاقة', 'Agility ladder into a sprint',
    'قدمان في كل خانة بأقصى سرعة، ثم انطلاقة 10 أمتار. راحة كاملة بين المحاولات.', 'Two feet in every square at top speed, then a 10 m sprint. Full rest between reps.',
    [g('ladder', .3, .72), g('ladder', .7, .72), cone(.3, .35), cone(.7, .35), a(.3, .9, 1), a(.7, .9, 2)], [run(.3, .87, .3, .37), run(.7, .87, .7, .37)]),
  fb_rsa: d('football', 'fit', 'انطلاقات متكررة حول القوائم', 'Repeated sprints around poles',
    '6 انطلاقات متتالية مع 20 ثانية راحة بينها، وغيّر الاتجاه عند كل قائم.', '6 sprints with 20 seconds between them, changing direction at each pole.',
    [g('pole', .25, .8), g('pole', .75, .6), g('pole', .25, .4), g('pole', .75, .2), a(.18, .9, 1)], [run(.19, .88, .26, .81), run(.27, .79, .74, .61), run(.73, .59, .27, .41), run(.27, .39, .73, .21)]),
  fb_gk_hands: d('football', 'gk', 'إمساك الكرة من ثلاث زوايا', 'Handling from three angles',
    'يسدد ثلاثة لاعبين بالتتابع، والحارس يعدل وقفته أمام كل كرة قبل الإمساك.', 'Three servers shoot in turn; the keeper sets before each ball and catches.',
    [gk(.5, .9), a(.25, .65, 1), a(.5, .6, 2), a(.75, .65, 3), ball(.25, .61), ball(.5, .56), ball(.75, .61)], [pass(.26, .65, .45, .87), pass(.5, .62, .5, .85), pass(.74, .65, .55, .87)]),
  fb_gk_feet: d('football', 'gk', 'توزيع الكرة بالقدم إلى مرمى صغير', 'Distribution to mini goals',
    'يستلم الحارس تمريرة أرضية ويمررها بلمستين إلى المرمى الذي يحدده المدرب.', 'The keeper receives a ground pass and plays it in two touches to the goal the coach calls.',
    [gk(.5, .9), a(.5, .65, 1), g('goal', .15, .4), g('goal', .85, .4), ball(.5, .69)], [pass(.5, .68, .5, .86), pass(.47, .88, .18, .44), pass(.53, .88, .82, .44)]),
  fs_warm: d('futsal', 'warm', 'تنطيط وتمرير أثناء الجري', 'Move-and-pass warm-up',
    'أزواج تتحرك بعرض الملعب وتتبادل الكرة بباطن القدم ونعلها.', 'Pairs travel across the court exchanging the ball with the inside and sole.',
    [a(.2, .8, 1), a(.4, .8, 2), a(.6, .8, 3), a(.8, .8, 4), ball(.23, .78), ball(.63, .78)], [run(.2, .77, .2, .3), run(.4, .77, .4, .3), pass(.23, .72, .38, .6), pass(.63, .72, .78, .6)]),
  fs_fit: d('futsal', 'fit', 'تغيير اتجاه بين الحلقات والحواجز', 'Rings and hurdles change of direction',
    'قفزات سريعة في الحلقات ثم تخطي الحواجز ثم انطلاقة إلى القمع.', 'Quick hops through rings, over the hurdles, then sprint to the cone.',
    [g('ring', .4, .82), g('ring', .55, .76), g('ring', .4, .7), g('hurdle', .5, .56), g('hurdle', .5, .46), cone(.75, .25), a(.5, .92, 1)], [run(.5, .9, .5, .6), run(.5, .43, .73, .27)]),
  fs_gk: d('futsal', 'gk', 'خروج الحارس لغلق الزاوية', 'Keeper closes the angle',
    'يتقدم المهاجم من الجانب، ويخرج الحارس بخطوات قصيرة ثم يثبت بجسم عريض.', 'The attacker comes in from the side; the keeper advances in short steps and sets wide.',
    [gk(.5, .06), a(.2, .4, 1), a(.8, .4, 2), ball(.22, .37)], [run(.5, .09, .38, .2), run(.21, .37, .34, .22), pass(.34, .24, .76, .26)]),
  fs_gk_throw: d('futsal', 'gk', 'رمية الحارس السريعة', 'Quick keeper throw',
    'بعد الإمساك يرمي الحارس إلى الجناح المنطلق قبل رجوع الدفاع.', 'After the catch the keeper throws to the breaking winger before the defence recovers.',
    [gk(.5, .95), a(.15, .65, 1), a(.85, .65, 2), ball(.5, .9)], [run(.15, .62, .2, .25), run(.85, .62, .8, .25), pass(.47, .91, .2, .4)]),
  bk_warm: d('basketball', 'warm', 'خطوط التصويبة السلمية', 'Lay-up lines',
    'صفان: الأول يصوب والثاني يلتقط المرتدة، ثم يتبادلان. ابدأ ببطء.', 'Two lines: one shoots, one rebounds, then swap. Start slowly.',
    [a(.8, .7, 1), a(.8, .8, 2), a(.2, .7, 3), a(.2, .8, 4), ball(.77, .68)], [run(.78, .67, .55, .2), run(.22, .67, .45, .18), pass(.45, .2, .72, .68)]),
  bk_slide: d('basketball', 'fit', 'تحرك دفاعي متعرج', 'Defensive slides',
    'تحرك جانبي منخفض من قمع إلى قمع دون تقاطع القدمين.', 'Low lateral slides cone to cone without crossing the feet.',
    [cone(.2, .85), cone(.8, .7), cone(.2, .55), cone(.8, .4), cone(.2, .25), a(.14, .9, 1)], [run(.2, .85, .8, .7), run(.8, .7, .2, .55), run(.2, .55, .8, .4), run(.8, .4, .2, .25)]),
  bk_shoot: d('basketball', 'tech', 'تصويب من خمس نقاط', 'Five-spot shooting',
    'خمس تصويبات من كل علامة، ثم انتقل إلى التالية. سجّل عدد المحقق.', 'Five shots from each marker, then move on. Record the makes.',
    [g('mark', .1, .2), g('mark', .22, .48), g('mark', .5, .58), g('mark', .78, .48), g('mark', .9, .2), a(.1, .25, 1), a(.5, .35, 2), ball(.13, .25)], [run(.11, .24, .2, .45), pass(.48, .33, .25, .46)]),
  bk_3v2: d('basketball', 'tac', 'هجوم 3 ضد 2', '3 v 2 attack',
    'مدافعان واحد خلف الآخر. وسّع المهاجمين ومرر للخالي.', 'Two defenders in tandem. Spread the attack and hit the open player.',
    [a(.5, .8, 1), a(.12, .65, 2), a(.88, .65, 3), b(.5, .42, 1), b(.5, .24, 2), ball(.5, .76)], [run(.5, .77, .5, .55), pass(.54, .55, .85, .45), run(.87, .62, .8, .3)]),
  vb_warm: d('volleyball', 'warm', 'تبادل الكرة في أزواج فوق الشبكة', 'Pairs rallying over the net',
    'رمي ثم تمرير علوي ثم تمرير سفلي، مع تحرك خفيف بين الكرات.', 'Toss, then overhead pass, then forearm pass, with light footwork between balls.',
    [a(.25, .65, 1), a(.5, .65, 2), a(.75, .65, 3), b(.25, .35, 1), b(.5, .35, 2), b(.75, .35, 3), ball(.25, .6)], [pass(.25, .62, .25, .39), pass(.5, .39, .5, .62), pass(.75, .62, .75, .39)]),
  vb_serve: d('volleyball', 'tech', 'إرسال إلى مناطق محددة', 'Target serving',
    'أرسل نحو العلامات بالترتيب. تحتسب الكرة إذا سقطت قرب العلامة.', 'Serve at the markers in order. It counts when the ball lands near the marker.',
    [a(.3, .96, 1), a(.7, .96, 2), g('mark', .2, .1), g('mark', .5, .2), g('mark', .8, .1), ball(.32, .93)], [pass(.3, .93, .21, .14), pass(.7, .93, .78, .14)]),
  vb_fit: d('volleyball', 'fit', 'قفز على الصندوق ثم تحرك للصد', 'Box jump into block move',
    'قفزة على الصندوق، نزول هادئ، ثم تحرك جانبي وقفزة صد عند الشبكة.', 'Jump onto the box, step down softly, then shuffle and block at the net.',
    [g('box', .5, .75), g('hurdle', .35, .65), cone(.15, .55), cone(.85, .55), a(.5, .88, 1)], [run(.5, .85, .5, .78), run(.5, .72, .5, .56), run(.47, .56, .2, .56)]),
  vb_def: d('volleyball', 'tech', 'دفاع أرضي بعد الهجمة', 'Floor defence',
    'المدرب يهاجم من فوق الشبكة، والمدافعون ينخفضون ويرفعون الكرة إلى الوسط.', 'The coach attacks over the net; defenders stay low and dig to the middle.',
    [b(.5, .42, 1), a(.2, .75, 1), a(.5, .85, 2), a(.8, .75, 3), a(.55, .56, 4), ball(.5, .39)], [pass(.48, .44, .22, .72), pass(.22, .72, .54, .59)]),
  hb_warm: d('handball', 'warm', 'تمرير في دائرة مع الحركة', 'Moving passing circle',
    'اللاعبون يدورون حول الدائرة ويمررون ويستلمون، ثم تضاف كرة ثانية.', 'Players jog round the circle passing and catching, then a second ball is added.',
    [a(.5, .4, 1), a(.75, .55, 2), a(.65, .75, 3), a(.35, .75, 4), a(.25, .55, 5), ball(.53, .42)], [pass(.53, .42, .72, .7), run(.73, .53, .7, .7)]),
  hb_jumpshot: d('handball', 'tech', 'تصويبة بالوثب من الخلفيين', 'Back-court jump shot',
    'ثلاث خطوات ثم وثب وتصويب من فوق الدمية نحو زاوية المرمى.', 'Three steps, jump and shoot over the mannequin to a corner of the goal.',
    [gk(.5, .05), g('mann', .35, .33), g('mann', .65, .33), a(.3, .65, 1), a(.7, .65, 2), ball(.32, .62)], [run(.3, .62, .42, .4), pass(.42, .38, .42, .08)]),
  hb_fit: d('handball', 'fit', 'تخطي الحواجز ثم رمي الكرة الطبية', 'Hurdles into medicine ball throw',
    'قفز متتالٍ فوق الحواجز ثم رمي الكرة الطبية بيدين إلى الزميل.', 'Consecutive hurdle jumps, then a two-hand medicine ball throw to a partner.',
    [g('hurdle', .3, .75), g('hurdle', .3, .65), g('hurdle', .3, .55), g('med', .3, .42), a(.3, .88, 1), a(.7, .42, 2)], [run(.3, .85, .3, .46), pass(.34, .42, .66, .42)]),
  hb_gk: d('handball', 'gk', 'تحرك الحارس بين الزاويتين', 'Keeper corner-to-corner',
    'تصويب متتالٍ من الجناحين، والحارس ينتقل على قوس صغير ويغلق القائم القريب.', 'Alternate shots from the wings; the keeper moves on a small arc and closes the near post.',
    [gk(.5, .07), a(.08, .2, 1), a(.92, .2, 2), ball(.1, .17), ball(.9, .17)], [pass(.1, .19, .42, .05), run(.48, .08, .4, .07), run(.52, .08, .6, .07)]),
  hb_gk_react: d('handball', 'gk', 'رد فعل الحارس من سبعة أمتار', 'Seven-metre reactions',
    'رماة بالتتابع، والحارس يثبت في وقفته حتى تخرج الكرة من يد الرامي.', 'Throwers in turn; the keeper holds the stance until the ball leaves the hand.',
    [gk(.5, .06), a(.5, .27, 1), a(.4, .42, 2), a(.6, .42, 3), ball(.5, .24)], [pass(.49, .25, .43, .05)])
};

const it = (libId, en, sets, reps, repsAr, rest) => ({ libId: libId, en: en, sets: sets, reps: reps, repsAr: repsAr || reps.replace('/side', ' لكل جانب').replace(' m', ' م').replace('s', ' ث'), rest: rest });
const dr = (drill, sets, mins) => ({ drill: drill, sets: sets, reps: mins + ' min', repsAr: mins + ' دقائق' });
const session = (sport, ar, en, warmup, skills, fitness, prevention) => ({
  id: 'tpl_team_' + sport, sport: sport, group: 'team', phase: 'in', session: true,
  ar: ar + ' · حصة فريق متكاملة', en: en + ' · full team session',
  note: { ar: 'إحماء ثم دريلات ثم لياقة ثم وقاية، نحو 75 دقيقة. عدّل الحجم حسب عمر الفريق وموعد المباراة.', en: 'Warm-up, drills, fitness, then injury prevention, about 75 minutes. Adjust the volume to the age group and match day.' },
  sections: { warmup: warmup, skills: skills, fitness: fitness, prevention: prevention }
});
const hip = it('ad_walking_hip_opener', 'Walking Hip Opener', 1, '20 m');
const wgs = it('wg_worlds_greatest_stretch', "World's Greatest Stretch", 1, '5/side');
const carioca = it('ad_carioca', 'Carioca', 2, '20 m');
const ankle = it('ex_ankle_circles', 'Ankle Circles', 1, '10/side');
const nordic = it('ex_nordic_hamstring_curl', 'Nordic Hamstring Curl', 3, '5', null, '90s');
const balance = it('ad_single_leg_balance_progression', 'Single-Leg Balance Progression', 2, '30s');
const extRot = it('ad_side_lying_external_rotation', 'Side-Lying External Rotation', 2, '12', null, '45s');

export const TEAM_SESSIONS = [
  session('football', 'كرة القدم', 'Football', [hip, wgs, it('ad_a_skip', 'A-Skip', 2, '20 m')],
    [dr('fb_rondo', 3, 4), dr('fb_third', 3, 5), dr('fb_finish', 3, 6)],
    [it('dr_shuttle_run', 'Shuttle Run', 3, '6', null, '90s'), it('ad_shuffle_to_sprint', 'Shuffle-to-Sprint', 3, '4/side', null, '60s')],
    [nordic, it('ex_copenhagen_plank', 'Copenhagen Plank', 2, '20s/side', null, '45s'), balance]),
  session('futsal', 'كرة الصالات', 'Futsal', [carioca, ankle, wgs],
    [dr('fs_rondo', 3, 3), dr('fs_paradinha', 3, 5), dr('fs_2v1', 4, 4)],
    [it('dr_cone_5_10_5', '5-10-5 Pro Agility', 4, '2', null, '60s'), it('ad_reaction_start_sprint', 'Reaction Start Sprint', 3, '5', null, '60s')],
    [it('ad_banded_ankle_eversion', 'Banded Ankle Eversion', 2, '15/side'), it('ad_short_lever_copenhagen_plank', 'Short-Lever Copenhagen Plank', 2, '20s/side'), nordic]),
  session('basketball', 'كرة السلة', 'Basketball', [ankle, it('wg_banded_lateral_walk', 'Banded Lateral Walk', 2, '10/side'), wgs],
    [dr('bk_weave', 3, 4), dr('bk_zigzag', 3, 4), dr('bk_pnr', 4, 5)],
    [it('ad_180_degree_cut', '180-Degree Cut', 3, '4/side', null, '60s'), it('dr_jump_rope_intervals', 'Jump Rope Intervals', 4, '30s', null, '30s')],
    [it('ad_single_leg_lateral_hop_and_stick', 'Single-Leg Lateral Hop and Stick', 2, '6/side'), it('ad_spanish_squat', 'Spanish Squat', 3, '30s'), balance]),
  session('volleyball', 'الكرة الطائرة', 'Volleyball', [ankle, it('ad_band_no_money', 'Band No-Money', 2, '12'), wgs],
    [dr('vb_receive', 4, 5), dr('vb_attack', 4, 5), dr('vb_block', 3, 4)],
    [it('ad_countermovement_jump', 'Countermovement Jump', 4, '5', null, '90s'), it('ad_shuffle_to_sprint', 'Shuffle-to-Sprint', 3, '4/side', null, '60s')],
    [extRot, it('ad_serratus_wall_slide', 'Serratus Wall Slide', 2, '10'), it('ad_depth_drop', 'Depth Drop', 3, '5', null, '60s')]),
  session('handball', 'كرة اليد', 'Handball', [hip, it('ad_band_no_money', 'Band No-Money', 2, '12'), carioca],
    [dr('hb_pairs', 3, 4), dr('hb_cross', 4, 5), dr('hb_break', 4, 4)],
    [it('dr_sprint_accel', '20m Acceleration Sprints', 6, '20 m', null, '60s'), it('ad_45_degree_cut', '45-Degree Cut', 3, '4/side', null, '60s')],
    [extRot, it('wg_prone_y_raise', 'Prone Y Raise', 2, '10'), nordic, it('ad_single_leg_forward_hop_and_stick', 'Single-Leg Forward Hop and Stick', 2, '5/side')])
];
