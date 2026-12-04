import type { Change, Vote } from '../../shared/model/catalog.ts';
import type { IndependentVote, ParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';
import { congressSourceKey, type CongressRegisterVote } from '../../shared/data/congress-register.ts';
import type { Evidence } from '../../shared/model/catalog.ts';
import { groupLabel, voteStageLabel } from './parliamentary';
import { normalized, uniqueVotes, voteKey, voteStages } from './views';

type Direction = 'for' | 'against' | 'abstentions';
type Group = { id: string; label: string; tallies: Record<Direction, number | null>; sources?: string[] };

export type CongressVote = {
  id: string;
  title: string;
  subject: string;
  date: string;
  stage: string;
  legislature: string;
  groups: Group[];
  tallies: Record<Direction, number | null>;
  outcome: NonNullable<Vote['outcome']>;
  changes: readonly Change[];
  initiativeIds: readonly string[];
  officialUrl?: string;
  dossier?: string;
  record: { legacy: Vote } | { inventory: IndependentVote } | { register: CongressRegisterVote };
};

const congress = 'Congreso de los Diputados';
const officialGroupCodes: Record<string, string> = {
  GP: 'popular', GS: 'socialista', GVOX: 'vox', GSUMAR: 'sumar', GJXCAT: 'junts', GR: 'republicano',
  'GEH BILDU': 'eh-bildu', 'GV (EAJ-PNV)': 'vasco', GMX: 'mixto', GCS: 'ciudadanos', GPLU: 'plural', 'GCUP-EC-GC': 'unidas-podemos',
};
const formerGroupLabels: Record<string, string> = {
  ciudadanos: 'Ciudadanos', plural: 'Plural', 'unidas-podemos': 'Confederal de Unidas Podemos',
};
const directions = ['for', 'against', 'abstentions'] as const;
const groupNameKey = (label: string) => normalized(label).replace(/^grupo parlamentario /, '');

function documentaryIdentity(vote: CongressVote) {
  const source = vote.officialUrl && congressSourceKey(vote.officialUrl);
  if (source) return source.id;
  // El acta de la votación de conjunto enlazada en la ficha corresponde al voto 12 de la sesión 85.
  if (vote.id === 'congreso-xiv-eutanasia-conjunto') return 'congreso-14-20210318-s85-v12';
  const match = /^congreso-(xiv|xv)-(?:s|[a-z-]+-sesion-)(\d+)-(?:v)?(\d+)$/.exec(vote.id);
  if (!match) return undefined;
  return 'congreso-' + (match[1] === 'xiv' ? '14' : '15') + '-' + vote.date.replaceAll('-', '') +
    '-s' + Number(match[2]) + '-v' + Number(match[3]);
}

export function congressVotes(changes: readonly Change[], data?: ParliamentaryInventory, register: readonly CongressRegisterVote[] = [],
  evidence: readonly Evidence[] = []): CongressVote[] {
  const rows = new Map<string, CongressVote>();
  const initiatives = new Map(data?.initiatives.map((row) => [row.id, row]));
  const legacyUrls = new Map(evidence.map(({ id, url }) => [id, url]));
  const inventoryUrls = new Map(data?.evidence.map(({ id, url }) => [id, url]));
  for (const { vote, changes: records } of uniqueVotes(changes)) {
    if (vote.chamber !== congress && vote.chamber !== 'Congreso') continue;
    const id = voteKey(vote);
    const stage = vote.stage ? voteStages[vote.stage] : 'Votación parlamentaria';
    rows.set(id, {
      id, title: records[0]?.title ?? vote.subject ?? stage, subject: vote.subject ?? '',
      date: vote.date, stage, legislature: vote.legislature?.toUpperCase() ?? '', outcome: vote.outcome ?? 'unknown',
      tallies: vote, groups: (vote.groups ?? []).map((group) => ({ id: group.name, label: group.name, tallies: group,
        sources: group.references.flatMap((id) => legacyUrls.get(id) ?? []) })),
      changes: records, initiativeIds: [], officialUrl: legacyUrls.get(vote.reference), record: { legacy: vote },
    });
  }
  for (const vote of data?.votes ?? []) {
    if (vote.chamber !== 'congress') continue;
    rows.set(vote.id, {
      id: vote.id, title: initiatives.get(vote.initiativeIds[0] ?? '')?.title ?? vote.subject,
      subject: vote.subject, date: vote.heldOn, stage: voteStageLabel[vote.stage], legislature: vote.legislature.toUpperCase(),
      outcome: vote.outcome, tallies: vote.tallies,
      groups: vote.groups.map(({ id, tallies, evidenceIds }) => ({ id, label: groupLabel(id), tallies,
        sources: evidenceIds.flatMap((id) => inventoryUrls.get(id) ?? []) })),
      changes: rows.get(vote.id)?.changes ?? [], initiativeIds: vote.initiativeIds, dossier: vote.dossier ?? undefined,
      officialUrl: inventoryUrls.get(vote.officialEvidenceId), record: { inventory: vote },
    });
  }
  const existing = new Map([...rows.values()].flatMap((vote) => {
    const id = documentaryIdentity(vote);
    return id ? [[id, vote] as const] : [];
  }));
  for (const record of register) {
    const source = congressSourceKey(record.url);
    if (!source) continue;
    const { id, legislature } = source;
    const groups = record.groups.map(({ label, tallies }) => {
      const code = label.toUpperCase();
      const suffix = (legislature === 14 || legislature === 15) && Object.hasOwn(officialGroupCodes, code) ? officialGroupCodes[code] : undefined;
      const id = suffix ? 'congreso-' + (legislature === 14 ? 'xiv' : 'xv') + '-' + suffix : 'oficial-' + legislature + '-' + label;
      const name = suffix ? formerGroupLabels[suffix] ?? groupLabel('congreso-xv-' + suffix) : label;
      return { id, label: name, tallies, sources: [record.url] };
    });
    const known = existing.get(id);
    if (known) {
      if (groups.length > known.groups.length && directions.every((key) => known.tallies[key] === record.tallies[key])) {
        const documented = new Map(known.groups.map((group) => [groupNameKey(group.label), group]));
        rows.set(known.id, { ...known, groups: groups.map((group) => {
          const prior = documented.get(groupNameKey(group.label));
          return prior && directions.every((key) => prior.tallies[key] === group.tallies[key])
            ? { ...group, id: prior.id, label: prior.label, sources: [...(prior.sources ?? []), ...group.sources] } : group;
        }) });
      }
      continue;
    }
    rows.set(id, { id, title: record.title, subject: [record.subject, ...record.subsection]
      .filter((entry) => entry && entry !== record.title).join(' · '), date: record.date, stage: 'Votación del Pleno',
      legislature: ['XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'][legislature - 14] ?? String(legislature),
      groups, tallies: record.tallies, outcome: record.byAssent === 'yes' ? 'approved' : 'unknown',
      changes: [], initiativeIds: [], officialUrl: record.url, dossier: record.dossier ?? undefined, record: { register: record } });
  }
  return [...rows.values()].sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title, 'es'));
}
