import { publicRealisations } from "./about";

export const NAV = [
  { href: "/collection", label: "Collection" },
  { href: "/sur-mesure", label: "Mobilier sur mesure" },
  { href: "/projet", label: "Mon projet d'intérieur" },
  { href: "/comment-ca-marche", label: "Comment ça marche" },
  { href: "/professionnels", label: "Professionnels" },
  ...(publicRealisations.length > 0 ? [{ href: "/realisations", label: "Nos réalisations" }] : []),
  { href: "/a-propos", label: "À propos" },
];
