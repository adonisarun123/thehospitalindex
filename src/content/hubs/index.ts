import type { HubPage } from "@/content/types";
import { hubs as week2026w48 } from "./2026-w48";
import { hubs as week2026w49 } from "./2026-w49";
import { hubs as week2026w50 } from "./2026-w50";
import { hubs as week2026w51 } from "./2026-w51";
import { hubs as week2026w52 } from "./2026-w52";
import { hubs as week2026w53 } from "./2026-w53";

/**
 * Every reviewed hub page. Each weekly batch lives in its own file named by
 * ISO week (YYYY-wNN) so a pull request touches one new file plus this list.
 */
export const hubPages: HubPage[] = [...week2026w48, ...week2026w49, ...week2026w50, ...week2026w51, ...week2026w52, ...week2026w53];

export function hubPath(h: HubPage): string {
  const base = `/hospitals/${h.state}/${h.city}`;
  if (h.kind === "city") return base;
  return `${base}/${h.kind === "city-specialty" ? "specialty" : "service"}/${h.taxon}`;
}

const byPath = new Map(hubPages.map((h) => [hubPath(h), h]));

export const getHubPage = (path: string) => byPath.get(path);

export const hubWordCount = (h: HubPage) => h.guidance.split(/\s+/).filter(Boolean).length;
