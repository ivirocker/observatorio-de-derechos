import type { NewsItem } from './news';
import { paths, withParams } from '../navigation/routes';

export const defaultNewsPeriod = 30;

export function newsPeriod(params:URLSearchParams):7|30|90 {
  return params.get('days')==='90'?90:params.get('days')==='7'?7:defaultNewsPeriod;
}
export function newsEventDate(params:URLSearchParams,today:string) {
  const on=params.get('on')??'';
  if(!params.get('event')||!/^\d{4}-\d{2}-\d{2}$/.test(on)||on<'2020-01-01'||on>today)return undefined;
  const time=Date.parse(on+'T00:00:00Z');
  return Number.isFinite(time)&&new Date(time).toISOString().slice(0,10)===on?on:undefined;
}
export function newsEventPath(item:NewsItem) {
  return withParams(paths.news,{on:item.date,event:item.id,view:item.kind==='historical'||item.kind==='correction'?'archive':'',type:item.kind});
}

export function newsStart(today: string, days: number) {
  return new Date(Date.parse(today + 'T00:00:00Z') - (days - 1) * 86_400_000).toISOString().slice(0,10);
}
