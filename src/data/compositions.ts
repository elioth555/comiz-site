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
    palette: "ivoire, crème, vert forêt, touches cuivrées",
    items: [{ slug: "cmz-012" }, { slug: "cmz-090" }, { slug: "cmz-023" }, { slug: "cmz-142" }],
  },
  {
    id: "emeraude",
    name: "Émeraude",
    room: "salon",
    mood: "Velours émeraude, travertin et bouclette",
    palette: "vert émeraude, travertin, laiton, ivoire",
    items: [{ slug: "cmz-004" }, { slug: "cmz-093" }, { slug: "cmz-038" }, { slug: "cmz-144" }],
  },
  {
    id: "cognac",
    name: "Cognac",
    room: "salon",
    mood: "Velours caramel, marbre noir, noyer et cuir",
    palette: "caramel, noir, noyer, laiton, brun",
    items: [{ slug: "cmz-008" }, { slug: "cmz-103" }, { slug: "cmz-033" }, { slug: "cmz-151" }],
  },
  {
    id: "galet",
    name: "Galet",
    room: "salon",
    mood: "Minimal et apaisant, gris et marbre",
    palette: "gris perle, anthracite, marbre blanc, ambre",
    items: [{ slug: "cmz-010" }, { slug: "cmz-100" }, { slug: "cmz-026" }, { slug: "cmz-149" }],
  },
  {
    id: "travertin",
    name: "Travertin",
    room: "salle à manger",
    mood: "Table travertin, chaises bouclette",
    palette: "travertin, laiton, ivoire",
    items: [{ slug: "cmz-073" }, { slug: "cmz-048", qty: 6 }],
  },
  {
    id: "noyer",
    name: "Noyer",
    room: "salle à manger",
    mood: "Table ronde céramique et noyer, chaises cuir caramel",
    palette: "noyer, céramique, caramel",
    items: [{ slug: "cmz-080" }, { slug: "cmz-049", qty: 4 }],
  },
  {
    id: "nuage",
    name: "Nuage",
    room: "chambre",
    mood: "Lit suspendu, ambiance hôtel",
    palette: "ivoire, taupe, bois clair",
    items: [{ slug: "cmz-118" }, { slug: "cmz-157" }],
  },
];
