import { createHash } from 'node:crypto';
import { mkdir, open, readFile, stat, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { writeJson } from '../history/checkpoints.ts';
import { count, date, object } from '../../shared/validation/fields.ts';
import { editorialRequest, editorialRevision, validateEditorialDraft } from './editorial-contract.ts';
import type { EditorialDraft, EditorialTask } from './editorial-contract.ts';
import { ProviderFailure } from './provider.ts';
import type { AnalysisProvider, AnalysisRequest, ProviderFailureKind } from './provider.ts';
import type { parseWeeklyAiReview } from '../../shared/model/weekly.ts';
import { batchSize, canSendMaterial } from './tasks.ts';

type Profile = Pick<AnalysisProvider, 'id' | 'model' | 'reserveFor'>;
type Pending = 'pending-configuration' | 'pending-quota' | 'pending-provider' | 'pending-source' | 'pending-material' | 'pending-validation' | 'pending-lock';
export interface BatchResult {
  id: string;
  status: 'planned' | 'cached' | 'pending-editorial-review' | Pending;
  cacheKey?: string;
  reserve?: number;
  review?: ReturnType<typeof parseWeeklyAiReview>;
}

interface BatchOptions {
  directory: string;
  profile: Profile;
  live: boolean;
  provider: AnalysisProvider | null;
  dailyBudget: number;
  now?: () => number;
  wait?: (ms: number) => Promise<void>;
}

const attempts = 2;
const maxRetryDelay = 5_000;
const dayMs = 86_400_000;
const midnightGuardMs = 45_000;

const failureStatus: Record<ProviderFailureKind, Pending> = {
  configuration: 'pending-configuration', quota: 'pending-quota', temporary: 'pending-provider', 'invalid-response': 'pending-validation',
};

function hash(value: unknown): string {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

function reviewMetadata(draft: EditorialDraft): NonNullable<BatchResult['review']> {
  return { dimensions: [...new Set(draft.comparisons.map(({ dimension }) => dimension))],
    literalCitations: draft.facts.length, ambiguities: draft.ambiguities.length };
}

async function readOptional(file: string, limit: number): Promise<unknown> {
  try {
    if ((await stat(file)).size > limit) throw new Error('El estado local excede el tamaño permitido.');
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
    throw error;
  }
}

function usage(directory: string, provider: AnalysisProvider, dailyBudget: number, now: () => number) {
  const filename = hash([provider.id, provider.usageScope]) + '.json';
  async function available(neurons: number) {
    const timestamp = now();
    const day = new Date(timestamp).toISOString().slice(0, 10);
    if (timestamp % dayMs >= dayMs - midnightGuardMs) {
      throw new ProviderFailure('quota', 'Se aproxima el reinicio de la cuota UTC.');
    }
    const previous = await readOptional(join(directory, filename), 4096);
    let used = 0;
    if (previous !== undefined) {
      const row = object(previous, 'registro de consumo');
      const priorDay = date(row.day, 'día de consumo UTC');
      const charged = count(row.reserved, 'neuronas reservadas');
      if (typeof row.quotaReached !== 'boolean' || priorDay > day) throw new Error('Registro de cuota incoherente.');
      if (priorDay === day) {
        if (row.quotaReached) throw new ProviderFailure('quota', 'La cuota se agotó en este día UTC.');
        used = charged;
      }
    }
    if (!Number.isSafeInteger(neurons) || neurons <= 0 || used + neurons > dailyBudget) {
      throw new ProviderFailure('quota', 'El intento supera el presupuesto local diario.');
    }
    return { day, reserved: used + neurons, quotaReached: false };
  }
  return {
    lock: join(directory, filename + '.lock'),
    available,
    async reserve(neurons: number) {
      const reservation = await available(neurons);
      await writeJson(directory, filename, reservation);
      return () => writeJson(directory, filename, { ...reservation, quotaReached: true });
    },
  };
}

async function readCached(file: string, task: EditorialTask, cacheKey: string): Promise<EditorialDraft | null> {
  try {
    const raw = await readOptional(file, 64 * 1024);
    if (raw === undefined) return null;
    const record = object(raw, 'caché de borradores');
    return record.cacheKey === cacheKey && record.revision === editorialRevision &&
      record.status === 'pending-editorial-review' && record.draftHash === hash(record.draft)
      ? validateEditorialDraft(task, record.draft) : null;
  } catch {
    return null;
  }
}

async function infer(
  provider: AnalysisProvider, request: AnalysisRequest, reservation: number,
  log: ReturnType<typeof usage>, wait: (ms: number) => Promise<void>,
) {
  for (let attempt = 1; attempt <= attempts; attempt++) {
    const stopForDay = await log.reserve(reservation);
    try {
      return await provider.generate(request);
    } catch (error) {
      if (error instanceof ProviderFailure && error.kind === 'quota') await stopForDay();
      if (!(error instanceof ProviderFailure) || error.kind !== 'temporary' ||
          attempt === attempts || error.retryAfterMs > maxRetryDelay) throw error;
      await wait(Math.max(100, error.retryAfterMs));
    }
  }
}

export async function runEditorialBatch(tasks: readonly EditorialTask[], options: BatchOptions): Promise<BatchResult[]> {
  if (tasks.length > batchSize || new Set(tasks.map(({ id }) => id)).size !== tasks.length) {
    throw new Error('El lote admite como máximo ' + batchSize + ' documentos de identificadores distintos.');
  }
  const { directory, profile, live, dailyBudget } = options;
  const provider = live ? options.provider : null;
  if (provider && (provider.id !== profile.id || provider.model !== profile.model)) throw new Error('El proveedor no coincide con el perfil del lote.');
  if (!Number.isSafeInteger(dailyBudget) || dailyBudget <= 0) throw new Error('Presupuesto diario inválido.');
  const cacheDirectory = join(directory, 'drafts');
  const stateDirectory = join(directory, 'usage');
  const now = options.now ?? Date.now;
  const wait = options.wait ?? sleep;
  const ledger = provider ? usage(stateDirectory, provider, dailyBudget, now) : null;
  let chargedBlock: Pending | null = null;
  let lock: Awaited<ReturnType<typeof open>> | undefined;
  let planChecked = false;
  const results: BatchResult[] = [];

  try {
    for (const task of tasks) {
      const { id } = task;
      if (!canSendMaterial(task)) {
        results.push({ id, status: 'pending-material' });
        continue;
      }
      const request = editorialRequest(task);
      const cacheKey = hash([editorialRevision, profile.id, profile.model, request, task.sources, task.excerpts.map(({ sourceIds }) => sourceIds)]);
      const filename = cacheKey + '.json';
      const cached = await readCached(join(cacheDirectory, filename), task, cacheKey);
      if (cached) {
        results.push({ id, status: 'cached', cacheKey, review: reviewMetadata(cached) });
        continue;
      }
      let reserve: number;
      try {
        reserve = profile.reserveFor(request);
      } catch {
        results.push({ id, status: 'pending-material' });
        continue;
      }
      if (!live || !provider || !ledger || chargedBlock) {
        results.push({ id, status: chargedBlock ?? (live ? 'pending-configuration' : 'planned'), cacheKey, reserve });
        continue;
      }
      if (!lock) {
        await mkdir(stateDirectory, { recursive: true });
        try {
          lock = await open(ledger.lock, 'wx');
        } catch (error) {
          if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
          chargedBlock = 'pending-lock';
          results.push({ id, status: chargedBlock, cacheKey, reserve });
          continue;
        }
        // Otro lote pudo terminar entre la primera lectura y la adquisición del bloqueo.
        const cachedAfterLock = await readCached(join(cacheDirectory, filename), task, cacheKey);
        if (cachedAfterLock) {
          results.push({ id, status: 'cached', cacheKey, review: reviewMetadata(cachedAfterLock) });
          continue;
        }
      }
      let raw: unknown;
      try {
        if (!planChecked) {
          await ledger.available(reserve);
          await provider.checkFreePlan();
          planChecked = true;
        }
        raw = await infer(provider, request, reserve, ledger, wait);
      } catch (error) {
        const status = error instanceof ProviderFailure ? failureStatus[error.kind] : 'pending-lock';
        if (status !== 'pending-validation') chargedBlock = status;
        results.push({ id, status, cacheKey, reserve });
        continue;
      }
      let draft: EditorialDraft;
      try {
        draft = validateEditorialDraft(task, raw);
      } catch {
        results.push({ id, status: 'pending-validation', cacheKey, reserve });
        continue;
      }
      await writeJson(cacheDirectory, filename, {
        revision: editorialRevision, status: 'pending-editorial-review', cacheKey, draftHash: hash(draft),
        provider: profile.id, model: profile.model, taskId: id, sources: task.sources,
        excerpts: task.excerpts.map(({ id, side, kind, sourceIds }) => ({ id, side, kind, sourceIds })), draft,
      }, 2);
      results.push({ id, status: 'pending-editorial-review', cacheKey, reserve, review: reviewMetadata(draft) });
    }
    return results;
  } finally {
    if (lock && ledger) {
      await lock.close();
      await unlink(ledger.lock);
    }
  }
}
