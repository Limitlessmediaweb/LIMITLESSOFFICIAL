import { Gloock, Krona_One, Marcellus, Playball, Racing_Sans_One } from "next/font/google";
import type { Settore } from "@/data/premium/settori";

/** Un carattere per ogni tipo di insegna. Solo quello dell'esempio iniziale si scarica subito; gli altri quando servono. */
const gloock = Gloock({ subsets: ["latin"], weight: "400", display: "swap", preload: false });
const marcellus = Marcellus({ subsets: ["latin"], weight: "400", display: "swap", preload: false });
const playball = Playball({ subsets: ["latin"], weight: "400", display: "swap", preload: false });
const racing = Racing_Sans_One({ subsets: ["latin"], weight: "400", display: "swap", preload: false });
const krona = Krona_One({ subsets: ["latin"], weight: "400", display: "swap", preload: false });

/** `stretta`: quanto può crescere una riga di quel carattere, in cqw divisi per il numero di lettere. */
export const insegne: Record<Settore, { famiglia: string; peso: number; spaziatura: number; scala: number; stretta: number }> = {
  ristorante: { famiglia: gloock.style.fontFamily, peso: 400, spaziatura: 0.01, scala: 1, stretta: 176 },
  bnb: { famiglia: marcellus.style.fontFamily, peso: 400, spaziatura: 0.06, scala: 0.92, stretta: 158 },
  cantina: { famiglia: playball.style.fontFamily, peso: 400, spaziatura: 0.01, scala: 1.16, stretta: 190 },
  officina: { famiglia: racing.style.fontFamily, peso: 400, spaziatura: 0.03, scala: 1.02, stretta: 168 },
  negozio: { famiglia: krona.style.fontFamily, peso: 400, spaziatura: -0.01, scala: 0.86, stretta: 116 },
};
