import "server-only";
import { POLICY } from "@/lib/policy";
import { countIndexable } from "@/lib/queries/branches";
import { getHubStats } from "@/lib/queries/related";
import { resolveChild, resolveState } from "@/lib/routes/geo";
import { buildListingRoute } from "@/lib/routes/listing-route";
import { getInsurer } from "@/lib/schemes";
import { urls } from "@/lib/urls";

/**
 * City-insurer hubs: published branches in a town that are on an insurer's own
 * published cashless network list, inside the payer refresh window. The same
 * contract as the city-scheme hubs, and the same indexing threshold.
 */
export const cityInsurerRoute = buildListingRoute<{ state: string; city: string; insurer: string }>(async (p) => {
  const insurer = getInsurer(p.insurer);
  const s = await resolveState(p.state);
  if (!s || !insurer) return { kind: "missing" };
  if ("redirectStateSlug" in s) return { kind: "redirect", to: urls.cityInsurer(s.redirectStateSlug, p.city, insurer.slug) };
  const c = await resolveChild("settlement", s.state.id, p.city);
  if (!c) return { kind: "missing" };
  if ("redirectSlug" in c) return { kind: "redirect", to: urls.cityInsurer(s.state.slug, c.redirectSlug, insurer.slug) };

  const city = c.geo;
  const [indexable, stats] = await Promise.all([
    countIndexable({ scope: { settlementId: city.id }, payerCodes: [insurer.code] }),
    getHubStats({ settlementId: city.id, payerCode: insurer.code }),
  ]);
  const basePath = urls.cityInsurer(s.state.slug, city.slug, insurer.slug);
  return {
    kind: "ok",
    d: {
      basePath,
      heading: `${insurer.name} cashless network hospitals in ${city.name}`,
      title: `${insurer.name} Cashless Network Hospitals in ${city.name}`,
      description: (total) =>
        `${total} hospital ${total === 1 ? "branch" : "branches"} in ${city.name} on the published ${insurer.registerName} (${insurer.longName}), with the date the list was last checked.`,
      crumbs: [
        { name: "Hospitals in India", href: urls.country() },
        { name: s.state.name, href: urls.state(s.state.slug) },
        { name: city.name, href: urls.city(s.state.slug, city.slug) },
        { name: insurer.name, href: basePath },
      ],
      input: { scope: { settlementId: city.id }, lockedPayerCode: insurer.code },
      hub: {
        indexableBranches: indexable,
        minBranches: POLICY.index.taxonomyHubMinBranches,
        context: null,
        summary: { stats, place: city.name, subject: `hospital branches on the ${insurer.name} cashless network` },
      },
      showFilters: { specialty: true, locality: false },
      fallbackLinks: [
        { href: urls.city(s.state.slug, city.slug), label: `All hospitals in ${city.name}` },
        { href: urls.insurer(insurer.slug), label: `${insurer.name} network hospitals in other cities` },
      ],
    },
  };
});
