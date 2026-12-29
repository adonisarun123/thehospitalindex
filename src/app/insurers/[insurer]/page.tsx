import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BrowseLayout } from "@/components/browse-rail";
import { JsonLd } from "@/components/json-ld";
import { PageHeader } from "@/components/page-header";
import { POLICY } from "@/lib/policy";
import { citiesForScheme } from "@/lib/queries/schemes";
import { abs, breadcrumbLd, webPageLd } from "@/lib/schema-org";
import { getInsurer } from "@/lib/schemes";
import { urls } from "@/lib/urls";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ insurer: string }> };

const n = (v: number) => v.toLocaleString("en-IN");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const insurer = getInsurer((await params).insurer);
  if (!insurer) notFound();
  const cities = await citiesForScheme(insurer.code);
  const total = cities.reduce((sum, c) => sum + c.published, 0);
  return {
    title: `${insurer.name} Cashless Network Hospitals in India, by City`,
    description: `${total} hospital branches on the published ${insurer.registerName} (${insurer.longName}) across ${cities.length} towns and cities, with the date the list was last checked.`,
    alternates: { canonical: abs(urls.insurer(insurer.slug)) },
    robots: { index: total >= POLICY.index.dataSummaryMinBranches, follow: true },
  };
}

/** The national page for one insurer's cashless network: the towns we can list it in, largest first. */
export default async function InsurerPage({ params }: Props) {
  const insurer = getInsurer((await params).insurer);
  if (!insurer) notFound();
  const cities = await citiesForScheme(insurer.code);
  const total = cities.reduce((sum, c) => sum + c.published, 0);
  const path = urls.insurer(insurer.slug);
  const title = `${insurer.name} cashless network hospitals`;
  const crumbs = [
    { name: "Schemes and insurance", href: "/schemes" },
    { name: insurer.name, href: path },
  ];
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Home", href: "/" }, ...crumbs])} />
      <JsonLd
        data={webPageLd({
          type: "CollectionPage",
          name: title,
          description: `Hospital branches on the published ${insurer.registerName}, by city.`,
          path,
        })}
      />
      <PageHeader crumbs={crumbs} title={title}>
        <p className="mt-2 max-w-3xl text-muted">
          A branch is listed here only while it is on the network hospital list {insurer.longName} publishes. A hospital saying it accepts the
          insurer is not enough.
        </p>
      </PageHeader>
      <BrowseLayout current={`insurer:${insurer.slug}`}>
        {total > 0 ? (
          <dl className="mt-6 grid max-w-xl grid-cols-2 gap-3">
            <div className="card p-4">
              <dt className="meta">Branches matched</dt>
              <dd className="display text-3xl font-extrabold tabular-nums">{n(total)}</dd>
            </div>
            <div className="card p-4">
              <dt className="meta">Towns and cities</dt>
              <dd className="display text-3xl font-extrabold tabular-nums">{n(cities.length)}</dd>
            </div>
          </dl>
        ) : null}
        <p className="mt-6 max-w-3xl">
          {total > 0
            ? `${n(total)} published hospital ${total === 1 ? "branch" : "branches"} in ${n(cities.length)} ${cities.length === 1 ? "town" : "towns and cities"} match the ${insurer.registerName}. This is our coverage, not the size of the network: a listing we could not match to a branch with confidence is left out.`
            : `No published branch is matched to the ${insurer.registerName} at the moment.`}{" "}
          Cashless approval depends on your policy and the treatment, and networks change, so confirm with the hospital’s insurance desk or{" "}
          <a className="link" href={insurer.registerUrl} rel="noopener">
            {insurer.name}
          </a>{" "}
          before admission.
        </p>
        {cities.length ? (
          <nav aria-labelledby="insurer-cities-h" className="mt-8">
            <h2 id="insurer-cities-h" className="h-section">
              Browse by city
            </h2>
            <ul className="mt-3 grid gap-x-8 border-t-2 border-ink sm:grid-cols-2 xl:grid-cols-3">
              {cities.map((c) => (
                <li key={`${c.stateSlug}-${c.slug}`} className="border-b border-line">
                  <Link
                    className="flex min-h-11 items-center justify-between gap-3 py-2 text-ink no-underline hover:text-teal"
                    href={urls.cityInsurer(c.stateSlug, c.slug, insurer.slug)}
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
