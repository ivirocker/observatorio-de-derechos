import type { Catalog } from '../../shared/model/catalog.ts';
import type { CongressRegisterVote } from '../../shared/data/congress-register.ts';
import { congressSourceKey } from '../../shared/data/congress-register.ts';
import { congressFactsReviewedOn } from '../../shared/data/reviewed-congress-facts.ts';
import type { ParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';
import type { CongressVote } from './congress-votes';
import type { HistoryEntry } from './editorial-history';
import { citizenVoteTitle } from './citizen-vote-title';
import { documentedInitiative } from './documented-initiative';
import { readableSourceUrls } from './readable-sources';
import { collectiveLabel } from './parliamentary';
import { newsStart } from './news-links';

export const newsTypes = { vote: 'Votaciones recientes', historical: 'Fichas del archivo', legal: 'Hitos de normas', correction: 'Correcciones' } as const;
export type NewsKind = keyof typeof newsTypes;
export const historicalDelayDays = 7;
export type NewsMilestone = 'Publicación en el BOE' | 'Entrada en vigor' | 'Derogación' | 'Fin de vigencia';
export type NewsMeasure = { title: string; affected?: string; detail: string; reviewedOn: string; sources: string[] };
export type NewsItem = { id: string; kind: NewsKind; date: string; title: string; description: string; voteId?: string; relatedVoteIds?: string[]; recordedOn?: string; retrievedOn?: string; reviewedOn?: string; substantiveCorrection?: boolean; sources: string[]; milestone?: NewsMilestone; measure?: NewsMeasure };

export { newsStart } from './news-links';

export function buildNews({ votes, register = [], catalog, inventory, editions = [], today, days }: {
  votes: readonly CongressVote[]; register?: readonly CongressRegisterVote[]; catalog?: Catalog; inventory?: ParliamentaryInventory;
  editions?: readonly HistoryEntry[]; today: string; days: number;
}): NewsItem[] {
  const start = newsStart(today, days);
  const recent = (date: string) => date >= start && date <= today;
  const items = new Map<string, NewsItem>();
  const add = (item: NewsItem) => {
    if (!recent(item.date)) return;
    const existing = items.get(item.id);
    if (!existing) items.set(item.id,item);
    else items.set(item.id,{...existing,measure:existing.measure??item.measure,relatedVoteIds:[...new Set([existing.voteId,item.voteId,...existing.relatedVoteIds??[],...item.relatedVoteIds??[]].filter((id):id is string=>Boolean(id)))],sources:[...new Set([...existing.sources,...item.sources])]});
  };
  const registry = new Map(register.flatMap(row => {
    const identity = congressSourceKey(row.url)?.id;
    return identity ? [[identity,row] as const] : [];
  }));
  const withoutSenate = (urls: readonly string[]) => readableSourceUrls(urls).filter(url => !/(^|\.)senado\.es$/i.test(new URL(url).hostname));
  const sourcesFor = (ids: readonly string[], evidence: readonly {id:string;url:string}[]) =>
    withoutSenate(evidence.filter(e => ids.includes(e.id)).map(e => e.url));
  const legalSources = (ids: readonly string[], evidence: readonly {id:string;url:string}[]) => sourcesFor(ids,evidence).filter(url => /(^|\.)boe\.es$/i.test(new URL(url).hostname));
  const instrumentId = (urls: readonly string[]) => {
    const ids = [...new Set(urls.flatMap(url=>{
      const address=new URL(url);
      const id=/(^|\.)boe\.es$/i.test(address.hostname)?address.searchParams.get('id'):null;
      return id && /^BOE-A-\d{4}-\d+$/.test(id)?[id]:[];
    }))];
    return ids.length===1 ? ids[0] : undefined;
  };
  for (const vote of votes) {
    const title = citizenVoteTitle(vote);
    const sources = withoutSenate(vote.sourceUrls);
    const records=[vote.identity??'',vote.id,...vote.aliases].map(id=>registry.get(id)).filter((row):row is CongressRegisterVote=>Boolean(row));
    const reg=records.find(row=>row.firstRecordedOn)??records[0];
    if (recent(vote.date)) add({id:'vote:'+vote.id,kind:'vote',date:vote.date,title,description:vote.stage + '. Votación celebrada en el Congreso.',voteId:vote.id,sources,recordedOn:reg?.firstRecordedOn,retrievedOn:reg?.retrievedOn});
    if (reg?.firstRecordedOn && vote.date <= newsStart(reg.firstRecordedOn,historicalDelayDays+1) && recent(reg.firstRecordedOn)) add({id:'historical:'+vote.id,kind:'historical',date:reg.firstRecordedOn,title,
      description:'Se ha añadido al archivo una votación celebrada el '+vote.date.split('-').reverse().join('/')+'. No es una nueva votación ni un cambio legal reciente.',voteId:vote.id,sources,recordedOn:reg.firstRecordedOn,retrievedOn:reg.retrievedOn});
    for (const update of reg?.documentaryUpdates ?? []) {
      const labels = { links:'nuevas fuentes oficiales', object:'objeto del expediente', amendment:'texto de la enmienda',
        groups:'desglose por grupos', representation:'representación parlamentaria', tallies:'recuento completado', 'ai-excerpt':'cita literal seleccionada y cotejada' } as const;
      add({id:'correction:register:'+vote.id+':'+update.on,kind:'correction',date:update.on,title,
        description:'Mejora documental del Observatorio: '+update.kinds.map(kind=>labels[kind]).join(', ')+'. No implica un cambio legal nuevo.',
        substantiveCorrection:update.kinds.some(kind=>kind==='object'||kind==='amendment'||kind==='tallies'),
        voteId:vote.id,sources});
    }
    const row = documentedInitiative(vote, inventory?.initiatives ?? []);
    if (row && inventory) {
      const resultSources = legalSources(row.resulting?.evidenceIds ?? [], inventory.evidence);
      const measure: NewsMeasure | undefined = row.resulting?.text && resultSources.length ? {
        title: row.title, affected: row.collectiveIds.map(collectiveLabel).join(', ') || undefined,
        detail: row.resulting.text, reviewedOn: row.verification.reviewedOn,
        sources: [...new Set([...resultSources, ...sourcesFor(row.verification.evidenceIds, inventory.evidence)])],
      } : undefined;
      if (row.binding === 'binding') for (const [label,fact] of [['Publicación en el BOE',row.publication],['Entrada en vigor',row.entryIntoForce],['Derogación',row.repeal],['Fin de vigencia',row.expiry]] as const) {
        if (fact.state !== 'known' || !fact.date || fact.date > row.verification.reviewedOn) continue;
        const proof = legalSources(fact.evidenceIds,inventory.evidence);
        const instrument = instrumentId(legalSources(row.publication.evidenceIds,inventory.evidence));
        if (proof.length) add({id:'legal:'+(instrument??row.id)+':'+label+':'+fact.date,kind:'legal',date:fact.date,title:row.title,
          description:label+' de la norma vinculada.',milestone:label,measure,voteId:vote.id,sources:proof,reviewedOn:row.verification.reviewedOn});
      }
      for (const correction of row.corrections) {
        const proof = sourcesFor(correction.evidenceIds,inventory.evidence);
        if (proof.length) add({id:'correction:'+row.id+':'+correction.on+':'+correction.reason,kind:'correction',date:correction.on,title:row.title,description:correction.reason,voteId:vote.id,sources:proof});
      }
    }
    const reviewed=vote.explanation?.fact;
    if (reviewed?.reviewedOn && reviewed.outcome===vote.outcome) {
      const proof=withoutSenate([reviewed.resultSource,...reviewed.sources]);
      if (proof.length) add({id:'correction:review:'+vote.id+':'+reviewed.reviewedOn,kind:'correction',date:reviewed.reviewedOn,title,
        description:'Cotejo editorial del objeto, colectivos y resultado formal del acto. No implica un cambio legal nuevo.',
        voteId:vote.id,sources:proof,reviewedOn:reviewed.reviewedOn});
    }
    if (reviewed?.law && reviewed.outcome===vote.outcome) {
      const law=reviewed.law;
      const publication=withoutSenate([law.source]);
      const instrument=instrumentId(publication);
      if (instrument && law.publishedOn<=congressFactsReviewedOn) {
        add({id:'legal:'+instrument+':Publicación en el BOE:'+law.publishedOn,kind:'legal',date:law.publishedOn,title:law.title,description:'Publicación oficial de la norma.',milestone:'Publicación en el BOE',voteId:vote.id,sources:publication,reviewedOn:congressFactsReviewedOn});
        if(law.repealedOn && law.repealedOn<=congressFactsReviewedOn) add({id:'legal:'+instrument+':Derogación:'+law.repealedOn,kind:'legal',date:law.repealedOn,title:law.title,description:reviewed.consequence,milestone:'Derogación',voteId:vote.id,sources:withoutSenate([law.source,reviewed.resultSource]),reviewedOn:congressFactsReviewedOn});
      }
    }
    if (catalog) for (const change of vote.changes) {
      const resultSources = legalSources(change.after.references,catalog.release.evidence);
      const measure: NewsMeasure | undefined = change.verification === 'verificado-documentalmente' && change.after.text && resultSources.length ? {
        title: change.title, affected: change.collectives.join(', ') || undefined,
        detail: change.after.text, reviewedOn: change.reviewedOn, sources: resultSources,
      } : undefined;
      const instrument = instrumentId(legalSources((change.milestones??[]).filter(m=>m.kind==='publication').flatMap(m=>m.references),catalog.release.evidence));
      for (const milestone of change.milestones ?? []) {
        if (milestone.kind === 'approval' || milestone.date > change.reviewedOn) continue;
        const proof = legalSources(milestone.references,catalog.release.evidence);
        if (!proof.length) continue;
        const label = milestone.kind === 'publication' ? 'Publicación en el BOE' : milestone.kind === 'entryIntoForce' ? 'Entrada en vigor' : 'Derogación';
        add({id:'legal:'+(instrument??change.id)+':'+label+':'+milestone.date,kind:'legal',date:milestone.date,title:change.title,description:label+' de la norma vinculada.',milestone:label,measure,voteId:vote.id,sources:proof,reviewedOn:change.reviewedOn});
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
