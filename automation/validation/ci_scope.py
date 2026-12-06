"""Classify a PR's actual merge-tree diff; fail closed for unknown inputs."""
import json
import re
import subprocess
from pathlib import Path

ROOT_DOCS = {"README.md", "CHANGELOG.md", "AGENTS.md", "INFORME_FINAL.md", "GITHUB_MIGRATION_REPORT.md"}
MEMORY_JSON = {"docs/DAILY_AUDIT_STATE.json", "docs/FICHA_AUDIT_PROGRESS.json"}


def documentation_only(paths):
    return bool(paths) and all(
        path in ROOT_DOCS or path in MEMORY_JSON
        or re.fullmatch(r"(?:docs|prompts)/[A-Za-z0-9_.-]+\.md", path)
        for path in paths
    )


def changed_paths():
    parents = subprocess.check_output(["git", "rev-list", "--parents", "-n", "1", "HEAD"], text=True).split()
    if len(parents) != 3:
        return []
    raw = subprocess.check_output(["git", "diff", "--no-renames", "--name-only", "-z", parents[1], "HEAD"])
    paths = [value.decode("utf-8") for value in raw.split(b"\0") if value]
    if any(not Path(path).is_file() or Path(path).is_symlink() for path in paths):
        return []
    return paths


def classify():
    try:
        paths = changed_paths()
        if documentation_only(paths):
            for path in set(paths) & MEMORY_JSON:
                with open(path, encoding="utf-8") as handle:
                    if not isinstance(json.load(handle), dict):
                        return "full"
            return "documentation"
    except (OSError, ValueError, subprocess.SubprocessError):
        pass
    return "full"


if __name__ == "__main__":
    print(classify())
