import { parseManifest } from '../../shared/validation/catalog.ts';
import { parseDatasetManifest, type ReadJson } from '../../shared/validation/dataset.ts';
import { archiveManifestPath, compareVersions, historyPath, historySchema } from '../../shared/model/dataset.ts';
import { object } from '../../shared/validation/fields.ts';
import type { Catalog } from '../../shared/model/catalog.ts';

type VersionHistory = NonNullable<Catalog['history']>;
export type HistoryEntry = VersionHistory & { version: string };

export class InvalidArchiveFile extends Error {
  readonly path: string;

  constructor(path: string, cause: unknown) {
    super('Documento del historial archivado inválido.', { cause });
    this.path = path;
  }
}

function checkedArchiveFile<T>(path: string, validate: () => T): T {
  try { return validate(); }
  catch (error) { throw new InvalidArchiveFile(path, error); }
}

export async function readEditorialHistory(catalog: Catalog, read: ReadJson, since?: string) {
  const { manifest, history } = catalog;
  if (manifest.schemaVersion !== 2 || !history) return [];
  const editions: HistoryEntry[] = [{ version: manifest.dataVersion, ...history }];
  let version = manifest.previousDataVersion;
  let newer = manifest.dataVersion;
  while (version) {
    if (since && version.slice(0, 10) < since) break;
    if (compareVersions(version, newer) >= 0) throw new Error('Secuencia de cortes inválida.');
    const manifestFile = archiveManifestPath(version);
    const raw = await read(manifestFile);
    const metadata = checkedArchiveFile(manifestFile, () => {
      if (object(raw, 'manifiesto archivado').schemaVersion === 1) {
        if (parseManifest(raw).dataVersion !== version) throw new Error('Manifiesto histórico incoherente.');
        return;
      }
      const parsed = parseDatasetManifest(raw);
      if (parsed.dataVersion !== version) throw new Error('Manifiesto histórico incoherente.');
      if (parsed.previousDataVersion && compareVersions(parsed.previousDataVersion, version) >= 0) {
        throw new Error('Secuencia de cortes inválida.');
      }
      return parsed;
    });
    if (!metadata) break;
    const entryFile = historyPath(version);
    const historyRaw = await read(entryFile);
    const entry = checkedArchiveFile(entryFile, () => {
      const parsed = historySchema(historyRaw, 'historial archivado');
      if (parsed.dataVersion !== version || parsed.updates.length !== 1 || parsed.updates[0]?.dataVersion !== version ||
          parsed.updates[0]?.previousDataVersion !== metadata.previousDataVersion ||
          parsed.updates[0]?.verification.status !== 'verified' || parsed.corrections.some((row) =>
            row.verification.status !== 'verified' || row.updateId !== parsed.updates[0]?.id)) {
        throw new Error('Historial archivado incoherente.');
      }
      return parsed;
    });
    editions.push({ version, updates: entry.updates, corrections: entry.corrections });
    newer = version;
    version = metadata.previousDataVersion;
  }
  return editions;
}
