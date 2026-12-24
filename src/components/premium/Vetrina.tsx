"use client";

import { useEffect, useRef, useState } from "react";
import { waLink } from "@/data/azienda";
import { NOME_MAX, SETTORI, settori } from "@/data/premium/settori";
import scale from "@/data/premium/scena.json";
import { track } from "@/lib/analytics";
import { impostaNome, impostaSettore, useAttivita } from "@/lib/attivita";
import { insegne } from "@/lib/fontInsegne";
import { avviaScena, MISURE, ritaglio, type Motore, type Vista } from "@/lib/scena";
import s from "./vetrina.module.css";

const BASE = "/media/scena";

/** L'apertura: una bottega all'ora blu. Scrivi il nome della tua attività e l'insegna si accende. */
export function Vetrina() {
  const { nome, settore, personale } = useAttivita();
  const tela = useRef<HTMLCanvasElement>(null);
  const motore = useRef<Motore | null>(null);
  const [pronta, setPronta] = useState(false);
  const [ripiego, setRipiego] = useState<Vista | null>(null);
  const [accesa, setAccesa] = useState(true);
  const insegna = insegne[settore];
  const ultima = useRef({ testo: nome, ...insegna });

  // la scena parte quando il testo è già leggibile: prima viene la pagina, poi lo spettacolo
  useEffect(() => {
    const el = tela.current;
    if (!el) return;
    const ferma = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stretta = window.matchMedia("(max-width: 767px)");
    let controllo = new AbortController();
    let timer = 0;

    const avvia = async () => {
      controllo = new AbortController();
      const vista: Vista = stretta.matches ? "mobile" : "desktop";
      try {
        await document.fonts?.load(`${ultima.current.peso} 40px ${ultima.current.famiglia}`, ultima.current.testo);
        const m = await avviaScena(el, {
          vista,
          base: BASE,
          scale: scale[vista] as [number, number, number],
          ferma,
          accesa: ferma,
          prima: ultima.current,
          alPrimoQuadro: () => setPronta(true),
          segnale: controllo.signal,
        });
        if (controllo.signal.aborted) return m?.distruggi();
        if (!m) return setRipiego(vista);
        motore.current = m;
        timer = window.setTimeout(() => m.accendi(), 500);
      } catch {
        if (!controllo.signal.aborted) setRipiego(vista);
      }
    };
    let attesa = 0;
    const quandoLibera = () => {
      attesa = "requestIdleCallback" in window ? requestIdleCallback(() => void avvia(), { timeout: 1200 }) : (setTimeout(() => void avvia(), 200) as unknown as number);
    };
    if (document.readyState === "complete") quandoLibera();
    else window.addEventListener("load", quandoLibera, { once: true });

    const muovi = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      motore.current?.punta(e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5);
    };
    if (!ferma) window.addEventListener("pointermove", muovi, { passive: true });
    return () => {
      window.removeEventListener("load", quandoLibera);
      if ("cancelIdleCallback" in window) cancelIdleCallback(attesa);
      clearTimeout(attesa);
      clearTimeout(timer);
      controllo.abort();
      motore.current?.distruggi();
      motore.current = null;
      window.removeEventListener("pointermove", muovi);
    };
  }, []);

  // il nome sull'insegna segue quello che scrivi, lettera per lettera
  useEffect(() => {
    const scritta = { testo: nome.trim(), ...insegne[settore] };
    ultima.current = scritta;
    let vivo = true;
    motore.current?.scrivi(scritta);
    document.fonts?.load(`${scritta.peso} 40px ${scritta.famiglia}`, scritta.testo).then(() => vivo && motore.current?.scrivi(scritta), () => {});
    return () => {
      vivo = false;
    };
  }, [nome, settore]);

  const accendi = () => {
    setAccesa(true);
    motore.current?.accendi();
  };

  const messaggio = personale
    ? `Ciao Riccardo, vorrei l'analisi gratuita per ${nome.trim()} (${settori[settore].etichetta}).`
    : "Ciao Riccardo, vorrei l'analisi gratuita per la mia attività.";

  return (
    <section className={`scuro ${s.vetrina}`} aria-labelledby="apertura-t">
      <picture className={s.fondo}>
        <source media="(max-width: 767px)" srcSet={`${BASE}/mobile-spenta.avif`} width={860} height={1854} />
        <img src={`${BASE}/desktop-spenta.avif`} alt="" width={1920} height={1080} fetchPriority="high" decoding="async" />
      </picture>
      <canvas ref={tela} className={s.tela} data-pronta={pronta} aria-hidden />
      {ripiego && <InsegnaFerma vista={ripiego} accesa={accesa} testo={nome} famiglia={insegna.famiglia} />}
      <div className={s.velo} aria-hidden />

      <div className={`wrap ${s.dentro}`}>
        <h1 id="apertura-t" className={s.titolo}>
          Accendiamo la&nbsp;tua attività.
        </h1>
        <p className={s.attacco}>Siti, video e gestionali per chi ha un locale, un negozio, un&rsquo;officina. Scrivi il nome della tua: da qui in poi la pagina parla di te.</p>

        <form
          className={s.modulo}
          onSubmit={(e) => {
            e.preventDefault();
            accendi();
            (document.activeElement as HTMLElement | null)?.blur();
          }}
        >
          <label htmlFor="nome-attivita" className={s.etichetta}>
            Come si chiama la tua attività?
          </label>
          <div className={s.riga}>
            <input
              id="nome-attivita"
              className={s.campo}
              type="text"
              autoComplete="organization"
              autoCapitalize="words"
              spellCheck={false}
              enterKeyHint="go"
              maxLength={NOME_MAX}
              value={personale ? nome : ""}
              placeholder={settori[settore].esempio}
              onChange={(e) => {
                impostaNome(e.target.value);
                if (accesa) {
                  setAccesa(false);
                  motore.current?.spegni();
                }
              }}
              onBlur={() => !accesa && accendi()}
            />
            <button type="submit" className={`btn btn-accent ${s.accendi}`}>
              Accendi
            </button>
          </div>
          <fieldset className={s.tipi}>
            <legend className="sr-only">Che attività è?</legend>
            {SETTORI.map((k) => (
              <label key={k} className={s.tipo}>
                <input type="radio" name="tipo" value={k} checked={settore === k} onChange={() => (impostaSettore(k), accendi())} />
                <span>{settori[k].etichetta}</span>
              </label>
            ))}
          </fieldset>
        </form>

        <p className={s.invito}>
          <a className={s.analisi} href={waLink(messaggio)} target="_blank" rel="noopener" onClick={() => track("whatsapp_click", { posizione: "apertura" })}>
            Chiedi l&rsquo;analisi gratuita su WhatsApp
          </a>
        </p>
        <p className="sr-only" aria-live="polite">
          {personale && accesa ? `Insegna accesa: ${nome}` : ""}
        </p>
      </div>
    </section>
  );
}

/** Se il browser non regge la scena dal vivo: la stessa via, già accesa, con il nome scritto sopra. */
function InsegnaFerma({ vista, accesa, testo, famiglia }: { vista: Vista; accesa: boolean; testo: string; famiglia: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [r, setR] = useState<{ left: number; top: number; width: number; height: number } | null>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const oss = new ResizeObserver(([e]) => {
      const { width: w, height: h } = e.contentRect;
      const [x, y, tw, th] = ritaglio(vista, w, h);
      const [x0, y0, x1, y1] = MISURE[vista].insegna;
      setR({ left: ((x0 - x) / tw) * w, top: ((y0 - y) / th) * h, width: ((x1 - x0) / tw) * w, height: ((y1 - y0) / th) * h });
    });
    oss.observe(el);
    return () => oss.disconnect();
  }, [vista]);
  const f = MISURE[vista].fuoco;
  return (
    <div ref={box} className={s.ferma} data-accesa={accesa} aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${BASE}/${vista}-accesa.avif`} alt="" style={{ objectPosition: `${f[0] * 100}% ${f[1] * 100}%` }} />
      {r && (
        <span className={s.scritta} style={{ ...r, fontFamily: famiglia, fontSize: Math.min(r.height * 0.62, (r.width * 1.6) / Math.max(8, testo.length)) }}>
          {testo}
        </span>
      )}
    </div>
  );
}
