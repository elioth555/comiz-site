import { readFile } from "node:fs/promises";
import path from "node:path";
import { generateText } from "ai";
import { getProduct } from "@/data/catalog";
import { finishes, hasFinishes } from "@/components/finishes";

export const maxDuration = 60;

// Recoloration : modèle rapide et économique en premier, puis secours
const RECOLOR_MODELS = [process.env.RECOLOR_IMAGE_MODEL ?? "google/gemini-3.1-flash-lite-image", "google/gemini-3.1-flash-image"];

/**
 * Visuel produit dans une autre finition. La réponse est mise en cache par le CDN Vercel :
 * chaque combinaison produit × finition n'est générée (et payée) qu'une seule fois.
 */
export async function GET(req: Request, { params }: { params: Promise<{ slug: string; finish: string }> }) {
  const { slug, finish } = await params;
  const p = getProduct(slug);
  const f = finishes.find((x) => x.id === finish);
  if (!p || !f) return new Response("Not found", { status: 404 });
  const original = new URL(p.image, req.url);
  if (f.id === "origine" || !hasFinishes(p.category)) return Response.redirect(original, 308);

  try {
    const buf = await readFile(path.join(process.cwd(), "public", p.image));
    const instruction = `This is a furniture product photo. Change the upholstery / main covering material of the main piece of furniture to ${f.prompt}.
Keep its exact shape, seams, cushions, legs, base and proportions; only the material colour and texture change. If the photo shows several variants of the same product, recolour all of them.
Keep everything else exactly identical: camera angle, framing, aspect ratio, lighting, background and any room around it. No text.`;
    let img: { uint8Array: Uint8Array; mediaType: string } | undefined;
    for (const model of RECOLOR_MODELS) {
      try {
        const result = await generateText({
          model,
          providerOptions: { google: { responseModalities: ["IMAGE"] } },
          messages: [{ role: "user", content: [{ type: "text", text: instruction }, { type: "file", data: buf, mediaType: "image/jpeg" }] }],
        });
        img = result.files.find((x) => x.mediaType.startsWith("image/"));
        if (img) break;
      } catch (e) {
        console.warn("recolor: model error", model, slug, finish, e instanceof Error ? e.message : e);
      }
    }
    if (!img) throw new Error("no image");
    return new Response(Buffer.from(img.uint8Array), {
      headers: {
        "content-type": img.mediaType,
        "cache-control": "public, max-age=86400, s-maxage=31536000, stale-while-revalidate=31536000",
      },
    });
  } catch (err) {
    console.error("recolor error", slug, finish, err instanceof Error ? err.message : err);
    return Response.redirect(original, 302);
  }
}
