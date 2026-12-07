import { formatDate } from '../design-system/format';
import type { CongressVote } from './congress-votes';
import { hasDocumentedDecision, isProjectReturn, voteActKind } from './vote-decision';
import { reviewedVoteMeasure } from './reviewed-vote-measures';
import type { LegalStatusItem } from './vote-legal-status';

const pending = 'Efecto jurídico pendiente de verificar.';

function shortDocumentedEffect(...candidates: (string | undefined)[]): string | undefined {
  // Do not truncate caveats, or let prose bypass the separate provenance check for an effective date.
  return candidates.find(text => text?.trim() && text.length <= 165 && !/en vigor desde/i.test(text));
}

/** The short effect is separate from the parliamentary outcome. Do not equate approval with entry into force. */
export function voteEffectPreview(vote: CongressVote, legalItems: readonly LegalStatusItem[]): string {
  if (isProjectReturn(vote)) {
    if (vote.outcome === 'approved') return vote.identity === 'congreso-15-20250910-s130-v10'
      ? 'El proyecto quedó rechazado; este voto no redujo la jornada máxima de 40 a 37,5 horas.'
      : 'El proyecto quedó rechazado; la legislación no cambió con este voto.';
    if (vote.outcome === 'rejected') return 'El proyecto pudo seguir su tramitación, pero este voto no lo convirtió en ley.';
    return pending;
  }
  if (legalItems.length > 1) return 'Hay varias normas vinculadas. Consulta el estado de cada una en la ficha.';
  const item = legalItems[0];
  if (item?.effectSummary) return item.effectSummary;
  const act = voteActKind(vote);
  const decided = hasDocumentedDecision(vote);
  const fact = vote.explanation?.fact;
  const reviewedMeasure = reviewedVoteMeasure(vote)?.result;
  const consequence = shortDocumentedEffect(reviewedMeasure, fact?.outcome === vote.outcome ? fact?.consequence : undefined,
    item?.status !== 'unknown' && item?.reviewedOn && item.sources.length && !item.note.startsWith('Estado documentado de la norma vinculada') ? item.note : undefined);
  switch (item?.status) {
    case 'in-force': {
      const starts = item.dates.filter(date => date.verifiedInBoe && (date.label === 'Entrada en vigor' || date.label === 'Entrada en vigor general'));
      if (starts.length === 1 && item.reviewedOn && starts[0]!.date <= item.reviewedOn) {
        const date = 'Medida vinculada en vigor desde el ' + formatDate(starts[0]!.date) + ' (según la revisión documental).';
        return consequence ? consequence + ' ' + date : date;
      }
      return consequence ?? 'La medida vinculada consta en vigor en la revisión documental.';
    }
    case 'partly-in-force': return 'Solo consta en vigor parte de la medida vinculada.';
    case 'not-yet-effective': return 'La medida vinculada aún no había entrado en vigor en la fecha de revisión.';
    case 'repealed': return 'Consta la derogación de la norma en el alcance revisado.';
    case 'expired': return consequence
      ? consequence + ' La medida ya no está vigente.'
      : 'Terminó la vigencia de la medida en el alcance revisado.';
    case 'non-binding': return 'La iniciativa no era vinculante: esta votación no cambió la ley.';
    case 'rejected': return 'La iniciativa quedó rechazada y no se convirtió en ley.';
    case 'lapsed': return 'La iniciativa caducó sin convertirse en ley.';
    case 'withdrawn': return 'La iniciativa se retiró sin convertirse en ley.';
    case 'not-enacted': return 'No consta que esta iniciativa se convirtiera en ley.';
    default: {
      if (consequence) return consequence;
      if (decided) {
        if (act === 'consideration') return vote.outcome === 'approved'
          ? 'Solo se abrió la tramitación de la propuesta; este voto no cambió la ley.'
          : 'La propuesta no empezó a tramitarse mediante este voto.';
        if (act === 'bill-procedure') return vote.outcome === 'approved'
          ? 'Se abrió el trámite como proyecto de ley; este voto no cambió el contenido del decreto.'
          : 'No se abrió el trámite como proyecto de ley; esto no revoca por sí solo la convalidación.';
        if (act === 'amendment') return vote.outcome === 'approved'
          ? 'Se aprobaron las enmiendas votadas, no la ley completa.'
          : 'Las enmiendas votadas no se incorporaron mediante este acto.';
        if (act === 'ratification' && vote.outcome === 'approved') return 'Se mantuvo el decreto-ley. La vigencia actual debe comprobarse por medida.';
      }
      if (vote.outcome === 'rejected') return 'El texto sometido a votación no se aprobó en este acto.';
      return pending;
    }
  }
}
