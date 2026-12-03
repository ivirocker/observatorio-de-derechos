import { congressVotesPage, type WeeklyBatch } from '../../shared/model/weekly.ts';
import { createCongressConnector } from '../sources/congress.ts';
import { SourceError, sourceText, type SourceClient } from '../sources/http.ts';
import { createSenateConnector } from '../sources/senate.ts';

export function congressVoteLinks(html: string): string[] {
  const links = new Set<string>();
  const pattern = /\bhref\s*=\s*["']((?:https:\/\/www\.congreso\.es)?\/webpublica\/opendata\/votaciones\/Leg\d+\/Sesion\d+\/\d{8}\/Votacion\d+\/VOT_\d+\.json)["']/gi;
  for (const match of html.matchAll(pattern)) links.add(new URL(match[1]!, congressVotesPage).href);
  return [...links].sort();
}

function reportFailure(source: string, error: unknown) {
  const reason = error instanceof SourceError ? error.category + (error.status ? ' HTTP ' + error.status : '') : 'formato';
  console.warn(source + ' pendiente (' + reason + ').');
}

export async function collectCongress(client: SourceClient, from: string, to: string): Promise<WeeklyBatch['congress']> {
  const result: WeeklyBatch['congress'] = { status: 'pending', links: 0, votes: [] };
  try {
    const catalogue = await client.get(congressVotesPage, { accept: 'text/html', maxBytes: 3_000_000 });
    const links = congressVoteLinks(sourceText(catalogue.bytes));
    result.links = links.length;
    if (!links.length) return result;
    result.status = 'checked';
    const period = links.filter((url) => {
      const day = /\/(\d{8})\/Votacion/i.exec(url)?.[1] ?? '';
      return day >= from.replaceAll('-', '') && day <= to.replaceAll('-', '');
    });
    if (!period.length || period.length > 6) result.status = 'pending';
    const congress = createCongressConnector(client);
    for (const url of period.slice(0, 6)) {
      try {
        const { source, data: { date: day, totals } } = await congress.vote(url);
        if (totals?.present == null || totals.yes == null || totals.against == null || totals.abstentions == null) {
          result.status = 'pending';
          continue;
        }
        result.votes.push({ day, source, present: totals.present, for: totals.yes, against: totals.against,
          abstentions: totals.abstentions });
      } catch (error) {
        reportFailure('Resultado del Congreso', error);
        result.status = 'pending';
      }
    }
  } catch (error) {
    reportFailure('Catálogo del Congreso', error);
    result.status = 'pending';
  }
  return result;
}

export async function collectSenate(client: SourceClient): Promise<WeeklyBatch['senate']> {
  const result: WeeklyBatch['senate'] = { status: 'pending', entries: 0, sources: [] };
  try {
    const senate = createSenateConnector(client);
    const { data: { dossiers } } = await senate.catalog();
    result.entries = dossiers.length;
    result.status = 'checked';
    // Sample the latest files by dossier number in each series. It does not imply a vote date or a complete window.
    const series = new Map<string, (typeof dossiers)[number]>();
    for (const entry of dossiers) {
      const key = entry.dossier.slice(0, 3);
      if (!/^(621|622|624|625|626)$/.test(key)) continue;
      const existing = series.get(key);
      if (!existing || entry.dossier > existing.dossier) series.set(key, entry);
    }
    for (const { url } of [...series.values()].sort((a, b) => a.dossier.localeCompare(b.dossier))) {
      try {
        result.sources.push((await senate.votesForDossier(url)).source);
      } catch (error) {
        reportFailure('Expediente del Senado', error);
        result.status = 'pending';
      }
    }
    if (!result.sources.length) result.status = 'pending';
  } catch (error) {
    reportFailure('Catálogo del Senado', error);
    result.status = 'pending';
  }
  return result;
}
