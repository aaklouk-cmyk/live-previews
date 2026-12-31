/* The wheel turns to the hour you press; the week adds up its own price */
(function () {
  'use strict';
  var K = window.Kit, C = window.SITE || {}; if (!K || !C.day) return;
  var ar = K.ar, hero = K.$('.hero'), img = K.$('#wheel'), hrs = K.$$('[data-h]'), story = K.$$('[data-s]'), now = 2, turn = 90;

  /* Five parts of 72 degrees. The wheel always takes the short way round */
  function go(n) {
    var want = 72 * n - 54, d = ((want - turn) % 360 + 540) % 360 - 180; turn += d; now = n;
    img.style.transform = 'rotate(' + turn + 'deg)';
    hero.style.setProperty('--ground', hrs[n].dataset.ground);
    hrs.forEach(function (h, i) { h.setAttribute('aria-pressed', String(i === n)); });
    story.forEach(function (s, i) { s.classList.toggle('on', i === n); });
  }
  hrs.forEach(function (h, i) { h.addEventListener('click', function () { go(i); }); });
  /* A swipe on the wheel moves one hour */
  var from = null, box = K.$('.wheel');
  box.addEventListener('pointerdown', function (e) { from = e.clientX; box.setPointerCapture(e.pointerId); });
  box.addEventListener('pointercancel', function () { from = null; });
  box.addEventListener('pointerup', function (e) { if (from === null) return; var d = e.clientX - from; from = null; if (Math.abs(d) > 40) go((now + (d > 0 ? 1 : 4)) % 5); });
  /* Open on the visitor's own hour while the nursery is open */
  var t0 = new Date(), m0 = t0.getHours() * 60 + t0.getMinutes(), at = [450, 540, 630, 720, 780];
  go(m0 >= 450 && m0 < 840 ? at.filter(function (x) { return x <= m0; }).length - 1 : (C.start || 0));

  var days = K.$$('[data-day]');
  function week() {
    var on = days.filter(function (d) { return d.checked; }), t = K.$('[name=till]:checked'), sum = on.length * C.day[t.value];
    K.$('#days').style.setProperty('--h', t.value === '15' ? '92%' : '58%');
    K.$('#cost').textContent = sum.toLocaleString('en-US');
    K.$('#cost-n').textContent = on.length === 5 ? (ar ? 'كل الأسبوع' : 'The whole week') : on.length === 2 ? (ar ? 'يومان في الأسبوع' : '2 days a week') : on.length + (ar ? ' أيام في الأسبوع' : ' days a week');
    K.$('#f-plan').value = on.map(function (d) { return d.value; }).join(ar ? '، ' : ', ') + (ar ? '، حتى ' : ', until ') + t.dataset.name;
    K.$('#f-cost').value = sum.toLocaleString('en-US') + (ar ? ' ر.س' : ' SAR');
  }
  days.forEach(function (d) {
    d.addEventListener('change', function () {
      if (days.filter(function (x) { return x.checked; }).length < C.minDays) { d.checked = true; K.say(ar ? 'أقل عدد هو ' + (C.minDays === 2 ? 'يومان' : C.minDays + ' أيام') : 'The fewest is ' + C.minDays + ' days'); }
      week();
    });
  });
  K.$$('[name=till]').forEach(function (t) { t.addEventListener('change', week); }); week();

  /* Visits are from Sunday to Thursday */
  var on = K.$('#on'), t = new Date(); on.min = t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2);
  on.addEventListener('input', function () { var d = on.value && on.value >= on.min ? new Date(on.value + 'T12:00').getDay() : 0; on.setCustomValidity(d > 4 ? on.getAttribute('data-err') : ''); });
  on.addEventListener('blur', function () { if (on.validity.customError) K.say(on.getAttribute('data-err')); });
})();
