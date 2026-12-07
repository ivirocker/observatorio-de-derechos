import { describe,expect,it } from 'vitest';
import { parseLibrary,normalizeSearchPath,savedSearchPath,toggleSavedVote,isFavorite,exportLibrary,importLibrary,toggleSavedTopic,toggleSavedFollow } from '../../src/data/personal-library';
describe('biblioteca privada',()=>{
  it('valida almacenamiento, limita rutas y descarta entradas externas',()=>{
    const path=savedSearchPath({year:'2025',topic:'laboral',page:'9',volver:'https://example.com'});
    expect(path).toBe('#/parlamento?year=2025&topic=laboral');
    expect(normalizeSearchPath('https://example.com')).toBeUndefined();
    expect(normalizeSearchPath('#/parlamento?page=3')).toBeUndefined();
    expect(parseLibrary('{')).toEqual({favorites:[],searches:[],topics:[],following:[]});
    expect(parseLibrary(JSON.stringify({favorites:[{id:'a',title:'A'},{id:'a',title:'A'}],searches:[{path,title:'Empleo'},{path:'https://example.com',title:'Externa'}]}))).toEqual({favorites:[{id:'a',title:'A'}],searches:[{path,title:'Empleo'}],topics:[],following:[]});
  });
  it('reconoce alias oficiales y no duplica el mismo acto',()=>{
    const vote={id:'old',identity:'official',aliases:['old','official']};
    const initial={favorites:[{id:'old',title:'Anterior'}],searches:[],topics:[],following:[]};
    expect(isFavorite(initial,vote)).toBe(true);
    expect(toggleSavedVote(initial,vote,'Actual').favorites).toEqual([]);
    const saved=toggleSavedVote({favorites:[],searches:[],topics:[],following:[]},vote,'Actual');
    expect(saved.favorites).toEqual([{id:'official',title:'Actual'}]);
    expect(isFavorite(saved,{id:'new',identity:'official',aliases:['new']})).toBe(true);
  });
});

it('migra preferencias existentes y conserva temas válidos sin duplicados',()=>{
  const existing=parseLibrary(JSON.stringify({favorites:[],searches:[],topics:['laboral','laboral','inventado','pendiente']}));
  expect(existing.topics).toEqual(['laboral']);
  expect(toggleSavedTopic(existing,'laboral').topics).toEqual([]);
  expect(toggleSavedTopic(existing,'pensiones').topics).toEqual(['laboral','pensiones']);
});
it('exporta e importa una copia versionada y rechaza rutas externas o datos corruptos',()=>{
  const library=parseLibrary(JSON.stringify({favorites:[{id:'a',title:'A'}],searches:[{path:'#/parlamento?year=2025',title:'2025'}],topics:['laboral'],following:[]}));
  expect(importLibrary(exportLibrary(library))).toEqual(library);
  expect(()=>importLibrary('{"version":2}')).toThrow('copia válida');
  expect(()=>importLibrary(JSON.stringify({format:'observatorio-preferencias',version:1,library:{...library,searches:[{path:'https://example.com',title:'Externa'}]}}))).toThrow('copia válida');
  expect(()=>importLibrary('x'.repeat(250001))).toThrow('250 kB');
});

it('rechaza valores de filtros inválidos y conserva grupos legítimos sin coincidencias',()=>{
  for(const path of ['#/parlamento?year=2019','#/parlamento?topic=inventado','#/parlamento?legal=no-existe','#/parlamento?outcome=__proto__','#/parlamento?explained=no','#/parlamento?year=2025&year=2026','#/parlamento?group=https%3A%2F%2Fexample.com'])expect(normalizeSearchPath(path)).toBeUndefined();
  expect(normalizeSearchPath('#/parlamento?group=grupo%3Avasco+eaj+pnv&year=2025')).toBe('#/parlamento?year=2025&group=grupo%3Avasco+eaj+pnv');
});

it('conserva seguimientos locales, restaura copias antiguas y valida sus identidades',()=>{
  const past={favorites:[],searches:[],topics:[]};
  const backup=(library:unknown)=>JSON.stringify({format:'observatorio-preferencias',version:1,library});
  const initial=importLibrary(backup(past));
  expect(initial.following).toEqual([]);
  const target={kind:'dossier',legislature:'XV',dossier:'121/000058',date:'2025-09-10',voteId:'congreso-xv-130-10',title:'Jornada'} as const;
  const saved=toggleSavedFollow(initial,target);
  expect(importLibrary(exportLibrary(saved)).following).toEqual([target]);
  expect(toggleSavedFollow(saved,{...target,voteId:'otra-votacion'}).following).toEqual([]);
  expect(toggleSavedFollow(saved,{...target,legislature:'XIV'}).following).toHaveLength(2);
  expect(()=>importLibrary(backup({...past,following:[{...target,dossier:'https://example.com'}]}))).toThrow('copia válida');
  expect(()=>importLibrary(backup({...past,following:[{...target,date:'2025-02-31'}]}))).toThrow('copia válida');
});
