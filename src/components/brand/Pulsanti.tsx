import Link from "next/link";
import { Phone } from "lucide-react";
import { azienda, telHref } from "@/data/azienda";
import { cn } from "@/lib/cn";

/** L’invito principale del sito. Ha lo stesso nome ovunque. */
export function BottoneAnalisi({ className, variant = "accent" }: { className?: string; variant?: "accent" | "ghost" }) {
  return (
    <Link href="/analisi-gratuita" className={cn("btn", variant === "accent" ? "btn-accent" : "btn-ghost", className)}>
      Chiedi l&rsquo;analisi gratuita
    </Link>
  );
}

/** Il numero, scritto come lo si detta. */
export function BottoneChiama({ className, variant = "ghost" }: { className?: string; variant?: "accent" | "ghost" }) {
  return (
    <a href={telHref} className={cn("btn", variant === "accent" ? "btn-accent" : "btn-ghost", className)}>
      <Phone size={20} strokeWidth={1.75} aria-hidden />
      <span>Chiama {azienda.telefonoBreve}</span>
    </a>
  );
}
