/* Hindam Studio, drawing engine. Pure canvas work: no page elements, no network, no upload.
   A design is a function that lays out one picture with the toolkit made here (see designs.js). */
(function (root) {
  'use strict';
  const SIZES = {
    sq: { w: 1080, h: 1080 }, pt: { w: 1080, h: 1350 }, st: { w: 1080, h: 1920 }, wd: { w: 1920, h: 800 }
  };
  const FONTS = {
    alexandria: { css: 'Alexandria', weight: 700, k: 1, lh: 1.32 },
    rakkas: { css: 'Rakkas', weight: 400, k: 1.2, lh: 1.16 },
    lalezar: { css: 'Lalezar', weight: 400, k: 1.16, lh: 1.2 },
    marhey: { css: 'Marhey', weight: 700, k: 0.94, lh: 1.4 },
    ruqaa: { css: 'Aref Ruqaa', weight: 700, k: 1.14, lh: 1.34 },
    kufi: { css: 'Reem Kufi', weight: 700, k: 1.06, lh: 1.36 },
    markazi: { css: 'Markazi Text', weight: 700, k: 1.36, lh: 1.08 }
  };
  const BODY = 'Alexandria';
  let makeCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  /* ---------- colour ---------- */
  const rgb = h => { h = String(h).replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) || 0); };
  const hex = c => '#' + c.map(v => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };
  const rgba = (h, a) => 'rgba(' + rgb(h).join(',') + ',' + a + ')';
  const lum = h => { const c = rgb(h).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  /** The readable one of a dark and a light ink on this colour. */
  const inkOn = (bg, dark = '#1b1420', light = '#ffffff') => contrast(bg, dark) >= contrast(bg, light) ? dark : light;

  /* ---------- 3D scenes in any colours ----------
     Each scene is a light picture (white clay), a map of three colour regions, and sometimes props that keep their own colour. */
  const K = 0.84;
  function luts(cols) {
    return cols.map(h => rgb(h).map(v => {
      const c = Math.max(v / 255, 0.02), t = new Uint8ClampedArray(256);
      for (let i = 0; i < 256; i++) { const s = i / 255 / K, d = Math.max(0, 1 - s); t[i] = 255 * Math.min(1, Math.pow(c, 1 + 0.55 * d) * (s < 1 ? Math.pow(s, 0.8) : s)); }
      return t;
    }));
  }
  /** light and map are RGBA byte arrays of the same size; writes the coloured picture into light. */
  function colourise(light, map, cols) {
    const L = luts(cols), n = light.length;
    for (let i = 0; i < n; i += 4) {
      const a = map[i], b = map[i + 1], c = map[i + 2], s = a + b + c || 1;
      for (let k = 0; k < 3; k++) { const v = light[i + k]; light[i + k] = (a * L[0][k][v] + b * L[1][k][v] + c * L[2][k][v]) / s; }
      light[i + 3] = 255;
    }
    return light;
  }
  const cache = new Map();
  function sceneCanvas(img, cols, key) {
    const id = key + '|' + cols.join(); if (cache.has(id)) return cache.get(id);
    const w = img.light.width, h = img.light.height, c = makeCanvas(w, h), x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(img.map, 0, 0, w, h); const m = x.getImageData(0, 0, w, h); x.drawImage(img.light, 0, 0, w, h); const l = x.getImageData(0, 0, w, h);
    colourise(l.data, m.data, cols); x.putImageData(l, 0, 0); if (img.props) x.drawImage(img.props, 0, 0, w, h);
    if (cache.size > 3) { const old = cache.keys().next().value, o = cache.get(old); cache.delete(old); o.width = o.height = 1; } // iPhones free the memory only this way
    cache.set(id, c); return c;
  }

  /* ---------- text ---------- */
  let probe = null;
  const isAr = s => /[\u0590-\u08ff]/.test(s);
  function wrap(ctx, text, width) {
    const out = [];
    for (const para of String(text).split('\n')) {
      let line = '';
      for (const word of para.replace(/(\d) (مل|جم|كجم|كغ|سم|ر\.س|ريال|ml|g|kg|cm)(?![\w\u0600-\u06ff])/g, '$1\u00a0$2').split(/[ \t]+/).filter(Boolean)) {
        const t = line ? line + ' ' + word : word;
        if (line && ctx.measureText(t).width > width) { out.push(line); line = word; } else line = t;
      }
      out.push(line);
    }
    return out;
  }
  /** Biggest size that fits the box in at most `lines` lines. Always returns something that stays inside. */
  function fitText(ctx, text, o) {
    let size = o.size; const min = o.min || Math.max(20, o.size * 0.36);
    for (;;) {
      ctx.font = o.weight + ' ' + size + 'px ' + o.family;
      const rows = wrap(ctx, text, o.w), wide = Math.max(...rows.map(r => ctx.measureText(r).width)), lh = size * o.lh;
      if (rows.length <= o.lines && wide <= o.w && (!o.h || rows.length * lh <= o.h + lh * 0.12)) return { rows, size, lh, wide };
      if (size <= min) {
        const cut = rows.slice(0, o.lines); if (rows.length > o.lines) cut[o.lines - 1] += '…';
        return { rows: cut, size, lh, wide: Math.min(o.w, wide), clipped: rows.length > o.lines };
      }
      size = Math.max(min, size - Math.max(1, size * 0.04));
    }
  }

  function roundRect(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }

  /**
   * Draw one picture.
   * doc: {design, size, dir:'rtl'|'ltr', lang:0|1, font, colours:{bg,two,three,accent,ink}, text:{}, icons:{}, photos:[{img,cut,box,s,dx,dy,rot}], logo}
   * env: {scenes:{'niche_st':{light,map,props}}, icons:{leaf:'path…'}}
   * Returns the boxes a person can press: photos, texts, logo.
   */
  function render(ctx, doc, env, scale = 1) {
    const D = root.Designs.byId[doc.design], S = SIZES[doc.size], W = S.w, H = S.h, rtl = doc.dir === 'rtl', c = doc.colours, boxes = [];
    ctx.setTransform(scale, 0, 0, scale, 0, 0); ctx.clearRect(0, 0, W, H); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    const F = FONTS[doc.font] || FONTS.alexandria;
    const shadow = (col, blur, x = 0, y = 0) => { ctx.shadowColor = col; ctx.shadowBlur = blur * scale; ctx.shadowOffsetX = x * scale; ctx.shadowOffsetY = y * scale; };
    const k = {
      ctx, W, H, fmt: doc.size, rtl, c, doc, mix, rgba, inkOn, contrast, lang: doc.lang, shadow,
      noShadow() { ctx.shadowColor = 'transparent'; ctx.shadowBlur = ctx.shadowOffsetX = ctx.shadowOffsetY = 0; },
      /** Mirror an x (and width) for left-to-right pictures. Layouts are written right to left. */
      mx: (x, w = 0) => rtl ? x : W - x - w,
      fill(col) { ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); },
      rr(x, y, w, h, r, col) { roundRect(ctx, x, y, w, h, r); if (col) { ctx.fillStyle = col; ctx.fill(); } },
      circle(x, y, r, col) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = col; ctx.fill(); },
      icon(name, x, y, size, col) { const p = env.icons[name]; if (!p) return; ctx.save(); ctx.translate(x, y); ctx.scale(size / 256, size / 256); ctx.fillStyle = col; ctx.fill(new Path2D(p)); ctx.restore(); },
      val(id) { const t = doc.text[id]; if (t !== undefined && t !== null) return t; const f = D.fields.find(q => q.id === id); return f ? f.text[doc.lang] : ''; },
      /** Scene with the podium top at py. Returns the podium: x, y and pixels for one scene unit. */
      scene(name, py, zoom = 1, mirror = false) {
        const wide = doc.size === 'wd', key = name + (wide ? '_wd' : '_st'), img = env.scenes[key], P = root.Designs.scenes[name][wide ? 'wd' : 'st'];
        const flip = wide && !rtl, z = wide ? 1 : zoom, sh = 1920 * z, side = (W - 1080 * z) / 2, top = wide ? 0 : Math.min(0, Math.max(H - sh, py - P.y * sh));
        if (img) {
          const cv = sceneCanvas(img, [c.bg, c.two, c.three], key); ctx.save();
          if (flip) { ctx.translate(W, 0); ctx.scale(-1, 1); }
          if (wide) ctx.drawImage(cv, 0, 0, 1920, 800); else {
            if (z < 1 && !mirror) { ctx.drawImage(cv, 1, 0, 2, cv.height, 0, top, side + 2, sh); ctx.drawImage(cv, cv.width - 3, 0, 2, cv.height, W - side - 2, top, side + 2, sh); } // a smaller scene: wall and floor run on to the edges
            ctx.drawImage(cv, side, top, 1080 * z, sh);
            if (z < 1 && mirror) for (const r of [0, 1]) { const e = side + 3, sw = cv.width * e / (1080 * z), o = cv.width * 3 / (1080 * z); ctx.save(); ctx.translate(r ? W - side : side, 0); ctx.scale(-1, 1); ctx.drawImage(cv, r ? cv.width - sw - o : o, 0, sw, cv.height, r ? -side : -3, top, e, sh); ctx.restore(); } // or: they are reflected, so soft shadows close by themselves
          } ctx.restore();
        } else k.fill(c.bg);
        return { x: wide ? (flip ? W - P.x * W : P.x * W) : W / 2, y: wide ? P.y * H : P.y * sh + top, u: P.u * (wide ? 800 : sh) };
      },
      /** Run a layout without leaving marks, to learn its height. */
      measure(fn) { const n = boxes.length, was = k.dry; k.dry = true; ctx.save(); ctx.globalAlpha = 0; const h = fn(); ctx.restore(); boxes.length = n; k.dry = was; return h; },
      /** How well each ink reads on what is already drawn here: the contrast that nearly nine tenths of the area reach. */
      reads(x, y, w, h, inks) {
        const X = Math.max(0, x), Y = Math.max(0, y), w1 = Math.min(W, x + w) - X, h1 = Math.min(H, y + h) - Y; if (w1 < 2 || h1 < 2) return inks.map(() => 21);
        probe = probe || makeCanvas(48, 16); const g = probe.getContext('2d', { willReadFrequently: true }); g.drawImage(ctx.canvas, X * scale, Y * scale, w1 * scale, h1 * scale, 0, 0, 48, 16);
        const d = g.getImageData(0, 0, 48, 16).data, ls = []; for (let i = 0; i < d.length; i += 4) ls.push(lum(hex([d[i], d[i + 1], d[i + 2]])));
        const srt = [...ls].sort((a, b) => a - b); k.busy = (srt[ls.length * .92 | 0] + .05) / (srt[ls.length * .08 | 0] + .05); return inks.map(q => { const l = lum(q), v = ls.map(b => (Math.max(b, l) + .05) / (Math.min(b, l) + .05)).sort((a, b) => a - b); return v[v.length * .12 | 0]; });
      },
      /** Text that shrinks and wraps to stay in its box. x is the box's left edge. */
      text(id, o) {
        const str = o.str !== undefined ? o.str : k.val(id); const body = o.body, f = body ? { css: BODY, weight: o.weight || 500, k: 1, lh: 1.5 } : F;
        const al = o.align || 'start', size = o.size * f.k, ar = isAr(str);
        if (!String(str).trim()) { if (id) boxes.push({ type: 'text', id, x: o.x, y: o.y, w: o.w, h: size, empty: true }); return { h: 0, w: 0, y: o.y, bottom: o.y }; }
        ctx.save(); ctx.direction = ar ? 'rtl' : 'ltr';
        const t = fitText(ctx, str, { size, min: o.min, w: o.w, h: o.h, lines: o.lines || 2, weight: o.weight || f.weight, family: '"' + f.css + '", "' + BODY + '", sans-serif', lh: o.lh || f.lh });
        const total = t.rows.length * t.lh, y = o.v === 'middle' ? o.y - total / 2 : o.v === 'bottom' ? o.y - total : o.y;
        const right = al === 'center' ? null : (al === 'start') === rtl, x = al === 'center' ? o.x + o.w / 2 : right ? o.x + o.w : o.x;
        let col = o.color || c.ink, weak = false; const left = al === 'center' ? o.x + (o.w - t.wide) / 2 : right ? o.x + o.w - t.wide : o.x;
        if (id && !k.dry) { // words stay readable on any colours: another ink first, and where the picture is too busy, a soft plate behind them
          const need = t.size >= 44 ? 3 : 3.8, cand = [col, c.ink, c.accent, '#1b1420', '#ffffff'], sc = k.reads(left - 6, y, t.wide + 12, total, cand);
          const plate = (pl, al) => { const a = t.size * (o.plate ? .4 : .32), e = o.plate ? t.size * .06 : 0; k.rr(left - a, y + t.lh * .04 - e, t.wide + 2 * a, total - t.lh * .08 + 2 * e, Math.min(48, t.size * .5), rgba(pl, al)); };
          const under = [c.bg, c.two].find(q => contrast(col, q) >= 4.5) || inkOn(col);
          if (o.plate) { if (contrast(col, o.plate) < 4.5) col = inkOn(o.plate); plate(o.plate, .94); } else if (body && !doc.own && k.busy > 1.7 && sc[0] >= need) plate(under, .82); // small words that cross an edge get a soft label
          else if (sc[0] < need) {
            if (doc.own) weak = sc[0] < 2.2; else {
              const best = sc.indexOf(Math.max(...sc)); if (sc[best] >= need) col = cand[sc.findIndex(q => q >= need)]; else {
                plate(under, .9);
              }
            }
          }
        }
        ctx.textAlign = al === 'center' ? 'center' : right ? 'right' : 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = col;
        if (o.shadow) shadow(o.shadow, o.blur || 24, 0, 4);
        t.rows.forEach((r, i) => ctx.fillText(r, x, y + i * t.lh + t.lh * 0.5 + t.size * 0.33, o.w)); ctx.restore();
        const bx = al === 'center' ? o.x + (o.w - t.wide) / 2 : right ? o.x + o.w - t.wide : o.x;
        const box = { type: 'text', id, x: bx, y, w: t.wide, h: total, clipped: !!t.clipped, size: t.size, weak }; if (id) boxes.push(box);
        return { h: total, w: t.wide, x: bx, y, bottom: y + total, size: t.size };
      },
      /** Pill: a rounded label that hugs its text. at = 'start' | 'center' | 'end' of the x..x+w room. */
      pill(id, o) {
        const str = o.str !== undefined ? o.str : k.val(id); if (!String(str).trim()) return { h: 0, w: 0, bottom: o.y };
        const size = o.size, col = o.fill || c.accent, ink = o.color || inkOn(col), pad = o.pad || size * 0.85, h = o.h || size * 2.1, room = o.w - pad * 2;
        ctx.save(); ctx.direction = isAr(str) ? 'rtl' : 'ltr'; const t = fitText(ctx, str, { size, min: size * 0.5, w: room, lines: 1, weight: o.weight || 700, family: '"' + BODY + '", sans-serif', lh: 1.4 }); ctx.restore();
        const w = t.wide + pad * 2, at = o.at || 'start', x = at === 'center' ? o.x + (o.w - w) / 2 : (at === 'start') === rtl ? o.x + o.w - w : o.x;
        ctx.save(); if (o.drop) shadow(rgba('#000000', 0.18), 24, 0, 10); k.rr(x, o.y, w, h, o.r || h / 2, col); ctx.restore();
        if (o.line) { ctx.save(); ctx.lineWidth = 3; ctx.strokeStyle = o.line; k.rr(x, o.y, w, h, h / 2); ctx.stroke(); ctx.restore(); }
        k.text(null, { str, x: x + pad, y: o.y + h / 2, w: w - pad * 2 + 2, size: t.size, body: true, weight: o.weight || 700, lines: 1, align: 'center', v: 'middle', color: ink, min: t.size * 0.9 });
        if (id) boxes.push({ type: 'text', id, x, y: o.y, w, h });
        return { x, y: o.y, w, h, bottom: o.y + h };
      },
      /** Shop name or logo. */
      brand(o) {
        const lg = doc.logo && doc.logo.img;
        if (lg) {
          const q = Math.min(o.w / lg.width, o.h * 1.5 / lg.height) * (doc.logo.s || 1), w = lg.width * q, h = lg.height * q, x = o.align === 'center' ? o.x + (o.w - w) / 2 : rtl === (o.align !== 'end') ? o.x + o.w - w : o.x, y = o.y + (o.h - h) / 2;
          ctx.drawImage(lg, x, y, w, h); boxes.push({ type: 'logo', id: 'logo', x, y, w, h }); return;
        }
        k.text('brand', { x: o.x, y: o.y + o.h / 2, w: o.w, size: o.size || 34, body: true, weight: 700, lines: 1, align: o.align || 'start', v: 'middle', color: o.color || c.ink });
      },
      /**
       * The product. Stands on (x, base) and fits in w by h. Cut-out pictures stand with a contact shadow;
       * pictures with their own background become a rounded print. o.fill: cover the whole box instead (rounded window).
       */
      photo(i, o) {
        const p = doc.photos[i]; if (!p || !p.img) return;
        const src = p.box || { x: 0, y: 0, w: p.img.width, h: p.img.height }, s = p.s || 1, rot = (p.rot || 0) * Math.PI / 180;
        if (o.fill) {
          const q = Math.max(o.w / src.w, o.h / src.h) * s, w = src.w * q, h = src.h * q;
          ctx.save(); if (o.path) o.path(); else roundRect(ctx, o.x, o.y, o.w, o.h, o.r || 48);
          if (o.back) { ctx.fillStyle = o.back; ctx.fill(); } ctx.clip();
          ctx.translate(o.x + o.w / 2 + (p.dx || 0) * o.w, o.y + o.h / 2 + (p.dy || 0) * o.h); ctx.rotate(rot);
          if (p.cut) { const z = Math.min(o.w * 0.8 / src.w, o.h * 0.8 / src.h) * s; ctx.drawImage(p.img, src.x, src.y, src.w, src.h, -src.w * z / 2, -src.h * z / 2, src.w * z, src.h * z); }
          else ctx.drawImage(p.img, src.x, src.y, src.w, src.h, -w / 2, -h / 2, w, h);
          ctx.restore(); boxes.push({ type: 'photo', id: i, x: o.x, y: o.y, w: o.w, h: o.h, unit: [o.w, o.h], fill: true }); return;
        }
        let q = Math.min(o.w / src.w, o.h / src.h); if (!p.cut) q *= 0.94; q *= s;
        const w = src.w * q, h = src.h * q, bx = o.x + (p.dx || 0) * o.w, by = o.base + (p.dy || 0) * o.h, tint = o.shade || mix(mix(c.bg, c.two, 0.5), '#140810', 0.72);
        ctx.save(); ctx.translate(bx, by);
        if (o.shadow !== false && p.cut && !rot) {
          const e = (rx, ry, y, a) => { ctx.save(); ctx.translate(w * 0.03, y); ctx.scale(rx, ry); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, rgba(tint, a)); g.addColorStop(0.55, rgba(tint, a * 0.5)); g.addColorStop(1, rgba(tint, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, 7); ctx.fill(); ctx.restore(); };
          e(w * 0.72, Math.max(16, w * 0.13), -w * 0.02, 0.42); e(w * 0.53, Math.max(8, w * 0.045), -w * 0.012, 0.7);
        }
        ctx.translate(0, -h / 2); ctx.rotate(rot + (o.tilt || 0));
        if (p.cut) {
          if (o.shadow === false || rot) shadow(rgba(tint, 0.38), 46, 0, 30);
          ctx.drawImage(p.img, src.x, src.y, src.w, src.h, -w / 2, -h / 2, w, h);
        } else {
          const r = Math.min(w, h) * 0.07, b = Math.min(w, h) * 0.028; shadow(rgba(tint, 0.42), 44, 0, 24); k.rr(-w / 2 - b, -h / 2 - b, w + 2 * b, h + 2 * b, r + b, '#ffffff'); k.noShadow();
          roundRect(ctx, -w / 2, -h / 2, w, h, r); ctx.clip(); ctx.drawImage(p.img, src.x, src.y, src.w, src.h, -w / 2, -h / 2, w, h);
        }
        ctx.restore(); boxes.push({ type: 'photo', id: i, x: bx - w / 2, y: by - h, w, h, unit: [o.w, o.h] });
      }
    };
    D.draw(k); ctx.setTransform(1, 0, 0, 1, 0, 0);
    return boxes;
  }

  /** Tight box around what is visible, and whether the picture has a see-through background. */
  function analyse(px, w, h) {
    let x0 = w, y0 = h, x1 = -1, y1 = -1, clear = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = px[(y * w + x) * 4 + 3]; if (a < 24) { clear++; continue; } if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return null;
    const at = (x, y) => px[(y * w + x) * 4 + 3] < 24, corners = at(0, 0) && at(w - 1, 0) && at(0, h - 1) && at(w - 1, h - 1); // a product trimmed to its edges: only its corners are clear
    return { cut: clear > w * h * 0.04 || (corners && clear > w * h * .004), box: { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 } };
  }

  root.Engine = { SIZES, FONTS, render, analyse, colourise, fitText, wrap, mix, rgba, rgb, contrast, inkOn, clearCache: () => cache.clear(), useCanvas: f => { makeCanvas = f; }, newCanvas: (w, h) => makeCanvas(w, h) };
})(typeof self !== 'undefined' ? self : globalThis);
