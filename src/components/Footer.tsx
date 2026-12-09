import Link from "next/link";
import { categories, whatsappLink } from "@/data/catalog";

export function Footer() {
  return (
    <footer className="bg-forest-deep text-cream/80 mt-24">
      <div className="mx-auto max-w-7xl px-5 py-14 grid gap-10 md:grid-cols-4">
        <div className="md:col-span-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-cream.png" alt="CoMiz Furniture Supply" className="h-14 w-auto" />
          <p className="mt-3 max-w-md text-sm leading-relaxed">
            Le mobilier des grandes maisons, sans leurs marges. Fabrication sur mesure dans nos ateliers partenaires,
            suivi de production, contrôle qualité et livraison en France, en Espagne, en Israël et partout en Europe.
          </p>
          <a href={whatsappLink("Bonjour CoMiz, j'aimerais des informations sur votre collection.")} className="btn-ghost mt-6 text-cream" target="_blank" rel="noreferrer">
            Nous écrire sur WhatsApp
          </a>
        </div>
        <div>
          <p className="eyebrow text-brass mb-4">Collection</p>
          <ul className="space-y-2 text-sm">
            {categories.map((c) => (
              <li key={c.slug}><Link href={`/collection/${c.slug}`} className="hover:text-cream">{c.label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow text-brass mb-4">Contact</p>
          <ul className="space-y-2 text-sm">
            <li><a href="https://comizglobal.com" className="hover:text-cream">comizglobal.com</a></li>
            <li><a href="mailto:contact@comizglobal.com" className="hover:text-cream">contact@comizglobal.com</a></li>
            <li>Ubora Tower, Business Bay, Dubaï</li>
            <li><Link href="/mon-salon" className="hover:text-cream">Essayer chez moi ✦</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-cream/10">
        <p className="mx-auto max-w-7xl px-5 py-5 text-xs text-cream/50">
          © {new Date().getFullYear()} CoMiz Global. Visuels, aperçus 3D et simulations IA non contractuels : coloris, proportions et finitions réels peuvent différer.
        </p>
      </div>
    </footer>
  );
}
