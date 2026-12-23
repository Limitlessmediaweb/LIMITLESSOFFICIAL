"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Video che non pesa finché non lo tocchi: prima c'è solo l'immagine (caricata quando arriva sullo schermo),
 * al tocco diventa un video con i comandi del telefono. Non parte mai da solo.
 */
export function VideoPigro({
  src,
  poster,
  descrizione,
  rapporto,
  intero = false,
}: {
  src: string;
  poster?: string;
  descrizione: string;
  /** aspect-ratio CSS, es. "4 / 5". */
  rapporto: string;
  /** true: il video si vede tutto, senza ritaglio. */
  intero?: boolean;
}) {
  const [acceso, setAcceso] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  // il pulsante sparisce: il fuoco passa al video, così tastiera e lettore di schermo restano lì
  useEffect(() => {
    if (acceso) video.current?.focus();
  }, [acceso]);
  const adatta = intero ? "object-contain" : "object-cover";

  if (acceso) {
    return (
      <video
        ref={video}
        controls
        autoPlay
        playsInline
        poster={poster}
        aria-label={descrizione}
        className={`block w-full bg-inchiostro ${adatta}`}
        style={{ aspectRatio: rapporto }}
      >
        <source src={src} type="video/mp4" />
      </video>
    );
  }

  return (
    <button type="button" onClick={() => setAcceso(true)} className="group relative block w-full bg-inchiostro text-left" style={{ aspectRatio: rapporto }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {poster && <img src={poster} alt="" loading="lazy" decoding="async" className={`absolute inset-0 size-full ${adatta}`} />}
      <span className="absolute bottom-4 left-4 grid size-14 place-items-center rounded-[2px] bg-bianco text-inchiostro transition-colors duration-150 group-hover:bg-nebbia">
        <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden>
          <path d="M6 3.5v13l10.5-6.5z" fill="currentColor" />
        </svg>
      </span>
      <span className="sr-only">Guarda il video. {descrizione}</span>
    </button>
  );
}
