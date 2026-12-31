/* The demo is the app: who shares each dish decides every number on the page */
(function () {
  'use strict';
  var K = window.Kit, C = window.SITE || {}; if (!K || !C.dishes) return;
  var ar = K.ar, who = 'n', set = {}, ids = Object.keys(C.dishes), people = K.$$('[data-p]'), rows = K.$$('[data-i]'), owe = K.$('#owe');
  ids.forEach(function (d) { set[d] = String(C.start[d] || '').split(''); });
  function money(x) { x = Math.round(x * 100) / 100; return x % 1 ? x.toFixed(2) : String(x); }
  function label(d) { return K.$('[data-i=' + d + '] .row__n').firstChild.nodeValue.trim(); }
  function name(p) { return K.$('[data-p=' + p + '] span').textContent; }

  function draw() {
    people.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.p === who)); });
    rows.forEach(function (r) {
      var s = set[r.dataset.i]; r.setAttribute('aria-pressed', String(s.indexOf(who) > -1)); r.classList.toggle('none', s.length === 0);
      K.$$('[data-d]', r).forEach(function (i) { i.hidden = s.indexOf(i.dataset.d) < 0; });
    });
    var all = 0, left = 0; ids.forEach(function (d) { all += C.dishes[d]; if (!set[d].length) left += C.dishes[d]; });
    K.$('#bill').textContent = left ? (ar ? 'بقي ' + money(left) + ' ر.س لم يختره أحد' : money(left) + ' SAR still has no one on it') : (ar ? 'الفاتورة ' + money(all) + ' ر.س، ومعها رسوم خدمة ' + C.tip + '%' : 'Bill ' + money(all) + ' SAR, plus a ' + C.tip + '% tip');
    people.forEach(function (b) {
      var p = b.dataset.p, slip = K.$('[data-s=' + p + ']'), ul = K.$('ul', slip), sum = 0; ul.textContent = '';
      function line(a, v, d) { var li = document.createElement('li'); if (d) { var i = new Image(); i.src = 'img/' + d + '.webp'; i.width = i.height = 420; i.alt = ''; li.appendChild(i); } [a, money(v)].forEach(function (t) { var s = document.createElement('span'); s.textContent = t; li.appendChild(s); }); ul.appendChild(li); }
      /* Odd halalas go to the first people, so the shares always add up to the price */
      ids.forEach(function (d) { var i = set[d].indexOf(p), n = set[d].length; if (i > -1) { var c = Math.round(C.dishes[d] * 100), v = (Math.floor(c / n) + (i < c % n ? 1 : 0)) / 100; sum += v; line(label(d), v, d); } });
      sum = Math.round(sum * 100) / 100; var tip = Math.round(sum * C.tip) / 100; if (sum) line(ar ? 'رسوم خدمة' : 'Tip', tip); else line(ar ? 'لا أطباق بعد' : 'No dishes yet', 0);
      K.$('p b', slip).textContent = money(sum + tip);
      if (p === who) { K.$('[data-owe]').textContent = money(sum + tip); K.$('[data-who]').textContent = ar ? 'على ' + name(p) : name(p) + ' owes'; ['--c', '--t'].forEach(function (v) { owe.style.setProperty(v, b.style.getPropertyValue(v)); K.$('#app').style.setProperty(v, b.style.getPropertyValue(v)); }); }
    });
  }
  people.forEach(function (b) { b.addEventListener('click', function () { who = b.dataset.p; draw(); }); });
  rows.forEach(function (r) { r.addEventListener('click', function () { var s = set[r.dataset.i], i = s.indexOf(who); if (i > -1) s.splice(i, 1); else s.push(who); draw(); }); });

  /* App links. A link left on # is hidden, unless both are */
  var links = K.$$('[data-app]'), any = links.some(function (a) { return C[a.dataset.app] && C[a.dataset.app] !== '#'; });
  links.forEach(function (a) {
    var u = C[a.dataset.app]; if (u && u !== '#') a.href = u; else if (any) a.hidden = true;
    else a.addEventListener('click', function (e) { e.preventDefault(); K.say(ar ? 'ضع رابط التطبيق في ملف js/config.js' : 'Add your app links in js/config.js'); });
  });
  draw();
})();
