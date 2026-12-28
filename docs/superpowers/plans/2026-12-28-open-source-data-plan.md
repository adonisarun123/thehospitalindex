# Open-source data enrichment: plan

Design: `docs/superpowers/specs/2026-12-28-open-source-data-design.md`. Branch: `data/2026-12-open-sources`.

| # | Step | Check | State |
|---|---|---|---|
| 1 | Fetch the CGHS list (one request) into `data/import/2026-12-28/` | 2,770 rows, all with name, address, phone, ABDM ID | Done |
| 2 | Parse the CGHS rate list PDF to CSV | 5,991 rows, 1,998 codes, no duplicate (tier, code) | Done |
| 3 | Migration 0004 `treatment_rate` (drizzle-kit generated) | Applies on a Neon test branch | Done |
| 4 | `import_register.py` with the CGHS loader and matcher | 9 unit tests; dry run; hand check of the weakest matches per rule | Done |
| 5 | `import_treatment_rates.py` | Row, code and slug counts agree | Done |
| 6 | Run 3 to 5 and `recompute-derived.ts --publish` on Neon branch `open-sources-2026-12-28` | Counts before and after | See build status |
| 7 | Scheme hubs, scheme page, price pages, sitemap shard, sources page, navigation | tsc, eslint, vitest, production build | Done |
| 8 | Data team reviews `match_report_cghs.csv` | Ambiguous and possible-duplicate rows resolved | Owner |
| 9 | Decide reuse basis for the CGHS list (open decision 1) | Recorded in build status | Owner |
| 10 | Merge, then run steps 1 and 4 to 6 against production | Live pages return 200; hub counts match the test branch | Owner says go |
| 11 | Schedule the CGHS refresh inside the 90-day payer window | A dated run in `content-ops/log.md` or its own log | Next |
| 12 | Next loaders: insurer lists, NQAS, NOTTO, ESIC, LGD districts; data requests for PM-JAY and ABDM | One loader and report each | Next |

## Production run (step 10), in order

```
python3 scripts/sources/fetch_cghs_hco.py data/import/<date>
python3 scripts/import/import_register.py cghs data/import/<date> --dry-run   # read the counts
python3 scripts/import/import_register.py cghs data/import/<date>
python3 scripts/import/import_treatment_rates.py data/import/<date>/cghs_rates.csv
npx tsx scripts/recompute-derived.ts --publish
```

Take a Neon snapshot first. The migration itself applies on the production build.
