import Link from "next/link";
import type { Product } from "@/data/types";
import { displayName } from "@/data/catalog";
import { ProductVisual } from "./ProductVisual";

export function ProductCard({ p }: { p: Product }) {
  return (
    <Link href={`/produit/${p.slug}`} className="group block">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-white transition duration-500 group-hover:shadow-lg">
        <ProductVisual p={p} />
      </div>
      <div className="mt-3">
        <p className="font-serif text-lg leading-tight">{displayName(p)}</p>
        <p className="text-xs text-ink/60 mt-0.5 line-clamp-1">{p.description}</p>
        <p className="text-[11px] text-forest mt-1">Sur devis · personnalisable</p>
      </div>
    </Link>
  );
}
