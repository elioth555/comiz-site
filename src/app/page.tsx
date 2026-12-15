import Link from "next/link";
import { categories, coverOf, featuredSlugs, getProduct, productsIn, whatsappLink } from "@/data/catalog";
import { ProductCard } from "@/components/ProductCard";
import { ProductVisual } from "@/components/ProductVisual";
import { founders, realisations } from "@/data/about";

const SERVICE = [
  ["01", "On sélectionne", "Les meilleurs ateliers de mobilier en Chine, que nous connaissons et visitons."],
  ["02", "On fabrique sur mesure", "Dimensions, tissus, finitions : chaque pièce est faite pour votre intérieur."],
  ["03", "On contrôle", "Suivi de production et contrôle qualité avant le départ de l'usine."],
  ["04", "On livre", "Transport, douane et livraison jusqu'à chez vous, en Europe et en Israël."],
];

export default function Home() {
  const featured = featuredSlugs.slice(0, 4).map(getProduct).filter((p) => p !== undefined);
  const hero = getProduct("cmz-012")!;
  const heroSmall = getProduct("cmz-040")!;
  return (
    <>
      {/* HERO */}
      <section className="bg-forest text-cream overflow-hidden">
        <div className="mx-auto max-w-7xl px-5 pt-12 pb-16 md:py-24 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <p className="eyebrow text-brass">Mobilier haut de gamme · fabriqué en Chine · sur mesure</p>
            <h1 className="font-serif text-5xl md:text-7xl leading-[1.02] mt-4">
              Achetez votre mobilier en Chine. <em className="text-sage">On s&apos;occupe de tout.</em>
            </h1>
            <p className="mt-6 text-cream/80 max-w-lg leading-relaxed">
              Le niveau de finition des grandes marques, au prix de l&apos;atelier. Nous choisissons l&apos;usine, suivons la fabrication,
              contrôlons la qualité et livrons chez vous. Vous n&apos;avez qu&apos;un seul interlocuteur.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/collection" className="btn-primary !bg-cream !text-forest hover:!bg-sage">Voir la collection</Link>
              <Link href="/mon-salon" className="btn-ghost text-cream">✦ Essayer chez moi</Link>
            </div>
          </div>
          <div className="relative">
            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden">
              <ProductVisual p={hero} size="large" eager />
            </div>
            <div className="absolute -bottom-6 -left-4 md:-left-10 w-36 md:w-48 aspect-square rounded-2xl shadow-xl overflow-hidden">
              <ProductVisual p={heroSmall} size="thumb" eager />
            </div>
          </div>
        </div>
      </section>

      {/* CE QUE NOUS FAISONS */}
      <section className="mx-auto max-w-7xl px-5 pt-16">
        <p className="eyebrow text-forest">Notre service</p>
        <h2 className="font-serif text-4xl mt-2">De l&apos;usine à votre salon, sans intermédiaire</h2>
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-3">
          {SERVICE.map(([n, t, d]) => (
            <div key={n} className="rounded-2xl bg-white p-5">
              <p className="font-serif text-brass text-2xl">{n}</p>
              <p className="font-serif text-xl mt-1 leading-tight">{t}</p>
              <p className="text-sm text-ink/65 mt-1.5 leading-relaxed">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* STUDIO IA */}
      <section className="mx-auto max-w-7xl px-5 pt-16">
        <div className="rounded-3xl bg-sage p-7 md:p-10 grid md:grid-cols-[1.4fr_1fr] gap-6 items-center">
          <div>
            <p className="eyebrow text-forest">✦ Essayez avant d&apos;acheter</p>
            <h2 className="font-serif text-4xl mt-2">Photographiez votre pièce, voyez nos meubles dedans.</h2>
            <p className="text-ink/70 mt-3">Notre IA mesure l&apos;espace, lit les couleurs et installe les meubles à la bonne échelle, en quelques secondes.</p>
          </div>
          <div className="md:text-right">
            <Link href="/mon-salon" className="btn-primary">✦ Essayer avec une photo</Link>
          </div>
        </div>
      </section>

      {/* COLLECTION */}
      <section className="mx-auto max-w-7xl px-5 pt-16">
        <div className="flex items-end justify-between">
          <div>
            <p className="eyebrow text-forest">Collection 2026 / 2027</p>
            <h2 className="font-serif text-4xl mt-2">Choisissez, ajustez, on fabrique</h2>
          </div>
          <Link href="/collection" className="hidden sm:inline text-sm underline underline-offset-4">Tout voir</Link>
        </div>
        <div className="mt-8 grid grid-cols-3 md:grid-cols-9 gap-3">
          {categories.map((c) => (
            <Link key={c.slug} href={`/collection/${c.slug}`} className="rounded-2xl bg-white p-2">
              <div className="relative aspect-square rounded-xl overflow-hidden">
                <ProductVisual p={coverOf(c.slug)} size="thumb" />
              </div>
              <p className="text-sm font-medium text-center mt-2 mb-1 leading-tight">{c.label}</p>
            </Link>
          ))}
        </div>
        <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8">
          {featured.map((p) => <ProductCard key={p.slug} p={p} />)}
        </div>
      </section>

      {/* CONFIANCE */}
      <section className="mx-auto max-w-7xl px-5 pt-20">
        <p className="eyebrow text-forest">Ils nous ont fait confiance</p>
        <h2 className="font-serif text-4xl mt-2">Des appartements déjà meublés par CoMiz</h2>
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-3">
          {realisations.slice(0, 4).map((r) => (
            <figure key={r.src} className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-sand">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={r.src} alt={r.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
              <figcaption className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/60 to-transparent text-cream font-serif text-lg">{r.title}</figcaption>
            </figure>
          ))}
        </div>

        <div className="mt-10 rounded-3xl bg-forest text-cream p-7 md:p-12 grid md:grid-cols-[1.3fr_1fr] gap-8 items-center">
          <div>
            <p className="eyebrow text-brass">Qui sommes-nous</p>
            <h2 className="font-serif text-4xl mt-2">Deux fondateurs, joignables à chaque étape.</h2>
            <p className="mt-4 text-cream/75 leading-relaxed">
              Elioth Mizrahi et Joseph Cohen suivent personnellement chaque projet, du premier message à la livraison.
              Bureau à Dubaï, projets en France, en Espagne, en Israël et dans toute l&apos;Europe. Devis gratuit, pièce par pièce.
            </p>
            <div className="mt-6 flex flex-wrap gap-4">
              {founders.map((f) => (
                <div key={f.name} className="flex items-center gap-2">
                  <span className="h-10 w-10 rounded-full bg-cream text-forest grid place-items-center font-serif">{f.initials}</span>
                  <span className="text-sm leading-tight">{f.name}<br /><span className="text-cream/60 text-xs">{f.role}</span></span>
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <a href={whatsappLink("Bonjour CoMiz, j'aimerais parler de mon projet.")} target="_blank" rel="noreferrer" className="btn-primary !bg-cream !text-forest">
              Demander un devis sur WhatsApp
            </a>
            <Link href="/a-propos" className="btn-ghost text-cream">En savoir plus sur nous</Link>
          </div>
        </div>
      </section>
    </>
  );
}
