import Link from "next/link";
import { getProduct } from "@/data/catalog";
import { ProductVisual } from "./ProductVisual";

export type HeroVariant = "vert" | "creme" | "degrade" | "photo";

export const HERO_VARIANTS: { id: HeroVariant; label: string }[] = [
  { id: "vert", label: "Vert (actuel)" },
  { id: "creme", label: "Crème" },
  { id: "degrade", label: "Dégradé" },
  { id: "photo", label: "Photo" },
];

const STYLES: Record<HeroVariant, { section: React.CSSProperties; dark: boolean }> = {
  vert: { section: { background: "#0f3d2e" }, dark: true },
  creme: {
    section: {
      background:
        "radial-gradient(ellipse 60% 80% at 85% 40%, rgba(143,165,143,0.35) 0%, rgba(143,165,143,0) 70%), linear-gradient(180deg, #f6f3ec 0%, #ebe5d8 100%)",
    },
    dark: false,
  },
  degrade: {
    section: {
      background:
        "radial-gradient(ellipse 90% 90% at 0% 0%, #0f3d2e 0%, #1d5a45 45%, rgba(29,90,69,0) 80%), linear-gradient(135deg, #1d5a45 0%, #8fa58f 60%, #dfe8e0 100%)",
    },
    dark: true,
  },
  photo: {
    section: {
      backgroundImage:
        "linear-gradient(90deg, rgba(246,243,236,0.97) 0%, rgba(246,243,236,0.9) 38%, rgba(246,243,236,0.2) 70%, rgba(246,243,236,0) 100%), url(https://www.comizglobal.com/img/living-sea.jpg)",
      backgroundSize: "cover",
      backgroundPosition: "center 60%",
    },
    dark: false,
  },
};

export function Hero({ variant }: { variant: HeroVariant }) {
  const { section, dark } = STYLES[variant];
  const hero = getProduct("cmz-012")!;
  const heroSmall = getProduct("cmz-040")!;
  return (
    <section style={section} className={`overflow-hidden ${dark ? "text-cream" : "text-ink"} ${variant === "photo" ? "hero-photo" : ""}`}>
      <div className={`mx-auto max-w-7xl px-5 pt-12 pb-16 md:py-24 grid gap-10 items-center ${variant === "photo" ? "md:grid-cols-[1.1fr_1fr] md:min-h-[560px]" : "md:grid-cols-2"}`}>
        <div>
          <p className="eyebrow text-brass">Mobilier haut de gamme · fabriqué en Chine · sur mesure</p>
          <h1 className={`font-serif text-5xl md:text-7xl leading-[1.02] mt-4 ${dark ? "" : "text-forest"}`}>
            Achetez votre mobilier en Chine. <em className={dark ? "text-sage" : "text-forest-soft"}>On s&apos;occupe de tout.</em>
          </h1>
          <p className={`mt-6 max-w-lg leading-relaxed ${dark ? "text-cream/80" : "text-ink/70"}`}>
            Le niveau de finition des grandes marques, au prix de l&apos;atelier. Nous choisissons l&apos;usine, suivons la fabrication,
            contrôlons la qualité et livrons chez vous. Vous n&apos;avez qu&apos;un seul interlocuteur.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {dark ? (
              <>
                <Link href="/collection" className="btn-primary !bg-cream !text-forest hover:!bg-sage">Voir la collection</Link>
                <Link href="/mon-salon" className="btn-ghost text-cream">✦ Essayer chez moi</Link>
              </>
            ) : (
              <>
                <Link href="/collection" className="btn-primary">Voir la collection</Link>
                <Link href="/mon-salon" className="btn-ghost text-forest">✦ Essayer chez moi</Link>
              </>
            )}
          </div>
        </div>
        {variant !== "photo" && (
          <div className="relative">
            <div className={`relative aspect-[4/3] rounded-2xl overflow-hidden ${dark ? "" : "shadow-[0_30px_60px_-30px_rgba(15,61,46,0.35)]"}`}>
              <ProductVisual p={hero} size="large" eager />
            </div>
            <div className="absolute -bottom-6 -left-4 md:-left-10 w-36 md:w-48 aspect-square rounded-2xl shadow-xl overflow-hidden">
              <ProductVisual p={heroSmall} size="thumb" eager />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/** Sélecteur visible uniquement sur la version de test */
export function HeroSwitcher({ current }: { current: HeroVariant }) {
  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 rounded-full bg-ink/90 text-cream text-xs md:text-sm p-1 flex gap-1 shadow-2xl">
      <span className="hidden md:inline px-3 py-1.5 text-cream/60">Fond de l&apos;accueil :</span>
      {HERO_VARIANTS.map((v) => (
        <Link
          key={v.id}
          href={`/?fond=${v.id}`}
          scroll={false}
          className={`rounded-full px-3 py-1.5 whitespace-nowrap ${current === v.id ? "bg-cream text-ink" : "hover:bg-cream/10"}`}
        >
          {v.label}
        </Link>
      ))}
    </div>
  );
}
