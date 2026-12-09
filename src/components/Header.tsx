"use client";

import Link from "next/link";
import { useState } from "react";
import { categories } from "@/data/catalog";

export function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 bg-cream/90 backdrop-blur border-b border-forest/10">
      <div className="mx-auto max-w-7xl px-5 h-[72px] flex items-center justify-between">
        <Link href="/" className="flex items-center" onClick={() => setOpen(false)} aria-label="CoMiz Furniture Supply">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="CoMiz Furniture Supply" className="h-12 md:h-14 w-auto py-1" />
        </Link>
        <nav className="hidden md:flex items-center gap-7 text-sm">
          <Link href="/collection" className="hover:text-forest">Collection</Link>
          <Link href="/collection/canapes" className="hover:text-forest">Canapés</Link>
          <Link href="/collection/fauteuils" className="hover:text-forest">Fauteuils</Link>
          <Link href="/a-propos" className="hover:text-forest">À propos</Link>
          <Link href="/mon-salon" className="btn-primary !py-2 !px-4 !text-sm">✦ Essayer chez moi</Link>
        </nav>
        <button
          className="md:hidden p-2 -mr-2"
          aria-label="Menu"
          onClick={() => setOpen((o) => !o)}
        >
          <span className="block w-6 h-px bg-ink mb-1.5" />
          <span className="block w-6 h-px bg-ink mb-1.5" />
          <span className="block w-4 h-px bg-ink" />
        </button>
      </div>
      {open && (
        <div className="md:hidden border-t border-forest/10 bg-cream px-5 pb-6 pt-3">
          <Link href="/mon-salon" onClick={() => setOpen(false)} className="btn-primary w-full mb-4">
            ✦ Essayer dans mon salon
          </Link>
          <ul className="grid grid-cols-2 gap-y-3 text-[15px]">
            <li><Link href="/collection" onClick={() => setOpen(false)}>Toute la collection</Link></li>
            <li><Link href="/a-propos" onClick={() => setOpen(false)}>À propos</Link></li>
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/collection/${c.slug}`} onClick={() => setOpen(false)}>{c.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
