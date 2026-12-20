import type { MetadataRoute } from "next";
import { sitoSpot } from "@/data/progetti";
import { settori } from "@/data/settori";
import { lastmod } from "@/data/lastmod";
import { SITE_URL } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const statiche: { path: string; priority: number; freq: "weekly" | "monthly" | "yearly" }[] = [
    { path: "/", priority: 1, freq: "weekly" },
    { path: "/lavori", priority: 0.9, freq: "weekly" },
    { path: "/servizi", priority: 0.9, freq: "monthly" },
    { path: "/analisi-gratuita", priority: 0.9, freq: "monthly" },
    { path: "/hub", priority: 0.8, freq: "monthly" },
    { path: "/impianti", priority: 0.8, freq: "monthly" },
    { path: "/reparto", priority: 0.8, freq: "monthly" },
    { path: "/contatti", priority: 0.7, freq: "yearly" },
    { path: "/privacy", priority: 0.2, freq: "yearly" },
    { path: "/termini", priority: 0.2, freq: "yearly" },
  ];
  return [
    ...statiche.map((s) => ({ url: `${SITE_URL}${s.path === "/" ? "" : s.path}`, lastModified: lastmod(s.path), changeFrequency: s.freq, priority: s.priority })),
    ...sitoSpot.map((p) => ({ url: `${SITE_URL}/lavori/${p.slug}`, lastModified: lastmod(`/lavori/${p.slug}`), changeFrequency: "monthly" as const, priority: 0.8 })),
    // pagine servizio + settore: entrano solo quando Riccardo le approva (pubblica: true)
    ...settori.filter((s) => s.pubblica).map((s) => ({ url: `${SITE_URL}/settori/${s.slug}`, lastModified: lastmod(`/settori/${s.slug}`), changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}
