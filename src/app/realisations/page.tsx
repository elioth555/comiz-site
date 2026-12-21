import { notFound } from "next/navigation";
import { publicRealisations } from "@/data/about";
import { ContactBand } from "@/components/Sections";

export const metadata = { title: "Nos réalisations — CoMiz Furniture Supply" };

/** Rubrique publique dès qu'une réalisation vérifiée existe (voir src/data/about.ts). */
export default function RealisationsPage() {
  if (publicRealisations.length === 0) notFound();
  return (
    <>
      <div className="mx-auto max-w-7xl px-5 pt-12">
        <p className="eyebrow text-forest">Nos réalisations</p>
        <h1 className="font-serif text-5xl mt-2">Des intérieurs meublés par CoMiz</h1>
        <div className="mt-10 grid grid-cols-2 md:grid-cols-3 gap-3">
          {publicRealisations.map((r) => (
            <figure key={r.src} className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-sand">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={r.src} alt={r.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
              <figcaption className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/60 to-transparent text-cream">
                <p className="font-serif text-lg leading-tight">{r.title}</p>
                <p className="text-[11px] text-cream/75">{r.place}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
      <ContactBand />
    </>
  );
}
