"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, Phone, X } from "lucide-react";
import { azienda, telHref } from "@/data/azienda";
import { NAV } from "@/data/nav";
import { cn } from "@/lib/cn";
import { Logo } from "./Logo";

/** Intestazione: ferma in alto. Bianca nelle pagine interne; in home sta sulla scena e diventa Notte appena si scorre. */
export function Header() {
  const path = usePathname();
  // il menu resta aperto solo sulla pagina in cui è stato aperto: cambiando pagina si chiude
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === path;
  const chiudi = () => setOpenAt(null);
  const bottone = useRef<HTMLButtonElement>(null);

  // con il menu aperto il resto della pagina è inerte: il focus resta nel menu
  useEffect(() => {
    const altri = [document.getElementById("contenuto"), document.querySelector("footer"), document.querySelector('aside[aria-label="Contatto rapido"]')];
    altri.forEach((el) => el && ((el as HTMLElement).inert = open));
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      altri.forEach((el) => el && ((el as HTMLElement).inert = false));
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpenAt(null);
      // il fuoco torna sul pulsante che ha aperto il menu
      bottone.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const home = path === "/";
  const [scesa, setScesa] = useState(false);
  useEffect(() => {
    if (!home) return;
    const guarda = () => setScesa(window.scrollY > 24);
    guarda();
    window.addEventListener("scroll", guarda, { passive: true });
    return () => window.removeEventListener("scroll", guarda);
  }, [home]);

  const corrente = (href: string) => (path === href || path.startsWith(`${href}/`) ? "page" : undefined);

  return (
    <header
      className={cn("sticky top-0 z-[70] border-b", home ? "scuro transition-colors duration-200" : "border-line bg-bg")}
      style={home ? { background: scesa || open ? "var(--bg)" : "transparent", borderColor: scesa || open ? "var(--line)" : "transparent" } : undefined}
    >
      <div className="wrap flex h-16 items-center justify-between gap-6 lg:h-[4.5rem]">
        <Link href="/" className="-m-2 p-2" aria-label="LIMITLESS, vai alla home" onClick={chiudi}>
          <Logo />
        </Link>

        <nav aria-label="Principale" className="hidden items-center gap-8 lg:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={corrente(n.href)} className="voce-menu py-2 text-sm font-medium">
              {n.label}
            </Link>
          ))}
        </nav>

        <a href={telHref} className="hidden min-h-11 items-center gap-2 text-sm font-semibold lg:inline-flex">
          <Phone size={20} strokeWidth={1.75} aria-hidden />
          <span className="sr-only">Chiama </span>
          {azienda.telefonoBreve}
        </a>

        <button
          ref={bottone}
          type="button"
          className="-mr-2 inline-flex min-h-12 items-center gap-2 px-2 text-sm font-semibold lg:hidden"
          aria-expanded={open}
          aria-controls="menu-telefono"
          onClick={() => setOpenAt(open ? null : path)}
        >
          {open ? <X size={20} strokeWidth={1.75} aria-hidden /> : <Menu size={20} strokeWidth={1.75} aria-hidden />}
          <span>{open ? "Chiudi" : "Menu"}</span>
        </button>
      </div>

      <div id="menu-telefono" hidden={!open} className="fixed inset-x-0 bottom-0 top-16 overflow-y-auto overscroll-contain border-t border-line bg-bg lg:hidden">
        <nav aria-label="Menu" className="wrap righe pt-4">
          {[{ href: "/", label: "Home" }, ...NAV, { href: "/contatti", label: "Contatti" }].map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={n.href === "/" ? (path === "/" ? "page" : undefined) : corrente(n.href)}
              onClick={chiudi}
              className="block text-[1.375rem] leading-tight active:text-fg-muted aria-[current=page]:font-semibold"
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="wrap pb-10 pt-8">
          <a href={telHref} className="btn btn-accent w-full">
            <Phone size={20} strokeWidth={1.75} aria-hidden />
            <span>Chiama {azienda.telefonoBreve}</span>
          </a>
          <p className="mt-4 text-sm text-fg-muted">Ti risponde {azienda.titolare}, il titolare.</p>
        </div>
      </div>
    </header>
  );
}
