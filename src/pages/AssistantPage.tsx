import type { Catalog } from '../../shared/model/catalog.ts';
import { dimensionLabels } from '../../shared/model/comparison.ts';
import { describeComparisonValue, EvidenceLinks, interpretationLabels } from '../components/ImpactAssessment';
import { EmptyState, PageIntro } from '../components/Interface';
import { explainFor } from '../data/assistant';
import { byPublication } from '../data/views';
import { formatDate } from '../design-system/format';
import { detailPath, paths, replaceParams, withParams } from '../navigation/routes';

export function AssistantPage({ catalog, params }: { catalog: Catalog; params: URLSearchParams }) {
  const { changes, evidence } = catalog.release;
  const id = params.get('id') ?? '';
  const collective = params.get('collective') ?? '';
  const change = changes.find((entry) => entry.id === id);
  const groups = change?.assessment?.byCollective ?? [];
  const response = change && collective ? explainFor(change, collective, evidence) : null;
  return (
    <section className="shell content-section page">
      <PageIntro title="¿Cómo me afecta esta ley?" description="Consulta qué cambios están documentados para un colectivo en una ficha concreta." />
      <div className="filters filters-inline" role="group" aria-label="Consulta informativa">
        <label className="field"><span>Ficha jurídica</span>
          <select name="id" autoComplete="off" value={change?.id ?? ''} onChange={(event) => replaceParams({ id: event.target.value })}>
            <option value="">Selecciona una ficha</option>
            {[...changes].sort(byPublication).map((entry) => <option key={entry.id} value={entry.id}>{entry.title}</option>)}
          </select>
        </label>
        <label className="field"><span>Colectivo</span>
          <select name="collective" autoComplete="off" value={collective} disabled={!groups.length}
            onChange={(event) => replaceParams({ id, collective: event.target.value })}>
            <option value="">Selecciona un colectivo</option>
            {collective && !groups.some((group) => group.collectiveId === collective) &&
              <option value={collective}>Colectivo no documentado</option>}
            {groups.map(({ collectiveId, name }) => <option key={collectiveId} value={collectiveId}>{name}</option>)}
          </select>
        </label>
      </div>
      <section className="document-section" aria-labelledby="assistant-result">
        <h2 id="assistant-result">Resultado de la consulta</h2>
        <p>Información general basada en el corte publicado. No sustituye el asesoramiento jurídico profesional.</p>
        {!change && <EmptyState>{id ? 'La ficha solicitada no está disponible en este corte.' : 'Selecciona una ficha para consultar sus colectivos.'}</EmptyState>}
        {change && !response && <EmptyState>{groups.length ? 'Selecciona un colectivo.' : 'La ficha todavía no incluye una evaluación por colectivo.'}</EmptyState>}
        {response?.status === 'pending' && <EmptyState>
          <p role="status"><strong>Información insuficiente.</strong> {response.reason}</p>
        </EmptyState>}
        {change && response?.status === 'documented' && <>
          <p role="status"><strong>{response.label}.</strong> {response.justification}</p>
          <p>Incertidumbre interpretativa · {interpretationLabels[response.interpretation]}.</p>
          <p>{change.validity}. Fecha de entrada en vigor documentada <time dateTime={change.effectiveOn}>{formatDate(change.effectiveOn)}</time>.
            {' '}Última revisión <time dateTime={change.reviewedOn}>{formatDate(change.reviewedOn)}</time>.</p>
          <ul className="evidence-list">{response.effects.map(({ id: key, comparison, explanation, references }) => (
            <li key={key}>
              {comparison && <><h3>{dimensionLabels[comparison.dimension]}</h3><p>{comparison.article}. {comparison.scope}</p></>}
              <p>{explanation}</p>
              {comparison?.before && comparison.after && <dl className="comparison">
                <div className="comparison-panel"><dt>Antes</dt><dd>{describeComparisonValue(comparison.before.value)}</dd></div>
                <div className="comparison-panel"><dt>Después</dt><dd>{describeComparisonValue(comparison.after.value)}</dd></div>
              </dl>}
              <EvidenceLinks sources={response.references} ids={references} />
            </li>
          ))}</ul>
          {response.gaps.length > 0 && <><h3>Aspectos pendientes</h3><ul>{[...new Set(response.gaps)].map((reason) => <li key={reason}>{reason}</li>)}</ul></>}
        </>}
        {change && <div className="actions">
          <a className="text-link" href={detailPath(change.id)}>Abrir la ficha y sus fuentes</a>
          <a className="text-link" href={withParams(paths.compare, { id })}>Comparar las redacciones</a>
        </div>}
      </section>
    </section>
  );
}
