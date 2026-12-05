import { reviewedCongressFact,type ReviewedCongressFact } from './reviewed-congress-facts.ts';
import { congressSourceKey, type CongressRegisterVote, type CongressPublicationExcerpt } from './congress-register.ts';
import { reviewedCongressNotes } from './congress-explanation-notes.ts';

const legislatures = ['XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'];
export function congressSessionUrl(day: string, legislature: string | number) {
  const leg = typeof legislature === 'number' ? legislatures[legislature - 14] : legislature.toUpperCase();
  if (!leg || !legislatures.includes(leg) || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return undefined;
  const url = new URL('https://www.congreso.es/es/opendata/votaciones');
  url.searchParams.set('targetDate', day.split('-').reverse().join('/'));
  url.searchParams.set('targetLegislatura', leg);
  return url.href;
}

export type VoteExplanation = { summary: string; forMeaning?: string; againstMeaning?: string;
  scope: string; sources: string[]; detailPending: boolean; fact?: ReviewedCongressFact; dossier?: string; locator?: string; detailReason?: string; officialText?: string; initiativeObject?: string; publicationExcerpt?: CongressPublicationExcerpt };

/** No infiere el contenido de una enmienda ni su resultado formal a partir del título de la iniciativa. */
export function explainCongressRecord(row: CongressRegisterVote): VoteExplanation {
  const source = congressSourceKey(row.url);
  const note = source && reviewedCongressNotes[source.id];
  const fact = reviewedCongressFact(row);
  const heading = row.heading ?? '';
  const subject = row.subject ?? row.title;
  const sub = row.subsection.join(' · ');
  const all = [heading, subject, sub].join(' ').toLocaleLowerCase('es');
  const meanings = (scope: string, forMeaning: string, againstMeaning: string) => ({ scope, forMeaning, againstMeaning });
  let stage: ReturnType<typeof meanings> | { scope: string };
  if (/tramitaci[oó]n como proyecto de ley/i.test(subject)) stage = meanings('Tramitación urgente como ley, no convalidación.',
    'Abrir un procedimiento legislativo que permita enmendar el decreto.', 'No abrir ese procedimiento legislativo.');
  else if (/enmienda[s]? a la totalidad de devoluci[oó]n/.test(all)) stage = meanings('Devolución del proyecto, no aprobación de la ley.',
    'Devolver el proyecto y detener su tramitación en esos términos.', 'Rechazar la devolución y permitir que siga tramitándose.');
  else if (/toma en consideraci[oó]n/.test(all)) stage = meanings('Inicio de tramitación, no aprobación definitiva.',
    'Aceptar que la propuesta se tramite.', 'Rechazar el inicio de su tramitación.');
  else if (/enmienda/.test(sub.toLowerCase()) && !/dictamen/.test(sub.toLowerCase())) stage = meanings('Votación de cambios concretos, no de toda la ley.',
    'Aceptar las enmiendas sometidas a votación.', 'Rechazar esas enmiendas.');
  else if (/votaci[oó]n de conjunto/.test(sub.toLowerCase())) stage = meanings('Votación del texto en conjunto.',
    'Apoyar el texto sometido a votación.', 'Rechazar ese texto.');
  else if (/creaci[oó]n de (?:una )?comisi[oó]n/.test(all)) stage = meanings('Creación de un órgano parlamentario, no una ley de prestaciones.',
    'Aprobar la creación del órgano propuesto.', 'Rechazar su creación.');
  else if (/lectura [uú]nica/.test(all)) stage = meanings('Procedimiento parlamentario.',
    'Aceptar la tramitación en lectura única.', 'Rechazar esa forma de tramitación.');
  else if (/convalidaci[oó]n o derogaci[oó]n/.test(all)) stage = meanings('Convalidación de un decreto-ley.',
    'Mantener el decreto-ley.', 'Votar contra su convalidación.');
  else if (/votaci[oó]n de conjunto/.test(sub.toLowerCase())) stage = meanings('Votación del texto en conjunto.',
    'Apoyar el texto sometido a votación.', 'Rechazar ese texto.');
  else if (/enmienda/.test(sub.toLowerCase()) && !/dictamen/.test(sub.toLowerCase())) stage = meanings('Votación de cambios concretos, no de toda la ley.',
    'Aceptar las enmiendas sometidas a votación.', 'Rechazar esas enmiendas.');
  else if (/proposici(?:[oó]n|ones) no de ley|moci(?:[oó]n|ones)(?:\s|$)/.test(all)) stage = meanings('Iniciativa de impulso político; no modifica por sí sola una ley.',
    'Apoyar la petición concreta sometida a votación.', 'Rechazar esa petición concreta.');
  else if (/avocaci[oó]n/.test(all)) stage = meanings('Competencia para deliberar y votar el proyecto.',
    'Que el Pleno asuma la deliberación y votación final.', 'No asumir esa competencia mediante esta solicitud.');
  else if (/solicitud de pr[oó]rroga/.test(all)) stage = meanings('Ampliación de un plazo parlamentario.',
    'Conceder la prórroga solicitada.', 'Rechazar la prórroga solicitada.');
  else if (/dictamen/.test(all)) stage = meanings('Votación de un dictamen parlamentario.',
    'Apoyar el dictamen concreto.', 'Rechazar el dictamen concreto.');
  else stage = { scope: 'Acto parlamentario; el alcance jurídico concreto requiere cotejo.' };
  return {
    summary: fact ? fact.proposal : note?.summary ?? ('El Congreso sometió a votación ' + subject.replace(/\s+/g, ' ').trim().replace(/\.$/, '') +
      (sub ? '. El apartado votado fue: ' + sub.replace(/\s+/g, ' ') : '') + '.'),
    ...stage,
    detailPending: fact ? false : !note || Boolean(note.detailPending) || !note.sources?.length,
    fact,
    dossier: row.dossier ?? note?.dossier,
    locator: note?.locator ?? (source ? 'Legislatura ' + source.legislature + ' · sesión ' + source.session + ' · votación ' + source.number : undefined),
    detailReason: note?.detailReason ?? 'El registro oficial identifica el asunto y el apartado; falta cotejar el texto íntegro para explicar las medidas concretas.',
    initiativeObject: row.initiativeObject,
    publicationExcerpt: row.publicationExcerpt,
    officialText: [row.heading, row.subject ?? row.title, ...row.subsection].filter(Boolean).join('\n'),
    sources: [...new Set([...(note?.sources ?? []), ...(fact?.sources ?? []), ...(row.publicationUrls ?? []), ...(row.initiativeUrl ? [row.initiativeUrl] : []), ...(row.publicationExcerpt ? [row.publicationExcerpt.url] : [])])],
  };
}
