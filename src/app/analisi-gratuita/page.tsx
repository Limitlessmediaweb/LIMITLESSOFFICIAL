import type { Metadata } from "next";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Reveal } from "@/components/motion/Reveal";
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
      <section className="wrap grid gap-12 pb-16 pt-28 md:pb-24 md:pt-40 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
        <div className="min-w-0 lg:sticky lg:top-32 lg:self-start">
          <p className="mono text-accent-text">Analisi gratuita</p>
          <SplitReveal as="h1" immediate className="mt-4 max-w-[13ch] text-display">
            Cosa vede un cliente quando ti cerca?
          </SplitReveal>
          <p className="mt-6 max-w-[46ch] text-lead text-fg-muted">
            Apriamo il tuo sito, Google e i social come farebbe lui. Poi ti diciamo cosa lo convince, cosa lo fa andare via e da dove partire.
          </p>
          <ul className="mt-8 grid gap-3 text-lg font-semibold">
            {["Problemi veri, controllati uno per uno", "Una pagina chiara, senza parole tecniche", "Gratuita: poi decidi tu cosa farne"].map((t) => (
              <li key={t} className="flex items-baseline gap-3">
                <span aria-hidden className="size-2 shrink-0 -translate-y-0.5 bg-accent" />
                {t}
              </li>
            ))}
          </ul>
        </div>
        <ModuloAnalisi />
      </section>

      <section aria-labelledby="guardiamo-title" className="border-t border-line">
        <div className="wrap grid gap-10 py-16 md:py-28 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
          <h2 id="guardiamo-title" className="max-w-[10ch] text-title">
            Cosa guardiamo
          </h2>
          <Reveal as="ul" y={0} className="grid">
            {cosaGuardiamo.map((c) => (
              <li key={c.t} className="grid gap-2 border-t border-line-strong py-6 md:grid-cols-[1fr_1.4fr] md:gap-8">
                <h3 className="font-sans text-xl font-bold tracking-normal">{c.t}</h3>
                <p className="text-fg-muted">{c.d}</p>
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="passi-title" className="border-t border-line bg-bg-raised">
        <div className="wrap py-16 md:py-28">
          <h2 id="passi-title" className="text-title">
            Come funziona
          </h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
            {passiAnalisi.map((p, i) => (
              <li key={p.t} className="border-t border-line-strong pt-5">
                <p className="font-display text-5xl font-extrabold text-accent-text" aria-hidden>
                  {i + 1}
                </p>
                <h3 className="mt-3 font-sans text-xl font-bold tracking-normal">{p.t}</h3>
                <p className="mt-2 text-fg-muted">{p.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="domande-title" className="border-t border-line">
        <div className="wrap grid gap-10 py-16 md:py-28 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
          <h2 id="domande-title" className="max-w-[10ch] text-title">
            Prima di chiedere
          </h2>
          <div>
            <dl className="grid">
              {domandeAnalisi.map((f) => (
                <div key={f.q} className="border-t border-line-strong py-6">
                  <dt className="text-xl font-bold">{f.q}</dt>
                  <dd className="mt-2 max-w-[62ch] text-fg-muted">{f.a}</dd>
                </div>
              ))}
            </dl>
            <a href="#modulo" className="btn btn-accent mt-6 w-full sm:w-auto">
              Chiedi l&apos;analisi gratuita
            </a>
          </div>
        </div>
      </section>
      <JsonLd data={faqJsonLd} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Analisi gratuita", path: "/analisi-gratuita" }])} />
    </>
  );
}
