// Prove d'uso della home: BASE=... node scripts/premium-prove.mjs <nome,controllo,hub,menu,larghezze,fermo> [larghezza]
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
const BASE = process.env.BASE ?? "http://localhost:3510";
const [cosa = "nome", larg = "390"] = process.argv.slice(2);
const w = Number(larg), dir = ".cache/prove";
mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ args: process.env.SENZA_GPU ? [] : ["--use-angle=d3d11", "--ignore-gpu-blocklist"] });
const apri = async (width, opz = {}, q = "/") => {
  const p = await b.newPage({ viewport: { width, height: width < 768 ? 844 : 900 }, isMobile: width < 768, hasTouch: width < 768, ...opz });
  p.setDefaultTimeout(30000);
  p.err = [];
  p.on("console", (m) => ["error", "warning"].includes(m.type()) && p.err.push(m.text().slice(0, 200)));
  p.on("pageerror", (e) => p.err.push("PAGEERROR " + e.message.slice(0, 200)));
  p.on("response", (r) => r.status() >= 400 && p.err.push(`${r.status()} ${r.url()}`));
  await p.goto(BASE + q, { waitUntil: "load", timeout: 90000 });
  return p;
};
const foto = (p, n, o = {}) => p.screenshot({ path: `${dir}/${n}-${w}.png`, ...o });
const di = (...a) => console.log(cosa, w, ...a);
const fine = (p) => di("console:", p.err.length ? [...new Set(p.err)].join(" | ") : "pulita");
const prove = {
  async nome() {
    const p = await apri(w);
    await p.waitForSelector('canvas[data-pronta="true"], [class*=ferma]');
    await p.waitForTimeout(2500);
    await p.fill("#nome-attivita", "Trattoria da Piero");
    await p.waitForTimeout(500); await foto(p, "nome-scrivo");
    await p.keyboard.press("Enter");
    await p.waitForTimeout(250); await foto(p, "nome-lampo");
    await p.waitForTimeout(2200); await foto(p, "nome-acceso");
    const t = await p.locator("#sito").innerText();
    di("nome nel sito demo:", t.includes("Trattoria da Piero"), "| in fondo:", (await p.locator("#contatti").innerText()).includes("Trattoria da Piero"));
    const link = await p.locator('#contatti a[href*="wa.me"]').first().getAttribute("href");
    di("messaggio:", decodeURIComponent(link.split("text=")[1] ?? "MANCA"));
    await p.reload(); await p.waitForSelector('canvas[data-pronta="true"], [class*=ferma]'); di("resta dopo il ricarico:", (await p.inputValue("#nome-attivita")) === "Trattoria da Piero");
    fine(p);
  },
  async controllo() {
    const p = await apri(w);
    const z = p.locator("#controllo");
    await z.scrollIntoViewIfNeeded();
    await z.locator("input").first().fill("comune.pavia.it"); await z.locator("input").first().press("Enter");
    await p.waitForTimeout(1200); await z.screenshot({ path: `${dir}/controllo-durante-${w}.png` });
    await z.locator('a[href*="wa.me"]').first().waitFor(); await p.waitForTimeout(2500);
    await z.screenshot({ path: `${dir}/controllo-dopo-${w}.png` }); fine(p);
  },
  async hub() {
    const p = await apri(w, {}, "/?nome=Moto%20Garage%2076&tipo=officina");
    const z = p.locator("#hub"); await z.scrollIntoViewIfNeeded(); await p.waitForTimeout(1500);
    await z.screenshot({ path: `${dir}/hub-prima-${w}.png` });
    for (const t of ["Inizio", "Fatto", "Problema"]) { await z.getByRole("button", { name: t }).last().click(); await p.waitForTimeout(1500); await z.screenshot({ path: `${dir}/hub-${t}-${w}.png` }); }
    await z.screenshot({ path: `${dir}/hub-dopo-${w}.png` }); fine(p);
  },
  async menu() {
    const p = await apri(w); await p.waitForTimeout(1500);
    await p.locator("header button").first().click(); await p.waitForTimeout(900); await foto(p, "menu");
    await p.keyboard.press("Escape"); fine(p);
  },
  async larghezze() {
    for (const x of (process.env.L ?? "320,768,1024,1280,1920").split(",").map(Number)) {
      const p = await apri(x); await p.waitForSelector('canvas[data-pronta="true"]').catch(() => {}); await p.waitForTimeout(2500);
      await p.screenshot({ path: `${dir}/primo-${x}.png` });
      di(x, "scorrimento laterale:", await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)); fine(p); await p.close();
    }
  },
  async fermo() {
    const p = await apri(w, { reducedMotion: "reduce" }); await p.waitForTimeout(4000); await foto(p, "fermo"); fine(p);
  },
};
try { await prove[cosa](); } catch (e) { di("ERRORE", e.message.slice(0, 400)); }
await Promise.race([b.close(), new Promise((r) => setTimeout(r, 4000))]);
process.exit(0);
