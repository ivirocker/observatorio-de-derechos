import { isVoteTopic } from '../../shared/model/vote-topics.ts';

export const searchKeys = ['q','year','topic','legislature','group','outcome','legal','explained'] as const;
export type SearchKey = typeof searchKeys[number];
const legal = new Set(['in-force','partly-in-force','not-yet-effective','repealed','expired','rejected','lapsed','withdrawn','not-enacted','non-binding','scope-documented','unknown']);
const outcomes = new Set(['approved','rejected','continues','other','unknown']);

export function validSearchValue(key:SearchKey,value:string):boolean {
  if (!value) return true;
  if (value.length>180 || /[\u0000-\u001f\u007f]/.test(value)) return false;
  switch(key) {
    case 'q': return true;
    case 'year': return /^\d{4}$/.test(value) && Number(value)>=2020;
    case 'topic': return isVoteTopic(value);
    case 'legislature': return /^(?:XIV|XV|XVI|XVII|XVIII|XIX|XX|XXI|XXII|XXIII|XXIV|XXV|XXVI|XXVII|XXVIII|XXIX|XXX|[1-9]\d?)$/.test(value);
    case 'group': return /^grupo:[\p{L}\p{N}]+(?:[ -][\p{L}\p{N}]+)*$/u.test(value) || /^(?:congreso|oficial)-[\p{L}\p{N} .()_-]+$/u.test(value);
    case 'outcome': return outcomes.has(value);
    case 'legal': return legal.has(value);
    case 'explained': return value==='yes';
  }
}
export function readSearchValue(params:URLSearchParams,key:SearchKey) {
  const raw=params.get(key)??'';
  const value=key==='q'?raw.slice(0,180):key==='legislature'?raw.toUpperCase():raw;
  return validSearchValue(key,value)?value:'';
}
