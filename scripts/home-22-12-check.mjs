// Controlli della home del 22/12: larghezze, console, video, menu, ancore, accessibilità (axe), dati strutturati.
// Uso: BASE=http://localhost:3210 OUT=cartella node scripts/home-22-12-check.mjs
import { chromium } from "playwright";
import { mkdirSync, readFileSync } from "node:fs";
const BASE = process.env.BASE ?? "http://localhost:3210", OUT = process.env.OUT ?? "docs/screenshots/home-22-12";
mkdirSync(OUT, { recursive: true });
const axe = readFileSync("node_modules/axe-core/axe.min.js", "utf8");
const b = await chromium.launch({ channel: "chrome" }).catch(() => chromium.launch());
const errori = [];
const pagina = async (w, h, opz = {}) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 700, hasTouch: w < 700, bypassCSP: true, ...opz });
  const p = await c.newPage();
  p.on("console", (m) => m.type() === "error" && errori.push(`${w} ${m.text().slice(0, 160)}`));
  p.on("pageerror", (e) => errori.push(`${w} ${e.message}`));
  p.on("response", (r) => r.status() >= 400 && errori.push(`${w} ${r.status()} ${r.url()}`));
  await p.goto(BASE + "/", { waitUntil: "load" });
  await p.waitForTimeout(1700);
  return p;
};
await Promise.all([
  ...[[320, 640], [360, 740], [768, 1024], [1024, 700], [1366, 680], [1920, 1080], [2560, 1300]].map(async ([w, h]) => {
    const p = await pagina(w, h);
    await p.screenshot({ path: `${OUT}/primo-${w}.png` });
    const r = await p.evaluate(() => {
      const piccoli = [...document.querySelectorAll(".casa a, .casa button")].filter((e) => e.offsetHeight && e.getBoundingClientRect().height < 44).map((e) => e.textContent);
      const testo = [...document.querySelectorAll(".casa p, .casa li, .casa span, .casa figcaption")].filter((e) => e.offsetHeight && parseFloat(getComputedStyle(e).fontSize) < 17).length;
      return { lato: document.documentElement.scrollWidth - innerWidth, piccoli, testoSotto17: testo };
    });
    console.log(w, JSON.stringify(r));
  }),
  ...["light", "dark"].flatMap((t) => [390, 1440].map(async (w) => {
    const p = await pagina(w, 900, { colorScheme: t });
    await p.evaluate(axe);
    const v = await p.evaluate(() => window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "best-practice"] }).then((r) => r.violations.map((x) => `${x.id}: ${x.nodes.slice(0, 3).map((n) => n.target).join(" ")}`)));
    console.log("axe", t, w, v.length ? v : "ok");
  })),
  (async () => {
    const p = await pagina(1440, 900);
    const richieste = [];
    p.on("request", (r) => r.url().endsWith(".mp4") && richieste.push(r.url()));
    console.log("mp4 prima del tocco:", richieste.length);
    await p.getByRole("button", { name: "Guarda lo spot" }).click({ timeout: 5000 });
    await p.waitForTimeout(6500);
    console.log("video:", JSON.stringify(await p.evaluate(() => { const v = document.querySelector("video"); return { t: v.currentTime, fermo: v.paused, muto: v.muted, fuoco: document.activeElement === v }; })));
    await p.screenshot({ path: `${OUT}/video-1440.png` });
    await p.evaluate(() => { const v = document.querySelector("video"); v.currentTime = v.duration - 0.2; });
    await p.waitForTimeout(1500);
    console.log("a fine video torna il tasto:", await p.getByRole("button", { name: "Guarda lo spot" }).count());
    for (const v of ["Prodotti", "Lavori", "Contatti"]) {
      await p.getByRole("navigation", { name: "Principale" }).getByRole("link", { name: v, exact: true }).click();
      await p.waitForTimeout(700);
      console.log("ancora", v, await p.evaluate(() => { const e = document.getElementById(location.hash.slice(1)); return [location.hash, Math.round(e.getBoundingClientRect().top)]; }));
    }
    const ld = await p.evaluate(() => [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => JSON.parse(s.textContent)["@graph"]?.map((g) => g["@type"])));
    console.log("dati strutturati", JSON.stringify(ld), "| h1:", await p.locator("h1").count(), "|", await p.title());
    // navigazione verso una pagina con le animazioni e ritorno
    await p.getByRole("link", { name: "Come funziona un sito" }).click();
    await p.waitForURL("**/servizi*");
    await p.waitForTimeout(1500);
    console.log("servizi: lenis", await p.evaluate(() => document.documentElement.className.includes("lenis")));
    await p.goBack();
    await p.waitForTimeout(1200);
    console.log("ritorno in home: lenis", await p.evaluate(() => document.documentElement.className.includes("lenis")));
  })(),
  (async () => {
    const p = await pagina(390, 844);
    await p.getByRole("button", { name: "Apri il menu" }).click();
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${OUT}/menu-390.png` });
    await p.getByRole("button", { name: "Chiudi il menu" }).click();
    await p.getByRole("button", { name: "Guarda lo spot" }).tap();
    await p.waitForTimeout(3000);
    await p.screenshot({ path: `${OUT}/video-390.png` });
  })(),
]);
console.log("errori console/rete:", [...new Set(errori)]);
await b.close();
