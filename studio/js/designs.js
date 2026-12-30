/* The ready designs. Every text is [Arabic, English]. Colours: bg, two, three (the picture), accent (labels), ink (words).
   Layouts are written right to left; k.mx() mirrors them for left-to-right pictures. */
(function (root) {
  'use strict';
  /* Where the podium stands in each 3D scene: x, y as fractions, u = one scene unit as a fraction of the height. */
  const scenes = {
    niche: { st: { x: .5, y: .6535, u: .1256 }, wd: { x: .265, y: .8431, u: .2763 } },
    ring: { st: { x: .5, y: .6585, u: .1255 }, wd: { x: .265, y: .8541, u: .2762 } },
    flute: { st: { x: .5, y: .6235, u: .126 }, wd: { x: .265, y: .7771, u: .2771 } },
    ramadan: { st: { x: .5, y: .656, u: .1256 }, wd: { x: .265, y: .8486, u: .2763 } },
    eid: { st: { x: .5, y: .6485, u: .1257 }, wd: { x: .265, y: .8321, u: .2765 } },
    dune: { st: { x: .5, y: .6485, u: .1257 }, wd: { x: .265, y: .8321, u: .2765 } },
    steps: { st: { x: .5, y: .5741, u: .1216, l: [.1696, .6421], r: [.8346, .674] }, wd: { x: .265, y: .6717, u: .2666, l: [.0951, .8169], r: [.4372, .8861] } }
  };
  const pal = (bg, two, three, accent, ink) => ({ bg, two, three, accent, ink });
  const f = (id, ar, en, label, max) => ({ id, text: [ar, en], label, max });
  const L = {
    kicker: ['الشارة الصغيرة', 'Small label'], title: ['العنوان', 'Headline'], name: ['اسم المنتج', 'Product name'], sub: ['السطر الثاني', 'Second line'],
    price: ['السعر', 'Price'], cta: ['نص الزر', 'Button text'], brand: ['اسم المتجر', 'Shop name']
  };
  const brand = f('brand', 'متجرك', 'Your shop', L.brand, 24);

  /** Shared stage for the 3D scenes: words above, product on the podium, price or button below. Banner: words beside. */
  function stage(k, scene, o) {
    const m = { sq: { py: 752, ty: 50, th: 196, ts: 92, ph: 440, pw: 560, fy: 922 }, pt: { py: 905, ty: 74, th: 262, ts: 116, ph: 530, pw: 600, fy: 1112 }, st: { py: 1255, ty: 284, th: 250, ts: 138, ph: 600, pw: 640, fy: 1500 } }[k.fmt]; if (m && o.over) Object.assign(m, o.over[k.fmt]);
    const p = k.scene(scene, m ? m.py : 0, m && m.zoom, m && m.mirror), ink = k.c.ink, al = o.align || 'center';
    if (k.fmt === 'wd') {
      const x = k.mx(960, 800), w = 800; let y = 0;
      const rows = []; // measured first, then centred as one block
      const title = o.title, big = 118;
      const block = dry => {
        y = dry; if (k.val(o.kicker)) y = k.pill(o.kicker, { x, y, w, size: 30, fill: k.c.accent }).bottom + 26;
        y = k.text(title, { x, y, w, h: 290, size: big, lines: 2, color: ink }).bottom + 14;
        if (o.sub) y = k.text(o.sub, { x, y, w, h: 110, size: 38, lines: 2, body: true, color: ink }).bottom + 34;
        if (o.foot) y = k.pill(o.foot, { x, y, w, size: 40, fill: k.c.accent }).bottom; return y;
      };
      k.photo(0, { x: p.x, base: p.y + 6, w: 540, h: p.y - 90 });
      // two passes: the first finds the height off the picture, the second draws in the middle
      const h = k.measure(() => block(0)), top = Math.max(120, (k.H - h) / 2 + 14); if (o.panel) k.rr(k.mx(915, 890), top - 60, 890, h + 120, 56, k.rgba(k.c.bg, .93)); block(top);
      k.brand({ x, y: 44, w, h: 52, size: 32, color: ink }); return;
    }
    const tw = o.tw && o.tw[k.fmt], x = 70, w = k.W - 140, tx = tw ? (k.W - tw) / 2 : 70, off = (o.clear && o.clear[k.fmt]) || 0; let y = m.ty;
    if (k.fmt === 'st') { k.brand({ x, y: 192, w, h: 56, size: 36, align: al, color: ink }); }
    if (o.kicker && k.val(o.kicker)) y = k.pill(o.kicker, { x: x + off, y, w: w - off, size: k.fmt === 'sq' ? 27 : 32, at: al, fill: k.c.accent }).bottom + (k.fmt === 'sq' ? 8 : 18);
    const t = k.text(o.title, { x: tx + off, y, w: (tw || w) - off, h: m.th - (y - m.ty), size: m.ts, lines: 2, align: al, color: ink, plate: k.fmt !== 'st' && o.plate });
    const room = p.y - Math.max(t.bottom + 16, m.ty + 120);
    k.photo(0, { x: p.x, base: p.y + 8, w: m.pw, h: Math.min(m.ph, room) });
    y = m.fy; const sy = k.fmt === 'sq' ? 62 : 78;
    if (k.fmt === 'sq') { // one row: line on the start side, price on the end side
      const a = k.pill(o.foot, { x: k.mx(x, w * .46), y, w: w * .46, size: 38, at: 'end', fill: k.c.accent });
      if (o.sub) k.text(o.sub, { x: k.rtl ? x + (a.w ? a.w + 28 : 0) : x, y: y + 40, w: w - (a.w ? a.w + 28 : 0), size: 33, lines: 2, h: 96, body: true, v: 'middle', color: ink });
    } else {
      const foot = y0 => { y = y0; if (o.sub) y = k.text(o.sub, { x: x + 40, y, w: w - 80, size: k.fmt === 'st' ? 48 : 42, lines: 2, body: true, align: al, color: ink }).bottom + 28;
      return k.pill(o.foot, { x, y, w, size: k.fmt === 'st' ? 56 : 48, at: al, fill: k.c.accent }).bottom; };
      const fh = k.measure(() => foot(0)); foot(Math.min(m.fy, k.H - (k.fmt === 'st' ? 250 : 92) - fh));
      if (k.fmt === 'pt') k.brand({ x, y: 1280, w, h: 44, size: 28, align: 'center', color: ink });
    }
    if (k.fmt === 'sq') k.brand({ x, y: 1016, w, h: 42, size: 26, align: 'center', color: ink });
  }

  const list = [
    { id: 'card', kind: 'product', scene: 'niche', size: 'sq', font: 'ruqaa', sample: ['candle'], name: ['محراب', 'Niche'], hint: ['بطاقة منتج هادئة بضوء ظهيرة', 'A calm product card in afternoon light'],
      fields: [f('kicker', '', '', L.kicker, 24), f('name', 'شمعة عنبر وتين', 'Amber & fig candle', L.name, 40), f('sub', 'تدوم حتى 45 ساعة', 'Burns for up to 45 hours', L.sub, 60), f('price', '89 ر.س', 'SAR 89', L.price, 18), brand],
      palettes: [pal('#f4e6d4', '#e9d2b5', '#d9b58c', '#23443c', '#2f2118'), pal('#dfe8df', '#c6d6c6', '#9fbaa3', '#264a3a', '#1c332a'), pal('#f6dcd9', '#edbfbb', '#d98f8c', '#7a2233', '#4d1420'), pal('#e2e6f2', '#c5cde6', '#98a6d3', '#28366f', '#1d2750'), pal('#3b2a24', '#5a4034', '#8a6248', '#f1d9b5', '#fbeedd')],
      draw(k) { stage(k, 'niche', { kicker: 'kicker', title: 'name', sub: 'sub', foot: 'price', over: { sq: { py: 786, ty: 34, th: 130, ts: 86, zoom: .8, mirror: true, ph: 400 } } }); } },

    { id: 'features', kind: 'product', size: 'sq', font: 'alexandria', sample: ['jar'], name: ['ثلاث مزايا', 'Three reasons'], hint: ['لماذا يشتريه؟ ثلاثة أسطر بأيقوناتها', 'Why buy it? Three lines with their icons'],
      fields: [f('name', 'كريم ندى لليدين', 'Nada hand cream', L.name, 40), Object.assign(f('f1', 'زيوت طبيعية', 'Natural oils', ['الميزة الأولى', 'First reason'], 26), { icon: 'leaf' }), Object.assign(f('f2', 'يمتصه الجلد بسرعة', 'Absorbs quickly', ['الميزة الثانية', 'Second reason'], 26), { icon: 'drop' }), Object.assign(f('f3', 'مناسب للإهداء', 'Ready to gift', ['الميزة الثالثة', 'Third reason'], 26), { icon: 'gift' }), f('price', '65 ر.س', 'SAR 65', L.price, 18), brand],
      palettes: [pal('#d8ef9a', '#f7fbe9', '#a9d052', '#c3183f', '#2b2a12'), pal('#ffd9cf', '#fff4ef', '#ff9f8a', '#5a2348', '#3f1631'), pal('#cfe6f5', '#f2f9fd', '#8fc3e6', '#0f3f66', '#0d2c46'), pal('#eadcf7', '#faf5ff', '#c3a2e6', '#4b2583', '#2f1757'), pal('#17352c', '#22493d', '#3a7461', '#f2c14b', '#f6f1e2')],
      draw(k) {
        const { c, W, H } = k, g = { sq: { px: 54, py: 54, pw: 430, ph: 972, tx: 530, ty: 74, tw: 490, ts: 78, th: 216, ry: 330, rh: 150, cols: 1 }, pt: { px: 54, py: 54, pw: 972, ph: 560, tx: 70, ty: 636, tw: 940, ts: 92, th: 140, ry: 786, rh: 120, cols: 1 }, st: { px: 54, py: 240, pw: 972, ph: 700, tx: 70, ty: 988, tw: 940, ts: 100, th: 160, ry: 1166, rh: 134, cols: 1 }, wd: { px: 54, py: 54, pw: 640, ph: 692, tx: 760, ty: 66, tw: 1100, ts: 96, th: 150, ry: 236, rh: 124, cols: 1 } }[k.fmt];
        k.fill(c.bg); const px = k.mx(g.px, g.pw), tx = k.mx(g.tx, g.tw);
        // product window: rounded panel, big disc and petals
        const cx = px + g.pw / 2, R = Math.min(g.pw, g.ph) * (k.fmt === 'sq' ? .62 : .44), cy = g.py + g.ph * (k.fmt === 'sq' ? .5 : .52), x = k.ctx;
        k.rr(px, g.py, g.pw, g.ph, 56, c.two); x.save(); k.rr(px, g.py, g.pw, g.ph, 56); x.clip();
        for (let i = 0; i < 12; i++) { x.save(); x.translate(cx, cy); x.rotate(i * Math.PI / 6); x.beginPath(); x.ellipse(0, -R * .98, R * .24, R * .42, 0, 0, 7); x.fillStyle = k.rgba(c.three, .5); x.fill(); x.restore(); }
        k.circle(cx, cy, R * .86, c.three); k.circle(cx, cy, R * .66, k.mix(c.three, c.two, .38)); x.restore();
        const base = g.py + g.ph * (k.fmt === 'sq' ? .68 : .86); k.photo(0, { x: cx, base, w: g.pw * (k.fmt === 'sq' ? .88 : .6), h: g.ph * (k.fmt === 'sq' ? .5 : .74), shade: k.mix(c.three, '#140810', .72) });
        const wdPrice = k.fmt === 'wd';
        k.text('name', { x: tx, y: g.ty, w: g.tw, h: g.th, size: g.ts, lines: k.fmt === 'sq' ? 3 : 1, min: 44 });
        ['f1', 'f2', 'f3'].forEach((id, i) => { const y = g.ry + i * (g.rh + 18), s = g.rh * .62, pad = g.rh * .19; if (!k.val(id)) return; k.rr(tx, y, g.tw, g.rh, 32, c.two); const ix = k.rtl ? tx + pad : tx + g.tw - pad - s; k.rr(ix, y + pad, s, s, s * .34, c.accent); k.icon(k.doc.icons[id] || this.fields.find(q => q.id === id).icon, ix + s * .2, y + pad + s * .2, s * .6, k.inkOn(c.accent)); k.text(id, { x: k.rtl ? tx + pad * 2 + s : tx + pad * 1.2, y: y + g.rh / 2, w: g.tw - s - pad * 3.4, h: g.rh * .86, size: k.fmt === 'sq' ? 37 : 42, lines: 2, min: 24, body: true, weight: 700, v: 'middle', color: k.contrast(c.ink, c.two) > 3 ? c.ink : k.inkOn(c.two) }); });
        const fy = g.ry + 3 * (g.rh + 18) + (k.fmt === 'sq' ? 22 : 10); k.pill('price', { x: k.rtl ? tx + g.tw * .38 : tx, y: fy, w: g.tw * .62, size: k.fmt === 'sq' ? 42 : 40 });
        k.brand({ x: k.rtl ? tx : tx + g.tw * .64, y: fy, w: g.tw * .34, h: 84, size: 30, align: 'end' });
      } },

    { id: 'offer', kind: 'offer', size: 'sq', font: 'lalezar', sample: ['mug'], name: ['خصم كبير', 'Big sale'], hint: ['الرقم بطل الصورة، والمنتج أمامه', 'The number leads, the product stands in front'],
      fields: [f('pct', '30%', '30%', ['نسبة الخصم', 'Discount'], 6), f('kicker', 'خصم', 'Off', L.kicker, 16), f('title', 'على كل الأكواب', 'On every mug', L.title, 40), f('date', 'حتى مساء الخميس', 'Until Thursday night', ['مدة العرض', 'Offer dates'], 34), brand],
      palettes: [pal('#ff6a3d', '#ff8a55', '#ffd23f', '#1d2a5e', '#fff7e6'), pal('#1f4fd8', '#3b68ea', '#ffd23f', '#ffffff', '#ffffff'), pal('#ffd23f', '#ffe07a', '#e63b2e', '#2a1a12', '#2a1a12'), pal('#0f7b5f', '#199476', '#ffd9a0', '#ffffff', '#ffffff'), pal('#d81e5b', '#ea3f77', '#ffe45e', '#ffffff', '#ffffff')],
      draw(k) {
        const { c, W, H, ctx: x } = k, g = { sq: { cx: 296, base: 1000, pw: 470, ph: 520, ny: 26, ns: 500, nw: 980, tx: 570, tw: 450, ty: 590 }, pt: { cx: 330, base: 1230, pw: 520, ph: 580, ny: 90, ns: 560, nw: 980, tx: 640, tw: 380, ty: 740 }, st: { cx: 540, base: 1330, pw: 720, ph: 640, ny: 210, ns: 620, nw: 1000, tx: 90, tw: 900, ty: 1400 }, wd: { cx: 420, base: 752, pw: 620, ph: 600, ny: 14, ns: 362, nw: 900, tx: 960, tw: 880, ty: 410 } }[k.fmt];
        k.fill(c.bg); const cx = k.mx(g.cx), cy = g.base - g.ph * .45;
        x.save(); x.translate(cx, cy); const R = Math.hypot(W, H); for (let i = 0; i < 18; i++) { x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, R, i * Math.PI / 9, i * Math.PI / 9 + Math.PI / 18); x.closePath(); x.fillStyle = c.two; x.fill(); } x.restore();
        const nx = k.fmt === 'wd' ? k.mx(940, g.nw) : (W - g.nw) / 2;
        const num = k.text('pct', { x: nx, y: g.ny, w: g.nw, size: g.ns, lines: 1, align: k.fmt === 'wd' ? 'start' : 'center', color: c.three, lh: .92, min: 160 });
        // disc under the product
        k.circle(cx, cy + g.ph * .1, g.ph * .5, c.three); k.circle(cx, cy + g.ph * .1, g.ph * .41, k.mix(c.three, '#ffffff', .35));
        k.photo(0, { x: cx, base: g.base, w: g.pw, h: g.ph * .9, shade: k.mix(c.bg, '#140810', .7) });
        const tx = k.mx(g.tx, g.tw), al = k.fmt === 'st' ? 'center' : 'start'; let y = g.ty;
        y = k.pill('kicker', { x: tx, y, w: g.tw, size: 40, at: al, fill: c.accent }).bottom + 14;
        y = k.text('title', { x: tx, y, w: g.tw, h: k.fmt === 'wd' ? 130 : 210, size: k.fmt === 'st' ? 104 : 84, lines: k.fmt === 'wd' || k.fmt === 'st' ? 1 : 3, align: al }).bottom + 10;
        k.text('date', { x: tx, y, w: g.tw, size: 34, lines: 2, body: true, align: al });
        if (k.fmt === 'st') k.brand({ x: 90, y: 1724, w: 900, h: 60, align: 'center' }); else k.brand({ x: tx, y: H - 78, w: g.tw, h: 48, size: 28 });
      } },

    { id: 'coupon', kind: 'offer', size: 'sq', font: 'alexandria', sample: ['coffee'], name: ['كوبون', 'Coupon'], hint: ['تذكرة برمز يكتبه الزبون عند الدفع', 'A ticket with a code for checkout'],
      fields: [f('title', 'خصم 20 ريالًا على طلبك', 'SAR 20 off your order', L.title, 44), f('sub', 'للطلبات فوق 150 ر.س', 'On orders over SAR 150', L.sub, 48), f('codelabel', 'اكتب الرمز عند الدفع', 'Use this code at checkout', ['جملة فوق الرمز', 'Line above the code'], 34), f('code', 'QAHWA20', 'QAHWA20', ['رمز الخصم', 'Coupon code'], 14), brand],
      palettes: [pal('#c3183f', '#fff3ea', '#ffc9b8', '#c3183f', '#3a0d1a'), pal('#16405b', '#fdf6e8', '#8ecae6', '#e07a1f', '#0f2c40'), pal('#f2b632', '#fffaf0', '#f7d98b', '#243b2f', '#243b2f'), pal('#5b3fb4', '#f6f1ff', '#cbb8ff', '#5b3fb4', '#26165c'), pal('#1e5945', '#f7f4e9', '#a9d6b9', '#d9572b', '#163a2e')],
      draw(k) {
        const { c, W, H, ctx: x } = k, wide = k.fmt === 'wd';
        k.fill(c.bg); // soft dots
        for (let i = 0; i < W / 60; i++) for (let j = 0; j < H / 60; j++) k.circle(30 + i * 60 + (j % 2) * 30, 30 + j * 60, 5, k.rgba(k.inkOn(c.bg), .13));
        const T = { sq: [90, 54, 900, 940, 650], pt: [90, 130, 900, 1090, 760], st: [90, 330, 900, 1220, 850], wd: [90, 80, 1740, 640, 1120] }[k.fmt], [tx, ty, tw, th, cut] = T, n = 42;
        const ticket = () => { x.beginPath(); const r = 56; if (!wide) { x.moveTo(tx + r, ty); x.arcTo(tx + tw, ty, tx + tw, ty + r, r); x.lineTo(tx + tw, ty + cut - n); x.arc(tx + tw, ty + cut, n, -Math.PI / 2, Math.PI / 2, true); x.arcTo(tx + tw, ty + th, tx + tw - r, ty + th, r); x.arcTo(tx, ty + th, tx, ty + th - r, r); x.lineTo(tx, ty + cut + n); x.arc(tx, ty + cut, n, Math.PI / 2, -Math.PI / 2, true); x.arcTo(tx, ty, tx + r, ty, r); } else { const q = k.rtl ? tx + tw - cut : tx + cut; x.moveTo(tx + r, ty); x.lineTo(q - n, ty); x.arc(q, ty, n, Math.PI, 0, true); x.arcTo(tx + tw, ty, tx + tw, ty + r, r); x.arcTo(tx + tw, ty + th, tx + tw - r, ty + th, r); x.lineTo(q + n, ty + th); x.arc(q, ty + th, n, 0, Math.PI, true); x.arcTo(tx, ty + th, tx, ty + th - r, r); x.arcTo(tx, ty, tx + r, ty, r); } x.closePath(); };
        x.save(); x.translate(W / 2, H / 2); x.rotate(k.rtl ? .055 : -.055); x.translate(-W / 2, -H / 2); ticket(); x.fillStyle = k.mix(c.bg, c.three, .55); x.fill(); x.restore();
        x.save(); k.shadow(k.rgba('#140810', .28), 50, 0, 24); ticket(); x.fillStyle = c.two; x.fill(); x.restore();
        const ink = k.contrast(c.ink, c.two) > 3 ? c.ink : k.inkOn(c.two); x.save(); x.setLineDash([4, 22]); x.lineCap = 'round'; x.lineWidth = 8; x.strokeStyle = k.mix(c.two, ink, .28); x.beginPath();
        if (!wide) { x.moveTo(tx + n + 34, ty + cut); x.lineTo(tx + tw - n - 30, ty + cut); } else { const q = k.rtl ? tx + tw - cut : tx + cut; x.moveTo(q, ty + n + 34); x.lineTo(q, ty + th - n - 30); } x.stroke(); x.restore();
        if (!wide) {
          const pcx = W / 2, area = cut - (k.fmt === 'sq' ? 262 : 300), pb = ty + 46 + area; x.save(); ticket(); x.clip(); k.circle(pcx, pb + 12 - area * .48, area * .48, c.three); x.restore();
          k.photo(0, { x: pcx, base: pb, w: 460, h: area - 16, shade: k.mix(c.three, '#140810', .7) });
          const t = k.text('title', { x: tx + 50, y: pb + 26, w: tw - 100, h: k.fmt === 'sq' ? 96 : 130, size: k.fmt === 'sq' ? 64 : 74, lines: 1, min: 34, align: 'center', color: ink }); k.text('sub', { x: tx + 50, y: t.bottom + 4, w: tw - 100, size: 34, lines: 1, body: true, align: 'center', color: ink });
          const by = ty + cut, bh = th - cut, cy = by + bh * .27; k.text('codelabel', { x: tx + 60, y: cy, w: tw - 120, size: 30, lines: 1, body: true, align: 'center', v: 'middle', color: ink });
          k.pill('code', { x: tx + 60, y: cy + 34, w: tw - 120, size: k.fmt === 'sq' ? 56 : 64, at: 'center' });
        } else {
          const mx = (a, w) => k.rtl ? tx + tw - a - w : tx + a, pcx = mx(290, 0); x.save(); ticket(); x.clip(); k.circle(pcx, ty + th * .54, 270, c.three); x.restore();
          k.photo(0, { x: pcx, base: ty + th - 60, w: 440, h: th - 130, shade: k.mix(c.three, '#140810', .7) });
          const t = k.text('title', { x: mx(590, 490), y: ty + 130, w: 490, h: 270, size: 80, lines: 3, color: ink }); k.text('sub', { x: mx(590, 490), y: t.bottom + 12, w: 490, size: 34, lines: 2, body: true, color: ink });
          const qx = mx(cut + 40, tw - cut - 80), qw = tw - cut - 80; k.text('codelabel', { x: qx, y: ty + th * .34, w: qw, size: 32, lines: 2, body: true, align: 'center', v: 'middle', color: ink }); k.pill('code', { x: qx, y: ty + th * .45, w: qw, size: 58, at: 'center' });
          k.brand({ x: qx, y: ty + th * .74, w: qw, h: 60, align: 'center', color: ink });
        }
        if (k.fmt === 'st') k.brand({ x: 90, y: 200, w: 900, h: 64, align: 'center', color: k.inkOn(c.bg) }); if (k.fmt === 'pt') k.brand({ x: 90, y: 1262, w: 900, h: 50, align: 'center', color: k.inkOn(c.bg) }); if (k.fmt === 'sq') k.brand({ x: 90, y: 1022, w: 900, h: 44, size: 28, align: 'center', color: k.inkOn(c.bg) });
      } },

    { id: 'new', kind: 'new', scene: 'ring', size: 'sq', font: 'rakkas', sample: ['jar'], name: ['وصل جديد', 'New in'], hint: ['منصة مرحة لأول ظهور للمنتج', 'A playful stage for a first appearance'],
      fields: [f('kicker', 'جديد', 'New', L.kicker, 20), f('title', 'وصل ما كنت تنتظره', 'The one you asked for', L.title, 44), f('sub', 'كريم ندى لليدين، 200 مل', 'Nada hand cream, 200 ml', L.sub, 60), f('cta', 'اطلبه اليوم', 'Order today', L.cta, 22), brand],
      palettes: [pal('#ff8a5c', '#fff3e6', '#ffd447', '#7a1836', '#4a0e22'), pal('#b9a4f2', '#fbf7ff', '#ffd447', '#37206f', '#2a1658'), pal('#7cc9b5', '#fff8ea', '#ff8f6b', '#0f4a42', '#0c3a34'), pal('#f7b5c4', '#fffaf6', '#e4405f', '#8a1431', '#5a0b20'), pal('#20356f', '#f4d35e', '#ff7d5c', '#f4d35e', '#ffffff')],
      draw(k) { stage(k, 'ring', { kicker: 'kicker', title: 'title', sub: 'sub', foot: 'cta', over: { sq: { py: 780, ty: 44, th: 190, ts: 88, zoom: .84, ph: 400, pw: 460 } } }); } },

    { id: 'launch', kind: 'new', scene: 'flute', size: 'st', font: 'ruqaa', sample: ['perfume'], name: ['ليلة الإطلاق', 'Launch night'], hint: ['ستارة ومنصة لمنتج يستحق التشويق', 'Curtain and podium for a product worth the wait'],
      fields: [f('kicker', 'قريبًا', 'Coming soon', L.kicker, 20), f('title', 'ليل، عطرنا الجديد', 'Layl, our new scent', L.title, 40), f('sub', 'عود وورد طائفي وعنبر', 'Oud, Taif rose and amber', L.sub, 60), f('date', 'الخميس 9 مساءً', 'Thursday, 9 PM', ['موعد الإطلاق', 'Launch time'], 30), brand],
      palettes: [pal('#7a2f45', '#e9cfa8', '#9c4a5d', '#f0d9b8', '#fff1dc'), pal('#1f4a40', '#e6d3a7', '#2f6b5b', '#ecd9ac', '#f9f2dd'), pal('#27315f', '#d8dcf0', '#3c4a88', '#dfe4fb', '#ffffff'), pal('#e8d6c2', '#7a3b2a', '#d6b897', '#7a3b2a', '#4a2015'), pal('#33302f', '#d8a657', '#4d4846', '#e3b76c', '#fbf3e4')],
      draw(k) { stage(k, 'flute', { kicker: 'kicker', title: 'title', sub: 'sub', foot: 'date' }); } },

    { id: 'ramadan', kind: 'season', scene: 'ramadan', size: 'st', font: 'rakkas', sample: ['dates'], name: ['ليلة رمضان', 'Ramadan night'], hint: ['هلال وفوانيس مضيئة حول المنتج', 'Crescent and lit lanterns around the product'],
      fields: [f('kicker', '', '', L.kicker, 24), f('title', 'رمضان كريم', 'Ramadan Kareem', L.title, 36), f('sub', 'سكري فاخر لسفرة الفطور', 'Premium dates for your iftar table', L.sub, 60), f('price', '75 ر.س', 'SAR 75', L.price, 18), brand],
      palettes: [pal('#1d2a5e', '#33418a', '#e9c98f', '#f3cf83', '#fff3d9'), pal('#123c36', '#1f5b50', '#e8cf9a', '#f0cb7d', '#fdf3dc'), pal('#3c1a4a', '#5e2d70', '#efc4a4', '#f6c983', '#ffeeda'), pal('#5b1f26', '#83323a', '#efd0a2', '#f4cd8a', '#fff0da'), pal('#c9a77a', '#ecd9ba', '#7d4a2b', '#5b2e18', '#3f1f10')],
      draw(k) { stage(k, 'ramadan', { kicker: 'kicker', title: 'title', sub: 'sub', foot: 'price', over: { sq: { py: 836, ty: 26, th: 108, ts: 70 }, pt: { py: 930, ty: 60, th: 156 } }, tw: { pt: 760, sq: 720 } }); } },

    { id: 'eid', kind: 'season', scene: 'eid', size: 'sq', font: 'marhey', sample: ['perfume'], name: ['عيدية', 'Eid gift'], hint: ['علب هدايا وأهلّة معلّقة', 'Gift boxes and hanging crescents'],
      fields: [f('kicker', '', '', L.kicker, 24), f('title', 'عيدكم مبارك', 'Eid Mubarak', L.title, 36), f('sub', 'تغليف هدية مجاني هذا الأسبوع', 'Free gift wrap this week', L.sub, 60), f('cta', 'اختر هديتك', 'Pick your gift', L.cta, 22), brand],
      palettes: [pal('#a8dccb', '#fff8ec', '#ff8d7a', '#c4402f', '#17453a'), pal('#ffc6b8', '#fffaf4', '#7b5cd6', '#5a3bb8', '#4a1d30'), pal('#9fc4f0', '#fffaf0', '#f5b83d', '#1d3f7a', '#15305e'), pal('#f6d98a', '#fffdf5', '#2f8f7a', '#1d6353', '#4a3410'), pal('#7a2a52', '#ffe9ef', '#f0a04b', '#f7b267', '#fff0f3')],
      draw(k) { stage(k, 'eid', { kicker: 'kicker', title: 'title', sub: 'sub', foot: 'cta', plate: k.c.two, over: { st: { ty: 262, th: 140, ts: 112 } } }); } },

    { id: 'dune', kind: 'social', scene: 'dune', size: 'st', font: 'lalezar', sample: ['coffee'], name: ['شمس وكثبان', 'Sun and dunes'], hint: ['ستوري دافئ لمنتج كل يوم', 'A warm story for an everyday product'],
      fields: [f('kicker', '', '', L.kicker, 24), f('title', 'قهوتك على مزاجك', 'Coffee, your way', L.title, 40), f('sub', 'محمّصة هذا الأسبوع', 'Roasted this week', L.sub, 60), f('cta', 'اطلبها من المتجر', 'Order from the shop', L.cta, 26), brand],
      palettes: [pal('#ffd9b0', '#ff9a6e', '#fff2df', '#8c1c3c', '#5a1428'), pal('#c8e4ea', '#5fa8b8', '#fff4dc', '#0f4c5c', '#0c3a47'), pal('#f3cfd8', '#d1627f', '#fff0ea', '#6e1836', '#571029'), pal('#dfe7b8', '#8dab4f', '#fff8e2', '#3b4f1a', '#2f3f14'), pal('#3a2352', '#a8456e', '#ffb76b', '#ffb76b', '#fff0e0')],
      draw(k) { stage(k, 'dune', { kicker: 'kicker', title: 'title', sub: 'sub', foot: 'cta', panel: true }); } },

    { id: 'review', kind: 'social', size: 'pt', font: 'marhey', sample: ['candle'], name: ['كلام زبون', 'Customer words'], hint: ['ضع فيه رأيًا حقيقيًا وصلك', 'For a real review you received'],
      fields: [f('quote', 'اكتب هنا كلام زبونك كما وصلك، بحروفه', 'Paste your customer’s own words here', ['كلام الزبون', 'The review'], 150), f('who', 'اسم الزبون', 'Customer name', ['اسم الزبون', 'Customer name'], 30), f('name', 'شمعة عنبر وتين', 'Amber & fig candle', L.name, 40), brand],
      palettes: [pal('#f7c9b6', '#fffaf5', '#ee8e6d', '#23443c', '#33201a'), pal('#bcd9cc', '#fbfdf9', '#6faa93', '#a8372b', '#173b30'), pal('#cfd6f5', '#ffffff', '#8493dc', '#e0563f', '#1f2958'), pal('#f4dc9b', '#fffdf6', '#dba632', '#7b2d43', '#42300a'), pal('#43314f', '#fff6ec', '#7f6291', '#f0a35c', '#2e1f38')],
      draw(k) {
        const { c, W, H, ctx: x } = k, g = { sq: [60, 60, 960, 640, 1030, 270, 380, 420], pt: [60, 90, 960, 800, 1290, 290, 440, 520], st: [70, 300, 940, 940, 1650, 330, 520, 600], wd: [620, 70, 1230, 560, 740, 320, 480, 600] }[k.fmt], bx = k.mx(g[0], g[2]), wide = k.fmt === 'wd';
        k.fill(c.bg); const cx = k.mx(g[5]); // rolling hills under the product
        x.fillStyle = c.three; x.beginPath(); const hy = g[4] - g[7] * .3; x.moveTo(0, hy + 60); x.bezierCurveTo(W * .25, hy - 60, W * .4, hy + 80, W * .62, hy + 30); x.bezierCurveTo(W * .8, hy - 14, W * .9, hy + 20, W, hy - 30); x.lineTo(W, H); x.lineTo(0, H); x.closePath(); x.fill();
        x.fillStyle = k.mix(c.three, c.bg, .45); x.beginPath(); x.moveTo(0, hy + 170); x.bezierCurveTo(W * .3, hy + 60, W * .6, hy + 230, W, hy + 110); x.lineTo(W, H); x.lineTo(0, H); x.closePath(); x.fill();
        x.save(); k.shadow(k.rgba('#140810', .14), 50, 0, 22); x.beginPath(); // bubble with its tail toward the product
        k.rr(bx, g[1], g[2], g[3], 80, c.two); x.restore();
        const tl = wide ? [k.mx(g[0] - 4), g[1] + g[3] - 170] : [cx, g[1] + g[3] - 6]; x.fillStyle = c.two; x.beginPath(); if (wide) { const s = k.rtl ? -1 : 1; x.moveTo(tl[0] - s * 30, tl[1] - 60); x.quadraticCurveTo(tl[0] + s * 24, tl[1] - 10, tl[0] + s * 92, tl[1] + 30); x.quadraticCurveTo(tl[0] + s * 10, tl[1] + 50, tl[0] - s * 30, tl[1] + 40); } else { x.moveTo(tl[0] - 60, tl[1]); x.quadraticCurveTo(tl[0] - 20, tl[1] + 46, tl[0] - 30, tl[1] + 78); x.quadraticCurveTo(tl[0] + 50, tl[1] + 56, tl[0] + 66, tl[1]); } x.closePath(); x.fill();
        const ink = k.contrast(c.ink, c.two) > 3 ? c.ink : k.inkOn(c.two), q = 120; k.icon('quotes', k.rtl ? bx + 60 : bx + g[2] - 60 - q, g[1] + 38, q, c.accent);
        const top = g[1] + 158, bot = g[1] + g[3] - 120; k.text('quote', { x: bx + 64, y: (top + bot) / 2, w: g[2] - 128, h: bot - top, size: k.fmt === 'st' ? 100 : 92, lines: 7, min: 34, v: 'middle', color: ink });
        k.text('who', { x: bx + 64, y: g[1] + g[3] - 66, w: g[2] - 128, size: 38, lines: 1, body: true, weight: 700, v: 'middle', color: k.contrast(c.accent, c.two) > 3 ? c.accent : ink });
        k.photo(0, { x: cx, base: g[4] - 20, w: g[6], h: k.fmt === 'sq' ? 330 : k.fmt === 'pt' ? 390 : k.fmt === 'st' ? 420 : 500, shade: k.mix(c.three, '#140810', .72) });
        const on = k.contrast(c.ink, c.three) > 3 ? c.ink : k.inkOn(c.three), nx = wide ? bx : k.mx(560, 460), nw = wide ? g[2] - 40 : 460, ny = wide ? 700 : g[4] - 130;
        k.text('name', { x: wide && !k.rtl ? nx : wide ? nx + nw * .4 : nx, y: ny, w: wide ? nw * .6 : nw, h: 120, size: wide ? 44 : 50, lines: wide ? 1 : 2, v: 'middle', color: on }); k.brand(wide ? { x: k.rtl ? nx : nx + nw * .64, y: ny - 26, w: nw * .36, h: 52, size: 32, align: 'end', color: on } : { x: nx, y: ny + 62, w: nw, h: 48, size: 28, color: on });
      } },

    { id: 'frame', kind: 'social', size: 'pt', font: 'alexandria', sample: ['@mug'], full: true, name: ['نافذة', 'Window'], hint: ['لصورة كاملة بخلفيتها: ملابس، أكل، ديكور', 'For a full photo with its background: fashion, food, decor'],
      fields: [f('kicker', 'صباحات البيت', 'Slow mornings', L.kicker, 24), f('name', 'كوب شروق', 'Sunrise mug', L.name, 40), f('sub', 'خزف مطلي يدويًا، 350 مل', 'Hand-glazed ceramic, 350 ml', L.sub, 60), f('price', '58 ر.س', 'SAR 58', L.price, 18), brand],
      palettes: [pal('#1f4a5c', '#f6ead6', '#e58a56', '#f3b27a', '#fff6e8'), pal('#f3e7d8', '#d9c0a0', '#b4552f', '#8f3c1c', '#3a1d10'), pal('#e6dcef', '#c7b2dc', '#6c4a94', '#53317c', '#2f1a4a'), pal('#d5e3d0', '#a9c4a0', '#3f6b48', '#2c5636', '#1d3a25'), pal('#201c20', '#4b3f44', '#c79a63', '#e0b67d', '#faf0e2')],
      draw(k) {
        const { c, W, H, ctx: x } = k, g = { sq: { ax: 60, ay: 70, aw: 490, ah: 940, tx: 610, tw: 410, ty: 540, ts: 96 }, pt: { ax: 190, ay: 70, aw: 700, ah: 860, tx: 80, tw: 920, ty: 1100, ts: 100 }, st: { ax: 140, ay: 230, aw: 800, ah: 1060, tx: 90, tw: 900, ty: 1500, ts: 116 }, wd: { ax: 90, ay: 50, aw: 600, ah: 700, tx: 800, tw: 1030, ty: 410, ts: 126 } }[k.fmt], ax = k.mx(g.ax, g.aw), tx = k.mx(g.tx, g.tw), mid = k.fmt === 'pt' || k.fmt === 'st';
        k.fill(c.bg);
        const arch = (e, r = g.aw / 2 + e) => { const X = ax - e, Y = g.ay - e, w = g.aw + 2 * e, h = g.ah + 2 * e, b = 48; x.beginPath(); x.moveTo(X, Y + r); x.arc(X + w / 2, Y + r, r, Math.PI, 0); x.lineTo(X + w, Y + h - b); x.arcTo(X + w, Y + h, X + w - b, Y + h, b); x.arcTo(X, Y + h, X, Y + h - b, b); x.closePath(); };
        // echoes of the arch ripple out behind the window
        [150, 96, 44].forEach((e, i) => { arch(e); x.fillStyle = k.mix(c.bg, c.two, .1 + i * .13); x.fill(); });
        const sx = k.mx(g.ax + g.aw - 40), sy = g.ay + g.ah - 60; k.circle(sx, sy, k.fmt === 'sq' ? 84 : 120, c.three);
        k.photo(0, { fill: true, x: ax, y: g.ay, w: g.aw, h: g.ah, path: () => arch(0), back: c.two }); arch(0); x.lineWidth = 10; x.strokeStyle = c.two; x.stroke();
        const al = mid ? 'center' : 'start', run = y => { if (k.val('kicker')) y = k.pill('kicker', { x: tx, y, w: g.tw, size: 30, at: al, fill: c.three }).bottom + 18; y = k.text('name', { x: tx, y, w: g.tw, h: g.ts * 2.7, size: g.ts, lines: mid ? 1 : 3, align: al }).bottom + 6; y = k.text('sub', { x: tx, y, w: g.tw, size: 36, lines: mid ? 1 : 3, body: true, align: al, min: 26 }).bottom + 24; return k.pill('price', { x: tx, y, w: g.tw, size: 42, at: al }).bottom; };
        const h = k.measure(() => run(0)); run(Math.max(k.fmt === 'wd' ? 138 : 0, g.ty - h / 2 + (mid ? 40 : 0)));
        if (k.fmt === 'st') k.brand({ x: 90, y: 156, w: 900, h: 60, align: 'center' }); else if (!mid) k.brand({ x: tx, y: k.fmt === 'wd' ? 56 : 70, w: g.tw, h: 52 }); else k.brand({ x: 90, y: 14, w: 900, h: 42, size: 28, align: 'center' });
      } },

    { id: 'thanks', kind: 'thanks', size: 'pt', font: 'rakkas', sample: ['mug'], name: ['شكرًا', 'Thank you'], hint: ['بطاقة تضعها في الصندوق أو ترسلها بعد التوصيل', 'A card for the box, or to send after delivery'],
      fields: [f('title', 'شكرًا من القلب', 'Thank you, truly', L.title, 36), f('sub', 'صوّر طلبك وأرسل لنا رأيك، نقرأ كل كلمة', 'Send us a photo and tell us what you think', L.sub, 80), f('note', 'نراك في طلبك القادم', 'See you next time', ['السطر الأخير', 'Last line'], 40), brand],
      palettes: [pal('#fdeedd', '#f08a5d', '#f9c784', '#8a2846', '#4b1528'), pal('#e4efe6', '#6aa583', '#f0c75e', '#1f5a43', '#143b2c'), pal('#e6e9fb', '#7d8fe0', '#ffb39c', '#2c3a8c', '#1b2459'), pal('#fbe4ea', '#de6b8b', '#ffd18a', '#8a1f45', '#54102a'), pal('#1f3d3a', '#3f7a70', '#e9b872', '#e9b872', '#fdf3e1')],
      draw(k) {
        const { c, W, H, ctx: x } = k, wide = k.fmt === 'wd', R = wide ? 330 : k.fmt === 'sq' ? 330 : 430; k.fill(c.bg);
        // quarter rainbows in two corners, petals in the others
        const bow = (cx, cy, r) => { [c.two, c.bg, c.three, c.bg, c.accent, c.bg, c.two].forEach((col, i) => k.circle(cx, cy, r * (1 - i * .14), col)); };
        const petal = (cx, cy, r) => { for (let i = 0; i < 10; i++) { x.save(); x.translate(cx, cy); x.rotate(i * Math.PI / 5); x.beginPath(); x.ellipse(0, -r * .62, r * .15, r * .36, 0, 0, 7); x.fillStyle = i % 2 ? c.two : c.three; x.fill(); x.restore(); } k.circle(cx, cy, r * .2, c.accent); };
        bow(k.mx(W), 0, R); bow(k.mx(0), H, R); petal(k.mx(R * .42), R * .42, R * .5); petal(k.mx(W - R * .42), H - R * .42, R * .5);
        const g = { sq: { x: 130, w: 820, y: 330, ts: 128, ph: 270, py: 940 }, pt: { x: 110, w: 860, y: 400, ts: 158, ph: 300, py: 1196 }, st: { x: 100, w: 880, y: 560, ts: 176, ph: 520, py: 1560 }, wd: { x: 500, w: 920, y: 190, ts: 140, ph: 250, py: 700 } }[k.fmt];
        const shade = k.mix(c.bg, '#140810', .6);
        if (k.fmt === 'sq') { const t = k.text('title', { x: g.x + 60, y: 262, w: g.w - 120, h: 166, size: 120, lines: 1, align: 'center' }), s = k.text('sub', { x: g.x + 60, y: t.bottom + 4, w: g.w - 120, size: 36, lines: 2, body: true, align: 'center' }), n = k.pill('note', { x: g.x, y: s.bottom + 20, w: g.w, size: 32, at: 'center' }); k.brand({ x: 330, y: 176, w: 420, h: 60, align: 'center' }); k.photo(0, { x: W / 2, base: 1016, w: 430, h: 1016 - n.bottom - 30, shade }); return; }
        if (wide) { const w = 700, x = k.mx(900, w), run = y => { k.brand({ x, y, w, h: 60, align: 'center' }); y = k.text('title', { x, y: y + 84, w, h: 210, size: 140, lines: 1, align: 'center' }).bottom + 8; y = k.text('sub', { x, y, w, size: 37, lines: 2, body: true, align: 'center' }).bottom + 30; return k.pill('note', { x, y, w, size: 38, at: 'center' }).bottom; }, h = k.measure(() => run(0)); k.photo(0, { x: k.mx(575), base: 670, w: 460, h: 500, shade }); run((H - h) / 2); return; }
        k.brand({ x: g.x, y: g.y - (wide ? 76 : 110), w: g.w, h: 60, align: 'center' }); let y = k.text('title', { x: g.x, y: g.y, w: g.w, h: g.ts * 1.6, size: g.ts, lines: 1, align: 'center' }).bottom + 8;
        y = k.text('sub', { x: g.x + 50, y, w: g.w - 100, size: wide ? 40 : 44, lines: 2, body: true, align: 'center' }).bottom + 30; k.pill('note', { x: g.x, y, w: g.w, size: 38, at: 'center' });
        if (!wide) k.photo(0, { x: W / 2, base: g.py, w: 460, h: g.ph, shade: k.mix(c.bg, '#140810', .6) });
      } },

    { id: 'set', kind: 'banner', scene: 'steps', size: 'wd', font: 'marhey', sample: ['mug', 'coffee', 'dates'], slots: 3, name: ['طقم من ثلاثة', 'Set of three'], hint: ['ثلاثة منتجات على منصات، لباقة أو تشكيلة', 'Three products on podiums, for a bundle'],
      fields: [f('kicker', 'باقة الضيافة', 'Hosting bundle', L.kicker, 24), f('title', 'كل ما تحتاجه لجلسة العصر', 'All you need for the afternoon', L.title, 44), f('sub', 'قهوة وتمر وكوب في صندوق واحد', 'Coffee, dates and a mug in one box', L.sub, 60), f('price', '189 ر.س', 'SAR 189', L.price, 18), brand],
      palettes: [pal('#dbe4ff', '#b7c6ff', '#ffb39c', '#c3183f', '#26306b'), pal('#f7e2c4', '#eec58d', '#c8502c', '#0f3b2c', '#40210f'), pal('#d2ecdf', '#9fd3ba', '#ffd36e', '#1c5a43', '#123d2d'), pal('#fbd5dc', '#f3a6b5', '#fff0e3', '#9b1c3f', '#5c0f26'), pal('#2b2a4c', '#46457a', '#f0a35c', '#f5bd7e', '#fff3e4')],
      draw(k) {
        const wide = k.fmt === 'wd', S = scenes.steps, m = { sq: { py: 610, ty: 48, th: 170, ts: 74, fy: 918 }, pt: { py: 800, ty: 84, th: 270, ts: 104, fy: 1130 }, st: { py: 1102, ty: 286, th: 244, ts: 104, fy: 1440 } }[k.fmt];
        const p = k.scene('steps', m ? m.py : 0), P = S[wide ? 'wd' : 'st'], at = q => wide ? { x: k.rtl ? q[0] * k.W : k.W - q[0] * k.W, y: q[1] * k.H } : { x: q[0] * k.W, y: q[1] * 1920 + (p.y - P.y * 1920) }, l = at(P.l), r = at(P.r), u = p.u;
        const things = top => { k.photo(1, { x: p.x, base: p.y + 6, w: u * 1.75, h: Math.min(u * 1.95 * (wide ? 1 : k.fmt === 'sq' ? .86 : 1.05), p.y - top) });
        k.photo(0, { x: l.x + (wide ? 0 : 24), base: l.y + 6, w: u * 1.28, h: u * 1.35 }); k.photo(2, { x: r.x - (wide ? 0 : 24), base: r.y + 6, w: u * 1.28, h: u * 1.35 }); };
        if (wide) { things(50);
          const x = k.mx(1110, 740), w = 740, run = y => { if (k.val('kicker')) y = k.pill('kicker', { x, y, w, size: 30, fill: k.c.accent }).bottom + 24; y = k.text('title', { x, y, w, h: 300, size: 92, lines: 3 }).bottom + 10; y = k.text('sub', { x, y, w, size: 34, lines: 2, body: true }).bottom + 30; return k.pill('price', { x, y, w, size: 42 }).bottom; };
          const h = k.measure(() => run(0)); run(Math.max(110, (k.H - h) / 2 + 20)); k.brand({ x, y: 40, w, h: 52 }); return;
        }
        let y = m.ty; if (k.val('kicker')) y = k.pill('kicker', { x: 70, y, w: 940, size: k.fmt === 'sq' ? 26 : 32, at: 'center' }).bottom + 8; things(k.text('title', { x: 70, y, w: 940, h: m.th - (y - m.ty), size: m.ts, lines: 2, align: 'center' }).bottom + 14);
        if (k.fmt === 'sq') { const a = k.pill('price', { x: k.mx(70, 430), y: m.fy, w: 430, size: 40, at: 'end' }); k.text('sub', { x: k.rtl ? 70 + a.w + 28 : 70, y: m.fy + 42, w: 940 - a.w - 28, size: 32, lines: 2, body: true, v: 'middle' }); }
        else { const run = y => { const t = k.text('sub', { x: 110, y, w: 860, size: 40, lines: 2, body: true, align: 'center' }); return k.pill('price', { x: 70, y: t.bottom + 22, w: 940, size: 46, at: 'center' }).bottom; }; const h = k.measure(() => run(0)); run(Math.min(m.fy, k.H - (k.fmt === 'pt' ? 92 : 56) - h)); }
        k.brand(k.fmt === 'st' ? { x: 70, y: 196, w: 940, h: 56, align: 'center' } : { x: 70, y: k.H - (k.fmt === 'pt' ? 70 : 62), w: 940, h: 42, size: k.fmt === 'pt' ? 28 : 26, align: 'center' });
      } },

    { id: 'banner', kind: 'banner', size: 'wd', font: 'alexandria', sample: ['coffee', 'mug'], slots: 2, name: ['بلاط ملوّن', 'Colour tiles'], hint: ['بنر الصفحة الرئيسية بأشكال هندسية', 'Home page banner in geometric tiles'],
      fields: [f('kicker', '', '', L.kicker, 24), f('title', 'قهوة الصباح ومعها كوبها', 'Morning coffee, mug included', L.title, 48), f('sub', 'اشترِ كيسين والكوب هدية', 'Buy two bags, get the mug free', L.sub, 60), f('cta', 'تسوّق الآن', 'Shop now', L.cta, 22), brand],
      palettes: [pal('#fbf1e2', '#f0a63c', '#1f4a5c', '#c3183f', '#2a1a14'), pal('#eaf2ee', '#7fc2a5', '#f2c14b', '#17513f', '#12352a'), pal('#f5ebf7', '#c79be0', '#ff8f6b', '#54278a', '#2d1450'), pal('#e9f1fb', '#7fb0ea', '#ffc64a', '#143f7d', '#102a50'), pal('#241a2b', '#e2574c', '#f2b84b', '#f2b84b', '#fff3e3')],
      draw(k) {
        const { c, W, H, ctx: x } = k; k.fill(c.bg);
        const g = { sq: { n: 4, s: 270, ox: 0, oy: 0, rows: 3, big: [1, 1], bw: 2, bh: 2, tx: 70, tw: 940, ty: 826 }, pt: { n: 4, s: 270, ox: 0, oy: 0, rows: 3, big: [1, 1], bw: 2, bh: 2, tx: 70, tw: 940, ty: 850 }, st: { n: 4, s: 270, ox: 0, oy: 200, rows: 4, big: [1, 1], bw: 2, bh: 3, tx: 70, tw: 940, ty: 1320 }, wd: { n: 5, s: 200, ox: 0, oy: 0, rows: 4, big: [1, 1], bw: 3, bh: 3, tx: 1080, tw: 760, ty: 0 } }[k.fmt], gap = 10, sq = k.fmt === 'sq'; if (sq) { g.s = 262; }
        const cols = [c.two, c.three, k.mix(c.bg, c.two, .45), k.mix(c.bg, c.accent, .22), c.accent], X = (i, w = 1) => k.mx(g.ox + i * g.s, w * g.s) + gap / 2, Y = j => g.oy + j * g.s + gap / 2, t = g.s - gap;
        const tile = (i, j) => { const X0 = X(i), Y0 = Y(j), q = i * 3 + j * 2, a = cols[q % 5], b = cols[(q + 1 + (i + j) % 3) % 5]; x.save(); k.rr(X0, Y0, t, t, 44, a); k.rr(X0, Y0, t, t, 44); x.clip(); x.fillStyle = b; const m = (i * 2 + j * 5 + i * j) % 6;
          if (m === 0) { x.beginPath(); x.arc(X0, Y0 + t, t, 0, 7); x.fill(); x.fillStyle = a; x.beginPath(); x.arc(X0, Y0 + t, t * .5, 0, 7); x.fill(); }
          if (m === 1) { k.circle(X0 + t / 2, Y0 + t / 2, t * .34, b); }
          if (m === 2) { for (const [u, v, s0] of [[0, 0, 0], [t, t, 1]]) { x.beginPath(); x.moveTo(X0 + u, Y0 + v); x.arc(X0 + u, Y0 + v, t * .98, 0, 7); if (!s0) x.save(), x.clip(); else x.fill(), x.restore(); } }
          if (m === 3) { for (let r = 0; r < 4; r++) k.rr(X0 + t * .14, Y0 + t * (.15 + r * .19), t * .72, t * .11, t * .055, b); }
          if (m === 4) { for (const [u, v] of [[.28, .28], [.72, .28], [.28, .72], [.72, .72]]) k.circle(X0 + t * u, Y0 + t * v, t * .15, b); }
          if (m === 5) { x.beginPath(); x.arc(X0 + t / 2, Y0 + t, t * .5, Math.PI, 0); x.fill(); x.beginPath(); x.arc(X0 + t / 2, Y0 + t * .5, t * .5, Math.PI, 0); x.fill(); } x.restore(); };
        for (let j = 0; j < g.rows; j++) for (let i = 0; i < g.n; i++) { if (i >= g.big[0] && i < g.big[0] + g.bw && j >= g.big[1] && j < g.big[1] + g.bh) continue; if (k.fmt === 'wd' && i === 4 && j % 2) continue; tile(i, j); }
        const bx = X(g.big[0], g.bw), by = Y(g.big[1]), bw = g.bw * g.s - gap, bh = g.bh * g.s - gap; x.save(); k.rr(bx, by, bw, bh, 64, k.mix(c.two, c.bg, .55)); x.clip(); k.circle(bx + bw / 2, by + bh * .66, bw * .42, c.two); k.rr(bx - 10, by + bh * .84, bw + 20, bh * .3, 0, k.mix(c.two, c.bg, .25)); x.restore();
        const two = !!k.doc.photos[1], base = by + bh * .93, dir = k.rtl ? 1 : -1; k.photo(0, { x: bx + bw / 2 - (two ? dir * bw * .17 : 0), base: base - bh * .02, w: bw * .56, h: bh * (k.fmt === 'wd' ? .92 : .96), shade: k.mix(c.two, '#140810', .7) }); if (two) k.photo(1, { x: bx + bw / 2 + dir * bw * .24, base, w: bw * .42, h: bh * .44, shade: k.mix(c.two, '#140810', .7) });
        const tx = k.mx(g.tx, g.tw), al = k.fmt === 'wd' ? 'start' : 'center';
        if (k.fmt === 'wd') { const run = y => { if (k.val('kicker')) y = k.pill('kicker', { x: tx, y, w: g.tw, size: 30, fill: c.three }).bottom + 22; y = k.text('title', { x: tx, y, w: g.tw, h: 330, size: 100, lines: 3 }).bottom + 14; y = k.text('sub', { x: tx, y, w: g.tw, size: 38, lines: 2, body: true }).bottom + 34; return k.pill('cta', { x: tx, y, w: g.tw, size: 40 }).bottom; }; const h = k.measure(() => run(0)); run(Math.max(110, (H - h) / 2 + 20)); k.brand({ x: tx, y: 44, w: g.tw, h: 52 }); return; }
        if (sq) { const a = k.pill('cta', { x: k.mx(60, 400), y: 900, w: 400, size: 36, at: 'end' }), w = 960 - a.w - 30, x0 = k.rtl ? 60 + a.w + 30 : 60, kb = k.val('kicker') ? k.pill('kicker', { x: x0, y: 796, w, size: 24, fill: c.three }).bottom + 2 : 800, tt = k.text('title', { x: x0, y: kb, w, h: 950 - kb, size: 62, lines: 2 }); k.text('sub', { x: x0, y: tt.bottom + 2, w, size: 32, lines: 1, body: true, min: 22 }); k.brand({ x: 60, y: 1022, w: 960, h: 40, size: 26, align: 'center' }); return; }
        let y = g.ty; if (k.val('kicker')) y = k.pill('kicker', { x: tx, y, w: g.tw, size: 30, at: 'center', fill: c.three }).bottom + 10; y = k.text('title', { x: tx, y, w: g.tw, h: 220, size: 92, lines: 2, align: 'center' }).bottom + 6; y = k.text('sub', { x: tx, y, w: g.tw, size: 38, lines: 1, body: true, align: 'center' }).bottom + 22; k.pill('cta', { x: tx, y, w: g.tw, size: 42, at: 'center' });
        k.brand(k.fmt === 'st' ? { x: 70, y: 128, w: 940, h: 60, align: 'center' } : { x: 70, y: 1282, w: 940, h: 42, size: 28, align: 'center' });
      } }
  ];
  const kinds = [['all', ['الكل', 'All']], ['product', ['بطاقة منتج', 'Product card']], ['offer', ['عرض', 'Offer']], ['new', ['وصل جديد', 'New in']], ['season', ['رمضان والعيد', 'Ramadan & Eid']], ['social', ['إنستغرام', 'Instagram']], ['banner', ['بنر المتجر', 'Store banner']], ['thanks', ['بطاقة شكر', 'Thank-you card']]];
  root.Designs = { list, scenes, kinds, kits: root.HindamKits || [], byId: Object.fromEntries(list.map(d => [d.id, d])) };
})(typeof self !== 'undefined' ? self : globalThis);
