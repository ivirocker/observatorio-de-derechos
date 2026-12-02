import type { Element } from '@xmldom/xmldom';
import { count, date, object, text } from '../../shared/validation/fields.ts';
import { extractBoeEntries } from '../legislation/boe-summary.ts';
import { createSourceClient, decoded, publicSourceUrl, SourceError, type SourceClient } from './http.ts';
import { optionalText, readJson, records } from './records.ts';
import { children, childValue, textParts, xmlRoot } from './xml.ts';

const origin = 'https://www.boe.es';
const root = origin + '/datosabiertos/api';
const consolidated = root + '/legislacion-consolidada';
const json = { accept: 'application/json', persistent: true };
const xml = { accept: 'application/xml', mediaTypes: ['application/xml', 'text/xml'], maxBytes: 16_000_000, persistent: true };

function boeId(value: unknown): string {
  const id = text(value, 'identificador BOE');
  if (!/^BOE-A-\d{4}-\d+$/.test(id)) throw new SourceError('format', 'Identificador de disposición BOE-A inválido.');
  return id;
}

function officialBoeLink(value: unknown): string | null {
  const link = optionalText(value);
  if (!link) return null;
  if (!['www.boe.es', 'boe.es'].includes(publicSourceUrl(link).hostname)) {
    throw new SourceError('format', 'Se esperaba un enlace oficial del BOE.');
  }
  return link;
}

function dayKey(day: string): string {
  return date(day, 'Fecha BOE').replaceAll('-', '');
}

function sourceDay(value: unknown, field: string): string | null {
  if (value === undefined || value === null || value === '') return null;
  const raw = text(value, field);
  if (!/^\d{8}$/.test(raw)) throw new SourceError('format', field + ' no contiene una fecha del BOE.');
  return date(raw.slice(0, 4) + '-' + raw.slice(4, 6) + '-' + raw.slice(6, 8), field);
}

function asArray(data: unknown, field: string, emptyAllowed = false): unknown[] {
  if (Array.isArray(data)) return data;
  if (emptyAllowed && (data === '' || data === null || data === undefined)) return [];
  throw new SourceError('format', 'Estructura BOE inválida en ' + field + '.');
}

function envelope(input: unknown): Record<string, unknown> {
  const response = object(input, 'respuesta del BOE');
  const status = object(response.status, 'estado del BOE');
  if (String(status.code) !== '200' || !Object.hasOwn(response, 'data')) {
    throw new SourceError('format', 'El BOE no confirmó el resultado de la consulta.');
  }
  return response;
}

function one(data: unknown, field: string): Record<string, unknown> {
  const rows = asArray(data, field);
  if (rows.length !== 1) throw new SourceError('format', 'El BOE no devolvió un único registro en ' + field + '.');
  return object(rows[0], field);
}

function label(value: unknown): { code: string | null; label: string | null } | null {
  if (!value) return null;
  const row = object(value, 'clasificación del BOE');
  return { code: optionalText(row.codigo), label: optionalText(row.texto) };
}

function metadataFields(row: Record<string, unknown>) {
  return {
    id: boeId(row.identificador),
    title: text(row.titulo, 'título oficial'),
    dispositionDate: sourceDay(row.fecha_disposicion, 'fecha de disposición'),
    publicationDate: sourceDay(row.fecha_publicacion, 'fecha de publicación'),
    effectiveDate: sourceDay(row.fecha_vigencia, 'fecha de vigencia'),
    repealDate: sourceDay(row.fecha_derogacion, 'fecha de derogación'),
    annulmentDate: sourceDay(row.fecha_anulacion, 'fecha de anulación'),
    sourceUpdatedAt: optionalText(row.fecha_actualizacion),
    diary: optionalText(row.diario),
    diaryNumber: optionalText(row.diario_numero),
    scope: label(row.ambito ?? row.origen_legislativo),
    department: label(row.departamento),
    rank: label(row.rango),
    repealStatus: optionalText(row.estatus_derogacion),
    annulmentStatus: optionalText(row.estatus_anulacion ?? row.judicialmente_anulada),
    exhaustedStatus: optionalText(row.vigencia_agotada),
    consolidationStatus: label(row.estado_consolidacion),
    eli: officialBoeLink(row.url_eli),
    consolidatedHtml: officialBoeLink(row.url_html_consolidada),
  };
}

function checkId(actual: string, expected: string) {
  if (actual !== expected) throw new SourceError('format', 'El identificador recibido no coincide con la disposición solicitada.');
}

function referenceRows(data: unknown, group: 'anteriores' | 'posteriores') {
  const itemKey = group === 'anteriores' ? 'anterior' : 'posterior';
  const conversions = asArray(data, group, true).flatMap((section) =>
    asArray(object(section, group)[itemKey], itemKey, true).map((value) => {
      const row = object(value, 'referencia del BOE');
      return { id: text(row.id_norma, 'referencia normativa'), relation: label(row.relacion), description: optionalText(row.texto) };
    }),
  );
  return records(conversions, (entry) => JSON.stringify([entry.id, entry.relation?.code, entry.description]));
}

function blockId(value: unknown): string {
  const key = text(value, 'identificador de bloque');
  if (!/^[\w.-]+$/.test(key) || key === '.' || key === '..') throw new SourceError('format', 'Identificador de bloque inválido.');
  return key;
}

function parseBlocks(elements: Element[]) {
  return records(elements.map((element) => {
    const versions = children(element, 'version').map((version) => ({
      modifyingId: boeId(version.getAttribute('id_norma')),
      publicationDate: sourceDay(version.getAttribute('fecha_publicacion'), 'publicación de la redacción'),
      effectiveDate: sourceDay(version.getAttribute('fecha_vigencia'), 'vigencia de la redacción'),
      expirationDate: sourceDay(version.getAttribute('fecha_caducidad'), 'caducidad de la redacción'),
      ...textParts(version),
    }));
    if (!versions.length) throw new SourceError('format', 'El bloque no contiene redacciones.');
    return {
      id: blockId(element.getAttribute('id')),
      type: optionalText(element.getAttribute('tipo')),
      title: optionalText(element.getAttribute('titulo')),
      versions: records(versions, (entry) => JSON.stringify([entry.modifyingId, entry.publicationDate, entry.effectiveDate])),
    };
  }), (entry) => entry.id);
}

function verifyXmlEnvelope(root: Element): Element {
  const status = children(root, 'status')[0];
  const data = children(root, 'data')[0];
  if (!status || childValue(status, 'code') !== '200' || !data) {
    throw new SourceError('format', 'El BOE no confirmó la consulta XML.');
  }
  return data;
}

function originalMetadata(root: Element) {
  const element = children(root, 'metadatos')[0];
  if (!element) throw new SourceError('format', 'La publicación original no contiene metadatos.');
  const fields: Record<string, unknown> = {};
  for (const child of children(element)) {
    const code = child.getAttribute('codigo');
    fields[child.tagName] = code && ['origen_legislativo', 'departamento', 'rango', 'estado_consolidacion'].includes(child.tagName)
      ? { codigo: code, texto: child.textContent?.trim() }
      : child.textContent?.trim();
  }
  fields.fecha_actualizacion = root.getAttribute('fecha_actualizacion');
  return metadataFields(fields);
}

export function createBoeConnector(client: SourceClient = createSourceClient()) {
  const resource = (id: string) => consolidated + '/id/' + boeId(id);
  async function getJson<T>(url: string, parse: (data: unknown) => T) {
    return decoded(await client.get(url, json), (bytes) => parse(envelope(readJson(bytes))));
  }

  async function summary(day: string) {
    const key = dayKey(day);
    return getJson(root + '/boe/sumario/' + key, (input) => {
      const data = object(object(input, 'respuesta').data, 'datos del sumario');
      const metadata = object(object(data.sumario, 'sumario').metadatos, 'metadatos del sumario');
      if (metadata.fecha_publicacion !== key) throw new SourceError('format', 'La fecha del sumario no coincide con la consulta.');
      return extractBoeEntries(input);
    });
  }

  return {
    summary,
    async list(from: string, to: string, offset = 0, limit = 20) {
      const first = dayKey(from);
      const last = dayKey(to);
      count(offset, 'desplazamiento');
      if (first > last || count(limit, 'límite') < 1 || limit > 50) {
        throw new SourceError('format', 'Se requiere un intervalo ordenado y un límite de 1 a 50.');
      }
      const parameters = new URLSearchParams({ from: first, to: last, offset: String(offset), limit: String(limit) });
      return getJson(consolidated + '?' + parameters, (input) =>
        records(asArray(object(input, 'lista del BOE').data, 'disposiciones', true)
          .map((value) => metadataFields(object(value, 'disposición'))), (entry) => entry.id),
      );
    },
    async metadata(id: string) {
      return getJson(resource(id) + '/metadatos', (input) => {
        const data = metadataFields(one(object(input, 'metadatos').data, 'metadatos'));
        checkId(data.id, id);
        return data;
      });
    },
    async analysis(id: string) {
      return getJson(resource(id) + '/analisis', (input) => {
        const row = one(object(input, 'análisis BOE').data, 'análisis normativo');
        const references = row.referencias ? object(row.referencias, 'referencias BOE') : {};
        const subjects = asArray(row.materias, 'materias', true)
          .map((item) => label(object(item, 'materia').materia))
          .filter((item) => item !== null);
        return { id, subjects: records(subjects, (item) => item.code ?? item.label ?? ''), previous: referenceRows(references.anteriores, 'anteriores'), following: referenceRows(references.posteriores, 'posteriores') };
      });
    },
    async index(id: string) {
      return getJson(resource(id) + '/texto/indice', (input) => {
        const row = one(object(input, 'índice BOE').data, 'índice de bloques');
        return records(asArray(row.bloque, 'bloques').map((value) => {
          const block = object(value, 'bloque');
          return { id: blockId(block.id), title: optionalText(block.titulo),
            updatedDate: sourceDay(block.fecha_actualizacion, 'actualización del bloque'), url: officialBoeLink(block.url) };
        }), (entry) => entry.id);
      });
    },
    async text(id: string) {
      return decoded(await client.get(resource(id) + '/texto', xml), (bytes) => {
        const data = verifyXmlEnvelope(xmlRoot(bytes, 'response'));
        const document = children(data, 'texto')[0];
        if (!document) throw new SourceError('format', 'La disposición no contiene un texto consolidado.');
        return { id, blocks: parseBlocks(children(document, 'bloque')) };
      });
    },
    async block(id: string, key: string) {
      return decoded(await client.get(resource(id) + '/texto/bloque/' + blockId(key), xml), (bytes) => {
        const data = verifyXmlEnvelope(xmlRoot(bytes, 'response'));
        const blocks = parseBlocks(children(data, 'bloque'));
        if (blocks.length !== 1 || blocks[0]?.id !== key) throw new SourceError('format', 'El bloque recibido no coincide con el solicitado.');
        return { id, block: blocks[0] };
      });
    },
    async original(day: string, id: string) {
      boeId(id);
      const { source: summarySource, data } = await summary(day);
      const entry = data.find((item) => item.id === id);
      const url = officialBoeLink(entry?.original.xml);
      if (!entry || !url) throw new SourceError('format', 'El sumario indicado no enlaza el XML original de ' + id + '.');
      return decoded(await client.get(url, xml), (bytes) => {
        const document = xmlRoot(bytes, 'documento');
        const metadata = originalMetadata(document);
        checkId(metadata.id, id);
        if (metadata.publicationDate !== day) throw new SourceError('format', 'La fecha del XML original no coincide con el sumario.');
        const publication = children(document, 'texto')[0];
        if (!publication) throw new SourceError('format', 'La publicación original no contiene texto.');
        return { metadata, original: entry.original, summarySource, ...textParts(publication) };
      });
    },
  };
}
