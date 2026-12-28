/*
 * قاعدة أطعمة ADAM المحلية: أكل مصري/عربي وأساسيات لياقة عالمية.
 * القيم لكل 100 جم، مع حصص شائعة بالجرام.
 */
export const ADAM_FOODS = [
  { id: 'foul', cat: 'dish', ar: 'فول مدمس', en: 'Foul medames', c: 110, p: 7.6, cb: 19, f: 0.5, portions: [['طبق', 'plate', 200], ['رغيف', 'loaf', 110]] },
  { id: 'taameya', cat: 'dish', ar: 'طعمية', en: 'Taameya', c: 333, p: 13, cb: 32, f: 18, portions: [['قطعة', 'piece', 30], ['رغيف', 'loaf', 120]] },
  { id: 'koshari', cat: 'dish', ar: 'كشري', en: 'Koshari', c: 165, p: 5, cb: 30, f: 3, portions: [['طبق', 'plate', 400], ['كوب', 'cup', 200]] },
  { id: 'mahshi', cat: 'dish', ar: 'محشي', en: 'Mahshi', c: 155, p: 3, cb: 22, f: 6, portions: [['قطعة', 'piece', 35], ['طبق', 'plate', 250]] },
  { id: 'molokhia', cat: 'dish', ar: 'ملوخية', en: 'Molokhia', c: 78, p: 4, cb: 6, f: 4, portions: [['طبق', 'plate', 250], ['كوب', 'cup', 180]] },
  { id: 'aish', cat: 'carb', ar: 'عيش بلدي', en: 'Baladi bread', c: 246, p: 8.5, cb: 50, f: 1.5, portions: [['رغيف', 'loaf', 90]] },
  { id: 'qareesh', cat: 'dairy', ar: 'جبنة قريش', en: 'Qareesh cheese', c: 127, p: 20, cb: 3, f: 3.9, portions: [['معلقة', 'tbsp', 20], ['قطعة', 'piece', 40]] },
  { id: 'egg', cat: 'protein', ar: 'بيض', en: 'Egg', c: 143, p: 12.6, cb: 0.7, f: 9.5, portions: [['قطعة', 'piece', 50]] },
  { id: 'chicken', cat: 'protein', ar: 'فراخ مشوية', en: 'Grilled chicken', c: 165, p: 31, cb: 0, f: 3.6, portions: [['قطعة', 'piece', 120], ['طبق', 'plate', 200]] },
  { id: 'beef', cat: 'protein', ar: 'لحمة', en: 'Beef', c: 187, p: 29.5, cb: 0, f: 6.7, portions: [['قطعة', 'piece', 100], ['طبق', 'plate', 180]] },
  { id: 'fish', cat: 'protein', ar: 'سمك', en: 'Fish', c: 129, p: 26, cb: 0, f: 2.7, portions: [['قطعة', 'piece', 150], ['طبق', 'plate', 200]] },
  { id: 'rice', cat: 'carb', ar: 'رز', en: 'Rice', c: 130, p: 2.7, cb: 28, f: 0.3, portions: [['كوب', 'cup', 158], ['طبق', 'plate', 250]] },
  { id: 'pasta', cat: 'carb', ar: 'مكرونة', en: 'Pasta', c: 158, p: 5.8, cb: 31, f: 0.9, portions: [['كوب', 'cup', 140], ['طبق', 'plate', 250]] },
  { id: 'potato', cat: 'carb', ar: 'بطاطس', en: 'Potato', c: 87, p: 2, cb: 20, f: 0.1, portions: [['قطعة', 'piece', 150], ['طبق', 'plate', 200]] },
  { id: 'oats', cat: 'carb', ar: 'شوفان', en: 'Oats', c: 389, p: 17, cb: 66, f: 7, portions: [['كوب', 'cup', 80], ['معلقة', 'tbsp', 10]] },
  { id: 'greek', cat: 'dairy', ar: 'زبادي يوناني', en: 'Greek yogurt', c: 59, p: 10, cb: 3.6, f: 0.4, portions: [['كوب', 'cup', 170]] },
  { id: 'dates', cat: 'fruit', ar: 'تمر', en: 'Dates', c: 282, p: 2.5, cb: 75, f: 0.4, portions: [['قطعة', 'piece', 8], ['كوب', 'cup', 40]] },
  { id: 'banana', cat: 'fruit', ar: 'موز', en: 'Banana', c: 89, p: 1.1, cb: 23, f: 0.3, portions: [['قطعة', 'piece', 118]] },
  { id: 'apple', cat: 'fruit', ar: 'تفاح', en: 'Apple', c: 52, p: 0.3, cb: 14, f: 0.2, portions: [['قطعة', 'piece', 182]] },
  { id: 'milk', cat: 'dairy', ar: 'لبن', en: 'Milk', c: 61, p: 3.2, cb: 4.8, f: 3.3, portions: [['كوب', 'cup', 244]] },
  { id: 'tuna', cat: 'protein', ar: 'تونة', en: 'Tuna', c: 116, p: 26, cb: 0, f: 0.8, portions: [['علبة', 'can', 120], ['معلقة', 'tbsp', 20]] },
  { id: 'lentils', cat: 'carb', ar: 'عدس', en: 'Lentils', c: 116, p: 9, cb: 20, f: 0.4, portions: [['كوب', 'cup', 198], ['طبق', 'plate', 250]] },
  { id: 'hummus', cat: 'dish', ar: 'حمص بالطحينة', en: 'Hummus', c: 166, p: 8, cb: 14, f: 10, portions: [['معلقة', 'tbsp', 15], ['طبق', 'plate', 80]] },
  { id: 'fuloil', cat: 'dish', ar: 'فول بالزيت', en: 'Foul with oil', c: 160, p: 7, cb: 19, f: 6.5, portions: [['طبق', 'plate', 200]] },
  { id: 'shawarma', cat: 'dish', ar: 'شاورما', en: 'Shawarma', c: 220, p: 18, cb: 12, f: 11, portions: [['رغيف', 'loaf', 200]] },
  { id: 'kofta', cat: 'protein', ar: 'كفتة', en: 'Kofta', c: 240, p: 18, cb: 4, f: 17, portions: [['قطعة', 'piece', 40], ['طبق', 'plate', 180]] },
  { id: 'liver', cat: 'protein', ar: 'كبدة', en: 'Liver', c: 175, p: 27, cb: 5, f: 4.7, portions: [['طبق', 'plate', 150]] },
  { id: 'roumy', cat: 'dairy', ar: 'جبنة رومي', en: 'Roumy cheese', c: 393, p: 25, cb: 1.3, f: 32, portions: [['قطعة', 'piece', 30]] },
  { id: 'labneh', cat: 'dairy', ar: 'لبنة', en: 'Labneh', c: 174, p: 7.7, cb: 5, f: 14, portions: [['معلقة', 'tbsp', 20]] },
  { id: 'feteer', cat: 'dish', ar: 'فطير', en: 'Feteer', c: 320, p: 7, cb: 40, f: 14, portions: [['قطعة', 'piece', 80]] },
  { id: 'basbousa', cat: 'dish', ar: 'بسبوسة', en: 'Basbousa', c: 350, p: 5, cb: 50, f: 14, portions: [['قطعة', 'piece', 60]] },
  { id: 'konafa', cat: 'dish', ar: 'كنافة', en: 'Kunafa', c: 380, p: 7, cb: 45, f: 18, portions: [['قطعة', 'piece', 100]] },
  { id: 'tahina', cat: 'fat', ar: 'طحينة', en: 'Tahini', c: 595, p: 17, cb: 21, f: 54, portions: [['معلقة', 'tbsp', 15]] },
  { id: 'olive', cat: 'fat', ar: 'زيت زيتون', en: 'Olive oil', c: 884, p: 0, cb: 0, f: 100, portions: [['معلقة', 'tbsp', 14]] },
  { id: 'samna', cat: 'fat', ar: 'سمنة', en: 'Ghee', c: 900, p: 0, cb: 0, f: 100, portions: [['معلقة', 'tbsp', 13]] },
  { id: 'chickpeas', cat: 'carb', ar: 'حمص حب', en: 'Chickpeas', c: 164, p: 8.9, cb: 27, f: 2.6, portions: [['كوب', 'cup', 164]] },
  { id: 'freekeh', cat: 'carb', ar: 'فريك', en: 'Freekeh', c: 132, p: 5, cb: 26, f: 1, portions: [['كوب', 'cup', 160]] },
  { id: 'sweetpotato', cat: 'carb', ar: 'بطاطا', en: 'Sweet potato', c: 86, p: 1.6, cb: 20, f: 0.1, portions: [['قطعة', 'piece', 130]] },
  { id: 'salmon', cat: 'protein', ar: 'سلمون', en: 'Salmon', c: 208, p: 20, cb: 0, f: 13, portions: [['قطعة', 'piece', 140]] },
  { id: 'shrimp', cat: 'protein', ar: 'جمبري', en: 'Shrimp', c: 99, p: 24, cb: 0.2, f: 0.3, portions: [['طبق', 'plate', 120]] },
  { id: 'turkey', cat: 'protein', ar: 'تركي', en: 'Turkey', c: 135, p: 30, cb: 0, f: 1, portions: [['قطعة', 'piece', 120]] },
  { id: 'whey', cat: 'protein', ar: 'واي بروتين', en: 'Whey protein', c: 400, p: 80, cb: 8, f: 6, portions: [['معلقة', 'scoop', 30]] },
  { id: 'peanut', cat: 'fat', ar: 'زبدة فول سوداني', en: 'Peanut butter', c: 588, p: 25, cb: 20, f: 50, portions: [['معلقة', 'tbsp', 16]] },
  { id: 'almonds', cat: 'fat', ar: 'لوز', en: 'Almonds', c: 579, p: 21, cb: 22, f: 50, portions: [['كوب', 'cup', 30]] },
  { id: 'avocado', cat: 'fat', ar: 'أفوكادو', en: 'Avocado', c: 160, p: 2, cb: 9, f: 15, portions: [['قطعة', 'piece', 150]] },
  { id: 'broccoli', cat: 'veg', ar: 'بروكلي', en: 'Broccoli', c: 34, p: 2.8, cb: 7, f: 0.4, portions: [['كوب', 'cup', 90], ['طبق', 'plate', 150]] },
  { id: 'spinach', cat: 'veg', ar: 'سبانخ', en: 'Spinach', c: 23, p: 2.9, cb: 3.6, f: 0.4, portions: [['كوب', 'cup', 30]] },
  { id: 'tomato', cat: 'veg', ar: 'طماطم', en: 'Tomato', c: 18, p: 0.9, cb: 3.9, f: 0.2, portions: [['قطعة', 'piece', 120]] },
  { id: 'cucumber', cat: 'veg', ar: 'خيار', en: 'Cucumber', c: 15, p: 0.7, cb: 3.6, f: 0.1, portions: [['قطعة', 'piece', 100]] },
  { id: 'salad', cat: 'dish', ar: 'سلطة بلدي', en: 'Baladi salad', c: 35, p: 1.2, cb: 6, f: 1, portions: [['طبق', 'plate', 150]] },
  { id: 'orange', cat: 'fruit', ar: 'برتقال', en: 'Orange', c: 47, p: 0.9, cb: 12, f: 0.1, portions: [['قطعة', 'piece', 130]] },
  { id: 'mango', cat: 'fruit', ar: 'مانجو', en: 'Mango', c: 60, p: 0.8, cb: 15, f: 0.4, portions: [['قطعة', 'piece', 200]] },
  { id: 'watermelon', cat: 'fruit', ar: 'بطيخ', en: 'Watermelon', c: 30, p: 0.6, cb: 8, f: 0.2, portions: [['قطعة', 'piece', 280]] },
  { id: 'yogurt', cat: 'dairy', ar: 'زبادي', en: 'Yogurt', c: 61, p: 3.5, cb: 4.7, f: 3.3, portions: [['كوب', 'cup', 170]] },
  { id: 'cottage', cat: 'dairy', ar: 'جبنة كوتاج', en: 'Cottage cheese', c: 98, p: 11, cb: 3.4, f: 4.3, portions: [['كوب', 'cup', 210]] },
  { id: 'ricebrown', cat: 'carb', ar: 'رز بني', en: 'Brown rice', c: 123, p: 2.7, cb: 26, f: 1, portions: [['كوب', 'cup', 195]] },
  { id: 'quinoa', cat: 'carb', ar: 'كينوا', en: 'Quinoa', c: 120, p: 4.4, cb: 21, f: 1.9, portions: [['كوب', 'cup', 185]] },
  { id: 'toast', cat: 'carb', ar: 'توست أسمر', en: 'Brown toast', c: 247, p: 13, cb: 41, f: 3.4, portions: [['قطعة', 'piece', 28]] },
  { id: 'honey', cat: 'carb', ar: 'عسل', en: 'Honey', c: 304, p: 0.3, cb: 82, f: 0, portions: [['معلقة', 'tbsp', 21]] },
  { id: 'coffee', cat: 'drink', ar: 'قهوة بلبن', en: 'Coffee with milk', c: 30, p: 1.5, cb: 2.5, f: 1.5, portions: [['كوب', 'cup', 240]] },
  { id: 'tea', cat: 'drink', ar: 'شاي', en: 'Tea', c: 1, p: 0, cb: 0.3, f: 0, portions: [['كوب', 'cup', 240]] },
  { id: 'orangejuice', cat: 'drink', ar: 'عصير برتقال', en: 'Orange juice', c: 45, p: 0.7, cb: 10, f: 0.2, portions: [['كوب', 'cup', 248]] },
  { id: 'beefmince', cat: 'protein', ar: 'لحم مفروم', en: 'Minced beef', c: 254, p: 26, cb: 0, f: 16, portions: [['طبق', 'plate', 150]] },
  { id: 'tilapia', cat: 'protein', ar: 'سمك بلطي', en: 'Tilapia', c: 129, p: 26, cb: 0, f: 2.7, portions: [['قطعة', 'piece', 150]] },
  { id: 'eggwhite', cat: 'protein', ar: 'بياض بيض', en: 'Egg white', c: 52, p: 11, cb: 0.7, f: 0.2, portions: [['قطعة', 'piece', 33]] },
  { id: 'ricevermicelli', cat: 'carb', ar: 'رز بالشعرية', en: 'Rice with vermicelli', c: 180, p: 3.5, cb: 32, f: 4, portions: [['طبق', 'plate', 250]] },
  { id: 'macarona', cat: 'dish', ar: 'مكرونة بالفرن', en: 'Baked pasta', c: 175, p: 7, cb: 22, f: 6, portions: [['طبق', 'plate', 300]] },
  { id: 'bamya', cat: 'dish', ar: 'بامية باللحمة', en: 'Okra with meat', c: 95, p: 6, cb: 8, f: 4, portions: [['طبق', 'plate', 250]] },
  { id: 'shorba', cat: 'dish', ar: 'شوربة فراخ', en: 'Chicken soup', c: 45, p: 4, cb: 4, f: 1.5, portions: [['كوب', 'cup', 250]] },
  { id: 'kunafa_nut', cat: 'dish', ar: 'قطايف', en: 'Qatayef', c: 290, p: 6, cb: 42, f: 11, portions: [['قطعة', 'piece', 70]] },
  { id: 'whitebeans', cat: 'carb', ar: 'فاصوليا بيضاء', en: 'White beans', c: 139, p: 9.7, cb: 25, f: 0.5, portions: [['كوب', 'cup', 179]] },
  { id: 'corn', cat: 'carb', ar: 'ذرة', en: 'Corn', c: 96, p: 3.4, cb: 21, f: 1.5, portions: [['كوب', 'cup', 150]] },
  { id: 'granola', cat: 'carb', ar: 'جرانولا', en: 'Granola', c: 471, p: 10, cb: 64, f: 20, portions: [['كوب', 'cup', 50]] },
  { id: 'proteinbar', cat: 'protein', ar: 'لوح بروتين', en: 'Protein bar', c: 370, p: 30, cb: 35, f: 12, portions: [['قطعة', 'piece', 60]] }
];

export const ADAM_CATS = [
  ['all', 'الكل', 'All'],
  ['dish', 'أكلات', 'Dishes'],
  ['protein', 'بروتين', 'Protein'],
  ['carb', 'نشويات', 'Carbs'],
  ['dairy', 'ألبان', 'Dairy'],
  ['fruit', 'فاكهة', 'Fruit'],
  ['veg', 'خضار', 'Vegetables'],
  ['fat', 'دهون', 'Fats'],
  ['drink', 'مشروبات', 'Drinks']
];

export const ADAM_BARCODES = {
  '6223001870012': 'milk',
  '3017620422003': 'oats',
  '5000159484695': 'tuna'
};

export function macrosFor(food, grams) {
  const g = Number(grams) || 100;
  const k = g / 100;
  return {
    kcal: Math.round(food.c * k),
    p: Math.round(food.p * k * 10) / 10,
    cb: Math.round(food.cb * k * 10) / 10,
    f: Math.round(food.f * k * 10) / 10
  };
}

export function foodById(id) {
  return ADAM_FOODS.filter(function (f) { return f.id === id; })[0] || null;
}
