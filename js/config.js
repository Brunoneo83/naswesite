/*
 * ============================================================
 *  LOVEBIJOUX — CONFIGURATION CENTRALE
 *  Tout ce qui change entre la version test et la version réelle
 *  se trouve ici. Voir README.md > "Passer en production".
 * ============================================================
 */
window.LB_CONFIG = {
  // "test" = paiement simulé, aucun débit. "live" = redirection vers le vrai prestataire.
  mode: "test",

  brand: "Lovebijoux",
  productName: "Lien", // Nom provisoire du bracelet, à valider.

  // Date limite de commande pour une livraison avant la Saint-Valentin (heure de Paris).
  orderDeadline: "2027-01-31T23:59:59+01:00",
  valentinesDay: "2027-02-14T00:00:00+01:00",

  currency: "EUR",
  shipping: { label: "Colissimo suivi, 48–72 h ouvrées", price: 0 },

  // PRIX PROVISOIRES — à valider selon le coût fournisseur.
  products: {
    duo: {
      name: "Le Duo Lien",
      short: "Deux bracelets, un écrin",
      price: 69,
      compareAt: 78, // prix de deux bracelets achetés séparément
      slots: 2,
      image: "assets/duo-packshot.webp",
    },
    solo: {
      name: "Bracelet Lien",
      short: "Un bracelet, un écrin",
      price: 39,
      slots: 1,
    },
  },

  // Finitions disponibles (une photo produit par finition).
  colors: {
    or: { label: "Doré", image: "assets/or.webp" },
    argent: { label: "Argenté", image: "assets/argent.webp" },
    bicolore: { label: "Bicolore", image: "assets/bicolore.webp" },
  },
  // Combinaisons proposées pour le Duo ("custom" = une finition au choix par bracelet).
  combos: [
    { id: "mix", label: "Doré + Argenté", colors: ["or", "argent"], image: "assets/duo-packshot.webp", tag: "Le classique" },
    { id: "or", label: "2 × Doré", colors: ["or", "or"] },
    { id: "argent", label: "2 × Argenté", colors: ["argent", "argent"] },
    { id: "bicolore", label: "2 × Bicolore", colors: ["bicolore", "bicolore"] },
    { id: "custom", label: "Sur mesure", hint: "Une finition par bracelet" },
  ],
  defaultCombo: "mix",
  defaultColors: ["or", "argent"],

  // Mode "live" : liens de paiement réels (ex. Stripe Payment Links), un par produit.
  liveCheckoutLinks: { duo: "", solo: "" },
};
