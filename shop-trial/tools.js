/* The three free tools. Everything is worked out here, in the browser. Nothing is sent or stored. */
(() => {
  "use strict";
  const en = document.documentElement.lang === "en", $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const latin = v => String(v).replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/٫/g, ".").replace(/[٬\s\u00a0]/g, "");
  /* "12,5" and "12،5" are twelve and a half, "1,250" is a thousand */
  const number = v => {                                                       /* the one number in what was typed, or null. 4.250 is four and a quarter, as prices are written in Kuwait */
    const m = /\d[\d.,]*/.exec(latin(v).replace(/،/g, ",")); if (!m) return null; let t = m[0].replace(/[.,]+$/, "");
    if (/[\d+*\/×=−-]/.test(latin(v).replace(m[0], ""))) return null;
    if (/^\d{1,3}((\.\d{3}){2,}(,\d+)?|\.\d{3},\d+)$/.test(t)) t = t.replace(/\./g, "").replace(",", "."); else if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(t)) t = t.replace(/,/g, "");
    return parseFloat(t.replace(",", ".")) || 0; };
  const amount = v => number(v) || 0;
  const say = (box, t) => { $("[data-say]", box).textContent = t; };

  /* 1. WhatsApp link and code */
  const lf = $('[data-tool="link"]'), lr = $('[data-res="link"]'), blank = $("[data-qr]", lr).innerHTML;
  const drawLink = () => {
    let n = latin(lf.elements.phone.value).replace(/\D/g, "").replace(/^00/, "");
    const text = lf.elements.text.value.trim(), extra = /^(966|971|965|973|974|968|962|970|20|44|90)0(?=\d{8})/.exec(n);
    if (extra) n = extra[1] + n.slice(extra[0].length);                       /* 966 050... is written by habit; the 0 has to go */
    const bare = /^(5\d{8}|1[0125]\d{8})$/.test(n), LEN = { 966: 12, 971: 12, 965: 11, 973: 11, 974: 11, 968: 11, 962: 12, 970: 12, 20: 12, 44: 12, 90: 12 }, known = Object.keys(LEN).find(c => n.startsWith(c)),
      long = n.length > (known ? LEN[known] : 15), ok = !long && (known ? n.length === LEN[known] : n.length >= 10) && n[0] !== "0" && !bare, odd = !n && lf.elements.phone.value.trim();
    const url = "https://wa.me/" + (ok ? n + (text ? "?text=" + encodeURIComponent(text) : "") : "");
    $("[data-link]", lr).textContent = url; $("[data-copy-link]", lr).disabled = !ok;
    const save = $("[data-qr-save]", lr); let svg = "";
    if (ok) {
      let q; for (const level of ["M", "L"]) { try { q = qrcode(0, level); q.addData(url); q.make(); break; } catch (_) { q = null; } }
      if (!q) { say(lr, en ? "The link works, but the message is too long for a code. Shorten it." : "الرابط يعمل، لكن الرسالة أطول من أن تدخل في رمز. اختصرها."); }
      if (q) { const c = q.getModuleCount(); let d = "";
      for (let y = 0; y < c; y++) for (let x = 0; x < c; x++) if (q.isDark(y, x)) d += `M${x + 4} ${y + 4}h1v1h-1z`;
      svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${c + 8} ${c + 8}" role="img" aria-label="QR"><rect width="${c + 8}" height="${c + 8}" rx="4" fill="#fff"/><path d="${d}" fill="#0E1A24"/></svg>`;
      const cv = document.createElement("canvas"), g = cv.getContext && cv.getContext("2d"), k = 24; cv.width = cv.height = (c + 8) * k;
      if (g) { g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = "#0E1A24"; for (let y = 0; y < c; y++) for (let x = 0; x < c; x++) if (q.isDark(y, x)) g.fillRect((x + 4) * k, (y + 4) * k, k, k); save.href = cv.toDataURL("image/png"); }
      save.removeAttribute("aria-disabled"); say(lr, c > 90 ? (en ? "This message makes a very dense code. Shorten it if you print it small." : "هذه الرسالة تجعل الرمز كثيفًا جدًا. اختصرها إن كنت ستطبعه صغيرًا.") : extra ? (en ? "We removed the extra 0 after the country code." : "حذفنا الصفر الزائد بعد مفتاح الدولة.") : "");
      } else { save.removeAttribute("href"); save.setAttribute("aria-disabled", "true"); }
    } else {
      save.removeAttribute("href"); save.setAttribute("aria-disabled", "true");
      say(lr, odd ? (en ? "Digits only, please." : "أرقام فقط من فضلك.") : long ? (en ? "This number is too long. Check it." : "الرقم أطول من اللازم. راجعه.") : !n ? "" : n[0] === "0" || bare ? (en ? "Start with the country code, without the first 0. Example: 966 5XX" : "ابدأ بمفتاح الدولة، بلا الصفر الأول. مثال: 966 5XX") : (en ? "This number is still short. Keep typing." : "الرقم ناقص. أكمله."));
    }
    const box = $("[data-qr]", lr); box.innerHTML = svg || blank; box.classList.toggle("is-blank", !svg);
  };
  lf.addEventListener("input", drawLink); lf.addEventListener("submit", e => e.preventDefault());
  $("[data-copy-link]", lr).addEventListener("click", () => HindamCopy($("[data-link]", lr).textContent, t => say(lr, t))); drawLink();

  /* 2. What you keep per order. A returned order loses the sale; its shipping, the way back and the ad are still spent */
  const pf = $('[data-tool="profit"]'), pr = $('[data-res="profit"]');
  const profit = () => {
    const v = n => amount(pf.elements[n].value), pc = n => Math.min(100, v(n)) / 100, price = v("price"), back = pc("back"), kept = 1 - back;
    const parts = [[en ? "Product" : "المنتج", v("cost") * (kept + back * pc("lost"))], [en ? "Shipping, both ways" : "الشحن ذهابًا وإيابًا", v("ship") + back * v("ret")], [en ? "Ads" : "الإعلان", v("ads")], [en ? "Fees" : "العمولة", price * kept * pc("fee")]];
    const income = price * kept, keep = income - parts.reduce((a, b) => a + b[1], 0), f = n => (n < 0 ? "\u2212" : "") + Math.abs(n).toLocaleString("en-US", { maximumFractionDigits: 2 });
    const out = $("[data-keep]", pr); out.textContent = f(keep); out.classList.toggle("is-less", keep < 0);
    const odd = [...pf.elements].filter(f => f.value && f.value.trim() && (number(f.value) === null || (/^(fee|back|lost)$/.test(f.name) && number(f.value) > 100)));
    [...pf.elements].forEach(f => odd.includes(f) ? f.setAttribute("aria-invalid", "true") : f.removeAttribute("aria-invalid"));
    const no = !price || odd.length > 0; out.textContent = no ? "…" : out.textContent; if (no) out.classList.remove("is-less");
    const all = [[en ? "Sales, after returns" : "البيع بعد المرتجع", income], ...parts, [en ? "You keep" : "يبقى لك", keep, 1]], top = Math.max(income, ...all.map(x => x[1]), 1);
    $("[data-bars]", pr).replaceChildren(...(no ? [] : all).map(([n, x, k]) => { const row = document.createElement("div"), a = document.createElement("span"), b = document.createElement("span"), i = document.createElement("i"), t = document.createElement("em"); if (k) row.className = "k"; i.style.width = Math.max(0, x / top * 100) + "%"; t.textContent = n; a.append(i, t); b.textContent = f(x); b.dir = "ltr"; row.append(a, b); return row; }));
    $("[data-hint]", pr).textContent = odd.length ? (en ? "We could not read one of the numbers. Digits only, and percentages up to 100." : "لم نقرأ أحد الأرقام. اكتب أرقامًا فقط، والنسب حتى 100.") : no ? (en ? "Type your selling price first." : "اكتب سعر البيع أولًا.") : keep < 0 ? (en ? "You lose money on each order at this price." : "بهذا السعر تخسر في كل طلب.") : (en ? "On average per order, before tax and your own time. We assume a returned order gives you back the fee." : "في المتوسط لكل طلب، قبل الضريبة ووقتك. افترضنا أن العمولة تعود إليك في الطلب المرتجع.");
  };
  pf.addEventListener("input", profit); pf.addEventListener("submit", e => e.preventDefault()); profit();

  /* 3. First message to a company */
  const mf = $('[data-tool="message"]'), mr = $('[data-res="message"]');
  const OFFER = en
    ? { event: "We can prepare guest gifts for your events, in the number and by the date you set.", gift: "It could go into the gift boxes you build for companies, at a bulk price.", hotel: "It could be a welcome gift in your rooms, delivered each month in the quantity you need.", cafe: "We can supply it monthly in a fixed quantity, and change the amount when you need to." }
    : { event: "يمكننا تجهيز توزيعات لضيوف مناسباتكم، بالعدد والتاريخ اللذين تحددونهما.", gift: "يناسب صناديق الهدايا التي تجهّزونها للشركات، وبسعر الكمية.", hotel: "يناسب ضيافة الغرف وهدايا الاستقبال، ونورّده شهريًا بالكمية التي تحتاجونها.", cafe: "نورّده لكم شهريًا بكمية ثابتة، ونغيّرها متى احتجتم." };
  const message = () => {
    const v = (n, d) => mf.elements[n].value.trim() || d, store = v("store", en ? "[your store]" : "[اسم متجرك]"), item = v("product", en ? "[your product]" : "[منتجك]"), least = Math.round(amount(v("min", ""))), min = least || (en ? "[your minimum]" : "[أقل كمية]");
    const pieces = min === 1 ? "قطعة واحدة" : min === 2 ? "قطعتان" : min % 100 > 2 && min % 100 < 11 ? min + " قطع" : min % 100 > 10 ? min + " قطعة" : min + " قطعة";
    $("[data-mtext]", mr).textContent = en
      ? `Hello,\n\nI am writing from ${store}. We sell ${item}.\n${OFFER[mf.elements.kind.value]}\n\nOur smallest bulk order is ${min} ${min === 1 ? "piece" : "pieces"}. I can send a sample and a price list to the right person on your team.\n\nIf this is not a fit right now, thank you for your time. I will not write again.`
      : `السلام عليكم ورحمة الله،\n\nمعكم ${/^(ال)?متجر/.test(store) ? "" : "متجر "}${store}، ومنتجنا: ${item}.\n${OFFER[mf.elements.kind.value]}\n\nأقل كمية ${pieces}، ويمكنني إرسال عيّنة وقائمة أسعار إلى المسؤول عن المشتريات.\n\nوإن لم يناسبكم العرض الآن فشكرًا لوقتكم، ولن نكرر الرسالة.`;
  };
  mf.addEventListener("input", message); mf.addEventListener("submit", e => e.preventDefault()); message();
  $("[data-copy-msg]", mr).addEventListener("click", () => HindamCopy($("[data-mtext]", mr).textContent, t => say(mr, t)));
})();
