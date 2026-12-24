/**
 * I cinque tipi di attività della home. Ogni sezione della pagina (insegna, sito, agenda) si veste su questi.
 * I nomi sono inventati da noi: servono finché chi visita non scrive il suo.
 */
export const SETTORI = ["ristorante", "bnb", "cantina", "officina", "negozio"] as const;
export type Settore = (typeof SETTORI)[number];

export type DatiSettore = {
  /** Come lo si sceglie nella pagina. */
  etichetta: string;
  /** Nome inventato, mostrato come esempio. */
  esempio: string;
};

export const settori: Record<Settore, DatiSettore> = {
  ristorante: { etichetta: "Ristorante", esempio: "Osteria Mezzaluce" },
  bnb: { etichetta: "B&B", esempio: "Casa Oltremura" },
  cantina: { etichetta: "Cantina", esempio: "Cantina Vespranera" },
  officina: { etichetta: "Officina", esempio: "Officina Rettifilo" },
  negozio: { etichetta: "Negozio", esempio: "Bottega Capolino" },
};

/** Lunghezza massima del nome: oltre, su un'insegna non ci sta. */
export const NOME_MAX = 28;
