/* Each choice swaps one layer of the thobe. Prices, days and size limits live in config.js */
(function () {
  'use strict';
  var K = window.Kit, C = window.SITE || {}; if (!K || !C.extra) return;
  var ar = K.ar, qty = K.$('#qty'), cur = ar ? ' ر.س' : ' SAR', nums = K.$$('[data-n]');
  function v(n) { return K.$('[name=' + n + ']:checked').dataset.v; }
  /* The four layers load first, then change together, so the colours never mix */
  var want = '';
  function dress() {
    var f = v('fabric'), set = { body: 'body', collar: v('collar'), cuff: v('cuff'), pocket: 'pocket' }, key = f + set.collar + set.cuff; want = key;
    Promise.all(Object.keys(set).map(function (p) { var i = new Image(); i.src = 'img/' + f + '-' + set[p] + '.webp'; return i.decode ? i.decode().catch(function () {}) : null; })).then(function () {
      if (want === key) Object.keys(set).forEach(function (p) { K.$('[data-part=' + p + ']').src = 'img/' + f + '-' + set[p] + '.webp'; });
    });
  }

  function draw() {
    dress();
    K.$('[data-part=pocket]').classList.toggle('off', v('pocket') === '0');
    var each = C.base + C.extra[v('collar')] + C.extra[v('cuff')] + C.extra[v('fabric')] + (v('pocket') === '1' ? C.extra.pocket || 0 : 0), q = Number(qty.value), total = Math.round(each + each * (q - 1) * C.second);
    K.$$('[data-each]').forEach(function (x) { x.textContent = each; });
    K.$$('[data-total]').forEach(function (x) { x.textContent = total.toLocaleString('en-US'); }); K.$('#f-t').value = total.toLocaleString('en-US') + cur;
  }
  K.$$('.opt input').forEach(function (i) { i.addEventListener('change', draw); });
  K.$$('[data-q]').forEach(function (b) { b.addEventListener('click', function () { qty.value = Math.max(1, Math.min(20, Number(qty.value) + Number(b.dataset.q))); draw(); }); });

  K.$$('.opt input').forEach(function (i) { var x = C.extra[i.dataset.v]; if (x > 0) { var s = document.createElement('small'); s.textContent = '+' + x; i.nextElementSibling.appendChild(s); } });
  var off = Math.round((1 - C.second) * 100); K.$('#off').textContent = ar ? 'خصم ' + off + '% من الثوب الثاني' : off + '% off from the second thobe'; K.$('#off').hidden = off <= 0;
  /* The other collars and cuffs of the chosen colour wait ready */
  function near() { ['c1', 'c2', 'c3', 'k1', 'k2', 'k3'].forEach(function (x) { new Image().src = 'img/' + v('fabric') + '-' + x + '.webp'; }); }
  window.addEventListener('load', near); K.$$('[name=fabric]').forEach(function (x) { x.addEventListener('change', near); });
  /* On a phone the drawing travels with the fields */
  if (window.matchMedia && window.matchMedia('(max-width:759px)').matches) K.$('#nums').insertBefore(K.$('.size__p'), K.$('#nums').firstChild);

  /* The drawing lights up the line for the field in hand */
  nums.forEach(function (n) {
    var r = C.range[n.dataset.n]; n.min = r[0]; n.max = r[1]; n.placeholder = r[0] + ' - ' + r[1]; n.dataset.err = ar ? 'اكتب رقمًا بين ' + r[0] + ' و' + r[1] + ' سم' : 'Write a number from ' + r[0] + ' to ' + r[1] + ' cm';
    n.addEventListener('focus', function () { K.$$('[data-m]').forEach(function (m) { m.classList.toggle('on', m.dataset.m === n.dataset.n); }); });
    n.addEventListener('change', function () { if (n.value && !n.checkValidity()) K.say((ar ? 'المعتاد بين ' : 'Usually between ') + r[0] + (ar ? ' و' : ' and ') + r[1] + (ar ? ' سم. راجع الرقم.' : ' cm. Check the number.')); });
  });

  /* A home visit needs no numbers */
  K.$$('[data-w]').forEach(function (w) {
    w.addEventListener('change', function () {
      var home = K.$('[data-w=home]').checked; K.$('#nums').hidden = home; K.$('#home').hidden = !home;
      nums.forEach(function (n) { n.required = !home; n.disabled = home; });
    });
  });

  var d = new Date(); d.setDate(d.getDate() + C.days); if (d.getDay() === 5) d.setDate(d.getDate() + 1);
  K.$('#ready').textContent = (ar ? 'جاهز ' : 'Ready ') + d.toLocaleDateString(ar ? 'ar-u-nu-latn-ca-gregory' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  draw();
})();
