/* ------------------------------------------------------------------
   Everything you change without touching the code.
   كل ما تغيّره بلا لمس الكود. شرح كل سطر في docs/guide-ar.html
   Keep every " and every comma. Save a copy of this file first. | اترك كل " وكل فاصلة في مكانها، واحفظ نسخة من الملف قبل التعديل
------------------------------------------------------------------- */
window.SETTINGS = {

  /* How an order reaches you: "whatsapp" or "link" */
  orderBy: "whatsapp",

  /* WhatsApp number, country code first, digits only. Example: "966500000000" */
  whatsapp: "966500000000",

  /* Checkout or product address, used when orderBy is "link".
     A checkout page does not see what the visitor typed on this page. If your store reads notes from
     the address, mark the places and they are filled in: {ribbon} {to} {from} {line}
     Example: "https://shop.com/eid-box?note={to}, {ribbon}"
     If it does not, ask for the name and the card line at checkout, or use "whatsapp". */
  link: "",

  /* "Contact us" at the bottom: "mailto:you@shop.com" or a page address.
     Left empty, it opens WhatsApp. With no WhatsApp number either, the link is not shown */
  contact: "",

  price: 365,
  currency: { ar: "ر.س", en: "SAR" },

  /* Last order day before the season: "2027-03-04", or with the hour in Riyadh "2027-03-04T18:00".
     Leave "" to hide the whole section */
  lastDay: "2027-03-04T18:00",

  /* One line per city group. The hour is optional here too.
     To add a few words after the date: note: { ar: "...", en: "..." } */
  cities: [
    { ar: "الرياض",       en: "Riyadh",             until: "2027-03-04T18:00" },
    { ar: "جدة والدمام",  en: "Jeddah and Dammam",  until: "2027-03-02" },
    { ar: "بقية المدن",   en: "Other cities",       until: "2027-02-28" }
  ],

  /* One line per ribbon, as many as you sell. The first one is chosen when the page opens.
     "colour" paints the swatch and the edge of the card.
     "open" and "closed" are two photos, written without the ending: "img/gift-rose" means
     img/gift-rose.webp (large) and img/gift-rose-800.webp (for phones) */
  ribbons: [
    { ar: "وردي",    en: "Rose",  colour: "#D99AA0", open: "img/gift-rose",  closed: "img/closed-rose" },
    { ar: "كهرماني", en: "Amber", colour: "#C98A35", open: "img/gift-amber", closed: "img/closed-amber" },
    { ar: "عاجي",    en: "Ivory", colour: "#E9DCC6", open: "img/gift-ivory", closed: "img/closed-ivory" },
    { ar: "خمري",    en: "Wine",  colour: "#7E2540", open: "img/gift-wine",  closed: "img/closed-wine" }
  ]
};
