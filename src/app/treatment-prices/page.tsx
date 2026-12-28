import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { PageHeader } from "@/components/page-header";
import { listRates } from "@/lib/queries/schemes";
import { abs, breadcrumbLd, webPageLd } from "@/lib/schema-org";
import { urls } from "@/lib/urls";

export const dynamic = "force-dynamic";

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const anchor = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export async function generateMetadata(): Promise<Metadata> {
  const rates = await listRates("cghs");
  return {
    title: "CGHS Rate List: Package Rates for Treatments and Tests",
    description: `The CGHS package rate for ${rates.length} treatments, procedures and tests, by city tier and hospital accreditation, from the Health Ministry's rate list in force from 13 October 2025.`,
    alternates: { canonical: abs(urls.treatmentPrices()) },
    robots: { index: rates.length > 0, follow: true },
  };
}

export default async function TreatmentPrices() {
  const rates = await listRates("cghs");
  const groups = new Map<string, typeof rates>();
  for (const r of rates) groups.set(r.speciality, [...(groups.get(r.speciality) ?? []), r]);
  const path = urls.treatmentPrices();
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Home", href: "/" }, { name: "Treatment prices", href: path }])} />
      <JsonLd
        data={webPageLd({
          type: "CollectionPage",
          name: "CGHS rate list",
          description: "CGHS package rates for treatments, procedures and tests.",
          path,
        })}
      />
      <PageHeader crumbs={[{ name: "Treatment prices", href: path }]} title="CGHS rates for treatments and tests">
        <p className="mt-2 max-w-3xl text-muted">
          These are the package rates the Central Government Health Scheme pays an empanelled hospital for a CGHS beneficiary. They are
          not what a hospital charges other patients, and a hospital&apos;s own bill can be higher or lower.
        </p>
      </PageHeader>
      <div className="wrap">
        <p className="mt-6 max-w-3xl">
          Source: the CGHS rate list notified by the Ministry of Health and Family Welfare on 3 October 2025, in force from 13 October
          2025. The figure beside each item is the semi-private ward rate at a NABH-accredited hospital in a Tier I city; each page gives
          all three city tiers and hospital categories. {rates.length ? `${rates.length} items are listed.` : "The list has not been loaded yet."}
        </p>
        {groups.size ? (
          <nav aria-label="Specialities" className="mt-6">
            <ul className="flex flex-wrap gap-x-4 gap-y-1">
              {[...groups.keys()].map((g) => (
                <li key={g}>
                  <a className="link inline-flex min-h-11 items-center" href={`#${anchor(g)}`}>
                    {g}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
        {[...groups.entries()].map(([g, items]) => (
          <section key={g} aria-labelledby={anchor(g)} className="mt-10">
            <h2 id={anchor(g)} className="text-lg font-semibold">
              {g} <span className="meta">({items.length})</span>
            </h2>
            <ul className="mt-3 columns-1 gap-6 md:columns-2">
              {items.map((r) => (
                <li key={r.code} className="break-inside-avoid py-1">
                  <Link className="link" href={urls.treatmentPrice(r.slug)}>
                    {r.name}
                  </Link>{" "}
                  <span className="meta">{inr(r.nabh)}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
