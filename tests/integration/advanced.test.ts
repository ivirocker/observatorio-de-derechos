import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import { validatePublicData } from '../../automation/validation/public-data.ts';
import { projectDataset } from '../../shared/data/read-catalog.ts';
import { parseRadar } from '../../shared/model/radar.ts';
import { readEditorialHistory } from '../../src/data/editorial-history';
import { explainFor } from '../../src/data/assistant';
import { filterChanges, filtersFrom, legalMilestones, searchIndex, uniqueVotes } from '../../src/data/views';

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
    expect(vote?.groups?.[0]).toMatchObject({ for: 5, against: 0, abstentions: 0, references: ['congreso-xiv-s50-v16-desglose'],
      affiliationReferences: expect.arrayContaining(['congreso-xiv-grupo-vasco-eaj-pnv']) });
    expect(vote?.for).toBe(348);
  });

  it('distingue propuestas de normas publicadas y conserva la corrección y sus precedentes', async () => {
    const radar = parseRadar(await read('radar.json'));
    expect(radar.proposals.find(({ dossier }) => dossier === '121/000106')).toMatchObject({
      phaseOn: '2026-09-30', phase: expect.stringContaining('Enmienda de devolución rechazada'),
      dissolution: { date: '2026-10-06', decreeUrl: expect.stringContaining('BOE-A-2026-20742'), ruleUrl: expect.stringContaining('#a207') },
    });
    const history = await readEditorialHistory(catalog, read);
    expect(history.find(({ version }) => version === '2026-12-03.1')?.corrections[0])
      .toMatchObject({ operation: 'amend', previousChangeId: 'esterilizacion-no-consentida-2020' });
    expect(history.find(({ version }) => version === '2026-12-03.2')?.corrections.map(({ previousChangeId }) => previousChangeId)).toEqual([
      'revalorizacion-pensiones-ipc-2021', 'supresion-voto-rogado-2022', 'cierre-visado-inversion-2025', 'reforma-articulo-49-2024',
    ]);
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

  it('audita la trazabilidad de todos los hitos y los actos atribuidos de la muestra', () => {
    const sources = new Set(catalog.release.evidence.map(({ id }) => id));
    for (const change of catalog.release.changes) {
      expect(change.verification).toBe('verificado-documentalmente');
      const officialStatements = [change.before, change.after, ...legalMilestones(change), ...(change.documentedActions ?? [])];
      for (const { references } of officialStatements) {
        expect(references.length).toBeGreaterThan(0);
        expect(references.every((id) => sources.has(id) && change.references.includes(id))).toBe(true);
      }
    }
  });

  it('proyecta el objeto concreto de cada recuento y conserva las atribuciones con su evidencia', () => {
    const votes = new Map(uniqueVotes(catalog.release.changes).map(({ vote }) => [vote.id, vote]));
    expect(votes.get('senado-xiv-pensiones-exp-621-000038')).toMatchObject({ stage: 'partial', for: 151 });
    expect(votes.get('senado-xiv-voto-exterior-exp-624-000013')).toMatchObject({ stage: 'partial', for: 263 });
    expect(votes.get('congreso-xiv-voto-exterior-sesion-186-068')).toMatchObject({ stage: 'final', for: 339 });
    expect(votes.get('congreso-xv-eficiencia-justicia-exp-121-000016')).toMatchObject({ stage: 'veto-override', for: 177 });
    expect(votes.get('voto-congreso-2024-01-18-articulo-49')).toMatchObject({ abstentions: 0 });
    expect(votes.get('voto-senado-2024-01-25-articulo-49')).toMatchObject({ abstentions: null });
    expect(votes.get('congreso-xv-donacion-enmienda-senado')).toMatchObject({
      stage: 'partial', for: 136, against: 177, abstentions: 33,
    });
    expect(votes.get('congreso-xv-s148-v006-dependencia')).toMatchObject({
      stage: 'ratification', for: 346, against: 0, abstentions: 0,
    });
    const reform = catalog.release.changes.find(({ id }) => id === 'reforma-articulo-49-2024');
    expect(reform).toMatchObject({ responsibleInstitution: 'Cortes Generales', documentedActions: [{ role: 'initiative',
      actor: 'Grupo Parlamentario Popular y Grupo Parlamentario Socialista', references: ['congreso-articulo-49-2024-iniciativa'] }] });
  });

  it('preserva vigencia parcial con un hito propio y separa una derogación expresa del impacto histórico', () => {
    const records = new Map(catalog.release.changes.map((change) => [change.id, change]));
    expect(records.get('causalidad-contrato-temporal-2021')).toMatchObject({ legalStatus: 'partly-in-force', effectiveOn: '2022-03-30' });
    expect(records.get('creacion-ingreso-minimo-vital-2020')).toMatchObject({ legalStatus: 'repealed', repealedOn: '2022-01-01' });
  });
});
