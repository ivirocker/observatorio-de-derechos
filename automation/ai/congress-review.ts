import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { readCongressRegister, congressSourceKey, type CongressRegisterVote } from '../../shared/data/congress-register.ts';
import { registerScope } from '../../shared/data/congress-scope.ts';
import { explainCongressRecord } from '../../shared/data/congress-explanations.ts';
import { object } from '../../shared/validation/fields.ts';
import { publishCongressRegister } from '../history/congress-register.ts';
import { madridDay } from '../history/period.ts';
import { editorialRevision, validateEditorialDraft, type EditorialTask } from './editorial-contract.ts';
import { editorialFingerprint, saveEditorialAttempts, type EditorialAttempt } from './congress-attempts.ts';
import { canSendMaterial } from './tasks.ts';

export const loadCongressRows = async () => (await readCongressRegister(path => readFile(join('public/data',path),'utf8'))).votes;

export function congressReviewTask(row: CongressRegisterVote): EditorialTask | null {
  const identity = congressSourceKey(row.url);
  if (!identity || registerScope(row).state !== 'included' || row.aiExcerpt) return null;
  const explanation = explainCongressRecord(row);
  if (!explanation.detailPending) return null;
  // A complete initiative is not the text of a specific amendment.
  const source = row.publicationExcerpt ? 'publication' : row.initiativeObject && row.initiativeUrl && !row.subsection.length ? 'initiative' : undefined;
  const material = source === 'publication' ? row.publicationExcerpt?.text : source === 'initiative' ? row.initiativeObject : undefined;
  const url = source === 'publication' ? row.publicationExcerpt?.url : source === 'initiative' ? row.initiativeUrl : undefined;
  if (!source || !material || !url || material.length < 45) return null;
  const task: EditorialTask = {
    kind:'parliamentary', id:identity.id, articles:[{id:'texto-propuesto',label:'Texto de la propuesta'}], collectives:[],
    excerpts:[{id:source,side:'after',kind:'official-excerpt',text:material,sourceIds:['documento']}],
    sources:[{id:'documento',url,locator:row.dossier ?? identity.id,
      ...(source==='publication' && row.publicationExcerpt ? {sha256:row.publicationExcerpt.sha256} : {})}],
  };
  return canSendMaterial(task) ? task : null;
}

export function checkedCongressExcerpt(row: CongressRegisterVote, raw: unknown, today: string): CongressRegisterVote['aiExcerpt'] {
  const task = congressReviewTask(row);
  if (!task) return;
  const draft = validateEditorialDraft(task,raw);
  const source = task.excerpts[0]?.id;
  if (source !== 'publication' && source !== 'initiative') return;
  // Publish only the source's literal text. Never publish an AI paraphrase as a verified fact.
  const quote = draft.facts.find(fact=>fact.excerptId===source && fact.quote.length>=45)?.quote;
  if (quote) return {source,quote,on:today};
}

export async function recordCongressReview(reportFile: string, directory: string, acquisitionFile?: string) {
  const rows = await loadCongressRows();
  const report = object(JSON.parse(await readFile(reportFile,'utf8')),'informe parlamentario');
  if (!Array.isArray(report.results) || report.results.length > 2) throw Error('Lote parlamentario inválido.');
  const results = new Map<string,string>();
  const attempts = new Map<string,EditorialAttempt | null>();
  const today = madridDay();
  const tasks = new Map(rows.flatMap(row=>{const task=congressReviewTask(row);return task?[[task.id,task] as const]:[];}));
  const outcomes: Record<string,number> = {};
  const countOutcome = (status: string) => { outcomes[status] = (outcomes[status] ?? 0) + 1; };
  for (const raw of report.results) {
    const item = object(raw,'resultado parlamentario');
    if (item.status !== 'pending-editorial-review' && item.status !== 'cached') {
      const status = typeof item.status === 'string' && ['planned','pending-configuration','pending-quota','pending-provider','pending-source','pending-material','pending-validation','pending-lock'].includes(item.status) ? item.status : 'unknown-status';
      countOutcome(status);
      const task = typeof item.id === 'string' ? tasks.get(item.id) : undefined;
      if (status === 'pending-validation' && task) attempts.set(task.id,{day:today,fingerprint:editorialFingerprint(task),outcome:status});
      continue;
    }
    if (typeof item.id !== 'string' || typeof item.cacheKey !== 'string' || !/^[a-f0-9]{64}$/.test(item.cacheKey) || results.has(item.id)) throw Error('Identidad del resultado incoherente.');
    results.set(item.id,item.cacheKey);
  }
  const updated: CongressRegisterVote[] = [];
  for (const row of rows) {
    const id = congressSourceKey(row.url)?.id;
    const cacheKey = id && results.get(id);
    if (!cacheKey) continue;
    const record = object(JSON.parse(await readFile(join(directory,'drafts',cacheKey+'.json'),'utf8')),'borrador');
    if (record.taskId!==id || record.cacheKey!==cacheKey || record.revision!==editorialRevision ||
        record.draftHash!==createHash('sha256').update(JSON.stringify(record.draft)).digest('hex')) throw Error('Borrador incoherente.');
    const aiExcerpt = checkedCongressExcerpt(row,record.draft,today);
    if (aiExcerpt) { updated.push({...row,aiExcerpt}); countOutcome('excerpt-added'); if(id) attempts.set(id,null); }
    else {
      countOutcome('no-eligible-literal-excerpt');
      const task = id ? tasks.get(id) : undefined;
      if (task) attempts.set(task.id,{day:today,fingerprint:editorialFingerprint(task),outcome:'no-eligible-literal-excerpt'});
    }
  }
  if (updated.length) await publishCongressRegister(updated,today);
  if (acquisitionFile) await saveEditorialAttempts(acquisitionFile,attempts);
  const accounted = Object.values(outcomes).reduce((sum,n)=>sum+n,0);
  if (accounted < report.results.length) outcomes['identity-not-available'] = report.results.length-accounted;
  return {selected:report.results.length,documentaryExcerptsAdded:updated.length,outcomes};
}
