import Link from "next/link";
import { categories, coverOf, getProduct } from "@/data/catalog";
import { compositions } from "@/data/compositions";
import { Hero, type HeroVariant } from "@/components/Hero";
import { ProductVisual } from "@/components/ProductVisual";
import { ContactBand, OfferLevels, TrustSection } from "@/components/Sections";

/** Fond de l'accueil. Pour revenir à l'ancienne version : "vert" (autres options : "degrade", "photo") */
const HERO_VARIANT: HeroVariant = "creme";

const ROOMS = [
  { title: "Salon", compo: "riviera", text: "Canapé, table basse, fauteuils et tapis assortis." },
  { title: "Salle à manger", compo: "travertin", text: "Table et chaises à la bonne taille pour votre espace." },
  { title: "Chambre", compo: "nuage", text: "Lit, chevets et tapis dans une même harmonie." },
];

const ACCOMPAGNEMENT = [
  ["Sélection des ateliers", "Nous choisissons l'atelier adapté à chaque pièce, parmi les fabricants que nous qualifions sur place en Chine."],
  ["Validation des finitions", "Tissus, bois, pierres et coloris validés avec vous avant fabrication."],
  ["Suivi de fabrication", "Un seul interlocuteur qui suit la production et vous tient informé."],
  ["Contrôle avant expédition", "Les pièces sont vérifiées avant leur départ, puis livrées jusqu'à chez vous."],
];

export default function Home() {
  return (
    <>
      <Hero variant={HERO_VARIANT} />

      {/* TROIS FAÇONS D'ACHETER */}
      <section className="mx-auto max-w-7xl px-5 pt-16">
        <p className="eyebrow text-forest">Trois façons de choisir</p>
        <h2 className="font-serif text-4xl mt-2">Du catalogue au sur-mesure</h2>
        <div className="mt-8">
          <OfferLevels />
        </div>
        <div className="mt-6 grid grid-cols-3 md:grid-cols-9 gap-3">
          {categories.map((c) => (
            <Link key={c.slug} href={`/collection/${c.slug}`} className="rounded-2xl bg-white p-2">
              <div className="relative aspect-square rounded-xl overflow-hidden">
                <ProductVisual p={coverOf(c.slug)} size="thumb" />
              </div>
              <p className="text-sm font-medium text-center mt-2 mb-1 leading-tight">{c.label}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* PROJETS D'AMÉNAGEMENT */}
      <section className="mx-auto max-w-7xl px-5 pt-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-forest">Projets d&apos;aménagement</p>
            <h2 className="font-serif text-4xl mt-2">Une pièce ou un logement complet</h2>
            <p className="text-ink/70 mt-2 max-w-2xl">
              Nous composons un ensemble cohérent, à vos dimensions et dans vos couleurs, puis nous gérons la fabrication et la livraison de toutes les pièces.
            </p>
          </div>
          <Link href="/projet?type=logement" className="btn-ghost text-forest">Meubler un logement complet</Link>
        </div>
        <div className="mt-8 grid md:grid-cols-3 gap-4">
          {ROOMS.map((r) => {
            const compo = compositions.find((c) => c.id === r.compo)!;
            return (
              <Link key={r.title} href="/projet?type=piece" className="group rounded-2xl bg-white p-3">
                <div className="grid grid-cols-2 gap-1.5">
                  {compo.items.slice(0, 2).map((i) => (
                    <div key={i.slug} className="relative aspect-[4/3] rounded-lg overflow-hidden">
                      <ProductVisual p={getProduct(i.slug)!} size="thumb" />
                    </div>
                  ))}
                </div>
                <div className="px-2 pt-3 pb-1">
                  <p className="font-serif text-2xl">{r.title}</p>
                  <p className="text-sm text-ink/65">{r.text}</p>
                  <p className="text-sm text-forest mt-2 group-hover:underline">Aménager cette pièce →</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ACCOMPAGNEMENT */}
      <section className="mx-auto max-w-7xl px-5 pt-20">
        <div className="rounded-3xl bg-white p-7 md:p-12">
          <p className="eyebrow text-forest">L&apos;accompagnement CoMiz</p>
          <h2 className="font-serif text-4xl mt-2">De la conception à la livraison</h2>
          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {ACCOMPAGNEMENT.map(([t, d], i) => (
              <div key={t}>
                <p className="font-serif text-brass text-2xl">0{i + 1}</p>
                <p className="font-serif text-xl mt-1">{t}</p>
                <p className="text-sm text-ink/65 mt-1.5 leading-relaxed">{d}</p>
              </div>
            ))}
          </div>
          <Link href="/comment-ca-marche" className="mt-8 inline-block text-sm font-medium text-forest underline underline-offset-4">Comment ça marche →</Link>
        </div>
      </section>

      {/* SIMULATION IA */}
      <section className="mx-auto max-w-7xl px-5 pt-16">
        <div className="rounded-3xl bg-sage p-7 md:p-10 grid md:grid-cols-[1.4fr_1fr] gap-6 items-center">
          <div>
            <p className="eyebrow text-forest">✦ Simulation d&apos;aménagement</p>
            <h2 className="font-serif text-4xl mt-2">Projetez nos meubles dans votre pièce</h2>
            <p className="text-ink/70 mt-3">
              Prenez votre pièce en photo : notre IA propose une mise en situation à l&apos;échelle. Une base pour en parler ensemble, les détails sont confirmés au devis.
            </p>
          </div>
          <div className="md:text-right">
            <Link href="/mon-salon" className="btn-primary">✦ Simuler dans ma pièce</Link>
          </div>
        </div>
      </section>

      <TrustSection />
      <ContactBand />
    </>
  );
}
