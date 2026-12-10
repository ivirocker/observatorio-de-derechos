import { describe, expect, it } from 'vitest';
import { congressIdentity, validateCongressIdentities } from '../../shared/data/congress-identity.ts';
import { consolidateCongressRegister } from '../../automation/history/congress-register.ts';
import { congressVotes, publicCongressVotes } from '../../src/data/congress-votes.ts';
import type { CongressRegisterVote } from '../../shared/data/congress-register.ts';
import type { Change, Vote } from '../../shared/model/catalog.ts';
import type { Dataset, ParliamentaryVote } from '../../shared/model/dataset.ts';

const date = '2025-01-22';
const url = 'https://www.congreso.es/webpublica/opendata/votaciones/Leg15/Sesion089/20250122/Votacion001/VOT_20250122154424.json';
const record: CongressRegisterVote = { url, sha256: 'a'.repeat(64), date, title: 'Título oficial', subject: 'Objeto',
  heading: null, subsection: [], dossier: '130/000012', byAssent: 'no', retrievedOn: date,
  tallies: { for: 171, against: 177, abstentions: 1 }, groups: [] };
const second = { ...record, url: url.replace('Votacion001', 'Votacion002') };
const legacy: Vote = { id: 'editorial-voto', chamber: 'Congreso', legislature: 'XV', sessionKey: 'sesion-89',
  itemKey: 'votacion-001', date, total: 349, ...record.tallies, for: 171, against: 177, reference: 'acta', outcome: 'rejected' };
const change = { id: 'derecho', title: 'Explicación editorial', votes: [legacy] } as Change;

describe('identidad única de las votaciones del Congreso', () => {
  it('identifica el acto por legislatura, sesión, fecha y número, no por URL o título', () => {
    expect(congressIdentity({ id: 'otro', date, legislature: 'XV', session: '089', number: '001' }))
      .toBe('congreso-15-20250122-s89-v1');
    expect(congressIdentity({ id: 'otro', date, legislature: 'XV', urls: [url.replace('.json', '.pdf') + '#page=1'] }))
      .toBe('congreso-15-20250122-s89-v1');
    expect(congressIdentity({ id: 'otro', date, legislature: 'XV' })).toBeUndefined();
  });

  it('repetir el lote no añade otra fila; dos números diferentes nunca se fusionan', () => {
    const revised = { ...record, url: url.replace('154424', '154425'), retrievedOn: '2025-01-23', title: 'Título corregido' };
    const merged = consolidateCongressRegister([record, second, revised, record]);
    expect(merged).toHaveLength(2);
    expect(merged.find(({ url }) => url === revised.url)?.title).toBe('Título corregido');
    expect(consolidateCongressRegister(merged)).toEqual(merged);
    expect(() => consolidateCongressRegister([record, { ...record, tallies: { ...record.tallies, for: 172 } }])).toThrow('incompatibles');
  });

  it('conserva los nombres editoriales de grupos y sus fuentes al ampliar el desglose', () => {
    const editorialGroup = { name: 'Grupo Parlamentario Vasco (EAJ-PNV)', parties: ['EAJ-PNV'],
      for: 1, against: 0, abstentions: 0, references: ['acta'], affiliationReferences: [] };
    const withGroup = { ...change, votes: [{ ...legacy, groups: [editorialGroup] }] };
    const official = { ...record, groups: [
      { label: 'GV (EAJ-PNV)', tallies: { for: 1, against: 0, abstentions: 0 } },
      { label: 'GS', tallies: { for: 170, against: 177, abstentions: 1 } },
    ] };
    const row = congressVotes([withGroup], undefined, [official],
      [{ id: 'acta', url: url.replace('.json', '.pdf'), title: 'Acta', institution: 'Congreso', locator: '1' }])[0];
    expect(row?.groups.find(({ label }) => label === editorialGroup.name)?.sources).toContain(url);
  });

  it('fusiona la ficha editorial y el registro, conserva enlaces y resultados y no fusiona votos distintos', () => {
    const rows = congressVotes([change], undefined, [record, second, record]);
    expect(rows).toHaveLength(2);
    const row = rows.find(({ id }) => id === legacy.id);
    expect(row?.title).toBe(change.title);
    expect(row?.outcome).toBe('rejected');
    expect(row?.changes).toEqual([change]);
    expect(row?.aliases).toContain('congreso-15-20250122-s89-v1');
    expect(row?.sourceUrls).toContain(url);
    expect(congressVotes([change], undefined, [record, second])).toEqual(rows);
  });
});

describe('P0: identidad documentada de la convalidación del RDL 32/2021', () => {
  const id = 'congreso-xiv-rdl-32-2021-convalidacion';
  const officialId = 'congreso-14-20220203-s149-v20';
  const proceduralId = 'congreso-14-20220203-s149-v21';
  const heldOn = '2022-02-03';
  const session = 'sesion-149';
  const itemKey = 'convalidacion-130-000072';
  const identity = { id, date: heldOn, legislature: 'xiv', session, number: itemKey };
  const yes = { for: 175, against: 174, abstentions: 0 };
  // Muestra normalizada de los dos actos acreditados; no es una copia de los JSON originales.
  const official: CongressRegisterVote = {
    ...record, date: heldOn, retrievedOn: '2026-12-10', dossier: '130/000072',
    url: 'https://www.congreso.es/webpublica/opendata/votaciones/Leg14/Sesion149/20220203/Votacion020/VOT_20230303100559.json',
    sha256: '531a0f763eb34551aeeebbba486e307c99d5108ab68ff3a4de85e63226bc5d3b',
    title: 'Convalidación o derogación de Reales Decretos-leyes',
    heading: 'Convalidación o derogación de Reales Decretos-leyes',
    subject: 'Real Decreto-ley 32/2021 sobre la reforma laboral', tallies: yes,
  };
  const procedural: CongressRegisterVote = {
    ...official,
    url: 'https://www.congreso.es/webpublica/opendata/votaciones/Leg14/Sesion149/20220203/Votacion021/VOT_20230303100601.json',
    sha256: '812d0741a98b8e0a4f561a2440211e35425738af72c32f27a27938b93c0f7f56',
    subject: 'Tramitación como proyecto de ley por el procedimiento de urgencia del Real Decreto-ley 32/2021',
    tallies: { for: 174, against: 175, abstentions: 0 },
  };
  const storedVote: ParliamentaryVote = {
    id, chamber: 'congress', legislature: 'xiv', heldOn, sessionKey: session, itemKey,
    subject: 'Convalidación del Real Decreto-ley 32/2021 sobre la reforma laboral',
    stage: 'ratification', outcome: 'approved', tallies: { ...yes, cast: 349, other: null },
    verification: { status: 'verified', reviewedOn: '2026-12-02', evidenceIds: ['expediente'] },
    breakdowns: [],
  };
  const dataset = (votes: ParliamentaryVote[] = [storedVote]): Dataset => ({
    manifest: { schemaVersion: 2, dataVersion: '2026-12-03.3', previousDataVersion: null,
      scopeStart: '2020-01-01', reviewedOn: '2026-12-03', coverage: 'pilot', changeYears: [] },
    tables: { schemaVersion: 2, dataVersion: '2026-12-03.3', evidence: [], laws: [], articles: [],
      versions: [], votes, parties: [], groups: [], collectives: [], categories: [] },
    shards: [],
    history: { schemaVersion: 2, dataVersion: '2026-12-03.3', updates: [], corrections: [], coverage: [] },
  });

  it('resuelve exclusivamente el legado acreditado y mantiene v21 como acto distinto', () => {
    expect(congressIdentity(identity)).toBe(officialId);
    expect(congressIdentity({ ...identity, legislature: '14', number: 'votacion-020', urls: [official.url] })).toBe(officialId);
    expect(congressIdentity({ ...identity, id: 'otro-legado' })).toBeUndefined();
    expect(congressIdentity({ ...identity, id: 'otro-legado', urls: [procedural.url] })).toBe(proceduralId);
    expect(() => validateCongressIdentities(dataset(), null, [official, procedural])).not.toThrow();
  });

  it('rechaza claves explícitas contradictorias incluso si también hay una clave válida', () => {
    expect(() => congressIdentity({ ...identity, number: 'votacion-021' })).toThrow('contradictoria');
    expect(() => congressIdentity({ ...identity, urls: [official.url, procedural.url] })).toThrow('contradictoria');
    expect(() => congressIdentity({ ...identity, number: '20', urls: [procedural.url] })).toThrow('contradictoria');
    expect(() => congressIdentity({ ...identity, date: '2022-02-04' })).toThrow('contradictoria');
    expect(() => congressIdentity({ ...identity, legislature: 'xv' })).toThrow('contradictoria');
    expect(() => congressIdentity({ ...identity, session: 'sesion-150' })).toThrow('contradictoria');
    expect(() => validateCongressIdentities(dataset([{ ...storedVote, itemKey: 'votacion-021' }]), null, [official])).toThrow('contradictoria');
  });

  it('conserva los bloqueos ante duplicados, recuentos incompatibles y legados sin cotejo', () => {
    expect(() => validateCongressIdentities(dataset(), null, [official, official])).toThrow('duplicada');
    expect(() => validateCongressIdentities(dataset([storedVote, { ...storedVote }]), null, [official])).toThrow('duplicada');
    expect(() => validateCongressIdentities(dataset(), null, [{ ...official, tallies: procedural.tallies }])).toThrow('incompatibles');
    expect(() => validateCongressIdentities(dataset([{ ...storedVote, id: 'legado-no-acreditado' }]), null, [official])).toThrow('pendiente de cotejo');
  });

  it('mantiene la ficha editorial, su ID público y alias; no publica el trámite auxiliar', () => {
    const vote: Vote = { id, chamber: 'Congreso', legislature: 'XIV', sessionKey: session,
      itemKey, date: heldOn, total: 349, ...yes, stage: 'ratification', outcome: 'approved',
      subject: storedVote.subject, reference: 'expediente' };
    const editorial = { ...change, id: 'reforma-laboral', title: 'Reforma laboral',
      votes: [vote], verification: 'verificado-documentalmente', affectedArticles: ['Artículo 15'],
      collectives: ['Trabajadores'] } as Change;
    const rows = congressVotes([editorial], undefined, [official, procedural]);
    expect(rows).toHaveLength(2);
    const reconciled = rows.find(row => row.id === id);
    expect(reconciled).toMatchObject({ id, identity: officialId, title: editorial.title,
      outcome: 'approved', tallies: yes, changes: [editorial] });
    expect(reconciled?.aliases).toEqual([id, officialId]);
    expect(reconciled?.sourceUrls).toContain(official.url);
    expect(reconciled?.aliases).not.toContain(proceduralId);
    expect(rows.find(row => row.id === proceduralId)?.aliases).toEqual([proceduralId]);
    const published = publicCongressVotes([editorial], undefined, [official, procedural]);
    expect(published.votes.map(row => row.id)).toEqual([id]);
    expect(published.excluded.get(proceduralId)?.state).toBe('excluded');
    expect(publicCongressVotes([editorial], undefined, [official, procedural])).toEqual(published);
  });
});
