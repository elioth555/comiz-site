import Link from "next/link";
import { ChinaMediaSection, ContactBand, ProcessSteps } from "@/components/Sections";

export const metadata = {
  title: "Comment ça marche — CoMiz Furniture Supply",
  description: "De l'échange sur votre projet à la livraison : devis, validation des finitions, fabrication suivie, contrôle qualité et expédition.",
};

export default function CommentCaMarchePage() {
  return (
    <>
      <div className="mx-auto max-w-7xl px-5 pt-12">
        <p className="eyebrow text-forest">Comment ça marche</p>
        <h1 className="font-serif text-5xl md:text-6xl mt-2 leading-[1.05] max-w-3xl">Un seul interlocuteur, de la conception à la livraison</h1>
        <p className="text-ink/70 mt-4 max-w-2xl">
          Nous travaillons directement avec des ateliers que nous sélectionnons en Chine. Notre rôle : choisir le bon fabricant pour chaque pièce,
          valider les finitions avec vous, suivre la fabrication et contrôler les meubles avant leur expédition.
        </p>

        <div className="mt-10">
          <ProcessSteps />
        </div>
        <p className="text-sm text-ink/60 mt-4">
          Le montage et les conditions de livraison (délais, étage, accès, installation) sont détaillés dans votre devis.
        </p>

        <section className="mt-16 grid md:grid-cols-2 gap-6">
          <div className="rounded-3xl bg-white p-7">
            <p className="eyebrow text-forest">Notre travail en Chine</p>
            <h2 className="font-serif text-3xl mt-2">Ce que nous faisons pour vous</h2>
            <ul className="mt-4 space-y-3 text-ink/75 text-sm">
              <li><b className="text-ink">Sélection des ateliers.</b> Nous qualifions les fabricants sur place : savoir-faire, matériaux, capacité, fiabilité.</li>
              <li><b className="text-ink">Validation des finitions.</b> Échantillons de tissus, bois, pierres et coloris avant de lancer la fabrication.</li>
              <li><b className="text-ink">Suivi de fabrication.</b> Points d&apos;étape et photos pendant la production.</li>
              <li><b className="text-ink">Contrôle avant expédition.</b> Dimensions, finitions et emballage vérifiés avant le départ.</li>
            </ul>
          </div>
          <div className="rounded-3xl bg-sage p-7">
            <p className="eyebrow text-forest">✦ Simulation d&apos;aménagement</p>
            <h2 className="font-serif text-3xl mt-2">Visualisez avant de décider</h2>
            <p className="text-ink/70 mt-3 text-sm">
              Prenez votre pièce en photo : notre IA y installe les meubles choisis, à l&apos;échelle. C&apos;est une simulation : les dimensions, matériaux,
              coûts et possibilités de fabrication sont confirmés par CoMiz au moment du devis.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/mon-salon" className="btn-primary">✦ Simuler dans ma pièce</Link>
              <Link href="/projet" className="btn-ghost text-forest">Créer mon projet</Link>
            </div>
          </div>
        </section>

        <ChinaMediaSection />
      </div>
      <ContactBand />
    </>
  );
}
