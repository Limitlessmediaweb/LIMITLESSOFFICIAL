/*
 * Testi della home (22/12, direzione «A fuoco», vedi BRAND.md).
 * Regole: parla il titolare, non noi. Niente prezzi in home, niente tempi di consegna, niente strumenti nominati,
 * niente clienti veri senza permesso. I lavori mostrati sono dimostrativi e lo diciamo una volta, in chiaro.
 */

export const apertura = {
  attacco: "Spot, siti e gestionali per chi ha un'attività tra Pavia, Lodi, Piacenza e Milano. Li costruiamo sul tuo lavoro, e parli sempre con chi li fa.",
  foto: {
    src: "/media/home22/botte-telefono.avif",
    w: 900,
    h: 1375,
    alt: "La mano di un cantiniere appoggiata su una botte di legno, in cantina",
    didascalia: "Fotogramma di uno spot dimostrativo per una cantina.",
  },
};

export const cosaFacciamo = [
  {
    nome: "Spot e video",
    perche: "Per farti vedere.",
    testo: "Uno spot dura 20-30 secondi ed è già nel formato di Instagram, TikTok e WhatsApp. Si parte dal tuo prodotto o dal tuo locale, anche dalle foto che hai già.",
    href: "/servizi#spot",
    link: "Come nasce uno spot",
  },
  {
    nome: "Siti e pagine",
    perche: "Per farti trovare e contattare.",
    testo: "Chi ti cerca dal telefono capisce cosa fai, vede dove sei e ti chiama con un tocco. Un sito completo, oppure una pagina sola per un prodotto o un'offerta.",
    href: "/servizi#sito",
    link: "Come nasce un sito",
  },
  {
    nome: "Gestionali e automazioni",
    perche: "Per avere ordine.",
    testo: "Lavori, clienti e chiamate in un posto solo, con scritto chi se ne occupa. Promemoria e prime risposte partono da soli, mentre tu lavori.",
    href: "/hub",
    link: "Come funziona il gestionale",
  },
] as const;

/** Tre siti, stesso formato 16:10. */
export const sitiHome = [
  {
    nome: "Osteria del Borgo",
    cosa: "Sito per un'osteria",
    src: "/media/siti/osteria-del-borgo-hero.jpg",
    w: 1440,
    h: 900,
    alt: "Il sito di un'osteria: la sala in penombra e il titolo «La cucina dell'Oltrepò, come a casa.»",
    href: "/lavori/osteria-del-borgo",
    esterno: false,
  },
  {
    nome: "Meccanica Quotazero",
    cosa: "Sito per un'officina meccanica",
    src: "/media/home22/quotazero.avif",
    w: 1200,
    h: 750,
    alt: "Il sito di un'officina meccanica: un mandrino su fondo scuro e il titolo «Ogni pezzo, al suo posto.»",
    href: "https://quotazero-demo.vercel.app",
    esterno: true,
  },
  {
    nome: "Volta",
    cosa: "Sito per un elettricista",
    src: "/media/siti/volta-hero.jpg",
    w: 1440,
    h: 900,
    alt: "Il sito di un elettricista: una casa che si illumina stanza per stanza",
    href: "/lavori/volta",
    esterno: false,
  },
] as const;

/** Tre spot, stesso formato 4:5. Partono solo se li tocchi. */
export const spotHome = [
  {
    nome: "Tenuta Ombralta",
    cosa: "Spot per una cantina",
    src: "/media/home22/spot-ombralta.mp4",
    poster: "/media/home22/f-calice.avif",
    descrizione: "Spot di una cantina: foglie di vite, una mano sulla botte, il vino versato in un calice",
  },
  {
    nome: "Saetta",
    cosa: "Spot per un prodotto: cerchi da corsa",
    src: "/media/spot/saetta-m.mp4",
    poster: "/media/spot/saetta.jpg",
    descrizione: "Spot di un cerchio in lega per auto da corsa, ripreso da vicino",
  },
  {
    nome: "Villa Lume",
    cosa: "Spot per un immobile",
    src: "/media/spot/villa-lume-m.mp4",
    poster: "/media/spot/villa-lume.jpg",
    descrizione: "Spot di una villa: dalla planimetria alla casa finita, dal giorno alla notte",
  },
] as const;

export const comeLavoriamo = [
  {
    nome: "Risponde chi fa il lavoro.",
    testo: "Scrivi o chiami e trovi Riccardo, che poi segue il tuo lavoro dall'inizio alla fine. Non passi da un commerciale.",
  },
  {
    nome: "Si parte da un'analisi scritta.",
    testo: "Prima di proporti qualcosa guardiamo come ti vede oggi un cliente. Ricevi una pagina con cosa sistemare, gratis.",
  },
  {
    nome: "Il prezzo è nel preventivo.",
    testo: "Lo leggi prima di cominciare. Per partire versi un acconto del 50%, il saldo alla consegna. Due giri di modifiche sono compresi.",
  },
  {
    nome: "Ci vediamo di persona.",
    testo: "Lavoriamo tra Pavia, Lodi, Piacenza e Milano, e veniamo da te quando serve. Con il resto d'Italia lavoriamo online.",
  },
] as const;

/** I tre passi dell'analisi: sono una sequenza vera, quindi hanno il numero. */
export const passiAnalisiHome = [
  { t: "Ci scrivi su WhatsApp", d: "Bastano il nome dell'attività, il comune e il sito o il profilo social, se li hai." },
  { t: "Ti guardiamo come farebbe un cliente", d: "Ti cerchiamo su Google, apriamo il sito dal telefono, proviamo a contattarti." },
  { t: "Ricevi una pagina", d: "Dentro ci sono i problemi trovati, quanto pesano e da dove partire. Leggila con calma e decidi tu." },
] as const;
