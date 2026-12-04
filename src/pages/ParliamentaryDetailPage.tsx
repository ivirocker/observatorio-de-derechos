import type { Change, Evidence, Vote } from '../../shared/model/catalog.ts';
import { classifyInitiative } from '../../shared/analysis/initiative-assessment.ts';
import { VoteBreakdown } from '../components/VoteBreakdown';
import { voteOutcomes, voteStages } from '../data/views';
import type { ParliamentaryInitiative, ParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';
import { IndependentVoteRecord, InitiativeComparison, RecordSources, RecordStatement } from '../components/ParliamentaryRecord';
import { RightActions, RightDates, RightOpening, RightSources } from '../components/RightDetailParts';
import { impactTone } from '../components/ImpactAssessment';
import { categoryLabel, chamberLabel, collectiveLabel, effectLabel, initiativeDate, initiativeStatus, legalLabel, proposalLabel, typeLabel,
  useParliamentaryCut, verificationLabel, voteStageLabel } from '../data/parliamentary';
import { formatDate } from '../design-system/format';
import { detailPath, initiativePath, paths } from '../navigation/routes';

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

function InitiativeDetail({ row, inventory }: { row: ParliamentaryInitiative; inventory: ParliamentaryInventory }) {
  const votes = inventory.votes.filter(({ id }) => row.voteIds.includes(id));
  const sourceIds = new Set([...row.evidenceIds, ...votes.map(({ officialEvidenceId }) => officialEvidenceId),
    ...row.corrections.flatMap(({ evidenceIds }) => evidenceIds)]);
  const sources = inventory.evidence.filter(({ id }) => sourceIds.has(id));
  const day = initiativeDate(row);
  const categories = row.categories.map(({ categoryId }) => categoryLabel(categoryId));
  const { materialEffect, proposalResult } = classifyInitiative(row);
  const impact = effectLabel[materialEffect];
  const conditions = row.effects.filter(({ conditions }) => conditions !== null);
  const dates = [
    ['Aprobación', row.approval], ['Publicación en el BOE', row.publication], ['Entrada en vigor', row.entryIntoForce],
    ['Derogación', row.repeal], ['Fin de vigencia', row.expiry],
  ] as const;
  const outcomeTones = { approved: 'gain', rejected: 'loss', pending: 'pending', lapsed: 'repealed', withdrawn: 'repealed', other: 'partial' };
  return <article className="shell page content-section right-detail" data-detail="iniciativa">
    <a className="breadcrumb" href={paths.catalog}>Explorador de derechos</a>
    <RightOpening title={row.title} category={categories.join(' / ')} status={initiativeStatus(row)} impact={impact}
      tone={row.legalStatus === 'repealed' ? 'repealed' : outcomeTones[row.outcome]} summary={row.summary?.text ?? null}
      context={<><span>{chamberLabel[row.chamber]}</span><span translate="no">{row.dossier}</span><span>{legalLabel[row.legalStatus]}</span>
        {day && <span>Último hito <time dateTime={day}>{formatDate(day)}</time></span>}</>}>
      {row.summary && <details className="right-disclosure"><summary>Fuentes del resumen</summary>
        <RecordSources sources={sources} ids={row.summary.evidenceIds} />
      </details>}
    </RightOpening>
    <InitiativeComparison row={row} sources={sources} detailed />
    <section className="right-section right-personal" aria-labelledby="right-personal-heading">
      <h2 id="right-personal-heading">¿Cómo me afecta?</h2>
      <RecordStatement value={row.resulting} sources={sources} />
    </section>
    <section className="right-section" aria-labelledby="right-collectives-heading">
      <h2 id="right-collectives-heading">Impacto por colectivo</h2>
      <p>{row.collectiveIds.map(collectiveLabel).join(', ') || 'Colectivos pendientes de documentación.'}</p>
      {row.effects.length ? <ul className="right-effect-list">{row.effects.map((effect, index) => <li key={index}>
        <strong>{effect.collectiveIds.map(collectiveLabel).join(', ') || 'Ámbito pendiente de documentación'}</strong>
        <span className="right-badge" data-tone={impactTone(effect.materialEffect)}>{effectLabel[effect.materialEffect]}</span>
        <RecordStatement value={effect.resulting} sources={sources} />
      </li>)}</ul> : <p>Evaluación por colectivo pendiente de documentación.</p>}
    </section>
    <section className="right-section" aria-labelledby="right-limits-heading">
      <h2 id="right-limits-heading">Requisitos, excepciones y límites</h2>
      {conditions.length ? <details className="right-disclosure"><summary>Consultar condiciones documentadas</summary>
        {row.legalStatus === 'not-enacted' && <p>Estas condiciones pertenecen al expediente de la propuesta.</p>}
        <ul className="evidence-list">{conditions.map((effect, index) => <li key={index}>
          <strong>{effect.collectiveIds.map(collectiveLabel).join(', ') || 'Condiciones de la iniciativa'}</strong>
          <RecordStatement value={effect.conditions} sources={sources} />
        </li>)}</ul>
      </details> : <p>Pendientes de documentación.</p>}
    </section>
    <section className="right-section" aria-labelledby="right-votes-heading">
      <h2 id="right-votes-heading">Votaciones parlamentarias</h2>
      {votes.length ? <div className="right-votes">{votes.map((vote) =>
        <IndependentVoteRecord key={vote.id} vote={vote} sources={inventory.evidence} detailed />)}</div> : <p>Sin votación documentada en este corte.</p>}
    </section>
    <section className="right-section" aria-labelledby="right-chronology-heading">
      <h2 id="right-chronology-heading">Cronología legislativa</h2>
      <details className="right-disclosure"><summary>Consultar hitos del expediente</summary>
        <InitiativeChronology row={row} sources={sources} />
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
    <section className="right-section" aria-labelledby="right-corrections-heading">
      <h2 id="right-corrections-heading">Historial de correcciones</h2>
      <details className="right-disclosure"><summary>Consultar correcciones de esta ficha</summary>
        {row.corrections.length ? <ul className="evidence-list">{row.corrections.map((entry) => <li key={entry.on + entry.reason}>
          <strong><time dateTime={entry.on}>{formatDate(entry.on)}</time></strong>
          <p>{entry.reason}</p><RecordSources ids={entry.evidenceIds} sources={sources} />
        </li>)}</ul> : <p>Sin correcciones registradas.</p>}
      </details>
    </section>
    <RightActions id={row.id} categories={categories} version={inventory.dataVersion} record={{ ...row, votes }} sources={sources}
      selection={{ initiative: row.id }} />
  </article>;
}

export function LegacyVoteDetail({ vote, records, sources }: { vote: Vote; records: readonly Change[]; sources: readonly Evidence[] }) {
  const act = sources.find(({ id }) => id === vote.reference);
  return <article className="shell page content-section parliamentary-detail">
    <a className="breadcrumb" href={paths.parliament}>Actividad parlamentaria</a>
    <header className="detail-header parliamentary-hero">
      <p className="category">{vote.chamber}{vote.legislature && <> · {vote.legislature} legislatura</>}</p>
      <h1>{vote.stage ? voteStages[vote.stage] : 'Votación parlamentaria'}</h1>
      <p><time dateTime={vote.date}>{formatDate(vote.date)}</time>{vote.sessionKey && <> · Sesión {vote.sessionKey}</>}</p>
    </header>
    <section className="document-section">
      <h2>Resultado de la votación</h2>
      {vote.subject && <p>{vote.subject}</p>}
      {vote.outcome && <p><strong>{voteOutcomes[vote.outcome]}</strong></p>}
      <dl className="record-metadata"><div><dt>A favor</dt><dd>{vote.for}</dd></div>
        <div><dt>En contra</dt><dd>{vote.against}</dd></div><div><dt>Abstenciones</dt><dd>{vote.abstentions ?? 'Sin dato'}</dd></div>
        <div><dt>Emitidos</dt><dd>{vote.total}</dd></div></dl>
      <VoteBreakdown vote={vote} evidence={sources} />
      {act && <p><a href={act.url}>Consultar el acta oficial</a></p>}
    </section>
    <section className="document-section"><h2>Cambios jurídicos vinculados</h2>
      <ul className="evidence-list">{records.map((row) => <li key={row.id}><h3><a href={detailPath(row.id)}>{row.title}</a></h3>
        <p>{row.summary}</p></li>)}</ul>
    </section>
  </article>;
}

export function ParliamentaryDetailPage({ kind, id }: { kind: 'initiative' | 'vote'; id: string }) {
  const result = useParliamentaryCut();
  const data = result.data;
  if (!data) return <section className="shell page content-section">
    <h1>{kind === 'initiative' ? 'Iniciativa parlamentaria' : 'Votación parlamentaria'}</h1>
    <p role="status">{result.state === 'loading' ? 'Cargando ficha parlamentaria…' : 'Ficha parlamentaria no disponible. Revisa la conexión y vuelve a abrirla.'}</p>
    <a href={paths.parliament}>Ir al Parlamento</a>
  </section>;
  const notice = result.copy && <p role="status" className="shell record-copy">Copia parlamentaria sin conexión · Corte del {formatDate(data.reviewedOn)}</p>;
  if (kind === 'initiative') {
    const row = data.initiatives.find((entry) => entry.id === id);
    if (row) return <>{notice}<InitiativeDetail key={row.id} row={row} inventory={data} /></>;
  }
  if (kind === 'vote') {
    const vote = data.votes.find((entry) => entry.id === id);
    if (vote) return <>{notice}<article className="shell page content-section parliamentary-detail">
      <a className="breadcrumb" href={paths.parliament}>Actividad parlamentaria</a>
      <header className="detail-header parliamentary-hero">
        <p className="category">{chamberLabel[vote.chamber]} · {vote.legislature.toUpperCase()} legislatura</p>
        <h1>{voteStageLabel[vote.stage]}</h1>
        <p>Sesión {vote.session}{vote.number && <> · Votación {vote.number}</>}{vote.dossier && <> · Expediente {vote.dossier}</>}</p>
      </header>
      <IndependentVoteRecord vote={vote} sources={data.evidence} standalone />
      <section className="document-section">
        <h2>Iniciativas y consecuencias jurídicas</h2>
        {data.initiatives.filter((row) => vote.initiativeIds.includes(row.id)).map((row) => <div key={row.id}>
          <h3><a href={initiativePath(row.id)}>{row.title}</a></h3>
          <p>Proponente de la iniciativa · {row.proposer?.text ?? 'Pendiente'}</p>
          <RecordStatement value={row.resulting} sources={data.evidence} />
        </div>)}
        <RecordSources sources={data.evidence} ids={[vote.officialEvidenceId]} />
      </section>
      <Verification review={vote.verification} />
    </article></>;
  }
  return <section className="shell page content-section"><h1>Ficha parlamentaria no encontrada</h1><a href={paths.parliament}>Volver al Parlamento</a></section>;
}
