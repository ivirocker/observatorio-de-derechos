/** Canonical editorial rules: acquisition, presentation and human/agent review. */
export const fichaPolicy = {
  revision: 'ficha-esencial-v1',
  essential: ['identity','date','title','formal-result','tallies','group-tallies','citizen-explanation','collectives','readable-source','legal-status'],
  complementary: ['comparison','conditions','historical-composition','related-milestones','full-legal-history','independent-nominal-crosscheck'],
  internal: ['corrections','raw-text','technical-checklist','acquisition-log'],
  consecutiveNoChangeLimit: 3,
  cooldownDays: 90,
  blockedRetryDays: 7,
  consecutiveBlockedLimit: 3,
  blockedCooldownDays: 90,
} as const;
export type FieldAvailability = 'verified' | 'pending' | 'not-applicable' | 'complementary-unavailable';
export function complementaryAvailability(documented: boolean, applicable = true): FieldAvailability {
  return !applicable ? 'not-applicable' : documented ? 'verified' : 'complementary-unavailable';
}
export function retryEligible(today: string, last?: string, delay: number = fichaPolicy.blockedRetryDays): boolean {
  if (!last) return true;
  return Date.parse(today.slice(0,10)) - Date.parse(last.slice(0,10)) >= delay * 86_400_000;
}
export function blockedRetryEligible(today: string, last?: string, consecutiveFailures = 1): boolean {
  return retryEligible(today,last,consecutiveFailures >= fichaPolicy.consecutiveBlockedLimit
    ? fichaPolicy.blockedCooldownDays : fichaPolicy.blockedRetryDays);
}
export function hasEssentialWeeklyGap(batch: { congress: { status: string }; pendingBoe?: readonly { reason: string }[] }): boolean {
  return batch.congress.status === 'pending' || Boolean(batch.pendingBoe?.some(item => item.reason === 'original'));
}

/** Discovery is never subject to long historical cooldowns. */
export function acquisitionRetryEligible(today: string, last: string | undefined, failures: number, discovery: boolean): boolean {
  return discovery ? retryEligible(today,last,1) : blockedRetryEligible(today,last,failures);
}
export function recentAcquisitionDay(today: string, day?: string): boolean {
  if (!day) return false;
  const age = (Date.parse(today) - Date.parse(day)) / 86_400_000;
  return age >= 0 && age <= 14;
}
