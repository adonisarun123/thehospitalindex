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

## Second change, same day: profile, listing card, home-screen icon

Asked for by the owner after seeing the first build.

- **Profile** (`src/app/hospital/[slug]/page.tsx`):
  - A facts strip under the name: emergency department, accreditation, government schemes,
    cashless insurers, departments. A cell appears only when we hold the fact; the strip
    needs at least two.
  - "Cover and costs" is the first section. Payers read from a scheme's or insurer's own list
    are a table (arrangement, validity, source and date); a CGHS branch links to the rate list.
    Payers the hospital lists itself sit below, grouped under their label. Indicative charges
    moved here from "Planning a visit".
  - Departments and services are grouped under their trust label, shown once with the date
    (or date span), instead of one label per row. Groups over 14 collapse the rest behind
    "Show more" (a `<details>`, so the links stay in the page).
  - "Overview" renders only when there is overview text or a source conflict; the address
    detail and emergency note it carried are in the contact panel.
  - With no reviews, the reviews section is a short note after "Planning a visit" and leaves
    the page navigation. With reviews it is unchanged.
  - Sources that read as the same line (same name and date) are listed once. This also removes
    a React duplicate-key error the old list raised.
  - `Payer` gains `payerCode` (`src/lib/queries/profile.ts`).
- **Listing card** (`src/components/branch-card.tsx`): the "No patient reviews yet" line is gone;
  without a rating or an outside review link the right column is actions only.
- **`apple-icon.png`**: recoloured to night and mint, same shape.

## Third change, same day: insurer pages and cover on cards

Asked for by the owner ("fix the still open ones").

- **Insurer pages.** `INSURERS` in `src/lib/schemes.ts` (IFFCO Tokio, ManipalCigna) mirrors `SCHEMES`.
  `/insurers/[insurer]` lists the towns with counts; `/hospitals/[state]/[city]/insurer/[insurer]`
  is the city hub (`src/lib/routes/city-insurer.ts`, the city-scheme route with insurer wording).
  Both use the payer test the scheme pages use (read from the insurer's own list, inside the
  refresh window) and the same indexing thresholds. `insurer` joins the reserved URL segments.
  They are in the `schemes.xml` sitemap shard, the browse menu and `/schemes`.
  A new insurer needs its import register and one entry in `INSURERS`.
- **Cover on the listing card.** The card query returns `payers` (same test). Up to three chips:
  a scheme by its short name ("CGHS"), an insurer as "Cashless: IFFCO Tokio".
- **Profile.** A register-checked payer's name links to its scheme or insurer page.
- **Vercel.** `DATABASE_URL` (pooled) now targets Preview as well as Production, so branch previews
  render data pages. Preview builds still run no migrations (`scripts/vercel-build.mjs` gates on
  `VERCEL_ENV`), and `DATABASE_URL_UNPOOLED` stays Production-only.

## Still open

Registry IDs (ROHINI, ABDM) on the profile: the profile query does not expose them.
Insurer pages cover only the two insurers whose lists are imported.
