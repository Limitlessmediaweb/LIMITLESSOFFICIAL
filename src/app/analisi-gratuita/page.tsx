import type { Metadata } from "next";
import { Apertura } from "@/components/brand/Apertura";
import { BottoneChiama } from "@/components/brand/Pulsanti";
import { Sezione, Voce } from "@/components/brand/Sezione";
import { FaqList } from "@/components/sections/Faq";
import { ModuloAnalisi } from "@/components/sections/ModuloAnalisi";
import { JsonLd } from "@/components/ui/JsonLd";
import { cosaGuardiamo, domandeAnalisi, passiAnalisi } from "@/data/analisi";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Analisi gratuita della tua attività online | LIMITLESS",
  description:
    "Guardiamo sito, Google e social della tua attività come farebbe un cliente e ti diciamo cosa sistemare per primo. Gratuita e senza impegno.",
  path: "/analisi-gratuita",
});

export default function AnalisiGratuitaPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: domandeAnalisi.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <>
      <Apertura
        titolo="Cosa vede un cliente quando ti cerca?"
        attacco="Apriamo il tuo sito, Google e i social come farebbe lui. Poi ti scriviamo in una pagina cosa lo convince, cosa lo fa andare via e da dove partire."
        nota="È gratuita e non ti impegna a niente."
      >
        {/* stesso nome dell’invito di tutto il sito: qui porta al modulo, poco più sotto */}
        <a href="#modulo" className="btn btn-accent">
          Chiedi l&rsquo;analisi gratuita
        </a>
        <BottoneChiama />
      </Apertura>

      <Sezione
        id="modulo"
        tono="nebbia"
        titolo="Scrivici quattro righe."
        intro="Ci servono per trovarti e guardarti come farebbe un cliente. Il messaggio lo mandi tu, dal tuo WhatsApp."
      >
        <ModuloAnalisi etichettaDa="modulo-t" />
      </Sezione>

      <Sezione id="cosa-guardiamo" titolo="Cosa guardiamo.">
        <div className="righe">
          {cosaGuardiamo.map((c) => (
            <Voce key={c.t} nome={c.t}>
              <p>{c.d}</p>
            </Voce>
          ))}
        </div>
      </Sezione>

      <Sezione id="come-funziona" tono="nebbia" titolo="Come funziona.">
        <ol className="righe">
          {passiAnalisi.map((p, i) => (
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
      </Sezione>

      <FaqList items={domandeAnalisi} title="Prima di chiedere." />

      <JsonLd data={faqJsonLd} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Analisi gratuita", path: "/analisi-gratuita" }])} />
    </>
  );
}
