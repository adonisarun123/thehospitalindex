#!/usr/bin/env python3
"""
Parse insurers' published network hospital lists (PDF) into CSVs.

    python3 scripts/sources/parse_insurer_lists.py data/import/<date>

Expects the PDFs saved in <dir> under the names in LISTS (the URLs are given
there; each is a single public file on the insurer's own website). Needs
pdfplumber. Writes <dir>/insurer_<code>.csv with one row per hospital:
rohini_id, name, address, city, state, pin, phone.

A row is kept only when it has a 13-digit ROHINI ID, a name, a state and a
6-digit PIN. Some PDFs print overlapping glyphs, which garbles a name here and
there; those rows are kept as read (they simply fail to match any branch).
"""
import csv
import re
import sys
from pathlib import Path

import pdfplumber

# code -> (file name in <dir>, source URL, column headers -> our fields)
LISTS = {
    "iffco-tokio": ("iffco_tokio_network.pdf",
                    "https://www.iffcotokio.co.in/content/dam/iffcotokio/iffco-pdf/sites/default/files/download_forms/List_Of_Hospitals_Empaneled_Under.pdf",
                    {"rohini code": "rohini_id", "hospital name": "name", "address": "address", "city": "city",
                     "state": "state", "pin": "pin", "hospital contact no": "phone"}),
    "manipalcigna": ("manipalcigna_network.pdf",
                     "https://www.manipalcigna.com/documents/d/guest/gic-empanelled-network-list-updated",
                     {"rohini id": "rohini_id", "hospital name": "name", "address 1": "address", "address 2": "address2",
                      "city": "city", "state": "state", "pin code": "pin"}),
}


def clean(s):
    return re.sub(r"\s+", " ", (s or "").replace("\n", " ")).strip()


def parse(pdf_path: Path, cols: dict) -> list[dict]:
    out, seen, idx = [], set(), None
    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages:
            for table in page.extract_tables():
                for r in table:
                    cells = [clean(c) for c in r]
                    heads = [c.lower() for c in cells]
                    if sum(1 for h in heads if h in cols) >= 4:
                        idx = {cols[h]: i for i, h in enumerate(heads) if h in cols}
                        continue
                    if not idx or len(cells) <= max(idx.values()):
                        continue
                    row = {k: cells[i] for k, i in idx.items()}
                    row["address"] = ", ".join(x for x in (row.get("address"), row.pop("address2", "")) if x and x != "-")
                    if not (re.fullmatch(r"\d{13}", row.get("rohini_id", "")) and row.get("name") and row.get("state")
                            and re.fullmatch(r"[1-9]\d{5}", row.get("pin", ""))) or row["rohini_id"] in seen:
                        continue
                    seen.add(row["rohini_id"])
                    out.append(row)
    return out


def main() -> None:
    d = Path(sys.argv[1])
    for code, (fname, _url, cols) in LISTS.items():
        if not (d / fname).exists():
            print(f"{code}: {fname} not in {d}, skipped")
            continue
        rows = parse(d / fname, cols)
        with open(d / f"insurer_{code}.csv", "w", newline="", encoding="utf-8") as fh:
            w = csv.DictWriter(fh, fieldnames=["rohini_id", "name", "address", "city", "state", "pin", "phone"], extrasaction="ignore")
            w.writeheader()
            w.writerows(rows)
        print(f"{code}: {len(rows):,} hospitals -> insurer_{code}.csv")


if __name__ == "__main__":
    main()
