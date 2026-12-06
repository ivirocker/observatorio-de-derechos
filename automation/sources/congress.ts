import { readFile, stat } from 'node:fs/promises';
import { count, date, object, text } from '../../shared/validation/fields.ts';
import { createSourceClient, publicSourceUrl, referenceFor, SourceError, type SourceClient } from './http.ts';
import { optionalText, readJson, records } from './records.ts';
import type { CongressRegisterVote } from '../../shared/data/congress-register.ts';

const congressHosts = ['www.congreso.es', 'congreso.es'];
const voteOptions = { accept: 'application/json', maxBytes: 2_000_000, persistent: true, historicalVoteOnly: true };
const initiativeOptions = { accept: 'application/json', maxBytes: 8_000_000 };
const pdfOptions = { accept: 'application/pdf', maxBytes: 12_000_000, persistent: true, historicalVoteOnly: true };

function congressUrl(address: string): URL {
  const url = publicSourceUrl(address);
  if (!congressHosts.includes(url.hostname)) throw new SourceError('format', 'Se requiere una dirección oficial del Congreso.');
  return url;
}

function voteLocation(address: string) {
  const url = congressUrl(address);
  const match = /^\/webpublica\/opendata\/votaciones\/Leg(\d+)\/Sesion(\d+)\/(\d{8})\/Votacion(\d+)\/VOT_\d+\.json$/i.exec(url.pathname);
  if (!match || url.search || url.hash) {
    throw new SourceError('format', 'Usa la URL original del fichero JSON enlazado desde Votaciones del Congreso.');
  }
  const [, legislature, session, day, number] = match;
  const eventDate = date((day ?? '').replace(/^(\d{4})(\d{2})(\d{2})$/, '$1-$2-$3'), 'fecha de la ruta');
  return { legislature: Number(legislature), session: Number(session), number: Number(number), date: eventDate };
}

function initiativeLocation(address: string) {
  const url = congressUrl(address);
  const match = /^\/webpublica\/opendata\/iniciativas\/(PropuestasDeReforma|ProyectosDeLey|ProposicionesDeLey)__\d{14}\.json$/.exec(url.pathname);
  if (!match || url.search || url.hash) {
    throw new SourceError('format', 'Usa el enlace JSON de propuestas de reforma, proyectos o proposiciones de ley del catálogo del Congreso.');
  }
  return match[1];
}

function congressLinks(value: unknown): string[] {
  const links = optionalText(value)?.split(/\s+/) ?? [];
  for (const link of links) congressUrl(link);
  return [...new Set(links)];
}

function parseInitiatives(input: unknown) {
  if (!Array.isArray(input)) throw new SourceError('format', 'La exportación oficial debe contener una lista de expedientes.');
  return records(input.map((value) => {
    const row = object(value, 'expediente parlamentario');
    const legislature = Number(/^Leg\.(\d+)$/.exec(text(row.LEGISLATURA, 'legislatura oficial'))?.[1]);
    const dossier = text(row.NUMEXPEDIENTE, 'número de expediente');
    if (!Number.isSafeInteger(legislature) || legislature < 1 || !/^\d{3}\/\d{6}\/\d{4}$/.test(dossier)) {
      throw new SourceError('format', 'Identificación de expediente parlamentario inválida.');
    }
    const filed = optionalText(row.FECHAPRESENTACION);
    const qualified = optionalText(row.FECHACALIFICACION);
    return {
      id: 'congreso-' + legislature + '-' + dossier.replaceAll('/', '-'),
      kind: 'initiative' as const,
      legislature,
      dossier,
      type: text(row.TIPO, 'tipo de iniciativa'),
      title: text(row.OBJETO, 'objeto de la iniciativa'),
      filedOn: filed === null ? null : congressDate(filed),
      qualifiedOn: qualified === null ? null : congressDate(qualified),
      state: optionalText(row.SITUACIONACTUAL),
      outcome: optionalText(row.RESULTADOTRAMITACION),
      proceedings: optionalText(row.TRAMITACIONSEGUIDA),
      references: { bocg: congressLinks(row.ENLACESBOCG), sessionRecords: congressLinks(row.ENLACESDS) },
    };
  }), (event) => event.id);
}

function congressDate(value: unknown): string {
  const raw = text(value, 'fecha de votación');
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(raw);
  if (!match) return date(raw, 'fecha de votación');
  const [, day, month, year] = match;
  return date([year, month?.padStart(2, '0'), day?.padStart(2, '0')].join('-'), 'fecha de votación');
}

function sourceNumber(value: unknown, field: string): number | null {
  if (value === undefined || value === null || value === '') return null;
  return count(typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : value, field);
}

function totals(fields: { present?: unknown; cast: unknown; yes: unknown; against: unknown; abstentions: unknown; notVoting: unknown }) {
  const result = {
    present: sourceNumber(fields.present, 'presentes'),
    cast: sourceNumber(fields.cast, 'votos emitidos'),
    yes: sourceNumber(fields.yes, 'votos a favor'),
    against: sourceNumber(fields.against, 'votos en contra'),
    abstentions: sourceNumber(fields.abstentions, 'abstenciones'),
    notVoting: sourceNumber(fields.notVoting, 'no votaron'),
  };
  if (Object.values(result).every((item) => item === null)) throw new SourceError('format', 'La fuente no aporta cifras de votación.');
  const knownSum = (result.yes ?? 0) + (result.against ?? 0) + (result.abstentions ?? 0);
  if (result.present !== null && knownSum > result.present) {
    throw new SourceError('format', 'El desglose supera la cifra oficial de presentes.');
  }
  if (result.cast !== null) {
    const complete = [result.yes, result.against, result.abstentions].every((item) => item !== null);
    if (knownSum > result.cast || (complete && knownSum !== result.cast)) {
      throw new SourceError('format', 'El desglose no concuerda con los votos emitidos.');
    }
  }
  return result;
}

function groupTotals(input: unknown, official: ReturnType<typeof totals> | null): CongressRegisterVote['groups'] {
  const rows = Array.isArray(input) ? input : input && typeof input === 'object' && 'votacion' in input ? input.votacion : null;
  if (!Array.isArray(rows) || rows.length === 0 || !official) return [];
  const groups = new Map<string, { for: number; against: number; abstentions: number }>();
  const counted = { for: 0, against: 0, abstentions: 0 };
  for (const raw of rows) {
    if (!raw || typeof raw !== 'object') return [];
    const label = typeof raw.grupo === 'string' ? raw.grupo.trim().replace(/\s+/g, ' ') : null;
    const direction = typeof raw.voto === 'string' ? raw.voto.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '') : '';
    const key = direction === 'si' ? 'for' : direction === 'no' ? 'against' : direction === 'abstencion' ? 'abstentions' : undefined;
    if (['no vota', 'no votan', 'no-vota', 'no emitido', 'ausente'].includes(direction)) continue;
    if (!key || label === null) return [];
    const group = label || 'Grupo sin identificar';
    const row = groups.get(group) ?? { for: 0, against: 0, abstentions: 0 };
    row[key] += 1;
    counted[key] += 1;
    groups.set(group, row);
  }
  if (counted.for !== official.yes || counted.against !== official.against || counted.abstentions !== official.abstentions) return [];
  return [...groups].map(([label, tallies]) => ({ label, tallies }));
}

// A complete nominal roll includes absences. Votes alone never determine representation.
export function groupRepresentation(input: unknown, official: ReturnType<typeof totals> | null,
  groups: CongressRegisterVote['groups']): CongressRegisterVote['representation'] {
  const rows = Array.isArray(input) ? input : input && typeof input === 'object' && 'votacion' in input ? input.votacion : null;
  if (!Array.isArray(rows) || !groups.length || !official || official.present === null || official.notVoting === null ||
      official.yes === null || official.against === null || official.abstentions === null ||
      official.present !== official.yes + official.against + official.abstentions ||
      rows.length !== official.present + official.notVoting || rows.length > 350) return;
  const deputies = new Set<string>();
  const seats = new Map<string, number>();
  let absent = 0;
  for (const row of rows) {
    if (!row || typeof row !== 'object' || typeof row.diputado !== 'string' || typeof row.grupo !== 'string' ||
        typeof row.voto !== 'string') return;
    const deputy = row.diputado.trim().replace(/\s+/g, ' ').toLowerCase();
    if (!deputy || deputies.has(deputy)) return;
    deputies.add(deputy);
    const group = row.grupo.trim().replace(/\s+/g, ' ');
    const vote = row.voto.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
    if (['no vota', 'no votan', 'no-vota', 'no emitido', 'ausente'].includes(vote)) absent++;
    if (group) seats.set(group, (seats.get(group) ?? 0) + 1);
  }
  if (absent !== official.notVoting || !seats.size) return;
  return [...seats].map(([label, seats]) => ({ label, seats })).sort((a, b) => a.label.localeCompare(b.label, 'es'));
}

function parseVote(input: unknown, expected: ReturnType<typeof voteLocation>) {
  const row = object(input, 'respuesta de votación');
  const data = Object.hasOwn(row, 'data') ? object(row.data, 'datos de votación') : row;
  const information = object(data.informacion, 'información de votación');
  const official = object(data.totales, 'totales de votación');
  const date = congressDate(information.fecha);
  const session = sourceNumber(information.sesion, 'sesión');
  const number = sourceNumber(information.numeroVotacion, 'número de votación');
  if (date !== expected.date || session !== expected.session || number !== expected.number) {
    throw new SourceError('format', 'La fecha, sesión o número de votación no coincide con la URL oficial.');
  }
  const heading = optionalText(information.titulo);
  const subject = optionalText(information.textoExpediente);
  const title = subject ?? text(heading, 'título de la votación');
  const assent = optionalText(official.asentimiento);
  const hasNumbers = [official.presentes, official.afavor, official.enContra, official.abstenciones, official.noVotan]
    .some((value) => value !== undefined && value !== null && value !== '');
  const byAssent = assent?.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '') === 'si';
  const tallies = !hasNumbers && byAssent ? null : totals({
    present: official.presentes, cast: null, yes: official.afavor, against: official.enContra, abstentions: official.abstenciones, notVoting: official.noVotan,
  });
  const groups = groupTotals(data.votaciones, tallies);
  const representation = groupRepresentation(data.votaciones, tallies, groups);
  return {
    id: 'congreso-' + expected.legislature + '-s' + session + '-v' + number,
    kind: 'vote' as const,
    date,
    legislature: expected.legislature,
    session,
    number,
    title,
    subject,
    heading,
    subgroup: [optionalText(information.tituloSubGrupo), optionalText(information.textoSubGrupo)].filter((value) => value !== null),
    assent,
    byAssent,
    totals: tallies,
    groups, ...(representation ? { representation } : {}),
  };
}

function pdfLocation(address: string): URL {
  const url = congressUrl(address);
  if (!/^\/(docu\/tramit|public_oficiales|webpublica\/opendata\/votaciones)\/.+\.pdf$/i.test(url.pathname) || url.search) {
    throw new SourceError('format', 'Usa la URL de un acta, publicación oficial o ficha de votación PDF del Congreso.');
  }
  return url;
}

export function parseCongressActivity(input: unknown) {
  const { entries } = object(input, 'lote de actividad');
  if (!Array.isArray(entries) || !entries.length || entries.length > 200) {
    throw new SourceError('format', 'El lote de actividad debe contener entre 1 y 200 registros.');
  }
  return records(entries.map((value) => {
    const row = object(value, 'actividad parlamentaria');
    const kind = row.kind;
    if (kind !== 'initiative' && kind !== 'intervention' && kind !== 'session' && kind !== 'vote') {
      throw new SourceError('format', 'Tipo de actividad parlamentaria inválido.');
    }
    const evidence = object(row.evidence, 'evidencia original');
    const url = text(evidence.url, 'URL oficial de la evidencia');
    congressUrl(url);
    const locator = text(evidence.locator, 'localizador de la evidencia');
    const sha256 = evidence.sha256 == null ? null : text(evidence.sha256, 'SHA-256 de la evidencia');
    if (sha256 !== null && !/^[a-f0-9]{64}$/.test(sha256)) {
      throw new SourceError('format', 'La huella de la evidencia debe ser un SHA-256 hexadecimal.');
    }
    const consultedOn = date(evidence.consultedOn, 'fecha de consulta oficial');
    const eventDate = date(row.date, 'fecha de la actividad');
    if (consultedOn < eventDate) throw new SourceError('format', 'La consulta de evidencia es anterior a la actividad.');
    const legislature = count(row.legislature, 'legislatura');
    const title = text(row.title, 'asunto de la actividad');
    const reference = text(row.reference, 'referencia del acto');
    if (!legislature || !/^[a-z0-9][a-z0-9./-]{0,119}$/i.test(reference)) {
      throw new SourceError('format', 'Identifica la legislatura y el acto con una referencia estable.');
    }
    if (kind !== 'vote' && row.totals != null) {
      throw new SourceError('format', 'Los resultados corresponden únicamente a votaciones.');
    }
    const supplied = row.totals == null ? null : object(row.totals, 'totales transcritos');
    return {
      id: ['congreso', legislature, eventDate, kind, reference.toLowerCase()].join(':'),
      kind, date: eventDate, legislature, title, reference,
      dossier: optionalText(row.dossier), stage: optionalText(row.stage),
      totals: supplied && totals({ present: supplied.present, cast: supplied.cast, yes: supplied.yes, against: supplied.against,
        abstentions: supplied.abstentions, notVoting: supplied.notVoting }),
      evidence: { url, locator, consultedOn, sha256 },
      status: 'pending-review' as const,
    };
  }), (event) => event.id);
}

async function localDocument(path: string, maxSize: number): Promise<Uint8Array> {
  const file = await stat(path);
  if (!file.isFile() || file.size === 0 || file.size > maxSize) {
    throw new SourceError('limit', 'El fichero local está vacío o supera el límite de tamaño.');
  }
  const bytes = await readFile(path);
  if (bytes.byteLength > maxSize) throw new SourceError('limit', 'El fichero local supera el límite de tamaño.');
  return bytes;
}

export function createCongressConnector(client: SourceClient = createSourceClient()) {
  async function load(address: string, options: { accept: string; maxBytes: number }, file?: string) {
    const downloaded = file === undefined ? await client.get(address, options) : null;
    const bytes = downloaded?.bytes ?? await localDocument(file ?? '', options.maxBytes);
    return {
      method: downloaded ? 'official-download' : 'local-import',
      originalUrl: address,
      source: downloaded?.source ?? referenceFor(address, options.accept, bytes),
      bytes,
    };
  }
  async function document(address: string, file?: string) {
    pdfLocation(address);
    const { bytes, ...provenance } = await load(address, pdfOptions, file);
    if (Buffer.from(bytes.subarray(0, 5)).toString('ascii') !== '%PDF-') {
      throw new SourceError('format', 'El recurso proporcionado no contiene un PDF.');
    }
    return { ...provenance, size: bytes.byteLength };
  }

  return {
    async vote(address: string, file?: string) {
      const expected = voteLocation(address);
      const { bytes, ...provenance } = await load(address, voteOptions, file);
      return { ...provenance, data: parseVote(readJson(bytes), expected) };
    },
    async initiatives(address: string, file?: string) {
      const exportType = initiativeLocation(address);
      const { bytes, ...provenance } = await load(address, initiativeOptions, file);
      return { ...provenance, exportType, data: parseInitiatives(readJson(bytes)) };
    },
    async activity(path: string, checkPdfs = false) {
      const bytes = await localDocument(path, voteOptions.maxBytes);
      const data = parseCongressActivity(readJson(bytes));
      if (!checkPdfs) return { method: 'editorial-transcription', data };
      const addresses = [...new Set(data.filter((entry) => entry.evidence.sha256).map((entry) => entry.evidence.url))];
      if (!addresses.length) throw new SourceError('format', 'Indica al menos una huella de PDF antes de solicitar el cotejo.');
      const documents = await Promise.all(addresses.map((address) => document(address)));
      const hashes = new Map(documents.map((result) => [result.originalUrl, result.source.sha256]));
      if (data.some(({ evidence }) => evidence.sha256 && evidence.sha256 !== hashes.get(evidence.url))) {
        throw new SourceError('format', 'Un PDF oficial difiere de la huella registrada en el lote.');
      }
      return { method: 'editorial-transcription', data, matchedDocuments: documents };
    },
    document,
  };
}
