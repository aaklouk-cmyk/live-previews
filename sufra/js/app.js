/* Booking board: full days, the Gregorian date, guests and the total */
(function () {
  'use strict';
  var K = window.Kit, C = window.SITE || {}, f = document.getElementById('book'); if (!K || !f) return;
  var guests = K.$('#guests'), total = K.$('#total'), totalIn = K.$('#total-in'), days = K.$$('[name=day]', f);

  (C.fullDays || []).forEach(function (n) { if (days[n - 1]) { days[n - 1].disabled = true; days[n - 1].checked = false; } });
  if (!K.$('[name=day]:checked', f)) { var free = days.filter(function (d) { return !d.disabled; })[0]; if (free) free.checked = true; }

  function count() {
    var t = guests.value.replace(/[٠-٩]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(c); });
    return Math.max(1, Math.min(12, parseInt(t, 10) || 1));
  }
  function run() {
    var sit = K.$('[name=sit]:checked', f), day = K.$('[name=day]:checked', f), sum = count() * Number(sit.dataset.price);
    total.textContent = sum.toLocaleString('en-US');
    totalIn.value = sum.toLocaleString('en-US') + (K.ar ? ' ر.س' : ' SAR');
    if (!day) return;
    K.$('#day-text').textContent = day.value + (K.ar ? ' رمضان' : ' Ramadan');
    var p = String(C.ramadanStart || '').split('-');
    if (p.length === 3) {
      var date = new Date(+p[0], p[1] - 1, +p[2] + Number(day.value) - 1);
      var text = date.toLocaleDateString(K.ar ? 'ar-u-nu-latn-ca-gregory' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
      if (sit.dataset.night) { /* suhoor falls before dawn, so name the night too */
        var eve = new Date(+date); eve.setDate(eve.getDate() - 1);
        eve = eve.toLocaleDateString(K.ar ? 'ar-u-nu-latn' : 'en-GB', { weekday: 'long' });
        text = K.ar ? 'ليلة ' + eve + '، فجر ' + text : eve + ' night, before dawn on ' + text;
      }
      K.$('#day-date').textContent = text;
      day.setAttribute('data-value', day.value + (K.ar ? ' رمضان، ' : ' Ramadan, ') + text);
    }
  }
  K.$$('[data-step]', f).forEach(function (b) {
    b.addEventListener('click', function () {
      var n = count() + Number(b.dataset.step);
      if (n > 12) K.say(K.ar ? 'أكثر من 12 ضيفًا؟ راسلنا لنجهّز لكم مجلسًا' : 'More than 12 guests? Message us for a private room');
      guests.value = Math.max(1, Math.min(12, n)); run();
    });
  });
  guests.addEventListener('change', function () { guests.value = count(); run(); });
  f.addEventListener('change', run); run();

  var map = K.$('#map');
  if (/^https:\/\//.test(C.mapLink || '')) { map.href = C.mapLink; map.target = '_blank'; map.rel = 'noopener'; }
  else map.addEventListener('click', function (e) { e.preventDefault(); K.say(K.ar ? 'ضع رابط الموقع في ملف js/config.js' : 'Add the map link in js/config.js'); });
})();
