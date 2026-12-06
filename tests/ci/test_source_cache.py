import base64
import hashlib
import json
import tempfile
import unittest
from datetime import datetime, timezone, timedelta
from pathlib import Path
from automation.audit.source_cache import spec, read_cached, write_cached
from automation.validation.prune_source_cache import prune

URL = "https://www.congreso.es/webpublica/opendata/votaciones/Leg15/Sesion152/20251209/Votacion001/VOT_20251209205650.json"
NOW = datetime(2026, 12, 6, 12, tzinfo=timezone.utc)
LIMIT = 2_000_000


class SourceCacheTests(unittest.TestCase):
    def test_typescript_compatible_key_and_original_date(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            key = hashlib.sha256(json.dumps([URL, "application/json", None, LIMIT], separators=(",", ":")).encode()).hexdigest()
            self.assertEqual(spec(URL, LIMIT, NOW)[0], key + ".json")
            body = b'{"ok":true}'
            source = {"url": URL, "mediaType": "application/json", "consultedAt": "2026-12-06T12:00:00.000Z",
                      "sha256": hashlib.sha256(body).hexdigest()}
            (root / (key + ".json")).write_text(json.dumps({"source": source, "body": base64.b64encode(body).decode()}))
            self.assertEqual(read_cached(URL, LIMIT, NOW + timedelta(hours=1), root), (body, source))
            self.assertIsNone(read_cached(URL, LIMIT, NOW + timedelta(days=1), root))
            self.assertIsNone(read_cached(URL, LIMIT, NOW - timedelta(seconds=1), root))
            write_cached(URL, LIMIT, NOW, "application/json", b'{"new":true}', root)
            self.assertEqual(read_cached(URL, LIMIT, NOW, root)[0], b'{"new":true}')
            item = json.loads((root / (key + ".json")).read_text())
            item["body"] = base64.b64encode(b"tampered").decode()
            (root / (key + ".json")).write_text(json.dumps(item))
            self.assertIsNone(read_cached(URL, LIMIT, NOW, root))

    def test_fresh_and_unapproved_sources_are_not_cached(self):
        for url in (URL.replace("20251209", "20261205"), URL.replace("www.congreso.es", "evil.example"),
                    URL + "?x=1", URL.replace("20251209", "20250230")):
            self.assertIsNone(spec(url, LIMIT, NOW))
        self.assertIsNone(spec(URL, 10, NOW))

    def test_pruning_fails_closed_for_unexpected_files(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            (root / "unexpected.txt").write_text("do not archive")
            with self.assertRaises(ValueError):
                prune(root)

    def test_storage_cap_and_expiry(self):
        import os
        from unittest.mock import patch
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            recent, old, older = [root / (char * 64 + ".json") for char in "abc"]
            for path in (recent, old, older):
                path.write_bytes(b"012345")
            current = NOW.timestamp()
            os.utime(recent, (current, current))
            os.utime(old, (current - 1, current - 1))
            os.utime(older, (current - 3 * 86400, current - 3 * 86400))
            with patch("automation.validation.prune_source_cache.MAX_BYTES", 10):
                self.assertEqual(prune(root, current), (1, 6))
            self.assertTrue(recent.exists())
            self.assertFalse(old.exists())
            self.assertFalse(older.exists())
