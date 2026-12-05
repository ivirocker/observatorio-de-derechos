import { useEffect, useId, useState } from 'react';
import type { Catalog, Change } from '../../shared/model/catalog.ts';
import { dimensionLabels } from '../../shared/model/comparison.ts';
import { BeforeAfter } from '../components/BeforeAfter';
import { describeComparisonValue, EvidenceLinks, ImpactAssessment, interpretationLabels } from '../components/ImpactAssessment';
import { RightDates, RightSources } from '../components/RightDetailParts';
import { readEditorialHistory, type HistoryEntry } from '../data/editorial-history';
import { readPublicSupplement } from '../data/public-supplement';
import { legalMilestones, timelineFor } from '../data/views';
import { formatDate } from '../design-system/format';
import { impactLabel } from '../design-system/impact-label';

const limitDimensions = new Set(['access-requirements', 'deadline', 'restrictions', 'exceptions', 'obligations']);

function Corrections({ changeId, catalog, sources }: { changeId: string; catalog: Catalog; sources: Catalog['release']['evidence'] }) {
  const heading = useId();
  const [attempt, setAttempt] = useState(0);
  const [archive, setArchive] = useState<HistoryEntry[] | null>();
  useEffect(() => {
    if (!attempt) return;
    const request = new AbortController();
    void readEditorialHistory(catalog, (path) => readPublicSupplement(path, request.signal)).then(
      (editions) => { if (!request.signal.aborted) setArchive(editions); },
      () => { if (!request.signal.aborted) setArchive(null); },
    );
    return () => request.abort();
  }, [attempt, catalog]);

  const current = catalog.history ? [{ ...catalog.history, version: catalog.manifest.dataVersion }] : [];
  const corrections = (archive ?? current).flatMap(({ version, corrections: rows }) => rows
    .filter((row) => row.previousChangeId === changeId || row.successorIds.includes(changeId))
    .map((row) => ({ ...row, version })));
  return <section className="right-section" aria-labelledby={heading}>
    <h2 id={heading}>Historial de correcciones</h2>
    <details className="right-disclosure" onToggle={(event) => {
      if (event.currentTarget.open && !attempt) setAttempt(1);
    }}>
      <summary>Consultar correcciones de esta ficha</summary>
      {archive === undefined && <p role="status">Cargando el historial de cortes…</p>}
      {archive === null && <p role="alert">Archivo histórico no disponible. Se muestra el corte vigente.{' '}
        <button type="button" className="button" onClick={() => { setArchive(undefined); setAttempt((value) => value + 1); }}>
          Reintentar historial
        </button>
      </p>}
      {corrections.length > 0 ? <ul className="evidence-list">{corrections.map(({ id, recordedOn, reason, version, verification }) => <li key={version + id}>
        <strong><time dateTime={recordedOn}>{formatDate(recordedOn)}</time></strong>
        <p>{reason}</p>
        <span>Corrección en el corte {version}</span>
        <EvidenceLinks sources={sources} ids={verification.evidenceIds} />
      </li>)}</ul> : archive && <p>No constan correcciones en el historial consultado.</p>}
    </details>
  </section>;
}

export function LinkedLaw({ change, catalog }: { change: Change; catalog: Catalog }) {
  const sectionId = useId();
  const excluded = new Set(catalog.release.changes.flatMap(({ votes }) =>
    votes.filter(({ chamber }) => chamber === 'Senado de España' || chamber === 'Senado').map(({ reference }) => reference)));
  const sources = catalog.release.evidence.filter(({ id }) => change.references.includes(id) && !excluded.has(id));
  const milestones = legalMilestones(change);
  const dates = milestones.some(({ kind }) => kind === 'repeal') ? milestones : [
    ...milestones, { label: 'Derogación', date: null, references: [] },
  ];
  const limits = change.scopedImpacts?.filter(({ comparison, documentaryStatus }) =>
    documentaryStatus === 'verified' && comparison?.after && limitDimensions.has(comparison.dimension)) ?? [];
  const impact = impactLabel(change);

  return <details className="right-disclosure vote-context">
    <summary>{change.title}</summary>
    <div className="vote-context-body">
    <p>{change.legalReference} · {change.jurisdiction} · {change.category}</p>
    <p>{change.summary}</p>
    <section className="right-section" aria-labelledby={sectionId + '-affected'}>
      <h2 id={sectionId + '-affected'}>¿A quién afecta esta medida?</h2>
      <p>{change.collectives.join(', ') || 'Colectivos pendientes de identificar documentalmente.'}</p>
    </section>
    <BeforeAfter change={change} sources={sources} detailed />
    <ImpactAssessment change={change} sources={sources} detailed />
    <section className="right-section" aria-labelledby={sectionId + '-limits'}>
      <h2 id={sectionId + '-limits'}>Requisitos, excepciones y límites</h2>
      {limits.length ? <details className="right-disclosure"><summary>Consultar condiciones documentadas</summary>
        <ul className="evidence-list">{limits.map(({ id, collectives, comparison }) => comparison?.after && <li key={id}>
          <strong>{dimensionLabels[comparison.dimension]}</strong>
          <p>{describeComparisonValue(comparison.after.value)}</p>
          <p>{comparison.scope} · {collectives.join(', ')}</p>
          <EvidenceLinks sources={sources} ids={comparison.after.evidenceIds} />
        </li>)}</ul>
      </details> : <p>Detalle de requisitos, excepciones y límites pendiente de documentación en esta ficha.</p>}
    </section>
    <section className="right-section" aria-labelledby={sectionId + '-chronology'}>
      <h2 id={sectionId + '-chronology'}>Cronología legislativa</h2>
      <details className="right-disclosure"><summary>Consultar hitos y actuaciones</summary>
        <ol className="right-timeline">{[...timelineFor(change)].reverse().filter(({ kind, references }) =>
          kind !== 'vote' || !references.some((id) => excluded.has(id))).map(({ kind, date, label, references }, index) => <li key={`${kind}-${date}-${index}`}>
          <time dateTime={date}>{formatDate(date)}</time>
          <div><strong>{label}</strong><div className="source-links"><EvidenceLinks sources={sources} ids={references} /></div></div>
        </li>)}</ol>
        {Boolean(change.approvalReferences?.length || change.documentedActions?.length) && <section aria-labelledby={sectionId + '-actions'}>
          <h3 id={sectionId + '-actions'}>Actuaciones documentadas</h3>
          <ul className="evidence-list">
            {Boolean(change.approvalReferences?.length) && <li><strong>Aprobación de la disposición</strong>
              <p>{change.responsibleInstitution}</p><EvidenceLinks sources={sources} ids={change.approvalReferences ?? []} /></li>}
            {change.documentedActions?.map((action) => <li key={action.id}>
              <strong>{action.role === 'initiative' ? 'Iniciativa legislativa' : 'Ejecución'}</strong>
              <p>{action.actor}</p><p>{action.text}</p><EvidenceLinks sources={sources} ids={action.references} />
            </li>)}
          </ul>
        </section>}
      </details>
    </section>
    <RightDates entries={dates} sources={sources} />
    <RightSources sources={sources} />
    <section className="right-section" aria-label="Estado y contexto de la ficha">
      <h2>Vigencia, verificación e incertidumbres</h2>
      <dl className="right-dates">
        <div><dt>Vigencia de la norma</dt><dd>{change.validity}</dd></div>
        <div><dt>Verificación documental</dt><dd>Hechos verificados documentalmente</dd></div>
        <div><dt>Incertidumbre interpretativa</dt><dd>{change.assessment ? interpretationLabels[change.assessment.interpretation] : 'Pendiente de documentación'}</dd></div>
        <div><dt>Última revisión</dt><dd><time dateTime={change.reviewedOn}>{formatDate(change.reviewedOn)}</time></dd></div>
        <div><dt>Impacto jurídico</dt><dd>{impact}</dd></div>
        <div><dt>Artículos afectados</dt><dd>{change.affectedArticles.join(', ') || 'Pendientes de documentación'}</dd></div>
      </dl>
      {change.impactNote && <p className="right-note">{change.impactNote}</p>}
    </section>
    <Corrections changeId={change.id} catalog={catalog} sources={sources} />
    </div>
  </details>;
}
