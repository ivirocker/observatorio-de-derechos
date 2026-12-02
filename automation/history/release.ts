import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { archiveManifestPath, compareVersions, dataVersion, historyPath, shardPath, tablesPath } from '../../shared/model/dataset.ts';
import type { Dataset } from '../../shared/model/dataset.ts';
import { changeDates, parseDataset, parseDatasetManifest } from '../../shared/validation/dataset.ts';
import { date, list, object, text } from '../../shared/validation/fields.ts';
import type { reportHistory } from './acquisition.ts';
import { writeJson } from './checkpoints.ts';
import { boeCoverage } from './coverage.ts';
import { verifyTransition } from '../validation/public-data.ts';

export function prepareHistoryRelease(previous: Dataset, editorial: unknown, report: Awaited<ReturnType<typeof reportHistory>>) {
  const input = object(editorial, 'lote editorial');
  const version = dataVersion(input.dataVersion, 'versión del corte');
  const reviewedOn = date(input.reviewedOn, 'fecha de revisión');
  if (compareVersions(version, previous.manifest.dataVersion) <= 0 ||
      report.period.from !== previous.manifest.scopeStart || report.period.to !== reviewedOn) {
    throw new Error('El nuevo corte debe avanzar la versión y medir el intervalo completo previsto hasta su revisión.');
  }
  const updateId = 'actualizacion-' + version.replace('.', '-');
  const patch = object(input.tables, 'entidades editoriales');
  const unchanged = { ...previous.tables, dataVersion: version };
  const keys = ['evidence', 'laws', 'articles', 'versions', 'votes', 'parties', 'groups', 'collectives', 'categories'] as const;
  if (Object.keys(patch).some((key) => !keys.some((valid) => valid === key))) throw new Error('Tabla editorial desconocida.');

  const byYear = new Map<number, { year: number; changes: unknown[]; analyses: unknown[] }>(
    previous.shards.map(({ year, changes, analyses }) => [year, { year, changes: [...changes], analyses: [...analyses] }]),
  );
  for (const raw of list(input.shards, 'particiones editoriales')) {
    const row = object(raw, 'partición editorial');
    const year = row.year;
    if (typeof year !== 'number' || !Number.isInteger(year)) throw new Error('Año editorial inválido.');
    const shard = byYear.get(year) ?? { year, changes: [], analyses: [] };
    shard.changes.push(...list(row.changes, 'fichas editoriales'));
    shard.analyses.push(...list(row.analyses, 'análisis editoriales'));
    byYear.set(year, shard);
  }
  const shards = [...byYear.values()].sort((a, b) => a.year - b.year).map((shard) => ({ schemaVersion: 2, dataVersion: version, ...shard }));
  const manifest = parseDatasetManifest({
    ...previous.manifest, dataVersion: version, previousDataVersion: previous.manifest.dataVersion, reviewedOn,
    coverage: 'expanding', changeYears: shards.map(({ year }) => year),
  });
  const merge = (initial: { id: string }[], additions: unknown[]) => {
    const items = new Map<string, unknown>(initial.map((row) => [row.id, row]));
    for (const row of additions) {
      const id = text(object(row, 'registro editorial').id, 'id editorial');
      if (items.has(id) && !isDeepStrictEqual(items.get(id), row)) {
        throw new Error('El registro requiere una corrección editorial, no una alta: ' + id + '.');
      }
      items.set(id, row);
    }
    return [...items.values()];
  };
  const update = {
    id: updateId, dataVersion: version, previousDataVersion: previous.manifest.dataVersion, recordedOn: reviewedOn,
    summary: text(input.summary, 'resumen de actualización'),
    verification: { status: 'verified', reviewedOn, evidenceIds: list(input.updateEvidenceIds, 'evidencias del corte') },
    changeIds: shards.flatMap(({ changes }) => changes).map((change) => text(object(change, 'ficha').id, 'id de ficha'))
      .filter((id) => !previous.shards.some(({ changes }) => changes.some((change) => change.id === id))),
  };
  const historyHeader = { schemaVersion: 2, dataVersion: version, updates: [update], corrections: [] };
  const tables = Object.fromEntries([...Object.entries(unchanged), ...keys.map((key) =>
    [key, merge(unchanged[key], key in patch ? list(patch[key], key) : [])])]);
  const preliminary = boeCoverage(report, updateId, reviewedOn, []);
  const acquiredIds = new Set(preliminary.evidence.map(({ id }) => id));
  if (previous.tables.evidence.some(({ id }) => (id.startsWith('boe-adquisicion-') || id.startsWith('boe-calendario-')) && !acquiredIds.has(id))) {
    throw new Error('Faltan puntos de control que acreditaban la cobertura del corte anterior.');
  }
  const checked = parseDataset(manifest, {
    ...tables, evidence: merge(previous.tables.evidence, [
      ...(patch.evidence ? list(patch.evidence, 'evidencias editoriales') : []),
      ...preliminary.evidence.filter(({ id }) => !previous.tables.evidence.some((prior) => prior.id === id)),
    ]),
  }, shards, { ...historyHeader, coverage: [] });
  const laws = new Map(checked.tables.laws.map((row) => [row.id, row]));
  const included = checked.shards.flatMap(({ changes }) => changes.flatMap((change) => {
    const law = laws.get(change.lawId);
    if (!law || !law.officialRef.startsWith('BOE-A-')) return [];
    const published = changeDates(change, law).publication;
    return published.state === 'known' ? [{ id: change.id, publishedOn: published.date, categoryId: change.categoryId }] : [];
  }));
  const acquired = boeCoverage(report, updateId, reviewedOn, included, checked.tables.categories.map(({ id }) => id));
  const oldEditorialCoverage = previous.history.coverage.filter(({ id }) =>
    !id.startsWith('rastreo-boe-') && !id.startsWith('resumen-rastreo-boe-'));
  const editorialCoverage = list(input.coverage ?? [], 'cobertura editorial').map((item) => object(item, 'indicador editorial'));
  const coverage = merge(oldEditorialCoverage, editorialCoverage).map((item) => ({ ...object(item, 'indicador editorial'), updateId }));
  const proposed = parseDataset(manifest, checked.tables,
    shards, { ...historyHeader, coverage: [...acquired.coverage, ...coverage] });
  verifyTransition(proposed, previous);
  return proposed;
}

export async function readEditorial(path: string): Promise<unknown> {
  return JSON.parse(await readFile(path, 'utf8'));
}

export async function writeReleaseDraft(directory: string, proposed: Dataset) {
  const version = proposed.manifest.dataVersion;
  const root = join(directory, version);
  const archive = join(root, 'releases', version);
  for (const shard of proposed.shards) {
    const path = shardPath(version, shard.year);
    await writeJson(join(archive, 'changes'), path.split('/').at(-1) ?? '', shard, 2);
  }
  await writeJson(archive, tablesPath(version).split('/').at(-1) ?? '', proposed.tables, 2);
  await writeJson(archive, historyPath(version).split('/').at(-1) ?? '', proposed.history, 2);
  await writeJson(archive, archiveManifestPath(version).split('/').at(-1) ?? '', proposed.manifest, 2);
  await writeJson(root, 'manifest.json', proposed.manifest, 2);
  return root;
}
