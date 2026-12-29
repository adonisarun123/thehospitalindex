import "server-only";
import { sql, type SQL } from "drizzle-orm";
import { db } from "@/db/client";
import { POLICY } from "@/lib/policy";

async function many<T>(q: SQL): Promise<T[]> {
  const { rows } = await db().execute(q);
  return rows as T[];
}

/** A current empanelment read from the scheme's own register: the same test the payer filter applies. */
const current = (code: string) => sql`exists (select 1 from branch_payer p where p.branch_id = b.id and p.payer_code = ${code}
  and p.status = 'checked_against_source' and (p.expires_on is null or p.expires_on >= current_date)
  and p.last_checked_at > now() - make_interval(days => ${POLICY.refreshDays.payers}))`;

export type SchemeCity = { name: string; slug: string; stateName: string; stateSlug: string; published: number; indexable: number };

/** Towns with published branches empanelled under the scheme, largest first. */
export function citiesForScheme(code: string): Promise<SchemeCity[]> {
  return many<SchemeCity>(sql`
    select g.name, g.slug, st.name as "stateName", st.slug as "stateSlug",
      count(*)::int as published, count(*) filter (where b.is_indexable)::int as indexable
    from hospital_branch b
    join geography g on g.id = b.settlement_id
    join geography st on st.id = b.state_id
    where b.status = 'published' and ${current(code)}
    group by g.id, g.name, g.slug, st.name, st.slug
    order by 5 desc, 1`);
}

/* ───────────────────────── scheme rate lists ───────────────────────── */

export type RateListItem = { code: string; slug: string; name: string; speciality: string; nabh: number };
export type RateTier = { tier: number; nonNabh: number; nabh: number; superSpeciality: number };
export type Rate = { code: string; slug: string; name: string; speciality: string; effectiveFrom: string; tiers: RateTier[] };

/** One row per treatment: the Tier I, NABH-accredited rate in rupees, for the index page. */
export function listRates(scheme: string): Promise<RateListItem[]> {
  return many<RateListItem>(sql`
    select code, slug, name, speciality, (nabh_paise / 100)::int as nabh
    from treatment_rate where scheme = ${scheme} and tier = 1
    order by speciality, name`);
}

export async function getRate(scheme: string, slug: string): Promise<Rate | null> {
  const rows = await many<{ code: string; slug: string; name: string; speciality: string; effectiveFrom: string } & RateTier>(sql`
    select code, slug, name, speciality, effective_from::text as "effectiveFrom", tier::int as tier,
      (non_nabh_paise / 100)::int as "nonNabh", (nabh_paise / 100)::int as nabh,
      (super_speciality_paise / 100)::int as "superSpeciality"
    from treatment_rate where scheme = ${scheme} and slug = ${slug} order by tier`);
  if (!rows.length) return null;
  const { code, name, speciality, effectiveFrom } = rows[0];
  return { code, slug, name, speciality, effectiveFrom, tiers: rows.map(({ tier, nonNabh, nabh, superSpeciality }) => ({ tier, nonNabh, nabh, superSpeciality })) };
}

/** Other treatments under the same speciality heading, for related links. */
export function relatedRates(scheme: string, speciality: string, exceptSlug: string): Promise<RateListItem[]> {
  return many<RateListItem>(sql`
    select code, slug, name, speciality, (nabh_paise / 100)::int as nabh
    from treatment_rate where scheme = ${scheme} and tier = 1 and speciality = ${speciality} and slug <> ${exceptSlug}
    order by name limit 12`);
}

/* ───────────────────────── sitemap ───────────────────────── */

/** Scheme and insurer pages, their city hubs that meet the data-summary threshold, and the rate pages. */
export async function schemeSitemap(
  schemes: { code: string; slug: string }[],
  insurers: { code: string; slug: string }[] = [],
): Promise<{ path: string; lastmod: string | null }[]> {
  const out: { path: string; lastmod: string | null }[] = [];
  const min = POLICY.index.dataSummaryHubs ? POLICY.index.dataSummaryMinBranches : Number.MAX_SAFE_INTEGER;
  for (const s of schemes) {
    const cities = await citiesForScheme(s.code);
    if (cities.some((c) => c.published > 0)) out.push({ path: `/schemes/${s.slug}`, lastmod: null });
    for (const c of cities)
      if (c.indexable >= min) out.push({ path: `/hospitals/${c.stateSlug}/${c.slug}/scheme/${s.slug}`, lastmod: null });
  }
  for (const i of insurers) {
    const cities = await citiesForScheme(i.code);
    if (cities.reduce((sum, c) => sum + c.published, 0) >= POLICY.index.dataSummaryMinBranches) out.push({ path: `/insurers/${i.slug}`, lastmod: null });
    for (const c of cities)
      if (c.indexable >= min) out.push({ path: `/hospitals/${c.stateSlug}/${c.slug}/insurer/${i.slug}`, lastmod: null });
  }
  const rates = await many<{ slug: string }>(sql`select distinct slug from treatment_rate order by 1`);
  if (rates.length) out.push({ path: "/treatment-prices", lastmod: null });
  for (const r of rates) out.push({ path: `/treatment-prices/${r.slug}`, lastmod: null });
  return out;
}
