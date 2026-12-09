"""Validate versioned operational memory, not historical conclusions or remote state."""

import hashlib
import json
import re
from datetime import date
from pathlib import PurePosixPath


SHA = re.compile(r"[a-f0-9]{40}")
AUDIT_STATES = {"pendiente", "parcial", "bloqueada", "verificada", "corregida", "descartada"}


def unique_object(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError(f"clave JSON duplicada: {key}")
        result[key] = value
    return result


def dependency_problems(items):
    links = {item["id"]: item["dependencies"] for item in items}
    visited, stack = set(), set()

    def visit(key):
        if key in stack:
            return False
        if key in visited:
            return True
        stack.add(key)
        ok = all(dep in links and visit(dep) for dep in links[key])
        stack.remove(key)
        if ok:
            visited.add(key)
        return ok

    return [key for key in links if not visit(key)]


def semantic_checks(root, paths):
    errors, warnings = [], []

    def data(path):
        return json.loads((root / path).read_text(encoding="utf-8"), object_pairs_hook=unique_object)

    state = data("docs/PROJECT_STATE.json")
    audit = data("docs/INTEGRAL_AUDIT.json")
    improvements = data("docs/IMPROVEMENTS_CONTROL.json")
    daily = data("docs/DAILY_AUDIT_STATE.json")
    detail = data("docs/FICHA_AUDIT_PROGRESS.json")

    if any(record.get("schemaVersion") != 1 for record in (state, audit, improvements, daily, detail)):
        errors.append("Versión de esquema desconocida en la memoria operativa.")
    observed = date.fromisoformat(state["observedOn"])
    if observed > date.today():
        errors.append("La fecha observada no puede ser futura.")
    if not SHA.fullmatch(state["mainObserved"]) or not SHA.fullmatch(state["https"]["revision"]):
        errors.append("Falta un SHA completo para distinguir main de Pages.")
    if any(PurePosixPath(path) not in paths for path in state["authority"].values()):
        errors.append("El estado maestro refiere un archivo no versionado.")
    if state["authorization"] != {"integrationAllowed": False, "publicationAllowed": False, "additionalCostEUR": 0}:
        errors.append("La auditoría integral no autoriza integrar, publicar ni aumentar costes.")
    if (daily["publicationGate"]["mode"] != "manual"
            or daily["authorization"]["automaticAuditorPublicationAllowed"] is not False
            or daily["authorization"]["publicationApprovalRequired"] is not True):
        errors.append("La puerta del Auditor debe permanecer manual y explícita.")
    policy = daily["reviewPolicy"]
    if any(policy.get(key) != value for key, value in {
        "consecutiveNoChangeLimit": 3, "cooldownDays": 90, "maxCountedReviewsPerIdentityPerMadridDay": 1,
        "materialEvidenceReopens": True, "blockedRetryDays": 7, "consecutiveBlockedLimit": 3, "blockedCooldownDays": 90,
    }.items()):
        errors.append("El reposo, reapertura o aplazamiento del Auditor no coincide con la regla vigente.")

    ids = [row["id"] for row in improvements["items"]]
    if sorted(ids) != list(range(1, 41)):
        errors.append("El catálogo debe conservar exactamente los IDs 1–40.")
    items = audit["items"]
    expected = [f"AUD-{i:02}" for i in range(1, 49)]
    if [row["id"] for row in items] != expected:
        errors.append("La auditoría debe contener los 48 IDs estables y únicos, en orden.")
    errors.extend(f"{key}: dependencia inexistente o circular." for key in dependency_problems(items))
    titles = set()
    for row in items:
        key = row["id"]
        title = " ".join(row["description"].casefold().split())
        if not title or title in titles or row["status"] not in AUDIT_STATES:
            errors.append(f"{key}: tarea duplicada/vacía o estado inválido.")
        titles.add(title)
        if any(link not in ids for link in row["improvementIds"]):
            errors.append(f"{key}: ID de mejora inexistente.")
        if row["status"] in {"corregida", "verificada", "descartada"} and not (row["evidence"] and row["reviewedOn"]):
            errors.append(f"{key}: falta evidencia fechada para cerrar.")
        if row["reviewedOn"] and date.fromisoformat(row["reviewedOn"]) > date.today():
            errors.append(f"{key}: fecha futura.")
        if row["sha"] and not SHA.fullmatch(row["sha"]):
            errors.append(f"{key}: evidencia con SHA incompleto.")
        if row["pr"] and not row["sha"]:
            errors.append(f"{key}: toda PR de evidencia debe identificar su revisión.")
    open_prs = [row["number"] for row in state["openPullRequests"]]
    if len(set(open_prs)) != len(open_prs):
        errors.append("PR abierta duplicada en el corte.")
    published_prs = {row.get("pr") for row in improvements["items"] if row.get("estadoActual") == "publicada"}
    published_prs.update(row.get("pr") for row in daily["publicationGate"]["prepared"] if row.get("status") == "published")
    if set(open_prs) & published_prs:
        errors.append("Una PR del corte figura simultáneamente abierta y publicada.")
    counts = state["counts"]
    if any(type(n) is not int or n < 0 for n in counts.values()):
        errors.append("Las cifras del corte deben ser enteras no negativas.")
    if counts["publicVotes"] + counts["excluded"] + counts["selectionPending"] != counts["mergedIdentities"]:
        errors.append("El total reconciliado no coincide con las tres decisiones de selección.")
    index = root / "public/data/congress/index.json"
    if hashlib.sha256(index.read_bytes()).hexdigest() != state["congressIndexSha256"]:
        warnings.append("Cambió el índice Congreso desde el corte maestro; comprobar y actualizar su evidencia.")
    elif sum(row["count"] for row in data("public/data/congress/index.json")["years"]) != counts["acquired"]:
        errors.append("El recuento adquirido no coincide con el índice del mismo corte.")
    if len(daily["reviewStateByIdentity"]) != counts["auditorStateRows"]:
        warnings.append("Cambió el número operativo del Auditor después del corte maestro; reconciliar.")
    return errors, warnings
