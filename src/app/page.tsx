import type { Metadata } from "next";
import "./caos.css";
import { HashScroll } from "@/components/caos/HashScroll";
import { HeroCaos } from "@/components/caos/HeroCaos";
import { AnalisiGratuita, ComeSiParte, Contatti, DueLati, HubBreve, Lavori, Prenota, Prodotti, QuizSezione } from "@/components/caos/SezioniHome";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "LIMITLESS | Siti web, video e automazioni a Pavia e Milano",
  description:
    "Siti web, video, automazioni e gestionali per piccole attività. Di persona a Pavia, Lodi, Piacenza e Milano, online in tutta Italia. Analisi gratuita.",
  path: "/",
});

/**
 * Home in 8 sezioni: 1 hero (il motto) · 2 due lati dello stesso lavoro · 3 prodotti · 4 HUB in breve ·
 * 5 lavori · 6 come si parte · 7 quiz · 8 contatti. Piani, prezzi e domande dell'HUB stanno su /hub.
 */
export default function Home() {
  return (
    <>
      <HashScroll />
      <HeroCaos />
      <DueLati />
      <Prodotti />
      <HubBreve />
      <Lavori />
      <AnalisiGratuita />
      <ComeSiParte />
      <Prenota />
      <QuizSezione />
      <Contatti />
    </>
  );
}
