import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import NavigationNewsCount from '../../src/components/NavigationNewsCount';
import { consultVotes, parseReadingState, seenVoteIds, unreadVoteIds } from '../../src/data/unread-news';

const vote = (id: string, identity = id, aliases: string[] = []) => ({ id, identity, aliases });

describe('estado local de las novedades', () => {
  it('no cuenta el catálogo inicial ni un catálogo incompleto antes de establecer la referencia', () => {
    const initial = parseReadingState(null);
    const votes = [vote('antigua'), vote('reciente')];
    expect([...unreadVoteIds(initial, votes)]).toEqual([]);
    const base = consultVotes(initial, votes, true);
    expect(base.initialized).toBe(true);
    expect([...unreadVoteIds(base, votes)]).toEqual([]);
    expect([...unreadVoteIds(base, [...votes, vote('alta-historica')])]).toEqual(['alta-historica']);
  });

  it('conserva identidades ante correcciones o cambios de alias y no duplica un acto', () => {
    const original = vote('editorial');
    const base = consultVotes(parseReadingState(null), [original], true);
    const corrected = { ...original, reviewedOn: '2026-12-07', title: 'Título rectificado' };
    const rekeyed = vote('ruta-nueva', 'oficial', ['editorial']);
    const created = vote('incorporada', 'oficial-2');
    const duplicate = vote('otra-ruta', 'oficial-2');
    expect([...unreadVoteIds(base, [corrected, rekeyed, created, duplicate])]).toEqual(['incorporada']);
    const consulted = consultVotes(base, [created]);
    expect([...unreadVoteIds(consulted, [corrected, rekeyed, duplicate])]).toEqual([]);
  });

  it('no olvida una ficha consultada que desaparece temporalmente y tolera datos dañados', () => {
    const base = consultVotes(parseReadingState(null), [vote('retirada-temporal')], true);
    const restored = parseReadingState(JSON.stringify(base));
    expect([...unreadVoteIds(restored, [])]).toEqual([]);
    expect([...unreadVoteIds(restored, [vote('retirada-temporal')])]).toEqual([]);
    expect(parseReadingState('{')).toEqual({ initialized: false, consulted: [], seen: [] });
    expect(parseReadingState('{"initialized":true,"consulted":["voto",null,"voto","no válido"]}').consulted).toEqual(['voto']);
  });

  it('distingue las visitas reales de la referencia inicial y de estados anteriores sin detalle de visitas', () => {
    const original = vote('editorial');
    const other = vote('no-vista');
    const legacy = parseReadingState('{"initialized":true,"consulted":["editorial","no-vista"]}');
    const baseline = consultVotes(parseReadingState(null), [original, other], true);
    for (const state of [legacy, baseline]) {
      expect([...seenVoteIds(state, [original, other])]).toEqual([]);
      const after = consultVotes(state, [original]);
      const rekeyed = vote('ruta-nueva', 'oficial', ['editorial']);
      expect([...seenVoteIds(parseReadingState(JSON.stringify(after)), [rekeyed, other])]).toEqual(['ruta-nueva']);
      expect([...unreadVoteIds(after, [rekeyed, other])]).toEqual([]);
    }
  });

  it('limita el indicador visible a 99+ y mantiene el dato exacto y el aviso para el lector de pantalla', () => {
    const html = renderToStaticMarkup(createElement(NavigationNewsCount, { count: 122, partial: true }));
    expect(html).toContain('99+*');
    expect(html).toContain('Recuento parcial: 122 fichas nuevas sin consultar');
    expect(renderToStaticMarkup(createElement(NavigationNewsCount, { count: 1, partial: false }))).toContain('1 ficha nueva sin consultar');
  });
});
