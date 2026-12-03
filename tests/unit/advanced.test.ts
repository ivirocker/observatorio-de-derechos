import { describe, expect, it } from 'vitest';
import type { Change, Evidence } from '../../shared/model/catalog.ts';
import { parseRadar } from '../../shared/model/radar.ts';
import { explainFor } from '../../src/data/assistant';
import { correctionDraft, correctionMailto, editorialAddress } from '../../src/data/corrections';
import { loadTopics } from '../../src/data/preferences';
import { dateFilterError, filterChanges, filtersFrom, searchIndex } from '../../src/data/views';

const source: Evidence = {
  id: 'publicacion', institution: 'BOE', title: 'Ley 20/2020 sobre prestación de vivienda',
  locator: 'Artículo 156', url: 'https://www.boe.es/buscar/doc.php?id=BOE-A-2020-123',
};
const change: Change = {
  id: 'prueba', title: 'Protección de una prestación', category: 'Vivienda', collectives: ['Inquilinos'],
  legalReference: 'BOE-A-2020-123', affectedArticles: ['Artículo 156'], jurisdiction: 'España', responsibleInstitution: 'Cortes Generales',
  approvedOn: '2020-05-01', publishedOn: '2020-06-01', effectiveOn: '2020-06-15', reviewedOn: '2026-12-01',
  summary: 'Se extiende el plazo de acceso.', verification: 'verificado-documentalmente', validity: 'Vigente en la fecha de revisión',
  before: { text: 'Antes se exigían seis meses de espera.', references: [source.id] },
  after: { text: 'Se reduce el plazo a tres meses.', references: [source.id] },
  impactEffects: [], impactNote: '', votes: [], references: [source.id],
  assessment: {
    classification: 'Ganancia', interpretation: 'delimited', justification: 'Se reduce la espera.', evidenceIds: [source.id],
    byCollective: [{ collectiveId: 'inquilinos', name: 'Inquilinos', classification: 'Ganancia', interpretation: 'delimited',
      justification: 'Se reduce la espera.', evidenceIds: [source.id], effectIds: ['plazo'] }],
  },
  scopedImpacts: [{ id: 'plazo', collectives: ['Inquilinos'], status: 'Verificado', documentaryStatus: 'verified', direction: 'Ampliación',
    explanation: 'La espera pasa a tres meses.', references: [source.id], method: 'editorial', comparison: null }],
};

describe('consultas avanzadas', () => {
  it('combina palabras, frase exacta, fuente, categoría, fechas y clasificación', () => {
    const index = searchIndex([change], [source]);
    const filters = filtersFrom(new URLSearchParams({
      q: 'ley "tres meses" art. 156', from: '2020-06-01', to: '2020-06-01', category: 'Vivienda', impact: 'Ganancia',
    }));
    expect(filterChanges([change], filters, index)).toEqual([change]);
    expect(filterChanges([change], { ...filters, q: '"meses tres"' }, index)).toEqual([]);
    expect(filterChanges([change], { ...filters, from: '2020-06-02' }, index)).toEqual([]);
    expect(filterChanges([change], { ...filters, party: 'Partido sin afiliación' }, index)).toEqual([]);
    expect(dateFilterError({ from: '2024-02-31', to: '' })).toContain('fechas válidas');
  });

  it('responde exclusivamente sobre el colectivo elegido y retiene la evidencia oficial', () => {
    expect(explainFor(change, 'inquilinos', [source])).toMatchObject({
      status: 'documented', label: 'Ganancia', references: [source], effects: [{ id: 'plazo' }],
    });
    expect(explainFor(change, 'inventado', [source])).toMatchObject({ status: 'pending' });
    expect(explainFor(change, 'inquilinos', [])).toMatchObject({ status: 'pending' });
  });

  it('sanea preferencias locales y admite fallos de lectura', () => {
    expect(loadTopics({ getItem: () => '["Vivienda","Vivienda",null,4,"Pensiones"]' })).toEqual(['Vivienda', 'Pensiones']);
    expect(loadTopics({ getItem() { throw new Error('inaccesible'); } })).toEqual([]);
  });

  it('prepara correo sin permitir destinos o encabezados inyectados', () => {
    const draft = correctionDraft({ version: '2026-12-03.1', reference: change.legalReference, title: change.title,
      issue: 'Revisar el objeto del voto.', evidence: source.url, topic: 'Votación' });
    expect(draft.body).toContain(change.legalReference);
    expect(editorialAddress('avisos@example.org?bcc=otro@example.org')).toBeNull();
    expect(correctionMailto(null, draft)).toBeNull();
    const url = new URL(correctionMailto('avisos@example.org', draft)!);
    expect(url.searchParams.get('body')).toBe(draft.body);
    expect(url.searchParams.get('bcc')).toBeNull();
    expect(() => correctionDraft({ version: '1', issue: 'Description extensa', evidence: 'https://user:pass@boe.es', topic: 'Votación' })).toThrow('HTTPS');
  });

  it('valida la procedencia oficial, fecha y referencia del expediente del radar', () => {
    const proposal = { legislature: 'XV', dossier: '121/000106', title: 'Proyecto', phase: 'Enmiendas',
      phaseOn: '2026-07-27',
      url: 'https://www.congreso.es/es/proyectos-de-ley?_iniciativas_id=121%2F000106&_iniciativas_legislatura=XV&_iniciativas_mode=mostrarDetalle' };
    const radar = { schemaVersion: 1, reviewedOn: '2026-12-03', proposals: [proposal] };
    expect(parseRadar(radar).proposals).toHaveLength(1);
    expect(() => parseRadar({ ...radar, proposals: [{ ...proposal, dossier: '121/000109' }] })).toThrow('procedencia oficial');
    expect(() => parseRadar({ ...radar, proposals: [{ ...proposal, phaseOn: '2026-12-04' }] })).toThrow('fecha de fase');
    expect(() => parseRadar({ ...radar, proposals: [{ ...proposal, dissolution: { date: '2026-10-06',
      decreeUrl: 'https://example.org/buscar/doc.php', ruleUrl: 'https://www.boe.es/buscar/act.php?id=BOE-A-1982-5196#a207',
    } }] })).toThrow('La caducidad exige');
  });
});
