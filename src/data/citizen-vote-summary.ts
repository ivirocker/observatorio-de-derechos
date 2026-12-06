import { documentedInitiative } from './documented-initiative';
import { isProjectReturn, voteDecision } from './vote-decision';
import { citizenVoteTitle } from './citizen-vote-title';
import type { CongressVote } from './congress-votes';
import type { ParliamentaryInitiative } from '../../shared/model/parliamentary-inventory.ts';
import type { ComparisonValue } from '../../shared/model/comparison.ts';
import { collectiveLabel } from './parliamentary';
import { readableSourceUrl } from './readable-sources';
import { reviewedVoteCollectives } from './reviewed-vote-collectives';
import { reviewedVoteMeasure } from './reviewed-vote-measures';

type Quantity = Extract<ComparisonValue, { kind: 'quantity' }>;
type Comparison = { before: string; proposed: string; basis: string; result?: string; sources?: readonly string[] };
export type CitizenVoteSummary = {
  act: string;
  proposal: string;
  affected: string;
  outcome: string;
  consequence: string;
  context?: string;
  affectedSource?: string;
  scope?: string;
  verification: { level: 'documented' | 'partial' | 'pending'; label: string; detail: string };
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


export function citizenExplanationLevel(vote: CongressVote, initiatives: readonly ParliamentaryInitiative[]): CitizenVoteSummary['verification']['level'] {
  const row = documentedInitiative(vote,initiatives);
  if (row && row.proposed && row.resulting && vote.outcome !== 'unknown') return 'documented';
  return vote.explanation && (vote.explanation.fact?.outcome === vote.outcome || !vote.explanation.detailPending) ? 'partial' : 'pending';
}

export function citizenVoteSummary(vote: CongressVote, initiatives: readonly ParliamentaryInitiative[]): CitizenVoteSummary {
  const record = 'inventory' in vote.record ? vote.record.inventory : undefined;
  const registered = 'register' in vote.record ? vote.record.register : undefined;
  const row = documentedInitiative(vote, initiatives);
  const explanation = vote.explanation;
  const fact = explanation?.fact?.outcome === vote.outcome ? explanation?.fact : undefined;
  const scope = explanation?.scope ?? '';
  const isReturn = isProjectReturn(vote);
  const isRatification = record?.stage === 'ratification' || scope.startsWith('Convalidación de un decreto-ley');
  const isBillProcedure = (record?.stage === 'procedural' && /tramitaci[oó]n como proyecto de ley/i.test(record.subject)) || scope.startsWith('Tramitación urgente como ley');
  const isMotion = row?.binding === 'non-binding' || scope.includes('no modifica por sí sola una ley');
  const isConsideration = scope.startsWith('Inicio de tramitación');
  const isAmendment = record?.stage === 'partial' || scope.startsWith('Votación de cambios concretos');
  const approved = vote.outcome === 'approved';
  const decided = approved || vote.outcome === 'rejected';
  const verb = approved ? 'aprobó' : 'rechazó';
  const outcome = registered?.byAssent === 'yes' && approved ? 'El acto fue aprobado por asentimiento.'
    : !decided ? vote.outcome === 'other' ? 'El acto tiene otro resultado documentado.'
      : 'Consta el recuento disponible; la decisión formal requiere confirmación documental.'
    : isReturn ? 'El Congreso ' + verb + ' la devolución del proyecto.'
    : isRatification ? approved ? 'El Congreso convalidó el real decreto-ley.' : 'El Congreso rechazó la convalidación del real decreto-ley.'
    : isBillProcedure ? 'El Congreso ' + verb + ' tramitar el decreto-ley como proyecto de ley.'
    : isMotion ? 'El Congreso ' + verb + ' la petición sometida a votación.'
    : isConsideration ? 'El Congreso ' + verb + ' iniciar la tramitación de la propuesta.'
    : isAmendment ? 'El Congreso ' + verb + ' los cambios sometidos a esta votación.'
    : 'El Congreso ' + verb + ' el texto o la decisión sometida a esta votación.';
  // The official identity survives reconciliations with the catalogue and verified initiatives.
  const review = vote.identity ? reviewedVoteCollectives[vote.identity] : undefined;
  const factAffected = explanation?.fact;
  const affected = review?.text
    ?? (row?.collectiveIds.length ? row.collectiveIds.map(collectiveLabel).join(', ') : undefined)
    ?? factAffected?.affected
    ?? ([...new Set(vote.changes.flatMap(change => change.collectives))].join(', ') || 'Colectivos concretos pendientes de identificar documentalmente.');
  const context = review?.scope === 'apartado' ? 'Se muestra el alcance general. Falta confirmar los colectivos de este apartado concreto.'
    : review?.scope === 'enmienda' ? 'Se muestra el alcance general del expediente. Falta confirmar los colectivos de las enmiendas exactas.'
    : review?.scope === 'decreto' ? 'El voto era sobre el decreto completo. Los requisitos dependían de cada medida.'
    : review?.scope === 'trámite' ? 'El trámite no cambió por sí mismo los derechos de estos colectivos.'
    : review || row ? undefined
    : factAffected?.contentPending ? 'La documentación es parcial. El alcance concreto puede requerir cotejar el texto íntegro del acto.'
    : !factAffected && vote.changes.length ? 'Los colectivos indicados corresponden a las normas vinculadas. No acreditan el alcance completo de esta votación.'
    : undefined;
  const affectedSource = review || factAffected
    ? readableSourceUrl(review?.source ?? factAffected?.sources[0] ?? factAffected?.resultSource)
      ?? readableSourceUrl(vote.sessionUrl)
    : undefined;
  // Use one clear statement about the act, leaving the measure and subsequent effect to separate rows.
  const act = isReturn ? 'Se votó si devolver el proyecto al Gobierno, no la aprobación definitiva de la ley.'
    : row && isRatification ? 'Se votó si mantener el decreto-ley o rechazar su convalidación.'
    : row && isBillProcedure ? 'Se votó abrir una tramitación legislativa urgente, distinta de la convalidación del decreto.'
    : row && isMotion ? 'Se votó una petición parlamentaria no vinculante.'
    : explanation?.summary ?? row?.summary?.text ?? vote.changes[0]?.summary ?? (vote.subject || vote.title);
  const proposal = row?.proposed?.text ?? fact?.proposal ?? (explanation && !explanation.detailPending
    ? explanation.summary
    : explanation?.aiExcerpt
      ? 'Cita literal seleccionada por IA y cotejada con '+(explanation.aiExcerpt.source==='publication'?'la enmienda oficial':'el objeto oficial del expediente')+': «'+explanation.aiExcerpt.quote+'». El alcance completo sigue pendiente de revisión.'
      : explanation?.publicationExcerpt
      ? 'Extracto oficial de la enmienda: «'+explanation.publicationExcerpt.text+'». Su alcance completo sigue pendiente de cotejo.'
      : explanation?.initiativeObject && !isAmendment
        ? 'Objeto oficial del expediente: «'+explanation.initiativeObject+'». El texto exacto votado y sus efectos pueden requerir cotejo.'
        : explanation?.scope.startsWith('Inicio de tramitación') && registered
          ? 'Propuesta identificada en el título oficial: '+(registered.subject ?? registered.title)+'. Los requisitos y el texto íntegro siguen pendientes de cotejo.'
          : 'La medida concreta o el texto íntegro del acto está pendiente de cotejo.');
  const returnDecision = voteDecision(vote);
  const returnConsequence = returnDecision.outcome === 'rejected' && isReturn
    ? 'El proyecto quedó rechazado. Esta votación no modificó la legislación vigente.'
    : returnDecision.outcome === 'continues'
      ? 'El proyecto pudo seguir su tramitación. Esta votación no lo convirtió en ley.'
      : undefined;
  const consequence = (returnConsequence ? returnConsequence + (!row && !fact ? ' No se puede determinar el cambio efectivo de derechos ni la situación jurídica de otras medidas sin evidencia adicional.' : '') : undefined) ?? row?.resulting?.text ?? fact?.consequence ??
    (isMotion ? 'Esta petición parlamentaria no modifica por sí sola una ley. Su ejecución requiere comprobación independiente.'
      : isBillProcedure ? 'Este trámite no sustituye la convalidación ni modifica por sí solo el régimen del decreto. Falta documentar los hitos posteriores.'
      : 'No se puede determinar el cambio efectivo de derechos ni su vigencia solo a partir de este acto.');
  return {
    act, proposal, affected, outcome: row ? outcome : fact?.resultText ?? outcome, consequence,
    verification: citizenExplanationLevel(vote,initiatives) === 'documented'
      ? { level: 'documented', label: 'Resumen con respaldo documental', detail: 'Propuesta y consecuencia acreditadas en el expediente revisado. No garantiza una revisión de todas las medidas ni de su vigencia actual.' }
      : citizenExplanationLevel(vote,initiatives) === 'partial'
        ? { level: 'partial', label: 'Explicación parcialmente documentada', detail: fact ? fact.contentPending ? 'El resultado formal está acreditado, pero falta completar el contenido de la propuesta. Consulta el apartado de documentación pendiente.' : 'El resultado formal y el alcance histórico descrito están acreditados; la revisión de todos los artículos y de su vigencia actual puede estar pendiente.' : 'El asunto cuenta con una explicación editorial; puede faltar documentación sobre el alcance, el resultado formal o los efectos jurídicos.' }
        : { level: 'pending', label: 'Resumen pendiente de completar', detail: 'La información disponible identifica el acto, pero faltan comprobaciones de su contenido o efectos.' },
    scope: (row || fact) && isRatification ? 'La votación corresponde al decreto-ley completo. Este resumen se centra en la medida destacada en la ficha; los recuentos no son votos separados sobre esa medida.'
      : row && isBillProcedure ? 'El resultado se refiere al trámite del proyecto, no a una nueva aprobación del decreto.'
      : undefined,
    context: explanation?.aiExcerpt && (row?.proposed || fact || !explanation.detailPending)
      ? [context,'Fragmento del documento seleccionado mediante IA y comprobado literalmente: «'+explanation.aiExcerpt.quote+'». No acredita por sí solo el alcance de la propuesta; consulta el documento completo.'].filter(Boolean).join(' ')
      : context, affectedSource,
    comparison: !isBillProcedure ? reviewedVoteMeasure(vote) ?? (row ? comparison(row) : undefined) : undefined,
  };
}

// Related acts are selected by stable identity or an explicitly shared dossier, never by topic alone.
const documentedPairs = [
  ['congreso-xv-89-1', 'congreso-xv-91-12'],
  ['congreso-xv-15-3', 'congreso-xv-49-19'],
] as const;
export type RelatedVote = { id: string; title: string; date: string; reason: string; stage: string; outcome: CongressVote['outcome']; decisionLabel?: string };
export function relatedCitizenVotes(vote: CongressVote, votes: readonly CongressVote[]): RelatedVote[] {
  const ids = new Set([vote.id, ...vote.aliases]);
  const paired = new Set<string>();
  for (const pair of documentedPairs) if (pair.some(id => ids.has(id))) {
    for (const id of pair) if (!ids.has(id)) paired.add(id);
  }
  return votes.flatMap(other => {
    if (other.id === vote.id || other.aliases.some(id => ids.has(id))) return [];
    const curated = [other.id, ...other.aliases].some(id => paired.has(id));
    const shared = vote.initiativeIds.some(id => other.initiativeIds.includes(id));
    const dossier = Boolean(vote.dossier && other.dossier === vote.dossier && other.legislature === vote.legislature);
    if (!curated && !shared && !dossier) return [];
    const record = 'inventory' in other.record ? other.record.inventory : undefined;
    const title = record?.stage === 'procedural' && /tramitaci[oó]n como proyecto de ley/i.test(record.subject)
      ? citizenVoteTitle(other)
      : record?.stage === 'ratification' ? 'Convalidación · ' + citizenVoteTitle(other) : citizenVoteTitle(other);
    return [{ id: other.id, title, date: other.date, stage: other.stage, outcome: other.outcome, decisionLabel: voteDecision(other).formalLabel ? voteDecision(other).label : undefined, reason: curated ? 'Reforma posterior o antecedente documentado' : 'Mismo expediente o iniciativa vinculada' }];
  }).sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title, 'es'));
}
