import Link from "next/link";
import { whatsappLink } from "@/data/catalog";
import { NAV } from "@/data/nav";

export function Footer() {
  return (
    <footer className="bg-forest-deep text-cream/80 mt-24">
      <div className="mx-auto max-w-7xl px-5 py-14 grid gap-10 md:grid-cols-4">
        <div className="md:col-span-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-cream.png" alt="CoMiz Furniture Supply" className="h-14 w-auto" />
          <p className="mt-3 max-w-md text-sm leading-relaxed">
            Mobilier personnalisable et aménagement d&apos;intérieur, de la conception à la livraison. Sélection des ateliers,
            validation des finitions, suivi de fabrication et contrôle avant expédition.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/projet" className="btn-primary !bg-cream !text-forest">Créer mon projet</Link>
            <a href={whatsappLink("Bonjour CoMiz, j'aimerais des informations.")} className="btn-ghost text-cream" target="_blank" rel="noreferrer">
              WhatsApp
            </a>
          </div>
        </div>
        <div>
          <p className="eyebrow text-brass mb-4">Navigation</p>
          <ul className="space-y-2 text-sm">
            {NAV.map((l) => (
              <li key={l.href}><Link href={l.href} className="hover:text-cream">{l.label}</Link></li>
            ))}
            <li><Link href="/mon-salon" className="hover:text-cream">Simuler dans ma pièce ✦</Link></li>
          </ul>
        </div>
        <div>
          <p className="eyebrow text-brass mb-4">Contact</p>
          <ul className="space-y-2 text-sm">
            <li><a href="mailto:contact@comizglobal.com" className="hover:text-cream">contact@comizglobal.com</a></li>
            <li><a href={whatsappLink("Bonjour CoMiz !")} target="_blank" rel="noreferrer" className="hover:text-cream">WhatsApp +33 7 56 85 80 35</a></li>
            <li>Ubora Tower, Business Bay, Dubaï</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-cream/10">
        <p className="mx-auto max-w-7xl px-5 py-5 text-xs text-cream/50">
          © {new Date().getFullYear()} CoMiz Global. Visuels, aperçus 3D et simulations IA non contractuels : dimensions, matériaux, coûts et
          faisabilité sont confirmés par CoMiz au moment du devis.
        </p>
      </div>
    </footer>
  );
}
