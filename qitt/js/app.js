/* Weight and lifestyle give the daily grams. The cat, the bowl and the order all follow */
(function () {
  'use strict';
  var K = window.Kit, C = window.SITE || {}; if (!K || !C.bag) return;
  var ar = K.ar, kg = K.$('#kg'), cur = ar ? ' ر.س' : ' SAR';
  function all(s, v) { K.$$(s).forEach(function (x) { x.textContent = v; }); }
  function on(s, k, v) { K.$$(s).forEach(function (x) { x.classList.toggle('on', x.dataset[k] === String(v)); }); }

  function gram(n) { var r = n % 100; return r > 10 ? 'غرامًا' : r > 2 ? 'غرامات' : 'غرام'; }
  function unit(n) { return n < 11 ? 'أيام' : 'يومًا'; }

  function draw() {
    var w = Number(kg.value), life = K.$('[name=life]:checked').dataset.f, kitten = life === 'kitten';
    /* Kittens need less per kilo as they grow. Heavy adults are counted as 6 kg */
    var rer = 70 * Math.pow(kitten ? w : Math.min(w, 6), .75), f = kitten ? Math.max(1.6, C.factor.kitten - .3 * (w - 1)) : C.factor[life];
    var grams = Math.round(f * rer / C.bag.kcal), days = Math.floor(C.bag.grams / grams), every = Math.max(7, days - 4);
    var rep = K.$('[name=how]:checked').dataset.r === 'repeat', price = rep ? Math.round(C.bag.price * C.repeat) : C.bag.price;
    on('[data-c]', 'c', w < 3.5 ? 1 : w < 5 ? 2 : w < 6.5 ? 3 : 4); on('[data-b]', 'b', grams < 50 ? 1 : grams < 85 ? 2 : 3);
    all('[data-kg]', w); all('[data-g]', grams); all('[data-d]', days); all('[data-u]', ar ? unit(days) : 'days');
    if (ar) all('[data-gw]', gram(grams));
    all('[data-bag]', C.bag.grams / 1000); all('[data-p1]', C.bag.price); all('[data-p2]', Math.round(C.bag.price * C.repeat));
    all('[data-every]', ar ? 'كل ' + every + ' ' + unit(every) + ' قبل أن يخلص، وتوقفه برسالة' : 'Every ' + every + ' days, before it runs out. One message stops it');
    K.$('#tip').textContent = kitten ? (w > 4 ? (ar ? 'هذا وزن قط بالغ، غيّر الاختيار' : 'That is an adult’s weight. Change the choice') : (ar ? 'تقديرًا، على أربع وجبات صغيرة' : 'an estimate, in four small meals')) : w >= 6.5 ? (ar ? 'محسوبة لوزن 6 كغ، اسأل طبيبه' : 'Worked out for 6 kg. Ask your vet') : w < 2.5 ? (ar ? 'هذا وزن قط صغير، غيّر الاختيار' : 'That is a kitten’s weight. Change the choice') : (ar ? 'تقديرًا، على وجبتين' : 'an estimate, in two meals');
    kg.setAttribute('aria-valuetext', w + (ar ? ' كغ' : ' kg'));
    K.$('#f-g').value = w + (ar ? ' كغ، ' : ' kg, ') + grams + (ar ? ' ' + gram(grams) + ' في اليوم' : ' g a day') + (rep ? (ar ? '، كل ' + every + ' ' + unit(every) : ', every ' + every + ' days') : ''); K.$('#f-t').value = price + cur;
  }
  kg.addEventListener('input', draw);
  K.$$('[name=life],[name=how]').forEach(function (x) { x.addEventListener('change', draw); });
  draw();
})();
