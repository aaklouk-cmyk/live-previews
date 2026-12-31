/* Shared behaviour. No libraries. The page reads and works as plain HTML if this file does not load. */
(function () {
  'use strict';
  var d = document, C = window.SITE || {}, ar = d.documentElement.lang === 'ar';
  d.documentElement.classList.add('js');
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };

  /* Short message at the bottom of the screen */
  var toast = d.createElement('p'), timer;
  toast.className = 'toast'; toast.setAttribute('role', 'status'); toast.hidden = true;
  d.body.appendChild(toast);
  function say(text) {
    toast.hidden = false; toast.textContent = text;
    clearTimeout(timer); timer = setTimeout(function () { toast.hidden = true; }, 4500);
  }

  /* WhatsApp: the number lives in js/config.js */
  function ready() { return /^\d{8,15}$/.test(C.whatsapp || ''); }
  function send(text) {
    if (!ready()) { say(ar ? 'ضع رقم الواتساب في ملف js/config.js' : 'Add your WhatsApp number in js/config.js'); return false; }
    window.open('https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
    return true;
  }
  $$('[data-wa]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); send(a.getAttribute('data-wa')); });
  });

  /* Forms: check the required fields, then open WhatsApp with one line per field */
  function check(f) {
    var first = null;
    Array.prototype.slice.call(f.elements).filter(function (el) { return el.required && !el.disabled; }).forEach(function (el) {
      var ok = el.type === 'radio' ? !!$('input[name="' + el.name + '"]:checked', f) : el.checkValidity() && el.value.trim() !== '';
      var id = (el.id || el.name) + '-err', box = el.type === 'radio' ? el.closest('fieldset') : el.parentNode, m = d.getElementById(id);
      if (ok) { if (m) { m.remove(); el.removeAttribute('aria-describedby'); } el.removeAttribute('aria-invalid'); return; }
      el.setAttribute('aria-invalid', 'true');
      if (!m) {
        m = d.createElement('span'); m.className = 'err'; m.id = id;
        m.textContent = el.getAttribute('data-err') || (ar ? 'هذا الحقل مطلوب' : 'This field is needed');
        box.appendChild(m); el.setAttribute('aria-describedby', id);
      }
      first = first || el;
    });
    if (first) first.focus();
    return !first;
  }
  function lines(f) {
    var out = [];
    /* f.elements also holds the fields that stand outside the form with form="id" */
    Array.prototype.slice.call(f.elements).forEach(function (el) {
      if (el.tagName === 'FIELDSET' || el.tagName === 'BUTTON' || el.disabled || !el.name || !el.value || ((el.type === 'radio' || el.type === 'checkbox') && !el.checked)) return;
      var l = el.getAttribute('data-label'), v = el.tagName === 'SELECT' ? el.options[el.selectedIndex].text : (el.getAttribute('data-value') || el.value);
      if (l) out.push(l + ': ' + v);
    });
    return out.join('\n');
  }
  $$('form[data-order]').forEach(function (f) {
    f.setAttribute('novalidate', '');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (check(f) && send(f.getAttribute('data-order') + '\n' + lines(f))) f.dispatchEvent(new CustomEvent('sent'));
    });
  });

  /* Contact details from config.js */
  $$('[data-site]').forEach(function (el) {
    var v = C[el.getAttribute('data-site')];
    if (!v) return;
    if (el.tagName === 'A') el.href = (el.getAttribute('data-prefix') || '') + v; else el.textContent = v;
  });

  /* Sections rise once as they come into view */
  var rise = $$('.rise');
  if (rise.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    rise.forEach(function (x) { io.observe(x); });
  } else rise.forEach(function (x) { x.classList.add('in'); });

  /* The fixed bar steps aside while the opening or the order form is on screen */
  var bar = $('.bar'), stops = $$('[data-hide-bar]');
  if (bar && stops.length && 'IntersectionObserver' in window) {
    var seen = [];
    var bo = new IntersectionObserver(function (es) {
      es.forEach(function (x) { seen = seen.filter(function (s) { return s !== x.target; }); if (x.isIntersecting) seen.push(x.target); });
      bar.classList.toggle('bar--off', seen.length > 0);
    });
    stops.forEach(function (x) { bo.observe(x); });
  }

  window.Kit = { $: $, $$: $$, say: say, send: send, check: check, lines: lines, ar: ar };
})();
