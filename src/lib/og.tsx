import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const OG_SIZE = { width: 1200, height: 630 };

const fontDir = join(process.cwd(), "src", "assets", "fonts");

const INCHIOSTRO = "#111512";
const GRAFITE = "#4b514d";
const LIME = "#e8ff3a";

async function asDataUri(publicPath: string | null | undefined) {
  if (!publicPath) return null;
  try {
    const buf = await readFile(join(process.cwd(), "public", publicPath));
    return `data:image/jpeg;base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

/**
 * Immagine di anteprima 1200x630 nello stile del sito (BRAND.md): fondo bianco, titolo in Newsreader,
 * e, se c'è, un lavoro a destra dentro l'inquadratura del logo (due angoli e il punto lime).
 */
export async function ogImage({
  title,
  kicker,
  image,
  imageWide = false,
}: {
  title: string;
  /** Nome della pagina, in basso accanto al dominio. */
  kicker: string;
  /** percorso in /public di un JPG (poster o schermata) */
  image?: string | null;
  /** true: schermata 16:10; false: fotogramma verticale 4:5 */
  imageWide?: boolean;
}) {
  const [display, sans, img] = await Promise.all([
    readFile(join(fontDir, "Newsreader-400.woff")),
    readFile(join(fontDir, "InstrumentSans-500.woff")),
    asDataUri(image),
  ]);

  const iw = imageWide ? 448 : 336;
  const ih = imageWide ? 280 : 420;
  const linea = `4px solid ${INCHIOSTRO}`;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", justifyContent: "space-between", background: "#ffffff", color: INCHIOSTRO, padding: "64px 72px" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: img ? 560 : 1000 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: "Sans", fontSize: 26, letterSpacing: 5 }}>
            <svg width="40" height="40" viewBox="0 0 28 28" fill="none">
              <path d="M3 13V3h10M25 15v10H15" stroke={INCHIOSTRO} strokeWidth="2.5" strokeLinecap="square" />
              <circle cx="21" cy="7" r="3.5" fill={LIME} stroke={INCHIOSTRO} strokeWidth="1" />
            </svg>
            <span>LIMITLESS</span>
          </div>
          <div style={{ display: "flex", fontFamily: "Display", fontSize: title.length > 34 ? 68 : 84, lineHeight: 1.06, letterSpacing: -1.5 }}>{title}</div>
          <div style={{ display: "flex", fontFamily: "Sans", fontSize: 24, color: GRAFITE }}>{`${kicker}, limitlessmedia.it`}</div>
        </div>

        {img && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: iw + 48 }}>
            <div style={{ display: "flex", position: "relative", width: iw + 32, height: ih + 32, alignItems: "center", justifyContent: "center" }}>
              <div style={{ position: "absolute", left: 0, top: 0, width: 56, height: 56, borderLeft: linea, borderTop: linea }} />
              <div style={{ position: "absolute", right: 0, bottom: 0, width: 56, height: 56, borderRight: linea, borderBottom: linea }} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img} alt="" width={iw} height={ih} style={{ width: iw, height: ih, objectFit: "cover" }} />
              <div style={{ position: "absolute", right: 34, top: 34, width: 20, height: 20, borderRadius: 999, background: LIME }} />
            </div>
          </div>
        )}
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Display", data: display, weight: 400, style: "normal" },
        { name: "Sans", data: sans, weight: 500, style: "normal" },
      ],
    },
  );
}
