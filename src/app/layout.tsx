import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";


const SITE = "https://www.comizglobal.com";
const DESC =
  "CoMiz Furniture Supply : mobilier haut de gamme personnalisable et sur mesure, fabriqué par des ateliers sélectionnés. Canapés, fauteuils, tables, lits, tapis — devis, contrôle qualité et livraison en France, en Europe et en Israël.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "CoMiz Furniture Supply — Mobilier haut de gamme sur mesure",
  description: DESC,
  applicationName: "CoMiz Furniture Supply",
  keywords: ["CoMiz", "CoMiz Global", "CoMiz Furniture Supply", "mobilier sur mesure", "canapé sur mesure", "mobilier haut de gamme", "aménagement d'intérieur", "fabrication de meubles"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: SITE,
    siteName: "CoMiz Furniture Supply",
    title: "CoMiz Furniture Supply — Mobilier haut de gamme sur mesure",
    description: DESC,
  },
  twitter: { card: "summary_large_image", title: "CoMiz Furniture Supply", description: DESC },
  robots: { index: true, follow: true },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE}/#organization`,
      name: "CoMiz Furniture Supply",
      alternateName: ["CoMiz", "CoMiz Global"],
      url: SITE,
      logo: `${SITE}/icon.png`,
      email: "contact@comizglobal.com",
      telephone: "+33756858035",
      address: { "@type": "PostalAddress", streetAddress: "Ubora Office Tower, Business Bay", addressLocality: "Dubai", addressCountry: "AE" },
    },
    { "@type": "WebSite", "@id": `${SITE}/#website`, url: SITE, name: "CoMiz Furniture Supply", alternateName: "CoMiz", inLanguage: "fr-FR", publisher: { "@id": `${SITE}/#organization` } },
  ],
};

export const viewport: Viewport = {
  themeColor: "#0f3d2e",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="min-h-screen flex flex-col">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
