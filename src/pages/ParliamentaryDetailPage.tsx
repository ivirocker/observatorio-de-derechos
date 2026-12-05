import { voteDecision, returnRuleSource } from '../data/vote-decision';
import { VoteTopicMark, LegalMilestoneTimeline, DetailSourceLink, DetailIcon } from '../components/VoteDetailVisual';
import { congressFactsReviewedOn } from '../../shared/data/reviewed-congress-facts.ts';
import { VoteActions } from '../components/PersonalActions';
import type { PersonalLibrary } from '../data/personal-library';
import { LegalStatusOverview } from '../components/LegalStatusOverview';
import { legalStatusLabels, voteLegalStatus } from '../data/vote-legal-status';
import { citizenVoteTitle } from '../data/citizen-vote-title';
import { CitizenVoteOverview, VoteExplanationDetails, RelatedCitizenVotes } from '../components/CitizenVoteOverview';
import { citizenVoteSummary, relatedCitizenVotes } from '../data/citizen-vote-summary';
import { voteReadingAid } from '../data/vote-reading-aids';
import { voteTopics } from '../../shared/model/vote-topics.ts';
import { readableSourceUrl, readableSourceUrls, sourceLabel } from '../data/readable-sources';
import { useId } from 'react';
import type { Catalog } from '../../shared/model/catalog.ts';
import { congressSourceKey } from '../../shared/data/congress-register.ts';
import { classifyInitiative } from '../../shared/analysis/initiative-assessment.ts';
import { CongressGroups, CongressTally, VoteOutcome } from '../components/CongressResult';
import type { CongressVote } from '../data/congress-votes';
import type { ParliamentaryInitiative, ParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';
import { InitiativeComparison, RecordSources, RecordStatement } from '../components/ParliamentaryRecord';
import { RightDates, RightSources } from '../components/RightDetailParts';
import { impactTone } from '../components/ImpactAssessment';
import { categoryLabel, collectiveLabel, effectLabel, initiativeStatus, legalLabel, proposalLabel, typeLabel,
  verificationLabel } from '../data/parliamentary';
import { formatDate, formatNumber } from '../design-system/format';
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

function Verification({ review }: { review: ParliamentaryInitiative['verification'] }) {
  return <section className="document-section">
    <h2>Verificación e incertidumbres</h2>
    <p>{verificationLabel[review.status]} · <time dateTime={review.reviewedOn}>{formatDate(review.reviewedOn)}</time></p>
    {review.uncertainties.length > 0 && <ul>{review.uncertainties.map((note) => <li key={note}>{note}</li>)}</ul>}
  </section>;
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
    <section className="right-section" aria-labelledby={sectionId + '-limits'}>
      <h2 id={sectionId + '-limits'}>Requisitos, excepciones y límites</h2>
      {conditions.length ? <details className="right-disclosure"><summary>Consultar condiciones documentadas</summary>
        {row.legalStatus === 'not-enacted' && <p>Estas condiciones pertenecen al expediente de la propuesta.</p>}
        <ul className="evidence-list">{conditions.map((effect, index) => <li key={index}>
          <strong>{effect.collectiveIds.map(collectiveLabel).join(', ') || 'Condiciones de la iniciativa'}</strong>
          <RecordStatement value={effect.conditions} sources={sources} />
        </li>)}</ul>
      </details> : <p>Pendientes de documentación.</p>}
    </section>
    <section className="right-section" aria-labelledby={sectionId + '-chronology'}>
      <h2 id={sectionId + '-chronology'}>Cronología legislativa</h2>
      <details className="right-disclosure"><summary>Consultar hitos del expediente</summary>
        <InitiativeChronology row={{ ...row, chronology }} sources={sources} />
      </details>
    </section>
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
    <section className="right-section" aria-labelledby={sectionId + '-corrections'}>
      <h2 id={sectionId + '-corrections'}>Historial de correcciones</h2>
      <details className="right-disclosure"><summary>Consultar correcciones de esta ficha</summary>
        {row.corrections.length ? <ul className="evidence-list">{row.corrections.map((entry) => <li key={entry.on + entry.reason}>
          <strong><time dateTime={entry.on}>{formatDate(entry.on)}</time></strong>
          <p>{entry.reason}</p><RecordSources ids={entry.evidenceIds} sources={sources} />
        </li>)}</ul> : <p>Sin correcciones registradas.</p>}
      </details>
    </section>
    </div>
  </details>;
}

export function VoteDetailPage({ vote, votes, catalog, inventory, back, personal }: {
  vote: CongressVote; votes: readonly CongressVote[]; catalog?: Catalog; inventory?: ParliamentaryInventory; back: string; personal: PersonalLibrary;
}) {
  const decision = voteDecision(vote);
  const record = 'inventory' in vote.record ? vote.record.inventory : undefined;
  const registration = 'register' in vote.record ? vote.record.register : undefined;
  const initiatives = inventory?.initiatives.filter(({ id }) => vote.initiativeIds.includes(id)) ?? [];
  const citizenSummary = citizenVoteSummary(vote, initiatives);
  const citizenTitle = citizenVoteTitle(vote);
  const explanation = vote.explanation;
  const meanings = [record?.forMeaning?.text ?? explanation?.forMeaning, record?.againstMeaning?.text ?? explanation?.againstMeaning];
  const sessionUrl = readableSourceUrl(vote.sessionUrl);
  const officialUrl = readableSourceUrl(vote.officialUrl) ?? sessionUrl;
  const groupSources = readableSourceUrls(vote.groups.flatMap(group => group.sources ?? []));
  const documents = readableSourceUrls(vote.sourceUrls).filter(url => url !== officialUrl && url !== sessionUrl && !groupSources.includes(url));
  const legalItems=voteLegalStatus(vote,inventory,catalog);
  const hasDocuments=Boolean(sessionUrl||officialUrl||documents.length||explanation?.officialText||explanation?.publicationExcerpt||explanation?.initiativeObject);
  const legalStatus = [...new Set(legalItems.map(item => legalStatusLabels[item.status]))].join(' · ');
  const aid = voteReadingAid(vote, legalItems);
  const resultSource = explanation?.fact?.outcome === vote.outcome ? readableSourceUrl(explanation?.fact?.resultSource) : undefined;
  const boe = readableSourceUrls([...legalItems.flatMap(item => item.sources), ...documents])
    .find(url => ['www.boe.es', 'boe.es'].includes(new URL(url).hostname));
  return <article key={vote.id} className="shell page content-section parliamentary-detail vote-detail">
    <header className="vote-hero">
      <VoteTopicMark topic={vote.topics[0]} />
      <div className="vote-hero-meta"><time dateTime={vote.date}>{formatDate(vote.date)}</time><span>{vote.stage}</span></div>
      <h1>{citizenTitle}</h1>
      <div className="vote-hero-meta"><VoteOutcome vote={vote} /></div>
    </header>
    <CitizenVoteOverview summary={citizenSummary} legalStatus={legalStatus} />
    {explanation?.detailPending && citizenSummary.verification.level !== 'documented' && <p className="vote-review"><strong>Falta completar el contenido de la propuesta.</strong>{' '}{explanation.detailReason}</p>}
    <section className="vote-result" aria-labelledby="vote-result-heading">
      <h2 id="vote-result-heading">Resultado de la votación</h2>
      {decision.formalLabel && <p>El recuento corresponde a la enmienda de devolución, no a la aprobación del proyecto.</p>}
      {registration?.byAssent === 'yes' && Object.values(vote.tallies).every((count) => !count)
        ? <p className="vote-assent">Aprobada por asentimiento.</p> : <CongressTally tallies={vote.tallies} detailed />}
      {registration && vote.outcome === 'unknown' && <p className="vote-source-note">Resultado formal pendiente de confirmar en el Diario de Sesiones.</p>}
      <div className="vote-brief-sources">
        {resultSource && <DetailSourceLink url={resultSource}>Consultar fuente del resultado formal</DetailSourceLink>}
        {officialUrl && officialUrl !== resultSource && <DetailSourceLink url={officialUrl}>{registration ? 'Consultar el registro oficial' : 'Consultar el acta oficial'}</DetailSourceLink>}
        {boe && <DetailSourceLink url={boe}>Consultar el BOE</DetailSourceLink>}
      </div>
      <details className="right-disclosure vote-group-disclosure">
        <summary>Ver votos por grupo</summary>
        <CongressGroups groups={vote.groups} />
      </details>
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
          {(meanings[0] || meanings[1]) && <dl className="vote-meaning">
            {meanings.map((meaning, index) => meaning && <div key={index} data-direction={index === 0 ? 'for' : 'against'}>
              <dt><DetailIcon name={index === 0 ? 'check' : 'info'}/>{index === 0 ? 'Qué significaba votar a favor' : 'Qué significaba votar en contra'}</dt>
              <dd>{meaning}</dd>
            </div>)}
          </dl>}
          {aid && <div className="vote-audit-reading">
            <h3>{aid.headline}</h3>
            {aid.metric && <p><strong>{aid.metric.value}</strong> · {aid.metric.label}</p>}
            <p>{aid.point}</p><p>{aid.limit}</p>
            {aid.sources.length > 0 && <ul>{aid.sources.map((url, i) => <li key={url}><a href={url}>{sourceLabel(url)} · {i + 1}</a></li>)}</ul>}
          </div>}
        </section>
        <LegalStatusOverview items={legalItems} />
        <section className="document-section vote-legislation" aria-labelledby="vote-context-heading">
          <h2 id="vote-context-heading">Cronología y contexto</h2>
          <LegalMilestoneTimeline vote={vote} items={legalItems} />
          <RelatedCitizenVotes rows={relatedCitizenVotes(vote, votes)} current={{ id: vote.id, date: vote.date, title: citizenTitle, stage: vote.stage, outcome: vote.outcome, decisionLabel: decision.formalLabel ? decision.label : undefined }} back={back} />
          {inventory && initiatives.map((row) => <LinkedInitiative key={row.id} row={row} inventory={inventory} />)}
          {catalog && vote.changes.map((change) => <LinkedLaw key={change.id} change={change} catalog={catalog} />)}
        </section>
        <details className="right-disclosure vote-documentary-check" aria-label="Estado de la documentación">
          <summary id="vote-documentary-check">Estado de la documentación</summary>
          <dl className="vote-documentary-facts">
            <div><dt>Resultado formal</dt><dd>{vote.outcome==='unknown'?'Pendiente de confirmación':'Resultado documentado'}</dd></div>
            <div><dt>Recuento</dt><dd>{registration?.byAssent==='yes'?'Por asentimiento':(['for','against','abstentions'] as const).every(key=>vote.tallies[key]!==null)?'Tres sentidos disponibles':'Datos numéricos incompletos'}</dd></div>
            <div><dt>Desglose de grupos</dt><dd>{vote.groups.length?formatNumber(vote.groups.length)+' grupos registrados':'Pendiente de recuperar'}</dd></div>
            <div><dt>Expediente</dt><dd>{vote.dossier??'Pendiente de identificar'}</dd></div>
            <div><dt>Explicación</dt><dd>{citizenSummary.verification.label}</dd></div>
            <div><dt>Situación jurídica</dt><dd>{legalItems.some(item=>item.status==='unknown')?'Al menos un alcance pendiente de verificar':'Estado documentado según la revisión indicada'}</dd></div>
          </dl>
          <p className="citizen-verification">{citizenSummary.verification.detail}</p>
          {resultSource && <p>Revisión documental: <time dateTime={congressFactsReviewedOn}>{formatDate(congressFactsReviewedOn)}</time>.</p>}
          <p className="vote-source-note">La fecha de adquisición y el resultado del acto no acreditan por sí solos la redacción vigente. Los datos pendientes no se sustituyen por estimaciones.</p>
        </details>
        {hasDocuments && <section className="vote-documentation" aria-labelledby="vote-documents-heading">
          <h2 id="vote-documents-heading">Documentación oficial</h2>
        {sessionUrl && sessionUrl !== officialUrl && sessionUrl !== resultSource && <p className="vote-source"><a href={sessionUrl}>Consultar las votaciones de la sesión en el Congreso</a>
          {vote.identity && <span> · Votación {vote.identity.match(/-v(\d+)$/)?.[1]}</span>}</p>}

        {documents.length > 0 && <>
          <p className="vote-source-note">Si un enlace externo no responde, utiliza el expediente, la fecha y el número de votación indicados en esta ficha. El texto y los recuentos se conservan aquí.</p>
          <ul>{documents.map((url, index) => <li key={url}><DetailSourceLink url={url}>{sourceLabel(url)}{documents.filter(other => sourceLabel(other) === sourceLabel(url)).length > 1 ? ' · ' + (index + 1) : ''}</DetailSourceLink></li>)}</ul>
        </>}
          {explanation?.initiativeObject && <details className="right-disclosure"><summary>Objeto publicado del expediente</summary>
            <p>{explanation.initiativeObject}</p><p className="vote-source-note">Contexto de la iniciativa; no acredita por sí solo el texto de cada enmienda o apartado votado.</p></details>}
          {explanation?.publicationExcerpt && <details className="right-disclosure vote-technical"><summary>Extracto oficial de la enmienda {explanation.publicationExcerpt.amendment}</summary>
            <p>{explanation.publicationExcerpt.text}{explanation.publicationExcerpt.truncated ? '…' : ''}</p>
            <p>Fragmento documental localizado automáticamente. La interpretación jurídica completa sigue pendiente de cotejo.</p>
            {readableSourceUrl(explanation.publicationExcerpt.url) && <a href={readableSourceUrl(explanation.publicationExcerpt.url)}>Consultar el fragmento en el BOCG (PDF)</a>}</details>}
          {vote.topics.length > 1 && <p className="vote-source-note">Temas relacionados: {vote.topics.slice(1).map(id => voteTopics[id]).join(', ')}</p>}
          {explanation?.locator && <p className="vote-source-note">Localizador oficial: {explanation.locator}</p>}
          {explanation?.officialText && <details className="right-disclosure vote-technical"><summary>Texto original del registro oficial</summary>
            {explanation.officialText.split('\n').map((line, index) => <p key={index}>{line}</p>)}</details>}
        </section>}
        {record && <details className="right-disclosure vote-technical">
          <summary>Datos de la sesión y verificación</summary>
          <p>{vote.legislature} legislatura · {record.session}{record.number && ` · Votación ${record.number}`}</p>
          <Verification review={record.verification} />
        </details>}
        {registration && <details className="right-disclosure vote-technical">
          <summary>Datos de la sesión y fuente</summary>
          <p>{vote.legislature} legislatura · Sesión {congressSourceKey(registration.url)?.session} · Votación {congressSourceKey(registration.url)?.number}</p>
          {registration.heading && registration.heading !== vote.title && <p>{registration.heading}</p>}
          <p>Fuente consultada el <time dateTime={registration.retrievedOn}>{formatDate(registration.retrievedOn)}</time>.</p>
        </details>}
      </div>
    </details>
    <VoteActions vote={vote} personal={personal} />
  </article>;
}
