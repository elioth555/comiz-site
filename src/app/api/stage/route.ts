import { readFile } from "node:fs/promises";
import path from "node:path";
import { generateText, Output } from "ai";
import { z } from "zod";
import { products, getCategory, getProduct } from "@/data/catalog";
import { compositions } from "@/data/compositions";
import { getFinish } from "@/components/finishes";
import type { Product } from "@/data/types";

export const maxDuration = 180;

// Modèles rapides et économiques (≈ 0,08 $ par rendu) ; modifiables par variables d'environnement
const PLANNER_MODEL = process.env.STAGING_PLANNER_MODEL ?? "google/gemini-3-flash";
const IMAGE_MODEL = process.env.STAGING_IMAGE_MODEL ?? "google/gemini-3.1-flash-image";
const CHECK_MODEL = process.env.STAGING_CHECK_MODEL ?? "google/gemini-3.1-flash-lite";
const MIN_SCORE = 7;
/** Une seconde tentative seulement si le rendu est vraiment raté (coût et temps maîtrisés) */
const RETRY_BELOW = Number(process.env.STAGING_RETRY_BELOW ?? 0); // 0 = jamais de 2e rendu automatique
const LENGTH_RANGE = 0.35;

const Body = z.object({
  room: z.string().min(1000).max(6_000_000),
  mode: z.enum(["selection", "auto"]),
  scope: z.enum(["complete", "replace"]).default("complete"),
  wishes: z.string().max(400).optional(),
  items: z
    .array(
      z.object({
        slug: z.string(),
        w: z.number().int().min(10).max(800),
        finish: z.string().optional(),
        qty: z.number().int().min(1).max(12).optional(),
      })
    )
    .max(6),
});

// Limite anti-abus (par instance) : 6 rendus par heure et par visiteur
const hits = new Map<string, number[]>();
function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 6;
}

const Plan = z.object({
  photo: z.object({
    usable: z
      .boolean()
      .describe(
        "false only if a realistic result is impossible: too close/zoomed, floor barely visible, very dark or blurry, extreme fisheye/tilt, not a room"
      ),
    issuesFr: z.string().describe("problèmes de la photo en français, ou chaîne vide"),
    tipFr: z.string().describe("conseil concret en français pour reprendre une meilleure photo, ou chaîne vide"),
  }),
  room: z.object({
    type: z.string().describe("living room, bedroom, dining room, open space…"),
    style: z.string(),
    palette: z.string().describe("dominant colours of floor, walls, existing elements"),
    estimatedWidthCm: z.number().describe("estimated width of the visible floor area, in cm"),
    estimatedDepthCm: z.number().describe("estimated depth of the visible floor area, in cm"),
    camera: z.string().describe("camera position, height and lens: where the horizon / vanishing point is"),
    fixedElements: z
      .string()
      .describe("windows, doors, radiators, built-ins, TV wall, circulation paths that must stay free, with their position in the photo"),
    existingFurniture: z.string().describe("movable furniture currently in the room and its position"),
  }),
  removals: z.string().describe("what existing movable furniture/decor must be removed (English), or 'nothing'"),
  items: z
    .array(
      z.object({
        slug: z.string(),
        qty: z.number().int().min(1).max(12),
        lengthCm: z.number().describe("final length; may be reduced (within allowed range) so it fits"),
        finish: z.string().describe("finish id from the list, or 'origine'"),
        placement: z
          .string()
          .describe(
            "precise placement in English, relative to visible elements and the image frame (left/right/centre, foreground/background, distance to walls/windows), and orientation"
          ),
        reason: z.string().describe("very short justification in French"),
      })
    )
    .min(1)
    .max(6),
  adviceFr: z
    .string()
    .describe(
      "2-3 phrases en français pour le client : logique de la composition, harmonie des couleurs, tout ajustement de taille, et toute pièce retirée faute de place"
    ),
});

const Check = z.object({
  score: z.number().min(0).max(10).describe("overall realism and correctness, 10 = indistinguishable from a real photo with correct furniture"),
  problems: z
    .string()
    .describe("concrete problems in English: wrong scale, floating or intersecting furniture, wrong perspective, blocked window/door, missing or extra pieces, changed architecture, cropped framing; empty if none"),
  problemsFr: z.string().describe("the same problems summarised for the client in one short French sentence, or empty"),
});

async function productImage(p: Product) {
  return readFile(path.join(process.cwd(), "public", p.image));
}

const FINISH_IDS = ["origine", "ivoire", "sauge", "foret", "terracotta", "cognac", "anthracite", "nuit"];

type Part = { type: "text"; text: string } | { type: "file"; data: string | Buffer; mediaType: string };

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (rateLimited(ip)) {
    return Response.json({ error: "Vous avez atteint la limite de rendus pour l'instant. Réessayez dans une heure, ou écrivez-nous sur WhatsApp." }, { status: 429 });
  }
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Requête invalide." }, { status: 400 });
  const { room, mode, scope, wishes } = parsed.data;

  const chosen = parsed.data.items
    .map((i) => ({ ...i, p: getProduct(i.slug) }))
    .filter((i): i is typeof i & { p: Product } => !!i.p);
  if (mode === "selection" && chosen.length === 0) {
    return Response.json({ error: "Choisissez au moins un meuble." }, { status: 400 });
  }

  try {
    /* ---------- 1. ANALYSE DE LA PIÈCE + PLAN D'AMÉNAGEMENT ---------- */
    const rules = `
DESIGN RULES (follow strictly):
- Estimate real scale from reference objects: interior door ≈ 205 cm high × 80 cm wide, ceiling ≈ 250-270 cm, window sill ≈ 90 cm, power socket ≈ 30 cm from floor, floor tiles/planks.
- Keep circulation paths of at least 80-90 cm; never block doors, door swings, windows that open, radiators or the passage between rooms.
- A sofa is never placed in front of a window or pushed against glass; it goes against a solid wall or floats in the room facing the focal point (TV, fireplace, view).
- Coffee table 40-45 cm in front of the sofa, about 2/3 of the sofa length. Armchair angled towards the sofa to create a conversation area. Rug under at least the front legs of the seating.
- Dining table centred in the dining zone (under the pendant light if any) with ≥ 80 cm around it for chairs. Bed headboard against a solid wall, with space on both sides.
- If a piece is too long for the available wall or space, reduce its length (only the length is customisable, within the allowed range) and say so in adviceFr. Never go below the allowed minimum; drop a piece rather than overcrowd the room.
- Colour harmony: match the floor, walls and remaining elements; choose finishes that complement them (finish ids: ${FINISH_IDS.join(", ")}; 'origine' = as in the catalogue photo; finishes only apply to upholstered pieces).
- The camera position and perspective of the photo must stay exactly the same.
- Judge the photo honestly in the photo field: mark it unusable only when a realistic result is impossible, and give a concrete tip.
- Never place more pieces than the visible space can hold; for a small room, prefer 2-3 well-scaled pieces and explain in adviceFr which piece you left out and why.`;

    const scopeText =
      scope === "replace"
        ? "SCOPE: REFURNISH EVERYTHING. All existing movable furniture, rugs and decor objects are removed and replaced by a complete, coherent set. Architecture (walls, floor, windows, doors, built-ins, lights) stays."
        : "SCOPE: COMPLETE THE ROOM. Keep the existing furniture that works; only remove what the new pieces replace or what would collide with them.";

    let task: string;
    if (mode === "selection") {
      task = `The client chose these pieces (reference image numbers follow the room photo):
${chosen
  .map((c, i) => {
    const min = Math.round(c.p.dims.w * (1 - LENGTH_RANGE));
    const max = Math.round(c.p.dims.w * (1 + LENGTH_RANGE));
    return `${i + 2}. slug ${c.p.slug} — ${getCategory(c.p.category)?.singular}: ${c.p.description}. Length chosen ${c.w} cm (allowed ${min}-${max}), depth ${c.p.dims.d} cm, height ${c.p.dims.h} cm. Quantity ${c.qty ?? 1}. Finish: ${c.finish ?? "origine"}.`;
  })
  .join("\n")}
Plan where each one goes. Keep the client's finishes unless 'origine'. Keep all pieces unless one truly cannot fit.`;
    } else {
      const catalogue = products
        .map((p) => `${p.slug} | ${getCategory(p.category)?.singular} | ${p.description} | ${p.dims.w}x${p.dims.d}x${p.dims.h} cm`)
        .join("\n");
      const compos = compositions
        .map((c) => `${c.id} (${c.room}, ${c.mood}; palette ${c.palette}): ${c.items.map((i) => `${i.slug}${i.qty ? ` x${i.qty}` : ""}`).join(", ")}`)
        .join("\n");
      task = `The client wants you to compose the room. Pick 2 to 5 catalogue pieces that suit the room type, size, style and colours.
Prefer one of the ready-made compositions if it fits the room; otherwise build your own coherent set.${wishes ? ` Client wishes: "${wishes}".` : ""}
READY-MADE COMPOSITIONS:
${compos}
CATALOGUE (slug | type | description | standard size):
${catalogue}`;
    }

    const content: Part[] = [
      {
        type: "text",
        text: `You are a senior interior architect for CoMiz, a premium custom-furniture brand. Image 1 is a real photo of the client's room.
First analyse the photo carefully: room type, real dimensions (use reference objects), camera and perspective, light, colours, fixed elements, free floor area and circulation.
Then produce a furnishing plan.
${scopeText}
${task}
${rules}`,
      },
      { type: "file", data: room, mediaType: "image/jpeg" },
    ];
    if (mode === "selection") {
      for (const c of chosen) content.push({ type: "file", data: await productImage(c.p), mediaType: "image/jpeg" });
    }

    const { output: plan } = await generateText({
      model: PLANNER_MODEL,
      reasoning: "low",
      output: Output.object({ schema: Plan }),
      messages: [{ role: "user", content }],
    });

    if (!plan.photo.usable) {
      return Response.json(
        {
          photoIssue: true,
          error: plan.photo.issuesFr || "Cette photo ne permet pas un rendu réaliste.",
          tip: plan.photo.tipFr || "Reculez au maximum et cadrez la pièce en entier, sol et murs visibles, avec de la lumière.",
        },
        { status: 422 }
      );
    }

    // Validation du plan : produits existants, longueurs dans la plage autorisée
    const items = plan.items
      .map((it) => {
        const p = getProduct(it.slug);
        if (!p) return null;
        const min = Math.round(p.dims.w * (1 - LENGTH_RANGE));
        const max = Math.round(p.dims.w * (1 + LENGTH_RANGE));
        const w = Math.round(Math.min(max, Math.max(min, it.lengthCm || p.dims.w)) / 5) * 5;
        const finish = FINISH_IDS.includes(it.finish) ? it.finish : "origine";
        return { p, w, qty: it.qty, finish, placement: it.placement, reason: it.reason };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .slice(0, 6);
    if (items.length === 0) throw new Error("empty plan");

    /* ---------- 2. RENDU PHOTORÉALISTE ---------- */
    const lines = items.map((it, i) => {
      const f = getFinish(it.finish).prompt;
      const size =
        it.p.category === "tapis"
          ? `${it.w} × ${it.p.dims.d} cm`
          : `${it.w} cm long × ${it.p.dims.d} cm deep × ${it.p.dims.h} cm high`;
      return `${i + 1}. ${it.qty > 1 ? `${it.qty} × ` : ""}${it.p.description} (reference image ${i + 2}) — real size ${size}${f ? `, upholstered in ${f}` : ", same colour and material as its reference image"}.
   Placement: ${it.placement}`;
    });

    const prompt = `Edit image 1 (a real photo of a client's room) to show it furnished with CoMiz furniture.

ROOM ANALYSIS (for scale and perspective):
- ${plan.room.type}, style ${plan.room.style}; visible floor area ≈ ${plan.room.estimatedWidthCm} × ${plan.room.estimatedDepthCm} cm.
- Camera: ${plan.room.camera}
- Fixed elements to preserve and keep accessible: ${plan.room.fixedElements}

REMOVE: ${plan.removals}

PLACE EXACTLY THESE PIECES:
${lines.join("\n")}

STRICT RULES:
- Keep the architecture identical: walls, floor, ceiling, windows, doors, built-ins, light fixtures, and the exact same camera position, lens and perspective (same vanishing points).
- Respect true scale: compare every piece with the door (≈205 cm) and the ceiling height; a sofa seat is ≈45 cm high. Do not enlarge pieces to fill space.
- Each piece sits on the floor in correct perspective, aligned with the floor lines, with realistic contact shadows and the room's existing light direction.
- Reproduce each product faithfully from its reference image (shape, proportions, legs, details), ignoring any text, measurements or backgrounds in the reference images.
- Keep circulation paths free; nothing in front of doors or windows.
- The output must keep exactly the same framing and aspect ratio as image 1 (same width/height ratio, nothing cropped or extended).
- Photorealistic interior photography. No text, no watermark, no added people.
Return only the edited photo.`;

    const refImages = await Promise.all(items.map((it) => productImage(it.p)));

    async function render(fix?: string) {
      const result = await generateText({
        model: IMAGE_MODEL,
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: fix ? `${prompt}\n\nA previous attempt had these problems, fix them: ${fix}` : prompt },
              { type: "file", data: room, mediaType: "image/jpeg" },
              ...refImages.map((buf) => ({ type: "file" as const, data: buf, mediaType: "image/jpeg" })),
            ],
          },
        ],
      });
      return result.files.find((f) => f.mediaType.startsWith("image/"));
    }

    async function check(image: { base64: string; mediaType: string }) {
      try {
        const { output } = await generateText({
          model: CHECK_MODEL,
          reasoning: "low",
          output: Output.object({ schema: Check }),
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: `You are a strict quality controller for interior visualisations. Image 1 is the client's original room photo, image 2 is the AI-furnished version.
The furniture that should appear: ${items.map((it) => `${it.qty > 1 ? `${it.qty} × ` : ""}${it.p.description} (${it.w} cm long)`).join("; ")}.
Check: same architecture and framing as image 1, realistic scale versus doors/ceiling, pieces standing on the floor in correct perspective, no intersections, nothing blocking doors or windows, coherent lighting and shadows, every listed piece present and recognisable. Score severely.`,
                },
                { type: "file", data: room, mediaType: "image/jpeg" },
                { type: "file", data: image.base64, mediaType: image.mediaType },
              ],
            },
          ],
        });
        return output;
      } catch {
        return { score: MIN_SCORE, problems: "", problemsFr: "" };
      }
    }

    let best: { img: { base64: string; mediaType: string }; q: z.infer<typeof Check> } | null = null;
    let fix: string | undefined;
    for (let attempt = 0; attempt < (RETRY_BELOW > 0 ? 2 : 1); attempt++) {
      const img = await render(fix);
      if (!img) continue;
      const q = await check(img);
      if (!best || q.score > best.q.score) best = { img, q };
      if (q.score >= RETRY_BELOW) break;
      fix = q.problems;
    }
    if (!best) {
      return Response.json({ error: "L'IA n'a pas renvoyé d'image, réessayez avec une autre photo." }, { status: 502 });
    }
    const img = best.img;
    const warning =
      best.q.score < 6
        ? `Le rendu n'est pas assez fidèle${best.q.problemsFr ? ` (${best.q.problemsFr.replace(/\.$/, "")})` : ""}. ${
            plan.photo.tipFr || "Essayez une photo prise de plus loin, ou ajoutez moins de meubles à la fois."
          }`
        : undefined;
    return Response.json({
      image: `data:${img.mediaType};base64,${img.base64}`,
      analysis: plan.adviceFr,
      score: best.q.score,
      warning,
      items: items.map((it) => ({ slug: it.p.slug, w: it.w, d: it.p.dims.d, h: it.p.dims.h, qty: it.qty, finish: it.finish, reason: it.reason })),
    });
  } catch (err) {
    console.error("stage error", err);
    const msg = err instanceof Error ? err.message : String(err);
    const credit = /credit|billing|payment|insufficient|quota|balance/i.test(msg);
    return Response.json(
      { error: credit ? "Le service d'IA n'a plus de crédit." : "La génération a échoué, réessayez dans un instant." },
      { status: 500 }
    );
  }
}
