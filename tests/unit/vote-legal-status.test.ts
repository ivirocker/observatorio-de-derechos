import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { ParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';
import { congressVotes } from '../../src/data/congress-votes';
import { voteLegalStatus } from '../../src/data/vote-legal-status';
import { parseCongressYear } from '../../shared/data/congress-register.ts';

const inventory = JSON.parse(readFileSync('public/data/parliamentary/2026-12-04.3.json','utf8')) as ParliamentaryInventory;
const votes = congressVotes([],inventory);
const get = (id: string, data = inventory) => voteLegalStatus(votes.find(vote => vote.id === id)!,data)[0]!;
describe('estado jurídico separado del resultado parlamentario', () => {
  it('distingue devolución, derogación, aprobación con alcance documentado y moción', () => {
    expect(get('congreso-xv-130-10').status).toBe('rejected');
    expect(get('congreso-xv-89-1').status).toBe('repealed');
    expect(get('congreso-xv-89-1').dates).toContainEqual({label:'Derogación',date:'2025-01-23',source:'https://www.boe.es/buscar/doc.php?id=BOE-A-2025-1136'});
    expect(get('congreso-xv-91-12').status).toBe('scope-documented');
    expect(get('congreso-xv-91-12').dates).toContainEqual({label:'Inicio de efectos económicos',date:'2025-01-01',source:'https://www.boe.es/buscar/doc.php?id=BOE-A-2025-1560'});
    expect(get('congreso-xv-91-3').status).toBe('non-binding');
  });
  it('distingue convalidación y caducidad posterior del proyecto de autónomos', () => {
    expect(get('congreso-xiv-196-2').status).toBe('in-force');
    expect(get('congreso-xiv-196-3').status).toBe('lapsed');
    expect(get('congreso-xiv-196-3').scope).toContain('121/000119');
  });
  it('no eleva un recuento o una afirmación sin hitos a situación acreditada', () => {
    const rows = parseCongressYear(JSON.parse(readFileSync('public/data/congress/2026.json','utf8')),'2026');
    expect(voteLegalStatus(congressVotes([],undefined,rows)[0]!)[0]!.status).toBe('unknown');
    expect(get('congreso-xv-89-1',{...inventory,evidence:[]}).status).toBe('unknown');
    expect(get('congreso-xiv-196-2',{...inventory,initiatives:inventory.initiatives.map(row => ({...row,verification:{...row.verification,status:'pending' as const}}))}).status).toBe('unknown');
  });
});
