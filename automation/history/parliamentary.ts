import { acquisitionRetryEligible, fichaPolicy, recentAcquisitionDay, retryEligible } from '../../shared/model/ficha-policy.ts';
import { reviewedCongressNotes } from '../../shared/data/congress-explanation-notes.ts';
import { singleAmendment } from '../../shared/data/amendment-identity.ts';
import { amendmentPublication, extractAmendmentExcerpt, pdfText } from './amendment-excerpts.ts';
import { readFile } from 'node:fs/promises';
import { writeJson } from './checkpoints.ts';
import { createCongressConnector } from '../sources/congress.ts';
import { createSourceClient, sharedSourceCacheDirectory, publicSourceUrl, sourceText, SourceError, type SourceClient } from '../sources/http.ts';
import { congressVoteLinks } from '../weekly/parliament.ts';
import { date } from '../../shared/validation/fields.ts';
import { SCOPE_START } from '../../shared/model/dataset.ts';
import { congressSourceKey, type CongressRegisterVote, type CongressPublicationExcerpt } from '../../shared/data/congress-register.ts';
import { registerScope } from '../../shared/data/congress-scope.ts';
import { collectCongressRecord, publishCongressRegister } from './congress-register.ts';
import { dailyLane, dailySlot, dailyJobReport } from './parliamentary-schedule.ts';

const congressPage = 'https://www.congreso.es/es/opendata/votaciones';
const statePath = 'data/history/parliamentary/acquisition.json';
const roman = ['XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'];
const htmlOptions = { accept: 'text/html', maxBytes: 3_000_000 };
const kinds = ['congress-catalog', 'congress-session', 'congress-vote', 'senate-catalog', 'senate-dossier', 'congress-initiative-catalog', 'congress-initiatives', 'congress-initiative-detail', 'congress-publication'] as const;
type Kind = typeof kinds[number];
type Job = { kind: Kind; url: string; legislature: string; day?: string; dossier?: string; detailUrl?: string; initiativeUrl?: string };
type Checkpoint = Job & { attempts: number; attemptedOn?: string; consecutiveFailures?: number; hash?: string; error?: string; records?: object[]; vote?: CongressRegisterVote };
type State = { schemaVersion: 1; jobs: Record<string, Checkpoint> };

function congressCatalogue(legislature?: string, day?: string) {
  const url = new URL(congressPage);
  if (day) url.searchParams.set('targetDate', day.split('-').reverse().join('/'));
  if (legislature) url.searchParams.set('targetLegislatura', legislature);
  return url.href;
}

function congressDates(html: string): string[] {
  const days = new Set<string>();
  const declared = /\bvar\s+diasVotaciones\s*=\s*\[([\d,\s]+)\]/.exec(html)?.[1];
  for (const raw of declared?.match(/\b\d{8}\b/g) ?? []) {
    const day = raw.replace(/^(\d{4})(\d{2})(\d{2})$/, '$1-$2-$3');
    if (day >= SCOPE_START) days.add(date(day, 'día del catálogo del Congreso'));
  }
  const matches = html.matchAll(/(?:targetDate=|<option\b[^>]*?\bvalue\s*=\s*['"])(\d{2})(?:%2f|\/)(\d{2})(?:%2f|\/)(\d{4})(?!\d)/gi);
  for (const [, day, month, year] of matches) {
    const value = year + '-' + month + '-' + day;
    if (value >= SCOPE_START) days.add(date(value, 'día del catálogo del Congreso'));
  }
  return [...days];
}

function identity(job: Job) {
  if (job.kind === 'congress-initiatives') return job.kind + ':' + new URL(job.url).pathname.replace(/__\d+\.json$/, '');
  if (job.kind !== 'congress-vote') return job.kind + ':' + job.url;
  // El sufijo del fichero puede cambiar al republicarse el mismo voto.
  return job.kind + ':' + new URL(job.url).pathname.replace(/\/VOT_\d+\.json$/i, '').toLowerCase();
}

function checkJob(job: Job) {
  const url = publicSourceUrl(job.url);
  const congress = job.kind.startsWith('congress');
  if (!kinds.includes(job.kind) ||
      !(congress ? ['www.congreso.es', 'congreso.es'] : ['www.senado.es', 'senado.es']).includes(url.hostname)) {
    throw new Error('Punto de control parlamentario inválido.');
  }
}

function enqueue(state: State, job: Job) {
  checkJob(job);
  const id = identity(job);
  const old = state.jobs[id];
  if (!old) state.jobs[id] = { ...job, attempts: 0 };
  else if (old.url !== job.url) state.jobs[id] = { ...old, ...job, attemptedOn: undefined, consecutiveFailures: 0 };
  else {
    if (job.dossier) old.dossier = job.dossier;
    if (job.detailUrl) old.detailUrl = job.detailUrl;
    if (job.initiativeUrl) old.initiativeUrl = job.initiativeUrl;
  }
}

function activeCongressLegislature(jobs: readonly Checkpoint[]) {
  return roman.filter(label => jobs.some(job => job.kind === 'congress-catalog' && job.legislature === label)).at(-1);
}
function refreshCongressCatalogue(job: Job, activeLegislature?: string) {
  return job.kind === 'congress-catalog' && (!job.legislature || job.legislature === activeLegislature);
}
function isDiscovery(job: Checkpoint, today: string, activeLegislature?: string) {
  return refreshCongressCatalogue(job,activeLegislature) || job.kind === 'congress-initiative-catalog' ||
    ((job.kind === 'congress-session' || job.kind === 'congress-vote') && recentAcquisitionDay(today,job.day));
}

export async function acquireParliament(client: SourceClient, state: State, today: string, limit: number, documentsOnly = false) {
  const congress = createCongressConnector(client);
  enqueue(state, { kind: 'congress-catalog', url: congressPage, legislature: '' });
  for (const legislature of roman.slice(0, 2)) {
    enqueue(state, { kind: 'congress-catalog', url: congressCatalogue(legislature), legislature });
  }
  enqueue(state, { kind: 'congress-initiative-catalog', url: 'https://www.congreso.es/es/opendata/iniciativas', legislature: '' });
  for (const job of Object.values(state.jobs)) checkJob(job);

  // Reutiliza solo expedientes realmente enlazados en la sesión.
  function amendmentSources(job: Checkpoint) {
    if (!job.vote || registerScope(job.vote).state==='excluded' || !singleAmendment(job.vote.subsection)) return;
    const identity = congressSourceKey(job.vote.url);
    if (!identity) return;
    const note = reviewedCongressNotes[identity.id];
    if (note && !note.detailPending) return;
    const dossier = job.dossier ?? job.vote.dossier ?? note?.dossier;
    if (!dossier || (note?.dossier && note.dossier !== dossier)) return;
    const detail = job.initiativeUrl ? state.jobs['congress-initiative-detail:' + job.initiativeUrl] : undefined;
    const publications = (detail?.records?.[0] as { publications?: string[] } | undefined)?.publications ?? [];
    const urls = [...new Set([...(note?.sources ?? []), ...publications].flatMap(address => {
      const url = amendmentPublication(address, identity.legislature);
      return url ? [url] : [];
    }))];
    return { identity, dossier, urls };
  }
  const queueDetails = () => {
    for (const job of Object.values(state.jobs)) if (job.kind === 'congress-vote' && job.vote && registerScope(job.vote).state!=='excluded' && job.initiativeUrl && job.dossier) {
      enqueue(state, { kind: 'congress-initiative-detail', url: job.initiativeUrl, legislature: job.legislature, dossier: job.dossier });
    }
    for (const job of Object.values(state.jobs)) if (job.kind === 'congress-vote') {
      const info = amendmentSources(job);
      if (!info) continue;
      for (const url of info.urls.slice(0, 4)) enqueue(state, { kind: 'congress-publication', url, legislature: String(info.identity.legislature), dossier: info.dossier });
    }
  };
  queueDetails();
  const activeLegislature = activeCongressLegislature(Object.values(state.jobs));
  const refreshDaily = (job: Job) => refreshCongressCatalogue(job,activeLegislature);
  // Revisitamos sesiones antiguas si falta el enlace humano al acta, sin superar el presupuesto del lote.
  const missingDetailDays = new Set(Object.values(state.jobs)
    .filter((job) => job.kind === 'congress-vote' && job.vote && registerScope(job.vote).state!=='excluded' && !job.detailUrl && !job.vote.detailUrl)
    .map((job) => job.day));
  const missingDocumentDays = new Set(Object.values(state.jobs).filter(job=>job.kind==='congress-vote'&&job.vote&&registerScope(job.vote).state!=='excluded'&&(!job.dossier||!job.initiativeUrl)).map(job=>job.day));
  const attempted = new Set<string>();
  for (let index = 0; index < limit; index += 1) {
    queueDetails();
    const slot=dailySlot(index,today);
    // Dentro del mismo carril, tipo, año e intentos, preferir documentos que
    // pueden resolver la admisión o el contenido esencial de un acto pendiente.
    const usefulDossiers = new Set(Object.values(state.jobs).flatMap(job => {
      if (!job.vote || !job.dossier) return [];
      const scope = registerScope(job.vote).state;
      if (scope === 'excluded') return [];
      return scope === 'pending' || (!job.detailUrl && !job.vote.detailUrl) || (!job.vote.initiativeObject && !job.vote.publicationExcerpt) ? [job.legislature + ':' + job.dossier] : [];
    }));
    const usefulDocument = (job: Checkpoint) => (job.kind === 'congress-initiative-detail' || job.kind === 'congress-publication') && job.dossier && usefulDossiers.has(job.legislature + ':' + job.dossier) ? 0 : 1;
    const next = Object.values(state.jobs).filter((job) => {
      if (!job.kind.startsWith('congress') || attempted.has(identity(job)) || (job.day && (job.day < SCOPE_START || job.day > today))) return false;
      if (job.attemptedOn === today) return false;
      const discovery = isDiscovery(job,today,activeLegislature);
      if (job.error && !acquisitionRetryEligible(today,job.attemptedOn,job.consecutiveFailures ?? 1,discovery)) return false;
      if (documentsOnly) return (job.kind === 'congress-initiative-detail' || job.kind === 'congress-publication') && (!job.hash || Boolean(job.error));
      if (!job.hash || job.error || !job.attemptedOn) return true;
      if (job.kind === 'congress-vote' && !job.vote) return true;
      if (job.kind === 'congress-session' && recentAcquisitionDay(today,job.day)) return true;
      if (job.kind === 'congress-session' && (missingDetailDays.has(job.day)||missingDocumentDays.has(job.day)) &&
          retryEligible(today,job.attemptedOn,fichaPolicy.cooldownDays)) return true;
      if ((job.kind === 'congress-initiative-detail' || job.kind === 'congress-publication') && retryEligible(today,job.attemptedOn,fichaPolicy.cooldownDays)) return true;
      if (!job.kind.endsWith('catalog')) return false;
      return refreshDaily(job) || Date.parse(today) - Date.parse(job.attemptedOn) >= 7 * 86_400_000;
    }).sort((a,b)=>{
      const laneRank=(job:Checkpoint)=>{
        const lane=dailyLane(job,today);
        return lane===slot.lane?0:lane==='shared'?2:1;
      };
      const priority=(job:Checkpoint)=>{
        if(documentsOnly)return job.error?0:1;
        if(index===0&&job.kind==='congress-catalog'&&!job.legislature)return 0;
        if(index===1&&job.kind==='congress-catalog'&&job.legislature===activeLegislature)return 0;
        if(job.kind===slot.kind)return 1;
        return 2;
      };
      const aLane=dailyLane(a,today),bLane=dailyLane(b,today);
      return (documentsOnly?0:laneRank(a)-laneRank(b))||priority(a)-priority(b)||
        (aLane==='historical'&&bLane==='historical'?slot.yearRank(a.day)-slot.yearRank(b.day):0)||
        a.attempts-b.attempts||usefulDocument(a)-usefulDocument(b)||
        (aLane==='current'&&bLane==='current'?(b.day??'').localeCompare(a.day??''):(a.day??'').localeCompare(b.day??''))||
        identity(a).localeCompare(identity(b));
    })[0];
    if (!next) break;
    attempted.add(identity(next));
    next.attempts += 1;
    next.attemptedOn = today;
    try {
      if (next.kind === 'congress-initiative-catalog') {
        const { bytes, source } = await client.get(next.url, htmlOptions);
        const links = [...sourceText(bytes).matchAll(/\bhref\s*=\s*['"]((?:https:\/\/www\.congreso\.es)?\/webpublica\/opendata\/iniciativas\/(?:PropuestasDeReforma|ProyectosDeLey|ProposicionesDeLey)__\d{14}\.json)['"]/g)];
        if (!links.length) throw new SourceError('format', 'El catálogo no ofrece exportaciones de iniciativas reconocidas.');
        for (const [, href] of links) enqueue(state, {
          kind: 'congress-initiatives', url: new URL(href!, next.url).href, legislature: '',
        });
        next.hash = source.sha256;
      } else if (next.kind === 'congress-initiatives') {
        const { data, source } = await congress.initiatives(next.url);
        next.records = data.filter(({ legislature }) => legislature >= 14)
          .map(({ id, legislature, dossier, type, filedOn, state, outcome }) =>
            ({ id, legislature, dossier, type, filedOn, state, outcome }));
        next.hash = source.sha256;
      } else if (next.kind === 'congress-initiative-detail') {
        const address = canonicalCongressInitiative(next.url, next.dossier);
        if (!address) throw new SourceError('format', 'El expediente no tiene una URL inequívoca.');
        const { bytes, source } = await client.get(address, htmlOptions);
        const html = sourceText(bytes);
        if (!next.dossier || !html.includes(next.dossier)) throw new SourceError('format', 'El expediente no consta en el documento recuperado.');
        const publications = extractCongressPublications(html, Number(next.legislature));
        const excerpt = extractInitiativeObject(html, next.dossier);
        if (!publications.length && !excerpt) throw new SourceError('format', 'El expediente todavía no ofrece texto o publicaciones reconocidas.');
        next.records = [{ publications, address, ...(excerpt ? { excerpt } : {}) }];
        next.hash = source.sha256;
      } else if (next.kind === 'congress-publication') {
        if (!next.dossier || !amendmentPublication(next.url, Number(next.legislature))) throw new SourceError('format', 'Publicación no identificada.');
        const { bytes, source } = await client.get(next.url, { accept: 'application/pdf', mediaTypes: ['application/pdf', 'application/octet-stream'], maxBytes: 12_000_000, persistent: true });
        if (Buffer.from(bytes.subarray(0, 5)).toString('ascii') !== '%PDF-') throw new SourceError('format', 'El documento no contiene una cabecera PDF.');
        const document = pdfText(bytes);
        const excerpts: Record<string, CongressPublicationExcerpt> = {};
        for (const candidate of Object.values(state.jobs)) {
          const info = amendmentSources(candidate);
          if (!candidate.vote || !info || info.dossier !== next.dossier || !info.urls.includes(next.url)) continue;
          const excerpt = extractAmendmentExcerpt(document, candidate.vote, info.dossier, next.url, source.sha256);
          if (excerpt) excerpts[info.identity.id] = excerpt;
        }
        next.records = [{ excerpts }];
        next.hash = source.sha256;
      } else if (next.kind === 'congress-vote') {
        next.vote = await collectCongressRecord(congress, next.url, today, next.dossier);
        next.hash = next.vote.sha256;
      } else {
        const { bytes, source } = await client.get(next.url, htmlOptions);
        const html = sourceText(bytes);
        if (!next.legislature) {
          const selector = /<select\b[^>]*\bid="_votaciones_legislatura"[^>]*>([\s\S]*?)<\/select>/i.exec(html)?.[1];
          for (const match of selector?.matchAll(/<option\b[^>]*>\s*([IVX]+)\s+Legislatura\b/gi) ?? []) {
            const legislature = match[1]?.toUpperCase();
            if (legislature && roman.includes(legislature)) {
              enqueue(state, { kind: 'congress-catalog', url: congressCatalogue(legislature), legislature });
            }
          }
        }
        const links = congressVoteLinks(html).filter((url) => {
          const day = /\/(\d{4})(\d{2})(\d{2})\/Votacion/i.exec(url)?.slice(1).join('-') ?? '';
          return day >= SCOPE_START && (!next.day || next.day === day);
        });
        if (next.kind === 'congress-session' && !links.length) {
          throw new SourceError('format', 'La sesión enlazada no ofrece ficheros JSON.');
        }
        if (next.legislature && next.kind === 'congress-catalog') {
          const dates = congressDates(html);
          if (!dates.length) throw new SourceError('format', 'El catálogo no ofrece fechas comprobables de sesiones.');
          for (const day of dates.filter(day=>day<=today)) enqueue(state, { kind: 'congress-session', url: congressCatalogue(next.legislature, day), legislature: next.legislature, day });
        }
        const dossiers = new Map<string, string>();
        const details = new Map<string, string>();
        for (const match of html.matchAll(/\bhref\s*=\s*["']((?:https:\/\/www\.congreso\.es)?\/webpublica\/opendata\/votaciones\/Leg\d+\/Sesion\d+\/\d{8}\/Votacion\d+\/VOT_\d+\.pdf(?:#page=\d+)?)["']/gi)) {
          const detail = new URL(match[1]!, congressPage).href;
          const key = congressSourceKey(detail)?.id;
          if (key) details.set(key, detail);
        }
        const initiatives = new Map<string, string>();
        if (next.kind === 'congress-session') {
          for (const card of html.split(/<div\s+id="accordionEst\d+"/i).slice(1)) {
            const candidates = [...new Set([...card.matchAll(/_iniciativas_id=(\d{3}(?:\/|%2f)\d{6})["&]/gi)]
              .map((match) => match[1]?.replace(/%2f/i, '/')))];
            const dossier = candidates.length === 1 ? candidates[0] : undefined;
            const cardLinks = congressVoteLinks(card);
            const href = [...card.matchAll(/\bhref\s*=\s*["']([^"']+)["']/gi)].map((match) => match[1] ?? '').find((value) => /_iniciativas_id=/i.test(value));
            if (dossier) for (const link of cardLinks) {
              dossiers.set(link, dossier);
              if (href) {
                const target = new URL(href.replaceAll('&amp;', '&'), congressPage);
                if (target.protocol === 'https:' && ['www.congreso.es', 'congreso.es'].includes(target.host) && target.searchParams.get('_iniciativas_id') === dossier) initiatives.set(link, target.href);
              }
            }
          }
        }
        for (const url of links) {
          const [, legislature, year, month, day] = /\/Leg(\d+)\/Sesion\d+\/(\d{4})(\d{2})(\d{2})\//i.exec(url) ?? [];
          enqueue(state, { kind: 'congress-vote', url, legislature: legislature ?? '', day: [year, month, day].join('-'), dossier: dossiers.get(url),
            detailUrl: details.get(congressSourceKey(url)?.id ?? ''), initiativeUrl: initiatives.get(url) });
        }
        next.hash = source.sha256;
      }
      delete next.error;
      next.consecutiveFailures = 0;
    } catch (error) {
      next.consecutiveFailures = (next.consecutiveFailures ?? 0) + 1;
      next.error = error instanceof SourceError
        ? error.category + (error.status ? '-' + error.status : '')
        : 'format';
      if (next.kind === 'congress-initiative-detail' || next.kind === 'congress-publication') {
        console.warn(next.kind + ': ' + next.error + ' · ' + (error instanceof SourceError ? error.message : 'No se pudo interpretar el documento PDF.'));
      }
    }
  }
  return state;
}

export function parliamentaryCoverage(state: State, today: string) {
  const jobs = Object.values(state.jobs).filter(job => job.kind.startsWith('congress'));
  const breakdown = new Map<string, { chamber: 'congress' | 'senate'; year: string | null; located: number; processed: number; errors: number }>();
  const congressInitiatives = new Set<string>();
  for (const job of jobs) {
    const chamber = job.kind.startsWith('congress') ? 'congress' : 'senate';
    const year = job.day?.slice(0, 4) ?? null;
    const key = chamber + '/' + year;
    const row = breakdown.get(key) ?? { chamber, year, located: 0, processed: 0, errors: 0 };
    if (job.kind === 'congress-vote') {
      row.located += 1;
      if (job.hash) row.processed += 1;
    }
    if (job.kind === 'congress-initiatives') {
      for (const entry of (job.records ?? []) as { id: string }[]) congressInitiatives.add(entry.id);
    }
    if (job.error) row.errors += 1;
    breakdown.set(key, row);
  }
  const sessions = jobs.filter(({ kind }) => kind === 'congress-session');
  const dossiers = jobs.filter(({ kind }) => kind === 'congress-initiative-detail');
  const attempts = jobs.flatMap(({ attemptedOn }) => attemptedOn ?? []);
  const lastAttempt=attempts.sort().at(-1);
  const activeLegislature=activeCongressLegislature(jobs);
  return {
    schemaVersion: 1, scopeStart: SCOPE_START, lastAttempt: lastAttempt ?? today,
    ...(lastAttempt?{dailySearch:dailyJobReport(jobs,lastAttempt,job=>isDiscovery(job,lastAttempt,activeLegislature))}:{}),
    status: 'partial',
    congressInitiativesLocated: congressInitiatives.size,
    lastSuccess: jobs.filter(({ hash, error }) => hash && !error).flatMap(({ attemptedOn }) => attemptedOn ?? []).sort().at(-1) ?? null,
    sessionsLocated: sessions.length, sessionsProcessed: sessions.filter(({ hash }) => hash).length,
    dossiersLocated: dossiers.length, dossiersProcessed: dossiers.filter(({ hash }) => hash).length,
    pending: jobs.filter(({ hash, error }) => !hash || error).length,
    breakdown: [...breakdown.values()].sort((a, b) => a.chamber.localeCompare(b.chamber) || (a.year ?? '').localeCompare(b.year ?? '')),
  };
}

/** Los enlaces relativos del catálogo pueden carecer del prefijo de idioma y provocar HTTP 302.
 * Se normaliza únicamente la ruta conocida, sin cambiar legislatura ni identificador. */
export function canonicalCongressInitiative(address: string, dossier?: string) {
  try {
    const url = publicSourceUrl(address);
    if (!['congreso.es', 'www.congreso.es'].includes(url.host) || !dossier || !/^\d{3}\/\d{6}$/.test(dossier) ||
        url.searchParams.get('_iniciativas_id') !== dossier || !/^[IVX]+$/.test(url.searchParams.get('_iniciativas_legislatura') ?? '')) return;
    if (url.pathname === '/busqueda-de-iniciativas') url.pathname = '/es/busqueda-de-iniciativas';
    return url.href;
  } catch { return; }
}

/** Extrae solo enlaces publicados en el expediente de la legislatura correcta. */
export function extractCongressPublications(html: string, legislature: number) {
  const links = new Set<string>();
  for (const match of html.matchAll(/\bhref\s*=\s*["']([^"']+)["']/gi)) {
    try {
      const url = new URL((match[1] ?? '').replaceAll('&amp;', '&'), congressPage);
      if (url.protocol === 'https:' && ['www.congreso.es', 'congreso.es'].includes(url.host) &&
          !url.username && !url.password && url.pathname.startsWith('/public_oficiales/L' + legislature + '/CONG/') &&
          /\.pdf$/i.test(url.pathname)) links.add(url.href);
    } catch { /* enlace ajeno a la documentación */ }
  }
  return [...links].slice(0, 40);
}

/** Solo conserva un objeto explícitamente rotulado en la página del expediente.
 * No usa el cuerpo indiscriminado ni presenta el objeto como texto de una enmienda. */
export function extractInitiativeObject(html: string, dossier: string): string | undefined {
  if (!/^\d{3}\/\d{6}$/.test(dossier) || !html.includes(dossier)) return;
  const clean = (value: string) => value.replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ').trim();
  const candidates = [...html.matchAll(/<(?:dt|th|strong|label)\b[^>]*>\s*Objeto\s*:?\s*<\/(?:dt|th|strong|label)>\s*(?:<\/tr>\s*<tr[^>]*>\s*)?<(?:dd|td|p|div|span)\b[^>]*>([\s\S]{20,6000}?)<\/(?:dd|td|p|div|span)>/gi)]
    .map(match => clean(match[1] ?? '')).filter(value => value.length >= 30 && value.length <= 1200 && !/&[a-z#0-9]+;/i.test(value));
  const distinct = [...new Set(candidates)];
  return distinct.length === 1 ? distinct[0] : undefined;
}

async function main() {
  const argument = process.argv[2] ?? '12';
  if (!/^(?:[1-9]|[1-4]\d|50)$/.test(argument)) throw new Error('El lote debe ser de 1 a 50 trabajos.');
  let state: State = { schemaVersion: 1, jobs: {} };
  try {
    state = JSON.parse(await readFile(statePath, 'utf8')) as State;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
  }
  if (state.schemaVersion !== 1 || !state.jobs || Array.isArray(state.jobs)) throw new Error('Versión de puntos de control incompatible.');
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid', dateStyle: 'short' }).format(new Date());
  const client = createSourceClient({ attempts: 1, timeoutMs: 8_000, maxRequests: Number(argument), cacheDirectory: sharedSourceCacheDirectory() });
  await acquireParliament(client, state, today, Number(argument), process.argv.includes('--retry-documentation'));
  const report = parliamentaryCoverage(state, today);
  await writeJson('data/history/parliamentary', 'acquisition.json', state);
  await writeJson('public/data', 'parliamentary-coverage.json', report);
  const excerpts = new Map<string, CongressPublicationExcerpt>();
  for (const job of Object.values(state.jobs)) if (job.kind === 'congress-publication') {
    const found = (job.records?.[0] as { excerpts?: Record<string, CongressPublicationExcerpt> } | undefined)?.excerpts ?? {};
    for (const [id, excerpt] of Object.entries(found)) if (!excerpts.has(id)) excerpts.set(id, excerpt);
  }
  await publishCongressRegister(Object.values(state.jobs).flatMap(({ vote, dossier, detailUrl, initiativeUrl }) => {
    if (!vote) return [];
    const detail = initiativeUrl && state.jobs['congress-initiative-detail:' + initiativeUrl];
    const records = detail ? detail.records as { publications?: string[]; excerpt?: string; address?: string }[] | undefined : undefined;
    const publications = records?.[0]?.publications;
    const excerpt = excerpts.get(congressSourceKey(vote.url)?.id ?? '') ?? vote.publicationExcerpt;
    return [{ ...vote, dossier: dossier ?? vote.dossier ?? excerpt?.dossier ?? null, detailUrl: detailUrl ?? vote.detailUrl, initiativeUrl: records?.[0]?.address ?? initiativeUrl ?? vote.initiativeUrl,
      publicationUrls: [...new Set([...(vote.publicationUrls ?? []), ...(publications ?? [])])],
      ...(records?.[0]?.excerpt && initiativeUrl ? { initiativeObject: records[0].excerpt } : {}),
      ...(excerpt && (!dossier || dossier === excerpt.dossier) ? { publicationExcerpt: excerpt } : {}) }];
  }), today);
  if (process.env.OBSERVATORIO_SOURCE_CACHE === '1') console.error('SOURCE CACHE parliament', JSON.stringify(client.metrics()));
  console.log(JSON.stringify(report));
}

if (import.meta.main) await main();
