"use client";

import { useReducer, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { Check, RotateCcw, X } from "lucide-react";
import { useAttivita } from "@/lib/attivita";
import { HUB_DIDASCALIA, giornate, type Giornata, type Lavoro, type StatoLavoro } from "@/data/premium/hub";
import s from "./demoHub.module.css";

/* ── La giornata: un solo stato, letto da tutti e due gli schermi ── */

type Voce = { stato: StatoLavoro; motivo?: string; /** Numero dell’ultimo tocco su questo lavoro, 0 se nessuno. */ tocco: number };
type Novita = { ora: string; testo: string };
type Stato = { voci: Record<string, Voce>; scelto: string | null; tocchi: number; novita: Novita | null };
type Azione =
  | { tipo: "scegli"; id: string }
  | { tipo: "segna"; id: string; stato: StatoLavoro; motivo?: string; novita: Novita };

const delTelefono = (g: Giornata) => g.lavori.filter((l) => l.chi === 0);

function apri(g: Giornata): Stato {
  const voci = Object.fromEntries(g.lavori.map((l) => [l.id, { stato: l.stato ?? "da-fare", tocco: 0 } satisfies Voce]));
  return { voci, scelto: prossimo(g, voci), tocchi: 0, novita: null };
}

/** Cosa mettere in evidenza sul telefono: prima ciò che è in corso, poi il prossimo da fare, poi ciò che è fermo. */
function prossimo(g: Giornata, voci: Record<string, Voce>): string | null {
  const miei = delTelefono(g);
  for (const stato of ["in-corso", "da-fare", "fermo"] as const) {
    const l = miei.find((x) => voci[x.id].stato === stato);
    if (l) return l.id;
  }
  return null;
}

const riduci =
  (g: Giornata) =>
  (st: Stato, a: Azione): Stato => {
    if (a.tipo === "scegli") return { ...st, scelto: a.id };
    const tocchi = st.tocchi + 1;
    const voci = { ...st.voci, [a.id]: { stato: a.stato, motivo: a.motivo, tocco: tocchi } };
    return { voci, tocchi, novita: a.novita, scelto: a.stato === "fatto" ? prossimo(g, voci) : a.id };
  };

/* ── Orari ── */

const ORA = new Intl.DateTimeFormat("it-IT", { hour: "2-digit", minute: "2-digit" });
const oraVera = () => ORA.format(new Date());

function useOra() {
  return useSyncExternalStore(
    (f) => {
      const t = setInterval(f, 5000);
      return () => clearInterval(t);
    },
    oraVera,
    () => "",
  );
}

const inOre = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h + m / 60;
};

const durataInParole = (min: number) => {
  const ore = Math.floor(min / 60);
  const testoOre = ore === 1 ? "un’ora" : `${ore} ore`;
  return min % 60 ? `${testoOre} e mezza` : testoOre;
};

const minuscola = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);

const PAROLE: Record<StatoLavoro, string> = { "da-fare": "da fare", "in-corso": "in corso", fatto: "fatto", fermo: "fermo" };

/** Il segno dello stato: ogni stato ha la sua forma, non solo la sua tinta. */
function Segno({ stato }: { stato: StatoLavoro }) {
  return (
    <span className={s.segno} data-stato={stato} aria-hidden>
      {stato === "fatto" && <Check size={18} strokeWidth={3} />}
      {stato === "fermo" && "!"}
    </span>
  );
}

/* ── Componente ── */

export function DemoHub() {
  const { settore, nome } = useAttivita();
  const [giro, setGiro] = useState(0);
  return (
    <div className={s.radice}>
      <Demo key={`${settore}-${giro}`} giornata={giornate[settore]} nome={nome.trim()} />
      <div className={s.piede}>
        <p>{HUB_DIDASCALIA}</p>
        <button type="button" className={s.ricomincia} onClick={() => setGiro((n) => n + 1)}>
          <RotateCcw size={20} strokeWidth={2} aria-hidden />
          Ricomincia
        </button>
      </div>
    </div>
  );
}

type Raggio = { n: number; x: number; y: number; lungo: number; angolo: number; stato: StatoLavoro };

function Demo({ giornata: g, nome }: { giornata: Giornata; nome: string }) {
  const [st, invia] = useReducer(riduci(g), g, apri);
  const [raggio, setRaggio] = useState<Raggio | null>(null);
  const scena = useRef<HTMLDivElement>(null);
  const ora = useOra();

  function segna(l: Lavoro, stato: StatoLavoro, da: HTMLElement, motivo?: string) {
    const chi = g.persone[l.chi].nome;
    const testo =
      stato === "in-corso"
        ? `${chi} ha ${st.voci[l.id].stato === "fermo" ? "ripreso" : "iniziato"}: ${minuscola(l.titolo)}`
        : stato === "fatto"
          ? `${chi} ha finito: ${minuscola(l.titolo)}`
          : `${chi} ha un problema: ${minuscola(motivo ?? "")}`;
    invia({ tipo: "segna", id: l.id, stato, motivo, novita: { ora: oraVera(), testo } });

    // Il raggio di luce va dal tasto toccato al riquadro dello stesso lavoro sull’altro schermo.
    const base = scena.current?.getBoundingClientRect();
    const a = scena.current?.querySelector(`[data-lavoro="${l.id}"]`)?.getBoundingClientRect();
    if (!base || !a) return;
    const p = da.getBoundingClientRect();
    const x = p.left + p.width / 2;
    const y = p.top + p.height / 2;
    const dx = a.left + Math.min(a.width / 2, 40) - x;
    const dy = a.top + a.height / 2 - y;
    setRaggio({ n: st.tocchi + 1, x: x - base.left, y: y - base.top, lungo: Math.hypot(dx, dy), angolo: Math.atan2(dy, dx), stato });
  }

  return (
    <div className={s.scena} ref={scena}>
      <Pannello g={g} st={st} nome={nome} ora={ora} />
      <Telefono g={g} st={st} nome={nome} ora={ora} scegli={(id) => invia({ tipo: "scegli", id })} segna={segna} />
      {raggio && (
        <span
          key={raggio.n}
          className={s.raggio}
          data-stato={raggio.stato}
          aria-hidden
          style={{ left: raggio.x, top: raggio.y, width: raggio.lungo, transform: `rotate(${raggio.angolo}rad)` }}
        />
      )}
    </div>
  );
}

/* ── Lo schermo del titolare ── */

function Pannello({ g, st, nome, ora }: { g: Giornata; st: Stato; nome: string; ora: string }) {
  const ore = g.alle - g.dalle;
  const quanti = (x: StatoLavoro) => g.lavori.filter((l) => st.voci[l.id].stato === x).length;
  const fatti = quanti("fatto");
  const inCorso = quanti("in-corso");
  const fermi = quanti("fermo");
  const conto = [
    { stato: "fatto", n: fatti, parola: fatti === 1 ? "fatto" : "fatti" },
    { stato: "in-corso", n: inCorso, parola: "in corso" },
    { stato: "fermo", n: fermi, parola: fermi === 1 ? "fermo" : "fermi" },
  ] as const;

  return (
    <section className={s.pannello} aria-label={`Lo schermo ${g.posto}`}>
      <header className={s.testata}>
        <div className={s.insegna}>
          <p className={s.nome} data-lungo={nome.length > 20 || undefined}>
            {nome}
          </p>
          <p className={s.posto}>Lo schermo {g.posto}</p>
        </div>
        <p className={s.orologio}>{ora}</p>
      </header>

      <ul className={s.conto} aria-label="Il conto della giornata">
        {conto.map((c) => (
          <li key={c.stato} data-stato={c.stato} data-zero={c.n === 0 || undefined}>
            <Segno stato={c.stato} />
            <b key={c.n} className={c.n !== g.lavori.filter((l) => (l.stato ?? "da-fare") === c.stato).length ? s.scatto : undefined}>
              {c.n}
            </b>
            <span>{c.parola}</span>
          </li>
        ))}
      </ul>

      <div className={s.tempo}>
        <div className={s.ore} aria-hidden>
          {Array.from({ length: ore / 2 + 1 }, (_, i) => (
            <span key={i} style={{ "--da": (i * 2) / ore } as CSSProperties}>
              {g.dalle + i * 2 < 10 && <i>0</i>}
              {g.dalle + i * 2}
              <i>:00</i>
            </span>
          ))}
        </div>
        {g.persone.map((p, chi) => (
          <div key={p.nome} className={s.persona}>
            <p className={s.chi}>
              <b>{p.nome}</b> <span>{p.ruolo}</span>
            </p>
            <ul className={s.corsia} aria-label={`La giornata di ${p.nome}`}>
              {g.lavori
                .filter((l) => l.chi === chi)
                .map((l) => {
                  const v = st.voci[l.id];
                  return (
                    <li
                      key={l.id}
                      className={s.lavoro}
                      data-lavoro={l.id}
                      data-stato={v.stato}
                      data-toccato={v.tocco > 0 || undefined}
                      style={{ "--da": (inOre(l.ora) - g.dalle) / ore, "--per": l.durata / 60 / ore } as CSSProperties}
                    >
                      <span key={`luce-${v.tocco}`} className={s.luce} aria-hidden />
                      <span key={`testo-${v.tocco}`} className={s.dentro}>
                        <Segno stato={v.stato} />
                        <span className={s.parole}>
                          <b>{l.titolo}</b>
                          <span>{v.motivo ? `Fermo: ${minuscola(v.motivo)}` : `${l.ora}, ${PAROLE[v.stato]}`}</span>
                        </span>
                      </span>
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      </div>

      <div className={s.novita} role="status" aria-label="Ultime novità">
        {st.novita ? (
          <p key={st.tocchi} className={s.arriva}>
            <b>{st.novita.ora}</b>
            <span>{st.novita.testo}</span>
          </p>
        ) : (
          <p>
            <span>Le ultime novità dal telefono compaiono qui.</span>
          </p>
        )}
      </div>
    </section>
  );
}

/* ── Il telefono di chi lavora ── */

/** Fuori dal componente: così parte solo all’apertura del foglio e non a ogni aggiornamento. */
const fuoco = (el: HTMLButtonElement | null) => el?.focus({ preventScroll: true });

function Telefono({
  g,
  st,
  nome,
  ora,
  scegli,
  segna,
}: {
  g: Giornata;
  st: Stato;
  nome: string;
  ora: string;
  scegli: (id: string) => void;
  segna: (l: Lavoro, stato: StatoLavoro, da: HTMLElement, motivo?: string) => void;
}) {
  const [motivi, setMotivi] = useState(false);
  const tastoProblema = useRef<HTMLButtonElement>(null);
  const persona = g.persone[0];
  const miei = delTelefono(g);
  const lavoro = miei.find((l) => l.id === st.scelto) ?? null;
  const voce = lavoro ? st.voci[lavoro.id] : null;
  const chiuso = !voce || voce.stato === "fatto";
  const puoiIniziare = !chiuso && voce.stato !== "in-corso";

  function chiudiMotivi() {
    setMotivi(false);
    // il fondo torna attivo solo dopo il disegno: prima il tasto non può ricevere il fuoco
    requestAnimationFrame(() => tastoProblema.current?.focus({ preventScroll: true }));
  }

  return (
    <section className={s.telefono} aria-label={`Il telefono di ${persona.nome}`}>
      <div className={s.vetro}>
        <div className={s.pagina} inert={motivi}>
          <header className={s.saluto}>
            <div>
              <p className={s.ciao}>Ciao {persona.nome}</p>
              <p className={s.dove}>{nome}</p>
            </div>
            <p className={s.oraTelefono}>{ora}</p>
          </header>

          <ol className={s.elenco} aria-label="I tuoi lavori di oggi">
            {miei.map((l) => {
              const stato = st.voci[l.id].stato;
              return (
                <li key={l.id}>
                  <button type="button" className={s.riga} data-stato={stato} aria-pressed={l.id === st.scelto} onClick={() => scegli(l.id)}>
                    <span className={s.quando}>{l.ora}</span>
                    <span className={s.cosa}>{l.titolo}</span>
                    <span className={s.nascosto}>, {PAROLE[stato]}</span>
                    <Segno stato={stato} />
                  </button>
                </li>
              );
            })}
          </ol>

          <div className={s.adesso} data-stato={voce?.stato ?? "fatto"} key={`${st.scelto}-${voce?.stato}`} data-muovi={st.tocchi > 0 || undefined}>
            {lavoro && voce ? (
              <>
                <h3 className={s.titolo}>{lavoro.titolo}</h3>
                <p className={s.dettaglio}>
                  {voce.stato === "fermo" ? `Fermo: ${minuscola(voce.motivo ?? "")}. Tocca Inizio quando riparti.` : lavoro.dettaglio}
                </p>
                <p className={s.misura}>
                  Dalle {lavoro.ora}, {durataInParole(lavoro.durata)}
                </p>
              </>
            ) : (
              <>
                <h3 className={s.titolo}>Per oggi hai finito</h3>
                <p className={s.dettaglio}>Tutti e quattro i lavori sono segnati come fatti.</p>
              </>
            )}
          </div>

          <div className={s.comandi}>
            {st.novita ? (
              <p key={st.tocchi} className={s.conferma}>
                Arrivato {g.posto} alle {st.novita.ora}
              </p>
            ) : (
              <p className={s.invito}>Tocca Inizio e guarda l’altro schermo</p>
            )}
            <button
              type="button"
              className={`${s.tasto} ${s.inizio}`}
              aria-disabled={!puoiIniziare}
              onClick={(e) => lavoro && puoiIniziare && segna(lavoro, "in-corso", e.currentTarget)}
            >
              Inizio
            </button>
            <button
              type="button"
              className={`${s.tasto} ${s.fatto}`}
              aria-disabled={chiuso}
              onClick={(e) => lavoro && !chiuso && segna(lavoro, "fatto", e.currentTarget)}
            >
              Fatto
            </button>
            <button
              type="button"
              ref={tastoProblema}
              className={`${s.tasto} ${s.problema}`}
              aria-disabled={chiuso}
              aria-expanded={motivi}
              onClick={() => !chiuso && setMotivi(true)}
            >
              <Segno stato="fermo" />
              Problema
            </button>
          </div>
        </div>

        {motivi && lavoro && (
          <div
            className={s.foglio}
            role="dialog"
            aria-label="Cosa è successo?"
            onKeyDown={(e) => {
              if (e.key === "Escape") chiudiMotivi();
            }}
          >
            <div className={s.foglioTesta}>
              <p>Cosa è successo?</p>
              <button type="button" className={s.chiudi} onClick={chiudiMotivi} aria-label="Chiudi senza segnalare">
                <X size={24} strokeWidth={2} aria-hidden />
              </button>
            </div>
            {lavoro.motivi.map((m, i) => (
              <button
                key={m}
                type="button"
                className={s.motivo}
                ref={i === 0 ? fuoco : undefined}
                onClick={(e) => {
                  segna(lavoro, "fermo", e.currentTarget, m);
                  chiudiMotivi();
                }}
              >
                {m}
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
