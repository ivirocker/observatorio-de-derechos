import type { Change, Effect, Evidence, Manifest, Release, Statement, Vote } from '../model/catalog.ts';
import { count, date, identifier, list, object, text } from './fields.ts';

const evidenceHosts = new Set(['www.boe.es', 'boe.es', 'www.congreso.es', 'www.senado.es']);

function references(value: unknown, field: string): string[] {
  const ids = list(value, field).map((id) => identifier(id, field));
  if (ids.length === 0 || new Set(ids).size !== ids.length) {
    throw new Error(field + ' requiere referencias únicas.');
  }
  return ids;
}

function statement(value: unknown, field: string): Statement {
  const item = object(value, field);
  return { text: text(item.text, field + '.text'), references: references(item.references, field + '.references') };
}

function effect(value: unknown): Effect {
  const item = object(value, 'efecto');
  if (item.direction !== 'ampliación' && item.direction !== 'restricción') {
    throw new Error('Dirección de efecto desconocida.');
  }
  return { ...statement(item, 'efecto'), direction: item.direction };
}

function evidence(value: unknown): Evidence {
  const item = object(value, 'evidencia');
  const url = new URL(text(item.url, 'evidencia.url'));
  if (url.protocol !== 'https:' || !evidenceHosts.has(url.hostname) || url.username || url.password || url.port) {
    throw new Error('La evidencia debe enlazar a una fuente oficial autorizada.');
  }
  return {
    id: identifier(item.id, 'evidencia.id'),
    institution: text(item.institution, 'evidencia.institution'),
    title: text(item.title, 'evidencia.title'),
    url: url.href,
    locator: text(item.locator, 'evidencia.locator'),
  };
}

function vote(value: unknown): Vote {
  const item = object(value, 'votación');
  const total = count(item.total, 'votación.total');
  const yes = count(item.for, 'votación.for');
  const no = count(item.against, 'votación.against');
  const abstentions = item.abstentions === null ? null : count(item.abstentions, 'votación.abstentions');
  if (yes + no + (abstentions ?? 0) > total) throw new Error('El desglose de votación excede el total.');
  return {
    chamber: text(item.chamber, 'votación.chamber'),
    date: date(item.date, 'votación.date'),
    total, for: yes, against: no, abstentions,
    reference: identifier(item.reference, 'votación.reference'),
  };
}

function change(value: unknown, manifest: Manifest): Change {
  const item = object(value, 'cambio');
  if (item.verification !== 'verificado-documentalmente') throw new Error('Nivel de verificación no admitido.');
  const result: Change = {
    id: identifier(item.id, 'cambio.id'),
    title: text(item.title, 'cambio.title'),
    summary: text(item.summary, 'cambio.summary'),
    category: text(item.category, 'cambio.category'),
    collectives: list(item.collectives, 'cambio.collectives').map((entry) => text(entry, 'colectivo')),
    legalReference: text(item.legalReference, 'cambio.legalReference'),
    affectedArticles: list(item.affectedArticles, 'cambio.affectedArticles').map((entry) => text(entry, 'artículo')),
    jurisdiction: text(item.jurisdiction, 'cambio.jurisdiction'),
    responsibleInstitution: text(item.responsibleInstitution, 'cambio.responsibleInstitution'),
    approvedOn: date(item.approvedOn, 'cambio.approvedOn'),
    publishedOn: date(item.publishedOn, 'cambio.publishedOn'),
    effectiveOn: date(item.effectiveOn, 'cambio.effectiveOn'),
    reviewedOn: date(item.reviewedOn, 'cambio.reviewedOn'),
    verification: item.verification,
    validity: text(item.validity, 'cambio.validity'),
    before: statement(item.before, 'situación anterior'),
    after: statement(item.after, 'situación posterior'),
    impactEffects: list(item.impactEffects, 'cambio.impactEffects').map(effect),
    impactNote: text(item.impactNote, 'cambio.impactNote'),
    votes: list(item.votes, 'cambio.votes').map(vote),
    references: references(item.references, 'cambio.references'),
  };
  if (
    (result.publishedOn < manifest.scopeStart && result.effectiveOn < manifest.scopeStart) ||
    result.publishedOn > result.reviewedOn || result.reviewedOn > manifest.reviewedOn
  ) {
    throw new Error('Las fechas del cambio no corresponden a su ventana de revisión.');
  }
  return result;
}

export function parseManifest(value: unknown): Manifest {
  const item = object(value, 'manifiesto');
  if (item.schemaVersion !== 1 || item.coverage !== 'pilot') throw new Error('Manifiesto no compatible.');
  const dataVersion = text(item.dataVersion, 'manifiesto.dataVersion');
  if (!/^\d{4}-\d{2}-\d{2}\.[1-9]\d*$/.test(dataVersion)) throw new Error('Versión de datos inválida.');
  const reviewedOn = date(item.reviewedOn, 'manifiesto.reviewedOn');
  const scopeStart = date(item.scopeStart, 'manifiesto.scopeStart');
  if (scopeStart !== '2020-01-01' || reviewedOn < scopeStart) {
    throw new Error('Ventana de datos inválida.');
  }
  return { schemaVersion: 1, dataVersion, scopeStart, reviewedOn, coverage: item.coverage };
}

function assertUnique(ids: string[], label: string) {
  if (new Set(ids).size !== ids.length) throw new Error('Identificadores duplicados en ' + label + '.');
}

export function parseRelease(value: unknown, manifest: Manifest): Release {
  const item = object(value, 'corte');
  if (item.schemaVersion !== manifest.schemaVersion || item.dataVersion !== manifest.dataVersion) {
    throw new Error('El corte y el manifiesto tienen versiones distintas.');
  }

  const sources = list(item.evidence, 'corte.evidence').map(evidence);
  const changes = list(item.changes, 'corte.changes').map((item) => change(item, manifest));
  assertUnique(sources.map(({ id }) => id), 'evidencias');
  assertUnique(changes.map(({ id }) => id), 'cambios');
  const sourceIds = new Set(sources.map(({ id }) => id));

  for (const entry of changes) {
    const referenced = new Set(entry.references);
    const claims = [
      ...entry.before.references,
      ...entry.after.references,
      ...entry.impactEffects.flatMap(({ references }) => references),
      ...entry.votes.map(({ reference }) => reference),
    ];
    if (entry.references.some((id) => !sourceIds.has(id)) || claims.some((id) => !referenced.has(id))) {
      throw new Error('Referencia sin evidencia en ' + entry.id + '.');
    }
  }
  return { schemaVersion: 1, dataVersion: manifest.dataVersion, evidence: sources, changes };
}
