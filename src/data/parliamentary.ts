import { useEffect, useState } from 'react';
import { readParliamentaryCut } from '../../shared/data/parliamentary.ts';
import { classifyInitiative } from '../../shared/analysis/initiative-assessment.ts';
import type { IndependentVote, ParliamentaryInitiative, ParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';
import { generalCollectives, isRightsCategory, rightsTaxonomy } from '../../shared/model/rights-taxonomy.ts';
import { normalized } from './views';

type Result = { state: 'loading' | 'failed'; data?: undefined } | { state: 'ready'; data: ParliamentaryInventory; copy: boolean; at: number };
const copyKey = 'observatorio-parliamentary-v1';
const maxAge = 7 * 86_400_000;
const maxBytes = 2_000_000;
const validTime = (at: number) => Number.isFinite(at) && at <= Date.now() && Date.now() - at < maxAge;
let pending: Promise<Result> | undefined;
let latest: { value: Result; time: number } | undefined;

async function readCut(): Promise<Result> {
  const bodies: Record<string, string> = {};
  try {
    const data = await readParliamentaryCut(async (path) => {
      const response = await fetch(import.meta.env.BASE_URL + 'data/' + path, { signal: AbortSignal.timeout(8_000), cache: 'no-cache' });
      if (!response.ok || Number(response.headers.get('content-length')) > maxBytes) throw new Error('Recurso parlamentario no disponible.');
      const body = await response.text();
      if (body.length > maxBytes) throw new Error('Recurso parlamentario demasiado grande.');
      bodies[path] = body;
      return body;
    });
    const at = Date.now();
    try { localStorage.setItem(copyKey, JSON.stringify({ at, bodies })); } catch { /* Almacenamiento opcional. */ }
    return { state: 'ready', data, copy: false, at };
  } catch {
    try {
      const copy = JSON.parse(localStorage.getItem(copyKey) ?? 'null') as { at: number; bodies: Record<string, string> } | null;
      if (!copy || !validTime(copy.at)) return { state: 'failed' };
      const data = await readParliamentaryCut(async (path) => {
        const body = copy.bodies[path];
        if (typeof body !== 'string' || body.length > maxBytes) throw new Error('Copia incompleta.');
        return body;
      });
      return { state: 'ready', data, copy: true, at: copy.at };
    } catch { return { state: 'failed' }; }
  }
}

function load(force: boolean) {
  if (!force && latest && Date.now() - latest.time < 60_000) return Promise.resolve(latest.value);
  pending ??= readCut().then((value) => {
    if (value.state === 'ready') latest = { value, time: Date.now() };
    return value;
  }).finally(() => { pending = undefined; });
  return pending;
}

export function useParliamentaryCut(attempt = 0): Result & { refreshing: boolean } {
  const [settled, setSettled] = useState<{ result: Result; attempt: number }>();
  useEffect(() => {
    let active = true;
    const update = (force: boolean) => {
      const current = load(force);
      void current.then(value => {
        if (active) setSettled(previous => ({
          attempt,
          result: value.state !== 'ready' && previous?.result.state === 'ready' && validTime(previous.result.at)
            ? { ...previous.result, copy: true } : value,
        }));
      });
      return current;
    };
    const reconnect = () => {
      // If the previous attempt started offline, refresh once it releases the shared request.
      if (pending) void pending.finally(() => { if (active) void update(true); });
      else void update(true);
    };
    void update(attempt > 0);
    window.addEventListener('online', reconnect);
    return () => { active = false; window.removeEventListener('online', reconnect); };
  }, [attempt]);
  return { ...(settled?.result ?? { state: 'loading' }), refreshing: Boolean(settled && settled.attempt !== attempt) };
}

export const chamberLabel = { congress: 'Congreso', senate: 'Senado' };
export const outcomeLabel = {
  approved: 'Aprobada', rejected: 'Rechazada', pending: 'Pendiente', withdrawn: 'Retirada', lapsed: 'Caducada', other: 'Otro resultado',
};
export const legalLabel = {
  'not-enacted': 'Sin promulgación', 'in-force': 'Vigente', 'partly-in-force': 'Vigencia parcial', 'not-yet-effective': 'Entrada en vigor futura',
  repealed: 'Derogada', expired: 'Vigencia caducada', unknown: 'Vigencia pendiente', 'not-applicable': 'Vigencia no aplicable',
};
export const effectLabel = {
  expansion: 'Ampliación de derechos', restriction: 'Reducción de derechos', unchanged: 'Mantenimiento de derechos',
  mixed: 'Impacto mixto', undetermined: 'Impacto indeterminado', 'no-direct-effect': 'Sin efecto jurídico directo',
};
export const proposalLabel = {
  'expansion-approved': 'Ampliación propuesta y aprobada', 'expansion-rejected': 'Ampliación propuesta no aprobada',
  'restriction-approved': 'Restricción propuesta y aprobada', 'restriction-rejected': 'Restricción propuesta no aprobada',
  'mixed-modification': 'Modificación mixta', 'pending-proposal': 'Propuesta pendiente', 'non-binding': 'Iniciativa no vinculante',
  'other-documented': 'Otra tramitación documentada', undetermined: 'Evaluación de la propuesta pendiente',
};
export const typeLabel = {
  bill: 'Proyecto de ley', 'member-bill': 'Proposición de ley', 'organic-law': 'Ley orgánica', 'ordinary-law': 'Ley ordinaria',
  'constitutional-reform': 'Reforma constitucional', 'decree-law': 'Real decreto-ley', ratification: 'Convalidación',
  repeal: 'Derogación', amendment: 'Enmienda', 'whole-amendment': 'Enmienda a la totalidad', veto: 'Veto',
  'non-legislative-motion': 'Proposición no de ley', motion: 'Moción', extension: 'Prórroga', other: 'Otro tipo',
};
export const voteStageLabel = {
  final: 'Votación final', partial: 'Votación parcial', procedural: 'Votación de trámite', ratification: 'Convalidación',
  'return-amendment': 'Enmiendas de devolución', veto: 'Veto', 'veto-override': 'Levantamiento del veto',
  repeal: 'Derogación', other: 'Otra fase',
};
export const verificationLabel = { verified: 'Verificación documental', pending: 'Verificación pendiente', ambiguous: 'Evidencia ambigua' };
const groupLabels: Record<string, string> = {
  'congreso-xv-popular': 'Popular', 'congreso-xv-socialista': 'Socialista', 'congreso-xv-vox': 'VOX',
  'congreso-xv-sumar': 'Plurinacional SUMAR', 'congreso-xv-junts': 'Junts per Catalunya',
  'congreso-xv-republicano': 'Republicano', 'congreso-xv-eh-bildu': 'Euskal Herria Bildu',
  'congreso-xv-vasco': 'Vasco (EAJ-PNV)', 'congreso-xv-mixto': 'Mixto',
};
export const groupLabel = (id: string) => Object.hasOwn(groupLabels, id) ? groupLabels[id]! : id;
export const collectiveLabel = (id: string) => Object.hasOwn(generalCollectives, id) ? generalCollectives[id as keyof typeof generalCollectives] : id;
export const categoryLabel = (id: string) => isRightsCategory(id) ? rightsTaxonomy[id].label : id;
export const initiativeDate = (row: ParliamentaryInitiative) =>
  row.chronology.reduce<string | null>((latestDate, event) => latestDate === null || event.on > latestDate ? event.on : latestDate, row.presented.date);
export const initiativeStatus = (row: ParliamentaryInitiative) => row.type === 'bill' && row.outcome === 'rejected' ? 'Proyecto rechazado' : outcomeLabel[row.outcome];

function wordMatch(text: string, value: string) {
  return normalized(value).split(' ').every((part) => {
    const term = part.length > 4 ? part.replace(/(?:es|s)$/, '') : part;
    return text.includes(term);
  });
}

export function filteredInitiatives(data: ParliamentaryInventory, params: URLSearchParams) {
  const field = (name: string) => (params.get(name) ?? '').slice(0, 180);
  const from = field('from');
  const to = field('to');
  if (from && to && from > to) return [];
  const votes = new Map(data.votes.map((vote) => [vote.id, vote]));
  const q = field('q');
  const category = field('category');
  const collective = field('collective');
  const group = field('group');
  const party = field('party');
  const direction = field('direction');
  const subcategory = field('subcategory');
  return data.initiatives.filter((row) => {
    const day = initiativeDate(row);
    const assessment = classifyInitiative(row);
    if ((from && (!day || day < from)) || (to && (!day || day > to)) ||
        (field('year') && !day?.startsWith(field('year') + '-'))) return false;
    if (category && !row.categories.some(({ categoryId }) => category === categoryId || category === categoryLabel(categoryId))) return false;
    if (subcategory && !row.categories.some(({ subcategoryIds }) => subcategoryIds.includes(subcategory))) return false;
    if (collective && !row.collectiveIds.some((id) => id === collective || collectiveLabel(id) === collective)) return false;
    const fields = {
      chamber: row.chamber, legislature: row.legislature, type: row.type, outcome: row.outcome,
      legal: row.legalStatus, verification: row.verification.status, effect: assessment.materialEffect,
      proposer: row.proposer?.text ?? '', documented: row.evidenceIds.length ? 'yes' : 'no',
    };
    if (Object.entries(fields).some(([name, value]) => field(name) && field(name) !== value)) return false;
    if (group || party || direction) {
      const applies = (vote: IndependentVote) => {
        const breakdown = group ? vote.groups.filter(({ id }) => id === group) : party ? vote.parties.filter(({ id }) => id === party) : [{ tallies: vote.tallies }];
        const key = direction === 'for' || direction === 'against' || direction === 'abstentions' ? direction : null;
        return (!group || !party || vote.parties.some(({ id }) => id === party)) &&
          breakdown.some(({ tallies }) => !key || (tallies[key] ?? 0) > 0) &&
          (!group || !party || !key || vote.parties.some(({ id, tallies }) => id === party && (tallies[key] ?? 0) > 0));
      };
      if (!row.voteIds.some((id) => { const vote = votes.get(id); return vote && applies(vote); })) return false;
    }
    const queryText = normalized([row.title, row.officialTitle, row.summary?.text, row.dossier, row.proposer?.text,
      ...row.categories.map(({ categoryId }) => categoryLabel(categoryId)), ...row.collectiveIds.map(collectiveLabel)].join(' '));
    return !q || wordMatch(queryText, q);
  }).sort((a, b) => (initiativeDate(b) ?? '').localeCompare(initiativeDate(a) ?? '') || a.title.localeCompare(b.title, 'es'));
}
