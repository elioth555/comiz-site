import Link from "next/link";
import { getProduct } from "@/data/catalog";
import { ProductVisual } from "@/components/ProductVisual";
import { ContactBand, OfferLevels } from "@/components/Sections";

export const metadata = {
  title: "Mobilier sur mesure — CoMiz Furniture Supply",
  description: "Standard, personnalisé ou sur-mesure intégral : dimensions, tissus, matériaux et finitions adaptés à votre intérieur.",
};

const OPTIONS = [
  ["Dimensions", "Longueur, profondeur, hauteur, angle ou module supplémentaire."],
  ["Tissus et cuirs", "Bouclette, velours, lin, cuir : couleurs et textures au choix."],
  ["Bois, pierres et métaux", "Noyer, chêne, marbre, travertin, laiton, acier."],
  ["Finitions", "Teintes, laques, coutures, piètements."],
];

export default function SurMesurePage() {
  const a = getProduct("cmz-012")!;
  return (
    <>
      <section className="mx-auto max-w-7xl px-5 pt-12 grid md:grid-cols-2 gap-10 items-center">
        <div>
          <p className="eyebrow text-forest">Mobilier sur mesure</p>
          <h1 className="font-serif text-5xl md:text-6xl mt-2 leading-[1.05]">Un meuble pensé pour votre intérieur</h1>
          <p className="text-ink/70 mt-4 max-w-lg">
            Partez d&apos;un modèle de la collection et adaptez-le, ou confiez-nous une création à partir d&apos;un besoin, d&apos;un dessin ou de vos dimensions.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/projet?type=meuble&niveau=sur-mesure" className="btn-primary">Décrire mon besoin</Link>
            <Link href="/collection" className="btn-ghost text-forest">Partir d&apos;un modèle</Link>
          </div>
        </div>
        <div className="relative aspect-[4/3] rounded-2xl overflow-hidden shadow-[0_30px_60px_-30px_rgba(15,61,46,0.35)]">
          <ProductVisual p={a} size="large" eager />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-16">
        <h2 className="font-serif text-4xl">Trois niveaux de personnalisation</h2>
        <div className="mt-8"><OfferLevels /></div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-16">
        <h2 className="font-serif text-4xl">Ce que l&apos;on peut adapter</h2>
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
          {OPTIONS.map(([t, d]) => (
            <div key={t} className="rounded-2xl bg-white p-5">
              <p className="font-medium">{t}</p>
              <p className="text-sm text-ink/60 mt-1">{d}</p>
            </div>
          ))}
        </div>
        <p className="text-sm text-ink/60 mt-4">
          Les options possibles dépendent du modèle et de l&apos;atelier : chaque demande est étudiée et confirmée au devis, avec plans et échantillons avant fabrication.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-16">
        <div className="rounded-3xl bg-white p-7 md:p-10">
          <h2 className="font-serif text-3xl">Pour un sur-mesure intégral, envoyez-nous…</h2>
          <ul className="mt-4 grid sm:grid-cols-2 gap-2 text-ink/75">
            <li>· une photo d&apos;inspiration ou un croquis</li>
            <li>· les dimensions de l&apos;espace (même approximatives)</li>
            <li>· un plan ou une photo de la pièce</li>
            <li>· les matières et couleurs qui vous plaisent</li>
          </ul>
          <Link href="/projet?type=meuble&niveau=sur-mesure" className="btn-primary mt-6">Envoyer ma demande</Link>
        </div>
      </section>

      <ContactBand />
    </>
  );
}
