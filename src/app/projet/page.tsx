import { ProjectForm, type FormItem, type ProjectType } from "@/components/ProjectForm";
import { getProduct } from "@/data/catalog";
import { whatsappLink } from "@/data/catalog";

export const metadata = {
  title: "Mon projet d'intérieur — CoMiz Furniture Supply",
  description: "Décrivez votre projet : un meuble, une pièce ou un logement complet. Devis sur mesure, sans engagement.",
};

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/**
 * Préremplissage :
 *  ?type=meuble|piece|logement  &niveau=standard|personnalise|sur-mesure  &profil=pro
 *  ?ref=CMZ-012&w=250&f=ivoire                    (depuis une fiche produit)
 *  ?items=CMZ-012:250:ivoire:1,CMZ-090:100::1     (depuis la simulation IA)
 */
export default async function ProjetPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const items: FormItem[] = [];
  const ref = one(sp.ref);
  if (ref && getProduct(ref.toLowerCase())) items.push({ ref: ref.toUpperCase(), w: one(sp.w) || undefined, finish: one(sp.f) || undefined, qty: "1" });
  for (const chunk of one(sp.items).split(",").filter(Boolean).slice(0, 12)) {
    const [r, w, f, q] = chunk.split(":");
    if (r && getProduct(r.toLowerCase())) items.push({ ref: r.toUpperCase(), w: w || undefined, finish: f || undefined, qty: q || "1" });
  }
  const t = one(sp.type);
  const type: ProjectType = t === "piece" || t === "logement" ? t : items.length > 1 ? "piece" : "meuble";
  const source = one(sp.source);
  const fromSimulation = source === "simulation";

  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <p className="eyebrow text-forest">Mon projet d&apos;intérieur</p>
      <h1 className="font-serif text-4xl md:text-5xl mt-2 leading-tight">
        {items.length === 1 ? "Demander un devis" : "Créons votre projet ensemble"}
      </h1>
      <p className="text-ink/70 mt-3">
        {fromSimulation
          ? "Votre composition est reprise ci-dessous. Nous confirmons les dimensions, matériaux, coûts et possibilités de fabrication au moment du devis."
          : "Un meuble, une pièce ou un logement complet : décrivez votre besoin en quelques lignes. Nous revenons vers vous avec nos questions puis une proposition chiffrée."}
      </p>
      <p className="text-sm text-ink/55 mt-2">
        Vous préférez en parler directement ?{" "}
        <a href={whatsappLink("Bonjour CoMiz, j'aimerais parler de mon projet.")} target="_blank" rel="noreferrer" className="underline text-forest">WhatsApp</a>{" "}
        ou <a href="mailto:contact@comizglobal.com" className="underline text-forest">contact@comizglobal.com</a>
      </p>
      <div className="mt-10">
        <ProjectForm
          key={JSON.stringify(sp)}
          initialType={type}
          initialItems={items}
          initialNiveau={one(sp.niveau) || undefined}
          initialProfil={one(sp.profil) === "pro" ? "pro" : "particulier"}
          initialDescription={fromSimulation ? "Composition créée avec la simulation d'aménagement sur le site." : ""}
          source={source || undefined}
        />
      </div>
    </div>
  );
}
