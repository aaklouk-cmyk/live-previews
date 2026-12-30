/* The box: pieces drop into the first empty slot, a filled slot empties when pressed */
(function () {
  'use strict';
  var K = window.Kit, C = window.SITE || {}; if (!K) return;
  var size = 12, box = [], slots = K.$$('[data-slot]'), pcs = K.$$('[data-piece]'), names = {};
  pcs.forEach(function (p) { names[p.dataset.piece] = p.dataset.name; });
  function price() { return (C.boxPrice || {})[size] || 0; }
  function fee() { return (C.delivery || {})[K.$('[data-ship]:checked').dataset.ship] || 0; }
  function count(id) { return box.slice(0, size).filter(function (x) { return x === id; }).length; }
  function draw() {
    var used = 0;
    slots.forEach(function (s, i) {
      var id = i < size ? box[i] : null, img = s.firstElementChild, n = i + 1; if (id) used++;
      if ((s.dataset.id || '') !== (id || '')) {
        if (img) img.remove();
        if (id) { img = new Image(420, 420); img.src = 'img/' + id + '.webp'; img.alt = ''; s.appendChild(img); }
        s.dataset.id = id || '';
      }
      s.setAttribute('aria-label', K.ar ? 'خانة ' + n + (id ? '، ' + names[id] + '، اضغط لإزالتها' : ' فارغة') : 'Slot ' + n + (id ? ', ' + names[id] + ', press to take out' : ', empty'));
    });
    var left = size - used, list = pcs.map(function (p) {
      var n = count(p.dataset.piece), em = K.$('[data-n]', p); em.textContent = n; em.hidden = !n;
      return n ? n + ' × ' + p.dataset.name : '';
    }).filter(Boolean);
    K.$('#left').textContent = left;
    K.$('.box').classList.toggle('box--24', size === 24);
    K.$$('[data-total]').forEach(function (t) { t.textContent = price() + fee(); });
    K.$('#ready').classList.toggle('is-ready', left === 0);
    K.$('#f-total').value = price() + ' + ' + fee() + ' = ' + (price() + fee()) + (K.ar ? ' ر.س' : ' SAR');
    K.$('#mini').textContent = left ? (K.ar ? 'علبة ' + size + ' حبة، باقي ' + left : 'A box of ' + size + ', ' + left + ' left') : (K.ar ? 'علبتك جاهزة: ' + list.join('، ') : 'Your box is ready: ' + list.join(', '));
    K.$('#f-box').value = size + (K.ar ? ' حبة، ' + price() + ' ر.س' : ' pieces, ' + price() + ' SAR');
    K.$('#f-items').value = list.join(K.ar ? '، ' : ', ');
    return left;
  }
  function add(id) {
    for (var i = 0; i < size; i++) if (!box[i]) { box[i] = id; return true; }
    K.say(K.ar ? 'امتلأت العلبة. اضغط على حبة لتزيلها' : 'The box is full. Press a piece to take it out'); return false;
  }
  pcs.forEach(function (p) { p.addEventListener('click', function () {
    if (add(p.dataset.piece)) { var l = K.$('#last'); l.hidden = false; l.textContent = p.dataset.name + ': ' + K.$('small', p).textContent; }
    draw();
  }); });
  slots.forEach(function (s, i) { s.addEventListener('click', function () { box[i] = null; draw(); }); });
  K.$('[data-mix]').addEventListener('click', function () { for (var i = 0; i < size; i++) if (!box[i]) box[i] = pcs[i % pcs.length].dataset.piece; draw(); });
  K.$('[data-clear]').addEventListener('click', function () { box = []; draw(); });
  K.$$('[data-ship]').forEach(function (r) { r.addEventListener('change', draw); });
  K.$$('[data-fee]').forEach(function (x) { if (C.delivery) x.textContent = C.delivery[x.dataset.fee]; });
  K.$$('[name=size]').forEach(function (r) {
    r.addEventListener('change', function () { size = Number(r.value); draw(); });
    var b = K.$('[data-p="' + r.value + '"]'); if (b && C.boxPrice) b.textContent = C.boxPrice[r.value];
  });

  /* The card, live */
  var to = K.$('#to'), msg = K.$('#msg');
  function card() { K.$('#p-to').textContent = to.value; K.$('#p-msg').textContent = msg.value; K.$('#f-to').value = to.value; K.$('#f-msg').value = msg.value; }
  to.addEventListener('input', card); msg.addEventListener('input', card); card();

  /* The last order day comes from config.js */
  var p = String(C.lastOrder || '').split('-');
  if (p.length === 3) {
    var last = new Date(+p[0], p[1] - 1, +p[2], 23, 59), t = last.toLocaleDateString(K.ar ? 'ar-u-nu-latn-ca-gregory' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    K.$('#due').textContent = new Date() > last ? (K.ar ? 'أُغلق طلب ما قبل العيد. ما تطلبه الآن يصل بعده.' : 'Orders before Eid are closed. New orders arrive after it.') : (K.ar ? 'للتوصيل قبل العيد اطلب حتى ' + t + '.' : 'To receive it before Eid, order by ' + t + '.');
  }
  /* The box leaves tomorrow at the earliest: next day in the city, one day more elsewhere */
  function firstDay() {
    var d = new Date(); d.setDate(d.getDate() + (K.$('[data-ship]:checked').dataset.ship === 'far' ? 2 : 1));
    K.$('#day').min = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  K.$$('[data-ship]').forEach(function (r) { r.addEventListener('change', firstDay); }); firstDay();

  /* The bar leads to the card first, then to the order */
  var bar = K.$('#ready'), next = K.$('#next');
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
    var on = es[0].isIntersecting; bar.classList.toggle('bar--off', on);
    if (on || es[0].boundingClientRect.top < 0) { next.href = '#order'; next.textContent = K.ar ? 'أكمل الطلب' : 'Finish the order'; }
  }).observe(K.$('.card'));
  K.$('#send').addEventListener('submit', function (e) {
    var left = draw(); if (!left) return;
    e.preventDefault(); e.stopImmediatePropagation();
    K.say(K.ar ? 'باقي ' + left + ' في علبتك. املأها أو اضغط «نوّعها لي»' : left + ' slots are empty. Fill them or press Mix it for me');
    K.$('#slots').scrollIntoView({ block: 'center' });
  }, true);
  draw();
})();
