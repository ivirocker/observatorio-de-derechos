import { describe,expect,it } from 'vitest';
import { parseLibrary,normalizeSearchPath,savedSearchPath,toggleSavedVote,isFavorite } from '../../src/data/personal-library';
describe('biblioteca privada',()=>{
  it('valida almacenamiento, limita rutas y descarta entradas externas',()=>{
    const path=savedSearchPath({year:'2025',topic:'laboral',page:'9',volver:'https://example.com'});
    expect(path).toBe('#/parlamento?year=2025&topic=laboral');
    expect(normalizeSearchPath('https://example.com')).toBeUndefined();
    expect(normalizeSearchPath('#/parlamento?page=3')).toBeUndefined();
    expect(parseLibrary('{')).toEqual({favorites:[],searches:[]});
    expect(parseLibrary(JSON.stringify({favorites:[{id:'a',title:'A'},{id:'a',title:'A'}],searches:[{path,title:'Empleo'},{path:'https://example.com',title:'Externa'}]}))).toEqual({favorites:[{id:'a',title:'A'}],searches:[{path,title:'Empleo'}]});
  });
  it('reconoce alias oficiales y no duplica el mismo acto',()=>{
    const vote={id:'old',identity:'official',aliases:['old','official']};
    const initial={favorites:[{id:'old',title:'Anterior'}],searches:[]};
    expect(isFavorite(initial,vote)).toBe(true);
    expect(toggleSavedVote(initial,vote,'Actual').favorites).toEqual([]);
    const saved=toggleSavedVote({favorites:[],searches:[]},vote,'Actual');
    expect(saved.favorites).toEqual([{id:'official',title:'Actual'}]);
    expect(isFavorite(saved,{id:'new',identity:'official',aliases:['new']})).toBe(true);
  });
});
