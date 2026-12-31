/* Guest tray landing page: plain JavaScript, no libraries, no tracking, nothing stored. */
(() => {
  "use strict";
  if (typeof SHOP === "undefined") return;     // a comma or a quote is missing in the settings: the line at the end of the page says so
  const page = document, lang = page.documentElement.lang === "en" ? "en" : "ar";
  const say = {
    ar: {
      guests: n => n === 1 ? "ضيف" : n === 2 ? "ضيفان" : n < 11 ? "ضيوف" : "ضيفًا",
      days: ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"],
      months: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
      title: d => `آخر يوم للطلب ${d}`, note: (day, hour) => `${day}${hour ? ` حتى ${hour}` : ""}، ويصلك قبل العيد.`,
      hour: (h, m) => `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "صباحًا" : "مساءً"}`,
      over: "انتهى موعد الوصول قبل العيد", overNote: "ما زلنا نشحن، والتوصيل حسب مدينتك.", open: "اطلب صندوقك",
      left: n => n === 0 ? "اليوم آخر يوم" : n === 1 ? "باقي يوم واحد" : n === 2 ? "باقي يومان" : n <= 10 ? `باقي ${n} أيام` : `باقي ${n} يومًا`,
      order: (box, n) => `السلام عليكم، أريد ${box.name}، عدد الضيوف ${n}\n${box.summary}`, price: "السعر",
      setup: "أضف رقم واتساب ومعه مفتاح الدولة، أو رابط الدفع، في js/shop-settings.js ليعمل هذا الزر."
    },
    en: {
      guests: n => n === 1 ? "guest" : "guests",
      days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
      title: d => `Order by ${d}`, note: (day, hour) => `${day}${hour ? ` until ${hour}` : ""}, and it reaches you before Eid.`,
      hour: (h, m) => `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "am" : "pm"}`,
      over: "Too late to arrive before Eid", overNote: "We still ship. Delivery time depends on your city.", open: "Order your box",
      left: n => n === 0 ? "Today is the last day" : n === 1 ? "1 day left" : `${n} days left`,
      order: (box, n) => `Hello, I would like ${box.name.replace("The", "the")} (${n} guests)\n${box.summary}`, price: "Price",
      setup: "Add your WhatsApp number with the country code, or your checkout link, in js/shop-settings.js to make this button work."
    }
  }[lang];

  /* Write one value into every element that asks for it with data-of="..." */
  const put = (key, value) => page.querySelectorAll(`[data-of="${key}"]`).forEach(el => { el.textContent = value; });

  /* ---- Size: one radio in the hero and one button in the order panel for each size in the settings ---- */
  const make = (tag, set = {}, ...inside) => { const el = Object.assign(page.createElement(tag), set); el.append(...inside); return el; };
  const set = page.querySelector(".guests__set"), row = page.querySelector(".sizes"), all = Object.keys(SHOP.sizes);
  const radios = all.map(n => make("input", { type: "radio", name: "guests", value: n }));
  const buttons = all.map(n => { const b = make("button", { type: "button", textContent: `${n} ${say.guests(+n)}` }); b.dataset.size = n; return b; });
  set.replaceChildren(...radios.map(r => make("label", {}, r, make("span", {}, make("b", { textContent: r.value }), " ", make("small", { textContent: say.guests(+r.value) })))));
  row.replaceChildren(...buttons);
  const photo = page.querySelector("[data-tray]");
  let size = String(SHOP.sizes[SHOP.startWith] ? SHOP.startWith : all[0]);   // a removed size falls back to the first one

  let wanted = "";                             // two quick taps: only the last photo asked for is shown
  const showPhoto = base => {
    wanted = base;
    if (photo.getAttribute("src") === `${base}.webp`) { photo.classList.remove("is-swapping"); return; }
    const next = new Image();
    next.onload = () => { if (wanted !== base) return; photo.srcset = `${base}-800.webp 800w, ${base}.webp 1500w`; photo.src = `${base}.webp`; photo.classList.remove("is-swapping"); };
    next.onerror = () => wanted === base && photo.classList.remove("is-swapping");
    photo.classList.add("is-swapping");
    next.sizes = photo.sizes;                  // the same choice of size the page will make
    next.srcset = `${base}-800.webp 800w, ${base}.webp 1500w`;
    next.src = `${base}.webp`;
  };
  const choose = value => {
    const box = SHOP.sizes[value];
    if (!box) return;
    size = String(value);
    Object.entries(box[lang]).forEach(([key, text]) => put(key, text));
    put("price", box.price);
    put("guests", `${size} ${say.guests(+size)}`);
    radios.forEach(r => { r.checked = r.value === size; });
    buttons.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.size === size)));
    showPhoto(box.photo);
    page.querySelectorAll("[data-pic]").forEach(img => { const base = box[img.dataset.pic]; if (base) img.src = `${base}.webp`; });
  };
  radios.forEach(r => r.addEventListener("change", () => choose(r.value)));
  buttons.forEach(b => b.addEventListener("click", () => choose(b.dataset.size)));
  put("currency", SHOP.currency[lang]);
  choose(size);

  /* ---- Last order day, in Riyadh time (UTC+3) ---- */
  const setDeadline = now => {
    const note = page.querySelector('[data-of="deadline-note"]'), left = page.querySelector('[data-of="days-left"]');
    const plain = /^\d{4}-\d\d-\d\d$/.test(SHOP.lastOrder);                    /* a day with no hour lasts until midnight */
    const end = Date.parse(plain ? `${SHOP.lastOrder}T23:59:59+03:00` : `${SHOP.lastOrder}:00+03:00`);
    if (SHOP.lastOrder && Number.isNaN(end)) console.warn(`shop-settings.js: "${SHOP.lastOrder}" is not a date this page can read. Write it as 2027-03-04T18:00 or 2027-03-04`);
    if (!SHOP.lastOrder || Number.isNaN(end)) { put("deadline", say.open); note.hidden = true; return; }
    if (now > end) { put("deadline", say.over); note.textContent = say.overNote; return; }
    const local = t => new Date(t + 3 * 36e5), day = t => Math.floor((t + 3 * 36e5) / 864e5), d = local(end);
    put("deadline", say.title(`${d.getUTCDate()} ${say.months[d.getUTCMonth()]}`));
    note.textContent = say.note(say.days[d.getUTCDay()], plain ? "" : say.hour(d.getUTCHours(), d.getUTCMinutes()));
    left.textContent = say.left(day(end) - day(now)); left.hidden = false;
  };
  setDeadline(Date.now());

  /* ---- Order ---- */
  const note = page.querySelector("[data-note]");
  let clear;
  const tell = text => { note.textContent = text; clearTimeout(clear); clear = setTimeout(() => { note.textContent = ""; }, 5000); };
  const chat = text => {
    // 00966..., 9660 5... and Arabic digits are understood. A number without its country code opens nothing, so it is refused
    const number = String(SHOP.order.whatsapp || "").replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/\D/g, "").replace(/^00/, "").replace(/^(966|971|965|973|974|968|962|970|20)0(?=\d{8})/, "$1");
    return number.length > 9 && number[0] !== "0" && !/^1[0125]\d{8}$/.test(number) ? `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ""}` : "";
  };
  const site = link => (/^([a-z]+:|[/.#])|\.html?$/i.test(link) ? link : link.includes("@") ? `mailto:${link}` : `https://${link}`);
  const target = () => {
    const { way, link } = SHOP.order, box = SHOP.sizes[size];
    if (way === "link") return link ? site(link).replace(/\{size\}/g, size) : "";
    return chat(`${say.order(box[lang], size)}\n${say.price}: ${box.price} ${SHOP.currency[lang]}`);
  };
  page.querySelectorAll("[data-how]").forEach(el => { el.hidden = SHOP.order.way === "link"; });
  page.querySelectorAll("[data-buy]").forEach(a => a.addEventListener("click", event => {
    const url = target();
    if (!url) { event.preventDefault(); tell(say.setup); return; }
    a.href = url; a.target = "_blank"; a.rel = "noopener";
  }));
  const contact = SHOP.contact ? site(SHOP.contact) : chat("");
  page.querySelector("[data-ask-line]").hidden = !contact;
  if (contact) page.querySelector("[data-ask]").href = contact;

  /* ---- Phone bar: rests while an order button of the page is on screen ---- */
  const dock = page.querySelector("[data-dock]");
  if ("IntersectionObserver" in window) {
    const visible = new Set();
    dock.classList.add("is-resting");
    const eye = new IntersectionObserver(entries => {
      entries.forEach(e => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
      dock.classList.toggle("is-resting", visible.size > 0);
    });
    page.querySelectorAll("main [data-buy]").forEach(b => eye.observe(b));
  }
})();
