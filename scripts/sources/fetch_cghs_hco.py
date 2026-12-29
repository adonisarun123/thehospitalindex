#!/usr/bin/env python3
"""
Fetch the CGHS empanelled healthcare organisation list from the public CGHS portal.

    python3 scripts/sources/fetch_cghs_hco.py data/import/<date>

ONE request: the same public JSON call the portal's own home page makes for
every visitor (no login, no captcha, no paging). Do not loop over cities or
call it more than once per refresh.

Output: <dir>/cghs_hco.json. Reuse basis: public CGHS portal listing, the same
basis as the NABH register (see build status, open decision 1).
"""
import json
import sys
import urllib.request
from pathlib import Path

URL = ("https://cghs.mohfw.gov.in/AHIMSG5/hislogin/getEmpanelledHospitalsLgnFtr"
       "?stateCode=&cityCode=&status=&tier=&category=")
UA = "TheHospitalIndex-data/1.0 (+https://www.thehospitalindex.com/sources)"


def main() -> None:
    out = Path(sys.argv[1]) / "cghs_hco.json"
    req = urllib.request.Request(URL, headers={"User-Agent": UA, "Accept": "application/json",
                                               "Referer": "https://cghs.mohfw.gov.in/"})
    with urllib.request.urlopen(req, timeout=120) as r:
        body = r.read()
    rows = json.loads(body).get("hospitalList") or []
    if len(rows) < 500:
        sys.exit(f"Only {len(rows)} rows returned: the portal may have changed. Nothing written.")
    out.write_bytes(body)
    print(f"{len(rows):,} CGHS records -> {out}")


if __name__ == "__main__":
    main()
