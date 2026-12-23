import type { Metadata } from "next";
import { Apertura } from "@/components/brand/Apertura";
import { Figura, VideoTocco } from "@/components/brand/Figura";
import { FiguraTelefoni } from "@/components/brand/FiguraTelefoni";
import { BottoneChiama } from "@/components/brand/Pulsanti";
import { Sezione, Voce } from "@/components/brand/Sezione";
import { FaqList } from "@/components/sections/Faq";
import { JsonLd } from "@/components/ui/JsonLd";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import {
  DIDASCALIA_DEMO_IMPIANTI,
  impiantiApertura,
  impiantiDemo,
  impiantiDomande,
  impiantiPassi,
  impiantiProva,
  impiantiRisultati,
  impiantiScadenzario,
  impiantiSuMisura,
  waImpianti,
} from "@/data/impianti";
import { pageMetadata, SITE_URL, breadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Planning interventi per termoidraulici e caldaisti | Pavia",
  description:
    "Interventi tra WhatsApp, Excel e telefonate? Un planning unico per ufficio e tecnici. Per termoidraulici e caldaisti di Pavia, Lodi e Piacenza.",
  path: "/impianti",
});

const INVITO_DEMO = "Chiedi una demo su WhatsApp";

/**
 * Il planning in sei parti: apertura con la demo, i tre passi, cosa cambia, su misura, prova, domande.
 * I contatti chiudono la pagina dal Footer.
 */
export default function ImpiantiPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: impiantiDomande.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Planning interventi per termoidraulici e caldaisti",
    serviceType: "Software di pianificazione degli interventi",
    url: `${SITE_URL}/impianti`,
    provider: { "@id": `${SITE_URL}/#organization` },
    areaServed: ["Pavia", "Lodi", "Piacenza", "Italia"],
    audience: { "@type": "BusinessAudience", name: "Termoidraulici e caldaisti" },
  };

  return (
    <>
      <Apertura
        titolo="Un planning solo per ufficio e tecnici."
        attacco={impiantiApertura.attacco}
        figura={
          <VideoTocco
            src={impiantiDemo.mp4}
            poster={impiantiDemo.poster ?? "/media/impianti/planning-demo.jpg"}
            descrizione={impiantiApertura.demo.descrizione}
            didascalia={impiantiApertura.demo.didascalia}
            formato="9/16"
            className="max-w-[20rem] lg:ml-auto"
          />
        }
      >
        <WhatsAppButton href={waImpianti} sezione="impianti" posizione="impianti_hero" label={INVITO_DEMO} />
        <BottoneChiama />
      </Apertura>

      <Sezione id="come" titolo="Come funziona, in tre passi." intro="Nomi, clienti e indirizzi delle schermate sono inventati.">
        <ol className="righe">
          {impiantiPassi.map((p, i) => (
            <li key={p.titolo} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-2">
              <span aria-hidden className="font-display text-voce font-medium">
                {i + 1}
              </span>
              <div>
                <h3 className="font-display text-voce font-medium">{p.titolo}</h3>
                <p className="lettura mt-2 text-fg-muted">{p.testo}</p>
              </div>
              <div className="col-span-2 mt-6 pb-6">
                {p.telefono ? (
                  <FiguraTelefoni schermate={p.schermate} didascalia={DIDASCALIA_DEMO_IMPIANTI} />
                ) : (
                  <Figura
                    {...p.schermate[0]}
                    sizes="(min-width: 1024px) 700px, 100vw"
                    didascalia={DIDASCALIA_DEMO_IMPIANTI}
                    className="[&_img]:object-contain"
                  />
                )}
              </div>
            </li>
          ))}
        </ol>
      </Sezione>

      <Sezione id="cosa-cambia" tono="nebbia" titolo="Cosa cambia nella giornata.">
        <div className="righe">
          {impiantiRisultati.map((r) => (
            <Voce key={r.titolo} nome={r.titolo}>
              <p>{r.testo}</p>
            </Voce>
          ))}
          <Voce nome={impiantiScadenzario.titolo}>
            <p>{impiantiScadenzario.testo}</p>
          </Voce>
        </div>
      </Sezione>

      <Sezione
        id="su-misura"
        titolo="Lo prepariamo sulla tua azienda."
        intro="Partiamo dal tuo foglio, dai tuoi tecnici e dalle tue abitudini. Qualche esempio di cosa regoliamo."
      >
        <ul className="righe">
          {impiantiSuMisura.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </Sezione>

      <Sezione id="prova" tono="nebbia" titolo="Lo provi 30 giorni con la tua squadra.">
        <p className="lettura text-fg-muted">{impiantiProva}</p>
        <p className="mt-8">
          <WhatsAppButton href={waImpianti} sezione="impianti" posizione="impianti_prova" label={INVITO_DEMO} />
        </p>
      </Sezione>

      <div id="domande">
        <FaqList items={impiantiDomande} title="Domande sul planning." />
      </div>

      <JsonLd data={serviceJsonLd} />
      <JsonLd data={faqJsonLd} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Planning per impianti", path: "/impianti" }])} />
    </>
  );
}
