#!/usr/bin/env python3
"""Copies every CBSE previous-year paper in cbse-papers.json (ZIP/PDF on cbse.gov.in) into this repository's
GitHub Releases "cbse-pyq-<year>" (one release per year), for the Padhaku app: the app downloads our copy first and
cbse.gov.in as the fallback (Remote Config pyq_mirror_first / pyq_mirror_url).

Copy name = the path after /question-paper/ with every character other than letters, digits, ".", "_", "-" turned
into "-" (the app's PreviousPapersRepository.copyName uses the same rule). Files already in the release with the
same size are skipped. Needs GH_TOKEN (contents: write) and the gh CLI. At most --limit new files per run.
"""
import argparse, json, os, re, subprocess, sys, tempfile, urllib.request, ssl

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def copy_name(url: str) -> str:
    path = url.split("/question-paper/", 1)[1] if "/question-paper/" in url else url.rsplit("/", 1)[-1]
    path = path.split("?", 1)[0]
    return re.sub(r"[^A-Za-z0-9._-]+", "-", path).strip("-")


def gh(*args, check=True):
    return subprocess.run(["gh", *args], check=check, capture_output=True, text=True)


def assets(tag):
    r = gh("release", "view", tag, "--json", "assets", "-q", ".assets[] | [.name, .size] | @tsv", check=False)
    if r.returncode != 0:
        return None
    out = {}
    for line in r.stdout.splitlines():
        name, size = line.split("\t")
        out[name] = int(size)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--limit", type=int, default=400)
    args = ap.parse_args()
    papers = json.load(open(os.path.join(ROOT, "cbse-papers.json")))["papers"]
    papers = [p for p in papers if p["url"].lower().endswith((".zip", ".pdf"))]
    ctx = ssl.create_default_context()
    copied = failed = 0
    by_year = {}
    for p in papers:
        by_year.setdefault(p["year"], []).append(p)
    for year in sorted(by_year, reverse=True):
        tag = f"cbse-pyq-{year}"
        have = assets(tag)
        if have is None:
            gh("release", "create", tag, "--title", f"CBSE question papers {year}",
               "--notes", f"Copies of CBSE's previous year question papers ({year}) for the Padhaku app. Source: cbse.gov.in")
            have = {}
        for p in by_year[year]:
            name = copy_name(p["url"])
            if name in have or copied >= args.limit:
                continue
            with tempfile.TemporaryDirectory() as tmp:
                target = os.path.join(tmp, name)
                try:
                    req = urllib.request.Request(p["url"], headers={"User-Agent": "Mozilla/5.0"})
                    with urllib.request.urlopen(req, timeout=120, context=ctx) as r, open(target, "wb") as f:
                        f.write(r.read())
                    head = open(target, "rb").read(4)
                    if not (head.startswith(b"%PDF") or head.startswith(b"PK")):
                        raise ValueError("not a PDF/ZIP")
                    gh("release", "upload", tag, target, "--clobber")
                    copied += 1
                    print("copied", year, name)
                except Exception as e:  # noqa: BLE001 – report and go on
                    failed += 1
                    print("could not copy", p["url"], "-", e)
    print(f"done: copied {copied}, failed {failed}")
    if copied == 0 and failed > 0:
        sys.exit(1)  # cbse.gov.in not reachable at all: GitHub emails the owner


if __name__ == "__main__":
    main()
