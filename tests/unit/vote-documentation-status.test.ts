import { expect, it } from 'vitest';
import { voteDocumentationStatus } from '../../src/components/VoteDocumentationStatus';
import type { CongressVote } from '../../src/data/congress-votes';
import type { CitizenVoteSummary } from '../../src/data/citizen-vote-summary';

const source='https://www.congreso.es/es/opendata/votaciones?targetDate=11%2F02%2F2020&targetLegislatura=XIV';
const summary: CitizenVoteSummary = { act:'Votación', proposal:'Propuesta', affected:'Sin dato', outcome:'Aprobado',
  consequence:'Sin dato', verification:{level:'documented',label:'Documentada',detail:'Alcance del expediente'} };
function fixture(assent:boolean): CongressVote {
  const tallies={for:0,against:null,abstentions:0};
  return {
    id:'act', title:'Acto', subject:'Acto', date:'2020-02-11', outcome:'approved', stage:'Pleno', legislature:'XIV',
    aliases:[], officialUrl:source, sourceUrls:[source], groups:[], changes:[], initiativeIds:[], topics:['pendiente'], tallies,
    explanation:{summary:'Votación',scope:'Bloque de enmiendas',sources:[source],detailPending:true,detailReason:'Falta el texto del bloque.'},
    record:{register:{url:source,sha256:'0'.repeat(64),title:'Acto',subject:null,heading:null,subsection:[],dossier:null,
      date:'2020-02-11',byAssent:assent?'yes':'no',retrievedOn:'2026-12-01',tallies,groups:[]}},
  };
}

it('no confunde texto general, consulta automática, recuento parcial ni complementos con una verificación completa', () => {
  const vote=fixture(false);
  const assessment=voteDocumentationStatus(vote,summary,[]);
  expect(assessment.fields).toContainEqual({label:'Texto exacto y explicación del acto',state:'pending',reason:'Falta el texto del bloque.'});
  expect(assessment.fields).toContainEqual({label:'Recuento total',state:'pending',reason:'No constan todos los totales por sentido.'});
  expect(assessment.fields.find(field=>field.label==='Comparación detallada')?.state).toBe('complementary-unavailable');
  expect(assessment.updated).toBeUndefined();
  expect(voteDocumentationStatus({...vote,documentaryUpdatedOn:'2026-12-04'},summary,[]).updated).toBe('2026-12-04');
});
it('no convierte el asentimiento en un recuento ausente y respeta el cero explícito', () => {
  const assent=voteDocumentationStatus(fixture(true),summary,[]);
  expect(assent.fields.find(field=>field.label==='Recuento numérico y desglose')?.state).toBe('not-applicable');
  const zero=voteDocumentationStatus({...fixture(false),tallies:{for:0,against:0,abstentions:0}},summary,[]);
  expect(zero.fields.find(field=>field.label==='Recuento total')?.state).toBe('verified');
});
