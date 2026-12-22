/** Impaginazione condivisa per privacy e termini. */
export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <article className="wrap apertura">
      <h1 className="text-display">{title}</h1>
      <p className="mt-6 text-sm text-fg-muted">Ultimo aggiornamento: {updated}</p>
      <div className="legal lettura mt-12 text-fg-muted">{children}</div>
    </article>
  );
}
