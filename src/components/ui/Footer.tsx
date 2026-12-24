import Link from "next/link";
import { azienda, telHref } from "@/data/azienda";
import { NAV, PAGINE, PRENOTA_URL } from "@/data/nav";
import { BottoneAnalisi } from "@/components/brand/Pulsanti";
import { Logo } from "./Logo";
import { SocialLink } from "./Social";
import { SoloFuoriDa } from "./SoloFuoriDa";
import { WhatsAppButton } from "./WhatsAppButton";

/** Fascia dei contatti: chiude ogni pagina. È l’unico punto, con il piè di pagina, in cui il fondo è Inchiostro. */
function FasciaContatti() {
  return (
    <section aria-labelledby="fascia-contatti-t" className="border-b border-line">
      <div className="wrap sezione">
        <div className="schema">
          <div>
            <span aria-hidden className="mb-6 block h-0.5 w-12 bg-lime" />
            <h2 id="fascia-contatti-t" className="text-title">
              Scrivi o chiama. <br />
              Ti risponde {azienda.titolare.split(" ")[0]}.
            </h2>
          </div>
          <div>
            <p className="lettura text-lead text-fg-muted">
              {azienda.titolare} è il titolare, ed è lui che segue il tuo lavoro. Se preferisci partire da qualcosa di scritto, chiedi l&rsquo;analisi gratuita:
              guardiamo come ti vede oggi un cliente e ti mandiamo una pagina con cosa sistemare.
            </p>
            <p className="mt-8">
              <a href={telHref} className="font-display text-display leading-none">
                <span className="sr-only">Chiama il </span>
                {azienda.telefonoBreve}
              </a>
            </p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap">
              <BottoneAnalisi />
              <WhatsAppButton sezione="contatti" posizione="fascia_contatti" variant="ghost" />
            </div>
            <p className="mt-6 text-sm text-fg-muted">
              Preferisci fissare un orario?{" "}
              <a href={PRENOTA_URL} className="link text-fg">
                Prenota una chiamata
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="scuro pb-14 lg:pb-0">
      <SoloFuoriDa pagine={["/", "/contatti"]}>
        <FasciaContatti />
      </SoloFuoriDa>

      <div className="wrap grid gap-12 py-[4.5rem] sm:grid-cols-2 lg:grid-cols-12 lg:gap-x-6">
        <div className="lg:col-span-3">
          <Logo />
          <p className="mt-6 max-w-[34ch] text-sm text-fg-muted">
            Spot, siti e gestionali per chi ha un&rsquo;attività tra Pavia, Lodi, Piacenza e Milano. Di persona in zona, online nel resto d&rsquo;Italia.
          </p>
        </div>

        <nav aria-label="Pagine" className="lg:col-span-2 lg:col-start-5">
          <h2 className="font-sans text-sm font-semibold">Pagine</h2>
          <ul className="mt-2 flex flex-col text-sm">
            {[...NAV, { href: "/contatti", label: "Contatti" }].map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="link inline-flex min-h-11 items-center">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Per il tuo settore" className="lg:col-span-3">
          <h2 className="font-sans text-sm font-semibold">Per il tuo settore</h2>
          <ul className="mt-2 flex flex-col text-sm">
            {PAGINE.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="link inline-flex min-h-11 items-center">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="lg:col-span-3">
          <h2 className="font-sans text-sm font-semibold">Contatti</h2>
          <ul className="mt-2 flex flex-col text-sm">
            <li>
              <a href={telHref} className="link inline-flex min-h-11 items-center">
                Telefono e WhatsApp {azienda.telefonoBreve}
              </a>
            </li>
            <li>
              <a href={`mailto:${azienda.email}`} className="link inline-flex min-h-11 items-center break-all">
                {azienda.email}
              </a>
            </li>
            <li>
              <SocialLink rete="instagram" posizione="footer" className="link inline-flex min-h-11 items-center">
                Instagram
              </SocialLink>
            </li>
            <li>
              <SocialLink rete="tiktok" posizione="footer" className="link inline-flex min-h-11 items-center">
                TikTok
              </SocialLink>
            </li>
          </ul>
        </div>
      </div>

      <div className="wrap">
        <div className="flex flex-col gap-4 border-t border-line py-8 text-sm text-fg-muted lg:flex-row lg:items-start lg:justify-between">
          <p className="max-w-[62ch]">
            © {year} {azienda.ragioneSociale}. Partita IVA {azienda.piva}. Sede a {azienda.sede.comune} ({azienda.sede.provincia}). PEC{" "}
            <a href={`mailto:${azienda.pec}`} className="link break-all">
              {azienda.pec}
            </a>
            .
          </p>
          <nav aria-label="Note legali" className="flex shrink-0 gap-6">
            <Link href="/privacy" className="link inline-flex min-h-11 items-center">
              Privacy
            </Link>
            <Link href="/termini" className="link inline-flex min-h-11 items-center">
              Termini
            </Link>
            <Link href="/privacy#cookie" className="link inline-flex min-h-11 items-center">
              Cookie
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
