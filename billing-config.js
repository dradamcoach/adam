/*
 * Billing is off until the owner fills real prices and sets enabled: true.
 * Do not invent prices here. Amounts stay null until the owner decides.
 *
 * provider:
 *   'none'   — no checkout
 *   'manual' — the client sends a transfer reference; staff confirm it
 * A card provider can be attached later by setting window.ADAM_BILLING_CHECKOUT
 * to a function (plan) => Promise. The screen calls it when provider is not 'manual'.
 */
export const BILLING = {
  enabled: false,
  currency: 'EGP',
  provider: 'manual',
  plans: [
    // { id: 'month', name: { ar: '', en: '' }, price: null, period: 'month', features: { ar: [], en: [] } }
  ],
  providerPlans: [
    // { id: 'coach-month', specialty: 'coach', name: { ar: '', en: '' }, price: null, period: 'month' }
  ],
  cta: {
    ar: 'الاشتراك المدفوع غير مفعّل بعد. استخدم ADAM مجانًا.',
    en: 'Paid plans are not switched on yet. ADAM is free to use.'
  }
};
