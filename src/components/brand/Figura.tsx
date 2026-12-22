import { cn } from "@/lib/cn";

/** 16/10 e 4/5 sono i formati delle file di lavori; 9/16 serve solo ai video verticali mostrati interi, da soli. */
const RAPPORTO = { "16/10": "16 / 10", "4/5": "4 / 5", "9/16": "9 / 16" } as const;

/**
 * Immagine di un lavoro: intera, senza cornici finte, in uno dei due formati fissi.
 * `inquadrata` aggiunge i due angoli del logo e il punto lime: una sola per pagina.
 */
export function Figura({
  src,
  alt,
  w,
  h,
  formato = "16/10",
  didascalia,
  inquadrata = false,
  subito = false,
  sizes,
  srcSet,
  posizione,
  className,
}: {
  src: string;
  alt: string;
  w: number;
  h: number;
  formato?: keyof typeof RAPPORTO;
  didascalia?: React.ReactNode;
  inquadrata?: boolean;
  /** Immagine del primo schermo: caricata subito. */
  subito?: boolean;
  sizes?: string;
  srcSet?: string;
  /** object-position, se il soggetto non è al centro. */
  posizione?: string;
  className?: string;
}) {
  return (
    <figure className={className}>
      <div className={cn(inquadrata && "inquadratura")}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          srcSet={srcSet}
          sizes={sizes}
          alt={alt}
          width={w}
          height={h}
          loading={subito ? "eager" : "lazy"}
          fetchPriority={subito ? "high" : undefined}
          decoding="async"
          className="block w-full bg-nebbia object-cover"
          style={{ aspectRatio: RAPPORTO[formato], objectPosition: posizione }}
        />
        {inquadrata && <span className="punto" aria-hidden />}
      </div>
      {didascalia && <figcaption className="mt-3 text-sm text-fg-muted">{didascalia}</figcaption>}
    </figure>
  );
}

/** Video di un lavoro: non parte da solo, ha i comandi del telefono e si può fermare. */
export function VideoTocco({
  src,
  poster,
  descrizione,
  formato = "4/5",
  didascalia,
  className,
}: {
  src: string;
  poster: string;
  /** Cosa si vede, per chi non lo vede. */
  descrizione: string;
  formato?: keyof typeof RAPPORTO;
  didascalia?: React.ReactNode;
  className?: string;
}) {
  return (
    <figure className={className}>
      <video
        controls
        playsInline
        preload="none"
        poster={poster}
        aria-label={descrizione}
        className="block w-full bg-inchiostro object-cover"
        style={{ aspectRatio: RAPPORTO[formato] }}
      >
        <source src={src} type="video/mp4" />
      </video>
      {didascalia && <figcaption className="mt-3 text-sm text-fg-muted">{didascalia}</figcaption>}
    </figure>
  );
}
