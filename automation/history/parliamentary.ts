import { readFile } from 'node:fs/promises';
import { writeJson } from './checkpoints.ts';
import { createCongressConnector } from '../sources/congress.ts';
import { createSenateConnector } from '../sources/senate.ts';
import { createSourceClient, publicSourceUrl, sourceText, SourceError, type SourceClient } from '../sources/http.ts';
import { congressVoteLinks } from '../weekly/parliament.ts';
import { date } from '../../shared/validation/fields.ts';
import { SCOPE_START } from '../../shared/model/dataset.ts';
import { congressSourceKey, type CongressRegisterVote } from '../../shared/data/congress-register.ts';
import { collectCongressRecord, publishCongressRegister } from './congress-register.ts';

const congressPage = 'https://www.congreso.es/es/opendata/votaciones';
const statePath = 'data/history/parliamentary/acquisition.json';
const roman = ['XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'];
const htmlOptions = { accept: 'text/html', maxBytes: 3_000_000 };
const kinds = ['congress-catalog', 'congress-session', 'congress-vote', 'senate-catalog', 'senate-dossier', 'congress-initiative-catalog', 'congress-initiatives', 'congress-initiative-detail'] as const;
type Kind = typeof kinds[number];
const slots: Kind[] = ['congress-catalog', 'congress-catalog', 'congress-session', 'congress-vote',
  'congress-vote', 'congress-session', 'congress-vote', 'senate-dossier', 'congress-vote', 'congress-initiative-detail', 'congress-initiatives'];
type Job = { kind: Kind; url: string; legislature: string; day?: string; dossier?: string; detailUrl?: string; initiativeUrl?: string };
type Checkpoint = Job & { attempts: number; attemptedOn?: string; hash?: string; error?: string; records?: object[]; vote?: CongressRegisterVote };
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
  else if (old.url !== job.url) state.jobs[id] = { ...old, ...job, attemptedOn: undefined };
  else {
    if (job.dossier) old.dossier = job.dossier;
    if (job.detailUrl) old.detailUrl = job.detailUrl;
    if (job.initiativeUrl) old.initiativeUrl = job.initiativeUrl;
  }
}

export async function acquireParliament(client: SourceClient, state: State, today: string, limit: number) {
  const congress = createCongressConnector(client);
  const senate = createSenateConnector(client);
  enqueue(state, { kind: 'congress-catalog', url: congressPage, legislature: '' });
  for (const legislature of roman.slice(0, 2)) {
    enqueue(state, { kind: 'congress-catalog', url: congressCatalogue(legislature), legislature });
  }
  enqueue(state, { kind: 'congress-initiative-catalog', url: 'https://www.congreso.es/es/opendata/iniciativas', legislature: '' });
  const senateIndex = 'https://www.senado.es/web/relacionesciudadanos/datosabiertos/catalogodatos/votaciones/index.html';
  for (const legislature of ['', '14', '15']) {
    enqueue(state, { kind: 'senate-catalog', url: senateIndex + (legislature ? '?legis=' + legislature : ''), legislature });
  }
  for (const job of Object.values(state.jobs)) checkJob(job);

  // Reutiliza el expediente realmente enlazado desde la sesión; no adivina números de expediente.
  for (const job of Object.values(state.jobs)) if (job.kind === 'congress-vote' && job.initiativeUrl && job.dossier) {
    enqueue(state, { kind: 'congress-initiative-detail', url: job.initiativeUrl, legislature: job.legislature, dossier: job.dossier });
  }
  const activeLegislature = roman.filter((label) => Object.values(state.jobs)
    .some((job) => job.kind === 'congress-catalog' && job.legislature === label)).at(-1);
  const refreshDaily = (job: Job) => job.kind === 'congress-catalog' && (!job.legislature || job.legislature === activeLegislature);
  // Revisitamos sesiones antiguas si falta el enlace humano al acta, sin superar el presupuesto del lote.
  const missingDetailDays = new Set(Object.values(state.jobs)
    .filter((job) => job.kind === 'congress-vote' && job.vote && !job.detailUrl && !job.vote.detailUrl)
    .map((job) => job.day));
  const historicalYears = [...new Set(Object.values(state.jobs).flatMap(({ day }) => day ? [day.slice(0, 4)] : []))].sort();
  const dayIndex = Math.floor(Date.parse(today) / 86_400_000);
  for (let index = 0; index < limit; index += 1) {
    const next = Object.values(state.jobs).filter((job) => {
      if (job.attemptedOn === today) return false;
      if (!job.hash || job.error || !job.attemptedOn) return true;
      if (job.kind === 'congress-vote' && !job.vote) return true;
      if (job.kind === 'congress-session' && missingDetailDays.has(job.day) &&
          Date.parse(today) - Date.parse(job.attemptedOn) >= 7 * 86_400_000) return true;
      if (!job.kind.endsWith('catalog')) return false;
      return refreshDaily(job) || Date.parse(today) - Date.parse(job.attemptedOn) >= 7 * 86_400_000;
    }).sort((a, b) => {
      const preferred = slots[index % slots.length];
      const recent = index === 2 || index === 3 || index === 4;
      const historicalYear = historicalYears[(dayIndex + index) % historicalYears.length];
      const priority = (job: Checkpoint) => {
        if (job.kind === preferred) {
          if (index === 0 && !job.legislature) return 0;
          if (index === 1 && job.legislature === activeLegislature) return 0;
          if (index === 18 && job.error) return 0;
          if (!recent && historicalYear && job.day?.startsWith(historicalYear)) return 0;
          return 1;
        }
        return job.kind.endsWith('catalog') ? 2 : 3;
      };
      return priority(a) - priority(b) || a.attempts - b.attempts ||
        (recent ? (b.day ?? '').localeCompare(a.day ?? '') : (a.day ?? '').localeCompare(b.day ?? ''));
    })[0];
    if (!next) break;
    next.attempts += 1;
    next.attemptedOn = today;
    try {
      if (next.kind === 'senate-catalog') {
        const { data, source } = await senate.catalog(next.legislature || undefined);
        for (const { url } of data.dossiers) enqueue(state, { kind: 'senate-dossier', url, legislature: data.legislature });
        next.hash = source.sha256;
      } else if (next.kind === 'senate-dossier') {
        const { data, source } = await senate.votesForDossier(next.url);
        next.records = [{ dossier: data.dossier, url: data.initiativeUrl, votes: data.votes.map(({ url, files }) => ({ url, files })) }];
        next.hash = source.sha256;
      } else if (next.kind === 'congress-initiative-catalog') {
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
        const { bytes, source } = await client.get(next.url, htmlOptions);
        const html = sourceText(bytes);
        if (!next.dossier || !html.includes(next.dossier)) throw new SourceError('format', 'El expediente no consta en el documento recuperado.');
        const publications = extractCongressPublications(html, Number(next.legislature));
        if (!publications.length) throw new SourceError('format', 'El expediente todavía no ofrece publicaciones PDF reconocidas.');
        next.records = [{ publications }];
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
          for (const day of dates) enqueue(state, { kind: 'congress-session', url: congressCatalogue(next.legislature, day), legislature: next.legislature, day });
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
    } catch (error) {
      next.error = error instanceof SourceError
        ? error.category + (error.status ? '-' + error.status : '')
        : 'format';
    }
  }
  return state;
}

export function parliamentaryCoverage(state: State, today: string) {
  const jobs = Object.values(state.jobs);
  const breakdown = new Map<string, { chamber: 'congress' | 'senate'; year: string | null; located: number; processed: number; errors: number }>();
  const senateVotes = new Set<string>();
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
    if (job.kind === 'senate-dossier') {
      for (const entry of (job.records ?? []) as { votes: { url: string }[] }[]) {
        for (const vote of entry.votes) if (!senateVotes.has(vote.url)) {
          senateVotes.add(vote.url);
          row.located += 1;
        }
      }
    }
    if (job.error) row.errors += 1;
    breakdown.set(key, row);
  }
  const sessions = jobs.filter(({ kind }) => kind === 'congress-session');
  const dossiers = jobs.filter(({ kind }) => kind === 'senate-dossier');
  const attempts = jobs.flatMap(({ attemptedOn }) => attemptedOn ?? []);
  return {
    schemaVersion: 1, scopeStart: SCOPE_START, lastAttempt: attempts.sort().at(-1) ?? today,
    status: 'partial',
    congressInitiativesLocated: congressInitiatives.size,
    lastSuccess: jobs.filter(({ hash, error }) => hash && !error).flatMap(({ attemptedOn }) => attemptedOn ?? []).sort().at(-1) ?? null,
    sessionsLocated: sessions.length, sessionsProcessed: sessions.filter(({ hash }) => hash).length,
    dossiersLocated: dossiers.length, dossiersProcessed: dossiers.filter(({ hash }) => hash).length,
    pending: jobs.filter(({ hash, error }) => !hash || error).length,
    breakdown: [...breakdown.values()].sort((a, b) => a.chamber.localeCompare(b.chamber) || (a.year ?? '').localeCompare(b.year ?? '')),
  };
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

async function main() {
  const argument = process.argv[2] ?? '12';
  if (!/^(?:[1-9]|1\d|20)$/.test(argument)) throw new Error('El lote debe ser de 1 a 20 trabajos.');
  let state: State = { schemaVersion: 1, jobs: {} };
  try {
    state = JSON.parse(await readFile(statePath, 'utf8')) as State;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
  }
  if (state.schemaVersion !== 1 || !state.jobs || Array.isArray(state.jobs)) throw new Error('Versión de puntos de control incompatible.');
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid', dateStyle: 'short' }).format(new Date());
  const client = createSourceClient({ attempts: 1, timeoutMs: 8_000, maxRequests: Number(argument) });
  await acquireParliament(client, state, today, Number(argument));
  const report = parliamentaryCoverage(state, today);
  await writeJson('data/history/parliamentary', 'acquisition.json', state);
  await writeJson('public/data', 'parliamentary-coverage.json', report);
  await publishCongressRegister(Object.values(state.jobs).flatMap(({ vote, dossier, detailUrl, initiativeUrl }) => {
    if (!vote) return [];
    const detail = initiativeUrl && state.jobs['congress-initiative-detail:' + initiativeUrl];
    const records = detail ? detail.records as { publications?: string[] }[] | undefined : undefined;
    const publications = records?.[0]?.publications;
    return [{ ...vote, dossier: dossier ?? vote.dossier, detailUrl: detailUrl ?? vote.detailUrl, initiativeUrl: initiativeUrl ?? vote.initiativeUrl,
      publicationUrls: [...new Set([...(vote.publicationUrls ?? []), ...(publications ?? [])])] }];
  }), today);
  console.log(JSON.stringify(report));
}

if (import.meta.main) await main();
