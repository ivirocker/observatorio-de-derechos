import { count, date, identifier, text } from '../validation/fields.ts';
import { arrayOf, distinct, invalid, nullable, objectOf, oneOf, optional } from '../validation/schema.ts';
import { comparisonValue } from './comparison.ts';
import type { Infer, Schema } from '../validation/schema.ts';
import { dataVersion, evidenceSchema, ids, SCOPE_START } from './dataset.ts';
import { isRightsCategory, isSubcategory } from './rights-taxonomy.ts';

const requiredEvidence: Schema<string[]> = (value, path) => {
  const result = ids(value, path);
  return result.length ? result : invalid(path, 'falta evidencia identificable.');
};
const statement = objectOf({ text, evidenceIds: requiredEvidence });
const verification = objectOf({
  status: oneOf('verified', 'pending', 'ambiguous'),
  reviewedOn: date, evidenceIds: ids, uncertainties: arrayOf(text),
});
const category = objectOf({ categoryId: identifier, subcategoryIds: ids });
const chamber = oneOf('congress', 'senate');
const dateFact = objectOf({
  state: oneOf('known', 'pending', 'not-applicable', 'ambiguous'),
  date: nullable(date), evidenceIds: ids, reason: nullable(text),
});
const scopeEffect = objectOf({
  collectiveIds: ids, articleIds: ids, conditions: nullable(statement),
  before: nullable(statement), proposed: nullable(statement), resulting: nullable(statement),
  comparison: optional(objectOf({ before: comparisonValue, proposed: comparisonValue, resulting: nullable(comparisonValue), evidenceIds: requiredEvidence })),
  proposedDirection: oneOf('expansion', 'restriction', 'unchanged', 'mixed', 'undetermined'),
  materialEffect: oneOf('expansion', 'restriction', 'unchanged', 'mixed', 'undetermined', 'no-direct-effect'),
  evidenceIds: ids,
});
const milestone = objectOf({
  kind: oneOf('presentation', 'debate', 'vote', 'approval', 'publication', 'entry-into-force', 'modification', 'extension', 'suspension', 'repeal', 'expiry', 'withdrawal', 'lapse'),
  on: date, evidenceIds: requiredEvidence,
});

export const initiativeSchema = objectOf({
  id: identifier, officialTitle: text, title: text, summary: nullable(statement), description: nullable(statement),
  categories: arrayOf(category), collectiveIds: ids,
  chamber, legislature: identifier, dossier: text,
  type: oneOf('bill', 'member-bill', 'organic-law', 'ordinary-law', 'constitutional-reform', 'decree-law', 'ratification', 'repeal', 'amendment', 'whole-amendment', 'veto', 'non-legislative-motion', 'motion', 'extension', 'other'),
  binding: oneOf('binding', 'non-binding', 'procedural', 'unknown'),
  presented: dateFact, proposer: nullable(statement), proposerGroupIds: ids,
  outcome: oneOf('approved', 'rejected', 'pending', 'withdrawn', 'lapsed', 'other'),
  legalStatus: oneOf('not-enacted', 'in-force', 'partly-in-force', 'not-yet-effective', 'repealed', 'expired', 'unknown', 'not-applicable'),
  voteIds: ids, lawIds: ids, articleIds: ids, rightsIds: ids,
  before: nullable(statement), proposed: nullable(statement), resulting: nullable(statement),
  effects: arrayOf(scopeEffect),
  approval: dateFact, publication: dateFact, entryIntoForce: dateFact, repeal: dateFact, expiry: dateFact,
  jurisdiction: identifier, evidenceIds: ids, verification,
  chronology: arrayOf(milestone),
  corrections: arrayOf(objectOf({ on: date, reason: text, evidenceIds: requiredEvidence })),
});

const tallies = objectOf({
  cast: nullable(count), for: nullable(count), against: nullable(count),
  abstentions: nullable(count), other: nullable(count), notCast: nullable(count),
});
const breakdown = objectOf({ id: identifier, tallies, evidenceIds: requiredEvidence });
const partyBreakdown = objectOf({
  id: identifier, tallies, evidenceIds: requiredEvidence, affiliationEvidenceIds: requiredEvidence,
});
const sha256: Schema<string> = (value, path) => {
  const hash = text(value, path);
  return /^[a-f0-9]{64}$/.test(hash) ? hash : invalid(path, 'huella SHA-256 inválida.');
};
export const independentVoteSchema = objectOf({
  id: identifier, officialId: nullable(text), chamber, legislature: identifier,
  session: text, heldOn: date, number: nullable(text), dossier: nullable(text),
  initiativeIds: ids, subject: text,
  stage: oneOf('final', 'partial', 'procedural', 'ratification', 'return-amendment', 'veto', 'veto-override', 'repeal', 'other'),
  outcome: oneOf('approved', 'rejected', 'other', 'unknown'),
  forMeaning: nullable(statement), againstMeaning: nullable(statement),
  tallies, groups: arrayOf(breakdown), parties: arrayOf(partyBreakdown),
  individualAvailability: oneOf('not-available', 'pending-review', 'restricted', 'available'),
  individual: optional(arrayOf(objectOf({
    representativeId: identifier, name: text, groupId: nullable(identifier), partyId: nullable(identifier),
    direction: oneOf('for', 'against', 'abstentions', 'other', 'notCast'),
    evidenceIds: requiredEvidence, affiliationEvidenceIds: ids,
  }))),
  officialEvidenceId: identifier, retrievedOn: date, documentHash: nullable(sha256), verification,
});

const inventorySchema = objectOf({
  schemaVersion: oneOf(1), dataVersion, scopeStart: oneOf(SCOPE_START), reviewedOn: date,
  evidence: arrayOf(evidenceSchema), initiatives: arrayOf(initiativeSchema), votes: arrayOf(independentVoteSchema),
});

export type ParliamentaryInitiative = Infer<typeof initiativeSchema>;
export type IndependentVote = Infer<typeof independentVoteSchema>;
export type ParliamentaryInventory = Infer<typeof inventorySchema>;

function validateTallies(value: Infer<typeof tallies>, path: string): void {
  const parts = [value.for, value.against, value.abstentions, value.other];
  const known = parts.reduce<number>((sum, item) => sum + (item ?? 0), 0);
  if (!Number.isSafeInteger(known)) invalid(path, 'recuento fuera del intervalo seguro.');
  if (value.cast !== null && (known > value.cast || (parts.every((item) => item !== null) && known !== value.cast))) {
    invalid(path, 'recuento incompatible con los votos emitidos.');
  }
}

function validateDate(value: Infer<typeof dateFact>, reviewedOn: string, path: string): void {
  if (value.state === 'known') {
    if (value.date === null || !value.evidenceIds.length) invalid(path, 'fecha conocida sin evidencia.');
  } else if (value.date !== null || !value.reason) {
    invalid(path, 'fecha no acreditada: se requiere valor nulo y motivo.');
  }
  // Las entradas en vigor futuras pueden estar documentadas; la revisión no.
  if (!reviewedOn) invalid(path, 'falta fecha de revisión.');
}

export function parseParliamentaryInventory(value: unknown): ParliamentaryInventory {
  const result = inventorySchema(value, 'inventario parlamentario');
  const references = new Map(result.evidence.map((entry) => [entry.id, entry]));
  const initiatives = new Map(result.initiatives.map((entry) => [entry.id, entry]));
  const votes = new Map(result.votes.map((entry) => [entry.id, entry]));
  distinct(result.evidence, (entry) => entry.id, 'evidencias');
  distinct(result.initiatives, (entry) => entry.id, 'iniciativas');
  distinct(result.votes, (entry) => entry.id, 'votaciones');
  distinct(result.initiatives, (entry) => [entry.chamber, entry.legislature, entry.dossier].join('/'), 'expedientes');
  const officialVotes = result.votes.filter((entry) => entry.officialId !== null);
  distinct(officialVotes, (entry) => [entry.chamber, entry.legislature, entry.officialId].join('/'), 'identificadores oficiales de voto');
  const checkReferences = (idsToCheck: readonly string[], path: string) => {
    for (const id of idsToCheck) if (!references.has(id)) invalid(path, 'evidencia inexistente: ' + id);
  };
  const checkStatement = (entry: Infer<typeof statement> | null, path: string) => {
    if (entry) checkReferences(entry.evidenceIds, path);
  };
  const checkVerification = (entry: Infer<typeof verification>, path: string) => {
    checkReferences(entry.evidenceIds, path);
    if (entry.reviewedOn > result.reviewedOn) invalid(path, 'revisión posterior al corte.');
    if (entry.status === 'verified' && !entry.evidenceIds.length) invalid(path, 'verificación sin evidencia.');
    if (entry.status !== 'verified' && !entry.uncertainties.length) invalid(path, 'falta describir la incertidumbre.');
  };
  if (result.reviewedOn < SCOPE_START) invalid('corte', 'fuera del intervalo.');
  for (const source of result.evidence) {
    if (source.consultedOn > result.reviewedOn) invalid(source.id, 'consulta posterior al corte.');
  }
  for (const row of result.initiatives) {
    const path = row.id;
    checkVerification(row.verification, path);
    checkReferences(row.evidenceIds, path);
    distinct(row.categories, (entry) => entry.categoryId, path + '.categories');
    for (const entry of row.categories) {
      if (!isRightsCategory(entry.categoryId)) invalid(path, 'categoría desconocida.');
      for (const sub of entry.subcategoryIds) {
        if (!isSubcategory(entry.categoryId, sub)) invalid(path, 'subcategoría ajena a la categoría.');
      }
    }
    for (const fact of [row.presented, row.approval, row.publication, row.entryIntoForce, row.repeal, row.expiry]) {
      validateDate(fact, result.reviewedOn, path);
      checkReferences(fact.evidenceIds, path);
    }
    for (const entry of [row.summary, row.description, row.proposer, row.before, row.proposed, row.resulting]) checkStatement(entry, path);
    for (const effect of row.effects) {
      checkReferences(effect.evidenceIds, path);
      if (effect.comparison) checkReferences(effect.comparison.evidenceIds, path);
      for (const entry of [effect.conditions, effect.before, effect.proposed, effect.resulting]) checkStatement(entry, path);
      if (effect.materialEffect !== 'undetermined' && !effect.evidenceIds.length) invalid(path, 'efecto sin evidencia.');
      if ((row.legalStatus === 'not-enacted' || row.binding !== 'binding') &&
          ['expansion', 'restriction', 'mixed'].includes(effect.materialEffect)) {
        invalid(path, 'no se acredita un efecto material directo de la iniciativa.');
      }
    }
    for (const event of row.chronology) checkReferences(event.evidenceIds, path);
    for (const correction of row.corrections) {
      checkReferences(correction.evidenceIds, path);
      if (correction.on > result.reviewedOn) invalid(path, 'corrección posterior al corte.');
    }
    if (row.legalStatus === 'not-enacted' &&
        (row.entryIntoForce.state === 'known' || row.publication.state === 'known')) {
      invalid(path, 'iniciativa no promulgada con publicación o entrada en vigor.');
    }
    if (row.binding === 'non-binding' && ['in-force', 'partly-in-force', 'not-yet-effective'].includes(row.legalStatus)) invalid(path, 'iniciativa no vinculante registrada como norma.');
    for (const voteId of row.voteIds) {
      const vote = votes.get(voteId);
      if (!vote || !vote.initiativeIds.includes(row.id)) invalid(path, 'vínculo de votación no recíproco.');
    }
  }
  for (const row of result.votes) {
    const path = row.id;
    checkVerification(row.verification, path);
    const source = references.get(row.officialEvidenceId);
    if (!source || source.institution !== row.chamber) invalid(path, 'falta fuente de la cámara correspondiente.');
    if (row.heldOn < SCOPE_START || row.heldOn > result.reviewedOn || row.retrievedOn < row.heldOn || row.retrievedOn > result.reviewedOn) invalid(path, 'fechas de votación incompatibles.');
    validateTallies(row.tallies, path);
    distinct(row.groups, (entry) => entry.id, path + '.groups');
    distinct(row.parties, (entry) => entry.id, path + '.parties');
    for (const entry of [...row.groups, ...row.parties]) {
      validateTallies(entry.tallies, path);
      checkReferences(entry.evidenceIds, path);
    }
    for (const breakdown of [row.groups, row.parties]) {
      for (const key of ['cast', 'for', 'against', 'abstentions', 'other', 'notCast'] as const) {
        const total = row.tallies[key];
        const subtotal = breakdown.reduce((sum, entry) => sum + (entry.tallies[key] ?? 0), 0);
        if (!Number.isSafeInteger(subtotal) || (total !== null && subtotal > total)) {
          invalid(path, 'el desglose supera el total oficial.');
        }
      }
    }
    for (const entry of row.parties) checkReferences(entry.affiliationEvidenceIds, path);
    if (Boolean(row.individual?.length) !== (row.individualAvailability === 'available')) {
      invalid(path, 'el desglose nominal requiere un estado de reutilización compatible.');
    }
    const individuals = row.individual ?? [];
    distinct(individuals, ({ representativeId }) => representativeId, path + '.individual');
    for (const entry of individuals) {
      checkReferences(entry.evidenceIds, path);
      checkReferences(entry.affiliationEvidenceIds, path);
      if (entry.partyId && !entry.affiliationEvidenceIds.length) invalid(path, 'afiliación nominal sin evidencia fechada.');
    }
    for (const key of ['for', 'against', 'abstentions', 'other', 'notCast'] as const) {
      const total = row.tallies[key];
      if (total !== null && individuals.filter(({ direction }) => direction === key).length > total) {
        invalid(path, 'el recuento nominal supera el resultado oficial.');
      }
    }
    checkStatement(row.forMeaning, path);
    checkStatement(row.againstMeaning, path);
    if (row.verification.status === 'verified' && ['return-amendment', 'veto', 'veto-override', 'repeal'].includes(row.stage) &&
      (!row.forMeaning || !row.againstMeaning)) invalid(path, 'falta significado de los sentidos del voto.');
    for (const id of row.initiativeIds) {
      if (!initiatives.get(id)?.voteIds.includes(row.id)) invalid(path, 'vínculo de iniciativa no recíproco.');
    }
  }
  return result;
}
