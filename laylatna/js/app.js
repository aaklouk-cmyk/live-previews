/* The envelope, the countdown, the calendar file and the reply */
(function () {
  'use strict';
  var K = window.Kit, C = window.SITE || {}; if (!K) return;
  var env = K.$('#env'), seal = K.$('#seal'), at = new Date(C.weddingAt || NaN), KEY = 'laylatna-open';

  /* Shut on the first visit only. A guest who comes back for the address sees the card at once. */
  var seen = false; try { seen = sessionStorage.getItem(KEY) === '1'; } catch (e) { /* private window */ }
  function open() {
    env.classList.remove('is-shut'); env.classList.add('is-open'); seal.setAttribute('aria-hidden', 'true'); seal.tabIndex = -1;
    try { sessionStorage.setItem(KEY, '1'); } catch (e) { /* private window */ }
  }
  if (seen || location.hash) open(); else env.classList.add('is-shut');
  seal.addEventListener('click', function () { open(); });

  /* The Hijri date under the Gregorian one. Check it against the calendar you follow */
  if (!isNaN(at)) try { K.$('#hijri').textContent = at.toLocaleDateString((K.ar ? 'ar' : 'en') + '-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }).replace(/\s?(هـ|AH)$/, ''); } catch (e) { /* the written date stays */ }

  /* Countdown, with the right plural */
  function word(n, w, en) { return K.ar ? w[n === 1 ? 0 : n === 2 ? 1 : n > 2 && n < 11 ? 2 : 3] : en + (n === 1 ? '' : 's'); }
  function tick() {
    var left = at - Date.now(), box = K.$('#count'); if (!(left > 0)) { box.hidden = true; return; }
    var d = Math.floor(left / 864e5), h = Math.floor(left % 864e5 / 36e5); box.hidden = false;
    K.$('[data-d]').textContent = d; K.$('[data-h]').textContent = h;
    K.$('[data-dw]').textContent = word(d, ['يوم', 'يومان', 'أيام', 'يومًا'], 'day'); K.$('[data-hw]').textContent = word(h, ['ساعة', 'ساعتان', 'ساعات', 'ساعة'], 'hour');
  }
  tick(); setInterval(tick, 60000);

  /* A calendar file every phone understands */
  K.$('#cal').addEventListener('click', function () {
    if (isNaN(at)) return;
    var z = function (d) { return d.toISOString().replace(/[-:]|\.\d+/g, ''); };
    var text = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Laylatna//EN', 'BEGIN:VEVENT', 'UID:' + z(at) + '@laylatna', 'DTSTAMP:' + z(new Date()), 'DTSTART:' + z(at), 'DTEND:' + z(new Date(+at + 144e5)),
      'SUMMARY:' + document.title.split('|').pop().trim(), 'LOCATION:' + K.$('#p-h').textContent, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/calendar' })); a.download = 'laylatna.ics'; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  });

  var map = K.$('#map');
  if (/^https:\/\//.test(C.mapLink || '')) { map.href = C.mapLink; map.target = '_blank'; map.rel = 'noopener'; }
  else map.addEventListener('click', function (e) { e.preventDefault(); K.say(K.ar ? 'ضع رابط الموقع في ملف js/config.js' : 'Add the map link in js/config.js'); });

  var by = String(C.replyBy || '').split('-');
  if (by.length === 3) {
    var day = new Date(+by[0], by[1] - 1, +by[2]).toLocaleDateString(K.ar ? 'ar-u-nu-latn-ca-gregory' : 'en-GB', { day: 'numeric', month: 'long' });
    K.$('#by').textContent = K.ar ? 'نرتّب الطاولات في ' + day + '، فأخبرونا قبلها.' : 'We set the tables on ' + day + ', so please reply before then.';
  }

  /* Guests who are not coming do not need a number */
  var many = K.$('#many'), how = K.$('#how');
  function count() { return Math.max(1, Math.min(10, parseInt(many.value, 10) || 1)); }
  K.$$('[data-step]').forEach(function (b) { b.addEventListener('click', function () { many.value = Math.max(1, Math.min(10, count() + Number(b.dataset.step))); }); });
  many.addEventListener('change', function () { many.value = count(); });
  K.$$('[name=yn]').forEach(function (r, i) { r.addEventListener('change', function () { how.hidden = i === 1; many.name = i === 1 ? '' : 'many'; }); });
})();
