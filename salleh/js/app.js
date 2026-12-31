/* Press a spot on the house or a name in the list: the room lights up and the request follows */
(function () {
  'use strict';
  var K = window.Kit, C = window.SITE || {}; if (!K || !C.from) return;
  var ar = K.ar, cur = ar ? ' ر.س' : ' SAR', things = K.$$('#things input'), spots = K.$$('[data-go]'), days = K.$$('#days input'), parts = K.$$('[name=part]');
  function all(s, v) { K.$$(s).forEach(function (x) { x.textContent = v; }); }
  function one(L) { return L.filter(function (x) { return x.checked; })[0]; }
  function two(n) { return (n < 10 ? '0' : '') + n; }

  /* The next five days. Days off and times that have passed can't be picked */
  var now = new Date();
  days.forEach(function (d, i) {
    var t = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i), box = d.nextElementSibling, b = document.createElement('b');
    d._n = i ? t.toLocaleDateString(ar ? 'ar-u-ca-gregory-nu-latn' : 'en-GB', { weekday: ar ? 'long' : 'short' }) : (ar ? 'اليوم' : 'Today');
    d._k = t.getFullYear() + '-' + two(t.getMonth() + 1) + '-' + two(t.getDate());
    d.disabled = (C.off || []).indexOf(t.getDay()) > -1 || (i === 0 && now.getHours() >= 20);
    b.textContent = t.getDate(); box.textContent = i ? d._n.replace(/^ال/, '') : d._n; box.appendChild(b);
  });
  if (days[0].disabled) { days[0].checked = false; var f = days.filter(function (d) { return !d.disabled; })[0]; if (f) f.checked = true; }
  function times() {
    var today = one(days) === days[0]; parts.forEach(function (p) { p.disabled = today && now.getHours() >= Number(p.dataset.e) - 1; });
    var p = one(parts); if (!p || p.disabled) { if (p) p.checked = false; var f = parts.filter(function (x) { return !x.disabled; })[0]; if (f) f.checked = true; }
  }

  function draw() {
    var t = one(things), k = t.dataset.k, day = one(days), part = one(parts), what;
    K.$$('.rm').forEach(function (r) { r.classList.toggle('off', r.dataset.r !== t.dataset.room); });
    spots.forEach(function (s) { s.classList.toggle('on', s.dataset.go === k); });
    K.$$('.sy').forEach(function (s) { s.hidden = s.dataset.s !== k; });
    var mine = K.$$('.sy[data-s=' + k + '] input'); what = one(mine); if (!what) { what = mine[0]; what.checked = true; }
    all('[data-from]', C.from[k]); all('[data-visit]', C.visit); all('[data-warranty]', C.warranty);
    var pn = part ? part.nextElementSibling.querySelector('b').textContent : '';
    var when = (day ? day._n : '') + (part ? (ar ? '، ' + pn : ', ' + pn.toLowerCase()) + ' ' + part.value : '');
    K.$('#s-t').textContent = t.value; K.$('#b-t').textContent = ar ? t.value : t.value.replace('The', 'the'); K.$('#s-s').textContent = what.value; K.$('#s-w').textContent = when;
    K.$('#f-d').value = day ? when + ' (' + day._k + ')' : ''; K.$('#f-p').value = (ar ? 'الفحص ' : 'Visit ') + C.visit + cur + (ar ? '، والإصلاح من ' : ', repair from ') + C.from[k] + cur;
  }
  things.concat(K.$$('.sy input'), parts).forEach(function (x) { x.addEventListener('change', draw); });
  days.forEach(function (d) { d.addEventListener('change', function () { times(); draw(); }); });
  /* A phone number written with Arabic digits, dashes or spaces reaches WhatsApp clean and in the right order */
  K.$('#tel').addEventListener('input', function () {
    var v = this.value.replace(/[٠-٩]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(c); }).replace(/[^\d+]/g, '');
    this.setAttribute('data-value', v ? '\u2066' + v + '\u2069' : ''); this.setCustomValidity(v.replace(/\D/g, '').length < 8 ? 'x' : '');
  });
  times(); draw();
})();
