import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, stat, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export interface SourceReference {
  url: string;
  consultedAt: string;
  mediaType: string;
  sha256: string;
}

export interface SourceOptions {
  accept: string;
  mediaTypes?: readonly string[];
  maxBytes?: number;
  ttlMs?: number;
  persistent?: boolean;
  historicalVoteOnly?: boolean;
}

export interface SourceDocument {
  source: SourceReference;
  bytes: Uint8Array;
}

export interface SourceResult<T> {
  source: SourceReference;
  data: T;
}

export class SourceError extends Error {
  readonly category: 'http' | 'network' | 'format' | 'limit';
  readonly status?: number;

  constructor(category: SourceError['category'], message: string, status?: number) {
    super(message);
    this.name = 'SourceError';
    this.category = category;
    this.status = status;
  }
}

interface ClientSettings {
  request?: typeof fetch;
  now?: () => number;
  wait?: (duration: number) => Promise<void>;
  minIntervalMs?: number;
  maxRequests?: number;
  attempts?: number;
  timeoutMs?: number;
  cacheDirectory?: string;
  fresh?: boolean;
}

const retryableStatus = new Set([408, 429, 500, 502, 503, 504]);
const maxRetryDelayMs = 15_000;
const officialHosts = new Set(['www.boe.es', 'boe.es', 'www.congreso.es', 'congreso.es', 'www.senado.es', 'senado.es']);
const defaultWait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const digest = (body: Uint8Array | string) => createHash('sha256').update(body).digest('hex');

/** Only public official source documents, never editorial drafts or credentials. */
export function sharedSourceCacheDirectory(): string | undefined {
  return process.env.OBSERVATORIO_SOURCE_CACHE === '1'
    ? fileURLToPath(new URL('../../local/source-cache/', import.meta.url)) : undefined;
}

export function historicalVoteDocument(url: URL, now: number): boolean {
  if (url.protocol !== 'https:' || !['www.congreso.es', 'congreso.es'].includes(url.hostname) || url.search || url.username || url.password || url.port) return false;
  const match = /^\/webpublica\/opendata\/votaciones\/Leg\d+\/Sesion\d+\/(\d{4})(\d{2})(\d{2})\/Votacion\d+\/VOT_\d+\.(?:json|pdf)$/i.exec(url.pathname);
  if (!match) return false;
  const day = match.slice(1).join('-');
  const timestamp = Date.parse(day + 'T00:00:00Z');
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === day &&
    now - timestamp >= 15 * 86_400_000;
}

export function publicSourceUrl(value: string): URL {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new SourceError('format', 'La referencia de la fuente no contiene una URL válida.');
  }
  if (url.protocol !== 'https:' || !officialHosts.has(url.hostname) || url.username || url.password || url.port) {
    throw new SourceError('format', 'Se requiere una URL HTTPS oficial del BOE, el Congreso o el Senado.');
  }
  return url;
}

function allowedMedia(media: string, options: SourceOptions): boolean {
  return (options.mediaTypes ?? [options.accept]).includes(media);
}

function current(document: SourceDocument, url: string, options: SourceOptions, now: number): boolean {
  const age = now - Date.parse(document.source.consultedAt);
  return age >= 0 && age < (options.ttlMs ?? 24 * 60 * 60 * 1000) && document.source.url === url &&
    allowedMedia(document.source.mediaType, options) && document.bytes.byteLength <= (options.maxBytes ?? 8_000_000);
}

interface StoredDocument { source: SourceReference; body: string }

async function readCached(file: string, url: string, options: SourceOptions, now: number): Promise<SourceDocument | undefined> {
  try {
    const maxLength = Math.ceil((options.maxBytes ?? 8_000_000) * 4 / 3) + 4;
    const entry = await stat(file);
    if (!entry.isFile() || entry.size > maxLength + 8192) return;
    const cached = JSON.parse(await readFile(file, 'utf8')) as Partial<StoredDocument>;
    if (typeof cached.body !== 'string' || !cached.source ||
      cached.body.length > maxLength) return;
    const raw = Buffer.from(cached.body, 'base64');
    if (raw.toString('base64') !== cached.body) return;
    const bytes = new Uint8Array(raw.buffer, raw.byteOffset, raw.byteLength);
    const document = { source: cached.source, bytes };
    if (current(document, url, options, now) && digest(bytes) === cached.source.sha256) return document;
  } catch {
    // Una caché ausente o dañada nunca sustituye una consulta a la fuente.
  }
}

async function writeCached(directory: string, file: string, document: SourceDocument): Promise<void> {
  const temporary = file + '.' + randomUUID() + '.tmp';
  await mkdir(directory, { recursive: true });
  try {
    const value: StoredDocument = { source: document.source, body: Buffer.from(document.bytes).toString('base64') };
    await writeFile(temporary, JSON.stringify(value), 'utf8');
    await rename(temporary, file);
  } finally {
    await unlink(temporary).catch(() => undefined);
  }
}

export function retryDelay(value: string | null, now: number, attempt: number): number {
  if (!value) return 500 * (2 ** attempt);
  if (/^\d+$/.test(value.trim())) return Number(value) * 1000;
  const timestamp = Date.parse(value);
  return Number.isNaN(timestamp) ? 500 * (2 ** attempt) : Math.max(0, timestamp - now);
}

export async function bodyWithin(response: Response, limit: number): Promise<Uint8Array> {
  const reader = response.body?.getReader();
  if (!reader) throw new SourceError('format', 'La fuente devolvió una respuesta sin contenido.');
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    const claimed = response.headers.get('content-length');
    if (claimed && Number(claimed) > limit) throw new SourceError('limit', 'La respuesta supera su límite de tamaño.');
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      size += part.value.byteLength;
      if (size > limit) throw new SourceError('limit', 'La respuesta supera su límite de tamaño.');
      chunks.push(part.value);
    }
    const body = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
      body.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return body;
  } finally {
    await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
}

export function referenceFor(url: string, mediaType: string, bytes: Uint8Array, date = new Date()): SourceReference {
  return { url, mediaType, consultedAt: date.toISOString(), sha256: digest(bytes) };
}

export function sourceText(bytes: Uint8Array): string {
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

export function createSourceClient(settings: ClientSettings = {}) {
  const request = settings.request ?? fetch;
  const now = settings.now ?? Date.now;
  const wait = settings.wait ?? defaultWait;
  const attempts = settings.attempts ?? 3;
  const maxRequests = settings.maxRequests ?? 24;
  const interval = settings.minIntervalMs ?? 1000;
  const cacheDirectory = settings.cacheDirectory;
  const fresh = settings.fresh ?? (process.env.OBSERVATORIO_FRESH_SOURCES === '1');
  let diskHits = 0, memoryHits = 0, coalesced = 0, cacheWriteErrors = 0;
  const nextAt = new Map<string, number>();
  const memory = new Map<string, SourceDocument>();
  const memoryLimit = 16 * 1024 * 1024;
  let cacheBytes = 0;
  function remember(key: string, document: SourceDocument) {
    cacheBytes -= memory.get(key)?.bytes.length ?? 0;
    memory.delete(key);
    if (document.bytes.length > memoryLimit) return;
    memory.set(key, document);
    cacheBytes += document.bytes.length;
    for (const [oldest, entry] of memory) {
      if (cacheBytes <= memoryLimit || memory.size <= 1) break;
      memory.delete(oldest);
      cacheBytes -= entry.bytes.length;
    }
  }
  const queues = new Map<string, Promise<void>>();
  const inflight = new Map<string, Promise<SourceDocument>>();
  let requests = 0;

  async function slot(origin: string) {
    if (requests >= maxRequests) throw new SourceError('limit', 'Límite de solicitudes alcanzado en esta ejecución.');
    const delay = Math.max(0, (nextAt.get(origin) ?? 0) - now());
    if (delay > maxRetryDelayMs) throw new SourceError('limit', 'La fuente solicita posponer nuevas consultas.');
    requests += 1;
    if (delay) await wait(delay);
    nextAt.set(origin, now() + interval);
  }

  async function retrieve(url: URL, options: SourceOptions): Promise<SourceDocument> {
    for (let attempt = 0; attempt < attempts; attempt += 1) {
      await slot(url.origin);
      let response: Response;
      try {
        response = await request(url.href, {
          headers: { Accept: options.accept, 'User-Agent': 'Observatorio-de-Derechos/0.1' },
          redirect: 'manual',
          signal: AbortSignal.timeout(settings.timeoutMs ?? 15_000),
        });
      } catch {
        if (attempt + 1 >= attempts) throw new SourceError('network', 'No se pudo consultar ' + url.hostname + '.');
        await wait(retryDelay(null, now(), attempt));
        continue;
      }

      if (!response.ok) {
        const delay = retryDelay(response.headers.get('retry-after'), now(), attempt);
        if (retryableStatus.has(response.status)) {
          nextAt.set(url.origin, Math.max(nextAt.get(url.origin) ?? 0, now() + delay));
        }
        await response.body?.cancel().catch(() => undefined);
        if (!retryableStatus.has(response.status) || attempt + 1 >= attempts || delay > maxRetryDelayMs) {
          throw new SourceError('http', url.hostname + ' respondió con HTTP ' + response.status + '.', response.status);
        }
        continue;
      }
      const mediaType = response.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase() ?? '';
      if (!allowedMedia(mediaType, options)) {
        await response.body?.cancel().catch(() => undefined);
        throw new SourceError('format', 'Formato no admitido de ' + url.hostname + ': ' + (mediaType || 'sin Content-Type') + '.');
      }
      try {
        const bytes = await bodyWithin(response, options.maxBytes ?? 8_000_000);
        return { source: referenceFor(url.href, mediaType, bytes, new Date(now())), bytes };
      } catch (error) {
        if (error instanceof SourceError) throw error;
        if (attempt + 1 >= attempts) throw new SourceError('network', 'Respuesta incompleta de ' + url.hostname + '.');
        await wait(retryDelay(null, now(), attempt));
      }
    }
    throw new SourceError('network', 'La consulta de la fuente quedó sin respuesta.');
  }

  async function download(url: URL, options: SourceOptions): Promise<SourceDocument> {
    const pending = (queues.get(url.origin) ?? Promise.resolve()).then(() => retrieve(url, options));
    const tail = pending.then(() => undefined, () => undefined);
    queues.set(url.origin, tail);
    try {
      return await pending;
    } finally {
      if (queues.get(url.origin) === tail) queues.delete(url.origin);
    }
  }

  async function get(input: string, options: SourceOptions): Promise<SourceDocument> {
    const url = publicSourceUrl(input);
    url.hash = '';
    const cacheKey = digest(JSON.stringify([url.href, options.accept, options.mediaTypes, options.maxBytes]));
    const hit = memory.get(cacheKey);
    if (hit && current(hit, url.href, options, now())) {
      memoryHits += 1;
      remember(cacheKey, hit);
      return hit;
    }
    const existing = inflight.get(cacheKey);
    if (existing) { coalesced += 1; return existing; }

    async function readOrFetch() {
      const eligible = options.persistent && (!options.historicalVoteOnly || historicalVoteDocument(url, now()));
      const file = eligible && cacheDirectory ? join(cacheDirectory, cacheKey + '.json') : undefined;
      const cached = !fresh && file && await readCached(file, url.href, options, now());
      if (cached) {
        diskHits += 1;
        remember(cacheKey, cached);
        return cached;
      }
      const document = await download(url, options);
      remember(cacheKey, document);
      if (file && cacheDirectory) {
        try { await writeCached(cacheDirectory, file, document); }
        catch { cacheWriteErrors += 1; }
      }
      return document;
    }

    const pending = readOrFetch();
    inflight.set(cacheKey, pending);
    try {
      return await pending;
    } finally {
      inflight.delete(cacheKey);
    }
  }

  return { get, metrics: () => ({ networkRequests: requests, diskHits, memoryHits, coalesced, cacheWriteErrors }) };
}

export type SourceClient = Pick<ReturnType<typeof createSourceClient>, 'get'>;

export function decoded<T>(document: SourceDocument, parse: (bytes: Uint8Array) => T): SourceResult<T> {
  return { source: document.source, data: parse(document.bytes) };
}
