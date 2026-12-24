"use client";

import { useEffect, useRef, useState } from "react";
import { sitiDaAprire, sitiProva } from "@/data/premium/siti";
import { settori } from "@/data/premium/settori";
import { useAttivita } from "@/lib/attivita";
import { insegne } from "@/lib/fontInsegne";
import s from "./primaDopo.module.css";

const F = "/media/premium";

/** Prima/dopo: lo stesso nome, un sito come tanti e uno fatto da noi. Si trascina il confine. */
export function PrimaDopo() {
  const { nome: scritto, settore, personale } = useAttivita();
  const nome = scritto.trim();
  const d = sitiProva[settore];
  const box = useRef<HTMLDivElement>(null);
  const [x, setX] = useState(70);
  const [toccato, setToccato] = useState(false);
  const preso = useRef(false);

  // la prima volta che entra nello schermo il confine si sposta da solo, una volta: fa capire che si muove
  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const oss = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.dataset.invito = "si";
        oss.disconnect();
      },
      { threshold: 0.45 },
    );
    oss.observe(el);
    return () => oss.disconnect();
  }, []);

  const sposta = (clientX: number) => {
    const r = box.current!.getBoundingClientRect();
    setX(Math.min(97, Math.max(3, ((clientX - r.left) / r.width) * 100)));
    setToccato(true);
  };

  return (
    <div className="wrap">
      <h2 id="sito-t" className={s.titolo}>
        {personale ? <>Ecco {nome}, come&nbsp;la vedrebbe chi ti&nbsp;cerca.</> : <>Lo stesso nome, due modi di farsi&nbsp;trovare.</>}
      </h2>
      <p className={s.attacco}>
        A destra un sito come se ne vedono ancora tanti, a sinistra come lo faremmo noi. Trascina il confine.
      </p>

      <div className={s.targhe} aria-hidden>
        <span>Dopo</span>
        <span>Prima</span>
      </div>
      <div
        ref={box}
        className={s.confronto}
        data-toccato={toccato}
        style={{ "--x": `${x}%` } as React.CSSProperties}
        onPointerDown={(e) => {
          if (e.button) return;
          preso.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          if (e.pointerType === "mouse") sposta(e.clientX);
        }}
        onPointerMove={(e) => preso.current && sposta(e.clientX)}
        onPointerUp={() => (preso.current = false)}
        onPointerCancel={() => (preso.current = false)}
      >
        <div className={s.dopo} aria-hidden>
          <SitoNuovo key={settore} nome={nome} />
        </div>
        <div className={s.prima} aria-hidden>
          <SitoVecchio nome={nome} />
        </div>
        <div className={s.confine} aria-hidden>
          <span className={s.maniglia}>
            <svg viewBox="0 0 28 16" width="28" height="16">
              <path d="M8 2 2 8l6 6M20 2l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </div>
        <input
          type="range"
          min={3}
          max={97}
          value={Math.round(x)}
          onChange={(e) => {
            setX(Number(e.target.value));
            setToccato(true);
          }}
          className={s.cursore}
          aria-label={`Confronto tra un sito vecchio e uno nuovo per ${nome}. Le frecce spostano il confine.`}
        />
      </div>
      <p className={s.nota}>Esempio dimostrativo per il settore «{settori[settore].etichetta}». Entrambi i siti li abbiamo costruiti noi, testi e foto sono d&rsquo;esempio.</p>

      <dl className={s.cambia}>
        {d.cambia.map((c) => (
          <div key={c.t}>
            <dt>{c.t}</dt>
            <dd>{c.d}</dd>
          </div>
        ))}
      </dl>

      <div className={s.aperti}>
        <h3>Vuoi girarne uno intero? Questi sono online.</h3>
        <p>Le attività le abbiamo inventate noi, i siti funzionano davvero. Aprine uno dal telefono.</p>
        <ul>
          {sitiDaAprire.map((q) => (
            <li key={q.nome}>
              <a href={q.href} target="_blank" rel="noopener">
                <span className={s.quadro}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={q.img} alt="" loading="lazy" decoding="async" width={1440} height={900} />
                </span>
                <span className={s.nomeSito}>{q.nome}</span>
                <span className={s.cosaSito}>
                  Sito per {q.cosa}
                  <span className="sr-only"> (si apre in una nuova scheda)</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function SitoNuovo({ nome }: { nome: string }) {
  const { settore } = useAttivita();
  const d = sitiProva[settore];
  const c = insegne[settore];
  // il nome in grande si adatta alla sua lunghezza
  const stile = { "--insegna": c.famiglia, "--n": Math.max(7, nome.length) } as React.CSSProperties;
  const foto = (l: string, cls: string) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`${F}/${settore}-${l}.avif`} alt="" className={cls} loading="lazy" decoding="async" draggable={false} />
  );
  return (
    <div className={`${s.sito} ${s[d.forma]} ${s[settore]}`} style={stile}>
      {d.forma === "piena" ? (
        <picture>
          <source media="(max-width: 767px)" srcSet={`${F}/${settore}-at.avif`} />
          {foto("a", s.fotoA)}
        </picture>
      ) : (
        foto("a", s.fotoA)
      )}
      {(d.forma === "nera" || d.forma === "muro") && <span className={s.gigante}>{nome}</span>}
      {d.forma === "muro" && foto("a", s.fotoSopra)}
      <div className={s.testata}>
        <span className={s.logo}>{nome}</span>
        <span className={s.voci}>
          {d.menu.map((m) => (
            <span key={m}>{m}</span>
          ))}
        </span>
      </div>
      <div className={s.centro}>
        <span className={s.frase}>{d.titolo}</span>
        <span className={s.sotto}>{d.sotto}</span>
        <span className={s.azione}>{d.azione}</span>
      </div>
      <div className={s.piatti}>
        {d.voci.map((v, i) => (
          <span key={v.t} className={s.piatto}>
            {foto(i ? "c" : "b", s.fotoP)}
            <span>
              <b>{v.t}</b>
              <i>{v.d}</i>
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

function SitoVecchio({ nome }: { nome: string }) {
  const { settore } = useAttivita();
  const v = sitiProva[settore].vecchio;
  return (
    <div className={s.vecchio}>
      <div className={s.vTesta}>
        <b>{nome}</b>
        <i>Benvenuti nel nostro sito!!!</i>
      </div>
      <div className={s.vCorpo}>
        <div className={s.vMenu}>
          {v.menu.map((m) => (
            <span key={m}>{m}</span>
          ))}
        </div>
        <div className={s.vTesto}>
          <b>Benvenuti da {nome}</b>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${F}/${settore}-${settore === "officina" || settore === "negozio" ? "b" : "a"}.avif`} alt="" loading="lazy" decoding="async" draggable={false} />
          <p>{v.testo}</p>
          <p>
            Per informazioni <u>clicca qui</u>. <em>Sito in fase di aggiornamento.</em>
          </p>
        </div>
      </div>
      <div className={s.vPiede}>Ultimo aggiornamento: 14/03/2011. Sito ottimizzato per una risoluzione di 1024x768</div>
    </div>
  );
}
