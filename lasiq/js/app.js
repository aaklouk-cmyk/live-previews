/* Stickers: press to open, drag to move, one button to mix */
(function () {
  'use strict';
  var K = window.Kit, C = window.SITE || {}; if (!K) return;
  var ar = K.ar, board = K.$('#board'), all = K.$$('.st'), links = C.links || {}, any = Object.keys(links).some(function (k) { return links[k]; }), top = 1;

  function filled(o) { return Object.keys(o || {}).some(function (k) { return o[k]; }); }
  var some = any || filled(C.latest);

  all.forEach(function (s) {
    var a = K.$('a', s), url = links[a.dataset.link], x = 0, y = 0, ox = 0, oy = 0, from = null, moved = false;
    if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; } else if (some) s.hidden = true;
    function put() { s.style.setProperty('--dx', x + 'px'); s.style.setProperty('--dy', y + 'px'); }
    s.reset = function () { x = y = 0; put(); };
    s.addEventListener('pointerdown', function (e) { if (e.button) return; from = [e.clientX - x, e.clientY - y, e.clientX, e.clientY]; ox = x; oy = y; moved = false; });
    s.addEventListener('pointermove', function (e) {
      if (!from) return; if (e.pointerType === 'mouse' && !e.buttons) { from = null; s.classList.remove('up'); return; }
      if (!moved && Math.hypot(e.clientX - from[2], e.clientY - from[3]) < 8) return;
      /* An upward swipe scrolls the page, a sideways pull lifts the sticker */
      if (!moved && e.pointerType === 'touch' && Math.abs(e.clientX - from[2]) < Math.abs(e.clientY - from[3])) return;
      if (!moved) { moved = true; s.classList.add('up'); s.style.zIndex = ++top; if (s.setPointerCapture) s.setPointerCapture(e.pointerId); }
      /* The sticker stays on the board */
      var b = board.getBoundingClientRect(), w = s.offsetWidth, h = s.offsetHeight;
      x = Math.max(-s.offsetLeft, Math.min(b.width - w - s.offsetLeft, e.clientX - from[0])); y = Math.max(-s.offsetTop, Math.min(b.height - h - s.offsetTop, e.clientY - from[1])); put();
    });
    s.addEventListener('pointerup', function () { from = null; s.classList.remove('up'); if (moved) setTimeout(function () { moved = false; }, 0); });
    s.addEventListener('pointercancel', function () { x = ox; y = oy; put(); from = null; moved = false; s.classList.remove('up'); });
    a.addEventListener('click', function (e) {
      if (moved) { e.preventDefault(); moved = false; return; }
      if (!url) { e.preventDefault(); K.say(ar ? 'ضع روابطك في ملف js/config.js' : 'Add your links in js/config.js'); }
    });
  });

  /* Stickers left out leave no holes: the rest move up */
  var live = all.filter(function (s) { return !s.hidden; }), names = ['--x', '--y', '--X', '--Y', '--r'];
  function spot(s) { return names.map(function (n) { return s.style.getPropertyValue(n); }); }
  function place(L, S) { L.forEach(function (s, i) { s.reset(); names.forEach(function (n, k) { s.style.setProperty(n, S[i][k]); }); }); }
  place(live, all.map(spot)); board.style.setProperty('--rows', Math.ceil(live.length / 2)); board.style.setProperty('--drows', Math.ceil(live.length / 4));

  var posts = K.$$('.new a');
  posts.forEach(function (a) {
    var u = (C.latest || {})[a.dataset.post]; if (!u && some) { a.hidden = true; return; } if (u) { a.href = u; a.target = '_blank'; a.rel = 'noopener'; }
    else a.addEventListener('click', function (e) { e.preventDefault(); K.say(ar ? 'ضع روابطك في ملف js/config.js' : 'Add your links in js/config.js'); });
  });

  if (posts.filter(function (a) { return !a.hidden; }).length < 3) K.$('.new__g').classList.add('few');
  if (live.length < 2) K.$('.mix').hidden = true;
  if (posts.every(function (a) { return a.hidden; })) K.$('.new').hidden = true;

  /* Mixing swaps the places, so nothing covers anything */
  K.$('#mix').addEventListener('click', function () {
    var spots = live.map(spot);
    for (var i = spots.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = spots[i]; spots[i] = spots[j]; spots[j] = t; }
    place(live, spots);
  });
})();
