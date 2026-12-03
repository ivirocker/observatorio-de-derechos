import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { validatePublicData, verifyTransition } from '../../automation/validation/public-data.ts';
import { projectDataset, readCatalog } from '../../shared/data/read-catalog.ts';
import type { Dataset, Verification } from '../../shared/model/dataset.ts';
import { archiveManifestPath, compareVersions } from '../../shared/model/dataset.ts';
import { parseDataset, parseDatasetManifest, readDataset } from '../../shared/validation/dataset.ts';

const read = async (path: string): Promise<unknown> =>
  JSON.parse(await readFile(new URL('../../public/data/' + path, import.meta.url), 'utf8'));
const baseline = await readDataset(parseDatasetManifest(await read(archiveManifestPath('2026-12-01.2'))), read);

function fixture(): Dataset {
  return structuredClone(baseline);
}

function first<T>(items: readonly T[]): T {
  const item = items[0];
  if (!item) throw new Error('El caso de prueba no contiene el registro esperado.');
  return item;
}

function pilot(dataset: Dataset) {
  return first(first(dataset.shards).changes);
}

function validate(dataset: Dataset, mode: 'editorial' | 'publication' = 'publication') {
  return parseDataset(parseDatasetManifest(dataset.manifest), dataset.tables, dataset.shards, dataset.history, mode);
}

function documented(...evidenceIds: string[]): Verification {
  return { status: 'verified', reviewedOn: baseline.manifest.reviewedOn, evidenceIds };
}

function undetermined(status: 'pending' | 'ambiguous' | 'not-applicable'): Verification {
  return { status, reviewedOn: baseline.manifest.reviewedOn, reason: 'Evidencia insuficiente en el caso de prueba.', evidenceIds: [] };
}

function nextCut(): Dataset {
  const dataset = fixture();
  const version = '2026-12-01.3';
  const updateId = 'actualizacion-2026-12-01-3';
  dataset.manifest.previousDataVersion = baseline.manifest.dataVersion;
  dataset.manifest.dataVersion = version;
  dataset.tables.dataVersion = version;
  dataset.history.dataVersion = version;
  for (const shard of dataset.shards) shard.dataVersion = version;
  for (const entry of dataset.history.coverage) entry.updateId = updateId;
  dataset.history.updates = [{
    id: updateId, dataVersion: version, previousDataVersion: baseline.manifest.dataVersion,
    recordedOn: baseline.manifest.reviewedOn, summary: 'Corte posterior de prueba.',
    verification: documented('boe-reforma'), changeIds: [],
  }];
  return dataset;
}

describe('esquemas y corte público', () => {
  it('mantiene el ID de la ficha y las fechas y fuentes de ambos formatos', async () => {
    const current = await readCatalog(read);
    const old = await readCatalog((path) => read(path === 'manifest.json' ? archiveManifestPath('2026-12-01.1') : path));
    expect(current.release.schemaVersion).toBe(2);
    expect(old.release.schemaVersion).toBe(1);
    const original = first(old.release.changes);
    const retained = current.release.changes.find(({ id }) => id === original.id);
    expect(retained).toMatchObject({
      id: original.id,
      legalReference: 'BOE-A-2024-3099', approvedOn: '2024-01-25',
      publishedOn: '2024-02-17', effectiveOn: '2024-02-17', repealedOn: null,
    });
    expect(original.votes[0]).toMatchObject({ for: 312, against: 32, abstentions: null });
    expect(retained?.votes[0]).toMatchObject({ for: 312, against: 32, abstentions: 0 });
    expect(first(baseline.history.coverage)).toMatchObject({ status: 'partial', expectedCount: null });
  });

  it.each(['pending', 'ambiguous', 'not-applicable'] as const)('acepta %s en revisión y lo bloquea en publicación', (status) => {
    const dataset = fixture();
    pilot(dataset).verification = undetermined(status);
    pilot(dataset).summary = null;
    expect(() => validate(dataset, 'editorial')).not.toThrow();
    expect(() => validate(dataset)).toThrow('cambio sin verificar');
  });

  it('incluye un hito el primer día de 2020 y bloquea un cambio con todos los hitos anteriores', () => {
    const dataset = fixture();
    const change = pilot(dataset);
    const original = first(dataset.tables.laws.filter(({ id }) => id === change.lawId));
    const synthetic = (date: string) => ({ state: 'known' as const, date, evidenceIds: ['boe-reforma'] });
    dataset.manifest.changeYears = [2020];
    first(dataset.shards).year = 2020;
    change.year = 2020;
    change.voteIds = [];
    change.milestones = {
      ...original.milestones, approval: synthetic('2019-12-30'), publication: synthetic('2019-12-31'),
      entryIntoForce: synthetic('2020-01-01'),
    };
    dataset.history.coverage = [];
    expect(() => validate(dataset)).not.toThrow();
    change.milestones.entryIntoForce = synthetic('2019-12-31');
    expect(() => validate(dataset)).toThrow('hito dentro del ámbito');
  });

  it('bloquea un cambio verificado si falta la comparación o una fecha principal', () => {
    const dataset = fixture();
    pilot(dataset).before = null;
    expect(() => validate(dataset)).toThrow('comparación documentada');
    const withoutDate = fixture();
    const law = withoutDate.tables.laws.find(({ id }) => id === pilot(withoutDate).lawId);
    if (!law) throw new Error('Falta la norma piloto.');
    law.milestones.approval = { state: 'pending', reason: 'Fecha sin probar.', evidenceIds: [] };
    expect(() => validate(withoutDate)).toThrow('falta una fecha verificada');
  });

  it('rechaza un campo ajeno al esquema y una publicación BOE con otro documento', () => {
    const dataset = fixture();
    expect(() => parseDataset(dataset.manifest, { ...dataset.tables, shadow: [] }, dataset.shards, dataset.history))
      .toThrow('campo fuera del esquema');
    const source = dataset.tables.evidence.find(({ id }) => id === 'boe-reforma');
    if (!source) throw new Error('Falta la evidencia piloto.');
    source.url = 'https://www.boe.es/buscar/doc.php?id=BOE-A-1978-31229';
    expect(() => validate(dataset)).toThrow('la publicación oficial no acredita esta norma');
  });

  it('rechaza referencias huérfanas y años que no coinciden con el manifiesto', () => {
    const dataset = fixture();
    pilot(dataset).voteIds = ['voto-ausente'];
    expect(() => validate(dataset)).toThrow('referencia inexistente voto-ausente');
    const wrongYear = fixture();
    first(wrongYear.shards).year = 2025;
    expect(() => validate(wrongYear)).toThrow('piezas no corresponden');
  });

  it('admite convalidaciones del Congreso posteriores a publicar un real decreto-ley', () => {
    const dataset = fixture();
    const change = pilot(dataset);
    const law = first(dataset.tables.laws.filter(({ id }) => id === change.lawId));
    const vote = first(dataset.tables.votes.filter(({ chamber }) => chamber === 'congress'));
    const record = first(dataset.tables.evidence.filter(({ id }) => id === vote.verification.evidenceIds[0]));
    vote.heldOn = '2024-02-20';
    record.documentDate = vote.heldOn;
    vote.stage = 'ratification';
    expect(() => validate(dataset)).toThrow('la convalidación corresponde al Congreso y a un real decreto-ley');
    law.rank = 'Real Decreto-ley';
    expect(() => validate(dataset)).not.toThrow();
    vote.stage = 'final';
    expect(() => validate(dataset)).toThrow('intervalo cronológico incoherente');
  });

  it('deduplica normas y cambios por identidad, aunque sus IDs sean distintos', () => {
    const dataset = fixture();
    const law = first(dataset.tables.laws);
    dataset.tables.laws.push({ ...law, id: 'otro-id-norma', officialRef: law.officialRef.toLowerCase() });
    expect(() => validate(dataset)).toThrow(/normas.*duplicado/);
    const duplicated = fixture();
    first(duplicated.shards).changes.push({ ...pilot(duplicated), id: 'otro-id-ficha' });
    expect(() => validate(duplicated)).toThrow(/cambios.*duplicado/);
  });

  it('rechaza versiones legislativas verificadas solapadas en el mismo ámbito', () => {
    const dataset = fixture();
    const before = first(dataset.tables.versions);
    if (before.effectiveUntil.state !== 'known') throw new Error('Falta el límite de vigencia del piloto.');
    before.effectiveUntil.date = '2024-03-01';
    first(dataset.tables.versions.slice(1)).previousVersionId = null;
    expect(() => validate(dataset)).toThrow('solapamiento de versiones verificadas');
  });

  it('distingue la fecha de efectos de la publicación y admite derogación documentada', () => {
    const dataset = fixture();
    const norm = dataset.tables.laws.find(({ id }) => id === pilot(dataset).lawId);
    if (!norm || norm.milestones.entryIntoForce.state !== 'known') throw new Error('Falta la vigencia del piloto.');
    norm.milestones.entryIntoForce.date = '2024-02-01';
    norm.milestones.repeal = { state: 'known', date: '2025-01-01', evidenceIds: ['boe-reforma'] };
    norm.status = 'repealed';
    const result = projectDataset(validate(dataset));
    expect(first(result.release.changes)).toMatchObject({
      publishedOn: '2024-02-17', effectiveOn: '2024-02-01', repealedOn: '2025-01-01',
    });

    const separate = fixture();
    const change = pilot(separate);
    const original = first(separate.tables.laws.filter(({ id }) => id === change.lawId));
    change.milestones = structuredClone(original.milestones);
    change.milestones.repeal = { state: 'known', date: '2025-01-01', evidenceIds: ['boe-reforma'] };
    const separateResult = first(projectDataset(validate(separate)).release.changes);
    expect(original.status).toBe('in-force');
    expect(separateResult).toMatchObject({ repealedOn: '2025-01-01', validity: 'Derogada en la fecha de revisión' });
  });
});

describe('actores, análisis y cobertura', () => {
  it('valida partido, grupo, afiliación y resultados agregados sin identificar personas', () => {
    const dataset = fixture();
    dataset.tables.parties.push({
      id: 'partido-fixture', registerKey: 'registro-fixture', name: 'Partido de prueba', abbreviation: null,
      verification: documented('congreso-pleno'),
    });
    dataset.tables.groups.push({
      id: 'grupo-fixture', groupKey: 'grupo-fixture', chamber: 'congress', legislature: 'xv', name: 'Grupo de prueba',
      verification: documented('congreso-pleno'),
      affiliations: [{ partyId: 'partido-fixture', from: '2023-08-17', until: null, evidenceIds: ['congreso-pleno'] }],
    });
    const vote = first(dataset.tables.votes);
    vote.breakdowns = [{
      groupId: 'grupo-fixture', evidenceIds: ['congreso-pleno'],
      tallies: { cast: 200, for: 185, against: 15, abstentions: null, other: null },
    }];
    expect(() => validate(dataset)).not.toThrow();
    first(dataset.tables.groups).legislature = 'xiv';
    expect(() => validate(dataset)).toThrow('otra cámara o legislatura');
  });

  it('rechaza recuentos y denominadores menores que sus componentes', () => {
    const dataset = fixture();
    first(dataset.tables.votes).tallies.for = 500;
    expect(() => validate(dataset)).toThrow('desglose no concuerda');
    const coverage = fixture();
    first(coverage.history.coverage).expectedCount = 0;
    expect(() => validate(coverage)).toThrow('incluidos superan el denominador');
    first(coverage.history.coverage).expectedCount = null;
    first(coverage.history.coverage).periodEnd = '2024-02-20';
    first(coverage.history.coverage).periodStart = '2024-02-18';
    expect(() => validate(coverage)).toThrow('fuera de su indicador');
  });

  it('conserva impactos opuestos por colectivo y distingue un impacto ambiguo', () => {
    const dataset = fixture();
    dataset.tables.collectives.push({
      id: 'colectivo-fixture', name: 'Colectivo de prueba', definition: 'Definición de prueba.', definedIn: 'DATA_SPEC.md',
    });
    const change = pilot(dataset);
    change.collectiveIds.push('colectivo-fixture');
    const analysis = first(first(dataset.shards).analyses);
    analysis.verification = documented('boe-reforma');
    analysis.conclusion = { text: 'Conclusión de prueba.', evidenceIds: ['boe-reforma'] };
    analysis.reasoning = 'Justificación del caso de prueba.';
    analysis.impacts = [
      {
        id: 'impacto-fixture-a', collectiveIds: ['personas-con-discapacidad'], direction: 'expansion',
        statement: { text: 'Ampliación de prueba.', evidenceIds: ['boe-reforma'] }, verification: documented('boe-reforma'),
      },
      {
        id: 'impacto-fixture-b', collectiveIds: ['colectivo-fixture'], direction: 'restriction',
        statement: { text: 'Restricción de prueba.', evidenceIds: ['boe-reforma'] }, verification: documented('boe-reforma'),
      },
    ];
    const view = first(projectDataset(validate(dataset)).release.changes);
    expect(view.impactAssessment).toBe('Mixto');
    expect(view.scopedImpacts?.map(({ collectives, direction }) => [collectives[0], direction])).toEqual([
      ['Personas con discapacidad', 'Ampliación'], ['Colectivo de prueba', 'Restricción'],
    ]);
    const second = first(analysis.impacts.slice(1));
    second.verification = undetermined('ambiguous');
    expect(() => validate(dataset)).toThrow('un impacto sin verificar');
    second.direction = 'undetermined';
    second.statement = null;
    const partial = first(projectDataset(validate(dataset)).release.changes);
    expect(partial.impactAssessment).toBeUndefined();
    expect(partial.scopedImpacts?.map(({ status }) => status)).toEqual(['Verificado', 'Ambiguo']);
  });

  it('bloquea el texto inferido sin revisión', () => {
    const dataset = fixture();
    first(first(dataset.shards).analyses).conclusion = { text: 'Inferencia de prueba.', evidenceIds: ['boe-reforma'] };
    expect(() => validate(dataset)).toThrow('análisis sin verificar solo puede exponer');
  });
});

describe('linaje y correcciones', () => {
  it('ordena revisiones numéricamente y rechaza una versión anterior futura', () => {
    expect(compareVersions('2026-12-01.10', '2026-12-01.2')).toBeGreaterThan(0);
    expect(() => parseDatasetManifest({ ...baseline.manifest, previousDataVersion: '2026-12-01.10' }))
      .toThrow('revisión anterior debe preceder');
  });

  it('no permite retirar una ficha sin un evento de corrección trazable', () => {
    const next = nextCut();
    const changeId = pilot(next).id;
    first(next.shards).changes = [];
    first(next.shards).analyses = [];
    first(next.history.coverage).includedChangeIds = [];
    expect(() => verifyTransition(validate(next), baseline)).toThrow('Cambio retirado sin corrección');
    next.history.corrections = [{
      id: 'correccion-fixture', previousChangeId: changeId, updateId: first(next.history.updates).id,
      operation: 'withdraw', successorIds: [], recordedOn: next.manifest.reviewedOn,
      reason: 'Retirada de prueba.', verification: documented('boe-reforma'),
    }];
    expect(() => verifyTransition(validate(next), baseline)).not.toThrow();
    first(next.history.corrections).previousChangeId = 'registro-inexistente';
    expect(() => verifyTransition(validate(next), baseline)).toThrow('Corrección sin cambio en el corte anterior');
  });

  it('exige mantener IDs oficiales y anotar ediciones del catálogo', () => {
    const next = nextCut();
    pilot(next).title = 'Título revisado';
    expect(() => verifyTransition(validate(next), baseline)).toThrow('Cambio sin constancia');
    first(next.history.updates).changeIds = [pilot(next).id];
    expect(() => verifyTransition(validate(next), baseline)).not.toThrow();

    const norm = first(next.tables.laws);
    const originalId = norm.id;
    norm.id = 'id-distinto';
    for (const article of next.tables.articles) if (article.lawId === originalId) article.lawId = norm.id;
    for (const version of next.tables.versions) if (version.sourceLawId === originalId) version.sourceLawId = norm.id;
    expect(() => verifyTransition(validate(next), baseline)).toThrow('Identidad estable modificada');
  });
});

it('bloquea un archivo público sin manifiesto y un puntero distinto de su archivo', async () => {
  const temp = await mkdtemp(join(tmpdir(), 'observatorio-v2-'));
  const root = pathToFileURL(temp + sep);
  const draft = join(temp, 'candidato.json');
  try {
    await cp(new URL('../../public/data/', import.meta.url), root, { recursive: true });
    await writeFile(draft, '{}\n');
    await expect(validatePublicData(root)).rejects.toThrow('Archivo sin declarar');
    await rm(draft);
    await writeFile(join(temp, 'manifest.json'), JSON.stringify({ ...baseline.manifest, previousDataVersion: null }));
    await expect(validatePublicData(root)).rejects.toThrow('no coincide con su copia archivada');
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});
