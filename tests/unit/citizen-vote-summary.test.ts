import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { congressVotes } from '../../src/data/congress-votes';
import { citizenVoteSummary } from '../../src/data/citizen-vote-summary';
import type { ParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';
import { parseCongressYear } from '../../shared/data/congress-register.ts';

const inventory = JSON.parse(readFileSync('public/data/parliamentary/2026-12-04.3.json', 'utf8')) as ParliamentaryInventory;
describe('resumen ciudadano', () => {
  it('distingue la devolución de jornada, la propuesta y su efecto', () => {
    const vote = congressVotes([], inventory).find(row => row.initiativeIds.includes('congreso-xv-121-000058'))!;
    const summary = citizenVoteSummary(vote, inventory.initiatives);
    expect(summary.outcome).toContain('aprobó la devolución');
    expect(summary.consequence).toContain('impidió');
    expect(summary.affected).toBe('Trabajadores por cuenta ajena');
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
      parseCongressYear(JSON.parse(readFileSync('public/data/congress/' + year + '.json', 'utf8')), year));
    const votes = congressVotes([], undefined, rows);
    for (const vote of votes) {
      const summary = citizenVoteSummary(vote, []);
      expect(summary.act.length).toBeGreaterThan(0);
      expect(summary.affected).toContain('pendientes');
      expect(summary.comparison).toBeUndefined();
      if (vote.outcome === 'unknown') expect(summary.outcome).toContain('requiere confirmación');
    }
  });
  it('muestra la consecuencia documentada de una moción sin atribuirle vigencia', () => {
    const vote = congressVotes([], inventory).find(row => row.initiativeIds.includes('congreso-xv-173-000073'))!;
    expect(citizenVoteSummary(vote, inventory.initiatives).consequence).toContain('por sí sola no concede financiación');
  });
});
