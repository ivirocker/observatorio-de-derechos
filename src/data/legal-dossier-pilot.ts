import type { CongressVote } from './congress-votes';
import { readableSourceUrls } from './readable-sources';
import type { LegalStatusItem } from './vote-legal-status';

const reviewedOn = '2026-12-07';
const boe = (id: string) => 'https://www.boe.es/buscar/doc.php?id=' + id;
const congressDossier = (legislature: string, dossier: string) =>
  'https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=' + encodeURIComponent(dossier)
  + '&_iniciativas_legislatura=' + legislature + '&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal';
const dissolutionXV = 'https://www.boe.es/eli/es/rd/2026/10/05/806';
type PilotEntry = {
  legislature: 'XIV' | 'XV'; dossier: string; acts: readonly string[];
  status: LegalStatusItem['status']; title: string; detail: string; effectSummary: string;
  dates: LegalStatusItem['dates']; sources: string[]; uncertainties?: string[];
  displayLabel?: string; scope?: string;
};
const lapsedXV = (dossier: string, act: string, title: string, page: number, decision: string): PilotEntry => ({
  legislature: 'XV', dossier, acts: [act], title, status: 'lapsed',
  effectSummary: 'Este expediente caducó al disolverse las Cortes el 6 de octubre de 2026; no se convirtió en ley.',
  detail: decision + ' La relación oficial de iniciativas caducadas incluye este expediente (BOCG, serie D, núm. 610, pág. ' + page + ', publicado el 4 de noviembre de 2026).',
  dates: [{label:'Caducidad por disolución',date:'2026-10-06'},{label:'Publicación de la relación de caducidades',date:'2026-11-04'}],
  sources: [congressDossier('XV',dossier),dissolutionXV],
  uncertainties: ['La ficha del expediente puede mostrar el trámite previo. La caducidad consta en el BOCG citado y solo se refiere a este expediente de la XV Legislatura.'],
});
const notConsidered = (dossier: string, act: string, title: string, date: string, result: string, official: string): PilotEntry => ({
  legislature:'XIV', dossier, acts:[act], title, status:'rejected',
  effectSummary:'El Congreso rechazó iniciar la tramitación de esta propuesta. Este voto no cambió la ley.',
  detail:result,
  dates:[{label:'Rechazo de la toma en consideración',date}],
  sources:[congressDossier('XIV',dossier),official],
});

const pilot: readonly PilotEntry[] = [
  lapsedXV('121/000106','congreso-15-20260930-s202-v10','Proyecto de medidas en materia de violencia vicaria',50,
    'El rechazo de la enmienda de devolución de septiembre dejó continuar el proyecto; no fue una aprobación definitiva.'),
  lapsedXV('122/000300','congreso-15-20260929-s201-v2','Propuesta de reducción de la tasa máxima de alcohol en la conducción',79,
    'La toma en consideración de septiembre abrió la tramitación, pero no hizo exigible el límite propuesto.'),
  lapsedXV('122/000287','congreso-15-20260929-s201-v1','Propuesta sobre la formación de acceso a la carrera judicial',77,
    'La toma en consideración de septiembre abrió la tramitación, pero no modificó el artículo 307 de la Ley Orgánica del Poder Judicial.'),
  {
    legislature:'XIV', dossier:'121/000134', status:'lapsed', title:'Proyecto de Autoridad de Defensa del Cliente Financiero',
    acts:['congreso-14-20230518-s262-v1','congreso-14-20230518-s262-v2','congreso-14-20230518-s262-v4','congreso-14-20230518-s262-v7'],
    effectSummary:'El proyecto caducó el 30 de mayo de 2023. Las votaciones de enmiendas no lo convirtieron en ley.',
    detail:'El expediente caducó al disolverse las Cortes. El boletín de 16 de junio registra la caducidad; esa fecha no es la fecha efectiva.',
    dates:[{label:'Caducidad por disolución',date:'2023-05-30'}],
    sources:[congressDossier('XIV','121/000134'),'https://www.congreso.es/public_oficiales/L14/CONG/BOCG/D/BOCG-14-D-637.PDF#page=42',boe('BOE-A-2023-12663')],
    uncertainties:['No se atribuye a este expediente el efecto de otras iniciativas posteriores sobre la misma materia.'],
  },
  notConsidered('122/000110','congreso-14-20230207-s231-v2','Propuesta de modificación de la Ley de Parques Nacionales','2023-02-07',
    'La proposición no fue tomada en consideración; esta votación no modificó la Ley de Parques Nacionales.',
    'https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-240.PDF#page=4'),
  notConsidered('122/000266','congreso-14-20230214-s234-v1','Propuesta de reforma de la Ley Orgánica del Régimen Electoral General','2023-02-14',
    'La proposición no fue tomada en consideración; esta votación no cambió las causas de inelegibilidad.',
    'https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-243.PDF#page=4'),
  {
    legislature:'XIV', dossier:'130/000093', status:'scope-documented', displayLabel:'Régimen general documentado', title:'Real Decreto-ley 1/2023: incentivos a la contratación',
    acts:['congreso-14-20230124-s230-v3'], scope:'Régimen general de los incentivos, no cada bonificación',
    effectSummary:'El régimen general de incentivos a la contratación entró en vigor el 1 de septiembre de 2023, con excepciones.',
    detail:'La votación convalidó el decreto. La disposición final decimotercera fijó la entrada en vigor general, con fechas distintas para disposiciones concretas.',
    dates:[{label:'Publicación en el BOE',date:'2023-01-11'},{label:'Convalidación',date:'2023-01-24'},{label:'Entrada en vigor general',date:'2023-09-01',verifiedInBoe:true}],
    sources:[boe('BOE-A-2023-625'),boe('BOE-A-2023-2156'),'https://www.boe.es/buscar/act.php?id=BOE-A-2023-625'],
    uncertainties:['Para una bonificación concreta hay que comprobar el precepto actualizado, el tipo de contrato, el colectivo y sus requisitos. No se certifica todo el decreto.'],
  },
  {
    legislature:'XIV', dossier:'130/000036', status:'scope-documented', displayLabel:'Plazo de solicitud cerrado', title:'Real Decreto-ley 35/2020: alquiler de locales',
    acts:['congreso-14-20210128-s70-v5'], scope:'Solo la solicitud de la rebaja o moratoria extraordinaria del alquiler de locales · arts. 1 a 4',
    effectSummary:'La rebaja o moratoria extraordinaria del alquiler de locales debía solicitarse antes del 31 de enero de 2021.',
    detail:'El decreto entró en vigor el 24 de diciembre de 2020; el plazo de los artículos 1 y 2 era temporal. La convalidación no reabrió ese plazo.',
    dates:[{label:'Entrada en vigor del decreto',date:'2020-12-24',verifiedInBoe:true},{label:'Convalidación',date:'2021-01-28'}],
    sources:[boe('BOE-A-2020-16823'),'https://www.boe.es/buscar/act.php?id=BOE-A-2020-16823#a1',boe('BOE-A-2021-1612')],
    uncertainties:['No se declara derogado el decreto completo; tampoco se verifica aquí la situación de cada medida fiscal o laboral.'],
  },
  {
    legislature:'XIV', dossier:'122/000143', status:'scope-documented', displayLabel:'Ley posterior publicada', title:'Ley Orgánica 4/2022: artículo 172 quater del Código Penal',
    acts:['congreso-14-20220203-s149-v1','congreso-14-20220203-s149-v2'], scope:'Efecto posterior del expediente, distinto del rechazo de las enmiendas',
    effectSummary:'Esta votación rechazó cambios propuestos. Después, la LO 4/2022 tipificó determinadas conductas de acoso sin fijar un perímetro.',
    detail:'Las dos votaciones de enmiendas son actos distintos. Ninguna aprobó la ley: el texto de conjunto se votó por separado ese día. La ley posterior incorporó el artículo 172 quater.',
    dates:[{label:'Votaciones de enmiendas',date:'2022-02-03'},{label:'Publicación en el BOE',date:'2022-04-13'},{label:'Entrada en vigor',date:'2022-04-14',verifiedInBoe:true}],
    sources:['https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-156.PDF#page=89','https://www.congreso.es/public_oficiales/L14/CONG/BOCG/B/BOCG-14-B-167-7.PDF#page=1',boe('BOE-A-2022-6044'),'https://www.boe.es/buscar/act.php?id=BOE-A-1995-25444#a172quater'],
    uncertainties:['No se amplía la verificación a todas las enmiendas que seguían vivas en el momento de la votación.'],
  },
  {
    legislature:'XIV', dossier:'130/000092', status:'expired', displayLabel:'Periodo extraordinario de 2023 finalizado', title:'Real Decreto-ley 20/2022: actualización extraordinaria del IMV',
    acts:['congreso-14-20230124-s230-v1'], scope:'Solo el incremento extraordinario del IMV para 2023 · art. 79',
    effectSummary:'El art. 79 fijó el incremento extraordinario del IMV para 2023. No fija las cuantías de los años posteriores.',
    detail:'Con efectos desde el 1 de enero de 2023 y para ese año, el incremento total se fijó en el 15 % respecto a la cuantía a 1 de enero de 2022. El fin del periodo no suprime la prestación.',
    dates:[{label:'Inicio de efectos de la medida',date:'2023-01-01',verifiedInBoe:true},{label:'Convalidación',date:'2023-01-24'},{label:'Último día del periodo de aplicación',date:'2023-12-31',verifiedInBoe:true}],
    sources:['https://www.boe.es/eli/es/rdl/2022/12/27/20#a79',boe('BOE-A-2023-2157')],
    uncertainties:['La revisión se limita al artículo 79, no a los demás artículos del decreto, ni acredita las cuantías actuales.'],
  },
];

/** Exact act AND legislature/dossier: numbers may recur across legislatures. */
export function reviewedDossierPilotStatus(vote: CongressVote): LegalStatusItem | undefined {
  const identity = vote.identity ?? vote.id;
  const entry = pilot.find(item=>item.legislature===vote.legislature && item.dossier===vote.dossier && item.acts.includes(identity));
  if (!entry) return undefined;
  const sources = readableSourceUrls(entry.sources);
  if (!sources.length) return undefined;
  return { status:entry.status, title:entry.title, scope:(entry.scope ? entry.scope+' · ' : '')+'Expediente '+entry.dossier+' · '+entry.legislature,
    reviewedOn, dates:entry.dates, sources, note:entry.detail, uncertainties:entry.uncertainties, displayLabel:entry.displayLabel, effectSummary:entry.effectSummary };
}
