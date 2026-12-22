import { clean } from "@/lib/placeholder";

/**
 * Nome di un lavoro come lo si scrive in pagina: senza segnaposto e senza tutto maiuscolo
 * (BRAND.md 3.3: in maiuscolo c’è solo la scritta LIMITLESS). «NÒTTEA» diventa «Nòttea».
 * I dati restano com’erano, perché titoli e dati strutturati li leggono da lì.
 */
export function nomeLavoro(nome: string) {
  const n = clean(nome);
  return n.length > 1 && n === n.toUpperCase() ? n[0] + n.slice(1).toLowerCase() : n;
}

/** Il settore dentro una frase: iniziale minuscola. */
export function settoreInFrase(settore: string) {
  const s = clean(settore);
  return s ? s[0].toLowerCase() + s.slice(1) : s;
}
