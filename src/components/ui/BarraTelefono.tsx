"use client";

import { usePathname } from "next/navigation";
import { MessageCircle, Phone } from "lucide-react";
import { telHref } from "@/data/azienda";
import { waSezione } from "@/data/home";
import { waImpianti } from "@/data/impianti";
import { track } from "@/lib/analytics";

/** Barra del telefono: fissa in basso, due comandi uguali. Non si muove e non sparisce. */
export function BarraTelefono() {
  const path = usePathname();
  // su /reparto la pagina usa tutto lo schermo per la prova del gestionale
  if (path === "/reparto") return null;
  const impianti = path === "/impianti";
  return (
    <aside aria-label="Contatto rapido" className="fixed inset-x-0 bottom-0 z-[60] border-t border-line bg-bg pb-[env(safe-area-inset-bottom)] lg:hidden">
      <div className="grid grid-cols-2">
        <a href={telHref} className="flex min-h-14 items-center justify-center gap-2 border-r border-line font-semibold active:bg-nebbia">
          <Phone size={20} strokeWidth={1.75} aria-hidden />
          Chiama
        </a>
        <a
          href={impianti ? waImpianti : waSezione("contatti")}
          target="_blank"
          rel="noopener"
          onClick={() => track("whatsapp_click", { posizione: impianti ? "impianti_barra" : "barra_mobile" })}
          className="flex min-h-14 items-center justify-center gap-2 font-semibold active:bg-nebbia"
        >
          <MessageCircle size={20} strokeWidth={1.75} aria-hidden />
          WhatsApp
          <span className="sr-only"> (si apre WhatsApp)</span>
        </a>
      </div>
    </aside>
  );
}
