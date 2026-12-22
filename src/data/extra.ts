/**
 * Automazioni e servizi su richiesta (decisione di Riccardo, 13/12 e 17/12/2026).
 * Niente prezzi: sono tutti a preventivo. Niente nomi di strumenti o tecnologie.
 */

export type Riga = { t: string; d: string };

/** Esempi di automazioni, detti come li direbbe un titolare. */
export const AUTOMAZIONI: Riga[] = [
  { t: "Chiamata persa", d: "Chi ti ha chiamato mentre lavoravi riceve subito un messaggio, e tu trovi il numero da richiamare." },
  { t: "Risposte anche quando sei chiuso", d: "Orari, indirizzo, listino, disponibilità: chi scrive la sera riceve già una prima risposta." },
  { t: "Promemoria dell’appuntamento", d: "Il cliente riceve un messaggio il giorno prima. Meno appuntamenti dimenticati." },
  { t: "Preventivo senza risposta", d: "Dopo qualche giorno il sistema ti ricorda chi non ha risposto, con il messaggio già pronto." },
  { t: "Recensione dopo il lavoro", d: "A lavoro finito il cliente riceve il link per lasciare una recensione." },
  { t: "Il cliente che non torna", d: "Vedi chi manca da un po' e gli scrivi con un messaggio già pronto." },
  { t: "Auguri di compleanno", d: "Un messaggio al momento giusto, anche con un pensiero da ritirare da te." },
  { t: "Scadenze e rinnovi", d: "Controlli periodici, abbonamenti, revisioni: il cliente viene avvisato prima che scadano." },
  { t: "Riepilogo della giornata", d: "La mattina trovi in un messaggio cosa c’è da fare e chi va richiamato." },
];

export type GruppoExtra = { titolo: string; voci: Riga[] };

export const SU_RICHIESTA: GruppoExtra[] = [
  {
    titolo: "Per far tornare i clienti",
    voci: [
      { t: "Fidelity card digitale", d: "La tessera a timbri sul telefono del cliente, senza app da scaricare." },
      { t: "Buoni regalo", d: "Si regalano con un link e si controllano in cassa." },
      { t: "Porta un amico", d: "Un codice per chi ti consiglia, e sai da dove arrivano i clienti nuovi." },
    ],
  },
  {
    titolo: "Al tavolo e in negozio",
    voci: [
      { t: "Menù digitale con QR code", d: "Lo aggiorni quando vuoi, con i filtri per allergeni e diete." },
      { t: "Card NFC", d: "Si appoggia il telefono e si apre il menù, il sito o la pagina delle recensioni." },
      { t: "Listino digitale", d: "Servizi e prezzi sempre giusti, da mandare con un link." },
    ],
  },
  {
    titolo: "Per prenotare, vendere e incassare",
    voci: [
      { t: "Prenotazioni online", d: "Il cliente sceglie giorno e ora, tu trovi l’agenda già in ordine." },
      { t: "Preventivi con acconto", d: "Il cliente apre il preventivo, lo accetta e vede come versare l’acconto." },
      { t: "Negozio online", d: "Catalogo, carrello e ordini, per vendere anche fuori zona." },
    ],
  },
  {
    titolo: "Per organizzare chi lavora",
    voci: [
      { t: "Planning delle squadre", d: "Chi va dove e a che ora, con i cambi visibili subito a tutti." },
      { t: "Fogli di lavoro digitali", d: "Si compilano dal telefono e arrivano in ufficio già leggibili." },
      { t: "Scheda cliente", d: "Lavori fatti, note e contatti in un posto solo." },
    ],
  },
  {
    titolo: "Per farti vedere di più",
    voci: [
      { t: "Video per le pubblicità", d: "Versioni diverse dello stesso spot, da provare nelle campagne." },
      { t: "Tour virtuale", d: "Si gira dentro il locale o l’immobile dal telefono." },
      { t: "Pagina per una promozione", d: "Una pagina sola per un evento, un lancio o un’offerta." },
    ],
  },
];

/** Esempio da toccare: ristorante inventato, sempre segnato come progetto concept. */
export const DEMO_FIDELITY_URL = "https://limitless-demo-fidelity.vercel.app";

/** I nomi mostrati in home sotto i prodotti. */
export const SU_RICHIESTA_HOME = ["Fidelity card digitale", "Menù con QR code", "Card NFC", "Prenotazioni online", "Buoni regalo", "Negozio online", "Planning delle squadre", "Tour virtuale"];
