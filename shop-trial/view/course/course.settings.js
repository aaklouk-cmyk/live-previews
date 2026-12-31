/* COURSE SETTINGS. Edit here, save, refresh. | عدّل هنا، واحفظ، وحدّث الصفحة.
   Keep every " and every comma. Save a copy of this file first. | اترك كل " وكل فاصلة في مكانها، واحفظ نسخة من الملف قبل التعديل */
var COURSE = {
  price: 149,
  currency: { ar: "ر.س", en: "SAR" },
  // Shown in the last section, the phone bar and the WhatsApp message. Write it without the word "course"
  name: { ar: "إكسل من الصفر", en: "Excel from Zero" },

  // Where the buy button goes. A checkout link wins; with no link, WhatsApp is used.
  checkout: "",             // "https://..."
  whatsapp: "966500000000",             // country code first, digits only: "966500000000"

  // A video of the first lesson that anyone may watch (YouTube, Vimeo, your own site).
  // Fill it in and a "Watch" button appears in that section. Left empty, there is no button.
  firstLesson: "",

  // "Contact us" at the bottom: "mailto:you@school.com" or a page address.
  // Left empty it opens WhatsApp, and with no WhatsApp number the link is not shown.
  contact: ""
};
