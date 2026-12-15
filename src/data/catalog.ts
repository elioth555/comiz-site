import { products } from "./products";
import type { CategorySlug, Product } from "./types";

export type Category = {
  slug: CategorySlug;
  label: string;
  singular: string;
  tagline: string;
};

export const categories: Category[] = [
  { slug: "canapes", label: "Canapés", singular: "Canapé", tagline: "Modulaires, courbes, capitonnés" },
  { slug: "fauteuils", label: "Fauteuils", singular: "Fauteuil", tagline: "Lounge, cocon, pivotants" },
  { slug: "chaises", label: "Chaises", singular: "Chaise", tagline: "Pour la salle à manger" },
  { slug: "tables", label: "Tables", singular: "Table", tagline: "Marbre, céramique, noyer" },
  { slug: "tables-basses", label: "Tables basses", singular: "Table basse", tagline: "Gigognes, guéridons, sculpturales" },
  { slug: "lits", label: "Lits", singular: "Lit", tagline: "Tissu, cuir, suspendus" },
  { slug: "buffets-consoles", label: "Buffets & consoles", singular: "Buffet", tagline: "Buffets, consoles, meubles TV" },
  { slug: "poufs-tabourets", label: "Poufs & tabourets", singular: "Pouf", tagline: "Poufs et tabourets de bar" },
  { slug: "tapis", label: "Tapis", singular: "Tapis", tagline: "Contemporains et classiques" },
];

const COVERS: Record<string, string> = {
  canapes: "cmz-012",
  fauteuils: "cmz-040",
  chaises: "cmz-069",
  tables: "cmz-079",
  "tables-basses": "cmz-093",
  lits: "cmz-111",
  "buffets-consoles": "cmz-134",
  "poufs-tabourets": "cmz-141",
  tapis: "cmz-150",
};

/** Produit représentatif d'une catégorie (vignettes) */
export function coverOf(category: CategorySlug) {
  return products.find((p) => p.slug === COVERS[category]) ?? productsIn(category)[0];
}

export function getCategory(slug: string) {
  return categories.find((c) => c.slug === slug);
}

export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}

export function productsIn(category: CategorySlug) {
  return products.filter((p) => p.category === category);
}

export function displayName(p: Product) {
  return `${p.type} ${p.name}`;
}

export const featuredSlugs = ["cmz-012", "cmz-006", "cmz-040", "cmz-033", "cmz-073", "cmz-100", "cmz-048", "cmz-135"];

export { products };

export const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP ?? "972559755959";

export function whatsappLink(text: string) {
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
}
