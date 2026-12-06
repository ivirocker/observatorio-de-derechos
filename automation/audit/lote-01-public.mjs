import { spawnSync } from 'node:child_process';
const base = 'https://ivirocker.github.io/observatorio-de-derechos/';
const expectedRevision = process.env.EXPECTED_PUBLIC_REVISION ?? '';
if (!/^[a-f0-9]{40}$/.test(expectedRevision)) throw Error('Indica el SHA público autorizado completo; no se presume la revisión.');
async function verifyRevision() {
  const release = await fetch(base + 'observatorio-release.json?revision=' + expectedRevision + '&check=' + Date.now(),
    { cache: 'no-store', signal: AbortSignal.timeout(15000) });
  if (!release.ok || (await release.json()).revision !== expectedRevision) {
    throw Error('La revisión pública ha cambiado; reconciliar el alcance antes de verificar.');
  }
}
await verifyRevision();
const result = spawnSync(process.execPath, ['node_modules/@playwright/test/cli.js', 'test', 'tests/e2e/nominal-visual.spec.ts'],
  { stdio: 'inherit', env: { ...process.env, PLAYWRIGHT_PUBLIC_URL: base } });
await verifyRevision();
if (result.error) throw result.error;
if (result.status !== 0) process.exitCode = result.status ?? 1;
else console.log('AUDIT PUBLIC: revisión exacta ' + expectedRevision + ', comprobada antes y después.');
