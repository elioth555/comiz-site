import Link from "next/link";
import { categories } from "@/data/catalog";

export function CategoryNav({ active }: { active?: string }) {
  return (
    <div className="mt-6 -mx-5 px-5 overflow-x-auto">
      <div className="flex gap-2 w-max">
        <Link href="/collection" className={`rounded-full px-4 py-2 text-sm border ${!active ? "bg-forest text-cream border-forest" : "border-forest/20"}`}>Tout</Link>
        {categories.map((c) => (
          <Link key={c.slug} href={`/collection/${c.slug}`} className={`rounded-full px-4 py-2 text-sm border whitespace-nowrap ${active === c.slug ? "bg-forest text-cream border-forest" : "border-forest/20"}`}>
            {c.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
