import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BrowseLayout } from "@/components/browse-rail";
import { JsonLd } from "@/components/json-ld";
import { PageHeader } from "@/components/page-header";
import { POLICY } from "@/lib/policy";
import { citiesForScheme } from "@/lib/queries/schemes";
import { abs, breadcrumbLd, webPageLd } from "@/lib/schema-org";
import { getScheme } from "@/lib/schemes";
import { urls } from "@/lib/urls";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ scheme: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const scheme = getScheme((await params).scheme);
  if (!scheme) notFound();
  const cities = await citiesForScheme(scheme.code);
  const total = cities.reduce((n, c) => n + c.published, 0);
  return {
    title: `${scheme.name} Empanelled Hospitals in India, by City`,
    description: `${total} hospital branches on the current ${scheme.registerName}${scheme.longName ? ` (${scheme.longName})` : ""} across ${cities.length} towns and cities, each with its empanelment validity and the date it was last checked.`,
    alternates: { canonical: abs(urls.scheme(scheme.slug)) },
    robots: { index: total >= POLICY.index.dataSummaryMinBranches, follow: true },
  };
}

export default async function SchemePage({ params }: Props) {
  const scheme = getScheme((await params).scheme);
  if (!scheme) notFound();
  const cities = await citiesForScheme(scheme.code);
  const total = cities.reduce((n, c) => n + c.published, 0);
  const path = urls.scheme(scheme.slug);
  const title = `${scheme.name} empanelled hospitals`;
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Home", href: "/" }, { name: "Schemes and insurance", href: "/schemes" }, { name: scheme.name, href: path }])} />
      <JsonLd
        data={webPageLd({
          type: "CollectionPage",
          name: title,
          description: `Hospital branches on the current ${scheme.registerName}, by city.`,
          path,
        })}
      />
      <PageHeader crumbs={[{ name: "Schemes and insurance", href: "/schemes" }, { name: scheme.name, href: path }]} title={title}>
        <p className="mt-2 max-w-3xl text-muted">
          {scheme.longName
            ? `${scheme.name} is the ${scheme.longName}${scheme.covers ? `, for ${scheme.covers}` : ""}.`
            : `${scheme.name} is a state government health scheme.`}{" "}
          A branch is listed here only while it is on the published empanelment list; a hospital saying it accepts {scheme.name} is not
          enough. {scheme.coverageNote}
        </p>
      </PageHeader>
      <BrowseLayout current={`scheme:${scheme.slug}`}>
        {total > 0 ? (
          <dl className="mt-6 grid max-w-xl grid-cols-2 gap-3">
            <div className="card p-4">
              <dt className="meta">Branches matched</dt>
              <dd className="display text-3xl font-extrabold tabular-nums">{total.toLocaleString("en-IN")}</dd>
            </div>
            <div className="card p-4">
              <dt className="meta">Towns and cities</dt>
              <dd className="display text-3xl font-extrabold tabular-nums">{cities.length.toLocaleString("en-IN")}</dd>
            </div>
          </dl>
        ) : null}
        <p className="mt-6 max-w-3xl">
          {total > 0
            ? `${total} published hospital ${total === 1 ? "branch" : "branches"} in ${cities.length} ${cities.length === 1 ? "town" : "towns and cities"} match the ${scheme.registerName}. This is our coverage, not the size of the panel: a listing the register has that we could not match to a branch with confidence is left out.`
            : `No published branch is matched to the ${scheme.registerName} yet.`}{" "}
          Empanelment can lapse or be suspended, so confirm with the hospital or the{" "}
          <a className="link" href={scheme.registerUrl} rel="noopener">
            official {scheme.name} portal
          </a>{" "}
          before you travel.
        </p>
        {scheme.hasRateList ? (
          <p className="mt-3 max-w-3xl">
            <Link className="link" href={urls.treatmentPrices()}>
              See the {scheme.name} package rates for treatments and tests
            </Link>
            .
          </p>
        ) : null}
        {cities.length ? (
          <nav aria-labelledby="scheme-cities-h" className="mt-8">
            <h2 id="scheme-cities-h" className="h-section">
              Browse by city
            </h2>
            <ul className="mt-3 grid gap-x-8 border-t-2 border-ink sm:grid-cols-2 xl:grid-cols-3">
              {cities.map((c) => (
                <li key={`${c.stateSlug}-${c.slug}`} className="border-b border-line">
                  <Link
                    className="flex min-h-11 items-center justify-between gap-3 py-2 text-ink no-underline hover:text-teal"
                    href={urls.cityScheme(c.stateSlug, c.slug, scheme.slug)}
                  >
                    <span>
                      <span className="font-semibold">{c.name}</span> <span className="meta">{c.stateName}</span>
                    </span>
                    <span className="meta tabular-nums">{c.published}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </BrowseLayout>
    </>
  );
}
