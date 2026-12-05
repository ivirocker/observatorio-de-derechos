import type { Catalog } from '../../shared/model/catalog.ts';
import type { CongressRegisterVote } from '../../shared/data/congress-register.ts';
import { congressSourceKey } from '../../shared/data/congress-register.ts';
import type { ParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';
import type { CongressVote } from './congress-votes';
import type { HistoryEntry } from './editorial-history';
import { citizenVoteTitle } from './citizen-vote-title';
import { documentedInitiative } from './documented-initiative';
import { readableSourceUrls } from './readable-sources';

export const newsTypes = { vote: 'Votaciones celebradas', historical: 'Incorporaciones históricas', legal: 'Cambios jurídicos', correction: 'Correcciones' } as const;
export type NewsKind = keyof typeof newsTypes;
export type NewsItem = { id: string; kind: NewsKind; date: string; title: string; description: string; voteId?: string; sources: string[] };
export function newsStart(today: string, days: number) {
  return new Date(Date.parse(today + 'T00:00:00Z') - (days - 1) * 86_400_000).toISOString().slice(0,10);
}

export function buildNews({ votes, register = [], catalog, inventory, editions = [], today, days }: {
  votes: readonly CongressVote[]; register?: readonly CongressRegisterVote[]; catalog?: Catalog; inventory?: ParliamentaryInventory;
  editions?: readonly HistoryEntry[]; today: string; days: number;
}): NewsItem[] {
  const start = newsStart(today, days);
  const recent = (date: string) => date >= start && date <= today;
  const items = new Map<string, NewsItem>();
  const add = (item: NewsItem) => { if (recent(item.date) && !items.has(item.id)) items.set(item.id,item); };
  const registry = new Map(register.flatMap(row => {
    const identity = congressSourceKey(row.url)?.id;
    return identity ? [[identity,row] as const] : [];
  }));
  const withoutSenate = (urls: readonly string[]) => readableSourceUrls(urls).filter(url => !/(^|\.)senado\.es$/i.test(new URL(url).hostname));
  const sourcesFor = (ids: readonly string[], evidence: readonly {id:string;url:string}[]) =>
    withoutSenate(evidence.filter(e => ids.includes(e.id)).map(e => e.url));
  const legalSources = (ids: readonly string[], evidence: readonly {id:string;url:string}[]) => sourcesFor(ids,evidence).filter(url => /(^|\.)boe\.es$/i.test(new URL(url).hostname));
  for (const vote of votes) {
    const title = citizenVoteTitle(vote);
    const sources = withoutSenate(vote.sourceUrls);
    if (recent(vote.date)) add({id:'vote:'+vote.id,kind:'vote',date:vote.date,title,description:vote.stage + '. Fecha real de la votación en el Congreso.',voteId:vote.id,sources});
    const reg = [vote.identity ?? '',vote.id,...vote.aliases].map(id=>registry.get(id)).find(row=>row?.firstRecordedOn);
    if (reg?.firstRecordedOn && vote.date < start && recent(reg.firstRecordedOn)) add({id:'historical:'+vote.id,kind:'historical',date:reg.firstRecordedOn,title,
      description:'Incorporación al registro oficial del Observatorio. Votación celebrada el '+vote.date.split('-').reverse().join('/')+'. No es una nueva votación.',voteId:vote.id,sources});
    const row = documentedInitiative(vote, inventory?.initiatives ?? []);
    if (row && inventory) {
      if (row.binding === 'binding') for (const [label,fact] of [['Publicación en el BOE',row.publication],['Entrada en vigor',row.entryIntoForce],['Derogación',row.repeal],['Fin de vigencia',row.expiry]] as const) {
        if (fact.state !== 'known' || !fact.date || fact.date > row.verification.reviewedOn) continue;
        const proof = legalSources(fact.evidenceIds,inventory.evidence);
        if (proof.length) add({id:'legal:'+row.id+':'+label+':'+fact.date,kind:'legal',date:fact.date,title:row.title,
          description:label+' documentada del instrumento vinculado; no acredita por sí sola el efecto sobre todos los derechos.',voteId:vote.id,sources:proof});
      }
      for (const correction of row.corrections) {
        const proof = sourcesFor(correction.evidenceIds,inventory.evidence);
        if (proof.length) add({id:'correction:'+row.id+':'+correction.on+':'+correction.reason,kind:'correction',date:correction.on,title:row.title,description:correction.reason,voteId:vote.id,sources:proof});
      }
    }
    if (catalog) for (const change of vote.changes) {
      for (const milestone of change.milestones ?? []) {
        if (milestone.kind === 'approval' || milestone.date > change.reviewedOn) continue;
        const proof = legalSources(milestone.references,catalog.release.evidence);
        if (!proof.length) continue;
        const label = milestone.kind === 'publication' ? 'Publicación en el BOE' : milestone.kind === 'entryIntoForce' ? 'Entrada en vigor' : 'Derogación';
        add({id:'legal:'+change.id+':'+label+':'+milestone.date,kind:'legal',date:milestone.date,title:change.title,description:label+' de la norma vinculada, según el alcance documentado.',voteId:vote.id,sources:proof});
      }
    }
  }
  if (catalog) for (const edition of editions) for (const correction of edition.corrections) {
    if (correction.verification.status !== 'verified') continue;
    const vote = votes.find(v=>v.changes.some(change=>change.id===correction.previousChangeId || correction.successorIds.includes(change.id)));
    const proof = sourcesFor(correction.verification.evidenceIds,catalog.release.evidence);
    if (vote && proof.length) add({id:'correction:catalog:'+correction.id,kind:'correction',date:correction.recordedOn,title:citizenVoteTitle(vote),description:correction.reason,voteId:vote.id,sources:proof});
  }
  return [...items.values()].sort((a,b)=>b.date.localeCompare(a.date)||a.title.localeCompare(b.title,'es')||a.id.localeCompare(b.id));
}

/** Each category contributes its latest documented event, without editorial rankings. */
export function weeklyNewsSummary(items: readonly NewsItem[]) {
  const ordered = [...new Map(items.map(item=>[item.id,item])).values()].sort((a,b)=>b.date.localeCompare(a.date)||a.title.localeCompare(b.title,'es')||a.id.localeCompare(b.id));
  const counts: Record<NewsKind,number> = {vote:0,historical:0,legal:0,correction:0};
  const latest = new Map<NewsKind,NewsItem>();
  for (const item of ordered) {
    counts[item.kind]++;
    if (!latest.has(item.kind)) latest.set(item.kind,item);
  }
  return {total:ordered.length,counts,latest:[...latest.values()]};
}
