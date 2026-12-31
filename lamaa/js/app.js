/* The points on the car and the rows under it are one choice shown twice */
(function () {
  'use strict';
  var K = window.Kit, C = window.SITE || {}, S = C.services; if (!K || !S) return;
  var car = K.$('#car'), dots = K.$$('[data-part]'), boxes = K.$$('.rows input');

  function draw() {
    var kind = K.$('[name=kind]:checked'), big = kind.value === 'suv', m = big ? C.suv : { price: 1, min: 1 }, sum = 0, min = 0, names = [];
    boxes.forEach(function (b) {
      var s = S[b.value], p = Math.round(s.price * m.price / 5) * 5; K.$('[data-price="' + b.value + '"]').textContent = p;
      if (b.checked) { sum += p; min += Math.round(s.min * m.min / 5) * 5; names.push(b.dataset.name); }
    });
    dots.forEach(function (d) {
      var on = boxes.some(function (b) { return b.value === d.dataset.part && b.checked; }); d.setAttribute('aria-pressed', String(on));
      var a = d.getAttribute('data-' + kind.value).split(','), b = d.getAttribute('data-' + kind.value + '-m').split(',');
      d.style.cssText = '--X:' + a[0] + '%;--Y:' + a[1] + '%;--x:' + b[0] + '%;--y:' + b[1] + '%';
    });
    K.$('#car-d').srcset = 'img/' + kind.value + '.webp'; K.$('#car-m').src = 'img/' + kind.value + '-m.webp';
    K.$$('[data-total]').forEach(function (x) { x.textContent = sum; }); K.$('[data-min]').textContent = min;
    K.$$('[data-if]').forEach(function (x) { x.hidden = !names.length; }); K.$$('[data-none]').forEach(function (x) { x.hidden = names.length > 0; });
    var tl = K.$('#t-list'); tl.textContent = ''; names.forEach(function (n) { var s = document.createElement('span'); s.textContent = n; tl.appendChild(s); });
    var list = names.join(K.ar ? '، ' : ', ');
    K.$('#mini').textContent = names.length ? kind.dataset.name + ': ' + list : (K.ar ? 'لم تختر أي جزء بعد' : 'No part chosen yet');
    K.$('#f-car').value = kind.dataset.name; K.$('#f-parts').value = list;
    K.$('#f-total').value = sum + (K.ar ? ' ر.س، ' + min + ' دقيقة' : ' SAR, ' + min + ' minutes');
  }
  boxes.forEach(function (b) { b.addEventListener('change', draw); });
  K.$$('[name=kind]').forEach(function (r) { r.addEventListener('change', draw); });
  dots.forEach(function (d) {
    d.addEventListener('click', function () { boxes.forEach(function (b) { if (b.value === d.dataset.part) b.checked = !b.checked; }); draw(); });
  });
  K.$('#send').addEventListener('submit', function (e) {
    if (K.$('#f-parts').value) return;
    e.preventDefault(); e.stopImmediatePropagation(); K.say(K.ar ? 'اختر جزءًا واحدًا على الأقل من السيارة' : 'Choose at least one part of the car'); car.scrollIntoView({ block: 'center' });
  }, true);
  var now = new Date(); K.$('#day').min = now.getFullYear() + '-' + ('0' + (now.getMonth() + 1)).slice(-2) + '-' + ('0' + now.getDate()).slice(-2);
  draw();
})();
