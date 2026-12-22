import { HUB_DA } from "@/data/hub";
import { SITO_DA, SPOT_DA } from "@/data/servizi";

/*
 * Testi della home del 22/12. Un solo esempio, seguito in tutti i servizi: Tenuta Ombralta, cantina inventata da noi.
 * Regole: niente clienti veri, niente numeri o risultati, niente tempi di consegna, niente strumenti nominati.
 * I prezzi arrivano dal listino (data/servizi.ts e data/hub.ts), mai scritti a mano qui.
 */

const euro = (n: number) => `${n.toLocaleString("it-IT")} €`;

export const servizi22 = {
  spot: {
    titolo: "Spot e video",
    frase: "Riprese curate, montaggio e musica. Pochi secondi che fanno venire voglia di quello che fai, pronti per Instagram, Facebook e WhatsApp.",
    prezzo: `da ${euro(SPOT_DA)}`,
    href: "/servizi#spot",
    link: "Come funziona uno spot",
  },
  sito: {
    titolo: "Siti e landing",
    frase: "Chi ti cerca dal telefono capisce cosa fai, vede dove sei e ti contatta con un tocco. Un sito completo, oppure una pagina sola per un prodotto o un'offerta.",
    prezzo: `da ${euro(SITO_DA)}`,
    href: "/servizi#sito",
    link: "Come funziona un sito",
  },
  gestionale: {
    titolo: "Gestionali su misura e automazioni",
    frase: "Ordini, visite e chiamate in un posto solo, con scritto chi se ne occupa. Promemoria e risposte partono da soli, così tu lavori.",
    prezzo: `da ${euro(HUB_DA)} al mese`,
    href: "/hub",
    link: "Come funziona il gestionale",
  },
} as const;

/** Fotogrammi dello spot, nell'ordine in cui si vedono. */
export const fotogrammi = [
  { f: "foglie", alt: "Foglie di vite gialle in autunno" },
  { f: "mano-uva", alt: "Una mano raccoglie un grappolo d'uva nera" },
  { f: "botte-v", alt: "Una mano appoggiata su una botte di legno" },
  { f: "calice", alt: "Vino rosso versato in un calice, in controluce" },
  { f: "stappo", alt: "Due mani stappano una bottiglia di spumante" },
];

/** Schermata d'esempio del gestionale: dati inventati, scritti qui e non presi da nessun cliente. */
export const giornata = [
  { cosa: "Ordine Bianchi", nota: "6 bottiglie di rosso", chi: "Marco", stato: "Da preparare", tono: "attesa" },
  { cosa: "Visita in cantina", nota: "Sabato, 8 persone", chi: "Sara", stato: "Confermata", tono: "ok" },
  { cosa: "Ordine Ferri", nota: "12 bottiglie di spumante", chi: "Luca", stato: "Spedito", tono: "ok" },
  { cosa: "Chiamata persa", nota: "Messaggio inviato in automatico", chi: "Tu", stato: "Da richiamare", tono: "attesa" },
] as const;

export const perChi = [
  {
    id: "locali",
    titolo: "Attività locali",
    chi: "Ristoranti, negozi, saloni, palestre, idraulici, elettricisti.",
    img: "/media/siti/osteria-del-borgo-hero.jpg",
    w: 1440,
    h: 900,
    alt: "Il sito di un'osteria con la sala in penombra e il titolo «La cucina dell'Oltrepò, come a casa.»",
    lavoro: "Concept: sito per un'osteria",
    href: "/lavori/osteria-del-borgo",
  },
  {
    id: "produttori",
    titolo: "Piccoli produttori",
    chi: "Cantine, birrifici, salumifici, caseifici, pasticcerie.",
    img: "/media/home22/f-birra.avif",
    w: 640,
    h: 1138,
    alt: "Un bicchiere di birra artigianale con la schiuma che trabocca, su fondo scuro",
    lavoro: "Concept: spot per un birrificio",
    href: "https://limitless-portfolio.vercel.app/lavori/vallebrina",
  },
  {
    id: "aziende",
    titolo: "Aziende",
    chi: "Officine, impiantisti, laboratori, studi, agenzie immobiliari.",
    img: "/media/home22/quotazero.avif",
    w: 1200,
    h: 750,
    alt: "Il sito di un'officina meccanica: un mandrino su fondo scuro e il titolo «Ogni pezzo, al suo posto.»",
    lavoro: "Concept: sito per un'officina meccanica",
    href: "https://quotazero-demo.vercel.app",
  },
] as const;

/** Le cinque domande dell'analisi (le stesse di /analisi-gratuita, in breve). */
export const domande22 = [
  "Se ti cercano su Google, ti trovano?",
  "Il tuo sito si apre bene dal telefono?",
  "Dai social si capisce cosa fai e dove sei?",
  "Quanti passaggi servono per chiamarti o prenotare?",
  "Quali lavori fai ancora a mano, ogni giorno?",
];
