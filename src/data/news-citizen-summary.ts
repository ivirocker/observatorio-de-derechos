import type { CitizenVoteSummary } from './citizen-vote-summary';
import type { NewsItem, NewsMilestone } from './news';

type NewsContext = {
  label: string;
  text: string;
};
export type NewsCitizenSummary = {
  eventLabel: string;
  what: string;
  affected?: NewsContext;
  consequence?: NewsContext;
  notes: string[];
  verification?: CitizenVoteSummary['verification']['level'];
  sources: string[];
  contextTitle?: string;
  reviewedOn?: string;
};

const milestoneNotes: Record<NewsMilestone,string> = {
  'Publicación en el BOE': 'La publicación permite consultar el texto oficial. No significa que todas sus disposiciones se apliquen ya.',
  'Entrada en vigor': 'La fecha acredita el inicio de vigencia en el alcance documentado. Puede haber excepciones o calendarios de aplicación distintos.',
  'Derogación': 'La derogación se refiere a la norma o al alcance documentado. No determina por sí sola qué medidas se mantienen en otras normas.',
  'Fin de vigencia': 'Finaliza la vigencia documentada. La continuidad de cada medida o de situaciones anteriores requiere comprobar las disposiciones aplicables.',
};

/** Keep the dated event distinct from the context of a linked vote or measure. */
export function newsCitizenSummary(item: NewsItem, vote?: CitizenVoteSummary): NewsCitizenSummary {
  if (item.kind === 'vote' && vote) return {
    eventLabel: 'Votación en el Congreso',
    what: vote.proposal,
    affected: {label:'A quién afecta la propuesta', text:vote.affected},
    consequence: {label:'Qué supuso la votación', text:vote.consequence},
    notes: [...new Set([vote.scope, vote.context].filter((text): text is string => Boolean(text)))],
    verification: vote.verification.level,
    sources: vote.affectedSource ? [vote.affectedSource] : [],
  };
  if (item.kind === 'legal') {
    const measure = item.measure;
    return {
      eventLabel: item.milestone ?? 'Hito de una norma',
      what: item.description,
      affected: measure?.affected ? {label:'Colectivos de la medida documentada',text:measure.affected} :
        vote ? {label:'Colectivos de la votación relacionada',text:vote.affected} :
        {label:'Colectivos afectados',text:'Pendientes de identificar para este hito.'},
      consequence: measure ? {label:'Qué recoge la medida (contexto)',text:measure.detail} : undefined,
      notes: [item.milestone ? milestoneNotes[item.milestone] : 'El alcance de este cambio debe comprobarse en su documentación oficial.',
        measure ? 'El contexto corresponde a la medida y fecha de revisión indicadas, no a una nueva comprobación de su vigencia.' :
          'No se ha acreditado aquí el efecto concreto de este hito sobre cada colectivo.',
        ...(!measure && vote?.context ? [vote.context] : []),
        ...(!measure && vote?.scope ? [vote.scope] : [])],
      sources: measure ? measure.sources : vote?.affectedSource ? [vote.affectedSource] : [],
      contextTitle: measure?.title, reviewedOn: measure?.reviewedOn,
    };
  }
  if (item.kind === 'historical' || item.kind === 'correction') return {
    eventLabel: item.kind === 'historical' ? 'Ficha incorporada al archivo' : 'Información corregida',
    what: item.description,
    affected: vote ? {label:'Colectivos de la votación relacionada',text:vote.affected} : undefined,
    notes: [...(item.kind === 'correction' ? ['Es una actualización documental del Observatorio, no una nueva decisión legislativa.'] : []),
      ...(vote?.context ? [vote.context] : []), ...(vote?.scope ? [vote.scope] : [])],
    sources: vote?.affectedSource ? [vote.affectedSource] : [],
  };
  return {eventLabel:'Votación en el Congreso',what:item.description,notes:['Falta completar la explicación de la votación y sus efectos.'],verification:'pending',sources:[]};
}

// Brief editorial copy for documented acts, only in the general chronology.
// The act, its official title and its sources are not changed.
const briefNews: Readonly<Record<string, {title:string; review:string}>> = {
  'congreso-14-20230214-s234-v2': {
    title: 'Nacionalidad española para personas saharauis',
    review: 'Se aclaró que el Congreso inició la tramitación de la propuesta y que el expediente caducó.',
  },
  'congreso-15-20240130-s18-v1': {
    title: 'Amnistía: votación de las enmiendas 26 y 34',
    review: 'Se precisó qué proponían las dos enmiendas rechazadas, sin confundirlas con la votación de la ley.',
  },
  'congreso-14-20210128-s70-v7': {
    title: 'Vivienda: decreto sobre desahucios y suministros',
    review: 'Se aclaró que la suspensión de desahucios no era automática y dependía de la decisión judicial.',
  },
  'congreso-14-20210128-s70-v9': {
    title: 'IRPF: exención del ingreso mínimo vital y otras ayudas',
    review: 'Se precisó el límite conjunto de la exención que estableció el decreto.',
  },
};
export function compactNewsCopy(item: NewsItem, keys: readonly string[], voteTitle: string, outcome: string) {
  const brief = keys.map(key=>briefNews[key]).find(Boolean);
  return {
    // A legal milestone describes the linked instrument, not necessarily the same act as the vote.
    title: item.kind === 'legal' ? item.title : brief?.title ?? voteTitle,
    description: item.kind === 'vote' ? outcome :
      item.kind === 'correction' && item.id.startsWith('correction:review:') && brief ? brief.review : item.description,
  };
}
