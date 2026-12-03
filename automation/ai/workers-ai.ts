import { createHash } from 'node:crypto';
import { bodyWithin, retryDelay, sourceText } from '../sources/http.ts';
import { object } from '../../shared/validation/fields.ts';
import { ProviderFailure } from './provider.ts';
import type { AnalysisProvider, AnalysisRequest } from './provider.ts';

type Environment = Readonly<Record<string, string | undefined>>;

export const workersAiModel = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
export const workersAiLimit = 4_000;
const workersAiTimeout = 30_000;
const maxBodyBytes = 9_000;
const maxOutputTokens = 1_200;
const inputNeuronsPerMillion = 26_668;
const outputNeuronsPerMillion = 204_805;

export function workersAiStatus(env: Environment): 'sin configurar' | 'configuración incompleta' | 'configuración presente' {
  if (!env.CLOUDFLARE_ACCOUNT_ID?.trim() && !env.CLOUDFLARE_API_TOKEN?.trim() && !env.CLOUDFLARE_AI_MODEL?.trim()) return 'sin configurar';
  return configured(env) ? 'configuración presente' : 'configuración incompleta';
}

function configured(env: Environment) {
  const account = env.CLOUDFLARE_ACCOUNT_ID?.trim() ?? '';
  const token = env.CLOUDFLARE_API_TOKEN?.trim() ?? '';
  const model = env.CLOUDFLARE_AI_MODEL?.trim() || workersAiModel;
  return /^[a-f0-9]{32}$/i.test(account) && token && !/\s/.test(token) && model === workersAiModel
    ? { account: account.toLowerCase(), token } : null;
}

export function workersAiDailyBudget(env: Environment): number {
  const value = env.CLOUDFLARE_AI_DAILY_NEURONS?.trim();
  if (!value) return workersAiLimit;
  const limit = Number(value);
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(limit) || limit < 1 || limit > workersAiLimit) {
    throw new Error('CLOUDFLARE_AI_DAILY_NEURONS debe estar entre 1 y ' + workersAiLimit + '.');
  }
  return limit;
}

function body(request: AnalysisRequest) {
  return JSON.stringify({
    messages: [{ role: 'system', content: request.system }, { role: 'user', content: request.data }],
    response_format: { type: 'json_schema', json_schema: request.schema }, max_tokens: maxOutputTokens, temperature: 0, stream: false,
  });
}

export function workersAiReservation(request: AnalysisRequest): number {
  const bytes = Buffer.byteLength(body(request), 'utf8');
  if (bytes > maxBodyBytes) throw new ProviderFailure('invalid-response', 'El material supera el tamaño permitido. Reduce el ámbito del extracto.');
  const estimatedInputTokens = bytes + 512;
  return Math.ceil((estimatedInputTokens * inputNeuronsPerMillion + maxOutputTokens * outputNeuronsPerMillion) / 1_000_000) + 1;
}

export const workersAiProfile = { id: 'cloudflare-workers-ai', model: workersAiModel, reserveFor: workersAiReservation };

function safeObject(raw: unknown): Record<string, unknown> | null {
  return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw as Record<string, unknown> : null;
}

function checkSubscriptions(payload: Record<string, unknown> | null) {
  const rows = payload?.result;
  const info = safeObject(payload?.result_info);
  if (payload?.success !== true || !Array.isArray(rows)) return false;
  if (payload.result_info !== undefined) {
    if (!info || info.page !== 1 || (info.next_page !== undefined && info.next_page !== false)) return false;
    const complete = info.total_count === undefined ? info.next_page === false : info.total_count === rows.length;
    if (!complete) return false;
  }
  return rows.every((raw: unknown) => {
    const subscription = safeObject(raw);
    const plan = safeObject(subscription?.rate_plan);
    return subscription?.price === 0 && (plan?.id === 'free' || plan?.id === 'CF_FREE') &&
      plan.is_contract !== true && plan.externally_managed !== true;
  });
}

function providerError(response: Response, payload: Record<string, unknown> | null, now: number): ProviderFailure {
  const codes = Array.isArray(payload?.errors) ? payload.errors.map((entry: unknown) => safeObject(entry)?.code) : [];
  if (codes.includes(3036) || (response.status === 429 && !codes.includes(3040))) {
    return new ProviderFailure('quota', 'Workers AI no dispone de cuota confirmada para este día UTC.');
  }
  if ([401, 402, 403, 404, 410].includes(response.status) || codes.includes(5035) || codes.includes(5007)) {
    return new ProviderFailure('configuration', 'Workers AI rechazó la cuenta, el permiso o el modelo gratuito.');
  }
  if (codes.includes(3040) || response.status === 408 || response.status >= 500) {
    return new ProviderFailure('temporary', 'Workers AI está temporalmente indisponible.', retryDelay(response.headers.get('retry-after'), now, 0));
  }
  return new ProviderFailure('invalid-response', 'Workers AI no devolvió una respuesta JSON utilizable.');
}

export function createWorkersAiProvider(
  env: Environment, request: typeof fetch = fetch, now: () => number = Date.now,
): AnalysisProvider | null {
  const config = configured(env);
  if (!config) return null;
  const base = 'https://api.cloudflare.com/client/v4/accounts/' + config.account;
  const headers = { Authorization: 'Bearer ' + config.token, Accept: 'application/json' };
  let freePlanUntil = 0;
  async function send(path: string, serialized?: string) {
    let response: Response;
    try {
      response = await request(base + path, {
        method: serialized === undefined ? 'GET' : 'POST',
        headers: serialized === undefined ? headers : { ...headers, 'Content-Type': 'application/json' },
        body: serialized, redirect: 'error', signal: AbortSignal.timeout(workersAiTimeout),
      });
    } catch {
      throw new ProviderFailure('temporary', 'No se pudo completar la conexión con Workers AI.', 500);
    }
    let payload: Record<string, unknown> | null = null;
    try {
      payload = safeObject(JSON.parse(sourceText(await bodyWithin(response, 64 * 1024))));
    } catch { /* El estado HTTP sigue siendo comprobable aunque el cuerpo no sea JSON. */ }
    if (!response.ok || payload?.success !== true) throw providerError(response, payload, now());
    return payload;
  }
  return {
    ...workersAiProfile,
    usageScope: createHash('sha256').update('workers-ai:' + config.account).digest('hex'),
    async checkFreePlan() {
      freePlanUntil = 0;
      const payload = await send('/subscriptions').catch(() => null);
      if (!checkSubscriptions(payload)) throw new ProviderFailure('configuration', 'No se confirmó una cuenta dedicada sin suscripciones de pago.');
      freePlanUntil = now() + 10 * 60_000;
    },
    async generate(input) {
      if (now() >= freePlanUntil) throw new ProviderFailure('configuration', 'Hace falta una comprobación reciente de Workers Free.');
      workersAiReservation(input);
      const payload = await send('/ai/run/' + workersAiModel, body(input));
      try {
        const result = object(payload.result, 'respuesta de inferencia');
        if (typeof result.response === 'string') return JSON.parse(result.response);
        return object(result.response, 'JSON estructurado');
      } catch {
        throw new ProviderFailure('invalid-response', 'Workers AI devolvió una salida estructurada inválida.');
      }
    },
  };
}
