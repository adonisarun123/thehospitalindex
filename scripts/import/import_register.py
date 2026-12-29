#!/usr/bin/env python3
"""
Overlay an official register (a scheme empanelment list, a certification list)
onto the directory.

    DATABASE_URL_UNPOOLED=... python3 scripts/import/import_register.py cghs data/import/2026-12-28 [--dry-run] [--no-create]

For each register record, in ONE transaction:
  * match it to a branch already in the directory (see `judge`): an identifier
    already on file, or name + distance, or name + PIN, or name + town;
  * on a match, add what the register states: the empanelment (branch_payer),
    its identifier (e.g. the ABDM facility ID), a current operating-status
    assertion, the listed phone, coordinates and town where the branch has
    none, and the specialities it is empanelled for;
  * with no match, create a new `staged` branch when the record is a hospital
    by name (clinics, dental and diagnostic centres are reported, not created).

Nothing is published here and nothing already on a branch is overwritten:
facts are added, an unverified phone the register repeats is promoted, a
hospital-listed scheme row the register confirms is upgraded. Published
branches are only added to. Run `npx tsx scripts/recompute-derived.ts --publish`
afterwards; the TypeScript gate decides what goes live.

Every decision is written to <dir>/match_report_<register>.csv for review.
Rows the matcher leaves open (ambiguous, possible duplicate) are settled by a
person in db/data-fixes/register-decisions-<register>.csv: `match` (to the
branch_id given), `new` (create a branch) or `skip`. That file is read on every run.
Re-running is safe: ids are derived from the register key.

Adding a register: write a loader that returns `Rec`s and add it to REGISTERS.
Requires psycopg 3.
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import json
import math
import os
import re
import sys
from collections import Counter, defaultdict
from dataclasses import dataclass, field
from datetime import date, datetime, timezone
from difflib import SequenceMatcher
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from import_scrape import NOT_A_PLACE_EXACT, display_name, norm, norm_alias, slugify, uid  # noqa: E402

PIN_IN_TEXT = re.compile(r"(?<!\d)([1-9]\d{5})(?!\d)")
SLUG = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")


@dataclass
class Rec:
    key: str                      # stable key in the register
    name: str
    state: str
    city: str = ""
    address: str = ""
    pin: str | None = None
    lat: float | None = None
    lng: float | None = None
    phone: str | None = None      # E.164
    ident: tuple[str, str] | None = None   # (namespace, value), e.g. ("hfr", "IN0710007743")
    plan: str | None = None       # e.g. "Tier 1"
    valid_from: date | None = None
    valid_to: date | None = None
    specialities: list[str] = field(default_factory=list)
    reference: str = ""


# ───────────────────────── CGHS ─────────────────────────

# CGHS speciality label -> specialty codes in the reference taxonomy. Billing heads
# ("Ward charges", "Implants", "Consultation", "Biopsies"...) are not departments and are left out.
CGHS_SPECIALITY = {
    "general surgery": ["general-surgery"], "orthopaedics": ["orthopaedics"], "critical care": ["critical-care"],
    "nephrology and urology": ["nephrology", "urology"], "urology": ["urology"],
    "obstetrics and gynaecology": ["obstetrics-gynaecology"], "obstetrics & gynaecology": ["obstetrics-gynaecology"],
    "dentistry": ["dentistry"], "cardiology": ["cardiology"], "ent": ["ent"], "otorhinolaryngology": ["ent"],
    "pulmonology": ["pulmonology"], "ophthalmology": ["ophthalmology"], "opthalmology": ["ophthalmology"],
    "neuro-surgery": ["neurosurgery"], "neuro surgery": ["neurosurgery"], "neurology": ["neurology"],
    "medical gastroenterology": ["gastroenterology"], "surgical oncology": ["surgical-oncology"],
    "medical oncology": ["oncology"], "radiation oncology": ["radiation-oncology"],
    "burns and plastic surgery": ["plastic-surgery"], "plastic & reconstructive surgery": ["plastic-surgery"],
    "cardiovascular and cardiac surgery": ["cardiothoracic-surgery"],
    "cardio-thoracic & vascular surgery": ["cardiothoracic-surgery"], "skin": ["dermatology"],
    "paediatric surgery": ["paediatric-surgery"], "general medicine": ["general-medicine"],
    "paediatric medical management": ["paediatrics"], "radiology": ["radiology"],
    "oral & maxillofacial surgery": ["oral-maxillofacial-surgery"], "infectious diseases": ["infectious-diseases"],
    "ayurveda": ["ayurveda"], "palliative medicine": ["palliative-care"],
}


def e164_in(raw: str | None) -> str | None:
    """An Indian number as E.164, or None. Takes the first usable number in the field."""
    for part in re.split(r"[,/;]|\s{2,}", raw or ""):
        d = re.sub(r"\D", "", part)
        if len(d) == 12 and d.startswith("91"):
            d = d[2:]
        if len(d) == 11 and d.startswith("0"):
            d = d[1:]
        if len(d) == 10 and d[0] != "0":
            return "+91" + d
    return None


def parse_day(s: str | None) -> date | None:
    try:
        return datetime.strptime((s or "")[:10], "%Y-%m-%d").date()
    except ValueError:
        return None


def load_cghs(d: Path) -> list[Rec]:
    rows = json.loads((d / "cghs_hco.json").read_text(encoding="utf-8"))["hospitalList"]
    out: dict[str, Rec] = {}
    today = date.today()
    for x in rows:
        if str(x.get("statusCode")) not in ("1", "2"):   # 1 Empanelled, 2 upgraded; both are on the current panel
            continue
        end = parse_day(x.get("validityEnd"))
        if end and end < today:
            continue
        hfr = (x.get("hfrId") or "").strip()
        name = re.sub(r"\s+", " ", (x.get("hospitalName") or "").strip())
        city_state = [p.strip() for p in (x.get("cityState") or "").split(",")]
        if not name or len(city_state) < 2:
            continue
        key = hfr if re.fullmatch(r"IN\d{10}", hfr) else "nohfr:" + hashlib.sha1(f"{name}|{x.get('address')}".encode()).hexdigest()[:16]
        if key in out:
            continue
        lat = lng = None
        m = re.search(r"q=(-?\d+\.\d+),(-?\d+\.\d+)", x.get("mapLink") or "")
        if m and 6 <= float(m.group(1)) <= 38 and 68 <= float(m.group(2)) <= 98:
            lat, lng = float(m.group(1)), float(m.group(2))
        address = re.sub(r"\s+", " ", (x.get("address") or "")).strip(" ,")
        pin = PIN_IN_TEXT.search(address)
        start = parse_day(x.get("validityStart"))
        specs = [re.sub(r'[\[\]"]', "", s).strip() for s in (x.get("specialities") or "").split(",")]
        tier = (x.get("tier") or "").strip()
        out[key] = Rec(
            key=key, name=name, state=city_state[-1], city=", ".join(city_state[:-1]), address=address,
            pin=pin.group(1) if pin else None, lat=lat, lng=lng, phone=e164_in(x.get("contactNo")),
            ident=("hfr", hfr) if key == hfr else None, plan=tier if tier.startswith("Tier") else None,
            valid_from=start if (start and end and start < end) else None, valid_to=end,
            specialities=[s for s in specs if s], reference=f"CGHS empanelled list{', HFR ID ' + hfr if key == hfr else ''}",
        )
    return list(out.values())


def insurer_loader(code: str, label: str):
    """Loader for an insurer's network list parsed by scripts/sources/parse_insurer_lists.py."""
    def load(d: Path) -> list[Rec]:
        out = []
        with open(d / f"insurer_{code}.csv", encoding="utf-8", newline="") as fh:
            for x in csv.DictReader(fh):
                out.append(Rec(key=x["rohini_id"], name=x["name"], state=x["state"], city=x["city"], address=x["address"],
                               pin=x["pin"], phone=e164_in(x.get("phone")), ident=("rohini", x["rohini_id"]),
                               reference=f"{label}, ROHINI ID {x['rohini_id']}"))
        return out
    return load


# An insurer's list says who is in its cashless network, and nothing else we rely on: it is not taken as
# proof a hospital is operating, it never creates a branch or sets a place, and its phone number is used
# only to confirm a number already on file (two sources agreeing), never added on its own.
INSURER_POLICY = {"payer_mode": "cashless", "operating_evidence": False, "add_phone": False, "set_geo": False,
                  "create": False, "speciality_map": {}, "contact_label": None}

def state_loader(code: str, label: str, namespace: str | None):
    """Loader for a state scheme list parsed by scripts/sources/fetch_state_schemes.py (name and district only)."""
    def load(d: Path) -> list[Rec]:
        out = []
        with open(d / f"state_{code}.csv", encoding="utf-8", newline="") as fh:
            for x in csv.DictReader(fh):
                ref = f"{label}{', as on ' + x['as_on'] if x['as_on'] else ''}, ID {x['key']}"
                out.append(Rec(key=x["key"], name=x["name"], state=x["state"], city=x["district"],
                               ident=(namespace, x["key"]) if namespace else None,
                               specialities=[s.strip() for s in x["specialities"].split(",") if s.strip()], reference=ref))
        return out
    return load


# A state health agency's list is an official register: it counts as operating evidence. It gives a name and
# a district only, so it never creates a branch, and the contact numbers some lists print belong to nodal
# officers, so no phone is taken from it.
STATE_POLICY = {"payer_mode": "government_empanelment", "operating_evidence": True, "add_phone": False, "set_geo": True,
                "create": False, "contact_label": None}


def state_register(code, payer_code, payer_name, label, url, namespace, plan=None):
    return {"loader": state_loader(code, label, namespace),
            "source": ("authority_register", f"{label} ({url.split('/')[2]})", url, f"State health agency's published list ({url.split('/')[2]})", None),
            "payer": ("government_scheme", payer_code, payer_name), "plan": plan,
            "speciality_map": CGHS_SPECIALITY, **STATE_POLICY}


REGISTERS = {
    "pm-jay-haryana": state_register("pm-jay-haryana", "pm-jay", "PM-JAY", "Haryana AB PM-JAY empanelled hospital list",
                                     "https://ayushmanbharat.haryana.gov.in/pm-jay/", "pmjay", plan="Haryana"),
    "cchf-haryana": state_register("cchf-haryana", "cchf-haryana", "CCHF (Haryana)", "Haryana CCHF empanelled hospital list",
                                   "https://ayushmanbharat.haryana.gov.in/cchf/", "cchf-haryana"),
    "mmsy-punjab": state_register("mmsy-punjab", "mmsy-punjab", "MMSY (Punjab)", "Punjab MMSY empanelled hospital list",
                                  "https://sha.punjab.gov.in/shapunjab/empanelled-hospitals", "mmsy-punjab"),
    "mhis-meghalaya": state_register("mhis-meghalaya", "mhis-meghalaya", "MHIS (Meghalaya)", "Meghalaya MHIS empanelled hospital list",
                                     "https://mhis.org.in/empaneled-hospitals/", None),
    "iffco-tokio": {
        "loader": insurer_loader("iffco-tokio", "IFFCO Tokio network hospital list"),
        "source": ("editor_verified_public", "IFFCO Tokio network hospital list (iffcotokio.co.in)",
                   "https://www.iffcotokio.co.in/", "Insurer's published network list (iffcotokio.co.in)", None),
        "payer": ("insurer", "iffco-tokio", "IFFCO Tokio General Insurance"),
        **INSURER_POLICY,
    },
    "manipalcigna": {
        "loader": insurer_loader("manipalcigna", "ManipalCigna network hospital list"),
        "source": ("editor_verified_public", "ManipalCigna network hospital list (manipalcigna.com)",
                   "https://www.manipalcigna.com/", "Insurer's published network list (manipalcigna.com)", None),
        "payer": ("insurer", "manipalcigna", "ManipalCigna Health Insurance"),
        **INSURER_POLICY,
    },
    "cghs": {
        "loader": load_cghs,
        "source": ("authority_register", "CGHS empanelled healthcare organisations (cghs.mohfw.gov.in)",
                   "https://cghs.mohfw.gov.in/", "Public CGHS portal listing (cghs.mohfw.gov.in)", None),
        "payer": ("government_scheme", "cghs", "CGHS"),
        "speciality_map": CGHS_SPECIALITY,
        "contact_label": "Listed with CGHS",
    },
}

# ───────────────────────── matching ─────────────────────────

STOP = set("hospital hospitals pvt private ltd limited the and of a an unit llp centre center multispeciality multispecialty "
           "multi speciality specialty super superspeciality superspecialty research".split())


# Words that describe the kind of place, not which place: two names that agree only on these are different hospitals.
GENERIC = set("institute institutes medical medicare eye heart cancer care health healthcare nursing home clinic dental college "
              "sciences science trauma city india new sri shri shree dr memorial general life mother child children women "
              "maternity ortho orthopaedic kidney neuro surgical diagnostic diagnostics imaging lab labs foundation trust "
              "society mission charitable group international national".split())


# How government lists shorten facility kinds; spelled out so "SDH Ambala Cantt" meets "Sub District Hospital Ambala Cantt".
ABBREVIATION = {"sdh": "sub district", "dh": "district", "chc": "community health", "phc": "primary health",
                "uphc": "urban primary health", "gh": "general", "ch": "civil"}


def tokens(s: str) -> list[str]:
    s = re.sub(r"\(.*?\)", " ", s.lower()).replace("&", " and ")
    s = re.sub(r"[^a-z0-9 ]+", " ", s)
    s = re.sub(r"\b([a-z]) (?=[a-z]\b)", r"\1", s)   # initials: "g g medical" -> "gg medical"
    out: list[str] = []
    for t in s.split():
        out.extend(ABBREVIATION.get(t, t).split())
    return [t for t in out if t not in STOP]


def core(toks: list[str]) -> list[str]:
    c = [t for t in toks if t not in GENERIC]
    return c or toks


def core_score(a: list[str], b: list[str]) -> float:
    """How well the distinguishing words of the two names agree (typos and run-together words tolerated)."""
    ca, cb = core(a), core(b)
    if not ca or not cb:
        return 0.0
    small, big = (ca, cb) if len(ca) <= len(cb) else (cb, ca)
    per = sum(max(SequenceMatcher(None, x, y).ratio() for y in big) for x in small) / len(small)
    joined = SequenceMatcher(None, "".join(ca), "".join(cb)).ratio()
    return max(per, joined)


def similarity(a: list[str], b: list[str]) -> float:
    if not a or not b:
        return 0.0
    sa, sb = set(a), set(b)
    jac = len(sa & sb) / len(sa | sb)
    seq = SequenceMatcher(None, " ".join(sorted(a)), " ".join(sorted(b))).ratio()
    # One name is the other plus extra words ("... & Heart Centre"), on at least two distinguishing words.
    ca, cb = set(core(a)), set(core(b))
    contained = 0.9 if min(len(ca), len(cb)) >= 2 and (ca <= cb or cb <= ca) else 0.0
    return max(jac, seq, contained)


def km(lat1, lng1, lat2, lng2) -> float:
    p1, p2 = math.radians(lat1), math.radians(lat2)
    h = math.sin((p2 - p1) / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(math.radians(lng2 - lng1) / 2) ** 2
    return 6371 * 2 * math.asin(math.sqrt(h))


def judge(r: Rec, rt: list[str], b: dict) -> tuple[str, float] | None:
    """Why record r is branch b, with a score; None when the evidence is not enough."""
    s = similarity(rt, b["tokens"])
    c = core_score(rt, b["tokens"])
    d = km(r.lat, r.lng, b["lat"], b["lng"]) if (r.lat is not None and b["lat"] is not None) else None
    if d is not None:
        if d <= 0.3 and s >= 0.7 and c >= 0.6:
            return ("name+within-300m", 1 + s)
        if d <= 2.0 and s >= 0.85 and c >= 0.8:
            return ("name+within-2km", 0.5 + s)
        if d > 25:   # stored coordinates are approximate, so only a clear miss rules a pair out
            return None
    if r.pin and b["pin"] == r.pin and s >= 0.85 and c >= 0.8:
        return ("name+pin", 0.4 + s)
    # Same name in the same town, unless both sides give a PIN and the PINs differ (another site of that name).
    if s >= 0.92 and c >= 0.9 and norm(r.city) in b["places"] and not (r.pin and b["pin"] and r.pin != b["pin"]):
        return ("name+town", s)
    return None


def near_miss(r: Rec, rt: list[str], b: dict) -> bool:
    """Close enough that creating a new branch could duplicate b: a person should look first."""
    d = km(r.lat, r.lng, b["lat"], b["lng"]) if (r.lat is not None and b["lat"] is not None) else None
    if d is not None and d <= 0.3 and core_score(rt, b["tokens"]) >= 0.6:
        return True
    if d is not None and d > 25:
        return False
    return similarity(rt, b["tokens"]) >= 0.75 and (d is not None or norm(r.city) in b["places"] or (r.pin and r.pin == b["pin"]))


HOSPITAL_BY_NAME = re.compile(r"hospital|nursing home|medical college|medicity", re.I)
NOT_CREATED = re.compile(r"dental|\bclinic\b|diagnos|imaging|\bscan|patholog|laborator", re.I)


def facility_type(name: str) -> str:
    n = name.lower()
    if "medical college" in n:
        return "teaching_hospital"
    if "nursing home" in n:
        return "nursing_home"
    if re.search(r"multi|super", n):
        return "multispecialty_hospital"
    if re.search(r"\beye\b|netra|ortho|heart|cardiac|cancer|onco|matern|women|child|kidney|neuro|\bent\b", n):
        return "specialty_hospital"
    return "general_hospital"


def public_id(seed: str, taken: set[str]) -> str:
    alphabet = "abcdefghijklmnopqrstuvwxyz234567"
    n = 0
    while True:
        v = int.from_bytes(hashlib.sha1(f"{seed}|{n}".encode()).digest()[:5], "big")
        pid = "".join(alphabet[(v >> (5 * i)) & 31] for i in range(8))
        if pid not in taken:
            taken.add(pid)
            return pid
        n += 1


# ───────────────────────── main ─────────────────────────

def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("register", choices=sorted(REGISTERS))
    ap.add_argument("dir", type=Path)
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--no-create", action="store_true", help="never create branches; only add to existing ones")
    args = ap.parse_args()

    import psycopg
    from psycopg.types.json import Jsonb

    url = os.environ.get("DATABASE_URL_UNPOOLED") or os.environ.get("DATABASE_URL")
    if not url:
        sys.exit("Set DATABASE_URL_UNPOOLED (or DATABASE_URL).")
    reg = REGISTERS[args.register]
    # A person's rulings on rows the matcher would not decide (see scripts/import/register_review.py).
    decisions: dict[str, tuple[str, str]] = {}
    dpath = Path(__file__).resolve().parents[2] / "db" / "data-fixes" / f"register-decisions-{args.register}.csv"
    if dpath.exists():
        with open(dpath, encoding="utf-8-sig", newline="") as fh:
            for row in csv.DictReader(fh):
                dec = (row.get("decision") or "").strip().lower()
                if dec in ("match", "new", "skip"):
                    decisions[row["register_key"].strip()] = (dec, (row.get("branch_id") or "").strip())
    recs: list[Rec] = reg["loader"](args.dir)
    kind, src_name, src_url, rights, licence = reg["source"]
    payer_kind, payer_code, payer_name = reg["payer"]
    payer_mode = reg.get("payer_mode", "government_empanelment")
    src_id = uid("src", "register", args.register)
    now = datetime.now(timezone.utc)
    today = date.today()
    counts: Counter = Counter()
    report: list[tuple] = []

    with psycopg.connect(url) as conn, conn.cursor() as cur:
        cur.execute("""insert into source_record (id, kind, name, url, rights_basis, licence, observed_at)
                       values (%s,%s,%s,%s,%s,%s,%s)
                       on conflict (id) do update set observed_at = excluded.observed_at""",
                    (src_id, kind, src_name, src_url, rights, licence, now))

        cur.execute("select id, name from geography where kind in ('state','union_territory')")
        states = {norm(n): str(i) for i, n in cur.fetchall()}
        cur.execute("""select a.normalized, g.id from geo_alias a join geography g on g.id = a.geography_id
                       where g.kind in ('state','union_territory')""")
        for n, i in cur.fetchall():
            states.setdefault(n, str(i))
        cur.execute("select id, state_id, name, district_id from geography where kind = 'settlement' and is_active")
        towns: dict[tuple[str, str], tuple[str, str | None]] = {}
        for i, st, n, dist in cur.fetchall():
            towns[(str(st), norm(n))] = (str(i), str(dist) if dist else None)
        cur.execute("""select g.state_id, a.normalized, g.id, g.district_id from geo_alias a
                       join geography g on g.id = a.geography_id where g.kind = 'settlement' and g.is_active""")
        for st, n, i, dist in cur.fetchall():
            towns.setdefault((str(st), n), (str(i), str(dist) if dist else None))

        def town_of(state_id: str, r: Rec):
            """The register names a district. A town is set only when the address names it too (GEO-01: never guessed)."""
            c = norm(r.city)
            # A zone of a city-state ("East, Delhi"): the town is the state's namesake, if we have it.
            if c in NOT_A_PLACE_EXACT:
                return towns.get((state_id, state_names.get(state_id, "")))
            hit = towns.get((state_id, c)) or towns.get((state_id, norm_alias(r.city)))
            if hit and re.search(r"\b" + re.escape(c) + r"\b", r.address.lower()):
                return hit
            return None

        cur.execute("select id, name from geography where kind in ('state','union_territory')")
        state_names = {str(i): norm(n) for i, n in cur.fetchall()}
        cur.execute("select id, state_id, name from geography where kind = 'district' and is_active")
        districts = {(str(st), norm(n)): str(i) for i, st, n in cur.fetchall()}
        cur.execute("""select g.state_id, a.normalized, g.id from geo_alias a join geography g on g.id = a.geography_id
                       where g.kind = 'district' and g.is_active""")
        for st, n, i in cur.fetchall():
            districts.setdefault((str(st), n), str(i))

        cur.execute("""select b.id, b.display_name, b.state_id, b.pincode, b.lat, b.lng, b.status, b.settlement_id, b.district_id,
                              s.name, d.name, b.public_id
                       from hospital_branch b
                       left join geography s on s.id = b.settlement_id
                       left join geography d on d.id = b.district_id
                       where b.status in ('staged','checked','published')""")
        branches: dict[str, dict] = {}
        by_state: dict[str, list[dict]] = defaultdict(list)
        taken_pids: set[str] = set()
        for i, name, st, pin, lat, lng, status, stl, dist, sname, dname, pid in cur.fetchall():
            b = {"id": str(i), "name": name, "state": str(st), "pin": pin, "lat": lat, "lng": lng, "status": status,
                 "settlement": stl, "district": dist, "tokens": tokens(name), "tokenset": set(tokens(name)),
                 "places": {norm(x) for x in (sname, dname) if x}}
            branches[b["id"]] = b
            by_state[b["state"]].append(b)
            taken_pids.add(pid)
        cur.execute("select public_id from hospital_branch")
        taken_pids |= {r[0] for r in cur.fetchall()}
        cur.execute("select namespace, value, branch_id from branch_identifier where valid_to is null")
        idents = {(ns, v): str(bid) for ns, v, bid in cur.fetchall()}
        cur.execute("select code, id from specialty")
        spec_ids = {c: str(i) for c, i in cur.fetchall()}

        # ── match ──
        matched: dict[str, tuple[Rec, str]] = {}   # branch id -> (record, rule)
        to_create: list[tuple[Rec, str]] = []
        for r in recs:
            state_id = states.get(norm(r.state)) or states.get(norm_alias(r.state))
            if not state_id:
                counts["no_state"] += 1
                report.append((r.key, r.name, r.city, r.state, "skipped_no_state", "", "", "", ""))
                continue
            rt = tokens(r.name)
            hit = None
            maybe = None
            decided = decisions.get(r.key)
            if decided and decided[0] == "skip":
                counts["decided:skip"] += 1
                report.append((r.key, r.name, r.city, r.state, "decided_skip", "", "", "", ""))
                continue
            if decided and decided[0] == "match" and decided[1] in branches:
                hit = (branches[decided[1]], "reviewed", 9.5)
            elif r.ident and r.ident in idents and idents[r.ident] in branches:
                hit = (branches[idents[r.ident]], "identifier", 9.0)
            elif decided and decided[0] == "new":
                pass   # a reviewer says no branch on file is this one: create it
            else:
                passing = []
                rset = set(rt)
                for b in by_state[state_id]:
                    # cheap prefilter: a shared name word, or stored within a few km
                    near = (r.lat is not None and b["lat"] is not None
                            and abs(r.lat - b["lat"]) < 0.03 and abs(r.lng - b["lng"]) < 0.03)
                    if not near and not (rset & b["tokenset"]):
                        continue
                    j = judge(r, rt, b)
                    if j:
                        passing.append((j[1], j[0], b))
                    elif maybe is None and near_miss(r, rt, b):
                        maybe = b
                passing.sort(key=lambda p: -p[0])
                if passing:
                    top = passing[0]
                    # Two branches that fit on name and town alone cannot be told apart.
                    if len(passing) > 1 and top[1] == "name+town" and passing[1][0] >= top[0] - 0.05:
                        counts["ambiguous"] += 1
                        report.append((r.key, r.name, r.city, r.state, "ambiguous", top[1], f"{top[0]:.2f}",
                                       top[2]["id"], f"{top[2]['name']} / {passing[1][2]['name']}"))
                        continue
                    hit = (top[2], top[1], top[0])
            if hit:
                b, rule, score = hit
                if b["id"] in matched:
                    counts["branch_already_matched"] += 1
                    report.append((r.key, r.name, r.city, r.state, "branch_already_matched", rule, f"{score:.2f}", b["id"], b["name"]))
                    continue
                matched[b["id"]] = (r, rule)
                counts[f"matched:{rule}"] += 1
                report.append((r.key, r.name, r.city, r.state, "matched", rule, f"{score:.2f}", b["id"], b["name"]))
            elif maybe is not None and reg.get("create", True):
                counts["review_possible_duplicate"] += 1
                report.append((r.key, r.name, r.city, r.state, "review_possible_duplicate", "", "", maybe["id"], maybe["name"]))
            elif args.no_create or not reg.get("create", True) or (not (decided and decided[0] == "new")
                                    and (not HOSPITAL_BY_NAME.search(r.name) or NOT_CREATED.search(r.name))):
                counts["unmatched_not_created"] += 1
                report.append((r.key, r.name, r.city, r.state, "unmatched_not_created", "", "", "", ""))
            else:
                to_create.append((r, state_id))

        # ── new staged branches ──
        for r, state_id in to_create:
            bid = uid("register-branch", args.register, r.key)
            if bid in branches:   # created by an earlier run of this register
                counts["created_earlier"] += 1
                matched[bid] = (r, "created-earlier")
                continue
            slug = slugify(r.name)
            if not SLUG.match(slug or ""):
                slug = "hospital"
            cur.execute("""insert into hospital_branch (id, public_id, slug, display_name, facility_type, status, state_id,
                                                        address_line1, pincode, coord_precision)
                           values (%s,%s,%s,%s,%s,'staged',%s,%s,%s,'unknown')""",
                        (bid, public_id(f"{args.register}|{r.key}", taken_pids), slug, display_name(r.name),
                         facility_type(r.name), state_id, r.address or None, r.pin))
            cur.execute("""insert into field_assertion (id, branch_id, field_path, value, source_record_id, evidence_url, observed_at, status)
                           values (%s,%s,'identity.display_name,facility_type',%s,%s,%s,%s,'checked_against_source')
                           on conflict (id) do nothing""",
                        (uid("fa", args.register, "identity", bid), bid, Jsonb({"reference": r.reference}), src_id, src_url, now))
            branches[bid] = {"id": bid, "lat": None, "settlement": None, "district": None, "status": "staged", "state": state_id}
            matched[bid] = (r, "created")
            counts["created"] += 1
            report.append((r.key, r.name, r.city, r.state, "created", "", "", bid, display_name(r.name)))

        # ── facts for every matched or created branch ──
        ids = list(matched)
        cur.execute("select distinct on (branch_id) branch_id, id from branch_payer where payer_code = %s and branch_id = any(%s::uuid[]) order by branch_id, created_at",
                    (payer_code, ids))
        payer_rows = {str(b): str(i) for b, i in cur.fetchall()}
        cur.execute("select branch_id, value, id, status from branch_contact where branch_id = any(%s::uuid[])", (ids,))
        contacts = {(str(b), v): (str(i), st) for b, v, i, st in cur.fetchall()}
        # Writes need no reads from here on, so they go to the server as one pipeline.
        pipeline = conn.pipeline()
        pipeline.__enter__()
        for bid, (r, rule) in matched.items():
            b = branches[bid]
            state_id = states.get(norm(r.state)) or states.get(norm_alias(r.state))
            current = r.valid_to is None or r.valid_to >= today

            if r.ident and r.ident not in idents:
                cur.execute("""insert into branch_identifier (id, branch_id, namespace, value, source_record_id)
                               values (%s,%s,%s,%s,%s) on conflict do nothing""",
                            (uid("ident", r.ident[0], r.ident[1]), bid, r.ident[0], r.ident[1], src_id))
                idents[r.ident] = bid
                counts["identifiers"] += 1

            # empanelment: confirm a row the hospital itself listed, else add one
            row = (payer_rows[bid],) if bid in payer_rows else None
            vals = (r.plan or reg.get("plan"), r.valid_from, r.valid_to, src_id, now)
            if row:
                cur.execute("""update branch_payer set mode = %s, status = 'checked_against_source', plan = %s,
                                      effective_from = %s, expires_on = %s, source_record_id = %s, last_checked_at = %s, updated_at = now()
                               where id = %s""", (payer_mode, *vals, row[0]))
                counts["payer_confirmed"] += 1
            else:
                cur.execute("""insert into branch_payer (id, branch_id, payer_kind, payer_code, payer_name, mode, status, plan,
                                                         effective_from, expires_on, source_record_id, last_checked_at)
                               values (%s,%s,%s,%s,%s,%s,'checked_against_source',%s,%s,%s,%s,%s)""",
                            (uid("payer", args.register, bid), bid, payer_kind, payer_code, payer_name, payer_mode, *vals))
                counts["payer_added"] += 1
            ref = Jsonb({"reference": r.reference})
            cur.execute("""insert into field_assertion (id, branch_id, field_path, value, source_record_id, evidence_url, observed_at, effective_to, status)
                           values (%s,%s,%s,%s,%s,%s,%s,%s,'checked_against_source')
                           on conflict (id) do update set observed_at = excluded.observed_at, effective_to = excluded.effective_to""",
                        (uid("fa", args.register, "payer", bid), bid, f"payer.{payer_code}", ref, src_id, src_url, now, r.valid_to))
            if current and reg.get("operating_evidence", True):
                cur.execute("""insert into field_assertion (id, branch_id, field_path, value, source_record_id, evidence_url, observed_at, effective_to, status)
                               values (%s,%s,'identity.operating_status',%s,%s,%s,%s,%s,'checked_against_source')
                               on conflict (id) do update set observed_at = excluded.observed_at, effective_to = excluded.effective_to""",
                            (uid("operating", args.register, bid), bid, Jsonb("operating"), src_id, src_url, now, r.valid_to))
                counts["operating_evidence"] += 1

            if r.phone:
                c = contacts.get((bid, r.phone))
                if c and c[1] == "unverified":
                    cur.execute("update branch_contact set status = 'checked_against_source', last_checked_at = %s, updated_at = now() where id = %s", (now, c[0]))
                    counts["phone_corroborated"] += 1
                elif not c and reg.get("add_phone", True):
                    cur.execute("""insert into branch_contact (id, branch_id, role, value, label, status, source_record_id, last_checked_at)
                                   values (%s,%s,'switchboard',%s,%s,'checked_against_source',%s,%s)""",
                                (uid("contact", args.register, bid, r.phone), bid, r.phone, reg["contact_label"], src_id, now))
                    counts["phone_added"] += 1
                if c or reg.get("add_phone", True):
                    cur.execute("""insert into field_assertion (id, branch_id, field_path, value, source_record_id, evidence_url, observed_at, status)
                                   values (%s,%s,'contact.switchboard',%s,%s,%s,%s,'checked_against_source')
                                   on conflict (id) do update set observed_at = excluded.observed_at""",
                                (uid("fa", args.register, "contact", bid), bid, ref, src_id, src_url, now))

            if reg.get("set_geo", True) and b.get("lat") is None and r.lat is not None:
                cur.execute("update hospital_branch set lat = %s, lng = %s, coord_source_id = %s where id = %s and lat is null",
                            (r.lat, r.lng, src_id, bid))
                counts["coordinates_added"] += 1
            if reg.get("set_geo", True) and state_id and b.get("settlement") is None:
                t = town_of(state_id, r)
                dist = districts.get((state_id, norm(r.city))) or districts.get((state_id, norm_alias(r.city)))
                if t:
                    cur.execute("""update hospital_branch set settlement_id = %s, district_id = coalesce(district_id, %s, %s)
                                   where id = %s and settlement_id is null""", (t[0], t[1], dist, bid))
                    counts["town_added"] += 1
                else:
                    counts["town_not_named_in_address"] += 1
                    if dist and b.get("district") is None:
                        cur.execute("update hospital_branch set district_id = %s where id = %s and district_id is null", (dist, bid))
                        counts["district_added"] += 1

            seen_spec: set[str] = set()
            for label in r.specialities:
                for code in reg["speciality_map"].get(label.lower().strip(), []):
                    sid = spec_ids.get(code)
                    if not sid or sid in seen_spec:
                        continue
                    seen_spec.add(sid)
                    cur.execute("""insert into branch_offering (id, branch_id, specialty_id, care_setting, availability, status,
                                                                evidence_url, source_record_id, last_checked_at)
                                   values (%s,%s,%s,'unspecified','unknown','checked_against_source',%s,%s,%s)
                                   on conflict do nothing""",
                                (uid("offering", args.register, bid, code), bid, sid, src_url, src_id, now))
                    counts["departments_listed"] += 1   # those already on the branch are left as they are
            cur.execute("update hospital_branch set last_checked_at = %s where id = %s", (now, bid))
        pipeline.__exit__(None, None, None)

        out = args.dir / f"match_report_{args.register}.csv"
        with open(out, "w", newline="", encoding="utf-8") as fh:
            w = csv.writer(fh)
            w.writerow(["register_key", "register_name", "city", "state", "outcome", "rule", "score", "branch_id", "branch_name"])
            w.writerows(report)

        print(f"\n{args.register}: {len(recs):,} current register records")
        for k, v in sorted(counts.items()):
            print(f"  {k:28} {v:>7,}")
        print(f"Report: {out}")
        if args.dry_run:
            conn.rollback()
            print("Dry run: rolled back.")
        else:
            conn.commit()
            print("Committed. Next: npx tsx scripts/recompute-derived.ts --publish")


if __name__ == "__main__":
    main()
