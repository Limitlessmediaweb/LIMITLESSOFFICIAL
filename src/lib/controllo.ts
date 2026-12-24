/**
 * «Com’è il tuo sito?»: il controllo vero della pagina, fatto dal nostro server.
 *
 * Due regole:
 * 1. Mai inventare: ciò che non si è potuto misurare esce come «non-misurato».
 * 2. L’indirizzo lo sceglie il visitatore, quindi ogni salto (anche nei rimandi) passa da
 *    `analizzaIndirizzo` + `risolviPubblico`, e la connessione usa solo gli IP appena verificati.
 *
 * Niente log: l’indirizzo controllato non si scrive da nessuna parte.
 * Solo server (usa node:*): dai componenti si importano soltanto i tipi.
 */
import { lookup as dnsLookup } from "node:dns/promises";
import http, { type IncomingMessage } from "node:http";
import https from "node:https";
import { BlockList, isIP, type LookupFunction } from "node:net";
import type { Readable } from "node:stream";
import { pipeline } from "node:stream";
import type { TLSSocket } from "node:tls";
import { createBrotliDecompress, createGunzip, createInflate } from "node:zlib";

/* ───────────── Tipi condivisi con l’interfaccia ───────────── */

export type Esito = "bene" | "da-sistemare" | "non-misurato";

export type IdVoce =
  | "protezione"
  | "attesa"
  | "telefono"
  | "google"
  | "titolo"
  | "descrizione"
  | "contatti"
  | "anteprima"
  | "foto";

export type Voce = {
  id: IdVoce;
  esito: Esito;
  /** In parole semplici, già accordato con l’esito. */
  titolo: string;
  /** Il fatto misurato, con il valore. */
  fatto: string;
  /** Perché conta per i clienti. */
  perche: string;
};

export type Risultato = {
  /** Il sito controllato, senza https e senza www. */
  sito: string;
  voci: Voce[];
  accese: number;
  /** Quante voci si sono potute misurare: il conto è «accese su misurate». */
  misurate: number;
  /** La pagina si compone solo dentro il browser: diverse voci non si possono leggere da qui. */
  disegnataNelBrowser: boolean;
};

export type CodiceErrore = "indirizzo" | "irraggiungibile" | "bloccato" | "troppi";

/** Una riga della risposta di /api/controllo (un JSON per riga, mentre il controllo va avanti). */
export type Messaggio =
  | { tipo: "passo"; testo: string }
  | { tipo: "risultato"; risultato: Risultato }
  | { tipo: "errore"; codice: CodiceErrore; testo: string };

/** Risposta di /api/velocita. */
export type Velocita =
  | { stato: "non-disponibile" }
  | {
      stato: "ok";
      /** Da 0 a 100, telefono. */
      voto: number;
      /** Millisecondi prima che compaia la parte principale. */
      lcp: number | null;
      /** Quanto si sposta la pagina mentre si carica. */
      cls: number | null;
      /** Millisecondi in cui la pagina non risponde al tocco. */
      tbt: number | null;
      /** Byte scaricati. */
      peso: number | null;
      problemi: string[];
    };

export class ErroreControllo extends Error {
  constructor(
    readonly codice: CodiceErrore,
    testo: string,
  ) {
    super(testo);
    this.name = "ErroreControllo";
  }
}

/* ───────────── Limiti ───────────── */

const TEMPO_TOTALE = 9_000;
const TEMPO_CONNESSIONE = 4_000;
const TEMPO_PROVA_HTTP = 4_000;
const CORPO_MAX = 2 * 1024 * 1024;
const RIMANDI_MAX = 4;
const USER_AGENT = "Mozilla/5.0 (compatible; ControlloSito/1.0)";

const TESTO_INDIRIZZO = "Questo indirizzo non sembra giusto. Scrivilo così: www.miosito.it";
const TESTO_RIMANDO = "Il sito rimanda a un indirizzo che non funziona.";
const TESTO_NON_PUBBLICO = "Questo indirizzo non porta a un sito pubblico. Controlla di averlo scritto bene.";

/* ───────────── Indirizzo: che cosa accettiamo ───────────── */

const NOMI_INTERNI =
  /(^|\.)(localhost|localdomain|local|internal|intranet|private|corp|home|lan|arpa|test|example|invalid|onion|alt)$/;

const PROFILI: Record<string, string> = {
  "instagram.com": "Instagram",
  "facebook.com": "Facebook",
  "tiktok.com": "TikTok",
};

/** Controlla la forma dell’indirizzo (senza rete). Accetta «www.miosito.it» senza https. */
export function analizzaIndirizzo(testo: string): URL {
  const pulito = testo.trim();
  if (!pulito || pulito.length > 500) throw new ErroreControllo("indirizzo", TESTO_INDIRIZZO);
  const conSchema = /^[a-z][a-z0-9+.-]*:\/\//i.test(pulito) ? pulito : `https://${pulito}`;
  let url: URL;
  try {
    url = new URL(conSchema);
  } catch {
    throw new ErroreControllo("indirizzo", TESTO_INDIRIZZO);
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") throw new ErroreControllo("indirizzo", TESTO_INDIRIZZO);
  if (url.username || url.password) {
    throw new ErroreControllo("indirizzo", "Questo sembra un indirizzo email. Qui serve quello del sito, per esempio www.miosito.it");
  }
  if (url.port && url.port !== "80" && url.port !== "443") throw new ErroreControllo("indirizzo", TESTO_INDIRIZZO);

  // «localhost.» e «localhost» sono lo stesso posto
  const host = url.hostname.toLowerCase().replace(/\.+$/, "");
  if (isIP(host.replace(/^\[|\]$/g, "")) || host.startsWith("[")) throw new ErroreControllo("indirizzo", TESTO_INDIRIZZO);
  if (!host.includes(".") || host.length > 253 || !/^[a-z0-9._-]+$/.test(host)) {
    throw new ErroreControllo("indirizzo", TESTO_INDIRIZZO);
  }
  if (NOMI_INTERNI.test(host)) throw new ErroreControllo("indirizzo", TESTO_NON_PUBBLICO);

  url.hostname = host;
  url.hash = "";
  return url;
}

/* ───────────── IP: solo indirizzi pubblici ───────────── */

const v4Vietati = new BlockList();
for (const [rete, prefisso] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10], // reti degli operatori (CGNAT)
  ["127.0.0.0", 8],
  ["169.254.0.0", 16], // link-local e metadata dei servizi cloud
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.88.99.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
] as const) {
  v4Vietati.addSubnet(rete, prefisso, "ipv4");
}

/* IPv6 al contrario: passa solo lo spazio pubblico 2000::/3. Restano fuori da sé ::1, fe80::,
   fc00::, ff00::, gli IPv4 mappati (::ffff:) e tradotti (64:ff9b::). */
const v6Pubblici = new BlockList();
v6Pubblici.addSubnet("2000::", 3, "ipv6");
const v6Vietati = new BlockList();
for (const [rete, prefisso] of [
  ["2001::", 23], // Teredo e altri usi speciali
  ["2001:db8::", 32],
  ["2002::", 16], // 6to4: può contenere un IPv4 privato
  ["3fff::", 20],
] as const) {
  v6Vietati.addSubnet(rete, prefisso, "ipv6");
}

export function ipPubblico(ip: string): boolean {
  if (ip.includes("%")) return false;
  const famiglia = isIP(ip);
  if (famiglia === 4) return !v4Vietati.check(ip, "ipv4");
  if (famiglia === 6) return v6Pubblici.check(ip, "ipv6") && !v6Vietati.check(ip, "ipv6");
  return false;
}

type Ip = { address: string; family: number };

/** Risolve il nome e pretende che TUTTI gli indirizzi siano pubblici. IPv4 per primi. */
export async function risolviPubblico(host: string, signal: AbortSignal): Promise<Ip[]> {
  signal.throwIfAborted();
  let smetti = () => {};
  const interrotto = new Promise<never>((_, rifiuta) => {
    const fine = () => rifiuta(signal.reason);
    signal.addEventListener("abort", fine, { once: true });
    smetti = () => signal.removeEventListener("abort", fine);
  });
  try {
    const ips = await Promise.race([dnsLookup(host, { all: true, verbatim: true }), interrotto]);
    if (!ips.length || !ips.every((ip) => ipPubblico(ip.address))) {
      throw new ErroreControllo("indirizzo", TESTO_NON_PUBBLICO);
    }
    return ips.sort((a, b) => a.family - b.family);
  } finally {
    smetti();
  }
}

/** Il `lookup` da dare alla connessione: risponde solo con gli IP già verificati (contro il DNS rebinding). */
export function lookupFissato(ips: Ip[]): LookupFunction {
  return (_host, opzioni, callback) => {
    if (opzioni.all) callback(null, ips);
    else callback(null, ips[0].address, ips[0].family);
  };
}

const nomeAssente = (errore: unknown) =>
  ["ENOTFOUND", "ENODATA", "EAI_NODATA", "EAI_NONAME"].includes((errore as NodeJS.ErrnoException)?.code ?? "");

/** Indirizzo scritto dal visitatore → URL verificato. Se manca il nome senza www, prova con www. */
export async function verificaIndirizzo(testo: string, signal: AbortSignal): Promise<{ url: URL; ips: Ip[] }> {
  const url = analizzaIndirizzo(testo);
  const social = PROFILI[url.hostname.replace(/^(www|m|it-it)\./, "")];
  if (social) {
    throw new ErroreControllo("indirizzo", `Questa è una pagina di ${social}, non un sito tuo. Se un sito non ce l’hai ancora, scrivici: ne parliamo.`);
  }
  try {
    return { url, ips: await risolviPubblico(url.hostname, signal) };
  } catch (errore) {
    if (!nomeAssente(errore)) throw errore;
    if (!url.hostname.startsWith("www.")) {
      const conWww = new URL(url);
      conWww.hostname = `www.${url.hostname}`;
      try {
        return { url: conWww, ips: await risolviPubblico(conWww.hostname, signal) };
      } catch (secondo) {
        if (!nomeAssente(secondo)) throw secondo;
      }
    }
    throw new ErroreControllo("indirizzo", "Non troviamo nessun sito a questo indirizzo. Controlla che non ci sia un errore di battitura.");
  }
}

/* ───────────── Una richiesta sola, senza seguire rimandi ───────────── */

type Risposta = {
  res: IncomingMessage;
  /** Dalla domanda (connessione già aperta) all’inizio della risposta. */
  attesaMs: number;
  /** null: certificato a posto oppure pagina http. */
  erroreCertificato: string | null;
  giorniCertificato: number | null;
};

function chiedi(url: URL, ips: Ip[], signal: AbortSignal): Promise<Risposta> {
  return new Promise((risolvi, rifiuta) => {
    const sicuro = url.protocol === "https:";
    let pronta = 0;
    let erroreCertificato: string | null = null;
    let giorniCertificato: number | null = null;

    const req = (sicuro ? https : http).request({
      protocol: url.protocol,
      hostname: url.hostname,
      port: sicuro ? 443 : 80,
      path: url.pathname + url.search,
      method: "GET",
      agent: false,
      lookup: lookupFissato(ips),
      signal,
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "text/html",
        "Accept-Language": "it-IT,it;q=0.9,en;q=0.5",
        "Accept-Encoding": "gzip, br",
      },
      // Il certificato si verifica lo stesso (socket.authorized) e un difetto finisce nel responso.
      // Si va avanti comunque perché leggiamo una pagina pubblica e non mandiamo niente di riservato.
      ...(sicuro ? { rejectUnauthorized: false, servername: url.hostname } : {}),
    });

    const troppoLenta = setTimeout(() => req.destroy(new Error("connessione lenta")), TEMPO_CONNESSIONE);

    req.once("socket", (socket) => {
      socket.once("connect", () => {
        // seconda cintura: l’indirizzo a cui siamo davvero collegati dev’essere pubblico
        if (!ipPubblico(socket.remoteAddress ?? "")) req.destroy(new ErroreControllo("indirizzo", TESTO_NON_PUBBLICO));
      });
      socket.once(sicuro ? "secureConnect" : "connect", () => {
        clearTimeout(troppoLenta);
        pronta = performance.now();
        if (!sicuro) return;
        const tls = socket as TLSSocket;
        if (!tls.authorized) erroreCertificato = String(tls.authorizationError ?? "sconosciuto");
        const scadenza = Date.parse(tls.getPeerCertificate()?.valid_to ?? "");
        if (!Number.isNaN(scadenza)) giorniCertificato = Math.floor((scadenza - Date.now()) / 86_400_000);
      });
    });
    req.once("response", (res) => {
      risolvi({ res, attesaMs: performance.now() - pronta, erroreCertificato, giorniCertificato });
    });
    req.on("error", rifiuta);
    req.once("close", () => clearTimeout(troppoLenta));
    req.end();
  });
}

/** Dove porta il rimando, già controllato nella forma. null se la risposta non è un rimando. */
function rimando(res: IncomingMessage, da: URL): URL | null {
  if (![301, 302, 303, 307, 308].includes(res.statusCode ?? 0) || !res.headers.location) return null;
  return destinazione(res.headers.location, da);
}

function destinazione(verso: string, da: URL): URL {
  try {
    return analizzaIndirizzo(new URL(verso, da).href);
  } catch {
    // qui a sbagliare è il sito, non chi ha scritto l’indirizzo
    throw new ErroreControllo("irraggiungibile", TESTO_RIMANDO);
  }
}

/** Legge al massimo 2 MB, contati dopo la decompressione. */
async function leggiCorpo(res: IncomingMessage): Promise<{ corpo: Buffer; troncato: boolean }> {
  const codifica = (res.headers["content-encoding"] ?? "identity").toLowerCase().trim();
  let flusso: Readable = res;
  const apri = { gzip: createGunzip, "x-gzip": createGunzip, deflate: createInflate, br: createBrotliDecompress }[codifica];
  if (apri) flusso = pipeline(res, apri(), () => {});
  else if (codifica !== "identity") throw new ErroreControllo("bloccato", "Il sito ha risposto in un modo che da qui non riusciamo a leggere.");

  const pezzi: Buffer[] = [];
  let totale = 0;
  let troncato = false;
  try {
    for await (const pezzo of flusso) {
      const b = pezzo as Buffer;
      if (totale + b.length > CORPO_MAX) {
        pezzi.push(b.subarray(0, CORPO_MAX - totale));
        totale = CORPO_MAX;
        troncato = true;
        break;
      }
      pezzi.push(b);
      totale += b.length;
    }
  } catch (errore) {
    // connessione caduta a metà: teniamo quel che c’è, dichiarandolo incompleto
    if (!totale) throw errore;
    troncato = true;
  } finally {
    res.destroy();
  }
  return { corpo: Buffer.concat(pezzi), troncato };
}

function decodifica(corpo: Buffer, contentType: string): string {
  const inizio = corpo.subarray(0, 2048).toString("latin1");
  const nome = /charset\s*=\s*["']?([\w-]+)/i.exec(contentType)?.[1] ?? /<meta[^>]{0,200}charset\s*=\s*["']?([\w-]+)/i.exec(inizio)?.[1];
  try {
    return new TextDecoder(nome ?? "utf-8").decode(corpo);
  } catch {
    return new TextDecoder("utf-8").decode(corpo);
  }
}

/* ───────────── Lettura dell’HTML ─────────────
   Un passaggio solo, in avanti: con espressioni regolari sull’intera pagina un HTML scritto
   apposta (migliaia di «<!--» mai chiusi) terrebbe occupato il server. */

type Pagina = {
  titolo: string | null;
  descrizione: string | null;
  adattaTelefono: boolean;
  noindex: boolean;
  anteprima: boolean;
  telefono: boolean;
  whatsapp: boolean;
  foto: number;
  fotoSenzaTesto: number;
  /** Rimando scritto dentro la pagina (meta refresh). */
  portaA: string | null;
  caratteriTesto: number;
  script: number;
};

const ENTITA: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", agrave: "à", egrave: "è", eacute: "é", igrave: "ì",
  ograve: "ò", ugrave: "ù", Agrave: "À", Egrave: "È", Eacute: "É", ndash: "–", mdash: "—", rsquo: "’", lsquo: "‘",
  ldquo: "“", rdquo: "”", hellip: "…", bull: "•", middot: "·", laquo: "«", raquo: "»", euro: "€", copy: "©", reg: "®", trade: "™",
};

function testoPulito(grezzo: string): string {
  return grezzo
    .slice(0, 5_000)
    .replace(/&(?:#(\d{1,7})|#x([\da-f]{1,6})|([a-z]{2,8}));/gi, (tutto, dec, hex, nome) => {
      if (nome) return ENTITA[nome] ?? tutto;
      const codice = dec ? Number(dec) : parseInt(hex, 16);
      return codice > 0 && codice <= 0x10ffff ? String.fromCodePoint(codice) : "";
    })
    .replace(/[\s\u0000-\u001f\u007f]+/g, " ")
    .trim();
}

function attributi(tag: string): Map<string, string> {
  const mappa = new Map<string, string>();
  for (const m of tag.matchAll(/([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) {
    const nome = m[1].toLowerCase();
    if (!mappa.has(nome)) mappa.set(nome, m[2] ?? m[3] ?? m[4] ?? "");
  }
  return mappa;
}

/** Contenuti che il visitatore non vede (o che valgono solo senza script). */
const DA_SALTARE = new Set(["script", "style", "noscript", "template", "svg", "textarea", "iframe"]);

export function leggiHtml(html: string): Pagina {
  const p: Pagina = {
    titolo: null, descrizione: null, adattaTelefono: false, noindex: false, anteprima: false, telefono: false,
    whatsapp: false, foto: 0, fotoSenzaTesto: 0, portaA: null, caratteriTesto: 0, script: 0,
  };
  // minuscole solo ASCII: la lunghezza non cambia e gli indici restano validi
  const minuscolo = html.replace(/[A-Z]+/g, (s) => s.toLowerCase());
  const fine = html.length;
  let i = 0;

  while (i < fine) {
    const apre = html.indexOf("<", i);
    if (apre !== i) p.caratteriTesto += html.slice(i, apre === -1 ? fine : apre).replace(/\s+/g, " ").trim().length;
    if (apre === -1) break;

    if (html.startsWith("<!--", apre)) {
      const chiude = html.indexOf("-->", apre + 4);
      if (chiude === -1) break;
      i = chiude + 3;
      continue;
    }
    const lettera = minuscolo.charCodeAt(apre + 1);
    const chiusura = html[apre + 1] === "/" || html[apre + 1] === "!" || html[apre + 1] === "?";
    if (!chiusura && !(lettera >= 97 && lettera <= 122)) {
      p.caratteriTesto++;
      i = apre + 1;
      continue;
    }

    // fine del tag, rispettando le virgolette
    let j = apre + 1;
    let virgoletta = "";
    for (; j < fine; j++) {
      const c = html[j];
      if (virgoletta) {
        if (c === virgoletta) virgoletta = "";
      } else if (c === ">") break;
      else if (!chiusura && (c === '"' || c === "'")) virgoletta = c;
    }
    if (j >= fine) break;
    i = j + 1;
    if (chiusura) continue;

    let k = apre + 1;
    while (k < j && /[a-z0-9:-]/.test(minuscolo[k])) k++;
    const nome = minuscolo.slice(apre + 1, k);
    const interno = html.slice(k, j);

    if (nome === "title") {
      const chiude = minuscolo.indexOf("</title", i);
      if (p.titolo === null) p.titolo = testoPulito(html.slice(i, chiude === -1 ? fine : chiude));
      if (chiude === -1) break;
      i = chiude;
    } else if (DA_SALTARE.has(nome)) {
      if (nome === "script") p.script++;
      if (interno.endsWith("/") && nome === "svg") continue;
      const chiude = minuscolo.indexOf(`</${nome}`, i);
      if (chiude === -1) break;
      i = chiude;
    } else if (nome === "meta") {
      const a = attributi(interno);
      const chiave = (a.get("name") ?? a.get("property") ?? "").toLowerCase().trim();
      const contenuto = a.get("content") ?? "";
      if (chiave === "description") p.descrizione ??= testoPulito(contenuto) || null;
      else if (chiave === "viewport") p.adattaTelefono ||= /width\s*=\s*device-width|initial-scale\s*=\s*1/i.test(contenuto);
      else if (chiave === "robots" || chiave === "googlebot") p.noindex ||= /\b(noindex|none)\b/i.test(contenuto);
      else if (chiave === "og:image" || chiave === "og:image:url" || chiave === "og:image:secure_url") p.anteprima ||= contenuto.trim() !== "";
      if (a.get("http-equiv")?.toLowerCase() === "refresh") {
        const verso = /^\s*(\d+)[^;,]{0,20}[;,]\s*url\s*=\s*['"]?([^'"]+)/i.exec(testoPulito(contenuto));
        if (verso && Number(verso[1]) <= 5) p.portaA ??= verso[2].trim();
      }
    } else if (nome === "a") {
      const href = (attributi(interno).get("href") ?? "").trim().toLowerCase();
      if (/^tel:.*\d/.test(href)) p.telefono = true;
      else if (/^whatsapp:|^(https?:)?\/\/(wa\.me|wa\.link|(api\.|web\.|www\.|chat\.)?whatsapp\.com)\//.test(href)) p.whatsapp = true;
    } else if (nome === "img") {
      const a = attributi(interno);
      const invisibile = ["0", "1"].includes(a.get("width") ?? "") || ["0", "1"].includes(a.get("height") ?? "");
      if (invisibile || a.get("aria-hidden") === "true") continue;
      p.foto++;
      // alt="" è una scelta corretta per le immagini decorative: manca solo se l’attributo non c’è
      if (!a.has("alt")) p.fotoSenzaTesto++;
    }
  }
  return p;
}

function noindexDaIntestazione(valore: string | string[] | undefined): boolean {
  for (const riga of [valore ?? []].flat()) {
    let agente = "";
    for (const pezzo of riga.toLowerCase().split(",")) {
      const m = /^\s*([a-z0-9_-]+)\s*:\s*(.+)$/.exec(pezzo);
      if (m && m[1] !== "unavailable_after") agente = m[1];
      const regola = (m ? m[2] : pezzo).trim();
      if ((!agente || agente === "googlebot") && (regola === "noindex" || regola === "none")) return true;
    }
  }
  return false;
}

/* ───────────── Dal misurato alle parole ───────────── */

export function secondi(ms: number): string {
  if (ms < 100) return "meno di un decimo di secondo";
  const s = (Math.round(ms / 100) / 10).toLocaleString("it-IT");
  return s === "1" ? "1 secondo" : `${s} secondi`;
}

const taglia = (testo: string, max: number) => {
  const lettere = [...testo];
  return lettere.length > max ? `${lettere.slice(0, max).join("").trimEnd()}…` : testo;
};

type Misure = {
  pagina: Pagina;
  incompleta: boolean;
  disegnataNelBrowser: boolean;
  finaleSicuro: boolean;
  erroreCertificato: string | null;
  giorniCertificato: number | null;
  /** L’indirizzo http porta a https? null = non si è potuto provare. */
  portaAlSicuro: boolean | null;
  attesaMs: number;
  noindex: boolean;
};

function certificatoInParole(codice: string): string {
  if (codice.includes("EXPIRED")) return "Il certificato di sicurezza è scaduto.";
  if (codice.includes("ALTNAME")) return "Il certificato di sicurezza è intestato a un altro indirizzo.";
  if (codice.includes("SELF_SIGNED")) return "Il certificato di sicurezza non è rilasciato da un ente riconosciuto.";
  if (codice.includes("NOT_YET_VALID")) return "Il certificato di sicurezza non è ancora valido.";
  return "Il certificato di sicurezza non risulta completo.";
}

export function componiVoci(m: Misure): Voce[] {
  const { pagina: p } = m;
  /* Se la pagina si compone nel browser (o non l’abbiamo letta tutta), un elemento che non
     troviamo potrebbe esserci: non si può dire che manca. */
  const seManca: Esito = m.disegnataNelBrowser || m.incompleta ? "non-misurato" : "da-sistemare";
  const nonLetto = m.disegnataNelBrowser
    ? "La pagina arriva con pochissimo testo: il resto, se c’è, compare dopo e da qui non si legge."
    : "La pagina è molto pesante: non l’abbiamo letta fino in fondo.";
  const voci: Voce[] = [];

  /* 1. Lucchetto */
  {
    const perche = "Senza lucchetto il telefono può avvisare che il sito non è sicuro, e molti a quel punto tornano indietro.";
    if (!m.finaleSicuro) {
      voci.push({ id: "protezione", esito: "da-sistemare", titolo: "Manca il lucchetto", fatto: "Il sito si apre senza connessione protetta.", perche });
    } else if (m.erroreCertificato) {
      voci.push({ id: "protezione", esito: "da-sistemare", titolo: "Il lucchetto ha un problema", fatto: certificatoInParole(m.erroreCertificato), perche });
    } else if (m.portaAlSicuro === false) {
      voci.push({
        id: "protezione", esito: "da-sistemare", titolo: "Il lucchetto c’è, ma non per tutti",
        fatto: "Chi arriva dal vecchio indirizzo che inizia con http resta sulla versione senza protezione.", perche,
      });
    } else {
      const giorni = m.giorniCertificato;
      const durata = giorni === null ? "" : ` e vale ancora ${giorni} ${giorni === 1 ? "giorno" : "giorni"}`;
      const rimanda = m.portaAlSicuro ? " Chi scrive il vecchio indirizzo http arriva comunque su quello protetto." : "";
      voci.push({ id: "protezione", esito: "bene", titolo: "Il sito ha il lucchetto", fatto: `Il certificato di sicurezza è valido${durata}.${rimanda}`, perche });
    }
  }

  /* 2. Attesa: 0,8 secondi è la soglia che Google considera buona per la prima risposta */
  {
    const bene = m.attesaMs <= 800;
    voci.push({
      id: "attesa", esito: bene ? "bene" : "da-sistemare",
      titolo: bene ? "Il sito risponde subito" : "Il sito ci mette un po’ a rispondere",
      fatto: `Dalla richiesta alla prima risposta: ${secondi(m.attesaMs)}.${bene ? "" : " Google considera buono restare sotto 0,8 secondi."}`,
      perche: "È il tempo in cui il cliente guarda una pagina bianca, prima ancora che inizino a comparire le foto.",
    });
  }

  /* 3. Telefono */
  {
    const esito = p.adattaTelefono ? "bene" : seManca;
    voci.push({
      id: "telefono", esito,
      titolo: esito === "bene" ? "È predisposto per il telefono" : esito === "da-sistemare" ? "Non si adatta al telefono" : "Adattamento al telefono",
      fatto: esito === "bene" ? "La pagina dice al telefono di usare la larghezza del suo schermo."
        : esito === "da-sistemare" ? "Manca l’istruzione che adatta la pagina alla larghezza dello schermo." : nonLetto,
      perche: "Chi ti cerca per strada usa il telefono. Se deve ingrandire con le dita per leggere, spesso rinuncia.",
    });
  }

  /* 4. Google può mostrarlo? */
  voci.push({
    id: "google", esito: m.noindex ? "da-sistemare" : "bene",
    titolo: m.noindex ? "Il sito chiede a Google di non mostrarlo" : "Google ha il permesso di mostrarti",
    fatto: m.noindex ? "Nella pagina c’è l’istruzione che la esclude dai risultati di ricerca." : "Nella pagina non c’è nessun divieto per i risultati di ricerca.",
    perche: "Con quel divieto attivo, chi cerca il tuo nome su Google non trova questa pagina.",
  });

  /* 5. Titolo */
  {
    const t = p.titolo ?? "";
    const n = [...t].length;
    const generico = /^(home ?page|home|benvenut[oiae]|index|untitled|senza titolo|nuova pagina|new page|document|documento)$/i.test(t);
    const bene = n >= 10 && n <= 70 && !generico;
    const esito = bene ? "bene" : n > 70 ? "da-sistemare" : seManca;
    voci.push({
      id: "titolo", esito,
      titolo: bene ? "Il titolo per Google c’è" : esito === "non-misurato" ? "Titolo per Google"
        : !t ? "Manca il titolo per Google" : n > 70 ? "Il titolo per Google è troppo lungo" : "Il titolo per Google dice poco",
      fatto: esito === "non-misurato" ? nonLetto : !t ? "La pagina non ha un titolo."
        : `Il titolo è «${taglia(t, 90)}», ${n} caratteri.${n > 70 ? " Google di solito ne mostra circa 60." : ""}`,
      perche: "È la riga in grande che le persone leggono nei risultati: deve dire subito chi sei, cosa fai e dove.",
    });
  }

  /* 6. Descrizione */
  {
    const d = p.descrizione ?? "";
    const n = [...d].length;
    const bene = n >= 50 && n <= 200;
    const esito = bene ? "bene" : n > 200 ? "da-sistemare" : seManca;
    voci.push({
      id: "descrizione", esito,
      titolo: bene ? "La presentazione per Google c’è" : esito === "non-misurato" ? "Presentazione per Google"
        : !d ? "Manca la presentazione per Google" : n > 200 ? "La presentazione per Google è troppo lunga" : "La presentazione per Google è troppo corta",
      fatto: esito === "non-misurato" ? nonLetto : !d ? "La pagina non propone nessun testo di presentazione."
        : `Il testo è «${taglia(d, 110)}», ${n} caratteri.${n > 200 ? " Google di solito ne mostra circa 160." : ""}`,
      perche: "Sono le due righe sotto il titolo nei risultati. Se mancano, Google sceglie da solo un pezzo di pagina.",
    });
  }

  /* 7. Contatti */
  {
    const bene = p.telefono || p.whatsapp;
    const esito = bene ? "bene" : seManca;
    voci.push({
      id: "contatti", esito,
      titolo: bene ? "Ti contattano con un tocco" : esito === "da-sistemare" ? "Nessun contatto da toccare" : "Contatti da toccare",
      fatto: bene ? `Nella pagina ${p.telefono && p.whatsapp ? "ci sono il numero da toccare e il link a WhatsApp" : p.telefono ? "c’è il numero di telefono da toccare" : "c’è il link a WhatsApp"}.`
        : esito === "da-sistemare" ? "In questa pagina non abbiamo trovato né un numero da toccare né un link a WhatsApp." : nonLetto,
      perche: "Dal telefono nessuno ricopia un numero a mano: se basta un tocco, chiamarti è più facile.",
    });
  }

  /* 8. Anteprima: WhatsApp e Facebook leggono la pagina com’è, senza comporla. Qui «manca» vale sempre. */
  {
    const esito: Esito = p.anteprima ? "bene" : m.incompleta ? "non-misurato" : "da-sistemare";
    voci.push({
      id: "anteprima", esito,
      titolo: p.anteprima ? "Il link condiviso ha la sua immagine" : esito === "da-sistemare" ? "Il link condiviso non ha un’immagine scelta" : "Immagine del link condiviso",
      fatto: p.anteprima ? "La pagina indica quale immagine mostrare quando qualcuno manda il link."
        : esito === "da-sistemare" ? "La pagina non indica quale immagine mostrare su WhatsApp e Facebook." : nonLetto,
      perche: "Quando un cliente ti consiglia a un amico su WhatsApp, un link con la foto si nota molto di più.",
    });
  }

  /* 9. Foto */
  {
    const { foto, fotoSenzaTesto: senza } = p;
    const bene = foto > 0 && senza / foto <= 0.1;
    const esito: Esito = foto === 0 || m.incompleta || (m.disegnataNelBrowser && bene) ? "non-misurato" : bene ? "bene" : "da-sistemare";
    const contate = foto === 1 ? "L’unica immagine della pagina" : `${senza} immagini su ${foto}`;
    voci.push({
      id: "foto", esito,
      titolo: esito === "bene" ? "Le foto sono descritte" : esito === "da-sistemare" ? "Foto senza descrizione" : "Descrizione delle foto",
      fatto: esito === "non-misurato" ? (m.disegnataNelBrowser || m.incompleta ? nonLetto : "Non abbiamo trovato foto da controllare in questa pagina.")
        : senza === 0 ? (foto === 1 ? "L’unica immagine della pagina ha la sua descrizione." : `Tutte le ${foto} immagini hanno la descrizione prevista.`)
          : senza === 1 && foto > 1 ? `Manca la descrizione a 1 immagine su ${foto}.`
            : foto === 1 ? `${contate} non ha una descrizione.` : `${contate} non hanno una descrizione.`,
      perche: "La descrizione aiuta Google a capire cosa mostri e permette a chi non vede di farsela leggere.",
    });
  }

  return voci;
}

/* ───────────── Il controllo completo ───────────── */

/** Chi arriva da http://… viene portato alla versione protetta? */
async function provaHttp(partenza: URL, signal: AbortSignal): Promise<boolean | null> {
  const limite = AbortSignal.any([signal, AbortSignal.timeout(TEMPO_PROVA_HTTP)]);
  let url = new URL(partenza);
  url.protocol = "http:";
  try {
    for (let salto = 0; salto <= RIMANDI_MAX; salto++) {
      const { res } = await chiedi(url, await risolviPubblico(url.hostname, limite), limite);
      res.destroy();
      const verso = rimando(res, url);
      if (!verso) return (res.statusCode ?? 0) < 400 ? false : null;
      if (verso.protocol === "https:") return true;
      url = verso;
    }
  } catch {
    /* porta chiusa o troppo lenta: non lo sappiamo */
  }
  return null;
}

const irraggiungibile = (testo: string) => new ErroreControllo("irraggiungibile", testo);

export async function controllaSito(
  indirizzo: string,
  opzioni: { signal?: AbortSignal; passo?: (testo: string) => void } = {},
): Promise<Risultato> {
  const passo = opzioni.passo ?? (() => {});
  const scadenza = AbortSignal.timeout(TEMPO_TOTALE);
  const signal = opzioni.signal ? AbortSignal.any([opzioni.signal, scadenza]) : scadenza;
  // chiude anche la prova parallela quando il controllo finisce prima
  const finito = new AbortController();

  try {
    passo("Cerchiamo il tuo sito in rete");
    const base = await verificaIndirizzo(indirizzo, signal);
    const partenza = base.url;
    partenza.protocol = "https:";
    partenza.port = "";
    const provaParallela = provaHttp(partenza, AbortSignal.any([signal, finito.signal]));

    let url = partenza;
    let ips = base.ips;
    passo("Apriamo la pagina, come farebbe un cliente");

    for (let salto = 0; ; salto++) {
      let risposta: Risposta;
      try {
        risposta = await chiedi(url, ips, signal);
      } catch (errore) {
        // il primo tentativo è sempre protetto: se non c’è proprio, si prova quello senza lucchetto
        if (salto > 0 || signal.aborted || errore instanceof ErroreControllo) throw errore;
        passo("La versione protetta non risponde, proviamo quella senza lucchetto");
        url = new URL(url);
        url.protocol = "http:";
        risposta = await chiedi(url, ips, signal);
      }
      const { res } = risposta;
      // finché nessuno legge il corpo, un errore tardivo non deve far cadere il server
      res.on("error", () => {});

      const segui = async (verso: URL) => {
        res.destroy();
        if (salto >= RIMANDI_MAX) throw irraggiungibile("Il sito continua a rimandare da un indirizzo all’altro, senza arrivare a una pagina.");
        if (verso.hostname !== url.hostname) passo(`Il sito ci porta su ${verso.hostname}, lo seguiamo`);
        try {
          ips = await risolviPubblico(verso.hostname, signal);
        } catch (errore) {
          throw signal.aborted ? errore : irraggiungibile(TESTO_RIMANDO);
        }
        url = verso;
      };

      let verso: URL | null;
      try {
        verso = rimando(res, url);
      } catch (errore) {
        res.destroy();
        throw errore;
      }
      if (verso) {
        await segui(verso);
        continue;
      }

      const stato = res.statusCode ?? 0;
      if (stato !== 200) {
        res.destroy();
        if ([202, 401, 403, 405, 406, 429, 503].includes(stato)) {
          throw new ErroreControllo("bloccato", "Il sito c’è, ma non ha fatto entrare il nostro controllo automatico. Succede quando ha una protezione attiva o è in manutenzione.");
        }
        throw irraggiungibile(stato === 404 ? "Il sito risponde, ma dice che questa pagina non esiste (errore 404)." : `Il sito risponde con un errore (numero ${stato}).`);
      }
      const tipo = res.headers["content-type"] ?? "";
      if (!/^\s*text\/html\b/i.test(tipo)) {
        res.destroy();
        throw new ErroreControllo("indirizzo", "Questo indirizzo non porta a una pagina web. Prova con quello della pagina iniziale.");
      }

      passo("Leggiamo titolo, contatti e foto");
      const { corpo, troncato } = await leggiCorpo(res);
      const pagina = leggiHtml(decodifica(corpo, tipo));
      const quasiVuota = pagina.caratteriTesto < 200;
      if (pagina.portaA && quasiVuota) {
        await segui(destinazione(pagina.portaA, url));
        continue;
      }

      passo("Controlliamo il lucchetto");
      const portaAlSicuro = url.protocol === "https:" ? await provaParallela : null;
      const disegnataNelBrowser = quasiVuota && pagina.script > 0;
      const voci = componiVoci({
        pagina,
        incompleta: troncato,
        disegnataNelBrowser,
        finaleSicuro: url.protocol === "https:",
        erroreCertificato: risposta.erroreCertificato,
        giorniCertificato: risposta.giorniCertificato,
        portaAlSicuro,
        attesaMs: risposta.attesaMs,
        noindex: pagina.noindex || noindexDaIntestazione(res.headers["x-robots-tag"]),
      });
      return {
        sito: url.hostname.replace(/^www\./, ""),
        voci,
        accese: voci.filter((v) => v.esito === "bene").length,
        misurate: voci.filter((v) => v.esito !== "non-misurato").length,
        disegnataNelBrowser,
      };
    }
  } catch (errore) {
    if (errore instanceof ErroreControllo) throw errore;
    if (scadenza.aborted) throw irraggiungibile("Dopo 9 secondi il sito non aveva ancora finito di rispondere.");
    throw irraggiungibile("Il sito non risponde: la connessione non si apre.");
  } finally {
    finito.abort();
  }
}

/* ───────────── Ingresso delle due API ───────────── */

/** Quante richieste al minuto per visitatore. In memoria: vale per ogni copia attiva del server. */
export function creaLimite(massimo: number, finestraMs = 60_000) {
  const visite = new Map<string, number[]>();
  return (chi: string, adesso = Date.now()): boolean => {
    const recenti = (visite.get(chi) ?? []).filter((t) => adesso - t < finestraMs);
    if (recenti.length >= massimo) return false;
    recenti.push(adesso);
    visite.delete(chi);
    visite.set(chi, recenti);
    // la mappa non cresce all’infinito: escono i più vecchi
    if (visite.size > 5_000) visite.delete(visite.keys().next().value!);
    return true;
  };
}

export function chiChiama(request: Request): string {
  const h = request.headers;
  return h.get("x-real-ip")?.trim() || h.get("x-forwarded-for")?.split(",")[0].trim() || "sconosciuto";
}

/** Legge { indirizzo } dal corpo JSON. Se qualcosa non va restituisce il numero di errore HTTP. */
export async function leggiRichiesta(request: Request): Promise<{ indirizzo: string } | { stato: 400 | 403 | 413 | 415 }> {
  if (request.headers.get("sec-fetch-site") === "cross-site") return { stato: 403 };
  if (!/^application\/json\s*(;|$)/i.test(request.headers.get("content-type") ?? "")) return { stato: 415 };
  const MAX = 2_048;
  if (Number(request.headers.get("content-length") ?? 0) > MAX) return { stato: 413 };
  const lettore = request.body?.getReader();
  if (!lettore) return { stato: 400 };
  const pezzi: Uint8Array[] = [];
  let totale = 0;
  try {
    for (;;) {
      const { done, value } = await lettore.read();
      if (done) break;
      totale += value.length;
      if (totale > MAX) {
        await lettore.cancel();
        return { stato: 413 };
      }
      pezzi.push(value);
    }
    const dati: unknown = JSON.parse(Buffer.concat(pezzi).toString("utf8"));
    const indirizzo = (dati as { indirizzo?: unknown } | null)?.indirizzo;
    return typeof indirizzo === "string" ? { indirizzo } : { stato: 400 };
  } catch {
    return { stato: 400 };
  }
}
