/* Tap an item: it drops into the bag, and the price and weight follow. Numbers live in config.js */
(function () {
  'use strict';
  var K = window.Kit, C = window.SITE || {}; if (!K || !C.items) return;
  var ar = K.ar, boxes = K.$$('[data-k]'), kid = K.$('#kid'), who = K.$('#who'), cls = K.$('#cls'), meter = K.$('#meter'), cur = ar ? ' ر.س' : ' SAR';
  function kg(g) { return (Math.round(g / 100) / 10).toFixed(1); }

  function draw() {
    var sum = C.bag.price, grams = C.bag.grams, n = 0, has = {};
    /* Without the pencil case, the colours stand on the floor of the bag */
    K.$$('[data-l=colors]').forEach(function (x) { x.src = 'img/' + (K.$('[data-k=case]').checked ? 'colors' : 'colors-low') + '.webp'; });
    boxes.forEach(function (b) {
      var i = C.items[b.dataset.k]; K.$$('[data-l="' + b.dataset.k + '"]').forEach(function (x) { x.classList.toggle('on', b.checked); });
      if (b.checked) { sum += i.price; grams += i.grams; n += 1; has[b.dataset.k] = true; }
    });
    K.$$('.bag__n').forEach(function (x) { x.classList.toggle('off', !K.$('[data-k=lunch]').checked); });
    K.$$('[data-total]').forEach(function (x) { x.textContent = sum.toLocaleString('en-US'); });
    K.$('[data-kg]').textContent = kg(grams);
    K.$('#cnt').textContent = ar ? (n === 0 ? 'الحقيبة وحدها' : n === 1 ? 'الحقيبة وغرض واحد' : n === 2 ? 'الحقيبة وغرضان' : 'الحقيبة و' + n + ' أغراض') : (n === 0 ? 'The bag alone' : 'The bag and ' + n + (n === 1 ? ' item' : ' items'));
    K.$('#f-t').value = sum + cur;

    /* The white line is the advised weight. It stands in the middle, so past half means too heavy */
    var most = kid.value * 1000 * C.share, heavy = grams > most;
    K.$('#kid-o').textContent = kid.value;
    K.$('i', meter).style.width = 'calc(' + Math.min(100, grams / most * 50) + '% - 8px)';
    meter.classList.toggle('is-heavy', heavy);
    var tip = !heavy ? (ar ? 'وزنها مناسب.' : '') : (ar ? 'هذا ثقيل عليه. ' : 'That is too heavy. ') + (has.bottle ? (ar ? 'أرسل القارورة فارغة ويملؤها في المدرسة.' : 'Send the bottle empty and fill it at school.') : has.books ? (ar ? 'أخرج دفترًا أو اثنين واتركهما في المدرسة.' : 'Leave a notebook or two at school.') : (ar ? 'أخرج غرضًا أو اثنين.' : 'Take out an item or two.'));
    K.$('#say').textContent = (ar ? 'الحقيبة ' + kg(grams) + ' كغ، والمناسب له حتى ' + kg(most) + ' كغ. ' : 'The bag weighs ' + kg(grams) + ' kg. Up to ' + kg(most) + ' kg is fine for your child. ') + tip;
  }
  boxes.forEach(function (b) { K.$('[data-p="' + b.dataset.k + '"]').textContent = C.items[b.dataset.k].price; b.addEventListener('change', draw); });
  kid.addEventListener('input', draw);
  K.$$('[data-step]').forEach(function (b) { b.addEventListener('click', function () { kid.value = Number(kid.value) + Number(b.dataset.step); draw(); }); });

  /* The name goes on every label */
  function name() {
    K.$$('[data-who]').forEach(function (x) { x.textContent = who.value.trim() || who.placeholder; });
    /* A long name shrinks to fit its label */
    K.$$('[data-who]').forEach(function (x) { var c = getComputedStyle(x.parentNode), room = x.parentNode.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight); x.style.fontSize = ''; if (x.scrollWidth > room && room > 0) x.style.fontSize = Math.floor(parseFloat(getComputedStyle(x).fontSize) * room / x.scrollWidth * .96) + 'px'; });
    K.$$('[data-cls]').forEach(function (x) { x.textContent = cls.value.trim() || (who.value.trim() ? '' : cls.placeholder); });
  }
  who.addEventListener('input', name); cls.addEventListener('input', name);

  /* Last day to order, counted back from the first school day */
  var p = String(C.school).split('-'), day = new Date(+p[0], p[1] - 1, p[2] - C.days), now = new Date();
  var t = day.toLocaleDateString(ar ? 'ar-u-nu-latn-ca-gregory' : 'en-GB', { day: 'numeric', month: 'long' });
  K.$('#due').textContent = now < day ? (ar ? 'اطلبها قبل ' + t + ' لتصلك قبل أول يوم.' : 'Order before ' + t + ' to have it before the first day.') : (ar ? 'تصلك خلال أسبوع من الطلب.' : 'It reaches you within a week of ordering.');
  window.addEventListener('resize', name); if (document.fonts) document.fonts.ready.then(name);
  window.addEventListener('load', function () { new Image().src = 'img/colors-low.webp'; });
  draw(); name();
})();
