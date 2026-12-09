"""Comprueba la memoria versionada con Git y Python estándar."""

import posixpath
import re
import subprocess
import sys
from pathlib import Path, PurePosixPath
from urllib.parse import unquote, urlsplit

from check_memory_semantics import semantic_checks


ROOT = Path(__file__).resolve().parents[2]
REQUIRED = {
    PurePosixPath(name)
    for name in (
        "AGENTS.md",
        "README.md",
        "CHANGELOG.md",
        ".gitignore",
        "docs/PROJECT_CONTEXT.md",
        "docs/PROJECT_STATE.json",
        "docs/INTEGRAL_AUDIT.json",
        "docs/MEMORY_OPERATIONS.md",
        "docs/PROJECT_RULES.md",
        "docs/REQUIREMENTS.md",
        "docs/ARCHITECTURE.md",
        "docs/ROADMAP.md",
        "docs/PROJECT_STATUS.md",
        "docs/DECISIONS.md",
        "docs/SESSION_HANDOFF.md",
        "docs/SOURCES.md",
        "docs/KNOWN_ISSUES.md",
        "docs/COST_POLICY.md",
        "docs/SKILLS.md",
        "prompts/README.md",
        ".agents/skills/cierre-de-fase/SKILL.md",
        ".github/workflows/check-memory.yml",
        ".github/workflows/check_memory.py",
    )
}
PROMPTS = PurePosixPath("prompts")
PROMPT_NAME = re.compile(r"([0-9]{3,})-[a-z0-9]+(?:-[a-z0-9]+)*\.md")
INLINE_LINK = re.compile(r"\]\(\s*(?:<([^>\n]+)>|([^\s)]+))")
CODE_SPAN = re.compile(r"(?<!`)(`+)(?!`).*?(?<!`)\1(?!`)")
FENCE = re.compile(r"^\s*(`{3,}|~{3,})(.*)$")
CREDENTIAL = re.compile(
    r"-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----"
    r"|\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})\b"
    r"|\b(?:AKIA|ASIA)[A-Z0-9]{16}\b"
    r"|\bsk-(?:proj-|svcacct-|admin-)?[A-Za-z0-9_-]{20,}\b"
)


def git_paths(*options):
    output = subprocess.check_output(
        ["git", "ls-files", "-z", *options], cwd=ROOT
    )
    return {PurePosixPath(name) for name in output.decode("utf-8").split("\0") if name}


def check_prompts(paths):
    numbers = set()
    for path in sorted(paths):
        if PROMPTS not in path.parents or path == PROMPTS / "README.md":
            continue
        match = PROMPT_NAME.fullmatch(path.name)
        if path.parent != PROMPTS or not match or int(match[1]) == 0:
            yield f"{path} debe archivarse como prompts/NNN-tema.md con NNN positivo."
            continue
        number = int(match[1])
        if number in numbers:
            yield f"{path} repite el número de otro prompt."
        numbers.add(number)
    if not numbers:
        yield "Falta un prompt original numerado."


def check_document(path, targets):
    try:
        lines = (ROOT / path).read_text(encoding="utf-8").splitlines()
    except (OSError, UnicodeError):
        yield f"{path} debe estar disponible como texto UTF-8."
        return

    original_prompt = path.parent == PROMPTS and path.name != "README.md"
    fence = None
    for number, line in enumerate(lines, start=1):
        if CREDENTIAL.search(line):
            yield f"{path}:{number} contiene un formato de credencial reconocido."

        # Los prompts conservan el texto original, incluso referencias a archivos
        # que todavía no existían al redactar el encargo.
        if original_prompt:
            continue
        marker = FENCE.match(line)
        if marker and fence is None:
            fence = marker[1]
            continue
        if fence is not None:
            if marker and marker[1].startswith(fence) and not marker[2].strip():
                fence = None
            continue

        prose = CODE_SPAN.sub("", line)
        for link in INLINE_LINK.finditer(prose):
            try:
                url = urlsplit(link[1] or link[2])
            except ValueError:
                yield f"{path}:{number} contiene un enlace inválido."
                continue
            if url.scheme in {"http", "https"} or (not url.scheme and url.netloc):
                continue
            target = unquote(url.path)
            resolved = PurePosixPath(posixpath.normpath((path.parent / target).as_posix()))
            if url.scheme or (target and resolved not in targets):
                yield f"{path}:{number} contiene un enlace que no apunta a un destino versionado."


def main():
    paths = git_paths("--cached")
    problems = [f"Falta {name} en Git." for name in sorted(REQUIRED - paths)]
    problems.extend(
        f"{name} figura en Git a pesar de las reglas de exclusión."
        for name in sorted(git_paths("--cached", "--ignored", "--exclude-from=.gitignore"))
    )
    problems.extend(check_prompts(paths))

    documents = sorted(
        path
        for path in paths
        if path.suffix == ".md"
        and (
            len(path.parts) == 1
            or path.parts[0] in {"docs", "prompts"}
            or path.parts[:2] == (".agents", "skills")
        )
    )
    targets = paths | {parent for path in paths for parent in path.parents}
    for path in documents:
        problems.extend(check_document(path, targets))

    if not (REQUIRED - paths):
        try:
            errors, warnings = semantic_checks(ROOT, paths)
        except (OSError, ValueError, TypeError, KeyError, AttributeError) as error:
            problems.append(f"Memoria estructurada inválida: {error}")
        else:
            problems.extend(errors)
            for warning in warnings:
                print(f"AVISO: {warning}")

    if problems:
        for problem in problems:
            print(problem, file=sys.stderr)
        return 1

    print(f"Memoria válida. Se revisaron {len(documents)} documentos Markdown.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
