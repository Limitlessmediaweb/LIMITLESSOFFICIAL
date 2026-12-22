"use client";

import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";

/** Link al sito online di un lavoro: nuova scheda, detto a chi usa uno screen reader. Conta l’evento progetto_live_click. */
export function ApriSito({
  href,
  slug,
  nome,
  aspetto = "link",
  className,
}: {
  href: string;
  slug: string;
  nome: string;
  aspetto?: "link" | "pulsante";
  className?: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      onClick={() => track("progetto_live_click", { progetto: slug })}
      className={cn(aspetto === "pulsante" ? "btn btn-ghost" : "link text-fg", className)}
    >
      Apri il sito
      <span className="sr-only"> di {nome} (si apre in una nuova scheda)</span>
    </a>
  );
}
