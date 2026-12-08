import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { congressVotes } from '../../src/data/congress-votes';
import { citizenVoteTitle } from '../../src/data/citizen-vote-title';
import { citizenVoteSummary, relatedCitizenVotes, citizenExplanationLevel } from '../../src/data/citizen-vote-summary';
import type { ParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';
import { readCatalog } from '../../shared/data/read-catalog.ts';
import { parseCongressYear } from '../../shared/data/congress-register.ts';

const inventory = JSON.parse(readFileSync('public/data/parliamentary/2026-12-04.3.json', 'utf8')) as ParliamentaryInventory;
describe('resumen ciudadano', () => {
  it('distingue la devolución de jornada, la propuesta y su efecto', () => {
    const vote = congressVotes([], inventory).find(row => row.initiativeIds.includes('congreso-xv-121-000058'))!;
    const summary = citizenVoteSummary(vote, inventory.initiatives);
    expect(summary.outcome).toContain('aprobó la devolución');
    expect(summary.consequence).toContain('El proyecto quedó rechazado');
    expect(summary.affected).toContain('por cuenta ajena');
    expect(summary.comparison).toMatchObject({ before: '40 h', proposed: '37,5 h' });
  });
  it('no atribuye efectos de una iniciativa verificada a un acto no verificado', () => {
    const vote = congressVotes([], inventory)[0]!;
    const summary = citizenVoteSummary(vote, inventory.initiatives.map(row => ({ ...row, verification: { ...row.verification, status: 'pending' as const } })));
    expect(summary.comparison).toBeUndefined();
    expect(summary.consequence).toContain('No se puede determinar');
  });
  it('cubre el registro oficial y evita inferir efectos a partir de mayorías', () => {
    const rows = Array.from({ length: 7 }, (_, index) => String(2020 + index)).flatMap(year =>
      parseCongressYear(JSON.parse(readFileSync('public/data/congress/' + year + '.json', 'utf8')), year)).filter(row => row.retrievedOn <= '2026-12-05');
    expect(rows.length).toBeGreaterThanOrEqual(125);
    const votes = congressVotes([], undefined, rows);
    for (const vote of votes) {
      const summary = citizenVoteSummary(vote, []);
      expect(summary.act.length).toBeGreaterThan(0);
      expect(summary.affected).not.toMatch(/^Colectivos concretos pendientes/);
      expect(summary.affectedSource).toMatch(/^https:\/\/(?:www\.)?(?:congreso|boe)\.es\//);
      if (summary.comparison) {
        expect(summary.comparison.result).toBeTruthy();
        expect(summary.comparison.sources?.length).toBeGreaterThan(0);
      }
      if (vote.outcome === 'unknown') expect(summary.outcome).toContain('requiere confirmación');
    }
  });
  it('muestra la consecuencia documentada de una moción sin atribuirle vigencia', () => {
    const vote = congressVotes([], inventory).find(row => row.initiativeIds.includes('congreso-xv-173-000073'))!;
    expect(citizenVoteSummary(vote, inventory.initiatives).consequence).toContain('por sí sola no concede financiación');
  });
});

describe('refinamiento del resumen ciudadano', () => {
  const votes = congressVotes([], inventory);
  const find = (id: string) => votes.find(row => row.id === id)!;
  it('escoge el expediente del trámite de autónomos aunque también esté vinculado al decreto', () => {
    const vote = find('congreso-xiv-196-3');
    const summary = citizenVoteSummary(vote, inventory.initiatives);
    expect(summary.affected).toContain('autónomas');
    expect(summary.outcome).toContain('tramitar el decreto-ley como proyecto de ley');
    expect(summary.consequence).toContain('El proyecto caducó');
    expect(summary.consequence).toContain('no derogó');
    expect(summary.scope).toContain('trámite del proyecto');
    expect(summary.comparison).toBeUndefined();
  });
  it('distingue la convalidación de los decretos y enlaza las dos votaciones de pensiones', () => {
    const first = find('congreso-xv-89-1');
    const second = find('congreso-xv-91-12');
    expect(citizenVoteSummary(first, inventory.initiatives).outcome).toContain('rechazó la convalidación');
    expect(citizenVoteSummary(second, inventory.initiatives).outcome).toContain('convalidó el real decreto-ley');
    expect(citizenVoteSummary(second, inventory.initiatives).scope).toContain('decreto-ley completo');
    expect(relatedCitizenVotes(first, votes).map(row => row.id)).toContain(second.id);
    expect(relatedCitizenVotes(second, votes).map(row => row.id)).toContain(first.id);
    expect(relatedCitizenVotes(find('congreso-xiv-196-2'), votes)).toEqual([]);
    expect(relatedCitizenVotes(first, votes).map(row => row.id)).not.toContain('congreso-xv-130-10');
  });
});

it('el título y la verificación preservan el acto concreto y no elevan un registro incompleto a verificado', () => {
  const vote = congressVotes([], inventory).find(row => row.id === 'congreso-xiv-196-3')!;
  expect(citizenVoteTitle(vote)).toContain('tramitación');
  expect(citizenVoteSummary(vote, inventory.initiatives).verification.level).toBe('documented');
  const rows = parseCongressYear(JSON.parse(readFileSync('public/data/congress/2026.json', 'utf8')), '2026');
  const pending = congressVotes([], undefined, rows).find(row => row.id === 'congreso-15-20260930-s202-v3')!;
  expect(citizenVoteTitle(pending)).toContain('punto 1');
  expect(citizenVoteSummary(pending, []).verification.level).not.toBe('documented');
});

it('el filtro de explicaciones comparte el nivel real de la ficha incluso para registros oficiales',()=>{
  const rows=parseCongressYear(JSON.parse(readFileSync('public/data/congress/2026.json','utf8')),'2026');
  const votes=congressVotes([],inventory,rows);
  for(const vote of votes)expect(citizenExplanationLevel(vote,inventory.initiatives)).toBe(citizenVoteSummary(vote,inventory.initiatives).verification.level);
  const registry=votes.filter(vote=>'register' in vote.record);
  expect(registry.some(vote=>citizenExplanationLevel(vote,[])==='pending')).toBe(true);
  const documented=registry.find(vote=>vote.explanation);
  expect(documented).toBeDefined();
  expect(citizenExplanationLevel({...documented!,explanation:{...documented!.explanation!,detailPending:false}},[])).toBe('partial');
});

it('diferencia la certeza del resultado y el contenido parcial de una enmienda',()=>{
  const rows=parseCongressYear(JSON.parse(readFileSync('public/data/congress/2023.json','utf8')),'2023');
  const votes=congressVotes([],undefined,rows);
  const a=votes.find(v=>v.identity==='congreso-14-20230518-s262-v1')!;
  const b=votes.find(v=>v.identity==='congreso-14-20230518-s262-v2')!;
  expect(a.outcome).toBe('rejected');
  expect(citizenVoteSummary(a,[]).proposal).toContain('seis años');
  expect(b.outcome).toBe('rejected');
  expect(b.explanation?.detailPending).toBe(true);
  expect(b.explanation?.detailReason).toContain('umbral exacto');
  expect(citizenVoteSummary(b,[]).verification.level).toBe('partial');
  expect(citizenVoteSummary(b,[]).verification.detail).toContain('falta completar');
});

it('distingue el colectivo de una enmienda del de todo el proyecto', () => {
  const rows = parseCongressYear(JSON.parse(readFileSync('public/data/congress/2026.json', 'utf8')), '2026');
  const votes = congressVotes([], inventory, rows);
  const scope = (id: string) => citizenVoteSummary(votes.find(vote => vote.identity === id)!, inventory.initiatives);
  expect(scope('congreso-15-20260212-s159-v1').affected).toContain('Policía Canaria');
  expect(scope('congreso-15-20260212-s159-v2').affected).toContain('Barcelona');
  expect(scope('congreso-15-20260930-s202-v3').context).toContain('Falta confirmar');
  expect(scope('congreso-15-20260930-s202-v17').affected).toContain('Sin colectivo ciudadano directamente afectado');
  expect(scope('congreso-15-20260923-s200-v10').affected).toContain('Autónomos');
  expect(scope('congreso-15-20260923-s200-v11').context).toContain('trámite');
});

it('conserva los colectivos del corte normativo y del catálogo reconciliado', async () => {
  const catalog = await readCatalog(async path => JSON.parse(readFileSync('public/data/' + path, 'utf8')));
  for (const change of catalog.release.changes) expect(change.collectives.length, change.id).toBeGreaterThan(0);
  const rows = Array.from({ length: 7 }, (_, index) => String(2020 + index)).flatMap(year =>
    parseCongressYear(JSON.parse(readFileSync('public/data/congress/' + year + '.json', 'utf8')), year))
    .filter(row => row.retrievedOn <= '2026-12-05');
  const votes = congressVotes(catalog.release.changes, inventory, rows, catalog.release.evidence);
  expect(votes.length).toBeGreaterThanOrEqual(125);
  for (const vote of votes) {
    expect(citizenVoteSummary(vote, inventory.initiatives).affected, vote.id).not.toMatch(/^Colectivos concretos pendientes/);
  }
});


it('conserva los expedientes, condiciones y límites del lote documental 3', () => {
  const rows = ['2024','2026'].flatMap(year => parseCongressYear(JSON.parse(readFileSync('public/data/congress/' + year + '.json', 'utf8')), year));
  const votes = congressVotes([], undefined, rows);
  const byIdentity = (identity: string) => votes.find(vote => vote.identity === identity)!;
  const family = byIdentity('congreso-15-20260922-s199-v1');
  expect(family.explanation?.fact?.dossier).toBe('122/000247');
  expect(family.explanation?.fact?.proposal).toContain('artículo 770');
  expect(family.explanation?.fact?.consequence).toContain('no modificó por sí sola');
  expect(family.explanation?.fact?.sources.some(url => url.includes('BOCG-15-B-297-1'))).toBe(true);
  const retirement = byIdentity('congreso-15-20260922-s199-v2');
  expect(retirement.explanation?.fact?.sources.some(url => url.includes('BOCG-15-B-117-1'))).toBe(true);
  expect(retirement.explanation?.fact?.consequence).toContain('no eliminó las penalizaciones');
  const subsidy = byIdentity('congreso-15-20240620-s49-v19');
  expect(subsidy.explanation?.fact?.consequence).toContain('1 de noviembre de 2024');
  expect(subsidy.explanation?.fact?.consequence).toContain('disposición transitoria tercera');
});


it('mantiene los hechos y límites jurídicos del lote 4 asociados al acto exacto', () => {
  const rows = ['2024','2026'].flatMap(year => parseCongressYear(JSON.parse(readFileSync('public/data/congress/' + year + '.json', 'utf8')), year));
  const votes = congressVotes([], undefined, rows);
  const fact = (identity: string) => votes.find(vote => vote.identity === identity)?.explanation?.fact;
  expect(fact('congreso-15-20260923-s200-v10')?.dossier).toBe('130/000054');
  expect(fact('congreso-15-20260210-s157-v1')?.consequence).toContain('3 de julio de 2026');
  expect(fact('congreso-15-20260127-s156-v1')?.consequence).toContain('también fue derogado');
  expect(fact('congreso-15-20260127-s156-v1')?.consequence).toContain('el BOE fecha la derogación el 28 de febrero de 2026');
  expect(fact('congreso-15-20260127-s156-v1')?.sources).toContain('https://www.boe.es/buscar/doc.php?id=BOE-A-2026-4667');
  expect(fact('congreso-15-20260127-s156-v1')?.outcome).toBe('rejected');
  expect(fact('congreso-15-20260127-s156-v2')?.proposal).toContain('20 euros');
  expect(fact('congreso-15-20260127-s156-v2')?.consequence).toContain('no una tarifa universal');
  expect(fact('congreso-15-20240110-s15-v3')?.consequence).toContain('fecha posterior a la derogación');
  expect(fact('congreso-15-20240110-s15-v3')?.outcome).toBe('rejected');
});


it('separa la propuesta, el resultado y la caducidad de los actos del lote 5', () => {
  const rows = ['2023','2026'].flatMap(year => parseCongressYear(JSON.parse(readFileSync('public/data/congress/' + year + '.json', 'utf8')), year));
  const votes = congressVotes([], undefined, rows);
  const fact = (identity: string) => votes.find(vote => vote.identity === identity)?.explanation?.fact;
  expect(fact('congreso-15-20260929-s201-v1')?.dossier).toBe('122/000287');
  expect(fact('congreso-15-20260929-s201-v1')?.proposal).toContain('al menos cuatro meses');
  expect(fact('congreso-15-20260929-s201-v2')?.consequence).toContain('tasa cero para menores');
  expect(fact('congreso-15-20260930-s202-v10')?.contentPending).toBe(true);
  expect(fact('congreso-15-20260930-s202-v10')?.outcome).toBe('rejected');
  for(const n of [1,2,4,7]) {
    const item = fact('congreso-14-20230518-s262-v'+n);
    expect(item?.consequence).toContain('caducó');
    expect(item?.outcome).toBe('rejected');
  }
  expect(fact('congreso-14-20230518-s262-v2')?.contentPending).toBe(true);
});


it('delimita las medidas históricas y no convierte el voto en vigencia actual (lote 6)', () => {
  const rows = ['2022','2023'].flatMap(year => parseCongressYear(JSON.parse(readFileSync('public/data/congress/' + year + '.json', 'utf8')), year));
  const votes = congressVotes([], undefined, rows);
  const fact = (identity: string) => votes.find(vote => vote.identity === identity)?.explanation?.fact;
  expect(fact('congreso-14-20230124-s230-v3')?.consequence).toContain('110 euros mensuales');
  expect(fact('congreso-14-20230124-s230-v3')?.consequence).toContain('120 días de prestación');
  expect(fact('congreso-14-20230124-s230-v3')?.consequence).toContain('180 días de cotización artística');
  expect(fact('congreso-14-20230124-s230-v3')?.consequence).toContain('80 % del IPREM mensual');
  expect(fact('congreso-14-20230124-s230-v3')?.consequence).toContain('12 de los 18 meses');
  expect(fact('congreso-14-20230124-s230-v3')?.sources).toContain('https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724');
  expect(fact('congreso-14-20230124-s230-v1')?.consequence).toContain('No es una subida adicional');
  expect(fact('congreso-14-20220825-s196-v2')?.consequence).toContain('No son descuentos directos');
  expect(fact('congreso-14-20220609-s186-v68')?.consequence).toContain('LO 12/2022');
  const externalVote=fact('congreso-14-20220609-s186-v68');
  expect(externalVote?.consequence).toContain('de tres a seis días');
  expect(externalVote?.consequence).toContain('del tercer al quinto día');
  expect(externalVote?.consequence).toContain('no equivale a voto electrónico');
  expect(externalVote?.sources).toContain('https://www.boe.es/buscar/doc.php?id=BOE-A-2011-1639');
  expect(externalVote?.sources).toContain('https://www.boe.es/buscar/act.php?id=BOE-A-2023-8463');
  for(const n of [1,2]) {
    const item = fact('congreso-14-20220203-s149-v'+n);
    expect(item?.outcome).toBe('rejected');
    expect(item?.consequence).toContain('LO 4/2022');
  }
  expect(fact('congreso-14-20220203-s149-v2')?.contentPending).toBe(true);
});


it('separa medidas históricas de sus cambios posteriores (lote 7)', () => {
  const rows = ['2020','2021','2022'].flatMap(year => parseCongressYear(JSON.parse(readFileSync('public/data/congress/' + year + '.json', 'utf8')), year));
  const votes = congressVotes([], undefined, rows);
  const fact = (identity: string) => votes.find(vote => vote.identity === identity)?.explanation?.fact;
  const expected: Record<string,string> = {
    'congreso-14-20220201-s147-v3':'10 de febrero de 2022',
    'congreso-14-20220125-s146-v3':'paralización de la flota',
    'congreso-14-20220125-s146-v5':'declaración responsable',
    'congreso-14-20220125-s146-v1':'31 de enero de 2022',
    'congreso-14-20210318-s85-v11':'artículo 439 bis',
    'congreso-14-20200204-s5-v6':'950 euros mensuales',
    'congreso-14-20210128-s70-v1':'30 de junio de 2021',
    'congreso-14-20200220-s10-v1':'artículo 175',
    'congreso-14-20200211-s6-v10':'25 de junio de 2021',
    'congreso-14-20210318-s85-v1':'otra votación de la sesión',
  };
  for(const [id,part] of Object.entries(expected)) expect(fact(id)?.consequence,id).toContain(part);
  expect(fact('congreso-14-20210318-s85-v1')?.contentPending).toBe(true);
  expect(fact('congreso-14-20200211-s6-v10')?.dossier).toBe('122/000020');
});


it('distingue prórrogas, derogación parcial y transición de expedientes de la norma original', () => {
  const rows = ['2021','2022'].flatMap(year => parseCongressYear(JSON.parse(readFileSync('public/data/congress/' + year + '.json', 'utf8')), year));
  const votes = congressVotes([], undefined, rows);
  const fact = (identity: string) => votes.find(vote => vote.identity === identity)?.explanation?.fact;
  expect(fact('congreso-14-20220125-s146-v1')?.consequence).toContain('No derogó por ese motivo todo el decreto');
  expect(fact('congreso-14-20220125-s146-v1')?.sources).toContain('https://www.boe.es/buscar/doc.php?id=BOE-A-2023-26452');
  expect(fact('congreso-14-20210128-s70-v1')?.consequence).toContain('31 de diciembre de 2026');
  expect(fact('congreso-14-20210128-s70-v1')?.sources).toContain('https://www.boe.es/buscar/doc.php?id=BOE-A-2024-27146');
  expect(fact('congreso-14-20220125-s146-v5')?.consequence).toContain('procedimientos de autorización de puntos de recarga ya iniciados');
});


it('no confunde las cuatro enmiendas del expediente de 2023 con el proyecto posterior ni una medida futura', () => {
  const rows = parseCongressYear(JSON.parse(readFileSync('public/data/congress/2023.json', 'utf8')), '2023');
  const votes = congressVotes([], undefined, rows);
  for(const n of [1,2,4,7]) {
    const fact=votes.find(v=>v.identity==='congreso-14-20230518-s262-v'+n)?.explanation?.fact;
    expect(fact?.dossier).toBe('121/000134');
    expect(fact?.outcome).toBe('rejected');
    expect(fact?.consequence).toContain('121/000018');
    expect(fact?.consequence).toContain('expediente distinto');
  }
  const fact=votes.find(v=>v.identity==='congreso-14-20230518-s262-v2')?.explanation?.fact;
  expect(fact?.contentPending).toBe(true);
  expect(fact?.consequence).toContain('25 de enero de 2027');
  expect(fact?.consequence).toContain('no está aún en vigor');
  expect(fact?.sources).toContain('https://www.boe.es/buscar/doc.php?id=BOE-A-2026-24702');
});


it('separa la cuota reducida histórica y la fecha de vigencia de la reforma del voto exterior', () => {
  const rows = parseCongressYear(JSON.parse(readFileSync('public/data/congress/2022.json', 'utf8')), '2022');
  const votes = congressVotes([], undefined, rows);
  const fact = (identity: string) => votes.find(vote => vote.identity === identity)?.explanation?.fact;
  const autonomos = fact('congreso-14-20220825-s196-v2');
  expect(autonomos?.consequence).toContain('1 de enero de 2023');
  expect(autonomos?.consequence).toContain('80 euros mensuales durante 2023–2025');
  expect(autonomos?.consequence).toContain('160 a partir del mes 25');
  expect(autonomos?.consequence).toContain('Son bases de cotización, no cuotas mensuales.');
  expect(autonomos?.consequence).toContain('Las cuantías reducidas de 2023–2025 no prueban por sí solas el importe aplicable en 2026.');
  expect(autonomos?.sources).toContain('https://www.boe.es/buscar/doc.php?id=BOE-A-2022-12925');
  expect(fact('congreso-14-20220609-s186-v68')?.consequence).toContain('4 de octubre de 2022');
});


it('explica el límite del complemento de apoyo al empleo sin eliminar el régimen transitorio', () => {
  const rows = parseCongressYear(JSON.parse(readFileSync('public/data/congress/2024.json', 'utf8')), '2024');
  const fact = congressVotes([], undefined, rows).find(v=>v.identity==='congreso-15-20240620-s49-v19')?.explanation?.fact;
  expect(fact?.consequence).toContain('complemento de apoyo al empleo');
  expect(fact?.consequence).toContain('máximo de 180 días');
  expect(fact?.consequence).toContain('disposición transitoria cuarta mantiene el régimen anterior');
  expect(fact?.sources).toContain('https://www.boe.es/buscar/act.php?id=BOE-A-2024-10235#dt-4');
});


it('separa cuantías históricas de pensiones y aumentos salariales condicionados de 2020', () => {
  const rows = parseCongressYear(JSON.parse(readFileSync('public/data/congress/2020.json', 'utf8')), '2020');
  const votes = congressVotes([], undefined, rows);
  const fact = (identity: string) => votes.find(vote => vote.identity === identity)?.explanation?.fact;
  expect(fact('congreso-14-20200204-s5-v3')?.consequence).toContain('5.538,40 euros');
  expect(fact('congreso-14-20200204-s5-v3')?.consequence).toContain('2.683,34 euros mensuales');
  expect(fact('congreso-14-20200204-s5-v3')?.consequence).toContain('media aproximada del −0,2 %');
  expect(fact('congreso-14-20200204-s5-v3')?.consequence).toContain('no se cumplió esa condición');
  expect(fact('congreso-14-20200204-s5-v3')?.sources).toContain('https://www.ine.es/daco/daco42/daco421/ipc1220.pdf#page=3');
  expect(fact('congreso-14-20200204-s5-v4')?.consequence).toContain('2,20 % global para un PIB del 2,1 %');
  expect(fact('congreso-14-20200204-s5-v4')?.consequence).toContain('no a cada nómina');
  expect(fact('congreso-14-20200204-s5-v4')?.consequence).toContain('no se activaba el incremento adicional ligado al PIB');
  expect(fact('congreso-14-20200204-s5-v4')?.sources).toContain('https://ine.es/daco/daco42/daco4214/cntr0419a.pdf#page=1');
});

it('solo devuelve relaciones editoriales presentes en el catálogo, con motivo y fuente', async()=>{
  const { readCatalog }=await import('../../shared/data/read-catalog.ts');
  const { publicCongressVotes }=await import('../../src/data/congress-votes');
  const { readableSourceUrl }=await import('../../src/data/readable-sources');
  const { documentedVoteContext }=await import('../../src/data/related-vote-context');
  const catalog=await readCatalog(async path=>JSON.parse(readFileSync('public/data/'+path,'utf8')));
  const records=Array.from({length:7},(_,i)=>String(2020+i)).flatMap(year=>parseCongressYear(JSON.parse(readFileSync('public/data/congress/'+year+'.json','utf8')),year));
  const {votes}=publicCongressVotes(catalog.release.changes,inventory,records,catalog.release.evidence);
  expect(new Set(documentedVoteContext.map(x=>x.from+'|'+x.to)).size).toBe(documentedVoteContext.length);
  for(const entry of documentedVoteContext){
    const from=votes.find(v=>[v.id,v.identity,...v.aliases].includes(entry.from));
    const to=votes.find(v=>[v.id,v.identity,...v.aliases].includes(entry.to));
    expect(from,entry.from).toBeDefined();
    expect(to,entry.to).toBeDefined();
    const found=relatedCitizenVotes(from!,votes).find(v=>v.id===to!.id);
    expect(found?.reason).toBe(entry.reason);
    expect(found?.date).toBe(to!.date);
    expect(entry.evidence.every(url=>readableSourceUrl(url) && /(^|\.)(congreso|boe)\.es$/.test(new URL(url).hostname))).toBe(true);
    expect(relatedCitizenVotes(from!,votes.filter(v=>v.id!==to!.id)).some(v=>v.id===to!.id)).toBe(false);
  }
  expect(relatedCitizenVotes(votes.find(v=>v.id==='congreso-14-20230518-s262-v1')!,votes)).toEqual([]);
  expect(relatedCitizenVotes(votes.find(v=>v.id==='congreso-14-20220203-s149-v2')!,votes)).toEqual([]);
});
