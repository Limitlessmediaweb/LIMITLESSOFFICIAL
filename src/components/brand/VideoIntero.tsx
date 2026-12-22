/**
 * Video mostrato con le sue proporzioni, senza ritagli e senza cornici finte
 * (la registrazione di un sito dal telefono, i video orizzontali di immobili).
 * Come VideoTocco: non parte da solo, ha i comandi nativi e si può fermare.
 */
export function VideoIntero({
  src,
  poster,
  descrizione,
  w,
  h,
  didascalia,
  className,
}: {
  src: string;
  poster?: string;
  /** Cosa si vede, per chi non lo vede. */
  descrizione: string;
  w: number;
  h: number;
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
        width={w}
        height={h}
        aria-label={descrizione}
        className="block h-auto w-full bg-inchiostro"
        style={{ aspectRatio: `${w} / ${h}` }}
      >
        <source src={src} type="video/mp4" />
      </video>
      {didascalia && <figcaption className="mt-3 text-sm text-fg-muted">{didascalia}</figcaption>}
    </figure>
  );
}
