"""Read-only retrieval of the five source rolls and their matching official PDFs.
Never reassign a missing group automatically. Report evidence for editorial review.
"""
import hashlib
import html
import json
import os
from datetime import datetime, timezone
from source_cache import read_cached, write_cached
import re
import subprocess
import sys
import unicodedata
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen

LOTS = {
    (): ("audit-lote-01", [(2020,5,3), (2020,5,4), (2020,8,2), (2020,50,16), (2021,85,12)]),
    ("--next-lot",): ("audit-lote-08", [(2020,5,6), (2020,6,10), (2020,10,1), (2021,70,1), (2021,85,11)]),
    ("--lot-10",): ("audit-lote-10", [(2023,262,1), (2023,262,2), (2023,262,4), (2023,262,7), (2023,230,1), (2023,230,3)]),
    ("--lot-11",): ("audit-lote-11", [(2022,196,2), (2022,186,68), (2022,149,1), (2022,149,2), (2022,147,3)]),
    ("--lot-12",): ("audit-lote-12", [(2022,146,1), (2022,146,3), (2022,146,5), (2021,85,1)]),
    ("--lot-13",): ("audit-lote-13", [(2025,130,10), (2025,91,12), (2025,89,1), (2024,49,19), (2024,15,3)]),
    ("--lot-14",): ("audit-lote-14", [(2026,200,10), (2026,199,1), (2026,199,2), (2026,157,1), (2026,156,1), (2026,156,2)]),
    ("--lot-15",): ("audit-lote-15", [(2026,202,10), (2026,201,1), (2026,201,2), (2023,234,1)]),
    ("--lot-18",): ("audit-lote-18", [(2021,70,5), (2023,231,2), (2024,15,1)]),
}
try:
    output, IDS = LOTS[tuple(sys.argv[1:])]
except KeyError:
    raise SystemExit("Unknown audit option")
OUT = Path(output)
OUT.mkdir(exist_ok=True)

def norm(s):
    return " ".join("".join(c for c in unicodedata.normalize("NFD", str(s)) if not unicodedata.combining(c)).lower().split())

source_provenance = {}
cache_enabled = os.environ.get("OBSERVATORIO_SOURCE_CACHE") == "1"
fresh_sources = os.environ.get("OBSERVATORIO_FRESH_SOURCES") == "1"
cache_hits = network_requests = 0

def fetch(url, limit):
    global cache_hits, network_requests
    u = urlsplit(url)
    if u.scheme != "https" or u.hostname not in ("congreso.es", "www.congreso.es", "app.congreso.es"):
        raise ValueError("unapproved source")
    now = datetime.now(timezone.utc)
    cached = read_cached(url, limit, now) if cache_enabled and not fresh_sources else None
    if cached:
        body, source = cached
        cache_hits += 1
        source_provenance[url] = {"consultedAt": source["consultedAt"], "cacheHit": True}
        return body
    network_requests += 1
    with urlopen(Request(url, headers={"User-Agent":"Observatorio del Congreso / auditoria documental","Accept":"*/*"}), timeout=20) as r:
        if urlsplit(r.geturl()).hostname not in ("congreso.es", "www.congreso.es", "app.congreso.es"):
            raise ValueError("unapproved redirect")
        b = r.read(limit+1)
        if len(b)>limit:
            raise ValueError("source too large")
        now = datetime.now(timezone.utc)
        source_provenance[url] = {"consultedAt": now.isoformat(), "cacheHit": False}
        if cache_enabled and r.geturl() == url:
            write_cached(url, limit, now, r.headers.get_content_type(), b)
        return b

def sha(b):
    return hashlib.sha256(b).hexdigest()

def nominal(data):
    data = data.get("data", data)
    rows = data["votaciones"]
    if isinstance(rows, dict):
        rows = rows["votacion"]
    if not isinstance(rows, list) or not rows:
        raise ValueError("empty nominal roll")
    return data, rows

PDF_GROUPS = {
    "Grupo Parlamentario Socialista": "GS",
    "Grupo Parlamentario Popular en el Congreso": "GP",
    "Grupo Parlamentario VOX": "GVOX",
    "Grupo Parlamentario Confederal de Unidas Podemos-En Comú Podem-Galicia en Común": "GCUP-EC-GC",
    "Grupo Parlamentario Republicano": "GR",
    "Grupo Parlamentario Plural": "GPlu",
    "Grupo Parlamentario Plurinacional SUMAR": "GSUMAR",
    "Grupo Parlamentario Junts per Catalunya": "GJxCAT",
    "Grupo Parlamentario Ciudadanos": "GCs",
    "Grupo Parlamentario Vasco (EAJ-PNV)": "GV (EAJ-PNV)",
    "Grupo Parlamentario Euskal Herria Bildu": "GEH Bildu",
    "Grupo Parlamentario Mixto": "GMx",
    "Diputados pendientes de asignación a grupo parlamentario": "",
}
PDF_DIRECTIONS = {"SÍ": "si", "NO": "no", "ABSTENCIONES": "abstencion", "NO VOTAN": "no vota"}

def compare_individual(text, rows):
    # The PDF groups names under explicit direction and group headings.
    # Preserve accents in names; normalize only canonical Unicode and spaces.
    def name_key(name):
        return " ".join(unicodedata.normalize("NFC", name).split())
    def direction_key(value):
        d = norm(value)
        return "no vota" if d in ("no vota","no votan","no-vota","no emitido","ausente") else d
    pdf_rows, json_rows = {}, {}
    duplicates = []
    annotations = []
    direction = group = None
    for line in text.splitlines():
        line = line.strip()
        if line in PDF_DIRECTIONS:
            direction, group = PDF_DIRECTIONS[line], None
        elif line in PDF_GROUPS:
            group = PDF_GROUPS[line]
        elif line.startswith(("Grupo Parlamentario", "Diputados pendientes")):
            raise ValueError("unrecognized PDF group heading: " + line)
        else:
            match = re.fullmatch(r"(?:\d+|TELEMÁTICO)\s+-\s+(.+)", line)
            if not match:
                continue
            if direction is None or group is None:
                raise ValueError("nominal row without direction or group heading")
            name = name_key(match[1])
            # This exact official annotation is not part of the member's name.
            # Only separate it in an explicit non-voting row; preserve the text.
            note = re.fullmatch(r"(.+) \((Suspendido en sus derechos y deberes parlamentarios por acuerdo de la Mesa de \d{1,2} de [a-z]+ de \d{4})\)", name)
            if note and direction == "no vota":
                name = note[1]
                annotations.append({"name": name, "group": group, "direction": direction, "note": note[2]})
            if name in pdf_rows:
                duplicates.append({"source":"pdf","name":name})
            pdf_rows[name] = (group, direction)
    for row in rows:
        name = name_key(row["diputado"])
        if name in json_rows:
            duplicates.append({"source":"json","name":name})
        json_rows[name] = (row["grupo"].strip(), direction_key(row["voto"]))
    missing = sorted(json_rows.keys() - pdf_rows.keys())
    extra = sorted(pdf_rows.keys() - json_rows.keys())
    differences = [{"name": n, "pdf": pdf_rows[n], "json": json_rows[n]}
                   for n in sorted(json_rows.keys() & pdf_rows.keys())
                   if pdf_rows[n] != json_rows[n]]
    return {"pdfRows":len(pdf_rows), "jsonRows":len(json_rows),
            "matched":len(json_rows.keys() & pdf_rows.keys())-len(differences),
            "duplicates":duplicates,"missing":missing,"extra":extra,"differences":differences,"pdfAnnotations":annotations,
            "allMatched": bool(json_rows) and not (duplicates or missing or extra or differences)}


def regression_annotations():
    # Synthetic test: accepting the documented suffix cannot excuse a wrong vote,
    # different group, unknown suffix, or duplicate name.
    name = "Apellido, Nombre"
    suffix = " (Suspendido en sus derechos y deberes parlamentarios por acuerdo de la Mesa de 10 de diciembre de 2025)"
    pdf = "NO VOTAN\nGrupo Parlamentario Mixto\n1 - " + name + suffix
    rows = [{"diputado": name, "grupo": "GMx", "voto": "No vota"}]
    result = compare_individual(pdf, rows)
    assert result["allMatched"] and result["matched"] == 1 and len(result["pdfAnnotations"]) == 1
    assert not compare_individual(pdf, [{**rows[0], "grupo": "GP"}])["allMatched"]
    assert not compare_individual(pdf, [{**rows[0], "voto": "Sí"}])["allMatched"]
    assert not compare_individual(pdf.replace("NO VOTAN", "SÍ"), rows)["allMatched"]
    assert not compare_individual(pdf.replace(suffix, " (nota desconocida)"), rows)["allMatched"]
    assert not compare_individual(pdf + "\n2 - " + name, rows)["allMatched"]

regression_annotations()

def audit(record, session, number):
    url = record["url"]
    key = f"{record['date']}-s{session}-v{number}"
    result = {"id":key,"jsonUrl":url,"expectedTallies":record["tallies"]}
    folder = url.rsplit("/", 1)[0] + "/"
    day = "/".join(reversed(record["date"].split("-")))
    leg = re.search(r"/Leg(14|15)/", urlsplit(url).path)
    if not leg:
        raise ValueError("unrecognized legislature")
    page = "https://www.congreso.es/es/opendata/votaciones?targetDate="+day.replace("/", "%2F")+"&targetLegislatura="+{"14":"XIV","15":"XV"}[leg[1]]
    result["sessionUrl"] = page
    candidates = []
    for value in [record.get("detailUrl"), *record.get("publicationUrls", [])]:
        if isinstance(value,str) and value.startswith(folder) and ".pdf" in value.lower():
            candidates.append(value.split("#")[0])
    try:
        body = html.unescape(fetch(page, 4_000_000).decode("utf-8","replace"))
        for href in re.findall(r"""(?:href|src)\s*=\s*['"]([^'"]+)['"]""", body, re.I):
            linked = urljoin(page,href).split("#")[0]
            if linked.startswith(folder) and linked.lower().endswith(".pdf"):
                candidates.append(linked)
        for name in re.findall(re.escape(urlsplit(folder).path)+r"VOT_\d+\.pdf", body, re.I):
            candidates.append(urljoin(page,name))
    except Exception as e:
        result["sessionError"] = str(e)
    result["pdfCandidates"] = list(dict.fromkeys(candidates))
    rows = []
    try:
        raw = fetch(url, 2_000_000)
        result["jsonAcquisition"] = source_provenance[url]
        (OUT/(key+".json")).write_bytes(raw)
        data, rows = nominal(json.loads(raw))
        info=data["informacion"]
        if int(info["sesion"])!=session or int(info["numeroVotacion"])!=number:
            raise ValueError("mismatched session or vote")
        groups, seats, blanks, names = {}, {}, [], set()
        duplicates = []
        absent = 0
        for row in rows:
            name = row["diputado"].strip()
            group = row["grupo"].strip()
            direction = norm(row["voto"])
            if norm(name) in names:
                duplicates.append(name)
            names.add(norm(name))
            if group:
                seats[group] = seats.get(group,0)+1
            if direction in ("no vota","no votan","no-vota","no emitido","ausente"):
                absent += 1
            else:
                k = {"si":"for","no":"against","abstencion":"abstentions"}[direction]
                label = group or "Grupo sin identificar"
                counts = groups.setdefault(label,{"for":0,"against":0,"abstentions":0})
                counts[k] += 1
            if not group:
                blanks.append({"name":name,"vote":row["voto"]})
        result.update(jsonSha256=sha(raw),storedSha256=record.get("sha256"),nominalCount=len(rows),absent=absent,duplicates=duplicates,blankGroups=blanks,groupCounts=groups,representation=seats,officialTotals=data["totales"],groupCountsMatch=groups=={g["label"]:g["tallies"] for g in record["groups"]},globalTotalsMatch=all(sum(g[k] for g in groups.values())==record["tallies"][k] for k in ("for","against","abstentions")))
    except Exception as e:
        result["jsonError"]=str(e)
    for pdf in result["pdfCandidates"]:
        try:
            raw=fetch(pdf,12_000_000)
            result["pdfAcquisition"] = source_provenance[pdf]
            if not raw.startswith(b"%PDF-"):
                raise ValueError("not a PDF")
            dest=OUT/(key+".pdf")
            dest.write_bytes(raw)
            text=subprocess.check_output(["pdftotext","-layout",str(dest),"-"],timeout=20).decode("utf-8","replace")
            (OUT/(key+".txt")).write_text(text,encoding="utf-8")
            lines=text.splitlines()
            result.update(pdfUrl=pdf,pdfSha256=sha(raw),pdfTextLength=len(text),blankGroupPdfLines=[{"name":r["name"],"lines":[line.strip() for line in lines if norm(r["name"]) in norm(line)][:5]} for r in result.get("blankGroups",[])])
            # The name count is diagnostic only; compare_individual checks the full tuple.
            result["namesFoundInPdf"]=sum(norm(r["diputado"]) in norm(text) for r in rows if r.get("diputado"))
            result["individualComparison"]=compare_individual(text,rows)
            break
        except Exception as e:
            result.setdefault("pdfErrors",[]).append({"url":pdf,"error":str(e)})
    return result

report=[]
for year,session,number in IDS:
    data=json.loads(Path(f"public/data/congress/{year}.json").read_text(encoding="utf-8"))
    match=[r for r in data if f"/Sesion{session:03d}/" in r["url"] and f"/Votacion{number:03d}/" in r["url"] and (session!=85 or r["date"]=="2021-03-18")]
    if len(match)!=1:
        report.append({"session":session,"number":number,"error":"record not unique"})
        continue
    report.append(audit(match[0],session,number))
    print("AUDIT NOMINAL: "+json.dumps(report[-1],ensure_ascii=False),flush=True)
(OUT/"nominal-report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")

print("SOURCE CACHE nominal: "+json.dumps({"networkRequests":network_requests,"diskHits":cache_hits}),flush=True)

if len(report)!=len(IDS) or any(not r.get("individualComparison",{}).get("allMatched") or not r.get("globalTotalsMatch") or not r.get("groupCountsMatch") or r.get("jsonSha256")!=r.get("storedSha256") for r in report):
    raise SystemExit("Cotejo nominal incompleto o discrepante: revisar informe")
