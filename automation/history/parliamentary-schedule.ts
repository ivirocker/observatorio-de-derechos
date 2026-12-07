import { acquisitionRetryEligible,recentAcquisitionDay } from '../../shared/model/ficha-policy.ts';

// The existing request budget is shared, never doubled. Years roll over automatically.
export type DailyLane='current'|'historical'|'shared';
type DatedJob={kind:string;day?:string;attempts:number;attemptedOn?:string;hash?:string;error?:string;consecutiveFailures?:number;vote?:unknown};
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
export function dailyJobReport<T extends DatedJob>(jobs:readonly T[],day:string,isDiscovery?:(job:T)=>boolean){
  const tally=(candidates:readonly T[])=>{
    const attempted=candidates.filter(job=>job.attemptedOn===day);
    const success=attempted.filter(job=>Boolean(job.hash)&&!job.error&&(job.kind!=='congress-vote'||Boolean(job.vote))).length;
    const pending=candidates.filter(job=>!job.hash||Boolean(job.error)||(job.kind==='congress-vote'&&!job.vote));
    const failed=pending.filter(job=>Boolean(job.error));
    return {attempted:attempted.length,success,errors:attempted.filter(job=>Boolean(job.error)).length,pending:pending.length,
      ...(isDiscovery?{queue:{withError:failed.length,
        deferred:failed.filter(job=>!acquisitionRetryEligible(day,job.attemptedOn,job.consecutiveFailures??1,isDiscovery(job))).length,
        notAttempted:pending.filter(job=>job.attempts===0&&!job.error).length}}:{})};
  };
  const eligible=jobs.filter(job=>!job.day||job.day<=day);
  const lanes=(['current','historical','shared'] as const).map(lane=>({lane,...tally(eligible.filter(job=>dailyLane(job,day)===lane))}));
  return {day,currentYear:day.slice(0,4),lanes,...(isDiscovery?{recent:tally(eligible.filter(job=>dated(job)&&recentAcquisitionDay(day,job.day)))}:{})};
}
