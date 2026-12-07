import { voteEffectPreview } from '../data/vote-effect-preview';
import { projectReturnQuestion, voteDecision, returnRuleSource } from '../data/vote-decision';
import { VoteTopicMark, LegalMilestoneTimeline, DetailSourceLink } from '../components/VoteDetailVisual';
import { VoteActions } from '../components/PersonalActions';
import { FollowInitiativeButton } from '../components/FollowInitiativeButton';
import type { PersonalLibrary } from '../data/personal-library';
import { LegalStatusOverview } from '../components/LegalStatusOverview';
import { legalStatusDisplayLabel, voteLegalStatus } from '../data/vote-legal-status';
import { citizenVoteTitle } from '../data/citizen-vote-title';
import { CitizenVoteOverview, VoteExplanationDetails, RelatedCitizenVotes } from '../components/CitizenVoteOverview';
import { citizenVoteSummary, relatedCitizenVotes } from '../data/citizen-vote-summary';
import { voteReadingAid } from '../data/vote-reading-aids';
import { voteTopics } from '../../shared/model/vote-topics.ts';
import { readableSourceUrl, readableSourceUrls, voteDocumentLabel } from '../data/readable-sources';
import { useId } from 'react';
import type { Catalog } from '../../shared/model/catalog.ts';
import { classifyInitiative } from '../../shared/analysis/initiative-assessment.ts';
import { CongressGroups, CongressTally, VoteOutcome } from '../components/CongressResult';
import type { CongressVote } from '../data/congress-votes';
import type { ParliamentaryInitiative, ParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';
import { InitiativeComparison, RecordSources, RecordStatement } from '../components/ParliamentaryRecord';
import { RightDates, RightSources } from '../components/RightDetailParts';
import { impactTone } from '../components/ImpactAssessment';
import { categoryLabel, collectiveLabel, effectLabel, initiativeStatus, legalLabel, proposalLabel, typeLabel,
  verificationLabel } from '../data/parliamentary';
import { formatDate } from '../design-system/format';
import { LinkedLaw } from './DetailPage';

const milestones = {
  presentation: 'Presentación', debate: 'Debate', vote: 'Votación', approval: 'Aprobación', publication: 'Publicación',
  'entry-into-force': 'Entrada en vigor', modification: 'Modificación', extension: 'Prórroga', suspension: 'Suspensión',
  repeal: 'Derogación', expiry: 'Fin de vigencia', withdrawal: 'Retirada', lapse: 'Caducidad de la iniciativa',
};

export function InitiativeChronology({ row, sources }: { row: ParliamentaryInitiative; sources: ParliamentaryInventory['evidence'] }) {
  return row.chronology.length ? <ol className="record-chronology">
    {[...row.chronology].sort((a, b) => a.on.localeCompare(b.on)).map((event) =>
      <li key={event.kind + event.on + event.evidenceIds.join('-')}>
        <time dateTime={event.on}>{formatDate(event.on)}</time>
        <strong>{milestones[event.kind]}</strong>
        <RecordSources sources={sources} ids={event.evidenceIds} />
      </li>)}
  </ol> : <p>Sin hitos documentados.</p>;
}

function LinkedInitiative({ row, inventory }: { row: ParliamentaryInitiative; inventory: ParliamentaryInventory }) {
  const sectionId = useId();
  const excluded = new Set(inventory.votes.filter(({ chamber }) => chamber === 'senate').map(({ officialEvidenceId }) => officialEvidenceId));
  const sourceIds = new Set([...row.evidenceIds,
    ...row.corrections.flatMap(({ evidenceIds }) => evidenceIds)]);
  const sources = inventory.evidence.filter(({ id }) => sourceIds.has(id) && !excluded.has(id));
  const chronology = row.chronology.filter(({ kind, evidenceIds }) => kind !== 'vote' || !evidenceIds.some((id) => excluded.has(id)));
  const categories = row.categories.map(({ categoryId }) => categoryLabel(categoryId));
  const { materialEffect, proposalResult } = classifyInitiative(row);
  const impact = effectLabel[materialEffect];
  const conditions = row.effects.filter(({ conditions }) => conditions !== null);
  const dates = [
    ['Aprobación', row.approval], ['Publicación en el BOE', row.publication], ['Entrada en vigor', row.entryIntoForce],
    ['Derogación', row.repeal], ['Fin de vigencia', row.expiry],
  ] as const;
  return <details className="right-disclosure vote-context">
    <summary>{row.title}</summary>
    <div className="vote-context-body">
    <p>{row.dossier} · {categories.join(' / ')}</p>
    <div className="right-badges">
      <span className="right-badge">{initiativeStatus(row)}</span>
      <span className="right-badge" data-tone={impactTone(materialEffect)}>{impact}</span>
    </div>
    <RecordStatement value={row.summary} sources={sources} />
    <InitiativeComparison row={row} sources={sources} detailed />
    <section className="right-section" aria-labelledby={sectionId + '-collectives'}>
      <h2 id={sectionId + '-collectives'}>Impacto por colectivo</h2>
      <p>{row.collectiveIds.map(collectiveLabel).join(', ') || 'Colectivos pendientes de documentación.'}</p>
      {row.effects.length ? <ul className="right-effect-list">{row.effects.map((effect, index) => <li key={index}>
        <strong>{effect.collectiveIds.map(collectiveLabel).join(', ') || 'Ámbito pendiente de documentación'}</strong>
        <span className="right-badge" data-tone={impactTone(effect.materialEffect)}>{effectLabel[effect.materialEffect]}</span>
        <RecordStatement value={effect.resulting} sources={sources} />
      </li>)}</ul> : <p>Evaluación por colectivo pendiente de documentación.</p>}
    </section>
    {conditions.length > 0 && <section className="right-section" aria-labelledby={sectionId + '-limits'}>
      <h2 id={sectionId + '-limits'}>Requisitos, excepciones y límites</h2>
      {conditions.length ? <details className="right-disclosure"><summary>Consultar condiciones documentadas</summary>
        {row.legalStatus === 'not-enacted' && <p>Estas condiciones pertenecen al expediente de la propuesta.</p>}
        <ul className="evidence-list">{conditions.map((effect, index) => <li key={index}>
          <strong>{effect.collectiveIds.map(collectiveLabel).join(', ') || 'Condiciones de la iniciativa'}</strong>
          <RecordStatement value={effect.conditions} sources={sources} />
        </li>)}</ul>
      </details> : <p>Pendientes de documentación.</p>}
    </section>}
    {chronology.length > 0 && <section className="right-section" aria-labelledby={sectionId + '-chronology'}>
      <h2 id={sectionId + '-chronology'}>Cronología legislativa</h2>
      <details className="right-disclosure"><summary>Consultar hitos del expediente</summary>
        <InitiativeChronology row={{ ...row, chronology }} sources={sources} />
      </details>
    </section>}
    <RightDates entries={dates.map(([label, fact]) => ({ label, date: fact.date, references: fact.evidenceIds, reason: fact.reason }))} sources={sources} />
    <RightSources sources={sources} />
    <section className="right-section" aria-label="Estado y contexto de la ficha">
      <h2>Vigencia, verificación e incertidumbres</h2>
      <dl className="right-dates">
        <div><dt>Vigencia</dt><dd>{legalLabel[row.legalStatus]}</dd></div>
        <div><dt>Verificación documental</dt><dd>{verificationLabel[row.verification.status]}</dd></div>
        <div><dt>Última revisión</dt><dd><time dateTime={row.verification.reviewedOn}>{formatDate(row.verification.reviewedOn)}</time></dd></div>
        <div><dt>Tipo de iniciativa</dt><dd>{typeLabel[row.type]}</dd></div>
        <div><dt>Alcance de la propuesta</dt><dd>{proposalLabel[proposalResult]}</dd></div>
        <div><dt>Proponente</dt><dd>{row.proposer?.text ?? 'Pendiente de documentación'}</dd></div>
        <div><dt>Ámbito territorial</dt><dd>{row.jurisdiction === 'es' ? 'España' : row.jurisdiction}</dd></div>
      </dl>
      {row.verification.uncertainties.length > 0 ? <ul>{row.verification.uncertainties.map((note) => <li key={note}>{note}</li>)}</ul> :
        <p className="right-note">El corte carece de incertidumbres registradas para este expediente.</p>}
      <details className="right-disclosure"><summary>Denominación oficial y alcance del expediente</summary>
        <p>{row.officialTitle}</p>
        <RecordStatement value={row.description} sources={sources} />
      </details>
    </section>
    </div>
  </details>;
}

export function VoteDetailPage({ vote, votes, catalog, inventory, back, personal }: {
  vote: CongressVote; votes: readonly CongressVote[]; catalog?: Catalog; inventory?: ParliamentaryInventory; back: string; personal: PersonalLibrary;
}) {
  const decision = voteDecision(vote);
  const registration = 'register' in vote.record ? vote.record.register : undefined;
  const initiatives = inventory?.initiatives.filter(({ id }) => vote.initiativeIds.includes(id)) ?? [];
  const citizenSummary = citizenVoteSummary(vote, initiatives);
  const citizenTitle = citizenVoteTitle(vote);
  const explanation = vote.explanation;
  const sessionUrl = readableSourceUrl(vote.sessionUrl);
  const officialUrl = readableSourceUrl(vote.officialUrl) ?? sessionUrl;
  const groupSources = readableSourceUrls(vote.groups.flatMap(group => group.sources ?? []));
  const documents = readableSourceUrls(vote.sourceUrls).filter(url => url !== officialUrl && url !== sessionUrl && !groupSources.includes(url));
  const legalItems=voteLegalStatus(vote,inventory,catalog);
  const hasDocuments=Boolean(sessionUrl||officialUrl||documents.length);
  const legalStatus = [...new Set(legalItems.map(legalStatusDisplayLabel))].join(' · ');
  const effect = voteEffectPreview(vote,legalItems);
  const summarizedEffect = legalItems.length === 1 && legalItems[0]?.effectSummary === effect;
  const aid = voteReadingAid(vote, legalItems);
  const related = relatedCitizenVotes(vote, votes);
  const sourceMetadata = explanation?.fact?.outcome === vote.outcome ? explanation?.fact : undefined;
  const resultSource = readableSourceUrl(sourceMetadata?.resultSource);
  const labelDocument = (url: string) => voteDocumentLabel(url, sourceMetadata);
  const boe = readableSourceUrls([...legalItems.flatMap(item => item.sources), ...documents])
    .find(url => ['www.boe.es', 'boe.es'].includes(new URL(url).hostname));
  return <article key={vote.id} className="shell page content-section parliamentary-detail vote-detail">
    <header className="vote-hero">
      <VoteTopicMark topic={vote.topics[0]} />
      <div className="vote-hero-meta"><time dateTime={vote.date}>{formatDate(vote.date)}</time><span>{vote.stage}</span></div>
      <h1>{citizenTitle}</h1>
      <div className="vote-hero-meta"><VoteOutcome vote={vote} /></div>
    </header>
    <CitizenVoteOverview summary={citizenSummary} legalStatus={legalStatus} effect={effect} effectIncludesConsequence={summarizedEffect}
      detailWarning={explanation?.detailPending ? 'Falta completar el contenido de la propuesta. ' + (explanation.detailReason ?? '') : undefined} />
    <FollowInitiativeButton vote={vote} initiatives={initiatives} personal={personal} />
    <section className="vote-result" aria-labelledby="vote-result-heading">
      <h2 id="vote-result-heading">Resultado de la votación</h2>
      {registration?.byAssent === 'yes' && Object.values(vote.tallies).every((count) => !count)
        ? <p className="vote-assent">Aprobada por asentimiento.</p> : <CongressTally tallies={vote.tallies} detailed
          context={decision.formalLabel ? projectReturnQuestion : citizenSummary.act} />}
      {registration && vote.outcome === 'unknown' && <p className="vote-source-note">Resultado formal pendiente de confirmar en el Diario de Sesiones.</p>}
      <CongressGroups groups={vote.groups} seats={vote.seats} identity={vote.identity} />
      <div className="vote-brief-sources">
        {resultSource && <DetailSourceLink url={resultSource}>Consultar fuente del resultado formal</DetailSourceLink>}
        {officialUrl && officialUrl !== resultSource && <DetailSourceLink url={officialUrl}>{registration ? 'Consultar el registro oficial' : 'Consultar el acta oficial'}</DetailSourceLink>}
        {boe && <DetailSourceLink url={boe}>Consultar el BOE</DetailSourceLink>}
      </div>
    </section>
    <details className="right-disclosure vote-more">
      <summary>Ver detalles</summary>
      <div className="vote-more-body">
        <section className="vote-explainer" aria-labelledby="vote-scope-heading">
          <h2 id="vote-scope-heading">Alcance de la votación</h2>
          <VoteExplanationDetails summary={citizenSummary} />
          {explanation?.detailPending && citizenSummary.verification.level === 'documented' && <p className="vote-source-note">Alcance del registro original: {explanation.detailReason}</p>}
          {explanation && !citizenSummary.scope && <p className="vote-source-note">{explanation.scope}</p>}
          {decision.formalLabel && <p><a href={returnRuleSource}>Reglamento del Congreso · artículo 112</a></p>}
          {(citizenTitle !== vote.title || vote.subject !== citizenTitle) && <details className="right-disclosure vote-technical">
            <summary>Denominación y objeto oficiales</summary><p>{vote.title}</p>
            {vote.subject && vote.subject !== vote.title && <p>{vote.subject}</p>}
          </details>}
          {aid && <div className="vote-audit-reading">
            <h3>{aid.headline}</h3>
            {aid.metric && <p><strong>{aid.metric.value}</strong> · {aid.metric.label}</p>}
            <p>{aid.point}</p><p>{aid.limit}</p>
            {aid.sources.length > 0 && <ul>{aid.sources.map((url) => <li key={url}><a href={url}>{labelDocument(url)}</a></li>)}</ul>}
          </div>}
        </section>
        <LegalStatusOverview items={legalItems} />
        {(legalItems.some(item => item.dates.length > 0) || aid?.milestones?.length || related.length || initiatives.length || vote.changes.length) ? <section className="document-section vote-legislation" aria-labelledby="vote-context-heading">
          <h2 id="vote-context-heading">Cronología y contexto</h2>
          <LegalMilestoneTimeline vote={vote} items={legalItems} />
          <RelatedCitizenVotes rows={related} current={{ id: vote.id, date: vote.date, title: citizenTitle, stage: vote.stage, outcome: vote.outcome, decisionLabel: decision.formalLabel ? decision.label : undefined }} back={back} />
          {inventory && initiatives.map((row) => <LinkedInitiative key={row.id} row={row} inventory={inventory} />)}
          {catalog && vote.changes.map((change) => <LinkedLaw key={change.id} change={change} catalog={catalog} />)}
        </section> : null}
        {hasDocuments && <section className="vote-documentation" aria-labelledby="vote-documents-heading">
          <h2 id="vote-documents-heading">Documentación oficial</h2>
        {sessionUrl && sessionUrl !== officialUrl && sessionUrl !== resultSource && <p className="vote-source"><a href={sessionUrl}>Consultar las votaciones de la sesión en el Congreso</a>
          {vote.identity && <span> · Votación {vote.identity.match(/-v(\d+)$/)?.[1]}</span>}</p>}

        {documents.length > 0 && <>
          <p className="vote-source-note">Si un enlace externo no responde, utiliza el expediente, la fecha y el número de votación indicados en esta ficha. El recuento y las referencias documentales se conservan en el Observatorio.</p>
          <ul>{documents.map((url) => <li key={url}><DetailSourceLink url={url}>{labelDocument(url)}</DetailSourceLink></li>)}</ul>
        </>}
          {vote.topics.length > 1 && <p className="vote-source-note">Temas relacionados: {vote.topics.slice(1).map(id => voteTopics[id]).join(', ')}</p>}
        </section>}
      </div>
    </details>
    <VoteActions vote={vote} personal={personal} />
  </article>;
}
