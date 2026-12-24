import { chiChiama, creaLimite, leggiRichiesta, verificaIndirizzo, type Velocita } from "@/lib/controllo";

export const runtime = "nodejs";
export const maxDuration = 60;

const permesso = creaLimite(8);
const API = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed";

type Audit = { score?: number | null; numericValue?: number; metricSavings?: Record<string, number> };
type RispostaGoogle = {
  lighthouseResult?: {
    runtimeError?: { code?: string };
    categories?: { performance?: { score?: number | null } };
    audits?: Record<string, Audit>;
  };
};

/** I problemi di velocità che sappiamo dire in parole semplici (nomi vecchi e nuovi delle voci di Google). */
const PROBLEMI: Record<string, string> = {
  "image-delivery-insight": "Le foto pesano più del necessario per uno schermo di telefono.",
  "render-blocking-insight": "Prima di mostrare qualcosa, la pagina aspetta di caricare file che potrebbero arrivare dopo.",
  "render-blocking-resources": "Prima di mostrare qualcosa, la pagina aspetta di caricare file che potrebbero arrivare dopo.",
  "document-latency-insight": "Il primo contatto con il sito è lento: il server fa aspettare o manda la pagina senza alleggerirla.",
  "server-response-time": "Il server fa aspettare prima di mandare la pagina.",
  "unused-javascript": "La pagina scarica programmi che poi non usa.",
  "unused-css-rules": "La pagina scarica istruzioni grafiche che poi non usa.",
  "unminified-javascript": "I programmi della pagina non sono stati alleggeriti.",
  "legacy-javascript-insight": "La pagina carica pezzi di programma che servono solo ai telefoni molto vecchi.",
  "duplicated-javascript-insight": "La pagina scarica due volte gli stessi programmi.",
  "bootup-time": "Il telefono fatica a far partire i programmi della pagina.",
  "mainthread-work-breakdown": "La pagina dà troppo lavoro al telefono prima di rispondere ai tocchi.",
  "third-parties-insight": "Servizi esterni, come mappe, chat o statistiche, rallentano la pagina.",
  "cache-insight": "Chi torna sul sito deve riscaricare cose che il telefono potrebbe ricordare.",
  "font-display-insight": "Il testo resta nascosto finché non arrivano i caratteri.",
  "lcp-discovery-insight": "L’immagine principale viene richiesta troppo tardi.",
  "cls-culprits-insight": "Mentre si carica, la pagina si sposta sotto le dita.",
  "unsized-images": "Le foto non hanno le misure indicate, così la pagina si sposta mentre arrivano.",
  "dom-size-insight": "La pagina contiene troppi elementi tutti insieme.",
  "total-byte-weight": "La pagina è pesante da scaricare con la rete del telefono.",
};

/** Se la velocità non ha tre problemi, si completano con quelli di lettura e di tocco. */
const LETTURA: Record<string, string> = {
  "color-contrast": "Alcuni testi hanno poco contrasto e si leggono male.",
  "target-size": "Alcuni pulsanti sono troppo piccoli o troppo vicini per il dito.",
  "link-name": "Alcuni link non dicono dove portano a chi usa la lettura vocale.",
  "button-name": "Alcuni pulsanti non hanno un nome per chi usa la lettura vocale.",
  label: "Alcuni campi da compilare non hanno un’etichetta.",
  "image-alt": "Alcune foto non hanno una descrizione.",
  "document-title": "La pagina non ha un titolo.",
  "meta-description": "Manca la presentazione per i risultati di Google.",
};

const daMigliorare = (a: Audit | undefined): a is Audit => typeof a?.score === "number" && a.score < 0.9;

/** Millisecondi che Google stima di poter risparmiare (lo spostamento della pagina è su un’altra scala). */
const guadagno = (a: Audit) =>
  Object.entries(a.metricSavings ?? {}).reduce((somma, [nome, v]) => somma + (nome === "CLS" ? v * 5_000 : v), 0);

function treProblemi(audits: Record<string, Audit>): string[] {
  const velocita = Object.keys(PROBLEMI)
    .filter((id) => daMigliorare(audits[id]))
    .sort((a, b) => guadagno(audits[b]) - guadagno(audits[a]))
    .map((id) => PROBLEMI[id]);
  const lettura = Object.keys(LETTURA)
    .filter((id) => daMigliorare(audits[id]))
    .map((id) => LETTURA[id]);
  return [...new Set([...velocita, ...lettura])].slice(0, 3);
}

const rispondi = (corpo: Velocita, status = 200) =>
  Response.json(corpo, { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });

/** POST { indirizzo } → il voto di velocità di Google, da telefono. Ogni intoppo esce come «non-disponibile». */
export async function POST(request: Request) {
  const niente: Velocita = { stato: "non-disponibile" };
  if (!permesso(chiChiama(request))) return rispondi(niente, 429);
  const letta = await leggiRichiesta(request);
  if ("stato" in letta) return rispondi(niente, letta.stato);

  try {
    const { url } = await verificaIndirizzo(letta.indirizzo, AbortSignal.any([request.signal, AbortSignal.timeout(5_000)]));
    const domanda = new URL(API);
    domanda.searchParams.set("url", url.href);
    domanda.searchParams.set("strategy", "mobile");
    domanda.searchParams.set("locale", "it");
    for (const categoria of ["performance", "accessibility", "seo"]) domanda.searchParams.append("category", categoria);

    const chiave = process.env.PAGESPEED_API_KEY?.trim();
    const risposta = await fetch(domanda, {
      cache: "no-store",
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(52_000)]),
      // nell’intestazione e non nell’indirizzo: così la chiave non finisce in nessun registro
      headers: chiave ? { "X-Goog-Api-Key": chiave } : {},
    });
    if (!risposta.ok) return rispondi(niente);

    const esame = ((await risposta.json()) as RispostaGoogle).lighthouseResult;
    const punteggio = esame?.categories?.performance?.score;
    const guasto = esame?.runtimeError?.code;
    if (typeof punteggio !== "number" || (guasto && guasto !== "NO_ERROR")) return rispondi(niente);

    const audits = esame?.audits ?? {};
    const valore = (id: string) => audits[id]?.numericValue ?? null;
    return rispondi({
      stato: "ok",
      voto: Math.round(punteggio * 100),
      lcp: valore("largest-contentful-paint"),
      cls: valore("cumulative-layout-shift"),
      tbt: valore("total-blocking-time"),
      peso: valore("total-byte-weight"),
      problemi: treProblemi(audits),
    });
  } catch {
    return rispondi(niente);
  }
}
