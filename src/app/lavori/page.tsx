import type { Metadata } from "next";
import Link from "next/link";
import { Apertura } from "@/components/brand/Apertura";
import { ApriSito } from "@/components/brand/ApriSito";
import { Figura, VideoTocco } from "@/components/brand/Figura";
import { nomeLavoro, settoreInFrase } from "@/components/brand/nomi";
import { BottoneAnalisi } from "@/components/brand/Pulsanti";
import { Sezione } from "@/components/brand/Sezione";
import { JsonLd } from "@/components/ui/JsonLd";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { PORTFOLIO_URL } from "@/data/nav";
import { mediaProgetto, progettiConMedia } from "@/lib/media";
import { clean } from "@/lib/placeholder";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Lavori: siti web, spot e video tour | LIMITLESS",
  description:
    "Siti web, spot video e walk tour di LIMITLESS per profumi, ristoranti, artigiani, immobili e brand. I concept sono progetti nostri per attività inventate.",
  path: "/lavori",
});

/** Sito dimostrativo per un’officina: è online ma non ha una scheda in /lavori. */
const QUOTAZERO = { nome: "Meccanica Quotazero", settore: "Officina meccanica", src: "/media/home22/quotazero.avif", href: "https://quotazero-demo.vercel.app" };

/** Nome e settore: la stessa didascalia sotto ogni lavoro. */
function Didascalia({ nome, settore }: { nome: string; settore: string }) {
  return (
    <>
      <span className="font-semibold text-fg">{nome}</span>
      <span className="block">{settore}</span>
    </>
  );
}

/**
 * Tre gruppi, ognuno con il suo formato: siti 16:10, spot 4:5, video di immobili con le loro proporzioni.
 * Che le attività sono inventate lo diciamo una volta, in apertura. Compaiono solo i lavori che hanno un video.
 */
export default function LavoriPage() {
  const siti = progettiConMedia("sito-spot").map((p) => ({ p, nome: nomeLavoro(p.nome), settore: clean(p.settore) }));

  const spot = progettiConMedia("spot").flatMap((p) => {
    const v = mediaProgetto(p).spot;
    return v?.poster ? [{ p, v, poster: v.poster, nome: nomeLavoro(p.nome), settore: clean(p.settore) }] : [];
  });

  const immobili = progettiConMedia("walktour").flatMap((p) => {
    const v = mediaProgetto(p).spot;
    return v?.poster ? [{ p, v, poster: v.poster, nome: nomeLavoro(p.nome), settore: clean(p.settore) }] : [];
  });
  // prima gli orizzontali, poi i verticali: così ogni fila ha un formato solo
  const orizzontali = immobili.filter((x) => !x.v.vertical);
  const verticali = immobili.filter((x) => x.v.vertical);
  // su computer stanno su una fila sola alla stessa altezza: la larghezza segue le proporzioni di ognuno
  const pesi = [...orizzontali.map(() => 2), ...verticali.map(() => 1)];
  const somma = pesi.reduce((a, b) => a + b, 0);

  return (
    <>
      <Apertura
        titolo="Siti, spot e video da guardare."
        attacco="Le attività di questi esempi le abbiamo inventate noi, per mostrarti come lavoriamo. Il lavoro è nostro."
      >
        <BottoneAnalisi />
        <WhatsAppButton sezione="Lavori" posizione="lavori_apertura" variant="ghost" />
      </Apertura>

      {siti.length > 0 && (
        <Sezione
          id="siti"
          tono="nebbia"
          larga
          titolo="Siti con il loro spot."
          intro="Ogni attività ha il suo sito e lo spot per i social. Tocca un’immagine per vedere tutti e due, oppure apri il sito e provalo."
        >
          <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {siti.map(({ p, nome, settore }) => (
              <li key={p.slug}>
                <Link href={`/lavori/${p.slug}`} className="block">
                  <Figura
                    src={`/media/siti/${p.slug}-hero.jpg`}
                    alt={`La prima schermata del sito di ${nome}, ${settoreInFrase(p.settore)}`}
                    w={1440}
                    h={900}
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  />
                </Link>
                <p className="mt-3 text-sm text-fg-muted">
                  <Link href={`/lavori/${p.slug}`} className="link font-semibold text-fg">
                    {nome}
                  </Link>
                  <span className="block">{settore}</span>
                </p>
                {p.sitoUrl && (
                  <p className="mt-2 text-sm">
                    <ApriSito href={p.sitoUrl} slug={p.slug} nome={nome} />
                  </p>
                )}
              </li>
            ))}
            {/* Sesto sito: ha solo la versione online, senza scheda */}
            <li>
              <a href={QUOTAZERO.href} target="_blank" rel="noopener" className="block" tabIndex={-1} aria-hidden>
                <Figura src={QUOTAZERO.src} alt="" w={1200} h={750} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
              </a>
              <p className="mt-3 text-sm text-fg-muted">
                <span className="font-semibold text-fg">{QUOTAZERO.nome}</span>
                <span className="block">{QUOTAZERO.settore}</span>
              </p>
              <p className="mt-2 text-sm">
                <ApriSito href={QUOTAZERO.href} slug="quotazero" nome={QUOTAZERO.nome} />
              </p>
            </li>
          </ul>
        </Sezione>
      )}

      {spot.length > 0 && (
        <Sezione
          id="spot"
          larga
          titolo="Spot."
          intro="Sono verticali, nel formato di Instagram, TikTok e WhatsApp. Partono quando li tocchi."
        >
          <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-3">
            {spot.map(({ p, v, poster, nome, settore }) => (
              <li key={p.slug}>
                <VideoTocco
                  src={v.mp4Mobile ?? v.mp4}
                  poster={poster}
                  descrizione={`Spot ${nome}, ${settoreInFrase(p.settore)}`}
                  didascalia={<Didascalia nome={nome} settore={settore} />}
                />
              </li>
            ))}
          </ul>
        </Sezione>
      )}

      {immobili.length > 0 && (
        <Sezione
          id="immobili"
          tono="nebbia"
          larga
          titolo="Video di immobili e strutture."
          intro="Una casa o una camera d’albergo viste stanza per stanza. Si parte dalle foto che hai già, anche quelle dell’annuncio."
        >
          <ul
            className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:flex"
            style={{ "--spazi": `${(pesi.length - 1) * 1.5}rem`, "--somma": somma } as React.CSSProperties}
          >
            {[...orizzontali, ...verticali].map(({ p, v, poster, nome, settore }, i) => (
              <li
                key={p.slug}
                className="lg:shrink-0 lg:basis-[calc((100%-var(--spazi))*var(--peso)/var(--somma))]"
                style={{ "--peso": pesi[i] } as React.CSSProperties}
              >
                <VideoTocco
                  formato={v.vertical ? "4/5" : "16/10"}
                  src={v.mp4Mobile ?? v.mp4}
                  poster={poster}
                  descrizione={`Video di ${nome}, ${settoreInFrase(p.settore)}`}
                  didascalia={<Didascalia nome={nome} settore={settore} />}
                />
              </li>
            ))}
          </ul>
          <p className="lettura mt-12 text-fg-muted">
            Qui c&rsquo;è una scelta. Gli altri lavori sono nel{" "}
            <a href={PORTFOLIO_URL} target="_blank" rel="noopener" className="link text-fg">
              portfolio completo
              <span className="sr-only"> (si apre in una nuova scheda)</span>
            </a>
            .
          </p>
        </Sezione>
      )}
      <JsonLd data={breadcrumbJsonLd([{ name: "Lavori", path: "/lavori" }])} />
    </>
  );
}
