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
  productName: "Duo", // Nom provisoire de la collection, à remplacer.

  // Date limite de commande pour une livraison avant la Saint-Valentin (heure de Paris).
  orderDeadline: "2027-01-31T23:59:59+01:00",
  valentinesDay: "2027-02-14T00:00:00+01:00",

  currency: "EUR",
  shipping: { label: "Colissimo suivi, 48–72 h ouvrées", price: 0 },

  // PRIX PROVISOIRES — à valider selon le coût fournisseur.
  products: {
    duo: {
      name: "Le Duo — Elle & Lui",
      short: "Les deux bracelets",
      price: 169,
      compareAt: 188, // somme des deux pièces seules
      sizes: ["elle", "lui"],
    },
    elle: { name: "Bracelet Elle", short: "Version féminine", price: 89, sizes: ["elle"] },
    lui: { name: "Bracelet Lui", short: "Version masculine", price: 99, sizes: ["lui"] },
  },

  sizeGuide: {
    elle: { S: "14 – 15,5 cm", M: "15,5 – 17 cm", L: "17 – 18,5 cm" },
    lui: { S: "17 – 18,5 cm", M: "18,5 – 20 cm", L: "20 – 21,5 cm" },
  },

  // Mode "live" : liens de paiement réels (ex. Stripe Payment Links), un par produit.
  liveCheckoutLinks: { duo: "", elle: "", lui: "" },
};
