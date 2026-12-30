/* Background removal, on the visitor's own device.
   smart(): U-2-Net-p (Apache-2.0) run by ONNX Runtime Web (MIT). Both files come from this site's vendor folder; the photo goes nowhere.
   plain(): instant, for photos on one plain colour. Flood from the edges (from our own store-services project). */
(function (root) {
  'use strict';
  const N = 320, FILES = [['u2netp.onnx', 4574861], ['ort-wasm-simd-threaded.wasm', 14848852]], IN_WORKER = typeof document === 'undefined';
  let session = null, files = null, worker = null;
  const base = () => new URL('vendor/', IN_WORKER ? root.location.href.replace(/js\/[^/]*$/, '') : document.baseURI).href;
  const loadScript = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('load ' + src)); document.head.append(s); });
  /** The tool's two files, from this site's own vendor folder, with progress. The browser keeps them for next time. */
  async function getFiles(o) {
    if (files) return files; const total = FILES.reduce((n, f) => n + f[1], 0), parts = [], tell = () => o.progress && o.progress(Math.min(.99, parts.reduce((n, q) => n + q, 0) / total));
    const one = async ([name, size], i) => {
      parts[i] = 0; const r = await fetch(base() + name, { signal: o.signal }); if (!r.ok) throw new Error('load ' + name); if (!r.body || !r.body.getReader) { const b = await r.arrayBuffer(); parts[i] = size; tell(); return b; }
      const rd = r.body.getReader(), got = []; let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; got.push(value); n += value.length; parts[i] = n; tell(); }
      const out = new Uint8Array(n); n = 0; for (const g of got) { out.set(g, n); n += g.length; } return out.buffer;
    };
    return files = await Promise.all(FILES.map(one));
  }
  async function getSession(f) {
    if (session) return session;
    if (!root.ort) IN_WORKER ? root.importScripts(base() + 'ort.wasm.min.js') : await loadScript(base() + 'ort.wasm.min.js');
    const w = root.ort.env.wasm; w.wasmPaths = base(); w.numThreads = 1; if (f && f[1]) w.wasmBinary = f[1];
    session = await root.ort.InferenceSession.create(f && f[0] ? new Uint8Array(f[0]) : base() + 'u2netp.onnx', { executionProviders: ['wasm'] });
    return session;
  }
  /** Small picture in, the photo at mask size in; the same photo with clean see-through edges out. */
  async function think(f, small, px, w, h) {
    const s = await getSession(f), input = new root.ort.Tensor('float32', toTensor(small), [1, 3, N, N]), out = await s.run({ [s.inputNames[0]]: input });
    return refine(px, w, h, out[s.outputNames[0]].data);
  }
  /** Runs think() away from the page, so nothing freezes. Any trouble there, and the page does it itself. */
  function thinkAway(f, small, px, w, h, signal) {
    return new Promise((ok, no) => {
      const fresh = !worker, end = () => { clearTimeout(t); if (signal) signal.removeEventListener('abort', stop); }, drop = e => { end(); if (worker) worker.terminate(); worker = null; no(e); }, t = setTimeout(() => drop(new Error('slow')), 90000), stop = () => drop(Object.assign(new Error('stopped'), { name: 'AbortError' }));
      try { worker = worker || new root.Worker(new URL('js/cutout.js', document.baseURI).href); } catch (e) { return drop(e); }
      if (signal) signal.addEventListener('abort', stop); worker.onerror = () => drop(new Error('worker')); worker.onmessage = e => { if (e.data.error) return drop(new Error(e.data.error)); end(); ok(e.data); };
      worker.postMessage({ files: fresh ? f : null, small, px, w, h });
    });
  }
  if (IN_WORKER && root.importScripts) root.onmessage = async e => { const d = e.data; try { const r = await think(d.files, d.small, d.px, d.w, d.h); root.postMessage(r, [r.px.buffer]); } catch (x) { root.postMessage({ error: String(x && x.message || x) }); } };
  /** RGBA bytes of a 320 x 320 picture to the numbers the model reads. */
  function toTensor(px) {
    const n = N * N, out = new Float32Array(3 * n), mean = [0.485, 0.456, 0.406], std = [0.229, 0.224, 0.225]; let max = 1;
    for (let i = 0; i < n * 4; i++) if (i % 4 !== 3 && px[i] > max) max = px[i];
    for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) out[c * n + i] = (px[i * 4 + c] / max - mean[c]) / std[c];
    return out;
  }
  const boxBlur = (src, w, h, r) => { // mean over a square window, by running sums
    const t = new Float32Array(src.length), o = new Float32Array(src.length);
    for (let y = 0; y < h; y++) { let s = 0, c = 0, i = y * w; for (let x = -r; x < w; x++) { if (x + r < w) { s += src[i + x + r]; c++; } if (x - r - 1 >= 0) { s -= src[i + x - r - 1]; c--; } if (x >= 0) t[i + x] = s / c; } }
    for (let x = 0; x < w; x++) { let s = 0, c = 0; for (let y = -r; y < h; y++) { if (y + r < h) { s += t[(y + r) * w + x]; c++; } if (y - r - 1 >= 0) { s -= t[(y - r - 1) * w + x]; c--; } if (y >= 0) o[y * w + x] = s / c; } }
    return o;
  };
  /** Turn the model's small soft mask into clean alpha that follows the photo's own edges (guided filter). */
  function refine(px, w, h, mask) {
    let lo = Infinity, hi = -Infinity; for (const v of mask) { if (v < lo) lo = v; if (v > hi) hi = v; } const span = hi - lo || 1, n = w * h, p = new Float32Array(n), g = new Float32Array(n);
    for (let y = 0; y < h; y++) { const fy = Math.min(N - 1.001, Math.max(0, (y + .5) * N / h - .5)), y0 = fy | 0, b = fy - y0; for (let x = 0; x < w; x++) { const fx = Math.min(N - 1.001, Math.max(0, (x + .5) * N / w - .5)), x0 = fx | 0, a = fx - x0, i = y0 * N + x0; p[y * w + x] = ((mask[i] * (1 - a) + mask[i + 1] * a) * (1 - b) + (mask[i + N] * (1 - a) + mask[i + N + 1] * a) * b - lo) / span; const q = (y * w + x) * 4; g[y * w + x] = (px[q] * .299 + px[q + 1] * .587 + px[q + 2] * .114) / 255; } }
    const r = Math.max(3, Math.round(Math.max(w, h) / N * 2.2)), eps = 4e-4, mul = (a, b) => { const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = a[i] * b[i]; return o; };
    const mg = boxBlur(g, w, h, r), mp = boxBlur(p, w, h, r), gg = boxBlur(mul(g, g), w, h, r), gp = boxBlur(mul(g, p), w, h, r), A = new Float32Array(n), B = new Float32Array(n);
    for (let i = 0; i < n; i++) { A[i] = (gp[i] - mg[i] * mp[i]) / (gg[i] - mg[i] * mg[i] + eps); B[i] = mp[i] - A[i] * mg[i]; }
    const ma = boxBlur(A, w, h, r), mb = boxBlur(B, w, h, r), out = new Uint8ClampedArray(px); let kept = 0;
    for (let i = 0; i < n; i++) { let v = Math.min(1, Math.max(0, (ma[i] * g[i] + mb[i] - .32) / .36)); v = v * v * (3 - 2 * v); out[i * 4 + 3] = px[i * 4 + 3] * v; if (v > .5) kept++; }
    return { px: out, kept: kept / n };
  }
  /** canvas in, canvas out. Works at up to `side` pixels for the mask, then applies it to the full picture. o: {signal, progress} */
  async function smart(canvas, o = {}, side = 1100) {
    const small = root.Engine.newCanvas(N, N), x = small.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.fillStyle = '#fff'; x.fillRect(0, 0, N, N); x.drawImage(canvas, 0, 0, N, N); const sp = x.getImageData(0, 0, N, N).data;
    const f = root.ort ? null : await getFiles(o); if (o.progress) o.progress(1);
    return apply(canvas, side, async (px, w, h) => {
      if (f && root.Worker) try { return await thinkAway(f, sp, px, w, h, o.signal); } catch (e) { if (e.name === 'AbortError' || e.message === 'slow') throw e; }
      return think(f, sp, px, w, h);
    });
  }
  async function apply(canvas, side, fn) {
    const k = Math.min(1, side / Math.max(canvas.width, canvas.height)), w = Math.max(1, Math.round(canvas.width * k)), h = Math.max(1, Math.round(canvas.height * k));
    const c = root.Engine.newCanvas(w, h), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(canvas, 0, 0, w, h); const d = x.getImageData(0, 0, w, h), r = await fn(d.data, w, h);
    d.data.set(r.px); x.putImageData(d, 0, 0); if (k === 1) return { canvas: c, kept: r.kept };
    const o = root.Engine.newCanvas(canvas.width, canvas.height), y = o.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(c, 0, 0, o.width, o.height); y.globalCompositeOperation = 'source-in'; y.drawImage(canvas, 0, 0); return { canvas: o, kept: r.kept };
  }
  /** How even the photo's border is: true when it is one plain colour. */
  function isPlain(px, w, h) {
    const v = [], take = (x, y) => { const i = (y * w + x) * 4; v.push([px[i], px[i + 1], px[i + 2]]); }; const st = Math.max(1, (Math.max(w, h) / 80) | 0);
    for (let x = 0; x < w; x += st) { take(x, 1); take(x, h - 2); } for (let y = 0; y < h; y += st) { take(1, y); take(w - 2, y); }
    const m = [0, 1, 2].map(c => v.map(q => q[c]).sort((a, b) => a - b)[v.length >> 1]); return v.filter(q => Math.hypot(q[0] - m[0], q[1] - m[1], q[2] - m[2]) < 26).length / v.length > .93;
  }
  /** Flood from the edges over pixels close to the border colour, then soften the rim by a pixel or two. */
  function flood(px, w, h, tol) {
    const t = Math.max(4, tol) ** 2 * 3, n = w * h, seen = new Uint8Array(n), stack = new Int32Array(n); let sp = 0, r = 0, g = 0, b = 0, c = 0; const patch = Math.max(2, Math.round(Math.min(w, h) * .03));
    for (const [ox, oy] of [[0, 0], [w - patch, 0], [0, h - patch], [w - patch, h - patch]]) for (let y = oy; y < oy + patch; y++) for (let x = ox; x < ox + patch; x++) { const i = (y * w + x) * 4; r += px[i]; g += px[i + 1]; b += px[i + 2]; c++; } r /= c; g /= c; b /= c;
    const near = (i, pr, pg, pb) => { const q = i * 4, d = (px[q] - r) ** 2 + (px[q + 1] - g) ** 2 + (px[q + 2] - b) ** 2; if (d > t * 4) return false; return d <= t || (px[q] - pr) ** 2 + (px[q + 1] - pg) ** 2 + (px[q + 2] - pb) ** 2 <= t * .02; }, push = i => { if (!seen[i]) { seen[i] = 1; stack[sp++] = i; } };
    for (let x = 0; x < w; x++) for (const i of [x, (h - 1) * w + x]) if (near(i, r, g, b)) push(i); for (let y = 0; y < h; y++) for (const i of [y * w, y * w + w - 1]) if (near(i, r, g, b)) push(i);
    while (sp) { const i = stack[--sp], x = i % w, q = i * 4, a = px[q], d = px[q + 1], e = px[q + 2]; if (x > 0 && !seen[i - 1] && near(i - 1, a, d, e)) push(i - 1); if (x < w - 1 && !seen[i + 1] && near(i + 1, a, d, e)) push(i + 1); if (i >= w && !seen[i - w] && near(i - w, a, d, e)) push(i - w); if (i < n - w && !seen[i + w] && near(i + w, a, d, e)) push(i + w); }
    const m = new Float32Array(n); let kept = 0; for (let i = 0; i < n; i++) { m[i] = seen[i] ? 0 : 1; kept += m[i]; }
    const soft = boxBlur(m, w, h, 2), out = new Uint8ClampedArray(px); for (let i = 0; i < n; i++) out[i * 4 + 3] = px[i * 4 + 3] * (m[i] ? Math.min(1, Math.max(0, (soft[i] - .5) * 2.2)) : 0); return { px: out, kept: kept / n };
  }
  /** The usual tolerance takes soft shadows away too. A pale product on a pale backdrop would go with them, so when a tight one keeps far more, that one wins. */
  const plain = (canvas, tol = 24) => apply(canvas, 1100, (px, w, h) => { const a = flood(px, w, h, tol), b = flood(px, w, h, 7); return b.kept > a.kept * 1.6 && b.kept < .97 ? b : a; });
  const evenBackdrop = canvas => { const k = Math.min(1, 240 / Math.max(canvas.width, canvas.height)), c = root.Engine.newCanvas(Math.max(4, Math.round(canvas.width * k)), Math.max(4, Math.round(canvas.height * k))), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(canvas, 0, 0, c.width, c.height); return isPlain(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height); };
  root.Cutout = { smart, plain, isPlain, evenBackdrop, flood, refine, toTensor, N };
})(typeof self !== 'undefined' ? self : globalThis);
