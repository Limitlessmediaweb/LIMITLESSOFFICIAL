import type { Metadata } from "next";
import Link from "next/link";
import { Apertura } from "@/components/brand/Apertura";
import { Figura, VideoTocco } from "@/components/brand/Figura";
import { BottoneChiama } from "@/components/brand/Pulsanti";
import { Sezione, Voce } from "@/components/brand/Sezione";
import { FaqList } from "@/components/sections/Faq";
import { JsonLd } from "@/components/ui/JsonLd";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { domandeHub } from "@/data/home";
import {
  DIDASCALIA_DEMO,
  HUB_DA,
  HUB_DEMO_COME,
  hubApertura,
  hubDemoLink,
  hubEsempi,
  hubPacchetti,
  hubPassi,
  hubProvaVoci,
  hubSpot,
  hubSuMisura,
  hubSuMisuraLink,
} from "@/data/hub";
import { clean } from "@/lib/placeholder";
import { pageMetadata, SITE_URL, breadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "LIMITLESS HUB | Il gestionale su misura per la tua attività",
  description:
    "Lavori, ordini e clienti in un posto solo, da tablet, telefono o PC. Il gestionale su misura per la tua attività, da 190 €/mese, in tutta Italia.",
  path: "/hub",
});

const INVITO_DEMO = "Chiedi una demo su WhatsApp";

/**
 * Il gestionale in sei parti: apertura con lo spot, come funziona, su misura, pacchetti, prova, domande.
 * I contatti chiudono la pagina dal Footer. Regole di prezzo: commenti in testa a src/data/hub.ts.
 */
export default function HubPage() {
  // le domande con la risposta ancora da completare non si mostrano
  const domande = domandeHub.filter((f) => clean(f.a));
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: domande.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "LIMITLESS HUB",
    url: `${SITE_URL}/hub`,
    provider: { "@id": `${SITE_URL}/#organization` },
    areaServed: "IT",
    offers: {
      "@type": "AggregateOffer",
      lowPrice: HUB_DA,
      priceCurrency: "EUR",
      offerCount: hubPacchetti.length + 1,
    },
  };

  return (
    <>
      <Apertura
        titolo="A che punto è il lavoro? Adesso lo sai."
        attacco={hubApertura.attacco}
        nota={HUB_DEMO_COME}
        figura={
          <VideoTocco
            src={hubSpot.mp4}
            poster={hubSpot.poster ?? "/media/hub/hub-il-foglio.jpg"}
            descrizione={hubApertura.spot.descrizione}
            didascalia={hubApertura.spot.didascalia}
            formato="9/16"
            className="max-w-[20rem] lg:ml-auto"
          />
        }
      >
        <WhatsAppButton href={hubDemoLink} sezione="Gestionale" posizione="hub_hero" label={INVITO_DEMO} />
        <BottoneChiama />
      </Apertura>

      <Sezione id="come" titolo="Come funziona." intro="Nel tuo gestionale le fasi, i nomi e il logo sono i tuoi.">
        <div className="righe">
          {hubPassi.map((p) => (
            <div key={p.titolo}>
              <h3 className="font-display text-voce font-medium">{p.titolo}</h3>
              <p className="lettura mt-2 text-fg-muted">{p.testo}</p>
              <Figura
                src={p.img.src}
                alt={p.img.alt}
                w={p.img.w}
                h={p.img.h}
                sizes="(min-width: 1024px) 700px, 100vw"
                didascalia={DIDASCALIA_DEMO}
                className="mt-6 pb-6 [&_img]:object-contain"
              />
            </div>
          ))}
        </div>
      </Sezione>

      <Sezione id="su-misura" tono="nebbia" titolo="Lo costruiamo sulla tua attività." intro="Funzioni, fasi e nomi li decidiamo insieme a te. Qualche esempio.">
        <div className="righe">
          {hubEsempi.map((e) => (
            <Voce key={e.titolo} nome={e.titolo}>
              <p>{e.testo}</p>
            </Voce>
          ))}
        </div>
        <p className="lettura mt-8 text-fg-muted">
          Il gestionale non sostituisce il programma delle fatture: quelle le continui a fare come oggi. Per termoidraulici e caldaisti c&rsquo;è già un{" "}
          <Link href="/impianti" className="link text-fg">
            planning degli interventi
          </Link>
          .
        </p>
      </Sezione>

      <Sezione
        id="pacchetti"
        titolo={`Da ${HUB_DA} € al mese.`}
        intro="Il canone dipende dal pacchetto e da cosa ti serve: te lo scriviamo dopo la demo. È fisso, non si paga per ogni persona che lo usa."
      >
        <div className="righe">
          {hubPacchetti.map((p) => (
            <Voce key={p.nome} nome={p.nome}>
              <p>
                <strong className="font-semibold text-fg">{p.limiti}.</strong> {p.perChi}
              </p>
              <ul className="list-disc pl-5">
                {p.include.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </Voce>
          ))}
          <Voce nome={hubSuMisura.nome}>
            <p>
              <strong className="font-semibold text-fg">{hubSuMisura.prezzo}.</strong> {hubSuMisura.perChi}
            </p>
            <ul className="list-disc pl-5">
              {hubSuMisura.include.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <p>
              <a href={hubSuMisuraLink} target="_blank" rel="noopener" className="link text-fg">
                Scrivici per il su misura
                <span className="sr-only"> (si apre WhatsApp)</span>
              </a>
            </p>
          </Voce>
        </div>
        <p className="lettura mt-8 text-fg-muted">
          La configurazione la facciamo noi, partendo da come lavori oggi, anche dai tuoi file Excel. I tablet sono su richiesta: se servono, li concordiamo prima del preventivo.
        </p>
      </Sezione>

      <Sezione id="prova" tono="nebbia" titolo="Prima lo provi per 30 giorni.">
        <div className="righe">
          {hubProvaVoci.map((v) => (
            <Voce key={v.nome} nome={v.nome}>
              <p>{v.testo}</p>
            </Voce>
          ))}
        </div>
        <p className="mt-8">
          <WhatsAppButton href={hubDemoLink} sezione="Gestionale" posizione="hub_prova" label={INVITO_DEMO} />
        </p>
      </Sezione>

      <div id="domande">
        <FaqList items={domande} title="Domande sul gestionale." />
      </div>

      <JsonLd data={jsonLd} />
      <JsonLd data={faqJsonLd} />
      <JsonLd data={breadcrumbJsonLd([{ name: "HUB", path: "/hub" }])} />
    </>
  );
}
