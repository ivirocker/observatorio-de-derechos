import type { CongressVote } from '../data/congress-votes';
import type { CitizenVoteSummary } from '../data/citizen-vote-summary';
import type { LegalStatusItem } from '../data/vote-legal-status';
import { congressGroupDisplayLabel } from '../data/congress-groups';
import { reviewedVoteCollectives } from '../data/reviewed-vote-collectives';
import { readableSourceUrl, readableSourceUrls } from '../data/readable-sources';
import { voteActKind } from '../data/vote-decision';
import { formatDate } from '../design-system/format';
import { complementaryAvailability, type FieldAvailability } from '../../shared/model/ficha-policy.ts';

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
  const amendment = voteActKind(vote)==='amendment';
  const exactAct = !vote.explanation?.detailPending && Boolean(exactScope || (!amendment && summary.verification.level === 'documented' && records.length));
  const collective = vote.identity ? reviewedVoteCollectives[vote.identity] : undefined;
  const groupReason = !vote.groups.length ? 'No consta un desglose por grupo.' : 'Hay cifras o adscripciones que la documentación disponible no acredita.';
  const fields: Field[] = [
    check('Identidad, fecha y título', Boolean(vote.id && vote.date && vote.title && records.length), 'Falta una referencia oficial legible que permita identificar el acto.'),
    check('Resultado formal', vote.outcome !== 'unknown' && records.length > 0, 'Falta confirmar la decisión formal en el acta o el Diario de Sesiones.'),
    assent ? {label:'Recuento numérico y desglose',state:'not-applicable',reason:'El acto se aprobó por asentimiento, sin recuento numérico.'} :
      check('Recuento total', amounts(vote.tallies).every(value => value !== null), 'No constan todos los totales por sentido.'),
    ...(!assent ? [check('Recuento por grupo', byGroup, groupReason)] : []),
    check('Texto exacto y explicación del acto', exactAct, vote.explanation?.detailReason || (amendment ? 'No hemos podido confirmar el texto exacto de la enmienda o del bloque que se votó.' : 'Falta una explicación cotejada con el texto o la decisión concreta de este acto.')),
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
  const {fields,checked,updated}=voteDocumentationStatus(vote,summary,legal);
  // The missing-table warning is already next to the result. Keep partial group data explained here.
  const pending=fields.filter(field=>field.state==='pending'&&(field.label!=='Recuento por grupo'||vote.groups.length>0));
  const reviews=[...new Map(checked.map(row=>[row.label+'|'+row.date,row])).values()];
  if (!pending.length && !reviews.length && !updated) return null;
  return <section className="document-section vote-check-short" aria-labelledby="vote-document-check-heading">
    <h2 id="vote-document-check-heading">Comprobación de la ficha</h2>
    {pending.length > 0 && <ul>{pending.map(field=>
      <li key={field.label}><strong>{field.label}: Pendiente.</strong> {field.reason}</li>)}</ul>}
    {(reviews.length>0 || updated) && <details className="right-disclosure"><summary>Fechas de revisión</summary>
      {reviews.length>0 && <ul>{reviews.map(row=><li key={row.label+row.date}>{row.label}: <time dateTime={row.date}>{formatDate(row.date)}</time></li>)}</ul>}
      {updated && <p>Actualización documentada: <time dateTime={updated}>{formatDate(updated)}</time>.</p>}
    </details>}
  </section>;
}
