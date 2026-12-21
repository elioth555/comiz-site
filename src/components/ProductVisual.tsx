"use client";

import { useEffect, useRef, useState } from "react";
import type { Dims, Product } from "@/data/types";
import { visualUrl } from "./finishes";

/**
 * Photo produit + finition appliquée, avec la référence CoMiz en haut à gauche
 * et les dimensions en bas à droite.
 * Pendant le rendu d'une nouvelle finition, la dernière image affichée reste visible
 * (légèrement estompée) jusqu'à ce que la nouvelle soit prête : pas d'aperçu approximatif.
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
  const src = finish === "origine" ? p.image : visualUrl(p.slug, finish);
  const [failed, setFailed] = useState<Set<string>>(() => new Set());
  const shown = failed.has(src) ? p.image : src;
  const [ready, setReady] = useState<string | null>(null);
  const [prev, setPrev] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const d = dims ?? p.dims;
  const isRug = p.category === "tapis";
  const loaded = ready === shown;

  function onLoad() {
    setReady(shown);
    setPrev(shown);
  }

  // Image déjà en cache avant l'hydratation
  useEffect(() => {
    const el = imgRef.current;
    if (el?.complete && el.naturalWidth > 0) {
      setReady(shown);
      setPrev(shown);
    }
  }, [shown]);

  const pad = size === "thumb" ? "p-1" : "p-4";

  return (
    <div className="absolute inset-0 bg-white">
      {/* Dernière image validée, gardée à l'écran pendant le chargement de la nouvelle */}
      {!loaded && prev && prev !== shown && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={prev} alt="" aria-hidden className={`absolute inset-0 h-full w-full object-contain ${pad} opacity-50 blur-[1px] transition`} />
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={shown}
        ref={imgRef}
        src={shown}
        alt={p.description}
        loading={eager ? "eager" : "lazy"}
        onLoad={onLoad}
        onError={() => setFailed((s) => new Set(s).add(src))}
        className={`absolute inset-0 h-full w-full object-contain ${pad} transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"}`}
      />
      {!loaded && !prev && <div className="absolute inset-0 shimmer" />}
      {!loaded && prev && size !== "thumb" && (
        <div className="absolute inset-0 grid place-items-center pointer-events-none">
          <p className="flex items-center gap-2 text-sm text-forest bg-cream/95 rounded-full px-4 py-2 shadow">
            <span className="h-3.5 w-3.5 rounded-full border-2 border-forest/30 border-t-forest animate-spin" />
            Application de la finition…
          </p>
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
