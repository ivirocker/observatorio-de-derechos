import { archivePublicKey } from './archive.ts';
import { createWorkersAiProvider, workersAiDailyBudget } from './workers-ai.ts';

export async function inspectAiHealth(env: Readonly<Record<string, string | undefined>>, request: typeof fetch = fetch) {
  const enabled = env.OBSERVATORIO_AI_ENABLED === 'true';
  const provider = createWorkersAiProvider(env, request);
  let budget: number | null = null;
  let archive = false;
  try { budget = workersAiDailyBudget(env); } catch { /* configuración inválida */ }
  try { archivePublicKey(env.OBSERVATORIO_AI_ARCHIVE_PUBLIC_KEY ?? ''); archive = true; } catch { /* no revelar la clave */ }
  let freePlan: 'confirmed' | 'unconfirmed' | 'not-configured' = 'not-configured';
  if (provider) {
    try { await provider.checkFreePlan(); freePlan = 'confirmed'; }
    catch { freePlan = 'unconfirmed'; }
  }
  return { enabled, credentialsConfigured: Boolean(provider), freePlan, archiveKeyValid: archive, dailyBudget: budget,
    ready: enabled && freePlan === 'confirmed' && archive && budget !== null };
}
if (import.meta.main) {
  const result = await inspectAiHealth(process.env);
  console.log('DIAGNÓSTICO WORKERS AI: ' + JSON.stringify(result));
  console.log('Consulta de suscripción sin inferencia ni exposición de credenciales. La inferencia sigue sujeta al bloqueo diario y material elegible.');
}
