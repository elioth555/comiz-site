import Link from "next/link";
import { notFound } from "next/navigation";
import { displayName, getCategory, getProduct, products, productsIn } from "@/data/catalog";
import { ProductConfigurator } from "@/components/ProductConfigurator";
import { ProductCard } from "@/components/ProductCard";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) return { title: "CoMiz Furniture Supply" };
  const description = `${p.description}. Modèle personnalisable, sur devis : dimensions, finitions et livraison étudiées avec vous.`;
  return {
    title: `${displayName(p)} — CoMiz Furniture Supply`,
    description,
    openGraph: { title: displayName(p), description, images: [p.image] },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) notFound();
  const c = getCategory(p.category)!;
  const similar = productsIn(p.category).filter((x) => x.slug !== p.slug).slice(0, 4);
  // Données structurées sans prix ni offre (catalogue sur devis)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: displayName(p),
    sku: p.ref,
    image: [`https://www.comizglobal.com${p.image}`],
    description: `${p.description}. Sur devis.`,
    category: c.label,
    brand: { "@type": "Brand", name: "CoMiz" },
  };
  return (
    <div className="mx-auto max-w-7xl px-5 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="text-xs text-ink/50 mb-6">
        <Link href="/collection">Collection</Link> / <Link href={`/collection/${c.slug}`}>{c.label}</Link> / <span className="text-ink/80">{displayName(p)}</span>
      </nav>
      <ProductConfigurator p={p} title={displayName(p)} />
      <section className="mt-20">
        <h2 className="font-serif text-3xl">Dans la même famille</h2>
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8">
          {similar.map((x) => <ProductCard key={x.slug} p={x} />)}
        </div>
      </section>
    </div>
  );
}
