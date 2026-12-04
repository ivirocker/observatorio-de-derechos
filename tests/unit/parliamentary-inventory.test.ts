import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';
import { generalCollectives, rightsTaxonomy, isSubcategory } from '../../shared/model/rights-taxonomy.ts';
import { classifyInitiative } from '../../shared/analysis/initiative-assessment.ts';

function candidate() {
  const data: unknown = JSON.parse(readFileSync(new URL('../../data/history/parliamentary/jornada-2025.json', import.meta.url), 'utf8'));
  return parseParliamentaryInventory(data);
}

describe('F11: taxonomía y expediente parlamentario independiente', () => {
  it('conserva los identificadores de v2 y admite 16 categorías y colectivos de los expedientes', () => {
    expect(Object.keys(rightsTaxonomy)).toHaveLength(16);
    expect(Object.keys(generalCollectives)).toHaveLength(27);
    for (const id of ['laboral', 'familia-y-conciliacion', 'pensiones', 'proteccion-social', 'vivienda', 'igualdad-y-no-discriminacion', 'derechos-ciudadanos']) {
      expect(Object.hasOwn(rightsTaxonomy, id)).toBe(true);
    }
    expect(isSubcategory('autonomos', 'cotizacion')).toBe(true);
    expect(isSubcategory('autonomos', 'despidos')).toBe(false);
  });

  it('valida el caso documental de jornada, sin norma promulgada', () => {
    const data = candidate();
    const row = data.initiatives[0]!;
    const vote = data.votes[0]!;
    expect(row.outcome).toBe('rejected');
    expect(vote.outcome).toBe('approved');
    expect(vote.stage).toBe('return-amendment');
    expect(vote.tallies).toMatchObject({ cast: 348, for: 178, against: 170, abstentions: 0, notCast: 2, other: null });
    expect(row.publication.date).toBeNull();
    expect(row.entryIntoForce.date).toBeNull();
    expect(classifyInitiative(row)).toEqual({ outcome: 'rejected', proposalResult: 'expansion-rejected', materialEffect: 'no-direct-effect' });
  });

  // Las mutaciones sintéticas de los casos siguientes existen exclusivamente en memoria de prueba.
  it('distingue restricción rechazada de ampliación efectiva', () => {
    const row = candidate().initiatives[0]!;
    row.effects[0]!.proposedDirection = 'restriction';
    expect(classifyInitiative(row)).toMatchObject({ proposalResult: 'restriction-rejected', materialEffect: 'no-direct-effect' });
    row.outcome = 'approved';
    row.legalStatus = 'in-force';
    row.effects[0]!.materialEffect = 'restriction';
    expect(classifyInitiative(row)).toMatchObject({ proposalResult: 'restriction-approved', materialEffect: 'restriction' });
  });

  it('distingue norma vigente de una aprobación aún no efectiva y de una moción', () => {
    const row = candidate().initiatives[0]!;
    row.outcome = 'approved';
    row.legalStatus = 'not-yet-effective';
    row.effects[0]!.materialEffect = 'expansion';
    expect(classifyInitiative(row)).toMatchObject({ proposalResult: 'expansion-approved', materialEffect: 'no-direct-effect' });
    row.legalStatus = 'in-force';
    expect(classifyInitiative(row).materialEffect).toBe('expansion');
    row.binding = 'non-binding';
    expect(classifyInitiative(row)).toMatchObject({ proposalResult: 'non-binding', materialEffect: 'no-direct-effect' });
  });

  it('mantiene incertidumbre y diferencia caducidad de derogación', () => {
    const row = candidate().initiatives[0]!;
    row.outcome = 'pending';
    expect(classifyInitiative(row).proposalResult).toBe('pending-proposal');
    row.verification.status = 'ambiguous';
    expect(classifyInitiative(row).materialEffect).toBe('undetermined');
    row.verification.status = 'verified';
    row.legalStatus = 'expired';
    expect(row.legalStatus).not.toBe('repealed');
  });

  it('rechaza recuentos incompatibles y conserva los nulos', () => {
    const data = candidate();
    data.votes[0]!.tallies.for = 400;
    expect(() => parseParliamentaryInventory(data)).toThrow(/recuento incompatible/);
    const valid = candidate();
    expect(valid.votes[0]!.tallies.other).toBeNull();
    expect(valid.votes[0]!.tallies.abstentions).toBe(0);
  });

  it('rechaza referencias huérfanas y duplicados', () => {
    const data = candidate();
    data.initiatives[0]!.voteIds = ['sin-vinculo'];
    expect(() => parseParliamentaryInventory(data)).toThrow(/vínculo de votación/);
    const duplicated = candidate();
    duplicated.votes.push(structuredClone(duplicated.votes[0]!));
    expect(() => parseParliamentaryInventory(duplicated)).toThrow(/duplicado/);
  });

  it('rechaza efectos directos ficticios y fechas de entrada en vigor inventadas', () => {
    const data = candidate();
    data.initiatives[0]!.effects[0]!.materialEffect = 'expansion';
    expect(() => parseParliamentaryInventory(data)).toThrow(/efecto material directo/);
    const invented = candidate();
    invented.initiatives[0]!.entryIntoForce = { state: 'known', date: '2025-09-11', evidenceIds: ['jornada-devolucion'], reason: null };
    expect(() => parseParliamentaryInventory(invented)).toThrow(/no promulgada/);
  });

  it('protege los recuentos por grupo y bloquea un desglose nominal sin revisión de reutilización', () => {
    const data = candidate();
    const vote = data.votes[0]!;
    vote.groups[0]!.tallies.for = 500;
    vote.groups[0]!.tallies.cast = 500;
    expect(() => parseParliamentaryInventory(data)).toThrow(/desglose supera/);

    const draft = candidate();
    draft.votes[0]!.individual = [{
      representativeId: 'representante-sintetico', name: 'Representante de prueba',
      groupId: null, partyId: null, direction: 'for', evidenceIds: ['jornada-voto'], affiliationEvidenceIds: [],
    }];
    expect(() => parseParliamentaryInventory(draft)).toThrow(/reutilización/);
  });

  it('exige afiliación acreditada y explicación de voto de devolución', () => {
    const data = candidate();
    const vote = data.votes[0]!;
    vote.parties.push({ id: 'partido-sintetico', tallies: { cast: null, for: null, against: null, abstentions: null, other: null, notCast: null }, evidenceIds: ['jornada-voto'], affiliationEvidenceIds: [] });
    expect(() => parseParliamentaryInventory(data)).toThrow(/falta evidencia/);
    const missing = candidate();
    missing.votes[0]!.forMeaning = null;
    expect(() => parseParliamentaryInventory(missing)).toThrow(/significado/);
  });
});
