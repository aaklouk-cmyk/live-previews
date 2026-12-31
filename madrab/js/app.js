/* The chosen hour lights the court, sets the price and fills the booking */
(function () {
  'use strict';
  var K = window.Kit, C = window.SITE || {}; if (!K || !C.price) return;
  var ar = K.ar, hero = K.$('.hero'), days = K.$$('#days input'), hours = K.$$('#hours input'), places = K.$$('[data-p]'), cur = ar ? ' ر.س' : ' SAR';
  function all(s, v) { K.$$(s).forEach(function (x) { x.textContent = v; }); }
  function two(n) { return (n < 10 ? '0' : '') + n; }

  /* The next five days, from today */
  var now = new Date();
  days.forEach(function (d, i) {
    var t = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i), loc = ar ? 'ar-u-ca-gregory-nu-latn' : 'en-GB', box = d.nextElementSibling;
    var name = i === 0 ? (ar ? 'اليوم' : 'Today') : t.toLocaleDateString(loc, { weekday: ar ? 'long' : 'short' });
    d._t = t; d._n = name; d._k = key(t);
    box.innerHTML = ''; var b = document.createElement('b'); b.textContent = t.getDate(); box.appendChild(document.createTextNode(i ? name.replace(/^ال/, '') : name)); box.appendChild(b);
  });
  function key(t) { return t.getFullYear() + '-' + two(t.getMonth() + 1) + '-' + two(t.getDate()); }
  function clock(h) { return h % 12 || 12; }
  function part(h) { return ar ? (h === 24 ? '\u00a0ليلًا' : h < 12 ? '\u00a0صباحًا' : '\u00a0مساءً') : (h < 12 || h === 24 ? '\u00a0am' : '\u00a0pm'); }

  /* Hours that are taken, or gone today, can't be pressed */
  function open(day, h) { var taken = (C.taken && C.taken[day._k]) || [], weekly = (C.weekly && C.weekly[day._t.getDay()]) || []; return taken.indexOf(h) < 0 && weekly.indexOf(h) < 0 && !(day === days[0] && h <= now.getHours()); }
  function free() {
    /* A taken hour gives way to the nearest free one */
    var day = days.filter(function (d) { return d.checked; })[0], was = hours.filter(function (x) { return x.checked; })[0], want = was ? Number(was.dataset.h) : C.sunset - 1;
    hours.forEach(function (x) { x.disabled = !open(day, Number(x.dataset.h)); });
    if (!was || was.disabled) {
      if (was) was.checked = false;
      var f = hours.filter(function (x) { return !x.disabled; }).sort(function (a, b) { return Math.abs(a.dataset.h - want) - Math.abs(b.dataset.h - want); });
      if (f[0]) f[0].checked = true;
    }
  }

  function draw() {
    var day = days.filter(function (d) { return d.checked; })[0], x = hours.filter(function (i) { return i.checked; })[0], full = !x, h = x ? Number(x.dataset.h) : 0;
    var late = h >= C.sunset, price = late ? C.price.evening : C.price.day, n = places.filter(function (p) { return p.getAttribute('aria-pressed') !== 'false'; }).length;
    if (!full) hero.classList.toggle('dark', late);
    var m = K.$('meta[name=theme-color]'); if (m) m.content = hero.classList.contains('dark') ? '#1B0A0C' : '#FF7E60';
    K.$('#at').textContent = full ? (ar ? 'في يوم آخر' : 'another day') : (ar ? 'الساعة ' : 'at ') + clock(h);
    all('[data-h]', full ? '' : clock(h) + (ar ? '' : part(h)));
    all('[data-each]', full ? 0 : Math.round(price / 4));
    var when = full ? (ar ? day._n + '، لا ساعات فارغة' : day._n + ', no free hours') : ar ? day._n + '، الساعة ' + clock(h) + part(h) : day._n + ' at ' + clock(h) + part(h);
    /* Midnight belongs to the evening before it, and the message carries the real date */
    var T = day._t, real = h === 24 ? new Date(T.getFullYear(), T.getMonth(), T.getDate() + 1) : T;
    if (h === 24) when = day === days[0] ? (ar ? 'الليلة، منتصف الليل' : 'Tonight at midnight') : (ar ? day._n + '، منتصف الليل' : day._n + ' night at midnight');
    K.$('#when').textContent = when; K.$('#f-w').value = full ? '' : when + ' (' + key(real) + ' ' + two(h % 24) + ':00)';

    /* The four places */
    places.forEach(function (p, i) { var on = p.getAttribute('aria-pressed') !== 'false'; K.$('b', p).textContent = i === 0 ? (ar ? 'أنت' : 'You') : on ? (ar ? 'معكم' : 'In') : (ar ? 'ناقص' : 'Open'); });
    var say = ar ? { 4: 'اكتمل العدد. الملعب لكم وحدكم.', 3: 'أنتم ثلاثة، ونجد لكم الرابع، ويدفع حصته.', 2: 'أنتما اثنان، ونجد لكما اثنين، وكل واحد يدفع حصته.', 1: 'أنت وحدك؟ نجد لك ثلاثة، وكل واحد يدفع حصته.' } : { 4: 'All four are in. The court is just for you.', 3: 'There are three of you. We will find a fourth, who pays their own share.', 2: 'There are two of you. We will find two more, who pay their own share.', 1: 'On your own? We will find three players, who pay their own share.' };
    K.$('#say').textContent = say[n]; K.$('#lvl').classList.toggle('off', n === 4); K.$$('#lvl input').forEach(function (i) { i.disabled = n === 4; });
    K.$('#f-p').value = n === 4 ? (ar ? 'أربعة' : 'Four') : ar ? n + '، وناقص ' + (4 - n) : n + ', looking for ' + (4 - n);

    /* You pay for your own places, the club's players pay for theirs */
    var court = Math.round(price * n / 4), sum = court, list = [], bits = [(ar ? 'الملعب ' : 'Court ') + court + cur];
    K.$$('[data-x]').forEach(function (r) {
      var q = r._q || 0, e = C.extras[r.dataset.x]; K.$('output', r).textContent = q; K.$('[data-s="-1"]', r).setAttribute('aria-disabled', String(!q)); K.$('[data-s="1"]', r).setAttribute('aria-disabled', String(q >= e[1])); K.$('[data-c]', r).textContent = e[0];
      if (q) { sum += q * e[0]; list.push(K.$('h3', r).textContent + ' ' + q); bits.push(K.$('h3', r).textContent + ' ' + q * e[0] + cur); }
    });
    if (full) { sum = 0; bits = []; }
    all('[data-total]', sum); K.$('#sub').textContent = bits.join(ar ? '، ' : ', '); K.$('#f-x').value = list.join(ar ? '، ' : ', '); K.$('#f-t').value = sum + cur; K.$('#f [type=submit]').disabled = full;
  }
  places.forEach(function (p, i) { if (i) p.addEventListener('click', function () { p.setAttribute('aria-pressed', String(p.getAttribute('aria-pressed') !== 'true')); draw(); }); });
  K.$$('[data-x]').forEach(function (r) { K.$$('[data-s]', r).forEach(function (b) { b.addEventListener('click', function () { r._q = Math.max(0, Math.min(C.extras[r.dataset.x][1], (r._q || 0) + Number(b.dataset.s))); draw(); }); }); });
  days.forEach(function (d) { d.addEventListener('change', function () { free(); draw(); }); });
  hours.forEach(function (d) { d.addEventListener('change', draw); });
  all('[data-pd]', C.price.day); all('[data-pe]', C.price.evening); all('[data-ss]', clock(C.sunset));
  free(); if (days[0].checked && hours.every(function (x) { return x.disabled; })) { days[1].checked = true; free(); }
  draw();
})();
