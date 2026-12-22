// Schermate a 1440 e 390 di un elenco di pagine, più gli errori della console.
// Uso: node scripts/brand-shots.mjs <base> <cartella> <prefisso> [percorsi separati da virgola]
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const [BASE, OUT, PREFIX = "", LISTA] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

const PAGES = (LISTA ?? "/,/servizi,/lavori,/lavori/nottea,/hub,/analisi-gratuita,/contatti,/settori/siti-web-attivita-locali-pavia,/settori/video-cantine-oltrepo-pavese,/impianti,/privacy,/pagina-che-non-esiste")
  .split(",")
  .map((p) => [p === "/" ? "home" : p.replace(/^\//, "").replace(/\//g, "_"), p]);
const DEVICES = [
  ["1440", { width: 1440, height: 900 }, false],
  ["390", { width: 390, height: 844 }, true],
];

const browser = await chromium.launch();
let errori = 0;
for (const [dname, viewport, mobile] of DEVICES) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile, reducedMotion: "reduce" });
  await ctx.addInitScript(() => sessionStorage.setItem("ls-intro", "1"));
  const page = await ctx.newPage();
  let corrente = "";
  page.on("console", (m) => {
    if (m.type() === "error") {
      errori++;
      console.log(`  [console ${corrente} ${dname}] ${m.text().slice(0, 200)}`);
    }
  });
  page.on("pageerror", (e) => {
    errori++;
    console.log(`  [errore ${corrente} ${dname}] ${String(e).slice(0, 200)}`);
  });
  for (const [name, path] of PAGES) {
    corrente = path;
    const res = await page.goto(BASE + path, { waitUntil: "networkidle", timeout: 60000 }).catch((e) => ({ status: () => `ERR ${e.message.slice(0, 60)}` }));
    await page.waitForTimeout(700);
    await page.screenshot({ path: join(OUT, `${PREFIX}${name}-${dname}-primo.png`) });
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.8) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 100));
      }
      window.scrollTo(0, 0);
    });
    // le immagini fuori schermo si caricano solo scorrendo: qui le aspettiamo tutte, così lo scatto è completo
    await page.evaluate(() =>
      Promise.all(
        [...document.images].map((i) => {
          i.loading = "eager";
          return i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; });
        }),
      ),
    );
    await page.waitForTimeout(500);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    await page.screenshot({ path: join(OUT, `${PREFIX}${name}-${dname}.png`), fullPage: true });
    console.log(`${res?.status()} ${path} ${dname}${overflow > 0 ? ` · SCORRIMENTO ORIZZONTALE ${overflow}px` : ""}`);
  }
  await ctx.close();
}
await browser.close();
console.log(`errori console: ${errori}`);
