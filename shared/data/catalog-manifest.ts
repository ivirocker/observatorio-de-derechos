import { historyPath, shardPath, tablesPath, type DatasetManifest } from '../model/dataset.ts';
import { parseDatasetManifest } from '../validation/dataset.ts';
import { object } from '../validation/fields.ts';

export function catalogParts({ dataVersion, changeYears }: DatasetManifest): string[] {
  return [tablesPath(dataVersion), historyPath(dataVersion), ...changeYears.map((year) => shardPath(dataVersion, year))];
}

export function catalogTransport(raw: unknown) {
  const { contentSha256, ...manifest } = object(raw, 'manifiesto');
  if (contentSha256 === undefined) return { manifest, hashes: undefined };
  const hashes = object(contentSha256, 'huellas del catálogo');
  const paths = catalogParts(parseDatasetManifest(manifest));
  if (Object.keys(hashes).length !== paths.length || paths.some((path) => typeof hashes[path] !== 'string' || !/^[a-f0-9]{64}$/.test(hashes[path]))) {
    throw new Error('Las huellas no cubren todos los fragmentos del catálogo.');
  }
  return { manifest, hashes: hashes as Record<string, string> };
}
