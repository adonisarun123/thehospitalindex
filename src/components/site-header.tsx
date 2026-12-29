import Link from "next/link";
import { HeaderMenu } from "@/components/header-menu";
import { Mark, SearchIcon } from "@/components/icons";
import { SITE_NAME } from "@/lib/env";

const NAV = [
  ["/hospitals", "Browse by state"],
  ["/specialties", "Specialties"],
  ["/treatment-prices", "Treatment prices"],
  ["/blog", "Guides"],
  ["/how-reviews-work", "How reviews work"],
] as const;

/**
 * UX-01: the wordmark leads home; search stays reachable on every screen.
 *
 * Widths: the wordmark (196px) and five nav links (666px unwrapped) leave no room
 * for a 320px search field inside the 1216px content width, so the links used to
 * be squeezed onto two lines. The nav now never shrinks or wraps; the search field
 * takes what is left, and below 1280px it becomes an icon button.
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur">
      <div className="wrap flex h-16 items-center gap-2 sm:gap-3">
        <Link href="/" className="flex min-h-11 items-center gap-1.5 text-ink no-underline sm:gap-2">
          <Mark className="size-7 shrink-0 text-teal sm:size-8" />
          <span className="display text-base font-bold whitespace-nowrap sm:text-lg">{SITE_NAME}</span>
        </Link>

        <nav aria-label="Primary" className="ml-2 hidden shrink-0 lg:block xl:ml-4">
          <ul className="flex items-center gap-1">
            {NAV.map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="inline-flex min-h-11 items-center rounded-lg px-2.5 font-medium whitespace-nowrap text-ink hover:bg-teal-tint hover:text-teal-dark xl:px-3">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* A plain GET form: works without JavaScript and lands on the full search page. */}
        <form action="/search" method="get" role="search" aria-label="Quick search" className="ml-auto hidden min-w-0 flex-1 md:block md:max-w-xs lg:hidden xl:block">
          <label htmlFor="header-q" className="sr-only">
            Search hospitals, specialties or services
          </label>
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
            <input id="header-q" name="q" type="search" placeholder="Search hospitals or services" className="min-h-11 w-full rounded-full border border-line bg-canvas pr-4 pl-10 text-base placeholder:text-muted" />
          </div>
        </form>

        <Link href="/search" className="btn-quiet ml-auto shrink-0 px-3 md:hidden lg:inline-flex xl:hidden" aria-label="Search">
          <SearchIcon />
        </Link>
        <HeaderMenu links={NAV} />
      </div>
    </header>
  );
}
