import { describe, expect, it } from 'vitest';
import type { CongressVote } from '../../src/data/congress-votes';
import { voteEffectPreview } from '../../src/data/vote-effect-preview';
import { voteDecision } from '../../src/data/vote-decision';
import type { LegalStatusItem } from '../../src/data/vote-legal-status';

const vote = { outcome: 'approved', subject: 'Aprobación definitiva de proyecto', record: {} } as CongressVote;
const returned = { ...vote, subject: 'Enmiendas a la totalidad de devolución al proyecto de ley' } satisfies CongressVote;
const effective = {
  status: 'in-force', title: 'Norma vinculada', scope: 'Medida concreta', note: '', reviewedOn: '2026-12-06',
  sources: ['https://www.boe.es/buscar/doc.php?id=BOE-A-2021-4628'],
  dates: [{ label: 'Entrada en vigor general', date: '2021-06-25', verifiedInBoe: true }],
} satisfies LegalStatusItem;

describe('efecto documentado de la votación', () => {
  it('no confunde aprobar o rechazar la devolución con aprobar la ley', () => {
    expect(voteEffectPreview(returned, [effective])).toBe('El proyecto quedó rechazado; la legislación no cambió con este voto.');
    expect(voteEffectPreview({ ...returned, outcome: 'rejected' }, [])).toContain('no lo convirtió en ley');
  });
  it('no presenta como vigente un texto solo por su aprobación o publicación', () => {
    expect(voteEffectPreview(vote, [])).toMatch(/pendiente de verificar/);
    const publication = { label: 'Publicación en el BOE', date: '2021-06-24', verifiedInBoe: true };
    expect(voteEffectPreview(vote, [{ ...effective, status: 'unknown', dates: [publication] }])).not.toMatch(/en vigor desde/i);
    expect(voteEffectPreview(vote, [{ ...effective, status: 'repealed' }])).toMatch(/derogación/);
  });
  it('distingue el inicio verificado de la tramitación de una aprobación final', () => {
    const explanation = {
      summary: 'Contenido acreditado de la propuesta', scope: 'Inicio de tramitación, no aprobación definitiva.', detailPending: true, sources: [],
      fact: { outcome: 'approved', subject: '', heading: '', resultText: '', proposal: '', affected: '',
        consequence: 'x'.repeat(166), sources: [], resultSource: 'https://www.congreso.es/' },
    } satisfies NonNullable<CongressVote['explanation']>;
    expect(voteDecision({ ...vote, explanation })).toMatchObject({ outcome: 'approved', label: 'Tramitación iniciada' });
    expect(voteEffectPreview({ ...vote, explanation }, [])).toContain('este voto no cambió la ley');
    expect(voteDecision({ ...vote, explanation: { ...explanation, fact: undefined } }).label).toBe('Aprobada');
    expect(voteEffectPreview({ ...vote, explanation: { ...explanation, fact: undefined } }, [])).toMatch(/pendiente de verificar/);
  });
  it('usa la precisión jurídica específica antes de presentar la fecha general de una norma', () => {
    const effectSummary = 'El régimen del subsidio se aplicó desde el 1 de noviembre de 2024.';
    expect(voteEffectPreview(vote, [{ ...effective, effectSummary }])).toBe(effectSummary);
  });
  it('atribuye una fecha a la medida vinculada solo si el hito concreto está acreditado en el BOE', () => {
    expect(voteEffectPreview(vote, [effective])).toContain('en vigor desde el 25 de junio de 2021');
    expect(voteEffectPreview(vote, [{ ...effective, dates: [{ ...effective.dates[0]!, verifiedInBoe: false }] }])).not.toMatch(/en vigor desde/i);
    expect(voteEffectPreview(vote, [{ ...effective, status: 'partly-in-force' }])).not.toMatch(/en vigor desde/i);
    expect(voteEffectPreview(vote, [effective, { ...effective, status: 'unknown' }])).toMatch(/varias normas/);
  });
});
