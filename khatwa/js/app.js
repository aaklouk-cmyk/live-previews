/* A four minute workout: 40 seconds of work, 20 of rest, four moves. Then the staircase of weeks */
(function () {
  'use strict';
  var K = window.Kit, C = window.SITE || {}; if (!K) return;
  var ar = K.ar, WORK = C.work || 40, REST = C.rest || 20, moves = K.$$('.moves li'), stage = K.$('#stage'), go = K.$('#go'), clock = K.$('#clock'), sec = K.$('#sec'), figs = K.$$('.fg');
  var calm = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  var READY = C.ready || 10, ready = false, sound = true, audio = null, at = 0, left = WORK, resting = false, begun = false, run = null, beat = null, lock = null;

  function show(i) {
    var m = moves[i]; at = i;
    figs.forEach(function (f) { f.hidden = f.dataset.f.slice(0, -1) !== m.dataset.m; });
    moves.forEach(function (x, k) { x.classList.toggle('on', k === i); });
    K.$('#m-name').textContent = m.dataset.name; K.$('#m-tip').textContent = m.dataset.tip;
  }
  function swing(on) { clearInterval(beat); beat = null; stage.classList.remove('is-a'); if (on && !calm) beat = setInterval(function () { stage.classList.toggle('is-a'); }, 620); }
  function beep(high) {
    if (!sound || !audio) return;
    var o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.frequency.value = high ? 880 : 520; g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + (high ? .4 : .14));
    o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + .42);
  }
  function paint() {
    sec.textContent = clock.textContent = left; stage.classList.toggle('is-rest', resting || ready);
    if (ready) return;
    K.$('u', moves[at]).style.width = (resting ? 100 : Math.round((WORK - left) / WORK * 100)) + '%';
  }
  function awake(on) { if (on && navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { lock = l; }, function () {}); else if (lock) { lock.release(); lock = null; } }
  function stop() { clearInterval(run); run = null; swing(false); awake(false); }
  function finish() {
    stop(); at = 0; left = WORK; resting = false; stage.classList.remove('is-rest'); sec.textContent = clock.textContent = '✓'; beep(true);
    K.$('#m-name').textContent = ar ? 'خلصت. هذه أول خطوة' : 'Done. That was step one'; K.$('#m-tip').textContent = ar ? 'اشرب ماء، ثم شاهد باقي الدرج.' : 'Drink some water, then see the rest of the stairs.';
    K.$('#f-done').value = ar ? 'أكملته' : 'Finished'; go.textContent = ar ? 'أعد التمرين' : 'Do it again';
  }
  function tick() {
    left -= 1;
    if (left > 0 && left < 4) beep(false);
    if (left <= 0) {
      beep(true);
      if (ready) { ready = false; left = WORK; show(at); swing(true); paint(); return; }
      if (navigator.vibrate) navigator.vibrate(180);
      if (resting) { resting = false; left = WORK; show(at + 1); swing(true); }
      else if (at === moves.length - 1) { paint(); finish(); return; }
      else { resting = true; left = REST; swing(false); paint(); K.$('#m-name').textContent = ar ? 'خذ نفسًا' : 'Breathe'; K.$('#m-tip').textContent = (ar ? 'بعدها: ' : 'Next: ') + moves[at + 1].dataset.name; }
    }
    paint();
  }
  go.addEventListener('click', function () {
    if (run) { stop(); go.textContent = ar ? 'أكمل' : 'Carry on'; return; }
    if (!audio && (window.AudioContext || window.webkitAudioContext)) audio = new (window.AudioContext || window.webkitAudioContext)();
    if (sec.textContent === '✓' || !begun) {
      begun = ready = true; left = READY; moves.forEach(function (m) { K.$('u', m).style.width = 0; }); show(0); swing(true);
      figs.forEach(function (f) { new Image().src = f.src; });
      K.$('#m-tip').textContent = (ar ? 'استعد. أول حركة: ' : 'Get ready. First move: ') + moves[0].dataset.name;
    } else if (!resting) swing(true);
    paint(); awake(true); run = setInterval(tick, 1000); go.textContent = ar ? 'أوقف قليلًا' : 'Pause';
  });
  K.$('#snd').addEventListener('click', function () { sound = !sound; this.setAttribute('aria-pressed', String(sound)); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && run) go.click(); });
  /* A gentle loop until they start, so the figure is alive on arrival */
  sec.textContent = WORK; swing(true);

  /* Weeks: press a step, or use the arrow keys */
  var steps = K.$$('.st'), weeks = K.$$('[data-k]'), man = K.$('#man');
  var on = 0;
  function week(i) { on = i = Math.max(0, Math.min(11, i)); man.style.setProperty('--n', i); steps.forEach(function (s, k) { s.setAttribute('aria-pressed', String(k === i)); }); weeks.forEach(function (w, k) { w.classList.toggle('on', k === i); }); }
  steps.forEach(function (s, i) {
    s.addEventListener('click', function () { week(i); });
    s.addEventListener('keydown', function (e) { var d = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0; if (!d) return; e.preventDefault(); var n = Math.max(0, Math.min(11, i + d)); week(n); steps[n].focus(); });
  });
  K.$$('.wk__b [data-go]').forEach(function (b) { b.addEventListener('click', function () { week(on + Number(b.dataset.go)); }); });
  /* A finger can slide along the stairs */
  var stairs = K.$('#stairs'), slide = false;
  stairs.addEventListener('pointerdown', function () { slide = true; });
  ['pointerup', 'pointercancel'].forEach(function (n) { window.addEventListener(n, function () { slide = false; }); });
  stairs.addEventListener('pointermove', function (e) {
    if (!slide) return; var r = stairs.getBoundingClientRect(), t = (e.clientX - r.left) / r.width; week(Math.floor((ar ? 1 - t : t) * 12));
  });
  week(0);
  K.$$('[data-pr]').forEach(function (x) { if (C.prices) x.textContent = C.prices[x.dataset.pr]; });
})();
