/* Shop behaviour. Prices, checkout links and contact details come from settings.js, the one file the owner edits. */
(() => {
  "use strict";
  const S = window.HINDAM || {}, en = document.documentElement.lang === "en";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  document.documentElement.classList.add("js");
  const W = en
    ? { buy: "Buy now", soon: "Opening soon", gone: "Not available now", away: "This template is not on sale at the moment.", pay: "You pay on Gumroad’s secure page, and the download link reaches your inbox right away.", wait: "Sales open soon. Try the full page now.", shown: n => n === 1 ? "1 template" : n + " templates", inside: "What is in the HTML version", paid: "Bought with", copied: "Copied.", nocopy: "Select the text and copy it yourself.", hello: "Hello Hindam,", name: "Name", link: "Link", ready: "Your message is ready. Send it from here.", noway: "Copy the message for now. Our contact details are not on the site yet.", need: "Please fill in this field.", post: "This does not look like an email address.", num: "Check this number in settings.js: the country code is missing" }
    : { buy: "اشترِ الآن", soon: "يفتح البيع قريبًا", gone: "غير متاح الآن", away: "هذا القالب ليس معروضًا للبيع حاليًا.", pay: "الدفع في صفحة Gumroad الآمنة، ورابط التحميل يصلك على بريدك مباشرة.", wait: "نفتح البيع قريبًا. جرّب القالب كاملًا الآن.", shown: n => n === 1 ? "قالب واحد" : n === 2 ? "قالبان" : n < 11 ? n + " قوالب" : n + " قالبًا", inside: "ما في نسخة HTML", paid: "البريد الذي اشتريت به", copied: "نُسخت.", nocopy: "حدّد النص وانسخه بنفسك.", hello: "السلام عليكم هندام،", name: "الاسم", link: "الرابط", ready: "رسالتك جاهزة. أرسلها من هنا.", noway: "انسخ الرسالة الآن، فوسائل التواصل لم تُضف إلى الموقع بعد.", need: "اكتب هنا من فضلك.", post: "هذا لا يشبه عنوان بريد. راجعه من فضلك.", num: "راجع الرقم في settings.js: ينقصه مفتاح الدولة" };
  const web = u => /^https:\/\//.test(u || "") ? u : "";
  /* 00966..., 9660 5... and Arabic digits are understood. A number without its country code is refused, and the contact page says so */
  const digits = v => { const n = String(v || "").replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/\D/g, "").replace(/^00/, "").replace(/^(966|971|965|973|974|968|962|970|20)0(?=\d{8})/, "$1"); return n.length > 9 && n[0] !== "0" && !/^1[0125]\d{8}$/.test(n) ? n : ""; };

  /* ---- Prices, versions and buy buttons: all from settings.js, so an edit there needs no rebuild ---- */
  const L = en ? "en" : "ar", sign = (S.currency || {}).sign || "$";
  const NAMES = {
    html: en ? ["HTML, one project", "For you or one client"] : ["HTML، مشروع واحد", "لك أو لعميل واحد"],
    "html-agency": en ? ["HTML, agency licence", "For all your client projects"] : ["HTML، رخصة الوكالات", "لمشاريع عملائك كلها"],
    figma: en ? ["Figma file", "The design on its own, no code"] : ["ملف Figma", "التصميم وحده، بلا كود"]
  };
  const label = o => o.name ? [o.name[L], (o.note || {})[L] || ""] : NAMES[o.id] || [o.id, ""];
  const offers = id => ((S.products || {})[id] || []).filter(o => o.show && o.price > 0);
  const make = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; };
  const paint = (id, o) => {
    $$(`[data-price="${id}"]`).forEach(e => { e.textContent = sign + o.price; });
    $$(`[data-buy="${id}"]`).forEach(b => {
      const u = web(o.link); b.textContent = u ? W.buy : W.soon;
      if (u) { b.href = u; b.removeAttribute("aria-disabled"); b.removeAttribute("role"); }
      else { b.removeAttribute("href"); b.setAttribute("aria-disabled", "true"); b.setAttribute("role", "link"); }
    });
    $$("[data-bar]").forEach(b => { if (!$(`[data-buy="${id}"]`, b)) return; const u = web(o.link); $("[data-buy]", b).hidden = !u; $("[data-bar-live]", b).hidden = Boolean(u); });   /* before the sale opens, the phone bar offers the live preview */
    const note = $("[data-note]"); if (note && $(`.pd [data-buy="${id}"]`)) note.textContent = web(o.link) ? W.pay : W.wait;
    const near = (S.currency || {}).about, about = $("[data-about]"); if (about && $(`.pd [data-buy="${id}"]`)) { about.hidden = !(near && near.rate && near[L]); if (!about.hidden) about.textContent = near[L].replace("{n}", Math.round(o.price * near.rate)); }
    const said = $("[data-offer-note]"); if (said && $(`.pd [data-buy="${id}"]`)) said.textContent = label(o)[0];
  };
  Object.keys(S.products || {}).forEach(id => { const o = offers(id)[0]; if (o) { paint(id, o); return; }
    /* nothing of this template is on sale: it leaves every list, and its own page says so */
    $$(`[data-piece="${id}"]`).forEach(e => { e.hidden = true; });
    $$(`[data-price="${id}"]`).forEach(e => { e.parentNode.hidden = true; });
    $$(`[data-buy="${id}"]`).forEach(b => { b.textContent = W.gone; b.removeAttribute("href"); b.setAttribute("aria-disabled", "true"); b.setAttribute("role", "link"); });
    if ($(`.pd [data-buy="${id}"]`)) { $("[data-note]").textContent = W.away; $("[data-offer-note]").hidden = true; const a = $("[data-about]"); if (a) a.hidden = true; } });
  $$("[data-pieces]").forEach(e => { e.hidden = !$$("[data-piece]", e).some(x => !x.hidden); });
  $$("[data-offers]").forEach(f => {
    const list = offers(f.dataset.offers); f.hidden = list.length < 2; if (f.hidden) return;
    list.forEach((o, n) => {
      const row = make("label"), input = make("input"), words = make("span"), price = make("span", undefined, "num"), [name, note] = label(o);
      Object.assign(input, { type: "radio", name: "offer", value: o.id, checked: n === 0 });
      words.append(make("b", name), make("small", note)); price.dir = "ltr"; price.textContent = sign + o.price;
      row.append(input, words, price); f.append(row);
    });
    f.addEventListener("change", e => paint(f.dataset.offers, list.find(o => o.id === e.target.value)));
    if (list.some(o => !/^html/.test(o.id))) $$("[data-inside]").forEach(e => { e.textContent = W.inside; });
  });
  const sold = new Set(Object.keys(S.products || {}).flatMap(id => offers(id).map(o => o.id)));
  $$("[data-if-offer]").forEach(e => { e.hidden = !sold.has(e.dataset.ifOffer); });

  /* ---- Services: hidden ones leave every page ---- */
  $$("[data-service]").forEach(e => { const s = (S.services || {})[e.dataset.service]; if (s) e.textContent = sign + s.price; });
  $$("[data-service-item]").forEach(e => { const s = (S.services || {})[e.dataset.serviceItem]; e.hidden = !(s && s.show); });
  $$("[data-from]").forEach(e => { const s = (S.services || {})[e.dataset.from]; e.hidden = !(s && s.from); });
  $$("[data-if-service]").forEach(e => { const s = (S.services || {})[e.dataset.ifService]; e.hidden = !(s && s.show); });
  const none = !Object.values(S.services || {}).some(s => s.show);
  $$("[data-services-link]").forEach(e => { (e.closest("li") || e).hidden = none; });
  $$("[data-services-page]").forEach(e => { e.hidden = none; }); $$("[data-services-none]").forEach(e => { e.hidden = !none; });
  $$("[data-services]").forEach(e => { e.hidden = !$$("[data-service-item]", e).some(x => !x.hidden); });

  /* ---- Contact details, seller and the numbers in the legal pages ---- */
  const fill = (sel, text, href) => $$(sel).forEach(e => { const a = document.createElement(href ? "a" : "bdi"); a.textContent = text; if (href) a.href = href; e.replaceChildren(a); });
  const mail = String(S.email || "").trim(), wa = digits(S.whatsapp);
  if (mail) fill("[data-c-mail]", mail, "mailto:" + mail);
  else if (wa) fill(".lg [data-c-mail]", "+" + wa, "https://wa.me/" + wa);
  if (wa) fill("[data-c-wa]", "+" + wa, "https://wa.me/" + wa);
  if (mail || wa) $$("[data-c-row]").forEach(e => { e.hidden = !(e.dataset.cRow === "mail" ? mail : wa || S.whatsapp); });
  if (S.whatsapp && !wa) $$("[data-c-wa]").forEach(e => { e.replaceChildren(make("mark", W.num)); e.closest("[data-c-row]").hidden = false; });
  const who = (S.seller || {})[L]; if (who) fill("[data-seller]", who);
  const draft = S.draft !== false || !who || !(mail || wa);          /* the legal pages stay drafts until they name the seller and a way to reach them */
  const T = S.terms || {}, UNIT = { replyDays: 0, fixDays: 0, refundDays: 1, keepMonths: 2 };
  const span = (k, n) => {
    const u = UNIT[k]; if (en) return `${n} ${["working day", "day", "month"][u]}${n === 1 ? "" : "s"}`;
    const [one, two, few, many] = [["يوم عمل واحد", "يومي عمل", "أيام عمل", "يوم عمل"], ["يوم واحد", "يومين", "أيام", "يومًا"], ["شهر واحد", "شهرين", "أشهر", "شهرًا"]][u];
    return n === 1 ? one : n === 2 ? two : n < 11 ? `${n} ${few}` : `${n} ${many}`;
  };
  $$("[data-term]").forEach(e => { const n = +T[e.dataset.term]; if (n > 0) e.textContent = span(e.dataset.term, n); });
  const law = (T.law || {})[L]; $$("[data-law]").forEach(e => { if (law) e.textContent = law; else if (!draft) e.closest(".lg__r").hidden = true; });
  const lib = S.sections || {}, use = (lib.terms || {})[L];
  $$("[data-lib-link], .ft a[href='sections.html']").forEach(e => { (e.closest("li") || e).hidden = lib.show === false; });
  $$("[data-lib-terms]").forEach(e => { if (use) e.textContent = use; });
  document.documentElement.classList.toggle("is-draft", draft);
  $$("[data-draft]").forEach(e => { e.hidden = !draft; });

  /* ---- Menu closes on a tap outside or Escape ---- */
  const menu = $(".menu");
  document.addEventListener("click", e => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && menu.open) { menu.open = false; $("summary", menu).focus(); } });

  /* ---- Gallery filter. The choice lives in the address, so it can be shared ---- */
  const list = $("[data-list]");
  if (list) {
    const chips = $$("[data-chip]"), cards = $$("[data-f]", list);
    const show = key => {
      if (!chips.some(c => c.dataset.chip === key)) key = "all";
      let n = 0; cards.forEach(c => { const on = key === "all" || c.dataset.f.split(" ").includes(key); c.classList.toggle("is-off", !on); n += on && !c.hidden; });
      chips.forEach(c => c.dataset.chip === key ? c.setAttribute("aria-current", "true") : c.removeAttribute("aria-current"));
      $("[data-count]").textContent = W.shown(n); $("[data-empty]").hidden = n > 0;
    };
    chips.forEach(c => { const k = c.dataset.chip; c.hidden = k !== "all" && !cards.some(x => !x.hidden && x.dataset.f.split(" ").includes(k)); });
    const now = () => new URLSearchParams(location.search).get("f") || "all";
    chips.forEach(c => c.addEventListener("click", e => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); const k = c.dataset.chip; show(k); try { history.pushState(null, "", k === "all" ? location.pathname : "?f=" + k); } catch (_) { /* opened as a local file */ } }));
    addEventListener("popstate", () => show(now())); show(now());
  }

  /* ---- Product stage: screen size and language ---- */
  const stage = $("[data-stage]");
  if (stage) {
    const state = { v: matchMedia("(max-width:700px)").matches ? "m" : "d", l: en ? "en" : "ar" }, img = $("[data-shot]", stage), box = $(".stg__s", stage);
    const look = () => { stage.classList.toggle("is-m", state.v === "m"); stage.classList.toggle("is-d", state.v === "d"); };
    $$('[data-set="v"]', stage).forEach(b => b.setAttribute("aria-pressed", String(b.value === state.v))); look();
    $$("[data-set]", stage).forEach(b => b.addEventListener("click", () => {
      state[b.dataset.set] = b.value; $$(`[data-set="${b.dataset.set}"]`, stage).forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      const next = new Image(); next.onload = () => { const src = $("source", stage); if (src) src.remove(); img.width = next.naturalWidth; img.height = next.naturalHeight; img.src = next.src; look(); box.scrollTop = 0; };
      next.src = `${stage.dataset.base}-${state.l}-${state.v}.webp`;
    }));
  }

  /* ---- Phone buy bar rests while the main buy button is on screen ---- */
  const bar = $("[data-bar]"), main = $(".pd [data-buy]");
  if (bar && main && "IntersectionObserver" in window) { bar.classList.add("is-off"); new IntersectionObserver(x => bar.classList.toggle("is-off", x[x.length - 1].isIntersecting)).observe(main); }

  /* ---- Copy ---- */
  const copy = async (text, say) => { try { await navigator.clipboard.writeText(text); say(W.copied); } catch (_) { say(W.nocopy); } };
  window.HindamCopy = copy;

  /* ---- Request forms: they prepare a message, the visitor sends it ---- */
  $$("[data-form]").forEach(form => {
    const sel = form.elements.what, out = $("[data-out]", form), msg = $("[data-msg]", form), say = t => { msg.textContent = t; };
    $$("option", sel).forEach(o => { const x = (S.services || {})[o.value]; if (x && !x.show) o.remove(); });
    const wanted = new URLSearchParams(location.search).get("s"); if (wanted && [...sel.options].some(o => o.value === wanted)) sel.value = wanted;
    $$("[data-pick]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); sel.value = a.dataset.pick; form.closest("section").scrollIntoView(); form.elements.name.focus({ preventScroll: true }); }));
    form.noValidate = true;
    form.addEventListener("input", e => { e.target.removeAttribute("aria-invalid"); out.hidden = true; });
    form.addEventListener("submit", e => {
      e.preventDefault();
      const bad = $$("[required]", form).find(f => !f.value.trim());
      if (bad) { bad.setAttribute("aria-invalid", "true"); bad.focus(); say(W.need); return; }
      const post = form.elements.paid; if (post && post.value.trim() && !/^\S+@\S+\.\S+$/.test(post.value.trim())) { post.setAttribute("aria-invalid", "true"); post.focus(); say(W.post); return; }
      const v = n => form.elements[n] ? form.elements[n].value.trim() : "", topic = sel.options[sel.selectedIndex].text;
      const text = [W.hello, topic, v("note"), v("link") && `${W.link}: ${v("link")}`, v("paid") && `${W.paid}: ${v("paid")}`, `${W.name}: ${v("name")}`].filter(Boolean).join("\n");
      $("[data-text]", form).textContent = text;
      const go = $("[data-wa]", form), ml = $("[data-mail]", form), n = wa;
      go.hidden = !n; if (n) go.href = `https://wa.me/${n}?text=${encodeURIComponent(text)}`;
      ml.hidden = !mail; if (mail) ml.href = `mailto:${mail}?subject=${encodeURIComponent("Hindam: " + topic)}&body=${encodeURIComponent(text)}`;
      out.hidden = false; say(n || mail ? W.ready : W.noway);
    });
    $("[data-copy]", form).addEventListener("click", () => copy($("[data-text]", form).textContent, say));
  });
})();
