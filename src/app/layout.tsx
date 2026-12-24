import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Mona_Sans } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/ui/Header";
import { Footer } from "@/components/ui/Footer";
import { BarraTelefono } from "@/components/ui/BarraTelefono";
import { JsonLd } from "@/components/ui/JsonLd";
import { ALLOW_INDEXING, SITE_URL, organizationJsonLd } from "@/lib/seo";

// Un carattere solo: Mona Sans, con la larghezza variabile (largo nei titoli, normale nei testi).
const mona = Mona_Sans({ subsets: ["latin"], axes: ["wdth"], variable: "--font-mona", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "LIMITLESS | Siti web, video e automazioni a Pavia e Milano", template: "%s | LIMITLESS" },
  description:
    "Siti web, video, automazioni e gestionali per piccole attività. Di persona a Pavia, Lodi, Piacenza e Milano, online in tutta Italia. Analisi gratuita.",
  applicationName: "LIMITLESS",
  robots: ALLOW_INDEXING ? { index: true, follow: true } : { index: false, follow: false },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#0f1830",
  colorScheme: "light",
};

const plausibleDomain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" className={mona.variable}>
      <body>
        <a
          href="#contenuto"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-accent focus:px-4 focus:py-3 focus:font-semibold focus:text-accent-ink"
        >
          Salta al contenuto
        </a>
        <Header />
        <main id="contenuto" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Footer />
        <BarraTelefono />
        <JsonLd data={organizationJsonLd()} />
        {plausibleDomain && (
          <>
            <Script id="plausible-queue" strategy="afterInteractive">
              {`window.plausible=window.plausible||function(){(window.plausible.q=window.plausible.q||[]).push(arguments)}`}
            </Script>
            <Script defer data-domain={plausibleDomain} src="https://plausible.io/js/script.js" strategy="afterInteractive" />
          </>
        )}
      </body>
    </html>
  );
}
