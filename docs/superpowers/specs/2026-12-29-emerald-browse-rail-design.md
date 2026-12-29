# Emerald redesign and the browse menu: design

29 December 2026. Chosen by the owner from four options on the design canvas
(https://claude.ai/artifact/FCTGPBKN5BQissJmKhjtjK): option C's colours with
option D's left-hand browse menu on the listing and scheme pages.

## Why

The site gained CGHS empanelment, a CGHS rate list, insurer networks and state
scheme lists in December. None of it was reachable from the home page, the top
bar had run out of room (the fifth link wrapped the nav onto two lines), and
the scheme and price pages were lists of inline links.

## Goals

- A dark emerald and mint identity on the brand surfaces: header, home hero, footer.
- One menu that shows every way into the directory and can grow as schemes are added.
- The new data visible on the home page, with live counts.

## Non-goals (this change)

- The hospital profile layout and the listing card. They pick up the new colours only.
- Insurer list pages. Insurers are counted on /schemes and shown on profiles.
- Dark inner pages. Long lists and profiles stay on a light ground for reading.

## Approaches considered

1. **Re-map the existing colour tokens, add a rail component (chosen).** `teal-*` keeps
   its name and becomes the emerald for links and actions; `night-*` and `mint` are added
   for dark surfaces. Every existing page re-skins without being edited. Cost: the token
   name no longer describes the colour.
2. **Rename tokens to `brand-*` across the codebase.** Cleaner names, about 40 files of
   mechanical churn that would conflict with open content branches. Not worth it now.
3. **Dark theme everywhere.** Closest to the option C mock-up, but long listings and
   profiles read worse on dark, and every amber and tint label would need a dark variant.

## What changes

- `globals.css`: emerald palette, `night`, `night-panel`, `night-line`, `night-muted`,
  `btn-mint`, `btn-night`, a mint focus ring inside `.on-night`. Contrast ratios are in the file.
- Header: dark; nav is Hospitals, Specialties, Schemes and insurance, Treatment prices,
  Guides. "How reviews work" stays in the footer.
- Home: dark hero with the search form, then tiles with live counts (CGHS with its
  largest towns, treatment prices, schemes and insurers, specialties, hospitals).
  The label explainer moves below the cities.
- `BrowseRail` / `BrowseLayout` (`src/components/browse-rail.tsx`): the left-hand menu,
  counts from `browseCounts()` (`src/lib/queries/browse.ts`, one request-cached read).
  A column from 1024px, a collapsible sheet below. A scheme appears once a published
  branch is matched to it.
- Rail on: /hospitals, state pages, /specialties, /schemes, scheme pages, /treatment-prices
  and its item pages, and above the filters on every listing (city, district, locality,
  city-specialty, city-service, city-scheme, search).
- New page `/schemes` (in the static sitemap): schemes with counts, insurers with counts.
- Scheme pages and the price index use ruled rows with counts instead of inline links.
- Counts always use the same test as the list they link to (published branches; payers
  read from their own register inside the refresh window; one row per price-list item).

## Left to a later change

Profile: cover and costs first, departments grouped by source label. Listing card:
drop the empty reviews panel until reviews exist. apple-icon.png still has the old teal.
