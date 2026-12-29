import Link from "next/link";
import { BranchCard } from "@/components/branch-card";
import { Breadcrumbs, type Crumb } from "@/components/breadcrumbs";
import { BrowseRail, type BrowseKey } from "@/components/browse-rail";
import { Filters } from "@/components/filters";
import { JsonLd } from "@/components/json-ld";
import { Pagination } from "@/components/pagination";
import type { Listing } from "@/lib/listing";
import { TRUST_LABEL } from "@/lib/policy";
import { breadcrumbLd, collectionLd } from "@/lib/schema-org";
import { withPage } from "@/lib/urls";

export type ListingViewProps = {
  basePath: string;
  heading: string;
  crumbs: Crumb[];
  listing: Listing;
  /** Reviewed local context or hub guidance; shown only when it exists. */
  context?: { text: string; reviewedAt?: string | null; owner?: string | null } | null;
  showFilters?: { specialty: boolean; locality: boolean };
  /** Links shown under an empty result (SRH-07): parent and adjacent locations. */
  fallbackLinks?: { href: string; label: string }[];
  /** Extra navigation rendered under the results (localities, specialty hubs). */
  children?: React.ReactNode;
  top?: React.ReactNode;
};

/** Which browse-menu entry a listing belongs under, read from its URL: a scheme or insurer hub, search (none), or a place. */
function browseKey(basePath: string): BrowseKey | undefined {
  const scheme = /\/scheme\/([^/]+)$/.exec(basePath);
  if (scheme) return `scheme:${scheme[1]}`;
  const insurer = /\/insurer\/([^/]+)$/.exec(basePath);
  if (insurer) return `insurer:${insurer[1]}`;
  return basePath.startsWith("/hospitals") ? "hospitals" : undefined;
}

export function ListingView(p: ListingViewProps) {
  const { listing } = p;
  const { result } = listing;
  const first = (result.page - 1) * result.pageSize + 1;
  const last = first + result.items.length - 1;
  const show = p.showFilters ?? { specialty: true, locality: false };
  const countText =
    result.total === 0
      ? "No hospitals match"
      : `${result.total} ${result.total === 1 ? "hospital branch" : "hospital branches"}${
          result.pageCount > 1 ? ` · showing ${first}–${last}` : ""
        }`;

  return (
    <>
      <JsonLd data={breadcrumbLd(p.crumbs)} />
      {result.items.length > 0 && !listing.hasFilters ? (
        <JsonLd
          data={collectionLd({
            name: p.heading,
            url: withPage(p.basePath, listing.query, result.page),
            items: result.items,
            offset: first - 1,
          })}
        />
      ) : null}

      <div className="border-b border-line bg-surface">
        <div className="wrap pt-4 pb-6">
          <Breadcrumbs items={p.crumbs} />
          <h1 className="h-page">{p.heading}</h1>
          {p.top}
          {p.context ? (
            <div className="mt-3 max-w-3xl">
              <p>{p.context.text}</p>
              {p.context.reviewedAt ? (
                <p className="meta mt-1">
                  Local context reviewed {p.context.reviewedAt.slice(0, 10)}
                  {p.context.owner ? ` by ${p.context.owner}` : ""}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      <div className="wrap">
      <div className="mt-6 grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        {/* §06: the browse menu, then a filter rail on wide screens; both are collapsible sheets below 1024px. */}
        <div className="grid content-start gap-4 lg:gap-6">
        <BrowseRail current={browseKey(p.basePath)} dense />
        <aside aria-label="Filters" className="lg:h-full">
          <details className="card p-4 lg:hidden">
            <summary className="flex min-h-11 cursor-pointer items-center font-semibold">
              Filters{listing.chips.length ? ` (${listing.chips.length} active)` : ""}
            </summary>
            <div className="mt-3">
              <Filters idPrefix="sheet" action={p.basePath} listing={listing} show={show} />
            </div>
          </details>
          <div className="card sticky top-20 hidden max-h-[calc(100vh-6rem)] overflow-y-auto p-4 lg:block">
            <h2 className="display mb-3 text-lg font-bold">Filters</h2>
            <Filters idPrefix="rail" action={p.basePath} listing={listing} show={show} />
          </div>
        </aside>
        </div>

        <section aria-labelledby="results-heading">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="results-heading" className="text-lg font-semibold" aria-live="polite">
              {countText}
            </h2>
          </div>

          {listing.chips.length > 0 ? (
            <ul className="mt-3 flex flex-wrap gap-2" aria-label="Active filters">
              {listing.chips.map((c) => (
                <li key={c.label}>
                  <Link
                    href={c.removeQuery ? `${p.basePath}?${c.removeQuery}` : p.basePath}
                    rel="nofollow"
                    className="chip min-h-11 gap-2 no-underline hover:border-teal"
                  >
                    {c.label}
                    <span aria-hidden="true">×</span>
                    <span className="sr-only">Remove filter</span>
                  </Link>
                </li>
              ))}
              <li>
                <Link href={clearHref(p.basePath, listing)} rel="nofollow" className="link inline-flex min-h-11 items-center px-2">
                  Clear filters
                </Link>
              </li>
            </ul>
          ) : null}

          {result.items.length > 0 ? (
            <ul className="mt-4 grid gap-4">
              {result.items.map((b) => (
                <li key={b.id}>
                  <BranchCard branch={b} headingLevel="h3" />
                </li>
              ))}
            </ul>
          ) : (
            <div className="card mt-4 p-6">
              <p className="font-semibold">
                {listing.hasFilters
                  ? "No published hospital branch matches these filters."
                  : "We have not published any hospital branches here yet."}
              </p>
              <p className="mt-2">
                {listing.hasFilters
                  ? "A filter only matches facts we have confirmed, so a hospital may offer a service we have not verified yet. Try removing a filter."
                  : "This is a gap in directory coverage, not a statement that there are no hospitals here."}
              </p>
              <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
                {listing.hasFilters ? (
                  <li>
                    <Link href={clearHref(p.basePath, listing)} className="link inline-flex min-h-11 items-center">
                      Clear filters
                    </Link>
                  </li>
                ) : null}
                {(p.fallbackLinks ?? []).map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="link inline-flex min-h-11 items-center">
                      {l.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/coverage" className="link inline-flex min-h-11 items-center">
                    About directory coverage
                  </Link>
                </li>
              </ul>
            </div>
          )}

          {result.items.length > 0 ? (
            <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-(--radius-card) bg-teal-tint px-4 py-3 text-sm">
              <span className="font-semibold">How to read the labels</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-1 font-medium text-teal-dark">
                <span aria-hidden="true">✓</span>
                {TRUST_LABEL.checked_against_source}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-tint px-2.5 py-1 font-medium text-amber-ink">
                <span aria-hidden="true">◦</span>
                {TRUST_LABEL.hospital_supplied}
              </span>
              <Link href="/sources" className="link ml-auto inline-flex min-h-11 items-center">
                How we source facts
              </Link>
            </p>
          ) : null}

          <Pagination base={p.basePath} query={listing.query} page={result.page} pageCount={result.pageCount} />
          {p.children}
        </section>
      </div>
      </div>
    </>
  );
}

function clearHref(basePath: string, listing: Listing): string {
  const keep = new URLSearchParams();
  for (const k of ["q", "where", "geo"]) {
    const v = listing.query.get(k);
    if (v) keep.set(k, v);
  }
  const s = keep.toString();
  return s ? `${basePath}?${s}` : basePath;
}
