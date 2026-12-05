import { parseManifest } from '../../shared/validation/catalog.ts';
import { parseDatasetManifest, type ReadJson } from '../../shared/validation/dataset.ts';
import { archiveManifestPath, compareVersions, historyPath, historySchema } from '../../shared/model/dataset.ts';
import { object } from '../../shared/validation/fields.ts';
import type { Catalog } from '../../shared/model/catalog.ts';

type VersionHistory = NonNullable<Catalog['history']>;
export type HistoryEntry = VersionHistory & { version: string };

export async function readEditorialHistory(catalog: Catalog, read: ReadJson, since?: string) {
  const { manifest, history } = catalog;
  if (manifest.schemaVersion !== 2 || !history) return [];
  const editions: HistoryEntry[] = [{ version: manifest.dataVersion, ...history }];
  let version = manifest.previousDataVersion;
  let newer = manifest.dataVersion;
  while (version) {
    if (since && version.slice(0, 10) < since) break;
    if (compareVersions(version, newer) >= 0) throw new Error('Secuencia de cortes inválida.');
    const raw = await read(archiveManifestPath(version));
    if (object(raw, 'manifiesto archivado').schemaVersion === 1) {
      if (parseManifest(raw).dataVersion !== version) throw new Error('Manifiesto histórico incoherente.');
      break;
    }
    const metadata = parseDatasetManifest(raw);
    if (metadata.dataVersion !== version) throw new Error('Manifiesto histórico incoherente.');
    const entry = historySchema(await read(historyPath(version)), 'historial archivado');
    if (entry.dataVersion !== version || entry.updates.length !== 1 || entry.updates[0]?.dataVersion !== version ||
        entry.updates[0]?.previousDataVersion !== metadata.previousDataVersion ||
        entry.updates[0]?.verification.status !== 'verified' || entry.corrections.some((row) =>
          row.verification.status !== 'verified' || row.updateId !== entry.updates[0]?.id)) {
      throw new Error('Historial archivado incoherente.');
    }
    editions.push({ version, updates: entry.updates, corrections: entry.corrections });
    newer = version;
    version = metadata.previousDataVersion;
  }
  return editions;
}
