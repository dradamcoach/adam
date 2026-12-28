/*
 * شاشتا البداية على التصميم المعتمد (دُمجت 1 إلى 5 في شاشتين). الصفحة القديمة (الأسعار، الفريق،
 * طلبات الانضمام، الأسئلة) لسه موجودة تحت «اعرف أكثر».
 */
export function initWelcomeC(deps) {
  const screen = document.getElementById('welcome-screen');
  const box = document.getElementById('welcome-c');
  if (!screen || !box) return;
  /* شاشتان فقط قبل إنشاء الحساب: الأولى (2) والثانية (3) */
  let page = 2;
  const show = function (n) {
    page = n;
    box.querySelectorAll('.wc-page').forEach(function (s) { s.classList.toggle('on', Number(s.dataset.wc) === n); });
    for (let i = 2; i <= 3; i++) document.body.classList.toggle('wc-p' + i, i === n);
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
    else if (what === 'apple') deps.apple(document.getElementById('wc-apple-msg'));
    else if (what === 'about') full(false);
  });
  document.getElementById('wc-back-btn').addEventListener('click', function () { full(true); show(2); });
  full(true);
  show(page);
}
