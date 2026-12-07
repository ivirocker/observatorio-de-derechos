import { reviewedCongressSeats } from '../../shared/data/reviewed-congress-seats.ts';
import { congressGroupFilterKey } from './congress-groups';
import { selectPublicVotes } from './public-vote-selection';
import { classifyVoteTopics } from '../../shared/model/classify-vote-topics.ts';
import type { VoteTopic } from '../../shared/model/vote-topics.ts';
import type { Change, Vote } from '../../shared/model/catalog.ts';
import type { IndependentVote, ParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';
import { congressSourceKey, type CongressRegisterVote } from '../../shared/data/congress-register.ts';
import { congressSessionUrl, explainCongressRecord, type VoteExplanation } from '../../shared/data/congress-explanations.ts';
import { congressIdentity, sameKnownTallies } from '../../shared/data/congress-identity.ts';
import type { Evidence } from '../../shared/model/catalog.ts';
import { groupLabel, voteStageLabel } from './parliamentary';
import { normalized, uniqueVotes, voteKey, voteStages } from './views';

type Direction = 'for' | 'against' | 'abstentions';
type Group = { id: string; label: string; tallies: Record<Direction, number | null>; sources?: string[] };

type UnclassifiedCongressVote = {
  id: string;
  aliases: string[];
  identity?: string;
  sourceUrls: string[];
  sessionUrl?: string;
  explanation?: VoteExplanation;
  documentaryUpdatedOn?: string;
  title: string;
  subject: string;
  date: string;
  stage: string;
  legislature: string;
  groups: Group[];
  seats?: Record<string, number>;
  tallies: Record<Direction, number | null>;
  outcome: NonNullable<Vote['outcome']>;
  changes: readonly Change[];
  initiativeIds: readonly string[];
  officialUrl?: string;
  dossier?: string;
  record: { legacy: Vote } | { inventory: IndependentVote } | { register: CongressRegisterVote };
};

export type CongressVote = UnclassifiedCongressVote & { topics: readonly [VoteTopic, ...VoteTopic[]] };

const congress = 'Congreso de los Diputados';
const officialGroupCodes: Record<string, string> = {
  GP: 'popular', GS: 'socialista', GVOX: 'vox', GSUMAR: 'sumar', GJXCAT: 'junts', GR: 'republicano',
  'GEH BILDU': 'eh-bildu', 'GV (EAJ-PNV)': 'vasco', GMX: 'mixto', GCS: 'ciudadanos', GPLU: 'plural', 'GCUP-EC-GC': 'unidas-podemos',
};
const formerGroupLabels: Record<string, string> = {
  ciudadanos: 'Ciudadanos', plural: 'Plural', 'unidas-podemos': 'Confederal de Unidas Podemos',
};
function registeredGroup(label: string, legislature: number) {
  const code = label.toUpperCase();
  const suffix = (legislature === 14 || legislature === 15) && Object.hasOwn(officialGroupCodes, code) ? officialGroupCodes[code] : undefined;
  const id = suffix ? 'congreso-' + (legislature === 14 ? 'xiv' : 'xv') + '-' + suffix : 'oficial-' + legislature + '-' + label;
  const name = suffix ? formerGroupLabels[suffix] ?? groupLabel('congreso-xv-' + suffix) : label;
  return { id, name };
}
const directions = ['for', 'against', 'abstentions'] as const;
const groupNameKey = (label: string) => normalized(label).replace(/^grupo parlamentario /, '');

const unique = <T,>(values: readonly T[]) => [...new Set(values)];

function mergeVotes(prior: UnclassifiedCongressVote, next: UnclassifiedCongressVote): UnclassifiedCongressVote {
  // Se conservan las fichas editoriales y el acto oficial completa sus datos, no su interpretación.
  const preferred = 'inventory' in next.record && !('inventory' in prior.record) ? next : prior;
  const secondary = preferred === prior ? next : prior;
  const compatible = sameKnownTallies(preferred.tallies, secondary.tallies);
  const tallies = compatible ? {
    for: preferred.tallies.for ?? secondary.tallies.for,
    against: preferred.tallies.against ?? secondary.tallies.against,
    abstentions: preferred.tallies.abstentions ?? secondary.tallies.abstentions,
  } : preferred.tallies;
  const fuller = compatible && secondary.groups.length > preferred.groups.length ? secondary.groups : preferred.groups;
  const other = fuller === preferred.groups ? secondary.groups : preferred.groups;
  const groups = fuller.map((group) => {
    const matching = other.find((candidate) => (candidate.id === group.id || groupNameKey(candidate.label) === groupNameKey(group.label)) &&
      directions.every((key) => candidate.tallies[key] === group.tallies[key]));
    const editorial = fuller === preferred.groups ? group : matching;
    return matching ? { ...group, id: editorial?.id ?? group.id, label: editorial?.label ?? group.label,
      sources: unique([...(group.sources ?? []), ...(matching.sources ?? [])]) } : group;
  });
  return { ...preferred, id: prior.id, identity: prior.identity ?? next.identity,
    aliases: unique([...prior.aliases, ...next.aliases]), sourceUrls: unique([...prior.sourceUrls, ...next.sourceUrls]),
    tallies, groups, seats: preferred.seats ?? secondary.seats, changes: [...new Map([...prior.changes, ...next.changes].map((change) => [change.id, change])).values()],
    initiativeIds: unique([...prior.initiativeIds, ...next.initiativeIds]),
    dossier: preferred.dossier ?? secondary.dossier, officialUrl: preferred.officialUrl ?? secondary.officialUrl,
    sessionUrl: preferred.sessionUrl ?? secondary.sessionUrl, explanation: preferred.explanation ?? (compatible ? secondary.explanation : undefined),
    documentaryUpdatedOn: compatible ? [preferred.documentaryUpdatedOn, secondary.documentaryUpdatedOn].filter((date): date is string=>Boolean(date)).sort().at(-1) : preferred.documentaryUpdatedOn,
    outcome: preferred.outcome === 'unknown' && compatible ? secondary.outcome : preferred.outcome };
}

// Contexto documental de actos históricos; no imputa votos nominales ni modifica recuentos.
const reviewedLegacyContext:Readonly<Record<string,{date:string;dossier:string;sources:readonly string[]}>> = {
  "congreso-xv-s148-v006-dependencia": {
    "date": "2025-11-19",
    "dossier": "130/000025",
    "sources": [
      "https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=130%2F000025&_iniciativas_legislatura=XV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2025-21205",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2025-23614"
    ]
  },
  "congreso-xv-eficiencia-justicia-exp-121-000016": {
    "date": "2024-12-19",
    "dossier": "121/000016",
    "sources": [
      "https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=121%2F000016&_iniciativas_legislatura=XV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2025-76"
    ]
  },
  "voto-congreso-2024-01-18-articulo-49": {
    "date": "2024-01-18",
    "dossier": "100/000001",
    "sources": [
      "https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=100%2F000001&_iniciativas_legislatura=XV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2024-3099"
    ]
  },
  "congreso-xiv-rdl-32-2021-convalidacion": {
    "date": "2022-02-03",
    "dossier": "130/000072",
    "sources": [
      "https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=130%2F000072&_iniciativas_legislatura=XIV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-21788"
    ]
  },
  "congreso-xiv-imv-convalidacion-2020": {
    "date": "2020-06-10",
    "dossier": "130/000021",
    "sources": [
      "https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=130%2F000021&_iniciativas_legislatura=XIV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-5493",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-21007"
    ]
  }
};

export function congressVotes(changes: readonly Change[], data?: ParliamentaryInventory, register: readonly CongressRegisterVote[] = [],
  evidence: readonly Evidence[] = []): CongressVote[] {
  const rows = new Map<string, UnclassifiedCongressVote>();
  const aliasKeys = new Map<string, string>();
  const add = (row: UnclassifiedCongressVote) => {
    const canonical = row.identity ?? row.id;
    const previousKey = aliasKeys.get(row.id);
    const previousRow = previousKey ? rows.get(previousKey) : undefined;
    // Un ID editorial idéntico mantiene su continuidad cuando se acredita el número oficial.
    const compatible = previousRow && (!previousRow.identity || !row.identity || previousRow.identity === row.identity);
    const key = row.identity ?? (compatible ? previousKey : undefined) ?? canonical;
    let prior = rows.get(key);
    if (compatible && previousKey && previousKey !== key) {
      rows.delete(previousKey);
      prior = prior ? mergeVotes(previousRow, prior) : previousRow;
    }
    const merged = prior ? mergeVotes(prior, row) : row;
    rows.set(key, merged);
    for (const alias of merged.aliases) aliasKeys.set(alias, key);
  };
  const initiatives = new Map(data?.initiatives.map((row) => [row.id, row]));
  const legacyUrls = new Map(evidence.map(({ id, url }) => [id, url]));
  const inventoryUrls = new Map(data?.evidence.map(({ id, url }) => [id, url]));
  for (const { vote, changes: records } of uniqueVotes(changes)) {
    if (vote.chamber !== congress && vote.chamber !== 'Congreso') continue;
    const id = voteKey(vote);
    const stage = vote.stage ? voteStages[vote.stage] : 'Votación parlamentaria';
    const reviewed = reviewedLegacyContext[id];
    const context = reviewed?.date === vote.date ? reviewed : undefined;
    const sourceUrls = unique([... [vote.reference, ...(vote.evidenceIds ?? [])].flatMap((key) => legacyUrls.get(key) ?? []), ...(context?.sources ?? [])]);
    const identity = congressIdentity({ id, date: vote.date, legislature: vote.legislature ?? '',
      session: vote.sessionKey, number: vote.itemKey, urls: sourceUrls });
    add({
      id, identity, aliases: unique([id, ...(identity ? [identity] : [])]), sourceUrls,
      sessionUrl: congressSessionUrl(vote.date, vote.legislature ?? ''), title: records[0]?.title ?? vote.subject ?? stage, subject: vote.subject ?? '',
      date: vote.date, stage, legislature: vote.legislature?.toUpperCase() ?? '', outcome: vote.outcome ?? 'unknown',
      tallies: vote, groups: (vote.groups ?? []).map((group) => ({ id: group.name, label: group.name, tallies: group,
        sources: group.references.flatMap((id) => legacyUrls.get(id) ?? []) })),
      changes: records, initiativeIds: [], dossier: context?.dossier, officialUrl: legacyUrls.get(vote.reference), record: { legacy: vote },
    });
  }
  for (const vote of data?.votes ?? []) {
    if (vote.chamber !== 'congress') continue;
    const sourceUrls = [inventoryUrls.get(vote.officialEvidenceId)].filter((url): url is string => Boolean(url));
    const identity = congressIdentity({ id: vote.id, date: vote.heldOn, legislature: vote.legislature,
      session: vote.session, number: vote.number, urls: sourceUrls });
    add({
      id: vote.id, identity, aliases: unique([vote.id, ...(identity ? [identity] : [])]), sourceUrls,
      sessionUrl: congressSessionUrl(vote.heldOn, vote.legislature), title: initiatives.get(vote.initiativeIds[0] ?? '')?.title ?? vote.subject,
      subject: vote.subject, date: vote.heldOn, stage: voteStageLabel[vote.stage], legislature: vote.legislature.toUpperCase(),
      outcome: vote.outcome, tallies: vote.tallies,
      groups: vote.groups.map(({ id, tallies, evidenceIds }) => ({ id, label: groupLabel(id), tallies,
        sources: evidenceIds.flatMap((id) => inventoryUrls.get(id) ?? []) })),
      changes: [], initiativeIds: vote.initiativeIds, dossier: vote.dossier ?? undefined,
      officialUrl: inventoryUrls.get(vote.officialEvidenceId), record: { inventory: vote },
    });
  }
  for (const record of register) {
    const source = congressSourceKey(record.url);
    if (!source) continue;
    const { id, legislature } = source;
    const groups = record.groups.map(({ label, tallies }) => {
      const { id, name } = registeredGroup(label, legislature);
      return { id, label: name, tallies, sources: unique([record.detailUrl ?? congressSessionUrl(record.date, legislature) ?? record.url, record.url]) };
    });
    const representation = record.representation ?? reviewedCongressSeats.get(id);
    const seats = representation && Object.fromEntries(representation.map(({label, seats}) =>
      [congressGroupFilterKey(registeredGroup(label, legislature).name), seats]));
    const sessionUrl = congressSessionUrl(record.date, legislature);
    const explanation = explainCongressRecord(record);
    add({ id, identity: id, aliases: [id], sourceUrls: unique([record.url, ...(record.detailUrl ? [record.detailUrl] : []), ...explanation.sources]),
      sessionUrl, explanation, documentaryUpdatedOn: record.documentaryUpdates?.map(update=>update.on).sort().at(-1), title: record.title, subject: [record.subject, ...record.subsection]
      .filter((entry) => entry && entry !== record.title).join(' · '), date: record.date, stage: 'Votación del Pleno',
      legislature: ['XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'][legislature - 14] ?? String(legislature),
      groups, seats, tallies: record.tallies, outcome: explanation.fact?.outcome ?? (record.byAssent === 'yes' ? 'approved' : 'unknown'),
      changes: [], initiativeIds: [], officialUrl: record.detailUrl ?? sessionUrl ?? record.url, dossier: explanation.dossier, record: { register: record } });
  }
  return [...rows.values()].map((vote): CongressVote => {
    const documentedCategories = [
      ...vote.changes.map(change => change.categoryId ?? ''),
      ...vote.initiativeIds.flatMap(id => initiatives.get(id)?.categories.map(category => category.categoryId) ?? []),
    ];
    const topics = classifyVoteTopics({
      identities: [vote.id, ...vote.aliases], title: vote.title, subject: vote.subject,
      documentedCategories,
    });
    return { ...vote, topics: [topics[0] ?? 'pendiente', ...topics.slice(1)] };
  }).sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title, 'es'));
}

/** One public catalogue used by every route, count and comparison. The raw registry is preserved. */
export function publicCongressVotes(...args:Parameters<typeof congressVotes>) {
  return selectPublicVotes(congressVotes(...args),args[2],args[1]);
}
