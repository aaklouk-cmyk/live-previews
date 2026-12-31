/* Chair, services, day and hour: the ticket adds itself up. Hours and prices live in config.js */
(function () {
  'use strict';
  var K = window.Kit, C = window.SITE || {}; if (!K || !C.barbers) return;
  var ar = K.ar, X = { salem: 17, fahd: 50, yasser: 83 }, sep = ar ? '، ' : ', ', cur = ar ? ' ر.س' : ' SAR';
  var card = false, day = 0, hour = 17, days = K.$('#days'), hours = K.$('#hours');

  function clock(h) {
    if (h === 24) return ar ? '12 ليلًا' : 'midnight';
    return ar ? (h - 12 || 12) + (h < 15 ? ' ظهرًا' : ' مساءً') : (h - 12 || 12) + ' pm';
  }
  function dateOf(n) { var d = new Date(); d.setDate(d.getDate() + n); return d; }
  function dayName(n) { return n === 0 ? (ar ? 'اليوم' : 'Today') : n === 1 ? (ar ? 'غدًا' : 'Tomorrow') : dateOf(n).toLocaleDateString(ar ? 'ar-u-nu-latn-ca-gregory' : 'en-GB', { weekday: 'long' }); }
  function chip(box, name, value, text, on, off) {
    var l = document.createElement('label'), i = document.createElement('input'), s = document.createElement('span');
    i.type = 'radio'; i.name = name; i.value = value; i.checked = on; i.disabled = off; s.textContent = text; l.append(i, s); box.appendChild(l);
  }

  /* Hours that still leave enough time before closing, for a day and a number of minutes */
  function openHours(n, b, min) {
    var out = [], now = new Date(); if (dateOf(n).getDay() === b.off) return out;
    for (var h = b.from; h * 60 + Math.max(min, 1) <= b.to * 60; h++) if (n > 0 || h > now.getHours()) out.push(h);
    return out;
  }

  function draw() {
    var id = K.$('[name=barber]:checked').value, b = C.barbers[id], name = b[ar ? 'ar' : 'en'], min = 0, sum = 0, list = K.$('#t-list');
    K.$('#glow').style.left = X[id] + '%';
    K.$('#w-name').textContent = K.$('#t-who').textContent = K.$('#f-who').value = name;
    K.$('#w-for').textContent = b[ar ? 'forAr' : 'forEn'];
    K.$('#w-h').textContent = ar ? 'من ' + clock(b.from) + ' إلى ' + clock(b.to) : clock(b.from) + ' to ' + clock(b.to);

    list.textContent = '';
    function line(a, p) { var li = document.createElement('li'), s = document.createElement('span'), t = document.createElement('span'); s.textContent = a; t.textContent = p; li.append(s, t); list.appendChild(li); }
    K.$$('[data-s]').forEach(function (s) {
      var v = C.services[s.dataset.s]; if (!s.checked || !v) return;
      var paid = card && s.dataset.s === 'cut' ? 0 : v.price;   /* the first cut is on the card */
      min += v.min; sum += paid; line(s.value + (paid ? '' : (ar ? ' (من البطاقة)' : ' (on the card)')), paid);
    });
    if (card) { sum += C.pass; line(ar ? 'بطاقة أربع قصّات' : 'Four cut card', C.pass); }
    if (!list.children.length) line(ar ? 'علّم خدمة من اللوح' : 'Tick a service on the board', '');

    /* Seven days; a day off or a day with no hour left cannot be chosen */
    for (var g = 0; g < 7 && !openHours(day, b, min).length; g++) day = (day + 1) % 7;
    var focusDay = days.contains(document.activeElement), focusHour = hours.contains(document.activeElement);
    days.textContent = '';
    for (var n = 0; n < 7; n++) chip(days, 'd', n, dayName(n), n === day, !openHours(n, b, min).length);

    var open = openHours(day, b, min); hours.textContent = '';
    if (open.length && open.indexOf(hour) < 0) hour = open[0];
    open.forEach(function (h) { chip(hours, 'hour', h, h - 12 || 12, h === hour, false); });
    K.$('#none').hidden = open.length > 0;
    if (focusDay) { var a = K.$('input:checked', days); if (a) a.focus(); }
    if (focusHour) { var c = K.$('input:checked', hours); if (c) c.focus(); }

    var when = open.length ? clock(hour) : '';
    K.$('#t-when').textContent = dayName(day) + (when ? sep + when : '');
    K.$('#f-day').value = dayName(day) + sep + dateOf(day).toLocaleDateString(ar ? 'ar-u-nu-latn-ca-gregory' : 'en-GB', { day: 'numeric', month: 'long' }); K.$('#f-time').value = when;
    K.$('#t-min').textContent = min + (ar ? ' دقيقة' : ' min'); K.$('#t-sum').textContent = sum;
    K.$('#f-sum').value = sum + cur; K.$('#f-card').value = card ? (ar ? 'بطاقة أربع قصّات' : 'Four cut card') : '';
    K.$('#b-sum').textContent = (ar ? 'احجز: ' : 'Book: ') + name + sep + sum + cur;
  }

  K.$('#book').addEventListener('change', function (e) {
    if (e.target.name === 'd') day = Number(e.target.value);
    if (e.target.name === 'hour') hour = Number(e.target.value);
    if (e.target.name !== 'name') draw();
  });
  /* Nothing leaves without a service and an hour */
  K.$('#book').addEventListener('submit', function (e) {
    var bad = !K.$('[data-s]:checked') ? (ar ? 'اختر خدمة واحدة على الأقل' : 'Pick at least one service') : !K.$('#f-time').value ? (ar ? 'اختر يومًا فيه ساعة متاحة' : 'Pick a day with a free hour') : '';
    if (bad) { e.preventDefault(); e.stopImmediatePropagation(); K.say(bad); }
  }, true);
  K.$('#add').addEventListener('click', function () {
    card = !card;
    this.textContent = card ? (ar ? 'أُضيفت. اضغط لإزالتها' : 'Added. Press to remove') : (ar ? 'أضف البطاقة إلى الحجز' : 'Add the card to my booking');
    draw();
  });
  K.$$('[data-min]').forEach(function (x) { x.textContent = C.services[x.dataset.min].min; });
  K.$$('[data-pr]').forEach(function (x) { x.textContent = C.services[x.dataset.pr].price; });
  K.$('[data-four]').textContent = C.services.cut.price * 4;
  K.$$('[data-pass]').forEach(function (x) { x.textContent = C.pass; });
  draw();
})();
