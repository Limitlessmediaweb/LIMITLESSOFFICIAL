import type { Metadata } from "next";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Reveal } from "@/components/motion/Reveal";
import { SmartVideo } from "@/components/media/SmartVideo";
import { PhoneFrame } from "@/components/media/PhoneFrame";
import { FaqList } from "@/components/sections/Faq";
import { CtaFinale } from "@/components/sections/CtaFinale";
import { JsonLd } from "@/components/ui/JsonLd";
import { T } from "@/components/ui/T";
import { BadgeConsulenza, ConsulenzaButton } from "@/components/ui/ConsulenzaButton";
import { NotaPrezzo, Prezzo, VociPrezzo } from "@/components/ui/Prezzo";
import { mensili, prezzoMinimo, REGOLE, servizi, SITO_MANUTENZIONE_DA, type Voce } from "@/data/servizi";
import { AUTOMAZIONI, DEMO_FIDELITY_URL, SU_RICHIESTA } from "@/data/extra";
import { HUB_DA, HUB_DEMO_COME, HUB_PROVA } from "@/data/hub";
import { DemoHubButton } from "@/components/ui/DemoHubButton";
import Link from "next/link";
import { media } from "@/lib/media";
import { clean } from "@/lib/placeholder";
import { pageMetadata, SITE_URL, breadcrumbJsonLd } from "@/lib/seo";
import { cn } from "@/lib/cn";

export const metadata: Metadata = pageMetadata({
  title: "Siti web, spot, automazioni e gestionali | LIMITLESS",
  description:
    "Siti web da 490 €, spot da 119 €, video tour da 190 €, gestionale da 190 €/mese, automazioni, fidelity card e prenotazioni. Online in tutta Italia.",
  path: "/servizi",
});

/** Offerta schema.org di un servizio: solo il prezzo di partenza. */
function offerta(servizio: string, v: Voce) {
  const nome = v.nome === servizio ? servizio : `${servizio}: ${v.nome}`;
  const priceSpecification = v.mese
    ? {
        "@type": "UnitPriceSpecification",
        priceCurrency: "EUR",
        unitText: "mese",
        minPrice: v.prezzo,
      }
    : { "@type": "PriceSpecification", priceCurrency: "EUR", minPrice: v.prezzo };
  return {
    "@type": "Offer",
    itemOffered: { "@type": "Service", name: nome, provider: { "@id": `${SITE_URL}/#organization` } },
    priceSpecification,
  };
}

export default function ServiziPage() {
  const offerJsonLd = {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: "Servizi LIMITLESS",
    url: `${SITE_URL}/servizi`,
    itemListElement: [
      ...servizi.map((s) => offerta(s.nome, { nome: s.nome, prezzo: prezzoMinimo(s.voci) })),
      ...mensili.map((m) => offerta(m.nome, { nome: m.nome, prezzo: prezzoMinimo(m.voci), mese: true })),
      offerta("LIMITLESS HUB", { nome: "Da", prezzo: HUB_DA, mese: true }),
      ...["Automazioni", ...SU_RICHIESTA.flatMap((g) => g.voci.map((x) => x.t))].map((name) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name, provider: { "@id": `${SITE_URL}/#organization` } },
      })),
    ],
  };

  return (
    <>
      <section className="wrap pb-16 pt-32 md:pt-40">
        <SplitReveal as="h1" immediate className="max-w-[12ch] text-display-xl">
          Servizi
        </SplitReveal>
        <p className="mt-6 max-w-[52ch] text-lead text-fg-muted">
          Dentro: il gestionale HUB, le automazioni e il software su misura. Fuori: siti, video e spot. Per ognuno trovi il prezzo di partenza: quello preciso dipende da
          cosa ti serve. Ci adattiamo a te, non il contrario.
        </p>
        <NotaPrezzo className="mt-5 max-w-[60ch] text-base" />
        <BadgeConsulenza className="mt-6" />
        <nav aria-label="Vai al servizio" className="mt-10 flex flex-wrap gap-2">
          <a href="#hub" className="min-h-11 border border-accent px-4 py-2.5 font-semibold hover:border-line-strong">
            Gestionale HUB
          </a>
          <a href="#automazioni" className="min-h-11 border border-line px-4 py-2.5 font-semibold hover:border-line-strong">
            Automazioni
          </a>
          <a href="#su-misura" className="min-h-11 border border-line px-4 py-2.5 font-semibold hover:border-line-strong">
            Sviluppi su misura
          </a>
          {[...servizi, ...mensili].map((s) => (
            <a key={s.id} href={`#${s.id}`} className="min-h-11 border border-line px-4 py-2.5 font-semibold hover:border-line-strong">
              {s.nome}
            </a>
          ))}
          <a href="#su-richiesta" className="min-h-11 border border-line px-4 py-2.5 font-semibold hover:border-line-strong">
            Su richiesta
          </a>
        </nav>
      </section>

      {/* Dentro: il gestionale HUB, con la sua pagina */}
      <section id="hub" aria-labelledby="t-hub" className="scroll-mt-20 border-t border-line bg-bg-raised">
        <div className="wrap grid gap-10 py-20 md:py-28 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
          <div>
            <p className="mono text-accent-text">Dentro · Gestionale HUB</p>
            <h2 id="t-hub" className="mt-3 max-w-[16ch] text-title">
              Il gestionale su misura per la tua attività.
            </h2>
            <p className="mt-5 max-w-[50ch] text-lead text-fg-muted">
              Lavori, ordini e clienti in un posto solo, fase per fase, da telefono, tablet o PC. Quattro pacchetti, più il Su misura a preventivo.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <DemoHubButton posizione="servizi_hub" sezione="Gestionale HUB della pagina Servizi" className="w-full sm:w-auto" />
              <Link href="/hub" className="btn btn-ghost w-full sm:w-auto">
                Vedi i pacchetti
              </Link>
            </div>
            <p className="mt-3 text-sm text-fg-muted">{HUB_DEMO_COME}</p>
          </div>
          <div className="lg:pt-8">
            <p className="font-display text-5xl font-extrabold leading-none md:text-6xl">
              <span className="mr-1.5 align-top font-sans text-base font-medium text-fg-muted">da</span>
              {HUB_DA} €<span className="ml-1.5 font-sans text-base font-medium text-fg-muted">al mese</span>
            </p>
            <p className="mt-6 border-l-2 border-accent pl-3 font-medium">
              {HUB_PROVA.titolo}: {HUB_PROVA.testo}
            </p>
            <p className="mt-4 text-fg-muted">Tablet su richiesta. Non sostituisce il programma delle fatture: mette in ordine il lavoro.</p>
          </div>
        </div>
      </section>

      {/* Dentro: automazioni */}
      <section id="automazioni" aria-labelledby="t-automazioni" className="scroll-mt-20 border-t border-line">
        <div className="wrap grid gap-10 py-20 md:py-28 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
          <div>
            <p className="mono text-fg-muted">Dentro · Automazioni</p>
            <h2 id="t-automazioni" className="mt-3 max-w-[14ch] text-title">
              Le cose che si ripetono, si fanno da sole.
            </h2>
            <p className="mt-5 max-w-[50ch] text-lead text-fg-muted">
              Messaggi, promemoria e richiami che oggi fai a mano, o che ti dimentichi. Decidi tu cosa parte, quando e con che parole.
            </p>
            <div className="mt-8">
              <ConsulenzaButton posizione="servizi_automazioni" sezione="Automazioni della pagina Servizi" />
              <p className="mt-3 text-sm text-fg-muted">A preventivo. Consulenza gratuita, online in tutta Italia.</p>
            </div>
          </div>
          <ul className="border-t border-line lg:mt-8">
            {AUTOMAZIONI.map((a) => (
              <li key={a.t} className="border-b border-line py-5">
                <h3 className="font-sans text-xl font-bold tracking-normal">{a.t}</h3>
                <p className="mt-1 text-fg-muted">{a.d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Dentro: sviluppi su misura */}
      <section id="su-misura" aria-labelledby="t-su-misura" className="scroll-mt-20 border-t border-line">
        <div className="wrap grid gap-10 py-20 md:py-28 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
          <div>
            <p className="mono text-fg-muted">Dentro · Sviluppi su misura</p>
            <h2 id="t-su-misura" className="mt-3 max-w-[14ch] text-title">
              Il software che al tuo lavoro manca.
            </h2>
            <p className="mt-5 max-w-[50ch] text-lead text-fg-muted">
              Quando nessun programma copre il tuo tipo di attività, lo costruiamo noi: parte da come lavori, non da un modello già fatto.
            </p>
            <div className="mt-8">
              <ConsulenzaButton posizione="servizi_su_misura" sezione="Sviluppi su misura della pagina Servizi" />
              <p className="mt-3 text-sm text-fg-muted">Consulenza e preventivo gratuiti.</p>
            </div>
          </div>
          <div className="lg:pt-8">
            <p className="font-display text-5xl font-extrabold leading-none md:text-6xl">A preventivo</p>
            <p className="mt-6 border-l-2 border-accent pl-3 font-medium">Ci racconti cosa ti serve, ti diciamo cosa faremmo, in quanto tempo e a che prezzo.</p>
          </div>
        </div>
      </section>

      {servizi.map((s, i) => {
        const v = media(s.video.kind, s.video.slug);
        const vertical = v?.vertical ?? false;
        return (
          <section key={s.id} id={s.id} aria-labelledby={`t-${s.id}`} className="scroll-mt-20 border-t border-line">
            <div className={cn("wrap grid gap-12 py-20 md:py-28 lg:items-center lg:gap-20", vertical ? "lg:grid-cols-[1.4fr_1fr]" : "lg:grid-cols-[1fr_1.2fr]")}>
              <div className={cn(i % 2 === 1 && !vertical && "lg:order-2")}>
                <p className="mono text-fg-muted">{s.nome}</p>
                <h2 id={`t-${s.id}`} className="mt-3 max-w-[14ch] text-title">
                  {s.titolo}
                </h2>
                <p className="mt-5 max-w-[50ch] text-lead text-fg-muted">{s.ottieni}</p>

                <div className="mt-10 border-t border-line-strong pt-5">
                  <Prezzo voci={s.voci} />
                  {s.voci.length > 1 && <VociPrezzo voci={s.voci} className="mt-6" />}
                  <NotaPrezzo className="mt-4" />
                </div>

                <h3 className="mt-10 font-sans text-lg font-semibold tracking-normal">Cosa include</h3>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {s.include.map((x) => (
                    <li key={x} className="flex gap-3 text-fg-muted">
                      <span aria-hidden className="mt-[0.7em] h-px w-3 shrink-0 bg-accent-text" />
                      <span>
                        <T>{x}</T>
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-6 text-fg-muted">
                  <strong className="font-semibold text-fg">Tempi:</strong> <T>{s.tempi}</T>
                </p>
                <div className="mt-8">
                  <ConsulenzaButton posizione={`servizi_${s.id}`} sezione={`${s.nome} della pagina Servizi`} />
                  <p className="mt-3 text-sm text-fg-muted">Consulenza e preventivo gratuiti.</p>
                </div>
              </div>

              {v && (
                <Reveal className={cn(vertical ? "mx-auto w-[min(70vw,320px)]" : "w-full")}>
                  {vertical ? (
                    <PhoneFrame screenAspect="9 / 16">
                      <SmartVideo src={v} label={`Esempio di ${s.nome.toLowerCase()}`} description={`Esempio di ${s.nome.toLowerCase()} realizzato da LIMITLESS.`} className="absolute inset-0" />
                    </PhoneFrame>
                  ) : (
                    <SmartVideo
                      src={v}
                      label={`Esempio di ${s.nome.toLowerCase()}`}
                      description={`Esempio di ${s.nome.toLowerCase()} realizzato da LIMITLESS.`}
                      aspect={`${v.width} / ${v.height}`}
                      className="w-full border border-line"
                    />
                  )}
                </Reveal>
              )}
            </div>
            <FaqList items={s.faq.map((f) => ({ q: f.q, a: f.a }))} title={s.faqTitolo} headingLevel="h3" />
          </section>
        );
      })}

      {mensili.map((m) => (
        <section key={m.id} id={m.id} aria-labelledby={`t-${m.id}`} className="scroll-mt-20 border-t border-line">
          <div className="wrap grid gap-10 py-20 md:py-28 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
            <div>
              <p className="mono text-fg-muted">{m.nome}</p>
              <h2 id={`t-${m.id}`} className="mt-3 max-w-[14ch] text-title">
                {m.titolo}
              </h2>
              <p className="mt-5 max-w-[50ch] text-lead text-fg-muted">{m.ottieni}</p>
              <div className="mt-8">
                <ConsulenzaButton posizione={`servizi_${m.id}`} sezione={`${m.nome} della pagina Servizi`} />
                <p className="mt-3 text-sm text-fg-muted">Consulenza e preventivo gratuiti.</p>
              </div>
            </div>
            <div className="lg:pt-8">
              <Prezzo voci={m.voci} />
              <VociPrezzo voci={m.voci} className="mt-6" />
              {m.extra?.map((x) => (
                <p key={x} className="mt-4 border-l-2 border-accent pl-3 font-medium">
                  {x}
                </p>
              ))}
            </div>
          </div>
        </section>
      ))}

      {/* Su richiesta: tutto il resto, a preventivo */}
      <section id="su-richiesta" aria-labelledby="t-su-richiesta" className="scroll-mt-20 border-t border-line bg-bg-raised">
        <div className="wrap py-20 md:py-28">
          <div className="grid gap-5 lg:grid-cols-2 lg:items-end lg:gap-16">
            <div>
              <p className="mono text-accent-text">Su richiesta</p>
              <h2 id="t-su-richiesta" className="mt-3 max-w-[16ch] text-title">
                Serve altro? Probabilmente lo facciamo.
              </h2>
            </div>
            <p className="max-w-[48ch] text-lead text-fg-muted">
              Si aggiungono a un sito o a un gestionale, oppure si fanno da soli. Scegli quello che ti serve: il prezzo te lo diciamo nel preventivo, gratuito.
            </p>
          </div>
          <div className="mt-12 grid gap-x-12 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
            {SU_RICHIESTA.map((g) => (
              <div key={g.titolo}>
                <h3 className="font-sans text-xl font-bold tracking-normal">{g.titolo}</h3>
                <ul className="mt-4 border-t border-line-strong">
                  {g.voci.map((x) => (
                    <li key={x.t} className="border-b border-line py-4">
                      <p className="font-semibold">{x.t}</p>
                      <p className="mt-1 text-fg-muted">{x.d}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="flex flex-col items-start border border-line-strong bg-bg p-6">
              <h3 className="font-sans text-xl font-bold tracking-normal">Non lo trovi nell&apos;elenco?</h3>
              <p className="mb-6 mt-3 text-fg-muted">Scrivici cosa ti serve, anche in due righe. Ti diciamo se si può fare, in quanto tempo e a che prezzo.</p>
              <ConsulenzaButton posizione="servizi_su_richiesta" sezione="Servizi su richiesta della pagina Servizi" />
              <a href={DEMO_FIDELITY_URL} target="_blank" rel="noopener" className="link-line mt-4 inline-flex min-h-11 items-center font-semibold">
                Prova una fidelity card d&apos;esempio
              </a>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="regole-title" className="wrap border-t border-line py-16">
        <h2 id="regole-title" className="font-sans text-lg font-semibold tracking-normal">
          Valido per tutti i lavori
        </h2>
        <ul className="mt-5 grid gap-3 text-lead text-fg-muted md:grid-cols-2 md:gap-x-12">
          {REGOLE.map((r) => (
            <li key={r} className="flex gap-3">
              <span aria-hidden className="mt-[0.7em] h-px w-3 shrink-0 bg-accent-text" />
              <span>{r}</span>
            </li>
          ))}
          <li className="flex gap-3">
            <span aria-hidden className="mt-[0.7em] h-px w-3 shrink-0 bg-accent-text" />
            <span>Manutenzione del sito da {SITO_MANUTENZIONE_DA} €/mese</span>
          </li>
        </ul>
      </section>
      <CtaFinale sezione="finale della pagina Servizi" />
      <JsonLd data={offerJsonLd} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: servizi.flatMap((s) => s.faq).map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: clean(f.a) } })),
        }}
      />
      <JsonLd data={breadcrumbJsonLd([{ name: "Servizi", path: "/servizi" }])} />
    </>
  );
}
