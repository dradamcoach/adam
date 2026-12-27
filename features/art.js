/*
 * رسومات وأيقونات SVG ثابتة.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js ومابتلمسش الصفحة ولا الداتابيز.
 */
import { greenHex } from './green.js?v=1';

const SECTION_ICONS = {
  warmup: 'flame',
  main: 'training',
  cardio: 'run',
  mobility: 'refresh',
  flexibility: 'yoga'
};

// أيقونات SVG بديلة (لاستخدامها في عناصر الصفحة، مش جوه <option>)

export const SECTION_ICON_SVG_PATHS = {
  warmup: '<path d="M12 3c-1 3-4 4-4 8a4 4 0 0 0 8 0c0-1.5-.7-2.5-1.5-3.5.3 1.5-.5 2.5-1.5 2.5-1.2 0-1.5-1-1-2C13 6 13 4.5 12 3z"></path>',
  main: '<rect x="2" y="9" width="3" height="6" rx="1"></rect><rect x="19" y="9" width="3" height="6" rx="1"></rect><line x1="5" y1="12" x2="19" y2="12"></line><rect x="6" y="7" width="2.5" height="10" rx="1"></rect><rect x="15.5" y="7" width="2.5" height="10" rx="1"></rect>',
  cardio: '<path d="M3 12h3.5l2-6 3 12 2-9 1.5 3H21"></path>',
  mobility: '<path d="M4 12a8 8 0 0 1 8-8c2.5 0 4.7 1.2 6 3"></path><path d="M20 12a8 8 0 0 1-8 8c-2.5 0-4.7-1.2-6-3"></path><path d="M18 4v3h-3"></path><path d="M6 20v-3h3"></path>',
  flexibility: '<circle cx="12" cy="5" r="2"></circle><path d="M12 7v6"></path><path d="M12 9l-5-2"></path><path d="M12 9l5-2"></path><path d="M12 13l-3 6"></path><path d="M12 13l3 6"></path>'
};

export const MEAL_ICON_SVG_PATHS = {
  breakfast: '<circle cx="12" cy="15" r="4"></circle><line x1="12" y1="3" x2="12" y2="6"></line><line x1="4" y1="15" x2="2" y2="15"></line><line x1="22" y1="15" x2="20" y2="15"></line><line x1="5.5" y1="8.5" x2="7" y2="10"></line><line x1="18.5" y1="8.5" x2="17" y2="10"></line><line x1="3" y1="20" x2="21" y2="20"></line>',
  lunch: '<circle cx="12" cy="12" r="8"></circle><circle cx="12" cy="12" r="3.5"></circle>',
  dinner: '<path d="M18 13a7 7 0 1 1-7-9 6 6 0 0 0 7 9z"></path>',
  snack: '<path d="M6 8h12l-1 11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z"></path><path d="M6 8l-1-3h14l-1 3"></path><line x1="12" y1="11" x2="12" y2="17"></line>'
};

/*
 * أيقونة ولون مميز لكل نوع رياضة — زي تصنيف أنواع التمرين في تطبيق
 * Apple Fitness (كل نوع نشاط له أيقونة ولون خاص بيه)
 */
export const SPORT_GROUP_STYLE = {
  none:      { color: '#8e8e93', path: '<circle cx="12" cy="8" r="3.5"></circle><path d="M5 20c0-3.9 3.1-7 7-7s7 3.1 7 7"></path>' },
  endurance: { color: '#ff9f0a', path: '<path d="M3 12h3.5l2-6 3 12 2-9 1.5 3H21"></path>' },
  team:      { color: '#0a84ff', path: '<circle cx="9" cy="8" r="3"></circle><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"></path><circle cx="17" cy="9" r="2.4"></circle><path d="M15.5 14c2.5.3 4.5 2.3 4.5 6"></path>' },
  racket:    { color: '#ffd60a', path: '<circle cx="9.5" cy="9.5" r="5.5"></circle><line x1="13.5" y1="13.5" x2="19.5" y2="19.5"></line>' },
  combat:    { color: '#ff453a', path: '<circle cx="12" cy="12" r="8"></circle><line x1="9" y1="9" x2="15" y2="15"></line><line x1="15" y1="9" x2="9" y2="15"></line>' },
  strength:  { color: '#ff375f', path: '<rect x="2" y="9" width="3" height="6" rx="1"></rect><rect x="19" y="9" width="3" height="6" rx="1"></rect><line x1="5" y1="12" x2="19" y2="12"></line><rect x="6" y="7" width="2.5" height="10" rx="1"></rect><rect x="15.5" y="7" width="2.5" height="10" rx="1"></rect>' },
  athletics: { color: 'var(--adam-green)', path: '<circle cx="12" cy="15" r="4.5"></circle><path d="M9.5 11 7 4h3l2 6"></path><path d="M14.5 11 17 4h-3l-2 6"></path>' },
  water:     { color: '#64d2ff', path: '<path d="M3 15c1.5-2 3.5-2 5 0s3.5 2 5 0 3.5-2 5 0 3.5 2 5 0"></path><path d="M3 10c1.5-2 3.5-2 5 0s3.5 2 5 0 3.5-2 5 0 3.5 2 5 0"></path>' },
  gymnastic: { color: '#bf5af2', path: '<circle cx="12" cy="5" r="2"></circle><path d="M12 7v6"></path><path d="M12 9l-5-2"></path><path d="M12 9l5-2"></path><path d="M12 13l-3 6"></path><path d="M12 13l3 6"></path>' },
  winter:    { color: '#5e5ce6', path: '<line x1="12" y1="3" x2="12" y2="21"></line><line x1="4.5" y1="7.5" x2="19.5" y2="16.5"></line><line x1="19.5" y1="7.5" x2="4.5" y2="16.5"></line>' },
  other:     { color: '#a2845e', path: '<path d="M12 3l1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5z"></path>' }
};

export const ADMIN_SECTION_ICONS = {
  daily_report_title:        'progress',
  payment_settings_title:    'card',
  welcome_mail_title:        'mail',
  public_stats_title:        'chart',
  admin_plans_title:         'price',
  admin_provider_plans_title:'price',
  admin_payments_title:      'card',
  chat_reports_title:        'shield',
  admin_complaints_title:    'shield',
  store_admin_title:         'store',
  store_orders_title:        'box',
  stories_admin_title:       'star',
  social_admin_title:        'team',
  chal_admin_title:          'trophy',
  rewards_admin_title:       'gift',
  admin_leads_title:         'chat',
  admin_provider_apps_title: 'clients',
  admin_access_title:        'lock',
  tips_admin_title:          'sparkle'
};

export const CATEGORY_ICON_PATHS = {
  '': '<rect x="4" y="4" width="7" height="7" rx="1.5"></rect><rect x="13" y="4" width="7" height="7" rx="1.5"></rect><rect x="4" y="13" width="7" height="7" rx="1.5"></rect><rect x="13" y="13" width="7" height="7" rx="1.5"></rect>',
  'strength': '<rect x="2" y="9" width="3" height="6" rx="1"></rect><rect x="19" y="9" width="3" height="6" rx="1"></rect><line x1="5" y1="12" x2="19" y2="12"></line><rect x="6" y="7" width="2.5" height="10" rx="1"></rect><rect x="15.5" y="7" width="2.5" height="10" rx="1"></rect>',
  'stretching': '<circle cx="12" cy="4.5" r="2"></circle><line x1="12" y1="6.5" x2="12" y2="13"></line><line x1="12" y1="8.5" x2="6" y2="6"></line><line x1="12" y1="8.5" x2="18" y2="6"></line><line x1="12" y1="13" x2="7" y2="20"></line><line x1="12" y1="13" x2="17" y2="20"></line>',
  'cardio': '<circle cx="15" cy="4.5" r="2"></circle><line x1="14" y1="6.5" x2="10" y2="11"></line><line x1="10" y1="11" x2="13" y2="14"></line><line x1="13" y1="14" x2="11" y2="20"></line><line x1="10" y1="11" x2="5" y2="9"></line><line x1="13" y1="14" x2="18" y2="16"></line><line x1="14" y1="6.5" x2="18" y2="8"></line>',
  'plyometrics': '<path d="M13 2 5 13h6l-1 9 9-12h-6z"></path>',
  'powerlifting': '<path d="M5 15c0-4.5 2.5-8 6-8 2 0 3.5 1.5 3.5 3.5 0 1.2-.5 2.2-1.3 2.9 2.5.3 4.3 2.3 4.3 5.1 0 1.4-.5 2.5-1.5 2.5H8c-1.7 0-3-1.3-3-3v-3z"></path>',
  'strongman': '<path d="M4.5 16.5 6 11l4-2.5 4.5 1L18 6l3 5-2 8.5H5z"></path>',
  'olympic weightlifting': '<line x1="4" y1="12" x2="20" y2="12"></line><rect x="2" y="8" width="3" height="8" rx="1"></rect><rect x="19" y="8" width="3" height="8" rx="1"></rect><rect x="5.5" y="9.5" width="2.5" height="5" rx="0.8"></rect><rect x="16" y="9.5" width="2.5" height="5" rx="0.8"></rect>'
};

/* أيقونات مرسومة — مش إيموچي كيبورد. كل واحدة جواها مسارها بس،
   والـsvg نفسه بيتبني في iconSvg() */
export const UI_ICONS = {
  home:      '<path d="M4 11.5 12 4l8 7.5V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M10 20v-5h4v5" style="stroke:var(--ic-accent,var(--adam-green))"/>',
  training:  '<path d="M3 10.5v3M5.5 8v8M18.5 8v8M21 10.5v3"/><path d="M8.5 6v12M15.5 6v12M8.5 12h7" style="stroke:var(--ic-accent,var(--adam-green))"/>',
  nutrition: '<path d="M12 8c-2.5-1.5-6-.5-6 4 0 4 2.5 8 4.5 8 .8 0 1-.4 1.5-.4s.7.4 1.5.4c2 0 4.5-4 4.5-8 0-4.5-3.5-5.5-6-4z"/><path d="M12 8c0-2 1-3.5 3-4" style="stroke:var(--ic-accent,var(--adam-green))"/>',
  rehab:     '<path d="M4.5 14.5 14.5 4.5a3.5 3.5 0 0 1 5 5l-10 10a3.5 3.5 0 0 1-5-5z"/><path d="M9.2 9.2l5.6 5.6M11 13h.01M13 11h.01" style="stroke:var(--ic-accent,var(--adam-green))"/>',
  store:     '<path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2"/><path d="M9.5 13a2.5 2.5 0 0 0 5 0" style="stroke:var(--ic-accent,var(--adam-green))"/>',
  profile:   '<path d="M12 11.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/><path d="M4.5 20.5c1-4 4-6 7.5-6s6.5 2 7.5 6" style="stroke:var(--ic-accent,var(--adam-green))"/>',
  consult:   '<path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-7l-5 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/><path d="M12 8v5M9.5 10.5h5" style="stroke:var(--ic-accent,var(--adam-green))"/>',
  activity:  '<path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z"/><path d="M6.5 12H9l1.5-3 3 6 1.5-3h2.5" style="stroke:var(--ic-accent,var(--adam-green))"/>',
  classes:   '<path d="M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5"/><path d="M16.5 11a2.4 2.4 0 1 0-.5-4.7M17 14c2.2.4 3.5 2.2 3.5 5" style="stroke:var(--ic-accent,var(--adam-green))"/>',
  chat:      '<path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-7l-5 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01" style="stroke:var(--ic-accent,var(--adam-green))"/>',
  injury:    '<path d="M5 8h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM9 8V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/><path d="M12 11.5v5M9.5 14h5" style="stroke:var(--ic-accent,var(--adam-green))"/>',
  team:      '<path d="M12 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6.5 19c.5-3 2.7-5 5.5-5s5 2 5.5 5"/><path d="M5 10a2 2 0 1 1 0-4M19 10a2 2 0 1 0 0-4" style="stroke:var(--ic-accent,var(--adam-green))"/>',
  medlib:    '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M12 8v5M9.5 10.5h5" style="stroke:var(--ic-accent,var(--adam-green))"/>',
  card:      '<path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 10.5h18M7 15h4" style="stroke:var(--ic-accent,var(--adam-green))"/>',
  calc:      '<path d="M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM8 7h8v3H8z"/><path d="M9 14h.01M12 14h.01M15 14h.01M9 17.5h.01M12 17.5h.01M15 17.5h.01" style="stroke:var(--ic-accent,var(--adam-green))"/>',
  progress:  '<path d="M4 4v16h16"/><path d="M8 15l3-4 3 2 5-6" style="stroke:var(--ic-accent,var(--adam-green))"/>',
  water:     '<path d="M12 3.2c3.4 4 6 7 6 10.2a6 6 0 0 1-12 0c0-3.2 2.6-6.2 6-10.2z"/>',
  clients:   '<circle cx="8.4" cy="8" r="3"/><path d="M2.6 19.5c0-3.2 2.6-5.8 5.8-5.8s5.8 2.6 5.8 5.8"/><circle cx="17" cy="9.2" r="2.3"/><path d="M15.6 14.1c2.5.3 4.4 2.3 4.4 5.4"/>',
  shield:    '<path d="M12 3l7 3v5.5c0 4.2-2.9 7.9-7 9-4.1-1.1-7-4.8-7-9V6z"/><polyline points="9 12 11 14 15 9.5"/>',
  gear:      '<circle cx="12" cy="12" r="3"/><path d="M19 12c0 .4 0 .8-.1 1.2l2 1.6-2 3.4-2.3-.9c-.6.5-1.3.9-2 1.2L14 21h-4l-.6-2.5c-.7-.3-1.4-.7-2-1.2l-2.3.9-2-3.4 2-1.6C5 12.8 5 12.4 5 12s0-.8.1-1.2l-2-1.6 2-3.4 2.3.9c.6-.5 1.3-.9 2-1.2L10 3h4l.6 2.5c.7.3 1.4.7 2 1.2l2.3-.9 2 3.4-2 1.6c.1.4.1.8.1 1.2z"/>',
  mail:      '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="m3.6 7 8.4 6 8.4-6"/>',
  chart:     '<path d="M3 20h18"/><rect x="5" y="11" width="3.5" height="7" rx="1"/><rect x="10.25" y="7" width="3.5" height="11" rx="1"/><rect x="15.5" y="14" width="3.5" height="4" rx="1"/>',
  pin:       '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3" style="stroke:var(--ic-accent,var(--adam-green))"/>',
  clock:     '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2" style="stroke:var(--ic-accent,var(--adam-green))"/>',
  price:     '<path d="M20.5 12.6 12.4 20.7a2 2 0 0 1-2.8 0l-6.3-6.3a2 2 0 0 1-.6-1.6l.5-6a2 2 0 0 1 1.8-1.8l6-.5a2 2 0 0 1 1.6.6l6.3 6.3a2 2 0 0 1 0 2.8z"/><circle cx="8.4" cy="8.4" r="1.5"/>',
  box:       '<path d="M3.5 7.5 12 3.6l8.5 3.9v9L12 20.4 3.5 16.4z"/><path d="M3.5 7.5 12 11.4l8.5-3.9"/><line x1="12" y1="11.4" x2="12" y2="20.4"/>',
  star:      '<path d="m12 3.6 2.6 5.3 5.9.9-4.2 4.1 1 5.8-5.3-2.8-5.3 2.8 1-5.8L3.5 9.8l5.9-.9z"/>',
  lock:      '<rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7"/><circle cx="12" cy="15.4" r="1.4"/>',
  /* شعارات السوشيال بشكلها المعروف — مرسومة، مش إيموچي كيبورد */
  instagram: '<rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5"/><circle cx="12" cy="12" r="4.1"/><circle cx="17.1" cy="6.9" r="1.15" fill="currentColor" stroke="none"/>',
  facebook:  '<path d="M13.6 21v-7.6h2.6l.4-3h-3V8.5c0-.9.25-1.5 1.5-1.5h1.6V4.3c-.3 0-1.25-.13-2.35-.13-2.32 0-3.9 1.42-3.9 4.02v2.2H7.8v3h2.65V21"/>',
  tiktok:    '<path d="M14.2 3.2v10.9a3.4 3.4 0 1 1-3.4-3.4c.34 0 .67.05.98.15"/><path d="M14.2 3.2c.35 2.4 2.1 4.1 4.6 4.35"/>',
  whatsapp:  '<path d="M3.6 20.4 5 16.5a7.7 7.7 0 1 1 2.9 2.85z"/><path d="M9.1 9c.3 1.4 1 2.6 2 3.6s2.2 1.7 3.6 2"/><path d="M9.1 9c-.2-.5-.6-.9-1.1-.8-.6.1-1.2.7-1.3 1.4"/><path d="M14.7 14.6c.5.2.9.6.8 1.1-.1.6-.7 1.2-1.4 1.3"/>',
  youtube:   '<rect x="2.6" y="5.4" width="18.8" height="13.2" rx="4"/><path d="M10.4 9.3 15.4 12l-5 2.7z"/>',
  search:    '<circle cx="10.8" cy="10.8" r="6.4"/><line x1="15.6" y1="15.6" x2="20.5" y2="20.5"/>',
  friend:    '<circle cx="8.4" cy="8" r="3"/><path d="M2.6 19.5c0-3.2 2.6-5.8 5.8-5.8s5.8 2.6 5.8 5.8"/><circle cx="17" cy="9.2" r="2.3"/><path d="M15.6 14.1c2.5.3 4.4 2.3 4.4 5.4"/>',
  sparkle:   '<path d="M12 3.4 13.7 9l5.6 1.7-5.6 1.7L12 18l-1.7-5.6L4.7 10.7 10.3 9z"/><path d="M18.4 3.2 19 5l1.8.6-1.8.6-.6 1.8-.6-1.8L16 5.6 17.8 5z"/>',
  /* حالات النوم */
  sleep_solid:  '<path d="M20.5 14.6A8.6 8.6 0 0 1 9.4 3.5a8.6 8.6 0 1 0 11.1 11.1z"/>',
  sleep_broken: '<path d="M20.5 14.6A8.6 8.6 0 0 1 9.4 3.5a8.6 8.6 0 1 0 11.1 11.1z"/><line x1="3.2" y1="20.8" x2="20.8" y2="3.2" stroke-width="2.2"/>',
  sleep_short:  '<circle cx="12" cy="13" r="7.8"/><path d="M12 9v4.2l2.8 1.7"/><path d="M9.2 2.6h5.6"/>',
  sleep_shifts: '<path d="M4.2 11.4a7.8 7.8 0 0 1 13.2-4.6l2.4 2.2"/><path d="M19.8 12.6a7.8 7.8 0 0 1-13.2 4.6L4.2 15"/><path d="M20 5.2v4h-4"/><path d="M4 18.8v-4h4"/>',
  /* ===== الحالات الصحية: أيقونات طبية مرسومة بدل الإيموچي ===== */
  drop:      '<path d="M12 3.2c3.4 4 6 7 6 10.2a6 6 0 0 1-12 0c0-3.2 2.6-6.2 6-10.2z"/>',
  glucose:   '<path d="M12 3.2c3.4 4 6 7 6 10.2a6 6 0 0 1-12 0c0-3.2 2.6-6.2 6-10.2z"/><path d="M9.4 13.4h5.2"/><path d="M12 10.8v5.2"/>',
  pulse:     '<path d="M3 12.2h3.6l2-5.4 3.2 10.8 2.2-7 1.6 3.4H21"/>',
  heart:     '<path d="M12 20.5s-7.5-4.6-7.5-9.7A4.3 4.3 0 0 1 12 8a4.3 4.3 0 0 1 7.5 2.8c0 5.1-7.5 9.7-7.5 9.7z"/>',
  lungs:     '<path d="M12 3.5v9"/><path d="M12 9.5c-1.2-1-2.6-1.4-3.8-.5C6.6 10.1 5 13 5 16.2c0 2.5 1 4.3 2.7 4.3 1.6 0 2.6-1 3.1-2.6"/><path d="M12 9.5c1.2-1 2.6-1.4 3.8-.5C17.4 10.1 19 13 19 16.2c0 2.5-1 4.3-2.7 4.3-1.6 0-2.6-1-3.1-2.6"/>',
  ovary:     '<circle cx="8.6" cy="14.2" r="4.4"/><circle cx="8.6" cy="14.2" r="1.5"/><path d="M11.6 11 19 3.6"/><path d="M15.4 3.6H19v3.6"/>',
  thyroid:   '<path d="M7.6 8.2c-1 3.2.4 6.6 2.6 7.8 1.2.6 2.4.6 3.6 0 2.2-1.2 3.6-4.6 2.6-7.8"/><path d="M6.4 6.4h11.2"/><path d="M12 16.6v4"/>',
  kidney:    '<path d="M9.6 3.8c2.6 0 4.4 2.2 4.4 5.2 0 2.4-1.2 3.4-1.2 5.4 0 2.4 1.8 3.2 1.8 5"/><path d="M9.6 3.8C6.4 3.8 4 7 4 11.4S6.4 20 9.6 20c1.8 0 3.2-1 4-2.6"/>',
  liver:     '<path d="M4 8.4c3.4-2.6 9-3.4 13.4-2.2 2 .6 2.8 2 2.4 4-.6 3.2-3 6.8-6.4 8.4-2.6 1.2-5 .4-6.8-1.6C4.6 14.8 3.6 11.4 4 8.4z"/><path d="M9.4 6.6c.6 3.4 1.6 6.6 3.4 9.4"/>',
  spine:     '<path d="M12 3v18"/><path d="M8.8 5.4h6.4"/><path d="M8.8 9.2h6.4"/><path d="M8.8 13h6.4"/><path d="M8.8 16.8h6.4"/>',
  joint:     '<circle cx="7.4" cy="7.4" r="3"/><circle cx="16.6" cy="16.6" r="3"/><path d="M9.5 9.5l5 5"/>',
  bone:      '<path d="M6.4 17.6 17 7"/><circle cx="4.9" cy="19.1" r="2.1"/><circle cx="7.4" cy="20" r="2.1"/><circle cx="19.1" cy="4.9" r="2.1"/><circle cx="16.6" cy="4" r="2.1"/>',
  stomach:   '<path d="M8.6 3.6v5.2c0 2 1.2 3 2.8 3.4 3 .8 5.2 2.4 5.2 5 0 2.6-2.2 4.4-5 4.4-2.6 0-4.6-1.4-5.2-3.6"/><path d="M6.6 3.6h4"/>',
  toe:       '<path d="M6 20.4c-1-2.4-1.4-5-1.4-7.4C4.6 8 7.6 4 12 4s7.4 4 7.4 9c0 2.4-.4 5-1.4 7.4z"/><circle cx="16.4" cy="8.6" r="1.6"/>',
  bolt:      '<path d="M13.4 2.6 5.6 13.4h5.2l-1.2 8 7.8-10.8h-5.2z"/>',
  pregnant:  '<circle cx="11.4" cy="4.4" r="2.4"/><path d="M11.4 8c-1.8 0-3 1.4-3 3.4V21"/><path d="M11.4 10.4c2.6 0 4.6 1.8 4.6 4.2s-2 4.2-4.6 4.2"/>',
  baby:      '<path d="M7.4 9.6h9.2c0 4.6-2 8.4-4.6 8.4S7.4 14.2 7.4 9.6z"/><path d="M12 9.6V6.4a2.6 2.6 0 0 1 2.6-2.6"/><path d="M9 21h6"/>',
  seedling:  '<path d="M12 20.4v-7"/><path d="M12 13.4c0-3-2.2-5.4-5.2-5.4 0 3 2.2 5.4 5.2 5.4z"/><path d="M12 13.4c0-3.4 2.4-6 5.6-6 0 3.4-2.4 6-5.6 6z"/>',
  star:      '<path d="m12 3.6 2.6 5.3 5.9.9-4.2 4.1 1 5.8-5.3-2.8-5.3 2.8 1-5.8L3.5 9.8l5.9-.9z"/>',
  moon:      '<path d="M20.5 14.6A8.6 8.6 0 0 1 9.4 3.5a8.6 8.6 0 1 0 11.1 11.1z"/>',
  warning:   '<path d="M12 3.6 21.4 20H2.6L12 3.6z"/><line x1="12" y1="9.6" x2="12" y2="14.2"/><line x1="12" y1="16.8" x2="12" y2="16.82"/>',
  pill:      '<rect x="3.2" y="9" width="17.6" height="6" rx="3" transform="rotate(-38 12 12)"/><line x1="12" y1="8" x2="12" y2="16" transform="rotate(-38 12 12)"/>',
  check:     '<polyline points="4.5 12.6 9.6 17.4 19.5 6.8"/>',
  trash:     '<path d="M4.6 6.6h14.8"/><path d="M9.2 6.6V4.8h5.6v1.8"/><path d="M6.4 6.6 7.3 20h9.4l.9-13.4"/><line x1="10.2" y1="10" x2="10.5" y2="16.8"/><line x1="13.8" y1="10" x2="13.5" y2="16.8"/>',
  save:      '<path d="M5 4.5h11L19.5 8v11a.5.5 0 0 1-.5.5H5a.5.5 0 0 1-.5-.5V5a.5.5 0 0 1 .5-.5z"/><path d="M8 4.5v5h7v-5"/><rect x="8" y="13" width="8" height="6.5"/>',
  gift:      '<rect x="3.4" y="8.4" width="17.2" height="4.2" rx="1"/><path d="M5 12.6V20h14v-7.4"/><line x1="12" y1="8.4" x2="12" y2="20"/><path d="M12 8.4C10.8 5.6 9.4 4 7.8 4a2.2 2.2 0 0 0 0 4.4z"/><path d="M12 8.4C13.2 5.6 14.6 4 16.2 4a2.2 2.2 0 0 1 0 4.4z"/>',
  graduate:  '<path d="M2.6 8.8 12 4.6l9.4 4.2L12 13z"/><path d="M6.6 10.6v4.6c0 1.6 2.4 2.8 5.4 2.8s5.4-1.2 5.4-2.8v-4.6"/><line x1="21.4" y1="8.8" x2="21.4" y2="14"/>',
  refresh:   '<path d="M4.2 11.4a7.8 7.8 0 0 1 13.2-4.6l2.4 2.2"/><path d="M19.8 12.6a7.8 7.8 0 0 1-13.2 4.6L4.2 15"/><path d="M20 5.2v4h-4"/><path d="M4 18.8v-4h4"/>',
  down:      '<line x1="12" y1="4.5" x2="12" y2="18"/><polyline points="6.5 12.5 12 18.5 17.5 12.5"/>',
  /* ===== الوجبات وأقسام التمرين وتصنيفات الأكل ===== */
  sunrise:   '<circle cx="12" cy="14.6" r="3.6"/><path d="M12 6.6V3.4"/><path d="M5.6 8.2 3.9 6.5"/><path d="M18.4 8.2l1.7-1.7"/><path d="M2.6 18.8h18.8"/>',
  plate:     '<circle cx="12" cy="12" r="7.6"/><circle cx="12" cy="12" r="3.4"/>',
  cup:       '<path d="M6.4 6.4h11.2l-1 13.2H7.4z"/><path d="M6.4 10.4h11.2"/>',
  flame:     '<path d="M12 21c3.6 0 6.2-2.4 6.2-5.8 0-4.2-4-5.6-3.4-10.2-2.2.9-4.4 3-4.4 5.6 0 1.4-.9 2.2-1.8 1.4-.6-.5-.9-1.4-.9-2.2-1.2 1.4-2 3.3-2 5.4C5.7 18.6 8.4 21 12 21z"/>',
  run:       '<circle cx="14.6" cy="4.8" r="2.1"/><path d="M8 21l2.8-5.2-2.4-2.8.9-4.6 3.9-1.4 3 2.7 3.2.9"/><path d="M10.8 15.8 15 17l1.6 4"/><path d="M8.6 9.6 5 10.8"/>',
  yoga:      '<circle cx="12" cy="4.6" r="2.1"/><path d="M12 8v5"/><path d="M4.6 10.4 12 13l7.4-2.6"/><path d="M12 13 8 20"/><path d="M12 13l4 7"/>',
  meat:      '<path d="M8.8 4.2c3.6 0 6.6 2.8 6.6 6.4 0 2.6-1.6 4.2-1.6 6.2 0 1.6 1 2.4 1 3.6"/><path d="M8.8 4.2C5.4 4.2 3 7.2 3 11.2s2.4 7.2 5.8 7.2c1.8 0 3.2-1 4-2.4"/>',
  bowl:      '<path d="M3.4 11.4h17.2c0 4.6-3.8 8.2-8.6 8.2S3.4 16 3.4 11.4z"/><path d="M8.4 8.4c0-1.6 1.6-2 1.6-3.4M12 8.4c0-1.6 1.6-2 1.6-3.4M15.6 8.4c0-1.6 1.6-2 1.6-3.4"/>',
  milk:      '<path d="M9 3h6v3.4l2 3.4V21H7V9.8l2-3.4z"/><path d="M7 12.6h10"/>',
  apple:     '<path d="M12 8.5c-2.8 0-5 2.3-5 5.8 0 3 2.1 5.7 4 5.7.8 0 1.2-.4 1.9-.4.7 0 1.1.4 1.9.4 1.7 0 3.7-2.4 3.9-5.1.2-2.7-1.5-4.6-3.4-5"/><path d="M12 8.5V6.3c0-.9.7-1.8 2-2"/>',
  salad:     '<path d="M3.6 12.6h16.8c0 4.2-3.8 7.4-8.4 7.4S3.6 16.8 3.6 12.6z"/><circle cx="9" cy="8.6" r="2.4"/><circle cx="14.4" cy="9.4" r="2"/>',
  nut:       '<path d="M12 3.6c4 0 7 3.4 7 7.6S16 20 12 20s-7-4.6-7-8.8 3-7.6 7-7.6z"/><path d="M12 5.6v13"/><path d="M8.4 9.2c1.6 1.2 2.6 2.6 3.6 4.4M15.6 9.2c-1.6 1.2-2.6 2.6-3.6 4.4"/>',
  target:    '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4.4"/><circle cx="12" cy="12" r="1.2"/>',
  trophy:    '<path d="M7.6 4h8.8v4.6c0 2.6-2 4.6-4.4 4.6S7.6 11.2 7.6 8.6z"/><path d="M7.6 5.4H4.8v1.4c0 1.8 1.2 3 2.8 3.2M16.4 5.4h2.8v1.4c0 1.8-1.2 3-2.8 3.2"/><path d="M12 13.2V17"/><path d="M8.4 20h7.2"/>',
  phone:     '<path d="M6.2 3.6h3l1.6 4-2 1.6a12.4 12.4 0 0 0 6 6l1.6-2 4 1.6v3a2 2 0 0 1-2.2 2C10.6 19.4 4.6 13.4 4.2 5.8a2 2 0 0 1 2-2.2z"/>',
  close:     '<line x1="6.2" y1="6.2" x2="17.8" y2="17.8"/><line x1="17.8" y1="6.2" x2="6.2" y2="17.8"/>',
  ban:       '<circle cx="12" cy="12" r="8.4"/><line x1="6.1" y1="17.9" x2="17.9" y2="6.1"/>',
  doctor_kit: '<path d="M8 3v5.4a4 4 0 0 0 8 0V3"/><path d="M6.2 3h2.4M15.4 3h2.4"/><path d="M12 12.4v2.3a4.3 4.3 0 0 0 8.6 0v-1"/><circle cx="20.6" cy="9.6" r="2.2"/>',
  brain:      '<path d="M9 4.5c-2 0-3.5 1.5-3.5 3.3 0 .6.2 1.1.4 1.6-1 .5-1.7 1.6-1.7 2.8 0 1 .5 1.9 1.3 2.4-.2.4-.3.9-.3 1.4 0 2 1.7 3.5 3.7 3.3"/><path d="M9 4.5c0-1.3 1.1-2.5 2.5-2.5S14 3.2 14 4.5"/><path d="M15 4.5c2 0 3.5 1.5 3.5 3.3 0 .6-.2 1.1-.4 1.6 1 .5 1.7 1.6 1.7 2.8 0 1-.5 1.9-1.3 2.4.2.4.3.9.3 1.4 0 2-1.7 3.5-3.7 3.3"/><line x1="12" y1="4.5" x2="12" y2="19.5"/>'
};

/* صور البنات بشخصية ADAM (adam-onb/{الاسم}-f.webp) — اللي مالوش نسخة بيفضل بصورة الولد */
export const FEMALE_ART = new Set(('act-active act-light act-moderate act-sedentary act-very_active blocks-1 blocks-2 blocks-3plus cond-diabetes_t1 cond-diabetes_t2 cond-disc cond-eating cond-epilepsy contact-app contact-call contact-whatsapp food-dislike food-like hours-5_6 hours-6_7 hours-7_8 hours-8_9 hours-gt9 hours-lt5 level-advanced level-beginner level-intermediate meal-1 meal-2 meal-3 meal-4 meal-5 meal-6 place-gym place-home place-multi place-outdoor sleep-broken sleep-shifts sleep-short sleep-solid body-ecto body-meso body-endo focus-training focus-nutrition focus-rehab focus-medical work-desk work-other work-physical work-shift work-student').split(' '));

export const ONB_ART = {
  cond: {
    diabetes_t1: 'cond-diabetes_t1', diabetes_t2: 'cond-diabetes_t2', hypertension: 'cond-hypertension',
    heart: 'cond-heart', asthma: 'cond-asthma', thyroid: 'cond-thyroid', anemia: 'cond-anemia',
    kidney: 'cond-kidney', liver: 'cond-liver', disc: 'cond-disc', arthritis: 'cond-arthritis',
    osteoporosis: 'cond-osteoporosis', ibs: 'cond-ibs', gout: 'cond-gout', epilepsy: 'cond-epilepsy',
    chest_pain: 'cond-chest_pain', faint_dizzy: 'cond-faint_dizzy', supervised: 'cond-supervised',
    obesity: 'cond-obesity', eating: 'cond-eating', postpartum: 'cond-postpartum', pcos: 'cond-pcos'
  },
  act: {
    sedentary: 'act-sedentary', light: 'act-light', moderate: 'act-moderate',
    active: 'act-active', very_active: 'act-very_active'
  },
  sleep: { solid: 'sleep-solid', broken: 'sleep-broken', short: 'sleep-short', shifts: 'sleep-shifts' },
  /* عدد ساعات النوم: من أقل من ٥ لآخر من ٩ */
  sleepHours: {
    lt5: 'hours-lt5', '5_6': 'hours-5_6', '6_7': 'hours-6_7',
    '7_8': 'hours-7_8', '8_9': 'hours-8_9', gt9: 'hours-gt9'
  },
  /* على كام مرة بيتقطع النوم */
  sleepBlocks: { '1': 'blocks-1', '2': 'blocks-2', '3plus': 'blocks-3plus' },
  work: { desk: 'work-desk', physical: 'work-physical', shift: 'work-shift', student: 'work-student', other: 'work-other' },
  body: { ecto: 'body-ecto', meso: 'body-meso', endo: 'body-endo' },
  /* أطباق فيها أكل حقيقي — من فوق على ترابيزة غامقة */
  meals: { '1': 'meal-1', '2': 'meal-2', '3': 'meal-3', '4': 'meal-4', '5': 'meal-5', '6': 'meal-6' },
  /* مكان التمرين */
  place: { gym: 'place-gym', home: 'place-home', outdoor: 'place-outdoor', multi: 'place-multi' },
  /* مستوى الخبرة */
  level: { beginner: 'level-beginner', intermediate: 'level-intermediate', advanced: 'level-advanced' },
  /* طريقة التواصل */
  contact: { whatsapp: 'contact-whatsapp', call: 'contact-call', app: 'contact-app' },
  /* صور صغيرة جنب حقول مش اختيارات */
  field: { mealtime: 'mealtime', foodLike: 'food-like', foodDislike: 'food-dislike' }
};

export function ringArcMarkup(cx, cy, r, color, ratio) {
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - Math.min(Math.max(ratio, 0), 1));
  return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="10" opacity="0.18"></circle>'
    + '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + circumference + '" stroke-dashoffset="' + offset + '" transform="rotate(-90 ' + cx + ' ' + cy + ')"></circle>';
}

/* خلفية بطابع كل تخصص — أنماط SVG بسيطة بتتكرر ورا الهيرو كله */
export function specBackdrop(key, color) {
  const c = color;
  if (key === 'training') {
    // ألياف عضلية: خيوط متموّجة متوازية
    return '<pattern id="bgpat" width="54" height="30" patternUnits="userSpaceOnUse">'
      + '<path d="M0 7 Q13 0 27 7 T54 7" fill="none" stroke="' + c + '" stroke-width="3.4" stroke-linecap="round"/>'
      + '<path d="M0 16 Q13 9 27 16 T54 16" fill="none" stroke="' + c + '" stroke-width="3.4" stroke-linecap="round"/>'
      + '<path d="M0 25 Q13 18 27 25 T54 25" fill="none" stroke="' + c + '" stroke-width="3.4" stroke-linecap="round"/>'
      + '</pattern>';
  }
  if (key === 'rehab') {
    // مفصل ودعامة: أقواس متكررة
    return '<pattern id="bgpat" width="40" height="34" patternUnits="userSpaceOnUse">'
      + '<path d="M6 30a14 14 0 0 1 28 0" fill="none" stroke="' + c + '" stroke-width="2.2"/>'
      + '<path d="M12 30a8 8 0 0 1 16 0" fill="none" stroke="' + c + '" stroke-width="2.2"/>'
      + '<circle cx="20" cy="30" r="2.4" fill="' + c + '"/>'
      + '</pattern>';
  }
  if (key === 'nutrition') {
    // حبوب وبذور
    return '<pattern id="bgpat" width="34" height="34" patternUnits="userSpaceOnUse">'
      + '<ellipse cx="9" cy="9" rx="5" ry="3.2" fill="' + c + '" transform="rotate(-28 9 9)"/>'
      + '<ellipse cx="25" cy="22" rx="5" ry="3.2" fill="' + c + '" transform="rotate(22 25 22)"/>'
      + '<circle cx="26" cy="7" r="2.4" fill="' + c + '"/><circle cx="8" cy="26" r="2.4" fill="' + c + '"/>'
      + '</pattern>';
  }
  if (key === 'medical') {
    // نبض قلب
    return '<pattern id="bgpat" width="70" height="30" patternUnits="userSpaceOnUse">'
      + '<path d="M0 18h14l4-11 6 22 5-13h9l4 6h28" fill="none" stroke="' + c + '" stroke-width="2.2" '
      +   'stroke-linecap="round" stroke-linejoin="round"/>'
      + '</pattern>';
  }
  if (key === 'psych') {
    // موجات تركيز متحدة المركز
    return '<pattern id="bgpat" width="52" height="52" patternUnits="userSpaceOnUse">'
      + '<circle cx="26" cy="26" r="7" fill="none" stroke="' + c + '" stroke-width="2"/>'
      + '<circle cx="26" cy="26" r="14" fill="none" stroke="' + c + '" stroke-width="1.7"/>'
      + '<circle cx="26" cy="26" r="21" fill="none" stroke="' + c + '" stroke-width="1.4"/>'
      + '</pattern>';
  }
  // progress — أعمدة صاعدة
  return '<pattern id="bgpat" width="36" height="34" patternUnits="userSpaceOnUse">'
    + '<rect x="3" y="20" width="6" height="12" rx="2" fill="' + c + '"/>'
    + '<rect x="14" y="13" width="6" height="19" rx="2" fill="' + c + '"/>'
    + '<rect x="25" y="6" width="6" height="26" rx="2" fill="' + c + '"/>'
    + '</pattern>';
}

/*
 * مشهد مرسوم لكل تخصص — بدل شخصية بلا ملامح، كل بطاقة بتوري
 * أدوات الشغل نفسها: دمبل وبرنامج، ركبة بدعامة، طبق بماكروز،
 * سماعة وتقرير، رأس بموجات تركيز. الصورة بتحكي التخصص من غير كلام.
 */
function sceneArt(key, c1, c2) {
  if (key === 'coach') {
    return ''
      + '<rect x="18" y="26" width="46" height="60" rx="7" fill="#0b1220" opacity=".85"/>'
      + '<rect x="25" y="36" width="32" height="4" rx="2" fill="' + c1 + '" opacity=".95"/>'
      + '<rect x="25" y="46" width="24" height="3.5" rx="1.75" fill="#fff" opacity=".32"/>'
      + '<rect x="25" y="55" width="30" height="3.5" rx="1.75" fill="#fff" opacity=".32"/>'
      + '<rect x="25" y="64" width="20" height="3.5" rx="1.75" fill="#fff" opacity=".32"/>'
      + '<g transform="translate(58 52) rotate(-20)">'
      +   '<rect x="0" y="12" width="9" height="22" rx="3.5" fill="' + c1 + '"/>'
      +   '<rect x="37" y="12" width="9" height="22" rx="3.5" fill="' + c1 + '"/>'
      +   '<rect x="7" y="18" width="32" height="10" rx="4" fill="' + c2 + '"/>'
      + '</g>';
  }
  if (key === 'rehab') {
    return ''
      + '<path d="M44 20c7 0 11 5 11 12v14c0 4 3 6 6 8 6 3 9 8 9 15v13" stroke="' + c2 + '" stroke-width="9" fill="none" stroke-linecap="round"/>'
      + '<circle cx="55" cy="54" r="17" fill="' + c1 + '" opacity=".28"/>'
      + '<circle cx="55" cy="54" r="10" fill="' + c1 + '"/>'
      + '<rect x="30" y="44" width="50" height="7" rx="3.5" fill="#0b1220" opacity=".8"/>'
      + '<rect x="30" y="58" width="50" height="7" rx="3.5" fill="#0b1220" opacity=".8"/>'
      + '<path d="M22 86h64" stroke="' + c1 + '" stroke-width="4" stroke-linecap="round" opacity=".5"/>';
  }
  if (key === 'nutrition') {
    return ''
      + '<circle cx="54" cy="54" r="32" fill="#0b1220" opacity=".85"/>'
      + '<circle cx="54" cy="54" r="32" fill="none" stroke="' + c1 + '" stroke-width="3" opacity=".6"/>'
      + '<path d="M54 22a32 32 0 0 1 27.7 48L54 54z" fill="' + c1 + '"/>'
      + '<path d="M81.7 70A32 32 0 0 1 26 68l28-14z" fill="' + c2 + '" opacity=".9"/>'
      + '<circle cx="54" cy="54" r="10" fill="#0b1220"/>'
      + '<rect x="20" y="86" width="68" height="5" rx="2.5" fill="' + c1 + '" opacity=".45"/>';
  }
  if (key === 'doctor') {
    return ''
      + '<rect x="24" y="20" width="48" height="62" rx="7" fill="#0b1220" opacity=".85"/>'
      + '<rect x="32" y="32" width="26" height="4" rx="2" fill="' + c1 + '" opacity=".9"/>'
      + '<path d="M32 52h8l4-9 6 18 4-9h10" stroke="' + c1 + '" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
      + '<rect x="32" y="68" width="30" height="3.5" rx="1.75" fill="#fff" opacity=".3"/>'
      + '<path d="M72 34v14a11 11 0 0 0 22 0V34" stroke="' + c2 + '" stroke-width="4.5" fill="none" stroke-linecap="round"/>'
      + '<circle cx="83" cy="62" r="7" fill="' + c1 + '"/>';
  }
  // psych — رأس بموجات تركيز
  return ''
    + '<path d="M54 22a26 26 0 0 1 26 26c0 9-5 15-9 19-3 3-5 5-5 9v6H42v-6c0-4-2-6-5-9-4-4-9-10-9-19a26 26 0 0 1 26-26z" fill="#0b1220" opacity=".85"/>'
    + '<path d="M54 22a26 26 0 0 1 26 26c0 9-5 15-9 19-3 3-5 5-5 9v6H42v-6c0-4-2-6-5-9-4-4-9-10-9-19a26 26 0 0 1 26-26z" fill="none" stroke="' + c1 + '" stroke-width="3" opacity=".7"/>'
    + '<path d="M40 52c4-7 8 7 12 0s8 7 12 0" stroke="' + c1 + '" stroke-width="3.6" fill="none" stroke-linecap="round"/>'
    + '<rect x="43" y="84" width="22" height="5" rx="2.5" fill="' + c2 + '"/>'
    + '<circle cx="82" cy="34" r="5" fill="' + c1 + '" opacity=".8"/>'
    + '<circle cx="92" cy="22" r="3" fill="' + c1 + '" opacity=".5"/>';
}

/*
 * البطاقة: لو المتخصص عنده صورة حقيقية بتتعرض هي، وغير كده بيتعرض
 * المشهد المرسوم. يعني أول ما فريقك يرفع صوره، الكاروسيل بيبقى
 * فريقك الحقيقي بدل الرسم من غير ما نغيّر أي حاجة.
 */
export function teamFigureSvg(figure) {
  const id = 'tf-' + figure.key;

  if (figure.photo) {
    return ''
      + '<svg class="team-fig-svg" viewBox="0 0 108 108" role="img" aria-hidden="true">'
      +   '<defs>'
      +     '<clipPath id="clip-' + id + '"><rect x="4" y="4" width="100" height="100" rx="26"/></clipPath>'
      +     '<linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1">'
      +       '<stop offset="0" stop-color="' + figure.c1 + '"/><stop offset="1" stop-color="' + figure.c2 + '"/>'
      +     '</linearGradient>'
      +   '</defs>'
      +   '<image href="' + figure.photo + '" x="4" y="4" width="100" height="100" '
      +     'preserveAspectRatio="xMidYMid slice" clip-path="url(#clip-' + id + ')"/>'
      +   '<rect x="4" y="4" width="100" height="100" rx="26" fill="none" '
      +     'stroke="url(#' + id + ')" stroke-width="3"/>'
      + '</svg>';
  }

  return ''
    + '<svg class="team-fig-svg" viewBox="0 0 108 108" role="img" aria-hidden="true">'
    +   '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1">'
    +     '<stop offset="0" stop-color="' + figure.c1 + '"/>'
    +     '<stop offset="1" stop-color="' + figure.c2 + '"/>'
    +   '</linearGradient></defs>'
    +   '<rect x="4" y="4" width="100" height="100" rx="26" fill="url(#' + id + ')" opacity="0.14"/>'
    +   '<rect x="4" y="4" width="100" height="100" rx="26" fill="none" '
    +     'stroke="url(#' + id + ')" stroke-width="2.5" opacity="0.6"/>'
    +   '<g transform="translate(0 2)">' + sceneArt(figure.key, figure.c1, figure.c2) + '</g>'
    + '</svg>';
}

/* شكل الجسم: نفس الرسمة بعرض مختلف لكل نوع */
export function bodyTypeArt(scale, active) {
  const c = active ? 'var(--adam-green)' : '#64748b';
  const s = scale;
  const cx = 40;
  const shoulder = 15 * s;
  const waist = 9.5 * s;
  const hip = 12 * s;
  return '<svg viewBox="0 0 80 104" aria-hidden="true">'
    + '<circle cx="' + cx + '" cy="16" r="9" fill="' + c + '"/>'
    // الجذع: كتف عريض ← وسط ← حوض
    + '<path d="M' + (cx - shoulder) + ' 30 '
    +   'Q' + cx + ' 26 ' + (cx + shoulder) + ' 30 '
    +   'L' + (cx + waist) + ' 58 '
    +   'L' + (cx + hip) + ' 74 '
    +   'L' + (cx - hip) + ' 74 '
    +   'L' + (cx - waist) + ' 58 Z" fill="' + c + '"/>'
    // الرجلين
    + '<rect x="' + (cx - hip + 1) + '" y="74" width="' + (hip - 2.5) + '" height="26" rx="' + (hip / 3) + '" fill="' + c + '"/>'
    + '<rect x="' + (cx + 1.5) + '" y="74" width="' + (hip - 2.5) + '" height="26" rx="' + (hip / 3) + '" fill="' + c + '"/>'
    // الدراعين
    + '<rect x="' + (cx - shoulder - 5.5) + '" y="31" width="5" height="30" rx="2.5" fill="' + c + '" opacity=".85"/>'
    + '<rect x="' + (cx + shoulder + 0.5) + '" y="31" width="5" height="30" rx="2.5" fill="' + c + '" opacity=".85"/>'
    + '</svg>';
}

export const SOURCE_ICONS = {
  instagram: 'instagram',
  facebook:  'facebook',
  tiktok:    'tiktok',
  whatsapp:  'whatsapp',
  youtube:   'youtube',
  google:    'google',
  friend:    'friend',
  gym:       'training',
  other:     'sparkle'
};

export function starIconSvg(filled) {
  return '<svg class="ui-icon star-icon" viewBox="0 0 24 24" fill="' + (filled ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.2 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.2 5.9-.8z"></path></svg>';
}

export function starPickerMarkup(currentRating) {
  let html = '';
  for (let i = 1; i <= 5; i++) {
    html += '<button type="button" class="star-btn' + (i <= currentRating ? ' filled' : '') + '" data-value="' + i + '">' + starIconSvg(i <= currentRating) + '</button>';
  }
  return html;
}

export const ENG_RINGS = [
  { bit: 1, key: 't', color: greenHex() },
  { bit: 2, key: 'f', color: '#f59e0b' },
  { bit: 4, key: 'w', color: '#38bdf8' }
];

export function engRingsSvg(frac, avail, size) {
  const radii = [44, 33, 22];
  let html = '<svg class="eng-svg" viewBox="0 0 100 100" width="' + size + '" height="' + size + '" aria-hidden="true">';
  ENG_RINGS.forEach(function (ring, i) {
    if (!(avail & ring.bit)) return;
    const r = radii[i];
    const len = 2 * Math.PI * r;
    const f = Math.max(0, Math.min(1, frac[ring.bit] || 0));
    html += '<circle cx="50" cy="50" r="' + r + '" fill="none" stroke="' + ring.color + '" stroke-opacity=".18" stroke-width="9"/>';
    html += '<circle class="eng-arc" cx="50" cy="50" r="' + r + '" fill="none" stroke="' + ring.color + '" stroke-width="9" stroke-linecap="round" transform="rotate(-90 50 50)" stroke-dasharray="' + len.toFixed(1) + '" stroke-dashoffset="' + (len * (1 - f)).toFixed(1) + '"/>';
  });
  return html + '</svg>';
}
