import type { CongressVote } from './congress-votes';
import type { ParliamentaryInitiative } from '../../shared/model/parliamentary-inventory.ts';
import type { ComparisonValue } from '../../shared/model/comparison.ts';
import { collectiveLabel } from './parliamentary';

type Quantity = Extract<ComparisonValue, { kind: 'quantity' }>;
type Comparison = { before: string; proposed: string; basis: string };
export type CitizenVoteSummary = {
  act: string;
  proposal: string;
  affected: string;
  outcome: string;
  consequence: string;
  context?: string;
  comparison?: Comparison;
};

const number = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 2 });
const units = { minute: 'h', hour: 'h', day: 'días', week: 'semanas', month: 'meses',
  year: 'años', 'eur-cent': '€', 'basis-point': 'puntos porcentuales', person: 'personas' };
function quantity(value: Quantity) {
  const scale = value.unit === 'minute' ? 60 : value.unit === 'eur-cent' || value.unit === 'basis-point' ? 100 : 1;
  return number.format(value.amount / scale) + ' ' + units[value.unit];
}
function comparison(row: ParliamentaryInitiative): Comparison | undefined {
  // A single, comparable and documented dimension avoids hiding conflicting collective scopes.
  if (row.effects.length !== 1) return undefined;
  const item = row.effects[0]?.comparison;
  if (!item || item.before.kind !== 'quantity' || item.proposed.kind !== 'quantity' ||
      item.before.unit !== item.proposed.unit || item.before.basis !== item.proposed.basis) return undefined;
  return { before: quantity(item.before), proposed: quantity(item.proposed), basis: item.before.basis };
}

export function citizenVoteSummary(vote: CongressVote, initiatives: readonly ParliamentaryInitiative[]): CitizenVoteSummary {
  const record = 'inventory' in vote.record ? vote.record.inventory : undefined;
  const registered = 'register' in vote.record ? vote.record.register : undefined;
  const verified = record && record.verification.status === 'verified' ? initiatives.filter(row =>
    row.verification.status === 'verified' && row.chamber === 'congress' && row.voteIds.includes(record.id)) : [];
  // The initiative-level consequence is only surfaced for an unambiguous linked act.
  const row = verified.length === 1 ? verified[0] : undefined;
  const explanation = vote.explanation;
  const outcome = registered?.byAssent === 'yes' && vote.outcome === 'approved' ? 'El acto fue aprobado por asentimiento.'
    : record?.stage === 'return-amendment' && vote.outcome === 'approved' ? 'El Congreso aprobó la devolución del proyecto.'
    : record?.stage === 'return-amendment' && vote.outcome === 'rejected' ? 'El Congreso rechazó la devolución del proyecto.'
    : vote.outcome === 'approved' ? 'Se aprobó el acto sometido a votación.'
    : vote.outcome === 'rejected' ? 'Se rechazó el acto sometido a votación.'
    : vote.outcome === 'other' ? 'El acto tiene otro resultado documentado.'
    : 'Consta el recuento disponible; la decisión formal requiere confirmación documental.';
  const affected = row?.collectiveIds.length ? row.collectiveIds.map(collectiveLabel).join(', ')
    : vote.changes.length ? [...new Set(vote.changes.flatMap(change => change.collectives))].join(', ') || 'Pendiente de identificar.'
    : 'Colectivos concretos pendientes de identificar documentalmente.';
  // A title, theme or numerical majority never establishes the legal effect of an amendment.
  const act = explanation?.summary ?? row?.summary?.text ?? vote.changes[0]?.summary ?? (vote.subject || vote.title);
  return {
    act,
    proposal: row?.proposed?.text ?? (explanation && !explanation.detailPending
      ? 'El contenido documentado se describe en «Qué se votó».'
      : 'La medida concreta o el texto íntegro del acto está pendiente de cotejo.'),
    affected,
    outcome,
    consequence: row?.resulting?.text ??
      (explanation?.scope.includes('no modifica por sí sola una ley')
        ? 'Esta petición parlamentaria no modifica por sí sola una ley. Su ejecución requiere comprobación independiente.'
        : 'No se puede determinar el cambio efectivo de derechos ni su vigencia solo a partir de este acto.'),
    context: row ? undefined : vote.changes.length ? 'Los colectivos indicados corresponden a las normas vinculadas; no acreditan el alcance completo de esta votación.' : undefined,
    comparison: row ? comparison(row) : undefined,
  };
}
