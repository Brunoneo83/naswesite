(function () {
  "use strict";

  var C = window.LB_CONFIG;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var fmt = new Intl.NumberFormat("fr-FR", { style: "currency", currency: C.currency, maximumFractionDigits: 0 });
  var money = function (n) { return fmt.format(n); };
  var CART_KEY = "lb_cart_v1";

  /* ---------- Mode test ---------- */
  if (C.mode !== "test") $$("[data-test-only]").forEach(function (el) { el.remove(); });

  /* ---------- Prix depuis la config ---------- */
  Object.keys(C.products).forEach(function (k) {
    $$('[data-price="' + k + '"]').forEach(function (el) { el.textContent = money(C.products[k].price); });
    $$('[data-compare="' + k + '"]').forEach(function (el) { el.textContent = money(C.products[k].compareAt); });
  });

  /* ---------- Compte à rebours ---------- */
  var deadline = new Date(C.orderDeadline).getTime();
  var dateFr = new Date(C.orderDeadline).toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "Europe/Paris" });
  var pad = function (n) { return String(n).padStart(2, "0"); };
  function tick() {
    var diff = deadline - Date.now();
    if (diff <= 0) { onDeadlinePassed(); return false; }
    var d = Math.floor(diff / 864e5), h = Math.floor(diff / 36e5) % 24, m = Math.floor(diff / 6e4) % 60, s = Math.floor(diff / 1e3) % 60;
    $$("[data-countdown]").forEach(function (cd) {
      $('[data-cd="d"]', cd).textContent = d;
      $('[data-cd="h"]', cd).textContent = pad(h);
      $('[data-cd="m"]', cd).textContent = pad(m);
      $('[data-cd="s"]', cd).textContent = pad(s);
    });
    return true;
  }
  function onDeadlinePassed() {
    $$("[data-countdown]").forEach(function (el) { el.hidden = true; });
    var t = $("[data-deadline-text]");
    if (t) t.innerHTML = "La date limite de livraison avant la Saint-Valentin est passée. Les commandes restent ouvertes.";
    var s = $("[data-deadline-short]");
    if (s) s.textContent = "Livraison avant le 14 février non garantie pour les commandes passées après le " + dateFr + ".";
    var ti = $("[data-deadline-title]");
    if (ti) ti.textContent = "La date limite pour la Saint-Valentin est passée";
  }
  if (tick()) { var timer = setInterval(function () { if (!tick()) clearInterval(timer); }, 1000); }

  /* ---------- Panier ---------- */
  var cart = [];
  try { cart = JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { cart = []; }
  cart = cart.filter(function (l) { return C.products[l.sku] && l.qty > 0; });

  function saveCart() {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) { /* stockage indisponible : panier en mémoire */ }
    renderCart();
  }
  function cartTotal() { return cart.reduce(function (t, l) { return t + C.products[l.sku].price * l.qty; }, 0); }
  function cartCount() { return cart.reduce(function (t, l) { return t + l.qty; }, 0); }
  function sizeLabel(line) {
    return Object.keys(line.sizes).map(function (k) { return (k === "elle" ? "Elle " : "Lui ") + line.sizes[k]; }).join(" · ");
  }
  function lineKey(sku, sizes) { return sku + "|" + JSON.stringify(sizes); }

  function addToCart(sku, sizes) {
    var key = lineKey(sku, sizes);
    var found = cart.find(function (l) { return lineKey(l.sku, l.sizes) === key; });
    if (found) found.qty += 1; else cart.push({ sku: sku, sizes: sizes, qty: 1 });
    saveCart();
  }

  function renderCart() {
    var count = cartCount();
    var badge = $("[data-cart-count]");
    badge.textContent = count;
    badge.setAttribute("data-empty", count === 0);
    var box = $("[data-cart-items]");
    if (!cart.length) {
      box.innerHTML = '<p class="empty">Votre panier est vide.</p>';
    } else {
      box.innerHTML = cart.map(function (l, i) {
        var p = C.products[l.sku];
        return '<div class="line-item">' +
          '<div class="line-item__img" aria-hidden="true"></div>' +
          "<div><h4>" + p.name + "</h4><small>" + sizeLabel(l) + "</small>" +
          '<div class="qty"><button type="button" data-qty="-1" data-i="' + i + '" aria-label="Diminuer">−</button><span>' + l.qty + '</span><button type="button" data-qty="1" data-i="' + i + '" aria-label="Augmenter">+</button></div>' +
          '<button type="button" class="remove" data-remove="' + i + '">Retirer</button></div>' +
          '<div class="line-item__price">' + money(p.price * l.qty) + "</div></div>";
      }).join("");
    }
    $("[data-cart-total]").textContent = money(cartTotal());
    $("[data-go-checkout]").disabled = !cart.length;
  }

  $("[data-cart-items]").addEventListener("click", function (e) {
    var q = e.target.closest("[data-qty]"), r = e.target.closest("[data-remove]");
    if (q) {
      var l = cart[+q.dataset.i];
      l.qty = Math.max(0, Math.min(10, l.qty + +q.dataset.qty));
      if (!l.qty) cart.splice(+q.dataset.i, 1);
      saveCart();
    } else if (r) {
      cart.splice(+r.dataset.remove, 1);
      saveCart();
    }
  });

  /* ---------- Overlays (focus + échap) ---------- */
  var lastFocus = null;
  function openLayer(el) {
    lastFocus = document.activeElement;
    el.hidden = false;
    document.body.style.overflow = "hidden";
    var f = el.querySelector("button, input, a");
    if (f) f.focus();
  }
  function closeLayer(el) {
    el.hidden = true;
    if (!$$("[data-drawer], [data-guide], [data-checkout]").some(function (x) { return !x.hidden; })) document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }
  var drawer = $("[data-drawer]"), guide = $("[data-guide]"), checkout = $("[data-checkout]");
  $$("[data-open-cart]").forEach(function (b) { b.addEventListener("click", function () { openLayer(drawer); }); });
  $$("[data-close-cart]").forEach(function (b) { b.addEventListener("click", function () { closeLayer(drawer); }); });
  $$("[data-open-guide]").forEach(function (b) { b.addEventListener("click", function () { openLayer(guide); }); });
  $$("[data-close-guide]").forEach(function (b) { b.addEventListener("click", function () { closeLayer(guide); }); });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (!guide.hidden) closeLayer(guide);
    else if (!drawer.hidden) closeLayer(drawer);
  });

  // Guide des tailles depuis la config
  $("[data-size-table]").innerHTML = ["S", "M", "L"].map(function (s) {
    return "<tr><td><strong>" + s + "</strong></td><td>" + C.sizeGuide.elle[s] + "</td><td>" + C.sizeGuide.lui[s] + "</td></tr>";
  }).join("");

  /* ---------- Sélecteur produit ---------- */
  var form = $("[data-buy-form]");
  function currentSku() { return $('input[name="product"]:checked', form).value; }
  function syncProduct() {
    var sku = currentSku(), p = C.products[sku];
    $("[data-product-title]").textContent = p.name;
    $("[data-current-price]").textContent = money(p.price);
    var cmp = $("[data-current-compare]");
    cmp.hidden = !p.compareAt;
    if (p.compareAt) cmp.textContent = money(p.compareAt);
    $$("[data-size-group]").forEach(function (g) { g.hidden = p.sizes.indexOf(g.dataset.sizeGroup) === -1; });
    $("[data-gallery-label]").textContent = "Photo — " + p.name;
  }
  $$('input[name="product"]', form).forEach(function (r) { r.addEventListener("change", syncProduct); });
  syncProduct();

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var sku = currentSku(), sizes = {};
    C.products[sku].sizes.forEach(function (k) { sizes[k] = $('input[name="size-' + k + '"]:checked', form).value; });
    addToCart(sku, sizes);
    toast(C.products[sku].name + " ajouté au panier");
    openLayer(drawer);
  });

  /* ---------- Tunnel de commande ---------- */
  var order = {};
  $("[data-go-checkout]").addEventListener("click", function () {
    if (!cart.length) return;
    if (C.mode === "live") {
      // Version réelle : un lien de paiement par produit (Stripe Payment Links). Voir README.
      var link = C.liveCheckoutLinks[cart[0].sku];
      if (link) { window.location.href = link; return; }
    }
    closeLayer(drawer);
    renderSummary();
    goStep(1);
    openLayer(checkout);
  });
  $$("[data-close-checkout]").forEach(function (b) {
    b.addEventListener("click", function (e) { e.preventDefault(); closeLayer(checkout); });
  });

  function renderSummary() {
    $("[data-summary-items]").innerHTML = cart.map(function (l) {
      var p = C.products[l.sku];
      return '<div class="summary-item"><div>' + p.name + (l.qty > 1 ? " × " + l.qty : "") + "<small>" + sizeLabel(l) + "</small></div><div>" + money(p.price * l.qty) + "</div></div>";
    }).join("");
    $("[data-summary-total]").textContent = money(cartTotal());
  }

  function goStep(n) {
    $$(".step", checkout).forEach(function (s) { s.hidden = s.dataset.step !== String(n); });
    $$("[data-step-ind]", checkout).forEach(function (li) {
      var i = +li.dataset.stepInd;
      li.classList.toggle("is-active", i === n);
      li.classList.toggle("is-done", n === "done" || i < n);
    });
    checkout.scrollTop = 0;
    var first = $('.step[data-step="' + n + '"] input:not([disabled])', checkout);
    if (first) first.focus();
  }

  function validate(stepForm) {
    var ok = true;
    $$("input[required]", stepForm).forEach(function (i) {
      var bad = i.type === "checkbox" ? !i.checked : !i.value.trim() || !i.checkValidity();
      i.classList.toggle("is-invalid", bad);
      if (bad && ok) { i.focus(); ok = false; }
    });
    return ok;
  }
  function collect(stepForm) {
    $$("input[name]", stepForm).forEach(function (i) { if (i.type !== "checkbox") order[i.name] = i.value.trim(); });
  }
  $$(".step [data-back]", checkout).forEach(function (b) {
    b.addEventListener("click", function () { goStep(+b.closest(".step").dataset.step - 1); });
  });
  $$("input", checkout).forEach(function (i) { i.addEventListener("input", function () { i.classList.remove("is-invalid"); }); });

  $('.step[data-step="1"]', checkout).addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validate(this)) return;
    collect(this); goStep(2);
  });
  $('.step[data-step="2"]', checkout).addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validate(this)) return;
    collect(this); goStep(3);
  });

  // Formatage carte / date
  var cardIn = $('input[name="card"]', checkout), expIn = $('input[name="exp"]', checkout);
  cardIn.addEventListener("input", function () {
    var d = cardIn.value.replace(/\D/g, "").slice(0, 16);
    cardIn.value = d.replace(/(.{4})/g, "$1 ").trim();
  });
  expIn.addEventListener("input", function () {
    var d = expIn.value.replace(/\D/g, "").slice(0, 4);
    expIn.value = d.length > 2 ? d.slice(0, 2) + "/" + d.slice(2) : d;
  });

  function luhn(num) {
    var sum = 0, alt = false;
    for (var i = num.length - 1; i >= 0; i--) {
      var n = +num[i];
      if (alt) { n *= 2; if (n > 9) n -= 9; }
      sum += n; alt = !alt;
    }
    return num.length >= 13 && sum % 10 === 0;
  }
  function expValid(v) {
    var m = /^(\d{2})\/(\d{2})$/.exec(v);
    if (!m || +m[1] < 1 || +m[1] > 12) return false;
    return new Date(2000 + +m[2], +m[1], 1) > new Date();
  }

  $('.step[data-step="3"]', checkout).addEventListener("submit", function (e) {
    e.preventDefault();
    var err = $("[data-form-error]", checkout);
    err.textContent = "";
    if (!validate(this)) { err.textContent = "Merci de compléter les champs indiqués."; return; }
    var num = cardIn.value.replace(/\s/g, "");
    if (!luhn(num)) { cardIn.classList.add("is-invalid"); err.textContent = "Numéro de carte invalide."; return; }
    if (C.mode === "test" && num !== "4242424242424242") {
      cardIn.classList.add("is-invalid");
      err.textContent = "Mode test : seule la carte de test 4242 4242 4242 4242 est acceptée. N'entrez jamais une vraie carte.";
      return;
    }
    if (!expValid(expIn.value)) { expIn.classList.add("is-invalid"); err.textContent = "Date d'expiration invalide."; return; }

    var btn = $("[data-pay-btn]", checkout);
    btn.disabled = true; btn.textContent = "Paiement en cours…";
    // Les données de carte ne sont ni stockées ni envoyées : on les efface immédiatement.
    setTimeout(function () {
      cardIn.value = ""; expIn.value = ""; $('input[name="cvc"]', checkout).value = "";
      btn.disabled = false; btn.textContent = "Commander avec obligation de paiement";
      confirmOrder();
    }, 1600);
  });

  function confirmOrder() {
    var id = "LB-" + new Date().getFullYear() + "-" + Math.random().toString(36).slice(2, 7).toUpperCase();
    $("[data-order-id]", checkout).textContent = id;
    $("[data-order-email]", checkout).textContent = order.email;
    var before = Date.now() < deadline;
    $("[data-order-delivery]", checkout).textContent = before
      ? "Votre écrin sera expédié en Colissimo suivi à " + order.city + ", et livré avant la Saint-Valentin."
      : "Votre écrin sera expédié en Colissimo suivi à " + order.city + " sous 48–72 h ouvrées.";
    cart = []; saveCart();
    goStep("done");
  }

  /* ---------- Toast ---------- */
  var toastEl = $("[data-toast]"), toastT;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove("is-visible"); }, 2600);
  }

  /* ---------- CTA mobile + animations ---------- */
  var sticky = $("[data-sticky-cta]"), hero = $(".hero"), buy = $("#acheter");
  if ("IntersectionObserver" in window) {
    var vis = { hero: true, buy: false };
    var upd = function () { sticky.classList.toggle("is-visible", !vis.hero && !vis.buy); };
    new IntersectionObserver(function (en) { vis.hero = en[0].isIntersecting; upd(); }).observe(hero);
    new IntersectionObserver(function (en) { vis.buy = en[0].isIntersecting; upd(); }).observe(buy);

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -10% 0px" });
    $$(".section__head, .card, .specs > div, .review-slot, .faq details, .deadline, .final__inner").forEach(function (el) {
      el.classList.add("reveal"); io.observe(el);
    });
  }

  renderCart();
})();
