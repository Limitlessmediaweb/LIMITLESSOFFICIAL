/**
 * La via all'ora blu, dal vivo.
 * Tre immagini della stessa scena (crepuscolo, luce dell'insegna, luce dell'interno) vengono sommate come si somma la luce vera:
 * così insegna e vetrina si accendono una alla volta. Il nome scritto da chi visita diventa l'insegna,
 * illumina il muro e si specchia nelle pozzanghere. WebGL scritto a mano: nessuna libreria da scaricare.
 */
export type Vista = "desktop" | "mobile";

/** Misure stampate da scripts/scena/via.py: rettangolo dell'insegna e linea del suolo, in frazioni dell'immagine. */
export const MISURE: Record<Vista, { w: number; h: number; insegna: [number, number, number, number]; suolo: number; fuoco: [number, number] }> = {
  desktop: { w: 1920, h: 1080, insegna: [0.49712, 0.31924, 0.85775, 0.41366], suolo: 0.76936, fuoco: [0.78, 0.62] },
  mobile: { w: 860, h: 1854, insegna: [0.07141, 0.37627, 0.92859, 0.43481], suolo: 0.65535, fuoco: [0.5, 0.36] },
};

/** Come `object-fit: cover`, con il punto da non tagliare. Restituisce la parte visibile dell'immagine: x, y, larghezza, altezza (0-1). */
export function ritaglio(vista: Vista, larghezza: number, altezza: number): [number, number, number, number] {
  const m = MISURE[vista];
  const ri = m.w / m.h;
  const rv = larghezza / Math.max(1, altezza);
  if (rv > ri) {
    const h = ri / rv;
    return [0, (1 - h) * m.fuoco[1], 1, h];
  }
  const w = rv / ri;
  return [(1 - w) * m.fuoco[0], 0, w, 1];
}

const VERT = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }`;

const FRAG = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform sampler2D sera, insegna, interno, mappa, testo;
uniform vec4 taglio, rett; uniform vec3 scala; uniform vec2 punta, misura; uniform float suolo, tempo, luceIns, luceInt, lettere;
vec3 lin(vec3 c, float s){ return pow(c, vec3(2.2)) * s; }
float caso(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
/* gocce rade che cadono nelle pozzanghere: anelli che si allargano e si spengono */
vec2 onde(vec2 q){
  vec2 r = vec2(0.);
  for (int i=0;i<3;i++){
    float fi=float(i); float t = tempo*.32 + fi*.37; float giro=floor(t), f=fract(t);
    vec2 g = floor(q*1.1 + fi*7.3); vec2 c = vec2(caso(g+giro), caso(g+giro+19.7))*.6+.2;
    vec2 d = fract(q*1.1 + fi*7.3)-c; float l=length(d)+1e-4;
    float a = sin((l-f*.55)*52.)*smoothstep(.09,.0,abs(l-f*.55))*(1.-f)*(1.-f);
    r += d/l*a;
  }
  return r;
}
vec4 scritta(vec2 uv){
  /* il foglio con la scritta è più largo e più alto dell'insegna, per dare spazio all'alone */
  vec2 c = (rett.xy+rett.zw)*.5, m = (rett.zw-rett.xy)*vec2(1.3, 4.4);
  vec2 t = (uv-c)/m+.5;
  if (any(lessThan(t,vec2(0.)))||any(greaterThan(t,vec2(1.)))) return vec4(0.);
  return texture(testo,t);
}
vec3 curva(vec3 x){ x*=.8; return pow(clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.), vec3(1./2.2)); }
void main(){
  vec2 base = taglio.xy + v*taglio.zw;
  vec2 mp = texture(mappa, base).rg;
  /* profondità: ciò che è vicino si sposta di più. Il muro resta fermo, così l'insegna non trema */
  vec2 uv = base + punta*(mp.r-.62)*vec2(.018,.008);
  float acqua = texture(mappa, uv).g;
  vec2 q = vec2(uv.x*misura.x/misura.y*9., uv.y>suolo ? 5./(uv.y-suolo+.12) : 0.);
  vec2 o1 = uv.y>suolo ? onde(q)*acqua*.0022 : vec2(0.);
  uv += o1;
  vec3 c = lin(texture(sera,uv).rgb,scala.x);
  vec3 li = lin(texture(insegna,uv).rgb,scala.y), ln = lin(texture(interno,uv).rgb,scala.z);
  c += li*luceIns + ln*luceInt;
  vec3 caldo = vec3(1.,.63,.27);
  vec4 s = scritta(uv);
  /* spessore delle lettere e ombra sulla fascia */
  float bordo = scritta(uv-vec2(.0009,.0016)).r;
  c = mix(c, c*.35, bordo*(1.-s.r)*lettere);
  vec3 spenta = vec3(.085,.10,.15) + li*.25*luceIns;
  vec3 accesa = mix(vec3(1.,.70,.36)*2.6, vec3(1.,.90,.70)*5.5, smoothstep(.55,1.,s.r));
  c = mix(c, mix(spenta, accesa, luceIns), s.r*lettere);
  c += caldo*(s.g*.55*(1.-s.r) + s.b*.42)*luceIns*lettere;
  if (uv.y>suolo){
    float f = uv.y-suolo;
    vec2 m = vec2(uv.x, 2.*suolo-uv.y)+o1*4.;
    vec4 r = scritta(m)*.5 + scritta(m+vec2(.0,.0035))*.25 + scritta(m-vec2(.0,.0035))*.25;
    c += (vec3(1.,.78,.48)*r.r*1.5 + caldo*(r.g*.5+r.b*.12))*acqua*luceIns*lettere;
    /* sul porfido la luce si allunga: segue i luccichii già presenti nella scena */
    float st = scritta(vec2(uv.x, (rett.y+rett.w)*.5)).b;
    c += li*st*1.6*luceIns*lettere*(1.-acqua);
  }
  vec3 fin = curva(c);
  o = vec4(fin + (caso(gl_FragCoord.xy+fract(tempo))-.5)/255.*1.6, 1.);
}`;

export type Scritta = { testo: string; famiglia: string; peso: number; spaziatura?: number; scala?: number };

/** Disegna il nome in tre versioni nello stesso foglio: netta (rosso), alone stretto (verde), alone largo (blu). */
function disegnaScritta(tela: HTMLCanvasElement, s: Scritta, rapporto: number) {
  const W = tela.width;
  const H = tela.height;
  const g = tela.getContext("2d", { willReadFrequently: false })!;
  g.globalCompositeOperation = "source-over";
  g.fillStyle = "#000";
  g.fillRect(0, 0, W, H);
  const larg = (W / 1.3) * 0.9; // spazio utile sull'insegna
  const alt = (H / 4.4) * 0.8;
  // i pixel del foglio non sono quadrati sull'insegna: si corregge prima di scrivere
  const sx = (W / 1.3 / (H / 4.4)) / rapporto;
  const prova = 100;
  const font = (px: number) => `${s.peso} ${px}px ${s.famiglia}`;
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  const spazia = (px: number) => {
    if ("letterSpacing" in g) (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${(s.spaziatura ?? 0) * px}px`;
  };
  g.font = font(prova);
  spazia(prova);
  const m = g.measureText(s.testo || " ");
  const altezza = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent || prova;
  const px = Math.min((larg / (m.width * sx)) * prova, (alt / altezza) * prova, alt * 0.98 * (s.scala ?? 1));
  g.font = font(px);
  spazia(px);
  const r = g.measureText(s.testo || " ");
  const y = H / 2 + (r.actualBoundingBoxAscent - r.actualBoundingBoxDescent) / 2;
  const scrivi = (colore: string, sfoca: number, volte: number) => {
    g.save();
    g.globalCompositeOperation = "lighter";
    g.translate(W / 2, 0);
    g.scale(sx, 1);
    if (sfoca) {
      // l'ombra di un testo disegnato fuori dal foglio è un testo sfocato: funziona in tutti i browser
      g.shadowColor = colore;
      g.shadowBlur = sfoca;
      g.shadowOffsetX = W * 2 * sx;
      g.fillStyle = "#000";
      for (let i = 0; i < volte; i++) g.fillText(s.testo, (-W * 2 * sx) / sx, y);
    } else {
      g.fillStyle = colore;
      g.fillText(s.testo, 0, y);
    }
    g.restore();
  };
  scrivi("#00f", H * 0.24, 3);
  scrivi("#0f0", H * 0.05, 1);
  scrivi("#f00", 0, 1);
}

export type Motore = {
  scrivi: (s: Scritta) => void;
  accendi: () => void;
  spegni: () => void;
  punta: (x: number, y: number) => void;
  distruggi: () => void;
};

/** Un respiro tra un lavoro e l’altro, così la pagina non si blocca mai. */
const respiro = () => new Promise<void>((r) => setTimeout(r, 16));

export async function avviaScena(
  tela: HTMLCanvasElement,
  opzioni: { vista: Vista; base: string; scale: [number, number, number]; ferma: boolean; accesa: boolean; prima: Scritta; alPrimoQuadro: () => void; segnale: AbortSignal },
): Promise<Motore | null> {
  const { vista, base, scale, ferma, segnale } = opzioni;
  // senza una scheda grafica vera la scena bloccherebbe la pagina: in quel caso si usa la versione ferma
  const gl = tela.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
  if (!gl) return null;
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const scheda = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(scheda)) {
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return null;
  }
  const m = MISURE[vista];

  const carica = async (nome: string) => {
    const r = await fetch(`${base}/${vista}-${nome}.avif`, { signal: segnale });
    if (!r.ok) throw new Error(nome);
    return createImageBitmap(await r.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
  };
  const immagini = await Promise.all(["sera", "insegna", "interno", "mappa"].map(carica));
  if (segnale.aborted) return null;

  const compila = (tipo: number, testo: string) => {
    const s = gl.createShader(tipo)!;
    gl.shaderSource(s, testo);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram()!;
  const vs = compila(gl.VERTEX_SHADER, VERT);
  const fs = compila(gl.FRAGMENT_SHADER, FRAG);
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  // la scheda prepara la scena per conto suo: intanto la pagina resta libera di rispondere
  const parallela = gl.getExtension("KHR_parallel_shader_compile");
  while (parallela && !gl.isContextLost() && !gl.getProgramParameter(prog, parallela.COMPLETION_STATUS_KHR)) {
    await respiro();
    if (segnale.aborted) return null;
  }
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.error("scena:", gl.getShaderInfoLog(fs) || gl.getProgramInfoLog(prog));
    return null;
  }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const ap = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(ap);
  gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);

  const u = (n: string) => gl.getUniformLocation(prog, n);
  const prepara = (i: number) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, val] of [
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, val);
  };
  for (const [i, n] of ["sera", "insegna", "interno", "mappa"].entries()) {
    await respiro();
    if (segnale.aborted) return null;
    prepara(i);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, immagini[i]);
    immagini[i].close();
    gl.uniform1i(u(n), i);
  }
  prepara(4);
  gl.uniform1i(u("testo"), 4);
  gl.uniform4fv(u("rett"), m.insegna);
  gl.uniform3fv(u("scala"), scale);
  gl.uniform1f(u("suolo"), m.suolo);
  gl.uniform2f(u("misura"), m.w, m.h);
  gl.uniform1f(u("lettere"), 1);
  const L = { taglio: u("taglio"), punta: u("punta"), tempo: u("tempo"), ins: u("luceIns"), int: u("luceInt") };

  const foglio = document.createElement("canvas");
  foglio.width = vista === "desktop" ? 2048 : 1024;
  foglio.height = foglio.width / 4;
  const rapporto = ((m.insegna[2] - m.insegna[0]) * m.w) / ((m.insegna[3] - m.insegna[1]) * m.h);

  let inizio = -1; // istante in cui si è premuto l'interruttore
  let ins = opzioni.accesa ? 1 : 0;
  let int = opzioni.accesa ? 1 : 0;
  let mira: "su" | "giu" | null = null;
  let px = 0,
    py = 0,
    tx = 0,
    ty = 0;
  let quadro = 0;
  let visibile = true;
  let ultimo = 0;
  let detto = false;

  const misura = () => {
    const d = Math.min(window.devicePixelRatio || 1, vista === "desktop" ? 1.5 : 2);
    const w = Math.round(tela.clientWidth * d);
    const h = Math.round(tela.clientHeight * d);
    if (tela.width !== w || tela.height !== h) {
      tela.width = w;
      tela.height = h;
      gl.viewport(0, 0, w, h);
    }
    gl.uniform4fv(L.taglio, ritaglio(vista, tela.clientWidth, tela.clientHeight));
  };

  const dolce = (a: number, b: number, x: number) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  /** L'accensione: due esitazioni del neon, poi luce piena; la vetrina segue. Meno di tre lampi, per chi è sensibile alla luce. */
  const luci = (t: number) => {
    const i = t < 0.09 ? 0.75 * dolce(0, 0.05, t) : t < 0.3 ? 0.08 : t < 0.42 ? 0.6 : t < 0.62 ? 0.18 : 0.18 + 0.82 * dolce(0.62, 1.25, t);
    return [i, dolce(0.95, 2.3, t)];
  };

  const disegna = (ora: number) => {
    gl.uniform2f(L.punta, px, py);
    gl.uniform1f(L.tempo, ferma ? 0.2 : (ora / 1000) % 3600);
    gl.uniform1f(L.ins, ins);
    gl.uniform1f(L.int, int);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!detto) {
      detto = true;
      opzioni.alPrimoQuadro();
    }
  };
  const ciclo = (ora: number) => {
    quadro = 0;
    if (!visibile || document.hidden) return;
    const passo = Math.min(60, ora - ultimo);
    const inMoto = mira !== null || Math.abs(tx - px) + Math.abs(ty - py) > 0.002;
    // a riposo bastano 30 quadri al secondo: l'acqua si muove piano e il telefono non si scalda
    if (inMoto || passo >= 31) {
      ultimo = ora;
      if (mira === "su") {
        if (inizio < 0) inizio = ora;
        const t = (ora - inizio) / 1000;
        [ins, int] = luci(t);
        if (t > 2.4) {
          mira = null;
          ins = int = 1;
        }
      } else if (mira === "giu") {
        ins = Math.max(0, ins - passo / 160);
        int = Math.max(0.12, int - passo / 420);
        if (ins === 0 && int === 0.12) mira = null;
      }
      px += (tx - px) * 0.07;
      py += (ty - py) * 0.07;
      disegna(ora);
    }
    richiedi();
  };
  const richiedi = () => {
    if (!quadro && !ferma) quadro = requestAnimationFrame(ciclo);
  };
  const subito = () => {
    if (ferma) disegna(0);
    else richiedi();
  };

  const oss = new ResizeObserver(() => {
    misura();
    disegna(performance.now());
  });
  oss.observe(tela);
  const vis = new IntersectionObserver(([e]) => {
    visibile = e.isIntersecting;
    if (visibile) richiedi();
  });
  vis.observe(tela);
  const torna = () => richiedi();
  document.addEventListener("visibilitychange", torna);

  const scrivi = (s: Scritta) => {
    disegnaScritta(foglio, s, rapporto);
    gl.activeTexture(gl.TEXTURE4);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, foglio);
    subito();
  };
  misura();
  scrivi(opzioni.prima);

  return {
    scrivi,
    accendi() {
      if (ferma) {
        ins = int = 1;
        disegna(0);
        return;
      }
      mira = "su";
      inizio = -1;
      richiedi();
    },
    spegni() {
      if (ferma) return;
      mira = "giu";
      richiedi();
    },
    punta(x, y) {
      tx = x;
      ty = y;
      richiedi();
    },
    distruggi() {
      cancelAnimationFrame(quadro);
      oss.disconnect();
      vis.disconnect();
      document.removeEventListener("visibilitychange", torna);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
