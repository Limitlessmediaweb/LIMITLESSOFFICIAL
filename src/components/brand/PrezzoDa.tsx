import { euro } from "@/data/servizi";

/**
 * Prezzo di partenza: «da 119 €», nel carattere dei titoli e alla misura di una voce.
 * La cifra arriva sempre da src/data (servizi.ts, hub.ts): qui non si scrive nessun numero.
 */
export function PrezzoDa({ da, unita, nota }: { da: number; /** Es. «al mese». */ unita?: string; nota?: React.ReactNode }) {
  return (
    <div>
      <p className="font-display text-voce font-medium text-fg">
        da {euro(da)}
        {unita && ` ${unita}`}
      </p>
      {nota && <p className="mt-1 text-sm text-fg-muted">{nota}</p>}
    </div>
  );
}
