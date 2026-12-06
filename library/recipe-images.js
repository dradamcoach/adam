/*
 * ADAM — صور الوصفات
 * المفتاح = id الوصفة (نفس id في adam-plus-data2.js و adam-plus-recipes2.js)،
 * والقيمة = اسم ملف الصورة جوّه فولدر media-recipes/ (مثلا: 'r_oats_banana.jpg').
 * null = الوصفة ملهاش صورة لسه، والتطبيق بيعرض شكل بديل بدل الصورة.
 * لما تضيف صورة: ارفع الملف في media-recipes/ وغيّر null لاسم الملف هنا. مفيش حاجة تانية تتغير.
 */
export const RECIPE_IMG_DIR = 'media-recipes/';

export const RECIPE_IMAGES = {
  'r_oats_banana': 'r_oats_banana.jpg',
  'r_foul_light': 'r_foul_light.jpg',
  'r_spinach_eggah': 'r_spinach_eggah.jpg',
  'r_egg_qarish_sandwich': null,
  'r_greek_bowl': 'r_greek_bowl.jpg',
  'r_shakshouka_light': 'r_shakshouka_light.jpg',
  'r_oat_pancakes': 'r_oat_pancakes.jpg',
  'r_avocado_toast': 'r_avocado_toast.jpg',
  'r_hummus_plate': 'r_hummus_plate.jpg',
  'r_chicken_brown_rice': 'r_chicken_brown_rice.jpg',
  'r_chicken_kofta_oven': 'r_chicken_kofta_oven.jpg',
  'r_fish_veg': 'r_fish_veg.jpg',
  'r_tuna_pasta': 'r_tuna_pasta.jpg',
  'r_molokhia_chicken': 'r_molokhia_chicken.jpg',
  'r_lentil_stew': 'r_lentil_stew.jpg',
  'r_koshari_light': 'r_koshari_light.jpg',
  'r_chicken_potato_tray': 'r_chicken_potato_tray.jpg',
  'r_okra_meat': 'r_okra_meat.jpg',
  'r_chicken_shawarma_wrap': 'r_chicken_shawarma_wrap.jpg',
  'r_tuna_bean_salad': null,
  'r_shrimp_quinoa': null,
  'r_chicken_caesar': null,
  'r_veg_chicken_soup': 'r_veg_chicken_soup.jpg',
  'r_mushroom_omelet': null,
  'r_cod_spinach': null,
  'r_cottage_veg': 'r_cottage_veg.jpg',
  'r_sweet_potato_tuna': 'r_sweet_potato_tuna.jpg',
  'r_lentil_salad': null,
  'r_lemon_chicken_veg': null,
  'r_protein_smoothie': null,
  'r_cucumber_yogurt': null,
  'r_egg_almonds': null,
  'r_dates_pb': null,
  'r_hummus_veg': null,
  'r_energy_balls': null,
  'r_banana_pb': null,
  'r_af_chicken_breast': 'r_af_chicken_breast.jpg',
  'r_af_wings': 'r_af_wings.jpg',
  'r_af_fish': 'r_af_fish.jpg',
  'r_af_kofta': 'r_af_kofta.jpg',
  'r_af_nuggets': 'r_af_nuggets.jpg',
  'r_af_shrimp': 'r_af_shrimp.jpg',
  'r_af_wedges': 'r_af_wedges.jpg',
  'r_af_sweetpotato': 'r_af_sweetpotato.jpg',
  'r_af_veg': 'r_af_veg.jpg',
  'r_af_eggplant': 'r_af_eggplant.jpg',
  'r_af_falafel': 'r_af_falafel.jpg',
  'r_af_halloumi': null,
  'r_af_chickpeas': null,
  'r_dt_cucumber': null,
  'r_dt_ginger_lemon': null,
  'r_dt_strawberry': null,
  'r_dt_orange': 'r_dt_orange.jpg',
  'r_dt_green': null,
  'r_dt_beet': null,
  'r_dt_watermelon': null,
  'r_dt_karkade': null,
  'r_dr_banana_oats': null,
  'r_dr_protein_strawberry': null,
  'r_dr_green_avocado': 'r_dr_green_avocado.jpg',
  'r_dr_dates_milk': null,
  'r_dr_ayran': null,
  'r_dr_chia_lemon': null,
  'r_dr_yansoon_ginger': null,
  'r_dr_mango_lassi': null,
  'r_dr_coconut_lemon': null,
  'r_dr_pomegranate': null
};

/* مسار صورة الوصفة، أو '' لو مالهاش صورة */
export function recipeImgUrl(id) {
  const f = RECIPE_IMAGES[id];
  return f ? RECIPE_IMG_DIR + f : '';
}
