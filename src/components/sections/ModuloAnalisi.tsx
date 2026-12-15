"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { waLink } from "@/data/azienda";
import { messaggioAnalisi, obiettivi } from "@/data/analisi";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";

const campo =
  "mt-2 block min-h-12 w-full border border-line-strong bg-bg px-4 py-3 text-base text-fg placeholder:text-fg-faint focus:border-accent-text aria-[invalid=true]:border-rec";

/** Modulo «Analisi gratuita»: prepara il messaggio e apre WhatsApp. Non salva e non invia niente al sito. */
export function ModuloAnalisi() {
  const [d, setD] = useState({ nome: "", attivita: "", link: "", obiettivo: "" });
  const [provato, setProvato] = useState(false);
  const manca = { nome: !d.nome.trim(), attivita: !d.attivita.trim() };
  const set = (k: keyof typeof d) => (e: React.ChangeEvent<HTMLInputElement>) => setD({ ...d, [k]: e.target.value });
  const href = waLink(messaggioAnalisi(d));

  return (
    <form
      id="modulo"
      noValidate
      aria-labelledby="modulo-title"
      className="min-w-0 scroll-mt-24 border border-line-strong bg-bg-raised p-5 sm:p-8"
      onSubmit={(e) => {
        e.preventDefault();
        setProvato(true);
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
      <h2 id="modulo-title" className="text-[clamp(1.6rem,1.2rem+1.4vw,2.2rem)] leading-tight">
        Chiedi la tua analisi
      </h2>
      <p className="mt-2 text-fg-muted">Meno di un minuto. Poi ci mandi il messaggio su WhatsApp.</p>

      <div className="mt-6 grid gap-5">
        <div>
          <label htmlFor="an-nome" className="font-semibold">
            Come ti chiami?
          </label>
          <input id="an-nome" name="nome" autoComplete="given-name" maxLength={60} value={d.nome} onChange={set("nome")} className={campo} aria-invalid={provato && manca.nome} aria-describedby={provato && manca.nome ? "err-nome" : undefined} />
          {provato && manca.nome && (
            <p id="err-nome" className="mt-2 text-sm font-semibold">
              Scrivi il tuo nome, così sappiamo con chi parliamo.
            </p>
          )}
        </div>
        <div>
          <label htmlFor="an-attivita" className="font-semibold">
            Attività e comune
          </label>
          <input id="an-attivita" name="attivita" placeholder="Es. Trattoria da Gino, Pavia" maxLength={120} value={d.attivita} onChange={set("attivita")} className={campo} aria-invalid={provato && manca.attivita} aria-describedby={provato && manca.attivita ? "err-attivita" : undefined} />
          {provato && manca.attivita && (
            <p id="err-attivita" className="mt-2 text-sm font-semibold">
              Scrivi il nome dell&apos;attività e il comune: ci servono per trovarti.
            </p>
          )}
        </div>
        <div>
          <label htmlFor="an-link" className="font-semibold">
            Sito o profilo Instagram <span className="font-normal text-fg-muted">(se ce l&apos;hai)</span>
          </label>
          <input id="an-link" name="link" inputMode="url" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={200} value={d.link} onChange={set("link")} className={campo} />
        </div>
        <fieldset>
          <legend className="font-semibold">Cosa vorresti migliorare?</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {obiettivi.map((o) => {
              const on = d.obiettivo === o;
              return (
                <button
                  key={o}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setD({ ...d, obiettivo: on ? "" : o })}
                  className={cn("min-h-11 border px-4 text-[0.95rem] font-medium transition-colors", on ? "border-accent bg-accent text-accent-ink" : "border-line-strong hover:border-fg")}
                >
                  {o}
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>

      <button type="submit" className="btn btn-accent mt-7 w-full">
        <MessageCircle size={18} strokeWidth={2} aria-hidden />
        <span>Manda su WhatsApp</span>
      </button>
      <p className="mt-4 text-sm text-fg-muted">
        Gratuita e senza impegno. Il modulo non salva niente: prepara solo il messaggio.{" "}
        <Link href="/privacy" className="underline underline-offset-4">
          Privacy
        </Link>
      </p>
    </form>
  );
}
