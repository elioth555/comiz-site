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
  const singular =
    p.category === "buffets-consoles" || p.category === "poufs-tabourets"
      ? p.description.split(" ")[0]
      : getCategory(p.category)?.singular ?? "";
  return `${singular} ${p.name}`;
}

export const featuredSlugs = ["cmz-022", "cmz-001", "cmz-037", "cmz-034", "cmz-085", "cmz-105", "cmz-061", "cmz-140"];

export { products };

export const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP ?? "972559755959";

export function whatsappLink(text: string) {
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
}
