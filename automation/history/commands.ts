import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { SCOPE_START } from '../../shared/model/dataset.ts';
import { date, object } from '../../shared/validation/fields.ts';
import { createBoeConnector } from '../sources/boe.ts';
import { createSenateConnector } from '../sources/senate.ts';
import { createCongressConnector } from '../sources/congress.ts';
import { createSourceClient } from '../sources/http.ts';
import { validatePublicData } from '../validation/public-data.ts';
import { fetchBoeCalendar, readBoeCalendar, yearsIn } from './calendar.ts';
import { reportHistory, scanHistory } from './acquisition.ts';
import { checkpoints, writeJson } from './checkpoints.ts';
import { inspectChange, inspectHistoricalParliament, inspectParliament } from './evidence.ts';
import { archiveInventory } from './inventory.ts';
import { historyPeriod, madridDay } from './period.ts';
import { themeIds } from './selection.ts';
import { prepareHistoryRelease, readEditorial, writeReleaseDraft } from './release.ts';

const local = new URL('../../local/', import.meta.url);

export async function historyCommand(args: string[]) {
  const { positionals, values } = parseArgs({
    args, allowPositionals: true, options: {
      from: { type: 'string' }, to: { type: 'string' }, limit: { type: 'string' }, retry: { type: 'boolean' },
      query: { type: 'string' }, theme: { type: 'string' }, offset: { type: 'string' }, file: { type: 'string' },
    },
  });
  const [action, day, id, first, second, third] = positionals;
  const historical = fileURLToPath(new URL('historical/', local));
  const store = checkpoints(historical);
  const boeClient = createSourceClient({
    cacheDirectory: fileURLToPath(new URL('source-cache/', local)), maxRequests: 24,
  });
  const boe = createBoeConnector(boeClient);
  const today = madridDay();
  if (action === 'archive-inventory' && positionals.length === 1 && values.from && values.to &&
      !values.file && !values.limit && !values.offset && !values.query && !values.theme && !values.retry) {
    return archiveInventory(store, historyPeriod(values.from, values.to, today));
  }
  if (action === 'calendar' || action === 'scan' || action === 'report') {
    if (day || values.file) throw new Error('Usa opciones para indicar el intervalo.');
    const period = historyPeriod(values.from ?? SCOPE_START, values.to ?? today, today);
    if (action === 'calendar') {
      if (values.theme || values.query || values.limit || values.offset) throw new Error('El calendario admite un intervalo y reintento.');
      const result = [];
      for (const year of yearsIn(period)) {
        const existing = await readBoeCalendar(historical, year);
        const reusable = existing && (year < Number(today.slice(0, 4)) || madridDay(new Date(existing.source.consultedAt)) === today);
        const entry = reusable && !values.retry ? existing : await fetchBoeCalendar(boeClient, year);
        if (existing !== entry) await writeJson(historical, 'calendar-' + year + '.json', entry);
        result.push({ year, source: entry.source, noEdition: entry.noEdition.filter((day) => day >= period.from && day <= period.to).length });
      }
      return { period, calendars: result };
    }
    if (action === 'scan') {
      if (values.theme || values.query || values.offset) throw new Error('Aplica los filtros mediante history report.');
      const result = await scanHistory(boe, store, period, Number(values.limit ?? '14'), values.retry);
      if (result.stopped === 'source-failure') process.exitCode = 1;
      return result;
    }
    const theme = themeIds.find((item) => item === values.theme);
    if (values.theme && !theme) throw new Error('Materia desconocida. Opciones: ' + themeIds.join(', ') + '.');
    const maxCandidates = Number(values.limit ?? '30');
    if (!Number.isInteger(maxCandidates) || maxCandidates < 0 || maxCandidates > 200) throw new Error('El informe admite de 0 a 200 candidatos.');
    const candidateOffset = Number(values.offset ?? '0');
    if (!Number.isSafeInteger(candidateOffset) || candidateOffset < 0) throw new Error('El desplazamiento debe ser un entero no negativo.');
    return reportHistory(store, period, { theme, query: values.query, maxCandidates, candidateOffset });
  }
  if (action === 'prepare' && values.file && positionals.length === 1) {
    const previous = await validatePublicData();
    const editorial = await readEditorial(values.file);
    const reviewedOn = date(object(editorial, 'lote editorial').reviewedOn, 'fecha de revisión');
    const report = await reportHistory(store, historyPeriod(previous.manifest.scopeStart, reviewedOn, today), { maxCandidates: 0 });
    const data = prepareHistoryRelease(previous, editorial, report);
    const draft = await writeReleaseDraft(fileURLToPath(new URL('historical/drafts/', local)), data);
    return { dataVersion: data.manifest.dataVersion, draft, coverage: data.history.coverage.length, years: data.manifest.changeYears };
  }
  if (action === 'senate-catalog' && day && positionals.length === 2) {
    const result = await createSenateConnector().catalog(day);
    await writeJson(fileURLToPath(new URL('historical/research/', local)), 'senado-catalogo-' + day + '.json', result);
    return { source: result.source, legislature: result.data.legislature, dossierCount: result.data.dossiers.length };
  }
  if (action === 'senate' && day && positionals.length === 2) {
    const result = await createSenateConnector().votesForDossier(day);
    await writeJson(fileURLToPath(new URL('historical/research/', local)),
      'senado-' + result.data.legislature + '-' + result.data.dossier.replace('/', '-') + '.json', result);
    return result;
  }
  if (action === 'inspect' && day && id && positionals.length <= 5 && Boolean(first) === Boolean(second)) {
    if (date(day, 'publicación BOE') > today) throw new Error('La fecha de publicación es futura.');
    const result = await inspectChange(boe, day, id, first && second ? { id: first, block: second } : undefined);
    const suffix = result.comparison ? '-' + result.comparison.baseId + '-' + result.comparison.blockId : '';
    await writeJson(fileURLToPath(new URL('historical/research/', local)), id + suffix + '.json', result);
    return result;
  }
  if (action === 'link' && day && id && first && second && third && positionals.length === 6) {
    historyPeriod(day, day, today);
    const client = createSourceClient();
    const congress = createCongressConnector(client);
    const input = { day, law: id, dossier: second, voteUrl: third, voteFile: values.file };
    const result = new URL(first).searchParams.has('_iniciativas_id')
      ? await inspectHistoricalParliament(boe, congress, client, { ...input, dossierUrl: first })
      : await inspectParliament(boe, congress, { ...input, initiativesUrl: first });
    await writeJson(fileURLToPath(new URL('historical/research/', local)), id + '-' + result.vote.data.id + '.json', result);
    return result;
  }
  throw new Error('Usa history calendar, scan, report, inspect, link, senate-catalog, senate, prepare o archive-inventory. Consulta docs/HISTORICAL_BACKFILL.md para ver los argumentos.');
}
