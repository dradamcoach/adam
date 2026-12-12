/*
 * ADAM: دليل مطاعم مصر (أفضل طلب لكل هدف: تنشيف، بناء عضلات، متوازن)
 *
 * - السلاسل: القيم من جداول السلسلة نفسها. ماكدونالدز من جداول ماكدونالدز مصر،
 *   والباقي من جداول السلسلة المنشورة في أسواق أخرى (المصدر مكتوب على كل مطعم).
 * - الأكل المصري (فول وطعمية، كشري، شاورما وكبدة، مشويات): لا توجد قيم منشورة،
 *   فهي تقديرات من ADAM محسوبة من مكونات الحصة، ومكتوب عليها «تقدير».
 * - زر «سجّل الطلب في أكلي» يستخدم window.__adamScan.addFood من app.js (للعميل فقط).
 * - يفتح من مربع «مطاعم مصر» في الرئيسية ومن زر في نافذة اختيار الأكل.
 *
 * لا يغيّر قواعد Firestore ولا يكتب إلا في سجل أكل العميل عبر app.js.
 */
(function () {
  'use strict';

  /* ------------------------------------------------------------ المصادر */
  var SRC = {
    mcd: { kind: 'eg', ar: 'جداول القيم الغذائية الرسمية لماكدونالدز مصر', en: 'McDonald’s Egypt official nutrition tables', url: 'https://www.mcdonalds.eg/Cms_Data/Contents/En/Media/pdfs/Nutrition/Nutrition-Facts-A402.pdf' },
    kfc: { kind: 'brand', ar: 'قيم KFC المنشورة في بريطانيا وأمريكا', en: 'KFC’s published values (UK and US)', url: 'https://www.kfc.com/full-nutrition-guide' },
    hardees: { kind: 'brand', ar: 'قيم هارديز المنشورة في أمريكا', en: 'Hardee’s published values (US)', url: 'https://www.hardees.com/nutritional-info' },
    bk: { kind: 'brand', ar: 'قيم برجر كينج المنشورة في بريطانيا', en: 'Burger King’s published values (UK)', url: '' },
    dominos: { kind: 'brand', ar: 'قيم دومينوز المنشورة في بريطانيا (بيتزا وسط، 8 شرائح)', en: 'Domino’s published values (UK, medium pizza, 8 slices)', url: 'https://dominos.a.bigcontent.io/v1/static/nutrition_pizzas' },
    subway: { kind: 'brand', ar: 'قيم صب واي المنشورة لمنطقة البحر المتوسط (مارس 2026)', en: 'Subway’s published values for the Mediterranean region (March 2026)', url: 'https://www.subway.com/en-cy/-/media/Cyprus/Documents/Nutrition/MED-Nutritional-Information-C2-2026-ENG.pdf' },
    est: { kind: 'est', ar: 'تقدير من ADAM محسوب من مكونات الحصة المعتادة', en: 'ADAM estimate, calculated from the usual portion’s ingredients', url: '' }
  };

  /* ------------------------------------------------------------ البيانات
     i: الأصناف { الاسم [عربي، إنجليزي]، k سعرات، p بروتين، c كارب، f دهون (جم)، g وزن تقريبي للسجل }
     o: الطلبات لكل هدف { items: [[صنف، عدد]]، tip: [عربي، إنجليزي] } */
  var R = [
    {
      id: 'mcd', type: 'chain', src: 'mcd',
      name: ['ماكدونالدز', 'McDonald’s'],
      i: {
        caesar: { n: ['سلطة سيزر بالدجاج (بدون صلصة)', 'Chicken Caesar Salad (no dressing)'], k: 129, p: 18.3, c: 4.8, f: 4.7, g: 212 },
        vin: { n: ['صلصة الخل (فينيجريت)', 'Vinaigrette dressing'], k: 38, p: 0.3, c: 9, f: 0.1, g: 50 },
        beef: { n: ['بيف برجر', 'Beefburger'], k: 252, p: 14.1, c: 33.1, f: 9.4, g: 103 },
        mcdouble: { n: ['ماك دبل', 'McDouble'], k: 386, p: 25.5, c: 35.1, f: 21.1, g: 161 },
        gcp: { n: ['جراند تشيكن بريمير', 'Grand Chicken Premier'], k: 855, p: 47.1, c: 69.4, f: 44.1, g: 312 },
        fish: { n: ['فيليه أو فيش', 'Filet-O-Fish'], k: 392, p: 18.6, c: 40.7, f: 17, g: 152 }
      },
      o: {
        cut: { items: [['caesar', 1], ['vin', 1], ['beef', 1]], tip: ['اختر صلصة الخل بدل صلصة السيزر، فصلصة السيزر تضيف 184 سعرة. اطلب ماءً أو مشروبًا بلا سكر، واترك البطاطس.', 'Pick the vinaigrette instead of Caesar dressing, which adds 184 kcal. Drink water or a sugar-free drink, and skip the fries.'] },
        bal: { items: [['mcdouble', 1], ['caesar', 1], ['vin', 1]], tip: ['إذا احتجت كاربًا أكثر في يوم التمرين، فالبطاطس الصغيرة تضيف 351 سعرة.', 'If you need more carbs on a training day, small fries add 351 kcal.'] },
        bulk: { items: [['gcp', 1], ['caesar', 1]], tip: ['وجبة غنية بالبروتين. يمكنك بدلًا منها اختيار فيليه أو فيش مرتين.', 'A high-protein meal. You can swap it for two Filet-O-Fish.'] }
      }
    },
    {
      id: 'kfc', type: 'chain', src: 'kfc',
      name: ['كنتاكي', 'KFC'],
      i: {
        breast: { n: ['صدر أوريجينال (قطعة)', 'Original Recipe breast (1 piece)'], k: 390, p: 39, c: 11, f: 21, g: 160 },
        drum: { n: ['دبوس أوريجينال (قطعة)', 'Original Recipe drumstick (1 piece)'], k: 130, p: 12, c: 4, f: 8, g: 60 },
        zinger: { n: ['زنجر ساندويتش', 'Zinger sandwich'], k: 468, p: 23, c: 43, f: 22, g: 200 },
        twister: { n: ['تويستر', 'Twister'], k: 520, p: 28.4, c: 46.1, f: 24, g: 230 }
      },
      o: {
        cut: { items: [['breast', 1], ['drum', 1]], tip: ['اطلب أوريجينال لا كرسبي، وإزالة الجلد المقلي تقلل الدهون كثيرًا. سلطة الكول سلو تضيف 150 سعرة أغلبها دهون.', 'Order Original, not crispy; removing the fried skin cuts a lot of fat. Coleslaw adds 150 kcal, mostly fat.'] },
        bal: { items: [['twister', 1], ['drum', 1]], tip: ['اترك البطاطس والمشروب الغازي العادي.', 'Skip the fries and regular soft drink.'] },
        bulk: { items: [['zinger', 1], ['breast', 1]], tip: ['وجبة مناسبة بعد التمرين. الأرز أو البطاطس تزيد الكارب إن احتجت.', 'Good after training. Add rice or fries if you need more carbs.'] }
      }
    },
    {
      id: 'hardees', type: 'chain', src: 'hardees',
      name: ['هارديز', 'Hardee’s'],
      i: {
        mush: { n: ['ماشروم آند سويس', 'Mushroom & Swiss'], k: 580, p: 31, c: 40, f: 38, g: 215 },
        famous: { n: ['فيمس ستار', 'Famous Star'], k: 580, p: 28, c: 43, f: 39, g: 254 },
        super: { n: ['سوبر ستار', 'Super Star'], k: 850, p: 49, c: 43, f: 60, g: 341 }
      },
      o: {
        cut: { items: [['mush', 1]], tip: ['لا يوجد خيار خفيف حقًا هنا، فاجعلها وجبتك الحرة. اطلبه بلا مايونيز، ولا تضف بطاطس.', 'There is no truly light option here, so make it your free meal. Order it without mayo and skip the fries.'] },
        bal: { items: [['famous', 1]], tip: ['اطلبه بلا مايونيز لتقليل الدهون، واشرب ماءً.', 'Order it without mayo to cut fat, and drink water.'] },
        bulk: { items: [['super', 1]], tip: ['بروتين عالٍ، لكن الدهون عالية أيضًا، فلا تجعلها عادة يومية.', 'High protein, but high fat too, so don’t make it a daily habit.'] }
      }
    },
    {
      id: 'bk', type: 'chain', src: 'bk',
      name: ['برجر كينج', 'Burger King'],
      i: {
        jr: { n: ['ووبر جونيور', 'Whopper Jr'], k: 300, p: 14, c: 28, f: 15, g: 143 },
        whopper: { n: ['ووبر', 'Whopper'], k: 595, p: 29, c: 53, f: 30, g: 287 },
        royale: { n: ['تشيكن رويال', 'Chicken Royale'], k: 568, p: 23, c: 52, f: 29, g: 217 }
      },
      o: {
        cut: { items: [['jr', 1]], tip: ['وجبة صغيرة، فأكمل البروتين في وجبتك التالية. اطلبه بلا مايونيز.', 'A small meal, so top up protein at your next meal. Order it without mayo.'] },
        bal: { items: [['whopper', 1]], tip: ['اترك البطاطس، واشرب ماءً أو مشروبًا بلا سكر.', 'Skip the fries and drink water or a sugar-free drink.'] },
        bulk: { items: [['whopper', 1], ['jr', 1]], tip: ['الووبر أعلى بروتينًا من تشيكن رويال بسعرات قريبة.', 'The Whopper has more protein than the Chicken Royale for similar calories.'] }
      }
    },
    {
      id: 'dominos', type: 'chain', src: 'dominos',
      name: ['دومينوز بيتزا', 'Domino’s Pizza'],
      i: {
        thin: { n: ['شريحة مارجريتا رقيقة (وسط)', 'Margherita slice, thin crust (medium)'], k: 157, p: 7.1, c: 16.4, f: 6.9, g: 60 },
        classic: { n: ['شريحة مارجريتا عادية (وسط)', 'Margherita slice, classic crust (medium)'], k: 202, p: 8.4, c: 25.1, f: 7.5, g: 75 }
      },
      o: {
        cut: { items: [['thin', 2]], tip: ['العجينة الرقيقة أقل سعرات. إضافة الدجاج تزيد البروتين، وتجنب الصلصات الكريمية.', 'Thin crust has fewer calories. Adding chicken raises protein; avoid creamy sauces.'] },
        bal: { items: [['thin', 3]], tip: ['أضف سلطة خضراء إن وجدت.', 'Add a green salad if available.'] },
        bulk: { items: [['classic', 4]], tip: ['اختر إضافات بروتين مثل الدجاج بدل اللحوم المصنعة.', 'Choose protein toppings like chicken instead of processed meats.'] }
      }
    },
    {
      id: 'subway', type: 'chain', src: 'subway',
      name: ['صب واي', 'Subway'],
      i: {
        chicken: { n: ['صدر دجاج 15 سم', 'Chicken breast, 15 cm'], k: 280, p: 22, c: 41, f: 3, g: 213 },
        tuna: { n: ['تونة 15 سم', 'Tuna, 15 cm'], k: 363, p: 21, c: 42, f: 12, g: 231 },
        teri30: { n: ['دجاج ترياكي 30 سم', 'Chicken Teriyaki, 30 cm'], k: 598, p: 44, c: 88, f: 8, g: 462 }
      },
      o: {
        cut: { items: [['chicken', 1]], tip: ['خضار كثيرة، بلا جبن، وصوص خفيف مثل الخردل.', 'Lots of vegetables, no cheese, and a light sauce such as mustard.'] },
        bal: { items: [['tuna', 1]], tip: ['التونة أعلى دهونًا من الدجاج، فاختر صوصًا خفيفًا.', 'Tuna has more fat than chicken, so choose a light sauce.'] },
        bulk: { items: [['teri30', 1]], tip: ['ساندويتش 30 سم يساوي ضعف قيم 15 سم. اطلب لحمًا مضاعفًا لبروتين أعلى.', 'A 30 cm sub is double the 15 cm values. Ask for double meat for more protein.'] }
      }
    },
    {
      id: 'foul', type: 'eg', src: 'est',
      name: ['فول وطعمية', 'Foul and falafel'],
      ex: ['مثل جاد وزووبا', 'e.g. Gad, Zooba'],
      i: {
        foul: { n: ['ساندويتش فول (عيش بلدي)', 'Foul sandwich (baladi bread)'], k: 330, p: 14, c: 55, f: 6, g: 170 },
        taam: { n: ['ساندويتش طعمية بالطحينة والسلطة', 'Falafel sandwich with tahini and salad'], k: 515, p: 19, c: 62, f: 22, g: 175 },
        egg: { n: ['بيضة مسلوقة', 'Boiled egg'], k: 78, p: 6.3, c: 0.6, f: 5.3, g: 50 },
        salad: { n: ['سلطة خضراء', 'Green salad'], k: 30, p: 1.3, c: 6, f: 0.3, g: 150 }
      },
      o: {
        cut: { items: [['foul', 1], ['egg', 2], ['salad', 1]], tip: ['اطلب الفول بزيت قليل، وتجنب البطاطس والباذنجان المقلي.', 'Ask for foul with little oil, and avoid fried potatoes and eggplant.'] },
        bal: { items: [['foul', 2], ['egg', 1]], tip: ['الفول مصدر جيد للألياف والبروتين النباتي.', 'Foul is a good source of fibre and plant protein.'] },
        bulk: { items: [['foul', 1], ['taam', 1], ['egg', 2]], tip: ['أضف كوب لبن أو زبادي لرفع البروتين.', 'Add a cup of milk or yoghurt to raise protein.'] }
      }
    },
    {
      id: 'koshary', type: 'eg', src: 'est',
      name: ['كشري', 'Koshary'],
      ex: ['مثل أبو طارق وكشري التحرير', 'e.g. Abou Tarek, Koshary El Tahrir'],
      i: {
        small: { n: ['كشري طبق صغير', 'Koshary, small plate'], k: 585, p: 18, c: 89, f: 18, g: 400 },
        large: { n: ['كشري طبق كبير', 'Koshary, large plate'], k: 880, p: 27, c: 134, f: 27, g: 600 },
        salad: { n: ['سلطة خضراء', 'Green salad'], k: 30, p: 1.3, c: 6, f: 0.3, g: 150 }
      },
      o: {
        cut: { items: [['small', 1], ['salad', 1]], tip: ['اطلب العدس والحمص زيادة والبصل المقلي قليلًا. الكشري غني بالكارب وقليل البروتين، فاجعله مرة في الأسبوع أثناء التنشيف.', 'Ask for extra lentils and chickpeas and less fried onion. Koshary is high in carbs and low in protein, so keep it to once a week while cutting.'] },
        bal: { items: [['small', 1]], tip: ['وجبة مناسبة بعد التمرين لأنها غنية بالكارب.', 'A good post-training meal because it is rich in carbs.'] },
        bulk: { items: [['large', 1]], tip: ['البروتين قليل، فأكمله بلبن أو زبادي أو بيضتين في وجبة قريبة.', 'Protein is low, so top it up with milk, yoghurt or two eggs at a nearby meal.'] }
      }
    },
    {
      id: 'shawarma', type: 'eg', src: 'est',
      name: ['شاورما وكبدة', 'Shawarma and liver'],
      ex: ['محلات الشاورما والكبدة الإسكندراني', 'Shawarma and Alexandrian liver shops'],
      i: {
        shaw: { n: ['ساندويتش شاورما فراخ بالثومية', 'Chicken shawarma sandwich with garlic sauce'], k: 480, p: 30, c: 39, f: 23, g: 200 },
        shawnt: { n: ['ساندويتش شاورما فراخ بلا ثومية', 'Chicken shawarma sandwich, no garlic sauce'], k: 380, p: 30, c: 38, f: 12, g: 185 },
        kebda: { n: ['ساندويتش كبدة إسكندراني', 'Alexandrian liver sandwich'], k: 385, p: 29, c: 39, f: 12, g: 160 },
        salad: { n: ['سلطة خضراء', 'Green salad'], k: 30, p: 1.3, c: 6, f: 0.3, g: 150 }
      },
      o: {
        cut: { items: [['kebda', 1], ['salad', 1]], tip: ['الكبدة غنية بالبروتين والحديد. الثومية تضيف دهونًا كثيرة، فاطلبها جانبًا.', 'Liver is rich in protein and iron. Garlic sauce adds a lot of fat, so ask for it on the side.'] },
        bal: { items: [['shawnt', 1], ['kebda', 1]], tip: ['اطلب الشاورما في عيش بلدي أو صاج بدل الفينو إن وجد.', 'Ask for the shawarma in baladi or saj bread instead of a soft roll if available.'] },
        bulk: { items: [['shaw', 1], ['shawnt', 1], ['kebda', 1]], tip: ['وجبة كبيرة، ويمكنك تقسيمها على وجبتين.', 'A big meal; you can split it across two meals.'] }
      }
    },
    {
      id: 'grill', type: 'eg', src: 'est',
      name: ['مشويات', 'Grills'],
      ex: ['محلات المشويات والفراخ المشوية', 'Grill houses and grilled chicken shops'],
      i: {
        qbns: { n: ['ربع فرخة صدر مشوي بلا جلد', 'Quarter grilled chicken breast, skinless'], k: 248, p: 46, c: 0, f: 5.4, g: 150 },
        qb: { n: ['ربع فرخة صدر مشوي بالجلد', 'Quarter grilled chicken breast, with skin'], k: 296, p: 44.7, c: 0, f: 11.7, g: 150 },
        kofta: { n: ['كفتة مشوية (ربع كيلو قبل الشوي)', 'Grilled kofta (250 g raw)'], k: 450, p: 36, c: 5, f: 32, g: 180 },
        rice: { n: ['طبق أرز أبيض', 'Plate of white rice'], k: 330, p: 5.4, c: 56, f: 8.6, g: 200 },
        bread: { n: ['رغيف عيش بلدي', 'Baladi bread, 1 loaf'], k: 245, p: 8, c: 50, f: 1.4, g: 90 },
        breadh: { n: ['نصف رغيف عيش بلدي', 'Baladi bread, half loaf'], k: 122, p: 4, c: 25, f: 0.7, g: 45 },
        tahina: { n: ['طحينة (ملعقتان كبيرتان)', 'Tahini sauce (2 tablespoons)'], k: 120, p: 3.5, c: 4, f: 10, g: 30 },
        salad: { n: ['سلطة خضراء', 'Green salad'], k: 30, p: 1.3, c: 6, f: 0.3, g: 150 }
      },
      o: {
        cut: { items: [['qbns', 1], ['salad', 1], ['breadh', 1]], tip: ['أفضل اختيار للتنشيف في أي مطعم: بروتين عالٍ ودهون قليلة.', 'The best cutting choice anywhere: high protein and low fat.'] },
        bal: { items: [['kofta', 1], ['salad', 1], ['breadh', 1]], tip: ['الكفتة أعلى دهونًا من الفراخ، فلا تضف الطحينة هنا.', 'Kofta has more fat than chicken, so skip the tahini here.'] },
        bulk: { items: [['qb', 1], ['rice', 1], ['bread', 1], ['tahina', 1]], tip: ['وجبة متكاملة بعد التمرين: بروتين وكارب.', 'A complete post-training meal: protein and carbs.'] }
      }
    }
  ];

  /* ------------------------------------------------------------ النصوص */
  var TX = {
    ar: {
      title: 'مطاعم مصر: أفضل طلب لهدفك',
      sub: 'اختر هدفك، ثم المطعم، لترى الطلب المقترح وقيمه.',
      tile: 'مطاعم مصر',
      open_btn: 'من مطعم',
      cut: 'تنشيف', bal: 'متوازن', bulk: 'بناء عضلات',
      cut_d: 'سعرات أقل وبروتين أعلى.',
      bal_d: 'وجبة معتدلة للحفاظ على الوزن.',
      bulk_d: 'سعرات وبروتين أعلى، ويفضَّل بعد التمرين.',
      chains: 'سلاسل المطاعم',
      egypt: 'الأكل المصري',
      order: 'الطلب المقترح',
      total: 'الإجمالي',
      kcal: 'سعرة', p: 'بروتين', c: 'كارب', f: 'دهون', g: 'جم',
      tip: 'نصيحة',
      src: 'مصدر القيم',
      src_open: 'افتح المصدر',
      badge_eg: 'قيم رسمية لمصر',
      badge_brand: 'قيم السلسلة',
      badge_est: 'تقدير',
      note_brand: 'قيم السلسلة المنشورة خارج مصر، وقد تختلف الوصفة والحجم في مصر قليلًا.',
      note_est: 'تقديرات تقريبية (قد تختلف 20% زيادة أو نقصًا) لأن المطاعم لا تنشر قيمها.',
      meal: 'الوجبة',
      log: 'سجّل الطلب في أكلي',
      logged: 'تم تسجيل الطلب في أكل اليوم',
      need_client: 'التسجيل متاح من حساب العميل نفسه.',
      back: 'رجوع',
      close: 'إغلاق',
      foot: 'اشرب ماءً أو مشروبًا بلا سكر مع أي وجبة، فالمشروبات الغازية العادية تضيف سكرًا كثيرًا.'
    },
    en: {
      title: 'Egypt restaurants: the best order for your goal',
      sub: 'Pick your goal, then a restaurant, to see the suggested order and its values.',
      tile: 'Egypt restaurants',
      open_btn: 'From a restaurant',
      cut: 'Cutting', bal: 'Balanced', bulk: 'Muscle gain',
      cut_d: 'Fewer calories, more protein.',
      bal_d: 'A moderate meal to maintain weight.',
      bulk_d: 'More calories and protein, best after training.',
      chains: 'Restaurant chains',
      egypt: 'Egyptian food',
      order: 'Suggested order',
      total: 'Total',
      kcal: 'kcal', p: 'Protein', c: 'Carbs', f: 'Fat', g: 'g',
      tip: 'Tip',
      src: 'Values source',
      src_open: 'Open the source',
      badge_eg: 'Official Egypt values',
      badge_brand: 'Chain values',
      badge_est: 'Estimate',
      note_brand: 'The chain’s values published outside Egypt; the recipe and size in Egypt may differ slightly.',
      note_est: 'Approximate estimates (may be 20% higher or lower) because these restaurants don’t publish values.',
      meal: 'Meal',
      log: 'Log this order in My food',
      logged: 'Order logged in today’s food',
      need_client: 'Logging works from the client’s own account.',
      back: 'Back',
      close: 'Close',
      foot: 'Drink water or a sugar-free drink with any meal; regular soft drinks add a lot of sugar.'
    }
  };

  var GOALS = ['cut', 'bal', 'bulk'];
  var GOAL_KEY = 'adamrest:goal';

  function lang() {
    try { if (window.__adamScan) return window.__adamScan.lang() === 'en' ? 'en' : 'ar'; } catch (e) { /* تجاهل */ }
    return document.documentElement.lang === 'en' ? 'en' : 'ar';
  }
  function L() { return lang() === 'en' ? 1 : 0; }
  function T(k) { var l = lang(); return (TX[l] && TX[l][k]) || TX.ar[k] || k; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function r0(n) { return Math.round(Number(n) || 0); }
  function r1(n) { return Math.round((Number(n) || 0) * 10) / 10; }
  var goalMem = '';
  function getGoal() {
    var g = goalMem;
    if (!g) { try { g = localStorage.getItem(GOAL_KEY) || ''; } catch (e) { g = ''; } }
    return GOALS.indexOf(g) >= 0 ? g : 'cut';
  }
  function setGoal(g) { goalMem = g; try { localStorage.setItem(GOAL_KEY, g); } catch (e) { /* تجاهل */ } }
  function byId(id) { for (var i = 0; i < R.length; i++) if (R[i].id === id) return R[i]; return null; }

  function orderTotal(r, goal) {
    var t = { k: 0, p: 0, c: 0, f: 0 };
    r.o[goal].items.forEach(function (it) {
      var x = r.i[it[0]]; var q = it[1];
      t.k += x.k * q; t.p += x.p * q; t.c += x.c * q; t.f += x.f * q;
    });
    return t;
  }

  /* ------------------------------------------------------------ الواجهة */
  function css() {
    if (document.getElementById('adam-rest-css')) return;
    var st = document.createElement('style');
    st.id = 'adam-rest-css';
    st.textContent = [
      '#adam-rest{position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.72);display:flex;align-items:flex-end;justify-content:center}',
      '#adam-rest.hidden{display:none}',
      '#adam-rest .ar-sheet{width:100%;max-width:560px;max-height:94vh;overflow:auto;background:var(--surface,#0f1213);color:var(--ink,#f3f5f4);border-radius:20px 20px 0 0;border:1px solid var(--line,rgba(255,255,255,.08));padding:14px 16px 24px;box-sizing:border-box}',
      '#adam-rest .ar-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:6px}',
      '#adam-rest .ar-head b{font-size:16px}',
      '#adam-rest .ar-x,#adam-rest .ar-back{min-width:34px;height:34px;border-radius:999px;border:1px solid var(--line,rgba(255,255,255,.1));background:transparent;color:inherit;font:inherit;font-size:14px;cursor:pointer;padding:0 10px}',
      '#adam-rest .ar-x{font-size:18px;padding:0}',
      '#adam-rest .ar-sub{font-size:13px;opacity:.75;margin:0 0 10px}',
      '#adam-rest .ar-goals{display:flex;gap:6px;margin:6px 0 4px}',
      '#adam-rest .ar-goal{flex:1;padding:9px 6px;border-radius:999px;border:1px solid var(--line,rgba(255,255,255,.12));background:transparent;color:inherit;font:inherit;font-size:14px;cursor:pointer}',
      '#adam-rest .ar-goal.on{background:var(--brand,#22c55e);color:#04130a;border-color:transparent;font-weight:700}',
      '#adam-rest .ar-gd{font-size:12px;opacity:.7;margin:4px 2px 10px}',
      '#adam-rest .ar-sec{font-size:13px;font-weight:700;color:var(--brand,#22c55e);margin:14px 2px 6px}',
      '#adam-rest .ar-list{display:grid;grid-template-columns:1fr 1fr;gap:8px}',
      '#adam-rest .ar-r{display:block;text-align:start;padding:11px 12px;border-radius:14px;border:1px solid var(--line,rgba(255,255,255,.1));background:rgba(255,255,255,.03);color:inherit;font:inherit;cursor:pointer}',
      '#adam-rest .ar-r b{display:block;font-size:15px;margin-bottom:2px}',
      '#adam-rest .ar-r small{display:block;font-size:12px;opacity:.7}',
      '#adam-rest .ar-r .ar-kc{display:block;font-size:13px;margin-top:6px;color:var(--brand,#22c55e)}',
      '#adam-rest .ar-badge{display:inline-block;font-size:11px;padding:2px 8px;border-radius:999px;border:1px solid var(--line,rgba(255,255,255,.14));opacity:.85;margin-top:4px}',
      '#adam-rest .ar-badge.est{border-color:rgba(255,159,67,.6);color:#ffb26b}',
      '#adam-rest .ar-badge.eg{border-color:rgba(34,197,94,.6);color:var(--brand,#22c55e)}',
      '#adam-rest .ar-card{border:1px solid var(--line,rgba(255,255,255,.1));border-radius:16px;padding:12px;margin-top:10px;background:rgba(255,255,255,.03)}',
      '#adam-rest .ar-card h3{margin:0 0 8px;font-size:15px}',
      '#adam-rest .ar-it{display:flex;justify-content:space-between;gap:10px;font-size:14px;padding:7px 0;border-bottom:1px solid var(--line,rgba(255,255,255,.06))}',
      '#adam-rest .ar-it:last-child{border-bottom:0}',
      '#adam-rest .ar-it small{display:block;font-size:12px;opacity:.65;margin-top:2px}',
      '#adam-rest .ar-it span:last-child{white-space:nowrap;font-size:13px;opacity:.85}',
      '#adam-rest .ar-mac{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:10px 0 4px}',
      '#adam-rest .ar-mac div{text-align:center;border-radius:10px;background:rgba(255,255,255,.05);padding:6px 2px;font-size:12px}',
      '#adam-rest .ar-mac b{display:block;font-size:16px}',
      '#adam-rest .ar-tip{font-size:13px;line-height:1.6;margin-top:8px}',
      '#adam-rest .ar-tip b{color:var(--brand,#22c55e)}',
      '#adam-rest .ar-note{font-size:12px;opacity:.7;margin-top:10px;line-height:1.6}',
      '#adam-rest .ar-note a{color:var(--brand,#22c55e)}',
      '#adam-rest label{display:block;font-size:12px;opacity:.75;margin:10px 0 4px}',
      '#adam-rest select{width:100%;box-sizing:border-box;min-height:42px;padding:8px 12px;border-radius:12px;border:1px solid var(--line,rgba(255,255,255,.12));background:var(--field,#0b0d0e);color:inherit;font:inherit;font-size:15px}',
      '#adam-rest .ar-btn{width:100%;min-height:44px;margin-top:10px;border-radius:12px;border:0;background:var(--brand,#22c55e);color:#04130a;font:inherit;font-weight:700;font-size:15px;cursor:pointer}',
      '#adam-rest .ar-btn[disabled]{opacity:.5}',
      '#adam-rest .ar-msg{font-size:13px;margin-top:8px;min-height:18px}',
      '#adam-rest .ar-msg.ok{color:var(--brand,#22c55e)}',
      '#adam-rest .ar-foot{font-size:12px;opacity:.65;margin-top:14px;line-height:1.6}',
      '.ar-inline-btn{display:inline-flex;align-items:center;justify-content:center;height:32px;padding:0 10px;border-radius:999px;border:1px solid var(--line,rgba(255,255,255,.12));background:transparent;color:inherit;font:inherit;font-size:12px;cursor:pointer;margin-inline-end:6px;white-space:nowrap}'
    ].join('\n');
    document.head.appendChild(st);
  }

  var root = null;
  var ctx = { meal: '' };

  function ensureRoot() {
    css();
    if (root) return root;
    root = document.createElement('div');
    root.id = 'adam-rest';
    root.className = 'hidden';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.addEventListener('click', function (e) { if (e.target === root) close(); });
    document.body.appendChild(root);
    return root;
  }

  function shell(title, inner, withBack) {
    var r = ensureRoot();
    r.setAttribute('dir', lang() === 'ar' ? 'rtl' : 'ltr');
    r.innerHTML = '<div class="ar-sheet"><div class="ar-head">' +
      (withBack ? '<button type="button" class="ar-back" data-ar="back">' + esc(T('back')) + '</button>' : '') +
      '<b>' + esc(title) + '</b><button type="button" class="ar-x" data-ar="close" aria-label="' + esc(T('close')) + '">×</button></div>' + inner + '</div>';
    r.classList.remove('hidden');
    r.querySelector('[data-ar="close"]').addEventListener('click', close);
    var b = r.querySelector('[data-ar="back"]');
    if (b) b.addEventListener('click', function () { renderList(); });
    var sh = r.querySelector('.ar-sheet'); if (sh) sh.scrollTop = 0;
    return r;
  }

  function badge(r) {
    var kind = SRC[r.src].kind;
    return '<span class="ar-badge ' + kind + '">' + esc(T('badge_' + kind)) + '</span>';
  }

  function goalBar(goal) {
    return '<div class="ar-goals">' + GOALS.map(function (g) {
      return '<button type="button" class="ar-goal' + (g === goal ? ' on' : '') + '" data-goal="' + g + '">' + esc(T(g)) + '</button>';
    }).join('') + '</div><div class="ar-gd">' + esc(T(goal + '_d')) + '</div>';
  }

  function bindGoals(r, after) {
    Array.prototype.forEach.call(r.querySelectorAll('[data-goal]'), function (b) {
      b.addEventListener('click', function () { setGoal(b.getAttribute('data-goal')); after(); });
    });
  }

  function renderList() {
    var goal = getGoal();
    var l = L();
    function card(r) {
      var t = orderTotal(r, goal);
      return '<button type="button" class="ar-r" data-r="' + r.id + '"><b>' + esc(r.name[l]) + '</b>' +
        (r.ex ? '<small>' + esc(r.ex[l]) + '</small>' : '') +
        '<span class="ar-kc">' + r0(t.k) + ' ' + esc(T('kcal')) + ' · ' + r0(t.p) + esc(T('g')) + ' ' + esc(T('p')) + '</span>' + badge(r) + '</button>';
    }
    var chains = R.filter(function (r) { return r.type === 'chain'; }).map(card).join('');
    var eg = R.filter(function (r) { return r.type === 'eg'; }).map(card).join('');
    var r = shell(T('title'),
      '<p class="ar-sub">' + esc(T('sub')) + '</p>' + goalBar(goal) +
      '<div class="ar-sec">' + esc(T('chains')) + '</div><div class="ar-list">' + chains + '</div>' +
      '<div class="ar-sec">' + esc(T('egypt')) + '</div><div class="ar-list">' + eg + '</div>' +
      '<div class="ar-foot">' + esc(T('foot')) + '</div>', false);
    bindGoals(r, renderList);
    Array.prototype.forEach.call(r.querySelectorAll('[data-r]'), function (b) {
      b.addEventListener('click', function () { renderOne(b.getAttribute('data-r')); });
    });
  }

  function mealSelect() {
    var h = window.__adamScan || null;
    var keys = ['breakfast', 'lunch', 'dinner', 'snack'];
    var cur = ctx.meal || (h && h.guessMeal ? h.guessMeal() : 'lunch');
    return '<label>' + esc(T('meal')) + '</label><select data-ar="meal">' + keys.map(function (k) {
      var name = k;
      try { if (h && h.mealName) name = h.mealName(k) || k; } catch (e) { name = k; }
      return '<option value="' + k + '"' + (k === cur ? ' selected' : '') + '>' + esc(name) + '</option>';
    }).join('') + '</select>';
  }

  function renderOne(id) {
    var rs = byId(id); if (!rs) { renderList(); return; }
    var goal = getGoal();
    var l = L();
    var ord = rs.o[goal];
    var t = orderTotal(rs, goal);
    var items = ord.items.map(function (it) {
      var x = rs.i[it[0]]; var q = it[1];
      var nm = (q > 1 ? q + ' × ' : '') + x.n[l];
      return '<div class="ar-it"><span>' + esc(nm) + '<small>' + r1(x.p * q) + esc(T('g')) + ' ' + esc(T('p')) + ' · ' + r1(x.c * q) + esc(T('g')) + ' ' + esc(T('c')) + ' · ' + r1(x.f * q) + esc(T('g')) + ' ' + esc(T('f')) + '</small></span><span>' + r0(x.k * q) + ' ' + esc(T('kcal')) + '</span></div>';
    }).join('');
    var src = SRC[rs.src];
    var note = src.kind === 'brand' ? T('note_brand') : (src.kind === 'est' ? T('note_est') : '');
    var link = src.url ? ' <a href="' + esc(src.url) + '" target="_blank" rel="noopener noreferrer">' + esc(T('src_open')) + '</a>' : '';
    var r = shell(rs.name[l],
      goalBar(goal) +
      '<div class="ar-card"><h3>' + esc(T('order')) + ' · ' + esc(T(goal)) + '</h3>' + items +
      '<div class="ar-mac"><div><b>' + r0(t.k) + '</b>' + esc(T('kcal')) + '</div><div><b>' + r0(t.p) + '</b>' + esc(T('p')) + '</div><div><b>' + r0(t.c) + '</b>' + esc(T('c')) + '</div><div><b>' + r0(t.f) + '</b>' + esc(T('f')) + '</div></div>' +
      '<div class="ar-tip"><b>' + esc(T('tip')) + ':</b> ' + esc(ord.tip[l]) + '</div></div>' +
      mealSelect() +
      '<button type="button" class="ar-btn" data-ar="log">' + esc(T('log')) + '</button><div class="ar-msg" data-ar="msg"></div>' +
      '<div class="ar-note">' + badge(rs) + '<br>' + esc(T('src')) + ': ' + esc(src[lang()]) + '.' + link + (note ? '<br>' + esc(note) : '') + '</div>', true);
    bindGoals(r, function () { renderOne(id); });
    r.querySelector('[data-ar="log"]').addEventListener('click', function () { logOrder(r, rs, goal); });
  }

  async function logOrder(r, rs, goal) {
    var h = window.__adamScan || null;
    var msg = r.querySelector('[data-ar="msg"]');
    var btn = r.querySelector('[data-ar="log"]');
    if (!h || !h.self || !h.self()) { msg.textContent = T('need_client'); msg.className = 'ar-msg'; return; }
    var meal = r.querySelector('[data-ar="meal"]').value;
    var l = L();
    btn.disabled = true;
    try {
      var items = rs.o[goal].items;
      for (var i = 0; i < items.length; i++) {
        var x = rs.i[items[i][0]]; var q = items[i][1];
        var g = x.g * q;
        var per = 100 / x.g;
        var res = await h.addFood({
          name: (q > 1 ? q + ' × ' : '') + x.n[l] + ' (' + rs.name[l] + ')',
          grams: g,
          c100: x.k * per, p100: x.p * per, cb100: x.c * per, f100: x.f * per,
          meal: meal, src: 'rest'
        });
        if (res !== 'ok') { msg.textContent = T('need_client'); msg.className = 'ar-msg'; btn.disabled = false; return; }
      }
      msg.textContent = T('logged'); msg.className = 'ar-msg ok';
      if (ctx.meal && h.closePicker) h.closePicker();
    } catch (e) {
      msg.textContent = String(e && e.message || e); msg.className = 'ar-msg';
      btn.disabled = false;
    }
  }

  function open(opts) {
    ctx = { meal: (opts && opts.meal) || '' };
    if (opts && opts.id && byId(opts.id)) renderOne(opts.id); else renderList();
  }
  function close() { if (root) root.classList.add('hidden'); }

  /* زر داخل نافذة اختيار الأكل */
  function decorate() {
    var head = document.querySelector('#food-picker .picker-head');
    if (head && !head.querySelector('.ar-inline-btn')) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'ar-inline-btn';
      var closeBtn = document.getElementById('picker-close');
      if (closeBtn && closeBtn.parentNode === head) head.insertBefore(b, closeBtn); else head.appendChild(b);
      b.addEventListener('click', function () {
        var h = window.__adamScan || null;
        open({ meal: h && h.pickerMeal ? h.pickerMeal() : '' });
      });
    }
    var pb = document.querySelector('#food-picker .ar-inline-btn');
    if (pb && pb.textContent !== T('open_btn')) { pb.textContent = T('open_btn'); pb.title = T('title'); }
  }

  function init() {
    decorate();
    var t = 0;
    new MutationObserver(function () {
      if (t) return;
      t = setTimeout(function () { t = 0; decorate(); }, 400);
    }).observe(document.body, { childList: true, subtree: true });
    new MutationObserver(function () {
      decorate();
      if (root && !root.classList.contains('hidden')) renderList();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root && !root.classList.contains('hidden')) close(); });
  }

  window.ADAM_REST = { open: open, close: close, data: R, sources: SRC };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
