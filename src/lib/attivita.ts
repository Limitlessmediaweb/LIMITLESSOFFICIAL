"use client";

import { useSyncExternalStore } from "react";
import { NOME_MAX, SETTORI, settori, type Settore } from "@/data/premium/settori";

/**
 * «La tua attività»: il nome e il tipo scelti da chi visita. Tutta la home legge da qui.
 * Resta nel browser (sessionStorage) e non viene mai inviato a nessuno.
 * Un link con ?nome=...&tipo=... apre la pagina già vestita su quell'attività.
 */
export type Attivita = {
  settore: Settore;
  /** Nome da mostrare: quello scritto da chi visita oppure l'esempio del settore. */
  nome: string;
  /** true se il nome l'ha scritto chi visita (o arriva dal link). */
  personale: boolean;
};

const CHIAVE = "limitless-attivita";
const iniziale: Attivita = { settore: "ristorante", nome: settori.ristorante.esempio, personale: false };

let stato: Attivita = iniziale;
let letto = false;
const ascolta = new Set<() => void>();

export function pulisciNome(s: string) {
  return s.replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trimStart().slice(0, NOME_MAX);
}

const eSettore = (v: unknown): v is Settore => typeof v === "string" && (SETTORI as readonly string[]).includes(v);

function leggi() {
  if (letto || typeof window === "undefined") return;
  letto = true;
  try {
    const q = new URLSearchParams(window.location.search);
    const salvato = JSON.parse(sessionStorage.getItem(CHIAVE) ?? "{}") as Partial<Attivita>;
    const tipo = q.get("tipo") ?? salvato.settore;
    const settore = eSettore(tipo) ? tipo : iniziale.settore;
    const nome = pulisciNome(q.get("nome") ?? (salvato.personale ? (salvato.nome ?? "") : "")).trim();
    stato = nome ? { settore, nome, personale: true } : { settore, nome: settori[settore].esempio, personale: false };
  } catch {
    /* archivio non disponibile: si resta sull'esempio */
  }
}

function scrivi(nuovo: Attivita) {
  stato = nuovo;
  try {
    sessionStorage.setItem(CHIAVE, JSON.stringify(nuovo));
  } catch {
    /* navigazione privata: pazienza */
  }
  ascolta.forEach((f) => f());
}

export function impostaNome(testo: string) {
  const nome = pulisciNome(testo);
  scrivi(nome.trim() ? { ...stato, nome, personale: true } : { ...stato, nome: settori[stato.settore].esempio, personale: false });
}

export function impostaSettore(settore: Settore) {
  scrivi({ ...stato, settore, nome: stato.personale ? stato.nome : settori[settore].esempio });
}

export function useAttivita(): Attivita {
  return useSyncExternalStore(
    (f) => {
      ascolta.add(f);
      return () => ascolta.delete(f);
    },
    () => {
      leggi();
      return stato;
    },
    () => iniziale,
  );
}
