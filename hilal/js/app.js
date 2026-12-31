/* Colour, length and the last order days */
(function () {
  'use strict';
  var K = window.Kit, C = window.SITE || {}; if (!K) return;
  /* Abaya length: the height it suits, in centimetres. الطول وما يناسبه */
  var FIT = { 50: [140, 146], 52: [147, 152], 54: [153, 157], 56: [158, 163], 58: [164, 168], 60: [169, 173], 62: [174, 179] };
  var root = document.documentElement, len = K.$('#len');

  function draw() {
    var c = K.$('[name=c]:checked'), n = Number(len.value), f = FIT[n], name = c.dataset.name;
    root.style.setProperty('--ground', c.dataset.ground);
    K.$('#aba2').src = 'img/' + c.value + '.webp';
    /* The picture shows length 56. Each step moves the hem a little */
    K.$$('.ab').forEach(function (l) { var on = l.contains(c); l.classList.toggle('ab--on', on); K.$('img', l).style.transform = 'scaleY(' + (on ? 1 + (n - 56) * .018 : 1) + ')'; });
    K.$$('[data-len]').forEach(function (x) { x.textContent = n; });
    K.$('#fit').textContent = K.ar ? 'يناسب من طولها بين ' + f[0] + ' و' + f[1] + ' سم' : 'Fits a height of ' + f[0] + ' to ' + f[1] + ' cm';
    len.setAttribute('aria-valuetext', n + (K.ar ? '، ' : ', ') + K.$('#fit').textContent);
    K.$('#m-c').textContent = K.$('#f-c').value = name; K.$('#f-l').value = n;
    K.$('#f-p').value = C.price + (K.ar ? ' ر.س' : ' SAR');
  }
  K.$$('[name=c]').forEach(function (r) { r.addEventListener('change', draw); });
  len.addEventListener('input', draw);
  K.$$('[data-price]').forEach(function (x) { if (C.price) x.textContent = C.price; });

  /* Dates from config.js */
  K.$$('[data-area]').forEach(function (li) {
    var p = String((C.lastOrder || {})[li.dataset.area] || '').split('-'), t = K.$('time', li); if (p.length !== 3) return;
    var d = new Date(+p[0], p[1] - 1, +p[2], 23, 59), shut = new Date() > d;
    li.classList.toggle('is-closed', shut); t.dateTime = p.join('-');
    t.textContent = shut ? (K.ar ? 'أُغلق الطلب' : 'Closed') : d.toLocaleDateString(K.ar ? 'ar-u-nu-latn-ca-gregory' : 'en-GB', { day: 'numeric', month: 'long' });
  });
  draw();
})();
