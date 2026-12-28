/*
 * مساعدات آمنة متفق عليها (تصميم C): مقياس ألم التأهيل، نوم وتوتر يوميان،
 * نغمة الإشعار وتكرار التذكير، قوالب دفع/سحب/أرجل، نسخ خطة الوجبات،
 * وطابور الاستشارة والإصابة للمتخصص.
 */
import { L, el, btn, lsGet, lsSet, toast, openOverlay, closeOverlay, painRow, todayStamp, onLang } from './c-kit.js?v=1';

const CHECK_KEY = 'adam-daily-checkin-v1';
const NOTIF_KEY = 'adam-notif-prefs-v1';
const REHAB_PAIN_KEY = 'adam-rehab-pain-v1';
const MEAL_COPY_KEY = 'adam-meal-plans-v1';
const QUEUE_KEY = 'adam-consult-queue-v1';

const PPL = [
  {
    id: 'push', ar: 'دفع', en: 'Push',
    items: [
      { ar: 'ضغط صدر', en: 'Bench press', stepsAr: ['استلقِ ولوحا الكتف مشدودان', 'انزل بالبار حتى منتصف الصدر', 'ادفع لأعلى من غير قفل عنيف للمرفق'], stepsEn: ['Lie with shoulder blades set', 'Lower the bar to mid-chest', 'Press up without slamming the elbows'] },
      { ar: 'ضغط كتف', en: 'Overhead press', stepsAr: ['قف والبطن مشدود', 'ادفع فوق الرأس في خط مستقيم', 'انزل بتحكم حتى مستوى الذقن'], stepsEn: ['Stand with the trunk braced', 'Press overhead in a straight line', 'Lower with control to chin height'] },
      { ar: 'غطس صدر', en: 'Chest dip', stepsAr: ['ثبّت الكتفين لأسفل', 'انزل حتى أعلى الذراع موازٍ للأرض', 'ادفع دون أرجحة'], stepsEn: ['Keep the shoulders down', 'Lower until the upper arm is parallel', 'Press up without swinging'] }
    ]
  },
  {
    id: 'pull', ar: 'سحب', en: 'Pull',
    items: [
      { ar: 'سحب أرضي', en: 'Barbell row', stepsAr: ['ميل الجذع ثابت', 'اسحب البار نحو السرة', 'اخفض بتحكم'], stepsEn: ['Hold a steady hip hinge', 'Pull the bar toward the navel', 'Lower with control'] },
      { ar: 'عقلة', en: 'Pull-up', stepsAr: ['ابدأ من تعليق كامل', 'اسحب حتى الذقن فوق العقلة', 'انزل ببطء'], stepsEn: ['Start from a full hang', 'Pull until the chin clears the bar', 'Lower slowly'] },
      { ar: 'سحب وجه', en: 'Face pull', stepsAr: ['اسحب الحبل نحو الوجه', 'افتح المرفقين للخارج', 'ارجع بتحكم'], stepsEn: ['Pull the rope toward the face', 'Open the elbows out', 'Return with control'] }
    ]
  },
  {
    id: 'legs', ar: 'أرجل', en: 'Legs',
    items: [
      { ar: 'قرفصاء', en: 'Squat', stepsAr: ['القدمان بعرض الكتفين', 'انزل والركبتان تتبعان أصابع القدم', 'اصعد مع دفع الأرض'], stepsEn: ['Feet about shoulder width', 'Sit down with knees tracking the toes', 'Stand by pushing the floor'] },
      { ar: 'رفعة رومانية', en: 'Romanian deadlift', stepsAr: ['ظهر محايد', 'ادفع الورك للخلف', 'قف بانقباض الألوية'], stepsEn: ['Keep a neutral spine', 'Push the hips back', 'Stand by squeezing the glutes'] },
      { ar: 'اندفاع', en: 'Lunge', stepsAr: ['خطوة ثابتة للأمام', 'انزل حتى الركبة الخلفية تقترب من الأرض', 'ادفع للعودة'], stepsEn: ['Take a stable step forward', 'Lower until the back knee nears the floor', 'Push back to stand'] }
    ]
  }
];

function checkins() { return lsGet(CHECK_KEY, {}); }
function saveCheckin(day, patch) {
  const all = checkins();
  all[day] = Object.assign({}, all[day] || {}, patch);
  lsSet(CHECK_KEY, all);
}

function notifPrefs() {
  return lsGet(NOTIF_KEY, { tone: 'calm', freq: 'normal' });
}

function paintHomeCheckin() {
  const home = document.getElementById('client-home');
  const cards = document.getElementById('home-cards');
  if (!home || !cards) return;
  let box = document.getElementById('cplus-checkin');
  if (!box) {
    box = el('div', 'cplus-home');
    box.id = 'cplus-checkin';
    cards.parentNode.insertBefore(box, cards);
  }
  const day = todayStamp();
  const cur = checkins()[day] || {};
  box.innerHTML = '';
  box.appendChild(el('h3', '', L('نومك وتوترك اليوم', 'Sleep and stress today')));
  box.appendChild(el('p', 'cplus-hint', L('تقييم سريع من 1 إلى 5. لا يُرسل كملاحظة طبية خاصة.', 'A quick 1 to 5 rating. This is not sent as a private medical note.')));
  box.appendChild(el('label', 'field-label', L('جودة النوم', 'Sleep quality')));
  const sleep = el('div', 'cplus-scale');
  for (let i = 1; i <= 5; i++) {
    sleep.appendChild(btn(cur.sleep === i ? 'on' : '', String(i), function () {
      saveCheckin(day, { sleep: i }); paintHomeCheckin();
    }));
  }
  box.appendChild(sleep);
  box.appendChild(el('label', 'field-label', L('مستوى التوتر', 'Stress level')));
  const stress = el('div', 'cplus-scale');
  for (let i = 1; i <= 5; i++) {
    stress.appendChild(btn(cur.stress === i ? 'on' : '', String(i), function () {
      saveCheckin(day, { stress: i }); paintHomeCheckin();
    }));
  }
  box.appendChild(stress);
}

function paintRehabPain() {
  const rehab = document.getElementById('client-rehab');
  if (!rehab) return;
  let box = document.getElementById('cplus-rehab-pain');
  if (!box) {
    box = el('div', 'cplus-card');
    box.id = 'cplus-rehab-pain';
    rehab.insertBefore(box, rehab.firstChild);
  }
  const cur = lsGet(REHAB_PAIN_KEY, { pain: 0, day: todayStamp() });
  box.innerHTML = '';
  box.appendChild(el('b', '', L('ألم التأهيل اليوم من 0 إلى 10', 'Rehab pain today, 0 to 10')));
  box.appendChild(painRow(cur.pain, function (n) {
    lsSet(REHAB_PAIN_KEY, { pain: n, day: todayStamp() });
    if (n >= 7) {
      toast(L('الألم 7 أو أكثر. افتح بلاغ الإصابة.', 'Pain is 7 or higher. Open the injury report.'));
      const inj = document.getElementById('report-injury-btn');
      if (inj) inj.click();
      else if (window.ADAM_C && window.ADAM_C.openInjuryExtras) window.ADAM_C.openInjuryExtras();
    }
    paintRehabPain();
  }));
  if (cur.pain >= 7) {
    box.appendChild(btn('cplus-main', L('فتح بلاغ الإصابة', 'Open injury report'), function () {
      const inj = document.getElementById('report-injury-btn');
      if (inj) inj.click();
    }));
  }
}

function paintNotifSettings() {
  const host = document.getElementById('client-account-screen') || document.getElementById('notif-screen');
  if (!host) return;
  let box = document.getElementById('cplus-notif-prefs');
  if (!box) {
    box = el('div', 'cplus-card');
    box.id = 'cplus-notif-prefs';
    host.appendChild(box);
  }
  const p = notifPrefs();
  box.innerHTML = '';
  box.appendChild(el('b', '', L('نغمة الإشعار وتكرار التذكير', 'Notification tone and reminder frequency')));
  box.appendChild(el('label', 'field-label', L('النغمة', 'Tone')));
  const tones = el('div', 'cplus-pills');
  [['calm', L('هادئة', 'Calm')], ['bright', L('واضحة', 'Bright')], ['silent', L('صامتة', 'Silent')]].forEach(function (t) {
    tones.appendChild(btn('cplus-pill' + (p.tone === t[0] ? ' on' : ''), t[1], function () {
      lsSet(NOTIF_KEY, Object.assign(notifPrefs(), { tone: t[0] }));
      paintNotifSettings();
    }));
  });
  box.appendChild(tones);
  box.appendChild(el('label', 'field-label', L('تكرار التذكير', 'Reminder frequency')));
  const freq = el('div', 'cplus-pills');
  [['low', L('مرة يوميًا', 'Once a day')], ['normal', L('المواعيد المعتادة', 'Usual times')], ['high', L('أكثر تكرارًا', 'More often')]].forEach(function (t) {
    freq.appendChild(btn('cplus-pill' + (p.freq === t[0] ? ' on' : ''), t[1], function () {
      lsSet(NOTIF_KEY, Object.assign(notifPrefs(), { freq: t[0] }));
      paintNotifSettings();
    }));
  });
  box.appendChild(freq);
}

export function openPpl() {
  const ui = openOverlay({ label: L('قوالب دفع وسحب وأرجل', 'Push Pull Legs templates') });
  ui.inner.appendChild(el('h2', '', L('قوالب جاهزة: دفع / سحب / أرجل', 'Ready templates: Push / Pull / Legs')));
  PPL.forEach(function (day) {
    const card = el('div', 'cplus-card');
    card.appendChild(el('b', '', L(day.ar, day.en)));
    day.items.forEach(function (it) {
      card.appendChild(el('p', '', L(it.ar, it.en)));
      const steps = L(it.stepsAr.join(' · '), it.stepsEn.join(' · '));
      card.appendChild(el('p', 'cplus-hint', steps));
    });
    ui.inner.appendChild(card);
  });
}

function mealPlans() {
  return lsGet(MEAL_COPY_KEY, {
    a: { name: L('عميل أ', 'Client A'), meals: [L('فول وطعمية', 'Foul and taameya'), L('فراخ مشوية ورز', 'Grilled chicken and rice')] },
    b: { name: L('عميل ب', 'Client B'), meals: [L('زبادي يوناني وشوفان', 'Greek yogurt and oats')] }
  });
}

export function openMealCopy() {
  const ui = openOverlay({ label: L('نسخ خطة الوجبات', 'Copy meal plan') });
  ui.inner.appendChild(el('h2', '', L('نسخ خطة وجبات بين العملاء', 'Copy a meal plan between clients')));
  ui.inner.appendChild(el('p', 'cplus-lead', L('النسخة مستقلة: تعديل نسخة عميل لا يغيّر خطة العميل الآخر.', 'The copy is independent: editing one client plan does not change the other.')));
  const plans = mealPlans();
  Object.keys(plans).forEach(function (id) {
    const card = el('div', 'cplus-card');
    card.appendChild(el('b', '', plans[id].name));
    (plans[id].meals || []).forEach(function (m) { card.appendChild(el('p', 'cplus-hint', m)); });
    ui.inner.appendChild(card);
  });
  ui.inner.appendChild(btn('cplus-main', L('انسخ خطة العميل أ إلى العميل ب', 'Copy client A plan to client B'), function () {
    const next = mealPlans();
    next.b = { name: next.b.name, meals: (next.a.meals || []).slice() };
    lsSet(MEAL_COPY_KEY, next);
    toast(L('نُسخت الخطة كنسخة مستقلة.', 'The plan was copied as an independent copy.'));
    closeOverlay();
    openMealCopy();
  }));
}

function queueItems() {
  const stored = lsGet(QUEUE_KEY, null);
  if (stored) return stored;
  const seed = [
    { id: 'q1', kind: 'injury', nameAr: 'أحمد', nameEn: 'Ahmed', summaryAr: 'ألم ركبة 6/10', summaryEn: 'Knee pain 6/10' },
    { id: 'q2', kind: 'consult', nameAr: 'سارة', nameEn: 'Sara', summaryAr: 'استشارة تغذية بعد التمرين', summaryEn: 'Nutrition consult after training' }
  ];
  lsSet(QUEUE_KEY, seed);
  return seed;
}

export function openQueue() {
  const ui = openOverlay({ label: L('طابور الاستشارة والإصابة', 'Consultation and injury queue') });
  ui.inner.appendChild(el('h2', '', L('طابور الاستشارة والإصابة', 'Consultation and injury queue')));
  queueItems().forEach(function (q) {
    const card = el('div', 'cplus-card');
    card.appendChild(el('b', '', L(q.nameAr, q.nameEn) + ' · ' + (q.kind === 'injury' ? L('إصابة', 'Injury') : L('استشارة', 'Consult'))));
    card.appendChild(el('p', 'cplus-hint', L(q.summaryAr, q.summaryEn)));
    card.appendChild(btn('cplus-main', L('فتح المحادثة داخل التطبيق', 'Open in-app chat'), function () {
      if (window.ADAM_C && window.ADAM_C.openChatWithContext) {
        window.ADAM_C.openChatWithContext({
          title: L(q.nameAr, q.nameEn),
          summary: L(q.summaryAr, q.summaryEn),
          kind: q.kind
        });
      }
    }));
    ui.inner.appendChild(card);
  });
}

function paintCoachHelpers() {
  const coach = document.getElementById('coach-screen');
  const clients = document.getElementById('clients-screen');
  const host = (coach && !coach.classList.contains('hidden')) ? coach : clients;
  if (!host) return;
  if (document.getElementById('cplus-coach-helpers')) return;
  const box = el('div', 'cplus-card');
  box.id = 'cplus-coach-helpers';
  box.appendChild(el('b', '', L('مساعدات المتخصص', 'Specialist helpers')));
  box.appendChild(btn('cplus-sec', L('نسخ خطة الوجبات', 'Copy meal plan'), openMealCopy));
  box.appendChild(btn('cplus-sec', L('طابور الاستشارة والإصابة', 'Consultation and injury queue'), openQueue));
  host.appendChild(box);
}

function paintClientHelpers() {
  const train = document.getElementById('client-training');
  if (train && !document.getElementById('cplus-open-ppl')) {
    const b = btn('cplus-sec cplus-entry', L('قوالب دفع / سحب / أرجل', 'Push / Pull / Legs templates'), openPpl);
    b.id = 'cplus-open-ppl';
    train.appendChild(b);
  }
  const injury = document.getElementById('injury-screen');
  if (injury && !document.getElementById('cplus-injury-chat')) {
    const b = btn('cplus-main', L('فتح المحادثة داخل التطبيق', 'Open in-app chat'), function () {
      if (window.ADAM_C && window.ADAM_C.openChatWithContext) {
        window.ADAM_C.openChatWithContext({
          title: L('بلاغ إصابة', 'Injury report'),
          summary: L('ملخص الإصابة دون الملاحظات الطبية الخاصة.', 'Injury summary without private medical notes.'),
          kind: 'injury'
        });
      }
    });
    b.id = 'cplus-injury-chat';
    injury.appendChild(b);
  }
  const chatBtn = document.getElementById('cplus-injury-chat');
  if (chatBtn) chatBtn.textContent = L('فتح المحادثة داخل التطبيق', 'Open in-app chat');
}

function paintAll() {
  paintHomeCheckin();
  paintRehabPain();
  paintNotifSettings();
  paintCoachHelpers();
  paintClientHelpers();
}

export function bootSafeHelpers() {
  paintAll();
  setInterval(paintAll, 1400);
  onLang(paintAll);
  window.ADAM_C = window.ADAM_C || {};
  window.ADAM_C.openPpl = openPpl;
  window.ADAM_C.openMealCopy = openMealCopy;
  window.ADAM_C.openQueue = openQueue;
  window.ADAM_C.openInjuryExtras = function () {
    const ui = openOverlay({ label: L('بلاغ إصابة', 'Injury report') });
    ui.inner.appendChild(el('h2', '', L('بلاغ إصابة', 'Injury report')));
    ui.inner.appendChild(el('p', 'cplus-lead', L('الألم مرتفع. سجّل الشدة وتاريخ البداية وملاحظات الأخصائي.', 'Pain is high. Record severity, onset date, and specialist notes.')));
  };
}
