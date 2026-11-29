"use client";
/** Registra i plugin GSAP una sola volta (tutti gratuiti da GSAP 3.13; verificato su 3.15). */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin, DrawSVGPlugin, useGSAP);
  gsap.defaults({ ease: "power3.out", duration: 0.9 });
  // Telefoni e tablet: la barra di Safari che si apre/chiude non deve far ricalcolare ScrollTrigger
  // (ogni refresh porta la pagina in cima per misurare e poi la rimette: su iPhone ferma l'inerzia).
  ScrollTrigger.config({ ignoreMobileResize: true });
}

/**
 * Dispositivo touch (telefono/tablet): scroll nativo, niente pin/scrub/parallax,
 * animazioni di comparsa solo opacità/spostamento con IntersectionObserver.
 * Un computer con mouse (anche se ha lo schermo touch) resta "desktop".
 */
export const isTouch = () => typeof window !== "undefined" && !window.matchMedia("(pointer: fine)").matches;

/**
 * Comparsa per i dispositivi touch: parte quando l'elemento entra nello schermo (IntersectionObserver),
 * anima solo opacity e transform, nessuno ScrollTrigger (quindi nessun refresh durante lo scroll).
 * Ritorna la funzione di pulizia.
 */
export function revealTouch(el: Element, targets: Element[], { y = 24, delay = 0, stagger = 0 } = {}) {
  gsap.set(el, { opacity: 1 });
  gsap.set(targets, { opacity: 0, y });
  const io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      gsap.to(targets, { opacity: 1, y: 0, duration: 0.8, ease: "expo.out", delay, stagger, clearProps: "transform" });
    },
    { rootMargin: "0px 0px -12% 0px" },
  );
  io.observe(el);
  return () => io.disconnect();
}

/** Media query condivise con gsap.matchMedia(). */
export const MQ = {
  motion: "(prefers-reduced-motion: no-preference)",
  reduce: "(prefers-reduced-motion: reduce)",
  desktop: "(min-width: 1024px)",
  mobile: "(max-width: 1023.98px)",
  finePointer: "(hover: hover) and (pointer: fine)",
} as const;

// Flip si registra solo dove serve (pagina /lavori), per non appesantire la home.
export { gsap, ScrollTrigger, SplitText, useGSAP };
