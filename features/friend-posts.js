/*
 * ADAM — منشورات الأصدقاء (شاشتا 325 و326) وخيارات المنشور (327)
 * posts/{id} = { owner, name, photo, caption, allow:[أصدقاء], likes:[], createdAt }
 * posts/{id}/comments/{c} = { from, fromName, text, createdAt }
 * blocks/{من__مين} = { by, who, createdAt }
 * القواعد: المنشور يقرؤه صاحبه ومن في allow فقط، والمحظور لا يعلّق ولا يرسل طلبًا.
 * مابتستوردش من app.js: اللي محتاجاه بيوصلها في ctx.
 */
import { doc, collection, getDocs, query, where, setDoc, updateDoc, deleteDoc, arrayUnion, arrayRemove } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

const TX = {
  ar: {
    your_story: 'قصتك', add: 'أضف صورة أو قصة', add_f: 'أضيفي صورة أو قصة', add_post: 'صورة في المنشورات', add_story: 'قصة (24 ساعة)',
    like: 'إعجاب', liked: 'أعجبك', comment: 'تعليق', share: 'مشاركة', send: 'إرسال', ph_comment: 'اكتب تعليقًا…', ph_caption: 'اكتب وصفًا قصيرًا (اختياري)',
    publish: 'انشر', cancel: 'إلغاء', change: 'غيّر الصورة', none: 'لا توجد منشورات بعد. أضف أول صورة.', need_friends: 'تظهر منشوراتك لأصدقائك فقط. أضف صديقًا أولًا.',
    failed: 'تعذّر التنفيذ. تحقق من الاتصال وحاول مرة أخرى.', bad_pic: 'تعذّر قراءة الصورة. اختر صورة أخرى.',
    options: 'خيارات المنشور', report: 'إبلاغ عن المنشور', block: 'حظر هذا الشخص', hide: 'إخفاء منشوراته', del: 'احذف المنشور', del_c: 'احذف التعليق',
    block_q: 'حظر {n}؟ لن يستطيع إرسال طلب أو تعليق لك، وتُلغى صداقتكما.', block_yes: 'احظر', blocked: 'تم الحظر', hidden: 'أخفينا منشوراته', shared: 'نُسخ النص',
    blocked_h: 'المحظورون', unblock: 'إلغاء الحظر', hidden_h: 'منشورات مخفية', unhide: 'إظهار', now: 'الآن', ago_m: 'منذ {n} دقيقة', ago_h: 'منذ {n} ساعة', ago_d: 'منذ {n} يوم'
  },
  en: {
    your_story: 'Your story', add: 'Add a photo or story', add_f: 'Add a photo or story', add_post: 'Photo post', add_story: 'Story (24 hours)',
    like: 'Like', liked: 'Liked', comment: 'Comment', share: 'Share', send: 'Send', ph_comment: 'Write a comment…', ph_caption: 'Short caption (optional)',
    publish: 'Post', cancel: 'Cancel', change: 'Change photo', none: 'No posts yet. Add the first photo.', need_friends: 'Only your friends see your posts. Add a friend first.',
    failed: 'Could not do that. Check the connection and try again.', bad_pic: 'Could not read the picture. Pick another one.',
    options: 'Post options', report: 'Report post', block: 'Block this person', hide: 'Hide their posts', del: 'Delete post', del_c: 'Delete comment',
    block_q: 'Block {n}? They can no longer send you requests or comments, and your friendship ends.', block_yes: 'Block', blocked: 'Blocked', hidden: 'Their posts are hidden', shared: 'Text copied',
    blocked_h: 'Blocked', unblock: 'Unblock', hidden_h: 'Hidden posts', unhide: 'Show', now: 'now', ago_m: '{n} min ago', ago_h: '{n} h ago', ago_d: '{n} d ago'
  }
};

let posts = [], comments = {}, openC = {}, draft = null, msg = '';

function tx(ctx, k) { return (TX[ctx.lang] || TX.ar)[k] || TX.ar[k] || k; }
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
function hiddenKey(me) { return 'adam-hidden-posts:' + me; }
function hiddenList(me) { try { return JSON.parse(localStorage.getItem(hiddenKey(me)) || '[]') || []; } catch (e) { return []; } }
function setHidden(me, list) { try { localStorage.setItem(hiddenKey(me), JSON.stringify(list)); } catch (e) { /* عادي */ } }
function ago(ctx, iso) {
  const m = Math.floor((Date.now() - Date.parse(iso || '')) / 60000);
  if (!(m >= 1)) return tx(ctx, 'now');
  if (m < 60) return tx(ctx, 'ago_m').replace('{n}', m);
  if (m < 1440) return tx(ctx, 'ago_h').replace('{n}', Math.floor(m / 60));
  return tx(ctx, 'ago_d').replace('{n}', Math.floor(m / 1440));
}
const isJpeg = function (s) { return /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(String(s || '')); };

/* بعد حذف صديق أو حظره: نشيله من اللي يقدر يشوف منشوراتي وقصصي */
export async function stripViewer(db, me, who) {
  const colls = ['posts', 'stories'];
  for (let i = 0; i < colls.length; i++) {
    try {
      const snap = await getDocs(query(collection(db, colls[i]), where('owner', '==', me)));
      await Promise.all(snap.docs.filter(function (d) { return (d.data().allow || []).indexOf(who) !== -1; })
        .map(function (d) { return updateDoc(doc(db, colls[i], d.id), { allow: arrayRemove(who) }).catch(function () {}); }));
    } catch (e) { /* مفيش نت: القواعد بترفض التعليق من المحظور على أي حال */ }
  }
}

async function load(ctx) {
  const read = async function (q) { try { const s = await getDocs(q); return s.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); }); } catch (e) { return []; } };
  const got = await Promise.all([
    read(query(collection(ctx.db, 'posts'), where('allow', 'array-contains', ctx.me))),
    read(query(collection(ctx.db, 'posts'), where('owner', '==', ctx.me)))
  ]);
  const friends = ctx.friends.map(function (f) { return f.email; });
  const hidden = hiddenList(ctx.me);
  posts = got[1].concat(got[0].filter(function (p) { return friends.indexOf(p.owner) !== -1 && hidden.indexOf(p.owner) === -1; }))
    .sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); }).slice(0, 20);
  comments = {};
  await Promise.all(posts.map(async function (p) {
    const list = await read(collection(ctx.db, 'posts', p.id, 'comments'));
    comments[p.id] = list.sort(function (a, b) { return String(a.createdAt).localeCompare(String(b.createdAt)); });
  }));
}

/* أحدث منشور من صديق (لشاشة الترتيب) */
export async function latestFriendPost(ctx) {
  try {
    const snap = await getDocs(query(collection(ctx.db, 'posts'), where('allow', 'array-contains', ctx.me)));
    const friends = ctx.friends.map(function (f) { return f.email; });
    const hidden = hiddenList(ctx.me);
    const list = snap.docs.map(function (d) { return d.data(); })
      .filter(function (p) { return friends.indexOf(p.owner) !== -1 && hidden.indexOf(p.owner) === -1; })
      .sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
    const p = list[0];
    if (!p) return null;
    return Object.assign({}, p, { photo: isJpeg(p.photo) ? p.photo : '' });
  } catch (e) { return null; }
}

export async function renderFeed(body, ctx) {
  const box = el('div', 'fp');
  body.appendChild(box);
  draft = null; msg = '';
  draw(box, ctx);
  await load(ctx);
  if (box.isConnected) draw(box, ctx);
}

function draw(box, ctx) {
  box.innerHTML = '';
  box.appendChild(storiesRow(ctx));
  const list = el('div', 'fp-list');
  posts.forEach(function (p) { list.appendChild(postCard(box, ctx, p)); });
  if (!posts.length) list.appendChild(el('p', 'soc-empty', tx(ctx, ctx.friends.length ? 'none' : 'need_friends')));
  box.appendChild(list);
  if (msg) { const m = el('p', 'fp-msg', msg); m.setAttribute('aria-live', 'polite'); box.appendChild(m); }
  box.appendChild(composer(box, ctx));
}

function storiesRow(ctx) {
  const row = el('div', 'fp-stories');
  const mine = el('button', 'fp-story'); mine.type = 'button';
  mine.append(ctx.avatar(ctx.name, 'fp-ring' + (ctx.myStories() ? ' on' : '')), el('small', '', tx(ctx, 'your_story')));
  mine.addEventListener('click', function () { if (ctx.myStories()) ctx.openStory(ctx.me); else ctx.composeStory(); });
  row.appendChild(mine);
  ctx.storyOwners().filter(function (o) { return o !== ctx.me; }).forEach(function (owner) {
    const b = el('button', 'fp-story'); b.type = 'button';
    const f = ctx.friends.filter(function (x) { return x.email === owner; })[0];
    const name = (f && f.name) || owner.split('@')[0];
    b.append(ctx.avatar(name, 'fp-ring on'), el('small', '', name));
    b.addEventListener('click', function () { ctx.openStory(owner); });
    row.appendChild(b);
  });
  return row;
}

function postCard(box, ctx, p) {
  const own = p.owner === ctx.me;
  const card = el('article', 'fp-post'); card.dataset.id = p.id;
  const head = el('div', 'fp-head');
  const who = el('div', 'fp-who');
  who.append(el('b', '', p.name || ''), el('small', '', ago(ctx, p.createdAt)));
  const more = el('button', 'fp-more', '⋯'); more.type = 'button'; more.dataset.fp = 'more'; more.setAttribute('aria-label', tx(ctx, 'options'));
  more.addEventListener('click', function () { options(box, ctx, p); });
  head.append(ctx.avatar(p.name, 'fp-ring on'), who, more);
  card.appendChild(head);
  if (isJpeg(p.photo)) { const img = el('img', 'fp-img'); img.src = p.photo; img.alt = p.caption || p.name || ''; img.loading = 'lazy'; card.appendChild(img); }
  if (p.caption) card.appendChild(el('p', 'fp-cap', p.caption));

  const acts = el('div', 'fp-acts');
  const likes = (p.likes || []).length;
  const liked = (p.likes || []).indexOf(ctx.me) !== -1;
  const like = el('button', 'fp-act' + (liked ? ' on' : ''), tx(ctx, liked ? 'liked' : 'like') + (likes ? ' · ' + likes : '')); like.type = 'button'; like.dataset.fp = 'like';
  like.setAttribute('aria-pressed', liked ? 'true' : 'false');
  like.disabled = own;
  like.addEventListener('click', async function () {
    const on = (p.likes || []).indexOf(ctx.me) !== -1;
    try {
      await updateDoc(doc(ctx.db, 'posts', p.id), { likes: on ? arrayRemove(ctx.me) : arrayUnion(ctx.me) });
      p.likes = on ? p.likes.filter(function (x) { return x !== ctx.me; }) : (p.likes || []).concat(ctx.me);
    } catch (e) { msg = tx(ctx, 'failed'); }
    draw(box, ctx);
  });
  const n = (comments[p.id] || []).length;
  const com = el('button', 'fp-act', tx(ctx, 'comment') + (n ? ' · ' + n : '')); com.type = 'button'; com.dataset.fp = 'comments';
  com.setAttribute('aria-expanded', openC[p.id] ? 'true' : 'false');
  com.addEventListener('click', function () { openC[p.id] = !openC[p.id]; draw(box, ctx); });
  const share = el('button', 'fp-act', tx(ctx, 'share')); share.type = 'button'; share.dataset.fp = 'share';
  share.addEventListener('click', async function () {
    const text = (p.caption ? p.caption + ' — ' : '') + 'ADAM https://adamxfit.com';
    try { if (navigator.share) await navigator.share({ text: text }); else { await navigator.clipboard.writeText(text); ctx.toast(tx(ctx, 'shared')); } } catch (e) { /* المستخدم قفل المشاركة */ }
  });
  acts.append(like, com, share);
  card.appendChild(acts);

  if (openC[p.id]) {
    const cl = el('div', 'fp-comments');
    (comments[p.id] || []).forEach(function (c) {
      const line = el('p', 'fp-c');
      line.append(el('b', '', c.fromName || ''), document.createTextNode(' ' + (c.text || '')));
      if (c.from === ctx.me || own) {
        const x = el('button', 'fp-cdel', '×'); x.type = 'button'; x.setAttribute('aria-label', tx(ctx, 'del_c'));
        x.addEventListener('click', async function () {
          try { await deleteDoc(doc(ctx.db, 'posts', p.id, 'comments', c.id)); comments[p.id] = comments[p.id].filter(function (y) { return y.id !== c.id; }); } catch (e) { msg = tx(ctx, 'failed'); }
          draw(box, ctx);
        });
        line.appendChild(x);
      }
      cl.appendChild(line);
    });
    const form = el('form', 'fp-cform');
    const input = el('input', 'fp-input'); input.maxLength = 200; input.placeholder = tx(ctx, 'ph_comment');
    const send = el('button', 'fp-send', tx(ctx, 'send')); send.type = 'submit'; send.dataset.fp = 'send';
    form.append(input, send);
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      send.disabled = true;
      const id = 'c_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
      const data = { from: ctx.me, fromName: ctx.name.slice(0, 40), text: text.slice(0, 200), createdAt: new Date().toISOString() };
      try { await setDoc(doc(ctx.db, 'posts', p.id, 'comments', id), data); comments[p.id] = (comments[p.id] || []).concat(Object.assign({ id: id }, data)); msg = ''; } catch (e2) { msg = tx(ctx, 'failed'); }
      draw(box, ctx);
    });
    cl.appendChild(form);
    card.appendChild(cl);
  }
  return card;
}

function options(box, ctx, p) {
  if (p.owner === ctx.me) {
    ctx.menu(tx(ctx, 'options'), [{ label: tx(ctx, 'del'), danger: true, run: async function () {
      try { await deleteDoc(doc(ctx.db, 'posts', p.id)); posts = posts.filter(function (x) { return x.id !== p.id; }); } catch (e) { msg = tx(ctx, 'failed'); }
      draw(box, ctx);
    } }]);
    return;
  }
  ctx.menu(tx(ctx, 'options'), [
    { label: tx(ctx, 'report'), run: function () { ctx.report(p.owner, 'post:' + p.id); } },
    { label: tx(ctx, 'block'), run: function () { askBlock(box, ctx, p); } },
    { label: tx(ctx, 'hide'), run: function () {
      const h = hiddenList(ctx.me); if (h.indexOf(p.owner) === -1) h.push(p.owner); setHidden(ctx.me, h);
      posts = posts.filter(function (x) { return x.owner !== p.owner; }); ctx.toast(tx(ctx, 'hidden')); draw(box, ctx);
    } }
  ]);
}

function askBlock(box, ctx, p) {
  ctx.menu(tx(ctx, 'block_q').replace('{n}', p.name || ''), [{ label: tx(ctx, 'block_yes'), danger: true, run: async function () {
    try {
      await setDoc(doc(ctx.db, 'blocks', ctx.me + '__' + p.owner), { by: ctx.me, who: p.owner, createdAt: new Date().toISOString() });
      await stripViewer(ctx.db, ctx.me, p.owner);
      posts = posts.filter(function (x) { return x.owner !== p.owner; });
      ctx.friends = ctx.friends.filter(function (f) { return f.email !== p.owner; });
      ctx.toast(tx(ctx, 'blocked'));
      await ctx.removeFriend(p.owner);
    } catch (e) { msg = tx(ctx, 'failed'); draw(box, ctx); }
  } }]);
}

/* ضغط الصورة لأقل من حد القاعدة (400 ألف حرف) */
function compress(file) {
  return new Promise(function (resolve, reject) {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = function () {
      let max = 1080, q = 0.82, out = '';
      for (let i = 0; i < 8; i++) {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        out = c.toDataURL('image/jpeg', q);
        if (out.length < 390000) break;
        max = Math.round(max * 0.8); q = Math.max(0.5, q - 0.08);
      }
      URL.revokeObjectURL(url);
      if (out.length < 390000) resolve(out); else reject(new Error('big'));
    };
    img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('bad')); };
    img.src = url;
  });
}

function composer(box, ctx) {
  const wrap = el('div', 'fp-compose');
  const file = el('input'); file.type = 'file'; file.accept = 'image/*'; file.id = 'fp-file'; file.hidden = true;
  file.addEventListener('change', async function () {
    const f = file.files && file.files[0];
    file.value = '';
    if (!f) return;
    try { draft = { photo: await compress(f), caption: '' }; msg = ''; } catch (e) { msg = tx(ctx, 'bad_pic'); }
    draw(box, ctx);
    const c = box.querySelector('.fp-draft'); if (c) c.scrollIntoView({ block: 'nearest' });
  });
  wrap.appendChild(file);
  if (draft) {
    const d = el('div', 'fp-draft');
    const img = el('img', 'fp-img'); img.src = draft.photo; img.alt = '';
    const cap = el('input', 'fp-input'); cap.id = 'fp-caption'; cap.maxLength = 200; cap.placeholder = tx(ctx, 'ph_caption'); cap.value = draft.caption;
    cap.addEventListener('input', function () { draft.caption = cap.value; });
    const pub = el('button', 'fp-main', tx(ctx, 'publish')); pub.type = 'button'; pub.dataset.fp = 'publish';
    pub.addEventListener('click', async function () {
      const allow = ctx.friends.map(function (f) { return f.email; }).slice(0, 50);
      if (!allow.length) { msg = tx(ctx, 'need_friends'); draw(box, ctx); return; }
      pub.disabled = true;
      const id = 'post_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
      const data = { owner: ctx.me, name: ctx.name.slice(0, 40), photo: draft.photo, caption: draft.caption.trim().slice(0, 200), allow: allow, likes: [], createdAt: new Date().toISOString() };
      try { await setDoc(doc(ctx.db, 'posts', id), data); posts.unshift(Object.assign({ id: id }, data)); comments[id] = []; draft = null; msg = ''; } catch (e) { msg = tx(ctx, 'failed'); }
      draw(box, ctx);
    });
    const cancel = el('button', 'fp-ghost', tx(ctx, 'cancel')); cancel.type = 'button';
    cancel.addEventListener('click', function () { draft = null; draw(box, ctx); });
    d.append(img, cap, pub, cancel);
    wrap.appendChild(d);
    return wrap;
  }
  const add = el('button', 'fp-main', tx(ctx, ctx.female ? 'add_f' : 'add')); add.type = 'button'; add.dataset.fp = 'add';
  add.addEventListener('click', function () {
    ctx.menu(tx(ctx, ctx.female ? 'add_f' : 'add'), [
      { label: tx(ctx, 'add_post'), run: function () { if (!ctx.friends.length) { msg = tx(ctx, 'need_friends'); draw(box, ctx); return; } file.click(); } },
      { label: tx(ctx, 'add_story'), run: function () { ctx.composeStory(); } }
    ]);
  });
  wrap.appendChild(add);
  return wrap;
}

/* المحظورون والمنشورات المخفية — تحت قائمة الأصدقاء */
export async function renderBlocked(body, ctx) {
  const box = el('div', 'fp-blocked');
  body.appendChild(box);
  let blocks = [];
  try { const s = await getDocs(query(collection(ctx.db, 'blocks'), where('by', '==', ctx.me))); blocks = s.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); }); } catch (e) { blocks = []; }
  const hidden = hiddenList(ctx.me);
  const section = function (title, items, label, run) {
    if (!items.length) return;
    box.appendChild(el('h3', '', title));
    items.forEach(function (it) {
      const row = el('div', 'soc-req');
      const name = el('span', 'soc-name', it.who.split('@')[0]); name.setAttribute('dir', 'ltr');
      const b = el('button', 'soc-no', label); b.type = 'button';
      b.addEventListener('click', async function () { await run(it); row.remove(); });
      row.append(name, b);
      box.appendChild(row);
    });
  };
  section(tx(ctx, 'blocked_h'), blocks, tx(ctx, 'unblock'), async function (it) { try { await deleteDoc(doc(ctx.db, 'blocks', it.id)); } catch (e) { /* عادي */ } });
  section(tx(ctx, 'hidden_h'), hidden.map(function (w) { return { who: w }; }), tx(ctx, 'unhide'), async function (it) { setHidden(ctx.me, hiddenList(ctx.me).filter(function (x) { return x !== it.who; })); });
}
