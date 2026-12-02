import { DOMParser } from '@xmldom/xmldom';
import type { createBoeConnector } from '../sources/boe.ts';
import type { createCongressConnector } from '../sources/congress.ts';
import { publicSourceUrl, sourceText, SourceError, type SourceClient } from '../sources/http.ts';
import { normalize, select } from './selection.ts';

type Boe = ReturnType<typeof createBoeConnector>;
type Congress = ReturnType<typeof createCongressConnector>;

async function legalAnalysis(boe: Pick<Boe, 'analysis'>, id: string) {
  try {
    return await boe.analysis(id);
  } catch (error) {
    if (error instanceof SourceError && error.status === 404) return null;
    throw error;
  }
}

export async function inspectChange(
  boe: Pick<Boe, 'original' | 'analysis' | 'block'>, day: string, id: string, base?: { id: string; block: string },
) {
  const original = await boe.original(day, id);
  const disclosures = await legalAnalysis(boe, id);
  const selected = select({ id, title: original.data.metadata.title, original: original.data.original },
    disclosures?.data.subjects.flatMap(({ label }) => label ? [label] : []) ?? []);
  const pending: string[] = [];
  if (!disclosures) pending.push('Análisis consolidado de la norma modificadora no disponible. Cotejar el original.');
  let comparison = null;
  let baseAnalysis = null;
  if (base) {
    baseAnalysis = base.id === id ? disclosures : await legalAnalysis(boe, base.id);
    try {
      const part = await boe.block(base.id, base.block);
      const versions = part.data.block.versions;
      const matches = versions.map((item, index) => ({ item, index }))
        .filter(({ item }) => item.modifyingId === id && item.publicationDate === day);
      if (matches.length === 1 && matches[0]) {
        const { item: after, index } = matches[0];
        const before = versions[index - 1] ?? null;
        comparison = { source: part.source, baseId: base.id, blockId: base.block, before, after };
        if (!before) pending.push('Falta una redacción anterior en el bloque. Verificar si es una incorporación.');
      } else {
        pending.push('El bloque no identifica una única versión para esa norma y fecha de publicación.');
      }
    } catch (error) {
      if (!(error instanceof SourceError) || error.status !== 404) throw error;
      pending.push('Bloque consolidado no disponible. Localizar la redacción previa en publicaciones oficiales.');
    }
  } else pending.push('Seleccionar el artículo afectado y cotejar su redacción anterior.');
  return { status: 'editorial-review-pending', selected, original, disclosures, baseAnalysis, comparison, pending };
}

function possibleRatification(vote: Awaited<ReturnType<Congress['vote']>>['data'], rank: string | null): boolean {
  const voteGroup = normalize(vote.heading ?? '');
  const item = normalize([vote.subject, ...vote.subgroup].filter(Boolean).join(' '));
  return normalize(rank ?? '') === 'real decreto ley' &&
    /\bconvalidacion\b/.test(voteGroup) && !item.includes('tramitacion como proyecto de ley');
}

export async function inspectParliament(
  boe: Pick<Boe, 'original'>, congress: Pick<Congress, 'initiatives' | 'vote'>,
  input: { day: string; law: string; initiativesUrl: string; dossier: string; voteUrl: string; voteFile?: string },
) {
  const law = await boe.original(input.day, input.law);
  const initiatives = await congress.initiatives(input.initiativesUrl);
  const initiative = initiatives.data.find(({ dossier }) => dossier === input.dossier);
  if (!initiative) throw new Error('El expediente no figura en la exportación oficial seleccionada.');
  const vote = await congress.vote(input.voteUrl, input.voteFile);
  if (vote.data.legislature !== initiative.legislature ||
      (vote.data.date > input.day && !possibleRatification(vote.data, law.data.metadata.rank?.label ?? null)) ||
      (initiative.filedOn && vote.data.date < initiative.filedOn)) {
    throw new Error('La legislatura o la cronología de la votación resulta incompatible con ese expediente.');
  }
  const exactSubject = normalize(vote.data.subject ?? '') === normalize(initiative.title);
  return {
    status: 'editorial-review-pending',
    law: { id: input.law, title: law.data.metadata.title, source: law.source },
    initiative: { data: initiative, source: initiatives.source },
    vote,
    exactSubject,
    pending: 'Cotejar en el expediente y el acta el número de expediente, texto, fase y resultado antes de publicar el vínculo.',
  };
}

export async function inspectHistoricalParliament(
  boe: Pick<Boe, 'original'>, congress: Pick<Congress, 'vote'>, client: SourceClient,
  input: { day: string; law: string; dossierUrl: string; dossier: string; voteUrl: string; voteFile?: string },
) {
  const page = publicSourceUrl(input.dossierUrl);
  const number = page.searchParams.get('_iniciativas_id');
  if (!['www.congreso.es', 'congreso.es'].includes(page.hostname) ||
      !/^\/(?:es\/)?busqueda-de-iniciativas$/.test(page.pathname) ||
      page.searchParams.get('_iniciativas_mode') !== 'mostrarDetalle' || number !== input.dossier ||
      !/^\d{3}\/\d{6}$/.test(input.dossier)) {
    throw new Error('Usa el enlace oficial al detalle del expediente indicado.');
  }
  const law = await boe.original(input.day, input.law);
  const dossier = await client.get(page.href, { accept: 'text/html', maxBytes: 2_000_000 });
  const html = sourceText(dossier.bytes);
  const bulletin = /<ul\b[^>]*\bclass=["'][^"']*\bboes\b[^"']*["'][^>]*>[\s\S]*?<\/ul>/i.exec(html)?.[0];
  const bulletinText = bulletin
    ? new DOMParser({ onError: () => undefined }).parseFromString(bulletin, 'text/html').documentElement?.textContent
    : null;
  const publishedTitle = normalize(law.data.metadata.title);
  const publicationFound = publishedTitle.length > 0 && normalize(bulletinText ?? '').includes(publishedTitle);
  const voteFound = Array.from(html.matchAll(/<a\b[^>]*\shref\s*=\s*(?:"([^"]+)"|'([^']+)')/gi)).some((anchor) => {
    const href = anchor[1] ?? anchor[2];
    if (!href) return false;
    try {
      return new URL(href.replaceAll('&amp;', '&'), page).href === input.voteUrl;
    } catch {
      return false;
    }
  });
  const vote = await congress.vote(input.voteUrl, input.voteFile);
  if (vote.data.date > input.day && !possibleRatification(vote.data, law.data.metadata.rank?.label ?? null)) {
    throw new Error('La votación es posterior a la publicación y su fase no corresponde a una convalidación.');
  }
  return {
    status: 'editorial-review-pending',
    law: { id: input.law, title: law.data.metadata.title, source: law.source },
    initiative: { dossier: input.dossier, source: dossier.source, publicationFound, voteFound },
    vote,
    pending: publicationFound && voteFound
      ? 'El expediente enlaza la votación y recoge la publicación. Cotejar la fase y los recuentos con el acta antes de publicar.'
      : 'Falta una de las coincidencias en el expediente. Verificar el vínculo en las actas y el BOE.',
  };
}
