import type { Metadata } from "next";
import Link from "next/link";
import { Domande } from "@/components/brand/Domande";
import { Chiusura } from "@/components/premium/Chiusura";
import { ControlloSito } from "@/components/premium/ControlloSito";
import { DemoHub } from "@/components/premium/DemoHub";
import { PrimaDopo } from "@/components/premium/PrimaDopo";
import { Proiezione } from "@/components/premium/Proiezione";
import { Vetrina } from "@/components/premium/Vetrina";
import s from "@/components/premium/home.module.css";
import { domande, passi } from "@/data/premium/home";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "LIMITLESS | Siti web, video e automazioni a Pavia e Milano",
  description:
    "Siti web, video, automazioni e gestionali per piccole attività. Di persona a Pavia, Lodi, Piacenza e Milano, online in tutta Italia. Analisi gratuita.",
  path: "/",
});

/**
 * Home «Ora blu»: chi visita scrive il nome della sua attività e tutta la pagina gliela mostra accesa.
 * Insegna, sito prima/dopo, controllo vero del suo sito, video, gestionale, come lavoriamo, domande, chiusura.
 */
export default function Home() {
  return (
    <>
      <Vetrina />

      <section id="sito" aria-labelledby="sito-t" className={`${s.chiara} ${s.parte}`}>
        <PrimaDopo />
      </section>

      <section id="controllo" aria-labelledby="controllo-t" className={`scuro ${s.parte}`}>
        <div className="wrap">
          <h2 id="controllo-t" className={s.titolo}>
            E il tuo sito, quante luci ha accese?
          </h2>
          <p className={s.attacco}>Scrivi l&rsquo;indirizzo. Lo apriamo adesso, davanti a te, e guardiamo quello che nota un cliente dal telefono.</p>
          <ControlloSito />
        </div>
      </section>

      <section id="hub" aria-labelledby="hub-t" className={`${s.chiara} ${s.parte}`}>
        <div className="wrap">
          <h2 id="hub-t" className={s.titolo}>
            E dentro, ognuno sa cosa fare.
          </h2>
          <p className={s.attacco}>
            L&rsquo;HUB è il gestionale che costruiamo sul tuo modo di lavorare. Chi è al lavoro tocca un tasto sul telefono, tu lo vedi subito. Provalo.
          </p>
          <DemoHub />
          <p className="mt-8">
            <Link href="/hub" className="link font-semibold">
              Come funziona l&rsquo;HUB
            </Link>
          </p>
        </div>
      </section>

      <section id="video" aria-labelledby="video-t" className={`scuro ${s.parte}`}>
        <Proiezione />
      </section>

      <section id="come-lavoriamo" aria-labelledby="come-t" className={s.parte}>
        <div className={`wrap ${s.due}`}>
          <h2 id="come-t" className={s.titolo}>
            Prima vedi, poi&nbsp;decidi.
          </h2>
          <ol className={s.passi}>
            {passi.map((p, i) => (
              <li key={p.t}>
                <span className={s.numero} aria-hidden>
                  {i + 1}
                </span>
                <div>
                  <h3>{p.t}</h3>
                  <p>{p.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="domande" aria-labelledby="domande-t" className={`${s.chiara} ${s.parte}`}>
        <div className={`wrap ${s.due}`}>
          <h2 id="domande-t" className={s.titolo}>
            Quello che ci chiedono di solito.
          </h2>
          <div className={s.domande}>
            <Domande items={domande} />
          </div>
        </div>
      </section>

      <Chiusura />
    </>
  );
}
