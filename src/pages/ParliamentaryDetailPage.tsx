import { useId } from 'react';
import type { Catalog, Evidence, Vote } from '../../shared/model/catalog.ts';
import { classifyInitiative } from '../../shared/analysis/initiative-assessment.ts';
import { VoteBreakdown, VoteTally } from '../components/VoteBreakdown';
import type { CongressVote } from '../data/congress-votes';
import { voteOutcomes } from '../data/views';
import type { ParliamentaryInitiative, ParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';
import { IndependentVoteRecord, InitiativeComparison, RecordSources, RecordStatement } from '../components/ParliamentaryRecord';
import { RightDates, RightSources } from '../components/RightDetailParts';
import { impactTone } from '../components/ImpactAssessment';
import { categoryLabel, collectiveLabel, effectLabel, initiativeStatus, legalLabel, proposalLabel, typeLabel,
  verificationLabel } from '../data/parliamentary';
import { formatDate } from '../design-system/format';
import { paths } from '../navigation/routes';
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

function LegacyVoteRecord({ vote, sources }: { vote: Vote; sources: readonly Evidence[] }) {
  const act = sources.find(({ id }) => id === vote.reference);
  return <section className="document-section">
    <h2>Resultado de la votación</h2>
    <p><strong>{voteOutcomes[vote.outcome ?? 'unknown']}</strong></p>
    <VoteTally tallies={{ cast: vote.total, for: vote.for, against: vote.against, abstentions: vote.abstentions }} />
    <VoteBreakdown vote={vote} evidence={sources} />
    {act && <p><a href={act.url}>Consultar el acta oficial</a></p>}
  </section>;
}

export function VoteDetailPage({ vote, catalog, inventory }: {
  vote: CongressVote; catalog?: Catalog; inventory?: ParliamentaryInventory;
}) {
  const record = 'inventory' in vote.record ? vote.record.inventory : undefined;
  const legacy = 'legacy' in vote.record ? vote.record.legacy : undefined;
  const initiatives = inventory?.initiatives.filter(({ id }) => vote.initiativeIds.includes(id)) ?? [];
  const session = record?.session ?? legacy?.sessionKey;
  return <article className="shell page content-section parliamentary-detail vote-detail">
    <a className="breadcrumb" href={paths.parliament}>Volver a las votaciones</a>
    <header className="detail-header parliamentary-hero">
      <p className="category">Congreso de los Diputados{vote.legislature && <> · {vote.legislature} legislatura</>}</p>
      <h1>{vote.title}</h1>
      <p>{vote.stage} · <time dateTime={vote.date}>{formatDate(vote.date)}</time></p>
      {(session || record?.dossier) && <p>
        {session && (session.startsWith('pleno-') ? 'Sesión plenaria' : 'Sesión ' + session)}
        {record?.number && <> · Votación {record.number}</>}
        {record?.dossier && <>{session && ' · '}Expediente {record.dossier}</>}
      </p>}
      {vote.subject && vote.subject !== vote.title && <p>{vote.subject}</p>}
    </header>
    {record && inventory && <IndependentVoteRecord vote={record} sources={inventory.evidence} />}
    {legacy && catalog && <LegacyVoteRecord vote={legacy} sources={catalog.release.evidence} />}
    {record && <Verification review={record.verification} />}
    {(initiatives.length > 0 || vote.changes.length > 0) && <section className="document-section">
      <h2>Contexto legislativo</h2>
      {inventory && initiatives.map((row) => <LinkedInitiative key={row.id} row={row} inventory={inventory} />)}
      {catalog && vote.changes.map((change) => <LinkedLaw key={change.id} change={change} catalog={catalog} />)}
    </section>}
  </article>;
}
