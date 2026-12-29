/*
 * ميكانيكا الحركة على التصميم المعتمد (103 إلى 160): ثلاث شبكات مصوّرة،
 * وكارت لكل موضوع (صورة، سطر، خطأين شائعين، وزر التمارين). نسخة للبنت بصورها وصيغتها.
 * المحتوى القديم (المفاصل، الأنماط، المكتبة، البحث) يفضل تحتها.
 */
const K = (id, cat, ar, en, q, d, df, den, e1, e1en, e2, e2en) => ({ id, cat, ar, en, q, d, df: df || d, den, err: [[e1, e1en], [e2, e2en]] });
export const BIO_CARDS = [
  K('squat', 'basic', 'سكوات', 'Squat', 'سكوات', 'انزل بالحوض للخلف وللأسفل، والركبتان في اتجاه أصابع القدمين.', 'انزلي بالحوض للخلف وللأسفل، والركبتان في اتجاه أصابع القدمين.', 'Sit the hips back and down, knees tracking over the toes.', 'الركبة تدخل للداخل', 'Knees caving in', 'الكعب يرتفع عن الأرض', 'Heels lifting'),
  K('hinge', 'basic', 'هينج', 'Hinge', 'ديدلفت', 'الحركة من الحوض، والظهر مستقيم، والبار قريب من الساقين.', '', 'Move from the hips, back straight, bar close to the legs.', 'تقويس أسفل الظهر', 'Rounding the lower back', 'ثني الركبة أكثر من اللازم', 'Too much knee bend'),
  K('lunge', 'basic', 'لانج', 'Lunge', 'لانج', 'خطوة واسعة، والجذع معتدل، والركبة الأمامية فوق القدم.', '', 'A long step, tall trunk, front knee over the foot.', 'الركبة تتجاوز اتجاه القدم', 'Knee drifting off the foot line', 'ميل الجذع للأمام', 'Trunk leaning forward'),
  K('pushh', 'basic', 'دفع أفقي', 'Horizontal push', 'بنش', 'الجسم كتلة واحدة، والمرفقان قريبان من الجذع بزاوية مريحة.', '', 'The body moves as one, elbows at a comfortable angle.', 'الخطوة قصيرة', 'Short range', 'الركبة الخلفية تصدم الأرض', 'Back knee hitting the floor'),
  K('pushv', 'basic', 'دفع رأسي', 'Vertical push', 'ضغط كتف', 'ادفع البار فوق الرأس، والبطن مشدود دون تقويس الظهر.', 'ادفعي البار فوق الرأس، والبطن مشدود دون تقويس الظهر.', 'Press overhead with a braced trunk, no arching.', 'رفع الكتف نحو الأذن', 'Shrugging to the ears', 'تقويس أسفل الظهر عند الدفع', 'Arching while pressing'),
  K('pullh', 'basic', 'سحب أفقي', 'Horizontal pull', 'تجديف', 'اسحب المرفقين للخلف، والظهر ثابت.', 'اسحبي المرفقين للخلف، والظهر ثابت.', 'Draw the elbows back with a still back.', 'سقوط أسفل البطن', 'Lower belly sagging', 'تباعد المرفقين كثيرًا', 'Elbows flaring'),
  K('pullv', 'basic', 'سحب رأسي', 'Vertical pull', 'عقلة', 'ابدأ بخفض لوحي الكتف، ثم اثنِ المرفقين.', 'ابدئي بخفض لوحي الكتف، ثم اثني المرفقين.', 'Set the shoulder blades down first, then bend the elbows.', 'رفع الحوض عاليًا', 'Hips too high', 'حبس النفس', 'Holding the breath'),
  K('core', 'basic', 'الكور (بلانك)', 'Core (plank)', 'بلانك', 'خط مستقيم من الكتف إلى الكعب.', '', 'A straight line from shoulder to heel.', 'الارتكاز على الرقبة', 'Loading the neck', 'رفع الحوض بعيدًا', 'Piking the hips'),
  K('throw', 'basic', 'الرمي', 'Throwing', 'رمي', 'تنتقل القوة من الرجلين إلى الجذع ثم الذراعين.', '', 'Force travels from legs to trunk to arms.', 'التأرجح بالجذع', 'Swinging the trunk', 'تحريك الكتف مع الكوع', 'Shoulder moving with the elbow'),
  K('run', 'basic', 'الجري', 'Running', 'جري', 'ارتكاز على قدم واحدة، ثم لحظة طيران.', '', 'Single-leg support, then a flight phase.', 'دوران أسفل الظهر', 'Lower back rotating', 'الشد بسرعة', 'Straining for speed'),
  K('jump', 'basic', 'القفز', 'Jumping', 'قفز', 'مدّ سريع للورك والركبة والكاحل معًا.', '', 'Fast extension of hip, knee and ankle together.', 'هبوط بركبة مفرودة', 'Landing with straight knees', 'سقوط الركبة للداخل', 'Knees collapsing inward'),
  K('knee', 'joint', 'مفصل الركبة', 'Knee', 'ركبة', 'حركته الأساسية الثني والمد.', '', 'Mainly bends and straightens.', 'تجاوز المدى المريح', 'Forcing past a comfortable range', 'قفل الركبة بعنف', 'Snapping the knee straight'),
  K('hip', 'joint', 'مفصل الورك', 'Hip', 'ورك', 'مفصل كروي يتحرك في كل الاتجاهات.', '', 'A ball and socket that moves every way.', 'رفع الكتف مع الذراع', 'Shoulder hiking with the arm', 'تجاهل ألم أثناء الحركة', 'Ignoring pain in motion'),
  K('elbow', 'joint', 'مفصل الكوع', 'Elbow', 'بايسبس', 'ثني ومد، ومعه دوران الساعد.', '', 'Flexes, extends and rotates the forearm.', 'تقويس أسفل الظهر', 'Arching the lower back', 'الحركة من الظهر لا من الورك', 'Moving from the back, not the hip'),
  K('shoulder', 'joint', 'مفصل الكتف', 'Shoulder', 'كتف', 'أوسع مفاصل الجسم مدى، لذلك يحتاج إلى ثبات.', '', 'The widest range in the body, so it needs stability.', 'ثني الرسغ تحت الحمل', 'Bent wrist under load', 'قبضة أقوى من اللازم', 'Over-gripping'),
  K('ankle', 'joint', 'مفصل الكاحل', 'Ankle', 'سمانة', 'حركته تؤثر في عمق السكوات وثبات الهبوط.', '', 'It limits squat depth and landing stability.', 'الوقوف على قدم بلا تحكم', 'Single-leg balance without control', 'النظر المتحرك', 'Wandering gaze'),
  K('scapula', 'joint', 'لوح الكتف', 'Scapula', 'لوح الكتف', 'لوح الكتف أساس حركة الذراع.', '', 'The base of every arm movement.', 'إبعاد الحمل عن الجسم', 'Holding the load far away', 'الحركة السريعة بلا تحكم', 'Fast uncontrolled reps'),
  K('spine', 'joint', 'العمود الفقري', 'Spine', 'أسفل الظهر', 'الفقرات تنثني وتنبسط وتلتف، وثباتها مهم تحت الحمل.', '', 'Vertebrae flex, extend and rotate; keep them stable under load.', 'تقليل المدى دائمًا', 'Always cutting the range', 'الإطالة المؤلمة', 'Painful stretching'),
  K('torque', 'body', 'العزم وذراع العزم', 'Torque and moment arm', 'رفرفة جانبية', 'كلما ابتعد الثقل عن المفصل زاد العزم عليه.', '', 'The farther the load from the joint, the greater the torque.', 'الميل للخلف أثناء السحب', 'Leaning back while pulling', 'السحب بالذراع دون لوح الكتف', 'Pulling with the arm only'),
  K('balance', 'body', 'التوازن', 'Balance', 'توازن', 'يثبت الجسم حين يبقى مركز ثقله فوق قاعدة ارتكازه.', '', 'You are stable when your centre of mass stays over the base.', 'تثبيت النظر على الأرض', 'Staring at the floor', 'قفل الركبة المرتكزة', 'Locking the standing knee'),
  K('valgus', 'body', 'انحراف الركبة للداخل (Valgus)', 'Knee valgus', 'سكوات', 'ميل الركبة للداخل أثناء النزول أو الهبوط.', '', 'The knee falling inward on the way down or on landing.', 'ترك الركبة تميل للداخل', 'Letting the knee cave', 'ضعف التحكم في الورك', 'Weak hip control'),
  K('load', 'body', 'حمل العمود الفقري', 'Spinal loading', 'ديدلفت', 'كلما مال الجذع وابتعد الثقل زاد الحمل على أسفل الظهر.', '', 'More trunk lean and a farther load mean more low-back load.', 'الرفع بظهر مقوّس', 'Lifting with a rounded back', 'لف الجذع مع الحمل', 'Twisting under load'),
  K('planes', 'body', 'المستويات', 'Planes of motion', 'دوران', 'المستوى السهمي، والجبهي، والأفقي.', '', 'Sagittal, frontal and transverse planes.', 'خلط المستويات في التمرين', 'Mixing planes carelessly', 'إهمال المستوى الأفقي', 'Skipping the transverse plane'),
  K('levers', 'body', 'الروافع', 'Levers', 'رفرفة أمامية', 'العظم ذراع، والمفصل محور، والعضلة قوة.', '', 'Bone is the lever, joint the fulcrum, muscle the force.', 'عزم كبير على مفصل ضعيف', 'Big torque on a weak joint', 'ذراع مقاومة طويلة بلا داعٍ', 'Needlessly long resistance arm'),
  K('contraction', 'body', 'أنواع الانقباض', 'Contraction types', 'بايسبس', 'بالتقصير، وبالتطويل، وبالثبات.', '', 'Shortening, lengthening and holding.', 'حمل أكبر من القدرة', 'Load beyond capacity', 'زيادة مفاجئة في الحمل', 'Sudden load jumps'),
  K('chain', 'body', 'السلسلة المفتوحة والمقفولة', 'Open and closed chain', 'تمديد الركبة', 'مفتوحة حين يتحرك الطرف بحرية، ومقفولة حين يثبت على سطح.', '', 'Open when the limb moves freely, closed when it is fixed on a surface.', 'الاعتماد على نوع واحد', 'Relying on one type', 'تجاهل ثبات المفصل', 'Ignoring joint stability')
];
const CATS = [['basic', 'الحركات الأساسية', 'Basic movements'], ['joint', 'المفاصل', 'Joints'], ['body', 'كيف يتحرك جسمك', 'How your body moves']];

/* «جرّب تثبت»: مؤقت ثبات بسيط، والمدة تتغير بخمس ثوانٍ */
let holdSec = 30, holdTimer = null;
function holdBox(L, esc, female) {
  return '<div class="bc-hold"><b>' + esc(female ? L('جرّبي تثبتي', 'Try holding it') : L('جرّب تثبت', 'Try holding it')) + '</b>' +
    '<div><button type="button" data-hold="-5" aria-label="' + esc(L('أقل خمس ثوانٍ', 'Five seconds less')) + '">−</button><span><em id="bc-hold-n" dir="ltr">' + holdSec + '</em> ' + esc(L('ثانية', 's')) + '</span><button type="button" data-hold="5" aria-label="' + esc(L('زيادة خمس ثوانٍ', 'Five seconds more')) + '">+</button></div>' +
    '<button type="button" class="ap-btn ghost" id="bc-hold-go" data-start="' + esc(L('ابدأ', 'Start')) + '" data-stop="' + esc(L('إيقاف', 'Stop')) + '" data-done="' + esc(L('أحسنت', 'Well done')) + '">' + esc(L('ابدأ', 'Start')) + '</button></div>';
}
function holdWire(body) {
  if (holdTimer) { clearInterval(holdTimer); holdTimer = null; }
  const num = body.querySelector('#bc-hold-n'), go = body.querySelector('#bc-hold-go');
  if (!num || !go) return;
  const reset = function (label) { clearInterval(holdTimer); holdTimer = null; num.textContent = holdSec; go.textContent = label; };
  body.querySelectorAll('[data-hold]').forEach(function (b) {
    b.addEventListener('click', function () { holdSec = Math.max(5, Math.min(300, holdSec + Number(b.dataset.hold))); reset(go.dataset.start); });
  });
  go.addEventListener('click', function () {
    if (holdTimer) { reset(go.dataset.start); return; }
    const end = Date.now() + holdSec * 1000;
    go.textContent = go.dataset.stop;
    holdTimer = setInterval(function () {
      if (!num.isConnected) { clearInterval(holdTimer); holdTimer = null; return; }
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      num.textContent = left;
      if (!left) { reset(go.dataset.done); if (navigator.vibrate) navigator.vibrate(300); }
    }, 250);
  });
}

export function bioCards(o) {
  const L = o.L, esc = o.esc, st = o.state, f = o.female ? '-f' : '';
  const pic = function (n, cls) { return '<img' + (cls ? ' class="' + cls + '"' : '') + ' src="assets/c/' + n + f + '.webp" alt="" aria-hidden="true" loading="lazy" decoding="async">'; };
  const card = BIO_CARDS.find(function (c) { return c.id === st.card; });
  if (card) {
    const cat = CATS.find(function (c) { return c[0] === card.cat; });
    const media = card.id === 'chain'
      ? '<div class="bc-two"><figure>' + pic('bio-chain-open') + '<figcaption>' + esc(L('مفتوحة: الطرف حر', 'Open: free limb')) + '</figcaption></figure><figure>' + pic('bio-chain-closed') + '<figcaption>' + esc(L('مقفولة: الطرف ثابت', 'Closed: fixed limb')) + '</figcaption></figure></div>'
      : '<div class="bc-pic">' + pic('bio-' + card.id) + (card.id === 'valgus' ? '<span class="bc-tag">' + esc(L('ميل الركبة', 'Knee caving')) + '</span>' : '') + '</div>' +
        /* السحب الرأسي: صورة متحركة من التعليق لحد آخر الحركة */
        (card.id === 'pullv' && !o.female ? '<figure class="bc-move"><img src="media-adam/ex_pullup.webp" alt="" loading="lazy"><figcaption>' + esc(L('من البداية إلى نهاية الحركة', 'Start to finish')) + '</figcaption></figure>' : '');
    return {
      detail: true,
      html: '<div class="bc-card"><h2>' + esc(L(card.ar, card.en)) + '</h2><p class="bc-cat">' + esc(L(cat[1], cat[2])) + '</p>' + media +
        '<p class="bc-d">' + esc(L(o.female ? card.df : card.d, card.den)) + '</p>' + (card.id === 'core' ? holdBox(L, esc, o.female) : '') + '<b class="bc-h">' + esc(L('أخطاء شائعة', 'Common mistakes')) + '</b>' +
        card.err.map(function (e) { return '<div class="bc-err"><span>' + esc(L(e[0], e[1])) + '</span><i aria-hidden="true">✕</i></div>'; }).join('') +
        '<button type="button" class="ap-btn bc-go" data-bc-go="1">' + esc(o.female ? L('اعرضي تمارين الحركة', 'Show the exercises') : L('اعرض تمارين الحركة', 'Show the exercises')) + '</button>' +
        '<button type="button" class="ap-gback" data-bc-back="1">' + esc(L('كل الموضوعات', 'All topics')) + '</button></div>',
      card: card
    };
  }
  const cur = st.cat || 'basic';
  return {
    detail: false,
    html: '<div class="bc-card"><h2>' + esc(L('ميكانيكا الحركة', 'Movement mechanics')) + '</h2><p class="bc-cat">' + esc(o.female ? L('اضغطي على كارت لتقرئيه.', 'Tap a card to read it.') : L('اضغط على كارت لتقرأه.', 'Tap a card to read it.')) + '</p>' +
      '<div class="bc-chips">' + CATS.map(function (c) { return '<button type="button" class="' + (c[0] === cur ? 'on' : '') + '" data-bc-cat="' + c[0] + '">' + esc(L(c[1], c[2])) + '</button>'; }).join('') + '</div>' +
      '<div class="bc-grid">' + BIO_CARDS.filter(function (c) { return c.cat === cur; }).map(function (c) {
        return '<button type="button" data-bc="' + c.id + '">' + pic('bio-g-' + c.id) + '<span>' + esc(L(c.id === 'valgus' ? 'انحراف الركبة للداخل' : c.id === 'chain' ? 'السلسلة الحركية' : c.id === 'core' ? 'الكور' : c.ar, c.en)) + '</span></button>';
      }).join('') + '</div></div>'
  };
}

export function bioCardsWire(body, o) {
  holdWire(body);
  body.querySelectorAll('[data-bc-cat]').forEach(function (b) { b.addEventListener('click', function () { o.state.cat = b.dataset.bcCat; o.draw(); }); });
  body.querySelectorAll('[data-bc]').forEach(function (b) { b.addEventListener('click', function () { o.state.card = b.dataset.bc; o.draw(); body.scrollTop = 0; }); });
  const back = body.querySelector('[data-bc-back]');
  if (back) back.addEventListener('click', function () { o.state.card = ''; o.draw(); });
  const go = body.querySelector('[data-bc-go]');
  if (go) go.addEventListener('click', function () { const c = BIO_CARDS.find(function (x) { return x.id === o.state.card; }); if (c) o.search(c.q); });
}
