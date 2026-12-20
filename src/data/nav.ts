/** Portfolio completo: sito separato (repo limitless-portfolio). */
export const PORTFOLIO_URL = "https://limitless-portfolio.vercel.app";

/** Calendario delle chiamate (LIMITLESS OS): limitlessmedia.it/prenota rimanda lì, quindi si apre con un link normale. */
export const PRENOTA_URL = "/prenota";

/** Menu del 12/11: l'HUB è uno dei prodotti. Le voci con # portano alle sezioni della home. */
export const NAV = [
  { href: "/#prodotti", label: "Prodotti" },
  { href: "/#lavori", label: "Lavori" },
  { href: "/hub", label: "HUB" },
  { href: "/analisi-gratuita", label: "Analisi gratuita" },
  { href: PRENOTA_URL, label: "Prenota" },
  { href: "/#contatti", label: "Contatti" },
];

/** Pagine di approfondimento, elencate nel piè di pagina. */
export const PAGINE = [
  { href: "/servizi", label: "Servizi" },
  { href: "/lavori", label: "Tutti i lavori" },
  { href: "/reparto", label: "Hub Reparto" },
  { href: "/impianti", label: "Planning per impianti" },
  { href: "/settori/siti-web-attivita-locali-pavia", label: "Siti per attività locali" },
  { href: "/settori/video-cantine-oltrepo-pavese", label: "Spot per cantine dell'Oltrepò" },
  { href: "/contatti", label: "Pagina contatti" },
];
