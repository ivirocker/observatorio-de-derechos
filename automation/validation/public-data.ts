import { catalogTransport } from '../../shared/data/catalog-manifest.ts';
import { readdir, readFile } from 'node:fs/promises';
import { isDeepStrictEqual } from 'node:util';
import { releasePath } from '../../shared/model/catalog.ts';
import { archiveManifestPath, compareVersions, dataVersion, historyPath, shardPath, tablesPath } from '../../shared/model/dataset.ts';
import type { Dataset } from '../../shared/model/dataset.ts';
import { parseParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';
import { validateCongressIdentities } from '../../shared/data/congress-identity.ts';
import { congressRegisterPath, congressYearPath, readCongressRegister, type CongressRegisterVote } from '../../shared/data/congress-register.ts';
import { parseManifest, parseRelease } from '../../shared/validation/catalog.ts';
import { indexById, parseDatasetManifest, readDataset } from '../../shared/validation/dataset.ts';
import { object } from '../../shared/validation/fields.ts';
import { firstWeeklyDay, nextDay, parseWeeklyBatch, parseWeeklyIndex, parseWeeklyStatus,
  weeklyIndexPath, weeklyPath, weeklyRecheckPath, weeklyStatusPath } from '../../shared/model/weekly.ts';
import { parseRadar, radarPath } from '../../shared/model/radar.ts';
import { boeReviewCoveragePath, parliamentaryCoveragePath, parliamentaryIndexPath, parliamentaryPath,
  parseBoeReviewCoverage, parseParliamentaryCoverage, readParliamentaryCut } from '../../shared/data/parliamentary.ts';

const projectData = new URL('../../public/data/', import.meta.url);

type IdentityRow = { id: string };
function stableIds<T extends IdentityRow>(current: T[], previous: T[], identity: (item: T) => string) {
  const byId = new Map(previous.map((entry) => [entry.id, identity(entry)]));
  const byIdentity = new Map(previous.map((entry) => [identity(entry), entry.id]));
  for (const entry of current) {
    const oldIdentity = byId.get(entry.id);
    const oldId = byIdentity.get(identity(entry));
    if ((oldIdentity && oldIdentity !== identity(entry)) || (oldId && oldId !== entry.id)) {
      throw new Error('Identidad estable modificada sin continuidad: ' + entry.id + '.');
    }
  }
}

const identity = (...parts: string[]) => JSON.stringify(parts.map((part) => part.trim().normalize('NFKC').toLowerCase()));

function verifyStableTables(current: Dataset, previous: Dataset) {
  const next = current.tables;
  const old = previous.tables;
  stableIds(next.laws, old.laws, ({ jurisdiction, officialRef }) => identity(jurisdiction, officialRef));
  stableIds(next.articles, old.articles, ({ lawId, locator }) => identity(lawId, locator));
  stableIds(next.versions, old.versions, ({ articleId, sourceLawId, scopeKey, published }) =>
    identity(articleId, sourceLawId, scopeKey, published.state === 'known' ? published.date : ''));
  stableIds(next.votes, old.votes, ({ chamber, legislature, sessionKey, itemKey }) =>
    identity(chamber, legislature, sessionKey, itemKey));
  stableIds(next.evidence, old.evidence, ({ institution, documentRef, kind, locator }) =>
    identity(institution, documentRef, kind, locator));
  stableIds(next.parties, old.parties, ({ registerKey }) => registerKey);
  stableIds(next.groups, old.groups, ({ chamber, legislature, groupKey }) => identity(chamber, legislature, groupKey));
}

export function verifyTransition(current: Dataset, previous: Dataset | { dataVersion: string; reviewedOn: string; changeIds: string[] } | null) {
  if (current.manifest.previousDataVersion !== (previous && ('manifest' in previous ? previous.manifest.dataVersion : previous.dataVersion))) {
    throw new Error('El predecesor no coincide con la versión declarada.');
  }
  if (!previous) return;
  const newChanges = indexById(current.shards.flatMap(({ changes }) => changes), 'cambios');
  const oldChanges = 'manifest' in previous ? previous.shards.flatMap(({ changes }) => changes) : null;
  const priorIds = new Set(oldChanges ? oldChanges.map(({ id }) => id) : ('changeIds' in previous ? previous.changeIds : []));
  const priorDate = 'manifest' in previous ? previous.manifest.reviewedOn : previous.reviewedOn;
  if (priorDate > current.manifest.reviewedOn) throw new Error('La revisión del corte retrocede.');
  if ('manifest' in previous && oldChanges) {
    verifyStableTables(current, previous);
    const continuing = oldChanges.filter(({ id }) => newChanges.has(id));
    stableIds([...newChanges.values()], continuing, ({ lawId, changeKey }) => identity(lawId, changeKey));
    const corrections = new Set(current.history.corrections.map(({ previousChangeId }) => previousChangeId));
    const replaced = new Map(oldChanges.map(({ id, lawId, changeKey }) => [identity(lawId, changeKey), id]));
    for (const change of newChanges.values()) {
      const oldId = replaced.get(identity(change.lawId, change.changeKey));
      if (oldId && oldId !== change.id && !corrections.has(oldId)) {
        throw new Error('El cambio necesita una corrección para sustituir su identificador: ' + oldId + '.');
      }
    }
  }
  for (const correction of current.history.corrections) {
    if (!priorIds.has(correction.previousChangeId)) throw new Error('Corrección sin cambio en el corte anterior: ' + correction.id + '.');
  }
  const corrected = new Set(current.history.corrections.map(({ previousChangeId }) => previousChangeId));
  for (const id of priorIds) {
    if (!newChanges.has(id) && !corrected.has(id)) throw new Error('Cambio retirado sin corrección: ' + id + '.');
  }
  const noted = new Set(current.history.updates[0]?.changeIds ?? []);
  const previousEntries = new Map(oldChanges?.map((change) => [change.id, change]));
  const previousAnalyses = new Map('manifest' in previous
    ? previous.shards.flatMap(({ analyses }) => analyses.map((item) => [item.changeId, item] as const)) : []);
  const newAnalyses = new Map(current.shards.flatMap(({ analyses }) => analyses.map((item) => [item.changeId, item] as const)));
  for (const [id, change] of newChanges) {
    const changed = oldChanges && (!isDeepStrictEqual(change, previousEntries.get(id)) ||
      !isDeepStrictEqual(newAnalyses.get(id), previousAnalyses.get(id)));
    if ((!priorIds.has(id) || changed) && !noted.has(id)) {
      throw new Error('Cambio sin constancia en la actualización: ' + id + '.');
    }
  }
}

async function listFiles(directory: URL, prefix = ''): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const result: string[] = [];
  for (const entry of entries) {
    const relative = prefix + entry.name;
    if (entry.isFile()) result.push(relative);
    else if (entry.isDirectory()) result.push(...await listFiles(new URL(encodeURIComponent(entry.name) + '/', directory), relative + '/'));
    else throw new Error('Entrada inesperada en los datos públicos: ' + relative + '.');
  }
  return result;
}

export async function validatePublicData(dataRoot: URL = projectData): Promise<Dataset> {
  async function read(path: string): Promise<unknown> {
    return JSON.parse(await readFile(new URL(path, dataRoot), 'utf8'));
  }
  const active = parseDatasetManifest(catalogTransport(await read('manifest.json')).manifest);
  const files = await listFiles(dataRoot);
  const versions = files
    .map((path) => /^releases\/([^/]+)\/manifest\.json$/.exec(path)?.[1])
    .filter((version): version is string => Boolean(version));
  const expected = new Set(['manifest.json']);
  let register: readonly CongressRegisterVote[] = [];
  if (files.includes(congressRegisterPath)) {
    const { index, votes } = await readCongressRegister((path) => readFile(new URL(path, dataRoot), 'utf8'));
    register = votes;
    expected.add(congressRegisterPath);
    for (const { year } of index.years) expected.add(congressYearPath(year));
  }
  let previous: Parameters<typeof verifyTransition>[1] = null;
  const inventory = files.includes(parliamentaryIndexPath)
    ? await readParliamentaryCut((path) => readFile(new URL(path, dataRoot), 'utf8')) : null;
  if (inventory) {
    expected.add(parliamentaryIndexPath);
    const parliamentaryVersions = files.flatMap((path) => {
      const version = /^parliamentary\/(\d{4}-\d{2}-\d{2}\.\d+)\.json$/.exec(path)?.[1];
      return version ? [dataVersion(version, path)] : [];
    }).sort(compareVersions);
    if (parliamentaryVersions.at(-1) !== inventory.dataVersion) {
      throw new Error('El manifiesto parlamentario debe señalar el último corte.');
    }
    let prior: typeof inventory | undefined;
    for (const version of parliamentaryVersions) {
      const path = parliamentaryPath(version);
      const current = version === inventory.dataVersion ? inventory : parseParliamentaryInventory(await read(path));
      if (current.dataVersion !== version || (prior && prior.reviewedOn > current.reviewedOn)) {
        throw new Error('Versión o fecha incoherente en el archivo parlamentario: ' + path);
      }
      if ([...current.initiatives, ...current.votes].some(({ verification }) => verification.status !== 'verified')) {
        throw new Error('El corte público parlamentario requiere registros revisados: ' + path);
      }
      if (prior) {
        const initiativeIdentity = ({ chamber, legislature, dossier }: typeof current.initiatives[number]) => identity(chamber, legislature, dossier);
        const voteIdentity = ({ chamber, legislature, session, heldOn, number }: typeof current.votes[number]) =>
          identity(chamber, legislature, session, heldOn, number ?? '');
        stableIds(current.initiatives, prior.initiatives, initiativeIdentity);
        stableIds(current.votes.filter(({ number }) => number !== null), prior.votes.filter(({ number }) => number !== null), voteIdentity);
        for (const [currentRows, priorRows] of [[current.initiatives, prior.initiatives], [current.votes, prior.votes]] as const) {
          const ids = new Set(currentRows.map(({ id }) => id));
          if (priorRows.some(({ id }) => !ids.has(id))) throw new Error('El corte parlamentario elimina enlaces publicados: ' + path);
        }
      }
      prior = current;
      expected.add(path);
    }
  }
  if (files.includes(boeReviewCoveragePath)) {
    parseBoeReviewCoverage(await read(boeReviewCoveragePath));
    expected.add(boeReviewCoveragePath);
  }
  if (files.includes(parliamentaryCoveragePath)) {
    parseParliamentaryCoverage(await read(parliamentaryCoveragePath));
    expected.add(parliamentaryCoveragePath);
  }
  if (files.includes(radarPath)) {
    parseRadar(await read(radarPath));
    expected.add(radarPath);
  }
  if (files.includes(weeklyIndexPath)) {
    const index = parseWeeklyIndex(await read(weeklyIndexPath), 'índice semanal');
    const status = index.status && parseWeeklyStatus(await read(weeklyStatusPath), index.batches);
    const snapshots = new Map(status ? status.rechecks.map(({ end, snapshotAt }) => [end, snapshotAt]) : []);
    if (status) expected.add(weeklyStatusPath);
    expected.add(weeklyIndexPath);
    let start = firstWeeklyDay;
    for (const end of index.batches) {
      const path = weeklyPath(end);
      if (expected.has(path)) throw new Error('Lote semanal duplicado.');
      parseWeeklyBatch(await read(path), end, start);
      expected.add(path);
      const snapshot = snapshots.get(end);
      if (snapshot) {
        const recheck = weeklyRecheckPath(end);
        if (parseWeeklyBatch(await read(recheck), end, start).capturedAt !== snapshot) throw new Error('Marca temporal de recuperación incoherente.');
        expected.add(recheck);
      }
      start = nextDay(end);
    }
  }

  for (const version of versions) dataVersion(version, 'versión del archivo');
  const chronology = versions.sort(compareVersions);
  if (!chronology.includes(active.dataVersion)) throw new Error('El manifiesto activo no coincide con su copia archivada.');
  for (const version of chronology) {
    const path = archiveManifestPath(version);
    const value = await read(path);
    expected.add(path);
    if (object(value, path).schemaVersion === 1) {
      const manifest = parseManifest(value);
      if (manifest.dataVersion !== version) throw new Error('Archivo v1 fuera del directorio de su corte.');
      const legacyPath = releasePath(manifest);
      const rawRelease = await read(legacyPath);
      const release = parseRelease(rawRelease, manifest);
      if (!isDeepStrictEqual(rawRelease, release) || !isDeepStrictEqual(value, manifest)) {
        throw new Error('El antecedente v1 contiene campos ajenos a su contrato.');
      }
      expected.add(legacyPath);
      if (previous) throw new Error('El formato v1 solo puede aparecer como antecedente inicial.');
      previous = { dataVersion: version, reviewedOn: manifest.reviewedOn, changeIds: release.changes.map(({ id }) => id) };
    } else {
      const manifest = parseDatasetManifest(value);
      if (manifest.dataVersion !== version) throw new Error('Archivo v2 fuera del directorio de su corte.');
      if (version === active.dataVersion && !isDeepStrictEqual(active, manifest)) {
        throw new Error('El manifiesto activo no coincide con su copia archivada.');
      }
      for (const part of [tablesPath(version), historyPath(version), ...manifest.changeYears.map((year) => shardPath(version, year))]) {
        expected.add(part);
      }
      const entry = await readDataset(manifest, read);
      verifyTransition(entry, previous);
      previous = entry;
    }
  }
  const unexpected = files.find((path) => !expected.has(path));
  if (unexpected) throw new Error('Archivo sin declarar en los datos públicos: ' + unexpected + '.');
  if (chronology.at(-1) !== active.dataVersion) throw new Error('El manifiesto activo debe señalar el último corte.');
  if (!previous || !('manifest' in previous)) {
    throw new Error('El manifiesto activo no coincide con su copia archivada.');
  }
  if (inventory) {
    const laws = new Set(previous.tables.laws.map(({ id }) => id));
    const articles = new Set(previous.tables.articles.map(({ id }) => id));
    const changes = new Set(previous.shards.flatMap(({ changes }) => changes.map(({ id }) => id)));
    for (const row of inventory.initiatives) {
      if (row.lawIds.some((id) => !laws.has(id)) || row.articleIds.some((id) => !articles.has(id)) ||
          row.rightsIds.some((id) => !changes.has(id)) || row.effects.some(({ articleIds }) => articleIds.some((id) => !articles.has(id)))) {
        throw new Error('Vínculo del inventario parlamentario sin entidad en el catálogo: ' + row.id);
      }
    }
  }
  validateCongressIdentities(previous, inventory, register);
  return previous;
}
