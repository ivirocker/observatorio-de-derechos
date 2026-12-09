type VisibleVote = { id: string; identity?: string; aliases: readonly string[] };
type ReviewEntry = { nextEligibleOn?: string | null; reviewState?: string };
type AuditMemory = {
  reviewStateByIdentity: Record<string, ReviewEntry>;
  fichaPolicyMigration: { activePending: readonly { identity: string }[] };
  acquisitionCandidateQueue: { candidates: readonly { identity: string; blockedSourceRetry?: { nextEligibleOn?: string } }[] };
};

/** Select missing identities without changing a review counter, a source deferral or the source data. */
export function reconcileVisibleAudit(votes: readonly VisibleVote[], memory: AuditMemory, today: string) {
  const claimed = new Map<string, string>();
  const missing: string[] = [];
  const deferredUnregistered: string[] = [];
  const existing: string[] = [];
  const official = new Set<string>();
  const sourceDeferrals = new Map(memory.acquisitionCandidateQueue.candidates
    .map(row => [row.identity, row.blockedSourceRetry?.nextEligibleOn] as const));
  for (const vote of votes) {
    const id = vote.identity ?? vote.id;
    if (official.has(id)) throw new Error('Identidad pública repetida: ' + id);
    official.add(id);
    const aliases = [...new Set([id, vote.id, ...vote.aliases])];
    for (const alias of aliases) {
      if (claimed.has(alias)) throw new Error('Alias compartido por fichas distintas: ' + alias);
      claimed.set(alias, id);
    }
    const reviewed = aliases.filter(alias => Object.hasOwn(memory.reviewStateByIdentity, alias));
    if (reviewed.length > 1) throw new Error('Varios contadores para la misma ficha: ' + id);
    if (reviewed.length) existing.push(id);
    else if (aliases.some(alias => (sourceDeferrals.get(alias) ?? '') > today)) deferredUnregistered.push(id);
    else missing.push(id);
  }
  const active = [...new Set(memory.fichaPolicyMigration.activePending.map(row => claimed.get(row.identity)).filter(Boolean))].sort();
  return { missing: missing.sort(), deferredUnregistered: deferredUnregistered.sort(), existing: existing.sort(), active };
}
