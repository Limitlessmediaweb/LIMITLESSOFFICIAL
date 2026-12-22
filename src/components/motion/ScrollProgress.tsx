"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/** Barra sottile in alto, in stile timeline di montaggio, che segue l'avanzamento della pagina. In home (22/12) non c'è. */
export function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);
  const home = usePathname() === "/";

  useEffect(() => {
    if (home) return;
    let vivo = true;
    let pulisci = () => {};
    import("@/lib/gsap").then(({ gsap }) => {
      if (!vivo || !bar.current) return;
      gsap.set(bar.current, { scaleX: 0 });
      const tween = gsap.to(bar.current, {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { trigger: document.documentElement, start: "top top", end: "bottom bottom", scrub: 0.3 },
      });
      pulisci = () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    });
    return () => {
      vivo = false;
      pulisci();
    };
  }, [home]);

  return (
    <div aria-hidden hidden={home} className="pointer-events-none fixed inset-x-0 top-0 z-[80] h-[2px]">
      <div ref={bar} className="h-full origin-left bg-accent" style={{ transform: "scaleX(0)" }} />
    </div>
  );
}
