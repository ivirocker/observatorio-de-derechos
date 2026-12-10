import { complementaryAvailability } from '../../shared/model/ficha-policy.ts';
import { readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';
import { readCatalog } from '../../shared/data/read-catalog.ts';
import { readCongressRegister, type CongressRegisterVote } from '../../shared/data/congress-register.ts';
import { readParliamentaryCut } from '../../shared/data/parliamentary.ts';
import { congressVotes, publicCongressVotes } from '../../src/data/congress-votes';
import { citizenVoteSummary } from '../../src/data/citizen-vote-summary';
import { voteLegalStatus } from '../../src/data/vote-legal-status';
import { voteReadingAid } from '../../src/data/vote-reading-aids';
import { validateCongressIdentities } from '../../shared/data/congress-identity.ts';
import { parseDatasetManifest, readDataset } from '../../shared/validation/dataset.ts';
import { readableSourceUrls } from '../../src/data/readable-sources';

const read = (path: string) => readFile(new URL('../../public/data/' + path, import.meta.url), 'utf8');
const ids = ["congreso-14-20201015-s50-v16","congreso-14-20200218-s8-v2","congreso-14-20200204-s5-v3","congreso-14-20200204-s5-v4","congreso-14-20210318-s85-v12"];
it('inventaría el catálogo público reconciliado y controla el lote documental 01', async () => {
  const [catalog, register, inventory] = await Promise.all([
    readCatalog(async path => JSON.parse(await read(path))),
    readCongressRegister(read),
    readParliamentaryCut(read),
  ]);
  const selection = publicCongressVotes(catalog.release.changes, inventory, register.votes, catalog.release.evidence);
  const rows = selection.votes.map(vote => {
    const summary = citizenVoteSummary(vote, inventory.initiatives);
    const legal = voteLegalStatus(vote, inventory, catalog);
    const gaps: string[] = [];
    if (!vote.dossier) gaps.push('expediente explícito');
    if (!vote.explanation?.fact || vote.explanation.detailPending) gaps.push('cotejo del texto votado');
    if (vote.outcome === 'unknown') gaps.push('resultado formal');
    if (Object.values(vote.tallies).some(value => value === null)) gaps.push('recuento');
    if (!vote.groups.length) gaps.push('desglose por grupos');
    const complementary = { historicalComposition: complementaryAvailability(Boolean(vote.seats)),
      comparison: complementaryAvailability(Boolean(summary.comparison)),
      readingAid: complementaryAvailability(Boolean(voteReadingAid(vote,legal))) };
    if (summary.affected.includes('pendientes de identificar')) gaps.push('colectivos');
    if (legal.some(item => item.status === 'unknown')) gaps.push('situación jurídica');
    const sources = readableSourceUrls(vote.sourceUrls);
    if (!sources.length) gaps.push('fuente legible');
    if (summary.verification.level === 'pending') gaps.push('explicación ciudadana pendiente');
    return { id: vote.identity ?? vote.id, routeId: vote.id, aliases: vote.aliases, date: vote.date,
      title: vote.title, verification: summary.verification.level, gaps, complementary, sources };
  });
  expect(new Set(rows.map(row => row.id)).size).toBe(rows.length);
  expect(rows.length).toBe(selection.counts.included);
  console.log('INVENTARIO FICHAS: ' + JSON.stringify({ checkedOn: register.index.checkedOn, counts: selection.counts }));
  for (const row of rows) console.log('FICHA AUDITORIA: ' + JSON.stringify(row));
  for (const id of ids) {
    const vote = selection.votes.find(row => row.identity === id || row.id === id || row.aliases.includes(id));
    expect(vote, id).toBeDefined();
    expect(vote?.explanation?.fact?.reviewedOn, id).toBe('2026-12-06');
    expect(vote?.explanation?.fact?.sources.some(url => url.includes('boe.es')), id).toBe(true);
    expect(vote?.outcome, id).toBe('approved');
    if (!vote) throw new Error(id);
    const summary = citizenVoteSummary(vote, inventory.initiatives);
    expect(summary.comparison?.result, id).toBeTruthy();
    expect(summary.comparison?.sources?.every(url => readableSourceUrls([url]).length === 1), id).toBe(true);
    const legal = voteLegalStatus(vote, inventory, catalog);
    expect(legal[0]?.status, id).toBe(id.includes('20200204') ? 'expired' : 'in-force');
    expect(legal[0]?.sources.length, id).toBeGreaterThan(1);
    for (const key of ['for', 'against', 'abstentions'] as const) {
      expect(vote.groups.reduce((sum, group) => sum + (group.tallies[key] ?? 0), 0), id).toBe(vote.tallies[key]);
    }
    expect(citizenVoteSummary({...vote, outcome:'unknown'}, inventory.initiatives).comparison?.result, id).toBeUndefined();
  }
});


it('conserva las precisiones materiales de pensiones y mecenazgo', async () => {
  const [catalog, register, inventory] = await Promise.all([
    readCatalog(async path => JSON.parse(await read(path))), readCongressRegister(read), readParliamentaryCut(read),
  ]);
  const {votes} = publicCongressVotes(catalog.release.changes, inventory, register.votes, catalog.release.evidence);
  const pension = votes.find(v => v.identity === 'congreso-14-20200204-s5-v3' || v.id === 'congreso-14-20200204-s5-v3' || v.aliases.includes('congreso-14-20200204-s5-v3'));
  const justice = votes.find(v => v.identity === 'congreso-15-20240110-s15-v1' || v.id === 'congreso-15-20240110-s15-v1' || v.aliases.includes('congreso-15-20240110-s15-v1'));
  expect(pension?.explanation?.fact?.consequence).toContain('no fue una derogación permanente');
  expect(justice?.explanation?.fact?.consequence).toContain('del 10 % al 15 %');
  expect(justice?.explanation?.fact?.sources).toContain('https://www.boe.es/buscar/act.php?id=BOE-A-2002-25039#a20');
  expect(justice?.tallies).toMatchObject({for:172,against:171,abstentions:0});
});


it('distingue la recuperación posterior de lactancia y ayudas de transporte de la derogación original', async () => {
  const [catalog, register, inventory] = await Promise.all([
    readCatalog(async path => JSON.parse(await read(path))), readCongressRegister(read), readParliamentaryCut(read),
  ]);
  const { votes } = publicCongressVotes(catalog.release.changes, inventory, register.votes, catalog.release.evidence);
  const findVote = (id: string) => votes.find(v => v.identity === id || v.id === id || v.aliases.includes(id));
  const lactation = findVote('congreso-15-20240110-s15-v3');
  const approved = findVote('congreso-15-20250212-s91-v12');
  const rejected = findVote('congreso-15-20250122-s89-v1');
  expect(lactation?.outcome).toBe('rejected');
  expect(lactation?.explanation?.fact?.consequence).toContain('23 de mayo de 2024');
  expect(lactation?.explanation?.fact?.sources).toContain('https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430#a37');
  expect(approved?.outcome).toBe('approved');
  expect(rejected?.outcome).toBe('rejected');
  for (const vote of [approved, rejected]) {
    expect(vote?.explanation?.fact?.consequence).toContain('julio-diciembre de 2025');
    expect(vote?.explanation?.fact?.sources).toContain('https://www.boe.es/buscar/act.php?id=BOE-A-2025-1560#a7');
  }
});


it('mantiene condiciones y excepciones esenciales de Gibraltar, recarga y seguros', async () => {
  const [catalog, register, inventory] = await Promise.all([
    readCatalog(async path => JSON.parse(await read(path))), readCongressRegister(read), readParliamentaryCut(read),
  ]);
  const { votes } = publicCongressVotes(catalog.release.changes, inventory, register.votes, catalog.release.evidence);
  const cases = [{"id":"congreso-14-20210128-s70-v1","phrase":"sin exigir última cotización en España","source":"https://www.boe.es/buscar/act.php?id=BOE-A-2020-17266"},{"id":"congreso-14-20220125-s146-v5","phrase":"desde su presentación","source":"https://boe.es/buscar/act.php?id=BOE-A-2013-13645&p=20261121&tn=0"},{"id":"congreso-14-20200220-s10-v1","phrase":"seguros de grandes riesgos","source":"https://www.boe.es/buscar/act.php?id=BOE-A-2020-1651#a1-87"}];
  for (const item of cases) {
    const vote = votes.find(v => v.identity === item.id || v.id === item.id || v.aliases.includes(item.id));
    expect(vote?.outcome, item.id).toBe('approved');
    expect(vote?.explanation?.fact?.consequence, item.id).toContain(item.phrase);
    expect(vote?.explanation?.fact?.sources, item.id).toContain(item.source);
  }
});


it('separa propuestas de familia y jubilación del derecho aplicable y acota el IVA histórico', async () => {
  const [catalog, register, inventory] = await Promise.all([
    readCatalog(async path => JSON.parse(await read(path))), readCongressRegister(read), readParliamentaryCut(read),
  ]);
  const { votes } = publicCongressVotes(catalog.release.changes, inventory, register.votes, catalog.release.evidence);
  const cases = [{"id":"congreso-15-20260922-s199-v1","phrase":"excepciones ya previstas","source":"https://www.boe.es/eli/es/lo/2025/01/02/1/con"},{"id":"congreso-15-20260922-s199-v2","phrase":"versión consolidada de 3 de octubre de 2026","source":"https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724&lang=es&p=20261003&tn=0"},{"id":"congreso-14-20230124-s230-v1","phrase":"trasladar toda la rebaja fiscal al consumidor","source":"https://www.boe.es/buscar/doc.php?id=BOE-A-2022-22685"}];
  for (const item of cases) {
    const vote = votes.find(v => v.identity === item.id || v.id === item.id || v.aliases.includes(item.id));
    expect(vote?.outcome, item.id).toBe('approved');
    expect(vote?.explanation?.fact?.consequence, item.id).toContain(item.phrase);
    expect(vote?.explanation?.fact?.sources, item.id).toContain(item.source);
  }
});


it('distingue el cese escalonado de mascarillas y las medidas salariales y fiscales históricas de 2020', async () => {
  const [catalog, register, inventory] = await Promise.all([
    readCatalog(async path => JSON.parse(await read(path))), readCongressRegister(read), readParliamentaryCut(read),
  ]);
  const { votes } = publicCongressVotes(catalog.release.changes, inventory, register.votes, catalog.release.evidence);
  const cases = [{"id":"congreso-14-20220201-s147-v3","phrase":"8 de febrero de 2023","source":"https://www.boe.es/buscar/doc.php?id=BOE-A-2023-3292"},{"id":"congreso-14-20200204-s5-v6","phrase":"13.300 euros","source":"https://www.boe.es/buscar/doc.php?id=BOE-A-2019-18611"}];
  for (const item of cases) {
    const vote = votes.find(v => v.identity === item.id || v.id === item.id || v.aliases.includes(item.id));
    expect(vote?.outcome, item.id).toBe('approved');
    expect(vote?.explanation?.fact?.consequence, item.id).toContain(item.phrase);
    expect(vote?.explanation?.fact?.sources, item.id).toContain(item.source);
  }
});


it('separa la recuperación de pensiones de 2026, las bases de autónomos y la reforma posterior del Registro Civil', async () => {
  const [catalog, register, inventory] = await Promise.all([
    readCatalog(async path => JSON.parse(await read(path))), readCongressRegister(read), readParliamentaryCut(read),
  ]);
  const { votes } = publicCongressVotes(catalog.release.changes, inventory, register.votes, catalog.release.evidence);
  const cases = [{"id":"congreso-15-20260127-s156-v1","outcome":"rejected","phrase":"2,7 % para 2026","source":"https://www.boe.es/buscar/act.php?id=BOE-A-2026-2548"},{"id":"congreso-14-20220825-s196-v2","outcome":"approved","phrase":"653,59 euros","source":"https://www.boe.es/buscar/act.php?id=BOE-A-2026-2548"},{"id":"congreso-14-20210318-s85-v11","outcome":"approved","phrase":"23 de enero de 2025","source":"https://www.boe.es/buscar/act.php?id=BOE-A-1985-12666#ac-4"}];
  for (const item of cases) {
    const vote = votes.find(v => v.identity === item.id || v.id === item.id || v.aliases.includes(item.id));
    expect(vote?.outcome, item.id).toBe(item.outcome);
    expect(vote?.explanation?.fact?.consequence, item.id).toContain(item.phrase);
    expect(vote?.explanation?.fact?.sources, item.id).toContain(item.source);
  }
});

it('clasifica las fichas públicas documentadas sobre justicia y parques nacionales', async () => {
  const [catalog, register, inventory] = await Promise.all([
    readCatalog(async path => JSON.parse(await read(path))), readCongressRegister(read), readParliamentaryCut(read),
  ]);
  const { votes } = publicCongressVotes(catalog.release.changes, inventory, register.votes, catalog.release.evidence);
  expect(votes.find(vote => vote.identity === 'congreso-15-20240110-s15-v1')?.topics).toEqual(['justicia', 'fiscales-y-economicos']);
  expect(votes.find(vote => vote.identity === 'congreso-14-20230207-s231-v2')?.topics).toEqual(['medioambientales']);
});

it('muestra la medida acreditada de las cinco fichas heredadas sin afirmar un cotejo nominal', async () => {
  const [catalog, register, inventory] = await Promise.all([
    readCatalog(async path => JSON.parse(await read(path))), readCongressRegister(read), readParliamentaryCut(read),
  ]);
  const { votes } = publicCongressVotes(catalog.release.changes, inventory, register.votes, catalog.release.evidence);
  const known = [
    ['congreso-xv-s148-v006-dependencia', 'grado III+', 'convalidó'],
    ['congreso-xv-eficiencia-justicia-exp-121-000016', 'artículos 63 a 67', 'levantó el veto al proyecto completo'],
    ['voto-congreso-2024-01-18-articulo-49', 'igualdad real y efectiva', 'aprobó'],
    ['congreso-xiv-rdl-32-2021-convalidacion', 'limita la contratación temporal', 'convalidó'],
    ['congreso-xiv-imv-convalidacion-2020', 'Ley 19/2021', 'convalidó'],
  ] as const;
  for (const [id, effect, result] of known) {
    const vote = votes.find(candidate => candidate.id === id);
    if (!vote) throw new Error('Falta la ficha pública ' + id);
    const summary = citizenVoteSummary(vote, inventory.initiatives);
    expect(summary.consequence, id).toContain(effect);
    expect(summary.outcome, id).toContain(result);
    expect(summary.proposal, id).not.toContain('pendiente de cotejo');
    expect(summary.verification.level, id).toBe('partial');
    expect(summary.verification.detail, id).toContain('No acredita');
    expect(vote.groups, id).toHaveLength(0);
    const withoutBoe = { ...vote, sourceUrls: vote.sourceUrls.filter(url => !url.includes('boe.es')) };
    expect(citizenVoteSummary(withoutBoe, inventory.initiatives).verification.level, id).toBe('pending');
    expect(citizenVoteSummary({ ...vote, outcome: 'unknown' }, inventory.initiatives).consequence, id).toContain('No se puede determinar');
  }
});

it('reconcilia solo la convalidación de la reforma laboral y conserva la ruta de la ficha', async () => {
  const [catalog, register, inventory] = await Promise.all([
    readCatalog(async path => JSON.parse(await read(path))), readCongressRegister(read), readParliamentaryCut(read),
  ]);
  const legacyId = 'congreso-xiv-rdl-32-2021-convalidacion';
  const date = '2022-02-03';
  const original = 'https://www.congreso.es/webpublica/opendata/votaciones/Leg14/Sesion149/20220203/';
  const v20: CongressRegisterVote = {
    url: original + 'Votacion020/VOT_20230303100559.json',
    sha256: '531a0f763eb34551aeeebbba486e307c99d5108ab68ff3a4de85e63226bc5d3b',
    date, title: 'Convalidación o derogación de Reales Decretos-leyes.',
    subject: 'Real Decreto-ley 32/2021, de 28 de diciembre, de medidas urgentes para la reforma laboral',
    heading: null, subsection: [], dossier: '130/000072', byAssent: 'no', retrievedOn: '2026-12-10',
    tallies: { for: 175, against: 174, abstentions: 0 }, groups: [],
  };
  const v21: CongressRegisterVote = {
    ...v20, url: original + 'Votacion021/VOT_20230303100601.json',
    sha256: '812d0741a98b8e0a4f561a2440211e35425738af72c32f27a27938b93c0f7f56',
    subject: 'Tramitación urgente como proyecto de ley del Real Decreto-ley 32/2021',
    tallies: { for: 174, against: 175, abstentions: 0 },
  };
  const input = catalog.release;
  const before = publicCongressVotes(input.changes, inventory, register.votes, input.evidence);
  expect(before.votes.find(row => row.id === legacyId)?.aliases).toContain(legacyId);

  const rows = congressVotes(input.changes, inventory, [...register.votes, v20, v21], input.evidence);
  const convalidation = rows.filter(row => row.identity === 'congreso-14-20220203-s149-v20');
  expect(convalidation).toHaveLength(1);
  expect(convalidation[0]).toMatchObject({ id: legacyId, tallies: v20.tallies });
  expect(convalidation[0]?.aliases).toEqual(expect.arrayContaining([legacyId, 'congreso-14-20220203-s149-v20']));
  expect(convalidation[0]?.sourceUrls).toContain(v20.url);
  expect(convalidation[0]?.sourceUrls).not.toContain(v21.url);
  const urgent = rows.find(row => row.id === 'congreso-14-20220203-s149-v21');
  expect(urgent?.tallies).toMatchObject(v21.tallies);
  expect(urgent?.aliases).not.toContain(legacyId);
  const after = publicCongressVotes(input.changes, inventory, [...register.votes, v20, v21], input.evidence);
  expect(after.votes.filter(row => row.aliases.includes(legacyId)).map(row => row.id)).toEqual([legacyId]);

  const dataset = await readDataset(parseDatasetManifest(JSON.parse(await read('manifest.json'))),
    async path => JSON.parse(await read(path)));
  expect(() => validateCongressIdentities(dataset, inventory, [...register.votes, v20, v21])).not.toThrow();
  expect(() => validateCongressIdentities(dataset, inventory, [...register.votes, v20, v20])).toThrow('duplicada');
  expect(() => validateCongressIdentities(dataset, inventory, [...register.votes, { ...v20, tallies: v21.tallies }]))
    .toThrow('Recuentos incompatibles');
  const unknown = { ...dataset, tables: { ...dataset.tables, votes: dataset.tables.votes.map(vote =>
    vote.id === legacyId ? { ...vote, id: 'legado-sin-cotejo' } : vote) } };
  expect(() => validateCongressIdentities(unknown, inventory, [...register.votes, v20]))
    .toThrow('Identidad parlamentaria pendiente de cotejo');
});
