import type { Metadata } from "next";
import { azienda } from "@/data/azienda";
import { clean } from "@/lib/placeholder";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.limitlessmedia.it").replace(/\/$/, "");
export const ALLOW_INDEXING = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";
export const SITE_NAME = "LIMITLESS";

/** Metadati di pagina: titolo ≤ 60, description ≤ 155, canonical, OG e Twitter. */
export function pageMetadata({
  title,
  description,
  path,
  absoluteTitle = true,
}: {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
}): Metadata {
  const desc = clean(description);
  if (process.env.NODE_ENV !== "production") {
    if (title.length > 60) console.warn(`[seo] titolo > 60 caratteri (${title.length}): ${title}`);
    if (desc.length > 155) console.warn(`[seo] description > 155 caratteri (${desc.length}): ${path}`);
  }
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description: desc,
    alternates: { canonical: path },
    openGraph: {
      title,
      description: desc,
      url: path,
      siteName: SITE_NAME,
      locale: "it_IT",
      type: "website",
    },
    twitter: { card: "summary_large_image", title, description: desc },
  };
}

/** Servizi principali (JSON-LD): nome e pagina di riferimento. Niente prezzi qui: stanno in /servizi. */
const SERVIZI_PRINCIPALI = [
  { name: "Siti web", path: "/settori/siti-web-attivita-locali-pavia" },
  { name: "Spot e video promozionali", path: "/servizi" },
  { name: "Video walk tour", path: "/servizi" },
  { name: "Gestionali su misura (HUB)", path: "/hub" },
  { name: "Automazioni", path: "/servizi" },
];

/** Zone servite di persona, come le cerca la gente; online tutta Italia. */
const AREA_SERVED = [
  ...["Pavia", "Lodi", "Piacenza", "Milano"].map((name) => ({ "@type": "City", name })),
  ...["Provincia di Pavia", "Provincia di Lodi", "Provincia di Piacenza", "Città metropolitana di Milano"].map((name) => ({ "@type": "AdministrativeArea", name })),
  { "@type": "Country", name: "Italia" },
];

/** Briciole di pane (BreadcrumbList) di una sottopagina: Home > ... > pagina. */
export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  const all = [{ name: "Home", path: "/" }, ...items];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: `${SITE_URL}${it.path === "/" ? "" : it.path}`,
    })),
  };
}

/** JSON-LD dell'organizzazione: Organization + WebSite + ProfessionalService (indirizzo: solo comune e provincia). */
export function organizationJsonLd() {
  // solo i profili linkati nel sito (Instagram e TikTok, sezione contatti della home)
  const sameAs = [azienda.instagram.url, azienda.tiktok.url];
  const telephone = azienda.telefono.replace(/\s/g, "");
  const address = {
    "@type": "PostalAddress",
    addressLocality: azienda.sede.comune,
    addressRegion: azienda.sede.provincia,
    addressCountry: azienda.sede.paese,
  };
  const logo = { "@type": "ImageObject", url: `${SITE_URL}/brand/logo.png` };
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        legalName: azienda.ragioneSociale,
        vatID: azienda.vatID,
        url: SITE_URL,
        logo: { ...logo, width: 512, height: 512 },
        email: azienda.email,
        telephone,
        address,
        sameAs,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        inLanguage: "it-IT",
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "ProfessionalService",
        "@id": `${SITE_URL}/#service`,
        name: SITE_NAME,
        legalName: azienda.ragioneSociale,
        vatID: azienda.vatID,
        url: SITE_URL,
        logo,
        image: `${SITE_URL}/opengraph-image.jpg`,
        description:
          "Siti web, spot e video promozionali, video walk tour, automazioni e gestionali su misura (HUB) per aziende e attività di Pavia, Lodi, Piacenza e Milano; online in tutta Italia. Consulenza e preventivo gratuiti.",
        telephone,
        email: azienda.email,
        address,
        areaServed: AREA_SERVED,
        knowsAbout: ["Gestionale su misura", "Realizzazione siti web", "Video aziendali", "Spot pubblicitari", "Video walk tour", "Video tour immobiliari", "Automazioni per piccole attività"],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Servizi",
          itemListElement: SERVIZI_PRINCIPALI.map((s) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: s.name, url: `${SITE_URL}${s.path}`, provider: { "@id": `${SITE_URL}/#organization` } },
          })),
        },
        contactPoint: { "@type": "ContactPoint", telephone, contactType: "customer service", availableLanguage: "Italian" },
        priceRange: "€",
        parentOrganization: { "@id": `${SITE_URL}/#organization` },
        sameAs,
      },
    ],
  };
}
