import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";
import { PrenotaLink } from "@/components/ui/PrenotaLink";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { azienda, telHref } from "@/data/azienda";
import { domande22, fotogrammi, giornata, perChi, servizi22 } from "@/data/casa";
import { SpotInquadrato } from "./SpotInquadrato";

/*
 * Home del 22/12: un solo momento forte (l'inquadratura dell'apertura), tutto il resto è fermo.
 * Componenti server: l'unico JavaScript della pagina è il tasto dello spot.
 */

const numero = azienda.telefono.replace("+39 ", "");

/** 1 · Apertura: chi siamo per chi legge, cosa facciamo, dove, e l'analisi gratuita. */
export function Apertura() {
  return (
    <section aria-labelledby="casa-title" className="ap">
      <div className="wrap ap-testo">
        <h1 id="casa-title">
          <span>Il tuo lavoro è buono.</span> <span>Facciamo che ti trovino.</span>
        </h1>
        <p className="ap-cosa">Spot e video, siti web, gestionali e automazioni per attività locali, piccoli produttori e aziende.</p>
        <div className="ap-azioni">
          {/* senza pre-caricamento: su telefono porterebbe subito qui le animazioni dell'altra pagina */}
          <Link href="/analisi-gratuita" prefetch={false} className="btn btn-accent">
            Chiedi l&apos;analisi gratuita
          </Link>
          <WhatsAppButton sezione="Home" posizione="apertura_home" variant="ghost" className="ap-wa" />
        </div>
        <p className="ap-dove">Di persona a Pavia, Lodi, Piacenza e Milano. Online in tutta Italia.</p>
      </div>
      <div className="ap-scena">
        <picture>
          <source media="(max-width: 1023.98px)" srcSet="/media/home22/botte-telefono.avif" width={900} height={1375} />
          <img
            src="/media/home22/botte-2048.avif"
            srcSet="/media/home22/botte-1400.avif 1400w, /media/home22/botte-2048.avif 2048w"
            sizes="118vw"
            alt=""
            width={2048}
            height={1040}
            fetchPriority="high"
            decoding="async"
          />
        </picture>
        <SpotInquadrato />
      </div>
    </section>
  );
}

function Voce({ s }: { s: (typeof servizi22)[keyof typeof servizi22] }) {
  return (
    <div className="voce">
      <h3>{s.titolo}</h3>
      <p className="voce-frase">{s.frase}</p>
      <p className="voce-prezzo">{s.prezzo}</p>
      <Link href={s.href} className="filo">
        {s.link}
      </Link>
    </div>
  );
}

/** 2 · Cosa facciamo: i tre servizi mostrati sulla stessa cantina inventata. */
export function CosaFacciamo() {
  return (
    <section id="prodotti" aria-labelledby="cosa-title" className="scroll-mt-20">
      <div className="wrap cosa-intro">
        <h2 id="cosa-title">Tre lavori per la stessa cantina.</h2>
        <p>Tenuta Ombralta non esiste: l&apos;abbiamo inventata per farti vedere cosa facciamo, dal primo spot agli ordini da spedire.</p>
      </div>

      <div className="wrap riga riga-spot">
        <Voce s={servizi22.spot} />
        <ul className="pellicola" aria-label="Cinque fotogrammi dello spot">
          {fotogrammi.map((x) => (
            <li key={x.f}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/media/home22/f-${x.f}.avif`} alt={x.alt} width={480} height={853} loading="lazy" decoding="async" />
            </li>
          ))}
        </ul>
      </div>

      <div className="riga-sito">
        <div className="sito-foto">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="sito-pc"
            src="/media/home22/sito-ombralta.avif"
            alt="La pagina iniziale del sito di Tenuta Ombralta sul computer: filari al tramonto, «Il vino si capisce camminando» e il pulsante per prenotare una visita"
            width={1440}
            height={900}
            loading="lazy"
            decoding="async"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="sito-tel" src="/media/home22/sito-ombralta-telefono.avif" alt="Lo stesso sito sul telefono, con i pulsanti grandi" width={560} height={1212} loading="lazy" decoding="async" />
        </div>
        <Voce s={servizi22.sito} />
      </div>

      <div className="riga-gest">
        <div className="wrap">
          <Voce s={servizi22.gestionale} />
          <div className="foglio">
            <p className="foglio-testa">
              <strong>Oggi in cantina</strong>
              <span>Esempio con dati inventati</span>
            </p>
            <ul>
              {giornata.map((g) => (
                <li key={g.cosa}>
                  <div>
                    <strong>{g.cosa}</strong>
                    <span>{g.nota}</span>
                  </div>
                  <span className="foglio-chi">
                    <span className="sr-only">Se ne occupa: </span>
                    {g.chi}
                  </span>
                  <span className={`foglio-stato ${g.tono}`}>{g.stato}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/** 3 · Per chi lavoriamo: tre tipi di attività, ognuna con un lavoro concept. */
export function PerChi() {
  return (
    <section id="lavori" aria-labelledby="chi-title" className="wrap chi scroll-mt-20">
      <div className="chi-intro">
        <h2 id="chi-title">Per chi lavoriamo.</h2>
        <p>Anche queste attività sono inventate da noi. Il lavoro che vedi è nostro.</p>
      </div>
      <ul className="chi-griglia">
        {perChi.map((p) => {
          const fuori = p.href.startsWith("http");
          const dentro = (
            <>
              <span className="chi-foto">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.img} alt={p.alt} width={p.w} height={p.h} loading="lazy" decoding="async" />
              </span>
              <span className="filo">
                {p.lavoro}
                {fuori && <span className="sr-only"> (si apre in una nuova scheda)</span>}
              </span>
            </>
          );
          return (
            <li key={p.id} className={`chi-${p.id}`}>
              <h3>{p.titolo}</h3>
              <p>{p.chi}</p>
              {fuori ? (
                <a href={p.href} target="_blank" rel="noopener">
                  {dentro}
                </a>
              ) : (
                <Link href={p.href}>{dentro}</Link>
              )}
            </li>
          );
        })}
      </ul>
      <Link href="/lavori" className="btn btn-ghost chi-tutti">
        Guarda tutti i lavori
        <ArrowRight size={18} aria-hidden />
      </Link>
    </section>
  );
}

/** 4 · L'analisi gratuita: le cinque domande a cui rispondiamo. */
export function Analisi() {
  return (
    <section id="analisi" aria-labelledby="analisi-title" className="analisi scroll-mt-20">
      <div className="wrap">
        <div>
          <h2 id="analisi-title">Partiamo da un&apos;analisi gratuita.</h2>
          <p>Guardiamo la tua attività come la vede un cliente. Ti scriviamo cosa sistemare per primo, e poi decidi tu.</p>
          <Link href="/analisi-gratuita" className="btn analisi-btn">
            Chiedi l&apos;analisi gratuita
          </Link>
          <p className="analisi-nota">Non costa niente e non ti impegna.</p>
        </div>
        <div className="analisi-foglio">
          <h3>Le domande a cui rispondiamo</h3>
          <ul>
            {domande22.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** 5 · Contatti: il numero in grande, WhatsApp e il calendario. */
export function Contatti22() {
  return (
    <section id="contatti" aria-labelledby="contatti-title" className="fine scroll-mt-16">
      <span id="prenota" className="absolute top-0" aria-hidden />
      <picture>
        <source media="(max-width: 767.98px)" srcSet="/media/home22/tramonto-900.avif" width={900} height={884} />
        <img src="/media/home22/tramonto-1920.avif" alt="" width={1920} height={1080} loading="lazy" decoding="async" />
      </picture>
      <div className="wrap">
        <h2 id="contatti-title">Ti risponde Riccardo, che poi fa il lavoro.</h2>
        <a href={telHref} className="fine-numero" aria-label={`Chiama il ${numero}`}>
          <Phone aria-hidden />
          {numero}
        </a>
        <div className="fine-azioni">
          <WhatsAppButton sezione="Contatti" posizione="contatti_home" />
          <PrenotaLink label="Prenota una chiamata" />
        </div>
        <p>Se preferisci, veniamo noi da te: Pavia, Lodi, Piacenza, Milano e dintorni.</p>
      </div>
    </section>
  );
}
