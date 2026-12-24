// Accessibilità (axe) della home e di alcune pagine. BASE=... node scripts/premium-axe.mjs
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
const BASE = process.env.BASE ?? "http://localhost:3510", axe = readFileSync("node_modules/axe-core/axe.min.js", "utf8");
const b = await chromium.launch({ args: ["--use-angle=d3d11", "--ignore-gpu-blocklist"] });
for (const [w, q] of [[390, "/"], [1440, "/?nome=Prova&tipo=negozio"], [1440, "/?tipo=cantina"], [390, "/servizi"], [390, "/hub"], [390, "/privacy"]]) {
  const p = await b.newPage({ viewport: { width: w, height: 850 }, bypassCSP: true });
  await p.goto(BASE + q); await p.waitForTimeout(3000); await p.evaluate(axe);
  const v = await p.evaluate(async () => (await window.axe.run(document)).violations.map((x) => `${x.impact} ${x.id}: ${x.nodes.slice(0, 3).map((n) => n.target.join(" ") + " " + (n.any[0]?.message ?? "")).join(" || ")}`));
  console.log(w, q, v.length ? v.join("\n   ") : "nessuna violazione"); await p.close();
}
await Promise.race([b.close(), new Promise((r) => setTimeout(r, 4000))]); process.exit(0);
