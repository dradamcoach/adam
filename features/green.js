/*
 * أخضر ADAM للأماكن اللي مابتفهمش var(): الرسم على canvas، ودمج الشفافية في النص (#rrggbb + 'aa').
 * القيمة نفسها من adam-green.css.
 */
export function greenHex() {
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--adam-green-rgb');
  const p = raw.split(',').map(function (x) { return parseInt(x, 10); });
  if (p.length !== 3 || p.some(function (n) { return !(n >= 0 && n <= 255); })) return '#d9fe4e';
  return '#' + p.map(function (n) { return n.toString(16).padStart(2, '0'); }).join('');
}
