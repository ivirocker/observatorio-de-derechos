"""Read-only retrieval of the five source rolls and their matching official PDFs.
Never reassign a missing group automatically. Report evidence for editorial review.
"""
import hashlib
import html
import json
import re
import subprocess
import unicodedata
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen

IDS = [(2020,5,3), (2020,5,4), (2020,8,2), (2020,50,16), (2021,85,12)]
OUT = Path("audit-lote-01")
OUT.mkdir(exist_ok=True)

def norm(s):
    return " ".join("".join(c for c in unicodedata.normalize("NFD", str(s)) if not unicodedata.combining(c)).lower().split())

def fetch(url, limit):
    u = urlsplit(url)
    if u.scheme != "https" or u.hostname not in ("congreso.es", "www.congreso.es", "app.congreso.es"):
        raise ValueError("unapproved source")
    with urlopen(Request(url, headers={"User-Agent":"Observatorio del Congreso / auditoria documental","Accept":"*/*"}), timeout=20) as r:
        if urlsplit(r.geturl()).hostname not in ("congreso.es", "www.congreso.es", "app.congreso.es"):
            raise ValueError("unapproved redirect")
        b = r.read(limit+1)
        if len(b)>limit:
            raise ValueError("source too large")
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

def audit(record, session, number):
    url = record["url"]
    key = f"{record['date']}-s{session}-v{number}"
    result = {"id":key,"jsonUrl":url,"expectedTallies":record["tallies"]}
    folder = url.rsplit("/", 1)[0] + "/"
    day = "/".join(reversed(record["date"].split("-")))
    page = "https://www.congreso.es/es/opendata/votaciones?targetDate="+day.replace("/", "%2F")+"&targetLegislatura=XIV"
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
            if not raw.startswith(b"%PDF-"):
                raise ValueError("not a PDF")
            dest=OUT/(key+".pdf")
            dest.write_bytes(raw)
            text=subprocess.check_output(["pdftotext","-layout",str(dest),"-"],timeout=20).decode("utf-8","replace")
            (OUT/(key+".txt")).write_text(text,encoding="utf-8")
            lines=text.splitlines()
            result.update(pdfUrl=pdf,pdfSha256=sha(raw),pdfTextLength=len(text),blankGroupPdfLines=[{"name":r["name"],"lines":[line.strip() for line in lines if norm(r["name"]) in norm(line)][:5]} for r in result.get("blankGroups",[])])
            # This checks the name occurs in the nominal document, not that every
            # PDF line matches the JSON vote and group. The reviewer must read it.
            result["namesFoundInPdf"]=sum(norm(r["diputado"]) in norm(text) for r in rows if r.get("diputado"))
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
