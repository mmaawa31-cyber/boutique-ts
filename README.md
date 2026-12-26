# Mini-boutique

Boutique en ligne en TypeScript et Vite, sans framework.

## Lancer le projet

npm install
npm run dev

Puis ouvrir http://localhost:5173

## Fonctionnalités

- Catalogue de 6 produits
- Recherche par nom et filtre par catégorie
- Panier : ajouter, retirer, compteur et total en francs CFA
- Bouton désactivé pour les produits épuisés
- Code promo
- Panier conservé après rechargement (localStorage)

## Structure

- src/types.ts : types Produit et LignePanier
- src/catalogue.ts : données des produits
- src/outils.ts : formatage des prix
- src/panier.ts : logique du panier
- src/main.ts : affichage et interactions
## Vérifier

npm test
npm run build