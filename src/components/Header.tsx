"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { NAV } from "@/data/nav";

export function Header() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const links = NAV.filter((l) => l.href !== "/projet");
  return (
    <header className="sticky top-0 z-40 bg-cream/90 backdrop-blur border-b border-forest/10">
      <div className="mx-auto max-w-7xl px-5 h-[72px] flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center shrink-0" onClick={() => setOpen(false)} aria-label="CoMiz Furniture Supply">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="CoMiz Furniture Supply" className="h-12 md:h-14 w-auto py-1" />
        </Link>
        <nav className="hidden lg:flex items-center gap-5 xl:gap-6 text-sm">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={`hover:text-forest whitespace-nowrap ${path.startsWith(l.href) ? "text-forest font-medium" : ""}`}>
              {l.label}
            </Link>
          ))}
          <Link href="/projet" className="btn-primary !py-2 !px-4 !text-sm whitespace-nowrap">Mon projet d&apos;intérieur</Link>
        </nav>
        <div className="flex items-center gap-2 lg:hidden">
          <Link href="/projet" className="btn-primary !py-2 !px-3.5 !text-xs" onClick={() => setOpen(false)}>Mon projet</Link>
          <button className="p-2 -mr-2" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            <span className="block w-6 h-px bg-ink mb-1.5" />
            <span className="block w-6 h-px bg-ink mb-1.5" />
            <span className="block w-4 h-px bg-ink" />
          </button>
        </div>
      </div>
      {open && (
        <div className="lg:hidden border-t border-forest/10 bg-cream px-5 pb-6 pt-3">
          <ul className="flex flex-col text-[16px] divide-y divide-forest/10">
            {NAV.map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={() => setOpen(false)} className="block py-3">{l.label}</Link>
              </li>
            ))}
            <li>
              <Link href="/mon-salon" onClick={() => setOpen(false)} className="block py-3 text-forest">✦ Simuler dans ma pièce</Link>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
