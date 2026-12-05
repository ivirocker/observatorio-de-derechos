import type { ReactNode } from 'react';
import type { CongressVote } from '../data/congress-votes';
import type { CitizenVoteSummary } from '../data/citizen-vote-summary';
import type { LegalStatusItem } from '../data/vote-legal-status';
import { legalStatusLabels } from '../data/vote-legal-status';
import { voteTopics,type VoteTopic } from '../../shared/model/vote-topics.ts';
import { voteReadingAid } from '../data/vote-reading-aids';
import { formatDate } from '../design-system/format';
import { sourceLabel } from '../data/readable-sources';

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
export function VoteSectionIndex({hasDocuments,hasContext}:{hasDocuments:boolean;hasContext:boolean}) {
 const sections=[['vote-explanation-heading','Qué se votó'],['vote-result-heading','Resultado'],['vote-groups-heading','Por grupos'],['vote-legal-heading','Situación jurídica'],['citizen-related-heading','Cronología'],['vote-documentary-check','Documentación'],...(hasDocuments?[['vote-documents-heading','Fuentes']]:[]),...(hasContext?[['vote-context-heading','Contexto']]:[])];
 function navigate(id:string){const element=document.getElementById(id);if(element){element.setAttribute('tabindex','-1');element.focus({preventScroll:true});element.scrollIntoView({block:'start'});}}
 return <nav className="vote-section-index" aria-label="Contenido de la ficha">{sections.map(([id,label])=><button type="button" className="button" key={id} onClick={()=>navigate(id!)}>{label}</button>)}</nav>;
}
export function VoteReadingPanel({vote,summary,legal}:{vote:CongressVote;summary:CitizenVoteSummary;legal:readonly LegalStatusItem[]}) {
 const aid=voteReadingAid(vote,legal);
 return <section className="vote-reading-panel" aria-labelledby="vote-essential-heading">
  <h2 id="vote-essential-heading">Lo esencial</h2>
  <div className="vote-reading-lead" data-reviewed={aid?true:undefined}><DetailIcon name="info"/><div><h3>{aid?.headline??"Resumen del acto"}</h3>{aid?.metric&&<p className="vote-reading-metric"><strong>{aid.metric.value}</strong><span>{aid.metric.label}</span></p>}<p>{aid?.point??summary.act}</p></div></div>
  <dl className="vote-essential-grid">
   <div><dt><DetailIcon name="ballot"/>Decisión parlamentaria</dt><dd>{summary.outcome}</dd></div>
   <div><dt><DetailIcon name="people"/>Colectivos afectados</dt><dd>{summary.affected}</dd></div>
   <div><dt><DetailIcon name="scale"/>Estado jurídico</dt><dd>{[...new Set(legal.map(item=>legalStatusLabels[item.status]))].join(' · ')}</dd></div>
   <div><dt><DetailIcon name="doc"/>Documentación</dt><dd>{summary.verification.label}</dd></div>
  </dl>
  <div className="vote-reading-limit"><DetailIcon name="shield"/><div><strong>Qué no significa esta votación</strong><p>{aid?.limit??"El resultado de un acto parlamentario no acredita por sí solo la aplicación o vigencia de la medida. Consulta el alcance, el resultado y las fuentes de esta ficha."}</p>{aid?<details className="right-disclosure"><summary>Fuentes de esta explicación</summary><ul>{aid.sources.map((url,i)=><li key={url}><a href={url}>{sourceLabel(url)} · {i+1}</a></li>)}</ul></details>:<p className="vote-source-note">Lectura individual pendiente de revisión.</p>}</div></div>
 </section>;
}
export function LegalMilestoneTimeline({vote,items}:{vote:CongressVote;items:readonly LegalStatusItem[]}) {
 const date=vote.date;
 const base=items.flatMap(item=>item.dates.map(event=>({...event,title:item.title,sources:item.sources})));
 const extra=voteReadingAid(vote,items)?.milestones??[];
 const events=[...base,...extra.filter(event=>!base.some(item=>item.date===event.date&&item.label===event.label&&item.title===event.title)).map(({source,...event})=>({...event,sources:[source]}))];
 if(!events.length)return null;
 const timeline=[{date,label:'Votación del Congreso',title:'Acto de esta ficha',sources:[]},...events].sort((a,b)=>a.date.localeCompare(b.date)||a.label.localeCompare(b.label,'es'));
 return <section className="vote-law-timeline" aria-labelledby="vote-milestones-heading"><h3 id="vote-milestones-heading">Hitos jurídicos acreditados</h3><p className="vote-source-note">Se distinguen la votación y los hitos de los instrumentos vinculados. La cronología no acredita su vigencia actual.</p><ol>{timeline.map((item,index)=><li key={item.date+item.label+index}><time dateTime={item.date}>{formatDate(item.date)}</time><div><strong>{item.label}</strong><p>{item.title}</p>{item.sources.length>0&&<details className="right-disclosure"><summary>Documentos vinculados</summary><ul>{item.sources.map((url,i)=><li key={url}><a href={url}>{sourceLabel(url)} · {i+1}</a></li>)}</ul></details>}</div></li>)}</ol></section>;
}
export function DetailSourceLink({url,children}:{url:string;children:ReactNode}){return <a className="vote-document-link" href={url}><DetailIcon name="doc"/><span>{children}</span><DetailIcon name="arrow"/></a>;}
