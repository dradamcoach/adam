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
  'r_egg_qarish_sandwich': 'r_egg_qarish_sandwich.jpg',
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
  'r_tuna_bean_salad': 'r_tuna_bean_salad.jpg',
  'r_shrimp_quinoa': 'r_shrimp_quinoa.jpg',
  'r_chicken_caesar': 'r_chicken_caesar.jpg',
  'r_veg_chicken_soup': 'r_veg_chicken_soup.jpg',
  'r_mushroom_omelet': 'r_mushroom_omelet.jpg',
  'r_cod_spinach': 'r_cod_spinach.jpg',
  'r_cottage_veg': 'r_cottage_veg.jpg',
  'r_sweet_potato_tuna': 'r_sweet_potato_tuna.jpg',
  'r_lentil_salad': 'r_lentil_salad.jpg',
  'r_lemon_chicken_veg': 'r_lemon_chicken_veg.jpg',
  'r_protein_smoothie': 'r_protein_smoothie.jpg',
  'r_cucumber_yogurt': 'r_cucumber_yogurt.jpg',
  'r_egg_almonds': 'r_egg_almonds.jpg',
  'r_dates_pb': 'r_dates_pb.jpg',
  'r_hummus_veg': 'r_hummus_veg.jpg',
  'r_energy_balls': 'r_energy_balls.jpg',
  'r_banana_pb': 'r_banana_pb.jpg',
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
  'r_af_halloumi': 'r_af_halloumi.jpg',
  'r_af_chickpeas': 'r_af_chickpeas.jpg',
  'r_dt_cucumber': 'r_dt_cucumber.jpg',
  'r_dt_ginger_lemon': 'r_dt_ginger_lemon.jpg',
  'r_dt_strawberry': 'r_dt_strawberry.jpg',
  'r_dt_orange': 'r_dt_orange.jpg',
  'r_dt_green': 'r_dt_green.jpg',
  'r_dt_beet': 'r_dt_beet.jpg',
  'r_dt_watermelon': 'r_dt_watermelon.jpg',
  'r_dt_karkade': 'r_dt_karkade.jpg',
  'r_dr_banana_oats': 'r_dr_banana_oats.jpg',
  'r_dr_protein_strawberry': 'r_dr_protein_strawberry.jpg',
  'r_dr_green_avocado': 'r_dr_green_avocado.jpg',
  'r_dr_dates_milk': 'r_dr_dates_milk.jpg',
  'r_dr_ayran': 'r_dr_ayran.jpg',
  'r_dr_chia_lemon': 'r_dr_chia_lemon.jpg',
  'r_dr_yansoon_ginger': 'r_dr_yansoon_ginger.jpg',
  'r_dr_mango_lassi': 'r_dr_mango_lassi.jpg',
  'r_dr_coconut_lemon': 'r_dr_coconut_lemon.jpg',
  'r_dr_pomegranate': 'r_dr_pomegranate.jpg'
};

/* مسار صورة الوصفة، أو '' لو مالهاش صورة */
export function recipeImgUrl(id) {
  const f = RECIPE_IMAGES[id];
  return f ? RECIPE_IMG_DIR + f : '';
}
