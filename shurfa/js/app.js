/* The lift: picking a floor changes the picture, the two homes and the visit form */
(function () {
  'use strict';
  var K = window.Kit, F = (window.SITE || {}).floors; if (!K || !F) return;
  var img = K.$('#tower'), homes = K.$$('[data-home]');
  function show(n) {
    var list = F[n], free = 0; if (!list) return;
    img.src = 'img/floor' + n + '.webp';
    img.alt = K.ar ? 'المبنى والطابق ' + n + ' ملوّن' : 'The building with floor ' + n + ' coloured';
    K.$('#fl-n').textContent = n;
    homes.forEach(function (h, i) {
      var ok = list[i].s === 'free'; if (ok) free++;
      h.classList.toggle('home--taken', !ok);
      K.$('[data-price]', h).textContent = Number(list[i].p).toLocaleString('en-US');
      K.$('[data-state]', h).textContent = K.ar ? (ok ? 'متاحة' : 'محجوزة') : (ok ? 'Available' : 'Reserved');
      K.$('[data-area]', h).textContent = list[i].m; K.$('[data-balcony]', h).textContent = list[i].b;
    });
    K.$('#fl-s').textContent = K.ar ? ['الشقتان محجوزتان', 'شقة واحدة متاحة', 'شقتان، وكلتاهما متاحة'][free] : ['Both homes are reserved', 'One home is available', 'Two homes, both available'][free];
    var t = (K.ar ? 'الطابق ' : 'Floor ') + n;
    K.$('#full-note').hidden = free > 0; K.$('#chosen').textContent = t; K.$('#pick-in').value = t;
  }
  K.$$('[name=floor]').forEach(function (r) {
    var full = (F[r.value] || []).every(function (h) { return h.s !== 'free'; });
    r.parentNode.classList.toggle('full', full);
    r.setAttribute('aria-label', (K.ar ? 'الطابق ' : 'Floor ') + r.value + (full ? (K.ar ? '، محجوز' : ', reserved') : ''));
    r.addEventListener('change', function () { show(r.value); }); });
  /* Load the other floors quietly, so the change is instant */
  window.addEventListener('load', function () { for (var i = 1; i < 8; i++) new Image().src = 'img/floor' + i + '.webp'; });
  var today = K.$('#d'); if (today) today.min = new Date().toISOString().slice(0, 10);
})();
