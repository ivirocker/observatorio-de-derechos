import { createHash } from 'node:crypto';
import { parseCongressRegisterIndex, parseCongressYear,
  congressYearMaxBytes, type CongressRegisterVote } from '../../shared/data/congress-register.ts';
import { writeJson } from './checkpoints.ts';
import type { createCongressConnector } from '../sources/congress.ts';
import { SourceError } from '../sources/http.ts';
import { SCOPE_START } from '../../shared/model/dataset.ts';

export async function collectCongressRecord(congress: ReturnType<typeof createCongressConnector>, url: string, today: string,
  dossier?: string): Promise<CongressRegisterVote> {
  const { data, source } = await congress.vote(url);
  if (data.date < SCOPE_START || data.date > today) throw new SourceError('format', 'Votación fuera del ámbito.');
  return {
    url, sha256: source.sha256, date: data.date, title: data.title.trim(), heading: data.heading?.trim() || null,
    subject: data.subject?.trim() || null, subsection: data.subgroup.map((part) => part.trim()).filter(Boolean), dossier: dossier ?? null,
    byAssent: data.byAssent ? 'yes' : 'no', retrievedOn: today, tallies: {
      for: data.totals?.yes ?? null, against: data.totals?.against ?? null, abstentions: data.totals?.abstentions ?? null,
    }, groups: data.groups,
  };
}

export async function publishCongressRegister(votes: readonly CongressRegisterVote[], today: string, directory = 'public/data/congress') {
  const grouped = new Map<string, CongressRegisterVote[]>();
  for (const vote of votes) {
    const year = vote.date.slice(0, 4);
    const rows = grouped.get(year) ?? [];
    rows.push(vote);
    grouped.set(year, rows);
  }
  const years = [...grouped].sort(([a], [b]) => a.localeCompare(b)).map(([year, rows]) => {
    const votes = parseCongressYear(rows.sort((a, b) => b.date.localeCompare(a.date) ||
      a.url.localeCompare(b.url)), year);
    const encoded = JSON.stringify(votes);
    if (Buffer.byteLength(encoded) + 2 > congressYearMaxBytes || votes.some(({ retrievedOn }) => retrievedOn > today)) {
      throw new Error('El registro anual supera su límite de tamaño o fecha.');
    }
    return { year, votes, sha256: createHash('sha256').update(encoded).digest('hex') };
  });
  const index = parseCongressRegisterIndex({ schemaVersion: 1, checkedOn: today,
    years: years.map(({ year, votes, sha256 }) => ({ year, sha256, count: votes.length })) });
  await Promise.all(years.map(({ year, votes }) => writeJson(directory, year + '.json', votes)));
  await writeJson(directory, 'index.json', index);
  console.log('Votaciones oficiales incorporadas al registro: ' + votes.length);
}
