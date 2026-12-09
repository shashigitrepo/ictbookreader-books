#!/usr/bin/env python3
"""
Builds cbse-model-answers.json: CBSE's "Model Answer by Candidate" (toppers' answer sheets), Classes 10 and 12,
for the Padhaku app's Toppers' Answer Sheets screen. Source: https://www.cbse.gov.in/cbsenew/model-answer.html

  python3 scripts/cbse-model-answers/build.py                 # years 2022-2026
  python3 scripts/cbse-model-answers/build.py --years 2024-2026
  python3 scripts/cbse-model-answers/build.py --no-check      # skip the HEAD request per file

Each entry: year, grade, subject, url (cbse.gov.in), file (name of our copy in Release cbse-model-answers-<year>,
same rule as mirror.py), size (as CBSE shows it). Links that CBSE has not published yet (404) are dropped.
"""
import html
import json
import os
import re
import sys
import urllib.parse
import urllib.request

BASE = "https://www.cbse.gov.in/cbsenew/"
PAGE = BASE + "model-answer.html"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "cbse-model-answers.json")
UA = {"User-Agent": "Mozilla/5.0 (Padhaku toppers list)"}


# CBSE's own spelling slips, so subjects sort and search properly in the app.
TYPOS = {r"^Poltical": "Political", r"^Chemistery": "Chemistry", r"^Hindi ([AB])$": r"Hindi Course \1"}


def clean(t):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", t))).strip()


def copy_name(url):
    path = urllib.parse.unquote(url).split("/model-answer/", 1)[-1]
    return re.sub(r"[^A-Za-z0-9._-]+", "-", path.split("?", 1)[0]).strip("-")


def exists(url):
    try:
        req = urllib.request.Request(url, method="HEAD", headers=UA)
        with urllib.request.urlopen(req, timeout=40) as r:
            return r.status == 200 and "html" not in r.headers.get("Content-Type", "")
    except Exception:
        return False


def main():
    lo, hi = 2022, 2026
    if "--years" in sys.argv:
        a, _, b = sys.argv[sys.argv.index("--years") + 1].partition("-")
        lo, hi = int(a), int(b or a)
    check = "--no-check" not in sys.argv
    req = urllib.request.Request(PAGE, headers=UA)
    text = urllib.request.urlopen(req, timeout=60).read().decode("utf-8", "replace")
    papers, seen = [], set()
    # Every table row: subject | link | type | size. The class and year come from the link's own path.
    for row in re.findall(r"<tr>(.*?)</tr>", text, re.S):
        m = re.search(r'href="(model-answer/(\d{4})/(?:Term_II/)?(XII|X)/[^"]+\.(?:pdf|zip))"', row, re.I)
        if not m:
            continue
        rel, year, cls = m.group(1), int(m.group(2)), m.group(3).upper()
        if not lo <= year <= hi:
            continue
        cells = [clean(c) for c in re.findall(r"<td[^>]*>(.*?)</td>", row, re.S)]
        subject = cells[0] if cells else ""
        for wrong, right in TYPOS.items():
            subject = re.sub(wrong, right, subject, flags=re.I)
        if not subject:
            continue
        url = BASE + urllib.parse.quote(rel, safe="/:_-.&")
        if url in seen:
            continue
        seen.add(url)
        if check and not exists(url):
            print("skipped (not available):", url)
            continue
        size = cells[-1] if cells and re.search(r"[KMG]B", cells[-1], re.I) else ""
        papers.append({"year": year, "grade": 12 if cls == "XII" else 10, "subject": subject, "url": url, "file": copy_name(url), "size": size})
    papers.sort(key=lambda p: (-p["year"], -p["grade"], p["subject"].lower()))
    names = [p["file"] for p in papers]
    dup = {n for n in names if names.count(n) > 1}
    assert not dup, f"duplicate copy names: {dup}"
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump({"source": PAGE, "papers": papers}, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print(len(papers), "model answers →", os.path.normpath(OUT))


main()
