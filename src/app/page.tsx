import Image from "next/image";
import Link from "next/link";
import { categories, featuredSlugs, getProduct, productsIn, whatsappLink } from "@/data/catalog";
import { ProductCard } from "@/components/ProductCard";

export default function Home() {
  const featured = featuredSlugs.map(getProduct).filter((p) => p !== undefined);
  return (
    <>
      {/* HERO */}
      <section className="bg-forest text-cream overflow-hidden">
        <div className="mx-auto max-w-7xl px-5 pt-14 pb-16 md:py-24 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <p className="eyebrow text-brass">Beyond the catalogue</p>
            <h1 className="font-serif text-5xl md:text-7xl leading-[1.02] mt-4">
              Votre salon.<br />Nos meubles.<br /><em className="text-sage">Avant même d&apos;acheter.</em>
            </h1>
            <p className="mt-6 text-cream/75 max-w-lg leading-relaxed">
              Prenez votre pièce en photo : notre IA y installe le canapé, la table ou le fauteuil de votre choix,
              aux dimensions que vous voulez. Puis on le fabrique sur mesure pour vous.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/mon-salon" className="btn-primary !bg-cream !text-forest hover:!bg-sage">
                ✦ Essayer dans mon salon
              </Link>
              <Link href="/collection" className="btn-ghost text-cream">Voir la collection</Link>
            </div>
          </div>
          <div className="relative">
            <div className="relative aspect-[4/3] rounded-2xl bg-cream overflow-hidden">
              <Image src="/products/022.jpg" alt="Canapé courbe bouclette" fill priority className="object-contain p-6" sizes="(max-width:768px) 100vw, 50vw" />
            </div>
            <div className="absolute -bottom-6 -left-4 md:-left-10 w-40 md:w-52 aspect-square rounded-2xl bg-white shadow-xl overflow-hidden">
              <Image src="/products/037.jpg" alt="Fauteuil sculptural" fill className="object-contain p-3" sizes="200px" />
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="mx-auto max-w-7xl px-5 py-16 md:py-20">
        <p className="eyebrow text-forest">Comment ça marche</p>
        <h2 className="font-serif text-4xl mt-2">Trois étapes, trente secondes</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            ["01", "Photographiez votre pièce", "Directement depuis votre téléphone, ou importez une photo existante."],
            ["02", "Choisissez vos meubles", "Dans la collection, avec les dimensions qui vous conviennent. Ou laissez l'IA composer pour vous."],
            ["03", "Visualisez l'ambiance", "L'IA intègre les meubles dans votre intérieur. Une compo vous plaît ? Un message, on s'occupe du reste."],
          ].map(([n, t, d]) => (
            <div key={n} className="rounded-2xl bg-white p-7">
              <p className="font-serif text-brass text-3xl">{n}</p>
              <p className="font-serif text-2xl mt-3">{t}</p>
              <p className="text-sm text-ink/65 mt-2 leading-relaxed">{d}</p>
            </div>
          ))}
        </div>
        <Link href="/mon-salon" className="btn-primary mt-8">✦ Commencer avec une photo</Link>
      </section>

      {/* CATEGORIES */}
      <section className="mx-auto max-w-7xl px-5">
        <div className="flex items-end justify-between">
          <div>
            <p className="eyebrow text-forest">La collection</p>
            <h2 className="font-serif text-4xl mt-2">163 modèles, tous personnalisables</h2>
          </div>
          <Link href="/collection" className="hidden sm:inline text-sm underline underline-offset-4">Tout voir</Link>
        </div>
        <div className="mt-8 grid grid-cols-2 md:grid-cols-3 gap-4">
          {categories.map((c) => {
            const cover = productsIn(c.slug)[0];
            return (
              <Link key={c.slug} href={`/collection/${c.slug}`} className="group rounded-2xl bg-white overflow-hidden">
                <div className="relative aspect-[16/10] bg-white">
                  <Image src={cover.image} alt={c.label} fill className="object-contain p-4 group-hover:scale-105 transition duration-500" sizes="(max-width:768px) 50vw, 33vw" />
                </div>
                <div className="px-4 pb-4 pt-1 flex items-baseline justify-between">
                  <div>
                    <p className="font-serif text-xl">{c.label}</p>
                    <p className="text-xs text-ink/55 hidden sm:block">{c.tagline}</p>
                  </div>
                  <span className="text-xs text-ink/40">{productsIn(c.slug).length}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* FEATURED */}
      <section className="mx-auto max-w-7xl px-5 pt-20">
        <p className="eyebrow text-forest">Sélection</p>
        <h2 className="font-serif text-4xl mt-2">Les pièces signatures</h2>
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8">
          {featured.map((p) => <ProductCard key={p.slug} p={p} />)}
        </div>
      </section>

      {/* SUR MESURE */}
      <section className="mx-auto max-w-7xl px-5 pt-20">
        <div className="rounded-3xl bg-sage p-8 md:p-14 grid md:grid-cols-2 gap-8 items-center">
          <div>
            <p className="eyebrow text-forest">Sur mesure</p>
            <h2 className="font-serif text-4xl mt-2">Longueur, profondeur, tissu : c&apos;est vous qui décidez</h2>
            <p className="mt-4 text-ink/70 leading-relaxed">
              Chaque modèle peut être fabriqué à vos dimensions et dans la finition de votre choix.
              Architectes, décorateurs, promoteurs : nous meublons aussi vos projets complets, de l&apos;usine à la livraison.
            </p>
          </div>
          <div className="flex flex-col gap-3 md:items-end">
            <Link href="/mon-salon" className="btn-primary">✦ Essayer dans mon salon</Link>
            <a href={whatsappLink("Bonjour CoMiz, j'ai un projet d'aménagement et j'aimerais en parler.")} target="_blank" rel="noreferrer" className="btn-ghost text-forest">
              Parler d&apos;un projet
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
