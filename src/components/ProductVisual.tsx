"use client";

import { useEffect, useRef, useState } from "react";
import type { Dims, Product } from "@/data/types";
import { getFinish, visualUrl } from "./finishes";

/**
 * Photo produit nettoyée (sans texte fournisseur) + finition appliquée,
 * avec la référence CoMiz en haut à gauche et les dimensions en bas à droite.
 * Pendant le rendu d'une nouvelle finition, un aperçu teinté instantané s'affiche.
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
  // Les photos du catalogue sont déjà propres : seule une finition passe par l'IA
  const src = finish === "origine" ? p.image : visualUrl(p.slug, finish);
  const base = p.image;
  const [loaded, setLoaded] = useState<Set<string>>(() => new Set());
  const [failed, setFailed] = useState<Set<string>>(() => new Set());
  const imgRef = useRef<HTMLImageElement>(null);
  const d = dims ?? p.dims;
  const isRug = p.category === "tapis";

  const shown = failed.has(src) ? p.image : src;
  const ready = loaded.has(shown);
  const baseReady = loaded.has(base) || loaded.has(p.image);
  const tint = finish !== "origine" ? getFinish(finish).color : null;

  const markLoaded = (u: string) => setLoaded((s) => (s.has(u) ? s : new Set(s).add(u)));

  // Image déjà en cache avant l'hydratation
  useEffect(() => {
    const el = imgRef.current;
    if (el?.complete && el.naturalWidth > 0) markLoaded(shown);
  }, [shown]);

  return (
    <div className="absolute inset-0 bg-white">
      {/* Image de base (finition d'origine) : aperçu instantané teinté pendant le rendu */}
      {!ready && shown !== base && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={failed.has(base) ? p.image : base}
            alt=""
            aria-hidden
            onLoad={() => markLoaded(base)}
            onError={() => setFailed((s) => new Set(s).add(base))}
            className={`absolute inset-0 h-full w-full object-contain ${size === "thumb" ? "p-1" : "p-4"}`}
          />
          {tint && <div className="absolute inset-0 pointer-events-none" style={{ background: tint, mixBlendMode: "color", opacity: 0.85 }} />}
        </>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={shown}
        ref={imgRef}
        src={shown}
        alt={p.description}
        loading={eager ? "eager" : "lazy"}
        onLoad={() => markLoaded(shown)}
        onError={() => setFailed((s) => new Set(s).add(src))}
        className={`absolute inset-0 h-full w-full object-contain ${size === "thumb" ? "p-1" : "p-4"} transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}
      />
      {!ready && (shown === base || !baseReady) && <div className="absolute inset-0 shimmer" />}
      {!ready && size === "large" && finish !== "origine" && (
        <p className="absolute top-3 left-1/2 -translate-x-1/2 text-xs text-forest bg-cream/90 rounded-full px-3 py-1 whitespace-nowrap">
          Aperçu rapide · rendu de la finition en cours…
        </p>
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
