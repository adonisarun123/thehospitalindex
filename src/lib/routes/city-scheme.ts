import "server-only";
import { POLICY } from "@/lib/policy";
import { countIndexable } from "@/lib/queries/branches";
import { getHubStats } from "@/lib/queries/related";
import { resolveChild, resolveState } from "@/lib/routes/geo";
import { buildListingRoute } from "@/lib/routes/listing-route";
import { getScheme } from "@/lib/schemes";
import { urls } from "@/lib/urls";

/**
 * City-scheme hubs: published branches in a town with a current empanelment read
 * from the scheme's own register. Same contract as the other listing routes; the
 * hub is indexable on its data summary at the taxonomy-hub threshold.
 */
export const citySchemeRoute = buildListingRoute<{ state: string; city: string; scheme: string }>(async (p) => {
  const scheme = getScheme(p.scheme);
  const s = await resolveState(p.state);
  if (!s || !scheme) return { kind: "missing" };
  if ("redirectStateSlug" in s) return { kind: "redirect", to: urls.cityScheme(s.redirectStateSlug, p.city, scheme.slug) };
  const c = await resolveChild("settlement", s.state.id, p.city);
  if (!c) return { kind: "missing" };
  if ("redirectSlug" in c) return { kind: "redirect", to: urls.cityScheme(s.state.slug, c.redirectSlug, scheme.slug) };

  const city = c.geo;
  const [indexable, stats] = await Promise.all([
    countIndexable({ scope: { settlementId: city.id }, payerCodes: [scheme.code] }),
    getHubStats({ settlementId: city.id, payerCode: scheme.code }),
  ]);
  const basePath = urls.cityScheme(s.state.slug, city.slug, scheme.slug);
  return {
    kind: "ok",
    d: {
      basePath,
      heading: `${scheme.name} empanelled hospitals in ${city.name}`,
      title: `${scheme.name} Empanelled Hospitals in ${city.name}`,
      description: (total) =>
        `${total} hospital ${total === 1 ? "branch" : "branches"} in ${city.name} on the current ${scheme.registerName}${scheme.longName ? ` (${scheme.longName})` : ""}, with the validity of each empanelment and the date it was last checked.`,
      crumbs: [
        { name: "Hospitals in India", href: urls.country() },
        { name: s.state.name, href: urls.state(s.state.slug) },
        { name: city.name, href: urls.city(s.state.slug, city.slug) },
        { name: scheme.name, href: basePath },
      ],
      input: { scope: { settlementId: city.id }, lockedPayerCode: scheme.code },
      hub: {
        indexableBranches: indexable,
        minBranches: POLICY.index.taxonomyHubMinBranches,
        context: null,
        summary: { stats, place: city.name, subject: `hospital branches empanelled under ${scheme.name}` },
      },
      showFilters: { specialty: true, locality: false },
      fallbackLinks: [
        { href: urls.city(s.state.slug, city.slug), label: `All hospitals in ${city.name}` },
        { href: urls.scheme(scheme.slug), label: `${scheme.name} hospitals in other cities` },
      ],
    },
  };
});
