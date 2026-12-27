#!/usr/bin/env python3
"""Build data.json from the MCA company master data snapshot.

Source: Ministry of Corporate Affairs company master data via data.gov.in
(Government Open Data Licence - India), mirrored as a single CSV.gz.
We keep a fast, phone-friendly subset: every listed/public company plus a
broad sample across states/statuses, prioritising older, active companies
(the ones a customer is most likely to check). Fields kept are exactly what
the page shows; directors are not in this dataset and are not invented.
"""
import csv, gzip, json, collections

SRC = "companies.csv.gz"
OUT = "data.json"
LIMIT = 120_000

rows = []
with gzip.open(SRC, "rt", encoding="utf-8", errors="replace") as f:
    reader = csv.DictReader(f)
    print("columns:", reader.fieldnames)
    for r in reader:
        name = (r.get("legal_name_norm") or "").strip().title()
        cin = (r.get("reg_number_raw") or "").strip()
        if not name:
            continue
        status = (r.get("status") or "").strip().title()
        date = (r.get("incorporation_date") or "").strip()
        addr = ", ".join(x.strip() for x in [
            r.get("addr_street") or "", r.get("addr_city") or "",
            r.get("addr_region") or "", r.get("addr_zip") or ""] if x and x.strip())
        # Priority: listed (CIN starts with L) first, then active, then older.
        listed = 0 if cin.startswith("L") else 1
        active = 0 if "active" in status.lower() else 1
        year = int(date[:4]) if date[:4].isdigit() else 9999
        rows.append(((listed, active, year), [name, cin, status, date, addr]))

rows.sort(key=lambda x: x[0])
# Keep all listed companies, then fill evenly across the alphabet so
# searches for any starting letter still return real matches.
listed = [r for r in rows if r[1][1].startswith("L")]
rest = [r for r in rows if not r[1][1].startswith("L")]
buckets = collections.defaultdict(list)
for r in rest:
    buckets[r[1][0][:1].upper()].append(r)
picked, i = [], 0
keys = sorted(buckets)
while len(picked) + len(listed) < LIMIT and any(buckets.values()):
    for k in keys:
        if buckets[k] and len(picked) + len(listed) < LIMIT:
            picked.append(buckets[k].pop(0))
    i += 1

data = [r[1] for r in listed + picked]
# De-duplicate by CIN where present.
seen, out = set(), []
for c in data:
    key = c[1] or c[0]
    if key in seen:
        continue
    seen.add(key)
    out.append(c)
out.sort(key=lambda c: c[0])
with open(OUT, "w", encoding="utf-8") as f:
    json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
print(f"wrote {len(out)} companies to {OUT}")
for probe in ["Mahindra", "Tata", "Infosys", "Reliance"]:
    hits = [c[0] for c in out if probe.lower() in c[0].lower()][:5]
    print(probe, "->", hits)
