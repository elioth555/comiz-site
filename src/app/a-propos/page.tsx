import Link from "next/link";
import { founders, publicRealisations as realisations } from "@/data/about";
import { whatsappLink } from "@/data/catalog";

export const metadata = { title: "À propos — CoMiz Furniture Supply" };

export default function AboutPage() {
  return (
    <>
      <section className="bg-forest text-cream">
        <div className="mx-auto max-w-5xl px-5 py-16 md:py-24">
          <p className="eyebrow text-brass">À propos</p>
          <h1 className="font-serif text-5xl md:text-6xl mt-3 leading-[1.05]">
            Votre partenaire pour meubler des intérieurs d&apos;exception.
          </h1>
          <p className="mt-6 text-cream/75 max-w-2xl leading-relaxed text-lg">
            Vous nous confiez une idée, une référence ou un projet entier. Nous trouvons l&apos;atelier, suivons la fabrication
            et livrons jusqu&apos;à chez vous ou jusqu&apos;au chantier. Design, personnalisation et sélection des matériaux, avec un seul interlocuteur.
          </p>
        </div>
      </section>

      {/* CIRCUIT */}
      <section className="mx-auto max-w-5xl px-5 pt-16">
        <p className="eyebrow text-forest">Un accès direct aux ateliers</p>
        <h2 className="font-serif text-4xl mt-2">Moins d&apos;intermédiaires, plus de maîtrise.</h2>
        <div className="mt-8 grid md:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-white p-6">
            <p className="text-sm text-ink/55">Circuit classique</p>
            <p className="mt-3 flex flex-wrap items-center gap-2 text-sm">
              {["Atelier", "Marque", "Importateur", "Showroom", "Vous"].map((s, i, a) => (
                <span key={s} className="flex items-center gap-2">
                  <span className="rounded-full bg-sand px-3 py-1">{s}</span>
                  {i < a.length - 1 && <span className="text-ink/30">→</span>}
                </span>
              ))}
            </p>
            <p className="text-sm text-ink/60 mt-4">Chaque étape ajoute un intermédiaire entre vous et l&apos;atelier.</p>
          </div>
          <div className="rounded-2xl bg-sage p-6">
            <p className="text-sm text-forest">Avec CoMiz</p>
            <p className="mt-3 flex flex-wrap items-center gap-2 text-sm">
              {["Atelier", "CoMiz", "Vous"].map((s, i, a) => (
                <span key={s} className="flex items-center gap-2">
                  <span className={`rounded-full px-3 py-1 ${s === "CoMiz" ? "bg-forest text-cream" : "bg-white"}`}>{s}</span>
                  {i < a.length - 1 && <span className="text-forest/40">→</span>}
                </span>
              ))}
            </p>
            <p className="text-sm text-ink/70 mt-4">Un suivi direct de l&apos;atelier jusqu&apos;à chez vous. Devis établi pièce par pièce.</p>
          </div>
        </div>
        <div className="mt-8 grid sm:grid-cols-3 gap-4">
          {[
            ["La même finition", "Bois massif, pierre naturelle, laiton, beaux tissus : le niveau des grandes marques."],
            ["Un budget qui va plus loin", "Assez pour meubler une pièce, un appartement, ou un projet entier."],
            ["Un interlocuteur unique", "Du premier échange à la livraison, une seule personne suit votre projet."],
          ].map(([t, d]) => (
            <div key={t} className="rounded-2xl bg-white p-5">
              <p className="font-serif text-xl">{t}</p>
              <p className="text-sm text-ink/65 mt-1">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SUR MESURE */}
      <section className="mx-auto max-w-5xl px-5 pt-16">
        <p className="eyebrow text-forest">Sur mesure</p>
        <h2 className="font-serif text-4xl mt-2">Vous l&apos;imaginez. Nous le faisons fabriquer.</h2>
        <p className="mt-3 text-ink/70 max-w-2xl">
          Envoyez une inspiration, un croquis ou un plan. Nous trouvons l&apos;atelier adapté, ajustons la pièce à votre espace
          et validons chaque détail avec vous avant la production.
        </p>
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            ["Dimensions", "Au centimètre près"],
            ["Matériaux", "Bois, marbre, travertin, laiton"],
            ["Finitions", "Teintes, laques, textures"],
            ["Tissus", "Bouclette, velours, lin, cuir"],
          ].map(([t, d]) => (
            <div key={t} className="rounded-2xl bg-white p-4">
              <p className="font-medium">{t}</p>
              <p className="text-xs text-ink/60 mt-0.5">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {realisations.length > 0 && (
        <>
      {/* RÉALISATIONS */}
      <section className="mx-auto max-w-6xl px-5 pt-16">
        <p className="eyebrow text-forest">Réalisations</p>
        <h2 className="font-serif text-4xl mt-2">Des pièces qui font la pièce.</h2>
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-3">
          {realisations.map((r) => (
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
      </section>

        </>
      )}

      {/* POUR QUI + PROCESS */}
      <section className="mx-auto max-w-5xl px-5 pt-16 grid md:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-white p-7">
          <p className="eyebrow text-forest">Pour qui</p>
          <ul className="mt-4 space-y-3 text-sm">
            <li><b>Particuliers</b> · <span className="text-ink/65">votre intérieur, pièce par pièce ou en entier.</span></li>
            <li><b>Architectes</b> · <span className="text-ink/65">vos dessins deviennent des pièces réelles.</span></li>
            <li><b>Architectes d&apos;intérieur</b> · <span className="text-ink/65">un sourcing fidèle à la palette du projet.</span></li>
            <li><b>Promoteurs</b> · <span className="text-ink/65">l&apos;ameublement à l&apos;échelle du programme.</span></li>
          </ul>
        </div>
        <div className="rounded-3xl bg-sage p-7">
          <p className="eyebrow text-forest">Comment ça marche</p>
          <ol className="mt-4 space-y-3 text-sm">
            {[
              ["Brief", "références, plans, quantités, budget et délais"],
              ["Devis et échantillons", "prix détaillé pièce par pièce, matières validées"],
              ["Fabrication suivie", "plans techniques validés, contrôle avant départ"],
              ["Livraison", "transport international et douane gérés"],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-3">
                <span className="font-serif text-xl text-forest w-5">{i + 1}</span>
                <span><b>{t}</b> · <span className="text-ink/65">{d}</span></span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ÉQUIPE */}
      <section className="mx-auto max-w-5xl px-5 pt-16">
        <p className="eyebrow text-forest">Qui sommes-nous</p>
        <h2 className="font-serif text-4xl mt-2">Deux interlocuteurs, du premier échange à la livraison.</h2>
        <p className="mt-3 text-ink/70 max-w-2xl">
          CoMiz a été fondée par Elioth Mizrahi et Joseph Cohen. Avec un réseau d&apos;ateliers et de partenaires logistiques,
          nous avons déjà importé et meublé plusieurs appartements en France, et nous suivons personnellement chaque projet,
          en France, en Espagne, en Israël et dans toute l&apos;Europe, depuis notre bureau de Dubaï.
        </p>
        <div className="mt-8 grid sm:grid-cols-2 gap-4">
          {founders.map((f) => (
            <div key={f.name} className="rounded-2xl bg-white p-5 flex items-center gap-4">
              <div className="h-16 w-16 rounded-full bg-forest text-cream grid place-items-center font-serif text-2xl shrink-0">{f.initials}</div>
              <div className="min-w-0">
                <p className="font-serif text-2xl leading-tight">{f.name}</p>
                <p className="text-xs text-ink/55">{f.role}</p>
                <a href={`https://wa.me/${f.wa}`} target="_blank" rel="noreferrer" className="text-sm text-forest underline underline-offset-4">
                  WhatsApp · {f.phone}
                </a>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 rounded-2xl bg-white p-5 text-sm text-ink/70">
          <b className="text-ink">Bureau :</b> Ubora Office Tower, Business Bay, Dubaï · <a href="mailto:contact@comizglobal.com" className="underline">contact@comizglobal.com</a> · Devis gratuit
        </div>
        <div className="mt-8 flex flex-col sm:flex-row gap-3">
          <a href={whatsappLink("Bonjour CoMiz, j'aimerais parler de mon projet.")} target="_blank" rel="noreferrer" className="btn-primary">
            Parler de mon projet
          </a>
          <Link href="/mon-salon" className="btn-ghost text-forest">✦ Essayer nos meubles chez moi</Link>
        </div>
      </section>
    </>
  );
}
