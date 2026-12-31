/* Filter the work, and let the brief go by email as well */
(function () {
  'use strict';
  var K = window.Kit, C = window.SITE || {}; if (!K) return;
  var grid = K.$('#grid'), all = K.$$('.w', grid), tabs = K.$$('[data-f]');
  tabs.forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.dataset.f, n = 0;
      tabs.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      all.forEach(function (w) { var on = f === 'all' || w.dataset.kind.split(' ').indexOf(f) > -1; w.hidden = !on; if (on) n++; });
      grid.classList.toggle('grid--some', n < all.length);
    });
  });
  var mail = K.$('#mail'), form = K.$('#send');
  if (C.email) {
    mail.hidden = false;
    mail.addEventListener('click', function () {
      if (K.check(form)) location.href = 'mailto:' + C.email + '?subject=' + encodeURIComponent(form.dataset.order) + '&body=' + encodeURIComponent(K.lines(form));
    });
  }
})();
