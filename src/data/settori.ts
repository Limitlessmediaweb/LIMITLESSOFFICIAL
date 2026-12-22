import { HUB_DA } from "@/data/hub";
import { SITO_DA, SITO_MANUTENZIONE_DA, SPOT_DA, TEMPI } from "@/data/servizi";

/**
 * Pagine SERVIZIO + SETTORE (bozze del 16/11/2026, da approvare da Riccardo).
 * Finché `pubblica` è false la pagina ha noindex e non entra nella sitemap.
 * Regole: testo diverso per ogni pagina (niente copia-incolla con la sola città cambiata),
 * un lavoro da guardare (se è dimostrativo, `concept: true` e la pagina lo dice una volta), prezzi solo «da»,
 * mai nominare strumenti, mai tempi di consegna (si usa la frase TEMPI).
 */
export type Settore = {
  slug: string;
  pubblica: boolean;
  /** Title ≤ 60 caratteri. */
  title: string;
  /** Description ≤ 155 caratteri. */
  description: string;
  etichetta: string;
  h1: string;
  intro: string;
  /** I problemi che il cliente riconosce. */
  problemi: string[];
  /** Cosa facciamo, in 3-4 punti. */
  cosa: { t: string; d: string }[];
  caso: { titolo: string; testo: string; concept: boolean; link?: string; video?: { src: string; poster: string; alt: string }; immagine?: { src: string; alt: string } };
  prezzo: { da: number; unita?: string; nota?: string };
  zona: string;
  faq: { q: string; a: string }[];
  sezioneWa: string;
};

export const settori: Settore[] = [
  {
    slug: "gestionale-manutenzione-caldaie-pavia",
    pubblica: false,
    title: "Gestionale manutenzione caldaie | Pavia, Lodi, Piacenza",
    description:
      "Gestionale per installatori, termoidraulici e manutentori di caldaie: interventi, rapportini, scadenze e clienti dal telefono. Pavia, Lodi, Piacenza.",
    etichetta: "Gestionale · Installatori e manutentori",
    h1: "Il gestionale per chi installa e fa manutenzione di caldaie.",
    intro:
      "Scadenze dei controlli, rapportini scritti a mano, chiamate dei clienti che chiedono «quando passate?». Mettiamo tutto in un posto solo, che i tecnici aprono dal telefono.",
    problemi: [
      "Le manutenzioni annuali scadono e te ne accorgi quando chiama il cliente.",
      "I rapportini arrivano in ufficio giorni dopo, a volte illeggibili.",
      "Non sai al volo chi dei tecnici è dove, e cosa gli manca in furgone.",
      "Preparare le fatture vuol dire rimettere insieme fogli, foto e messaggi.",
    ],
    cosa: [
      { t: "Impianti e scadenze", d: "Ogni cliente con il suo impianto, lo storico degli interventi e la prossima manutenzione: l’elenco di chi richiamare è pronto ogni mese." },
      { t: "Rapportino dal telefono", d: "Il tecnico chiude l’intervento sul posto con foto, materiali e firma del cliente. In ufficio lo vedi subito." },
      { t: "Agenda della squadra", d: "Chi va dove, oggi e domani, con l’indirizzo già pronto per il navigatore." },
      { t: "Pronto per fatturare", d: "Gli interventi chiusi finiscono in un elenco «da fatturare», senza ricopiare niente." },
    ],
    caso: {
      titolo: "[DA COMPLETARE: caso vero di un’azienda di impianti, con il suo permesso a nominarla]",
      testo:
        "Un’azienda di impianti della zona usa l’HUB per ordini, lavori e squadra: dal foglio sul bancone alla schermata sul telefono di ognuno. [DA COMPLETARE: 2 numeri prima/dopo, es. ore risparmiate a settimana]",
      concept: false,
    },
    prezzo: { da: HUB_DA, unita: "/mese", nota: "pacchetti in base al numero di persone, senza costi per utente" },
    zona: "Lavoriamo di persona tra Pavia, Lodi, Piacenza e Milano: veniamo in azienda per la demo e per la partenza. Fuori zona facciamo tutto online, in tutta Italia.",
    faq: [
      { q: "Funziona anche se i tecnici non sono pratici di computer?", a: "Sì. Dal telefono vedono solo i loro interventi e chiudono il rapportino con pochi tocchi. Alla partenza lo proviamo insieme a loro." },
      { q: "Posso tenere i dati che ho già su Excel?", a: "Sì, li importiamo noi: clienti, impianti e scadenze ripartono da lì." },
      { q: "Quanto ci vuole per partire?", a: `Dipende da quante cose ti servono. ${TEMPI}` },
    ],
    sezioneWa: "Gestionale per caldaie e impianti",
  },
  {
    slug: "video-cantine-oltrepo-pavese",
    pubblica: true,
    title: "Video e spot per cantine dell'Oltrepò Pavese",
    description:
      "Spot verticali per cantine dell'Oltrepò Pavese: vendemmia, bottiglia, territorio. Pensati per Instagram, TikTok e annunci, consegnati pronti da pubblicare.",
    etichetta: "Video e spot · Cantine",
    h1: "Video e spot per le cantine dell’Oltrepò Pavese.",
    intro:
      "Chi compra il tuo vino vuole vedere da dove arriva: le vigne, le mani, la cantina. Lo mostriamo in uno spot verticale di 20-30 secondi, già nel formato di Instagram, TikTok e degli annunci.",
    problemi: [
      "Le foto delle bottiglie sono belle, ma sul telefono chi scorre non si ferma.",
      "I video girati in vendemmia restano nel telefono e nessuno li monta.",
      "Per le feste, le fiere e le cantine aperte serve qualcosa di nuovo da pubblicare.",
    ],
    cosa: [
      { t: "I primi due secondi", d: "Mostrano di chi è il vino. Chi scorre decide lì se fermarsi a guardare." },
      { t: "Le tue vigne", d: "Riprendiamo le tue vigne, la tua cantina e chi ci lavora. Niente immagini di repertorio." },
      { t: "Pronto da pubblicare", d: "Ricevi il video verticale con i sottotitoli e una versione per gli annunci. Due giri di modifiche sono compresi." },
    ],
    caso: {
      titolo: "Tenuta Ombralta, il regalo di Natale di una cantina",
      testo:
        "Uno spot di Natale: botti in penombra, grappoli e un calice di rosso, con la bottiglia come regalo nei primi secondi.",
      concept: true,
      video: { src: "/media/home/ombralta.mp4", poster: "/media/home/ombralta.jpg", alt: "Spot di una cantina: botti in penombra, grappoli e un calice di vino rosso" },
    },
    prezzo: { da: SPOT_DA },
    zona: "Giriamo in cantina in tutto l’Oltrepò Pavese, da Casteggio a Santa Maria della Versa, e nelle zone vicine di Piacenza e Lodi.",
    faq: [
      { q: "Dovete venire in cantina?", a: "Di solito sì, per riprendere vigne, cantina e persone. Se hai già foto e video buoni, partiamo da quelli." },
      { q: "Lo spot va bene anche per gli annunci?", a: "Sì. Lo ricevi nel formato verticale di Instagram, TikTok e degli annunci, con la frase finale che dice al cliente cosa fare." },
      { q: "In quanto tempo è pronto?", a: `Dipende dal periodo e dalle riprese. ${TEMPI}` },
    ],
    sezioneWa: "Video per cantine",
  },
  {
    slug: "video-tour-agenzie-immobiliari",
    pubblica: false,
    title: "Video tour per agenzie immobiliari | Pavia e Milano sud",
    description:
      "Video tour verticali degli immobili per agenzie di Pavia e Milano sud: la casa stanza per stanza, pronta per portali, Instagram e WhatsApp ai clienti.",
    etichetta: "Video tour · Agenzie immobiliari",
    h1: "Video tour degli immobili: la visita arriva prima della visita.",
    intro:
      "Chi cerca casa guarda gli annunci dal telefono, la sera. Un video tour verticale mostra come si passa da una stanza all’altra, la luce e gli spazi. Chi viene in visita la casa l’ha già vista.",
    problemi: [
      "Tante visite a vuoto, perché le foto non fanno capire gli spazi.",
      "Gli annunci si somigliano tutti e il proprietario vuole vedere impegno.",
      "Sui social non c’è niente da pubblicare tra un’acquisizione e l’altra.",
    ],
    cosa: [
      { t: "La casa stanza per stanza", d: "Un percorso continuo, come se si entrasse dalla porta: si capisce com’è fatta davvero." },
      { t: "Per portali e social", d: "Versione verticale per Instagram, TikTok e WhatsApp, e orizzontale per i portali." },
      { t: "Da mostrare al proprietario", d: "Un video curato aiuta anche ad acquisire l’incarico: è la prova di come venderete la sua casa." },
    ],
    caso: {
      titolo: "Villa Lume, dalla planimetria alla casa",
      testo:
        "Video di un immobile che passa dalla planimetria agli ambienti, con la luce del giorno e della sera. [DA COMPLETARE: sostituire con un immobile vero di un’agenzia, con il suo permesso]",
      concept: true,
    },
    prezzo: { da: 190, nota: "per un appartamento; strutture e tour completi in base agli ambienti" },
    zona: "Giriamo a Pavia, nel Pavese e a Milano sud (Rozzano, Opera, Binasco, Lacchiarella) e, su richiesta, a Lodi e Piacenza.",
    faq: [
      { q: "Quanto dura il video?", a: "Di solito da 30 a 60 secondi per i social, più una versione lunga se serve per il portale." },
      { q: "Serve la casa vuota?", a: "No, ma in ordine. Prima delle riprese ti mandiamo una lista di cose da sistemare." },
      { q: "Fate anche più immobili al mese?", a: "Sì: per le agenzie con più incarichi prepariamo un prezzo a pacchetto nel preventivo." },
    ],
    sezioneWa: "Video tour per agenzie immobiliari",
  },
  {
    slug: "siti-web-attivita-locali-pavia",
    pubblica: true,
    title: "Siti web per attività a Pavia, Lodi, Piacenza e Milano",
    description:
      "Siti per ristoranti, negozi e artigiani di Pavia, Lodi, Piacenza e Milano, online in tutta Italia. Veloci dal telefono, con WhatsApp, chiamata e mappa.",
    etichetta: "Siti web · Attività locali",
    h1: "Siti web per attività di Pavia, Lodi, Piacenza e Milano.",
    intro:
      "Chi ti cerca lo fa dal telefono e decide in pochi secondi. Il sito deve dirgli subito cosa fai, dove sei e come contattarti. Li facciamo per ristoranti, negozi, studi e artigiani.",
    problemi: [
      "Il sito è vecchio, lento o non si legge dal telefono.",
      "C’è solo la pagina Facebook, e su Google compari dopo i concorrenti.",
      "Le persone chiamano per chiedere cose che potrebbero leggere: orari, prezzi, menù.",
    ],
    cosa: [
      { t: "Disegnato per il telefono", d: "Si apre in fretta, e il pulsante per scriverti su WhatsApp o chiamarti resta a portata di pollice." },
      { t: "Testi per Google", d: "Usiamo le parole che i clienti cercano nella tua zona, in frasi che si leggono bene." },
      { t: "Scheda Google collegata", d: "Sito e scheda Google dicono le stesse cose: orari, indirizzo, servizi e recensioni." },
    ],
    caso: {
      titolo: "Meccanica Quotazero, il sito di un’officina di precisione",
      testo:
        "Scorrendo la pagina, un mandrino si smonta pezzo per pezzo e mostra cosa sa fare l’officina. L’abbiamo fatto per far vedere come si racconta un lavoro tecnico.",
      concept: true,
      link: "https://quotazero-demo.vercel.app",
      immagine: { src: "/media/home/quotazero.jpg", alt: "Il sito di Meccanica Quotazero: un mandrino in 3D su fondo scuro" },
    },
    prezzo: { da: SITO_DA, nota: `manutenzione a parte, da ${SITO_MANUTENZIONE_DA} €/mese` },
    zona: "Siamo in provincia di Pavia e lavoriamo con attività di Pavia, Lodi, Piacenza e Milano, anche di persona. Online lavoriamo in tutta Italia.",
    faq: [
      { q: "In quanto tempo è online?", a: `Dipende da quante pagine servono e da quando ci mandi testi e foto. ${TEMPI}` },
      { q: "Posso modificare io orari e prezzi?", a: "Sì, oppure lo facciamo noi con la manutenzione: scegli tu." },
      { q: "Mi aiutate anche con la scheda Google?", a: "Sì. La sistemiamo insieme al sito, con le stesse informazioni." },
    ],
    sezioneWa: "Siti per attività locali",
  },
];

export const getSettore = (slug: string) => settori.find((s) => s.slug === slug);
