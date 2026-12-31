/* The visitor picks sessions, writes a name, and the ticket follows. Dates and prices live in config.js */
(function () {
  'use strict';
  var K = window.Kit, C = window.SITE || {}; if (!K || !C.prices) return;
  var ar = K.ar, ses = K.$$('[data-ses]'), tabs = K.$$('[data-d]'), days = K.$$('[data-day]'), name = K.$('#name'), cur = ar ? ' ر.س' : ' SAR';
  function day(s, end) { var p = s.split('-'); return end ? new Date(+p[0], p[1] - 1, +p[2], 23, 59) : new Date(+p[0], p[1] - 1, +p[2]); }
  var early = new Date() <= day(C.early, true), start = day(C.date);
  function many(n) { return ar ? (n === 1 ? 'جلسة واحدة' : n === 2 ? 'جلستان' : n > 10 ? n + ' جلسة' : n + ' جلسات') : n + (n === 1 ? ' session' : ' sessions'); }

  function open(d) { tabs.forEach(function (t) { t.setAttribute('aria-pressed', String(t.dataset.d === d)); }); days.forEach(function (x) { x.hidden = x.dataset.day !== d; }); }
  tabs.forEach(function (t) { t.addEventListener('click', function () { open(t.dataset.d); }); }); open('1');

  function draw() {
    var on = ses.filter(function (s) { return s.checked; }), kind = K.$('[name=kind]:checked'), pair = C.prices[kind.dataset.kind], p = pair[early ? 0 : 1];
    K.$('#t-count').textContent = many(on.length); K.$('#b-n').textContent = many(on.length);
    K.$('#t-kind').textContent = kind.value; K.$('#t-name').textContent = name.value.trim() || (ar ? 'اسمك هنا' : 'Your name here');
    K.$('#f-plan').value = on.map(function (s) { return s.value; }).join(ar ? '، ' : ', ');
    K.$('#f-price').value = p.toLocaleString('en-US') + cur;
  }
  /* Two sessions at the same hour: the newer choice wins, and we say so */
  ses.forEach(function (s) {
    s.addEventListener('change', function () {
      if (s.checked) ses.forEach(function (o) { if (o !== s && o.checked && o.dataset.at === s.dataset.at) { o.checked = false; K.say(ar ? 'جلستان في الوقت نفسه، فأبقينا آخر اختيار لك.' : 'Two sessions at the same time, so we kept your last pick.'); } });
      if (s.checked && K.$('[name=kind]:checked').dataset.kind === 'one' && ses.some(function (o) { return o.checked && o.dataset.at[0] !== s.dataset.at[0]; })) {
        K.$('[data-kind=two]').checked = true; K.say(ar ? 'اخترت من اليومين، فصارت التذكرة ليومين' : 'You picked from both days, so the ticket is now for two days');
      }
      draw();
    });
  });
  K.$$('[name=kind]').forEach(function (k) {
    k.addEventListener('change', function () {
      if (k.dataset.kind === 'one') {
        var d = K.$('[data-d][aria-pressed=true]').dataset.d; ses.forEach(function (o) { if (o.dataset.at[0] !== d) o.checked = false; });
        K.say(ar ? 'أبقينا جلسات اليوم المفتوح فقط' : 'We kept the sessions of the open day only');
      }
      draw();
    });
  }); name.addEventListener('input', draw);

  K.$$('[data-pr]').forEach(function (x) { x.textContent = C.prices[x.dataset.pr][early ? 0 : 1].toLocaleString('en-US'); });
  var last = day(C.early).toLocaleDateString(ar ? 'ar-u-nu-latn-ca-gregory' : 'en-GB', { day: 'numeric', month: 'long' });
  K.$('#early').textContent = (early ? (ar ? 'السعر المبكر حتى ' + last + '. ' : 'Early bird price until ' + last + '. ') : '') + (ar ? 'الأسعار بالريال السعودي.' : 'Prices in SAR.');
  var left = Math.ceil((start - new Date()) / 864e5);
  if (left > 0) K.$('#count').textContent = ar ? 'الخميس والجمعة، بقي ' + (left === 1 ? 'يوم واحد' : left === 2 ? 'يومان' : left <= 10 ? left + ' أيام' : left + ' يومًا') : 'Thursday and Friday, ' + left + (left === 1 ? ' day' : ' days') + ' to go';
  draw();
})();
