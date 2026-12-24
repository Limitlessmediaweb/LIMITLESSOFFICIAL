"use client";

import { azienda, telHref, waLink } from "@/data/azienda";
import { PRENOTA_URL } from "@/data/nav";
import { settori } from "@/data/premium/settori";
import { track } from "@/lib/analytics";
import { useAttivita } from "@/lib/attivita";
import { insegne } from "@/lib/fontInsegne";
import s from "./chiusura.module.css";

/** Chiusura: la stessa insegna, da vicino, con il nome di chi visita. */
export function Chiusura() {
  const { nome: n, settore, personale } = useAttivita();
  const nome = n.trim();
  const testo = personale
    ? `Ciao Riccardo, ho acceso l'insegna di ${nome} (${settori[settore].etichetta}) sul vostro sito. Vorrei l'analisi gratuita.`
    : "Ciao Riccardo, ho visto il vostro sito e vorrei l'analisi gratuita per la mia attività.";
  return (
    <section aria-labelledby="chiusura-t" className={`scuro ${s.chiusura}`} id="contatti">
      <div className={`wrap ${s.dentro}`}>
        <div className={s.fascia} style={{ fontFamily: insegne[settore].famiglia, "--n": Math.max(9, nome.length), "--k": insegne[settore].stretta } as React.CSSProperties} aria-hidden>
          <span>{nome}</span>
        </div>
        <h2 id="chiusura-t">{personale ? "Quando vuoi, la accendiamo davvero." : "Quando vuoi, accendiamo la tua."}</h2>
        <p className={s.testo}>Ti risponde {azienda.titolare}, che poi segue il tuo lavoro dall&rsquo;inizio alla fine. L&rsquo;analisi è gratuita e non ti impegna a niente.</p>
        <div className={s.azioni}>
          <a className="btn btn-accent" href={waLink(testo)} target="_blank" rel="noopener" onClick={() => track("whatsapp_click", { posizione: "chiusura" })}>
            Chiedi l&rsquo;analisi gratuita su WhatsApp
          </a>
          <p>
            Oppure chiama il{" "}
            <a href={telHref} className="link">
              {azienda.telefonoBreve}
            </a>{" "}
            o{" "}
            <a href={PRENOTA_URL} className="link">
              prenota una chiamata
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
