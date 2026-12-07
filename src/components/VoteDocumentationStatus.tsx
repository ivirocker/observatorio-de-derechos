import type { CongressVote } from '../data/congress-votes';
import type { CitizenVoteSummary } from '../data/citizen-vote-summary';
import type { LegalStatusItem } from '../data/vote-legal-status';
import { congressGroupDisplayLabel } from '../data/congress-groups';
import { reviewedVoteCollectives } from '../data/reviewed-vote-collectives';
import { readableSourceUrl, readableSourceUrls } from '../data/readable-sources';
import { formatDate } from '../design-system/format';
import { complementaryAvailability, type FieldAvailability } from '../../shared/model/ficha-policy.ts';

const labels: Record<FieldAvailability, string> = {
  verified: 'Verificado para esta ficha', pending: 'Pendiente', 'not-applicable': 'No aplicable',
  'complementary-unavailable': 'Complementario no disponible',
};
type Field = { label: string; state: FieldAvailability; reason?: string };
const check = (label: string, known: boolean, reason: string): Field => known ? {label,state:'verified'} : {label,state:'pending',reason};
const amounts = (tallies: CongressVote['tallies']) => [tallies.for,tallies.against,tallies.abstentions];
const noPublicationStatuses = new Set(['rejected','withdrawn','lapsed','not-enacted','non-binding']);

export function voteDocumentationStatus(vote: CongressVote, summary: CitizenVoteSummary, legal: readonly LegalStatusItem[]) {
  const register = 'register' in vote.record ? vote.record.register : undefined;
  const inventory = 'inventory' in vote.record ? vote.record.inventory : undefined;
  const assent = register?.byAssent === 'yes' && amounts(vote.tallies).every(count => !count);
  const records = readableSourceUrls([vote.officialUrl, vote.sessionUrl, ...vote.sourceUrls].filter((url): url is string => Boolean(url)));
  const byGroup = vote.groups.length > 0 && vote.groups.every(group =>
    congressGroupDisplayLabel(group.label) !== 'Grupo sin identificar' && amounts(group.tallies).every(value => value !== null));
  const fact = vote.explanation?.fact?.outcome === vote.outcome ? vote.explanation?.fact : undefined;
  const exactScope = fact?.proposal && readableSourceUrl(fact.resultSource) && !fact.contentPending;
  const exactAct = !vote.explanation?.detailPending && Boolean(exactScope || (summary.verification.level === 'documented' && records.length));
  const collective = vote.identity ? reviewedVoteCollectives[vote.identity] : undefined;
  const groupReason = !vote.groups.length ? 'No consta un desglose por grupo.' : 'Hay cifras o adscripciones que la documentación disponible no acredita.';
  const fields: Field[] = [
    check('Identidad, fecha y título', Boolean(vote.id && vote.date && vote.title && records.length), 'Falta una referencia oficial legible que permita identificar el acto.'),
    check('Resultado formal', vote.outcome !== 'unknown' && records.length > 0, 'Falta confirmar la decisión formal en el acta o el Diario de Sesiones.'),
    assent ? {label:'Recuento numérico y desglose',state:'not-applicable',reason:'El acto se aprobó por asentimiento, sin recuento numérico.'} :
      check('Recuento total', amounts(vote.tallies).every(value => value !== null), 'No constan todos los totales por sentido.'),
    ...(!assent ? [check('Recuento por grupo', byGroup, groupReason)] : []),
    check('Texto exacto y explicación del acto', exactAct, vote.explanation?.detailReason || 'Falta una explicación cotejada con el texto o la decisión concreta de este acto.'),
    collective?.scope === 'trámite' ? {label:'Colectivos del acto',state:'not-applicable',reason:'No tiene un efecto directo sobre un colectivo.'} :
      check('Colectivos del acto', Boolean(collective ? collective.scope !== 'enmienda' && collective.scope !== 'apartado' && records.length : summary.affectedSource), 'Falta confirmar el colectivo afectado por el acto exacto.'),
    check('Fuente oficial legible', records.length > 0, 'Falta una fuente oficial legible para el acto.'),
    check('Situación jurídica', legal.length > 0 && legal.every(item => item.status !== 'unknown' && item.sources.length > 0), 'Falta confirmar documentalmente la situación de alguna medida vinculada.'),
    {label:'Comparación detallada',state:complementaryAvailability(Boolean(summary.comparison)),reason: summary.comparison ? undefined : 'No consta una comparación cuantitativa equivalente en el resumen ciudadano.'},
  ];
  const checked = [fact?.reviewedOn && {label:'Acto parlamentario',date:fact.reviewedOn},
    inventory?.verification.evidenceIds.length && {label:'Acto parlamentario',date:inventory.verification.reviewedOn},
    ...legal.map(item => item.reviewedOn && item.sources.length && ({label:item.title,date:item.reviewedOn}))].filter((item): item is { label: string; date: string } => Boolean(item));
  const published = legal.flatMap(item => item.dates.filter(date => /^Publicación\b/.test(date.label)).map(date => ({ label: date.label + ' · ' + item.title, date: date.date })));
  if (fact?.law && readableSourceUrl(fact.law.source) && !published.some(item => item.date === fact.law?.publishedOn)) published.push({label:'Publicación en el BOE · ' + fact.law.title,date:fact.law.publishedOn});
  return { fields, checked, published, updated: vote.documentaryUpdatedOn,
    noPublication: legal.length > 0 && legal.every(item => noPublicationStatuses.has(item.status)) };
}

export function VoteDocumentationStatus({vote,summary,legal}: {vote:CongressVote;summary:CitizenVoteSummary;legal:readonly LegalStatusItem[]}) {
  const {fields,checked,published,updated,noPublication}=voteDocumentationStatus(vote,summary,legal);
  const pending=fields.filter(field=>field.state==='pending');
  const others=fields.filter(field=>field.state!=='pending');
  const dateList=(rows: readonly { label:string; date:string }[], empty:string)=> rows.length
    ? <ul>{[...new Map(rows.map(row=>[row.label+row.date,row])).values()].map(row=><li key={row.label+row.date}>{row.label}: <time dateTime={row.date}>{formatDate(row.date)}</time></li>)}</ul>
    : empty;
  const fieldList=(rows: readonly Field[])=><ul>{rows.map(field=><li key={field.label}><strong>{field.label}:</strong> {labels[field.state]}{field.reason ? ' · '+field.reason : ''}</li>)}</ul>;
  return <section className="document-section" aria-labelledby="vote-document-check-heading">
    <h2 id="vote-document-check-heading">Comprobación de la ficha</h2>
    {pending.length > 0 && <><h3>Información esencial pendiente</h3>{fieldList(pending)}</>}
    <details className="right-disclosure"><summary>Fechas y demás comprobaciones</summary>
      <dl className="right-dates">
        <div><dt>Fecha de votación</dt><dd><time dateTime={vote.date}>{formatDate(vote.date)}</time></dd></div>
        <div><dt>Publicación oficial vinculada</dt><dd>{dateList(published,noPublication ? 'No corresponde una publicación normativa de este expediente.' : 'No consta una fecha de publicación vinculada en la evidencia de esta ficha.')}</dd></div>
        <div><dt>Comprobación documental</dt><dd>{dateList(checked,'No consta una fecha de comprobación específica; la consulta automática no equivale a una revisión.')}</dd></div>
        <div><dt>Actualización documentada de la ficha</dt><dd>{updated ? <time dateTime={updated}>{formatDate(updated)}</time> : 'No consta una fecha de actualización individual.'}</dd></div>
      </dl>
      <p className="vote-source-note">Estas comprobaciones se refieren a los campos indicados; no certifican la vigencia íntegra de las normas.</p>
      {fieldList(others)}
    </details>
  </section>;
}
