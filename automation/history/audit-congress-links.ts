import { readFile } from 'node:fs/promises';
import { setTimeout as pause } from 'node:timers/promises';
import { congressSourceKey, readCongressRegister } from '../../shared/data/congress-register.ts';
import { congressSessionUrl, explainCongressRecord } from '../../shared/data/congress-explanations.ts';
import { publicSourceUrl } from '../sources/http.ts';

type EvidenceFile = { evidence: { id: string; url: string }[]; votes: { chamber: string; officialEvidenceId?: string; verification?: { evidenceIds: string[] }; groups?: { evidenceIds: string[] }[] }[] };
type LinkResult = 'accessible' | 'blocked' | 'missing' | 'temporary' | 'unexpected' | 'unverified';
export function classifyLink(status: number, contentType: string, address: string): LinkResult {
  if (status === 401 || status === 403) return 'blocked';
  if (status === 404 || status === 410) return 'missing';
  if (status === 408 || status === 429 || status >= 500) return 'temporary';
  if (status < 200 || status >= 300) return 'unexpected';
  const path = new URL(address).pathname.toLowerCase();
  if (path.endsWith('.pdf') && !/application\/pdf|application\/octet-stream/i.test(contentType)) return 'unexpected';
  if (path.endsWith('.json') && !/json|octet-stream/i.test(contentType)) return 'unexpected';
  return 'accessible';
}
async function probe(address: string): Promise<{ state: LinkResult; status?: number }> {
  let target = publicSourceUrl(address);
  try {
    for (let attempt = 0; attempt < 4; attempt++) {
      const response = await fetch(target, { redirect: 'manual', signal: AbortSignal.timeout(6000),
        headers: { 'User-Agent': 'Observatorio-de-Derechos/0.1', Range: 'bytes=0-2047' } });
      const { status } = response;
      const location = response.headers.get('location');
      const contentType = response.headers.get('content-type') ?? '';
      await response.body?.cancel().catch(() => undefined);
      if (status >= 300 && status < 400 && location) {
        try { target = publicSourceUrl(new URL(location, target).href); } catch { return { state: 'unexpected', status }; }
        await pause(500);
        continue;
      }
      return { state: classifyLink(status, contentType, address), status };
    }
    return { state: 'unexpected' };
  } catch { return { state: 'temporary' }; }
}
async function main() {
  const read = (path: string) => readFile('public/data/' + path, 'utf8');
  const { votes } = await readCongressRegister(read);
  const links = new Set<string>();
  const add = (value: string | null | undefined) => {
    if (!value) return;
    try { const url = publicSourceUrl(value); url.hash = ''; links.add(url.href); }
    catch { console.warn('Se omite una referencia no admitida por la política de fuentes.'); }
  };
  for (const vote of votes) {
    const source = congressSourceKey(vote.url);
    add(vote.url); add(vote.detailUrl); add(vote.initiativeUrl);
    if (source) add(congressSessionUrl(vote.date, source.legislature));
    for (const url of explainCongressRecord(vote).sources) add(url);
  }
  const manifest = JSON.parse(await read('manifest.json')) as { dataVersion: string };
  const inventory = JSON.parse(await read('parliamentary/index.json')) as { dataVersion: string };
  for (const path of ['releases/' + manifest.dataVersion + '/entities.json', 'parliamentary/' + inventory.dataVersion + '.json']) {
    const file = JSON.parse(await read(path)) as EvidenceFile;
    const evidence = new Map(file.evidence.map(item => [item.id, item.url]));
    for (const vote of file.votes.filter(vote => vote.chamber === 'congress')) {
      for (const id of [vote.officialEvidenceId, ...(vote.verification?.evidenceIds ?? []), ...(vote.groups ?? []).flatMap(group => group.evidenceIds)]) if (id) add(evidence.get(id));
    }
  }
  const counts: Record<LinkResult, number> = { accessible: 0, blocked: 0, missing: 0, temporary: 0, unexpected: 0, unverified: 0 };
  const deadline = Date.now() + 180_000;
  // Una cola por institución, sin bombardear los servidores; no se guarda el contenido descargado.
  const queues = new Map<string, string[]>();
  for (const link of links) { const host = new URL(link).hostname.replace(/^www\./, ''); queues.set(host, [...(queues.get(host) ?? []), link]); }
  await Promise.all([...queues.values()].map(async queue => {
    for (const address of queue) {
      if (Date.now() >= deadline) { counts.unverified++; continue; }
      const result = await probe(address); counts[result.state]++;
      console.log(result.state + ' ' + (result.status ?? '-') + ' ' + address);
      await pause(500);
    }
  }));
  console.log('AUDITORÍA DE ENLACES: ' + JSON.stringify({ total: links.size, ...counts }));
  console.log('Accesible significa respuesta HTTP y formato esperado; no certifica el contenido jurídico. Los bloqueos y fallos externos no invalidan los recuentos ya contrastados.');
}
if (import.meta.main) await main();
