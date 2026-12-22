import type { Metadata } from "next";
import Link from "next/link";
import { Apertura } from "@/components/brand/Apertura";

export const metadata: Metadata = {
  title: { absolute: "Pagina non trovata | LIMITLESS" },
  description: "Questa pagina non esiste. Torna alla home o guarda i lavori di LIMITLESS.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <Apertura
      titolo="Questa pagina non esiste."
      attacco="Il link è vecchio, oppure c'è un errore nell'indirizzo. Da qui puoi tornare all'inizio o guardare i lavori."
    >
      <Link href="/" className="btn btn-accent">
        Torna alla home
      </Link>
      <Link href="/lavori" className="btn btn-ghost">
        Guarda i lavori
      </Link>
    </Apertura>
  );
}
