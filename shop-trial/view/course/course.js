/* COURSE LANDING PAGE. Plain JavaScript: no libraries, no tracking, nothing stored. */
if (typeof COURSE !== "undefined") {   // if not, a comma or a quote is missing in the settings: the line at the end of the page says so
  const english = document.documentElement.lang === "en";
  const code = english ? "en" : "ar";
  const find = (selector, root = document) => [...root.querySelectorAll(selector)];

  // Price and currency
  for (const el of find("[data-price]")) if (COURSE.price) el.textContent = COURSE.price;
  for (const el of find("[data-currency]")) if (COURSE.currency) el.textContent = COURSE.currency[code];

  // The course name, wherever the page says it
  const course = (COURSE.name || {})[code] || find("[data-name]")[0].textContent;
  for (const el of find("[data-name]")) el.textContent = course;

  // The live budget: income minus the rows. Arabic and Persian digits are read too, and decimals.
  const sheet = document.querySelector("[data-sheet]");         // a course with nothing to add up may delete the form
  const read = field => {
    const latin = field.value.replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/٫/g, ".");
    return Math.min(999999, parseFloat(latin.replace(/[^\d.]/g, "")) || 0);
  };
  const add = () => {
    const spent = find("[data-spend]", sheet).reduce((total, field) => total + read(field), 0);
    const left = read(sheet.querySelector("[data-income]")) - spent;
    const shown = (left < 0 ? "\u200E-" : "") + Math.abs(left).toLocaleString("en-US", { maximumFractionDigits: 2 });
    for (const el of find("[data-left]", sheet)) el.textContent = shown;
    sheet.querySelector("[data-sum]").classList.toggle("is-over", left < 0);
  };
  if (sheet) {
    sheet.addEventListener("input", add);
    sheet.addEventListener("focusout", event => {              // 2500 becomes 2,500 once you leave the cell
      if (event.target.value.trim()) event.target.value = read(event.target).toLocaleString("en-US", { maximumFractionDigits: 2 });
    });
    sheet.addEventListener("submit", event => event.preventDefault());
    add();
  }

  // Buying
  const toast = document.querySelector("[data-toast]");
  let hide;
  const tell = text => {
    toast.textContent = text;
    clearTimeout(hide);
    hide = setTimeout(() => (toast.textContent = ""), 5000);
  };
  const site = link => (/^([a-z]+:|[/.#])|\.html?$/i.test(link) ? link : link.includes("@") ? `mailto:${link}` : `https://${link}`);
  const chat = text => {                                       // a number without its country code opens nothing, so it is refused
    const digits = String(COURSE.whatsapp || "").replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/\D/g, "")
      .replace(/^00/, "").replace(/^(966|971|965|973|974|968|962|970|20)0(?=\d{8})/, "$1");     // 00966..., 9660 5...
    return digits.length > 9 && digits[0] !== "0" && !/^1[0125]\d{8}$/.test(digits) ? `https://wa.me/${digits}?text=${encodeURIComponent(text)}` : "";
  };
  const go = (event, address) => {
    if (address) {
      Object.assign(event.currentTarget, { href: address, target: "_blank", rel: "noopener" });
      return;
    }
    event.preventDefault();
    tell(english
      ? "Add your checkout link, or your WhatsApp number with the country code, in course.settings.js to make this button work."
      : "أضف رابط الدفع، أو رقم واتساب ومعه مفتاح الدولة، في course.settings.js ليعمل هذا الزر.");
  };
  for (const link of find("[data-buy]"))
    link.addEventListener("click", event => go(event,
      COURSE.checkout ? site(COURSE.checkout)
        : chat(english ? `Hello, I would like to buy the course: ${course}` : `السلام عليكم، أريد شراء الدورة: ${course}`)));
  const lesson = find("[data-first]")[0];
  if (lesson && COURSE.firstLesson) Object.assign(lesson, { href: site(COURSE.firstLesson), target: "_blank", rel: "noopener", hidden: false });
  const contact = COURSE.contact ? site(COURSE.contact) : chat(english ? `Hello, I have a question about the course: ${course}` : `السلام عليكم، عندي سؤال عن الدورة: ${course}`);
  for (const link of find("[data-ask]")) {
    link.hidden = !contact;
    if (contact) link.href = contact;
  }

  // Phone strip: off while a buy button of the page is on screen
  const strip = document.querySelector("[data-strip]");
  if (strip && "IntersectionObserver" in window) {
    const onScreen = new Map();
    strip.classList.add("is-off");
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) onScreen.set(entry.target, entry.isIntersecting);
      strip.classList.toggle("is-off", [...onScreen.values()].includes(true));
    });
    for (const button of find("main [data-buy]")) observer.observe(button);
  }
}
