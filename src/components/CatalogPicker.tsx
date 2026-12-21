"use client";

import { useState } from "react";
import { categories, coverOf, displayName, getProduct, productsIn } from "@/data/catalog";
import { compositions } from "@/data/compositions";
import type { CategorySlug } from "@/data/types";
import { ProductVisual } from "./ProductVisual";

type Tab = "compos" | CategorySlug;

/** Sélecteur de meubles du catalogue (catégories, produits, compositions prêtes). */
export function CatalogPicker({
  onAdd,
  onClose,
  taken,
  showCompos = true,
}: {
  onAdd: (items: { slug: string; qty?: number }[]) => void;
  onClose: () => void;
  taken: string[];
  showCompos?: boolean;
}) {
  const [tab, setTab] = useState<Tab | null>(null);
  const title = tab === null ? "Choisir dans la collection" : tab === "compos" ? "Compositions prêtes" : categories.find((c) => c.slug === tab)?.label;
  return (
    <div className="fixed inset-0 z-50 bg-ink/40 flex items-end md:items-center justify-center" onClick={onClose} role="dialog" aria-modal="true" aria-label={title}>
      <div className="bg-cream w-full md:max-w-4xl max-h-[88vh] rounded-t-3xl md:rounded-3xl flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="p-5 pb-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {tab !== null && (
              <button type="button" onClick={() => setTab(null)} className="h-8 w-8 rounded-full bg-white grid place-items-center" aria-label="Retour">←</button>
            )}
            <p className="font-serif text-2xl">{title}</p>
          </div>
          <button type="button" onClick={onClose} className="text-ink/50 text-xl" aria-label="Fermer">✕</button>
        </div>

        <div className="overflow-y-auto px-5 pb-6">
          {tab === null && (
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {showCompos && (
                <button type="button" onClick={() => setTab("compos")} className="col-span-2 md:col-span-5 rounded-2xl bg-forest text-cream p-4 text-left">
                  <p className="font-serif text-xl">✦ Compositions prêtes</p>
                  <p className="text-xs text-cream/70">Des ensembles déjà assortis : canapé, table basse, fauteuil, tapis…</p>
                </button>
              )}
              {categories.map((c) => (
                <button type="button" key={c.slug} onClick={() => setTab(c.slug)} className="rounded-2xl bg-white p-2 text-left">
                  <div className="relative aspect-[4/3] rounded-lg overflow-hidden">
                    <ProductVisual p={coverOf(c.slug)} size="thumb" />
                  </div>
                  <p className="font-medium text-sm mt-1.5 px-1">{c.label}</p>
                  <p className="text-[11px] text-ink/50 px-1">{productsIn(c.slug).length} modèles</p>
                </button>
              ))}
            </div>
          )}

          {tab === "compos" && (
            <div className="grid md:grid-cols-2 gap-3">
              {compositions.map((c) => (
                <button type="button" key={c.id} onClick={() => onAdd(c.items)} className="rounded-2xl bg-white p-3 text-left">
                  <div className="grid grid-cols-4 gap-1.5">
                    {c.items.slice(0, 4).map((i) => (
                      <div key={i.slug} className="relative aspect-square rounded-lg overflow-hidden">
                        <ProductVisual p={getProduct(i.slug)!} size="thumb" />
                      </div>
                    ))}
                  </div>
                  <p className="font-serif text-xl mt-2">
                    {c.name} <span className="text-xs text-ink/50 font-sans">· {c.room}</span>
                  </p>
                  <p className="text-xs text-ink/60">{c.mood}</p>
                </button>
              ))}
            </div>
          )}

          {tab !== null && tab !== "compos" && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {productsIn(tab).map((p) => (
                <button
                  type="button"
                  key={p.slug}
                  disabled={taken.includes(p.slug)}
                  onClick={() => onAdd([{ slug: p.slug }])}
                  className="text-left rounded-xl bg-white p-2 disabled:opacity-40"
                >
                  <div className="relative aspect-[4/3] rounded-lg overflow-hidden">
                    <ProductVisual p={p} size="thumb" />
                  </div>
                  <p className="font-serif mt-1 leading-tight">{displayName(p)}</p>
                  <p className="text-[11px] text-ink/50 line-clamp-1">{p.ref} · {p.description}</p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
