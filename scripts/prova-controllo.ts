/**
 * Prova di «Com'è il tuo sito?»: npx tsx scripts/prova-controllo.ts [sito …]
 * 1. blocchi di sicurezza  2. lettura dell'HTML  3. tre siti pubblici veri (serve la rete)
 */
import http from "node:http";
import {
  analizzaIndirizzo, componiVoci, controllaSito, creaLimite, ErroreControllo, ipPubblico, leggiHtml, leggiRichiesta, lookupFissato, risolviPubblico,
} from "../src/lib/controllo";

let errori = 0;
let prove = 0;
function verifica(nome: string, ok: boolean, nota = "") {
  prove++;
  if (!ok) errori++;
  if (!ok || nota) console.log(`${ok ? "ok  " : "ERRORE"} ${nome}${nota ? ` · ${nota}` : ""}`);
}

async function main() {
  /* ── indirizzi da rifiutare senza nemmeno toccare la rete ── */
  for (const brutto of [
    "", "   ", "ciao mondo", "miosito", "ftp://miosito.it", "file:///etc/passwd", "gopher://miosito.it", "javascript:alert(1)", "data:text/html,ciao",
    "info@miosito.it", "https://utente:segreto@miosito.it", "https://miosito.it:8080", "miosito.it:22", "https://miosito.it:3000/",
    "127.0.0.1", "http://127.1", "http://2130706433", "http://0x7f000001", "http://0177.0.0.1", "http://127.0.0.1.", "http://169.254.169.254/latest/meta-data/",
    "http://8.8.8.8", "http://[::1]/", "http://[::ffff:127.0.0.1]/", "http://[2606:4700::1111]/", "http://①②⑦.0.0.1",
    "localhost", "http://localhost.", "http://x.localhost", "http://stampante.local", "http://metadata.google.internal", "http://nas.lan", "http://1.0.0.127.in-addr.arpa",
    `https://${"a".repeat(600)}.it`,
  ]) {
    let rifiutato = false;
    try { analizzaIndirizzo(brutto); } catch (e) { rifiutato = e instanceof ErroreControllo && e.codice === "indirizzo"; }
    verifica(`rifiuta «${brutto.slice(0, 50)}»`, rifiutato);
  }
  verifica("accetta www.miosito.it", analizzaIndirizzo(" www.miosito.it ").href === "https://www.miosito.it/");
  verifica("accetta la porta 443", analizzaIndirizzo("https://miosito.it:443/chi-siamo#su").href === "https://miosito.it/chi-siamo");
  verifica("accetta gli accenti", analizzaIndirizzo("caffè.it").hostname === "xn--caff-8oa.it");

  /* ── IP ── */
  for (const ip of [
    "0.0.0.0", "10.1.2.3", "100.64.0.1", "100.127.255.255", "127.0.0.1", "169.254.169.254", "172.16.0.1", "172.31.255.255", "192.0.0.1", "192.168.1.1", "198.18.0.1", "224.0.0.1", "255.255.255.255",
    "::", "::1", "::ffff:127.0.0.1", "::ffff:10.0.0.1", "::ffff:a9fe:a9fe", "::127.0.0.1", "64:ff9b::a9fe:a9fe", "fe80::1", "fe80::1%eth0", "fc00::1", "fd00:ec2::254", "ff02::1", "2001::1", "2001:db8::1", "2002:7f00:1::", "ciao", "",
  ]) verifica(`IP non pubblico ${ip}`, !ipPubblico(ip));
  for (const ip of ["8.8.8.8", "1.1.1.1", "100.63.255.255", "100.128.0.1", "172.15.0.1", "172.32.0.1", "2606:4700:4700::1111", "2a00:1450:4002::1"]) verifica(`IP pubblico ${ip}`, ipPubblico(ip));

  /* ── nomi pubblici che portano a indirizzi privati, anche attraverso un rimando ── */
  const signal = AbortSignal.timeout(20_000);
  for (const nome of ["localtest.me", "169.254.169.254.nip.io", "10.0.0.1.nip.io"]) {
    const esito = await risolviPubblico(nome, signal).then(() => "PASSATO", (e: unknown) => (e instanceof ErroreControllo ? "bloccato" : `non risolto (${(e as NodeJS.ErrnoException).code})`));
    verifica(`DNS verso rete privata ${nome}`, esito !== "PASSATO", esito);
  }
  // il servizio che rimanda è pubblico e risponde: a fermarsi dev'essere il nostro controllo, non lui
  const rimanda = (verso: string) => controllaSito(`https://postman-echo.com/redirect-to?url=${encodeURIComponent(verso)}`);
  for (const verso of ["http://169.254.169.254/latest/meta-data/", "http://localtest.me/", "http://localhost:3000/", "http://[::1]/", "file:///etc/passwd"]) {
    const esito = await rimanda(verso).then(() => "PASSATO", (e: ErroreControllo) => `${e.codice}: ${e.message}`);
    verifica(`rimando verso ${verso}`, esito === "irraggiungibile: Il sito rimanda a un indirizzo che non funziona.", esito);
  }
  const buono = await rimanda("https://www.wikipedia.org/").then((r) => r.sito, (e: Error) => e.message);
  verifica("rimando verso un sito pubblico: lo segue", buono === "wikipedia.org", buono);

  /* ── la connessione va sull'IP verificato, non su quello che direbbe il DNS adesso ── */
  const server = http.createServer((_, res) => res.end("fissato")).listen(0, "127.0.0.1");
  await new Promise((r) => server.once("listening", r));
  const porta = (server.address() as { port: number }).port;
  const letto = await new Promise<string>((ok, no) => {
    http.get({ hostname: "example.com", port: porta, agent: false, lookup: lookupFissato([{ address: "127.0.0.1", family: 4 }]) }, (res) => {
      res.setEncoding("utf8"); let t = ""; res.on("data", (d) => (t += d)); res.on("end", () => ok(t));
    }).on("error", no);
  });
  server.close();
  verifica("connessione fissata sull'IP dato", letto === "fissato");

  /* ── ingresso delle API ── */
  const chiedi = (body: string, h: Record<string, string>) => leggiRichiesta(new Request("http://x.it", { method: "POST", body, headers: h }));
  const json = { "content-type": "application/json" };
  verifica("JSON giusto", "indirizzo" in (await chiedi('{"indirizzo":"a.it"}', json)));
  for (const [body, h, atteso] of [
    ['{"indirizzo":"a.it"}', { "content-type": "text/plain" }, 415], ["{", json, 400], ["null", json, 400], ['{"indirizzo":3}', json, 400],
    [JSON.stringify({ indirizzo: "a".repeat(5000) }), json, 413], ["{}", { ...json, "sec-fetch-site": "cross-site" }, 403],
  ] as const) {
    const r = await chiedi(body, h);
    verifica(`richiesta sbagliata ${atteso}`, "stato" in r && r.stato === atteso);
  }
  const limite = creaLimite(8);
  const passati = Array.from({ length: 10 }, () => limite("a", 1000)).filter(Boolean).length;
  verifica("limite di 8 al minuto", passati === 8 && limite("b", 1000) && limite("a", 62_000));

  /* ── lettura dell'HTML ── */
  const p = leggiHtml(`<!doctype html><HEAD><!-- <title>finto</title> --><script>var a="<title>no</title><img src=x>"</script>
    <title>Bar d&#39;Angolo &amp; Figli</title><META content='Un > bar' NAME=Description><meta name=viewport content="width=device-width">
    <meta property="og:image" content="/a.jpg"><meta name="robots" content="NOINDEX, follow"></HEAD>
    <body><svg><title>icona</title></svg><a href="tel:+390382">Chiama</a><a href='https://wa.me/39350'>W</a><img src="a>b.jpg" alt=""><img src=b.jpg><img width=1 src=pixel><noscript><img src=c></noscript>`);
  verifica("titolo", p.titolo === "Bar d'Angolo & Figli");
  verifica("descrizione", p.descrizione === "Un > bar");
  verifica("viewport, og:image, noindex, tel, whatsapp", p.adattaTelefono && p.anteprima && p.noindex && p.telefono && p.whatsapp);
  verifica("foto 2, una senza testo", p.foto === 2 && p.fotoSenzaTesto === 1);
  const vuota = leggiHtml('<title>Negozio di fiori Rosa</title><div id="root"></div><script src=a.js></script>');
  const comune = { incompleta: false, finaleSicuro: true, erroreCertificato: null, giorniCertificato: 30, portaAlSicuro: true, attesaMs: 200, noindex: false };
  const voci = componiVoci({ ...comune, pagina: vuota, disegnataNelBrowser: true });
  const esito = (id: string) => voci.find((v) => v.id === id)?.esito;
  verifica("pagina composta nel browser: contatti, foto e descrizione non misurati", ["contatti", "foto", "descrizione", "telefono"].every((id) => esito(id) === "non-misurato") && esito("titolo") === "bene");

  for (const [nome, pezzo] of [["commenti aperti", "<!--"], ["script aperti", "<script>"], ["tag aperti", "<a "], ["virgolette", `<a b="`], ["titoli", "<title>"], ["minori", "<"], ["spazi", `<a ${" ".repeat(50)}`], ["title chiusi male", "</title"]] as const) {
    const t = performance.now();
    leggiHtml(pezzo.repeat(Math.floor((2 * 1024 * 1024) / pezzo.length)));
    const ms = Math.round(performance.now() - t);
    verifica(`2 MB ostili, ${nome}`, ms < 2_000, `${ms} ms`);
  }

  /* ── siti veri ── */
  const siti = process.argv.slice(2);
  for (const sito of siti.length ? siti : ["www.comune.pavia.it", "limitlessmedia.it", "wikipedia.org", "expired.badssl.com", "questo-sito-non-esiste-davvero-24.it"]) {
    const t = performance.now();
    console.log(`\n${sito}`);
    try {
      const r = await controllaSito(sito, { passo: (x) => console.log(`  … ${x}`) });
      console.log(`  ${r.sito}: ${r.accese} luci accese su ${r.misurate} (${Math.round(performance.now() - t)} ms)${r.disegnataNelBrowser ? " · composta nel browser" : ""}`);
      for (const v of r.voci) console.log(`  [${v.esito}] ${v.titolo}: ${v.fatto}`);
    } catch (e) {
      console.log(`  ${e instanceof ErroreControllo ? e.codice : "??"}: ${(e as Error).message} (${Math.round(performance.now() - t)} ms)`);
    }
  }

  console.log(`\n${prove - errori} prove passate su ${prove}`);
  process.exit(errori ? 1 : 0);
}

void main();
