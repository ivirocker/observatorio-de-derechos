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
    expect(report.coverage).toEqual({ annualTotal: 287, combinedTotal: 294, included: 73, excluded: 139, pending: 82 });
    expect(report.metrics).toMatchObject({ cases: 7, acts: 10, reproduced: 4, needsEvidence: 3, pendingReview: 4, accepted: 0, authorized: 0, integrated: 0, published: 0 });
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
    // The historical R4 decision is provenance, not overwritten by the independently authorised PM09-02 admission.
    const rdl36 = report.proposals.find(p => p.caseId === 'rdl-36-2020');
    expect(rdl36?.historicalDecision).toBe('needs-evidence');
    expect(rdl36?.acts).toHaveLength(1);
    expect(rdl36?.acts[0]).toMatchObject({ identity: 'congreso-14-20210128-s70-v3', scope: 'included', missingEssential: [], draft: 'existing-reproduction' });
    expect(report.reports.find(r => r.proposalHash === rdl36?.proposalHash)?.decision).toBe('pending-semantic-review');
    for (const id of ['vivienda', 'cliente-financiero', 'donacion']) {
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


// Baseline: inventory of the verified PR113 deployment (job 149189678650).
// A single explicit admission must not change any previous public route or alias.
it('conserva las 72 rutas y 83 alias del corte PR113 y admite únicamente el acto v3', async () => {
  const previous = [
    ["congreso-14-20200204-s5-v3","congreso-14-20200204-s5-v3",["congreso-14-20200204-s5-v3"]],
    ["congreso-14-20200204-s5-v4","congreso-14-20200204-s5-v4",["congreso-14-20200204-s5-v4"]],
    ["congreso-14-20200204-s5-v6","congreso-14-20200204-s5-v6",["congreso-14-20200204-s5-v6"]],
    ["congreso-14-20200211-s6-v10","congreso-14-20200211-s6-v10",["congreso-14-20200211-s6-v10"]],
    ["congreso-14-20200218-s8-v2","congreso-14-20200218-s8-v2",["congreso-14-20200218-s8-v2"]],
    ["congreso-14-20200220-s10-v1","congreso-14-20200220-s10-v1",["congreso-14-20200220-s10-v1"]],
    ["congreso-14-20201015-s50-v16","congreso-xiv-s50-v16",["congreso-14-20201015-s50-v16","congreso-xiv-s50-v16"]],
    ["congreso-14-20210128-s70-v1","congreso-14-20210128-s70-v1",["congreso-14-20210128-s70-v1"]],
    ["congreso-14-20210128-s70-v5","congreso-14-20210128-s70-v5",["congreso-14-20210128-s70-v5"]],
    ["congreso-14-20210128-s70-v7","congreso-14-20210128-s70-v7",["congreso-14-20210128-s70-v7"]],
    ["congreso-14-20210128-s70-v9","congreso-14-20210128-s70-v9",["congreso-14-20210128-s70-v9"]],
    ["congreso-14-20210318-s85-v1","congreso-14-20210318-s85-v1",["congreso-14-20210318-s85-v1"]],
    ["congreso-14-20210318-s85-v11","congreso-14-20210318-s85-v11",["congreso-14-20210318-s85-v11"]],
    ["congreso-14-20210318-s85-v12","congreso-xiv-eutanasia-conjunto",["congreso-14-20210318-s85-v12","congreso-xiv-eutanasia-conjunto"]],
    ["congreso-14-20220125-s146-v1","congreso-14-20220125-s146-v1",["congreso-14-20220125-s146-v1"]],
    ["congreso-14-20220125-s146-v3","congreso-14-20220125-s146-v3",["congreso-14-20220125-s146-v3"]],
    ["congreso-14-20220125-s146-v5","congreso-14-20220125-s146-v5",["congreso-14-20220125-s146-v5"]],
    ["congreso-14-20220201-s147-v3","congreso-14-20220201-s147-v3",["congreso-14-20220201-s147-v3"]],
    ["congreso-14-20220203-s149-v1","congreso-14-20220203-s149-v1",["congreso-14-20220203-s149-v1"]],
    ["congreso-14-20220203-s149-v2","congreso-14-20220203-s149-v2",["congreso-14-20220203-s149-v2"]],
    ["congreso-14-20220203-s149-v20","congreso-xiv-rdl-32-2021-convalidacion",["congreso-14-20220203-s149-v20","congreso-xiv-rdl-32-2021-convalidacion"]],
    ["congreso-14-20220609-s186-v68","congreso-xiv-voto-exterior-sesion-186-068",["congreso-14-20220609-s186-v68","congreso-xiv-voto-exterior-sesion-186-068"]],
    ["congreso-14-20220825-s196-v2","congreso-xiv-196-2",["congreso-14-20220825-s196-v2","congreso-xiv-196-2"]],
    ["congreso-14-20230124-s230-v1","congreso-14-20230124-s230-v1",["congreso-14-20230124-s230-v1"]],
    ["congreso-14-20230124-s230-v3","congreso-14-20230124-s230-v3",["congreso-14-20230124-s230-v3"]],
    ["congreso-14-20230207-s231-v2","congreso-14-20230207-s231-v2",["congreso-14-20230207-s231-v2"]],
    ["congreso-14-20230214-s234-v1","congreso-14-20230214-s234-v1",["congreso-14-20230214-s234-v1"]],
    ["congreso-14-20230214-s234-v2","congreso-14-20230214-s234-v2",["congreso-14-20230214-s234-v2"]],
    ["congreso-14-20230518-s262-v1","congreso-14-20230518-s262-v1",["congreso-14-20230518-s262-v1"]],
    ["congreso-14-20230518-s262-v2","congreso-14-20230518-s262-v2",["congreso-14-20230518-s262-v2"]],
    ["congreso-14-20230518-s262-v4","congreso-14-20230518-s262-v4",["congreso-14-20230518-s262-v4"]],
    ["congreso-14-20230518-s262-v7","congreso-14-20230518-s262-v7",["congreso-14-20230518-s262-v7"]],
    ["congreso-15-20240110-s15-v1","congreso-15-20240110-s15-v1",["congreso-15-20240110-s15-v1"]],
    ["congreso-15-20240110-s15-v3","congreso-xv-15-3",["congreso-15-20240110-s15-v3","congreso-xv-15-3"]],
    ["congreso-15-20240130-s18-v1","congreso-15-20240130-s18-v1",["congreso-15-20240130-s18-v1"]],
    ["congreso-15-20240620-s49-v19","congreso-xv-49-19",["congreso-15-20240620-s49-v19","congreso-xv-49-19"]],
    ["congreso-15-20250122-s89-v1","congreso-xv-89-1",["congreso-15-20250122-s89-v1","congreso-xv-89-1"]],
    ["congreso-15-20250212-s91-v12","congreso-xv-91-12",["congreso-15-20250212-s91-v12","congreso-xv-91-12"]],
    ["congreso-15-20250910-s130-v10","congreso-xv-130-10",["congreso-15-20250910-s130-v10","congreso-xv-130-10"]],
    ["congreso-15-20251119-s148-v6","congreso-xv-s148-v006-dependencia",["congreso-15-20251119-s148-v6","congreso-xv-s148-v006-dependencia"]],
    ["congreso-15-20260127-s156-v1","congreso-15-20260127-s156-v1",["congreso-15-20260127-s156-v1"]],
    ["congreso-15-20260127-s156-v2","congreso-15-20260127-s156-v2",["congreso-15-20260127-s156-v2"]],
    ["congreso-15-20260210-s157-v1","congreso-15-20260210-s157-v1",["congreso-15-20260210-s157-v1"]],
    ["congreso-15-20260910-s196-v16","congreso-15-20260910-s196-v16",["congreso-15-20260910-s196-v16"]],
    ["congreso-15-20260910-s196-v3","congreso-15-20260910-s196-v3",["congreso-15-20260910-s196-v3"]],
    ["congreso-15-20260915-s197-v2","congreso-15-20260915-s197-v2",["congreso-15-20260915-s197-v2"]],
    ["congreso-15-20260916-s198-v16","congreso-15-20260916-s198-v16",["congreso-15-20260916-s198-v16"]],
    ["congreso-15-20260916-s198-v17","congreso-15-20260916-s198-v17",["congreso-15-20260916-s198-v17"]],
    ["congreso-15-20260916-s198-v20","congreso-15-20260916-s198-v20",["congreso-15-20260916-s198-v20"]],
    ["congreso-15-20260916-s198-v21","congreso-15-20260916-s198-v21",["congreso-15-20260916-s198-v21"]],
    ["congreso-15-20260916-s198-v23","congreso-15-20260916-s198-v23",["congreso-15-20260916-s198-v23"]],
    ["congreso-15-20260916-s198-v24","congreso-15-20260916-s198-v24",["congreso-15-20260916-s198-v24"]],
    ["congreso-15-20260916-s198-v37","congreso-15-20260916-s198-v37",["congreso-15-20260916-s198-v37"]],
    ["congreso-15-20260916-s198-v38","congreso-15-20260916-s198-v38",["congreso-15-20260916-s198-v38"]],
    ["congreso-15-20260916-s198-v39","congreso-15-20260916-s198-v39",["congreso-15-20260916-s198-v39"]],
    ["congreso-15-20260916-s198-v41","congreso-15-20260916-s198-v41",["congreso-15-20260916-s198-v41"]],
    ["congreso-15-20260916-s198-v43","congreso-15-20260916-s198-v43",["congreso-15-20260916-s198-v43"]],
    ["congreso-15-20260916-s198-v44","congreso-15-20260916-s198-v44",["congreso-15-20260916-s198-v44"]],
    ["congreso-15-20260916-s198-v45","congreso-15-20260916-s198-v45",["congreso-15-20260916-s198-v45"]],
    ["congreso-15-20260916-s198-v52","congreso-15-20260916-s198-v52",["congreso-15-20260916-s198-v52"]],
    ["congreso-15-20260916-s198-v53","congreso-15-20260916-s198-v53",["congreso-15-20260916-s198-v53"]],
    ["congreso-15-20260922-s199-v1","congreso-15-20260922-s199-v1",["congreso-15-20260922-s199-v1"]],
    ["congreso-15-20260922-s199-v2","congreso-15-20260922-s199-v2",["congreso-15-20260922-s199-v2"]],
    ["congreso-15-20260923-s200-v10","congreso-15-20260923-s200-v10",["congreso-15-20260923-s200-v10"]],
    ["congreso-15-20260929-s201-v1","congreso-15-20260929-s201-v1",["congreso-15-20260929-s201-v1"]],
    ["congreso-15-20260929-s201-v2","congreso-15-20260929-s201-v2",["congreso-15-20260929-s201-v2"]],
    ["congreso-15-20260930-s202-v10","congreso-15-20260930-s202-v10",["congreso-15-20260930-s202-v10"]],
    ["congreso-15-20260930-s202-v12","congreso-15-20260930-s202-v12",["congreso-15-20260930-s202-v12"]],
    ["congreso-15-20260930-s202-v15","congreso-15-20260930-s202-v15",["congreso-15-20260930-s202-v15"]],
    ["congreso-xiv-imv-convalidacion-2020","congreso-xiv-imv-convalidacion-2020",["congreso-xiv-imv-convalidacion-2020"]],
    ["congreso-xv-eficiencia-justicia-exp-121-000016","congreso-xv-eficiencia-justicia-exp-121-000016",["congreso-xv-eficiencia-justicia-exp-121-000016"]],
    ["voto-congreso-2024-01-18-articulo-49","voto-congreso-2024-01-18-articulo-49",["voto-congreso-2024-01-18-articulo-49"]]
  ];
  const pilot = await readEditorialPilot('2026-12-10');
  expect(pilot.annualSelection).toEqual({ included: 68, excluded: 139, pending: 80 });
  expect(pilot.combinedTotal).toBe(294);
  const included = pilot.rows.filter(row => row.scope === 'included');
  expect(included).toHaveLength(73);
  expect(new Set(included.map(row => row.route)).size).toBe(73);
  expect(new Set(included.flatMap(row => row.aliases)).size).toBe(84);
  const candidate = included.find(row => row.identity === 'congreso-14-20210128-s70-v3');
  expect(candidate).toMatchObject({ route: 'congreso-14-20210128-s70-v3', aliases: ['congreso-14-20210128-s70-v3'], missingEssential: [], readyForPilot: true });
  const retained = included.filter(row => row.identity !== 'congreso-14-20210128-s70-v3')
    .map(row => [row.identity,row.route,[...row.aliases].sort()])
    .sort((a,b)=>String(a[0])<String(b[0])?-1:String(a[0])>String(b[0])?1:0);
  expect(retained).toEqual(previous);
  expect(pilot.rows.find(row => row.identity === 'congreso-14-20210128-s70-v4')?.scope).toBe('excluded');
});
