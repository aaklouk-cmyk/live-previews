/* The taste map: press a coffee or drag anywhere, and the nearest bag stands there */
(function () {
  'use strict';
  var K = window.Kit, C = window.SITE || {}; if (!K || !C.beans) return;
  var ar = K.ar, map = K.$('#map'), bag = K.$('#bag'), dots = K.$$('[data-c]'), now = K.$('[data-c][aria-pressed=true]'), cur = ar ? ' ر.س' : ' SAR';

  function price() {
    var s = K.$('[name=size]:checked').dataset.size, o = K.$('[name=often]:checked').dataset.often;
    return Math.round(C.beans[now.dataset.c] * (s === 'kilo' ? C.kilo : 1) * (o === 'repeat' ? C.repeat : 1)) * Number(K.$('[name=bags]:checked').value);
  }
  function draw() {
    var d = now.dataset, p = price();
    dots.forEach(function (x) { x.setAttribute('aria-pressed', String(x === now)); });
    ['--x', '--y'].forEach(function (v) { bag.style.setProperty(v, now.style.getPropertyValue(v)); }); bag.style.setProperty('--c', d.col);
    K.$('#bag-i').src = 'img/' + d.c + '.webp';
    K.$$('[data-n]').forEach(function (x) { x.textContent = d.name; }); K.$$('[data-o]').forEach(function (x) { x.textContent = d.from; });
    K.$$('[data-total]').forEach(function (x) { x.textContent = p; });
    var t = K.$('[data-t]'); t.textContent = ''; t.style.setProperty('--c', d.col);
    d.notes.split(ar ? / و(?=\S)/ : ', ').forEach(function (n) { var s = document.createElement('span'); s.textContent = n.toLowerCase(); t.appendChild(s); });
    K.$('#f-c').value = d.name + (ar ? '، ' : ', ') + d.from; K.$('#f-t').value = p + cur;
  }
  dots.forEach(function (d) { d.addEventListener('click', function () { now = d; draw(); }); });

  /* Dragging picks the nearest coffee */
  function near(e) {
    var best = null, far = Infinity;
    dots.forEach(function (d) { var b = d.getBoundingClientRect(), g = Math.hypot(b.left + b.width / 2 - e.clientX, b.top + 24 - e.clientY); if (g < far) { far = g; best = d; } });
    if (best !== now) { now = best; draw(); }
  }
  var down = false;
  /* A swipe up or down is only scrolling: we start after 10px sideways */
  var drag = false, sx = 0;
  map.addEventListener('pointerdown', function (e) { down = true; drag = false; sx = e.clientX; });
  window.addEventListener('pointermove', function (e) { if (!down) return; if (!drag && Math.abs(e.clientX - sx) < 10) return; drag = true; near(e); });
  map.addEventListener('click', function (e) { if (!e.target.closest('.dot')) near(e); });
  window.addEventListener('load', function () { dots.forEach(function (d) { new Image().src = 'img/' + d.dataset.c + '.webp'; }); });
  ['pointerup', 'pointercancel'].forEach(function (n) { window.addEventListener(n, function () { down = false; }); });

  /* Recipes follow the grind */
  var tabs = K.$$('[data-m]'), recs = K.$$('.rec dl');
  function recipe(i) { tabs.forEach(function (t, k) { t.setAttribute('aria-pressed', String(k === i)); }); recs.forEach(function (r, k) { r.classList.toggle('on', k === i); }); }
  tabs.forEach(function (t, i) { t.addEventListener('click', function () { recipe(i); }); });
  K.$('.card').addEventListener('change', function (e) { if (e.target.dataset.r) recipe(Number(e.target.dataset.r)); draw(); });
  var off = Math.round((1 - C.repeat) * 100); K.$('#off').textContent = ar ? 'الطلب المتكرر أقل بـ ' + off + '%، وتوقفه برسالة.' : 'Regular orders cost ' + off + '% less, and one message stops them.';
  draw();
})();
