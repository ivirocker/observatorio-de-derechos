import type { CongressVote } from './congress-votes';

const imv = 'congreso-xiv-imv-convalidacion-2020';
const imvTax = 'congreso-14-20210128-s70-v9';
const measures2023 = 'congreso-14-20230124-s230-v1';
const housing2021 = 'congreso-14-20210128-s70-v7';
const housing2026 = 'congreso-15-20260127-s156-v1';
const palma2022 = 'congreso-14-20220125-s146-v3';
const euthStart = 'congreso-14-20200211-s6-v10';
const euthAmend = 'congreso-14-20210318-s85-v1';
const euthFinal = 'congreso-xiv-eutanasia-conjunto';
const pensionFirst = 'congreso-xv-89-1';
const pensionSecond = 'congreso-xv-91-12';
const subsidyFirst = 'congreso-xv-15-3';
const subsidySecond = 'congreso-xv-49-19';
const boe = (id: string, anchor = '') => 'https://www.boe.es/buscar/'+(anchor ? 'act' : 'doc')+'.php?id=BOE-A-' + id + anchor;
const euthDossier = 'https://www.congreso.es/es/proposiciones-de-ley?_iniciativas_id=122%2F000020&_iniciativas_legislatura=XIV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal';
const euthAct = 'https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-89.PDF#page=33';

interface ContextEntry {
  from: string;
  to: string;
  label: string;
  reason: string;
  evidence: readonly [string, ...string[]];
}

// A relationship is an editorial fact, not an inference from shared topic, dates or dossier alone.
// Only Congress votes in the public selection can become a link. The evidence supports the
// relationship, not any assertion about the current legal effect of the whole instrument.
export const documentedVoteContext: readonly ContextEntry[] = [
  {from:'congreso-15-20260916-s198-v44',to:'congreso-15-20260916-s198-v45',label:'Protección de autónomos beneficiarios de CUME',reason:'La reforma aborda por separado los trámites de CUME y el régimen de cotización de autónomos que reducen su actividad por cuidados.',evidence:["https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-15-A-64-9.CODI.%29&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal","https://www.boe.es/buscar/doc.php?id=BOE-A-2026-20528"]},
  {from:'congreso-15-20260916-s198-v45',to:'congreso-15-20260916-s198-v44',label:'Simplificación de los trámites de CUME',reason:'Esta enmienda se refiere a cotización; otra aprobada en la misma sesión ordenó simplificar los trámites de la prestación.',evidence:["https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-15-A-64-9.CODI.%29&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal","https://www.boe.es/buscar/doc.php?id=BOE-A-2026-20528"]},
  {from:'congreso-15-20260916-s198-v38',to:'congreso-15-20260916-s198-v41',label:'Plazo de adaptación de los sistemas de dependencia',reason:'La reforma combina interoperabilidad y un plazo para adaptar los sistemas de gestión; son dos votaciones distintas.',evidence:["https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-15-A-64-9.CODI.%29&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal","https://www.boe.es/buscar/doc.php?id=BOE-A-2026-20528"]},
  {from:'congreso-15-20260916-s198-v41',to:'congreso-15-20260916-s198-v38',label:'Interoperabilidad y tramitación telemática',reason:'El plazo para adaptar los sistemas complementa la enmienda sobre conexión de los sistemas de información.',evidence:["https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-15-A-64-9.CODI.%29&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal","https://www.boe.es/buscar/doc.php?id=BOE-A-2026-20528"]},
  {from:'congreso-14-20230214-s234-v2',to:'congreso-15-20260910-s196-v3',label:'Votación de otra propuesta de nacionalidad en 2026',reason:'El expediente de 2023 caducó. En otra legislatura el Congreso aprobó el dictamen de una nueva propuesta sobre la nacionalidad de personas saharauis; son expedientes diferentes.',evidence:["https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=122%2F000215&_iniciativas_legislatura=XIV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal","https://www.congreso.es/es/notas-de-prensa?_notasprensa_mvcPath=detalle&_notasprensa_notaId=52273&p_p_id=notasprensa&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"]},
  {from:'congreso-15-20260910-s196-v3',to:'congreso-14-20230214-s234-v2',label:'Votación de la propuesta anterior de 2023',reason:'En 2023 el Congreso inició la tramitación de otra propuesta de nacionalidad para personas saharauis, que caducó. El acto de 2026 corresponde a un expediente distinto.',evidence:["https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=122%2F000215&_iniciativas_legislatura=XIV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal","https://www.congreso.es/es/notas-de-prensa?_notasprensa_mvcPath=detalle&_notasprensa_notaId=52273&p_p_id=notasprensa&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"]},
  {from:pensionFirst,to:pensionSecond,label:'Votación del segundo decreto de pensiones',reason:'El primer decreto se derogó. El Congreso convalidó después otro decreto que recuperó la revalorización de 2025.',evidence:[boe('2025-1136'),boe('2025-1560'),boe('2025-2867')]},
  {from:pensionSecond,to:pensionFirst,label:'Votación del primer decreto de pensiones',reason:'Antes de convalidar este decreto, el Congreso había rechazado convalidar el primer decreto que recogía la subida de 2025.',evidence:[boe('2025-1136'),boe('2025-2867')]},
  {from:subsidyFirst,to:subsidySecond,label:'Votación de la reforma posterior del subsidio',reason:'El primer decreto se derogó. El Congreso convalidó después otro decreto sobre el subsidio, con su propio calendario.',evidence:[boe('2024-664'),boe('2024-10235'),boe('2024-12945')]},
  {from:subsidySecond,to:subsidyFirst,label:'Votación del primer decreto del subsidio',reason:'Esta reforma se convalidó después de que se derogase un primer decreto sobre el subsidio por desempleo.',evidence:[boe('2024-664'),boe('2024-12945')]},
  {from:euthStart,to:euthFinal,label:'Votación definitiva del conjunto de la ley',reason:'Esta votación abrió la tramitación. El Congreso votó el conjunto de la ley en una sesión posterior.',evidence:[euthDossier,euthAct]},
  {from:euthAmend,to:euthFinal,label:'Votación del conjunto de la ley',reason:'La decisión sobre estas enmiendas fue distinta de la votación del conjunto de la ley, celebrada en la misma sesión.',evidence:[euthAct]},
  {from:euthFinal,to:euthStart,label:'Votación que abrió la tramitación',reason:'En una votación anterior, el Congreso acordó empezar a tramitar la propuesta; todavía no la había aprobado como ley.',evidence:[euthDossier,euthAct]},
  {from:euthFinal,to:euthAmend,label:'Votación del bloque de enmiendas',reason:'En la misma sesión, el Congreso votó por separado un bloque de enmiendas antes de votar el conjunto.',evidence:[euthAct]},
  {from:imv,to:imvTax,label:'Votación sobre la exención del IRPF',reason:'Otra votación mantuvo una exención de IRPF para el ingreso mínimo vital y ciertas ayudas, con un límite conjunto.',evidence:[boe('2020-17267'),boe('2021-1616')]},
  {from:imv,to:measures2023,label:'Votación del aumento extraordinario del IMV en 2023',reason:'Un decreto posterior fijó un aumento extraordinario del ingreso mínimo vital para 2023, no una cuantía para años posteriores.',evidence:[boe('2020-5493'),boe('2022-22685','#a79')]},
  {from:imvTax,to:imv,label:'Votación sobre el decreto que creó el ingreso mínimo vital',reason:'Esta decisión se refiere al IRPF. La prestación se había creado mediante otro decreto.',evidence:[boe('2020-5493'),boe('2020-17267')]},
  {from:measures2023,to:imv,label:'Votación sobre la creación del ingreso mínimo vital',reason:'El aumento de 2023 era extraordinario. La prestación ya existía desde el decreto de 2020.',evidence:[boe('2020-5493'),boe('2022-22685','#a79')]},
  {from:housing2021,to:measures2023,label:'Votación de la prórroga de desahucios de 2023',reason:'Un decreto posterior prorrogó la posibilidad de suspender determinados desahucios. La suspensión no era automática.',evidence:[boe('2020-16824'),boe('2022-22685','#a68')]},
  {from:measures2023,to:housing2026,label:'Votación de la prórroga de desahucios derogada en 2026',reason:'Otra prórroga de la suspensión se incluyó en un decreto que el Congreso derogó en enero de 2026.',evidence:[boe('2022-22685','#a68'),boe('2025-26458','#a1'),boe('2026-2024')]},
  {from:housing2026,to:housing2021,label:'Votación anterior sobre la suspensión de desahucios',reason:'La prórroga derogada afectaba a un mecanismo de suspensión de determinados desahucios que ya existía en el decreto votado en 2021.',evidence:[boe('2020-16824'),boe('2025-26458','#a1'),boe('2026-2024')]},
  {from:palma2022,to:measures2023,label:'Votación del decreto que revisó las ayudas de vivienda de La Palma',reason:'Otra votación mantuvo un decreto que cambió las condiciones de las ayudas por daños de vivienda y permitió revisar solicitudes.',evidence:[boe('2021-20877','#a1'),boe('2022-22685','#a87')]},
  {from:measures2023,to:palma2022,label:'Votación anterior sobre las ayudas de vivienda de La Palma',reason:'La revisión de condiciones y solicitudes afectaba a un programa de ayudas de vivienda ya ampliado en el decreto votado en 2022.',evidence:[boe('2021-20877','#a1'),boe('2022-22685','#a87')]},
];

export interface RelatedVote {
  id: string;
  date: string;
  label: string;
  reason: string;
  evidence: ContextEntry['evidence'];
}
const identities = (vote: CongressVote) => [vote.id, vote.identity, ...vote.aliases];
export function relatedCitizenVotes(vote: CongressVote, votes: readonly CongressVote[]): RelatedVote[] {
  const keys = new Set(identities(vote));
  const shown = new Set<string>();
  return documentedVoteContext.filter(entry=>keys.has(entry.from)).flatMap(entry=>{
    const target = votes.find(candidate=>identities(candidate).includes(entry.to));
    if (!target || target.id === vote.id || shown.has(target.id)) return [];
    shown.add(target.id);
    return [{id:target.id,date:target.date,label:entry.label,reason:entry.reason,evidence:entry.evidence}];
  });
}
