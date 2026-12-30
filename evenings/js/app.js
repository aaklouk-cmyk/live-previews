/* The small working sheet: salary minus the four expenses, with a bar for each one */
(function () {
  'use strict';
  var f = document.getElementById('sheet'); if (!f) return;
  var income = f.querySelector('[data-in]'), outs = [].slice.call(f.querySelectorAll('[data-out]'));
  var bars = f.querySelectorAll('.sheet__bars i'), left = document.getElementById('left'), note = document.getElementById('note'), total = document.getElementById('total');
  function num(el) {
    var t = el.value.replace(/[٠-٩]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(c); }).replace(/[^\d.]/g, '');
    return Math.min(9999999, parseFloat(t) || 0);
  }
  function run() {
    var v = outs.map(num), max = Math.max.apply(null, v.concat(1)), sum = v.reduce(function (a, b) { return a + b; }, 0), rest = num(income) - sum;
    v.forEach(function (n, i) { bars[i].style.height = Math.max(6, n / max * 100) + '%'; });
    total.textContent = sum.toLocaleString('en-US');
    left.textContent = rest.toLocaleString('en-US');
    note.hidden = rest >= 0;
  }
  f.addEventListener('input', run);
  f.addEventListener('focusout', function (e) { if (e.target.value !== undefined) e.target.value = num(e.target).toLocaleString('en-US'); });
  run();
})();
