import type { MediaSource } from "@/lib/media";
import type { Faq } from "@/data/faq";
import { waLink } from "@/data/azienda";

/**
 * Pagina /impianti: il planning degli interventi per termoidraulici e caldaisti.
 * Si manda su WhatsApp a chi risponde «mandami info». Video e schermate: solo dati di prova
 * (azienda «Termoidraulica Esempio», nomi, clienti, indirizzi e numeri inventati).
 */
export const MESSAGGIO_IMPIANTI = "Ciao, ho visto il planning per impianti e vorrei saperne di più";
export const waImpianti = waLink(MESSAGGIO_IMPIANTI);

/** Demo registrata dal planning (39 s, 9:16, muta). Script: scripts/media/planning-impianti/. */
export const impiantiDemo: MediaSource = {
  mp4: "/media/impianti/planning-demo.mp4",
  mp4Mobile: null,
  poster: "/media/impianti/planning-demo.jpg",
  posterAvif: "/media/impianti/planning-demo.avif",
  bytes: 986185,
  width: 720,
  height: 1280,
  vertical: true,
};

/** Apertura della pagina /impianti. */
export const impiantiApertura = {
  attacco:
    "Per termoidraulici e caldaisti che oggi tengono gli interventi tra WhatsApp, Excel e telefonate. L’ufficio inserisce l’intervento, il tecnico lo vede sul telefono e tu sai a che punto è la giornata.",
  demo: {
    descrizione:
      "Demo di 39 secondi con dati di prova: il planning del giorno in ufficio, l’ufficio sposta un intervento e sul telefono del tecnico arriva il nuovo orario con il tasto Letto; il tecnico segnala un ritardo di 30 minuti, poi chiude l’intervento e in ufficio arriva l’avviso; infine il monitor dell’ufficio con la giornata della squadra.",
    didascalia: "Demo del planning, 39 secondi, con dati di prova. Parte quando la tocchi.",
  },
};

/** Didascalia unica di tutte le schermate (BRAND.md 3.6). */
export const DIDASCALIA_DEMO_IMPIANTI = "Schermata della demo, con dati di prova.";

/** I tre passi sono una sequenza vera: sulla pagina hanno il numero. */
export const impiantiPassi = [
  {
    titolo: "L’ufficio inserisce",
    testo: "Cliente, indirizzo, caldaia e orario: l’intervento va nella colonna del tecnico. Se cambia qualcosa, lo sposti da lì.",
    schermate: [
      {
        src: "/media/impianti/ufficio-giorno.webp",
        w: 1600,
        h: 1000,
        alt: "Il planning del giorno in ufficio: una colonna per ogni tecnico con orari, clienti, caldaie e indirizzi (dati di prova)",
      },
    ],
    telefono: false,
  },
  {
    titolo: "Il tecnico riceve",
    testo: "Sul telefono vede il suo programma. Se cambi un orario gli arrivano il vecchio e il nuovo, e lui tocca Letto. Per un imprevisto segnala il ritardo con due tocchi.",
    schermate: [
      {
        src: "/media/impianti/telefono-letto.webp",
        w: 600,
        h: 1298,
        alt: "Sul telefono del tecnico: orario cambiato dalle 14:00 alle 14:30, con il tasto Letto (dati di prova)",
      },
      {
        src: "/media/impianti/telefono-ritardo.webp",
        w: 600,
        h: 1298,
        alt: "Sul telefono del tecnico: Imprevisto, Ritardo con la scelta 15, 30, 45 o 60 minuti (dati di prova)",
      },
    ],
    telefono: true,
  },
  {
    titolo: "L’ufficio vede la giornata",
    testo: "Chi ha letto, chi è in ritardo, chi ha chiuso. Sul monitor dell’ufficio c’è la giornata di tutta la squadra.",
    schermate: [
      {
        src: "/media/impianti/monitor.webp",
        w: 1600,
        h: 900,
        alt: "Il monitor dell'ufficio: la giornata di cinque tecnici e l'avviso grande «Luca B. ha chiuso» (dati di prova)",
      },
    ],
    telefono: false,
  },
] as const;

export const impiantiRisultati = [
  {
    titolo: "Meno telefonate",
    testo: "I cambi arrivano sul telefono del tecnico. Per sapere se li ha visti guardi il tasto Letto, senza chiamarlo.",
  },
  {
    titolo: "Tecnici aggiornati",
    testo: "Sul telefono c’è il programma giusto, anche se lo cambi cinque minuti prima che partano.",
  },
  {
    titolo: "Clienti avvisati",
    testo: "Se un tecnico è in ritardo l’ufficio lo vede e avvisa il cliente prima che chiami lui.",
  },
] as const;

export const impiantiScadenzario = {
  titolo: "Lo scadenzario delle caldaie, su richiesta",
  testo: "Se ti serve lo aggiungiamo: un elenco delle manutenzioni in scadenza, con il promemoria al cliente quando si avvicina il controllo.",
};

export const impiantiSuMisura = [
  "Riparazioni e manutenzioni con colori diversi",
  "Le tue fasce orarie e le tue sigle",
  "I fogli da stampare, se in ufficio servono ancora",
  "Il resoconto degli incassi del giorno",
] as const;

/** La prova: 30 giorni. Nessuna cifra e mai «gratuita»: il prezzo sta nel preventivo. */
export const impiantiProva =
  "Prepariamo il planning sulla tua azienda e lo usi per 30 giorni con i tuoi tecnici. Poi decidi tu. Il prezzo lo sai prima di partire: è scritto nel preventivo.";

export const impiantiDomande: Faq[] = [
  {
    q: "Devo cambiare il programma che uso?",
    a: "No. Il planning organizza gli interventi della giornata: fatture e contabilità restano dove sono adesso. Se lavori con Excel, partiamo dai tuoi file.",
  },
  {
    q: "I tecnici devono imparare qualcosa?",
    a: "Poco. Aprono il loro link sul telefono e vedono il programma, con tre tasti grandi: Letto, Fatto, Imprevisto. Non hanno password da ricordare.",
  },
  {
    q: "Funziona da telefono?",
    a: "Sì. I tecnici lo usano dal telefono, l’ufficio dal computer o dal telefono. Si installa come un’app, senza passare dagli store.",
  },
  {
    q: "I dati dove sono?",
    a: "Su server in Europa. Ogni azienda vede solo i suoi dati, e i dati restano tuoi.",
  },
  {
    q: "Quanto ci vuole per partire?",
    a: "Dipende da quanti tecnici hai e da come lavori oggi. Scrivici su WhatsApp: te lo diciamo dopo una breve chiamata, poi parte la prova di 30 giorni.",
  },
];
