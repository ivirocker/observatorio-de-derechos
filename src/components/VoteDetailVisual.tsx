import type { ReactNode } from 'react';
import type { CongressVote } from '../data/congress-votes';
import type { LegalStatusItem } from '../data/vote-legal-status';
import { voteTopics,type VoteTopic } from '../../shared/model/vote-topics.ts';
import { voteReadingAid } from '../data/vote-reading-aids';
import { readableSourceUrl, sourceLabel } from '../data/readable-sources';
import { formatDate } from '../design-system/format';

const shapes={
 clock:'M12 6v6l4 2 M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20',
 bag:'M3 7h18v13H3z M8 7V4h8v3 M3 12h18 M10 12v2h4v-2',
 wallet:'M3 5h16v15H3z M19 10h3v6h-6v-6z M6 8h9',
 house:'M3 11 12 3l9 8 M5 10v11h14V10 M10 21v-6h4v6',
 heart:'M3 8c0-5 6-6 9-1 3-5 9-4 9 1 0 5-9 12-9 12S3 13 3 8 M4 12h5l2-4 3 7 2-3h4',
 people:'M12 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6 M5 20v-3a7 7 0 0 1 14 0v3 M3 8a3 3 0 0 0 0 6 M21 8a3 3 0 0 1 0 6',
 scale:'M12 3v18 M5 21h14 M3 7h18 M6 7l-4 8h8L6 7 M18 7l-4 8h8l-4-8',
 shield:'M12 3 3 7v5c0 5 9 10 9 10s9-5 9-10V7z M8 12l3 3 5-6',
 book:'M3 4h7l2 2 2-2h7v16h-7l-2 2-2-2H3z M12 6v16',
 bus:'M5 4h14l2 4v11H3V8z M3 9h18 M7 14h2 M15 14h2 M5 19v2 M19 19v2',
 bolt:'M13 2 4 14h7l-1 8 10-13h-7z',
 card:'M3 5h18v14H3z M3 10h18 M6 15h5',
 ballot:'M4 13h16l2 8H2z M8 3h8v12H8z M10 7l2 2 3-3',
 leaf:'M20 3C4 3 2 11 8 17s14-1 12-14 M4 21l12-12',
 globe:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20 M2 12h20 M12 2c5 5 5 15 0 20-5-5-5-15 0-20',
 doc:'M5 3h10l4 4v14H5z M14 3v5h5 M8 12h8 M8 16h8',
 check:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20 M7 12l3 3 7-7',
 info:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20 M12 11v6 M12 7v.5',
 arrow:'M5 12h14 M13 6l6 6-6 6'
} as const;
type IconName=keyof typeof shapes;
const topicIcons:Record<VoteTopic,IconName>={laboral:'clock',autonomos:'bag',pensiones:'wallet','proteccion-social':'wallet',vivienda:'house',sanitarios:'heart',educativos:'book','familia-y-conciliacion':'people',infancia:'people','igualdad-y-no-discriminacion':'shield','derechos-ciudadanos':'ballot',colectivos:'people','fiscales-y-economicos':'wallet',consumidores:'card',transparencia:'doc',justicia:'scale',internacional:'globe',inmigracion:'globe',seguridad:'shield',medioambientales:'leaf',energia:'bolt',transporte:'bus',digitales:'doc',cultura:'book',instituciones:'ballot',rural:'leaf',pendiente:'info'};
export function DetailIcon({name}:{name:IconName}) {
 return <svg className="detail-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={shapes[name]}/></svg>;
}
export function VoteTopicMark({topic}:{topic:VoteTopic}){return <div className="vote-topic-mark"><DetailIcon name={topicIcons[topic]}/><span>{voteTopics[topic]}</span></div>;}
type DetailMilestone = { date: string; label: string; title: string; source?: string };

/** Focus the one external link already printed for this exact document; the hash route stays intact. */
function focusDocument(button: HTMLButtonElement, url: string) {
 const detail = button.closest('.parliamentary-detail');
 const link = [...(detail?.querySelectorAll<HTMLAnchorElement>('a[href]') ?? [])].find(item => item.href === url);
 if (!link) return;
 for (let parent = link.parentElement; parent && parent !== detail; parent = parent.parentElement) {
   if (parent instanceof HTMLDetailsElement) parent.open = true;
 }
 link.focus({preventScroll:true});
 link.scrollIntoView({block:'center'});
}
export function SourcePointer({url,children,label}:{url:string;children:ReactNode;label:string}) {
 return <button className="text-link vote-date-source" type="button" aria-label={label}
   onClick={event=>focusDocument(event.currentTarget,url)}>{children}</button>;
}
export function LegalMilestoneTimeline({vote,items,additional=[],alreadyLinked=new Set<string>()}:{vote:CongressVote;items:readonly LegalStatusItem[];additional?:readonly DetailMilestone[];alreadyLinked?:ReadonlySet<string>}) {
 const dated = items.flatMap(item=>item.dates.map(event=>({...event,title:item.title})));
 const extra = voteReadingAid(vote,items)?.milestones??[];
 const events = [...new Map([...extra,...additional,...dated].map(event=>[event.date+'|'+event.label+'|'+event.title,event])).values()]
   .filter(event=>!(event.date===vote.date&&/^(votación del congreso|acto de esta ficha)$/i.test(event.label)))
   .sort((a,b)=>a.date.localeCompare(b.date)||a.label.localeCompare(b.label,'es'));
 if(!events.length)return null;
 const linked = new Set(alreadyLinked);
 return <section className="vote-law-timeline" aria-labelledby="vote-milestones-heading">
   <h3 id="vote-milestones-heading">Fechas clave</h3>
   <ol>{events.map(item=>{
     const candidate = readableSourceUrl(item.source);
     const url = candidate && !/(^|\.)senado\.es$/i.test(new URL(candidate).hostname) ? candidate : undefined;
     const reused = url && linked.has(url);
     if (url) linked.add(url);
     return <li key={item.date+item.label+item.title}>
       <time dateTime={item.date}>{formatDate(item.date)}</time>
       <div><strong>{item.label}</strong><p>{item.title}</p>
         {url ? reused
           ? <SourcePointer url={url} label={'Localizar fuente de ' + item.label.toLowerCase()}>{sourceLabel(url)}</SourcePointer>
           : <a className="text-link" href={url}>{sourceLabel(url)}</a>
           : <p className="vote-source-note">Referencia de esta fecha pendiente de enlazar.</p>}
       </div>
     </li>;
   })}</ol>
 </section>;
}
export function DetailSourceLink({url,children,title}:{url:string;children:ReactNode;title?:string}){return <a className="vote-document-link" href={url} title={title}><DetailIcon name="doc"/><span>{children}</span><DetailIcon name="arrow"/></a>;}
