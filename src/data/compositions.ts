export type Composition = {
  id: string;
  name: string;
  room: "salon" | "salle à manger" | "chambre";
  mood: string;
  palette: string;
  items: { slug: string; qty?: number }[];
};

/** Compositions pensées à l'avance : couleurs et styles qui vont ensemble. */
export const compositions: Composition[] = [
  {
    id: "riviera",
    name: "Riviera",
    room: "salon",
    mood: "Doux et lumineux, courbes et bouclette",
    palette: "ivoire, crème, vert sapin, touches cuivrées",
    items: [{ slug: "cmz-022" }, { slug: "cmz-095" }, { slug: "cmz-025" }, { slug: "cmz-147" }],
  },
  {
    id: "emeraude",
    name: "Émeraude",
    room: "salon",
    mood: "Velours profond, travertin et laiton",
    palette: "vert forêt, travertin, laiton, beige",
    items: [{ slug: "cmz-009" }, { slug: "cmz-098" }, { slug: "cmz-028" }, { slug: "cmz-149" }],
  },
  {
    id: "cognac",
    name: "Cognac",
    room: "salon",
    mood: "Cuir chaleureux, marbre noir, esprit club",
    palette: "cognac, noir, laiton, brun caramel",
    items: [{ slug: "cmz-014" }, { slug: "cmz-108" }, { slug: "cmz-038" }, { slug: "cmz-156" }],
  },
  {
    id: "galet",
    name: "Galet",
    room: "salon",
    mood: "Minimal et apaisant, gris et marbre",
    palette: "gris perle, anthracite, marbre blanc, ambre",
    items: [{ slug: "cmz-023" }, { slug: "cmz-105" }, { slug: "cmz-024" }, { slug: "cmz-154" }],
  },
  {
    id: "travertin",
    name: "Travertin",
    room: "salle à manger",
    mood: "Table oblongue travertin, chaises bouclette",
    palette: "travertin, laiton, ivoire",
    items: [{ slug: "cmz-083" }, { slug: "cmz-048", qty: 6 }],
  },
  {
    id: "noyer",
    name: "Noyer",
    room: "salle à manger",
    mood: "Table ronde sculpturale, cuir cognac",
    palette: "noyer, laiton, travertin, cognac",
    items: [{ slug: "cmz-085" }, { slug: "cmz-049", qty: 4 }],
  },
  {
    id: "nuage",
    name: "Nuage",
    room: "chambre",
    mood: "Lit suspendu, ambiance hôtel",
    palette: "ivoire, taupe, bois clair",
    items: [{ slug: "cmz-123" }, { slug: "cmz-157" }],
  },
];
