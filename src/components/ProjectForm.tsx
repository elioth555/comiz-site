"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { displayName, getProduct, whatsappLink } from "@/data/catalog";
import { getFinish } from "./finishes";
import { ProductVisual } from "./ProductVisual";
import { CatalogPicker } from "./CatalogPicker";

export type ProjectType = "meuble" | "piece" | "logement";
export type FormItem = { ref: string; w?: string; finish?: string; qty?: string; note?: string };

const TYPES: { id: ProjectType; title: string; desc: string }[] = [
  { id: "meuble", title: "Un meuble", desc: "Un canapé, une table, un lit… du catalogue ou sur mesure." },
  { id: "piece", title: "Une pièce", desc: "Salon, chambre, salle à manger : un ensemble cohérent." },
  { id: "logement", title: "Un logement complet", desc: "Appartement ou maison, pièce par pièce." },
];

const NIVEAUX = [
  { id: "standard", label: "Standard", hint: "Un modèle du catalogue" },
  { id: "personnalise", label: "Personnalisé", hint: "Un modèle modifié" },
  { id: "sur-mesure", label: "Sur-mesure intégral", hint: "À partir d'un besoin ou d'un dessin" },
  { id: "a-definir", label: "Je ne sais pas encore", hint: "On en parle ensemble" },
];

const BUDGETS = ["Moins de 2 000 €", "2 000 – 5 000 €", "5 000 – 15 000 €", "15 000 – 40 000 €", "Plus de 40 000 €", "Je ne sais pas encore"];
const ECHEANCES = ["Dès que possible", "Dans 1 à 3 mois", "Dans 3 à 6 mois", "Plus de 6 mois", "Pas de date précise"];
const MAX_TOTAL = 4 * 1024 * 1024;

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "ok"; id: string } | { kind: "error"; message: string; id?: string };

async function compressImage(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/gif") return file;
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    const r = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * r);
    c.height = Math.round(bmp.height * r);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    const blob: Blob = await new Promise((res) => c.toBlob((b) => res(b!), "image/jpeg", 0.82));
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return file;
  }
}

function Field({ label, required, children, hint }: { label: string; required?: boolean; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="text-sm font-medium">
        {label} {required && <span className="text-brass">*</span>}
      </span>
      {children}
      {hint && <span className="block text-[11px] text-ink/50 mt-1">{hint}</span>}
    </label>
  );
}

const input = "mt-1.5 w-full rounded-xl border border-forest/15 bg-white px-3.5 py-3 text-[15px] outline-none focus:border-forest";

export function ProjectForm({
  initialType = "meuble",
  initialItems = [],
  initialNiveau,
  initialProfil = "particulier",
  initialDescription = "",
  source,
}: {
  initialType?: ProjectType;
  initialItems?: FormItem[];
  initialNiveau?: string;
  initialProfil?: "particulier" | "pro";
  initialDescription?: string;
  source?: string;
}) {
  const [type, setType] = useState<ProjectType>(initialType);
  const [niveau, setNiveau] = useState(initialNiveau ?? (initialItems.length ? "personnalise" : "a-definir"));
  const [profil, setProfil] = useState(initialProfil);
  const [items, setItems] = useState<FormItem[]>(initialItems);
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [summary, setSummary] = useState("");
  const [picker, setPicker] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function addFromCatalog(list: { slug: string; qty?: number }[]) {
    setItems((cur) => {
      const next = [...cur];
      for (const { slug, qty } of list) {
        const p = getProduct(slug);
        if (!p || next.some((x) => x.ref === p.ref) || next.length >= 12) continue;
        next.push({ ref: p.ref, w: String(p.dims.w), qty: String(qty ?? (p.category === "chaises" ? 4 : 1)) });
      }
      return next;
    });
    if (list.length > 1 && type === "meuble") setType("piece");
    if (niveau === "a-definir") setNiveau("standard");
    setPicker(false);
  }

  const totalSize = useMemo(() => files.reduce((s, f) => s + f.size, 0), [files]);

  async function addFiles(list: FileList | null) {
    if (!list) return;
    setFileError(null);
    const next = [...files];
    for (const f of Array.from(list)) {
      if (!/^image\/|application\/pdf/.test(f.type)) {
        setFileError(`« ${f.name} » n'est pas accepté : photos ou PDF uniquement.`);
        continue;
      }
      const c = await compressImage(f);
      if (next.length >= 8) break;
      next.push(c);
    }
    if (next.reduce((s, f) => s + f.size, 0) > MAX_TOTAL) {
      setFileError("Les pièces jointes dépassent 4 Mo au total. Retirez un fichier, ou envoyez les plus lourds par WhatsApp.");
    }
    setFiles(next);
    if (fileRef.current) fileRef.current.value = "";
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (totalSize > MAX_TOTAL) return;
    const fd = new FormData(e.currentTarget);
    fd.set("type", type);
    fd.set("niveau", niveau);
    fd.set("profil", profil);
    fd.set("items", JSON.stringify(items));
    if (source) fd.set("source", source);
    fd.delete("fichiers");
    files.forEach((f) => fd.append("fichiers", f, f.name));

    // Résumé prêt pour WhatsApp, en cas de problème d'envoi
    const lines = [
      `Bonjour CoMiz, voici ma demande de projet :`,
      `Projet : ${TYPES.find((t) => t.id === type)?.title}`,
      ...items.map((i) => {
        const p = getProduct(i.ref.toLowerCase());
        return `• ${i.qty && i.qty !== "1" ? `${i.qty} × ` : ""}${p ? `${displayName(p)} (${p.ref})` : i.ref}${i.w ? ` · ${i.w} cm` : ""}${i.note ? ` · ${i.note}` : ""}`;
      }),
      `Livraison : ${fd.get("ville")}, ${fd.get("pays")}`,
      fd.get("budget") ? `Budget : ${fd.get("budget")}` : "",
      fd.get("echeance") ? `Échéance : ${fd.get("echeance")}` : "",
      `${fd.get("description")}`,
      `${fd.get("nom")} · ${fd.get("email")}${fd.get("telephone") ? ` · ${fd.get("telephone")}` : ""}`,
    ].filter(Boolean);
    setSummary(lines.join("\n"));

    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/projet", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setStatus({ kind: "ok", id: data.id });
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        setStatus({ kind: "error", message: data.error ?? "L'envoi a échoué.", id: data.id });
      }
    } catch {
      setStatus({ kind: "error", message: "Connexion impossible. Vérifiez votre réseau et réessayez." });
    }
  }

  if (status.kind === "ok") {
    return (
      <div className="rounded-3xl bg-white p-8 md:p-12 text-center" role="status">
        <div className="mx-auto h-14 w-14 rounded-full bg-sage grid place-items-center text-2xl text-forest">✓</div>
        <h2 className="font-serif text-4xl mt-4">Demande envoyée</h2>
        <p className="text-ink/70 mt-3 max-w-lg mx-auto">
          Merci ! Nous étudions votre projet et revenons vers vous rapidement, en général sous 48 h ouvrées. Un e-mail de confirmation vient de vous être envoyé.
        </p>
        <p className="mt-4 text-sm">Votre référence : <b>{status.id}</b></p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/collection" className="btn-primary">Continuer à parcourir la collection</Link>
          <Link href="/mon-salon" className="btn-ghost text-forest">✦ Simuler dans ma pièce</Link>
        </div>
      </div>
    );
  }

  const sending = status.kind === "sending";

  return (
    <form ref={formRef} onSubmit={submit} className="space-y-8" noValidate={false}>
      {/* 1. TYPE */}
      <fieldset>
        <legend className="font-serif text-2xl">1. Votre projet concerne…</legend>
        <div className="mt-4 grid sm:grid-cols-3 gap-3">
          {TYPES.map((t) => (
            <button
              type="button"
              key={t.id}
              onClick={() => setType(t.id)}
              aria-pressed={type === t.id}
              className={`text-left rounded-2xl p-4 border-2 transition ${type === t.id ? "border-forest bg-white" : "border-transparent bg-white/60 hover:bg-white"}`}
            >
              <p className="font-serif text-xl">{t.title}</p>
              <p className="text-xs text-ink/60 mt-1">{t.desc}</p>
            </button>
          ))}
        </div>
        <div className="mt-4">
          <p className="text-sm font-medium">Type de fabrication</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {NIVEAUX.map((n) => (
              <button
                type="button"
                key={n.id}
                onClick={() => setNiveau(n.id)}
                aria-pressed={niveau === n.id}
                title={n.hint}
                className={`rounded-full px-4 py-2 text-sm border ${niveau === n.id ? "bg-forest text-cream border-forest" : "border-forest/20 bg-white"}`}
              >
                {n.label}
              </button>
            ))}
          </div>
        </div>
      </fieldset>

      {/* MEUBLES PRÉREMPLIS */}
      {(niveau !== "sur-mesure" || items.length > 0) && (
        <fieldset>
          <legend className="font-serif text-2xl">Meubles du catalogue</legend>
          <p className="text-sm text-ink/60 mt-1">
            {items.length === 0
              ? "Ajoutez les modèles qui vous intéressent, ou passez cette étape si vous préférez simplement décrire votre besoin."
              : "Précisez vos modifications pour chaque modèle."}
          </p>
          <div className="mt-4 space-y-3">
            {items.map((it, i) => {
              const p = getProduct(it.ref.toLowerCase());
              return (
                <div key={it.ref + i} className="rounded-2xl bg-white p-3 flex gap-3">
                  {p && (
                    <div className="relative h-20 w-24 shrink-0 rounded-lg overflow-hidden">
                      <ProductVisual p={p} size="thumb" finish={it.finish} />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between gap-2">
                      <p className="font-serif text-lg leading-tight">
                        {it.qty && it.qty !== "1" ? `${it.qty} × ` : ""}
                        {p ? displayName(p) : it.ref}
                      </p>
                      <button type="button" onClick={() => setItems(items.filter((_, j) => j !== i))} className="text-ink/40 text-sm" aria-label="Retirer ce meuble">✕</button>
                    </div>
                    <p className="text-xs text-ink/55">
                      Réf. {p?.ref ?? it.ref}
                      {it.w ? ` · longueur ${it.w} cm` : ""}
                      {it.finish && it.finish !== "origine" ? ` · ${getFinish(it.finish).label}` : ""}
                    </p>
                    <input
                      value={it.note ?? ""}
                      onChange={(e) => setItems(items.map((x, j) => (j === i ? { ...x, note: e.target.value } : x)))}
                      placeholder="Modifications souhaitées (dimensions, tissu, couleur, quantité…)"
                      maxLength={300}
                      className="mt-2 w-full rounded-lg border border-forest/15 bg-cream/50 px-3 py-2 text-sm outline-none focus:border-forest"
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <button type="button" onClick={() => setPicker(true)} className="mt-3 w-full rounded-2xl border-2 border-dashed border-forest/25 bg-white py-4 text-forest text-sm font-medium">
            + {items.length ? "Ajouter un autre meuble" : "Choisir un meuble du catalogue"}
          </button>
          {items.length > 0 && <p className="text-[11px] text-ink/50 mt-2">Les options de personnalisation sont confirmées avec vous au moment du devis.</p>}
        </fieldset>
      )}

      {/* 2. DÉTAILS */}
      <fieldset className="space-y-4">
        <legend className="font-serif text-2xl">2. Parlez-nous de votre projet</legend>
        <Field label="Description" required hint="Pièce(s), style recherché, dimensions connues, contraintes…">
          <textarea
            name="description"
            required
            rows={5}
            maxLength={4000}
            defaultValue={initialDescription}
            placeholder={
              type === "meuble"
                ? "Ex. un canapé 3 places de 230 cm en bouclette ivoire pour mon salon."
                : type === "piece"
                  ? "Ex. salon de 25 m², style chaleureux, canapé + table basse + fauteuil, tons verts et bois."
                  : "Ex. appartement 3 pièces à meubler entièrement : salon, salle à manger, 2 chambres."
            }
            className={input}
          />
        </Field>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Budget indicatif">
            <select name="budget" className={input} defaultValue="">
              <option value="">Choisir…</option>
              {BUDGETS.map((b) => <option key={b}>{b}</option>)}
            </select>
          </Field>
          <Field label="Échéance souhaitée">
            <select name="echeance" className={input} defaultValue="">
              <option value="">Choisir…</option>
              {ECHEANCES.map((b) => <option key={b}>{b}</option>)}
            </select>
          </Field>
        </div>

        <div>
          <p className="text-sm font-medium">Photos, plans, dimensions ou inspirations <span className="font-normal text-ink/50">(facultatif)</span></p>
          <input ref={fileRef} type="file" multiple accept="image/*,application/pdf" className="hidden" onChange={(e) => addFiles(e.target.files)} />
          <button type="button" onClick={() => fileRef.current?.click()} className="mt-2 w-full rounded-2xl border-2 border-dashed border-forest/25 bg-white py-5 text-forest text-sm font-medium">
            + Ajouter des fichiers <span className="font-normal text-ink/50">(photos ou PDF · 4 Mo au total)</span>
          </button>
          {files.length > 0 && (
            <ul className="mt-2 space-y-1.5">
              {files.map((f, i) => (
                <li key={f.name + i} className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-sm">
                  <span className="truncate">{f.type === "application/pdf" ? "📄" : "🖼"} {f.name} <span className="text-ink/45">· {Math.max(1, Math.round(f.size / 1024))} Ko</span></span>
                  <button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))} className="text-ink/40 ml-3" aria-label={`Retirer ${f.name}`}>✕</button>
                </li>
              ))}
            </ul>
          )}
          {fileError && <p className="text-sm text-red-700 mt-2">{fileError}</p>}
        </div>
      </fieldset>

      {/* 3. COORDONNÉES */}
      <fieldset className="space-y-4">
        <legend className="font-serif text-2xl">3. Vos coordonnées</legend>
        <div className="flex gap-2">
          {(["particulier", "pro"] as const).map((v) => (
            <button
              type="button"
              key={v}
              onClick={() => setProfil(v)}
              aria-pressed={profil === v}
              className={`rounded-full px-4 py-2 text-sm border ${profil === v ? "bg-forest text-cream border-forest" : "border-forest/20 bg-white"}`}
            >
              {v === "pro" ? "Professionnel" : "Particulier"}
            </button>
          ))}
        </div>
        {profil === "pro" && (
          <Field label="Société et métier" hint="Ex. Studio X, architecte d'intérieur">
            <input name="societe" maxLength={120} className={input} />
          </Field>
        )}
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Nom et prénom" required><input name="nom" required maxLength={120} autoComplete="name" className={input} /></Field>
          <Field label="E-mail" required><input name="email" type="email" required maxLength={160} autoComplete="email" className={input} /></Field>
          <Field label="Téléphone / WhatsApp"><input name="telephone" type="tel" maxLength={40} autoComplete="tel" className={input} /></Field>
          <Field label="Ville de livraison" required><input name="ville" required maxLength={120} autoComplete="address-level2" className={input} /></Field>
          <Field label="Pays de livraison" required>
            <input name="pays" required maxLength={80} list="pays-list" autoComplete="country-name" className={input} />
            <datalist id="pays-list">
              {["France", "Israël", "Espagne", "Belgique", "Suisse", "Italie", "Émirats arabes unis", "Luxembourg", "Monaco"].map((p) => <option key={p} value={p} />)}
            </datalist>
          </Field>
        </div>
        {/* Champ piège anti-robots */}
        <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
        <p className="text-[11px] text-ink/50">Vos informations servent uniquement à étudier et suivre votre demande.</p>
      </fieldset>

      {status.kind === "error" && (
        <div className="rounded-2xl bg-sand p-5" role="alert">
          <p className="font-medium">{status.message}</p>
          <p className="text-sm text-ink/70 mt-1">Votre demande n&apos;est pas perdue : envoyez-la en un clic par WhatsApp ou par e-mail, elle est déjà rédigée.</p>
          <div className="mt-3 flex flex-col sm:flex-row gap-2">
            <a href={whatsappLink(summary)} target="_blank" rel="noreferrer" className="btn-primary">Envoyer par WhatsApp</a>
            <a href={`mailto:contact@comizglobal.com?subject=${encodeURIComponent("Demande de projet")}&body=${encodeURIComponent(summary)}`} className="btn-ghost text-forest">
              Envoyer par e-mail
            </a>
          </div>
          {files.length > 0 && <p className="text-[11px] text-ink/50 mt-2">Pensez à joindre vos fichiers dans le message.</p>}
        </div>
      )}

      {picker && <CatalogPicker onAdd={addFromCatalog} onClose={() => setPicker(false)} taken={items.map((i) => i.ref.toLowerCase())} showCompos={type !== "meuble"} />}

      <button type="submit" disabled={sending || totalSize > MAX_TOTAL} className="btn-primary w-full !py-4 !text-base">
        {sending ? "Envoi en cours…" : "Envoyer ma demande"}
      </button>
      <p className="text-center text-xs text-ink/50">
        Sans engagement. Votre devis tient compte des dimensions, des finitions et du lieu de livraison.
      </p>
    </form>
  );
}
