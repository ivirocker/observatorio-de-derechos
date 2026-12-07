import { readFileSync } from 'node:fs';
import { expect,it } from 'vitest';
import { congressSourceKey,parseCongressYear } from '../../shared/data/congress-register.ts';
import { checkedCongressExcerpt,congressReviewTask } from '../../automation/ai/congress-review.ts';

it('solo admite material oficial identificado y una cita literal sin interpretación',()=>{
  const rows=parseCongressYear(JSON.parse(readFileSync('public/data/congress/2023.json','utf8')),'2023');
  const resolved=rows.find(item=>congressSourceKey(item.url)?.id==='congreso-14-20230518-s262-v2')!;
  expect(congressReviewTask(resolved)).toBeNull();
  const raw2022=parseCongressYear(JSON.parse(readFileSync('public/data/congress/2022.json','utf8')),'2022');
  const pending=raw2022.find(item=>congressSourceKey(item.url)?.id==='congreso-14-20220203-s149-v2')!;
  // Synthetic excerpt for the isolated literal-copy guard, not new production evidence.
  const row={...pending,publicationExcerpt:{url:'https://www.congreso.es/public_oficiales/L14/CONG/BOCG/B/BOCG-14-B-167-4.PDF#page=16',
    dossier:'122/000143',amendment:8,sha256:'a'.repeat(64),text:'Fragmento ficticio para probar que solo se acepta texto literal del material entregado a la comprobación.',truncated:false}};
  const task=congressReviewTask(row)!;
  expect(task.kind).toBe('parliamentary');
  const quote=row.publicationExcerpt!.text.slice(0,100);
  const draft={facts:[{id:'hecho',excerptId:'publication',quote}],summary:null,comparisons:[],classification:'pending',ambiguities:[],explanation:null};
  expect(checkedCongressExcerpt(row,draft,'2026-12-06')).toEqual({source:'publication',quote,on:'2026-12-06'});
  expect(()=>checkedCongressExcerpt(row,{...draft,facts:[{...draft.facts[0],quote:'Una cita inventada que no aparece en ninguna fuente oficial.'}]},'2026-12-06')).toThrow();
  expect(()=>checkedCongressExcerpt(row,{...draft,summary:{text:'El texto modifica derechos',factIds:['hecho']}},'2026-12-06')).toThrow();
  expect(congressReviewTask({...row,publicationExcerpt:undefined})).toBeNull();
  expect(congressReviewTask({...row,aiExcerpt:{source:'publication',quote,on:'2026-12-06'}})).toBeNull();
});
