import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import { analysisDraftInput, analysisDraftRequest, reviewAssistedProposal } from '../../automation/ai/analysis-draft.ts';
import { validatePublicData, verifyTransition } from '../../automation/validation/public-data.ts';
import { assessChange } from '../../shared/analysis/assessment.ts';
import { projectDataset } from '../../shared/data/read-catalog.ts';
import { archiveManifestPath } from '../../shared/model/dataset.ts';
import type { Dataset, StructuredComparison } from '../../shared/model/dataset.ts';
import { parseDataset, parseDatasetManifest, readDataset } from '../../shared/validation/dataset.ts';
import { explainFor } from '../../src/data/assistant';

const release = await validatePublicData();
function record(id: string, data = release) {
  const shard = data.shards.find(({ changes }) => changes.some((change) => change.id === id));
  const change = shard?.changes.find((entry) => entry.id === id);
  const analysis = shard?.analyses.find(({ changeId }) => changeId === id);
  if (!change || !analysis) throw new Error('Falta el caso ' + id);
  return { change, analysis };
}

function first<T>(value: T[] | undefined): T {
  const item = value?.[0];
  if (!item) throw new Error('Falta el registro esperado.');
  return item;
}

function validate(data: Dataset) {
  return parseDataset(data.manifest, data.tables, data.shards, data.history);
}

describe('comparaciones con datos del BOE y otros diarios oficiales', () => {
  it('compara la cuantía nominal en céntimos sobre la misma base', () => {
    const { change, analysis } = record('salario-minimo-2026');
    const result = assessChange(change, analysis);
    expect(result).toMatchObject({
      classification: 'Ganancia',
      effects: [{ method: 'deterministic', direction: 'expansion',
        comparison: { dimension: 'amount', before: { value: { amount: 118400 } }, after: { value: { amount: 122100 } } },
        justification: expect.stringContaining('37 euros'),
        evidenceIds: expect.arrayContaining(['boe-smi-2025-importe', 'boe-smi-2026-original']),
      }],
    });
  });

  it('mantiene duraciones y régimen transitorio por colectivo', () => {
    const { change, analysis } = record('nacimiento-y-cuidado-veinte-semanas-2026');
    const result = assessChange(change, analysis);
    expect(result.byCollective.map(({ classification }) => classification)).toEqual(['Ganancia', 'Ganancia']);
    expect(result.effects.map(({ comparison }) => [comparison?.before?.value, comparison?.after?.value])).toEqual([
      [expect.objectContaining({ amount: 19, unit: 'week' }), expect.objectContaining({ amount: 20, unit: 'week' })],
      [expect.objectContaining({ amount: 32, unit: 'week' }), expect.objectContaining({ amount: 34, unit: 'week' })],
    ]);
    expect(result.effects[0]?.justification).toContain('1 de marzo de 2027');
  });

  it('clasifica en direcciones distintas la misma regla de alquiler según a quién afecta', () => {
    const { change, analysis } = record('gastos-agencia-arrendador-2023');
    const result = assessChange(change, analysis);
    expect(result.classification).toBe('Mixto');
    expect(result.interpretation).toBe('delimited');
    expect(result.byCollective).toMatchObject([
      { collectiveId: 'arrendatarios-arrendador-persona-fisica', classification: 'Ganancia',
        evidenceIds: expect.arrayContaining(['boe-vivienda-2023-original']) },
      { collectiveId: 'arrendadores-persona-fisica', classification: 'Pérdida',
        evidenceIds: expect.arrayContaining(['boe-vivienda-2019-antecedente']) },
    ]);
    const visa = record('cierre-visado-inversion-2025');
    expect(assessChange(visa.change, visa.analysis)).toMatchObject({ classification: 'Pérdida',
      effects: [{ justification: expect.stringContaining('solicitudes anteriores') }] });
  });

  it('mantiene abierta la evaluación total cuando solo hay una mejora parcial demostrada', () => {
    const { change, analysis } = record('edad-acceso-rgi-euskadi-2022');
    const result = assessChange(change, analysis);
    expect(result).toMatchObject({ classification: 'Pendiente de evaluación', interpretation: 'partial' });
    expect(result.effects).toMatchObject([
      { direction: 'expansion', comparison: { dimension: 'access-requirements' } },
      { status: 'pending', direction: null, comparison: { dimension: 'coverage', before: null, after: null } },
    ]);
    const unchanged = record('reforma-articulo-49-2024');
    expect(assessChange(unchanged.change, unchanged.analysis)).toMatchObject({
      classification: 'Pendiente de evaluación', interpretation: 'pending', evidenceIds: expect.arrayContaining(['boe-reforma']),
    });
  });

  it('separa la iniciativa, la aprobación, los votos y el acto posterior de ejecución', () => {
    const votes = projectDataset(release).release.changes.find(({ id }) => id === 'supresion-voto-rogado-2022');
    expect(votes).toMatchObject({
      approvedOn: '2022-09-21', effectiveOn: '2022-10-04', responsibleInstitution: 'Cortes Generales',
      documentedActions: [
        { role: 'initiative', eventOn: '2021-02-04', actor: expect.stringContaining('Grupo Parlamentario Socialista'),
          references: ['congreso-voto-exterior-2021-autoria'] },
        { role: 'implementation', eventOn: '2023-03-30', actor: 'Junta Electoral Central',
          references: ['boe-voto-exterior-jec-2023-instruccion'] },
      ],
      votes: [{ date: '2022-06-09', for: 339 }, { date: '2022-09-21', for: 263 }],
    });
    const salary = projectDataset(release).release.changes.find(({ id }) => id === 'salario-minimo-2026');
    expect(salary?.documentedActions).toEqual([]);
  });
});

describe('límites de la evaluación y validación editorial', () => {
  function amountFixture() {
    const { change, analysis } = structuredClone(record('salario-minimo-2026'));
    return { change, analysis, comparison: first(analysis.comparisons) };
  }

  it.each([
    ['plazo para ejercer un derecho que se acorta', 'higher-benefits', 0, 'Pérdida'],
    ['plazo de espera más corto', 'lower-benefits', 0, 'Ganancia'],
    ['plazo idéntico', 'higher-benefits', 2, 'Pendiente de evaluación'],
  ] as const)('evalúa %s y conserva el cero como valor', (_label, rule, after, expected) => {
    const { change, analysis, comparison } = amountFixture();
    const source = (amount: number, evidenceIds: string[]): StructuredComparison['before'] => ({
      value: { kind: 'quantity', unit: 'day', basis: 'días naturales de un mismo trámite', amount }, evidenceIds,
    });
    comparison.dimension = 'deadline';
    comparison.rule = rule;
    comparison.before = source(2, ['boe-smi-2025-importe']);
    comparison.after = source(after, ['boe-smi-2026-original']);
    expect(assessChange(change, analysis).classification).toBe(expected);
  });

  it('se abstiene ante unidades o bases incompatibles y colectivos sin comparación', () => {
    const { change, analysis, comparison } = amountFixture();
    if (comparison.after?.value.kind !== 'quantity') throw new Error('Falta el valor.');
    const initial = { ...comparison.after.value };
    comparison.after.value.basis = 'cuantía anual';
    expect(assessChange(change, analysis)).toMatchObject({ interpretation: 'pending',
      effects: [{ status: 'pending', documentaryStatus: 'verified', direction: null }] });
    comparison.after.value = { ...initial, unit: 'day' };
    expect(assessChange(change, analysis).classification).toBe('Pendiente de evaluación');
    comparison.after.value = initial;
    change.collectiveIds.push('colectivo-sin-comparacion');
    expect(assessChange(change, analysis)).toMatchObject({ classification: 'Pendiente de evaluación', byCollective: [
      { classification: 'Ganancia' }, { classification: 'Pendiente de evaluación', evidenceIds: expect.any(Array) },
    ] });
  });

  it('acota un resultado mixto si también queda un efecto ambiguo', () => {
    const { change, analysis } = structuredClone(record('gastos-agencia-arrendador-2023'));
    const row = first(analysis.comparisons);
    analysis.comparisons?.push({ ...row, id: 'efecto-sin-resolver', scope: 'Alcance adicional', before: null, after: null,
      verification: { status: 'ambiguous', reviewedOn: '2026-12-03', evidenceIds: [], reason: 'Evidencias incompatibles.' } });
    expect(assessChange(change, analysis)).toMatchObject({ classification: 'Mixto', interpretation: 'partial',
      byCollective: [{ classification: 'Pendiente de evaluación', interpretation: 'partial' },
        { classification: 'Pérdida', interpretation: 'delimited' }] });
  });

  it('no devuelve la clasificación del asistente si le falta una pieza del respaldo', () => {
    const { changes, evidence } = projectDataset(release).release;
    const change = changes.find(({ id }) => id === 'gastos-agencia-arrendador-2023')!;
    const sources = evidence.filter(({ id }) => id !== 'boe-vivienda-2023-original');
    expect(explainFor(change, 'arrendatarios-arrendador-persona-fisica', sources)).toMatchObject({ status: 'pending' });
  });

  it('rechaza un levantamiento del veto en una cámara distinta del Congreso', () => {
    const data = structuredClone(release);
    const vote = data.tables.votes.find(({ id }) => id === 'senado-xiv-pensiones-exp-621-000038')!;
    vote.stage = 'veto-override';
    expect(() => validate(data)).toThrow('votación sobre el veto del Senado corresponde al Congreso');
  });

  it('bloquea conflictos de ámbito, un texto de otro lado y una dirección editorial no acreditada', () => {
    const data = structuredClone(release);
    const { analysis } = record('salario-minimo-2026', data);
    const row = first(analysis.comparisons);
    analysis.comparisons?.push({ ...row, id: 'mismo-ambito-duplicado' });
    expect(() => validate(data)).toThrow('duplicado');
    analysis.comparisons?.pop();
    row.before = row.after;
    expect(() => validate(data)).toThrow('lado correspondiente');
    row.verification = { status: 'ambiguous', reviewedOn: '2026-12-02', reason: 'Evidencias incompatibles.', evidenceIds: [] };
    expect(() => validate(data)).toThrow('comparación sin verificar');
  });

  it('exige evidencia propia del acto y deja rastro de cambios al análisis sin modificar la ficha', async () => {
    const read = async (path: string): Promise<unknown> => JSON.parse(await readFile(new URL('../../public/data/' + path, import.meta.url), 'utf8'));
    const data = await readDataset(parseDatasetManifest(await read(archiveManifestPath('2026-12-02.3'))), read);
    const action = record('supresion-voto-rogado-2022', data).change.actions?.find(({ role }) => role === 'implementation');
    if (!action) throw new Error('Falta la ejecución documentada.');
    action.statement.evidenceIds = ['senado-voto-exterior-2022-acta'];
    expect(() => validate(data)).toThrow('documento oficial que acredite el acto');

    const previous = await readDataset(parseDatasetManifest(await read(archiveManifestPath('2026-12-02.2'))), read);
    const updated = first(data.history.updates);
    updated.changeIds = updated.changeIds.filter((id) => id !== 'salario-minimo-2026');
    expect(() => verifyTransition(data, previous)).toThrow('Cambio sin constancia en la actualización: salario-minimo-2026');
  });

  it('limita el material asistido y admite solo borradores para revisión editorial', () => {
    const { change, analysis } = record('salario-minimo-2026');
    const assessment = assessChange(change, analysis);
    const input = analysisDraftInput(release.tables, change, assessment);
    expect(analysisDraftRequest(input).input.evidence.map(({ id }) => id).sort()).toEqual(['boe-smi-2025-importe', 'boe-smi-2026-original']);
    const proposal = { changeId: change.id, model: 'modelo de prueba', suggestions: [{
      dimension: 'amount', collectiveIds: change.collectiveIds, articleId: first(change.affected).articleId,
      scope: 'Jornada legal', before: null, after: { text: '1.221 euros mensuales', evidenceIds: ['boe-smi-2026-original'] },
      reviewQuestion: 'Comprobar el cómputo mensual y las pagas.',
    }] };
    expect(reviewAssistedProposal(input, proposal)).toMatchObject({ status: 'pending-editorial-review' });
    expect(() => reviewAssistedProposal(input, { ...proposal, classification: 'Ganancia' })).toThrow('campo fuera del esquema');
    first(proposal.suggestions).after.evidenceIds = ['boe-reforma'];
    expect(() => reviewAssistedProposal(input, proposal)).toThrow('evidencia ajena');
    first(proposal.suggestions).collectiveIds = ['colectivo-ajeno'];
    expect(() => reviewAssistedProposal(input, proposal)).toThrow('ámbito que no consta');
    expect(assessChange(change, analysis)).toEqual(assessment);
  });
});
