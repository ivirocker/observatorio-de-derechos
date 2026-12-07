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
type DateItem = { label: string; date: string; verifiedInBoe?: boolean };
export type LegalStatusItem = { status: VoteLegalStatus; title: string; scope: string; reviewedOn?: string; dates: DateItem[]; sources: string[]; note: string; uncertainties?: string[]; displayLabel?: string; effectSummary?: string };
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
    if (isKnown(fact) && dateSources(fact)) dates.push({label,date:fact.date,...(label === 'Entrada en vigor' && sourcesFor(fact.evidenceIds).some(officialBoe) ? {verifiedInBoe:true} : {})});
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
  const dates = (change.milestones ?? []).filter(m => m.kind !== 'approval' && sourcesFor(m.references).length > 0).map(m => ({
    label: m.kind === 'publication' ? 'Publicación' : m.kind === 'entryIntoForce' ? 'Entrada en vigor' : 'Derogación', date:m.date, ...(m.kind === 'entryIntoForce' && sourcesFor(m.references).some(officialBoe) ? {verifiedInBoe:true} : {}),
  }));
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
      return [{ ...item, effectSummary: subsidyEffect, note: subsidyEffect,
        dates: item.dates.map(date => date.label === 'Entrada en vigor' ? { ...date, label: 'Entrada en vigor general del decreto' } : date)
          .concat({ label: 'Aplicación del nuevo régimen del subsidio', date: '2024-11-01' }) }];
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
    return [{status:law.repealedOn?'repealed':'unknown',title:law.title,scope:'Instrumento vinculado al acto parlamentario',
      reviewedOn:congressFactsReviewedOn,dates:[{label:'Publicación en el BOE',date:law.publishedOn},...(law.repealedOn?[{label:'Derogación',date:law.repealedOn}]:[])],
      sources:readableSourceUrls([law.source,fact.resultSource]),note:fact.consequence,
      uncertainties:law.repealedOn?['El estado posterior de las medidas individualmente requiere revisar las normas que pudieron sustituirlas.']:['La decisión parlamentaria y la publicación no acreditan por sí solas la vigencia actual de cada artículo.']}];
  }
  return [pending('Medida sometida a votación', 'El recuento o el resultado parlamentario no acredita por sí solo la entrada en vigor, derogación ni el estado actual. Falta vincular evidencia jurídica suficiente.')];
}

export function voteLegalStatus(vote: CongressVote, inventory?: ParliamentaryInventory, catalog?: Catalog): LegalStatusItem[] {
  const items = existingVoteLegalStatus(vote,inventory,catalog);
  // A scoped pilot result must not displace a better documented status in later cuts.
  if (items.every(item=>item.status==='unknown')) {
    const reviewed = reviewedDossierPilotStatus(vote) ?? reviewedHistoricalDossierStatus(vote);
    if (reviewed) return [reviewed];
  }
  return items;
}
