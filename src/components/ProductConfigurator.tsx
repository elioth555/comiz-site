"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Product } from "@/data/types";
import { finishes } from "./finishes";
import { Viewer3D } from "./Viewer3D";
import { whatsappLink } from "@/data/catalog";

const RANGE = 0.35;

function Slider({ label, value, base, onChange }: { label: string; value: number; base: number; onChange: (v: number) => void }) {
  const min = Math.max(1, Math.round((base * (1 - RANGE)) / 5) * 5);
  const max = Math.round((base * (1 + RANGE)) / 5) * 5;
  return (
    <label className="block">
      <div className="flex justify-between text-sm">
        <span className="text-ink/70">{label}</span>
        <span className="font-medium tabular-nums">{value} cm</span>
      </div>
      <input type="range" min={min} max={max} step={5} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full mt-1" />
    </label>
  );
}

export function ProductConfigurator({ p, title }: { p: Product; title: string }) {
  const [dims, setDims] = useState(p.dims);
  const [finish, setFinish] = useState("origine");
  const [view, setView] = useState<"photo" | "3d">(p.model ? "3d" : "photo");
  const isRug = p.category === "tapis";
  const finishLabel = finishes.find((f) => f.id === finish)!.label;

  const tryHref = `/mon-salon?p=${p.slug}&w=${dims.w}&d=${dims.d}&h=${dims.h}&f=${finish}`;
  const quote = whatsappLink(
    `Bonjour CoMiz, je suis intéressé(e) par ${title} (réf. ${p.ref}).\nDimensions souhaitées : L ${dims.w} × P ${dims.d}${isRug ? "" : ` × H ${dims.h}`} cm\nFinition : ${finishLabel}\nPouvez-vous m'envoyer un devis ?`
  );

  return (
    <div className="grid md:grid-cols-[1.4fr_1fr] gap-8 md:gap-12">
      <div>
        <div className="relative aspect-[4/3] rounded-2xl bg-white overflow-hidden">
          {view === "3d" && p.model ? (
            <Viewer3D src={p.model} poster={p.image} base={p.dims} dims={dims} alt={title} />
          ) : (
            <Image src={p.image} alt={title} fill priority className="object-contain p-4" sizes="(max-width:768px) 100vw, 60vw" />
          )}
          {p.model && (
            <div className="absolute top-3 left-3 flex rounded-full bg-cream p-1 text-xs shadow">
              {(["3d", "photo"] as const).map((v) => (
                <button key={v} onClick={() => setView(v)} className={`px-3 py-1 rounded-full ${view === v ? "bg-forest text-cream" : ""}`}>
                  {v === "3d" ? "Vue 3D" : "Photo"}
                </button>
              ))}
            </div>
          )}
        </div>
        <p className="text-[11px] text-ink/50 mt-2">
          * {view === "3d" ? "Aperçu 3D indicatif, généré à partir des photos produit." : "Photo catalogue."} Proportions, coloris et finitions réels peuvent différer légèrement.
        </p>
      </div>

      <div>
        <p className="eyebrow text-forest">{p.ref} · Fabriqué sur mesure</p>
        <h1 className="font-serif text-4xl md:text-5xl mt-2 leading-tight">{title}</h1>
        <p className="text-ink/70 mt-3">{p.description}.</p>

        <div className="mt-8 rounded-2xl bg-white p-5 space-y-4">
          <div className="flex items-baseline justify-between">
            <p className="font-medium">Dimensions</p>
            <button className="text-xs underline text-ink/50" onClick={() => setDims(p.dims)}>Réinitialiser</button>
          </div>
          <Slider label="Longueur" value={dims.w} base={p.dims.w} onChange={(w) => setDims({ ...dims, w })} />
          <Slider label="Profondeur" value={dims.d} base={p.dims.d} onChange={(d) => setDims({ ...dims, d })} />
          {!isRug && <Slider label="Hauteur" value={dims.h} base={p.dims.h} onChange={(h) => setDims({ ...dims, h })} />}
          <p className="text-[11px] text-ink/50">* Dimensions indicatives. Toute taille est réalisable sur demande, validée avec vous avant fabrication.</p>
        </div>

        {!isRug && (
          <div className="mt-4 rounded-2xl bg-white p-5">
            <p className="font-medium">Finition <span className="text-ink/50 font-normal">· {finishLabel}</span></p>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {finishes.map((f) => (
                <button
                  key={f.id}
                  title={f.label}
                  onClick={() => setFinish(f.id)}
                  className={`h-9 w-9 rounded-full border-2 ${finish === f.id ? "border-forest scale-110" : "border-white shadow"}`}
                  style={{ background: f.color }}
                />
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-3">
          <Link href={tryHref} className="btn-primary">✦ Voir dans mon salon</Link>
          <a href={quote} target="_blank" rel="noreferrer" className="btn-ghost text-forest">Demander un devis sur WhatsApp</a>
        </div>
        <ul className="mt-6 text-sm text-ink/65 space-y-1.5">
          <li>· Fabrication sur mesure dans nos ateliers partenaires</li>
          <li>· Livraison France, Espagne, Israël et toute l&apos;Europe</li>
          <li>· Accompagnement architectes, décorateurs et promoteurs</li>
        </ul>
      </div>
    </div>
  );
}
