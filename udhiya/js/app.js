/* Three homes share one animal. More for one means less for another, so the total never breaks. Data lives in config.js */
(function () {
  'use strict';
  var K = window.Kit, C = window.SITE || {}; if (!K || !C.animals) return;
  var ar = K.ar, rows = K.$$('#homes li'), kg = {}, cur = ar ? ' ر.س' : ' SAR', keys = rows.map(function (r) { return r.dataset.h; });
  function pick() { return K.$('[name=animal]:checked'); }

  function even() { var all = C.animals[pick().dataset.a].kg; keys.forEach(function (k, i) { kg[k] = Math.floor(all / 3) + (i < all % 3 ? 1 : 0); }); }
  function draw() {
    var a = C.animals[pick().dataset.a], text;
    rows.forEach(function (r) {
      var n = kg[r.dataset.h]; K.$('[data-kg]', r).textContent = n; K.$('img', r).style.setProperty('--k', (.58 + .42 * n / a.kg).toFixed(2));
      K.$('[data-step="-1"]', r).setAttribute('aria-disabled', String(n === 0)); K.$('[data-step="1"]', r).setAttribute('aria-disabled', String(n === a.kg));
    });
    var part = ar ? { home: ' لبيتك', kin: ' لأقاربك', many: ' للأسر المحتاجة' } : { home: ' for you', kin: ' for relatives', many: ' for families in need' };
    text = keys.filter(function (k) { return kg[k]; }).map(function (k, i) { return kg[k] + (i ? '' : ar ? ' كغ' : ' kg') + part[k]; }).join(ar ? '، ' : ', ');
    K.$('#an-i').src = 'img/a-' + pick().dataset.a + '.webp';
    K.$('#an-n').textContent = pick().value; K.$('#an-s').textContent = text;
    K.$('#f-s').value = text; K.$('[data-all]').textContent = a.kg; K.$('#f-t').value = a.price.toLocaleString('en-US') + cur;
    K.$$('[data-total]').forEach(function (x) { x.textContent = a.price.toLocaleString('en-US'); });
    /* No share for relatives, no question about them */
    K.$('#kin-f').hidden = kg.kin === 0; K.$('#kin').required = kg.kin > 0; K.$('#kin').disabled = kg.kin === 0;
  }
  rows.forEach(function (r) {
    K.$$('[data-step]', r).forEach(function (b) {
      b.addEventListener('click', function () {
        var me = r.dataset.h, up = b.dataset.step === '1', others = keys.filter(function (k) { return k !== me; });
        others.sort(function (x, y) { return up ? kg[y] - kg[x] : kg[x] - kg[y]; });
        var o = others[0]; if (up ? !kg[o] : !kg[me]) return;
        kg[me] += up ? 1 : -1; kg[o] += up ? -1 : 1; draw();
      });
    });
  });
  K.$$('[name=animal]').forEach(function (a) { a.addEventListener('change', function () { even(); draw(); }); });

  /* Countdown and closing day, both from the Eid date */
  function day(add) { var p = C.eid.split('-'); return new Date(+p[0], p[1] - 1, +p[2] + add); }
  function name(d) { return d.toLocaleDateString(ar ? 'ar-u-nu-latn-ca-gregory' : 'en-GB', { day: 'numeric', month: 'long' }); }
  var now = new Date(), left = Math.ceil((day(0) - now) / 864e5), shut = now >= day(1 - C.close);
  if (left <= 0) K.$('#left').textContent = ar ? 'عيدكم مبارك' : 'Eid mubarak';
  else K.$('#left').textContent = (ar ? 'العيد المتوقع ' + name(day(0)) + '، بعد ' + (left === 1 ? 'يوم' : left === 2 ? 'يومين' : left % 100 > 2 && left % 100 < 11 ? left + ' أيام' : left + ' يومًا') : 'Eid is expected on ' + name(day(0)) + ', in ' + left + (left === 1 ? ' day' : ' days'));
  K.$('#shut').textContent = shut ? (ar ? 'أُغلق الحجز لهذا العيد. تقبّل الله منكم.' : 'Booking for this Eid has closed. Eid mubarak.') : (ar ? 'الحجز مفتوح حتى ' + name(day(-C.close)) + '.' : 'Booking is open until ' + name(day(-C.close)) + '.');
  K.$('#go').disabled = shut; if (shut) { K.$('#go').textContent = ar ? 'أُغلق الحجز' : 'Booking is closed'; K.$('.bar').hidden = true; }
  even(); draw();
})();
