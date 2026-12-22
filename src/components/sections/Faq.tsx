import { Domande } from "@/components/brand/Domande";
import { Sezione } from "@/components/brand/Sezione";
import type { Faq as FaqItem } from "@/data/faq";

/** Sezione di domande frequenti, con lo schema di tutte le altre sezioni. */
export function FaqList({
  items,
  title = "Domande frequenti",
  headingLevel = "h2",
  tono,
}: {
  items: readonly FaqItem[];
  title?: string;
  headingLevel?: "h2" | "h3";
  tono?: "bianco" | "nebbia";
}) {
  return (
    <Sezione titolo={title} livello={headingLevel} tono={tono}>
      <Domande items={items} />
    </Sezione>
  );
}
