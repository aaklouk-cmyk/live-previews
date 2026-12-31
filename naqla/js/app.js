/* Every thing you add appears in the truck, takes its space and changes the price. All numbers live in config.js */
(function () {
  'use strict';
  var K = window.Kit, C = window.SITE || {}; if (!K || !C.items) return;
  var ar = K.ar, cur = ar ? ' ر.س' : ' SAR', rows = K.$$('#items li'), n = {}, layers = K.$$('[data-l]');
  rows.forEach(function (r) { n[r.dataset.i] = Number(r.dataset.n) || 0; });
  function all(s, v) { K.$$(s).forEach(function (x) { x.textContent = v; }); }
  function name(r) { return K.$('.add b', r).textContent; }
  function floor(id) { return Number(K.$('[name=' + id + ']:checked').value); }
  function lift(id) { return K.$('#lift-' + id).checked; }
  function on(id) { return K.$('[data-add=' + id + ']').checked; }

  function draw() {
    var size = 0, list = [], boxes = n.box;
    rows.forEach(function (r) {
      var k = r.dataset.i, c = n[k]; size += c * C.items[k]; r.classList.toggle('has', c > 0);
      K.$('small', r).textContent = c === 0 ? (ar ? 'أضف' : 'Add') : String(c);
      K.$('.add', r).setAttribute('aria-label', name(r) + (c ? ' ' + c + (ar ? '، أضف' : ', add more') : (ar ? '، أضف' : ', add')));
      if (c) list.push(name(r) + ' ' + c);
    });
    layers.forEach(function (l) { var k = l.dataset.l, m = /^x(\d)$/.exec(k); l.classList.toggle('on', m ? boxes > [0, 5, 15][m[1] - 1] : n[k] > 0); });

    var trucks = Math.max(1, Math.ceil(size / C.space - .001)), full = Math.min(100, Math.round((size - (trucks - 1) * C.space) / C.space * 100)), none = !list.length;
    K.$('#fill').style.width = (none ? 0 : trucks > 1 ? 100 : full) + '%';
    K.$('#load').textContent = none ? (ar ? 'الشاحنة فارغة، أضف أغراضك' : 'The truck is empty') : trucks > 1 ? (ar ? (trucks === 2 ? 'تحتاج شاحنتين' : 'تحتاج ' + trucks + ' شاحنات') : 'You need ' + trucks + ' trucks') : (ar ? 'امتلأ \u2066' + full + '%\u2069 من الشاحنة' : 'Truck ' + full + '% full');

    all('[data-c=pack]', C.price.pack * trucks); all('[data-c=fix]', C.price.fix * trucks);

    /* Floors cost only where there is no lift, for each truck load */
    var climb = (lift('from') ? 0 : floor('from')) + (lift('to') ? 0 : floor('to'));
    var L = [[ar ? (trucks === 1 ? 'شاحنة وعاملان' : trucks === 2 ? 'شاحنتان وأربعة عمال' : trucks + ' شاحنات و' + trucks * 2 + (trucks > 5 ? ' عاملًا' : ' عمال')) : trucks === 1 ? 'A truck and two people' : trucks + ' trucks and ' + trucks * 2 + ' people', trucks * C.price.truck]];
    L.push([ar ? 'الأغراض' : 'Your things', Math.round(size * C.price.metre / 5) * 5]);
    if (climb) L.push([ar ? 'الأدوار بلا مصعد' : 'Floors with no lift', climb * trucks * C.price.floor]);
    if (on('pack')) L.push([ar ? 'التغليف' : 'Packing', C.price.pack * trucks]);
    if (on('fix')) L.push([ar ? 'الفك والتركيب' : 'Taking apart and rebuilding', C.price.fix * trucks]);
    var sum = none ? 0 : L.reduce(function (a, x) { return a + x[1]; }, 0), ul = K.$('#lines'); ul.textContent = '';
    (none ? [] : L).forEach(function (x) { var li = document.createElement('li'), s = document.createElement('span'), b = document.createElement('b'); s.textContent = x[0]; b.textContent = x[1].toLocaleString('en-US'); li.appendChild(s); li.appendChild(b); ul.appendChild(li); });
    all('[data-total]', sum.toLocaleString('en-US')); K.$('#f [type=submit]').disabled = none;
    function f(id) { var v = K.$('[name=' + id + ']:checked').parentNode.textContent.trim(); return v + (lift(id) ? (ar ? ' مع مصعد' : ' with a lift') : (floor(id) ? (ar ? ' بلا مصعد' : ', no lift') : '')); }
    K.$('#f-i').value = list.join(ar ? '، ' : ', '); K.$('#f-w').value = (ar ? 'من ' : 'From: ') + f('from') + (ar ? ' إلى ' : '. To: ') + f('to'); K.$('#f-t').value = sum.toLocaleString('en-US') + cur;
  }
  rows.forEach(function (r) {
    var k = r.dataset.i, step = k === 'box' ? 5 : 1, max = k === 'box' ? 60 : 9;
    K.$('.add', r).addEventListener('click', function () { n[k] = Math.min(max, n[k] + step); draw(); });
    K.$('.less', r).addEventListener('click', function () { n[k] = Math.max(0, n[k] - step); if (!n[k]) K.$('.add', r).focus(); draw(); });
  });
  K.$$('.way input,[data-add]').forEach(function (x) { x.addEventListener('change', draw); });

  /* The first day is tomorrow */
  var t = new Date(), d = K.$('#day'); t.setDate(t.getDate() + 1); d.min = t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2);
  draw();
})();
