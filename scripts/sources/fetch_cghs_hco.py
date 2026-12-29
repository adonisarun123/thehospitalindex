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
import subprocess
import sys
from pathlib import Path

URL = ("https://cghs.mohfw.gov.in/AHIMSG5/hislogin/getEmpanelledHospitalsLgnFtr"
       "?stateCode=&cityCode=&status=&tier=&category=")
UA = "TheHospitalIndex-data/1.0 (+https://www.thehospitalindex.com/sources)"


def main() -> None:
    out = Path(sys.argv[1]) / "cghs_hco.json"
    # curl, not urllib: it uses the system trust store, which a python.org Python on macOS does not.
    body = subprocess.run(["curl", "-sS", "--fail", "-m", "120", "-A", UA, "-H", "Accept: application/json",
                           "-e", "https://cghs.mohfw.gov.in/", URL], check=True, capture_output=True).stdout
    rows = json.loads(body).get("hospitalList") or []
    if len(rows) < 500:
        sys.exit(f"Only {len(rows)} rows returned: the portal may have changed. Nothing written.")
    out.write_bytes(body)
    print(f"{len(rows):,} CGHS records -> {out}")


if __name__ == "__main__":
    main()
