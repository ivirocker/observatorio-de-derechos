import { readFileSync } from 'node:fs';
import { reviewedCongressFact,reviewedCongressFacts } from '../../shared/data/reviewed-congress-facts.ts';
import { congressVotes } from '../../src/data/congress-votes';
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

it('enlaza el texto de las devoluciones y acota la enmienda cotejada de eutanasia', () => {
  const rows = ['2021','2025'].flatMap(y => parseCongressYear(JSON.parse(readFileSync('public/data/congress/'+y+'.json','utf8')), y));
  const votes = congressVotes([],undefined,rows);
  const jornada = votes.find(v=>v.identity==='congreso-15-20250910-s130-v10')!;
  const bloque = votes.find(v=>v.identity==='congreso-14-20210318-s85-v1')!;
  expect(jornada.explanation?.sources.some(url=>url.includes('BOCG-15-A-58-2'))).toBe(true);
  expect(jornada.explanation?.summary).toContain('tres enmiendas de devolución');
  expect(bloque.explanation?.fact?.proposal).toContain('artículo 6.4');
  expect(bloque.explanation?.fact?.proposal).toContain('24 horas');
  expect(bloque.explanation?.fact?.proposal).toContain('desde la primera solicitud');
  expect(bloque.explanation?.sources.some(url=>url.includes('46-9.PDF#page=7'))).toBe(true);
  expect(bloque.explanation?.sources.some(url=>url.includes('46-8.PDF#page=2'))).toBe(true);
  expect(bloque.explanation?.detailPending).toBe(true);
});


it('separa el trámite de Comisión del Pleno y el voto al decreto completo de sus medidas',()=>{
  const rows=['2022','2024'].flatMap(y=>parseCongressYear(JSON.parse(readFileSync('public/data/congress/'+y+'.json','utf8')),y));
  const votes=congressVotes([],undefined,rows);
  const clinic=votes.find(v=>v.identity==='congreso-14-20220203-s149-v2');
  const rdl=votes.find(v=>v.identity==='congreso-15-20240110-s15-v3');
  expect(clinic?.explanation?.detailPending).toBe(true);
  expect(clinic?.explanation?.detailReason).toContain('cuáles se mantenían para el Pleno');
  expect(clinic?.explanation?.sources.some(url=>url.includes('DSCD-14-CO-577.PDF#page=19'))).toBe(true);
  expect(rdl?.explanation?.fact?.proposal).toContain('el conjunto del decreto');
  expect(rdl?.explanation?.sources.some(url=>url.includes('DSCD-15-PL-16.PDF#page=111'))).toBe(true);
});
