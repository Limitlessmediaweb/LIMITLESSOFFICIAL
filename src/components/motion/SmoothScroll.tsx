"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { setLenis } from "./lenis-istanza";

/**
 * Lenis sincronizzato con ScrollTrigger (un solo ticker, quello di GSAP).
 * Disattivato con prefers-reduced-motion, sui dispositivi touch e in home (22/12): lì lo scorrimento è quello del browser.
 * Lenis e GSAP si scaricano solo quando servono, così la home e i telefoni restano leggeri.
 * Rinfresca ScrollTrigger se i font arrivano dopo il load (al load ci pensa già ScrollTrigger).
 */
export function SmoothScroll() {
  const home = usePathname() === "/";

  useEffect(() => {
    document.documentElement.classList.add("js");
    if (home) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    let vivo = true;
    let pulisci = () => {};

    let loaded = document.readyState === "complete";
    const onLoad = () => (loaded = true);
    window.addEventListener("load", onLoad);

    import("@/lib/gsap").then(async ({ gsap, ScrollTrigger }) => {
      if (!vivo) return;
      document.fonts?.ready.then(() => {
        if (vivo && loaded) ScrollTrigger.refresh();
      });
      if (reduce || coarse) return;
      const { default: Lenis } = await import("lenis");
      if (!vivo) return;
      const lenis = new Lenis({ duration: 1.1, easing: (t) => 1 - Math.pow(1 - t, 4) });
      setLenis(lenis);
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      pulisci = () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
        setLenis(null);
      };
    });

    return () => {
      vivo = false;
      window.removeEventListener("load", onLoad);
      pulisci();
    };
  }, [home]);

  return null;
}
