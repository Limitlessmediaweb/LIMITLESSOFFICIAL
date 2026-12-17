import Link from "next/link";
import type { ComponentProps } from "react";
import { PRENOTA_URL } from "@/data/nav";

/** Voce di menu: /prenota porta al calendario, fuori da questo sito, quindi serve un link normale. */
export function NavLink({ href, ...p }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  if (href === PRENOTA_URL) return <a href={href} onClick={p.onClick} className={p.className}>{p.children}</a>;
  return <Link href={href} {...p} />;
}
