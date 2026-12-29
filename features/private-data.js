/*
 * البيانات الخاصة اللي اتفصلت عن مستندات بيقراها أي حساب مسجّل:
 *   - classMembers/{classId__email}: عضوية كل عميل في كلاس (مستند الكلاس فيه العدد بس memberCount)
 *   - providerPayments/{email}: طلب دفع المتخصص (بدل pendingPayment جوه providers)
 * مفيش import هنا: دوال Firestore بتيجي من app.js (ومن اختبار القواعد)، فاللي بيتجرّب هو نفس الكود.
 * F.touched(ref) اختياري: عشان app.js يمسح ذاكرة القراءة بعد الكتابة.
 */
export function classCount(cls) {
  if (cls && typeof cls.memberCount === 'number') return cls.memberCount;
  return cls && Array.isArray(cls.members) ? cls.members.length : 0;
}

export function createPrivateData(F, db) {
  const low = function (e) { return String(e || '').toLowerCase(); };
  const classRef = function (id) { return F.doc(db, 'classes', id); };
  const memberRef = function (id, email) { return F.doc(db, 'classMembers', id + '__' + low(email)); };
  const payRef = function (email) { return F.doc(db, 'providerPayments', email); };
  const touched = function (ref) { if (F.touched) F.touched(ref); };
  const unique = function (list) {
    return list.map(low).filter(function (e, i, all) { return e && all.indexOf(e) === i; });
  };
  const memberQuery = function (field, value) {
    return F.getDocs(F.query(F.collection(db, 'classMembers'), F.where(field, '==', value)));
  };

  /* تعارض العدّاد (مستند الكلاس بيتكتب من كذا جهاز في نفس اللحظة) بيتعاد
     بمحاولة متباعدة. لو كلاس واحد بقى عليه انضمام كثيف جدًا، عدّاد مقسّم
     (sharded counter) أنسب من مستند واحد — مش مطلوب لحجم الكلاس الحالي. */
  async function withRetry(fn, tries) {
    let last;
    const max = tries || 4;
    for (let i = 0; i < max; i++) {
      try { return await fn(); } catch (e) {
        last = e;
        const code = (e && e.code) || '';
        if (code !== 'aborted' && code !== 'unavailable' && code !== 'deadline-exceeded' && code !== 'resource-exhausted' && code !== 'failed-precondition') throw e;
        await new Promise(function (r) { setTimeout(r, 200 * Math.pow(2, i)); });
      }
    }
    throw last;
  }

  async function roster(classId) {
    const snap = await memberQuery('classId', classId);
    return snap.docs.map(function (d) { return d.data().email; });
  }

  /* بينقل إيميلات الشكل القديم من مستند الكلاس لمستندات العضوية (المدربين بس) */
  async function migrateClass(classId) {
    await F.runTransaction(db, async function (tx) {
      const snap = await tx.get(classRef(classId));
      if (!snap.exists() || !Array.isArray(snap.data().members)) return;
      const emails = unique(snap.data().members);
      emails.forEach(function (email) {
        tx.set(memberRef(classId, email), { classId: classId, email: email, joinedAt: '' });
      });
      tx.update(classRef(classId), { members: F.deleteField(), memberCount: emails.length });
    });
  }

  async function migrateClasses() {
    const snap = await F.getDocs(F.query(F.collection(db, 'classes'), F.limit(200)));
    for (const d of snap.docs) {
      if (Array.isArray(d.data().members)) await migrateClass(d.id);
    }
  }

  /*
   * كل الكلاسات، وكل واحد معاه members زي ما الشاشات متعودة:
   * للمدرب كل الأعضاء، وللعميل هو بس (لو حاجز) ومعاه العدد في memberCount.
   */
  async function loadClasses(who) {
    const me = low(who.email);
    const snap = await F.getDocs(F.query(F.collection(db, 'classes'), F.limit(200)));
    const list = [];
    for (const d of snap.docs) {
      const data = Object.assign({}, d.data(), { id: d.id });
      if (who.staff && Array.isArray(data.members)) {
        /* لو النقل فشل (مثلًا القواعد لسه ماتنشرتش) الشاشة بتفضل شغالة بالشكل القديم */
        try { await migrateClass(d.id); } catch (e) { /* هيتعاد المرة الجاية */ }
      }
      list.push(data);
    }

    const byClass = {};
    try {
      const members = who.staff
        ? await F.getDocs(F.collection(db, 'classMembers'))
        : await memberQuery('email', me);
      members.docs.forEach(function (d) {
        const m = d.data();
        (byClass[m.classId] = byClass[m.classId] || []).push(m.email);
      });
    } catch (e) { /* من غير عضويات: الكلاسات نفسها لسه بتظهر */ }

    list.forEach(function (cls) {
      const legacy = Array.isArray(cls.members) ? unique(cls.members) : [];
      const all = unique(legacy.concat(byClass[cls.id] || []));
      if (who.staff) {
        cls.members = all;
        delete cls.memberCount;
      } else {
        cls.members = all.indexOf(me) !== -1 ? [me] : [];
        if (typeof cls.memberCount !== 'number') cls.memberCount = legacy.length;
      }
      if (!Array.isArray(cls.exercises)) cls.exercises = [];
    });
    return list;
  }

  function joinClass(classId, email) {
    return withRetry(function () {
      return F.runTransaction(db, async function (tx) {
        const snap = await tx.get(memberRef(classId, email));
        if (snap.exists()) return;
        tx.set(memberRef(classId, email), { classId: classId, email: low(email), joinedAt: new Date().toISOString() });
        tx.update(classRef(classId), { memberCount: F.increment(1) });
      });
    });
  }

  function leaveClass(classId, email) {
    return withRetry(function () {
      return F.runTransaction(db, async function (tx) {
        const snap = await tx.get(memberRef(classId, email));
        if (!snap.exists()) return;
        tx.delete(memberRef(classId, email));
        tx.update(classRef(classId), { memberCount: F.increment(-1) });
      });
    });
  }

  /* للمدرب: الإضافة والمسح بيعدّوا مرة واحدة حتى لو اتكرروا */
  async function setMember(classId, email, wanted) {
    await migrateClass(classId);
    await withRetry(function () {
      return F.runTransaction(db, async function (tx) {
        const snap = await tx.get(memberRef(classId, email));
        if (snap.exists() === wanted) return;
        if (wanted) tx.set(memberRef(classId, email), { classId: classId, email: low(email), joinedAt: new Date().toISOString() });
        else tx.delete(memberRef(classId, email));
        tx.update(classRef(classId), { memberCount: F.increment(wanted ? 1 : -1) });
      });
    });
  }
  function addMember(classId, email) { return setMember(classId, email, true); }
  function removeMember(classId, email) { return setMember(classId, email, false); }

  async function deleteClass(classId) {
    const emails = await roster(classId);
    const batch = F.writeBatch(db);
    emails.forEach(function (email) { batch.delete(memberRef(classId, email)); });
    batch.delete(classRef(classId));
    await batch.commit();
  }

  /* مسح الحساب: العميل بيفضّي أماكنه. بيرجّع عدد اللي ماتمسحش */
  async function leaveAllClasses(email) {
    let failed = 0;
    let snap;
    try { snap = await memberQuery('email', low(email)); } catch (e) { return 1; }
    for (const d of snap.docs) {
      try {
        const classId = d.data().classId;
        const cls = await F.getDoc(classRef(classId));
        if (cls.exists()) await leaveClass(classId, email);
        else await F.deleteDoc(d.ref);
      } catch (e) { failed++; }
    }
    return failed;
  }

  /* ---------- طلبات دفع المتخصصين ---------- */

  async function submitProviderPayment(email, pendingPayment) {
    await F.setDoc(payRef(email), { pendingPayment: pendingPayment });
  }

  /* providerData: مستند المتخصص — فيه الطلب القديم لو لسه ماتنقلش */
  async function loadProviderPayment(email, providerData) {
    const legacy = (providerData && providerData.pendingPayment) || null;
    try {
      const snap = await F.getDoc(payRef(email));
      return (snap.exists() && snap.data().pendingPayment) || legacy;
    } catch (e) {
      return legacy;
    }
  }

  async function loadProviderPayments() {
    const snap = await F.getDocs(F.collection(db, 'providerPayments'));
    const out = {};
    snap.docs.forEach(function (d) { if (d.data().pendingPayment) out[d.id] = d.data().pendingPayment; });
    return out;
  }

  /* للإدارة: أي pendingPayment قديم في providers بيتنقل ويتمسح من هناك */
  async function migrateProviderPayments() {
    const snap = await F.getDocs(F.collection(db, 'providers'));
    for (const d of snap.docs) {
      if (!d.data().pendingPayment) continue;
      await F.runTransaction(db, async function (tx) {
        const provider = await tx.get(F.doc(db, 'providers', d.id));
        const old = provider.exists() && provider.data().pendingPayment;
        if (!old) return;
        const current = await tx.get(payRef(d.id));
        const kept = current.exists() ? current.data().pendingPayment : null;
        if (!kept || String(old.submittedAt || '') > String(kept.submittedAt || '')) {
          tx.set(payRef(d.id), { pendingPayment: old });
        }
        tx.update(F.doc(db, 'providers', d.id), { pendingPayment: F.deleteField() });
      });
      touched(F.doc(db, 'providers', d.id));
    }
  }

  /* موافقة/رفض: الطلب، ومعاه تعديل الوصول في مستند المتخصص لو موافقة */
  async function decideProviderPayment(email, pendingPayment, providerPatch) {
    const batch = F.writeBatch(db);
    if (providerPatch) batch.update(F.doc(db, 'providers', email), providerPatch);
    batch.set(payRef(email), { pendingPayment: pendingPayment });
    await batch.commit();
    touched(F.doc(db, 'providers', email));
  }

  return {
    loadClasses: loadClasses, roster: roster, migrateClass: migrateClass, migrateClasses: migrateClasses,
    joinClass: joinClass, leaveClass: leaveClass, addMember: addMember, removeMember: removeMember,
    deleteClass: deleteClass, leaveAllClasses: leaveAllClasses,
    submitProviderPayment: submitProviderPayment, loadProviderPayment: loadProviderPayment,
    loadProviderPayments: loadProviderPayments, migrateProviderPayments: migrateProviderPayments,
    decideProviderPayment: decideProviderPayment
  };
}
