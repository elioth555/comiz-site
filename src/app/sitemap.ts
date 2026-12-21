import type { MetadataRoute } from "next";
import { categories } from "@/data/catalog";
import { products } from "@/data/products";
import { publicRealisations } from "@/data/about";

const SITE = "https://www.comizglobal.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages = ["", "/collection", "/sur-mesure", "/projet", "/comment-ca-marche", "/professionnels", "/a-propos", "/mon-salon"];
  if (publicRealisations.length) pages.push("/realisations");
  return [
    ...pages.map((p) => ({ url: `${SITE}${p}`, lastModified: now, priority: p === "" ? 1 : 0.8 })),
    ...categories.map((c) => ({ url: `${SITE}/collection/${c.slug}`, lastModified: now, priority: 0.7 })),
    ...products.map((p) => ({ url: `${SITE}/produit/${p.slug}`, lastModified: now, priority: 0.5 })),
  ];
}
