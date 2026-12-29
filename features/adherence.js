/*
 * لوحة الالتزام — قايمة صباح المدرب.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من initAdherence().
 */
import { doc, collection, getDocs, query, where } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getDoc } from './db-read.js?v=1';
import { dateStamp, todayStamp, lastDates, adherenceFor } from './shapes.js?v=3';
import { followUp, followUpEl } from './load.js?v=7';

let openChatThread, socMenu, db, t, fill, clientsScreen, adherenceScreen, problemText, showScreen, isFullCoachRole, renderCoachTiles, openCoachScreen, activeHealthItems, healthName, needsClearance, clearanceOk, loadHealthFor, healthIconEl, isFullAdminAccount, fetchStaffInjuryReports, fetchMyClientDocs, getLang, getCurrentProviderEmail;

export function initAdherence(deps) {
  ({ openChatThread, socMenu, db, t, fill, clientsScreen, adherenceScreen, problemText, showScreen, isFullCoachRole, renderCoachTiles, openCoachScreen, activeHealthItems, healthName, needsClearance, clearanceOk, loadHealthFor, healthIconEl, isFullAdminAccount, fetchStaffInjuryReports, fetchMyClientDocs, getLang, getCurrentProviderEmail } = deps);

  document.getElementById('open-adherence-btn').addEventListener('click', function () {
    showScreen(adherenceScreen);
    loadAdherence();
  });

  document.getElementById('adherence-back-btn').addEventListener('click', function () {
    showScreen(clientsScreen);
  });
}

/* ============================================================
   لوحة الالتزام — قايمة صباح المدرب
   ده اللي تطبيقات التتبّع الشخصي مستحيل تعمله: عندها العميل لوحده
   مع أرقامه. هنا في مدرب، فالبيانات المفروض توصله هو، مرتّبة
   بالأولوية: مين واقف، مين فاتر، ومين ماشي.
   ============================================================ */

/* بنفصل منطق "مين عملائي" عشان القايمة واللوحة يستخدموه الاتنين */
export function filterMyClients(docs) {
  if (isFullAdminAccount()) return docs;
  const me = String(getCurrentProviderEmail() || '').toLowerCase();
  if (!me) return [];
  return docs.filter(function (clientDoc) {
    const data = clientDoc.data() || {};
    if (String(data.coachEmail || '').toLowerCase() === me) return true;
    const team = data.team || {};
    return Object.keys(team).some(function (key) { return String(team[key] || '').toLowerCase() === me; });
  });
}

const ADH_DAYS = 7;
export let adhRows = [];
let adhFilter = 'attention';

const ADH_STATE_ORDER = { silent: 0, slipping: 1, active: 2, paused: 3 };

async function loadAdherence() {
  const listBox = document.getElementById('adh-list');
  const message = document.getElementById('adherence-message');
  listBox.innerHTML = '';
  document.getElementById('adh-summary').innerHTML = '';
  document.getElementById('adh-filters').innerHTML = '';
  message.textContent = t('loading');

  try {
    const snapshot = await fetchMyClientDocs();
    const mine = filterMyClients(snapshot.docs);

    if (!mine.length) {
      message.textContent = t((isFullCoachRole() || isFullAdminAccount()) ? 'no_clients' : 'no_clients_invite');
      return;
    }

    /* البلاغات والاستشارات اللي لسه مستنية رد — بنجيبهم مرة واحدة */
    const waiting = {};
    try {
      const reports = await fetchStaffInjuryReports();
      reports.forEach(function (docSnap) {
        const data = docSnap.data();
        if ((data.status || 'requested') !== 'requested') return;
        if (!data.clientEmail) return;
        waiting[data.clientEmail] = (waiting[data.clientEmail] || 0) + 1;
      });
    } catch (error) { /* مش مشكلة */ }
    try {
      const consults = isFullAdminAccount()
        ? await getDocs(collection(db, 'consultRequests'))
        : await getDocs(query(collection(db, 'consultRequests'), where('providerEmail', '==', getCurrentProviderEmail())));
      consults.forEach(function (docSnap) {
        const data = docSnap.data();
        if ((data.status || 'pending') === 'answered') return;
        if (!data.clientEmail) return;
        waiting[data.clientEmail] = (waiting[data.clientEmail] || 0) + 1;
      });
    } catch (error) { /* مش مشكلة */ }

    const dates = lastDates(ADH_DAYS);
    const rows = [];

    /* كل عميل: قراءاته الأربعة متوازية، والعملاء في دفعات صغيرة —
       قبل كده كانوا 4 قراءات متتالية لكل عميل، يعني ~224 رحلة سيرفر متتالية
       وسبينر دقيقة ونصف مع 56 عميل */
    const buildAdhRow = async function (clientDoc) {
      const email = clientDoc.id;
      const snaps = await Promise.all([
        getDoc(doc(db, 'progress', email)).catch(function () { return null; }),
        getDoc(doc(db, 'foodlog', email)).catch(function () { return null; }),
        loadHealthFor(email),
        getDoc(doc(db, 'checkins', email)).catch(function () { return null; }),
        /* تنبيه الساعة: قراءة واحدة زيادة لكل عميل، بالتوازي مع الباقي */
        typeof window.__adamHealthFlag === 'function' ? getDoc(doc(db, 'wearables', email)).catch(function () { return null; }) : null,
        getDoc(doc(db, 'workouts', email)).catch(function () { return null; })
      ]);
      const progressSnap = snaps[0];
      const logSnap = snaps[1];
      const health = snaps[2];
      const checkinSnap = snaps[3];
      const progressData = progressSnap && progressSnap.exists() ? progressSnap.data() : null;
      const logData = logSnap && logSnap.exists() ? logSnap.data() : null;

      const stats = adherenceFor(progressData, logData, dates);
      if (clientDoc.data().accountPaused === true) stats.state = 'paused';
      /* ADAM+: جاهزية يومية وألم من checkins/{email}.plus (قراءة بس، أي خطأ يتبلع) */
      let plusInfo = null;
      try {
        const pl = checkinSnap && checkinSnap.exists() ? (checkinSnap.data() || {}).plus : null;
        if (pl && pl.checkins) {
          const cks = Object.keys(pl.checkins).sort();
          const recent = cks.filter(function (k) { return dates.indexOf(k) !== -1; });
          const last = cks.length ? pl.checkins[cks[cks.length - 1]] : null;
          const pains = Array.isArray(pl.pain) ? pl.pain : [];
          const lastPain = pains.length ? pains[pains.length - 1] : null;
          plusInfo = { days: recent.length, last: last && last.score != null ? last.score : null, lastDate: cks.length ? cks[cks.length - 1] : '', pain: lastPain ? lastPain.level : null };
        }
      } catch (e) { plusInfo = null; }
      /* بيانات الساعة (adam-health-sync.js): نوم أقل أو نبض راحة أعلى من المعتاد 3 أيام متتالية */
      let watchFlags = null;
      try {
        const wd = snaps[4];
        const wh = wd && wd.exists() ? (wd.data() || {}).health : null;
        if (wh && typeof window.__adamHealthFlag === 'function') watchFlags = window.__adamHealthFlag(wh);
      } catch (e) { watchFlags = null; }
      const plan = snaps[5] && snaps[5].exists() ? snaps[5].data() : {};
      const checkins = checkinSnap && checkinSnap.exists() ? checkinSnap.data() : {};
      const follow = stats.state === 'paused' ? [] : followUp({
        today: todayStamp,
        createdAt: clientDoc.data().createdAt,
        planFrom: plan.updatedAt,
        week: plan.week,
        history: progressData && progressData.history,
        loadLog: progressData && progressData.loadLog,
        foodDays: logData && logData.days,
        checkinDates: (Array.isArray(checkins.entries) ? checkins.entries.map(function (x) { return x && x.date; }) : [])
          .concat(Object.keys((checkins.plus && checkins.plus.checkins) || {}))
      });
      const trainedSet = progressData && Array.isArray(progressData.history) ? progressData.history : [];
      const planned = plan.week ? Object.keys(plan.week).filter(function (k) { const d = plan.week[k]; return d && (Array.isArray(d) ? d.length : Object.keys(d).length); }).length : 0;
      const weeks = [];
      for (let w = 5; w >= 0; w--) {
        let n = 0;
        for (let d = 0; d < 7; d++) if (trainedSet.indexOf(dateStamp(new Date(Date.now() - (w * 7 + d) * 86400000))) !== -1) n++;
        weeks.push(Math.min(1, n / (planned || 3)));
      }
      const born = Date.parse(clientDoc.data().createdAt || '') || 0;
      return {
        weeks: weeks,
        born: born,
        lastTrained: trainedSet.length ? trainedSet.slice().sort()[trainedSet.length - 1] : '',
        follow: follow,
        email: email,
        watch: watchFlags,
        name: clientDoc.data().name || email,
        sport: clientDoc.data().sport || '',
        gender: clientDoc.data().gender || '',
        waiting: waiting[email] || 0,
        plusInfo: plusInfo,
        health: health,
        stats: stats
      };
    };

    const ADH_CHUNK = 8;
    for (let i = 0; i < mine.length; i += ADH_CHUNK) {
      const batch = await Promise.all(mine.slice(i, i + ADH_CHUNK).map(buildAdhRow));
      batch.forEach(function (row) { rows.push(row); });
    }

    /* الترتيب: اللي محتاج انتباه الأول، والأطول سكوت قبل غيره */
    rows.sort(function (a, b) {
      const order = ADH_STATE_ORDER[a.stats.state] - ADH_STATE_ORDER[b.stats.state];
      if (order !== 0) return order;
      if (b.waiting !== a.waiting) return b.waiting - a.waiting;
      if (b.follow.length !== a.follow.length) return b.follow.length - a.follow.length;
      const sa = a.stats.silence === null ? 999 : a.stats.silence;
      const sb = b.stats.silence === null ? 999 : b.stats.silence;
      if (sb !== sa) return sb - sa;
      return a.stats.score - b.stats.score;
    });

    adhRows = rows;
    message.textContent = '';
    renderAdherence();
    refreshAdherenceBadge();
  } catch (error) {
    message.textContent = problemText(error);
  }
}

function adhNeedsAttention(row) {
  return row.stats.state !== 'paused' && (row.stats.state !== 'active' || row.waiting > 0 || !!(row.watch && row.watch.length) || row.follow.length > 0);
}

const ADH_FILTERS = ['attention', 'all', 'active'];

export function renderAdherence() {
  const summary = document.getElementById('adh-summary');
  const filters = document.getElementById('adh-filters');
  const listBox = document.getElementById('adh-list');

  const total = adhRows.length;
  const attention = adhRows.filter(adhNeedsAttention).length;
  /*
   * "ماشي تمام" = التزامه كويس. ممكن يكون كمان مستني رد، فيظهر في
   * القايمتين — وده صح: هو ماشي، وفي نفس الوقت عليه حاجة منك
   */
  const onTrack = adhRows.filter(function (row) { return row.stats.state === 'active'; }).length;

  /* التصميم المعتمد 292: ثلاثة أرقام، منحنى 6 أسابيع، ومن يحتاجك اليوم */
  const slipping = adhRows.filter(function (row) { return row.stats.state === 'slipping'; }).length;
  const silent = adhRows.filter(function (row) { return row.stats.state === 'silent'; }).length;
  summary.innerHTML = '';
  [
    { value: onTrack, label: t('adh_tile_on'), tone: 'good' },
    { value: slipping, label: t('adh_tile_late'), tone: '' },
    { value: silent, label: t('adh_tile_stopped'), tone: '' }
  ].forEach(function (cell) {
    const box = document.createElement('div');
    box.className = 'adh-stat' + (cell.tone ? ' ' + cell.tone : '');
    const value = document.createElement('strong');
    value.textContent = cell.value;
    box.appendChild(value);
    const label = document.createElement('span');
    label.textContent = cell.label;
    box.appendChild(label);
    summary.appendChild(box);
  });

  filters.innerHTML = '';
  ADH_FILTERS.forEach(function (key) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'adh-chip' + (key === adhFilter ? ' active' : '');
    chip.textContent = t('adh_filter_' + key);
    chip.addEventListener('click', function () {
      adhFilter = key;
      renderAdherence();
    });
    filters.appendChild(chip);
  });

  adhPaintToday(total, attention);

  const shown = adhRows.filter(function (row) {
    if (adhFilter === 'all') return true;
    if (adhFilter === 'attention') return adhNeedsAttention(row);
    return row.stats.state === 'active';
  });

  listBox.innerHTML = '';
  if (!shown.length) {
    const empty = document.createElement('li');
    empty.className = 'adh-empty';
    empty.textContent = adhFilter === 'attention' ? t('adh_none_attention') : t('adh_none');
    listBox.appendChild(empty);
    return;
  }

  shown.forEach(function (row) {
    listBox.appendChild(adherenceCard(row));
  });
}

function adhChartSvg(values) {
  const W = 320, H = 92;
  const hi = Math.max.apply(null, values.concat([10])), lo = Math.min.apply(null, values);
  const y = function (v) { return 24 + (H - 34) * (1 - (v - lo) / ((hi - lo) || 1)); };
  const x = function (i) { return 14 + i * ((W - 28) / (values.length - 1)); };
  const pts = values.map(function (v, i) { return x(i).toFixed(1) + ',' + y(v).toFixed(1); }).join(' ');
  return '<svg viewBox="0 0 ' + W + ' ' + (H + 18) + '" dir="ltr" role="img"><polyline points="' + pts + '" fill="none" stroke="#d9fe4e" stroke-width="2"/>' +
    values.map(function (v, i) {
      return '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(v).toFixed(1) + '" r="3.5" fill="#d9fe4e"/>' +
        '<text x="' + x(i).toFixed(1) + '" y="' + (y(v) - 9).toFixed(1) + '" class="v">' + v + '</text>' +
        '<text x="' + x(i).toFixed(1) + '" y="' + (H + 14) + '" class="k">' + (values.length - i) + '</text>';
    }).join('') + '</svg>';
}

/* سبب واحد وإجراء واحد لكل عميل محتاج متابعة */
function adhWhy(row) {
  const pain = row.plusInfo && row.plusInfo.pain != null && row.plusInfo.pain >= 4 ? row.plusInfo.pain : null;
  if (pain !== null) return { why: fill('adh_why_pain', { n: pain }), review: true };
  if (row.waiting) return { why: t('adh_waiting'), review: true };
  if ((row.health && healthHasRisk(row.health)) || (row.watch && row.watch.length)) return { why: t('adh_why_health'), review: true };
  if (row.stats.silence === null && row.lastTrained) return { why: fill('adh_why_silent', { n: Math.round((Date.parse(todayStamp) - Date.parse(row.lastTrained)) / 86400000) }), review: false };
  if (row.stats.silence === null) return { why: t('adh_never'), review: false };
  if (row.stats.state === 'silent') return { why: fill('adh_why_silent', { n: row.stats.silence }), review: false };
  if (row.stats.state === 'slipping') return { why: fill('adh_why_low', { n: row.stats.trained }), review: false };
  return { why: t('adh_why_follow'), review: true };
}

function healthHasRisk(health) {
  try { return !!(health && health.exists && health.exists() && activeHealthItems(health.data()).length); } catch (e) { return false; }
}

function adhPaintToday(total) {
  const screen = document.getElementById('adherence-screen');
  const hint = screen.querySelector('p.or');
  hint.textContent = fill('adh_morning', { d: new Date().toLocaleDateString(document.documentElement.lang === 'en' ? 'en-GB' : 'ar-EG', { weekday: 'long' }) });
  let box = document.getElementById('adh-today');
  if (!box) {
    box = document.createElement('div');
    box.id = 'adh-today';
    document.getElementById('adh-summary').after(box);
  }
  box.innerHTML = '';
  if (!total) return;

  const values = [0, 1, 2, 3, 4, 5].map(function (i) {
    const end = Date.now() - (5 - i) * 7 * 86400000;
    const pool = adhRows.filter(function (row) { return row.stats.state !== 'paused' && (!row.born || row.born <= end); });
    return pool.length ? Math.round(100 * pool.reduce(function (s, row) { return s + row.weeks[i]; }, 0) / pool.length) : 0;
  });
  const chart = document.createElement('div');
  chart.className = 'adh-chart';
  chart.innerHTML = '<span></span>' + adhChartSvg(values);
  chart.querySelector('span').textContent = t('adh_chart');
  box.appendChild(chart);

  box.appendChild(Object.assign(document.createElement('h4'), { textContent: t('adh_need_today') }));
  const rows = document.createElement('div');
  rows.className = 'adh-need';
  const need = adhRows.filter(adhNeedsAttention);
  need.slice(0, 6).forEach(function (row, index) {
    const info = adhWhy(row);
    const item = document.createElement('div');
    item.className = 'adh-row' + (index === 0 ? ' first' : '');
    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'adh-row-open';
    const pic = document.createElement('img');
    pic.src = row.gender === 'female' ? 'assets/c/act-moderate-f.webp' : 'assets/c/me-avatar.webp';
    pic.alt = '';
    const text = document.createElement('span');
    text.append(Object.assign(document.createElement('b'), { textContent: row.name }), Object.assign(document.createElement('small'), { textContent: info.why }));
    open.append(pic, text);
    open.addEventListener('click', function () { openCoachScreen(row.email, row.name, row.sport); });
    const act = document.createElement('button');
    act.type = 'button';
    act.className = 'adh-row-act';
    act.textContent = t(info.review ? 'adh_act_review' : 'adh_act_msg');
    act.addEventListener('click', function () {
      if (info.review) openCoachScreen(row.email, row.name, row.sport);
      else openChatThread(row.email, adherenceScreen, row.name);
    });
    item.append(open, act);
    rows.appendChild(item);
  });
  if (!need.length) rows.appendChild(Object.assign(document.createElement('p'), { className: 'hint-text', textContent: t('adh_none_attention') }));
  box.appendChild(rows);

  /* المدرب يختار من المتأخرين ويكتب له بنفسه؛ لا رسالة تُرسل تلقائيًا */
  const late = adhRows.filter(function (row) { return row.stats.state === 'slipping' || row.stats.state === 'silent'; });
  if (late.length) {
    const all = document.createElement('button');
    all.type = 'button';
    all.className = 'adh-late';
    all.textContent = t('adh_msg_late');
    all.addEventListener('click', function () {
      if (late.length === 1) { openChatThread(late[0].email, adherenceScreen, late[0].name); return; }
      socMenu(t('adh_msg_late'), late.map(function (row) {
        return { label: row.name, run: function () { openChatThread(row.email, adherenceScreen, row.name); } };
      }));
    });
    box.appendChild(all);
  }

  let more = document.getElementById('adh-more');
  if (!more) {
    more = document.createElement('button');
    more.type = 'button';
    more.id = 'adh-more';
    more.addEventListener('click', function () {
      const on = screen.classList.toggle('adh-detail');
      more.textContent = t(on ? 'adh_less' : 'adh_more');
      more.setAttribute('aria-expanded', String(on));
    });
    document.getElementById('adh-filters').before(more);
  }
  more.textContent = t(screen.classList.contains('adh-detail') ? 'adh_less' : 'adh_more');
}

function adhBarRow(label, value, max, tone) {
  const box = document.createElement('div');
  box.className = 'adh-metric' + (tone ? ' ' + tone : '');

  const head = document.createElement('div');
  head.className = 'adh-metric-head';
  const name = document.createElement('span');
  name.textContent = label;
  head.appendChild(name);
  const num = document.createElement('strong');
  num.textContent = max ? (value + ' / ' + max) : String(value);
  head.appendChild(num);
  box.appendChild(head);

  const bar = document.createElement('div');
  bar.className = 'adh-bar';
  const fillBar = document.createElement('span');
  fillBar.style.width = Math.min(100, max ? (value / max) * 100 : 0) + '%';
  bar.appendChild(fillBar);
  box.appendChild(bar);

  return box;
}

function adherenceCard(row) {
  const item = document.createElement('li');
  item.className = 'adh-card state-' + row.stats.state;

  const head = document.createElement('div');
  head.className = 'adh-head';

  const name = document.createElement('div');
  name.className = 'adh-name';
  name.textContent = row.name;
  head.appendChild(name);

  const pill = document.createElement('span');
  pill.className = 'adh-pill ' + row.stats.state;
  pill.textContent = t('adh_state_' + row.stats.state);
  head.appendChild(pill);
  item.appendChild(head);

  const healthItems = activeHealthItems(row.health);
  if (healthItems.length) {
    const flag = document.createElement('div');
    flag.className = 'adh-health';
    if (needsClearance(row.health) && !clearanceOk(row.health)) flag.classList.add('blocked');
    flag.innerHTML = '';
    healthItems.forEach(function (h, i) {
      if (i) flag.appendChild(document.createTextNode(' · '));
      flag.appendChild(healthIconEl(h));
      flag.appendChild(document.createTextNode(' ' + healthName(h)));
    });
    item.appendChild(flag);
  }

  if (row.watch && row.watch.length) {
    const wf = document.createElement('div');
    wf.className = 'adh-health';
    wf.textContent = (getLang() === 'en' ? 'Watch: ' : 'الساعة: ') + row.watch.join(' · ');
    item.appendChild(wf);
  }

  const sub = document.createElement('div');
  sub.className = 'adh-sub';
  if (row.stats.silence === null) {
    sub.textContent = t('adh_never');
  } else if (row.stats.silence === 0) {
    sub.textContent = t('adh_today');
  } else {
    sub.textContent = fill('adh_since', { n: row.stats.silence });
  }
  item.appendChild(sub);

  if (row.waiting) {
    const flag = document.createElement('div');
    flag.className = 'adh-waiting';
    flag.textContent = row.waiting > 1
      ? fill('adh_waiting_many', { n: row.waiting })
      : t('adh_waiting');
    item.appendChild(flag);
  }

  if (row.follow.length) item.appendChild(followUpEl(row.follow));

  if (row.plusInfo) {
    const en = document.documentElement.lang === 'en';
    const pi = row.plusInfo;
    const ln = document.createElement('div');
    ln.className = 'adh-sub';
    const parts = [(en ? 'Daily check-ins: ' : 'تقييم يومي: ') + pi.days + '/' + ADH_DAYS];
    if (pi.last != null) parts.push((en ? 'last readiness ' : 'آخر جاهزية ') + pi.last + (pi.lastDate ? ' (' + pi.lastDate + ')' : ''));
    if (pi.pain != null) parts.push((en ? 'last pain ' : 'آخر ألم ') + pi.pain + '/10');
    ln.textContent = parts.join(' · ');
    if ((pi.pain != null && pi.pain >= 7) || (pi.last != null && pi.last < 40)) ln.style.color = '#ff6b78';
    item.appendChild(ln);
  }

  const metrics = document.createElement('div');
  metrics.className = 'adh-metrics';
  metrics.appendChild(adhBarRow(t('adh_trained'), row.stats.trained, ADH_DAYS, 'train'));
  metrics.appendChild(adhBarRow(t('adh_logged'), row.stats.logged, ADH_DAYS, 'food'));
  metrics.appendChild(adhBarRow(t('adh_water'), row.stats.water, 8, 'water'));
  item.appendChild(metrics);

  const open = document.createElement('button');
  open.type = 'button';
  open.className = 'adh-open';
  open.textContent = t('adh_open');
  open.addEventListener('click', function () {
    openCoachScreen(row.email, row.name, row.sport);
  });
  item.appendChild(open);

  return item;
}

/* العدّاد على الزرار بيتملي بعد أول فتح — مش بنقرا كل العملاء قبل ما يطلبها */
function refreshAdherenceBadge() {
  const badge = document.getElementById('adherence-badge');
  if (!badge) return;
  const n = adhRows.filter(adhNeedsAttention).length;
  badge.textContent = n;
  badge.classList.toggle('hidden', !n);
  renderCoachTiles();
}
