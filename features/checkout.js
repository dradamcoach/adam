/*
 * ADAM — شاشة الدفع بتصميم C (شاشة 111).
 * الدفع تحويل يدوي (فودافون كاش / إنستاباي) يراجعه المالك؛ مفيش بوابة دفع أونلاين لسه.
 * مابتستوردش من app.js: t/fill/planName/planEffectivePrice بتوصلها في كل نداء.
 */

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function row(label, value) {
  const r = el('div', 'co-row');
  r.append(el('small', '', label), el('b', '', value));
  return r;
}

function pic(kind) {
  const f = document.body.dataset.adamSex === 'f';
  const src = !f ? 'assets/c/co-' + (kind === 'ok' ? 'ok' : kind === 'pending' ? 'pending' : 'fail') + '.webp'
    : kind === 'ok' ? 'assets/v6/char-f-card.jpg' : kind === 'pending' ? 'assets/v6/char-f.jpg' : 'assets/v6/char-f.jpg';
  const img = el('img', 'co-pic');
  img.src = src;
  img.alt = '';
  return img;
}

/* شاشة النتيجة: تم الدفع / قيد التأكيد / تعذّر */
export function paymentResult(box, kind, info, t, onPrimary) {
  const wrap = el('div', 'co co-result');
  wrap.dataset.kind = kind;
  wrap.append(
    el('h3', 'co-title', t('checkout_' + kind + '_title')),
    el('p', 'co-sub', t('checkout_' + kind + '_sub')),
    pic(kind)
  );
  const grid = el('div', 'co-two');
  grid.append(row(t('checkout_ref'), info.reference || '—'), row(t('checkout_plan'), info.planName || '—'));
  wrap.appendChild(grid);
  if (onPrimary) {
    const b = el('button', 'co-main', t(kind === 'fail' ? 'checkout_retry' : 'checkout_home'));
    b.type = 'button';
    b.addEventListener('click', onPrimary);
    wrap.appendChild(b);
  }
  box.appendChild(wrap);
}

/*
 * o: { plan, name, duration, price, vodafone, instapay, t, fill, onBack, submit(method, reference, note, messageEl) → Promise<bool>, onDone }
 */
export function openCheckout(box, o) {
  const t = o.t;
  box.innerHTML = '';
  const wrap = el('div', 'co');
  box.appendChild(wrap);

  const methods = [
    { id: 'vodafone_cash', label: t('payment_method_vodafone'), to: o.vodafone, img: 'training-m' },
    { id: 'instapay', label: t('payment_method_instapay'), to: o.instapay, img: 'nutrition-m' },
    { id: 'fawry', label: t('checkout_fawry'), to: '', img: 'role-doctor' },
    { id: 'card', label: t('checkout_card'), to: '', img: 'progress-m' }
  ];
  let chosen = methods.find(function (m) { return m.to; }) || null;

  function head() {
    const back = el('button', 'link co-back nav-back', t('checkout_back'));
    back.type = 'button';
    back.setAttribute('aria-label', t('checkout_back').replace(/^[‹›]\s*/, ''));
    back.addEventListener('click', o.onBack);
    wrap.append(back, el('h3', 'co-title', t('checkout_title')), el('p', 'co-sub', o.name + ' · ' + o.duration));
  }

  function stepOne() {
    wrap.innerHTML = '';
    head();
    wrap.append(
      row(t('checkout_plan'), o.name + ' · ' + o.duration),
      row(t('checkout_total'), o.fill('checkout_egp', { n: o.price })),
      row(t('checkout_renewal'), t('checkout_no_auto'))
    );
    const list = el('div', 'co-methods');
    list.setAttribute('role', 'radiogroup');
    methods.forEach(function (m) {
      const b = el('button', 'co-method' + (chosen === m ? ' on' : ''));
      b.type = 'button';
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', String(chosen === m));
      b.dataset.method = m.id;
      const img = el('img');
      img.src = 'assets/v6/tabs/' + m.img + '.webp';
      img.alt = '';
      const txt = el('span');
      txt.appendChild(el('b', '', m.label));
      if (!m.to) { txt.appendChild(el('small', '', t('checkout_inactive'))); b.disabled = true; }
      b.append(img, txt);
      b.addEventListener('click', function () { chosen = m; stepOne(); });
      list.appendChild(b);
    });
    wrap.appendChild(list);
    const go = el('button', 'co-main', t('checkout_continue'));
    go.type = 'button';
    go.disabled = !chosen;
    go.addEventListener('click', stepTwo);
    wrap.appendChild(go);
    if (!chosen) wrap.appendChild(el('p', 'message', t('no_payment_settings')));
  }

  function stepTwo() {
    wrap.innerHTML = '';
    head();
    const send = el('div', 'co-send');
    send.append(
      el('small', '', o.fill('checkout_send', { n: o.price, method: chosen.label })),
      el('b', 'co-to', chosen.to)
    );
    send.querySelector('.co-to').dir = 'ltr';
    const copy = el('button', 'secondary co-copy', t('checkout_copy'));
    copy.type = 'button';
    copy.addEventListener('click', function () {
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(chosen.to).then(function () { copy.textContent = t('checkout_copied'); }, function () {});
    });
    send.appendChild(copy);
    const ref = el('input');
    ref.type = 'text';
    ref.placeholder = t('payment_reference_ph');
    ref.setAttribute('aria-label', t('payment_reference_ph'));
    const note = el('textarea');
    note.rows = 2;
    note.placeholder = t('payment_note_ph');
    const msg = el('p', 'message');
    msg.setAttribute('aria-live', 'polite');
    const submit = el('button', 'co-main', t('checkout_submit'));
    submit.type = 'button';
    const change = el('button', 'link', t('checkout_change'));
    change.type = 'button';
    change.addEventListener('click', stepOne);
    submit.addEventListener('click', async function () {
      submit.disabled = true;
      const ok = await o.submit(chosen.id, ref.value, note.value, msg);
      submit.disabled = false;
      if (!ok) return;
      /* الشاشة اللي بعدها (إعادة تحميل الاشتراك) هي اللي بتعرض «قيد التأكيد» */
      if (o.onDone) { o.onDone(); return; }
      box.innerHTML = '';
      paymentResult(box, 'pending', { reference: ref.value.trim(), planName: o.name }, t, null);
    });
    wrap.append(send, ref, note, submit, change, msg);
  }

  stepOne();
}
