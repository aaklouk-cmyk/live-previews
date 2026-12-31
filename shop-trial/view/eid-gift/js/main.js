/* Eid gift landing page. No libraries, no tracking, nothing stored.
   The page reads complete without this file; it adds the live card, dates and the order message. */
(function () {
  "use strict";

  var S = window.SETTINGS;
  var lang = document.documentElement.lang === "en" ? "en" : "ar";
  if (!S) return;                       /* a comma or a quote is missing in settings.js: the line at the end of the page says so */
  var one = function (s) { return document.querySelector(s); };
  var all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  var WORDS = {
    ar: {
      months: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
      half: ["صباحًا", "مساءً"], until: "حتى ", gone: "انتهى الموعد", comma: "، ",
      over: "انتهى موعد الوصول قبل العيد",
      left: function (n) { return n === 0 ? "اليوم آخر يوم" : n === 1 ? "باقي يوم واحد" : n === 2 ? "باقي يومان" : n < 11 ? "باقي " + n + " أيام" : "باقي " + n + " يومًا"; },
      hello: "السلام عليكم، أريد علبة العيد", ribbon: "الشريط", to: "إلى", from: "من", line: "على البطاقة", empty: "البطاقة: لم أكتبها بعد", missing: "لم أكتبه بعد", price: "السعر",
      setup: "أضف رقم واتساب ومعه مفتاح الدولة، أو رابط الدفع، في js/settings.js ليعمل هذا الزر."
    },
    en: {
      months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
      half: ["am", "pm"], until: "Until ", gone: "Closed", comma: ", ",
      over: "Too late to arrive before Eid",
      left: function (n) { return n === 0 ? "Today is the last day" : n === 1 ? "1 day left" : n + " days left"; },
      hello: "Hello, I would like the Eid box", ribbon: "Ribbon", to: "To", from: "From", line: "On the card", empty: "Card: not filled in yet", missing: "not filled in yet", price: "Price",
      setup: "Add your WhatsApp number with the country code, or your checkout link, in js/settings.js to make this button work."
    }
  }[lang];

  /* ---- Price ---- */
  if (S.price) all("[data-price]").forEach(function (e) { e.textContent = S.price; });
  if (S.currency) all("[data-currency]").forEach(function (e) { e.textContent = S.currency[lang]; });

  /* ---- Live card: text only, never HTML ---- */
  var example = {}, typed = {};
  all("[data-show]").forEach(function (e) { example[e.dataset.show] = e.textContent; });
  all("[data-field]").forEach(function (input) {
    var key = input.dataset.field;
    function write() {
      typed[key] = input.value.trim();
      var started = typed.to || typed.from || typed.line;
      /* before anything is typed the card is an example; after that it shows only what was typed */
      ["to", "from", "line"].forEach(function (k) { var e = one('[data-show="' + k + '"]'); if (e) e.textContent = typed[k] || (started ? (k === "from" ? "" : "…") : example[k]); });
      one("[data-from-word]").hidden = Boolean(started && !typed.from);
      one(".card").classList.toggle("is-example", !started);
      var to = one('[data-show="to"]'); to.classList.toggle("is-long", to.textContent.length > 9);
    }
    input.addEventListener("input", write);
    write();
  });

  /* ---- Ribbon: the choices, both photos and the card edge come from SETTINGS.ribbons ---- */
  var ribbon = "", ribbons = S.ribbons || [];
  function swap(img, base, instant) {
    if (!img || !base) return;
    img.wanted = base;                                          /* two quick taps: only the last photo asked for is shown */
    if (img.getAttribute("src") === base + ".webp") { img.classList.remove("is-changing"); return; }
    function show() {
      if (img.wanted !== base) return;
      img.srcset = base + "-800.webp 800w, " + base + ".webp 1600w"; img.src = base + ".webp"; img.classList.remove("is-changing"); }
    if (instant) { show(); return; }
    var next = new Image();
    next.sizes = img.sizes;
    next.onload = show;
    next.onerror = function () { if (img.wanted === base) img.classList.remove("is-changing"); };
    img.classList.add("is-changing");
    next.srcset = base + "-800.webp 800w, " + base + ".webp 1600w";       /* the same choice of size the page will make */
    next.src = base + ".webp";
  }
  function useRibbon(r, instant) {
    ribbon = r[lang];
    document.documentElement.style.setProperty("--ribbon", r.colour);
    swap(one("[data-photo]"), r.open, instant);
    swap(one("[data-closed]"), r.closed, true);
  }
  var set = one("[data-ribbons]");
  if (ribbons.length) {
    set.textContent = "";
    set.style.setProperty("--choices", ribbons.length > 4 ? Math.ceil(ribbons.length / 2) : ribbons.length);
    ribbons.forEach(function (r, n) {
      var label = document.createElement("label"), input = document.createElement("input"), face = document.createElement("span"), dot = document.createElement("i");
      input.type = "radio"; input.name = "ribbon"; input.value = n; input.checked = n === 0;
      dot.style.background = r.colour;
      face.appendChild(dot); face.appendChild(document.createTextNode(r[lang]));
      label.appendChild(input); label.appendChild(face); set.appendChild(label);
      input.addEventListener("change", function () { useRibbon(r); });
    });
    useRibbon(ribbons[0], true);
  }
  one(".ribbon").hidden = ribbons.length < 2;

  /* ---- Dates, always read as days in Riyadh ---- */
  function parts(iso) {
    var m = /^(\d{4})-(\d\d)-(\d\d)(?:T(\d\d):(\d\d))?$/.exec(iso || "");
    if (!m && iso) console.warn("settings.js: \"" + iso + "\" is not a date this page can read. Write it as 2027-03-04 or 2027-03-04T18:00");
    return m ? { y: +m[1], m: +m[2], d: +m[3], h: m[4] ? +m[4] : null, min: +(m[5] || 0) } : null;
  }
  function say(iso) { var p = parts(iso); return p ? p.d + " " + WORDS.months[p.m - 1] : ""; }
  function hour(iso) { var p = parts(iso); return !p || p.h === null ? "" : WORDS.comma + (p.h % 12 || 12) + (p.min ? ":" + (p.min < 10 ? "0" : "") + p.min : "") + " " + WORDS.half[p.h < 12 ? 0 : 1]; }
  function daysLeft(iso, now) {
    var p = parts(iso); if (!p) return null;
    if (p.h !== null && now > Date.UTC(p.y, p.m - 1, p.d, p.h - 3, p.min)) return -1;     /* the hour has passed */
    var today = new Date(now + 3 * 36e5);                       /* UTC+3 */
    return Math.round((Date.UTC(p.y, p.m - 1, p.d) - Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())) / 864e5);
  }
  var box = one("[data-deadline]");
  if (box) {
    var n = daysLeft(S.lastDay, Date.now());
    if (n === null) box.hidden = true;
    else {
      one("[data-deadline-date]").textContent = say(S.lastDay);
      if (n < 0) { one("[data-deadline-title]").textContent = WORDS.over; one("[data-deadline-date]").hidden = true; }
      else { var left = one("[data-deadline-left]"); left.textContent = WORDS.left(n); left.hidden = false; }
      if (S.cities) {
        var list = one("[data-deadline-cities]"); list.textContent = "";
        S.cities.forEach(function (c) {
          if (!parts(c.until)) return;                          /* a date that cannot be read is left out, not shown half written */
          var row = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd");
          dt.textContent = c[lang]; dd.textContent = daysLeft(c.until, Date.now()) < 0 ? WORDS.gone : WORDS.until + say(c.until) + hour(c.until) + (c.note ? WORDS.comma + c.note[lang] : "");
          row.appendChild(dt); row.appendChild(dd); list.appendChild(row);
        });
      }
    }
  }

  /* ---- Order ---- */
  var message = one("[data-message]"), timer;
  function tell(text) { message.textContent = text; clearTimeout(timer); timer = setTimeout(function () { message.textContent = ""; }, 5000); }
  function orderText() {
    var t = [WORDS.hello];
    if (ribbon) t.push(WORDS.ribbon + ": " + ribbon);
    if (!typed.to && !typed.from && !typed.line) t.push(WORDS.empty);
    else ["to", "from", "line"].forEach(function (k) { t.push(WORDS[k] + ": " + (typed[k] || WORDS.missing)); });
    t.push(WORDS.price + ": " + (S.price || "") + " " + (S.currency ? S.currency[lang] : ""));
    return t.join("\n");
  }
  function chat(text) {
    /* 00966..., 9660 5... and Arabic digits are understood. A number without its country code opens nothing, so it is refused */
    var number = String(S.whatsapp || "").replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); }).replace(/\D/g, "").replace(/^00/, "").replace(/^(966|971|965|973|974|968|962|970|20)0(?=\d{8})/, "$1");
    return number.length > 9 && number.charAt(0) !== "0" && !/^1[0125]\d{8}$/.test(number) ? "https://wa.me/" + number + (text ? "?text=" + encodeURIComponent(text) : "") : "";
  }
  function site(link) { return /^([a-z]+:|[\/.#])|\.html?$/i.test(link) ? link : link.indexOf("@") > 0 && link.indexOf("/") < 0 ? "mailto:" + link : "https://" + link; }
  function checkout() {
    if (!S.link) return "";
    var said = { ribbon: ribbon, to: typed.to, from: typed.from, line: typed.line };
    return site(S.link).replace(/\{(ribbon|to|from|line)\}/g, function (all, key) { return encodeURIComponent(said[key] || ""); });
  }
  all("[data-how]").forEach(function (e) { e.hidden = S.orderBy === "link"; });
  all("[data-order]").forEach(function (link) {
    link.addEventListener("click", function (e) {
      var to = S.orderBy === "link" ? checkout() : chat(orderText());
      if (!to) { e.preventDefault(); tell(WORDS.setup); return; }
      link.href = to; link.target = "_blank"; link.rel = "noopener";
    });
  });
  all("[data-contact]").forEach(function (link) {
    var to = S.contact ? site(S.contact) : chat("");
    link.hidden = !to;
    if (to) link.href = to;
  });

  /* ---- Phone bar: only when no other order button is on screen ---- */
  var bar = one("[data-bar]"), seen = [];
  var buttons = all("main [data-order]");
  if (bar && "IntersectionObserver" in window) {
    bar.classList.add("is-away");
    var watch = new IntersectionObserver(function (list) {
      list.forEach(function (x) { seen[buttons.indexOf(x.target)] = x.isIntersecting; });
      bar.classList.toggle("is-away", seen.some(Boolean));
    });
    buttons.forEach(function (b) { watch.observe(b); });
  }
})();
