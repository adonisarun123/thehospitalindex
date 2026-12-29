#!/usr/bin/env python3
"""
Parse the CGHS rate list (Office Memorandum F.No.5-16/CGHS(HQ)/HEC/2024(PartI),
3 Oct 2025, in force from 13 Oct 2025) into a CSV.

    python3 scripts/sources/parse_cghs_rates.py <om.pdf> <out.csv>

Needs pdfplumber (`pip3 install pdfplumber`). The OM prints three tables
(Tier I / II / III cities), each with semi-private ward rates for non-NABH,
NABH and super-speciality hospitals. Rows are read from the PDF's own table
grid; a row is kept only when its code, name and all three rates parse.
"""
import csv
import re
import sys

import pdfplumber

TIER = re.compile(r"CGHS rates for Tier\s+(I{1,3})\b")
CODE = re.compile(r"^[A-Z]{2,3}\d{3,4}[A-Z]?$")


def clean(s):
    return re.sub(r"\s+", " ", (s or "").replace("\n", " ")).strip()


def main() -> None:
    pdf_path, out_path = sys.argv[1], sys.argv[2]
    rows, bad, tier = [], 0, None
    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages:
            m = TIER.search(page.extract_text() or "")
            if m:
                tier = len(m.group(1))
            if tier is None:
                continue
            for table in page.extract_tables():
                for r in table:
                    if not r or len(r) < 7:
                        continue
                    code = clean(r[1])
                    if not CODE.match(code):
                        continue
                    rates = [clean(x).replace(",", "") for x in r[3:6]]
                    name = clean(r[2])
                    if not name or not all(x.isdigit() for x in rates):
                        bad += 1
                        continue
                    rows.append((tier, clean(r[0]), code, name, *rates, clean(r[6])))
    with open(out_path, "w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["tier", "sr_no", "code", "name", "non_nabh_inr", "nabh_inr", "super_speciality_inr", "speciality"])
        w.writerows(rows)
    by_tier = {t: sum(1 for r in rows if r[0] == t) for t in (1, 2, 3)}
    print(f"{len(rows):,} rate rows {by_tier}; {bad} rows skipped as unparseable -> {out_path}")


if __name__ == "__main__":
    main()
