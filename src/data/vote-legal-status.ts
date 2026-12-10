import { congressFactsReviewedOn } from '../../shared/data/reviewed-congress-facts.ts';
import type { Catalog, Change } from '../../shared/model/catalog.ts';
import type { ParliamentaryInitiative, ParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';
import type { CongressVote } from './congress-votes';
import { documentedInitiative } from './documented-initiative';
import { voteDecision, returnRuleSource } from './vote-decision';
import { readableSourceUrls } from './readable-sources';
import { reviewedMeasureLegalStatus } from './reviewed-vote-measures';
import { reviewedDossierPilotStatus, reviewedHistoricalDossierStatus } from './legal-dossier-pilot';

export const legalStatusLabels = {
  'in-force': 'En vigor', 'partly-in-force': 'En vigor parcialmente',
  'not-yet-effective': 'Pendiente de entrada en vigor', 'repealed': 'Derogada', 'expired': 'Vigencia finalizada',
  'rejected': 'Propuesta rechazada', 'lapsed': 'Propuesta caducada', 'withdrawn': 'Propuesta retirada',
  'not-enacted': 'Sin promulgación', 'non-binding': 'Iniciativa no vinculante', 'scope-documented': 'Hito o medida documentados', 'unknown': 'Pendiente de verificar',
} as const;
export type VoteLegalStatus = keyof typeof legalStatusLabels;
type DateItem = { label: string; date: string; verifiedInBoe?: boolean; source?: string };
export type LegalStatusItem = { status: VoteLegalStatus; title: string; scope: string; reviewedOn?: string; dates: DateItem[]; sources: string[]; note: string; uncertainties?: string[]; displayLabel?: string; effectSummary?: string; effectSource?: string };
export const legalStatusDisplayLabel = (item: LegalStatusItem) => item.displayLabel ?? legalStatusLabels[item.status];
const pending = (title: string, note: string): LegalStatusItem => ({
  status: 'unknown', title, scope: 'Vigencia de la medida', dates: [], sources: [], note,
});
const isKnown = (fact: ParliamentaryInitiative['publication']): fact is ParliamentaryInitiative['publication'] & { date: string } =>
  fact.state === 'known' && typeof fact.date === 'string' && fact.evidenceIds.length > 0;
const officialBoe = (url: string) => new URL(url).hostname.replace(/^www\./,'') === 'boe.es';
const officialLegal = (url: string) => ['boe.es','eur-lex.europa.eu','publications.europa.eu','euskadi.eus'].includes(new URL(url).hostname.replace(/^www\./,''));
const officialCongress = (url: string) => new URL(url).hostname.replace(/^www\./,'') === 'congreso.es';

function initiativeStatus(row: ParliamentaryInitiative, inventory: ParliamentaryInventory): LegalStatusItem {
  const sourcesFor = (ids: readonly string[]) => readableSourceUrls(inventory.evidence.filter(e => ids.includes(e.id)).map(e => e.url)).filter(url => officialLegal(url) || officialCongress(url));
  const sources = sourcesFor([...row.verification.evidenceIds, ...row.resulting?.evidenceIds ?? [], ...row.publication.evidenceIds, ...row.entryIntoForce.evidenceIds, ...row.repeal.evidenceIds, ...row.expiry.evidenceIds]);
  const dateSources = (fact: ParliamentaryInitiative['publication']) => isKnown(fact) && sourcesFor(fact.evidenceIds).some(officialLegal);
  const review = row.verification.reviewedOn;
  const dates: DateItem[] = [];
  for (const [label, fact] of [['Publicación en el BOE',row.publication], ['Entrada en vigor',row.entryIntoForce], ['Derogación',row.repeal], ['Fin de vigencia',row.expiry]] as const) {
    if (!isKnown(fact)) continue;
    const source = sourcesFor(fact.evidenceIds).find(officialLegal);
    if (source) dates.push({label,date:fact.date,source,...(label === 'Entrada en vigor' && officialBoe(source) ? {verifiedInBoe:true} : {})});
  }
  let status: VoteLegalStatus = 'unknown';
  if (row.verification.status === 'verified') {
    if (row.binding === 'non-binding' && row.legalStatus === 'not-applicable' && sourcesFor(row.resulting?.evidenceIds ?? []).some(officialCongress)) status = 'non-binding';
    else if (row.legalStatus === 'not-enacted' && sourcesFor(row.resulting?.evidenceIds ?? []).some(officialCongress)) {
      status = row.outcome === 'rejected' ? 'rejected' : row.outcome === 'lapsed' ? 'lapsed' : row.outcome === 'withdrawn' ? 'withdrawn' : 'not-enacted';
    } else if (row.binding === 'binding' && dateSources(row.publication) && dateSources(row.entryIntoForce)) {
      if (row.legalStatus === 'repealed' && isKnown(row.repeal) && row.repeal.date <= review && dateSources(row.repeal)) status = 'repealed';
      else if (row.legalStatus === 'expired' && isKnown(row.expiry) && row.expiry.date <= review && dateSources(row.expiry)) status = 'expired';
      else if (isKnown(row.entryIntoForce) && !isKnown(row.repeal) && !isKnown(row.expiry)) {
        if (row.legalStatus === 'not-yet-effective' && row.entryIntoForce.date > review) status = 'not-yet-effective';
        else if ((row.legalStatus === 'in-force' || row.legalStatus === 'partly-in-force') && row.entryIntoForce.date <= review) status = row.legalStatus;
      }
    }
  }
  // The documented status is scoped to this initiative/measure and its review date.
  return { status, title: row.title, scope: 'Expediente vinculado · ' + row.dossier, reviewedOn: review, dates, sources,
    note: row.resulting?.text ?? 'No se ha acreditado la situación jurídica de esta medida.',
    uncertainties: row.verification.uncertainties };
}

function linkedLawStatus(change: Change, catalog: Catalog): LegalStatusItem {
  const sourcesFor = (ids: readonly string[]) => readableSourceUrls(catalog.release.evidence.filter(e => ids.includes(e.id)).map(e => e.url)).filter(officialLegal);
  const sourceIds = [...change.references, ...change.after.references, ...(change.milestones ?? []).flatMap(m => m.references)];
  const sources = sourcesFor(sourceIds);
  const dates = (change.milestones ?? []).flatMap(m => {
    const source = sourcesFor(m.references)[0];
    if (m.kind === 'approval' || !source) return [];
    return [{label: m.kind === 'publication' ? 'Publicación' : m.kind === 'entryIntoForce' ? 'Entrada en vigor' : 'Derogación',
      date:m.date, source, ...(m.kind === 'entryIntoForce' && officialBoe(source) ? {verifiedInBoe:true} : {})}];
  });
  const has = (kind: 'publication' | 'entryIntoForce' | 'repeal', date: string) =>
    (change.milestones ?? []).some(m => m.kind === kind && m.date === date && sourcesFor(m.references).length > 0);
  let status: VoteLegalStatus = 'unknown';
  if (change.verification === 'verificado-documentalmente' && has('publication',change.publishedOn) && has('entryIntoForce',change.effectiveOn)) {
    if (change.legalStatus === 'repealed' && change.repealedOn && change.repealedOn <= change.reviewedOn && has('repeal',change.repealedOn)) status = 'repealed';
    else if (!change.repealedOn && change.legalStatus === 'not-yet-effective' && change.effectiveOn > change.reviewedOn) status = 'not-yet-effective';
    else if (!change.repealedOn && (change.legalStatus === 'in-force' || change.legalStatus === 'partly-in-force') && change.effectiveOn <= change.reviewedOn) status = change.legalStatus;
  }
  return { status, title:change.title, scope:'Norma vinculada · ' + change.legalReference, reviewedOn:change.reviewedOn, dates, sources,
    note:'Estado documentado de la norma vinculada y del alcance revisado, no una confirmación de que este acto parlamentario por sí solo produjera ese efecto.' };
}

const imvReplacement = 'El RDL 20/2020 creó la prestación. La Ley 19/2021 sustituyó el decreto original y regula el ingreso mínimo vital.';
const imvDecreeSource = 'https://www.boe.es/buscar/doc.php?id=BOE-A-2020-5493';
const imvLawSource = 'https://www.boe.es/buscar/act.php?id=BOE-A-2021-21007';
const subsidySource = 'BOE-A-2024-10235';
const subsidyOfficial = 'https://www.boe.es/buscar/act.php?id=' + subsidySource + '#df-14';
const subsidyEffect = 'Desde el 1 de noviembre de 2024, el nuevo régimen del subsidio suprimió el mes de espera tras agotar la prestación contributiva. El decreto entró en vigor con carácter general el 23 de mayo de 2024.';

function existingVoteLegalStatus(vote: CongressVote, inventory?: ParliamentaryInventory, catalog?: Catalog): LegalStatusItem[] {
  const reviewedMeasure = reviewedMeasureLegalStatus(vote);
  if (reviewedMeasure) return [reviewedMeasure];
  const row = documentedInitiative(vote, inventory?.initiatives ?? []);
  if (row && inventory) {
    const item = initiativeStatus(row, inventory);
    if (vote.id === 'congreso-xv-49-19' && item.status === 'in-force'
      && item.dates.some(date => date.label === 'Entrada en vigor' && date.date === '2024-05-23' && date.verifiedInBoe)
      && item.sources.some(url => url.includes(subsidySource))) {
      return [{ ...item, effectSummary: subsidyEffect, effectSource: subsidyOfficial, note: subsidyEffect,
        dates: item.dates.map(date => date.label === 'Entrada en vigor' ? { ...date, label: 'Entrada en vigor general del decreto' } : date)
          .concat({ label: 'Aplicación del nuevo régimen del subsidio', date: '2024-11-01', source:subsidyOfficial }) }];
    }
    return [item];
  }
  const decision = voteDecision(vote);
  const returnFact = vote.explanation?.fact;
  if (decision.formalLabel === 'Devolución aprobada') {
    const record = 'inventory' in vote.record ? vote.record.inventory : undefined;
    const evidence = readableSourceUrls([
      returnFact?.outcome === 'approved' ? returnFact.resultSource : undefined,
      record?.verification.status === 'verified' ? vote.officialUrl : undefined,
    ]).filter(officialCongress);
    if (evidence.length) return [{ status: 'rejected', title: vote.title, scope: 'Proyecto rechazado en este acto · artículo 112.4', dates: [],
      sources: [...evidence, returnRuleSource], note: decision.consequence ?? '', uncertainties: ['No acredita el estado de otros proyectos ni de las normas anteriores o posteriores.'] }];
  }
  if (catalog && vote.changes.length) return vote.changes.map(change => {
    const item = linkedLawStatus(change, catalog);
    if ((vote.id === 'congreso-xiv-imv-convalidacion-2020' || vote.aliases.includes('congreso-xiv-imv-convalidacion-2020'))
      && item.status === 'repealed' && change.id === 'creacion-ingreso-minimo-vital-2020') {
      return { ...item, title: 'Real Decreto-ley 20/2020, norma original del ingreso mínimo vital',
        displayLabel: 'Derogada (solo la norma original)', effectSummary: imvReplacement,
        note: imvReplacement + ' El BOE indica que la derogación del decreto es implícita.',
        sources: readableSourceUrls([imvLawSource, ...item.sources, imvDecreeSource]) };
    }
    return item;
  });
  const fact=vote.explanation?.fact;
  if(fact?.law && fact.outcome===vote.outcome) {
    const law=fact.law;
    // PM09-02: documented historical measure, not a finding of current applicability of the whole decree.
    if ((vote.identity ?? vote.id)==='congreso-14-20210128-s70-v3' && vote.legislature==='XIV' &&
        vote.date==='2021-01-28' && vote.dossier==='130/000040' && vote.outcome==='approved' &&
        !fact.contentPending && law.source==='https://www.boe.es/buscar/doc.php?id=BOE-A-2020-17340' &&
        fact.resultSource==='https://www.boe.es/buscar/doc.php?id=BOE-A-2021-1613' && fact.sources.includes('https://www.boe.es/buscar/doc.php?id=BOE-A-2022-19403') &&
        fact.sources.includes('https://www.boe.es/buscar/act.php?id=BOE-A-2020-17340#a6-5')) {
      return [{status:'scope-documented',title:'Real Decreto-ley 36/2020: justificación de subvenciones europeas',
        displayLabel:'Medida original documentada',scope:'Artículo 63 y ámbito estatal; no todo el decreto',reviewedOn:'2026-12-10',
        dates:[{label:'Publicación en el BOE',date:'2020-12-31',source:law.source},
          {label:'Entrada en vigor del decreto',date:'2021-01-01',verifiedInBoe:true,source:law.source},
          {label:'Convalidación por el Congreso',date:'2021-01-28',source:fact.resultSource},
          {label:'Publicación del acuerdo de convalidación',date:'2021-02-04',source:fact.resultSource},
          {label:'Entrada en vigor de la modificación posterior del artículo 63',date:'2022-11-24',verifiedInBoe:true,source:'https://www.boe.es/buscar/doc.php?id=BOE-A-2022-19403'}],
        sources:readableSourceUrls([law.source,fact.resultSource,...fact.sources]),
        note:fact.consequence,effectSummary:fact.consequence,effectSource:law.source,
        uncertainties:['La letra e) se añadió en 2022, no por esta votación. No se acredita la vigencia íntegra del decreto ni la aplicación de una subvención concreta.']}];
    }
    // Acuerdo parlamentario y publicación de la resolución son hitos distintos.
    const repealResolution='https://www.boe.es/buscar/doc.php?id=BOE-A-2026-19419';
    if ((vote.identity ?? vote.id)==='congreso-15-20260916-s198-v16' && vote.dossier==='130/000052' && vote.legislature==='XV' &&
        vote.outcome==='rejected' && law.repealedOn==='2026-09-16' && fact.sources.includes(repealResolution)) {
      return [{status:'repealed',title:law.title,scope:'Derogación del Real Decreto-ley 21/2026',
        reviewedOn:'2026-12-08',
        dates:[{label:'Publicación del decreto en el BOE',date:'2026-08-26',source:law.source},
          {label:'Entrada en vigor',date:'2026-08-27',verifiedInBoe:true,source:law.source},
          {label:'Acuerdo de derogación',date:'2026-09-16',source:fact.resultSource},
          {label:'Publicación de la resolución de derogación en el BOE',date:'2026-09-18',source:repealResolution}],
        sources:readableSourceUrls([law.source,repealResolution,fact.resultSource,...fact.sources]),
        note:fact.consequence,effectSummary:fact.consequence,effectSource:repealResolution,
        uncertainties:['La derogación de este decreto no acredita el régimen posterior de cada medida ni la derogación de otras normas de transparencia.']}];
    }
    const repeal = readableSourceUrls([fact.resultSource]).find(officialBoe);
    return [{status:law.repealedOn?'repealed':'unknown',title:law.title,scope:'Instrumento vinculado al acto parlamentario',
      reviewedOn:congressFactsReviewedOn,dates:[{label:'Publicación en el BOE',date:law.publishedOn,source:readableSourceUrls([law.source]).filter(officialBoe)[0]},...(law.repealedOn?[{label:'Derogación',date:law.repealedOn,source:fact.outcome==='rejected' ? repeal : undefined}]:[])],
      sources:readableSourceUrls([law.source,fact.resultSource]),note:fact.consequence,
      uncertainties:law.repealedOn?['El estado posterior de las medidas individualmente requiere revisar las normas que pudieron sustituirlas.']:['La decisión parlamentaria y la publicación no acreditan por sí solas la vigencia actual de cada artículo.']}];
  }
  return [pending('Medida sometida a votación', 'El recuento o el resultado parlamentario no acredita por sí solo la entrada en vigor, derogación ni el estado actual. Falta vincular evidencia jurídica suficiente.')];
}

// Hitos concretos comprobados el 8 de diciembre; no se generaliza su vigencia.
const reviewedDecember2026 = [
  {
    "id": "congreso-15-20260916-s198-v37",
    "dossier": "121/000064",
    "outcome": "rejected",
    "scope": "Solo la enmienda identificada: Dependencia: red asistencial para menores de 65 años",
    "label": "Rechazo de la enmienda",
    "date": "2026-09-16",
    "status": "rejected",
    "uncertainty": "El rechazo de esta enmienda no afecta por sí solo al conjunto de la ley."
  },
  {
    "id": "congreso-15-20260916-s198-v38",
    "dossier": "121/000064",
    "outcome": "approved",
    "scope": "Solo la enmienda identificada: Dependencia: tramitación electrónica e intercambio de información",
    "label": "Aprobación de la enmienda",
    "date": "2026-09-16",
    "status": "scope-documented",
    "uncertainty": "No acredita la ejecución administrativa ni la elegibilidad de un caso individual."
  },
  {
    "id": "congreso-15-20260916-s198-v39",
    "dossier": "121/000064",
    "outcome": "approved",
    "scope": "Solo la enmienda identificada: Apoyo a personas cuidadoras no profesionales",
    "label": "Aprobación de la enmienda",
    "date": "2026-09-16",
    "status": "scope-documented",
    "uncertainty": "No acredita la ejecución administrativa ni la elegibilidad de un caso individual."
  },
  {
    "id": "congreso-15-20260916-s198-v41",
    "dossier": "121/000064",
    "outcome": "approved",
    "scope": "Solo la enmienda identificada: Dependencia: adaptación de los sistemas de gestión",
    "label": "Aprobación de la enmienda",
    "date": "2026-09-16",
    "status": "scope-documented",
    "uncertainty": "No acredita la ejecución administrativa ni la elegibilidad de un caso individual."
  },
  {
    "id": "congreso-15-20260916-s198-v43",
    "dossier": "121/000064",
    "outcome": "approved",
    "scope": "Solo la enmienda identificada: Prioridad en empleo para quienes dejaron de trabajar por cuidados",
    "label": "Aprobación de la enmienda",
    "date": "2026-09-16",
    "status": "scope-documented",
    "uncertainty": "No acredita la ejecución administrativa ni la elegibilidad de un caso individual."
  },
  {
    "id": "congreso-15-20260916-s198-v44",
    "dossier": "121/000064",
    "outcome": "approved",
    "scope": "Solo la enmienda identificada: CUME: simplificación de los trámites de la prestación",
    "label": "Aprobación de la enmienda",
    "date": "2026-09-16",
    "status": "scope-documented",
    "uncertainty": "No acredita la ejecución administrativa ni la elegibilidad de un caso individual."
  },
  {
    "id": "congreso-15-20260916-s198-v45",
    "dossier": "121/000064",
    "outcome": "approved",
    "scope": "Solo la enmienda identificada: CUME: protección de autónomos que reducen su actividad",
    "label": "Aprobación de la enmienda",
    "date": "2026-09-16",
    "status": "scope-documented",
    "uncertainty": "No acredita la ejecución administrativa ni la elegibilidad de un caso individual."
  },
  {
    "id": "congreso-15-20260916-s198-v52",
    "dossier": "121/000064",
    "outcome": "approved",
    "scope": "Solo la enmienda identificada: Pensiones no contributivas: indemnizaciones por daños personales",
    "label": "Aprobación de la enmienda",
    "date": "2026-09-16",
    "status": "scope-documented",
    "uncertainty": "No acredita la ejecución administrativa ni la elegibilidad de un caso individual."
  },
  {
    "id": "congreso-15-20260916-s198-v53",
    "dossier": "121/000064",
    "outcome": "rejected",
    "scope": "Solo la enmienda identificada: Asistencia personal: propuesta de relación laboral especial",
    "label": "Rechazo de la enmienda",
    "date": "2026-09-16",
    "status": "rejected",
    "uncertainty": "El rechazo de esta enmienda no afecta por sí solo al conjunto de la ley."
  },
  {
    "id": "congreso-15-20260930-s202-v12",
    "dossier": "110/000082",
    "outcome": "approved",
    "scope": "Autorización parlamentaria del convenio",
    "label": "Autorización del Congreso",
    "date": "2026-09-30",
    "status": "scope-documented",
    "uncertainty": "Falta acreditar la ratificación, entrada en vigor y mecanismo de pago."
  },
  {
    "id": "congreso-15-20260930-s202-v15",
    "dossier": "110/000085",
    "outcome": "approved",
    "scope": "Autorización parlamentaria del protocolo",
    "label": "Autorización del Congreso",
    "date": "2026-09-30",
    "status": "scope-documented",
    "uncertainty": "Falta acreditar la ratificación y entrada en vigor."
  },
  {
    "id": "congreso-15-20260916-s198-v17",
    "dossier": "130/000053",
    "outcome": "approved",
    "scope": "Medidas concretas del decreto de Ceuta",
    "label": "Convalidación",
    "date": "2026-09-16",
    "status": "scope-documented",
    "uncertainty": "No se certifica la vigencia actual de todas las medidas ni la elegibilidad individual."
  },
  {
    "id": "congreso-15-20260916-s198-v20",
    "dossier": "121/000064",
    "outcome": "approved",
    "scope": "Definición de sordoceguera incorporada a la Ley 4/2026",
    "label": "Aprobación de la enmienda",
    "date": "2026-09-16",
    "status": "scope-documented",
    "uncertainty": "Se acredita esta incorporación, no la aplicación individual de todos los apoyos."
  },
  {
    "id": "congreso-15-20260916-s198-v21",
    "dossier": "121/000064",
    "outcome": "rejected",
    "scope": "Solo la enmienda al artículo 4.7",
    "label": "Rechazo de la enmienda",
    "date": "2026-09-16",
    "status": "rejected",
    "uncertainty": "No se atribuye el rechazo al conjunto de la ley ni a otras adaptaciones."
  },
  {
    "id": "congreso-15-20260916-s198-v23",
    "dossier": "121/000064",
    "outcome": "rejected",
    "scope": "Solo la enmienda del artículo 18 bis",
    "label": "Rechazo de la enmienda",
    "date": "2026-09-16",
    "status": "rejected",
    "uncertainty": "No se atribuye el rechazo al conjunto de la ley ni a otros derechos educativos."
  },
  {
    "id": "congreso-15-20260916-s198-v24",
    "dossier": "121/000064",
    "outcome": "approved",
    "scope": "Baños adaptados en obras de transporte previstas por la Ley 4/2026",
    "label": "Aprobación de la enmienda",
    "date": "2026-09-16",
    "status": "scope-documented",
    "uncertainty": "No se acredita que una instalación concreta haya sido adaptada."
  },
  {
    "id": "congreso-15-20260915-s197-v2",
    "dossier": "122/000251",
    "outcome": "rejected",
    "scope": "Solo la propuesta de modificación de la Ley de vivienda",
    "label": "Rechazo de la toma en consideración",
    "date": "2026-09-15",
    "status": "rejected",
    "uncertainty": "No se modifica la Ley 12/2023 por esta votación."
  },
  {
    "id": "congreso-15-20260910-s196-v3",
    "dossier": "122/000072",
    "outcome": "approved",
    "scope": "Aprobación del dictamen por el Congreso",
    "label": "Aprobación del dictamen",
    "date": "2026-09-10",
    "status": "scope-documented",
    "uncertainty": "Falta acreditar el desenlace posterior y la eventual promulgación."
  },
  {
    "id": "congreso-15-20260910-s196-v16",
    "dossier": "122/000297",
    "outcome": "approved",
    "scope": "Inicio de la tramitación de la proposición",
    "label": "Toma en consideración",
    "date": "2026-09-10",
    "status": "scope-documented",
    "uncertainty": "Falta acreditar el desenlace posterior y la eventual promulgación."
  }
] as const;
function reviewedDecemberStatus(vote: CongressVote): LegalStatusItem | undefined {
  const entry = reviewedDecember2026.find(item=>item.id===(vote.identity ?? vote.id) && item.dossier===vote.dossier && item.outcome===vote.outcome && vote.legislature==='XV');
  const fact=vote.explanation?.fact;
  if (!entry || !fact || fact.outcome!==vote.outcome) return;
  const sources=readableSourceUrls(fact.sources);
  if (sources.length<2) return;
  const dateSource=readableSourceUrls([fact.resultSource]).find(officialCongress);
  const dates: LegalStatusItem['dates']=[{label:entry.label,date:entry.date,source:dateSource}];
  if ((['-v20','-v24','-v38','-v39','-v41','-v43','-v44','-v45','-v52'].some(suffix=>entry.id.endsWith(suffix)) && entry.outcome==='approved' && entry.dossier==='121/000064') && sources.includes('https://www.boe.es/buscar/doc.php?id=BOE-A-2026-20528')) {
    dates.push({label:'Publicación de la Ley 4/2026',date:'2026-10-03',source:'https://www.boe.es/buscar/doc.php?id=BOE-A-2026-20528'},{label:'Entrada en vigor',date:'2026-10-23',verifiedInBoe:true,source:'https://www.boe.es/buscar/doc.php?id=BOE-A-2026-20528'});
  } else if (entry.id.endsWith('-s198-v17') && sources.includes('https://www.boe.es/buscar/doc.php?id=BOE-A-2026-18429')) {
    dates.unshift({label:'Publicación del decreto',date:'2026-09-02',source:'https://www.boe.es/buscar/doc.php?id=BOE-A-2026-18429'});
  }
  return {status:entry.status,title:vote.title,scope:entry.scope,reviewedOn:'2026-12-08',dates,sources,note:fact.consequence,effectSummary:fact.consequence,uncertainties:[entry.uncertainty]};
}

export function voteLegalStatus(vote: CongressVote, inventory?: ParliamentaryInventory, catalog?: Catalog): LegalStatusItem[] {
  const items = existingVoteLegalStatus(vote,inventory,catalog);
  // A scoped pilot result must not displace a better documented status in later cuts.
  if (items.every(item=>item.status==='unknown')) {
    const reviewed = reviewedDossierPilotStatus(vote) ?? reviewedHistoricalDossierStatus(vote) ?? reviewedDecemberStatus(vote);
    if (reviewed) return [reviewed];
  }
  return items;
}
