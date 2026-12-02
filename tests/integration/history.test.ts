import { mkdtemp, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it, vi } from 'vitest';
import { reportHistory, scanHistory } from '../../automation/history/acquisition.ts';
import { checkpoints } from '../../automation/history/checkpoints.ts';
import { boeCoverage } from '../../automation/history/coverage.ts';
import { days, historyPeriod, madridDay } from '../../automation/history/period.ts';
import { prepareHistoryRelease } from '../../automation/history/release.ts';
import { SourceError } from '../../automation/sources/http.ts';
import { parseDatasetManifest, readDataset } from '../../shared/validation/dataset.ts';

const today = '2026-12-02';
const entry = { id: 'BOE-A-2020-16345', title: 'Ley Orgánica 2/2020 de modificación del Código Penal: esterilización y discapacidad',
  original: { html: 'https://www.boe.es/buscar/doc.php?id=BOE-A-2020-16345', xml: null, pdf: null } };
const sample = (day: string, data = [entry]) => ({
  source: { url: 'https://www.boe.es/datosabiertos/api/boe/sumario/' + day.replaceAll('-', ''),
    sha256: 'a'.repeat(64), mediaType: 'application/json', consultedAt: '2026-12-02T10:00:00.000Z' },
  data,
});

async function withStore(run: (store: ReturnType<typeof checkpoints>) => Promise<void>) {
  const folder = await mkdtemp(join(tmpdir(), 'observatorio-backfill-'));
  try {
    await run(checkpoints(folder));
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
}

it('respeta el inicio del proyecto, el calendario de Madrid y las fechas bisiestas', () => {
  expect([...days('2020-02-28', '2020-03-01')]).toEqual(['2020-02-28', '2020-02-29', '2020-03-01']);
  expect(madridDay(new Date('2026-12-01T23:15:00Z'))).toBe('2026-12-02');
  expect(historyPeriod('2020-01-01', today, today).from).toBe('2020-01-01');
  expect(() => historyPeriod('2019-12-31', today, today)).toThrow('entre 2020-01-01');
  expect(() => historyPeriod('2020-01-01', '2026-12-03', today)).toThrow('2026-12-02');
});

it('reanuda en el siguiente día, conserva los éxitos y reemplaza un 404 si después se recupera el sumario', async () => {
  await withStore(async (store) => {
    const period = historyPeriod('2020-01-01', '2020-01-04', today);
    const summary = vi.fn(async (day: string) => {
      if (day === '2020-01-02') throw new SourceError('http', '404 de prueba', 404);
      if (day === '2020-01-03') throw new SourceError('network', 'Interrupción de prueba');
      return sample(day, day === '2020-01-01' ? [entry] : []);
    });
    const first = await scanHistory({ summary }, store, period, 2);
    expect(first.stopped).toBe('batch-limit');
    expect((await scanHistory({ summary }, store, period, 2)).stopped).toBe('source-failure');
    const before = await reportHistory(store, period, { theme: 'igualdad-y-no-discriminacion', query: 'esterilización' });
    expect(before.totals).toEqual({ retrieved: 1, unavailable: 1, failed: 1, unreviewed: 1 });
    expect(before.candidates.map(({ id }) => id)).toEqual([entry.id]);
    summary.mockImplementation(async (day) => sample(day, []));
    expect((await scanHistory({ summary }, store, period, 2, true)).attempted.map(({ day }) => day))
      .toEqual(['2020-01-02', '2020-01-03']);
    await scanHistory({ summary }, store, period, 2);
    const after = await reportHistory(store, period);
    expect(after.totals).toEqual({ retrieved: 4, unavailable: 0, failed: 0, unreviewed: 0 });
    expect(after.spans).toHaveLength(1);
    expect(summary.mock.calls.filter(([day]) => day === '2020-01-01')).toHaveLength(1);
  });
});

it('deduplica coincidencias y separa una referencia con fechas incompatibles antes de contar candidatos', async () => {
  await withStore(async (store) => {
    const p = historyPeriod('2020-01-01', '2020-01-03', today);
    const sampleSummary = async (day: string) => sample(day, day === '2020-01-01' ? [entry, entry] : [entry]);
    await scanHistory({ summary: sampleSummary }, store, p, 1);
    const one = await reportHistory(store, p, { query: entry.id });
    expect(one.uniqueDocuments).toBe(1);
    expect(one.matchingCandidates).toBe(1);
    await scanHistory({ summary: sampleSummary }, store, p, 1);
    const conflict = await reportHistory(store, p, { query: entry.id });
    expect(conflict.uniqueDocuments).toBe(0);
    expect(conflict.conflictingIds).toEqual([entry.id]);
    expect(conflict.totals).toEqual({ retrieved: 2, unavailable: 0, failed: 0, unreviewed: 1 });
    const snapshot = boeCoverage(conflict, 'actualizacion-prueba', today, []);
    expect(snapshot.coverage[0]?.note).toContain('2 de 3 días');
    expect(snapshot.coverage.some(({ status }) => status === 'unreviewed')).toBe(true);
    expect(snapshot.coverage.every(({ expectedCount }) => expectedCount === null)).toBe(true);
  });
});

it('valida un corte de indicadores a partir de la versión anterior y rechaza fichas que no cumplan el contrato', async () => {
  await withStore(async (store) => {
    const root = new URL('../../public/data/', import.meta.url);
    const read = async (path: string): Promise<unknown> => JSON.parse(await readFile(new URL(path, root), 'utf8'));
    const previous = await readDataset(parseDatasetManifest(await read('releases/2026-12-01.2/manifest.json')), read);
    const period = historyPeriod('2020-01-01', today, today);
    await scanHistory({ summary: async (day) => sample(day, []) }, store, period, 1);
    const report = await reportHistory(store, period, { maxCandidates: 0 });
    const patch = { dataVersion: '2026-12-02.1', reviewedOn: today, summary: 'Corte de prueba',
      updateEvidenceIds: ['boe-reforma'], tables: {}, shards: [] };
    const next = prepareHistoryRelease(previous, patch, report);
    expect(next.manifest.coverage).toBe('expanding');
    expect(next.manifest.previousDataVersion).toBe(previous.manifest.dataVersion);
    expect(next.history.coverage.some(({ status }) => status === 'unreviewed')).toBe(true);
    expect(next.history.coverage.some(({ includedChangeIds }) => includedChangeIds.includes('reforma-articulo-49-2024'))).toBe(true);
    expect(() => prepareHistoryRelease(previous, { ...patch, shards: [{ year: 2020, changes: [{ id: 'pendiente' }], analyses: [] }] }, report)).toThrow();
    const empty = { ...report, sources: [] };
    expect(() => prepareHistoryRelease(next, { ...patch, dataVersion: '2026-12-02.2' }, empty)).toThrow('puntos de control');
  });
});
