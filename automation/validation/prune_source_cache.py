"""Bound optional GitHub cache to public source files, 64 MiB per snapshot."""
import re
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / "local" / "source-cache"
MAX_BYTES = 64 * 1024 * 1024
MAX_AGE = 2 * 86400
NAME = re.compile(r"[a-f0-9]{64}\.json")


def prune(root=ROOT, now=None):
    if not root.is_dir():
        return 0, 0
    now = time.time() if now is None else now
    entries = []
    for path in root.iterdir():
        if path.is_symlink() or not path.is_file() or not NAME.fullmatch(path.name):
            raise ValueError("Unexpected entry in source cache")
        stat = path.stat()
        if now - stat.st_mtime >= MAX_AGE or stat.st_size > MAX_BYTES:
            path.unlink()
        else:
            entries.append((stat.st_mtime, path, stat.st_size))
    size = 0
    count = 0
    for _, path, length in sorted(entries, reverse=True):
        if size + length > MAX_BYTES:
            path.unlink()
        else:
            size += length
            count += 1
    return count, size


if __name__ == "__main__":
    count, size = prune()
    print(f"SOURCE CACHE storage: {count} files, {size} bytes")
