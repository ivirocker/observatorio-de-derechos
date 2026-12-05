// The existing request budget is shared, never doubled. Years roll over automatically.
export type DailyLane='current'|'historical'|'shared';
type DatedJob={kind:string;day?:string;attempts:number;attemptedOn?:string;hash?:string;error?:string;vote?:unknown};
const dated=(job:DatedJob)=>job.kind==='congress-session'||job.kind==='congress-vote';
export function dailyLane(job:DatedJob,today:string):DailyLane {
  return dated(job)&&job.day ? job.day.slice(0,4)===today.slice(0,4)?'current':'historical' : 'shared';
}
const commonKinds=['congress-initiative-detail','congress-publication','congress-initiatives','congress-initiative-catalog','congress-catalog'] as const;
export function dailySlot(index:number,today:string){
  const cycle=Math.max(0,Math.floor((index-2)/5));
  const position=(index-2)%5;
  const lane:DailyLane=index<2||position===4?'shared':position%2===0?'current':'historical';
  const kind=index<2?'congress-catalog':lane==='shared'?commonKinds[cycle%commonKinds.length]!:position<2?'congress-session':'congress-vote';
  const years=Array.from({length:Math.max(0,Number(today.slice(0,4))-2020)},(_,i)=>String(Number(today.slice(0,4))-1-i));
  const rotation=Math.floor(Date.parse(today)/86_400_000)+cycle*2+(position===3?1:0);
  const preferredYear=years.length?years[rotation%years.length]:undefined;
  const yearRank=(day?:string)=>{
    const i=years.indexOf(day?.slice(0,4)??'');
    return i<0||!preferredYear?years.length:(i-years.indexOf(preferredYear)+years.length)%years.length;
  };
  return {lane,kind,yearRank};
}
export function dailyJobReport(jobs:readonly DatedJob[],day:string){
  const lanes=(['current','historical','shared'] as const).map(lane=>{
    const candidates=jobs.filter(job=>dailyLane(job,day)===lane&&(!job.day||job.day<=day));
    const attempted=candidates.filter(job=>job.attemptedOn===day);
    const success=attempted.filter(job=>Boolean(job.hash)&&!job.error&&(job.kind!=='congress-vote'||Boolean(job.vote))).length;
    return {lane,attempted:attempted.length,success,errors:attempted.filter(job=>Boolean(job.error)).length,
      pending:candidates.filter(job=>!job.hash||Boolean(job.error)||(job.kind==='congress-vote'&&!job.vote)).length};
  });
  return {day,currentYear:day.slice(0,4),lanes};
}
