import { readFileSync } from 'node:fs';
import { reviewedCongressFact,reviewedCongressFacts } from '../../shared/data/reviewed-congress-facts.ts';
import { congressVotes, publicCongressVotes } from '../../src/data/congress-votes';
import { registerScope } from '../../shared/data/congress-scope.ts';
import { voteLegalStatus } from '../../src/data/vote-legal-status';
import { citizenVoteSummary } from '../../src/data/citizen-vote-summary';
import { citizenVoteTitle } from '../../src/data/citizen-vote-title';
import { describe, expect, it } from 'vitest';
import { congressSessionUrl, explainCongressRecord } from '../../shared/data/congress-explanations.ts';
import { extractCongressPublications, extractInitiativeObject, canonicalCongressInitiative } from '../../automation/history/parliamentary.ts';
import { parseCongressYear, type CongressRegisterVote } from '../../shared/data/congress-register.ts';
const url = 'https://www.congreso.es/webpublica/opendata/votaciones/Leg15/Sesion202/20260930/Votacion010/VOT_20260930153547.json';
const row: CongressRegisterVote = { url, sha256: 'a'.repeat(64), date: '2026-09-30', title: 'Votación de la enmienda a la totalidad de devolución a un proyecto',
  heading: 'Debates de totalidad de iniciativas legislativas.', subject: null, subsection: [], dossier: null,
  byAssent: 'no', retrievedOn: '2026-10-01', tallies: { for: 1, against: 2, abstentions: 0 }, groups: [] };
describe('explicación de los actos y fuentes oficiales', () => {
  it('ofrece una página humana por fecha y legislatura', () => {
    expect(congressSessionUrl(row.date, 15)).toBe('https://www.congreso.es/es/opendata/votaciones?targetDate=30%2F09%2F2026&targetLegislatura=XV');
  });
  it('no confunde una devolución con aprobar la ley', () => {
    const explanation = explainCongressRecord(row);
    expect(explanation.forMeaning).toContain('Devolver el proyecto');
    expect(explanation.againstMeaning).toContain('Rechazar la devolución');
  });
  it('conserva apartado específico de un voto nuevo y marca revisión pendiente', () => {
    const result = explainCongressRecord({ ...row, url: url.replace('Votacion010', 'Votacion099'), title: 'Moción sobre transporte',
      heading: 'Mociones consecuencia de interpelaciones urgentes', subsection: ['Punto 3.'] });
    expect(result.summary).toContain('Punto 3.');
    expect(result.detailPending).toBe(true);
    expect(result.scope).toContain('no modifica por sí sola una ley');
  });
  it('extrae publicaciones del expediente y descarta documentos ajenos', () => {
    const html = '<a href="/public_oficiales/L15/CONG/BOCG/A/BOCG-15-A-1-2.PDF">Texto</a><a href="/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-1-2.PDF">Otro</a><a href="https://example.com/public_oficiales/L15/CONG/a.pdf">Ajeno</a>';
    expect(extractCongressPublications(html, 15)).toEqual(['https://www.congreso.es/public_oficiales/L15/CONG/BOCG/A/BOCG-15-A-1-2.PDF']);
  });
  it('hace visibles el apartado y localizador de una votación parcialmente documentada', () => {
    const result = explainCongressRecord({ ...row, url: url.replace('Votacion010', 'Votacion003'), title: 'Moción sobre energía', subsection: ['Punto 1.'] });
    expect(result.dossier).toBe('173/000194');
    expect(result.detailPending).toBe(true);
    expect(result.locator).toContain('votación 3');
    expect(result.officialText).toContain('Punto 1.');
  });
  it('normaliza la ruta de un expediente exacto sin permitir destinos ajenos', () => {
    const address = 'https://www.congreso.es/busqueda-de-iniciativas?_iniciativas_id=121/000058&_iniciativas_legislatura=XV';
    expect(canonicalCongressInitiative(address, '121/000058')).toContain('/es/busqueda-de-iniciativas?');
    expect(canonicalCongressInitiative(address, '121/000059')).toBeUndefined();
    expect(canonicalCongressInitiative(address.replace('www.congreso.es', 'example.com'), '121/000058')).toBeUndefined();
  });
  it('solo extrae un objeto rotulado de un expediente exacto y no lo confunde con la enmienda', () => {
    const html = '<p>121/000058</p><dl><dt>Objeto:</dt><dd>Proyecto de ley para reducir la jornada laboral ordinaria.</dd></dl>';
    expect(extractInitiativeObject(html, '121/000058')).toBe('Proyecto de ley para reducir la jornada laboral ordinaria.');
    expect(extractInitiativeObject(html, '121/000059')).toBeUndefined();
    expect(extractInitiativeObject(html + '<dt>Objeto</dt><dd>Otro objeto legislativo completamente distinto.</dd>', '121/000058')).toBeUndefined();
  });
  it('rechaza PDF de otro acto', () => {
    expect(() => parseCongressYear([{ ...row, detailUrl: url.replace('Votacion010', 'Votacion011').replace('.json', '.pdf') }], '2026')).toThrow('no corresponde');
  });
});

it('vincula resultados cotejados con el acto exacto y no con el mero recuento',()=>{
  const rows=Array.from({length:7},(_,i)=>String(2020+i)).flatMap(year=>parseCongressYear(JSON.parse(readFileSync('public/data/congress/'+year+'.json','utf8')),year));
  const matched=rows.filter(row=>reviewedCongressFact(row));
  expect(matched).toHaveLength(Object.keys(reviewedCongressFacts).length);
  for(const row of matched){
    const fact=reviewedCongressFact(row)!;
    const vote=congressVotes([],undefined,[row])[0]!;
    expect(vote.outcome).toBe(fact.outcome);
    expect(vote.sourceUrls).toContain(fact.resultSource);
    expect(reviewedCongressFact({...row,subject:'Otro acto'})).toBeUndefined();
  }
  const procedural=rows.find(row=>reviewedCongressFact(row)?.law);
  expect(reviewedCongressFact({...procedural!,subject:'Tramitación como Proyecto de Ley '+procedural!.subject})).toBeUndefined();
  const commission=matched.find(row=>reviewedCongressFact(row)?.tallies);
  expect(reviewedCongressFact({...commission!,tallies:{...commission!.tallies,for:0}})).toBeUndefined();
});

it('conserva una divergencia documentada sin alterar recuentos',()=>{
  const rows=parseCongressYear(JSON.parse(readFileSync('public/data/congress/2021.json','utf8')),'2021');
  const row=rows.find(row=>row.url.includes('/Sesion085/20210318/Votacion002/'))!;
  expect(row.tallies.abstentions).toBe(149);
  const exp=explainCongressRecord(row);
  expect(exp.detailPending).toBe(true);
  expect(exp.detailReason).toContain('150 abstenciones');
  expect(exp.fact).toBeUndefined();
});

it('distingue la devolución conjunta, el decreto completo y las enmiendas presentadas del bloque votado', () => {
  const years = ['2022', '2023', '2024', '2025'];
  const rows = years.flatMap(year => parseCongressYear(JSON.parse(readFileSync('public/data/congress/' + year + '.json', 'utf8')), year));
  const votes = congressVotes([], undefined, rows);
  const jornada = votes.find(vote => vote.identity === 'congreso-15-20250910-s130-v10')!;
  expect(jornada.explanation?.summary).toContain('votó juntas tres enmiendas');
  expect(jornada.explanation?.summary).toContain('No se votó el articulado');
  expect(jornada.explanation?.sources.some(url => url.includes('BOCG-15-A-58-2.CODI.'))).toBe(true);
  expect(jornada.tallies).toMatchObject({ for: 178, against: 170, abstentions: 0 });
  const decreto = votes.find(vote => vote.identity === 'congreso-15-20240110-s15-v3')!;
  expect(decreto.explanation?.fact?.proposal).toContain('en su conjunto');
  expect(decreto.explanation?.fact?.proposal).toContain('no se votó por separado');
  expect(decreto.explanation?.detailPending).toBe(true);
  expect(decreto.explanation?.fact?.resultSource).toContain('BOE-A-2024-664');
  const clinicas = votes.find(vote => vote.identity === 'congreso-14-20220203-s149-v2')!;
  expect(clinicas.explanation?.fact?.proposal).toContain('no que todas se incluyeran en el bloque votado');
  expect(clinicas.explanation?.detailPending).toBe(true);
  expect(clinicas.tallies).toMatchObject({ for: 144, against: 205, abstentions: 0 });
  const financiero = votes.find(vote => vote.identity === 'congreso-14-20230518-s262-v2')!;
  expect(financiero.explanation?.detailPending).toBe(true);
});


it('recupera precisiones de eutanasia sin cerrar el bloque ni confundirlo con la votación final', () => {
  const rows = parseCongressYear(JSON.parse(readFileSync('public/data/congress/2021.json', 'utf8')), '2021');
  const votes = congressVotes([], undefined, rows);
  const block = votes.find(vote => vote.identity === 'congreso-14-20210318-s85-v1')!;
  const finalVote = votes.find(vote => vote.identity === 'congreso-14-20210318-s85-v12')!;
  expect(block.tallies).toMatchObject({ for: 198, against: 142, abstentions: 2 });
  expect(finalVote.tallies).toMatchObject({ for: 202, against: 141, abstentions: 2 });
  expect(block.explanation?.fact?.proposal).toContain('artículo 6.4');
  expect(block.explanation?.fact?.proposal).toContain('desde la primera solicitud');
  expect(block.explanation?.fact?.proposal).toContain('desde la segunda solicitud');
  expect(block.explanation?.fact?.proposal).toContain('24 horas');
  expect(block.explanation?.detailPending).toBe(true);
  expect(block.explanation?.fact?.contentPending).toBe(true);
  expect(block.explanation?.sources).toContain('https://www.congreso.es/public_oficiales/L14/CONG/BOCG/B/BOCG-14-B-46-8.PDF#page=2');
  expect(block.explanation?.fact?.consequence).toContain('otra votación');
});

it('añade el localizador de la convalidación del RDL 7/2023 y mantiene el BOE y las carencias', () => {
  const rows = parseCongressYear(JSON.parse(readFileSync('public/data/congress/2024.json', 'utf8')), '2024');
  const vote = congressVotes([], undefined, rows).find(v => v.identity === 'congreso-15-20240110-s15-v3')!;
  expect(vote.explanation?.fact?.resultSource).toBe('https://www.boe.es/buscar/doc.php?id=BOE-A-2024-664');
  expect(vote.explanation?.sources).toContain('https://www.congreso.es/public_oficiales/L15/CONG/DS/PL/DSCD-15-PL-16.PDF#page=111');
  expect(vote.explanation?.fact?.proposal).toContain('en su conjunto');
  expect(vote.explanation?.fact?.consequence).toContain('norma posterior');
  expect(vote.explanation?.detailPending).toBe(true);
});

it('prepara el alcance estatal del RDL 36/2020 sin confundirlo con el trámite posterior', () => {
  const rows = parseCongressYear(JSON.parse(readFileSync('public/data/congress/2021.json', 'utf8')), '2021');
  const votes = congressVotes([], undefined, rows);
  const vote = votes.find(v => v.identity === 'congreso-14-20210128-s70-v3')!;
  const procedure = votes.find(v => v.identity === 'congreso-14-20210128-s70-v4')!;
  expect(vote.tallies).toMatchObject({ for: 170, against: 126, abstentions: 52 });
  expect(procedure.identity).not.toBe(vote.identity);
  const fact = vote.explanation?.fact;
  expect(fact?.proposal).toContain('sector público institucional estatal');
  expect(fact?.proposal).toContain('100.000 euros');
  expect(fact?.proposal).toContain('10.000 euros');
  expect(fact?.consequence).toContain('no por esta votación');
  expect(fact?.consequence).toContain('ni exime');
  expect(fact?.sources).toContain('https://www.boe.es/buscar/doc.php?id=BOE-A-2022-19403');
  expect(vote.explanation?.detailPending).toBe(false);
  expect(fact?.proposal).toContain('no el artículo 63 por separado');
  expect(fact?.consequence).toContain('No se certifica aquí la vigencia');
});

it('admite solo la convalidación del RDL 36/2020 y bloquea contradicciones esenciales', () => {
  const rows = parseCongressYear(JSON.parse(readFileSync('public/data/congress/2021.json','utf8')), '2021');
  const row = rows.find(item => item.url.includes('/Sesion070/20210128/Votacion003/'))!;
  const procedure = rows.find(item => item.url.includes('/Sesion070/20210128/Votacion004/'))!;
  expect(registerScope(row).state).toBe('included');
  expect(registerScope(procedure).state).toBe('excluded');
  expect(registerScope({...row,dossier:'130/000041'}).state).toBe('pending');
  expect(registerScope({...row,date:'2021-01-29'}).state).toBe('pending');
  expect(registerScope({...row,tallies:{...row.tallies,for:171}}).state).toBe('pending');
  expect(registerScope({...row,groups:row.groups.slice(1)}).state).toBe('pending');
  expect(registerScope({...row,groups:row.groups.map((group,index)=>index===0 ? {...group,tallies:{...group.tallies,for:null}} : group)}).state).toBe('pending');
  expect(registerScope({...row,groups:row.groups.map((group,index)=>index===0 ? {...group,tallies:{...group.tallies,for:-1}} : group)}).state).toBe('pending');
  expect(registerScope({...row,subject:procedure.subject}).state).toBe('excluded');
  const selection=publicCongressVotes([],undefined,rows);
  const vote=selection.votes.find(item=>item.identity==='congreso-14-20210128-s70-v3')!;
  expect(vote.id).toBe('congreso-14-20210128-s70-v3');
  expect(vote.aliases).toEqual(['congreso-14-20210128-s70-v3']);
  expect(vote.groups).toHaveLength(10);
  expect(selection.excluded.get('congreso-14-20210128-s70-v4')?.state).toBe('excluded');
  expect(citizenVoteTitle(vote)).toContain('Convalidación');
  expect(vote.topics).toContain('fiscales-y-economicos');
  expect(citizenVoteSummary(vote,[]).affected).toContain('beneficiarias');
  const legal=voteLegalStatus(vote)[0]!;
  expect(legal.status).toBe('scope-documented');
  expect(legal.dates.map(item=>item.date)).toEqual(['2020-12-31','2021-01-01','2021-01-28','2021-02-04','2022-11-24']);
  expect(legal.dates.every(item=>item.source?.startsWith('https://www.boe.es/'))).toBe(true);
  expect(legal.uncertainties?.join(' ')).toContain('no por esta votación');
  expect(voteLegalStatus({...vote,dossier:'130/000041'})[0]?.status).toBe('unknown');
});
