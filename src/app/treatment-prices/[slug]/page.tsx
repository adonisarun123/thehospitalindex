import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BrowseLayout } from "@/components/browse-rail";
import { JsonLd } from "@/components/json-ld";
import { PageHeader } from "@/components/page-header";
import { getRate, relatedRates } from "@/lib/queries/schemes";
import { abs, breadcrumbLd, webPageLd } from "@/lib/schema-org";
import { urls } from "@/lib/urls";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const TIER_LABEL: Record<number, string> = { 1: "Tier I (X) cities", 2: "Tier II (Y) cities", 3: "Tier III (Z) cities" };

async function load(slug: string) {
  return SLUG.test(slug) ? getRate("cghs", slug) : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const rate = await load((await params).slug);
  if (!rate) notFound();
  const t1 = rate.tiers.find((t) => t.tier === 1) ?? rate.tiers[0];
  return {
    title: `${rate.name}: CGHS Rate (${rate.code})`,
    description: `CGHS package rate for ${rate.name} (code ${rate.code}): ${inr(t1.nabh)} at a NABH-accredited hospital in a ${TIER_LABEL[t1.tier].replace(" cities", " city")}, with the rates for other city tiers and hospital categories.`,
    alternates: { canonical: abs(urls.treatmentPrice(rate.slug)) },
  };
}

export default async function TreatmentPrice({ params }: Props) {
  const rate = await load((await params).slug);
  if (!rate) notFound();
  const related = await relatedRates("cghs", rate.speciality, rate.slug);
  const path = urls.treatmentPrice(rate.slug);
  const crumbs = [
    { name: "Treatment prices", href: urls.treatmentPrices() },
    { name: rate.name, href: path },
  ];
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Home", href: "/" }, ...crumbs])} />
      <JsonLd
        data={webPageLd({
          type: "WebPage",
          name: `${rate.name}: CGHS rate`,
          description: `CGHS package rate for ${rate.name}, code ${rate.code}.`,
          path,
        })}
      />
      <PageHeader crumbs={crumbs} title={`${rate.name}: CGHS rate`}>
        <p className="mt-2 max-w-3xl text-muted">
          CGHS code {rate.code} · {rate.speciality} · in force from {rate.effectiveFrom}
        </p>
      </PageHeader>
      <BrowseLayout current="prices">
        <div className="mt-6 max-w-3xl overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <caption className="meta pb-2 text-left">Semi-private ward rate, in rupees, by city tier and hospital category</caption>
            <thead>
              <tr className="border-b border-line">
                <th scope="col" className="py-2 pr-4 font-semibold">
                  City tier
                </th>
                <th scope="col" className="py-2 pr-4 font-semibold">
                  Not NABH-accredited
                </th>
                <th scope="col" className="py-2 pr-4 font-semibold">
                  NABH-accredited
                </th>
                <th scope="col" className="py-2 font-semibold">
                  Super-speciality
                </th>
              </tr>
            </thead>
            <tbody>
              {rate.tiers.map((t) => (
                <tr key={t.tier} className="border-b border-line">
                  <th scope="row" className="py-2 pr-4 font-normal">
                    {TIER_LABEL[t.tier]}
                  </th>
                  <td className="py-2 pr-4">{inr(t.nonNabh)}</td>
                  <td className="py-2 pr-4">{inr(t.nabh)}</td>
                  <td className="py-2">{inr(t.superSpeciality)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-6 max-w-3xl space-y-3">
          <p>
            This is the rate the Central Government Health Scheme pays an empanelled hospital when a CGHS beneficiary has this treatment
            or test. It is not a price quote: a patient outside CGHS may be billed a different amount, and the hospital&apos;s own tariff
            applies.
          </p>
          <p>
            The rate list classes Hyderabad, Delhi, Ahmedabad, Bengaluru, Mumbai, Pune, Chennai and Kolkata (each with its urban
            agglomeration) as Tier I. The figures above are for a semi-private ward; the memorandum sets adjustments for other ward
            entitlements and its own rules on what a package includes.
          </p>
          <p className="meta">
            Source: CGHS rate list, Office Memorandum F.No.5-16/CGHS(HQ)/HEC/2024(PartI) of 3 October 2025, Ministry of Health and Family
            Welfare. Read from the published memorandum; check the{" "}
            <a className="link" href="https://cghs.mohfw.gov.in/" rel="noopener">
              official CGHS portal
            </a>{" "}
            for later revisions.
          </p>
          <p>
            <Link className="link" href={urls.scheme("cghs")}>
              Find CGHS empanelled hospitals by city
            </Link>
          </p>
        </div>
        {related.length ? (
          <nav aria-labelledby="related-rates-h" className="mt-10">
            <h2 id="related-rates-h" className="text-lg font-semibold">
              More under {rate.speciality}
            </h2>
            <ul className="mt-2 columns-1 gap-6 sm:columns-2">
              {related.map((r) => (
                <li key={r.code} className="break-inside-avoid py-1">
                  <Link className="link" href={urls.treatmentPrice(r.slug)}>
                    {r.name}
                  </Link>{" "}
                  <span className="meta">{inr(r.nabh)}</span>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </BrowseLayout>
    </>
  );
}
