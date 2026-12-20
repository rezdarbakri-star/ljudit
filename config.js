// Ljudit-sajten: allt som väntar på Rezdars beslut står här, på ett ställe.
// null = inte bestämt än. Sidan visar då en gul markering i stället för att hitta på något.
window.LJUDIT = {
  pris: "199 kr",       // hans val 15 dec kväll: "199kr", efter 269 och 349
  prisNot: "Fri frakt inom Sverige", // hans ord 25 nov: "Fixa ett pris där frakt ingår ba"
  stripeLank: "https://buy.stripe.com/8x2aEW2NzefN0Oz7WYdZ608", // skapad 15 dec, 199 kr, fri frakt, leverans bara Sverige. Avstängd i Stripe 15 dec kväll.
  kortlekSaljs: false,  // hans ord 15 dec kväll: "Sluta sälja korten". Alla 100 sparas till lanseringen. true + aktiv Stripe-länk = sälj igen.
  kontakt: null,         // t.ex. "hej@ljudit.nu" — beslut webby-ljudit-03
  saljare: "Rezdar Bakri, enskild firma", // hans besked 27 nov: "Jag har en enskild firma"
  orgnr: null,           // personnummer publiceras inte utan hans uttryckliga ja
  adress: null,          // hemadress publiceras inte utan hans uttryckliga ja
  leveranstid: null,     // t.ex. "1–3 vardagar" — beslut webby-ljudit-05
  appStoreLank: "https://apps.apple.com/se/app/id6848059378", // hans ord 16 dec: "gö den downloadable redan nu. Inge LANSERAS 7, nej nu." Sidan hos Apple öppnas först när appen är godkänd.
  appWebbLank: null,     // webbappen är borttagen. Hans ord 16 dec: "den ska inte finnas på webben endast som app i mobilen"
  kampanjTotal: 100,    // första upplagan
  kampanjKvar: 98,      // kvar till årsköpare den 20 dec. Hans besked 20 dec: "det är 98 och jag har gett bort 2". Sänks inte för hand: sidan drar av köpen appen räknar.
  kampanjRaknare: "https://ljudit-695c6-default-rtdb.europe-west1.firebasedatabase.app/kampanj/arskop.json", // antal årsköp sedan 20 dec, räknas av appen. Hans val 20 dec: "1 asså gör det snyggt typ som jag har på RezdarsResor"
  appLansering: "7 januari 2027",
  policyDatum: "16 december 2026",
  villkorDatum: "14 december 2026"
};

(function () {
  var c = window.LJUDIT;
  var labels = {
    pris: "pris – väntar på beslut",
    kontakt: "kontaktadress – väntar på beslut",
    saljare: "säljare – väntar på beslut",
    orgnr: "organisationsnummer – saknas",
    adress: "postadress – saknas",
    leveranstid: "leveranstid – väntar på beslut"
  };
  var live = /(^|\.)ljudit\.nu$/.test(location.hostname);
  function visaKvar(kvar) {
    if (typeof kvar !== "number") return;
    document.querySelectorAll("[data-kvar]").forEach(function (el) { el.textContent = kvar; });
    document.querySelectorAll("[data-seats]").forEach(function (el) {
      el.setAttribute("aria-label", kvar + " av " + c.kampanjTotal + " kortlekar kvar");
      var s = el.querySelector("s"); if (s) s.textContent = c.kampanjTotal;
    });
    // Slut på kortlekar: kampanjrutan försvinner i stället för att visa noll.
    if (kvar <= 0) document.querySelectorAll(".kampanj").forEach(function (el) { el.hidden = true; });
  }
  function fill() {
    document.querySelectorAll("[data-cfg]").forEach(function (el) {
      var k = el.getAttribute("data-cfg");
      if (c[k]) {
        el.textContent = c[k];
        if (k === "kontakt" && el.tagName === "A") el.href = "mailto:" + c[k];
      } else if (live) {
        el.style.display = "none";
        var w = el.closest("[data-cfg-wrap]"); if (w) w.style.display = "none";
      } else {
        el.textContent = "[" + (labels[k] || k) + "]";
        el.classList.add("todo");
      }
    });
    document.querySelectorAll("[data-app]").forEach(function (el) {
      // hans ord 15 dec: "Från webben ska de skickas till AppStore såklart". Webbappen gäller bara tills App Store-länken finns.
      if (c.appStoreLank) el.href = c.appStoreLank;
      else if (c.appWebbLank) el.href = c.appWebbLank;
    });
    // Kortleken säljs inte: allt som hör till köpet göms och lanseringserbjudandet visas i stället.
    if (c.kortlekSaljs === false) {
      document.querySelectorAll("[data-sale]").forEach(function (el) { el.hidden = true; });
      document.querySelectorAll("[data-nosale]").forEach(function (el) { el.hidden = false; });
    }
    document.querySelectorAll("[data-buy]").forEach(function (el) {
      if (c.kortlekSaljs === false) { el.removeAttribute("href"); return; }
      if (c.stripeLank) { el.href = c.stripeLank; }
      else {
        el.removeAttribute("href");
        el.classList.add("is-disabled");
        el.setAttribute("aria-disabled", "true");
        el.title = "Betallänken läggs in när Rezdar skapat den i Stripe";
      }
    });
    visaKvar(c.kampanjKvar);
    // Räknaren: hämta antalet årsköp som appen räknat och dra av dem. Går hämtningen inte, står siffran från den här filen kvar.
    if (c.kampanjRaknare && window.fetch) {
      fetch(c.kampanjRaknare, { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (n) {
        if (typeof n === "number" && n >= 0) visaKvar(Math.max(0, c.kampanjKvar - Math.floor(n)));
      }).catch(function () {});
    }
    document.querySelectorAll("[data-appstore]").forEach(function (el) {
      if (c.appStoreLank) { el.href = c.appStoreLank; }
      else { el.removeAttribute("href"); el.classList.add("is-soon"); }
    });
    // App Store-knappen: en text före lanseringen och en annan när länken finns (texter via ChatGPT-tråden 16 dec).
    var ute = !!c.appStoreLank;
    document.querySelectorAll("[data-store-label]").forEach(function (el) { el.textContent = ute ? "Hämta på App Store" : "Kommer till App Store"; });
    document.querySelectorAll("[data-store-note]").forEach(function (el) { el.textContent = ute ? "Gratis att hämta och prova." : "Släpps den " + c.appLansering + "."; });
    document.querySelectorAll("[data-store-sub]").forEach(function (el) { el.textContent = ute ? "Hämta Ljudit gratis och upptäck de första nivåerna tillsammans med ditt barn." : "Den " + c.appLansering + " kan du hämta Ljudit och börja öva med ditt barn."; });
  }
  /* Radbrytning enligt copy-regler, körs på all text efter att värdena fyllts i:
     1. Ett kort ord (1–3 bokstäver) står aldrig sist på en rad – det följer med nästa ord.
     2. Ett tal sitter ihop med det som följer (269 kr, 14 dagars, 5–10 minuter).
     3. Ett tankstreck sitter ihop med ordet efter, så raden bryts före strecket.
     4. De två sista orden i ett stycke sitter ihop, så inget ord blir ensamt på sista raden. */
  function typografi(root) {
    var NB = "\u00A0";
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentElement;
        if (!p || /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA)$/.test(p.tagName)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (node) {
      var t = node.textContent, prev;
      t = t.replace(/ – (\S)/g, " –" + NB + "$1");
      t = t.replace(/(\d) (?=\S)/g, "$1" + NB);
      do {
        prev = t;
        t = t.replace(/(^|[\s\u00A0("“”])([A-Za-zÅÄÖåäöÉé]{1,3}) (?=[^\s–])/g, "$1$2" + NB);
      } while (t !== prev);
      // kort ord sist i en textbit följs av en länk eller ett ifyllt värde: bind ihop med det
      if (node.nextSibling && node.nextSibling.nodeType === 1) t = t.replace(/(^|[\s\u00A0])([A-Za-zÅÄÖåäöÉé]{1,3}) $/, "$1$2" + NB);
      node.textContent = t;
      // tankstreck + nästa ord i en del som inte bryts (webbläsaren bryter annars efter strecket)
      if (t.indexOf("–" + NB) > -1 && !(node.parentElement.closest(".nw"))) {
        var parts = t.split(/(–\u00A0[^\s\u00A0]+)/), frag = document.createDocumentFragment();
        parts.forEach(function (part) {
          if (!part) return;
          if (/^–\u00A0/.test(part)) { var sp = document.createElement("span"); sp.className = "nw"; sp.style.whiteSpace = "nowrap"; sp.textContent = part; frag.appendChild(sp); }
          else frag.appendChild(document.createTextNode(part));
        });
        node.parentNode.replaceChild(frag, node);
      }
    });
    root.querySelectorAll("p, li, h1, h2, h3, summary, dd, figcaption").forEach(function (el) {
      if (el.querySelector("p, li")) return;
      var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), x, all = [];
      while ((x = w.nextNode())) if (/\S/.test(x.textContent)) all.push(x);
      for (var k = all.length - 1; k >= 0; k--) {
        var t = all[k].textContent, body = t.replace(/[ \t\n\r]+$/, ""), i = body.search(/[\s\u00A0](?=[^\s\u00A0]*$)/);
        if (k < all.length - 1 && /[ \t\n\r]$/.test(t)) { all[k].textContent = body + NB; break; }
        if (i > 0) { if (body.charAt(i) !== NB) all[k].textContent = t.slice(0, i) + NB + t.slice(i + 1); break; }
      }
    });
  }
  function start() { fill(); typografi(document.body); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
