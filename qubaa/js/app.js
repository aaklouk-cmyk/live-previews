/* The name is stitched as you type; the class price and the last order day work themselves out */
(function () {
  'use strict';
  var K = window.Kit, C = window.SITE || {}; if (!K || !C.sets) return;
  var ar = K.ar, cur = ar ? ' ر.س' : ' SAR', stole = K.$('#stole'), n = K.$('#n'), caps = K.$$('#crowd i'), date = K.$('#date');

  /* Long names get smaller letters so they stay on the cloth */
  function stitch(box, text) { box.textContent = text; box.style.setProperty('--fit', Math.min(1, 7 / Math.max(1, text.length)).toFixed(2)); }
  function factor(q) { var f = 1; (C.group || []).forEach(function (g) { if (q >= g[0]) f = g[1]; }); return f; }

  function draw() {
    var c = K.$('[name=colour]:checked'), f = K.$('[name=font]:checked'), s = K.$('[name=set]:checked'), q = Number(n.value);
    stitch(K.$('#t-a'), K.$('#on').value); stitch(K.$('#t-b'), K.$('#line').value);
    stole.dataset.font = f.value; K.$('#pic').src = 'img/' + c.value + '.webp'; K.$('#pic').alt = ar ? 'وشاح تخرّج ' + c.dataset.name + ' بحواف وشراشيب ذهبية' : c.dataset.name + ' graduation stole with gold edges and fringe';
    K.$('#f-c').value = c.dataset.name; K.$('#f-f').value = f.dataset.name; K.$('#f-s').value = s.dataset.name;
    var one = C.sets[s.value], each = Math.round(one * factor(q)), total = each * q, save = one * q - total;
    K.$('#n-out').textContent = q; K.$('#each').textContent = each;
    K.$('#save').textContent = save ? (ar ? 'توفّرون ' + save.toLocaleString('en-US') + cur : 'You save ' + save.toLocaleString('en-US') + cur) : (ar ? 'الخصم يبدأ من ' + C.group[0][0] + ' قطع' : 'The discount starts at ' + C.group[0][0] + ' pieces');
    K.$('#tiers').innerHTML = C.group.map(function (g) { return '<li>' + (ar ? 'من ' : 'From ') + g[0] + '<b>' + Math.round(one * g[1]) + ' <small>' + (ar ? 'ر.س' : 'SAR') + '</small></b></li>'; }).join('');
    caps.forEach(function (x, i) { x.classList.toggle('on', i < q); });
    K.$$('[data-total]').forEach(function (x) { x.textContent = total.toLocaleString('en-US'); });
    K.$('#f-t').value = total.toLocaleString('en-US') + cur;
  }
  function show(d) { return d.toLocaleDateString(ar ? 'ar-u-nu-latn-ca-gregory' : 'en-GB', { day: 'numeric', month: 'long' }); }
  function due() {
    if (!date.value) return;
    var p = date.value.split('-'), last = new Date(+p[0], p[1] - 1, +p[2] - C.days, 23, 59), late = last < new Date(), box = K.$('#due'), b = document.createElement('b');
    b.textContent = late ? (ar ? 'الوقت ضيّق' : 'Time is short') : show(last);
    box.textContent = late ? (ar ? 'أرسل طلبك، ونرد عليك إن كنا نلحق.' : 'Send the order and we reply if we can make it.') : (ar ? 'آخر يوم للطلب' : 'The last day to order is');
    if (late) box.prepend(b); else box.append(b);
  }
  K.$$('[data-q]').forEach(function (b) { b.addEventListener('click', function () { n.value = Number(n.value) + Number(b.dataset.q); draw(); }); });
  /* Enter in a name field closes the keyboard, it does not send the order */
  ['#on', '#line'].forEach(function (s) { K.$(s).addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } }); });
  K.$('#all').addEventListener('input', draw); K.$('#all').addEventListener('change', draw); date.addEventListener('change', due);
  K.$$('[data-set]').forEach(function (x) { x.textContent = C.sets[x.dataset.set]; });
  var t = new Date(); date.min = t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2);
  draw();
  window.addEventListener('load', function () { K.$$('[name=colour]').forEach(function (c) { new Image().src = 'img/' + c.value + '.webp'; }); });
})();
