/* Tap a flower and it joins the bouquet. An occasion fills the flowers, the paper and the card. Prices live in config.js */
(function () {
  'use strict';
  var K = window.Kit, C = window.SITE || {}; if (!K || !C.flowers) return;
  var ar = K.ar, boxes = K.$$('[data-k]'), papers = K.$$('[name=wrap]'), occ = K.$$('#occ button'), msg = K.$('#msg'), from = K.$('#from'), on = K.$('#on'), cur = ar ? ' ر.س' : ' SAR', mine = false;

  function draw() {
    var sum = C.paper + C.delivery;
    boxes.forEach(function (b) { K.$('[data-l=' + b.dataset.k + ']').classList.toggle('on', b.checked); if (b.checked) sum += C.flowers[b.dataset.k]; });
    K.$('#base').src = 'img/' + K.$('[name=wrap]:checked').dataset.w + '.webp';
    K.$$('[data-total]').forEach(function (x) { x.textContent = sum; }); K.$('#f-t').value = sum + cur;
    var pk = K.$('#pk'); pk.textContent = ''; boxes.forEach(function (b) { if (!b.checked) return; var i = new Image(); i.src = 'img/i-' + b.dataset.k + '.webp'; i.width = i.height = 640; i.alt = ''; pk.appendChild(i); });
    var a = boxes.filter(function (b) { return b.checked; })[0]; if (a) K.$('#card-f').src = 'img/i-' + a.dataset.k + '.webp';
  }
  function card() { K.$('#line').textContent = msg.value.trim() || (ar ? 'بطاقة بلا كلام' : 'A blank card'); K.$('#sign').textContent = from.value.trim(); }

  boxes.forEach(function (b) {
    K.$('[data-p=' + b.dataset.k + ']').textContent = C.flowers[b.dataset.k];
    b.addEventListener('change', function () {
      if (!boxes.some(function (x) { return x.checked; })) { b.checked = true; K.say(ar ? 'اترك نوعًا واحدًا على الأقل.' : 'Keep at least one kind.'); return; }
      occ.forEach(function (o) { o.setAttribute('aria-pressed', 'false'); }); draw();
    });
  });
  papers.forEach(function (p) { p.addEventListener('change', draw); });

  /* The card text changes with the occasion only while the visitor has not written their own */
  occ.forEach(function (o) {
    o.addEventListener('click', function () {
      var f = o.dataset.f.split(','); occ.forEach(function (x) { x.setAttribute('aria-pressed', String(x === o)); });
      boxes.forEach(function (b) { b.checked = f.indexOf(b.dataset.k) > -1; });
      papers.forEach(function (p) { p.checked = p.dataset.w === o.dataset.w; });
      if (!mine) msg.value = o.dataset.line;
      draw(); card();
    });
  });
  msg.addEventListener('input', function () { mine = msg.value.trim() !== ''; card(); }); from.addEventListener('input', card);

  /* Today is offered until the last order hour, and a morning that has passed is closed */
  var now = new Date(), late = now.getHours() >= C.last;
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  var first = new Date(now); if (late) first.setDate(first.getDate() + 1);
  on.min = iso(first); on.value = iso(first);
  function slots() { var am = K.$('[data-t="0"]'); am.disabled = on.value === iso(now) && now.getHours() >= 10; if (am.disabled && am.checked) K.$('[data-t="1"]').checked = true; }
  on.addEventListener('change', slots); slots();
  K.$('#today').textContent = late ? (ar ? 'اكتملت طلبات اليوم. أقرب توصيل غدًا.' : 'Today is full. The next delivery is tomorrow.') : (ar ? 'الطلب قبل الساعة ' + (C.last > 12 ? C.last - 12 : C.last) + (C.last >= 12 ? ' مساءً' : ' صباحًا') + ' يصل اليوم.' : 'Orders before ' + (C.last > 12 ? C.last - 12 : C.last) + (C.last >= 12 ? ' pm' : ' am') + ' arrive today.');
  window.addEventListener('load', function () { papers.forEach(function (p) { new Image().src = 'img/' + p.dataset.w + '.webp'; }); });
  draw(); card();
})();
