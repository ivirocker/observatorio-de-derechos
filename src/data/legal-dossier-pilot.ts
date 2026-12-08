import type { CongressVote } from './congress-votes';
import { readableSourceUrls } from './readable-sources';
import type { LegalStatusItem } from './vote-legal-status';

const reviewedOn = '2026-12-07';
const boe = (id: string) => 'https://www.boe.es/buscar/doc.php?id=' + id;
const congressDossier = (legislature: string, dossier: string) =>
  'https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=' + encodeURIComponent(dossier)
  + '&_iniciativas_legislatura=' + legislature + '&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal';
const dissolutionXV = 'https://www.boe.es/eli/es/rd/2026/10/05/806';
const caducidadXV = (page: number) => 'https://www.congreso.es/public_oficiales/L15/CONG/BOCG/D/BOCG-15-D-610.PDF#page=' + page;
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
  dates: [{label:'Caducidad por disolución',date:'2026-10-06',source:dissolutionXV},{label:'Publicación de la relación de caducidades',date:'2026-11-04',source:caducidadXV(page)}],
  sources: [congressDossier('XV',dossier),dissolutionXV],
  uncertainties: ['La ficha del expediente puede mostrar el trámite previo. La caducidad consta en el BOCG citado y solo se refiere a este expediente de la XV Legislatura.'],
});
const notConsidered = (dossier: string, act: string, title: string, date: string, result: string, official: string): PilotEntry => ({
  legislature:'XIV', dossier, acts:[act], title, status:'rejected',
  effectSummary:'El Congreso rechazó iniciar la tramitación de esta propuesta. Este voto no cambió la ley.',
  detail:result,
  dates:[{label:'Rechazo de la toma en consideración',date,source:official}],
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
    dates:[{label:'Caducidad por disolución',date:'2023-05-30',source:'https://www.congreso.es/public_oficiales/L14/CONG/BOCG/D/BOCG-14-D-637.PDF#page=42'}],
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
    dates:[{label:'Publicación en el BOE',date:'2023-01-11',source:boe('BOE-A-2023-625')},{label:'Convalidación',date:'2023-01-24',source:boe('BOE-A-2023-2156')},{label:'Entrada en vigor general',date:'2023-09-01',verifiedInBoe:true,source:boe('BOE-A-2023-625')}],
    sources:[boe('BOE-A-2023-625'),boe('BOE-A-2023-2156'),'https://www.boe.es/buscar/act.php?id=BOE-A-2023-625'],
    uncertainties:['Para una bonificación concreta hay que comprobar el precepto actualizado, el tipo de contrato, el colectivo y sus requisitos. No se certifica todo el decreto.'],
  },
  {
    legislature:'XIV', dossier:'130/000036', status:'scope-documented', displayLabel:'Plazo de solicitud cerrado', title:'Real Decreto-ley 35/2020: alquiler de locales',
    acts:['congreso-14-20210128-s70-v5'], scope:'Solo la solicitud de la rebaja o moratoria extraordinaria del alquiler de locales · arts. 1 a 4',
    effectSummary:'La rebaja o moratoria extraordinaria del alquiler de locales debía solicitarse antes del 31 de enero de 2021.',
    detail:'El decreto entró en vigor el 24 de diciembre de 2020; el plazo de los artículos 1 y 2 era temporal. La convalidación no reabrió ese plazo.',
    dates:[{label:'Entrada en vigor del decreto',date:'2020-12-24',verifiedInBoe:true,source:boe('BOE-A-2020-16823')},{label:'Convalidación',date:'2021-01-28',source:boe('BOE-A-2021-1612')}],
    sources:[boe('BOE-A-2020-16823'),'https://www.boe.es/buscar/act.php?id=BOE-A-2020-16823#a1',boe('BOE-A-2021-1612')],
    uncertainties:['No se declara derogado el decreto completo; tampoco se verifica aquí la situación de cada medida fiscal o laboral.'],
  },
  {
    legislature:'XIV', dossier:'122/000143', status:'scope-documented', displayLabel:'Ley posterior publicada', title:'Ley Orgánica 4/2022: artículo 172 quater del Código Penal',
    acts:['congreso-14-20220203-s149-v1','congreso-14-20220203-s149-v2'], scope:'Efecto posterior del expediente, distinto del rechazo de las enmiendas',
    effectSummary:'Esta votación rechazó cambios propuestos. Después, la LO 4/2022 tipificó determinadas conductas de acoso sin fijar un perímetro.',
    detail:'Las dos votaciones de enmiendas son actos distintos. Ninguna aprobó la ley: el texto de conjunto se votó por separado ese día. La ley posterior incorporó el artículo 172 quater.',
    dates:[{label:'Votaciones de enmiendas',date:'2022-02-03',source:'https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-156.PDF#page=89'},{label:'Publicación en el BOE',date:'2022-04-13',source:boe('BOE-A-2022-6044')},{label:'Entrada en vigor',date:'2022-04-14',verifiedInBoe:true,source:boe('BOE-A-2022-6044')}],
    sources:['https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-156.PDF#page=89','https://www.congreso.es/public_oficiales/L14/CONG/BOCG/B/BOCG-14-B-167-7.PDF#page=1',boe('BOE-A-2022-6044'),'https://www.boe.es/buscar/act.php?id=BOE-A-1995-25444#a172quater'],
    uncertainties:['No se amplía la verificación a todas las enmiendas que seguían vivas en el momento de la votación.'],
  },
  {
    legislature:'XIV', dossier:'130/000092', status:'expired', displayLabel:'Periodo extraordinario de 2023 finalizado', title:'Real Decreto-ley 20/2022: actualización extraordinaria del IMV',
    acts:['congreso-14-20230124-s230-v1'], scope:'Solo el incremento extraordinario del IMV para 2023 · art. 79',
    effectSummary:'El art. 79 fijó el incremento extraordinario del IMV para 2023. No fija las cuantías de los años posteriores.',
    detail:'Con efectos desde el 1 de enero de 2023 y para ese año, el incremento total se fijó en el 15 % respecto a la cuantía a 1 de enero de 2022. El fin del periodo no suprime la prestación.',
    dates:[{label:'Inicio de efectos de la medida',date:'2023-01-01',verifiedInBoe:true,source:'https://www.boe.es/eli/es/rdl/2022/12/27/20#a79'},{label:'Convalidación',date:'2023-01-24',source:boe('BOE-A-2023-2157')},{label:'Último día del periodo de aplicación',date:'2023-12-31',verifiedInBoe:true,source:'https://www.boe.es/eli/es/rdl/2022/12/27/20#a79'}],
    sources:['https://www.boe.es/eli/es/rdl/2022/12/27/20#a79',boe('BOE-A-2023-2157')],
    uncertainties:['La revisión se limita al artículo 79, no a los demás artículos del decreto, ni acredita las cuantías actuales.'],
  },
];

const followup: readonly PilotEntry[] = [
  {
    legislature:"XV", dossier:"130/000001", acts:["congreso-15-20240110-s15-v1"], status:"scope-documented", title:"Mecenazgo: deducción por donativos",
    scope:"RDL 6/2023 · libro cuarto, art. 129",
    effectSummary:"La reforma de las deducciones por donativos empezó a aplicarse el 1 de enero de 2024, antes de la convalidación.",
    detail:"El artículo 129 cambió la deducción del IRPF por donativos que dan derecho a ella: 80 % hasta 250 euros y 40 % sobre el exceso, que puede ser 45 % si se cumplen los requisitos de recurrencia. La disposición final novena.3 fija la fecha de este libro, distinta de la entrada en vigor general del decreto.",
    dates:[{label:"Entrada en vigor del libro cuarto",date:"2024-01-01",verifiedInBoe:true,source:boe('BOE-A-2023-25758')},{label:"Convalidación",date:"2024-01-10",source:boe('BOE-A-2024-665')}],
    sources:[boe("BOE-A-2023-25758"),boe("BOE-A-2024-665")],
    uncertainties:["No acredita la vigencia actual ni la aplicación de los demás libros."],
  },
  {
    legislature:"XIV", dossier:"130/000070", acts:["congreso-14-20220201-s147-v3"], status:"expired", title:"Mascarillas: obligación extraordinaria por COVID-19",
    scope:"RDL 30/2021 · obligación extraordinaria", displayLabel:"Obligación extraordinaria finalizada",
    effectSummary:"La obligación extraordinaria de usar mascarilla por COVID-19 se fue reduciendo y dejó de aplicarse el 5 de julio de 2023.",
    detail:"El decreto amplió el uso obligatorio desde el 24 de diciembre de 2021. Otras disposiciones modificaron después su alcance. El acuerdo publicado por la Orden SND/726/2023 puso fin a las obligaciones que aún quedaban por ese régimen.",
    dates:[{label:"Entrada en vigor del decreto",date:"2021-12-24",verifiedInBoe:true,source:boe('BOE-A-2021-21307')},{label:"Convalidación",date:"2022-02-01",source:boe('BOE-A-2022-2062')},{label:"Cese de las obligaciones extraordinarias restantes",date:"2023-07-05",source:boe('BOE-A-2023-15552')}],
    sources:[boe("BOE-A-2021-21307"),boe("BOE-A-2022-2062"),boe("BOE-A-2023-15552")],
    uncertainties:["No describe obligaciones bajo otros regímenes ni todas las medidas del decreto."],
  },
  {
    legislature:"XIV", dossier:"130/000068", acts:["congreso-14-20220125-s146-v3"], status:"scope-documented", title:"La Palma: ayudas por daños en la vivienda habitual",
    scope:"RDL 28/2021 · art. 1.uno y transitoria única",
    effectSummary:"El decreto elevó a 60.480 euros el máximo de ayuda por destrucción total de la vivienda habitual, también para ayudas anteriores en los supuestos previstos.",
    detail:"La cuantía era un máximo, no un pago automático. Los nuevos límites se aplicaban a las solicitudes en tramitación y a las ayudas ya concedidas antes de que el decreto entrara en vigor el 18 de diciembre de 2021.",
    dates:[{label:"Entrada en vigor",date:"2021-12-18",verifiedInBoe:true,source:boe('BOE-A-2021-20877')},{label:"Convalidación",date:"2022-01-25",source:boe('BOE-A-2022-1419')}],
    sources:[boe("BOE-A-2021-20877"),boe("BOE-A-2022-1419")],
    uncertainties:["No acredita convocatorias abiertas hoy ni otras líneas de ayudas."],
  },
  {
    legislature:"XIV", dossier:"130/000069", acts:["congreso-14-20220125-s146-v5"], status:"scope-documented", title:"Puntos de recarga en determinados aparcamientos",
    scope:"RDL 29/2021 · art. 4",
    effectSummary:"El decreto fijó dotaciones mínimas de recarga para determinados aparcamientos de más de 20 plazas, exigibles antes del 1 de enero de 2023.",
    detail:"El artículo 4 contempló aparcamientos de edificios de uso distinto al residencial privado y aparcamientos no adscritos a edificios, con condiciones particulares y excepciones de protección del patrimonio.",
    dates:[{label:"Entrada en vigor del decreto",date:"2021-12-23",verifiedInBoe:true,source:boe('BOE-A-2021-21096')},{label:"Convalidación",date:"2022-01-25",source:boe('BOE-A-2022-1420')},{label:"Fecha antes de la cual debían instalarse",date:"2023-01-01",source:boe('BOE-A-2021-21096')}],
    sources:[boe("BOE-A-2021-21096"),boe("BOE-A-2022-1420")],
    uncertainties:["La fecha es la fijada para instalar la dotación, no la fecha en que dejó de exigirse. No acredita la regulación actual de cada aparcamiento."],
  },
  {
    legislature:"XIV", dossier:"130/000071", acts:["congreso-14-20220125-s146-v1"], status:"expired", title:"Plazo extraordinario para renunciar a módulos y regímenes de IVA",
    scope:"RDL 31/2021 · disposición adicional segunda", displayLabel:"Plazo extraordinario finalizado",
    effectSummary:"El plazo extraordinario para renunciar a determinados regímenes tributarios para 2022, o revocar la renuncia, cerró el 31 de enero de 2022.",
    detail:"Se refería a la estimación objetiva del IRPF y a los regímenes de IVA simplificado y de agricultura, ganadería y pesca. Las opciones presentadas antes en diciembre de 2021 también se consideraban en plazo, y podían modificarse.",
    dates:[{label:"Inicio del plazo extraordinario",date:"2021-12-30",source:boe('BOE-A-2021-21654')},{label:"Convalidación",date:"2022-01-25",source:boe('BOE-A-2022-1421')},{label:"Último día del plazo extraordinario",date:"2022-01-31",source:boe('BOE-A-2021-21654')}],
    sources:[boe("BOE-A-2021-21654"),boe("BOE-A-2022-1421")],
    uncertainties:["No acredita los plazos actuales ni la vigencia del Régimen Económico y Fiscal canario."],
  },
  {
    legislature:"XIV", dossier:"122/000131", acts:["congreso-14-20210318-s85-v11"], status:"scope-documented", title:"Registro Civil: reforma orgánica de su organización",
    scope:"LO 6/2021 · art. primero y disposición final",
    effectSummary:"La Ley Orgánica 6/2021 reorganizó las oficinas del Registro Civil y entró en vigor el 30 de abril de 2021.",
    detail:"La votación de conjunto del Congreso fue un hito parlamentario. La ley orgánica publicada añadió el artículo 439 bis de la Ley Orgánica del Poder Judicial, que distingue la oficina del Registro Civil de la oficina judicial. La Ley 6/2021 es una norma distinta.",
    dates:[{label:"Votación de conjunto en el Congreso",date:"2021-03-18",source:'https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-89-C1.PDF#page=32'},{label:"Publicación de la ley orgánica",date:"2021-04-29",source:boe('BOE-A-2021-6944')},{label:"Entrada en vigor",date:"2021-04-30",verifiedInBoe:true,source:boe('BOE-A-2021-6944')}],
    sources:[boe("BOE-A-2021-6944"),boe("BOE-A-2021-6945"),"https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-89-C1.PDF#page=32"],
    uncertainties:["No se equipara la fecha de entrada en vigor con el despliegue de las oficinas ni se certifican las reformas posteriores."],
  },
  {
    legislature:"XIV", dossier:"122/000020", acts:["congreso-14-20210318-s85-v1"], status:"scope-documented", title:"Eutanasia: votación en bloque de enmiendas",
    scope:"LO 3/2021 · publicación y disposición final cuarta",
    effectSummary:"El Congreso aprobó el bloque de enmiendas. La ley se votó por separado y entró en vigor con carácter general el 25 de junio de 2021.",
    detail:"Este voto no fue la votación de conjunto. La Ley Orgánica 3/2021 se publicó el 25 de marzo de 2021; su artículo 17, sobre las comisiones de garantía y evaluación, entró en vigor al día siguiente.",
    dates:[{label:"Votación del bloque de enmiendas",date:"2021-03-18",source:'https://www.congreso.es/es/opendata/votaciones?p_p_id=votaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal&targetDate=18%2F03%2F2021&targetLegislatura=XIV'},{label:"Publicación de la ley",date:"2021-03-25",source:boe('BOE-A-2021-4628')},{label:"Entrada en vigor general",date:"2021-06-25",verifiedInBoe:true,source:boe('BOE-A-2021-4628')}],
    sources:[boe("BOE-A-2021-4628"),"https://www.congreso.es/es/opendata/votaciones?p_p_id=votaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal&targetDate=18%2F03%2F2021&targetLegislatura=XIV"],
    uncertainties:["No es una comparación completa de las enmiendas ni una certificación de la redacción actual de cada artículo."],
  },
  {
    legislature:"XIV", dossier:"130/000038", acts:["congreso-14-20210128-s70-v1"], status:"scope-documented", title:"Desempleo de trabajadores fronterizos de Gibraltar",
    scope:"RDL 38/2020 · art. 10.3, medida concreta",
    effectSummary:"El BOE publicó una prórroga hasta el 31 de diciembre de 2026 del régimen especial de desempleo para determinados trabajadores fronterizos de Gibraltar.",
    detail:"El artículo 10.3 se refiere a ciudadanos de la UE que trabajan en Gibraltar, se desplazan a diario, residen en España y quedan fuera del Acuerdo de Retirada. En ese supuesto se pueden computar periodos asegurados en Gibraltar sin exigir que la última cotización fuera en España.",
    dates:[{label:"Convalidación",date:"2021-01-28",source:boe('BOE-A-2021-1615')},{label:"Publicación de la prórroga en el BOE",date:"2024-12-27",source:boe('BOE-A-2024-27146')},{label:"Último día según la prórroga publicada",date:"2026-12-31",source:boe('BOE-A-2024-27146')}],
    sources:[boe("BOE-A-2020-17266"),boe("BOE-A-2021-1615"),boe("BOE-A-2024-27146")],
    uncertainties:["Fecha de la prórroga identificada; no certifica que no haya reglas posteriores ni se extiende a la asistencia sanitaria."],
  },
  {
    legislature:"XIV", dossier:"130/000004", acts:["congreso-14-20200220-s10-v1"], status:"scope-documented", title:"Información a clientes antes de contratar un seguro",
    scope:"RDL 3/2020 · arts. 175 a 177",
    effectSummary:"El decreto reguló la información previa al contratar seguros. El documento normalizado del artículo 176 se refiere a los seguros distintos de los de vida.",
    detail:"La entrada en vigor general fue el 6 de febrero de 2020, antes de la convalidación. El artículo 175 regula las exigencias y necesidades del cliente; el 177 recoge excepciones al deber de información previa.",
    dates:[{label:"Entrada en vigor general",date:"2020-02-06",verifiedInBoe:true,source:boe('BOE-A-2020-1651')},{label:"Convalidación",date:"2020-02-20",source:boe('BOE-A-2020-2897')}],
    sources:[boe("BOE-A-2020-1651"),boe("BOE-A-2020-2897")],
    uncertainties:["No acredita la regulación actual de todos los seguros ni la vigencia de los demás libros del decreto."],
  },
  {
    legislature:"XIV", dossier:"122/000020", acts:["congreso-14-20200211-s6-v10"], status:"scope-documented", title:"Eutanasia: inicio de la tramitación",
    scope:"LO 3/2021 · tramitación y publicación",
    effectSummary:"El voto de febrero de 2020 solo abrió la tramitación. La ley se publicó en marzo de 2021 y entró en vigor con carácter general el 25 de junio de 2021.",
    detail:"La toma en consideración no creó el derecho en ese momento. La ley posterior reguló la prestación de ayuda para morir y sus requisitos. El artículo 17, sobre las comisiones, tuvo una fecha de entrada en vigor anterior.",
    dates:[{label:"Toma en consideración",date:"2020-02-11",source:'https://www.congreso.es/public_oficiales/L14/CONG/BOCG/B/BOCG-14-B-46-2.PDF#page=1'},{label:"Publicación de la ley",date:"2021-03-25",source:boe('BOE-A-2021-4628')},{label:"Entrada en vigor general",date:"2021-06-25",verifiedInBoe:true,source:boe('BOE-A-2021-4628')}],
    sources:["https://www.congreso.es/public_oficiales/L14/CONG/BOCG/B/BOCG-14-B-46-2.PDF#page=1",boe("BOE-A-2021-4628")],
    uncertainties:["No se atribuye al voto inicial el efecto de la ley posterior. No se certifica aquí la redacción actual de cada artículo."],
  },
  {
    legislature:"XIV", dossier:"130/000001", acts:["congreso-14-20200204-s5-v6"], status:"scope-documented", title:"Salario mínimo: prórroga provisional para 2020",
    scope:"RDL 18/2019 · disposición adicional quinta",
    effectSummary:"El decreto prorrogó provisionalmente el salario mínimo de 2019. Otro real decreto fijó la nueva cuantía con efectos desde el 1 de enero de 2020.",
    detail:"La convalidación del RDL 18/2019 no fijó la nueva cuantía. Esta llegó por el RD 231/2020, publicado el 5 de febrero, con efectos para todo el año 2020.",
    dates:[{label:"Convalidación del decreto de prórroga",date:"2020-02-04",source:boe('BOE-A-2020-1934')},{label:"Publicación del salario mínimo de 2020",date:"2020-02-05",source:boe('BOE-A-2020-1652')},{label:"Inicio de efectos del nuevo salario mínimo",date:"2020-01-01",source:boe('BOE-A-2020-1652')}],
    sources:[boe("BOE-A-2019-18611"),boe("BOE-A-2020-1934"),boe("BOE-A-2020-1652")],
    uncertainties:["No se refiere al salario mínimo actual ni acredita el estado de las medidas sobre pensiones, cotizaciones o tributos del mismo decreto."],
  },
  {
    legislature:"XV", dossier:"130/000054", acts:["congreso-15-20260923-s200-v10"], status:"scope-documented", title:"La Palma: deducción del IRPF para 2026",
    scope:"RDL 23/2026 · art. 1",
    effectSummary:"El decreto amplió a 2026 la deducción del IRPF para contribuyentes con residencia habitual y efectiva en La Palma, según los requisitos de la medida.",
    detail:"El decreto entró en vigor el 10 de septiembre de 2026 y el Congreso lo convalidó el día 23. La modificación tiene efectos desde el 1 de enero de 2026; para retenciones, ingresos a cuenta y ciertos pagos fraccionados rigen reglas específicas.",
    dates:[{label:"Inicio de efectos fiscales del artículo 1",date:"2026-01-01",source:boe('BOE-A-2026-18828')},{label:"Entrada en vigor del decreto",date:"2026-09-10",verifiedInBoe:true,source:boe('BOE-A-2026-18828')},{label:"Convalidación",date:"2026-09-23",source:boe('BOE-A-2026-19845')}],
    sources:[boe("BOE-A-2026-18828"),boe("BOE-A-2026-19845")],
    uncertainties:["No acredita una prórroga a otros ejercicios ni la situación de las ayudas y moratorias de otros artículos."],
  },
  {
    legislature:"XV", dossier:"122/000105", acts:["congreso-15-20260922-s199-v2"], status:"lapsed", title:"Propuesta de jubilación sin penalización",
    scope:"Estado posterior de la proposición",
    effectSummary:"La propuesta de jubilación sin penalización se empezó a tramitar, pero el expediente caducó el 6 de octubre de 2026. Este voto no cambió las pensiones.",
    detail:"El Pleno tomó en consideración la propuesta el 22 de septiembre. La relación oficial de caducidades incluye este expediente en el BOCG, serie D, núm. 610, pág. 59, publicado el 4 de noviembre.",
    dates:[{label:"Toma en consideración",date:"2026-09-22",source:"https://www.congreso.es/es/opendata/votaciones?targetDate=22%2F09%2F2026&targetLegislatura=XV"},{label:"Caducidad por disolución",date:"2026-10-06",source:dissolutionXV},{label:"Publicación de la relación de caducidades",date:"2026-11-04",source:caducidadXV(59)}],
    sources:["https://www.congreso.es/es/opendata/votaciones?targetDate=22%2F09%2F2026&targetLegislatura=XV","https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-15-B-117-2.CODI.%29&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",boe("BOE-A-2026-20742")],
    uncertainties:["Solo acredita la caducidad de este expediente. No determina los requisitos actuales ni el destino de otras propuestas."],
  },
  {
    legislature:"XV", dossier:"122/000247", acts:["congreso-15-20260922-s199-v1"], status:"lapsed", title:"Propuesta sobre procesos de familia con menores",
    scope:"Estado posterior de la proposición",
    effectSummary:"La propuesta sobre procesos de familia con menores se empezó a tramitar, pero el expediente caducó el 6 de octubre de 2026 y no se convirtió en ley.",
    detail:"El Pleno tomó en consideración la propuesta el 22 de septiembre. El expediente figura en la relación oficial de caducidades del BOCG, serie D, núm. 610, pág. 74, publicado el 4 de noviembre.",
    dates:[{label:"Toma en consideración",date:"2026-09-22",source:"https://www.congreso.es/es/opendata/votaciones?targetDate=22%2F09%2F2026&targetLegislatura=XV"},{label:"Caducidad por disolución",date:"2026-10-06",source:dissolutionXV},{label:"Publicación de la relación de caducidades",date:"2026-11-04",source:caducidadXV(74)}],
    sources:["https://www.congreso.es/es/opendata/votaciones?targetDate=22%2F09%2F2026&targetLegislatura=XV","https://www.congreso.es/gl/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-15-B-297-2.CODI.%29&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",boe("BOE-A-2026-20742")],
    uncertainties:["No afecta por sí misma a la ley vigente ni determina el alcance de otras reformas de los procesos de familia."],
  },
  {
    legislature:"XV", dossier:"101/000002", acts:["congreso-15-20260210-s157-v1"], status:"scope-documented", title:"Formentera: circunscripción electoral propia",
    scope:"Art. 69.3 de la Constitución y adaptación de la LOREG",
    effectSummary:"El voto inició el trámite. La reforma constitucional posterior dio a Formentera un escaño propio en el Senado, aplicado en la convocatoria para las elecciones del 29 de noviembre de 2026.",
    detail:"La reforma entró en vigor el 20 de mayo y pospuso la separación hasta la primera convocatoria posterior. La Ley Orgánica 2/2026 adaptó la legislación electoral el 3 de julio. El Real Decreto 806/2026 convocó las elecciones del 29 de noviembre con Formentera como circunscripción propia.",
    dates:[{label:"Toma en consideración en el Congreso",date:"2026-02-10",source:'https://www.congreso.es/public_oficiales/L15/CONG/BOCG/B/BOCG-15-B-6-2.PDF#page=1'},{label:"Entrada en vigor de la reforma constitucional",date:"2026-05-20",verifiedInBoe:true,source:boe('BOE-A-2026-10881')},{label:"Entrada en vigor de la adaptación electoral",date:"2026-07-03",verifiedInBoe:true,source:boe('BOE-A-2026-14329')},{label:"Publicación de la convocatoria electoral",date:"2026-10-06",source:boe('BOE-A-2026-20742')},{label:"Fecha de las elecciones convocadas",date:"2026-11-29",source:boe('BOE-A-2026-20742')}],
    sources:["https://www.congreso.es/public_oficiales/L15/CONG/BOCG/B/BOCG-15-B-6-2.PDF#page=1",boe("BOE-A-2026-10881"),boe("BOE-A-2026-14329"),boe("BOE-A-2026-20742")],
    uncertainties:["Se documenta el efecto electoral de una votación del Congreso. No se incluyen votaciones del Senado ni resultados electorales."],
  },
  {
    legislature:"XV", dossier:"130/000031", acts:["congreso-15-20260127-s156-v2"], status:"scope-documented", title:"Abonos de Cercanías y Rodalies en 2026",
    scope:"RDL 17/2025 · art. 3.2.a",
    effectSummary:"Para 2026, el decreto fijó abonos mensuales de 20 euros y de 10 euros para jóvenes en los núcleos con tarifa zonal, y abono infantil gratuito con requisitos.",
    detail:"El programa del artículo 3.2 se fijó del 1 de enero al 31 de diciembre de 2026. El abono joven es para nacidos de 2000 a 2011 y el infantil para nacidos de 2012 a 2026; ambos exigen nacionalidad española o, para extranjeros, residencia legal en España. El Congreso convalidó el decreto el 27 de enero.",
    dates:[{label:"Entrada en vigor del decreto",date:"2025-12-25",verifiedInBoe:true,source:boe('BOE-A-2025-26459')},{label:"Inicio del programa de abonos",date:"2026-01-01",source:boe('BOE-A-2025-26459')},{label:"Convalidación",date:"2026-01-27",source:boe('BOE-A-2026-2025')},{label:"Último día del programa según el art. 3.2",date:"2026-12-31",source:boe('BOE-A-2025-26459')}],
    sources:[boe("BOE-A-2025-26459"),boe("BOE-A-2026-2025")],
    uncertainties:["No se extrapola a todos los servicios ni a 2027. La aplicación en los servicios autonómicos indicados en el art. 3.8 tiene condiciones específicas."],
  },
  {
    legislature:"XV", dossier:"130/000015", acts:["congreso-15-20250212-s91-v12"], status:"scope-documented", title:"Pensiones de 2025: decreto convalidado",
    scope:"RDL 1/2025 · art. 65 y disposición final novena",
    effectSummary:"El decreto convalidado fijó para 2025 una subida general del 2,8 % de las pensiones contributivas y de Clases Pasivas, con efectos desde el 1 de enero.",
    detail:"La base general fue la cuantía a 31 de diciembre de 2024, con excepciones. El artículo 65 también fijó en 7.905,80 euros anuales las pensiones no contributivas de jubilación e invalidez de 2025. El decreto entró en vigor el 30 de enero y se convalidó el 12 de febrero.",
    dates:[{label:"Inicio de efectos económicos",date:"2025-01-01",source:boe('BOE-A-2025-1560')},{label:"Entrada en vigor del decreto",date:"2025-01-30",verifiedInBoe:true,source:boe('BOE-A-2025-1560')},{label:"Convalidación",date:"2025-02-12",source:boe('BOE-A-2025-2867')}],
    sources:[boe("BOE-A-2025-1560"),boe("BOE-A-2025-2867")],
    uncertainties:["Es la cuantía correspondiente a 2025 y a este decreto, no la vigente en otros años ni el estado de todos sus artículos."],
  },
];

const historicalEvidence: readonly PilotEntry[] = [
  {
    legislature:'XV', dossier:'122/000019', acts:['congreso-15-20240130-s18-v1'],
    status:'rejected', displayLabel:'Enmiendas rechazadas', title:'Enmiendas 26 y 34 de la propuesta de amnistía',
    scope:'Solo las enmiendas votadas conjuntamente, no la ley posterior',
    effectSummary:'Estas dos enmiendas no se incorporaron mediante esta votación.',
    detail:'Es distinto del voto de conjunto y no resuelve la situación jurídica de personas o procedimientos concretos.',
    dates:[{label:'Rechazo de las dos enmiendas',date:'2024-01-30',source:'https://www.congreso.es/public_oficiales/L15/CONG/DS/PL/DSCD-15-PL-20.PDF#page=21'}],
    sources:['https://www.congreso.es/public_oficiales/L15/CONG/DS/PL/DSCD-15-PL-20.PDF#page=21','https://www.congreso.es/public_oficiales/L15/CONG/BOCG/B/BOCG-15-B-32-5.PDF#page=30','https://www.congreso.es/public_oficiales/L15/CONG/BOCG/B/BOCG-15-B-32-5.PDF#page=41'],
    uncertainties:['No se deduce vigencia ni aplicación individual de este acto.'],
  },
  {
    legislature:'XIV', dossier:'130/000037', acts:['congreso-14-20210128-s70-v7'],
    status:'scope-documented', displayLabel:'Medidas temporales documentadas', title:'Real Decreto-ley 37/2020: vivienda y suministros',
    scope:'Solo las medidas originales de protección temporal',
    effectSummary:'La norma original previó protecciones temporales de vivienda y suministros para personas vulnerables en los supuestos regulados.',
    detail:'La votación mantuvo el decreto. Las suspensiones previstas se solicitaban ante el juzgado y no eran automáticas ni generales.',
    dates:[{label:'Publicación en el BOE',date:'2020-12-23',source:boe('BOE-A-2020-16824')},{label:'Convalidación',date:'2021-01-28',source:boe('BOE-A-2021-1614')}],
    sources:[boe('BOE-A-2020-16824'),boe('BOE-A-2021-1614')],
    uncertainties:['No acredita si puede solicitarse hoy una medida parecida ni el estado de todos los artículos o de sus prórrogas.'],
  },
  {
    legislature:'XIV', dossier:'130/000039', acts:['congreso-14-20210128-s70-v9'],
    status:'scope-documented', displayLabel:'Cambio fiscal histórico documentado', title:'Real Decreto-ley 39/2020: exención de IRPF',
    scope:'Reforma histórica del artículo 7.y de la Ley del IRPF',
    effectSummary:'La reforma original declaró exentos el IMV y determinadas ayudas, con un límite anual conjunto de 1,5 veces el IPREM.',
    detail:'El decreto entró en vigor el 30 de diciembre de 2020; el Congreso lo convalidó después. La exención no equivale a no tener que declarar.',
    dates:[{label:'Publicación en el BOE',date:'2020-12-30',source:'https://www.boe.es/eli/es/rdl/2020/12/29/39'},{label:'Convalidación',date:'2021-01-28',source:boe('BOE-A-2021-1616')}],
    sources:['https://www.boe.es/eli/es/rdl/2020/12/29/39',boe('BOE-A-2021-1616')],
    uncertainties:['El límite se refiere a la redacción histórica; esta ficha no determina el IRPF aplicable en otro ejercicio.'],
  },
  {
    legislature:'XIV', dossier:'122/000215', acts:['congreso-14-20230214-s234-v2'],
    status:'lapsed', title:'Propuesta sobre nacionalidad española para personas saharauis',
    effectSummary:'Esta proposición caducó sin convertirse en ley. La toma en consideración no concedió la nacionalidad.',
    detail:'El Congreso abrió la tramitación de la propuesta el 14 de febrero de 2023. El expediente registra la caducidad tras la disolución de las Cortes.',
    dates:[{label:'Toma en consideración',date:'2023-02-14',source:'https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-243.PDF#page=58'},{label:'Caducidad por disolución',date:'2023-05-30',source:'https://www.congreso.es/public_oficiales/L14/CONG/BOCG/D/BOCG-14-D-637.PDF#page=57'}],
    sources:[congressDossier('XIV','122/000215'),'https://www.congreso.es/public_oficiales/L14/CONG/BOCG/D/BOCG-14-D-637.PDF#page=57','https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-243.PDF#page=58'],
    uncertainties:['No se atribuye a este expediente el efecto de otras propuestas u otras vías de acceso a la nacionalidad.'],
  },
];

/** Exact act AND legislature/dossier: numbers may recur across legislatures. */
function dossierStatus(vote: CongressVote,entries: readonly PilotEntry[]): LegalStatusItem | undefined {
  const identity = vote.identity ?? vote.id;
  const entry = entries.find(item=>item.legislature===vote.legislature && item.dossier===vote.dossier && item.acts.includes(identity));
  if (!entry) return undefined;
  const sources = readableSourceUrls(entry.sources);
  if (!sources.length) return undefined;
  return { status:entry.status, title:entry.title, scope:(entry.scope ? entry.scope+' · ' : '')+'Expediente '+entry.dossier+' · '+entry.legislature,
    reviewedOn, dates:entry.dates, sources, effectSource:entry.acts.includes('congreso-15-20240110-s15-v1') ? boe('BOE-A-2023-25758') : undefined, note:entry.detail, uncertainties:entry.uncertainties, displayLabel:entry.displayLabel, effectSummary:entry.effectSummary };
}


export const reviewedDossierPilotStatus = (vote: CongressVote) => dossierStatus(vote,[...pilot,...followup]);
export const reviewedHistoricalDossierStatus = (vote: CongressVote) => dossierStatus(vote,historicalEvidence);
