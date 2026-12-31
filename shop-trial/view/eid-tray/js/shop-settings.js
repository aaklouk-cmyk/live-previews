/* Change prices, sizes, dates and the order address here.
   غيّر الأسعار والمقاسات والمواعيد وعنوان الطلب من هنا. الشرح في docs/guide-ar.html
   Keep every " and every comma. Save a copy of this file first. | اترك كل " وكل فاصلة في مكانها، واحفظ نسخة من الملف قبل التعديل */
var SHOP = {
  order: {
    way: "whatsapp",            // "whatsapp" or "link"
    whatsapp: "966500000000",               // country code first, digits only: "966500000000"
    link: ""                    // used when way is "link". {size} is replaced with 4, 8 or 12
  },

  // "Message us" at the bottom: "mailto:you@shop.com" or a page address.
  // Left empty it opens WhatsApp, and with no WhatsApp number the line is not shown
  contact: "",

  currency: { ar: "ر.س", en: "SAR" },

  // Last order moment in Riyadh time, with the hour or without it: "2027-03-04T18:00" or "2027-03-04".
  // Leave "" and the date line disappears
  lastOrder: "2027-03-04T18:00",

  startWith: 8,                 // the size chosen when the page opens
  // One block for each size. The number is the number of guests, and the page draws its button from it.
  // Another number? Change it. Fewer sizes? Delete a block, from its number to its closing },
  sizes: {
    4: {
      price: 210, photo: "images/tray-4", cups: "images/cups-6", plates: "images/plates-2",
      ar: { name: "صندوق الجلسة", cups: "6 فناجين",   pot: "دلّة 0.6 لتر", tray: "صينية 32 سم", plates: "صحنان",   summary: "6 فناجين، دلّة وصينية 32 سم" },
      en: { name: "The small box", cups: "6 cups",     pot: "0.6 litre coffee pot (dallah)", tray: "32 cm tray", plates: "2 plates", summary: "6 cups, a coffee pot and a 32 cm tray" }
    },
    8: {
      price: 345, photo: "images/tray-8", cups: "images/cups-10", plates: "images/plates-4",
      ar: { name: "صندوق العيد",  cups: "10 فناجين",  pot: "دلّة 1 لتر",   tray: "صينية 42 سم", plates: "4 صحون",  summary: "10 فناجين، دلّة وصينية 42 سم" },
      en: { name: "The Eid box",  cups: "10 cups",    pot: "1 litre coffee pot (dallah)",   tray: "42 cm tray", plates: "4 plates", summary: "10 cups, a coffee pot and a 42 cm tray" }
    },
    12: {
      price: 465, photo: "images/tray-12", cups: "images/cups-14", plates: "images/plates-6",
      ar: { name: "صندوق العزوة", cups: "14 فنجالًا", pot: "دلّة 1.5 لتر", tray: "صينية 52 سم", plates: "6 صحون",  summary: "14 فنجالًا، دلّة وصينية 52 سم" },
      en: { name: "The family box", cups: "14 cups",  pot: "1.5 litre coffee pot (dallah)", tray: "52 cm tray", plates: "6 plates", summary: "14 cups, a coffee pot and a 52 cm tray" }
    }
  }
};
