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
  category: CategorySlug;
  description: string;
  image: string;
  dims: Dims;
  /** Modèle 3D (.glb) optionnel, servi depuis /public/models */
  model?: string;
};
