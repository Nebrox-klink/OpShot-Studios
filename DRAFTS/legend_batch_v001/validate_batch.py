"""Worker D: validate the legend batch drafts. Reads and writes text/JSON only; renders nothing.

For every entry in batch_manifest.json:
  1. schema: required fields, allowed values, files exist;
  2. collisions: slug / prefix / title against the existing projects and the other drafts;
  3. script_check.py check DRAFT --allow <source OCR> <fact ledger>  (format, facts, TTS tags, style, length, captions);
  4. script_check.py lines + tts_prep.py build + tts_prep.py lint  -> narration/<prefix>_lines_v001.json, _chunks_v001.json;
  5. render guard: no file in the batch is executable or a render/export script, and no repo hook or CI workflow exists.

Usage: python3 DRAFTS/legend_batch_v001/validate_batch.py   (exit 1 on any error)
"""
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NARR = os.path.join(ROOT, "scripts", "narration")
REQ = ["slug", "prefix", "title", "working_title_no", "pitch", "theme", "motif", "est_minutes",
       "source_status", "source", "rights", "script", "ledger", "source_ocr"]
SOURCE_STATUS = {"nb-ocr", "repo-verified", "needs-source-check"}
EXISTING_DIRS = {d for d in os.listdir(ROOT) if os.path.isdir(os.path.join(ROOT, d)) and not d.startswith(".")}
EXISTING_PREFIXES = {"DS", "MM", "DB", "DB_COOPER", "YUBA", "THE_GLASS", "TG", "NOKAS"}
# Titles and stories already used (Worker A map, 26 Dec 2026); compared after norm().
KNOWN_TITLES = ["She Made the Devil Work for Her", "She Made the Devil Work", "The Devil in the Strait",
                "Fanden i Strømmene", "She Went to Church at Midnight", "The Midnight Mass",
                "A Piece of Her Cloak Was Found on Every Grave", "The Glass", "The NOKAS Robbery",
                "D.B. Cooper", "The Yuba County Five"]


def existing_titles():
    """Titles used by existing projects: '# TITLE:' lines and '### TITLE:' cards in every *script*.md outside DRAFTS."""
    out = set()
    for dp, _, fs in os.walk(ROOT):
        if "/DRAFTS" in dp or "/.git" in dp:
            continue
        for f in fs:
            if f.endswith(".md") and "script" in f.lower():
                for line in open(os.path.join(dp, f), encoding="utf-8", errors="ignore"):
                    m = re.match(r"#+\s*TITLE:\s*(.+)", line) or re.match(r"#\s+(.+?):\s*script", line)
                    if m:
                        out.add(norm(m.group(1)))
    out.update(norm(t) for t in KNOWN_TITLES)
    return out


def norm(s):
    return re.sub(r"[^a-z0-9æøå]+", " ", s.lower()).strip()


def run(cmd):
    p = subprocess.run(cmd, capture_output=True, text=True, cwd=ROOT)
    return p.returncode, (p.stdout + p.stderr).strip()


def main():
    man = json.load(open(os.path.join(HERE, "batch_manifest.json"), encoding="utf-8"))
    errors, report = [], []
    titles_old = existing_titles()
    seen = {"slug": set(), "prefix": set(), "title": set()}
    for e in man["stories"]:
        tag = e.get("slug", "?")
        miss = [k for k in REQ if k not in e]
        if miss:
            errors.append(f"{tag}: missing fields {miss}")
            continue
        if e["source_status"] not in SOURCE_STATUS:
            errors.append(f"{tag}: bad source_status {e['source_status']}")
        if e.get("verified") is True and e["source_status"] != "repo-verified":
            errors.append(f"{tag}: verified:true but source_status is {e['source_status']}")
        for k in ("script", "ledger", "source_ocr"):
            if not os.path.exists(os.path.join(HERE, e[k])):
                errors.append(f"{tag}: {k} file missing: {e[k]}")
        for k, v in (("slug", e["slug"].upper()), ("prefix", e["prefix"]), ("title", norm(e["title"]))):
            if v in seen[k]:
                errors.append(f"{tag}: duplicate {k} inside batch: {v}")
            seen[k].add(v)
        if e["slug"].upper() in EXISTING_DIRS:
            errors.append(f"{tag}: slug collides with existing project folder")
        if e["prefix"] in EXISTING_PREFIXES:
            errors.append(f"{tag}: prefix collides with existing project prefix {e['prefix']}")
        if norm(e["title"]) in titles_old:
            errors.append(f"{tag}: title collides with an existing project title")
        if errors and any(x.startswith(tag + ": ") and "file missing" in x for x in errors):
            continue
        script = os.path.join(HERE, e["script"])
        rc, out = run([sys.executable, os.path.join(NARR, "script_check.py"), "check", script, "--allow",
                       os.path.join(HERE, e["source_ocr"]), os.path.join(HERE, e["ledger"])])
        verdict = out.splitlines()[-1] if out else "no output"
        if rc:
            errors.append(f"{tag}: script_check {verdict}")
        ndir = os.path.join(os.path.dirname(script), "..", "narration")
        os.makedirs(ndir, exist_ok=True)
        lines = os.path.join(ndir, f"{e['prefix']}_lines_v001.json")
        chunks = os.path.join(ndir, f"{e['prefix']}_chunks_v001.json")
        steps = [[sys.executable, os.path.join(NARR, "script_check.py"), "lines", script, lines],
                 [sys.executable, os.path.join(NARR, "tts_prep.py"), "build", lines, chunks],
                 [sys.executable, os.path.join(NARR, "tts_prep.py"), "lint", chunks]]
        lint = "pass"
        for s in steps:
            r2, o2 = run(s)
            if r2:
                lint = f"FAIL ({' '.join(os.path.basename(x) for x in s[1:3])}): {o2[-300:]}"
                errors.append(f"{tag}: {lint}")
                break
        report.append({"slug": e["slug"], "script_check": verdict, "warnings": out.count("WARN "),
                       "tts_lint": lint, "source_status": e["source_status"]})
    # render guard
    for dp, _, fs in os.walk(HERE):
        for f in fs:
            p = os.path.join(dp, f)
            if os.access(p, os.X_OK):
                errors.append(f"render guard: executable file in batch: {os.path.relpath(p, ROOT)}")
            if re.search(r"\.(sh|blend|drp|mp4|mov|mkv|webm)$", f):
                errors.append(f"render guard: render/video file in batch: {os.path.relpath(p, ROOT)}")
    hooks = [h for h in os.listdir(os.path.join(ROOT, ".git", "hooks")) if not h.endswith(".sample")]
    for path in (".github/workflows", ".husky", "Makefile", "package.json"):
        if os.path.exists(os.path.join(ROOT, path)):
            errors.append(f"render guard: {path} exists, check it does not render on commit")
    if hooks:
        errors.append(f"render guard: active git hooks {hooks}")
    for r in report:
        print(f"{r['slug']:<28} {r['source_status']:<18} script_check: {r['script_check']:<45} tts lint: {r['tts_lint']}")
    for e in errors:
        print("ERROR", e)
    print("batch check:", "FAIL" if errors else "pass", f"({len(report)} stories, {len(errors)} errors)")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
