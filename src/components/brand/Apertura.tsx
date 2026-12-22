import { cn } from "@/lib/cn";

/**
 * Apertura di pagina, uguale ovunque: titolo, attacco, i pulsanti.
 * Con `figura` il testo sta nelle prime sette colonne e l'immagine nelle ultime quattro.
 */
export function Apertura({
  titolo,
  attacco,
  children,
  figura,
  nota,
  largo = false,
}: {
  titolo: React.ReactNode;
  attacco?: React.ReactNode;
  /** I pulsanti. */
  children?: React.ReactNode;
  figura?: React.ReactNode;
  /** Riga piccola sotto i pulsanti. */
  nota?: React.ReactNode;
  /** Titolo senza limite di larghezza (quando le righe sono decise a mano). */
  largo?: boolean;
}) {
  return (
    <section className="wrap apertura">
      <div className={cn(figura && "grid gap-12 lg:grid-cols-12 lg:items-end lg:gap-x-6")}>
        <div className={cn(figura && "lg:col-span-7")}>
          <h1 className={cn("text-display", !largo && "max-w-[20ch]")}>{titolo}</h1>
          {attacco && <p className="mt-6 max-w-[54ch] text-lead text-fg-muted">{attacco}</p>}
          {children && <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">{children}</div>}
          {nota && <p className="mt-4 text-sm text-fg-muted">{nota}</p>}
        </div>
        {figura && <div className="lg:col-span-4 lg:col-start-9">{figura}</div>}
      </div>
    </section>
  );
}
