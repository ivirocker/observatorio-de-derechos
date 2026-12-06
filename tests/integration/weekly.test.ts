import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { acquireWeekly, collectBoe, nextWindow } from '../../automation/weekly/acquire.ts';
import { collectCongress, congressVoteLinks } from '../../automation/weekly/parliament.ts';
import { prepareAiSelection, recordWeeklyAi, weeklyAiId, writeWeeklyJson } from '../../automation/weekly/state.ts';
import { createSenateConnector } from '../../automation/sources/senate.ts';
import { createSourceClient } from '../../automation/sources/http.ts';
import { parseWeeklyBatch, parseWeeklyStatus, weeklyIndexPath, weeklyPath, weeklyRecheckPath, weeklyStatusPath, type WeeklyBatch } from '../../shared/model/weekly.ts';

const day = '2026-11-26';
const id = 'BOE-A-2026-1234';
const baseId = 'BOE-A-1995-25444';
const sha256 = 'a'.repeat(64);
const stamp = '2026-12-03T08:30:00.000Z';
const sumario = 'https://www.boe.es/datosabiertos/api/boe/sumario/20261126';
const vote = 'https://www.congreso.es/webpublica/opendata/votaciones/Leg15/Sesion152/20261126/Votacion001/VOT_20261126102600.json';
const original = 'https://www.boe.es/diario_boe/xml.php?id=' + id;

const source = { url: sumario, sha256, consultedAt: stamp, mediaType: 'application/json' as const };
const emptyBatch = (): WeeklyBatch => ({
  schemaVersion: 1, from: day, to: day,
  days: [{ day, outcome: 'edition', source, documents: 1, candidates: [id] }],
  sampled: [], comparisons: [], congress: { status: 'pending', links: 0, votes: [] },
  senate: { status: 'pending', entries: 0, sources: [] },
});

function client(response: (url: string) => Response) {
  const request: typeof fetch = async (input) => response(String(input));
  return createSourceClient({ request, now: () => Date.parse(stamp), minIntervalMs: 0, attempts: 1 });
}

const comparison: WeeklyBatch['comparisons'][number] = {
  id, day, previousLaw: baseId, previousVersion: baseId, block: 'a6',
  beforeSha256: sha256, afterSha256: 'b'.repeat(64),
  original: { ...source, url: original },
  source: { ...source, url: 'https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/' + baseId + '/texto/bloque/a6' },
};

async function withWeeklyFiles(run: (root: URL) => Promise<void>) {
  const folder = await mkdtemp(join(tmpdir(), 'observatorio-semanal-'));
  try { await run(pathToFileURL(folder + '/')); }
  finally { await rm(folder, { recursive: true, force: true }); }
}

const read = async (root: URL, path: string): Promise<unknown> => JSON.parse(await readFile(new URL(path, root), 'utf8'));

describe('actualización semanal versionada', () => {
  it('reanuda en la fecha siguiente, limita el lote y deja el día de hoy pendiente', () => {
    expect(nextWindow([], '2026-12-03')).toEqual({ from: day, to: '2026-12-02' });
    expect(nextWindow(['2026-12-02'], '2026-12-03')).toBeNull();
    expect(nextWindow(['2026-12-02'], '2027-01-03')).toEqual({ from: '2026-12-03', to: '2026-12-16' });
  });

  it('rechaza huecos, identificadores repetidos y procedencia ajena', () => {
    expect(parseWeeklyBatch(emptyBatch(), day, day).days[0]?.candidates).toEqual([id]);
    expect(() => parseWeeklyBatch(emptyBatch(), day, '2026-11-27')).toThrow('Intervalo');
    const invalid = emptyBatch();
    invalid.days[0]!.source = { ...source, url: 'https://example.test/boe' };
    expect(() => parseWeeklyBatch(invalid, day)).toThrow('Procedencia');
    const duplicate = emptyBatch();
    duplicate.days[0]!.documents = 2;
    duplicate.days[0]!.candidates.push(id);
    expect(() => parseWeeklyBatch(duplicate, day)).toThrow('duplicado');
  });

  it('bloquea un fallo de sumario y un 404 sin acreditación oficial de ausencia', async () => {
    await expect(collectBoe(client(() => new Response(null, { status: 503 })), day, day)).rejects.toThrow('HTTP 503');
    await expect(collectBoe(client(() => new Response(null, { status: 404 })), day, day)).rejects.toThrow('404');
  });

  it('coteja una modificación con el XML original y dos redacciones atribuidas por el BOE', async () => {
    const json = (data: unknown) => Response.json({ status: { code: 200 }, data });
    const xml = (body: string) => new Response(body, { headers: { 'content-type': 'application/xml' } });
    const boe = client((url) => {
      if (url === sumario) return json({ sumario: { metadatos: { fecha_publicacion: '20261126' }, diario: {
        item: { identificador: id, titulo: 'Ley que modifica la protección por desempleo', url_xml: original },
      } } });
      if (url === original) return xml('<documento><metadatos><identificador>' + id + '</identificador><titulo>Ley</titulo>' +
        '<fecha_publicacion>20261126</fecha_publicacion></metadatos><texto><p>Texto oficial.</p></texto></documento>');
      if (url.endsWith('/' + id + '/analisis')) return json([{ referencias: { anteriores: [{ anterior: [
        { id_norma: baseId, texto: 'el art. 6 de la ley anterior' },
      ] }] } }]);
      if (url.endsWith('/' + baseId + '/texto/bloque/a6')) return xml('<response><status><code>200</code></status><data>' +
        '<bloque id="a6"><version id_norma="' + baseId + '" fecha_publicacion="19951124"><p>Tres meses.</p></version>' +
        '<version id_norma="' + id + '" fecha_publicacion="20261126"><p>Cuatro meses.</p></version></bloque></data></response>');
      return new Response(null, { status: 404 });
    });
    const collected = await collectBoe(boe, day, day);
    expect(collected.sampled.map((item) => item.id)).toEqual([id]);
    const parsed = parseWeeklyBatch({ ...emptyBatch(), ...collected }, day);
    expect(parsed.comparisons).toHaveLength(1);
    expect(parsed.comparisons[0]).toMatchObject({ block: 'a6', previousLaw: baseId, previousVersion: baseId });
    expect(parsed.comparisons[0]?.beforeSha256).not.toBe(parsed.comparisons[0]?.afterSha256);
  });

  it('conserva únicamente los recuentos públicos de los JSON enlazados dentro del periodo', async () => {
    const html = '<a href="' + vote + '">JSON</a><a href="' + vote + '">Repetido</a>' +
      '<a href="' + vote.replace('www.congreso.es', 'example.test') + '">Enlace ajeno</a>';
    expect(congressVoteLinks(html)).toEqual([vote]);
    const congress = client((url) => url === vote ?
      Response.json({ informacion: { fecha: '26/11/2026', sesion: 152, numeroVotacion: 1, titulo: 'Votación' },
        totales: { presentes: 20, afavor: 12, enContra: 7, abstenciones: 1 }, detalle: ['Dato omitido en la proyección'] }) :
      new Response(html, { headers: { 'content-type': 'text/html' } }));
    const status = await collectCongress(congress, day, day);
    expect(status).toMatchObject({ status: 'checked', links: 1, votes: [{ present: 20, for: 12, against: 7, abstentions: 1 }] });
    expect(JSON.stringify(status)).not.toContain('Dato omitido');
    expect(await collectCongress(client(() => new Response(null, { status: 403 })), day, day))
      .toEqual({ status: 'pending', links: 0, votes: [] });
    expect(await collectCongress(congress, '2026-11-27', '2026-11-27')).toMatchObject({ status: 'pending', votes: [] });
  });

  it('detecta la legislatura publicada en el catálogo sin fijar una legislatura para futuras ejecuciones', async () => {
    const catalogue = (legis: number) => '<a href="/web/ficopendataservlet?legis=' + legis +
      '&amp;tipoFich=12&amp;tipoEx=621&amp;numEx=000001">XML</a>';
    const senate = createSenateConnector(client(() => new Response(catalogue(15) + catalogue(16), { headers: { 'content-type': 'text/html' } })));
    expect((await senate.catalog()).data).toMatchObject({ legislature: '16', dossiers: [{ dossier: '621/000001' }] });
    expect((await senate.catalog('15')).data.legislature).toBe('15');
  });

  it('no mueve el índice si falla una edición y reanuda el intervalo íntegro en el siguiente intento', async () => {
    await withWeeklyFiles(async (root) => {
      await writeWeeklyJson(root, weeklyIndexPath, { schemaVersion: 1, batches: [] });
      const options = { today: '2026-11-27', dataRoot: root, workingRoot: root, now: () => new Date(stamp) };
      await expect(acquireWeekly({ ...options, collect: async () => { throw new Error('edición temporalmente inaccesible'); } })).rejects.toThrow('edición');
      expect(await read(root, weeklyIndexPath)).toEqual({ schemaVersion: 1, batches: [] });
      const result = await acquireWeekly({ ...options, collect: async () => ({ ...emptyBatch(), pendingBoe: [{ id, reason: 'original' }] }) });
      expect(result?.acquisition).toMatchObject({ from: day, to: day, pendingBoe: 1, congress: 'pending' });
      expect(await read(root, weeklyIndexPath)).toMatchObject({ batches: [day], status: 'status.json' });
    });
  });

  it('guarda reintentos parciales en otra pieza y deja el primer registro de la semana intacto', async () => {
    await withWeeklyFiles(async (root) => {
      await writeWeeklyJson(root, weeklyIndexPath, { schemaVersion: 1, batches: [day] });
      await writeWeeklyJson(root, weeklyPath(day), emptyBatch());
      const prior = await read(root, weeklyPath(day));
      const options = { today: '2026-11-27', dataRoot: root, workingRoot: root, now: () => new Date(stamp), runId: '274' };
      const collect = async () => ({ ...emptyBatch(), pendingBoe: [], sampled: [{ id, day, source: comparison.original }], comparisons: [comparison] });
      const result = await acquireWeekly({ ...options, collect });
      expect(result).toMatchObject({ acquisition: null, recheck: { end: day, result: 'partial' }, aiCandidates: 1 });
      expect(await read(root, weeklyPath(day))).toEqual(prior);
      expect(await read(root, weeklyRecheckPath(day))).toMatchObject({ capturedAt: stamp, comparisons: [{ block: 'a6' }] });
      expect(parseWeeklyStatus(await read(root, weeklyStatusPath), [day]).runId).toBe('274');
      expect(await acquireWeekly({ ...options, collect: async () => { throw new Error('No debe repetir el mismo día.'); } })).toBeNull();
      expect(await acquireWeekly({ ...options, now: () => new Date('2026-12-04T08:30:00.000Z'), collect: async () => { throw new Error('No debe repetir antes de siete días'); } })).toBeNull();
      const retryStamp = '2026-12-10T08:30:00.000Z';
      await acquireWeekly({ ...options, now: () => new Date(retryStamp), collect: async () => ({ ...emptyBatch(), pendingBoe: [] }) });
      expect(await read(root, weeklyRecheckPath(day))).toMatchObject({ capturedAt: retryStamp, comparisons: [{ block: 'a6' }] });
      expect(await acquireWeekly({ ...options, now: () => new Date('2026-12-11T08:30:00.000Z'), collect: async () => { throw new Error('No debe repetir en descanso'); } })).toBeNull();
      await acquireWeekly({ ...options, now: () => new Date('2026-12-17T08:30:00.000Z'), collect: async () => { throw new Error('Interrumpido'); } });
      expect(parseWeeklyStatus(await read(root, weeklyStatusPath), [day]).rechecks[0])
        .toMatchObject({ end: day, snapshotAt: retryStamp, result: 'failed', consecutiveUnresolved: 2 });
      await acquireWeekly({ ...options, now: () => new Date('2026-12-24T08:30:00.000Z'), collect: async () => { throw new Error('Sigue inaccesible'); } });
      expect(parseWeeklyStatus(await read(root, weeklyStatusPath), [day]).rechecks[0]).toMatchObject({consecutiveUnresolved:3,result:'failed',snapshotAt:retryStamp});
      let calls=0;
      expect(await acquireWeekly({ ...options, now: () => new Date('2027-03-23T08:30:00.000Z'), collect: async () => { calls++; throw Error('Aún en descanso'); } })).toBeNull();
      expect(calls).toBe(0);
      await acquireWeekly({ ...options, now: () => new Date('2027-03-24T08:30:00.000Z'), collect: async () => { calls++; throw Error('Reintento tras 90 días'); } });
      expect(calls).toBe(1);
      expect(await read(root, weeklyRecheckPath(day))).toMatchObject({ capturedAt: retryStamp, comparisons: [{ block: 'a6' }] });
    });
  });

  it('adquiere una edición nueva aunque una ventana histórica esté en descanso', async () => {
    await withWeeklyFiles(async root => {
      await writeWeeklyJson(root,weeklyIndexPath,{schemaVersion:1,batches:[day],status:'status.json'});
      await writeWeeklyJson(root,weeklyPath(day),emptyBatch());
      await writeWeeklyJson(root,weeklyStatusPath,{schemaVersion:1,recordedAt:stamp,runId:null,ai:[],rechecks:[{end:day,attemptedAt:stamp,result:'failed',snapshotAt:null,consecutiveUnresolved:3}]});
      const newest='2026-11-27';
      const calls:string[]=[];
      const result=await acquireWeekly({today:'2026-11-28',dataRoot:root,workingRoot:root,now:()=>new Date('2026-12-04T08:30:00.000Z'),collect:async(from,to)=>{
        calls.push(from+'/'+to);
        return {...emptyBatch(),from,to,pendingBoe:[],days:[{day:newest,outcome:'edition' as const,source:{...source,url:sumario.replace('20261126','20261127')},documents:0,candidates:[]}],sampled:[],comparisons:[],congress:{status:'checked' as const,links:1,votes:[]}};
      }});
      expect(calls).toEqual([newest+'/'+newest]);
      expect(result?.acquisition).toMatchObject({from:newest,to:newest});
      expect(result?.recheck).toBeNull();
      expect(await read(root,weeklyPath(day))).toEqual(emptyBatch());
    });
  });
  it('no repite un intervalo si solo faltan comparaciones y conserva su evidencia',async()=>{
    await withWeeklyFiles(async root=>{
      await writeWeeklyJson(root,weeklyIndexPath,{schemaVersion:1,batches:[day]});
      const originalBatch:WeeklyBatch={...emptyBatch(),sampled:[{id,day,source:comparison.original}],pendingBoe:[{id,reason:'versions'}],congress:{status:'checked',links:1,votes:[]}};
      await writeWeeklyJson(root,weeklyPath(day),originalBatch);
      const result=await acquireWeekly({today:'2026-11-27',dataRoot:root,workingRoot:root,now:()=>new Date(stamp),collect:async()=>{throw Error('No debe repetir complementos');}});
      expect(result).toBeNull();
      expect(await read(root,weeklyPath(day))).toEqual(originalBatch);
    });
  });
  it('acota a cuatro comparaciones por lote y deja el resto disponible', () => {
    const now = new Date(stamp);
    const status = parseWeeklyStatus({ schemaVersion: 1, recordedAt: stamp, rechecks: [], ai: [], runId: null }, [day]);
    const batches = [{ ...emptyBatch(), comparisons: Array.from({ length: 8 }, (_, position) => ({
      ...comparison, block: 'a' + position,
    })) }];
    const first = prepareAiSelection(batches, status, now);
    expect(first).toHaveLength(4);
    const ai = first.map((selection) => ({ selection, status: 'pending-quota' as const, attemptedAt: stamp, review: undefined }));
    const remaining = prepareAiSelection(batches, { ...status, ai }, now);
    expect(remaining).toHaveLength(4);
    expect(remaining.some(({ id: key }) => first.some(({ id: other }) => key === other))).toBe(false);
  });

  it('deduplica por huellas, reintenta estados transitorios y persiste solo la proyección segura de IA', async () => {
    await withWeeklyFiles(async (root) => {
      const now = new Date(stamp);
      await writeWeeklyJson(root, weeklyIndexPath, { schemaVersion: 1, batches: [day] });
      const status = parseWeeklyStatus({ schemaVersion: 1, recordedAt: stamp, rechecks: [], ai: [], runId: null }, [day]);
      const batches = [{ ...emptyBatch(), comparisons: [comparison, comparison] }];
      const planned = prepareAiSelection(batches, status, now);
      const taskId = weeklyAiId(comparison);
      expect(planned).toEqual([{ id: taskId, publishedOn: day, modifyingId: id, baseId, block: 'a6',
        expectedBeforeSha256: comparison.beforeSha256, expectedAfterSha256: comparison.afterSha256 }]);
      const selection = new URL('selection.json', root);
      const report = fileURLToPath(new URL('result.json', root));
      await writeFile(selection, JSON.stringify(planned));
      await writeFile(report, JSON.stringify({ results: [{ id: 'ajeno', status: 'pending-editorial-review' }] }));
      await expect(recordWeeklyAi(report, { root, selection, now })).rejects.toThrow('ajeno');
      await writeFile(report, JSON.stringify({ results: [{ id: taskId, status: 'pending-quota', discarded: 'texto interno' }] }));
      await recordWeeklyAi(report, { root, selection, now });
      const recorded = parseWeeklyStatus(await read(root, weeklyStatusPath), [day]);
      expect(JSON.stringify(recorded)).not.toContain('texto interno');
      expect(prepareAiSelection(batches, recorded, now)).toEqual([]);
      const next = new Date('2026-12-04T08:30:00.000Z');
      expect(prepareAiSelection(batches, recorded, next)).toEqual(planned);
      await writeFile(report, JSON.stringify({ results: [{ id: taskId, status: 'pending-editorial-review',
        review: { dimensions: ['deadline'], literalCitations: 2, ambiguities: 1 } }] }));
      await recordWeeklyAi(report, { root, selection, now: next });
      const done = parseWeeklyStatus(await read(root, weeklyStatusPath), [day]);
      expect(done.ai[0]).toMatchObject({ selection: planned[0]!, review: { dimensions: ['deadline'], literalCitations: 2, ambiguities: 1 } });
      expect(prepareAiSelection(batches, done, next)).toEqual([]);
      expect(prepareAiSelection([{ ...emptyBatch(), comparisons: [{ ...comparison, afterSha256: 'c'.repeat(64) }] }], done, next)).toHaveLength(1);
    });
  });
});
