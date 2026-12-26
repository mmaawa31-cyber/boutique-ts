export type Categorie = "vetements" | "chaussures" | "accessoires" | "maison";

export interface Produit {
  readonly id: number;
  nom: string;
  prix: number;
  categorie: Categorie;
  stock: number;
}

export interface LignePanier {
  produit: Produit;
  quantite: number;
}
export type Tri = "aucun" | "prix-croissant" | "prix-decroissant" | "nom";
export type Resume = {
  sousTotal: number;
  remise: number;
  livraison: number;
  total: number;
};