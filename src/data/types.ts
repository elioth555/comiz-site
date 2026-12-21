export type CategorySlug =
  | "canapes"
  | "fauteuils"
  | "chaises"
  | "tables"
  | "tables-basses"
  | "lits"
  | "buffets-consoles"
  | "poufs-tabourets"
  | "tapis";

export type Dims = { w: number; d: number; h: number };

export type Product = {
  ref: string;
  slug: string;
  name: string;
  /** Type de meuble en français (Canapé, Fauteuil lounge, Table basse…) */
  type: string;
  category: CategorySlug;
  description: string;
  image: string;
  dims: Dims;
  /** Tailles disponibles au catalogue */
  sizes: string[];
  /** Dimensions communiquées sur demande */
  onRequest?: boolean;
  /**
   * Prix interne / indicatif (usage interne uniquement, jamais affiché).
   * Prévu pour afficher plus tard des prix indicatifs si CoMiz le décide.
   */
  internalPrice?: { amount: number; currency: "EUR" | "USD" | "ILS"; note?: string };
  /** Modèle 3D (.glb) optionnel, servi depuis /public/models */
  model?: string;
};
