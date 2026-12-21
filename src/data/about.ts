/** Contenus repris de comizglobal.com (réalisations, fondateurs, engagements) */

export type Realisation = { src: string; title: string; place: string; verified?: boolean };

/**
 * Réalisations. Une réalisation n'est publiée que lorsqu'elle est vérifiée (verified: true) :
 * projet réellement livré par CoMiz, photos autorisées par le client.
 * La rubrique « Nos réalisations » devient publique dès qu'une réalisation est vérifiée.
 */
export const realisations: Realisation[] = [
  { src: "/realisations/paris-velvet.jpg", title: "Velours et marbre", place: "Appartement, Paris" },
  { src: "/realisations/travertine.jpg", title: "Travertin et laiton", place: "Séjour" },
  { src: "/realisations/dining-terrace.jpg", title: "Salle à manger", place: "Terrasse couverte" },
  { src: "/realisations/loft.jpg", title: "Loft", place: "Projet complet" },
  { src: "/realisations/living-sea.jpg", title: "Bouclette et chêne", place: "Vue mer" },
  { src: "/realisations/peacock.jpg", title: "Pièce signature Paon", place: "Sur mesure" },
  { src: "/realisations/dining-walnut.jpg", title: "Noyer et pierre", place: "Salle à manger" },
  { src: "/realisations/oak-tables.jpg", title: "Chêne et bronze", place: "Tables basses" },
];

export const publicRealisations = realisations.filter((r) => r.verified);

export const founders = [
  { initials: "EM", name: "Elioth Mizrahi", role: "Co-fondateur", phone: "+972 55 975 5959", wa: "972559755959" },
  { initials: "JC", name: "Joseph Cohen", role: "Co-fondateur", phone: "+972 55 500 2689", wa: "972555002689" },
];
