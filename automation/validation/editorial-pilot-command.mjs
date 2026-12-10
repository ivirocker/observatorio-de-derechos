import { createServer } from 'vite';

const args = process.argv.slice(2);
if (args.length > 1) throw new Error('Usa npm run editorial:pilot -- [AAAA-MM-DD].');

const server = await createServer({ configFile: false, optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, ws: false, watch: null } });
try {
  const { readEditorialPilot } = await server.ssrLoadModule('/automation/validation/editorial-pilot.ts');
  process.stdout.write(JSON.stringify(await readEditorialPilot(args[0]), null, 2) + '\n');
} finally {
  await server.close();
}
