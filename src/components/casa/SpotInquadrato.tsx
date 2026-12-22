"use client";

import { useRef, useState } from "react";
import { Play } from "lucide-react";
import { track } from "@/lib/analytics";

/**
 * L'inquadratura dell'apertura: è il marchio LIMITLESS in grande (due angoli aperti e il puntino).
 * Fuori la scena è in penombra, dentro è in luce. Al tocco lì dentro parte lo spot, con audio e comandi;
 * il file si scarica solo in quel momento. Alla fine torna l'immagine ferma.
 */
export function SpotInquadrato() {
  const [avviato, setAvviato] = useState(false);
  const tasto = useRef<HTMLButtonElement>(null);

  return (
    <figure className="inq">
      <div className="inq-finestra">
        {avviato ? (
          <video
            src="/media/home22/spot-ombralta.mp4"
            controls
            autoPlay
            playsInline
            tabIndex={0}
            ref={(v) => v?.focus({ preventScroll: true })}
            aria-label="Spot concept di Tenuta Ombralta: vigna, botti, vino versato nel calice e un brindisi. Solo musica e suoni, nessun parlato."
            className="absolute inset-0 size-full bg-black object-cover"
            onEnded={() => {
              setAvviato(false);
              requestAnimationFrame(() => tasto.current?.focus({ preventScroll: true }));
            }}
          />
        ) : (
          <button
            ref={tasto}
            type="button"
            className="inq-tasto"
            onClick={() => {
              setAvviato(true);
              track("video_audio_on", { posizione: "apertura", spot: "ombralta" });
            }}
          >
            <span className="inq-play">
              <Play size={22} fill="currentColor" aria-hidden />
              Guarda lo spot
            </span>
          </button>
        )}
        <span className="inq-angolo inq-angolo-a" aria-hidden />
        <span className="inq-angolo inq-angolo-b" aria-hidden />
        <span className="inq-punto" aria-hidden />
      </div>
      <figcaption>
        Concept: la cantina è inventata da noi.
        <br />
        24 secondi, con audio.
      </figcaption>
    </figure>
  );
}
