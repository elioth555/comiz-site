"use client";

import { useEffect, useRef, useState } from "react";
import type { Dims, Product } from "@/data/types";
import { visualUrl } from "./finishes";

/**
 * Photo produit nettoyée (sans texte fournisseur) + finition appliquée,
 * avec la référence CoMiz en haut à gauche et les dimensions en bas à droite.
 */
export function ProductVisual({
  p,
  finish = "origine",
  dims,
  size = "card",
  eager = false,
}: {
  p: Product;
  finish?: string;
  dims?: Dims;
  size?: "card" | "large" | "thumb";
  eager?: boolean;
}) {
  const src = visualUrl(p.slug, finish);
  const [loaded, setLoaded] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const d = dims ?? p.dims;

  const imgRef = useRef<HTMLImageElement>(null);
  const shown = failed ? p.image : src;

  useEffect(() => {
    setFailed(false);
  }, [src]);

  // Image déjà chargée avant l'hydratation (cache navigateur)
  useEffect(() => {
    const el = imgRef.current;
    if (el?.complete && el.naturalWidth > 0) setLoaded(shown);
  }, [shown]);
  const isLoading = loaded !== shown;
  const isRug = p.category === "tapis";

  return (
    <div className="absolute inset-0 bg-white">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={shown}
        ref={imgRef}
        src={shown}
        alt={p.description}
        loading={eager ? "eager" : "lazy"}
        onLoad={() => setLoaded(shown)}
        onError={() => setFailed(true)}
        className={`absolute inset-0 h-full w-full object-contain ${size === "thumb" ? "p-1" : "p-4"} transition-opacity duration-500 ${isLoading ? "opacity-0" : "opacity-100"}`}
      />
      {isLoading && (
        <div className="absolute inset-0 shimmer grid place-items-center">
          {size === "large" && finish !== "origine" && (
            <p className="text-sm text-forest/80 bg-cream/80 rounded-full px-4 py-1.5">Application de la finition…</p>
          )}
        </div>
      )}
      {size !== "thumb" && (
        <>
          <span className={`absolute top-2.5 left-2.5 rounded-full bg-cream/90 text-forest tracking-wider ${size === "large" ? "text-xs px-3 py-1" : "text-[10px] px-2 py-0.5"}`}>
            {p.ref}
          </span>
          <span className={`absolute bottom-2.5 right-2.5 rounded-full bg-forest text-cream tabular-nums ${size === "large" ? "text-sm px-3.5 py-1.5" : "text-[10px] px-2 py-0.5"}`}>
            {isRug ? `${d.w} × ${d.d} cm` : `L ${d.w} · P ${d.d} · H ${d.h} cm`}
          </span>
        </>
      )}
    </div>
  );
}
