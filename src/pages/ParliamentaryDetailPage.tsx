import { useState } from 'react';
import type { Change, Evidence, Vote } from '../../shared/model/catalog.ts';
import { VoteBreakdown } from '../components/VoteBreakdown';
import { voteOutcomes, voteStages } from '../data/views';
import type { ParliamentaryInitiative, ParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';
import { IndependentVoteRecord, InitiativeBadges, InitiativeComparison, RecordSources, RecordStatement } from '../components/ParliamentaryRecord';
import { EvidenceLink } from '../components/EvidenceLink';
import { categoryLabel, chamberLabel, collectiveLabel, initiativeDate, legalLabel, typeLabel,
  useParliamentaryCut, verificationLabel, voteStageLabel } from '../data/parliamentary';
import { formatDate } from '../design-system/format';
import { useTopicPreferences } from '../data/preferences';
import { detailPath, initiativePath, paths, withParams } from '../navigation/routes';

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
  const sources = inventory.evidence.filter(({ id }) => row.evidenceIds.includes(id));
  const day = initiativeDate(row);
  const title = row.title;
  const [copied, setCopied] = useState('');
  const { topics, toggle } = useTopicPreferences();
  const topic = row.categories[0] && categoryLabel(row.categories[0].categoryId);
  const dates = [
    ['Aprobación', row.approval], ['Publicación en el BOE', row.publication], ['Entrada en vigor', row.entryIntoForce],
    ['Derogación', row.repeal], ['Fin de vigencia', row.expiry],
  ] as const;
  return <article className="shell page content-section parliamentary-detail">
    <a className="breadcrumb" href={paths.catalog}>Explorador de derechos</a>
    <header className="detail-header parliamentary-hero">
      <p className="category">{row.categories.map(({ categoryId }) => categoryLabel(categoryId)).join(' · ')}</p>
      <h1>{title}</h1>
      <p>{chamberLabel[row.chamber]} · {row.legislature.toUpperCase()} legislatura · {row.dossier}
        {day && <> · <time dateTime={day}>{formatDate(day)}</time></>}</p>
      <InitiativeBadges row={row} />
    </header>
    <section className="document-section">
      <h2>Qué se propuso</h2>
      <div className="record-summary"><RecordStatement value={row.summary} sources={sources} /></div>
      {row.description && <details className="record-disclosure"><summary>Leer el alcance de la ficha</summary>
        <RecordStatement value={row.description} sources={sources} /></details>}
    </section>
    <InitiativeComparison row={row} sources={sources} />
    <section className="document-section">
      <h2>¿Qué significa para mí?</h2>
      {row.effects.length ? row.effects.map((effect, index) => <section key={index} className="record-effect">
        <h3>{effect.collectiveIds.map(collectiveLabel).join(', ') || 'Ámbito por determinar'}</h3>
        <RecordStatement value={effect.resulting} sources={sources} />
        {effect.conditions && <details className="record-disclosure"><summary>Condiciones, requisitos y límites</summary>
          <RecordStatement value={effect.conditions} sources={sources} /></details>}
      </section>) : <p>Efectos por colectivo pendientes de documentar.</p>}
    </section>
    {inventory.votes.filter(({ id }) => row.voteIds.includes(id)).map((vote) =>
      <IndependentVoteRecord key={vote.id} vote={vote} sources={inventory.evidence} />)}
    <section className="document-section">
      <h2>Cronología legislativa</h2>
      <InitiativeChronology row={row} sources={sources} />
    </section>
    <section className="document-section">
      <h2>Expediente, normas y fuentes oficiales</h2>
      <dl className="record-metadata">
        <div><dt>Tipo de iniciativa</dt><dd>{typeLabel[row.type]}</dd></div>
        <div><dt>Proponente</dt><dd>{row.proposer?.text ?? 'Pendiente de documentar'}</dd></div>
        <div><dt>Ámbito territorial</dt><dd>{row.jurisdiction === 'es' ? 'España' : row.jurisdiction}</dd></div>
      </dl>
      <details className="record-disclosure"><summary>{row.officialTitle}</summary>
        <ul className="evidence-list">{sources.map((source) => <li key={source.id}><EvidenceLink source={source} /><span>{source.locator}</span></li>)}</ul>
      </details>
    </section>
    <section className="document-section">
      <h2>Vigencia</h2>
      <p>{legalLabel[row.legalStatus]}</p>
      <dl className="record-metadata">{dates.filter(([, fact]) => fact.state !== 'not-applicable' || fact.evidenceIds.length > 0).map(([label, fact]) =>
        <div key={label}><dt>{label}</dt><dd>{fact.date ? <time dateTime={fact.date}>{formatDate(fact.date)}</time> : fact.reason}
          <RecordSources ids={fact.evidenceIds} sources={sources} /></dd></div>)}</dl>
    </section>
    <Verification review={row.verification} />
    <details className="record-disclosure"><summary>Historial de correcciones</summary>
      {row.corrections.length ? <ul>{row.corrections.map((entry) => <li key={entry.on + entry.reason}>
        {formatDate(entry.on)} · {entry.reason}<RecordSources ids={entry.evidenceIds} sources={sources} />
      </li>)}</ul> : <p>Sin correcciones registradas.</p>}
    </details>
    <div className="actions record-actions">
      <button type="button" className="button" onClick={() => {
        if (!navigator.clipboard) { setCopied('Puedes copiar el enlace desde la barra de direcciones.'); return; }
        void navigator.clipboard.writeText(location.href).then(() => setCopied('Enlace copiado.'),
          () => setCopied('Puedes copiar el enlace desde la barra de direcciones.'));
      }}>Copiar enlace</button>
      {topic && <button type="button" className="button" aria-pressed={topics.includes(topic)} onClick={() => toggle(topic)}>Seguir {topic.toLowerCase()}</button>}
      <button type="button" className="button" onClick={() => window.print()}>Imprimir o guardar PDF</button>
      <a className="text-link" href={withParams(paths.compare, { initiative: row.id })}>Abrir comparador</a>
      <a className="text-link" href={withParams(paths.timeline, { initiative: row.id })}>Abrir cronología</a>
      <a className="text-link" href={withParams(paths.feedback, { id: row.id })}>Comunicar un error</a>
      {copied && <span role="status">{copied}</span>}
    </div>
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
    if (row) return <>{notice}<InitiativeDetail row={row} inventory={data} /></>;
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
