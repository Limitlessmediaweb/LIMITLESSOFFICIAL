/**
 * Testi della pagina /analisi-gratuita (16/12).
 * La richiesta parte dal titolare: il modulo prepara solo un messaggio WhatsApp sul suo telefono,
 * non salva e non invia dati al sito.
 */
export const cosaGuardiamo = [
  { t: "Ti trovano?", d: "Cosa esce quando qualcuno cerca su Google il tuo nome o quello che fai, nella tua zona." },
  { t: "Il sito regge?", d: "Lo apriamo dal telefono come farebbe un cliente: velocità, testi vecchi, pulsanti che non portano da nessuna parte." },
  { t: "I social parlano di te?", d: "In dieci secondi si capisce cosa fai, dove sei e perché scegliere te?" },
  { t: "È facile contattarti?", d: "Contiamo i passaggi per prenotare, chiamare o chiederti un prezzo. Ogni passaggio in più è un’occasione per lasciar perdere." },
  { t: "Cosa fai a mano?", d: "Appuntamenti, preventivi, promemoria: le cose che ti rubano tempo e che si possono semplificare." },
];

export const passiAnalisi = [
  { t: "Ci scrivi", d: "Compili le quattro righe qui sopra. Si apre WhatsApp con il messaggio già scritto e lo mandi tu." },
  { t: "Ci mettiamo nei panni di un cliente", d: "Proviamo il tuo sito e i tuoi profili dal telefono e ricontrolliamo ogni punto prima di scriverlo." },
  { t: "Ricevi una pagina chiara", d: "Dentro ci sono i problemi trovati, quanto pesano e da dove partire. Leggila con calma e decidi tu." },
];

export const domandeAnalisi = [
  { q: "È davvero gratuita?", a: "Sì. Non ti chiediamo carte e non c’è nessun impegno. Se poi vuoi una mano a sistemare le cose, ti facciamo un preventivo, gratuito anche quello." },
  { q: "Perché la fate gratis?", a: "Perché è il modo più onesto di conoscerci: prima vedi come ragioniamo, poi decidi se lavorare con noi." },
  { q: "Quanto ci vuole?", a: "Ne facciamo poche alla volta, perché le controlliamo una per una. Quando ci scrivi ti diciamo subito per quando è pronta." },
  { q: "E se non ho un sito?", a: "Va benissimo. Guardiamo Google, i social e come ti contattano i clienti, e ti diciamo se un sito ti serve davvero." },
  { q: "Cosa fate con i miei dati?", a: "Li usiamo per preparare l’analisi e risponderti. Non finisci in nessuna lista di messaggi pubblicitari." },
];

export const obiettivi = ["Più clienti", "Più prenotazioni", "Un sito fatto meglio", "Video e social", "Meno lavoro a mano"];

export function messaggioAnalisi(d: { nome: string; attivita: string; link: string; obiettivo: string }) {
  return [
    "Ciao! Vorrei l’analisi gratuita della mia attività.",
    "",
    `Mi chiamo: ${d.nome.trim()}`,
    `Attività e comune: ${d.attivita.trim()}`,
    `Sito o social: ${d.link.trim() || "non ce l’ho ancora"}`,
    ...(d.obiettivo ? [`Vorrei: ${d.obiettivo.toLowerCase()}`] : []),
  ].join("\n");
}
