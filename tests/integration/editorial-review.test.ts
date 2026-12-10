import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { expect, it, vi } from 'vitest';
import { readReconstructedReview, originalRevision, reconstructionRevision, projectReconstructedReview } from '../../automation/validation/editorial-review.ts';
import { readEditorialPilot } from '../../automation/validation/editorial-pilot.ts';
import { loadAuditStates } from '../../automation/ai/productivity.ts';
import { readCatalog } from '../../shared/data/read-catalog.ts';
import { readCongressRegister } from '../../shared/data/congress-register.ts';
import { readParliamentaryCut } from '../../shared/data/parliamentary.ts';

const hash = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');

it('reconstruye siete casos sin red, altas, cambios de estado ni aprobación heredada', async () => {
  const fetch = vi.fn(() => { throw Error('R4 no debe consultar la red.'); });
  vi.stubGlobal('fetch', fetch);
  try {
    const path = 'docs/DAILY_AUDIT_STATE.json';
    const before = await readFile(path, 'utf8');
    const [report, repeat] = await Promise.all([readReconstructedReview('2026-12-10'), readReconstructedReview('2026-12-10')]);
    expect(repeat).toEqual(report);
    expect(fetch).not.toHaveBeenCalled();
    expect(await readFile(path, 'utf8')).toBe(before);
    expect(report.revision).toBe(reconstructionRevision);
    expect(report.coverage).toEqual({ annualTotal: 287, combinedTotal: 294, included: 72, excluded: 139, pending: 83 });
    expect(report.metrics).toMatchObject({ cases: 7, acts: 10, accepted: 0, authorized: 0, integrated: 0, published: 0 });
    for (const proposal of report.proposals) {
      const { proposalHash, ...payload } = proposal;
      expect(proposalHash).toBe(hash(payload));
      expect(proposal.originalRevision).toBe(originalRevision);
      expect(proposal.originalArtifactsRecovered).toBe(false);
      expect(proposal.authorization).toBeNull();
      expect(proposal.acts.every(act => act.diff.length === 0)).toBe(true);
      for (const act of proposal.acts) {
        expect(act.aliases).toContain(act.route);
        expect(act.aliases).toContain(act.identity);
        if (act.scope !== 'included') {
          expect(act.claims).toEqual([]);
          expect(act.draft).toBeNull();
        }
        expect(act.claims.every(claim => claim.semanticStatus === 'pending' && claim.evidenceRole === 'candidate-locators')).toBe(true);
      }
    }
    for (const item of report.reports) {
      const { reportHash, ...payload } = item;
      expect(reportHash).toBe(hash(payload));
      expect(report.proposals.some(p => p.proposalHash === item.proposalHash)).toBe(true);
      expect(new Set(item.checks.map(check => check.gate)).size).toBe(8);
      expect(new Set(item.checks.map(check => check.id)).size).toBe(item.checks.length);
      expect(item.checks.filter(check => ['date', 'title', 'readable-source', 'effect', 'conditions'].includes(check.field)).every(check => check.status === 'pending')).toBe(true);
      expect(item.authorization).toBeNull();
      expect(item.checks.filter(check => ['G4', 'G8'].includes(check.gate)).every(check => check.status === 'pending')).toBe(true);
      expect(item.reviewerKind).toBe('automatic-structural-only');
    }
    expect(report.reports.filter(r => r.decision === 'pending-semantic-review').every(r => r.nextActions.every(next => next.action?.code === 'semantic-review' && next.action.owner === 'PM-10'))).toBe(true);
    const eutanasia = report.proposals.find(p => p.caseId === 'eutanasia');
    expect(eutanasia?.historicalDecision).toBe('accepted-with-limitations');
    expect(report.reports.find(r => r.proposalHash === eutanasia?.proposalHash)?.decision).not.toContain('accepted');
    const block = report.proposals.find(p => p.caseId === 'cliente-financiero');
    expect(new Set(block?.acts.map(act => act.identity)).size).toBe(4);
    expect(block?.acts.every(act => act.scope === 'pending' && act.draft === null)).toBe(true);
    expect(block?.acts.some(act => act.warnings.some(warning => warning.code === 'W02'))).toBe(true);
    for (const id of ['rdl-36-2020', 'vivienda', 'cliente-financiero', 'donacion']) {
      const proposal = report.proposals.find(p => p.caseId === id);
      expect(proposal?.acts.every(act => act.scope === 'pending')).toBe(true);
      expect(report.reports.find(r => r.proposalHash === proposal?.proposalHash)?.decision).toBe('needs-evidence');
    }
    console.log('R4 RECONSTRUIDA (sin escritura):', JSON.stringify({
      revision: report.sourceCut.revision, coverage: report.coverage, metrics: report.metrics,
      cases: report.proposals.map(p => ({ caseId: p.caseId, historicalDecision: p.historicalDecision,
        proposalHash: p.proposalHash, decision: report.reports.find(r => r.proposalHash === p.proposalHash)?.decision,
        reportHash: report.reports.find(r => r.proposalHash === p.proposalHash)?.reportHash })),
    }));
  } finally {
    vi.unstubAllGlobals();
  }
});

it('bloquea un corte incompatible o una huella de evidencia alterada', async () => {
  const read = (path: string) => readFile('public/data/' + path, 'utf8');
  const [pilot, catalog, register, inventory, states] = await Promise.all([
    readEditorialPilot('2026-12-10'), readCatalog(async path => JSON.parse(await read(path))),
    readCongressRegister(read), readParliamentaryCut(read), loadAuditStates(() => readFile('docs/DAILY_AUDIT_STATE.json', 'utf8')),
  ]);
  expect(() => projectReconstructedReview({ ...pilot, rows: pilot.rows.slice(1) }, catalog, inventory, register.votes, states))
    .toThrow('Universo R4 incompatible');
  expect(() => projectReconstructedReview({ ...pilot, rows: pilot.rows.map((row, i) => i === 0 ?
    { ...row, evidenceFingerprint: 'alterada' } : row) }, catalog, inventory, register.votes, states))
    .toThrow('huella R3 incompatible');
  const tampered = { ...pilot, rows: pilot.rows.map((row, i) => {
    if (i !== 0) return row;
    const evidence = { ...row.evidence, act: ['https://www.congreso.es/referencia-no-acreditada'] };
    return { ...row, evidence, evidenceFingerprint: hash(evidence) };
  }) };
  expect(() => projectReconstructedReview(tampered, catalog, inventory, register.votes, states))
    .toThrow('Proyección R3 incompatible');
  const scope = { ...pilot, rows: pilot.rows.map((row, i) => i === 0 ? { ...row, readyForPilot: !row.readyForPilot } : row) };
  expect(() => projectReconstructedReview(scope, catalog, inventory, register.votes, states))
    .toThrow('Proyección R3 incompatible');
});
