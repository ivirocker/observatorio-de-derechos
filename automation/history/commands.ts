import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { SCOPE_START } from '../../shared/model/dataset.ts';
import { date } from '../../shared/validation/fields.ts';
import { createBoeConnector } from '../sources/boe.ts';
import { createCongressConnector } from '../sources/congress.ts';
import { createSourceClient } from '../sources/http.ts';
import { validatePublicData } from '../validation/public-data.ts';
import { object } from '../../shared/validation/fields.ts';
import { reportHistory, scanHistory } from './acquisition.ts';
import { checkpoints, writeJson } from './checkpoints.ts';
import { inspectChange, inspectHistoricalParliament, inspectParliament } from './evidence.ts';
import { historyPeriod, madridDay } from './period.ts';
import { themeIds } from './selection.ts';
import { prepareHistoryRelease, readEditorial, writeReleaseDraft } from './release.ts';

const local = new URL('../../local/', import.meta.url);

export async function historyCommand(args: string[]) {
  const { positionals, values } = parseArgs({
    args, allowPositionals: true, options: {
      from: { type: 'string' }, to: { type: 'string' }, limit: { type: 'string' }, retry: { type: 'boolean' },
      query: { type: 'string' }, theme: { type: 'string' }, file: { type: 'string' },
    },
  });
  const [action, day, id, first, second, third] = positionals;
  const store = checkpoints(fileURLToPath(new URL('historical/', local)));
  const boe = createBoeConnector(createSourceClient({
    cacheDirectory: fileURLToPath(new URL('source-cache/', local)), maxRequests: 24,
  }));
  const today = madridDay();
  if (action === 'scan' || action === 'report') {
    if (day || values.file) throw new Error('Usa opciones para indicar el intervalo.');
    const period = historyPeriod(values.from ?? SCOPE_START, values.to ?? today, today);
    if (action === 'scan') {
      if (values.theme || values.query) throw new Error('Aplica los filtros mediante history report.');
      const result = await scanHistory(boe, store, period, Number(values.limit ?? '14'), values.retry);
      if (result.stopped === 'source-failure') process.exitCode = 1;
      return result;
    }
    const theme = themeIds.find((item) => item === values.theme);
    if (values.theme && !theme) throw new Error('Materia desconocida. Opciones: ' + themeIds.join(', ') + '.');
    const maxCandidates = Number(values.limit ?? '30');
    if (!Number.isInteger(maxCandidates) || maxCandidates < 0 || maxCandidates > 200) throw new Error('El informe admite de 0 a 200 candidatos.');
    return reportHistory(store, period, { theme, query: values.query, maxCandidates });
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
  throw new Error('Usa history scan, report, inspect FECHA ID [NORMA_BASE BLOQUE] link FECHA ID URL_INICIATIVAS_O_EXPEDIENTE EXPEDIENTE URL_VOTO o prepare --file LOTE.');
}
