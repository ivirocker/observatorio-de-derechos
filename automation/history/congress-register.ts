import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parseCongressRegisterIndex, parseCongressYear,
  congressYearMaxBytes, congressSourceKey, readCongressRegister, type CongressRegisterVote, type DocumentaryKind } from '../../shared/data/congress-register.ts';
import { writeJson } from './checkpoints.ts';
import type { createCongressConnector } from '../sources/congress.ts';
import { SourceError } from '../sources/http.ts';
import { SCOPE_START } from '../../shared/model/dataset.ts';
import { isDeepStrictEqual } from 'node:util';

export async function collectCongressRecord(congress: ReturnType<typeof createCongressConnector>, url: string, today: string,
  dossier?: string): Promise<CongressRegisterVote> {
  const { data, source } = await congress.vote(url);
  if (data.date < SCOPE_START || data.date > today) throw new SourceError('format', 'Votación fuera del ámbito.');
  return {
    url, sha256: source.sha256, date: data.date, title: data.title.trim(), heading: data.heading?.trim() || null,
    subject: data.subject?.trim() || null, subsection: data.subgroup.map((part) => part.trim()).filter(Boolean), dossier: dossier ?? null,
    byAssent: data.byAssent ? 'yes' : 'no', retrievedOn: today, tallies: {
      for: data.totals?.yes ?? null, against: data.totals?.against ?? null, abstentions: data.totals?.abstentions ?? null,
    }, groups: data.groups, ...(data.representation ? { representation: data.representation } : {}),
  };
}

/** Reintentos y variantes de URL de una misma votación no generan otra fila. */
export function consolidateCongressRegister(votes: readonly CongressRegisterVote[]) {
  const rows = new Map<string, CongressRegisterVote>();
  for (const vote of votes) {
    const key = congressSourceKey(vote.url)?.id;
    if (!key) throw new Error('Identidad oficial ausente: ' + vote.url);
    const prior = rows.get(key);
    if (!prior) { rows.set(key, vote); continue; }
    if (!isDeepStrictEqual(prior.tallies, vote.tallies) || prior.byAssent !== vote.byAssent ||
        (prior.dossier && vote.dossier && prior.dossier !== vote.dossier) ||
        (prior.representation && vote.representation && !isDeepStrictEqual(prior.representation, vote.representation)) ||
        (prior.groups.length && vote.groups.length && !isDeepStrictEqual(
          [...prior.groups].sort((a, b) => a.label.localeCompare(b.label)),
          [...vote.groups].sort((a, b) => a.label.localeCompare(b.label))))) {
      throw new Error('Versiones incompatibles de la votación ' + key + '. Requiere cotejo.');
    }
    // Mantiene la huella del documento que realmente acredita el desglose.
    const richer = Boolean(prior.groups.length) !== Boolean(vote.groups.length) ? (prior.groups.length ? prior : vote) :
      Boolean(prior.representation) !== Boolean(vote.representation) ? (prior.representation ? prior : vote) : undefined;
    const latest = richer ?? (vote.retrievedOn > prior.retrievedOn || (vote.retrievedOn === prior.retrievedOn && vote.url > prior.url) ? vote : prior);
    const older = latest === prior ? vote : prior;
    rows.set(key, { ...latest, representation: latest.representation ?? older.representation, dossier: latest.dossier ?? older.dossier,
      ...(latest.aiExcerpt || older.aiExcerpt ? { aiExcerpt: latest.aiExcerpt ?? older.aiExcerpt } : {}),
      ...(latest.detailUrl || older.detailUrl ? { detailUrl: latest.detailUrl ?? older.detailUrl } : {}),
      ...(latest.initiativeUrl || older.initiativeUrl ? { initiativeUrl: latest.initiativeUrl ?? older.initiativeUrl } : {}),
      ...(latest.publicationExcerpt || older.publicationExcerpt ? { publicationExcerpt: latest.publicationExcerpt ?? older.publicationExcerpt } : {}),
      ...(latest.initiativeObject || older.initiativeObject ? { initiativeObject: latest.initiativeObject ?? older.initiativeObject } : {}),
      ...(latest.publicationUrls || older.publicationUrls ? { publicationUrls: [...new Set([...(latest.publicationUrls ?? []), ...(older.publicationUrls ?? [])])] } : {}) });
  }
  return [...rows.values()];
}

/** Only actual additions to public evidence count; a new consultation date alone is not an improvement. */
export function documentaryChanges(prior: CongressRegisterVote, next: CongressRegisterVote): DocumentaryKind[] {
  const kinds: DocumentaryKind[] = [];
  if ((!prior.detailUrl && next.detailUrl) || (!prior.initiativeUrl && next.initiativeUrl) ||
      (next.publicationUrls ?? []).some(url => !(prior.publicationUrls ?? []).includes(url))) kinds.push('links');
  if (!prior.initiativeObject && next.initiativeObject) kinds.push('object');
  if (!prior.publicationExcerpt && next.publicationExcerpt) kinds.push('amendment');
  if (!prior.groups.length && next.groups.length) kinds.push('groups');
  if (!prior.representation && next.representation) kinds.push('representation');
  if (Object.entries(prior.tallies).some(([key, value]) => value === null && next.tallies[key as keyof typeof next.tallies] !== null)) kinds.push('tallies');
  if (!prior.aiExcerpt && next.aiExcerpt) kinds.push('ai-excerpt');
  return kinds;
}
export function preserveDocumentaryHistory(prior: CongressRegisterVote | undefined, row: CongressRegisterVote, today: string): CongressRegisterVote {
  if (!prior) return row;
  const previous = prior.documentaryUpdates ?? [];
  const kinds = documentaryChanges(prior, row);
  if (!kinds.length) return { ...row, documentaryUpdates: prior.documentaryUpdates };
  const existing = previous.find(item => item.on === today);
  return { ...row, documentaryUpdates: [...previous.filter(item => item.on !== today), {
    on: today, kinds: [...new Set([...(existing?.kinds ?? []), ...kinds])],
  }].sort((a,b) => a.on.localeCompare(b.on)) };
}

export async function publishCongressRegister(votes: readonly CongressRegisterVote[], today: string, directory = 'public/data/congress') {
  const grouped = new Map<string, CongressRegisterVote[]>();
  const consolidated = consolidateCongressRegister(votes);
  // Only comparison with a prior validated register establishes first incorporation.
  // Existing rows without a documented date remain unknown after re-acquisition.
  let previous: Map<string, CongressRegisterVote> | undefined;
  const indexExists = await readFile(join(directory, 'index.json'), 'utf8').then(() => true, error => {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return false;
    throw error;
  });
  if (indexExists) {
    const prior = await readCongressRegister(path => readFile(join(directory, path.replace(/^congress\//, '')), 'utf8'));
    previous = new Map(prior.votes.map(row => [congressSourceKey(row.url)!.id, row]));
  }
  const incoming = new Map(consolidated.map(row=>[congressSourceKey(row.url)!.id,row]));
  for(const [id,prior] of previous??[]) {
    if(!incoming.has(id)) { incoming.set(id,prior); continue; }
    const next=incoming.get(id)!;
    const directions=['for','against','abstentions'] as const;
    const compatible=prior.byAssent===next.byAssent && directions.every(key=>prior.tallies[key]===null || next.tallies[key]===null || prior.tallies[key]===next.tallies[key]);
    try {
      if(!compatible) throw Error('recuento incompatible');
      if(!isDeepStrictEqual(prior.tallies,next.tallies)) {
        // Accept an independently acquired, strictly more complete row; never combine partial totals from different documents.
        if(!directions.every(key=>prior.tallies[key]===null || next.tallies[key]===prior.tallies[key]) || prior.groups.length) throw Error('recuento incompleto');
        if(prior.dossier && next.dossier && prior.dossier!==next.dossier) throw Error('expediente incompatible');
        const enriched=consolidateCongressRegister([{...prior,tallies:next.tallies,groups:[]},next])[0]!;
        incoming.set(id,{...enriched,url:next.url,sha256:next.sha256,retrievedOn:next.retrievedOn});
      } else {
        incoming.set(id,consolidateCongressRegister([prior,next])[0]!);
      }
    } catch {
      console.warn('Discrepancia de datos en '+id+'; se conserva el registro publicado hasta cotejo.');
      incoming.set(id,prior);
    }
  }
  for (const row of incoming.values()) {
    const id = congressSourceKey(row.url)!.id;
    const firstRecordedOn = previous ? previous.has(id) ? previous.get(id)?.firstRecordedOn : today : undefined;
    const material = row.aiExcerpt?.source === 'publication' ? row.publicationExcerpt?.text : row.initiativeObject;
    const normalize = (value:string) => value.normalize('NFC').replace(/\s+/gu,' ').trim();
    // A changed official text must not retain an incompatible highlighted quote.
    const aiExcerpt = row.aiExcerpt && material && normalize(material).includes(normalize(row.aiExcerpt.quote)) ? row.aiExcerpt : undefined;
    const vote = preserveDocumentaryHistory(previous?.get(id), { ...row, firstRecordedOn, aiExcerpt }, today);
    const year = vote.date.slice(0, 4);
    const rows = grouped.get(year) ?? [];
    rows.push(vote);
    grouped.set(year, rows);
  }
  const years = [...grouped].sort(([a], [b]) => a.localeCompare(b)).map(([year, rows]) => {
    const votes = parseCongressYear(rows.sort((a, b) => b.date.localeCompare(a.date) ||
      a.url.localeCompare(b.url)), year);
    const encoded = JSON.stringify(votes);
    if (Buffer.byteLength(encoded) + 2 > congressYearMaxBytes || votes.some(({ retrievedOn, firstRecordedOn }) => retrievedOn > today || Boolean(firstRecordedOn && firstRecordedOn > today))) {
      throw new Error('El registro anual supera su límite de tamaño o fecha.');
    }
    return { year, votes, sha256: createHash('sha256').update(encoded).digest('hex') };
  });
  const index = parseCongressRegisterIndex({ schemaVersion: 1, checkedOn: today,
    years: years.map(({ year, votes, sha256 }) => ({ year, sha256, count: votes.length })) });
  await Promise.all(years.map(({ year, votes }) => writeJson(directory, year + '.json', votes)));
  await writeJson(directory, 'index.json', index);
  console.log('Votaciones oficiales incorporadas al registro: ' + incoming.size);
}
