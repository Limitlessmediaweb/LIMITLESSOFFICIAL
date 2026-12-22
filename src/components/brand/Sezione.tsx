import { useId } from "react";
import { cn } from "@/lib/cn";

/**
 * Sezione di pagina. Di base: titolo nelle prime quattro colonne, contenuto dalla sesta in poi.
 * `larga`: titolo sopra e contenuto a tutta larghezza (per file di immagini).
 * Le sezioni bianche hanno una riga sottile sopra; quelle in Nebbia no, le separa il fondo.
 */
export function Sezione({
  titolo,
  intro,
  children,
  tono = "bianco",
  larga = false,
  id,
  livello: H = "h2",
}: {
  titolo: React.ReactNode;
  intro?: React.ReactNode;
  children: React.ReactNode;
  tono?: "bianco" | "nebbia";
  larga?: boolean;
  id?: string;
  livello?: "h2" | "h3";
}) {
  const auto = useId();
  const tid = `${id ?? auto}-t`;
  const testa = (
    <header className={cn(larga && "max-w-[40rem]")}>
      <H id={tid} className="text-title">
        {titolo}
      </H>
      {intro && <p className="mt-4 text-fg-muted">{intro}</p>}
    </header>
  );
  return (
    <section id={id} aria-labelledby={tid} className={cn(tono === "nebbia" ? "bg-nebbia" : "sezione-bianca")}>
      <div className="wrap sezione">
        {larga ? (
          <>
            {testa}
            <div className="mt-12">{children}</div>
          </>
        ) : (
          <div className="schema">
            {testa}
            <div>{children}</div>
          </div>
        )}
      </div>
    </section>
  );
}

/** Voce di un elenco a righe: nome a sinistra (carattere dei titoli), testo a destra. Va dentro <div className="righe">. */
export function Voce({ nome, children, livello: H = "h3" }: { nome: React.ReactNode; children: React.ReactNode; livello?: "h3" | "h4" }) {
  return (
    <div className="grid gap-2 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-6">
      <H className="font-display text-voce font-medium">{nome}</H>
      <div className="text-fg-muted [&>*+*]:mt-3">{children}</div>
    </div>
  );
}
