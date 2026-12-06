"""Opt-in cache for historical original vote JSON/PDF, interoperable with Node."""
import base64
import hashlib
import json
import os
import re
import tempfile
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlsplit

DIRECTORY = Path(__file__).resolve().parents[2] / "local" / "source-cache"
TTL = 86400
ROLL = re.compile(r"/webpublica/opendata/votaciones/Leg\d+/Sesion\d+/(\d{8})/Votacion\d+/VOT_\d+\.(json|pdf)", re.I)


def spec(url, limit, now):
    try:
        parts = urlsplit(url)
        match = ROLL.fullmatch(parts.path)
        if (parts.scheme != "https" or parts.netloc not in ("www.congreso.es", "congreso.es")
                or parts.query or parts.fragment or not match):
            return None
        day = datetime.strptime(match[1], "%Y%m%d").replace(tzinfo=timezone.utc)
        if now.timestamp() - day.timestamp() < 15 * TTL:
            return None
        media, expected = ("application/json", 2_000_000) if match[2].lower() == "json" else ("application/pdf", 12_000_000)
        if limit != expected:
            return None
        key = json.dumps([url, media, None, limit], separators=(",", ":"), ensure_ascii=False)
        return hashlib.sha256(key.encode()).hexdigest() + ".json", media
    except (ValueError, TypeError):
        return None


def read_cached(url, limit, now, directory=DIRECTORY):
    entry = spec(url, limit, now)
    if not entry:
        return None
    filename, media = entry
    path = directory / filename
    try:
        if path.is_symlink() or path.stat().st_size > (limit * 4 + 2) // 3 + 8196:
            return None
        item = json.loads(path.read_text(encoding="utf-8"))
        source = item["source"]
        age = now.timestamp() - datetime.fromisoformat(source["consultedAt"].replace("Z", "+00:00")).timestamp()
        if len(item["body"]) > (limit * 4 + 2) // 3 + 4:
            return None
        body = base64.b64decode(item["body"], validate=True)
        if (source["url"] != url or source["mediaType"] != media or not 0 <= age < TTL
                or len(body) > limit or base64.b64encode(body).decode() != item["body"]
                or hashlib.sha256(body).hexdigest() != source["sha256"]):
            return None
        return body, source
    except (OSError, ValueError, TypeError, KeyError, AttributeError):
        return None


def write_cached(url, limit, now, media, body, directory=DIRECTORY):
    entry = spec(url, limit, now)
    if not entry or media != entry[1] or len(body) > limit:
        return
    source = {"url": url, "mediaType": media, "consultedAt": now.isoformat(timespec="milliseconds").replace("+00:00", "Z"),
              "sha256": hashlib.sha256(body).hexdigest()}
    temp = None
    try:
        directory.mkdir(parents=True, exist_ok=True)
        with tempfile.NamedTemporaryFile(dir=directory, suffix=".tmp", delete=False, mode="w", encoding="utf-8") as handle:
            temp = Path(handle.name)
            json.dump({"source": source, "body": base64.b64encode(body).decode()}, handle, separators=(",", ":"))
        os.replace(temp, directory / entry[0])
    except OSError:
        pass
    finally:
        if temp:
            try:
                temp.unlink(missing_ok=True)
            except OSError:
                pass
