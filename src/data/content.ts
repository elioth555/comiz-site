/**
 * Contenus éditoriaux pilotés par les données.
 * Les blocs publics n'apparaissent que lorsqu'un vrai contenu est ajouté ici.
 */

/** Vrai sur les versions de prévisualisation (et en local), faux sur le site public. */
export const IS_PREVIEW = process.env.VERCEL_ENV !== "production";

export const CONTACT_EMAIL = "contact@comizglobal.com";

/* ---------- Médias de Chine (ateliers, matériaux, fabrication, contrôles, emballage) ----------
 * Ajouter un élément pour qu'il s'affiche sur « Comment ça marche ». Exemple :
 * { theme: "ateliers", type: "image", src: "/chine/atelier-foshan.jpg", caption: "Atelier partenaire, Foshan" }
 * { theme: "controles", type: "video", src: "/chine/controle.mp4", poster: "/chine/controle.jpg", caption: "Contrôle avant expédition" }
 */
export type ChinaTheme = "ateliers" | "fabricants" | "materiaux" | "fabrication" | "controles" | "emballage";
export type ChinaMedia = { theme: ChinaTheme; type: "image" | "video"; src: string; poster?: string; caption: string };

export const CHINA_THEMES: { id: ChinaTheme; label: string }[] = [
  { id: "ateliers", label: "Les ateliers" },
  { id: "fabricants", label: "Les fabricants" },
  { id: "materiaux", label: "Les matériaux" },
  { id: "fabrication", label: "La fabrication" },
  { id: "controles", label: "Les contrôles" },
  { id: "emballage", label: "L'emballage" },
];

export const chinaMedia: ChinaMedia[] = [];

/* ---------- Avis clients ----------
 * N'ajouter ici que des avis réels, approuvés par leur auteur (approved: true).
 */
export type Review = { quote: string; author: string; context?: string; approved: boolean };

export const reviews: Review[] = [];

export const publicReviews = reviews.filter((r) => r.approved);

/** Exemples fictifs : affichés uniquement en prévisualisation, jamais sur le site public. */
export const internalExampleReviews: { quote: string; label: string }[] = [
  {
    quote:
      "On cherchait un canapé adapté à notre salon. Le fait de pouvoir revoir les dimensions et comparer les tissus avant de décider nous a beaucoup aidés.",
    label: "Exemple fictif – aperçu interne",
  },
  {
    quote:
      "On avait plusieurs meubles à choisir pour l'appartement. Avoir un seul contact pour revoir les finitions et suivre la fabrication nous a simplifié le projet.",
    label: "Exemple fictif – aperçu interne",
  },
];
