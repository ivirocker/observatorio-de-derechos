import { readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';
import { readCatalog } from '../../shared/data/read-catalog.ts';
import { readCongressRegister } from '../../shared/data/congress-register.ts';
import { readParliamentaryCut } from '../../shared/data/parliamentary.ts';
import { publicCongressVotes } from '../../src/data/congress-votes.ts';
import { reconcileVisibleAudit } from '../../automation/validation/audit-memory.ts';

it('reconcilia el catálogo público con los contadores operativos del Auditor sin modificar evidencias', async () => {
  const read = (file: string) => readFile(new URL('../../public/data/' + file, import.meta.url), 'utf8');
  const [catalog, register, inventory, memory] = await Promise.all([
    readCatalog(async path => JSON.parse(await read(path))),
    readCongressRegister(read),
    readParliamentaryCut(read),
    readFile(new URL('../../docs/DAILY_AUDIT_STATE.json', import.meta.url), 'utf8').then(JSON.parse),
  ]);
  const today = new Intl.DateTimeFormat('sv-SE', { dateStyle: 'short', timeZone: 'Europe/Madrid' }).format(new Date());
  const selection = publicCongressVotes(catalog.release.changes, inventory, register.votes, catalog.release.evidence);
  const review = reconcileVisibleAudit(selection.votes, memory, today);
  expect(review.existing.length + review.missing.length + review.deferredUnregistered.length).toBe(selection.votes.length);
  console.log('RECONCILIACIÓN AUDITOR (sin escritura): ' + JSON.stringify({
    acquired: register.votes.length, ...selection.counts, registered: review.existing.length,
    needsTriage: review.missing, deferredUnregistered: review.deferredUnregistered,
  }));
});

it('conserva alias y aplazamientos; detecta altas y contadores ambiguos', () => {
  const voter = { id: 'editorial', identity: 'acto1', aliases: ['editorial'] };
  const memory = {
    reviewStateByIdentity: { editorial: { reviewState: 'closed' } },
    fichaPolicyMigration: { activePending: [{ identity: 'editorial' }] },
    acquisitionCandidateQueue: { candidates: [{ identity: 'acto2', blockedSourceRetry: { nextEligibleOn: '2026-12-13' } }] },
  };
  const votes = [voter, { id: 'acto2', aliases: [] }, { id: 'acto3', aliases: [] }];
  expect(reconcileVisibleAudit(votes, memory, '2026-12-08')).toEqual({
    existing: ['acto1'], active: ['acto1'], deferredUnregistered: ['acto2'], missing: ['acto3'],
  });
  expect(reconcileVisibleAudit(votes, memory, '2026-12-13').missing).toEqual(['acto2', 'acto3']);
  expect(() => reconcileVisibleAudit([...votes, voter], memory, '2026-12-08')).toThrow('Identidad pública repetida');
  expect(() => reconcileVisibleAudit([...votes, { id: 'acto4', aliases: ['editorial'] }], memory, '2026-12-08')).toThrow('Alias compartido');
  expect(() => reconcileVisibleAudit(votes, {
    ...memory, reviewStateByIdentity: { ...memory.reviewStateByIdentity, acto1: {} },
  }, '2026-12-08')).toThrow('Varios contadores');
});
