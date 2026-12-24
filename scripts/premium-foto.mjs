// Schermate della home: BASE=http://localhost:3510 node scripts/premium-foto.mjs <cartella> [1440|390|...] [selettori o "pagina" o "primo"] [?query]
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
const BASE = process.env.BASE ?? "http://localhost:3510";
const [dir = ".cache/foto", larg = "1440", cosa = "primo", query = ""] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
const w = Number(larg), mobile = w < 768;
const b = await chromium.launch({ args: ["--use-angle=d3d11", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: w, height: mobile ? 844 : 900 }, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile });
const errori = [];
p.on("console", (m) => ["error", "warning"].includes(m.type()) && errori.push(m.text().slice(0, 300)));
p.on("pageerror", (e) => errori.push("PAGEERROR " + e.message.slice(0, 300)));
await p.goto(BASE + "/" + query, { waitUntil: "load", timeout: 90000 });
await p.waitForSelector('canvas[data-pronta="true"]', { timeout: Number(process.env.ATTESA ?? 25000) }).catch(() => errori.push("scena non partita"));
await p.waitForTimeout(3600);
for (const c of cosa.split(",")) {
  const f = `${dir}/${c.replace(/\W+/g, "") || "x"}-${w}.png`;
  if (c === "primo") await p.screenshot({ path: f });
  else if (c === "pagina") {
    const h = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < h; y += 700) { await p.evaluate((y) => window.scrollTo(0, y), y); await p.waitForTimeout(140); }
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(500);
    await p.screenshot({ path: f, fullPage: true });
  } else { await p.locator(c).first().scrollIntoViewIfNeeded(); if (process.env.X) await p.evaluate((x) => { const i = document.querySelector("#sito input[type=range]"); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(i, x); i.dispatchEvent(new Event("input", { bubbles: true })); }, process.env.X); await p.locator(c).first().scrollIntoViewIfNeeded(); await p.waitForTimeout(3000); await p.locator(c).first().screenshot({ path: f }); }
}
const lato = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
console.log(w, "scorrimento laterale:", lato, "| console:", errori.length ? [...new Set(errori)].join("\n") : "pulita");
await Promise.race([b.close(), new Promise((r) => setTimeout(r, 4000))]);
process.exit(0);
