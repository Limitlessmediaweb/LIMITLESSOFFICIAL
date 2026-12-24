"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { waLink } from "@/data/azienda";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
// solo tipi: la logica del controllo resta sul server
import type { CodiceErrore, Esito, IdVoce, Messaggio, Risultato, Velocita, Voce } from "@/lib/controllo";
import s from "./controllo.module.css";

/** Le nove finestre, nell’ordine in cui arrivano dal server. Il tipo obbliga a tenerle allineate alle voci. */
const FINESTRE: Record<IdVoce, string> = {
  protezione: "Lucchetto",
  attesa: "Attesa",
  telefono: "Telefono",
  google: "Google",
  titolo: "Titolo",
  descrizione: "Testo",
  contatti: "Contatti",
  anteprima: "Link",
  foto: "Foto",
};
const ID = Object.keys(FINESTRE) as IdVoce[];

const STATO_FINESTRA: Record<Esito, string> = {
  bene: "accesa, va bene",
  "da-sistemare": "spenta, da sistemare",
  "non-misurato": "con la persiana, non misurata",
};

const PAUSA_LUCE = 170;

type Fermo = Exclude<CodiceErrore, "indirizzo"> | "nostro";

type Stato =
  | { fase: "vuoto" }
  | { fase: "in-corso"; passo: string }
  | { fase: "risultato"; r: Risultato }
  | { fase: "fermo"; motivo: Fermo; testo: string; sito: string };

const TITOLO_FERMO: Record<Fermo, string> = {
  irraggiungibile: "Non siamo arrivati alla pagina",
  bloccato: "Non siamo riusciti a entrare",
  troppi: "Un attimo di pausa",
  nostro: "Il controllo non è riuscito",
};

const luci = (n: number) => (n === 1 ? "luce accesa" : "luci accese");

const decimale = (n: number) => (Math.round(n * 10) / 10).toLocaleString("it-IT");
const inSecondi = (ms: number) => (decimale(ms / 1000) === "1" ? "1 secondo" : `${decimale(ms / 1000)} secondi`);
const inPeso = (byte: number) => (byte >= 1_000_000 ? `${decimale(byte / 1_000_000)} MB` : `${Math.round(byte / 1_000)} KB`);

/** Le righe arrivano una alla volta, mentre il server lavora. */
async function* righe(risposta: Response): AsyncGenerator<Messaggio> {
  const lettore = risposta.body?.getReader();
  if (!lettore) return;
  const testo = new TextDecoder();
  let resto = "";
  for (;;) {
    const { done, value } = await lettore.read();
    resto += done ? testo.decode() : testo.decode(value, { stream: true });
    const pezzi = resto.split("\n");
    resto = done ? "" : (pezzi.pop() ?? "");
    for (const pezzo of pezzi) if (pezzo.trim()) yield JSON.parse(pezzo) as Messaggio;
    if (done) return;
  }
}

function manda(url: string, indirizzo: string, signal: AbortSignal) {
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ indirizzo }),
    signal,
  });
}

/**
 * «Com’è il tuo sito?»: modulo e responso. Il titolo lo dà la sezione che lo contiene (fondo .scuro).
 * Ogni controllo è una finestra: si accende se va bene, resta spenta se è da sistemare,
 * ha la persiana abbassata se non si è potuto misurare.
 */
export function ControlloSito({ className }: { className?: string }) {
  const [indirizzo, setIndirizzo] = useState("");
  const [erroreCampo, setErroreCampo] = useState("");
  const [stato, setStato] = useState<Stato>({ fase: "vuoto" });
  const [velocita, setVelocita] = useState<Velocita | null>(null);
  /** Quante finestre hanno già ricevuto il loro esito. */
  const [scoperte, setScoperte] = useState(0);

  const campo = useRef<HTMLInputElement>(null);
  const pulsante = useRef<HTMLButtonElement>(null);
  const responso = useRef<HTMLHeadingElement>(null);
  const corrente = useRef<AbortController | null>(null);

  const inCorso = stato.fase === "in-corso";
  const r = stato.fase === "risultato" ? stato.r : null;

  useEffect(() => () => corrente.current?.abort(), []);

  // le finestre si scoprono una a una, solo quando il responso vero è arrivato
  useEffect(() => {
    if (stato.fase !== "risultato" || scoperte >= stato.r.voci.length) return;
    const t = setTimeout(() => setScoperte((n) => n + 1), PAUSA_LUCE);
    return () => clearTimeout(t);
  }, [stato, scoperte]);

  function sbagliato(testo: string) {
    flushSync(() => {
      setStato({ fase: "vuoto" });
      setErroreCampo(testo);
    });
    campo.current?.focus();
  }

  function mostra(nuovo: Stato) {
    flushSync(() => setStato(nuovo));
    responso.current?.focus();
  }

  async function controlla(e: React.FormEvent) {
    e.preventDefault();
    if (inCorso) return;
    const sito = indirizzo.trim();
    if (!sito) return sbagliato("Scrivi l’indirizzo del tuo sito, per esempio www.miosito.it");

    corrente.current?.abort();
    const lavoro = new AbortController();
    corrente.current = lavoro;
    const vivo = () => corrente.current === lavoro && !lavoro.signal.aborted;

    setErroreCampo("");
    setVelocita(null);
    setScoperte(0);
    setStato({ fase: "in-corso", passo: "Cerchiamo il tuo sito in rete" });
    // fuori dal campo: sul telefono la tastiera si chiude e lascia vedere le finestre
    pulsante.current?.focus();

    // il voto di Google va per conto suo: può metterci quasi un minuto e non ferma il resto
    manda("/api/velocita", sito, lavoro.signal)
      .then((risposta) => risposta.json() as Promise<Velocita>)
      .catch((): Velocita => ({ stato: "non-disponibile" }))
      .then((v) => {
        if (vivo()) setVelocita(v);
      });

    let chiuso = false;
    try {
      for await (const m of righe(await manda("/api/controllo", sito, lavoro.signal))) {
        if (!vivo()) return;
        if (m.tipo === "passo") {
          setStato({ fase: "in-corso", passo: m.testo });
          continue;
        }
        chiuso = true;
        if (m.tipo === "risultato") {
          const fermo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          setScoperte(fermo ? m.risultato.voci.length : 0);
          mostra({ fase: "risultato", r: m.risultato });
        } else {
          lavoro.abort();
          if (m.codice === "indirizzo") sbagliato(m.testo);
          else mostra({ fase: "fermo", motivo: m.codice, testo: m.testo, sito });
        }
        return;
      }
    } catch {
      /* rete caduta o risposta illeggibile: lo diciamo qui sotto */
    }
    if (!chiuso && vivo()) {
      lavoro.abort();
      mostra({ fase: "fermo", motivo: "nostro", testo: "La connessione si è interrotta prima della fine. Riprova tra poco.", sito });
    }
  }

  const visti = r ? r.voci.slice(0, scoperte) : [];
  const accese = visti.filter((v) => v.esito === "bene").length;
  const esitoDi = (id: IdVoce) => visti.find((v) => v.id === id)?.esito;

  return (
    <div className={cn(s.controllo, className)}>
      <form onSubmit={controlla} noValidate className={s.modulo}>
        <label htmlFor="controllo-indirizzo" className={s.etichetta}>
          L’indirizzo del tuo sito
        </label>
        <div className={s.riga}>
          {/* senza `name`: se la pagina non è ancora pronta, l’indirizzo non finisce nell’URL né nei registri */}
          <input
            ref={campo}
            id="controllo-indirizzo"
            className={cn("campo", s.campo)}
            type="text"
            inputMode="url"
            enterKeyHint="go"
            autoComplete="url"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            maxLength={500}
            placeholder="www.miosito.it"
            value={indirizzo}
            onChange={(e) => {
              setIndirizzo(e.target.value);
              if (erroreCampo) setErroreCampo("");
            }}
            aria-invalid={erroreCampo ? true : undefined}
            aria-describedby={erroreCampo ? "controllo-errore" : undefined}
          />
          <button ref={pulsante} type="submit" className={cn("btn btn-accent", s.invia)} aria-disabled={inCorso || undefined}>
            {inCorso ? "Stiamo guardando" : "Controlla il sito"}
          </button>
        </div>
        {erroreCampo && (
          <p id="controllo-errore" className={s.errore}>
            {erroreCampo}
          </p>
        )}
      </form>

      <div className={s.testata}>
        {/* sempre in pagina, così chi usa la lettura vocale sente ogni passo */}
        <p role="status" className={cn(s.passo, !inCorso && s.nascosto)}>
          {inCorso ? stato.passo : ""}
        </p>
        {stato.fase === "vuoto" && (
          <p className={s.invito}>Nove finestre, nove controlli. Ogni luce accesa è una cosa che funziona.</p>
        )}
        {r && (
          <>
            <h3 ref={responso} tabIndex={-1} className={s.conto}>
              <span className="sr-only">
                {r.sito}: {r.accese} {luci(r.accese)} su {r.misurate}
              </span>
              <span aria-hidden="true">
                <span className={s.numero}>{accese}</span> {luci(accese)} su {r.misurate}
              </span>
            </h3>
            <p className={s.sito}>
              {r.sito}
              {r.misurate < r.voci.length &&
                (r.voci.length - r.misurate === 1
                  ? ". Una finestra non si è potuta misurare."
                  : `. ${r.voci.length - r.misurate} finestre non si sono potute misurare.`)}
            </p>
          </>
        )}
        {stato.fase === "fermo" && (
          <>
            <h3 ref={responso} tabIndex={-1} className={s.fermo}>
              {TITOLO_FERMO[stato.motivo]}
            </h3>
            <p className={s.sito}>{stato.testo}</p>
            {(stato.motivo === "irraggiungibile" || stato.motivo === "bloccato") && (
              <Whatsapp
                testo={`Ciao LIMITLESS! Ho provato il controllo su ${stato.sito} ma non si è aperto. Potete guardarlo voi?`}
                className={cn("btn btn-ghost", s.chiedi)}
              >
                Chiedici di guardarlo
              </Whatsapp>
            )}
          </>
        )}
      </div>

      <ul className={s.vetrina} data-fase={stato.fase}>
        {ID.map((id, i) => {
          const esito = esitoDi(id);
          return (
            <li key={id} className={s.posto}>
              <span className={s.finestra} data-esito={esito} style={{ "--i": i } as React.CSSProperties} aria-hidden="true" />
              <span className={s.nome}>
                {FINESTRE[id]}
                {esito && <span className="sr-only">: {STATO_FINESTRA[esito]}</span>}
              </span>
            </li>
          );
        })}
      </ul>

      {r && (
        <>
          <p className={s.legenda}>
            Accesa: va bene. Spenta: da sistemare.
            {r.misurate < r.voci.length && " Con la persiana: non misurata."}
          </p>
          <Dettagli voci={r.voci} />
          <VotoGoogle v={velocita} />
          <div className={s.chiusura}>
            <p>
              Questo è un primo sguardo a una pagina sola. Nell’analisi completa guardiamo il sito insieme alla tua attività e ti diciamo da
              dove partire.
            </p>
            <Whatsapp
              testo={`Ciao LIMITLESS! Ho controllato ${r.sito} sul vostro sito: ${r.accese} ${luci(r.accese)} su ${r.misurate}. Vorrei ricevere l’analisi completa gratis.`}
              className={cn("btn btn-accent", s.ricevi)}
            >
              Ricevi l’analisi completa gratis
            </Whatsapp>
          </div>
        </>
      )}

      <p role="status" className="sr-only">
        {r && velocita?.stato === "ok" ? `Voto di velocità di Google: ${velocita.voto} su 100` : ""}
      </p>
      <p className={s.nota}>
        Il controllo guarda solo la pagina pubblica. Non salviamo l’indirizzo. Per il voto di velocità lo passiamo a Google.
      </p>
    </div>
  );
}

function Whatsapp({ testo, className, children }: { testo: string; className: string; children: React.ReactNode }) {
  return (
    <a
      href={waLink(testo)}
      target="_blank"
      rel="noopener"
      className={className}
      onClick={() => track("whatsapp_click", { posizione: "controllo_sito" })}
    >
      {children}
    </a>
  );
}

function Dettagli({ voci }: { voci: Voce[] }) {
  const conEsito = (esito: Esito) => voci.filter((v) => v.esito === esito);
  const daSistemare = conEsito("da-sistemare");
  const bene = conEsito("bene");
  const nonMisurate = conEsito("non-misurato");

  return (
    <>
      <section className={s.gruppo}>
        <h4 className={s.titoletto}>{daSistemare.length ? "Da sistemare" : "Quello che abbiamo misurato va bene"}</h4>
        {daSistemare.length > 0 && (
          <ul className={s.righe}>
            {daSistemare.map((v) => (
              <li key={v.id} className={s.voce}>
                <h5 className={s.voceTitolo}>{v.titolo}</h5>
                <div>
                  <p className={s.fatto}>{v.fatto}</p>
                  <p className={s.perche}>{v.perche}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {bene.length > 0 && (
        <details className={cn("domanda", s.bene)}>
          <summary>{bene.length === 1 ? "Vedi la luce accesa" : `Vedi le ${bene.length} luci accese`}</summary>
          <ul className={s.righe}>
            {bene.map((v) => (
              <li key={v.id} className={s.voce}>
                <h5 className={s.voceTitolo}>{v.titolo}</h5>
                <div>
                  <p className={s.fatto}>{v.fatto}</p>
                  <p className={s.perche}>{v.perche}</p>
                </div>
              </li>
            ))}
          </ul>
        </details>
      )}

      {nonMisurate.length > 0 && (
        <section className={s.gruppo}>
          <h4 className={s.titoletto}>Non misurato</h4>
          {/* il motivo di solito è lo stesso per tutte: si dice una volta sola */}
          {[...new Set(nonMisurate.map((v) => v.fatto))].map((fatto) => (
            <p key={fatto} className={s.nonMisurato}>
              <strong>
                {nonMisurate
                  .filter((v) => v.fatto === fatto)
                  .map((v) => v.titolo)
                  .join(", ")}
                .
              </strong>{" "}
              {fatto}
            </p>
          ))}
        </section>
      )}
    </>
  );
}

function VotoGoogle({ v }: { v: Velocita | null }) {
  if (!v || v.stato !== "ok") {
    return (
      <section className={s.gruppo}>
        <h4 className={s.titoletto}>Voto di velocità di Google</h4>
        <p className={cn(s.attesaVoto, !v && s.inArrivo)}>
          {v
            ? "Questo voto lo includiamo noi nell’analisi completa, spiegato punto per punto."
            : "Google sta provando la pagina su un telefono. Può metterci fino a un minuto: intanto puoi leggere il resto."}
        </p>
      </section>
    );
  }
  const fatti = [
    v.lcp !== null && `La parte principale della pagina compare dopo ${inSecondi(v.lcp)}.`,
    v.peso !== null && `Per aprirla il telefono scarica ${inPeso(v.peso)}.`,
    v.tbt !== null && (v.tbt > 200 ? `Mentre si carica, resta bloccata al tocco per ${inSecondi(v.tbt)}.` : "Mentre si carica, risponde bene al tocco."),
    v.cls !== null && (v.cls > 0.1 ? "Mentre si carica, il contenuto si sposta." : "Mentre si carica, il contenuto resta fermo."),
  ].filter((f): f is string => Boolean(f));

  return (
    <section className={s.gruppo}>
      <h4 className={s.titoletto}>Voto di velocità di Google</h4>
      <div className={s.velocita}>
        <div>
          <p className={s.voto}>
            <span className={s.numero}>{v.voto}</span> su 100
          </p>
          <p className={s.perche}>
            {v.voto >= 90 ? "Per Google è un buon voto." : v.voto >= 50 ? "Per Google è da migliorare." : "Per Google è un voto basso."} La prova simula un
            telefono con una rete lenta.
          </p>
        </div>
        <div>
          <ul className={s.fatti}>
            {fatti.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
          {v.problemi.length > 0 && (
            <>
              <h5 className={s.voceTitolo}>Che cosa la rallenta o la rende scomoda</h5>
              <ul className={cn(s.fatti, s.problemi)}>
                {v.problemi.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
