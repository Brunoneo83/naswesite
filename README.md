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

## Produit actuel

Bracelet unisexe « Lien » (nom provisoire) : double chaîne serpent, nœud d'Hercule, 17 cm + 5 cm d'extension, 3 finitions (doré, argenté, bicolore). Formules : Duo (2 bracelets, finition au choix pour chacun) ou bracelet seul.

## Passer en production (checklist)

1. **Matière** : obtenir du fournisseur la fiche technique écrite (acier 316L ? argent 925 ? épaisseur de dorure, certificat nickel REACH).
   ⚠️ Les annonces fournies se contredisent (« acier inoxydable » vs « argent S925 », poinçon S925 visible sur les photos). On n'écrit que ce qui est prouvé.
   ⚠️ « Plaqué or » est une appellation réglementée en France (épaisseur minimale d'or). Une dorure PVD sur acier ne l'atteint généralement pas : le site dit donc « finition dorée ». « Argenté » ≠ « argent » (le métal).
   ⚠️ « Hypoallergénique » et « sans nickel » : uniquement avec certificat.
2. **Prix** : ajuster `products` dans `js/config.js` (provisoires : Duo 69 €, seul 39 €).
3. **Photos** : les photos actuelles viennent d'annonces de vendeurs tiers. Avant la mise en ligne réelle : autorisation écrite du fournisseur ou photos propres. Viser 1600 px minimum (les actuelles font ~575 px). Retirer de toute façon le poinçon « S925 » si le produit est en acier.
4. **Paiement** : créer 3 Stripe Payment Links (Duo, Elle, Lui) avec choix de taille en champ personnalisé, les coller dans `liveCheckoutLinks`, puis passer `mode: "live"`.
   Limite connue : un Payment Link = un produit. Pour un panier multi-produits réel, passer à Stripe Checkout (petite fonction serveur) ou à Shopify Buy Button.
5. **Légal** : compléter les 3 pages de `legal/` (SIRET, hébergeur, médiateur, adresse de retour, formulaire de rétractation).
6. **Avis** : n'afficher que des avis réels et vérifiables (les faux avis sont une pratique commerciale trompeuse).
7. **Polices** : héberger Cormorant Garamond et Manrope localement (RGPD).
8. **Hébergement** : GitHub Pages, Netlify ou Vercel + nom de domaine.
