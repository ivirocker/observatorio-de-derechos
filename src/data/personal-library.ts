import { searchKeys,validSearchValue } from './search-criteria';
import { isVoteTopic,type VoteTopic } from '../../shared/model/vote-topics.ts';
import { useState, useEffect, useRef } from 'react';
import { paths, withParams } from '../navigation/routes';
import type { CongressVote } from './congress-votes';
import { dossierPattern, followKey, followLimit, legislaturePattern, matchingFollow, type FollowedInitiative } from './followed-initiative-model';

export const libraryKey = 'observatorio-library-v1';
export type SavedVote = { id: string; title: string };
export type SavedSearch = { path: string; title: string };
export type Library = { favorites: SavedVote[]; searches: SavedSearch[]; topics: VoteTopic[]; following: FollowedInitiative[] };
const empty = (): Library => ({favorites:[],searches:[],topics:[],following:[]});
const bounded = (value:unknown,max:number):value is string => typeof value==='string' && value.trim().length>0 && value.length<=max;
const object = (value:unknown):value is Record<string,unknown> => !!value && typeof value==='object' && !Array.isArray(value);
function parseFollow(entry:unknown): FollowedInitiative | undefined {
  if(!object(entry)||!bounded(entry.voteId,180)||!bounded(entry.title,240)||
     !/^[a-zA-Z0-9._:-]+$/.test(entry.voteId)||typeof entry.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(entry.date)||entry.date<'2020-01-01')return undefined;
  const time=Date.parse(entry.date+'T00:00:00Z');
  if(!Number.isFinite(time)||new Date(time).toISOString().slice(0,10)!==entry.date)return undefined;
  const anchor={voteId:entry.voteId,title:entry.title,date:entry.date};
  if(entry.kind==='vote')return {...anchor,kind:'vote'};
  if(entry.kind==='dossier'&&typeof entry.legislature==='string'&&legislaturePattern.test(entry.legislature)&&
     typeof entry.dossier==='string'&&dossierPattern.test(entry.dossier))return {...anchor,kind:'dossier',legislature:entry.legislature,dossier:entry.dossier};
}
export function toggleSavedFollow(library:Library,target:FollowedInitiative,vote?:CongressVote):Library {
  const match=matchingFollow(library.following,target,vote);
  if(match)return {...library,following:library.following.filter(item=>followKey(item)!==followKey(match))};
  const item=parseFollow(target);
  return item&&library.following.length<followLimit ? {...library,following:[item,...library.following]} : library;
}
export function savedSearchPath(criteria:Record<string,string>) {
  return withParams(paths.parliament,Object.fromEntries(searchKeys.map(key=>[key,(criteria[key]??'').slice(0,180)])));
}
export function normalizeSearchPath(path:string):string|undefined {
  if (path.length>2200 || path.split('?')[0]!==paths.parliament) return undefined;
  const params=new URLSearchParams(path.split('?')[1]??'');
  for (const key of searchKeys) {
    const values=params.getAll(key);
    if(values.length>1 || (values[0]!==undefined && !validSearchValue(key,values[0])))return undefined;
  }
  const normalized=savedSearchPath(Object.fromEntries(params));
  return normalized===paths.parliament?undefined:normalized;
}
export function parseLibrary(raw:string|null):Library {
  try {
    if (!raw || raw.length>250000) return empty();
    const value:unknown=JSON.parse(raw);
    if(!object(value))return empty();
    const favorites=new Map<string,SavedVote>(),searches=new Map<string,SavedSearch>();
    for(const entry of Array.isArray(value.favorites)?value.favorites.slice(0,200):[]) {
      if(object(entry)&&bounded(entry.id,180)&&bounded(entry.title,240)&&/^[a-zA-Z0-9._:-]+$/.test(entry.id))favorites.set(entry.id,{id:entry.id,title:entry.title});
    }
    for(const entry of Array.isArray(value.searches)?value.searches.slice(0,40):[]) {
      if(!object(entry)||!bounded(entry.path,2200)||!bounded(entry.title,120))continue;
      const path=normalizeSearchPath(entry.path);
      if(path)searches.set(path,{path,title:entry.title});
    }
    const following=new Map<string,FollowedInitiative>();
    for(const entry of Array.isArray(value.following)?value.following.slice(0,followLimit):[]){
      const follow=parseFollow(entry);
      if(follow&&!following.has(followKey(follow)))following.set(followKey(follow),follow);
    }
    return {following:[...following.values()],favorites:[...favorites.values()],searches:[...searches.values()],topics:[...new Set((Array.isArray(value.topics)?value.topics:[]).filter((entry):entry is VoteTopic=>typeof entry==='string'&&isVoteTopic(entry)&&entry!=='pendiente'))]};
  }catch{return empty();}
}
export const backupMaxBytes = 250000;
export function exportLibrary(library:Library) {
  return JSON.stringify({format:'observatorio-preferencias',version:1,library},null,2);
}
export function importLibrary(raw:string):Library {
  const fail=()=>new Error('El archivo no es una copia válida de preferencias del Observatorio.');
  if(new TextEncoder().encode(raw).length>backupMaxBytes)throw new Error('La copia supera el límite de 250 kB.');
  let value:unknown;
  try {value=JSON.parse(raw);}catch{throw fail();}
  if(!object(value)||value.format!=='observatorio-preferencias'||value.version!==1||!object(value.library))throw fail();
  const {favorites,searches,topics,following}=value.library;
  if(!Array.isArray(favorites)||!Array.isArray(searches)||!Array.isArray(topics)||favorites.length>200||searches.length>40||topics.length>26||(following!==undefined&&(!Array.isArray(following)||following.length>followLimit)))throw fail();
  const parsed=parseLibrary(JSON.stringify(value.library));
  if(parsed.favorites.length!==favorites.length||parsed.searches.length!==searches.length||parsed.topics.length!==topics.length || (Array.isArray(following)&&parsed.following.length!==following.length))throw fail();
  return parsed;
}
export function toggleSavedTopic(library:Library,topic:VoteTopic):Library {
  if(!isVoteTopic(topic)||topic==='pendiente')return library;
  return {...library,topics:library.topics.includes(topic)?library.topics.filter(id=>id!==topic):[...library.topics,topic]};
}
export function voteKeys(vote:Pick<CongressVote,'id'|'identity'|'aliases'>):string[] {
  return [...new Set([vote.identity??vote.id,vote.id,...vote.aliases])];
}
export function isFavorite(library:Library,vote:Pick<CongressVote,'id'|'identity'|'aliases'>) {
  const keys=voteKeys(vote);
  return library.favorites.some(item=>keys.includes(item.id));
}
export function toggleSavedVote(library:Library,vote:Pick<CongressVote,'id'|'identity'|'aliases'>,title:string):Library {
  const keys=voteKeys(vote);
  const remaining=library.favorites.filter(item=>!keys.includes(item.id));
  if(remaining.length!==library.favorites.length)return {...library,favorites:remaining};
  if(remaining.length>=200)return library;
  return {...library,favorites:[{id:vote.identity??vote.id,title:title.slice(0,240)},...remaining]};
}
function initial() {
  try {return {library:parseLibrary(window.localStorage.getItem(libraryKey)),persistent:true};}
  catch{return {library:empty(),persistent:false};}
}
export function usePersonalLibrary() {
  const [state,setState]=useState(initial);
  const current=useRef(state);
  useEffect(()=>{
    function synchronize(event:StorageEvent) {
      if(event.key!==libraryKey&&event.key!==null)return;
      const next={library:parseLibrary(event.key===null?null:event.newValue),persistent:true};
      current.current=next;setState(next);
    }
    window.addEventListener('storage',synchronize);
    return ()=>window.removeEventListener('storage',synchronize);
  },[]);
  function update(transform:(library:Library)=>Library) {
    const next=transform(current.current.library);
    if(next===current.current.library)return;
    let persistent=true;
    try{window.localStorage.setItem(libraryKey,JSON.stringify(next));}catch{persistent=false;}
    current.current={library:next,persistent};
    setState(current.current);
  }
  return {...state,
    toggleFavorite:(vote:CongressVote,title:string)=>update(lib=>toggleSavedVote(lib,vote,title)),
    removeFavorite:(id:string)=>update(lib=>({...lib,favorites:lib.favorites.filter(item=>item.id!==id)})),
    saveSearch:(path:string,title:string)=>update(lib=>{
      const normalized=normalizeSearchPath(path);
      if(!normalized||(!lib.searches.some(item=>item.path===normalized)&&lib.searches.length>=40))return lib;
      return {...lib,searches:[{path:normalized,title:title.trim().slice(0,120)||'Búsqueda guardada'},...lib.searches.filter(item=>item.path!==normalized)]};
    }),
    removeSearch:(path:string)=>update(lib=>({...lib,searches:lib.searches.filter(item=>item.path!==path)})),
    toggleFollow:(target:FollowedInitiative,vote:CongressVote)=>update(lib=>toggleSavedFollow(lib,target,vote)),
    removeFollow:(key:string)=>update(lib=>({...lib,following:lib.following.filter(item=>followKey(item)!==key)})),
    toggleTopic:(topic:VoteTopic)=>update(lib=>toggleSavedTopic(lib,topic)),
    restore:(library:Library)=>update(()=>library),
    clear:()=>update(empty),
  };
}
export type PersonalLibrary=ReturnType<typeof usePersonalLibrary>;
