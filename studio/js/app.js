/* Hindam Studio, the page. Holds the state, the panels, moving the photo, undo and download. Nothing here sends anything anywhere. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], EN = document.documentElement.lang === 'en' ? 1 : 0, T = (ar, en) => EN ? en : ar, L = p => p[EN];
  const { SIZES, FONTS, render, analyse, contrast } = Engine, D = Designs, KEY = 'hindam-studio-1';
  document.documentElement.classList.add('js');
  const svg = n => `<svg class="i" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="${Icons.ui[n]}"/></svg>`;
  $$('[data-i]').forEach(e => e.insertAdjacentHTML('afterbegin', svg(e.dataset.i)));
  const el = (tag, at = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(at)) k.startsWith('on') ? e.addEventListener(k.slice(2), v) : k.startsWith('aria-') ? e.setAttribute(k, String(v)) : v === true ? e.setAttribute(k, '') : v !== false && v != null && e.setAttribute(k, v); e.append(...kids); return e; };

  /* ---------- state: plain data, replaced and never edited in place, so undo is a list of states ---------- */
  let S = { design: 'card', size: 'sq', picked: false, font: null, pal: {}, colours: null, text: {}, icons: {}, tf: {}, off: {}, photos: [null, null, null], logo: null };
  try { const o = JSON.parse(sessionStorage.getItem(KEY)); if (o && D.byId[o.design] && SIZES[o.size]) S = { ...S, ...o, photos: [null, null, null], logo: null }; } catch (e) { /* private mode */ }
  let busy = null; const past = [], next = []; let slot = 0, tab = 'design', kind = 'all', timer = 0, boxes = [];
  const store = () => { try { const { photos, logo, ...rest } = S; sessionStorage.setItem(KEY, JSON.stringify(rest)); if (photos.some(Boolean)) sessionStorage.setItem(KEY + '-photo', '1'); else sessionStorage.removeItem(KEY + '-photo'); } catch (e) { /* full or blocked */ } };
  let openRun = null;
  /** Undo keeps 50 steps and at most six different photos, so a phone does not run out of memory. */
  function trim() { if (past.length > 50) past.shift(); const seen = new Set(); for (let i = past.length - 1; i >= 0; i--) { for (const p of past[i].photos) if (p) { seen.add(p.img); seen.add(p.orig); } if (seen.size > 6) { past.splice(0, i + 1); return; } } }
  /** Change the state. run: a name that joins quick changes (typing, sliding) into one undo step. */
  function set(change, run = null) {
    if (!run || run !== openRun) { past.push(S); trim(); next.length = 0; } openRun = run; clearTimeout(timer); if (run && !run.startsWith('drag')) timer = setTimeout(() => { openRun = null; }, 900);
    S = { ...S, ...change }; store(); refresh();
  }
  const undo = () => { if (past.length) { next.push(S); S = past.pop(); openRun = null; store(); refresh(true); flash(T('رجعنا خطوة', 'Undone')); } }, redo = () => { if (next.length) { past.push(S); S = next.pop(); openRun = null; store(); refresh(true); flash(T('أعدنا الخطوة', 'Redone')); } };
  const say = (t, bad) => { const n = $('#note'); n.textContent = t || ''; n.classList.toggle('is-bad', !!bad); };

  /** The product's name, its price and the shop's name are the same everywhere. A headline or a button belongs to one design. */
  const wordKey = (d, id) => ['name', 'price', 'brand'].includes(id) ? id : d + '.' + id;
  const design = () => D.byId[S.design], slots = () => design().slots || 1;
  const colours = (id = S.design) => S.colours || D.byId[id].palettes[S.pal[id] || 0];
  const tfKey = (i, size = S.size) => `${S.design}|${size}|${i}`, HOME = { s: 1, dx: 0, dy: 0, rot: 0 }, tfOf = (st, size, i) => st.tf[`${st.design}|${size}|${i}`] || st.tf[`${st.design}|all|${i}`] || HOME, tf = (i, size = S.size) => tfOf(S, size, i);
  const setTf = (i, ch, run) => { const t = { ...tf(i), ...ch }; set({ tf: { ...S.tf, [tfKey(i)]: t, [tfKey(i, 'all')]: t } }, run); }; // a size nobody has touched follows the last move

  /* ---------- pictures ---------- */
  const mem = {}, env = { scenes: {}, icons: Icons.art };
  const load = src => mem[src] = mem[src] || new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete mem[src]; no(new Error(src)); }; i.src = src; });
  const isOff = (st, i) => !!st.off[st.design + '|' + i] && !st.photos[i];
  const toCanvas = (img, max = 2000) => { const w = img.width || img.naturalWidth, h = img.height || img.naturalHeight, k = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, c.width, c.height); return c; };
  const measured = c => { const k = Math.min(1, 700 / Math.max(c.width, c.height)), s = k < 1 ? toCanvas(c, 700) : c, a = analyse(s.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, s.width, s.height).data, s.width, s.height); if (!a) return null; const q = c.width / s.width, b = a.box; return { img: c, cut: a.cut, box: a.cut ? { x: b.x * q, y: b.y * q, w: b.w * q, h: b.h * q } : { x: 0, y: 0, w: c.width, h: c.height } }; };
  const sample = async n => { const src = n[0] === '@' ? `img/samples/photo_${n.slice(1)}.webp` : `img/samples/${n}.webp`; const img = await load(src); return mem['m' + src] = mem['m' + src] || measured(toCanvas(img)); };
  async function ready(st, size) { // everything one picture needs
    const d = D.byId[st.design], jobs = [], f = FONTS[st.font || d.font];
    if (d.scene) { const key = `${d.scene}_${size === 'wd' ? 'wd' : 'st'}`; if (!env.scenes[key]) jobs.push(Promise.all([load(`img/scenes/${key}_l.webp`), load(`img/scenes/${key}_m.webp`), d.scene === 'ramadan' ? load(`img/scenes/${key}_p.webp`) : null]).then(([light, map, props]) => { env.scenes[key] = { light, map, props }; })); }
    if (document.fonts && document.fonts.load) for (const t of ['أبجد', 'Abc 123']) jobs.push(document.fonts.load(`${f.weight} 60px "${f.css}"`, t), document.fonts.load('500 40px "Alexandria"', t), document.fonts.load('700 40px "Alexandria"', t));
    const n = d.slots || 1, ph = Promise.all(Array.from({ length: n }, (_, i) => st.photos[i] || (isOff(st, i) ? null : sample(d.sample[i])))); await Promise.all(jobs); return ph;
  }
  const ownColours = st => !!st.colours && !D.kits.some(q => [q.light, q.dark].some(c => ['bg', 'two', 'three', 'accent', 'ink'].every(k => c[k] === st.colours[k])));
  const docOf = (st, size, photos) => { const d = D.byId[st.design]; return { design: st.design, size, dir: EN ? 'ltr' : 'rtl', lang: EN, font: st.font || d.font, colours: st.colours || d.palettes[st.pal[st.design] || 0], text: Object.fromEntries(d.fields.map(f => [f.id, st.text[wordKey(d.id, f.id)]]).filter(q => q[1] !== undefined)), icons: st.icons, logo: st.logo, own: ownColours(st), photos: photos.map((p, i) => p && { ...p, ...tfOf(st, size, i) }) }; };

  /* ---------- drawing ---------- */
  const cv = $('#cv'), frame = $('#frame'), hits = $('#hits'), view = $('#view'); let job = 0, queued = false;
  function paint() { if (queued) return; queued = true; requestAnimationFrame(async () => {
    queued = false; const my = ++job, st = S; let photos; view.classList.add('is-busy');
    try { photos = await ready(st, st.size); } catch (e) { view.classList.remove('is-busy'); say(T('تعذّر تحميل التصميم. تحقق من الاتصال ثم اختره مرة ثانية.', 'The design did not load. Check your connection and pick it again.'), true); return; }
    if (my !== job) return; const z = SIZES[st.size], css = frame.clientWidth || 600, k = Math.min(1.5, Math.max(.35, css * Math.min(2, window.devicePixelRatio || 1) / z.w)), w = Math.round(z.w * k), h = Math.round(z.h * k);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } boxes = render(cv.getContext('2d'), docOf(st, st.size, photos), env, w / z.w); view.classList.remove('is-busy');
    cv.setAttribute('aria-label', T('معاينة تصميم ', 'Preview of ') + L(design().name) + '. ' + design().fields.map(f => value(f)).filter(Boolean).join('، ')); placeHits(z); warn();
  }); }
  const written = f => S.text[wordKey(S.design, f.id)], value = f => written(f) !== undefined ? written(f) : f.text[EN];
  const usesSample = () => Array.from({ length: slots() }, (_, i) => i).filter(i => !S.photos[i] && !isOff(S, i));
  /** Fields that still hold our example words. The small label is left out: "New" is often right as it is. */
  const stillOurs = () => design().fields.filter(f => f.id !== 'kicker' && f.id !== 'codelabel' && f.text[EN] && (written(f) === undefined || written(f) === f.text[EN])).map(f => L(f.label)).filter(l => !(S.logo && l === L(design().fields.find(f => f.id === 'brand').label)));
  const names = l => l.slice(0, 3).join(T('، ', ', ')) + (l.length > 3 ? T(' وغيرها', ' and more') : '');
  function warn() {
    const raw = S.photos.slice(0, slots()).findIndex(p => p && !p.cut), step = !S.photos.some(Boolean) && usesSample().length ? 'add' : raw >= 0 && !design().full ? 'cut' : ''; const a = $('#add');
    a.hidden = !step; a.dataset.step = step; if (step === 'cut') a.dataset.slot = raw; if (step && !busy) a.lastChild.textContent = step === 'add' ? T('أضف صورة منتجك', 'Add your product photo') : T('أزل خلفية الصورة', 'Remove the background');
    const c = colours(), long = boxes.find(b => b.clipped);
    if (long) return say(T('النص أطول من مكانه. قصّره قليلًا.', 'The text is longer than its space. Shorten it a little.'), true);
    if (ownColours(S) && (contrast(c.ink, c.bg) < 2.6 || boxes.some(b => b.weak))) return say(T('لون الكتابة قريب من لون الخلفية. غيّر أحدهما لتظهر الكلمات.', 'The words are close to the background colour. Change one so they stand out.'), true);
    if ($('#note').dataset.hold) return; const sm = usesSample(), ours = stillOurs();
    say(sm.length === slots() ? T('المنتج الظاهر للعرض. ضع صورتك من «الصورة».', 'You are seeing a sample product. Add yours under Photo.') : sm.length ? T(`المنتج ${sm[0] + 1} ما زال للعرض. ضع صورتك أو أخفه.`, `Product ${sm[0] + 1} is still a sample. Add yours or hide it.`) : ours.length ? T('ما زال من المثال: ', 'Still from the example: ') + names(ours) + T('. اكتب كلامك في «النص».', '. Write yours under Text.') : '');
  }
  const flash = (t, bad) => { say(t, bad); const n = $('#note'); n.dataset.hold = 1; clearTimeout(flash.t); flash.t = setTimeout(() => { delete n.dataset.hold; warn(); }, 4200); };

  /* ---------- pressing and moving things on the picture ---------- */
  const pct = (b, z) => `left:${b.x / z.w * 100}%;top:${b.y / z.h * 100}%;width:${b.w / z.w * 100}%;height:${b.h / z.h * 100}%`;
  function placeHits(z) {
    const want = boxes.filter(b => b.type === 'photo' || (b.type === 'text' && b.id && design().fields.some(f => f.id === b.id)) || b.type === 'logo').map(b => ({ ...b, key: b.type + b.id }));
    const have = Object.fromEntries([...hits.children].map(e => [e.dataset.key, e])); for (const b of want) {
      let e = have[b.key]; if (!e) {
        e = b.type === 'photo' ? el('div', { class: 'hit hit--p', tabindex: 0, role: 'group', 'data-key': b.key, 'aria-label': T('صورة المنتج. الأسهم للتحريك، و + و − للحجم', 'Product photo. Arrow keys move it, + and − change its size') }, el('span', { class: 'hit__h', 'aria-hidden': 'true' })) : el('button', { type: 'button', class: 'hit hit--t', tabindex: -1, 'aria-hidden': 'true', 'data-key': b.key });
        if (b.type === 'photo') grab(e, b.id); else e.addEventListener('click', () => b.type === 'logo' ? open('photo') : editText(b.id)); hits.append(e);
      } e.box = b; e.style.cssText = pct(b, z); if (b.type === 'photo') { e.classList.toggle('is-on', tab === 'photo' && b.id === slot); e.classList.toggle('is-live', tab === 'photo'); } delete have[b.key];
    } Object.values(have).forEach(e => e.remove());
    // photos under, words over, so both can be pressed
    [...hits.children].sort((a, b) => (a.dataset.key[0] === 'p' ? 0 : 1) - (b.dataset.key[0] === 'p' ? 0 : 1)).forEach((e, i) => { e.style.zIndex = i + 1; });
  }
  function grab(e, i) {
    const pts = new Map(); let from = null; const scale = () => SIZES[S.size].w / frame.clientWidth, start = h => { const p = [...pts.values()]; from = { t: tf(i), p: p.map(q => ({ ...q })), handle: h, r: e.getBoundingClientRect() }; };
    e.addEventListener('click', () => { if (tab !== 'photo') { slot = Math.min(i, slots() - 1); open('photo'); } });
    e.addEventListener('pointerdown', v => { if (v.button || (v.pointerType === 'touch' && tab !== 'photo')) return; const was = slot; slot = Math.min(i, slots() - 1); if (tab !== 'photo') open('photo', false); else if (was !== slot) refresh(); try { e.setPointerCapture(v.pointerId); } catch (x) { /* old browsers */ } pts.set(v.pointerId, { x: v.clientX, y: v.clientY }); start(v.target.classList.contains('hit__h')); e.classList.add('is-drag'); v.preventDefault(); e.focus({ preventScroll: true }); });
    e.addEventListener('pointermove', v => { if (!pts.has(v.pointerId) || !from) return; pts.set(v.pointerId, { x: v.clientX, y: v.clientY }); const p = [...pts.values()], a = from.p, t = from.t, u = e.box.unit, k = scale(), lim = q => Math.max(-.8, Math.min(.8, q));
      if (p.length > 1 && a.length > 1) { const d = q => Math.hypot(q[0].x - q[1].x, q[0].y - q[1].y), g = q => Math.atan2(q[0].y - q[1].y, q[0].x - q[1].x) * 180 / Math.PI; let r = t.rot + g(p) - g(a); r = ((r + 540) % 360) - 180; setTf(i, { s: clampS(t.s * d(p) / Math.max(20, d(a))), rot: Math.abs(r) < 4 ? 0 : Math.round(Math.max(-45, Math.min(45, r))) }, 'drag' + i); }
      else if (from.handle) { const cx = from.r.left + from.r.width / 2, by = from.r.bottom, q = o => Math.hypot(o.x - cx, o.y - by); setTf(i, { s: clampS(t.s * q(p[0]) / Math.max(12, q(a[0]))) }, 'drag' + i); }
      else setTf(i, { dx: lim(t.dx + (p[0].x - a[0].x) * k / u[0]), dy: lim(t.dy + (p[0].y - a[0].y) * k / u[1]) }, 'drag' + i); });
    const end = v => { pts.delete(v.pointerId); if (pts.size) start(false); else { from = null; openRun = null; e.classList.remove('is-drag'); } }; e.addEventListener('pointerup', end); e.addEventListener('pointercancel', end);
    e.addEventListener('wheel', v => { if (!e.matches(':focus')) return; v.preventDefault(); setTf(i, { s: clampS(tf(i).s * (v.deltaY < 0 ? 1.05 : 1 / 1.05)) }, 'wheel' + i); }, { passive: false });
    e.addEventListener('focus', () => { const was = slot; slot = Math.min(i, slots() - 1); if (was !== slot) refresh(); hits.querySelectorAll('.hit--p').forEach(h => h.classList.toggle('is-on', h === e)); });
    e.addEventListener('keydown', v => { const m = v.shiftKey ? .06 : .015, t = tf(i), go = { ArrowLeft: { dx: t.dx - m }, ArrowRight: { dx: t.dx + m }, ArrowUp: { dy: t.dy - m }, ArrowDown: { dy: t.dy + m }, '+': { s: clampS(t.s * 1.05) }, '=': { s: clampS(t.s * 1.05) }, '-': { s: clampS(t.s / 1.05) } }[v.key]; if (!go) return; v.preventDefault(); for (const q of ['dx', 'dy']) if (go[q] !== undefined) go[q] = Math.max(-.8, Math.min(.8, go[q])); setTf(i, go, 'key' + i); });
  }
  const clampS = s => Math.round(Math.max(.3, Math.min(2.4, s)) * 100) / 100;

  /* ---------- tabs ---------- */
  const TABS = ['design', 'photo', 'text', 'colour'];
  function open(name, focus) { tab = name; for (const t of TABS) { const b = $('#t-' + t), on = t === name; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $('#p-' + t).hidden = !on; if (on && focus) b.focus(); } refresh(); }
  TABS.forEach((t, i) => { const b = $('#t-' + t); b.addEventListener('click', () => open(t)); b.addEventListener('keydown', e => { const d = { ArrowLeft: EN ? -1 : 1, ArrowRight: EN ? 1 : -1 }[e.key]; const n = e.key === 'Home' ? 0 : e.key === 'End' ? 3 : d ? (i + d + 4) % 4 : null; if (n !== null) { e.preventDefault(); open(TABS[n], true); } }); });
  function editText(id) { open('text'); const f = $('#f-' + id); if (f) { f.focus({ preventScroll: window.innerWidth >= 1000 }); f.select(); } }

  /* ---------- design panel ---------- */
  $('#kinds').append(...D.kinds.map(([id, name]) => el('button', { type: 'button', 'data-k': id, onclick: () => { kind = id; refresh(); } }, L(name))));
  $('#gal').append(...D.list.map(d => el('li', { 'data-kind': d.kind }, el('button', { type: 'button', 'data-d': d.id, 'aria-label': L(d.name) + '. ' + L(d.hint), onclick: () => pick(d.id) }, el('img', { src: `img/thumbs/${d.id}${EN ? '-en' : ''}.webp`, alt: '', width: 360, height: 450, loading: 'lazy' }), el('b', {}, L(d.name))))));
  function pick(id) { const d = D.byId[id]; slot = 0; set({ design: id, size: S.picked ? S.size : d.size }); flash(L(d.hint)); }
  $$('input[name=size]').forEach(r => r.addEventListener('change', () => set({ size: r.value, picked: true })));

  /* ---------- photo panel ---------- */
  const err = t => { $('#err').textContent = t || ''; };
  async function decode(file) {
    if (!file) return null; if (!/^image\//.test(file.type) && !/\.(jpe?g|png|webp|gif|bmp|avif|heic)$/i.test(file.name || '')) throw new Error(T('هذا الملف ليس صورة. اختر JPG أو PNG أو WebP.', 'That file is not a picture. Choose a JPG, PNG or WebP.'));
    if (file.size > 60e6) throw new Error(T('الصورة أكبر من 60 ميجابايت. صغّرها ثم أعد المحاولة.', 'The photo is over 60 MB. Make it smaller and try again.'));
    let img; try { img = await createImageBitmap(file, { imageOrientation: 'from-image', ...(file.size > 6e6 ? { resizeWidth: 2000, resizeQuality: 'high' } : {}) }); /* a huge photo is shrunk while it is read */ } catch (e) { const u = URL.createObjectURL(file); try { img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; }); } catch (x) { throw new Error(/hei[cf]/i.test(file.type + file.name) ? T('متصفحك لا يفتح صور HEIC. أرسلها لنفسك كصورة JPG أو خذ لقطة شاشة لها.', 'This browser cannot open HEIC photos. Save it as JPG first.') : T('تعذّر فتح الصورة. جرّب نسخة JPG أو PNG منها.', 'The photo could not be opened. Try a JPG or PNG copy.')); } finally { setTimeout(() => URL.revokeObjectURL(u), 4000); } }
    const c = toCanvas(img); if (img.close) img.close(); return c;
  }
  const noTf = (i, all) => Object.fromEntries(Object.entries(S.tf).filter(([k]) => !((all || k.startsWith(S.design + '|')) && k.endsWith('|' + i))));
  const setPhoto = (i, p) => { const photos = S.photos.slice(); photos[i] = p; return photos; };
  const turn = [0, 0, 0];
  async function addPhoto(file, i = slot) {
    const my = ++turn[i]; err(''); try { const c = await decode(file); if (!c || my !== turn[i]) return; const m = measured(c); if (!m) throw new Error(T('الصورة شفافة بالكامل.', 'The picture is completely see-through.')); set({ photos: setPhoto(i, { ...m, orig: c }), tf: noTf(i, true) }); if (tab !== 'photo') open('photo'); flash(m.cut ? T('خلفيتها شفافة، فوضعناها مباشرة.', 'It has a see-through background, so it went straight in.') : T('وصلت الصورة. أزل خلفيتها ليقف المنتج داخل المشهد.', 'Got it. Remove the background and the product will stand in the scene.')); } catch (e) { if (my !== turn[i]) return; open('photo'); err(e.message); }
  }
  $('#file').addEventListener('change', e => { addPhoto(e.target.files[0]); e.target.value = ''; });
  $('#logo').addEventListener('change', async e => { err(''); try { const c = await decode(e.target.files[0]); if (c) { const m = measured(c); if (!m) throw new Error(T('الشعار شفاف بالكامل.', 'The logo is completely see-through.')); { const b = m.box, o = document.createElement('canvas'); o.width = b.w; o.height = b.h; o.getContext('2d').drawImage(c, -b.x, -b.y); set({ logo: { img: o, s: 1 } }); flash(T('ظهر شعارك مكان اسم المتجر.', 'Your logo is in place of the shop name.')); } } } catch (x) { err(x.message); } e.target.value = ''; });
  $('#dellogo').addEventListener('click', () => set({ logo: null })); $('#del').addEventListener('click', () => set({ photos: setPhoto(slot, null) })); $('#reset').addEventListener('click', () => { set({ tf: noTf(slot) }); });
  $('#hide').addEventListener('click', () => { const k = S.design + '|' + slot; set({ off: { ...S.off, [k]: !S.off[k] } }); });
  for (const [id, key] of [['r-s', 's'], ['r-x', 'dx'], ['r-y', 'dy'], ['r-r', 'rot']]) $('#' + id).addEventListener('input', e => setTf(slot, { [key]: +e.target.value }, id));
    async function removeBg(how) {
    const i = slot, p = S.photos[i]; if (!p || busy) return; const me = busy = new AbortController(), b = $('#rm'), lab = b.lastChild, was = lab.textContent, next = $('#add'), wait = t => { lab.textContent = t; if (!next.hidden) next.lastChild.textContent = t; };
    err(''); b.disabled = $('#rm2').disabled = true; b.setAttribute('aria-busy', 'true'); next.disabled = true; $('#stop').hidden = how === 'plain'; wait(T('نزيل الخلفية…', 'Removing the background…')); await new Promise(r => setTimeout(r, 60));
    try {
      const out = how === 'plain' ? await Cutout.plain(p.orig) : await Cutout.smart(p.orig, { signal: me.signal, progress: f => wait(f < 1 ? T('ننزّل الأداة، ', 'Getting the tool, ') + Math.round(f * 100) + '%' : T('نزيل الخلفية…', 'Removing the background…')) });
      if (me.signal.aborted) throw Object.assign(new Error('stopped'), { name: 'AbortError' });
      if (!S.photos[i] || S.photos[i].orig !== p.orig) return; // another photo came in meanwhile: keep the new one
      const m = out.kept > .006 && out.kept < .985 ? measured(out.canvas) : null; if (!m || !m.cut) throw new Error('empty');
      set({ photos: setPhoto(i, { ...m, cut: true, quick: how === 'plain', orig: p.orig }) }); flash(out.kept < .03 ? T('بقي جزء صغير فقط. إن لم يكن هذا منتجك كله فأعد الصورة الأصلية من «الصورة».', 'Only a small part is left. If that is not your whole product, go back to the original under Photo.') : how === 'plain' ? T('أزلنا الخلفية بالطريقة السريعة. إن لم تكن نظيفة فاضغط «أزل خلفية الصورة» في «الصورة».', 'Background removed the quick way. If it is not clean, press Remove the background under Photo.') : T('أزلنا الخلفية. إن نقص شيء من المنتج فأعد الصورة الأصلية من «الصورة».', 'Background removed. If part of the product is missing, go back to the original under Photo.'));
    } catch (e) { if (e.name === 'AbortError') flash(T('أوقفنا العمل، وصورتك كما هي.', 'Stopped. Your photo is as it was.')); else err(e.message === 'empty' ? T('لم نجد المنتج بوضوح. جرّب صورة بخلفية أبسط، أو استعمل تصميم «نافذة».', 'We could not find the product clearly. Try a simpler backdrop, or use the Window design.') : T('لم تعمل الأداة في هذا المتصفح. جرّب الطريقة السريعة، أو صورة PNG بخلفية شفافة.', 'The tool did not run in this browser. Try the quick way, or a PNG with a see-through background.')); }
    finally { busy = null; next.disabled = false; b.disabled = $('#rm2').disabled = false; b.removeAttribute('aria-busy'); $('#stop').hidden = true; lab.textContent = was; warn(); }
  }
  $('#stop').addEventListener('click', () => { if (busy) busy.abort(); });
  $('#rm').addEventListener('click', () => removeBg('smart')); $('#rm2').addEventListener('click', () => removeBg('plain')); $('#orig').addEventListener('click', () => { const p = S.photos[slot]; set({ photos: setPhoto(slot, { ...measured(p.orig), orig: p.orig }) }); });
  // drop anywhere on the picture, or paste
  let depth = 0; const hasFile = e => e.dataTransfer && [...e.dataTransfer.types].includes('Files');
  for (const z of [view, $('#drop')]) { z.addEventListener('dragenter', e => { if (hasFile(e)) { e.preventDefault(); depth++; z.classList.add('is-drop'); } }); z.addEventListener('dragover', e => { if (hasFile(e)) e.preventDefault(); }); z.addEventListener('dragleave', () => { if (--depth <= 0) { depth = 0; z.classList.remove('is-drop'); } }); z.addEventListener('drop', e => { if (!hasFile(e)) return; e.preventDefault(); depth = 0; z.classList.remove('is-drop'); addPhoto(e.dataTransfer.files[0], slot); }); }
  document.addEventListener('dragover', e => { if (hasFile(e)) e.preventDefault(); }); document.addEventListener('drop', e => { if (hasFile(e)) e.preventDefault(); });
  document.addEventListener('paste', e => { const f = e.clipboardData && [...e.clipboardData.files].find(q => /^image\//.test(q.type)); if (f) { e.preventDefault(); addPhoto(f); } });

  /* ---------- text panel ---------- */
  const plainWords = t => String(t).toLowerCase().replace(/[\u064b-\u0652\u0640]/g, '').split(/[^\w\u0600-\u06ff]+/).filter(Boolean).flatMap(w => { const a = w.replace(/^(و|ف)?(بال|كال|لل|ال|ب|ل)(?=.{3})/, ''); return a === w ? [w] : [w, a]; });
  const calls = (t, m) => { const ws = plainWords(t), all = ' ' + plainWords(t).join(' ') + ' '; return m[3].split('|').some(q => q.includes(' ') ? all.includes(' ' + q) : ws.some(w => q.length < 4 ? w === q || w === q + 'ة' || w === q + 's' : w.startsWith(q))); };
  /** The icon the words call for. Not one that a neighbour already has, and a plain tick or star when no word fits. */
  const guess = (t, taken) => { const m = Icons.meta.find(q => q[3] && !taken.includes(q[0]) && calls(t, q)); return m ? m[0] : ['check', 'star', 'sparkle', 'medal'].find(q => !taken.includes(q)); };
  const iconOf = f => S.icons[f.id] || f.icon;
  let builtFor = '';
  function buildText() {
    const d = design(); if (builtFor === d.id) return; builtFor = d.id; $('#flds').replaceChildren(...d.fields.map(f => {
      const long = (f.max || 0) > 60, input = el(long ? 'textarea' : 'input', { id: 'f-' + f.id, maxlength: f.max || 40, dir: 'auto', ...(long ? { rows: 4 } : { type: 'text', autocomplete: 'off' }), placeholder: T('اتركه فارغًا لإخفائه', 'Leave empty to hide it'), oninput: e => { const ch = { text: { ...S.text, [wordKey(S.design, f.id)]: e.target.value } }; if (f.icon && !(S.icons[f.id + '!'])) { const g = guess(e.target.value, d.fields.filter(q => q.icon && q !== f).map(iconOf)); if (g && e.target.value.trim()) ch.icons = { ...S.icons, [f.id]: g }; } set(ch, 'type' + f.id); } });
      const row = el('div', { class: 'fld' + (f.icon ? ' fld--i' : '') }, el('label', { for: 'f-' + f.id }, L(f.label)), input);
      if (f.icon) { const pickr = el('details', { class: 'ico' }, el('summary', { 'aria-label': T('غيّر أيقونة: ', 'Change icon: ') + L(f.label) }), el('div', { class: 'ico__g' }, ...Icons.meta.map(m => el('button', { type: 'button', 'data-ic': m[0], 'aria-label': m[1 + EN], title: m[1 + EN], onclick: () => { set({ icons: { ...S.icons, [f.id]: m[0], [f.id + '!']: 1 } }); pickr.open = false; pickr.firstChild.focus(); } })))); pickr.dataset.f = f.id; $$('button', pickr).forEach(b => { b.innerHTML = `<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="${Icons.art[b.dataset.ic]}"/></svg>`; }); row.append(pickr); }
      return row; }));
  }
  $('#words').addEventListener('click', () => { const text = { ...S.text }, icons = { ...S.icons }; design().fields.forEach(f => { delete text[wordKey(S.design, f.id)]; delete icons[f.id]; delete icons[f.id + '!']; }); set({ text, icons }); });
  const NAMES = { alexandria: ['الإسكندرية', 'Alexandria'], rakkas: ['رقّاص', 'Rakkas'], lalezar: ['لاله زار', 'Lalezar'], marhey: ['مرحي', 'Marhey'], ruqaa: ['رقعة', 'Aref Ruqaa'], kufi: ['ريم كوفي', 'Reem Kufi'], markazi: ['مركزي', 'Markazi'] };
  $('#fonts').append(...Object.entries(FONTS).map(([id, f]) => el('label', {}, el('input', { type: 'radio', name: 'font', value: id, onchange: () => set({ font: id }) }), el('span', { style: `font-family:"${f.css}";font-weight:${f.weight}` }, L(NAMES[id])))));

  /* ---------- colour panel ---------- */
  const ROLES = [['bg', ['الخلفية', 'Background']], ['two', ['اللون الثاني', 'Second colour']], ['three', ['اللون الثالث', 'Third colour']], ['accent', ['الزر والسعر', 'Button and price']], ['ink', ['الكتابة', 'Words']]];
  const swatch = (c, name, on, go) => { const b = el('button', { type: 'button', class: 'pal', 'aria-pressed': on, 'aria-label': name, onclick: go }, ...['bg', 'two', 'three', 'accent'].map(k => el('i', { style: 'background:' + c[k] }))); return b; };
  $('#cols').append(...ROLES.map(([k, n]) => el('label', { class: 'col' }, el('span', {}, L(n)), el('input', { type: 'color', id: 'c-' + k, oninput: e => set({ colours: { ...colours(), [k]: e.target.value } }, 'col' + k) }))));
  function buildColours() {
    const d = design(), cur = colours(), same = c => ROLES.every(([k]) => c[k] === cur[k]);
    $('#pals').replaceChildren(...d.palettes.map((c, i) => swatch(c, T('مجموعة ألوان ', 'Colour set ') + (i + 1), same(c), () => { set({ colours: null, pal: { ...S.pal, [d.id]: i } }); $$('#pals button')[i].focus(); })));
    $('#kits').replaceChildren(...D.kits.map((q, n) => el('div', { class: 'kit' }, el('b', {}, L(q.name)), ...['light', 'dark'].map((m, j) => swatch(q[m], L(q.name) + (j ? T('، غامق', ', dark') : T('، فاتح', ', light')), same(q[m]), () => { set({ colours: { ...q[m] }, font: q.font }); $$('#kits button')[n * 2 + j].focus(); })))));
    ROLES.forEach(([k]) => { const e = $('#c-' + k); if (document.activeElement !== e) e.value = cur[k]; });
  }

  /** The preview takes the biggest box of its own shape that fits, on any screen. */
  function fit() { const z = SIZES[S.size], q = getComputedStyle(view), w = view.clientWidth - parseFloat(q.paddingLeft || 0) - parseFloat(q.paddingRight || 0), h = view.clientHeight - parseFloat(q.paddingTop || 0) - parseFloat(q.paddingBottom || 0); frame.style.aspectRatio = z.w + '/' + z.h; if (!(w > 0 && h > 0)) return; const k = Math.min(w / z.w, h / z.h); frame.style.width = Math.floor(z.w * k) + 'px'; frame.style.height = Math.floor(z.h * k) + 'px'; }
  /* ---------- keep the panels in step with the state ---------- */
  function refresh(hard) {
    const d = design(), n = slots(), z = SIZES[S.size]; if (slot >= n) slot = 0; const p = S.photos[slot], t = tf(slot);
    view.dataset.size = S.size; fit(); $$('input[name=size]').forEach(r => { r.checked = r.value === S.size; }); $('#undo').disabled = !past.length; $('#redo').disabled = !next.length;
    $$('#kinds button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === kind)); $$('#gal li').forEach(li => { li.hidden = kind !== 'all' && li.dataset.kind !== kind; }); $$('#gal button').forEach(b => b.setAttribute('aria-pressed', b.dataset.d === S.design));
    const sl = $('#slots'); sl.hidden = n < 2; if (n > 1) sl.replaceChildren(...Array.from({ length: n }, (_, i) => el('button', { type: 'button', 'aria-pressed': i === slot, onclick: () => { slot = i; refresh(); $$('#slots button')[i].focus(); } }, T('المنتج ', 'Product ') + (i + 1))));
    $('#dropt').textContent = p ? T('غيّر الصورة', 'Change the photo') : T('اختر صورة منتجك', 'Choose your product photo'); $('#cut').hidden = !p; $('#rm').hidden = $('#rmnote').hidden = !!(p && p.cut && !p.quick); $('#rm2').hidden = !!(p && p.cut && measuredCut(p)); $('#orig').hidden = !(p && p.img !== p.orig); $('#del').hidden = !p; $('#hide').hidden = n < 2 || !!p; $('#hide').textContent = isOff(S, slot) ? T('أظهر منتج العرض', 'Show the sample product') : T('أخفِ هذا المنتج من التصميم', 'Hide this product'); $('#dellogo').hidden = !S.logo; $('#logot').textContent = S.logo ? T('غيّر الشعار', 'Change the logo') : T('شعار متجرك', 'Your shop logo');
    $('#r-s').value = t.s; $('#r-x').value = t.dx; $('#r-y').value = t.dy; $('#r-r').value = t.rot;
    buildText(); d.fields.forEach(f => { const e = $('#f-' + f.id); if (e && (hard || document.activeElement !== e)) e.value = value(f); const ic = $(`.ico[data-f="${f.id}"] summary`); if (ic) ic.innerHTML = `<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="${Icons.art[iconOf(f)]}"/></svg>`; });
    $('#words').hidden = !d.fields.some(f => written(f) !== undefined);
    const fo = S.font || d.font; $$('input[name=font]').forEach(r => { r.checked = r.value === fo; }); buildColours(); paint();
  }
  const measuredCut = p => p.img === p.orig; // the visitor's own see-through picture: nothing to remove

  /* ---------- download ---------- */
  async function picture(size, scale, st = S) { const photos = await ready(st, size), z = SIZES[size], c = document.createElement('canvas'); c.width = z.w * scale; c.height = z.h * scale; render(c.getContext('2d'), docOf(st, size, photos), env, scale); const b = await new Promise(ok => c.toBlob(ok, 'image/png')); c.width = c.height = 1; if (!b) throw new Error('blob'); return b; }
  const fileName = (size, k, st = S) => `hindam-${st.design}-${SIZES[size].w * k}x${SIZES[size].h * k}.png`;
  function give(blob, name) { const u = URL.createObjectURL(blob), a = el('a', { href: u, download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
  async function work(btn, fn) { if (btn.disabled) return; btn.disabled = true; btn.setAttribute('aria-busy', 'true'); try { await fn(); } catch (e) { if (e.name !== 'AbortError') flash($('#big').checked ? T('لم يكتمل التنزيل. جرّب بدون الحجم المضاعف.', 'The download did not finish. Try without double size.') : T('لم يكتمل التنزيل. أغلق صفحات أخرى ثم أعد المحاولة.', 'The download did not finish. Close other pages and try again.'), true); } btn.disabled = false; btn.removeAttribute('aria-busy'); }
  const inApp = /Instagram|FBAN|FBAV|Snapchat|musical_ly|TikTok/i.test(navigator.userAgent); // these small browsers often drop a download without a word
  const done = t => { if (inApp) return flash(T('إن لم تجد الصورة في جهازك فافتح الصفحة في متصفح جوالك ثم نزّلها.', 'If the picture is not on your device, open this page in your phone’s own browser and download it there.')); const l = [...(usesSample().length ? [T('صورة المنتج', 'the product photo')] : []), ...stillOurs()]; flash(t + (l.length ? T(' انتبه، ما زال من المثال: ', ' Note, still from the example: ') + names(l) + '.' : '')); };
  const K = () => $('#big').checked ? 2 : 1;
  $('#save').addEventListener('click', e => work(e.currentTarget, async () => { const k = K(), n = fileName(S.size, k); give(await picture(S.size, k), n); done(T('نزلت الصورة.', 'Downloaded.')); }));
  $('#zip').addEventListener('click', e => work(e.currentTarget, async () => { const k = K(), st = S, out = [], lab = e.currentTarget.lastChild, was = lab.textContent; try { for (const s of Object.keys(SIZES)) { const m = T('نجهّز ', 'Preparing ') + `${out.length + 1}/4`; say(m); lab.textContent = m; out.push({ name: fileName(s, k, st), data: new Uint8Array(await (await picture(s, k, st)).arrayBuffer()) }); } give(makeZip(out), `hindam-${st.design}.zip`); done(T('نزل ملف فيه المقاسات الأربعة.', 'Downloaded one file with all four sizes.')); } finally { lab.textContent = was; } }));
  try { const f = new File([new Uint8Array(1)], 'a.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] }) && matchMedia('(pointer:coarse)').matches) { $('#share').hidden = false; if (/iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1)) $('#bar').classList.add('is-ios'); } } catch (e) { /* no sharing here */ }
  let kept = null; // iPhones forget the press while the picture is being made: keep it, and the next press shares it at once
  $('#share').addEventListener('click', e => work(e.currentTarget, async () => { const now = S, k = K(); if (!kept || kept.st !== now || kept.k !== k) kept = { st: now, k, file: new File([await picture(now.size, k, now)], fileName(now.size, k, now), { type: 'image/png' }) }; try { await navigator.share({ files: [kept.file] }); done(T('جاهزة.', 'Done.')); } catch (x) { if (x.name === 'NotAllowedError') flash(T('الصورة جاهزة. اضغط الزر مرة ثانية لحفظها.', 'The picture is ready. Press the button once more to save it.')); else throw x; } }));

  $('#undo').addEventListener('click', undo); $('#redo').addEventListener('click', redo);
  document.addEventListener('keydown', e => { if (!(e.ctrlKey || e.metaKey) || e.altKey) return; const k = e.code === 'KeyZ' || e.code === 'KeyY' ? e.code[3].toLowerCase() : e.key.toLowerCase(); /* an Arabic keyboard reports an Arabic letter */ if (k === 'z' || k === 'y') { e.preventDefault(); (k === 'y' || e.shiftKey ? redo : undo)(); } });
  const useKit = (id, dark) => { const q = D.kits.find(v => v.id === id); if (q) set({ colours: { ...(dark ? q.dark : q.light) }, font: q.font }); };
  $('#trykit').addEventListener('click', () => { useKit('samar'); open('colour'); $('#editor').scrollIntoView({ block: 'start' }); $('#editor').focus({ preventScroll: true }); flash(T('طبّقنا ألوان سَمَر وخطّه على تصميمك.', 'Samar’s colours and font are on your design.')); });
  // an address can open the studio on a design, a size and a theme: ?theme=samar-dark&design=ramadan&size=st
  const ask = k => (new RegExp('[?&#]' + k + '=([a-z-]+)').exec(location.search + location.hash) || [])[1], go = { d: ask('design'), s: ask('size'), t: ask('theme') };
  if (go.d && D.byId[go.d]) set({ design: go.d, size: D.byId[go.d].size }); if (go.s && SIZES[go.s]) set({ size: go.s, picked: true }); if (go.t) useKit(go.t.replace('-dark', ''), go.t.endsWith('-dark')); past.length = 0; if ((go.d || go.s || go.t) && window.history.replaceState) window.history.replaceState(null, '', location.pathname); // a reload keeps the person's own choices
  $$('a[data-lang]').forEach(a => a.addEventListener('click', e => { if ((S.photos.some(Boolean) || S.logo) && !window.confirm(T('صورك لا تنتقل إلى الصفحة الإنجليزية. هل تكمل؟', 'Your photos will not move to the Arabic page. Go on?'))) e.preventDefault(); }));
  if (window.ResizeObserver) { let w = 0; new ResizeObserver(() => { fit(); if (Math.abs(frame.clientWidth - w) > 8) { w = frame.clientWidth; paint(); } }).observe(view); }
  $('#add').addEventListener('click', e => { if (e.currentTarget.dataset.step === 'cut') { slot = +e.currentTarget.dataset.slot; open('photo'); removeBg(Cutout.evenBackdrop(S.photos[slot].orig) ? 'plain' : 'smart'); } else { slot = usesSample()[0] || 0; $('#file').click(); } });
  // on phones, undo sits in the bar at the bottom, beside download
  const phone = window.matchMedia('(max-width:820px)'), place = () => { const u = $('.ed__undo'); phone.matches ? $('#bar').prepend(u) : $('.ed__bar').append(u); }; place(); if (phone.addEventListener) phone.addEventListener('change', place);
  document.addEventListener('pointerdown', e => $$('.ico[open]').forEach(d => { if (!d.contains(e.target)) d.open = false; })); document.addEventListener('keydown', e => { if (e.key === 'Escape') $$('.ico[open]').forEach(d => { d.open = false; d.firstChild.focus(); }); });
  try { if (sessionStorage.getItem(KEY + '-photo')) { sessionStorage.removeItem(KEY + '-photo'); setTimeout(() => flash(T('كلامك وألوانك محفوظة. أضف صورتك من جديد، فالصور لا تُحفظ.', 'Your words and colours are here. Add your photo again: photos are not kept.')), 300); } } catch (e) { /* private mode */ }
  window.HindamStudio = { get state() { return S; }, set, addPhoto, removeBg, undo, redo, picture, open, pick, idle: () => !queued && !view.classList.contains('is-busy') };
  refresh();
})();
