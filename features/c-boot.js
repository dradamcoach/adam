/*
 * إقلاع إضافات تصميم C. يُحمَّل كوحدة من index.html.
 */
import { bootStoreP0 } from './store-p0.js?v=2';
import { bootHybrid } from './hybrid-player.js?v=3';
import { bootSafeHelpers } from './safe-helpers.js?v=2';
import { bootChatShare } from './chat-share.js?v=1';
import { bootAdamNutrition } from './adam-nutrition.js?v=2';

function boot() {
  bootStoreP0();
  bootHybrid();
  bootSafeHelpers();
  bootChatShare();
  bootAdamNutrition();
  window.ADAM_C = window.ADAM_C || {};
  window.ADAM_C.ackSafety = function () {
    try { localStorage.setItem('adam-safety-ack-v1', JSON.stringify({ on: true, at: new Date().toISOString(), v: 1 })); } catch (e) {}
  };
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
