"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { categories, coverOf, displayName, getProduct, productsIn, whatsappLink } from "@/data/catalog";
import { compositions } from "@/data/compositions";
import type { CategorySlug } from "@/data/types";
import { finishes, getFinish, hasFinishes } from "./finishes";
import { ProductVisual } from "./ProductVisual";

export type Sel = { slug: string; w: number; finish: string; qty: number };
type ResultItem = { slug: string; w: number; d: number; h: number; qty: number; finish: string; reason?: string };
type Result = { image: string; analysis?: string; warning?: string; items: ResultItem[] };

const MAX_ITEMS = 6;
const LOADING_LINES = [
  "Analyse de la pièce et des volumes…",
  "Estimation des dimensions réelles…",
  "Repérage des fenêtres, portes et passages…",
  "Choix des emplacements et des couleurs…",
  "Installation des meubles en perspective…",
  "Lumière, ombres et matières…",
  "Vérification du réalisme…",
  "Dernières retouches…",
];

async function compress(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const max = 1280; // assez pour l'IA, moins de données envoyées
  const ratio = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * ratio);
  canvas.height = Math.round(bitmap.height * ratio);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.86);
}

function defaultQty(slug: string) {
  return getProduct(slug)?.category === "chaises" ? 4 : 1;
}

export function RoomStudio({ initial }: { initial?: Sel }) {
  const [room, setRoom] = useState<string | null>(null);
  const [sel, setSel] = useState<Sel[]>(initial ? [initial] : []);
  const [mode, setMode] = useState<"selection" | "auto">(initial ? "selection" : "auto");
  const [scope, setScope] = useState<"complete" | "replace">("complete");
  const [wishes, setWishes] = useState("");
  const [picker, setPicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [line, setLine] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [photoTip, setPhotoTip] = useState<{ issue: string; tip: string } | null>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!loading) return;
    const t = setInterval(() => setLine((l) => Math.min(l + 1, LOADING_LINES.length - 1)), 4500);
    return () => clearInterval(t);
  }, [loading]);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setResult(null);
    setError(null);
    setPhotoTip(null);
    setRoom(await compress(f));
    e.target.value = "";
  }

  function addMany(items: { slug: string; qty?: number }[]) {
    setSel((s) => {
      const next = [...s];
      for (const { slug, qty } of items) {
        const p = getProduct(slug);
        if (!p || next.some((x) => x.slug === slug) || next.length >= MAX_ITEMS) continue;
        next.push({ slug, w: p.dims.w, finish: "origine", qty: qty ?? defaultQty(slug) });
      }
      return next;
    });
    setMode("selection");
    setPicker(false);
  }

  function update(i: number, patch: Partial<Sel>) {
    setSel((s) => s.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  }

  async function generate() {
    if (!room) return;
    setLoading(true);
    setError(null);
    setPhotoTip(null);
    setLine(0);
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    try {
      const res = await fetch("/api/stage", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          room: room.split(",")[1],
          mode,
          scope,
          wishes: wishes || undefined,
          items: mode === "selection" ? sel.map((s) => ({ slug: s.slug, w: s.w, finish: s.finish, qty: s.qty })) : [],
        }),
      });
      const data = await res.json().catch(() => ({ error: "La génération a pris trop de temps, réessayez." }));
      if (res.status === 422 && data.photoIssue) {
        setPhotoTip({ issue: data.error, tip: data.tip });
        return;
      }
      if (!res.ok) throw new Error(data.error ?? "Erreur");
      setResult(data);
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
          return `• ${i.qty > 1 ? `${i.qty} × ` : ""}${displayName(p)} (réf. ${p.ref}) — L ${i.w} × P ${i.d} × H ${i.h} cm${hasFinishes(p.category) ? ` — ${getFinish(i.finish).label}` : ""}`;
        })
        .join("\n")}\nPouvez-vous me faire un devis ?`
    : "";

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <p className="eyebrow text-forest">✦ Simulation d&apos;aménagement</p>
      <h1 className="font-serif text-4xl md:text-6xl mt-2 leading-tight">Essayez nos meubles dans votre pièce</h1>
      <p className="text-ink/65 mt-3 max-w-2xl">
        Prenez votre pièce en photo. Notre IA analyse l&apos;espace, la lumière et les couleurs, puis installe les meubles à la bonne échelle.
      </p>

      <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={onFile} />
      <input ref={galleryRef} type="file" accept="image/*" className="hidden" onChange={onFile} />

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-[1.25fr_1fr] gap-8">
        {/* 1. PHOTO */}
        <section className="min-w-0">
          <StepTitle n={1} title="Votre pièce" />
          {room ? (
            <div className="relative mt-4 rounded-2xl overflow-hidden bg-sand">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={room} alt="Votre pièce" className="w-full h-auto" />
              <div className="absolute bottom-3 right-3 flex gap-2">
                <button onClick={() => cameraRef.current?.click()} className="rounded-full bg-cream/95 px-4 py-2 text-sm shadow">Reprendre</button>
                <button onClick={() => galleryRef.current?.click()} className="rounded-full bg-cream/95 px-4 py-2 text-sm shadow">Importer</button>
              </div>
            </div>
          ) : (
            <div className="mt-4 rounded-2xl border-2 border-dashed border-forest/25 bg-white p-8 md:p-14 text-center">
              <div className="mx-auto h-16 w-16 rounded-full bg-sage grid place-items-center text-3xl">📷</div>
              <p className="font-serif text-2xl mt-4">Photographiez la pièce à meubler</p>
              <p className="text-sm text-ink/60 mt-1">
                Reculez au maximum, téléphone à hauteur de poitrine, à l&apos;horizontale si possible. Le sol et les murs doivent être visibles.
              </p>
              <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
                <button onClick={() => cameraRef.current?.click()} className="btn-primary">Prendre une photo</button>
                <button onClick={() => galleryRef.current?.click()} className="btn-ghost text-forest">Importer une photo</button>
              </div>
            </div>
          )}

          <div className="mt-6">
            <p className="text-sm font-medium mb-2">Que voulez-vous faire ?</p>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ["complete", "Compléter ma pièce", "On garde vos meubles, on ajoute les nôtres"],
                  ["replace", "Tout remeubler", "On vide la pièce et on propose un ensemble complet"],
                ] as const
              ).map(([id, t, d]) => (
                <button
                  key={id}
                  onClick={() => setScope(id)}
                  className={`text-left rounded-2xl p-4 border-2 ${scope === id ? "border-forest bg-white" : "border-transparent bg-white/60"}`}
                >
                  <p className="font-medium text-sm">{t}</p>
                  <p className="text-xs text-ink/55 mt-0.5">{d}</p>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 2. MEUBLES */}
        <section className="min-w-0">
          <StepTitle n={2} title="Vos meubles" />
          <div className="mt-4 grid grid-cols-2 rounded-full bg-white p-1 text-sm">
            <button onClick={() => setMode("auto")} className={`rounded-full py-2.5 ${mode === "auto" ? "bg-forest text-cream" : ""}`}>✦ L&apos;IA compose</button>
            <button onClick={() => setMode("selection")} className={`rounded-full py-2.5 ${mode === "selection" ? "bg-forest text-cream" : ""}`}>Je choisis</button>
          </div>

          {mode === "auto" ? (
            <div className="mt-4 rounded-2xl bg-white p-5">
              <p className="text-sm text-ink/70">
                L&apos;IA mesure votre pièce, lit les couleurs du sol et des murs, puis choisit une composition harmonieuse dans la collection, à la bonne taille.
              </p>
              <label className="block mt-4 text-sm font-medium">
                Vos envies <span className="font-normal text-ink/50">(facultatif)</span>
              </label>
              <textarea
                value={wishes}
                onChange={(e) => setWishes(e.target.value)}
                maxLength={400}
                rows={3}
                placeholder="Ex. ambiance chaleureuse, canapé d'angle, tons verts et bois…"
                className="mt-2 w-full rounded-xl border border-forest/15 bg-cream/50 p-3 text-sm outline-none focus:border-forest"
              />
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {sel.map((s, i) => {
                const p = getProduct(s.slug)!;
                const min = Math.round((p.dims.w * 0.65) / 5) * 5;
                const max = Math.round((p.dims.w * 1.35) / 5) * 5;
                return (
                  <div key={s.slug} className="rounded-2xl bg-white p-3 flex gap-3">
                    <div className="relative h-20 w-24 shrink-0 rounded-lg overflow-hidden">
                      <ProductVisual p={p} finish={s.finish} size="thumb" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between gap-2">
                        <p className="font-serif text-lg leading-tight truncate">{displayName(p)}</p>
                        <button onClick={() => setSel(sel.filter((_, j) => j !== i))} className="text-ink/40 text-sm" aria-label="Retirer">✕</button>
                      </div>
                      <label className="flex items-center gap-2 text-xs text-ink/60 mt-1">
                        Longueur
                        <input type="range" min={min} max={max} step={5} value={s.w} onChange={(e) => update(i, { w: Number(e.target.value) })} className="flex-1 min-w-0" />
                        <span className="tabular-nums text-ink w-16 text-right whitespace-nowrap">{s.w} cm</span>
                      </label>
                      <div className="flex items-center justify-between gap-2 mt-2">
                        {hasFinishes(p.category) ? (
                          <div className="flex gap-1.5 flex-wrap">
                            {finishes.map((f) => (
                              <button
                                key={f.id}
                                title={f.label}
                                aria-label={f.label}
                                onClick={() => update(i, { finish: f.id })}
                                className={`h-5 w-5 rounded-full border ${s.finish === f.id ? "ring-2 ring-forest ring-offset-1" : "border-white shadow"}`}
                                style={{ background: f.color }}
                              />
                            ))}
                          </div>
                        ) : (
                          <span />
                        )}
                        {(p.category === "chaises" || p.category === "fauteuils" || p.category === "poufs-tabourets") && (
                          <div className="flex items-center gap-2 text-sm">
                            <button onClick={() => update(i, { qty: Math.max(1, s.qty - 1) })} className="h-6 w-6 rounded-full border border-forest/30" aria-label="Moins">−</button>
                            <span className="tabular-nums w-4 text-center">{s.qty}</span>
                            <button onClick={() => update(i, { qty: Math.min(12, s.qty + 1) })} className="h-6 w-6 rounded-full border border-forest/30" aria-label="Plus">+</button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              {sel.length < MAX_ITEMS && (
                <button onClick={() => setPicker(true)} className="w-full rounded-2xl border-2 border-dashed border-forest/25 py-5 text-forest font-medium">
                  + Ajouter un meuble ou une compo {sel.length > 0 && <span className="text-ink/40 font-normal">({sel.length}/{MAX_ITEMS})</span>}
                </button>
              )}
              {sel.length > 0 && <p className="text-[11px] text-ink/50">L&apos;IA peut ajuster une longueur si le meuble ne rentre pas, et vous le signalera.</p>}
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

      {/* RÉSULTAT */}
      <div ref={resultRef} className="scroll-mt-20">
        {photoTip && !loading && (
          <div className="mt-12 rounded-2xl bg-white border-2 border-brass/60 p-6 md:p-8">
            <p className="eyebrow text-brass">Photo à reprendre</p>
            <p className="font-serif text-2xl mt-2">{photoTip.issue}</p>
            <p className="text-ink/70 mt-2">{photoTip.tip}</p>
            <ul className="text-sm text-ink/60 mt-4 space-y-1">
              <li>· Placez-vous dans un angle ou à l&apos;entrée, et reculez au maximum</li>
              <li>· Téléphone à hauteur de poitrine, bien droit, en mode paysage</li>
              <li>· Le sol, les murs et la zone à meubler doivent être visibles en entier</li>
              <li>· De la lumière naturelle, pas de contre-jour</li>
            </ul>
            <div className="mt-5 flex flex-col sm:flex-row gap-3">
              <button onClick={() => cameraRef.current?.click()} className="btn-primary">Reprendre une photo</button>
              <button onClick={() => galleryRef.current?.click()} className="btn-ghost text-forest">Importer une autre photo</button>
            </div>
          </div>
        )}
        {loading && (
          <div className="mt-12 rounded-2xl overflow-hidden">
            <div className="aspect-[4/3] md:aspect-[16/9] shimmer grid place-items-center">
              <div className="text-center px-6">
                <p className="font-serif text-2xl text-forest">{LOADING_LINES[line]}</p>
                <p className="text-xs text-ink/50 mt-2">Environ 20 à 40 secondes</p>
              </div>
            </div>
          </div>
        )}
        {result && room && !loading && (
          <section className="mt-14">
            <p className="eyebrow text-forest">Votre ambiance</p>
            <h2 className="font-serif text-4xl mt-1">Le résultat</h2>
            {result.analysis && <p className="mt-3 text-ink/75 max-w-3xl leading-relaxed">{result.analysis}</p>}
            {result.warning && (
              <div className="mt-4 rounded-2xl bg-sand p-4 text-sm flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
                <p className="text-ink/80"><b>Rendu à améliorer.</b> {result.warning}</p>
                <button onClick={() => cameraRef.current?.click()} className="btn-ghost text-forest !py-2 shrink-0">Reprendre une photo</button>
              </div>
            )}
            <BeforeAfter before={room} after={result.image} />
            <p className="text-[11px] text-ink/50 mt-2">
              * Simulation d&apos;aménagement générée par IA, à titre indicatif. Les dimensions, matériaux, coûts et possibilités de fabrication sont confirmés par CoMiz au moment du devis.
            </p>

            <div className="mt-6 grid sm:grid-cols-3 gap-3">
              <Link
                href={`/projet?type=piece&source=simulation&items=${result.items.map((i) => `${getProduct(i.slug)!.ref}:${i.w}:${hasFinishes(getProduct(i.slug)!.category) ? i.finish : ""}:${i.qty}`).join(",")}`}
                className="btn-primary"
              >
                Demander un devis pour ce projet
              </Link>
              <button onClick={generate} className="btn-ghost text-forest">Générer une autre version</button>
              <a href={result.image} download="mon-interieur-comiz.png" className="btn-ghost text-forest">Télécharger l&apos;image</a>
            </div>
            <p className="text-sm mt-3">
              Une question sur cette composition ?{" "}
              <a href={whatsappLink(waText)} target="_blank" rel="noreferrer" className="underline text-forest">Envoyez-la sur WhatsApp</a>
            </p>

            <div className="mt-10 grid sm:grid-cols-2 md:grid-cols-3 gap-4">
              {result.items.map((i) => {
                const p = getProduct(i.slug)!;
                return (
                  <Link key={i.slug} href={`/produit/${p.slug}`} className="rounded-2xl bg-white p-3 flex gap-3">
                    <div className="relative h-20 w-24 shrink-0 rounded-lg overflow-hidden">
                      <ProductVisual p={p} finish={hasFinishes(p.category) ? i.finish : "origine"} size="thumb" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-serif text-lg leading-tight">
                        {i.qty > 1 ? `${i.qty} × ` : ""}
                        {displayName(p)}
                      </p>
                      <p className="text-xs text-ink/55">L {i.w} × P {i.d} × H {i.h} cm</p>
                      {i.reason && <p className="text-xs text-ink/70 mt-1 line-clamp-2">{i.reason}</p>}
                    </div>
                  </Link>
                );
              })}
            </div>
            <button
              onClick={() => {
                setSel(result.items.map((i) => ({ slug: i.slug, w: i.w, finish: i.finish, qty: i.qty })));
                setMode("selection");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="mt-4 text-sm underline underline-offset-4 text-forest"
            >
              Modifier cette composition (tailles, finitions, pièces…)
            </button>
          </section>
        )}
      </div>

      {picker && <Picker onAdd={addMany} onClose={() => setPicker(false)} taken={sel.map((s) => s.slug)} />}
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

type Tab = "compos" | CategorySlug;

function Picker({ onAdd, onClose, taken }: { onAdd: (items: { slug: string; qty?: number }[]) => void; onClose: () => void; taken: string[] }) {
  const [tab, setTab] = useState<Tab | null>(null);
  const title = tab === null ? "Que voulez-vous ajouter ?" : tab === "compos" ? "Compositions prêtes" : categories.find((c) => c.slug === tab)?.label;
  return (
    <div className="fixed inset-0 z-50 bg-ink/40 flex items-end md:items-center justify-center" onClick={onClose}>
      <div className="bg-cream w-full md:max-w-4xl max-h-[88vh] rounded-t-3xl md:rounded-3xl flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="p-5 pb-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {tab !== null && (
              <button onClick={() => setTab(null)} className="h-8 w-8 rounded-full bg-white grid place-items-center" aria-label="Retour">←</button>
            )}
            <p className="font-serif text-2xl">{title}</p>
          </div>
          <button onClick={onClose} className="text-ink/50 text-xl" aria-label="Fermer">✕</button>
        </div>

        <div className="overflow-y-auto px-5 pb-6">
          {tab === null && (
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <button onClick={() => setTab("compos")} className="col-span-2 md:col-span-5 rounded-2xl bg-forest text-cream p-4 text-left">
                <p className="font-serif text-xl">✦ Compositions prêtes</p>
                <p className="text-xs text-cream/70">Des ensembles déjà assortis : canapé, table basse, fauteuil, tapis…</p>
              </button>
              {categories.map((c) => {
                const cover = coverOf(c.slug);
                return (
                  <button key={c.slug} onClick={() => setTab(c.slug)} className="rounded-2xl bg-white p-2 text-left">
                    <div className="relative aspect-[4/3] rounded-lg overflow-hidden">
                      <ProductVisual p={cover} size="thumb" />
                    </div>
                    <p className="font-medium text-sm mt-1.5 px-1">{c.label}</p>
                    <p className="text-[11px] text-ink/50 px-1">{productsIn(c.slug).length} modèles</p>
                  </button>
                );
              })}
            </div>
          )}

          {tab === "compos" && (
            <div className="grid md:grid-cols-2 gap-3">
              {compositions.map((c) => (
                <button key={c.id} onClick={() => onAdd(c.items)} className="rounded-2xl bg-white p-3 text-left">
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
                  key={p.slug}
                  disabled={taken.includes(p.slug)}
                  onClick={() => onAdd([{ slug: p.slug }])}
                  className="text-left rounded-xl bg-white p-2 disabled:opacity-40"
                >
                  <div className="relative aspect-[4/3] rounded-lg overflow-hidden">
                    <ProductVisual p={p} size="thumb" />
                  </div>
                  <p className="font-serif mt-1 leading-tight">{displayName(p)}</p>
                  <p className="text-[11px] text-ink/50 line-clamp-1">{p.description}</p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
