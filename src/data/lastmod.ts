/**
 * Data dell'ultima modifica vera del contenuto di ogni pagina (lastmod della sitemap).
 * Ricavata dalla storia git dei file della pagina (21/12/2026). Quando cambi i testi di una pagina,
 * aggiorna qui la sua data: Google si fida dei lastmod solo se non sono tutti uguali.
 */
export const LASTMOD: Record<string, string> = {
  "/": "2026-12-22",
  "/lavori": "2026-12-22",
  "/servizi": "2026-12-22",
  "/analisi-gratuita": "2026-12-22",
  "/hub": "2026-12-22",
  "/impianti": "2026-12-22",
  "/reparto": "2026-11-18",
  "/contatti": "2026-12-22",
  "/privacy": "2026-12-22",
  "/termini": "2026-12-06",
  "/lavori/*": "2026-12-22",
  "/settori/siti-web-attivita-locali-pavia": "2026-12-22",
  "/settori/video-cantine-oltrepo-pavese": "2026-12-22",
};

/** lastmod di un percorso: data esatta, poi quella della sezione (/lavori/*), altrimenti nessuna. */
export function lastmod(path: string): Date | undefined {
  const d = LASTMOD[path] ?? LASTMOD[`${path.slice(0, path.lastIndexOf("/"))}/*`];
  return d ? new Date(`${d}T12:00:00+01:00`) : undefined;
}
