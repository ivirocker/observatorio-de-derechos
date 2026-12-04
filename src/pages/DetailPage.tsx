import { useEffect, useState } from 'react';
import type { Catalog, Change } from '../../shared/model/catalog.ts';
import { dimensionLabels } from '../../shared/model/comparison.ts';
import { historyPath } from '../../shared/model/dataset.ts';
import { BeforeAfter } from '../components/BeforeAfter';
import { describeComparisonValue, EvidenceLinks, ImpactAssessment, interpretationLabels } from '../components/ImpactAssessment';
import { RightActions, RightDates, RightOpening, RightSources } from '../components/RightDetailParts';
import { VoteBreakdown, VoteTally } from '../components/VoteBreakdown';
import { readEditorialHistory, type HistoryEntry } from '../data/editorial-history';
import { readPublicSupplement } from '../data/public-supplement';
import { legalMilestones, timelineFor, voteOutcomes, voteStages } from '../data/views';
import { formatDate } from '../design-system/format';
import { impactLabel } from '../design-system/impact-label';
import { paths, withParams } from '../navigation/routes';

const limitDimensions = new Set(['access-requirements', 'deadline', 'restrictions', 'exceptions', 'obligations']);
const legalTones = { 'in-force': 'gain', 'partly-in-force': 'partial', 'not-yet-effective': 'pending', repealed: 'repealed', unknown: 'pending' };

function Corrections({ changeId, catalog }: { changeId: string; catalog: Catalog }) {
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
  return <section className="right-section" aria-labelledby="right-corrections-heading">
    <h2 id="right-corrections-heading">Historial de correcciones</h2>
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
        <a href={import.meta.env.BASE_URL + 'data/' + historyPath(version)}>Corrección en el corte {version}</a>
        <EvidenceLinks sources={catalog.release.evidence} ids={verification.evidenceIds} />
      </li>)}</ul> : archive && <p>No constan correcciones en el historial consultado.</p>}
    </details>
  </section>;
}

export function DetailPage({ change, catalog }: { change: Change; catalog: Catalog }) {
  const sources = catalog.release.evidence.filter(({ id }) => change.references.includes(id));
  const milestones = legalMilestones(change);
  const dates = milestones.some(({ kind }) => kind === 'repeal') ? milestones : [
    ...milestones, { label: 'Derogación', date: null, references: [] },
  ];
  const limits = change.scopedImpacts?.filter(({ comparison, documentaryStatus }) =>
    documentaryStatus === 'verified' && comparison?.after && limitDimensions.has(comparison.dimension)) ?? [];
  const impact = impactLabel(change);

  return <article className="shell content-section page right-detail" data-detail="norma">
    <a className="breadcrumb" href={paths.catalog}>Explorador de derechos</a>
    <RightOpening title={change.title} category={change.category} status={change.validity} tone={legalTones[change.legalStatus ?? 'unknown']}
      impact={impact} summary={change.summary} context={<><span translate="no">{change.legalReference}</span><span>{change.jurisdiction}</span></>} />
    <BeforeAfter change={change} sources={sources} detailed />
    <section className="right-section right-personal" aria-labelledby="right-personal-heading">
      <h2 id="right-personal-heading">¿Cómo me afecta?</h2>
      <p>{change.assessment?.justification || change.impactNote || 'El efecto sobre los derechos está pendiente de documentación.'}</p>
      <a className="text-link" href={withParams(paths.assistant, { id: change.id })}>Consultar el asistente de esta ley</a>
    </section>
    <ImpactAssessment change={change} sources={sources} detailed />
    <section className="right-section" aria-labelledby="right-limits-heading">
      <h2 id="right-limits-heading">Requisitos, excepciones y límites</h2>
      {limits.length ? <details className="right-disclosure"><summary>Consultar condiciones documentadas</summary>
        <ul className="evidence-list">{limits.map(({ id, collectives, comparison }) => comparison?.after && <li key={id}>
          <strong>{dimensionLabels[comparison.dimension]}</strong>
          <p>{describeComparisonValue(comparison.after.value)}</p>
          <p>{comparison.scope} · {collectives.join(', ')}</p>
          <EvidenceLinks sources={sources} ids={comparison.after.evidenceIds} />
        </li>)}</ul>
      </details> : <p>Detalle de requisitos, excepciones y límites pendiente de documentación en esta ficha.</p>}
    </section>
    <section className="right-section" aria-labelledby="right-votes-heading">
      <h2 id="right-votes-heading">Votaciones parlamentarias</h2>
      {change.votes.length === 0 && <p>Sin votación documentada en este corte.</p>}
      {change.lawRank === 'Real Decreto-ley' && !change.votes.some(({ stage }) => stage === 'ratification') &&
        <p>Convalidación sin acreditar en este corte.</p>}
      <div className="right-votes">{change.votes.map((vote) => {
        const source = sources.find(({ id }) => id === vote.reference);
        return <article className="right-vote" key={vote.id ?? vote.reference + (vote.subject ?? '')}>
          <h3>{vote.chamber}</h3>
          <p className="right-vote-meta">
            {vote.stage && <span>{voteStages[vote.stage]}</span>}
            <time dateTime={vote.date}>{formatDate(vote.date)}</time>
            <strong>{voteOutcomes[vote.outcome ?? 'unknown']}</strong>
          </p>
          {vote.subject && <p>{vote.subject}</p>}
          <VoteTally tallies={{ cast: vote.total, for: vote.for, against: vote.against, abstentions: vote.abstentions }} />
          {source && <a className="text-link" href={source.url}>Consultar el acta de {vote.chamber}</a>}
          <VoteBreakdown vote={vote} evidence={sources} detailed />
        </article>;
      })}</div>
    </section>
    <section className="right-section" aria-labelledby="right-chronology-heading">
      <h2 id="right-chronology-heading">Cronología legislativa</h2>
      <details className="right-disclosure"><summary>Consultar hitos y actuaciones</summary>
        <ol className="right-timeline">{[...timelineFor(change)].reverse().map(({ kind, date, label, references }, index) => <li key={`${kind}-${date}-${index}`}>
          <time dateTime={date}>{formatDate(date)}</time>
          <div><strong>{label}</strong><div className="source-links"><EvidenceLinks sources={sources} ids={references} /></div></div>
        </li>)}</ol>
        {Boolean(change.approvalReferences?.length || change.documentedActions?.length) && <section aria-labelledby="right-actions-evidence">
          <h3 id="right-actions-evidence">Actuaciones documentadas</h3>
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
    <Corrections key={change.id} changeId={change.id} catalog={catalog} />
    <RightActions key={change.id} id={change.id} categories={[change.category]} version={catalog.manifest.dataVersion}
      record={{ ...change, corrections: catalog.history?.corrections.filter((row) => row.previousChangeId === change.id || row.successorIds.includes(change.id)) }}
      sources={sources} selection={{ id: change.id }} />
  </article>;
}
