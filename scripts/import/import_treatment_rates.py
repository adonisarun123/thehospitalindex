#!/usr/bin/env python3
"""
Load a scheme rate list (CSV from scripts/sources/parse_cghs_rates.py) into `treatment_rate`.

    DATABASE_URL_UNPOOLED=... python3 scripts/import/import_treatment_rates.py data/import/<date>/cghs_rates.csv [--dry-run]

Replaces nothing silently: rows are upserted on (scheme, code, tier), so a
re-run with a newer list updates the amounts and keeps the URLs (the slug is
derived from the name and the code, and is kept once set).
Requires psycopg 3.
"""
import csv
import os
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from import_scrape import slugify, uid  # noqa: E402

SCHEME = "cghs"
EFFECTIVE_FROM = "2025-10-13"
SOURCE = ("authority_register", "CGHS rate list (Office Memorandum of 3 October 2025, Ministry of Health and Family Welfare)",
          "https://cghs.mohfw.gov.in/", "Published government office memorandum", None)


def main() -> None:
    import psycopg

    path = Path(sys.argv[1])
    dry = "--dry-run" in sys.argv
    url = os.environ.get("DATABASE_URL_UNPOOLED") or os.environ.get("DATABASE_URL")
    if not url:
        sys.exit("Set DATABASE_URL_UNPOOLED (or DATABASE_URL).")
    src_id = uid("src", "rates", SCHEME)
    rows = []
    slug_by_code: dict[str, str] = {}   # one URL per code, even where a tier prints the name differently
    with open(path, encoding="utf-8", newline="") as fh:
        for r in sorted(csv.DictReader(fh), key=lambda r: int(r["tier"])):
            name = re.sub(r"\s+", " ", r["name"]).strip()
            slug = slug_by_code.setdefault(r["code"], f"{slugify(name)[:70].strip('-')}-{r['code'].lower()}".strip("-"))
            rows.append((SCHEME, r["code"], slug, name, r["speciality"] or "Other", int(r["tier"]),
                         int(r["non_nabh_inr"]) * 100, int(r["nabh_inr"]) * 100, int(r["super_speciality_inr"]) * 100,
                         EFFECTIVE_FROM, src_id))
    with psycopg.connect(url) as conn, conn.cursor() as cur:
        cur.execute("""insert into source_record (id, kind, name, url, rights_basis, licence, observed_at)
                       values (%s,%s,%s,%s,%s,%s,%s) on conflict (id) do update set observed_at = excluded.observed_at""",
                    (src_id, *SOURCE, datetime.now(timezone.utc)))
        cur.executemany("""insert into treatment_rate (scheme, code, slug, name, speciality, tier, non_nabh_paise, nabh_paise,
                                                       super_speciality_paise, effective_from, source_record_id)
                           values (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
                           on conflict (scheme, code, tier) do update set name = excluded.name, speciality = excluded.speciality,
                             non_nabh_paise = excluded.non_nabh_paise, nabh_paise = excluded.nabh_paise,
                             super_speciality_paise = excluded.super_speciality_paise, effective_from = excluded.effective_from""", rows)
        cur.execute("select count(*), count(distinct code), count(distinct slug) from treatment_rate where scheme = %s", (SCHEME,))
        print("treatment_rate rows, codes, slugs:", cur.fetchone())
        if dry:
            conn.rollback()
            print("Dry run: rolled back.")
        else:
            conn.commit()
            print("Committed.")


if __name__ == "__main__":
    main()
