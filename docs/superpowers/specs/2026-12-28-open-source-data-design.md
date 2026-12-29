# Open-source data enrichment: design

28 December 2026. Owner: Arun. Reference site: hospitaldoor.in.

## Intent

Make The Hospital Index richer: more facts on each branch, more branches live, and new page
types people search for (scheme hospitals, treatment prices). Stay a hospitals-only directory
where every fact carries its source.

## What the reference site taught us

Everything HospitalDoor shows is rebuilt from government registers. Its terms forbid bulk
automated copying and point bulk requests to a partnership ask, so its site is not a source.
We go to the registers themselves. That also keeps our per-fact source labels honest.

## Goals

- Import official registers as first-class sources, matched to branches already on file.
- Let a register listing count as current operating evidence (no code change: the gate already
  reads `identity.operating_status` assertions from any current source).
- Scheme hubs by city and a national scheme page, built on register-checked empanelment only.
- Treatment price pages from the notified CGHS rate list.
- One importer that the next register plugs into with a small loader.

## Non-goals

Health centres and sub-centres, live blood stock, a doctor register check. (Scope the owner
agreed to: hospitals only, go deeper.)

## Anti-goals

- No copying of another directory's compiled data.
- No working round a portal's access control. Where a source blocks automated access we stop
  and ask the authority.
- No guessed facts: a town is set only when the source names it; a register row is attached
  to a branch only when name and location both agree.
- Nothing reaches production except through a reviewed merge and an explicit import run.

## Finding that changed the plan

"Widen the publish gate and thousands of staged branches go live" is wrong. Of 36,913 staged
branches, 8,896 have a town, 8,205 have operating evidence and only 865 have a checked contact.
None is held back by operating evidence alone; 7,270 have a town and evidence and lack only a
checked contact route. So new sources unlock branches only when they bring a contact (and, for
new branches, a town) along with the evidence. CGHS does: every row has a phone.

## Sources

| Source | Access | Status |
|---|---|---|
| CGHS empanelled list (cghs.mohfw.gov.in) | One public JSON request, the call the portal home page makes | Built |
| CGHS rate list (OM of 3 Oct 2025) | Published PDF | Built |
| PM-JAY empanelled list | Portal blocks automated access | Not fetched. Needs a data request to NHA, or state health agency lists |
| ABDM Health Facility Registry | API for registered ABDM partners | Not fetched. CGHS rows carry ABDM facility IDs, which we now store |
| Insurer network lists (ROHINI IDs) | Each insurer's PDF or sheet | Loader not written yet |
| LGD district master, NQAS, LaQshya, NOTTO, ESIC, state schemes | Varies | Not started |

Reuse basis for the CGHS list is "public portal listing", the same as NABH. That is open
decision 1 in the build status and still needs a view before these facts go live.

## Approaches considered

1. **Copy the reference site.** Fastest. Breaks its terms, has no provenance, inherits its merge errors. Rejected.
2. **One script per source, writing straight to tables.** Quick for one source; every later source repeats the matching and the write rules. Rejected.
3. **A register overlay importer with a loader per source (chosen).** One place for matching,
   provenance and the "add, never overwrite" rule; a new register is a loader and a registry entry.

## How it works

- `scripts/sources/fetch_cghs_hco.py`: one request, saves `cghs_hco.json`.
- `scripts/sources/parse_cghs_rates.py`: rate list PDF to CSV (needs pdfplumber).
- `scripts/import/import_register.py <register> <dir>`: matches each register row to a branch by
  an identifier on file, or name with distance, PIN or town; then adds the empanelment
  (`branch_payer`, mode `government_empanelment`), the ABDM facility ID, an operating-status
  assertion valid to the empanelment end date, the listed phone, coordinates and town where the
  branch has none, and the specialities it is empanelled for. Unmatched hospitals become new
  `staged` branches unless a similar branch is nearby (then a person decides). Clinics, dental
  and diagnostic centres are reported, not created. Every decision goes to
  `match_report_<register>.csv`.
- `scripts/import/import_treatment_rates.py`: loads `treatment_rate` (migration 0004).
- Site: `/schemes/[scheme]`, `/hospitals/[state]/[city]/scheme/[scheme]`, `/treatment-prices`,
  `/treatment-prices/[slug]`, a `schemes.xml` sitemap shard, `/sources` and navigation links.

## Rules that matter

- A scheme hub lists a branch only while the empanelment is register-checked, unexpired and
  read within the payer refresh window (90 days). The CGHS fetch and import must therefore run
  at least every quarter, or the hubs empty themselves.
- CGHS rates are labelled as what the scheme pays, never as a hospital's price.
- Published branches are only added to. Nothing is unpublished by the import.

## Left to the builder / next

Loaders for the other registers, a scheduled refresh, reviewed FAQ copy for the scheme hubs,
and the data team's pass over `match_report_cghs.csv` (ambiguous and possible-duplicate rows).
