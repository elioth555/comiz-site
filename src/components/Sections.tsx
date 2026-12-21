import Link from "next/link";
import { CHINA_THEMES, IS_PREVIEW, chinaMedia, internalExampleReviews, publicReviews } from "@/data/content";

/* ---------- Les trois niveaux de l'offre ---------- */
export const LEVELS = [
  {
    id: "standard",
    n: "01",
    title: "Standard",
    lead: "Choisir un meuble du catalogue.",
    example: "Ex. le canapé courbe en bouclette ivoire, dans sa taille de référence.",
    href: "/collection",
    cta: "Voir la collection",
  },
  {
    id: "personnalise",
    n: "02",
    title: "Personnalisé",
    lead: "Modifier un modèle existant selon les options confirmées.",
    example: "Ex. le même canapé en 260 cm et en velours vert forêt.",
    href: "/projet?type=meuble&niveau=personnalise",
    cta: "Personnaliser un modèle",
  },
  {
    id: "sur-mesure",
    n: "03",
    title: "Sur-mesure intégral",
    lead: "Étudier une fabrication à partir d'un besoin, d'un dessin ou de dimensions spécifiques.",
    example: "Ex. une banquette d'angle dessinée pour votre alcôve, ou un meuble TV sur plan.",
    href: "/projet?type=meuble&niveau=sur-mesure",
    cta: "Décrire mon besoin",
  },
] as const;

export function OfferLevels({ compact = false }: { compact?: boolean }) {
  return (
    <div className="grid md:grid-cols-3 gap-4">
      {LEVELS.map((l) => (
        <div key={l.id} className="rounded-2xl bg-white p-6 flex flex-col">
          <p className="font-serif text-brass text-2xl">{l.n}</p>
          <p className="font-serif text-2xl mt-1">{l.title}</p>
          <p className="text-ink/75 mt-2">{l.lead}</p>
          {!compact && <p className="text-sm text-ink/55 mt-2 italic">{l.example}</p>}
          <Link href={l.href} className="mt-auto pt-5 text-sm font-medium text-forest underline underline-offset-4">{l.cta} →</Link>
        </div>
      ))}
    </div>
  );
}

/* ---------- Déroulement d'un projet ---------- */
export const STEPS = [
  ["Échange sur le projet", "Vos besoins, vos plans, vos photos, votre budget et vos délais."],
  ["Proposition chiffrée", "Un devis détaillé pièce par pièce, livraison comprise."],
  ["Validation des dimensions et finitions", "Plans, échantillons de tissus et de matériaux validés avec vous."],
  ["Fabrication", "Dans un atelier sélectionné pour votre projet, suivie par CoMiz."],
  ["Contrôle qualité", "Vérification des pièces avant expédition."],
  ["Expédition et livraison", "Transport, douane et livraison jusqu'à votre adresse."],
] as const;

export function ProcessSteps() {
  return (
    <ol className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {STEPS.map(([t, d], i) => (
        <li key={t} className="rounded-2xl bg-white p-5 flex gap-4">
          <span className="font-serif text-3xl text-brass leading-none">{i + 1}</span>
          <div>
            <p className="font-medium">{t}</p>
            <p className="text-sm text-ink/65 mt-1">{d}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/* ---------- Avis clients / validation ----------
 * Production : avis réels approuvés s'il y en a ; sinon, explication de la validation.
 * Prévisualisation : exemples fictifs clairement marqués.
 */
export function TrustSection() {
  const showExamples = IS_PREVIEW && publicReviews.length === 0;
  return (
    <section className="mx-auto max-w-7xl px-5 pt-20">
      {publicReviews.length > 0 ? (
        <>
          <p className="eyebrow text-forest">Avis clients</p>
          <h2 className="font-serif text-4xl mt-2">Ils ont aménagé avec CoMiz</h2>
          <div className="mt-8 grid md:grid-cols-2 gap-4">
            {publicReviews.map((r) => (
              <figure key={r.quote} className="rounded-2xl bg-white p-6">
                <blockquote className="font-serif text-xl leading-snug">« {r.quote} »</blockquote>
                <figcaption className="text-sm text-ink/60 mt-3">{r.author}{r.context ? ` · ${r.context}` : ""}</figcaption>
              </figure>
            ))}
          </div>
        </>
      ) : (
        <>
          <p className="eyebrow text-forest">Avant fabrication</p>
          <h2 className="font-serif text-4xl mt-2">Rien n&apos;est fabriqué sans votre validation</h2>
          <div className="mt-8 grid md:grid-cols-3 gap-4">
            {[
              ["Échantillons", "Tissus, cuirs, bois et pierres : vous validez les matières, sur échantillon ou photos détaillées."],
              ["Plans", "Dimensions et détails de fabrication validés sur plan avant le lancement en atelier."],
              ["Contrôle qualité", "Les pièces sont vérifiées avant expédition, photos à l'appui."],
            ].map(([t, d]) => (
              <div key={t} className="rounded-2xl bg-white p-6">
                <p className="font-serif text-2xl">{t}</p>
                <p className="text-sm text-ink/65 mt-2">{d}</p>
              </div>
            ))}
          </div>
          {showExamples && (
            <div className="mt-6 rounded-2xl border-2 border-dashed border-brass/60 p-5">
              <p className="text-xs font-medium text-brass uppercase tracking-wider">Aperçu interne · invisible sur le site public</p>
              <div className="mt-3 grid md:grid-cols-2 gap-4">
                {internalExampleReviews.map((r) => (
                  <figure key={r.quote} className="rounded-xl bg-white p-5">
                    <blockquote className="font-serif text-lg leading-snug">« {r.quote} »</blockquote>
                    <figcaption className="text-xs text-brass mt-2 font-medium">{r.label}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}

/* ---------- Médias de Chine : s'affichent dès qu'un vrai contenu est ajouté ---------- */
export function ChinaMediaSection() {
  if (chinaMedia.length === 0) return null;
  return (
    <section className="mt-16">
      <p className="eyebrow text-forest">Sur le terrain</p>
      <h2 className="font-serif text-4xl mt-2">Nos ateliers et nos contrôles, en images</h2>
      {CHINA_THEMES.map((t) => {
        const items = chinaMedia.filter((m) => m.theme === t.id);
        if (items.length === 0) return null;
        return (
          <div key={t.id} className="mt-8">
            <p className="font-serif text-2xl">{t.label}</p>
            <div className="mt-3 grid grid-cols-2 md:grid-cols-3 gap-3">
              {items.map((m) => (
                <figure key={m.src} className="rounded-2xl overflow-hidden bg-sand">
                  {m.type === "video" ? (
                    <video src={m.src} poster={m.poster} controls playsInline preload="none" className="w-full aspect-video object-cover" />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={m.src} alt={m.caption} loading="lazy" className="w-full aspect-[4/3] object-cover" />
                  )}
                  <figcaption className="p-3 text-sm text-ink/70">{m.caption}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        );
      })}
    </section>
  );
}

/* ---------- Bandeau de contact final ---------- */
export function ContactBand({ title = "Parlons de votre intérieur", text }: { title?: string; text?: string }) {
  return (
    <section className="mx-auto max-w-7xl px-5 pt-20">
      <div className="rounded-3xl bg-forest text-cream p-8 md:p-12 grid md:grid-cols-[1.3fr_1fr] gap-8 items-center">
        <div>
          <h2 className="font-serif text-4xl">{title}</h2>
          <p className="mt-3 text-cream/75 leading-relaxed">
            {text ?? "Un meuble, une pièce ou un logement complet : décrivez votre projet, nous revenons vers vous avec une proposition. Sans engagement."}
          </p>
        </div>
        <div className="flex flex-col gap-3">
          <Link href="/projet" className="btn-primary !bg-cream !text-forest hover:!bg-sage">Créer mon projet</Link>
          <a href="https://wa.me/33756858035?text=Bonjour%20CoMiz%2C%20j%27aimerais%20parler%20de%20mon%20projet." target="_blank" rel="noreferrer" className="btn-ghost text-cream">
            Échanger sur WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
