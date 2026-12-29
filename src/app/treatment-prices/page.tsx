import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BrowseLayout } from "@/components/browse-rail";
import { JsonLd } from "@/components/json-ld";
import { PageHeader } from "@/components/page-header";
import { listRates } from "@/lib/queries/schemes";
import { abs, breadcrumbLd, webPageLd } from "@/lib/schema-org";
import { urls } from "@/lib/urls";

export const dynamic = "force-dynamic";

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const anchor = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

type Props = { searchParams: Promise<{ speciality?: string | string[] }> };

/** The index lists the speciality headings; `?speciality=` opens one of them, so no page carries all 2,000 links. */
async function load(props: Props) {
  const rates = await listRates("cghs");
  const groups = new Map<string, typeof rates>();
  for (const r of rates) groups.set(r.speciality, [...(groups.get(r.speciality) ?? []), r]);
  const want = (await props.searchParams).speciality;
  const open = typeof want === "string" ? [...groups.keys()].find((g) => anchor(g) === want) ?? null : null;
  return { rates, groups, open, unknown: want !== undefined && !open };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { rates, open, unknown } = await load(props);
  if (unknown) notFound();
  return {
    title: open ? `${open}: CGHS Rates` : "CGHS Rate List: Package Rates for Treatments and Tests",
    description: open
      ? `CGHS package rates for ${open.toLowerCase()} items, from the Health Ministry's rate list in force from 13 October 2025.`
      : `The CGHS package rate for ${rates.length} treatments, procedures and tests, by city tier and hospital accreditation, from the Health Ministry's rate list in force from 13 October 2025.`,
    alternates: { canonical: abs(open ? `${urls.treatmentPrices()}?speciality=${anchor(open)}` : urls.treatmentPrices()) },
    robots: { index: rates.length > 0, follow: true },
  };
}

export default async function TreatmentPrices(props: Props) {
  const { rates, groups, open, unknown } = await load(props);
  if (unknown) notFound();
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
      <BrowseLayout current="prices">
        <p className="mt-6 max-w-3xl">
          Source: the CGHS rate list notified by the Ministry of Health and Family Welfare on 3 October 2025, in force from 13 October
          2025. The figure beside each item is the semi-private ward rate at a NABH-accredited hospital in a Tier I city; each page gives
          all three city tiers and hospital categories. {rates.length ? `${rates.length} items are listed.` : "The list has not been loaded yet."}
        </p>
        {[...groups.entries()].filter(([g]) => g === open).map(([g, items]) => (
          <section key={g} aria-labelledby={anchor(g)} className="mt-8">
            <h2 id={anchor(g)} className="h-section">
              {g} <span className="meta font-sans text-base font-normal">({items.length})</span>
            </h2>
            <p className="meta mt-1">Semi-private ward, NABH-accredited hospital, Tier I city.</p>
            <ul className="mt-3 max-w-4xl border-t-2 border-ink">
              {items.map((r) => (
                <li key={r.code} className="border-b border-line">
                  <Link className="flex min-h-11 items-center justify-between gap-4 py-2 text-ink no-underline hover:text-teal" href={urls.treatmentPrice(r.slug)}>
                    <span>{r.name}</span>
                    <span className="shrink-0 font-semibold tabular-nums">{inr(r.nabh)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {groups.size ? (
          <nav aria-labelledby="tp-groups-h" className="mt-8">
            <h2 id="tp-groups-h" className="h-section">
              {open ? "Other specialities" : "Pick a speciality"}
            </h2>
            <ul className="mt-3 grid gap-x-8 border-t-2 border-ink sm:grid-cols-2 xl:grid-cols-3">
              {[...groups.entries()].map(([g, items]) => (
                <li key={g} className="border-b border-line">
                  <Link
                    className={`flex min-h-11 items-center justify-between gap-3 py-2 no-underline hover:text-teal ${g === open ? "font-semibold text-teal-dark" : "text-ink"}`}
                    href={`${path}?speciality=${anchor(g)}`}
                    aria-current={g === open ? "page" : undefined}
                  >
                    <span>{g}</span>
                    <span className="meta tabular-nums">{items.length}</span>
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
