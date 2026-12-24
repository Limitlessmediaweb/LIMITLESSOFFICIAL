import {
  analizzaIndirizzo,
  chiChiama,
  controllaSito,
  creaLimite,
  ErroreControllo,
  leggiRichiesta,
  type CodiceErrore,
  type Messaggio,
} from "@/lib/controllo";

export const runtime = "nodejs";
export const maxDuration = 15;

const permesso = creaLimite(8);

const intestazioni = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };

function errore(stato: number, codice: CodiceErrore, testo: string, altre?: HeadersInit) {
  const corpo: Messaggio = { tipo: "errore", codice, testo };
  return Response.json(corpo, { status: stato, headers: { ...intestazioni, ...altre } });
}

/**
 * POST { indirizzo } → un JSON per riga: prima i passi, mentre succedono, poi il risultato o l’errore.
 * L’indirizzo non si scrive nei log.
 */
export async function POST(request: Request) {
  if (!permesso(chiChiama(request))) {
    return errore(429, "troppi", "Hai fatto parecchi controlli di fila. Aspetta un minuto e riprova.", { "Retry-After": "60" });
  }
  const letta = await leggiRichiesta(request);
  if ("stato" in letta) return errore(letta.stato, "indirizzo", "Scrivi l’indirizzo del tuo sito, per esempio www.miosito.it");
  try {
    analizzaIndirizzo(letta.indirizzo);
  } catch (e) {
    return errore(400, "indirizzo", (e as Error).message);
  }

  const interrotto = new AbortController();
  const codifica = new TextEncoder();
  const flusso = new ReadableStream<Uint8Array>({
    async start(controller) {
      const manda = (m: Messaggio) => {
        if (!interrotto.signal.aborted) controller.enqueue(codifica.encode(`${JSON.stringify(m)}\n`));
      };
      try {
        const risultato = await controllaSito(letta.indirizzo, {
          signal: AbortSignal.any([request.signal, interrotto.signal]),
          passo: (testo) => manda({ tipo: "passo", testo }),
        });
        manda({ tipo: "risultato", risultato });
      } catch (e) {
        const noto = e instanceof ErroreControllo;
        manda({ tipo: "errore", codice: noto ? e.codice : "irraggiungibile", testo: noto ? e.message : "Il controllo si è interrotto. Riprova tra poco." });
      }
      if (!interrotto.signal.aborted) controller.close();
    },
    cancel() {
      interrotto.abort();
    },
  });

  return new Response(flusso, {
    headers: { ...intestazioni, "Content-Type": "application/x-ndjson; charset=utf-8", "X-Accel-Buffering": "no" },
  });
}
