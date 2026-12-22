import type { Metadata } from "next";
import { Apertura } from "@/components/brand/Apertura";
import { BottoneAnalisi } from "@/components/brand/Pulsanti";
import { Sezione, Voce } from "@/components/brand/Sezione";
import { JsonLd } from "@/components/ui/JsonLd";
import { SocialLink } from "@/components/ui/Social";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { azienda, telHref } from "@/data/azienda";
import { PRENOTA_URL } from "@/data/nav";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Contatti: siti, video e gestionali a Pavia | LIMITLESS",
  description:
    "Scrivici su WhatsApp al 350 070 4573 o via email: ci racconti cosa fai e ti diciamo da dove partiremmo. Consulenza e preventivo gratuiti.",
  path: "/contatti",
});

/**
 * L’unica pagina senza la fascia scura dei contatti: qui i contatti sono il corpo.
 * Niente orari né tempi di risposta finché Riccardo non li conferma (DIAGNOSI G3).
 */
export default function ContattiPage() {
  const nome = azienda.titolare.split(" ")[0];
  return (
    <>
      <Apertura
        largo
        titolo={
          <>
            Scrivi o chiama. <br className="hidden sm:block" />
            Ti risponde {nome}.
          </>
        }
        attacco={`${azienda.titolare} è il titolare, ed è lui che segue il tuo lavoro. Raccontagli cosa fai e cosa non gira: ti dice da dove partirebbe e quanto costa.`}
        nota={
          <>
            Preferisci fissare un orario?{" "}
            <a href={PRENOTA_URL} className="link text-fg">
              Prenota una chiamata
            </a>
            .
          </>
        }
      >
        <a href={telHref} className="w-full font-display text-display leading-none">
          <span className="sr-only">Chiama il </span>
          {azienda.telefonoBreve}
        </a>
        <BottoneAnalisi />
        <WhatsAppButton sezione="Contatti" posizione="contatti_apertura" variant="ghost" />
      </Apertura>

      <Sezione id="chi-risponde" titolo="Chi risponde e dove lavoriamo.">
        <div className="righe">
          <Voce nome="Chi risponde">
            <p>
              <strong className="font-semibold text-fg">{azienda.titolare}</strong>, il titolare. Al telefono e su WhatsApp trovi lui, e resta lui a seguire il
              lavoro fino alla consegna.
            </p>
          </Voce>
          <Voce nome="Dove lavoriamo">
            <p>Di persona tra Pavia, Lodi, Piacenza e Milano: veniamo da te quando serve. Online nel resto d&rsquo;Italia.</p>
          </Voce>
          <Voce nome="Email">
            <p>
              Se preferisci scrivere con calma:
              <a href={`mailto:${azienda.email}`} className="link block w-fit max-w-full [overflow-wrap:anywhere] text-fg">
                {azienda.email}
              </a>
            </p>
          </Voce>
        </div>
      </Sezione>

      <Sezione id="dati" tono="nebbia" titolo="I dati dell’attività.">
        <dl className="righe">
          {[
            ["Ragione sociale", azienda.ragioneSociale],
            ["Partita IVA", azienda.piva],
            ["Sede", `${azienda.sede.comune} (${azienda.sede.provincia})`],
          ].map(([k, v]) => (
            <div key={k} className="grid gap-1 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-6">
              <dt className="text-fg-muted">{k}</dt>
              <dd className="font-semibold">{v}</dd>
            </div>
          ))}
          <div className="grid gap-1 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-6">
            <dt className="text-fg-muted">PEC</dt>
            <dd>
              <a href={`mailto:${azienda.pec}`} className="link break-all font-semibold">
                {azienda.pec}
              </a>
            </dd>
          </div>
        </dl>
        <p className="lettura mt-8 text-fg-muted">
          I lavori li pubblichiamo anche su{" "}
          <SocialLink rete="instagram" posizione="contatti" className="link text-fg">
            Instagram<span className="sr-only"> (si apre in una nuova scheda)</span>
          </SocialLink>{" "}
          e{" "}
          <SocialLink rete="tiktok" posizione="contatti" className="link text-fg">
            TikTok<span className="sr-only"> (si apre in una nuova scheda)</span>
          </SocialLink>
          .
        </p>
      </Sezione>
      <JsonLd data={breadcrumbJsonLd([{ name: "Contatti", path: "/contatti" }])} />
    </>
  );
}
