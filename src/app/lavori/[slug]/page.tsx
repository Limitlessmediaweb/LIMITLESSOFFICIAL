import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { statSync } from "node:fs";
import { join } from "node:path";
import { Apertura } from "@/components/brand/Apertura";
import { ApriSito } from "@/components/brand/ApriSito";
import { VideoTocco } from "@/components/brand/Figura";
import { nomeLavoro, settoreInFrase } from "@/components/brand/nomi";
import { BottoneAnalisi } from "@/components/brand/Pulsanti";
import { Sezione, Voce } from "@/components/brand/Sezione";
import { VideoIntero } from "@/components/brand/VideoIntero";
import { JsonLd } from "@/components/ui/JsonLd";
import { getProgetto, sitoSpot } from "@/data/progetti";
import { mediaProgetto } from "@/lib/media";
import { clean } from "@/lib/placeholder";
import { pageMetadata, SITE_URL, breadcrumbJsonLd } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return sitoSpot.map((p) => ({ slug: p.slug }));
}

/** Description entro i 155 caratteri, tagliata a parola intera. */
function taglia(s: string, max = 155) {
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,:;–-]+$/, "") + "…";
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProgetto(slug);
  if (!p) return {};
  return pageMetadata({
    title: `${p.nome} – Sito e spot | LIMITLESS`,
    description: taglia(
      `${clean(p.frase)} Progetto concept di LIMITLESS: guarda il sito animato e lo spot per ${clean(p.settore).toLowerCase()}.`,
    ),
    path: `/lavori/${p.slug}`,
  });
}

/** Scheda di un lavoro: l’idea, il sito (da computer e da telefono), lo spot, il lavoro successivo. */
export default async function ProgettoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProgetto(slug);
  if (!p || p.tipo !== "sito-spot") notFound();

  const m = mediaProgetto(p);
  const idx = sitoSpot.findIndex((x) => x.slug === p.slug);
  const next = sitoSpot[(idx + 1) % sitoSpot.length];
  const nome = clean(p.nome);
  /** Il nome come lo si legge in pagina (senza tutto maiuscolo). */
  const titolo = nomeLavoro(p.nome);
  const idea = (p.idea ?? []).map(clean).filter(Boolean);

  const videoJsonLd = m.spot && {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: `Spot ${nome}`,
    description: clean(p.frase),
    thumbnailUrl: [`${SITE_URL}${m.spot.poster}`],
    contentUrl: `${SITE_URL}${m.spot.mp4}`,
    uploadDate: statSync(join(process.cwd(), "public", m.spot.mp4)).mtime.toISOString(),
    inLanguage: "it-IT",
    publisher: { "@id": `${SITE_URL}/#organization` },
  };

  // computer e telefono alla stessa altezza: al telefono va la quota di larghezza che gli spetta per proporzioni
  const quotaTelefono =
    m.sitoDesktop && m.sitoMobile
      ? m.sitoMobile.width / m.sitoMobile.height / (m.sitoMobile.width / m.sitoMobile.height + m.sitoDesktop.width / m.sitoDesktop.height)
      : 0;

  return (
    <>
      <Apertura
        titolo={titolo}
        attacco={clean(p.frase)}
        nota={
          p.concept
            ? `Lavoro dimostrativo: ${titolo} è un’attività che abbiamo inventato noi. Il sito e lo spot li abbiamo fatti noi.`
            : undefined
        }
      >
        <BottoneAnalisi />
        {p.sitoUrl && <ApriSito href={p.sitoUrl} slug={p.slug} nome={titolo} aspetto="pulsante" />}
      </Apertura>

      {idea.length > 0 && (
        <Sezione id="idea" titolo="L’idea.">
          <ul className="righe">
            {idea.map((riga) => (
              <li key={riga} className="font-display text-voce">
                {riga}
              </li>
            ))}
          </ul>
        </Sezione>
      )}

      {(m.sitoDesktop || m.sitoMobile) && (
        <Sezione
          id="sito"
          tono="nebbia"
          larga
          titolo={m.sitoDesktop && m.sitoMobile ? "Il sito, da computer e da telefono." : "Il sito."}
          intro="Due registrazioni dello schermo, mentre si scorre la pagina. Partono quando le tocchi."
        >
          <div className="flex flex-col gap-12 lg:flex-row lg:items-start lg:gap-6" style={{ "--quota": quotaTelefono } as React.CSSProperties}>
            {m.sitoDesktop && (
              <VideoTocco
                formato="16/10"
                className="min-w-0 lg:flex-1"
                src={m.sitoDesktop.mp4}
                poster={m.sitoDesktop.poster ?? ""}
                descrizione={`Il sito di ${titolo} visto da computer, mentre si scorre la pagina`}
                didascalia="Da computer."
              />
            )}
            {m.sitoMobile && (
              <VideoIntero
                className={m.sitoDesktop ? "w-full max-w-[17.5rem] lg:max-w-none lg:shrink-0 lg:basis-[calc((100%-1.5rem)*var(--quota))]" : "w-full max-w-[17.5rem]"}
                src={m.sitoMobile.mp4Mobile ?? m.sitoMobile.mp4}
                poster={m.sitoMobile.poster ?? undefined}
                w={m.sitoMobile.width}
                h={m.sitoMobile.height}
                descrizione={`Il sito di ${titolo} visto da telefono, mentre si scorre la pagina`}
                didascalia="Da telefono."
              />
            )}
          </div>
          {p.sitoUrl && (
            <p className="lettura mt-12 text-fg-muted">
              Il sito è online e lo puoi provare dal tuo telefono. <ApriSito href={p.sitoUrl} slug={p.slug} nome={titolo} />.
            </p>
          )}
        </Sezione>
      )}

      {m.spot && (
        <Sezione
          id="spot"
          titolo="Lo spot."
          intro="È verticale, nel formato di Instagram, TikTok e WhatsApp, e racconta la stessa attività del sito."
        >
          <VideoTocco
            className="max-w-[24rem]"
            src={m.spot.mp4}
            poster={m.spot.poster ?? ""}
            descrizione={`Lo spot di ${titolo}, ${settoreInFrase(p.settore)}`}
            didascalia={`Spot dimostrativo per ${titolo}.`}
          />
        </Sezione>
      )}

      <Sezione id="altri-lavori" tono={m.spot ? "nebbia" : "bianco"} titolo="Altri lavori.">
        <div className="righe">
          {next && next.slug !== p.slug && (
            <Voce nome="Il lavoro successivo">
              <p>
                <Link href={`/lavori/${next.slug}`} className="link font-semibold text-fg">
                  {nomeLavoro(next.nome)}
                </Link>
                <span className="block">Sito e spot, {settoreInFrase(next.settore)}.</span>
              </p>
            </Voce>
          )}
          <Voce nome="Tutti i lavori">
            <p>
              Siti, spot e video di immobili, in una pagina sola.{" "}
              <Link href="/lavori" className="link text-fg">
                Torna ai lavori
              </Link>
              .
            </p>
          </Voce>
        </div>
      </Sezione>

      {videoJsonLd && <JsonLd data={videoJsonLd} />}
      <JsonLd data={breadcrumbJsonLd([{ name: "Lavori", path: "/lavori" }, { name: nome, path: `/lavori/${p.slug}` }])} />
    </>
  );
}
