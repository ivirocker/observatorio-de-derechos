import { voteEffectPreview } from '../data/vote-effect-preview';
import { projectReturnQuestion, voteDecision, returnRuleSource } from '../data/vote-decision';
import { VoteTopicMark, LegalMilestoneTimeline, DetailSourceLink } from '../components/VoteDetailVisual';
import { VoteActions } from '../components/PersonalActions';
import { FollowInitiativeButton } from '../components/FollowInitiativeButton';
import type { PersonalLibrary } from '../data/personal-library';
import { VoteDocumentationStatus } from '../components/VoteDocumentationStatus';
import { LegalStatusOverview } from '../components/LegalStatusOverview';
import { legalStatusDisplayLabel, voteLegalStatus } from '../data/vote-legal-status';
import { citizenVoteTitle } from '../data/citizen-vote-title';
import { alreadyWorded, citizenBriefCopy, CitizenVoteOverview, VoteExplanationDetails, RelatedCitizenVotes } from '../components/CitizenVoteOverview';
import { citizenVoteSummary, relatedCitizenVotes } from '../data/citizen-vote-summary';
import { voteReadingAid } from '../data/vote-reading-aids';
import { readableSourceUrl, readableSourceUrls, voteDocumentLabel } from '../data/readable-sources';
import { useEffect } from 'react';
import type { Catalog } from '../../shared/model/catalog.ts';
import { congressGroupGuide, CongressGroups, CongressTally, VoteOutcome } from '../components/CongressResult';
import type { CongressVote } from '../data/congress-votes';
import type { ParliamentaryInitiative, ParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';
import { RecordSources } from '../components/ParliamentaryRecord';
import { describeComparisonValue } from '../components/ImpactAssessment';
import { formatDate } from '../design-system/format';

const milestones = {
  presentation: 'Presentación', debate: 'Debate', vote: 'Votación', approval: 'Aprobación', publication: 'Publicación',
  'entry-into-force': 'Entrada en vigor', modification: 'Modificación', extension: 'Prórroga', suspension: 'Suspensión',
  repeal: 'Derogación', expiry: 'Fin de vigencia', withdrawal: 'Retirada', lapse: 'Caducidad de la iniciativa',
};

export function InitiativeChronology({ row, sources }: { row: ParliamentaryInitiative; sources: ParliamentaryInventory['evidence'] }) {
  return row.chronology.length ? <ol className="record-chronology">
    {[...row.chronology].sort((a, b) => a.on.localeCompare(b.on)).map((event) =>
      <li key={event.kind + event.on + event.evidenceIds.join('-')}>
        <time dateTime={event.on}>{formatDate(event.on)}</time>
        <strong>{milestones[event.kind]}</strong>
        <RecordSources sources={sources} ids={event.evidenceIds} />
      </li>)}
  </ol> : <p>Sin hitos documentados.</p>;
}

const comparisonDimensions = new Set(['access-requirements','deadline','restrictions','exceptions','obligations']);
const normalizedText = (value: string) => value.trim().replace(/\s+/g,' ');

export function VoteDetailPage({ vote, votes, catalog, inventory, back, personal, onConsult }: {
  vote: CongressVote; votes: readonly CongressVote[]; catalog?: Catalog; inventory?: ParliamentaryInventory; back: string; personal: PersonalLibrary; onConsult?: (vote: CongressVote) => void;
}) {
  useEffect(() => { onConsult?.(vote); }, [onConsult, vote]);
  const decision = voteDecision(vote);
  const registration = 'register' in vote.record ? vote.record.register : undefined;
  const initiatives = inventory?.initiatives.filter(({ id }) => vote.initiativeIds.includes(id)) ?? [];
  const citizenSummary = citizenVoteSummary(vote, initiatives);
  const citizenTitle = citizenVoteTitle(vote);
  const explanation = vote.explanation;
  const sessionUrl = readableSourceUrl(vote.sessionUrl);
  const officialUrl = readableSourceUrl(vote.officialUrl) ?? sessionUrl;
  const groupSources = readableSourceUrls(vote.groups.flatMap(group => group.sources ?? []));
  const documents = readableSourceUrls(vote.sourceUrls).filter(url => url !== officialUrl && url !== sessionUrl && !groupSources.includes(url));
  const legalItems=voteLegalStatus(vote,inventory,catalog);
  const legalStatus = [...new Set(legalItems.map(legalStatusDisplayLabel))].join(' · ');
  const effect = voteEffectPreview(vote,legalItems);
  const summarizedEffect = legalItems.length === 1 && legalItems[0]?.effectSummary === effect;
  const aid = voteReadingAid(vote, legalItems);
  const related = relatedCitizenVotes(vote, votes);
  const sourceMetadata = explanation?.fact?.outcome === vote.outcome ? explanation?.fact : undefined;
  const resultSource = readableSourceUrl(sourceMetadata?.resultSource);
  const labelDocument = (url: string) => voteDocumentLabel(url, sourceMetadata);
  const boe = readableSourceUrls([...legalItems.flatMap(item => item.sources), ...documents])
    .find(url => ['www.boe.es', 'boe.es'].includes(new URL(url).hostname));
  const conciseReturn = Boolean(decision.formalLabel && sourceMetadata &&
    (vote.identity==='congreso-15-20260930-s202-v10' || vote.identity==='congreso-xv-130-10' || vote.id==='congreso-xv-130-10'));
  const copy = citizenBriefCopy(citizenSummary,effect,summarizedEffect,conciseReturn);
  const briefText = [...copy.displayed,citizenSummary.scope??'',citizenSummary.affected,copy.context??''];
  const tallyContext = decision.formalLabel ? projectReturnQuestion
    : alreadyWorded(citizenSummary.act,briefText) ? undefined : citizenSummary.act;
  const shown = new Set(briefText.map(normalizedText));
  const newText = (text: string) => {
    const key=normalizedText(text);
    if (!key || shown.has(key)) return false;
    shown.add(key);
    return true;
  };
  const isVicaria = conciseReturn && decision.outcome==='continues';
  const aidText = aid && !isVicaria ? [aid.point,aid.limit].filter(newText) : [];
  const metric = aid?.metric && ![...briefText,...aidText].some(text=>text.includes(aid.metric!.value))
    && !citizenSummary.comparison ? aid.metric : undefined;
  const scopeNote = explanation && !citizenSummary.scope && !conciseReturn &&
    !explanation.scope.startsWith('Se ha importado') && newText(explanation.scope) ? explanation.scope : undefined;
  const conditions = [
    ...initiatives.flatMap(row=>row.effects.flatMap(item=>item.conditions?.evidenceIds.length
      ? [{text:item.conditions.text,label:row.legalStatus==='not-enacted'?'Condición de la propuesta':row.title}] : [])),
    ...vote.changes.flatMap(change=>change.scopedImpacts?.flatMap(item=>{
      const c=item.comparison;
      return item.documentaryStatus==='verified' && c?.after?.evidenceIds.length && comparisonDimensions.has(c.dimension)
        ? [{text:describeComparisonValue(c.after.value)+' · '+c.scope,label:change.title}] : [];
    })??[]),
  ].filter(item=>newText(item.text));
  const initiativeSources=inventory?.evidence.filter(e=>initiatives.some(row=>row.evidenceIds.includes(e.id) ||
    row.effects.some(item=>item.conditions?.evidenceIds.includes(e.id)))).map(e=>e.url)??[];
  const catalogRefs=new Set(vote.changes.flatMap(change=>[
    ...change.references,...change.approvalReferences??[],...change.milestones?.flatMap(item=>item.references)??[],
    ...change.documentedActions?.flatMap(item=>item.references)??[],
    ...change.scopedImpacts?.flatMap(item=>item.comparison?.after?.evidenceIds??[])??[],
  ]));
  const evidenceById=new Map(catalog?.release.evidence.map(e=>[e.id,e.url])??[]);
  const catalogSources=[...catalogRefs].flatMap(id=>evidenceById.get(id)??[]);
  const proofFor=(ids:readonly string[])=>readableSourceUrls(ids.flatMap(id=>evidenceById.get(id)??[]))[0];
  // These are dates of a named disposition or its implementation, not extra votes.
  const subsequent=vote.changes.flatMap(change=>[
    ...change.milestones?.filter(item=>item.kind==='approval'&&proofFor(item.references))
      .map(item=>({date:item.date,label:'Aprobación de la disposición',title:change.title,source:proofFor(item.references)}))??[],
    ...change.documentedActions?.filter(item=>item.role==='implementation'&&proofFor(item.references))
      .map(item=>({date:item.eventOn,label:'Aplicación documentada',title:item.actor+': '+item.text,source:proofFor(item.references)}))??[],
  ]);
  const guideSources=congressGroupGuide(vote).urls;
  const resultSourceRows: {url:string;label:string}[]=[];
  const resultLinks=new Set([...guideSources,...groupSources]);
  // Where a link is shared, keep its most specific role; exact anchors remain distinct.
  const appendResult=(url: string|undefined,label:string,preferFormal=false)=>{
    if(!url || guideSources.includes(url) || (!preferFormal && resultLinks.has(url)) ||
      resultSourceRows.some(row=>row.url===url)) return;
    resultLinks.add(url);
    resultSourceRows.push({url,label});
  };
  appendResult(resultSource,'Consultar fuente del resultado formal',true);
  appendResult(officialUrl,registration?'Consultar el registro oficial':'Consultar el acta oficial');
  const effectItem = summarizedEffect && legalItems[0]?.status !== 'unknown' ? legalItems[0] : undefined;
  const effectUrl = readableSourceUrl(effectItem?.effectSource);
  const separateEffect = effectUrl && !resultLinks.has(effectUrl) ? effectUrl : undefined;
  if (separateEffect) resultLinks.add(separateEffect);
  appendResult(boe,'Consultar el BOE');
  const actProof = resultSource ?? (decision.formalLabel ? officialUrl : undefined);
  const effectNote = legalItems.length && legalItems.every(item => item.status === 'unknown')
    ? 'No se ha podido confirmar la situación jurídica posterior con las fuentes consultadas.' : undefined;
  const affectedSource=readableSourceUrl(citizenSummary.affectedSource);
  const separateAffected=affectedSource && !resultLinks.has(affectedSource) ? affectedSource : undefined;
  if(separateAffected) resultLinks.add(separateAffected);
  const documentaryLinks=new Map<string,Set<string>>();
  const gather=(label:string, urls:readonly string[])=>{
    for(const url of readableSourceUrls(urls)){
      if (resultLinks.has(url)||/(^|\.)senado\.es$/i.test(new URL(url).hostname)) continue;
      const kinds=documentaryLinks.get(url)??new Set<string>();
      kinds.add(label);
      documentaryLinks.set(url,kinds);
    }
  };
  gather('Texto o expediente',documents);
  if(sessionUrl && !resultLinks.has(sessionUrl)) gather('Sesión del Congreso',[sessionUrl]);
  if(decision.formalLabel) gather('Regla de devolución',[returnRuleSource]);
  gather('Alcance de la votación',[...aid?.sources??[],...citizenSummary.comparison?.sources??[]]);
  gather('Situación jurídica y fechas',[...legalItems.flatMap(item=>[...item.sources,...item.dates.flatMap(date=>date.source??[])]),...aid?.milestones?.map(item=>item.source)??[]]);
  gather('Votaciones relacionadas',related.flatMap(item=>item.evidence));
  gather('Documentación del expediente',[...initiativeSources,...catalogSources]);
  const sourceRows=[...documentaryLinks];
  const sourceList=(rows:typeof sourceRows)=><ul>{rows.map(([url,kinds])=><li key={url}>
    <DetailSourceLink url={url}>{labelDocument(url)}</DetailSourceLink>
    <p className="vote-source-note">{[...kinds].join(' · ')}</p>
  </li>)}</ul>;
  return <article key={vote.id} className="shell page content-section parliamentary-detail vote-detail">
    <header className="vote-hero">
      <VoteTopicMark topic={vote.topics[0]} />
      <div className="vote-hero-meta"><time dateTime={vote.date}>{formatDate(vote.date)}</time><span>{vote.stage}</span></div>
      <h1>{citizenTitle}</h1>
      <div className="vote-hero-meta"><VoteOutcome vote={vote} showFormalLabel={decision.outcome!=='continues'} /></div>
    </header>
    <CitizenVoteOverview summary={citizenSummary} legalStatus={legalStatus} effect={effect} copy={copy} actSource={actProof && resultLinks.has(actProof) ? actProof : undefined} effectSource={separateEffect} effectSourceTitle={separateEffect ? labelDocument(separateEffect) : undefined} effectNote={effectNote} affectedSource={separateAffected} affectedSourceTitle={separateAffected ? labelDocument(separateAffected) : undefined} />
    <FollowInitiativeButton vote={vote} initiatives={initiatives} personal={personal} />
    <section className="vote-result" aria-labelledby="vote-result-heading">
      <h2 id="vote-result-heading">Resultado de la votación</h2>
      {registration?.byAssent === 'yes' && Object.values(vote.tallies).every((count) => !count)
        ? <p className="vote-assent">Aprobada por asentimiento.</p> : <CongressTally tallies={vote.tallies} detailed
          context={tallyContext} />}
      <CongressGroups groups={vote.groups} seats={vote.seats} identity={vote.identity} otherSources={resultSourceRows.map(row=>row.url)} />
      {resultSourceRows.length>0 && <div className="vote-brief-sources">
        {resultSourceRows.map(({url,label})=><DetailSourceLink key={url} url={url} title={labelDocument(url)}>{label}</DetailSourceLink>)}
      </div>}
    </section>
    <RelatedCitizenVotes rows={related} back={back} />
    <details className="right-disclosure vote-more">
      <summary>Ver detalles</summary>
      <div className="vote-more-body">
        {(citizenSummary.comparison||metric||aidText.length>0||scopeNote||conditions.length>0) && <section className="vote-explainer" aria-labelledby="vote-scope-heading">
          <h2 id="vote-scope-heading">Qué se votó con más detalle</h2>
          <VoteExplanationDetails summary={citizenSummary} alreadyShown={briefText} />
          {scopeNote && <p className="vote-source-note">{scopeNote}</p>}
          {(metric||aidText.length>0) && <div className="vote-audit-reading">
            {metric && <p><strong>{metric.value}</strong> · {metric.label}</p>}
            {aidText.map(text=><p key={text}>{text}</p>)}
          </div>}
          {conditions.length>0 && <section aria-labelledby="vote-conditions-heading">
            <h3 id="vote-conditions-heading">Requisitos y excepciones documentados</h3>
            <p className="vote-source-note">Se refieren al texto indicado, no acreditan por sí solos su aplicación actual.</p>
            <ul>{conditions.map(({label,text})=><li key={text}><strong>{label}:</strong> {text}</li>)}</ul>
          </section>}
        </section>}
        <LegalStatusOverview items={legalItems} alreadyShown={briefText} summaryStatus={legalStatus}>
          <LegalMilestoneTimeline vote={vote} items={legalItems} additional={subsequent} alreadyLinked={new Set([...resultLinks,...sourceRows.map(([url])=>url)])} />
        </LegalStatusOverview>
        <VoteDocumentationStatus vote={vote} summary={citizenSummary} legal={legalItems} />
        {(resultLinks.size>0||sourceRows.length>0||Boolean(vote.dossier)) && <section className="vote-documentation" aria-labelledby="vote-documents-heading">
          <h2 id="vote-documents-heading">Fuentes oficiales</h2>
          {vote.dossier && <p className="vote-source-note">Expediente {vote.dossier}{vote.legislature ? ' · Legislatura '+vote.legislature : ''}</p>}
          {(citizenTitle !== vote.title || (vote.subject && vote.subject !== citizenTitle)) &&
            <details className="right-disclosure vote-technical"><summary>Denominación oficial</summary>
              {citizenTitle!==vote.title && <p>{vote.title}</p>}
              {vote.subject && vote.subject!==vote.title && vote.subject!==citizenTitle && <p>{vote.subject}</p>}
            </details>}
          {sourceRows.length>0 && sourceList(sourceRows.slice(0,5))}
          {sourceRows.length>5 && <details className="right-disclosure"><summary>Más documentos oficiales ({sourceRows.length-5})</summary>{sourceList(sourceRows.slice(5))}</details>}
          {resultLinks.size>0 && <p className="vote-source-note">El acta y las fuentes del recuento están en «Resultado de la votación» cuando constan.</p>}
        </section>}
      </div>
    </details>
    <VoteActions vote={vote} personal={personal} />
  </article>;
}
