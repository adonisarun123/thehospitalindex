import type { Metadata } from "next";
import Link from "next/link";
import { BrowseLayout } from "@/components/browse-rail";
import { ChevronIcon } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { PageHeader } from "@/components/page-header";
import { browseCounts } from "@/lib/queries/browse";
import { abs, breadcrumbLd, webPageLd } from "@/lib/schema-org";
import { INSURERS, SCHEMES } from "@/lib/schemes";
import { urls } from "@/lib/urls";

export const dynamic = "force-dynamic";

const PATH = "/schemes";
const TITLE = "Schemes and insurance";
const n = (v: number) => v.toLocaleString("en-IN");

export const metadata: Metadata = {
  title: "Health Schemes and Insurer Networks: Empanelled Hospitals in India",
  description:
    "Hospital branches matched to the published empanelment lists of government health schemes and to insurers' cashless network lists, with the date each list was last checked.",
  alternates: { canonical: abs(PATH) },
};

export default async function SchemesIndex() {
  const counts = await browseCounts();
  const schemes = Object.values(SCHEMES).map((s) => ({ s, c: counts.payers[s.code] }));
  const insurers = Object.values(INSURERS)
    .map((i) => ({ i, c: counts.payers[i.code] }))
    .filter((x) => (x.c?.branches ?? 0) > 0)
    .sort((x, y) => (y.c?.branches ?? 0) - (x.c?.branches ?? 0));
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Home", href: "/" }, { name: TITLE, href: PATH }])} />
      <JsonLd
        data={webPageLd({
          type: "CollectionPage",
          name: TITLE,
          description: "Hospital branches matched to government scheme empanelment lists and insurer cashless networks.",
          path: PATH,
        })}
      />
      <PageHeader crumbs={[{ name: TITLE, href: PATH }]} title={TITLE}>
        <p className="mt-2 max-w-3xl text-muted">
          A scheme or insurer appears against a branch only while that branch is on the scheme’s or insurer’s own published list. A hospital
          saying it accepts one is not enough.
        </p>
      </PageHeader>
      <BrowseLayout current="schemes">
        <section aria-labelledby="gov-h" className="mt-8">
          <h2 id="gov-h" className="h-section">
            Government health schemes
          </h2>
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {schemes.map(({ s, c }) => (
              <li key={s.slug}>
                <Link href={urls.scheme(s.slug)} className="card-link flex h-full flex-col p-5 text-ink no-underline">
                  <span className="display text-xl font-bold">{s.name}</span>
                  {s.longName ? <span className="meta">{s.longName}</span> : null}
                  <span className="mt-3 font-semibold text-teal-dark">
                    {c && c.branches > 0
                      ? `${n(c.branches)} ${c.branches === 1 ? "branch" : "branches"} in ${n(c.towns)} ${c.towns === 1 ? "town" : "towns"}`
                      : "No published branch matched yet"}
                  </span>
                  {s.coverageNote ? <span className="meta mt-1">{s.coverageNote}</span> : null}
                  <span className="mt-auto inline-flex items-center gap-1 pt-3 font-medium text-teal">
                    Hospitals by city <ChevronIcon />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="meta mt-3 max-w-3xl">
            Counts are our coverage, not the size of a panel: a listing we could not match to a branch with confidence is left out.
          </p>
        </section>

        <section aria-labelledby="ins-h" className="mt-12">
          <h2 id="ins-h" className="h-section">
            Insurer cashless networks
          </h2>
          {insurers.length ? (
            <>
              <ul className="mt-4 grid gap-3 md:grid-cols-2">
                {insurers.map(({ i, c }) => (
                  <li key={i.slug}>
                    <Link href={urls.insurer(i.slug)} className="card-link flex h-full flex-col p-5 text-ink no-underline">
                      <span className="display text-xl font-bold">{i.name}</span>
                      <span className="meta">{i.longName}</span>
                      <span className="mt-3 font-semibold text-teal-dark">
                        {n(c!.branches)} {c!.branches === 1 ? "branch" : "branches"} in {n(c!.towns)} {c!.towns === 1 ? "town" : "towns"}
                      </span>
                      <span className="mt-auto inline-flex items-center gap-1 pt-3 font-medium text-teal">
                        Network hospitals by city <ChevronIcon />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="meta mt-3 max-w-3xl">
                Read from each insurer’s own published network list. Cashless approval still depends on your policy and the procedure, so confirm
                with the hospital’s insurance desk.
              </p>
            </>
          ) : (
            <p className="mt-3 max-w-3xl">No insurer network list is inside its refresh window at the moment.</p>
          )}
        </section>

        {counts.rates > 0 ? (
          <p className="mt-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 rounded-(--radius-card) bg-teal-tint px-5 py-3">
            <span>
              <span className="font-semibold">What does it cost?</span> {n(counts.rates)} CGHS package rates by city tier.
            </span>
            <Link href={urls.treatmentPrices()} className="link inline-flex min-h-11 items-center gap-1 font-semibold">
              Treatment prices <ChevronIcon />
            </Link>
          </p>
        ) : null}
      </BrowseLayout>
    </>
  );
}
