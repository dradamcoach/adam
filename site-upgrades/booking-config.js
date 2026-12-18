/*
 * Appointment calendar. The page does not invent bookings.
 * TODO (owner): pick one destination and fill only that value.
 *   mode: 'whatsapp' | 'email' | 'calendly' | 'google'
 *   whatsapp: country code + number, digits only, no plus (example: 2010XXXXXXX)
 *   email: inbox that should receive requests
 *   calendlyUrl: full https://calendly.com/... link (shown as an embed)
 *   googleCalendarUrl: full https://calendar.google.com/... appointment link
 * Edit `weekly` to the real hours. Keys are the weekday in the configured timezone:
 *   0 Sunday, 1 Monday, 2 Tuesday, 3 Wednesday, 4 Thursday, 5 Friday, 6 Saturday.
 * Times are clock times in `timezone` (default Africa/Cairo), not the visitor's laptop clock.
 * Logged-in clients can also pick a slot inside their existing team booking form;
 * that request still goes to the current ADAM booking record.
 */
window.ADAM_BOOKING_CONFIG = {
  placeholder: true,
  mode: 'whatsapp',
  whatsapp: '',
  email: '',
  calendlyUrl: '',
  googleCalendarUrl: '',
  timezone: 'Africa/Cairo',
  slotMinutes: 60,
  lookaheadDays: 21,
  weekly: {
    0: ['10:00', '12:00', '17:00', '19:00'],
    1: ['10:00', '12:00', '17:00', '19:00'],
    2: ['10:00', '12:00', '17:00', '19:00'],
    3: ['10:00', '12:00', '17:00', '19:00'],
    4: ['10:00', '12:00', '17:00', '19:00'],
    5: ['16:00', '18:00'],
    6: ['10:00', '12:00', '17:00', '19:00']
  },
  sessionTypes: [
    { id: 'training', ar: 'حصة تدريب', en: 'Training session' },
    { id: 'checkin', ar: 'متابعة', en: 'Check-in' },
    { id: 'nutrition', ar: 'استشارة تغذية', en: 'Nutrition consult' },
    { id: 'rehab', ar: 'جلسة تأهيل', en: 'Rehab session' }
  ]
};
