# Lovebijoux — Collection Duo (Saint-Valentin 2027)

One-page e-commerce statique (HTML/CSS/JS, aucune dépendance) pour un duo de bracelets plaqué or Elle & Lui.

## Structure

| Fichier | Rôle |
|---|---|
| `index.html` | Page unique : hero, concept, achat, détails, compte à rebours, avis, FAQ, panier, tunnel de commande |
| `js/config.js` | **Tout ce qui se règle** : mode test/live, prix, date limite, tailles, liens de paiement |
| `js/main.js` | Panier, sélecteur produit, compte à rebours, tunnel de commande |
| `css/style.css` | Design « luxe sobre » noir / ivoire / or |
| `legal/` | Mentions légales, CGV, confidentialité (modèles à compléter) |
| `assets/` | Photos produit (à ajouter) |

## Voir le site en local

Ouvrir `index.html` dans un navigateur, ou :

```bash
python3 -m http.server 8000
```

## Mode test

- Paiement simulé : carte `4242 4242 4242 4242`, date future, n'importe quel CVC. Toute autre carte est refusée.
- Aucune donnée n'est envoyée ni stockée (le panier seul est gardé dans le navigateur).
- Un bandeau signale le mode test sur tout le site.

## Passer en production (checklist)

1. **Produit** : nom du bracelet, motif commun, épaisseur du plaqué or (microns) et métal de base → remplacer les `[…]` surlignés dans `index.html`.
   ⚠️ En France, l'appellation « plaqué or » est réglementée (épaisseur minimale d'or). En dessous, on parle de « doré ». À vérifier avec le fournisseur avant d'écrire « plaqué or ».
2. **Prix** : ajuster `products` dans `js/config.js` (prix actuels provisoires : Duo 169 €, Elle 89 €, Lui 99 €).
3. **Photos** : remplacer les blocs `.photo-slot` par des `<img>` (format WebP, ~1600 px, attribut `alt`).
4. **Paiement** : créer 3 Stripe Payment Links (Duo, Elle, Lui) avec choix de taille en champ personnalisé, les coller dans `liveCheckoutLinks`, puis passer `mode: "live"`.
   Limite connue : un Payment Link = un produit. Pour un panier multi-produits réel, passer à Stripe Checkout (petite fonction serveur) ou à Shopify Buy Button.
5. **Légal** : compléter les 3 pages de `legal/` (SIRET, hébergeur, médiateur, adresse de retour, formulaire de rétractation).
6. **Avis** : n'afficher que des avis réels et vérifiables (les faux avis sont une pratique commerciale trompeuse).
7. **Polices** : héberger Cormorant Garamond et Manrope localement (RGPD).
8. **Hébergement** : GitHub Pages, Netlify ou Vercel + nom de domaine.
