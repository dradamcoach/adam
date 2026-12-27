/*
 * شاشات البداية على التصميم المعتمد (1 إلى 5). الصفحة القديمة (الأسعار، الفريق،
 * طلبات الانضمام، الأسئلة) لسه موجودة تحت «اعرف أكثر».
 */
export function initWelcomeC(deps) {
  const screen = document.getElementById('welcome-screen');
  const box = document.getElementById('welcome-c');
  if (!screen || !box) return;
  let page = 1;
  /* شاشات التعريف التلاتة (49 إلى 51) بتظهر مرة واحدة قبل الدخول */
  const seenKey = 'adam-intro-seen';
  const seen = function () { try { return localStorage.getItem(seenKey) === '1'; } catch (e) { return true; } };
  const markSeen = function () { try { localStorage.setItem(seenKey, '1'); } catch (e) { /* اختياري */ } };
  const show = function (n) {
    if (n === 2 && page === 1 && !seen()) n = 6;
    if (n === 2 && page === 8) markSeen();
    page = n;
    box.querySelectorAll('.wc-page').forEach(function (s) { s.classList.toggle('on', Number(s.dataset.wc) === n); });
    for (let i = 1; i <= 8; i++) document.body.classList.toggle('wc-p' + i, i === n);
    window.scrollTo(0, 0);
  };
  const full = function (on) {
    screen.classList.toggle('wc-on', on);
    document.body.classList.toggle('wc-full', on);
    window.scrollTo(0, 0);
  };
  const click = function (id) { const el = document.getElementById(id); if (el) el.click(); };
  box.addEventListener('click', function (e) {
    const b = e.target.closest('[data-wc-go], [data-wc-do]');
    if (!b) return;
    if (b.dataset.wcGo) { show(Number(b.dataset.wcGo)); return; }
    const what = b.dataset.wcDo;
    if (what === 'login') deps.openLogin();
    else if (what === 'signup') deps.openSignup();
    else if (what === 'google') { deps.openLogin(); click('login-google-btn'); }
    else if (what === 'guest') click('welcome-guest-btn');
    else if (what === 'skip') { markSeen(); show(2); }
    else if (what === 'about') full(false);
  });
  document.getElementById('wc-back-btn').addEventListener('click', function () { full(true); show(2); });
  full(true);
  show(page);
}
