"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { categories, displayName, getProduct, productsIn, whatsappLink } from "@/data/catalog";
import type { CategorySlug, Dims } from "@/data/types";
import { finishes, getFinish } from "./finishes";

type Sel = { slug: string; dims: Dims; finish: string };
type Result = { image: string; analysis?: string; items: (Dims & { slug: string; finish: string; reason?: string })[] };

const MAX_ITEMS = 4;
const LOADING_LINES = [
  "Analyse de la lumière et de la perspective…",
  "Prise des mesures de la pièce…",
  "Installation des meubles…",
  "Ajustement des ombres et des matières…",
  "Dernières retouches…",
];

async function compress(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const max = 1536;
  const ratio = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * ratio);
  canvas.height = Math.round(bitmap.height * ratio);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.86);
}

export function RoomStudio({ initial }: { initial?: Sel }) {
  const [room, setRoom] = useState<string | null>(null);
  const [sel, setSel] = useState<Sel[]>(initial ? [initial] : []);
  const [mode, setMode] = useState<"selection" | "auto">(initial ? "selection" : "auto");
  const [wishes, setWishes] = useState("");
  const [picker, setPicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [line, setLine] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!loading) return;
    const t = setInterval(() => setLine((l) => (l + 1) % LOADING_LINES.length), 3500);
    return () => clearInterval(t);
  }, [loading]);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setResult(null);
    setError(null);
    setRoom(await compress(f));
    e.target.value = "";
  }

  function add(slug: string) {
    const p = getProduct(slug)!;
    setSel((s) => (s.some((x) => x.slug === slug) || s.length >= MAX_ITEMS ? s : [...s, { slug, dims: p.dims, finish: "origine" }]));
    setMode("selection");
    setPicker(false);
  }

  async function generate() {
    if (!room) return;
    setLoading(true);
    setError(null);
    setLine(0);
    try {
      const res = await fetch("/api/stage", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          room: room.split(",")[1],
          mode,
          wishes: wishes || undefined,
          items: mode === "selection" ? sel.map((s) => ({ slug: s.slug, ...s.dims, finish: s.finish })) : [],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erreur");
      setResult(data);
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
    } catch (e) {
      setError(e instanceof Error ? e.message : "La génération a échoué.");
    } finally {
      setLoading(false);
    }
  }

  const canGenerate = !!room && !loading && (mode === "auto" || sel.length > 0);

  const waText = result
    ? `Bonjour CoMiz ! J'ai composé cette ambiance sur votre site et elle me plaît :\n${result.items
        .map((i) => {
          const p = getProduct(i.slug)!;
          return `• ${displayName(p)} (réf. ${p.ref}) — L ${i.w} × P ${i.d} × H ${i.h} cm — ${getFinish(i.finish).label}`;
        })
        .join("\n")}\nPouvez-vous me faire un devis ?`
    : "";

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <p className="eyebrow text-forest">✦ Studio IA CoMiz</p>
      <h1 className="font-serif text-4xl md:text-6xl mt-2 leading-tight">Essayez nos meubles dans votre salon</h1>
      <p className="text-ink/65 mt-3 max-w-2xl">
        Prenez votre pièce en photo, choisissez vos meubles (ou laissez l&apos;IA composer), et découvrez le rendu en quelques secondes.
      </p>

      <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={onFile} />
      <input ref={galleryRef} type="file" accept="image/*" className="hidden" onChange={onFile} />

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-8">
        {/* 1. PHOTO */}
        <section>
          <StepTitle n={1} title="Votre pièce" />
          {room ? (
            <div className="relative mt-4 rounded-2xl overflow-hidden bg-sand">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={room} alt="Votre pièce" className="w-full h-auto" />
              <button onClick={() => cameraRef.current?.click()} className="absolute bottom-3 right-3 rounded-full bg-cream/95 px-4 py-2 text-sm shadow">
                Changer de photo
              </button>
            </div>
          ) : (
            <div className="mt-4 rounded-2xl border-2 border-dashed border-forest/25 bg-white p-8 md:p-14 text-center">
              <div className="mx-auto h-16 w-16 rounded-full bg-sage grid place-items-center text-3xl">📷</div>
              <p className="font-serif text-2xl mt-4">Photographiez la pièce à meubler</p>
              <p className="text-sm text-ink/60 mt-1">Cadrez large, à hauteur d&apos;yeux, avec de la lumière naturelle si possible.</p>
              <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
                <button onClick={() => cameraRef.current?.click()} className="btn-primary">Prendre une photo</button>
                <button onClick={() => galleryRef.current?.click()} className="btn-ghost text-forest">Importer une photo</button>
              </div>
            </div>
          )}
        </section>

        {/* 2. MEUBLES */}
        <section>
          <StepTitle n={2} title="Vos meubles" />
          <div className="mt-4 grid grid-cols-2 rounded-full bg-white p-1 text-sm">
            <button onClick={() => setMode("auto")} className={`rounded-full py-2.5 ${mode === "auto" ? "bg-forest text-cream" : ""}`}>✦ L&apos;IA compose</button>
            <button onClick={() => setMode("selection")} className={`rounded-full py-2.5 ${mode === "selection" ? "bg-forest text-cream" : ""}`}>Je choisis</button>
          </div>

          {mode === "auto" ? (
            <div className="mt-4 rounded-2xl bg-white p-5">
              <p className="text-sm text-ink/70">Notre IA analyse votre pièce et choisit dans la collection les pièces qui s&apos;y accordent le mieux.</p>
              <label className="block mt-4 text-sm font-medium">Vos envies <span className="font-normal text-ink/50">(facultatif)</span></label>
              <textarea
                value={wishes}
                onChange={(e) => setWishes(e.target.value)}
                maxLength={400}
                rows={3}
                placeholder="Ex. ambiance chaleureuse, un grand canapé d'angle, tons verts et bois…"
                className="mt-2 w-full rounded-xl border border-forest/15 bg-cream/50 p-3 text-sm outline-none focus:border-forest"
              />
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {sel.map((s, i) => {
                const p = getProduct(s.slug)!;
                return (
                  <div key={s.slug} className="rounded-2xl bg-white p-3 flex gap-3">
                    <div className="relative h-20 w-24 shrink-0 rounded-lg bg-cream">
                      <Image src={p.image} alt="" fill className="object-contain p-1" sizes="96px" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between gap-2">
                        <p className="font-serif text-lg leading-tight truncate">{displayName(p)}</p>
                        <button onClick={() => setSel(sel.filter((_, j) => j !== i))} className="text-ink/40 text-sm" aria-label="Retirer">✕</button>
                      </div>
                      <label className="flex items-center gap-2 text-xs text-ink/60 mt-1">
                        Longueur
                        <input
                          type="range"
                          min={Math.round((p.dims.w * 0.65) / 5) * 5}
                          max={Math.round((p.dims.w * 1.35) / 5) * 5}
                          step={5}
                          value={s.dims.w}
                          onChange={(e) => setSel(sel.map((x, j) => (j === i ? { ...x, dims: { ...x.dims, w: Number(e.target.value) } } : x)))}
                          className="flex-1"
                        />
                        <span className="tabular-nums text-ink w-16 text-right whitespace-nowrap">{s.dims.w} cm</span>
                      </label>
                      {p.category !== "tapis" && (
                        <div className="flex gap-1.5 mt-2">
                          {finishes.map((f) => (
                            <button
                              key={f.id}
                              title={f.label}
                              onClick={() => setSel(sel.map((x, j) => (j === i ? { ...x, finish: f.id } : x)))}
                              className={`h-5 w-5 rounded-full border ${s.finish === f.id ? "ring-2 ring-forest ring-offset-1" : "border-white shadow"}`}
                              style={{ background: f.color }}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
              {sel.length < MAX_ITEMS && (
                <button onClick={() => setPicker(true)} className="w-full rounded-2xl border-2 border-dashed border-forest/25 py-5 text-forest font-medium">
                  + Ajouter un meuble {sel.length > 0 && <span className="text-ink/40 font-normal">({sel.length}/{MAX_ITEMS})</span>}
                </button>
              )}
            </div>
          )}

          <div className="mt-6">
            <StepTitle n={3} title="Le rendu" />
            <button onClick={generate} disabled={!canGenerate} className="btn-primary w-full mt-4 !py-4 !text-base">
              {loading ? "Création en cours…" : "✦ Voir le résultat dans ma pièce"}
            </button>
            {!room && <p className="text-xs text-ink/50 mt-2 text-center">Ajoutez d&apos;abord une photo de votre pièce.</p>}
            {error && <p className="text-sm text-red-700 mt-3 text-center">{error}</p>}
          </div>
        </section>
      </div>

      {/* RESULT */}
      <div ref={resultRef} className="scroll-mt-20">
        {loading && (
          <div className="mt-12 rounded-2xl overflow-hidden">
            <div className="aspect-[4/3] md:aspect-[16/9] shimmer grid place-items-center">
              <p className="font-serif text-2xl text-forest px-6 text-center">{LOADING_LINES[line]}</p>
            </div>
          </div>
        )}
        {result && room && !loading && (
          <section className="mt-14">
            <p className="eyebrow text-forest">Votre ambiance</p>
            <h2 className="font-serif text-4xl mt-1">Le résultat</h2>
            {result.analysis && <p className="mt-3 text-ink/70 max-w-3xl">{result.analysis}</p>}
            <BeforeAfter before={room} after={result.image} />
            <p className="text-[11px] text-ink/50 mt-2">
              * Simulation générée par IA, à titre indicatif : le rendu des proportions, coloris et matières peut différer du produit réel. Votre conseiller valide chaque détail avec vous avant fabrication.
            </p>

            <div className="mt-6 grid sm:grid-cols-3 gap-3">
              <a href={whatsappLink(waText)} target="_blank" rel="noreferrer" className="btn-primary">Je veux cette ambiance</a>
              <button onClick={generate} className="btn-ghost text-forest">Générer une autre version</button>
              <a href={result.image} download="mon-salon-comiz.png" className="btn-ghost text-forest">Télécharger l&apos;image</a>
            </div>

            <div className="mt-10 grid sm:grid-cols-2 md:grid-cols-3 gap-4">
              {result.items.map((i) => {
                const p = getProduct(i.slug)!;
                return (
                  <Link key={i.slug} href={`/produit/${p.slug}`} className="rounded-2xl bg-white p-3 flex gap-3">
                    <div className="relative h-20 w-24 shrink-0 rounded-lg bg-cream">
                      <Image src={p.image} alt="" fill className="object-contain p-1" sizes="96px" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-serif text-lg leading-tight">{displayName(p)}</p>
                      <p className="text-xs text-ink/55">L {i.w} × P {i.d} × H {i.h} cm · {p.ref}</p>
                      {i.reason && <p className="text-xs text-ink/70 mt-1 line-clamp-2">{i.reason}</p>}
                    </div>
                  </Link>
                );
              })}
            </div>
            {mode === "auto" && (
              <button
                onClick={() => {
                  setSel(result.items.map((i) => ({ slug: i.slug, dims: { w: i.w, d: i.d, h: i.h }, finish: i.finish })));
                  setMode("selection");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="mt-4 text-sm underline underline-offset-4 text-forest"
              >
                Modifier cette composition (tailles, finitions…)
              </button>
            )}
          </section>
        )}
      </div>

      {picker && <Picker onPick={add} onClose={() => setPicker(false)} taken={sel.map((s) => s.slug)} />}
    </div>
  );
}

function StepTitle({ n, title }: { n: number; title: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="h-7 w-7 rounded-full bg-forest text-cream grid place-items-center text-sm">{n}</span>
      <h2 className="font-serif text-2xl">{title}</h2>
    </div>
  );
}

function BeforeAfter({ before, after }: { before: string; after: string }) {
  const [pos, setPos] = useState(100);
  return (
    <div className="mt-6">
      <div className="relative rounded-2xl overflow-hidden select-none bg-sand">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={after} alt="Votre pièce meublée par CoMiz" className="w-full h-auto block" />
        <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${pos}% 0 0)` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={before} alt="Avant" className="w-full h-full object-cover" />
        </div>
        {pos < 100 && <div className="absolute inset-y-0 w-0.5 bg-cream shadow" style={{ left: `${100 - pos}%` }} />}
        <span className="absolute top-3 right-3 rounded-full bg-forest text-cream text-xs px-3 py-1">Après</span>
        {pos < 100 && <span className="absolute top-3 left-3 rounded-full bg-cream text-forest text-xs px-3 py-1">Avant</span>}
      </div>
      <label className="flex items-center gap-3 mt-3 text-sm text-ink/60">
        Avant
        <input type="range" min={0} max={100} value={100 - pos} onChange={(e) => setPos(100 - Number(e.target.value))} className="flex-1" />
        Après
      </label>
    </div>
  );
}

function Picker({ onPick, onClose, taken }: { onPick: (slug: string) => void; onClose: () => void; taken: string[] }) {
  const [cat, setCat] = useState<CategorySlug>("canapes");
  return (
    <div className="fixed inset-0 z-50 bg-ink/40 flex items-end md:items-center justify-center" onClick={onClose}>
      <div className="bg-cream w-full md:max-w-4xl max-h-[85vh] rounded-t-3xl md:rounded-3xl flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="p-5 pb-3 flex items-center justify-between">
          <p className="font-serif text-2xl">Ajouter un meuble</p>
          <button onClick={onClose} className="text-ink/50 text-xl" aria-label="Fermer">✕</button>
        </div>
        <div className="px-5 overflow-x-auto">
          <div className="flex gap-2 w-max pb-3">
            {categories.map((c) => (
              <button key={c.slug} onClick={() => setCat(c.slug)} className={`rounded-full px-4 py-2 text-sm border whitespace-nowrap ${cat === c.slug ? "bg-forest text-cream border-forest" : "border-forest/20"}`}>
                {c.label}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-y-auto px-5 pb-6 grid grid-cols-2 md:grid-cols-4 gap-3">
          {productsIn(cat).map((p) => (
            <button key={p.slug} disabled={taken.includes(p.slug)} onClick={() => onPick(p.slug)} className="text-left rounded-xl bg-white p-2 disabled:opacity-40">
              <div className="relative aspect-[4/3]">
                <Image src={p.image} alt="" fill className="object-contain" sizes="200px" />
              </div>
              <p className="font-serif mt-1 leading-tight">{displayName(p)}</p>
              <p className="text-[11px] text-ink/50 line-clamp-1">{p.description}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
