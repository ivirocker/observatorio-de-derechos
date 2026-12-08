import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { basename, dirname } from 'node:path';
import { writeJson } from '../history/checkpoints.ts';
import { retryEligible } from '../../shared/model/ficha-policy.ts';
import { object } from '../../shared/validation/fields.ts';
import { editorialRevision, type EditorialTask } from './editorial-contract.ts';

export const congressAcquisitionState = 'data/history/parliamentary/acquisition.json';
export type EditorialAttempt = { fingerprint: string; day: string; outcome: 'pending-validation' | 'no-eligible-literal-excerpt' };
type Attempts = Record<string, EditorialAttempt>;

// Store only the hash of validated official inputs, not the prompt, draft, or personal data.
export function editorialFingerprint(task: EditorialTask) {
  return createHash('sha256').update(JSON.stringify([editorialRevision,task])).digest('hex');
}
export function deferIdenticalEditorialAttempt(attempt: EditorialAttempt | undefined, task: EditorialTask, today: string) {
  return Boolean(attempt && attempt.fingerprint === editorialFingerprint(task) && !retryEligible(today,attempt.day,7));
}
async function acquisition(file: string) {
  const state = object(JSON.parse(await readFile(file,'utf8')),'registro de adquisición');
  if (state.schemaVersion !== 1 || !state.jobs || typeof state.jobs !== 'object' || Array.isArray(state.jobs)) throw Error('Registro de adquisición incompatible.');
  const raw = state.editorialAttempts === undefined ? {} : object(state.editorialAttempts,'intentos editoriales');
  const attempts: Attempts = {};
  for (const [id,value] of Object.entries(raw)) {
    const row = object(value,'intento editorial');
    if (!/^congreso-\d+-\d{8}-s\d+-v\d+$/.test(id) || typeof row.fingerprint !== 'string' || !/^[a-f0-9]{64}$/.test(row.fingerprint) ||
        typeof row.day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(row.day) ||
        (row.outcome !== 'pending-validation' && row.outcome !== 'no-eligible-literal-excerpt')) throw Error('Intento editorial incompatible.');
    attempts[id] = {fingerprint:row.fingerprint,day:row.day,outcome:row.outcome};
  }
  return {state,attempts};
}
export async function loadEditorialAttempts(file = congressAcquisitionState) {
  return (await acquisition(file)).attempts;
}
export async function saveEditorialAttempts(file: string, changes: ReadonlyMap<string,EditorialAttempt | null>) {
  if (!changes.size) return;
  const {state,attempts} = await acquisition(file);
  let changed = false;
  for (const [id,attempt] of changes) {
    if (attempt) { attempts[id]=attempt; changed=true; }
    else if (Object.hasOwn(attempts,id)) { delete attempts[id]; changed=true; }
  }
  if (changed) await writeJson(dirname(file),basename(file),{...state,editorialAttempts:attempts});
}
