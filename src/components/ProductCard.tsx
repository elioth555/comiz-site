import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/data/types";
import { displayName } from "@/data/catalog";

export function ProductCard({ p }: { p: Product }) {
  return (
    <Link href={`/produit/${p.slug}`} className="group block">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-white">
        <Image
          src={p.image}
          alt={displayName(p)}
          fill
          sizes="(max-width: 768px) 50vw, 25vw"
          className="object-contain p-3 transition duration-500 group-hover:scale-[1.04]"
        />
        {p.model && (
          <span className="absolute top-2 left-2 rounded-full bg-forest text-cream text-[10px] tracking-wider px-2 py-0.5">
            3D
          </span>
        )}
      </div>
      <div className="mt-3 flex items-start justify-between gap-2">
        <div>
          <p className="font-serif text-lg leading-tight">{displayName(p)}</p>
          <p className="text-xs text-ink/60 mt-0.5 line-clamp-1">{p.description}</p>
        </div>
        <span className="text-[11px] text-ink/40 whitespace-nowrap mt-1">{p.ref}</span>
      </div>
    </Link>
  );
}
