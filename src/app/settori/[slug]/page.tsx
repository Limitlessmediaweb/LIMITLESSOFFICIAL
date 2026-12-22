import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Apertura } from "@/components/brand/Apertura";
import { Figura, VideoTocco } from "@/components/brand/Figura";
import { PrezzoDa } from "@/components/brand/PrezzoDa";
import { BottoneAnalisi } from "@/components/brand/Pulsanti";
import { Sezione, Voce } from "@/components/brand/Sezione";
import { FaqList } from "@/components/sections/Faq";
import { JsonLd } from "@/components/ui/JsonLd";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { azienda } from "@/data/azienda";
import { TEMPI } from "@/data/servizi";
import { getSettore, settori } from "@/data/settori";
import { clean, hasPlaceholder } from "@/lib/placeholder";
import { pageMetadata, SITE_URL, breadcrumbJsonLd } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return settori.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const s = getSettore(slug);
  if (!s) return {};
  const meta = pageMetadata({ title: s.title, description: s.description, path: `/settori/${s.slug}` });
  // bozza: non indicizzata finché Riccardo non la approva
  return s.pubblica ? meta : { ...meta, robots: { index: false, follow: false } };
}

/** Nelle bozze i segnaposto restano visibili (evidenziati), così si vede cosa manca. */
function Testo({ children }: { children: string }) {
  if (!hasPlaceholder(children)) return <>{children}</>;
  return <mark className="todo">{children}</mark>;
}

/** «/mese» dei dati diventa «al mese» in pagina. */
const unitaInChiaro = (u?: string) => (u === "/mese" ? "al mese" : undefined);

/** Prima lettera maiuscola e punto finale, per le note scritte nei dati come incisi. */
const frase = (t: string) => {
  const x = t.replace("/mese", "\u00a0al mese");
  return `${x.charAt(0).toUpperCase()}${x.slice(1)}${/[.!?]$/.test(x) ? "" : "."}`;
};

export default async function SettorePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = getSettore(slug);
  if (!s) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: clean(s.h1),
    serviceType: s.etichetta,
    description: s.description,
    provider: { "@id": `${SITE_URL}/#service` },
    areaServed: azienda.zoneServite.map((name) => ({ "@type": "AdministrativeArea", name })),
    offers: { "@type": "Offer", priceCurrency: "EUR", price: s.prezzo.da, description: `da ${s.prezzo.da} €${s.prezzo.unita ?? ""}` },
  };

  const testoCaso = (
    <>
      <h3 className="font-display text-voce font-medium">
        <Testo>{s.caso.titolo}</Testo>
      </h3>
      <p className="lettura mt-3 text-fg-muted">
        <Testo>{s.caso.testo}</Testo>
      </p>
      {s.caso.link && (
        <p className="mt-4">
          <a href={s.caso.link} target="_blank" rel="noopener" className="link text-fg">
            Apri il sito
            <span className="sr-only"> (si apre in una nuova scheda)</span>
          </a>
        </p>
      )}
    </>
  );

  return (
    <>
      {!s.pubblica && (
        <p className="bg-nebbia">
          <span className="wrap block py-3 text-sm text-fg-muted">Bozza da approvare: questa pagina non è ancora visibile su Google.</span>
        </p>
      )}
      <Apertura
        largo
        titolo={s.h1}
        attacco={s.intro}
        nota={`Ti risponde ${azienda.titolare}, il titolare.`}
      >
        <BottoneAnalisi />
        <WhatsAppButton sezione={s.sezioneWa} posizione={`settore_${s.slug}_hero`} variant="ghost" />
      </Apertura>

      <Sezione
        id="lavoro"
        tono="nebbia"
        titolo="Un lavoro da guardare."
        intro={s.caso.concept ? "L’attività di questo esempio l’abbiamo inventata noi, per mostrarti come lavoriamo. Il lavoro è nostro." : undefined}
      >
        {s.caso.video ? (
          <div className="grid gap-6 sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] sm:items-end">
            <VideoTocco src={s.caso.video.src} poster={s.caso.video.poster} descrizione={s.caso.video.alt} />
            <div>{testoCaso}</div>
          </div>
        ) : (
          <>
            {s.caso.immagine && (
              <Figura src={s.caso.immagine.src} alt={s.caso.immagine.alt} w={1200} h={750} inquadrata sizes="(min-width: 1024px) 680px, 100vw" className="mb-8" />
            )}
            {testoCaso}
          </>
        )}
      </Sezione>

      <Sezione id="problemi" titolo="Forse succede anche a te.">
        <ul className="righe">
          {s.problemi.map((p) => (
            <li key={p} className="text-lead">
              {p}
            </li>
          ))}
        </ul>
      </Sezione>

      <Sezione id="cosa-facciamo" titolo="Cosa facciamo.">
        <div className="righe">
          {s.cosa.map((c) => (
            <Voce key={c.t} nome={c.t}>
              <p>{c.d}</p>
            </Voce>
          ))}
        </div>
      </Sezione>

      <FaqList items={s.faq} title="Domande." tono="nebbia" />

      <Sezione id="zona" titolo="Dove lavoriamo e da quanto si parte.">
        <div className="righe">
          <Voce nome="Dove">
            <p>{s.zona}</p>
          </Voce>
          <Voce nome="Il prezzo">
            <PrezzoDa da={s.prezzo.da} unita={unitaInChiaro(s.prezzo.unita)} nota={s.prezzo.nota && frase(s.prezzo.nota)} />
            <p>Il prezzo preciso dipende da cosa ti serve, e lo leggi nel preventivo. {TEMPI}</p>
          </Voce>
        </div>
        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
          <BottoneAnalisi />
          <Link href="/servizi" className="btn btn-ghost">
            Guarda tutti i servizi
          </Link>
        </div>
      </Sezione>
      <JsonLd data={jsonLd} />
      <JsonLd data={breadcrumbJsonLd([{ name: clean(s.etichetta), path: `/settori/${s.slug}` }])} />
    </>
  );
}
