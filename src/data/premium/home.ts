/** Testi della home «Ora blu» (24/12). Parla al titolare, niente prezzi, niente tempi promessi, niente strumenti nominati. */

/** Video nostri, su prodotti e luoghi inventati. `src` è la versione leggera. */
export const video = [
  { nome: "Un calice di rosso", cosa: "Spot per una cantina", src: "/media/home/ombralta.mp4", poster: "/media/home22/f-calice.avif", alt: "Spot di una cantina: foglie di vite, una mano sulla botte, il vino versato in un calice" },
  { nome: "Un casco", cosa: "Spot per un accessorio moto", src: "/media/spot/casco-m.mp4", poster: "/media/spot/casco.avif", alt: "Spot di un casco da moto nero e rosso che ruota nel fumo" },
  { nome: "Una villa", cosa: "Computer grafica 3D, dalla pianta alla casa", src: "/media/spot/villa-lume-m.mp4", poster: "/media/spot/villa-lume.avif", alt: "Una villa costruita in computer grafica: dalla planimetria alla casa finita, dal giorno alla notte" },
  { nome: "Una camera d’hotel", cosa: "Walk tour: entri e ti guardi intorno", src: "/media/walktour/camera-hotel-m.mp4", poster: "/media/walktour/camera-hotel.avif", alt: "Video che entra in una camera d'hotel con vista sul lago", largo: true },
  { nome: "Uno scarico", cosa: "Spot per un’officina", src: "/media/home/scarico-titanio.mp4", poster: "/media/home/scarico-titanio.jpg", alt: "Spot di uno scarico da moto in titanio e carbonio, ripreso da vicino" },
  { nome: "Un orologio", cosa: "Spot per un prodotto", src: "/media/spot/meridia-m.mp4", poster: "/media/spot/meridia.avif", alt: "Spot di un orologio con quadrante verde e cassa dorata" },
] as const;

/** Quattro passi veri, in ordine. */
export const passi = [
  { t: "Ci scrivi", d: "Bastano il nome dell’attività e il comune. Se hai un sito o un profilo social, mandaci anche quello." },
  { t: "Ricevi l’analisi", d: "Ti cerchiamo come farebbe un cliente e ti scriviamo cosa abbiamo trovato: cosa funziona, cosa lo fa andare via, da dove partire. È gratuita e resta tua." },
  { t: "Decidi con il prezzo davanti", d: "Se vuoi andare avanti ricevi un preventivo scritto, con cosa è compreso e quando è pronto. Confermi con metà dell’importo." },
  { t: "Lo costruiamo insieme", d: "Vedi il lavoro mentre nasce e lo correggi con noi: due giri di modifiche sono compresi. Il saldo è alla consegna." },
] as const;

export const domande = [
  { q: "L’analisi è gratuita davvero?", a: "Sì. Ti diciamo cosa vede un cliente quando ti cerca e cosa sistemeremmo. Se poi non lavoriamo insieme, l’analisi resta tua." },
  { q: "Non ho foto belle. È un problema?", a: "No. Partiamo da quelle che hai, anche fatte col telefono. Se siamo in zona possiamo venire a farle. Ti diciamo noi cosa serve." },
  { q: "Ho già un sito. Va rifatto da capo?", a: "Dipende da com’è messo. A volte bastano poche correzioni, e in quel caso te lo diciamo." },
  { q: "Devo saper usare il computer?", a: "No. Per il gestionale bastano tre tasti sul telefono. Per il sito puoi mandarci un messaggio e pensiamo noi alle modifiche." },
  { q: "Gli esempi in questa pagina sono clienti vostri?", a: "No, sono attività inventate da noi per farti vedere come lavoriamo. I lavori dei clienti li mostriamo solo con il loro permesso." },
  { q: "Quanto costa?", a: "Dipende da cosa ti serve. Il prezzo lo leggi nel preventivo prima di decidere, e nella pagina dei servizi trovi da quanto si parte." },
  { q: "Lavorate solo in zona?", a: "Veniamo di persona tra Pavia, Lodi, Piacenza e Milano. Con il resto d’Italia lavoriamo online, per telefono e su WhatsApp." },
] as const;
