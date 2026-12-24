import type { Settore } from "./settori";

/** I siti dimostrativi della sezione prima/dopo. Attività e testi inventati da noi; il nome è quello scritto da chi visita. */
export type SitoProva = {
  forma: "piena" | "luce" | "nera" | "muro";
  menu: [string, string, string];
  titolo: string;
  sotto: string;
  azione: string;
  /** Tre cose che un cliente cerca davvero in quel sito. */
  voci: { t: string; d: string }[];
  /** Cosa cambia per chi guarda, detto sotto il confronto. */
  cambia: { t: string; d: string }[];
  /** Il sito «di prima»: frasi come se ne leggono ancora tante. */
  vecchio: { menu: string[]; testo: string };
};

export const sitiProva: Record<Settore, SitoProva> = {
  ristorante: {
    forma: "piena",
    menu: ["Il menù", "La sala", "Dove siamo"],
    titolo: "Stasera si tira la pasta a mano.",
    sotto: "Pranzo e cena, dal martedì alla domenica.",
    azione: "Prenota un tavolo",
    voci: [
      { t: "Tagliatelle al ragù", d: "tirate ogni mattina" },
      { t: "Risotto alla zucca", d: "finché c’è la zucca" },
    ],
    cambia: [
      { t: "La fame viene subito", d: "Il piatto e la sala si vedono prima di leggere una riga." },
      { t: "Il tavolo si prenota lì", d: "Un pulsante solo, sempre in vista, anche dal telefono." },
      { t: "Il menù si legge", d: "È scritto nella pagina, con i prezzi. Niente PDF da allargare con le dita." },
    ],
    vecchio: { menu: ["Home", "Chi siamo", "Menù (PDF)", "Gallery", "Dove siamo", "Contatti", "Link utili"], testo: "Il nostro locale offre alla gentile clientela un ambiente accogliente e familiare, dove poter gustare i piatti tipici della tradizione. Si organizzano cene aziendali, comunioni, cresime e compleanni." },
  },
  bnb: {
    forma: "luce",
    menu: ["Le camere", "La colazione", "I dintorni"],
    titolo: "Svegliati con le colline davanti.",
    sotto: "Quattro camere, una terrazza, la crostata al mattino.",
    azione: "Vedi le date libere",
    voci: [
      { t: "La colazione", d: "fatta in casa" },
      { t: "La terrazza", d: "fino al tramonto" },
    ],
    cambia: [
      { t: "Si vede dove si dorme", d: "La camera è la prima cosa in pagina, grande e vera." },
      { t: "Le date si chiedono a te", d: "Chi prenota scrive direttamente a te, senza passare da un portale." },
      { t: "Si capisce dov’è", d: "Mappa, parcheggio e orari stanno in un posto solo." },
    ],
    vecchio: { menu: ["Home", "La struttura", "Camere", "Tariffe 2012", "Photogallery", "Come arrivare", "Guestbook"], testo: "La nostra struttura è sita in posizione tranquilla e dispone di camere dotate di ogni comfort. Per informazioni e prenotazioni si prega di inviare un fax oppure una e-mail." },
  },
  cantina: {
    forma: "piena",
    menu: ["I vini", "Le visite", "La storia"],
    titolo: "Il vino comincia da questa collina.",
    sotto: "Vieni a camminarla, poi lo assaggi in cantina.",
    azione: "Prenota una visita",
    voci: [
      { t: "Rosso di vigna vecchia", d: "un anno in botte" },
      { t: "La vendemmia", d: "tutta a mano" },
    ],
    cambia: [
      { t: "La terra si vede", d: "Chi compra vino compra un posto. Qui lo incontra in apertura." },
      { t: "La visita si prenota", d: "Giorno e numero di persone, senza telefonate a vuoto." },
      { t: "Ogni vino ha la sua pagina", d: "Uva, annata, con cosa berlo e come ordinarlo." },
    ],
    vecchio: { menu: ["Home", "L’azienda", "I prodotti", "Photogallery", "Fiere 2011", "Dove siamo", "Contatti"], testo: "L’azienda agricola, a conduzione familiare, produce da generazioni vini di qualità nel pieno rispetto della tradizione. Vendita diretta in sede, si consiglia di telefonare." },
  },
  officina: {
    forma: "nera",
    menu: ["Lavori", "Tagliando", "Dove siamo"],
    titolo: "La tua moto, come piace a te.",
    sotto: "Scarichi, assetto, tagliandi. Ti diciamo prima quanto spendi.",
    azione: "Prenota il tagliando",
    voci: [
      { t: "Scarichi", d: "saldati qui" },
      { t: "Banco prova", d: "prima e dopo" },
    ],
    cambia: [
      { t: "Il lavoro si vede da vicino", d: "Una saldatura fatta bene convince più di dieci righe." },
      { t: "L’appuntamento è un tocco", d: "Moto, problema, giorno. La richiesta ti arriva sul telefono." },
      { t: "Si sa cosa costa", d: "Tagliandi e lavori più chiesti hanno una pagina chiara." },
    ],
    vecchio: { menu: ["Home", "Chi siamo", "Servizi", "Marchi trattati", "Usato", "Foto", "Contatti"], testo: "La nostra officina, forte di una esperienza pluriennale nel settore, effettua riparazioni e manutenzioni su tutte le marche. Preventivi gratuiti e massima serietà." },
  },
  negozio: {
    forma: "muro",
    menu: ["Nuovi arrivi", "Il negozio", "Dove siamo"],
    titolo: "Provalo in negozio.",
    sotto: "Scegli da qui, te lo mettiamo da parte.",
    azione: "Guarda i nuovi arrivi",
    voci: [
      { t: "Giacca in lana", d: "dalla S alla XL" },
      { t: "Felpa pesante", d: "due colori" },
    ],
    cambia: [
      { t: "I capi sono indossati", d: "Chi guarda si immagina già con addosso quello che vendi." },
      { t: "Si mette da parte", d: "Il cliente sceglie la taglia e passa a provarlo." },
      { t: "I nuovi arrivi li cambi tu", d: "Una foto dal telefono e sono in pagina." },
    ],
    vecchio: { menu: ["Home", "Chi siamo", "Marchi", "Offerte!!!", "Photogallery", "Orari", "Contatti"], testo: "Il nostro punto vendita propone un vasto assortimento di articoli delle migliori marche per soddisfare ogni esigenza. Vieni a trovarci, cortesia e professionalità al vostro servizio." },
  },
};

/** Siti dimostrativi interi, online: si aprono e si provano. */
export const sitiDaAprire = [
  { nome: "Osteria del Borgo", cosa: "un’osteria di paese", href: "https://osteria-del-borgo-virid.vercel.app/", img: "/media/siti/osteria-del-borgo-hero.avif" },
  { nome: "Quotazero", cosa: "una meccanica di precisione", href: "https://quotazero-demo.vercel.app", img: "/media/home22/quotazero.avif" },
  { nome: "Ordito", cosa: "una marca di giacche", href: "https://ordito-flame.vercel.app/", img: "/media/siti/ordito-hero.avif" },
  { nome: "Volta", cosa: "un elettricista", href: "https://volta-puce.vercel.app/", img: "/media/siti/volta-hero.avif" },
];
