"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { Product } from "@/data/types";
import { finishes, hasFinishes } from "./finishes";
import { Viewer3D } from "./Viewer3D";
import { ProductVisual } from "./ProductVisual";
import { whatsappLink } from "@/data/catalog";

const RANGE = 0.35;

export function ProductConfigurator({ p, title }: { p: Product; title: string }) {
  const [w, setW] = useState(p.dims.w);
  const [finish, setFinish] = useState("origine");
  const [view, setView] = useState<"photo" | "3d">(p.model ? "3d" : "photo");
  const visualRef = useRef<HTMLDivElement>(null);
  function pickFinish(id: string) {
    setFinish(id);
    // Sur mobile, on remonte vers la photo pour voir la nouvelle finition
    if (window.innerWidth < 768) visualRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  const dims = { ...p.dims, w };
  const isRug = p.category === "tapis";
  const withFinish = hasFinishes(p.category);
  const finishLabel = finishes.find((f) => f.id === finish)!.label;
  const min = Math.max(5, Math.round((p.dims.w * (1 - RANGE)) / 5) * 5);
  const max = Math.round((p.dims.w * (1 + RANGE)) / 5) * 5;

  const tryHref = `/mon-salon?p=${p.slug}&w=${w}&f=${finish}`;
  const quoteHref = `/projet?type=meuble&ref=${p.ref}&w=${w}${withFinish && finish !== "origine" ? `&f=${finish}` : ""}`;
  const question = whatsappLink(`Bonjour CoMiz, j'ai une question sur ${title} (réf. ${p.ref}).`);

  return (
    <div className="grid md:grid-cols-[1.4fr_1fr] gap-8 md:gap-12">
      <div>
        <div ref={visualRef} className="relative aspect-[4/3] rounded-2xl bg-white overflow-hidden scroll-mt-24">
          {view === "3d" && p.model ? (
            <Viewer3D src={p.model} poster={p.image} base={p.dims} dims={dims} alt={title} />
          ) : (
            <ProductVisual p={p} finish={finish} dims={dims} size="large" eager />
          )}
          {p.model && (
            <div className="absolute top-3 right-3 flex rounded-full bg-cream p-1 text-xs shadow">
              {(["3d", "photo"] as const).map((v) => (
                <button key={v} onClick={() => setView(v)} className={`px-3 py-1 rounded-full ${view === v ? "bg-forest text-cream" : ""}`}>
                  {v === "3d" ? "Vue 3D" : "Photo"}
                </button>
              ))}
            </div>
          )}
        </div>
        <p className="text-[11px] text-ink/50 mt-2">
          * Visuel {finish !== "origine" ? "de la finition généré par IA, " : ""}à titre indicatif. Proportions, coloris et matières réels peuvent différer légèrement.
        </p>
      </div>

      <div>
        <p className="eyebrow text-forest">{p.ref} · Personnalisable</p>
        <h1 className="font-serif text-4xl md:text-5xl mt-2 leading-tight">{title}</h1>
        <p className="text-ink/70 mt-3">{p.description}.</p>
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="rounded-full bg-sage text-forest px-4 py-1.5 text-sm font-medium">Sur devis</span>
          <Link href={quoteHref} className="text-sm underline underline-offset-4 text-forest">Demander un devis</Link>
        </div>

        <div className="mt-8 rounded-2xl bg-white p-5">
          <div className="flex items-baseline justify-between">
            <p className="font-medium">Longueur souhaitée</p>
            <p className="font-serif text-2xl tabular-nums">{w} cm</p>
          </div>
          <input type="range" min={min} max={max} step={5} value={w} onChange={(e) => setW(Number(e.target.value))} className="w-full mt-2" />
          <div className="flex justify-between text-[11px] text-ink/45 mt-0.5">
            <span>{min} cm</span>
            <button className="underline" onClick={() => setW(p.dims.w)}>Taille standard</button>
            <span>{max} cm</span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-cream px-3 py-2"><span className="text-ink/55">Profondeur</span><br /><span className="font-medium">{p.dims.d} cm</span></div>
            {!isRug && <div className="rounded-xl bg-cream px-3 py-2"><span className="text-ink/55">Hauteur</span><br /><span className="font-medium">{p.dims.h} cm</span></div>}
          </div>
          {p.sizes.length > 1 && (
            <div className="mt-4">
              <p className="text-sm font-medium">Tailles au catalogue</p>
              <ul className="mt-1 text-xs text-ink/65 space-y-0.5">
                {p.sizes.map((s) => <li key={s}>· {s}</li>)}
              </ul>
            </div>
          )}
          <p className="text-[11px] text-ink/50 mt-3">
            * {p.onRequest ? "Dimensions communiquées sur demande ; valeurs affichées à titre indicatif." : "Dimensions indicatives."} Toute dimension différente de la taille standard est étudiée au devis.
          </p>
        </div>

        {withFinish && (
          <div className="mt-4 rounded-2xl bg-white p-5">
            <p className="font-medium">Exemples de finitions <span className="text-ink/50 font-normal">· {finishLabel}</span></p>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {finishes.map((f) => (
                <button
                  key={f.id}
                  title={f.label}
                  aria-label={f.label}
                  onClick={() => pickFinish(f.id)}
                  className={`h-9 w-9 rounded-full border-2 transition ${finish === f.id ? "border-forest scale-110" : "border-white shadow"}`}
                  style={{ background: f.color }}
                />
              ))}
            </div>
            <p className="text-[11px] text-ink/50 mt-3">* Tissus, cuirs et coloris disponibles pour ce modèle confirmés au devis, échantillons sur demande.</p>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-3">
          <Link href={quoteHref} className="btn-primary">Demander un devis</Link>
          <Link href={tryHref} className="btn-ghost text-forest">✦ Simuler dans ma pièce</Link>
        </div>
        <p className="text-xs text-ink/55 mt-3 text-center">Votre devis tient compte des dimensions, des finitions et du lieu de livraison.</p>
        <ul className="mt-6 text-sm text-ink/65 space-y-1.5">
          <li>· Dimensions, tissus et finitions adaptés à votre intérieur</li>
          <li>· Atelier sélectionné, fabrication suivie, contrôle avant expédition</li>
          <li>· Livraison en France, en Israël, en Espagne et dans toute l&apos;Europe</li>
        </ul>
        <p className="text-sm mt-4">
          Une question ? <a href={question} target="_blank" rel="noreferrer" className="underline text-forest">Écrivez-nous sur WhatsApp</a>
        </p>
      </div>
    </div>
  );
}
