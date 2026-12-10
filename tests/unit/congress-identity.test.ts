import { describe, expect, it } from 'vitest';
import { congressIdentity } from '../../shared/data/congress-identity.ts';
import { consolidateCongressRegister } from '../../automation/history/congress-register.ts';
import { congressVotes } from '../../src/data/congress-votes.ts';
import type { CongressRegisterVote } from '../../shared/data/congress-register.ts';
import type { Change, Vote } from '../../shared/model/catalog.ts';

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

it('solo acredita v20 para el legado de la reforma laboral y rechaza claves contradictorias', () => {
  const vote = { id: 'congreso-xiv-rdl-32-2021-convalidacion', date: '2022-02-03',
    legislature: 'XIV', session: 'sesion-149', number: 'convalidacion-130-000072' };
  const canonical = 'congreso-14-20220203-s149-v20';
  expect(congressIdentity(vote)).toBe(canonical);
  expect(congressIdentity({ ...vote, number: 'votacion-020' })).toBe(canonical);
  expect(congressIdentity({ ...vote, id: 'otro' })).toBeUndefined();
  expect(() => congressIdentity({ ...vote, number: 'votacion-021' })).toThrow('Identidad oficial incompatible');
  expect(() => congressIdentity({ ...vote, session: 'sesion-148', number: '20' })).toThrow('Identidad oficial incompatible');
  expect(() => congressIdentity({ ...vote, date: '2022-02-04' })).toThrow('Identidad oficial incompatible');
  expect(() => congressIdentity({ ...vote, urls: [
    'https://www.congreso.es/webpublica/opendata/votaciones/Leg14/Sesion149/20220203/Votacion021/VOT_20230303100601.json',
  ] })).toThrow('Identidad oficial incompatible');
});
