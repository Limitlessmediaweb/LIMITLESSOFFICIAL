"use client";

import { useEffect, useRef, useState } from "react";
import { video } from "@/data/premium/home";
import { useLowMotion } from "@/lib/hooks";
import s from "./proiezione.module.css";

/** I video: uno schermo e un elenco di nomi. Il file si scarica solo quando la sezione è sullo schermo. */
export function Proiezione() {
  const [i, setI] = useState(0);
  const [vicino, setVicino] = useState(false);
  const [scelto, setScelto] = useState(false);
  const [fermo, setFermo] = useState(false);
  const quieto = useLowMotion();
  const box = useRef<HTMLDivElement>(null);
  const el = useRef<HTMLVideoElement>(null);
  const v = video[i];
  const largo = "largo" in v && v.largo;
  const parte = vicino && (scelto || !quieto);

  useEffect(() => {
    const oss = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setVicino(true);
        const vid = el.current;
        if (!vid) return;
        if (!e.isIntersecting) vid.pause();
        else if (!vid.dataset.fermo) void vid.play().catch(() => {});
      },
      { threshold: 0.35 },
    );
    if (box.current) oss.observe(box.current);
    return () => oss.disconnect();
  }, []);

  const alterna = () => {
    const vid = el.current;
    if (!vid) return setScelto(true);
    if (vid.paused) {
      delete vid.dataset.fermo;
      void vid.play();
      setFermo(false);
    } else {
      vid.dataset.fermo = "si";
      vid.pause();
      setFermo(true);
    }
  };

  return (
    <div className={`wrap ${s.sala}`}>
      <div className={s.testo}>
        <h2 id="video-t">Quello che fai, in&nbsp;movimento.</h2>
        <p className={s.attacco}>Spot per i social, video in computer grafica, camminate dentro gli spazi. Anche partendo dalle foto che hai già.</p>
        <ul className={s.elenco}>
          {video.map((x, k) => (
            <li key={x.nome}>
              <button
                type="button"
                aria-pressed={k === i}
                onClick={() => {
                  setI(k);
                  setScelto(true);
                  setFermo(false);
                }}
              >
                <span className={s.nome}>{x.nome}</span>
                <span className={s.cosa}>{x.cosa}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className={s.nota}>Prodotti e luoghi inventati, video fatti da noi.</p>
      </div>
      <div ref={box} className={s.schermo} data-largo={largo}>
        <div className={s.telo} key={v.src}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={v.poster} alt={parte ? "" : v.alt} loading="lazy" decoding="async" />
          {parte && <video ref={el} src={v.src} poster={v.poster} autoPlay muted loop playsInline preload="auto" aria-label={v.alt} />}
          <button type="button" className={s.pausa} onClick={alterna}>
            {!parte || fermo ? "Guarda" : "Ferma"}
            <span className="sr-only"> il video: {v.nome}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
