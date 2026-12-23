/*
 * صفحات التخصصات تحت الكاروسيل.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من initSpecPages().
 */
import { specialtyName, specialtyIconSvg } from '../providers.js';

let REHAB_TEMPLATES, FOOD_LIBRARY, t, localiseReps, WELCOME_PILLAR_KEYS, getLang;

export function initSpecPages(deps) {
  ({ REHAB_TEMPLATES, FOOD_LIBRARY, t, localiseReps, WELCOME_PILLAR_KEYS, getLang } = deps);
}

export let currentWelcomePillar = 'training';

/*
 * كل تخصص له صفحة: اسمه، شكل البرنامج اللي هيتكتبله، وتلات عيّنات
 * حقيقية من مكتبة التطبيق. الصفحات فوق بعض والواحدة بتتقلب لما
 * تدوس على تخصصها في الكاروسيل.
 * ده بقى مكان تلات أقسام كانت منفصلة: "كل حاجة في مكان واحد"،
 * "لمحة من المكتبة"، و"شكل البرنامج" — نفس المعلومة في مساحة واحدة
 * وكلام أقل بكتير.
 */
export function renderSpecPages() {
  const root = document.getElementById('specpages');
  if (!root) return;

  root.innerHTML = '';

  WELCOME_PILLAR_KEYS.forEach(function (key) {
    const page = document.createElement('article');
    page.className = 'specpage';
    page.setAttribute('data-pillar', key);

    const head = document.createElement('div');
    head.className = 'specpage-head';
    head.innerHTML = '<span class="specpage-dot spd-' + key + '"></span>'
      + '<span class="specpage-title">' + t('welcome_program_title_' + key) + '</span>';
    page.appendChild(head);

    // شكل البرنامج — سطور قصيرة زي ما بتظهر جوه التطبيق
    const preview = welcomeProgramPreview(key);
    const rows = document.createElement('div');
    rows.className = 'specpage-rows';
    preview.lines.slice(0, 4).forEach(function (line, i) {
      if (!line) return;
      const row = document.createElement('div');
      row.className = 'specpage-row';
      row.style.animationDelay = (i * 0.06) + 's';
      row.innerHTML = '<span class="specpage-tick"></span><span>' + localiseReps(line) + '</span>';
      rows.appendChild(row);
    });
    page.appendChild(rows);

    // عيّنات حقيقية من المكتبة
    const chips = document.createElement('div');
    chips.className = 'specpage-chips';
    welcomeSampleItems(key).slice(0, 3).forEach(function (item) {
      const chip = document.createElement('span');
      chip.className = 'specpage-chip';
      chip.innerHTML = item.icon + '<span>' + item.name + '</span>';
      chips.appendChild(chip);
    });
    page.appendChild(chips);

    root.appendChild(page);
  });

  showSpecPage(currentWelcomePillar);
}

export function showSpecPage(pillarKey) {
  const root = document.getElementById('specpages');
  if (!root) return;
  currentWelcomePillar = pillarKey;

  const pages = root.querySelectorAll('.specpage');
  const order = WELCOME_PILLAR_KEYS.indexOf(pillarKey);

  let front = null;

  pages.forEach(function (page, i) {
    const offset = ((i - order) % pages.length + pages.length) % pages.length;
    page.classList.toggle('specpage-front', offset === 0);
    page.style.zIndex = String(40 - offset);
    page.style.opacity = offset < 3 ? String(1 - offset * 0.32) : '0';
    page.style.transform = 'translateY(' + (offset * 9) + 'px) scale(' + (1 - offset * 0.04) + ')';
    page.style.pointerEvents = offset === 0 ? 'auto' : 'none';
    if (offset === 0) front = page;
  });

  /*
   * الصندوق بياخد ارتفاع الصفحة اللي قدام بالظبط. قبل كده كان
   * ارتفاعه ثابت، فالتخصص اللي محتواه أطول (التأهيل مثلاً) كان
   * بيتقص من تحت ويبان ناقص.
   */
  if (front) {
    const needed = front.scrollHeight;
    root.style.minHeight = (needed + 20) + 'px';
  }
}

/* التخصص اللي في الكاروسيل بيحدد الصفحة اللي قدام */
export function renderWelcomePillarDetail(pillarKey) {
  showSpecPage(pillarKey);
}

function renderWelcomeTour(pillarKey) {
  showSpecPage(pillarKey);
}

function wpIcon(innerPaths) {
  return '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + innerPaths + '</svg>';
}

const WP_TRAINING_ICON = '<rect x="2" y="9" width="3" height="6" rx="1"></rect><rect x="19" y="9" width="3" height="6" rx="1"></rect><line x1="5" y1="12" x2="19" y2="12"></line><rect x="6" y="7" width="2.5" height="10" rx="1"></rect><rect x="15.5" y="7" width="2.5" height="10" rx="1"></rect>';
const WP_REHAB_ICON = '<rect x="3" y="9" width="18" height="6" rx="3"></rect><line x1="10" y1="9" x2="10" y2="15"></line><line x1="14" y1="9" x2="14" y2="15"></line>';
const WP_NUTRITION_ICON = '<path d="M12 8.5c-2.8 0-5 2.3-5 5.8 0 3 2.1 5.7 4 5.7.8 0 1.2-.4 1.9-.4.7 0 1.1.4 1.9.4 1.7 0 3.7-2.4 3.9-5.1.2-2.7-1.5-4.6-3.4-5"></path><path d="M12 8.5V6.3c0-.9.7-1.8 2-2"></path>';

function welcomeSampleItems(pillarKey) {
  if (pillarKey === 'rehab') {
    const template = REHAB_TEMPLATES[0];
    const phase = template && template.phases[0];
    if (!phase) return [];
    return phase.exercises.slice(0, 4).map(function (exercise) {
      return {
        icon: wpIcon(WP_REHAB_ICON),
        name: exercise.name[getLang()],
        detail: exercise.sets + '×' + exercise.reps
      };
    });
  }

  if (pillarKey === 'nutrition') {
    const picks = ['chicken_breast', 'rice_white', 'banana', 'olive_oil'];
    return picks.map(function (id) {
      const item = FOOD_LIBRARY.filter(function (f) { return f.id === id; })[0];
      if (!item) return null;
      return {
        icon: wpIcon(WP_NUTRITION_ICON),
        name: item[getLang()],
        detail: item.c + ' ' + t('kcal_100g')
      };
    }).filter(Boolean);
  }

  if (pillarKey === 'medical') {
    /*
     * كل تخصص ليه سطره الخاص. قبل كده كانوا الأربعة بنفس الجملة
     * بالظبط ("استشارة متخصصة عن طريق الشات") — تكرار مش بيضيف حاجة
     * للزائر ولا بيفرّقله بين التخصصات
     */
    const picks = ['physio', 'ortho', 'sports_medicine', 'psychologist'];
    return picks.map(function (key) {
      return {
        icon: specialtyIconSvg(key),
        name: specialtyName(key, getLang()),
        detail: t('medical_case_' + key)
      };
    });
  }

  // training (الافتراضي)
  return [1, 2, 3, 4].map(function (n) {
    return {
      icon: wpIcon(WP_TRAINING_ICON),
      name: t('welcome_sample_ex_' + n + '_name'),
      detail: t('welcome_sample_ex_' + n + '_detail')
    };
  });
}

function welcomeProgramPreview(pillarKey) {
  if (pillarKey === 'rehab') {
    const template = REHAB_TEMPLATES[0];
    const phase = template && template.phases[0];
    if (!phase) return { title: '', lines: [] };
    return {
      title: template.name[getLang()] + ' — ' + phase.name[getLang()],
      lines: phase.exercises.slice(0, 4).map(function (exercise) {
        return exercise.name[getLang()] + ' — ' + exercise.sets + '×' + exercise.reps;
      })
    };
  }

  if (pillarKey === 'nutrition') {
    const meals = [
      { slotKey: 'meal_breakfast', foodId: 'oats' },
      { slotKey: 'meal_lunch', foodId: 'chicken_breast' },
      { slotKey: 'meal_dinner', foodId: 'fish_tilapia' },
      { slotKey: 'meal_snack', foodId: 'banana' }
    ];
    return {
      title: t('welcome_program_title_nutrition'),
      lines: meals.map(function (meal) {
        const item = FOOD_LIBRARY.filter(function (f) { return f.id === meal.foodId; })[0];
        if (!item) return t(meal.slotKey);
        return t(meal.slotKey) + ' — ' + item[getLang()] + ' (' + item.c + ' ' + t('kcal_100g') + ')';
      })
    };
  }

  if (pillarKey === 'medical') {
    return {
      title: t('welcome_program_title_medical'),
      lines: [1, 2, 3, 4].map(function (n) { return t('welcome_medical_step_' + n); })
    };
  }

  // training (الافتراضي)
  return {
    title: t('welcome_program_day_title'),
    lines: [1, 2, 3, 4].map(function (n) { return t('welcome_program_line_' + n); })
  };
}
