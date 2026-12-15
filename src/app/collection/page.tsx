import Link from "next/link";
import { categories, productsIn } from "@/data/catalog";
import { ProductCard } from "@/components/ProductCard";
import { CategoryNav } from "@/components/CategoryNav";

export const metadata = { title: "Collection — CoMiz Furniture Supply" };

export default function CollectionPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-12">
      <p className="eyebrow text-forest">Collection 2026 / 2027 · sur mesure</p>
      <h1 className="font-serif text-5xl mt-2">Toute la collection</h1>
      <CategoryNav />
      {categories.map((c) => (
        <section key={c.slug} className="mt-14">
          <div className="flex items-end justify-between border-b border-forest/15 pb-3">
            <h2 className="font-serif text-3xl">{c.label}</h2>
            <Link href={`/collection/${c.slug}`} className="text-sm underline underline-offset-4">
              Voir les {productsIn(c.slug).length}
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8">
            {productsIn(c.slug).slice(0, 4).map((p) => <ProductCard key={p.slug} p={p} />)}
          </div>
        </section>
      ))}
    </div>
  );
}

