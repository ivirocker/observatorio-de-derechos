import { mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { expect, it, vi } from 'vitest';
import { createSourceClient, historicalVoteDocument } from '../../automation/sources/http.ts';

const url = 'https://www.congreso.es/webpublica/opendata/votaciones/Leg15/Sesion152/20251209/Votacion001/VOT_20251209205650.json';
const now = Date.parse('2026-12-06T12:00:00Z');
const options = { accept: 'application/json', maxBytes: 2_000_000, persistent: true, historicalVoteOnly: true };

it('comparte documentos entre clientes y conserva fecha, identidad y huella; mide solicitudes evitadas', async () => {
  const cacheDirectory = await mkdtemp(join(tmpdir(), 'obs-shared-cache-'));
  const request = vi.fn<typeof fetch>().mockImplementation(async () => {
    await new Promise(resolve => setTimeout(resolve, 20));
    return Response.json({ official: true });
  });
  const client = (disk: boolean, fresh = false, time = now) => createSourceClient({
    request, now: () => time, cacheDirectory: disk ? cacheDirectory : undefined, fresh,
  });
  try {
    let start = performance.now();
    for (let i = 0; i < 3; i++) await client(false).get(url, options);
    const coldMs = performance.now() - start;
    const coldRequests = request.mock.calls.length;
    request.mockClear();
    start = performance.now();
    const first = await client(true).get(url, options);
    for (let i = 0; i < 2; i++) {
      const warm = client(true, false, now + 1000);
      expect(await warm.get(url, options)).toEqual(first);
      expect(warm.metrics()).toMatchObject({ networkRequests: 0, diskHits: 1 });
    }
    const warmMs = performance.now() - start;
    const warmRequests = request.mock.calls.length;
    console.log('SOURCE CACHE BENCHMARK ' + JSON.stringify({ coldRequests, warmRequests, coldMs: Math.round(coldMs), warmMs: Math.round(warmMs) }));
    expect(coldRequests).toBe(3);
    expect(warmRequests).toBe(1);
    const key = createHash('sha256').update(JSON.stringify([url, options.accept, null, options.maxBytes])).digest('hex') + '.json';
    expect(await readdir(cacheDirectory)).toEqual([key]);
    expect((await client(true, true, now + 2000).get(url, options)).source.consultedAt).not.toBe(first.source.consultedAt);
    const expired = client(true, false, now + 86_403_000);
    await expired.get(url, options);
    expect(expired.metrics()).toMatchObject({ networkRequests: 1, diskHits: 0 });
    await writeFile(join(cacheDirectory, key), 'corrupto');
    const fallback = client(true);
    await fallback.get(url, options);
    expect(fallback.metrics()).toMatchObject({ networkRequests: 1, diskHits: 0 });
  } finally { await rm(cacheDirectory, { recursive: true, force: true }); }
});

it('no comparte por disco votaciones recientes ni direcciones ajenas; un fallo de disco no bloquea la fuente', async () => {
  const cacheDirectory = await mkdtemp(join(tmpdir(), 'obs-recent-cache-'));
  const request = vi.fn<typeof fetch>().mockImplementation(async () => Response.json({ official: true }));
  try {
    const recent = url.replaceAll('20251209', '20261205');
    const make = (directory: string) => createSourceClient({ request, now: () => now, cacheDirectory: directory, fresh: false });
    await make(cacheDirectory).get(recent, options);
    await make(cacheDirectory).get(recent, options);
    expect(request).toHaveBeenCalledTimes(2);
    expect(await readdir(cacheDirectory)).toEqual([]);
    expect(historicalVoteDocument(new URL(url.replace('www.congreso.es', 'example.com')), now)).toBe(false);
    const file = join(cacheDirectory, 'not-a-directory');
    await writeFile(file, 'blocked');
    const fallback = make(file);
    await expect(fallback.get(url, options)).resolves.toMatchObject({ source: { url } });
    expect(fallback.metrics()).toMatchObject({ cacheWriteErrors: 1, networkRequests: 1 });
  } finally { await rm(cacheDirectory, { recursive: true, force: true }); }
});
