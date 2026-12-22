import { cn } from "@/lib/cn";

type Schermata = { src: string; alt: string; w: number; h: number };

/**
 * Schermate verticali di telefono: intere, affiancate, ognuna in un contenitore stretto su fondo Nebbia.
 * Nessuna cornice finta. Una didascalia sola per tutte.
 */
export function FiguraTelefoni({
  schermate,
  didascalia,
  className,
}: {
  schermate: readonly Schermata[];
  didascalia?: React.ReactNode;
  className?: string;
}) {
  return (
    <figure className={className}>
      <div className={cn("grid max-w-[34rem] gap-4 sm:gap-6", schermate.length > 1 ? "grid-cols-2" : "max-w-[16rem]")}>
        {schermate.map((s) => (
          <div key={s.src} className="bg-nebbia p-2 sm:p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.src} alt={s.alt} width={s.w} height={s.h} loading="lazy" decoding="async" className="block h-auto w-full object-contain" />
          </div>
        ))}
      </div>
      {didascalia && <figcaption className="mt-3 text-sm text-fg-muted">{didascalia}</figcaption>}
    </figure>
  );
}
