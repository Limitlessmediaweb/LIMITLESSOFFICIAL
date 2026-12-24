import type { Settore } from "./settori";

/**
 * «HUB in azione»: la giornata di esempio di ogni tipo di attività.
 * Persone, lavori e orari sono inventati da noi, e la didascalia lo dice.
 * La prima persona è quella che ha in mano il telefono: a lei vanno sempre 4 lavori.
 */
export type StatoLavoro = "da-fare" | "in-corso" | "fatto" | "fermo";

export type Lavoro = {
  id: string;
  /** Posizione in `persone`: 0 è chi ha il telefono. */
  chi: 0 | 1 | 2;
  /** Orario previsto, "hh:mm". */
  ora: string;
  /** Durata prevista in minuti: almeno 60, sotto il testo non sta nel riquadro. */
  durata: number;
  /** Al massimo 26 caratteri: deve stare su una riga dello schermo grande. */
  titolo: string;
  dettaglio: string;
  /** Tre motivi pronti, al massimo 24 caratteri. */
  motivi: readonly [string, string, string];
  /** Com’è all’apertura della demo; se manca è da fare. */
  stato?: StatoLavoro;
};

export type Giornata = {
  /** Dove sta lo schermo grande: «al banco», «alla cassa». */
  posto: string;
  /** Prima e ultima ora mostrate: sempre 8 ore. */
  dalle: number;
  alle: number;
  persone: readonly [Persona, Persona, Persona];
  lavori: readonly Lavoro[];
};

export type Persona = { nome: string; ruolo: string };

export const HUB_DIDASCALIA = "Dati di esempio, inventati da noi.";

export const giornate: Record<Settore, Giornata> = {
  ristorante: {
    posto: "al banco",
    dalle: 15,
    alle: 23,
    persone: [
      { nome: "Marta", ruolo: "sala" },
      { nome: "Davide", ruolo: "cucina" },
      { nome: "Elena", ruolo: "banco" },
    ],
    lavori: [
      { id: "prenotazioni", chi: 0, ora: "15:00", durata: 60, titolo: "Conferma prenotazioni", dettaglio: "Chiamare i tavoli delle 20:00 e delle 21:00.", motivi: ["Un tavolo non risponde", "Hanno disdetto", "Sono di più"], stato: "fatto" },
      { id: "sala", chi: 0, ora: "16:30", durata: 90, titolo: "Apparecchiare la sala", dettaglio: "14 tavoli con le tovaglie chiare. Al 6 serve il seggiolone.", motivi: ["Mancano le tovaglie", "Un tavolo è rotto", "Serve una mano"] },
      { id: "veranda", chi: 0, ora: "18:30", durata: 60, titolo: "Tavolo da 12 in veranda", dettaglio: "Compleanno di Bianca. La torta arriva alle 19:00.", motivi: ["Sono diventati 15", "La stufa non parte", "Torta non arrivata"] },
      { id: "chiusura", chi: 0, ora: "22:00", durata: 60, titolo: "Chiusura della sala", dettaglio: "Tavoli puliti e pronti per il pranzo di domani.", motivi: ["C’è ancora un tavolo", "Manca il detersivo", "Una luce non va"] },
      { id: "ragu", chi: 1, ora: "15:30", durata: 120, titolo: "Ragù e fondi", dettaglio: "Ragù per 40 porzioni, fondo bruno per l’arrosto.", motivi: ["Manca la carne", "Un fuoco non va", "Porzioni da rifare"], stato: "in-corso" },
      { id: "servizio", chi: 1, ora: "19:30", durata: 150, titolo: "Servizio in cucina", dettaglio: "52 coperti prenotati, due senza glutine.", motivi: ["Piatto finito", "Forno fermo", "Siamo in ritardo"] },
      { id: "vini", chi: 2, ora: "17:00", durata: 60, titolo: "Vini in fresco", dettaglio: "Bianchi della carta e 6 bottiglie per la veranda.", motivi: ["Manca un’etichetta", "Il frigo non raffredda", "Consegna in ritardo"] },
    ],
  },
  bnb: {
    posto: "in reception",
    dalle: 8,
    alle: 16,
    persone: [
      { nome: "Irene", ruolo: "camere" },
      { nome: "Paolo", ruolo: "accoglienza" },
      { nome: "Rosa", ruolo: "colazioni" },
    ],
    lavori: [
      { id: "glicine", chi: 0, ora: "08:00", durata: 60, titolo: "Pulizia camera Glicine", dettaglio: "Ospiti già partiti, camera libera.", motivi: ["Ospiti ancora dentro", "Manca la biancheria", "C’è un guasto"], stato: "fatto" },
      { id: "limonaia", chi: 0, ora: "09:30", durata: 90, titolo: "Pulizia camera Limonaia", dettaglio: "Nuovi ospiti alle 15:00. Aggiungere la culla.", motivi: ["Ospiti ancora dentro", "Manca la biancheria", "La doccia perde"] },
      { id: "cortile", chi: 0, ora: "11:30", durata: 60, titolo: "Cambio biancheria", dettaglio: "Camera Cortile: restano altre due notti.", motivi: ["Non vogliono entrare", "Mancano gli asciugamani", "Lenzuola macchiate"] },
      { id: "giro", chi: 0, ora: "13:30", durata: 60, titolo: "Ultimo giro alle camere", dettaglio: "Riscaldamento acceso, acqua e chiavi sul tavolo.", motivi: ["Camera ancora fredda", "Manca una chiave", "Una luce non va"] },
      { id: "partenze", chi: 1, ora: "09:00", durata: 120, titolo: "Partenze del mattino", dettaglio: "Tre camere. Taxi per la Limonaia alle 9:15.", motivi: ["Il taxi non arriva", "Partono più tardi", "Bagagli dimenticati"], stato: "in-corso" },
      { id: "arrivo", chi: 1, ora: "15:00", durata: 60, titolo: "Arrivo dei signori Blanc", dettaglio: "Due adulti e un bimbo, arrivano in auto.", motivi: ["Arrivano tardi", "Camera non pronta", "Parcheggio occupato"] },
      { id: "colazioni", chi: 2, ora: "08:00", durata: 120, titolo: "Colazioni", dettaglio: "Nove ospiti, uno senza lattosio.", motivi: ["Manca il pane", "Macchina caffè ferma", "Ospiti in più"], stato: "fatto" },
    ],
  },
  cantina: {
    posto: "in ufficio",
    dalle: 8,
    alle: 16,
    persone: [
      { nome: "Tommaso", ruolo: "cantina" },
      { nome: "Lucia", ruolo: "visite" },
      { nome: "Sergio", ruolo: "magazzino" },
    ],
    lavori: [
      { id: "vasche", chi: 0, ora: "08:00", durata: 60, titolo: "Controllo delle vasche", dettaglio: "Temperatura delle vasche 1, 2 e 3.", motivi: ["Temperatura alta", "Sonda ferma", "Una valvola perde"], stato: "fatto" },
      { id: "travaso", chi: 0, ora: "09:30", durata: 90, titolo: "Travaso del rosso", dettaglio: "Dalla vasca 3 alle botti. Pompa già lavata.", motivi: ["La pompa non parte", "Una botte perde", "Serve una mano"] },
      { id: "etichette", chi: 0, ora: "11:30", durata: 60, titolo: "Etichette del bianco", dettaglio: "600 bottiglie, con l’etichetta nuova.", motivi: ["Etichette finite", "Etichette storte", "Mancano le bottiglie"] },
      { id: "botti", chi: 0, ora: "14:00", durata: 90, titolo: "Lavaggio delle botti", dettaglio: "Le quattro in fondo, poi lasciarle aperte.", motivi: ["Manca l’acqua calda", "Una botte è rovinata", "Finisco domani"] },
      { id: "sala-visite", chi: 1, ora: "09:00", durata: 90, titolo: "Sala per la visita", dettaglio: "14 calici, tre vini, pane e formaggi.", motivi: ["Mancano i calici", "Formaggi non arrivati", "Sono di più"], stato: "in-corso" },
      { id: "visita", chi: 1, ora: "11:00", durata: 120, titolo: "Visita e assaggio", dettaglio: "Gruppo da 14, metà parla tedesco.", motivi: ["Gruppo in ritardo", "Sono di più", "Vino finito"] },
      { id: "spedizione", chi: 2, ora: "10:30", durata: 90, titolo: "Spedizione per Torino", dettaglio: "18 cartoni, il corriere passa a mezzogiorno.", motivi: ["Mancano i cartoni", "Corriere non passato", "Manca un vino"] },
    ],
  },
  officina: {
    posto: "in ufficio",
    dalle: 9,
    alle: 17,
    persone: [
      { nome: "Nico", ruolo: "meccanica" },
      { nome: "Andrea", ruolo: "gomme" },
      { nome: "Sara", ruolo: "accettazione" },
    ],
    lavori: [
      { id: "spia", chi: 0, ora: "09:00", durata: 60, titolo: "Spia motore accesa", dettaglio: "Utilitaria grigia, il cliente aspetta in sala.", motivi: ["Guasto da cercare", "Serve un ricambio", "Il cliente è uscito"], stato: "fatto" },
      { id: "freni", chi: 0, ora: "10:30", durata: 90, titolo: "Freni del furgone bianco", dettaglio: "Dischi e pastiglie davanti. Ritiro alle 13:00.", motivi: ["Ricambio non arrivato", "Ricambio sbagliato", "C’è altro da rifare"] },
      { id: "tagliando", chi: 0, ora: "13:30", durata: 60, titolo: "Tagliando della familiare", dettaglio: "Olio, filtri e controllo delle luci.", motivi: ["Manca il filtro", "Auto non arrivata", "C’è una perdita"] },
      { id: "cinghia", chi: 0, ora: "15:00", durata: 120, titolo: "Cinghia della berlina", dettaglio: "Cambiare anche la pompa dell’acqua.", motivi: ["Manca la pompa", "Ponte occupato", "Finisco domani"] },
      { id: "invernali", chi: 1, ora: "09:30", durata: 120, titolo: "Gomme invernali", dettaglio: "Due auto, le gomme sono sullo scaffale 4.", motivi: ["Una gomma è rovinata", "Gomme non trovate", "Bullone bloccato"], stato: "in-corso" },
      { id: "convergenza", chi: 1, ora: "14:00", durata: 60, titolo: "Convergenza", dettaglio: "Monovolume blu, tira a destra.", motivi: ["Ponte occupato", "Braccetto da cambiare", "Auto non arrivata"] },
      { id: "chiamate", chi: 2, ora: "12:00", durata: 60, titolo: "Avvisare per i ritiri", dettaglio: "Chiamare chi ritira oggi pomeriggio.", motivi: ["Non rispondono", "Ritirano domani", "Auto non pronta"] },
    ],
  },
  negozio: {
    posto: "alla cassa",
    dalle: 9,
    alle: 17,
    persone: [
      { nome: "Chiara", ruolo: "negozio" },
      { nome: "Matteo", ruolo: "magazzino" },
      { nome: "Giada", ruolo: "spedizioni" },
    ],
    lavori: [
      { id: "apertura", chi: 0, ora: "09:00", durata: 60, titolo: "Apertura del negozio", dettaglio: "Luci, musica e camerini in ordine.", motivi: ["Una luce non va", "Serranda bloccata", "Manca una chiave"], stato: "fatto" },
      { id: "vetrina", chi: 0, ora: "10:30", durata: 90, titolo: "Vetrina nuova", dettaglio: "Cappotti davanti, sciarpe sul tavolo a sinistra.", motivi: ["Manca una taglia", "Un faretto è spento", "Serve una mano"] },
      { id: "orlo", chi: 0, ora: "13:00", durata: 60, titolo: "Orlo per la signora Pia", dettaglio: "Pantaloni blu, passa a ritirarli alle 16:00.", motivi: ["La sarta non c’è", "Misura da rifare", "Pronto domani"] },
      { id: "camerini", chi: 0, ora: "15:30", durata: 60, titolo: "Riordino degli scaffali", dettaglio: "Maglieria per taglia, i resi in magazzino.", motivi: ["Troppa gente ora", "Capo macchiato", "Mancano le grucce"] },
      { id: "arrivi", chi: 1, ora: "09:30", durata: 90, titolo: "Controllo degli arrivi", dettaglio: "Sei scatole di maglieria da contare.", motivi: ["Manca una scatola", "Capi sbagliati", "Capi rovinati"], stato: "in-corso" },
      { id: "scorte", chi: 1, ora: "12:00", durata: 120, titolo: "Sistemare il magazzino", dettaglio: "Fare posto per la merce nuova.", motivi: ["Non c’è spazio", "Scaffale rotto", "Serve una mano"] },
      { id: "pacchi", chi: 2, ora: "14:00", durata: 90, titolo: "Pacchi da spedire", dettaglio: "Undici ordini, il corriere passa alle 16:30.", motivi: ["Manca un articolo", "Scatole finite", "Indirizzo sbagliato"] },
    ],
  },
};
