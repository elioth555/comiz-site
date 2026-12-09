import { notFound } from "next/navigation";
import { categories, getCategory, productsIn } from "@/data/catalog";
import { ProductCard } from "@/components/ProductCard";
import { CategoryNav } from "@/components/CategoryNav";

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const c = getCategory(category);
  return { title: c ? `${c.label} — CoMiz Furniture Supply` : "CoMiz Furniture Supply" };
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const c = getCategory(category);
  if (!c) notFound();
  const items = productsIn(c.slug);
  return (
    <div className="mx-auto max-w-7xl px-5 py-12">
      <p className="eyebrow text-forest">Sur mesure · {items.length} modèles</p>
      <h1 className="font-serif text-5xl mt-2">{c.label}</h1>
      <p className="text-ink/60 mt-2">{c.tagline}</p>
      <CategoryNav active={c.slug} />
      <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-10">
        {items.map((p) => <ProductCard key={p.slug} p={p} />)}
      </div>
    </div>
  );
}
