/* The clock runs from the first spray to twelve hours and brings up the right scene */
(function () {
  'use strict';
  var K = window.Kit, C = window.SITE || {}; if (!K || !C.prices) return;
  var ar = K.ar, hero = K.$('.hero'), hour = K.$('#hour'), tabs = K.$$('[data-t]'), cur = ar ? ' ر.س' : ' SAR';

  function said(h) { return h === 0 ? (ar ? 'عند الرشة' : 'At the spray') : ar ? (h === 1 ? 'بعد ساعة' : h === 2 ? 'بعد ساعتين' : 'بعد ' + h + (h < 11 ? ' ساعات' : ' ساعة')) : 'After ' + h + (h === 1 ? ' hour' : ' hours'); }
  function show() {
    var h = Number(hour.value), now = tabs[0];
    tabs.forEach(function (t) { if (h >= Number(t.dataset.h)) now = t; });
    hero.dataset.stage = now.dataset.t; hour.setAttribute('aria-valuetext', said(h)); K.$('#when').textContent = said(h); K.$('#chart').dataset.now = said(h); K.$('#chart').style.setProperty('--h', h / 12 * 100 + '%');
    tabs.forEach(function (t) { t.setAttribute('aria-pressed', String(t === now)); });
    var m = K.$('meta[name=theme-color]'); if (m) m.content = getComputedStyle(hero).getPropertyValue('--wall').trim() || '#FFD62B';
    K.$$('[data-p]').forEach(function (i) { i.classList.toggle('on', i.dataset.p === now.dataset.t); });
    K.$$('[data-n]').forEach(function (n) { n.hidden = n.dataset.n !== now.dataset.t; });
  }
  hour.addEventListener('input', show);
  tabs.forEach(function (t) { t.addEventListener('click', function () { hour.value = t.dataset.h; show(); }); });

  function price() { var p = C.prices[K.$('[name=size]:checked').dataset.s]; K.$$('[data-price]').forEach(function (x) { x.textContent = p; }); K.$('#f-t').value = p + cur; }
  K.$$('[data-v]').forEach(function (x) { x.textContent = C.prices[x.dataset.v]; });
  K.$$('[name=size]').forEach(function (s) { s.addEventListener('change', price); });
  show(); price();
})();
