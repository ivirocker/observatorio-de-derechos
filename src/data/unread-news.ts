import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CongressVote } from './congress-votes';

export const unreadNewsKey = 'observatorio-unread-news-v1';
export type VoteIdentity = Pick<CongressVote, 'id' | 'identity' | 'aliases'>;
type ReadingState = { initialized: boolean; consulted: readonly string[]; seen: readonly string[] };
const empty: ReadingState = { initialized: false, consulted: [], seen: [] };
const validId = (value: unknown): value is string => typeof value === 'string' && /^[a-zA-Z0-9._:-]{1,240}$/.test(value);

export function parseReadingState(raw: string | null): ReadingState {
  try {
    const value = JSON.parse(raw ?? 'null') as Partial<ReadingState> | null;
    if (!value || typeof value.initialized !== 'boolean' || !Array.isArray(value.consulted)) return empty;
    // Earlier versions stored the reference and actual visits together; do not infer a visit from that record.
    return { initialized: value.initialized, consulted: [...new Set(value.consulted.filter(validId))],
      seen: Array.isArray(value.seen) ? [...new Set(value.seen.filter(validId))] : [] };
  } catch { return empty; }
}

const keysFor = ({ id, identity, aliases }: VoteIdentity) => [identity ?? id, id, ...aliases].filter(validId);
export function consultVotes(state: ReadingState, votes: readonly VoteIdentity[], initialize = false): ReadingState {
  const keys = new Set(state.consulted);
  const seen = new Set(state.seen);
  for (const vote of votes) for (const key of keysFor(vote)) {
    keys.add(key);
    if (!initialize) seen.add(key);
  }
  const initialized = state.initialized || initialize;
  return keys.size === state.consulted.length && seen.size === state.seen.length && initialized === state.initialized
    ? state : { initialized, consulted: [...keys], seen: [...seen] };
}

export function seenVoteIds(state: ReadingState, votes: readonly VoteIdentity[]): ReadonlySet<string> {
  const keys = new Set(state.seen);
  return new Set(votes.filter(vote=>keysFor(vote).some(key=>keys.has(key))).map(vote=>vote.id));
}

export function unreadVoteIds(state: ReadingState, votes: readonly VoteIdentity[]): ReadonlySet<string> {
  const result = new Set<string>();
  if (!state.initialized) return result;
  const consulted = new Set(state.consulted);
  const available = new Set<string>();
  for (const vote of votes) {
    // publicCongressVotes has already reconciled aliases and material scope.
    const keys = keysFor(vote);
    const canonical = vote.identity ?? vote.id;
    if (available.has(canonical) || keys.some(key => consulted.has(key))) continue;
    available.add(canonical);
    result.add(vote.id);
  }
  return result;
}

function read() {
  try { return { state: parseReadingState(window.localStorage.getItem(unreadNewsKey)), persistent: true }; }
  catch { return { state: empty, persistent: false }; }
}

export function useUnreadNews(votes: readonly CongressVote[], confirmed: boolean) {
  const [local, setLocal] = useState(read);
  const current = useRef(local);
  const update = useCallback((transform: (state: ReadingState) => ReadingState) => {
    const previous = current.current;
    const disk = read();
    // Read before writing so marks made in another open tab are preserved.
    const base = (disk.state.initialized && !previous.state.initialized) ||
        disk.state.consulted.some(key => !previous.state.consulted.includes(key)) ||
        disk.state.seen.some(key => !previous.state.seen.includes(key))
      ? { initialized: previous.state.initialized || disk.state.initialized,
        consulted: [...new Set([...previous.state.consulted, ...disk.state.consulted])],
        seen: [...new Set([...previous.state.seen, ...disk.state.seen])] }
      : previous.state;
    const next = transform(base);
    if (next === base && base === previous.state) return;
    let persistent = disk.persistent;
    if (persistent && next !== base) {
      try { window.localStorage.setItem(unreadNewsKey, JSON.stringify(next)); }
      catch { persistent = false; }
    }
    const result = { state: next, persistent: persistent && (previous.persistent || next !== base) };
    current.current = result;
    setLocal(result);
  }, []);

  useEffect(() => {
    if (confirmed && !local.state.initialized) {
      update(state => state.initialized ? state : consultVotes(state, votes, true));
    }
  }, [confirmed, local.state.initialized, update, votes]);

  useEffect(() => {
    function refresh(event: StorageEvent) {
      if (event.key !== null && event.key !== unreadNewsKey) return;
      const next = read();
      current.current = next;
      setLocal(next);
    }
    window.addEventListener('storage', refresh);
    return () => window.removeEventListener('storage', refresh);
  }, []);

  const unread = useMemo(() => unreadVoteIds(local.state, votes), [local.state, votes]);
  const seen = useMemo(() => seenVoteIds(local.state, votes), [local.state, votes]);
  const mark = useCallback((vote: CongressVote) => {
    update(state => consultVotes(state, [vote]));
  }, [update]);
  const markAll = useCallback(() => update(state => {
    const pending = unreadVoteIds(state, votes);
    return consultVotes(state, votes.filter(vote=>pending.has(vote.id)));
  }), [update, votes]);
  return { unread, seen, mark, markAll, initialized: local.state.initialized, partial: !confirmed || !local.persistent, persistent: local.persistent };
}

export type UnreadNews = ReturnType<typeof useUnreadNews>;
