import type { Metadata } from "next";
import localFont from "next/font/local";
import { HashScroll } from "@/components/caos/HashScroll";
import { Analisi, Apertura, Contatti22, CosaFacciamo, PerChi } from "@/components/casa/Casa";
import "@/components/casa/casa.css";
import { pageMetadata } from "@/lib/seo";

// Titoli della home: Archivo, la stessa famiglia del marchio, un po' più larga e meno pesante (11 KB, solo latino)
const archivoCasa = localFont({
  src: "../assets/fonts/ArchivoSemiExpanded-620-latin.woff2",
  weight: "620",
  variable: "--font-casa",
  display: "swap",
  fallback: ["Arial", "sans-serif"],
});

export const metadata: Metadata = pageMetadata({
  title: "LIMITLESS | Siti web, video e automazioni a Pavia e Milano",
  description:
    "Siti web, video, automazioni e gestionali per piccole attività. Di persona a Pavia, Lodi, Piacenza e Milano, online in tutta Italia. Analisi gratuita.",
  path: "/",
});

/**
 * Home del 22/12: 1 apertura con lo spot nell'inquadratura · 2 cosa facciamo (#prodotti) · 3 per chi (#lavori) ·
 * 4 analisi gratuita (#analisi) · 5 contatti (#contatti, #prenota).
 * La home di prima è ancora nel codice: HeroCaos, caos.css e caos/SezioniHome.
 */
export default function Home() {
  return (
    <div className={`casa ${archivoCasa.variable}`}>
      <HashScroll />
      <Apertura />
      <CosaFacciamo />
      <PerChi />
      <Analisi />
      <Contatti22 />
    </div>
  );
}
