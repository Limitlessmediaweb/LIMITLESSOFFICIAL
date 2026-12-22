"use client";

import { useEffect, useRef, ViewTransition } from "react";
import { usePathname } from "next/navigation";
import { getLenis } from "./lenis-istanza";

/**
 * Transizione tra le pagine.
 * Browser con View Transitions: <ViewTransition> di React (le navigazioni di Next sono transition)
 * fa la dissolvenza incrociata. Senza supporto: fallback GSAP con una dissolvenza breve.
 * A ogni cambio rotta: scroll in cima e ScrollTrigger aggiornato. GSAP si scarica solo al primo cambio di pagina.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const path = usePathname();
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    getLenis()?.scrollTo(0, { immediate: true });
    let vivo = true;
    import("@/lib/gsap").then(({ gsap, MQ, ScrollTrigger }) => {
      if (!vivo) return;
      if (!("startViewTransition" in document) && window.matchMedia(MQ.motion).matches) {
        gsap.fromTo(ref.current, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power3.out", clearProps: "opacity" });
      }
      requestAnimationFrame(() => ScrollTrigger.refresh());
    });
    return () => {
      vivo = false;
    };
  }, [path]);

  return (
    <ViewTransition>
      <div ref={ref}>{children}</div>
    </ViewTransition>
  );
}
