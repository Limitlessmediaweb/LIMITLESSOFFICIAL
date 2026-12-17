import { CalendarDays } from "lucide-react";
import { PRENOTA_URL } from "@/data/nav";

/** Pulsante che apre il calendario delle chiamate gratuite. */
export function PrenotaLink({ label = "Prenota 10 minuti", className = "btn btn-ghost" }: { label?: string; className?: string }) {
  return (
    <a href={PRENOTA_URL} className={className}>
      <CalendarDays size={18} aria-hidden />
      <span>{label}</span>
    </a>
  );
}
