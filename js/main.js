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
    var hero = $("[data-deadline-short-hero]");
    if (hero) hero.textContent = "Commandes ouvertes · livraison sous 48–72 h";
    var ti = $("[data-deadline-title]");
    if (ti) ti.textContent = "La date limite pour la Saint-Valentin est passée";
  }
  if (tick()) { var timer = setInterval(function () { if (!tick()) clearInterval(timer); }, 1000); }

  /* ---------- Panier ---------- */
  var cart = [];
  try { cart = JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { cart = []; }
  cart = cart.filter(function (l) { return C.products[l.sku] && Array.isArray(l.colors) && l.qty > 0; });

  function saveCart() {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) { /* stockage indisponible : panier en mémoire */ }
    renderCart();
  }
  function cartTotal() { return cart.reduce(function (t, l) { return t + C.products[l.sku].price * l.qty; }, 0); }
  function cartCount() { return cart.reduce(function (t, l) { return t + l.qty; }, 0); }
  function optLabel(line) {
    return line.colors.map(function (c) { return C.colors[c].label; }).join(" + ");
  }
  function lineKey(sku, colors) { return sku + "|" + colors.join(","); }

  function addToCart(sku, colors) {
    var key = lineKey(sku, colors);
    var found = cart.find(function (l) { return lineKey(l.sku, l.colors) === key; });
    if (found) found.qty += 1; else cart.push({ sku: sku, colors: colors, qty: 1 });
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
          '<img class="line-item__img" src="' + (l.sku === "duo" ? C.products.duo.image : C.colors[l.colors[0]].image) + '" alt="">' +
          "<div><h4>" + p.name + "</h4><small>" + optLabel(l) + "</small>" +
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
    if (!$$("[data-drawer], [data-checkout]").some(function (x) { return !x.hidden; })) document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }
  var drawer = $("[data-drawer]"), checkout = $("[data-checkout]");
  $$("[data-open-cart]").forEach(function (b) { b.addEventListener("click", function () { openLayer(drawer); }); });
  $$("[data-close-cart]").forEach(function (b) { b.addEventListener("click", function () { closeLayer(drawer); }); });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (!drawer.hidden) closeLayer(drawer);
  });

  /* ---------- Sélecteur produit + finitions ---------- */
  var form = $("[data-buy-form]");
  var mainImg = $("[data-gallery-main]");
  var state = {
    sku: "duo",
    combo: C.defaultCombo,
    custom: C.defaultColors.slice(), // finitions du Duo sur mesure
    solo: C.defaultColors[0],        // finition du bracelet seul
  };
  var comboById = {};
  C.combos.forEach(function (c) { comboById[c.id] = c; });

  function showImage(src, alt) {
    if (mainImg.getAttribute("src") !== src) mainImg.src = src;
    if (alt) mainImg.alt = alt;
    $$("[data-pick]").forEach(function (a) {
    a.addEventListener("click", function () {
      state.sku = "duo";
      state.combo = a.dataset.pick;
      $('input[name="product"][value="duo"]', form).checked = true;
      var c = $('input[name="combo"][value="' + a.dataset.pick + '"]', form);
      if (c) c.checked = true;
      render();
    });
  });

  $$("[data-thumb]").forEach(function (t) { t.classList.toggle("is-active", t.dataset.thumb === src); });
  }
  function label(c) { return C.colors[c].label; }
  function dot(c) { return '<i class="swatch__dot swatch__dot--' + c + '" aria-hidden="true"></i>'; }

  // Couleurs actuellement sélectionnées, selon la formule
  function selectedColors() {
    if (state.sku === "solo") return [state.solo];
    return state.combo === "custom" ? state.custom.slice() : comboById[state.combo].colors.slice();
  }

  // Combinaisons du Duo
  $("[data-combos]").innerHTML = C.combos.map(function (c) {
    var visual = c.colors ? dot(c.colors[0]) + dot(c.colors[1]) : '<i class="combo__plus" aria-hidden="true">+</i>';
    return '<label class="combo"><input type="radio" name="combo" value="' + c.id + '"' + (c.id === state.combo ? " checked" : "") + ">" +
      '<span><span class="combo__dots">' + visual + "</span>" +
      '<span class="combo__label">' + c.label + "</span>" +
      (c.tag ? '<small class="combo__tag">' + c.tag + "</small>" : "") +
      (c.hint ? '<small class="combo__hint">' + c.hint + "</small>" : "") +
      "</span></label>";
  }).join("");

  // Pastilles de finition (Duo sur mesure : slots 0 et 1 ; bracelet seul : slot "solo")
  $$("[data-slot]", form).forEach(function (fs) {
    var slot = fs.dataset.slot;
    var current = slot === "solo" ? state.solo : state.custom[+slot];
    $("[data-swatches]", fs).innerHTML = Object.keys(C.colors).map(function (k) {
      return '<label class="swatch"><input type="radio" name="color-' + slot + '" value="' + k + '"' + (current === k ? " checked" : "") + ">" +
        "<span>" + dot(k) + label(k) + "</span></label>";
    }).join("");
    fs.addEventListener("change", function (e) {
      if (slot === "solo") state.solo = e.target.value; else state.custom[+slot] = e.target.value;
      state.last = e.target.value;
      render();
    });
  });

  $$('input[name="product"]', form).forEach(function (r) {
    r.addEventListener("change", function () { state.sku = r.value; render(); });
  });
  $("[data-combos]").addEventListener("change", function (e) { state.combo = e.target.value; render(); });

  function render() {
    var p = C.products[state.sku], colors = selectedColors();
    $("[data-product-title]").textContent = p.name;
    $("[data-current-price]").textContent = money(p.price);
    var cmp = $("[data-current-compare]");
    cmp.hidden = !p.compareAt;
    if (p.compareAt) cmp.textContent = money(p.compareAt);
    var save = $("[data-save]");
    save.hidden = !p.compareAt;
    if (p.compareAt) save.textContent = "−" + money(p.compareAt - p.price);

    $$("[data-for]", form).forEach(function (el) { el.hidden = el.dataset.for !== state.sku; });
    $("[data-custom]", form).hidden = !(state.sku === "duo" && state.combo === "custom");
    $$("[data-slot]", form).forEach(function (fs) {
      var s = fs.dataset.slot;
      $("[data-color-name]", fs).textContent = label(s === "solo" ? state.solo : state.custom[+s]);
    });

    // Récapitulatif de la sélection
    $("[data-selection]").innerHTML = "Votre sélection : <strong>" +
      (state.sku === "solo" ? "1 bracelet " + label(colors[0]).toLowerCase()
        : colors[0] === colors[1] ? "2 bracelets " + label(colors[0]).toLowerCase() + "s"
        : "1 bracelet " + label(colors[0]).toLowerCase() + " + 1 bracelet " + label(colors[1]).toLowerCase()) +
      "</strong> · " + money(p.price);

    // Photo correspondante
    var combo = comboById[state.combo];
    if (state.sku === "duo" && combo.image) showImage(combo.image, "Le Duo : bracelet doré et bracelet argenté");
    else if (state.sku === "duo" && colors.slice().sort().join() === "argent,or") showImage(C.products.duo.image, "Le Duo : bracelet doré et bracelet argenté");
    else if (state.sku === "duo" && colors[0] !== colors[1]) showImage(C.colors[state.last || colors[0]].image, "Bracelet " + C.productName + ", finition " + label(state.last || colors[0]).toLowerCase());
    else showImage(C.colors[colors[0]].image, "Bracelet " + C.productName + ", finition " + label(colors[0]).toLowerCase());
  }
  render();

  $$("[data-thumb]").forEach(function (t) {
    t.addEventListener("click", function () { showImage(t.dataset.thumb, t.dataset.alt); });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    addToCart(state.sku, selectedColors());
    toast(C.products[state.sku].name + " ajouté au panier");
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
      return '<div class="summary-item"><div>' + p.name + (l.qty > 1 ? " × " + l.qty : "") + "<small>" + optLabel(l) + "</small></div><div>" + money(p.price * l.qty) + "</div></div>";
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
      entries.forEach(function (en) { if (en.isIntersecting) {
        var t = en.target;
        t.classList.add("is-in"); io.unobserve(t);
        setTimeout(function () { t.style.transitionDelay = ""; }, 1500); // le survol ne doit pas hériter du délai
      } });
    }, { rootMargin: "0px 0px -10% 0px" });
    $$(".section__head, .card, .specs > div, .promise, .faq details, .deadline, .final__inner, .story__copy, .story__media").forEach(function (el) {
      el.classList.add("reveal");
      var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.transitionDelay = Math.min(sib, 4) * 90 + "ms";
      io.observe(el);
    });
  }

  renderCart();
})();
