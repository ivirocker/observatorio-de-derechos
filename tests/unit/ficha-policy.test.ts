import { describe, expect, it } from 'vitest';
import { acquisitionRetryEligible, recentAcquisitionDay, blockedRetryEligible, complementaryAvailability, fichaPolicy, hasEssentialWeeklyGap, retryEligible } from '../../shared/model/ficha-policy.ts';
describe('política común de fichas', () => {
  it('no convierte complementos ausentes en carencias esenciales', () => {
    expect(complementaryAvailability(false)).toBe('complementary-unavailable');
    expect(complementaryAvailability(false,false)).toBe('not-applicable');
    expect(complementaryAvailability(true)).toBe('verified');
    expect(fichaPolicy.essential).not.toContain('comparison');
    expect(fichaPolicy.essential).toContain('group-tallies');
  });
  it('conserva prioridad de originales y Congreso frente a comparaciones', () => {
    expect(hasEssentialWeeklyGap({congress:{status:'available'},pendingBoe:[{reason:'versions'}]})).toBe(false);
    expect(hasEssentialWeeklyGap({congress:{status:'available'},pendingBoe:[{reason:'original'}]})).toBe(true);
    expect(hasEssentialWeeklyGap({congress:{status:'pending'}})).toBe(true);
  });
  it('las fuentes activas no heredan el descanso histórico',()=>{
    expect(acquisitionRetryEligible('2026-12-06','2026-12-05',3,true)).toBe(true);
    expect(acquisitionRetryEligible('2026-12-06','2026-12-05',3,false)).toBe(false);
    expect(acquisitionRetryEligible('2026-12-06','2026-12-06',3,true)).toBe(false);
    expect(recentAcquisitionDay('2027-01-03','2026-12-25')).toBe(true);
    expect(recentAcquisitionDay('2027-01-03','2026-12-01')).toBe(false);
  });
  it('espacia bloqueos y reabre cuando vence el descanso', () => {
    expect(blockedRetryEligible('2026-12-06','2026-12-05',1)).toBe(false);
    expect(blockedRetryEligible('2026-12-12','2026-12-05',2)).toBe(true);
    expect(blockedRetryEligible('2026-12-12','2026-12-05',3)).toBe(false);
    expect(retryEligible('2027-03-05','2026-12-05',90)).toBe(true);
    expect(blockedRetryEligible('2026-12-06',undefined,3)).toBe(true);
  });
});
