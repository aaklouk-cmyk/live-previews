/* Hindam bar over a live preview. It lives only on the shop's own copy of a template and is never in the buyer's file.
   Usage: <script src="../../preview-bar.js" data-id="eid-gift" data-ar="هدية العيد" data-en="Eid gift page"></script> */
(() => {
  "use strict";
  const me = document.currentScript, id = me.dataset.id, en = document.documentElement.lang === "en", q = new URLSearchParams(location.search);
  const inside = q.has("plain") || window.top !== window;            // the page inside the phone view, or in someone's frame, shows no bar
  const S = window.HINDAM || {}, o = ((S.products || {})[id] || []).find(x => x.show && x.price > 0) || {}, link = /^https:\/\//.test(o.link || "") ? o.link : "";
  const base = new URL(".", me.src).href, name = me.dataset[en ? "en" : "ar"], home = `${base}${en ? "en/" : ""}${id}.html`;
  const W = en ? { back: "Back to the template", buy: "Buy now", soon: "Opening soon", gone: "Not available now", phone: "Phone view", full: "Full view", close: "Hide this bar", bar: "Hindam preview", got: "This is the message you receive", talk: "This opens your WhatsApp chat, or the address you set", ok: "Close" } : { back: "رجوع إلى صفحة القالب", buy: "اشترِ الآن", soon: "يفتح البيع قريبًا", gone: "غير متاح الآن", phone: "عرض الجوال", full: "العرض الكامل", close: "أخفِ الشريط", bar: "معاينة هندام", got: "هذه هي الرسالة التي تصلك", talk: "يفتح هنا واتسابك، أو العنوان الذي تكتبه", ok: "أغلق" };
  const P = { back: "M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z", x: "M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z" };
  const icon = d => `<svg viewBox="0 0 256 256" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
  const css = document.createElement("style");
  css.textContent = `@font-face{font-family:HindamBar;src:url(${base}fonts/IBMPlexSansArabic-Regular.woff2);font-weight:400}@font-face{font-family:HindamBar;src:url(${base}fonts/IBMPlexSansArabic-Bold.woff2);font-weight:700}html.has-hindam{scroll-padding-top:72px}html.has-hindam body{padding-top:56px}`;
  document.head.append(css);
  const host = document.createElement("div"), root = host.attachShadow({ mode: "open" });
  root.innerHTML = `<style>:host{all:initial;position:fixed;inset:0 0 auto;z-index:2147483000;font:400 16px/1.4 HindamBar,Tahoma,sans-serif;color:#0E1A24}*{box-sizing:border-box}
  nav{display:flex;align-items:center;gap:8px;height:56px;padding:0 8px;background:#fff;border-radius:0 0 20px 20px;box-shadow:0 1px 0 #D5DDE3,0 8px 24px rgba(14,26,36,.10)}
  a,button{display:inline-flex;align-items:center;justify-content:center;min-height:44px;min-width:44px;padding:0 12px;border:0;border-radius:12px;background:none;color:inherit;font:inherit;text-decoration:none;cursor:pointer;white-space:nowrap}
  .back svg{transform:scaleX(${en ? -1 : 1})}.back span{margin-inline-start:8px;font-weight:700}b{margin-inline:4px auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:400;color:#4A5A66}.price{font-weight:700;margin-inline:8px;direction:ltr}
  .buy{background:#0E1A24;color:#fff;font-weight:700;padding:0 20px}.buy[aria-disabled]{background:#E8EEF2;color:#4A5A66;cursor:default}:focus-visible{outline:3px solid #0E1A24;outline-offset:2px;box-shadow:0 0 0 2px #8CCBF5}
  @media(hover:hover){a:hover,button:hover{background:#E8EEF2}.ok:hover{background:#26384A}.buy:hover{background:#26384A}.buy[aria-disabled]:hover{background:#E8EEF2}}
  .stage{position:fixed;inset:56px 0 0;display:grid;place-items:center;padding:20px;background:#DCE5EB}.stage[hidden]{display:none}iframe{width:406px;height:min(844px,100%);border:8px solid #0E1A24;border-radius:44px;background:#fff}
  dialog{width:min(420px,calc(100% - 32px));padding:24px;border:0;border-radius:28px;background:#fff;color:#0E1A24}dialog::backdrop{background:rgba(14,26,36,.6)}dialog b{display:block;margin:0 0 12px;font-size:18px;font-weight:700;color:#0E1A24;white-space:normal}.text{margin:0 0 16px;padding:16px 18px;border-radius:20px;background:#CFE8FA;white-space:pre-line;overflow-wrap:anywhere;line-height:1.7}.text[hidden]{display:none}.ok{width:100%;background:#0E1A24;color:#fff;font-weight:700}
  @media(max-width:700px){.back span,.phone{display:none}b{color:#0E1A24;font-weight:700;font-size:15px}.price{margin-inline:4px;font-size:15px}.buy{padding:0 14px;font-size:15px}}</style>
  <nav dir="${en ? "ltr" : "rtl"}" aria-label="${W.bar}"><a class="back" href="${home}" aria-label="${W.back}">${icon(P.back)}<span>Hindam</span></a><b></b>${o.price ? `<span class="price"></span>` : ""}<button class="phone" type="button" aria-pressed="false">${W.phone}</button><a class="buy"></a><button class="close" type="button" aria-label="${W.close}">${icon(P.x)}</button></nav><div class="stage" hidden></div><dialog dir="${en ? "ltr" : "rtl"}"><b></b><p class="text"></p><button class="ok" type="button">${W.ok}</button></dialog>`;
  const $ = s => root.querySelector(s), buy = $(".buy"), phone = $(".phone"), stage = $(".stage");
  if ($(".price")) $(".price").textContent = ((S.currency || {}).sign || "$") + Number(o.price);
  $(".back span").textContent = en ? "Hindam" : "هندام"; $("b").textContent = name;
  buy.textContent = link ? W.buy : o.price ? W.soon : W.gone; if (link) { buy.href = link; buy.target = "_top"; } else { buy.setAttribute("aria-disabled", "true"); buy.setAttribute("role", "link"); }
  if (!inside) phone.addEventListener("click", () => {
    const on = stage.hidden; stage.hidden = !on; phone.textContent = on ? W.full : W.phone; phone.setAttribute("aria-pressed", String(on));
    if (on && !stage.firstChild) { const f = document.createElement("iframe"); f.title = W.phone; f.src = location.pathname + "?plain"; stage.append(f); }
    document.body.style.overflow = on ? "hidden" : "";
  });
  $(".close").addEventListener("click", () => { root.querySelector("nav").remove(); stage.remove(); host.style.cssText = "position:static"; const at = document.querySelector("main"); if (at) { at.tabIndex = -1; at.focus({ preventScroll: true }); } css.textContent = css.textContent.replace(/html\.has-hindam.*$/, "");   /* the message window stays, so the order button still shows what it sends */ document.documentElement.classList.remove("has-hindam"); document.body.style.overflow = ""; });
  /* The order button of a preview sends nothing: it shows the message the shop owner would receive */
  const note = root.querySelector("dialog"), text = root.querySelector(".text");
  const show = t => { root.querySelector("dialog b").textContent = t ? W.got : W.talk; text.textContent = t; text.hidden = !t; if (note.showModal) note.showModal(); else note.setAttribute("open", ""); };
  root.querySelector(".ok").addEventListener("click", () => { if (note.close) note.close(); else note.removeAttribute("open"); });
  document.addEventListener("click", e => {
    const a = e.target.closest && e.target.closest('a[href^="https://wa.me/"]'); if (!a) return;
    e.preventDefault(); show(new URL(a.href).searchParams.get("text") || "");
  });
  if (inside) { root.querySelector("nav").remove(); css.remove(); host.style.cssText = "position:static"; document.body.append(host); return; }
  document.documentElement.classList.add("has-hindam"); const skip = document.body.firstElementChild;
  if (skip && skip.matches('a[href^="#"]')) skip.after(host); else document.body.prepend(host);
})();
