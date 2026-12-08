import { describe, expect, it, vi } from 'vitest';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { editorialFingerprint, deferIdenticalEditorialAttempt, loadEditorialAttempts, saveEditorialAttempts } from '../../automation/ai/congress-attempts.ts';
import type { EditorialTask } from '../../automation/ai/editorial-contract.ts';
import { planBoeReview, recoverBoeOriginal, type Checkpoint } from '../../automation/history/boe-review.ts';
import { auditorTriage, congressProductivity, materialEvidenceDay, prioritizeCongressAi, type ProductivityCandidate } from '../../automation/ai/productivity.ts';
import { loadCongressRows } from '../../automation/ai/congress-review.ts';
import { dailyCatalogReviewIds } from '../../automation/ai/command.ts';
import type { CongressRegisterVote } from '../../shared/data/congress-register.ts';
import type { BoeCandidate } from '../../automation/history/boe-tail.ts';
import { SourceError } from '../../automation/sources/http.ts';

const today = '2026-12-08';
const old: BoeCandidate = { id:'BOE-A-2020-46', day:'2020-01-02', rank:10, amendment:false };
const fresh: BoeCandidate = { id:'BOE-A-2026-123', day:'2026-12-07', rank:1, amendment:false };
const ordinary: BoeCandidate = { id:'BOE-A-2021-12', day:'2021-01-02', rank:9, amendment:false };
const blocked = (): Checkpoint => ({attempts:1,attemptedOn:'2026-12-01',error:'http-404',consecutiveFailures:1});

describe('productividad sin ampliar cuotas', () => {
  it('reserva dos operaciones existentes para un único original y protege la novedad', () => {
    const plan = planBoeReview([ordinary,old,fresh],{[old.id]:blocked()},new Set([fresh.id]),3);
    expect(plan.normal).toEqual([fresh]);
    expect(plan.recovery).toEqual(old);
    expect(plan.normal.length + 2).toBe(3);
    expect(planBoeReview([old,fresh],{[old.id]:blocked()},new Set([fresh.id]),2).recovery).toBeUndefined();
  });

  it('conserva el 404 consolidado y registra evidencia original distinta', async () => {
    const entry = blocked();
    const source = {url:'https://www.boe.es/diario_boe/xml.php?id=BOE-A-2020-46',sha256:'a'.repeat(64),mediaType:'application/xml',consultedAt:'2026-12-08T05:00:00.000Z'};
    const summarySource = {...source,url:'https://www.boe.es/datosabiertos/api/boe/sumario/20200102',mediaType:'application/json'};
    const original = vi.fn().mockResolvedValue({source,data:{summarySource,metadata:{title:'Título oficial',rank:{code:'123'}}}});
    await recoverBoeOriginal(entry,old,today,{original} as Parameters<typeof recoverBoeOriginal>[3]);
    expect(original).toHaveBeenCalledOnce();
    expect(entry.error).toBe('http-404');
    expect(entry.metadata).toBeUndefined();
    expect(entry.analysis).toBeUndefined();
    expect(entry.original?.source).toEqual(source);
    expect(entry.attemptedOn).toBe(today);
    expect(planBoeReview([old,fresh],{[old.id]:entry},new Set([fresh.id]),3).recovery).toBeUndefined();
  });

  it('no borra el error si falla la fuente alternativa', async () => {
    const entry = blocked();
    const original = vi.fn().mockRejectedValue(new SourceError('http','No disponible',404));
    await recoverBoeOriginal(entry,old,today,{original} as Parameters<typeof recoverBoeOriginal>[3]);
    expect(entry.original).toBeUndefined();
    expect(entry.error).toBe('http-404');
    expect(entry.originalError).toBe('http-404');
    expect(entry.consecutiveFailures).toBe(2);
  });

  it('respeta descansos, revisiones del mismo día y cierres; la evidencia nueva exige triaje', () => {
    const state = {reviewState:'resting',nextEligibleOn:'2027-03-01',lastReviewedOn:'2026-12-01'};
    expect(auditorTriage(state,today,null)).toBe('deferred');
    expect(auditorTriage(state,today,'2026-12-02')).toBe('possible-new-material');
    expect(auditorTriage({...state,lastCountedOn:today},today,'2026-12-02')).toBe('already-reviewed-today');
    expect(auditorTriage({reviewState:'closed-verified'},today,null)).toBe('deferred');
    expect(auditorTriage({...state,nextEligibleOn:today},today,null)).toBe('eligible-for-triage');
  });

  it('no convierte el mero refresco de un enlace en nueva evidencia material', () => {
    const row = {documentaryUpdates:[{on:today,kinds:['links']}]} as CongressRegisterVote;
    expect(materialEvidenceDay(row)).toBeNull();
    expect(materialEvidenceDay({...row,documentaryUpdates:[{on:today,kinds:['object']}]})).toBe(today);
  });

  it('reserva como máximo una plaza preferente y conserva la rotación', () => {
    const item = (id:string,aiEligible:boolean,newEvidenceOn:string|null) => ({id,aiEligible,newEvidenceOn}) as ProductivityCandidate;
    const items = [item('a',true,today),item('b',true,null),item('c',true,null),item('d',false,today)];
    const ids = prioritizeCongressAi(items,today,dailyCatalogReviewIds);
    expect(ids).toHaveLength(2);
    expect(ids[0]).toBe('a');
    expect(ids).not.toContain('d');
    expect(new Set(ids).size).toBe(2);
    expect(prioritizeCongressAi(items,today,dailyCatalogReviewIds,0)).toEqual([]);
  });

  it('aplaza siete días solo los intentos improductivos con evidencia idéntica', () => {
    const task: EditorialTask = {id:'congreso-15-20261207-s1-v1',kind:'parliamentary',articles:[],collectives:[],sources:[],excerpts:[]};
    const attempt = {fingerprint:editorialFingerprint(task),day:today,outcome:'pending-validation' as const};
    expect(deferIdenticalEditorialAttempt(attempt,task,today)).toBe(true);
    expect(deferIdenticalEditorialAttempt(attempt,task,'2026-12-14')).toBe(true);
    expect(deferIdenticalEditorialAttempt(attempt,task,'2026-12-15')).toBe(false);
    expect(deferIdenticalEditorialAttempt(attempt,{...task,articles:[{id:'texto',label:'Evidencia nueva'}]},today)).toBe(false);
  });

  it('persiste únicamente huella, fecha y estado sin modificar los trabajos de adquisición', async () => {
    const folder = await mkdtemp(join(tmpdir(),'observatorio-productivity-'));
    const file = join(folder,'acquisition.json');
    const id = 'congreso-15-20261207-s1-v1';
    const jobs = {a:{attempts:1}};
    const attempt = {fingerprint:'a'.repeat(64),day:today,outcome:'no-eligible-literal-excerpt' as const};
    try {
      await writeFile(file,JSON.stringify({schemaVersion:1,jobs}));
      expect(await loadEditorialAttempts(file)).toEqual({});
      await saveEditorialAttempts(file,new Map([[id,attempt]]));
      expect(await loadEditorialAttempts(file)).toEqual({[id]:attempt});
      expect(JSON.parse(await readFile(file,'utf8')).jobs).toEqual(jobs);
      await saveEditorialAttempts(file,new Map([[id,null]]));
      expect(await loadEditorialAttempts(file)).toEqual({});
      expect(JSON.parse(await readFile(file,'utf8')).jobs).toEqual(jobs);
    } finally { await rm(folder,{recursive:true,force:true}); }
  });

  it('clasifica el registro real ya adquirido sin red ni admisión automática', async () => {
    const rows = await loadCongressRows();
    const plan = congressProductivity(rows,today);
    expect(plan.candidates).toHaveLength(rows.length);
    expect(plan.counts.included + plan.counts.pending + plan.counts.excluded).toBe(rows.length);
    expect(plan.candidates.filter(c=>c.scope!=='included').every(c=>!c.aiEligible)).toBe(true);
    expect(new Set(plan.candidates.map(c=>c.id)).size).toBe(rows.length);
  });
});
