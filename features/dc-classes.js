/*
 * الكلاسات للمتدرب على التصميم المعتمد (شاشات 206 إلى 209): شبكة كلاسات،
 * تفاصيل، «تم الحجز»، وحجوزاتي. الحجز والإلغاء نفس دوال features/classes-specialists.js.
 * app.js بينادي renderClassesView من showClientClasses.
 */
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
export const classView = { mode: 'grid', id: '' };

/* ملف تقويم (ics) لميعاد الكلاس: الأسبوع القادم لو الوقت مكتوب بصيغة مفهومة */
export function classIcs(cls, name) {
  const m = String(cls.time || '').match(/(\d{1,2})(?::(\d{2}))?\s*(م|ص|am|pm)?/i);
  const start = new Date();
  if (m) {
    let h = Number(m[1]); const min = Number(m[2] || 0);
    const pm = m[3] && /م|pm/i.test(m[3]);
    if (pm && h < 12) h += 12;
    if (m[3] && /ص|am/i.test(m[3]) && h === 12) h = 0;
    start.setHours(h, min, 0, 0);
    if (start < new Date()) start.setDate(start.getDate() + 1);
  }
  const fmt = (d) => d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + 'T' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0') + '00';
  const end = new Date(start.getTime() + 60 * 60000);
  const clean = (s) => String(s || '').replace(/[\\;,]/g, ' ').replace(/\r?\n/g, ' ');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ADAM//classes//AR', 'BEGIN:VEVENT', 'UID:' + clean(cls.id) + '@adamxfit.com', 'DTSTAMP:' + fmt(new Date()), 'DTSTART:' + fmt(start), 'DTEND:' + fmt(end), 'SUMMARY:' + clean(name || cls.name), 'LOCATION:' + clean(cls.place), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
}

function downloadIcs(cls) {
  const blob = new Blob([classIcs(cls, cls.name)], { type: 'text/calendar' });
  const a = el('a'); a.href = URL.createObjectURL(blob); a.download = 'adam-class.ics';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export function renderClassesView(box, o) {
  const { mine, others, lang, photo, count, capacity, info, memberBlock, otherBlock, rerender } = o;
  const L = (ar, en) => (lang === 'en' ? en : ar);
  const all = mine.concat(others);
  let cls = all.find((c) => c.id === classView.id);
  if (!cls) classView.mode = classView.mode === 'mine' ? 'mine' : 'grid';
  const go = (mode, id) => { classView.mode = mode; classView.id = id || ''; rerender(); };
  const seats = (c) => { const cap = capacity(c); if (!cap) return ''; const left = cap - count(c); return left <= 0 ? L('مكتمل', 'Full') : left + L(' أماكن', ' places'); };
  const head = (title, sub) => { const h = el('div', 'dcc-head'); h.append(el('h2', '', title)); if (sub) h.appendChild(el('p', '', sub)); box.appendChild(h); };
  const back = () => { const b = el('button', 'dcc-back', L('‹ كل الكلاسات', '‹ All classes')); b.type = 'button'; b.addEventListener('click', () => go('grid')); box.appendChild(b); };
  const btn = (text, cls2, fn) => { const b = el('button', cls2, text); b.type = 'button'; b.addEventListener('click', fn); return b; };

  if (classView.mode === 'ok' && cls && mine.indexOf(cls) !== -1) {
    head(L('تم الحجز', 'Booked'), L('مكانك محجوز في الكلاس.', 'Your place in the class is reserved.'));
    const hero = el('div', 'dcc-hero'); const p = photo(cls); if (p) hero.appendChild(p);
    const cap = el('div', 'dcc-cap'); cap.append(el('b', '', L('تأكد مكانك', 'You’re in')), el('span', '', cls.name || '')); hero.appendChild(cap); box.appendChild(hero);
    box.appendChild(info(cls));
    const acts = el('div', 'dcc-acts');
    acts.append(btn(L('حجوزاتي', 'My bookings'), 'dcc-main', () => go('mine')), btn(L('أضفه للتقويم', 'Add to calendar'), 'secondary', () => downloadIcs(cls)));
    if (cls.place) acts.appendChild(btn(L('الموقع على الخريطة', 'Open in Maps'), 'secondary', () => window.open('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(cls.place), '_blank', 'noopener')));
    box.appendChild(acts);
    return;
  }

  if (classView.mode === 'detail' && cls) {
    back();
    head(cls.name || '', [cls.time, seats(cls)].filter(Boolean).join(' · '));
    if (mine.indexOf(cls) !== -1) memberBlock(cls, box); else otherBlock(cls, box);
    return;
  }

  if (classView.mode === 'mine') {
    back();
    head(L('حجوزاتي', 'My bookings'), L('كلاساتك المحجوزة.', 'The classes you booked.'));
    if (!mine.length) box.appendChild(el('p', 'no-class', L('لا توجد حجوزات.', 'No bookings.')));
    mine.forEach((c) => {
      const row = el('button', 'dcc-row'); row.type = 'button';
      const p = photo(c); if (p) row.appendChild(p);
      const t = el('span'); t.append(el('b', '', c.name || ''), el('small', '', [c.time, c.place].filter(Boolean).join(' · '))); row.appendChild(t);
      row.appendChild(el('em', '', L('تغيير · إلغاء', 'Change · Cancel')));
      row.addEventListener('click', () => go('detail', c.id));
      box.appendChild(row);
    });
    box.appendChild(btn(L('احجز موعدًا جديدًا', 'Book a new one'), 'dcc-main', () => go('grid')));
    return;
  }

  classView.mode = 'grid';
  head(L('الكلاسات', 'Classes'), L('اضغط على كلاس لترى تفاصيله.', 'Tap a class to see its details.'));
  if (!all.length) { box.appendChild(el('p', 'no-class', L('لا توجد كلاسات متاحة الآن.', 'No classes available right now.'))); return; }
  const grid = el('div', 'dcc-grid');
  all.forEach((c) => {
    const tile = el('button', 'dcc-tile' + (mine.indexOf(c) !== -1 ? ' on' : '')); tile.type = 'button'; tile.dataset.cls = c.id;
    const pw = el('span', 'dcc-pic'); const p = photo(c); if (p) pw.appendChild(p); tile.appendChild(pw);
    tile.append(el('b', '', c.name || ''), el('small', '', [c.time, mine.indexOf(c) !== -1 ? L('محجوز', 'Booked') : seats(c)].filter(Boolean).join(' · ')));
    tile.addEventListener('click', () => go('detail', c.id));
    grid.appendChild(tile);
  });
  box.appendChild(grid);
  if (mine.length) box.appendChild(btn(L('حجوزاتي', 'My bookings'), 'secondary', () => go('mine')));
}
