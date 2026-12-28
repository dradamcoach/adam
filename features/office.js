/*
 * تمارين المكتب (فك القعدة، إطالة البريك، قوة على الكرسي، العين والرسغ).
 * نفس شكل STRETCH_MOVES / STRETCH_ROUTINES. الصور المتحركة هي رسوم ADAM الموجودة.
 * لإضافة تمرين: أضف حركة هنا ثم ضع اسمها في moves. لإضافة برنامج: أضف عنصرًا في OFFICE_ROUTINES.
 */
const G = (n) => 'gifs/' + n + '.webp';
const M = (n) => 'media-adam/' + n + '.webp';
const mv = (img, ar, en, areaAr, areaEn, cueAr, cueEn, sides) => ({ img: img, sides: !!sides, ar: ar, en: en, area: { ar: areaAr, en: areaEn }, cue: { ar: cueAr, en: cueEn } });

export const OFFICE_MOVES = {
  o_chin: mv(G('chin-tuck'), 'سحب الذقن للخلف', 'Chin tuck', 'رقبة', 'Neck',
    'اسحب ذقنك إلى الخلف دون أن تميل رأسك، ثم أرخِ وكرر ببطء.', 'Draw your chin straight back without tilting your head, relax and repeat slowly.'),
  o_neck: mv(G('levator-scapulae-stretch'), 'إطالة جانب الرقبة', 'Side neck stretch', 'رقبة', 'Neck',
    'اجلس معتدلًا وانظر نحو إبطك برفق حتى تشعر بشد خفيف خلف الرقبة.', 'Sit tall and gently look toward your armpit until you feel a light stretch behind the neck.', true),
  o_blades: mv(G('scapular-retraction'), 'ضم لوحي الكتف', 'Shoulder blade squeeze', 'أعلى الظهر', 'Upper back',
    'اسحب كتفيك للخلف والأسفل وضم لوحي الكتف، واثبت 3 ثوانٍ ثم أرخِ.', 'Pull your shoulders back and down, squeeze the blades for 3 seconds, then relax.'),
  o_slides: mv(G('wall-slides'), 'انزلاق الذراعين على الحائط', 'Wall slides', 'كتف', 'Shoulders',
    'ظهرك إلى الحائط، ارفع ذراعيك وأنزلهما ببطء دون ألم.', 'Back to the wall, slide your arms up and down slowly without pain.'),
  o_circles: mv(M('ad_shoulder_cars'), 'دوائر الكتف البطيئة', 'Slow shoulder circles', 'كتف', 'Shoulders',
    'ارسم بذراعك أكبر دائرة مريحة ببطء، وجذعك ثابت.', 'Draw the biggest comfortable circle with your arm, slowly, trunk still.', true),
  o_cross: mv(G('cross-body-shoulder-stretch'), 'سحب الذراع أمام الصدر', 'Cross-body shoulder stretch', 'كتف', 'Shoulder',
    'ضع ذراعك أمام صدرك واسحبها بيدك الأخرى دون أن تلف جسمك.', 'Bring your arm across your chest and pull it in with the other hand without twisting.', true),
  o_door: mv(G('doorway-chest-stretch'), 'فتح الصدر على الباب', 'Doorway chest stretch', 'صدر', 'Chest',
    'ضع ساعديك على إطار الباب وتقدم خطوة صغيرة حتى تشعر بشد في صدرك.', 'Forearms on the door frame, step forward slightly until your chest stretches.'),
  o_tri: mv(M('ad_triceps_overhead_stretch'), 'إطالة خلف العضد', 'Overhead triceps stretch', 'ذراع', 'Arm',
    'ارفع مرفقك فوق رأسك ويدك خلف ظهرك، وساعدها باليد الأخرى برفق.', 'Raise your elbow overhead, hand behind your back, and assist gently.', true),
  o_thor: mv(G('bench-thoracic-extension-stretch'), 'فرد أعلى الظهر على الكرسي', 'Chair upper-back extension', 'ظهر', 'Back',
    'استند بمرفقيك إلى مقعد ثابت بلا عجلات وأنزل صدرك نحو الأرض برفق.', 'Rest your elbows on a steady chair without wheels and let your chest sink gently.'),
  o_hips: mv(G('walking-hip-opener'), 'فتح الوركين واقفًا', 'Standing hip opener', 'ورك', 'Hips',
    'ارفع ركبتك ودوّرها إلى الخارج ثم أنزلها، واستند إلى المكتب إن احتجت.', 'Lift your knee, open it out and lower it; hold the desk if needed.', true),
  o_quad: mv(G('standing-quad-stretch'), 'إطالة الفخذ الأمامي', 'Standing quad stretch', 'فخذ', 'Thigh',
    'أمسك كاحلك وقرّبه من مقعدتك وركبتاك متجاورتان، واستند إلى المكتب.', 'Hold your ankle toward your glute, knees together, holding the desk.', true),
  o_ham: mv(G('walking-hamstring-scoop'), 'إطالة خلف الفخذ', 'Hamstring scoop', 'فخذ خلفي', 'Hamstrings',
    'ضع كعبك أمامك ومِل من وركيك وظهرك مستقيم حتى تشعر بشد خلف الفخذ.', 'Heel forward, hinge at the hips with a flat back until the back of the thigh stretches.', true),
  o_calf: mv(M('wg_wall_calf_stretch'), 'إطالة سمانة الساق', 'Wall calf stretch', 'سمانة', 'Calves',
    'يداك على الحائط ورجل إلى الخلف وكعبها على الأرض، ثم مِل إلى الأمام.', 'Hands on the wall, one leg back with the heel down, lean forward.', true),
  o_sit: mv(G('deep-squat-hold'), 'الجلوس والقيام من الكرسي', 'Chair sit-to-stand', 'فخذ ومقعدة', 'Thighs and glutes',
    'ضع خلفك كرسيًا ثابتًا بلا عجلات، المسه بمقعدتك ثم قف. كرر بهدوء.', 'With a steady chair without wheels behind you, touch the seat and stand up. Repeat calmly.'),
  o_push: mv(G('wall-weight-shifts'), 'الضغط على الحائط', 'Wall push-up', 'صدر وذراع', 'Chest and arms',
    'يداك على الحائط بعرض كتفيك، اثنِ مرفقيك نحو الحائط ثم ادفع وجسمك مستقيم.', 'Hands on the wall at shoulder width, bend your elbows toward it and push back with a straight body.'),
  o_dip: mv(G('bench-dip'), 'الغطس على الكرسي', 'Chair dip', 'خلف العضد', 'Triceps',
    'استخدم كرسيًا ثابتًا بلا عجلات ملاصقًا للحائط، وانزل قليلًا ثم ادفع.', 'Use a steady chair without wheels against a wall; lower a little and push up.'),
  o_knee: mv(G('isometric-knee-extension'), 'شد الركبة جالسًا', 'Seated knee hold', 'فخذ أمامي', 'Quads',
    'اجلس وافرد ركبتك أمامك، وشد الفخذ 5 ثوانٍ ثم أنزلها.', 'Sitting, straighten your knee, tighten the thigh for 5 seconds, then lower.', true),
  o_march: mv(G('seated-marching'), 'المشي وأنت جالس', 'Seated marching', 'ورك', 'Hips',
    'اجلس معتدلًا وارفع ركبتيك بالتبادل.', 'Sit tall and lift your knees one after the other.'),
  o_calfraise: mv(G('calf-raise'), 'الوقوف على أطراف القدمين', 'Calf raise', 'سمانة', 'Calves',
    'استند إلى المكتب، وارتفع على أطراف قدميك ثم انزل ببطء.', 'Hold the desk, rise onto your toes and lower slowly.'),
  o_kick: mv(G('standing-glute-kickback'), 'دفع الرجل للخلف', 'Standing glute kickback', 'مقعدة', 'Glutes',
    'يداك على الحائط، ادفع رجلك إلى الخلف دون تقوس أسفل الظهر.', 'Hands on the wall, drive one leg back without arching your lower back.', true),
  o_wrom: mv(M('ad_wrist_active_range_of_motion'), 'تحريك الرسغين', 'Wrist circles and bends', 'رسغ', 'Wrists',
    'حرّك رسغيك لأعلى ولأسفل وفي دوائر ببطء.', 'Move your wrists up, down and in slow circles.'),
  o_wext: mv(M('rt_wrist_extensor_stretch'), 'إطالة ظهر الساعد', 'Wrist extensor stretch', 'ساعد', 'Forearm',
    'مدّ ذراعك أمامك وكفك إلى الأسفل، واسحب ظهر يدك نحوك برفق.', 'Arm straight, palm down, gently pull the back of the hand toward you.', true),
  o_eyefar: mv('assets/office/eye-far.webp', 'انظر بعيدًا 20 ثانية', 'Look far for 20 seconds', 'عين', 'Eyes',
    'انظر إلى شيء يبعد نحو 6 أمتار (20 قدمًا) حتى ترتاح عيناك.', 'Look at something about 6 metres (20 feet) away and let your eyes relax.'),
  o_eyecircle: mv('assets/office/eye-circles.webp', 'تتبع النقطة', 'Follow the dot', 'عين', 'Eyes',
    'ثبّت رأسك وتتبع النقطة بعينيك فقط. توقف إن شعرت بدوخة.', 'Keep your head still and follow the dot with your eyes only. Stop if you feel dizzy.'),
  o_blink: mv('assets/office/eye-blink.webp', 'رمش بطيء', 'Slow blinking', 'عين', 'Eyes',
    'أغمض عينيك برفق ثم افتحهما ببطء، وكرر.', 'Close your eyes gently, open them slowly, and repeat.')
};

export const OFFICE_ROUTINES = [
  { id: 'off_unwind', min: 3, hold: 30, ar: 'فك القعدة', en: 'Desk unwind',
    sub: { ar: 'رقبة وكتف وظهر · 3 دقائق · كل ساعة', en: 'Neck, shoulders, back · 3 minutes · every hour' },
    moves: ['o_chin', 'o_neck', 'o_blades', 'o_slides', 'o_circles'] },
  { id: 'off_break', min: 10, hold: 48, ar: 'إطالة البريك', en: 'Break-time stretch',
    sub: { ar: 'وركان وأسفل الظهر وخلف الفخذ · 10 دقائق', en: 'Hips, low back, hamstrings · 10 minutes' },
    moves: ['o_hips', 'o_ham', 'o_quad', 'o_calf', 'o_thor', 'o_door', 'o_cross', 'o_tri', 'o_neck', 'o_blades', 'o_chin'] },
  { id: 'off_chair', min: 7, hold: 40, ar: 'قوة على الكرسي', en: 'Chair strength',
    sub: { ar: 'قوة الجسم كله · 7 دقائق · 3 مرات في الأسبوع', en: 'Full-body strength · 7 minutes · 3 times a week' },
    moves: ['o_march', 'o_sit', 'o_push', 'o_dip', 'o_knee', 'o_kick', 'o_calfraise', 'o_slides', 'o_blades'] },
  { id: 'off_eyes', min: 2, hold: 24, ar: 'العين والرسغ', en: 'Eyes and wrists',
    sub: { ar: 'راحة من الشاشة ولوحة المفاتيح · دقيقتان', en: 'A break from screen and keyboard · 2 minutes' },
    moves: ['o_eyefar', 'o_eyecircle', 'o_blink', 'o_wrom', 'o_wext'] }
];

export const OFFICE_IDS = OFFICE_ROUTINES.map((r) => r.id);
