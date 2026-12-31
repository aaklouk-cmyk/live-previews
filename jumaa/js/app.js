/* The lamp lights the page. After the last day the usual price comes back by itself */
(function () {
  'use strict';
  var K = window.Kit, C = window.SITE || {}; if (!K) return;
  var ar = K.ar, root = document.documentElement, cur = ar ? ' ر.س' : ' SAR', colour = 'red', on = true;
  var sw = K.$('#sw'), imgOn = K.$('.ph--on'), imgOff = K.$('.ph--off'), cols = K.$$('.cols button');

  function light(v) {
    on = v; root.classList.toggle('dark', !on);
    var m = K.$('meta[name=theme-color]'); if (m) m.content = on ? '#FF9048' : '#644142';
  }
  [sw, K.$('#tap')].forEach(function (b) { b.addEventListener('click', function () { light(!on); }); });

  cols.forEach(function (b) {
    b.addEventListener('click', function () {
      colour = b.dataset.c; imgOn.src = 'img/' + colour + '-on.webp'; imgOff.src = 'img/' + colour + '-off.webp';
      cols.forEach(function (x) { x.setAttribute('aria-pressed', String(x.dataset.c === b.dataset.c)); });
      root.style.setProperty('--lamp', b.style.getPropertyValue('--c')); root.style.setProperty('--lampink', colour === 'cream' ? '#2A1030' : '#fff'); root.classList.toggle('cream', colour === 'cream');
      K.$('#f-c').value = b.dataset.n; K.$('#pick').textContent = b.dataset.n;
    });
  });
  window.addEventListener('load', function () { cols.slice(0, 3).forEach(function (b) { ['on', 'off'].forEach(function (s) { new Image().src = 'img/' + b.dataset.c + '-' + s + '.webp'; }); }); });

  /* The price line: one step for each month, ending at the foot of the lamp */
  function line(M) {
    var W = 1200, n = M.length, cw = W / n, s = ar ? -1 : 1, P = M.map(function (m) { return m[2]; }), hi = Math.max.apply(null, P), lo = Math.min.apply(null, P);
    function Y(p) { return Math.round(70 + (hi - p) * 232 / ((hi - lo) || 1)); }
    function X(i) { return Math.round(ar ? W - cw * i : cw * i); }
    var d = 'M' + (X(0) + s * 8) + ' ' + Y(P[0]), end = Math.round(X(n - 1) + s * (cw - 60));
    for (var i = 1; i < n; i++) {
      var a = Y(P[i - 1]), b = Y(P[i]), q = Math.min(26, Math.abs(b - a) / 2), k = b > a ? 1 : -1, x = X(i);
      if (a !== b) d += 'H' + (x - s * q) + 'Q' + x + ' ' + a + ' ' + x + ' ' + (a + k * q) + 'V' + (b - k * q) + 'Q' + x + ' ' + b + ' ' + (x + s * q) + ' ' + b;
    }
    K.$('.line path').setAttribute('d', d + 'H' + (end - s * 24)); K.$('.line .lamp').setAttribute('transform', 'translate(' + end + ' ' + (Y(P[n - 1]) - 75) + ')');
    var ol = K.$('.months'); ol.textContent = ''; ol.style.gridTemplateColumns = 'repeat(' + n + ',minmax(0,1fr))';
    M.forEach(function (m, j) { var li = document.createElement('li'), v = document.createElement('b'), t = document.createElement('span'); v.textContent = m[2]; t.textContent = m[ar ? 0 : 1]; if (j === n - 1) li.className = 'now'; li.appendChild(v); li.appendChild(t); ol.appendChild(li); });
  }

  /* The real end of the sale */
  var p = String(C.ends || '').split('-'), end = p.length === 3 ? new Date(+p[0], p[1] - 1, +p[2], 23, 59, 59) : null;
  var sale = !!end && new Date() <= end && C.price < C.was, price = sale ? C.price : C.was;
  function all(s, v) { K.$$(s).forEach(function (x) { x.textContent = v; }); }
  function total() { var t = price * Number(K.$('[name=qty]:checked').value); all('[data-total]', t.toLocaleString('en')); K.$('#f-t').value = t.toLocaleString('en') + cur; }
  all('[data-price]', price.toLocaleString('en')); all('[data-was]', C.was);
  K.$$('[data-sale]').forEach(function (x) { x.hidden = !sale; }); K.$$('[data-full]').forEach(function (x) { x.hidden = sale; });
  if (sale && C.months && C.months.length) line(C.months.concat([['الآن', 'Now', price]]));
  if (sale) {
    var left = Math.ceil((end - new Date()) / 864e5), day = end.toLocaleDateString(ar ? 'ar-u-ca-gregory-nu-latn' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    all('[data-ends]', left === 1 ? (ar ? 'الليلة' : 'tonight') : day);
  }
  K.$('.order form').addEventListener('change', total); total();
})();
