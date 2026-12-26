import { codeValide, resumeCommande } from "./panier.ts";
import { estTri, trierProduits } from "./outils.ts";
import type { Tri } from "./types.ts";
import "./style.css";
import { catalogue } from "./catalogue.ts";
import { formatPrix } from "./outils.ts";
import {
  ajouterAuPanier,
  changerQuantite,
  nombreArticles,
  quantiteDans,
  retirerDuPanier,
  totalPanier,
} from "./panier.ts";
import type { LignePanier, Produit } from "./types.ts";

function trouver<T extends HTMLElement>(selecteur: string): T {
  const element = document.querySelector<T>(selecteur);
  if (!element) {
    throw new Error(`Élément ${selecteur} introuvable : vérifiez index.html`);
  }
  return element;
}

const zoneCatalogue = trouver<HTMLDivElement>("#catalogue");
const listePanier = trouver<HTMLUListElement>("#lignes-panier");
const zoneTotal = trouver<HTMLElement>("#total");
const compteur = trouver<HTMLSpanElement>("#compteur");
const champRecherche = trouver<HTMLInputElement>("#recherche");
const filtreCategorie = trouver<HTMLSelectElement>("#filtre-categorie");
const messageVide = trouver<HTMLParagraphElement>("#panier-vide");
const boutonVider = trouver<HTMLButtonElement>("#vider-panier");
const formPromo = trouver<HTMLFormElement>("#form-promo");
const champCode = trouver<HTMLInputElement>("#code-promo");
const messagePromo = trouver<HTMLParagraphElement>("#message-promo");
const zoneSousTotal = trouver<HTMLSpanElement>("#sous-total");
const zoneRemise = trouver<HTMLSpanElement>("#remise");
const zoneLivraison = trouver<HTMLSpanElement>("#livraison");
let codePromo = "";
formPromo.addEventListener("submit", (evenement) => {
  evenement.preventDefault();
  codePromo = champCode.value;
  messagePromo.textContent = codeValide(codePromo)
    ? "Code TERANGA10 appliqué : 10 % de remise."
    : "Code inconnu.";
  afficherPanier();
});

const CLE_PANIER = "mini-boutique-panier";

function chargerPanier(): LignePanier[] {
  try {
    const brut = localStorage.getItem(CLE_PANIER);
    if (!brut) return [];
    const donnees: unknown = JSON.parse(brut);
    if (!Array.isArray(donnees)) return [];
    const lignes: LignePanier[] = [];
    for (const item of donnees) {
      if (typeof item !== "object" || item === null) continue;
      const { id, quantite } = item as { id?: unknown; quantite?: unknown };
      const produit = catalogue.find((p) => p.id === id);
      if (produit && typeof quantite === "number" && quantite > 0) {
        lignes.push({ produit, quantite });
      }
    }
    return lignes;
  } catch {
    return [];
  }
}

let panier: LignePanier[] = chargerPanier();

function sauvegarderPanier(): void {
  const donnees = panier.map((ligne) => ({
    id: ligne.produit.id,
    quantite: ligne.quantite,
  }));
  localStorage.setItem(CLE_PANIER, JSON.stringify(donnees));
}

function creerCarte(produit: Produit): HTMLElement {
  const carte = document.createElement("article");
  carte.className = "carte";
  const titre = document.createElement("h3");
  titre.textContent = produit.nom;
  const prix = document.createElement("p");
  prix.className = "prix";
  prix.textContent = formatPrix(produit.prix);
  const reste = produit.stock - quantiteDans(panier, produit.id);
  const stock = document.createElement("p");
  const bouton = document.createElement("button");
  bouton.type = "button";
  if (produit.stock === 0) {
    stock.textContent = "Rupture de stock";
    bouton.textContent = "Épuisé";
    bouton.disabled = true;
  } else if (reste === 0) {
    stock.textContent = "Tout le stock est dans votre panier";
    bouton.textContent = "Stock atteint";
    bouton.disabled = true;
  } else {
    stock.textContent =
      reste <= 3 ? `Plus que ${reste} disponible(s)` : `En stock : ${reste}`;
    bouton.textContent = "Ajouter au panier";
    bouton.addEventListener("click", () => {
      panier = ajouterAuPanier(panier, produit);
      afficherPanier();
    });
  }
  carte.append(titre, prix, stock, bouton);
  return carte;
}
const choixTri = document.querySelector<HTMLSelectElement>("#tri");
if (!choixTri) {
  throw new Error("Élément #tri introuvable");
}
let tri: Tri = "aucun";
choixTri.addEventListener("change", () => {
  if (estTri(choixTri.value)) {
    tri = choixTri.value;
    afficherCatalogue();
  }
});
function afficherCatalogue(): void {
  const texte = champRecherche.value.trim().toLowerCase();
  const categorie = filtreCategorie.value;
  const produitsFiltres = catalogue.filter((produit) => {
    const correspondRecherche = produit.nom.toLowerCase().includes(texte);
    const correspondCategorie =
      categorie === "toutes" || produit.categorie === categorie;
    return correspondRecherche && correspondCategorie;
  });
  zoneCatalogue.replaceChildren(...trierProduits(produitsFiltres, tri).map(creerCarte));
}

function creerBouton(texte: string, action: () => void): HTMLButtonElement {
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.textContent = texte;
  bouton.addEventListener("click", action);
  return bouton;
}

function creerLignePanier(ligne: LignePanier): HTMLLIElement {
  const li = document.createElement("li");
  const texte = document.createElement("span");
  texte.textContent = `${ligne.produit.nom} : ${formatPrix(ligne.produit.prix * ligne.quantite)}`;
  const boutonMoins = creerBouton("-", () => {
    panier = changerQuantite(panier, ligne.produit.id, -1);
    afficherPanier();
  });
  const quantite = document.createElement("span");
  quantite.textContent = String(ligne.quantite);
  const boutonPlus = creerBouton("+", () => {
    panier = changerQuantite(panier, ligne.produit.id, 1);
    afficherPanier();
  });
  boutonPlus.disabled = ligne.quantite >= ligne.produit.stock;
  const boutonRetirer = creerBouton("Retirer", () => {
    panier = retirerDuPanier(panier, ligne.produit.id);
    afficherPanier();
  });
  li.append(texte, boutonMoins, quantite, boutonPlus, boutonRetirer);
  return li;
}

function afficherPanier(): void {
  listePanier.replaceChildren(...panier.map(creerLignePanier));
  const resume = resumeCommande(panier, codePromo);
    zoneSousTotal.textContent = formatPrix(resume.sousTotal);
    zoneRemise.textContent = formatPrix(resume.remise);
    zoneLivraison.textContent =
      resume.livraison === 0 ? "Offerte" : formatPrix(resume.livraison);
    zoneTotal.textContent = formatPrix(resume.total);
  compteur.textContent = String(nombreArticles(panier));
  messageVide.hidden = panier.length > 0;
  boutonVider.disabled = panier.length === 0; afficherCatalogue ();
  sauvegarderPanier();
}

boutonVider.addEventListener("click", () => {
  if (confirm("Vider le panier ?")) {
    panier = [];
    afficherPanier();
  }
});

champRecherche.addEventListener("input", afficherCatalogue);
filtreCategorie.addEventListener("change", afficherCatalogue);

afficherCatalogue();
afficherPanier();