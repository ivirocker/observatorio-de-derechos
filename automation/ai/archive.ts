import {
  constants, createCipheriv, createDecipheriv, createHash, createPrivateKey, createPublicKey,
  privateDecrypt, publicEncrypt, randomBytes, type KeyObject,
} from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { identifier, object } from '../../shared/validation/fields.ts';
import { editorialRevision } from './editorial-contract.ts';

const digest = /^[a-f0-9]{64}$/;
const maxDraftBytes = 64 * 1024;
const maxDrafts = 4;
const maxPayload = maxDrafts * maxDraftBytes + 1024;
export const maxArchiveBytes = Math.ceil(maxPayload * 4 / 3) + 2048;
const oaep = { padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' };

function checkRsa(key: KeyObject) {
  if (key.asymmetricKeyType !== 'rsa' || ![3072, 4096].includes(key.asymmetricKeyDetails?.modulusLength ?? 0)) {
    throw new Error('El archivo editorial requiere una clave RSA de 3072 o 4096 bits.');
  }
  return key;
}

export function archivePublicKey(pem: string) {
  const normalized = pem.trim();
  if (!/^-----BEGIN PUBLIC KEY-----\r?\n[A-Za-z0-9+/=\r\n]+\r?\n-----END PUBLIC KEY-----$/.test(normalized)) {
    throw new Error('Configura solo la clave pública PEM del archivo editorial.');
  }
  return checkRsa(createPublicKey(normalized));
}

function fingerprint(key: KeyObject) {
  return createHash('sha256').update(key.export({ type: 'spki', format: 'der' })).digest('hex');
}

export async function boundedRead(file: string, limit: number) {
  const info = await stat(file);
  if (!info.isFile() || info.size > limit) throw new Error('El archivo editorial excede el límite permitido.');
  return readFile(file, 'utf8');
}

export async function editorialPayload(report: unknown, directory: string) {
  const { mode, provider, model, results } = object(report, 'informe de IA');
  if (mode !== 'live' || typeof provider !== 'string' || typeof model !== 'string' || !Array.isArray(results) || results.length > maxDrafts) {
    throw new Error('El archivo editorial requiere un lote semanal autenticado y acotado.');
  }
  const records = [];
  const unique = new Set<string>();
  for (const raw of results) {
    const { id, status, cacheKey } = object(raw, 'resultado del lote de IA');
    const taskId = identifier(id, 'tarea de IA');
    if (unique.has(taskId)) throw new Error('La selección del archivo editorial contiene tareas duplicadas.');
    unique.add(taskId);
    if (status !== 'cached' && status !== 'pending-editorial-review') continue;
    if (typeof cacheKey !== 'string' || !digest.test(cacheKey)) throw new Error('Huella de borrador inválida.');
    const contents = await boundedRead(join(directory, cacheKey + '.json'), maxDraftBytes);
    const row = object(JSON.parse(contents), 'borrador editorial');
    if (row.taskId !== taskId || row.cacheKey !== cacheKey || row.revision !== editorialRevision || row.status !== 'pending-editorial-review' ||
        row.provider !== provider || row.model !== model || !row.draft ||
        row.draftHash !== createHash('sha256').update(JSON.stringify(row.draft)).digest('hex')) {
      throw new Error('El borrador guardado no coincide con el informe validado.');
    }
    records.push(row);
  }
  return records.length ? { schemaVersion: 1, provider, model, drafts: records } : null;
}

export function sealEditorial(payload: unknown, key: KeyObject) {
  const plaintext = Buffer.from(JSON.stringify(payload));
  if (plaintext.length > maxPayload) throw new Error('El archivo editorial excede el límite permitido.');
  const contentKey = randomBytes(32);
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', contentKey, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const wrapped = publicEncrypt({ key, ...oaep }, contentKey);
  return { schemaVersion: 1, keyId: fingerprint(key), iv: iv.toString('base64'), tag: cipher.getAuthTag().toString('base64'),
    wrapped: wrapped.toString('base64'), ciphertext: ciphertext.toString('base64') };
}

function encoded(value: unknown, expected: number, exact = true) {
  if (typeof value !== 'string' || value.length > Math.ceil(expected / 3) * 4) throw new Error('Formato de archivo editorial inválido.');
  const bytes = Buffer.from(value, 'base64');
  if (bytes.toString('base64') !== value || (exact ? bytes.length !== expected : bytes.length > expected)) {
    throw new Error('Formato de archivo editorial inválido.');
  }
  return bytes;
}

export function openEditorial(raw: unknown, privatePem: string, passphrase?: string) {
  const { schemaVersion, keyId, iv, tag, wrapped, ciphertext } = object(raw, 'archivo editorial');
  const key = checkRsa(createPrivateKey({ key: privatePem, passphrase }));
  if (schemaVersion !== 1 || keyId !== fingerprint(createPublicKey(key))) throw new Error('El archivo y la clave editorial no coinciden.');
  const wrappedSize = (key.asymmetricKeyDetails?.modulusLength ?? 0) / 8;
  const contentKey = privateDecrypt({ key, ...oaep }, encoded(wrapped, wrappedSize));
  const decipher = createDecipheriv('aes-256-gcm', contentKey, encoded(iv, 12));
  decipher.setAuthTag(encoded(tag, 16));
  const plaintext = Buffer.concat([decipher.update(encoded(ciphertext, maxPayload, false)), decipher.final()]);
  return JSON.parse(plaintext.toString('utf8')) as unknown;
}
