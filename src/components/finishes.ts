export type Finish = { id: string; label: string; color: string; prompt: string };

export const finishes: Finish[] = [
  { id: "origine", label: "Comme sur la photo", color: "linear-gradient(135deg,#ddd 50%,#999 50%)", prompt: "" },
  { id: "ivoire", label: "Bouclette ivoire", color: "#efe9dc", prompt: "upholstered in ivory bouclé fabric" },
  { id: "sauge", label: "Velours vert sauge", color: "#8fa58f", prompt: "upholstered in sage green velvet" },
  { id: "foret", label: "Velours vert forêt", color: "#1f4a3a", prompt: "upholstered in deep forest green velvet" },
  { id: "terracotta", label: "Terracotta", color: "#b5653f", prompt: "upholstered in terracotta fabric" },
  { id: "cognac", label: "Cuir cognac", color: "#8a5229", prompt: "in cognac brown leather" },
  { id: "anthracite", label: "Gris anthracite", color: "#45484a", prompt: "upholstered in charcoal grey fabric" },
  { id: "nuit", label: "Bleu nuit", color: "#22304f", prompt: "upholstered in midnight blue velvet" },
];

export function getFinish(id?: string | null) {
  return finishes.find((f) => f.id === id) ?? finishes[0];
}
