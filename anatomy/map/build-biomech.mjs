// يولّد library/exercise-biomech.js: لكل تمرين نمط حركته (الميكانيكا الحيوية وعلم الحركة).
// التشغيل من جذر المستودع: node anatomy/map/build-biomech.mjs
import fs from 'fs';
const R = JSON.parse(fs.readFileSync('muscle-map/exercise-regions.json', 'utf8'));
const L = Array.isArray(R) ? R : (R.exercises || Object.values(R));

// كل نمط: [الاسم، حركة المفاصل، المستوى الحركي، السلسلة الحركية، نوع الانقباض]
const P = {
 stretch:['إطالة ومرونة','تطويل العضلة المستهدفة ببطء حتى الإحساس بشدّ خفيف دون ألم.','حسب اتجاه الإطالة.','—','إطالة ثابتة أو حركية دون مقاومة خارجية.'],
 cyclic:['حركة دورية (تحمّل)','تبادل ثني الورك والركبة والكاحل وبسطها بين الرجلين.','السهمي.','مغلقة في مرحلة الارتكاز، ومفتوحة في مرحلة التأرجح.','انقباضات متكررة مركزية ولامركزية بشدة منخفضة إلى متوسطة.'],
 plyo:['وثب (بليومترك)','ثني الورك والركبة والكاحل ثم بسطها الثلاثي بسرعة.','السهمي.','مغلقة عند الارتكاز.','دورة الإطالة والتقصير: انقباض لامركزي سريع ثم مركزي انفجاري، ويُستفاد من الطاقة المرنة في الأوتار.'],
 plyoLat:['وثب جانبي (بليومترك)','دفع جانبي بالورك والركبة والكاحل مع تبعيد الورك ثم امتصاص الهبوط.','الجبهي.','مغلقة عند الارتكاز.','دورة الإطالة والتقصير مع انقباض لامركزي في الهبوط.'],
 olympic:['رفعة أولمبية','بسط ثلاثي انفجاري للورك والركبة والكاحل، ثم سحب ورفع الكتفين واستقبال الثقل.','السهمي.','مغلقة.','مركزي انفجاري، ثم لامركزي سريع عند الاستقبال.'],
 hinge:['مفصلة الورك (Hinge)','بسط الورك هو الحركة الأساسية، مع ثبات العمود الفقري وثني بسيط للركبة.','السهمي.','مغلقة.','لامركزي في النزول ومركزي في الصعود، وانقباض ثابت لناصبة الفقار.'],
 backext:['بسط الجذع والورك','بسط الورك والعمود الفقري من وضع الانحناء.','السهمي.','الجسم يتحرك والرجلان مثبتتان.','مركزي في الصعود ولامركزي في النزول.'],
 nordic:['ثني الركبة اللامركزي','مقاومة بسط الركبة بالخلفية مع ثبات الورك.','السهمي.','الجسم يتحرك والكاحلان مثبتان.','لامركزي أساسًا، وهو من أفضل ما يحمي الخلفية من الإصابة.'],
 squat:['قرفصاء (Squat)','ثني الورك والركبة وثني الكاحل إلى الأعلى في النزول، ثم بسطها في الصعود.','السهمي.','مغلقة.','لامركزي في النزول ومركزي في الصعود.'],
 lunge:['طعن وحركات رجل واحدة','ثني الورك والركبة في الرجل الأمامية ثم بسطهما، مع تثبيت الحوض بالألوية الوسطى.','السهمي.','مغلقة.','لامركزي في النزول ومركزي في الصعود، مع انقباض ثابت لمثبتات الحوض.'],
 lunLat:['طعن جانبي','ثني الورك والركبة في جهة مع تقريب وتبعيد الورك.','الجبهي.','مغلقة.','لامركزي في النزول ومركزي في الدفع، مع إطالة المقربات في الجهة الممدودة.'],
 legpress:['ضغط الرجلين','بسط الورك والركبة ضد المقاومة.','السهمي.','مغلقة.','لامركزي عند ثني الركبتين ومركزي عند الدفع.'],
 legext:['بسط الركبة','بسط مفصل الركبة من الجلوس.','السهمي.','مفتوحة.','مركزي في المد ولامركزي في العودة.'],
 legcurl:['ثني الركبة','ثني مفصل الركبة ضد المقاومة.','السهمي.','مفتوحة.','مركزي في الثني ولامركزي في العودة.'],
 bridge:['بسط الورك (جسر)','بسط الورك من وضع الاستلقاء مع ثبات الجذع.','السهمي.','مغلقة.','مركزي في الرفع، وأقوى الانقباض في أعلى الحركة، ثم لامركزي في النزول.'],
 calf:['رفع العقب','ثني القدم إلى الأسفل في مفصل الكاحل.','السهمي.','مغلقة غالبًا.','مركزي في الصعود ولامركزي في النزول، والتوقف أسفل الحركة يقلل الاستفادة من ارتداد وتر أكيلس.'],
 tib:['رفع مقدمة القدم','ثني القدم إلى الأعلى في مفصل الكاحل.','السهمي.','مفتوحة.','مركزي في الرفع ولامركزي في النزول.'],
 abd:['تبعيد الورك','إبعاد الفخذ عن منتصف الجسم.','الجبهي.','مفتوحة غالبًا.','مركزي في الإبعاد ولامركزي في العودة.'],
 add:['تقريب الورك','تقريب الفخذ نحو منتصف الجسم.','الجبهي.','مفتوحة غالبًا.','مركزي في التقريب ولامركزي في العودة.'],
 hpush:['دفع أفقي','تقريب أفقي للكتف مع بسط المرفق.','الأفقي (المستعرض).','مفتوحة في البنش، ومغلقة في الضغط على الأرض.','لامركزي في النزول ومركزي في الدفع.'],
 pushup:['دفع أفقي (ضغط)','تقريب أفقي للكتف، وبسط المرفق، ومدّ لوحي الكتف للأمام.','الأفقي (المستعرض).','مغلقة.','لامركزي في النزول ومركزي في الدفع، مع انقباض ثابت لعضلات البطن.'],
 dip:['دفع إلى الأسفل (متوازي)','بسط الكتف وبسط المرفق، مع خفض لوح الكتف.','السهمي.','مغلقة.','لامركزي في النزول ومركزي في الصعود.'],
 vpush:['دفع رأسي','ثني الكتف وتبعيده مع بسط المرفق، وتدوير لوح الكتف إلى الأعلى.','السهمي والجبهي.','مفتوحة، ومغلقة في وقفة اليدين.','لامركزي في النزول ومركزي في الدفع، مع ثبات الجذع.'],
 fly:['تقريب أفقي (فلاي)','تقريب أفقي للكتف والمرفق شبه ثابت.','الأفقي (المستعرض).','مفتوحة.','لامركزي في الفتح ومركزي في الضم، والمقاومة أكبر في وضع الإطالة بالدمبل.'],
 pullover:['بسط الكتف (بول أوفر)','بسط الكتف من فوق الرأس إلى الأمام والمرفق شبه ثابت.','السهمي.','مفتوحة.','لامركزي عند النزول خلف الرأس ومركزي عند العودة.'],
 vpull:['سحب رأسي','تقريب الكتف وبسطه مع ثني المرفق، وخفض لوح الكتف.','الجبهي (القبضة الواسعة) والسهمي (القبضة الضيقة).','مغلقة في العقلة، ومفتوحة في السحب على الجهاز.','مركزي في السحب ولامركزي في العودة.'],
 hpull:['سحب أفقي (تجديف)','بسط الكتف وثني المرفق، مع تقريب لوحي الكتف.','السهمي والأفقي (المستعرض).','مفتوحة غالبًا.','مركزي في السحب ولامركزي في العودة.'],
 rear:['تبعيد أفقي للكتف','تبعيد أفقي للكتف مع تدوير وحشي وتقريب لوحي الكتف.','الأفقي (المستعرض).','مفتوحة.','مركزي في الفتح ولامركزي في العودة.'],
 shrug:['رفع لوح الكتف','رفع لوحي الكتف نحو الأذنين.','الجبهي.','مفتوحة.','مركزي في الرفع ولامركزي في النزول.'],
 latraise:['تبعيد الكتف','رفع الذراع إلى الجانب حتى مستوى الكتف.','الجبهي.','مفتوحة.','مركزي في الرفع ولامركزي في النزول، والمقاومة أقصاها والذراع أفقية.'],
 frontraise:['ثني الكتف','رفع الذراع إلى الأمام.','السهمي.','مفتوحة.','مركزي في الرفع ولامركزي في النزول.'],
 curl:['ثني المرفق','ثني مفصل المرفق مع ثبات الكتف.','السهمي.','مفتوحة.','مركزي في الرفع ولامركزي في النزول.'],
 wrist:['حركة الرسغ','ثني الرسغ أو بسطه ضد المقاومة.','السهمي.','مفتوحة.','مركزي ثم لامركزي.'],
 triext:['بسط المرفق','بسط مفصل المرفق مع ثبات الكتف.','السهمي.','مفتوحة.','مركزي في المد ولامركزي في العودة.'],
 crunch:['ثني الجذع','ثني العمود الفقري مع تقريب القفص الصدري من الحوض.','السهمي.','—','مركزي في الرفع ولامركزي في النزول.'],
 legraise:['ثني الورك مع إمالة الحوض','ثني الورك، ثم إمالة الحوض إلى الخلف في آخر الحركة.','السهمي.','مفتوحة.','مركزي في الرفع ولامركزي في النزول، والحرقفية القطنية تعمل بقوة.'],
 antiext:['مقاومة البسط','الحفاظ على وضع محايد للعمود الفقري ومنع تقوّس أسفل الظهر.','السهمي.','مغلقة.','انقباض ثابت، أو لامركزي عند الامتداد كما في العجلة.'],
 antirot:['مقاومة الدوران والميل','منع دوران الجذع أو ميله الجانبي تحت الحمل.','الأفقي (المستعرض) والجبهي.','مغلقة.','انقباض ثابت للبطن والمائلات والمربعة القطنية.'],
 carry:['حمل ومشي','مشي مع ثبات الجذع والكتفين وقبضة قوية.','السهمي، مع مقاومة الميل في الجبهي.','مغلقة.','انقباض ثابت للجذع والقبضة.'],
 rotation:['دوران الجذع','دوران الجذع حول محوره الطولي.','الأفقي (المستعرض).','مفتوحة غالبًا.','مركزي ولامركزي، ويجب أن يأتي الدوران من الصدر والورك لا من أسفل الظهر.'],
 sidebend:['ميل جانبي للجذع','ميل العمود الفقري إلى الجانب ثم العودة.','الجبهي.','—','مركزي ولامركزي للمائلات والمربعة القطنية.'],
 sideplank:['مقاومة الميل الجانبي','ثبات الجذع ومنع ميله إلى الجانب تحت الحمل أو وزن الجسم.','الجبهي.','مغلقة.','انقباض ثابت.'],
 neck:['حركة الرقبة','ثني الرقبة أو بسطها أو ميلها أو دورانها.','حسب اتجاه الحركة.','مفتوحة.','مركزي ولامركزي ببطء وتحكم.'],
 grip:['قبضة ثابتة','ثني الأصابع وتثبيت الرسغ.','—','مغلقة.','انقباض ثابت لقابضات الساعد.'],
 combat:['حركة مركبة (ملاكمة وقتال)','دوران الورك والجذع ونقل القوة من الرجلين إلى الذراعين.','الأفقي (المستعرض) والسهمي.','مغلقة في الرجلين ومفتوحة في الذراعين.','انقباضات سريعة متكررة.'],
 agility:['رشاقة وتغيير اتجاه','دفع وتباطؤ متكرر مع تغيير الاتجاه، وثني الورك والركبة والكاحل ثم بسطها.','السهمي والجبهي والأفقي (المستعرض).','مغلقة.','لامركزي عند التباطؤ ومركزي عند الدفع.'],
 sprintdrill:['تمرين تكنيك العدو','تبادل ثني الورك ورفع الركبة مع ثني الكاحل إلى الأعلى، ثم دفع القدم إلى الأرض تحت الجسم.','السهمي.','مغلقة عند الارتكاز ومفتوحة في التأرجح.','انقباضات سريعة قصيرة مع استفادة من مرونة وتر أكيلس.'],
 throw:['رمي ونقل قوة','نقل القوة من الرجلين عبر الجذع إلى الذراعين بسرعة.','السهمي أو الأفقي (المستعرض) حسب اتجاه الرمي.','مغلقة في الرجلين ومفتوحة في الذراعين.','دورة الإطالة والتقصير وانقباض مركزي انفجاري.'],
 shoulderRot:['تدوير الكتف','تدوير مفصل الكتف إلى الداخل أو الخارج والمرفق مثني 90° غالبًا.','الأفقي (المستعرض).','مفتوحة.','مركزي ولامركزي بحمل خفيف، وتعمل فيه عضلات الكفة المدوّرة.'],
 mobility:['حركية المفاصل','تحريك المفصل عبر مداه الكامل ببطء وتحكم.','حسب المفصل.','—','انقباضات خفيفة مع إطالة حركية.'],
 balance:['اتزان وثبات','الحفاظ على مركز ثقل الجسم فوق قاعدة الارتكاز.','الثلاثة معًا.','مغلقة.','انقباضات ثابتة صغيرة متتالية لعضلات الكاحل والورك والجذع.'],
 crawl:['زحف','تبادل حركة اليدين والرجلين مع ثبات الجذع والكتفين.','السهمي، مع مقاومة الدوران في الأفقي (المستعرض).','مغلقة.','انقباض ثابت للجذع مع انقباضات متتالية في الكتفين والورك.'],
 compound:['حركة مركبة','تعمل عدة مفاصل معًا في سلسلة واحدة.','أكثر من مستوى.','مغلقة غالبًا.','مركزي ولامركزي حسب مرحلة الحركة.']
};
const esc = w => w.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const has = (n, ...w) => w.some(x => new RegExp('\\b' + esc(x)).test(n));
const FEDB = JSON.parse(fs.readFileSync('anatomy/map/fedb-cat.json', 'utf8'));
const IDX = {}; for (const x of Object.values((await import('../../library/exercises-index.js')).EXERCISE_INDEX)) IDX[x.id] = x;
const LIB = {}; for (const x of (await import('../../exercise-library.js')).EXERCISE_LIBRARY) LIB[x.id] = x;
const PMAP = {vertical_push:'vpush',vertical_pull:'vpull',flexion:'crunch',horizontal_pull:'hpull',horizontal_push:'hpush',hinge:'hinge',lunge:'lunge',squat:'squat',balance:'balance',mobility:'mobility',rotation:'rotation',anti_extension:'antiext',locomotion:'agility',gait:'cyclic',jump:'plyo',anti_rotation:'antirot',crawl:'crawl',anti_lateral:'sideplank',sprint:'cyclic',stretch:'stretch',throw:'throw',carry:'carry'};
const ISO = new Set(['legext','legcurl','curl','triext','latraise','frontraise','fly','rear','shrug','calf','tib','abd','add','wrist','pullover','shoulderRot','neck']);
function specific(n, all, p) {
 if (has(n, 'skinfold', 'ratio', 'body fat', 'assessment', 'measurement', 'bmi', 'girth')) return 'none';
 if (has(n, 'circuit', 'emom', 'amrap')) return 'compound';
 if (has(n, 'walking knee hug', 'walking quad', 'hamstring scoop', 'leg swing', 'walking lunge with')) return 'mobility';
 if (has(n, 'pallof')) return 'antirot';
 if (has(n, 'lateral walk', 'monster walk', 'band walk')) return 'abd';
 if (has(n, 'ab roller', 'ab wheel', 'rollout')) return 'antiext';
 if (has(n, 'side jackknife')) return 'sidebend';
 if (has(n, 'steady state row', 'rowing, stationary', 'rowing stationary', 'rower')) return 'cyclic';
 if (has(n, 'hurdle lead', 'hurdle trail')) return 'sprintdrill';
 if (has(n, 'smr', 'foam roll', 'stretch', 'stiff legs', 'manual hamstring', 'cat cow', 'toe touch', 'straddle', 'looking at ceiling', 'opener')) return 'stretch';
 if (has(n, 'neck', 'cervical', 'chin tuck')) return 'neck';
 if (has(n, 'clean grip')) return 'squat';
 if (has(n, 'external rotation', 'internal rotation', 'cuban')) return 'shoulderRot';
 if (has(n, 'wrist', 'pronation', 'supination')) return 'wrist';
 if (has(n, 'clean', 'snatch', 'jerk')) return 'olympic';
 if (has(n, 'throw', 'slam', 'toss', 'chest pass', 'shot put', 'wall ball', 'jammer')) return 'throw';
 if (has(n, 'boxing', 'punch', 'kick ', 'jab', 'sprawl')) return 'combat';
 if (has(n, 'crunch')) return has(n, 'oblique', 'side', 'cross body') ? 'sidebend' : 'crunch';
 if (has(n, 'push up', 'pushup', 'press up')) return 'pushup';
 if (has(n, 'a skip', 'b skip', 'c skip', 'high knees', 'butt kick', 'strides', 'wall drill', 'start technique', 'power skip', 'skip', 'block start')) return 'sprintdrill';
 if (has(n, 'jump', 'hop', 'bound', 'plyo', 'skater', 'depth drop', 'clap', 'explosive', 'burpee')) return has(n, 'lateral', 'side', 'skater') ? 'plyoLat' : 'plyo';
  if (has(n, 'skierg', 'bike cadence', 'intervals')) return 'cyclic';
 if (has(n, 'pull up', 'pullup', 'chin up', 'chinup', 'chins', 'sternum chin', 'mixed grip chin')) return 'vpull';
 if (has(n, 'hinge')) return 'hinge';
 if (has(n, 'shuffle', 'agility', 'cone', 'carioca', 'shuttle', 'reaction', 'l drill', 't drill', 'pro agility', 'step jacks')) return 'agility';
 if (has(n, 'curl') && all.includes('biceps')) return 'curl';
 if (has(n, 'extension', 'pushdown', 'push down', 'kickback', 'skull', 'french press') && all.includes('triceps')) return 'triext';
 if (has(n, 'row') && !has(n, 'upright')) return has(n, 'rowing machine', 'erg') ? 'cyclic' : 'hpull';
 if (has(n, 'run', 'jog', 'sprint', 'walk', 'elliptical', 'bike', 'bicycl', 'cycling', 'swim', 'stair', 'march', 'pacing', 'treadmill', 'repeats') && !has(n, 'farmer', 'carry', 'suitcase', 'waiter', 'lunge walk', 'walking lunge')) return 'cyclic';
 if (has(n, 'farmer', 'carry', 'suitcase', 'waiter', 'yoke', 'drag', 'sled', 'tire', 'rickshaw')) return 'carry';
 if (has(n, 'nordic', 'glute ham', 'glute-ham')) return 'nordic';
 if (has(n, 'hyperextension', 'back extension', 'superman', 'reverse hyper')) return 'backext';
 if (has(n, 'deadlift', 'dead lift', 'rack pull', 'rdl', 'romanian', 'good morning', 'hinge', 'swing', 'pull through', 'stone')) return 'hinge';
 if (has(n, 'hip thrust', 'glute bridge', 'bridge', 'hip lift', 'frog pump', 'glute kickback', 'donkey kick') && !has(n, 'side bridge')) return 'bridge';
 if (has(n, 'leg extension', 'quad set')) return 'legext';
 if (has(n, 'leg curl', 'hamstring curl', 'lying curl', 'hamstring slide')) return 'legcurl';
 if (has(n, 'leg press', 'hack squat', 'sled press')) return 'legpress';
 if (has(n, 'lateral lunge', 'side lunge', 'cossack')) return 'lunLat';
 if (has(n, 'lunge', 'split squat', 'step up', 'stepup', 'pistol', 'single leg squat', 'bulgarian', 'step down')) return 'lunge';
 if (has(n, 'squat', 'wall sit', 'sissy', 'thruster')) return 'squat';
 if (has(n, 'calf', 'heel raise')) return 'calf';
 if (has(n, 'toe raise', 'tibialis', 'dorsiflex')) return 'tib';
 if (has(n, 'adduct', 'copenhagen')) return 'add';
 if (has(n, 'abduct', 'clam', 'monster walk', 'band walk', 'fire hydrant', 'side lying hip', 'side lying leg')) return 'abd';
 if (has(n, 'downward facing balance', 'balance')) return 'balance';
 if (has(n, 'side plank', 'side bridge')) return 'sideplank';
 if (has(n, 'pallof', 'anti rotation', 'bird dog', 'renegade')) return 'antirot';
 if (has(n, 'plank', 'dead bug', 'hollow', 'rollout', 'ab wheel', 'stir the pot', 'body saw')) return 'antiext';
 if (has(n, 'side bend')) return 'sidebend';
 if (has(n, 'twist', 'russian', 'woodchop', 'wood chop', 'rotation', 'windshield', 'pirate')) return 'rotation';
 if (has(n, 'hip flexion', 'leg raise', 'knee raise', 'toes to bar', 'knees to', 'leg pull in', 'scissor', 'flutter', 'l sit')) return 'legraise';
 if (has(n, 'sit up', 'situp', 'v up', 'jackknife', 'heel touch', 'toe touchers')) return 'crunch';
 if (has(n, 'shrug')) return 'shrug';
 if (has(n, 'face pull', 'reverse fly', 'reverse flye', 'rear delt', 'rear lateral', 'reverse pec', 'pull apart', 'y raise', 't raise')) return 'rear';
 if (has(n, 'pullover', 'pull over', 'straight arm')) return 'pullover';
 if (has(n, 'fly', 'flye', 'flyes', 'crossover', 'cross over', 'pec deck', 'iron cross', 'butterfly', 'chest squeeze')) return 'fly';
 if (has(n, 'pulldown', 'pull down', 'lat pull', 'muscle up', 'rope climb')) return 'vpull';
 if (has(n, 'lateral raise', 'side raise', 'side lateral', 'upright row', 'deltoid raise')) return 'latraise';
 if (has(n, 'front raise')) return 'frontraise';
 if (has(n, 'dip', 'dips')) return 'dip';
 if (has(n, 'press') && p.some(x => x.startsWith('deltoid')) && !has(n, 'bench', 'chest', 'floor')) return 'vpush';
 if (has(n, 'devil press', 'man maker')) return 'compound';
 if (has(n, 'overhead press', 'shoulder press', 'bradford', 'seesaw', 'see saw', 'military', 'push press', 'arnold', 'handstand', 'pike', 'landmine press', 'z press', 'neck press')) return 'vpush';
 if (has(n, 'bench', 'chest press', 'floor press', 'press') && all.some(x => x.startsWith('chest'))) return 'hpush';
 if (has(n, 'grip', 'squeeze', 'dead hang', 'active hang', 'handed hang', 'pinch', 'gripper')) return 'grip';
 return null;
}
function classify(e) {
 const n = (e.name_en || '').toLowerCase().replace(/[-_/()]/g, ' ').replace(/\s+/g, ' ');
 const p = e.primary || [], s = e.secondary || [], all = p.concat(s);
 const fd = FEDB[e.id], ix = IDX[e.id], lb = LIB[e.id];
 if (fd && fd[0] === 's' || lb && lb.category === 'stretching') return 'stretch';
 let k = specific(n, all, p);
 if (k === 'none') return k;
 if (!k && ix && PMAP[ix.p]) k = PMAP[ix.p];
 if (!k && (fd && fd[0] === 'c' || lb && lb.category === 'cardio')) k = 'cyclic';
 if (!k && fd && fd[0] === 'p') k = 'plyo';
 if (!k && p.length + s.length >= 5) k = 'compound';
 if (!k) {
  const byMuscle = {'chest-upper':'hpush','chest-lower':'hpush','deltoid-front':'frontraise','deltoid-side':'latraise','deltoid-rear':'rear',biceps:'curl',triceps:'triext',forearms:'grip',traps:'shrug',neck:'neck',abs:'crunch',obliques:'rotation',lats:'vpull',midback:'hpull',lowerback:'backext',glutes:'bridge',quads:'squat',hamstrings:'legcurl',adductors:'add',calves:'calf',tibialis:'tib',abductors:'abd'};
  k = byMuscle[p[0] || s[0]] || 'compound';
 }
 let m = '';
 if (!['stretch','mobility','cyclic','agility','sprintdrill','balance'].includes(k)) {
  if (fd && fd[1] !== '-') m = fd[1];
  else if (ix && ix.p) m = ix.p === 'isolation' ? 'i' : 'c';
  else m = ISO.has(k) ? 'i' : 'c';
 }
 return m ? k + '|' + m : k;
}
const out = {}, cnt = {};
for (const e of L) { const k = classify(e); if (!k || k === 'none') continue; out[e.id] = k; const kk = k.split('|')[0]; cnt[kk] = (cnt[kk] || 0) + 1; }
let js = '// الميكانيكا الحيوية وعلم الحركة لكل تمرين. ملف مولَّد: node anatomy/map/build-biomech.mjs\n';
js += '// BIOMECH_PATTERNS: [نمط الحركة، حركة المفاصل، المستوى الحركي، السلسلة الحركية، نوع الانقباض]\n';
js += '// العضلات العاملة والمساعدة: primary وsecondary في muscle-map/exercise-regions.json\n';
js += '// القيمة "نمط|c" تعني تمرينًا مركّبًا (أكثر من مفصل)، و"نمط|i" تمرين عزل (مفصل واحد أساسًا).\n';
js += 'export const BIOMECH_PATTERNS = ' + JSON.stringify(P, null, 0).replace(/\],"/g, '],\n"') + ';\n';
js += 'export const EXERCISE_BIOMECH = ' + JSON.stringify(out).replace(/,"/g, ',\n"') + ';\n';
fs.writeFileSync('library/exercise-biomech.js', js);
fs.writeFileSync('anatomy/map/ex/_bm.json', JSON.stringify(P));
console.log(Object.keys(out).length, 'of', L.length, JSON.stringify(cnt));
