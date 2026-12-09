import { readFile } from "node:fs/promises";
import path from "node:path";
import { generateText, Output } from "ai";
import { z } from "zod";
import { products, getCategory } from "@/data/catalog";
import { getFinish } from "@/components/finishes";
import type { Product } from "@/data/types";

export const maxDuration = 120;

const IMAGE_MODEL = process.env.STAGING_IMAGE_MODEL ?? "google/gemini-3.1-flash-image";
const ADVISOR_MODEL = process.env.STAGING_ADVISOR_MODEL ?? "google/gemini-3-flash";

const Body = z.object({
  room: z.string().min(1000).max(6_000_000),
  mode: z.enum(["selection", "auto"]),
  wishes: z.string().max(400).optional(),
  items: z
    .array(
      z.object({
        slug: z.string(),
        w: z.number().int().min(10).max(800),
        d: z.number().int().min(10).max(800),
        h: z.number().int().min(1).max(300),
        finish: z.string().optional(),
      })
    )
    .max(4),
});

// Limite simple anti-abus (par instance) : 10 générations / 10 min / IP
const hits = new Map<string, number[]>();
function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 10;
}

type Item = { p: Product; w: number; d: number; h: number; finish?: string; reason?: string };

async function productImage(p: Product) {
  const file = path.join(process.cwd(), "public", p.image);
  return readFile(file);
}

async function chooseItems(room: string, wishes?: string): Promise<{ analysis: string; items: Item[] }> {
  const catalogue = products
    .map((p) => `${p.slug} | ${getCategory(p.category)?.singular} | ${p.description} | ${p.dims.w}x${p.dims.d}x${p.dims.h} cm`)
    .join("\n");
  const { output } = await generateText({
    model: ADVISOR_MODEL,
    output: Output.object({
      schema: z.object({
        analysis: z.string().describe("2 phrases en français : style de la pièce et intention de la composition"),
        items: z
          .array(z.object({ slug: z.string(), reason: z.string().describe("très courte justification en français") }))
          .min(1)
          .max(3),
      }),
    }),
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `Tu es décorateur d'intérieur pour la marque de mobilier haut de gamme CoMiz.
Analyse la photo de la pièce du client et compose une proposition cohérente de 2 à 3 meubles du catalogue ci-dessous
(par ex. un canapé + une table basse + un fauteuil pour un salon ; une table + des chaises pour une salle à manger ; un lit pour une chambre).
Choisis des pièces qui s'accordent avec le style, les couleurs et l'espace disponible.
${wishes ? `Envies du client : « ${wishes} »` : ""}
Catalogue (slug | type | description | dimensions) :
${catalogue}`,
          },
          { type: "file", data: room, mediaType: "image/jpeg" },
        ],
      },
    ],
  });
  const items: Item[] = [];
  for (const i of output.items) {
    const p = products.find((x) => x.slug === i.slug);
    if (p && !items.some((x) => x.p.slug === p.slug)) items.push({ p, ...p.dims, reason: i.reason });
  }
  return { analysis: output.analysis, items };
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (rateLimited(ip)) {
    return Response.json({ error: "Trop de demandes, réessayez dans quelques minutes." }, { status: 429 });
  }

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Requête invalide." }, { status: 400 });
  const { room, mode, wishes } = parsed.data;

  try {
    let analysis: string | undefined;
    let items: Item[] = [];
    if (mode === "auto") {
      ({ analysis, items } = await chooseItems(room, wishes));
    } else {
      for (const i of parsed.data.items) {
        const p = products.find((x) => x.slug === i.slug);
        if (p) items.push({ p, w: i.w, d: i.d, h: i.h, finish: i.finish });
      }
    }
    if (items.length === 0) return Response.json({ error: "Choisissez au moins un meuble." }, { status: 400 });

    const lines = items.map((it, i) => {
      const finish = getFinish(it.finish).prompt;
      const size = it.p.category === "tapis" ? `${it.w} x ${it.d} cm` : `${it.w} cm wide x ${it.d} cm deep x ${it.h} cm high`;
      return `- Product ${i + 1} (reference image ${i + 2}): ${it.p.description} — real size about ${size}${finish ? `, ${finish}` : ", same colour and material as in its reference image"}.`;
    });

    const prompt = `You are a professional interior visualisation tool for a premium furniture brand.
Image 1 is a real photo of the client's room. The next ${items.length} image(s) are catalogue photos of furniture products.
Ignore any text, labels, measurements, logos, backgrounds or secondary items in the catalogue photos; if a catalogue photo shows several variants or angles, use the main piece.

Edit image 1 so that the following furniture is placed naturally in the room:
${lines.join("\n")}

Rules:
- Keep the room itself identical: same walls, floor, windows, doors, ceiling, lighting, camera position and perspective.
- Place each piece where it makes sense for its function. You may remove existing furniture of the same type where the new piece goes, but keep the rest of the room.
- Respect realistic real-world scale using the given dimensions (a standard door is about 205 cm high, a seat is about 45 cm high).
- Reproduce each product faithfully (shape, proportions, details) with the requested finish.
- Photorealistic result with consistent lighting, soft contact shadows and correct perspective. No text, no watermark.
Return only the edited photo.`;

    const images = await Promise.all(items.map((it) => productImage(it.p)));
    const result = await generateText({
      model: IMAGE_MODEL,
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            { type: "file", data: room, mediaType: "image/jpeg" },
            ...images.map((buf) => ({ type: "file" as const, data: buf, mediaType: "image/jpeg" })),
          ],
        },
      ],
    });

    const img = result.files.find((f) => f.mediaType.startsWith("image/"));
    if (!img) {
      return Response.json({ error: "L'IA n'a pas renvoyé d'image, réessayez avec une autre photo." }, { status: 502 });
    }
    return Response.json({
      image: `data:${img.mediaType};base64,${img.base64}`,
      analysis,
      items: items.map((it) => ({ slug: it.p.slug, w: it.w, d: it.d, h: it.h, finish: it.finish ?? "origine", reason: it.reason })),
    });
  } catch (err) {
    console.error("stage error", err);
    const msg = err instanceof Error ? err.message : String(err);
    const credit = /credit|billing|payment|insufficient|quota/i.test(msg);
    return Response.json(
      { error: credit ? "Le service d'IA n'est pas encore activé (crédit manquant)." : "La génération a échoué, réessayez dans un instant." },
      { status: 500 }
    );
  }
}
