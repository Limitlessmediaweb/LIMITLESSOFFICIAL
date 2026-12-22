// Lighthouse mobile della home, N volte (mediana) + peso del JavaScript. Uso: BASE=http://localhost:3210 OUT=cartella N=3 node scripts/home-22-12-misure.mjs
import { chromium } from "playwright";
import lighthouse from "lighthouse";
import { mkdirSync, writeFileSync } from "node:fs";
const BASE = process.env.BASE ?? "http://localhost:3210", OUT = process.env.OUT ?? "docs/lighthouse", N = Number(process.env.N ?? 3);
mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ args: ["--remote-debugging-port=9341"] });
const giri = [];
for (let i = 0; i < N; i++) {
  const r = await lighthouse(BASE + "/", { port: 9341, output: "html", logLevel: "error", formFactor: "mobile" });
  const a = r.lhr.audits, c = r.lhr.categories;
  const js = a["network-requests"].details.items.filter((x) => x.resourceType === "Script");
  giri.push({
    perf: Math.round(c.performance.score * 100), a11y: Math.round(c.accessibility.score * 100), best: Math.round(c["best-practices"].score * 100), seo: Math.round(c.seo.score * 100),
    lcp: Math.round(a["largest-contentful-paint"].numericValue), tbt: Math.round(a["total-blocking-time"].numericValue), cls: a["cumulative-layout-shift"].numericValue, fcp: Math.round(a["first-contentful-paint"].numericValue),
    jsKB: Math.round(js.reduce((s, x) => s + x.transferSize, 0) / 1024), jsFile: js.length, pesoKB: Math.round(a["total-byte-weight"].numericValue / 1024), bench: Math.round(r.lhr.environment.benchmarkIndex),
    ko: Object.values(a).filter((x) => x.score !== null && x.score < 0.9 && x.scoreDisplayMode === "binary").map((x) => x.id).join(","),
  });
  writeFileSync(`${OUT}/home-${i + 1}.html`, r.report);
  console.log(JSON.stringify(giri.at(-1)));
}
writeFileSync(`${OUT}/home.json`, JSON.stringify(giri, null, 1));
await b.close();
