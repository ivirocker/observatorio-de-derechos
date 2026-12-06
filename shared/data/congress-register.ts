import { singleAmendment } from './amendment-identity.ts';
import { SCOPE_START } from '../model/dataset.ts';
import { count, date, text } from '../validation/fields.ts';
import { arrayOf, distinct, invalid, nullable, objectOf, oneOf, optional, type Infer } from '../validation/schema.ts';

export const congressRegisterPath = 'congress/index.json';
export const congressYearPath = (year: string) => 'congress/' + year + '.json';
export const congressYearMaxBytes = 6_000_000;

const hash = (value: unknown, path: string) => {
  const parsed = text(value, path);
  return /^[a-f0-9]{64}$/.test(parsed) ? parsed : invalid(path, 'huella inválida.');
};
const yearValue = (value: unknown, path: string) => {
  const parsed = text(value, path);
  return /^20\d\d$/.test(parsed) && parsed >= SCOPE_START.slice(0, 4) ? parsed : invalid(path, 'año fuera del ámbito.');
};
const directionCounts = objectOf({ for: nullable(count), against: nullable(count), abstentions: nullable(count) });
const publicationExcerpt = objectOf({ url: text, sha256: hash, dossier: text, amendment: count, text, truncated: (value: unknown, path: string) => typeof value === 'boolean' ? value : invalid(path, 'se esperaba booleano.') });
export type CongressPublicationExcerpt = Infer<typeof publicationExcerpt>;
export const documentaryKinds = ['links', 'object', 'amendment', 'groups', 'representation', 'tallies', 'ai-excerpt'] as const;
export type DocumentaryKind = typeof documentaryKinds[number];
const documentaryUpdate = objectOf({ on: date, kinds: arrayOf(oneOf(...documentaryKinds)) });
const highlightedExcerpt = objectOf({ on: date, source: oneOf('publication', 'initiative'), quote: text });
const rowSchema = objectOf({
  documentaryUpdates: optional(arrayOf(documentaryUpdate)), aiExcerpt: optional(highlightedExcerpt),
  url: text, sha256: hash, date, title: text, subject: nullable(text), heading: nullable(text), subsection: arrayOf(text),
  dossier: nullable(text), byAssent: oneOf('yes', 'no'), retrievedOn: date, tallies: directionCounts,
  groups: arrayOf(objectOf({ label: text, tallies: directionCounts })),
  representation: optional(arrayOf(objectOf({ label: text, seats: count }))),
  firstRecordedOn: optional(date), detailUrl: optional(text), initiativeUrl: optional(text), publicationUrls: optional(arrayOf(text)), initiativeObject: optional(text), publicationExcerpt: optional(publicationExcerpt),
});
const indexSchema = objectOf({
  schemaVersion: oneOf(1), checkedOn: date, years: arrayOf(objectOf({ year: yearValue, sha256: hash, count })),
});
export type CongressRegisterVote = Omit<Infer<typeof rowSchema>, 'firstRecordedOn' | 'detailUrl' | 'initiativeUrl' | 'publicationUrls' | 'initiativeObject' | 'publicationExcerpt' | 'representation' | 'documentaryUpdates' | 'aiExcerpt'> & { documentaryUpdates?: Infer<typeof documentaryUpdate>[]; aiExcerpt?: Infer<typeof highlightedExcerpt>; firstRecordedOn?: string; detailUrl?: string; initiativeUrl?: string; publicationUrls?: string[]; initiativeObject?: string; publicationExcerpt?: CongressPublicationExcerpt; representation?: {label: string; seats: number}[] };
export type CongressRegisterIndex = Infer<typeof indexSchema>;

export function congressSourceKey(address: string) {
  try {
    const url = new URL(address);
    if (url.protocol !== 'https:' || !['www.congreso.es', 'congreso.es'].includes(url.host) || url.username || url.password) return undefined;
    const match = /^\/webpublica\/opendata\/votaciones\/Leg(\d+)\/Sesion(\d+)\/(\d{4})(\d{2})(\d{2})\/Votacion(\d+)\/VOT_\d+\.(?:json|pdf|xml)$/i.exec(url.pathname);
    if (!match) return undefined;
    const [, legislature, session, year, month, day, number] = match;
    return { legislature: Number(legislature), session: Number(session), number: Number(number), date: [year, month, day].join('-'),
      id: 'congreso-' + Number(legislature) + '-' + [year, month, day].join('') + '-s' + Number(session) + '-v' + Number(number) };
  } catch { return undefined; }
}

export function parseCongressRegisterIndex(value: unknown) {
  const index = indexSchema(value, 'índice de votaciones');
  distinct(index.years, ({ year }) => year, 'años de votaciones');
  if (index.checkedOn < SCOPE_START || index.years.some(({ year, count }) => year > index.checkedOn.slice(0, 4) || count === 0)) {
    invalid('índice de votaciones', 'cobertura incoherente.');
  }
  return index;
}

export function parseCongressYear(value: unknown, year: string) {
  const rows = arrayOf(rowSchema)(value, 'votaciones del Congreso de ' + year);
  distinct(rows, ({ url }) => congressSourceKey(url)?.id ?? url, 'votaciones del Congreso');
  for (const row of rows) {
    const source = congressSourceKey(row.url);
    if (!source || !row.url.endsWith('.json') || /[?#]/.test(row.url) || row.date !== source.date || !row.date.startsWith(year + '-') ||
        row.date < SCOPE_START || row.retrievedOn < row.date || (row.firstRecordedOn && row.firstRecordedOn < row.date) || (row.dossier && !/^\d{3}\/\d{6}$/.test(row.dossier))) {
      invalid('votación del Congreso', 'la identidad de la fuente no coincide.');
    }
    if (row.detailUrl && (!/\.pdf(?:#page=\d+)?$/i.test(row.detailUrl) || congressSourceKey(row.detailUrl)?.id !== source?.id)) {
      invalid('votación del Congreso', 'el detalle PDF no corresponde al acto.');
    }
    if (row.initiativeUrl) {
      const address = new URL(row.initiativeUrl);
      if (address.protocol !== 'https:' || !['congreso.es', 'www.congreso.es'].includes(address.host) || address.username || address.password ||
          address.searchParams.get('_iniciativas_id') !== row.dossier) invalid('votación del Congreso', 'expediente oficial incoherente.');
    }
    if (row.initiativeObject && (!row.initiativeUrl || !row.dossier || row.initiativeObject.length > 1200)) invalid('votación del Congreso', 'objeto del expediente sin localizador válido.');
    if (row.publicationExcerpt) {
      const excerpt = row.publicationExcerpt;
      const link = new URL(excerpt.url);
      const target = singleAmendment(row.subsection);
      const match = /^\/public_oficiales\/L(\d+)\/CONG\/BOCG\/[AB]\/BOCG-(\d+)-[AB]-\d+-\d+\.pdf$/i.exec(link.pathname);
      if (!target || excerpt.amendment !== target.number || excerpt.dossier !== row.dossier ||
          link.protocol !== 'https:' || !['congreso.es', 'www.congreso.es'].includes(link.host) || link.username || link.password || link.search ||
          !match || Number(match[1]) !== source?.legislature || Number(match[2]) !== source?.legislature ||
          !/^#page=[1-9]\d*$/.test(link.hash) || excerpt.text.length < 45 || excerpt.text.length > 1200) {
        invalid('votación del Congreso', 'extracto sin identidad documental válida.');
      }
    }
    for (const address of row.publicationUrls ?? []) {
      const link = new URL(address);
      if (link.protocol !== 'https:' || !['congreso.es', 'www.congreso.es'].includes(link.host) || link.username || link.password ||
          !link.pathname.startsWith('/public_oficiales/L' + source?.legislature + '/CONG/') || !/\.pdf$/i.test(link.pathname)) invalid('votación del Congreso', 'publicación parlamentaria incoherente.');
    }
    distinct(row.documentaryUpdates ?? [], item => item.on, 'fechas de mejora documental');
    for (const update of row.documentaryUpdates ?? []) {
      if (update.on < row.date || !update.kinds.length) invalid('mejora documental', 'fecha o tipo incoherente.');
      distinct(update.kinds, kind => kind, 'tipos de mejora documental');
    }
    if (row.aiExcerpt) {
      const excerpt = row.aiExcerpt;
      const material = excerpt.source === 'publication' ? row.publicationExcerpt?.text : row.initiativeObject;
      const normalize = (value: string) => value.normalize('NFC').replace(/\s+/gu, ' ').trim();
      if (!material || excerpt.on < row.date || excerpt.quote.length < 45 || excerpt.quote.length > 360 ||
          !normalize(material).includes(normalize(excerpt.quote))) invalid('cita seleccionada', 'no coincide con el documento oficial conservado.');
    }
    distinct(row.groups, ({ label }) => label, 'grupos parlamentarios');
    if (row.representation) {
      distinct(row.representation, ({ label }) => label, 'composición parlamentaria');
      const available = new Map(row.representation.map(({ label, seats }) => [label, seats]));
      const recorded = row.representation.reduce((sum, group) => sum + group.seats, 0);
      if (!recorded || recorded > 350 || row.representation.some(group => group.seats < 1) ||
          row.groups.some(({ label, tallies }) => label !== 'Grupo sin identificar' &&
            (available.get(label) ?? -1) < (tallies.for ?? 0) + (tallies.against ?? 0) + (tallies.abstentions ?? 0))) {
        invalid('votación del Congreso', 'la representación no concuerda con el desglose de votos.');
      }
    }
    for (const key of ['for', 'against', 'abstentions'] as const) {
      const total = row.tallies[key];
      if ((total !== null && total > 350) || (row.groups.length && (total === null ||
          row.groups.some(({ tallies }) => tallies[key] === null) ||
          row.groups.reduce((sum, { tallies }) => sum + (tallies[key] ?? 0), 0) !== total))) {
        invalid('votación del Congreso', 'el recuento por grupo no concuerda con el global.');
      }
    }
  }
  return rows;
}

export async function readCongressRegister(read: (path: string) => Promise<string>) {
  const index = parseCongressRegisterIndex(JSON.parse(await read(congressRegisterPath)));
  const years = await Promise.all(index.years.map(async ({ year, sha256, count }) => {
    const content = await read(congressYearPath(year));
    const encoder = new TextEncoder();
    if (encoder.encode(content).length > congressYearMaxBytes) invalid(year, 'archivo anual demasiado grande.');
    const payload: unknown = JSON.parse(content);
    const bytes = encoder.encode(JSON.stringify(payload));
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
    const digestHex = Array.from(digest, (byte) => byte.toString(16).padStart(2, '0')).join('');
    if (digestHex !== sha256) invalid(year, 'la huella no coincide.');
    const rows = parseCongressYear(payload, year);
    if (rows.length !== count || rows.some(({ retrievedOn, firstRecordedOn, documentaryUpdates, aiExcerpt }) => retrievedOn > index.checkedOn || Boolean(firstRecordedOn && firstRecordedOn > index.checkedOn) || (documentaryUpdates ?? []).some(update => update.on > index.checkedOn) || Boolean(aiExcerpt && aiExcerpt.on > index.checkedOn))) invalid(year, 'cobertura incoherente.');
    return rows;
  }));
  return { index, votes: years.flat() };
}
