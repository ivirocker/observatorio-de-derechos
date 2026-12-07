"""Isolated benchmark; never modifies production cache or audit policy."""
import functools
import json
import os
from pathlib import Path
import runpy
import subprocess
import sys
import tempfile
import time
import urllib.request
from unittest.mock import patch
import unittest

ROOT = Path(__file__).resolve().parents[2]
AUDIT = ROOT / "automation/audit"
sys.path.insert(0, str(AUDIT))
import source_cache

EXPECTED = {"2021-01-28-s70-v5": 350, "2023-02-07-s231-v2": 349,
            "2024-01-10-s15-v1": 350}


def integrity(report):
    if len(report) != 3 or {r["id"] for r in report} != set(EXPECTED):
        raise ValueError("unexpected acts")
    for r in report:
        n = EXPECTED[r["id"]]
        c = r["individualComparison"]
        if not (c["allMatched"] and c["matched"] == c["pdfRows"] == c["jsonRows"] == n
                and r["groupCountsMatch"] and r["globalTotalsMatch"]
                and r["jsonSha256"] == r["storedSha256"] and r["pdfSha256"]
                and not any(r.get(k) for k in ("sessionError", "jsonError", "pdfErrors"))
                and not any(c[k] for k in ("duplicates", "missing", "extra", "differences"))):
            raise ValueError("integrity failure")
    return sorted([{k: v for k, v in r.items() if k not in
                    ("jsonAcquisition", "pdfAcquisition")} for r in report], key=lambda r: r["id"])


def compare(cold, warm):
    if integrity(cold) != integrity(warm):
        raise ValueError("documentary difference")
    for report, hit in ((cold, False), (warm, True)):
        if any(r[k]["cacheHit"] is not hit for r in report
               for k in ("jsonAcquisition", "pdfAcquisition")):
            raise ValueError("unexpected cache provenance")


def measure(label, cache, out, budget):
    timings = {}
    counts = {"networkRequests": 0, "diskHits": 0}
    def timed(name, fn):
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            start = time.perf_counter()
            try:
                return fn(*args, **kwargs)
            finally:
                timings[name] = timings.get(name, 0) + time.perf_counter() - start
        return wrapper
    original_open = urllib.request.urlopen
    def bounded_open(*args, **kwargs):
        if budget[0] >= 12:
            raise RuntimeError("benchmark request budget exhausted")
        budget[0] += 1
        counts["networkRequests"] += 1
        response = original_open(*args, **kwargs)
        response.read = timed("networkRead", response.read)
        return response
    original_read = source_cache.read_cached
    def read(*args, **kwargs):
        value = original_read(*args, **kwargs, directory=cache)
        counts["diskHits"] += value is not None
        return value
    original_write = source_cache.write_cached
    original_extract = subprocess.check_output
    # Existing auditor resolves imports at execution; wrap only within this process.
    start = time.perf_counter()
    with patch.object(source_cache, "read_cached", timed("cacheRead", read)), \
         patch.object(source_cache, "write_cached", timed("cacheWrite", functools.partial(original_write, directory=cache))), \
         patch.object(urllib.request, "urlopen", timed("networkOpen", bounded_open)), \
         patch.object(subprocess, "check_output", timed("pdfExtraction", original_extract)), \
         patch.object(sys, "argv", [str(AUDIT / "lote-01-nominal.py"), "--lot-18"]), \
         patch.dict(os.environ, {"OBSERVATORIO_SOURCE_CACHE": "1", "OBSERVATORIO_FRESH_SOURCES": "0"}):
        runpy.run_path(str(AUDIT / "lote-01-nominal.py"), run_name="__main__")
    total = time.perf_counter() - start
    report = json.loads((ROOT / "audit-lote-18/nominal-report.json").read_text())
    integrity(report)
    (out / (label + ".json")).write_text(json.dumps(report, indent=2, ensure_ascii=False))
    timings["otherProcessing"] = max(0.0, total - sum(timings.values()))
    return report, {"totalSeconds": total, "stagesSeconds": timings, **counts}


def main():
    os.chdir(ROOT)
    out = ROOT / "benchmark-results"
    out.mkdir(exist_ok=True)
    budget = [0]
    with tempfile.TemporaryDirectory(prefix="observatorio-benchmark-") as directory:
        cache = Path(directory)
        cold, a = measure("cold", cache, out, budget)
        warm, b = measure("warm", cache, out, budget)
        compare(cold, warm)
        if (a["networkRequests"], a["diskHits"], b["networkRequests"], b["diskHits"]) != (9, 0, 3, 6):
            raise ValueError("unexpected request counts")
        result = {"cold": a, "warm": b, "requestsSaved": 6,
                  "secondsSaved": a["totalSeconds"] - b["totalSeconds"],
                  "matched": 1049, "integrity": True}
        (out / "metrics.json").write_text(json.dumps(result, indent=2))
        print(json.dumps(result, indent=2))


class Tests(unittest.TestCase):
    def fixture(self, hit):
        return [{"id": k, "individualComparison": {"allMatched": True, "matched": n,
                 "pdfRows": n, "jsonRows": n, "duplicates": [], "missing": [],
                 "extra": [], "differences": []}, "groupCountsMatch": True,
                 "globalTotalsMatch": True, "jsonSha256": "a", "storedSha256": "a",
                 "pdfSha256": "b", "jsonAcquisition": {"cacheHit": hit},
                 "pdfAcquisition": {"cacheHit": hit}} for k, n in EXPECTED.items()]
    def test_equal(self):
        compare(self.fixture(False), self.fixture(True))
    def test_changed_hash(self):
        warm = self.fixture(True)
        warm[0]["pdfSha256"] = "changed"
        with self.assertRaises(ValueError):
            compare(self.fixture(False), warm)
    def test_wrong_count(self):
        warm = self.fixture(True)
        warm[0]["individualComparison"]["matched"] -= 1
        with self.assertRaises(ValueError):
            compare(self.fixture(False), warm)
    def test_group_mismatch(self):
        warm = self.fixture(True)
        warm[0]["groupCountsMatch"] = False
        with self.assertRaises(ValueError):
            compare(self.fixture(False), warm)
    def test_duplicate_act(self):
        warm = self.fixture(True)
        warm[0] = warm[1]
        with self.assertRaises(ValueError):
            compare(self.fixture(False), warm)
    def test_wrong_cache(self):
        with self.assertRaises(ValueError):
            compare(self.fixture(False), self.fixture(False))


if __name__ == "__main__":
    if sys.argv[1:] == ["--self-test"]:
        unittest.main(argv=[sys.argv[0]])
    elif not sys.argv[1:]:
        main()
    else:
        raise SystemExit("unknown option")
