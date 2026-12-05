import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { newsCitizenSummary } from '../../src/data/news-citizen-summary';
import { citizenVoteSummary } from '../../src/data/citizen-vote-summary';
import { congressVotes } from '../../src/data/congress-votes';
import { buildNews, type NewsItem } from '../../src/data/news';
import type { ParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';

const inventory = JSON.parse(readFileSync('public/data/parliamentary/2026-12-04.3.json','utf8')) as ParliamentaryInventory;
const vote = congressVotes([],inventory).find(row => row.initiativeIds.includes('congreso-xv-121-000058'))!;
const summary = citizenVoteSummary(vote,inventory.initiatives);
const item = (kind: NewsItem['kind']): NewsItem => ({id:'test:'+kind,kind,date:'2026-12-05',title:'Ejemplo de prueba',description:'Hecho documentado.',voteId:vote.id,sources:[]});

describe('síntesis ciudadana de novedades',()=>{
  it('conserva el rechazo de la jornada propuesta y no lo convierte en ley',()=>{
    const result = newsCitizenSummary(item('vote'),summary);
    expect(result.affected?.text).toContain('por cuenta ajena');
    expect(result.consequence?.text).toContain('El proyecto quedó rechazado');
    expect(result.what).toBe(summary.proposal);
  });
  it('no atribuye el efecto de una votación relacionada a un hito del BOE',()=>{
    const result = newsCitizenSummary({...item('legal'),milestone:'Publicación en el BOE'},summary);
    expect(result.eventLabel).toBe('Publicación en el BOE');
    expect(result.affected?.label).toBe('Colectivos de la votación relacionada');
    expect(result.consequence).toBeUndefined();
    expect(result.notes.join(' ')).toContain('No se ha acreditado aquí el efecto concreto');
    expect(result.notes.join(' ')).toContain('No significa que todas');
  });
  it('muestra la medida acreditada como contexto y conserva su fuente y fecha',()=>{
    const measure = {title:'Medida de prueba',affected:'Colectivo de prueba',detail:'Texto de prueba',reviewedOn:'2026-12-04',sources:['https://www.boe.es/buscar/doc.php?id=BOE-A-2020-1']};
    const result = newsCitizenSummary({...item('legal'),milestone:'Derogación',measure},summary);
    expect(result.affected).toEqual({label:'Colectivos de la medida documentada',text:measure.affected});
    expect(result.consequence).toEqual({label:'Qué recoge la medida (contexto)',text:measure.detail});
    expect(result.sources).toEqual(measure.sources);
    expect(result.reviewedOn).toBe(measure.reviewedOn);
    expect(result.notes.join(' ')).toContain('no a una nueva comprobación');
  });
  it('no atribuye efectos jurídicos nuevos al archivo o las correcciones',()=>{
    for(const kind of ['historical','correction'] as const){
      const result = newsCitizenSummary(item(kind),summary);
      expect(result.consequence).toBeUndefined();
      expect(result.affected?.label).toBe('Colectivos de la votación relacionada');
    }
    expect(newsCitizenSummary(item('correction'),summary).notes.join(' ')).toContain('no una nueva decisión legislativa');
  });
  it('reconoce información no disponible sin inventar colectivos ni consecuencias',()=>{
    const result = newsCitizenSummary(item('vote'));
    expect(result.verification).toBe('pending');
    expect(result.affected).toBeUndefined();
    expect(result.consequence).toBeUndefined();
  });
  it('los hitos existentes conservan fuentes y una etiqueta de fecha específica',()=>{
    const events=buildNews({votes:congressVotes([],inventory),inventory,today:'2026-12-05',days:2600}).filter(event=>event.kind==='legal');
    expect(events.length).toBeGreaterThan(0);
    for(const event of events){
      expect(event.milestone).toBeTruthy();
      expect(event.sources.length).toBeGreaterThan(0);
      if(event.measure) expect(event.measure.sources.some(url=>new URL(url).hostname.endsWith('boe.es'))).toBe(true);
    }
  });
});
