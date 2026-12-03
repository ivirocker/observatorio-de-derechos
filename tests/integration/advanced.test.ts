import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import { validatePublicData } from '../../automation/validation/public-data.ts';
import { projectDataset } from '../../shared/data/read-catalog.ts';
import { parseRadar } from '../../shared/model/radar.ts';
import { readEditorialHistory } from '../../src/data/editorial-history';
import { explainFor } from '../../src/data/assistant';
import { filterChanges, filtersFrom, searchIndex } from '../../src/data/views';

const dataRoot = new URL('../../public/data/', import.meta.url);
const read = async (path: string) => JSON.parse(await readFile(new URL(path, dataRoot), 'utf8')) as unknown;
const catalog = projectDataset(await validatePublicData(dataRoot));

describe('funciones avanzadas con datos oficiales versionados', () => {
  it('usa referencia y grupo verificables para el filtro por partido sin extenderlo a otras fichas', () => {
    const matches = filterChanges(catalog.release.changes, filtersFrom(new URLSearchParams({
      party: 'Partido Nacionalista Vasco (EAJ-PNV)', from: '2020-12-17', to: '2020-12-17',
    })), searchIndex(catalog.release.changes, catalog.release.evidence));
    expect(matches.map(({ id }) => id)).toEqual(['esterilizacion-no-consentida-2020']);
    const vote = matches[0]?.votes.find((record) => record.id === 'congreso-xiv-s50-v16');
    expect(vote?.groups?.[0]).toMatchObject({ for: 5, against: 0, abstentions: 0, references: ['congreso-xiv-s50-v16-desglose'] });
    expect(vote?.for).toBe(348);
  });

  it('distingue propuestas de normas publicadas y conserva la corrección y sus precedentes', async () => {
    const radar = parseRadar(await read('radar.json'));
    expect(radar.proposals.find(({ dossier }) => dossier === '121/000106')?.phase).toContain('enmiendas');
    const history = await readEditorialHistory(catalog, read);
    expect(history[0]?.corrections[0]).toMatchObject({ operation: 'amend', previousChangeId: 'esterilizacion-no-consentida-2020' });
    expect(history.some(({ version }) => version === '2026-12-02.3')).toBe(true);
    await expect(readEditorialHistory(catalog, async () => ({}))).rejects.toThrow();
  });

  it('conserva efectos distintos de la misma norma y deja pendiente la valoración no acreditada', () => {
    const homes = catalog.release.changes.find(({ id }) => id === 'gastos-agencia-arrendador-2023')!;
    const rights = catalog.release.changes.find(({ id }) => id === 'reforma-articulo-49-2024')!;
    expect(explainFor(homes, 'arrendatarios-arrendador-persona-fisica', catalog.release.evidence)).toMatchObject({ label: 'Ganancia' });
    expect(explainFor(homes, 'arrendadores-persona-fisica', catalog.release.evidence)).toMatchObject({ label: 'Pérdida' });
    expect(explainFor(rights, 'personas-con-discapacidad', catalog.release.evidence)).toMatchObject({ status: 'pending' });
  });
});
