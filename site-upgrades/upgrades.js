/*
 * Homepage, library, and client-view upgrades.
 * Reads coach-profile.js, stories-data.js, booking-config.js, video-catalog.js, articles-data.js.
 * Failures here are caught so the rest of ADAM keeps running.
 */
(function () {
  'use strict';

  var liveCoach = null;
  var bookState = {};
  var openVideoId = '';

  function lang() {
    return document.documentElement.lang === 'en' ? 'en' : 'ar';
  }

  function L(ar, en) {
    return lang() === 'en' ? en : ar;
  }

  function pick(row, key) {
    if (!row) return '';
    return lang() === 'en' ? (row[key + 'En'] || row[key + 'Ar'] || '') : (row[key + 'Ar'] || row[key + 'En'] || '');
  }

  function el(tag, cls) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    return node;
  }

  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function stars(avg) {
    var n = Math.max(0, Math.min(5, Math.round(Number(avg) || 0)));
    return '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n);
  }

  function looksLikeEmail(value) {
    return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(value || ''));
  }

  function levelLabel(level) {
    if (level === 3) return L('متقدم', 'Advanced');
    if (level === 2) return L('متوسط', 'Intermediate');
    return L('مبتدئ', 'Beginner');
  }

  function cairoToday() {
    var tz = (window.ADAM_BOOKING_CONFIG && window.ADAM_BOOKING_CONFIG.timezone) || 'Africa/Cairo';
    try {
      return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    } catch (error) {
      return new Date().toISOString().slice(0, 10);
    }
  }

  function addDays(iso, days) {
    var parts = iso.split('-');
    var date = new Date(Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])));
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
  }

  function weekday(iso) {
    var parts = iso.split('-');
    var date = new Date(Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]), 12));
    var tz = (window.ADAM_BOOKING_CONFIG && window.ADAM_BOOKING_CONFIG.timezone) || 'Africa/Cairo';
    try {
      var name = new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'short' }).format(date);
      return { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[name];
    } catch (error) {
      return date.getUTCDay();
    }
  }

  function monthLabel(ym) {
    var parts = ym.split('-');
    var date = new Date(Date.UTC(Number(parts[0]), Number(parts[1]) - 1, 1, 12));
    var tz = (window.ADAM_BOOKING_CONFIG && window.ADAM_BOOKING_CONFIG.timezone) || 'Africa/Cairo';
    try {
      return new Intl.DateTimeFormat(lang() === 'en' ? 'en-GB' : 'ar-EG', { timeZone: tz, month: 'long', year: 'numeric' }).format(date);
    } catch (error) {
      return ym;
    }
  }

  function shiftMonth(ym, delta) {
    var parts = ym.split('-');
    var date = new Date(Date.UTC(Number(parts[0]), Number(parts[1]) - 1 + delta, 1));
    var month = String(date.getUTCMonth() + 1);
    if (month.length < 2) month = '0' + month;
    return date.getUTCFullYear() + '-' + month;
  }

  function daysInMonth(ym) {
    var parts = ym.split('-');
    return new Date(Date.UTC(Number(parts[0]), Number(parts[1]), 0)).getUTCDate();
  }

  function slotsFor(iso) {
    var cfg = window.ADAM_BOOKING_CONFIG || {};
    var weekly = cfg.weekly || {};
    var day = weekday(iso);
    var list = weekly[day] || weekly[String(day)] || [];
    return list.slice();
  }

  function safeHttp(url) {
    return /^https:\/\/[^\s]+$/i.test(String(url || ''));
  }

  function digits(value) {
    return String(value || '').replace(/\D/g, '');
  }

  function embedSrc(url) {
    if (!safeHttp(url)) return '';
    try {
      var parsed = new URL(url);
      var host = parsed.hostname.replace(/^www\./, '');
      if (host === 'youtu.be') {
        var id = parsed.pathname.replace(/\//g, '');
        return id ? 'https://www.youtube.com/embed/' + encodeURIComponent(id) : '';
      }
      if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
        var video = parsed.searchParams.get('v');
        if (video) return 'https://www.youtube.com/embed/' + encodeURIComponent(video);
        var shorts = parsed.pathname.match(/\/shorts\/([^/]+)/);
        if (shorts) return 'https://www.youtube.com/embed/' + encodeURIComponent(shorts[1]);
      }
      if (host === 'vimeo.com' || host === 'player.vimeo.com') {
        var clip = parsed.pathname.split('/').filter(Boolean).pop();
        return clip ? 'https://player.vimeo.com/video/' + encodeURIComponent(clip) : '';
      }
      if (host === 'calendly.com') return url;
      if (host === 'calendar.google.com') return url;
    } catch (error) {
      return '';
    }
    return '';
  }

  function setMeta() {
    var ar = lang() !== 'en';
    if (document.body && document.getElementById('adam-coach-public')) {
      document.title = ar
        ? 'ADAM — تدريب وتأهيل وتغذية رياضية'
        : 'ADAM — Training, rehab and nutrition';
      var desc = ar
        ? 'ADAM (adamxfit.com) — منصة تدريب وتغذية وتأهيل رياضي. برنامج من متخصص، مكتبة تمارين متحركة، وحجز مواعيد.'
        : 'ADAM (adamxfit.com) — training, nutrition, and sports rehab. A program from a real specialist, a motion exercise library, and appointment booking.';
      var description = document.querySelector('meta[name="description"]');
      if (description) description.setAttribute('content', desc);
      var ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) ogTitle.setAttribute('content', document.title);
      var ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc) ogDesc.setAttribute('content', desc);
      document.documentElement.lang = ar ? 'ar' : 'en';
      document.documentElement.dir = ar ? 'rtl' : 'ltr';
      var jump = document.querySelector('.adam-jump');
      if (jump) jump.setAttribute('aria-label', ar ? 'أقسام الصفحة' : 'On this page');
      var foot = document.querySelector('.adam-foot nav');
      if (foot) foot.setAttribute('aria-label', ar ? 'صفحات ADAM' : 'ADAM pages');
    }
  }

  function translateStatic() {
    document.querySelectorAll('.adam-i18n').forEach(function (node) {
      var ar = node.getAttribute('data-ar');
      var en = node.getAttribute('data-en');
      if (ar || en) node.textContent = L(ar || '', en || '');
    });
  }

  function profile() {
    return window.ADAM_COACH_PROFILE || { placeholder: true, credentials: [] };
  }

  function renderCoach(mountId, source) {
    var mount = document.getElementById(mountId);
    if (!mount) return;
    var base = profile();
    var live = source === 'public' ? null : liveCoach;
    clear(mount);

    var card = el('article', 'adam-coach-card');
    var photo = document.createElement('img');
    photo.className = 'adam-coach-photo';
    photo.alt = L('صورة المدرب', 'Coach photo');
    var photoSrc = (live && live.photo) || base.photo || 'assets/coach/coach-placeholder.svg';
    photo.src = photoSrc;
    photo.addEventListener('error', function () {
      photo.src = 'assets/coach/coach-placeholder.svg';
    });
    card.appendChild(photo);

    var copy = el('div', 'adam-coach-copy');
    var incomplete = base.placeholder !== false || !(base.nameAr || base.nameEn);
    if (!live && incomplete) {
      var badge = el('div', 'adam-badge');
      badge.textContent = L('ملف المدرب', 'Coach profile');
      copy.appendChild(badge);
    }
    var name = el('h3', 'adam-coach-name');
    var liveName = live && live.name && !looksLikeEmail(live.name) ? live.name : '';
    var configName = pick(base, 'name');
    name.textContent = liveName || configName || L('مدربك', 'Your coach');
    copy.appendChild(name);
    var role = el('p', 'adam-coach-role');
    role.textContent = pick(base, 'role') || L('مدرب اللياقة', 'Fitness coach');
    copy.appendChild(role);
    if (live && looksLikeEmail(live.name) && live.email) {
      var mail = el('p', 'adam-coach-role');
      mail.textContent = live.email;
      copy.appendChild(mail);
    }
    var bio = pick(base, 'bio') || (live && live.bio) || '';
    if (bio) {
      var bioNode = el('p', 'adam-coach-bio');
      bioNode.textContent = bio;
      copy.appendChild(bioNode);
    } else if (!live) {
      var bioWait = el('p', 'adam-coach-bio');
      bioWait.textContent = L('الاسم والصورة والنبذة تظهر هنا فور إضافتها.', 'Name, photo, and bio appear here once they are added.');
      copy.appendChild(bioWait);
    }
    card.appendChild(copy);

    var rating = el('div', 'adam-rating');
    var starNode = el('div', 'adam-stars');
    var ratingText = el('p');
    var count = live && Number(live.ratingCount) > 0 ? Number(live.ratingCount) : (base.ratingCount != null ? Number(base.ratingCount) : 0);
    var avg = live && Number(live.ratingCount) > 0 ? Number(live.ratingAvg) : (base.rating != null ? Number(base.rating) : NaN);
    if (count > 0 && !isNaN(avg)) {
      starNode.textContent = stars(avg);
      starNode.setAttribute('aria-hidden', 'true');
      ratingText.textContent = L(avg.toFixed(1) + ' من 5 · ' + count + ' تقييم', avg.toFixed(1) + ' of 5 · ' + count + ' reviews');
    } else {
      starNode.className += ' is-empty';
      starNode.textContent = '☆☆☆☆☆';
      starNode.setAttribute('aria-hidden', 'true');
      ratingText.textContent = L('التقييم يظهر بعد مراجعات حقيقية', 'Rating appears after real reviews');
    }
    rating.appendChild(starNode);
    rating.appendChild(ratingText);
    card.appendChild(rating);

    var creds = el('div', 'adam-creds');
    var credTitle = el('p');
    credTitle.textContent = L('المؤهلات', 'Credentials');
    creds.appendChild(credTitle);
    var chips = el('div', 'adam-chips');
    var filled = [];
    if (live && live.certifications) {
      String(live.certifications).split(/\s*[|\n•·]\s*/).forEach(function (item) {
        if (item.trim()) filled.push(item.trim());
      });
    }
    (base.credentials || []).forEach(function (item) {
      var text = lang() === 'en' ? (item.en || item.ar || '') : (item.ar || item.en || '');
      if (text) filled.push(text);
    });
    if (!filled.length) {
      var empty = el('span', 'adam-chip is-empty');
      empty.textContent = L('المؤهلات تُعرض هنا', 'Credentials appear here');
      chips.appendChild(empty);
    } else {
      filled.forEach(function (text) {
        var chip = el('span', 'adam-chip');
        chip.textContent = text;
        chips.appendChild(chip);
      });
    }
    creds.appendChild(chips);
    card.appendChild(creds);

    if (source === 'public') {
      var actions = el('div', 'adam-actions');
      var book = el('button', 'adam-primary');
      book.type = 'button';
      book.textContent = L('احجز موعدًا', 'Book a time');
      book.addEventListener('click', function () {
        var target = document.getElementById('adam-book-public');
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      actions.appendChild(book);
      card.appendChild(actions);
    }
    mount.appendChild(card);
  }

  function renderVideos(mountId) {
    var mount = document.getElementById(mountId);
    if (!mount) return;
    clear(mount);
    var grid = el('div', mountId === 'adam-video-mount-lib' ? 'adam-video-grid adam-rail' : 'adam-video-grid');
    (window.ADAM_VIDEO_CATALOG || []).forEach(function (item) {
      if (!item || !item.media) return;
      var card = el('article', 'adam-vcard');
      var hit = el('button', 'adam-vcard-hit');
      hit.type = 'button';
      var title = pick(item, 'title');
      var muscle = pick(item, 'muscle');
      hit.setAttribute('aria-label', L('تشغيل ', 'Play ') + title);

      var thumb = el('div', 'adam-thumb');
      var img = document.createElement('img');
      img.src = item.media;
      img.alt = title + ' — ' + muscle;
      img.loading = 'lazy';
      img.decoding = 'async';
      thumb.appendChild(img);
      thumb.appendChild(el('span', 'adam-play'));
      hit.appendChild(thumb);

      var body = el('div', 'adam-vbody');
      var h = el('h3', 'adam-vtitle');
      h.textContent = title;
      body.appendChild(h);
      var meta = el('p', 'adam-meta');
      meta.textContent = muscle + (pick(item, 'musclesAlso') ? ' · ' + pick(item, 'musclesAlso') : '');
      body.appendChild(meta);
      var level = el('div', 'adam-level lvl-' + (item.level || 1));
      level.textContent = levelLabel(item.level || 1);
      body.appendChild(level);
      var cue = el('p', 'adam-meta');
      cue.textContent = pick(item, 'cue');
      body.appendChild(cue);
      hit.appendChild(body);
      hit.addEventListener('click', function () { openPlayer(item); });
      card.appendChild(hit);
      grid.appendChild(card);
    });
    mount.appendChild(grid);
  }

  function ensurePlayer() {
    var box = document.getElementById('adam-player');
    if (box) return box;
    box = el('div', 'adam-player');
    box.id = 'adam-player';
    box.hidden = true;
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    var sheet = el('div', 'adam-player-sheet');
    var bar = el('div', 'adam-player-bar');
    var close = el('button', 'adam-player-x');
    close.type = 'button';
    close.id = 'adam-player-close';
    close.textContent = '×';
    close.setAttribute('aria-label', L('إغلاق', 'Close'));
    close.addEventListener('click', closePlayer);
    bar.appendChild(close);
    sheet.appendChild(bar);
    sheet.appendChild(el('div', 'adam-player-media'));
    var title = el('h3');
    title.id = 'adam-player-title';
    sheet.appendChild(title);
    sheet.appendChild(el('p', 'adam-meta adam-player-meta'));
    sheet.appendChild(el('p', 'adam-quote adam-player-cue'));
    var note = el('p', 'adam-note adam-player-note');
    sheet.appendChild(note);
    box.appendChild(sheet);
    box.addEventListener('click', function (event) {
      if (event.target === box) closePlayer();
    });
    document.body.appendChild(box);
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !box.hidden) closePlayer();
    });
    return box;
  }

  function closePlayer() {
    var box = document.getElementById('adam-player');
    if (!box) return;
    box.hidden = true;
    var media = box.querySelector('.adam-player-media');
    if (media) clear(media);
    openVideoId = '';
  }

  function openPlayer(item) {
    var box = ensurePlayer();
    openVideoId = item.id || '';
    var media = box.querySelector('.adam-player-media');
    clear(media);
    var embedded = embedSrc(item.videoUrl);
    if (embedded && /youtube|vimeo/.test(embedded)) {
      var frame = document.createElement('iframe');
      frame.src = embedded;
      frame.title = pick(item, 'title');
      frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      frame.allowFullscreen = true;
      frame.loading = 'lazy';
      media.appendChild(frame);
    } else {
      var img = document.createElement('img');
      img.src = item.media;
      img.alt = pick(item, 'title') + ' — ' + pick(item, 'muscle');
      media.appendChild(img);
    }
    box.querySelector('#adam-player-title').textContent = pick(item, 'title');
    box.querySelector('.adam-player-meta').textContent = pick(item, 'muscle') + ' · ' + levelLabel(item.level || 1) + (pick(item, 'musclesAlso') ? ' · ' + pick(item, 'musclesAlso') : '');
    box.querySelector('.adam-player-cue').textContent = pick(item, 'cue');
    box.querySelector('.adam-player-note').textContent = embedded && /youtube|vimeo/.test(embedded)
      ? ''
      : L('العرض من ملف المكتبة المتحرك. لا يوجد رابط فيديو خارجي لهذا التمرين حتى يُضاف في ملف الكتالوج.', 'Playback uses the library motion file. This exercise has no external video URL until one is added in the catalog file.');
    box.hidden = false;
    var close = document.getElementById('adam-player-close');
    if (close) {
      close.setAttribute('aria-label', L('إغلاق', 'Close'));
      close.focus();
    }
  }

  function stateFor(id) {
    if (!bookState[id]) {
      var today = cairoToday();
      bookState[id] = { ym: today.slice(0, 7), iso: '', time: '', name: '', note: '', type: 'training' };
    }
    return bookState[id];
  }

  function destination(text) {
    var cfg = window.ADAM_BOOKING_CONFIG || {};
    if (cfg.mode === 'whatsapp' && digits(cfg.whatsapp).length >= 8) {
      return { href: 'https://wa.me/' + digits(cfg.whatsapp) + '?text=' + encodeURIComponent(text), external: true };
    }
    if (cfg.mode === 'email' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cfg.email || '')) {
      var subject = L('طلب موعد — ADAM', 'ADAM appointment request');
      return { href: 'mailto:' + cfg.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text), external: false };
    }
    if (cfg.mode === 'calendly' && safeHttp(cfg.calendlyUrl)) return { href: cfg.calendlyUrl, external: true };
    if (cfg.mode === 'google' && safeHttp(cfg.googleCalendarUrl)) return { href: cfg.googleCalendarUrl, external: true };
    return null;
  }

  function renderCalendar(host, state, onPick) {
    var cfg = window.ADAM_BOOKING_CONFIG || {};
    var today = cairoToday();
    var last = addDays(today, Number(cfg.lookaheadDays) || 21);
    var head = el('div', 'adam-cal-head');
    var prev = el('button', 'adam-nav');
    prev.type = 'button';
    prev.textContent = L('السابق', 'Previous');
    prev.setAttribute('aria-label', L('الشهر السابق', 'Previous month'));
    var label = el('strong');
    label.textContent = monthLabel(state.ym);
    var next = el('button', 'adam-nav');
    next.type = 'button';
    next.textContent = L('التالي', 'Next');
    next.setAttribute('aria-label', L('الشهر التالي', 'Next month'));
    prev.addEventListener('click', function () { state.ym = shiftMonth(state.ym, -1); onPick(); });
    next.addEventListener('click', function () { state.ym = shiftMonth(state.ym, 1); onPick(); });
    head.append(prev, label, next);
    host.appendChild(head);

    var grid = el('div', 'adam-days');
    (lang() === 'en' ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : ['أحد', 'إثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت']).forEach(function (name) {
      var dow = el('div', 'adam-dow');
      dow.textContent = name;
      grid.appendChild(dow);
    });
    var firstIso = state.ym + '-01';
    var pad = weekday(firstIso);
    for (var i = 0; i < pad; i++) grid.appendChild(el('span'));
    var count = daysInMonth(state.ym);
    for (var day = 1; day <= count; day++) {
      var dd = day < 10 ? '0' + day : String(day);
      var iso = state.ym + '-' + dd;
      var button = el('button', 'adam-day' + (iso === today ? ' adam-today' : '') + (state.iso === iso ? ' adam-on' : ''));
      button.type = 'button';
      button.textContent = String(day);
      button.setAttribute('aria-pressed', state.iso === iso ? 'true' : 'false');
      var open = iso >= today && iso <= last && slotsFor(iso).length > 0;
      button.disabled = !open;
      if (open) {
        (function (picked) {
          button.addEventListener('click', function () {
            state.iso = picked;
            if (slotsFor(picked).indexOf(state.time) === -1) state.time = '';
            onPick();
          });
        })(iso);
      }
      grid.appendChild(button);
    }
    host.appendChild(grid);

    var slots = el('div', 'adam-slots');
    if (!state.iso) {
      var hint = el('p', 'adam-note');
      hint.textContent = L('اختر يومًا متاحًا، ثم وقتًا.', 'Choose an open day, then a time.');
      host.appendChild(hint);
    } else {
      slotsFor(state.iso).forEach(function (time) {
        var slot = el('button', 'adam-slot' + (state.time === time ? ' adam-on' : ''));
        slot.type = 'button';
        slot.textContent = time;
        slot.setAttribute('aria-pressed', state.time === time ? 'true' : 'false');
        slot.addEventListener('click', function () {
          state.time = time;
          onPick();
        });
        slots.appendChild(slot);
      });
      host.appendChild(slots);
    }
  }

  function requestText(state) {
    var cfg = window.ADAM_BOOKING_CONFIG || {};
    var types = cfg.sessionTypes || [];
    var found = null;
    types.forEach(function (item) { if (item.id === state.type) found = item; });
    var typeName = found ? L(found.ar, found.en) : state.type;
    var lines = [
      L('طلب موعد عبر ADAM', 'ADAM appointment request'),
      L('النوع: ', 'Type: ') + typeName,
      L('التاريخ: ', 'Date: ') + (state.iso || '—'),
      L('الوقت: ', 'Time: ') + (state.time || '—') + ' (' + (cfg.timezone || 'Africa/Cairo') + ')',
      L('الاسم: ', 'Name: ') + (state.name || '—'),
      L('ملاحظة: ', 'Note: ') + (state.note || '—')
    ];
    return lines.join('\n');
  }

  function renderPublicBooking(mountId) {
    var mount = document.getElementById(mountId);
    if (!mount) return;
    var previousName = mount.querySelector('.adam-book-name');
    var previousNote = mount.querySelector('.adam-book-note');
    var state = stateFor(mountId);
    if (previousName) state.name = previousName.value;
    if (previousNote) state.note = previousNote.value;
    clear(mount);
    var cfg = window.ADAM_BOOKING_CONFIG || {};
    if (cfg.placeholder !== false) {
      var note = el('p', 'adam-note');
      note.textContent = L(
        'اختر اليوم والوقت. إرسال الطلب يُفعَّل عندما تُربط وجهة الحجز (واتساب أو بريد أو Calendly أو تقويم Google).',
        'Choose a day and time. Sending turns on once a WhatsApp number, email, Calendly link, or Google Calendar link is connected.'
      );
      mount.appendChild(note);
    }
    var embed = '';
    if (cfg.mode === 'calendly') embed = embedSrc(cfg.calendlyUrl);
    if (cfg.mode === 'google') embed = embedSrc(cfg.googleCalendarUrl);
    if (embed && /calendly|calendar\.google/.test(embed)) {
      var frameWrap = el('div', 'adam-embed');
      var frame = document.createElement('iframe');
      frame.src = embed;
      frame.title = L('تقويم الحجز', 'Booking calendar');
      frame.loading = 'lazy';
      frameWrap.appendChild(frame);
      mount.appendChild(frameWrap);
    }

    var cal = el('div', 'adam-cal');
    mount.appendChild(cal);
    renderCalendar(cal, state, function () { renderPublicBooking(mountId); });

    var form = el('div', 'adam-book-form');
    var typeLabel = el('label');
    typeLabel.textContent = L('نوع الجلسة', 'Session type');
    var select = document.createElement('select');
    select.className = 'adam-book-type';
    (cfg.sessionTypes || []).forEach(function (item) {
      var option = document.createElement('option');
      option.value = item.id;
      option.textContent = L(item.ar, item.en);
      if (item.id === state.type) option.selected = true;
      select.appendChild(option);
    });
    select.addEventListener('change', function () { state.type = select.value; });
    form.append(typeLabel, select);

    var nameLabel = el('label');
    nameLabel.textContent = L('اسمك', 'Your name');
    var name = document.createElement('input');
    name.className = 'adam-book-name';
    name.value = state.name || '';
    name.autocomplete = 'name';
    name.addEventListener('input', function () { state.name = name.value; });
    form.append(nameLabel, name);

    var noteLabel = el('label');
    noteLabel.textContent = L('ملاحظة', 'Note');
    var area = document.createElement('textarea');
    area.className = 'adam-book-note';
    area.rows = 2;
    area.value = state.note || '';
    area.addEventListener('input', function () { state.note = area.value; });
    form.append(noteLabel, area);

    var send = el('button', 'adam-primary');
    send.type = 'button';
    send.textContent = L('أرسل طلب الموعد', 'Send appointment request');
    var status = el('p', 'adam-note');
    status.setAttribute('role', 'status');
    send.addEventListener('click', function () {
      if (!state.iso || !state.time) {
        status.textContent = L('اختر التاريخ والوقت أولًا.', 'Choose a date and a time first.');
        return;
      }
      var text = requestText(state);
      var dest = destination(text);
      if (!dest) {
        status.textContent = L('نُسخ الطلب. وجهة الإرسال لم تُربط بعد، فيمكنك إرساله بنفسك.', 'Request copied. A send destination is not connected yet, so you can send it yourself.');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).catch(function () {});
        }
        return;
      }
      window.open(dest.href, '_blank', 'noopener');
      status.textContent = L('فُتحت وجهة الحجز في نافذة جديدة.', 'The booking destination opened in a new tab.');
    });
    form.append(send, status);
    mount.appendChild(form);
  }

  function renderInline(host) {
    var form = host.closest('.booking-form') || host.parentNode;
    var dateInput = form && form.querySelector('input[type="date"]');
    var timeInput = form && form.querySelector('[data-adam-time]');
    var id = host.getAttribute('data-book-id') || 'inline';
    var state = stateFor(id);
    if (dateInput && dateInput.value) state.iso = dateInput.value;
    if (timeInput && timeInput.value) state.time = timeInput.value;
    if (state.iso && !state.ym) state.ym = state.iso.slice(0, 7);
    clear(host);
    var label = el('p', 'adam-inline-label');
    label.textContent = L('أو اختر من التقويم', 'Or pick from the calendar');
    host.appendChild(label);
    var cal = el('div');
    host.appendChild(cal);
    renderCalendar(cal, state, function () {
      if (dateInput && state.iso) dateInput.value = state.iso;
      if (timeInput) timeInput.value = state.time || '';
      host.removeAttribute('data-ready');
      renderInline(host);
      host.setAttribute('data-ready', '1');
    });
  }

  function scanInline() {
    document.querySelectorAll('.adam-book-inline:not([data-ready])').forEach(function (host, index) {
      if (!host.getAttribute('data-book-id')) host.setAttribute('data-book-id', 'inline-' + index + '-' + (host.closest('.review-card') ? 'card' : 'x'));
      host.setAttribute('data-ready', '1');
      renderInline(host);
    });
  }

  function renderStories() {
    var section = document.getElementById('adam-stories-section');
    var mount = document.getElementById('adam-stories-mount');
    if (!section || !mount) return;
    var realBox = document.getElementById('welcome-stories-section');
    var firestoreVisible = realBox && !realBox.classList.contains('hidden');
    var rows = (window.ADAM_STORIES || []).filter(function (story) {
      if (!story) return false;
      if (story.placeholder === false) return true;
      return !firestoreVisible;
    });
    if (!rows.length) {
      section.hidden = true;
      return;
    }
    section.hidden = false;
    clear(mount);
    var grid = el('div', 'adam-story-grid');
    rows.forEach(function (story, index) {
      var card = el('article', 'adam-story');
      if (story.placeholder !== false) {
        var badge = el('div', 'adam-badge');
        badge.textContent = L('بانتظار قصة بموافقة صاحبها', 'Awaiting a consented story');
        card.appendChild(badge);
      }
      var title = el('h3');
      title.textContent = pick(story, 'name') || L('العميل', 'Client');
      card.appendChild(title);
      var meta = el('p', 'adam-meta');
      var duration = pick(story, 'duration') || L('المدة تُضاف هنا', 'Duration goes here');
      var result = pick(story, 'result') || L('النتيجة تُضاف هنا', 'Result goes here');
      meta.textContent = duration + ' · ' + result;
      card.appendChild(meta);
      var pair = el('div', 'adam-pair');
      ['before', 'after'].forEach(function (side) {
        var shot = el('div', 'adam-shot');
        var path = side === 'before' ? story.beforeImage : story.afterImage;
        var caption = side === 'before' ? L('قبل', 'Before') : L('بعد', 'After');
        if (path) {
          var img = document.createElement('img');
          img.src = path;
          img.alt = (pick(story, 'name') || caption) + ' — ' + caption;
          img.loading = 'lazy';
          img.decoding = 'async';
          shot.appendChild(img);
        }
        var cap = el('span');
        cap.textContent = caption;
        shot.appendChild(cap);
        pair.appendChild(shot);
      });
      card.appendChild(pair);
      var quote = el('p', 'adam-quote');
      quote.textContent = pick(story, 'quote') || L('الاقتباس يُنشر بعد موافقة صاحبه.', 'The quote is published after the person agrees.');
      card.appendChild(quote);
      grid.appendChild(card);
    });
    mount.appendChild(grid);
  }

  function renderArticles() {
    var mount = document.getElementById('adam-articles-mount');
    if (!mount) return;
    clear(mount);
    var grid = el('div', 'adam-article-grid');
    (window.ADAM_ARTICLES || []).forEach(function (item) {
      var card = el('article', 'adam-acard');
      var h = el('h3');
      h.textContent = pick(item, 'title');
      var p = el('p', 'adam-meta');
      p.textContent = pick(item, 'dek');
      var a = document.createElement('a');
      a.href = item.href || 'articles.html';
      a.textContent = L('اقرأ المقال', 'Read the article');
      card.append(h, p, a);
      grid.appendChild(card);
    });
    mount.appendChild(grid);
  }

  function refreshPlayer() {
    if (!openVideoId) return;
    var found = null;
    (window.ADAM_VIDEO_CATALOG || []).forEach(function (item) {
      if (item.id === openVideoId) found = item;
    });
    if (found) openPlayer(found);
  }

  function renderAll() {
    try {
      translateStatic();
      setMeta();
      renderCoach('adam-coach-public-mount', 'public');
      renderCoach('adam-coach-client-mount', 'client');
      renderCoach('adam-coach-team-mount', 'team');
      renderCoach('adam-coach-pick-mount', 'public');
      renderVideos('adam-video-mount');
      renderVideos('adam-video-mount-lib');
      renderPublicBooking('adam-book-mount-public');
      renderPublicBooking('adam-book-mount-client');
      renderStories();
      renderArticles();
      document.querySelectorAll('.adam-book-inline').forEach(function (host) { host.removeAttribute('data-ready'); });
      scanInline();
      refreshPlayer();
    } catch (error) {
      if (window.console) console.error(error);
    }
  }

  document.addEventListener('adam-coach-live', function (event) {
    liveCoach = event.detail || null;
    renderCoach('adam-coach-client-mount', 'client');
    renderCoach('adam-coach-team-mount', 'team');
  });

  document.addEventListener('click', function (event) {
    var badge = event.target.closest && event.target.closest('.ex-play');
    if (!badge) return;
    var card = badge.closest('.ex-card');
    var img = card && card.querySelector('img');
    if (!card || !img) return;
    event.preventDefault();
    event.stopPropagation();
    var name = card.querySelector('.ex-name');
    var meta = card.querySelector('.ex-meta');
    var cue = card.querySelector('.ex-cue');
    var levelNode = card.querySelector('.ex-level');
    var level = levelNode && /lvl-3/.test(levelNode.className) ? 3 : (levelNode && /lvl-2/.test(levelNode.className) ? 2 : 1);
    var title = name ? name.textContent : '';
    var muscle = meta ? meta.textContent : '';
    var line = cue ? cue.textContent : '';
    openPlayer({
      id: 'lib-' + (card.getAttribute('data-id') || title),
      media: img.getAttribute('src') || '',
      videoUrl: '',
      level: level,
      titleAr: title,
      titleEn: title,
      muscleAr: muscle,
      muscleEn: muscle,
      musclesAlsoAr: '',
      musclesAlsoEn: '',
      cueAr: line,
      cueEn: line
    });
  }, true);

  function boot() {
    renderAll();
    var langButton = document.getElementById('lang-btn');
    if (langButton) langButton.addEventListener('click', function () { setTimeout(renderAll, 0); });
    var stories = document.getElementById('welcome-stories-section');
    if (stories && window.MutationObserver) {
      new MutationObserver(function () { renderStories(); }).observe(stories, { attributes: true, attributeFilter: ['class'] });
    }
    var team = document.getElementById('team-view-list');
    if (team && window.MutationObserver) {
      new MutationObserver(function () { scanInline(); }).observe(team, { childList: true, subtree: true });
    }
    document.addEventListener('click', function (event) {
      if (event.target.closest && event.target.closest('.book-session-btn')) setTimeout(scanInline, 0);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
