/* ADAM+ v6 — launcher for the TEST copy.
   Does nothing unless the page is opened with ?v6=1 (remembered for this browser tab).
   ?v6=0 turns it off again. ?v6=1&v6s=muscle (or home/sport/tools/workout/complete) opens a screen directly.
   Opens the six new screens as a full-screen layer INSIDE the app; the close button returns to the app.
   Touches no app.js code and no live data. */
(function () {
  'use strict';
  var on = false;
  try {
    var q = new URLSearchParams(location.search);
    var v = q.get('v6');
    if (v === '1') sessionStorage.setItem('adam.v6', '1');
    if (v === '0') sessionStorage.removeItem('adam.v6');
    on = sessionStorage.getItem('adam.v6') === '1';
  } catch (e) { on = new URLSearchParams(location.search).get('v6') === '1'; }
  if (!on) return;

  var SCREENS = ['home', 'muscle', 'sport', 'tools', 'workout', 'complete'];
  var host = null, btn = null, loaded = false, loading = null;
  var en = (document.documentElement.lang || 'ar') === 'en';

  function loadAssets() {
    if (loaded) return Promise.resolve();
    if (loading) return loading;
    loading = new Promise(function (resolve, reject) {
      var l = document.createElement('link');
      l.rel = 'stylesheet'; l.href = 'adam-v6.css';
      document.head.appendChild(l);
      var s = document.createElement('script');
      s.src = 'adam-v6.js';
      s.onload = function () { loaded = true; resolve(); };
      s.onerror = function () { loading = null; reject(new Error('adam-v6.js failed')); };
      document.head.appendChild(s);
    });
    return loading;
  }

  function build() {
    host = document.createElement('div');
    host.id = 'adam-v6-layer';
    host.setAttribute('role', 'dialog');
    host.setAttribute('aria-label', 'ADAM+');
    host.style.cssText = 'position:fixed;inset:0;z-index:9990;background:#050b11;overflow:auto;-webkit-overflow-scrolling:touch;display:none;';
    var close = document.createElement('button');
    close.type = 'button';
    close.id = 'adam-v6-close';
    close.textContent = en ? 'Back to app' : 'رجوع للتطبيق';
    close.style.cssText = 'position:fixed;top:max(3px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:9992;padding:4px 12px;border-radius:0 0 12px 12px;border:1px solid rgba(255,255,255,.2);border-top:0;background:rgba(8,19,28,.78);color:#cfe9dc;font:600 11px/1.2 inherit;font-family:inherit;cursor:pointer;';
    close.addEventListener('click', closeLayer);
    var mount = document.createElement('div');
    mount.id = 'adam-v6-mount';
    host.appendChild(mount);
    host.appendChild(close);
    document.body.appendChild(host);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && host.style.display !== 'none') closeLayer(); });
  }

  function openLayer(screen) {
    if (!host) build();
    loadAssets().then(function () {
      var nav = screen === 'home' ? 'today' : 'train';
      window.AdamV6.mount(document.getElementById('adam-v6-mount'), {
        screen: screen || 'home', nav: nav, status: false,
        data: { lang: en ? 'en' : 'ar', sex: 'm' }
      });
      host.style.display = 'block';
      host.scrollTop = 0;
      document.documentElement.style.overflow = 'hidden';
      if (btn) btn.style.display = 'none';
    }).catch(function () {
      if (btn) btn.textContent = en ? 'ADAM+ failed to load' : 'ADAM+ ماتحمّلش';
    });
  }

  function closeLayer() {
    if (host) host.style.display = 'none';
    document.documentElement.style.overflow = '';
    if (btn) btn.style.display = '';
  }

  function addButton() {
    btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'adam-v6-launch';
    btn.textContent = en ? 'ADAM+ new screens (test)' : 'شاشات ADAM+ الجديدة (تجربة)';
    btn.style.cssText = 'position:fixed;inset-inline-end:12px;bottom:calc(88px + env(safe-area-inset-bottom));z-index:9980;padding:10px 14px;border-radius:999px;border:1px solid rgba(80,230,140,.55);background:rgba(8,19,28,.9);color:#5bf0a0;font:700 13px/1 inherit;font-family:inherit;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.45);';
    btn.addEventListener('click', function () { openLayer('home'); });
    document.body.appendChild(btn);
  }

  function start() {
    addButton();
    try {
      var s = new URLSearchParams(location.search).get('v6s');
      if (s && SCREENS.indexOf(s) !== -1) openLayer(s);
    } catch (e) { /* ignore */ }
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
