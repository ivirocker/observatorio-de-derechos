import { congressSourceKey, type CongressRegisterVote } from './congress-register.ts';
import type { Dataset } from '../model/dataset.ts';
import type { ParliamentaryInventory } from '../model/parliamentary-inventory.ts';

const directions = ['for', 'against', 'abstentions'] as const;
type Tallies = Record<typeof directions[number], number | null>;
type Identity = { id: string; date: string; legislature: string; session?: string; number?: string | null; urls?: readonly string[] };

function legislatureNumber(value: string) {
  const roman = value.toUpperCase();
  if (/^\d+$/.test(roman)) return Number(roman);
  if (!/^[XVI]+$/.test(roman)) return undefined;
  const values: Record<string, number> = { X: 10, V: 5, I: 1 };
  return [...roman].reduce((sum, char, index) => {
    const n = values[char] ?? 0;
    return sum + (n < (values[roman[index + 1] ?? ''] ?? 0) ? -n : n);
  }, 0);
}

/** Identidad del acto, nunca del título, expediente, resultado o fichero concreto. */
export function congressIdentity({ id, date, legislature, session, number, urls = [] }: Identity): string | undefined {
  const leg = legislatureNumber(legislature);
  const s = /^(?:sesion-)?(\d+)$/.exec(session ?? '');
  const n = /^(?:votacion-)?(\d+)$/.exec(number ?? '');
  // Correspondencia acreditada P0 (03/02/2022, sesión 149, votación 20).
  // JSON oficial VOT_20230303100559.json; cotejo y SHA-256 en docs/MASTER_PLAN.md.
  // La votación 21 del mismo expediente es otro acto: tramitación como proyecto de ley.
  if (id === 'congreso-xiv-rdl-32-2021-convalidacion') {
    const expected = 'congreso-14-20220203-s149-v20';
    const explicitKeys = urls.flatMap((url) => {
      const source = congressSourceKey(url);
      return source ? [source.id] : [];
    });
    if (date !== '2022-02-03' || leg !== 14 || !s || Number(s[1]) !== 149 ||
        (number && number !== 'convalidacion-130-000072' && (!n || Number(n[1]) !== 20)) ||
        explicitKeys.some((key) => key !== expected)) {
      throw new Error('Identidad parlamentaria contradictoria: ' + id);
    }
    return expected;
  }
  if (leg && s && n) return 'congreso-' + leg + '-' + date.replaceAll('-', '') + '-s' + Number(s[1]) + '-v' + Number(n[1]);
  const keys = [...new Set(urls.flatMap((url) => {
    const source = congressSourceKey(url);
    return source && source.date === date && (!leg || source.legislature === leg) ? [source.id] : [];
  }))];
  if (keys.length === 1) return keys[0];
  // Correspondencia ya documentada en el proyecto: acta de la sesión 85, votación 12.
  if (id === 'congreso-xiv-eutanasia-conjunto' && date === '2021-03-18') return 'congreso-14-20210318-s85-v12';
  // Compatibilidad con los identificadores publicados antes de incluir itemKey en la proyección.
  const legacy = /^congreso-(xiv|xv)-(?:s|[a-z-]+-sesion-)(\d+)-(?:v)?(\d+)$/.exec(id);
  if (legacy && (!leg || legislatureNumber(legacy[1] ?? '') === leg)) {
    return 'congreso-' + legislatureNumber(legacy[1] ?? '') + '-' + date.replaceAll('-', '') +
      '-s' + Number(legacy[2]) + '-v' + Number(legacy[3]);
  }
  return undefined;
}

export function sameKnownTallies(a: Tallies, b: Tallies) {
  return directions.every((key) => a[key] === null || b[key] === null || a[key] === b[key]);
}

type AuditRow = { id: string; key?: string; date: string; tallies: Tallies; source: string };

/** La publicación puede cruzar fuentes, pero no duplicar actos dentro de una fuente
 * ni resolver discrepancias o posibles coincidencias sin evidencia documental. */
export function validateCongressIdentities(dataset: Dataset, inventory: ParliamentaryInventory | null,
  register: readonly CongressRegisterVote[]) {
  const evidence = new Map(dataset.tables.evidence.map(({ id, url }) => [id, url]));
  const inventoryEvidence = new Map(inventory?.evidence.map(({ id, url }) => [id, url]));
  const rows: AuditRow[] = [
    ...dataset.tables.votes.filter(({ chamber }) => chamber === 'congress').map((vote) => ({
      id: vote.id, date: vote.heldOn, tallies: vote.tallies, source: 'catálogo',
      key: congressIdentity({ id: vote.id, date: vote.heldOn, legislature: vote.legislature,
        session: vote.sessionKey, number: vote.itemKey, urls: vote.verification.evidenceIds.flatMap((id) => evidence.get(id) ?? []) }),
    })),
    ...(inventory?.votes ?? []).filter(({ chamber }) => chamber === 'congress').map((vote) => ({
      id: vote.id, date: vote.heldOn, tallies: vote.tallies, source: 'inventario',
      key: congressIdentity({ id: vote.id, date: vote.heldOn, legislature: vote.legislature,
        session: vote.session, number: vote.number, urls: [inventoryEvidence.get(vote.officialEvidenceId) ?? ''] }),
    })),
    ...register.map((vote) => ({ id: vote.url, key: congressSourceKey(vote.url)?.id,
      date: vote.date, tallies: vote.tallies, source: 'registro' })),
  ];
  const byKey = new Map<string, AuditRow[]>();
  const byId = new Map<string, AuditRow>();
  const byDate = new Map<string, AuditRow[]>();
  for (const row of rows) {
    const previous = byId.get(row.id);
    if (previous && ((row.key && previous.key && row.key !== previous.key) || !sameKnownTallies(row.tallies, previous.tallies))) {
      throw new Error('Identificador reutilizado con datos incompatibles: ' + row.id);
    }
    if (!previous || row.key) byId.set(row.id, row);
    if (row.key) {
      const known = byKey.get(row.key) ?? [];
      for (const prior of known) {
        if (row.source === prior.source) throw new Error('Votación duplicada en ' + row.source + ': ' + row.key);
        if (!sameKnownTallies(row.tallies, prior.tallies)) throw new Error('Recuentos incompatibles para ' + row.key);
      }
      known.push(row);
      byKey.set(row.key, known);
    }
    const daily = byDate.get(row.date) ?? [];
    daily.push(row);
    byDate.set(row.date, daily);
  }
  for (const row of rows.filter(({ key }) => !key)) {
    const possible = (byDate.get(row.date) ?? []).find((other) => other !== row && other.id !== row.id && other.source !== row.source &&
      directions.every((key) => row.tallies[key] !== null && row.tallies[key] === other.tallies[key]));
    if (possible) throw new Error('Identidad parlamentaria pendiente de cotejo: ' + row.id + ' / ' + possible.id);
  }
}
