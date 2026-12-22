import type { Metadata } from "next";
import { LegalPage } from "@/components/ui/LegalPage";
import { azienda } from "@/data/azienda";
import { HUB_DISDETTA_GIORNI, HUB_MINIMO_MESI } from "@/data/hub";
import { JsonLd } from "@/components/ui/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Termini d'uso | LIMITLESS",
  description:
    "Termini d'uso del sito LIMITLESS: uso dei contenuti, proprietà dei progetti concept, limiti di responsabilità e contatti.",
  path: "/termini",
});

export default function TerminiPage() {
  return (
    <>
    <LegalPage title="Termini d’uso" updated="6 dicembre 2026">
      <h2>1. Chi siamo</h2>
      <p>
        Questo sito è gestito da <strong>{azienda.ragioneSociale}</strong>, P.IVA {azienda.piva}, con sede a {azienda.sede.comune} (
        {azienda.sede.provincia}), Italia. Email <a href={`mailto:${azienda.email}`}>{azienda.email}</a>, PEC{" "}
        <a href={`mailto:${azienda.pec}`}>{azienda.pec}</a>. Usando il sito accetti questi termini.
      </p>
      <p>
        I servizi di LIMITLESS sono rivolti a <strong>imprese e professionisti con partita IVA</strong>, che li acquistano per la propria attività. Non
        vendiamo ai consumatori privati: per questo ai nostri contratti non si applicano le regole del Codice del Consumo sul diritto di recesso.
      </p>

      <h2>2. Uso del sito</h2>
      <p>
        Il sito presenta i servizi di LIMITLESS (spot video, walk tour, siti web, contenuti social mensili, scheda Google e il gestionale LIMITLESS HUB). Puoi consultarlo liberamente per uso personale e per valutare i
        nostri servizi. Non è consentito copiare, rivendere o usare i contenuti per scopi commerciali senza il nostro permesso scritto.
      </p>

      <h2>3. Proprietà dei contenuti e dei concept</h2>
      <p>
        Testi, video, grafiche, codice e marchi del sito appartengono a LIMITLESS, salvo diversa indicazione. I lavori segnati come
        &ldquo;Concept&rdquo; (per esempio NÒTTEA, ORDITO, Osteria del Borgo, VOLTA, FLUSSO) sono brand e attività inventati da LIMITLESS a scopo
        dimostrativo: non sono clienti reali. Qualsiasi somiglianza con attività esistenti è casuale.
      </p>

      <h2>4. Preventivi e prezzi</h2>
      <p>
        I prezzi indicati sul sito sono prezzi di partenza («da»): il prezzo preciso dipende da cosa serve. Prezzo, cosa è incluso e i tempi sono definiti nel preventivo che ti mandiamo dopo la
        consulenza gratuita e diventano validi solo dopo la tua conferma scritta e il pagamento dell&rsquo;acconto del 50%; il saldo si paga alla
        consegna. Ogni lavoro comprende 2 revisioni. La manutenzione del sito parte da 19 €/mese e si definisce nel preventivo.
      </p>

      <h2>5. LIMITLESS HUB: prova e abbonamento</h2>
      <p>
        Il gestionale LIMITLESS HUB si può provare per 30 giorni a un prezzo convenzionato, che ti diciamo prima di iniziare. Se dopo la prova confermi,
        quanto pagato per la prova viene scalato dai canoni successivi; se non confermi, non devi nient&rsquo;altro e ricevi i tuoi dati in formato Excel.
        Se continui, l&rsquo;abbonamento dura almeno {HUB_MINIMO_MESI} mesi e poi prosegue mese per mese: puoi disdirlo scrivendoci almeno{" "}
        {HUB_DISDETTA_GIORNI} giorni prima della scadenza del mese. Il canone e il pacchetto sono indicati nel preventivo.
      </p>

      <h2>6. Link esterni</h2>
      <p>
        Il sito contiene link a siti di terzi (per esempio i siti dimostrativi dei progetti concept, WhatsApp, Instagram e TikTok). Non siamo responsabili dei
        loro contenuti né delle loro regole sulla privacy.
      </p>

      <h2>7. Responsabilità</h2>
      <p>
        Facciamo il possibile perché le informazioni del sito siano corrette e aggiornate, ma non possiamo garantire che siano sempre complete o prive
        di errori. Nei limiti consentiti dalla legge, LIMITLESS non risponde di danni derivanti dall&rsquo;uso del sito o dall&rsquo;impossibilità di
        usarlo.
      </p>

      <h2>8. Modifiche</h2>
      <p>Possiamo aggiornare questi termini in qualsiasi momento. La versione valida è quella pubblicata su questa pagina, con la data in alto.</p>

      <h2>9. Legge applicabile, foro e contatti</h2>
      <p>
        Questi termini sono regolati dalla legge italiana. Per ogni controversia è competente in via esclusiva il Foro di Pavia. Per domande scrivi a <a href={`mailto:${azienda.email}`}>{azienda.email}</a> o alla PEC{" "}
        <a href={`mailto:${azienda.pec}`}>{azienda.pec}</a>.
      </p>
    </LegalPage>
    <JsonLd data={breadcrumbJsonLd([{ name: "Termini d’uso", path: "/termini" }])} />
    </>
  );
}
