import Link from "next/link";
import { categories, featuredSlugs, getProduct, productsIn, whatsappLink } from "@/data/catalog";
import { ProductCard } from "@/components/ProductCard";
import { ProductVisual } from "@/components/ProductVisual";
import { founders, realisations } from "@/data/about";

export default function Home() {
  const featured = featuredSlugs.slice(0, 4).map(getProduct).filter((p) => p !== undefined);
  const hero = getProduct("cmz-022")!;
  const heroSmall = getProduct("cmz-037")!;
  return (
    <>
      {/* HERO */}
      <section className="bg-forest text-cream overflow-hidden">
        <div className="mx-auto max-w-7xl px-5 pt-14 pb-16 md:py-24 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <p className="eyebrow text-brass">Mobilier haut de gamme · sur mesure</p>
            <h1 className="font-serif text-5xl md:text-7xl leading-[1.02] mt-4">
              Le mobilier des grandes maisons, <em className="text-sage">sans leurs marges.</em>
            </h1>
            <p className="mt-6 text-cream/75 max-w-lg leading-relaxed">
              Canapés, fauteuils, tables et chaises fabriqués à vos dimensions dans nos ateliers partenaires.
              Et avant de commander, voyez-les directement chez vous grâce à notre IA.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/mon-salon" className="btn-primary !bg-cream !text-forest hover:!bg-sage">✦ Essayer dans ma pièce</Link>
              <Link href="/collection" className="btn-ghost text-cream">Voir la collection</Link>
            </div>
          </div>
          <div className="relative">
            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden">
              <ProductVisual p={hero} size="large" eager />
            </div>
            <div className="absolute -bottom-6 -left-4 md:-left-10 w-40 md:w-52 aspect-square rounded-2xl shadow-xl overflow-hidden">
              <ProductVisual p={heroSmall} size="thumb" eager />
            </div>
          </div>
        </div>
      </section>

      {/* STUDIO IA */}
      <section className="mx-auto max-w-7xl px-5 pt-16">
        <div className="rounded-3xl bg-white p-7 md:p-12">
          <p className="eyebrow text-forest">✦ Studio IA</p>
          <h2 className="font-serif text-4xl mt-2">Voyez le résultat chez vous, avant d&apos;acheter</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {[
              ["01", "Photographiez votre pièce", "Directement depuis votre téléphone."],
              ["02", "Choisissez ou laissez l'IA composer", "Elle mesure l'espace, lit les couleurs et propose un ensemble assorti."],
              ["03", "Découvrez l'ambiance", "Les meubles installés à la bonne échelle. Un message et on s'occupe du reste."],
            ].map(([n, t, d]) => (
              <div key={n}>
                <p className="font-serif text-brass text-3xl">{n}</p>
                <p className="font-serif text-2xl mt-1">{t}</p>
                <p className="text-sm text-ink/65 mt-1 leading-relaxed">{d}</p>
              </div>
            ))}
          </div>
          <Link href="/mon-salon" className="btn-primary mt-8">✦ Essayer avec une photo</Link>
        </div>
      </section>

      {/* COLLECTION */}
      <section className="mx-auto max-w-7xl px-5 pt-20">
        <div className="flex items-end justify-between">
          <div>
            <p className="eyebrow text-forest">La collection</p>
            <h2 className="font-serif text-4xl mt-2">Choisissez, ajustez, on fabrique</h2>
          </div>
          <Link href="/collection" className="hidden sm:inline text-sm underline underline-offset-4">Tout voir</Link>
        </div>
        <div className="mt-8 grid grid-cols-3 md:grid-cols-9 gap-3">
          {categories.map((c) => (
            <Link key={c.slug} href={`/collection/${c.slug}`} className="group rounded-2xl bg-white p-2">
              <div className="relative aspect-square rounded-xl overflow-hidden">
                <ProductVisual p={productsIn(c.slug)[0]} size="thumb" />
              </div>
              <p className="text-sm font-medium text-center mt-2 mb-1 leading-tight">{c.label}</p>
            </Link>
          ))}
        </div>
        <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8">
          {featured.map((p) => <ProductCard key={p.slug} p={p} />)}
        </div>
      </section>

      {/* POURQUOI + SUR MESURE */}
      <section className="mx-auto max-w-7xl px-5 pt-20 grid md:grid-cols-2 gap-10">
        <div>
          <p className="eyebrow text-forest">Pourquoi CoMiz</p>
          <h2 className="font-serif text-4xl mt-2">Vous payez la fabrication. Pas les intermédiaires.</h2>
          <ul className="mt-6 space-y-4 text-ink/75">
            <li><b className="text-ink">Prix d&apos;atelier.</b> Pas de marque, d&apos;importateur ni de showroom entre vous et la fabrication.</li>
            <li><b className="text-ink">Sur mesure de A à Z.</b> Dimensions, tissus, matériaux, finitions : vous l&apos;imaginez, nous le faisons fabriquer.</li>
            <li><b className="text-ink">Un seul interlocuteur.</b> Du devis à la livraison : suivi de fabrication, contrôle qualité, transport et douane.</li>
          </ul>
        </div>
        <div className="rounded-3xl bg-sage p-7 md:p-10">
          <p className="eyebrow text-forest">Comment ça marche</p>
          <ol className="mt-4 space-y-4">
            {[
              ["Brief", "Vos références, plans, quantités, budget et délais."],
              ["Devis", "Détaillé pièce par pièce, échantillons validés."],
              ["Fabrication", "Suivie avec plans techniques, contrôlée avant départ."],
              ["Livraison", "En France, en Espagne, en Israël et partout en Europe."],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-4">
                <span className="font-serif text-2xl text-forest w-6">{i + 1}</span>
                <div><p className="font-medium">{t}</p><p className="text-sm text-ink/65">{d}</p></div>
              </li>
            ))}
          </ol>
          <p className="text-sm text-ink/65 mt-5">Particuliers, architectes, architectes d&apos;intérieur et promoteurs.</p>
        </div>
      </section>

      {/* QUI SOMMES-NOUS */}
      <section id="a-propos" className="mx-auto max-w-7xl px-5 pt-20 scroll-mt-20">
        <div className="flex items-end justify-between">
          <div>
            <p className="eyebrow text-forest">Nos réalisations</p>
            <h2 className="font-serif text-4xl mt-2">Des pièces qui font la pièce.</h2>
          </div>
          <Link href="/a-propos" className="hidden sm:inline text-sm underline underline-offset-4">Voir plus</Link>
        </div>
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
            <h2 className="font-serif text-4xl mt-2">Deux interlocuteurs, du premier échange à la livraison.</h2>
            <p className="mt-4 text-cream/75 leading-relaxed">
              CoMiz a été fondée par Elioth Mizrahi et Joseph Cohen, qui suivent personnellement chaque projet.
              Avec notre réseau d&apos;ateliers et de partenaires logistiques, nous avons déjà importé et meublé plusieurs
              appartements en France, et nous livrons en Espagne, en Israël et dans toute l&apos;Europe depuis notre bureau de Dubaï.
            </p>
            <div className="mt-6 flex gap-3">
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
              Parler de mon projet sur WhatsApp
            </a>
            <Link href="/a-propos" className="btn-ghost text-cream">En savoir plus sur nous</Link>
          </div>
        </div>
      </section>
    </>
  );
}
