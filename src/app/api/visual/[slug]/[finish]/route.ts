import { readFile } from "node:fs/promises";
import path from "node:path";
import { generateText } from "ai";
import { getProduct } from "@/data/catalog";
import { finishes, hasFinishes } from "@/components/finishes";

export const maxDuration = 90;

const VISUAL_MODELS = [process.env.VISUAL_IMAGE_MODEL ?? "google/gemini-3.1-flash-image", "google/gemini-2.5-flash-image"];

/**
 * Visuel produit « propre » : retire codes fournisseur, cotes et textes de la photo catalogue,
 * et applique la finition demandée. La réponse est mise en cache par le CDN Vercel :
 * chaque combinaison produit × finition n'est générée qu'une seule fois.
 */
export async function GET(req: Request, { params }: { params: Promise<{ slug: string; finish: string }> }) {
  const { slug, finish } = await params;
  const p = getProduct(slug);
  const f = finishes.find((x) => x.id === finish);
  if (!p || !f || (f.id !== "origine" && !hasFinishes(p.category))) {
    return new Response("Not found", { status: 404 });
  }
  const original = new URL(p.image, req.url);

  try {
    const buf = await readFile(path.join(process.cwd(), "public", p.image));
    const recolor = f.prompt
      ? `\nAlso change the upholstery / main covering material of the main piece of furniture to ${f.prompt}. Keep its exact shape, seams, cushions, legs, base and proportions; only the material colour and texture change. If the photo shows several variants of the same product, recolour all of them.`
      : "";
    const instruction = `This is a furniture catalogue photo. Remove ALL text from the image: model numbers, codes, measurements, size tables, labels, captions, Chinese characters, logos and watermarks. Fill those areas seamlessly with the surrounding background.
Keep everything else exactly identical: same product(s), same camera angle, same framing and aspect ratio, same lighting and same background.${recolor}
Always return an edited image (even if there was little or no text), with no text anywhere.`;
    let img: { uint8Array: Uint8Array; mediaType: string } | undefined;
    for (const model of VISUAL_MODELS) {
      try {
        const result = await generateText({
          model,
          providerOptions: { google: { responseModalities: ["IMAGE"] } },
          messages: [
            {
              role: "user",
              content: [
                { type: "text", text: instruction },
                { type: "file", data: buf, mediaType: "image/jpeg" },
              ],
            },
          ],
        });
        img = result.files.find((x) => x.mediaType.startsWith("image/"));
        if (img) break;
        console.warn("visual: no image from", model, slug, finish, result.text?.slice(0, 200));
      } catch (e) {
        console.warn("visual: model error", model, slug, finish, e instanceof Error ? e.message : e);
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
    console.error("visual error", slug, finish, err instanceof Error ? err.message : err);
    return Response.redirect(original, 302);
  }
}
