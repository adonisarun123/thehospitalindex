import type { Metadata } from "next";
import Link from "next/link";
import { ChevronIcon } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { SearchBox } from "@/components/search-box";
import { SpecialtyIcon } from "@/components/specialty-icon";
import { posts } from "@/content/blog";
import { SITE_URL } from "@/lib/env";
import { TRUST_LABEL, VISIT_LABEL } from "@/lib/policy";
import { listSpecialties } from "@/lib/queries/branches";
import { browseCounts } from "@/lib/queries/browse";
import { listCoveredCities } from "@/lib/queries/geo";
import { citiesForScheme } from "@/lib/queries/schemes";
import { publisherLd } from "@/lib/schema-org";
import { SCHEMES } from "@/lib/schemes";
import { urls } from "@/lib/urls";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { alternates: { canonical: SITE_URL } };

/** PRD-03: the three labels that set the directory apart. */
const LABELS = [
  { badge: TRUST_LABEL.checked_against_source, tone: "bg-teal-tint text-teal-dark", glyph: "✓", text: "Matched against an official register, such as NABH, or the branch’s own desk." },
  { badge: TRUST_LABEL.hospital_supplied, tone: "bg-amber-tint text-amber-ink", glyph: "◦", text: "The hospital told us or published it on its own website. Recorded with the date, not yet confirmed independently." },
  { badge: VISIT_LABEL, tone: "bg-teal-tint text-teal-dark", glyph: "✓", text: "A review from a patient whose bill or prescription we matched to a visit." },
];

const PROMISES = [
  { title: "No paid placement", text: "No hospital can buy a position or remove a review." },
  { title: "No borrowed ratings", text: "Scores from other platforms are linked, never mixed into ours." },
  { title: "No one-page chains", text: "Each physical branch has its own services, contacts and reviews." },
];

const n = (v: number) => v.toLocaleString("en-IN");
const names = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}` : (xs[0] ?? ""));

const TILE = "flex h-full flex-col gap-1.5 rounded-(--radius-card) border border-night-line bg-night-panel p-6 text-white no-underline transition-colors duration-150 hover:border-mint";
const EYEBROW = "text-xs font-semibold tracking-widest uppercase";
const FIGURE = "display text-[clamp(2.25rem,4vw,3rem)] leading-none font-extrabold";

export default async function Home() {
  const [cities, specialties, counts, cghsCities] = await Promise.all([
    listCoveredCities(8),
    listSpecialties(),
    browseCounts(),
    citiesForScheme(SCHEMES.cghs.code),
  ]);
  const cghs = counts.payers[SCHEMES.cghs.code];
  const schemes = Object.values(SCHEMES).filter((s) => (counts.payers[s.code]?.branches ?? 0) > 0);
  const insurers = Object.values(counts.payers)
    .filter((p) => p.kind === "insurer")
    .sort((a, b) => b.branches - a.branches);

  return (
    <>
      <JsonLd data={publisherLd()} />

      <div className="on-night bg-night text-white">
        <section className="wrap pt-10 pb-8 sm:pt-16">
          <p className={`${EYEBROW} text-mint`}>Branch-level hospital directory · India</p>
          <h1 className="display mt-4 max-w-5xl text-[clamp(2.25rem,6.4vw,5rem)] leading-[0.98] font-extrabold">
            Find the right hospital branch, <span className="text-mint">not just the brand</span>
          </h1>
          <p className="mt-5 mb-8 max-w-2xl text-lg text-night-muted">
            Two branches of the same hospital group can differ in departments, emergency cover and insurance. See what each one offers, where
            every fact came from and when it was last checked.
          </p>
          <SearchBox tone="night" />
        </section>

        <section aria-label="Ways into the directory" className="wrap grid gap-4 pb-14 lg:grid-cols-5">
          {cghs && cghs.branches > 0 ? (
            <div className="flex flex-col rounded-(--radius-card) bg-mint p-6 text-night sm:p-8 lg:col-span-2">
              <p className={EYEBROW}>CGHS · checked against the scheme’s list</p>
              <p className="display mt-2 text-[clamp(3rem,7vw,4.75rem)] leading-none font-extrabold">{n(cghs.branches)}</p>
              <p className="mt-2 max-w-sm text-lg font-semibold">
                {cghs.branches === 1 ? "branch" : "branches"} in {n(cghs.towns)} {cghs.towns === 1 ? "town" : "towns"}, matched to the scheme’s own
                empanelled list
              </p>
              <ul className="mt-5 border-t border-night">
                {cghsCities.slice(0, 4).map((c) => (
                  <li key={`${c.stateSlug}-${c.slug}`} className="border-b border-night/25 last:border-b-0">
                    <Link
                      href={urls.cityScheme(c.stateSlug, c.slug, SCHEMES.cghs.slug)}
                      className="flex min-h-11 items-center justify-between gap-3 font-semibold text-night no-underline hover:underline"
                    >
                      <span>{c.name}</span>
                      <span className="tabular-nums">{n(c.published)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href={urls.scheme(SCHEMES.cghs.slug)} className="mt-auto inline-flex min-h-11 items-center gap-1 pt-3 font-semibold text-night underline">
                CGHS hospitals by city <ChevronIcon />
              </Link>
            </div>
          ) : null}

          <div className={`grid gap-4 sm:grid-cols-2 ${cghs && cghs.branches > 0 ? "lg:col-span-3" : "lg:col-span-5 lg:grid-cols-4"}`}>
            {counts.rates > 0 ? (
              <Link href={urls.treatmentPrices()} className={TILE}>
                <span className={`${EYEBROW} text-mint`}>Treatment prices</span>
                <span className={FIGURE}>{n(counts.rates)}</span>
                <span className="text-night-muted">CGHS package rates by city tier, a reference point for any hospital bill.</span>
                <span className="mt-auto inline-flex items-center gap-1 pt-3 font-semibold text-mint">
                  See rates <ChevronIcon />
                </span>
              </Link>
            ) : null}
            <Link href="/schemes" className={TILE}>
              <span className={`${EYEBROW} text-mint`}>Schemes and insurance</span>
              <span className={FIGURE}>
                {n(schemes.length)} {schemes.length === 1 ? "scheme" : "schemes"}
              </span>
              <span className="text-night-muted">
                {names(schemes.map((s) => s.name))}
                {insurers.length ? `. Cashless networks checked for ${names(insurers.map((p) => p.name))}.` : "."}
              </span>
              <span className="mt-auto inline-flex items-center gap-1 pt-3 font-semibold text-mint">
                All schemes and insurers <ChevronIcon />
              </span>
            </Link>
            <Link href={urls.specialties()} className={TILE}>
              <span className={`${EYEBROW} text-mint`}>Specialties</span>
              <span className={FIGURE}>{n(specialties.length)}</span>
              <span className="text-night-muted">Heart, bones and joints, cancer care, kidney and more, confirmed branch by branch.</span>
              <span className="mt-auto inline-flex items-center gap-1 pt-3 font-semibold text-mint">
                Browse specialties <ChevronIcon />
              </span>
            </Link>
            <Link
              href={urls.country()}
              className="flex h-full flex-col gap-1.5 rounded-(--radius-card) bg-surface p-6 text-ink no-underline transition-shadow duration-150 hover:shadow-(--shadow-lift)"
            >
              <span className={`${EYEBROW} text-teal`}>Hospitals</span>
              <span className={FIGURE}>{n(counts.branches)}</span>
              <span className="text-muted">
                {counts.branches === 1 ? "branch" : "branches"} across {n(counts.states)} states and union territories. Our coverage, not every
                hospital.
              </span>
              <span className="mt-auto inline-flex items-center gap-1 pt-3 font-semibold text-teal">
                Browse by state <ChevronIcon />
              </span>
            </Link>
          </div>
        </section>
      </div>

      <section aria-labelledby="spec-h" className="wrap mt-14">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="spec-h" className="h-section">
            What do you need care for?
          </h2>
          <Link href={urls.specialties()} className="link inline-flex min-h-11 items-center gap-1 font-medium">
            All specialties <ChevronIcon />
          </Link>
        </div>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {specialties.slice(0, 12).map((s) => (
            <li key={s.id}>
              <Link href={urls.specialty(s.slug)} className="card-link flex h-full min-h-20 items-center gap-3.5 p-4 text-ink no-underline">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-teal-tint text-teal-dark">
                  <SpecialtyIcon slug={s.slug} />
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold [overflow-wrap:anywhere]">{s.plainLabel ?? s.name}</span>
                  {s.plainLabel ? <span className="meta block">{s.name}</span> : null}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="cities-h" className="wrap mt-14">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="cities-h" className="h-section">
              {cities.length > 0 ? "Cities we cover so far" : "Where we are starting"}
            </h2>
            <p className="meta mt-1 max-w-2xl text-base">
              {cities.length > 0
                ? "A city appears here once its branches are checked. Counts show our coverage, not how many hospitals exist."
                : "We are verifying our first listings. A city appears here once its branches are checked, so nothing is shown as a placeholder."}
            </p>
          </div>
          <Link href={urls.country()} className="link inline-flex min-h-11 items-center gap-1 font-medium">
            Browse all states and union territories <ChevronIcon />
          </Link>
        </div>
        {cities.length > 0 ? (
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {cities.map((c) => (
              <li key={c.id}>
                <Link href={urls.city(c.stateSlug, c.slug)} className="card-link flex h-full flex-col p-5 text-ink no-underline">
                  <span className="display text-xl font-bold">{c.name}</span>
                  <span className="meta">{c.state}</span>
                  <span className="mt-3 text-sm font-semibold text-teal-dark">
                    {c.published} {c.published === 1 ? "branch" : "branches"} listed
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
        <p className="mt-3 flex flex-wrap items-center gap-x-3 rounded-(--radius-card) bg-teal-tint px-5 py-3">
          <span>{cities.length > 0 ? "Your city is not here yet?" : "Want to know what is coming first?"}</span>
          <Link href="/coverage" className="link inline-flex min-h-11 items-center font-semibold">
            See coverage by state
          </Link>
        </p>
      </section>

      <section aria-labelledby="trust-h" className="wrap mt-14">
        <div className="card grid gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_3fr]">
          <div>
            <h2 id="trust-h" className="h-section">
              Every fact carries a label
            </h2>
            <Link href="/sources" className="link mt-2 inline-flex min-h-11 items-center gap-1 font-medium">
              How we source facts <ChevronIcon />
            </Link>
          </div>
          <ul className="grid gap-5 sm:grid-cols-3">
            {LABELS.map((l) => (
              <li key={l.badge}>
                <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-sm font-semibold ${l.tone}`}>
                  <span aria-hidden="true">{l.glyph}</span>
                  {l.badge}
                </span>
                <p className="mt-2 text-sm">{l.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="guides-h" className="wrap mt-14">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="guides-h" className="h-section">
            Guides for patients and families
          </h2>
          <Link href="/blog" className="link inline-flex min-h-11 items-center gap-1 font-medium">
            All guides <ChevronIcon />
          </Link>
        </div>
        <ul className="mt-5 grid gap-3 md:grid-cols-3">
          {posts.slice(0, 3).map((p) => (
            <li key={p.slug}>
              <Link href={`/blog/${p.slug}`} className="card-link flex h-full flex-col p-5 text-ink no-underline">
                <span className="meta">{p.category}</span>
                <span className="mt-1 font-semibold">{p.title}</span>
                <span className="mt-2 text-sm text-muted">{p.excerpt}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="promise-h" className="wrap mt-14">
        <div className="grid gap-8 rounded-(--radius-card) bg-ink-deep p-6 text-white sm:p-10 lg:grid-cols-[1fr_2fr]">
          <div>
            <h2 id="promise-h" className="h-section">
              What you will not find here
            </h2>
            <p className="mt-3 text-white/85">
              Hospital listings are usually a mix of marketing and guesswork. Anything we cannot label is left out.
            </p>
          </div>
          <ul className="grid gap-6 sm:grid-cols-3">
            {PROMISES.map((p) => (
              <li key={p.title}>
                <h3 className="display text-lg font-bold">{p.title}</h3>
                <p className="mt-1.5 text-sm text-white/85">{p.text}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="card mt-4 flex flex-wrap items-center justify-between gap-4 p-6">
          <div className="max-w-2xl">
            <h2 className="display text-xl font-bold">Work at a hospital, or spotted a mistake?</h2>
            <p className="mt-1">Tell us what is wrong and point us to a source. An editor reviews every suggestion before anything changes.</p>
          </div>
          <Link href="/corrections" className="btn-quiet">
            Suggest a correction
          </Link>
        </div>
      </section>
    </>
  );
}
