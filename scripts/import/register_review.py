#!/usr/bin/env python3
"""
Write the review sheet for rows a register import left open.

    DATABASE_URL_UNPOOLED=... python3 scripts/import/register_review.py cghs data/import/<date>

Reads <dir>/match_report_<register>.csv (ambiguous and possible-duplicate rows) and
writes db/data-fixes/register-decisions-<register>.csv with the evidence side by side.
A reviewer fills `decision` with match / new / skip (and corrects `branch_id` for a
match); blank rows stay open. `suggested` is a hint, never applied. Decisions already
in the file are kept. import_register.py reads the same file on its next run.
Read-only on the database.
"""
import csv
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from import_register import REGISTERS, core_score, km, tokens  # noqa: E402

COLS = ["register_key", "register_name", "register_address", "register_place", "outcome", "branch_id", "branch_name",
        "branch_address", "branch_status", "distance_km", "name_agreement", "suggested", "decision", "note"]


def main() -> None:
    import psycopg

    register, d = sys.argv[1], Path(sys.argv[2])
    recs = {r.key: r for r in REGISTERS[register]["loader"](d)}
    out_path = Path(__file__).resolve().parents[2] / "db" / "data-fixes" / f"register-decisions-{register}.csv"
    kept = {}
    if out_path.exists():
        with open(out_path, encoding="utf-8-sig", newline="") as fh:
            kept = {r["register_key"]: r for r in csv.DictReader(fh) if (r.get("decision") or "").strip()}
    with open(d / f"match_report_{register}.csv", encoding="utf-8", newline="") as fh:
        open_rows = [r for r in csv.DictReader(fh) if r["outcome"] in ("review_possible_duplicate", "ambiguous")]
    with psycopg.connect(os.environ["DATABASE_URL_UNPOOLED"]) as conn:
        info = {str(i): (n, a, la, ln, st) for i, n, a, la, ln, st in conn.execute(
            "select id, display_name, coalesce(address_line1, postal_address, ''), lat, lng, status from hospital_branch")}
    rows = list(kept.values())
    for r in open_rows:
        rec = recs.get(r["register_key"])
        if not rec or r["register_key"] in kept:
            continue
        name, addr, la, ln, status = info.get(r["branch_id"], ("", "", None, None, ""))
        dist = km(rec.lat, rec.lng, la, ln) if (rec.lat is not None and la is not None) else None
        agree = core_score(tokens(rec.name), tokens(name)) if name else 0.0
        suggested = ""
        if r["outcome"] == "review_possible_duplicate" and dist is not None:
            suggested = "match" if (dist <= 0.3 and agree >= 0.95) else ("new" if dist >= 3 else "")
        rows.append({"register_key": rec.key, "register_name": rec.name, "register_address": rec.address,
                     "register_place": f"{rec.city}, {rec.state}", "outcome": r["outcome"], "branch_id": r["branch_id"],
                     "branch_name": r["branch_name"], "branch_address": addr, "branch_status": status,
                     "distance_km": "" if dist is None else f"{dist:.2f}", "name_agreement": f"{agree:.2f}",
                     "suggested": suggested, "decision": "", "note": ""})
    with open(out_path, "w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=COLS, extrasaction="ignore")
        w.writeheader()
        w.writerows(rows)
    hints = {h: sum(1 for r in rows if r.get("suggested") == h) for h in ("match", "new", "")}
    print(f"{len(rows)} rows -> {out_path} (kept {len(kept)} earlier decisions; hints {hints})")


if __name__ == "__main__":
    main()
