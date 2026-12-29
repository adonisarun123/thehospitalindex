import "server-only";
import { cache } from "react";
import { sql, type SQL } from "drizzle-orm";
import { db } from "@/db/client";
import { POLICY } from "@/lib/policy";

async function many<T>(q: SQL): Promise<T[]> {
  const { rows } = await db().execute(q);
  return rows as T[];
}

export type PayerCount = { code: string; name: string; kind: "insurer" | "tpa" | "government_scheme"; branches: number; towns: number };
export type BrowseCounts = {
  branches: number;
  states: number;
  towns: number;
  specialties: number;
  services: number;
  /** Items on the CGHS rate list as the price index lists them (one Tier I row each). */
  rates: number;
  /** Payers read from their own register and still inside the refresh window, keyed by payer code. */
  payers: Record<string, PayerCount>;
};

/**
 * The counts the browse menu and the home page show. Published branches only,
 * and payers under the same test the payer filter applies, so a number here
 * always matches the list it links to. Cached for the length of one request.
 */
export const browseCounts = cache(async (): Promise<BrowseCounts> => {
  const [totals, taxa, payers] = await Promise.all([
    many<{ branches: number; states: number; towns: number }>(sql`
      select count(*)::int as branches, count(distinct state_id)::int as states, count(distinct settlement_id)::int as towns
      from hospital_branch where status = 'published'`),
    many<{ specialties: number; services: number; rates: number }>(sql`
      select (select count(*) from specialty where is_active)::int as specialties,
        (select count(*) from service where is_active)::int as services,
        (select count(*) from treatment_rate where scheme = 'cghs' and tier = 1)::int as rates`),
    many<PayerCount>(sql`
      select p.payer_code as code, min(p.payer_name) as name, min(p.payer_kind::text) as kind,
        count(distinct b.id)::int as branches, count(distinct b.settlement_id)::int as towns
      from branch_payer p join hospital_branch b on b.id = p.branch_id
      where b.status = 'published' and p.status = 'checked_against_source'
        and (p.expires_on is null or p.expires_on >= current_date)
        and p.last_checked_at > now() - make_interval(days => ${POLICY.refreshDays.payers})
      group by p.payer_code`),
  ]);
  return {
    ...(totals[0] ?? { branches: 0, states: 0, towns: 0 }),
    ...(taxa[0] ?? { specialties: 0, services: 0, rates: 0 }),
    payers: Object.fromEntries(payers.map((p) => [p.code, p])),
  };
});
