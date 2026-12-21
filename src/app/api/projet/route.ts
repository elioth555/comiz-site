import { getProduct, displayName } from "@/data/catalog";
import { CONTACT_EMAIL } from "@/data/content";

/**
 * Réception des demandes de projet / devis.
 * Envoi par e-mail via Resend (domaine comizglobal.com) à la boîte de réception CoMiz,
 * avec les pièces jointes, + accusé de réception au client.
 * Chaque demande est aussi journalisée (Vercel > Logs) : rien n'est perdu même si l'e-mail échoue.
 *
 * Variables d'environnement :
 *  - RESEND_API_KEY   (obligatoire pour l'envoi des e-mails)
 *  - PROJECT_INBOX    (facultatif, défaut contact@comizglobal.com ; plusieurs adresses séparées par des virgules)
 *  - RESEND_FROM      (facultatif, défaut « CoMiz <projets@comizglobal.com> »)
 */

export const maxDuration = 30;

const MAX_FILES = 8;
const MAX_TOTAL = 4 * 1024 * 1024; // limite de taille d'une requête Vercel ≈ 4,5 Mo
const ALLOWED = /^(image\/(jpeg|png|webp|heic|heif)|application\/pdf)$/;

const TYPES: Record<string, string> = { meuble: "Un meuble", piece: "Une pièce", logement: "Un logement complet" };
const NIVEAUX: Record<string, string> = {
  standard: "Standard (modèle du catalogue)",
  personnalise: "Personnalisé (modèle modifié)",
  "sur-mesure": "Sur-mesure intégral",
  "a-definir": "À définir avec CoMiz",
};

const hits = new Map<string, number[]>();
function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 8;
}

function esc(s: string) {
  return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
}

function str(fd: FormData, k: string, max = 2000) {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (rateLimited(ip)) {
    return Response.json({ error: "Trop de demandes envoyées. Réessayez plus tard ou écrivez-nous sur WhatsApp." }, { status: 429 });
  }

  let fd: FormData;
  try {
    fd = await req.formData();
  } catch {
    return Response.json({ error: "Demande illisible ou pièces jointes trop lourdes (4 Mo maximum au total)." }, { status: 400 });
  }

  // Champ piège anti-robots
  if (str(fd, "website")) return Response.json({ ok: true, id: "OK" });

  const data = {
    type: str(fd, "type", 20),
    niveau: str(fd, "niveau", 20),
    profil: str(fd, "profil", 20),
    societe: str(fd, "societe", 120),
    nom: str(fd, "nom", 120),
    email: str(fd, "email", 160),
    telephone: str(fd, "telephone", 40),
    ville: str(fd, "ville", 120),
    pays: str(fd, "pays", 80),
    budget: str(fd, "budget", 60),
    echeance: str(fd, "echeance", 60),
    description: str(fd, "description", 4000),
    items: str(fd, "items", 4000),
  };

  const missing = (["nom", "email", "ville", "pays", "description"] as const).filter((k) => !data[k]);
  if (!TYPES[data.type]) missing.push("type" as never);
  if (missing.length) return Response.json({ error: "Merci de compléter les champs obligatoires.", fields: missing }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return Response.json({ error: "L'adresse e-mail semble incorrecte.", fields: ["email"] }, { status: 400 });
  }

  // Meubles concernés (références du catalogue)
  type Item = { ref: string; w?: string; finish?: string; qty?: string; note?: string };
  let items: Item[] = [];
  try {
    items = data.items ? (JSON.parse(data.items) as Item[]).slice(0, 12) : [];
  } catch {
    items = [];
  }
  const itemLines = items.map((i) => {
    const p = getProduct(i.ref.toLowerCase());
    const name = p ? `${displayName(p)} (${p.ref})` : i.ref;
    const parts = [
      i.qty && i.qty !== "1" ? `${i.qty} ×` : "",
      name,
      i.w ? `· longueur souhaitée ${i.w} cm` : "",
      i.finish && i.finish !== "origine" ? `· finition ${i.finish}` : "",
      i.note ? `· modifications : ${i.note}` : "",
    ];
    return parts.filter(Boolean).join(" ");
  });

  // Pièces jointes
  const files = fd.getAll("fichiers").filter((f): f is File => typeof f !== "string" && f.size > 0).slice(0, MAX_FILES);
  const total = files.reduce((s, f) => s + f.size, 0);
  if (total > MAX_TOTAL) {
    return Response.json({ error: "Les pièces jointes dépassent 4 Mo au total. Retirez-en une ou envoyez-la sur WhatsApp." }, { status: 413 });
  }
  const bad = files.find((f) => !ALLOWED.test(f.type));
  if (bad) return Response.json({ error: `Format non accepté : ${bad.name}. Photos (JPG, PNG) ou PDF uniquement.` }, { status: 415 });
  const attachments = await Promise.all(
    files.map(async (f) => ({ filename: f.name.replace(/[^\w.\- ]+/g, "_").slice(0, 80), content: Buffer.from(await f.arrayBuffer()).toString("base64") }))
  );

  const id = `PRJ-${new Date().toISOString().slice(2, 10).replace(/-/g, "")}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

  // Journal (visible dans Vercel > Logs, sans le contenu des pièces jointes)
  console.log("DEMANDE_PROJET", JSON.stringify({ id, ...data, items: itemLines, fichiers: files.map((f) => `${f.name} (${Math.round(f.size / 1024)} Ko)`) }));

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error("DEMANDE_PROJET non envoyée par e-mail : RESEND_API_KEY manquante", id);
    return Response.json(
      {
        error: "L'envoi automatique n'est pas encore activé sur le site.",
        missing: ["RESEND_API_KEY"],
        id,
      },
      { status: 503 }
    );
  }

  const rows: [string, string][] = [
    ["Référence", id],
    ["Projet", TYPES[data.type]],
    ["Niveau", NIVEAUX[data.niveau] ?? "Non précisé"],
    ["Profil", data.profil === "pro" ? `Professionnel${data.societe ? ` · ${data.societe}` : ""}` : "Particulier"],
    ["Nom", data.nom],
    ["E-mail", data.email],
    ["Téléphone", data.telephone || "—"],
    ["Livraison", `${data.ville}, ${data.pays}`],
    ["Budget indicatif", data.budget || "—"],
    ["Échéance", data.echeance || "—"],
  ];
  const html = `<div style="font-family:Arial,sans-serif;font-size:14px;color:#1b1f1d">
<h2 style="color:#0f3d2e;margin:0 0 12px">Nouvelle demande de projet · ${esc(id)}</h2>
<table cellpadding="6" style="border-collapse:collapse">${rows
    .map(([k, v]) => `<tr><td style="color:#666;vertical-align:top">${esc(k)}</td><td><b>${esc(v)}</b></td></tr>`)
    .join("")}</table>
${itemLines.length ? `<h3 style="color:#0f3d2e">Meubles concernés</h3><ul>${itemLines.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>` : ""}
<h3 style="color:#0f3d2e">Description</h3><p style="white-space:pre-wrap">${esc(data.description)}</p>
<p style="color:#666">${attachments.length} pièce(s) jointe(s).</p></div>`;

  const inbox = (process.env.PROJECT_INBOX ?? CONTACT_EMAIL).split(",").map((s) => s.trim()).filter(Boolean);
  const from = process.env.RESEND_FROM ?? "CoMiz <projets@comizglobal.com>";

  const send = (body: object) =>
    fetch(process.env.RESEND_API_URL ?? "https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

  try {
    const res = await send({
      from,
      to: inbox,
      reply_to: data.email,
      subject: `Demande de projet ${id} · ${TYPES[data.type]} · ${data.nom} (${data.ville})`,
      html,
      attachments,
    });
    if (!res.ok) {
      const detail = await res.text();
      console.error("DEMANDE_PROJET e-mail refusé", id, res.status, detail.slice(0, 300));
      return Response.json({ error: "L'envoi de votre demande a échoué.", id }, { status: 502 });
    }
  } catch (e) {
    console.error("DEMANDE_PROJET e-mail erreur", id, e instanceof Error ? e.message : e);
    return Response.json({ error: "L'envoi de votre demande a échoué.", id }, { status: 502 });
  }

  // Accusé de réception au client (sans bloquer en cas d'échec)
  send({
    from,
    to: [data.email],
    reply_to: inbox[0],
    subject: `CoMiz · nous avons bien reçu votre demande (${id})`,
    html: `<div style="font-family:Arial,sans-serif;font-size:14px;color:#1b1f1d"><p>Bonjour ${esc(data.nom)},</p>
<p>Merci pour votre demande. Nous l'étudions et revenons vers vous rapidement avec nos questions ou une première proposition.</p>
<p>Votre référence : <b>${esc(id)}</b></p><p>L'équipe CoMiz<br/>${esc(CONTACT_EMAIL)}</p></div>`,
  }).catch(() => {});

  return Response.json({ ok: true, id });
}
