import type { Metadata } from "next";
import Link from "next/link";
import { Apertura } from "@/components/brand/Apertura";
import { Figura, VideoTocco } from "@/components/brand/Figura";
import { BottoneAnalisi, BottoneChiama } from "@/components/brand/Pulsanti";
import { Sezione, Voce } from "@/components/brand/Sezione";
import { azienda } from "@/data/azienda";
import { apertura, comeLavoriamo, cosaFacciamo, passiAnalisiHome, sitiHome, spotHome } from "@/data/casa";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "LIMITLESS | Siti web, video e automazioni a Pavia e Milano",
  description:
    "Siti web, video, automazioni e gestionali per piccole attività. Di persona a Pavia, Lodi, Piacenza e Milano, online in tutta Italia. Analisi gratuita.",
  path: "/",
});

/**
 * Home in sei parti, ognuna con un compito solo: apertura, cosa facciamo, lavori, come lavoriamo, analisi gratuita.
 * La sesta, i contatti, chiude ogni pagina (Footer). Niente prezzi qui: stanno in /servizi e /hub (BRAND.md, punto 6).
 */
export default function Home() {
  return (
    <>
      <Apertura
        largo
        titolo={
          <>
            Il tuo lavoro è buono. <br className="hidden lg:block" />
            Facciamo che ti trovino.
          </>
        }
        attacco={apertura.attacco}
        nota={`Ti risponde ${azienda.titolare}, il titolare.`}
        figura={
          <Figura
            src={apertura.foto.src}
            alt={apertura.foto.alt}
            w={apertura.foto.w}
            h={apertura.foto.h}
            formato="4/5"
            inquadrata
            subito
            srcSet="/media/home22/botte-telefono-640.avif 640w, /media/home22/botte-telefono.avif 900w"
            sizes="(min-width: 1024px) 400px, 100vw"
            didascalia={apertura.foto.didascalia}
          />
        }
      >
        <BottoneAnalisi />
        <BottoneChiama />
      </Apertura>

      <Sezione id="cosa-facciamo" titolo="Tre cose, fatte sulla tua attività.">
        <div className="righe">
          {cosaFacciamo.map((c) => (
            <Voce key={c.nome} nome={c.nome}>
              <p>
                <strong className="font-semibold text-fg">{c.perche}</strong> {c.testo}
              </p>
              <p>
                <Link href={c.href} className="link text-fg">
                  {c.link}
                </Link>
              </p>
            </Voce>
          ))}
        </div>
        <p className="lettura mt-8 text-fg-muted">
          Il prezzo lo sai prima di partire: è scritto nel preventivo. I prezzi di partenza li trovi nella{" "}
          <Link href="/servizi" className="link text-fg">
            pagina dei servizi
          </Link>
          .
        </p>
      </Sezione>

      <Sezione
        id="lavori"
        tono="nebbia"
        larga
        titolo="Lavori da guardare."
        intro="Le attività di questi esempi le abbiamo inventate noi, per mostrarti come lavoriamo. Il lavoro è nostro."
      >
        <ul className="grid gap-x-6 gap-y-12 md:grid-cols-3">
          {sitiHome.map((s) => (
            <li key={s.nome}>
              <a href={s.href} {...(s.esterno ? { target: "_blank", rel: "noopener" } : {})} className="group block">
                <Figura
                  src={s.src}
                  alt={s.alt}
                  w={s.w}
                  h={s.h}
                  sizes="(min-width: 768px) 33vw, 100vw"
                  didascalia={
                    <>
                      <span className="link font-semibold text-fg">{s.nome}</span>
                      <span className="block">
                        {s.cosa}
                        {s.esterno && <span className="sr-only"> (si apre in una nuova scheda)</span>}
                      </span>
                    </>
                  }
                />
              </a>
            </li>
          ))}
        </ul>
        <ul className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-3">
          {spotHome.map((s) => (
            <li key={s.nome}>
              <VideoTocco
                src={s.src}
                poster={s.poster}
                descrizione={s.descrizione}
                didascalia={
                  <>
                    <span className="font-semibold text-fg">{s.nome}</span>
                    <span className="block">{s.cosa}</span>
                  </>
                }
              />
            </li>
          ))}
        </ul>
        <p className="mt-12">
          <Link href="/lavori" className="btn btn-ghost">
            Guarda tutti i lavori
          </Link>
        </p>
      </Sezione>

      <Sezione id="come-lavoriamo" titolo="Come lavoriamo.">
        <div className="righe">
          {comeLavoriamo.map((c) => (
            <Voce key={c.nome} nome={c.nome}>
              <p>{c.testo}</p>
            </Voce>
          ))}
        </div>
      </Sezione>

      <Sezione
        id="analisi"
        tono="nebbia"
        titolo="Cosa vede un cliente quando ti cerca?"
        intro="Te lo scriviamo in una pagina, senza costi e senza impegno."
      >
        <ol className="righe">
          {passiAnalisiHome.map((p, i) => (
            <li key={p.t} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-2">
              <span aria-hidden className="font-display text-voce font-medium">
                {i + 1}
              </span>
              <div>
                <h3 className="font-display text-voce font-medium">{p.t}</h3>
                <p className="lettura mt-2 text-fg-muted">{p.d}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-8">
          <BottoneAnalisi />
        </p>
      </Sezione>
    </>
  );
}
