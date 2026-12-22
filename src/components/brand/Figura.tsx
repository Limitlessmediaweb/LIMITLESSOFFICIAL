import { existsSync } from "node:fs";
import { join } from "node:path";
import { cn } from "@/lib/cn";
import { VideoPigro } from "./VideoPigro";

/** Se accanto a un JPG c'è la sua versione AVIF (più leggera), usa quella. Si decide una volta, alla build. */
export function leggera(src: string) {
  if (!src.endsWith(".jpg")) return src;
  const avif = src.replace(/\.jpg$/, ".avif");
  return existsSync(join(process.cwd(), "public", avif)) ? avif : src;
}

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
          src={leggera(src)}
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

/** Video di un lavoro: non parte da solo. Finché non lo tocchi è un'immagine; poi ha i comandi del telefono. */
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
      <VideoPigro src={src} poster={leggera(poster)} descrizione={descrizione} rapporto={RAPPORTO[formato]} />
      {didascalia && <figcaption className="mt-3 text-sm text-fg-muted">{didascalia}</figcaption>}
    </figure>
  );
}
