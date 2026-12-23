"use client";

import { useState } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import { waLink } from "@/data/azienda";
import { messaggioAnalisi, obiettivi } from "@/data/analisi";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";

const etichetta = "block font-semibold";
const errore = "mt-2 font-semibold";

/**
 * Modulo «Analisi gratuita»: prepara il messaggio e apre WhatsApp. Non salva e non invia niente al sito.
 * Il titolo lo dà la sezione che lo contiene: `etichettaDa` è l’id di quel titolo.
 */
export function ModuloAnalisi({ etichettaDa }: { etichettaDa?: string }) {
  const [d, setD] = useState({ nome: "", attivita: "", link: "", obiettivo: "" });
  const [provato, setProvato] = useState(false);
  const manca = { nome: !d.nome.trim(), attivita: !d.attivita.trim() };
  const set = (k: keyof typeof d) => (e: React.ChangeEvent<HTMLInputElement>) => setD({ ...d, [k]: e.target.value });
  const href = waLink(messaggioAnalisi(d));
  const errNome = provato && manca.nome;
  const errAttivita = provato && manca.attivita;
  // sulla tastiera del telefono il tasto dice «Avanti»: Invio porta al campo seguente, non invia il modulo
  const avanti = (id: string) => (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    document.getElementById(id)?.focus();
  };

  return (
    <form
      id="modulo-analisi"
      noValidate
      aria-labelledby={etichettaDa}
      aria-label={etichettaDa ? undefined : "Chiedi l’analisi gratuita"}
      className="max-w-[36rem]"
      onSubmit={(e) => {
        e.preventDefault();
        // i messaggi d’errore devono essere in pagina prima di spostare il fuoco, così vengono letti insieme al campo
        flushSync(() => setProvato(true));
        if (manca.nome || manca.attivita) {
          document.getElementById(manca.nome ? "an-nome" : "an-attivita")?.focus();
          return;
        }
        track("whatsapp_click", { posizione: "analisi_modulo" });
        // se il browser blocca la nuova scheda, WhatsApp si apre in questa
        const w = window.open(href, "_blank");
        if (w) w.opener = null;
        else window.location.href = href;
      }}
    >
      <div className="grid gap-6">
        <div>
          <label htmlFor="an-nome" className={etichetta}>
            Come ti chiami?
          </label>
          <input
            id="an-nome"
            name="nome"
            type="text"
            autoComplete="name"
            autoCapitalize="words"
            enterKeyHint="next"
            required
            maxLength={60}
            value={d.nome}
            onChange={set("nome")}
            onKeyDown={avanti("an-attivita")}
            className="campo py-3"
            aria-invalid={errNome}
            aria-describedby={errNome ? "err-nome" : undefined}
          />
          {errNome && (
            <p id="err-nome" className={errore}>
              Scrivi il tuo nome, così sappiamo con chi parliamo.
            </p>
          )}
        </div>
        <div>
          <label htmlFor="an-attivita" className={etichetta}>
            Nome dell&rsquo;attività e comune
          </label>
          <input
            id="an-attivita"
            name="attivita"
            type="text"
            autoComplete="organization"
            enterKeyHint="next"
            required
            maxLength={120}
            value={d.attivita}
            onChange={set("attivita")}
            onKeyDown={avanti("an-link")}
            className="campo py-3"
            aria-invalid={errAttivita}
            aria-describedby={errAttivita ? "err-attivita" : "aiuto-attivita"}
          />
          {errAttivita ? (
            <p id="err-attivita" className={errore}>
              Scrivi il nome dell&rsquo;attività e il comune: ci servono per trovarti. Per esempio: Trattoria da Gino, Pavia.
            </p>
          ) : (
            <p id="aiuto-attivita" className="mt-2 text-sm text-fg-muted">
              Per esempio: Trattoria da Gino, Pavia.
            </p>
          )}
        </div>
        <div>
          <label htmlFor="an-link" className={etichetta}>
            Sito o profilo Instagram <span className="font-normal text-fg-muted">(se ce l&rsquo;hai)</span>
          </label>
          <input
            id="an-link"
            name="link"
            type="text"
            inputMode="url"
            autoComplete="url"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="done"
            maxLength={200}
            value={d.link}
            onChange={set("link")}
            className="campo py-3"
          />
        </div>
        <fieldset>
          <legend className={etichetta}>
            Cosa vorresti migliorare? <span className="font-normal text-fg-muted">(se vuoi)</span>
          </legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {obiettivi.map((o) => {
              const on = d.obiettivo === o;
              return (
                <button
                  key={o}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setD({ ...d, obiettivo: on ? "" : o })}
                  className={cn(
                    "min-h-14 rounded-[2px] border px-4 transition-colors duration-150",
                    on ? "border-fg bg-fg font-semibold text-bg" : "border-fg-muted bg-bg text-fg hover:border-fg",
                  )}
                >
                  {o}
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>

      <button type="submit" className="btn btn-accent mt-8 w-full sm:w-auto">
        Chiedi l&rsquo;analisi gratuita
      </button>
      <p className="mt-4 text-fg-muted">Si apre WhatsApp con il messaggio già scritto. Lo mandi tu.</p>
      <p className="mt-2 text-sm text-fg-muted">
        Il modulo non salva niente: prepara solo il messaggio. Come trattiamo i dati lo trovi nella{" "}
        <Link href="/privacy" className="link text-fg">
          pagina sulla privacy
        </Link>
        .
      </p>
    </form>
  );
}
