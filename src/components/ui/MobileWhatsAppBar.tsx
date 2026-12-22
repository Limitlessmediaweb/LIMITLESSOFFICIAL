"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { Phone } from "lucide-react";
import { telHref } from "@/data/azienda";
import { waImpianti } from "@/data/impianti";
import { WhatsAppButton } from "./WhatsAppButton";

/**
 * Barra fissa in basso su mobile con il pulsante WhatsApp.
 * Si nasconde mentre scorri verso il basso e ricompare quando risali.
 * In home (22/12) resta ferma e ha due tasti: «Chiama» e «WhatsApp».
 */
export function MobileWhatsAppBar() {
  const ref = useRef<HTMLElement>(null);
  // sulla pagina del planning per impianti il messaggio è quello della pagina
  const path = usePathname();
  const home = path === "/";
  const impianti = path === "/impianti";
  // su /reparto la barra non c'è: la pagina ha un'unica chiamata all'azione, in chiusura, e la teca usa tutto lo schermo
  // su /analisi-gratuita c'è già il modulo: la barra coprirebbe il suo pulsante
  const reparto = path === "/reparto" || path === "/analisi-gratuita";

  useEffect(() => {
    const el = ref.current!;
    el.style.transform = "";
    if (home) return;
    let prima = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y === prima) return;
      el.style.transform = y > prima && y > 240 ? "translateY(110%)" : "";
      prima = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [home]);

  return (
    <aside
      ref={ref}
      aria-label="Contatto rapido"
      hidden={reparto}
      className="fixed inset-x-0 bottom-0 z-[75] border-t border-line bg-bg/85 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur transition-transform duration-[350ms] ease-out-3 focus-within:!transform-none lg:hidden"
    >
      {home ? (
        <div className="grid grid-cols-2 gap-3 [&>.btn]:min-w-0 [&>.btn]:px-2 [&_svg]:shrink-0">
          <a href={telHref} className="btn btn-ghost">
            <Phone size={19} aria-hidden />
            Chiama
          </a>
          <WhatsAppButton sezione="barra in basso" posizione="barra_mobile" label="WhatsApp" variant="ghost" />
        </div>
      ) : (
        <WhatsAppButton sezione="barra in basso" posizione={impianti ? "impianti_barra" : "barra_mobile"} href={impianti ? waImpianti : undefined} className="w-full" />
      )}
    </aside>
  );
}
