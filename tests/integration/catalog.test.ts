import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import { releasePath } from '../../shared/model/catalog.ts';
import { parseManifest, parseRelease } from '../../shared/validation/catalog.ts';

async function readJson(path: string): Promise<unknown> {
  return JSON.parse(await readFile(new URL('../../public/data/' + path, import.meta.url), 'utf8'));
}

async function currentCatalog() {
  const manifest = parseManifest(await readJson('releases/2026-12-01.1/manifest.json'));
  return { manifest, release: parseRelease(await readJson(releasePath(manifest)), manifest) };
}

describe('corte publicado', () => {
  it('carga el manifiesto y valida las evidencias del registro oficial', async () => {
    const { manifest, release } = await currentCatalog();
    expect(release.dataVersion).toBe(manifest.dataVersion);
    expect(release.changes).toEqual(expect.arrayContaining([
      expect.objectContaining({ legalReference: 'BOE-A-2024-3099', approvedOn: '2024-01-25', effectiveOn: '2024-02-17' }),
    ]));
    expect(release.evidence.every(({ url }) => url.startsWith('https://'))).toBe(true);
  });

  it('rechaza cortes incoherentes, referencias huérfanas y URLs ajenas a las fuentes admitidas', async () => {
    const { manifest, release } = await currentCatalog();
    expect(() => parseRelease({ ...release, dataVersion: 'incompatible' }, manifest)).toThrow('versiones distintas');
    expect(() => parseRelease({ ...release, evidence: [] }, manifest)).toThrow('Referencia sin evidencia');
    expect(() => parseRelease({
      ...release,
      evidence: release.evidence.map((entry) => ({ ...entry, url: 'https://example.com/falsa-evidencia' })),
    }, manifest)).toThrow('fuente oficial');
  });

  it('rechaza ventanas inválidas y recuentos que exceden el total oficial', async () => {
    const { manifest, release } = await currentCatalog();
    expect(() => parseManifest({ ...manifest, reviewedOn: '2026-02-30' })).toThrow('fecha ISO válida');
    expect(() => parseRelease({
      ...release,
      changes: release.changes.map((entry) => ({ ...entry, votes: entry.votes.map((vote) => ({ ...vote, for: vote.total + 1 })) })),
    }, manifest)).toThrow('excede el total');
  });
});
