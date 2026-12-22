import type { Metadata } from "next";
import Link from "next/link";
import { Apertura } from "@/components/brand/Apertura";
import { Figura, VideoTocco } from "@/components/brand/Figura";
import { PrezzoDa } from "@/components/brand/PrezzoDa";
import { BottoneAnalisi } from "@/components/brand/Pulsanti";
import { Sezione, Voce } from "@/components/brand/Sezione";
import { FaqList } from "@/components/sections/Faq";
import { JsonLd } from "@/components/ui/JsonLd";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { AUTOMAZIONI, DEMO_FIDELITY_URL, SU_RICHIESTA } from "@/data/extra";
import { HUB_DA } from "@/data/hub";
import { euro, mensili, prezzoMinimo, servizi, SITO_MANUTENZIONE_DA, TEMPI, type Servizio, type Voce as VoceListino } from "@/data/servizi";
import { clean } from "@/lib/placeholder";
import { pageMetadata, SITE_URL, breadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Siti web, spot, automazioni e gestionali | LIMITLESS",
  description:
    "Siti web da 490 €, spot da 119 €, video tour da 190 €, gestionale da 190 €/mese, automazioni, fidelity card e prenotazioni. Online in tutta Italia.",
  path: "/servizi",
});

/** Offerta schema.org di un servizio: solo il prezzo di partenza. */
function offerta(servizio: string, v: VoceListino) {
  const nome = v.nome === servizio ? servizio : `${servizio}: ${v.nome}`;
  const priceSpecification = v.mese
    ? {
        "@type": "UnitPriceSpecification",
        priceCurrency: "EUR",
        unitText: "mese",
        minPrice: v.prezzo,
      }
    : { "@type": "PriceSpecification", priceCurrency: "EUR", minPrice: v.prezzo };
  return {
    "@type": "Offer",
    itemOffered: { "@type": "Service", name: nome, provider: { "@id": `${SITE_URL}/#organization` } },
    priceSpecification,
  };
}

const servizio = (id: Servizio["id"]) => servizi.find((s) => s.id === id)!;

/** Elenco semplice dentro una voce: pallini neutri, niente segni colorati. */
function Elenco({ voci }: { voci: readonly string[] }) {
  return (
    <ul className="list-disc pl-5">
      {voci.map((x) => (
        <li key={x}>{x}</li>
      ))}
    </ul>
  );
}

export default function ServiziPage() {
  const offerJsonLd = {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: "Servizi LIMITLESS",
    url: `${SITE_URL}/servizi`,
    itemListElement: [
      ...servizi.map((s) => offerta(s.nome, { nome: s.nome, prezzo: prezzoMinimo(s.voci) })),
      ...mensili.map((m) => offerta(m.nome, { nome: m.nome, prezzo: prezzoMinimo(m.voci), mese: true })),
      offerta("LIMITLESS HUB", { nome: "Da", prezzo: HUB_DA, mese: true }),
      ...["Automazioni", ...SU_RICHIESTA.flatMap((g) => g.voci.map((x) => x.t))].map((name) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name, provider: { "@id": `${SITE_URL}/#organization` } },
      })),
    ],
  };

  const spot = servizio("spot");
  const walk = servizio("walktour");
  const sito = servizio("sito");
  const [easy, premium] = sito.voci;

  return (
    <>
      <Apertura
        titolo="Cosa possiamo fare per la tua attività."
        attacco="Spot e video, siti, gestionali e automazioni. Per ognuno trovi cosa ricevi e il prezzo di partenza. Quello preciso è nel preventivo, e lo leggi prima di cominciare."
        nota={
          <>
            In questa pagina:{" "}
            <a href="#spot" className="link text-fg">
              spot e video
            </a>
            ,{" "}
            <a href="#sito" className="link text-fg">
              siti e pagine
            </a>
            ,{" "}
            <a href="#automazioni" className="link text-fg">
              gestionali e automazioni
            </a>
            .
          </>
        }
      >
        <BottoneAnalisi />
        <WhatsAppButton sezione="iniziale della pagina Servizi" posizione="servizi_apertura" variant="ghost" />
      </Apertura>

      <Sezione id="spot" titolo="Spot e video." intro={spot.ottieni}>
        <div className="righe">
          <Voce nome="Spot">
            <PrezzoDa da={prezzoMinimo(spot.voci)} />
            <Elenco voci={spot.include} />
          </Voce>
          <div id="walktour">
            <Voce nome="Walk tour">
              <PrezzoDa da={prezzoMinimo(walk.voci)} nota="Per un appartamento. Per una struttura o un tour completo dipende dal numero di ambienti." />
              <p>{walk.ottieni}</p>
              <Elenco voci={walk.include} />
            </Voce>
          </div>
        </div>

        <p className="lettura mt-12 text-fg-muted">
          Le attività degli esempi di questa pagina le abbiamo inventate noi, per mostrarti come lavoriamo. Il lavoro è nostro.
        </p>
        <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-8">
          <li>
            <VideoTocco
              src="/media/spot/saetta-m.mp4"
              poster="/media/spot/saetta.jpg"
              descrizione="Spot di un cerchio in lega per auto da corsa, ripreso da vicino"
              didascalia={
                <>
                  <span className="font-semibold text-fg">Saetta</span>
                  <span className="block">Spot per un prodotto: cerchi da corsa</span>
                </>
              }
            />
          </li>
          <li>
            <VideoTocco
              src="/media/walktour/attico-m.mp4"
              poster="/media/walktour/attico.jpg"
              descrizione="Walk tour di un attico: il video passa dal soggiorno alle altre stanze"
              didascalia={
                <>
                  <span className="font-semibold text-fg">Attico</span>
                  <span className="block">Walk tour di un appartamento</span>
                </>
              }
            />
          </li>
        </ul>
        <p className="lettura mt-8 text-fg-muted">
          Altri spot li trovi tra i{" "}
          <Link href="/lavori" className="link text-fg">
            lavori
          </Link>
          . Se hai una cantina, leggi la pagina sugli{" "}
          <Link href="/settori/video-cantine-oltrepo-pavese" className="link text-fg">
            spot per le cantine dell&rsquo;Oltrepò
          </Link>
          .
        </p>

        <p className="mt-8">
          <WhatsAppButton sezione="Spot e video della pagina Servizi" posizione="servizi_spot" variant="ghost" />
        </p>
      </Sezione>

      <Sezione id="sito" tono="nebbia" titolo="Siti e pagine." intro={sito.ottieni}>
        <div className="righe">
          <Voce nome={easy.nome}>
            <PrezzoDa da={easy.prezzo} />
            <p>{easy.dettaglio}.</p>
          </Voce>
          <Voce nome={premium.nome}>
            <PrezzoDa da={premium.prezzo} />
            <p>{premium.dettaglio}. Il prezzo dipende da cosa ci mettiamo dentro.</p>
          </Voce>
          <Voce nome="In ogni sito">
            <Elenco voci={sito.include.slice(0, 3)} />
          </Voce>
          <Voce nome="Manutenzione">
            <PrezzoDa da={SITO_MANUTENZIONE_DA} unita="al mese" />
            <p>È a parte e dipende da quello che ti serve. La cifra è scritta nel preventivo.</p>
          </Voce>
        </div>
        <Link href="/lavori/osteria-del-borgo" className="mt-12 block">
          <Figura
            src="/media/siti/osteria-del-borgo-hero.jpg"
            alt="Il sito di un'osteria: la sala in penombra e il titolo «La cucina dell'Oltrepò, come a casa.»"
            w={1440}
            h={900}
            inquadrata
            sizes="(min-width: 1024px) 680px, 100vw"
            didascalia={
              <>
                <span className="link font-semibold text-fg">Osteria del Borgo</span>
                <span className="mt-12 block">Sito dimostrativo per un&rsquo;osteria</span>
              </>
            }
          />
        </Link>
        <p className="lettura mt-8 text-fg-muted">
          Altri siti li trovi tra i{" "}
          <Link href="/lavori" className="link text-fg">
            lavori
          </Link>
          . Se hai un negozio, un locale o uno studio, leggi la pagina sui{" "}
          <Link href="/settori/siti-web-attivita-locali-pavia" className="link text-fg">
            siti per le attività locali
          </Link>
          .
        </p>

        <p className="mt-8">
          <WhatsAppButton sezione="Siti e pagine della pagina Servizi" posizione="servizi_sito" variant="ghost" />
        </p>
      </Sezione>

      <Sezione
        id="automazioni"
        titolo="Gestionali e automazioni."
        intro="Lavori, clienti e chiamate in un posto solo, con scritto chi se ne occupa. I messaggi che ripeti ogni giorno partono da soli, mentre lavori."
      >
        <div className="righe">
          <div id="hub">
            <Voce nome="Il gestionale">
              <PrezzoDa da={HUB_DA} unita="al mese" />
              <p>
                Vedi ogni lavoro fase per fase, da telefono, tablet o computer. Le fasi e i nomi sono quelli che usi già. Non sostituisce il programma delle fatture: tiene
                in ordine il lavoro.
              </p>
              <p>Puoi partire con una prova di 30 giorni a prezzo convenzionato: se confermi, lo scaliamo dal canone.</p>
              <p>
                <Link href="/hub" className="link text-fg">
                  Come funziona il gestionale
                </Link>
              </p>
            </Voce>
          </div>
          <Voce nome="Le automazioni">
            <p className="font-display text-voce font-medium text-fg">A preventivo</p>
            <p>Messaggi, promemoria e richiami che oggi fai a mano, o che dimentichi. Decidi tu cosa parte, quando e con che parole.</p>
          </Voce>
        </div>

        <Figura
          className="mt-12"
          src="/media/hub/titolare.webp"
          alt="Schermata del gestionale: lavori in ritardo, problemi aperti, consegne della settimana e lavori a rischio"
          w={1280}
          h={800}
          didascalia="Schermata della demo del gestionale, con dati di prova."
        />

        <h3 className="mt-12 font-display text-voce font-medium">Esempi di automazioni</h3>
        <ul className="mt-6 grid gap-x-6 gap-y-6 sm:grid-cols-2">
          {AUTOMAZIONI.map((a) => (
            <li key={a.t}>
              <h4 className="font-semibold">{a.t}</h4>
              <p className="mt-1 text-sm text-fg-muted">{a.d}</p>
            </li>
          ))}
        </ul>
        <p className="mt-8">
          <WhatsAppButton sezione="Gestionali e automazioni della pagina Servizi" posizione="servizi_automazioni" variant="ghost" />
        </p>
      </Sezione>

      <Sezione
        id="su-richiesta"
        titolo="Anche questo, se serve."
        intro="Si aggiungono a un sito o a un gestionale, oppure si fanno da soli. Dove non trovi una cifra, il prezzo è nel preventivo."
      >
        <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2">
          <div>
            <h3 className="font-sans text-base font-semibold">Ogni mese</h3>
            <ul className="mt-2 flex flex-col gap-2 text-sm text-fg-muted">
              {mensili.map((m) => (
                <li key={m.id} id={m.id}>
                  <span className="font-semibold text-fg">{m.nome}</span>, da {euro(prezzoMinimo(m.voci))} al mese. {m.ottieni}
                </li>
              ))}
            </ul>
          </div>
          {SU_RICHIESTA.map((g) => (
            <div key={g.titolo}>
              <h3 className="font-sans text-base font-semibold">{g.titolo}</h3>
              <ul className="mt-2 flex flex-col gap-2 text-sm text-fg-muted">
                {g.voci.map((x) => (
                  <li key={x.t}>
                    <span className="font-semibold text-fg">{x.t}.</span> {x.d}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div id="su-misura">
            <h3 className="font-sans text-base font-semibold">Un programma su misura</h3>
            <p className="mt-2 text-sm text-fg-muted">
              Se nessun programma copre il tuo tipo di attività, lo costruiamo noi partendo da come lavori. Ci racconti cosa ti serve e ricevi un preventivo.
            </p>
          </div>
        </div>
        <p className="lettura mt-12 text-fg-muted">
          Non trovi quello che cerchi? Scrivici cosa ti serve, anche in due righe: ti diciamo se si può fare e a che prezzo. Intanto puoi{" "}
          <a href={DEMO_FIDELITY_URL} target="_blank" rel="noopener" className="link text-fg">
            provare una fidelity card d&rsquo;esempio
            <span className="sr-only"> (si apre in una nuova scheda)</span>
          </a>
          , fatta per un ristorante inventato.
        </p>
      </Sezione>

      <FaqList items={servizi.flatMap((x) => x.faq)} title="Domande sui servizi." tono="nebbia" />

      <Sezione id="regole" titolo="Vale per ogni lavoro.">
        <div className="righe">
          <Voce nome="Il prezzo è nel preventivo.">
            <p>Quelli di questa pagina sono prezzi di partenza. Quello preciso dipende da cosa ti serve, e lo leggi prima di cominciare.</p>
          </Voce>
          <Voce nome="Acconto e saldo.">
            <p>Per partire versi un acconto del 50%. Il saldo lo versi alla consegna.</p>
          </Voce>
          <Voce nome="Due giri di modifiche.">
            <p>Sono compresi nel prezzo di ogni lavoro.</p>
          </Voce>
          <Voce nome="I tempi.">
            <p>{TEMPI}</p>
          </Voce>
        </div>
        <p className="mt-8">
          <BottoneAnalisi />
        </p>
      </Sezione>

      <JsonLd data={offerJsonLd} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: servizi.flatMap((s) => s.faq).map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: clean(f.a) } })),
        }}
      />
      <JsonLd data={breadcrumbJsonLd([{ name: "Servizi", path: "/servizi" }])} />
    </>
  );
}
