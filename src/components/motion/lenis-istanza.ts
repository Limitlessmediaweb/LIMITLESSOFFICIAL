import type Lenis from "lenis";

/** L'istanza di Lenis sta qui, da sola: chi la legge (lightbox, transizioni) non si porta dietro GSAP. */
let instance: Lenis | null = null;
export const getLenis = () => instance;
export const setLenis = (l: Lenis | null) => {
  instance = l;
};
