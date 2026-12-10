import { readFile } from 'node:fs/promises';
import { expect, it, vi } from 'vitest';
import { loadAuditStates } from '../../automation/ai/productivity.ts';
import { projectEditorialPilot, readEditorialPilot } from '../../automation/validation/editorial-pilot.ts';
import { readCatalog } from '../../shared/data/read-catalog.ts';
import { readCongressRegister } from '../../shared/data/congress-register.ts';
import { readParliamentaryCut } from '../../shared/data/parliamentary.ts';

it('proyecta el corte real en paralelo sin altas implícitas, red ni cambios de estado', async () => {
  const fetch = vi.fn(() => { throw new Error('El piloto no debe consultar la red.'); });
  vi.stubGlobal('fetch', fetch);
  try {
    const path = 'docs/DAILY_AUDIT_STATE.json';
    const before = await readFile(path, 'utf8');
    const [report, repeated] = await Promise.all([readEditorialPilot('2026-12-10'), readEditorialPilot('2026-12-10')]);
    expect(repeated).toEqual(report);
    expect(await readFile(path, 'utf8')).toBe(before);
    expect(fetch).not.toHaveBeenCalled();
    expect(report.sourceCut.inputs).toHaveProperty([path]);
    expect(report.combinedTotal).toBe(report.stocks.included + report.stocks.excluded + report.stocks.pending);
    expect(report.annualTotal).toBe(Object.values(report.annualSelection).reduce((a, b) => a + b, 0));
    expect(new Set(report.rows.map(row => row.identity)).size).toBe(report.combinedTotal);
    expect(report.rows.filter(row => row.scope === 'pending').every(row => !row.readyForPilot)).toBe(true);
    expect(Object.values(report.transitions).every(value => value === null)).toBe(true);
    const labor = report.rows.filter(row => row.aliases.includes('congreso-xiv-rdl-32-2021-convalidacion'));
    expect(labor).toHaveLength(1);
    expect(labor[0]).toMatchObject({ identity: 'congreso-14-20220203-s149-v20',
      route: 'congreso-xiv-rdl-32-2021-convalidacion', scope: 'included' });
    expect(labor[0]?.aliases).toContain('congreso-14-20220203-s149-v20');
    expect(labor[0]?.aliases).not.toContain('congreso-14-20220203-s149-v21');
    console.log('R3 PILOTO (sin escritura):', JSON.stringify({
      revision: report.sourceCut.revision, day: report.sourceCut.day, checkedOn: report.sourceCut.checkedOn,
      annualTotal: report.annualTotal, annualSelection: report.annualSelection, combinedTotal: report.combinedTotal,
      stocks: report.stocks, actions: report.actions, transitions: report.transitions,
    }));
    const housing = report.rows.find(row => row.identity === 'congreso-14-20230427-s256-v173');
    expect(housing).toMatchObject({ route: 'congreso-xiv-vivienda-dictamen', scope: 'pending', readyForPilot: false });
    expect(housing?.aliases).toContain('congreso-14-20230427-s256-v173');
    expect(report.rows.find(row => row.identity === 'congreso-xv-donacion-enmienda-senado'))
      .toMatchObject({ scope: 'pending', readyForPilot: false });
    const amendments = report.rows.filter(row => row.dossierKey === 'XV:congreso:121/000064');
    expect(amendments.length).toBeGreaterThan(1);
    expect(amendments.map(row => row.identity)).toContain('congreso-15-20260916-s198-v20');
    expect(report.rows.find(row => row.identity === 'congreso-14-20230518-s262-v3'))
      .toMatchObject({ scope: 'pending', missingEssential: expect.arrayContaining(['exact-act']) });
  } finally {
    vi.unstubAllGlobals();
  }
});

it('rechaza la memoria corrupta o con versión desconocida antes de proponer acciones', async () => {
  await expect(loadAuditStates(async () => '{"schemaVersion":2,"reviewStateByIdentity":{}}')).rejects.toThrow('incompatible');
  await expect(loadAuditStates(async () => '{"schemaVersion":1,"reviewStateByIdentity":{"acto":null}}')).rejects.toThrow('acto');
});

it('hereda el estado del alias histórico de la reforma laboral y bloquea estados ambiguos tras P0', async () => {
  const read = (path: string) => readFile('public/data/' + path, 'utf8');
  const [catalog, register, inventory] = await Promise.all([
    readCatalog(async path => JSON.parse(await read(path))),
    readCongressRegister(read), readParliamentaryCut(read),
  ]);
  const legacy = 'congreso-xiv-rdl-32-2021-convalidacion';
  const canonical = 'congreso-14-20220203-s149-v20';
  const day = '2026-12-10';
  // Estado sintético en memoria; no se modifica ni se ejecuta el Auditor.
  const state = { reviewState: 'pending', nextEligibleOn: '2026-12-13' };
  const report = projectEditorialPilot(catalog, inventory, register.votes, { [legacy]: state }, day);
  expect(report.rows.filter(row => row.aliases.includes(legacy))).toHaveLength(1);
  expect(report.rows.find(row => row.identity === canonical)).toMatchObject({
    route: legacy, scope: 'included', readyForPilot: false,
    eligibility: { deferred: true, audit: 'deferred', reviewEligibleOn: '2026-12-13' },
  });
  const canonicalOnly = projectEditorialPilot(catalog, inventory, register.votes, { [canonical]: state }, day);
  expect(canonicalOnly.rows.find(row => row.identity === canonical)).toEqual(report.rows.find(row => row.identity === canonical));
  expect(() => projectEditorialPilot(catalog, inventory, register.votes, { [legacy]: state, [canonical]: state }, day))
    .toThrow('Estados operativos ambiguos: ' + canonical);
});
