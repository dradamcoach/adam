/*
 * «استكشف» من الدليل الحقيقي ولوحات الشركات.
 * اتنقلت من app.js من غير تغيير في الشغل. لو عدّلت هنا زوّد رقم ?v= في app.js و index.html.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها من initExploreReal().
 */
import { doc, collection, getDocs, query, where, writeBatch, setDoc, increment } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getDoc } from './db-read.js?v=1';
import { SPECIALTIES, specialtyName } from '../providers.js';
import { companyChatList, openCompanyThread } from './company-chat.js?v=1';

let auth, db, hideTestProviderFromMe, dirHashId;

export function initExploreReal(deps) {
  ({ auth, db, hideTestProviderFromMe, dirHashId } = deps);

  window.ADAM_EXPLORE_REAL = {
    load: async function () {
      let list = [];
      try {
        const snap = await getDocs(query(collection(db, 'directory'), where('status', '==', 'live')));
        list = snap.docs.map(function (d) { return dirToExplore(d.id, d.data()); }).filter(function (x) { return x.name.ar || x.name.en; });
      } catch (e) { list = []; }
      let cos = [];
      try { cos = await loadCompanyPlaces(); } catch (e) { cos = []; }
      cos.forEach(function (co) {
        /* لو المكان نفسه مُدرج في الدليل بنفس الاسم والنوع نضيف فروعه وأسعاره إلى صفحته بدل صفحة مكررة */
        const twin = list.filter(function (x) { return x.kind === co.kind && (coNorm(x.name.ar) === coNorm(co.name.ar) || coNorm(x.name.en) === coNorm(co.name.ar)); })[0];
        if (!twin) { list.push(co); return; }
        companyExploreKeys[twin.id] = companyExploreKeys[co.id];
        twin.place = true; twin.branches = co.branches; twin.plans = co.plans;
        twin.services = twin.services.concat(co.services);
        if (!twin.contact && co.contact) twin.contact = co.contact;
        if (!(twin.about.ar || twin.about.en) && co.about.ar) twin.about = co.about;
      });
      return list;
    },
    /* كلاسات المكان ومنتجاته وحجوزاتي وطلباتي — تحتاج تسجيل دخول */
    extras: async function (id) {
      const em = companyExploreKeys[id];
      if (!em) return null;
      const me = myEmail();
      if (!me) return { signedIn: false, classes: [], products: [], orders: [] };
      const read = async function (q) { try { const s = await getDocs(q); return s.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); }); } catch (e) { return []; } };
      const got = await Promise.all([
        read(query(collection(db, 'companyClasses'), where('companyEmail', '==', em))),
        read(query(collection(db, 'companyProducts'), where('companyEmail', '==', em))),
        read(query(collection(db, 'classBookings'), where('email', '==', me))),
        read(query(collection(db, 'companyOrders'), where('clientEmail', '==', me)))
      ]);
      const today = dayKey();
      const mine = {};
      got[2].forEach(function (b) { mine[b.classId] = true; });
      /* الزر يظهر بس لو قاعدة المحادثة منشورة (القراءة بتنجح) */
      const chat = await companyChatList(db, 'clientEmail', me).then(function () { return true; }, function () { return false; });
      return {
        signedIn: true,
        chat: chat,
        classes: got[0].filter(function (c) { return c.day >= today; }).sort(function (a, b) { return (a.day + a.time).localeCompare(b.day + b.time); })
          .map(function (c) { return { id: c.id, name: String(c.name || ''), coach: String(c.coach || ''), day: c.day, time: String(c.time || ''), seats: Number(c.seats) || 0, booked: Number(c.booked) || 0, price: Number(c.price) || 0, mine: !!mine[c.id] }; }),
        products: got[1].filter(function (p) { return p.active !== false; }).map(function (p) { return { id: p.id, name: String(p.nameAr || p.nameEn || ''), nameEn: String(p.nameEn || ''), price: Number(p.price) || 0 }; }),
        orders: got[3].filter(function (o) { return o.companyEmail === em; }).sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); }).slice(0, 5)
      };
    },
    chat: async function (id, name) {
      const em = companyExploreKeys[id], me = myEmail();
      if (!em || !me) return;
      openCompanyThread({ db: db, me: me, company: em, client: me, companyName: name, clientName: await myName() });
    },
    /* الحجز وعدد المقاعد في عملية واحدة (القواعد بترفض أي واحدة لوحدها) */
    book: async function (id, classId) {
      const em = companyExploreKeys[id], me = myEmail();
      const w = writeBatch(db);
      w.set(doc(db, 'classBookings', classId + '__' + me), { classId: classId, companyEmail: em, email: me, name: await myName(), createdAt: new Date().toISOString() });
      w.update(doc(db, 'companyClasses', classId), { booked: increment(1) });
      await w.commit();
    },
    unbook: async function (classId) {
      const w = writeBatch(db);
      w.delete(doc(db, 'classBookings', classId + '__' + myEmail()));
      w.update(doc(db, 'companyClasses', classId), { booked: increment(-1) });
      await w.commit();
    },
    order: async function (id, o) {
      const em = companyExploreKeys[id], me = myEmail();
      const items = o.items.slice(0, 20);
      const total = items.reduce(function (s, x) { return s + x.price * x.qty; }, 0);
      await setDoc(doc(db, 'companyOrders', 'ord_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7)), {
        companyEmail: em, clientEmail: me, clientName: await myName(), phone: String(o.phone).slice(0, 20), address: String(o.address).slice(0, 200),
        items: items, total: total, status: 'new', createdAt: new Date().toISOString()
      });
    },
    /* صور المكان تُحمَّل عند فتح صفحته فقط لأنها محفوظة داخل قاعدة البيانات وحجمها كبير */
    photos: async function (id) {
      const em = companyExploreKeys[id];
      if (!em) return [];
      try {
        const snap = await getDocs(query(collection(db, 'companyPhotos'), where('companyEmail', '==', em)));
        return snap.docs.map(function (d) { return d.data(); })
          .filter(function (x) { return /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(String(x.data || '')); })
          .sort(function (a, b) { return (Number(a.order) || 0) - (Number(b.order) || 0); })
          .slice(0, 24)
          .map(function (x) { return { src: x.data, caption: String(x.caption || '') }; });
      } catch (e) { return []; }
    }
  };
}

function myEmail() { return String((auth && auth.currentUser && auth.currentUser.email) || '').toLowerCase(); }
async function myName() {
  let n = String((auth.currentUser && auth.currentUser.displayName) || '');
  if (!n) { try { const s = await getDoc(doc(db, 'clients', myEmail())); if (s.exists()) n = String(s.data().name || ''); } catch (e) { /* بدون اسم */ } }
  return (n || myEmail().split('@')[0]).slice(0, 60);
}
function dayKey() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

/* ============================================================
   "استكشف" بالدليل الحقيقي: بيقرأ directory (المنشور بس) من غير ما يحتاج تسجيل دخول.
   لو القواعد لسه مش منشورة أو مفيش صفحات، القوائم بتفضل "قريبًا".
   ============================================================ */
function dirSlug(s) { return 'x_' + String(s || '').trim().toLowerCase().replace(/\s+/g, '_').replace(/[^\w؀-ۿ]/g, '').slice(0, 30); }

function dirToExplore(id, r) {
  const D = window.ADAM_EXPLORE_DATA || {};
  const cities = D.CITIES || {};
  const specsDict = D.SPECIALTIES || {};
  const cityKey = function (name) {
    const n = String(name || '').trim().toLowerCase();
    const hit = Object.keys(cities).filter(function (k) { return String(cities[k].ar).toLowerCase() === n || String(cities[k].en).toLowerCase() === n; })[0];
    if (hit) return hit;
    const k = dirSlug(name);
    if (!cities[k]) cities[k] = { ar: name, en: name };
    return k;
  };
  const kind = r.kind;
  const places = (r.places || []).filter(function (p) { return p && p.city; });
  const specs = (r.specialties || []).map(function (k) {
    if (!specsDict[k]) {
      const nm = (SPECIALTIES[k] && { ar: specialtyName(k, 'ar'), en: specialtyName(k, 'en') }) || { ar: k, en: k };
      specsDict[k] = { ar: nm.ar, en: nm.en, kinds: ['coach', 'specialist', 'clinic', 'store', 'club', 'gym'] };
    }
    return k;
  });
  const creds = Array.isArray(r.credentials) ? r.credentials : [];
  const checked = r.verify === 'docs' && creds.some(function (c) { return c.verified; });
  const item = {
    id: id, kind: kind,
    name: { ar: (r.name && (r.name.ar || r.name.en)) || '', en: (r.name && (r.name.en || r.name.ar)) || '' },
    headline: { ar: (r.headline && (r.headline.ar || r.headline.en)) || '', en: (r.headline && (r.headline.en || r.headline.ar)) || '' },
    about: { ar: (r.desc && (r.desc.ar || r.desc.en)) || '', en: (r.desc && (r.desc.en || r.desc.ar)) || '' },
    cities: places.map(function (p) { return [cityKey(p.city), [(p.area && (p.area.ar || p.area.en)) || p.city, (p.area && (p.area.en || p.area.ar)) || p.city]]; }),
    modes: Array.isArray(r.modes) ? r.modes : [], langs: Array.isArray(r.langs) ? r.langs : [], specs: specs,
    services: (r.services || []).map(function (x) { return { ar: x.ar || x.en || '', en: x.en || x.ar || '' }; }),
    trust: checked ? 'checked' : 'reviewed', checkedOn: checked ? String(r.updatedAt || '').slice(0, 10) : null,
    credentials: creds.map(function (c) { return { title: c.title, issuer: c.issuer || '', verified: !!c.verified }; }),
    sample: false
  };
  item.area = item.cities.length ? { ar: item.cities[0][1][0], en: item.cities[0][1][1] } : null;
  if (r.contact && (r.contact.phone || r.contact.whatsapp)) item.contact = { phone: r.contact.phone || '', whatsapp: r.contact.whatsapp || '' };
  return item;
}

/* ---- الجيمات والنوادي والمتاجر من لوحاتها: الفروع والاشتراكات والخدمات (والصور عند فتح الصفحة) ----
   القراءة تحتاج تسجيل الدخول، فالزائر غير المسجّل يرى الدليل وحده. البريد لا يظهر للعميل أبدًا:
   المعرّف مشتق منه ببصمة، والصور تُطلب بمفتاح داخلي محفوظ هنا فقط. */
const companyExploreKeys = {};
function coNorm(s) { return String(s || '').trim().toLowerCase().replace(/[\u064B-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+/g, ' '); }
function coSafeHttps(u) { u = String(u || '').trim(); return /^https:\/\/[^\s"'<>]+$/i.test(u) ? u : ''; }
async function loadCompanyPlaces() {
  if (!auth || !auth.currentUser) return [];
  const read = async function (coll) {
    try { const snap = await getDocs(collection(db, coll)); return snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); }); }
    catch (e) { return []; }
  };
  const all = await Promise.all([read('companyBranches'), read('companyPlans'), read('companyServices')]);
  const byCo = {};
  const ord = function (a, b) { return (Number(a.order) || 0) - (Number(b.order) || 0) || String(a.createdAt || '').localeCompare(String(b.createdAt || '')); };
  all[0].sort(ord).forEach(function (b) {
    const em = String(b.companyEmail || '').toLowerCase();
    if (!em || b.status === 'closed' || ['gym', 'club', 'store'].indexOf(b.kind) === -1) return;
    if (!byCo[em]) byCo[em] = { email: em, name: String(b.companyName || '').trim(), kind: b.kind, branches: [], plans: [], services: [] };
    byCo[em].branches.push(b);
  });
  all[1].sort(ord).forEach(function (p) { const c = byCo[String(p.companyEmail || '').toLowerCase()]; if (c && p.active !== false) c.plans.push(p); });
  all[2].sort(ord).forEach(function (v) { const c = byCo[String(v.companyEmail || '').toLowerCase()]; if (c && v.active !== false) c.services.push(v); });
  const out = [];
  for (const em of Object.keys(byCo)) {
    const c = byCo[em];
    if (!c.name || hideTestProviderFromMe({ name: c.name, email: em })) continue;
    let about = '', contact = null;
    try {
      const cs = await getDoc(doc(db, 'companies', em));
      if (cs.exists()) {
        const cd = cs.data();
        if (cd.active === false) continue; // شركة أوقفها المدير
        about = String(cd.about || '').slice(0, 300);
        if (cd.phone || cd.whatsapp) contact = { phone: String(cd.phone || ''), whatsapp: String(cd.whatsapp || '') };
      }
    } catch (e) { /* بيانات الشركة غير متاحة للعملاء: نكتفي بالفروع */ }
    const id = 'co_' + (await dirHashId(em)).slice(2, 18);
    companyExploreKeys[id] = em;
    const brName = {};
    c.branches.forEach(function (b) { brName[b.id] = b.name; });
    const branches = c.branches.map(function (b) {
      return { id: b.id, name: String(b.name || ''), address: String(b.address || ''), area: String(b.area || ''), hours: String(b.hours || ''), phone: String(b.phone || ''), mapUrl: coSafeHttps(b.mapUrl), status: b.status === 'soon' ? 'soon' : 'open' };
    });
    const branchOf = function (x) { return x.branchId && brName[x.branchId] ? brName[x.branchId] : ''; };
    const cities = [];
    branches.forEach(function (b) {
      const label = b.area || b.address || b.name;
      if (!label) return;
      const D = window.ADAM_EXPLORE_DATA || {};
      const known = D.CITIES ? Object.keys(D.CITIES).filter(function (k) { return coNorm(D.CITIES[k].ar) === coNorm(label) || coNorm(D.CITIES[k].en) === coNorm(label); })[0] : '';
      const key = known || dirSlug(label);
      if (D.CITIES && !D.CITIES[key]) D.CITIES[key] = { ar: label, en: label };
      if (!cities.some(function (x) { return x[0] === key; })) cities.push([key, known ? [D.CITIES[key].ar, D.CITIES[key].en] : [label, label]]);
    });
    const services = c.services.map(function (v) {
      const t = String(v.name || '') + (v.desc ? ' — ' + String(v.desc) : '');
      return { ar: t, en: t, price: Number(v.price) > 0 ? Number(v.price) : 0, branch: branchOf(v) };
    });
    const headline = about ? about.split(/[\n.،]/)[0].slice(0, 120) : c.services.map(function (v) { return v.name; }).slice(0, 3).join('، ');
    out.push({
      id: id, kind: c.kind, place: true,
      name: { ar: c.name, en: c.name }, headline: { ar: headline, en: headline }, about: { ar: about, en: about },
      cities: cities, modes: ['inperson'], langs: [], specs: [], services: services,
      branches: branches,
      plans: c.plans.map(function (p) { return { name: String(p.name || ''), price: Number(p.price) || 0, months: Math.max(0, Math.round(Number(p.months) || 0)), perks: String(p.perks || ''), branch: branchOf(p) }; }),
      trust: 'reviewed', checkedOn: null, credentials: [], contact: contact, sample: false
    });
  }
  return out;
}
