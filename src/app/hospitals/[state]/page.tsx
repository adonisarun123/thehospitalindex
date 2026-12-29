import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import type { Crumb } from "@/components/breadcrumbs";
import { HubSummary } from "@/components/hub-summary";
import { PageHeader } from "@/components/page-header";
import { BrowseLayout } from "@/components/browse-rail";
import { JsonLd } from "@/components/json-ld";
import { hubIsIndexable } from "@/lib/gates";
import { POLICY } from "@/lib/policy";
import { countsFor, listPlacesInState } from "@/lib/queries/geo";
import { featuredBranches, getHubStats } from "@/lib/queries/related";
import { resolveState } from "@/lib/routes/geo";
import { abs, breadcrumbLd } from "@/lib/schema-org";
import { urls } from "@/lib/urls";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ state: string }> };

async function run(props: Props) {
  const { state: slug } = await props.params;
  const r = await resolveState(slug);
  if (!r) notFound();
  if ("redirectStateSlug" in r) permanentRedirect(urls.state(r.redirectStateSlug));
  return r.state;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const state = await run(props);
  const [counts, stats] = await Promise.all([countsFor(state), getHubStats({ stateId: state.id })]);
  return {
    title: `Hospitals in ${state.name} by City and District`,
    description: `Browse ${counts.published} published hospital ${counts.published === 1 ? "branch" : "branches"} in ${state.name} by city, town and district.`,
    alternates: { canonical: abs(urls.state(state.slug)) },
    // GEO-03: a location with no (or too little) published inventory is visible to people but kept out of the index.
    robots: {
      index: hubIsIndexable({
        indexableBranches: counts.indexable,
        minBranches: POLICY.index.geoHubMinBranches,
        hasReviewedContext: state.hasReviewedContext,
        hasDataSummary: POLICY.index.dataSummaryHubs && stats.published > 0,
        dataSummaryMinBranches: POLICY.index.dataSummaryMinBranches,
      }),
      follow: true,
    },
  };
}

export default async function StatePage(props: Props) {
  const state = await run(props);
  const [counts, cities, districts, stats, featured] = await Promise.all([
    countsFor(state),
    listPlacesInState(state.id, "settlement"),
    listPlacesInState(state.id, "district"),
    getHubStats({ stateId: state.id }),
    featuredBranches(state.id),
  ]);
  const crumbs: Crumb[] = [
    { name: "Hospitals in India", href: urls.country() },
    { name: state.name, href: urls.state(state.slug) },
  ];
  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs)} />
      <PageHeader crumbs={crumbs} title={`Hospitals in ${state.name}`}>
        {state.hasReviewedContext ? <p className="mt-3 max-w-3xl">{state.localContext}</p> : null}
        {counts.published > 0 ? (
          <p className="mt-2 text-muted">
            {counts.published} published {counts.published === 1 ? "branch" : "branches"}. This is our coverage, not the total number of hospitals in{" "}
            {state.name}.
          </p>
        ) : null}
        <HubSummary stats={stats} place={state.name} />
      </PageHeader>
      <BrowseLayout current="hospitals">
      {counts.published === 0 ? (
        <div className="card mt-8 max-w-3xl p-6 sm:p-8">
          <p className="display text-xl font-bold">We have not published any hospital branches in {state.name} yet.</p>
          <p className="mt-2">
            This is a gap in directory coverage, not a statement that there are no hospitals here. Branches appear once their identity, address and
            a contact route have been checked against a source.
          </p>
          <ul className="mt-3 flex flex-wrap gap-x-5">
            <li>
              <Link href={urls.country()} className="link inline-flex min-h-11 items-center">
                All states and union territories
              </Link>
            </li>
            <li>
              <Link href="/coverage" className="link inline-flex min-h-11 items-center">
                About directory coverage
              </Link>
            </li>
            <li>
              <Link href="/corrections" className="link inline-flex min-h-11 items-center">
                Suggest a hospital
              </Link>
            </li>
          </ul>
        </div>
      ) : (
        <>
          <section aria-labelledby="cities-h" className="mt-8">
            <h2 id="cities-h" className="h-section">
              Cities, towns and villages
            </h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {cities.map((c) => (
                <li key={c.id}>
                  <Link href={urls.city(state.slug, c.slug)} className="card-link flex min-h-16 items-center justify-between gap-3 p-4 text-ink no-underline">
                    <span className="font-semibold">{c.name}</span>
                    <span className="meta">{c.published}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          {featured.length > 0 ? (
            <section aria-labelledby="featured-h" className="mt-8">
              <h2 id="featured-h" className="h-section">
                Most complete listings in {state.name}
              </h2>
              <p className="meta mt-1">Ordered by how many sourced facts we hold, not by quality or rating.</p>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {featured.map((b) => (
                  <li key={b.publicId}>
                    <Link href={urls.branch(b.slug, b.publicId)} className="card-link block p-4 text-ink no-underline">
                      <span className="font-semibold">{b.name}</span>
                      <span className="meta block">{b.place}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {districts.length > 0 ? (
            <section aria-labelledby="districts-h" className="mt-8">
              <h2 id="districts-h" className="h-section">
                Browse by district
              </h2>
              <ul className="mt-3 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
                {districts.map((d) => (
                  <li key={d.id} className="border-b border-line">
                    <Link href={urls.district(state.slug, d.slug)} className="flex min-h-11 items-center justify-between gap-3 py-2 text-ink hover:text-teal">
                      <span className="font-medium">{d.name}</span>
                      <span className="meta">{d.published}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </>
      )}
      </BrowseLayout>
    </>
  );
}
