import Link from "next/link";
import { posts } from "@/content/blog";
import { browseCounts } from "@/lib/queries/browse";
import { INSURERS, SCHEMES } from "@/lib/schemes";
import { urls } from "@/lib/urls";

/** Which entry is the page you are on: "hospitals", "specialties", "schemes", "scheme:<slug>", "insurer:<slug>", "prices". */
export type BrowseKey = "hospitals" | "specialties" | "schemes" | "prices" | `scheme:${string}` | `insurer:${string}`;

type Item = { key?: BrowseKey; href: string; label: string; count?: number };

const n = (v: number) => v.toLocaleString("en-IN");

async function groups(): Promise<{ title: string; items: Item[] }[]> {
  const c = await browseCounts();
  const schemes = Object.values(SCHEMES)
    .map((s) => ({ s, count: c.payers[s.code]?.branches ?? 0 }))
    .filter((x) => x.count > 0);
  const insurers = Object.values(INSURERS)
    .map((i) => ({ i, count: c.payers[i.code]?.branches ?? 0 }))
    .filter((x) => x.count > 0);
  const all: { title: string; items: Item[] }[] = [
    {
      title: "Hospitals",
      items: [
        { key: "hospitals", href: urls.country(), label: "By state", count: c.states },
        { key: "specialties", href: urls.specialties(), label: "By specialty", count: c.specialties },
        { href: urls.search(), label: "Search by name" },
      ],
    },
    {
      title: "Schemes and insurance",
      items: [
        ...schemes.map(({ s, count }) => ({ key: `scheme:${s.slug}` as BrowseKey, href: urls.scheme(s.slug), label: s.name, count })),
        ...insurers.map(({ i, count }) => ({ key: `insurer:${i.slug}` as BrowseKey, href: urls.insurer(i.slug), label: i.name, count })),
        { key: "schemes", href: "/schemes", label: "Overview" },
      ],
    },
    {
      title: "Costs",
      items: c.rates > 0 ? [{ key: "prices", href: urls.treatmentPrices(), label: "CGHS rates", count: c.rates }] : [],
    },
    {
      title: "Read",
      items: [
        { href: "/blog", label: "Patient guides", count: posts.length },
        { href: "/sources", label: "Sources and method" },
        { href: "/coverage", label: "Directory coverage" },
      ],
    },
  ];
  return all.filter((g) => g.items.length > 0);
}

function Menu({ data, current, dense }: { data: Awaited<ReturnType<typeof groups>>; current?: BrowseKey; dense?: boolean }) {
  return (
    <div className="grid gap-5">
      {data.map((g) => (
        <div key={g.title}>
          <p className="px-2.5 pb-1 text-xs font-semibold tracking-wider text-muted uppercase">{g.title}</p>
          <ul>
            {g.items.map((it) => {
              const on = it.key !== undefined && it.key === current;
              return (
                <li key={it.href}>
                  <Link
                    href={it.href}
                    aria-current={on ? "page" : undefined}
                    className={`flex items-center justify-between gap-3 rounded-lg px-2.5 no-underline ${dense ? "min-h-11 lg:min-h-9" : "min-h-11"} ${
                      on ? "bg-teal-tint font-semibold text-teal-dark" : "text-ink hover:bg-teal-tint"
                    }`}
                  >
                    <span>{it.label}</span>
                    {it.count !== undefined ? <span className="meta tabular-nums">{n(it.count)}</span> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

/**
 * The left-hand browse menu: every way into the directory, with live counts.
 * A column on wide screens, a collapsible sheet below 1024px (the same pattern
 * the filter rail uses). New schemes appear here once their list is imported.
 */
export async function BrowseRail({ current, dense }: { current?: BrowseKey; dense?: boolean }) {
  const data = await groups();
  return (
    <nav aria-label="Browse the directory">
      <details className="card p-4 lg:hidden">
        <summary className="flex min-h-11 cursor-pointer items-center font-semibold">Browse the directory</summary>
        <div className="mt-3">
          <Menu data={data} current={current} />
        </div>
      </details>
      <div className="hidden lg:block">
        <Menu data={data} current={current} dense={dense} />
      </div>
    </nav>
  );
}

/** A browse page's body: the menu on the left, the page's own content beside it. */
export function BrowseLayout({ current, children }: { current?: BrowseKey; children: React.ReactNode }) {
  return (
    <div className="wrap">
      <div className="grid gap-x-10 lg:grid-cols-[232px_minmax(0,1fr)]">
        <div className="pt-6 lg:border-r lg:border-line lg:pr-6 lg:pb-12">
          <BrowseRail current={current} />
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
