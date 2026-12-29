#!/usr/bin/env python3
"""
Fetch and parse the state scheme empanelment lists that state health agencies publish openly.

    python3 scripts/sources/fetch_state_schemes.py data/import/<date>

Needs pdfplumber and curl. Each list is a set of published files or one public page;
every file is requested once. Portals that answer with a captcha, a login or a block
are not in this script on purpose (see the design doc).

Output: <dir>/state_<code>.csv with key, name, district, state, kind, specialities, as_on.
The nodal officers' names and e-mail addresses printed in some lists are not kept.
"""
import csv
import re
import subprocess
import sys
from pathlib import Path

import pdfplumber

UA = "TheHospitalIndex-data/1.0 (+https://www.thehospitalindex.com/sources)"
FIELDS = ["key", "name", "district", "state", "kind", "specialities", "as_on"]


def curl(url: str, out: Path) -> None:
    if not out.exists():
        subprocess.run(["curl", "-sS", "--fail", "-L", "-m", "120", "-A", UA, "-o", str(out), url], check=True)


def clean(s) -> str:
    return re.sub(r"\s+", " ", (s or "").replace("\n", " ")).strip()


def pdf_rows(path: Path, want: dict):
    """Yield (first-page text, {field: value}) for table rows under a header row that names the wanted columns."""
    with pdfplumber.open(path) as pdf:
        head_text = pdf.pages[0].extract_text() or ""
        idx = None
        for page in pdf.pages:
            for table in page.extract_tables():
                for r in table:
                    cells = [clean(c) for c in r]
                    heads = [c.lower() for c in cells]
                    if sum(1 for h in heads if h in want) >= 2:
                        idx = {want[h]: i for i, h in enumerate(heads) if h in want}
                        continue
                    if idx and len(cells) > max(idx.values()):
                        yield head_text, {k: cells[i] for k, i in idx.items()}


def as_on(text: str) -> str:
    m = re.search(r"as on\s+([0-9]{1,2}[/-][0-9]{1,2}[/-][0-9]{4}|[0-9]{1,2}(?:st|nd|rd|th)?\s+\w+\s+[0-9]{4})", text, re.I)
    return m.group(1) if m else ""


def haryana(d: Path, code: str, page_url: str, want: dict) -> list[dict]:
    raw = d / "state_raw"
    raw.mkdir(exist_ok=True)
    index = raw / f"{code}_index.html"
    curl(page_url, index)
    links = list(dict.fromkeys(re.findall(r'href="([^"]+\.pdf)"', index.read_text(encoding="utf-8", errors="ignore"))))
    out, seen = [], set()
    for n, url in enumerate(links):
        f = raw / f"{code}_{n:02d}.pdf"
        try:
            curl(url, f)
        except subprocess.CalledProcessError:
            print(f"  {code}: could not fetch {url}")
            continue
        for text, row in pdf_rows(f, want):
            m = re.search(r"District\s+([A-Za-z .]+?)\s*(?:\(|As On|under)", text, re.I)
            district = clean(row.get("district") or (m.group(1) if m else "")).title()
            if not re.fullmatch(r"HOSP[0-9A-Z]{5,}", row.get("key", "")) or not row.get("name") or not district or row["key"] in seen:
                continue
            seen.add(row["key"])
            out.append({"key": row["key"], "name": row["name"], "district": district,
                        "state": clean(row.get("state", "")).title() or "Haryana",
                        "kind": row.get("kind", "").title(), "specialities": "", "as_on": as_on(text)})
    return out


def punjab(d: Path) -> list[dict]:
    raw = d / "state_raw"
    raw.mkdir(exist_ok=True)
    f = raw / "mmsy-punjab.pdf"
    curl("https://sha.punjab.gov.in/shapunjab/documents/List-of-Empanled-Hospitals-under-MMSY.pdf", f)
    out, seen = [], set()
    for text, row in pdf_rows(f, {"facility id": "key", "hospital name": "name", "district": "district",
                                   "hospital type": "kind", "speciality selected": "specialities"}):
        if not re.fullmatch(r"HOSP[0-9A-Z]{5,}", row.get("key", "")) or not row.get("name") or row["key"] in seen:
            continue
        seen.add(row["key"])
        out.append({"key": row["key"], "name": row["name"], "district": row["district"].title(), "state": "Punjab",
                    "kind": row.get("kind", "").title(), "specialities": row.get("specialities", ""), "as_on": as_on(text)})
    return out


def meghalaya(d: Path) -> list[dict]:
    raw = d / "state_raw"
    raw.mkdir(exist_ok=True)
    f = raw / "mhis-meghalaya.html"
    curl("https://mhis.org.in/empaneled-hospitals/", f)
    out = []
    for tr in re.findall(r"(?is)<tr[^>]*>(.*?)</tr>", f.read_text(encoding="utf-8", errors="ignore")):
        c = [clean(re.sub(r"<[^>]+>", " ", x)) for x in re.findall(r"(?is)<td[^>]*>(.*?)</td>", tr)]
        if len(c) >= 4 and c[0].isdigit() and c[1]:
            out.append({"key": "mhis:" + re.sub(r"[^a-z0-9]+", "-", f"{c[1]} {c[3]}".lower()).strip("-"), "name": c[1],
                        "district": c[3].title(), "state": "Meghalaya", "kind": c[2].title(), "specialities": "", "as_on": ""})
    return out


LISTS = {
    "pm-jay-haryana": lambda d: haryana(d, "pm-jay-haryana", "https://ayushmanbharat.haryana.gov.in/pm-jay/",
                                         {"hospital id": "key", "hospital name": "name", "hospital type": "kind"}),
    "cchf-haryana": lambda d: haryana(d, "cchf-haryana", "https://ayushmanbharat.haryana.gov.in/cchf/",
                                       {"hospital id": "key", "hospital name": "name", "state": "state", "district": "district",
                                        "hospital type": "kind"}),
    "mmsy-punjab": punjab,
    "mhis-meghalaya": meghalaya,
}


def main() -> None:
    d = Path(sys.argv[1])
    for code, fn in LISTS.items():
        rows = fn(d)
        with open(d / f"state_{code}.csv", "w", newline="", encoding="utf-8") as fh:
            w = csv.DictWriter(fh, fieldnames=FIELDS)
            w.writeheader()
            w.writerows(rows)
        districts = len({r["district"] for r in rows})
        print(f"{code}: {len(rows):,} hospitals in {districts} districts, as on {rows[0]['as_on'] if rows else '-'} -> state_{code}.csv")


if __name__ == "__main__":
    main()
