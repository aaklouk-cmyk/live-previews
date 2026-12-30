/* Basket: counts per dish, kept on this device until the order is sent */
(function () {
  'use strict';
  var K = window.Kit; if (!K) return;
  var KEY = 'sahn-order', order = {}, cart = K.$('#cart'), opener = K.$('[data-open]'), form = K.$('#send');
  try { /* a basket older than three hours belongs to another visit */
    var saved = JSON.parse(localStorage.getItem(KEY)) || {};
    if (Date.now() - (saved.at || 0) < 108e5) order = saved.order || {};
  } catch (e) { order = {}; }
  var dishes = K.$$('.it'), cur = K.ar ? ' ر.س' : ' SAR';

  function draw() {
    var n = 0, sum = 0, list = K.$('[data-lines]'), text = [];
    list.textContent = '';
    dishes.forEach(function (d) {
      var q = order[d.dataset.id] || 0, num = K.$('[data-num]', d), less = K.$('[data-less]', d);
      num.textContent = q; num.hidden = less.hidden = q === 0; d.classList.toggle('it--on', q > 0);
      if (!q) return;
      var price = q * Number(d.dataset.price); n += q; sum += price;
      var li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('b');
      a.textContent = q + ' × ' + d.dataset.name; b.textContent = price + cur; li.append(a, b); list.appendChild(li);
      text.push(q + ' × ' + d.dataset.name);
    });
    K.$$('[data-total]').forEach(function (x) { x.textContent = sum; });
    K.$('[data-count]').textContent = n; K.$('[data-empty]').hidden = n > 0;
    K.$('#items').value = text.join(K.ar ? '، ' : ', '); K.$('#total-in').value = sum + cur;
    try { localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), order: order })); } catch (e) { /* private window: the basket lives until the page closes */ }
  }
  dishes.forEach(function (d) {
    function step(by) { order[d.dataset.id] = Math.max(0, Math.min(20, (order[d.dataset.id] || 0) + by)); draw(); }
    K.$('[data-add]', d).addEventListener('click', function () { step(1); });
    K.$('[data-less]', d).addEventListener('click', function () { step(-1); if (!order[d.dataset.id]) K.$('[data-add]', d).focus(); });
  });

  /* The sheet on phones */
  var shade = K.$('[data-shade]'), behind = [K.$('.top'), K.$('.tabs'), K.$('main'), K.$('.foot'), K.$('.dock')];
  function open(on) {
    cart.classList.toggle('is-open', on); shade.hidden = !on;
    behind.forEach(function (x) { x.inert = on; });
    if (on) { cart.setAttribute('role', 'dialog'); cart.setAttribute('aria-modal', 'true'); cart.focus(); }
    else { cart.removeAttribute('role'); cart.removeAttribute('aria-modal'); opener.focus(); }
  }
  shade.addEventListener('click', function () { open(false); });
  opener.addEventListener('click', function () { open(true); });
  K.$('[data-close]').addEventListener('click', function () { open(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cart.classList.contains('is-open')) open(false); });

  /* After sending: offer a clean basket for the next order */
  form.addEventListener('sent', function () { K.$('[data-sent]').hidden = false; });
  K.$('[data-new]').addEventListener('click', function () { order = {}; form.reset(); K.$('[data-sent]').hidden = true; eatIn(true); draw(); });

  /* No dishes, no message. Table number only when eating in. */
  form.addEventListener('submit', function (e) {
    if (!K.$('#items').value) { e.preventDefault(); e.stopImmediatePropagation(); K.say(K.ar ? 'أضف صنفًا واحدًا على الأقل' : 'Add at least one dish'); }
  }, true);
  var table = K.$('#table'), t = new URLSearchParams(location.search).get('table');
  if (t && /^\d{1,3}$/.test(t)) table.value = table.defaultValue = t;
  function eatIn(yes) { K.$('[data-table]').hidden = !yes; table.disabled = !yes; table.required = yes; }
  K.$$('[name=where]').forEach(function (r, i) { r.addEventListener('change', function () { eatIn(i === 0); }); });

  /* Mark the section in view */
  var tabs = K.$$('.tabs a');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) tabs.forEach(function (a) { if (a.hash === '#' + x.target.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); });
    }, { rootMargin: '-20% 0px -70% 0px' });
    K.$$('main section').forEach(function (s) { io.observe(s); });
  }
  draw();
})();
