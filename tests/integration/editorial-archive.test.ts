import { createHash, generateKeyPairSync } from 'node:crypto';
import { mkdtemp, rm, rmdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { beforeAll, expect, it } from 'vitest';
import { archivePublicKey, editorialPayload, openEditorial, sealEditorial } from '../../automation/ai/archive.ts';
import { editorialRevision } from '../../automation/ai/editorial-contract.ts';

let keys: { publicKey: string; privateKey: string };
const testPassphrase = 'clave-solo-para-pruebas';
beforeAll(() => {
  keys = generateKeyPairSync('rsa', { modulusLength: 3072,
    publicKeyEncoding: { type: 'spki', format: 'pem' }, privateKeyEncoding: { type: 'pkcs8', format: 'pem', cipher: 'aes-256-cbc', passphrase: testPassphrase } });
}, 15_000);

it('cifra con una clave pública y recupera exactamente el borrador con la privada', () => {
  const payload = { drafts: [{ sentence: 'Texto reservado para el cotejo editorial.' }] };
  const key = archivePublicKey(keys.publicKey);
  const envelope = sealEditorial(payload, key);
  expect(JSON.stringify(envelope)).not.toContain('Texto reservado');
  expect(sealEditorial(payload, key)).not.toEqual(envelope);
  expect(openEditorial(envelope, keys.privateKey, testPassphrase)).toEqual(payload);
  expect(() => archivePublicKey(keys.privateKey)).toThrow('clave pública');
  expect(() => sealEditorial({ body: 'x'.repeat(300_000) }, key)).toThrow('límite');
});

it('rechaza un archivo modificado y un identificador de clave incorrecto', () => {
  const envelope = sealEditorial({ drafts: ['material de prueba'] }, archivePublicKey(keys.publicKey));
  const bytes = Buffer.from(envelope.ciphertext, 'base64');
  bytes[0] = (bytes[0] ?? 0) ^ 1;
  expect(() => openEditorial({ ...envelope, ciphertext: bytes.toString('base64') }, keys.privateKey, testPassphrase)).toThrow();
  expect(() => openEditorial({ ...envelope, keyId: '0'.repeat(64) }, keys.privateKey, testPassphrase)).toThrow('no coinciden');
});

it('archiva exclusivamente borradores coincidentes con el lote autenticado y excluye los pendientes', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'observatorio-archive-test-'));
  const cacheKey = 'a'.repeat(64);
  const draft = { facts: [{ text: 'Dato de prueba para revisión.' }] };
  const report = { mode: 'live', provider: 'proveedor-prueba', model: 'modelo-prueba',
    results: [{ id: 'caso-uno', status: 'pending-editorial-review', cacheKey }, { id: 'caso-dos', status: 'pending-quota' }] };
  const record = { revision: editorialRevision, status: 'pending-editorial-review', taskId: 'caso-uno', cacheKey,
    provider: report.provider, model: report.model, draftHash: createHash('sha256').update(JSON.stringify(draft)).digest('hex'), draft };
  const path = join(folder, cacheKey + '.json');
  try {
    await writeFile(path, JSON.stringify(record));
    expect(await editorialPayload(report, folder)).toEqual({ schemaVersion: 1, provider: report.provider, model: report.model, drafts: [record] });
    expect(await editorialPayload({ ...report, results: report.results.slice(1) }, folder)).toBeNull();
    await writeFile(path, JSON.stringify({ ...record, draftHash: '0'.repeat(64) }));
    await expect(editorialPayload(report, folder)).rejects.toThrow('no coincide');
    await expect(editorialPayload({ ...report, mode: 'plan' }, folder)).rejects.toThrow('autenticado');
  } finally {
    await rm(path, { force: true });
    await rmdir(folder);
  }
});
