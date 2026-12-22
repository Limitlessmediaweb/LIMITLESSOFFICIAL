import { cn } from "@/lib/cn";

/**
 * Marchio LIMITLESS: un'inquadratura aperta (due angoli che non si chiudono) con il punto lime.
 * Il punto ha un filo scuro attorno: così si legge anche su fondo bianco.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" className={cn("h-[1.5em] w-auto", className)} aria-hidden fill="none">
      <path d="M3 13V3h10M25 15v10H15" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" />
      <circle cx="21" cy="7" r="3.5" fill="var(--lime)" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

/** Marchio e scritta. La scritta è nel carattere dei testi, spaziata: è l'unico maiuscolo del sito. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 font-sans text-[1.0625rem] font-semibold leading-none tracking-[0.16em]", className)}>
      <LogoMark />
      <span>LIMITLESS</span>
    </span>
  );
}
