import Link from "next/link";
import { whatsappLink } from "@/data/catalog";
import { ProcessSteps } from "@/components/Sections";

export const metadata = {
  title: "Professionnels — CoMiz Furniture Supply",
  description: "Architectes d'intérieur, décorateurs, investisseurs : sourcing, fabrication sur mesure et suivi de vos projets d'ameublement.",
};

const PROFILS = [
  ["Architectes d'intérieur", "Vos dessins et vos plans deviennent des pièces réelles, fidèles à la palette du projet."],
  ["Décorateurs", "Un catalogue personnalisable et des pièces sur mesure pour compléter vos ambiances."],
  ["Investisseurs et promoteurs", "L'ameublement de logements locatifs, de résidences ou de programmes, en volume."],
];

export default function ProfessionnelsPage() {
  return (
    <>
      <div className="mx-auto max-w-7xl px-5 pt-12">
        <p className="eyebrow text-forest">Professionnels</p>
        <h1 className="font-serif text-5xl md:text-6xl mt-2 leading-[1.05] max-w-3xl">Votre partenaire d&apos;ameublement, du plan au chantier</h1>
        <p className="text-ink/70 mt-4 max-w-2xl">
          Plans, matériaux, volumes, délais, suivi : parlons de votre projet. Les tarifs et conditions professionnelles sont définis au cas par cas,
          selon les pièces, les quantités et le lieu de livraison.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/projet?profil=pro&type=logement" className="btn-primary">Présenter un projet</Link>
          <a href={whatsappLink("Bonjour CoMiz, je suis professionnel et j'aimerais discuter d'un projet.")} target="_blank" rel="noreferrer" className="btn-ghost text-forest">
            Échanger sur WhatsApp
          </a>
        </div>

        <div className="mt-14 grid md:grid-cols-3 gap-4">
          {PROFILS.map(([t, d]) => (
            <div key={t} className="rounded-2xl bg-white p-6">
              <p className="font-serif text-2xl">{t}</p>
              <p className="text-sm text-ink/65 mt-2">{d}</p>
            </div>
          ))}
        </div>

        <div className="mt-14 rounded-3xl bg-white p-7 md:p-10 grid md:grid-cols-2 gap-8">
          <div>
            <h2 className="font-serif text-3xl">Ce que nous étudions avec vous</h2>
            <ul className="mt-4 space-y-2 text-ink/75">
              <li>· Plans, élévations et dimensions</li>
              <li>· Matériaux, échantillons et finitions</li>
              <li>· Volumes, lotissement par logement ou par pièce</li>
              <li>· Calendrier, points de suivi et réception</li>
              <li>· Transport, douane et livraison sur site</li>
            </ul>
          </div>
          <div>
            <h2 className="font-serif text-3xl">Comment on avance</h2>
            <p className="text-ink/70 mt-4">
              Un premier échange pour comprendre le projet, puis un devis détaillé par pièce. Échantillons et plans validés avant fabrication,
              suivi de production et contrôle avant expédition.
            </p>
            <Link href="/projet?profil=pro" className="btn-primary mt-6">Prendre contact</Link>
          </div>
        </div>

        <div className="mt-14">
          <h2 className="font-serif text-3xl mb-6">Le déroulement</h2>
          <ProcessSteps />
        </div>
      </div>
    </>
  );
}
