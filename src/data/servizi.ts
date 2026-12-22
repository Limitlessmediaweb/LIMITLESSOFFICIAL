/**
 * Servizi e prezzi di partenza. È l’unica fonte dei prezzi del sito (pagine, FAQ, termini, JSON-LD).
 * Dal 13/11 (decisione di Riccardo) sul sito NON si mostra il listino: per ogni servizio c’è solo «da»
 * il prezzo più basso delle sue voci, mai un prezzo fisso. Il listino completo resta interno
 * (_CONTROLLO/LISTINO-E-REGOLE.md) e il prezzo preciso sta nel preventivo.
 */

/** Una riga del listino. */
export type Voce = {
  nome: string;
  /** Cosa comprende, in una riga. */
  dettaglio?: string;
  /** Prezzo in euro (il minimo, se c’è una forbice). */
  prezzo: number;
  /** Prezzo massimo, per le forbici (es. 59-99 €). */
  fino?: number;
  /** Prezzo di listino barrato, quando c’è un prezzo di lancio. */
  listino?: number;
  /** Nota sotto il prezzo. */
  nota?: string;
  /** Prezzo al mese. */
  mese?: boolean;
};

export type Servizio = {
  id: "spot" | "walktour" | "sito";
  nome: string;
  /** Il beneficio, in una riga. */
  titolo: string;
  /** Cosa ottieni, per l’attività. */
  ottieni: string;
  include: string[];
  /** Le righe del listino del servizio. */
  voci: Voce[];
  /** Video di sfondo (cartella/slug in public/media). */
  video: { kind: "spot" | "walktour" | "siti"; slug: string };
  tempi: string;
  /** Titolo della sezione FAQ del servizio. */
  faqTitolo: string;
  faq: { q: string; a: string }[];
};

/** Servizi mensili (contenuti, scheda Google): niente video, solo listino. L’HUB ha la sua pagina, /hub. */
export type Mensile = {
  id: "mese-brand" | "scheda-google";
  nome: string;
  titolo: string;
  ottieni: string;
  voci: Voce[];
  /** Righe in evidenza sotto il listino. Oggi nessuna: niente sconti in vetrina (BRAND.md §2). */
  extra?: string[];
};

/** Spot: da 119 €. Il lancio a 99 € è finito il 30/11 (tolto dal sito il 17/12). */
export const SPOT_DA = 119;

/**
 * Siti (confermato da Riccardo il 13/11): si parte da 490 €, Premium da 750 € (dipende da cosa c’è dentro),
 * manutenzione da 19 €/mese.
 */
export const SITO_DA = 490;
export const SITO_PREMIUM_DA = 750;
export const SITO_MANUTENZIONE_DA = 19;

/** Regole uguali per tutti i lavori. */
export const REGOLE = [
  "Acconto del 50% alla conferma, saldo alla consegna",
  "Due giri di modifiche compresi",
];

export const NOTA_PREZZO = "Prezzi di partenza: quello preciso dipende da cosa ti serve e te lo diciamo nel preventivo. Acconto del 50% per partire, due giri di modifiche compresi.";

/** Niente tempi promessi sul sito (BRAND.md §2): la frase è una sola, uguale ovunque. */
export const TEMPI = "I tempi te li scriviamo nel preventivo, prima di partire.";

export const servizi: Servizio[] = [
  {
    id: "spot",
    nome: "Spot video promo",
    titolo: "Uno spot di 20-30 secondi sul tuo prodotto o sul tuo locale.",
    ottieni:
      "Un video verticale di 20-30 secondi, già nel formato di Instagram, TikTok e WhatsApp. Lo pubblichi tu, oppure lo usi negli annunci a pagamento.",
    include: [
      "Un video verticale di 20-30 secondi",
      "L’idea, il montaggio, le scritte e la musica li facciamo noi",
      "Partiamo dal tuo prodotto o dal tuo locale, anche dalle foto che hai già",
      "Ricevi il file pronto da pubblicare",
    ],
    voci: [
      {
        nome: "Spot 20-30 secondi",
        dettaglio: "Verticale, già nel formato dei social e di WhatsApp",
        prezzo: SPOT_DA,
      },
    ],
    video: { kind: "spot", slug: "saetta" },
    tempi: TEMPI,
    faqTitolo: "Domande sugli spot",
    faq: [
      {
        q: "Quanto costa uno spot?",
        a: `Da ${SPOT_DA} €. Lo spot dura 20-30 secondi e comprende due giri di modifiche. Il prezzo preciso dipende da cosa ti serve: lo leggi nel preventivo, prima di partire.`,
      },
      {
        q: "Va bene anche per un piccolo produttore?",
        a: "Sì. Va bene per cantine, birrifici, aziende agricole, laboratori e artigiani: basta un prodotto da mostrare.",
      },
      {
        q: "Serve girare un video?",
        a: "No. Partiamo dalle foto del prodotto o del locale che hai già. Se in zona servono riprese nuove, veniamo noi da te.",
      },
      {
        q: "Posso usarlo anche per le pubblicità a pagamento?",
        a: "Sì. Lo spot è tuo: lo usi dove vuoi, anche negli annunci a pagamento.",
      },
    ],
  },
  {
    id: "walktour",
    nome: "Video walk tour",
    titolo: "Il tuo locale o l’immobile, stanza per stanza.",
    ottieni:
      "Un video che attraversa il tuo locale, il tuo B&B o l’immobile in vendita, una stanza dopo l’altra. Chi guarda capisce gli spazi prima di venire.",
    include: [
      "Partiamo dalle foto che hai già, senza sopralluogo",
      "Il video passa da una stanza all’altra, come in una visita",
      "Una versione verticale per i social e una orizzontale per il sito",
      "Scritte con metrature e punti di forza",
    ],
    voci: [
      { nome: "Appartamento", prezzo: 190 },
      { nome: "Struttura", dettaglio: "Fino a 5 ambienti", prezzo: 300 },
      { nome: "Tour completo", prezzo: 590 },
    ],
    video: { kind: "walktour", slug: "attico" },
    tempi: TEMPI,
    faqTitolo: "Domande sui walk tour",
    faq: [
      {
        q: "Servono foto professionali?",
        a: "No. Bastano le foto dell’annuncio o quelle che hai già sul telefono.",
      },
      {
        q: "Va bene per un’agenzia immobiliare con tanti immobili?",
        a: "Sì. Si parte da 190 € per un appartamento; per strutture più grandi e tour completi il prezzo dipende dal numero di ambienti.",
      },
    ],
  },
  {
    id: "sito",
    nome: "Sito web",
    titolo: "Chi ti cerca dal telefono capisce cosa fai e ti chiama.",
    ottieni:
      "Chi ti cerca dal telefono capisce cosa fai, vede dove sei e ti chiama con un tocco. Un sito completo, oppure una pagina sola per un prodotto o un’offerta.",
    include: [
      "Lo disegniamo prima per il telefono, poi per il computer",
      "Pulsanti per WhatsApp, chiamata e mappa",
      "Testi con le parole che i clienti cercano su Google nella tua zona",
      "Premium: disegnato da zero sulla tua attività, con più pagine",
    ],
    voci: [
      { nome: "Sito Easy", dettaglio: "Disegnato per il telefono, con WhatsApp, chiamata, mappa e testi per Google", prezzo: SITO_DA },
      { nome: "Sito Premium", dettaglio: "Disegnato da zero sulla tua attività, con più pagine e animazioni dove servono", prezzo: SITO_PREMIUM_DA },
    ],
    video: { kind: "siti", slug: "nottea-desktop" },
    tempi: TEMPI,
    faqTitolo: "Domande sul sito",
    faq: [
      {
        q: "Che differenza c’è tra Easy e Premium?",
        a: `Easy (da ${SITO_DA} €) è il sito disegnato per il telefono, con WhatsApp, chiamata, mappa e testi per Google. Premium (da ${SITO_PREMIUM_DA} €) lo disegniamo da zero sulla tua attività, con più pagine e animazioni dove servono: il prezzo dipende da cosa ci mettiamo dentro.`,
      },
      {
        q: "In quanto tempo è online?",
        a: `Dipende da quante pagine servono e da quando ci mandi testi e foto. ${TEMPI}`,
      },
      {
        q: "Ci sono costi mensili?",
        a: `La manutenzione del sito parte da ${SITO_MANUTENZIONE_DA} €/mese, in base a quello che ti serve. La cifra è scritta nel preventivo, prima di partire.`,
      },
    ],
  },
];

export const mensili: Mensile[] = [
  {
    id: "mese-brand",
    nome: "Mese Brand",
    titolo: "Spot e post per i social, ogni mese.",
    ottieni: "Ogni mese ricevi uno spot e i post per i social, con il calendario di quando pubblicarli.",
    voci: [
      { nome: "Mese Brand", dettaglio: "1 spot, 8 post e il calendario di quando pubblicarli", prezzo: 390, mese: true },
      { nome: "Mese Brand Completo", dettaglio: "2 spot, 12 post, li pubblichiamo noi e a fine mese ricevi un resoconto", prezzo: 590, mese: true },
    ],
  },
  {
    id: "scheda-google",
    nome: "Scheda Google + recensioni",
    titolo: "La tua scheda Google in ordine, con le recensioni.",
    ottieni: "Teniamo aggiornata la tua scheda Google e chiediamo le recensioni ai clienti dopo il lavoro.",
    voci: [{ nome: "Scheda Google + recensioni", dettaglio: "Scheda aggiornata, richiesta delle recensioni e risposte", prezzo: 59, fino: 99, mese: true }],
  },
];

export const euro = (n: number) =>
  new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);

/** "190 €", "59-99 €". */
export const prezzoVoce = (v: Voce) => (v.fino ? `${v.prezzo}-${euro(v.fino)}` : euro(v.prezzo));

/** Il prezzo più basso di un elenco di voci. */
export const prezzoMinimo = (voci: Voce[]) => Math.min(...voci.map((v) => v.prezzo));
