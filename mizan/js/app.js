/* Press a marked line to read the note. One button shows the contract after the review */
(function () {
  'use strict';
  var K = window.Kit, C = window.SITE || {}; if (!K) return;
  var ar = K.ar, paper = K.$('#paper'), fix = K.$('#fix'), tabs = K.$$('#tabs button'), docs = K.$$('.doc'), on = K.$('#on'), when = K.$('#when');

  function set(fixed) { paper.classList.toggle('is-fixed', fixed); fix.setAttribute('aria-pressed', String(fixed)); K.$$('.hl', paper).forEach(function (b) { b.tabIndex = fixed ? -1 : 0; }); }
  fix.addEventListener('click', function () { set(!paper.classList.contains('is-fixed')); });
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      tabs.forEach(function (x) { x.setAttribute('aria-pressed', String(x === t)); });
      docs.forEach(function (d) { d.classList.toggle('on', d.dataset.doc === t.dataset.c); });
      K.$('[data-k=' + t.dataset.c + ']').checked = true; set(false);
    });
  });
  K.$$('.cl').forEach(function (c) {
    var b = K.$('.hl', c);
    b.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); b.click(); } });
    c.addEventListener('click', function (e) {
      e.preventDefault(); if (paper.classList.contains('is-fixed')) return;
      var was = c.classList.contains('open');
      K.$$('.cl', c.parentNode).forEach(function (x) { var now = x === c && !was; x.classList.toggle('open', now); K.$('.hl', x).setAttribute('aria-expanded', String(now)); });
    });
  });

  /* Is there time before the signing date? Friday and Saturday are not counted */
  var now = new Date(); now.setHours(0, 0, 0, 0);
  on.min = now.getFullYear() + '-' + ('0' + (now.getMonth() + 1)).slice(-2) + '-' + ('0' + now.getDate()).slice(-2);
  var ask = when.textContent;
  on.addEventListener('change', function () {
    if (!on.value || on.value < on.min) { when.classList.remove('is-tight'); when.textContent = !on.value ? ask : (ar ? 'هذا التاريخ مضى. اختر تاريخًا قادمًا.' : 'That date has passed. Pick a later one.'); return; }
    var p = on.value.split('-'), end = new Date(+p[0], p[1] - 1, +p[2]), d = new Date(now), n = 0;
    while (d < end && n < 60) { d.setDate(d.getDate() + 1); if (d.getDay() < 5 && d < end) n += 1; }
    var ok = n >= C.days; when.classList.toggle('is-tight', !ok);
    when.textContent = ok ? (ar ? 'الوقت يكفي. يصلك العقد بملاحظاتنا قبل التوقيع.' : 'There is time. You will have our notes before you sign.') : (ar ? 'الوقت ضيّق. لا توقّع قبل أن نتكلم، واطلب تأجيل يومين.' : 'That is tight. Do not sign before we talk, and ask for two more days.');
  });
})();
