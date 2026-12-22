import { T } from "@/components/ui/T";

/** Domande e risposte con <details>: si aprono al tocco, senza script. */
export function Domande({ items }: { items: readonly { q: string; a: string }[] }) {
  return (
    <div className="border-t border-line">
      {items.map((f) => (
        <details key={f.q} className="domanda border-b border-line">
          <summary>{f.q}</summary>
          <p className="lettura pb-6 text-fg-muted">
            <T>{f.a}</T>
          </p>
        </details>
      ))}
    </div>
  );
}
