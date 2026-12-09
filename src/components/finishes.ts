import type { CategorySlug } from "@/data/types";

export type Finish = { id: string; label: string; color: string; prompt: string };

export const finishes: Finish[] = [
  { id: "origine", label: "Comme sur la photo", color: "linear-gradient(135deg,#ddd 50%,#999 50%)", prompt: "" },
  { id: "ivoire", label: "Bouclette ivoire", color: "#efe9dc", prompt: "ivory white bouclé fabric" },
  { id: "sauge", label: "Velours vert sauge", color: "#8fa58f", prompt: "sage green velvet" },
  { id: "foret", label: "Velours vert forêt", color: "#1f4a3a", prompt: "deep forest green velvet" },
  { id: "terracotta", label: "Terracotta", color: "#b5653f", prompt: "terracotta orange-brown woven fabric" },
  { id: "cognac", label: "Cuir cognac", color: "#8a5229", prompt: "cognac brown smooth leather" },
  { id: "anthracite", label: "Gris anthracite", color: "#45484a", prompt: "charcoal grey woven fabric" },
  { id: "nuit", label: "Bleu nuit", color: "#22304f", prompt: "midnight blue velvet" },
];

/** Catégories rembourrées : la finition (tissu / cuir) s'applique */
const UPHOLSTERED: CategorySlug[] = ["canapes", "fauteuils", "chaises", "lits", "poufs-tabourets"];

export function hasFinishes(category: CategorySlug) {
  return UPHOLSTERED.includes(category);
}

export function getFinish(id?: string | null) {
  return finishes.find((f) => f.id === id) ?? finishes[0];
}

/** Visuel nettoyé (sans texte fournisseur) et recoloré, généré puis mis en cache CDN */
export function visualUrl(slug: string, finish = "origine") {
  return `/api/visual/${slug}/${getFinish(finish).id}`;
}
