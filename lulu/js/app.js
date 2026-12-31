/* Press a tooth, say what you feel, see the visit. Prices and lengths live in config.js */
(function () {
  'use strict';
  var K = window.Kit, C = window.SITE || {}, VISITS = C.visits; if (!K || !VISITS) return;
  var NAMES = K.ar
    ? ['', 'السن الأمامي الأول', 'السن الأمامي الثاني', 'الناب', 'الضاحك الأول', 'الضاحك الثاني', 'الضرس الأول', 'الضرس الثاني', 'ضرس العقل']
    : ['', 'First front tooth', 'Second front tooth', 'Canine', 'First premolar', 'Second premolar', 'First molar', 'Second molar', 'Wisdom tooth'];
  var arch = K.$('#arch'), img = K.$('img', arch), teeth = K.$$('[data-tooth]'), low = false, touched = false, on = K.$('.th[aria-pressed=true]'), sep = K.ar ? '، ' : ', ';
  function spot(t) { return t.getAttribute(low ? 'data-d' : 'data-u').split(',').map(Number); }

  /* Your right is always on the left of the picture, as a dentist sees it */
  function place(t) {
    var right = spot(t)[0] < 50;
    return K.ar ? 'الفك ' + (low ? 'السفلي' : 'العلوي') + '، جهة ' + (right ? 'اليمين' : 'اليسار') : (low ? 'Lower' : 'Upper') + ' jaw, ' + (right ? 'right' : 'left') + ' side';
  }
  function draw() {
    var r = K.$('[name=why]:checked'), v = VISITS[r.value];
    var name = on ? NAMES[on.dataset.tooth] : (K.ar ? 'نحدد السن معًا' : 'We find the tooth together'), where = on ? place(on) : (K.ar ? 'الفك ' + (low ? 'السفلي' : 'العلوي') : (low ? 'Lower' : 'Upper') + ' jaw');
    teeth.forEach(function (t) {
      var p = spot(t); t.style.left = p[0] + '%'; t.style.top = p[1] + '%';
      t.setAttribute('aria-pressed', String(t === on)); t.setAttribute('aria-label', NAMES[t.dataset.tooth] + sep + place(t));
    });
    K.$('#t-name').textContent = name; K.$('#t-in').textContent = on ? name : '؟?'[K.ar ? 0 : 1]; K.$('#t-where').textContent = where;
    K.$('#v-name').textContent = v[K.ar ? 'ar' : 'en']; K.$('#v-min').textContent = v.min; K.$('#v-price').textContent = v.price;
    var full = name + sep + where, visit = v[K.ar ? 'ar' : 'en'] + sep + v.price + (K.ar ? ' ر.س' : ' SAR');
    /* Send only what the patient really chose */
    if (!touched) return;
    K.$('#m-1').textContent = full; K.$('#m-2').textContent = visit;
    K.$('#f-tooth').value = full; K.$('#f-visit').value = visit; K.$('#f-why').value = r.parentNode.textContent.trim();
  }
  /* Front teeth are small, so the nearest tooth to the finger wins */
  arch.addEventListener('click', function (e) {
    if (e.detail) {
      var b = arch.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 100, y = (e.clientY - b.top) / b.height * 100, best = 9;
      teeth.forEach(function (t) { var p = spot(t), d = Math.hypot(p[0] - x, p[1] - y); if (d < best) { best = d; on = t; } });
    } else if (e.target.closest('.th')) on = e.target.closest('.th');
    touched = true; draw();
  });
  K.$('#dunno').addEventListener('click', function () { on = null; touched = true; draw(); });
  K.$$('[name=why]').forEach(function (r) { r.addEventListener('change', function () { touched = true; draw(); }); });
  K.$('#res .btn').addEventListener('click', function () { touched = true; draw(); });
  K.$$('[name=jaw]').forEach(function (r) {
    r.addEventListener('change', function () { low = r.value === 'd'; arch.classList.toggle('arch--d', low); img.src = 'img/arch' + (low ? '-d' : '') + '.webp'; draw(); });
  });

  /* A phone number in config.js turns the urgent link into a call */
  var u = K.$('#urgent');
  if (C.phone) { var c = u.cloneNode(true); c.removeAttribute('data-wa'); c.href = 'tel:' + C.phone; u.replaceWith(c); }

  /* From today on, and not on the closed day */
  var day = K.$('#day'), now = new Date();
  day.min = now.getFullYear() + '-' + ('0' + (now.getMonth() + 1)).slice(-2) + '-' + ('0' + now.getDate()).slice(-2);
  day.addEventListener('change', function () {
    if (day.value && new Date(day.value + 'T12:00').getDay() === C.closedDay) { day.value = ''; K.say(K.ar ? 'العيادة مغلقة في هذا اليوم. اختر يومًا آخر' : 'We are closed on that day. Please pick another'); }
  });
  draw();
})();
