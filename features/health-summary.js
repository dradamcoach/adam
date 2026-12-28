/* ADAM — ملخص صحي يطبعه المشترك لطبيبه أو أخصائي التغذية.
   يقرأ مستندات صاحب الحساب فقط، ولا يحفظ ولا يرسل أي شيء. */
import { doc } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getDoc } from './db-read.js?v=1';
import { dateStamp } from './shapes.js?v=1';
import { INJURY_AREAS } from '../adam-plus-data.js';

const DAYS = 28;

export async function openHealthSummary(db, email, name, lang) {
  if (!email || !window.ADAM_PRINT) return;
  const ar = lang !== 'en';
  const L = (a, e) => (ar ? a : e);
  /* قراءة فاشلة توقف التقرير: تقرير ناقص أمام طبيب أخطر من عدم طباعته */
  const read = async (c) => { const s = await getDoc(doc(db, c, email)); return s.exists() ? s.data() : {}; };
  let docs;
  try {
    docs = await Promise.all(['progress', 'checkins', 'foodlog', 'inbody', 'nutrition'].map(read));
  } catch (error) {
    window.alert(L('تعذّر تحميل بياناتك. تأكد من الإنترنت ثم أعد المحاولة.', 'Could not load your data. Check your connection and try again.'));
    return;
  }
  const [progress, checkins, foodlog, inbody, nutrition] = docs;
  const since = dateStamp(new Date(Date.now() - (DAYS - 1) * 86400000));
  const recent = (d) => String(d || '') >= since;
  const plus = checkins.plus || {};
  const blocks = [];
  const table = (title, head, rows) => {
    blocks.push({ t: 'h', level: 2, text: title });
    blocks.push(rows.length ? { t: 'table', head: head, rows: rows } : { t: 'p', text: L('لا توجد بيانات مسجّلة.', 'No data recorded.') });
  };

  const trained = (Array.isArray(progress.history) ? progress.history : []).filter(recent).length;
  const food = Object.keys(foodlog.days || {}).filter(recent).sort();
  const water = food.map((d) => Number((foodlog.days[d] || {}).water) || 0).filter(Boolean);
  const targets = nutrition.targets || {};
  blocks.push({ t: 'kv', rows: [
    [L('الاسم', 'Name'), name || ''],
    [L('الفترة', 'Period'), since + ' → ' + dateStamp(new Date())],
    [L('أيام التمرين المسجّلة', 'Training days logged'), String(trained)],
    [L('أيام تسجيل الطعام', 'Food-log days'), String(food.length)],
    [L('متوسط أكواب الماء', 'Average glasses of water'), water.length ? String(Math.round(water.reduce((a, b) => a + b, 0) / water.length * 10) / 10) : '—'],
    [L('هدف السعرات في الخطة', 'Planned calorie target'), targets.kcal ? String(targets.kcal) : '—']
  ] });

  table(L('الوزن وتكوين الجسم', 'Weight and body composition'),
    [L('التاريخ', 'Date'), L('الوزن (كجم)', 'Weight (kg)'), L('الدهون %', 'Body fat %')],
    (Array.isArray(inbody.entries) ? inbody.entries.slice() : [])
      .sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 6)
      .map((e) => [e.date || '', e.weight || '—', e.bodyFat || '—']));

  const pains = (Array.isArray(plus.pain) ? plus.pain : []).filter((p) => recent(p.d))
    .map((p) => [p.d, ((INJURY_AREAS.find((a) => a[0] === p.area) || [])[ar ? 1 : 2]) || p.area || '—', p.level + ' / 10']);
  Object.keys(progress.rehabPain || {}).filter(recent).forEach((d) => {
    pains.push([d, L('أثناء تمارين التأهيل', 'During rehab exercises'), progress.rehabPain[d] + ' / 10']);
  });
  pains.sort((a, b) => String(b[0]).localeCompare(String(a[0])));
  table(L('الألم الذي سجّله المشترك', 'Self-reported pain'), [L('التاريخ', 'Date'), L('المكان', 'Where'), L('الشدة', 'Level')], pains);

  const SLEEP = ar ? ['أقل من 5 ساعات', '5 إلى 6', '7 إلى 8', 'أكثر من 8'] : ['Under 5 h', '5 to 6', '7 to 8', 'Over 8'];
  const STRESS = ar ? ['عالٍ', 'متوسط', 'هادئ'] : ['High', 'Moderate', 'Low'];
  table(L('النوم والتوتر', 'Sleep and stress'), [L('التاريخ', 'Date'), L('النوم', 'Sleep'), L('التوتر', 'Stress')],
    Object.keys(plus.checkins || {}).filter(recent).sort().reverse()
      .map((d) => [d, SLEEP[plus.checkins[d].sleep] || '—', STRESS[plus.checkins[d].stress] || '—']));

  blocks.push({ t: 'p', text: L('هذه بيانات سجّلها المشترك بنفسه في تطبيق ADAM، وليست تشخيصًا ولا تقريرًا طبيًا.',
    'These entries were recorded by the member in the ADAM app. They are not a diagnosis or a medical report.') });

  const title = L('ملخص صحي — ADAM', 'Health summary — ADAM');
  window.ADAM_PRINT.open({ title: title, filename: title, lang: ar ? 'ar' : 'en', blocks: blocks });
}
