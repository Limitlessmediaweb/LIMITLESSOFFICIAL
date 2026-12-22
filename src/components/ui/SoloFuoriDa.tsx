"use client";

import { usePathname } from "next/navigation";

/** Mostra il contenuto su tutte le pagine tranne quelle elencate. */
export function SoloFuoriDa({ pagine, children }: { pagine: string[]; children: React.ReactNode }) {
  const path = usePathname();
  if (pagine.includes(path)) return null;
  return <>{children}</>;
}
