import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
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
      <JsonLd data={breadcrumbLd([{ name: "Home", href: "/" }, { name: "Hospitals in India", href: urls.country() }, { name: scheme.name, href: path }])} />
      <JsonLd
        data={webPageLd({
          type: "CollectionPage",
          name: title,
          description: `Hospital branches on the current ${scheme.registerName}, by city.`,
          path,
        })}
      />
      <PageHeader crumbs={[{ name: "Hospitals in India", href: urls.country() }, { name: scheme.name, href: path }]} title={title}>
        <p className="mt-2 max-w-3xl text-muted">
          {scheme.longName
            ? `${scheme.name} is the ${scheme.longName}${scheme.covers ? `, for ${scheme.covers}` : ""}.`
            : `${scheme.name} is a state government health scheme.`}{" "}
          A branch is listed here only while it is on the published empanelment list; a hospital saying it accepts {scheme.name} is not
          enough. {scheme.coverageNote}
        </p>
      </PageHeader>
      <div className="wrap">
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
            <h2 id="scheme-cities-h" className="text-lg font-semibold">
              Browse by city
            </h2>
            <ul className="mt-3 columns-1 gap-6 sm:columns-2 lg:columns-3">
              {cities.map((c) => (
                <li key={`${c.stateSlug}-${c.slug}`}>
                  <Link className="link inline-flex min-h-11 items-center" href={urls.cityScheme(c.stateSlug, c.slug, scheme.slug)}>
                    {c.name}, {c.stateName}
                  </Link>{" "}
                  <span className="meta">({c.published})</span>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </div>
    </>
  );
}
