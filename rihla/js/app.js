/* The coach drives to the stop you press, and the price follows room and people */
(function () {
  'use strict';
  var K = window.Kit, C = window.SITE || {}; if (!K || !C.path) return;
  var bus = K.$('#bus'), stops = K.$$('[data-stop]'), plan = K.$$('[data-plan]'), wide = window.matchMedia('(min-width:760px)'), calm = window.matchMedia('(prefers-reduced-motion:reduce)');
  var now = 0, at = 0, timer;

  function road() { return C.path[wide.matches ? 'wide' : 'phone']; }
  function put(i) { var r = road(), a = r[Math.floor(i)], b = r[Math.min(r.length - 1, Math.ceil(i))], t = i % 1; bus.style.left = a[0] + (b[0] - a[0]) * t + '%'; bus.style.top = a[1] + (b[1] - a[1]) * t + '%'; }
  function drive(to) {
    cancelAnimationFrame(timer);
    var from = at, last = null, time = Math.min(1800, 500 + Math.abs(to - from) * 45);
    if (calm.matches || from === to) { at = to; put(at); return; }
    timer = requestAnimationFrame(function step(ms) {
      last = last === null ? ms : last; var t = Math.min(1, (ms - last) / time); t = t * t * (3 - 2 * t);
      at = from + (to - from) * t; put(at); if (t < 1) timer = requestAnimationFrame(step);
    });
  }
  function show(n) {
    now = Math.max(0, Math.min(plan.length - 1, n));
    stops.forEach(function (s, i) { s.setAttribute('aria-pressed', String(i === now)); });
    plan.forEach(function (p, i) { p.classList.toggle('on', i === now); });
    K.$('[data-go="-1"]').disabled = now === 0; K.$('[data-go="1"]').disabled = now === plan.length - 1;
    drive(now * 10);
  }
  stops.forEach(function (s, i) { s.addEventListener('click', function () { show(i); }); });
  K.$$('[data-go]').forEach(function (b) { b.addEventListener('click', function () { show(now + Number(b.dataset.go)); }); });
  window.addEventListener('resize', function () { put(at); });
  put(0); show(0);

  /* Departures come from config.js; full and past dates cannot be chosen */
  var box = K.$('#dates'), first = true;
  if (C.trips) {
    box.textContent = '';
    C.trips.forEach(function (t) {
      var p = t.date.split('-'), d = new Date(+p[0], p[1] - 1, +p[2], 23, 59), l = document.createElement('label'), i = document.createElement('input'), s = document.createElement('span');
      if (d < new Date()) return;
      i.type = 'radio'; i.name = 'trip'; i.disabled = !!t.full; if (!t.full && first) { i.checked = true; first = false; }
      i.value = s.textContent = d.toLocaleDateString(K.ar ? 'ar-u-nu-latn-ca-gregory' : 'en-GB', { day: 'numeric', month: 'long' });
      l.append(i, s); box.appendChild(l);
    });
  }

  /* Cities come from config.js */
  var city = K.$('#city'), names = (C.cities || {})[K.ar ? 'ar' : 'en'];
  if (names) { city.textContent = ''; names.forEach(function (n) { var o = document.createElement('option'); o.textContent = n; city.appendChild(o); }); }

  var many = K.$('#many');
  function count() { return Math.max(1, Math.min(20, parseInt(many.value, 10) || 1)); }
  function draw() {
    var room = K.$('[data-room]:checked').dataset.room, sum = count() * C.rooms[room], trip = K.$('[name=trip]:checked'), cur = K.ar ? ' ر.س' : ' SAR';
    K.$$('[data-p]').forEach(function (x) { x.textContent = C.rooms[x.dataset.p].toLocaleString('en-US'); });
    K.$('[data-total]').textContent = sum.toLocaleString('en-US'); K.$('#f-total').value = sum.toLocaleString('en-US') + cur;
    K.$('#f-date').value = trip ? trip.value : (K.ar ? 'أي موعد متاح' : 'Any open date');
  }
  K.$$('[data-step]').forEach(function (b) { b.addEventListener('click', function () { many.value = Math.max(1, Math.min(20, count() + Number(b.dataset.step))); draw(); }); });
  many.addEventListener('change', function () { many.value = count(); draw(); });
  K.$('#send').addEventListener('change', draw); draw();
})();
