import type { Change, Evidence } from '../../shared/model/catalog.ts';

type Effect = NonNullable<Change['scopedImpacts']>[number];

export function explainFor(change: Change, collectiveId: string, evidence: readonly Evidence[]) {
  const assessment = change.assessment?.byCollective.find((item) => item.collectiveId === collectiveId);
  if (!assessment) return { status: 'pending' as const, reason: 'Esta ficha no contiene una evaluación documentada para ese colectivo.' };
  const resources = new Map(evidence.map((entry) => [entry.id, entry]));
  const documented = (row: Effect) => row.status === 'Verificado' && row.references.length > 0 &&
    row.references.every((id) => resources.has(id));
  const effects = (change.scopedImpacts ?? []).filter(({ id }) => assessment.effectIds.includes(id));
  const known = effects.filter(documented);
  const issues = effects.filter((row) => row.status !== 'No aplicable' && !documented(row));
  const missingEvidence = effects.length !== assessment.effectIds.length || issues.some((row) => row.status === 'Verificado');
  const references = [...new Set(known.flatMap((row) => row.references))]
    .flatMap((id) => resources.has(id) ? [resources.get(id)!] : []);
  if (!known.length) return {
    status: 'pending' as const,
    reason: issues[0]?.explanation ?? 'Falta una comparación concluyente respaldada por fuentes para ese colectivo.',
  };
  if (missingEvidence) return {
    status: 'pending' as const,
    reason: 'Faltan referencias o comparaciones necesarias para reproducir la evaluación de este colectivo.',
  };
  return {
    status: 'documented' as const, label: assessment.classification, justification: assessment.justification,
    interpretation: assessment.interpretation, effects: known, gaps: issues.map((item) => item.explanation), references,
  };
}
